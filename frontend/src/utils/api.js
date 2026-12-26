
const API_URL = 'http://127.0.0.1:3001/api';

export async function apiRequest(path, userId, options = {}) {
  const headers = new Headers(options.headers);

  if (userId) {
    headers.set('X-User-Id', userId);
  }

  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers
  });

  if (!response.ok) {
    throw new Error(`Request failed (${response.status})`);
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}
