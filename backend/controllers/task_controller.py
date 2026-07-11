from models import task


def get_all_tasks():
    return task.find_all()


def get_task(task_id):
    return task.find_by_id(task_id)


def create_task(title, description=""):
    if not title or not str(title).strip():
        return None, "Title is required"
    desc = "" if description is None else str(description)
    created = task.create(str(title).strip(), desc.strip())
    return created, None


def update_task(task_id, title=None, description=None, completed=None):
    updated = task.update(task_id, title, description, completed)
    if updated is None:
        return None, "Task not found"
    return updated, None


def delete_task(task_id):
    existing = task.find_by_id(task_id)
    if existing is None:
        return None, "Task not found"
    task.delete(task_id)
    return True, None
