const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

async function request(path, options = {}, token = '') {
  const response = await fetch(`${API_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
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

export function fetchTasks(token) {
  return request('/tasks', {}, token);
}

export function createTask(task, token) {
  return request('/tasks', {
    method: 'POST',
    body: JSON.stringify(task)
  }, token);
}

export function updateTask(task, token) {
  if (typeof task.id !== 'number') return Promise.resolve(task);

  return request(`/tasks/${task.id}`, {
    method: 'PUT',
    body: JSON.stringify(task)
  }, token);
}

export function deleteTask(taskId, token) {
  if (typeof taskId !== 'number') return Promise.resolve();

  return request(`/tasks/${taskId}`, {
    method: 'DELETE'
  }, token);
}
