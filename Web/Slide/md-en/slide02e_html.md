---
marp: true
theme: web-theme
_class: lead
paginate: true
html: true
header: 'Web Programming (Web) | Ch02 HTML5'
footer: '[nlh·teach](https://nlhsueh.github.io/teach/) · [Web Programming (Web)](../../index.html) <span class="footer-nav-group"><a class="footer-ch-nav" href="slide01e_intro.html" title="Previous Chapter: Ch01 Introduction" aria-label="Previous Chapter: Ch01 Introduction">‹</a><a class="footer-ch-nav" href="slide03e_css.html" title="Next Chapter: Ch03 CSS3" aria-label="Next Chapter: Ch03 CSS3">›</a></span>'
---

# Ch02 Semantic HTML5 & Modern Document Architecture
### Building Accessible, Machine-Readable Web Foundations

Professor Nien-Lin Hsueh · Dept. of IECS, Feng Chia University

> "HTML is not a visual drawing language; it is a structured semantic contract that communicates meaning to browsers, search engines, and assistive technologies."

<!--
This 54-slide university lecture chapter establishes the structural foundation of modern front-end engineering grounded in the WHATWG HTML Living Standard (designed for 4 to 6 hours of CS instruction). HTML specifies document semantics, hierarchical structure, and native interaction contracts, while presentation belongs to CSS and custom application logic belongs to JavaScript. Well-architected HTML5 guarantees predictable Standards Mode parsing and a clean DOM tree while delivering built-in keyboard navigation, Accessibility Tree mapping, search engine comprehension, resource loading control, declarative form validation, and native Top Layer overlays with minimal JavaScript overhead.
-->

---
<!-- _class: outline-slide -->
<!-- header: 'Ch02 Chapter Outline' -->

## 📌 Chapter Outline & Key Highlights

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Document Foundations, Landmarks & Media

- [**2.1 Document Skeleton & DOM Tree**](#3): Doctype, `<head>` SEO/OG metadata, script loading (`defer`/`async`/`module`), void & boolean attributes, content models, DOM Tree SVG, CCQ 1
- [**2.2 Landmarks & Text Semantics**](#11): Eliminating `div`-soup, 8 core landmarks, decision flowchart, interactive A11y Tree lab, `h1`–`h6`, inline micro-semantics & code grouping, CCQ 2
- [**2.3 Links, Lists, Tables & Media**](#20): URL types, `<a>` vs `<button>`, lists & breadcrumbs, simple & complex tables, CWV images & `<picture>`, audio/video & `<iframe>`, CCQ 3

</div>
<div class="card">

### Modern Forms, Native Overlays & Hands-on Lab

- [**2.4 Modern HTML5 Forms & Validation**](#31): `<form>` anatomy, input taxonomy, selection controls, mobile input triad, `<meter>`/`<progress>`, constraint validation, security boundary, interactive form lab, CCQ 4
- [**2.5 Native Overlays, Focus & A11y**](#41): `<dialog>`, `[popover]`, `<details>` accordions, decision matrix, live overlay sandbox, `inert` & focus management, WAI-ARIA rules, CCQ 5
- [**2.6 Audit, Lab 02 & Answers**](#50): 6-defect pair code audit, FCU Symposium Lab 02 preview, AI & Antigravity rule workflow, CCQ 1–5 reference answers

</div>
</div>
</div>

<!--
This chapter progresses systematically from low-level HTML parsing to high-level native UI primitives across six cohesive modules. Section 2.1 builds the theoretical model of Standards Mode, `<head>` metadata, non-blocking script loading, content models, and DOM tree construction; Section 2.2 addresses semantic landmarks, heading outlines, and inline/technical micro-semantics; Section 2.3 covers link security, semantic lists, breadcrumbs, accessible data tables, and Core Web Vitals media; Section 2.4 examines HTTP form transport, mobile keyboard ergonomics, constraint validation, and client/server security boundaries; Section 2.5 introduces native `<dialog>`, `[popover]`, `<details>`, `inert`, and the First Rule of ARIA; Section 2.6 synthesizes mastery via a 6-defect audit, Lab 02, and AI engineering rules. Three interactive labs and five spaced Concept Check Questions reinforce active learning.
-->

---
<!-- _class: lead -->
<!-- header: '2.1 Document Skeleton & DOM Tree' -->

# 2.1 HTML5 Document Skeleton, Head Metadata & DOM Tree
### Parsing Modes, SEO Metadata, Resource Loading & Node Hierarchies

> Understanding how browsers parse byte streams into a live DOM tree is the first step toward eliminating layout quirks, encoding bugs, and render-blocking bottlenecks.

<!--
Section 2.1 examines the lowest structural layer of any HTML document from the browser engine's perspective. Topics include how the minimal `<!DOCTYPE html>` switches rendering modes, how `<head>` metadata serves search engines and social platforms, how `defer`, `async`, and `type="module"` scripts govern HTML parser blocking and execution order, and how element anatomy, boolean attributes, the seven HTML5 content models, and the four-stage parsing pipeline produce the live DOM tree.
-->

---
<!-- header: '2.1 Document Skeleton & DOM Tree' -->

## 2.1 HTML5 Doctype, Quirks vs Standards Mode, `lang` & `utf-8`

<div class="card-deck">
<div class="two-columns-64">
<div class="card">

### Minimal Canonical HTML5 Skeleton

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport"
        content="width=device-width, initial-scale=1.0">
  <title>FCU Campus Tech Symposium</title>
</head>
<body>
  <main>
    <h1>Welcome to the Annual Tech Symposium</h1>
  </main>
</body>
</html>
```

</div>
<div class="card">

### Four Foundational Declarations

- <code>&lt;!DOCTYPE html&gt;</code>: Activates <strong>Standards Mode</strong>; omitting it triggers legacy <strong>Quirks Mode</strong> with broken box-model and table-inheritance behaviors
- <code>lang="en"</code>: BCP 47 language tag guiding screen reader pronunciation, browser translation, font fallbacks, and CSS <code>hyphens</code>
- <code>&lt;meta charset="utf-8"&gt;</code>: Must appear within the first <strong>1024 bytes</strong> of <code>&lt;head&gt;</code> (before <code>&lt;title&gt;</code>) to prevent mojibake and parser restarts
- <code>viewport</code>: Matches CSS layout width to device width; <strong>never</strong> set <code>user-scalable=no</code> or <code>maximum-scale=1</code>

</div>
</div>
</div>

<!--
Under the WHATWG HTML Living Standard, the simplified `<!DOCTYPE html>` declaration no longer references an SGML DTD; its sole purpose is to switch browser rendering engines into No-Quirks (Standards) Mode. Without it, browsers fall back to Quirks Mode to emulate 1990s browser bugs (such as non-standard box sizing, unitless CSS lengths, and quirky inline image baselines). The `lang` attribute accepts BCP 47 identifiers (`en`, `zh-Hant`, `zh-Hant-TW`) and can also be placed on inline spans when quoting foreign phrases so screen readers switch speech synthesizers cleanly. Disabling pinch-to-zoom via `user-scalable=no` or `maximum-scale=1` directly violates WCAG 2.1 Success Criterion 1.4.4 (Resize Text) and blocks low-vision users from magnifying content.
-->

---
<!-- header: '2.1 Document Skeleton & DOM Tree' -->

## 2.1 `<head>` Metadata Deep Dive: SEO, Open Graph & Canonical

<div class="card-deck">
<div class="two-columns-64">
<div class="card">

### Production-Ready `<head>` Metadata

```html
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Agenda — 2026 FCU Campus Tech Symposium</title>
  <meta name="description"
        content="Annual FCU CS symposium covering modern Web & AI engineering.">
  <link rel="canonical" href="https://symposium.fcu.edu.tw/agenda">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <meta property="og:title" content="2026 FCU Campus Tech Symposium">
  <meta property="og:description" content="Explore keynotes and register online.">
  <meta property="og:image" content="https://symposium.fcu.edu.tw/og.png">
  <meta property="og:type" content="website">
</head>
```

</div>
<div class="card">

### Roles of Core Metadata Tags

- **`<title>`**: Displayed in tabs, bookmarks, and search results; the **first string announced** by screen readers (use "Page — Site", ≤ 60 chars)
- **`meta[name="description"]`**: Primary snippet candidate on search engine result pages (120–155 chars, unique per route)
- **`link[rel="canonical"]`**: Declares the authoritative URL so query variants (`?utm_source=...`) do not split SEO ranking
- **Open Graph (`og:*`)**: Controls rich preview cards when links are shared on Slack, LINE, Discord, LinkedIn, or Facebook
- **Favicon**: Serve crisp vector `favicon.svg` alongside an Apple touch icon fallback

</div>
</div>
</div>

<!--
Although `<head>` elements render nothing inside the visual canvas, they govern page identity across browsers, assistive technologies, search crawlers, and messaging platforms. A descriptive `<title>` fulfills WCAG 2.4.2 (Page Titled) and must be updated dynamically during client-side route transitions in Single-Page Applications. `<link rel="canonical">` consolidates duplicate URLs generated by marketing tracking parameters or sort filters. Open Graph tags require absolute HTTPS URLs for `og:image` (recommended 1200×630 at 1.91:1 aspect ratio) because social scrapers do not execute client-side JavaScript or resolve relative asset paths reliably.
-->

---
<!-- header: '2.1 Document Skeleton & DOM Tree' -->

## 2.1 Resource Loading in `<head>`: CSS, `<script>`, `defer`, `async` & `module`

<div class="card-deck">
<div class="flow-strip">
  <div class="flow-node"><strong>Classic &lt;script&gt;</strong>Pause HTML ➔ Fetch ➔ Execute ➔ Resume</div>
  <div class="flow-arrow">vs</div>
  <div class="flow-node"><strong>&lt;script async&gt;</strong>Parallel Fetch ➔ Interrupt &amp; Run (Unordered)</div>
  <div class="flow-arrow">vs</div>
  <div class="flow-node"><strong>&lt;script defer / module&gt;</strong>Parallel Fetch ➔ Run in Order After Parse ✅</div>
</div>

| Loading Pattern | Fetch Timing | Blocks HTML Parsing? | Execution Timing & Order | Recommended Use Case |
| :--- | :--- | :--- | :--- | :--- |
| `<link rel="stylesheet">` | High-priority parallel | **Render-blocking** (prevents FOUC) | Builds CSSOM before first paint | Critical page styles in `<head>` |
| `<script src="...">` | Immediate | **Fully blocks parsing** | Executes immediately upon download | Rarely appropriate in `<head>` |
| `<script async src="...">` | Background parallel | Pauses **only during execution** | First downloaded runs first (**unordered**) | Independent 3rd-party scripts (analytics, ads) |
| `<script defer src="...">` | Background parallel | **Non-blocking** | Runs **strictly in order** after HTML parse | **Default choice** for DOM-dependent scripts |
| `<script type="module">` | Background parallel | **Non-blocking** (implicit `defer`) | Resolves module graph, runs in strict mode | **Modern ES Modules** app entry point |

</div>

<!--
When the HTML parser encounters a classic `<script src="...">` without attributes, it must halt DOM construction, wait for the network download, and execute the script before parsing subsequent markup — creating severe parser blocking and failing if the script queries unparsed `<body>` nodes. Both `async` and `defer` allow network fetching to proceed in parallel with HTML parsing, but their execution contracts differ fundamentally: `async` interrupts parsing the moment the script finishes downloading without preserving document order, making it suitable only for self-contained third-party telemetry; `defer` waits until the entire HTML document has been parsed and executes scripts strictly in source order right before `DOMContentLoaded`. Modern `<script type="module">` inherits `defer` semantics automatically, runs in strict mode with isolated module scope, and supports native `import`/`export` dependency graphs. Stylesheets (`<link rel="stylesheet">`) are render-blocking by design to avoid Flash of Unstyled Content (FOUC).
-->

---
<!-- header: '2.1 Document Skeleton & DOM Tree' -->

## 2.1 Anatomy of HTML Elements: Void Elements, Global & Boolean Attributes

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Element Structure & Void Elements

- **Standard Element**: Opening tag, attributes, inner content, and closing tag
  `<a href="/about" target="_self">About Us</a>`
- **Void Elements**: Self-contained elements with no children and **no closing tag** — `<img>`, `<input>`, `<meta>`, `<link>`, `<br>`, `<hr>`, `<source>`, `<track>`, `<col>`, `<wbr>`
- **HTML5 Syntax Convention**: HTML void elements do not require XML trailing slashes (prefer `<input type="text">` over `<input ... />`; trailing `/` only has semantics inside foreign SVG/MathML elements)

</div>
<div class="card">

### Global & Boolean Attributes

- **Core Global Attributes**: `id` (unique per document), `class`, `data-*` (accessed in JS via `el.dataset`), `hidden`, `title`, `tabindex`, `lang`, `inert`
- **Boolean Attributes**: **Presence** means `true`; **absence** means `false`
- **Clean Syntax**: `<button disabled>`, `<input required>`, `<details open>`
- **Critical Anti-Pattern**: Writing `disabled="false"` STILL evaluates to **`true`** in every browser! Also avoid redundant `disabled="disabled"`

</div>
</div>
<div class="callout">
<strong>Engineering Rule:</strong> To toggle a boolean state dynamically in JavaScript, assign the IDL boolean property (<code>btn.disabled = false</code>) or call <code>removeAttribute('disabled')</code> — never call <code>setAttribute('disabled', 'false')</code>.
</div>
</div>

<!--
The WHATWG HTML specification enumerates an exact set of void elements (`area`, `base`, `br`, `col`, `embed`, `hr`, `img`, `input`, `link`, `meta`, `source`, `track`, `wbr`) that syntactically cannot have child nodes or end tags; trailing slashes on HTML void tags are silently ignored by the HTML parser. Global attributes apply to every HTML element, with `data-*` offering a future-proof namespace for custom application metadata automatically mapped to camelCase properties on `HTMLElement.dataset`. Boolean attributes are a classic source of subtle bugs: per specification, the mere presence of the attribute name on a start tag signifies `true` regardless of its string value, meaning `required="false"` still enforces the required constraint.
-->

---
<!-- header: '2.1 Document Skeleton & DOM Tree' -->

## 2.1 Nesting Rules & HTML5 Content Models

<div class="card-deck">
<div class="two-columns">
<div class="card">

### The 7 HTML5 Content Models

| Content Model | Representative Elements | Structural Role |
| :--- | :--- | :--- |
| **Metadata** | `<title>`, `<meta>`, `<link>` | Configures document behavior in `<head>` |
| **Flow** | `<div>`, `<p>`, `<section>`, `<table>` | Most elements permitted inside `<body>` |
| **Sectioning** | `<article>`, `<section>`, `<nav>`, `<aside>` | Defines document outline regions |
| **Heading** | `<h1>`–`<h6>`, `<hgroup>` | Declares section headings |
| **Phrasing** | `<span>`, `<strong>`, `<code>`, `<a>`, `<img>` | Inline text and phrasing markup |
| **Embedded** | `<img>`, `<svg>`, `<video>`, `<iframe>` | Imports external or foreign-namespace media |
| **Interactive** | `<a href>`, `<button>`, `<input>`, `<details>` | Dedicated user interaction controls |

</div>
<div class="card">

### Strict Nesting & Parser Recovery Traps

- **LIFO Tag Order**: Crossing tags like `<p><strong>Text</p></strong>` triggers the **Adoption Agency** error-recovery algorithm, splitting nodes unexpectedly
- **`<p>` Accepts Phrasing Only**: Placing `<div>`, `<ul>`, or `<table>` inside `<p>` forces an **implicit closing `</p>`** beforehand, breaking CSS and JS parent-child queries
- **No Nested Interactive Elements**: **Never** nest `<button>` inside `<a>`, or `<a>`/`<input>` inside `<button>` — causes broken click targets and invalid Accessibility Trees
- **Automated Validation**: Run markup through the **W3C Nu Html Checker** to catch content-model violations early

</div>
</div>
</div>

<!--
HTML4 relied on a coarse "block vs. inline" taxonomy that developers routinely conflated with CSS `display` values. HTML5 replaced that dichotomy with seven overlapping Content Models that specify precisely which categories an element belongs to and which categories it permits as children. For example, `<p>` belongs to Flow Content, yet its content model strictly accepts Phrasing Content; encountering a `<div>` or `<ul>` inside an open `<p>` causes the tree builder to implicitly close `</p>` first, making the `<div>` a sibling rather than a child. Similarly, nesting interactive controls (such as a `<button>` inside an `<a href>`) violates the Interactive Content model and yields unpredictable focus and event behavior across assistive technologies. Unlike XML's draconian error handling, HTML5 specifies deterministic error recovery so all browsers construct identical DOM trees even from malformed markup, though engineers should never rely on recovery side effects.
-->

---
<!-- header: '2.1 Document Skeleton & DOM Tree' -->

## 2.1 HTML Parsing Pipeline & DOM Tree Hierarchy

<div class="card-deck">
<div class="flow-strip">
  <div class="flow-node"><strong>1. Byte Decoding</strong>UTF-8 ➔ Character Stream</div>
  <div class="flow-arrow">➔</div>
  <div class="flow-node"><strong>2. Tokenization</strong>State-Machine Tag Lexer</div>
  <div class="flow-arrow">➔</div>
  <div class="flow-node"><strong>3. Tree Construction</strong>Stack-Based Content Rules</div>
  <div class="flow-arrow">➔</div>
  <div class="flow-node"><strong>4. Live DOM Tree</strong>In-Memory Node Graph</div>
</div>

<div class="two-columns-64">
<div class="card" style="padding:14px 16px;">

### 🌳 DOM Tree Hierarchy & Node Types

<div class="web-svg-box" style="padding:8px 10px;">
<svg viewBox="0 0 560 250" width="100%" role="img" aria-label="HTML5 DOM Tree schematic showing Document root branching to html, head, body, and color-coded element, attribute, and text nodes" style="max-height:280px;display:block;">
  <g stroke="#64748b" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round">
    <path d="M280 36 V52"/>
    <path d="M280 80 V92 H130 V104 M280 92 H395 V104"/>
    <path d="M130 132 V144 H68 V156 M130 144 H192 V156"/>
    <path d="M395 132 V144 H295 V156 M395 144 V156 M395 144 H495 V156"/>
    <path d="M192 182 V194 M395 182 V194"/>
  </g>
  <g stroke="#d97706" stroke-width="1.6" stroke-dasharray="4 3" fill="none">
    <path d="M328 66 H356"/>
    <path d="M68 182 V194"/>
  </g>
  <rect x="220" y="8" width="120" height="28" rx="6" fill="#134e4a"/>
  <text x="280" y="26" text-anchor="middle" fill="#ffffff" font-family="Fira Code, monospace" font-size="12.5" font-weight="700">Document</text>
  <g fill="#f0fdfa" stroke="#0d9488" stroke-width="1.8">
    <rect x="232" y="52" width="96" height="28" rx="6"/>
    <rect x="84" y="104" width="92" height="28" rx="6"/>
    <rect x="349" y="104" width="92" height="28" rx="6"/>
    <rect x="24" y="156" width="88" height="26" rx="5"/>
    <rect x="148" y="156" width="88" height="26" rx="5"/>
    <rect x="251" y="156" width="88" height="26" rx="5"/>
    <rect x="351" y="156" width="88" height="26" rx="5"/>
    <rect x="451" y="156" width="88" height="26" rx="5"/>
  </g>
  <g fill="#134e4a" font-family="Fira Code, monospace" font-size="12" font-weight="700" text-anchor="middle">
    <text x="280" y="70">&lt;html&gt;</text>
    <text x="130" y="122">&lt;head&gt;</text>
    <text x="395" y="122">&lt;body&gt;</text>
    <text x="68" y="173">&lt;meta&gt;</text>
    <text x="192" y="173">&lt;title&gt;</text>
    <text x="295" y="173">&lt;header&gt;</text>
    <text x="395" y="173">&lt;main&gt;</text>
    <text x="495" y="173">&lt;footer&gt;</text>
  </g>
  <g fill="#fffbeb" stroke="#d97706" stroke-width="1.5">
    <rect x="356" y="54" width="96" height="24" rx="12"/>
    <rect x="12" y="194" width="112" height="22" rx="11"/>
  </g>
  <g fill="#92400e" font-family="Fira Code, monospace" font-size="10.5" font-weight="600" text-anchor="middle">
    <text x="404" y="70">lang="en"</text>
    <text x="68" y="209">charset="utf-8"</text>
  </g>
  <g fill="#eff6ff" stroke="#2563eb" stroke-width="1.5">
    <rect x="136" y="194" width="112" height="22" rx="5"/>
    <rect x="331" y="194" width="128" height="22" rx="5"/>
  </g>
  <g fill="#1e40af" font-family="Fira Code, monospace" font-size="10.5" font-weight="600" text-anchor="middle">
    <text x="192" y="209">"FCU Symposium"</text>
    <text x="395" y="209">#text: Welcome...</text>
  </g>
  <g font-family="Plus Jakarta Sans, Helvetica Neue, sans-serif" font-size="10.5" font-weight="600" fill="#334155">
    <rect x="36" y="230" width="12" height="12" rx="3" fill="#134e4a"/>
    <text x="53" y="240">Document Root</text>
    <rect x="168" y="230" width="12" height="12" rx="3" fill="#f0fdfa" stroke="#0d9488" stroke-width="1.5"/>
    <text x="185" y="240">Element Node</text>
    <rect x="296" y="230" width="12" height="12" rx="6" fill="#fffbeb" stroke="#d97706" stroke-width="1.5"/>
    <text x="313" y="240">Attribute Node</text>
    <rect x="428" y="230" width="12" height="12" rx="3" fill="#eff6ff" stroke="#2563eb" stroke-width="1.5"/>
    <text x="445" y="240">Text Node (#text)</text>
  </g>
</svg>
</div>

</div>
<div class="card" style="padding:14px 18px;">

### Core DOM Node Concepts

- **Document (`nodeType = 9`)**: Entry root object exposed in JS as `document`
- **Element (`nodeType = 1`)**: HTML tag hierarchy forming parent, child, and sibling links
- **Text (`nodeType = 3`)**: Character data between tags (including formatting whitespace)
- **View Source vs DevTools Elements**: View Source displays raw server HTML; DevTools Elements inspects the **Live DOM** after parser recovery (e.g., auto-inserted `<tbody>`) and JS mutations

</div>
</div>
</div>

<!--
As HTML bytes stream over the network, the browser executes a deterministic four-stage pipeline — decoding, state-machine tokenization, stack-based tree construction, and live DOM creation — producing an in-memory tree shared by the CSS selector engine, the Accessibility Tree builder, and JavaScript DOM APIs. Distinguishing raw HTML source ("View Page Source") from the Live DOM ("DevTools Elements") is crucial during debugging: the live tree reflects both implicit parser insertions (such as `<tbody>` inside tables) and runtime DOM mutations performed by scripts.
-->

---
<!-- header: '2.1 Document Skeleton & DOM Tree' -->

## Concept Check Question (CCQ 1)

<div class="ccq-columns">
<div class="ccq-text">

A web page loads two interdependent external scripts inside `<head>` (`app.js` depends on `core.js`, and both query DOM nodes inside `<body>`). Which `<script>` configuration avoids blocking HTML parsing while guaranteeing source-order execution right before `DOMContentLoaded`?

- **A.** Place two plain `<script src="...">` tags inside `<head>` so the parser downloads and runs them before building `<body>`
- **B.** Add the `async` attribute to both `<script>` tags so they download in parallel and always execute in document order
- **C.** Add the `defer` attribute to both `<script>` tags so they download in parallel and execute in order after HTML parsing
- **D.** Move both `<script>` tags into `<noscript>` so the browser delays execution until all stylesheets finish painting

</div>
<div class="ccq-logo">
<div class="ccq-badge-card">
<div class="ccq-badge-icon">🧠</div>
<strong>CCQ 1</strong><br>
HTML Parsing Pipeline &amp;<br>Script Loading Modes
</div>
</div>
</div>

<!--
This question assesses Section 2.1's script loading mechanics and parsing pipeline. Plain `<script>` tags in `<head>` (Option A) halt HTML parsing and execute before `<body>` exists, causing DOM queries to return `null`. Adding `async` (Option B) fetches scripts in parallel but executes whichever downloads first, breaking `core.js` -> `app.js` ordering and potentially running before DOM completion. `<noscript>` (Option D) only activates when scripting is disabled. Only `defer` (Option C, or modern `<script type="module">`) fetches in parallel without blocking parsing and executes strictly in document order after HTML parsing finishes and before `DOMContentLoaded`. Therefore, C is the correct answer.
-->

---
<!-- _class: lead -->
<!-- header: '2.2 Landmarks & Text Semantics' -->

# 2.2 Semantic Landmarks, Heading Hierarchy & Text Semantics
### Accessibility Tree Architecture, Document Outlines & Micro-Semantics

> Well-crafted HTML5 remains cleanly organized, scannable, and meaningful even with every stylesheet completely disabled.

<!--
Section 2.2 bridges document structure and inclusive engineering. It examines why generic `div`-soup degrades accessibility and SEO, details the eight HTML5 landmark elements and their HTML-AAM role mappings, establishes a concrete decision flowchart separating `<article>`, `<section>`, and `<div>`, provides an interactive Accessibility Tree explorer, explains the retirement of the HTML5 Document Outline Algorithm, and catalogs inline and technical micro-semantics.
-->

---
<!-- header: '2.2 Landmarks & Text Semantics' -->

## 2.2 Beyond `div`-Soup: Why Semantic HTML Matters

<div class="card-deck">
<div class="two-columns">
<div class="card">

### ❌ Anti-Pattern: `div`-Soup (No Semantics)

```html
<div class="top-bar">
  <div class="nav-list">
    <div onclick="go('/home')">Home</div>
  </div>
</div>
<div class="content-wrap">
  <div class="big-title">Symposium Overview</div>
  <div class="para">Exploring AI systems...</div>
</div>
<div class="bottom-bar">© 2026 FCU</div>
```

</div>
<div class="card">

### ✅ Modern Practice: Semantic HTML5

```html
<header>
  <nav aria-label="Primary">
    <ul><li><a href="/">Home</a></li></ul>
  </nav>
</header>
<main>
  <article>
    <h1>Symposium Overview</h1>
    <p>Exploring AI systems...</p>
  </article>
</main>
<footer><p>© 2026 FCU</p></footer>
```

</div>
</div>
<div class="three-columns">
  <div class="card"><h4>♿ Accessibility Tree</h4>Screen readers jump directly to landmarks without listening through repetitive navigation bars.</div>
  <div class="card"><h4>🔍 SEO &amp; Reader Mode</h4>Crawlers, AI agents, and browser Reader Modes reliably extract primary articles from boilerplate.</div>
  <div class="card"><h4>🛠️ Built-in Behavior</h4>Native tags deliver keyboard focus, activation keys, and clear architecture with minimal boilerplate.</div>
</div>
</div>

<!--
Generic `div`-soup relies solely on `<div>` and `<span>` wrappers styled with CSS classes, discarding structural meaning. Alongside the DOM tree, browsers construct a parallel Accessibility Tree consumed by screen readers (NVDA, VoiceOver, JAWS), braille displays, and voice-control software. Every unsemantic `<div>` collapses into a meaningless `generic` container, whereas semantic HTML5 landmarks automatically map to standardized WAI-ARIA landmark roles, satisfying WCAG 2.4.1 (Bypass Blocks). Search crawlers and browser Reader Modes likewise depend on `<main>`, `<article>`, and heading hierarchies to weight primary content accurately.
-->

---
<!-- header: '2.2 Landmarks & Text Semantics' -->

## 2.2 The 8 Core HTML5 Semantic Landmark Elements

<div class="card-deck">

| HTML5 Element | Implicit ARIA Role | Semantic Purpose & Best Practices | Cardinality & Nesting Rules |
| :--- | :--- | :--- | :--- |
| `<header>` | `banner` (top-level) | Site masthead, logo, or introductory block of an article | At most 1 top-level `banner`; `<article>` may have its own header |
| `<nav>` | `navigation` | Major navigation blocks (primary menu, breadcrumbs, pagination) | Differentiate multiple `<nav>` blocks via `aria-label` (omit "nav") |
| `<main>` | `main` | Unique, dominant primary content of the current view | **Strictly 1** visible `<main>` per page; never inside `<aside>` or `<article>` |
| `<search>` | `search` | Dedicated wrapper for search/filter forms (replaces `role="search"`) | Native HTML Living Standard element wrapping `<form>` |
| `<article>` | `article` | Self-contained, independently distributable unit (post, comment, card) | May contain its own `<header>`, `<footer>`, heading, and nested articles |
| `<section>` | `region` (when named) | Thematic chapter or grouping, normally paired with `<h2>`–`<h6>` | Use `<div>` for purely visual CSS layout wrappers; never overuse |
| `<aside>` | `complementary` | Tangentially related content (sidebar, TOC, glossary, related links) | Removing it must not break comprehension of `<main>` |
| `<footer>` | `contentinfo` (top-level) | Copyright, legal notices, contact links, or article authorship | At most 1 top-level `contentinfo` per page |

</div>

<!--
Per the W3C HTML Accessibility API Mappings (HTML-AAM) specification, `<header>` and `<footer>` expose the page-level `banner` and `contentinfo` landmark roles only when they are not nested inside sectioning elements (`<article>`, `<aside>`, `<main>`, `<nav>`, `<section>`). Constraining a page to one `banner`, one `main`, and one `contentinfo` prevents landmark clutter for screen reader navigation. Standardized in 2023, `<search>` natively exposes the `search` landmark role without `<div role="search">`. Note that `<section>` becomes an exposed `region` landmark only when given an accessible name via `aria-labelledby` or `aria-label`.
-->

---
<!-- header: '2.2 Landmarks & Text Semantics' -->

## 2.2 `<article>` vs `<section>` vs `<div>` Decision Flowchart

<div class="card-deck">
<div class="flow-strip">
  <div class="flow-node"><strong>Q1. Self-Contained?</strong>Makes sense syndicated via RSS alone?</div>
  <div class="flow-arrow">Yes ➔</div>
  <div class="flow-node"><strong>&lt;article&gt;</strong>Independent Unit</div>
  <div class="flow-arrow">No ➔</div>
  <div class="flow-node"><strong>Q2. Thematic Heading?</strong>Part of document outline?</div>
  <div class="flow-arrow">Yes ➔ &lt;section&gt;<br>No ➔ &lt;div&gt;</div>
</div>

<div class="two-columns">
<div class="card">

### Real-World Element Selection Guide

| Real-World UI Component | Element | Rationale |
| :--- | :--- | :--- |
| Blog post or news story | `<article>` | Independently syndicatable composition |
| Individual user comment | `<article>` | Self-contained entry nested inside a parent `<article>` |
| "Methods" chapter in a paper | `<section>` | Thematic subdivision with an `<h2>` heading |
| Weather widget / product card | `<article>` | Standalone reusable information unit |
| Grid container / centering box | `<div>` | Pure CSS layout hook with no document semantics |

</div>
<div class="card">

### Valid Mutual Nesting (Driven by Meaning)

```html
<!-- Pattern 1: Long article divided into thematic sections -->
<article>
  <h1>Modern Web Architecture</h1>
  <section><h2>1. Server Rendering</h2>...</section>
  <section><h2>2. Edge Caching</h2>...</section>
</article>

<!-- Pattern 2: Thematic section containing independent posts -->
<section aria-labelledby="news-heading">
  <h2 id="news-heading">Latest Campus News</h2>
  <article><h3>HTML5 Living Standard</h3>...</article>
  <article><h3>CSS Anchor Positioning</h3>...</article>
</section>
```

</div>
</div>
</div>

<!--
Choosing among `<article>`, `<section>`, and `<div>` is best guided by the "Syndication (RSS) Test": if a block could be extracted verbatim into an RSS feed or embedded card and still stand on its own without surrounding page context, it belongs in `<article>` (including blog posts, news items, forum comments, and standalone widgets). If a block represents a titled thematic subdivision that depends on the parent document for context (such as "Education" and "Experience" on a resume), use `<section>`. Finally, when a wrapper exists strictly for Flexbox, Grid, padding, or background styling, `<div>` is the semantically honest choice — replacing styling `<div>`s with heading-less `<section>`s pollutes semantics rather than improving them.
-->

---
<!-- header: '2.2 Landmarks & Text Semantics' -->

## Interactive Explorer: div-Soup vs. Semantic Landmarks & A11y Tree

<div class="web-lab-stage" id="ch02-landmark-lab">
  <div class="web-lab-toolbar">
    <button type="button" class="web-lab-btn is-active" data-mode="semantic" aria-pressed="true">✅ Semantic HTML5</button>
    <button type="button" class="web-lab-btn" data-mode="soup" aria-pressed="false">⚠️ div-Soup</button>
    <span class="web-lab-badge" data-role="mode-summary">♿ 6 Navigable Semantic Landmarks</span>
  </div>
  <div class="web-lab-grid-55">
    <div class="web-lab-panel">
      <h3>📐 Interactive Page Wireframe (Click any region)</h3>
      <div class="wf-wireframe" role="group" aria-label="Semantic landmark wireframe">
        <button type="button" class="wf-zone wf-span-2 is-selected" data-zone="header">&lt;header&gt; Site Masthead &amp; Logo</button>
        <button type="button" class="wf-zone" data-zone="nav">&lt;nav&gt; Primary Nav</button>
        <button type="button" class="wf-zone" data-zone="search">&lt;search&gt; Site Search</button>
        <button type="button" class="wf-zone" data-zone="main" style="min-height:112px;">&lt;main&gt; / &lt;article&gt;<br><span style="font-weight:400;font-size:12px;opacity:0.85;">Core symposium article &amp; schedule</span></button>
        <button type="button" class="wf-zone" data-zone="aside" style="min-height:112px;">&lt;aside&gt;<br><span style="font-weight:400;font-size:12px;opacity:0.85;">Sidebar TOC &amp; related links</span></button>
        <button type="button" class="wf-zone wf-span-2" data-zone="footer">&lt;footer&gt; Copyright, Contact &amp; Policies</button>
      </div>
    </div>
    <div class="web-lab-panel">
      <h3>🔬 Live Accessibility Tree &amp; Semantics Inspector</h3>
      <div style="font-size:13px;font-weight:700;color:#475569;">Generated HTML Tag</div>
      <div class="web-lab-console" data-role="tag-code">&lt;header&gt;
  &lt;a href="/"&gt;FCU Symposium&lt;/a&gt;
&lt;/header&gt;</div>
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 10px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:7px;">
        <span style="font-size:13.5px;font-weight:700;color:#334155;">Accessibility Tree Role</span>
        <span class="web-lab-badge" data-role="a11y-role">banner</span>
      </div>
      <div style="padding:8px 11px;background:#f0fdfa;border:1px solid #99f6e4;border-left:4px solid #0d9488;border-radius:7px;" data-role="sr-box">
        <div style="font-size:12px;font-weight:700;color:#0f766e;margin-bottom:2px;">Screen Reader Announcement</div>
        <div style="font-size:14px;color:#134e4a;font-weight:600;" data-role="sr-text">🔊 "Banner landmark — jump straight to site header"</div>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:auto;">
        <span class="web-lab-badge" data-role="kbd-badge">⌨️ Landmark Jump: Supported</span>
        <span class="web-lab-badge" data-role="seo-badge">🔍 SEO / Reader: Masthead Identified</span>
      </div>
    </div>
  </div>
</div>

<!--
This interactive explorer demonstrates how HTML5 semantic landmarks diverge from generic `div`-soup inside the browser's parallel Accessibility Tree. Per the W3C HTML Accessibility API Mappings (HTML-AAM) specification, top-level `<header>`, `<nav>`, `<search>`, `<main>`, `<aside>`, and top-level `<footer>` automatically map to standardized WAI-ARIA landmark roles (`banner`, `navigation`, `search`, `main`, `complementary`, and `contentinfo`), directly supporting WCAG 2.1 Success Criteria 1.3.1 (Info and Relationships) and 2.4.1 (Bypass Blocks). In contrast, replacing these elements with styled `<div>` wrappers collapses every region into a `generic` node, stripping screen reader landmark shortcuts and forcing search crawlers and Reader Modes to fall back on fragile heuristics.
-->

---
<!-- header: '2.2 Landmarks & Text Semantics' -->

## 2.2 Heading Hierarchy (`h1`–`h6`) & Retirement of the Outline Algorithm

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Golden Rules of Headings (`h1`–`h6`)

- **Single Core `<h1>` per Page**: Represents the main topic of the view (a modal `<dialog>` forms a separate scope and may hold its own `<h1>`)
- **Sequential Without Skips**: Progress strictly `<h1>` ➔ `<h2>` ➔ `<h3>`; **never** skip from `<h2>` directly to `<h4>` (returning upward from `<h3>` to a new `<h2>` is valid)
- **Semantics Over Font Size**: Never select `<h4>` just for smaller visual typography; always size headings with CSS `font-size`
- **Primary A11y Index**: WebAIM surveys show nearly **70%** of screen reader users explore a new page first by scanning its heading list

</div>
<div class="card">

### Why the HTML5 Outline Algorithm Was Retired

- **Early HTML5 Proposal**: Suggested nesting multiple `<h1>` tags inside `<section>` elements so browsers would auto-compute reduced heading levels
- **Zero Real-World Adoption**: Chrome, Firefox, Safari, and screen readers **never implemented** the algorithm — every nested `<h1>` remained level 1
- **WHATWG Resolution**: Formally removed the Document Outline Algorithm; developers must author explicit `<h1>`–`<h6>` ranks
- **Grouping Subtitles (`<hgroup>`)**: Pair a primary heading with a tagline `<p>` inside `<hgroup>` when semantically bound

</div>
</div>
<div class="callout">
<strong>Quick Console Audit:</strong> Run <code>[...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].map(h =&gt; h.tagName + ': ' + h.textContent)</code> in DevTools Console to inspect the live heading outline instantly.
</div>
</div>

<!--
Heading elements `<h1>` through `<h6>` construct the logical table of contents for a web document, enabling screen reader users to jump between sections with single keys (`H` or `1`–`6` in NVDA and JAWS). Although early HTML5 drafts proposed an automatic Document Outline Algorithm allowing reusable components to hardcode `<h1>` inside `<section>` tags, no browser or assistive technology ever shipped semantic support for it — browsers only shrank nested `<h1>` font sizes in UA stylesheets, misleading authors. WHATWG formally retired the algorithm in favor of explicit `h1`–`h6` ranks. In component frameworks, reusable card or panel components should accept a heading-level prop (e.g., `as="h2"` or `as="h3"`) to keep the document outline unbroken.
-->

---
<!-- header: '2.2 Landmarks & Text Semantics' -->

## 2.2 Inline Text Semantics (Micro-Semantics)

<div class="card-deck">

| Semantic Element | True Semantic Meaning | Common Misuse to Avoid | Canonical Example |
| :--- | :--- | :--- | :--- |
| **`<strong>`** vs `<b>` | **Importance / urgency / warning**; `<b>` draws attention without extra importance | Do not use `<strong>` merely for bold styling | `<strong>Warning:</strong> Irreversible action` |
| **`<em>`** vs `<i>` | **Stress emphasis** (alters sentence meaning); `<i>` marks terms, idioms, ship/book titles | Do not use `<i>` for icon fonts without `aria-hidden` | `Submit <em>before</em> Friday` |
| **`<mark>`** | Contextually **highlighted reference** (e.g., search query matches) | Distinct from structural importance (`<strong>`) | `Results for semantic <mark>HTML5</mark>` |
| **`<small>`** | **Side comments**: legal disclaimers, copyright notices, fine print | Never use purely to shrink font size | `<footer><small>© 2026 FCU IECS</small></footer>` |
| **`<del>` / `<ins>`** | Document revision **deletions** and **insertions** (supports `datetime`) | Conveys editorial history beyond CSS `line-through` | `Fee: <del>$50</del> <ins>Free</ins>` |
| **`<abbr title>`** | Abbreviation or acronym with full expansion in `title` | Expand specialized acronyms on first appearance | `<abbr title="HyperText Markup Language">HTML</abbr>` |
| **`<time datetime>`** | Machine-readable **ISO 8601** date, time, or duration | Enables crawlers, calendars, and parsers to read dates | `<time datetime="2026-05-15T09:30+08:00">May 15</time>` |

</div>

<!--
HTML5 redefined legacy inline formatting elements with precise semantic roles rather than purely typographic intent. `<strong>` conveys strong importance, seriousness, or urgency, whereas `<em>` encodes linguistic stress emphasis that shifts meaning depending on placement ("*I* didn't take your book" versus "I didn't take *your* book"). Meanwhile `<b>` and `<i>` represent stylistic offsets without elevated importance (keywords, taxonomic names, foreign phrases). `<time datetime="...">` bridges human-friendly relative phrasing ("Friday morning") and strict ISO 8601 machine timestamps for search engines, calendar integrations, and structured data parsers.
-->

---
<!-- header: '2.2 Landmarks & Text Semantics' -->

## 2.2 Technical Documentation, Code & Attribution Grouping

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Figures, Quotes & Code Blocks

- **`<figure>` & `<figcaption>`**: Groups self-contained diagrams, code listings, or illustrations referenced from prose; place `<figcaption>` as first or last child
- **`<blockquote>` & `<cite>`**: Extended quotations use `blockquote` with `cite="URL"`; `<cite>` marks the **title of a creative work** (book, paper, spec — not an author's name); short inline quotes use `<q>`
- **`<pre><code>`**: `<pre>` preserves whitespace and line breaks while nested `<code>` conveys code semantics; add `tabindex="0"` and `role="region"` when horizontally scrollable

</div>
<div class="card">

### Computing Micro-Semantics & Scripts

```html
<p>Press <kbd>Ctrl</kbd>+<kbd>C</kbd> in the terminal
   to print <samp>Process exited (code 130)</samp>.</p>
<p>Complexity is O(<var>n</var> log <var>n</var>);
   water is H<sub>2</sub>O and area is r<sup>2</sup>.</p>
```

| Element | Semantic Purpose |
| :--- | :--- |
| `<kbd>` | User keyboard shortcut or CLI input |
| `<samp>` | Sample output produced by a program |
| `<var>` | Mathematical variable or code identifier |
| `<sup>` / `<sub>` | True exponents, footnotes, and chemical subscripts |

</div>
</div>
<div class="callout">
<strong>Anti-Pattern Reminder:</strong> Never use <code>&lt;blockquote&gt;</code> solely for visual indentation, and do not wrap every decorative icon in <code>&lt;figure&gt;</code>; reserve <code>&lt;figure&gt;</code> for standalone, captioned, or referenced units.
</div>
</div>

<!--
HTML5 provides a specialized vocabulary for technical writing, software documentation, and academic publishing: `<code>` for source snippets, `<kbd>` for user input sequences, `<samp>` for computer output, and `<var>` for mathematical or programmatic variables. Multi-line code listings must combine `<pre>` and `<code>` because `<pre>` alone denotes preformatted plain text (such as poetry) without code semantics. Under WCAG 2.1.1 (Keyboard), any scrollable `<pre>` block (`overflow-x: auto`) needs `tabindex="0"` and an accessible region label so keyboard-only readers can focus and scroll horizontally.
-->

---
<!-- header: '2.2 Landmarks & Text Semantics' -->

## Concept Check Question (CCQ 2)

<div class="ccq-columns">
<div class="ccq-text">

A university news portal page displays 8 independent press releases, a primary site navigation bar, and a "Related Events" sidebar. Which semantic HTML5 architecture best complies with HTML-AAM landmarks and heading hierarchy rules?

- **A.** Wrap each press release in `<article>` with an `<h2>` under one `<main><h1>`, and place the sidebar in `<aside>`
- **B.** Wrap each press release in `<section>` with its own `<h1>` relying on the HTML5 outline algorithm to demote levels
- **C.** Place a separate `<main>` around every press release card, and use `<header>` inside `<footer>` for sidebar links
- **D.** Use `<div class="article">` with `<h4>` titles for compact sizing, and add `role="region"` to every paragraph block

</div>
<div class="ccq-logo">
<div class="ccq-badge-card">
<div class="ccq-badge-icon">🧭</div>
<strong>CCQ 2</strong><br>
Semantic Landmarks &amp;<br>Heading Hierarchy Rules
</div>
</div>
</div>

<!--
This question synthesizes three Section 2.2 principles: (1) each page must expose a single visible `<main>` landmark with one primary `<h1>`; (2) each independently distributable press release belongs in `<article>` with a sequential `<h2>`; and (3) a supplementary sidebar belongs in `<aside>` (mapping to `complementary`). Option B relies on the retired HTML5 Document Outline Algorithm; Option C violates the single-`<main>` cardinality rule and misuses header/footer landmarks; Option D falls back into `div`-soup, skips heading levels for styling, and floods the Accessibility Tree with noisy region roles. Therefore, A is the correct answer.
-->

---
<!-- _class: lead -->
<!-- header: '2.3 Links, Lists, Tables & Media' -->

# 2.3 Links, Lists, Breadcrumbs, Tables & Responsive Media
### Hypertext Semantics, Accessible Tabular Data & Core Web Vitals Media

> From the foundational hypertext link to responsive AVIF imagery, every structural tag shapes usability, security, and page speed.

<!--
Hypertext linking and rich media integration define the modern web platform. Section 2.3 covers URL resolution and external link security, the semantic and keyboard contract separating `<a>` from `<button>`, all three semantic list families and accessible breadcrumb patterns, simple and complex data tables with mobile scrolling strategies, and Core Web Vitals optimization across `<img>`, `srcset`, `<picture>`, `<video>`, `<audio>`, and sandboxed `<iframe>` embeds.
-->

---
<!-- header: '2.3 Links, Lists, Tables & Media' -->

## 2.3 Links (`<a href>`) Deep Dive: URLs, Protocols & External Security

<div class="card-deck">
<div class="two-columns">
<div class="card">

### URL Types & Special Schemes

| Path Form | Example | Resolution Behavior |
| :--- | :--- | :--- |
| **Absolute URL** | `https://fcu.edu.tw/news` | Full scheme + origin; required for external sites |
| **Root-Relative** | `/web/slide02.html` | Anchored to site root `/`; invariant to folder depth |
| **Relative Path** | `./demo/index.html`, `../img/a.png` | Resolved relative to current document directory |
| **Fragment Anchor** | `<a href="#faq">` | Scrolls to `id="faq"` and transfers keyboard focus |
| **Action Schemes** | `mailto:a@b.tw`, `tel:+886-4-24517250` | Launches mail client or mobile dialer |

</div>
<div class="card">

### Download, Security & Link Text Rules

```html
<!-- Force file download (same-origin or CORS/headers) -->
<a href="/files/agenda.pdf" download="FCU-2026-Agenda.pdf">
  Download Agenda PDF (1.2 MB)
</a>

<!-- External new tab: prevent Reverse Tabnabbing -->
<a href="https://html.spec.whatwg.org/"
   target="_blank" rel="noopener noreferrer">
  WHATWG HTML Spec (opens in new tab)
</a>
```

- **Self-Descriptive Link Text**: Write "Read the registration guide" — **never** generic "Click here" or "More" (screen readers extract links into an isolated list)
- **Href-less `<a>`**: Non-focusable placeholder without the `link` role

</div>
</div>
</div>

<!--
Understanding absolute, root-relative, and directory-relative URLs prevents broken assets when deploying across root domains versus subpath hosts (such as GitHub Pages `/teach/`). When opening external origins with `target="_blank"`, legacy browsers exposed `window.opener` to the destination tab, enabling Reverse Tabnabbing phishing attacks; while modern browsers implicitly enforce `noopener` on `target="_blank"`, explicitly writing `rel="noopener noreferrer"` provides defense-in-depth and strips sensitive `Referer` headers. Descriptive link text fulfills WCAG 2.4.4 (Link Purpose in Context), and indicating file formats or new-tab behavior avoids disorienting assistive technology users.
-->

---
<!-- header: '2.3 Links, Lists, Tables & Media' -->

## 2.3 Interactive Division: `<a>` (Navigation) vs `<button>` (Actions)

<div class="card-deck">

| Criterion | `<a href="...">` Link | `<button type="button">` Button | ❌ `<div onclick="...">` Anti-Pattern |
| :--- | :--- | :--- | :--- |
| **Core Semantics** | **Goes somewhere (Navigation)**: URL, anchor, download | **Does something (Action)**: modal, toggle, submit | None (`generic` in Accessibility Tree) |
| **Keyboard Activation** | **`Enter`** only (`Space` scrolls the page) | Both **`Enter` and `Space`** activate | Neither key works natively |
| **Native `Tab` Focus** | Automatically focusable when `href` is present | Automatically focusable unless `disabled` | Unfocusable by default |
| **Context Menu & UX** | Supports "Open in New Tab", "Copy Link Address" | Standard button; does not alter URL | No link affordances; invisible to voice control |
| **Inside `<form>`** | Navigates away from the form | ⚠️ Defaults to **`type="submit"`** if omitted! | Cannot participate in native form submission |

<div class="callout-warn callout">
<strong>Golden Guardrail:</strong> For every non-submit button inside a <code>&lt;form&gt;</code> (e.g., "Show Password", "Add Row", "Format Help"), <strong>always specify <code>type="button"</code></strong> to prevent accidental form submission!
</div>
</div>

<!--
"Links go places, buttons do things" captures concrete keyboard and assistive technology contracts. Keyboard users rely on `Space` to trigger buttons and `Enter` to follow links, while voice-control software distinguishes "Click Link" from "Click Button" commands. Abusing `<a href="#">` or `<a href="javascript:void(0)">` for actions pollutes session history, jumps scroll position to the top, and violates strict Content Security Policy (CSP) directives. Conversely, faking navigation with `<button onclick="location.href=...">` strips users of middle-click new-tab opening and URL previewing.
-->

---
<!-- header: '2.3 Links, Lists, Tables & Media' -->

## 2.3 Complete List Taxonomy: `<ul>`, `<ol>` & `<dl>`

<div class="card-deck">
<div class="three-columns">
<div class="card">

### 1. Unordered List `<ul>`

- Use when item **order does not alter meaning** (navigation menus, feature bullets, tag chips)
- Screen readers announce total count ("list, 5 items") for quick orientation
- **Strict Nesting Rule**: Nested `<ul>`/`<ol>` must sit **inside a parent `<li>`**, never as a direct child of `<ul>`

```html
<ul>
  <li>Front-End Core
    <ul><li>HTML5</li><li>CSS3</li></ul>
  </li>
</ul>
```

</div>
<div class="card">

### 2. Ordered List `<ol>`

- Use when **sequence matters** (procedures, rankings, breadcrumb trails)
- Native list attributes:
  - `start="5"`: custom starting index
  - `reversed`: countdown numbering
  - `type="1|a|A|i|I"`: marker style when numbering type is semantic (legal clauses)

```html
<ol start="3" reversed>
  <li>Test form validation</li>
  <li>Audit Accessibility Tree</li>
  <li>Author semantic skeleton</li>
</ol>
```

</div>
<div class="card">

### 3. Description List `<dl>`

- Ideal for **key-value metadata**, glossaries, and event specifications
- Pairs `<dt>` (term) with `<dd>` (description) in 1:1, 1:N, or N:1 groups; HTML5 allows wrapping each pair in a `<div>` for clean CSS Grid/Flex styling

```html
<dl>
  <div>
    <dt>Date</dt>
    <dd><time datetime="2026-05-15">May 15</time></dd>
  </div>
  <div>
    <dt>Venue</dt>
    <dd>FCU IECS Hall B22</dd>
  </div>
</dl>
```

</div>
</div>
</div>

<!--
Lists convey structured grouping with minimal markup overhead. Per HTML5 content models, `<ul>` and `<ol>` permit only `<li>` (plus `<script>`/`<template>`) as direct children; placing a nested `<ul>` directly inside another `<ul>` produces invalid markup and confuses screen reader nesting depth announcements. Description lists (`<dl>`) are frequently underutilized yet ideal for metadata pairs such as product specifications or conference logistics; HTML Living Standard explicitly permits wrapping `<dt>`/`<dd>` groups inside `<div>` containers so developers can apply card borders or two-column CSS Grid alignment without sacrificing `<dl>` semantics.
-->

---
<!-- header: '2.3 Links, Lists, Tables & Media' -->

## 2.3 Breadcrumb UI Pattern & Mobile Truncation Strategy

<div class="card-deck">
<div class="two-columns-64">
<div class="card">

### WAI-ARIA Canonical Breadcrumb Pattern

```html
<nav aria-label="Breadcrumb" class="breadcrumb">
  <ol>
    <li><a href="/">Home</a></li>
    <li><a href="/web/">Web Programming</a></li>
    <li><a href="/web/slides/">Lecture Slides</a></li>
    <li aria-current="page">Ch02 HTML5</li>
  </ol>
</nav>
```

```css
/* Render separators via CSS ::before so screen readers skip "/" */
.breadcrumb li + li::before {
  content: "/";
  padding-inline: 0.5rem;
  color: #64748b;
}
```

</div>
<div class="card">

### Architecture & Narrow-Screen Strategy

- **Why `<ol>` instead of `<ul>`?** Breadcrumbs encode a strict root-to-current hierarchical path
- **Distinct Landmark**: Label `<nav aria-label="Breadcrumb">` to differentiate it from primary navigation
- **Active Location**: Apply `aria-current="page"` on the current item (plain text when non-clickable)
- **Silent Separators**: Render `/` or `›` via CSS `::before` (or `aria-hidden="true"`) so screen readers do not announce "slash" repeatedly
- **📱 Mobile Narrow-Screen Strategy**: Prevent multi-line wrapping from pushing content off-screen — use **single-row horizontal scroll** or collapse to **"‹ Back to parent"**

</div>
</div>
</div>

<!--
Following the WAI-ARIA Authoring Practices Guide (APG), an accessible breadcrumb trail combines four elements: a dedicated `<nav aria-label="Breadcrumb">` landmark, an ordered `<ol>` reflecting structural hierarchy, CSS-injected (or `aria-hidden`) visual dividers so assistive technologies do not verbalize punctuation, and `aria-current="page"` on the active node. On narrow mobile viewports (360–430px wide), deep breadcrumb trails wrap onto multiple lines and consume precious above-the-fold height; collapsing intermediate items into a compact "‹ Back to parent" link or horizontal scroll strip preserves orientation while protecting viewport ergonomics.
-->

---
<!-- header: '2.3 Links, Lists, Tables & Media' -->

## 2.3 Accessible Data Table Structure (1/2): Core Semantics

<div class="card-deck">
<div class="two-columns-64">
<div class="card">

### Complete Semantic Data Table

```html
<table>
  <caption>2026 Symposium Morning Schedule</caption>
  <thead>
    <tr>
      <th scope="col">Time</th>
      <th scope="col">Keynote Topic</th>
      <th scope="col">Speaker</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th scope="row">09:30</th>
      <td>Modern Web Platform Architecture</td>
      <td>Prof. Nien-Lin Hsueh</td>
    </tr>
  </tbody>
  <tfoot>
    <tr><th scope="row" colspan="2">Total Morning</th><td>3 Hours</td></tr>
  </tfoot>
</table>
```

</div>
<div class="card">

### Four Pillars of Table Accessibility

- **`<caption>`**: Must be the **first child** of `<table>`, supplying both a visible title and an accessible name
- **Structural Sections**: Separate `<thead>` (header), `<tbody>` (one or more body groups), and `<tfoot>` (summary) so print stylesheets repeat headers across page breaks
- **`<th scope="col|row">`**: Programmatically associates headers with data cells so screen readers announce column and row headers on every `<td>`
- **Strictly for Tabular Data**: Never use `<table>` for page layout; use CSS Grid and Flexbox

</div>
</div>
</div>

<!--
Sighted readers scan tables visually across two dimensions, instantly aligning any data cell with its column and row labels. Screen readers traverse cells linearly; if a table styles `<td>` cells bold instead of using `<th>` with `scope="col"` and `scope="row"`, users hear raw values stripped of meaning. Including `<caption>` as the first child of `<table>` lets assistive technology users identify each table directly from a page's table list rather than searching preceding paragraphs.
-->

---
<!-- header: '2.3 Links, Lists, Tables & Media' -->

## 2.3 Complex Data Tables & Mobile Scroll (2/2): `colspan`, `rowspan` & `headers`/`id`

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Multi-Level Headers with `headers`/`id`

```html
<div class="table-wrap" role="region"
     aria-labelledby="tbl-score" tabindex="0">
  <table>
    <caption id="tbl-score">Team Evaluation Scores</caption>
    <colgroup>
      <col class="col-team"><col span="2" class="col-score">
    </colgroup>
    <thead>
      <tr><th id="h-team" rowspan="2">Team</th>
          <th id="h-lab" colspan="2">Lab Scores</th></tr>
      <tr><th id="h-html" headers="h-lab">HTML</th>
          <th id="h-a11y" headers="h-lab">A11y</th></tr>
    </thead>
    <tbody>
      <tr><th id="r-a" scope="row">Team A</th>
          <td headers="r-a h-lab h-html">95</td>
          <td headers="r-a h-lab h-a11y">98</td></tr>
    </tbody>
  </table>
</div>
```

</div>
<div class="card">

### Complex Tables & Mobile Best Practices

- **When to Use `headers`/`id`?** When tables contain **multi-tier merged headers** (`colspan`/`rowspan`) where `scope` alone becomes ambiguous, list all parent header `id`s on each `<td>`
- **`<colgroup>` & `<col>`**: Style entire columns cleanly (widths, zebra tints) without repeating classes on every cell
- **Accessible Mobile Horizontal Scroll**: Wrap wide tables in `overflow-x: auto` with **`tabindex="0"` + `role="region"` + `aria-labelledby`** so keyboard users can focus and scroll left/right
- **Preserve Native `<table>`**: Avoid flattening `<table>` into `<div>` grids that erase screen reader table-navigation shortcuts

</div>
</div>
</div>

<!--
When financial statements, timetables, or grading rubrics employ two or more header rows via `colspan` and `rowspan`, `scope` attributes may not convey exact multi-level lineage. Explicitly referencing header `id`s through the space-separated `headers` attribute (e.g., `headers="r-a h-lab h-html"`) guarantees screen readers announce the full context ("Team A, Lab Scores, HTML, 95"). For narrow mobile viewports, wrapping a native `<table>` inside a horizontally scrollable container with `tabindex="0"` and a named `region` role satisfies keyboard scrollability (axe-core `scrollable-region-focusable`) while keeping native row/column table semantics intact. Overriding `table` with `display: block` or `display: grid` can strip table roles in certain browser accessibility trees unless explicitly guarded.
-->

---
<!-- header: '2.3 Links, Lists, Tables & Media' -->

## 2.3 Images & Performance: `alt` Decision Tree, CLS & LCP

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 🌳 The `alt` Attribute Decision Tree

- **1. Informative Images** (photos, meaningful graphics): Write concise functional descriptions; **omit redundant phrases** like "Image of…"
- **2. Functional Images** (inside `<a>` or `<button>`): Describe the **action/destination** (`alt="Download PDF"`, not `alt="Printer icon"`)
- **3. Purely Decorative Images** (dividers, ambient flourishes): Set empty **`alt=""`** so screen readers skip them cleanly — **never omit `alt`**, or screen readers will read raw filenames!
- **4. Complex Charts** (architecture diagrams, data plots): Give a concise `alt` summary and provide full structured data in `<figcaption>` or an adjacent table

</div>
<div class="card">

### ⚡ Core Web Vitals Attributes (CLS & LCP)

- **Prevent Layout Shift (CLS)**: Declare intrinsic `width` and `height` on every `<img>` so browsers compute `aspect-ratio` and reserve exact vertical space before download (pair with CSS `height: auto`)
- **Accelerate LCP**: Add **`fetchpriority="high"`** to above-the-fold Hero images so the Preload Scanner elevates their HTTP priority
- **Never Lazy-Load Above the Fold**: **Never** put `loading="lazy"` on an LCP hero image!
- **Defer Off-Screen Images**: Apply `loading="lazy"` and `decoding="async"` only to below-the-fold imagery to save bandwidth

</div>
</div>
</div>

<!--
Image markup simultaneously impacts WCAG 1.1.1 (Non-text Content) and two critical Core Web Vitals: Cumulative Layout Shift (CLS) and Largest Contentful Paint (LCP). Omitting the `alt` attribute on a decorative image is a classic accessibility bug that forces screen readers to vocalize cryptic filenames; setting `alt=""` explicitly marks the element as presentational. On the performance side, providing intrinsic `width` and `height` enables the browser's user-agent stylesheet to reserve exact aspect-ratio geometry prior to image arrival, eliminating CLS jumps. Priority Hints (`fetchpriority="high"`) boost the LCP hero candidate in the network queue, whereas mistakenly applying `loading="lazy"` to an above-the-fold hero postpones fetching until after layout calculation, severely regressing LCP.
-->

---
<!-- header: '2.3 Links, Lists, Tables & Media' -->

## 2.3 Responsive Images: `srcset`/`sizes` & `<picture>` Art Direction

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Resolution Switching: `srcset` (`w`) + `sizes`

```html
<img src="hero-800.webp"
     srcset="hero-480.webp  480w,
             hero-800.webp  800w,
             hero-1200.webp 1200w"
     sizes="(max-width: 600px) 100vw,
            (max-width: 1024px) 80vw,
            720px"
     alt="FCU Campus Tech Symposium hero banner"
     width="1200" height="600"
     fetchpriority="high">
```

- **Browser-Driven Selection**: Accounts for viewport width, Device Pixel Ratio (2x/3x Retina), and network hints automatically
- **Zero Mobile Bloat**: A 390px phone fetches `480w`/`800w` instead of a 2 MB desktop banner

</div>
<div class="card">

### `<picture>`: Art Direction & AVIF/WebP Fallback

```html
<picture>
  <!-- 1. Square crop on narrow mobile screens (Art Direction) -->
  <source media="(max-width: 600px)"
          srcset="stage-square.avif" type="image/avif">
  <!-- 2. Next-gen codec negotiation with safe fallback -->
  <source srcset="stage-wide.avif" type="image/avif">
  <source srcset="stage-wide.webp" type="image/webp">
  <!-- 3. Mandatory fallback <img> holds alt, width, height -->
  <img src="stage-wide.jpg" alt="Main auditorium keynote stage"
       width="1200" height="675" loading="lazy">
</picture>
```

- **Division of Labor**: Same photo at multiple resolutions ➔ `<img>` + `srcset`; **different crops per breakpoint** or **AVIF ➔ WebP ➔ JPEG format fallback** ➔ `<picture>`

</div>
</div>
</div>

<!--
Responsive image markup addresses two distinct challenges. First, Resolution Switching pairs width descriptors (`480w`, `800w`, `1200w` indicating intrinsic file widths) in `srcset` with viewport conditions in `sizes`, empowering the HTML Preload Scanner to calculate `renderedWidth × DPR` and download the smallest crisp candidate before CSS even arrives. Second, `<picture>` supports Art Direction (serving a tight square crop on mobile versus a wide landscape shot on desktop) and progressive codec negotiation (delivering AVIF at 40–50% smaller byte size than JPEG, falling back cleanly to WebP and JPEG). Remember that `<picture>` is merely a selection wrapper; `alt`, `width`, `height`, `loading`, and `fetchpriority` always reside on the inner `<img>` element.
-->

---
<!-- header: '2.3 Links, Lists, Tables & Media' -->

## 2.3 Native `<video>`, `<audio>` & Sandboxed `<iframe>` Embeds

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Native Media & Captions (`<track>`)

```html
<video controls preload="metadata"
       poster="keynote-cover.webp"
       width="960" height="540">
  <source src="keynote.webm" type="video/webm">
  <source src="keynote.mp4" type="video/mp4">
  <track kind="captions" src="keynote-en.vtt"
         srclang="en" label="English" default>
  <p>Your browser lacks video support;
     <a href="keynote.mp4">download the video</a>.</p>
</video>
```

- **Autoplay Policy**: Browsers block unmuted autoplay; only `autoplay muted playsinline` works for ambient loops
- **Mandatory Captions**: `<track kind="captions">` (WebVTT) supports deaf/hard-of-hearing users and sound-off viewing
- **`<audio controls>`**: Provide text transcripts alongside podcasts or lectures

</div>
<div class="card">

### Secure & Fast `<iframe>` Embedding

```html
<iframe
  src="https://maps.example.com/embed?q=FCU"
  title="Interactive Feng Chia University campus map"
  width="600" height="400"
  loading="lazy"
  referrerpolicy="no-referrer"
  sandbox="allow-scripts allow-same-origin">
</iframe>
```

- **Mandatory `title`**: WCAG 4.1.2 requires a meaningful `title` so screen readers identify embedded frames
- **Least-Privilege `sandbox`**: Blocks scripts, forms, and popups by default, then allowlists only what is needed (never combine `allow-scripts` + `allow-same-origin` on untrusted origins!)
- **Lazy Loading**: Always apply `loading="lazy"` to off-screen maps and video embeds

</div>
</div>
</div>

<!--
Native `<video>` and `<audio>` eliminate legacy plugin dependencies. Setting `preload="metadata"` downloads only duration and dimensions rather than buffering megabytes upfront, while `poster`, `width`, and `height` preserve layout stability. Including `<track kind="captions">` WebVTT files satisfies WCAG 1.2.2 (Captions — Prerecorded). For third-party embeds (`<iframe>`), `loading="lazy"` prevents heavy external widgets (maps, video players) from degrading initial page load, and `sandbox` establishes a least-privilege security boundary preventing rogue top-level redirects or popups. Crucially, combining `allow-scripts` with `allow-same-origin` for an untrusted same-origin frame allows the embedded script to strip its own `sandbox` attribute.
-->

---
<!-- header: '2.3 Links, Lists, Tables & Media' -->

## Concept Check Question (CCQ 3)

<div class="ccq-columns">
<div class="ccq-text">

You are reviewing a product detail page featuring (1) a breadcrumb trail, (2) an above-the-fold LCP hero photo, and (3) a "Show Sizing Guide" button placed inside the purchase `<form>`. Which implementation aligns with modern HTML5 best practices?

- **A.** Use `<ul>` for the breadcrumb trail, `loading="lazy"` on the hero photo, and `<button>` without `type` for the sizing guide
- **B.** Use `<nav aria-label="Breadcrumb"><ol>` with `aria-current="page"`, `fetchpriority="high"` + `width`/`height` on hero, and `<button type="button">`
- **C.** Use `<div class="crumb">` for the breadcrumb, omit hero `width`/`height` for fluid sizing, and use `<a href="#">` for the guide
- **D.** Use `<dl>` for the breadcrumb hierarchy, `fetchpriority="low"` on the hero photo, and `<div role="button">` inside the form

</div>
<div class="ccq-logo">
<div class="ccq-badge-card">
<div class="ccq-badge-icon">⚡</div>
<strong>CCQ 3</strong><br>
Breadcrumbs, CWV Media &amp;<br>Form Button Semantics
</div>
</div>
</div>

<!--
This question evaluates three interlocking Section 2.3 guidelines: (1) an accessible breadcrumb uses `<nav aria-label="Breadcrumb"><ol>` with `aria-current="page"` on the current view; (2) an above-the-fold LCP hero image requires `fetchpriority="high"` plus intrinsic `width`/`height` (to prevent CLS) and must never use `loading="lazy"` or `fetchpriority="low"`; and (3) any non-submit action button inside a `<form>` must explicitly specify `type="button"` to avoid defaulting to `type="submit"`. Therefore, B is the correct answer.
-->

---
<!-- _class: lead -->
<!-- header: '2.4 Modern HTML5 Forms & Validation' -->

# 2.4 Modern HTML5 Forms & Built-in Validation
### Form Transport, Input Taxonomy, Mobile Ergonomics & Security Boundaries

> Forms are the highest-friction interaction surface on the web — native input semantics directly govern mobile speed, accessibility, and data quality.

<!--
Section 2.4 provides a comprehensive engineering treatment of HTML5 forms: HTTP transport (`GET` vs `POST` and `enctype`), grouping and explicit labeling, the complete `<input type>` taxonomy, selection widgets, the mobile `type`/`inputmode`/`autocomplete` triad, semantic status outputs (`<output>`, `<progress>`, `<meter>`), declarative constraint validation with `:user-invalid`, client/server security boundaries, and a hands-on interactive form and virtual keyboard simulator.
-->

---
<!-- header: '2.4 Modern HTML5 Forms & Validation' -->

## 2.4 `<form>` Anatomy: `action`, `method`, `enctype` & Labeling

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Core `<form>` Transport Attributes

- **`action`**: Target backend endpoint URL receiving form data
- **`method` (`GET` vs `POST`)**:
  - **`GET`**: Idempotent searches/filters; appends data to URL query string (`?q=html`), bookmarkable; **never send passwords or PII via `GET`**
  - **`POST`**: State mutations, sign-ins, and sensitive payloads; transmits data inside HTTP Request Body
- **`enctype` (Encoding Type)**:
  - Default `application/x-www-form-urlencoded` (text key-value pairs)
  - Mandatory **`multipart/form-data`** whenever a form includes `<input type="file">`

</div>
<div class="card">

### `<fieldset>`, `<legend>` & Explicit `<label>`

```html
<form action="/register" method="POST">
  <fieldset>
    <legend>Attendee Information</legend>
    <!-- Prefer explicit for/id binding over implicit wrapping -->
    <label for="stu-email">Campus Email (required)</label>
    <input id="stu-email" name="email" type="email"
           aria-describedby="email-hint" required>
    <p id="email-hint">Used to deliver your e-certificate.</p>
  </fieldset>
</form>
```

- **Explicit `<label for="id">`** beats implicit wrapping across voice-control tools and enables flexible CSS layouts while enlarging tap targets
- **Never replace `<label>` with `placeholder`**: placeholders vanish on input and fail contrast requirements

</div>
</div>
</div>

<!--
The `<form>` element encodes the HTTP contract between browser and server. Matching `GET` to idempotent lookups (ideally wrapped in `<search>`) and `POST` to state-changing or sensitive requests prevents credentials from leaking into browser history, proxy caches, and server access logs. Omitting `enctype="multipart/form-data"` on a file upload form is a classic failure mode where only the filename string is transmitted instead of binary file contents. On the accessibility front, `<fieldset>` with a leading `<legend>` provides group context to screen readers, explicit `<label for="id">` expands touch hit areas, and `aria-describedby` binds persistent instructions or error hints programmatically to controls.
-->

---
<!-- header: '2.4 Modern HTML5 Forms & Validation' -->

## 2.4 Text & Specialized Input Types Taxonomy (`<input type>`)

<div class="card-deck">

| `<input type>` | Semantic Role & Native Widget | Key Attributes & Pitfalls |
| :--- | :--- | :--- |
| `text` / `password` | Single-line text / masked secret entry | Pair password with `autocomplete="current-password"` or `new-password` |
| `email` / `url` | Email address / full URL with native syntax check | `email` supports `multiple`; `url` requires a scheme (`https://`) |
| `tel` / `search` | Telephone number / search input (with native clear `×`) | `tel` applies **no built-in regex** due to global format diversity |
| `number` / `range` | **Arithmetic numeric quantity** / bounded slider | `min`/`max`/`step`; ⚠️ **Never use `number` for IDs, ZIPs, or OTPs!** |
| `date` / `time` / `datetime-local` | Native calendar, clock, and local datetime pickers | Submits standardized ISO 8601 strings (`YYYY-MM-DD`) |
| `color` | Native operating system color picker | Always emits 7-character lowercase hex (`#0d9488`) |
| `file` | Local file picker (mobile camera capture support) | Use `accept=".pdf,image/*"`, `multiple`, and `enctype="multipart/form-data"` |
| `hidden` | Non-rendered payload field (e.g., CSRF token, record ID) | Hidden visually, yet **fully editable via DevTools** — not a security control |

</div>

<!--
HTML5 expanded `<input>` beyond plain text into over twenty semantic input types that degrade gracefully to `type="text"` in unsupported environments. The most frequent misuse in production forms is `type="number"` for digit-based identifiers: per specification, `type="number"` represents an arithmetic quantity (such as ticket count), so browsers strip leading zeros (`048291` becomes `48291`), allow scientific notation `e`, and increment/decrement values accidentally on mouse-wheel scroll. Structured codes (student IDs, postal codes, credit cards, OTPs) must instead use `type="text"` combined with `inputmode="numeric"` and `pattern`.
-->

---
<!-- header: '2.4 Modern HTML5 Forms & Validation' -->

## 2.4 Choice Controls: Radio, Checkbox, `<select>`, `<textarea>` & `<datalist>`

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Radios, Checkboxes & Grouped `<select>`

```html
<!-- Exclusive radio group: shared name inside fieldset -->
<fieldset>
  <legend>Lunch Preference</legend>
  <label><input type="radio" name="meal" value="std" required> Standard</label>
  <label><input type="radio" name="meal" value="veg"> Vegetarian</label>
</fieldset>

<!-- 6+ choices: use <select> with <optgroup> categories -->
<label for="track">Session Track</label>
<select id="track" name="track">
  <optgroup label="Front-End Engineering">
    <option value="html">Semantic HTML5 &amp; A11y</option>
    <option value="css">Modern CSS Layouts</option>
  </optgroup>
  <optgroup label="AI Integration">
    <option value="agent">AI-Assisted Workflows</option>
  </optgroup>
</select>
```

</div>
<div class="card">

### `<textarea>`, `<datalist>` & Selection Matrix

- **`<textarea rows="4">`**: Multi-line free text (notes, bios); has no `value` attribute — place default text between opening and closing tags
- **`<datalist>` Suggestions**: Link `<input list="dept-list">` to `<datalist id="dept-list">` to offer **autocomplete suggestions while still allowing custom entries** (unlike strict `<select>`)

| Options | Choice Type | Control | UX & A11y Rationale |
| :--- | :--- | :--- | :--- |
| **1** | Binary toggle | `checkbox` | Reversible with `Space` |
| **2–5** | Single exclusive | `radio` | Zero-click visual scanning |
| **6+** | Single exclusive | `<select>` | Conserves vertical space |
| **10+** | Free + lookup | `<datalist>` | Lightweight keyword filtering |

</div>
</div>
</div>

<!--
Choosing the right selection widget reduces interaction cost dramatically. Mutually exclusive radio buttons share a `name` attribute and support arrow-key navigation out of the box; exposing 2–5 options visibly as radios lets users scan every choice in zero clicks. Once a single-select list reaches 6 or more options, `<select>` paired with `<optgroup label="...">` prevents vertical sprawl while maintaining semantic grouping. When users should benefit from suggested presets without being restricted exclusively to them (such as university department or city name), `<datalist>` delivers zero-JavaScript filtering.
-->

---
<!-- header: '2.4 Modern HTML5 Forms & Validation' -->

## 2.4 Mobile Keyboard & Autofill Triad: `type` + `inputmode` + `autocomplete`

<div class="card-deck">

| Attribute Axis | Core Responsibility | Standard Values | Best Practices & Remedies |
| :--- | :--- | :--- | :--- |
| **`type`** | Data semantics, native validation & widget | `text`, `email`, `tel`, `url`, `password`, `search` | Use `type="text"` (not `number`) for IDs and OTPs |
| **`inputmode`** | Explicit **mobile virtual keyboard** layout | `numeric` (0–9), `decimal` (with `.`), `email` (`@`), `tel`, `search` | `type="text" inputmode="numeric"` keeps leading `0`s with a numeric keypad |
| **`autocomplete`** | Browser autofill & password manager tokens | `given-name`, `family-name`, `email`, `tel`, `organization`, `current-password`, `new-password`, **`one-time-code`** | Avoid `autocomplete="off"` on login/contact fields (browsers ignore it); `one-time-code` triggers OS SMS autofill! |
| **Identifier Hints** | Stops mobile autocorrect from mangling codes | `autocorrect="off" autocapitalize="none" spellcheck="false"` | Essential for usernames, emails, URLs, and structured IDs |

<div class="callout">
<strong>Triad in Action:</strong> 6-Digit SMS OTP ➔ <code>&lt;input type="text" inputmode="numeric" autocomplete="one-time-code" pattern="\d{6}" maxlength="6" required&gt;</code>
</div>
</div>

<!--
`type`, `inputmode`, and `autocomplete` govern three orthogonal dimensions of modern mobile-first form UX. `type` defines semantic validation and native UI controls; `inputmode` hints which soft keyboard to summon without introducing `type="number"` arithmetic side effects; and `autocomplete` exposes WHATWG autofill tokens consumed by browser profiles, password managers, and mobile OS integrations. Notably, `autocomplete="one-time-code"` enables iOS Safari and Android Chrome to detect incoming verification SMS messages and offer one-tap code insertion above the keyboard. Separating `current-password` (sign-in) from `new-password` (signup/reset) ensures password managers trigger strong password generation at the right moment.
-->

---
<!-- header: '2.4 Modern HTML5 Forms & Validation' -->

## 2.4 Semantic Output, Progress & Meter + `form="id"` Decoupling

<div class="card-deck">
<div class="two-columns">
<div class="card">

### `<output>`, `<progress>` vs `<meter>`

| Element | Semantic Purpose | Key Examples & Attributes |
| :--- | :--- | :--- |
| **`<output>`** | Live result of form calculations | Order subtotal, slider readout; links inputs via `for="a b"` |
| **`<progress>`** | **Task completion progress** moving toward 100% | File upload, multi-step wizard (`value="60" max="100"`; omit `value` for indeterminate) |
| **`<meter>`** | **Scalar measurement / gauge** within a known range | Disk usage, password strength, poll ratio (`min`, `max`, `low`, `high`, `optimum`) |

- **Clear Distinction**: Ongoing work heading to completion ➔ `<progress>`; static gauge/level reading ➔ `<meter>`

</div>
<div class="card">

### Code Example & `form="form-id"` Decoupling

```html
<!-- 1. Storage gauge (turns amber/red past high="80") -->
<label for="disk">Workspace Quota Used</label>
<meter id="disk" min="0" max="100" low="30" high="80"
       optimum="20" value="86">86%</meter>

<!-- 2. Associate external submit button via form="id" -->
<form id="reg-form" action="/register" method="POST">
  <label for="qty">Tickets</label>
  <input id="qty" type="range" min="1" max="5" value="2">
  <output name="total" for="qty">NT$ 400</output>
</form>

<!-- Works even inside a sticky footer outside <form> -->
<button type="submit" form="reg-form">Confirm Registration</button>
```

</div>
</div>
</div>

<!--
HTML5 provides three dedicated semantic elements for live computation and status visualization. `<output>` maps implicitly to ARIA `status` (`aria-live="polite"`), allowing assistive technologies to announce updated totals cleanly when users adjust form inputs. Although `<progress>` and `<meter>` both render horizontal bars by default, `<progress>` represents task completion over time (supporting an indeterminate state when `value` is omitted), whereas `<meter>` represents a bounded scalar gauge whose `low`, `high`, and `optimum` thresholds allow browsers to color-code optimal, suboptimal, and critical ranges automatically. Meanwhile, the `form="target-id"` attribute decouples any input or submit button from DOM ancestry, allowing sticky action bars or dialog footers to submit forms cleanly without awkward wrapper restructuring.
-->

---
<!-- header: '2.4 Modern HTML5 Forms & Validation' -->

## 2.4 Built-in Constraint Validation & `:user-invalid` UX

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Zero-JS Declarative Constraints

| Attribute | Validation Rule |
| :--- | :--- |
| `required` | Boolean constraint forbidding empty/unchecked values |
| `minlength` / `maxlength` | Minimum and maximum character count |
| `min` / `max` / `step` | Numeric/date bounds and increment interval |
| `pattern` | Full-string Regex (implicitly anchored as `^(?:...)$`) |

```html
<label for="sid">Student ID (1 uppercase + 7 digits)</label>
<input id="sid" name="sid" type="text"
       pattern="[A-Z]\d{7}" maxlength="8"
       autocomplete="off" required>
```

</div>
<div class="card">

### CSS `:user-invalid` vs Legacy `:invalid`

```css
/* ❌ Legacy :invalid marks blank required fields red on load! */
/* ✅ Modern :user-invalid waits until user interacts */
input:user-invalid {
  border-color: #dc2626;
  background-color: #fef2f2;
}
input:user-valid {
  border-color: #0d9488;
}
```

- **Baseline Widely Available**: Supported across modern Chrome, Firefox, and Safari
- **Respectful Timing**: Highlights validation errors only after the user edits and blurs the field or attempts submission — eliminating premature red-border anxiety

</div>
</div>
</div>

<!--
HTML5 Constraint Validation lets browsers enforce structural field rules declaratively. Two nuances deserve attention: first, `pattern` runs in JavaScript's `v` (Unicode sets) mode with implicit start/end anchors (`^(?:pattern)$`), and empty values bypass `pattern` unless `required` is also present. Second, styling invalid states with raw `:invalid` historically caused newly opened forms to flash red borders before the user typed a single character; modern CSS Selectors Level 4 `:user-invalid` and `:user-valid` solve this UX flaw natively by deferring error styling until meaningful user interaction occurs.
-->

---
<!-- header: '2.4 Modern HTML5 Forms & Validation' -->

## 2.4 Security Boundary: Client Validation = UX, Server = Security

<div class="card-deck">
<div class="flow-strip">
  <div class="flow-node"><strong>Layer 1: HTML5 Constraints</strong>Instant feedback, zero round-trips (UX only)</div>
  <div class="flow-arrow">➔</div>
  <div class="flow-node"><strong>Layer 2: ValidityState API</strong>Actionable error copy &amp; focus guidance</div>
  <div class="flow-arrow">➔</div>
  <div class="flow-node"><strong>Layer 3: Server Validation</strong>Authoritative security gate (Mandatory)</div>
</div>

<div class="two-columns">
<div class="card">

### Why Client HTML Constraints Never Equal Security

- **Trivial DevTools Bypass**: Anyone can press `F12` to delete `required`, `pattern`, `maxlength`, or add `novalidate` to `<form>`
- **Direct HTTP Requests**: Attackers bypass the browser altogether with `curl`, Postman, or scripts to send malformed types, negative prices, or injection payloads
- **Security Law**: Client-side HTML/JS validation strictly optimizes **User Experience (UX)**; every type, bound, authorization, and sanitization check must be enforced again on the **server**

</div>
<div class="card">

### Custom Errors & Proper Use of `novalidate`

```js
const sidInput = document.getElementById('sid');
sidInput.addEventListener('invalid', () => {
  if (sidInput.validity.patternMismatch) {
    sidInput.setCustomValidity('Use 1 uppercase letter + 7 digits');
  }
});
// Critical: clear on input, otherwise field stays stuck invalid!
sidInput.addEventListener('input', () => {
  sidInput.setCustomValidity('');
});
```

- **`<form novalidate>`**: Use only when replacing native browser tooltips with custom accessible error summaries (`aria-live`) driven by JS `checkValidity()`

</div>
</div>
</div>

<!--
Conflating client-side validation with application security is a classic vulnerability pattern (OWASP Top 10: Insecure Design & Improper Input Validation). Because the browser executes inside an untrusted client environment, every HTML attribute (`pattern`, `maxlength`, `readonly`, `disabled`, `hidden`) and JavaScript check can be trivially bypassed via DevTools or direct HTTP requests. Sound architecture separates responsibilities cleanly: client-side HTML5 constraints plus the ValidityState API (`checkValidity()`, `reportValidity()`, `validity`, `setCustomValidity()`) guide legitimate users instantly with clear recovery instructions, while the backend treats every incoming payload as untrusted and re-validates all schemas, business invariants, and permissions authoritatively.
-->

---
<!-- header: '2.4 Modern HTML5 Forms & Validation' -->

## Interactive Simulator: Form Input, Mobile Keyboard & Validation

<div class="web-lab-stage" id="ch02-form-lab">
  <div class="web-lab-toolbar">
    <button type="button" class="web-lab-btn is-active" data-preset="email" aria-pressed="true">📧 Email</button>
    <button type="button" class="web-lab-btn" data-preset="otp" aria-pressed="false">🔐 6-Digit OTP</button>
    <button type="button" class="web-lab-btn" data-preset="phone" aria-pressed="false">📱 Phone</button>
    <button type="button" class="web-lab-btn" data-preset="password" aria-pressed="false">🔑 Password</button>
    <button type="button" class="web-lab-btn" data-preset="sid" aria-pressed="false">🎓 Student ID</button>
    <span class="web-lab-badge" data-role="form-kbd-badge">⌨️ Email Keyboard (@ / .)</span>
  </div>
  <div class="web-lab-grid-55">
    <div class="web-lab-panel">
      <h3>🧪 Live Input &amp; Browser Constraint Validation</h3>
      <label for="ch02-live-input" data-role="form-label" style="font-size:14.5px;font-weight:700;color:#134e4a;">Campus Email (required)</label>
      <input id="ch02-live-input" class="web-lab-input" data-role="form-input" type="email" inputmode="email" autocomplete="email" placeholder="student@fcu.edu.tw" required>
      <div style="font-size:12.5px;color:#475569;" data-role="form-hint">Type any value or click a sample button to watch live browser ValidityState flags update.</div>
      <div style="display:flex;flex-wrap:wrap;gap:6px;">
        <button type="button" class="web-lab-btn" data-action="fill-valid" style="padding:4px 10px;font-size:12.5px;">✅ Valid Sample</button>
        <button type="button" class="web-lab-btn" data-action="fill-invalid" style="padding:4px 10px;font-size:12.5px;">❌ Invalid Sample</button>
        <button type="button" class="web-lab-btn" data-action="fill-clear" style="padding:4px 10px;font-size:12.5px;">🧹 Clear</button>
      </div>
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 10px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:7px;">
        <span style="font-size:13px;font-weight:700;color:#334155;">input.checkValidity()</span>
        <span class="web-lab-badge is-warn" data-role="form-valid-badge">⚠️ Empty (valueMissing)</span>
      </div>
      <div class="web-lab-console" data-role="form-validity" style="font-size:12px;padding:8px 10px;">validity = { valueMissing: true, typeMismatch: false, patternMismatch: false, tooShort: false, valid: false }</div>
    </div>
    <div class="web-lab-panel">
      <h3>📱 HTML5 Attribute Triad &amp; Mobile Virtual Keyboard</h3>
      <div class="web-lab-console" data-role="form-code" style="font-size:12.5px;padding:8px 10px;">&lt;input type="email" inputmode="email"
       autocomplete="email"
       autocapitalize="none" required&gt;</div>
      <div style="border:1.5px solid #cbd5e1;border-radius:9px;padding:8px 10px;background:#f1f5f9;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
          <span style="font-size:12px;font-weight:700;color:#334155;" data-role="kbd-title">Mobile Keyboard: Email Layout</span>
          <span class="web-lab-badge" style="font-size:11px;" data-role="kbd-autofill">Autofill: email</span>
        </div>
        <div data-role="kbd-keys" style="display:flex;flex-direction:column;gap:4px;"></div>
      </div>
      <div style="padding:7px 10px;background:#f0fdfa;border:1px solid #99f6e4;border-left:4px solid #0d9488;border-radius:7px;font-size:12.5px;color:#134e4a;margin-top:auto;" data-role="form-why">
        💡 Combining type="email", inputmode="email", and autocomplete="email" surfaces @/. keys and enables one-tap address autofill.
      </div>
    </div>
  </div>
</div>

<!--
This interactive simulator lets students test the browser's native HTML5 Constraint Validation API (`input.checkValidity()` and live `ValidityState` flags) while inspecting how `type`, `inputmode`, `autocomplete`, and `pattern` reshape the mobile virtual keyboard across five real-world presets (Email, 6-Digit OTP, Phone, New Password, and Student ID Regex). In particular, switching to the OTP preset demonstrates why leading-zero codes such as `048291` require `type="text" inputmode="numeric" autocomplete="one-time-code"` instead of `type="number"`, while instant valid/invalid sample buttons allow instructors to showcase `valueMissing`, `typeMismatch`, `patternMismatch`, and `tooShort` live during lectures.
-->

---
<!-- header: '2.4 Modern HTML5 Forms & Validation' -->

## Concept Check Question (CCQ 4)

<div class="ccq-columns">
<div class="ccq-text">

An engineer designs a 6-digit SMS verification code (OTP) input inside a login `<form>` where codes may start with `0` (e.g., `048291`). Which markup and validation strategy is both user-friendly on mobile and secure?

- **A.** Use `<input type="number" autocomplete="off">` with `method="GET"` so mobile devices open a numeric keypad and cache codes
- **B.** Use `<input type="password" inputmode="email">` and rely solely on HTML `pattern="\d{6}"` so the backend can skip checking
- **C.** Use `<input type="text" inputmode="numeric">` with `pattern="\d{6}"`, and trust `required` because DevTools cannot alter HTML
- **D.** Use `<input type="text" inputmode="numeric" autocomplete="one-time-code" pattern="\d{6}">` via `POST`, and re-validate on the server

</div>
<div class="ccq-logo">
<div class="ccq-badge-card">
<div class="ccq-badge-icon">🔐</div>
<strong>CCQ 4</strong><br>
Mobile Input Triad &amp;<br>Validation Security Boundary
</div>
</div>
</div>

<!--
This question integrates Section 2.4's mobile input triad, HTTP method semantics, and validation security boundary. A leading-zero OTP must use `type="text"` (not `type="number"`, which strips leading zeros and allows `e`), paired with `inputmode="numeric"` for a clean 0–9 mobile keypad and `autocomplete="one-time-code"` for OS-level SMS autofill. Authentication payloads require `method="POST"` rather than `GET` to prevent credential leakage into URLs and logs, and server-side validation remains mandatory because client HTML constraints are trivially bypassed in DevTools or via direct HTTP requests. Therefore, D is the correct answer.
-->

---
<!-- _class: lead -->
<!-- header: '2.5 Native Overlays, Focus & A11y' -->

# 2.5 Native Interactive Overlays, Focus Management & Accessibility
### `<dialog>`, `[popover]`, Exclusive `<details>`, `inert` & WAI-ARIA

> Modern HTML Living Standard brings modals, popovers, accordions, and focus isolation straight into the browser engine — retiring hundreds of lines of brittle custom JavaScript.

<!--
Historically, building accessible modal dialogs, menus, and accordions required complex JavaScript libraries to handle focus trapping, `z-index` stacking contexts, outside-click dismissal, and background inertness. Recent additions to the HTML Living Standard — native `<dialog>`, the Popover API, mutually exclusive `<details name="...">`, and the global `inert` attribute — delegate these mechanics directly to the browser. Section 2.5 details each primitive's contract, compares them in a decision matrix, offers a live interactive sandbox, and concludes with keyboard focus management and WAI-ARIA principles.
-->

---
<!-- header: '2.5 Native Overlays, Focus & A11y' -->

## 2.5 Native Modal `<dialog>`: `.showModal()`, `::backdrop` & `.returnValue`

<div class="card-deck">
<div class="two-columns-64">
<div class="card">

### Declarative Close & `.returnValue`

```html
<button type="button" id="open-btn">View Guidelines</button>

<dialog id="notice-dialog" closedby="any"
        aria-labelledby="dlg-title">
  <h1 id="dlg-title">Symposium Check-in Notice</h1>
  <p>Please bring your student ID before 09:00.</p>
  <form method="dialog">
    <button value="cancel">Close</button>
    <button value="accept" autofocus>Got It</button>
  </form>
</dialog>
```

```js
openBtn.addEventListener('click', () => dlg.showModal());
dlg.addEventListener('close', () => {
  console.log(dlg.returnValue); // "accept" or "cancel"
  dlg.returnValue = '';         // clear stale value for next Esc
});
```

</div>
<div class="card">

### `.showModal()` vs `.show()` & 5 Free Guarantees

- **`.showModal()` (Modal) vs `.show()` (Non-Modal)**: Only `.showModal()` promotes to the **Top Layer**, paints `::backdrop`, and marks background content **`inert`**
- **End of `z-index` Wars**: Top Layer renders above every stacking context automatically
- **Automatic Focus & `Esc`**: Traps keyboard focus inside, dismisses on `Esc`, and **restores focus to the trigger button** on close
- **Light-Dismiss**: `closedby="any"` adds native backdrop-click dismissal; style the overlay via `::backdrop`
- **No Redundant ARIA**: Never add `role="dialog"` or `aria-modal` to native `<dialog>`

</div>
</div>
</div>

<!--
Opening a native `<dialog>` via `.showModal()` delegates the hardest WAI-ARIA modal dialog requirements directly to the browser engine: Top Layer promotion (immune to ancestor `overflow: hidden` and `z-index`), automatic background `inert` locking, `::backdrop` rendering, focus containment, `Esc` handling, and focus restoration upon closure. Submitting a `<form method="dialog">` closes the modal without network navigation and records the clicked button's `value` on `dialog.returnValue` (resetting `returnValue = ''` in the `close` listener ensures a subsequent `Esc` dismissal does not report a stale action). Avoid `.show()` for blocking dialogs because it remains non-modal without backdrop or focus isolation; for non-modal floating layers, prefer `[popover]`.
-->

---
<!-- header: '2.5 Native Overlays, Focus & A11y' -->

## 2.5 Native Non-Modal `[popover]`: Zero-JS Tooltips & Menus

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Declarative Zero-JS Popover Pattern

```html
<!-- popovertarget wires button to popover with ZERO JS -->
<button type="button" popovertarget="help-tip">
  ℹ️ Student ID Format
</button>

<div id="help-tip" popover="auto">
  <h3>FCU Student ID Rule</h3>
  <p>Enter 1 uppercase letter + 7 digits (e.g., D1234567).</p>
  <button type="button" popovertarget="help-tip"
          popovertargetaction="hide">Got It</button>
</div>
```

- **`popovertargetaction`**: Supports `toggle` (default), `show`, and `hide` declaratively
- **Top Layer Rendering**: Never clipped by parent cards with `overflow: hidden`

</div>
<div class="card">

### `popover="auto"` vs `popover="manual"`

| Capability | `popover="auto"` (Default) | `popover="manual"` |
| :--- | :--- | :--- |
| **Outside-Click Light Dismiss** | ✅ Automatic | ❌ Must close explicitly |
| **`Esc` Key Dismissal** | ✅ Automatic | ❌ Does not auto-close |
| **Auto-Closes Sibling Popovers** | ✅ One `auto` at a time | ❌ Can stack concurrently |
| **Best Use Cases** | Dropdown menus, format tips, action sheets | Persistent toasts, floating toolbars |

<div class="callout" style="margin-top:8px; font-size:15.5px;">
<strong>Key Rule:</strong> <code>[popover]</code> is inherently <strong>non-modal</strong> (background remains clickable); never call <code>showModal()</code> on an element carrying the <code>popover</code> attribute!
</div>

</div>
</div>
</div>

<!--
The Popover API reached Baseline Newly Available in January 2025 across Chrome, Edge, Firefox, and Safari. It cleanly solves non-modal floating UI layers — menus, help cards, and teaching tips — without global click listeners or fragile `z-index` hacks. Simply wiring `<button popovertarget="id">` to a `<div id="..." popover="auto">` gives Top Layer elevation, light-dismiss on outside click or `Esc`, and mutual exclusivity with other `auto` popovers in zero lines of JavaScript. Combined with CSS Anchor Positioning (covered in Ch03), popovers can tether effortlessly to their trigger button without layout libraries.
-->

---
<!-- header: '2.5 Native Overlays, Focus & A11y' -->

## 2.5 Native Disclosures & Exclusive Accordions: `<details>` + `<summary>`

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Zero-JS Exclusive Accordion (`name`)

```html
<section aria-labelledby="faq-heading">
  <h2 id="faq-heading">Frequently Asked Questions</h2>

  <!-- Shared name enforces one-open-at-a-time accordion -->
  <details name="symposium-faq" open>
    <summary>Is a digital certificate provided?</summary>
    <p>Yes, attendees receive a PDF certificate by email.</p>
  </details>
  <details name="symposium-faq">
    <summary>Are power outlets and Wi-Fi available?</summary>
    <p>Every seat in IECS Hall has power and campus Wi-Fi.</p>
  </details>
</section>
```

</div>
<div class="card">

### Built-in Superpowers & Common Pitfall

- **Native Find-in-Page (`Ctrl/Cmd+F`)**: Hidden content inside `<details>` uses `hidden=until-found` behavior — searching hidden text **automatically expands** the matching panel (impossible with JS `display: none`)
- **State Hooks**: Style expanded panels via `details[open]`, customize icons via `summary::marker`, and listen to the `toggle` event if analytics are needed
- **Exclusivity Trade-Off**: Shared `name` (Baseline Sep 2024) enforces exclusive accordions; omit `name` whenever users benefit from comparing multiple expanded sections side by side
- **⚠️ Never Nest Headings Inside `<summary>`**: `<summary>` exposes a `button` role, causing screen readers to strip heading semantics from nested `<h3>` elements

</div>
</div>
</div>

<!--
`<details>` and `<summary>` provide native inline disclosure semantics with built-in keyboard (`Enter`/`Space`) toggling and automatic expanded-state reporting. A major usability advantage over hand-rolled `display: none` accordions is native integration with browser Find-in-Page (`Ctrl/Cmd+F`), which automatically opens collapsed `<details>` blocks when a search query matches hidden text inside them. Giving sibling `<details>` elements a shared `name` attribute turns them into a zero-JavaScript exclusive accordion (analogous to radio button grouping). Keep `<summary>` content phrased cleanly as plain text — never nest `<h2>`/`<h3>` headings or secondary interactive buttons inside `<summary>`.
-->

---
<!-- header: '2.5 Native Overlays, Focus & A11y' -->

## 2.5 Overlay Decision Matrix: `<dialog>` vs `[popover]` vs `<details>`

<div class="card-deck">

| Dimension | `<dialog>` (`.showModal()`) | `[popover="auto"]` | `<details>` / `<summary>` |
| :--- | :--- | :--- | :--- |
| **Modality** | **Modal**: blocks underlying page | **Non-modal**: background stays live | **Inline disclosure**: part of flow |
| **Render Layer** | Browser **Top Layer** + `::backdrop` | Browser **Top Layer** (no backdrop) | Normal document layout flow |
| **Keyboard Focus** | Automatic **focus trap** + restore | Standard `Tab` order (no trap) | Standard `Tab` order |
| **Dismissal** | `Esc`, `<form method="dialog">`, `closedby="any"` | Outside click (light-dismiss), `Esc`, trigger | Toggle `<summary>` or open peer `name` |
| **`Ctrl+F` Find-in-Page** | ❌ Hidden until opened | ❌ Hidden until opened | ✅ **Auto-expands on match** |
| **JavaScript Needed** | Minimal 1 line (`.showModal()`) | **0 lines** (`popovertarget`) | **0 lines** (including `name`) |
| **📱 Mobile Pattern** | Confirmations, login, **Bottom Sheet** | Menus, tooltips, filter popovers | FAQs, legal terms, advanced options |

<div class="callout">
<strong>Selection Rule of Thumb:</strong> Must block until answered ➔ <code>&lt;dialog&gt;.showModal()</code>; transient floating aid ➔ <code>[popover]</code>; searchable inline foldout ➔ <code>&lt;details&gt;</code>.
</div>
</div>

<!--
Selecting the wrong overlay primitive harms both UX and accessibility: rendering a destructive confirmation inside `popover="auto"` lets users accidentally click through or tab out to the underlying page, while forcing a tiny field hint into a modal `<dialog>` abruptly disrupts data entry. This decision matrix compares all three HTML Living Standard primitives across modality, render layer, focus handling, dismissal, Find-in-Page discoverability, and mobile ergonomics. On mobile screens, styling a modal `<dialog>` docked to the bottom viewport edge yields a fully accessible native Bottom Sheet with Top Layer promotion, `inert` background, and `Esc`/back dismissal built in.
-->

---
<!-- header: '2.5 Native Overlays, Focus & A11y' -->

## Interactive Sandbox: Live `<dialog>`, `[popover]` & `<details name>`

<div class="web-lab-stage" id="ch02-overlay-lab">
  <div class="three-columns">
    <div class="web-lab-panel">
      <h3>1. &lt;dialog&gt; Modal</h3>
      <div style="font-size:13.5px;color:#475569;">Opens a simulated modal backdrop, sets background <code>inert</code>, and captures button <code>value</code>.</div>
      <div style="position:relative;min-height:142px;border:1.5px dashed #cbd5e1;border-radius:8px;padding:10px;background:#f8fafc;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:8px;overflow:hidden;">
        <div data-role="dlg-bg-content" style="text-align:center;transition:opacity 0.15s ease;">
          <div style="font-size:12.5px;color:#64748b;margin-bottom:6px;">Underlying Page Shell</div>
          <button type="button" class="web-lab-btn is-active" data-action="dlg-open">🪟 Open showModal()</button>
        </div>
        <div data-role="dlg-backdrop" hidden style="position:absolute;inset:0;background:rgba(15,23,42,0.58);display:none;align-items:center;justify-content:center;padding:10px;z-index:15;">
          <div role="dialog" aria-modal="true" aria-label="Registration confirmation dialog" style="background:#ffffff;border:2px solid #0d9488;border-radius:9px;padding:10px 12px;width:92%;box-shadow:0 10px 24px rgba(15,23,42,0.3);text-align:left;">
            <div style="font-size:14px;font-weight:700;color:#134e4a;margin-bottom:4px;">Confirm Registration?</div>
            <div style="font-size:12px;color:#475569;margin-bottom:8px;">Press Esc or pick an action below</div>
            <div style="display:flex;justify-content:flex-end;gap:6px;">
              <button type="button" class="web-lab-btn" data-action="dlg-choice" data-val="cancel" style="padding:4px 9px;font-size:12.5px;">Cancel</button>
              <button type="button" class="web-lab-btn is-active" data-action="dlg-choice" data-val="confirm" style="padding:4px 9px;font-size:12.5px;">Confirm</button>
            </div>
          </div>
        </div>
      </div>
      <div class="web-lab-console" data-role="dlg-readout" style="font-size:12.5px;padding:7px 10px;">dialog.returnValue = "(not opened)"</div>
      <div style="display:flex;flex-wrap:wrap;gap:5px;margin-top:auto;">
        <span class="web-lab-badge">Focus Trap: YES</span>
        <span class="web-lab-badge">Esc: YES</span>
        <span class="web-lab-badge is-warn">JS: 1 line</span>
      </div>
    </div>
    <div class="web-lab-panel">
      <h3>2. [popover] Non-Modal</h3>
      <div style="font-size:13.5px;color:#475569;">Non-blocking floating overlay; clicking outside triggers automatic light-dismiss.</div>
      <div style="position:relative;min-height:142px;border:1.5px dashed #cbd5e1;border-radius:8px;padding:10px;background:#f8fafc;display:flex;flex-direction:column;gap:8px;">
        <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;">
          <button type="button" class="web-lab-btn is-active" data-action="pop-toggle" aria-expanded="false" style="padding:5px 10px;font-size:13px;">ℹ️ ID Format Tip</button>
          <button type="button" class="web-lab-btn" data-action="pop-bg-ping" style="padding:5px 9px;font-size:12.5px;">Bg Btn (<span data-role="pop-bg-count">0</span>)</button>
        </div>
        <div style="font-size:12px;color:#64748b;">While open, click "Bg Btn" or empty space to verify non-modal light-dismiss.</div>
        <div data-role="pop-panel" hidden style="position:absolute;top:48px;left:10px;right:10px;z-index:20;background:#ffffff;border:2px solid #0284c7;border-radius:8px;padding:9px 11px;box-shadow:0 10px 24px rgba(15,23,42,0.18);">
          <div style="font-size:13px;font-weight:700;color:#0369a1;margin-bottom:3px;">popover="auto" Helper</div>
          <div style="font-size:12.5px;color:#334155;">Use 1 uppercase letter + 7 digits (<code>D1234567</code>). Click outside to dismiss!</div>
        </div>
      </div>
      <div class="web-lab-console" data-role="pop-readout" style="font-size:12.5px;padding:7px 10px;">popover state = "closed"</div>
      <div style="display:flex;flex-wrap:wrap;gap:5px;margin-top:auto;">
        <span class="web-lab-badge">Focus Trap: NO</span>
        <span class="web-lab-badge">Light-Dismiss: YES</span>
        <span class="web-lab-badge">JS: 0 lines</span>
      </div>
    </div>
    <div class="web-lab-panel">
      <h3>3. &lt;details name&gt; Accordion</h3>
      <div style="font-size:13.5px;color:#475569;">Shared <code>name="ch02-faq"</code> auto-closes Q1 the moment you expand Q2.</div>
      <div role="group" aria-label="Native exclusive accordion demo" data-role="faq-group" style="display:flex;flex-direction:column;gap:6px;min-height:142px;">
        <details name="ch02-faq" open style="border:1px solid #cbd5e1;border-radius:7px;padding:6px 9px;background:#f8fafc;font-size:13px;">
          <summary style="cursor:pointer;font-weight:700;color:#134e4a;">Q1. Is a certificate provided?</summary>
          <p style="margin:5px 0 0 0;color:#334155;font-size:12.5px;line-height:1.4;">Yes, digital certificates are issued post-event.</p>
        </details>
        <details name="ch02-faq" style="border:1px solid #cbd5e1;border-radius:7px;padding:6px 9px;background:#f8fafc;font-size:13px;">
          <summary style="cursor:pointer;font-weight:700;color:#134e4a;">Q2. Should I bring a laptop?</summary>
          <p style="margin:5px 0 0 0;color:#334155;font-size:12.5px;line-height:1.4;">Power and Wi-Fi are provided; laptops recommended.</p>
        </details>
        <details name="ch02-faq" style="border:1px solid #cbd5e1;border-radius:7px;padding:6px 9px;background:#f8fafc;font-size:13px;">
          <summary style="cursor:pointer;font-weight:700;color:#134e4a;">Q3. Does Ctrl+F find hidden text?</summary>
          <p style="margin:5px 0 0 0;color:#334155;font-size:12.5px;line-height:1.4;">Yes! Browsers auto-expand matching hidden items.</p>
        </details>
      </div>
      <div class="web-lab-console" data-role="faq-readout" style="font-size:12.5px;padding:7px 10px;">open item = "Q1" (name="ch02-faq")</div>
      <div style="display:flex;flex-wrap:wrap;gap:5px;margin-top:auto;">
        <span class="web-lab-badge">Inline Disclosure</span>
        <span class="web-lab-badge">Auto Ctrl+F</span>
        <span class="web-lab-badge">JS: 0 lines</span>
      </div>
    </div>
  </div>
  <div class="callout" style="padding:9px 14px;font-size:15px;">
    <strong>Comparison Takeaway:</strong> Use <code>&lt;dialog&gt;.showModal()</code> for blocking decisions, <code>[popover]</code> for non-modal transient hints, and native <code>&lt;details&gt;</code> for inline disclosures.
  </div>
</div>

<!--
This interactive sandbox contrasts the behavioral contracts of the three core HTML Living Standard overlay and disclosure primitives side by side. First, modal `<dialog>` activated via `.showModal()` renders in the browser Top Layer, marks underlying content `inert`, traps keyboard focus, and records form button submissions in `dialog.returnValue` (simulated inside the card stage here so it scales cleanly within the slide viewport). Second, `popover="auto"` provides a non-modal floating layer with built-in light-dismiss on outside clicks or `Esc` while preserving background interactivity and standard Tab order. Third, grouped `<details name="ch02-faq">` elements (Baseline Newly Available since September 2024) deliver zero-JavaScript exclusive accordion behavior while keeping collapsed content discoverable via browser Find-in-Page (`Ctrl/Cmd+F`).
-->

---
<!-- header: '2.5 Native Overlays, Focus & A11y' -->

## 2.5 Keyboard Focus Management, `tabindex` & Global `inert`

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Natural DOM Order & `tabindex` Values

| `tabindex` | Focus Behavior | Engineering Guideline |
| :--- | :--- | :--- |
| **`0`** | Inserts element in **natural DOM `Tab` order** | Use for scrollable containers (`<pre>`, table wrappers) or rare custom widgets |
| **`-1`** | Excluded from `Tab`, focusable via **JS `.focus()`** or anchors | Error summary headings, skip-link targets (`<main id="main" tabindex="-1">`) |
| **`≥ 1` (Positive)** | Jumps ahead of all `0` and native controls | ❌ **Strictly Forbidden!** Fractures page navigation and breaks maintenance |

- **Match Visual & DOM Order**: Never reorder interactive controls arbitrarily via CSS `order` or `flex-direction: row-reverse`, which causes erratic visual focus jumps

</div>
<div class="card">

### Global `inert`: One-Attribute Subtree Isolation

```html
<!-- Freeze entire background shell while a drawer is open -->
<div id="page-shell" inert>
  <header>...</header>
  <main>...</main>
</div>

<!-- Keep off-screen collapsed drawer inert so Tab never enters it -->
<aside id="drawer" inert>
  <nav>...</nav>
</aside>
```

- **Four Guarantees in One Boolean Attribute**: Disables pointer clicks, removes subtree from `Tab` order, hides subtree from Accessibility Tree, and excludes it from Find-in-Page
- **Visual Cue**: Pair visible inert panels with `[inert] { opacity: 0.45; }`

</div>
</div>
</div>

<!--
Keyboard operability (WCAG 2.1.1) benefits both assistive-technology users and keyboard-centric power users. Relying on natural DOM source order is paramount: introducing even a single positive `tabindex="1"` hijacks the tab sequence away from the header and forces unexpected jumps across the page. Meanwhile, `tabindex="-1"` enables programmatic focus transitions (such as moving focus to a form error summary or to `<main>` after clicking a "Skip to Main Content" link). The global `inert` attribute (Baseline Widely Available) eliminates the notorious off-canvas drawer bug where keyboard users accidentally tabbed into buttons hidden off-screen via `transform: translateX(-100%)`: marking the inactive subtree `inert` cleanly isolates it from pointer, keyboard, find-in-page, and screen reader interaction.
-->

---
<!-- header: '2.5 Native Overlays, Focus & A11y' -->

## 2.5 WAI-ARIA Principles & WCAG 2.2 AA Quick Checklist

<div class="card-deck">
<div class="two-columns">
<div class="card">

### First Rule of WAI-ARIA & Three Pillars

> "If you can use a native HTML element or attribute with the semantics and behavior you require **already built in**, do so instead of repurposing a generic element with ARIA."

- **Roles**: Declare what an element is (never duplicate native roles like `<nav role="navigation">`)
- **States**: Dynamic runtime values — `aria-expanded="true|false"`, `aria-selected`, `aria-invalid`
- **Properties**: Structural relationships —
  - `aria-label` / `aria-labelledby` (accessible name)
  - `aria-describedby` (persistent help & error messages)
  - `aria-controls`, `aria-current="page"`
  - `aria-live="polite"` (non-interrupting status) vs `assertive` (urgent alerts)

</div>
<div class="card">

### WCAG 2.2 AA Front-End Quick Checklist

| Audit Axis | AA Minimum Bar | HTML / CSS Execution |
| :--- | :--- | :--- |
| **Color Contrast** | Body text ≥ **4.5:1**; large text ≥ **3:1** | Verify live in DevTools Color Picker |
| **Focus Visibility** | Clear, unobscured keyboard focus ring | Never `outline: none`; style `:focus-visible` |
| **Target Size** | Interactive controls ≥ **24×24 CSS px** (44px ideal) | Pair controls with explicit `<label for>` |
| **Landmarks & Outline** | Single `<main>`, sequential `h1`–`h6`, `<title>` | Inspect DevTools Accessibility Tree |
| **Keyboard Flow** | Complete task with zero mouse & no traps | Test `Tab`, `Shift+Tab`, `Enter`, `Space`, `Esc` |

</div>
</div>
</div>

<!--
WAI-ARIA exists to express dynamic widget semantics absent from native HTML (such as tree grids, comboboxes, or asynchronous `aria-live` status regions), not to rebuild buttons out of `<div>` tags. As the accessibility maxim warns, "No ARIA is better than bad ARIA": adding `role="button"` promises button behavior to screen readers without providing keyboard activation or focusability. Proper ARIA usage supplements native HTML with dynamic state (`aria-expanded`), active indicators (`aria-current="page"`), and polite live announcements (`aria-live="polite"` for search counts or save confirmations). The right-hand checklist highlights five high-impact WCAG 2.2 Level AA criteria, including Target Size Minimum (SC 2.5.8, ≥ 24×24 CSS px) and Focus Not Obscured (SC 2.4.11).
-->

---
<!-- header: '2.5 Native Overlays, Focus & A11y' -->

## Concept Check Question (CCQ 5)

<div class="ccq-columns">
<div class="ccq-text">

A web application needs (1) a blocking "Delete Account?" confirmation that traps keyboard focus and dims the background, and (2) a non-blocking format hint card that closes automatically when clicking outside. Which native HTML5 primitives should be chosen?

- **A.** Use `popover="auto"` for the blocking confirmation to lock focus, and use `<dialog>` with `.showModal()` for the format hint
- **B.** Use `<dialog>` opened via `.showModal()` for the blocking confirmation, and use `popover="auto"` with `popovertarget` for the hint
- **C.** Use `<div role="dialog" aria-modal="true">` for both overlays, and manually set `tabindex="1"` on every confirmation button
- **D.** Use `<details name="modal">` for the blocking confirmation, and add `inert` to the `<body>` whenever the format hint opens

</div>
<div class="ccq-logo">
<div class="ccq-badge-card">
<div class="ccq-badge-icon">🪟</div>
<strong>CCQ 5</strong><br>
Native Overlay Matrix,<br>`inert` &amp; First Rule of ARIA
</div>
</div>
</div>

<!--
This question evaluates Section 2.5's overlay decision matrix, focus isolation, and First Rule of ARIA. A destructive account deletion confirmation requires modal blocking, focus trapping, and an `inert` background, which only `<dialog>` opened with `.showModal()` provides natively; a transient format hint calls for non-modal light-dismiss behavior delivered with zero JavaScript via `popover="auto"` and `popovertarget`. Option A swaps both primitives; Option C violates the First Rule of ARIA and injects a forbidden positive `tabindex="1"`; Option D misuses inline `<details>` for a modal and locks out the hint itself by marking the entire `<body>` inert. Therefore, B is the correct answer.
-->

---
<!-- header: '2.6 Audit, Lab 02 & Answers' -->

## 🗣️ Pair Audit Challenge: Spot 6 Semantic & A11y Defects

<div class="discussion-columns">
<div class="discussion-text">

Discuss with a partner for **5 minutes**. Identify **6 structural, form, table, or performance defects** in the snippet below and propose modern HTML5 fixes:

```html
<div class="banner">
  <img src="hero.webp" loading="lazy">
  <h4>2026 FCU Tech Symposium</h4>
</div>
<form method="GET" action="/register">
  <input type="number" placeholder="Student ID (e.g. 0123456)">
  <div onclick="showRules()">View Rules</div>
  <button>Save Draft</button>
</form>
<table><tr><td>09:30</td><td>Opening Keynote</td></tr></table>
```

- **Audit Checklist**: ① Landmarks & heading levels ② Hero `alt`/CLS/LCP ③ Form method & ID input ④ Button semantics & CSP ⑤ Default form button `type` ⑥ Accessible table structure.

</div>
<div class="discussion-logo">
<div class="ccq-badge-card">
<div class="ccq-badge-icon">🔍</div>
<strong>Code Audit</strong><br>
5-Min Pair Review<br>Spot 6 Defects
</div>
</div>
</div>

<!--
This 10-line snippet distills six pervasive real-world HTML defects spanning Sections 2.2 through 2.5: (1) missing `<header>`/`<main>` landmarks and a skipped `<h4>` heading instead of `<h1>`; (2) an above-the-fold LCP hero image lacking `alt`, lacking intrinsic `width`/`height` (CLS), and misusing `loading="lazy"` instead of `fetchpriority="high"`; (3) a registration mutation form exposing personal data via `method="GET"` (should be `POST`), paired with `type="number"` that strips leading zeros (use `type="text" inputmode="numeric"`) and relying on `placeholder` without `<label for>`; (4) `<div onclick="showRules()">` violating keyboard accessibility, ARIA First Rule, and CSP (replace with `<button type="button">` + event listener or `popovertarget`); (5) "Save Draft" omitting `type="button"` and accidentally defaulting to `type="submit"`; and (6) `<table>` lacking `<caption>`, `<thead>`/`<tbody>`, and `<th scope="col|row">`.
-->

---
<!-- header: '2.6 Audit, Lab 02 & Answers' -->

## 🧪 Lab 02 Preview: FCU Campus Tech Symposium

<div class="card-deck">
<div class="two-columns">
<div class="card">

### What You Will Build in Modern HTML5

- **Complete Landmark Architecture**: `<header>`, `<nav>`, `<main>`, `<search>`, `<article>`, `<aside>`, `<footer>` — zero `div`-soup
- **Captioned Media & Accessible Table**: `<figure>` / `<figcaption>` visual banner plus a schedule `<table>` with `<caption>` and `<th scope="col|row">`
- **Accessible Registration Form**: `<fieldset>` / `<legend>`, `<label for>`, `inputmode`, `autocomplete`, `<datalist>`, and `:user-invalid`
- **Zero-Bloat Native Interactions**: `<dialog>` registration preview modal, `[popover]` ID format helper, and exclusive `<details name="faq">` FAQ

</div>
<div class="card">

### Lab Manual, Demo & Verification Gates

- 📘 **Lab Manual**: [Lab 02 Semantic HTML5 & Native Interactive Components](../../lab.html?file=LabDemo/u02_html/lab02_semantic_html.md)
- 🚀 **Live Runnable Demo**: [Launch FCU Campus Tech Symposium Demo](../../LabDemo/u02_html/demo/index.html)
- 🔬 **3-Gate Verification Checklist**:
  1. Zero errors in W3C Nu Html Checker
  2. Chrome DevTools ➔ Elements ➔ **Accessibility Tree** landmark & form audit
  3. Keyboard-only walkthrough + Lighthouse Accessibility **≥ 95**

</div>
</div>
</div>

<!--
Lab 02 translates every concept in Chapter 02 into a complete, zero-dependency runnable project ("FCU Campus Tech Symposium"). The reference implementation enforces clean separation across `index.html`, `style.css`, and minimal `app.js`: JavaScript is limited to `.showModal()` invocation, live session filtering inside `<search>`, and safe DOM construction via `replaceChildren()` and `textContent` (zero `innerHTML`, zero inline `onclick`). Students verify every landmark, label association, and native overlay inside Chrome DevTools' Accessibility Tree.
-->

---
<!-- header: '2.6 Audit, Lab 02 & Answers' -->

## 🤖 AI & Antigravity Practice: Guardrailing Semantic Quality

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Authoring `.agents/rules/html-a11y.md`

```markdown
# HTML5 Semantics & Accessibility Rule
1. Never emit div-soup or <div onclick>;
   use <a href> for navigation and <button type="button"> for actions.
2. Enforce the 8 semantic landmarks, 1 <main>, and sequential h1–h6.
3. Every form control needs explicit <label for>, <fieldset>/<legend>,
   and proper type + inputmode + autocomplete (no type="number" IDs).
4. Prefer native <dialog>.showModal(), [popover], and <details>
   over custom JavaScript overlay libraries.
5. Hero LCP images must include width/height + fetchpriority="high";
   use loading="lazy" only below the fold; decorative images use alt="".
```

</div>
<div class="card">

### Mandatory 4-Step Human Verification Loop

- **Why Never Trust Raw AI HTML Blindly?** LLM training corpora contain vast amounts of legacy `div`-soup, placeholder-only forms, and lazy-loaded hero images
- **Step 1 — Structural Validation**: Check generated markup with **W3C Nu Html Checker**
- **Step 2 — Accessibility Tree Audit**: Toggle **Accessibility Tree** in Chrome DevTools Elements panel to verify every landmark and accessible name
- **Step 3 — Unplug the Mouse**: Navigate the entire page, form, and `<dialog>` using `Tab`, `Enter`, `Space`, and `Esc` only
- **Step 4 — Lighthouse Score**: Run **Lighthouse** and confirm Accessibility & Best Practices ≥ 95

</div>
</div>
</div>

<!--
In AI-assisted software engineering, a front-end developer's leverage shifts from typing boilerplate markup to codifying rigorous architectural guardrails (Rules) and verifying generated artifacts with browser diagnostics. Without explicit project rules, code-generation agents often default to `div`-soup, `type="number"` identifiers, missing `type="button"` attributes, or heavy custom modal wrappers. Persisting a workspace rule such as `.agents/rules/html-a11y.md` embeds Chapter 02 standards into every Antigravity session, while the 4-step verification loop (W3C Validator, DevTools Accessibility Tree, keyboard-only test, and Lighthouse) guarantees production-grade compliance.
-->

---
<!-- header: '2.6 Audit, Lab 02 & Answers' -->

## ✅ Reference Answers (1/2): CCQ 1–3 Breakdown

<div class="card-deck">
<div class="three-columns">
<div class="card">

### CCQ 1 Answer: C

- **Topic**: `<head>` script loading & HTML parser blocking
- **Why C**: `defer` (and modern `type="module"`) downloads in parallel **without blocking HTML parsing**, then executes **strictly in source order** after parsing completes
- **Distractors**: Plain `<script>` blocks parsing; `async` does not guarantee order; `<noscript>` skips script execution

</div>
<div class="card">

### CCQ 2 Answer: A

- **Topic**: Semantic landmarks & heading hierarchy (`h1`–`h6`)
- **Why A**: Single `<main>` with one `<h1>`, each independent press release in `<article>` + `<h2>`, and sidebar in `<aside>` (`complementary`)
- **Distractors**: The HTML5 outline algorithm was retired; only 1 `<main>` is valid; never pick `<h4>` for sizing

</div>
<div class="card">

### CCQ 3 Answer: B

- **Topic**: Breadcrumbs, CWV images & form button types
- **Why B**: `<nav aria-label="Breadcrumb"><ol>` + `aria-current="page"`; hero LCP image gets `fetchpriority="high"` + dimensions; non-submit form buttons require `type="button"`
- **Distractors**: Never lazy-load above-the-fold LCP images or omit dimensions (CLS)

</div>
</div>
<div class="callout">
<strong>First-Half Synthesis (2.1–2.3):</strong> Build a <strong>non-blocking Standards Mode DOM</strong>, expose <strong>clean landmarks and sequential outlines</strong>, and engineer <strong>accessible links, tables, and Core Web Vitals media</strong>.
</div>
</div>

<!--
This review slide consolidates the answers and distractor analyses for CCQ 1 through CCQ 3 covering Sections 2.1 (parsing and script loading), 2.2 (landmarks and heading hierarchy), and 2.3 (breadcrumbs, CWV imagery, and link/button semantics). Discussing why each distractor fails inside real browser engines reinforces durable mental models beyond rote memorization.
-->

---
<!-- header: '2.6 Audit, Lab 02 & Answers' -->

## ✅ Reference Answers (2/2): CCQ 4–5, Audit Fixes & Takeaways

<div class="card-deck">
<div class="two-columns">
<div class="card">

### CCQ 4–5 & 6 Pair Audit Fixes

- **CCQ 4 Answer: D** — 6-digit OTP uses `type="text" inputmode="numeric" autocomplete="one-time-code" pattern="\d{6}"` via `POST`, plus mandatory **server-side validation**
- **CCQ 5 Answer: B** — Blocking confirmation uses `<dialog>.showModal()`; light-dismiss hint uses `popover="auto"` + `popovertarget`
- **6 Pair Audit Fixes**:
  1. Add `<header>`/`<main>` + `<h1>`; 2. Hero `alt` + dimensions + `fetchpriority="high"`; 3. Switch to `method="POST"`, `type="text" inputmode="numeric"` + `<label for>`; 4. Replace `<div onclick>` with `<button type="button">`; 5. Add `type="button"` to Save Draft; 6. Add `<caption>`, `<thead>`/`<tbody>`, and `<th scope>` to `<table>`

</div>
<div class="card">

### Four Enduring Chapter 02 Takeaways

1. **Semantics Before Styling**: Author a clear landmark, heading, table, and form hierarchy that reads cleanly without CSS before styling in **Ch03 CSS3**.
2. **Native Platform First**: Leverage `<dialog>`, `[popover]`, `<details>`, `inert`, `inputmode`, and `:user-invalid` before adding heavy JS UI packages.
3. **Performance Meets Accessibility**: Protect CWV with `defer`, dimensions, `fetchpriority`, and `<picture>`, and honor the First Rule of ARIA.
4. **Layered UX & Security**: Always remember — **client HTML validation is for UX; server validation is for Security**.

</div>
</div>
</div>

<!--
These four architectural takeaways carry seamlessly across every front-end stack — vanilla web components, React, Vue, Angular, or Next.js. No matter how sophisticated the component framework, the browser ultimately parses and renders HTML into the DOM and Accessibility Tree. Mastering semantic structure, mobile form ergonomics, Core Web Vitals media markup, native overlay primitives, and validation security boundaries prepares students directly for CSS3 layout architecture in Chapter 03 and JavaScript DOM engineering in Chapter 04.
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

    initCh02Labs(isEn);
  }

  function initCh02Labs(isEn) {
    var landmarkLab = document.getElementById('ch02-landmark-lab');
    if (landmarkLab && !landmarkLab.dataset.labInit) {
      landmarkLab.dataset.labInit = 'true';
      landmarkLab.addEventListener('click', function(e) { e.stopPropagation(); });

      var zoneData = {
        header: {
          semLabel: isEn ? '<header> Site Masthead & Logo' : '<header> 網站標頭與 Logo',
          soupLabel: '<div class="top-bar">',
          semTag: isEn ? '<header>\n  <a href="/">FCU Symposium</a>\n</header>' : '<header>\n  <a href="/">FCU 科技研討會</a>\n</header>',
          soupTag: isEn ? '<div class="top-bar">\n  <div onclick="go(\'/\')">FCU Symposium</div>\n</div>' : '<div class="top-bar">\n  <div onclick="go(\'/\')">FCU 科技研討會</div>\n</div>',
          semRole: 'banner',
          semSR: isEn ? '🔊 "Banner landmark — jump straight to site header"' : '🔊 「Banner 地標 — 可按地標快捷鍵直達頁首」',
          soupSR: isEn ? '🔇 "No landmark — user must Tab blindly through divs"' : '🔇 「無地標角色 — 視障使用者被迫逐節點盲按 Tab」',
          semKbd: isEn ? '⌨️ Landmark Jump: Supported' : '⌨️ 鍵盤地標導覽：支援',
          semSeo: isEn ? '🔍 SEO / Reader: Masthead Identified' : '🔍 SEO / 閱讀模式：精準識別頁首'
        },
        nav: {
          semLabel: isEn ? '<nav> Primary Nav' : '<nav> 主導覽列',
          soupLabel: '<div class="nav-list">',
          semTag: isEn ? '<nav aria-label="Primary">\n  <ul><li><a href="/agenda">Agenda</a></li></ul>\n</nav>' : '<nav aria-label="主導覽">\n  <ul><li><a href="/agenda">議程</a></li></ul>\n</nav>',
          soupTag: isEn ? '<div class="nav-list">\n  <div class="nav-item" onclick="go()">Agenda</div>\n</div>' : '<div class="nav-list">\n  <div class="nav-item" onclick="go()">議程</div>\n</div>',
          semRole: 'navigation',
          semSR: isEn ? '🔊 "Primary, navigation landmark — list of links"' : '🔊 「主導覽，Navigation 地標 — 可略過或快速選單跳轉」',
          soupSR: isEn ? '🔇 "No landmark — links indistinguishable from plain text"' : '🔇 「無導覽地標 — 螢幕閱讀器無法略過重複選單列」',
          semKbd: isEn ? '⌨️ Skip-Nav & Shortcuts: Native' : '⌨️ 鍵盤快速略過導覽：原生支援',
          semSeo: isEn ? '🔍 SEO: Site Hierarchy Mapped' : '🔍 SEO：精準辨識網站導覽架構'
        },
        search: {
          semLabel: isEn ? '<search> Site Search' : '<search> 站內搜尋',
          soupLabel: '<div class="search-box">',
          semTag: isEn ? '<search>\n  <form method="GET"><input type="search"></form>\n</search>' : '<search>\n  <form method="GET"><input type="search"></form>\n</search>',
          soupTag: isEn ? '<div class="search-box">\n  <input type="text" placeholder="Search...">\n</div>' : '<div class="search-box">\n  <input type="text" placeholder="搜尋...">\n</div>',
          semRole: 'search',
          semSR: isEn ? '🔊 "Search landmark — direct jump to site search"' : '🔊 「Search 地標 — 單鍵直達站內搜尋框」',
          soupSR: isEn ? '🔇 "No search landmark — hidden inside generic div"' : '🔇 「無搜尋地標 — 埋沒在大量 generic 容器中」',
          semKbd: isEn ? '⌨️ Native Search Region: YES' : '⌨️ 原生搜尋地標：支援（免寫 ARIA）',
          semSeo: isEn ? '🔍 Browser / AT: Search Box Indexed' : '🔍 輔助科技：直接辨識搜尋功能區'
        },
        main: {
          semLabel: isEn ? '<main> / <article>' : '<main> / <article>',
          semSub: isEn ? 'Core symposium article & schedule' : '核心主題文章與議程內容',
          soupLabel: '<div class="content-wrap">',
          soupSub: isEn ? 'Unstructured nested div blocks' : '無語意的多層巢狀 div',
          semTag: isEn ? '<main>\n  <article>\n    <h1>Keynote Overview</h1>\n  </article>\n</main>' : '<main>\n  <article>\n    <h1>主題演講簡介</h1>\n  </article>\n</main>',
          soupTag: isEn ? '<div class="content-wrap">\n  <div class="big-title">Keynote Overview</div>\n</div>' : '<div class="content-wrap">\n  <div class="big-title">主題演講簡介</div>\n</div>',
          semRole: 'main',
          semSR: isEn ? '🔊 "Main landmark — bypasses header to core content"' : '🔊 「Main 地標 — 一鍵跳過頁首直達核心文章」',
          soupSR: isEn ? '🔇 "No main landmark — user must traverse entire page"' : '🔇 「無主內容地標 — 無法略過重複導覽與側欄」',
          semKbd: isEn ? '⌨️ Bypass Blocks (WCAG 2.4.1): Pass' : '⌨️ WCAG 2.4.1 略過重複區塊：通過',
          semSeo: isEn ? '🔍 SEO / Reader Mode: High Weight' : '🔍 SEO / 閱讀模式：最高權重萃取'
        },
        aside: {
          semLabel: isEn ? '<aside>' : '<aside>',
          semSub: isEn ? 'Sidebar TOC & related links' : '側欄目錄與延伸閱讀',
          soupLabel: '<div class="side-box">',
          soupSub: isEn ? 'Mixed with primary content' : '與主內容混淆無法區分',
          semTag: isEn ? '<aside aria-label="Related">\n  <h2>Related Links</h2>\n</aside>' : '<aside aria-label="延伸閱讀">\n  <h2>相關連結</h2>\n</aside>',
          soupTag: isEn ? '<div class="side-box">\n  <div class="sub-head">Related Links</div>\n</div>' : '<div class="side-box">\n  <div class="sub-head">相關連結</div>\n</div>',
          semRole: 'complementary',
          semSR: isEn ? '🔊 "Complementary landmark — optional sidebar info"' : '🔊 「Complementary 地標 — 明確標示為輔助側欄」',
          soupSR: isEn ? '🔇 "Generic div — read as part of main article flow"' : '🔇 「Generic 容器 — 與正文混讀干擾理解」',
          semKbd: isEn ? '⌨️ Skippable Sidebar: Supported' : '⌨️ 鍵盤可選擇略過側欄：支援',
          semSeo: isEn ? '🔍 Reader Mode: Cleanly Filtered' : '🔍 閱讀模式：自動過濾次要資訊'
        },
        footer: {
          semLabel: isEn ? '<footer> Copyright, Contact & Policies' : '<footer> 頁尾版權、聯絡與政策',
          soupLabel: '<div class="bottom-bar">',
          semTag: isEn ? '<footer>\n  <p>© 2026 FCU IECS · Privacy Policy</p>\n</footer>' : '<footer>\n  <p>© 2026 逢甲資工 · 隱私權政策</p>\n</footer>',
          soupTag: isEn ? '<div class="bottom-bar">\n  <span>© 2026 FCU IECS · Privacy Policy</span>\n</div>' : '<div class="bottom-bar">\n  <span>© 2026 逢甲資工 · 隱私權政策</span>\n</div>',
          semRole: 'contentinfo',
          semSR: isEn ? '🔊 "Contentinfo landmark — site legal & contact info"' : '🔊 「Contentinfo 地標 — 快速跳轉頁尾聯絡資訊」',
          soupSR: isEn ? '🔇 "No contentinfo — buried at end of generic tree"' : '🔇 「無頁尾地標 — 埋在文件末段難以定位」',
          semKbd: isEn ? '⌨️ Direct Footer Jump: Supported' : '⌨️ 鍵盤直達頁尾資訊：支援',
          semSeo: isEn ? '🔍 SEO: Boilerplate Separated' : '🔍 SEO：正確區隔版權與正文'
        }
      };

      var currentMode = 'semantic';
      var currentZone = 'header';
      var modeBtns = landmarkLab.querySelectorAll('[data-mode]');
      var zoneBtns = landmarkLab.querySelectorAll('[data-zone]');
      var modeSummary = landmarkLab.querySelector('[data-role="mode-summary"]');
      var tagCode = landmarkLab.querySelector('[data-role="tag-code"]');
      var a11yRole = landmarkLab.querySelector('[data-role="a11y-role"]');
      var srBox = landmarkLab.querySelector('[data-role="sr-box"]');
      var srText = landmarkLab.querySelector('[data-role="sr-text"]');
      var kbdBadge = landmarkLab.querySelector('[data-role="kbd-badge"]');
      var seoBadge = landmarkLab.querySelector('[data-role="seo-badge"]');

      function renderLandmarkLab() {
        var isSoup = currentMode === 'soup';
        modeBtns.forEach(function(b) {
          var active = b.dataset.mode === currentMode;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        if (modeSummary) {
          modeSummary.className = 'web-lab-badge' + (isSoup ? ' is-danger' : '');
          modeSummary.textContent = isSoup
            ? (isEn ? '⚠️ 0 Landmarks (All generic divs)' : '⚠️ 0 個地標（全為 generic 容器）')
            : (isEn ? '♿ 6 Navigable Semantic Landmarks' : '♿ 6 個可跳轉語意地標');
        }
        zoneBtns.forEach(function(btn) {
          var z = btn.dataset.zone;
          var info = zoneData[z];
          btn.classList.toggle('is-selected', z === currentZone);
          btn.classList.toggle('is-soup', isSoup);
          btn.replaceChildren();
          btn.appendChild(document.createTextNode(isSoup ? info.soupLabel : info.semLabel));
          if (info.semSub) {
            btn.appendChild(document.createElement('br'));
            var sub = document.createElement('span');
            sub.style.fontWeight = '400';
            sub.style.fontSize = '12px';
            sub.style.opacity = '0.85';
            sub.textContent = isSoup ? info.soupSub : info.semSub;
            btn.appendChild(sub);
          }
        });
        var d = zoneData[currentZone];
        if (tagCode) tagCode.textContent = isSoup ? d.soupTag : d.semTag;
        if (a11yRole) {
          a11yRole.textContent = isSoup ? (isEn ? 'generic (no landmark)' : 'generic (無地標)') : d.semRole;
          a11yRole.className = 'web-lab-badge' + (isSoup ? ' is-danger' : '');
        }
        if (srText) srText.textContent = isSoup ? d.soupSR : d.semSR;
        if (srBox) {
          srBox.style.background = isSoup ? '#fffbeb' : '#f0fdfa';
          srBox.style.borderColor = isSoup ? '#fde68a' : '#99f6e4';
          srBox.style.borderLeftColor = isSoup ? '#d97706' : '#0d9488';
          if (srText) srText.style.color = isSoup ? '#92400e' : '#134e4a';
        }
        if (kbdBadge) {
          kbdBadge.className = 'web-lab-badge' + (isSoup ? ' is-danger' : '');
          kbdBadge.textContent = isSoup
            ? (isEn ? '⌨️ Landmark Jump: Broken' : '⌨️ 鍵盤地標導覽：失效')
            : d.semKbd;
        }
        if (seoBadge) {
          seoBadge.className = 'web-lab-badge' + (isSoup ? ' is-warn' : '');
          seoBadge.textContent = isSoup
            ? (isEn ? '🔍 SEO / Reader: Guesswork Only' : '🔍 SEO / 閱讀模式：難以區分權重')
            : d.semSeo;
        }
      }

      modeBtns.forEach(function(b) {
        b.addEventListener('click', function(e) {
          e.stopPropagation();
          currentMode = b.dataset.mode;
          renderLandmarkLab();
        });
      });
      zoneBtns.forEach(function(b) {
        b.addEventListener('click', function(e) {
          e.stopPropagation();
          currentZone = b.dataset.zone;
          renderLandmarkLab();
        });
      });
      renderLandmarkLab();
    }

    var formLab = document.getElementById('ch02-form-lab');
    if (formLab && !formLab.dataset.labInit) {
      formLab.dataset.labInit = 'true';
      formLab.addEventListener('click', function(e) { e.stopPropagation(); });
      formLab.addEventListener('keydown', function(e) { e.stopPropagation(); });
      formLab.addEventListener('keyup', function(e) { e.stopPropagation(); });

      var formPresets = {
        email: {
          label: isEn ? 'Campus Email (required)' : '校園電子信箱（必填）',
          kbdBadge: isEn ? '⌨️ Email Keyboard (@ / .)' : '⌨️ Email 專屬鍵盤 (@ / .)',
          kbdTitle: isEn ? 'Mobile Keyboard: Email Layout' : '行動端鍵盤預覽：Email Layout',
          autofill: 'Autofill: email',
          type: 'email',
          inputmode: 'email',
          autocomplete: 'email',
          pattern: '',
          minlength: '',
          maxlength: '80',
          placeholder: 'student@fcu.edu.tw',
          validSample: 'd1234567@o365.fcu.edu.tw',
          invalidSample: 'not-an-email',
          code: '<input type="email" inputmode="email"\n       autocomplete="email"\n       autocapitalize="none" required>',
          hint: isEn ? 'Triggers native email validation plus quick @ and . keys on mobile.' : '觸發瀏覽器原生信箱格式檢查，並於行動端顯示 @ 與 . 快捷鍵。',
          why: isEn
            ? '💡 Combining type="email", inputmode="email", and autocomplete="email" surfaces @/. keys and enables one-tap address autofill.'
            : '💡 結合 type="email"、inputmode="email" 與 autocomplete="email"，手機直接顯示 @ 與 . 快捷鍵並支援一鍵帶入信箱。',
          rows: [
            ['q','w','e','r','t','y','u','i','o','p'],
            ['a','s','d','f','g','h','j','k','l'],
            ['@*', '.* ', '.com*', 'space', 'go*']
          ]
        },
        otp: {
          label: isEn ? '6-Digit SMS Verification Code (OTP)' : '6 碼簡訊驗證碼（可能含前導 0）',
          kbdBadge: isEn ? '⌨️ 0–9 Numeric Keypad + SMS Autofill' : '⌨️ 0–9 純數字鍵盤＋簡訊自動填入',
          kbdTitle: isEn ? 'Mobile Keyboard: Numeric Pad' : '行動端鍵盤預覽：純數字鍵盤',
          autofill: 'Autofill: one-time-code',
          type: 'text',
          inputmode: 'numeric',
          autocomplete: 'one-time-code',
          pattern: '\\d{6}',
          minlength: '6',
          maxlength: '6',
          placeholder: '048291',
          validSample: '048291',
          invalidSample: '4829A',
          code: '<input type="text" inputmode="numeric"\n       autocomplete="one-time-code"\n       pattern="\\d{6}" maxlength="6" required>',
          hint: isEn ? 'Preserves leading zeros (048291) while still opening a large 0–9 keypad.' : '保留前導 0（如 048291），同時彈出大字 0–9 純數字鍵盤。',
          why: isEn
            ? '💡 Never use type="number" for OTPs! type="text" + inputmode="numeric" preserves leading zeros and autocomplete="one-time-code" auto-fills SMS codes.'
            : '💡 絕不用 type="number" 填驗證碼！type="text" + inputmode="numeric" 保留前導 0，autocomplete="one-time-code" 支援簡訊一鍵帶入。',
          rows: [
            ['SMS: 048291*'],
            ['1','2','3'],
            ['4','5','6'],
            ['7','8','9'],
            ['⌫','0','↵*']
          ]
        },
        phone: {
          label: isEn ? 'Mobile Phone Number (Taiwan 09XX)' : '台灣手機號碼（09 開頭 10 碼）',
          kbdBadge: isEn ? '⌨️ Telephone Dialpad (* / # / +)' : '⌨️ 電話撥號鍵盤 (* / # / +)',
          kbdTitle: isEn ? 'Mobile Keyboard: Tel Dialpad' : '行動端鍵盤預覽：電話撥號盤',
          autofill: 'Autofill: tel',
          type: 'tel',
          inputmode: 'tel',
          autocomplete: 'tel',
          pattern: '09\\d{8}',
          minlength: '10',
          maxlength: '10',
          placeholder: '0912345678',
          validSample: '0912345678',
          invalidSample: '02-24517250',
          code: '<input type="tel" inputmode="tel"\n       autocomplete="tel"\n       pattern="09\\d{8}" maxlength="10" required>',
          hint: isEn ? 'type="tel" has no built-in regex because formats vary globally; add pattern for local rules.' : 'type="tel" 因各國格式不同預設不驗證，故搭配 pattern="09\\d{8}" 檢核台灣手機。',
          why: isEn
            ? '💡 Pair type="tel" with autocomplete="tel" for instant contact autofill, and add an explicit pattern when region-specific validation is needed.'
            : '💡 搭配 type="tel" 與 autocomplete="tel" 可一鍵帶入本機電話，並透過 pattern 精準驗證特定區碼格式。',
          rows: [
            ['1','2','3'],
            ['4','5','6'],
            ['7','8','9'],
            ['+*#','0','⌫']
          ]
        },
        password: {
          label: isEn ? 'New Account Password (min 8 chars)' : '註冊新密碼（至少 8 碼）',
          kbdBadge: isEn ? '⌨️ Password Manager: Suggest Strong' : '⌨️ 密碼管理員：建議高強度密碼',
          kbdTitle: isEn ? 'Mobile Keyboard: Password Mode' : '行動端鍵盤預覽：密碼輸入模式',
          autofill: 'Autofill: new-password',
          type: 'password',
          inputmode: 'text',
          autocomplete: 'new-password',
          pattern: '',
          minlength: '8',
          maxlength: '64',
          placeholder: 'At least 8 characters',
          validSample: 'Web2026!Fcu',
          invalidSample: '12345',
          code: '<input type="password" minlength="8"\n       autocomplete="new-password"\n       autocorrect="off" required>',
          hint: isEn ? 'Use new-password for signup/reset; use current-password for sign-in.' : '註冊與改密用 new-password；登入頁面改用 current-password。',
          why: isEn
            ? '💡 Distinguishing new-password from current-password tells password managers to generate a strong password instead of autofilling an old one.'
            : '💡 區分 new-password 與 current-password，能讓瀏覽器與密碼管理員在註冊時主動產生安全強密碼。',
          rows: [
            ['🔑 Suggest Strong Password*'],
            ['q','w','e','r','t','y','u','i','o','p'],
            ['a','s','d','f','g','h','j','k','l'],
            ['123','space','Done*']
          ]
        },
        sid: {
          label: isEn ? 'FCU Student ID (1 Uppercase + 7 Digits)' : '逢甲大學學號（1 碼大寫英文 + 7 碼數字）',
          kbdBadge: isEn ? '⌨️ QWERTY + Autocorrect OFF' : '⌨️ 標準鍵盤＋關閉自動校正',
          kbdTitle: isEn ? 'Mobile Keyboard: Code / ID Input' : '行動端鍵盤預覽：識別碼輸入',
          autofill: 'autocorrect="off"',
          type: 'text',
          inputmode: 'text',
          autocomplete: 'off',
          pattern: '[A-Z]\\d{7}',
          minlength: '8',
          maxlength: '8',
          placeholder: 'D1234567',
          validSample: 'D1234567',
          invalidSample: 'd12345',
          code: '<input type="text" pattern="[A-Z]\\d{7}"\n       maxlength="8" autocorrect="off"\n       spellcheck="false" required>',
          hint: isEn ? 'HTML pattern anchors full string ^(?:[A-Z]\\d{7})$ automatically.' : 'HTML pattern 自動比對完整字串，等同 ^(?:[A-Z]\\d{7})$。',
          why: isEn
            ? '💡 Disabling autocorrect and spellcheck prevents mobile keyboards from mangling structured IDs like D1234567.'
            : '💡 對結構化代碼關閉 autocorrect 與 spellcheck，避免手機自動把學號 D1234567 錯改成英文字彙。',
          rows: [
            ['1','2','3','4','5','6','7','8','9','0'],
            ['Q','W','E','R','T','Y','U','I','O','P'],
            ['A','S','D*','F','G','H','J','K','L']
          ]
        }
      };

      var currentPreset = 'email';
      var presetBtns = formLab.querySelectorAll('[data-preset]');
      var kbdBadgeEl = formLab.querySelector('[data-role="form-kbd-badge"]');
      var labelEl = formLab.querySelector('[data-role="form-label"]');
      var inputEl = formLab.querySelector('[data-role="form-input"]');
      var hintEl = formLab.querySelector('[data-role="form-hint"]');
      var validBadgeEl = formLab.querySelector('[data-role="form-valid-badge"]');
      var validityEl = formLab.querySelector('[data-role="form-validity"]');
      var codeEl = formLab.querySelector('[data-role="form-code"]');
      var kbdTitleEl = formLab.querySelector('[data-role="kbd-title"]');
      var kbdAutoEl = formLab.querySelector('[data-role="kbd-autofill"]');
      var kbdKeysEl = formLab.querySelector('[data-role="kbd-keys"]');
      var whyEl = formLab.querySelector('[data-role="form-why"]');

      function updateFormValidity() {
        if (!inputEl) return;
        var v = inputEl.validity;
        var ok = inputEl.checkValidity();
        if (validBadgeEl) {
          if (v.valueMissing) {
            validBadgeEl.className = 'web-lab-badge is-warn';
            validBadgeEl.textContent = isEn ? '⚠️ Empty (valueMissing)' : '⚠️ 尚未輸入（valueMissing）';
          } else if (ok) {
            validBadgeEl.className = 'web-lab-badge';
            validBadgeEl.textContent = isEn ? '✅ VALID (Passes HTML5 Constraints)' : '✅ VALID（通過 HTML5 約束驗證）';
          } else {
            var reason = v.typeMismatch ? 'typeMismatch' : (v.patternMismatch ? 'patternMismatch' : (v.tooShort ? 'tooShort' : 'invalid'));
            validBadgeEl.className = 'web-lab-badge is-danger';
            validBadgeEl.textContent = (isEn ? '❌ INVALID (' : '❌ 格式錯誤（') + reason + (isEn ? ')' : '）');
          }
        }
        if (validityEl) {
          validityEl.textContent =
            'validity = {\n' +
            '  valueMissing: ' + v.valueMissing + ', typeMismatch: ' + v.typeMismatch + ',\n' +
            '  patternMismatch: ' + v.patternMismatch + ', tooShort: ' + v.tooShort + ', valid: ' + v.valid + '\n}';
        }
        inputEl.style.borderColor = v.valueMissing ? '#cbd5e1' : (ok ? '#0d9488' : '#dc2626');
        inputEl.style.backgroundColor = v.valueMissing ? '#ffffff' : (ok ? '#f0fdfa' : '#fef2f2');
      }

      function renderKeyboard(rows) {
        if (!kbdKeysEl) return;
        kbdKeysEl.replaceChildren();
        rows.forEach(function(row) {
          var rowDiv = document.createElement('div');
          rowDiv.style.display = 'flex';
          rowDiv.style.gap = '4px';
          rowDiv.style.justifyContent = 'center';
          row.forEach(function(rawKey) {
            var isAccent = rawKey.indexOf('*') !== -1;
            var label = rawKey.replace(/\*/g, '').trim();
            var keySpan = document.createElement('span');
            keySpan.textContent = label;
            keySpan.style.flex = (row.length <= 3) ? '1' : '0 1 auto';
            keySpan.style.minWidth = (row.length <= 3) ? '0' : '24px';
            keySpan.style.textAlign = 'center';
            keySpan.style.padding = '3px 6px';
            keySpan.style.borderRadius = '5px';
            keySpan.style.fontFamily = 'Fira Code, monospace';
            keySpan.style.fontSize = '11.5px';
            keySpan.style.fontWeight = '700';
            keySpan.style.background = isAccent ? '#0d9488' : '#ffffff';
            keySpan.style.color = isAccent ? '#ffffff' : '#1e293b';
            keySpan.style.border = isAccent ? '1px solid #0f766e' : '1px solid #cbd5e1';
            keySpan.style.boxShadow = '0 1px 0 #94a3b8';
            rowDiv.appendChild(keySpan);
          });
          kbdKeysEl.appendChild(rowDiv);
        });
      }

      function applyFormPreset(key) {
        currentPreset = key;
        var p = formPresets[key];
        presetBtns.forEach(function(b) {
          var active = b.dataset.preset === key;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        if (kbdBadgeEl) kbdBadgeEl.textContent = p.kbdBadge;
        if (labelEl) labelEl.textContent = p.label;
        if (hintEl) hintEl.textContent = p.hint;
        if (codeEl) codeEl.textContent = p.code;
        if (kbdTitleEl) kbdTitleEl.textContent = p.kbdTitle;
        if (kbdAutoEl) kbdAutoEl.textContent = p.autofill;
        if (whyEl) whyEl.textContent = p.why;
        if (inputEl) {
          inputEl.type = p.type;
          inputEl.setAttribute('inputmode', p.inputmode);
          inputEl.setAttribute('autocomplete', p.autocomplete);
          if (p.pattern) inputEl.setAttribute('pattern', p.pattern);
          else inputEl.removeAttribute('pattern');
          if (p.minlength) inputEl.setAttribute('minlength', p.minlength);
          else inputEl.removeAttribute('minlength');
          if (p.maxlength) inputEl.setAttribute('maxlength', p.maxlength);
          else inputEl.removeAttribute('maxlength');
          inputEl.placeholder = p.placeholder;
          inputEl.value = p.validSample;
        }
        renderKeyboard(p.rows);
        updateFormValidity();
      }

      presetBtns.forEach(function(b) {
        b.addEventListener('click', function(e) {
          e.stopPropagation();
          applyFormPreset(b.dataset.preset);
        });
      });
      if (inputEl) {
        inputEl.addEventListener('input', updateFormValidity);
      }
      var btnValid = formLab.querySelector('[data-action="fill-valid"]');
      var btnInvalid = formLab.querySelector('[data-action="fill-invalid"]');
      var btnClear = formLab.querySelector('[data-action="fill-clear"]');
      if (btnValid) btnValid.addEventListener('click', function(e) {
        e.stopPropagation();
        if (inputEl) { inputEl.value = formPresets[currentPreset].validSample; updateFormValidity(); }
      });
      if (btnInvalid) btnInvalid.addEventListener('click', function(e) {
        e.stopPropagation();
        if (inputEl) { inputEl.value = formPresets[currentPreset].invalidSample; updateFormValidity(); }
      });
      if (btnClear) btnClear.addEventListener('click', function(e) {
        e.stopPropagation();
        if (inputEl) { inputEl.value = ''; updateFormValidity(); inputEl.focus(); }
      });
      applyFormPreset('email');
    }

    var overlayLab = document.getElementById('ch02-overlay-lab');
    if (overlayLab && !overlayLab.dataset.labInit) {
      overlayLab.dataset.labInit = 'true';
      overlayLab.addEventListener('click', function(e) { e.stopPropagation(); });

      var dlgOpenBtn = overlayLab.querySelector('[data-action="dlg-open"]');
      var dlgBackdrop = overlayLab.querySelector('[data-role="dlg-backdrop"]');
      var dlgBg = overlayLab.querySelector('[data-role="dlg-bg-content"]');
      var dlgReadout = overlayLab.querySelector('[data-role="dlg-readout"]');
      var dlgChoices = overlayLab.querySelectorAll('[data-action="dlg-choice"]');

      function setDlgOpen(open, returnVal, viaEsc) {
        if (!dlgBackdrop) return;
        dlgBackdrop.hidden = !open;
        dlgBackdrop.style.display = open ? 'flex' : 'none';
        if (dlgBg) {
          dlgBg.style.opacity = open ? '0.35' : '1';
          if (open) dlgBg.setAttribute('inert', '');
          else dlgBg.removeAttribute('inert');
        }
        if (open) {
          var confirmBtn = overlayLab.querySelector('[data-val="confirm"]');
          if (confirmBtn) confirmBtn.focus();
          if (dlgReadout) {
            dlgReadout.textContent = isEn
              ? 'dialog.open = true  (background inert)'
              : 'dialog.open = true（背景已 inert 鎖定）';
          }
        } else {
          if (dlgReadout) {
            dlgReadout.textContent = viaEsc
              ? 'dialog.returnValue = "" (Esc)'
              : 'dialog.returnValue = "' + returnVal + '"';
          }
          if (dlgOpenBtn) dlgOpenBtn.focus();
        }
      }

      if (dlgBackdrop) dlgBackdrop.style.display = 'none';
      if (dlgOpenBtn) {
        dlgOpenBtn.addEventListener('click', function(e) {
          e.stopPropagation();
          setDlgOpen(true);
        });
      }
      dlgChoices.forEach(function(btn) {
        btn.addEventListener('click', function(e) {
          e.stopPropagation();
          setDlgOpen(false, btn.dataset.val || '', false);
        });
      });
      document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && dlgBackdrop && !dlgBackdrop.hidden) {
          e.stopPropagation();
          e.preventDefault();
          setDlgOpen(false, '', true);
        }
      });

      var popToggle = overlayLab.querySelector('[data-action="pop-toggle"]');
      var popPanel = overlayLab.querySelector('[data-role="pop-panel"]');
      var popReadout = overlayLab.querySelector('[data-role="pop-readout"]');
      var popBgPing = overlayLab.querySelector('[data-action="pop-bg-ping"]');
      var popBgCount = overlayLab.querySelector('[data-role="pop-bg-count"]');
      var bgClicks = 0;

      function setPopoverOpen(open, reason) {
        if (!popPanel || !popToggle) return;
        popPanel.hidden = !open;
        popToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        if (popReadout) {
          if (open) {
            popReadout.textContent = 'popover state = "open" (non-modal)';
          } else {
            popReadout.textContent = reason
              ? 'popover state = "closed" (' + reason + ')'
              : 'popover state = "closed"';
          }
        }
      }

      if (popToggle) {
        popToggle.addEventListener('click', function(e) {
          e.stopPropagation();
          setPopoverOpen(popPanel.hidden, 'toggle');
        });
      }
      if (popPanel) {
        popPanel.addEventListener('click', function(e) { e.stopPropagation(); });
      }
      if (popBgPing) {
        popBgPing.addEventListener('click', function(e) {
          e.stopPropagation();
          bgClicks += 1;
          if (popBgCount) popBgCount.textContent = String(bgClicks);
          if (popPanel && !popPanel.hidden) {
            setPopoverOpen(false, 'light-dismiss');
          }
        });
      }
      overlayLab.addEventListener('click', function(e) {
        if (popPanel && !popPanel.hidden && !popPanel.contains(e.target) && e.target !== popToggle) {
          setPopoverOpen(false, 'light-dismiss');
        }
      });
      document.addEventListener('click', function(e) {
        if (popPanel && !popPanel.hidden && !overlayLab.contains(e.target)) {
          setPopoverOpen(false, 'light-dismiss');
        }
      });

      var faqGroup = overlayLab.querySelector('[data-role="faq-group"]');
      var faqReadout = overlayLab.querySelector('[data-role="faq-readout"]');
      if (faqGroup) {
        var detailsList = faqGroup.querySelectorAll('details[name="ch02-faq"]');
        detailsList.forEach(function(det) {
          det.addEventListener('click', function(e) { e.stopPropagation(); });
          det.addEventListener('toggle', function() {
            if (det.open && !Object.prototype.hasOwnProperty.call(HTMLDetailsElement.prototype, 'name')) {
              detailsList.forEach(function(other) {
                if (other !== det) other.open = false;
              });
            }
            var openIdx = -1;
            detailsList.forEach(function(d, i) { if (d.open) openIdx = i; });
            if (faqReadout) {
              faqReadout.textContent = openIdx >= 0
                ? 'open item = "Q' + (openIdx + 1) + '" (name="ch02-faq")'
                : 'open item = none (all collapsed)';
            }
          });
        });
      }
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
