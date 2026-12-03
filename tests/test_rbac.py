"""Tests for exercise RBAC: groups, group membership, and assignments.

Covers the teacher management utilities (create groups, enrol students,
create student accounts) and the access model (teachers can access any
exercise; students see public exercises and exercises assigned to them or to
their groups; group access follows dynamic current membership).
"""

import itertools

from fastapi.testclient import TestClient

from app import store
from app.main import app

_seq = itertools.count()

TEACHER_USERNAME = "teacher"
TEACHER_PASSWORD = "teacher123"


def _client(tmp_db: str) -> TestClient:
    store.DB_PATH = tmp_db
    store.init_db()
    return TestClient(app)


def _teacher_headers(client: TestClient) -> dict:
    session = client.post(
        "/api/auth/login", json={"username": TEACHER_USERNAME, "password": TEACHER_PASSWORD}
    ).json()["session"]
    return {"x-session": session}


def _register(client: TestClient, prefix: str = "stud") -> dict:
    username = f"{prefix}_{next(_seq)}"
    session = client.post(
        "/api/auth/register", json={"username": username, "password": "pass1234"}
    ).json()["session"]
    return {"username": username, "headers": {"x-session": session}}


def _store_exercise(client: TestClient, teacher: dict, visibility: str) -> dict:
    """Upload a generated exercise with the given visibility."""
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
            "visibility": visibility,
        },
    )
    assert res.status_code == 200
    return res.json()


def test_teacher_can_access_any_exercise(tmp_path):
    """A teacher can fetch even a private, unassigned exercise."""
    client = _client(str(tmp_path / "gym.db"))
    teacher = _teacher_headers(client)
    ex = _store_exercise(client, teacher, "private")
    fetched = client.get(f"/api/exercises/{ex['id']}", headers=teacher)
    assert fetched.status_code == 200
    assert fetched.json()["id"] == ex["id"]


def test_student_cannot_access_private_unassigned_exercise(tmp_path):
    """A private exercise not assigned to a student is hidden from them."""
    client = _client(str(tmp_path / "gym.db"))
    teacher = _teacher_headers(client)
    ex = _store_exercise(client, teacher, "private")
    student = _register(client)
    assert client.get(f"/api/exercises/{ex['id']}", headers=student["headers"]).status_code == 403
    listed = client.get("/api/exercises", headers=student["headers"]).json()
    assert all(i["id"] != ex["id"] for i in listed)


def test_student_can_access_public_exercise(tmp_path):
    """A public exercise is visible to and readable by any student."""
    client = _client(str(tmp_path / "gym.db"))
    teacher = _teacher_headers(client)
    ex = _store_exercise(client, teacher, "public")
    student = _register(client)
    assert client.get(f"/api/exercises/{ex['id']}", headers=student["headers"]).status_code == 200
    listed = client.get("/api/exercises?view=public", headers=student["headers"]).json()
    assert any(i["id"] == ex["id"] for i in listed)


def test_private_exercise_assigned_to_student_is_accessible(tmp_path):
    """A private exercise assigned to a student individually is accessible."""
    client = _client(str(tmp_path / "gym.db"))
    teacher = _teacher_headers(client)
    ex = _store_exercise(client, teacher, "private")
    student = _register(client)
    assign = client.post(
        f"/api/exercises/{ex['id']}/assignments",
        headers=teacher,
        json={"target_type": "student", "target": student["username"]},
    )
    assert assign.status_code == 200
    assert client.get(f"/api/exercises/{ex['id']}", headers=student["headers"]).status_code == 200
    listed = client.get("/api/exercises", headers=student["headers"]).json()
    assert any(i["id"] == ex["id"] for i in listed)


def test_group_assignment_follows_dynamic_membership(tmp_path):
    """Joining a group grants its assignments; leaving removes them."""
    client = _client(str(tmp_path / "gym.db"))
    teacher = _teacher_headers(client)
    ex = _store_exercise(client, teacher, "private")

    group = client.post("/api/groups", headers=teacher, json={"name": "Lab 1"}).json()
    assign = client.post(
        f"/api/exercises/{ex['id']}/assignments",
        headers=teacher,
        json={"target_type": "group", "target": str(group["id"])},
    )
    assert assign.status_code == 200

    student = _register(client)
    # Not in the group yet: the exercise is hidden.
    assert client.get(f"/api/exercises/{ex['id']}", headers=student["headers"]).status_code == 403
    # Enrol the student; access is granted dynamically.
    add = client.post(
        f"/api/groups/{group['id']}/members",
        headers=teacher,
        json={"username": student["username"]},
    )
    assert add.status_code == 200
    assert client.get(f"/api/exercises/{ex['id']}", headers=student["headers"]).status_code == 200
    # Leave the group; access is removed.
    remove = client.delete(
        f"/api/groups/{group['id']}/members/{student['username']}", headers=teacher
    )
    assert remove.status_code == 200
    assert client.get(f"/api/exercises/{ex['id']}", headers=student["headers"]).status_code == 403


def test_create_student_in_group(tmp_path):
    """A teacher can provision a student account and enrol it into a group."""
    client = _client(str(tmp_path / "gym.db"))
    teacher = _teacher_headers(client)
    group = client.post("/api/groups", headers=teacher, json={"name": "Lab 2"}).json()
    create = client.post(
        "/api/students",
        headers=teacher,
        json={"username": "provisioned", "password": "pass1234", "group_id": group["id"]},
    )
    assert create.status_code == 200
    groups = client.get("/api/groups", headers=teacher).json()
    assert "provisioned" in groups[0]["members"]
    # The provisioned account can log in as a student.
    login = client.post("/api/auth/login", json={"username": "provisioned", "password": "pass1234"})
    assert login.status_code == 200
    assert login.json()["role"] == "student"


def test_create_student_rejects_duplicate(tmp_path):
    """A teacher cannot create an account with an existing username."""
    client = _client(str(tmp_path / "gym.db"))
    teacher = _teacher_headers(client)
    client.post("/api/students", headers=teacher, json={"username": "dup", "password": "pass1234"})
    dup = client.post(
        "/api/students", headers=teacher, json={"username": "dup", "password": "pass1234"}
    )
    assert dup.status_code == 409


def test_enrol_unknown_student_rejected(tmp_path):
    """Enrolling a username with no account is rejected with a clear message."""
    client = _client(str(tmp_path / "gym.db"))
    teacher = _teacher_headers(client)
    group = client.post("/api/groups", headers=teacher, json={"name": "Lab"}).json()
    res = client.post(
        f"/api/groups/{group['id']}/members",
        headers=teacher,
        json={"username": "nobody"},
    )
    assert res.status_code == 404


def test_assign_unknown_student_rejected(tmp_path):
    """Assigning to an unknown student account is rejected."""
    client = _client(str(tmp_path / "gym.db"))
    teacher = _teacher_headers(client)
    ex = _store_exercise(client, teacher, "private")
    res = client.post(
        f"/api/exercises/{ex['id']}/assignments",
        headers=teacher,
        json={"target_type": "student", "target": "ghost"},
    )
    assert res.status_code == 404


def test_management_endpoints_require_teacher(tmp_path):
    """Students and anonymous users are blocked from teacher management APIs."""
    client = _client(str(tmp_path / "gym.db"))
    teacher = _teacher_headers(client)
    group = client.post("/api/groups", headers=teacher, json={"name": "G"}).json()
    student = _register(client)

    anonymous = {}
    cases = [
        ("post", "/api/groups", {"name": "X"}),
        ("get", "/api/groups", None),
        ("post", "/api/students", {"username": "u", "password": "pass"}),
        ("post", f"/api/groups/{group['id']}/members", {"username": "x"}),
        ("post", f"/api/exercises/{'ex-x'}/assignments", {"target_type": "student", "target": "x"}),
    ]
    for method, path, payload in cases:
        for headers in (anonymous, student["headers"]):
            kwargs = {"json": payload} if payload is not None else {}
            assert getattr(client, method)(path, headers=headers, **kwargs).status_code == (
                401 if headers is anonymous else 403
            )


def test_visibility_updatable_on_existing_exercise(tmp_path):
    """A teacher can flip visibility on update, changing student access."""
    client = _client(str(tmp_path / "gym.db"))
    teacher = _teacher_headers(client)
    ex = _store_exercise(client, teacher, "private")
    student = _register(client)
    assert client.get(f"/api/exercises/{ex['id']}", headers=student["headers"]).status_code == 403

    fetched = client.get(f"/api/exercises/{ex['id']}", headers=teacher).json()
    upd = client.put(
        f"/api/exercises/{ex['id']}",
        headers=teacher,
        json={
            "name": fetched["name"],
            "description": fetched.get("description") or "",
            "task": fetched["task"],
            "source": fetched["source"],
            "harness": fetched["harness"],
            "visibility": "public",
        },
    )
    assert upd.status_code == 200
    assert client.get(f"/api/exercises/{ex['id']}", headers=student["headers"]).status_code == 200


def test_group_deletion_removes_memberships(tmp_path):
    """Deleting a group revokes its members' access to its assignments."""
    client = _client(str(tmp_path / "gym.db"))
    teacher = _teacher_headers(client)
    ex = _store_exercise(client, teacher, "private")
    group = client.post("/api/groups", headers=teacher, json={"name": "Temp"}).json()
    student = _register(client)
    client.post(
        f"/api/groups/{group['id']}/members",
        headers=teacher,
        json={"username": student["username"]},
    )
    client.post(
        f"/api/exercises/{ex['id']}/assignments",
        headers=teacher,
        json={"target_type": "group", "target": str(group["id"])},
    )
    assert client.get(f"/api/exercises/{ex['id']}", headers=student["headers"]).status_code == 200
    assert client.delete(f"/api/groups/{group['id']}", headers=teacher).status_code == 200
    assert client.get(f"/api/exercises/{ex['id']}", headers=student["headers"]).status_code == 403


def test_teacher_can_view_and_copy_another_teachers_exercise(tmp_path):
    """A teacher can open another teacher's exercise and create their own copy."""
    client = _client(str(tmp_path / "gym.db"))
    teacher_a = _teacher_headers(client)
    ex_a = _store_exercise(client, teacher_a, "private")

    # A second teacher can read the full exercise (harness + solution).
    store.create_user("teacher_b", "otherpass", role="teacher")
    teacher_b = {
        "x-session": client.post(
            "/api/auth/login", json={"username": "teacher_b", "password": "otherpass"}
        ).json()["session"]
    }
    viewed = client.get(f"/api/exercises/{ex_a['id']}", headers=teacher_b)
    assert viewed.status_code == 200
    assert viewed.json()["source"]
    assert "solution" in viewed.json()

    # Teacher B makes a copy: a brand new exercise owned by them.
    body = viewed.json()
    copied = client.post(
        "/api/exercises",
        headers=teacher_b,
        json={
            "name": "Copied exercise",
            "description": body.get("description") or "",
            "task": body["task"],
            "source": body["source"],
            "solution": body["solution"] or "",
            "harness": body["harness"],
            "visibility": "private",
        },
    )
    assert copied.status_code == 200
    new_id = copied.json()["id"]
    assert new_id != ex_a["id"]
    fetched = client.get(f"/api/exercises/{new_id}", headers=teacher_b).json()
    assert fetched["name"] == "Copied exercise"
    assert fetched["created_by"] == "teacher_b"


def test_default_visibility_is_private(tmp_path):
    """An upload without a visibility field defaults to private."""
    client = _client(str(tmp_path / "gym.db"))
    teacher = _teacher_headers(client)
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
        },
    ).json()
    fetched = client.get(f"/api/exercises/{res['id']}", headers=teacher).json()
    assert fetched["visibility"] == "private"
