// Wrapper around the planned auth routes: POST /api/auth/register and
// POST /api/auth/login, using a session cookie set by the server.
import { ApiError } from './applications';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

async function post(path, body) {
  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      // Send and store the session cookie across the Vite and API origins.
      credentials: 'include',
      body: JSON.stringify(body),
    });
  } catch {
    throw new ApiError('Could not reach the server. Is the backend running?', 0);
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new ApiError(data.error || 'Something went wrong.', response.status, data.errors);
  }
  return data;
}

export function register({ email, password }) {
  return post('/auth/register', { email, password });
}

export function login({ email, password }) {
  return post('/auth/login', { email, password });
}
