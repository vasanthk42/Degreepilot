// Local backend: SQLite persistence, credentials, revocable bearer sessions and
// account-scoped course operations. Only import this module on the server.
import { DatabaseSync } from 'node:sqlite';
import { createHash, randomBytes, randomUUID, scrypt, timingSafeEqual } from 'node:crypto';
import { mkdirSync, openSync, closeSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { promisify } from 'node:util';

const grades = ['A', 'B+', 'B', 'C+', 'C', 'D', 'F', 'P', 'W', 'IP'];
const statuses = ['completed', 'in-progress', 'planned', 'withdrawn'];
const fields = ['code', 'name', 'credits', 'semester', 'grade', 'status'];
const sessionAge = 60 * 60 * 24 * 7 * 1000;
const derive = promisify(scrypt);

export function openDatabase(path) {
  if (path !== ':memory:') {
    mkdirSync(dirname(resolve(path)), { recursive: true, mode: 0o700 });
    closeSync(openSync(path, 'a', 0o600));
  }
  const db = new DatabaseSync(path);
  db.exec(`
    PRAGMA foreign_keys = ON;
    PRAGMA busy_timeout = 5000;
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY NOT NULL,
      email TEXT NOT NULL UNIQUE COLLATE NOCASE,
      password_hash TEXT NOT NULL
    ) STRICT;
    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY NOT NULL,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at INTEGER NOT NULL
    ) STRICT;
    CREATE INDEX IF NOT EXISTS sessions_expiry ON sessions(expires_at);
    CREATE TABLE IF NOT EXISTS courses (
      id TEXT PRIMARY KEY NOT NULL,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      code TEXT NOT NULL COLLATE NOCASE CHECK(length(code) BETWEEN 1 AND 40 AND code = trim(code)),
      name TEXT NOT NULL CHECK(length(trim(name)) BETWEEN 1 AND 200),
      credits REAL NOT NULL CHECK(credits BETWEEN 0 AND 30),
      semester TEXT NOT NULL COLLATE NOCASE CHECK(length(semester) BETWEEN 1 AND 60 AND semester = trim(semester)),
      grade TEXT NOT NULL CHECK(grade IN ('A','B+','B','C+','C','D','F','P','W','IP')),
      status TEXT NOT NULL CHECK(status IN ('completed','in-progress','planned','withdrawn')),
      UNIQUE(user_id, code, semester)
    ) STRICT;
  `);
  return db;
}

class ApiError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

function json(value, status = 200) {
  return Response.json(value, {
    status,
    headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' },
  });
}

function fail(status, message) { throw new ApiError(status, message); }

function protect(handler) {
  return async (...args) => {
    try { return await handler(...args); }
    catch (error) {
      if (error instanceof ApiError) return json({ error: error.message }, error.status);
      // Never include credentials, SQL, record contents or stack traces in responses.
      console.error('DegreePilot backend: unexpected request failure');
      return json({ error: 'Internal server error' }, 500);
    }
  };
}

async function body(request) {
  if (request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json')
    fail(415, 'Expected application/json');
  if (!request.body) fail(400, 'Missing body');
  const reader = request.body.getReader();
  const chunks = [];
  let size = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 16384) {
        await reader.cancel();
        fail(413, 'Request body too large');
      }
      chunks.push(Buffer.from(value));
    }
  } finally { reader.releaseLock(); }
  let data;
  try { data = JSON.parse(Buffer.concat(chunks).toString('utf8')); }
  catch { fail(400, 'Invalid JSON'); }
  if (!data || typeof data !== 'object' || Array.isArray(data))
    fail(400, 'Expected a JSON object');
  return data;
}

function onlyKeys(data, keys) {
  if (Object.keys(data).some(k => !keys.includes(k)))
    fail(400, 'Unexpected field');
}

function credentials(data) {
  onlyKeys(data, ['email', 'password']);
  const email = typeof data.email === 'string' ? data.email.trim().toLowerCase() : '';
  const password = data.password;
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    fail(400, 'Invalid email');
  if (typeof password !== 'string' || Buffer.byteLength(password) < 12 || Buffer.byteLength(password) > 128)
    fail(400, 'Password must be 12–128 UTF-8 bytes');
  return { email, password };
}

// Bound expensive operations in this local demo process; deployment needs
// additional distributed login rate limits and account abuse controls.
let activeDerivations = 0;
async function passwordKey(password, salt) {
  if (activeDerivations >= 2) fail(503, 'Authentication busy; retry later');
  activeDerivations++;
  try {
    return await derive(password, salt, 64, {
      N: 131072, r: 8, p: 1, maxmem: 192 * 1024 * 1024,
    });
  } finally { activeDerivations--; }
}
async function hashPassword(password) {
  const salt = randomBytes(16);
  const key = await passwordKey(password, salt);
  return `scrypt:${salt.toString('hex')}:${key.toString('hex')}`;
}
async function matchesPassword(password, stored) {
  // A dummy derivation for unknown emails avoids the obvious fast-failure path.
  const [, hexSalt, hexKey] = (stored ?? `scrypt:${'00'.repeat(16)}:${'00'.repeat(64)}`).split(':');
  const actual = await passwordKey(password, Buffer.from(hexSalt, 'hex'));
  return timingSafeEqual(actual, Buffer.from(hexKey, 'hex')) && Boolean(stored);
}
function hashToken(token) { return createHash('sha256').update(token).digest('hex'); }

function validateCourse(data, partial = false) {
  onlyKeys(data, fields);
  if (partial && Object.keys(data).length === 0) fail(400, 'Empty update');
  const result = {};
  for (const key of fields) {
    if (!Object.hasOwn(data, key)) {
      if (!partial) fail(400, `Missing ${key}`);
      continue;
    }
    const value = data[key];
    if (key === 'credits') {
      if (typeof value !== 'number' || !Number.isFinite(value) || value < 0 || value > 30)
        fail(400, 'Credits must be a number between 0 and 30');
      result[key] = value;
    } else if (key === 'grade' || key === 'status') {
      if (!(key === 'grade' ? grades : statuses).includes(value))
        fail(400, `Invalid ${key}`);
      result[key] = value;
    } else {
      const max = key === 'code' ? 40 : key === 'name' ? 200 : 60;
      if (typeof value !== 'string' || !value.trim() || value.trim().length > max || /[\u0000-\u001f\u007f]/.test(value))
        fail(400, `Invalid ${key}`);
      result[key] = key === 'code' ? value.trim().toUpperCase() : value.trim();
    }
  }
  return result;
}

const courseColumns = 'id, code, name, credits, semester, grade, status';
export function createApi(db) {
  function session(request) {
    const match = /^Bearer ([A-Za-z0-9_-]{43})$/i.exec(request.headers.get('authorization') ?? '');
    if (!match) fail(401, 'Authentication required');
    const tokenHash = hashToken(match[1]);
    const row = db.prepare('SELECT user_id FROM sessions WHERE token_hash = ? AND expires_at > ?')
      .get(tokenHash, Date.now());
    if (!row) fail(401, 'Authentication required');
    return { userId: row.user_id, tokenHash };
  }
  function getOwned(userId, id) {
    const row = db.prepare(`SELECT ${courseColumns} FROM courses WHERE id = ? AND user_id = ?`).get(id, userId);
    if (!row) fail(404, 'Course not found');
    return row;
  }
  return {
    register: protect(async request => {
      const { email, password } = credentials(await body(request));
      const id = randomUUID();
      const hashed = await hashPassword(password);
      const insert = db.prepare('INSERT INTO users(id,email,password_hash) VALUES(?,?,?) ON CONFLICT(email) DO NOTHING')
        .run(id, email, hashed);
      if (!insert.changes) fail(409, 'Unable to register this account');
      return json({ user: { id, email } }, 201);
    }),
    login: protect(async request => {
      const { email, password } = credentials(await body(request));
      const row = db.prepare('SELECT id,email,password_hash FROM users WHERE email = ?').get(email);
      if (!(await matchesPassword(password, row?.password_hash))) fail(401, 'Invalid credentials');
      const token = randomBytes(32).toString('base64url');
      const expiresAt = Date.now() + sessionAge;
      db.prepare('DELETE FROM sessions WHERE expires_at <= ?').run(Date.now());
      db.prepare('INSERT INTO sessions(token_hash,user_id,expires_at) VALUES(?,?,?)')
        .run(hashToken(token), row.id, expiresAt);
      return json({ token, expiresAt, user: { id: row.id, email: row.email } });
    }),
    logout: protect(async request => {
      const { tokenHash } = session(request);
      db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(tokenHash);
      return json({ ok: true });
    }),
    list: protect(async request => {
      const { userId } = session(request);
      const courses = db.prepare(`SELECT ${courseColumns} FROM courses WHERE user_id = ? ORDER BY semester,id`).all(userId);
      return json({ courses });
    }),
    create: protect(async request => {
      const { userId } = session(request);
      const c = validateCourse(await body(request));
      const id = randomUUID();
      const result = db.prepare(`INSERT INTO courses(id,user_id,code,name,credits,semester,grade,status)
        VALUES(?,?,?,?,?,?,?,?) ON CONFLICT(user_id,code,semester) DO NOTHING`)
        .run(id, userId, c.code, c.name, c.credits, c.semester, c.grade, c.status);
      if (!result.changes) fail(409, 'Course already exists in this semester');
      return json({ course: getOwned(userId, id) }, 201);
    }),
    read: protect(async (request, id) => {
      const { userId } = session(request);
      return json({ course: getOwned(userId, id) });
    }),
    update: protect(async (request, id) => {
      const { userId } = session(request);
      const patch = validateCourse(await body(request), true);
      // Only allow the course fields, never caller-controlled id or user_id.
      // A single scoped UPDATE avoids overwriting unrelated fields in a concurrent edit.
      const keys = fields.filter(key => Object.hasOwn(patch, key));
      try {
        const result = db.prepare(`UPDATE courses SET ${keys.map(key => key + ' = ?').join(', ')}
          WHERE id = ? AND user_id = ?`).run(...keys.map(key => patch[key]), id, userId);
        if (!result.changes) fail(404, 'Course not found');
      } catch (error) {
        if (error?.errcode === 2067) fail(409, 'Course already exists in this semester');
        throw error;
      }
      return json({ course: getOwned(userId, id) });
    }),
    remove: protect(async (request, id) => {
      const { userId } = session(request);
      const result = db.prepare('DELETE FROM courses WHERE id = ? AND user_id = ?').run(id, userId);
      if (!result.changes) fail(404, 'Course not found');
      return json({ ok: true });
    }),
  };
}

let api;
export function getApi() {
  if (!api) {
    const path = process.env.DEGREEPILOT_DB_PATH || resolve(process.cwd(), 'data', 'degreepilot.sqlite');
    api = createApi(openDatabase(path));
  }
  return api;
}
