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
    const error = new Error(`Request failed (${response.status})`);

    // The backend sends { error: { code, message, details } }
    try {
      const body = await response.json();
      error.message = body.error.message;
      error.code = body.error.code;
      error.details = body.error.details;
    } catch {
      // The response had no JSON, so we keep the default message
    }

    throw error;
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}
