# 第 4 章：現代 JavaScript (ES6+)、DOM 操作與事件驅動介面

> **課程名稱**：網頁程式設計 (Web Programming)
> **授課教師**：薛念林 教授（逢甲大學資訊工程學系）
> **章節主題**：Modern JavaScript (ES6+), DOM Manipulation & Event-Driven UI
> **搭配實習**：[Lab 04：Study Sprint Task & Snippet Tracker](../../LabDemo/u04_js/lab04_modern_js_dom.md)

---

## 本章學習目標 (Learning Objectives)

閱讀完本章講義並完成對應實習後，學習者應具備以下現代前端核心能力：

1. 掌握 ES6+ 區塊作用域 (`const`/`let`)、參考語意、嚴格相等 (`===`)、解構、展開與 ES Modules 模組化開發規範。
2. 能以宣告式陣列管線 (`map`/`filter`/`reduce`) 搭配現代不可變內建原語 (`.toSorted()`、`.with()`、`structuredClone()`、`Object.groupBy()`、`URLSearchParams`) 進行無副作用的資料處理。
3. 理解 DOM 樹結構與資安邊界，全面以 `createElement()`、`textContent`、`replaceChildren()` 取代不安全之 `innerHTML`，徹底防禦 DOM XSS 弱點。
4. 熟練事件傳播三階段 (Capturing ➔ Target ➔ Bubbling)，能於動態清單實作 `O(1)` 事件委派 (Event Delegation) 並透過 `new CustomEvent()` 解耦元件通訊。
5. 建立瀏覽器單執行緒 Event Loop（Call Stack、Microtask vs Macrotask Queue）心智模型，並能撰寫具備 `response.ok` 檢核、`AbortSignal.timeout()` 逾時控管與離線容錯之 `async`/`await` + `fetch()` 程式。

---

## 4.1 現代 ES6+ 核心語法基礎

### 4.1.1 變數作用域 (`const` / `let` vs `var`) 與暫時性死區

早期的 JavaScript (ES5) 僅提供 `var` 宣告變數，但 `var` 僅具備**函式作用域 (Function Scope)**，並且在編譯階段會將宣告提升 (Hoisting) 並初始化為 `undefined`，這常導致 `for` 迴圈內的非同步回呼全部共享最終索引值或無意間覆蓋外層變數。ES6 引入的 `let` 與 `const` 改採**區塊作用域 (Block Scope)** 與**暫時性死區 (Temporal Dead Zone, TDZ)**，在宣告前存取將直接拋出 `ReferenceError`，讓錯誤及早暴露。

| 比較構面 | `var`（舊式，禁用） | `let` | `const`（預設優先） |
| :--- | :---: | :---: | :---: |
| **作用域範圍** | 函式 `{ }` 或全域 | 區塊 `{ }` | 區塊 `{ }` |
| **提升與初始化** | 提升且初始化為 `undefined` | 進入 TDZ（存取拋錯） | 進入 TDZ（存取拋錯） |
| **同作用域重複宣告** | 允許（易產生靜默覆蓋） | 禁止 (`SyntaxError`) | 禁止 (`SyntaxError`) |
| **重新指派綁定** | 允許 | 允許 | 禁止 (`TypeError`) |

### 4.1.2 基本型別、物件參考與嚴格相等 (`===`)

JavaScript 的資料型別可分為兩大類：
- **基本型別 (Primitives)**：`string`、`number`、`boolean`、`undefined`、`null`、`symbol`、`bigint`，賦值與傳參皆為**依值複製 (Copy by Value)**。
- **物件型別 (Objects)**：`Object`、`Array`、`Map`、`Set`、`Date`、`Function` 等，變數中儲存的是記憶體位址參考，賦值為**依參考共享 (Share by Reference)**。

初學者常誤以為 `const` 宣告的物件完全不可修改。事實上 `const` 保護的是**變數識別字的綁定不可重新指派**，物件內部屬性仍可變動（若需防止副作用，應採用第 4.2 節的不可變更新模式）。此外，寬鬆相等 `==` 會觸發複雜的隱含型別轉換（例如 `0 == false` 與 `'' == 0` 皆為 `true`），現代專案應全面採用嚴格相等 `===` 或 `Object.is()`：

```javascript
// const 保護的是綁定，不是物件內部屬性
const user = { name: 'Ada', score: 90 };
user.score = 95;       // 合法：修改同一參考物件
// user = {};          // TypeError：禁止重新指派

// 嚴格相等 === 拒絕跨型別隱含轉換
console.log(0 === false);        // false
console.log('' === 0);           // false
console.log(Object.is(NaN, NaN)); // true
```

### 4.1.3 樣板字串、解構、展開運算與防禦運算子

現代 ES6+ 至 ES2020 提供多項高表現力語法，能同時精簡程式碼並強化空值防禦：

```javascript
const task = {
  id: 't-101',
  title: 'ES6 Refactor',
  meta: { priority: 5 },
};

// 1. 物件解構（含重新命名與預設值）與陣列解構
const { title: taskName, status = 'todo' } = task;
const [first, ...others] = ['es6', 'dom', 'async'];

// 2. 樣板字串 (Template Literals)
const label = `[${status}] ${taskName} (${first})`;

// 3. 展開運算子 (Spread) 進行淺拷貝不可變更新
const updated = { ...task, status: 'done' };

// 4. 可選串連 (?.) 與空值合併 (??)
const priority = task.meta?.priority ?? 3;
const zeroCount = 0 ?? 10; // 0（僅在 null/undefined 時生效）
```

> ⚠️ **工程提醒：`??` 與 `||` 的本質差異**
> 邏輯或 `||` 會將所有 falsy 值（包含 `0`、`''`、`false`、`NaN`）都替換為預設值；當數字 `0` 或空字串屬於合法商業資料時，必須使用空值合併運算子 `??`。

### 4.1.4 箭頭函式、詞彙 `this` 與原生 ES Modules

傳統 `function` 的 `this` 屬於動態綁定（視呼叫者決定），在計時器或陣列回呼中極易遺失上下文。**箭頭函式 (Arrow Function)** 則採用**詞彙 `this` (Lexical `this`)**，直接沿用外層定義作用域的 `this`：

```javascript
class SprintTimer {
  constructor() { this.seconds = 0; }
  start() {
    setInterval(() => {
      this.seconds += 1; // 詞彙繼承 SprintTimer 實例
    }, 1000);
  }
}
```

模組化方面，瀏覽器已原生支援 **ES Modules (ESM)**。只要在 HTML 加上 `type="module"`，腳本即自動擁有獨立作用域（不汙染全域 `window`）、自動啟用嚴格模式 (`'use strict'`) 與自動延後執行 (`defer`)：

```html
<script type="module" src="./app.js"></script>
```

```javascript
// utils.js — 具名匯出 (Named) 與預設匯出 (Default)
export const MAX_ITEMS = 100;
export function clampPriority(n) {
  return Math.min(5, Math.max(1, n));
}

// app.js — 靜態匯入（支援打包工具 Tree-Shaking）
import { MAX_ITEMS, clampPriority } from './utils.js';
```

> 💡 **本機開發環境提示**：瀏覽器載入 ES Modules 時會嚴格檢查 CORS，直接雙擊開啟 `file://` 往往會遭到阻擋；請使用 VS Code **Live Server** 擴充外掛或指令 `python3 -m http.server 8080` 啟動本機伺服器進行測試。

---

## 4.2 函式資料處理與現代內建原語

### 4.2.1 宣告式管線：`filter`、`map` 與 `reduce`

相較於手動操作迴圈索引的命令式寫法，宣告式高階陣列方法能清晰表達「篩選 ➔ 轉換 ➔ 聚合」的資料管線，並保持原始陣列不被破壞：

| 方法名稱 | 輸入 ➔ 輸出長度 | 回傳結果 | 典型應用情境 |
| :--- | :---: | :--- | :--- |
| `Array.prototype.filter()` | `N` ➔ `≤ N` | 符合條件的新陣列 | 關鍵字搜尋、分類與狀態篩選 |
| `Array.prototype.map()` | `N` ➔ `N` | 逐項映射的新陣列 | 資料格式轉換、批次建構 DOM 節點 |
| `Array.prototype.reduce()` | `N` ➔ `1` | 單一聚合結果 | 總和、平均、最大值與數值統計 |

```javascript
const highTodo = tasks
  .filter((t) => t.status !== 'done' && t.priority >= 4)
  .map((t) => `[P${t.priority}] ${t.title}`);

const prioritySum = tasks.reduce(
  (sum, t) => sum + t.priority,
  0
);
```

### 4.2.2 不可變陣列方法 (ES2023) 與 `structuredClone()`

傳統的 `.sort()`、`.reverse()` 與 `.splice()` 都會**原地修改 (In-place Mutate)** 原始陣列，容易造成 UI 顯示與核心資料不同步的隱性缺陷。ES2023 引入了一套**不可變複製方法 (Change Array by Copy)**：

| 舊式變異方法（避免用於狀態） | 現代不可變方法（回傳新陣列） | 說明 |
| :--- | :--- | :--- |
| `arr.sort(compareFn)` | `arr.toSorted(compareFn)` | 不改動原陣列直接取得排序副本 |
| `arr.reverse()` | `arr.toReversed()` | 不改動原陣列取得反轉副本 |
| `arr.splice(i, n, ...x)` | `arr.toSpliced(i, n, ...x)` | 不可變插入、刪除或取代區段 |
| `arr[i] = newVal` | `arr.with(i, newVal)` | 不可變單筆更新（支援負數索引） |

在建立深層狀態快照（例如實作 Undo 復原功能）時，應使用瀏覽器原生的 **`structuredClone(value)`** 取代舊式 `JSON.parse(JSON.stringify(value))`：

```javascript
// 不可變排序與單一索引更新（原 tasks 維持完好）
const ranked = tasks.toSorted((a, b) => b.priority - a.priority);
const updated = tasks.with(0, { ...tasks[0], status: 'done' });

// 原生深拷貝：保留 Date、Map、Set、undefined 與循環參考
const snapshot = structuredClone(tasks);
```

> ⚠️ **邊界限制**：`structuredClone()` 無法複製函式 (`Function`)、DOM 節點、`Symbol`、`Promise` 或 `Proxy`（會拋出 `DataCloneError`），且不保留自訂類別的原型鏈。

### 4.2.3 集合分組 (`Object.groupBy()`) 與網址查詢 (`URLSearchParams`)

ES2024 的 `Object.groupBy()` 與 `Map.groupBy()` 可一行取代容易出錯的 `reduce()` 分組累加器：

```javascript
// 依 category 分組，回傳 null-prototype 字典物件
const byCat = Object.groupBy(tasks, (t) => t.category);
const domCount = (byCat['dom'] ?? []).length;

// 讀取屬性時務必使用 Object.hasOwn()，不可呼叫 hasOwnProperty()
const hasDom = Object.hasOwn(byCat, 'dom');
```

針對網址查詢字串，使用標準 `URLSearchParams` 可自動處理百分比編碼、多值鍵 (`getAll`) 與含等號的權杖值（如 Base64 尾端 `==`），徹底淘汰不穩定的 `.split('&')` 解析寫法：

```javascript
const params = new URLSearchParams(window.location.search);
const category = params.get('cat') ?? 'all';

const endpoint = new URL('https://api.example.com/tasks');
endpoint.searchParams.set('cat', category);
endpoint.searchParams.set('q', 'C++ & JS');
```

---

### 概念核對問答 (CCQ 1)

檢視下方現代 JavaScript 程式碼片段，關於變數 `a`、`b` 與執行結果之敘述，何者**正確**？

```javascript
const a = [{ id: 1, p: 2 }, { id: 2, p: 5 }];
const b = a.toSorted((x, y) => y.p - x.p);
const c = structuredClone(a);
console.log(a[0].id, b[0].id, a[0] === b[1], a[0] === c[0]);
```

- **A.** 輸出 `2 2 true false`，因為 `toSorted()` 會就地重排陣列並複製內部物件。
- **B.** 輸出 `1 2 true false`，因為 `toSorted()` 為淺複製新陣列，而 `structuredClone()` 為深複製。
- **C.** 輸出 `1 2 false false`，因為 `toSorted()` 與 `structuredClone()` 都會深複製每個元素物件。
- **D.** 執行時拋出 `TypeError`，因為以 `const` 宣告之陣列無法呼叫 `toSorted()` 排序。

---

## 4.3 DOM 選取、走訪與安全修改

### 4.3.1 節點選取、`dataset` 與 `classList`

文件物件模型 (DOM) 將 HTML 結構對應為記憶體中的節點樹。實務開發應優先使用回傳單一元素的 `document.querySelector()` 與回傳靜態 `NodeList` 的 `document.querySelectorAll()`，並透過 `data-*` 自訂資料屬性 (`element.dataset`) 與 `classList` 區隔「程式識別資料」與「視覺樣式」：

```javascript
const listEl = document.querySelector('#task-list');
const items = document.querySelectorAll('.task-item');

items.forEach((el) => {
  // HTML: <li data-id="t-101" data-status="todo">
  if (el.dataset.status === 'done') {
    el.classList.add('is-complete');
  }
});
```

### 4.3.2 防禦 DOM XSS：`textContent` 與原子替換 `replaceChildren()`

將未受信任的使用者輸入、網址參數或外部 API 字串直接串接至 `innerHTML`，會引發嚴重的 **DOM 型跨站腳本攻擊 (DOM-based XSS)**。例如當使用者輸入 `<img src=x onerror=alert(1)>` 作為任務標題時，`innerHTML` 會啟動瀏覽器 HTML 解析器並執行惡意 JavaScript，可能導致工作階段劫持或敏感資料外洩。

安全且高效的現代標準作法是：
1. 以 `document.createElement()` 建立語意節點。
2. 所有外部文字一律透過 **`.textContent`** 寫入（嚴格視為純文字，絕不解析為 HTML）。
3. 最後呼叫 **`element.replaceChildren(...nodes)`** 一次原子性地清空舊節點並插入新節點（免除 HTML Parser 開銷、相容 Trusted Types 政策，且合併為單次 `MutationObserver` 變更）。

```javascript
function renderTaskList(listEl, tasks) {
  const nodes = tasks.map((task) => {
    const li = document.createElement('li');
    li.className = 'task-item';
    li.dataset.id = task.id;
    li.textContent = task.title; // 純文字寫入，杜絕 XSS
    return li;
  });

  // 單次原子替換所有子節點（清空時則呼叫 replaceChildren()）
  listEl.replaceChildren(...nodes);
}
```

### 4.3.3 JS 與 CSS 變數橋接及原生 `<dialog>` 元件

為維持「邏輯歸 JS、外觀歸 CSS」的關注點分離，JavaScript 應透過 `element.style.setProperty()` 更新 CSS 自訂屬性，讓動畫與佈局完全留在樣式表中：

```javascript
const rate = total === 0 ? 0 : Math.round((done / total) * 100);
document.documentElement.style.setProperty(
  '--progress',
  `${rate}%`
);
```

在彈出表單與確認對話框設計上，應優先採用原生 HTML `<dialog>` 搭配 `dialog.showModal()`：瀏覽器會自動將視窗提升至 Top Layer、惰性化底層頁面 (`inert`)、鎖定鍵盤焦點、支援 `Esc` 關閉並在關閉後自動將焦點歸還給觸發按鈕（**無需**手寫 `role="dialog"` 或 `aria-modal`）。同時於 CSS 對 `dialog:modal` 與 `dialog::backdrop` 設定 `overscroll-behavior: contain` 避免捲動穿透，並在 `close` 事件中將 `dialog.returnValue` 重設為 `''` 以防止誤讀舊值。

---

## 4.4 事件驅動程式設計與事件委派

### 4.4.1 `addEventListener` 與事件傳播三階段

瀏覽器事件在 DOM 樹中的流動遵循三大階段：
1. **捕獲階段 (Capturing Phase)**：自 `window` ➔ `document` ➔ 各層父節點向下尋找目標。
2. **目標階段 (Target Phase)**：抵達實際觸發事件的節點 (`event.target`)。
3. **冒泡階段 (Bubbling Phase)**：自目標節點逐層向上回傳至 `window`（`addEventListener` 預設於此階段觸發）。

務必以 `addEventListener()` 取代 HTML 行內 `onclick="..."` 屬性（行內事件違反嚴格 CSP 安全政策且無法同時掛載多個監聽器）。並應準確區分兩個常用控制方法：
- `event.preventDefault()`：取消瀏覽器預設行為（例如表單 `submit` 造成的整頁重整），**不會**阻止事件繼續冒泡。
- `event.stopPropagation()`：強制中斷事件冒泡，應謹慎使用，以免破壞父層的事件委派或系統分析監控。

### 4.4.2 動態清單的關鍵模式：事件委派 (Event Delegation)

若對清單中的每一筆任務按鈕個別綁定監聽器，當清單成長至數百筆或頻繁重繪時，將造成 `O(N)` 記憶體負擔與動態節點漏綁問題。**事件委派**利用事件冒泡原理，僅在穩定存在的父容器（如 `<ul id="task-list">`）掛載**單一** `click` 監聽器（複雜度降至 `O(1)`），再以 `event.target.closest()` 向上定位目標按鈕與任務卡片：

```javascript
taskList.addEventListener('click', (event) => {
  // 即使點到按鈕內部的圖示或 span，closest() 也能準確命中
  const btn = event.target.closest('button[data-action]');
  if (!btn || !taskList.contains(btn)) return;

  const itemEl = btn.closest('li[data-id]');
  if (!itemEl) return;

  const { id } = itemEl.dataset;
  const { action } = btn.dataset;
  handleTaskAction(id, action);
});
```

### 4.4.3 元件解耦通訊：`new CustomEvent()`

當應用程式包含多個同步更新的面板（例如任務清單、進度統計與操作日誌）時，可透過原生 `new CustomEvent()` 實作發布-訂閱 (Pub/Sub) 解耦架構，取代已棄用的 `document.createEvent()`：

```javascript
// 發布端：將狀態載荷放入 detail（明確啟用 bubbles）
document.dispatchEvent(new CustomEvent('sprint:change', {
  detail: { action: '新增任務', total: tasks.length },
  bubbles: true,
  cancelable: true,
}));

// 訂閱端：日誌元件獨立接收並渲染
document.addEventListener('sprint:change', (event) => {
  const { action, total } = event.detail;
  appendLog(`${action}（目前共 ${total} 筆）`);
});
```

---

## 4.5 非同步 JS、Event Loop、Fetch 與用戶端儲存

### 4.5.1 單執行緒並發模型與事件迴圈 (Event Loop)

JavaScript 主執行緒是單執行緒的，藉此避免多執行緒同時改寫 DOM 樹造成的競態條件。所有耗時操作（網路 `fetch`、計時器 `setTimeout`、檔案 I/O）皆交由瀏覽器底層 **Web APIs** 非同步執行，完成後再將回呼放入對應任務佇列等待 **Event Loop** 排程：

| 執行區域 / 佇列 | 典型來源 | 排程優先權規則 |
| :--- | :--- | :--- |
| **Call Stack** | 一般同步程式碼、函式呼叫 | **最高優先**：必須完整清空才會進入下個階段 |
| **Microtask Queue** | `Promise.then`、`await` 後續、`queueMicrotask` | **次高優先**：每次 Stack 清空後**全部清空**才允許渲染 |
| **Macrotask Queue** | `setTimeout`、`setInterval`、使用者點擊事件 | **一般優先**：每輪 Event Loop 取出單一任務執行 |

以下經典範例清楚展現「同步 ➔ Microtask ➔ Macrotask」之嚴格執行順序：

```javascript
console.log('1: Sync start');
setTimeout(() => console.log('4: Macrotask'), 0);
Promise.resolve().then(() => console.log('3: Microtask'));
console.log('2: Sync end');
// 永遠依序輸出：1 ➔ 2 ➔ 3 ➔ 4
```

### 4.5.2 `async`/`await` 與具韌性的 `fetch()` 網路擷取

使用 `fetch()` 存取後端 REST API 時，必須牢記三大防禦準則：
1. **必檢 `response.ok`**：`fetch()` 僅在網路斷線、DNS 失敗或請求遭中止時才會 reject；遇到 HTTP `404` 或 `500` 依然會正常 resolve。
2. **必設逾時限制 (`AbortSignal.timeout(ms)`)**：避免不穩定網路導致介面無限期處於載入狀態。逾時觸發時會拋出 `DOMException` 且 `err.name === 'TimeoutError'`（不同於手動 `controller.abort()` 的 `'AbortError'`）。若需同時支援手動取消與逾時，可結合 `AbortSignal.any([controller.signal, AbortSignal.timeout(4000)])`。
3. **保留錯誤根因 (`{ cause }`) 與降級處理**：在 `catch` 區塊包裝錯誤時以 `{ cause: err }` 保留除錯鏈，並視情境提供離線快取或友善提示。

```javascript
async function fetchDevTip(url) {
  try {
    const res = await fetch(url, {
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} ${res.statusText}`);
    }
    return await res.json();
  } catch (err) {
    if (err instanceof DOMException
        && err.name === 'TimeoutError') {
      throw new Error('請求逾時', { cause: err });
    }
    throw err;
  }
}
```

### 4.5.3 用戶端儲存 (`localStorage`) 與 JSON 序列化容錯

瀏覽器提供 `localStorage`（永久同源保存，約 5 MB）與 `sessionStorage`（關閉分頁即清除）兩種同步鍵值字串儲存介面。讀寫複雜物件時須經由 `JSON.stringify()` 與 `JSON.parse()`，且**一律須以 `try/catch` 保護**以防範儲存配額滿載 (`QuotaExceededError`)、無痕模式權限限制或受損 JSON 字串造成應用程式啟動崩潰：

```javascript
function loadTasks(key, seed) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return structuredClone(seed);
    const data = JSON.parse(raw);
    return Array.isArray(data) ? data : structuredClone(seed);
  } catch {
    return structuredClone(seed);
  }
}
```

> ⚠️ **資安警戒**：`localStorage` 並無 `HttpOnly` 保護，同源下的任何腳本皆可直接讀取。**嚴禁**將使用者密碼、信用卡號或高敏感權限金鑰存入 `localStorage`。

---

### 概念核對問答 (CCQ 2)

某前端團隊在開發「動態待辦清單」時，為了防範資安漏洞、避免記憶體洩漏，並確保外部 API 呼叫不會無限期卡住，下列哪一組實作策略最符合現代 Web 標準？

- **A.** 以 `innerHTML` 組合清單 HTML，為每顆按鈕綁 `onclick`，並靠 `fetch()` 自動於 HTTP 404 時拋出例外。
- **B.** 以 `createElement` 搭配 `textContent` 與 `replaceChildren()` 渲染，於父層 `<ul>` 實作事件委派，並以 `AbortSignal.timeout()` 搭配 `response.ok` 檢核。
- **C.** 以 `document.write()` 輸出使用者文字，在 `window` 攔截所有事件後呼叫 `stopPropagation()`，並以同步 XHR 取代 `fetch()`。
- **D.** 以 `innerHTML = ''` 清除後再用樣板字串寫入清單，將事件改為 `var` 全域函式，並設定 `setTimeout(..., 0)` 等待 API 完成。

---

## 4.6 課堂審查除錯挑戰與參考解答

### 程式碼審查題目 (Code Review Challenge)

檢視下列舊式函式，找出其中暗藏的 4 大工程缺陷並說明現代 ES6+ 重構方案：

```javascript
function renderAndLoad(tasks, listEl) {
  var sorted = tasks.sort((a, b) => b.priority - a.priority);
  listEl.innerHTML = '';
  for (var i = 0; i < sorted.length; i++) {
    listEl.innerHTML += `<li>${sorted[i].title}
      <button onclick="del(${i})">刪除</button></li>`;
  }
  fetch('/api/tip').then(r => r.json()).then(showTip);
}
```

### 參考解答與詳細解析

1. **CCQ 1 正解：B (`1 2 true false`)**
   - `const` 不妨礙呼叫不可變陣列方法；`a.toSorted(...)` 建立全新陣列而不改變原陣列 `a` 的順序（故 `a[0].id` 為 `1`、`b[0].id` 為 `2`）。
   - 然而 `toSorted()` 僅為**淺複製**，新陣列中的元素仍指向相同物件參考，排序後 `a[0]` 與 `b[1]` 指向同一記憶體物件，故 `a[0] === b[1]` 為 `true`。
   - `structuredClone(a)` 執行深拷貝，建立全新獨立物件，故 `a[0] === c[0]` 為 `false`。
2. **CCQ 2 正解：B**
   - `createElement` + `textContent` + `replaceChildren()` 可從根源杜絕 DOM XSS 並避免無謂的 HTML 重新解析；父層 `<ul>` 事件委派將監聽器維持在 `O(1)`；`AbortSignal.timeout()` 搭配 `response.ok` 則完整防禦網路掛起與 HTTP 4xx/5xx 靜默失敗。
3. **程式碼審查 4 大缺陷與重構方案**
   - **缺陷 1（資料變異與舊作用域）**：`var` 與 `tasks.sort()` 會直接修改呼叫端傳入的原陣列 ➔ 改用 `const sorted = tasks.toSorted(...)`。
   - **缺陷 2（DOM XSS 與效能崩潰）**：迴圈內反覆執行 `listEl.innerHTML +=` 導致 XSS 漏洞與 `O(N`<sup>`2`</sup>`)` 重建開銷 ➔ 改以 `createElement` + `textContent` 建構節點陣列後，以單次 `listEl.replaceChildren(...nodes)` 更新。
   - **缺陷 3（脆弱行內事件與索引耦合）**：`onclick="del(${i})"` 違反 CSP 且依賴排序後不穩定索引 ➔ 改在 `listEl` 註冊單一 `addEventListener('click', ...)` 事件委派，並以 `closest()` 讀取 `data-id` 與 `data-action`。
   - **缺陷 4（非同步零防護）**：`fetch()` 缺少狀態碼檢查、逾時與錯誤攔截 ➔ 改用 `async/await` 搭配 `AbortSignal.timeout(4000)`、檢查 `if (!res.ok)` 並於 `try/catch` 優雅降級。

---

## 本章重點整理與實作延伸

請開啟 [Lab 04 實習手冊](../../LabDemo/u04_js/lab04_modern_js_dom.md) 與 [Study Sprint 互動範例](../../LabDemo/u04_js/demo/index.html)，親手進行 XSS 攻擊字串測試、`URLSearchParams` 重整保留測試與 Chrome DevTools 離線容錯實測，將本章觀念內化為可遷移至任何前端框架的底層工程實力。
