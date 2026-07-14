CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT DEFAULT '',
    completed INTEGER DEFAULT 0,
    category TEXT DEFAULT 'General',
    status TEXT DEFAULT 'todo',
    due_date TEXT DEFAULT '',
    due_time TEXT DEFAULT '',
    priority TEXT DEFAULT 'medium',
    subtasks TEXT DEFAULT '[]',
    expanded INTEGER DEFAULT 0,
    completed_at TEXT DEFAULT '',
    created_at TEXT DEFAULT (datetime('now'))
);
