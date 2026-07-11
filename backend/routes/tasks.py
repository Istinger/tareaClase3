from flask import Blueprint, jsonify, request
from flasgger import swag_from

from controllers import task_controller

tasks_bp = Blueprint("tasks", __name__)


@tasks_bp.route("/tasks", methods=["GET"])
@swag_from({
    "responses": {
        200: {"description": "List of tasks"}
    }
})
def list_tasks():
    tasks = task_controller.get_all_tasks()
    return jsonify(tasks), 200


@tasks_bp.route("/tasks/<int:task_id>", methods=["GET"])
@swag_from({
    "parameters": [
        {
            "name": "task_id",
            "in": "path",
            "required": True,
            "schema": {"type": "integer"}
        }
    ],
    "responses": {
        200: {"description": "Task found"},
        404: {"description": "Task not found"}
    }
})
def get_task(task_id):
    task = task_controller.get_task(task_id)
    if task is None:
        return jsonify({"error": "Task not found", "code": 404}), 404
    return jsonify(task), 200


@tasks_bp.route("/tasks", methods=["POST"])
@swag_from({
    "parameters": [
        {
            "name": "body",
            "in": "body",
            "required": True,
            "schema": {
                "type": "object",
                "required": ["title"],
                "properties": {
                    "title": {"type": "string"},
                    "description": {"type": "string"}
                }
            }
        }
    ],
    "responses": {
        201: {"description": "Task created"},
        400: {"description": "Validation error"}
    }
})
def create_task():
    data = request.get_json(silent=True)
    if data is None:
        return jsonify({"error": "Invalid JSON", "code": 400}), 400
    title = data.get("title")
    description = data.get("description", "")
    task, error = task_controller.create_task(title, description)
    if error:
        return jsonify({"error": error, "code": 400}), 400
    return jsonify(task), 201


@tasks_bp.route("/tasks/<int:task_id>", methods=["PUT"])
@swag_from({
    "parameters": [
        {
            "name": "task_id",
            "in": "path",
            "required": True,
            "schema": {"type": "integer"}
        },
        {
            "name": "body",
            "in": "body",
            "required": True,
            "schema": {
                "type": "object",
                "properties": {
                    "title": {"type": "string"},
                    "description": {"type": "string"},
                    "completed": {"type": "boolean"}
                }
            }
        }
    ],
    "responses": {
        200: {"description": "Task updated"},
        404: {"description": "Task not found"}
    }
})
def update_task(task_id):
    data = request.get_json(silent=True)
    if data is None:
        return jsonify({"error": "Invalid JSON", "code": 400}), 400
    title = data.get("title")
    description = data.get("description")
    completed = data.get("completed")
    task, error = task_controller.update_task(task_id, title, description, completed)
    if error:
        code = 404 if error == "Task not found" else 400
        return jsonify({"error": error, "code": code}), code
    return jsonify(task), 200


@tasks_bp.route("/tasks/<int:task_id>", methods=["DELETE"])
@swag_from({
    "parameters": [
        {
            "name": "task_id",
            "in": "path",
            "required": True,
            "schema": {"type": "integer"}
        }
    ],
    "responses": {
        200: {"description": "Task deleted"},
        404: {"description": "Task not found"}
    }
})
def delete_task(task_id):
    result, error = task_controller.delete_task(task_id)
    if error:
        return jsonify({"error": error, "code": 404}), 404
    return jsonify({"message": "Task deleted"}), 200
