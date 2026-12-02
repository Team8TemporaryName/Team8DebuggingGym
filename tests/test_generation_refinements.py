"""Tests for the exercise-generation refinements.

Covers: the hidden/visible test split (learners see only the first few tests),
the generated solution, and the LLM retry/verification loop (buggy source must
fail, solution must pass, with re-sends on failure).
"""

import asyncio

from fastapi.testclient import TestClient

from app import generator, store
from app.main import app


def _run(coro):
    return asyncio.run(coro)


def _teacher_headers(client: TestClient) -> dict:
    session = client.post(
        "/api/auth/login", json={"username": "teacher", "password": "teacher123"}
    ).json()["session"]
    return {"x-session": session}


def _register(client: TestClient) -> dict:
    import secrets as _secrets

    username = f"stu_{_secrets.token_hex(4)}"
    session = client.post(
        "/api/auth/register", json={"username": username, "password": "pass1234"}
    ).json()["session"]
    return {"headers": {"x-session": session}}


# --- hidden / visible tests --------------------------------------------------


def test_harness_has_ten_cases():
    """Each kind's full harness contains TEST_COUNT test cases."""
    for kind in generator.KINDS:
        assert generator._harness(kind).count("def test_") == generator.TEST_COUNT


def test_student_harness_shows_only_first_three_tests():
    """student_harness keeps the preamble but only the first few tests."""
    full = generator._harness("off-by-one")
    visible = generator.student_harness(full)
    assert "from exercise import *" in visible
    assert visible.count("def test_") == generator.STUDENT_TEST_LIMIT
    # The first visible test is the first test of the full harness.
    assert "test_average_empty" in visible
    # A hidden (later) test must not leak to the learner.
    assert "test_average_range" not in visible


def test_student_harness_handles_short_harness():
    """If a harness has fewer than the limit, every test is shown."""
    short = "from exercise import *\n\ndef test_one():\n    assert 1\n"
    assert generator.student_harness(short).count("def test_") == 1


# --- generated solution and verification -------------------------------------


def test_each_kind_buggy_fails_and_solution_passes():
    """The buggy source fails the full harness; the solution passes it."""
    for kind in generator.KINDS:
        ex = _run(generator.create_exercise(kind))
        buggy = generator.verify_fix(ex["id"], ex["source"], ex["harness"])
        solution = generator.verify_fix(ex["id"], ex["solution"], ex["harness"])
        assert buggy["passed"] is False, f"{kind}: buggy source must fail"
        assert solution["passed"] is True, f"{kind}: solution must pass"


def test_verify_generated_accepts_valid_exercise():
    """_verify_generated approves a correctly packaged, verifiable exercise."""
    ex = _run(generator.create_exercise("off-by-one"))
    verdict = generator._verify_generated(ex)
    assert verdict["ok"] is True


def test_verify_generated_rejects_buggy_that_passes():
    """_verify_generated rejects a 'buggy' source that actually passes."""
    ex = _run(generator.create_exercise("off-by-one"))
    bad = dict(ex, source=ex["solution"])  # the "bug" is absent -> passes
    verdict = generator._verify_generated(bad)
    assert verdict["ok"] is False
    assert "source" in verdict["error"]


def test_verify_generated_rejects_solution_that_fails():
    """_verify_generated rejects a 'solution' that does not pass."""
    ex = _run(generator.create_exercise("off-by-one"))
    bad = dict(ex, solution=ex["source"])  # the "solution" still has the bug
    verdict = generator._verify_generated(bad)
    assert verdict["ok"] is False
    assert "solution" in verdict["error"]


def test_verify_generated_reports_test_count():
    """Verification failures state how many harness cases were involved."""
    ex = _run(generator.create_exercise("off-by-one"))
    bad = dict(ex, source=ex["solution"])  # bug missing -> passes everything
    verdict = generator._verify_generated(bad)
    assert verdict["ok"] is False
    assert f"passed all {generator.TEST_COUNT} harness cases" in verdict["error"]


def test_verify_generated_lists_missing_fields():
    """A response missing required fields names them individually."""
    ex = _run(generator.create_exercise("off-by-one"))
    verdict = generator._verify_generated({k: v for k, v in ex.items() if k != "solution"})
    assert verdict["ok"] is False
    assert "solution" in verdict["error"]


def test_verify_generated_rejects_harness_with_no_tests():
    """A harness with no test functions cannot be verified."""
    ex = _run(generator.create_exercise("off-by-one"))
    verdict = generator._verify_generated(dict(ex, harness="from exercise import *\n\n"))
    assert verdict["ok"] is False
    assert "no tests" in verdict["error"]


# --- LLM retry / failure contract --------------------------------------------


def test_llm_failure_after_retries_reports_failed(monkeypatch):
    """If the model never returns a usable exercise, create_exercise reports it."""
    monkeypatch.setattr(generator, "LLM_API_KEY", "test-key")
    calls = {"n": 0}

    def always_bad(prompt, feedback=""):
        calls["n"] += 1
        return None

    monkeypatch.setattr(generator, "_llm_exercise", always_bad)
    result = _run(generator.create_exercise("off-by-one", "some prompt"))
    assert result["failed"] is True
    assert calls["n"] == generator.MAX_ATTEMPTS
    assert result["attempts"] == generator.MAX_ATTEMPTS
    assert result["draft"] is None


def test_llm_connection_error_reports_specific_reason(monkeypatch):
    """A connection error surfaces a distinct, informative message."""
    monkeypatch.setattr(generator, "LLM_API_KEY", "test-key")

    def broken(prompt, feedback=""):
        raise generator._LLMError("could not reach the model server (connection or timeout error)")

    monkeypatch.setattr(generator, "_llm_exercise", broken)
    result = _run(generator.create_exercise("off-by-one", "some prompt"))
    assert result["failed"] is True
    assert all("Attempt " in e for e in result["errors"])
    assert all("could not reach the model server" in e for e in result["errors"])


def test_llm_invalid_json_reports_specific_reason(monkeypatch):
    """Malformed model output surfaces a distinct, informative message."""
    monkeypatch.setattr(generator, "LLM_API_KEY", "test-key")

    def malformed(prompt, feedback=""):
        raise generator._LLMError("the model returned output that is not valid JSON")

    monkeypatch.setattr(generator, "_llm_exercise", malformed)
    result = _run(generator.create_exercise("off-by-one", "some prompt"))
    assert result["failed"] is True
    assert all("not valid JSON" in e for e in result["errors"])


def test_llm_missing_fields_reports_specific_reason(monkeypatch):
    """A response missing required fields surfaces a distinct message."""
    monkeypatch.setattr(generator, "LLM_API_KEY", "test-key")

    def missing(prompt, feedback=""):
        raise generator._LLMError(
            "the model returned JSON missing the required string fields "
            "(source, solution, harness, task)"
        )

    monkeypatch.setattr(generator, "_llm_exercise", missing)
    result = _run(generator.create_exercise("off-by-one", "some prompt"))
    assert result["failed"] is True
    assert all("missing the required string fields" in e for e in result["errors"])


def test_llm_retries_then_succeeds(monkeypatch):
    """A bad attempt is retried and a later good attempt is returned."""
    good = generator._deterministic_exercise("off-by-one")  # a verifiable exercise
    bad = dict(good, solution=good["source"])  # solution fails verification
    calls = {"n": 0}
    monkeypatch.setattr(generator, "LLM_API_KEY", "test-key")

    def flaky(prompt, feedback=""):
        calls["n"] += 1
        return bad if calls["n"] == 1 else good

    monkeypatch.setattr(generator, "_llm_exercise", flaky)
    result = _run(generator.create_exercise("off-by-one", "some prompt"))
    assert result.get("failed") is not True
    assert calls["n"] == 2
    assert result["id"].startswith("ex-")


# --- role-aware retrieval through the API ------------------------------------


def test_get_exercise_gives_students_three_tests_and_no_solution(tmp_path):
    """Students get a truncated harness and never the solution."""
    client = TestClient(app)
    store.DB_PATH = str(tmp_path / "gym.db")
    store.init_db()
    teacher = _teacher_headers(client)
    draft = client.post(
        "/api/generate", json={"prompt": "an off-by-one total"}, headers=teacher
    ).json()
    uploaded = client.post(
        "/api/exercises",
        headers=teacher,
        json={
            "name": draft["name"],
            "description": draft["description"],
            "task": draft["task"],
            "source": draft["source"],
            "solution": draft["solution"],
            "harness": draft["harness"],
            "visibility": "public",
        },
    ).json()
    student = _register(client)
    fetched = client.get(f"/api/exercises/{uploaded['id']}", headers=student["headers"]).json()
    assert fetched["harness"].count("def test_") == generator.STUDENT_TEST_LIMIT
    assert fetched.get("solution") is None


def test_get_exercise_gives_teacher_full_harness_and_solution(tmp_path):
    """Teachers get the full harness and the solution."""
    client = TestClient(app)
    store.DB_PATH = str(tmp_path / "gym.db")
    store.init_db()
    teacher = _teacher_headers(client)
    draft = client.post(
        "/api/generate", json={"prompt": "an off-by-one total"}, headers=teacher
    ).json()
    uploaded = client.post(
        "/api/exercises",
        headers=teacher,
        json={
            "name": draft["name"],
            "description": draft["description"],
            "task": draft["task"],
            "source": draft["source"],
            "solution": draft["solution"],
            "harness": draft["harness"],
        },
    ).json()
    fetched = client.get(f"/api/exercises/{uploaded['id']}", headers=teacher).json()
    assert fetched["harness"].count("def test_") == generator.TEST_COUNT
    assert fetched["solution"]
