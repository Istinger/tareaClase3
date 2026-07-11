import os
import tempfile

import pytest

from app import app
from models import db as db_module
from models.task import init_db


@pytest.fixture
def client():
    db_fd, db_path = tempfile.mkstemp()
    db_module.DATABASE_PATH = db_path
    app.config["TESTING"] = True

    with app.test_client() as client:
        with app.app_context():
            init_db()
        yield client

    os.close(db_fd)
    os.unlink(db_path)


class TestListTasks:
    def test_returns_empty_list(self, client):
        res = client.get("/tasks")
        assert res.status_code == 200
        assert res.get_json() == []

    def test_returns_created_tasks(self, client):
        client.post("/tasks", json={"title": "Task 1"})
        client.post("/tasks", json={"title": "Task 2"})
        res = client.get("/tasks")
        assert res.status_code == 200
        assert len(res.get_json()) == 2


class TestGetTask:
    def test_returns_task(self, client):
        client.post("/tasks", json={"title": "My task"})
        res = client.get("/tasks/1")
        assert res.status_code == 200
        data = res.get_json()
        assert data["title"] == "My task"
        assert data["completed"] == 0

    def test_returns_404_when_not_found(self, client):
        res = client.get("/tasks/999")
        assert res.status_code == 404
        assert res.get_json()["error"] == "Task not found"


class TestCreateTask:
    def test_creates_task(self, client):
        res = client.post("/tasks", json={"title": "New task", "description": "Details"})
        assert res.status_code == 201
        data = res.get_json()
        assert data["title"] == "New task"
        assert data["description"] == "Details"
        assert data["id"] is not None

    def test_rejects_empty_title(self, client):
        res = client.post("/tasks", json={"title": ""})
        assert res.status_code == 400
        data = res.get_json()
        assert data["error"] == "Title is required"
        assert data["code"] == 400

    def test_rejects_whitespace_title(self, client):
        res = client.post("/tasks", json={"title": "   "})
        assert res.status_code == 400
        data = res.get_json()
        assert data["error"] == "Title is required"
        assert data["code"] == 400

    def test_rejects_missing_title(self, client):
        res = client.post("/tasks", json={"description": "no title"})
        assert res.status_code == 400
        data = res.get_json()
        assert data["error"] == "Title is required"
        assert data["code"] == 400

    def test_rejects_invalid_json(self, client):
        res = client.post("/tasks", data="not json", content_type="text/plain")
        assert res.status_code == 400
        data = res.get_json()
        assert data["error"] == "Invalid JSON"
        assert data["code"] == 400

    def test_rejects_empty_json_object(self, client):
        res = client.post("/tasks", json={})
        assert res.status_code == 400
        data = res.get_json()
        assert data["error"] == "Title is required"
        assert data["code"] == 400


class TestUpdateTask:
    def test_updates_title(self, client):
        client.post("/tasks", json={"title": "Old"})
        res = client.put("/tasks/1", json={"title": "New"})
        assert res.status_code == 200
        assert res.get_json()["title"] == "New"

    def test_updates_completed(self, client):
        client.post("/tasks", json={"title": "Task"})
        res = client.put("/tasks/1", json={"completed": True})
        assert res.status_code == 200
        assert res.get_json()["completed"] == 1

    def test_updates_completed_with_string(self, client):
        client.post("/tasks", json={"title": "Task"})
        res = client.put("/tasks/1", json={"completed": "true"})
        assert res.status_code == 200
        assert res.get_json()["completed"] == 1

    def test_rejects_invalid_completed(self, client):
        client.post("/tasks", json={"title": "Task"})
        res = client.put("/tasks/1", json={"completed": "maybe"})
        assert res.status_code == 400
        data = res.get_json()
        assert data["code"] == 400

    def test_returns_404_when_not_found(self, client):
        res = client.put("/tasks/999", json={"title": "X"})
        assert res.status_code == 404

    def test_rejects_invalid_json(self, client):
        res = client.put("/tasks/1", data="bad", content_type="text/plain")
        assert res.status_code == 400


class TestDeleteTask:
    def test_deletes_task(self, client):
        client.post("/tasks", json={"title": "To delete"})
        res = client.delete("/tasks/1")
        assert res.status_code == 200
        assert client.get("/tasks").json == []

    def test_returns_404_when_not_found(self, client):
        res = client.delete("/tasks/999")
        assert res.status_code == 404
