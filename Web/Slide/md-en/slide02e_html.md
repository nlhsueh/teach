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
This chapter establishes the structural foundation of modern front-end engineering based on the WHATWG HTML Living Standard. HTML defines document semantics, hierarchical structure, and native interaction contracts, while visual styling belongs to CSS and custom behavior belongs to JavaScript. Well-architected HTML5 guarantees predictable Standards Mode parsing and a clean DOM tree while providing built-in keyboard navigation, Accessibility Tree mapping, search engine comprehension, declarative form validation, and native Top Layer overlays with minimal JavaScript overhead.
-->

---
<!-- _class: outline-slide -->
<!-- header: 'Ch02 Chapter Outline' -->

## 📌 Chapter Outline & Key Highlights

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Structure, Semantics & Media Foundations

- [**2.1 HTML5 Document Anatomy & DOM Tree**](#3): Standard declarations, metadata, void & boolean attributes, nesting rules
- [**2.2 Semantic Landmarks & Content Grouping**](#6): Eliminating `div`-soup, 8 core landmarks, `h1`–`h6` hierarchy & `<figure>`
- [**2.3 Links, Lists, Tables & Responsive Media**](#9): `<a>` vs `<button>`, accessible tables, responsive images & CWV attributes

</div>
<div class="card">

### Forms, Native Overlays & Hands-on Lab

- [**2.4 Modern HTML5 Forms & Input Semantics**](#12): Form grouping, `type` / `inputmode` / `autocomplete` triad & validation
- [**2.5 Native Interactive HTML & Accessibility**](#15): `<dialog>`, `[popover]`, exclusive `<details>`, `inert` & First Rule of ARIA
- **CCQ, Pair Audit & Lab 02**: Concept check questions, 5-defect code audit, and FCU Symposium demo build

</div>
</div>
</div>

<!--
The chapter progresses systematically from low-level document parsing to high-level native UI primitives. Section 2.1 introduces the HTML5 parsing pipeline and DOM tree model; Sections 2.2 and 2.3 address semantic landmarks, document outlines, accessible data tables, and responsive media optimized for Core Web Vitals; Section 2.4 examines form architecture, mobile input ergonomics, and the Constraint Validation API; Section 2.5 covers modern native overlays (Dialog, Popover, Exclusive Details, and inert) anchored by the First Rule of ARIA. Two Concept Check Questions, a pair code audit, and a runnable Lab 02 reinforce practical mastery.
-->

---
<!-- header: '2.1 Document Anatomy & DOM Tree' -->

## 2.1 HTML5 Document Skeleton & Standard Declarations

<div class="card-deck">
<div class="two-columns-64">
<div class="card">

### Minimal Canonical HTML5 Document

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

### Why Each Declaration Matters

- <code>&lt;!DOCTYPE html&gt;</code>: Switches the browser into <strong>Standards Mode</strong>, preventing Quirks Mode box-model bugs
- <code>lang="en"</code>: Guides screen reader pronunciation engines, translation tools, and CSS <code>hyphens</code> rules
- <code>&lt;meta charset="utf-8"&gt;</code>: Must appear within the first 1024 bytes of <code>&lt;head&gt;</code> to prevent encoding re-parses
- <code>viewport</code>: Enables responsive layout width; <strong>never</strong> set <code>user-scalable=no</code> to block zooming

</div>
</div>
</div>

<!--
Under the HTML5 specification, the simplified `<!DOCTYPE html>` declaration serves solely as a mode switch activating No-Quirks (Standards) Mode. Omitting it drops browsers into Quirks Mode, emulating legacy 1990s layout quirks such as non-standard box sizing and table font inheritance. The `lang` attribute uses BCP 47 language tags (such as `en` or `zh-Hant`) and is essential for assistive technology speech synthesis, browser translation heuristics, and locale-aware typography. Disabling pinch-to-zoom via `user-scalable=no` or `maximum-scale=1` directly violates WCAG 2.1 Success Criterion 1.4.4 (Resize Text) and harms low-vision users.
-->

---
<!-- header: '2.1 Document Anatomy & DOM Tree' -->

## 2.1 Elements, Void Elements & Boolean Attributes

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Element Anatomy & Void Elements

- **Standard Element**: Opening tag, attributes, inner content, and closing tag
  `<a href="/about" target="_self">About Us</a>`
- **Void Elements**: Self-contained elements with no children and no closing tag — `<img>`, `<input>`, `<meta>`, `<link>`, `<br>`, `<hr>`
- **HTML5 Syntax**: Void elements do not require XML trailing slashes (prefer `<meta charset="utf-8">` over `<meta ... />`)

</div>
<div class="card">

### Global & Boolean Attributes

- **Core Global Attributes**: `id` (unique per document), `class`, `lang` (inline language overrides), `data-*`, `hidden`, `inert`
- **Boolean Attributes**: Presence equals `true`; absence equals `false`
- **Clean Syntax**: `<button disabled>`, `<input required>`, `<details open>`
- **Anti-Pattern Warning**: Writing `disabled="false"` STILL evaluates to `true`! Never write redundant `disabled="disabled"`

</div>
</div>
<div class="callout">
<strong>Engineering Rule:</strong> Always write boolean attributes in bare presence form. To disable a boolean state dynamically in JavaScript, assign the IDL boolean property (<code>el.disabled = false</code>) or call <code>removeAttribute()</code>.
</div>
</div>

<!--
The WHATWG specification defines a fixed set of void elements (`area`, `base`, `br`, `col`, `embed`, `hr`, `img`, `input`, `link`, `meta`, `source`, `track`, `wbr`) that syntactically cannot contain child nodes or end tags; trailing slashes on HTML void elements are ignored by the HTML parser and only have semantic meaning in foreign elements such as SVG or MathML. Boolean attributes frequently trip up newcomers: the presence of the attribute name on a start tag always represents true regardless of the string value assigned, meaning `required="false"` still enforces the required constraint.
-->

---
<!-- header: '2.1 Document Anatomy & DOM Tree' -->

## 2.1 Nesting Rules, Content Models & DOM Tree Hierarchy

<div class="card-deck">
<div class="flow-strip">
  <div class="flow-node"><strong>HTML Byte Stream</strong>UTF-8 Decoding</div>
  <div class="flow-arrow">➔</div>
  <div class="flow-node"><strong>Tokenization</strong>State Machine Lexer</div>
  <div class="flow-arrow">➔</div>
  <div class="flow-node"><strong>Tree Construction</strong>Content Model Rules</div>
  <div class="flow-arrow">➔</div>
  <div class="flow-node"><strong>DOM Tree</strong>Live Node Hierarchy</div>
</div>

<div class="two-columns">
<div class="card">

### Strict LIFO Nesting & Pitfalls

- **Valid Nesting (Last-In, First-Out)**: `<p>Read the <strong>important notice</strong>.</p>`
- **Broken Nesting**: `<p><strong>Text</p></strong>` ➔ Triggers the parser's Adoption Agency error-recovery algorithm, creating unexpected DOM nodes
- **Forbidden Nesting**: Never nest interactive elements (`<button>` inside `<a>`), and never place `<div>` or `<ul>` inside `<p>` (implicitly auto-closes `<p>`)

</div>
<div class="card">

### HTML5 Content Models

- **Metadata**: Document-level configuration inside `<head>` (`<title>`, `<meta>`, `<link>`)
- **Flow**: Most block and inline elements permitted inside `<body>`
- **Sectioning**: Structural outline containers (`<article>`, `<section>`, `<nav>`, `<aside>`)
- **Phrasing**: Text and inline-level markup within paragraphs (`<span>`, `<strong>`, `<code>`, `<a>`)

</div>
</div>
</div>

<!--
HTML5 specifies a deterministic four-stage parsing pipeline: byte decoding, preprocessing, state-machine tokenization, and tree construction. Unlike XML's draconian error handling, HTML5 defines interoperable error recovery so every browser constructs the exact same DOM tree even from malformed markup. However, relying on parser recovery creates subtle bugs: because `<p>` only accepts Phrasing Content, encountering a block-level `<div>` or `<table>` inside an open `<p>` automatically closes the paragraph element first, breaking intended parent-child relationships in CSS selectors and JavaScript queries. Validating markup with the W3C Nu Html Checker catches content-model violations early.
-->

---
<!-- header: '2.2 Semantic Landmarks & Content Grouping' -->

## 2.2 Beyond `div`-Soup: Why Semantic HTML Matters

<div class="card-deck">
<div class="two-columns">
<div class="card">

### ❌ Anti-Pattern: `div`-Soup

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
  <div class="card"><h4>♿ Accessibility</h4>Screen readers jump directly to landmarks without listening through repetitive navigation bars.</div>
  <div class="card"><h4>🔍 SEO & Machine Reading</h4>Crawlers and Reader Modes accurately separate primary articles from sidebars and footers.</div>
  <div class="card"><h4>🛠️ Built-in Behavior</h4>Native tags include keyboard focus, activation keys, and clear architecture with less boilerplate.</div>
</div>
</div>

<!--
Generic `div`-soup relies exclusively on `<div>` and `<span>` elements styled via CSS classes, stripping away structural meaning. Alongside the DOM tree, every browser constructs an Accessibility Tree consumed by screen readers (NVDA, VoiceOver, JAWS) and voice-control software. Generic `<div>` nodes map to meaningless `generic` roles, whereas semantic elements automatically expose standardized WAI-ARIA landmark roles (`main`, `navigation`, `banner`, `contentinfo`), enabling assistive technology users to jump across page regions with a single keystroke. Search engines and AI agents similarly weight `<main>`, `<article>`, and heading hierarchies when indexing primary content.
-->

---
<!-- header: '2.2 Semantic Landmarks & Content Grouping' -->

## 2.2 The 8 Core HTML5 Semantic Landmark Elements

<div class="card-deck">

| HTML5 Element | Implicit ARIA Role | Semantic Purpose & Best Practices | Cardinality & Nesting Rules |
| :--- | :--- | :--- | :--- |
| `<header>` | `banner` (top-level) | Site masthead, logo, or introductory block of an article | At most 1 top-level `banner`; `<article>` may have its own header |
| `<nav>` | `navigation` | Major navigation blocks (primary menu, breadcrumbs, pagination) | Label multiple `<nav>` regions distinctly via `aria-label` |
| `<main>` | `main` | Unique, dominant primary content of the current view | **Strictly 1** visible `<main>` per page; never inside `<aside>` |
| `<search>` | `search` | Dedicated wrapper for search/filter forms (replaces `role="search"`) | Native HTML Living Standard element wrapping `<form>` |
| `<article>` | `article` | Self-contained, independently distributable composition (post, card) | May contain its own `<header>`, `<footer>`, and heading |
| `<section>` | `region` (when named) | Thematic grouping of content, typically with a heading (`h2`–`h6`) | Use `<div>` for purely visual styling wrappers; do not overuse |
| `<aside>` | `complementary` | Tangentially related content (sidebar, glossary, related links) | Removing it must not break comprehension of `<main>` |
| `<footer>` | `contentinfo` (top-level) | Copyright, legal notices, contact links, or article authorship | At most 1 top-level `contentinfo` per page |

</div>

<!--
According to the HTML Accessibility API Mappings (HTML-AAM) specification, `<header>` and `<footer>` only expose the top-level `banner` and `contentinfo` landmark roles when they are not nested inside sectioning elements (`<article>`, `<aside>`, `<main>`, `<nav>`, `<section>`). Limiting a page to one `banner`, one `main`, and one `contentinfo` prevents landmark clutter for screen reader users. Introduced into the HTML Living Standard in 2023, `<search>` natively conveys the `search` landmark role without requiring `<div role="search">`. Likewise, `<section>` only exposes a `region` landmark when given an accessible name via `aria-labelledby` or `aria-label`.
-->

---
<!-- header: '2.2 Semantic Landmarks & Content Grouping' -->

## 2.2 Heading Hierarchy (`h1`–`h6`) & Content Grouping

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Sequential Heading Rules (`h1`–`h6`)

- **Single `<h1>` per Page**: Represents the main topic of the view (a modal `<dialog>` is a separate scope and may use its own `<h1>`)
- **No Skipped Levels**: Follow strict order `<h1>` ➔ `<h2>` ➔ `<h3>`; **never** jump directly from `<h2>` to `<h4>`
- **Semantics over Font Size**: Never choose `<h4>` just to get smaller text; control typography purely with CSS
- **Navigation Backbone**: Screen reader users rely primarily on heading lists to scan page structure

</div>
<div class="card">

### Attribution & Grouping Elements

- **`<figure>` & `<figcaption>`**: Groups self-contained diagrams, code listings, or quotes referenced from the main flow; place `<figcaption>` first or last
- **`<blockquote>` & `<cite>`**: Use `blockquote` with `cite="URL"` for extended quotes; `<cite>` marks the **title of a work** (not the author's name)
- **`<pre><code>`**: Combine `<pre>` (whitespace preservation) with `<code>` (code semantics); add `tabindex="0"` and `role="region"` if horizontally scrollable

</div>
</div>
<div class="callout">
<strong>Anti-Pattern Reminder:</strong> Never use <code>&lt;blockquote&gt;</code> purely for visual indentation, and do not wrap every decorative icon in <code>&lt;figure&gt;</code>; reserve <code>&lt;figure&gt;</code> for distinct, referenced units or captioned visuals.
</div>
</div>

<!--
Longitudinal WebAIM screen reader surveys consistently show that nearly 70% of respondents navigate an unfamiliar page first by jumping through its headings. Although an early HTML5 draft proposed a Document Outline Algorithm that would auto-adjust nested `<h1>` elements inside `<section>` tags, no browser or assistive technology ever implemented it, and WHATWG formally removed it from the specification. Developers must therefore maintain an explicit sequential `h1`–`h6` hierarchy. For content attribution, note that `<cite>` specifically identifies the title of a creative work (e.g., a book, paper, or specification), while scrollable `<pre><code>` blocks require `tabindex="0"` and an accessible region name so keyboard-only users can focus and scroll them.
-->

---
<!-- header: '2.3 Links, Lists, Tables & Responsive Media' -->

## 2.3 Links `<a>` vs Buttons `<button>` & List Semantics

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Clear Division: `<a>` vs `<button>`

- **`<a href="...">` (Navigation)**: Navigates to another URL, downloads a file, or jumps to an anchor (`#faq`); supports right-click "Open in New Tab"
- **`<button type="button">` (Actions)**: Opens modals, toggles drawers, or triggers JS logic; **always set `type="button"`** for non-submit buttons inside forms
- **Never `<div onclick>`**: Loses keyboard `Tab` focus, `Enter`/`Space` activation, and implicit accessibility roles
- **External Links**: Pair `target="_blank"` with `rel="noopener"`

</div>
<div class="card">

### Semantic Lists &amp; Breadcrumb Navigation

- **`<ul>`** (unordered), **`<ol>`** (ordered steps/hierarchy), **`<dl>`** (`<dt>`/`<dd>` key-value metadata)
- **Standard Breadcrumb Pattern**: Wrap `<ol>` inside `<nav aria-label="Breadcrumb">` and mark the active item with `aria-current="page"`:

```html
<nav aria-label="Breadcrumb">
  <ol>
    <li><a href="/">Home</a></li>
    <li><a href="/web/">Web Course</a></li>
    <li aria-current="page">Ch02 HTML5</li>
  </ol>
</nav>
```

- 📱 On mobile, scroll horizontally or collapse to a compact "‹ Back to parent" link to save above-the-fold space

</div>
</div>
</div>

<!--
The maxim "Links go places, buttons do things" encapsulates both keyboard ergonomics and assistive technology expectations. Native `<a href>` elements activate only on `Enter`, whereas native `<button>` elements activate on both `Enter` and `Space` and expose the `button` role to voice-control software (allowing users to say "Click Submit"). Inside a `<form>`, any `<button>` lacking an explicit `type` attribute defaults to `type="submit"` per the HTML specification; omitting `type="button"` on auxiliary controls (such as help triggers or modal openers) is a frequent source of accidental form submissions.
-->

---
<!-- header: '2.3 Links, Lists, Tables & Responsive Media' -->

## 2.3 Accessible Data Tables (`<table>`)

<div class="card-deck">
<div class="two-columns-64">
<div class="card">

### Semantic Data Table Markup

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
</table>
```

</div>
<div class="card">

### Data Table Accessibility Rules

- **`<caption>`**: Must be the first child of `<table>`, providing an accessible name and visible table title
- **Structural Groups**: Separate `<thead>`, `<tbody>`, and `<tfoot>` so browsers and print stylesheets repeat headers across page breaks
- **`<th scope="col|row">`**: Programmatically binds headers to data cells so screen readers announce column and row context on every `<td>`
- **No Layout Tables**: Reserve `<table>` strictly for 2D tabular data; use CSS Grid / Flexbox for page layouts

</div>
</div>
</div>

<!--
Sighted readers scan row and column headers visually in two dimensions, but screen reader users traverse cells sequentially. Without `<th>` elements and explicit `scope="col"` / `scope="row"` attributes, assistive technologies read isolated values without context. For multi-level tables with merged `colspan` or `rowspan` headers, bind cells explicitly using the `headers` attribute referencing header `id`s. On narrow mobile viewports, keep native `<table>` semantics intact by wrapping wide tables in a horizontally scrollable container (`overflow-x: auto`, `tabindex="0"`, `role="region"`) rather than replacing tables with unsemantic `<div>` grids.
-->

---
<!-- header: '2.3 Links, Lists, Tables & Responsive Media' -->

## 2.3 Responsive Images & Core Web Vitals Attributes

<div class="card-deck">
<div class="two-columns">
<div class="card">

### `alt` Text & Performance Attributes

- **Meaningful `alt`**: Concisely describe informative visuals; use empty **`alt=""`** on purely decorative images (never omit `alt`)
- **Prevent Layout Shift (CLS)**: Specify intrinsic `width` and `height` on every `<img>` and `<video>` so browsers reserve exact aspect ratio space
- **Accelerate LCP**: Add `fetchpriority="high"` to above-the-fold hero images; **never** apply `loading="lazy"` to LCP images!
- **Defer Off-Screen Media**: Apply `loading="lazy"` to below-the-fold images and iframes to conserve bandwidth

</div>
<div class="card">

### Resolution Switching & `<picture>`

```html
<!-- Resolution switching with srcset & sizes -->
<img src="hero-1200.webp"
     srcset="hero-480.webp 480w, hero-1200.webp 1200w"
     sizes="(max-width: 600px) 100vw, 70vw"
     alt="FCU Campus Tech Symposium hero banner"
     width="1200" height="600"
     fetchpriority="high">

<!-- Format negotiation & art direction -->
<picture>
  <source srcset="stage.avif" type="image/avif">
  <source srcset="stage.webp" type="image/webp">
  <img src="stage.jpg" alt="Main auditorium stage"
       width="800" height="450" loading="lazy">
</picture>
```

</div>
</div>
</div>

<!--
Image markup directly governs two critical Core Web Vitals: Cumulative Layout Shift (CLS) and Largest Contentful Paint (LCP). Declaring intrinsic `width` and `height` attributes enables the browser's user-agent stylesheet to compute the image's aspect ratio prior to download, eliminating sudden layout jumps. Priority Hints (`fetchpriority="high"`) instruct the HTML Preload Scanner to elevate the LCP hero image in the network fetch queue; conversely, putting `loading="lazy"` on an above-the-fold hero delays fetching until layout completes, severely degrading LCP. Use `srcset` and `sizes` for viewport-proportional resolution selection, and reserve `<picture>` for art direction (different crops per breakpoint) or modern codec negotiation (AVIF/WebP with safe fallback).
-->

---
<!-- header: '2.4 Modern HTML5 Forms & Input Semantics' -->

## 2.4 Modern HTML5 Form Architecture & Grouping

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Semantic Containers & Labeling

- **`<form action method>`**: Use `method="GET"` for idempotent queries (wrapped in `<search>`); use `method="POST"` for mutations and sensitive payloads
- **`<fieldset>` & `<legend>`**: Group related controls (radio groups, personal info); `<legend>` must be the first child
- **Explicit `<label for="id">`**: Expands clickable tap target and provides accessible naming; **never** rely on `placeholder` alone (disappears on input)
- **Persistent Hints**: Link format instructions or error messages to inputs with `aria-describedby`

</div>
<div class="card">

### Selection Control Decision Matrix

| Options | Choice Type | Element | Usability & A11y Rationale |
| :--- | :--- | :--- | :--- |
| **1** | Binary toggle | `checkbox` | Reversible with `Space` key |
| **2–5** | Single exclusive | `radio` | Zero-click immediate scanning |
| **6+** | Single exclusive | `<select>` | Conserves vertical viewport space |
| **10+** | Dynamic lookup | `<datalist>` | Lightweight keyword filtering |
| **2+** | Multi-select | `checkbox` | Standard non-exclusive semantics |

<div class="callout" style="margin-top:8px; font-size:15.5px;">
<strong>Mental Model:</strong> Expose 2–5 mutually exclusive options as visible radio buttons; switch to <code>&lt;select&gt;</code> only when space is tight or the list is long.
</div>

</div>
</div>
</div>

<!--
Forms represent the highest-friction interaction surface on the web. Explicitly binding `<label for="field-id">` to `<input id="field-id">` enlarges the interactive hit area on touch screens and programmatically exposes the control's accessible name. Wrapping radio buttons or related controls in `<fieldset>` with a leading `<legend>` ensures screen readers announce the group question before each individual choice. Critical format requirements (such as password length or student ID format) must always remain visible in labels or helper text linked via `aria-describedby`, because `placeholder` text vanishes upon typing and typically suffers from low color contrast.
-->

---
<!-- header: '2.4 Modern HTML5 Forms & Input Semantics' -->

## 2.4 Native Input Types, `inputmode` & `autocomplete`

<div class="card-deck">

| Attribute Axis | Primary Responsibility | Recommended Usage Examples | Common Pitfall & Remedy |
| :--- | :--- | :--- | :--- |
| **`type`** | Semantics, native UI widget & validation | `email`, `url`, `date`, `range`, `search`, `tel`, `number` | **Do NOT use `type="number"` for IDs, ZIPs, or OTPs** (strips leading zeros, wheel-scrolls accidentally) |
| **`inputmode`** | Mobile virtual keyboard layout hint | `<input type="text" inputmode="numeric" pattern="\d{6}">` | Paired with `type="text"`, preserves leading zeros and opens a numeric keypad without spinners |
| **`autocomplete`** | Browser autofill & password manager tokens | `name`, `email`, `organization`, `tel`, `current-password`, `new-password` | Avoid `autocomplete="off"` on contact/auth fields (browsers intentionally ignore it) |
| **Identifier Hints** | Prevents mobile autocorrect from mangling codes | `autocorrect="off" autocapitalize="none" spellcheck="false"` | Apply to usernames, emails, URLs, and ID codes; leave enabled for free-text comments |

<div class="callout">
<strong>The Input Triad:</strong> <code>type</code> governs validation &amp; widget, <code>inputmode</code> governs the soft keyboard, and <code>autocomplete</code> governs autofill — combine them harmoniously (e.g., <code>type="email" inputmode="email" autocomplete="email"</code>).
</div>
</div>

<!--
The `type`, `inputmode`, and `autocomplete` attributes control three orthogonal capabilities that reinforce each other. A pervasive anti-pattern is using `type="number"` for any digit sequence; per the HTML specification, `type="number"` is strictly for numeric quantities supporting arithmetic increments (such as seat count). For structured identifiers like postal codes, credit cards, OTPs, or student IDs, `type="number"` strips leading zeros, allows scientific notation `e`, and changes values on accidental mouse wheel scrolling. Combining `type="text"` with `inputmode="numeric"` and `pattern` eliminates every one of those defects while delivering an optimal mobile keypad. Distinguishing `autocomplete="current-password"` (sign-in) from `autocomplete="new-password"` (registration) ensures password managers offer accurate credential suggestions.
-->

---
<!-- header: '2.4 Modern HTML5 Forms & Input Semantics' -->

## 2.4 Built-in Constraint Validation & `<datalist>`

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Declarative Validation & Suggestions

```html
<label for="dept">Department (required)</label>
<input id="dept" name="dept" type="text"
       list="dept-list" autocomplete="organization"
       required minlength="2" maxlength="40">
<datalist id="dept-list">
  <option value="Information Engineering & CS"></option>
  <option value="Electrical Engineering"></option>
  <option value="AI Technology Program"></option>
</datalist>

<label for="sid">Student ID (1 uppercase + 7 digits)</label>
<input id="sid" name="sid" type="text"
       pattern="[A-Z]\d{7}" required>
```

</div>
<div class="card">

### Validation Timing, UX & Security Rule

- **CSS `:user-invalid`**: Highlights errors **only after user interaction** (blur or submit), preventing harsh red borders on initial page load (far superior to raw `:invalid`)
- **Custom Messages**: Use ValidityState API (`setCustomValidity()`) to explain *how* to fix errors, and clear on `input`
- **Two-Layer Defense Law**:
  - **Client-side HTML5 Validation = UX** (fast feedback, fewer failed round trips)
  - **Server-side Validation = Security** (browser constraints can be bypassed via DevTools or `curl`; never trust client input alone)

</div>
</div>
</div>

<!--
HTML5 Constraint Validation (`required`, `minlength`, `maxlength`, `min`, `max`, `step`, `pattern`) provides declarative client-side validation without external libraries. Historically, styling errors with the raw `:invalid` CSS pseudo-class caused empty required fields to appear broken the moment a page loaded; modern CSS `:user-invalid` and `:user-valid` (Baseline Widely Available) delay error presentation until after the user interacts with the field or submits the form. From a security engineering perspective, client-side validation strictly improves user experience and must always be mirrored by authoritative server-side validation to prevent tampering and injection attacks.
-->

---
<!-- header: '2.5 Native Interactive HTML & Accessibility' -->

## 2.5 Native Interactive HTML (1): `<dialog>` Modal

<div class="card-deck">
<div class="two-columns-64">
<div class="card">

### Declarative Close & Minimal JS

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
  dlg.returnValue = '';         // prevent stale value
});
```

</div>
<div class="card">

### 5 Free Guarantees of `.showModal()`

- **Top Layer Rendering**: Automatically sits above every `z-index` stacking context
- **Automatic Inert Background**: Underlying page cannot be clicked or tabbed into
- **Native `::backdrop`**: Style the dimmed overlay cleanly; add `overscroll-behavior: contain` to prevent scroll chaining
- **Focus & `Esc` Handling**: Traps focus inside, dismisses on `Esc`, and **returns focus to the trigger button** on close
- **Zero Redundant ARIA**: Never add `role="dialog"` or `aria-modal` to native `<dialog>`

</div>
</div>
</div>

<!--
Hand-building an accessible modal dialog from `<div>` elements requires complex JavaScript to manage focus trapping, keyboard interception, background inertness, stacking-context escapes, and focus restoration. The native `<dialog>` element opened via `.showModal()` (distinct from non-modal `.show()`) delegates all of these behaviors to the browser engine. Submitting a `<form method="dialog">` closes the dialog natively without triggering navigation and populates `dialog.returnValue` with the clicked button's `value` (reset `returnValue = ''` inside the `close` listener so subsequent `Esc` dismissals do not leak stale choices). The `closedby="any"` attribute adds native light-dismiss on backdrop clicks as progressive enhancement, while `overscroll-behavior: contain` on `dialog:modal` and `dialog::backdrop` prevents background scroll chaining.
-->

---
<!-- header: '2.5 Native Interactive HTML & Accessibility' -->

## 2.5 Native Interactive HTML (2): `[popover]` & `<details>`

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Zero-JS `[popover]` & Exclusive `<details>`

```html
<!-- Non-modal help popover with light-dismiss -->
<button type="button" popovertarget="help-tip">
  ℹ️ Student ID Format
</button>
<div id="help-tip" popover="auto">
  <p>Enter 1 uppercase letter + 7 digits (D1234567).</p>
</div>

<!-- Exclusive accordion via shared name attribute -->
<section aria-labelledby="faq-title">
  <h2 id="faq-title">Frequently Asked Questions</h2>
  <details name="faq" open>
    <summary>Is a certificate provided?</summary>
    <p>Yes, digital certificates are issued post-event.</p>
  </details>
  <details name="faq">
    <summary>Is lunch included?</summary>
    <p>Registered attendees receive a complimentary box.</p>
  </details>
</section>
```

</div>
<div class="card">

### Native Overlay & Disclosure Matrix

| Primitive | Modality | Focus Behavior | Dismiss Mechanism | Best Use Case |
| :--- | :--- | :--- | :--- | :--- |
| `<dialog>` (`.showModal`) | **Modal** (blocks page) | Automatic trap | `Esc` / Form / `closedby` | Confirmations, critical forms |
| `[popover]` | **Non-modal** | Standard `Tab` flow | Light-dismiss (`auto`) | Tooltips, menus, toasts |
| `<details>` | **Inline Disclosure** | Standard `Tab` flow | Toggle `<summary>` | FAQs, inline accordions |

<div class="callout-warn callout" style="margin-top:8px; font-size:15.5px;">
<strong>Pitfall Warning:</strong> Never nest headings (<code>&lt;h3&gt;</code>) or interactive buttons inside <code>&lt;summary&gt;</code> (screen readers drop heading semantics), and never call <code>showModal()</code> on a <code>[popover]</code> element.
</div>

</div>
</div>
</div>

<!--
Both the Popover API (Baseline Newly Available since Jan 2025) and mutually exclusive `<details name="...">` accordions (Baseline Newly Available since Sep 2024) eliminate substantial JavaScript UI dependencies. Elements with `popover="auto"` promote to the browser Top Layer (avoiding `overflow: hidden` clipping), automatically light-dismiss on outside clicks or `Esc`, and close sibling auto-popovers without trapping focus. Native `<details>` elements automatically open when the browser's Find-in-Page (`Ctrl/Cmd+F`) matches hidden text inside them; sharing a `name` attribute enforces one-open-at-a-time exclusivity, though designers should weigh whether users benefit from comparing multiple expanded answers simultaneously.
-->

---
<!-- header: '2.5 Native Interactive HTML & Accessibility' -->

## 2.5 Focus Boundaries (`inert`) & First Rule of ARIA

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Focus Management & Global `inert`

- **`inert` Attribute**: Removes entire inactive regions (off-screen drawers, background shells, inactive wizard steps) from keyboard `Tab` order and the Accessibility Tree
- **Respect Natural DOM Order**: Never use positive `tabindex` (`1`, `2`) — it fractures page navigation; only use `0` (natural tab order) or `-1` (programmatic focus)
- **Align Visual & DOM Order**: Avoid reordering interactive controls with CSS `order` or `row-reverse`

</div>
<div class="card">

### First Rule of WAI-ARIA

> "If you can use a native HTML element or attribute with the semantics and behavior you require **already built in**, do so instead of repurposing a generic element with ARIA."

- **Anti-Pattern**: `<div role="button" tabindex="0">Submit</div>` (missing `Enter`/`Space` handlers and `disabled` state)
- **Correct**: `<button type="submit">Submit</button>`
- **Valid ARIA Uses**: Dynamic states HTML lacks, e.g., `aria-live="polite"` (status updates), `aria-describedby`, `aria-current="page"`

</div>
</div>
<div class="callout">
<strong>3-Step Accessibility Quick Audit:</strong> ① Operate the entire page using keyboard only (<code>Tab</code> / <code>Shift+Tab</code> / <code>Enter</code> / <code>Esc</code>); ② Inspect DevTools Accessibility Tree; ③ Run Lighthouse Accessibility audit.
</div>
</div>

<!--
WAI-ARIA exists to bridge semantic gaps for complex dynamic widgets (such as tree grids or live-region status announcements), not to reinvent native HTML controls. As the accessibility community emphasizes, "No ARIA is better than bad ARIA": adding `role="button"` to a `<div>` declares a promise to assistive technologies without supplying keyboard activation, focusability, or disabled-state behavior. The global `inert` attribute (Baseline Widely Available) cleanly isolates hidden or disabled subtrees from pointer events, keyboard focus, find-in-page, and assistive technologies with a single declarative attribute, and should be paired with muted visual styling (`[inert] { opacity: 0.5; }`) when visible.
-->

---
<!-- header: 'Concept Check (CCQ)' -->

## Concept Check Question (CCQ 1)

<div class="ccq-columns">
<div class="ccq-text">

Inside a `<form>`, a designer places an interactive control labeled "Format Help" that opens a modal dialog without submitting the form. Which HTML markup best follows semantic and accessibility standards?

- **A.** Use `<a href="#" onclick="openHelp()">Format Help</a>` with an empty hash link to prevent page navigation
- **B.** Use `<button type="button" id="help-btn">Format Help</button>` wired to an event listener opening the dialog
- **C.** Use `<button id="help-btn">Format Help</button>` without a type attribute so the browser treats it as non-submit
- **D.** Use `<div role="button" tabindex="0">Format Help</div>` so the generic container mimics button semantics safely

</div>
<div class="ccq-logo">
<div class="ccq-badge-card">
<div class="ccq-badge-icon">🧠</div>
<strong>CCQ 1</strong><br>
Interactive Semantics &amp;<br>Form Button Defaults
</div>
</div>
</div>

<!--
This question evaluates three interlocking concepts: (1) `<a href>` is strictly for URL navigation whereas `<button>` is for in-page actions; (2) inside a `<form>`, any `<button>` without an explicit `type` attribute defaults to `type="submit"`, accidentally triggering form submission; and (3) per the First Rule of ARIA, native `<button type="button">` delivers built-in `Enter`/`Space` keyboard activation and accessible naming without inline `onclick` CSP violations or incomplete `div role="button"` emulation. Therefore, B is the correct answer.
-->

---
<!-- header: 'Concept Check (CCQ)' -->

## Concept Check Question (CCQ 2)

<div class="ccq-columns">
<div class="ccq-text">

An event landing page features an above-the-fold full-width hero banner (the LCP image) and a "Confirm Registration" modal that must block background interaction until the user responds. Which combination of HTML5 features is most appropriate?

- **A.** Add `loading="lazy"` with explicit dimensions on the hero image; open the confirmation using `popover="auto"` to lock the page
- **B.** Add `fetchpriority="high"` with explicit dimensions on the hero image; open the confirmation using `<dialog>` via `.showModal()`
- **C.** Omit `width` and `height` on the hero image for fluid scaling; open the confirmation using `<dialog>` via `.show()`
- **D.** Add `loading="lazy"` and `fetchpriority="low"` on the hero image; display the confirmation inside an expanded `<details open>`

</div>
<div class="ccq-logo">
<div class="ccq-badge-card">
<div class="ccq-badge-icon">⚡</div>
<strong>CCQ 2</strong><br>
Core Web Vitals Media &amp;<br>Native Overlay Matrix
</div>
</div>
</div>

<!--
This question synthesizes Section 2.3 (Core Web Vitals media optimization) and Section 2.5 (Native Overlay Decision Matrix). An above-the-fold hero banner is the page's LCP candidate and requires `fetchpriority="high"` plus intrinsic `width` and `height` (preventing CLS), never `loading="lazy"`. A blocking confirmation overlay requires modal focus containment and an inert background, which only `<dialog>` opened with `.showModal()` provides natively (`.show()` and `[popover]` remain non-modal). Therefore, B is the correct answer.
-->

---
<!-- header: 'Pair Discussion & Audit' -->

## 🗣️ Pair Audit Challenge: Spot 5 Semantic & A11y Defects

<div class="discussion-columns">
<div class="discussion-text">

Discuss with a partner for **5 minutes**. Identify **5 architectural, form, or performance defects** in the snippet below and propose modern HTML5 fixes:

```html
<div class="banner">
  <img src="hero.webp" loading="lazy">
  <h4>2026 FCU Tech Symposium</h4>
</div>
<form>
  <input type="number" placeholder="Student ID (e.g. 0123456)">
  <div onclick="showRules()">View Rules</div>
  <button>Save Draft</button>
</form>
```

- **Audit Checklist**: Landmarks & heading levels, image `alt`/CLS/LCP, input type & `<label>`, button semantics, and default form button types.

</div>
<div class="discussion-logo">
<div class="ccq-badge-card">
<div class="ccq-badge-icon">🔍</div>
<strong>Code Audit</strong><br>
5-Min Pair Review<br>Find 5 Defects
</div>
</div>
</div>

<!--
This compact 9-line snippet encapsulates five prevalent real-world HTML defects: (1) the above-the-fold hero image lacks `alt`, lacks `width`/`height` (causing CLS), and misuses `loading="lazy"` instead of `fetchpriority="high"` (hurting LCP); (2) semantic landmarks (`<header>`/`<main>`) are absent and the primary heading skips down to `<h4>` instead of `<h1>`; (3) `type="number"` strips leading zeros from IDs (use `type="text" inputmode="numeric"`) and relies solely on `placeholder` without `<label for>`; (4) `<div onclick="showRules()">` breaks keyboard navigation and CSP (replace with `<button type="button">` + `addEventListener`); and (5) "Save Draft" lacks `type="button"`, so it defaults to `type="submit"` inside `<form>`.
-->

---
<!-- header: 'Lab 02 Preview' -->

## 🧪 Lab 02 Preview: FCU Campus Tech Symposium

<div class="card-deck">
<div class="two-columns">
<div class="card">

### What You Will Build in Modern HTML5

- **Complete Landmark Architecture**: `<header>`, `<nav>`, `<main>`, `<search>`, `<article>`, `<aside>`, `<footer>` — zero `div`-soup
- **Captioned Media & Accessible Table**: `<figure>` / `<figcaption>` visual banner plus a schedule `<table>` with `<caption>` and `<th scope>`
- **Accessible Registration Form**: `<fieldset>` / `<legend>`, `<label for>`, `inputmode`, `autocomplete`, `<datalist>`, and `:user-invalid`
- **Zero-Bloat Native Interactions**: `<dialog>` registration preview modal, `[popover]` ID format helper, and exclusive `<details name="faq">` FAQ

</div>
<div class="card">

### Lab Manual & Live Demo Links

- 📘 **Lab Manual**: [Lab 02 Semantic HTML5 & Native Interactive Components](../../lab.html?file=LabDemo/u02_html/lab02_semantic_html.md)
- 🚀 **Live Runnable Demo**: [Launch FCU Campus Tech Symposium Demo](../../LabDemo/u02_html/demo/index.html)
- 🔬 **Verification Tools**:
  - Chrome DevTools ➔ Elements ➔ **Accessibility Tree**
  - Keyboard-only walkthrough (`Tab`, `Shift+Tab`, `Enter`, `Space`, `Esc`)
  - Lighthouse Accessibility audit (target ≥ 95)

</div>
</div>
</div>

<!--
Lab 02 translates every concept in Chapter 02 into a complete, zero-dependency runnable project ("FCU Campus Tech Symposium"). The reference implementation strictly enforces separation of concerns across `index.html`, `style.css`, and minimal `app.js`: JavaScript is confined to `.showModal()` invocation, live session filtering inside `<search>`, and safe DOM updates via `replaceChildren()` (no `innerHTML` and no inline event handlers). Students verify every landmark, form relationship, and native overlay directly inside Chrome DevTools' Accessibility Tree.
-->

---
<!-- header: 'Reference Answers & Summary' -->

## ✅ Reference Answers & Chapter 02 Takeaways

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Reference Answers (CCQ & Audit)

- **CCQ 1 Answer: B**
  Non-submit action buttons inside `<form>` must explicitly declare `<button type="button">` for native keyboard support without accidental form submission.
- **CCQ 2 Answer: B**
  Hero LCP images need `fetchpriority="high"` + `width`/`height`; blocking confirmations require `<dialog>` opened via `.showModal()`.
- **Pair Audit 5 Fixes**: Add `alt` + dimensions + `fetchpriority="high"`; use `<header>` + `<h1>`; switch ID to `type="text" inputmode="numeric"` + `<label>`; replace `<div onclick>` with `<button type="button">`; explicitly type form buttons.

</div>
<div class="card">

### Three Architectural Takeaways

1. **Semantics Before Styling**: Build a clear, accessible document outline with landmarks, headings, and forms that reads cleanly even without CSS.
2. **Native Platform First**: Leverage `<dialog>`, `[popover]`, `<details>`, `inert`, and native form validation before reaching for heavy JS UI libraries.
3. **Layered UX & Security**: Protect Core Web Vitals with image dimensions and priority hints, and remember: client validation is for UX, server validation is for Security.

</div>
</div>
</div>

<!--
These three architectural principles transfer directly to every modern front-end framework (React, Vue, Angular, Svelte, or Next.js). Regardless of the abstraction layer, browsers ultimately parse and render HTML into the DOM and Accessibility Tree. Mastering semantic landmarks, input ergonomics, resource prioritization, and native interactive primitives equips engineers with a durable foundation before advancing to CSS3 layout systems in Chapter 03 and JavaScript DOM programming in Chapter 04.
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
