# Lab 04：現代 JavaScript (ES6+)、安全 DOM 操作與事件驅動實戰

> **課程名稱**：網頁程式設計 (Web Programming)
> **授課教師**：薛念林 教授（逢甲大學資訊工程學系）
> **實作專案**：Study Sprint Task & Snippet Tracker（學習衝刺任務與程式筆記追蹤器）
> **參考範例**：[`demo/index.html`](./demo/index.html)｜[`demo/styles.css`](./demo/styles.css)｜[`demo/app.js`](./demo/app.js)

---

## 1. 實驗目標與核心能力 (Learning Objectives)

完成本實習後，你將能不依賴任何第三方前端框架，以純原生現代 JavaScript (Vanilla ES6+) 打造具備資安意識與高維護性的互動網頁應用程式：

1. **不可變狀態管理 (Immutable State)**：使用 `structuredClone()` 建立深拷貝快照，並以 `.toSorted()`、`.with()` 與 `Object.groupBy()` 安全轉換資料集合。
2. **防禦 DOM XSS 的安全渲染**：徹底屏棄以使用者輸入拼接 `innerHTML` 的危險寫法，改用 `document.createElement()`、`textContent` 與原子性更新 `element.replaceChildren(...nodes)`。
3. **事件委派 (Event Delegation) 與自訂事件**：透過單一父層監聽器搭配 `event.target.closest()` 處理動態增刪按鈕，並使用 `new CustomEvent()` 解耦模組間通訊。
4. **原生 `<dialog>` 與 CSS 狀態橋接**：使用 `dialog.showModal()`、`closedby="any"`（含跨瀏覽器降級）與 `style.setProperty('--progress', ...)` 連動樣式。
5. **非同步容錯與狀態持久化**：實作 `async`/`await`、`fetch()`、`response.ok` 檢核、`AbortSignal.timeout(4000)` 逾時防護、`URLSearchParams` 網址同步與 `localStorage` 儲存。

---

## 2. 專案檔案架構 (Project Structure)

本實驗所有程式碼位於 `LabDemo/u04_js/demo/` 目錄下，職責分離如下表所示：

| 檔案路徑 | 核心職責 | 本章對應技術重點 |
| :--- | :--- | :--- |
| `demo/index.html` | 語意化 HTML5 與原生 `<dialog>` 編輯表單 | `<script type="module">`、`closedby="any"`、`aria-live` |
| `demo/styles.css` | Teal 主題版面、進度條 CSS 變數與 Dialog 樣式 | `--progress`、`dialog:modal`、`overscroll-behavior` |
| `demo/app.js` | 狀態管理、安全 DOM 渲染、事件委派與非同步擷取 | `toSorted()`、`replaceChildren()`、`AbortSignal.timeout()` |

> 💡 **啟動提醒**：由於 `index.html` 使用 `<script type="module">`，建議透過 VS Code **Live Server** 擴充外掛或指令 `python3 -m http.server 8080` 啟動本機伺服器後再以瀏覽器開啟，以避免瀏覽器因 `file://` 協定阻擋 ES Modules 載入。

---

## 3. 分步驟實作指引 (Step-by-Step Guide)

### Step 1：檢視語意化 HTML 與原生 `<dialog>` 結構

打開 `demo/index.html`，觀察表單與彈出視窗的現代寫法：

```html
<!-- 原生 modal <dialog> 不需手寫 role="dialog" 或 aria-modal -->
<dialog id="task-dialog" closedby="any"
  aria-labelledby="dialog-title">
  <form id="task-form" class="dialog-form">
    <h1 id="dialog-title">新增學習任務</h1>
    <input type="text" id="task-title" required autofocus>
    <button type="submit">儲存任務</button>
  </form>
</dialog>
```

**設計重點核對**：
- 原生 `<dialog>` 以 `showModal()` 開啟時，瀏覽器自動提供 Top Layer、背景惰性化 (`inert`)、焦點鎖定與 `Esc` 關閉。
- 搭配 `styles.css` 中的 `dialog:modal { overscroll-behavior: contain; }` 與 `dialog::backdrop { overflow: hidden; overscroll-behavior: contain; }`，可防止捲動對話框時誤捲動底層頁面。

---

### Step 2：以 `structuredClone()` 與 ES2023 不可變方法管理狀態

在 `demo/app.js` 中，所有對 `tasks` 陣列的操作皆**不直接修改原陣列**（避免 `.sort()` 或 `.splice()` 造成難以追蹤的副作用），並在每次變更前先存下深拷貝快照以支援「復原 (Undo)」功能：

```javascript
function commitTasks(nextTasks, actionLabel) {
  // 深拷貝當前狀態作為 Undo 快照
  previousSnapshot = structuredClone(tasks);
  tasks = nextTasks;
  saveTasks(tasks);
  els.btnUndo.disabled = false;

  document.dispatchEvent(new CustomEvent('sprint:change', {
    detail: { action: actionLabel, total: tasks.length },
    bubbles: true,
  }));
  renderAll();
}
```

而在排序與單筆更新時，改用 ES2023 不可變陣列方法 `.toSorted()` 與 `.with()`：

```javascript
// 不可變排序：回傳新陣列，絕不改動原始 tasks 順序
const ranked = filtered.toSorted(
  (a, b) => b.priority - a.priority
);

// 不可變單筆更新：替換指定 index 物件
const nextTasks = tasks.with(index, {
  ...current,
  status: nextStatus,
});
```

---

### Step 3：以 `Object.groupBy()` 與 `URLSearchParams` 處理統計與網址同步

使用 `Object.groupBy()` 依主題分類統計任務筆數（並提供舊版瀏覽器的相容降級函式 `groupByCompat`）：

```javascript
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
```

> ⚠️ **注意**：`Object.groupBy()` 回傳的是 `null`-prototype 物件（無繼承 `Object.prototype`），因此**不可**呼叫 `grouped.hasOwnProperty(key)`，應一律使用 `Object.hasOwn(grouped, key)` 或 `grouped[key] ?? []`。

接著使用 `URLSearchParams` 將篩選條件同步至網址列，讓使用者重新整理或分享網址時能保留目前篩選狀態：

```javascript
function syncFiltersToUrl() {
  const params = new URLSearchParams();
  if (filters.q.trim()) params.set('q', filters.q.trim());
  if (filters.category !== 'all') {
    params.set('cat', filters.category);
  }
  const qs = params.toString();
  const base = location.pathname;
  const url = qs ? `${base}?${qs}` : base;
  history.replaceState(null, '', url);
}
```

---

### Step 4：安全 DOM 建構（杜絕 XSS）與 `replaceChildren()` 原子更新

**嚴禁**將使用者輸入的 `task.title` 或 `task.snippet` 直接插入 `innerHTML` 模板字串。請一律使用 `document.createElement()` 搭配 `textContent`，最後以 `replaceChildren(...nodes)` 一次替換整個清單子節點：

```javascript
function renderTaskList() {
  const visible = getVisibleTasks();
  if (visible.length === 0) {
    const empty = document.createElement('li');
    empty.className = 'empty-state';
    empty.textContent = '目前沒有符合篩選條件的任務。';
    els.taskList.replaceChildren(empty);
    return;
  }
  const nodes = visible.map(buildTaskElement);
  // 單次原子替換，不觸發 HTML Parser，免除 XSS 與效能損耗
  els.taskList.replaceChildren(...nodes);
}
```

同時透過 `style.setProperty()` 將計算出的完成百分比傳遞給 CSS 進度條變數 `--progress`：

```javascript
const rate = total === 0 ? 0 : Math.round((done / total) * 100);
document.documentElement.style.setProperty(
  '--progress',
  `${rate}%`
);
```

---

### Step 5：在父層 `<ul>` 實作事件委派 (Event Delegation)

清單項目會隨新增、篩選與刪除不斷重建。我們只在父容器 `#task-list` 綁定**唯一一個** `click` 監聽器，利用 `event.target.closest()` 精準識別被點擊的按鈕與所屬卡片：

```javascript
els.taskList.addEventListener('click', (event) => {
  const btn = event.target.closest('button[data-action]');
  if (!btn) return;
  const itemEl = btn.closest('li[data-id]');
  if (!itemEl) return;

  const { id } = itemEl.dataset;
  const { action } = btn.dataset;
  // 依 action 分流：toggle / edit / copy / delete
});
```

---

### Step 6：非同步 `fetch()`、`AbortSignal.timeout(4000)` 與離線降級

點擊「載入遠端範例」按鈕時，程式碼示範了業界標準的非同步防禦模式：

```javascript
try {
  const res = await fetch(endpoint, {
    signal: AbortSignal.timeout(4000),
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} ${res.statusText}`);
  }
  const remote = await res.json();
  // 將遠端資料安全寫入狀態並渲染
} catch (err) {
  const isTimeout = err instanceof DOMException
    && err.name === 'TimeoutError';
  // 優雅降級載入離線範例與提示
}
```

---

## 4. 驗證與攻防實測 (Verification & Security Testing)

請依序在瀏覽器中執行下列 5 項測試，確認你的實作完全達標：

| 測項編號 | 測試步驟 | 預期正確行為 |
| :---: | :--- | :--- |
| **T1 (XSS 防禦)** | 新增任務，標題輸入 `<img src=x onerror=alert('XSS')>` | 畫面僅以純文字顯示該標籤字串，**絕不**跳出警告視窗 |
| **T2 (不可變與復原)** | 切換排序方式，再刪除一筆任務並點擊「復原」 | 排序不破壞原始資料；復原鍵完整還原快照狀態 |
| **T3 (網址狀態同步)** | 選擇分類「DOM & XSS」並輸入搜尋字，接著按 F5 重新整理 | 網址列出現 `?q=...&cat=dom`，重整後篩選結果維持不變 |
| **T4 (原生 Dialog)** | 開啟編輯視窗，測試 `Esc` 鍵與點擊視窗外背景 | 皆可正常關閉視窗，且焦點自動回到原觸發按鈕 |
| **T5 (離線逾時容錯)** | 開啟 DevTools ➔ Network 切換為 **Offline**，點擊「載入遠端範例」 | 不會出現未捕捉錯誤 (Uncaught Error)，並自動降級載入內建範例 |

---

## 5. 延伸挑戰任務 (Bonus Challenges)

完成基礎實作並通過所有測試後，挑戰以下進階功能（可自選實作 1–2 項）：

1. **多層 Undo/Redo 堆疊**：將單一 `previousSnapshot` 擴充為陣列堆疊（最多保留 10 步 `structuredClone` 快照），並新增「重做 (Redo)」按鈕。
2. **鍵盤快捷鍵與 `AbortSignal.any()`**：新增「手動取消載入」按鈕，利用 `AbortSignal.any([controller.signal, AbortSignal.timeout(4000)])` 同時支援使用者手動取消與 4 秒自動逾時。
3. **自訂事件匯出 JSON**：在工具列加入「匯出學習筆記 (.json)」按鈕，利用 `Blob` 與 `URL.createObjectURL()` 產生下載檔，並監聽自訂事件記錄匯出歷程。

---

## 6. 評分檢核標準 (Rubric)

| 評分項目 | 權重 | 滿分達成條件 |
| :--- | :---: | :--- |
| **ES6+ 不可變狀態與資料管線** | 25% | 正確使用 `const`/`let`、`structuredClone()`、`.toSorted()`、`.with()` 與 `Object.groupBy()` |
| **安全 DOM 操作與 XSS 防護** | 25% | 零不安全 `innerHTML`，全面使用 `textContent`、`replaceChildren()` 與 CSS 變數更新 |
| **事件委派與原生 `<dialog>`** | 25% | 單一父層事件委派運作無誤，`<dialog>` 支援 `showModal()` 與 backdrop 關閉 |
| **非同步 `fetch()` 與持久化** | 25% | 具備 `response.ok` 檢核、`AbortSignal.timeout()`、離線降級與 `localStorage` + `URLSearchParams` 同步 |

---

## 🤖 7. AI 與 Antigravity 實戰練習（`js-review` Skill）

1. **建立前端 JS 審查技能**：新增 `.agents/skills/js-review/SKILL.md`，要求 Antigravity 每次審查 `.js` 檔時必檢以下 4 項 AI 常見盲區：
   - 是否將動態字串直接寫入 `innerHTML`（改用 `textContent` + `replaceChildren()` 防 XSS）。
   - 是否直接對狀態陣列呼叫 `.sort()` / `.reverse()`（改用 `.toSorted()` / `.toReversed()`）。
   - `fetch()` 是否漏檢 `response.ok` 或未設定 `AbortSignal.timeout()`。
   - 動態產生清單時是否對每個項目重複綁定監聽器（改用父層事件委派 + `closest()`）。
2. **AI 擴充與審查閉環**：請 Antigravity Agent 依規格新增「匯出／匯入 JSON 備份」功能，完成後再呼叫 `js-review` Skill 與 `node --check` 逐項驗收，記錄你抓出並修正的潛在問題。
