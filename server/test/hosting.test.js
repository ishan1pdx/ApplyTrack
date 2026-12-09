const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { once } = require('node:events');
const createApp = require('../app');
const { openDatabase } = require('../database');

test('production hosting serves the SPA and assets while keeping API errors as JSON', async (t) => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'applytrack-hosting-'));
  fs.writeFileSync(path.join(directory, 'index.html'), '<!doctype html><h1>ApplyTrack test</h1>');
  fs.writeFileSync(path.join(directory, 'test.js'), 'console.log("asset")');
  const db = openDatabase(':memory:');
  const server = createApp(db, { frontendDirectory: directory }).listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(async () => {
    await new Promise((resolve) => server.close(resolve));
    db.close();
    fs.rmSync(directory, { recursive: true, force: true });
  });
  const base = `http://127.0.0.1:${server.address().port}`;
  for (const route of ['/', '/login', '/register', '/dashboard', '/ticket/42/edit']) {
    const response = await fetch(base + route, { headers: { Accept: 'text/html' } });
    assert.equal(response.status, 200);
    assert.match(await response.text(), /ApplyTrack test/);
  }
  assert.match(await (await fetch(base + '/test.js')).text(), /asset/);
  assert.equal((await fetch(base + '/missing.js')).status, 404);
  const missing = await fetch(base + '/api/missing', { headers: { Accept: 'text/html' } });
  assert.equal(missing.status, 404);
  assert.deepEqual(await missing.json(), { error: 'Route not found.' });
  assert.equal((await fetch(base + '/api/applications')).status, 401);
});
