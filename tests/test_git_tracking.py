"""Tests for server-side git progress tracking and the hosted git server.

Covers: a git repository created per exercise (with only student-facing files),
teacher git credentials, learner tracking (start/push/status/rebase/files), and
the git HTTP endpoint (teacher-only, Basic auth).
"""

import base64
import secrets

from fastapi.testclient import TestClient

from app import generator, gitstore, store
from app.main import app


def _client(tmp_path) -> TestClient:
    store.DB_PATH = str(tmp_path / "gym.db")
    gitstore.REPOS_DIR = tmp_path / "repos"
    store.init_db()
    return TestClient(app)


def _teacher_headers(client: TestClient) -> dict:
    session = client.post(
        "/api/auth/login", json={"username": "teacher", "password": "teacher123"}
    ).json()["session"]
    return {"x-session": session}


def _student(client: TestClient) -> dict:
    username = f"stu_{secrets.token_hex(4)}"
    session = client.post(
        "/api/auth/register", json={"username": username, "password": "pass1234"}
    ).json()["session"]
    return {"username": username, "headers": {"x-session": session}}


def _store_private_exercise(client: TestClient, teacher: dict) -> str:
    draft = client.post(
        "/api/generate", json={"prompt": "an off-by-one total"}, headers=teacher
    ).json()
    res = client.post(
        "/api/exercises",
        headers=teacher,
        json={
            "name": draft["name"],
            "description": draft["description"],
            "task": draft["task"],
            "source": draft["source"],
            "solution": draft["solution"],
            "harness": draft["harness"],
            "visibility": "private",
        },
    )
    assert res.status_code == 200
    return res.json()["id"]


def _assign(client: TestClient, teacher: dict, exercise_id: str, username: str) -> None:
    res = client.post(
        f"/api/exercises/{exercise_id}/assignments",
        headers=teacher,
        json={"target_type": "student", "target": username},
    )
    assert res.status_code == 200


# --- repository lifecycle ----------------------------------------------------


def test_upload_creates_repo_with_student_facing_files(tmp_path):
    """Every stored exercise gets a repo whose main has only student-facing files."""
    client = _client(tmp_path)
    teacher = _teacher_headers(client)
    ex_id = _store_private_exercise(client, teacher)
    assert gitstore.repo_exists(ex_id)
    files = gitstore.read_main_files(ex_id)
    assert files["exercise.py"]
    assert files["task.md"]
    assert files["harness.py"]
    # The repo never contains the solution or the hidden (full) harness.
    assert "solution.py" not in files
    assert files["harness.py"].count("def test_") == generator.STUDENT_TEST_LIMIT


# --- teacher git credentials -------------------------------------------------


def test_git_credentials_teacher_only(tmp_path):
    """Teachers get git credentials; students are denied."""
    client = _client(tmp_path)
    teacher = _teacher_headers(client)
    ok = client.get("/api/git/credentials", headers=teacher).json()
    assert ok["username"].startswith("git-")
    assert ok["password"]
    assert "base_url" in ok
    student = _student(client)
    assert client.get("/api/git/credentials", headers=student["headers"]).status_code == 403


# --- tracking gating ---------------------------------------------------------


def test_tracking_only_for_assigned_private(tmp_path):
    """Public and unassigned exercises are not tracked; assigned ones are."""
    client = _client(tmp_path)
    teacher = _teacher_headers(client)
    private_id = _store_private_exercise(client, teacher)
    student = _student(client)
    # Not assigned yet -> 403.
    assert (
        client.post(
            f"/api/exercises/{private_id}/track/start", headers=student["headers"]
        ).status_code
        == 403
    )
    _assign(client, teacher, private_id, student["username"])
    start = client.post(f"/api/exercises/{private_id}/track/start", headers=student["headers"])
    assert start.status_code == 200
    assert start.json()["branch"] == gitstore.branch_for(student["username"])


def test_tracking_flag_on_exercise(tmp_path):
    """get_exercise reports tracking=true only for assigned private exercises."""
    client = _client(tmp_path)
    teacher = _teacher_headers(client)
    private_id = _store_private_exercise(client, teacher)
    student = _student(client)
    # Public exercise -> not tracked.
    draft = client.post("/api/generate", json={"prompt": "off-by-one"}, headers=teacher).json()
    pub_id = client.post(
        "/api/exercises",
        headers=teacher,
        json={
            "name": "pub",
            "description": "d",
            "task": draft["task"],
            "source": draft["source"],
            "solution": draft["solution"],
            "harness": draft["harness"],
            "visibility": "public",
        },
    ).json()["id"]
    assert (
        client.get(f"/api/exercises/{pub_id}", headers=student["headers"]).json()["tracking"]
        is False
    )
    _assign(client, teacher, private_id, student["username"])
    assert (
        client.get(f"/api/exercises/{private_id}", headers=student["headers"]).json()["tracking"]
        is True
    )


# --- progress tracking flow --------------------------------------------------


def test_track_push_commits_and_status_reports_update(tmp_path):
    """Snapshots are committed to the branch; main updates are detected."""
    client = _client(tmp_path)
    teacher = _teacher_headers(client)
    ex_id = _store_private_exercise(client, teacher)
    student = _student(client)
    _assign(client, teacher, ex_id, student["username"])
    branch = gitstore.branch_for(student["username"])

    assert (
        client.post(f"/api/exercises/{ex_id}/track/start", headers=student["headers"]).status_code
        == 200
    )

    push = client.post(
        f"/api/exercises/{ex_id}/track/push",
        headers=student["headers"],
        json={"source": "def total(nums):\n    return sum(nums)\n"},
    )
    assert push.status_code == 200
    assert push.json()["committed"] is True
    # Pushing identical state again does not create a new commit.
    again = client.post(
        f"/api/exercises/{ex_id}/track/push",
        headers=student["headers"],
        json={"source": "def total(nums):\n    return sum(nums)\n"},
    ).json()
    assert again["committed"] is False

    assert (
        client.get(f"/api/exercises/{ex_id}/track/status", headers=student["headers"]).json()[
            "updated"
        ]
        is False
    )

    # Teacher updates the exercise (main advances) -> the branch is now behind.
    fetched = client.get(f"/api/exercises/{ex_id}", headers=teacher).json()
    client.put(
        f"/api/exercises/{ex_id}",
        headers=teacher,
        json={
            "name": fetched["name"],
            "description": fetched["description"],
            "task": "Changed task wording.",
            "source": fetched["source"],
            "harness": fetched["harness"],
            "solution": fetched.get("solution") or "",
            "visibility": "private",
        },
    )
    assert (
        client.get(f"/api/exercises/{ex_id}/track/status", headers=student["headers"]).json()[
            "updated"
        ]
        is True
    )

    # The commit message recorded the timestamp and the learner's username.
    work = gitstore._workdir(ex_id, branch)
    log = gitstore._run(["git", "-C", str(work), "log", "--format=%s", "-n", "5"]).stdout
    assert student["username"] in log


def test_track_rebase_and_manual_files(tmp_path):
    """A clean rebase returns merged files; track/files returns main's files."""
    client = _client(tmp_path)
    teacher = _teacher_headers(client)
    ex_id = _store_private_exercise(client, teacher)
    student = _student(client)
    _assign(client, teacher, ex_id, student["username"])

    client.post(f"/api/exercises/{ex_id}/track/start", headers=student["headers"])
    client.post(
        f"/api/exercises/{ex_id}/track/push",
        headers=student["headers"],
        json={"source": "def total(nums):\n    return sum(nums)\n"},
    )

    # Teacher changes only the task text -> the learner's source rebases cleanly.
    fetched = client.get(f"/api/exercises/{ex_id}", headers=teacher).json()
    client.put(
        f"/api/exercises/{ex_id}",
        headers=teacher,
        json={
            "name": fetched["name"],
            "description": fetched["description"],
            "task": "A brand new task statement.",
            "source": fetched["source"],
            "harness": fetched["harness"],
            "solution": fetched.get("solution") or "",
            "visibility": "private",
        },
    )

    rebase = client.post(f"/api/exercises/{ex_id}/track/rebase", headers=student["headers"]).json()
    assert rebase["ok"] is True
    assert rebase["conflicted"] is False
    # The learner's source survived the rebase and the new task text is present.
    assert "sum(nums)" in rebase["files"]["exercise.py"]
    assert "brand new task statement" in rebase["files"]["task.md"]

    # Manual mode returns the current main files.
    manual = client.get(f"/api/exercises/{ex_id}/track/files", headers=student["headers"]).json()
    assert "exercise.py" in manual["files"]


# --- git HTTP endpoint -------------------------------------------------------


def _basic_header(username: str, password: str) -> dict:
    token = base64.b64encode(f"{username}:{password}".encode()).decode()
    return {"authorization": f"Basic {token}"}


def test_git_http_requires_auth_and_owner(tmp_path):
    """The git endpoint needs credentials and the repo owner's account."""
    client = _client(tmp_path)
    teacher = _teacher_headers(client)
    ex_id = _store_private_exercise(client, teacher)
    creds = client.get("/api/git/credentials", headers=teacher).json()

    url = f"/git/{ex_id}.git/info/refs?service=git-upload-pack"
    assert client.get(url).status_code == 401
    resp = client.get(url, headers=_basic_header(creds["username"], creds["password"]))
    assert resp.status_code == 200

    # A second teacher does not own the repo and cannot access it.
    store.create_user("other_teacher", "otherpass", role="teacher")
    other = {
        "x-session": client.post(
            "/api/auth/login", json={"username": "other_teacher", "password": "otherpass"}
        ).json()["session"]
    }
    other_creds = client.get("/api/git/credentials", headers=other).json()
    assert (
        client.get(
            url, headers=_basic_header(other_creds["username"], other_creds["password"])
        ).status_code
        == 404
    )
