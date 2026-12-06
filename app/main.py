"""Debugging Gym — MUP slice web application.

FastAPI backend serving a minimal web front end. A learner chooses a problem
kind, gets a generated exercise, connects their own VS Code to a debug
environment, and verifies the fix against the harness.

The debug environment uses the same debugpy approach proven in Week 2's
prototype: a container runs the exercise and exposes a Debug Adapter Protocol
server that the learner's own VS Code attaches to.
"""

from __future__ import annotations

import base64
import os
import secrets as _secrets
import subprocess
import time as _time
from datetime import datetime, timezone
from pathlib import Path
from uuid import UUID

from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import (
    FileResponse,
    HTMLResponse,
    JSONResponse,
    Response as _Response,
)
from fastapi.staticfiles import StaticFiles

from . import generator, gitstore, store, telemetry
from .harness_runner import verify_fix
from .telemetry import new_learner_id, track_event

BASE_DIR = Path(__file__).resolve().parent
STATIC_DIR = BASE_DIR / "static"

app = FastAPI(title="Debugging Gym")

store.init_db()

# ---------------------------------------------------------------------------
# Analytics: persistent anonymous learner identity
# ---------------------------------------------------------------------------


@app.middleware("http")
async def analytics_context(request: Request, call_next):
    """Assign a persistent opaque learner ID and track first visits."""
    learner_id = request.cookies.get("dg_learner_id")

    try:
        UUID(learner_id.removeprefix("learner_"))
        valid_learner_id = learner_id.startswith("learner_")
    except (ValueError, AttributeError):
        valid_learner_id = False

    first_visit = not valid_learner_id

    if first_visit:
        learner_id = new_learner_id()

    request.state.learner_id = learner_id

    response = await call_next(request)

    response.set_cookie(
        key="dg_learner_id",
        value=learner_id,
        httponly=True,
        samesite="lax",
        secure=os.getenv("COOKIE_SECURE", "false").lower() == "true",
        max_age=60 * 60 * 24 * 365,
    )

    if request.url.path == "/" and request.method == "GET":
        await track_event(
            "app_opened",
            learner_id,
            {
                "first_visit": first_visit,
                "source": "web",
            },
        )

    return response


# ---------------------------------------------------------------------------
# Observability: request IDs and request timing
# ---------------------------------------------------------------------------


@app.middleware("http")
async def _request_signal(request: Request, call_next):
    """Record the per-request log point (SLI-01) for every HTTP request.

    Assigns a request_id, times the request, and emits the structured log line
    and histogram point with the route and outcome labels the diagnosability
    test reads. An unhandled exception still emits a ``server_error`` signal
    with its request id before the error propagates (FR-017 AC-04, AC-10).
    """
    request_id = request.headers.get("x-request-id") or _secrets.token_hex(8)
    start = _time.monotonic()
    try:
        response: _Response = await call_next(request)
    except Exception:
        duration_ms = (_time.monotonic() - start) * 1000
        telemetry.emit_request_signal(request_id, request.url.path, "server_error", duration_ms)
        raise
    duration_ms = (_time.monotonic() - start) * 1000
    outcome = (
        "ok"
        if response.status_code < 400
        else "client_error"
        if response.status_code < 500
        else "server_error"
    )

    telemetry.emit_request_signal(
        request_id,
        request.url.path,
        outcome,
        duration_ms,
    )
    response.headers["x-request-id"] = request_id
    return response


# A tiny in-process session store: token -> username. In production this would
# be a real session store; the MUP slice keeps it simple (US-014, US-018).
_SESSIONS: dict[str, str] = {}


def _current_user(request: Request) -> str | None:
    """The logged-in username for this request, or None when anonymous."""
    token = request.headers.get("x-session")
    if token:
        return _SESSIONS.get(token)
    return None


def _role_for(request: Request) -> str:
    """The role attached to this request, or 'student' when anonymous."""
    username = _current_user(request)
    if username is None:
        return "student"
    record = store.get_user(username)
    return record["role"] if record else "student"


def _login_required(request: Request) -> str:
    """Return the logged-in username or raise 401 with a clear message."""
    username = _current_user(request)
    if username is None:
        raise HTTPException(status_code=401, detail="Please log in to do that.")
    return username


def _teacher_only(request: Request) -> str:
    """Return the logged-in username, requiring the teacher role."""
    username = _login_required(request)
    if _role_for(request) != "teacher":
        raise HTTPException(status_code=403, detail="Teacher access required.")
    return username


def _index_html() -> str:
    return (STATIC_DIR / "index.html").read_text(encoding="utf-8")


def _git_base_url() -> str:
    """The externally reachable base URL, used to build git clone URLs.

    The git server is served on the same app, so the clone URL is built from the
    address the app is bound to: ``APP_HOST`` / ``APP_PORT`` (the same values
    uvicorn runs with), defaulting to ``http://localhost:8000``.
    """
    host = os.environ.get("APP_HOST", "localhost")
    port = os.environ.get("APP_PORT", "8000")
    return f"http://{host}:{port}"


def _repo_files(exercise: dict) -> dict[str, str]:
    """The student-facing files stored in an exercise's git repository.

    Learners only ever see the first few harness cases and never the solution,
    so neither the full hidden harness nor the solution goes into the repo.
    """
    files = {
        "exercise.py": exercise["source"],
        "harness.py": generator.student_harness(exercise["harness"]),
        "task.md": exercise["task"],
    }
    for name, content in (exercise.get("files") or {}).items():
        files[name] = content
    return files


def _git_user_from_basic(request: Request) -> str | None:
    """The app username authenticated via HTTP Basic git credentials, or None."""
    auth = request.headers.get("authorization", "")
    if not auth.startswith("Basic "):
        print("[git-auth] rejecting: no Basic Authorization header", flush=True)
        return None
    try:
        decoded = base64.b64decode(auth[6:]).decode("utf-8")
    except Exception:  # noqa: BLE001
        print("[git-auth] rejecting: could not decode Basic credentials", flush=True)
        return None
    git_username, _, password = decoded.partition(":")
    username = store.user_for_git_username(git_username)
    if username is None:
        print(f"[git-auth] rejecting: no git account for username {git_username!r}", flush=True)
        return None
    creds = store.get_git_credentials(username)
    if creds is None or not _secrets.compare_digest(creds["password"], password):
        print(f"[git-auth] rejecting: password mismatch for {username!r}", flush=True)
        return None
    return username


def _require_repo_owner(username: str, repo: str) -> dict:
    """The exercise backing a repo, verifying the user owns it (teacher)."""
    if store.get_user(username) is None or store.is_teacher(username) is False:
        raise HTTPException(status_code=403, detail="Teacher access required.")
    exercise = store.get_exercise(repo)
    if exercise is None or exercise.get("created_by") != username:
        raise HTTPException(status_code=404, detail="Repository not found.")
    return exercise


async def _git_http_backend(request: Request, path: str) -> _Response:
    """Serve the git smart HTTP protocol via ``git http-backend``.

    Authentication happens here (HTTP Basic against the user's git account,
    restricted to the teacher who owns the repository), so learners can never
    reach the repository directly.
    """
    # path looks like "<repo>.git/info/refs" or "<repo>.git/<service>".
    marker = ".git/"
    if marker not in path:
        return JSONResponse({"detail": "Bad git request."}, status_code=400)
    repo, subpath = path.split(marker, 1)
    username = _git_user_from_basic(request)
    if username is None:
        return JSONResponse({"detail": "Authentication required."}, status_code=401)
    _require_repo_owner(username, repo)
    if not gitstore.repo_exists(repo):
        return JSONResponse({"detail": "Repository not found."}, status_code=404)

    body = await request.body()
    env = {
        "GIT_PROJECT_ROOT": str(gitstore.REPOS_DIR),
        "GIT_HTTP_EXPORT_ALL": "1",
        "PATH_INFO": f"/{repo}.git/{subpath}",
        "REQUEST_METHOD": request.method,
        "QUERY_STRING": request.url.query,
        "CONTENT_TYPE": request.headers.get("content-type", ""),
        "CONTENT_LENGTH": str(len(body)),
        "REMOTE_USER": username,
        "REMOTE_ADDR": request.client.host if request.client else "",
        "PATH_TRANSLATED": str(gitstore.REPOS_DIR / f"{repo}.git" / subpath),
    }
    if request.headers.get("git-protocol"):
        env["GIT_PROTOCOL"] = request.headers["git-protocol"]
    proc = subprocess.run(
        ["git", "http-backend"],
        input=body,
        capture_output=True,
        env={**os.environ, **env},
        timeout=60,
    )
    # The CGI output is headers terminated by a blank line, then the payload.
    header_text, _, payload = proc.stdout.partition(b"\r\n\r\n")
    if not payload:
        header_text, _, payload = proc.stdout.partition(b"\n\n")
    headers = header_text.decode("latin-1", errors="replace")
    status = 200
    content_type = "application/octet-stream"
    for line in headers.splitlines():
        key, _, value = line.partition(":")
        key = key.strip().lower()
        value = value.strip()
        if key == "status" and value:
            status = int(value.split()[0])
        elif key == "content-type" and value:
            content_type = value
    return _Response(content=payload, status_code=status, media_type=content_type)


@app.api_route("/git/{path:path}", methods=["GET", "POST"])
async def git_http(request: Request, path: str) -> _Response:
    """The git smart HTTP endpoint (teacher clone/push)."""
    return await _git_http_backend(request, path)


@app.get("/api/git/credentials")
async def git_credentials(request: Request) -> JSONResponse:
    """The teacher's git credentials and clone base URL."""
    username = _teacher_only(request)
    creds = store.get_git_credentials(username)
    if creds is None:
        raise HTTPException(status_code=404, detail="No git account provisioned.")
    return JSONResponse(
        {
            "username": creds["username"],
            "password": creds["password"],
            "base_url": f"{_git_base_url()}/git",
        }
    )


@app.get("/", response_class=HTMLResponse)
async def index() -> str:
    return _index_html()


@app.get("/api/kinds")
async def kinds() -> JSONResponse:
    """The catalogue of problem kinds a learner can choose from."""
    return JSONResponse(
        {kind: {"summary": meta["summary"]} for kind, meta in generator.KINDS.items()}
    )


# ---------------------------------------------------------------------------
# Exercise generation and storage
# ---------------------------------------------------------------------------


@app.post("/api/exercises")
async def create_exercise(request: Request) -> JSONResponse:
    """Generate and store a fresh exercise for a problem kind (teacher only)."""
    username = _teacher_only(request)

    body = await request.json()
    name = (body.get("name") or "").strip()
    task = (body.get("task") or "").strip()
    source = body.get("source")
    harness = body.get("harness")

    if not name:
        raise HTTPException(status_code=400, detail="name is required")
    if not task:
        raise HTTPException(status_code=400, detail="task is required")
    if not source:
        raise HTTPException(status_code=400, detail="source is required")
    if not harness:
        raise HTTPException(status_code=400, detail="harness is required")

    description = (body.get("description") or "").strip() or None
    files = _files_field(body)
    visibility = "public" if (body.get("visibility") == "public") else "private"
    solution = (body.get("solution") or "").strip() or None

    stored = store.save_exercise(
        task=task,
        generator="teacher",
        source=source,
        harness=harness,
        name=name,
        description=description,
        created_by=username,
        files=files,
        visibility=visibility,
        solution=solution,
    )

    await track_event(
        "exercise_uploaded",
        request.state.learner_id,
        {
            "exercise_id": stored["id"],
            "source": "web",
        },
    )

    # Every stored exercise gets a teacher-owned git repository on main.
    gitstore.init_repo(stored["id"], _repo_files(stored))
    return JSONResponse(
        {"id": stored["id"], "name": stored["name"], "description": stored["description"]}
    )


def _files_field(body: dict) -> dict[str, str]:
    """The ``files`` map from an exercise payload, validated as a dict."""
    files = body.get("files")
    if files is None:
        return {}
    if not isinstance(files, dict):
        raise HTTPException(status_code=400, detail="files must be an object")
    return {str(k): str(v) for k, v in files.items()}


@app.put("/api/exercises/{exercise_id}")
async def update_exercise(request: Request, exercise_id: str) -> JSONResponse:
    """Update an existing exercise on the server (owner teacher only).

    The teacher edits an exercise they created and uploads the changes, so the
    server copy is overwritten with what is on their machine.
    """
    username = _teacher_only(request)
    exercise = store.get_exercise(exercise_id)
    if exercise is None:
        raise HTTPException(status_code=404, detail="exercise not found")
    if exercise.get("created_by") and exercise["created_by"] != username:
        raise HTTPException(status_code=403, detail="You can only edit exercises you created.")
    body = await request.json()
    name = (body.get("name") or "").strip()
    task = (body.get("task") or "").strip()
    source = body.get("source")
    harness = body.get("harness")
    if not name:
        raise HTTPException(status_code=400, detail="name is required")
    if not task:
        raise HTTPException(status_code=400, detail="task is required")
    if not source:
        raise HTTPException(status_code=400, detail="source is required")
    if not harness:
        raise HTTPException(status_code=400, detail="harness is required")
    description = (body.get("description") or "").strip() or None
    visibility = body.get("visibility")
    solution = (body.get("solution") or "").strip() or None
    updated = store.update_exercise(
        exercise_id,
        name=name,
        description=description,
        task=task,
        source=source,
        harness=harness,
        files=_files_field(body),
        visibility=visibility,
        solution=solution,
    )

    await track_event(
        "exercise_updated",
        request.state.learner_id,
        {
            "exercise_id": updated["id"],
            "source": "web",
        },
    )

    # Push the teacher's update to the main branch of the exercise repo, so
    # learners' branches (which are based on main) can detect and rebase.
    if gitstore.repo_exists(exercise_id):
        now = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S")
        gitstore.update_main(exercise_id, _repo_files(updated), f"Update {now} {username}")
    return JSONResponse(
        {"id": updated["id"], "name": updated["name"], "description": updated["description"]}
    )


@app.post("/api/generate")
async def generate(request: Request) -> JSONResponse:
    """Generate a draft exercise from a prompt (teacher only), without storing it.

    Returns a full exercise (name, description, task, source, harness) that the
    teacher edits on their machine and uploads via ``POST /api/exercises``. The
    draft is not persisted here; it lives only on the teacher's computer until
    they choose to upload it.
    """
    _teacher_only(request)
    body = await request.json()
    prompt = (body.get("prompt") or "").strip()
    if not prompt:
        raise HTTPException(status_code=400, detail="A prompt is required.")
    kind = next((k for k in generator.KINDS if k in prompt.lower()), "off-by-one")
    result = await generator.create_exercise(kind, prompt)
    # The LLM path can fail even after retries. Report that so the caller can
    # offer the draft as-is or a blank exercise instead of a silently broken one.
    if result.get("failed"):
        draft = result.get("draft")
        if draft:
            draft["name"] = generator.title_for_prompt(prompt)
            draft["description"] = generator.description_for_prompt(prompt)
        return JSONResponse(
            {
                "failed": True,
                "errors": result["errors"],
                "attempts": result.get("attempts", generator.MAX_ATTEMPTS),
                "draft": draft,
            }
        )
    result["name"] = generator.title_for_prompt(prompt)
    result["description"] = generator.description_for_prompt(prompt)

    await track_event(
        "exercise_generated",
        request.state.learner_id,
        {
            "source": "web",
        },
    )

    return JSONResponse(
        {
            "id": result["id"],
            "name": result["name"],
            "description": result["description"],
            "task": result["task"],
            "source": result["source"],
            "solution": result.get("solution"),
            "harness": result["harness"],
            "files": result.get("files", {}),
            "generator": result["generator"],
        }
    )


@app.get("/api/exercises/{exercise_id}/launch")
async def launch(request: Request, exercise_id: str) -> JSONResponse:
    """Return the launch configuration for connecting VS Code."""
    exercise = store.get_exercise(exercise_id)
    if exercise is None:
        raise HTTPException(status_code=404, detail="exercise not found")
    username = _login_required(request)
    if not store.can_access_exercise(exercise_id, username):
        raise HTTPException(status_code=403, detail="This exercise is not assigned to you.")
    host = os.environ.get("DEBUG_HOST", "localhost")
    port = int(os.environ.get("DEBUG_PORT", "5678"))
    return JSONResponse(
        {
            "launch_json": {
                "version": "0.2.0",
                "configurations": [
                    {
                        "name": "Attach to Debugging Gym",
                        "type": "debugpy",
                        "request": "attach",
                        "connect": {"host": host, "port": port},
                        "pathMappings": [{"localRoot": "${workspaceFolder}", "remoteRoot": "/app"}],
                    }
                ],
            },
            "host": host,
            "port": port,
            "note": "Start the debug environment container, then attach from VS Code.",
        }
    )


# ---------------------------------------------------------------------------
# Exercise verification and completion tracking
# ---------------------------------------------------------------------------


@app.post("/api/exercises/{exercise_id}/verify")
async def verify(request: Request, exercise_id: str) -> JSONResponse:
    """Verify a learner's fix against the stored exercise harness."""
    exercise = store.get_exercise(exercise_id)

    if exercise is None:
        raise HTTPException(status_code=404, detail="exercise not found")

    learner = _login_required(request)
    if not store.can_access_exercise(exercise_id, learner):
        raise HTTPException(status_code=403, detail="This exercise is not assigned to you.")
    body = await request.json()
    source = body.get("source")
    task_id = body.get("task_id", "task_1")

    participant_code = os.getenv("USABILITY_PARTICIPANT_CODE") or body.get("participant_code")
    is_usability_test = participant_code is not None

    if not source:
        raise HTTPException(status_code=400, detail="missing source")

    if is_usability_test:
        await telemetry.track_event(
            "usability_task_started",
            request.state.learner_id,
            {
                "task_id": task_id,
                "source": "usability-test",
                "participant_code": participant_code,
            },
        )

    start = _time.monotonic()
    result = verify_fix(exercise_id, source, exercise["harness"], _files_field(body))
    duration_ms = (_time.monotonic() - start) * 1000

    telemetry.emit_verification_duration(duration_ms)

    learner_id = request.state.learner_id

    await track_event(
        "verification_run",
        learner_id,
        {
            "exercise_id": exercise_id,
            "passed": result["passed"],
            "source": "web" if not is_usability_test else "usability-test",
            "participant_code": participant_code,
        },
    )

    if result["passed"]:
        # Completion is per-account, keyed by the authenticated username (the
        # same key the library read-back uses), not the anonymous learner id.
        store.mark_completed(exercise_id, learner)
        result["completed"] = True

        if is_usability_test:
            await track_event(
                "usability_task_completed",
                learner_id,
                {
                    "task_id": task_id,
                    "source": "usability-test",
                    "participant_code": participant_code,
                },
            )

        await track_event(
            "exercise_completed",
            learner_id,
            {
                "exercise_id": exercise_id,
                "source": "web" if not is_usability_test else "usability-test",
            },
        )
    return JSONResponse(result)


# ---- Accounts (US-014..US-016) ---------------------------------------------


@app.post("/api/auth/register")
async def register(request: Request) -> JSONResponse:
    """Create a student account and log it in.

    Teachers are seeded through the environment; general registration creates
    student accounts only, so anyone can practise but only seeded teachers can
    generate exercises.
    """
    body = await request.json()
    username = (body.get("username") or "").strip()
    password = body.get("password") or ""
    if not username:
        raise HTTPException(status_code=400, detail="Username is required.")
    if len(password) < 4:
        raise HTTPException(status_code=400, detail="Password must be at least 4 characters.")
    if not store.create_user(username, password, role="student"):
        raise HTTPException(status_code=409, detail="That username is already taken.")
    # If a teacher pre-imported this email, join the recorded groups now.
    store.apply_pending_groups(username)
    token = _secrets.token_hex(16)
    _SESSIONS[token] = username
    return JSONResponse({"session": token, "role": "student", "username": username})


@app.post("/api/auth/login")
async def login(request: Request) -> JSONResponse:
    """Log in with a username and password; returns the session and role."""
    body = await request.json()
    username = (body.get("username") or "").strip()
    password = body.get("password") or ""
    if not store.verify_password(username, password):
        raise HTTPException(status_code=403, detail="Invalid username or password.")
    role = store.get_user(username)["role"]
    token = _secrets.token_hex(16)
    _SESSIONS[token] = username
    return JSONResponse({"session": token, "role": role, "username": username})


@app.post("/api/auth/logout")
async def logout(request: Request) -> JSONResponse:
    """Invalidate the current session."""
    token = request.headers.get("x-session")
    if token:
        _SESSIONS.pop(token, None)
    return JSONResponse({"ok": True})


# ---- Teacher management: groups, students, assignments (RBAC) --------------


@app.post("/api/groups")
async def create_group(request: Request) -> JSONResponse:
    """Create a student group (teacher only)."""
    username = _teacher_only(request)
    body = await request.json()
    name = (body.get("name") or "").strip()
    if not name:
        raise HTTPException(status_code=400, detail="A group name is required.")
    group = store.create_group(name, created_by=username)
    return JSONResponse(group)


@app.get("/api/groups")
async def list_groups(request: Request) -> JSONResponse:
    """List the current teacher's groups with their members (teacher only)."""
    username = _teacher_only(request)
    groups = []
    for group in store.list_groups(created_by=username):
        groups.append(
            {
                **group,
                "members": store.group_members(group["id"]),
            }
        )
    return JSONResponse(groups)


@app.delete("/api/groups/{group_id}")
async def delete_group(request: Request, group_id: int) -> JSONResponse:
    """Delete one of the current teacher's groups (teacher only)."""
    username = _teacher_only(request)
    if not store.delete_group(group_id, created_by=username):
        raise HTTPException(status_code=404, detail="Group not found.")
    return JSONResponse({"ok": True})


@app.post("/api/groups/{group_id}/members")
async def add_group_member(request: Request, group_id: int) -> JSONResponse:
    """Enrol a student into a group by username (teacher only)."""
    username = _teacher_only(request)
    group = store.get_group(group_id)
    if group is None or group["created_by"] != username:
        raise HTTPException(status_code=404, detail="Group not found.")
    body = await request.json()
    member = (body.get("username") or "").strip()
    if not member:
        raise HTTPException(status_code=400, detail="A username is required.")
    if not store.add_group_member(group_id, member):
        raise HTTPException(
            status_code=404, detail=f"No account named '{member}'. Create it first."
        )
    return JSONResponse({"ok": True, "members": store.group_members(group_id)})


@app.delete("/api/groups/{group_id}/members/{member}")
async def remove_group_member(request: Request, group_id: int, member: str) -> JSONResponse:
    """Remove a student from a group (teacher only)."""
    username = _teacher_only(request)
    group = store.get_group(group_id)
    if group is None or group["created_by"] != username:
        raise HTTPException(status_code=404, detail="Group not found.")
    store.remove_group_member(group_id, member)
    return JSONResponse({"ok": True, "members": store.group_members(group_id)})


@app.post("/api/students/import")
async def import_students(request: Request) -> JSONResponse:
    """Record group memberships in bulk from a CSV (teacher only).

    The body ``csv`` is a comma-separated
    ``email,first name,second name,group,course`` list (one student per line,
    all five fields required). Only ``email`` and ``group`` are used: no
    account is created here. The email -> group association is recorded so that
    when the student later registers (with that email as their username) they
    are automatically added to the group. Groups are created on demand.
    """
    username = _teacher_only(request)
    body = await request.json()
    raw = body.get("csv") or ""
    recorded, skipped, errors = 0, 0, []
    for line_number, line in enumerate(raw.splitlines(), start=1):
        line = line.strip()
        if not line:
            continue
        parts = [p.strip() for p in line.split(",")]
        if len(parts) != 5:
            errors.append(
                f"line {line_number}: expected 'email,first name,second name,group,course'"
            )
            continue
        email, first_name, second_name, group_name, course = parts
        # Skip a header row.
        if email.lower() == "email":
            continue
        if not all([email, first_name, second_name, group_name, course]):
            errors.append(f"line {line_number}: all five fields are required")
            continue
        group = store.get_group_by_name(group_name, username)
        if group is None:
            group = store.create_group(group_name, created_by=username)
        store.add_pending_group_member(email, group["id"], username)
        recorded += 1
    return JSONResponse({"recorded": recorded, "skipped": skipped, "errors": errors})


@app.post("/api/folders")
async def create_folder(request: Request) -> JSONResponse:
    """Create an exercise folder (teacher only)."""
    username = _teacher_only(request)
    body = await request.json()
    name = (body.get("name") or "").strip()
    if not name:
        raise HTTPException(status_code=400, detail="A folder name is required.")
    return JSONResponse(store.create_exercise_folder(name, created_by=username))


@app.get("/api/folders")
async def list_folders(request: Request) -> JSONResponse:
    """List the current teacher's exercise folders with their exercises."""
    username = _teacher_only(request)
    return JSONResponse(store.list_exercise_folders(created_by=username))


@app.delete("/api/folders/{folder_id}")
async def delete_folder(request: Request, folder_id: int) -> JSONResponse:
    """Delete one of the current teacher's exercise folders."""
    username = _teacher_only(request)
    if not store.delete_exercise_folder(folder_id, created_by=username):
        raise HTTPException(status_code=404, detail="Folder not found.")
    return JSONResponse({"ok": True})


@app.post("/api/folders/{folder_id}/exercises")
async def add_folder_exercise(request: Request, folder_id: int) -> JSONResponse:
    """Add an exercise to a folder (owner teacher only)."""
    username = _teacher_only(request)
    folder = store.get_exercise_folder(folder_id)
    if folder is None or folder["created_by"] != username:
        raise HTTPException(status_code=404, detail="Folder not found.")
    body = await request.json()
    exercise_id = (body.get("exercise_id") or "").strip()
    if not exercise_id or store.get_exercise(exercise_id) is None:
        raise HTTPException(status_code=404, detail="Exercise not found.")
    store.add_exercise_to_folder(folder_id, exercise_id)
    return JSONResponse({"ok": True, "exercises": store.exercise_folder_members(folder_id)})


@app.get("/api/folders/{folder_id}/results")
async def folder_results(request: Request, folder_id: int) -> _Response:
    """Export a folder's combined results as ``username;task;score`` CSV (teacher only).

    One row per (assigned student, member exercise): ``score`` is 1 if the
    student completed the exercise and 0 otherwise.
    """
    username = _teacher_only(request)
    folder = store.get_exercise_folder(folder_id)
    if folder is None or folder["created_by"] != username:
        raise HTTPException(status_code=404, detail="Folder not found.")
    members = store.exercise_folder_members(folder_id)
    # One column per exercise (``e1``, ``e2``, ...), one row per student the
    # folder itself is assigned to (not students assigned to individual members).
    header = "email," + ",".join(f"e{i + 1}" for i in range(len(members)))
    students = store.folder_assignment_students(folder_id)
    lines = [header]
    for student in students:
        statuses = [
            "1" if exercise_id in store.completed_ids(student) else "0" for exercise_id in members
        ]
        lines.append(f"{student}," + ",".join(statuses))
    return _Response("\n".join(lines) + "\n", media_type="text/csv")


@app.post("/api/folders/{folder_id}/assignments")
async def assign_folder(request: Request, folder_id: int) -> JSONResponse:
    """Assign every exercise in a folder to a group or a student (teacher only).

    Assigning a folder automatically assigns all of its member exercises, so
    students see them without any per-exercise assignment.
    """
    username = _teacher_only(request)
    folder = store.get_exercise_folder(folder_id)
    if folder is None or folder["created_by"] != username:
        raise HTTPException(status_code=404, detail="Folder not found.")
    body = await request.json()
    target_type = body.get("target_type")
    target = (body.get("target") or "").strip()
    if target_type not in ("group", "student"):
        raise HTTPException(status_code=400, detail="target_type must be 'group' or 'student'.")
    if not target:
        raise HTTPException(status_code=400, detail="A target is required.")
    if target_type == "student" and not store.get_user(target):
        raise HTTPException(status_code=404, detail=f"No account named '{target}'.")
    if target_type == "group":
        try:
            group = store.get_group(int(target))
        except ValueError:
            group = None
        if group is None:
            raise HTTPException(status_code=404, detail="Group not found.")
    store.set_folder_assignment(folder_id, target_type, target)
    count = store.assign_exercise_folder(folder_id, target_type, target)
    return JSONResponse({"ok": True, "assigned": count})


@app.get("/api/students")
async def list_students(request: Request) -> JSONResponse:
    """List the existing student accounts (teacher only)."""
    _teacher_only(request)
    return JSONResponse(store.list_students())


@app.post("/api/students")
async def create_student(request: Request) -> JSONResponse:
    """Create a new student account in a group (teacher only).

    Lets the teacher provision accounts for students by username, optionally
    enrolling them into a group immediately.
    """
    _teacher_only(request)
    body = await request.json()
    username = (body.get("username") or "").strip()
    password = body.get("password") or ""
    if not username:
        raise HTTPException(status_code=400, detail="A username is required.")
    if len(password) < 4:
        raise HTTPException(status_code=400, detail="Password must be at least 4 characters.")
    if not store.create_user(username, password, role="student"):
        raise HTTPException(status_code=409, detail="That username is already taken.")
    group_id = body.get("group_id")
    if group_id is not None:
        try:
            group_id = int(group_id)
        except (ValueError, TypeError):
            group_id = None
        if group_id is not None and store.get_group(group_id) is not None:
            store.add_group_member(group_id, username)
    return JSONResponse({"ok": True, "username": username})


@app.post("/api/exercises/{exercise_id}/assignments")
async def assign_exercise(request: Request, exercise_id: str) -> JSONResponse:
    """Assign an exercise to a group or an individual student (teacher only)."""
    _teacher_only(request)
    if store.get_exercise(exercise_id) is None:
        raise HTTPException(status_code=404, detail="Exercise not found.")
    body = await request.json()
    target_type = body.get("target_type")
    target = (body.get("target") or "").strip()
    if target_type not in ("group", "student"):
        raise HTTPException(status_code=400, detail="target_type must be 'group' or 'student'.")
    if not target:
        raise HTTPException(status_code=400, detail="A target is required.")
    if target_type == "student" and not store.get_user(target):
        raise HTTPException(status_code=404, detail=f"No account named '{target}'.")
    if target_type == "group":
        try:
            group = store.get_group(int(target))
        except ValueError:
            group = None
        if group is None:
            raise HTTPException(status_code=404, detail="Group not found.")
    store.assign_exercise(exercise_id, target_type, target)
    return JSONResponse({"ok": True})


@app.delete("/api/exercises/{exercise_id}/assignments")
async def unassign_exercise(request: Request, exercise_id: str) -> JSONResponse:
    """Remove an assignment of an exercise (teacher only)."""
    _teacher_only(request)
    body = await request.json()
    target_type = body.get("target_type")
    target = (body.get("target") or "").strip()
    if target_type not in ("group", "student"):
        raise HTTPException(status_code=400, detail="target_type must be 'group' or 'student'.")
    if not target:
        raise HTTPException(status_code=400, detail="A target is required.")
    store.unassign_exercise(exercise_id, target_type, target)
    return JSONResponse({"ok": True})


@app.get("/api/exercises/{exercise_id}/assignments")
async def list_assignments(request: Request, exercise_id: str) -> JSONResponse:
    """The groups/students an exercise is assigned to (teacher only)."""
    _teacher_only(request)
    if store.get_exercise(exercise_id) is None:
        raise HTTPException(status_code=404, detail="Exercise not found.")
    return JSONResponse(store.assignments_for_exercise(exercise_id))


@app.get("/api/exercises/{exercise_id}/results")
async def exercise_results(request: Request, exercise_id: str) -> _Response:
    """Export an exercise's results as ``email,e1`` CSV (teacher only).

    Only students the exercise is assigned to are included; the single column
    ``e1`` is 1 if the student completed it and 0 otherwise.
    """
    _teacher_only(request)
    if store.get_exercise(exercise_id) is None:
        raise HTTPException(status_code=404, detail="Exercise not found.")
    lines = ["email,e1"]
    for student in store.assigned_students_for_exercise(exercise_id):
        score = 1 if exercise_id in store.completed_ids(student) else 0
        lines.append(f"{student},{score}")
    return _Response("\n".join(lines) + "\n", media_type="text/csv")


@app.get("/api/exercises")
async def list_available_exercises(request: Request) -> JSONResponse:
    """The exercises a learner may see, with completion markers.

    ``?view=assigned`` returns the "assigned tasks" list (private exercises
    assigned to the user or their groups, plus all public ones). ``?view=public``
    returns only public exercises. Teachers see everything in either view.
    """
    learner = _current_user(request) or "anonymous"
    completed = store.completed_ids(learner)
    view = request.query_params.get("view", "assigned")
    exercises = store.list_visible_exercises(learner, assigned_view=(view != "public"))
    items = [{**store.to_public(ex), "completed": ex["id"] in completed} for ex in exercises]
    for ex, item in zip(exercises, items):
        # Folders the exercise belongs to, so the sidebar can group them.
        item["folders"] = store.exercise_folders_for_exercise(ex["id"])
    if store.is_teacher(learner):
        # Teachers manage their own exercises, so expose the author so the
        # sidebar can separate "my exercises" from other teachers'.
        for ex, item in zip(exercises, items):
            item["created_by"] = ex["created_by"]
    return JSONResponse(items)


@app.get("/api/exercises/{exercise_id}")
async def get_exercise(request: Request, exercise_id: str) -> JSONResponse:
    """Return a stored exercise (program, harness, task) by id (US-013).

    Teachers receive the full harness and the solution file. Learners receive
    only the first few harness cases (the rest are hidden tests) and never the
    solution, so they cannot read the expected answers.
    """
    exercise = store.get_exercise(exercise_id)

    if exercise is None:
        raise HTTPException(status_code=404, detail="exercise not found")
    username = _current_user(request) or "anonymous"
    if not store.can_access_exercise(exercise_id, username):
        raise HTTPException(status_code=403, detail="This exercise is not assigned to you.")
    teacher = store.is_teacher(username)

    await track_event(
        "exercise_started",
        request.state.learner_id,
        {
            "exercise_id": exercise_id,
            "source": "web",
        },
    )

    return JSONResponse(
        {
            "id": exercise["id"],
            "task": exercise["task"],
            "generator": exercise["generator"],
            "source": exercise["source"],
            # Learners see only the first few harness cases; teachers see all.
            "harness": (
                exercise["harness"] if teacher else generator.student_harness(exercise["harness"])
            ),
            "name": exercise["name"],
            "description": exercise.get("description"),
            "files": exercise.get("files", {}),
            "visibility": exercise.get("visibility", "private"),
            "created_by": exercise.get("created_by"),
            "solution": exercise.get("solution") if teacher else None,
            # Learners track progress only on assigned (private) exercises,
            # never on public ones.
            "tracking": (not teacher) and store.assigned_to_user(username, exercise_id),
            "git_clone_url": (f"{_git_base_url()}/git/{exercise_id}.git" if teacher else None),
        }
    )


# ---- Learner progress tracking (server-side git on the learner's behalf) ----


def _tracking_learner(request: Request, exercise_id: str) -> str:
    """The learner allowed to track an exercise, or a 403 if it is not assigned."""
    learner = _login_required(request)
    if not store.assigned_to_user(learner, exercise_id):
        raise HTTPException(
            status_code=403, detail="Progress is only tracked on assigned exercises."
        )
    return learner


@app.post("/api/exercises/{exercise_id}/track/start")
async def track_start(request: Request, exercise_id: str) -> JSONResponse:
    """Begin tracking a learner's work on an assigned exercise.

    Creates the learner's branch (from the exercise's ``main``) so their
    progress has a home. Idempotent; the learner never touches git directly.
    """
    learner = _tracking_learner(request, exercise_id)
    branch = gitstore.branch_for(learner)
    gitstore.ensure_branch(exercise_id, branch)
    return JSONResponse({"ok": True, "branch": branch})


@app.post("/api/exercises/{exercise_id}/track/push")
async def track_push(request: Request, exercise_id: str) -> JSONResponse:
    """Commit the learner's current source to their branch if it changed.

    The learner's client calls this periodically while the exercise is open.
    The commit message is a timestamp and the learner's username, so the
    teacher can reconstruct exactly when and what was worked on.
    """
    learner = _tracking_learner(request, exercise_id)
    body = await request.json()
    source = body.get("source")
    if source is None:
        raise HTTPException(status_code=400, detail="missing source")
    snapshot = {"exercise.py": source}
    for name, content in (body.get("files") or {}).items():
        snapshot[name] = content
    branch = gitstore.branch_for(learner)
    now = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S")
    committed = gitstore.commit_snapshot(exercise_id, branch, snapshot, f"{now} {learner}")
    return JSONResponse({"ok": True, "committed": committed})


@app.get("/api/exercises/{exercise_id}/track/status")
async def track_status(request: Request, exercise_id: str) -> JSONResponse:
    """Whether the learner's branch is behind the exercise's main branch.

    When the teacher updates the exercise (main advances), the learner's branch
    no longer merges into main, signalling the client to offer an update.
    """
    learner = _tracking_learner(request, exercise_id)
    branch = gitstore.branch_for(learner)
    return JSONResponse({"updated": gitstore.branch_updated(exercise_id, branch)})


@app.post("/api/exercises/{exercise_id}/track/rebase")
async def track_rebase(request: Request, exercise_id: str) -> JSONResponse:
    """Rebase the learner's branch onto the updated main branch.

    On success returns the merged files so the client can bring the learner's
    local copy up to date while keeping their edits. On conflict the branch is
    left untouched and the client falls back to a manual update.
    """
    learner = _tracking_learner(request, exercise_id)
    branch = gitstore.branch_for(learner)
    ok, conflicted = gitstore.rebase_branch(exercise_id, branch)
    files = gitstore.read_branch_files(exercise_id, branch) if ok else {}
    return JSONResponse({"ok": ok, "conflicted": conflicted, "files": files})


@app.get("/api/exercises/{exercise_id}/track/files")
async def track_files(request: Request, exercise_id: str) -> JSONResponse:
    """The current main-branch files (used for a manual update)."""
    _tracking_learner(request, exercise_id)
    return JSONResponse({"files": gitstore.read_main_files(exercise_id)})


@app.get("/api/extension/download")
async def download_extension() -> FileResponse:
    """Serve the packaged VS Code extension for download (US-017).

    The file is expected at ``vscode-extension/*.vsix``; a placeholder package
    is served when none is built so the page still works.
    """
    candidates = sorted((BASE_DIR.parent / "vscode-extension").glob("*.vsix"))
    if candidates:
        return FileResponse(str(candidates[-1]), filename=candidates[-1].name)
    # Fallback: a small text placeholder explaining where the package is built.
    placeholder = (
        "Debugging Gym VS Code extension package.\n"
        "Run `npm install && npm run compile && npx vsce package` in vscode-extension/ "
        "to build the .vsix served here.\n"
    )
    return JSONResponse({"note": placeholder.strip()})


# Static assets (CSS, JS).
app.mount("/static", StaticFiles(directory=str(STATIC_DIR)), name="static")


@app.exception_handler(HTTPException)
async def http_exception_handler(
    request: Request,
    exc: HTTPException,
) -> JSONResponse:
    return JSONResponse(
        {"detail": exc.detail},
        status_code=exc.status_code,
    )
