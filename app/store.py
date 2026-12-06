"""Server-side exercise store for Debugging Gym.

The MUP slice generated exercises in memory, so a learner's progress depended
on local state. This module persists exercises and their completion records in
a local SQLite database, giving every generated or teacher-curated exercise a
stable id the product can re-fetch and verify against, independent of any local
files (US-013).

It also holds the teacher access key used to switch interfaces (US-014) and the
completion records that drive progress tracking (US-019).
"""

from __future__ import annotations

import hashlib
import json
import os
import secrets
import sqlite3
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

_BASE_DIR = Path(__file__).resolve().parent
_PROJECT_ROOT = _BASE_DIR.parent
_db_env = os.environ.get("DEBUGGING_GYM_DB") or os.environ.get("DB_PATH")
if _db_env:
    _db_path = Path(_db_env).expanduser()
    # Resolve relative paths against the project root so ``./app/gym.db`` (the
    # documented default) works regardless of the current working directory.
    DB_PATH = str(_db_path if _db_path.is_absolute() else (_PROJECT_ROOT / _db_path).resolve())
else:
    DB_PATH = str(_BASE_DIR / "gym.db")

# The default teacher account, configured through the environment. It is seeded
# on first start so a fresh checkout can demo the teacher interface; general
# registration creates student accounts only.
TEACHER_USERNAME = os.environ.get("TEACHER_USERNAME", "teacher")
TEACHER_PASSWORD = os.environ.get("TEACHER_PASSWORD", "teacher123")

# Salted password hashing parameters (PBKDF2-HMAC-SHA256).
_PBKDF2_ITERATIONS = 100_000


def _hash_password(password: str, salt: str) -> str:
    """PBKDF2-HMAC-SHA256 of ``password`` with the given hex salt."""
    return hashlib.pbkdf2_hmac(
        "sha256",
        password.encode("utf-8"),
        bytes.fromhex(salt),
        _PBKDF2_ITERATIONS,
    ).hex()


def create_user(username: str, password: str, role: str = "student") -> bool:
    """Create a user with a salted password hash; False if the name is taken."""
    if not username or not password:
        return False
    conn = _connect()
    try:
        if conn.execute("SELECT 1 FROM users WHERE username = ?", (username,)).fetchone():
            return False
        salt = secrets.token_hex(16)
        conn.execute(
            "INSERT INTO users (username, password_hash, salt, role) VALUES (?, ?, ?, ?)",
            (username, _hash_password(password, salt), salt, role),
        )
        # Every user (teacher and student) gets a git account on the hosted
        # git server. Credentials are only ever handed to teachers; learners
        # interact with the repository through the app's tracking endpoints.
        conn.execute(
            "INSERT OR IGNORE INTO git_accounts (username, git_username, git_password) VALUES (?, ?, ?)",
            (username, f"git-{username}", secrets.token_hex(16)),
        )
        conn.commit()
        return True
    finally:
        conn.close()


def get_git_credentials(username: str) -> dict[str, str] | None:
    """The git account for a user, or None if it has not been provisioned."""
    conn = _connect()
    try:
        row = conn.execute(
            "SELECT git_username, git_password FROM git_accounts WHERE username = ?", (username,)
        ).fetchone()
    finally:
        conn.close()
    if row is None:
        return None
    return {"username": row["git_username"], "password": row["git_password"]}


def user_for_git_username(git_username: str) -> str | None:
    """The app username owning a git account, or None if it does not exist."""
    conn = _connect()
    try:
        row = conn.execute(
            "SELECT username FROM git_accounts WHERE git_username = ?", (git_username,)
        ).fetchone()
    finally:
        conn.close()
    return row["username"] if row else None


def get_user(username: str) -> dict[str, Any] | None:
    """The public user record (username and role); never the password hash."""
    conn = _connect()
    try:
        row = conn.execute(
            "SELECT username, role FROM users WHERE username = ?", (username,)
        ).fetchone()
    finally:
        conn.close()
    return dict(row) if row else None


def verify_password(username: str, password: str) -> bool:
    """Whether ``password`` matches the stored salted hash for ``username``."""
    conn = _connect()
    try:
        row = conn.execute(
            "SELECT password_hash, salt FROM users WHERE username = ?", (username,)
        ).fetchone()
    finally:
        conn.close()
    if row is None:
        return False
    expected = _hash_password(password, row["salt"])
    return secrets.compare_digest(expected, row["password_hash"])


def seed_default_teacher() -> None:
    """Create the configured default teacher account if it does not exist."""
    create_user(TEACHER_USERNAME, TEACHER_PASSWORD, role="teacher")


def _connect() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    """Create the tables if they do not exist, and migrate old schemas."""
    conn = _connect()
    try:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS exercises (
                id TEXT PRIMARY KEY,
                task TEXT NOT NULL,
                generator TEXT NOT NULL,
                source TEXT NOT NULL,
                harness TEXT NOT NULL,
                name TEXT NOT NULL,
                description TEXT,
                created_by TEXT,
                files TEXT,
                solution TEXT,
                visibility TEXT NOT NULL DEFAULT 'private',
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS completions (
                exercise_id TEXT NOT NULL,
                learner TEXT NOT NULL,
                completed_at TEXT NOT NULL,
                PRIMARY KEY (exercise_id, learner)
            );

            CREATE TABLE IF NOT EXISTS users (
                username TEXT PRIMARY KEY,
                password_hash TEXT NOT NULL,
                salt TEXT NOT NULL,
                role TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS git_accounts (
                username TEXT PRIMARY KEY,
                git_username TEXT NOT NULL UNIQUE,
                git_password TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS groups (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                created_by TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS group_members (
                group_id INTEGER NOT NULL,
                username TEXT NOT NULL,
                PRIMARY KEY (group_id, username)
            );

            CREATE TABLE IF NOT EXISTS pending_group_members (
                email TEXT NOT NULL,
                group_id INTEGER NOT NULL,
                created_by TEXT NOT NULL,
                PRIMARY KEY (email, group_id)
            );

            CREATE TABLE IF NOT EXISTS assignments (
                exercise_id TEXT NOT NULL,
                target_type TEXT NOT NULL,
                target TEXT NOT NULL,
                PRIMARY KEY (exercise_id, target_type, target)
            );

            CREATE TABLE IF NOT EXISTS exercise_folders (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                created_by TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS exercise_folder_members (
                folder_id INTEGER NOT NULL,
                exercise_id TEXT NOT NULL,
                PRIMARY KEY (folder_id, exercise_id)
            );

            CREATE TABLE IF NOT EXISTS folder_assignments (
                folder_id INTEGER NOT NULL,
                target_type TEXT NOT NULL,
                target TEXT NOT NULL,
                PRIMARY KEY (folder_id, target_type, target)
            );
            """
        )
        # Migrate tables created by older schemas that lack the `created_by`,
        # `files`, or `visibility` columns: add them (nullable/default) so
        # existing rows survive.
        cols = {r["name"] for r in conn.execute("PRAGMA table_info(exercises)")}
        if "created_by" not in cols:
            conn.execute("ALTER TABLE exercises ADD COLUMN created_by TEXT")
        if "files" not in cols:
            conn.execute("ALTER TABLE exercises ADD COLUMN files TEXT")
        if "visibility" not in cols:
            conn.execute("ALTER TABLE exercises ADD COLUMN visibility TEXT DEFAULT 'private'")
        if "solution" not in cols:
            conn.execute("ALTER TABLE exercises ADD COLUMN solution TEXT")
        # Backfill git accounts for users created before the ``git_accounts``
        # table existed (and therefore never provisioned). ``create_user`` only
        # inserts the account for brand-new users, so pre-existing ones would
        # otherwise hit "No git account provisioned" on the teacher credentials
        # endpoint.
        conn.execute(
            "INSERT OR IGNORE INTO git_accounts (username, git_username, git_password) "
            "SELECT username, 'git-' || username, ? FROM users",
            (secrets.token_hex(16),),
        )
        conn.commit()
    finally:
        conn.close()
    seed_default_teacher()


def save_exercise(
    *,
    task: str,
    generator: str,
    source: str,
    harness: str,
    name: str,
    description: str | None = None,
    created_by: str | None = None,
    files: dict[str, str] | None = None,
    visibility: str = "private",
    solution: str | None = None,
) -> dict[str, Any]:
    """Persist an exercise and return its stored row.

    ``files`` maps additional filenames to their contents; the main program is
    ``source``. ``visibility`` is ``public`` (any student) or ``private``
    (assigned students only). ``solution`` is the correct program that passes
    the full harness; it is stored for the teacher and never shown to students.
    """
    exercise_id = "ex-" + secrets.token_hex(3)
    conn = _connect()
    try:
        conn.execute(
            """
            INSERT INTO exercises (id, task, generator, source, harness, name, description, created_by, files, visibility, solution, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                exercise_id,
                task,
                generator,
                source,
                harness,
                name,
                description,
                created_by,
                _encode_files(files),
                visibility if visibility == "public" else "private",
                solution,
                datetime.now(timezone.utc).isoformat(),
            ),
        )
        conn.commit()
    finally:
        conn.close()
    row = get_exercise(exercise_id)
    assert row is not None
    return row


def update_exercise(
    exercise_id: str,
    *,
    name: str,
    description: str | None,
    task: str,
    source: str,
    harness: str,
    files: dict[str, str] | None = None,
    visibility: str | None = None,
    solution: str | None = None,
) -> dict[str, Any] | None:
    """Overwrite a stored exercise's fields, optionally including visibility."""
    conn = _connect()
    try:
        if visibility is not None:
            cur = conn.execute(
                """
                UPDATE exercises
                SET name = ?, description = ?, task = ?, source = ?, harness = ?, files = ?, visibility = ?, solution = ?
                WHERE id = ?
                """,
                (
                    name,
                    description,
                    task,
                    source,
                    harness,
                    _encode_files(files),
                    visibility if visibility == "public" else "private",
                    solution,
                    exercise_id,
                ),
            )
        else:
            cur = conn.execute(
                """
                UPDATE exercises
                SET name = ?, description = ?, task = ?, source = ?, harness = ?, files = ?, solution = ?
                WHERE id = ?
                """,
                (
                    name,
                    description,
                    task,
                    source,
                    harness,
                    _encode_files(files),
                    solution,
                    exercise_id,
                ),
            )
        conn.commit()
    finally:
        conn.close()
    if cur.rowcount == 0:
        return None
    return get_exercise(exercise_id)


def _encode_files(files: dict[str, str] | None) -> str:
    """Serialise the additional-files map for storage."""
    return json.dumps(files or {})


def _decode_files(raw: str | None) -> dict[str, str]:
    """Deserialise the additional-files map from storage."""
    if not raw:
        return {}
    try:
        value = json.loads(raw)
    except (ValueError, TypeError):
        return {}
    return value if isinstance(value, dict) else {}


def get_exercise(exercise_id: str) -> dict[str, Any] | None:
    conn = _connect()
    try:
        row = conn.execute("SELECT * FROM exercises WHERE id = ?", (exercise_id,)).fetchone()
    finally:
        conn.close()
    if row is None:
        return None
    result = dict(row)
    result["files"] = _decode_files(result.get("files"))
    return result


def list_exercises() -> list[dict[str, Any]]:
    conn = _connect()
    try:
        rows = conn.execute(
            "SELECT id, task, generator, name, description, created_at FROM exercises ORDER BY created_at"
        ).fetchall()
    finally:
        conn.close()
    return [dict(r) for r in rows]


def mark_completed(exercise_id: str, learner: str) -> None:
    conn = _connect()
    try:
        conn.execute(
            "INSERT OR IGNORE INTO completions (exercise_id, learner, completed_at) VALUES (?, ?, ?)",
            (exercise_id, learner, datetime.now(timezone.utc).isoformat()),
        )
        conn.commit()
    finally:
        conn.close()


def completed_ids(learner: str) -> set[str]:
    conn = _connect()
    try:
        rows = conn.execute(
            "SELECT exercise_id FROM completions WHERE learner = ?", (learner,)
        ).fetchall()
    finally:
        conn.close()
    return {r["exercise_id"] for r in rows}


def to_public(exercise: dict[str, Any]) -> dict[str, Any]:
    """The exercise view returned to a learner (no source/harness unless needed)."""
    return {
        "id": exercise["id"],
        "task": exercise["task"],
        "name": exercise["name"],
        "description": exercise.get("description"),
        "visibility": exercise.get("visibility", "private"),
    }


# --- RBAC: groups, membership, assignments, visibility ----------------------


def _username_exists(username: str) -> bool:
    conn = _connect()
    try:
        row = conn.execute("SELECT 1 FROM users WHERE username = ?", (username,)).fetchone()
    finally:
        conn.close()
    return row is not None


def is_teacher(username: str) -> bool:
    """Whether the account is a teacher (role comes from ``users.role``)."""
    return _role_for(username) == "teacher"


def _role_for(username: str) -> str | None:
    conn = _connect()
    try:
        row = conn.execute("SELECT role FROM users WHERE username = ?", (username,)).fetchone()
    finally:
        conn.close()
    return row["role"] if row else None


def create_group(name: str, created_by: str) -> dict[str, Any]:
    conn = _connect()
    try:
        cur = conn.execute(
            "INSERT INTO groups (name, created_by) VALUES (?, ?)",
            (name, created_by),
        )
        conn.commit()
        group_id = cur.lastrowid
        return {"id": group_id, "name": name, "created_by": created_by}
    finally:
        conn.close()


def get_group_by_name(name: str, created_by: str) -> dict[str, Any] | None:
    """A group with the given name owned by ``created_by``, or None."""
    conn = _connect()
    try:
        row = conn.execute(
            "SELECT * FROM groups WHERE name = ? AND created_by = ?", (name, created_by)
        ).fetchone()
    finally:
        conn.close()
    return dict(row) if row else None


def list_groups(created_by: str | None = None) -> list[dict[str, Any]]:
    conn = _connect()
    try:
        if created_by is not None:
            rows = conn.execute(
                "SELECT * FROM groups WHERE created_by = ? ORDER BY name", (created_by,)
            ).fetchall()
        else:
            rows = conn.execute("SELECT * FROM groups ORDER BY name").fetchall()
    finally:
        conn.close()
    return [dict(r) for r in rows]


def get_group(group_id: int) -> dict[str, Any] | None:
    conn = _connect()
    try:
        row = conn.execute("SELECT * FROM groups WHERE id = ?", (group_id,)).fetchone()
    finally:
        conn.close()
    return dict(row) if row else None


def delete_group(group_id: int, created_by: str | None = None) -> bool:
    """Delete a group and its memberships. Optionally restrict to its creator."""
    conn = _connect()
    try:
        if created_by is not None:
            cur = conn.execute(
                "DELETE FROM groups WHERE id = ? AND created_by = ?", (group_id, created_by)
            )
        else:
            cur = conn.execute("DELETE FROM groups WHERE id = ?", (group_id,))
        if cur.rowcount:
            conn.execute("DELETE FROM group_members WHERE group_id = ?", (group_id,))
        conn.commit()
    finally:
        conn.close()
    return cur.rowcount > 0


def add_group_member(group_id: int, username: str) -> bool:
    """Enrol ``username`` into ``group_id``. Returns False if the user doesn't exist."""
    if not _username_exists(username):
        return False
    conn = _connect()
    try:
        conn.execute(
            "INSERT OR IGNORE INTO group_members (group_id, username) VALUES (?, ?)",
            (group_id, username),
        )
        conn.commit()
    finally:
        conn.close()
    return True


def add_pending_group_member(email: str, group_id: int, created_by: str) -> None:
    """Record that a not-yet-registered student (by email) belongs to a group.

    Imported students are not given accounts; this row is applied the first
    time the email registers, at which point the user joins the group.
    """
    conn = _connect()
    try:
        conn.execute(
            "INSERT OR IGNORE INTO pending_group_members (email, group_id, created_by) VALUES (?, ?, ?)",
            (email, group_id, created_by),
        )
        conn.commit()
    finally:
        conn.close()


def apply_pending_groups(username: str) -> list[int]:
    """Add a newly registered user to every group imported for that email, then clear them."""
    conn = _connect()
    try:
        rows = conn.execute(
            "SELECT group_id FROM pending_group_members WHERE email = ?", (username,)
        ).fetchall()
        group_ids = [r["group_id"] for r in rows]
        for group_id in group_ids:
            conn.execute(
                "INSERT OR IGNORE INTO group_members (group_id, username) VALUES (?, ?)",
                (group_id, username),
            )
        conn.execute("DELETE FROM pending_group_members WHERE email = ?", (username,))
        conn.commit()
        return group_ids
    finally:
        conn.close()


def pending_group_memberships(created_by: str) -> list[dict[str, Any]]:
    """Pending (email -> group) memberships imported by a teacher, for display."""
    conn = _connect()
    try:
        rows = conn.execute(
            "SELECT p.email, g.name AS group_name FROM pending_group_members p "
            "JOIN groups g ON g.id = p.group_id WHERE p.created_by = ? ORDER BY p.email",
            (created_by,),
        ).fetchall()
    finally:
        conn.close()
    return [dict(r) for r in rows]


def remove_group_member(group_id: int, username: str) -> None:
    conn = _connect()
    try:
        conn.execute(
            "DELETE FROM group_members WHERE group_id = ? AND username = ?", (group_id, username)
        )
        conn.commit()
    finally:
        conn.close()


def group_members(group_id: int) -> list[str]:
    conn = _connect()
    try:
        rows = conn.execute(
            "SELECT username FROM group_members WHERE group_id = ? ORDER BY username", (group_id,)
        ).fetchall()
    finally:
        conn.close()
    return [r["username"] for r in rows]


def groups_for_username(username: str) -> list[int]:
    conn = _connect()
    try:
        rows = conn.execute(
            "SELECT group_id FROM group_members WHERE username = ?", (username,)
        ).fetchall()
    finally:
        conn.close()
    return [r["group_id"] for r in rows]


# --- Exercise folders: group exercises so a whole set can be assigned at once.


def create_exercise_folder(name: str, created_by: str) -> dict[str, Any]:
    conn = _connect()
    try:
        cur = conn.execute(
            "INSERT INTO exercise_folders (name, created_by) VALUES (?, ?)",
            (name, created_by),
        )
        conn.commit()
        return {"id": cur.lastrowid, "name": name, "created_by": created_by}
    finally:
        conn.close()


def list_exercise_folders(created_by: str) -> list[dict[str, Any]]:
    """The teacher's exercise folders, each with its member exercise ids."""
    conn = _connect()
    try:
        rows = conn.execute(
            "SELECT * FROM exercise_folders WHERE created_by = ? ORDER BY name", (created_by,)
        ).fetchall()
    finally:
        conn.close()
    folders = [dict(r) for r in rows]
    for folder in folders:
        folder["exercises"] = exercise_folder_members(folder["id"])
    return folders


def get_exercise_folder(folder_id: int) -> dict[str, Any] | None:
    conn = _connect()
    try:
        row = conn.execute("SELECT * FROM exercise_folders WHERE id = ?", (folder_id,)).fetchone()
    finally:
        conn.close()
    return dict(row) if row else None


def delete_exercise_folder(folder_id: int, created_by: str) -> bool:
    conn = _connect()
    try:
        cur = conn.execute(
            "DELETE FROM exercise_folders WHERE id = ? AND created_by = ?",
            (folder_id, created_by),
        )
        if cur.rowcount:
            conn.execute("DELETE FROM exercise_folder_members WHERE folder_id = ?", (folder_id,))
        conn.commit()
    finally:
        conn.close()
    return cur.rowcount > 0


def add_exercise_to_folder(folder_id: int, exercise_id: str) -> None:
    conn = _connect()
    try:
        conn.execute(
            "INSERT OR IGNORE INTO exercise_folder_members (folder_id, exercise_id) VALUES (?, ?)",
            (folder_id, exercise_id),
        )
        conn.commit()
    finally:
        conn.close()


def exercise_folder_members(folder_id: int) -> list[str]:
    conn = _connect()
    try:
        rows = conn.execute(
            "SELECT exercise_id FROM exercise_folder_members WHERE folder_id = ? ORDER BY exercise_id",
            (folder_id,),
        ).fetchall()
    finally:
        conn.close()
    return [r["exercise_id"] for r in rows]


def exercise_folders_for_exercise(exercise_id: str) -> list[dict[str, Any]]:
    """The folders that contain an exercise, as {id, name} pairs."""
    conn = _connect()
    try:
        rows = conn.execute(
            """
            SELECT f.id, f.name FROM exercise_folder_members m
            JOIN exercise_folders f ON f.id = m.folder_id
            WHERE m.exercise_id = ?
            ORDER BY f.name
            """,
            (exercise_id,),
        ).fetchall()
    finally:
        conn.close()
    return [dict(r) for r in rows]


def assign_exercise_folder(folder_id: int, target_type: str, target: str) -> int:
    """Assign every exercise in a folder to a target; returns the count assigned."""
    members = exercise_folder_members(folder_id)
    for exercise_id in members:
        assign_exercise(exercise_id, target_type, target)
    return len(members)


def set_folder_assignment(folder_id: int, target_type: str, target: str) -> None:
    """Record where a folder itself is assigned (used for results export)."""
    conn = _connect()
    try:
        conn.execute("DELETE FROM folder_assignments WHERE folder_id = ?", (folder_id,))
        conn.execute(
            "INSERT INTO folder_assignments (folder_id, target_type, target) VALUES (?, ?, ?)",
            (folder_id, target_type, target),
        )
        conn.commit()
    finally:
        conn.close()


def folder_assignment_students(folder_id: int) -> list[str]:
    """The students a folder is assigned to, resolved from its group/student targets."""
    conn = _connect()
    try:
        rows = conn.execute(
            "SELECT target_type, target FROM folder_assignments WHERE folder_id = ?", (folder_id,)
        ).fetchall()
    finally:
        conn.close()
    students: set[str] = set()
    for row in rows:
        if row["target_type"] == "student":
            students.add(row["target"])
        else:
            try:
                students.update(group_members(int(row["target"])))
            except ValueError:
                continue
    return sorted(students)


def list_students() -> list[dict[str, Any]]:
    """Every student account, as a minimal public record."""
    conn = _connect()
    try:
        rows = conn.execute(
            "SELECT username FROM users WHERE role = 'student' ORDER BY username"
        ).fetchall()
    finally:
        conn.close()
    return [dict(r) for r in rows]


def assign_exercise(exercise_id: str, target_type: str, target: str) -> None:
    """Assign an exercise to a group (``group``) or an individual student (``student``)."""
    if target_type not in ("group", "student"):
        raise ValueError(f"invalid target_type: {target_type!r}")
    conn = _connect()
    try:
        conn.execute(
            "INSERT OR REPLACE INTO assignments (exercise_id, target_type, target) VALUES (?, ?, ?)",
            (exercise_id, target_type, target),
        )
        conn.commit()
    finally:
        conn.close()


def unassign_exercise(exercise_id: str, target_type: str, target: str) -> None:
    conn = _connect()
    try:
        conn.execute(
            "DELETE FROM assignments WHERE exercise_id = ? AND target_type = ? AND target = ?",
            (exercise_id, target_type, target),
        )
        conn.commit()
    finally:
        conn.close()


def assignments_for_exercise(exercise_id: str) -> list[dict[str, Any]]:
    conn = _connect()
    try:
        rows = conn.execute(
            "SELECT target_type, target FROM assignments WHERE exercise_id = ?", (exercise_id,)
        ).fetchall()
    finally:
        conn.close()
    return [dict(r) for r in rows]


def assigned_students_for_exercise(exercise_id: str) -> list[str]:
    """The usernames of all students an exercise is assigned to, resolved from
    direct student assignments and from members of any assigned group."""
    students: set[str] = set()
    for assignment in assignments_for_exercise(exercise_id):
        if assignment["target_type"] == "student":
            students.add(assignment["target"])
        else:
            try:
                students.update(group_members(int(assignment["target"])))
            except ValueError:
                continue
    return sorted(students)


def assigned_exercise_ids(username: str) -> set[str]:
    """Exercise ids assigned directly to ``username`` or to any group it belongs to."""
    group_ids = groups_for_username(username)
    conn = _connect()
    try:
        rows = conn.execute(
            """
            SELECT exercise_id FROM assignments
            WHERE (target_type = 'student' AND target = ?)
               OR (target_type = 'group' AND target IN ({placeholders}))
            """.format(placeholders=", ".join("?" * len(group_ids))),
            (username, *group_ids),
        ).fetchall()
    finally:
        conn.close()
    return {r["exercise_id"] for r in rows}


def list_visible_exercises(
    username: str,
    *,
    assigned_view: bool,
) -> list[dict[str, Any]]:
    """Exercises a student may see.

    ``assigned_view`` selects the "assigned tasks" list (private exercises
    assigned to ``username`` or its groups); the other view is the "public
    tasks" list (public visibility only). The two are disjoint: a public
    exercise never appears in the assigned list. Teachers can access any
    exercise, so either view returns everything for them.
    """
    conn = _connect()
    try:
        rows = conn.execute(
            "SELECT id, task, generator, name, description, visibility, created_by, created_at "
            "FROM exercises ORDER BY created_at"
        ).fetchall()
    finally:
        conn.close()
    if is_teacher(username):
        return [dict(r) for r in rows]
    if assigned_view:
        assigned = assigned_exercise_ids(username)
        return [dict(r) for r in rows if r["id"] in assigned]
    return [dict(r) for r in rows if r["visibility"] == "public"]


def can_access_exercise(exercise_id: str, username: str) -> bool:
    """Whether ``username`` may read/launch a specific exercise."""
    if is_teacher(username):
        return True
    conn = _connect()
    try:
        row = conn.execute(
            "SELECT visibility FROM exercises WHERE id = ?", (exercise_id,)
        ).fetchone()
    finally:
        conn.close()
    if row is None:
        return False
    if row["visibility"] == "public":
        return True
    return exercise_id in assigned_exercise_ids(username)


def assigned_to_user(username: str, exercise_id: str) -> bool:
    """Whether an exercise is specifically assigned to a learner (not public)."""
    conn = _connect()
    try:
        row = conn.execute(
            "SELECT visibility FROM exercises WHERE id = ?", (exercise_id,)
        ).fetchone()
    finally:
        conn.close()
    if row is None or row["visibility"] != "private":
        return False
    return exercise_id in assigned_exercise_ids(username)
