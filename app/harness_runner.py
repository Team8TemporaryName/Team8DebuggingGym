"""Verify a learner's fix against an exercise harness.

The harness is a pytest test file that imports the learner's ``exercise``
module. We run the learner's source together with the harness and report the
pass/fail verdict and the output. Pytest gives the learner the standard,
coloured, structured output — expected vs. got and stack traces on failure —
that the customer asked for.

Because the learner's code is untrusted, it must not run with the webapp's own
privileges. When ``SANDBOX=docker`` (the production setting) each verification
runs in a hardened, gVisor-isolated Docker container: no network, no
capabilities, no new privileges, a non-root user, a read-only filesystem with a
bounded tmpfs, and CPU/memory/process limits. This container shares the host
kernel (as any container does), so gVisor's user-space kernel makes escape
substantially harder. The default is ``local`` so development and tests run
pytest directly on the host.
"""

from __future__ import annotations

import os
import shutil
import subprocess
import sys
import tempfile
import time
from pathlib import Path

from . import telemetry

HARNESS_TIMEOUT_SECONDS = 10

# QR-03's budget for releasing a debug runtime after a session ends.
RUNTIME_RELEASE_BUDGET_MS = 60_000

# Execution sandbox configuration. Set SANDBOX=docker in production so learner
# code runs in a hardened, gVisor-isolated container; the default is local so
# development and tests run pytest directly on the host.
SANDBOX = os.environ.get("SANDBOX", "local")
SANDBOX_IMAGE = os.environ.get("SANDBOX_IMAGE", "debugging-gym-sandbox")
SANDBOX_RUNTIME = os.environ.get("SANDBOX_RUNTIME", "runsc")


def _write_files(tmp_path: Path, source: str, harness: str, files: dict[str, str] | None) -> None:
    """Write the learner's program, harness, and any extra files to a directory."""
    (tmp_path / "exercise.py").write_text(source, encoding="utf-8")
    (tmp_path / "harness.py").write_text(harness, encoding="utf-8")
    for name, content in (files or {}).items():
        # Only accept a plain filename; never overwrite the program or harness,
        # and never allow path traversal out of the temp directory.
        safe = Path(name).name
        if safe != name or safe in {"exercise.py", "harness.py"}:
            continue
        (tmp_path / safe).write_text(content, encoding="utf-8")
    # Make the tree readable by the container's non-root user (uid 65534).
    os.chmod(tmp_path, 0o755)
    for path in tmp_path.iterdir():
        if path.is_file():
            os.chmod(path, 0o644)


def _run_local(tmp_path: Path, timeout: int) -> subprocess.CompletedProcess:
    """Run pytest directly on the host (development and tests)."""
    return subprocess.run(
        [sys.executable, "-m", "pytest", "harness.py", "-qrN", "--tb=no", "--color=yes"],
        cwd=tmp_path,
        capture_output=True,
        text=True,
        timeout=timeout,
    )


def _kill_container(cidfile: Path) -> None:
    """Force-remove a container by the id recorded in ``cidfile``."""
    try:
        cid = cidfile.read_text(encoding="utf-8").strip()
        if cid:
            subprocess.run(
                ["docker", "rm", "-f", cid],
                capture_output=True,
                text=True,
                timeout=15,
            )
    except Exception:
        pass


def _run_docker(tmp_path: Path, timeout: int) -> subprocess.CompletedProcess:
    """Run pytest in a hardened, gVisor-isolated container."""
    if shutil.which("docker") is None:
        raise RuntimeError("SANDBOX=docker is set but the docker command is not available.")
    with tempfile.NamedTemporaryFile(delete=False) as handle:
        cidfile = Path(handle.name)
    try:
        cmd = [
            "docker",
            "run",
            "--rm",
            "--runtime",
            SANDBOX_RUNTIME,
            "--network",
            "none",
            "--cap-drop",
            "ALL",
            "--security-opt",
            "no-new-privileges",
            "--user",
            "65534:65534",
            "--read-only",
            "--tmpfs",
            "/tmp:rw,noexec,nosuid,size=16m",
            "--memory",
            "256m",
            "--cpus",
            "1",
            "--pids-limit",
            "64",
            "--cidfile",
            str(cidfile),
            "-v",
            f"{tmp_path}:/work:ro",
            "-w",
            "/work",
            "-e",
            "PYTHONDONTWRITEBYTECODE=1",
            SANDBOX_IMAGE,
            "python",
            "-m",
            "pytest",
            "harness.py",
            "-q",
            "--color=yes",
            "-p",
            "no:cacheprovider",
        ]
        return subprocess.run(cmd, capture_output=True, text=True, timeout=timeout)
    except subprocess.TimeoutExpired:
        _kill_container(cidfile)
        raise
    finally:
        try:
            cidfile.unlink()
        except OSError:
            pass


def verify_fix(
    exercise_id: str,
    source: str,
    harness: str,
    files: dict[str, str] | None = None,
) -> dict[str, object]:
    """Run the learner's ``source`` with the exercise's pytest ``harness``.

    ``files`` maps additional filenames to their contents; they are written
    alongside ``exercise.py`` so a multi-file exercise can import its helper
    modules. Returns a dict with ``passed`` (bool), ``output`` (str), and
    ``returncode``. If the sandbox cannot run, the verdict fails closed rather
    than running unsandboxed code.
    """
    start = time.monotonic()
    timed_out = False
    result: subprocess.CompletedProcess[str] | None = None
    output = ""
    with tempfile.TemporaryDirectory() as tmp:
        tmp_path = Path(tmp)
        _write_files(tmp_path, source, harness, files)
        try:
            if SANDBOX == "docker":
                result = _run_docker(tmp_path, HARNESS_TIMEOUT_SECONDS)
            else:
                result = _run_local(tmp_path, HARNESS_TIMEOUT_SECONDS)
        except subprocess.TimeoutExpired:
            timed_out = True
            output = "Harness timed out"
        except Exception as exc:  # noqa: BLE001 - surface any sandbox failure
            output = f"Sandbox error: {exc}"
        if result is not None:
            output = result.stdout + result.stderr

    release_ms = int((time.monotonic() - start) * 1000)
    reason = "resource_exhaustion" if timed_out else "disconnect"
    telemetry.emit_runtime_release(
        release_ms,
        reason=reason,
        within_budget=release_ms <= RUNTIME_RELEASE_BUDGET_MS,
    )
    return {
        "exercise_id": exercise_id,
        "passed": bool(result is not None and result.returncode == 0),
        "returncode": result.returncode if result is not None else None,
        "output": output,
    }
