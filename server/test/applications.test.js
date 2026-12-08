const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { once } = require('node:events');
const createApp = require('../app');
const { openDatabase } = require('../database');

async function setup(t, filename = ':memory:') {
  const db = openDatabase(filename);
  const server = createApp(db).listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(async () => {
    await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
    db.close();
  });
  const base = `http://127.0.0.1:${server.address().port}`;
  const registered = await fetch(base + '/api/auth/register', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'tester@example.com', password: 'test-password' }),
  });
  const cookie = registered.headers.get('set-cookie').split(';')[0];
  async function request(route, method = 'GET', body, headers = {}) {
    const response = await fetch(base + route, {
      method,
      headers: { 'Content-Type': 'application/json', Cookie: cookie, ...headers },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    return { response, data: response.status === 204 ? null : await response.json() };
  }
  return { db, base, request, cookie };
}

const valid = { company: 'Cedar Labs', jobTitle: 'Developer', status: 'Applied' };

test('create, retrieve, partially update, and delete an application', async (t) => {
  const { request } = await setup(t);
  const created = await request('/api/applications', 'POST', {
    ...valid, company: '  Cedar Labs  ', postingUrl: 'https://example.com/job', notes: ' Prepare ',
  });
  assert.equal(created.response.status, 201);
  const app = created.data.application;
  assert.equal(app.company, 'Cedar Labs');
  assert.equal(app.notes, 'Prepare');
  assert.equal(app.applicationDate, new Date().toISOString().slice(0, 10));
  assert.equal(created.response.headers.get('location'), `/api/applications/${app.id}`);
  const route = `/api/applications/${app.id}`;
  assert.deepEqual((await request(route)).data.application, app);
  const edited = await request(route, 'PATCH', { status: 'Interviewing', interviewDate: '2026-12-05' });
  assert.equal(edited.response.status, 200);
  assert.equal(edited.data.application.status, 'Interviewing');
  assert.equal(edited.data.application.company, app.company);
  assert.equal(edited.data.application.createdAt, app.createdAt);
  assert.equal((await request(route, 'DELETE')).response.status, 204);
  assert.equal((await request(route)).response.status, 404);
  assert.deepEqual((await request('/api/applications')).data, { applications: [] });
});

test('reject invalid bodies, types, dates, statuses, and URLs without inserting rows', async (t) => {
  const { request } = await setup(t);
  for (const body of [null, [], 'text', {},
    { ...valid, company: '   ' }, { ...valid, jobTitle: 123 },
    { ...valid, company: 'a'.repeat(101) }, { ...valid, status: 'Interview' },
    { ...valid, applicationDate: '2026-02-30' }, { ...valid, interviewDate: 123 },
    { ...valid, postingUrl: 'javascript:alert(1)' }, { ...valid, notes: {} },
    { ...valid, id: 1 }, { ...valid, notes: 'a'.repeat(5001) },
  ]) {
    const result = await request('/api/applications', 'POST', body);
    assert.equal(result.response.status, 400, JSON.stringify(body).slice(0, 150));
    assert.equal(result.data.error, 'Validation failed.');
  }
  assert.deepEqual((await request('/api/applications')).data.applications, []);
});

test('invalid patches preserve the existing record and optional fields can be cleared', async (t) => {
  const { request } = await setup(t);
  const { data } = await request('/api/applications', 'POST', {
    ...valid, applicationDate: '2026-12-01', interviewDate: '2026-12-05', notes: 'Notes',
  });
  const route = `/api/applications/${data.application.id}`;
  for (const body of [{}, { company: '' }, { status: null }, { updatedAt: 'fake' }]) {
    assert.equal((await request(route, 'PATCH', body)).response.status, 400);
  }
  assert.deepEqual((await request(route)).data.application, data.application);
  const cleared = await request(route, 'PATCH', { applicationDate: null, interviewDate: '', notes: null });
  assert.equal(cleared.data.application.applicationDate, null);
  assert.equal(cleared.data.application.interviewDate, null);
  assert.equal(cleared.data.application.notes, '');
});

test('list supports combined search and status, newest first, with literal search text', async (t) => {
  const { request } = await setup(t);
  await request('/api/applications', 'POST', valid);
  await request('/api/applications', 'POST', { ...valid, status: 'Saved' });
  const newest = await request('/api/applications', 'POST', { ...valid, company: 'Other', jobTitle: '100% Developer' });
  const listed = (await request('/api/applications')).data.applications;
  assert.equal(listed[0].id, newest.data.application.id);
  assert.equal(listed[1].applicationDate, null);
  assert.equal((await request('/api/applications?q=CEDAR&status=Saved')).data.applications.length, 1);
  assert.equal((await request('/api/applications?q=100%25')).data.applications.length, 1);
  assert.equal((await request('/api/applications?q=%27%20OR%201%3D1')).data.applications.length, 0);
  for (const query of ['status=Interview', 'q[]=foo', 'status[]=Saved']) {
    assert.equal((await request(`/api/applications?${query}`)).response.status, 400);
  }
});

test('bad IDs, missing records, malformed JSON, and unknown routes return JSON errors', async (t) => {
  const { request, base, cookie } = await setup(t);
  for (const id of ['0', '-1', 'abc', '1.5', '9007199254740992']) {
    assert.equal((await request(`/api/applications/${id}`)).response.status, 400);
  }
  assert.equal((await request('/api/applications/999', 'PATCH', valid)).response.status, 404);
  assert.equal((await request('/api/applications/999', 'DELETE')).response.status, 404);
  assert.equal((await request('/api/missing')).response.status, 404);
  const malformed = await fetch(`${base}/api/applications`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', Cookie: cookie }, body: '{broken',
  });
  assert.equal(malformed.status, 400);
  assert.equal((await malformed.json()).error, 'Request body must be valid JSON.');
  const oversized = await request('/api/applications', 'POST', { ...valid, notes: 'a'.repeat(33000) });
  assert.equal(oversized.response.status, 413);
});

test('health check and local frontend CORS work', async (t) => {
  const { request } = await setup(t);
  const health = await request('/api/health');
  assert.equal(health.response.status, 200);
  assert.deepEqual(health.data, { status: 'ok', message: 'ApplyTrack API is running' });
  const allowed = await request('/api/applications', 'GET', undefined, { Origin: 'http://localhost:5173' });
  assert.equal(allowed.response.headers.get('access-control-allow-origin'), 'http://localhost:5173');
  const denied = await request('/api/applications', 'GET', undefined, { Origin: 'https://other.example' });
  assert.equal(denied.response.headers.get('access-control-allow-origin'), null);
});

test('applications persist after closing and reopening the SQLite file', async () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'applytrack-'));
  const filename = path.join(directory, 'test.sqlite');
  let db;
  try {
    db = openDatabase(filename);
    db.prepare(`INSERT INTO applications
      (company,jobTitle,status,createdAt,updatedAt) VALUES (?,?,?,?,?)`)
      .run('Persistent Co', 'Developer', 'Saved', '2026-12-01', '2026-12-01');
    db.close();
    db = openDatabase(filename);
    assert.equal(db.prepare('SELECT company FROM applications').get().company, 'Persistent Co');
  } finally {
    if (db && db.open) db.close();
    fs.rmSync(directory, { recursive: true, force: true });
  }
});
