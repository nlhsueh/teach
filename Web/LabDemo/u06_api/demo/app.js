/**
 * Lab 06 Interactive Dashboard — API Contract, ETag Cache, CORS & SSE
 * Automatically connects to http://localhost:3060 when server.mjs is running,
 * and seamlessly falls back to a spec-faithful In-Browser Simulator Mode
 * when opened offline or on GitHub Pages.
 */

const LIVE_BASE_URL = 'http://localhost:3060';

const SEED_COURSES = [
  { code: 'CS301', title: 'Web Programming', dept: 'IECS', slot: 'Tue-02-04', credits: 3, capacity: 60, enrolled: 57 },
  { code: 'CS302', title: 'Distributed Systems', dept: 'IECS', slot: 'Tue-02-04', credits: 3, capacity: 50, enrolled: 44 },
  { code: 'SE310', title: 'Software Architecture', dept: 'SE', slot: 'Wed-06-08', credits: 3, capacity: 45, enrolled: 41 },
  { code: 'AI320', title: 'Applied LLM Engineering', dept: 'AI', slot: 'Thu-02-04', credits: 3, capacity: 40, enrolled: 38 },
  { code: 'CS405', title: 'Cloud Native Security', dept: 'IECS', slot: 'Fri-02-04', credits: 3, capacity: 30, enrolled: 30 },
  { code: 'SE412', title: 'Software Quality Assurance', dept: 'SE', slot: 'Thu-06-08', credits: 3, capacity: 55, enrolled: 49 },
  { code: 'AI415', title: 'Computer Vision Systems', dept: 'AI', slot: 'Mon-06-08', credits: 3, capacity: 35, enrolled: 31 },
  { code: 'CS420', title: 'Database Internals', dept: 'IECS', slot: 'Wed-02-04', credits: 3, capacity: 50, enrolled: 46 },
];

const appState = {
  mode: 'simulator', // 'live' | 'simulator'
  dept: 'ALL',
  pageMode: 'cursor',
  limit: 4,
  cursor: '',
  page: 1,
  nextCursor: null,
  totalPages: 1,
  lastEtag: '',
  cachedCatalogBody: null,
  cache304Hits: 0,
  lastEventId: 0,
  sseConnected: false,
  eventSource: null,
  simTimerId: null,
  sseItems: [],
  sseWireLines: [],
};

/* ---------- In-Browser Spec-Faithful Simulator ---------- */
const simDb = {
  courses: structuredClone(SEED_COURSES),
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
  nextEnrSeq: 1001,
  idempotencyMap: new Map(),
  nextEventId: 1,
  eventLog: [],
};

function simpleHashEtag(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `"sim-${(h >>> 0).toString(16).padStart(8, '0')}"`;
}

function simPushEvent(eventName, payload) {
  const id = simDb.nextEventId++;
  const record = {
    id,
    event: eventName,
    data: { ...payload, eventId: id, timestamp: new Date().toISOString() },
  };
  simDb.eventLog.push(record);
  if (simDb.eventLog.length > 40) simDb.eventLog.shift();
  if (appState.mode === 'simulator' && appState.sseConnected) {
    handleIncomingSseEvent(record.id, record.event, record.data);
  }
  return record;
}

simPushEvent('announcement', {
  title: '模擬器就緒公告',
  message: '目前使用瀏覽器內建 OpenAPI 3.1 模擬器；啟動 node server.mjs 可即時切換至真實 Node 伺服器！',
});

function simRequest(method, pathWithQuery, { headers = {}, body = null } = {}) {
  const url = new URL(pathWithQuery, LIVE_BASE_URL);
  const { pathname, searchParams } = url;

  if (method === 'GET' && pathname === '/api/courses') {
    const dept = (searchParams.get('dept') || 'ALL').toUpperCase();
    const mode = searchParams.get('mode') === 'offset' ? 'offset' : 'cursor';
    const limit = Math.min(10, Math.max(1, Number(searchParams.get('limit') || 4)));
    const filtered = (dept === 'ALL'
      ? simDb.courses
      : simDb.courses.filter((c) => c.dept === dept)
    ).map((c) => ({ ...c, seatsLeft: Math.max(0, c.capacity - c.enrolled) }));

    let items = [];
    const pageInfo = { limit, nextCursor: null, page: null, totalPages: null };
    if (mode === 'cursor') {
      const cursor = searchParams.get('cursor') || '';
      const idx = cursor ? filtered.findIndex((c) => c.code === cursor) : -1;
      const start = idx >= 0 ? idx + 1 : 0;
      items = filtered.slice(start, start + limit);
      pageInfo.nextCursor = start + limit < filtered.length && items.length > 0
        ? items[items.length - 1].code
        : null;
    } else {
      const page = Math.max(1, Number(searchParams.get('page') || 1));
      const totalPages = Math.max(1, Math.ceil(filtered.length / limit));
      const start = (page - 1) * limit;
      items = filtered.slice(start, start + limit);
      pageInfo.page = page;
      pageInfo.totalPages = totalPages;
    }

    const data = { mode, items, total: filtered.length, pageInfo };
    const etag = simpleHashEtag(JSON.stringify(data));
    const resHeaders = {
      'content-type': 'application/json; charset=utf-8',
      etag,
      'cache-control': 'public, max-age=5, must-revalidate',
      vary: 'Origin',
    };

    if (headers['If-None-Match'] && headers['If-None-Match'] === etag) {
      return { status: 304, statusText: 'Not Modified', headers: resHeaders, data: null };
    }
    return { status: 200, statusText: 'OK', headers: resHeaders, data };
  }

  if (method === 'GET' && pathname === '/api/enrollments') {
    const studentId = searchParams.get('studentId') || 'D1234567';
    return {
      status: 200,
      statusText: 'OK',
      headers: { 'content-type': 'application/json; charset=utf-8' },
      data: { studentId, items: simDb.enrollments.filter((e) => e.studentId === studentId) },
    };
  }

  if (method === 'POST' && pathname === '/api/enrollments') {
    if (headers['X-Simulate-RateLimit'] === '1') {
      return {
        status: 429,
        statusText: 'Too Many Requests',
        headers: {
          'content-type': 'application/problem+json; charset=utf-8',
          'retry-after': '15',
          'x-ratelimit-remaining': '0',
        },
        data: {
          type: 'https://api.fcu.edu.tw/problems/rate-limit-exceeded',
          title: 'Too Many Requests',
          status: 429,
          detail: 'Enrollment requests exceeded 12 per 30s. Retry after 15s.',
          instance: pathname,
        },
      };
    }

    const studentId = String(body?.studentId || '').trim();
    const courseCode = String(body?.courseCode || '').trim().toUpperCase();
    if (!/^[A-Z]\d{7}$/.test(studentId)) {
      return {
        status: 400,
        statusText: 'Bad Request',
        headers: { 'content-type': 'application/problem+json; charset=utf-8' },
        data: {
          type: 'https://api.fcu.edu.tw/problems/validation-error',
          title: 'Request Validation Failed',
          status: 400,
          detail: 'One or more fields did not conform to the OpenAPI schema.',
          instance: pathname,
          errors: [{ field: 'studentId', reason: 'Must match [A-Z] + 7 digits (e.g., D1234567)' }],
        },
      };
    }

    const idemKey = (headers['Idempotency-Key'] || '').trim();
    if (idemKey && simDb.idempotencyMap.has(idemKey)) {
      const cached = simDb.idempotencyMap.get(idemKey);
      return {
        status: 201,
        statusText: 'Created',
        headers: {
          'content-type': 'application/json; charset=utf-8',
          location: `/api/enrollments/${cached.id}`,
        },
        data: { ...cached, replayed: true },
      };
    }

    const course = simDb.courses.find((c) => c.code === courseCode);
    if (!course) {
      return {
        status: 404,
        statusText: 'Not Found',
        headers: { 'content-type': 'application/problem+json; charset=utf-8' },
        data: {
          type: 'https://api.fcu.edu.tw/problems/course-not-found',
          title: 'Course Not Found',
          status: 404,
          detail: `Course ${courseCode} does not exist in the current semester catalog.`,
          instance: pathname,
        },
      };
    }

    const dup = simDb.enrollments.find((e) => e.studentId === studentId && e.courseCode === courseCode);
    if (dup) {
      return {
        status: 409,
        statusText: 'Conflict',
        headers: { 'content-type': 'application/problem+json; charset=utf-8' },
        data: {
          type: 'https://api.fcu.edu.tw/problems/duplicate-enrollment',
          title: 'Duplicate Enrollment Conflict',
          status: 409,
          detail: `Student ${studentId} is already enrolled in ${courseCode} (${dup.id}).`,
          instance: pathname,
        },
      };
    }

    const clash = simDb.enrollments.find((e) => e.studentId === studentId && e.slot === course.slot);
    if (clash) {
      return {
        status: 409,
        statusText: 'Conflict',
        headers: { 'content-type': 'application/problem+json; charset=utf-8' },
        data: {
          type: 'https://api.fcu.edu.tw/problems/schedule-conflict',
          title: 'Course Schedule Conflict',
          status: 409,
          detail: `${courseCode} (${course.slot}) conflicts with enrolled course ${clash.courseCode} (${clash.slot}).`,
          instance: pathname,
        },
      };
    }

    if (course.enrolled >= course.capacity) {
      return {
        status: 409,
        statusText: 'Conflict',
        headers: { 'content-type': 'application/problem+json; charset=utf-8' },
        data: {
          type: 'https://api.fcu.edu.tw/problems/capacity-full',
          title: 'Course Capacity Reached',
          status: 409,
          detail: `${courseCode} (${course.title}) has 0 remaining seats (${course.enrolled}/${course.capacity}).`,
          instance: pathname,
        },
      };
    }

    course.enrolled += 1;
    const record = {
      id: `enr-${simDb.nextEnrSeq++}`,
      studentId,
      courseCode: course.code,
      courseTitle: course.title,
      slot: course.slot,
      createdAt: new Date().toISOString(),
      replayed: false,
    };
    simDb.enrollments.push(record);
    if (idemKey) simDb.idempotencyMap.set(idemKey, record);

    simPushEvent('seat-update', {
      action: 'enrolled',
      courseCode: course.code,
      courseTitle: course.title,
      enrolled: course.enrolled,
      capacity: course.capacity,
      seatsLeft: course.capacity - course.enrolled,
    });

    return {
      status: 201,
      statusText: 'Created',
      headers: {
        'content-type': 'application/json; charset=utf-8',
        location: `/api/enrollments/${record.id}`,
      },
      data: record,
    };
  }

  if (method === 'DELETE' && pathname.startsWith('/api/enrollments/')) {
    const id = decodeURIComponent(pathname.slice('/api/enrollments/'.length));
    const idx = simDb.enrollments.findIndex((e) => e.id === id);
    if (idx === -1) {
      return {
        status: 404,
        statusText: 'Not Found',
        headers: { 'content-type': 'application/problem+json; charset=utf-8' },
        data: {
          type: 'https://api.fcu.edu.tw/problems/enrollment-not-found',
          title: 'Enrollment Not Found',
          status: 404,
          detail: `Enrollment ${id} was not found.`,
          instance: pathname,
        },
      };
    }
    const [removed] = simDb.enrollments.splice(idx, 1);
    const course = simDb.courses.find((c) => c.code === removed.courseCode);
    if (course && course.enrolled > 0) {
      course.enrolled -= 1;
      simPushEvent('seat-update', {
        action: 'dropped',
        courseCode: course.code,
        courseTitle: course.title,
        enrolled: course.enrolled,
        capacity: course.capacity,
        seatsLeft: course.capacity - course.enrolled,
      });
    }
    return { status: 204, statusText: 'No Content', headers: {}, data: null };
  }

  if (method === 'POST' && pathname === '/api/announcements') {
    const msg = String(body?.message || '').trim();
    const entry = simPushEvent('announcement', {
      title: '即時教學公告',
      message: msg,
    });
    return {
      status: 201,
      statusText: 'Created',
      headers: { 'content-type': 'application/json; charset=utf-8' },
      data: { eventId: entry.id, title: '即時教學公告', message: msg, publishedAt: entry.data.timestamp },
    };
  }

  return { status: 404, statusText: 'Not Found', headers: {}, data: { title: 'Not Found' } };
}

/* ---------- Unified API Transport Layer ---------- */
async function apiRequest(method, pathWithQuery, { headers = {}, body = null } = {}) {
  if (appState.mode === 'simulator') {
    return simRequest(method, pathWithQuery, { headers, body });
  }

  const fetchOpts = {
    method,
    headers: { ...headers },
    signal: AbortSignal.timeout(4000),
  };
  if (body !== null) {
    fetchOpts.headers['Content-Type'] = 'application/json';
    fetchOpts.body = JSON.stringify(body);
  }
  const res = await fetch(`${LIVE_BASE_URL}${pathWithQuery}`, fetchOpts);
  const resHeaders = {};
  for (const [k, v] of res.headers.entries()) {
    resHeaders[k] = v;
  }
  let data = null;
  if (res.status !== 204 && res.status !== 304) {
    const text = await res.text();
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = { raw: text };
    }
  }
  return { status: res.status, statusText: res.statusText, headers: resHeaders, data };
}

/* ---------- DOM References ---------- */
const els = {
  modeBadge: document.getElementById('mode-badge'),
  btnProbe: document.getElementById('btn-probe-server'),
  btnToggleMode: document.getElementById('btn-toggle-mode'),
  statusBanner: document.getElementById('status-banner'),
  metricStatus: document.getElementById('metric-status'),
  metricStatusNote: document.getElementById('metric-status-note'),
  metricEtag: document.getElementById('metric-etag'),
  metricCacheHits: document.getElementById('metric-cache-hits'),
  metricSseState: document.getElementById('metric-sse-state'),
  metricLastEvent: document.getElementById('metric-last-event'),
  metricEnrolled: document.getElementById('metric-enrolled'),
  catalogForm: document.getElementById('catalog-form'),
  filterDept: document.getElementById('filter-dept'),
  filterMode: document.getElementById('filter-mode'),
  filterLimit: document.getElementById('filter-limit'),
  btnRevalidate: document.getElementById('btn-revalidate'),
  catalogCount: document.getElementById('catalog-count'),
  courseTbody: document.getElementById('course-tbody'),
  pagerInfo: document.getElementById('pager-info'),
  btnFirstPage: document.getElementById('btn-first-page'),
  btnNextPage: document.getElementById('btn-next-page'),
  enrollForm: document.getElementById('enroll-form'),
  inputStudentId: document.getElementById('input-student-id'),
  selectCourseCode: document.getElementById('select-course-code'),
  inputIdemKey: document.getElementById('input-idem-key'),
  btnGenIdem: document.getElementById('btn-gen-idem'),
  btnTest429: document.getElementById('btn-test-429'),
  enrollmentList: document.getElementById('enrollment-list'),
  responseInspector: document.getElementById('response-inspector'),
  btnCorsSimple: document.getElementById('btn-cors-simple'),
  btnCorsPreflight: document.getElementById('btn-cors-preflight'),
  btnCorsPitfall: document.getElementById('btn-cors-pitfall'),
  corsLog: document.getElementById('cors-log'),
  btnSseConnect: document.getElementById('btn-sse-connect'),
  btnSseDisconnect: document.getElementById('btn-sse-disconnect'),
  btnSseReconnect: document.getElementById('btn-sse-reconnect'),
  announceForm: document.getElementById('announce-form'),
  inputAnnounce: document.getElementById('input-announce'),
  sseFeed: document.getElementById('sse-feed'),
  sseWire: document.getElementById('sse-wire'),
};

function setBanner(message, tone = 'info') {
  els.statusBanner.textContent = message;
  els.statusBanner.dataset.tone = tone;
}

function setCodeBlock(preEl, text) {
  const code = document.createElement('code');
  code.textContent = text;
  preEl.replaceChildren(code);
}

function updateModeUi() {
  els.modeBadge.dataset.mode = appState.mode;
  if (appState.mode === 'live') {
    els.modeBadge.textContent = '🟢 Live Node Server (:3060)';
    els.btnToggleMode.textContent = '🧪 改用瀏覽器模擬器';
  } else {
    els.modeBadge.textContent = '🧪 瀏覽器互動模擬器';
    els.btnToggleMode.textContent = '🟢 嘗試切回本機伺服器';
  }
}

function recordHttpInspection(method, path, result) {
  els.metricStatus.textContent = `${result.status} ${result.statusText}`;
  els.metricStatusNote.textContent = `${method} ${path}`;
  const summary = {
    mode: appState.mode,
    request: `${method} ${path}`,
    status: `${result.status} ${result.statusText}`,
    headers: result.headers,
    body: result.status === 304
      ? '(Empty Body — 瀏覽器直接使用本地快取，節省頻寬)'
      : result.data,
  };
  setCodeBlock(els.responseInspector, JSON.stringify(summary, null, 2));
}

function renderCourses(pageData) {
  els.catalogCount.textContent = `共 ${pageData.total} 門課`;
  const rows = pageData.items.map((course) => {
    const tr = document.createElement('tr');

    const tdCode = document.createElement('td');
    const codeEl = document.createElement('code');
    codeEl.textContent = course.code;
    tdCode.append(codeEl);

    const tdTitle = document.createElement('td');
    tdTitle.textContent = `${course.title} (${course.dept})`;

    const tdSlot = document.createElement('td');
    tdSlot.textContent = course.slot;

    const tdSeats = document.createElement('td');
    const tag = document.createElement('span');
    tag.className = 'seat-tag';
    tag.dataset.full = String(course.seatsLeft === 0);
    tag.textContent = `${course.enrolled}/${course.capacity} (餘 ${course.seatsLeft})`;
    tdSeats.append(tag);

    const tdAction = document.createElement('td');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn btn-secondary btn-sm';
    btn.dataset.enrollCode = course.code;
    btn.textContent = '加選';
    tdAction.append(btn);

    tr.append(tdCode, tdTitle, tdSlot, tdSeats, tdAction);
    return tr;
  });

  if (rows.length === 0) {
    const tr = document.createElement('tr');
    const td = document.createElement('td');
    td.colSpan = 5;
    td.textContent = '查無符合條件的課程。';
    tr.append(td);
    els.courseTbody.replaceChildren(tr);
  } else {
    els.courseTbody.replaceChildren(...rows);
  }

  if (pageData.mode === 'cursor') {
    appState.nextCursor = pageData.pageInfo.nextCursor;
    els.pagerInfo.textContent = appState.nextCursor
      ? `Cursor 模式 · 本頁 ${pageData.items.length} 筆 · nextCursor="${appState.nextCursor}"`
      : `Cursor 模式 · 已達最後一頁（本頁 ${pageData.items.length} 筆）`;
    els.btnNextPage.disabled = !appState.nextCursor;
  } else {
    appState.totalPages = pageData.pageInfo.totalPages || 1;
    els.pagerInfo.textContent = `Offset 模式 · 第 ${pageData.pageInfo.page} / ${appState.totalPages} 頁`;
    els.btnNextPage.disabled = pageData.pageInfo.page >= appState.totalPages;
  }
}

function renderEnrollments(items) {
  els.metricEnrolled.textContent = String(items.length);
  if (items.length === 0) {
    const li = document.createElement('li');
    li.className = 'enrollment-item';
    li.textContent = '目前尚未加選任何課程。';
    els.enrollmentList.replaceChildren(li);
    return;
  }
  const nodes = items.map((enr) => {
    const li = document.createElement('li');
    li.className = 'enrollment-item';

    const info = document.createElement('span');
    info.textContent = `${enr.courseCode} ${enr.courseTitle || ''} · 時段 ${enr.slot} · ID: ${enr.id}`;

    const dropBtn = document.createElement('button');
    dropBtn.type = 'button';
    dropBtn.className = 'btn btn-danger btn-sm';
    dropBtn.dataset.dropId = enr.id;
    dropBtn.textContent = 'DELETE 退選';

    li.append(info, dropBtn);
    return li;
  });
  els.enrollmentList.replaceChildren(...nodes);
}

async function loadCourses({ useIfNoneMatch = false } = {}) {
  const params = new URLSearchParams({
    dept: appState.dept,
    mode: appState.pageMode,
    limit: String(appState.limit),
  });
  if (appState.pageMode === 'cursor' && appState.cursor) {
    params.set('cursor', appState.cursor);
  } else if (appState.pageMode === 'offset') {
    params.set('page', String(appState.page));
  }
  const path = `/api/courses?${params.toString()}`;
  const reqHeaders = {};
  if (useIfNoneMatch && appState.lastEtag) {
    reqHeaders['If-None-Match'] = appState.lastEtag;
  }

  try {
    const res = await apiRequest('GET', path, { headers: reqHeaders });
    recordHttpInspection('GET', path, res);
    if (res.headers.etag) {
      appState.lastEtag = res.headers.etag;
      els.metricEtag.textContent = res.headers.etag;
    }
    if (res.status === 304) {
      appState.cache304Hits += 1;
      els.metricCacheHits.textContent = `304 快取命中：${appState.cache304Hits} 次`;
      setBanner(`⚡ 304 Not Modified！ETag ${appState.lastEtag} 吻合，未重傳 JSON 本文。`, 'info');
      return;
    }
    if (res.status === 200 && res.data) {
      appState.cachedCatalogBody = res.data;
      renderCourses(res.data);
      setBanner(`✅ 200 OK：取得 ${res.data.items.length} 筆課程，最新 ETag = ${appState.lastEtag || 'N/A'}。`);
    }
  } catch (err) {
    setBanner(`❌ 載入課程失敗：${err.message}（若是 CORS 預檢遭拒請檢查 DevTools Network）`, 'error');
  }
}

async function loadEnrollments() {
  const studentId = els.inputStudentId.value.trim() || 'D1234567';
  const params = new URLSearchParams({ studentId });
  try {
    const res = await apiRequest('GET', `/api/enrollments?${params.toString()}`);
    if (res.status === 200 && res.data) {
      renderEnrollments(res.data.items);
    }
  } catch (err) {
    setBanner(`❌ 讀取選課清單失敗：${err.message}`, 'error');
  }
}

async function submitEnrollment(courseCode, { simulateRateLimit = false } = {}) {
  const studentId = els.inputStudentId.value.trim();
  const idemKey = els.inputIdemKey.value.trim();
  const headers = { 'X-Client-Lab': 'u06-dashboard' };
  if (idemKey) headers['Idempotency-Key'] = idemKey;
  if (simulateRateLimit) headers['X-Simulate-RateLimit'] = '1';

  try {
    const res = await apiRequest('POST', '/api/enrollments', {
      headers,
      body: { studentId, courseCode },
    });
    recordHttpInspection('POST', '/api/enrollments', res);

    if (res.status === 201) {
      const replayNote = res.data?.replayed ? '（Idempotency-Key 命中，未重複扣名額！）' : '';
      setBanner(`✅ 201 Created：成功加選 ${courseCode}${replayNote}`);
      await Promise.all([loadCourses(), loadEnrollments()]);
    } else if (res.status === 409) {
      setBanner(`⚠️ 409 Conflict (RFC 9457)：${res.data?.title} — ${res.data?.detail}`, 'warn');
    } else if (res.status === 429) {
      setBanner(`⏱️ 429 Too Many Requests：請於 ${res.headers['retry-after'] || 15} 秒後重試。`, 'warn');
    } else {
      setBanner(`❌ HTTP ${res.status}：${res.data?.title || res.statusText}`, 'error');
    }
  } catch (err) {
    setBanner(`❌ POST 請求遭到阻擋（可能為 CORS Preflight 失敗）：${err.message}`, 'error');
  }
}

async function dropEnrollment(enrollmentId) {
  try {
    const path = `/api/enrollments/${encodeURIComponent(enrollmentId)}`;
    const res = await apiRequest('DELETE', path);
    recordHttpInspection('DELETE', path, res);
    if (res.status === 204) {
      setBanner(`🗑️ 204 No Content：已退選 ${enrollmentId}，課程 ETag 已自動更新。`);
      await Promise.all([loadCourses(), loadEnrollments()]);
    } else {
      setBanner(`⚠️ HTTP ${res.status}：${res.data?.detail || res.statusText}`, 'warn');
    }
  } catch (err) {
    setBanner(`❌ 退選失敗：${err.message}`, 'error');
  }
}

/* ---------- CORS Preflight Inspector ---------- */
function showCorsTrace(scenario) {
  if (scenario === 'simple') {
    setCodeBlock(
      els.corsLog,
      [
        '=== 情境 1：Simple Request (無 Preflight OPTIONS) ===',
        'GET /api/courses HTTP/1.1',
        `Origin: ${location.origin}`,
        '',
        '<<< HTTP/1.1 200 OK',
        `Access-Control-Allow-Origin: ${location.origin}`,
        'Vary: Origin',
        'Access-Control-Expose-Headers: ETag, Location, Retry-After',
        '',
        '結論：GET + 無自訂標頭屬於 Simple Request，直接送出主請求。',
      ].join('\n'),
    );
    loadCourses();
    return;
  }

  if (scenario === 'preflight') {
    setCodeBlock(
      els.corsLog,
      [
        '=== 情境 2：Preflight OPTIONS (JSON + X-Client-Lab) ===',
        '1) 瀏覽器自動先發預檢請求：',
        'OPTIONS /api/enrollments HTTP/1.1',
        `Origin: ${location.origin}`,
        'Access-Control-Request-Method: POST',
        'Access-Control-Request-Headers: content-type, x-client-lab',
        '',
        '2) 伺服器核准後回應 204：',
        'Access-Control-Allow-Methods: GET, POST, DELETE, OPTIONS',
        'Access-Control-Allow-Headers: Content-Type, Idempotency-Key, X-Client-Lab',
        'Access-Control-Max-Age: 600',
        '',
        '3) 通過後瀏覽器才送出真正的 POST /api/enrollments！',
      ].join('\n'),
    );
    return;
  }

  setCodeBlock(
    els.corsLog,
    [
      '=== 情境 3：經典地雷 (credentials: include + ACAO: *) ===',
      "fetch('http://localhost:3060/api/courses', { credentials: 'include' })",
      '',
      '❌ 錯誤伺服器標頭：',
      'Access-Control-Allow-Origin: *',
      'Access-Control-Allow-Credentials: true',
      '',
      '🚨 瀏覽器直接阻擋並報錯：',
      'The value of Access-Control-Allow-Origin header must not be',
      "the wildcard '*' when the request's credentials mode is 'include'.",
      '',
      '✅ 正確修正：後端白名單驗證 Origin 後回傳精確來源 + Vary: Origin。',
    ].join('\n'),
  );
  setBanner('🚨 已呈現 Credentials + Wildcard (*) 失敗解析：必須由後端白名單回傳精確 Origin！', 'warn');
}

/* ---------- SSE EventSource + Simulator Stream ---------- */
function renderSseFeed() {
  if (appState.sseItems.length === 0) {
    const li = document.createElement('li');
    li.className = 'sse-item';
    li.textContent = '尚無 SSE 事件，請點擊「連線 SSE」開始接收推播。';
    els.sseFeed.replaceChildren(li);
    return;
  }
  const nodes = appState.sseItems.map((item) => {
    const li = document.createElement('li');
    li.className = 'sse-item';
    li.dataset.type = item.event;

    const meta = document.createElement('div');
    meta.className = 'sse-meta';
    const left = document.createElement('strong');
    left.textContent = `#${item.id} · ${item.event}`;
    const right = document.createElement('span');
    right.textContent = item.time;
    meta.append(left, right);

    const body = document.createElement('div');
    body.textContent = item.summary;

    li.append(meta, body);
    return li;
  });
  els.sseFeed.replaceChildren(...nodes);
}

function handleIncomingSseEvent(id, eventName, data) {
  const numId = Number(id) || appState.lastEventId + 1;
  appState.lastEventId = Math.max(appState.lastEventId, numId);
  els.metricLastEvent.textContent = `Last-Event-ID：${appState.lastEventId}`;

  const summary = eventName === 'seat-update'
    ? `[名額異動] ${data.courseCode} ${data.action === 'enrolled' ? '加選 +1' : '退選 -1'} ➔ 剩餘 ${data.seatsLeft} 名額`
    : `[${data.title || '公告'}] ${data.message}`;

  const time = new Date(data.timestamp || Date.now()).toLocaleTimeString('zh-Hant', { hour12: false });
  appState.sseItems = [{ id: numId, event: eventName, summary, time }, ...appState.sseItems].slice(0, 12);
  renderSseFeed();

  const wireFrame = `id: ${numId}\nevent: ${eventName}\ndata: ${JSON.stringify(data)}`;
  appState.sseWireLines = [wireFrame, ...appState.sseWireLines].slice(0, 5);
  setCodeBlock(els.sseWire, appState.sseWireLines.join('\n\n'));
}

function disconnectSse() {
  if (appState.eventSource) {
    appState.eventSource.close();
    appState.eventSource = null;
  }
  if (appState.simTimerId) {
    clearInterval(appState.simTimerId);
    appState.simTimerId = null;
  }
  appState.sseConnected = false;
  els.metricSseState.textContent = '已中斷';
  els.btnSseConnect.disabled = false;
  els.btnSseDisconnect.disabled = true;
}

function connectSse({ replayFromLastId = false } = {}) {
  disconnectSse();
  appState.sseConnected = true;
  els.btnSseConnect.disabled = true;
  els.btnSseDisconnect.disabled = false;

  if (appState.mode === 'live') {
    const qs = replayFromLastId && appState.lastEventId > 0
      ? `?lastEventId=${appState.lastEventId}`
      : '';
    const es = new EventSource(`${LIVE_BASE_URL}/api/events${qs}`);
    appState.eventSource = es;
    els.metricSseState.textContent = '連線中 (EventSource)';

    es.addEventListener('open', () => {
      els.metricSseState.textContent = '🟢 已連線 (SSE)';
    });
    es.addEventListener('announcement', (evt) => {
      handleIncomingSseEvent(evt.lastEventId, 'announcement', JSON.parse(evt.data));
    });
    es.addEventListener('seat-update', (evt) => {
      handleIncomingSseEvent(evt.lastEventId, 'seat-update', JSON.parse(evt.data));
    });
    es.addEventListener('error', () => {
      els.metricSseState.textContent = '🔁 重連中…';
    });
    return;
  }

  // Simulator SSE mode
  els.metricSseState.textContent = '🧪 已連線 (模擬 SSE)';
  const replayStart = replayFromLastId ? appState.lastEventId : 0;
  const missed = simDb.eventLog.filter((evt) => evt.id > replayStart);
  for (const evt of missed) {
    handleIncomingSseEvent(evt.id, evt.event, evt.data);
  }
  appState.simTimerId = setInterval(() => {
    simPushEvent('announcement', {
      title: '系統心跳提示',
      message: `SSE 單向長連線維持中（目前課程總數 ${simDb.courses.length} 門）`,
    });
  }, 18_000);
}

/* ---------- Server Auto-Detection ---------- */
async function probeLocalServer() {
  try {
    const res = await fetch(`${LIVE_BASE_URL}/api/health`, {
      signal: AbortSignal.timeout(1200),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const info = await res.json();
    appState.mode = 'live';
    updateModeUi();
    const bugWarn = info.clinicBug ? '（⚠️ 偵測到 --clinic-bug 除錯診斷模式！）' : '';
    setBanner(`🟢 已連線本機 Node.js API 伺服器 (${LIVE_BASE_URL})${bugWarn}`, info.clinicBug ? 'warn' : 'info');
  } catch {
    appState.mode = 'simulator';
    updateModeUi();
    setBanner(
      '🧪 未偵測到本機 :3060 伺服器，已自動啟用「瀏覽器內建互動模擬器」。若需真實 DevTools 封包實測請執行 node server.mjs。',
      'info',
    );
  }
  appState.lastEtag = '';
  await Promise.all([loadCourses(), loadEnrollments()]);
  connectSse({ replayFromLastId: false });
}

/* ---------- Event Listeners ---------- */
els.btnProbe.addEventListener('click', () => probeLocalServer());

els.btnToggleMode.addEventListener('click', async () => {
  if (appState.mode === 'live') {
    disconnectSse();
    appState.mode = 'simulator';
    appState.lastEtag = '';
    updateModeUi();
    setBanner('🧪 已手動切換至瀏覽器內建互動模擬器模式。');
    await Promise.all([loadCourses(), loadEnrollments()]);
    connectSse();
  } else {
    await probeLocalServer();
  }
});

els.catalogForm.addEventListener('submit', (e) => {
  e.preventDefault();
  appState.dept = els.filterDept.value;
  appState.pageMode = els.filterMode.value;
  appState.limit = Number(els.filterLimit.value);
  appState.cursor = '';
  appState.page = 1;
  appState.lastEtag = '';
  loadCourses({ useIfNoneMatch: false });
});

els.btnRevalidate.addEventListener('click', () => {
  if (!appState.lastEtag) {
    setBanner('⚠️ 請先查詢一次課程目錄取得 ETag，再進行 304 驗證。', 'warn');
    return;
  }
  loadCourses({ useIfNoneMatch: true });
});

els.btnFirstPage.addEventListener('click', () => {
  appState.cursor = '';
  appState.page = 1;
  appState.lastEtag = '';
  loadCourses();
});

els.btnNextPage.addEventListener('click', () => {
  if (appState.pageMode === 'cursor' && appState.nextCursor) {
    appState.cursor = appState.nextCursor;
  } else if (appState.pageMode === 'offset' && appState.page < appState.totalPages) {
    appState.page += 1;
  }
  appState.lastEtag = '';
  loadCourses();
});

// Event delegation for course table quick-enroll buttons
els.courseTbody.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-enroll-code]');
  if (!btn) return;
  submitEnrollment(btn.dataset.enrollCode);
});

els.enrollForm.addEventListener('submit', (e) => {
  e.preventDefault();
  submitEnrollment(els.selectCourseCode.value);
});

els.btnGenIdem.addEventListener('click', () => {
  const uuid = typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `idem-${Date.now()}`;
  els.inputIdemKey.value = uuid;
  setBanner(`🔑 已產生 Idempotency-Key：${uuid}（連續送出兩次相同加選可觀察重播防護！）`);
});

els.btnTest429.addEventListener('click', () => {
  submitEnrollment(els.selectCourseCode.value, { simulateRateLimit: true });
});

// Event delegation for DELETE enrollment buttons
els.enrollmentList.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-drop-id]');
  if (!btn) return;
  dropEnrollment(btn.dataset.dropId);
});

els.btnCorsSimple.addEventListener('click', () => showCorsTrace('simple'));
els.btnCorsPreflight.addEventListener('click', () => showCorsTrace('preflight'));
els.btnCorsPitfall.addEventListener('click', () => showCorsTrace('pitfall'));

els.btnSseConnect.addEventListener('click', () => connectSse({ replayFromLastId: false }));
els.btnSseDisconnect.addEventListener('click', () => {
  disconnectSse();
  setBanner('⏹ 已手動中斷 SSE 連線（可先推播公告再按「帶 Last-Event-ID 重連」驗證事件補發）。');
});
els.btnSseReconnect.addEventListener('click', () => {
  connectSse({ replayFromLastId: true });
  setBanner(`🔁 已帶入 Last-Event-ID: ${appState.lastEventId} 重新連線 SSE！`);
});

els.announceForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const message = els.inputAnnounce.value.trim();
  if (!message) return;
  try {
    const res = await apiRequest('POST', '/api/announcements', {
      body: { title: '即時教學公告', message },
    });
    recordHttpInspection('POST', '/api/announcements', res);
    if (res.status === 201) {
      els.inputAnnounce.value = '';
      setBanner(`📢 已透過 POST /api/announcements 推播事件 #${res.data?.eventId}！`);
    }
  } catch (err) {
    setBanner(`❌ 推播公告失敗：${err.message}`, 'error');
  }
});

/* ---------- Boot ---------- */
renderSseFeed();
probeLocalServer();
