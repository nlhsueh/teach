#!/usr/bin/env node
/**
 * Lab 06 Zero-Dependency Reference API & SSE Server
 * Implements openapi.yaml for Campus Course Enrollment & Live Announcements API
 *
 * Usage:
 *   node server.mjs                  # Normal spec-compliant mode (port 3060)
 *   node server.mjs --clinic-bug     # Deliberately omits X-Client-Lab & Vary for Debugging Clinic
 *   PORT=3060 node server.mjs
 */

import http from 'node:http';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEMO_DIR = path.join(__dirname, 'demo');

const PORT = Number(process.env.PORT || 3060);
const CLINIC_BUG = process.argv.includes('--clinic-bug');

const INITIAL_COURSES = [
  { code: 'CS301', title: 'Web Programming', dept: 'IECS', slot: 'Tue-02-04', credits: 3, capacity: 60, enrolled: 57 },
  { code: 'CS302', title: 'Distributed Systems', dept: 'IECS', slot: 'Tue-02-04', credits: 3, capacity: 50, enrolled: 44 },
  { code: 'SE310', title: 'Software Architecture', dept: 'SE', slot: 'Wed-06-08', credits: 3, capacity: 45, enrolled: 41 },
  { code: 'AI320', title: 'Applied LLM Engineering', dept: 'AI', slot: 'Thu-02-04', credits: 3, capacity: 40, enrolled: 38 },
  { code: 'CS405', title: 'Cloud Native Security', dept: 'IECS', slot: 'Fri-02-04', credits: 3, capacity: 30, enrolled: 30 },
  { code: 'SE412', title: 'Software Quality Assurance', dept: 'SE', slot: 'Thu-06-08', credits: 3, capacity: 55, enrolled: 49 },
  { code: 'AI415', title: 'Computer Vision Systems', dept: 'AI', slot: 'Mon-06-08', credits: 3, capacity: 35, enrolled: 31 },
  { code: 'CS420', title: 'Database Internals', dept: 'IECS', slot: 'Wed-02-04', credits: 3, capacity: 50, enrolled: 46 },
];

const state = {
  courses: structuredClone(INITIAL_COURSES),
  enrollments: [
    {
      id: 'enr-1000',
      studentId: 'D1234567',
      courseCode: 'CS301',
      courseTitle: 'Web Programming',
      slot: 'Tue-02-04',
      createdAt: '2026-09-01T01:30:00.000Z',
    },
  ],
  nextEnrollmentSeq: 1001,
  idempotencyStore: new Map(),
  rateWindow: new Map(), // clientKey -> timestamps[]
  sseClients: new Set(),
  eventLog: [],
  nextEventId: 1,
};

const RATE_LIMIT_MAX = 12;
const RATE_LIMIT_WINDOW_MS = 30_000;

function withSeatsLeft(course) {
  return { ...course, seatsLeft: Math.max(0, course.capacity - course.enrolled) };
}

function computeEtag(payloadString) {
  const hash = crypto.createHash('sha256').update(payloadString).digest('base64url').slice(0, 16);
  return `"${hash}"`;
}

function buildCorsHeaders(req) {
  const origin = req.headers.origin;
  const headers = {};
  if (origin) {
    headers['Access-Control-Allow-Origin'] = origin;
    headers['Access-Control-Allow-Credentials'] = 'true';
    if (!CLINIC_BUG) {
      headers['Vary'] = 'Origin';
    }
  } else {
    headers['Access-Control-Allow-Origin'] = '*';
  }
  headers['Access-Control-Allow-Methods'] = 'GET, POST, DELETE, OPTIONS';
  headers['Access-Control-Allow-Headers'] = CLINIC_BUG
    ? 'Content-Type'
    : 'Content-Type, If-None-Match, Idempotency-Key, X-Client-Lab, X-Simulate-RateLimit, Last-Event-ID';
  headers['Access-Control-Expose-Headers'] =
    'ETag, Location, Retry-After, X-RateLimit-Limit, X-RateLimit-Remaining, X-Lab-Server';
  headers['Access-Control-Max-Age'] = '600';
  headers['X-Lab-Server'] = CLINIC_BUG ? 'node-u06-clinic-bug' : 'node-u06-ok';
  return headers;
}

function sendJson(req, res, statusCode, bodyObj, extraHeaders = {}) {
  const payload = JSON.stringify(bodyObj, null, 2);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    ...buildCorsHeaders(req),
    ...extraHeaders,
  });
  res.end(payload);
}

function sendProblem(req, res, statusCode, { type, title, detail, instance, errors }, extraHeaders = {}) {
  const payload = JSON.stringify(
    {
      type,
      title,
      status: statusCode,
      detail,
      instance: instance || req.url,
      ...(errors ? { errors } : {}),
    },
    null,
    2,
  );
  res.writeHead(statusCode, {
    'Content-Type': 'application/problem+json; charset=utf-8',
    ...buildCorsHeaders(req),
    ...extraHeaders,
  });
  res.end(payload);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 64 * 1024) {
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      if (!raw.trim()) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('Invalid JSON syntax'));
      }
    });
    req.on('error', reject);
  });
}

function checkRateLimit(req) {
  if (req.headers['x-simulate-ratelimit'] === '1') {
    return { allowed: false, remaining: 0, retryAfter: 15 };
  }
  const key = req.socket.remoteAddress || 'local';
  const now = Date.now();
  const timestamps = (state.rateWindow.get(key) || []).filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
  if (timestamps.length >= RATE_LIMIT_MAX) {
    const oldest = timestamps[0];
    const retryAfter = Math.max(1, Math.ceil((RATE_LIMIT_WINDOW_MS - (now - oldest)) / 1000));
    state.rateWindow.set(key, timestamps);
    return { allowed: false, remaining: 0, retryAfter };
  }
  timestamps.push(now);
  state.rateWindow.set(key, timestamps);
  return { allowed: true, remaining: RATE_LIMIT_MAX - timestamps.length, retryAfter: 0 };
}

function recordAndBroadcastEvent(eventName, dataObj) {
  const id = state.nextEventId++;
  const entry = {
    id,
    event: eventName,
    data: { ...dataObj, eventId: id, timestamp: new Date().toISOString() },
  };
  state.eventLog.push(entry);
  if (state.eventLog.length > 50) {
    state.eventLog.shift();
  }
  const frame = `id: ${entry.id}\nevent: ${entry.event}\ndata: ${JSON.stringify(entry.data)}\n\n`;
  for (const client of state.sseClients) {
    try {
      client.write(frame);
    } catch {
      state.sseClients.delete(client);
    }
  }
  return entry;
}

// Seed an initial announcement so Last-Event-ID replay is immediately observable
recordAndBroadcastEvent('announcement', {
  title: '選課系統公告',
  message: 'Lab 06 API 與 SSE 即時串流伺服器已啟動，歡迎連線觀測 ETag 與事件推送！',
});

// Periodic lightweight SSE heartbeat + occasional seat check
const heartbeatTimer = setInterval(() => {
  for (const client of state.sseClients) {
    try {
      client.write(`: keep-alive ${new Date().toISOString()}\n\n`);
    } catch {
      state.sseClients.delete(client);
    }
  }
}, 15_000);
heartbeatTimer.unref();

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.yaml': 'application/yaml; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
};

async function serveStaticDemo(req, res, pathname) {
  const safePath = pathname === '/' ? '/index.html' : pathname;
  const fullPath = safePath === '/openapi.yaml'
    ? path.join(__dirname, 'openapi.yaml')
    : path.join(DEMO_DIR, safePath);

  if (!fullPath.startsWith(DEMO_DIR) && fullPath !== path.join(__dirname, 'openapi.yaml')) {
    return sendProblem(req, res, 403, {
      type: 'https://api.fcu.edu.tw/problems/forbidden',
      title: 'Forbidden',
      detail: 'Path traversal is not permitted.',
    });
  }
  try {
    const content = await fs.readFile(fullPath);
    const ext = path.extname(fullPath);
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'Cache-Control': 'no-cache',
    });
    res.end(content);
  } catch {
    sendProblem(req, res, 404, {
      type: 'https://api.fcu.edu.tw/problems/not-found',
      title: 'Resource Not Found',
      detail: `No route or static asset matched ${pathname}.`,
    });
  }
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://localhost:${PORT}`);
  const { pathname, searchParams } = url;

  // 1. CORS Preflight OPTIONS
  if (req.method === 'OPTIONS') {
    res.writeHead(204, buildCorsHeaders(req));
    res.end();
    return;
  }

  // 2. Health check
  if (req.method === 'GET' && pathname === '/api/health') {
    return sendJson(req, res, 200, {
      status: 'ok',
      version: '1.0.0',
      clinicBug: CLINIC_BUG,
      time: new Date().toISOString(),
    });
  }

  // 3. GET /api/courses (Pagination + ETag / 304 Not Modified)
  if (req.method === 'GET' && pathname === '/api/courses') {
    const dept = (searchParams.get('dept') || 'ALL').toUpperCase();
    const mode = searchParams.get('mode') === 'offset' ? 'offset' : 'cursor';
    const limit = Math.min(10, Math.max(1, Number(searchParams.get('limit') || 4)));

    const filtered = (dept === 'ALL'
      ? state.courses
      : state.courses.filter((c) => c.dept === dept)
    ).map(withSeatsLeft);

    let items = [];
    let pageInfo = { limit, nextCursor: null, page: null, totalPages: null };

    if (mode === 'cursor') {
      const cursor = searchParams.get('cursor') || '';
      let startIdx = 0;
      if (cursor) {
        const idx = filtered.findIndex((c) => c.code === cursor);
        startIdx = idx >= 0 ? idx + 1 : 0;
      }
      items = filtered.slice(startIdx, startIdx + limit);
      const hasMore = startIdx + limit < filtered.length;
      pageInfo.nextCursor = hasMore && items.length > 0 ? items[items.length - 1].code : null;
    } else {
      const page = Math.max(1, Number(searchParams.get('page') || 1));
      const totalPages = Math.max(1, Math.ceil(filtered.length / limit));
      const startIdx = (page - 1) * limit;
      items = filtered.slice(startIdx, startIdx + limit);
      pageInfo.page = page;
      pageInfo.totalPages = totalPages;
    }

    const bodyObj = { mode, items, total: filtered.length, pageInfo };
    const serialized = JSON.stringify(bodyObj, null, 2);
    const etag = computeEtag(serialized);
    const cacheHeaders = {
      ETag: etag,
      'Cache-Control': 'public, max-age=5, must-revalidate',
    };

    const ifNoneMatch = (req.headers['if-none-match'] || '').trim();
    if (ifNoneMatch && ifNoneMatch === etag) {
      res.writeHead(304, { ...buildCorsHeaders(req), ...cacheHeaders });
      res.end();
      return;
    }

    res.writeHead(200, {
      'Content-Type': 'application/json; charset=utf-8',
      ...buildCorsHeaders(req),
      ...cacheHeaders,
    });
    res.end(serialized);
    return;
  }

  // 4. GET /api/enrollments
  if (req.method === 'GET' && pathname === '/api/enrollments') {
    const studentId = searchParams.get('studentId') || 'D1234567';
    const items = state.enrollments.filter((e) => e.studentId === studentId);
    return sendJson(req, res, 200, { studentId, items });
  }

  // 5. POST /api/enrollments (Idempotency-Key + RFC 9457 400/409/429 + SSE push)
  if (req.method === 'POST' && pathname === '/api/enrollments') {
    const rate = checkRateLimit(req);
    const rateHeaders = {
      'X-RateLimit-Limit': String(RATE_LIMIT_MAX),
      'X-RateLimit-Remaining': String(rate.remaining),
    };
    if (!rate.allowed) {
      return sendProblem(
        req,
        res,
        429,
        {
          type: 'https://api.fcu.edu.tw/problems/rate-limit-exceeded',
          title: 'Too Many Requests',
          detail: `Enrollment requests exceeded ${RATE_LIMIT_MAX} per 30s. Retry after ${rate.retryAfter}s.`,
        },
        { ...rateHeaders, 'Retry-After': String(rate.retryAfter) },
      );
    }

    let body;
    try {
      body = await readJsonBody(req);
    } catch (err) {
      return sendProblem(req, res, 400, {
        type: 'https://api.fcu.edu.tw/problems/invalid-json',
        title: 'Malformed JSON Body',
        detail: err.message,
      }, rateHeaders);
    }

    const studentId = String(body.studentId || '').trim();
    const courseCode = String(body.courseCode || '').trim().toUpperCase();
    const errors = [];
    if (!/^[A-Z]\d{7}$/.test(studentId)) {
      errors.push({ field: 'studentId', reason: 'Must match format [A-Z] + 7 digits (e.g., D1234567)' });
    }
    if (!courseCode) {
      errors.push({ field: 'courseCode', reason: 'courseCode is required' });
    }
    if (errors.length > 0) {
      return sendProblem(req, res, 400, {
        type: 'https://api.fcu.edu.tw/problems/validation-error',
        title: 'Request Validation Failed',
        detail: 'One or more fields did not conform to the OpenAPI schema.',
        errors,
      }, rateHeaders);
    }

    // Idempotency-Key check
    const idemKey = (req.headers['idempotency-key'] || '').trim();
    if (idemKey && state.idempotencyStore.has(idemKey)) {
      const cached = state.idempotencyStore.get(idemKey);
      return sendJson(req, res, 201, { ...cached, replayed: true }, {
        ...rateHeaders,
        Location: `/api/enrollments/${cached.id}`,
      });
    }

    const course = state.courses.find((c) => c.code === courseCode);
    if (!course) {
      return sendProblem(req, res, 404, {
        type: 'https://api.fcu.edu.tw/problems/course-not-found',
        title: 'Course Not Found',
        detail: `Course ${courseCode} does not exist in the current semester catalog.`,
      }, rateHeaders);
    }

    const existing = state.enrollments.find(
      (e) => e.studentId === studentId && e.courseCode === courseCode,
    );
    if (existing) {
      return sendProblem(req, res, 409, {
        type: 'https://api.fcu.edu.tw/problems/duplicate-enrollment',
        title: 'Duplicate Enrollment Conflict',
        detail: `Student ${studentId} is already enrolled in ${courseCode} (${existing.id}).`,
      }, rateHeaders);
    }

    const clash = state.enrollments.find(
      (e) => e.studentId === studentId && e.slot === course.slot,
    );
    if (clash) {
      return sendProblem(req, res, 409, {
        type: 'https://api.fcu.edu.tw/problems/schedule-conflict',
        title: 'Course Schedule Conflict',
        detail: `${courseCode} (${course.slot}) conflicts with enrolled course ${clash.courseCode} (${clash.slot}).`,
      }, rateHeaders);
    }

    if (course.enrolled >= course.capacity) {
      return sendProblem(req, res, 409, {
        type: 'https://api.fcu.edu.tw/problems/capacity-full',
        title: 'Course Capacity Reached',
        detail: `${courseCode} (${course.title}) has 0 remaining seats (${course.enrolled}/${course.capacity}).`,
      }, rateHeaders);
    }

    course.enrolled += 1;
    const record = {
      id: `enr-${state.nextEnrollmentSeq++}`,
      studentId,
      courseCode: course.code,
      courseTitle: course.title,
      slot: course.slot,
      createdAt: new Date().toISOString(),
      replayed: false,
    };
    state.enrollments.push(record);
    if (idemKey) {
      state.idempotencyStore.set(idemKey, record);
    }

    recordAndBroadcastEvent('seat-update', {
      action: 'enrolled',
      courseCode: course.code,
      courseTitle: course.title,
      enrolled: course.enrolled,
      capacity: course.capacity,
      seatsLeft: course.capacity - course.enrolled,
    });

    return sendJson(req, res, 201, record, {
      ...rateHeaders,
      Location: `/api/enrollments/${record.id}`,
    });
  }

  // 6. DELETE /api/enrollments/:id
  if (req.method === 'DELETE' && pathname.startsWith('/api/enrollments/')) {
    const id = decodeURIComponent(pathname.slice('/api/enrollments/'.length));
    const idx = state.enrollments.findIndex((e) => e.id === id);
    if (idx === -1) {
      return sendProblem(req, res, 404, {
        type: 'https://api.fcu.edu.tw/problems/enrollment-not-found',
        title: 'Enrollment Not Found',
        detail: `Enrollment ${id} was not found or has already been dropped.`,
      });
    }
    const [removed] = state.enrollments.splice(idx, 1);
    const course = state.courses.find((c) => c.code === removed.courseCode);
    if (course && course.enrolled > 0) {
      course.enrolled -= 1;
      recordAndBroadcastEvent('seat-update', {
        action: 'dropped',
        courseCode: course.code,
        courseTitle: course.title,
        enrolled: course.enrolled,
        capacity: course.capacity,
        seatsLeft: course.capacity - course.enrolled,
      });
    }
    res.writeHead(204, buildCorsHeaders(req));
    res.end();
    return;
  }

  // 7. GET /api/events (Server-Sent Events with Last-Event-ID replay)
  if (req.method === 'GET' && pathname === '/api/events') {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      ...buildCorsHeaders(req),
    });
    res.write('retry: 3000\n\n');

    const lastIdRaw = req.headers['last-event-id'] || searchParams.get('lastEventId') || '0';
    const lastId = Number(lastIdRaw) || 0;
    const missed = state.eventLog.filter((evt) => evt.id > lastId);
    for (const evt of missed) {
      res.write(`id: ${evt.id}\nevent: ${evt.event}\ndata: ${JSON.stringify(evt.data)}\n\n`);
    }

    state.sseClients.add(res);
    req.on('close', () => {
      state.sseClients.delete(res);
    });
    return;
  }

  // 8. POST /api/announcements (Broadcast live SSE announcement)
  if (req.method === 'POST' && pathname === '/api/announcements') {
    let body;
    try {
      body = await readJsonBody(req);
    } catch (err) {
      return sendProblem(req, res, 400, {
        type: 'https://api.fcu.edu.tw/problems/invalid-json',
        title: 'Malformed JSON Body',
        detail: err.message,
      });
    }
    const title = String(body.title || '即時教學公告').trim().slice(0, 80);
    const message = String(body.message || '').trim().slice(0, 240);
    if (!message) {
      return sendProblem(req, res, 400, {
        type: 'https://api.fcu.edu.tw/problems/validation-error',
        title: 'Announcement Message Required',
        detail: 'Field "message" must be a non-empty string.',
        errors: [{ field: 'message', reason: 'Required non-empty string' }],
      });
    }
    const entry = recordAndBroadcastEvent('announcement', { title, message });
    return sendJson(req, res, 201, {
      eventId: entry.id,
      title,
      message,
      publishedAt: entry.data.timestamp,
    });
  }

  // 9. Fallback: serve static Lab 06 Demo UI or openapi.yaml
  if (req.method === 'GET') {
    return serveStaticDemo(req, res, pathname);
  }

  sendProblem(req, res, 405, {
    type: 'https://api.fcu.edu.tw/problems/method-not-allowed',
    title: 'Method Not Allowed',
    detail: `HTTP method ${req.method} is not allowed on ${pathname}.`,
  });
});

server.listen(PORT, () => {
  const modeLabel = CLINIC_BUG ? 'CLINIC-BUG MODE (broken CORS/Vary)' : 'SPEC-COMPLIANT MODE';
  console.log(`[Lab 06 API] Running in ${modeLabel}`);
  console.log(`[Lab 06 API] Dashboard : http://localhost:${PORT}/`);
  console.log(`[Lab 06 API] OpenAPI   : http://localhost:${PORT}/openapi.yaml`);
  console.log(`[Lab 06 API] Courses   : http://localhost:${PORT}/api/courses`);
  console.log(`[Lab 06 API] SSE Feed  : http://localhost:${PORT}/api/events`);
});
