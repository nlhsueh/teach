#!/usr/bin/env node
/**
 * Lab 07 — Zero-Dependency Automated API Contract Test Runner
 * Usage:
 *   node contract_test.mjs http://127.0.0.1:3001   # Node.js Express
 *   node contract_test.mjs http://127.0.0.1:8000   # Python FastAPI
 *
 * Verifies identical status codes (200/201/401/403/404/409/422),
 * response headers (X-Response-Time, X-Backend-Engine), and JSON schema!
 */

import assert from 'node:assert/strict';

const BASE_URL = (process.argv[2] || 'http://127.0.0.1:3001').replace(/\/$/, '');
const uniqueSuffix = Date.now().toString(36);
const tempUsername = `student_${uniqueSuffix}`;
const tempEmail = `${tempUsername}@fcu.edu.tw`;
const tempPassword = 'Lab07#Password';

let passed = 0;
let failed = 0;

async function req(method, path, { token = null, body = null } = {}) {
  const headers = { Accept: 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== null) headers['Content-Type'] = 'application/json';

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body !== null ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(5000),
  });
  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = { raw: text };
  }
  return { status: res.status, headers: res.headers, json };
}

async function test(name, fn) {
  try {
    await fn();
    passed += 1;
    console.log(`  ✅ PASS: ${name}`);
  } catch (err) {
    failed += 1;
    console.error(`  ❌ FAIL: ${name}`);
    console.error(`     ${err.message}`);
  }
}

console.log(`\n=== Lab 07 Dual-Backend Contract Test Suite ===`);
console.log(`Target: ${BASE_URL}\n`);

let studentToken = null;
let adminToken = null;
let createdTaskId = null;

await test('1. GET /api/health returns 200 + timing/engine headers', async () => {
  const r = await req('GET', '/api/health');
  assert.equal(r.status, 200);
  assert.equal(r.json.status, 'ok');
  assert.ok(['node-express', 'python-fastapi'].includes(r.json.engine));
  assert.ok(r.headers.get('x-response-time')?.endsWith('ms'), 'Missing X-Response-Time header');
  assert.equal(r.headers.get('x-backend-engine'), r.json.engine);
});

await test('2. GET /api/auth/me without token returns 401 Unauthorized', async () => {
  const r = await req('GET', '/api/auth/me');
  assert.equal(r.status, 401);
});

await test('3. POST /api/auth/register rejects short password with 422', async () => {
  const r = await req('POST', '/api/auth/register', {
    body: { username: 'baduser', email: 'bad@fcu.edu.tw', password: '123' },
  });
  assert.equal(r.status, 422);
});

await test('4. POST /api/auth/register creates student account with 201', async () => {
  const r = await req('POST', '/api/auth/register', {
    body: { username: tempUsername, email: tempEmail, password: tempPassword },
  });
  assert.equal(r.status, 201);
  assert.equal(r.json.user.username, tempUsername);
  assert.equal(r.json.user.role, 'student');
  assert.equal(r.json.user.password_hash, undefined, 'Never leak password_hash');
});

await test('5. POST /api/auth/register duplicate username returns 409 Conflict', async () => {
  const r = await req('POST', '/api/auth/register', {
    body: { username: tempUsername, email: tempEmail, password: tempPassword },
  });
  assert.equal(r.status, 409);
});

await test('6. POST /api/auth/login with wrong password returns 401', async () => {
  const r = await req('POST', '/api/auth/login', {
    body: { username: tempUsername, password: 'WrongPassword99' },
  });
  assert.equal(r.status, 401);
});

await test('7. POST /api/auth/login succeeds (200) and sets HttpOnly cookie', async () => {
  const r = await req('POST', '/api/auth/login', {
    body: { username: tempUsername, password: tempPassword },
  });
  assert.equal(r.status, 200);
  assert.equal(r.json.tokenType, 'Bearer');
  assert.ok(typeof r.json.token === 'string' && r.json.token.length >= 32);
  const setCookie = r.headers.get('set-cookie') || '';
  assert.match(setCookie, /HttpOnly/i, 'Session cookie must include HttpOnly');
  studentToken = r.json.token;
});

await test('8. GET /api/auth/me with Bearer token returns 200 & profile', async () => {
  const r = await req('GET', '/api/auth/me', { token: studentToken });
  assert.equal(r.status, 200);
  assert.equal(r.json.user.username, tempUsername);
  assert.equal(r.json.user.role, 'student');
});

await test('9. GET /api/admin/audit as student returns 403 Forbidden (RBAC)', async () => {
  const r = await req('GET', '/api/admin/audit', { token: studentToken });
  assert.equal(r.status, 403);
});

await test('10. POST /api/tasks creates task (201) & GET /api/tasks lists it (200)', async () => {
  const createRes = await req('POST', '/api/tasks', {
    token: studentToken,
    body: { title: 'Verify dual-backend contract', priority: 5 },
  });
  assert.equal(createRes.status, 201);
  assert.equal(createRes.json.item.status, 'todo');
  assert.equal(createRes.json.item.ownerUsername, tempUsername);
  createdTaskId = createRes.json.item.id;

  const listRes = await req('GET', '/api/tasks?status=todo', { token: studentToken });
  assert.equal(listRes.status, 200);
  assert.ok(listRes.json.items.some((t) => t.id === createdTaskId));
});

await test('11. PATCH /api/tasks/:id updates status to done (200)', async () => {
  const r = await req('PATCH', `/api/tasks/${createdTaskId}`, {
    token: studentToken,
    body: { status: 'done', priority: 4 },
  });
  assert.equal(r.status, 200);
  assert.equal(r.json.item.status, 'done');
  assert.equal(r.json.item.priority, 4);
});

await test('12. PATCH /api/tasks/999999 returns 404 Not Found', async () => {
  const r = await req('PATCH', '/api/tasks/999999', {
    token: studentToken,
    body: { status: 'done' },
  });
  assert.equal(r.status, 404);
});

await test('13. Ownership AuthZ: alice cannot delete temp student task (403)', async () => {
  const aliceLogin = await req('POST', '/api/auth/login', {
    body: { username: 'alice', password: 'Student#2026' },
  });
  assert.equal(aliceLogin.status, 200);
  const delRes = await req('DELETE', `/api/tasks/${createdTaskId}`, {
    token: aliceLogin.json.token,
  });
  assert.equal(delRes.status, 403);
});

await test('14. Admin login can access GET /api/admin/audit (200)', async () => {
  const rLogin = await req('POST', '/api/auth/login', {
    body: { username: 'admin', password: 'Admin#2026' },
  });
  assert.equal(rLogin.status, 200);
  adminToken = rLogin.json.token;

  const rAudit = await req('GET', '/api/admin/audit', { token: adminToken });
  assert.equal(rAudit.status, 200);
  assert.ok(rAudit.json.totalUsers >= 3);
  assert.ok(rAudit.json.activeSessions >= 1);
});

await test('15. DELETE own task (200) + POST /api/auth/logout revokes token (401 after)', async () => {
  const delRes = await req('DELETE', `/api/tasks/${createdTaskId}`, { token: studentToken });
  assert.equal(delRes.status, 200);
  assert.equal(delRes.json.deleted, true);

  const outRes = await req('POST', '/api/auth/logout', { token: studentToken });
  assert.equal(outRes.status, 200);

  const afterRes = await req('GET', '/api/auth/me', { token: studentToken });
  assert.equal(afterRes.status, 401, 'Revoked session token must fail with 401');
});

console.log(`\nSummary: ${passed} passed, ${failed} failed.`);
process.exit(failed > 0 ? 1 : 0);
