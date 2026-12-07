---
marp: true
theme: web-theme
_class: lead
paginate: true
html: true
header: 'Web Programming (Web) | Ch05 Frontend Frameworks'
footer: '[nlh·teach](https://nlhsueh.github.io/teach/) · [Web Programming (Web)](../../index.html) <span class="footer-nav-group"><a class="footer-ch-nav" href="slide04e_js.html" title="Previous Chapter: Ch04 JavaScript" aria-label="Previous Chapter: Ch04 JavaScript">‹</a><a class="footer-ch-nav" href="slide06e_api.html" title="Next Chapter: Ch06 Web API" aria-label="Next Chapter: Ch06 Web API">›</a></span>'
---

# Ch05 Frontend Architectures & Modern Frameworks
### React ⇄ Vue 3 Dual Implementation & Architecture Evolution

Professor Nien-Lin Hsueh (薛念林 教授)
Department of Information Engineering and Computer Science, Feng Chia University

> Bridging Ch04 imperative DOM pain points to modern declarative engineering (`UI = f(State)`), this chapter traces rendering architectures (**MPA ➔ SPA ➔ Hybrid Meta-Frameworks ➔ Islands**), dissects four reactivity engines under the hood, compares **React 18+ ⇄ Vue 3** side-by-side on the same task tracker, and establishes AI-era cross-framework porting and verification practices.

<!--
This fifth chapter transitions from the vanilla Web platform foundations (HTTP, semantic HTML5, modern CSS3, and ES6+ DOM) into modern frontend framework engineering from a Computer Science systems perspective. Rather than memorizing syntax for a single library, students examine how rendering architectures (MPA, SPA, Hybrid SSR+Hydration, and Islands) govern performance and SEO, how Inversion of Control (IoC) and reactivity engines power React, Vue 3, Angular, and Svelte 5, and how identical application specifications map 1-to-1 between React 18+ and Vue 3 Composition API alongside disciplined AI-assisted porting and review workflows.
-->

---
<!-- _class: outline-slide -->
<!-- header: 'Chapter Outline' -->

## Chapter Outline (Key Highlights)

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Architectures & Four Update Engines

- [**5.1 Rendering & Page Architecture Evolution**](#3): From imperative DOM pain to `UI = f(State)`, Inversion of Control (IoC), and MPA / SPA / Hybrid / Islands selection matrix
- [**5.2 Four Framework Update Engines Under the Hood**](#7): React Virtual DOM, Vue 3 ES6 Proxy, Angular Signals+DI, Svelte 5 compiler-time zero-VDOM & 20-line Proxy lab
- [**5.3 React ⇄ Vue 3 Deep Side-by-Side Comparison**](#11): State & derived state, unidirectional data flow, side effects, classic engineering pitfalls & mobile UI reuse

</div>
<div class="card">

### Ecosystem, AI Porting & Hands-on Labs

- [**5.4 Modern Component Ecosystem & Styling**](#16): Custom Hooks vs. Composables, client-side routing, Zustand / Pinia & Tailwind CSS + Headless UI
- [**5.5 AI-Era Cross-Framework Engineering**](#18): Spec-driven UI generation, React ⇄ Vue 3 AI porting workflow & human verification checklist
- [**5.6 Concept Checks, Mini Lab & Lab 05 Dual Demo**](#20): CCQ 1–2, Mini Proxy reactivity challenge, `demo-react` vs `demo-vue` & reference answers

</div>
</div>
<div class="callout">
🎯 <strong>Core Engineering Theme:</strong> Understand <strong>why architectures and IoC exist</strong>, look under the hood at <strong>how state synchronizes to the DOM</strong>, and build transferable fluency across React and Vue 3 with rigorous human verification.
</div>
</div>

<!--
This 24-slide deck moves systematically from macro-level delivery architectures down to runtime reactivity internals and practical engineering patterns. Section 5.1 frames rendering architecture trade-offs across LCP, SEO, and INP; Section 5.2 demystifies the four major frontend engines with a 20-line vanilla JS Proxy implementation; Section 5.3 provides a 1-to-1 side-by-side comparison of React 18+ and Vue 3 Composition API; Sections 5.4 and 5.5 cover modern ecosystem tooling and spec-driven AI porting verification; and Section 5.6 closes with two concept checks, a pair reactivity lab, and the dual Lab 05 application.
-->

---
<!-- header: '5.1 Rendering & Page Architecture Evolution' -->

## 5.1 From Ch04 Imperative DOM Pain to Declarative `UI = f(State)` & IoC

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Imperative DOM Scaling Pain (Ch04)

```javascript
// Every mutation requires manually syncing 5 DOM regions!
function onTaskToggled(nextTasks) {
  renderTaskList(nextTasks);       // 1. Rebuild task nodes
  els.statDone.textContent = done; // 2. Update completed count
  els.statRate.textContent = rate; // 3. Update progress text
  setProperty('--progress', rate); // 4. Sync CSS custom prop
  renderGroupSummary(nextTasks);   // 5. Repaint group counts
}
```

- Transition paths grow quadratically `O(N`<sup>`2`</sup>`)`: forgetting any single update causes **State Drift** between data and pixels.

</div>
<div class="card">

### Declarative Paradigm: `UI = f(State)` & IoC

- **Declarative UI**: Describe *what* the UI should look like for any state `S` — **stop writing** manual `createElement` / `replaceChildren` patch steps.
- **Inversion of Control (IoC)**:
  - **Library**: Your code calls the library (e.g., `lodash`).
  - **Framework**: Follows the Hollywood Principle ("Don't call us, we'll call you")—calling your components on state change and applying minimal DOM patches automatically.

</div>
</div>
<div class="callout">
💡 <strong>Software Framework Perspective:</strong> Frontend frameworks lock down <strong>Frozen Spots</strong> (scheduling, diffing, reactivity) while exposing <strong>Hot Spots</strong> (components, state, handlers) for engineers to declare.
</div>
</div>

<!--
In Chapter 04's vanilla Study Sprint application, even with clean immutable updates and replaceChildren(), every task transition required orchestrating five separate DOM targets by hand. As UI views scale to dozens of interdependent widgets, imperative synchronization grows quadratically in complexity and becomes a primary source of state-drift defects. Frontend frameworks apply Inversion of Control (IoC) and the functional model UI = f(State): the framework owns the frozen spot of scheduling and minimal DOM patching, while developers author pure state-to-view mappings and event handlers as hot spots.
-->

---
<!-- header: '5.1 Rendering & Page Architecture Evolution' -->

## 5.1 Rendering Architecture Evolution (1): MPA / Traditional SSR vs. SPA / CSR

<div class="card-deck">
<div class="flow-strip">
<div class="flow-node"><strong>1. MPA / Classic SSR</strong>Server renders full HTML on every navigation</div>
<div class="flow-arrow">➔</div>
<div class="flow-node"><strong>2. SPA / CSR</strong>Initial JS bundle; routes swap JSON data</div>
<div class="flow-arrow">➔</div>
<div class="flow-node"><strong>3. Hybrid Meta-Framework</strong>SSR / SSG first load + SPA transitions</div>
<div class="flow-arrow">➔</div>
<div class="flow-node"><strong>4. Islands Architecture</strong>Zero JS by default; partial hydration</div>
</div>
<div class="two-columns">
<div class="card">

### MPA / Traditional Server-Side Rendering

- **Flow**: Browser requests `/tasks/12` ➔ Server queries DB & renders template (Django / Rails / JSP) ➔ Returns full HTML document.
- **Strengths**: Fast first paint (LCP), natively SEO-friendly for crawlers, minimal client-side JS overhead.
- **Trade-offs**: Every route triggers a **full-page reload flash**, transient UI state resets, and server CPU scales with every view.

</div>
<div class="card">

### SPA / Client-Side Rendering (CSR)

- **Flow**: Server returns minimal shell `<div id="root"></div>` + JS bundle ➔ Browser executes JS, fetches JSON API, and mounts DOM.
- **Strengths**: App-like instant transitions without full reloads, clean frontend/backend API decoupling, cheap static CDN hosting.
- **Trade-offs**: Blank screen until JS downloads & runs (weaker LCP), mobile main-thread blocking, and extra effort for SEO/social previews.

</div>
</div>
</div>

<!--
Web rendering architectures have evolved across four distinct generations. First-generation Multi-Page Applications (MPAs) rely on server-side template rendering to deliver immediate, crawler-friendly HTML on every request, at the cost of full document teardown on navigation and heavier per-request server compute. Second-generation Single-Page Applications (SPAs) with Client-Side Rendering (CSR) leverage the History API and JSON endpoints for fluid client-side navigation and inexpensive static CDN hosting, but shift HTML construction onto the user's device, frequently degrading Largest Contentful Paint (LCP) on low-end mobile hardware and complicating search engine indexing.
-->

---
<!-- header: '5.1 Rendering & Page Architecture Evolution' -->

## 5.1 Rendering Architecture Evolution (2): Hybrid Meta-Frameworks & Islands

<div class="card-deck">
<div class="flow-strip">
<div class="flow-node"><strong>Step 1 · Server SSR</strong>Server streams initial HTML</div>
<div class="flow-arrow">➔</div>
<div class="flow-node"><strong>Step 2 · First Paint</strong>Immediate visual paint (Fast LCP)</div>
<div class="flow-arrow">➔</div>
<div class="flow-node"><strong>Step 3 · Hydration</strong>JS downloads & attaches listeners</div>
<div class="flow-arrow">➔</div>
<div class="flow-node"><strong>Step 4 · SPA Mode</strong>Subsequent routes stay client-side</div>
</div>
<div class="two-columns">
<div class="card">

### Hybrid Meta-Frameworks (Next.js / Nuxt)

- **Best of Both Worlds**: Unifies **SSR** (dynamic first load), **SSG** (build-time static HTML), and **CSR** (smooth post-hydration SPA navigation).
- **Hidden Cost of Hydration**: Even after HTML paints, downloading and replaying the full component tree blocks interactivity (**INP / TTI** gap).
- **Modern Relief**: React Server Components (RSC) keep non-interactive components on the server, shipping zero JS for them.

</div>
<div class="card">

### Islands Architecture (e.g., Astro)

- **Design Philosophy**: Treat the page as a **sea of static HTML**, where only interactive widgets (search bar, cart, poll) exist as **isolated hydrated "Islands"**.
- **Selective Partial Hydration**:
  - `client:load`: Hydrate immediately for critical controls.
  - `client:visible`: Download widget JS only when scrolled into view.
- **Framework Agnostic**: Mix React and Vue islands on the same page.

</div>
</div>
</div>

<!--
Third-generation Hybrid Meta-Frameworks such as Next.js (React) and Nuxt (Vue) combine server-rendered or statically generated first responses with client-side SPA routing via Hydration. However, full-page hydration requires shipping and executing JavaScript even for static paragraphs, creating an "uncanny valley" where content is visible yet unresponsive to clicks (hurting Interaction to Next Paint, INP). Fourth-generation Islands Architecture—popularized by Astro—inverts the default: ship zero JavaScript for static markup and hydrate isolated interactive islands selectively based on priority directives such as client:load or client:visible.
-->

---
<!-- header: '5.1 Rendering & Page Architecture Evolution' -->

## 5.1 Architectural Selection Matrix (Engineering Trade-offs)

<div class="card-deck">

| Dimension | MPA / Classic SSR (Django / Rails) | SPA / CSR (Vite + React / Vue) | Hybrid Meta-Framework (Next.js / Nuxt) | Islands Architecture (Astro) |
| :--- | :--- | :--- | :--- | :--- |
| **First Paint (LCP)** | Fast (direct HTML) | Slower (waits for JS + API) | **Very Fast** (SSR / SSG HTML) | **Fastest** (static-first) |
| **SEO & Link Previews** | Natively optimal | Weak (crawlers must run JS) | **Excellent** (semantic HTML) | **Excellent** (pure HTML) |
| **Interactivity (INP)** | Full-page reload per route | **Excellent** (zero reloads) | Good (watch hydration cost) | **Excellent** (light main thread) |
| **Server & Ops Cost** | Medium–High (per-request CPU) | **Lowest** (static CDN) | Medium–High (Node / Edge runtime) | **Very Low** (mostly static) |
| **Ideal Use Cases** | Classic admin / CRUD systems | Auth-gated dashboards, IDEs, Canvas | E-commerce, SaaS marketing + app | Docs, blogs, course portals, media |

<div class="callout">
📌 <strong>Engineering Rule (YAGNI):</strong> There is no universally "best" architecture—only fit-for-purpose trade-offs. Choose <strong>SPA</strong> for authenticated interactive dashboards, <strong>Next.js / Nuxt</strong> for dynamic SEO-critical commerce, and <strong>Islands / SSG</strong> for content-heavy sites.
</div>
</div>

<!--
Sound frontend architecture starts from system requirements rather than hype cycles. Authenticated dashboards, collaborative editors, and internal tools gain nothing from SEO and thrive as pure SPAs hosted cheaply on static CDNs. Public e-commerce storefronts and dynamic SaaS platforms benefit from Hybrid Meta-Frameworks delivering fast SSR/SSG entry pages alongside rich client-side state. Documentation hubs, technical blogs, and university course portals—where over 90% of pixels are static text—achieve optimal Core Web Vitals and minimal operational overhead with Islands Architecture or pure SSG.
-->

---
<!-- header: '5.2 Four Framework Update Engines Under the Hood' -->

## 5.2 Update Engines (1): React Virtual DOM vs. Vue 3 ES6 Proxy

<div class="card-deck">
<div class="two-columns">
<div class="card">

### ⚛️ React: Virtual DOM + Reconciliation

- **Core Strategy (Pull / Subtree Re-execution)**: When state updates, React **re-invokes component functions** down the subtree to build a fresh lightweight JS object tree (Virtual DOM).
- **Diffing & Fiber Scheduling**:
  - Compares previous vs. next VDOM (same-level heuristic + `key` list identity) and commits only minimal real DOM patches.
  - **React Fiber** splits large work into interruptible units so user input remains responsive (**INP**).
- **Mental Model**: Emphasizes **Immutability** and pure functional rendering.

</div>
<div class="card">

### 💚 Vue 3: ES6 `Proxy` Fine-Grained Reactivity

- **Core Strategy (Push / Dependency Subscription)**: Wraps reactive state in ES6 `Proxy`, intercepting property reads (`get`) and writes (`set`) to build a live `property ➔ effect/component` graph.
- **Compiler Hints + Surgical Updates**:
  - Notifies only components that actually read the mutated field, paired with compiler **Patch Flags** to skip static DOM nodes.
  - Eliminates manual `useMemo` / `useEffect` dependency arrays.
- **Mental Model**: Ergonomic `.value` updates and declarative template directives (`v-for`, `v-if`, `v-model`).

</div>
</div>
<div class="callout">
🔍 <strong>Core Distinction in One Line:</strong> React defaults to <strong>"state changed ➔ re-run subtree &amp; diff"</strong> (requiring immutability &amp; memoization); Vue 3 defaults to <strong>"Proxy already tracked who read this field ➔ trigger exact subscribers"</strong>.
</div>
</div>

<!--
Understanding the underlying update engine immediately explains why each framework enforces different developer idioms. React performs reference equality checks via Object.is() and re-executes component functions to construct a new Virtual DOM tree, relying on Fiber reconciliation to compute minimal DOM patches—hence React's strict requirement for immutable state updates and memoization hooks. Vue 3 instead intercepts runtime reads and writes via ES6 Proxy (Track and Trigger) and augments its renderer with compile-time static hoisting and Patch Flags, avoiding manual dependency array maintenance while keeping updates tightly scoped.
-->

---
<!-- header: '5.2 Four Framework Update Engines Under the Hood' -->

## 5.2 Update Engines (2): Angular Signals+DI & Svelte 5 Zero-VDOM Compiler

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 🅰️ Angular: Enterprise DI Container + Signals

- **Batteries-Included Architecture**: Ships first-party TypeScript enforcement, hierarchical **Dependency Injection (DI)**, Router, Forms, and HTTP interceptors—mirroring backend frameworks like Spring Boot.
- **Modern Evolution (Signals & Zoneless)**:
  - Legacy Angular used `Zone.js` to patch async APIs and trigger top-down dirty checking.
  - Modern Angular adopts fine-grained **`signal()` / `computed()`**, enabling zoneless localized updates.

</div>
<div class="card">

### 🔥 Svelte 5: Compiler-Time Engine + Runes

- **Paradigm Shift**: Svelte acts primarily as a **Compiler**, transforming declarative components at build time into direct, surgical native DOM mutations with **zero Virtual DOM** runtime overhead.
- **Runes Primitives (Svelte 5)**:
  - Explicit `$state()`, `$derived()`, and `$effect()` compile onto a fine-grained **Signals** reactive graph that works identically inside and outside `.svelte` files.
  - Tiny bundle footprint and rapid startup for performance-critical UIs.

</div>
</div>
<div class="callout">
🌐 <strong>Industry Convergence (2025+):</strong> Alongside <strong>React Compiler</strong> (automatic memoization), Vue, Angular, Svelte 5, and SolidJS have converged on a shared computer-science foundation: <strong>fine-grained Signals dependency graphs</strong>.
</div>
</div>

<!--
Surveying Angular and Svelte 5 completes the modern frontend architectural spectrum. Angular prioritizes large-team governance through strict TypeScript contracts and a hierarchical Dependency Injection container, and its recent migration from Zone.js dirty-checking to fine-grained Signals significantly improves runtime efficiency. Svelte eliminates Virtual DOM diffing entirely by compiling templates directly into imperative DOM patch instructions, while Svelte 5's Runes ($state, $derived, $effect) unify compiler ergonomics with a portable Signals runtime. Across the ecosystem, frontend frameworks are converging toward compile-time optimization paired with fine-grained reactive dependency graphs.
-->

---
<!-- header: '5.2 Four Framework Update Engines Under the Hood' -->

## 5.2 Four Frameworks Side-by-Side: Minimal Counter Comparison

<div class="card-deck">
<div class="two-columns">
<div class="card">

### ⚛️ React 18+ (`useState`) & 💚 Vue 3 (`ref`)

```jsx
// React: state hook + JSX expression
function Counter() {
  const [n, setN] = useState(0);
  return <button onClick={() => setN(c => c + 1)}>
    Count: {n} (2× = {n * 2})
  </button>;
}
```

```html
<!-- Vue 3 (<script setup>): Proxy ref + computed -->
<script setup>
const n = ref(0);
const doubled = computed(() => n.value * 2);
</script>
<template>
  <button @click="n++">Count: {{ n }} (2× = {{ doubled }})</button>
</template>
```

</div>
<div class="card">

### 🅰️ Angular (`signal`) & 🔥 Svelte 5 (`$state`)

```typescript
// Angular: typed component decorator + Signals
@Component({
  selector: 'app-counter',
  template: `<button (click)="inc()">
    Count: {{ n() }} (2× = {{ doubled() }})
  </button>`
})
export class Counter {
  n = signal(0);
  doubled = computed(() => this.n() * 2);
  inc() { this.n.update(c => c + 1); }
}
```

```svelte
<!-- Svelte 5: Runes compiled to direct DOM patches -->
<script>
  let n = $state(0);
  let doubled = $derived(n * 2);
</script>
<button onclick={() => n++}>Count: {n} (2× = {doubled})</button>
```

</div>
</div>
<div class="callout">
🎯 <strong>Seeing Past Syntax Sugar:</strong> Every modern framework implements the exact same four-stage loop—<strong>Reactive State ➔ Derived Value ➔ Event Action ➔ Declarative View</strong>.
</div>
</div>

<!--
Comparing an identical counter-with-derived-value component across React, Vue 3, Angular, and Svelte 5 dissolves surface-level syntax intimidation. Despite differing template notations and TypeScript decorators, all four express the same four universal abstractions: an observable state cell (useState, ref, signal, $state), a pure derived computation (inline expression/useMemo, computed, computed, $derived), a user-triggered mutation callback, and a declarative view binding. Recognizing these invariant abstractions lets Computer Science graduates transfer effortlessly across stacks.
-->

---
<!-- header: '5.2 Four Framework Update Engines Under the Hood' -->

## 5.2 Demystifying the Black Box: 20-Line Vanilla JS `Proxy` Engine

<div class="card-deck">
<div class="two-columns-64">
<div class="card">

### Minimal Reactivity Core (`reactive` + `effect`)

```javascript
let activeEffect = null;
const bucket = new WeakMap(); // target ➔ Map(key ➔ Set(effect))

function reactive(target) {
  return new Proxy(target, {
    get(obj, key, receiver) {
      if (activeEffect) {
        let depsMap = bucket.get(obj) ?? (bucket.set(obj, new Map()), bucket.get(obj));
        let deps = depsMap.get(key) ?? (depsMap.set(key, new Set()), depsMap.get(key));
        deps.add(activeEffect); // 1. Track: record subscriber
      }
      return Reflect.get(obj, key, receiver);
    },
    set(obj, key, value, receiver) {
      const ok = Reflect.set(obj, key, value, receiver);
      bucket.get(obj)?.get(key)?.forEach((fn) => fn()); // 2. Trigger: re-run
      return ok;
    },
  });
}
function effect(fn) { activeEffect = fn; fn(); activeEffect = null; }
```

</div>
<div class="card">

### Execution Walkthrough (Vue 3 Core)

1. **`effect(render)` runs**: Sets `activeEffect` and invokes `render` once.
2. **Reading `state.count`**: Fires `Proxy.get`, registering `render` inside `bucket[state]['count']`.
3. **Writing `state.count++`**: Fires `Proxy.set`, looking up and re-running only subscribers of `'count'`.
4. **Why `WeakMap`?**: Allows garbage collection of unused state objects automatically, preventing memory leaks.

</div>
</div>
</div>

<!--
These twenty lines of dependency-free JavaScript reproduce the fundamental data structure powering @vue/reactivity: a WeakMap keyed by target object, mapping to a Map keyed by property name, mapping to a Set of deduplicated effect functions. Using ES6 Proxy and Reflect ensures proper receiver binding across getters and prototypes while separating dependency tracking (get) from update triggering (set). This implementation directly prepares students for the Slide 22 Pair Lab and illustrates how frameworks are built directly atop standard ECMAScript primitives.
-->

---
<!-- header: '5.3 React ⇄ Vue 3 Deep Side-by-Side Comparison' -->

## 5.3 React ⇄ Vue 3 (1): State & Derived State (`useState`/`useMemo` vs `ref`/`computed`)

<div class="card-deck">
<div class="two-columns">
<div class="card">

### ⚛️ React 18+ (Explicit Deps + Immutability)

```javascript
const [tasks, setTasks] = useState(SEED_TASKS);
const [filterCat, setFilterCat] = useState('all');

// Derived state: requires explicit dependency array [tasks, filterCat]
const visibleTasks = useMemo(() => {
  return tasks
    .filter((t) => filterCat === 'all' || t.category === filterCat)
    .toSorted((a, b) => b.priority - a.priority);
}, [tasks, filterCat]);

// State update: must pass a new array reference
const addTask = (item) => setTasks((prev) => [item, ...prev]);
```

</div>
<div class="card">

### 💚 Vue 3 Composition API (Auto Dependency Tracking)

```javascript
const tasks = ref(structuredClone(SEED_TASKS));
const filterCat = ref('all');

// Derived state: auto-tracks .value reads (no manual deps array)
const visibleTasks = computed(() => {
  return tasks.value
    .filter((t) => filterCat.value === 'all'
                || t.category === filterCat.value)
    .toSorted((a, b) => b.priority - a.priority);
});

// Use .value in JS; template {{ }} unwraps refs automatically
const addTask = (item) => { tasks.value = [item, ...tasks.value]; };
```

</div>
</div>
<div class="callout">
💡 <strong>Universal State Principle:</strong> Any value computable from existing state (<code>visibleTasks</code>, <code>doneCount</code>, <code>rate</code>) must be <strong>Derived State</strong> (<code>useMemo</code> / <code>computed</code>)—never duplicate it into a second mutable state variable!
</div>
</div>

<!--
The foundational discipline of state modeling in both React and Vue is maintaining a minimal Single Source of Truth and deriving everything else purely. In the Study Sprint Task Tracker, only tasks and filters are canonical state; filtered lists, completion percentages, and category counts are derived projections. React's useMemo caches expensive derivations based on an explicit dependency array (omitting a dependency yields stale views), whereas Vue 3's computed automatically records every ref.value accessed during evaluation and invalidates lazily only when tracked dependencies change.
-->

---
<!-- header: '5.3 React ⇄ Vue 3 Deep Side-by-Side Comparison' -->

## 5.3 React ⇄ Vue 3 (2): Component Tree & Unidirectional Data Flow

<div class="card-deck">
<div class="flow-strip">
<div class="flow-node"><strong>App (Root)</strong>Owns canonical <code>tasks</code> &amp; <code>filters</code></div>
<div class="flow-arrow">➔</div>
<div class="flow-node"><strong>TaskFilterBar</strong>Props Down / Filter Up</div>
<div class="flow-arrow">➔</div>
<div class="flow-node"><strong>TaskList ➔ TaskItem</strong>Task Props / Action Events</div>
<div class="flow-arrow">➔</div>
<div class="flow-node"><strong>TaskDialog</strong><code>open</code> prop drives native modal</div>
</div>
<div class="two-columns">
<div class="card">

### ⚛️ React: Props + Callback + `children`

```jsx
// Parent passes read-only data & callback handlers down
<TaskItem
  key={task.id}
  task={task}
  onToggle={handleToggle}
  onDelete={handleDelete}
/>

// Composition via special `children` prop
function Panel({ title, children }) {
  return <section><h2>{title}</h2>{children}</section>;
}
```

</div>
<div class="card">

### 💚 Vue 3: Props + `emits` + `<slot>`

```html
<!-- Parent binds :prop down and listens to @event up -->
<TaskItem
  v-for="task in visibleTasks"
  :key="task.id"
  :task="task"
  @toggle="handleToggle"
  @delete="handleDelete"
/>

<!-- Child declares explicit contract emits: ['toggle', 'delete'] -->
<!-- Composition via semantic <slot /> & named #header slots -->
```

</div>
</div>
</div>

<!--
Unidirectional Data Flow (Props Down, Events/Callbacks Up) guarantees predictable state mutations in multi-component trees. Parent components pass immutable Props downward; child components never mutate Props directly and instead signal intent upward via callback functions in React or explicitly declared emitted events in Vue 3. This architectural constraint centralizes state transitions in the owning component, making activity logging, undo snapshots, and debugging straightforward. For structural composition, React treats nested elements as the children prop, whereas Vue adopts standards-aligned default and named <slot> elements.
-->

---
<!-- header: '5.3 React ⇄ Vue 3 Deep Side-by-Side Comparison' -->

## 5.3 React ⇄ Vue 3 (3): Side Effects, Lifecycle & Native `<dialog>` Sync

<div class="card-deck">
<div class="two-columns">
<div class="card">

### ⚛️ React: `useEffect` + `useRef`

```javascript
// 1. Sync state to external systems (CSS vars / localStorage / URL)
useEffect(() => {
  document.documentElement.style.setProperty(
    '--progress', `${stats.rate}%`
  );
}, [stats.rate]);

// 2. Bridge declarative `open` prop to imperative <dialog>.showModal()
useEffect(() => {
  const dlg = dialogRef.current;
  if (!dlg) return;
  if (open && !dlg.open) dlg.showModal();
  else if (!open && dlg.open) dlg.close();
}, [open]); // Return () => cleanup() to remove listeners/timers
```

</div>
<div class="card">

### 💚 Vue 3: `watchEffect` / `watch` + `onMounted`

```javascript
// 1. watchEffect runs immediately & auto-tracks stats.value.rate
watchEffect(() => {
  document.documentElement.style.setProperty(
    '--progress', `${stats.value.rate}%`
  );
});

// 2. watch tracks props.open to sync imperative <dialog>
watch(() => props.open, (isOpen) => {
  const dlg = dialogRef.value;
  if (isOpen && dlg && !dlg.open) dlg.showModal();
  else if (!isOpen && dlg?.open) dlg.close();
}); // Register/clean global listeners in onMounted / onBeforeUnmount
```

</div>
</div>
<div class="callout">
⚠️ <strong>Effect Hygiene Rule:</strong> Reserve <code>useEffect</code> and <code>watch</code> strictly for <strong>synchronizing with external systems</strong> (network, storage, DOM <code>showModal()</code>, timers)—never use effects to compute derived state!
</div>
</div>

<!--
Side effects bridge pure declarative rendering with imperative external systems: CSS custom properties, Web Storage, History API, network requests, and browser APIs like HTMLDialogElement.showModal(). React consolidates mounting, dependency updates, and teardown inside useEffect(setup, deps), requiring a cleanup return function to prevent detached listener leaks and async race conditions. Vue 3 separates reactive effects (watch for explicit sources and watchEffect for automatic tracking) from explicit DOM lifecycle hooks (onMounted and onBeforeUnmount). A classic anti-pattern in both ecosystems is misusing an effect to call setState for derived values, which triggers redundant double renders.
-->

---
<!-- header: '5.3 React ⇄ Vue 3 Deep Side-by-Side Comparison' -->

## 5.3 React ⇄ Vue 3 (4): Four Classic Engineering Pitfalls

<div class="card-deck">
<div class="two-columns">
<div class="card">

### ⚛️ Two Classic React Pitfalls

1. **In-Place State Mutation (Zero Re-render)**:
   ```javascript
   // ❌ Same array reference => Object.is(prev, next) === true!
   tasks.push(newTask); setTasks(tasks);
   // ✅ Allocate a new reference (pair with .with / .toSorted)
   setTasks((prev) => [newTask, ...prev]);
   ```
2. **Stale Closure in Async / Batched Updates**:
   ```javascript
   // ❌ Captures outdated `count` from the render closure
   setCount(count + 1);
   // ✅ Always use a Functional Updater for previous-state math
   setCount((c) => c + 1);
   ```

</div>
<div class="card">

### 💚 Two Classic Vue 3 Pitfalls

1. **Destructuring `reactive()` Loses Reactivity**:
   ```javascript
   const state = reactive({ q: '', sort: 'priority' });
   // ❌ Extracts plain string by value; Proxy link is severed!
   const { q } = state;
   // ✅ Prefer ref() everywhere, or wrap with toRefs(state)
   const { q } = toRefs(state);
   ```
2. **Missing `.value` & `Proxy` in `structuredClone()`**:
   - Forgetting `.value` in JS compares the Ref wrapper object instead of its data; passing Vue Proxy items directly to `structuredClone()` throws `DataCloneError`—unwrap plain objects first (`{ ...t }` / `toRaw()`).

</div>
</div>
</div>

<!--
Recognizing these four pitfalls eliminates the majority of subtle framework bugs encountered by students and junior engineers. In React, mutating arrays or objects in place defeats Object.is() shallow change detection and silently skips re-rendering, while referencing outer state variables inside async callbacks or sequential updates causes Stale Closure bugs solved by functional updaters. In Vue 3, destructuring primitives off a reactive() object copies values without preserving Proxy traps (fixed by defaulting to ref() or applying toRefs()), and passing Proxy-wrapped items directly into native structuredClone() throws DataCloneError—demonstrated directly in Lab 05's Undo snapshot implementation.
-->

---
<!-- header: '5.3 React ⇄ Vue 3 Deep Side-by-Side Comparison' -->

## 5.3 React ⇄ Vue 3 (5): Reusable UI Patterns & Mobile-First Compliance

<div class="card-deck">

| Common UI Pattern | Ch02/Ch03 Native Primitive | Ch05 Framework Component API | 📱 Mobile-First RWD Guardrails (Mandatory!) |
| :--- | :--- | :--- | :--- |
| **Breadcrumb** | `<nav><ol>` + `aria-current="page"` | `<Breadcrumb items={routes} />` | Horizontal scroll (`overflow-x: auto`) or compact "`‹ Back`" |
| **Accordion** | `<details name="faq">` + `<summary>` | `<Accordion items={faqs} />` | Ideal for mobile filters/FAQs; summary height **`≥ 44px`** |
| **Tabs** | `role="tablist"` + arrow keys | `<Tabs value={tab} onChange />` | Scrollable pill strip when `> 3–4` tabs (no cramped wrapping) |
| **Modal Dialog** | Native `<dialog closedby="any">` | `<TaskDialog open onClose />` + Portal / `<Teleport>` | `max-height: 90dvh`, `overscroll-behavior: contain` |
| **Tables & Forms** | `<table>` / `inputmode` / `:user-invalid` | `<TaskList>` / controlled forms | Input font **`≥ 16px`** (prevents iOS zoom), `375px` **0 overflow** |

<div class="callout">
📱 <strong>Frameworks Do Not Guarantee RWD or A11y:</strong> Both React and Vue builds in Lab 05 enforce <code>100dvh</code> dynamic viewports, <code>44×44px</code> touch targets, and <code>env(safe-area-inset-bottom)</code> safe-area padding.
</div>
</div>

<!--
This slide connects the cross-chapter UI pattern table from plan.md into reusable framework abstractions. A common engineering mistake when adopting React or Vue is replacing native semantic elements with generic div stacks, inadvertently breaking keyboard navigation, focus containment, and screen-reader announcements. Best practice wraps native HTML5 primitives (<dialog>, <details>, <nav><ol>) inside clean component props (leveraging React createPortal or Vue <Teleport> when DOM stacking requires mounting at body), while systematically verifying mobile ergonomics at 375px viewport width.
-->

---
<!-- header: '5.4 Modern Component Ecosystem & Styling' -->

## 5.4 Component Ecosystem: Logic Reuse, Client Routing & Global State

<div class="card-deck">
<div class="three-columns">
<div class="card">

### 1. Cross-Component Logic Reuse

- **React Custom Hooks**: `useLocalStorage`, `useDebounce` (Rules: prefix with `use`, call only at top level).
- **Vue 3 Composables**: `useLocalStorage`, `useFetch` (returns `ref` / `computed`, no call-order constraint).
- **Benefit**: Extracts storage, fetching, and timers out of UI components for clean unit testing.

</div>
<div class="card">

### 2. SPA Client-Side Routing

- **Under the Hood**: Intercept link clicks ➔ update URL via `history.pushState()` without reload ➔ render matching view on `popstate`.
- **Ecosystem**: React Router / TanStack Router vs. Vue Router.
- **Ops Caveat**: Static hosts require SPA fallback rewrite to `index.html` so direct reloads on `/tasks/12` do not return `404`.

</div>
<div class="card">

### 3. Global State Management

- **Goal**: Eliminate tedious multi-layer **Prop Drilling** across distant branches.
- **Modern Lightweight Picks**:
  - React: **Zustand** (minimal store) + TanStack Query (server cache).
  - Vue 3: **Pinia** (official store with TypeScript & DevTools support).

</div>
</div>
<div class="callout">
💡 <strong>State Separation Rule:</strong> Separate <strong>Server Cache State</strong> (API responses) from <strong>Client UI State</strong> (modals, filters); favor local state and <code>URLSearchParams</code> before reaching for a global store.
</div>
</div>

<!--
Scaling a component library into a multi-view production application introduces three standard architectural layers beyond core rendering: (1) stateful logic extraction via Custom Hooks and Composables, superseding legacy Mixins and deeply nested Higher-Order Components; (2) client-side routing atop the HTML5 History API with code-splitting per route and mandatory server fallback configuration; and (3) lightweight global state stores (Zustand for React, Pinia for Vue) paired with dedicated server-state caching tools (such as TanStack Query) to prevent over-engineering local UI state.
-->

---
<!-- header: '5.4 Modern Component Ecosystem & Styling' -->

## 5.4 Modern Styling Synergy: Tailwind CSS + Headless UI Primitives

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Dominant Modern Stack: Utility + Headless

- **Headless UI (Unstyled Accessible Primitives)**:
  - **Radix UI / React Aria** (React) & **Reka UI** (Vue 3).
  - **Handles the Hard Engineering**: WAI-ARIA roles, roving tabindex keyboard navigation, focus trapping, and RTL—with **zero opinionated CSS**.
- **Paired with Tailwind CSS & shadcn/ui**:
  - Copies editable component source directly into your repo, combining **total visual ownership** with **WCAG accessibility**.

</div>
<div class="card">

### Styled Component Suites vs. Headless Trade-off

| Styling Approach | Ecosystem Examples | Strengths & Best Fit |
| :--- | :--- | :--- |
| **Native CSS + Tokens** | Lab 04 / 05 demos | Zero dependencies, full platform control |
| **Tailwind + Headless** | shadcn/ui, shadcn-vue | Bespoke brand design systems, small bundles |
| **Pre-Styled Suites** | MUI, Vuetify, Element Plus | Complex tables/datepickers out-of-the-box; ideal for enterprise back-office apps |

</div>
</div>
<div class="callout">
📌 <strong>Selection Heuristic:</strong> Pick <strong>MUI / Vuetify / Element Plus</strong> for rapid internal admin tools; choose <strong>Tailwind CSS + Headless UI (Radix / Reka / shadcn)</strong> for custom public-facing design systems.
</div>
</div>

<!--
Extending Chapter 03's CSS framework spectrum, modern component ecosystems have largely decoupled interaction behavior from visual presentation through Headless UI libraries. Radix UI, React Aria, and Reka UI encapsulate complex accessibility state machines—such as keyboard roving focus, ARIA live relationships, and nested menu dismissal—while leaving styling completely open to Tailwind CSS utility classes or CSS Design Tokens. Tools like shadcn/ui and shadcn-vue distribute these primitives as copyable project source code rather than opaque dependencies, whereas mature pre-styled suites like MUI, Vuetify, and Element Plus remain compelling for data-dense enterprise back-office dashboards.
-->

---
<!-- header: '5.5 AI-Era Cross-Framework Engineering' -->

## 5.5 AI-Era Cross-Framework Engineering: Spec-Driven Porting Workflow

<div class="card-deck">
<div class="flow-strip">
<div class="flow-node"><strong>1. Shared Component Spec</strong>Props / Events / States / A11y</div>
<div class="flow-arrow">➔</div>
<div class="flow-node"><strong>2. Primary Implementation</strong>Hand-craft in React or Vue 3</div>
<div class="flow-arrow">➔</div>
<div class="flow-node"><strong>3. AI Skill Porting</strong><code>framework-port/SKILL.md</code></div>
<div class="flow-arrow">➔</div>
<div class="flow-node"><strong>4. Human Verification</strong>Deps / XSS / A11y / 375px RWD</div>
</div>
<div class="two-columns">
<div class="card">

### Why Spec-Driven UI Generation?

- **Eliminate Semantic Drift**: Lock down input Props, emitted Events, empty/loading states, and keyboard rules *before* prompting AI to port across frameworks.
- **Codify Guardrails**: Store project standards in `.agents/skills/framework-port/SKILL.md` so AI consistently enforces immutability, accessibility, and mobile constraints.

</div>
<div class="card">

### 1-to-1 React ⇄ Vue 3 Porting Dictionary

| Abstraction | React 18+ | Vue 3 Composition API |
| :--- | :--- | :--- |
| **Reactive State** | `useState` | `ref` |
| **Derived State** | `useMemo` | `computed` |
| **Side Effects** | `useEffect` | `watch` / `watchEffect` |
| **DOM Handle** | `useRef` | template `ref` |
| **Logic Reuse** | Custom Hook | Composable |

</div>
</div>
</div>

<!--
In AI-assisted software engineering, memorizing syntax details for a single frontend library yields diminishing returns; durable value lies in writing unambiguous component specifications, understanding cross-framework semantic equivalents, and auditing generated output rigorously. A Spec-Driven Porting Workflow treats the component contract as the authoritative artifact: students build deeply in one primary framework, apply a reusable Antigravity framework-port skill to translate into the counterpart framework, and verify behavioral parity, runtime safety, and responsive fidelity across both implementations.
-->

---
<!-- header: '5.5 AI-Era Cross-Framework Engineering' -->

## 5.5 Human Verification Checklist for AI-Generated Framework Code

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 1. Reactivity & Immutability Audit

- **React**: Did AI accidentally mutate state via `.push()` / `.sort()`, or omit functional updaters causing Stale Closures?
- **Vue 3**: Did AI destructure `reactive()` and break Proxy tracking, or pass raw Proxies straight into `structuredClone()`?

### 2. Effect Dependencies & Leak Audit

- Are `useEffect` dependency arrays complete, and is derived math kept out of effects to avoid double renders?
- Do event listeners, timers, and `fetch()` calls include cleanup (`return () => ...` / `onBeforeUnmount`)?

</div>
<div class="card">

### 3. Security & Native Accessibility Audit

- **Zero Unsafe HTML Sinks**: Reject `dangerouslySetInnerHTML` (React) and `v-html` (Vue) on untrusted strings.
- **Native Semantics**: Reject `<div onClick>` replacing `<button>` and redundant `role="dialog"` / `aria-modal` on native `<dialog>`.

### 4. Mobile-First RWD Verification

- Test at `375px` viewport width in DevTools for zero horizontal overflow.
- Verify `100dvh`, `≥ 44px` touch targets, `≥ 16px` inputs, and full `Tab` / `Esc` keyboard control.

</div>
</div>
</div>

<!--
AI coding assistants accelerate cross-framework translation dramatically, yet consistently introduce four recurring classes of subtle bugs: conflating React immutability with Vue Proxy mutation semantics, omitting effect dependency arrays or teardown cleanups, slipping into accessible-hostile div-soup or unsafe HTML injection sinks, and neglecting mobile viewport units (100dvh) or 44px touch targets. This four-pillar checklist operationalizes human-in-the-loop quality governance and serves directly as the grading rubric for Lab 05 and Exercise 05.
-->

---
<!-- header: '5.6 Concept Checks, Mini Lab & Lab 05 Dual Demo' -->

## Concept Check Question (CCQ 1)

<div class="ccq-columns">
<div class="ccq-text">

A startup is building a **public technical documentation and engineering blog portal**. Roughly 95% of every page is static text and code snippets, while only a top search bar and an end-of-article poll require interactivity. Search ranking (SEO) and fast mobile first paint (LCP) are top priorities. Which architecture is the best fit?

- **A.** Pure SPA / CSR architecture shipping an empty HTML shell and a monolithic client JS bundle for all articles.
- **B.** Islands Architecture (e.g., Astro) outputting static HTML by default and partially hydrating only the search bar and poll.
- **C.** Traditional dynamic SSR architecture querying the database to re-render the entire HTML page on every static article visit.
- **D.** Client-driven full-page hydration that executes every article component script in the browser before painting initial text.

</div>
<div class="ccq-logo">
<div class="ccq-badge-card">
<div class="ccq-badge-icon">🧭</div>
<strong>CCQ 1</strong><br>
Rendering Evolution<br>
LCP / SEO Trade-offs<br>
Partial Hydration
</div>
</div>
</div>

<!--
This concept check tests architectural decision-making against explicit system constraints: 95% static reading content, two small interactive widgets, and strict SEO and mobile LCP targets. Option A (pure SPA/CSR) delays first paint behind JS download/execution and weakens SEO. Option C wastes server CPU and database round-trips regenerating static articles dynamically on every request. Option D still ships unnecessary JavaScript for static content and hurts mobile main-thread responsiveness. Option B (Islands Architecture) delivers pure zero-JS HTML for 95% of the page while selectively hydrating only the search bar and poll. Correct answer: B.
-->

---
<!-- header: '5.6 Concept Checks, Mini Lab & Lab 05 Dual Demo' -->

## Concept Check Question (CCQ 2)

<div class="ccq-columns">
<div class="ccq-text">

Which statement accurately describes classic state-management pitfalls and idiomatic fixes in **React 18+** and **Vue 3**?

- **A.** Calling `tasks.push(item); setTasks(tasks);` in React reliably triggers a re-render because Virtual DOM deep-diffs mutated arrays.
- **B.** Destructuring `const { q } = reactive({ q: '' })` in Vue 3 preserves reactivity because primitive strings inherit the parent Proxy trap.
- **C.** React requires a new array reference (`setTasks(prev => [...prev, item])`) to re-render; Vue 3 requires `toRefs()` to destructure `reactive()` safely.
- **D.** Both frameworks require developers to manually maintain complete dependency arrays inside `useEffect` and `watchEffect` for every derived value.

</div>
<div class="ccq-logo">
<div class="ccq-badge-card">
<div class="ccq-badge-icon">⚙️</div>
<strong>CCQ 2</strong><br>
React Immutability<br>
Vue Proxy Tracking<br>
Pitfall Diagnosis
</div>
</div>
</div>

<!--
This question evaluates mastery of the runtime mechanics separating React's shallow reference check from Vue 3's Proxy dependency tracking. Option A is false because Object.is(tasks, tasks) returns true after an in-place push(), causing React to bail out of re-rendering. Option B is false because destructuring copies the primitive string by value, detaching it from the reactive Proxy. Option D is false because Vue 3's computed and watchEffect track reactive reads automatically without manual dependency arrays. Only Option C states both frameworks' rules accurately. Correct answer: C.
-->

---
<!-- header: '5.6 Concept Checks, Mini Lab & Lab 05 Dual Demo' -->

## Pair Lab: Mini Proxy Engine & Component Decomposition

<div class="discussion-columns">
<div class="discussion-text">

In pairs, take <strong>5 minutes</strong> to solve both engineering challenges below:

```javascript
const state = reactive({ total: 4, done: 1, label: 'Sprint' });
effect(() => {
  console.log(`Progress: ${Math.round((state.done / state.total) * 100)}%`);
});
state.label = 'Ch05';  // Q1: Does the effect re-run? Why or why not?
state.done = 2;        // Q2: What logs, and which Proxy trap triggers it?
```

1. **Trace Fine-Grained Reactivity**: Answer Q1 and Q2 above and explain how `WeakMap ➔ Map ➔ Set` prevents wasted recalculation when `state.label` changes.
2. **Component State Placement**: For the Ch04 `Study Sprint Task Tracker` split into **`TaskFilterBar`**, **`TaskList`**, **`TaskItem`**, and **`TaskDialog`**, justify which state belongs in `App` vs. local to `TaskDialog`.

</div>
<div class="discussion-logo">
<div class="ccq-badge-card">
<div class="ccq-badge-icon">🔬</div>
<strong>Mini Proxy Lab</strong><br>
5-Min Pair Lab<br>
Track &amp; Trigger Trace<br>
State Placement
</div>
</div>
</div>

<!--
This pair lab bridges low-level reactivity internals with practical component architecture. In Part 1, students trace that the effect callback reads only state.done and state.total; because state.label is never read inside the effect, no subscriber is registered under the 'label' key, so mutating state.label triggers zero wasted runs, whereas setting state.done = 2 invokes Proxy.set and logs "Progress: 50%". In Part 2, students apply state colocation vs. lifting state up: canonical tasks and filters shared across stats, sidebar summaries, and lists belong in root App, while transient form draft inputs belong locally inside TaskDialog so typing never forces the entire task list to re-render.
-->

---
<!-- header: '5.6 Concept Checks, Mini Lab & Lab 05 Dual Demo' -->

## Lab 05 Preview: Study Sprint Dual Framework Implementation

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Lab Manual & Zero-Build Live Demos

- 📖 **Lab Manual**: [Lab 05 React ⇄ Vue 3 Dual Guide](../../lab.html?file=LabDemo/u05_framework/lab05_react_vue_dual.md)
- ⚛️ **React 18+ Live Demo**: [Study Sprint — React Build](../../LabDemo/u05_framework/demo-react/index.html)
- 💚 **Vue 3 Live Demo**: [Study Sprint — Vue 3 Build](../../LabDemo/u05_framework/demo-vue/index.html)

| 1-to-1 Component | React (`demo-react`) | Vue 3 (`demo-vue`) |
| :--- | :--- | :--- |
| **`useLocalStorage`** | Custom Hook | Composable |
| **`TaskFilterBar`** | Props + `onFilterChange` | Props + `@update-filter` |
| **`TaskList / Item`** | `useMemo` + Callback | `computed` + `$emit` |
| **`TaskDialog`** | `useRef` + `useEffect` | template `ref` + `watch` |

</div>
<div class="card">

### Verification & Exercise 05 Highlights

1. **Instant Dual Switcher**: Use the `⇄` button in both headers to compare identical features side-by-side in the browser with zero build step.
2. **Security & RWD Checks**: Enter `<img src=x onerror=alert(1)>` to verify auto-escaping; inspect `375px` mobile width for zero overflow and `44px` touch targets.
3. **Exercise 05 (Build + AI Port & Verify)**:
   - Implement `CategoryProgressCard` in either React or Vue 3.
   - Author `.agents/skills/framework-port/SKILL.md`, port to the other framework with AI, and submit a code-review report.

</div>
</div>
</div>

<!--
Lab 05 ships two runnable, zero-build ES Module applications (demo-react and demo-vue) implementing the exact Chapter 04 Study Sprint Task Tracker specification with strict 1-to-1 component correspondence. Both versions share identical CSS design tokens, semantic HTML5 structure, native <dialog> integration, URLSearchParams synchronization, structuredClone() undo snapshots, and AbortSignal.timeout(4000) resilient fetching. Exercise 05 challenges students to extend one implementation deeply, author a reusable Antigravity framework-port skill, port the feature to the counterpart framework, and document real bugs caught during verification.
-->

---
<!-- header: '5.6 Concept Checks, Mini Lab & Lab 05 Dual Demo' -->

## Reference Answers & Chapter Takeaways

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Concept Checks & Pair Lab Answers

- **CCQ 1 Answer: B (Islands Architecture)**
  - With 95% static content and two isolated interactive widgets, Islands delivers zero-JS HTML for optimal LCP & SEO while partially hydrating only the widgets.
- **CCQ 2 Answer: C**
  - React requires new immutable references (`[...prev, item]`) to re-render; Vue 3 requires `toRefs()` when destructuring `reactive()` state.
- **Mini Proxy Lab Solution**
  - Q1: **No re-run** (`label` was never read inside `effect`).
  - Q2: Logs `Progress: 50%` via the `Proxy.set` trap.
  - State: Shared `tasks`/`filters` live in `App`; form draft fields stay local in `TaskDialog`.

</div>
<div class="card">

### Ch05 Frontend Framework Takeaways

- **Architecture Before Tools**: Select MPA, SPA, Hybrid, or Islands systematically by LCP, SEO, INP, and ops cost.
- **Master the Engines**: Seeing Virtual DOM diffing vs. Proxy/Signals dependency graphs unlocks React, Vue, Angular, and Svelte alike.
- **Unidirectional Discipline**: Minimize canonical state, derive everything else, restrict effects to external sync, and preserve native a11y.
- **AI-Era Verification**: Pair spec-driven porting with disciplined checks for immutability, dependencies, XSS safety, and mobile ergonomics.

</div>
</div>
</div>

<!--
This final slide consolidates reference solutions for CCQ 1, CCQ 2, and the Mini Proxy Pair Lab alongside four enduring architectural takeaways. Completing Chapters 01 through 05 equips students with a comprehensive command of browser-side Web engineering—from HTTP transport and semantic HTML5 to modern CSS3, vanilla ES6+ DOM, and dual-framework component architecture. Chapter 06 next crosses the client-server boundary to examine RESTful API contracts, OpenAPI specifications, Same-Origin Policy and CORS, HTTP caching, and real-time SSE and WebSocket communication.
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
