from models import task


def get_all_tasks():
    return task.find_all()


def get_task(task_id):
    return task.find_by_id(task_id)


def create_task(title, description=""):
    if not title or not title.strip():
        return None, "Title is required"
    created = task.create(title.strip(), description.strip())
    return created, None


def update_task(task_id, title=None, description=None, completed=None):
    existing = task.find_by_id(task_id)
    if existing is None:
        return None, "Task not found"
    updated = task.update(task_id, title, description, completed)
    return updated, None


def delete_task(task_id):
    existing = task.find_by_id(task_id)
    if existing is None:
        return None, "Task not found"
    task.delete(task_id)
    return True, None
