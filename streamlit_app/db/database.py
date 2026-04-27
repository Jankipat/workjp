"""SQLite-backed persistence layer for the AI Attendance app.

Tables:
    teachers     - teacher accounts
    students     - student accounts (with face/voice embeddings stored as bytes)
    subjects     - subjects owned by teachers
    enrollments  - student <-> subject membership
    attendance   - attendance records (one row per student per session)
    enroll_tokens- short-lived tokens for QR/link enrollment
"""
from __future__ import annotations

import os
import secrets
import sqlite3
import threading
from contextlib import contextmanager
from datetime import datetime, timedelta
from pathlib import Path
from typing import Iterable, Optional

import bcrypt

DB_PATH = Path(os.environ.get("ATTENDANCE_DB", Path(__file__).resolve().parent.parent / "attendance.db"))
_lock = threading.Lock()


@contextmanager
def get_conn():
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(DB_PATH, detect_types=sqlite3.PARSE_DECLTYPES)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    try:
        with _lock:
            yield conn
            conn.commit()
    finally:
        conn.close()


def init_db() -> None:
    with get_conn() as c:
        c.executescript(
            """
            CREATE TABLE IF NOT EXISTS teachers (
                id            INTEGER PRIMARY KEY AUTOINCREMENT,
                name          TEXT NOT NULL,
                email         TEXT NOT NULL UNIQUE,
                password_hash TEXT NOT NULL,
                created_at    TEXT NOT NULL DEFAULT (datetime('now'))
            );

            CREATE TABLE IF NOT EXISTS students (
                id              INTEGER PRIMARY KEY AUTOINCREMENT,
                roll_no         TEXT NOT NULL UNIQUE,
                name            TEXT NOT NULL,
                email           TEXT,
                face_embedding  BLOB,
                voice_embedding BLOB,
                created_at      TEXT NOT NULL DEFAULT (datetime('now'))
            );

            CREATE TABLE IF NOT EXISTS subjects (
                id          INTEGER PRIMARY KEY AUTOINCREMENT,
                code        TEXT NOT NULL,
                name        TEXT NOT NULL,
                description TEXT,
                teacher_id  INTEGER NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
                created_at  TEXT NOT NULL DEFAULT (datetime('now'))
            );

            CREATE TABLE IF NOT EXISTS enrollments (
                id         INTEGER PRIMARY KEY AUTOINCREMENT,
                subject_id INTEGER NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
                student_id INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,
                UNIQUE(subject_id, student_id)
            );

            CREATE TABLE IF NOT EXISTS attendance (
                id         INTEGER PRIMARY KEY AUTOINCREMENT,
                subject_id INTEGER NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
                student_id INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,
                marked_at  TEXT NOT NULL DEFAULT (datetime('now')),
                method     TEXT NOT NULL,    -- 'face' | 'voice' | 'manual'
                confidence REAL,
                session_date TEXT NOT NULL   -- YYYY-MM-DD; one mark/day enforced below
            );
            CREATE UNIQUE INDEX IF NOT EXISTS uq_attendance_day
                ON attendance(subject_id, student_id, session_date);

            CREATE TABLE IF NOT EXISTS enroll_tokens (
                token      TEXT PRIMARY KEY,
                subject_id INTEGER NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
                expires_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS subject_comments (
                id         INTEGER PRIMARY KEY AUTOINCREMENT,
                subject_id INTEGER NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
                author     TEXT NOT NULL,
                body       TEXT NOT NULL,
                created_at TEXT NOT NULL DEFAULT (datetime('now'))
            );
            """
        )


# ---------- Teachers ----------

def create_teacher(name: str, email: str, password: str) -> int:
    pwd = bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()
    with get_conn() as c:
        cur = c.execute(
            "INSERT INTO teachers(name, email, password_hash) VALUES(?,?,?)",
            (name, email.lower().strip(), pwd),
        )
        return cur.lastrowid


def authenticate_teacher(email: str, password: str) -> Optional[dict]:
    with get_conn() as c:
        row = c.execute(
            "SELECT * FROM teachers WHERE email = ?", (email.lower().strip(),)
        ).fetchone()
    if not row:
        return None
    if not bcrypt.checkpw(password.encode(), row["password_hash"].encode()):
        return None
    return {"id": row["id"], "name": row["name"], "email": row["email"]}


# ---------- Students ----------

def create_student(roll_no: str, name: str, email: str | None,
                   face_emb: bytes | None, voice_emb: bytes | None) -> int:
    with get_conn() as c:
        cur = c.execute(
            """INSERT INTO students(roll_no, name, email, face_embedding, voice_embedding)
               VALUES(?,?,?,?,?)""",
            (roll_no.strip(), name.strip(), (email or "").strip() or None, face_emb, voice_emb),
        )
        return cur.lastrowid


def get_student_by_roll(roll_no: str) -> Optional[sqlite3.Row]:
    with get_conn() as c:
        return c.execute(
            "SELECT * FROM students WHERE roll_no = ?", (roll_no.strip(),)
        ).fetchone()


def list_students_for_subject(subject_id: int) -> list[sqlite3.Row]:
    with get_conn() as c:
        return c.execute(
            """SELECT s.* FROM students s
               JOIN enrollments e ON e.student_id = s.id
               WHERE e.subject_id = ?
               ORDER BY s.roll_no""",
            (subject_id,),
        ).fetchall()


def list_all_students() -> list[sqlite3.Row]:
    with get_conn() as c:
        return c.execute("SELECT * FROM students ORDER BY name").fetchall()


# ---------- Subjects ----------

def create_subject(code: str, name: str, description: str, teacher_id: int) -> int:
    with get_conn() as c:
        cur = c.execute(
            "INSERT INTO subjects(code, name, description, teacher_id) VALUES(?,?,?,?)",
            (code.strip().upper(), name.strip(), description.strip(), teacher_id),
        )
        return cur.lastrowid


def list_subjects(teacher_id: int) -> list[sqlite3.Row]:
    with get_conn() as c:
        return c.execute(
            "SELECT * FROM subjects WHERE teacher_id = ? ORDER BY created_at DESC",
            (teacher_id,),
        ).fetchall()


def get_subject(subject_id: int) -> Optional[sqlite3.Row]:
    with get_conn() as c:
        return c.execute("SELECT * FROM subjects WHERE id = ?", (subject_id,)).fetchone()


def delete_subject(subject_id: int, teacher_id: int) -> None:
    with get_conn() as c:
        c.execute(
            "DELETE FROM subjects WHERE id = ? AND teacher_id = ?",
            (subject_id, teacher_id),
        )


# ---------- Enrollments ----------

def enroll_student(subject_id: int, student_id: int) -> None:
    with get_conn() as c:
        c.execute(
            "INSERT OR IGNORE INTO enrollments(subject_id, student_id) VALUES(?,?)",
            (subject_id, student_id),
        )


def list_subjects_for_student(student_id: int) -> list[sqlite3.Row]:
    with get_conn() as c:
        return c.execute(
            """SELECT s.* FROM subjects s
               JOIN enrollments e ON e.subject_id = s.id
               WHERE e.student_id = ?""",
            (student_id,),
        ).fetchall()


# ---------- Enrollment tokens ----------

def create_enroll_token(subject_id: int, ttl_minutes: int = 60 * 24) -> str:
    token = secrets.token_urlsafe(16)
    expires = (datetime.utcnow() + timedelta(minutes=ttl_minutes)).isoformat()
    with get_conn() as c:
        c.execute(
            "INSERT INTO enroll_tokens(token, subject_id, expires_at) VALUES(?,?,?)",
            (token, subject_id, expires),
        )
    return token


def resolve_enroll_token(token: str) -> Optional[int]:
    with get_conn() as c:
        row = c.execute(
            "SELECT subject_id, expires_at FROM enroll_tokens WHERE token = ?",
            (token,),
        ).fetchone()
    if not row:
        return None
    if datetime.fromisoformat(row["expires_at"]) < datetime.utcnow():
        return None
    return row["subject_id"]


# ---------- Attendance ----------

def mark_attendance(subject_id: int, student_id: int, method: str,
                    confidence: float | None = None, session_date: str | None = None) -> bool:
    """Returns True if a new mark was recorded; False if already marked today."""
    session_date = session_date or datetime.utcnow().strftime("%Y-%m-%d")
    try:
        with get_conn() as c:
            c.execute(
                """INSERT INTO attendance(subject_id, student_id, method, confidence, session_date)
                   VALUES(?,?,?,?,?)""",
                (subject_id, student_id, method, confidence, session_date),
            )
        return True
    except sqlite3.IntegrityError:
        return False


def attendance_for_subject(subject_id: int) -> list[sqlite3.Row]:
    with get_conn() as c:
        return c.execute(
            """SELECT a.*, s.roll_no, s.name
               FROM attendance a JOIN students s ON s.id = a.student_id
               WHERE a.subject_id = ?
               ORDER BY a.marked_at DESC""",
            (subject_id,),
        ).fetchall()


def attendance_for_student(student_id: int) -> list[sqlite3.Row]:
    with get_conn() as c:
        return c.execute(
            """SELECT a.*, sub.code, sub.name AS subject_name
               FROM attendance a JOIN subjects sub ON sub.id = a.subject_id
               WHERE a.student_id = ?
               ORDER BY a.marked_at DESC""",
            (student_id,),
        ).fetchall()


# ---------- Comments ----------

def add_comment(subject_id: int, author: str, body: str) -> None:
    with get_conn() as c:
        c.execute(
            "INSERT INTO subject_comments(subject_id, author, body) VALUES(?,?,?)",
            (subject_id, author, body),
        )


def list_comments(subject_id: int) -> list[sqlite3.Row]:
    with get_conn() as c:
        return c.execute(
            "SELECT * FROM subject_comments WHERE subject_id = ? ORDER BY created_at DESC",
            (subject_id,),
        ).fetchall()
