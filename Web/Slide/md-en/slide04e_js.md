---
marp: true
theme: web-theme
_class: lead
paginate: true
html: true
header: 'Web Programming (Web) | Ch04 JavaScript'
footer: '[nlh·teach](https://nlhsueh.github.io/teach/) · [Web Programming (Web)](../../index.html) <span class="footer-nav-group"><a class="footer-ch-nav" href="slide03e_css.html" title="Previous Chapter: Ch03 CSS3" aria-label="Previous Chapter: Ch03 CSS3">‹</a></span>'
---

# Ch04 Modern JavaScript (ES6+), DOM Manipulation & Event-Driven UI
### 現代 JavaScript (ES6+)、DOM 操作與事件驅動介面

Professor Nien-Lin Hsueh (薛念林 教授)
Department of Information Engineering and Computer Science, Feng Chia University

> This chapter builds core modern frontend engineering skills: starting from ES6+ semantics, immutable data pipelines, and modern built-in primitives, advancing through XSS-safe DOM rendering and event delegation, and mastering the Event Loop, `async`/`await`, resilient `fetch()` timeouts, and client-side storage.

<!--
This chapter introduces client-side programming logic and interactive UI architecture for the Web Programming course, building directly upon semantic HTML5 (Ch02) and modern CSS3 layout systems (Ch03). Rather than teaching obsolete ES5 idioms, the curriculum aligns with ECMAScript 2015 (ES6) through ES2024 and the WHATWG DOM Living Standard. It covers five core pillars: lexical scoping and ES Modules, immutable functional data processing, DOM-based Cross-Site Scripting (DOM XSS) prevention via safe node APIs, scalable event delegation and CustomEvent decoupling, and non-blocking concurrency via the browser Event Loop and resilient network fetching.
-->

---
<!-- _class: outline-slide -->
<!-- header: 'Chapter Outline' -->

## Chapter Outline (Key Highlights)

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Core Language & Safe DOM Operations

- [**4.1 Modern ES6+ Core Foundations**](#3): `const`/`let` block scope, strict equality `===`, destructuring, arrow functions & ES Modules
- [**4.2 Functional Data & Modern Built-in Primitives**](#6): `map`/`filter`/`reduce`, `.toSorted()`, `.with()`, `structuredClone()`, `Object.groupBy()` & `URLSearchParams`
- [**4.3 DOM Selection, Traversal & Safe Mutation**](#10): `querySelector`, `textContent` XSS defense, `replaceChildren()`, CSS variables & native `<dialog>`

</div>
<div class="card">

### Events, Async Runtime & Hands-on Lab

- [**4.4 Event-Driven Programming & Event Delegation**](#13): `addEventListener`, capturing/bubbling lifecycle, `closest()` delegation & `new CustomEvent()`
- [**4.5 Async JS, Event Loop, Fetch & Web Storage**](#16): Call Stack, Microtask vs Macrotask queues, `async`/`await`, `AbortSignal.timeout()` & `localStorage`
- [**4.6 Code Review, Lab 04 & Reference Answers**](#20): Debugging challenge, Study Sprint Tracker lab preview & quiz explanations

</div>
</div>
<div class="callout">
🎯 <strong>Core Engineering Theme:</strong> Modern frontend architecture relies on <strong>immutable data flow + XSS-safe DOM updates + O(1) event delegation + timeout-guarded async I/O</strong>, all integrated end-to-end in Lab 04.
</div>
</div>

<!--
The chapter progresses from language semantics and pure in-memory data transformations (Sections 4.1 and 4.2) to browser DOM manipulation and security boundaries (Section 4.3), followed by decoupled event architectures and asynchronous execution models (Sections 4.4 and 4.5). Section 4.6 synthesizes all concepts through a team code-review exercise and the Lab 04 Study Sprint Task & Snippet Tracker application, demonstrating how modern vanilla JavaScript achieves production-grade reliability without third-party frameworks.
-->

---
<!-- header: '4.1 Modern ES6+ Core Foundations' -->

## 4.1 Variables, Block Scope, Value Semantics & Strict Equality (`===`)

<div class="card-deck">
<div class="two-columns">
<div class="card">

### `const` / `let` vs Legacy `var`

| Dimension | `var` (Legacy, Avoid) | `let` | `const` (Default) |
| :--- | :---: | :---: | :---: |
| **Scope** | Function scope | Block `{ }` | Block `{ }` |
| **Hoisting** | Initialized `undefined` | Temporal Dead Zone | Temporal Dead Zone |
| **Redeclaration** | Allowed (unsafe) | Forbidden | Forbidden |
| **Reassignment** | Allowed | Allowed | Forbidden (binding) |

- **Primitives**: `string`, `number`, `boolean`, `undefined`, `null`, `symbol`, `bigint` (copied by value).
- **Objects**: `Object`, `Array`, `Map`, `Set`, `Function` (shared by reference).

</div>
<div class="card">

### Reference Semantics & Strict Equality (`===`)

```javascript
// const locks the variable binding, NOT nested object properties
const user = { name: 'Ada', score: 90 };
user.score = 95;       // Valid: mutates referenced object
// user = {};          // TypeError: cannot reassign binding

// Always use strict equality === to prevent implicit coercion
0 == false;            // true  (unsafe numeric coercion)
'' == 0;               // true  (empty string coerced to 0)
null == undefined;     // true  (special legacy rule)

0 === false;           // false (type mismatch => false)
Object.is(NaN, NaN);   // true  (handles NaN and -0 accurately)
```

</div>
</div>
<div class="callout">
💡 <strong>Engineering Discipline:</strong> Default to <code>const</code>; switch to <code>let</code> only when reassignment is explicitly required. Avoid <code>var</code> and loose equality <code>==</code> across all modern codebases.
</div>
</div>

<!--
ECMAScript 2015 introduced let and const to eliminate classic defects caused by var's function scoping and undefined-initialized hoisting, such as asynchronous callbacks inside for loops sharing a single mutated index variable. Both let and const enforce block scoping and enter a Temporal Dead Zone (TDZ) from block entry until evaluation of the declaration, throwing a ReferenceError on premature access. Crucially, const protects only the identifier binding rather than deep object immutability. Meanwhile, loose equality (==) triggers complex ToPrimitive and ToNumber coercions defined in the Abstract Equality Comparison algorithm; strict equality (===) and Object.is() avoid these surprises by rejecting cross-type comparisons.
-->

---
<!-- header: '4.1 Modern ES6+ Core Foundations' -->

## 4.1 Expressive ES6+ Syntax: Templates, Destructuring & Spread

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Template Literals & Destructuring

```javascript
const task = {
  id: 't-101',
  title: 'ES6 Refactor',
  meta: { priority: 5 },
};

// 1. Object destructuring with aliasing & default value
const { title: taskName, status = 'todo' } = task;

// 2. Array destructuring (head extraction & swapping)
const [first, ...others] = ['es6', 'dom', 'async'];

// 3. Template literals with expression interpolation
const summary = `[${status}] ${taskName} (${first})`;
```

</div>
<div class="card">

### Spread (`...`), Rest & Defensive Operators

```javascript
// Spread syntax: shallow copy & immutable property override
const updated = { ...task, status: 'done' };
const merged = [...others, 'events'];

// Rest parameters: true Array replacing legacy arguments
function sumScores(...nums) {
  return nums.reduce((acc, n) => acc + n, 0);
}

// Optional chaining (?.) & Nullish coalescing (??)
const p = task.meta?.priority ?? 3; // Only triggers on null/undefined
const count = 0 ?? 10;              // 0 (unlike || which yields 10)
```

</div>
</div>
<div class="callout">
⚠️ <strong><code>??</code> vs <code>||</code> Distinction:</strong> Logical OR <code>||</code> treats <code>0</code>, <code>''</code>, and <code>false</code> as falsy and applies the fallback; whenever <code>0</code> or empty string is valid data, use nullish coalescing <code>??</code>.
</div>
</div>

<!--
Destructuring assignment, template literals, spread/rest syntax, and ES2020 null-safety operators dramatically reduce boilerplate while preventing defensive coding errors. Object and array spread create shallow copies suitable for single-level immutable updates, though nested references remain shared until cloned deeply. Rest parameters yield genuine Array instances with full prototype methods, superseding the legacy array-like arguments object. Optional chaining (?.) short-circuits property traversal to undefined when encountering null or undefined, and pairing it with nullish coalescing (??) ensures legitimate falsy values such as numeric zero or empty strings are never inadvertently overwritten by defaults.
-->

---
<!-- header: '4.1 Modern ES6+ Core Foundations' -->

## 4.1 Arrow Functions, Lexical `this` & ES Modules

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Arrow Functions & Lexical `this`

```javascript
class Timer {
  constructor() { this.seconds = 0; }
  start() {
    // Inherits lexical `this` from enclosing start() method
    setInterval(() => {
      this.seconds += 1;
    }, 1000);
  }
}

// Concise single-expression body with implicit return
const double = (n) => n * 2;
// Wrap object literal returns in parentheses
const makeItem = (id) => ({ id, done: false });
```

- Arrow functions lack their own `this` and `arguments`; avoid them for methods or event listeners needing dynamic `this`.

</div>
<div class="card">

### Native ES Modules (`import` / `export`)

```html
<!-- Automatically deferred, strict mode, isolated module scope -->
<script type="module" src="./app.js"></script>
```

```javascript
// mathUtils.js — Named exports & default export
export const TAX_RATE = 0.05;
export function formatScore(n) { return `${n}%`; }
export default class SprintStore { /* ... */ }

// app.js — Statically analyzable (enables tree-shaking)
import SprintStore, { TAX_RATE, formatScore } from './mathUtils.js';
```

- Browser ES Modules enforce CORS; serve files via a local HTTP server (e.g., Live Server) rather than `file://`.

</div>
</div>
</div>

<!--
Standard function declarations bind this dynamically at call time, frequently causing context loss inside callbacks such as setTimeout or event handlers and historically requiring workarounds like const self = this or Function.prototype.bind. Arrow functions resolve this lexically from their defining scope, making asynchronous callbacks clean and predictable. Native ES Modules (ESM) standardize modular decomposition directly in browsers: each module executes once in strict mode within a private lexical scope (preventing global window pollution), defers execution until HTML parsing completes, and enforces static import/export structure so build tools can statically verify dependencies and eliminate dead code via tree-shaking.
-->

---
<!-- header: '4.2 Functional Data & Modern Built-in Primitives' -->

## 4.2 Declarative Data Pipelines: `map`, `filter` & `reduce`

<div class="card-deck">
<div class="two-columns-64">
<div class="card">

### Replacing Imperative Loops with Pure Pipelines

```javascript
const tasks = [
  { id: 1, title: 'ES6',  cat: 'es6', priority: 5, done: true },
  { id: 2, title: 'DOM',  cat: 'dom', priority: 4, done: false },
  { id: 3, title: 'XSS',  cat: 'dom', priority: 5, done: true },
];

// 1. filter + map return new arrays without mutating `tasks`
const highTodoTitles = tasks
  .filter((t) => !t.done && t.priority >= 4)
  .map((t) => `[P${t.priority}] ${t.title}`);

// 2. reduce folds collection into a single scalar metric
const totalPriority = tasks.reduce((sum, t) => sum + t.priority, 0);
```

</div>
<div class="card">

### Higher-Order Array Method Roles

| Method | Shape | Primary Use Case |
| :--- | :--- | :--- |
| `filter()` | `N` ➔ `≤ N` | Predicate filtering, search |
| `map()` | `N` ➔ `N` | Projection, DOM node creation |
| `reduce()` | `N` ➔ `1` | Summation, scalar aggregation |

- **Pure Functions**: Deterministic output for identical input with zero external side effects, simplifying testing and debugging.

</div>
</div>
<div class="callout">
💡 <strong>Readability Rule:</strong> Reserve <code>reduce()</code> for scalar aggregations; when partitioning records into keyed buckets, prefer modern <code>Object.groupBy()</code> for clarity and prototype safety.
</div>
</div>

<!--
Declarative array pipelines express intent directly (selection, projection, aggregation) rather than mechanics (loop counters and accumulator mutations). Because filter() and map() allocate fresh arrays without altering the source reference, they compose cleanly and align with immutable UI state management. Always supply an explicit initial accumulator value to reduce() to prevent TypeError exceptions on empty arrays. Keep callbacks pure by avoiding mutations to input elements or external variables inside map() and filter(), which ensures predictable behavior and straightforward unit testing.
-->

---
<!-- header: '4.2 Functional Data & Modern Built-in Primitives' -->

## 4.2 Immutability by Design: ES2023 Copying Methods & `structuredClone()`

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Non-Mutating Array Methods (ES2023)

| Legacy (Mutates In Place ⚠️) | Modern Copying Method (Safe ✅) |
| :--- | :--- |
| `arr.sort(cmp)` | `arr.toSorted(cmp)` |
| `arr.reverse()` | `arr.toReversed()` |
| `arr.splice(i, n, ...x)` | `arr.toSpliced(i, n, ...x)` |
| `arr[i] = val` | `arr.with(i, val)` (supports `-1`) |

```javascript
// Source `tasks` remains untouched; no `[...tasks].sort()` needed
const byPri = tasks.toSorted((a, b) => b.priority - a.priority);
const toggled = tasks.with(0, { ...tasks[0], done: true });
const lastDone = tasks.findLast((t) => t.done);
```

</div>
<div class="card">

### Native Deep Cloning: `structuredClone()`

```javascript
const snapshot = structuredClone(state);
```

- **Superior to `JSON.parse(JSON.stringify(x))`**:
  - Preserves `Date`, `Map`, `Set`, `RegExp`, `TypedArray`, `undefined` properties, and circular references.
  - Eliminates string serialization and parsing overhead.
- **Known Boundaries (throws `DataCloneError`)**:
  - Cannot clone functions, DOM nodes, `Symbol`, `Promise`, or `Proxy`.
  - Strips custom class prototypes and `#private` fields.

</div>
</div>
</div>

<!--
Legacy array methods such as sort(), reverse(), and splice() mutate arrays in place, creating subtle aliasing bugs when state is shared across UI views. ES2023 introduced non-mutating counterparts (toSorted, toReversed, toSpliced, and with) alongside reverse search helpers (findLast and findLastIndex), enabling concise immutable updates without intermediate shallow-copy boilerplate. For deep cloning nested state such as undo history snapshots, the platform-provided structuredClone() implements the HTML Structured Clone Algorithm, preserving Dates, Maps, Sets, typed arrays, undefined properties, and cyclic graphs that JSON round-tripping corrupts or rejects.
-->

---
<!-- header: '4.2 Functional Data & Modern Built-in Primitives' -->

## 4.2 Modern Built-in Primitives: `Object.groupBy()` & `URLSearchParams`

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Collection Grouping: `Object.groupBy()` / `Map.groupBy()`

```javascript
// Partition any iterable into keyed buckets in one call
const byCat = Object.groupBy(tasks, (t) => t.cat);
const domItems = byCat['dom'] ?? [];

// Returns a null-prototype object (immune to prototype collisions)
Object.hasOwn(byCat, 'dom'); // ✅ Safe
// byCat.hasOwnProperty('dom'); // ❌ TypeError!

// Use Map.groupBy() when keys are objects, numbers, or booleans:
const byDone = Map.groupBy(tasks, (t) => t.done);
```

</div>
<div class="card">

### Query String Handling: `URLSearchParams`

```javascript
// Parse current query ?cat=dom&q=xss&tag=a&tag=b
const params = new URLSearchParams(window.location.search);
const cat = params.get('cat') ?? 'all';
const allTags = params.getAll('tag'); // ['a', 'b']

// Safely construct & update full URLs (auto percent-encoding)
const api = new URL('https://api.example.com/tasks');
api.searchParams.set('cat', 'dom');
api.searchParams.set('q', 'C++ & JS'); // Safely encodes symbols
// ➔ https://api.example.com/tasks?cat=dom&q=C%2B%2B+%26+JS
```

</div>
</div>
<div class="callout">
📌 <strong>Best Practice:</strong> When starting from a full URL string, always access <code>new URL(fullUrl).searchParams</code> rather than passing the entire URL directly into <code>new URLSearchParams()</code>.
</div>
</div>

<!--
ES2024 standardized Object.groupBy() and Map.groupBy() to replace error-prone manual reduce() grouping loops. Object.groupBy() intentionally returns a null-prototype dictionary (Object.getPrototypeOf(result) === null), guaranteeing that keys such as constructor or toString never collide with Object.prototype; consequently, callers must check keys via Object.hasOwn() or nullish coalescing rather than calling hasOwnProperty(). Meanwhile, URLSearchParams replaces fragile split('&') and split('=') query parsers, preserving trailing equals signs in Base64 tokens, supporting multi-value keys via getAll(), and conforming strictly to application/x-www-form-urlencoded encoding rules.
-->

---
<!-- header: '4.2 Functional Data & Modern Built-in Primitives' -->

## Concept Check Question (CCQ 1)

<div class="ccq-columns">
<div class="ccq-text">

Inspect the modern JavaScript snippet below. Which statement accurately describes its console output and runtime behavior?

```javascript
const a = [{ id: 1, p: 2 }, { id: 2, p: 5 }];
const b = a.toSorted((x, y) => y.p - x.p);
const c = structuredClone(a);
console.log(a[0].id, b[0].id, a[0] === b[1], a[0] === c[0]);
```

- **A.** Logs `2 2 true false` because `toSorted()` reorders the array in place while cloning nested objects.
- **B.** Logs `1 2 true false` because `toSorted()` creates a shallow-copied array while `structuredClone()` deep-clones objects.
- **C.** Logs `1 2 false false` because both `toSorted()` and `structuredClone()` deep-clone every element object.
- **D.** Throws a `TypeError` at runtime because an array declared with `const` cannot invoke `toSorted()`.

</div>
<div class="ccq-logo">
<div class="ccq-badge-card">
<div class="ccq-badge-icon">🧠</div>
<strong>CCQ 1</strong><br>
Immutable Arrays<br>
Shallow vs Deep Copy<br>
Strict Equality <code>===</code>
</div>
</div>
</div>

<!--
This concept check evaluates three interlocking foundations simultaneously: (1) const restricts variable reassignment, not calling non-mutating array methods; (2) Array.prototype.toSorted() returns a new array without mutating source array a (so a[0].id remains 1 while b[0].id is 2), yet the elements inside b are shallow references to the original objects, meaning a[0] and b[1] reference the exact same object identity (a[0] === b[1] is true); (3) structuredClone(a) recursively allocates independent copies of nested objects, so a[0] === c[0] evaluates to false. Correct answer: B.
-->

---
<!-- header: '4.3 DOM Selection, Traversal & Safe Mutation' -->

## 4.3 DOM Tree, Selection, Traversal & State Attributes

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Modern Selectors & Ancestor Traversal

```javascript
// Single element (or null) & static NodeList snapshot
const list = document.querySelector('#task-list');
const cards = document.querySelectorAll('.task-item');

// Static NodeList supports direct forEach without live-mutation bugs
cards.forEach((el) => console.log(el.dataset.id));

// Walk upward from target to nearest matching ancestor
const card = clickedEl.closest('li[data-id]');
```

- Prefer `querySelector` / `querySelectorAll` with semantic `id` or `data-*` hooks over live `HTMLCollection` methods.

</div>
<div class="card">

### `dataset` & `classList` State Control

```javascript
// HTML: <li class="task-item" data-id="t-101" data-status="todo">
const id = itemEl.dataset.id;          // 't-101'
itemEl.dataset.status = 'done';        // Syncs HTML attribute

// Manage visual state classes cleanly via classList
banner.classList.add('is-visible');
banner.classList.remove('is-loading');
banner.classList.toggle('is-warn', hasError);
banner.classList.contains('is-warn');  // boolean
```

- Hyphenated `data-user-role` maps automatically to camelCase `element.dataset.userRole`.

</div>
</div>
</div>

<!--
The Document Object Model (DOM) represents parsed HTML as an in-memory tree of Element, Text, and Document nodes exposed to JavaScript. querySelectorAll() returns a static NodeList snapshot that supports forEach() and never shifts indices mid-iteration when nodes are inserted or removed, avoiding a common hazard of legacy live HTMLCollections returned by getElementsByClassName(). Using custom data-* attributes via element.dataset decouples JavaScript behavior hooks from CSS presentation classes, while Element.prototype.closest() enables robust upward traversal from deeply nested interactive targets.
-->

---
<!-- header: '4.3 DOM Selection, Traversal & Safe Mutation' -->

## 4.3 Safe DOM Creation: Defending Against XSS with `replaceChildren()`

<div class="card-deck">
<div class="two-columns">
<div class="card">

### ❌ Dangerous Anti-Pattern: Untrusted `innerHTML`

```javascript
// If task.title is '<img src=x onerror=alert(1)>'
// The HTML parser executes arbitrary JavaScript (DOM XSS)!
listEl.innerHTML += `<li>${task.title}</li>`;
```

- **Dual Hazard**:
  1. **Security Vulnerability**: Attackers can steal `localStorage` data or hijack active user sessions.
  2. **Performance & State Loss**: `+=` re-serializes and destroys every child node and attached listener inside `listEl`.

</div>
<div class="card">

### ✅ Modern Safe Standard: `textContent` + `replaceChildren()`

```javascript
function renderList(listEl, tasks) {
  const nodes = tasks.map((task) => {
    const li = document.createElement('li');
    li.className = 'task-item';
    li.dataset.id = task.id;
    li.textContent = task.title; // Always literal text: zero XSS
    return li;
  });

  // Atomic child replacement with zero HTML parser overhead
  listEl.replaceChildren(...nodes);
}
```

- Clear containers with `listEl.replaceChildren()` instead of `listEl.innerHTML = ''`.

</div>
</div>
</div>

<!--
DOM-based Cross-Site Scripting (DOM XSS) arises whenever untrusted user input, URL query parameters, or third-party API strings flow into HTML-parsing sinks such as innerHTML, outerHTML, or insertAdjacentHTML. Constructing elements with document.createElement() and assigning user-supplied text exclusively via textContent guarantees the browser creates literal Text nodes, rendering payloads like <script> or onerror attributes harmlessly as visible text. Committing the rendered list via Element.prototype.replaceChildren(...nodes) performs atomic clearing and insertion without invoking the HTML parser, satisfies strict Trusted Types Content Security Policies, and batches DOM changes into a single MutationObserver record.
-->

---
<!-- header: '4.3 DOM Selection, Traversal & Safe Mutation' -->

## 4.3 Bridging JS State to CSS & Native `<dialog>` Overlays

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Passing Dynamic State via CSS Custom Properties

```javascript
// JavaScript computes numeric state and updates a CSS variable
const rate = Math.round((done / total) * 100);
document.documentElement.style.setProperty(
  '--progress',
  `${rate}%`
);
```

```css
/* Presentation, gradients & transitions stay purely in CSS */
.progress-fill {
  width: var(--progress, 0%);
  transition: width 0.25s ease;
}
```

- Preserves clean separation of concerns without scattered inline styles.

</div>
<div class="card">

### Native Modal Overlays with `<dialog>`

```html
<!-- Native modal handles semantics; omit role="dialog" & aria-modal -->
<dialog id="task-dialog" closedby="any"
  aria-labelledby="dialog-title">
  <form id="task-form">...</form>
</dialog>
```

```javascript
dialog.showModal(); // Top Layer, inert background, Esc & focus return
dialog.addEventListener('close', () => {
  dialog.returnValue = ''; // Reset to prevent stale values
});
```

- Pair with `overscroll-behavior: contain` on `dialog:modal` and `dialog::backdrop` to prevent background page scroll chaining.

</div>
</div>
</div>

<!--
Modern web architecture bridges JavaScript state and CSS styling cleanly through CSS Custom Properties (style.setProperty) and data-* attributes rather than mutating dozens of inline layout styles from script. For modal workflows, the native HTML <dialog> element opened via showModal() replaces brittle custom modal libraries by providing browser-managed Top Layer promotion (eliminating z-index conflicts), background page inertness, keyboard focus trapping, Esc dismissal, and automatic focus restoration to the triggering button upon close. Adding closedby="any" enables declarative backdrop light-dismissal, with a small pointer-coordinate fallback ensuring consistent behavior in browsers that have not yet shipped closedby.
-->

---
<!-- header: '4.4 Event-Driven Programming & Event Delegation' -->

## 4.4 Event-Driven Model: `addEventListener` & Propagation Phases

<div class="card-deck">
<div class="flow-strip">
<div class="flow-node"><strong>1. Capturing</strong><code>window ➔ document ➔ Parent</code></div>
<div class="flow-arrow">➔</div>
<div class="flow-node"><strong>2. Target</strong>Exact clicked node <code>event.target</code></div>
<div class="flow-arrow">➔</div>
<div class="flow-node"><strong>3. Bubbling</strong><code>Target ➔ Parent ➔ window</code> (Default)</div>
</div>
<div class="two-columns">
<div class="card">

### Modern Binding vs Legacy Inline Handlers

- ❌ **Avoid inline `onclick="..."`**: mixes HTML & JS, violates strict CSP policies, and allows only one handler.
- ✅ **`addEventListener(type, fn, opts)`**:
  - Supports multiple independent listeners per element.
  - Supports `{ once: true }`, `{ passive: true }`, and `{ signal }` for clean batch teardown.

</div>
<div class="card">

### `preventDefault()` vs `stopPropagation()`

```javascript
form.addEventListener('submit', (event) => {
  // Cancel default browser page reload on form submission
  event.preventDefault();
  saveTaskFromForm();
});
```

- `event.preventDefault()`: Cancels browser default action (form reload, link navigation) **without** stopping bubbling.
- `event.stopPropagation()`: Halts upward propagation (use sparingly—can break ancestor delegation and analytics).

</div>
</div>
</div>

<!--
Browser UIs follow the Event-Driven Programming paradigm governed by the W3C UI Events specification. Each dispatched DOM event traverses three phases: the Capturing phase descending from window to the target's parent, the Target phase at the originating element, and the Bubbling phase ascending back to window (where addEventListener invokes callbacks by default). Unlike legacy DOM Level 0 onclick attributes, addEventListener permits multiple decoupled listeners, complies with strict Content Security Policies (no unsafe-inline scripts), and accepts AbortSignal options for bulk cleanup. Developers should distinguish preventDefault() from stopPropagation() carefully, avoiding premature propagation blocking that breaks ancestor delegation.
-->

---
<!-- header: '4.4 Event-Driven Programming & Event Delegation' -->

## 4.4 Event Delegation Pattern for Dynamic Lists

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Why Avoid Per-Button Listeners?

- **Memory Overhead**: 500 task rows × 4 action buttons = **2,000 separate listeners** allocated in memory.
- **Dynamic Node Drift**: Newly inserted or re-rendered `<li>` items fail to respond unless listeners are manually rebound.
- **Delegation Advantage**: Leverage bubbling to attach **1 single listener** on the stable parent container (`<ul id="task-list">`) — `O(1)` memory and setup cost.

</div>
<div class="card">

### Robust Event Delegation Implementation

```javascript
// Single O(1) listener handles all current & future list buttons
taskList.addEventListener('click', (event) => {
  // 1. closest() matches even when clicking an icon inside <button>
  const btn = event.target.closest('button[data-action]');
  if (!btn || !taskList.contains(btn)) return;

  // 2. Locate enclosing task card & extract its semantic ID
  const itemEl = btn.closest('li[data-id]');
  if (!itemEl) return;

  handleTaskAction(itemEl.dataset.id, btn.dataset.action);
});
```

</div>
</div>
<div class="callout">
🎯 <strong>Key Property Contrast:</strong> <code>event.target</code> is the deepest node actually clicked (possibly an inner <code>&lt;span&gt;</code>); <code>event.currentTarget</code> is always the parent element <code>#task-list</code> holding the listener.
</div>
</div>

<!--
Event Delegation exploits DOM event bubbling to manage interactions across large or frequently re-rendered collections through a single listener attached to a stable ancestor element. This reduces listener allocation from O(N) to O(1), prevents detached-node memory leaks when items are replaced via replaceChildren(), and automatically supports elements inserted dynamically later. Crucially, delegation handlers must use event.target.closest(selector) rather than checking event.target.tagName directly, because clicking a nested span, SVG icon, or text node inside a button sets event.target to that child rather than the button itself.
-->

---
<!-- header: '4.4 Event-Driven Programming & Event Delegation' -->

## 4.4 Decoupled UI Communication with `new CustomEvent()`

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Publisher: Dispatching Structured Custom Events

```javascript
// State layer announces semantic changes without knowing subscribers
function notifySprintChange(actionLabel, total) {
  const evt = new CustomEvent('sprint:change', {
    detail: { action: actionLabel, total },
    bubbles: true,    // Explicit opt-in (defaults to false)
    cancelable: true, // Allows listeners to call preventDefault()
  });
  document.dispatchEvent(evt);
}
```

- Replaces deprecated `document.createEvent()` and `initCustomEvent()`.

</div>
<div class="card">

### Subscriber & Unidirectional Data Flow

```javascript
// Activity log panel subscribes independently (zero direct coupling)
document.addEventListener('sprint:change', (event) => {
  const { action, total } = event.detail;
  appendLogEntry(`${action} (${total} tasks)`);
});
```

- **Unidirectional UI Flow**:
  1. **User Action** (delegated click / form submit)
  2. **Immutable State Update** (new state array + snapshot)
  3. **Render & Notify** (`replaceChildren()` + `CustomEvent`)

</div>
</div>
</div>

<!--
As vanilla JavaScript applications grow, directly invoking every sidebar widget, notification banner, and logger from inside state mutation functions creates tight coupling. The standard CustomEvent constructor provides a native Publish-Subscribe mechanism built into EventTarget: state transitions package structured payloads in event.detail and call dispatchEvent(), allowing independent UI panels to subscribe without cross-module circular dependencies. Remember that bubbles and cancelable both default to false and must be explicitly enabled when cross-tree propagation or cancellation is desired (add composed: true when traversing Shadow DOM boundaries).
-->

---
<!-- header: '4.5 Async JS, Event Loop, Fetch & Web Storage' -->

## 4.5 Browser Concurrency Model & The Event Loop

<div class="card-deck">
<div class="flow-strip">
<div class="flow-node"><strong>Call Stack</strong>Single-threaded sync execution</div>
<div class="flow-arrow">➔</div>
<div class="flow-node"><strong>Web APIs</strong><code>fetch</code> / <code>setTimeout</code> / DOM events</div>
<div class="flow-arrow">➔</div>
<div class="flow-node"><strong>Microtask Queue</strong><code>Promise.then</code> / <code>await</code> (Drained first!)</div>
<div class="flow-arrow">➔</div>
<div class="flow-node"><strong>Macrotask Queue</strong><code>setTimeout</code> / UI events (One per tick)</div>
</div>
<div class="two-columns">
<div class="card">

### Classic Execution Order Trace

```javascript
console.log('1: Sync start');

setTimeout(() => console.log('4: Macrotask'), 0);

Promise.resolve().then(() => {
  console.log('3: Microtask');
});

console.log('2: Sync end');
// Guaranteed output order: 1 ➔ 2 ➔ 3 ➔ 4
```

</div>
<div class="card">

### Core Scheduling Rules (Essential!)

1. **Synchronous First**: Run the current Call Stack to completion without preemption.
2. **Drain Microtasks**: Immediately after the stack empties, exhaust the **entire Microtask Queue** (including newly queued microtasks).
3. **Render & Next Macrotask**: Browser may paint a frame, then dequeues the next single **Macrotask**.

</div>
</div>
</div>

<!--
JavaScript executes on a single main thread to avoid race conditions when mutating the DOM tree. Non-blocking I/O is achieved through browser-hosted Web APIs (running network requests, timers, and file reads off-thread) coordinated by the Event Loop. The most critical priority rule is that the Microtask Queue (Promise reactions, async/await continuations, and queueMicrotask) always drains completely before the browser paints or dequeues the next Macrotask (setTimeout, setInterval, UI events). Even a zero-millisecond timer waits behind all synchronous code and all queued microtasks; consequently, recursive microtask chains can starve rendering and freeze the UI.
-->

---
<!-- header: '4.5 Async JS, Event Loop, Fetch & Web Storage' -->

## 4.5 `Promise`, `async`/`await` & Resilient `fetch()`

<div class="card-deck">
<div class="two-columns-64">
<div class="card">

### Production-Grade Async Fetch Pattern

```javascript
async function fetchTaskTip(url) {
  try {
    const res = await fetch(url, {
      signal: AbortSignal.timeout(4000), // 4s declarative deadline
    });
    // ⚠️ fetch() does NOT reject on HTTP 404/500 — check res.ok!
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} ${res.statusText}`);
    }
    return await res.json();
  } catch (err) {
    if (err instanceof DOMException && err.name === 'TimeoutError') {
      throw new Error('Remote request timed out', { cause: err });
    }
    throw err;
  }
}
```

</div>
<div class="card">

### Four Async Resilience Pillars

- **Always Check `response.ok`**: `fetch()` rejects only on network failure or abort; HTTP 4xx/5xx still resolves!
- **`AbortSignal.timeout(ms)`**: Declarative timeout throwing `DOMException` with `err.name === 'TimeoutError'` (not `'AbortError'`).
- **Composite Cancel**: `AbortSignal.any([ctrl.signal, AbortSignal.timeout(4000)])`.
- **Error Cause Chain**: `new Error(msg, { cause: err })` preserves root cause.

</div>
</div>
</div>

<!--
Promises model eventual asynchronous settlement (fulfilled or rejected), while async/await provides structured sequential syntax with unified try/catch/finally error handling. Two classic Fetch API pitfalls cause production incidents: first, HTTP error responses such as 404 Not Found or 500 Internal Server Error resolve normally rather than rejecting, making explicit response.ok inspection mandatory; second, unbounded network requests can hang indefinitely on poor connections. Modern browsers support AbortSignal.timeout(ms) and AbortSignal.any() to declaratively enforce deadlines and combine user-initiated cancellation without manual setTimeout timer bookkeeping, while ES2022 Error cause preserves diagnostic chains across abstraction layers.
-->

---
<!-- header: '4.5 Async JS, Event Loop, Fetch & Web Storage' -->

## 4.5 Client-Side Persistence: `localStorage`, JSON & Fault Tolerance

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Defensive `localStorage` Read/Write Pattern

```javascript
const KEY = 'web-lab04-sprint-v1';

function loadTasks(seed) {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return structuredClone(seed);
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : structuredClone(seed);
  } catch {
    // Guard against corrupted JSON or blocked storage permissions
    return structuredClone(seed);
  }
}

function saveTasks(next) {
  localStorage.setItem(KEY, JSON.stringify(next));
}
```

</div>
<div class="card">

### Client-Side Storage Comparison

| Mechanism | Capacity | Lifetime | Ideal Use Case |
| :--- | :---: | :--- | :--- |
| **`localStorage`** | ~5 MB | Persistent (same-origin) | User preferences, offline notes |
| **`sessionStorage`** | ~5 MB | Cleared on tab close | Multi-step form drafts |
| **`URLSearchParams`** | URL length | Shared with link | Search queries, active filters |

- ⚠️ **Security Warning**: `localStorage` is readable by any script on the same origin—**never store passwords, payment details, or sensitive auth secrets**.

</div>
</div>
</div>

<!--
The Web Storage API provides synchronous, origin-isolated key-value persistence limited to UTF-16 strings, requiring JSON.stringify() and JSON.parse() for structured state. Defensive production code never assumes storage access succeeds or contains valid schema: private browsing quotas (QuotaExceededError), disabled storage policies, or corrupted legacy entries can throw exceptions and crash startup unless wrapped in try/catch with runtime validation (such as Array.isArray) and clean fallback seeds. Complementing localStorage with URLSearchParams ensures filter and sort views remain bookmarkable, shareable, and resilient across page reloads.
-->

---
<!-- header: '4.5 Async JS, Event Loop, Fetch & Web Storage' -->

## Concept Check Question (CCQ 2)

<div class="ccq-columns">
<div class="ccq-text">

A frontend team is building a dynamic task tracker and wants to prevent DOM XSS, avoid listener memory leaks, and stop slow API requests from hanging indefinitely. Which strategy follows modern Web standards?

- **A.** Render list items via `innerHTML`, attach `onclick` to each button, and rely on `fetch()` to reject HTTP 404 errors automatically.
- **B.** Render nodes via `createElement` + `textContent` + `replaceChildren()`, delegate clicks on parent `<ul>`, and guard `fetch()` with `AbortSignal.timeout()` and `response.ok`.
- **C.** Output user text via `document.write()`, intercept all clicks on `window` using `stopPropagation()`, and replace `fetch()` with synchronous XHR.
- **D.** Clear via `innerHTML = ''` then inject template strings, bind events to `var` global functions, and wrap the API call in `setTimeout(..., 0)`.

</div>
<div class="ccq-logo">
<div class="ccq-badge-card">
<div class="ccq-badge-icon">🛡️</div>
<strong>CCQ 2</strong><br>
DOM XSS Defense<br>
Event Delegation<br>
Fetch Timeout &amp; Guards
</div>
</div>
</div>

<!--
This question synthesizes three critical architectural pillars from the second half of Chapter 04: client-side security, scalable DOM interaction, and resilient asynchronous networking. Option A introduces DOM XSS via innerHTML, violates CSP with per-button inline onclick handlers, and erroneously assumes fetch() rejects HTTP 404 responses. Option C relies on destructive document.write() and main-thread-blocking synchronous XHR. Option D retains innerHTML XSS vulnerabilities and misuses setTimeout(0) for asynchronous coordination. Only Option B correctly pairs XSS-safe node construction and atomic replaceChildren(), O(1) parent event delegation, declarative AbortSignal.timeout() deadlines, and explicit response.ok validation. Correct answer: B.
-->

---
<!-- header: '4.6 Code Review, Lab 04 & Reference Answers' -->

## Pair Discussion: Code Review Debugging Challenge

<div class="discussion-columns">
<div class="discussion-text">

In pairs, take <strong>3 minutes</strong> to diagnose the <strong>4 classic bugs</strong> in this legacy function and propose modern ES6+ fixes:

```javascript
function renderAndLoad(tasks, listEl) {
  var sorted = tasks.sort((a, b) => b.priority - a.priority);
  listEl.innerHTML = '';
  for (var i = 0; i < sorted.length; i++) {
    listEl.innerHTML += `<li>${sorted[i].title}
      <button onclick="del(${i})">Delete</button></li>`;
  }
  fetch('/api/tip').then(r => r.json()).then(showTip);
}
```

1. **Mutation Bug**: Which statement silently corrupts the caller's `tasks` array?
2. **Security & Performance Bug**: What two flaws occur in `listEl.innerHTML +=` inside the loop?
3. **Event Architecture Bug**: Why is inline `onclick="del(${i})"` fragile? What replaces it?
4. **Async Resilience Bug**: Which three safeguards are missing from the `fetch()` call?

</div>
<div class="discussion-logo">
<div class="ccq-badge-card">
<div class="ccq-badge-icon">🔍</div>
<strong>Code Review</strong><br>
3-Min Challenge<br>
Spot 4 Classic Bugs<br>
Propose ES6+ Fixes
</div>
</div>
</div>

<!--
This peer review exercise simulates a realistic Pull Request audit to sharpen students' ability to identify subtle client-side defects. Four anti-patterns are compressed into seven lines: (1) legacy var scoping paired with in-place tasks.sort() mutating the caller's array; (2) repeated innerHTML += inside a loop exposing DOM XSS while triggering quadratic O(N squared) HTML re-parsing and listener teardown; (3) inline onclick coupled to global functions and post-sort array indices rather than parent-level event delegation with data-id and data-action attributes; and (4) an unguarded fetch() chain lacking response.ok inspection, AbortSignal.timeout() deadline protection, and error handling via catch or try/catch.
-->

---
<!-- header: '4.6 Code Review, Lab 04 & Reference Answers' -->

## Lab 04 Preview: Study Sprint Task & Snippet Tracker

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Hands-on Project & Core Features

- 📖 **Lab Manual**: [Lab 04 Modern JS & Safe DOM Guide](../../lab.html?file=LabDemo/u04_js/lab04_modern_js_dom.md)
- 🚀 **Live Demo**: [Study Sprint Interactive App](../../LabDemo/u04_js/demo/index.html)

| Module | Chapter 04 Techniques Applied |
| :--- | :--- |
| **Immutable State** | `structuredClone()` Undo, `.toSorted()`, `.with()`, `Object.groupBy()` |
| **Safe Rendering** | `createElement` + `textContent` + `replaceChildren()` (Zero XSS) |
| **Events & Modal** | `#task-list` Event Delegation, native `<dialog>`, `CustomEvent` |
| **Async & Storage** | `fetch()` + `AbortSignal.timeout(4000)` + offline fallback + `localStorage` |

</div>
<div class="card">

### Verification & Security Checklist

1. **XSS Resilience Test**: Add a task titled `<img src=x onerror=alert(1)>` and confirm it renders harmlessly as plain text.
2. **URL Filter Sync**: Filter by category/keyword and reload the page; verify `URLSearchParams` preserves the view.
3. **Offline Fallback Test**: Toggle DevTools ➔ Network to **Offline**, click **Fetch Tip**, and verify graceful fallback with zero uncaught errors.
4. **Local Server Tip**: Because `index.html` uses `<script type="module">`, open via a local HTTP server (e.g., VS Code Live Server extension).

</div>
</div>
</div>

<!--
Lab 04 integrates every concept from Chapter 04 into a runnable, zero-dependency Study Sprint Task & Snippet Tracker web application. Students verify DOM XSS immunity against live HTML injection payloads, inspect immutable state snapshots via structuredClone(), test O(1) parent event delegation, experience native modal <dialog> accessibility and scroll containment, and simulate network failures in Chrome DevTools to validate AbortSignal.timeout() and graceful offline degradation. Bonus challenges invite extending single-step undo into a multi-level Undo/Redo stack and combining user cancellation with deadlines via AbortSignal.any().
-->

---
<!-- header: '4.6 Code Review, Lab 04 & Reference Answers' -->

## Reference Answers & Chapter Summary

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Concept Checks & Code Review Solutions

- **CCQ 1 Answer: B (`1 2 true false`)**
  - `toSorted()` preserves `a` (`a[0].id === 1`) via shallow copy (`a[0] === b[1]` is `true`); `structuredClone()` deep-clones objects (`a[0] === c[0]` is `false`).
- **CCQ 2 Answer: B**
  - Combines XSS-safe `textContent` + `replaceChildren()`, parent `<ul>` event delegation, and `AbortSignal.timeout()` + `response.ok`.
- **Code Review 4 Fixes**
  1. Use `const` & `tasks.toSorted(...)`; 2. Build nodes with `createElement` + `textContent` + `replaceChildren()`; 3. Use parent `addEventListener` + `closest()` + `data-id`; 4. Use `async/await` + `response.ok` + `AbortSignal.timeout()` + `try/catch`.

</div>
<div class="card">

### Ch04 Modern JavaScript Engineering Takeaways

- **Language Discipline**: Default to `const`, strict `===`, and native ES Modules.
- **Immutable State**: Prefer `.toSorted()`, `.with()`, `structuredClone()`, and `Object.groupBy()`.
- **Security by Default**: Treat all external text as untrusted; default to `textContent` and `replaceChildren()`.
- **Events & Async**: Decouple UIs with delegation and `CustomEvent`; respect Microtask priority and protect every `fetch()` with timeouts, `response.ok`, and fallbacks.

</div>
</div>
</div>

<!--
This closing slide summarizes the reference answers for CCQ 1, CCQ 2, and the Code Review debugging challenge alongside four core engineering principles for modern client-side JavaScript. Every contemporary frontend framework and full-stack web architecture builds directly upon these platform primitives: lexical scoping, immutable state transitions, safe DOM trees, event propagation, and the asynchronous Event Loop. Mastering these vanilla Web platform capabilities equips engineers to debug complex UI issues, audit client-side security, and build fast, resilient applications with minimal external dependencies.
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
