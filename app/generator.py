"""Exercise generation for Debugging Gym.

The MUP slice generates an exercise for a chosen problem kind. Two paths:

- A deterministic, template-based local generator (always available), so the
  slice runs from a clean checkout without an API key and works even when the
  LLM budget or network is unavailable (RISK-02 fallback).
- An LLM path through the provider's OpenAI-compatible API, used when an API
  key is configured, which varies the wording of the generated exercise.

Every generated exercise carries a planted defect that the harness reports as
present, and that a learner's fix turns into a pass. Each exercise also carries
a ``solution`` (a corrected copy of the program) which is stored on the server
for the teacher but never shown to learners. The harness always contains many
tests, but learners only ever see the first few (the rest are hidden tests used
by the server to decide the verdict).

On the LLM path, a generated exercise is only accepted once it verifies: the
buggy ``source`` must fail at least one harness case, and the ``solution`` must
pass every one. If it does not, the prompt is re-sent with feedback (up to
``MAX_ATTEMPTS`` tries); if it still fails, the caller is told so it can offer
the teacher the draft as-is or a blank exercise to fill in.
"""

from __future__ import annotations

import json
import os
import re
import secrets
import warnings
from typing import Any

import httpx
import urllib3

from .harness_runner import verify_fix

# The problem kinds in the catalogue. Each kind maps to a template that builds
# a buggy program plus its harness.
KINDS = {
    "off-by-one": {
        "summary": "The code stops one element short of the end of a sequence.",
        "fix": "return total / len(nums)",
    },
    "wrong-initial-value": {
        "summary": "A running total starts at the wrong value, so the result is off by a constant.",
        "fix": "total = 0.0",
    },
    "wrong-comparison": {
        "summary": "A comparison uses the wrong operator, so a boundary case is handled wrongly.",
        "fix": "if value > 10:",
    },
}

LLM_ENDPOINT = os.environ.get("LLM_ENDPOINT", "https://api.openai.com/v1/chat/completions")
LLM_API_KEY = os.environ.get("LLM_API_KEY", "")
LLM_MODEL = os.environ.get("LLM_MODEL", "gpt-4o-mini")

# How many retries to give the LLM when it does not package/verify an exercise.
MAX_ATTEMPTS = 3
# The number of tests a learner is shown from the harness; the rest stay hidden.
STUDENT_TEST_LIMIT = 3
# How many test cases a generated harness is asked to contain.
TEST_COUNT = 10

EXERCISES: dict[str, dict[str, Any]] = {}


def _program(kind: str, n: int) -> str:
    """The buggy program template for a kind, parameterised by n."""
    if kind == "off-by-one":
        return '''"""Exercise: find the bug in ``total``."""


def total(nums):
    """Return the sum of a list of numbers."""
    total = 0.0
    for i in range(len(nums) - 1):
        total += nums[i]
    return total


def average(nums):
    """Return the average of a list of numbers."""
    if not nums:
        return 0.0
    return total(nums) / len(nums)
'''
    if kind == "wrong-initial-value":
        return '''"""Exercise: find the bug in ``product``."""


def product(nums):
    """Return the product of a list of numbers."""
    result = 0.0
    for value in nums:
        result *= value
    return result
'''
    if kind == "wrong-comparison":
        return '''"""Exercise: find the bug in ``classify``."""


def classify(value):
    """Return "big" if value is greater than 10, else "small"."""
    if value >= 10:
        return "big"
    return "small"
'''
    raise ValueError(f"unknown kind: {kind}")


def _solution(kind: str) -> str:
    """The corrected program for a kind: the bug fixed, so it passes the harness."""
    if kind == "off-by-one":
        return '''"""Solution: ``total`` with the off-by-one fixed."""


def total(nums):
    """Return the sum of a list of numbers."""
    total = 0.0
    for i in range(len(nums)):
        total += nums[i]
    return total


def average(nums):
    """Return the average of a list of numbers."""
    if not nums:
        return 0.0
    return total(nums) / len(nums)
'''
    if kind == "wrong-initial-value":
        return '''"""Solution: ``product`` with the initial value fixed."""


def product(nums):
    """Return the product of a list of numbers."""
    result = 1.0
    for value in nums:
        result *= value
    return result
'''
    if kind == "wrong-comparison":
        return '''"""Solution: ``classify`` with the comparison fixed."""


def classify(value):
    """Return "big" if value is greater than 10, else "small"."""
    if value > 10:
        return "big"
    return "small"
'''
    raise ValueError(f"unknown kind: {kind}")


def _harness(kind: str) -> str:
    """The full harness for a kind as a pytest script with ``TEST_COUNT`` cases.

    Using pytest gives a learner the standard, coloured output the customer
    asked for (expected vs. got, and stack traces on failure) through the same
    testing framework they would use on real code. The harness imports every
    name it needs from the learner's ``exercise`` module. Learners only see the
    first ``STUDENT_TEST_LIMIT`` cases; the rest are hidden tests the server
    runs to decide the true verdict.
    """
    if kind == "off-by-one":
        cases = [
            ("test_average_empty", "average([])", "0.0"),
            ("test_average_single", "average([5])", "5.0"),
            ("test_average_three", "average([1, 2, 3])", "2.0"),
            ("test_average_two", "average([10, 20])", "15.0"),
            ("test_total_three", "total([1, 2, 3])", "6.0"),
            ("test_total_empty", "total([])", "0.0"),
            ("test_total_single", "total([7])", "7.0"),
            ("test_total_four", "total([1, 2, 3, 4])", "10.0"),
            ("test_average_negatives", "average([-1, -3])", "-2.0"),
            ("test_average_range", "average(list(range(1, 11)))", "5.5"),
        ]
    elif kind == "wrong-initial-value":
        cases = [
            ("test_product_empty", "product([])", "1.0"),
            ("test_product_single", "product([3])", "3.0"),
            ("test_product_two", "product([4, 5])", "20.0"),
            ("test_product_three", "product([1, 2, 3])", "6.0"),
            ("test_product_neg", "product([-2, 3])", "-6.0"),
            ("test_product_zero", "product([0, 5])", "0.0"),
            ("test_product_ones", "product([1, 1, 1, 1])", "1.0"),
            ("test_product_four", "product([2, 3, 4])", "24.0"),
            ("test_product_two_neg", "product([-1, -1])", "1.0"),
            ("test_product_six", "product([2, 2, 2, 2, 2, 2])", "64.0"),
        ]
    else:  # wrong-comparison
        cases = [
            ("test_classify_ten", "classify(10)", '"small"'),
            ("test_classify_eleven", "classify(11)", '"big"'),
            ("test_classify_minus", "classify(-1)", '"small"'),
            ("test_classify_zero", "classify(0)", '"small"'),
            ("test_classify_nine", "classify(9)", '"small"'),
            ("test_classify_hundred", "classify(100)", '"big"'),
            ("test_classify_ten_point_one", "classify(10.1)", '"big"'),
            ("test_classify_neg_huge", "classify(-100)", '"small"'),
            ("test_classify_huge", "classify(10**6)", '"big"'),
            ("test_classify_tiny", "classify(0.1)", '"small"'),
        ]

    test_lines = "\n\n".join(
        f"""def {name}():
    assert {expr} == {expected}"""
        for name, expr, expected in cases
    )
    return f'''"""Harness for the exercise, written as a pytest test file.

The learner sees only the first {STUDENT_TEST_LIMIT} cases; the rest are hidden
tests the server runs to decide the true verdict. Run the full suite locally
with:

    python -m pytest harness.py -q

"""

from exercise import *  # noqa: F401,F403  (the learner's module)
{test_lines}'''


def _task_statement(kind: str, n: int) -> str:
    return (
        f"Find and fix the bug in this program. "
        f"The program has a '{kind}' defect: {KINDS[kind]['summary']} "
        f"When you fix it, all harness cases pass."
    )


def _deterministic_exercise(kind: str) -> dict[str, Any]:
    """A deterministic exercise for a kind, guaranteed to work offline."""
    n = secrets.randbelow(1000)
    return {
        "id": f"ex-{secrets.token_hex(4)}",
        "name": kind,
        "task": _task_statement(kind, n),
        "source": _program(kind, n),
        "solution": _solution(kind),
        "harness": _harness(kind),
        "generator": "deterministic",
    }


def _split_harness(full_harness: str) -> tuple[str, list[str]]:
    """Split a pytest harness into (preamble, list of test blocks).

    The preamble is everything before the first ``def test_`` (docstring,
    imports, helpers); each test block is a ``def test_...`` function plus its
    body.
    """
    parts = re.split(r"(?m)^(def\s+test_)", full_harness)
    preamble = parts[0]
    blocks: list[str] = []
    i = 1
    while i + 1 < len(parts):
        blocks.append(parts[i] + parts[i + 1])
        i += 2
    return preamble, blocks


def student_harness(full_harness: str) -> str:
    """The harness shown to a learner: the preamble plus the first few tests.

    The full harness holds the hidden tests; learners only get the first
    ``STUDENT_TEST_LIMIT`` so they cannot read the whole expected-answer set.
    """
    preamble, blocks = _split_harness(full_harness)
    return preamble + "".join(blocks[:STUDENT_TEST_LIMIT])


def _llm_exercise(prompt: str, feedback: str = "") -> dict[str, Any] | None:
    """Try to generate an exercise through the LLM.

    Returns an exercise dict on success, ``None`` when no API key is configured,
    or raises :class:`_LLMError` with a specific reason when the request could
    not be completed or the response was unusable.
    """
    if not LLM_API_KEY:
        return None
    instruction = (
        f"Write a small Python exercise that has exactly one planted bug with "
        f"description \"{prompt}\". Return a JSON object with keys "
        f"'source' (the buggy main program, saved as the learner's 'exercise' "
        f"module), 'solution' (a corrected copy of 'source' that passes every "
        f"harness case), 'harness' (a pytest test file that imports everything "
        f"it needs from the learner's 'exercise' module with 'from exercise "
        f"import *', with exactly {TEST_COUNT} 'def test_...():' functions using "
        f"plain asserts), and 'task' (one-sentence instruction). You MAY split "
        f"the program across several files: include a 'files' object mapping "
        f"extra filenames to their contents (the main file is 'source'; extra "
        f"files are things like helper modules the main file imports). Omit "
        f"'files' entirely for a single-file exercise. Keep it self-contained; "
        f"the harness runs under pytest. Keep comments to a minimum."
    )
    if feedback:
        instruction += (
            "\nThe previous attempt was rejected. Fix these problems and try "
            "again, returning exactly the same JSON structure:\n" + feedback
        )
    try:
        with warnings.catch_warnings():
            # Self-hosted LLM endpoints often use plain HTTP or self-signed
            # certificates; skip TLS verification so prompting still works.
            warnings.simplefilter("ignore", urllib3.exceptions.InsecureRequestWarning)
            resp = httpx.post(
                LLM_ENDPOINT,
                headers={"Authorization": f"Bearer {LLM_API_KEY}"},
                data=json.dumps(
                    {
                        "model": LLM_MODEL,
                        "messages": [{"role": "user", "content": instruction}],
                    }
                ),
                timeout=20.0,
                verify=False,
            )
    except httpx.TransportError as e:  # connection refused, DNS, timeout, TLS, ...
        raise _LLMError(
            f"could not reach the model server at {LLM_ENDPOINT} "
            "(connection or timeout error)"
        ) from e
    try:
        resp.raise_for_status()
    except httpx.HTTPStatusError as e:
        raise _LLMError(f"the model server returned HTTP {resp.status_code}") from e
    try:
        data = resp.json()
        content = data["choices"][0]["message"]["content"]
    except (ValueError, KeyError, TypeError, IndexError) as e:
        raise _LLMError("the model server returned an unexpected response body") from e
    try:
        parsed = json.loads(content)
    except ValueError as e:
        raise _LLMError("the model returned output that is not valid JSON") from e
    # A usable exercise needs all four core fields.
    for key in ("source", "solution", "harness", "task"):
        if not isinstance(parsed.get(key), str) or not parsed[key].strip():
            raise _LLMError(
                "the model returned JSON missing the required string fields "
                "(source, solution, harness, task)"
            )
    files = parsed.get("files")
    if files is None:
        files = {}
    elif not isinstance(files, dict):
        raise _LLMError("the model returned a malformed 'files' field")
    return {
        "task": parsed["task"],
        "source": parsed["source"],
        "solution": parsed["solution"],
        "harness": parsed["harness"],
        "files": files,
        "generator": "llm",
    }


class _LLMError(Exception):
    """A specific reason why LLM exercise generation could not complete."""


def _verify_generated(raw: dict[str, Any]) -> dict[str, Any]:
    """Check a generated exercise: buggy source must fail, solution must pass."""
    missing = [k for k in ("source", "solution", "harness") if not raw.get(k)]
    if missing:
        return {
            "ok": False,
            "error": f"the response was missing: {', '.join(missing)}.",
        }
    source = raw["source"]
    solution = raw["solution"]
    harness = raw["harness"]
    test_count = len(_split_harness(harness)[1])
    if test_count == 0:
        return {
            "ok": False,
            "error": "the harness defines no tests, so nothing could be verified.",
        }
    buggy = verify_fix("gen-buggy", source, harness, raw.get("files"))
    sol = verify_fix("gen-solution", solution, harness, raw.get("files"))
    problems = []
    if buggy["passed"]:
        problems.append(
            f"the buggy 'source' passed all {test_count} harness cases; it must fail at "
            "least one so there is actually something to debug"
        )
    if not sol["passed"]:
        problems.append(
            f"the 'solution' failed at least one of the {test_count} harness cases and "
            "is therefore not a correct answer"
        )
    if problems:
        return {"ok": False, "error": "; ".join(problems) + ".", "test_count": test_count}
    return {"ok": True, "test_count": test_count}


def _generate_with_llm(kind: str, prompt: str) -> dict[str, Any]:
    """LLM generation with verification and retries; returns success or failure."""
    errors: list[str] = []
    feedback = ""
    last: dict[str, Any] | None = None
    for attempt in range(1, MAX_ATTEMPTS + 1):
        try:
            raw = _llm_exercise(prompt, feedback)
        except _LLMError as e:
            errors.append(f"Attempt {attempt}: {e}")
            # A transient network/server failure is worth retrying as-is.
            feedback = (
                "The previous attempt did not complete. Return a valid exercise "
                "with the requested JSON structure."
            )
            continue
        if raw is None:
            errors.append(
                f"Attempt {attempt}: no LLM API key is configured, so generation "
                "fell back to nothing usable."
            )
            feedback = (
                "The response was not valid JSON with non-empty string keys "
                "'source', 'solution', 'harness', and 'task'. Return exactly the "
                "requested JSON object."
            )
            continue
        last = raw
        verdict = _verify_generated(raw)
        if verdict["ok"]:
            raw["id"] = f"ex-{secrets.token_hex(4)}"
            raw.setdefault("files", {})
            raw.setdefault("name", kind)
            raw["generator"] = "llm"
            return raw
        errors.append(f"Attempt {attempt}: {verdict['error']}")
        feedback = (
            verdict["error"]
            + " Return an exercise whose buggy 'source' fails at least one "
            "harness case and whose 'solution' passes all of them."
        )
    return {
        "failed": True,
        "errors": errors,
        "attempts": MAX_ATTEMPTS,
        "draft": last,
    }


async def create_exercise(kind: str, prompt: str = "") -> dict[str, Any]:
    """Create an exercise for a kind, LLM first with a local fallback.

    Returns a usable exercise on success, or a ``failed`` payload on the LLM
    path when the model could not package a verifiable exercise after
    ``MAX_ATTEMPTS`` tries (the caller offers the draft as-is or a blank one).
    """
    if kind not in KINDS:
        raise ValueError(f"unknown kind: {kind}")
    if prompt == "":
        prompt = KINDS[kind]["summary"]
    if LLM_API_KEY:
        result = _generate_with_llm(kind, prompt)
        if not result.get("failed"):
            EXERCISES[result["id"]] = result
        return result
    exercise = _deterministic_exercise(kind)
    exercise.setdefault("name", kind)
    exercise.setdefault("files", {})
    EXERCISES[exercise["id"]] = exercise
    return exercise


def title_for_prompt(prompt: str) -> str:
    """A short human-readable title derived from a prompt."""
    words = [w.strip(".,;:!?\"'") for w in prompt.split() if w.strip(".,;:!?\"'")]
    return " ".join(words[:5]).capitalize() if words else "Exercise"


def description_for_prompt(prompt: str) -> str:
    """A short description derived from a prompt."""
    return prompt.strip()