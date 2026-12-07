// Study Sprint Task & Snippet Tracker — Lab 04 Modern Vanilla JS (ES6+)
// Demonstrates: structuredClone, .toSorted/.with, Object.groupBy,
// URLSearchParams, safe DOM via createElement + textContent + replaceChildren,
// Event Delegation, CustomEvent, native <dialog>, localStorage, fetch + AbortSignal.timeout.

const STORAGE_KEY = 'web-lab04-study-sprint-v1';

const CATEGORY_LABELS = {
  es6: 'ES6+ Core',
  dom: 'DOM & XSS',
  events: 'Events',
  async: 'Async & Fetch',
};

const STATUS_LABELS = {
  todo: '待處理',
  doing: '進行中',
  done: '已完成',
};

const SEED_TASKS = [
  {
    id: 't-101',
    title: '用 toSorted() 與 with() 取代會修改原陣列的 sort()',
    category: 'es6',
    priority: 5,
    status: 'doing',
    snippet: 'const ranked = tasks.toSorted((a, b) => b.priority - a.priority);',
    createdAt: 1740000100000,
  },
  {
    id: 't-102',
    title: '以 textContent + replaceChildren() 防禦 DOM XSS',
    category: 'dom',
    priority: 5,
    status: 'done',
    snippet: 'li.textContent = userInput;\nlistEl.replaceChildren(...nodes);',
    createdAt: 1740000200000,
  },
  {
    id: 't-103',
    title: '在父層 <ul> 實作 Event Delegation 處理動態按鈕',
    category: 'events',
    priority: 4,
    status: 'todo',
    snippet: 'const btn = e.target.closest("button[data-action]");\nif (!btn) return;',
    createdAt: 1740000300000,
  },
  {
    id: 't-104',
    title: '使用 AbortSignal.timeout(4000) 避免 fetch() 無限期卡住',
    category: 'async',
    priority: 4,
    status: 'todo',
    snippet: 'const res = await fetch(url, { signal: AbortSignal.timeout(4000) });',
    createdAt: 1740000400000,
  },
];

const OFFLINE_TIPS = [
  {
    tip: '離線提示：Object.groupBy() 回傳 null-prototype 物件，讀取時請用 Object.hasOwn() 或 groups[key] ?? []。',
    sample: {
      title: '練習使用 Object.groupBy() 分類學習任務',
      category: 'es6',
      priority: 3,
      status: 'todo',
      snippet: 'const groups = Object.groupBy(tasks, (t) => t.category);',
    },
  },
  {
    tip: '離線提示：fetch() 遇到 HTTP 404/500 不會 reject，務必手動檢查 if (!res.ok) throw new Error(...)。',
    sample: {
      title: '補齊 fetch() 的 response.ok 錯誤檢查與 { cause } 鏈',
      category: 'async',
      priority: 5,
      status: 'doing',
      snippet: 'if (!res.ok) throw new Error(`HTTP ${res.status}`);',
    },
  },
];

// Clean fallback for Object.groupBy() on older runtimes
function groupByCompat(items, keySelector) {
  if (typeof Object.groupBy === 'function') {
    return Object.groupBy(items, keySelector);
  }
  const result = Object.create(null);
  for (const item of items) {
    const key = String(keySelector(item));
    if (!Object.hasOwn(result, key)) result[key] = [];
    result[key].push(item);
  }
  return result;
}

// Application State
let tasks = loadTasks();
let previousSnapshot = null;
let offlineTipIndex = 0;

const filters = readFiltersFromUrl();

// DOM References
const els = {
  statTotal: document.querySelector('#stat-total'),
  statDone: document.querySelector('#stat-done'),
  statRate: document.querySelector('#stat-rate'),
  progressBar: document.querySelector('#progress-bar'),
  statusBanner: document.querySelector('#status-banner'),
  visibleCount: document.querySelector('#visible-count'),
  taskList: document.querySelector('#task-list'),
  groupSummary: document.querySelector('#group-summary'),
  devTipText: document.querySelector('#dev-tip-text'),
  eventLog: document.querySelector('#event-log'),
  filterQuery: document.querySelector('#filter-query'),
  filterCategory: document.querySelector('#filter-category'),
  filterStatus: document.querySelector('#filter-status'),
  filterSort: document.querySelector('#filter-sort'),
  btnNewTask: document.querySelector('#btn-new-task'),
  btnFetchTip: document.querySelector('#btn-fetch-tip'),
  btnUndo: document.querySelector('#btn-undo'),
  btnReset: document.querySelector('#btn-reset'),
  dialog: document.querySelector('#task-dialog'),
  dialogTitle: document.querySelector('#dialog-title'),
  form: document.querySelector('#task-form'),
  inputId: document.querySelector('#task-id'),
  inputTitle: document.querySelector('#task-title'),
  inputCategory: document.querySelector('#task-category'),
  inputPriority: document.querySelector('#task-priority'),
  inputStatus: document.querySelector('#task-status'),
  inputSnippet: document.querySelector('#task-snippet'),
  btnDialogClose: document.querySelector('#btn-dialog-close'),
  btnDialogCancel: document.querySelector('#btn-dialog-cancel'),
};

function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(SEED_TASKS);
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : structuredClone(SEED_TASKS);
  } catch {
    return structuredClone(SEED_TASKS);
  }
}

function saveTasks(nextTasks) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextTasks));
  } catch (err) {
    setStatus(`無法寫入 localStorage：${err.message}`, true);
  }
}

function readFiltersFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return {
    q: params.get('q') ?? '',
    category: params.get('cat') ?? 'all',
    status: params.get('status') ?? 'all',
    sort: params.get('sort') ?? 'priority',
  };
}

function syncFiltersToUrl() {
  const params = new URLSearchParams();
  if (filters.q.trim()) params.set('q', filters.q.trim());
  if (filters.category !== 'all') params.set('cat', filters.category);
  if (filters.status !== 'all') params.set('status', filters.status);
  if (filters.sort !== 'priority') params.set('sort', filters.sort);

  const query = params.toString();
  const nextUrl = query ? `${window.location.pathname}?${query}` : window.location.pathname;
  try {
    window.history.replaceState(null, '', nextUrl);
  } catch {
    // Ignore history restrictions under file:// protocol
  }
}

function setStatus(message, isWarn = false) {
  els.statusBanner.textContent = message;
  els.statusBanner.classList.toggle('is-warn', isWarn);
}

function commitTasks(nextTasks, actionLabel) {
  previousSnapshot = structuredClone(tasks);
  tasks = nextTasks;
  saveTasks(tasks);
  els.btnUndo.disabled = false;

  document.dispatchEvent(
    new CustomEvent('sprint:change', {
      detail: { action: actionLabel, total: tasks.length, at: new Date().toLocaleTimeString() },
      bubbles: true,
    }),
  );
  renderAll();
}

function getVisibleTasks() {
  const keyword = filters.q.trim().toLowerCase();

  const filtered = tasks.filter((item) => {
    const matchCat = filters.category === 'all' || item.category === filters.category;
    const matchStatus = filters.status === 'all' || item.status === filters.status;
    const matchText =
      !keyword ||
      item.title.toLowerCase().includes(keyword) ||
      item.snippet.toLowerCase().includes(keyword);
    return matchCat && matchStatus && matchText;
  });

  // Immutable sorting using ES2023 .toSorted()
  if (filters.sort === 'newest') {
    return filtered.toSorted((a, b) => b.createdAt - a.createdAt);
  }
  if (filters.sort === 'title') {
    return filtered.toSorted((a, b) => a.title.localeCompare(b.title, 'zh-Hant'));
  }
  return filtered.toSorted((a, b) => b.priority - a.priority || b.createdAt - a.createdAt);
}

function buildTaskElement(task) {
  const li = document.createElement('li');
  li.className = 'task-item';
  li.dataset.id = task.id;
  li.dataset.status = task.status;

  const top = document.createElement('div');
  top.className = 'task-top';

  const info = document.createElement('div');
  const titleEl = document.createElement('h3');
  titleEl.className = 'task-title';
  titleEl.textContent = task.title; // XSS-safe literal text

  const meta = document.createElement('div');
  meta.className = 'task-meta';

  const catBadge = document.createElement('span');
  catBadge.className = 'badge badge-cat';
  catBadge.textContent = CATEGORY_LABELS[task.category] ?? task.category;

  const priBadge = document.createElement('span');
  priBadge.className = 'badge badge-priority';
  priBadge.textContent = `P${task.priority}`;

  const statusBadge = document.createElement('span');
  statusBadge.className = 'badge';
  statusBadge.textContent = STATUS_LABELS[task.status] ?? task.status;

  meta.append(catBadge, priBadge, statusBadge);
  info.append(titleEl, meta);
  top.append(info);
  li.append(top);

  if (task.snippet.trim()) {
    const pre = document.createElement('pre');
    pre.className = 'task-snippet';
    const code = document.createElement('code');
    code.textContent = task.snippet; // XSS-safe literal snippet
    pre.append(code);
    li.append(pre);
  }

  const actions = document.createElement('div');
  actions.className = 'task-actions';

  const toggleBtn = document.createElement('button');
  toggleBtn.type = 'button';
  toggleBtn.className = 'btn-sm';
  toggleBtn.dataset.action = 'toggle';
  toggleBtn.textContent = task.status === 'done' ? '↩ 標記未完成' : '✓ 標記完成';

  const editBtn = document.createElement('button');
  editBtn.type = 'button';
  editBtn.className = 'btn-sm';
  editBtn.dataset.action = 'edit';
  editBtn.textContent = '✎ 編輯';

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.className = 'btn-sm';
  copyBtn.dataset.action = 'copy';
  copyBtn.textContent = '📋 複製片段';

  const delBtn = document.createElement('button');
  delBtn.type = 'button';
  delBtn.className = 'btn-sm btn-danger';
  delBtn.dataset.action = 'delete';
  delBtn.textContent = '✕ 刪除';

  actions.append(toggleBtn, editBtn, copyBtn, delBtn);
  li.append(actions);

  return li;
}

function renderTaskList() {
  const visible = getVisibleTasks();
  els.visibleCount.textContent = `${visible.length} 筆`;

  if (visible.length === 0) {
    const empty = document.createElement('li');
    empty.className = 'empty-state';
    empty.textContent = '目前沒有符合篩選條件的任務。';
    els.taskList.replaceChildren(empty);
    return;
  }

  const nodes = visible.map(buildTaskElement);
  // Atomic replacement without HTML parsing overhead
  els.taskList.replaceChildren(...nodes);
}

function renderStatsAndGroups() {
  const total = tasks.length;
  const doneCount = tasks.filter((t) => t.status === 'done').length;
  const rate = total === 0 ? 0 : Math.round((doneCount / total) * 100);

  els.statTotal.textContent = String(total);
  els.statDone.textContent = String(doneCount);
  els.statRate.textContent = `${rate}%`;
  els.progressBar.setAttribute('aria-valuenow', String(rate));
  // Pass JS state to CSS Custom Property
  document.documentElement.style.setProperty('--progress', `${rate}%`);

  const grouped = groupByCompat(tasks, (t) => t.category);
  const rows = Object.entries(CATEGORY_LABELS).map(([key, label]) => {
    const count = (grouped[key] ?? []).length;
    const li = document.createElement('li');
    li.className = 'group-row';

    const nameSpan = document.createElement('span');
    nameSpan.textContent = label;
    const countBadge = document.createElement('strong');
    countBadge.className = 'pill';
    countBadge.textContent = `${count} 筆`;

    li.append(nameSpan, countBadge);
    return li;
  });

  els.groupSummary.replaceChildren(...rows);
}

function renderAll() {
  renderStatsAndGroups();
  renderTaskList();
}

function openTaskDialog(existingTask = null) {
  els.form.reset();
  if (existingTask) {
    els.dialogTitle.textContent = '編輯學習任務';
    els.inputId.value = existingTask.id;
    els.inputTitle.value = existingTask.title;
    els.inputCategory.value = existingTask.category;
    els.inputPriority.value = String(existingTask.priority);
    els.inputStatus.value = existingTask.status;
    els.inputSnippet.value = existingTask.snippet;
  } else {
    els.dialogTitle.textContent = '新增學習任務';
    els.inputId.value = '';
    els.inputPriority.value = '3';
    els.inputStatus.value = 'todo';
  }
  els.dialog.showModal();
  els.inputTitle.focus();
}

// Event Delegation on #task-list
els.taskList.addEventListener('click', async (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;

  const itemEl = button.closest('li[data-id]');
  if (!itemEl) return;

  const { id } = itemEl.dataset;
  const { action } = button.dataset;
  const index = tasks.findIndex((t) => t.id === id);
  if (index === -1) return;

  if (action === 'toggle') {
    const current = tasks[index];
    const nextStatus = current.status === 'done' ? 'todo' : 'done';
    // Immutable single-index update using ES2023 .with()
    const nextTasks = tasks.with(index, { ...current, status: nextStatus });
    commitTasks(nextTasks, `切換狀態：${current.title}`);
    setStatus(`已將「${current.title}」標記為${STATUS_LABELS[nextStatus]}。`);
  } else if (action === 'edit') {
    openTaskDialog(tasks[index]);
  } else if (action === 'delete') {
    const target = tasks[index];
    const nextTasks = tasks.filter((t) => t.id !== id);
    commitTasks(nextTasks, `刪除任務：${target.title}`);
    setStatus(`已刪除「${target.title}」（可按上方「復原」還原）。`);
  } else if (action === 'copy') {
    const code = tasks[index].snippet.trim();
    if (!code) {
      setStatus('此任務尚未填寫程式碼片段。', true);
      return;
    }
    try {
      await navigator.clipboard.writeText(code);
      setStatus('已將程式碼片段複製到剪貼簿！');
    } catch {
      setStatus('無法存取剪貼簿（需 HTTPS 或 localhost 環境）。', true);
    }
  }
});

// Dialog Form Submit
els.form.addEventListener('submit', (event) => {
  event.preventDefault();
  const title = els.inputTitle.value.trim();
  if (!title) return;

  const payload = {
    title,
    category: els.inputCategory.value,
    priority: Math.min(5, Math.max(1, Number(els.inputPriority.value) || 3)),
    status: els.inputStatus.value,
    snippet: els.inputSnippet.value.trim(),
  };

  const editingId = els.inputId.value;
  if (editingId) {
    const idx = tasks.findIndex((t) => t.id === editingId);
    if (idx !== -1) {
      const updated = { ...tasks[idx], ...payload };
      commitTasks(tasks.with(idx, updated), `更新任務：${title}`);
      setStatus(`已更新任務「${title}」。`);
    }
  } else {
    const created = {
      id: `t-${Date.now()}`,
      ...payload,
      createdAt: Date.now(),
    };
    commitTasks([created, ...tasks], `新增任務：${title}`);
    setStatus(`已新增任務「${title}」。`);
  }
  els.dialog.close('saved');
});

els.dialog.addEventListener('close', () => {
  els.dialog.returnValue = '';
});

els.btnDialogClose.addEventListener('click', () => els.dialog.close('cancel'));
els.btnDialogCancel.addEventListener('click', () => els.dialog.close('cancel'));

// Light-dismiss fallback for browsers without native <dialog closedby="any">
if (!('closedBy' in HTMLDialogElement.prototype)) {
  const isOutside = (e, dialog) => {
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  let pressedOutside = false;
  els.dialog.addEventListener('pointerdown', (e) => {
    pressedOutside = isOutside(e, els.dialog);
  });
  els.dialog.addEventListener('pointerup', (e) => {
    if (pressedOutside && isOutside(e, els.dialog)) els.dialog.close('backdrop');
  });
}

// Toolbar & Filter Listeners
els.btnNewTask.addEventListener('click', () => openTaskDialog(null));

els.btnUndo.addEventListener('click', () => {
  if (!previousSnapshot) return;
  tasks = structuredClone(previousSnapshot);
  previousSnapshot = null;
  els.btnUndo.disabled = true;
  saveTasks(tasks);
  renderAll();
  setStatus('已透過 structuredClone() 快照復原上一步狀態。');
});

els.btnReset.addEventListener('click', () => {
  commitTasks(structuredClone(SEED_TASKS), '重設為預設種子資料');
  setStatus('已重設為預設範例任務。');
});

function bindFilterControl(el, key) {
  el.value = filters[key];
  const eventName = el.tagName === 'INPUT' ? 'input' : 'change';
  el.addEventListener(eventName, () => {
    filters[key] = el.value;
    syncFiltersToUrl();
    renderTaskList();
  });
}

bindFilterControl(els.filterQuery, 'q');
bindFilterControl(els.filterCategory, 'category');
bindFilterControl(els.filterStatus, 'status');
bindFilterControl(els.filterSort, 'sort');

// Async Fetch with AbortSignal.timeout(4000) & Graceful Offline Fallback
els.btnFetchTip.addEventListener('click', async () => {
  els.btnFetchTip.disabled = true;
  setStatus('正在透過 fetch() + AbortSignal.timeout(4000) 載入遠端範例…');

  try {
    const endpoint = 'https://jsonplaceholder.typicode.com/todos/1';
    const response = await fetch(endpoint, {
      signal: AbortSignal.timeout(4000),
      headers: { Accept: 'application/json' },
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status} ${response.statusText}`);
    }

    const remote = await response.json();
    const importedTask = {
      id: `t-remote-${Date.now()}`,
      title: `[Remote API] ${remote.title}`,
      category: 'async',
      priority: 4,
      status: remote.completed ? 'done' : 'todo',
      snippet: `// Fetched from ${endpoint}\nconst data = await response.json();`,
      createdAt: Date.now(),
    };

    els.devTipText.textContent = `遠端載入成功（HTTP ${response.status}）：已透過 AbortSignal.timeout(4000) 安全擷取 JSON 並加入清單。`;
    commitTasks([importedTask, ...tasks], '遠端載入範例任務');
    setStatus('遠端 API 載入成功！已新增一筆非同步範例任務。');
  } catch (err) {
    const isTimeout = err instanceof DOMException && err.name === 'TimeoutError';
    const fallback = OFFLINE_TIPS[offlineTipIndex % OFFLINE_TIPS.length];
    offlineTipIndex += 1;

    const localSample = {
      id: `t-offline-${Date.now()}`,
      ...fallback.sample,
      createdAt: Date.now(),
    };

    const reason = isTimeout ? '請求逾時 (TimeoutError)' : '目前為離線或跨來源受限環境';
    els.devTipText.textContent = fallback.tip;
    commitTasks([localSample, ...tasks], '離線降級載入範例');
    setStatus(`${reason}，已優雅降級載入內建 Study Sprint 範例！`, true);
  } finally {
    els.btnFetchTip.disabled = false;
  }
});

// Decoupled CustomEvent Listener for Activity Log
document.addEventListener('sprint:change', (event) => {
  const { action, total, at } = event.detail;
  const li = document.createElement('li');
  li.textContent = `[${at}] ${action}（共 ${total} 筆）`;
  els.eventLog.prepend(li);
  while (els.eventLog.children.length > 6) {
    els.eventLog.lastElementChild.remove();
  }
});

// Initial Render
renderAll();
