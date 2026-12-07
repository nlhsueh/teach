// Study Sprint Task & Snippet Tracker — Lab 05 Vue 3 Composition API Implementation
// 1-to-1 Component Architecture counterpart of ../demo-react/app.js
// Components: TaskFilterBar, TaskList, TaskItem, TaskDialog + useLocalStorage composable

import {
  createApp,
  defineComponent,
  ref,
  computed,
  watch,
  watchEffect,
  onMounted,
  onBeforeUnmount,
} from 'vue';

const STORAGE_KEY = 'web-lab05-vue-sprint-v1';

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
    snippet: '<!-- Vue 雙大括號 {{ }} 會將內容視為純文字，自動防禦 DOM XSS -->\n<h3>{{ task.title }}</h3>',
    createdAt: 1740000200000,
  },
  {
    id: 't-103',
    title: '以單向資料流 (Props Down, Emit Up) 拆分元件',
    category: 'events',
    priority: 4,
    status: 'todo',
    snippet: '<TaskItem :task="item" @toggle="handleToggle" @delete="handleDelete" />',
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
    tip: '離線提示 (Vue 3)：不要直接解構 reactive() 物件，否則會失去 Proxy 響應性追蹤；請優先使用 ref() 或 toRefs()。',
    sample: {
      title: '使用 ref() 與 computed() 自動追蹤響應式相依性',
      category: 'es6',
      priority: 4,
      status: 'todo',
      snippet: 'const doneCount = computed(() => tasks.value.filter((t) => t.status === "done").length);',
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
// Composable: useLocalStorage (Vue 3 counterpart of React Custom Hook)
// =====================================================================
function useLocalStorage(key, initialValue) {
  const load = () => {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return structuredClone(initialValue);
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : structuredClone(initialValue);
    } catch {
      return structuredClone(initialValue);
    }
  };

  const state = ref(load());

  watch(
    state,
    (next) => {
      try {
        localStorage.setItem(key, JSON.stringify(next));
      } catch {
        // Gracefully ignore storage quota or privacy restrictions
      }
    },
    { deep: true },
  );

  return state;
}

// =====================================================================
// Component 1: TaskFilterBar (Props Down, update-filter Emit Up)
// =====================================================================
const TaskFilterBar = defineComponent({
  name: 'TaskFilterBar',
  props: {
    filters: { type: Object, required: true },
  },
  emits: ['update-filter'],
  setup(props, { emit }) {
    const onInput = (key, event) => {
      emit('update-filter', key, event.target.value);
    };
    return { onInput };
  },
  template: `
    <section class="controls-bar" aria-label="篩選與排序工具列">
      <label class="field">
        <span>關鍵字搜尋</span>
        <input
          type="search"
          :value="filters.q"
          @input="onInput('q', $event)"
          placeholder="搜尋標題或程式碼片段…"
        />
      </label>

      <label class="field">
        <span>主題分類</span>
        <select :value="filters.category" @change="onInput('category', $event)">
          <option value="all">全部分類 (All)</option>
          <option value="es6">ES6+ Core</option>
          <option value="dom">DOM &amp; XSS</option>
          <option value="events">Events</option>
          <option value="async">Async &amp; Fetch</option>
        </select>
      </label>

      <label class="field">
        <span>狀態篩選</span>
        <select :value="filters.status" @change="onInput('status', $event)">
          <option value="all">全部狀態 (All)</option>
          <option value="todo">待處理 (Todo)</option>
          <option value="doing">進行中 (Doing)</option>
          <option value="done">已完成 (Done)</option>
        </select>
      </label>

      <label class="field">
        <span>不可變排序 (.toSorted)</span>
        <select :value="filters.sort" @change="onInput('sort', $event)">
          <option value="priority">依優先度 (高 ➔ 低)</option>
          <option value="newest">依最新建立</option>
          <option value="title">依標題字母 (A ➔ Z)</option>
        </select>
      </label>
    </section>
  `,
});

// =====================================================================
// Component 2: TaskItem (Pure Presentational Card + Emitted Events)
// =====================================================================
const TaskItem = defineComponent({
  name: 'TaskItem',
  props: {
    task: { type: Object, required: true },
  },
  emits: ['toggle', 'edit', 'copy', 'delete'],
  setup() {
    return { CATEGORY_LABELS, STATUS_LABELS };
  },
  template: `
    <li class="task-item" :data-id="task.id" :data-status="task.status">
      <div class="task-top">
        <div>
          <h3 class="task-title">{{ task.title }}</h3>
          <div class="task-meta">
            <span class="badge badge-cat">
              {{ CATEGORY_LABELS[task.category] ?? task.category }}
            </span>
            <span class="badge badge-priority">P{{ task.priority }}</span>
            <span class="badge">
              {{ STATUS_LABELS[task.status] ?? task.status }}
            </span>
          </div>
        </div>
      </div>

      <pre v-if="task.snippet.trim()" class="task-snippet"><code>{{ task.snippet }}</code></pre>

      <div class="task-actions">
        <button type="button" class="btn-sm" @click="$emit('toggle', task.id)">
          {{ task.status === 'done' ? '↩ 標記未完成' : '✓ 標記完成' }}
        </button>
        <button type="button" class="btn-sm" @click="$emit('edit', task)">
          ✎ 編輯
        </button>
        <button type="button" class="btn-sm" @click="$emit('copy', task)">
          📋 複製片段
        </button>
        <button type="button" class="btn-sm btn-danger" @click="$emit('delete', task.id)">
          ✕ 刪除
        </button>
      </div>
    </li>
  `,
});

// =====================================================================
// Component 3: TaskList (List Container + Empty State)
// =====================================================================
const TaskList = defineComponent({
  name: 'TaskList',
  components: { TaskItem },
  props: {
    tasks: { type: Array, required: true },
  },
  emits: ['toggle', 'edit', 'copy', 'delete'],
  template: `
    <section class="panel" aria-labelledby="list-heading">
      <div class="panel-head">
        <h2 id="list-heading">學習任務與程式筆記清單</h2>
        <span class="pill">{{ tasks.length }} 筆</span>
      </div>

      <ul class="task-list">
        <li v-if="tasks.length === 0" class="empty-state">
          目前沒有符合篩選條件的任務。
        </li>
        <TaskItem
          v-for="task in tasks"
          :key="task.id"
          :task="task"
          @toggle="$emit('toggle', $event)"
          @edit="$emit('edit', $event)"
          @copy="$emit('copy', $event)"
          @delete="$emit('delete', $event)"
        />
      </ul>
    </section>
  `,
});

// =====================================================================
// Component 4: TaskDialog (Native Modal <dialog> bridged via template ref)
// =====================================================================
const TaskDialog = defineComponent({
  name: 'TaskDialog',
  props: {
    open: { type: Boolean, required: true },
    editingTask: { type: Object, default: null },
  },
  emits: ['close', 'save'],
  setup(props, { emit }) {
    const dialogRef = ref(null);
    const titleInputRef = ref(null);

    const title = ref('');
    const category = ref('es6');
    const priority = ref(3);
    const status = ref('todo');
    const snippet = ref('');

    // Synchronize form fields & native showModal() when `open` changes
    watch(
      () => [props.open, props.editingTask],
      ([isOpen, task]) => {
        const dialog = dialogRef.value;
        if (isOpen) {
          if (task) {
            title.value = task.title;
            category.value = task.category;
            priority.value = task.priority;
            status.value = task.status;
            snippet.value = task.snippet;
          } else {
            title.value = '';
            category.value = 'es6';
            priority.value = 3;
            status.value = 'todo';
            snippet.value = '';
          }
          if (dialog && !dialog.open) {
            dialog.showModal();
            titleInputRef.value?.focus();
          }
        } else if (dialog && dialog.open) {
          dialog.close();
        }
      },
    );

    // Light-dismiss fallback for browsers without native closedby="any"
    let cleanupFallback = null;
    onMounted(() => {
      const dialog = dialogRef.value;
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
      cleanupFallback = () => {
        dialog.removeEventListener('pointerdown', onPointerDown);
        dialog.removeEventListener('pointerup', onPointerUp);
      };
    });

    onBeforeUnmount(() => {
      if (cleanupFallback) cleanupFallback();
    });

    const handleNativeClose = () => {
      if (dialogRef.value) dialogRef.value.returnValue = '';
      emit('close');
    };

    const handleSubmit = () => {
      const trimmed = title.value.trim();
      if (!trimmed) return;
      emit('save', {
        id: props.editingTask?.id ?? null,
        title: trimmed,
        category: category.value,
        priority: Math.min(5, Math.max(1, Number(priority.value) || 3)),
        status: status.value,
        snippet: snippet.value.trim(),
      });
    };

    return {
      dialogRef,
      titleInputRef,
      title,
      category,
      priority,
      status,
      snippet,
      handleNativeClose,
      handleSubmit,
    };
  },
  template: `
    <dialog
      ref="dialogRef"
      closedby="any"
      aria-labelledby="dialog-title"
      @close="handleNativeClose"
    >
      <form class="dialog-form" @submit.prevent="handleSubmit">
        <div class="dialog-head">
          <h1 id="dialog-title">
            {{ editingTask ? '編輯學習任務' : '新增學習任務' }}
          </h1>
          <button
            type="button"
            class="icon-btn"
            aria-label="關閉視窗"
            @click="$emit('close')"
          >
            ✕
          </button>
        </div>

        <label class="field">
          <span>任務標題 (必填，可輸入 &lt;img src=x onerror=alert(1)&gt; 測試 XSS 防護)</span>
          <input
            ref="titleInputRef"
            type="text"
            required
            maxlength="100"
            v-model="title"
            placeholder="例如：對照 Vue computed 與 React useMemo 機制"
          />
        </label>

        <div class="form-row">
          <label class="field">
            <span>主題分類</span>
            <select v-model="category">
              <option value="es6">ES6+ Core</option>
              <option value="dom">DOM &amp; XSS</option>
              <option value="events">Events</option>
              <option value="async">Async &amp; Fetch</option>
            </select>
          </label>

          <label class="field">
            <span>優先度 (1-5)</span>
            <input type="number" min="1" max="5" required v-model.number="priority" />
          </label>

          <label class="field">
            <span>目前狀態</span>
            <select v-model="status">
              <option value="todo">待處理 (Todo)</option>
              <option value="doing">進行中 (Doing)</option>
              <option value="done">已完成 (Done)</option>
            </select>
          </label>
        </div>

        <label class="field">
          <span>程式碼筆記片段 (Code Snippet，純文字安全儲存)</span>
          <textarea
            rows="4"
            v-model="snippet"
            placeholder="const visible = computed(() => ...);"
          ></textarea>
        </label>

        <div class="dialog-actions">
          <button type="button" class="btn btn-ghost" @click="$emit('close')">
            取消 / Cancel
          </button>
          <button type="submit" class="btn btn-primary">
            儲存任務 / Save
          </button>
        </div>
      </form>
    </dialog>
  `,
});

// =====================================================================
// Root Component: App (Vue 3 Composition API + Proxy Reactivity)
// =====================================================================
const App = defineComponent({
  name: 'App',
  components: { TaskFilterBar, TaskList, TaskDialog },
  setup() {
    const tasks = useLocalStorage(STORAGE_KEY, SEED_TASKS);
    const previousSnapshot = ref(null);
    const filters = ref(readFiltersFromUrl());
    const statusMsg = ref({
      text: 'Vue 3 Composition API 就緒：體驗 ES6 Proxy 細粒度響應、computed 自動追蹤與單向資料流。',
      isWarn: false,
    });
    const devTip = ref(
      '點擊上方「載入遠端範例」以體驗 async/await 搭配 AbortSignal.timeout(4000) 與離線容錯降級。',
    );
    const isFetching = ref(false);
    const logs = ref([]);
    const dialogOpen = ref(false);
    const editingTask = ref(null);
    let offlineTipIndex = 0;

    // Derived State (computed): auto-tracks reactive dependencies
    const stats = computed(() => {
      const total = tasks.value.length;
      const done = tasks.value.filter((t) => t.status === 'done').length;
      const rate = total === 0 ? 0 : Math.round((done / total) * 100);
      return { total, done, rate };
    });

    const groupRows = computed(() => {
      const grouped = groupByCompat(tasks.value, (t) => t.category);
      return Object.entries(CATEGORY_LABELS).map(([key, label]) => ({
        key,
        label,
        count: (grouped[key] ?? []).length,
      }));
    });

    const visibleTasks = computed(() => {
      const f = filters.value;
      const keyword = f.q.trim().toLowerCase();
      const filtered = tasks.value.filter((item) => {
        const matchCat = f.category === 'all' || item.category === f.category;
        const matchStatus = f.status === 'all' || item.status === f.status;
        const matchText =
          !keyword ||
          item.title.toLowerCase().includes(keyword) ||
          item.snippet.toLowerCase().includes(keyword);
        return matchCat && matchStatus && matchText;
      });

      if (f.sort === 'newest') {
        return filtered.toSorted((a, b) => b.createdAt - a.createdAt);
      }
      if (f.sort === 'title') {
        return filtered.toSorted((a, b) => a.title.localeCompare(b.title, 'zh-Hant'));
      }
      return filtered.toSorted((a, b) => b.priority - a.priority || b.createdAt - a.createdAt);
    });

    // Side Effect 1: watchEffect automatically tracks stats.value.rate
    watchEffect(() => {
      document.documentElement.style.setProperty('--progress', `${stats.value.rate}%`);
    });

    // Side Effect 2: watchEffect automatically syncs filters to URLSearchParams
    watchEffect(() => {
      const f = filters.value;
      const params = new URLSearchParams();
      if (f.q.trim()) params.set('q', f.q.trim());
      if (f.category !== 'all') params.set('cat', f.category);
      if (f.status !== 'all') params.set('status', f.status);
      if (f.sort !== 'priority') params.set('sort', f.sort);

      const qs = params.toString();
      const nextUrl = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
      try {
        window.history.replaceState(null, '', nextUrl);
      } catch {
        // Ignore history restrictions under file://
      }
    });

    const commitTasks = (nextTasks, actionLabel) => {
      // Unwrap Vue Proxy before structuredClone (structuredClone rejects Proxy)
      previousSnapshot.value = structuredClone(tasks.value.map((t) => ({ ...t })));
      tasks.value = nextTasks;
      const at = new Date().toLocaleTimeString();
      logs.value = [`[${at}] ${actionLabel}（共 ${nextTasks.length} 筆）`, ...logs.value.slice(0, 5)];
    };

    const handleFilterChange = (key, value) => {
      filters.value = { ...filters.value, [key]: value };
    };

    const handleToggle = (id) => {
      const index = tasks.value.findIndex((t) => t.id === id);
      if (index === -1) return;
      const current = tasks.value[index];
      const nextStatus = current.status === 'done' ? 'todo' : 'done';
      const nextTasks = tasks.value.with(index, { ...current, status: nextStatus });
      commitTasks(nextTasks, `切換狀態：${current.title}`);
      statusMsg.value = {
        text: `已將「${current.title}」標記為${STATUS_LABELS[nextStatus]}。`,
        isWarn: false,
      };
    };

    const handleEdit = (task) => {
      editingTask.value = { ...task };
      dialogOpen.value = true;
    };

    const handleDelete = (id) => {
      const target = tasks.value.find((t) => t.id === id);
      if (!target) return;
      commitTasks(
        tasks.value.filter((t) => t.id !== id),
        `刪除任務：${target.title}`,
      );
      statusMsg.value = {
        text: `已刪除「${target.title}」（可按上方「復原」還原）。`,
        isWarn: false,
      };
    };

    const handleCopy = async (task) => {
      const code = task.snippet.trim();
      if (!code) {
        statusMsg.value = { text: '此任務尚未填寫程式碼片段。', isWarn: true };
        return;
      }
      try {
        await navigator.clipboard.writeText(code);
        statusMsg.value = { text: '已將程式碼片段複製到剪貼簿！', isWarn: false };
      } catch {
        statusMsg.value = {
          text: '無法存取剪貼簿（需 HTTPS 或 localhost 環境）。',
          isWarn: true,
        };
      }
    };

    const handleSaveTask = (payload) => {
      if (payload.id) {
        const idx = tasks.value.findIndex((t) => t.id === payload.id);
        if (idx !== -1) {
          const updated = { ...tasks.value[idx], ...payload };
          commitTasks(tasks.value.with(idx, updated), `更新任務：${payload.title}`);
          statusMsg.value = { text: `已更新任務「${payload.title}」。`, isWarn: false };
        }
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
        commitTasks([created, ...tasks.value], `新增任務：${payload.title}`);
        statusMsg.value = { text: `已新增任務「${payload.title}」。`, isWarn: false };
      }
      dialogOpen.value = false;
      editingTask.value = null;
    };

    const handleUndo = () => {
      if (!previousSnapshot.value) return;
      tasks.value = structuredClone(previousSnapshot.value.map((t) => ({ ...t })));
      previousSnapshot.value = null;
      statusMsg.value = { text: '已透過 structuredClone() 快照復原上一步狀態。', isWarn: false };
    };

    const handleReset = () => {
      commitTasks(structuredClone(SEED_TASKS), '重設為預設種子資料');
      statusMsg.value = { text: '已重設為預設範例任務。', isWarn: false };
    };

    const openNewDialog = () => {
      editingTask.value = null;
      dialogOpen.value = true;
    };

    const closeDialog = () => {
      dialogOpen.value = false;
      editingTask.value = null;
    };

    const handleFetchTip = async () => {
      isFetching.value = true;
      statusMsg.value = {
        text: '正在透過 fetch() + AbortSignal.timeout(4000) 載入遠端範例…',
        isWarn: false,
      };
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
        devTip.value = `遠端載入成功（HTTP ${response.status}）：已透過 AbortSignal.timeout(4000) 安全擷取 JSON 並更新 Vue 3 響應狀態。`;
        commitTasks([imported, ...tasks.value], '遠端載入範例任務');
        statusMsg.value = { text: '遠端 API 載入成功！已新增一筆非同步範例任務。', isWarn: false };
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
        devTip.value = fallback.tip;
        commitTasks([localSample, ...tasks.value], '離線降級載入範例');
        statusMsg.value = {
          text: `${reason}，已優雅降級載入內建 Study Sprint 範例！`,
          isWarn: true,
        };
      } finally {
        isFetching.value = false;
      }
    };

    return {
      tasks,
      previousSnapshot,
      filters,
      statusMsg,
      devTip,
      isFetching,
      logs,
      dialogOpen,
      editingTask,
      stats,
      groupRows,
      visibleTasks,
      handleFilterChange,
      handleToggle,
      handleEdit,
      handleDelete,
      handleCopy,
      handleSaveTask,
      handleUndo,
      handleReset,
      openNewDialog,
      closeDialog,
      handleFetchTip,
    };
  },
  template: `
    <div class="app-shell">
      <header class="app-header">
        <div class="container header-inner">
          <div>
            <div class="eyebrow-row">
              <p class="eyebrow">Web Programming · Lab 05 Dual Demo</p>
              <span class="fw-badge">💚 Vue 3 (Composition API &amp; Proxy)</span>
              <a class="fw-switch-link" href="../demo-react/index.html">
                ⇄ 切換對照 React 版
              </a>
            </div>
            <h1>Study Sprint Task &amp; Snippet Tracker</h1>
            <p class="subtitle">
              宣告式元件樹：<code>TaskFilterBar</code> / <code>TaskList</code> /
              <code>TaskItem</code> / <code>TaskDialog</code> + <code>useLocalStorage</code>
            </p>
          </div>
          <div class="header-actions">
            <button type="button" class="btn btn-primary" @click="openNewDialog">
              + 新增任務 / Add Task
            </button>
            <button
              type="button"
              class="btn btn-secondary"
              :disabled="isFetching"
              @click="handleFetchTip"
            >
              ⚡ 載入遠端範例 / Fetch Tip
            </button>
            <button
              type="button"
              class="btn btn-ghost"
              :disabled="!previousSnapshot"
              @click="handleUndo"
            >
              ↩ 復原 / Undo
            </button>
          </div>
        </div>
      </header>

      <main class="container app-main">
        <section class="stats-grid" aria-label="學習進度統計">
          <article class="stat-card">
            <span class="stat-label">總任務數 / Total</span>
            <strong class="stat-value">{{ stats.total }}</strong>
          </article>
          <article class="stat-card">
            <span class="stat-label">已完成 / Completed</span>
            <strong class="stat-value">{{ stats.done }}</strong>
          </article>
          <article class="stat-card">
            <div class="progress-head">
              <span class="stat-label">完成率 / Sprint Progress</span>
              <strong>{{ stats.rate }}%</strong>
            </div>
            <div
              class="progress-track"
              role="progressbar"
              aria-valuemin="0"
              aria-valuemax="100"
              :aria-valuenow="stats.rate"
            >
              <div class="progress-fill"></div>
            </div>
          </article>
        </section>

        <div
          :class="['status-banner', { 'is-warn': statusMsg.isWarn }]"
          role="status"
          aria-live="polite"
        >
          {{ statusMsg.text }}
        </div>

        <TaskFilterBar :filters="filters" @update-filter="handleFilterChange" />

        <div class="workspace-grid">
          <TaskList
            :tasks="visibleTasks"
            @toggle="handleToggle"
            @edit="handleEdit"
            @copy="handleCopy"
            @delete="handleDelete"
          />

          <aside class="sidebar">
            <section class="panel" aria-labelledby="group-heading">
              <div class="panel-head">
                <h2 id="group-heading">分類統計 (computed + groupBy)</h2>
              </div>
              <ul class="group-summary">
                <li v-for="row in groupRows" :key="row.key" class="group-row">
                  <span>{{ row.label }}</span>
                  <strong class="pill">{{ row.count }} 筆</strong>
                </li>
              </ul>
            </section>

            <section class="panel" aria-labelledby="tip-heading">
              <div class="panel-head">
                <h2 id="tip-heading">非同步開發提示 (Fetch API)</h2>
              </div>
              <p class="tip-text">{{ devTip }}</p>
            </section>

            <section class="panel" aria-labelledby="log-heading">
              <div class="panel-head">
                <h2 id="log-heading">狀態異動日誌</h2>
                <button type="button" class="btn-link" @click="handleReset">
                  重設預設資料
                </button>
              </div>
              <ul class="event-log">
                <li v-if="logs.length === 0">尚無異動紀錄，試著切換狀態或新增任務。</li>
                <li v-for="(entry, idx) in logs" :key="idx">{{ entry }}</li>
              </ul>
            </section>
          </aside>
        </div>
      </main>

      <footer class="app-footer">
        <div class="container">
          <span>逢甲大學資訊工程學系 · 網頁程式設計 (Web Programming) Lab 05</span>
          <span>Vue 3 Composition API ESM · Zero Build Step · 1:1 React Counterpart</span>
        </div>
      </footer>

      <TaskDialog
        :open="dialogOpen"
        :editing-task="editingTask"
        @close="closeDialog"
        @save="handleSaveTask"
      />
    </div>
  `,
});

createApp(App).mount('#app');
