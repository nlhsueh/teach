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

- [**5.1 Rendering & Page Architecture Evolution**](#3): From `UI = f(State)`, IoC, MPA/SPA/Hybrid/Islands to request &amp; hydration waterfall simulator
- [**5.2 Four Framework Update Engines Under the Hood**](#12): React VDOM/Fiber, `key={index}` bug lab, Vue 3 ES6 Proxy `WeakMap` &amp; Angular/Svelte 5
- [**5.3 React ⇄ Vue 3 Deep Side-by-Side Comparison**](#25): Derived state, lists/forms, component decomposition, unidirectional flow lab &amp; pitfalls

</div>
<div class="card">

### Ecosystem, AI Porting & Hands-on Labs

- [**5.4 Modern Component Ecosystem & Styling**](#42): Custom Hooks vs. Composables, SPA routing, re-render blast radius lab &amp; testing pyramid
- [**5.5 AI-Era Cross-Framework Engineering**](#49): Spec-driven porting walkthrough &amp; human verification checklists (state, XSS, A11y, mobile)
- [**5.6 Concept Checks, Mini Lab & Lab 05 Dual Demo**](#54): CCQ 1–4, Mini Proxy lab, Study Sprint live UI preview &amp; full reference answers

</div>
</div>
<div class="callout">
🎯 <strong>Core Engineering Theme:</strong> Grasp <strong>rendering architectures &amp; IoC</strong>, inspect <strong>VDOM diffing and ES6 Proxy internals</strong>, and master transferable React ⇄ Vue 3 fluency through <strong>5 interactive labs + live UI previews</strong>.
</div>
</div>

<!--
This 24-slide deck moves systematically from macro-level delivery architectures down to runtime reactivity internals and practical engineering patterns. Section 5.1 frames rendering architecture trade-offs across LCP, SEO, and INP; Section 5.2 demystifies the four major frontend engines with a 20-line vanilla JS Proxy implementation; Section 5.3 provides a 1-to-1 side-by-side comparison of React 18+ and Vue 3 Composition API; Sections 5.4 and 5.5 cover modern ecosystem tooling and spec-driven AI porting verification; and Section 5.6 closes with two concept checks, a pair reactivity lab, and the dual Lab 05 application.
-->

---
<!-- _class: lead -->
<!-- header: '5.1 Rendering & Page Architecture Evolution' -->

# 5.1 Rendering &amp; Page Architecture Evolution
### Declarative `UI = f(State)`, IoC &amp; MPA ➔ SPA ➔ Hybrid ➔ Islands

> Instead of patching five DOM regions manually on every action, define how server and browser divide rendering responsibility.

<!--
Section 5.1 opens by diagnosing the quadratic maintenance bottleneck of imperative DOM synchronization from Chapter 04, then formalizes declarative UI = f(State) and Inversion of Control (IoC) before comparing all four modern web rendering generations across LCP, SEO, INP, and operational trade-offs.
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

## 5.1 Visual Anatomy: Imperative Sync Web vs. Declarative Pipeline

<div class="card-deck">
<div class="two-columns">
<div class="card">

### ❌ Imperative: Coupling Web (`O(N²)` Drift)

<div class="web-svg-box">
<svg viewBox="0 0 460 220" role="img" aria-label="Imperative DOM O(N^2) sync spiderweb">
  <rect x="18" y="20" width="115" height="36" rx="8" fill="#fef2f2" stroke="#dc2626" stroke-width="1.5"/>
  <text x="75" y="43" text-anchor="middle" font-size="13" font-weight="700" fill="#991b1b">Add Task</text>
  <rect x="18" y="92" width="115" height="36" rx="8" fill="#fef2f2" stroke="#dc2626" stroke-width="1.5"/>
  <text x="75" y="115" text-anchor="middle" font-size="13" font-weight="700" fill="#991b1b">Toggle Done</text>
  <rect x="18" y="164" width="115" height="36" rx="8" fill="#fef2f2" stroke="#dc2626" stroke-width="1.5"/>
  <text x="75" y="187" text-anchor="middle" font-size="13" font-weight="700" fill="#991b1b">Filter Change</text>
  <rect x="315" y="16" width="128" height="32" rx="7" fill="#fff7ed" stroke="#ea580c" stroke-width="1.5"/>
  <text x="379" y="37" text-anchor="middle" font-size="12" font-weight="700" fill="#9a3412">&lt;ul&gt; Task List</text>
  <rect x="315" y="68" width="128" height="32" rx="7" fill="#fff7ed" stroke="#ea580c" stroke-width="1.5"/>
  <text x="379" y="89" text-anchor="middle" font-size="12" font-weight="700" fill="#9a3412">Done Counter</text>
  <rect x="315" y="120" width="128" height="32" rx="7" fill="#fff7ed" stroke="#ea580c" stroke-width="1.5"/>
  <text x="379" y="141" text-anchor="middle" font-size="12" font-weight="700" fill="#9a3412">--progress Bar</text>
  <rect x="315" y="172" width="128" height="32" rx="7" fill="#fff7ed" stroke="#ea580c" stroke-width="1.5"/>
  <text x="379" y="193" text-anchor="middle" font-size="12" font-weight="700" fill="#9a3412">Empty Badge</text>
  <g stroke="#dc2626" stroke-width="1.4" opacity="0.72" fill="none">
    <path d="M133 38 L315 32"/><path d="M133 38 L315 84"/><path d="M133 38 L315 136"/><path d="M133 38 L315 188"/>
    <path d="M133 110 L315 32"/><path d="M133 110 L315 84"/><path d="M133 110 L315 136"/>
    <path d="M133 182 L315 32"/><path d="M133 182 L315 188"/>
  </g>
  <text x="224" y="114" text-anchor="middle" font-size="11" font-weight="700" fill="#b91c1c" transform="rotate(-12 224 114)">Miss 1 edge = State Drift</text>
</svg>
</div>

</div>
<div class="card">

### ✅ Declarative: `State ➔ f(S) ➔ Minimal Patch`

<div class="web-svg-box">
<svg viewBox="0 0 460 220" role="img" aria-label="Declarative UI = f(State) single pipeline">
  <rect x="18" y="36" width="106" height="58" rx="10" fill="#ecfdf5" stroke="#0f766e" stroke-width="1.8"/>
  <text x="71" y="61" text-anchor="middle" font-size="13" font-weight="700" fill="#0f766e">State (S)</text>
  <text x="71" y="80" text-anchor="middle" font-size="11" fill="#334155">tasks / filter</text>
  <path d="M124 65 L164 65" stroke="#0f766e" stroke-width="2"/>
  <rect x="166" y="30" width="128" height="70" rx="10" fill="#eff6ff" stroke="#2563eb" stroke-width="1.8"/>
  <text x="230" y="57" text-anchor="middle" font-size="13" font-weight="700" fill="#1d4ed8">Framework IoC</text>
  <text x="230" y="76" text-anchor="middle" font-size="11" fill="#334155">UI = f(State)</text>
  <text x="230" y="91" text-anchor="middle" font-size="10" fill="#64748b">VDOM / Proxy Diff</text>
  <path d="M294 65 L334 65" stroke="#2563eb" stroke-width="2"/>
  <rect x="336" y="36" width="108" height="58" rx="10" fill="#f5f3ff" stroke="#7c3aed" stroke-width="1.8"/>
  <text x="390" y="61" text-anchor="middle" font-size="13" font-weight="700" fill="#6d28d9">Real DOM</text>
  <text x="390" y="80" text-anchor="middle" font-size="11" fill="#334155">Minimal Patch</text>
  <path d="M390 94 L390 164 L71 164 L71 96" stroke="#7c3aed" stroke-width="1.8" stroke-dasharray="5 4" fill="none"/>
  <rect x="135" y="148" width="190" height="32" rx="16" fill="#faf5ff" stroke="#7c3aed" stroke-width="1.4"/>
  <text x="230" y="169" text-anchor="middle" font-size="11.5" font-weight="700" fill="#5b21b6">Event ➔ Mutate State Only</text>
</svg>
</div>

</div>
</div>
<div class="callout">
🧭 <strong>Key Mental Model:</strong> Imperative code manually maintains <code>N actions × M DOM targets</code>; declarative frameworks collapse that complexity into a single unidirectional <code>UI = f(State)</code> loop.
</div>
</div>

<!--
This visual contrast clarifies why manual DOM manipulation becomes fragile as interactive features multiply. Every new user action on the left must remember to invoke updates across every dependent DOM widget, creating N-by-M coupling where omitting a single update causes visible State Drift. Declarative frameworks enforce a strict single-loop contract on the right: event handlers only transition State, and the framework's Inversion-of-Control renderer derives the complete UI projection and patches only changed DOM nodes.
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

## 5.1 Request &amp; Hydration Waterfall: MPA vs. SPA / CSR Timing

<div class="card-deck">
<div class="web-svg-box">
<svg viewBox="0 0 920 265" role="img" aria-label="MPA SSR vs SPA CSR request waterfall timeline">
  <text x="22" y="28" font-size="14" font-weight="700" fill="#0f766e">1. MPA / Classic SSR (Direct HTML arrival; fast LCP, full teardown per navigation)</text>
  <rect x="22" y="42" width="136" height="30" rx="6" fill="#e2e8f0" stroke="#64748b"/>
  <text x="90" y="61" text-anchor="middle" font-size="11" font-weight="600" fill="#1e293b">Server DB+HTML</text>
  <rect x="164" y="42" width="205" height="30" rx="6" fill="#d1fae5" stroke="#0f766e" stroke-width="1.5"/>
  <text x="266" y="61" text-anchor="middle" font-size="11" font-weight="700" fill="#065f46">HTML Streams ➔ Fast LCP!</text>
  <rect x="375" y="42" width="115" height="30" rx="6" fill="#fef3c7" stroke="#d97706"/>
  <text x="432" y="61" text-anchor="middle" font-size="11" fill="#92400e">Link Click</text>
  <rect x="496" y="42" width="245" height="30" rx="6" fill="#fee2e2" stroke="#dc2626"/>
  <text x="618" y="61" text-anchor="middle" font-size="11" font-weight="700" fill="#991b1b">Full Reload Flash + Re-parse</text>
  <text x="22" y="114" font-size="14" font-weight="700" fill="#2563eb">2. SPA / CSR (Empty HTML shell + JS Bundle; slower first paint, instant transitions)</text>
  <rect x="22" y="128" width="84" height="30" rx="6" fill="#e2e8f0" stroke="#64748b"/>
  <text x="64" y="147" text-anchor="middle" font-size="10.5" fill="#1e293b">HTML Shell</text>
  <rect x="112" y="128" width="232" height="30" rx="6" fill="#fee2e2" stroke="#dc2626"/>
  <text x="228" y="147" text-anchor="middle" font-size="11" font-weight="700" fill="#991b1b">Blank: Download &amp; Parse JS Bundle</text>
  <rect x="350" y="128" width="142" height="30" rx="6" fill="#ffedd5" stroke="#ea580c"/>
  <text x="421" y="147" text-anchor="middle" font-size="11" fill="#9a3412">Fetch JSON API</text>
  <rect x="498" y="128" width="175" height="30" rx="6" fill="#d1fae5" stroke="#0f766e" stroke-width="1.5"/>
  <text x="585" y="147" text-anchor="middle" font-size="11" font-weight="700" fill="#065f46">Late LCP + Interactive</text>
  <rect x="679" y="128" width="220" height="30" rx="6" fill="#dbeafe" stroke="#2563eb" stroke-width="1.5"/>
  <text x="789" y="147" text-anchor="middle" font-size="11" font-weight="700" fill="#1e40af">Soft Nav: Instant History API</text>
  <line x1="22" y1="186" x2="898" y2="186" stroke="#94a3b8" stroke-dasharray="4 4"/>
  <text x="22" y="210" font-size="12" font-weight="700" fill="#334155">⏱️ Reading the Web Vitals Trade-Off:</text>
  <text x="22" y="232" font-size="11" fill="#475569">• TTFB: Server latency before first HTML/JSON bytes arrive　• LCP: When main content becomes visible (MPA leads CSR)</text>
  <text x="22" y="252" font-size="11" fill="#475569">• Soft Navigation: SPA route changes keep global CSS/JS alive and only swap changed JSON data + component trees.</text>
</svg>
</div>
<div class="callout">
📊 <strong>Trade-off at a Glance:</strong> MPAs pay latency on every route hop; pure SPAs front-load the cost into the initial JS download + API waterfall.
</div>
</div>

<!--
Comparing request waterfalls highlights the concrete latency trade-off between first-load speed and subsequent interaction smoothness. Classic MPAs deliver complete semantic markup on the very first document response, ensuring rapid LCP and strong crawler visibility without waiting for heavy client bundles, yet tear down the entire runtime upon each hyperlink click. Pure SPAs reverse this dynamic: initial mobile visitors endure sequential delays while downloading JS bundles, booting the framework, and fetching JSON payloads before first paint, after which History API routing achieves near-instant client-side transitions.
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

## 5.1 Visual Anatomy: Streaming SSR, RSC Zero-Bundle &amp; Islands

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 🌊 Full-Page Hydration Gap: Uncanny Valley

<div class="web-svg-box">
<svg viewBox="0 0 460 225" role="img" aria-label="Full Hydration Uncanny Valley vs Islands">
  <rect x="20" y="18" width="420" height="44" rx="8" fill="#dbeafe" stroke="#2563eb"/>
  <text x="230" y="45" text-anchor="middle" font-size="12.5" font-weight="700" fill="#1e40af">Navbar + Static Article Prose (Non-Interactive)</text>
  <rect x="20" y="74" width="420" height="60" rx="8" fill="#fef2f2" stroke="#dc2626" stroke-dasharray="5 3"/>
  <text x="230" y="98" text-anchor="middle" font-size="12.5" font-weight="700" fill="#991b1b">⚠️ Full Hydration Ships JS for Entire Page</text>
  <text x="230" y="118" text-anchor="middle" font-size="11" fill="#7f1d1d">Pixels are painted, yet main thread locks attaching events (Slow INP)</text>
  <rect x="20" y="148" width="420" height="60" rx="8" fill="#ecfdf5" stroke="#0f766e"/>
  <text x="230" y="172" text-anchor="middle" font-size="12.5" font-weight="700" fill="#065f46">✅ React Server Components (RSC) Fix</text>
  <text x="230" y="192" text-anchor="middle" font-size="11" fill="#064e3b">Server-only components (e.g., Markdown parser) stay 0 KB on client!</text>
</svg>
</div>

</div>
<div class="card">

### 🏝️ Astro Islands: Interactive Widgets on Static Ocean

<div class="web-svg-box">
<svg viewBox="0 0 460 225" role="img" aria-label="Astro Islands Partial Hydration">
  <rect x="16" y="14" width="428" height="196" rx="10" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.5"/>
  <text x="32" y="38" font-size="12" font-weight="700" fill="#475569">🌊 Static HTML Ocean (0 KB JavaScript)</text>
  <rect x="28" y="48" width="404" height="38" rx="7" fill="#fef3c7" stroke="#d97706" stroke-width="1.6"/>
  <text x="230" y="71" text-anchor="middle" font-size="12" font-weight="700" fill="#92400e">🏝️ Island 1: Live Search Bar (client:load)</text>
  <rect x="28" y="96" width="235" height="96" rx="7" fill="#e2e8f0" stroke="#94a3b8"/>
  <text x="145" y="138" text-anchor="middle" font-size="12" font-weight="700" fill="#334155">Pure Static Lecture Body</text>
  <text x="145" y="158" text-anchor="middle" font-size="11" fill="#64748b">Zero Hydration · Instant Paint</text>
  <rect x="275" y="96" width="157" height="96" rx="7" fill="#d1fae5" stroke="#0f766e" stroke-width="1.6"/>
  <text x="353" y="136" text-anchor="middle" font-size="12" font-weight="700" fill="#065f46">🏝️ Island 2</text>
  <text x="353" y="154" text-anchor="middle" font-size="11" fill="#064e3b">Interactive Poll</text>
  <text x="353" y="172" text-anchor="middle" font-size="10.5" font-weight="700" fill="#0f766e">client:visible</text>
</svg>
</div>

</div>
</div>
</div>

<!--
This diagram illustrates why modern frameworks evolved beyond naive full-page hydration. When a meta-framework renders the whole tree on the server and re-hydrates every node on the client, even read-only article prose ships JavaScript and serialized props—creating the "uncanny valley" where UI looks interactive before event handlers finish attaching. React Server Components (RSC) keep non-interactive dependencies strictly on the server with zero client bundle cost, while Astro's Islands Architecture flips the default to static HTML and hydrates only explicitly marked interactive widgets on demand.
-->

---
<!-- header: '5.1 Rendering & Page Architecture Evolution' -->

## 5.1 Interactive Lab: Rendering Architecture Timing &amp; Metrics Simulator

<div class="card-deck">
<div class="web-lab-stage" id="ch05-arch-lab">
<div class="web-lab-toolbar">
  <button type="button" class="web-lab-btn is-active" data-arch="mpa">MPA / Classic SSR</button>
  <button type="button" class="web-lab-btn" data-arch="spa">SPA / CSR (React/Vue)</button>
  <button type="button" class="web-lab-btn" data-arch="hybrid">Hybrid (Next.js / Nuxt)</button>
  <button type="button" class="web-lab-btn" data-arch="islands">Islands (Astro)</button>
</div>
<div class="web-lab-grid">
  <div class="web-lab-panel">
    <h4>Request ➔ First Paint ➔ Interactivity Waterfall</h4>
    <div id="arch-waterfall" class="el-queue-box" style="min-height: 185px;"></div>
    <div id="arch-metrics" style="display:flex; gap:8px; flex-wrap:wrap; margin-top:8px;"></div>
  </div>
  <div class="web-lab-panel">
    <h4>Engineering Behavior &amp; Fit Analysis</h4>
    <div class="web-lab-console" id="arch-console" style="min-height: 140px;"></div>
    <div class="callout" style="margin-top:8px;" id="arch-advice"></div>
  </div>
</div>
</div>
</div>

<!--
Use this interactive simulator during lecture to switch live between MPA, SPA/CSR, Hybrid Meta-Framework, and Islands rendering strategies under identical mobile network conditions. Students can compare LCP, SEO visibility, Client JS payload size, Hydration gaps between FCP and TTI, and soft navigation behavior side by side.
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
<!-- _class: lead -->
<!-- header: '5.2 Four Framework Update Engines Under the Hood' -->

# 5.2 Four Framework Update Engines Under the Hood
### React VDOM / Fiber, Vue 3 ES6 Proxy, Angular Signals &amp; Svelte 5

> Syntax evolves every few years, yet tree-diffing vs. fine-grained dependency tracking remains the fundamental computer science divide.

<!--
Section 5.2 goes beneath framework APIs to dissect the two dominant runtime update algorithms—Virtual DOM reconciliation vs. fine-grained dependency graphs—complete with a live key={index} bug simulator, Fiber vs. Proxy diagrams, and an interactive ES6 Proxy tracker.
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

## 5.2 Visual Anatomy: React Virtual DOM Same-Level Diffing (`O(n)`)

<div class="card-deck">
<div class="web-svg-box">
<svg viewBox="0 0 920 270" role="img" aria-label="React VDOM Tree Diffing O(n) Heuristics">
  <text x="155" y="26" text-anchor="middle" font-size="14" font-weight="700" fill="#475569">Old Virtual DOM (Render t0)</text>
  <rect x="110" y="42" width="90" height="34" rx="8" fill="#f1f5f9" stroke="#64748b"/>
  <text x="155" y="64" text-anchor="middle" font-size="12" font-weight="700" fill="#1e293b">&lt;ul&gt;</text>
  <path d="M135 76 L72 114 M175 76 L238 114" stroke="#64748b" stroke-width="1.5"/>
  <rect x="20" y="114" width="108" height="36" rx="7" fill="#f1f5f9" stroke="#64748b"/>
  <text x="74" y="136" text-anchor="middle" font-size="11.5" fill="#1e293b">li key="A" (done:false)</text>
  <rect x="184" y="114" width="108" height="36" rx="7" fill="#f1f5f9" stroke="#64748b"/>
  <text x="238" y="136" text-anchor="middle" font-size="11.5" fill="#1e293b">li key="B" (done:false)</text>
  <text x="455" y="92" text-anchor="middle" font-size="13" font-weight="700" fill="#0f766e">Reconciler O(n)</text>
  <path d="M312 104 L588 104" stroke="#0f766e" stroke-width="2.2"/>
  <text x="455" y="126" text-anchor="middle" font-size="11.5" fill="#334155">1. Same-level comparison only</text>
  <text x="455" y="146" text-anchor="middle" font-size="11.5" fill="#334155">2. Different type ➔ unmount subtree</text>
  <text x="455" y="166" text-anchor="middle" font-size="11.5" fill="#334155">3. Stable key tracks list moves/reuses</text>
  <text x="745" y="26" text-anchor="middle" font-size="14" font-weight="700" fill="#2563eb">New Virtual DOM (Render t1)</text>
  <rect x="700" y="42" width="90" height="34" rx="8" fill="#dbeafe" stroke="#2563eb"/>
  <text x="745" y="64" text-anchor="middle" font-size="12" font-weight="700" fill="#1e40af">&lt;ul&gt;</text>
  <path d="M725 76 L646 114 M765 76 L836 114" stroke="#2563eb" stroke-width="1.5"/>
  <rect x="572" y="114" width="148" height="36" rx="7" fill="#fef3c7" stroke="#d97706" stroke-width="1.6"/>
  <text x="646" y="136" text-anchor="middle" font-size="11" font-weight="700" fill="#92400e">li key="C" (Prepended)</text>
  <rect x="744" y="114" width="154" height="36" rx="7" fill="#d1fae5" stroke="#0f766e" stroke-width="1.6"/>
  <text x="821" y="136" text-anchor="middle" font-size="11" font-weight="700" fill="#065f46">li key="A" (Reused)</text>
  <rect x="20" y="192" width="880" height="62" rx="10" fill="#f8fafc" stroke="#cbd5e1"/>
  <text x="40" y="218" font-size="12.5" font-weight="700" fill="#0f766e">✅ Minimal Instructions Committed to the Real DOM:</text>
  <text x="40" y="240" font-size="12" fill="#334155">• Executes only <code>ul.prepend(li#C)</code> while keeping existing DOM nodes A and B intact—preserving input focus and local drafts!</text>
</svg>
</div>
<div class="callout">
⚡ <strong>Reducing <code>O(n<sup>3</sup>)</code> to <code>O(n)</code>:</strong> General tree edit-distance costs cubic <code>O(n<sup>3</sup>)</code> time; React achieves linear <code>O(n)</code> reconciliation via same-level comparison, type matching, and explicit list <code>key</code> attributes.
</div>
</div>

<!--
General-purpose tree diffing requires cubic O(n^3) time complexity—far too slow for a 16ms browser frame budget. React's Virtual DOM reconciler reduces this to linear O(n) using three pragmatic heuristics: (1) compare nodes strictly at the same tree depth rather than tracking cross-level moves; (2) tear down and remount entire subtrees whenever the element type changes; and (3) match sibling list elements across renders via stable developer-supplied key props so existing real DOM nodes and state survive reordering.
-->

---
<!-- header: '5.2 Four Framework Update Engines Under the Hood' -->

## 5.2 The `key={index}` Bug: Why Prepending Corrupts Input State

<div class="card-deck">
<div class="two-columns">
<div class="card">

### ❌ Buggy Code: `key={index}` Confuses DOM Identity

```jsx
{tasks.map((t, index) => (
  <TaskRow key={index} title={t.title} />
))}
```

<div class="ui-preview">
  <div class="ui-preview-head">Rendered Output After Prepending Task C</div>
  <div style="font-size:13px; display:grid; gap:6px;">
    <div style="padding:6px 8px; border:1px solid #dc2626; border-radius:6px; background:#fef2f2;">
      <strong>key=0 (C: New)</strong> ➔ <input type="text" value="Task A's draft note!" readonly style="width:155px; font-size:12px; border:1px solid #dc2626; padding:2px 6px;"> <span style="color:#dc2626; font-weight:700;">❌ Wrong Row!</span>
    </div>
    <div style="padding:6px 8px; border:1px solid #cbd5e1; border-radius:6px; background:#fff;">
      <strong>key=1 (A: Old)</strong> ➔ <input type="text" value="" placeholder="Note vanished..." readonly style="width:155px; font-size:12px; border:1px solid #cbd5e1; padding:2px 6px;">
    </div>
  </div>
</div>

</div>
<div class="card">

### ✅ Correct Code: Stable Entity Key `key={t.id}`

```jsx
{tasks.map((t) => (
  <TaskRow key={t.id} title={t.title} />
))}
```

<div class="ui-preview">
  <div class="ui-preview-head">Rendered Output: Reconciler Moves DOM Row Intact</div>
  <div style="font-size:13px; display:grid; gap:6px;">
    <div style="padding:6px 8px; border:1px solid #0f766e; border-radius:6px; background:#ecfdf5;">
      <strong>key="t-99" (C: New)</strong> ➔ <input type="text" value="" placeholder="Fresh blank row" readonly style="width:155px; font-size:12px; border:1px solid #0f766e; padding:2px 6px;">
    </div>
    <div style="padding:6px 8px; border:1px solid #0f766e; border-radius:6px; background:#fff;">
      <strong>key="t-1" (A: Old)</strong> ➔ <input type="text" value="Task A's draft note!" readonly style="width:155px; font-size:12px; border:1px solid #0f766e; padding:2px 6px;"> <span style="color:#0f766e; font-weight:700;">✅ Tracks A!</span>
    </div>
  </div>
</div>

</div>
</div>
<div class="callout-warn">
⚠️ <strong>Same Rule Applies to Vue <code>v-for</code>:</strong> Whenever lists support prepending, sorting, filtering, or deletion, never use the array <code>index</code> as <code>key</code>!
</div>
</div>

<!--
This visual example demystifies one of the sneakiest list rendering bugs in both React and Vue. When key={index} is used and a new item C is prepended at index 0, old task A shifts to index 1. Because key=0 still exists in the new tree, the reconciler reuses the physical DOM row at index 0—merely updating its title text to C while leaving the existing uncontrolled <input> DOM value attached to the wrong task. Binding key to a stable, unique data ID guarantees that physical DOM state travels cleanly with its item.
-->

---
<!-- header: '5.2 Four Framework Update Engines Under the Hood' -->

## 5.2 Interactive Lab: VDOM `key={index}` vs. `key={task.id}` Bug Simulator

<div class="card-deck">
<div class="web-lab-stage" id="ch05-key-lab">
<div class="web-lab-toolbar">
  <button type="button" class="web-lab-btn is-active" data-keymode="index">❌ Mode: key={index}</button>
  <button type="button" class="web-lab-btn" data-keymode="id">✅ Mode: key={task.id}</button>
  <button type="button" class="web-lab-btn" id="keylab-prepend">➕ Prepend Urgent Task</button>
  <button type="button" class="web-lab-btn" id="keylab-reset">↺ Reset List</button>
</div>
<div class="web-lab-grid">
  <div class="web-lab-panel">
    <h4>Simulated DOM Rows (Watch Which Task Owns the Note!)</h4>
    <div id="keylab-rows" style="display:grid; gap:7px;"></div>
  </div>
  <div class="web-lab-panel">
    <h4>Reconciler Diff Log</h4>
    <div class="web-lab-console" id="keylab-console" style="min-height: 155px;"></div>
    <div style="margin-top:8px; font-size:13px; color:#334155;" id="keylab-tip"></div>
  </div>
</div>
</div>
</div>

<!--
Students can trigger the exact state corruption shown earlier in real time. Under key={index}, prepending an Urgent task causes the existing uncontrolled DOM input note ("Check edge cases!") to stay orphaned on the newly prepended index 0 task. Switching to key={task.id} and prepending again demonstrates how stable IDs preserve DOM identity and cleanly shift the note alongside its owning task.
-->

---
<!-- header: '5.2 Four Framework Update Engines Under the Hood' -->

## 5.2 React Fiber Priority Lanes &amp; Vue 3 Proxy Dependency Graph

<div class="card-deck">
<div class="two-columns">
<div class="card">

### ⚛️ React Fiber: Interruptible Time-Slicing

<div class="web-svg-box">
<svg viewBox="0 0 460 220" role="img" aria-label="React Fiber Interruptible Scheduling Lanes">
  <text x="16" y="24" font-size="12" font-weight="700" fill="#2563eb">16.6ms Browser Frame Budget (60 FPS)</text>
  <rect x="16" y="38" width="95" height="34" rx="6" fill="#dbeafe" stroke="#2563eb"/>
  <text x="63" y="59" text-anchor="middle" font-size="11" font-weight="700" fill="#1e40af">Diff Chunk 1</text>
  <rect x="120" y="38" width="110" height="34" rx="6" fill="#fee2e2" stroke="#dc2626" stroke-width="1.6"/>
  <text x="175" y="59" text-anchor="middle" font-size="11" font-weight="700" fill="#991b1b">⚡ Urgent Typing!</text>
  <rect x="239" y="38" width="95" height="34" rx="6" fill="#dbeafe" stroke="#2563eb"/>
  <text x="286" y="59" text-anchor="middle" font-size="11" font-weight="700" fill="#1e40af">Diff Chunk 2</text>
  <rect x="343" y="38" width="98" height="34" rx="6" fill="#d1fae5" stroke="#0f766e"/>
  <text x="392" y="59" text-anchor="middle" font-size="11" font-weight="700" fill="#065f46">Commit DOM</text>
  <path d="M175 74 L175 110" stroke="#dc2626" stroke-width="1.6"/>
  <rect x="16" y="114" width="426" height="90" rx="8" fill="#f8fafc" stroke="#cbd5e1"/>
  <text x="30" y="138" font-size="12" font-weight="700" fill="#0f766e">Fiber Double-Buffering &amp; Concurrent Lanes:</text>
  <text x="30" y="160" font-size="11.5" fill="#334155">• Converts recursive diffing into linked Fiber nodes, yielding every ~5ms.</text>
  <text x="30" y="180" font-size="11.5" fill="#334155">• With <code>startTransition()</code>, typing never stutters behind big list filters!</text>
</svg>
</div>

</div>
<div class="card">

### 💚 Vue 3 Proxy: `WeakMap ➔ Map ➔ Set`

<div class="web-svg-box">
<svg viewBox="0 0 460 220" role="img" aria-label="Vue 3 Proxy WeakMap Track and Trigger Graph">
  <rect x="16" y="26" width="122" height="58" rx="8" fill="#ecfdf5" stroke="#0f766e" stroke-width="1.6"/>
  <text x="77" y="50" text-anchor="middle" font-size="12" font-weight="700" fill="#065f46">WeakMap</text>
  <text x="77" y="70" text-anchor="middle" font-size="11" fill="#334155">target (state obj)</text>
  <path d="M138 55 L168 55" stroke="#0f766e" stroke-width="1.8"/>
  <rect x="170" y="20" width="116" height="86" rx="8" fill="#eff6ff" stroke="#2563eb" stroke-width="1.6"/>
  <text x="228" y="42" text-anchor="middle" font-size="12" font-weight="700" fill="#1d4ed8">Map (Keys)</text>
  <rect x="182" y="52" width="92" height="20" rx="4" fill="#dbeafe"/>
  <text x="228" y="66" text-anchor="middle" font-size="11" font-weight="700" fill="#1e40af">'count'</text>
  <rect x="182" y="78" width="92" height="20" rx="4" fill="#f1f5f9"/>
  <text x="228" y="92" text-anchor="middle" font-size="11" fill="#64748b">'theme'</text>
  <path d="M274 62 L308 62" stroke="#2563eb" stroke-width="1.8"/>
  <rect x="310" y="22" width="132" height="66" rx="8" fill="#faf5ff" stroke="#7c3aed" stroke-width="1.6"/>
  <text x="376" y="44" text-anchor="middle" font-size="12" font-weight="700" fill="#6d28d9">Set (Effects)</text>
  <text x="376" y="64" text-anchor="middle" font-size="11" fill="#334155">renderCard()</text>
  <text x="376" y="80" text-anchor="middle" font-size="11" fill="#334155">syncTitle()</text>
  <rect x="16" y="130" width="426" height="74" rx="8" fill="#f8fafc" stroke="#cbd5e1"/>
  <text x="30" y="154" font-size="12" font-weight="700" fill="#065f46">Surgical Updates Without Unrelated Re-runs:</text>
  <text x="30" y="175" font-size="11.5" fill="#334155">• <strong>Track (get)</strong>: Records only effects that actually read <code>'count'</code>.</text>
  <text x="30" y="194" font-size="11.5" fill="#334155">• <strong>Trigger (set)</strong>: Changing <code>state.theme</code> skips <code>renderCard()</code>!</text>
</svg>
</div>

</div>
</div>
</div>

<!--
These two diagrams contrast how React and Vue 3 protect UI responsiveness at scale. React's Fiber architecture converts recursive tree traversal into linked work units that pause cleanly every ~5ms so urgent user keystrokes preempt heavy list diffs. Vue 3 builds a three-tier dependency graph (WeakMap -> Map -> Set) during initial evaluation so subsequent state writes notify only exact subscribers rather than re-running parent subtrees.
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

## 5.2 Fine-Grained Signals Graph vs. Compile-Time Direct DOM Writes

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 🔗 Signals Push-Pull Graph (Angular / Svelte / Solid)

<div class="web-svg-box">
<svg viewBox="0 0 460 215" role="img" aria-label="Signals Push-Pull Dependency Graph">
  <rect x="20" y="28" width="120" height="44" rx="8" fill="#dbeafe" stroke="#2563eb" stroke-width="1.6"/>
  <text x="80" y="48" text-anchor="middle" font-size="12" font-weight="700" fill="#1e40af">Signal: count</text>
  <text x="80" y="64" text-anchor="middle" font-size="11" fill="#334155">0 ➔ 1 (Dirty!)</text>
  <path d="M140 50 L184 50" stroke="#2563eb" stroke-width="1.8"/>
  <rect x="186" y="28" width="126" height="44" rx="8" fill="#fef3c7" stroke="#d97706" stroke-width="1.6"/>
  <text x="249" y="48" text-anchor="middle" font-size="12" font-weight="700" fill="#92400e">Computed: doubled</text>
  <text x="249" y="64" text-anchor="middle" font-size="11" fill="#334155">Marked Dirty (Lazy)</text>
  <path d="M312 50 L346 50" stroke="#0f766e" stroke-width="1.8"/>
  <rect x="348" y="28" width="96" height="44" rx="8" fill="#d1fae5" stroke="#0f766e" stroke-width="1.6"/>
  <text x="396" y="48" text-anchor="middle" font-size="12" font-weight="700" fill="#065f46">DOM Text</text>
  <text x="396" y="64" text-anchor="middle" font-size="11" fill="#064e3b">Surgical Patch</text>
  <rect x="20" y="102" width="424" height="96" rx="8" fill="#f8fafc" stroke="#cbd5e1"/>
  <text x="34" y="126" font-size="12" font-weight="700" fill="#0f766e">Push-Pull Prevents Diamond-Dependency Glitches:</text>
  <text x="34" y="148" font-size="11.5" fill="#334155">• <strong>Push phase</strong>: Propagates lightweight "dirty" flags down the graph.</text>
  <text x="34" y="168" font-size="11.5" fill="#334155">• <strong>Pull phase</strong>: Recomputes values lazily only when read cleanly.</text>
</svg>
</div>

</div>
<div class="card">

### ⚙️ What Svelte 5 Compiles Your Component Into

```javascript
// What you write in declarative Svelte 5:
// let count = $state(0);
// <button onclick={() => count++}>Count: {count}</button>

// ⚙️ Compiler build output (Zero Virtual DOM!):
var btn = root.firstChild;
var text = btn.firstChild;
btn.addEventListener('click', () => set(count, get(count) + 1));
template_effect(() => {
  set_text(text, `Count: ${get(count)}`); // Surgical Text node write!
});
```

- **Minimal Footprint**: Ships zero VDOM diffing engine—generated JS updates exact browser DOM `Text` nodes directly.

</div>
</div>
</div>

<!--
Signals combine Push propagation of lightweight dirty flags with Pull lazy evaluation on read, eliminating redundant recalculation and intermediate "glitch" inconsistencies in multi-branch dependency graphs. On the right, Svelte 5 demonstrates compile-time elimination of the Virtual DOM altogether: static analysis translates declarative $state expressions directly into imperative DOM Text-node mutation primitives.
-->

---
<!-- header: '5.2 Four Framework Update Engines Under the Hood' -->

## 5.2 Four Frameworks Side-by-Side: Minimal Counter Comparison

<div class="card-deck">
<div class="two-columns">
<div class="card">

### ⚛️ React 18+ (`useState`) & 💚 Vue 3 (`ref`)

```jsx
// React: state hook + JSX
function Counter() {
  const [n, setN] = useState(0);
  return <button onClick={() => setN(c => c + 1)}>Count: {n} (2× = {n * 2})</button>;
}
```

```html
<!-- Vue 3 (<script setup>): Proxy ref + computed -->
<script setup>
const n = ref(0);
const doubled = computed(() => n.value * 2);
</script>
<template><button @click="n++">Count: {{ n }} (2× = {{ doubled }})</button></template>
```

</div>
<div class="card">

### 🅰️ Angular (`signal`) & 🔥 Svelte 5 (`$state`)

```typescript
// Angular: typed component + Signals
@Component({
  selector: 'app-counter',
  template: `<button (click)="n.update(c => c + 1)">Count: {{ n() }} (2× = {{ doubled() }})</button>`
})
export class Counter {
  n = signal(0);
  doubled = computed(() => this.n() * 2);
}
```

```svelte
<!-- Svelte 5: Runes compiled to direct DOM patches -->
<script>let n = $state(0); let doubled = $derived(n * 2);</script>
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

## 5.2 Counter Rendered Preview &amp; Runtime vs. Compiler Spectrum

<div class="card-deck">
<div class="two-columns-64">
<div class="card">

### Runtime VDOM vs. Compile-Time Architecture Matrix

| Dimension | React (VDOM + Compiler) | Vue 3 (Proxy / Vapor) | Angular (Signals) | Svelte 5 (Runes) |
| :--- | :--- | :--- | :--- | :--- |
| **Update Unit** | Subtree re-execution | Proxy prop tracking | Explicit `signal()` reads | Compiled signal nodes |
| **Virtual DOM** | ✅ Yes (in-memory tree) | ✅ Yes (w/ Patch Flags) | ❌ No (direct templates) | ❌ **Zero VDOM** |
| **Mental Trap** | Immutability &amp; closures | `.value` &amp; destructure | DI &amp; enterprise strictness | Build-step compiler magic |
| **Ecosystem Reach** | ⭐⭐⭐⭐⭐ Global #1 | ⭐⭐⭐⭐⭐ Strong full-stack | ⭐⭐⭐⭐⭐ Enterprise standard | ⭐⭐⭐ Perf-first apps |

</div>
<div class="card">

### 🖥️ Rendered Counter UI (Identical Output)

<div class="ui-preview">
  <div class="ui-preview-head">Rendered Counter Component Output</div>
  <div style="padding:10px; border:1px solid #cbd5e1; border-radius:8px; background:#fff; text-align:center;">
    <div style="font-size:12px; color:#64748b; margin-bottom:6px;">Projection: <code>UI = f(n = 3)</code></div>
    <div style="display:inline-flex; align-items:center; gap:10px; background:#0f766e; color:#fff; padding:8px 16px; border-radius:999px; font-weight:700; font-size:14px; box-shadow:0 3px 8px rgba(15,118,110,0.25);">
      <span>Count: 3</span>
      <span style="background:rgba(255,255,255,0.22); padding:2px 8px; border-radius:999px; font-size:12px;">2× = 6</span>
    </div>
    <div style="font-size:11.5px; color:#0f766e; margin-top:8px;">Clicking advances state <code>n</code> to <code>n + 1</code>; derived <code>6</code> stays automatically synchronized.</div>
  </div>
</div>

</div>
</div>
</div>

<!--
Placing all four implementations against a shared architectural spectrum separates surface syntax from execution model. Although React, Vue 3, Angular, and Svelte 5 render the exact same counter pill and derived doubled value on screen, they balance runtime abstraction, bundle size, and build-time static optimization differently to fit distinct team scales and performance budgets.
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
<!-- header: '5.2 Four Framework Update Engines Under the Hood' -->

## 5.2 Interactive Lab: Live ES6 `Proxy` Track &amp; Trigger Inspector

<div class="card-deck">
<div class="web-lab-stage" id="ch05-proxy-lab">
<div class="web-lab-toolbar">
  <button type="button" class="web-lab-btn" id="proxy-inc-price">💲 Raise price (+10)</button>
  <button type="button" class="web-lab-btn" id="proxy-inc-qty">📦 Add qty (+1)</button>
  <button type="button" class="web-lab-btn" id="proxy-toggle-theme">🎨 Toggle theme (Unrelated)</button>
  <button type="button" class="web-lab-btn" id="proxy-reset">↺ Reset Counters</button>
</div>
<div class="web-lab-grid-55">
  <div class="web-lab-panel">
    <h4>Live <code>bucket</code> Subscription Map &amp; State</h4>
    <div id="proxy-bucket-view" style="display:grid; gap:7px; font-size:13px;"></div>
  </div>
  <div class="web-lab-panel">
    <h4>Effect Execution Monitor (Watch Targeted Runs!)</h4>
    <div id="proxy-effects-view" style="display:grid; gap:7px; margin-bottom:8px;"></div>
    <div class="web-lab-console" id="proxy-console" style="min-height: 75px;"></div>
  </div>
</div>
</div>
</div>

<!--
This interactive inspector brings the 20-line ES6 Proxy engine from the previous slide to life. Notice how price and qty register calcTotal in the bucket dependency map, while theme registers only renderBadge. Toggling theme increments renderBadge without re-running calcTotal, demonstrating true fine-grained reactivity in action.
-->

---
<!-- header: '5.2 Four Framework Update Engines Under the Hood' -->

## 5.2 Production Hardening: Dead-Dep `cleanup` &amp; Microtask Batching

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Pitfall 1: Stale Dependencies Across Branches

```javascript
// Once ok flips false, state.text disappears from UI!
effect(() => {
  title = state.ok ? state.text : 'Disabled';
});
// Without cleanup, later edits to state.text still trigger re-runs!
```

- **Production Fix**: Before re-running an `effect`, remove it from every old `deps` Set (`cleanup`), then let the fresh run re-`Track` only active branches.

</div>
<div class="card">

### Pitfall 2: 1,000 Sequential Writes in One Loop

```javascript
// Without batching, 3 assignments flash 3 synchronous repaints!
state.a = 1; state.b = 2; state.c = 3;
```

```javascript
// ✅ Scheduler Pattern: Set deduplication + queueMicrotask flush
const jobQueue = new Set();
let isFlushing = false;
function flushJob(fn) {
  jobQueue.add(fn);
  if (isFlushing) return;
  isFlushing = true;
  queueMicrotask(() => {
    try { jobQueue.forEach((f) => f()); }
    finally { jobQueue.clear(); isFlushing = false; }
  });
}
```

</div>
</div>
<div class="callout">
🔗 <strong>Ch04 Event Loop Callback:</strong> Vue's <code>nextTick()</code> and React 18 Automatic Batching rely on microtask scheduling to coalesce burst writes into a single DOM commit!
</div>
</div>

<!--
Bridging the 20-line teaching kernel to production engines requires two critical additions: dependency cleanup and microtask batching. Cleanup removes outdated subscriptions when conditional branches stop reading a property, preventing phantom updates. Microtask scheduling deduplicates repeated triggers into a Set and defers DOM flushing via queueMicrotask so multi-property assignments execute as one atomic repaint.
-->

---
<!-- _class: lead -->
<!-- header: '5.3 React ⇄ Vue 3 Deep Side-by-Side Comparison' -->

# 5.3 React ⇄ Vue 3 Deep Side-by-Side Comparison
### State &amp; Derived, Component Trees, Unidirectional Flow, Effects &amp; Pitfalls

> One Study Sprint specification, two idiomatic surfaces—master unidirectional data flow and both ecosystems unlock together.

<!--
Section 5.3 systematically maps React 18+ and Vue 3 Composition API onto identical Study Sprint specifications, pairing code comparisons with rendered UI previews, an interactive parent-child data flow simulator, async four-state handling, and classic debugging pitfalls.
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

## 5.3 Rendered Output Check: Task Toggle, Pills &amp; Derived Progress Bar

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Single Source of Truth in Code

- **Canonical State Only**: Store `tasks` array and `filter` string—nothing else.
- **Pure Derived Projections (`useMemo` / `computed`)**:
  1. `visibleTasks` = filtered by search &amp; status.
  2. `stats` = `{ total: 4, done: 3, rate: 75 }`.
- **Why never store `rate` in `useState`?**
  - Maintaining parallel states lets any toggle or delete drift out of sync, creating classic **Stale Counter Bugs**.

</div>
<div class="card">

### 🖥️ Live Rendered UI Output (React &amp; Vue Parity)

<div class="ui-preview">
  <div class="ui-preview-head">Live UI Output · stats.rate = 75%</div>
  <div style="display:grid; gap:8px; font-size:13px;">
    <div style="display:flex; justify-content:space-between; align-items:center;">
      <strong>📚 Study Sprint</strong>
      <span style="background:#d1fae5; color:#065f46; padding:2px 9px; border-radius:999px; font-weight:700; font-size:12px;">Done 3 / 4 (75%)</span>
    </div>
    <div style="height:10px; background:#e2e8f0; border-radius:999px; overflow:hidden;">
      <div style="width:75%; height:100%; background:linear-gradient(90deg, #0f766e, #10b981);"></div>
    </div>
    <div style="padding:6px 10px; border-radius:6px; background:#f8fafc; border:1px solid #cbd5e1; color:#475569; text-decoration:line-through;">☑ Ch03 CSS Tokens &amp; Grid</div>
    <div style="padding:6px 10px; border-radius:6px; background:#fff; border:1.5px solid #0f766e; font-weight:600;">☐ Ch05 React ⇄ Vue Parity</div>
  </div>
</div>

</div>
</div>
</div>

<!--
Pairing the state model with the live rendered Study Sprint header makes Single Source of Truth concrete. Toggling any task checkbox automatically recomputes both the status badge and the gradient progress bar purely via useMemo or computed, eliminating duplicate counter state that could silently fall behind.
-->

---
<!-- header: '5.3 React ⇄ Vue 3 Deep Side-by-Side Comparison' -->

## 5.3 Immutability (`.with` / `...spread`) vs. Proxy Mutation &amp; `toRaw()`

<div class="card-deck">
<div class="two-columns">
<div class="card">

### ⚛️ React: Must Produce New References

```javascript
// 1. Prepend new item immutably
setTasks((prev) => [newTask, ...prev]);

// 2. Toggle single item via .map() copy
setTasks((prev) =>
  prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
);

// 3. Always use .toSorted(), NEVER mutate with .sort()!
const sorted = visible.toSorted((a, b) => a.prio - b.prio);
```

</div>
<div class="card">

### 💚 Vue 3: Proxy Intercepts Mutations, Unwrap to Clone

```javascript
// 1. Vue Proxy detects .unshift() and property writes automatically
tasks.value.unshift(newTask);
const target = tasks.value.find((t) => t.id === id);
if (target) target.done = !target.done;

// 2. Undo Snapshot Trap: structuredClone() rejects Proxy wrappers!
// ❌ Throws DataCloneError on raw Proxy objects
undoSnapshot.value = structuredClone(toRaw(tasks.value).map((t) => ({ ...t })));
```

</div>
</div>
<div class="callout-warn">
📌 <strong>Rule of Thumb:</strong> React checks <strong>reference inequality (<code>Object.is</code>)</strong>; Vue 3 intercepts <strong><code>Proxy.set</code> traps</strong>, so unwrap Proxies with <code>toRaw()</code> before calling native browser clone APIs.
</div>
</div>

<!--
React and Vue 3 enforce opposite mutation idioms because of their underlying reactivity triggers. React skips re-rendering whenever Object.is(prev, next) sees the exact same array reference, requiring non-mutating spread, map, and ES2023 .toSorted() calls. Vue 3 intercepts in-place .unshift() and property assignments cleanly via ES6 Proxy, yet requires unwrapping proxies with toRaw() or plain object spreads before invoking native APIs like structuredClone().
-->

---
<!-- header: '5.3 React ⇄ Vue 3 Deep Side-by-Side Comparison' -->

## 5.3 Conditional &amp; List Rendering: `&&` / `.map()` vs. `v-if` / `v-show` / `v-for`

<div class="card-deck">
<div class="two-columns-64">
<div class="card">

### 1-to-1 Control Flow &amp; Loop Syntax

```jsx
// ⚛️ React: Plain JS expressions (beware the "0" trap!)
{items.length > 0 ? (
  <ul>{items.map((t) => <TaskRow key={t.id} task={t} />)}</ul>
) : (
  <EmptyBanner onReset={resetFilter} />
)}
// ⚠️ Gotcha: {items.length && <List />} renders literal "0" when empty!
```

```html
<!-- 💚 Vue 3: Directives (v-if unmounts DOM vs v-show CSS display:none) -->
<ul v-if="items.length > 0">
  <TaskRow v-for="t in items" :key="t.id" :task="t" />
</ul>
<EmptyBanner v-else @reset="resetFilter" />
<!-- Never place v-if and v-for on the same HTML tag -->
```

</div>
<div class="card">

### 🖥️ Rendered Empty State vs. `v-show` Hint

<div class="ui-preview">
  <div class="ui-preview-head">State A: items.length === 0</div>
  <div style="border:1.5px dashed #94a3b8; border-radius:8px; padding:12px; text-align:center; background:#f8fafc;">
    <div style="font-size:20px;">🔍</div>
    <div style="font-weight:700; font-size:13px; color:#1e293b;">No tasks match current filters</div>
    <span style="display:inline-block; margin-top:6px; background:#0f766e; color:#fff; padding:3px 10px; border-radius:6px; font-size:11.5px; font-weight:700;">Clear Filters</span>
  </div>
</div>
<div class="ui-preview" style="margin-top:8px;">
  <div class="ui-preview-head"><code>v-if</code> vs. <code>v-show</code> Heuristic</div>
  <div style="font-size:12px; color:#334155;">• <strong>Frequent toggles</strong> (Tabs/tooltips): use <code>v-show</code>.<br>• <strong>Rare sections</strong> (Auth/modals): use <code>v-if</code>.</div>
</div>

</div>
</div>
</div>

<!--
Conditional rendering exposes subtle ergonomic differences between JSX and HTML directives. In React, writing items.length && <List /> accidentally prints the digit 0 onto the screen when items is empty, so always coerce to a strict boolean expression or ternary operator. In Vue, engineers must remember that v-if destroys and recreates child components on toggle, whereas v-show keeps the DOM intact behind CSS display: none for high-frequency tab switches.
-->

---
<!-- header: '5.3 React ⇄ Vue 3 Deep Side-by-Side Comparison' -->

## 5.3 Forms &amp; Two-Way Sugar: Controlled Inputs vs. `v-model.trim`

<div class="card-deck">
<div class="two-columns-64">
<div class="card">

### Explicit Value+Event Loop vs. Syntactic Sugar

```jsx
// ⚛️ React Controlled Input: State owns the input box
const [title, setTitle] = useState('');
const error = title.trim().length < 2 ? 'At least 2 chars' : '';
<input
  value={title}
  onChange={(e) => setTitle(e.target.value)}
  aria-invalid={Boolean(error)}
/>
```

```html
<!-- 💚 Vue 3: v-model.trim compiles to :modelValue + @update:modelValue! -->
<script setup>
const title = ref('');
const error = computed(() => title.value.length < 2 ? 'At least 2 chars' : '');
</script>
<template>
  <input v-model.trim="title" :aria-invalid="Boolean(error)" />
</template>
```

</div>
<div class="card">

### 🖥️ Live Inline Validation Preview

<div class="ui-preview">
  <div class="ui-preview-head">Inline Form Validation Output</div>
  <div style="display:grid; gap:8px; font-size:13px;">
    <div>
      <label style="display:block; font-weight:700; font-size:12px; color:#334155;">Task Title (Min 2 chars)</label>
      <input type="text" value="A" readonly style="width:100%; box-sizing:border-box; padding:6px 8px; border:2px solid #dc2626; border-radius:6px; background:#fef2f2; font-size:13px; color:#991b1b;">
      <div style="color:#dc2626; font-size:11.5px; font-weight:700; margin-top:3px;">⚠️ At least 2 chars (Submit disabled)</div>
    </div>
    <div style="display:flex; justify-content:flex-end; gap:6px;">
      <span style="padding:4px 10px; border-radius:6px; border:1px solid #cbd5e1; color:#64748b; font-size:12px;">Cancel</span>
      <span style="padding:4px 10px; border-radius:6px; background:#cbd5e1; color:#64748b; font-size:12px; font-weight:700;">Save (Disabled)</span>
    </div>
  </div>
</div>

</div>
</div>
</div>

<!--
Vue's v-model does not break unidirectional data flow—it is pure compile-time syntactic sugar expanding into a downward :modelValue prop plus an upward @update:modelValue listener, functionally identical to React's explicit value and onChange pair. Keeping form inputs controlled lets validation rules, whitespace trimming, error rings, and disabled submit buttons stay perfectly synchronized.
-->

---
<!-- header: '5.3 React ⇄ Vue 3 Deep Side-by-Side Comparison' -->

## 5.3 Thinking in Components: Wireframe Boundary Decomposition

<div class="card-deck">
<div class="web-svg-box">
<svg viewBox="0 0 920 270" role="img" aria-label="Component Decomposition Wireframe of Study Sprint">
  <rect x="20" y="12" width="540" height="246" rx="12" fill="#f8fafc" stroke="#0f766e" stroke-width="2.2"/>
  <text x="36" y="34" font-size="13" font-weight="700" fill="#0f766e">📦 App (Root owns tasks, filter, dialogOpen)</text>
  <rect x="38" y="46" width="504" height="44" rx="8" fill="#dbeafe" stroke="#2563eb" stroke-width="1.6"/>
  <text x="52" y="72" font-size="12.5" font-weight="700" fill="#1e40af">&lt;TaskFilterBar /&gt;　🔍 Search + Filter Tabs + [＋ New Task]</text>
  <rect x="38" y="100" width="320" height="142" rx="8" fill="#ecfdf5" stroke="#059669" stroke-width="1.6"/>
  <text x="52" y="122" font-size="12.5" font-weight="700" fill="#065f46">&lt;TaskList /&gt; (Container + Empty Fallback)</text>
  <rect x="52" y="134" width="292" height="44" rx="6" fill="#fff" stroke="#10b981" stroke-width="1.4"/>
  <text x="64" y="160" font-size="11" font-weight="600" fill="#0f766e">&lt;TaskItem key="1" /&gt; ☑ Quiz Prep [Edit/Del]</text>
  <rect x="52" y="186" width="292" height="44" rx="6" fill="#fff" stroke="#10b981" stroke-width="1.4"/>
  <text x="64" y="212" font-size="11" font-weight="600" fill="#0f766e">&lt;TaskItem key="2" /&gt; ☐ Lab 05 Port [Edit/Del]</text>
  <rect x="372" y="100" width="170" height="142" rx="8" fill="#fef3c7" stroke="#d97706" stroke-width="1.6"/>
  <text x="457" y="124" text-anchor="middle" font-size="12.5" font-weight="700" fill="#92400e">&lt;TaskDialog /&gt;</text>
  <text x="457" y="148" text-anchor="middle" font-size="11" fill="#78350f">Native &lt;dialog&gt;</text>
  <text x="457" y="168" text-anchor="middle" font-size="11" fill="#78350f">Local Form Drafts</text>
  <text x="457" y="188" text-anchor="middle" font-size="11" fill="#78350f">draftTitle, draftPrio</text>
  <rect x="394" y="202" width="126" height="26" rx="5" fill="#d97706"/>
  <text x="457" y="219" text-anchor="middle" font-size="11.5" font-weight="700" fill="#fff">onSave(draft)</text>
  <rect x="580" y="12" width="320" height="246" rx="12" fill="#fff" stroke="#cbd5e1" stroke-width="1.6"/>
  <text x="600" y="42" font-size="13.5" font-weight="700" fill="#0f766e">🎯 3 Rules for Splitting Components:</text>
  <text x="600" y="74" font-size="12" font-weight="700" fill="#1e293b">1. Split by Update Frequency</text>
  <text x="600" y="96" font-size="11.5" fill="#475569">Keep rapid typing drafts local inside</text>
  <text x="600" y="114" font-size="11.5" fill="#475569">TaskDialog so TaskList stays idle!</text>
  <text x="600" y="148" font-size="12" font-weight="700" fill="#1e293b">2. Lift Shared Ownership Up</text>
  <text x="600" y="170" font-size="11.5" fill="#475569">State shared by FilterBar &amp; List</text>
  <text x="600" y="188" font-size="11.5" fill="#475569">belongs at their lowest ancestor (App).</text>
  <text x="600" y="222" font-size="12" font-weight="700" fill="#1e293b">3. Isolate Repeating Leaf Rows</text>
  <text x="600" y="242" font-size="11.5" fill="#475569">Extract TaskItem for clean keys/reuse.</text>
</svg>
</div>
</div>

<!--
Decomposing a UI wireframe systematically applies Single Responsibility and state colocation. In Study Sprint, App owns shared canonical state (tasks and filters); TaskFilterBar isolates search/filter controls; TaskList and repeating TaskItem rows render the projection cleanly; and TaskDialog encapsulates transient typing drafts locally so keystrokes never force sibling list items to re-evaluate until the user commits onSave.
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

## 5.3 Unidirectional Contract Visualized: `Props Down ➔ Callback / emit Up`

<div class="card-deck">
<div class="web-svg-box">
<svg viewBox="0 0 920 265" role="img" aria-label="Unidirectional Data Flow Props Down Events Up">
  <rect x="275" y="16" width="370" height="66" rx="10" fill="#ecfdf5" stroke="#0f766e" stroke-width="2"/>
  <text x="460" y="41" text-anchor="middle" font-size="13.5" font-weight="700" fill="#065f46">👑 Parent: &lt;App /&gt; (State Owner)</text>
  <text x="460" y="63" text-anchor="middle" font-size="11.5" fill="#334155">tasks = [...] · handleToggle(id) { setTasks(...) }</text>
  <path d="M350 82 L220 136" stroke="#2563eb" stroke-width="2.2"/>
  <rect x="192" y="96" width="132" height="22" rx="11" fill="#dbeafe" stroke="#2563eb"/>
  <text x="258" y="111" text-anchor="middle" font-size="11" font-weight="700" fill="#1e40af">⬇ Read-Only Props</text>
  <path d="M565 136 L570 82" stroke="#d97706" stroke-width="2.2" stroke-dasharray="5 3"/>
  <rect x="520" y="96" width="175" height="22" rx="11" fill="#fef3c7" stroke="#d97706"/>
  <text x="607" y="111" text-anchor="middle" font-size="11" font-weight="700" fill="#92400e">⬆ Callback / $emit Up</text>
  <rect x="65" y="140" width="320" height="72" rx="9" fill="#eff6ff" stroke="#2563eb" stroke-width="1.6"/>
  <text x="225" y="165" text-anchor="middle" font-size="12.5" font-weight="700" fill="#1e40af">Child 1: &lt;TaskItem :task="t" /&gt;</text>
  <text x="225" y="185" text-anchor="middle" font-size="11" fill="#334155">✅ Reads <code>props.task.title</code> to display</text>
  <text x="225" y="201" text-anchor="middle" font-size="11" font-weight="700" fill="#dc2626">❌ Never mutate <code>props.task.done = true</code>!</text>
  <rect x="460" y="140" width="390" height="72" rx="9" fill="#fff7ed" stroke="#ea580c" stroke-width="1.6"/>
  <text x="655" y="165" text-anchor="middle" font-size="12.5" font-weight="700" fill="#9a3412">Child Click Requests State Transition</text>
  <text x="655" y="185" text-anchor="middle" font-size="11" fill="#334155">• React: invoke <code>onToggle(task.id)</code></text>
  <text x="655" y="201" text-anchor="middle" font-size="11" fill="#334155">• Vue 3: dispatch <code>emit('toggle', task.id)</code></text>
  <rect x="65" y="226" width="785" height="28" rx="6" fill="#f1f5f9" stroke="#cbd5e1"/>
  <text x="457" y="244" text-anchor="middle" font-size="11.5" font-weight="700" fill="#334155">🔒 Benefit: Every state mutation funnels through App handlers—enabling undo history, logging, and invariants!</text>
</svg>
</div>
</div>

<!--
This architectural contract clarifies why both React and Vue forbid child components from mutating incoming props. Allowing leaf components to modify shared objects arbitrarily breaks predictability across sibling consumers. Enforcing read-only props downward and intent events upward concentrates every state transition inside the owning parent, simplifying auditing, undo snapshots, and debugging.
-->

---
<!-- header: '5.3 React ⇄ Vue 3 Deep Side-by-Side Comparison' -->

## 5.3 Slots &amp; Content Composition (`children` / Render Props vs. `<slot #header>`)

<div class="card-deck">
<div class="two-columns-64">
<div class="card">

### Fixed Shell Frame, Arbitrary Inner Content

```jsx
// ⚛️ React: Compose shells via `header` & `children` JSX props
function SectionCard({ header, children }) {
  return (
    <section className="panel">
      <header>{header}</header>
      <div className="body">{children}</div>
    </section>
  );
}
```

```html
<!-- 💚 Vue 3: Named #header & default <slot /> -->
<template>
  <section class="panel">
    <header><slot name="header" /></header>
    <div class="body"><slot /></div>
  </section>
</template>
```

</div>
<div class="card">

### 🖥️ Rendered Panel Shell &amp; Slot Output

<div class="ui-preview">
  <div class="ui-preview-head">Panel Shell + Injected Slots</div>
  <div style="border:2px solid #0f766e; border-radius:10px; overflow:hidden; background:#fff;">
    <div style="background:#0f766e; color:#fff; padding:8px 12px; display:flex; justify-content:space-between; align-items:center; font-size:13px; font-weight:700;">
      <span>📌 #header Slot Content</span>
      <span style="background:rgba(255,255,255,0.22); padding:2px 8px; border-radius:999px; font-size:11px;">+ Action</span>
    </div>
    <div style="padding:10px 12px; font-size:12.5px; color:#334155;">
      Inject plain text, forms, tables, or an entire <code>&lt;TaskList /&gt;</code>—the card wrapper stays cleanly decoupled from inner domain details!
    </div>
  </div>
</div>

</div>
</div>
</div>

<!--
Composition over inheritance drives scalable component libraries. Instead of adding brittle boolean flags onto a Panel component to toggle specific layouts, React children/JSX props and Vue named slots expose structured insertion points so callers supply any UI fragment cleanly while reusing consistent borders, spacing, and headers.
-->

---
<!-- header: '5.3 React ⇄ Vue 3 Deep Side-by-Side Comparison' -->

## 5.3 Interactive Lab: Unidirectional Data Flow (`Props` / `Emit`) Simulator

<div class="card-deck">
<div class="web-lab-stage" id="ch05-flow-lab">
<div class="web-lab-toolbar">
  <button type="button" class="web-lab-btn is-active" data-flowfw="react">⚛️ React Props + Callback</button>
  <button type="button" class="web-lab-btn" data-flowfw="vue">💚 Vue 3 :prop + @emit</button>
  <button type="button" class="web-lab-btn" id="flow-toggle-1">☑️ Child Clicks Toggle #1</button>
  <button type="button" class="web-lab-btn" id="flow-filter">🔍 Child Selects Todo Filter</button>
</div>
<div class="web-lab-grid-55">
  <div class="web-lab-panel">
    <h4>Live Rendered Tree (Root <code>&lt;App&gt;</code> ➔ Children)</h4>
    <div id="flow-ui-preview" class="ui-preview" style="margin:0;"></div>
  </div>
  <div class="web-lab-panel">
    <h4>Live Packet Trace (Props Down ➔ Event Up)</h4>
    <div class="web-lab-console" id="flow-console" style="min-height: 165px;"></div>
  </div>
</div>
</div>
</div>

<!--
Triggering actions in this simulator illustrates the complete unidirectional cycle: clicking a child checkbox or filter button emits an intent upward without mutating incoming props; parent App updates canonical state and derives updated metrics; fresh props then cascade down to repaint TaskList and the progress bar, paired with the exact React or Vue 3 syntax trace.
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

## 5.3 Effect &amp; Lifecycle Execution Timeline (`Mount ➔ Cleanup ➔ Unmount`)

<div class="card-deck">
<div class="web-svg-box">
<svg viewBox="0 0 920 265" role="img" aria-label="Component Effect and Lifecycle Timeline with StrictMode">
  <rect x="24" y="24" width="180" height="62" rx="9" fill="#dbeafe" stroke="#2563eb" stroke-width="1.8"/>
  <text x="114" y="50" text-anchor="middle" font-size="13" font-weight="700" fill="#1e40af">1. Mount (Initial)</text>
  <text x="114" y="70" text-anchor="middle" font-size="11" fill="#334155">Runs setup / onMounted post-paint</text>
  <path d="M204 55 L268 55" stroke="#0f766e" stroke-width="2"/>
  <rect x="270" y="24" width="330" height="62" rx="9" fill="#fef3c7" stroke="#d97706" stroke-width="1.8"/>
  <text x="435" y="48" text-anchor="middle" font-size="12.5" font-weight="700" fill="#92400e">2. Deps Change (Re-sync)</text>
  <text x="435" y="68" text-anchor="middle" font-size="11" fill="#78350f">⚡ Runs PRIOR cleanup(), then NEW setup()</text>
  <path d="M600 55 L664 55" stroke="#dc2626" stroke-width="2"/>
  <rect x="666" y="24" width="230" height="62" rx="9" fill="#fef2f2" stroke="#dc2626" stroke-width="1.8"/>
  <text x="781" y="48" text-anchor="middle" font-size="13" font-weight="700" fill="#991b1b">3. Unmount (Teardown)</text>
  <text x="781" y="68" text-anchor="middle" font-size="11" fill="#7f1d1d">Final cleanup / onBeforeUnmount</text>
  <rect x="24" y="112" width="872" height="134" rx="10" fill="#f8fafc" stroke="#cbd5e1"/>
  <text x="44" y="138" font-size="13" font-weight="700" fill="#0f766e">🔬 Why Does React 18 StrictMode Run Mount ➔ Cleanup ➔ Mount Twice in Dev?</text>
  <text x="44" y="164" font-size="12" fill="#334155">• Bug Caught: Starting <code>setInterval</code>, listeners, or <code>fetch</code> inside <code>useEffect</code> without <code>return () =&gt; cleanup()</code>.</text>
  <text x="44" y="188" font-size="12" fill="#334155">• Stress Test: StrictMode immediately exercises your cleanup function in development so leaked timers &amp; stale fetches fail loudly!</text>
  <text x="44" y="214" font-size="12" font-weight="700" fill="#1e40af">✅ Proper Async Cleanup: Pair with Ch04 <code>const ac = new AbortController(); return () =&gt; ac.abort();</code></text>
</svg>
</div>
</div>

<!--
Effect cleanup functions execute not only at component unmount, but immediately before every dependency-triggered re-run. That invariant lets frameworks safely tear down stale timers, WebSocket listeners, or in-flight fetch requests via AbortController before issuing fresh subscriptions—and explains why React 18 StrictMode deliberately invokes mount + cleanup + remount in development to surface missing cleanup logic early.
-->

---
<!-- header: '5.3 React ⇄ Vue 3 Deep Side-by-Side Comparison' -->

## 5.3 Async Data Four-State Pattern: `Loading` / `Error` / `Empty` / `Ready`

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Finite Status Enum Prevents Paradox Flags

```javascript
// ❌ Fragile: isLoading && hasError can accidentally both be true!
// ✅ Robust: Single finite state union + AbortController
const [status, setStatus] = useState('loading');
// status ∈ { 'loading', 'error', 'empty', 'ready' }
```

- **Why design all 4 UI states explicitly?**
  - Coding only the `ready` happy path leaves slow mobile users staring at blank screens and traps users without recovery on HTTP 500 timeouts.

</div>
<div class="card">

### 🖥️ Rendered 4-State UI Prototypes

<div class="ui-preview">
  <div class="ui-preview-head">Four Mutually Exclusive Async UI States</div>
  <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; font-size:12px;">
    <div style="padding:8px; border:1px solid #cbd5e1; border-radius:7px; background:#f8fafc;">
      <strong style="color:#475569;">1. Loading Skeleton</strong>
      <div style="height:10px; background:#cbd5e1; border-radius:4px; margin:5px 0;"></div>
      <div style="height:10px; width:70%; background:#e2e8f0; border-radius:4px;"></div>
    </div>
    <div style="padding:8px; border:1px solid #dc2626; border-radius:7px; background:#fef2f2;">
      <strong style="color:#991b1b;">2. Error Recovery</strong>
      <div style="color:#7f1d1d; margin:3px 0;">Request Timeout</div>
      <span style="display:inline-block; background:#dc2626; color:#fff; padding:1px 7px; border-radius:4px; font-size:11px;">↻ Retry</span>
    </div>
    <div style="padding:8px; border:1px dashed #64748b; border-radius:7px; background:#fff;">
      <strong style="color:#334155;">3. Empty Call-to-Action</strong>
      <div style="color:#64748b; margin:3px 0;">No tasks recorded yet</div>
      <span style="display:inline-block; background:#0f766e; color:#fff; padding:1px 7px; border-radius:4px; font-size:11px;">＋ Create First</span>
    </div>
    <div style="padding:8px; border:1px solid #0f766e; border-radius:7px; background:#ecfdf5;">
      <strong style="color:#065f46;">4. Ready Data</strong>
      <div style="color:#064e3b; margin-top:4px;">☑ HTTP 200 OK · Rendered 4 tasks</div>
    </div>
  </div>
</div>

</div>
</div>
</div>

<!--
Production components must explicitly model every asynchronous boundary rather than assuming instant HTTP 200 responses. Replacing independent boolean flags with a single finite status state ('loading', 'error', 'empty', 'ready') guarantees mutually exclusive transitions, visually mapped to concrete UI prototypes that always offer clear user affordances such as retry buttons and empty-state onboarding prompts.
-->

---
<!-- header: '5.3 React ⇄ Vue 3 Deep Side-by-Side Comparison' -->

## 5.3 React ⇄ Vue 3 (4A): Two Classic React Pitfalls &amp; Fixes

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 1. In-Place Array / Object Mutation (Zero Re-render)

```javascript
// ❌ Reference unchanged => Object.is(prev, next) is true!
tasks.push(newTask);
setTasks(tasks); // React assumes nothing changed & skips render!

// ✅ Fix: Always return a new reference (.spread / .toSorted)
setTasks((prev) => [newTask, ...prev]);
```

- **Audit Rule**: Avoid mutating methods like `.push()`, `.splice()`, or `.sort()` on React state; adopt `.map()`, `.filter()`, `.with()`, and `.toSorted()`.

</div>
<div class="card">

### 2. Stale Closure Across Sequential / Async Calls

```javascript
// ❌ Sequential calls or setTimeout read the frozen render snapshot:
function handleBurst() {
  setCount(count + 1); // count = 0 -> queues 1
  setCount(count + 1); // count STILL 0 -> queues 1 again!
}

// ✅ Fix: Functional updater reads latest queued state
function handleBurstFixed() {
  setCount((c) => c + 1); // 0 -> 1
  setCount((c) => c + 1); // 1 -> 2 ✅
}
```

</div>
</div>
<div class="callout">
🔍 <strong>Closure Takeaway:</strong> Every React render frame captures immutable lexical constants; whenever next state depends on previous state, pass <code>(prev) =&gt; ...</code>!
</div>
</div>

<!--
Diving deeper into React's two signature failure modes connects directly to Chapter 04 closures and object references. Mutating an array in place keeps its pointer identical so Object.is short-circuits reconciliation silently, whereas reading captured outer count variables across consecutive batched updates or timers produces Stale Closures resolved cleanly via functional updaters.
-->

---
<!-- header: '5.3 React ⇄ Vue 3 Deep Side-by-Side Comparison' -->

## 5.3 React ⇄ Vue 3 (4B): Vue 3 Pitfalls &amp; Shared Anti-Pattern

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 💚 Vue 3: Destructuring `reactive()` &amp; `structuredClone`

```javascript
const state = reactive({ q: '', sort: 'priority' });
// ❌ Plain string copy severs Proxy link; UI stops updating!
const { q } = state;
// ✅ Prefer ref(), or wrap reactive objects with toRefs(state)
const { q: qRef } = toRefs(state);

// ❌ structuredClone(tasks.value) throws DataCloneError on Proxy!
// ✅ Unwrap Proxy items with toRaw() / spread first
const snap = structuredClone(toRaw(tasks.value).map((t) => ({ ...t })));
```

</div>
<div class="card">

### 🚫 Shared Anti-Pattern: Deriving State Inside `Effect`

```javascript
// ❌ Bad: Maintaining redundant state synced via useEffect / watch!
const [doneCount, setDoneCount] = useState(0);
useEffect(() => {
  setDoneCount(tasks.filter((t) => t.done).length);
}, [tasks]); // Causes wasted double renders + stale intermediate flash!

// ✅ Fix: Derive synchronously during render (no state, no effect!)
const doneCount = useMemo(() => tasks.filter(t => t.done).length, [tasks]);
```

</div>
</div>
<div class="callout-warn">
⚠️ <strong>Golden Heuristic:</strong> If a value can be computed from existing props or state, it <strong>must not</strong> live in separate state or be synced inside <code>useEffect</code> / <code>watch</code>!
</div>
</div>

<!--
Pairing Vue 3 reactivity traps with the cross-framework "effect-derived state" anti-pattern reinforces clean state modeling. Destructuring primitives out of reactive() breaks Proxy interception unless wrapped via toRefs(), and passing reactive proxies into browser structuredClone() requires unwrapping via toRaw(). Equally critical, syncing computed totals inside useEffect or watch introduces redundant double render passes that vanish when derived values are computed directly during render.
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
<!-- _class: lead -->
<!-- header: '5.4 Modern Component Ecosystem & Styling' -->

# 5.4 Modern Component Ecosystem &amp; Styling
### Custom Hooks vs. Composables, SPA Routing, Global Stores &amp; Testing

> Rendering libraries only draw pixels; durable apps rely on logic extraction, client-side routing, scoped state stores, and automated testing.

<!--
Section 5.4 widens the scope from single-component syntax to production application architecture, illustrating custom hook vs. composable extraction, SPA History routing and static fallback deployment, Prop Drilling vs. selective global stores, an interactive blast-radius visualizer, and the frontend testing pyramid.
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

## 5.4 Worked Logic Extraction: Custom Hook (`useStorage`) vs. Composable

<div class="card-deck">
<div class="two-columns">
<div class="card">

### ⚛️ React Custom Hook (`useLocalStorage.js`)

```javascript
export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : initialValue;
    } catch { return initialValue; }
  });
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);
  return [value, setValue];
}
```

- ⚠️ **Rules of Hooks**: Call strictly at the top level of components (never inside `if` or loops—React tracks hooks by call-index order).

</div>
<div class="card">

### 💚 Vue 3 Composable (`useStorage.js`)

```javascript
import { ref, watch } from 'vue';

export function useStorage(key, initialValue) {
  let start = initialValue;
  try {
    const raw = localStorage.getItem(key);
    if (raw) start = JSON.parse(raw);
  } catch {}
  const data = ref(start);
  watch(data, (v) => localStorage.setItem(key, JSON.stringify(v)), { deep: true });
  return data;
}
```

- ✅ **Setup Semantics**: Runs once during component initialization without strict call-order constraints.

</div>
</div>
</div>

<!--
Extracting persistent storage and error handling into a Custom Hook or Composable decouples browser persistence from visual rendering. Notice how both expose a crisp one-line API to components while reflecting their host execution models: React hooks run on every render and rely on deterministic call order, whereas Vue 3 composables wire up reactive refs and watchers once inside setup().
-->

---
<!-- header: '5.4 Modern Component Ecosystem & Styling' -->

## 5.4 SPA Client-Side Routing: History API, Outlets &amp; Static 404 Trap

<div class="card-deck">
<div class="web-svg-box">
<svg viewBox="0 0 920 265" role="img" aria-label="SPA Client-Side Routing History API and 404 Fallback">
  <rect x="20" y="20" width="265" height="90" rx="10" fill="#dbeafe" stroke="#2563eb" stroke-width="1.6"/>
  <text x="152" y="46" text-anchor="middle" font-size="13" font-weight="700" fill="#1e40af">1. Click &lt;Link to="/tasks/42"&gt;</text>
  <text x="152" y="68" text-anchor="middle" font-size="11.5" fill="#334155">e.preventDefault() stops reload</text>
  <text x="152" y="88" text-anchor="middle" font-size="11.5" fill="#334155">Updates URL via <code>history.pushState()</code></text>
  <path d="M285 65 L328 65" stroke="#2563eb" stroke-width="2"/>
  <rect x="330" y="20" width="265" height="90" rx="10" fill="#ecfdf5" stroke="#0f766e" stroke-width="1.6"/>
  <text x="462" y="46" text-anchor="middle" font-size="13" font-weight="700" fill="#065f46">2. Route Guard &amp; Matcher</text>
  <text x="462" y="68" text-anchor="middle" font-size="11.5" fill="#334155">Auth check / Lazy code-split chunk</text>
  <text x="462" y="88" text-anchor="middle" font-size="11.5" fill="#334155">Extracts param <code>id = "42"</code></text>
  <path d="M595 65 L638 65" stroke="#0f766e" stroke-width="2"/>
  <rect x="640" y="20" width="260" height="90" rx="10" fill="#faf5ff" stroke="#7c3aed" stroke-width="1.6"/>
  <text x="770" y="46" text-anchor="middle" font-size="13" font-weight="700" fill="#6d28d9">3. Nested &lt;Outlet /&gt; / &lt;RouterView /&gt;</text>
  <text x="770" y="68" text-anchor="middle" font-size="11.5" fill="#334155">Outer Navbar &amp; Sidebar stay mounted</text>
  <text x="770" y="88" text-anchor="middle" font-size="11.5" fill="#334155">Swaps only center Detail view</text>
  <rect x="20" y="136" width="880" height="110" rx="10" fill="#fef2f2" stroke="#dc2626" stroke-width="1.6"/>
  <text x="40" y="164" font-size="13.5" font-weight="700" fill="#991b1b">🚨 Production Trap: Why Does Refreshing /tasks/42 Trigger a 404 Not Found Error?</text>
  <text x="40" y="190" font-size="12" fill="#7f1d1d">• On F5 refresh, the browser asks the static host for file <code>/tasks/42</code>, but the host only contains <code>index.html</code>!</text>
  <text x="40" y="214" font-size="12" font-weight="700" fill="#065f46">• ✅ Solution: Configure SPA fallback rewrite (<code>try_files $uri /index.html</code> on Nginx/Vercel/Netlify) or Hash routing (<code>/#/tasks/42</code>).</text>
</svg>
</div>
</div>

<!--
Client-side routers intercept link clicks to mutate browser URLs via History.pushState and swap nested <Outlet> views without tearing down shared navigation shells. However, directly reloading a deep path sends a real HTTP request to the web server—causing 404 errors on static hosts unless rewrite fallback rules redirect unknown paths back to index.html.
-->

---
<!-- header: '5.4 Modern Component Ecosystem & Styling' -->

## 5.4 Prop Drilling (4 Layers) vs. Selective Store Subscription

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 😫 Prop Drilling: Middle Layers Forced to Relay

<div class="web-svg-box">
<svg viewBox="0 0 460 220" role="img" aria-label="Prop Drilling 4 Layers">
  <rect x="135" y="12" width="190" height="34" rx="8" fill="#dbeafe" stroke="#2563eb"/>
  <text x="230" y="34" text-anchor="middle" font-size="12" font-weight="700" fill="#1e40af">App (user, theme)</text>
  <path d="M230 46 L230 66" stroke="#dc2626" stroke-width="2" stroke-dasharray="4 3"/>
  <rect x="105" y="66" width="250" height="32" rx="7" fill="#fef2f2" stroke="#dc2626"/>
  <text x="230" y="86" text-anchor="middle" font-size="11.5" fill="#991b1b">LayoutShell (never uses user/theme)</text>
  <path d="M230 98 L230 118" stroke="#dc2626" stroke-width="2" stroke-dasharray="4 3"/>
  <rect x="105" y="118" width="250" height="32" rx="7" fill="#fef2f2" stroke="#dc2626"/>
  <text x="230" y="138" text-anchor="middle" font-size="11.5" fill="#991b1b">SidebarNav (pure pass-through clutter)</text>
  <path d="M230 150 L230 170" stroke="#dc2626" stroke-width="2" stroke-dasharray="4 3"/>
  <rect x="125" y="170" width="210" height="36" rx="8" fill="#ecfdf5" stroke="#0f766e"/>
  <text x="230" y="193" text-anchor="middle" font-size="12" font-weight="700" fill="#065f46">UserAvatarBadge (actual consumer)</text>
</svg>
</div>

</div>
<div class="card">

### ⚡ Zustand / Pinia Selectors: Direct Subscriptions

<div class="web-svg-box">
<svg viewBox="0 0 460 220" role="img" aria-label="Zustand and Pinia Store Direct Subscription">
  <rect x="14" y="16" width="152" height="106" rx="10" fill="#fef3c7" stroke="#d97706" stroke-width="1.8"/>
  <text x="90" y="42" text-anchor="middle" font-size="12.5" font-weight="700" fill="#92400e">External Store</text>
  <text x="90" y="66" text-anchor="middle" font-size="11" fill="#78350f">• filter: 'todo'</text>
  <text x="90" y="86" text-anchor="middle" font-size="11" fill="#78350f">• user: 'Nick'</text>
  <text x="90" y="106" text-anchor="middle" font-size="11" fill="#78350f">• setFilter()</text>
  <rect x="220" y="18" width="224" height="36" rx="7" fill="#f1f5f9" stroke="#94a3b8"/>
  <text x="332" y="40" text-anchor="middle" font-size="11.5" fill="#64748b">Layout / Sidebar (0 props · Idle)</text>
  <rect x="220" y="76" width="224" height="44" rx="8" fill="#ecfdf5" stroke="#0f766e" stroke-width="1.6"/>
  <text x="332" y="96" text-anchor="middle" font-size="11.5" font-weight="700" fill="#065f46">TaskFilterBar (select s.filter)</text>
  <text x="332" y="112" text-anchor="middle" font-size="10.5" fill="#064e3b">Re-renders only on filter changes</text>
  <rect x="220" y="142" width="224" height="44" rx="8" fill="#dbeafe" stroke="#2563eb" stroke-width="1.6"/>
  <text x="332" y="162" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1e40af">UserAvatarBadge (select s.user)</text>
  <text x="332" y="178" text-anchor="middle" font-size="10.5" fill="#1e3a8a">Re-renders only on user changes</text>
  <path d="M166 64 L220 96 M166 84 L220 162" stroke="#d97706" stroke-width="2"/>
</svg>
</div>

</div>
</div>
</div>

<!--
Comparing Prop Drilling with external Selector Stores clarifies when global state earns its complexity. Threading shared state through intermediate LayoutShell or Sidebar containers pollutes component interfaces and couples unrelated views. Dedicated lightweight stores like Zustand and Pinia let deep leaf nodes subscribe strictly to needed slices without bothering ancestor layers.
-->

---
<!-- header: '5.4 Modern Component Ecosystem & Styling' -->

## 5.4 Interactive Lab: State Placement &amp; Re-Render Blast Radius Visualizer

<div class="card-deck">
<div class="web-lab-stage" id="ch05-state-lab">
<div class="web-lab-toolbar">
  <button type="button" class="web-lab-btn is-active" data-statemode="lift">🌳 Lifted to App (Prop Drilling)</button>
  <button type="button" class="web-lab-btn" data-statemode="colocate">📦 Colocated + Selector Store</button>
  <button type="button" class="web-lab-btn" id="state-fire-draft">⌨️ Type in Modal Draft (1 key)</button>
  <button type="button" class="web-lab-btn" id="state-fire-filter">🔍 Change Filter</button>
</div>
<div class="web-lab-grid-55">
  <div class="web-lab-panel">
    <h4>Component Tree Re-Render Heatmap</h4>
    <div id="state-tree-view" style="display:grid; gap:6px; font-size:12.5px;"></div>
  </div>
  <div class="web-lab-panel">
    <h4>Blast Radius Assessment</h4>
    <div class="web-lab-console" id="state-console" style="min-height: 155px;"></div>
  </div>
</div>
</div>
</div>

<!--
Students can toggle between lifting every field—including modal drafts—up into App vs. colocating transient drafts inside TaskDialog alongside selector-based stores for shared filters. Triggering simulated keystrokes or filter switches immediately contrasts a 5/5 full-tree blast radius against surgical 1/5 or 2/5 updates.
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
<!-- header: '5.4 Modern Component Ecosystem & Styling' -->

## 5.4 Component Testing Pyramid &amp; Headless UI Rendered Preview

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 🛡️ Three-Tier Frontend Testing Strategy

| Pyramid Layer | Tooling | Verification Scope &amp; Principle |
| :--- | :--- | :--- |
| **1. Unit Tests** | **Vitest** | Pure derived helpers (`filterTasks`, `stats`), Hooks &amp; Composables edge cases |
| **2. Component** | **Testing Library** | Query via `getByRole('button')` + `userEvent` clicks—**never test private internals** |
| **3. End-to-End** | **Playwright** | Real Chromium flows, `375px` mobile layout checks, and `Esc` dialog closure |

</div>
<div class="card">

### 🖥️ Headless + Tailwind Styled Output (`shadcn` Pattern)

<div class="ui-preview">
  <div class="ui-preview-head">Accessible Dropdown + Focus Ring (Reka/Radix)</div>
  <div style="display:grid; gap:10px; font-size:13px;">
    <div style="display:flex; gap:8px; align-items:center;">
      <span style="background:#0f172a; color:#fff; padding:6px 12px; border-radius:6px; font-weight:700; font-size:12px;">＋ New Task</span>
      <span style="border:1.5px solid #2563eb; background:#eff6ff; color:#1e40af; padding:5px 11px; border-radius:6px; font-weight:700; font-size:12px; box-shadow:0 0 0 3px rgba(37,99,235,0.2);">Filter: All ▾ (Focused)</span>
    </div>
    <div style="border:1px solid #cbd5e1; border-radius:8px; background:#fff; padding:6px; box-shadow:0 8px 18px rgba(15,23,42,0.1); font-size:12px;">
      <div style="padding:5px 8px; border-radius:4px; background:#f1f5f9; font-weight:700;">✓ All Tasks (aria-selected="true")</div>
      <div style="padding:5px 8px;">○ Pending Only (↑ / ↓ Arrow Nav)</div>
      <div style="padding:5px 8px;">○ Completed Only (Esc returns focus)</div>
    </div>
  </div>
</div>

</div>
</div>
</div>

<!--
Combining accessible UI composition with layered automated testing ensures framework components remain maintainable under refactoring. Testing Library discourages inspecting internal hook state or private methods, focusing instead on visible ARIA roles and user actions—so tests survive intact even when porting from React to Vue 3—while Playwright validates genuine cross-viewport ergonomics in Chromium.
-->

---
<!-- _class: lead -->
<!-- header: '5.5 AI-Era Cross-Framework Engineering' -->

# 5.5 AI-Era Cross-Framework Engineering
### Spec-Driven Porting Workflow, Worked Contract &amp; Human Review Checklists

> When AI generates component syntax in seconds, human engineers create value by writing airtight specs and catching subtle defects.

<!--
Section 5.5 translates cross-framework literacy into practical AI-era engineering workflows: walking step by step from a language-neutral component contract to an audited React/Vue port, then splitting verification into state/effect invariants and security/accessibility/mobile checks.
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

## 5.5 Worked Walkthrough: Porting `CategoryProgressCard` from Spec

<div class="card-deck">
<div class="two-columns-64">
<div class="card">

### Step 1: Neutral Component Spec (`spec.md`)

- **Props**: `label: string`, `done: number`, `total: number`
- **Derived**: `rate = total > 0 ? Math.round((done/total)*100) : 0` (guard `0/0`!)
- **Events**: `onSelect(label)` / `@select(label)`
- **A11y &amp; RWD**: Native `<button type="button">`, `min-height: 44px`

### Step 2: 1-to-1 Dual Framework Implementation

```jsx
// ⚛️ React Output (Props + Inline Derived + Button)
const rate = total > 0 ? Math.round((done / total) * 100) : 0;
return <button type="button" onClick={() => onSelect(label)}>{label}: {rate}%</button>;
```

```html
<!-- 💚 Vue 3 Port (Props + computed + defineEmits) -->
<script setup>
const rate = computed(() => props.total > 0 ? Math.round((props.done / props.total) * 100) : 0);
</script>
<template><button type="button" @click="emit('select', label)">{{ label }}: {{ rate }}%</button></template>
```

</div>
<div class="card">

### 🖥️ Identical Dual-Framework Output

<div class="ui-preview">
  <div class="ui-preview-head">Exercise 05 Goal · Spec Parity Output</div>
  <div style="display:grid; gap:8px; font-size:12.5px;">
    <div style="padding:9px 11px; border:1.5px solid #0f766e; border-radius:8px; background:#ecfdf5;">
      <div style="display:flex; justify-content:space-between; font-weight:700; color:#065f46; margin-bottom:5px;">
        <span>⚛️ Core JS Tasks</span><span>3 / 4 (75%)</span>
      </div>
      <div style="height:7px; background:#a7f3d0; border-radius:999px; overflow:hidden;">
        <div style="width:75%; height:100%; background:#0f766e;"></div>
      </div>
    </div>
    <div style="padding:9px 11px; border:1.5px solid #64748b; border-radius:8px; background:#f8fafc;">
      <div style="display:flex; justify-content:space-between; font-weight:700; color:#334155; margin-bottom:5px;">
        <span>📭 Empty Category (total=0)</span><span>0 / 0 (0%)</span>
      </div>
      <div style="height:7px; background:#e2e8f0; border-radius:999px;"></div>
    </div>
  </div>
</div>

</div>
</div>
</div>

<!--
This worked porting example makes Exercise 05 immediately concrete. Defining explicit input contracts, zero-denominator edge guards, upward selection events, and button accessibility rules before prompting an AI coding agent keeps React and Vue implementations strictly aligned visually and behaviorally.
-->

---
<!-- header: '5.5 AI-Era Cross-Framework Engineering' -->

## 5.5 Human Verification Checklist (1): State, Immutability &amp; Effects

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
<!-- header: '5.5 AI-Era Cross-Framework Engineering' -->

## 5.5 Human Verification Checklist (2): Security, A11y &amp; `375px` Mobile Audit

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 3. Security XSS &amp; Native Semantics Audit

| Review Check | ❌ Common AI Shortcut | ✅ Required Standard |
| :--- | :--- | :--- |
| **HTML Injection** | `<div v-html="bio" />` / `dangerouslySetInnerHTML` | **Reject** (use safe text interpolation or `DOMPurify`) |
| **Native Controls** | `<div class="btn" onClick={save}>Save</div>` | Enforce `<button type="button">` for keyboard Tab/Enter |
| **Modal Focus Trap** | Custom overlay `<div>` missing focus containment | Enforce native `<dialog>.showModal()` with `Esc` close |

</div>
<div class="card">

### 4. Mobile `375px` RWD &amp; Boundary Verification

<div class="ui-preview">
  <div class="ui-preview-head">DevTools 375px Mobile Checklist</div>
  <div style="font-size:12.5px; display:grid; gap:6px; color:#334155;">
    <div>✅ <strong>Dynamic Viewport</strong>: Shell uses <code>min-height: 100dvh</code> (never clipped by URL bars).</div>
    <div>✅ <strong>Touch Targets</strong>: Buttons &amp; filter pills measure <code>≥ 44px</code> high.</div>
    <div>✅ <strong>No iOS Zoom</strong>: All <code>&lt;input&gt;</code> text measures <code>≥ 16px</code>.</div>
    <div>✅ <strong>Zero Overflow</strong>: Long URLs wrap cleanly via <code>overflow-wrap: anywhere</code>.</div>
  </div>
</div>

</div>
</div>
</div>

<!--
Automated code generation frequently compromises accessibility and security—substituting clickable divs for native buttons, inserting unsafe HTML sinks, or overlooking mobile viewport behavior. This second verification checklist translates those blind spots into concrete pass/fail inspection items at 375px viewport width.
-->

---
<!-- _class: lead -->
<!-- header: '5.6 Concept Checks, Mini Lab & Lab 05 Dual Demo' -->

# 5.6 Concept Checks, Mini Lab &amp; Lab 05 Dual Demo
### CCQ 1–4, Mini Proxy Challenge &amp; Study Sprint Dual UI Preview

> Consolidate architectural selection, update engine internals, and unidirectional component audits through four CCQs and live dual-framework demos.

<!--
Section 5.6 closes Chapter 05 with four concept check questions spanning architecture trade-offs, framework pitfalls, key reconciliation, and derived-state anti-patterns, followed by the hands-on Mini Proxy pair lab, Study Sprint live browser mockup, and comprehensive solutions.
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

## Concept Check Question (CCQ 3)

<div class="ccq-columns">
<div class="ccq-text">

A React or Vue 3 todo list allows **prepending new tasks to the top**, and each row component holds an uncontrolled `<input>` note field. However, the developer mistakenly wrote `key={index}` instead of `key={task.id}`. What happens right after prepending a new task?

- **A.** The framework throws a compile-time syntax error and refuses to mount any list items.
- **B.** Row 1 shows the new task's title, yet the handwritten note typed into the old Row 1 stays stuck on the new first row!
- **C.** Every checkbox resets to false and all typed note fields across the list are wiped clean.
- **D.** Only React suffers note misattribution, while Vue 3's `Proxy` automatically preserves row identity without keys.

</div>
<div class="ccq-logo">
<div class="ccq-badge-card">
<div class="ccq-badge-icon">💡</div>
<strong>CCQ 3</strong><br>
Multiple Choice<br>
VDOM Key Identity<br>
<a href="https://nlhsueh.github.io/nickedupocket/?course=web&unit=05" target="_blank">Submit Answer</a>
</div>
</div>
</div>

<!--
This question checks whether students understand key-based list reconciliation across both React and Vue 3. Because prepending shifts the former index 0 item to index 1 while leaving key=0 intact in the new list, the reconciler reuses the existing index 0 DOM node and its inner uncontrolled <input> text for the newly inserted task—making option B correct.
-->

---
<!-- header: '5.6 Concept Checks, Mini Lab & Lab 05 Dual Demo' -->

## Concept Check Question (CCQ 4)

<div class="ccq-columns">
<div class="ccq-text">

While auditing AI-generated React code, you spot `const [done, setDone] = useState(0)` paired with `useEffect(() => setDone(tasks.filter(t => t.done).length), [tasks])`. Which code-review critique is most accurate?

- **A.** This is optimal idiomatic practice because `useEffect` memoizes derived calculations cleanly.
- **B.** Redundant derived state anti-pattern: delete both `done` state and `useEffect`, and compute directly during render or via `useMemo`.
- **C.** Change `[tasks]` to an empty dependency array `[]` so the count runs once at mount for peak speed.
- **D.** Missing `return () => clearTimeout()` causes an immediate memory leak across browser tabs.

</div>
<div class="ccq-logo">
<div class="ccq-badge-card">
<div class="ccq-badge-icon">💡</div>
<strong>CCQ 4</strong><br>
Multiple Choice<br>
Derived State Audit<br>
<a href="https://nlhsueh.github.io/nickedupocket/?course=web&unit=05" target="_blank">Submit Answer</a>
</div>
</div>
</div>

<!--
This review scenario tests students' ability to detect a classic AI-generated anti-pattern: mirroring computable values in redundant state updated via useEffect. Doing so forces an extra render pass on every tasks update and violates Single Source of Truth, making option B the precise engineering fix.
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

## Lab 05 Live UI Output Preview: Identical `demo-react` ⇄ `demo-vue`

<div class="card-deck">
<div class="mini-browser">
  <div class="mini-browser-bar">
    <span class="mini-dot mini-dot-r"></span><span class="mini-dot mini-dot-y"></span><span class="mini-dot mini-dot-g"></span>
    <span style="margin-left:8px; font-size:12px; color:#475569;">Study Sprint Task Tracker · 1-to-1 Identical UI in React 18 &amp; Vue 3</span>
  </div>
  <div style="padding:14px 18px; background:#f8fafc; display:grid; gap:10px; font-size:13px;">
    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
      <div><strong style="font-size:15px; color:#0f766e;">📚 Study Sprint (Ch05 Dual Demo)</strong> <span style="background:#dbeafe; color:#1e40af; padding:2px 8px; border-radius:999px; font-size:11.5px; font-weight:700;">⇄ Switch Vue 3 / React</span></div>
      <div style="display:flex; gap:6px;"><span style="background:#fff; border:1px solid #cbd5e1; padding:3px 9px; border-radius:6px; font-size:12px;">↩ Undo Snapshot</span><span style="background:#0f766e; color:#fff; padding:3px 10px; border-radius:6px; font-size:12px; font-weight:700;">＋ New Task</span></div>
    </div>
    <div style="display:grid; grid-template-columns:2fr 1fr; gap:10px;">
      <div style="background:#fff; border:1px solid #cbd5e1; border-radius:8px; padding:10px; display:grid; gap:6px;">
        <div style="display:flex; gap:6px;"><span style="flex:1; border:1px solid #cbd5e1; border-radius:6px; padding:4px 8px; color:#64748b; font-size:12px;">🔍 Search tasks... (synced w/ URLSearchParams)</span><span style="background:#0f766e; color:#fff; border-radius:6px; padding:4px 10px; font-size:12px;">Todo</span></div>
        <div style="padding:6px 8px; border:1px solid #cbd5e1; border-radius:6px; display:flex; justify-content:space-between;"><span>☑ Understand ES6 Proxy Track / Trigger</span><span style="color:#0f766e; font-size:12px;">P1 · Core</span></div>
        <div style="padding:6px 8px; border:1.5px solid #0f766e; border-radius:6px; display:flex; justify-content:space-between; background:#ecfdf5;"><span>☐ Complete Exercise 05 AI Port Audit</span><span style="color:#b45309; font-size:12px; font-weight:700;">P0 · Lab</span></div>
      </div>
      <div style="background:#fff; border:1px solid #cbd5e1; border-radius:8px; padding:10px;">
        <div style="font-weight:700; color:#334155; margin-bottom:4px;">Completion Rate (<code>--progress</code>)</div>
        <div style="font-size:18px; font-weight:800; color:#0f766e;">50% (1 / 2)</div>
        <div style="height:8px; background:#e2e8f0; border-radius:999px; overflow:hidden; margin:6px 0;"><div style="width:50%; height:100%; background:#0f766e;"></div></div>
        <div style="font-size:11.5px; color:#64748b;">Includes fetch timeout fallback &amp; auto-escaped text XSS defense.</div>
      </div>
    </div>
  </div>
</div>
</div>

<!--
Before opening the live zero-build React and Vue 3 demos, this mini-browser preview establishes the exact behavioral and visual contract both builds must honor: instant header switcher, URL-synchronized search and filters, structuredClone undo snapshots, CSS progress meter updates, and strict HTML escaping.
-->

---
<!-- header: '5.6 Concept Checks, Mini Lab & Lab 05 Dual Demo' -->

## Reference Answers (1): CCQ 1–4 Detailed Explanations

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Architecture &amp; Reactivity Pitfalls (CCQ 1–2)

- **CCQ 1 Answer: B (Islands Architecture)**
  - With 95% static text and only two interactive islands, Islands ships zero JS by default for fast LCP, clean SEO, and minimal main-thread load.
- **CCQ 2 Answer: C**
  - React requires immutable new references (`[...prev, item]`) to trigger renders; Vue 3 requires `toRefs()` when destructuring `reactive()` objects.

</div>
<div class="card">

### VDOM Key Identity &amp; Derived State (CCQ 3–4)

- **CCQ 3 Answer: B (Uncontrolled Input Sticks to Row 1)**
  - `key={index}` lets the reconciler reuse the former index 0 `<input>` DOM node for the prepended task; always bind unique stable `task.id` keys.
- **CCQ 4 Answer: B (Remove Redundant State &amp; Effect)**
  - Because `done` derives strictly from `tasks`, syncing it in `useEffect` triggers extra double renders; compute inline or via `useMemo`.

</div>
</div>
</div>

<!--
This slide consolidates solutions for all four Concept Check Questions covering architectural trade-offs (CCQ 1), cross-framework reactivity semantics (CCQ 2), list key reconciliation (CCQ 3), and eliminating redundant effect-synced derived state (CCQ 4).
-->

---
<!-- header: '5.6 Concept Checks, Mini Lab & Lab 05 Dual Demo' -->

## Reference Answers (2): Pair Lab Solutions &amp; Ch05 Takeaways

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 🔬 Mini Proxy &amp; Component Split Answers

1. **Q1: Does `state.label = 'Ch05'` re-run the effect?**
   - **No.** Because the `effect` callback only read `done` and `total`, `'label'` has zero registered subscribers inside `bucket`.
2. **Q2: What happens on `state.done = 2`?**
   - **`Proxy.set`** looks up subscribers for `'done'` and logs `Progress: 50%`.
3. **Component State Placement**:
   - Shared `tasks`/`filters` ➔ **`App`**; form drafts ➔ **`TaskDialog`**.

</div>
<div class="card">

### 🧭 Ch05 Takeaways (Next Stop: Ch06 APIs)

- **Architecture Before Tools**: Pick MPA, SPA, Hybrid, or Islands by LCP, SEO, INP, and ops budget.
- **Master the Engines**: Understanding VDOM diffing and Proxy/Signals graphs demystifies React, Vue, Angular, and Svelte together.
- **Unidirectional Discipline**: Minimize canonical state, derive everything else, isolate side effects, and keep native HTML semantics.
- **AI-Era Governance**: Enforce spec-driven contracts and human checks for immutability, cleanup, XSS, and mobile ergonomics—next chapter crosses the network to **Ch06 Web APIs &amp; CORS**!

</div>
</div>
</div>

<!--
This closing slide summarizes the Mini Proxy pair lab answers alongside four core architectural principles from Chapter 05, preparing students for Chapter 06 where client components integrate across the network with RESTful Web APIs, OpenAPI contracts, CORS security boundaries, HTTP caching, and real-time SSE/WebSocket streams.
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

    initCh05Labs(isEn);
  }

  function initCh05Labs(isEn) {
    var archRoot = document.getElementById('ch05-arch-lab');
    if (archRoot && !archRoot.dataset.labInit) {
      archRoot.dataset.labInit = 'true';
      var archData = {
        mpa: {
          bars: [
            { l: isEn ? 'Server DB + HTML Render (180ms)' : '伺服器組裝完整 HTML (180ms)', w: 28, c: '#0f766e' },
            { l: isEn ? 'First Paint / LCP Immediately Ready!' : '瀏覽器立即繪製首屏 (LCP ~240ms)', w: 18, c: '#10b981' },
            { l: isEn ? 'Route Click -> Full Page Reload Flash' : '⚠️ 每次點擊連結：整頁拋棄並重載 HTML/CSS', w: 54, c: '#dc2626' }
          ],
          badges: [
            { t: 'LCP: ~0.3s (Fast)', cls: '' },
            { t: 'SEO: A+', cls: '' },
            { t: 'Client JS: ~5 KB', cls: '' },
            { t: isEn ? 'Soft Nav: ❌ Full Reload' : '換頁體感：❌ 整頁閃爍', cls: 'is-danger' }
          ],
          log: isEn
            ? '// MPA / Classic SSR (Django / Rails)\n[000ms] GET /tasks -> Server renders full <html>\n[240ms] Browser paints content immediately (Zero big JS)\n[Click] GET /tasks/42 -> Discards JS runtime & reloads all assets'
            : '// MPA / 傳統 SSR (Django / Rails / PHP)\n[000ms] GET /tasks -> 伺服器查詢資料庫並吐出完整 HTML\n[240ms] 瀏覽器直接繪製（免等龐大框架 JS！）\n[換頁點擊] 重送整頁請求 -> 重刷頁面狀態與 CSS',
          advice: isEn
            ? '📌 Best for classic CRUD systems and simple forms; weak for app-like transitions.'
            : '📌 適合傳統後台與 CRUD 表單，但難以做出不中斷音訊或草稿的單頁互動體驗。'
        },
        spa: {
          bars: [
            { l: isEn ? 'Empty <div id="root"></div> HTML (50ms)' : '下載空殼 HTML (50ms)', w: 10, c: '#64748b' },
            { l: isEn ? 'Download & Parse 280KB JS Bundle (900ms)' : '⚠️ 白屏：下載並解析 280KB 框架 JS (900ms)', w: 46, c: '#dc2626' },
            { l: isEn ? 'Fetch JSON API (350ms)' : '等待 API JSON 回傳 (350ms)', w: 24, c: '#ea580c' },
            { l: isEn ? 'Hydrated SPA: Instant 0ms Soft Nav!' : '後續站內換頁：History API 零閃爍', w: 20, c: '#2563eb' }
          ],
          badges: [
            { t: 'LCP: ~1.5s (Slower)', cls: 'is-danger' },
            { t: 'SEO: Weak (CSR)', cls: 'is-warn' },
            { t: 'Client JS: ~280 KB', cls: 'is-warn' },
            { t: isEn ? 'Ops Cost: Static CDN' : '託管成本：極低 (靜態 CDN)', cls: '' }
          ],
          log: isEn
            ? '// SPA / CSR (Vite + React / Vue 3)\n[050ms] Empty HTML arrives (Blank White Screen)\n[950ms] Browser finishes parsing React/Vue + App JS\n[1300ms] fetch("/api/tasks") resolves -> First real paint!\n[Click] history.pushState() -> 12ms client transition!'
            : '// SPA / CSR (Vite + React / Vue 3)\n[050ms] 收到空白 HTML 殼（畫面仍全白）\n[950ms] 手機 CPU 解析完畢 280KB JS Bundle\n[1300ms] API 資料抵達 -> 首屏終於繪製出來\n[換頁點擊] 零整頁重整，12ms 絲滑切換子畫面！',
          advice: isEn
            ? '📌 Ideal for auth-gated dashboards, Canvas/IDE apps hosted cheaply on static CDNs.'
            : '📌 登入後儀表板、內部後台與重度互動工具首選；完全無需擔心爬蟲 SEO 且可免費託管靜態 CDN。'
        },
        hybrid: {
          bars: [
            { l: isEn ? 'Server SSR Streams Full HTML (160ms)' : 'Server SSR 直出首屏 HTML (160ms)', w: 24, c: '#0f766e' },
            { l: isEn ? 'Fast LCP Paint! (220ms)' : '⚡ 首屏迅速繪製完成 (220ms)', w: 16, c: '#10b981' },
            { l: isEn ? 'Uncanny Valley: Full-Page Hydration JS' : '⚠️ 水合空窗：載入整頁 JS 綁事件', w: 36, c: '#d97706' },
            { l: isEn ? 'Full SPA Interactivity Ready' : '完成水合 ➔ 接手 SPA 流暢換頁', w: 24, c: '#2563eb' }
          ],
          badges: [
            { t: 'LCP: ~0.25s (Very Fast)', cls: '' },
            { t: 'SEO: A+', cls: '' },
            { t: 'TTI Delay: Hydration', cls: 'is-warn' },
            { t: isEn ? 'Runtime: Node / Edge' : '主機：需 Node / Edge', cls: 'is-warn' }
          ],
          log: isEn
            ? '// Hybrid Meta-Framework (Next.js / Nuxt)\n[160ms] Server delivers hydrated HTML (SEO & LCP optimal)\n[220ms] User sees buttons (Uncanny Valley while JS downloads)\n[680ms] Hydration attaches event listeners -> Full SPA routing'
            : '// Hybrid 全端元框架 (Next.js / Nuxt)\n[160ms] 伺服器事先算好完整 HTML 直出（SEO 滿分）\n[220ms] 使用者已經看到畫面，但水合完成前點擊可能無反應\n[680ms] 水合結束 ➔ 兼得快速首屏與 SPA 體驗',
          advice: isEn
            ? '📌 Standard choice for e-commerce and public SaaS; leverage RSC to trim client JS.'
            : '📌 電商與公開 SaaS 首選架構；實務搭配 React Server Components (RSC) 可大幅縮短水合空窗。'
        },
        islands: {
          bars: [
            { l: isEn ? 'Static Ocean HTML from Edge CDN (45ms)' : '邊緣 CDN 秒吐純靜態 HTML 海洋 (45ms)', w: 22, c: '#0f766e' },
            { l: isEn ? 'Instant Paint: 90% Content = 0 KB JS!' : '⚡ 90% 文章瞬間繪製 · 0 KB JS!', w: 42, c: '#10b981' },
            { l: isEn ? 'Lazy Hydrate 2 Islands (32KB)' : '🏝️ 僅局部水合 2 座互動孤島 (32KB)', w: 36, c: '#2563eb' }
          ],
          badges: [
            { t: 'LCP: ~0.12s (Fastest)', cls: '' },
            { t: 'SEO: A+', cls: '' },
            { t: 'Client JS: ~32 KB', cls: '' },
            { t: 'INP: A+ (Light Thread)', cls: '' }
          ],
          log: isEn
            ? '// Islands Architecture (Astro)\n[045ms] CDN returns pure static HTML (zero JS overhead)\n[110ms] Instant LCP; static paragraphs ship 0 bytes JS\n[visible] Search bar & Quiz islands hydrate independently!'
            : '// Islands 群島架構 (Astro)\n[045ms] CDN 瞬間傳回純靜態頁面（無需執行巨型框架）\n[110ms] 首屏極速亮起；靜態講義段落完全不送 JS\n[可視時] 搜尋框與測驗題孤島各自獨立完成水合！',
          advice: isEn
            ? '📌 Optimal for documentation portals, blogs, news, and course websites.'
            : '📌 課程門戶、技術文件、媒體與部落格的最高性價比選型！'
        }
      };

      var wfEl = document.getElementById('arch-waterfall');
      var metEl = document.getElementById('arch-metrics');
      var conEl = document.getElementById('arch-console');
      var advEl = document.getElementById('arch-advice');

      function renderArch(mode) {
        var d = archData[mode] || archData.mpa;
        wfEl.replaceChildren();
        d.bars.forEach(function(b) {
          var row = document.createElement('div');
          row.style.cssText = 'display:grid; gap:3px; margin-bottom:7px;';
          var lbl = document.createElement('div');
          lbl.style.cssText = 'font-size:12px; font-weight:700; color:#1e293b;';
          lbl.textContent = b.l;
          var track = document.createElement('div');
          track.style.cssText = 'height:12px; background:#e2e8f0; border-radius:999px; overflow:hidden;';
          var fill = document.createElement('div');
          fill.style.cssText = 'height:100%; width:' + b.w + '%; background:' + b.c + '; border-radius:999px; transition:width 0.3s;';
          track.appendChild(fill);
          row.append(lbl, track);
          wfEl.appendChild(row);
        });
        metEl.replaceChildren();
        d.badges.forEach(function(bg) {
          var sp = document.createElement('span');
          sp.className = 'web-lab-badge' + (bg.cls ? ' ' + bg.cls : '');
          sp.textContent = bg.t;
          metEl.appendChild(sp);
        });
        conEl.textContent = d.log;
        advEl.textContent = d.advice;
      }

      archRoot.querySelectorAll('[data-arch]').forEach(function(btn) {
        btn.addEventListener('click', function() {
          archRoot.querySelectorAll('[data-arch]').forEach(function(b) { b.classList.remove('is-active'); });
          btn.classList.add('is-active');
          renderArch(btn.dataset.arch);
        });
      });
      renderArch('mpa');
    }

    var keyRoot = document.getElementById('ch05-key-lab');
    if (keyRoot && !keyRoot.dataset.labInit) {
      keyRoot.dataset.labInit = 'true';
      var keyMode = 'index';
      var prependedCount = 0;
      var tasksList = [
        { id: 't-1', title: isEn ? 'Write Ch05 Quiz' : '出 Ch05 隨堂測驗' },
        { id: 't-2', title: isEn ? 'Verify 375px RWD' : '實測 375px 手機版面' }
      ];
      var domInputPool = {
        'index:0': isEn ? 'Check edge cases!' : '記得檢查邊界案例！',
        't-1': isEn ? 'Check edge cases!' : '記得檢查邊界案例！'
      };
      var kRows = document.getElementById('keylab-rows');
      var kCon = document.getElementById('keylab-console');
      var kTip = document.getElementById('keylab-tip');

      function renderKeyLab(lastAction) {
        kRows.replaceChildren();
        tasksList.forEach(function(task, idx) {
          var reconcileKey = keyMode === 'index' ? ('index:' + idx) : task.id;
          var noteVal = domInputPool[reconcileKey] || '';
          var isCorrupt = keyMode === 'index' && prependedCount > 0 && idx === 0 && noteVal;
          var row = document.createElement('div');
          row.style.cssText = 'display:flex; justify-content:space-between; align-items:center; gap:8px; padding:7px 10px; border-radius:7px; font-size:12.5px; border:1.5px solid ' + (isCorrupt ? '#dc2626' : '#0f766e') + '; background:' + (isCorrupt ? '#fef2f2' : '#fff') + ';';
          var left = document.createElement('div');
          left.innerHTML = '<strong>key=' + (keyMode === 'index' ? idx : task.id) + '</strong> · ' + task.title;
          var inp = document.createElement('input');
          inp.type = 'text';
          inp.readOnly = true;
          inp.value = noteVal;
          inp.placeholder = isEn ? '(Empty note)' : '(無備註)';
          inp.style.cssText = 'width:165px; font-size:12px; padding:3px 7px; border-radius:5px; border:1px solid ' + (isCorrupt ? '#dc2626' : '#cbd5e1') + '; background:#f8fafc;';
          row.append(left, inp);
          kRows.appendChild(row);
        });
        kCon.textContent = lastAction;
        if (keyMode === 'index' && prependedCount > 0) {
          kTip.innerHTML = '<span style="color:#dc2626; font-weight:700;">' + (isEn ? '❌ BUG: Note stuck on index 0 (Urgent task) instead of moving with t-1!' : '❌ 抓到 Bug：index=0 的備註框被強行復用給了 Urgent 新任務！') + '</span>';
        } else if (keyMode === 'id' && prependedCount > 0) {
          kTip.innerHTML = '<span style="color:#0f766e; font-weight:700;">' + (isEn ? '✅ SAFE: key="t-1" moved DOM input node cleanly downward with Write Ch05 Quiz!' : '✅ 正確：追蹤到 key="t-1"，整個 input DOM 連同手寫備註安全下移！') + '</span>';
        } else {
          kTip.textContent = isEn ? 'Step 1: Notice t-1 has a note at index 0. Click Prepend Task!' : '觀察：目前「出 Ch05 隨堂測驗」附有手寫備註；請按上方「插入 Urgent 任務」。';
        }
      }

      keyRoot.querySelectorAll('[data-keymode]').forEach(function(b) {
        b.addEventListener('click', function() {
          keyRoot.querySelectorAll('[data-keymode]').forEach(function(x) { x.classList.remove('is-active'); });
          b.classList.add('is-active');
          keyMode = b.dataset.keymode;
          renderKeyLab('// Switched reconciliation strategy -> key={' + (keyMode === 'index' ? 'index' : 'task.id') + '}');
        });
      });

      document.getElementById('keylab-prepend').addEventListener('click', function() {
        prependedCount++;
        var newId = 't-new-' + prependedCount;
        tasksList.unshift({ id: newId, title: (isEn ? 'Urgent Fix #' : '緊急插單 #') + prependedCount });
        renderKeyLab(keyMode === 'index'
          ? '// Prepended ' + newId + ' at index 0:\n// Reconciler saw key=0 still exists -> REUSED old DOM <input> on new task!'
          : '// Prepended ' + newId + ' at index 0:\n// Reconciler matched key="t-1" -> MOVED old DOM <input> cleanly!');
      });

      document.getElementById('keylab-reset').addEventListener('click', function() {
        prependedCount = 0;
        tasksList = [
          { id: 't-1', title: isEn ? 'Write Ch05 Quiz' : '出 Ch05 隨堂測驗' },
          { id: 't-2', title: isEn ? 'Verify 375px RWD' : '實測 375px 手機版面' }
        ];
        renderKeyLab('// Reset list to initial 2 tasks.');
      });
      renderKeyLab('// Ready: t-1 starts at index 0 with uncontrolled note.');
    }

    var proxyRoot = document.getElementById('ch05-proxy-lab');
    if (proxyRoot && !proxyRoot.dataset.labInit) {
      proxyRoot.dataset.labInit = 'true';
      var pState = { price: 100, qty: 2, theme: 'light' };
      var runCount = { calcTotal: 1, renderBadge: 1 };
      var bView = document.getElementById('proxy-bucket-view');
      var eView = document.getElementById('proxy-effects-view');
      var pCon = document.getElementById('proxy-console');

      function renderProxyLab(hitKey, msg) {
        bView.replaceChildren();
        var entries = [
          { k: 'price', v: pState.price, deps: 'Set{ calcTotal }' },
          { k: 'qty', v: pState.qty, deps: 'Set{ calcTotal }' },
          { k: 'theme', v: '"' + pState.theme + '"', deps: 'Set{ renderBadge }' }
        ];
        entries.forEach(function(e) {
          var box = document.createElement('div');
          var isHit = hitKey === e.k;
          box.style.cssText = 'padding:6px 9px; border-radius:6px; border:1.5px solid ' + (isHit ? '#2563eb' : '#cbd5e1') + '; background:' + (isHit ? '#eff6ff' : '#fff') + '; display:flex; justify-content:space-between;';
          box.innerHTML = '<span><code>state.' + e.k + '</code> = <strong>' + e.v + '</strong></span><span style="color:#0f766e; font-size:12px;">➔ ' + e.deps + '</span>';
          bView.appendChild(box);
        });

        eView.replaceChildren();
        var fx = [
          { name: 'calcTotal()', out: 'price * qty = ' + (pState.price * pState.qty), runs: runCount.calcTotal, hot: (hitKey === 'price' || hitKey === 'qty') },
          { name: 'renderBadge()', out: 'UI class="is-' + pState.theme + '"', runs: runCount.renderBadge, hot: (hitKey === 'theme') }
        ];
        fx.forEach(function(f) {
          var box = document.createElement('div');
          box.style.cssText = 'padding:7px 9px; border-radius:6px; border:1.5px solid ' + (f.hot ? '#0f766e' : '#cbd5e1') + '; background:' + (f.hot ? '#ecfdf5' : '#f8fafc') + '; display:flex; justify-content:space-between; font-size:12.5px;';
          box.innerHTML = '<div><strong>' + f.name + '</strong>: <code>' + f.out + '</code></div><span class="web-lab-badge' + (f.hot ? '' : ' is-warn') + '">' + (isEn ? 'Runs: ' : '執行 ') + f.runs + '</span>';
          eView.appendChild(box);
        });
        pCon.textContent = msg;
      }

      document.getElementById('proxy-inc-price').addEventListener('click', function() {
        pState.price += 10; runCount.calcTotal++;
        renderProxyLab('price', '// Proxy.set("price", ' + pState.price + ') -> Triggered ONLY calcTotal()!');
      });
      document.getElementById('proxy-inc-qty').addEventListener('click', function() {
        pState.qty += 1; runCount.calcTotal++;
        renderProxyLab('qty', '// Proxy.set("qty", ' + pState.qty + ') -> Triggered ONLY calcTotal()!');
      });
      document.getElementById('proxy-toggle-theme').addEventListener('click', function() {
        pState.theme = pState.theme === 'light' ? 'dark' : 'light'; runCount.renderBadge++;
        renderProxyLab('theme', '// Proxy.set("theme", "' + pState.theme + '") -> Triggered ONLY renderBadge() (calcTotal skipped!)');
      });
      document.getElementById('proxy-reset').addEventListener('click', function() {
        pState = { price: 100, qty: 2, theme: 'light' };
        runCount = { calcTotal: 1, renderBadge: 1 };
        renderProxyLab(null, '// Initial Track phase complete: 2 effects registered cleanly.');
      });
      renderProxyLab(null, '// Initial Track phase complete: 2 effects registered cleanly.');
    }

    var flowRoot = document.getElementById('ch05-flow-lab');
    if (flowRoot && !flowRoot.dataset.labInit) {
      flowRoot.dataset.labInit = 'true';
      var fMode = 'react';
      var fFilter = 'all';
      var fDone1 = false;
      var fUi = document.getElementById('flow-ui-preview');
      var fCon = document.getElementById('flow-console');

      function renderFlow(packet) {
        var visible = fFilter === 'todo' && fDone1 ? ['Ch05 Proxy'] : [fDone1 ? '☑ Ch04 DOM' : '☐ Ch04 DOM', '☐ Ch05 Proxy'];
        var rate = fDone1 ? 50 : 0;
        fUi.innerHTML =
          '<div class="ui-preview-head">App State: { filter: "' + fFilter + '", doneRate: ' + rate + '% }</div>' +
          '<div style="display:grid; gap:7px; font-size:12.5px;">' +
          '<div style="padding:5px 8px; border:1px solid #2563eb; border-radius:6px; background:#eff6ff;"><strong>TaskFilterBar</strong> · Props: <code>filter="' + fFilter + '"</code></div>' +
          '<div style="padding:5px 8px; border:1px solid #0f766e; border-radius:6px; background:#fff;"><strong>TaskList</strong> · Visible: ' + visible.join(' | ') + '</div>' +
          '<div style="height:8px; background:#e2e8f0; border-radius:999px; overflow:hidden;"><div style="width:' + rate + '%; height:100%; background:#0f766e; transition:width 0.3s;"></div></div>' +
          '</div>';
        fCon.textContent = packet;
      }

      flowRoot.querySelectorAll('[data-flowfw]').forEach(function(b) {
        b.addEventListener('click', function() {
          flowRoot.querySelectorAll('[data-flowfw]').forEach(function(x) { x.classList.remove('is-active'); });
          b.classList.add('is-active');
          fMode = b.dataset.flowfw;
          renderFlow(fMode === 'react'
            ? '// React Mode:\n<TaskItem task={t} onToggle={handleToggle} />\n<TaskFilterBar filter={filter} onFilter={setFilter} />'
            : '// Vue 3 Mode:\n<TaskItem :task="t" @toggle="handleToggle" />\n<TaskFilterBar :filter="filter" @update-filter="f => filter = f" />');
        });
      });

      document.getElementById('flow-toggle-1').addEventListener('click', function() {
        fDone1 = !fDone1;
        renderFlow(fMode === 'react'
          ? '1. [Child TaskItem] calls props.onToggle("t-1")\n2. [Parent App] setTasks(prev => prev.map(...))\n3. [Props Down] TaskList + Progress receive done=' + fDone1
          : '1. [Child TaskItem] emits emit("toggle", "t-1")\n2. [Parent App] handleToggle("t-1") mutates ref\n3. [Props Down] Template re-binds computed rate!');
      });

      document.getElementById('flow-filter').addEventListener('click', function() {
        fFilter = fFilter === 'all' ? 'todo' : 'all';
        renderFlow(fMode === 'react'
          ? '1. [Child TaskFilterBar] calls props.onFilter("' + fFilter + '")\n2. [Parent App] filter="' + fFilter + '" -> useMemo re-filters\n3. [Props Down] TaskList paints visible items'
          : '1. [Child TaskFilterBar] emit("update-filter", "' + fFilter + '")\n2. [Parent App] filter.value="' + fFilter + '" -> computed updates\n3. [Props Down] TaskList updates v-for list');
      });
      renderFlow('// Click Child actions above to trace Unidirectional Data Flow!');
    }

    var stateRoot = document.getElementById('ch05-state-lab');
    if (stateRoot && !stateRoot.dataset.labInit) {
      stateRoot.dataset.labInit = 'true';
      var sMode = 'lift';
      var tCounts = { App: 1, FilterBar: 1, TaskList: 1, SidebarBadge: 1, TaskDialog: 1 };
      var tView = document.getElementById('state-tree-view');
      var sCon = document.getElementById('state-console');

      function renderStateTree(hits, msg) {
        tView.replaceChildren();
        ['App', 'FilterBar', 'TaskList', 'SidebarBadge', 'TaskDialog'].forEach(function(n) {
          var isHot = hits.indexOf(n) !== -1;
          var box = document.createElement('div');
          box.style.cssText = 'padding:6px 10px; border-radius:6px; display:flex; justify-content:space-between; border:1.5px solid ' + (isHot ? '#dc2626' : '#0f766e') + '; background:' + (isHot ? '#fef2f2' : '#ecfdf5') + ';';
          box.innerHTML = '<strong>&lt;' + n + ' /&gt;</strong><span>' + (isHot ? '🔥 Re-rendered!' : '❄️ Skipped') + ' (' + tCounts[n] + ')</span>';
          tView.appendChild(box);
        });
        sCon.textContent = msg;
      }

      stateRoot.querySelectorAll('[data-statemode]').forEach(function(b) {
        b.addEventListener('click', function() {
          stateRoot.querySelectorAll('[data-statemode]').forEach(function(x) { x.classList.remove('is-active'); });
          b.classList.add('is-active');
          sMode = b.dataset.statemode;
          renderStateTree([], sMode === 'lift'
            ? '// Mode: Everything lifted to App (high blast radius on keystroke!)'
            : '// Mode: Drafts colocated in TaskDialog + Selector Store (Zustand/Pinia)');
        });
      });

      document.getElementById('state-fire-draft').addEventListener('click', function() {
        var hits = sMode === 'lift' ? ['App', 'FilterBar', 'TaskList', 'SidebarBadge', 'TaskDialog'] : ['TaskDialog'];
        hits.forEach(function(n) { tCounts[n]++; });
        renderStateTree(hits, sMode === 'lift'
          ? '⚠️ Blast Radius = 5/5 nodes!\nPutting modal draft text inside App forces TaskList to re-render on every keystroke.'
          : '✅ Blast Radius = 1/5 nodes!\nDraft state stays colocated inside TaskDialog; rest of app sleeps peacefully.');
      });

      document.getElementById('state-fire-filter').addEventListener('click', function() {
        var hits = sMode === 'lift' ? ['App', 'FilterBar', 'TaskList', 'SidebarBadge', 'TaskDialog'] : ['FilterBar', 'TaskList'];
        hits.forEach(function(n) { tCounts[n]++; });
        renderStateTree(hits, sMode === 'lift'
          ? '⚠️ Blast Radius = 5/5 nodes (SidebarBadge & TaskDialog forced to update via App props).'
          : '✅ Blast Radius = 2/5 nodes!\nOnly FilterBar & TaskList subscribe to filter selector via Zustand / Pinia.');
      });
      renderStateTree([], '// Ready: Compare Lifted App State vs Colocated + Store Selector!');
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
