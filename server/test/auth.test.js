const test = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const createApp = require('../app');
const { openDatabase } = require('../database');

async function setup(t, filename = ':memory:', options = {}) {
  const db = openDatabase(filename);
  const server = createApp(db, options).listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(async () => {
    await new Promise((resolve) => server.close(resolve));
    db.close();
  });
  const base = `http://127.0.0.1:${server.address().port}/api`;
  async function request(route, method = 'GET', body, cookie = '', extraHeaders = {}) {
    const response = await fetch(base + route, {
      method, headers: { 'Content-Type': 'application/json', Cookie: cookie, ...extraHeaders },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    return { response, data: response.status === 204 ? null : await response.json(), cookie: response.headers.get('set-cookie')?.split(';')[0] };
  }
  return { db, request };
}
const account = { email: 'user@example.com', password: 'correct-password' };
const application = { company: 'Cedar', jobTitle: 'Developer', status: 'Applied' };

test('register, normalize email, hash password, restore session, rotate on login and invalidate on logout', async (t) => {
  const { db, request } = await setup(t);
  const registered = await request('/auth/register', 'POST', { ...account, email: ' User@Example.com ' });
  assert.equal(registered.response.status, 201);
  assert.equal(registered.data.user.email, account.email);
  assert.deepEqual(Object.keys(registered.data.user).sort(), ['email', 'id']);
  assert.match(registered.response.headers.get('set-cookie'), /HttpOnly/);
  assert.match(registered.response.headers.get('set-cookie'), /SameSite=Lax/);
  const stored = db.prepare('SELECT * FROM users').get();
  assert.notEqual(stored.passwordHash, account.password);
  assert.equal(stored.passwordHash.length, 128);
  assert.notEqual(db.prepare('SELECT tokenHash FROM sessions').get().tokenHash, registered.cookie.split('=')[1]);
  assert.equal((await request('/auth/me', 'GET', undefined, registered.cookie)).response.status, 200);
  const loggedIn = await request('/auth/login', 'POST', account, registered.cookie);
  assert.equal(loggedIn.response.status, 200);
  assert.notEqual(loggedIn.cookie, registered.cookie);
  assert.equal((await request('/auth/me', 'GET', undefined, registered.cookie)).response.status, 401);
  assert.equal((await request('/auth/logout', 'POST', undefined, loggedIn.cookie)).response.status, 204);
  assert.equal((await request('/auth/me', 'GET', undefined, loggedIn.cookie)).response.status, 401);
});

test('validation, duplicates, wrong passwords, expiry, secure cookies and browser origin policy', async (t) => {
  const { db, request } = await setup(t, ':memory:', { secureCookies: true });
  for (const body of [null, [], {}, { email: 'invalid', password: 'short' }, { ...account, password: 'x'.repeat(73) }, { ...account, password: 123 }]) {
    assert.equal((await request('/auth/register', 'POST', body)).response.status, 400);
  }
  const user = await request('/auth/register', 'POST', account);
  assert.match(user.response.headers.get('set-cookie'), /Secure/);
  assert.equal((await request('/auth/register', 'POST', { ...account, email: 'USER@example.com' })).response.status, 409);
  for (const body of [{ ...account, password: 'incorrect-password' }, { ...account, email: 'missing@example.com' }]) {
    const invalid = await request('/auth/login', 'POST', body);
    assert.equal(invalid.response.status, 401);
    assert.equal(invalid.data.error, 'Email or password is incorrect.');
  }
  const origin = { Origin: 'http://localhost:5173' };
  const me = await request('/auth/me', 'GET', undefined, user.cookie, origin);
  assert.equal(me.response.headers.get('access-control-allow-credentials'), 'true');
  assert.equal(me.response.headers.get('access-control-allow-origin'), origin.Origin);
  assert.equal((await request('/auth/logout', 'POST', undefined, user.cookie, { Origin: 'https://evil.example' })).response.status, 403);
  assert.equal((await request('/auth/me', 'GET', undefined, user.cookie)).response.status, 200);
  db.prepare('UPDATE sessions SET expiresAt = 0').run();
  assert.equal((await request('/auth/me', 'GET', undefined, user.cookie)).response.status, 401);
});

test('all application routes require login and enforce ownership including filters, update, and delete', async (t) => {
  const { request } = await setup(t);
  for (const [route, method, body] of [['/applications','GET'], ['/applications','POST',application], ['/applications/1','GET'], ['/applications/1','PATCH',application], ['/applications/1','DELETE']]) {
    assert.equal((await request(route, method, body)).response.status, 401);
  }
  const a = await request('/auth/register', 'POST', account);
  const b = await request('/auth/register', 'POST', { ...account, email: 'second@example.com' });
  const created = await request('/applications', 'POST', application, a.cookie);
  const route = `/applications/${created.data.application.id}`;
  for (const filter of ['', '?q=Cedar', '?status=Applied', '?q=Cedar&status=Applied']) {
    assert.deepEqual((await request('/applications'+filter, 'GET', undefined, b.cookie)).data.applications, []);
  }
  for (const method of ['GET', 'PATCH', 'DELETE']) {
    assert.equal((await request(route, method, method === 'PATCH' ? { company: 'Stolen' } : undefined, b.cookie)).response.status, 404);
  }
  assert.equal((await request(route, 'GET', undefined, a.cookie)).data.application.company, 'Cedar');
  assert.equal((await request(route, 'PATCH', { userId: b.data.user.id }, a.cookie)).response.status, 400);
  assert.equal((await request(route, 'PATCH', { status: 'Offer' }, a.cookie)).data.application.status, 'Offer');
  assert.equal((await request(route, 'DELETE', undefined, a.cookie)).response.status, 204);
});

test('sessions survive reopening the database and legacy ownerless data stays private', async (t) => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'applytrack-auth-'));
  t.after(() => fs.rmSync(directory, { recursive: true, force: true }));
  const filename = path.join(directory, 'test.sqlite');
  const Database = require('better-sqlite3');
  const legacy = new Database(filename);
  legacy.exec(`CREATE TABLE applications (
    id INTEGER PRIMARY KEY AUTOINCREMENT, company TEXT NOT NULL, jobTitle TEXT NOT NULL,
    status TEXT NOT NULL, postingUrl TEXT NOT NULL DEFAULT '', applicationDate TEXT,
    interviewDate TEXT, notes TEXT NOT NULL DEFAULT '', createdAt TEXT NOT NULL, updatedAt TEXT NOT NULL
  )`);
  legacy.close();
  const original = await setup(t, filename);
  original.db.prepare(`INSERT INTO applications (company, jobTitle, status, createdAt, updatedAt) VALUES ('Legacy', 'Dev', 'Saved', '', '')`).run();
  const user = await original.request('/auth/register', 'POST', account);
  await original.request('/applications', 'POST', application, user.cookie);
  const reopened = await setup(t, filename);
  assert.equal((await reopened.request('/auth/me', 'GET', undefined, user.cookie)).response.status, 200);
  const records = (await reopened.request('/applications', 'GET', undefined, user.cookie)).data.applications;
  assert.equal(records.length, 1);
  assert.equal(records[0].company, 'Cedar');
});

test('repeated auth attempts are throttled', async (t) => {
  const { request } = await setup(t);
  for (let i = 0; i < 30; i++) await request('/auth/login', 'POST', {});
  const blocked = await request('/auth/login', 'POST', account);
  assert.equal(blocked.response.status, 429);
  assert.ok(Number(blocked.response.headers.get('retry-after')) > 0);
});
