export function calculateProgress(task) {
  if (!task.subtasks.length) {
    return task.status === 'completed' ? 100 : 0;
  }

  const completed = task.subtasks.filter((subtask) => subtask.completed).length;
  return Math.round((completed / task.subtasks.length) * 100);
}

export function deriveStatus(task) {
  if (!task.subtasks.length) {
    return task.status === 'completed' ? 'completed' : 'todo';
  }

  const progress = calculateProgress(task);
  if (progress >= 100) return 'completed';
  if (progress > 0) return 'in-progress';
  return 'todo';
}

export function getTodayDateString() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

export function getCreatedAtValue(task) {
  if (task.createdAt) return new Date(task.createdAt).getTime();

  const timestamp = task.id?.match(/^task-(\d+)$/)?.[1];
  return timestamp ? Number(timestamp) : 0;
}

export function formatLocalDate(dateString) {
  if (!dateString) return 'Sin fecha';

  return new Intl.DateTimeFormat('es-EC', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  }).format(new Date(`${dateString}T00:00:00`));
}

export function shortDateParts(dateString) {
  const date = new Date(`${dateString}T00:00:00`);
  return {
    month: new Intl.DateTimeFormat('es-EC', { month: 'short' }).format(date).toUpperCase(),
    day: new Intl.DateTimeFormat('es-EC', { day: '2-digit' }).format(date)
  };
}
