import json
import os

from models.db import get_db

MIGRATIONS_DIR = os.path.join(os.path.dirname(__file__), "migrations")

OPTIONAL_COLUMNS = {
    "category": "TEXT DEFAULT 'General'",
    "status": "TEXT DEFAULT 'todo'",
    "due_date": "TEXT DEFAULT ''",
    "due_time": "TEXT DEFAULT ''",
    "priority": "TEXT DEFAULT 'medium'",
    "subtasks": "TEXT DEFAULT '[]'",
    "expanded": "INTEGER DEFAULT 0",
    "completed_at": "TEXT DEFAULT ''",
}


def _normalize_completed(value):
    if isinstance(value, bool):
        return int(value)
    if isinstance(value, int):
        if value in (0, 1):
            return value
        raise ValueError(f"Invalid completed value: {value!r}. Only 0 or 1 are allowed.")
    if isinstance(value, str):
        normalized = value.strip().lower()
        if normalized in ("true", "1"):
            return 1
        if normalized in ("false", "0"):
            return 0
        raise ValueError(
            f"Invalid completed value: {value!r}. "
            "Expected 'true', 'false', '0', or '1'."
        )
    raise ValueError(
        f"Invalid completed type: {type(value).__name__}. "
        "Expected bool, int (0 or 1), or str ('true'/'false'/'0'/'1')."
    )


def _status_from_completed(completed):
    return "completed" if _normalize_completed(completed) else "todo"


def _serialize_subtasks(subtasks):
    if subtasks is None:
        return "[]"
    if isinstance(subtasks, str):
        json.loads(subtasks or "[]")
        return subtasks or "[]"
    if isinstance(subtasks, list):
        return json.dumps(subtasks)
    raise ValueError("Subtasks must be a list.")


def _row_to_task(row):
    if row is None:
        return None

    data = dict(row)
    try:
        subtasks = json.loads(data.get("subtasks") or "[]")
    except json.JSONDecodeError:
        subtasks = []

    status = data.get("status") or _status_from_completed(data.get("completed", 0))
    return {
        "id": data["id"],
        "title": data["title"],
        "description": data.get("description") or "",
        "completed": data.get("completed", 0),
        "category": data.get("category") or "General",
        "status": status,
        "dueDate": data.get("due_date") or "",
        "dueTime": data.get("due_time") or "",
        "priority": data.get("priority") or "medium",
        "subtasks": subtasks,
        "expanded": bool(data.get("expanded", 0)),
        "completedAt": data.get("completed_at") or None,
        "createdAt": data.get("created_at") or "",
    }


def init_db():
    with get_db() as conn:
        migration_file = os.path.join(MIGRATIONS_DIR, "001_create_tasks.sql")
        with open(migration_file) as f:
            conn.executescript(f.read())

        existing_columns = {
            row["name"] for row in conn.execute("PRAGMA table_info(tasks)").fetchall()
        }
        for name, definition in OPTIONAL_COLUMNS.items():
            if name not in existing_columns:
                conn.execute(f"ALTER TABLE tasks ADD COLUMN {name} {definition}")


def find_all():
    with get_db() as conn:
        rows = conn.execute("SELECT * FROM tasks ORDER BY id DESC").fetchall()
        return [_row_to_task(row) for row in rows]


def find_by_id(task_id):
    with get_db() as conn:
        row = conn.execute("SELECT * FROM tasks WHERE id = ?", (task_id,)).fetchone()
        return _row_to_task(row)


def _fetch_one(conn, task_id):
    row = conn.execute("SELECT * FROM tasks WHERE id = ?", (task_id,)).fetchone()
    return _row_to_task(row)


def create(payload):
    with get_db() as conn:
        completed = _normalize_completed(payload.get("completed", False))
        status = payload.get("status") or _status_from_completed(completed)
        cursor = conn.execute(
            """
            INSERT INTO tasks (
                title, description, completed, category, status, due_date,
                due_time, priority, subtasks, expanded, completed_at
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                payload["title"],
                payload.get("description", ""),
                completed,
                payload.get("category") or "General",
                status,
                payload.get("dueDate") or payload.get("due_date") or "",
                payload.get("dueTime") or payload.get("due_time") or "",
                payload.get("priority") or "medium",
                _serialize_subtasks(payload.get("subtasks")),
                int(bool(payload.get("expanded", False))),
                payload.get("completedAt") or payload.get("completed_at") or "",
            ),
        )
        return _fetch_one(conn, cursor.lastrowid)


def update(task_id, payload):
    with get_db() as conn:
        existing = _fetch_one(conn, task_id)
        if existing is None:
            return None

        completed = payload.get("completed")
        if completed is None and "status" in payload:
            completed = payload["status"] == "completed"
        new_completed = (
            _normalize_completed(completed)
            if completed is not None
            else _normalize_completed(existing["completed"])
        )

        conn.execute(
            """
            UPDATE tasks
            SET title = ?, description = ?, completed = ?, category = ?,
                status = ?, due_date = ?, due_time = ?, priority = ?,
                subtasks = ?, expanded = ?, completed_at = ?
            WHERE id = ?
            """,
            (
                payload.get("title", existing["title"]),
                payload.get("description", existing["description"]),
                new_completed,
                payload.get("category", existing["category"]),
                payload.get("status", _status_from_completed(new_completed)),
                payload.get("dueDate", existing["dueDate"]) or "",
                payload.get("dueTime", existing["dueTime"]) or "",
                payload.get("priority", existing["priority"]),
                _serialize_subtasks(payload.get("subtasks", existing["subtasks"])),
                int(bool(payload.get("expanded", existing["expanded"]))),
                payload.get("completedAt", existing["completedAt"]) or "",
                task_id,
            ),
        )
        return _fetch_one(conn, task_id)


def delete(task_id):
    with get_db() as conn:
        existing = _fetch_one(conn, task_id)
        if existing is None:
            return False
        conn.execute("DELETE FROM tasks WHERE id = ?", (task_id,))
        return True
