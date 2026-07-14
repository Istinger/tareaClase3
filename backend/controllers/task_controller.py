from models import task


def get_all_tasks():
    return task.find_all()


def get_task(task_id):
    return task.find_by_id(task_id)


def create_task(data):
    title = data.get("title") if isinstance(data, dict) else None
    if not title or not str(title).strip():
        return None, "Title is required"
    payload = {**data, "title": str(title).strip()}
    if payload.get("description") is None:
        payload["description"] = ""
    created = task.create(payload)
    return created, None


def update_task(task_id, data):
    updated = task.update(task_id, data)
    if updated is None:
        return None, "Task not found"
    return updated, None


def delete_task(task_id):
    existing = task.find_by_id(task_id)
    if existing is None:
        return None, "Task not found"
    task.delete(task_id)
    return True, None
