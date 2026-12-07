// Study Sprint Task & Snippet Tracker — Lab 05 React 18+ Implementation
// 1-to-1 Component Architecture counterpart of ../demo-vue/app.js
// Components: TaskFilterBar, TaskList, TaskItem, TaskDialog + useLocalStorage hook

import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { createRoot } from 'react-dom/client';
import htm from 'htm';

const html = htm.bind(React.createElement);

const STORAGE_KEY = 'web-lab05-react-sprint-v1';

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
    title: '以宣告式 JSX / 模板自動跳脫防禦 DOM XSS',
    category: 'dom',
    priority: 5,
    status: 'done',
    snippet: '// React 與 Vue 預設文字插值皆會自動跳脫 HTML 標籤\n<h3>{task.title}</h3>',
    createdAt: 1740000200000,
  },
  {
    id: 't-103',
    title: '以單向資料流 (Props Down, Callback Up) 拆分元件',
    category: 'events',
    priority: 4,
    status: 'todo',
    snippet: '<TaskItem task={item} onToggle={handleToggle} onDelete={handleDelete} />',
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
    tip: '離線提示 (React)：更新陣列狀態務必建立新參考（如 .with()、.filter() 或 [...prev]），直接 .push() 不會觸發重繪。',
    sample: {
      title: '檢核 React 不可變狀態更新與 useEffect 依賴陣列',
      category: 'es6',
      priority: 4,
      status: 'todo',
      snippet: 'setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, status: "done" } : t)));',
    },
  },
  {
    tip: '離線提示 (Fetch)：fetch() 遇到 HTTP 404/500 不會 reject，務必手動檢查 if (!res.ok) throw new Error(...)。',
    sample: {
      title: '補齊 fetch() 的 response.ok 錯誤檢查與 { cause } 鏈',
      category: 'async',
      priority: 5,
      status: 'doing',
      snippet: 'if (!res.ok) throw new Error(`HTTP ${res.status}`);',
    },
  },
];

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

function readFiltersFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return {
    q: params.get('q') ?? '',
    category: params.get('cat') ?? 'all',
    status: params.get('status') ?? 'all',
    sort: params.get('sort') ?? 'priority',
  };
}

// =====================================================================
// Custom Hook: useLocalStorage (React counterpart of Vue composable)
// =====================================================================
function useLocalStorage(key, initialValue) {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return structuredClone(initialValue);
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : structuredClone(initialValue);
    } catch {
      return structuredClone(initialValue);
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(storedValue));
    } catch {
      // Gracefully ignore storage quota or privacy restrictions
    }
  }, [key, storedValue]);

  return [storedValue, setStoredValue];
}

// =====================================================================
// Component 1: TaskFilterBar (Props Down, onFilterChange Callback Up)
// =====================================================================
function TaskFilterBar({ filters, onFilterChange }) {
  return html`
    <section className="controls-bar" aria-label="篩選與排序工具列">
      <label className="field">
        <span>關鍵字搜尋</span>
        <input
          type="search"
          value=${filters.q}
          onChange=${(e) => onFilterChange('q', e.target.value)}
          placeholder="搜尋標題或程式碼片段…"
        />
      </label>

      <label className="field">
        <span>主題分類</span>
        <select
          value=${filters.category}
          onChange=${(e) => onFilterChange('category', e.target.value)}
        >
          <option value="all">全部分類 (All)</option>
          <option value="es6">ES6+ Core</option>
          <option value="dom">DOM & XSS</option>
          <option value="events">Events</option>
          <option value="async">Async & Fetch</option>
        </select>
      </label>

      <label className="field">
        <span>狀態篩選</span>
        <select
          value=${filters.status}
          onChange=${(e) => onFilterChange('status', e.target.value)}
        >
          <option value="all">全部狀態 (All)</option>
          <option value="todo">待處理 (Todo)</option>
          <option value="doing">進行中 (Doing)</option>
          <option value="done">已完成 (Done)</option>
        </select>
      </label>

      <label className="field">
        <span>不可變排序 (.toSorted)</span>
        <select
          value=${filters.sort}
          onChange=${(e) => onFilterChange('sort', e.target.value)}
        >
          <option value="priority">依優先度 (高 ➔ 低)</option>
          <option value="newest">依最新建立</option>
          <option value="title">依標題字母 (A ➔ Z)</option>
        </select>
      </label>
    </section>
  `;
}

// =====================================================================
// Component 2: TaskItem (Pure Presentational Card + Action Callbacks)
// =====================================================================
function TaskItem({ task, onToggle, onEdit, onCopy, onDelete }) {
  return html`
    <li className="task-item" data-id=${task.id} data-status=${task.status}>
      <div className="task-top">
        <div>
          <h3 className="task-title">${task.title}</h3>
          <div className="task-meta">
            <span className="badge badge-cat">
              ${CATEGORY_LABELS[task.category] ?? task.category}
            </span>
            <span className="badge badge-priority">P${task.priority}</span>
            <span className="badge">
              ${STATUS_LABELS[task.status] ?? task.status}
            </span>
          </div>
        </div>
      </div>

      ${task.snippet.trim()
        ? html`<pre className="task-snippet"><code>${task.snippet}</code></pre>`
        : null}

      <div className="task-actions">
        <button
          type="button"
          className="btn-sm"
          onClick=${() => onToggle(task.id)}
        >
          ${task.status === 'done' ? '↩ 標記未完成' : '✓ 標記完成'}
        </button>
        <button
          type="button"
          className="btn-sm"
          onClick=${() => onEdit(task)}
        >
          ✎ 編輯
        </button>
        <button
          type="button"
          className="btn-sm"
          onClick=${() => onCopy(task)}
        >
          📋 複製片段
        </button>
        <button
          type="button"
          className="btn-sm btn-danger"
          onClick=${() => onDelete(task.id)}
        >
          ✕ 刪除
        </button>
      </div>
    </li>
  `;
}

// =====================================================================
// Component 3: TaskList (List Container + Empty State)
// =====================================================================
function TaskList({ tasks, onToggle, onEdit, onCopy, onDelete }) {
  return html`
    <section className="panel" aria-labelledby="list-heading">
      <div className="panel-head">
        <h2 id="list-heading">學習任務與程式筆記清單</h2>
        <span className="pill">${tasks.length} 筆</span>
      </div>

      <ul className="task-list">
        ${tasks.length === 0
          ? html`<li className="empty-state">目前沒有符合篩選條件的任務。</li>`
          : tasks.map(
              (task) => html`
                <${TaskItem}
                  key=${task.id}
                  task=${task}
                  onToggle=${onToggle}
                  onEdit=${onEdit}
                  onCopy=${onCopy}
                  onDelete=${onDelete}
                />
              `,
            )}
      </ul>
    </section>
  `;
}

// =====================================================================
// Component 4: TaskDialog (Native Modal <dialog> bridged via useRef)
// =====================================================================
function TaskDialog({ open, editingTask, onClose, onSave }) {
  const dialogRef = useRef(null);
  const titleInputRef = useRef(null);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('es6');
  const [priority, setPriority] = useState(3);
  const [status, setStatus] = useState('todo');
  const [snippet, setSnippet] = useState('');

  // Populate form whenever dialog opens or editingTask changes
  useEffect(() => {
    if (!open) return;
    if (editingTask) {
      setTitle(editingTask.title);
      setCategory(editingTask.category);
      setPriority(editingTask.priority);
      setStatus(editingTask.status);
      setSnippet(editingTask.snippet);
    } else {
      setTitle('');
      setCategory('es6');
      setPriority(3);
      setStatus('todo');
      setSnippet('');
    }
  }, [open, editingTask]);

  // Synchronize declarative `open` prop with imperative native showModal()
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      titleInputRef.current?.focus();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Light-dismiss fallback for browsers without native closedby="any"
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;

    const isOutside = (e) => {
      const r = dialog.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };

    let pressedOutside = false;
    const onPointerDown = (e) => {
      pressedOutside = isOutside(e);
    };
    const onPointerUp = (e) => {
      if (pressedOutside && isOutside(e)) dialog.close('backdrop');
    };

    dialog.addEventListener('pointerdown', onPointerDown);
    dialog.addEventListener('pointerup', onPointerUp);
    return () => {
      dialog.removeEventListener('pointerdown', onPointerDown);
      dialog.removeEventListener('pointerup', onPointerUp);
    };
  }, []);

  const handleNativeClose = () => {
    const dialog = dialogRef.current;
    if (dialog) dialog.returnValue = '';
    onClose();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;

    onSave({
      id: editingTask?.id ?? null,
      title: trimmed,
      category,
      priority: Math.min(5, Math.max(1, Number(priority) || 3)),
      status,
      snippet: snippet.trim(),
    });
  };

  return html`
    <dialog
      ref=${dialogRef}
      closedby="any"
      aria-labelledby="dialog-title"
      onClose=${handleNativeClose}
    >
      <form className="dialog-form" onSubmit=${handleSubmit}>
        <div className="dialog-head">
          <h1 id="dialog-title">
            ${editingTask ? '編輯學習任務' : '新增學習任務'}
          </h1>
          <button
            type="button"
            className="icon-btn"
            aria-label="關閉視窗"
            onClick=${onClose}
          >
            ✕
          </button>
        </div>

        <label className="field">
          <span>任務標題 (必填，可輸入 &lt;img src=x onerror=alert(1)&gt; 測試 XSS 防護)</span>
          <input
            ref=${titleInputRef}
            type="text"
            required
            maxLength="100"
            value=${title}
            onChange=${(e) => setTitle(e.target.value)}
            placeholder="例如：對照 React useMemo 與 Vue computed 機制"
          />
        </label>

        <div className="form-row">
          <label className="field">
            <span>主題分類</span>
            <select
              value=${category}
              onChange=${(e) => setCategory(e.target.value)}
            >
              <option value="es6">ES6+ Core</option>
              <option value="dom">DOM & XSS</option>
              <option value="events">Events</option>
              <option value="async">Async & Fetch</option>
            </select>
          </label>

          <label className="field">
            <span>優先度 (1-5)</span>
            <input
              type="number"
              min="1"
              max="5"
              required
              value=${priority}
              onChange=${(e) => setPriority(e.target.value)}
            />
          </label>

          <label className="field">
            <span>目前狀態</span>
            <select
              value=${status}
              onChange=${(e) => setStatus(e.target.value)}
            >
              <option value="todo">待處理 (Todo)</option>
              <option value="doing">進行中 (Doing)</option>
              <option value="done">已完成 (Done)</option>
            </select>
          </label>
        </div>

        <label className="field">
          <span>程式碼筆記片段 (Code Snippet，純文字安全儲存)</span>
          <textarea
            rows="4"
            value=${snippet}
            onChange=${(e) => setSnippet(e.target.value)}
            placeholder="const visible = useMemo(() => ..., [tasks, filters]);"
          />
        </label>

        <div className="dialog-actions">
          <button type="button" className="btn btn-ghost" onClick=${onClose}>
            取消 / Cancel
          </button>
          <button type="submit" className="btn btn-primary">
            儲存任務 / Save
          </button>
        </div>
      </form>
    </dialog>
  `;
}

// =====================================================================
// Root Component: App (Single Source of Truth + Derived State)
// =====================================================================
function App() {
  const [tasks, setTasks] = useLocalStorage(STORAGE_KEY, SEED_TASKS);
  const [previousSnapshot, setPreviousSnapshot] = useState(null);
  const [filters, setFilters] = useState(readFiltersFromUrl);
  const [statusMsg, setStatusMsg] = useState({
    text: 'React 18+ 就緒：體驗 Virtual DOM 宣告式渲染、useMemo 衍生狀態與單向資料流。',
    isWarn: false,
  });
  const [devTip, setDevTip] = useState(
    '點擊上方「載入遠端範例」以體驗 async/await 搭配 AbortSignal.timeout(4000) 與離線容錯降級。',
  );
  const [isFetching, setIsFetching] = useState(false);
  const [logs, setLogs] = useState([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const offlineIdxRef = useRef(0);
  const tasksRef = useRef(tasks);
  tasksRef.current = tasks;

  // Derived State (useMemo): statistics & category grouping
  const stats = useMemo(() => {
    const total = tasks.length;
    const done = tasks.filter((t) => t.status === 'done').length;
    const rate = total === 0 ? 0 : Math.round((done / total) * 100);
    return { total, done, rate };
  }, [tasks]);

  const groupRows = useMemo(() => {
    const grouped = groupByCompat(tasks, (t) => t.category);
    return Object.entries(CATEGORY_LABELS).map(([key, label]) => ({
      key,
      label,
      count: (grouped[key] ?? []).length,
    }));
  }, [tasks]);

  const visibleTasks = useMemo(() => {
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

    if (filters.sort === 'newest') {
      return filtered.toSorted((a, b) => b.createdAt - a.createdAt);
    }
    if (filters.sort === 'title') {
      return filtered.toSorted((a, b) => a.title.localeCompare(b.title, 'zh-Hant'));
    }
    return filtered.toSorted((a, b) => b.priority - a.priority || b.createdAt - a.createdAt);
  }, [tasks, filters]);

  // Side Effect 1: Sync progress percentage to CSS custom property
  useEffect(() => {
    document.documentElement.style.setProperty('--progress', `${stats.rate}%`);
  }, [stats.rate]);

  // Side Effect 2: Sync active filters to URLSearchParams
  useEffect(() => {
    const params = new URLSearchParams();
    if (filters.q.trim()) params.set('q', filters.q.trim());
    if (filters.category !== 'all') params.set('cat', filters.category);
    if (filters.status !== 'all') params.set('status', filters.status);
    if (filters.sort !== 'priority') params.set('sort', filters.sort);

    const qs = params.toString();
    const nextUrl = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
    try {
      window.history.replaceState(null, '', nextUrl);
    } catch {
      // Ignore history restrictions under file://
    }
  }, [filters]);

  const commitTasks = useCallback(
    (updater, actionLabel) => {
      const current = tasksRef.current;
      const next = typeof updater === 'function' ? updater(current) : updater;
      setPreviousSnapshot(structuredClone(current));
      setTasks(next);
      const at = new Date().toLocaleTimeString();
      setLogs((prevLogs) => [
        `[${at}] ${actionLabel}（共 ${next.length} 筆）`,
        ...prevLogs.slice(0, 5),
      ]);
    },
    [setTasks],
  );

  const handleFilterChange = useCallback((key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }, []);

  const handleToggle = useCallback(
    (id) => {
      const target = tasks.find((t) => t.id === id);
      if (!target) return;
      const nextStatus = target.status === 'done' ? 'todo' : 'done';
      commitTasks(
        (prev) => prev.map((t) => (t.id === id ? { ...t, status: nextStatus } : t)),
        `切換狀態：${target.title}`,
      );
      setStatusMsg({
        text: `已將「${target.title}」標記為${STATUS_LABELS[nextStatus]}。`,
        isWarn: false,
      });
    },
    [tasks, commitTasks],
  );

  const handleEdit = useCallback((task) => {
    setEditingTask(task);
    setDialogOpen(true);
  }, []);

  const handleDelete = useCallback(
    (id) => {
      const target = tasks.find((t) => t.id === id);
      if (!target) return;
      commitTasks((prev) => prev.filter((t) => t.id !== id), `刪除任務：${target.title}`);
      setStatusMsg({
        text: `已刪除「${target.title}」（可按上方「復原」還原）。`,
        isWarn: false,
      });
    },
    [tasks, commitTasks],
  );

  const handleCopy = useCallback(async (task) => {
    const code = task.snippet.trim();
    if (!code) {
      setStatusMsg({ text: '此任務尚未填寫程式碼片段。', isWarn: true });
      return;
    }
    try {
      await navigator.clipboard.writeText(code);
      setStatusMsg({ text: '已將程式碼片段複製到剪貼簿！', isWarn: false });
    } catch {
      setStatusMsg({ text: '無法存取剪貼簿（需 HTTPS 或 localhost 環境）。', isWarn: true });
    }
  }, []);

  const handleSaveTask = useCallback(
    (payload) => {
      if (payload.id) {
        commitTasks(
          (prev) => prev.map((t) => (t.id === payload.id ? { ...t, ...payload } : t)),
          `更新任務：${payload.title}`,
        );
        setStatusMsg({ text: `已更新任務「${payload.title}」。`, isWarn: false });
      } else {
        const created = {
          id: `t-${Date.now()}`,
          title: payload.title,
          category: payload.category,
          priority: payload.priority,
          status: payload.status,
          snippet: payload.snippet,
          createdAt: Date.now(),
        };
        commitTasks((prev) => [created, ...prev], `新增任務：${payload.title}`);
        setStatusMsg({ text: `已新增任務「${payload.title}」。`, isWarn: false });
      }
      setDialogOpen(false);
      setEditingTask(null);
    },
    [commitTasks],
  );

  const handleUndo = () => {
    if (!previousSnapshot) return;
    setTasks(structuredClone(previousSnapshot));
    setPreviousSnapshot(null);
    setStatusMsg({ text: '已透過 structuredClone() 快照復原上一步狀態。', isWarn: false });
  };

  const handleReset = () => {
    commitTasks(structuredClone(SEED_TASKS), '重設為預設種子資料');
    setStatusMsg({ text: '已重設為預設範例任務。', isWarn: false });
  };

  const handleFetchTip = async () => {
    setIsFetching(true);
    setStatusMsg({
      text: '正在透過 fetch() + AbortSignal.timeout(4000) 載入遠端範例…',
      isWarn: false,
    });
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
      const imported = {
        id: `t-remote-${Date.now()}`,
        title: `[Remote API] ${remote.title}`,
        category: 'async',
        priority: 4,
        status: remote.completed ? 'done' : 'todo',
        snippet: `// Fetched from ${endpoint}\nconst data = await response.json();`,
        createdAt: Date.now(),
      };
      setDevTip(
        `遠端載入成功（HTTP ${response.status}）：已透過 AbortSignal.timeout(4000) 安全擷取 JSON 並更新 React 狀態。`,
      );
      commitTasks((prev) => [imported, ...prev], '遠端載入範例任務');
      setStatusMsg({ text: '遠端 API 載入成功！已新增一筆非同步範例任務。', isWarn: false });
    } catch (err) {
      const isTimeout = err instanceof DOMException && err.name === 'TimeoutError';
      const fallback = OFFLINE_TIPS[offlineIdxRef.current % OFFLINE_TIPS.length];
      offlineIdxRef.current += 1;

      const localSample = {
        id: `t-offline-${Date.now()}`,
        ...fallback.sample,
        createdAt: Date.now(),
      };
      const reason = isTimeout ? '請求逾時 (TimeoutError)' : '目前為離線或跨來源受限環境';
      setDevTip(fallback.tip);
      commitTasks((prev) => [localSample, ...prev], '離線降級載入範例');
      setStatusMsg({
        text: `${reason}，已優雅降級載入內建 Study Sprint 範例！`,
        isWarn: true,
      });
    } finally {
      setIsFetching(false);
    }
  };

  return html`
    <div className="app-shell">
      <header className="app-header">
        <div className="container header-inner">
          <div>
            <div className="eyebrow-row">
              <p className="eyebrow">Web Programming · Lab 05 Dual Demo</p>
              <span className="fw-badge">⚛️ React 18+ (Hooks &amp; VDOM)</span>
              <a className="fw-switch-link" href="../demo-vue/index.html">
                ⇄ 切換對照 Vue 3 版
              </a>
            </div>
            <h1>Study Sprint Task &amp; Snippet Tracker</h1>
            <p className="subtitle">
              宣告式元件樹：<code>TaskFilterBar</code> / <code>TaskList</code> /
              <code>TaskItem</code> / <code>TaskDialog</code> + <code>useLocalStorage</code>
            </p>
          </div>
          <div className="header-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick=${() => {
                setEditingTask(null);
                setDialogOpen(true);
              }}
            >
              + 新增任務 / Add Task
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              disabled=${isFetching}
              onClick=${handleFetchTip}
            >
              ⚡ 載入遠端範例 / Fetch Tip
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              disabled=${!previousSnapshot}
              onClick=${handleUndo}
            >
              ↩ 復原 / Undo
            </button>
          </div>
        </div>
      </header>

      <main className="container app-main">
        <section className="stats-grid" aria-label="學習進度統計">
          <article className="stat-card">
            <span className="stat-label">總任務數 / Total</span>
            <strong className="stat-value">${stats.total}</strong>
          </article>
          <article className="stat-card">
            <span className="stat-label">已完成 / Completed</span>
            <strong className="stat-value">${stats.done}</strong>
          </article>
          <article className="stat-card">
            <div className="progress-head">
              <span className="stat-label">完成率 / Sprint Progress</span>
              <strong>${stats.rate}%</strong>
            </div>
            <div
              className="progress-track"
              role="progressbar"
              aria-valuemin="0"
              aria-valuemax="100"
              aria-valuenow=${stats.rate}
            >
              <div className="progress-fill"></div>
            </div>
          </article>
        </section>

        <div
          className=${`status-banner${statusMsg.isWarn ? ' is-warn' : ''}`}
          role="status"
          aria-live="polite"
        >
          ${statusMsg.text}
        </div>

        <${TaskFilterBar} filters=${filters} onFilterChange=${handleFilterChange} />

        <div className="workspace-grid">
          <${TaskList}
            tasks=${visibleTasks}
            onToggle=${handleToggle}
            onEdit=${handleEdit}
            onCopy=${handleCopy}
            onDelete=${handleDelete}
          />

          <aside className="sidebar">
            <section className="panel" aria-labelledby="group-heading">
              <div className="panel-head">
                <h2 id="group-heading">分類統計 (useMemo + groupBy)</h2>
              </div>
              <ul className="group-summary">
                ${groupRows.map(
                  (row) => html`
                    <li key=${row.key} className="group-row">
                      <span>${row.label}</span>
                      <strong className="pill">${row.count} 筆</strong>
                    </li>
                  `,
                )}
              </ul>
            </section>

            <section className="panel" aria-labelledby="tip-heading">
              <div className="panel-head">
                <h2 id="tip-heading">非同步開發提示 (Fetch API)</h2>
              </div>
              <p className="tip-text">${devTip}</p>
            </section>

            <section className="panel" aria-labelledby="log-heading">
              <div className="panel-head">
                <h2 id="log-heading">狀態異動日誌</h2>
                <button type="button" className="btn-link" onClick=${handleReset}>
                  重設預設資料
                </button>
              </div>
              <ul className="event-log">
                ${logs.length === 0
                  ? html`<li>尚無異動紀錄，試著切換狀態或新增任務。</li>`
                  : logs.map((entry, idx) => html`<li key=${idx}>${entry}</li>`)}
              </ul>
            </section>
          </aside>
        </div>
      </main>

      <footer className="app-footer">
        <div className="container">
          <span>逢甲大學資訊工程學系 · 網頁程式設計 (Web Programming) Lab 05</span>
          <span>React 18+ ESM · Zero Build Step · 1:1 Vue 3 Counterpart</span>
        </div>
      </footer>

      <${TaskDialog}
        open=${dialogOpen}
        editingTask=${editingTask}
        onClose=${() => {
          setDialogOpen(false);
          setEditingTask(null);
        }}
        onSave=${handleSaveTask}
      />
    </div>
  `;
}

createRoot(document.getElementById('root')).render(html`<${App} />`);
