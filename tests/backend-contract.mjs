import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';

export async function runContract(t, send) {
  const password = 'synthetic-test-password-2027';
  const aEmail = `a-${randomUUID()}@example.test`;
  const bEmail = `b-${randomUUID()}@example.test`;
  const call = async (method, path, token, data) => {
    const response = await send(method, path, token, data);
    assert.match(response.headers.get('cache-control') || '', /no-store/);
    return { status: response.status, data: await response.json() };
  };
  const register = email => call('POST', '/api/auth/register', null, { email, password });
  const login = email => call('POST', '/api/auth/login', null, { email, password });
  const a = await register(aEmail);
  const b = await register(bEmail);
  assert.equal(a.status, 201);
  assert.equal(b.status, 201);
  assert.notEqual(a.data.user.id, b.data.user.id);
  assert.deepEqual(Object.keys(a.data.user).sort(), ['email', 'id']);
  const aLogin = await login(aEmail);
  const bLogin = await login(bEmail);
  assert.equal(aLogin.status, 200);
  assert.equal(bLogin.status, 200);
  const A = aLogin.data.token;
  const B = bLogin.data.token;
  const payload = { code: '01:198:211', name: 'Computer Architecture', credits: 4, semester: 'Spring 2027', grade: 'IP', status: 'planned' };
  const c = await call('POST', '/api/courses', A, payload);
  assert.equal(c.status, 201);
  const id = c.data.course.id;
  const path = '/api/courses/' + id;

  await t.test('authentication rejects missing and forged tokens', async () => {
    assert.equal((await call('GET', '/api/courses')).status, 401);
    assert.equal((await call('GET', '/api/courses', 'a'.repeat(43))).status, 401);
    assert.equal((await call('POST', '/api/courses', null, payload)).status, 401);
    assert.equal((await call('PATCH', path, null, { grade: 'A' })).status, 401);
    assert.equal((await call('DELETE', path)).status, 401);
  });

  await t.test('wrong credentials and duplicate normalized emails are rejected', async () => {
    const wrong = await call('POST', '/api/auth/login', null, { email: aEmail, password: 'incorrect-password' });
    assert.equal(wrong.status, 401);
    assert.equal((await register(aEmail.toUpperCase())).status, 409);
  });

  await t.test('owner can create, list and read; account B sees none of A’s records', async () => {
    assert.deepEqual((await call('GET', path, A)).data.course, { id, ...payload });
    assert.deepEqual((await call('GET', '/api/courses', A)).data.courses, [{ id, ...payload }]);
    assert.deepEqual((await call('GET', '/api/courses', B)).data.courses, []);
  });

  await t.test('cross-account direct read, update and delete never succeed', async () => {
    assert.equal((await call('GET', path, B)).status, 404);
    assert.equal((await call('PATCH', path, B, { grade: 'F' })).status, 404);
    assert.equal((await call('DELETE', path, B)).status, 404);
    assert.deepEqual((await call('GET', path, A)).data.course, { id, ...payload });
  });

  await t.test('caller cannot inject ownership or an ID', async () => {
    assert.equal((await call('POST', '/api/courses', B, { ...payload, user_id: a.data.user.id })).status, 400);
    assert.equal((await call('PATCH', path, A, { userId: b.data.user.id })).status, 400);
    assert.equal((await call('PATCH', path, A, { id: 'other' })).status, 400);
  });

  await t.test('invalid credits, grades, statuses and unknown fields are rejected', async () => {
    for (const patch of [{ credits: -1 }, { credits: 31 }, { credits: '4' }, { grade: 'Z' }, { status: 'invalid' }, { name: '  ' }, { unexpected: 1 }, {}]) {
      assert.equal((await call('PATCH', path, A, patch)).status, 400);
    }
    assert.equal((await call('POST', '/api/courses', A, { ...payload, credits: -5 })).status, 400);
  });

  await t.test('duplicate course/semester blocked per account, retakes allowed', async () => {
    assert.equal((await call('POST', '/api/courses', A, { ...payload, semester: ' spring 2027 ' })).status, 409);
    const retake = await call('POST', '/api/courses', A, { ...payload, semester: 'Fall 2027' });
    assert.equal(retake.status, 201);
    assert.equal((await call('PATCH', '/api/courses/' + retake.data.course.id, A, { semester: payload.semester })).status, 409);
    assert.equal((await call('GET', '/api/courses/' + retake.data.course.id, A)).data.course.semester, 'Fall 2027');
    assert.equal((await call('DELETE', '/api/courses/' + retake.data.course.id, A)).status, 200);
    const other = await call('POST', '/api/courses', B, payload);
    assert.equal(other.status, 201);
    assert.notEqual(other.data.course.id, id);
  });

  await t.test('owner update persists and is invisible to the other account', async () => {
    assert.equal((await call('PATCH', path, A, { grade: 'A', status: 'completed' })).status, 200);
    assert.equal((await call('GET', path, A)).data.course.grade, 'A');
    assert.equal((await call('GET', '/api/courses', B)).data.courses[0].grade, 'IP');
  });

  await t.test('logout revokes token; fresh login retains saved course; owner can delete', async () => {
    assert.equal((await call('POST', '/api/auth/logout', A)).status, 200);
    assert.equal((await call('GET', path, A)).status, 401);
    const again = await login(aEmail);
    assert.equal(again.status, 200);
    assert.equal((await call('GET', path, again.data.token)).data.course.grade, 'A');
    assert.equal((await call('DELETE', path, again.data.token)).status, 200);
    assert.equal((await call('GET', path, again.data.token)).status, 404);
    assert.equal((await call('GET', '/api/courses', B)).data.courses.length, 1);
  });
}
