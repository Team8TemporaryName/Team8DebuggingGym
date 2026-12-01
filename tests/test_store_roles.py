"""Tests for the server-side exercise store and the teacher/student interfaces.

Covers US-013 (server-stored exercises), US-014 (teacher access key),
US-015 (teacher generation), US-016 (student browse-only), US-017 (extension
download), and US-019 (progress tracking).
"""

import os

from fastapi.testclient import TestClient

from app import store
from app.main import app


def _client(tmp_db: str) -> TestClient:
    os.environ["DEBUGGING_GYM_DB"] = tmp_db
    # Re-initialise the store module against the temp database.
    store.DB_PATH = tmp_db
    store.init_db()
    return TestClient(app)


TEACHER_USERNAME = "teacher"
TEACHER_PASSWORD = "teacher123"


def _teacher_headers(client: TestClient) -> dict:
    """A teacher session header, since only teachers can generate (US-016)."""
    session = client.post(
        "/api/auth/login", json={"username": TEACHER_USERNAME, "password": TEACHER_PASSWORD}
    ).json()["session"]
    return {"x-session": session}


def _student_headers(client: TestClient, username: str = "alice") -> dict:
    """Register a student account and return its session header."""
    session = client.post(
        "/api/auth/register", json={"username": username, "password": "pass1234"}
    ).json()["session"]
    return {"x-session": session}


def _store_exercise(client: TestClient, teacher: dict) -> dict:
    """Generate a draft and upload it as public; returns the stored {id, name}.

    ``public`` lets these pre-RBAC API-mechanic tests fetch/list the exercise
    without an assignment; dedicated RBAC tests cover private access.
    """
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
            "harness": draft["harness"],
            "visibility": "public",
        },
    )
    assert res.status_code == 200
    return res.json()


def test_generated_exercise_is_stored_and_refetchable(tmp_path):
    """US-013: an uploaded exercise is persisted and retrievable by id."""
    tmp_db = str(tmp_path / "gym.db")
    client = _client(tmp_db)
    stored = _store_exercise(client, _teacher_headers(client))
    fetched = client.get(f"/api/exercises/{stored['id']}").json()
    assert fetched["id"] == stored["id"]
    assert fetched["source"]
    assert fetched["harness"]


def test_list_exercises_returns_stored_exercises(tmp_path):
    """US-016: the library endpoint lists the stored exercises."""
    tmp_db = str(tmp_path / "gym.db")
    client = _client(tmp_db)
    _store_exercise(client, _teacher_headers(client))
    items = client.get("/api/exercises?view=public").json()
    assert len(items) == 1
    assert items[0]["id"].startswith("ex-")


def test_teacher_login_with_valid_credentials(tmp_path):
    """The seeded teacher can log in with the configured username/password."""
    tmp_db = str(tmp_path / "gym.db")
    client = _client(tmp_db)
    res = client.post(
        "/api/auth/login", json={"username": TEACHER_USERNAME, "password": TEACHER_PASSWORD}
    )
    assert res.status_code == 200
    assert res.json()["role"] == "teacher"
    assert res.json()["session"]


def test_teacher_login_rejects_wrong_password(tmp_path):
    """A wrong password is rejected."""
    tmp_db = str(tmp_path / "gym.db")
    client = _client(tmp_db)
    res = client.post(
        "/api/auth/login", json={"username": TEACHER_USERNAME, "password": "wrong"}
    )
    assert res.status_code == 403


def test_teacher_can_generate_and_upload_with_custom_name(tmp_path):
    """US-015: a draft is not stored until the teacher uploads it."""
    tmp_db = str(tmp_path / "gym.db")
    client = _client(tmp_db)
    teacher = _teacher_headers(client)
    draft = client.post(
        "/api/generate", json={"prompt": "an off-by-one total"}, headers=teacher
    ).json()
    assert draft["name"]
    assert draft["description"]
    # Generating alone does not store anything on the server.
    assert client.get("/api/exercises").json() == []
    res = client.post(
        "/api/exercises",
        headers=teacher,
        json={
            "name": "My Off-by-one",
            "description": "A demo",
            "task": draft["task"],
            "source": draft["source"],
            "harness": draft["harness"],
            "visibility": "public",
        },
    )
    assert res.status_code == 200
    assert res.json()["name"] == "My Off-by-one"
    items = client.get("/api/exercises?view=public").json()
    assert any(i["name"] == "My Off-by-one" for i in items)


def test_generate_requires_login(tmp_path):
    """US-016: a logged-out user cannot generate a draft."""
    tmp_db = str(tmp_path / "gym.db")
    client = _client(tmp_db)
    assert client.post("/api/generate", json={"prompt": "x"}).status_code == 401


def test_generate_rejects_empty_prompt(tmp_path):
    """US-015: generation requires a prompt."""
    tmp_db = str(tmp_path / "gym.db")
    client = _client(tmp_db)
    teacher = _teacher_headers(client)
    assert client.post("/api/generate", json={"prompt": ""}, headers=teacher).status_code == 400


def test_upload_rejects_missing_name(tmp_path):
    """US-015: uploading requires a name."""
    tmp_db = str(tmp_path / "gym.db")
    client = _client(tmp_db)
    teacher = _teacher_headers(client)
    res = client.post(
        "/api/exercises",
        headers=teacher,
        json={"task": "t", "source": "s", "harness": "h"},
    )
    assert res.status_code == 400


def test_only_owner_can_update_exercise(tmp_path):
    """A teacher can update their own exercise; another teacher cannot."""
    tmp_db = str(tmp_path / "gym.db")
    client = _client(tmp_db)
    teacher = _teacher_headers(client)
    stored = _store_exercise(client, teacher)
    ex = client.get(f"/api/exercises/{stored['id']}", headers=teacher).json()
    assert ex["created_by"] == "teacher"
    # A second teacher cannot edit an exercise they did not create.
    store.create_user("other_teacher", "otherpass", role="teacher")
    other = {
        "x-session": client.post(
            "/api/auth/login", json={"username": "other_teacher", "password": "otherpass"}
        ).json()["session"]
    }
    hijack = client.put(
        f"/api/exercises/{stored['id']}",
        headers=other,
        json={"name": "Hijacked", "description": "", "task": ex["task"], "source": ex["source"], "harness": ex["harness"]},
    )
    assert hijack.status_code == 403
    # The owner can update name, description, and contents.
    ok = client.put(
        f"/api/exercises/{stored['id']}",
        headers=teacher,
        json={"name": "Updated name", "description": "New desc", "task": ex["task"], "source": ex["source"], "harness": ex["harness"]},
    )
    assert ok.status_code == 200
    assert ok.json()["name"] == "Updated name"
    fetched = client.get(f"/api/exercises/{stored['id']}").json()
    assert fetched["name"] == "Updated name"
    assert fetched["description"] == "New desc"


def test_extension_download_serves(tmp_path):
    """US-017: the extension download endpoint responds."""
    tmp_db = str(tmp_path / "gym.db")
    client = _client(tmp_db)
    res = client.get("/api/extension/download")
    assert res.status_code == 200


def test_completed_exercise_shows_marker(tmp_path):
    """US-019: a passing verify marks the exercise complete for the learner."""
    tmp_db = str(tmp_path / "gym.db")
    client = _client(tmp_db)
    teacher = _teacher_headers(client)
    stored = _store_exercise(client, teacher)
    ex = client.get(f"/api/exercises/{stored['id']}").json()
    # A student registers and solves the exercise; completion is per-account.
    student = _student_headers(client, "alice")
    fixed = ex["source"].replace("range(len(nums) - 1)", "range(len(nums))")
    res = client.post(
        f"/api/exercises/{ex['id']}/verify",
        json={"source": fixed},
        headers=student,
    )
    assert res.json()["passed"] is True
    items = client.get("/api/exercises?view=public", headers=student).json()
    completed = [i for i in items if i["id"] == ex["id"]]
    assert completed and completed[0]["completed"] is True