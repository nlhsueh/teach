---
marp: true
theme: web-theme
_class: lead
paginate: true
html: true
header: '網頁程式設計 (Web) | Ch04 JavaScript'
footer: '[nlh·teach](https://nlhsueh.github.io/teach/) · [網頁程式設計 (Web)](../../index.html) <span class="footer-nav-group"><a class="footer-ch-nav" href="slide03t_css.html" title="上一章：Ch03 CSS3" aria-label="上一章：Ch03 CSS3">‹</a></span>'
---

# Ch04 現代 JavaScript (ES6+)、DOM 操作與事件驅動介面
### Modern JavaScript (ES6+), DOM Manipulation & Event-Driven UI

薛念林 教授 (Professor Nien-Lin Hsueh)
逢甲大學資訊工程學系 · Department of Information Engineering and Computer Science, Feng Chia University

> 本章建立現代前端開發的核心工程能力：從 ES6+ 語意、不可變資料管線與現代內建原語出發，深入安全 DOM 渲染（防禦 XSS）、事件委派架構，最終掌握 Event Loop、`async`/`await`、`fetch()` 逾時控管與用戶端儲存。

<!--
本章為「網頁程式設計」課程第四章，銜接前兩章之語意化 HTML5 與現代 CSS3 版面系統，正式進入瀏覽器端程式邏輯與互動架構設計。教學設計跳脫早期 ES5 過時寫法，直接對齊 ECMAScript 2015 (ES6) 至 ES2024 與 WHATWG DOM Living Standard 之現代工程實務。內容涵蓋五個核心構面：語言作用域與模組化、不可變函式資料處理、防禦 DOM 型跨站腳本攻擊 (DOM XSS) 之安全節點更新、可擴展之事件委派與自訂事件解耦，以及非同步事件迴圈與具容錯能力之網路資料擷取。
-->

---
<!-- _class: outline-slide -->
<!-- header: '本章重點導讀' -->

## 本章重點導讀 (Chapter Outline)

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 核心語言與安全 DOM 操作

- [**4.1 現代 ES6+ 核心語法基礎**](#3)：`const`/`let` 區塊作用域、嚴格相等 `===`、解構、箭頭函式與 ES Modules
- [**4.2 函式資料處理與現代內建原語**](#6)：`map`/`filter`/`reduce`、`.toSorted()`、`.with()`、`structuredClone()`、`Object.groupBy()` 與 `URLSearchParams`
- [**4.3 DOM 選取、走訪與安全修改**](#10)：`querySelector`、`textContent` 防禦 XSS、`replaceChildren()`、CSS 變數橋接與原生 `<dialog>`

</div>
<div class="card">

### 事件架構、非同步與實作演練

- [**4.4 事件驅動程式設計與事件委派**](#13)：`addEventListener`、捕獲與冒泡生命週期、`closest()` 事件委派與 `new CustomEvent()`
- [**4.5 非同步 JS、Event Loop、Fetch 與儲存**](#16)：Call Stack、Microtask/Macrotask 佇列、`async`/`await`、`AbortSignal.timeout()` 與 `localStorage`
- [**4.6 課堂思辨與 Lab 04 實作**](#20)：程式碼審查除錯挑戰、Study Sprint 追蹤器實習手冊與測驗解答解析

</div>
</div>
<div class="callout">
🎯 <strong>學習主軸：</strong>現代前端工程的核心原則是「<strong>不可變資料流 + 安全無 XSS 渲染 + 事件委派解耦 + 具逾時防護的非同步存取</strong>」，所有觀念皆將於 Lab 04 完整串連實作。
</div>
</div>

<!--
本章結構由內而外、由靜態資料操作推進至動態非同步互動。上半部（4.1 至 4.3 節）聚焦於語言基礎與 DOM 安全邊界，強調避免隱含型別轉換、副作用變異以及傳統 innerHTML 導致之資安風險；下半部（4.4 至 4.6 節）建立事件驅動與非同步並發心智模型，釐清瀏覽器單執行緒如何透過 Event Loop 協調非阻塞 I/O，並將全章技術整合至 Lab 04 的 Study Sprint Task & Snippet Tracker 單頁應用程式中。
-->

---
<!-- header: '4.1 現代 ES6+ 核心語法基礎' -->

## 4.1 變數作用域、型別語意與嚴格相等 (`===`)

<div class="card-deck">
<div class="two-columns">
<div class="card">

### `const` / `let` vs 傳統 `var`

| 比較構面 | `var` (舊式，禁用) | `let` | `const` (預設優先) |
| :--- | :---: | :---: | :---: |
| **作用域** | 函式作用域 | 區塊 `{ }` | 區塊 `{ }` |
| **提升行為** | 初始為 `undefined` | 暫時性死區 TDZ | 暫時性死區 TDZ |
| **重複宣告** | 允許（易覆蓋） | 禁止 | 禁止 |
| **重新指派** | 允許 | 允許 | 禁止（綁定不變） |

- **基本型別 (Primitives)**：`string`, `number`, `boolean`, `undefined`, `null`, `symbol`, `bigint`（依值複製）。
- **物件參考 (Objects)**：`Object`, `Array`, `Map`, `Set`, `Function`（依參考傳遞）。

</div>
<div class="card">

### 參考語意與嚴格相等 (`===`)

```javascript
// const 鎖定的是「變數綁定」，而非物件內部屬性
const user = { name: 'Ada', score: 90 };
user.score = 95;       // 合法：修改參考指向的物件內容
// user = {};          // TypeError：不可重新指派綁定

// 永遠使用嚴格相等 ===，杜絕 == 的隱含強制轉型
0 == false;            // true  (危險：轉型為數字)
'' == 0;               // true  (危險：空字串轉為 0)
null == undefined;     // true  (僅此特例常被誤用)

0 === false;           // false (型別不同直接為假)
Object.is(NaN, NaN);   // true  (比 === 更精確處理 NaN)
```

</div>
</div>
<div class="callout">
💡 <strong>工程紀律：</strong>預設一律宣告 <code>const</code>，僅在確需重新指派（如迴圈計數器或狀態替換）時改用 <code>let</code>；全專案全面禁用 <code>var</code> 與寬鬆相等 <code>==</code>。
</div>
</div>

<!--
ES6 引入 let 與 const 徹底修正了 ES5 var 僅具函式作用域 (Function Scope) 與變數提升 (Hoisting) 導致的經典陷阱（例如 for 迴圈中非同步回呼全部讀到最終索引值）。let 與 const 具有區塊作用域與暫時性死區 (Temporal Dead Zone, TDZ)：在宣告語句執行前存取變數會直接拋出 ReferenceError，能提早暴露邏輯缺陷。須特別釐清 const 保護的是識別字綁定 (Binding) 而非深層不可變性；若要確保物件不可變，應搭配 Object.freeze() 或不可變更新策略。此外，Abstract Equality Comparison (==) 牽涉複雜的 ToPrimitive 與 ToNumber 轉型規則，在實務上應一律採用 Strict Equality (===) 或 Object.is()。
-->

---
<!-- header: '4.1 現代 ES6+ 核心語法基礎' -->

## 4.1 現代高表現力語法：樣板字串、解構與展開運算

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 樣板字串與解構賦值 (Destructuring)

```javascript
const task = {
  id: 't-101',
  title: 'ES6 Refactor',
  meta: { priority: 5 },
};

// 1. 物件解構 + 重新命名 + 預設值
const { title: taskName, status = 'todo' } = task;

// 2. 陣列解構（交換變數與拆分首項）
const [first, ...others] = ['es6', 'dom', 'async'];

// 3. 樣板字串 (Template Literals)
const summary = `[${status}] ${taskName} (${first})`;
```

</div>
<div class="card">

### 展開 (`...`)、其餘參數與防禦運算子

```javascript
// 展開運算子 (Spread)：淺拷貝並不可變覆寫屬性
const updated = { ...task, status: 'done' };
const merged = [...others, 'events'];

// 其餘參數 (Rest)：取代舊式 arguments 類陣列
function sumScores(...nums) {
  return nums.reduce((acc, n) => acc + n, 0);
}

// 可選串連 (?.) 與空值合併 (??)
const p = task.meta?.priority ?? 3; // 僅對 null/undefined 生效
const count = 0 ?? 10;              // 結果為 0（不同於 || 的 10）
```

</div>
</div>
<div class="callout">
⚠️ <strong><code>??</code> vs <code>||</code> 關鍵差異：</strong>邏輯或 <code>||</code> 會把 <code>0</code>、<code>''</code>、<code>false</code> 都視為 falsy 而套用預設值；當 <code>0</code> 或空字串是合法值時，務必使用空值合併 <code>??</code>。
</div>
</div>

<!--
本頁整理現代 JavaScript 最常提升可讀性與安全性的語法糖。解構賦值 (Destructuring Assignment) 讓函式參數與 API 回傳物件的欄位擷取更直觀，並支援內建預設值。展開運算子 (Spread Syntax) 常用於物件與陣列的淺拷貝 (Shallow Copy) 與不可變更新，但須注意嵌套子物件仍共享參考。其餘參數 (Rest Parameters) 產生的是真正的 Array 實例，取代舊式難以維護的 arguments 物件。ES2020 的 Optional Chaining (?.) 與 Nullish Coalescing (??) 則有效消除深層屬性檢查的冗長短路判斷，並精準區分「未定義/空值」與「合法假值 (0, false, 空字串)」。
-->

---
<!-- header: '4.1 現代 ES6+ 核心語法基礎' -->

## 4.1 箭頭函式、詞彙 `this` 與 ES Modules 模組化

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 箭頭函式與詞彙綁定 (Lexical `this`)

```javascript
class Timer {
  constructor() { this.seconds = 0; }
  start() {
    // 箭頭函式繼承外層 start() 的詞彙 this
    setInterval(() => {
      this.seconds += 1;
    }, 1000);
  }
}

// 單行表達式可省略大括號與 return
const double = (n) => n * 2;
// 回傳物件字面值須以小括號包覆
const makeItem = (id) => ({ id, done: false });
```

- 箭頭函式無自身 `this` 與 `arguments`，不適合用作物件方法或需要 `this === currentTarget` 的事件處理器。

</div>
<div class="card">

### ES Modules (`import` / `export`)

```html
<!-- 預設自動 defer、啟用嚴格模式、獨立模組作用域 -->
<script type="module" src="./app.js"></script>
```

```javascript
// mathUtils.js — 具名匯出 (Named) 與預設匯出 (Default)
export const TAX_RATE = 0.05;
export function formatScore(n) { return `${n}%`; }
export default class SprintStore { /* ... */ }

// app.js — 靜態解析，支援 Tree-Shaking 最佳化
import SprintStore, { TAX_RATE, formatScore } from './mathUtils.js';
```

- 瀏覽器模組載入遵循 CORS 規範，開發時應以本機伺服器（如 Live Server）開啟，而非直接雙擊 `file://`。

</div>
</div>
</div>

<!--
傳統 function 的 this 取決於呼叫端 (Dynamic Binding)，在回呼函式（如 setTimeout、Array.prototype.map）中極易遺失原始物件上下文，早期常被迫使用 const self = this 或 .bind(this)。箭頭函式 (Arrow Function) 採用詞彙作用域決定 this (Lexical this)，直接捕獲定義當下外層環境的 this，大幅簡化回呼撰寫。ES Modules (ESM) 則是瀏覽器原生的標準模組系統：每個模組擁有獨立作用域（不會汙染全域 window）、強制以 Strict Mode 執行、自動具備 defer 延後執行特性，且因 import/export 屬於靜態語法結構，打包工具能在編譯階段進行靜態依賴分析與 Tree-Shaking 移除未用程式碼。
-->

---
<!-- header: '4.2 函式資料處理與現代內建原語' -->

## 4.2 宣告式陣列資料管線：`map`、`filter` 與 `reduce`

<div class="card-deck">
<div class="two-columns-64">
<div class="card">

### 以宣告式管線取代命令式 `for` 迴圈

```javascript
const tasks = [
  { id: 1, title: 'ES6',  cat: 'es6', priority: 5, done: true },
  { id: 2, title: 'DOM',  cat: 'dom', priority: 4, done: false },
  { id: 3, title: 'XSS',  cat: 'dom', priority: 5, done: true },
];

// 1. filter 篩選 + map 轉換（皆回傳新陣列，不修改原 tasks）
const highTodoTitles = tasks
  .filter((t) => !t.done && t.priority >= 4)
  .map((t) => `[P${t.priority}] ${t.title}`);

// 2. reduce 聚合為單一純量（如優先度總和）
const totalPriority = tasks.reduce((sum, t) => sum + t.priority, 0);
```

</div>
<div class="card">

### 三大高階方法職責對照

| 方法 | 輸入 ➔ 輸出 | 典型用途 |
| :--- | :--- | :--- |
| `filter()` | `N` ➔ `≤ N` | 條件過濾、關鍵字搜尋 |
| `map()` | `N` ➔ `N` | 格式轉換、建構 DOM 節點 |
| `reduce()` | `N` ➔ `1` | 加總、統計、數值聚合 |

- **純函式 (Pure Function)**：相同輸入永遠產生相同輸出，且無外部狀態副作用，易於單元測試與除錯。

</div>
</div>
<div class="callout">
💡 <strong>可讀性準則：</strong>單純分組（將陣列依鍵值歸類為字典）時，改用現代 <code>Object.groupBy()</code> 比手寫 <code>reduce()</code> 累加器更簡潔且無原型汙染風險。
</div>
</div>

<!--
函式程式設計 (Functional Programming) 風格已成為現代前端資料處理的標準。相較於命令式 (Imperative) for 迴圈需要手動維護索引變數與外部空陣列，宣告式 (Declarative) 高階陣列方法 filter、map 與 reduce 清楚表達了資料流的意圖（篩選、映射、摺疊）。由於 filter 與 map 每次呼叫都會回傳全新陣列，能自然串聯為資料轉換管線 (Data Pipeline)。使用 reduce 時務必提供初始值 (Initial Value，例如 0)，以避免空陣列觸發 TypeError。同時應避免在 map 或 filter 回呼內部修改原陣列元素，以維持無副作用之純函式特性。
-->

---
<!-- header: '4.2 函式資料處理與現代內建原語' -->

## 4.2 不可變資料設計：ES2023 陣列複製方法與 `structuredClone()`

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 不可變陣列方法（取代原地變異）

| 舊式（直接變異原陣列 ⚠️） | 現代不可變方法（回傳新陣列 ✅） |
| :--- | :--- |
| `arr.sort(cmp)` | `arr.toSorted(cmp)` |
| `arr.reverse()` | `arr.toReversed()` |
| `arr.splice(i, n, ...x)` | `arr.toSpliced(i, n, ...x)` |
| `arr[i] = val` | `arr.with(i, val)` (支援負索引) |

```javascript
// 原陣列 tasks 保持完好，免除 [...tasks].sort() 樣板碼
const byPri = tasks.toSorted((a, b) => b.priority - a.priority);
const toggled = tasks.with(0, { ...tasks[0], done: true });
const lastDone = tasks.findLast((t) => t.done);
```

</div>
<div class="card">

### 原生深拷貝：`structuredClone()`

```javascript
const snapshot = structuredClone(state);
```

- **完勝 `JSON.parse(JSON.stringify(x))`**：
  - 保留 `Date`、`Map`、`Set`、`RegExp`、`TypedArray`、`undefined` 屬性與循環參考。
  - 無需歷經字串序列化與反序列化之解析開銷。
- **適用邊界（會拋出 `DataCloneError`）**：
  - 不可複製函式 (`Function`)、DOM 節點、`Symbol`、`Promise` 或 `Proxy`。
  - 不保留自訂類別原型鏈與 `#private` 私有欄位。

</div>
</div>
</div>

<!--
早期 JavaScript 的 Array.prototype.sort、reverse 與 splice 均為就地變異 (In-place Mutation)，在狀態管理或 UI 重繪架構中極易引發難以察覺的參考共享臭蟲。ES2023 正式引入 Change Array by Copy 提案：toSorted、toReversed、toSpliced 與 with，讓開發者直接以單一步驟取得修改後的副本，同時支援 findLast 與 findLastIndex 從尾端反向檢索而無需複製反轉陣列。在深拷貝方面，HTML Living Standard 提供的全域函式 structuredClone() 採用結構化複製演算法 (Structured Clone Algorithm)，彌補了傳統 JSON 往返轉換會將 Date 轉為字串、遺失 Map/Set 與 undefined 屬性、遇到循環參考直接崩潰等嚴重缺陷，非常適合建立 Undo/Redo 狀態快照。
-->

---
<!-- header: '4.2 函式資料處理與現代內建原語' -->

## 4.2 現代內建原語：`Object.groupBy()` 與 `URLSearchParams`

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 集合分組：`Object.groupBy()` / `Map.groupBy()`

```javascript
// 單行依字串鍵分組，取代冗長 reduce 寫法
const byCat = Object.groupBy(tasks, (t) => t.cat);
const domItems = byCat['dom'] ?? [];

// 注意：回傳 null-prototype 物件，防禦原型鍵衝突
Object.hasOwn(byCat, 'dom'); // ✅ 正確
// byCat.hasOwnProperty('dom'); // ❌ TypeError!

// 若鍵值為物件參考或須保留 number/boolean 型別：
const byDone = Map.groupBy(tasks, (t) => t.done);
```

</div>
<div class="card">

### 查詢字串處理：`URLSearchParams`

```javascript
// 解析目前網址 ?cat=dom&q=xss&tag=a&tag=b
const params = new URLSearchParams(window.location.search);
const cat = params.get('cat') ?? 'all';
const allTags = params.getAll('tag'); // ['a', 'b']

// 安全組合與更新完整 URL（自動百分比編碼）
const api = new URL('https://api.example.com/tasks');
api.searchParams.set('cat', 'dom');
api.searchParams.set('q', 'C++ & JS'); // 自動編碼特殊字元
// ➔ https://api.example.com/tasks?cat=dom&q=C%2B%2B+%26+JS
```

</div>
</div>
<div class="callout">
📌 <strong>實務要點：</strong>處理完整網址字串時，應使用 <code>new URL(fullUrl).searchParams</code>，切勿直接將含協定與路徑的完整 URL 傳入 <code>new URLSearchParams()</code>。
</div>
</div>

<!--
ES2024 引入的 Object.groupBy() 與 Map.groupBy() 將前端極常見的分組需求內建於標準函式庫。Object.groupBy() 特別回傳原型為 null 的物件 (Object.create(null))，因此即便資料鍵值出現 constructor 或 toString 也不會與 Object.prototype 發生碰撞或原型汙染；但也正因如此，讀取屬性時不可呼叫 hasOwnProperty，而應使用 ES2022 的 Object.hasOwn() 或空值合併運算子。另一方面，URLSearchParams 遵循 application/x-www-form-urlencoded 規範，能正確保留值中內含的等號（如 Base64 尾端 ==）與多值鍵 (getAll)，徹底淘汰容易出錯的手動 split('&') 與 decodeURIComponent 迴圈。
-->

---
<!-- header: '4.2 函式資料處理與現代內建原語' -->

## 概念核對問答 (CCQ 1)

<div class="ccq-columns">
<div class="ccq-text">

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

</div>
<div class="ccq-logo">
<div class="ccq-badge-card">
<div class="ccq-badge-icon">🧠</div>
<strong>CCQ 1</strong><br>
不可變陣列<br>
淺複製 vs 深複製<br>
嚴格相等 <code>===</code>
</div>
</div>
</div>

<!--
本題旨在檢驗學生對三個核心概念的整合理解：(1) const 僅鎖定變數參考綁定，不影響呼叫不變異陣列之複製方法；(2) Array.prototype.toSorted() 雖回傳全新陣列（不改變原陣列 a 的元素順序，故 a[0].id 為 1、b[0].id 為 2），但新陣列內部裝載的仍是原有物件之參考（淺複製），因此排序後移到 b[1] 的物件與 a[0] 指向同一記憶體位址，故 a[0] === b[1] 為 true；(3) structuredClone(a) 執行遞迴深複製，c[0] 為全新建立之獨立物件實例，故 a[0] === c[0] 為 false。正確答案為 B。
-->

---
<!-- header: '4.3 DOM 選取、走訪與安全修改' -->

## 4.3 DOM 樹狀模型、節點選取、屬性與樣式操作

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 現代選取器與精準走訪

```javascript
// 單一元素（找不到回傳 null）與靜態節點清單 (NodeList)
const list = document.querySelector('#task-list');
const cards = document.querySelectorAll('.task-item');

// NodeList 支援直接 forEach，不像舊式 HTMLCollection 會動態變動
cards.forEach((el) => console.log(el.dataset.id));

// 由內向外尋找最近的符合祖先元素（事件委派核心）
const card = clickedEl.closest('li[data-id]');
```

- 優先以 `querySelector` / `querySelectorAll` 搭配語意化 `id` 或 `data-*` 屬性，取代零散的 `getElementsByClassName`。

</div>
<div class="card">

### `dataset` 與 `classList` 狀態控制

```javascript
// HTML: <li class="task-item" data-id="t-101" data-status="todo">
const id = itemEl.dataset.id;          // 't-101'
itemEl.dataset.status = 'done';        // 自動同步 HTML 屬性

// 以 classList 切換狀態類別（避免手拼 className 字串）
banner.classList.add('is-visible');
banner.classList.remove('is-loading');
banner.classList.toggle('is-warn', hasError);
banner.classList.contains('is-warn');  // boolean
```

- `data-user-role` 在 JS 中自動轉為駝峰命名 `element.dataset.userRole`。

</div>
</div>
</div>

<!--
文件物件模型 (Document Object Model, DOM) 將 HTML 檔案解析為記憶體中的樹狀節點結構，是 JavaScript 讀取與操控網頁畫面的唯一標準介面。querySelectorAll 回傳的是靜態 NodeList (Static NodeList)，不會因為迴圈中增刪節點而出現漏項問題，相較於舊式 getElementsByTagName 回傳的動態 HTMLCollection 更為安全。使用 data-* 自訂資料屬性搭配 element.dataset 可將資料識別碼與 CSS 樣式類別徹底解耦，避免設計師更改視覺 class 名稱時意外破壞 JavaScript 邏輯。Element.closest(selector) 則從自身向上沿父鏈走訪，是現代元件事件處理不可或缺的 API。
-->

---
<!-- header: '4.3 DOM 選取、走訪與安全修改' -->

## 4.3 安全 DOM 建構：防禦 DOM XSS 與原子更新 `replaceChildren()`

<div class="card-deck">
<div class="two-columns">
<div class="card">

### ❌ 危險反模式：`innerHTML` 拼接使用者輸入

```javascript
// 若 task.title 為 '<img src=x onerror=alert(1)>'
// 瀏覽器會解析 HTML 並立即執行惡意腳本 (DOM XSS)！
listEl.innerHTML += `<li>${task.title}</li>`;
```

- **雙重危害**：
  1. **資安漏洞**：惡意腳本可竊取 `localStorage` 憑證或劫持使用者工作階段。
  2. **效能與狀態破壞**：`+=` 會重新序列化並銷毀整個父容器內所有子節點與事件監聽器。

</div>
<div class="card">

### ✅ 安全現代標準：`textContent` + `replaceChildren()`

```javascript
function renderList(listEl, tasks) {
  const nodes = tasks.map((task) => {
    const li = document.createElement('li');
    li.className = 'task-item';
    li.dataset.id = task.id;
    li.textContent = task.title; // 永遠視為純文字，零 XSS 風險
    return li;
  });

  // 單次原子替換所有子節點，不觸發 HTML Parser
  listEl.replaceChildren(...nodes);
}
```

- 清空容器請寫 `listEl.replaceChildren()`，取代 `listEl.innerHTML = ''`。

</div>
</div>
</div>

<!--
DOM 型跨站腳本攻擊 (DOM-based Cross-Site Scripting, DOM XSS) 是 OWASP Top 10 長年位居前列的用戶端弱點，最常見成因就是將未淨化的使用者輸入、URL 參數或外部 API 字串寫入 innerHTML、outerHTML 或 insertAdjacentHTML 等危險匯入點 (DOM Sinks)。改用 document.createElement() 建立結構並透過 textContent 寫入文字，瀏覽器會將內容嚴格視為 Text 節點，任何 <script> 或 onerror 標籤都會原封不動以字面顯示。最後透過 Element.prototype.replaceChildren(...nodes) 一次完成清空與插入：它不會啟動 HTML 解析器、相容 Trusted Types 安全政策，且將多次節點更動合併為單筆 MutationObserver 紀錄。
-->

---
<!-- header: '4.3 DOM 選取、走訪與安全修改' -->

## 4.3 JS 與 CSS 狀態橋接及原生互動元件 `<dialog>`

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 透過 CSS 變數傳遞動態狀態

```javascript
// JS 只負責計算數值並寫入 CSS Custom Property
const rate = Math.round((done / total) * 100);
document.documentElement.style.setProperty(
  '--progress',
  `${rate}%`
);
```

```css
/* 視覺呈現、漸層與轉場動畫完全交由 CSS 掌管 */
.progress-fill {
  width: var(--progress, 0%);
  transition: width 0.25s ease;
}
```

- 維持關注點分離：避免在 JS 中硬寫大量行內樣式屬性。

</div>
<div class="card">

### 原生模態對話框 `<dialog>`

```html
<!-- 原生 modal 自動具備無障礙語意，不需手寫 role/aria-modal -->
<dialog id="task-dialog" closedby="any"
  aria-labelledby="dialog-title">
  <form id="task-form">...</form>
</dialog>
```

```javascript
dialog.showModal(); // 自動進入 Top Layer、背景 inert、Esc 關閉
dialog.addEventListener('close', () => {
  dialog.returnValue = ''; // 重設避免下次誤讀舊值
});
```

- CSS 須設定 `dialog:modal` 與 `dialog::backdrop` 之 `overscroll-behavior: contain` 防止底層頁面誤捲動。

</div>
</div>
</div>

<!--
在現代架構中，JavaScript 與 CSS 之間最優雅的橋樑是 CSS 自訂屬性 (CSS Custom Properties) 與 data-* 狀態屬性。以進度條為例，JavaScript 僅需呼叫 style.setProperty() 更新進度百分比，而寬度、顏色過渡與響應式排版則完全保留在樣式表中。對於互動視窗，原生 HTML <dialog> 搭配 showModal() 取代了早期複雜且容易遺漏無障礙細節的手寫 Modal 套件：瀏覽器原生提供 Top Layer 堆疊（免除 z-index 戰爭）、背景頁面惰性化 (Inertness)、鍵盤焦點圈限 (Focus Trapping)、Esc 鍵關閉以及關閉後焦點自動歸位。屬性 closedby="any" 則宣告式啟用點擊背景關閉（Light Dismiss），針對尚未支援的瀏覽器可補上座標判定的漸進增強降級。
-->

---
<!-- header: '4.4 事件驅動程式設計與事件委派' -->

## 4.4 事件驅動模型：`addEventListener` 與傳播三階段

<div class="card-deck">
<div class="flow-strip">
<div class="flow-node"><strong>1. Capturing (捕獲)</strong><code>window ➔ document ➔ 父層</code></div>
<div class="flow-arrow">➔</div>
<div class="flow-node"><strong>2. Target (目標)</strong>實際被點擊之元素 <code>event.target</code></div>
<div class="flow-arrow">➔</div>
<div class="flow-node"><strong>3. Bubbling (冒泡)</strong><code>目標 ➔ 父層 ➔ window</code> (預設監聽)</div>
</div>
<div class="two-columns">
<div class="card">

### 現代綁定 vs 過時寫法

- ❌ **禁用行內事件**（`<button onclick="...">`）：混雜 HTML 與邏輯、違反嚴格 CSP 政策、僅能綁定單一函式。
- ✅ **`addEventListener(type, fn, opts)`**：
  - 同元素同事件可掛載多個獨立監聽器。
  - 支援 `{ once: true }`、`{ passive: true }` 與 `{ signal }` 一次批量解除綁定。

</div>
<div class="card">

### `preventDefault()` vs `stopPropagation()`

```javascript
form.addEventListener('submit', (event) => {
  // 阻止瀏覽器預設送出並重新載入整頁
  event.preventDefault();
  saveTaskFromForm();
});
```

- `event.preventDefault()`：取消預設動作（如表單重整、超連結跳轉），**不影響**事件冒泡。
- `event.stopPropagation()`：阻斷事件向上傳播（慎用，可能破壞上層事件委派與分析追蹤）。

</div>
</div>
</div>

<!--
瀏覽器採用事件驅動程式設計 (Event-Driven Programming) 典範，所有使用者互動與生命週期變化皆透過 DOM Event 分派。根據 W3C UI Events 規範，單一事件在 DOM 樹中的傳播經歷三個階段：捕獲階段 (Capturing Phase，自根節點向目標下行)、目標階段 (Target Phase) 以及冒泡階段 (Bubbling Phase，自目標向根節點回傳)。addEventListener 預設在冒泡階段觸發（除非第三參數設為 capture: true）。相較於 DOM Level 0 的 onclick 屬性會互相覆蓋且無法通過 Content Security Policy (CSP) 檢查，addEventListener 支援多監聽器與 AbortController 訊號自動清理。開發者須明確區分 preventDefault() 與 stopPropagation() 的語意，切勿濫用 stopPropagation()。
-->

---
<!-- header: '4.4 事件驅動程式設計與事件委派' -->

## 4.4 事件委派 (Event Delegation)：動態清單的關鍵架構

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 為什麼不在每個按鈕綁監聽器？

- **記憶體與效能瓶頸**：若清單有 500 筆資料、每筆 4 顆按鈕，個別綁定會建立 **2,000 個監聽器**。
- **動態節點失效**：事後以 JS 新增或篩選重繪的 `<li>` 若未重新綁定，點擊將毫無反應。
- **事件委派原理**：善用事件冒泡，只在**穩定不變的父容器**（如 `<ul id="task-list">`）綁定 **1 個**監聽器（時間與空間複雜度皆為 `O(1)`）。

</div>
<div class="card">

### 標準事件委派實作範式

```javascript
// 全清單僅需 1 個監聽器，動態增刪任務皆自動生效
taskList.addEventListener('click', (event) => {
  // 1. 即使點到按鈕內的圖示，closest() 仍精準命中按鈕
  const btn = event.target.closest('button[data-action]');
  if (!btn || !taskList.contains(btn)) return;

  // 2. 向上找出所屬任務卡片的資料識別碼
  const itemEl = btn.closest('li[data-id]');
  if (!itemEl) return;

  handleTaskAction(itemEl.dataset.id, btn.dataset.action);
});
```

</div>
</div>
<div class="callout">
🎯 <strong>辨別兩大屬性：</strong><code>event.target</code> 是實際最深層被點擊的節點（可能是按鈕裡的 <code>&lt;span&gt;</code>）；<code>event.currentTarget</code> 則是掛載監聽器的父容器 <code>#task-list</code>。
</div>
</div>

<!--
事件委派 (Event Delegation) 是建立在事件冒泡機制上的經典設計模式。當頁面包含頻繁增刪或重繪的動態清單（如待辦事項、表格列、購物車商品）時，將單一監聽器掛載於靜態父容器，能將監聽器數量從 O(N) 降至 O(1)，大幅減少記憶體配置與垃圾回收負擔，且完全免除重建子節點時重複綁定或忘記解除綁定的記憶體洩漏問題。實作上最常犯的錯誤是直接判斷 event.target.tagName === 'BUTTON'：當按鈕內部包含 <span> 或 <svg> 圖示時，點擊圖示會使 event.target 成為子節點而導致判斷失敗；改用 event.target.closest('button[data-action]') 並檢查父容器包含關係，即可確保 100% 穩健命中。
-->

---
<!-- header: '4.4 事件驅動程式設計與事件委派' -->

## 4.4 模組解耦通訊：`new CustomEvent()` 與單向資料流

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 發送端：派發具載荷的自訂事件

```javascript
// 當核心狀態更新時，發布語意化事件，不需認識所有訂閱者
function notifySprintChange(actionLabel, total) {
  const evt = new CustomEvent('sprint:change', {
    detail: { action: actionLabel, total },
    bubbles: true,    // 明確啟用冒泡（預設為 false）
    cancelable: true, // 允許監聽端必要時呼叫 preventDefault
  });
  document.dispatchEvent(evt);
}
```

- 取代過時已棄用的 `document.createEvent()` 與 `initCustomEvent()`。

</div>
<div class="card">

### 接收端：獨立訂閱與單向資料流

```javascript
// 活動日誌面板獨立訂閱，彼此零直接耦合
document.addEventListener('sprint:change', (event) => {
  const { action, total } = event.detail;
  appendLogEntry(`${action}（共 ${total} 筆）`);
});
```

- **單向資料流 (Unidirectional Flow)**：
  1. **User Action**（點擊按鈕／送出表單）
  2. **Immutable State Update**（建立新狀態陣列）
  3. **Render & Notify**（`replaceChildren()` + `CustomEvent`）

</div>
</div>
</div>

<!--
隨著前端應用程式規模成長，若讓任務儲存函式直接呼叫統計卡片、日誌面板、推播通知與儲存模組的更新函式，會形成高度緊密耦合 (Tight Coupling) 的網狀依賴。瀏覽器原生提供的 CustomEvent 建構式實作了標準的發布-訂閱 (Publish-Subscribe) 介面：資料核心只需將結構化載荷放入 event.detail 並呼叫 dispatchEvent()，各個 UI 面板便能獨立監聽並決定如何響應。需注意 bubbles 與 cancelable 預設皆為 false，跨元件傳遞時應顯式設為 true；若涉及 Web Components 之 Shadow DOM 邊界，則需額外設定 composed: true。搭配單向資料流架構，能讓無框架的原生 JS 專案同樣具備清晰可預測的維護性。
-->

---
<!-- header: '4.5 非同步 JS、Event Loop、Fetch 與儲存' -->

## 4.5 瀏覽器並發模型與事件迴圈 (Event Loop)

<div class="card-deck">
<div class="flow-strip">
<div class="flow-node"><strong>Call Stack</strong>單執行緒同步執行堆疊</div>
<div class="flow-arrow">➔</div>
<div class="flow-node"><strong>Web APIs</strong><code>fetch</code> / <code>setTimeout</code> / DOM 事件</div>
<div class="flow-arrow">➔</div>
<div class="flow-node"><strong>Microtask Queue</strong><code>Promise.then</code> / <code>await</code> (優先清空!)</div>
<div class="flow-arrow">➔</div>
<div class="flow-node"><strong>Macrotask Queue</strong><code>setTimeout</code> / UI 事件 (每輪取一)</div>
</div>
<div class="two-columns">
<div class="card">

### 經典執行順序追蹤

```javascript
console.log('1: Sync start');

setTimeout(() => console.log('4: Macrotask'), 0);

Promise.resolve().then(() => {
  console.log('3: Microtask');
});

console.log('2: Sync end');
// 實際輸出順序：1 ➔ 2 ➔ 3 ➔ 4
```

</div>
<div class="card">

### 核心排程規則（必考！）

1. **同步優先**：先執行完當前 Call Stack 內所有同步程式碼。
2. **微任務清空**：每次 Call Stack 清空後，Event Loop 會把 **Microtask Queue 全部執行完畢**（包含執行中新增的微任務）。
3. **宏任務與渲染**：微任務清空後，瀏覽器才決定是否重繪畫面，再從 **Macrotask Queue** 取出下一筆任務執行。

</div>
</div>
</div>

<!--
JavaScript 主執行緒採用單執行緒 (Single-Threaded) 執行模型，避免多執行緒同時操作 DOM 樹引發競態條件 (Race Condition)。為確保網路請求或計時器不阻塞畫面互動，瀏覽器透過宿主環境提供的 Web APIs（在背景執行緒處理網路 I/O 與計時）搭配事件迴圈 (Event Loop) 達成非阻塞並發 (Non-blocking Concurrency)。其中最關鍵的優先權機制在於 Microtask Queue（包含 Promise 回呼、await 後續程式與 queueMicrotask）恆優先於 Macrotask Queue（包含 setTimeout、setInterval 與一般 UI 事件）。即使 setTimeout 延遲設為 0 毫秒，其回呼仍必須等待同步程式與所有已排入的 Microtasks 全部清空後才能執行；因此切忌撰寫無窮遞迴微任務，以免餓死瀏覽器渲染管線。
-->

---
<!-- header: '4.5 非同步 JS、Event Loop、Fetch 與儲存' -->

## 4.5 `Promise`、`async`/`await` 與具韌性的 `fetch()`

<div class="card-deck">
<div class="two-columns-64">
<div class="card">

### 業界標準非同步擷取範式

```javascript
async function fetchTaskTip(url) {
  try {
    const res = await fetch(url, {
      signal: AbortSignal.timeout(4000), // 4 秒自動逾時中止
    });
    // ⚠️ fetch 遇到 HTTP 404/500 不會 reject，必須手動檢查！
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} ${res.statusText}`);
    }
    return await res.json();
  } catch (err) {
    if (err instanceof DOMException && err.name === 'TimeoutError') {
      throw new Error('遠端請求逾時', { cause: err });
    }
    throw err;
  }
}
```

</div>
<div class="card">

### 現代非同步四大防禦要點

- **`response.ok` 必檢**：僅網路中斷、DNS 失敗或中止請求會讓 `fetch()` reject；4xx/5xx 仍屬已回應！
- **`AbortSignal.timeout(ms)`**：單行設定請求期限，逾時拋出 `DOMException` 且 `err.name === 'TimeoutError'`（非 `'AbortError'`）。
- **複合取消**：`AbortSignal.any([userCtrl.signal, AbortSignal.timeout(4000)])`。
- **錯誤鏈結**：`new Error(msg, { cause: err })` 保留原始根因。

</div>
</div>
</div>

<!--
Promise 物件代表一個非同步操作的最終完成（Fulfilled）或失敗（Rejected）狀態，而 ES2017 引入的 async/await 是建立在 Promise 之上的語法糖，讓非同步流程能以近似同步的線性結構撰寫，並統一交由 try/catch/finally 處理例外。在實務使用 Fetch API 時有兩個極易踩雷的陷阱：第一，fetch() 僅在網路層失敗或請求被取消時 reject，HTTP 404 或 500 狀態碼仍會正常 resolve，故必須檢查 response.ok；第二，未設逾時的網路請求可能無限期掛起，現代標準提供宣告式 AbortSignal.timeout(ms) 與複合訊號 AbortSignal.any() 取代早期手動建立 AbortController 搭配 setTimeout 的冗長寫法。須特別留意超時產生之例外名稱為 TimeoutError，可透過 ES2022 Error cause 選項保留完整除錯脈絡。
-->

---
<!-- header: '4.5 非同步 JS、Event Loop、Fetch 與儲存' -->

## 4.5 用戶端儲存：`localStorage`、JSON 序列化與狀態容錯

<div class="card-deck">
<div class="two-columns">
<div class="card">

### `localStorage` 安全讀寫範式

```javascript
const KEY = 'web-lab04-sprint-v1';

function loadTasks(seed) {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return structuredClone(seed);
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : structuredClone(seed);
  } catch {
    // 防止受損 JSON 或無痕隱私權限阻擋導致整頁白屏
    return structuredClone(seed);
  }
}

function saveTasks(next) {
  localStorage.setItem(KEY, JSON.stringify(next));
}
```

</div>
<div class="card">

### 三大用戶端儲存機制比較

| 儲存機制 | 容量上限 | 生命週期 | 適用情境 |
| :--- | :---: | :--- | :--- |
| **`localStorage`** | ~5 MB | 永久（同源共享） | 偏好設定、離線筆記草稿 |
| **`sessionStorage`** | ~5 MB | 關閉分頁即清除 | 單次表單暫存、分頁狀態 |
| **`URLSearchParams`** | 網址長度 | 隨網址分享留存 | 搜尋字詞、篩選排序條件 |

- ⚠️ **資安警語**：`localStorage` 僅存字串且任何同源 JS 皆可讀取，**嚴禁存放密碼、信用卡或高權限認證金鑰**。

</div>
</div>
</div>

<!--
Web Storage API (localStorage 與 sessionStorage) 提供同源 (Same-Origin) 隔離的同步鍵值儲存介面，僅能儲存字串，因此複雜資料結構必須經過 JSON.stringify() 與 JSON.parse() 轉換。實務上絕不可假設 localStorage 永遠可用且格式正確：使用者可能於瀏覽器停用儲存、配額 (QuotaExceededError) 可能滿載，或舊版資料結構已被修改而導致 JSON.parse() 拋出 SyntaxError，故讀寫操作一律應包覆 try/catch 並驗證結構（如 Array.isArray）。此外，將篩選與排序條件同步至 URL 查詢參數 (URLSearchParams) 能讓頁面狀態具備「可重整、可加書籤、可分享連結」的現代網頁體驗。
-->

---
<!-- header: '4.5 非同步 JS、Event Loop、Fetch 與儲存' -->

## 概念核對問答 (CCQ 2)

<div class="ccq-columns">
<div class="ccq-text">

某前端團隊在開發「動態待辦清單」時，為了防範資安漏洞、避免記憶體洩漏，並確保外部 API 呼叫不會無限期卡住，下列哪一組實作策略最符合現代 Web 標準？

- **A.** 以 `innerHTML` 組合清單 HTML，為每顆按鈕綁 `onclick`，並靠 `fetch()` 自動於 HTTP 404 時拋出例外。
- **B.** 以 `createElement` 搭配 `textContent` 與 `replaceChildren()` 渲染，於父層 `<ul>` 實作事件委派，並以 `AbortSignal.timeout()` 搭配 `response.ok` 檢核。
- **C.** 以 `document.write()` 輸出使用者文字，在 `window` 攔截所有事件後呼叫 `stopPropagation()`，並以同步 XHR 取代 `fetch()`。
- **D.** 以 `innerHTML = ''` 清除後再用樣板字串寫入清單，將事件改為 `var` 全域函式，並設定 `setTimeout(..., 0)` 等待 API 完成。

</div>
<div class="ccq-logo">
<div class="ccq-badge-card">
<div class="ccq-badge-icon">🛡️</div>
<strong>CCQ 2</strong><br>
DOM XSS 防禦<br>
事件委派架構<br>
Fetch 逾時與容錯
</div>
</div>
</div>

<!--
本題整合評估第四章後半部三大工程支柱：安全性、可擴展互動與非同步容錯。選項 A 同時犯了三項典型錯誤：innerHTML 拼接引發 DOM XSS、逐顆綁定 onclick 造成動態清單維護困難且違反 CSP，且誤以為 fetch 會在 HTTP 404 時自動 reject。選項 C 的 document.write() 會覆蓋文件流，同步 XHR 更會完全凍結瀏覽器主執行緒。選項 D 仍存有 innerHTML XSS 風險，且 setTimeout 0 無法等待非同步網路回應。唯獨選項 B 正確結合了安全節點建構、原子替換、事件委派、AbortSignal.timeout() 逾時控制與 response.ok 狀態碼檢核。正確答案為 B。
-->

---
<!-- header: '4.6 課堂思辨與 Lab 04 實作' -->

## 課堂程式碼審查挑戰 (Pair Discussion)

<div class="discussion-columns">
<div class="discussion-text">

請兩人一組，於 <strong>3 分鐘</strong>內找出下方舊式程式碼中的 <strong>4 個典型缺陷</strong>，並說明如何以現代 ES6+ 重構：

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

1. **資料變異缺陷**：哪一行會偷偷破壞呼叫端傳入的 `tasks` 陣列？
2. **資安與效能缺陷**：迴圈內的 `listEl.innerHTML +=` 造成哪兩大問題？
3. **事件與維護缺陷**：行內 `onclick="del(${i})"` 有何隱憂？應改用何種模式？
4. **非同步容錯缺陷**：最後一行 `fetch()` 缺少哪三項關鍵防禦機制？

</div>
<div class="discussion-logo">
<div class="ccq-badge-card">
<div class="ccq-badge-icon">🔍</div>
<strong>Code Review</strong><br>
限時 3 分鐘<br>
找出 4 大缺陷<br>
提出現代重構解
</div>
</div>
</div>

<!--
本頁課堂思辨模擬真實團隊的 Pull Request 程式碼審查情境，協助學生將本章理論轉化為實務嗅覺。這段短短七行的函式濃縮了新手最常寫出的四類問題：(1) 使用 var 與就地變異的 tasks.sort() 破壞了輸入陣列順序；(2) 在迴圈中反覆執行 innerHTML += 不僅存在嚴重 DOM XSS 弱點，還會在每次迭代反覆重編整棵子樹導致 O(N 平方) 效能衰退；(3) 行內 onclick 綁定全域函式且依賴排序後索引值，應改為父容器事件委派搭配 data-id 與 data-action；(4) fetch() 鏈結完全遺漏 response.ok 判斷、AbortSignal.timeout() 逾時機制以及 catch 錯誤處理。教師可請各組輪流指出一項缺陷並口頭描述現代重構寫法。
-->

---
<!-- header: '4.6 課堂思辨與 Lab 04 實作' -->

## Lab 04 實作預覽：Study Sprint Task & Snippet Tracker

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 實作專案與核心驗收功能

- 📖 **實習手冊**：[Lab 04 現代 JS 與安全 DOM 實戰](../../lab.html?file=LabDemo/u04_js/lab04_modern_js_dom.md)
- 🚀 **互動展示**：[Study Sprint Demo App](../../LabDemo/u04_js/demo/index.html)

| 模組 | 對應本章技術 |
| :--- | :--- |
| **不可變狀態** | `structuredClone()` Undo、`.toSorted()`、`.with()`、`Object.groupBy()` |
| **安全渲染** | `createElement` + `textContent` + `replaceChildren()`（零 XSS） |
| **互動與彈窗** | 父層 `#task-list` 事件委派、原生 `<dialog>`、`CustomEvent` |
| **非同步與儲存** | `fetch()` + `AbortSignal.timeout(4000)` + 離線降級 + `localStorage` |

</div>
<div class="card">

### 自我檢核攻防清單

1. **XSS 攻擊實測**：新增任務並輸入 `<img src=x onerror=alert(1)>`，確認畫面僅安全顯示純文字。
2. **網址篩選同步**：篩選主題與關鍵字後按重整鍵，確認透過 `URLSearchParams` 完整保留查詢條件。
3. **離線容錯實測**：於 DevTools ➔ Network 切換 **Offline**，點擊「載入遠端範例」，確認優雅降級且 Console 零未捕捉錯誤。
4. **開發環境提醒**：因採 `<script type="module">`，請使用本機伺服器（如 VS Code Live Server 擴充外掛）開啟展示。

</div>
</div>
</div>

<!--
Lab 04 將第四章所有概念整合為一個完整可執行的純原生 JavaScript 網頁應用程式 Study Sprint Task & Snippet Tracker。學生將親自驗證「防禦 DOM XSS」、「不可變狀態與深拷貝復原」、「事件委派」、「原生 dialog 模態框」、「CSS 變數進度條」以及「具逾時與離線降級的 fetch() 呼叫」。手冊亦附帶延伸挑戰題（多層 Undo/Redo 堆疊與 AbortSignal.any() 複合取消），引導學生在進入下一章前端框架或後端整合前，先打下扎實的原生 Web 平台工程功力。
-->

---
<!-- header: '4.6 課堂思辨與 Lab 04 實作' -->

## 本章參考解答與核心總結 (Reference Answers & Summary)

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 隨堂測驗與審查解答

- **CCQ 1 正解：B (`1 2 true false`)**
  - `toSorted()` 不變異原陣列 `a`（`a[0].id === 1`），但屬淺複製故 `a[0] === b[1]` 為 `true`；`structuredClone()` 為深複製故 `a[0] === c[0]` 為 `false`。
- **CCQ 2 正解：B**
  - 結合 `textContent` + `replaceChildren()` 防 XSS、父層事件委派、以及 `AbortSignal.timeout()` + `response.ok` 防呆。
- **Code Review 4 大重構要點**
  1. 改 `const` 與 `tasks.toSorted(...)`；2. 改 `createElement` + `textContent` + `replaceChildren()`；3. 改父層 `addEventListener` + `closest()` + `data-id`；4. 改 `async/await` + `response.ok` + `AbortSignal.timeout()` + `try/catch`。

</div>
<div class="card">

### Ch04 現代 JS 工程心法總結

- **語法紀律**：預設 `const`、嚴格 `===`、ES Modules 模組化。
- **不可變資料**：善用 `.toSorted()`、`.with()`、`structuredClone()` 與 `Object.groupBy()`。
- **安全 DOM**：永遠假設外部輸入不可信，以 `textContent` 與 `replaceChildren()` 築起第一道防線。
- **事件與非同步**：用事件委派與 `CustomEvent` 解耦介面；理解 Microtask 優先權，讓每次 `fetch()` 都有逾時、狀態碼檢查與錯誤降級。

</div>
</div>
</div>

<!--
本頁統整全章 CCQ 與程式碼審查之標準解析，並提煉四項現代前端工程師應內化的開發心法。進入後續課程（無論是後端 API 串接或現代元件化框架）時，框架底層運作原理仍完全建立在本章所學之 ES6+ 語意、不可變資料流、事件模型與 Event Loop 機制之上。充分理解原生 Web 平台原語，不僅能大幅減少對肥大第三方套件的依賴，亦能在效能調校與資安稽核時迅速直指問題根源。
-->

<script>
(function() {
  function initWebSlides() {
    var sections = [];
    var seenTitles = new Set();
    var slideSections = document.querySelectorAll('section[id]');

    slideSections.forEach(function(sec) {
      var header = sec.querySelector('header');
      if (!header) return;
      var title = header.textContent.trim().replace(/^[◄◀]\s*/, '').replace(/\s*[►▶]$/, '').trim();
      if (!title || seenTitles.has(title)) return;
      seenTitles.add(title);
      sections.push({ id: sec.id, title: title });
    });

    if (sections.length === 0) return;

    var allTitles = sections.map(function(s) { return s.title; }).join('');
    var isEn = !/[\u4e00-\u9fa5]/.test(allTitles);
    var txtOutline = isEn ? '📑 Sections' : '📑 快速跳轉章節目錄';
    var txtCount = isEn ? (sections.length + ' sections') : ('共 ' + sections.length + ' 個章節');
    var txtTip = isEn ? 'Click to pin or hover to jump' : '點擊固定或懸停查看所有章節快速跳轉';

    function createLangSwitchBtn(secId) {
      var btn = document.createElement('a');
      btn.className = 'header-lang-switch';
      btn.textContent = isEn ? '🌐 繁' : '🌐 EN';
      btn.title = isEn ? '切換至繁體中文版 (同頁碼)' : 'Switch to English version (same slide)';
      btn.href = '#';
      btn.addEventListener('click', function(e) {
        e.preventDefault();
        e.stopPropagation();
        var loc = window.location;
        var hash = loc.hash || ('#' + (secId || '1'));
        var swapped = loc.pathname.replace(/(slide\d+)([et])(_[^/]*\.html)$/i, function(_, p1, lang, p3) {
          return p1 + (lang.toLowerCase() === 't' ? 'e' : 't') + p3;
        });
        if (swapped !== loc.pathname) {
          window.location.href = swapped + (loc.search || '') + hash;
        }
      });
      return btn;
    }

    function createDropdownWrapper(currentTitle) {
      var wrapper = document.createElement('span');
      wrapper.className = 'header-nav-wrapper';

      var titleSpan = document.createElement('span');
      titleSpan.className = 'header-nav-title';
      titleSpan.title = txtTip;
      titleSpan.appendChild(document.createTextNode(currentTitle));
      var caret = document.createElement('span');
      caret.className = 'nav-caret';
      caret.textContent = ' ▾';
      titleSpan.appendChild(caret);

      titleSpan.addEventListener('click', function(e) {
        e.stopPropagation();
        var wasOpen = wrapper.classList.contains('is-open');
        document.querySelectorAll('.header-nav-wrapper.is-open').forEach(function(w) { w.classList.remove('is-open'); });
        if (!wasOpen) wrapper.classList.add('is-open');
      });

      var dropdown = document.createElement('div');
      dropdown.className = 'nav-dropdown';
      dropdown.addEventListener('click', function(e) { e.stopPropagation(); });

      var dropHeader = document.createElement('div');
      dropHeader.className = 'nav-dropdown-header';
      var tPart = document.createElement('span');
      tPart.textContent = txtOutline;
      var cPart = document.createElement('span');
      cPart.style.fontSize = '11px';
      cPart.style.fontWeight = 'normal';
      cPart.style.color = '#64748b';
      cPart.textContent = txtCount;
      dropHeader.appendChild(tPart);
      dropHeader.appendChild(cPart);
      dropdown.appendChild(dropHeader);

      var grid = document.createElement('div');
      grid.className = 'nav-dropdown-grid';
      sections.forEach(function(s) {
        var item = document.createElement('a');
        item.className = 'nav-dropdown-item' + (s.title === currentTitle ? ' active' : '');
        item.href = '#' + s.id;
        var badge = document.createElement('span');
        badge.className = 'badge';
        badge.textContent = '#' + s.id.padStart(2, '0');
        var itemText = document.createElement('span');
        itemText.className = 'item-text';
        itemText.title = s.title;
        itemText.textContent = s.title;
        item.appendChild(badge);
        item.appendChild(itemText);
        item.addEventListener('click', function() {
          wrapper.classList.remove('is-open');
          dropdown.style.display = 'none';
          window.location.hash = '#' + s.id;
          setTimeout(function() { dropdown.style.display = ''; }, 350);
        });
        grid.appendChild(item);
      });
      dropdown.appendChild(grid);
      wrapper.appendChild(titleSpan);
      wrapper.appendChild(dropdown);
      return wrapper;
    }

    document.addEventListener('click', function(e) {
      if (!e.target.closest('.header-nav-wrapper')) {
        document.querySelectorAll('.header-nav-wrapper.is-open').forEach(function(w) { w.classList.remove('is-open'); });
      }
    });

    slideSections.forEach(function(sec) {
      var header = sec.querySelector('header');
      if (!header || header.dataset.navEnhanced) return;
      header.dataset.navEnhanced = 'true';
      var title = header.textContent.trim().replace(/^[◄◀]\s*/, '').replace(/\s*[►▶]$/, '').trim();
      if (!title) return;
      header.replaceChildren(createLangSwitchBtn(sec.id), createDropdownWrapper(title));
    });

    var secByNum = {};
    sections.forEach(function(s) {
      var m = s.title.match(/^(\d+\.\d+)\b/);
      if (m && !secByNum[m[1]]) secByNum[m[1]] = s.id;
    });
    var outlineSlide = document.querySelector('section.outline-slide, section[id="2"]');
    if (outlineSlide) {
      outlineSlide.querySelectorAll('li').forEach(function(li) {
        var link = li.querySelector(':scope > a, :scope > strong > a');
        if (link) {
          var m = link.textContent.trim().match(/^(\d+\.\d+)\b/);
          if (m && secByNum[m[1]]) link.href = '#' + secByNum[m[1]];
        }
      });
    }

    function updateZoomScale(el) {
      var sec = el.closest('section');
      if (!sec) return;
      var w = el.offsetWidth, h = el.offsetHeight;
      if (!w || !h) return;
      var x = 0, y = 0, cur = el;
      while (cur && cur !== sec && sec.contains(cur)) {
        x += cur.offsetLeft; y += cur.offsetTop; cur = cur.offsetParent;
      }
      var secW = sec.offsetWidth || 1280, secH = sec.offsetHeight || 720;
      var isLeft = el.closest(':is(.two-columns, .two-columns-64, .two-columns-73, .three-columns) > .card:first-child');
      var availW = isLeft ? (secW - 36 - x) : ((x + w) - 36);
      var availH = (y + h) - 30;
      var tag = (el.tagName || '').toLowerCase();
      var cap = (tag === 'pre' || tag === 'marp-pre') ? 1.38 : 2.0;
      var maxS = Math.max(1.0, Math.min(cap, availW / w, availH / h, (secH - 60) / h));
      el.style.setProperty('--zoom-scale', maxS.toFixed(3));
    }
    document.querySelectorAll('.card img:not(.emoji), div.content-figure img:not(.emoji), .card pre, .card marp-pre').forEach(function(el) {
      if (el.dataset.zoomBound) return;
      el.dataset.zoomBound = 'true';
      el.addEventListener('mouseenter', function() { updateZoomScale(el); });
      updateZoomScale(el);
    });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initWebSlides);
  } else {
    initWebSlides();
  }
  setTimeout(initWebSlides, 400);
})();
</script>
