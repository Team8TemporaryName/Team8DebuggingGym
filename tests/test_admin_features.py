"""Tests for admin features: CSV user import, assignment folders, results export."""

import os

from fastapi.testclient import TestClient

from app import store
from app.main import app


def _client(tmp_db: str) -> TestClient:
    os.environ["DEBUGGING_GYM_DB"] = tmp_db
    store.DB_PATH = tmp_db
    store.init_db()
    return TestClient(app)


def _teacher_headers(client: TestClient) -> dict:
    session = client.post(
        "/api/auth/login", json={"username": "teacher", "password": "teacher123"}
    ).json()["session"]
    return {"x-session": session}


def _student(client: TestClient, username: str) -> dict:
    session = client.post(
        "/api/auth/register", json={"username": username, "password": "pass1234"}
    ).json()["session"]
    return {"username": username, "headers": {"x-session": session}}


def _store_exercise(client: TestClient, teacher: dict) -> dict:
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
    return client.get(f"/api/exercises/{res.json()['id']}").json()


def test_csv_import_records_group_membership(tmp_path):
    client = _client(str(tmp_path / "gym.db"))
    teacher = _teacher_headers(client)
    resp = client.post(
        "/api/students/import",
        headers=teacher,
        json={
            "csv": (
                "alice@example.com,Alice,Smith,GroupA,CS101\n"
                "bob@example.com,Bob,Jones,GroupA,CS101\n"
                "carol@example.com,Carol,Lee,GroupB,CS101"
            )
        },
    )
    assert resp.status_code == 200
    assert resp.json()["recorded"] == 3

    # The import itself does not create accounts.
    assert store.get_user("alice@example.com") is None

    # Groups are created on demand, but stay empty until the students register.
    groups = client.get("/api/groups", headers=teacher).json()
    by_name = {g["name"]: g["members"] for g in groups}
    assert by_name["GroupA"] == []
    assert by_name["GroupB"] == []

    # A missing/incomplete row is rejected.
    bad = client.post(
        "/api/students/import",
        headers=teacher,
        json={"csv": "bob@example.com,Bob,Jones,GroupA"},
    ).json()
    assert bad["recorded"] == 0
    assert len(bad["errors"]) == 1

    # Registering with the email joins the recorded group automatically.
    _student(client, "alice@example.com")
    _student(client, "bob@example.com")
    groups = client.get("/api/groups", headers=teacher).json()
    by_name = {g["name"]: g["members"] for g in groups}
    assert sorted(by_name["GroupA"]) == ["alice@example.com", "bob@example.com"]


def test_results_export_only_assigned_students(tmp_path):
    client = _client(str(tmp_path / "gym.db"))
    teacher = _teacher_headers(client)
    ex = _store_exercise(client, teacher)

    # Two students, one assigned and one not.
    alice = _student(client, "alice")
    _student(client, "bob")
    client.post(
        f"/api/exercises/{ex['id']}/assignments",
        headers=teacher,
        json={"target_type": "student", "target": "alice"},
    )

    rows = client.get(f"/api/exercises/{ex['id']}/results", headers=teacher).text.splitlines()
    assert rows[0] == "email,e1"
    assert rows[1] == "alice,0"
    assert "bob" not in rows

    # Alice solves it -> score flips to 1.
    fixed = ex["source"].replace("range(len(nums) - 1)", "range(len(nums))")
    client.post(
        f"/api/exercises/{ex['id']}/verify", json={"source": fixed}, headers=alice["headers"]
    )
    rows = client.get(f"/api/exercises/{ex['id']}/results", headers=teacher).text.splitlines()
    assert "alice,1" in rows


def test_folder_assigns_all_member_exercises(tmp_path):
    client = _client(str(tmp_path / "gym.db"))
    teacher = _teacher_headers(client)
    ex1 = _store_exercise(client, teacher)
    ex2 = _store_exercise(client, teacher)

    folder = client.post("/api/folders", headers=teacher, json={"name": "Week 1"}).json()
    client.post(
        f"/api/folders/{folder['id']}/exercises",
        headers=teacher,
        json={"exercise_id": ex1["id"]},
    )
    client.post(
        f"/api/folders/{folder['id']}/exercises",
        headers=teacher,
        json={"exercise_id": ex2["id"]},
    )

    alice = _student(client, "alice")
    res = client.post(
        f"/api/folders/{folder['id']}/assignments",
        headers=teacher,
        json={"target_type": "student", "target": "alice"},
    ).json()
    assert res["assigned"] == 2

    assigned = client.get("/api/exercises?view=assigned", headers=alice["headers"]).json()
    ids = {i["id"] for i in assigned}
    assert ex1["id"] in ids and ex2["id"] in ids
    # The assigned items carry their folder so the client can group them.
    item = next(i for i in assigned if i["id"] == ex1["id"])
    assert any(f["name"] == "Week 1" for f in item["folders"])


def test_folder_results_export_matrix(tmp_path):
    client = _client(str(tmp_path / "gym.db"))
    teacher = _teacher_headers(client)
    ex1 = _store_exercise(client, teacher)
    ex2 = _store_exercise(client, teacher)

    folder = client.post("/api/folders", headers=teacher, json={"name": "Week 1"}).json()
    for ex in (ex1, ex2):
        client.post(
            f"/api/folders/{folder['id']}/exercises",
            headers=teacher,
            json={"exercise_id": ex["id"]},
        )

    alice = _student(client, "alice@example.com")
    bob = _student(client, "bob@example.com")
    group = client.post("/api/groups", headers=teacher, json={"name": "G"}).json()
    for student in (alice, bob):
        client.post(
            f"/api/groups/{group['id']}/members",
            headers=teacher,
            json={"username": student["username"]},
        )
    client.post(
        f"/api/folders/{folder['id']}/assignments",
        headers=teacher,
        json={"target_type": "group", "target": str(group["id"])},
    )

    # Alice solved the first exercise only.
    store.mark_completed(ex1["id"], alice["username"])

    rows = client.get(f"/api/folders/{folder['id']}/results", headers=teacher).text.splitlines()
    assert rows[0] == "email,e1,e2"
    by_email = {r.split(",")[0]: r.split(",")[1:] for r in rows[1:]}
    # Alice solved exactly one of the two exercises; bob solved neither.
    assert sorted(by_email["alice@example.com"]) == ["0", "1"]
    assert by_email["bob@example.com"] == ["0", "0"]
