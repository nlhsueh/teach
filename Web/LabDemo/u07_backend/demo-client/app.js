/**
 * Lab 07 — One-Click Backend Switcher Client (Zero Unsafe innerHTML)
 * Demonstrates true frontend-backend decoupling:
 *   Changing ONE variable (`state.target`) switches seamlessly among:
 *   - Built-in Browser Simulator (for GitHub Pages zero-setup preview)
 *   - Node.js Express (:3001)
 *   - Python FastAPI (:8000)
 */

const state = {
  target: 'simulated',
  token: null,
  user: null,
  tasks: [],
};

// ============================================================================
// In-Browser Simulated Backend (100% Contract-Compatible with Express/FastAPI)
// ============================================================================
function createSimulatedBackend() {
  let nextUserId = 3;
  let nextTaskId = 4;
  const users = [
    { id: 1, username: 'alice', email: 'alice@fcu.edu.tw', pass: 'Student#2026', role: 'student' },
    { id: 2, username: 'admin', email: 'admin@fcu.edu.tw', pass: 'Admin#2026', role: 'admin' },
  ];
  const sessions = new Map();
  const tasks = [
    {
      id: 1,
      title: 'Compare Express middleware vs FastAPI Depends()',
      status: 'todo',
      priority: 5,
      ownerId: 1,
      ownerUsername: 'alice',
      createdAt: new Date().toISOString(),
    },
    {
      id: 2,
      title: 'Run EXPLAIN QUERY PLAN on indexed tasks table',
      status: 'todo',
      priority: 4,
      ownerId: 1,
      ownerUsername: 'alice',
      createdAt: new Date().toISOString(),
    },
    {
      id: 3,
      title: 'Audit RBAC guards and scrypt password hashes',
      status: 'done',
      priority: 5,
      ownerId: 2,
      ownerUsername: 'admin',
      createdAt: new Date().toISOString(),
    },
  ];

  function authUser(token) {
    if (!token || !sessions.has(token)) return null;
    const uid = sessions.get(token);
    const u = users.find((x) => x.id === uid);
    return u ? { id: u.id, username: u.username, email: u.email, role: u.role } : null;
  }

  return async function handleSimulated(method, path, { token, body } = {}) {
    const start = performance.now();
    const url = new URL(path, 'http://simulated.local');
    const p = url.pathname;
    let status = 200;
    let data = {};

    if (method === 'GET' && p === '/api/health') {
      data = {
        status: 'ok',
        engine: 'browser-simulator',
        runtime: 'Browser ES Modules (In-Memory Contract)',
        db: 'simulated-sqlite',
      };
    } else if (method === 'POST' && p === '/api/auth/register') {
      const username = String(body?.username || '').trim();
      const email = String(body?.email || '').trim().toLowerCase();
      const password = String(body?.password || '');
      if (username.length < 3 || !email.includes('@') || password.length < 8) {
        status = 422;
        data = { error: 'Validation Error', detail: 'Invalid username, email, or password (< 8 chars)' };
      } else if (users.some((u) => u.username === username || u.email === email)) {
        status = 409;
        data = { error: 'Conflict', detail: 'Username or email already exists' };
      } else {
        const created = { id: nextUserId++, username, email, pass: password, role: 'student' };
        users.push(created);
        status = 201;
        data = { user: { id: created.id, username, email, role: 'student' } };
      }
    } else if (method === 'POST' && p === '/api/auth/login') {
      const u = users.find(
        (x) => x.username === String(body?.username || '').trim() && x.pass === String(body?.password || '')
      );
      if (!u) {
        status = 401;
        data = { error: 'Unauthorized', detail: 'Invalid username or password' };
      } else {
        const bytes = new Uint8Array(16);
        crypto.getRandomValues(bytes);
        const newTok = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
        sessions.set(newTok, u.id);
        data = {
          token: newTok,
          tokenType: 'Bearer',
          user: { id: u.id, username: u.username, email: u.email, role: u.role },
        };
      }
    } else {
      const user = authUser(token);
      if (!user) {
        status = 401;
        data = { error: 'Unauthorized', detail: 'Authentication required' };
      } else if (method === 'POST' && p === '/api/auth/logout') {
        sessions.delete(token);
        data = { message: 'Logged out' };
      } else if (method === 'GET' && p === '/api/auth/me') {
        data = { user };
      } else if (method === 'GET' && p === '/api/admin/audit') {
        if (user.role !== 'admin') {
          status = 403;
          data = { error: 'Forbidden', detail: 'Admin role required' };
        } else {
          data = {
            totalUsers: users.length,
            totalTasks: tasks.length,
            activeSessions: sessions.size,
            engine: 'browser-simulator',
          };
        }
      } else if (method === 'GET' && p === '/api/tasks') {
        const st = url.searchParams.get('status');
        const q = (url.searchParams.get('q') || '').trim().toLowerCase();
        const items = tasks
          .filter((t) => (user.role === 'admin' ? true : t.ownerId === user.id))
          .filter((t) => (!st ? true : t.status === st))
          .filter((t) => (!q ? true : t.title.toLowerCase().includes(q)))
          .toSorted((a, b) => b.priority - a.priority || b.id - a.id);
        data = { items, total: items.length };
      } else if (method === 'POST' && p === '/api/tasks') {
        const title = String(body?.title || '').trim();
        const priority = Number(body?.priority ?? 3);
        if (!title || priority < 1 || priority > 5) {
          status = 422;
          data = { error: 'Validation Error', detail: 'title (1-120) and priority (1-5) required' };
        } else {
          const item = {
            id: nextTaskId++,
            title,
            status: 'todo',
            priority,
            ownerId: user.id,
            ownerUsername: user.username,
            createdAt: new Date().toISOString(),
          };
          tasks.push(item);
          status = 201;
          data = { item };
        }
      } else if (p.startsWith('/api/tasks/')) {
        const id = Number(p.split('/').pop());
        const idx = tasks.findIndex((t) => t.id === id);
        if (idx === -1) {
          status = 404;
          data = { error: 'Not Found', detail: 'Task not found' };
        } else if (tasks[idx].ownerId !== user.id && user.role !== 'admin') {
          status = 403;
          data = { error: 'Forbidden', detail: 'Not authorized to modify this task' };
        } else if (method === 'PATCH') {
          const cur = tasks[idx];
          tasks[idx] = {
            ...cur,
            title: body?.title !== undefined ? String(body.title).trim() : cur.title,
            status: body?.status !== undefined ? String(body.status) : cur.status,
            priority: body?.priority !== undefined ? Number(body.priority) : cur.priority,
          };
          data = { item: tasks[idx] };
        } else if (method === 'DELETE') {
          tasks.splice(idx, 1);
          data = { deleted: true, id };
        }
      }
    }

    const ms = `${(performance.now() - start + 0.4).toFixed(2)}ms`;
    return { status, ok: status >= 200 && status < 300, engine: 'browser-simulator', latency: ms, data };
  };
}

const simBackend = createSimulatedBackend();

// ============================================================================
// Unified API Client (Zero Frontend Changes When Swapping Backends!)
// ============================================================================
async function apiRequest(method, path, body = null) {
  if (state.target === 'simulated') {
    const result = await simBackend(method, path, { token: state.token, body });
    updateInspector(method, `simulated://${path}`, result);
    return result;
  }

  const headers = { Accept: 'application/json' };
  if (state.token) headers.Authorization = `Bearer ${state.token}`;
  if (body !== null) headers['Content-Type'] = 'application/json';

  const url = `${state.target}${path}`;
  try {
    const res = await fetch(url, {
      method,
      headers,
      credentials: 'include',
      body: body !== null ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(4500),
    });
    const text = await res.text();
    let data = {};
    try {
      data = text ? JSON.parse(text) : {};
    } catch {
      data = { raw: text };
    }
    const result = {
      status: res.status,
      ok: res.ok,
      engine: res.headers.get('x-backend-engine') || state.target,
      latency: res.headers.get('x-response-time') || '—',
      data,
    };
    updateInspector(method, url, result);
    return result;
  } catch (err) {
    const isTimeout = err instanceof DOMException && err.name === 'TimeoutError';
    const detail = isTimeout
      ? '請求逾時 (4.5s)，請確認後端伺服器狀態。'
      : `無法連線至 ${state.target}。請確認伺服器已啟動，或切回「瀏覽器內建模擬器」。`;
    const result = {
      status: 0,
      ok: false,
      engine: 'unreachable',
      latency: '—',
      data: { error: 'Network Error', detail },
    };
    updateInspector(method, url, result);
    return result;
  }
}

// ============================================================================
// DOM References & Safe Rendering Helpers (Zero innerHTML)
// ============================================================================
const els = {
  enginePill: document.getElementById('engine-pill'),
  latencyPill: document.getElementById('latency-pill'),
  liveStatus: document.getElementById('live-status'),
  btnHealth: document.getElementById('btn-health'),
  tabLogin: document.getElementById('tab-login'),
  tabRegister: document.getElementById('tab-register'),
  formLogin: document.getElementById('form-login'),
  formRegister: document.getElementById('form-register'),
  loginUser: document.getElementById('login-username'),
  loginPw: document.getElementById('login-password'),
  loginUserErr: document.getElementById('login-user-err'),
  loginPwErr: document.getElementById('login-pw-err'),
  toggleLoginPw: document.getElementById('toggle-login-pw'),
  fillAlice: document.getElementById('fill-alice'),
  fillAdmin: document.getElementById('fill-admin'),
  sessionCard: document.getElementById('session-card'),
  whoamiName: document.getElementById('whoami-name'),
  whoamiRole: document.getElementById('whoami-role'),
  whoamiEmail: document.getElementById('whoami-email'),
  btnMe: document.getElementById('btn-me'),
  btnAudit: document.getElementById('btn-audit'),
  btnLogout: document.getElementById('btn-logout'),
  formTask: document.getElementById('form-task'),
  taskTitle: document.getElementById('task-title'),
  taskPriority: document.getElementById('task-priority'),
  formFilter: document.getElementById('form-filter'),
  filterQ: document.getElementById('filter-q'),
  filterStatus: document.getElementById('filter-status'),
  btnRefreshTasks: document.getElementById('btn-refresh-tasks'),
  taskList: document.getElementById('task-list'),
  inspectorMeta: document.getElementById('inspector-meta'),
  inspectorJson: document.getElementById('inspector-json'),
  btnClearLog: document.getElementById('btn-clear-log'),
};

function setStatus(message, isError = false) {
  els.liveStatus.textContent = message;
  els.liveStatus.classList.toggle('is-error', isError);
}

function updateEnginePill(engineLabel, latency = '—') {
  els.enginePill.className = 'pill';
  if (engineLabel === 'node-express' || state.target.includes(':3001')) {
    els.enginePill.classList.add('pill-node');
    els.enginePill.textContent = '引擎：Node.js Express (:3001)';
  } else if (engineLabel === 'python-fastapi' || state.target.includes(':8000')) {
    els.enginePill.classList.add('pill-python');
    els.enginePill.textContent = '引擎：Python FastAPI (:8000)';
  } else {
    els.enginePill.classList.add('pill-sim');
    els.enginePill.textContent = '引擎：瀏覽器模擬後端';
  }
  els.latencyPill.textContent = `X-Response-Time: ${latency}`;
}

function updateInspector(method, url, result) {
  els.inspectorMeta.textContent =
    `${method} ${url}  ➔  HTTP ${result.status}  |  Engine: ${result.engine}  |  Time: ${result.latency}`;
  const codeEl = document.createElement('code');
  codeEl.textContent = JSON.stringify(result.data, null, 2);
  els.inspectorJson.replaceChildren(codeEl);
  updateEnginePill(result.engine, result.latency);
}

function renderSession() {
  const loggedIn = Boolean(state.user);
  els.sessionCard.hidden = !loggedIn;
  if (loggedIn) {
    els.whoamiName.textContent = state.user.username;
    els.whoamiRole.textContent = state.user.role;
    els.whoamiEmail.textContent = state.user.email;
  }
}

function buildTaskNode(task) {
  const li = document.createElement('li');
  li.className = `task-item${task.status === 'done' ? ' is-done' : ''}`;
  li.dataset.id = String(task.id);

  const info = document.createElement('div');
  info.className = 'task-info';

  const title = document.createElement('span');
  title.className = 'task-title';
  title.textContent = task.title;

  const meta = document.createElement('span');
  meta.className = 'task-meta';
  meta.textContent = `#${task.id} · P${task.priority} · ${task.status} · 擁有者: ${task.ownerUsername}`;

  info.append(title, meta);

  const actions = document.createElement('div');
  actions.className = 'task-actions';

  const toggleBtn = document.createElement('button');
  toggleBtn.type = 'button';
  toggleBtn.className = 'btn btn-secondary';
  toggleBtn.dataset.action = 'toggle';
  toggleBtn.textContent = task.status === 'done' ? '↩ 重開' : '✅ 完成';

  const delBtn = document.createElement('button');
  delBtn.type = 'button';
  delBtn.className = 'btn btn-danger';
  delBtn.dataset.action = 'delete';
  delBtn.textContent = '刪除';

  actions.append(toggleBtn, delBtn);
  li.append(info, actions);
  return li;
}

function renderTasks() {
  if (!state.user) {
    const empty = document.createElement('li');
    empty.className = 'empty-item';
    empty.textContent = '請先登入左側帳號（alice 或 admin），即可讀寫受保護的 /api/tasks 資源。';
    els.taskList.replaceChildren(empty);
    return;
  }
  if (state.tasks.length === 0) {
    const empty = document.createElement('li');
    empty.className = 'empty-item';
    empty.textContent = '目前沒有符合條件的任務。試著新增一筆任務吧！';
    els.taskList.replaceChildren(empty);
    return;
  }
  els.taskList.replaceChildren(...state.tasks.map(buildTaskNode));
}

async function loadTasks() {
  if (!state.user) {
    state.tasks = [];
    renderTasks();
    return;
  }
  const params = new URLSearchParams();
  if (els.filterQ.value.trim()) params.set('q', els.filterQ.value.trim());
  if (els.filterStatus.value) params.set('status', els.filterStatus.value);
  const qs = params.toString();
  const res = await apiRequest('GET', `/api/tasks${qs ? `?${qs}` : ''}`);
  if (res.ok) {
    state.tasks = res.data.items || [];
    renderTasks();
  } else {
    setStatus(`讀取任務失敗 (HTTP ${res.status}): ${res.data.detail || ''}`, true);
  }
}

// ============================================================================
// Event Listeners (Modern Accessibility & Validation Patterns)
// ============================================================================
document.querySelectorAll('input[name="backendTarget"]').forEach((radio) => {
  radio.addEventListener('change', async (e) => {
    state.target = e.target.value;
    state.token = null;
    state.user = null;
    state.tasks = [];
    renderSession();
    renderTasks();
    updateEnginePill(state.target);
    const res = await apiRequest('GET', '/api/health');
    if (res.ok) {
      setStatus(`已切換後端 ➔ ${res.data.engine} (${res.data.runtime})，前端程式碼零修改！`);
    } else {
      setStatus(res.data.detail || '後端連線失敗', true);
    }
  });
});

els.btnHealth.addEventListener('click', async () => {
  const res = await apiRequest('GET', '/api/health');
  if (res.ok) {
    setStatus(`健康檢查通過：${res.data.engine} · ${res.data.runtime} · DB=${res.data.db}`);
  } else {
    setStatus(res.data.detail || '健康檢查失敗', true);
  }
});

function switchAuthTab(mode) {
  const isLogin = mode === 'login';
  els.tabLogin.classList.toggle('is-active', isLogin);
  els.tabRegister.classList.toggle('is-active', !isLogin);
  els.tabLogin.setAttribute('aria-selected', String(isLogin));
  els.tabRegister.setAttribute('aria-selected', String(!isLogin));
  els.formLogin.hidden = !isLogin;
  els.formRegister.hidden = isLogin;
}

els.tabLogin.addEventListener('click', () => switchAuthTab('login'));
els.tabRegister.addEventListener('click', () => switchAuthTab('register'));

els.fillAlice.addEventListener('click', () => {
  els.loginUser.value = 'alice';
  els.loginPw.value = 'Student#2026';
  els.loginUserErr.textContent = '';
  els.loginPwErr.textContent = '';
});

els.fillAdmin.addEventListener('click', () => {
  els.loginUser.value = 'admin';
  els.loginPw.value = 'Admin#2026';
  els.loginUserErr.textContent = '';
  els.loginPwErr.textContent = '';
});

els.toggleLoginPw.addEventListener('click', () => {
  const show = els.loginPw.type === 'password';
  els.loginPw.type = show ? 'text' : 'password';
  els.toggleLoginPw.setAttribute('aria-pressed', String(show));
  els.toggleLoginPw.textContent = show ? '隱藏密碼' : '顯示密碼';
});

function validateLoginField(input, errEl, msg) {
  if (!input.checkValidity()) {
    input.setAttribute('aria-invalid', 'true');
    errEl.textContent = msg;
    return false;
  }
  input.removeAttribute('aria-invalid');
  errEl.textContent = '';
  return true;
}

els.loginUser.addEventListener('blur', () => {
  if (els.loginUser.value) validateLoginField(els.loginUser, els.loginUserErr, '請輸入至少 3 字元帳號。');
});
els.loginUser.addEventListener('input', () => {
  els.loginUser.removeAttribute('aria-invalid');
  els.loginUserErr.textContent = '';
});
els.loginPw.addEventListener('blur', () => {
  if (els.loginPw.value) validateLoginField(els.loginPw, els.loginPwErr, '密碼至少需要 8 個字元。');
});
els.loginPw.addEventListener('input', () => {
  els.loginPw.removeAttribute('aria-invalid');
  els.loginPwErr.textContent = '';
});

els.formLogin.addEventListener('submit', async (e) => {
  e.preventDefault();
  const okUser = validateLoginField(els.loginUser, els.loginUserErr, '請輸入至少 3 字元帳號。');
  const okPw = validateLoginField(els.loginPw, els.loginPwErr, '密碼至少需要 8 個字元。');
  if (!okUser) { els.loginUser.focus(); return; }
  if (!okPw) { els.loginPw.focus(); return; }

  const res = await apiRequest('POST', '/api/auth/login', {
    username: els.loginUser.value.trim(),
    password: els.loginPw.value,
  });
  if (res.ok) {
    state.token = res.data.token;
    state.user = res.data.user;
    renderSession();
    setStatus(`登入成功：${state.user.username}（角色：${state.user.role}）`);
    await loadTasks();
  } else {
    setStatus(`登入失敗 (HTTP ${res.status}): ${res.data.detail || ''}`, true);
  }
});

els.formRegister.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!els.formRegister.reportValidity()) return;
  const fd = new FormData(els.formRegister);
  const res = await apiRequest('POST', '/api/auth/register', {
    username: String(fd.get('username') || '').trim(),
    email: String(fd.get('email') || '').trim(),
    password: String(fd.get('password') || ''),
  });
  if (res.ok) {
    setStatus(`註冊成功 (HTTP 201)：帳號 ${res.data.user.username} 已以加鹽 scrypt 儲存，請切換至登入！`);
    els.loginUser.value = res.data.user.username;
    els.loginPw.value = '';
    switchAuthTab('login');
  } else {
    setStatus(`註冊失敗 (HTTP ${res.status}): ${res.data.detail || ''}`, true);
  }
});

els.btnMe.addEventListener('click', async () => {
  const res = await apiRequest('GET', '/api/auth/me');
  if (res.ok) {
    setStatus(`工作階段有效：${res.data.user.username} (${res.data.user.role})`);
  } else {
    setStatus(`憑證無效 (HTTP ${res.status}): ${res.data.detail || ''}`, true);
  }
});

els.btnAudit.addEventListener('click', async () => {
  const res = await apiRequest('GET', '/api/admin/audit');
  if (res.ok) {
    setStatus(
      `RBAC 通過 (200)：使用者 ${res.data.totalUsers} 人、任務 ${res.data.totalTasks} 筆、活躍 Session ${res.data.activeSessions}`
    );
  } else {
    setStatus(`RBAC 權限攔截 (HTTP ${res.status})：${res.data.detail || 'Forbidden'}`, true);
  }
});

els.btnLogout.addEventListener('click', async () => {
  const res = await apiRequest('POST', '/api/auth/logout');
  state.token = null;
  state.user = null;
  state.tasks = [];
  renderSession();
  renderTasks();
  setStatus(res.ok ? '已登出，伺服器端 Session 憑證已立即撤銷！' : '已清除本機憑證。');
});

els.formTask.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!state.user) {
    setStatus('請先登入帳號再新增任務。', true);
    return;
  }
  if (!els.formTask.reportValidity()) return;
  const res = await apiRequest('POST', '/api/tasks', {
    title: els.taskTitle.value.trim(),
    priority: Number(els.taskPriority.value),
  });
  if (res.ok) {
    els.taskTitle.value = '';
    setStatus(`任務已建立 (HTTP 201)：#${res.data.item.id} ${res.data.item.title}`);
    await loadTasks();
  } else {
    setStatus(`建立失敗 (HTTP ${res.status}): ${res.data.detail || ''}`, true);
  }
});

els.formFilter.addEventListener('submit', async (e) => {
  e.preventDefault();
  await loadTasks();
});

els.btnRefreshTasks.addEventListener('click', loadTasks);

// Event Delegation on #task-list
els.taskList.addEventListener('click', async (e) => {
  const btn = e.target.closest('button[data-action]');
  if (!btn) return;
  const itemEl = btn.closest('li[data-id]');
  if (!itemEl) return;
  const taskId = Number(itemEl.dataset.id);
  const task = state.tasks.find((t) => t.id === taskId);
  if (!task) return;

  if (btn.dataset.action === 'toggle') {
    const nextStatus = task.status === 'done' ? 'todo' : 'done';
    const res = await apiRequest('PATCH', `/api/tasks/${taskId}`, { status: nextStatus });
    if (res.ok) {
      setStatus(`任務 #${taskId} 狀態已更新為 ${nextStatus}`);
      await loadTasks();
    } else {
      setStatus(`更新失敗 (HTTP ${res.status}): ${res.data.detail || ''}`, true);
    }
  } else if (btn.dataset.action === 'delete') {
    const res = await apiRequest('DELETE', `/api/tasks/${taskId}`);
    if (res.ok) {
      setStatus(`任務 #${taskId} 已刪除 (HTTP 200)`);
      await loadTasks();
    } else {
      setStatus(`刪除失敗 (HTTP ${res.status}): ${res.data.detail || ''}`, true);
    }
  }
});

els.btnClearLog.addEventListener('click', () => {
  els.inspectorMeta.textContent = '紀錄已清除。';
  const codeEl = document.createElement('code');
  codeEl.textContent = '{}';
  els.inspectorJson.replaceChildren(codeEl);
});

// Initial render
renderSession();
renderTasks();
