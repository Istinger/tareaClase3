const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    },
    ...options
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.error || `Request failed with ${response.status}`);
  }

  return response.status === 204 ? null : response.json();
}

export function fetchTasks() {
  return request('/tasks');
}

export function createTask(task) {
  return request('/tasks', {
    method: 'POST',
    body: JSON.stringify(task)
  });
}

export function updateTask(task) {
  if (typeof task.id !== 'number') return Promise.resolve(task);

  return request(`/tasks/${task.id}`, {
    method: 'PUT',
    body: JSON.stringify(task)
  });
}

export function deleteTask(taskId) {
  if (typeof taskId !== 'number') return Promise.resolve();

  return request(`/tasks/${taskId}`, {
    method: 'DELETE'
  });
}
