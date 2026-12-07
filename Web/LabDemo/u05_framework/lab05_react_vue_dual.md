# Lab 05：現代前端框架雙語實戰（React 18+ ⇄ Vue 3 Composition API）

> **課程名稱**：網頁程式設計 (Web Programming)
> **授課教師**：薛念林 教授（逢甲大學資訊工程學系）
> **實作專案**：Study Sprint Task & Snippet Tracker（React ⇄ Vue 3 雙版本 1 對 1 對照實作）
> **React 範例**：[`demo-react/index.html`](./demo-react/index.html)｜[`demo-react/styles.css`](./demo-react/styles.css)｜[`demo-react/app.js`](./demo-react/app.js)
> **Vue 3 範例**：[`demo-vue/index.html`](./demo-vue/index.html)｜[`demo-vue/styles.css`](./demo-vue/styles.css)｜[`demo-vue/app.js`](./demo-vue/app.js)

---

## 1. 實驗目標與核心能力 (Learning Objectives)

延續 Lab 04 的「Study Sprint Task & Snippet Tracker」需求規格，本實習將帶你從命令式原生 DOM 操作全面躍升至**宣告式元件化架構（`UI = f(State)`）**，並透過 **React 18+ 與 Vue 3 Composition API 並排實作**，建立可跨框架遷移的底層工程直覺：

1. **元件切分與單向資料流 (Unidirectional Data Flow)**：將畫面拆解為 1 對 1 對應的 4 個專責元件（`TaskFilterBar`、`TaskList`、`TaskItem`、`TaskDialog`），貫徹「資料由上往下（Props Down）、事件由下往上（Callback / Emit Up）」原則。
2. **雙引擎狀態與衍生計算對照**：深入比較 React `useState` + `useMemo`（顯式依賴陣列＋不可變更新）與 Vue 3 `ref` + `computed`（ES6 `Proxy` 自動依賴追蹤）。
3. **邏輯複用與副作用治理**：實作同名同功能的 `useLocalStorage`（React Custom Hook vs. Vue 3 Composable），並對照 `useEffect` 與 `watch` / `watchEffect` 如何同步 CSS 變數、`URLSearchParams` 與原生 `<dialog>`。
4. **跨框架經典陷阱辨識**：親手驗證 React 狀態不可變性與過期閉包（Stale Closure），以及 Vue 3 `Proxy` 在 `structuredClone()` 與解構賦值上的行為差異。
5. **AI 時代跨框架遷移與審查**：建立 `.agents/skills/framework-port/SKILL.md`，實踐「主實作 ➔ AI 遷移至另一框架 ➔ 人工審查驗證」的專業工作流。

---

## 2. 專案檔案架構與雙框架 1 對 1 對應表

本實驗採 **原生瀏覽器 ES Modules + Import Map（免建置、免安裝 Node 套件）** 設計，同時保留與 Vite 專案一致的元件切分結構，方便在瀏覽器與 GitHub Pages 直接開啟對照：

| 邏輯層級 | React 18+ (`demo-react/`) | Vue 3 (`demo-vue/`) | 核心職責 |
| :--- | :--- | :--- | :--- |
| **入口與模組** | `index.html` (`esm.sh` + `htm`) | `index.html` (`esm.sh` + `vue`) | Import Map 載入現代 ESM 框架，提供雙版切換連結 |
| **樣式與 RWD** | `styles.css` | `styles.css` | 相同 Design Tokens、`100dvh`、`44px` 觸控區與 `<dialog>` 防捲動 |
| **邏輯複用** | `useLocalStorage` (Custom Hook) | `useLocalStorage` (Composable) | 封裝 `localStorage` 容錯讀取與自動持久化寫入 |
| **篩選工具列** | `TaskFilterBar` (`onFilterChange`) | `TaskFilterBar` (`@update-filter`) | 關鍵字、分類、狀態與 `.toSorted()` 排序受控表單 |
| **清單與項目** | `TaskList` ➔ `TaskItem` | `TaskList` ➔ `TaskItem` | 渲染清單、空狀態提示、文字自動跳脫防 XSS 與操作按鈕 |
| **原生彈窗** | `TaskDialog` (`useRef` + `useEffect`) | `TaskDialog` (template `ref` + `watch`) | 橋接宣告式 `open` 狀態與原生 `dialog.showModal()` |

> 💡 **啟動提醒**：因使用 `<script type="module">` 與 `importmap`，請以 VS Code **Live Server** 擴充外掛或指令 `python3 -m http.server 8080` 啟動本機伺服器後開啟。兩版本頂部皆設有 `⇄ 切換對照` 按鈕，可一鍵切換體驗。

---

## 3. 分步驟實作與雙框架對照指引 (Step-by-Step Guide)

### Step 1：20 行原生 JS `Proxy` 響應式迷你實驗（破除框架黑箱）

在開啟兩套框架前，先在瀏覽器 DevTools Console（或 Node.js）親手執行以下不到 25 行的原生 JavaScript，觀察 Vue 3 細粒度響應式追蹤的核心原理：

```javascript
let activeEffect = null;
const bucket = new WeakMap();

function reactive(target) {
  return new Proxy(target, {
    get(obj, key, receiver) {
      if (activeEffect) {
        let depsMap = bucket.get(obj);
        if (!depsMap) bucket.set(obj, (depsMap = new Map()));
        let deps = depsMap.get(key);
        if (!deps) depsMap.set(key, (deps = new Set()));
        deps.add(activeEffect);
      }
      return Reflect.get(obj, key, receiver);
    },
    set(obj, key, value, receiver) {
      const ok = Reflect.set(obj, key, value, receiver);
      bucket.get(obj)?.get(key)?.forEach((fn) => fn());
      return ok;
    },
  });
}

function effect(fn) {
  activeEffect = fn;
  fn();
  activeEffect = null;
}
const state = reactive({ count: 0 });
effect(() => console.log('UI synced ->', state.count));
state.count += 1; // 自動觸發重新輸出：UI synced -> 1
```

**觀測重點**：
- `get` 攔截器負責**依賴收集 (Track)**，將正在執行的副作用函式 `activeEffect` 存入 `WeakMap ➔ Map ➔ Set`。
- `set` 攔截器負責**派發更新 (Trigger)**，只通知有讀取過該屬性的函式重跑。

---

### Step 2：對照自訂邏輯複用（`useLocalStorage` Hook vs. Composable）

觀察兩個專案中如何把 `localStorage` 的安全讀寫抽離成可跨元件重用的邏輯單元：

**React 18+ Custom Hook (`demo-react/app.js`)**：

```javascript
function useLocalStorage(key, initialValue) {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return structuredClone(initialValue);
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed)
        ? parsed : structuredClone(initialValue);
    } catch {
      return structuredClone(initialValue);
    }
  });

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(storedValue));
  }, [key, storedValue]);

  return [storedValue, setStoredValue];
}
```

**Vue 3 Composable (`demo-vue/app.js`)**：

```javascript
function useLocalStorage(key, initialValue) {
  const load = () => {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return structuredClone(initialValue);
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed)
        ? parsed : structuredClone(initialValue);
    } catch {
      return structuredClone(initialValue);
    }
  };
  const state = ref(load());
  watch(state, (next) => {
    localStorage.setItem(key, JSON.stringify(next));
  }, { deep: true });
  return state;
}
```

---

### Step 3：對照衍生狀態與自動追蹤（`useMemo` vs. `computed`）

在根元件 `App` 中，進度統計（總數、完成數、完成率）與篩選排序清單完全不應獨立存為 State，而是由 `tasks` 與 `filters` 推導出來的**衍生狀態 (Derived State)**：

**React 18+（必須顯式列出依賴陣列 `[tasks]`）**：

```javascript
const stats = useMemo(() => {
  const total = tasks.length;
  const done = tasks.filter((t) => t.status === 'done').length;
  const rate = total === 0
    ? 0 : Math.round((done / total) * 100);
  return { total, done, rate };
}, [tasks]);
```

**Vue 3（讀取 `.value` 自動收集依賴，免手寫依賴陣列）**：

```javascript
const stats = computed(() => {
  const total = tasks.value.length;
  const done = tasks.value
    .filter((t) => t.status === 'done').length;
  const rate = total === 0
    ? 0 : Math.round((done / total) * 100);
  return { total, done, rate };
});
```

> ⚠️ **Vue 3 `Proxy` 與 `structuredClone()` 實戰陷阱**：
> 在 Lab 04 原生 JS 中我們直接呼叫 `structuredClone(tasks)` 建立 Undo 快照；但在 Vue 3 中 `tasks.value` 的元素已被包裝為 `Proxy`，直接傳入 `structuredClone()` 會拋出 `DataCloneError`！因此 `demo-vue/app.js` 刻意先將每一筆任務淺拷貝為純物件 `tasks.value.map((t) => ({ ...t }))` 再進行深拷貝，這是結合底層平台知識除錯的經典案例。

---

### Step 4：單向資料流與子元件通訊（Props + Callback vs. Props + `emit`）

請同時打開 `demo-react/app.js` 與 `demo-vue/app.js` 的 `TaskItem` 元件：
- **React**：父元件透過 Props 傳入函式參考（`onToggle=${handleToggle}`），子元件按鈕點擊時直接呼叫 `onToggle(task.id)`。
- **Vue 3**：子元件透過 `emits: ['toggle', 'edit', 'copy', 'delete']` 明確宣告對外事件契約，按鈕點擊時透過 `$emit('toggle', task.id)` 向上通知父元件。
- **共通紅線**：子元件皆**嚴禁直接修改**父層傳入的 `props.task` 物件，所有狀態更新一律回歸 `App` 單一真相來源（Single Source of Truth）。

---

### Step 5：在框架中優雅橋接原生 `<dialog>` 模態框

即使導入了現代框架，仍應優先使用瀏覽器原生 `<dialog>` 與 `showModal()`，而非手寫 `<div class="modal">` 重造焦點鎖定與 `Esc` 關閉。請觀察 `TaskDialog` 如何將宣告式的 `open` 布林值橋接至命令式的 `showModal()`：

**React 18+ (`useRef` + `useEffect`)**：

```javascript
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
```

**Vue 3 (template `ref` + `watch`)**：

```javascript
watch(
  () => [props.open, props.editingTask],
  ([isOpen, task]) => {
    const dialog = dialogRef.value;
    if (isOpen && dialog && !dialog.open) {
      dialog.showModal();
      titleInputRef.value?.focus();
    } else if (!isOpen && dialog?.open) {
      dialog.close();
    }
  },
);
```

同時確認兩版的 `styles.css` 均遵循現代標準：
- `<dialog closedby="any" aria-labelledby="dialog-title">`（**不加**多餘的 `role="dialog"` 或 `aria-modal`）。
- CSS 設定 `dialog:modal { overscroll-behavior: contain; }` 與 `dialog::backdrop { overflow: hidden; overscroll-behavior: contain; }`。
- 針對尚不支援 `closedby` 的瀏覽器（如 Safari），以特徵偵測 `if (!('closedBy' in HTMLDialogElement.prototype))` 加上 pointer 座標點擊外部關閉降級，並於元件卸載時清除事件監聽器避免記憶體洩漏。

---

## 4. 雙版本功能、資安與手機端驗證清單 (Verification Checklist)

請同時開啟 `demo-react/index.html` 與 `demo-vue/index.html`，逐項驗證兩套框架是否展現 **100% 一致的行為與無障礙表現**：

| 測項編號 | 驗證操作 | React 與 Vue 3 共同預期結果 |
| :---: | :--- | :--- |
| **T1 (XSS 防護)** | 新增任務，標題輸入 `<img src=x onerror=alert('XSS')>` | 兩版皆自動跳脫為純文字顯示，絕不執行腳本 |
| **T2 (衍生統計與網址同步)** | 切換分類「DOM & XSS」與排序，完成一筆任務後按 F5 | 進度條與分類筆數即時連動，網址 `?cat=dom` 重整後維持不變 |
| **T3 (復原與 Proxy 容錯)** | 刪除一筆任務後點擊「復原 / Undo」 | 兩版皆成功還原快照；Vue 3 不得拋出 `DataCloneError` |
| **T4 (原生 Dialog 無障礙)** | 開啟編輯彈窗，按 `Esc` 與點擊背景區域關閉 | 正常關閉、背景不跟著捲動、焦點自動歸還原觸發按鈕 |
| **T5 (手機 375px RWD)** | 於 DevTools 切換 `375×812` 手機視窗檢視全頁 | 零水平溢出、所有按鈕觸控高度 `≥ 44px`、彈窗高度 `≤ 90dvh` |
| **T6 (離線 Fetch 降級)** | DevTools ➔ Network 設為 **Offline**，點擊「載入遠端範例」 | Console 零未捕捉錯誤，優雅降級加入離線範例任務 |

---

## 5. 課後延伸作業（Exercise 05 · 主實作＋AI 跨框架遷移審查）

請依以下兩階段完成 Exercise 05：

1. **階段一｜主實作（二選一深入撰寫）**：
   - 自選 `demo-react/` 或 `demo-vue/`，新增一個專責元件 **`CategoryProgressCard`**：
     - 顯示 4 個主題分類各自的完成進度條（`done / total` 百分比）。
     - 當某個分類仍有優先度 `P5` 且未完成的任務時，顯示語意化警示徽章（含 `aria-label`）。
     - 確認在 `375px` 手機寬度下排版不溢出且符合對比度標準。
2. **階段二｜AI 跨框架遷移與審查（Port & Verify）**：
   - 依下方第 7 節建立 `.agents/skills/framework-port/SKILL.md`，請 Antigravity 將你完成的 `CategoryProgressCard` 遷移至**另一個框架**（React ➔ Vue 3 或 Vue 3 ➔ React）。
   - 撰寫一份精簡審查報告（Markdown），記錄至少 **2 項跨框架核心語法差異**，以及你在實測或 Code Review 中抓出並修正的潛在問題（例如 `useEffect` 依賴漏填、誤用 `.sort()` 變異陣列、Vue 解構失去響應性、或無障礙屬性遺漏）。

---

## 6. 評分檢核標準 (Rubric)

| 評分項目 | 權重 | 滿分達成條件 |
| :--- | :---: | :--- |
| **元件切分與單向資料流** | 25% | 明確切分元件職責，零直接修改 Props 行為，狀態更新集中於單一來源 |
| **框架核心機制掌握度** | 25% | 正確使用不可變狀態 / `useMemo` / `useEffect`（React）與 `ref` / `computed` / `watch`（Vue 3） |
| **原生 Web 與手機端品質** | 25% | 零 XSS 風險、正確橋接原生 `<dialog>`、`375px` 零橫向捲軸且按鈕高度 `≥ 44px` |
| **AI 跨框架遷移與審查報告** | 25% | 成功建立 `framework-port` Skill 完成遷移，並提出具工程深度的審查發現與修正實證 |

---

## 🤖 7. AI 與 Antigravity 實戰練習（`framework-port` Skill）

在 AI 輔助開發時代，資工系工程師的價值不在於死背單一框架 API，而在於能以**一致的規格書與品質護欄**駕馭 AI 完成跨框架遷移與嚴格驗收。

### 7.1 建立 `.agents/skills/framework-port/SKILL.md`

在你的專案根目錄建立 `.agents/skills/framework-port/SKILL.md`，將 React ⇄ Vue 3 的遷移規則與防呆檢核固化為可重複執行的團隊技能：

```markdown
---
name: framework-port
description: React 18+ ⇄ Vue 3 元件 1:1 規格遷移與自動化審查。
---

# React ⇄ Vue 3 跨框架遷移與審查流程

## 1. 狀態與衍生計算對照規則
- React `useState` ⇄ Vue 3 `ref`（優先於 `reactive` 避免解構失效）
- React `useMemo(fn, [deps])` ⇄ Vue 3 `computed(fn)`
- React `useEffect(fn, [deps])` ⇄ Vue 3 `watch` / `watchEffect`
- React Custom Hook (`useXxx`) ⇄ Vue 3 Composable (`useXxx`)

## 2. 必檢紅線清單（遷移後逐項核對）
1. **狀態不可變性**：React 不得直接 `.push()` / `.sort()` 改動陣列；
   Vue 若需傳入 `structuredClone()` 必須先脫離 `Proxy`。
2. **依賴與清理**：所有 React `useEffect` 必須補齊依賴陣列並回傳清理函式；
   Vue 的事件監聽須於 `onBeforeUnmount` 解除。
3. **XSS 與原生無障礙**：嚴禁 `dangerouslySetInnerHTML` 與 `v-html`
   寫入未淨化字串；原生 `<dialog>` 不得疊加 `role="dialog"`。
4. **手機端響應式**：保留 `100dvh`、`44px` 觸控高度與 `375px` 零溢出。
```

### 7.2 實戰操作演練步驟

1. **撰寫規格先於寫碼**：先用 5 行條列定義 `CategoryProgressCard` 的 Props 介面、邊界狀態（0 筆任務時顯示 `0%`）與無障礙需求。
2. **呼叫 Skill 執行遷移**：在 Antigravity 對談中指定以 `framework-port` Skill 將你手寫完成的元件遷移至另一框架。
3. **執行語法與瀏覽器驗證**：
   - 於終端機執行 `node --check demo-react/app.js && node --check demo-vue/app.js` 確認零語法錯誤。
   - 在瀏覽器並排檢視兩個版本於 `1280px` 桌機與 `375px` 手機寬度之互動與 DevTools Console 輸出，完成你的審查報告。
