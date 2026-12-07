'use strict';

const METHOD_META = {
  GET: {
    safe: true,
    idempotent: true,
    path: '/api/v1/courses/web?unit=1',
    body: '',
  },
  POST: {
    safe: false,
    idempotent: false,
    path: '/api/v1/enrollments',
    body: JSON.stringify({ studentId: 'D1234567', course: 'WEB-101' }, null, 2),
  },
  PUT: {
    safe: false,
    idempotent: true,
    path: '/api/v1/profile/D1234567',
    body: JSON.stringify({ displayName: 'Lin', theme: 'teal' }, null, 2),
  },
  DELETE: {
    safe: false,
    idempotent: true,
    path: '/api/v1/drafts/42',
    body: '',
  },
};

const STATUS_PROFILES = {
  200: {
    reason: 'OK',
    family: '2xx 成功',
    badgeClass: 'badge-ok',
    summary: '伺服器已成功處理請求，並於 Response Body 回傳完整資源。',
    contentType: 'application/json; charset=utf-8',
    extraHeaders: ['Cache-Control: max-age=120'],
    body: JSON.stringify({ status: 'ok', course: 'Web Programming', unit: 1 }, null, 2),
  },
  301: {
    reason: 'Moved Permanently',
    family: '3xx 重新導向',
    badgeClass: 'badge-info',
    summary: '目標資源已永久搬遷至新網址，瀏覽器將自動跟隨 Location 標頭重送請求。',
    contentType: 'text/plain; charset=utf-8',
    extraHeaders: ['Location: https://api.fcu.edu.tw/v2/courses/web'],
    body: 'Moved permanently to /v2/courses/web',
  },
  400: {
    reason: 'Bad Request',
    family: '4xx 用戶端錯誤',
    badgeClass: 'badge-warn',
    summary: '請求語法錯誤或缺少必要欄位，伺服器拒絕處理；請先檢查傳送參數。',
    contentType: 'application/json; charset=utf-8',
    extraHeaders: [],
    body: JSON.stringify({ error: 'VALIDATION_FAILED', field: 'unit', detail: 'must be integer' }, null, 2),
  },
  401: {
    reason: 'Unauthorized',
    family: '4xx 用戶端錯誤',
    badgeClass: 'badge-warn',
    summary: '尚未驗證使用者身分（未登入或 Token 過期），與「已登入但權限不足 (403)」不同。',
    contentType: 'application/json; charset=utf-8',
    extraHeaders: ['WWW-Authenticate: Bearer realm="fcu-web"'],
    body: JSON.stringify({ error: 'AUTH_REQUIRED', message: 'Please sign in first.' }, null, 2),
  },
  404: {
    reason: 'Not Found',
    family: '4xx 用戶端錯誤',
    badgeClass: 'badge-warn',
    summary: '伺服器正常運作，但找不到對應此請求路徑的資源；請核對 URL 拼字與路由。',
    contentType: 'application/json; charset=utf-8',
    extraHeaders: [],
    body: JSON.stringify({ error: 'NOT_FOUND', path: '/api/v1/unknown' }, null, 2),
  },
  500: {
    reason: 'Internal Server Error',
    family: '5xx 伺服器錯誤',
    badgeClass: 'badge-err',
    summary: '伺服器端程式執行時發生未捕捉例外（非用戶端請求錯誤），須查閱後端日誌。',
    contentType: 'application/json; charset=utf-8',
    extraHeaders: ['Retry-After: 30'],
    body: JSON.stringify({ error: 'INTERNAL_ERROR', traceId: 'req-9f4a21c' }, null, 2),
  },
};

const state = {
  currentUrl: null,
  httpMethod: 'GET',
  httpStatus: 200,
  sandboxItems: [
    { id: 1, tag: 'article', label: 'HTML5 語意結構節點' },
    { id: 2, tag: 'section', label: 'CSSOM 樣式層疊節點' },
  ],
  nextSandboxId: 3,
};

function createEl(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

/* ---------------------------------------------------------
   0. Environment Protocol Detection (http:// vs file://)
   --------------------------------------------------------- */
function renderEnvironmentBanner() {
  const protoEl = document.getElementById('env-protocol');
  const badgeEl = document.getElementById('env-protocol-badge');
  const noteEl = document.getElementById('env-protocol-note');
  const proto = window.location.protocol;

  protoEl.textContent = `${proto}//${window.location.host || '(本機磁碟)'}`;

  if (proto === 'http:' || proto === 'https:') {
    badgeEl.className = 'badge badge-ok';
    badgeEl.textContent = '標準 HTTP 環境';
    noteEl.textContent = '太好了！目前透過本地或遠端 HTTP 伺服器運行，可於 DevTools Network 完整觀測封包。';
  } else {
    badgeEl.className = 'badge badge-warn';
    badgeEl.textContent = 'file:// 本機檔案模式';
    noteEl.textContent = '偵測到直接雙擊開檔。建議改用 Live Server 或 python3 -m http.server，才能測試真實 fetch() 與 Network 標頭。';
  }
}

/* ---------------------------------------------------------
   1. Live URL & URLSearchParams Anatomy
   --------------------------------------------------------- */
function parseAndRenderUrl(rawUrl) {
  const errorEl = document.getElementById('url-error');
  const gridEl = document.getElementById('url-parts-grid');
  const tbodyEl = document.getElementById('query-params-body');

  try {
    const parsed = new URL(rawUrl.trim());
    state.currentUrl = parsed;
    errorEl.hidden = true;
    errorEl.textContent = '';

    const defaultPort = parsed.protocol === 'https:' ? '443 (預設)' : parsed.protocol === 'http:' ? '80 (預設)' : '(無預設)';
    const parts = [
      { label: 'Origin (同源邊界)', value: parsed.origin, hint: 'Scheme + Host + Port 決定 CORS 邊界', highlight: false },
      { label: 'Scheme / Protocol', value: parsed.protocol, hint: '傳輸協定（https: 啟用 TLS 加密）', highlight: false },
      { label: 'Hostname', value: parsed.hostname, hint: '透過 DNS 解析為 IPv4 / IPv6 位址', highlight: false },
      { label: 'Port', value: parsed.port || defaultPort, hint: '省略時自動套用協定預設通訊埠', highlight: false },
      { label: 'Pathname', value: parsed.pathname, hint: '伺服器端路由與資源路徑', highlight: false },
      { label: 'Search (Query)', value: parsed.search || '(無查詢參數)', hint: '會隨 HTTP Request Target 送至伺服器', highlight: false },
      { label: 'Hash (Fragment)', value: parsed.hash || '(無片段錨點)', hint: '僅限瀏覽器端定位，絕對不會送給伺服器！', highlight: Boolean(parsed.hash) },
    ];

    const cards = parts.map((item) => {
      const card = createEl('div', item.highlight ? 'part-card part-card-highlight' : 'part-card');
      card.append(
        createEl('p', 'part-label', item.label),
        createEl('p', 'part-value', item.value),
        createEl('p', 'part-hint', item.hint),
      );
      return card;
    });
    gridEl.replaceChildren(...cards);

    renderQueryParamsTable(parsed, tbodyEl);
  } catch (err) {
    errorEl.hidden = false;
    errorEl.textContent = `網址格式無效（請包含 https:// 或 http://）：${err.message}`;
    gridEl.replaceChildren();
    tbodyEl.replaceChildren();
  }
}

function renderQueryParamsTable(parsedUrl, tbodyEl) {
  const entries = [...parsedUrl.searchParams.entries()];

  if (entries.length === 0) {
    const tr = document.createElement('tr');
    const td = createEl('td', 'muted-note', '目前網址不含任何 Query 參數，可透過下方表單新增。');
    td.colSpan = 3;
    tr.append(td);
    tbodyEl.replaceChildren(tr);
    return;
  }

  const rows = entries.map(([key, value], index) => {
    const tr = document.createElement('tr');
    const tdKey = document.createElement('td');
    tdKey.append(createEl('code', '', key));

    const tdVal = document.createElement('td');
    tdVal.append(createEl('code', '', value === '' ? '"" (空字串旗標)' : value));

    const tdAction = document.createElement('td');
    const delBtn = createEl('button', 'btn btn-danger-sm', '移除');
    delBtn.type = 'button';
    delBtn.dataset.paramIndex = String(index);
    delBtn.setAttribute('aria-label', `移除參數 ${key}`);
    tdAction.append(delBtn);

    tr.append(tdKey, tdVal, tdAction);
    return tr;
  });

  tbodyEl.replaceChildren(...rows);
}

function initUrlSection() {
  const form = document.getElementById('url-form');
  const input = document.getElementById('url-input');
  const paramForm = document.getElementById('param-add-form');
  const tbody = document.getElementById('query-params-body');

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    parseAndRenderUrl(input.value);
  });

  document.querySelectorAll('.preset-url').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.url;
      if (!target) return;
      input.value = target;
      parseAndRenderUrl(target);
    });
  });

  paramForm.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!state.currentUrl) return;
    const keyInput = document.getElementById('param-key');
    const valInput = document.getElementById('param-value');
    const key = keyInput.value.trim();
    if (!key) return;

    state.currentUrl.searchParams.set(key, valInput.value);
    input.value = state.currentUrl.toString();
    parseAndRenderUrl(input.value);
    keyInput.value = '';
    valInput.value = '';
  });

  tbody.addEventListener('click', (event) => {
    const btn = event.target.closest('button[data-param-index]');
    if (!btn || !state.currentUrl) return;
    const removeIdx = Number(btn.dataset.paramIndex);
    const remaining = [...state.currentUrl.searchParams.entries()].filter((_, idx) => idx !== removeIdx);
    const nextParams = new URLSearchParams(remaining);
    state.currentUrl.search = nextParams.toString();
    input.value = state.currentUrl.toString();
    parseAndRenderUrl(input.value);
  });

  parseAndRenderUrl(input.value);
}

/* ---------------------------------------------------------
   2. HTTP Simulator & Real fetch() Probe
   --------------------------------------------------------- */
function renderHttpSimulation() {
  const methodInfo = METHOD_META[state.httpMethod];
  const profile = STATUS_PROFILES[state.httpStatus];
  const traitsEl = document.getElementById('method-traits');
  const summaryEl = document.getElementById('http-summary');
  const reqEl = document.getElementById('http-request-preview');
  const resEl = document.getElementById('http-response-preview');

  const safeBadge = createEl('span', methodInfo.safe ? 'badge badge-ok' : 'badge badge-warn', methodInfo.safe ? 'Safe：不改變伺服器狀態' : 'Unsafe：可能變更伺服器狀態');
  const idemBadge = createEl('span', methodInfo.idempotent ? 'badge badge-info' : 'badge badge-warn', methodInfo.idempotent ? 'Idempotent：重送結果一致' : 'Non-Idempotent：重送恐重複建立');
  traitsEl.replaceChildren(safeBadge, idemBadge);

  const summaryTitle = createEl('strong', '', `HTTP ${state.httpStatus} ${profile.reason}`);
  const famBadge = createEl('span', `badge ${profile.badgeClass}`, profile.family);
  const summaryDesc = createEl('p', 'muted-note', profile.summary);
  summaryEl.replaceChildren(summaryTitle, famBadge, summaryDesc);

  const reqLines = [
    `${state.httpMethod} ${methodInfo.path} HTTP/1.1`,
    'Host: api.fcu.edu.tw',
    'Accept: application/json',
    'User-Agent: FCU-WebLab-Playground/1.0',
  ];
  if (methodInfo.body) {
    reqLines.push('Content-Type: application/json; charset=utf-8');
    reqLines.push(`Content-Length: ${new TextEncoder().encode(methodInfo.body).length}`);
    reqLines.push('');
    reqLines.push(methodInfo.body);
  }
  reqEl.textContent = reqLines.join('\n');

  const resLines = [
    `HTTP/1.1 ${state.httpStatus} ${profile.reason}`,
    `Content-Type: ${profile.contentType}`,
    ...profile.extraHeaders,
    `Content-Length: ${new TextEncoder().encode(profile.body).length}`,
    '',
    profile.body,
  ];
  resEl.textContent = resLines.join('\n');
}

async function runRealFetchProbe(targetUrl, label) {
  const resultEl = document.getElementById('real-fetch-result');
  resultEl.textContent = `正在發送真實請求 (${label})...`;

  try {
    const response = await fetch(targetUrl, {
      cache: 'no-store',
      signal: AbortSignal.timeout(4000),
    });
    const contentType = response.headers.get('content-type') || '(未宣告)';
    resultEl.textContent = `完成！實際回應狀態碼：HTTP ${response.status} ${response.statusText || ''}｜Content-Type：${contentType}｜請至 DevTools Network 面板檢視完整標頭。`;
  } catch (err) {
    resultEl.textContent = `請求受阻（若以 file:// 開檔會觸發瀏覽器安全限制）：${err.message}`;
  }
}

function initHttpSection() {
  const methodSelect = document.getElementById('http-method-select');
  const statusGroup = document.getElementById('status-btn-group');
  const btnFetch200 = document.getElementById('btn-fetch-200');
  const btnFetch404 = document.getElementById('btn-fetch-404');

  methodSelect.addEventListener('change', () => {
    state.httpMethod = methodSelect.value;
    renderHttpSimulation();
  });

  statusGroup.addEventListener('click', (event) => {
    const btn = event.target.closest('button[data-status]');
    if (!btn) return;
    state.httpStatus = Number(btn.dataset.status);

    statusGroup.querySelectorAll('button[data-status]').forEach((item) => {
      item.setAttribute('aria-pressed', String(item === btn));
    });
    renderHttpSimulation();
  });

  btnFetch200.addEventListener('click', () => {
    runRealFetchProbe('./style.css?probe=ok', '200 OK 測試');
  });

  btnFetch404.addEventListener('click', () => {
    runRealFetchProbe('./non-existent-endpoint.json?demo=ch01#ignored-hash', '404 + #fragment 測試');
  });

  renderHttpSimulation();
}

/* ---------------------------------------------------------
   3. Live DOM Tree & Viewport Inspector
   --------------------------------------------------------- */
function renderViewportMetrics() {
  const grid = document.getElementById('viewport-metrics');
  const totalNodes = document.querySelectorAll('*').length;
  const metrics = [
    { label: 'Viewport 寬度 (innerWidth)', value: `${window.innerWidth} px` },
    { label: 'Viewport 高度 (innerHeight)', value: `${window.innerHeight} px` },
    { label: '裝置像素比 (devicePixelRatio)', value: `${window.devicePixelRatio.toFixed(2)}x` },
    { label: '目前 DOM 元素總數', value: `${totalNodes} nodes` },
  ];

  const cards = metrics.map((m) => {
    const card = createEl('div', 'metric-card');
    card.append(createEl('p', 'metric-label', m.label), createEl('p', 'metric-value', m.value));
    return card;
  });
  grid.replaceChildren(...cards);
}

function renderDomTreeSnapshot() {
  const output = document.getElementById('dom-tree-output');
  const lines = ['document', '  html[lang="zh-Hant"]', '    head (title, link, script[defer])', '    body'];
  const landmarks = document.querySelectorAll('body > header, body > main, body > footer');

  landmarks.forEach((node) => {
    const tag = node.tagName.toLowerCase();
    lines.push(`      <${tag}> (子節點：${node.children.length})`);
    if (tag === 'main') {
      node.querySelectorAll(':scope > section').forEach((sec) => {
        const idSuffix = sec.id ? `#${sec.id}` : '';
        lines.push(`        <section${idSuffix}>`);
      });
    }
  });

  lines.push(`      #sandbox-list 目前項目數：${state.sandboxItems.length}`);
  state.sandboxItems.forEach((item) => {
    lines.push(`        <li data-id="${item.id}">[${item.tag}] ${item.label}</li>`);
  });

  output.textContent = lines.join('\n');
}

function renderSandboxList() {
  const listEl = document.getElementById('sandbox-list');
  if (state.sandboxItems.length === 0) {
    listEl.replaceChildren(createEl('li', 'muted-note', '目前沙盒為空，請點擊「新增語意項目」。'));
  } else {
    const nodes = state.sandboxItems.map((item) => {
      const li = createEl('li', 'sandbox-item');
      li.dataset.id = String(item.id);
      const labelSpan = createEl('span', '', `#${item.id} <${item.tag}> — ${item.label}`);
      const removeBtn = createEl('button', 'btn btn-danger-sm', '刪除');
      removeBtn.type = 'button';
      removeBtn.dataset.removeId = String(item.id);
      li.append(labelSpan, removeBtn);
      return li;
    });
    listEl.replaceChildren(...nodes);
  }
  renderViewportMetrics();
  renderDomTreeSnapshot();
}

function initDomSection() {
  const addBtn = document.getElementById('btn-add-node');
  const revBtn = document.getElementById('btn-reverse-nodes');
  const clearBtn = document.getElementById('btn-clear-nodes');
  const listEl = document.getElementById('sandbox-list');
  const tagCycle = ['article', 'section', 'aside', 'figure', 'nav'];

  addBtn.addEventListener('click', () => {
    const id = state.nextSandboxId++;
    const tag = tagCycle[id % tagCycle.length];
    state.sandboxItems = [
      ...state.sandboxItems,
      { id, tag, label: `動態建立的語意區塊 #${id}` },
    ];
    renderSandboxList();
  });

  revBtn.addEventListener('click', () => {
    state.sandboxItems = state.sandboxItems.toReversed();
    renderSandboxList();
  });

  clearBtn.addEventListener('click', () => {
    state.sandboxItems = [];
    renderSandboxList();
  });

  listEl.addEventListener('click', (event) => {
    const btn = event.target.closest('button[data-remove-id]');
    if (!btn) return;
    const targetId = Number(btn.dataset.removeId);
    state.sandboxItems = state.sandboxItems.filter((item) => item.id !== targetId);
    renderSandboxList();
  });

  window.addEventListener('resize', renderViewportMetrics);
  renderSandboxList();
}

/* ---------------------------------------------------------
   4. DevTools Console Helpers
   --------------------------------------------------------- */
function initDevToolsSection() {
  const feedback = document.getElementById('console-feedback');

  document.getElementById('btn-console-table').addEventListener('click', () => {
    const rows = Object.entries(STATUS_PROFILES).map(([code, info]) => ({
      StatusCode: Number(code),
      Reason: info.reason,
      Family: info.family,
    }));
    console.table(rows);
    feedback.textContent = '已呼叫 console.table()！請切換至 Chrome DevTools ➔ Console 面板檢視表格輸出。';
  });

  document.getElementById('btn-console-group').addEventListener('click', () => {
    console.group('🔍 Web Lab 01 環境診斷報告');
    console.log('Current URL:', window.location.href);
    console.log('Origin:', window.location.origin);
    console.log('Viewport:', `${window.innerWidth}x${window.innerHeight}`);
    console.log('Total DOM Nodes:', document.querySelectorAll('*').length);
    console.groupEnd();
    feedback.textContent = '已呼叫 console.group()！請至 Console 面板展開「Web Lab 01 環境診斷報告」。';
  });

  document.getElementById('btn-console-warn').addEventListener('click', () => {
    console.warn('[Lab 01 示範警告] 切勿使用 innerHTML 拼接不可信輸入，請改用 textContent 或 replaceChildren()。');
    feedback.textContent = '已觸發黃色 console.warn() 提示！可搭配 Console 頂部的篩選器測試 Warnings 過濾。';
  });
}

/* ---------------------------------------------------------
   Bootstrap
   --------------------------------------------------------- */
renderEnvironmentBanner();
initUrlSection();
initHttpSection();
initDomSection();
initDevToolsSection();
