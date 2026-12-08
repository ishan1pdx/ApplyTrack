import { request } from './applications';

export function register({ email, password }) {
  return request('/auth/register', { method: 'POST', body: JSON.stringify({ email, password }) });
}

export function login({ email, password }) {
  return request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
}

export function getCurrentUser() {
  return request('/auth/me');
}

export function logout() {
  return request('/auth/logout', { method: 'POST' });
}
