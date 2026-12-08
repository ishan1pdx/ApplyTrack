// Small wrapper around the backend application routes described in docs/api.md.
const API_URL = import.meta.env.VITE_API_URL || (import.meta.env.PROD ? '/api' : 'http://localhost:3001/api');

// Error thrown for any failed request. fieldErrors holds the server's
// per-field validation messages (e.g. { company: 'company is required.' }).
export class ApiError extends Error {
  constructor(message, status, fieldErrors = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

export async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      credentials: 'include',
      headers: options.body ? { 'Content-Type': 'application/json' } : undefined,
    });
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new ApiError('Could not reach the server. Is the backend running?', 0);
  }

  // DELETE returns 204 with no body.
  if (response.status === 204) return null;

  const data = await response.json().catch((error) => {
    if (error.name === 'AbortError') throw error;
    return {};
  });
  if (!response.ok) {
    throw new ApiError(data.error || 'Something went wrong.', response.status, data.errors);
  }
  return data;
}

export async function listApplications({ q = '', status = '', signal } = {}) {
  const query = new URLSearchParams();
  if (q) query.set('q', q);
  if (status) query.set('status', status);
  const suffix = query.size ? `?${query}` : '';
  const data = await request(`/applications${suffix}`, { signal });
  if (!Array.isArray(data.applications)) {
    throw new ApiError('The server returned an invalid applications list.', 0);
  }
  return data.applications;
}

export async function getApplication(id, { signal } = {}) {
  const data = await request(`/applications/${encodeURIComponent(id)}`, { signal });
  if (!data.application) {
    throw new ApiError('The server returned an invalid application.', 0);
  }
  return data.application;
}

export async function createApplication(application) {
  const data = await request('/applications', {
    method: 'POST',
    body: JSON.stringify(application),
  });
  return data.application;
}

export async function updateApplication(id, changes) {
  const data = await request(`/applications/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(changes),
  });
  return data.application;
}

export async function deleteApplication(id) {
  await request(`/applications/${encodeURIComponent(id)}`, { method: 'DELETE' });
}
