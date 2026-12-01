"""API tests for the Debugging Gym web app.

Run with: python -m pytest
"""

from __future__ import annotations

import itertools

from fastapi.testclient import TestClient

from app.main import app

_student_seq = itertools.count()


def _client() -> TestClient:
    return TestClient(app)


def _teacher_headers() -> dict:
    """A teacher session header, since only teachers can generate (US-016)."""
    session = _client().post(
        "/api/auth/login", json={"username": "teacher", "password": "teacher123"}
    ).json()["session"]
    return {"x-session": session}


def _student_headers() -> dict:
    """Register a fresh student account and return its session header."""
    username = f"student_{next(_student_seq)}"
    session = _client().post(
        "/api/auth/register", json={"username": username, "password": "pass1234"}
    ).json()["session"]
    return {"x-session": session}


def _store_exercise(client: TestClient, teacher: dict) -> dict:
    """Generate a draft and upload it as public; returns the full stored exercise.

    The uploaded exercise is made ``public`` so any logged-in learner can reach
    it, matching the pre-RBAC "any learner can access any exercise" semantics
    these API-mechanic tests assume. Dedicated RBAC tests cover private access.
    """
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
            "harness": draft["harness"],
            "visibility": "public",
        },
    )
    assert uploaded.status_code == 200
    return client.get(f"/api/exercises/{uploaded.json()['id']}").json()


def test_root_serves_the_front_end():
    """The root route serves the front end with the choose/verify controls."""
    client = _client()
    html = client.get("/").text
    assert "Debugging Gym" in html
    assert 'id="run-verify"' in html
    assert 'id="finish"' in html
    assert 'id="editor"' in html


def test_kinds_returns_the_catalogue():
    """GET /api/kinds returns the problem kinds with summaries."""
    kinds = _client().get("/api/kinds").json()
    assert "off-by-one" in kinds
    assert "summary" in kinds["off-by-one"]


def test_create_exercise_returns_a_valid_exercise():
    """A stored exercise has an id, name, source, harness, and task."""
    client = _client()
    ex = _store_exercise(client, _teacher_headers())
    assert ex["id"].startswith("ex-")
    assert ex["name"]
    assert ex["source"] and ex["harness"] and ex["task"]


def test_upload_rejects_missing_source():
    """POST /api/exercises with an incomplete payload returns 400."""
    resp = _client().post(
        "/api/exercises",
        json={"name": "n", "task": "t", "harness": "h"},
        headers=_teacher_headers(),
    )
    assert resp.status_code == 400


def test_multi_file_exercise_roundtrips_and_verifies():
    """A multi-file exercise is stored, returned, and verified with its files."""
    client = _client()
    teacher = _teacher_headers()
    source = "from helper import add\n\ndef total(nums):\n    return add(sum(nums), 0)\n"
    harness = "from exercise import total\ndef test_total():\n    assert total([1, 2, 3]) == 6\n"
    files = {"helper.py": "def add(a, b):\n    return a + b\n"}
    u = client.post(
        "/api/exercises",
        headers=teacher,
        json={"name": "Multi", "description": "d", "task": "fix", "source": source, "harness": harness, "files": files, "visibility": "public"},
    ).json()
    fetched = client.get(f"/api/exercises/{u['id']}").json()
    assert fetched["files"] == files
    # With the helper file present the harness runs and passes.
    ok = client.post(
        f"/api/exercises/{u['id']}/verify",
        json={"source": source, "files": files},
        headers=_student_headers(),
    ).json()
    assert ok["passed"] is True
    # Without the helper file the import fails, so the exercise does not pass.
    fail = client.post(
        f"/api/exercises/{u['id']}/verify",
        json={"source": source},
        headers=_student_headers(),
    ).json()
    assert fail["passed"] is False


def test_student_cannot_generate():
    """US-016: a logged-out user cannot upload an exercise."""
    resp = _client().post(
        "/api/exercises", json={"name": "n", "task": "t", "source": "s", "harness": "h"}
    )
    assert resp.status_code == 401


def test_student_cannot_generate_even_when_logged_in():
    """US-016: a logged-in student still cannot upload."""
    resp = _client().post(
        "/api/exercises",
        json={"name": "n", "task": "t", "source": "s", "harness": "h"},
        headers=_student_headers(),
    )
    assert resp.status_code == 403


def test_register_creates_student_account():
    """Registration creates a student account and logs it in."""
    username = f"bob_{next(_student_seq)}"
    client = _client()
    res = client.post("/api/auth/register", json={"username": username, "password": "secret99"})
    assert res.status_code == 200
    assert res.json()["role"] == "student"
    assert res.json()["session"]
    # The new student can log in again with the same credentials.
    login = client.post("/api/auth/login", json={"username": username, "password": "secret99"})
    assert login.status_code == 200
    assert login.json()["role"] == "student"


def test_register_rejects_duplicate_username():
    """A second registration with the same username is rejected."""
    username = f"dup_{next(_student_seq)}"
    client = _client()
    client.post("/api/auth/register", json={"username": username, "password": "secret99"})
    dup = client.post("/api/auth/register", json={"username": username, "password": "secret99"})
    assert dup.status_code == 409


def test_verify_rejects_missing_source():
    """POST /api/exercises/{id}/verify without source returns 400."""
    client = _client()
    ex = _store_exercise(client, _teacher_headers())
    resp = client.post(
        f"/api/exercises/{ex['id']}/verify", json={}, headers=_student_headers()
    )
    assert resp.status_code == 400


def test_verify_requires_login():
    """A logged-out user cannot submit a fix (US-016)."""
    client = _client()
    ex = _store_exercise(client, _teacher_headers())
    resp = client.post(f"/api/exercises/{ex['id']}/verify", json={"source": "x"})
    assert resp.status_code == 401


def test_verify_unknown_exercise_returns_404():
    """POST /api/exercises/{unknown}/verify returns 404."""
    resp = _client().post("/api/exercises/ex-missing/verify", json={"source": "x"})
    assert resp.status_code == 404


def test_launch_returns_debugpy_config():
    """GET /api/exercises/{id}/launch returns a debugpy attach configuration."""
    client = _client()
    teacher = _teacher_headers()
    ex = _store_exercise(client, teacher)
    launch = client.get(f"/api/exercises/{ex['id']}/launch", headers=teacher).json()
    conf = launch["launch_json"]["configurations"][0]
    assert conf["type"] == "debugpy"
    assert conf["request"] == "attach"
    assert "connect" in conf


def test_launch_unknown_exercise_returns_404():
    """GET /api/exercises/{unknown}/launch returns 404."""
    resp = _client().get("/api/exercises/ex-missing/launch")
    assert resp.status_code == 404


def test_static_app_js_served():
    """The front-end bundle is served."""
    js = _client().get("/static/app.js").text
    assert "highlightPython" in js
    assert "finishExercise" in js


def test_generic_verify_with_harness():
    """POST /api/verify verifies a source against an explicit harness.

    This lets a learner reopen a saved exercise whose id is no longer in the
    server's memory (feedback point 4).
    """
    import asyncio

    from app import generator

    ex = asyncio.new_event_loop().run_until_complete(generator.create_exercise("off-by-one"))
    client = _client()
    session = _student_headers()
    buggy = client.post(
        "/api/verify", json={"source": ex["source"], "harness": ex["harness"]}, headers=session
    ).json()
    assert buggy["passed"] is False

    fixed = ex["source"].replace("range(len(nums) - 1)", "range(len(nums))")
    ok = client.post(
        "/api/verify", json={"source": fixed, "harness": ex["harness"]}, headers=session
    ).json()
    assert ok["passed"] is True


def test_generic_verify_requires_harness():
    """POST /api/verify rejects a missing harness."""
    resp = _client().post("/api/verify", json={"source": "x"}, headers=_student_headers())
    assert resp.status_code == 400


def test_learner_id_persists_and_first_visit_is_tracked(monkeypatch):
    from app import main

    events = []

    async def fake_track_event(event_name, learner_id, properties):
        events.append((event_name, learner_id, properties))
        return True

    monkeypatch.setattr(main, "track_event", fake_track_event)

    client = _client()
    first_response = client.get("/")
    second_response = client.get("/")

    assert first_response.cookies.get("dg_learner_id")
    assert first_response.cookies["dg_learner_id"] == second_response.cookies["dg_learner_id"]

    visits = [event for event in events if event[0] == "app_opened"]
    assert len(visits) == 2
    assert visits[0][2]["first_visit"] is True
    assert visits[1][2]["first_visit"] is False


def test_exercise_routes_track_analytics_events(monkeypatch):
    from app import main

    events = []

    async def fake_track_event(event_name, learner_id, properties):
        events.append((event_name, learner_id, properties))
        return True

    monkeypatch.setattr(main, "track_event", fake_track_event)

    client = _client()
    # exercise = client.post(
    #     "/api/exercises",
    #     json={"kind": "off-by-one"},
    # ).json()

    exercise = client.post(
        "/api/exercises",
        json={"kind": "off-by-one"},
        headers=_teacher_headers(),
    ).json()

    client.get(f"/api/exercises/{exercise['id']}/launch")

    fixed_source = exercise["source"].replace(
        "range(len(nums) - 1)",
        "range(len(nums))",
    )

    response = client.post(
        f"/api/exercises/{exercise['id']}/verify",
        json={"source": fixed_source},
    )

    assert response.status_code == 200
    assert response.json()["passed"] is True

    event_names = [event[0] for event in events]
    assert "exercise_generated" in event_names
    assert "exercise_started" in event_names
    assert "verification_run" in event_names
    assert "exercise_completed" in event_names

    learner_ids = {event[1] for event in events}
    assert len(learner_ids) == 1


def test_analytics_events_include_valid_sources(monkeypatch):
    from app import main

    events = []

    async def fake_track_event(event_name, learner_id, properties):
        events.append(properties)
        return True

    monkeypatch.setattr(main, "track_event", fake_track_event)

    client = _client()
    # exercise = client.post(
    #     "/api/exercises",
    #     json={"kind": "off-by-one"},
    # ).json()
    exercise = client.post(
        "/api/exercises",
        json={"kind": "off-by-one"},
        headers=_teacher_headers(),
    ).json()

    client.get(f"/api/exercises/{exercise['id']}/launch")

    for properties in events:
        assert properties["source"] in {
            "web",
            "usability-test",
            "smoke",
        }
