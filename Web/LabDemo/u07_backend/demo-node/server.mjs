/**
 * Lab 07 — Node.js + Express Reference Backend (Port 3001)
 * Clean Layered Architecture:
 *   Layer 1: HTTP Middleware & Router / Controller (Express)
 *   Layer 2: Domain Service (Auth, RBAC, Ownership, Validation)
 *   Layer 3: Repository / DAO (Parameterized SQLite via node:sqlite)
 *
 * Implements the EXACT same API contract as demo-python/main.py (:8000).
 */

import express from 'express';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 3001);
const DB_PATH = process.env.DB_PATH || path.join(__dirname, 'lab07_node.db');
const SESSION_TTL_MS = 60 * 60 * 1000; // 1 hour

// ============================================================================
// Security Utilities: Salted Scrypt Password Hashing & Constant-Time Verify
// ============================================================================
function hashPassword(plainPassword) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(plainPassword, salt, 32).toString('hex');
  return `scrypt$${salt}$${derived}`;
}

function verifyPassword(plainPassword, storedHash) {
  const parts = String(storedHash || '').split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, salt, expectedHex] = parts;
  const actualBuf = crypto.scryptSync(plainPassword, salt, 32);
  const expectedBuf = Buffer.from(expectedHex, 'hex');
  if (actualBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(actualBuf, expectedBuf);
}

function generateSessionToken() {
  return crypto.randomBytes(32).toString('hex');
}

// ============================================================================
// Layer 3: Repository / DAO (Parameterized SQLite with Graceful Fallback)
// ============================================================================
class SqliteRepository {
  constructor(db) {
    this.db = db;
    this.engineName = 'sqlite';
    this.initSchema();
  }

  initSchema() {
    this.db.exec(`
      PRAGMA foreign_keys = ON;
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT NOT NULL UNIQUE,
        email TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'student',
        created_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS sessions (
        token TEXT PRIMARY KEY,
        user_id INTEGER NOT NULL,
        expires_at INTEGER NOT NULL,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      );
      CREATE TABLE IF NOT EXISTS tasks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'todo',
        priority INTEGER NOT NULL DEFAULT 3,
        owner_id INTEGER NOT NULL,
        created_at TEXT NOT NULL,
        FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE
      );
      CREATE INDEX IF NOT EXISTS idx_tasks_owner_status
        ON tasks(owner_id, status);
    `);
  }

  findUserByUsername(username) {
    return this.db
      .prepare('SELECT id, username, email, password_hash, role FROM users WHERE username = ?')
      .get(username) || null;
  }

  findUserByEmail(email) {
    return this.db
      .prepare('SELECT id, username, email, role FROM users WHERE email = ?')
      .get(email) || null;
  }

  findUserById(id) {
    return this.db
      .prepare('SELECT id, username, email, role FROM users WHERE id = ?')
      .get(id) || null;
  }

  createUser({ username, email, passwordHash, role = 'student' }) {
    const createdAt = new Date().toISOString();
    const info = this.db
      .prepare(
        'INSERT INTO users (username, email, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?)'
      )
      .run(username, email, passwordHash, role, createdAt);
    return {
      id: Number(info.lastInsertRowid),
      username,
      email,
      role,
    };
  }

  createSession(token, userId, expiresAt) {
    this.db
      .prepare('INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)')
      .run(token, userId, expiresAt);
  }

  findSessionWithUser(token) {
    return this.db
      .prepare(`
        SELECT s.token, s.expires_at, u.id, u.username, u.email, u.role
        FROM sessions s
        JOIN users u ON u.id = s.user_id
        WHERE s.token = ?
      `)
      .get(token) || null;
  }

  deleteSession(token) {
    this.db.prepare('DELETE FROM sessions WHERE token = ?').run(token);
  }

  listTasks({ ownerId = null, status = null, q = null }) {
    const clauses = [];
    const params = [];
    if (ownerId !== null) {
      clauses.push('t.owner_id = ?');
      params.push(ownerId);
    }
    if (status) {
      clauses.push('t.status = ?');
      params.push(status);
    }
    if (q) {
      clauses.push('LOWER(t.title) LIKE ?');
      params.push(`%${q.toLowerCase()}%`);
    }
    const whereSql = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '';
    const rows = this.db
      .prepare(`
        SELECT t.id, t.title, t.status, t.priority,
               t.owner_id AS ownerId, u.username AS ownerUsername,
               t.created_at AS createdAt
        FROM tasks t
        JOIN users u ON u.id = t.owner_id
        ${whereSql}
        ORDER BY t.priority DESC, t.id DESC
      `)
      .all(...params);
    return rows.map((r) => ({ ...r, id: Number(r.id), ownerId: Number(r.ownerId) }));
  }

  findTaskById(id) {
    const row = this.db
      .prepare(`
        SELECT t.id, t.title, t.status, t.priority,
               t.owner_id AS ownerId, u.username AS ownerUsername,
               t.created_at AS createdAt
        FROM tasks t
        JOIN users u ON u.id = t.owner_id
        WHERE t.id = ?
      `)
      .get(id);
    if (!row) return null;
    return { ...row, id: Number(row.id), ownerId: Number(row.ownerId) };
  }

  createTask({ title, priority, ownerId }) {
    const createdAt = new Date().toISOString();
    const info = this.db
      .prepare(
        'INSERT INTO tasks (title, status, priority, owner_id, created_at) VALUES (?, ?, ?, ?, ?)'
      )
      .run(title, 'todo', priority, ownerId, createdAt);
    return this.findTaskById(Number(info.lastInsertRowid));
  }

  updateTask(id, { title, status, priority }) {
    this.db
      .prepare('UPDATE tasks SET title = ?, status = ?, priority = ? WHERE id = ?')
      .run(title, status, priority, id);
    return this.findTaskById(id);
  }

  deleteTask(id) {
    const info = this.db.prepare('DELETE FROM tasks WHERE id = ?').run(id);
    return Number(info.changes) > 0;
  }

  getAuditStats(nowMs) {
    const totalUsers = Number(this.db.prepare('SELECT COUNT(*) AS c FROM users').get().c);
    const totalTasks = Number(this.db.prepare('SELECT COUNT(*) AS c FROM tasks').get().c);
    const activeSessions = Number(
      this.db.prepare('SELECT COUNT(*) AS c FROM sessions WHERE expires_at > ?').get(nowMs).c
    );
    return { totalUsers, totalTasks, activeSessions };
  }
}

class MemoryRepository {
  constructor() {
    this.engineName = 'memory-fallback';
    this.users = [];
    this.sessions = new Map();
    this.tasks = [];
    this.nextUserId = 1;
    this.nextTaskId = 1;
  }

  findUserByUsername(username) {
    return this.users.find((u) => u.username === username) || null;
  }

  findUserByEmail(email) {
    return this.users.find((u) => u.email === email) || null;
  }

  findUserById(id) {
    const u = this.users.find((item) => item.id === id);
    if (!u) return null;
    return { id: u.id, username: u.username, email: u.email, role: u.role };
  }

  createUser({ username, email, passwordHash, role = 'student' }) {
    const rec = {
      id: this.nextUserId++,
      username,
      email,
      password_hash: passwordHash,
      role,
      created_at: new Date().toISOString(),
    };
    this.users.push(rec);
    return { id: rec.id, username: rec.username, email: rec.email, role: rec.role };
  }

  createSession(token, userId, expiresAt) {
    this.sessions.set(token, { token, user_id: userId, expires_at: expiresAt });
  }

  findSessionWithUser(token) {
    const s = this.sessions.get(token);
    if (!s) return null;
    const u = this.findUserById(s.user_id);
    if (!u) return null;
    return { token: s.token, expires_at: s.expires_at, ...u };
  }

  deleteSession(token) {
    this.sessions.delete(token);
  }

  listTasks({ ownerId = null, status = null, q = null }) {
    return this.tasks
      .filter((t) => (ownerId === null ? true : t.ownerId === ownerId))
      .filter((t) => (status ? t.status === status : true))
      .filter((t) => (q ? t.title.toLowerCase().includes(q.toLowerCase()) : true))
      .toSorted((a, b) => b.priority - a.priority || b.id - a.id)
      .map((t) => ({ ...t }));
  }

  findTaskById(id) {
    const t = this.tasks.find((item) => item.id === id);
    return t ? { ...t } : null;
  }

  createTask({ title, priority, ownerId }) {
    const owner = this.findUserById(ownerId);
    const task = {
      id: this.nextTaskId++,
      title,
      status: 'todo',
      priority,
      ownerId,
      ownerUsername: owner ? owner.username : 'unknown',
      createdAt: new Date().toISOString(),
    };
    this.tasks.push(task);
    return { ...task };
  }

  updateTask(id, { title, status, priority }) {
    const task = this.tasks.find((item) => item.id === id);
    if (!task) return null;
    task.title = title;
    task.status = status;
    task.priority = priority;
    return { ...task };
  }

  deleteTask(id) {
    const idx = this.tasks.findIndex((item) => item.id === id);
    if (idx === -1) return false;
    this.tasks.splice(idx, 1);
    return true;
  }

  getAuditStats(nowMs) {
    let activeSessions = 0;
    for (const s of this.sessions.values()) {
      if (s.expires_at > nowMs) activeSessions += 1;
    }
    return {
      totalUsers: this.users.length,
      totalTasks: this.tasks.length,
      activeSessions,
    };
  }
}

async function createRepository() {
  try {
    const { DatabaseSync } = await import('node:sqlite');
    const db = new DatabaseSync(DB_PATH);
    return new SqliteRepository(db);
  } catch {
    console.warn('[warn] node:sqlite unavailable on this Node version; using in-memory repository.');
    return new MemoryRepository();
  }
}

// ============================================================================
// Layer 2: Domain Service (Pure Business Rules, Independent of Express req/res)
// ============================================================================
class HttpError extends Error {
  constructor(status, error, detail) {
    super(detail);
    this.status = status;
    this.error = error;
    this.detail = detail;
  }
}

class BackendService {
  constructor(repo) {
    this.repo = repo;
    this.seedDemoData();
  }

  seedDemoData() {
    let alice = this.repo.findUserByUsername('alice');
    if (!alice) {
      alice = this.repo.createUser({
        username: 'alice',
        email: 'alice@fcu.edu.tw',
        passwordHash: hashPassword('Student#2026'),
        role: 'student',
      });
      this.repo.createTask({
        title: 'Compare Express middleware vs FastAPI Depends()',
        priority: 5,
        ownerId: alice.id,
      });
      this.repo.createTask({
        title: 'Run EXPLAIN QUERY PLAN on indexed tasks table',
        priority: 4,
        ownerId: alice.id,
      });
    }
    let admin = this.repo.findUserByUsername('admin');
    if (!admin) {
      admin = this.repo.createUser({
        username: 'admin',
        email: 'admin@fcu.edu.tw',
        passwordHash: hashPassword('Admin#2026'),
        role: 'admin',
      });
      this.repo.createTask({
        title: 'Audit RBAC guards and scrypt password hashes',
        priority: 5,
        ownerId: admin.id,
      });
    }
  }

  register({ username, email, password }) {
    const cleanUser = typeof username === 'string' ? username.trim() : '';
    const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    const cleanPass = typeof password === 'string' ? password : '';

    if (cleanUser.length < 3 || cleanUser.length > 24 || !/^[a-zA-Z0-9_.-]+$/.test(cleanUser)) {
      throw new HttpError(422, 'Validation Error', 'username must be 3-24 alphanumeric/._- chars');
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      throw new HttpError(422, 'Validation Error', 'email must be a valid address');
    }
    if (cleanPass.length < 8) {
      throw new HttpError(422, 'Validation Error', 'password must be at least 8 characters');
    }
    if (this.repo.findUserByUsername(cleanUser) || this.repo.findUserByEmail(cleanEmail)) {
      throw new HttpError(409, 'Conflict', 'Username or email already exists');
    }

    const user = this.repo.createUser({
      username: cleanUser,
      email: cleanEmail,
      passwordHash: hashPassword(cleanPass),
      role: 'student',
    });
    return { user };
  }

  login({ username, password }) {
    const cleanUser = typeof username === 'string' ? username.trim() : '';
    const cleanPass = typeof password === 'string' ? password : '';
    if (!cleanUser || !cleanPass) {
      throw new HttpError(422, 'Validation Error', 'username and password are required');
    }
    const record = this.repo.findUserByUsername(cleanUser);
    if (!record || !verifyPassword(cleanPass, record.password_hash)) {
      throw new HttpError(401, 'Unauthorized', 'Invalid username or password');
    }

    const token = generateSessionToken();
    this.repo.createSession(token, record.id, Date.now() + SESSION_TTL_MS);
    return {
      token,
      tokenType: 'Bearer',
      user: {
        id: record.id,
        username: record.username,
        email: record.email,
        role: record.role,
      },
    };
  }

  authenticateToken(token) {
    if (!token) return null;
    const session = this.repo.findSessionWithUser(token);
    if (!session) return null;
    if (session.expires_at <= Date.now()) {
      this.repo.deleteSession(token);
      return null;
    }
    return {
      id: session.id,
      username: session.username,
      email: session.email,
      role: session.role,
    };
  }

  logout(token) {
    if (token) this.repo.deleteSession(token);
    return { message: 'Logged out' };
  }

  listTasks(user, { status, q }) {
    const validStatus = status === 'todo' || status === 'done' ? status : null;
    const ownerFilter = user.role === 'admin' ? null : user.id;
    const items = this.repo.listTasks({
      ownerId: ownerFilter,
      status: validStatus,
      q: typeof q === 'string' && q.trim() ? q.trim() : null,
    });
    return { items, total: items.length };
  }

  createTask(user, { title, priority = 3 }) {
    const cleanTitle = typeof title === 'string' ? title.trim() : '';
    const numPriority = Number(priority);
    if (cleanTitle.length < 1 || cleanTitle.length > 120) {
      throw new HttpError(422, 'Validation Error', 'title must be 1-120 characters');
    }
    if (!Number.isInteger(numPriority) || numPriority < 1 || numPriority > 5) {
      throw new HttpError(422, 'Validation Error', 'priority must be an integer between 1 and 5');
    }
    const item = this.repo.createTask({
      title: cleanTitle,
      priority: numPriority,
      ownerId: user.id,
    });
    return { item };
  }

  updateTask(user, rawId, payload) {
    const taskId = Number(rawId);
    if (!Number.isInteger(taskId) || taskId <= 0) {
      throw new HttpError(404, 'Not Found', 'Task not found');
    }
    const existing = this.repo.findTaskById(taskId);
    if (!existing) {
      throw new HttpError(404, 'Not Found', 'Task not found');
    }
    if (existing.ownerId !== user.id && user.role !== 'admin') {
      throw new HttpError(403, 'Forbidden', 'Not authorized to modify this task');
    }

    const nextTitle = payload.title !== undefined ? String(payload.title).trim() : existing.title;
    const nextStatus = payload.status !== undefined ? String(payload.status) : existing.status;
    const nextPriority = payload.priority !== undefined ? Number(payload.priority) : existing.priority;

    if (nextTitle.length < 1 || nextTitle.length > 120) {
      throw new HttpError(422, 'Validation Error', 'title must be 1-120 characters');
    }
    if (!['todo', 'done'].includes(nextStatus)) {
      throw new HttpError(422, 'Validation Error', 'status must be "todo" or "done"');
    }
    if (!Number.isInteger(nextPriority) || nextPriority < 1 || nextPriority > 5) {
      throw new HttpError(422, 'Validation Error', 'priority must be an integer between 1 and 5');
    }

    const item = this.repo.updateTask(taskId, {
      title: nextTitle,
      status: nextStatus,
      priority: nextPriority,
    });
    return { item };
  }

  deleteTask(user, rawId) {
    const taskId = Number(rawId);
    if (!Number.isInteger(taskId) || taskId <= 0) {
      throw new HttpError(404, 'Not Found', 'Task not found');
    }
    const existing = this.repo.findTaskById(taskId);
    if (!existing) {
      throw new HttpError(404, 'Not Found', 'Task not found');
    }
    if (existing.ownerId !== user.id && user.role !== 'admin') {
      throw new HttpError(403, 'Forbidden', 'Not authorized to delete this task');
    }
    this.repo.deleteTask(taskId);
    return { deleted: true, id: taskId };
  }

  getAdminAudit(user) {
    if (user.role !== 'admin') {
      throw new HttpError(403, 'Forbidden', 'Admin role required');
    }
    const stats = this.repo.getAuditStats(Date.now());
    return { ...stats, engine: 'node-express' };
  }
}

// ============================================================================
// Layer 1: Express Middleware Pipeline & Route Controllers
// ============================================================================
function parseCookies(cookieHeader) {
  const result = {};
  if (!cookieHeader) return result;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) result[key] = decodeURIComponent(val);
  }
  return result;
}

function extractToken(req) {
  const auth = req.headers.authorization || '';
  if (auth.startsWith('Bearer ')) {
    return auth.slice(7).trim();
  }
  const cookies = parseCookies(req.headers.cookie);
  return cookies.sid || null;
}

function isAllowedOrigin(origin) {
  if (!origin) return false;
  return /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin);
}

async function bootstrap() {
  const repo = await createRepository();
  const service = new BackendService(repo);
  const app = express();

  app.disable('x-powered-by');
  app.use(express.json({ limit: '64kb' }));

  // Middleware 1: X-Response-Time & Security Headers
  app.use((req, res, next) => {
    const start = process.hrtime.bigint();
    res.setHeader('X-Backend-Engine', 'node-express');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');

    const origEnd = res.end.bind(res);
    res.end = (...args) => {
      if (!res.headersSent) {
        const elapsedMs = Number(process.hrtime.bigint() - start) / 1e6;
        res.setHeader('X-Response-Time', `${elapsedMs.toFixed(2)}ms`);
      }
      return origEnd(...args);
    };
    next();
  });

  // Middleware 2: Strict Localhost CORS (supports HttpOnly cookies + Bearer)
  app.use((req, res, next) => {
    const origin = req.headers.origin;
    res.setHeader('Vary', 'Origin');
    if (origin && isAllowedOrigin(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Access-Control-Allow-Credentials', 'true');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
      res.setHeader('Access-Control-Expose-Headers', 'X-Response-Time, X-Backend-Engine');
    }
    if (req.method === 'OPTIONS') {
      return res.status(204).end();
    }
    return next();
  });

  // Auth Guard Middleware (Express style)
  function requireAuth(req, _res, next) {
    const token = extractToken(req);
    const user = service.authenticateToken(token);
    if (!user) {
      return next(new HttpError(401, 'Unauthorized', 'Authentication required'));
    }
    req.authToken = token;
    req.user = user;
    return next();
  }

  // RBAC Guard Middleware Factory
  function requireRole(role) {
    return (req, _res, next) => {
      if (!req.user || req.user.role !== role) {
        return next(new HttpError(403, 'Forbidden', `${role} role required`));
      }
      return next();
    };
  }

  // --- Routes ---
  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      engine: 'node-express',
      runtime: `Node.js ${process.version}`,
      db: repo.engineName,
    });
  });

  app.post('/api/auth/register', (req, res, next) => {
    try {
      const result = service.register(req.body || {});
      res.status(201).json(result);
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/auth/login', (req, res, next) => {
    try {
      const result = service.login(req.body || {});
      res.cookie('sid', result.token, {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        maxAge: SESSION_TTL_MS,
      });
      res.json(result);
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/auth/logout', requireAuth, (req, res) => {
    const result = service.logout(req.authToken);
    res.clearCookie('sid', { httpOnly: true, sameSite: 'lax', path: '/' });
    res.json(result);
  });

  app.get('/api/auth/me', requireAuth, (req, res) => {
    res.json({ user: req.user });
  });

  app.get('/api/tasks', requireAuth, (req, res) => {
    res.json(service.listTasks(req.user, { status: req.query.status, q: req.query.q }));
  });

  app.post('/api/tasks', requireAuth, (req, res, next) => {
    try {
      const result = service.createTask(req.user, req.body || {});
      res.status(201).json(result);
    } catch (err) {
      next(err);
    }
  });

  app.patch('/api/tasks/:id', requireAuth, (req, res, next) => {
    try {
      const result = service.updateTask(req.user, req.params.id, req.body || {});
      res.json(result);
    } catch (err) {
      next(err);
    }
  });

  app.delete('/api/tasks/:id', requireAuth, (req, res, next) => {
    try {
      const result = service.deleteTask(req.user, req.params.id);
      res.json(result);
    } catch (err) {
      next(err);
    }
  });

  app.get('/api/admin/audit', requireAuth, requireRole('admin'), (req, res, next) => {
    try {
      res.json(service.getAdminAudit(req.user));
    } catch (err) {
      next(err);
    }
  });

  // Centralized Error Handler
  app.use((err, _req, res, _next) => {
    if (err instanceof HttpError) {
      return res.status(err.status).json({ error: err.error, detail: err.detail });
    }
    if (err && err.type === 'entity.parse.failed') {
      return res.status(400).json({ error: 'Bad Request', detail: 'Malformed JSON body' });
    }
    console.error('[error]', err);
    return res.status(500).json({ error: 'Internal Server Error', detail: 'Unexpected server error' });
  });

  app.listen(PORT, '127.0.0.1', () => {
    console.log(`[node-express] Listening on http://127.0.0.1:${PORT} (db=${repo.engineName})`);
  });
}

bootstrap();
