import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { openDatabase, createApi } from '../src/lib/server/course-api.mjs';
import { runContract } from './backend-contract.mjs';

test('Course API contract (real SQLite; request handlers)', async t => {
  const db = openDatabase(':memory:');
  t.after(() => db.close());
  const api = createApi(db);
  await runContract(t, (method, path, token, data) => {
    const request = new Request('http://localhost' + path, {
      method, headers: { ...(token ? { authorization: 'Bearer ' + token } : {}), ...(data ? { 'content-type': 'application/json' } : {}) },
      ...(data ? { body: JSON.stringify(data) } : {}),
    });
    const actions = { '/api/auth/register': 'register', '/api/auth/login': 'login', '/api/auth/logout': 'logout' };
    if (actions[path]) return api[actions[path]](request);
    if (path === '/api/courses') return api[method === 'GET' ? 'list' : 'create'](request);
    const action = { GET: 'read', PATCH: 'update', DELETE: 'remove' }[method];
    return api[action](request, path.split('/').at(-1));
  });
});

test('Database checks independently enforce foreign keys, uniqueness, grade and credit constraints', t => {
  const db = openDatabase(':memory:');
  t.after(() => db.close());
  db.prepare('INSERT INTO users VALUES (?, ?, ?)').run('u1', 'a@example.test', 'test-only');
  const insert = db.prepare('INSERT INTO courses VALUES (?,?,?,?,?,?,?,?)');
  const record = ['u1', 'CS101', 'Intro', 3, 'Fall', 'A', 'completed'];
  insert.run('c1', ...record);
  assert.throws(() => insert.run('c2', ...record));
  assert.throws(() => insert.run('c3', 'missing', ...record.slice(1)));
  assert.throws(() => insert.run('c4', 'u1', 'CS102', 'Intro', -1, 'Fall', 'A', 'completed'));
  assert.throws(() => insert.run('c5', 'u1', 'CS103', 'Intro', 3, 'Fall', 'Z', 'completed'));
  assert.throws(() => insert.run('c6', 'u1', 'CS104', 'Intro', 3, 'Fall', 'A', 'invalid'));
  assert.equal(db.prepare('SELECT count(*) AS n FROM courses').get().n, 1);
});

test('Credential storage and session expiry; records survive a database reopen', async t => {
  const dir = mkdtempSync(join(tmpdir(), 'degreepilot-test-'));
  const file = join(dir, 'test.sqlite');
  let db = openDatabase(file);
  t.after(() => { db?.close(); rmSync(dir, { recursive: true, force: true }); });
  let api = createApi(db);
  const credentials = { email: 'persist@example.test', password: 'synthetic-test-password' };
  const request = (method, data, token) => new Request('http://localhost', {
    method, headers: { 'content-type': 'application/json', ...(token ? { authorization: 'Bearer ' + token } : {}) },
    ...(data ? { body: JSON.stringify(data) } : {}),
  });
  assert.equal((await api.register(request('POST', credentials))).status, 201);
  const { password_hash } = db.prepare('SELECT password_hash FROM users').get();
  assert.match(password_hash, /^scrypt:[a-f0-9]{32}:[a-f0-9]{128}$/);
  assert.ok(!password_hash.includes(credentials.password));
  const response = await api.login(request('POST', credentials));
  assert.equal(response.status, 200);
  const { token } = await response.json();
  const { token_hash } = db.prepare('SELECT token_hash FROM sessions').get();
  assert.match(token_hash, /^[a-f0-9]{64}$/);
  assert.notEqual(token_hash, token);
  const course = { code: 'CS101', name: 'Intro', credits: 3, semester: 'Fall', grade: 'A', status: 'completed' };
  assert.equal((await api.create(request('POST', course, token))).status, 201);
  db.close();
  db = null;
  db = openDatabase(file);
  api = createApi(db);
  assert.equal((await (await api.list(request('GET', null, token))).json()).courses[0].code, 'CS101');
  db.prepare('UPDATE sessions SET expires_at = ?').run(Date.now() - 1);
  assert.equal((await api.list(request('GET', null, token))).status, 401);
});
