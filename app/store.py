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

DB_PATH = os.environ.get("DB_PATH", str(Path(__file__).resolve().parent / "gym.db"))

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
        conn.commit()
        return True
    finally:
        conn.close()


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
            """
        )
        # Migrate tables created by older schemas that lack the `created_by`
        # or `files` columns: add them (nullable) so existing rows survive.
        cols = {r["name"] for r in conn.execute("PRAGMA table_info(exercises)")}
        if "created_by" not in cols:
            conn.execute("ALTER TABLE exercises ADD COLUMN created_by TEXT")
        if "files" not in cols:
            conn.execute("ALTER TABLE exercises ADD COLUMN files TEXT")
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
) -> dict[str, Any]:
    """Persist an exercise and return its stored row.

    ``files`` maps additional filenames to their contents; the main program is
    ``source``. Extra files let an exercise span several modules.
    """
    exercise_id = "ex-" + secrets.token_hex(3)
    conn = _connect()
    try:
        conn.execute(
            """
            INSERT INTO exercises (id, task, generator, source, harness, name, description, created_by, files, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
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
) -> dict[str, Any] | None:
    """Overwrite a stored exercise's name, description, task, source, harness, and files."""
    conn = _connect()
    try:
        cur = conn.execute(
            """
            UPDATE exercises
            SET name = ?, description = ?, task = ?, source = ?, harness = ?, files = ?
            WHERE id = ?
            """,
            (name, description, task, source, harness, _encode_files(files), exercise_id),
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
        rows = conn.execute("SELECT exercise_id FROM completions WHERE learner = ?", (learner,)).fetchall()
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
    }