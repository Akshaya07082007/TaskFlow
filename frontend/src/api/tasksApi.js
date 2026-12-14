// Base URL comes from VITE_API_URL in production (Render) or uses Vite proxy ('') in local dev
const API_BASE_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
const TASKS_ENDPOINT = `${API_BASE_URL}/api/tasks`;

/**
 * Helper to parse JSON responses and throw readable errors.
 */
async function handleResponse(response) {
  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const message =
      (data && (data.error || data.msg || data.message)) ||
      `Request failed with status ${response.status}`;
    throw new Error(message);
  }

  return data;
}

export async function fetchTasks() {
  const response = await fetch(TASKS_ENDPOINT);
  return handleResponse(response);
}

export async function createTask(taskData) {
  const response = await fetch(TASKS_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(taskData),
  });
  return handleResponse(response);
}

export async function updateTask(id, taskData) {
  const response = await fetch(`${TASKS_ENDPOINT}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(taskData),
  });
  return handleResponse(response);
}

export async function deleteTask(id) {
  const response = await fetch(`${TASKS_ENDPOINT}/${id}`, {
    method: 'DELETE',
  });
  return handleResponse(response);
}
