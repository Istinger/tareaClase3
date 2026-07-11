import os

from models.db import get_db

MIGRATIONS_DIR = os.path.join(os.path.dirname(__file__), "migrations")


def init_db():
    with get_db() as conn:
        migration_file = os.path.join(MIGRATIONS_DIR, "001_create_tasks.sql")
        with open(migration_file) as f:
            conn.executescript(f.read())


def find_all():
    with get_db() as conn:
        rows = conn.execute("SELECT * FROM tasks ORDER BY id DESC").fetchall()
        return [dict(row) for row in rows]


def find_by_id(task_id):
    with get_db() as conn:
        row = conn.execute("SELECT * FROM tasks WHERE id = ?", (task_id,)).fetchone()
        return dict(row) if row else None


def _fetch_one(conn, task_id):
    row = conn.execute("SELECT * FROM tasks WHERE id = ?", (task_id,)).fetchone()
    return dict(row) if row else None


def create(title, description=""):
    with get_db() as conn:
        cursor = conn.execute(
            "INSERT INTO tasks (title, description) VALUES (?, ?)",
            (title, description),
        )
        return _fetch_one(conn, cursor.lastrowid)


def update(task_id, title=None, description=None, completed=None):
    with get_db() as conn:
        existing = _fetch_one(conn, task_id)
        if existing is None:
            return None
        new_title = title if title is not None else existing["title"]
        new_desc = description if description is not None else existing["description"]
        new_completed = completed if completed is not None else existing["completed"]
        conn.execute(
            "UPDATE tasks SET title = ?, description = ?, completed = ? WHERE id = ?",
            (new_title, new_desc, int(new_completed), task_id),
        )
        return _fetch_one(conn, task_id)


def delete(task_id):
    with get_db() as conn:
        existing = _fetch_one(conn, task_id)
        if existing is None:
            return False
        conn.execute("DELETE FROM tasks WHERE id = ?", (task_id,))
        return True
