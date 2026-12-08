---
marp: true
theme: web-theme
_class: lead
paginate: true
html: true
header: 'Web Programming (Web) | Ch03 CSS3'
footer: '[nlh·teach](https://nlhsueh.github.io/teach/) · [Web Programming (Web)](../../index.html) <span class="footer-nav-group"><a class="footer-ch-nav" href="slide02e_html.html" title="Previous Chapter: Ch02 HTML5" aria-label="Previous Chapter: Ch02 HTML5">‹</a><a class="footer-ch-nav" href="slide04e_js.html" title="Next Chapter: Ch04 JavaScript" aria-label="Next Chapter: Ch04 JavaScript">›</a></span>'
---

# Chapter 03: Modern CSS3 Styling, Layout & Responsive Design

### Selectors, Cascade Layers, Flexbox, CSS Grid & Container Queries

Prof. Nien-Lin Hsueh (薛念林 教授)
Department of Information Engineering and Computer Science, Feng Chia University

> "Modern CSS has evolved from decorative styling into a declarative UI engineering language uniting selector queries, cascade architecture, two-dimensional mathematical grids, and component-level responsiveness."

<!--
Building on semantic HTML5 document structure from Chapter 02, this chapter delivers a full-depth university treatment of modern CSS3 engineering. Topics cover all seven categories of CSS selectors plus native nesting and @scope, the W3C CSS Cascading and Inheritance Level 5 resolution pipeline and Cascade Layers, modern length units and OKLCH color science, box-model geometry and stacking contexts, one-dimensional Flexbox and two-dimensional CSS Grid layout systems, mobile-first responsive web design, Container Queries, GPU-composited motion, and framework selection trade-offs. Across 60 slides, four live interactive laboratories and six Concept Check Questions reinforce production-ready mastery.
-->

---
<!-- _class: outline-slide -->
<!-- header: 'Chapter Outline' -->

## Chapter Outline

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Styling Engine, Design Systems & Box Model

- [**3.1 CSS Syntax & Complete Selectors**](#3)
  - 7 selector categories, Nesting, <code>@scope</code> &amp; Selector Inspector Lab
- [**3.2 Cascade, Inheritance & Cascade Layers**](#15)
  - Resolution pipeline, specificity tuples, reset keywords &amp; <code>@layer</code>
- [**3.3 Units, Color, Typography & Design Tokens**](#21)
  - <code>dvh</code>/<code>cqi</code>, <code>oklch()</code>, typography &amp; 4-tier Design Tokens
- [**3.4 Box Model, Display & Positioning**](#28)
  - <code>border-box</code> calculator, margin collapse, logical props &amp; <code>z-index</code>

</div>
<div class="card">

### Modern Layout, RWD & Applied Verification

- [**3.5 One-Dimensional Layout: Flexbox**](#36)
  - Main/cross axis playground, <code>flex</code> sizing algorithm &amp; UI patterns
- [**3.6 Two-Dimensional Layout: CSS Grid**](#42)
  - <code>fr</code>, <code>auto-fit</code>/<code>minmax()</code>, <code>subgrid</code> &amp; selection matrix
- [**3.7 RWD, Container Queries & Accessible Motion**](#47)
  - <code>@container</code> simulator, mobile UI patterns, GPU motion &amp; dark mode
- [**3.8 CSS Frameworks, Lab & Summary**](#54)
  - Bootstrap vs. Tailwind CSS, Pair Refactor &amp; Lab 03 preview

</div>
</div>

<div class="callout">
<strong>Course Map:</strong> Includes <strong>4 Live Interactive Labs</strong> (Selector Matcher &amp; Specificity Inspector, Box Model Calculator, Flexbox Axis Playground, Grid &amp; <code>@container</code> Width Resizer) and <strong>6 Concept Check Questions (CCQ)</strong>.
</div>
</div>

<!--
This chapter spans eight structured lecture units progressing from low-level browser styling mechanics to component-driven responsive engineering. The first half establishes complete selector fluency, cascade governance, modern units, perceptual color spaces, typography, box geometry, and stacking contexts. The second half constructs complementary mental models for Flexbox and CSS Grid, then applies them to mobile-first responsive design, container queries, compositor-friendly animation, and styling framework architecture. Every unit highlights recurring production defects so students build systematic debugging intuition.
-->

---
<!-- _class: lead -->
<!-- header: '3.1 CSS Syntax & Complete Selectors' -->

# 3.1 CSS Syntax & Complete Selectors

### CSSOM Parsing & The Seven Categories of Selectors

> "Selectors are the DOM query language of CSS—mastering all seven categories lets you build expressive, low-coupling interfaces with clean HTML."

<!--
This twelve-slide unit introduces CSS rule syntax and browser CSSOM construction before conducting a comprehensive tour of all seven selector categories defined in W3C Selectors Level 3 and Level 4: basic selectors, combinators, attribute selectors, user-action and form-state pseudo-classes, structural pseudo-classes, pseudo-elements, and modern functional selectors alongside native CSS nesting and @scope. The unit concludes with an interactive Selector Matcher and Specificity Inspector laboratory.
-->

---

## CSS Rule Anatomy, Inclusion Methods & CSSOM Parsing

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Anatomy of a CSS Rule

```css
/* Selector */
article.post > h2 {
  /* Property : Value ; (Declaration) */
  color: #0f766e;
  margin-block-end: 0.75rem;
}
```

- **Selector**: Targets a deterministic set of DOM elements
- **Declaration Block (`{ ... }`)**: Semicolon-separated `property: value;` pairs
- **Forward-Compatible Recovery**: Browsers silently ignore unrecognized properties or values without aborting the stylesheet

</div>
<div class="card">

### Three Inclusion Methods & Render Blocking

| Method | Example | Engineering Role |
| :--- | :--- | :--- |
| **External** | `<link rel="stylesheet" href="app.css">` | **Primary standard**: cacheable, decoupled, versionable |
| **Internal** | `<head><style>...</style></head>` | Scoped strictly to above-the-fold Critical CSS or email templates |
| **Inline** | `<div style="color: red">` | **Avoid statically**: high precedence hurts maintenance; dynamic JS only |

- **Render-Blocking CSSOM**: Browsers combine DOM + CSSOM into the Render Tree before first paint to prevent FOUC (Flash of Unstyled Content)

</div>
</div>
</div>

<!--
As the browser parses HTML into the DOM tree, it concurrently downloads and parses stylesheets into the CSS Object Model (CSSOM). Because later CSS rules can override earlier declarations, the rendering engine treats CSS as a render-blocking resource and delays first paint until the CSSOM is ready, avoiding Flash of Unstyled Content (FOUC). CSS error handling is intentionally resilient: unsupported properties or experimental values are discarded at the declaration level while valid sibling declarations continue to apply, enabling safe progressive enhancement across browser generations.
-->

---

## Selector Category 1: Basic Selectors

<div class="card-deck">
<div class="two-columns-64">
<div class="card">

### Five Foundational Selector Forms

| Type | Syntax Example | Matches | Production Guideline |
| :--- | :--- | :--- | :--- |
| **Universal** | `*` | Every element in the document | Reserve for safe defaults like `box-sizing: border-box` |
| **Type** | `p`, `h2`, `a` | Specific HTML tag names | Establish global typography defaults inside `@layer base` |
| **Class** | `.card`, `.btn.primary` | Elements carrying matching `class` | **Primary styling workhorse**: reusable, composable, flat weight |
| **ID** | `#hero` | Unique `id` attribute | **Anchors, labels & JS hooks only**—avoid styling via IDs |
| **Selector List** | `h1, h2, h3` | Union of multiple selectors | Share declarations; one invalid entry invalidates a classic list |

</div>
<div class="card">

### Compound Selectors & Two Classic Pitfalls

```css
/* Compound: single element must match ALL parts */
button.btn.is-active {
  background: #0d9488;
}
```

- **Pitfall 1: Styling with `#id`**
  IDs carry `(1,0,0)` specificity, making variant classes unable to override them and inviting `!important` wars
- **Pitfall 2: Blanket `*` Resets**
  `* { margin: 0; padding: 0; }` strips helpful native form-control and list spacing—reset targeted elements instead

<div class="ui-preview">
<div class="ui-preview-head"><span>🖥️ Rendered Output</span><span>Compound Selector</span></div>
<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
  <button type="button" style="padding:5px 11px;border-radius:6px;border:1px solid #cbd5e1;background:#fff;color:#475569;font-size:12px;">button.btn (Default)</button>
  <button type="button" style="padding:5px 11px;border-radius:6px;border:1px solid #0f766e;background:#0d9488;color:#fff;font-weight:700;font-size:12px;">button.btn.is-active ✅</button>
</div>
</div>

</div>
</div>
</div>

<!--
Basic selectors form the atomic building blocks of every CSS query. Classes and IDs serve fundamentally different architectural purposes: while an ID must be unique per document and excels at anchor fragments, form label associations, and ARIA references, attaching visual styles to IDs introduces steep (1,0,0) specificity that resists component theming. Writing adjacent basic selectors with no whitespace creates a compound selector requiring all conditions on the same element simultaneously. Comma-separated selector lists share one declaration block, though in traditional syntax a single unrecognized selector drops the entire rule.
-->

---

## Selector Category 2: Combinators & DOM Tree Matching

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Four Tree-Relationship Combinators

| Combinator | Syntax | Structural Relationship |
| :--- | :--- | :--- |
| **Descendant** | `A B` | Any `B` nested at any depth inside `A` |
| **Direct Child** | `A > B` | Only immediate child `B` one level under `A` |
| **Next-Sibling** | `A + B` | The single `B` immediately following `A` (same parent) |
| **Subsequent-Sibling** | `A ~ B` | All `B` elements after `A` sharing the same parent |

- **High-Value Idioms**: `h2 + p` tightens lead paragraph spacing; `li + li` inserts dividers between items while automatically skipping the first item!

</div>
<div class="card">

### Visual Mini DOM Tree Comparison

<div class="web-svg-box" style="padding: 6px 8px;">
<svg viewBox="0 0 470 250" width="100%" style="max-height: 245px;" role="img" aria-label="CSS Combinators DOM tree match diagram">
  <defs>
    <marker id="arr-c" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#64748b"/>
    </marker>
  </defs>
  <rect x="165" y="8" width="140" height="32" rx="7" fill="#134e4a"/>
  <text x="235" y="29" text-anchor="middle" fill="#ffffff" font-family="Fira Code, monospace" font-size="13" font-weight="700">&lt;section&gt;</text>
  <line x1="205" y1="40" x2="65" y2="82" stroke="#64748b" stroke-width="1.8" marker-end="url(#arr-c)"/>
  <line x1="225" y1="40" x2="178" y2="82" stroke="#64748b" stroke-width="1.8" marker-end="url(#arr-c)"/>
  <line x1="248" y1="40" x2="292" y2="82" stroke="#64748b" stroke-width="1.8" marker-end="url(#arr-c)"/>
  <line x1="270" y1="40" x2="405" y2="82" stroke="#64748b" stroke-width="1.8" marker-end="url(#arr-c)"/>
  <rect x="18" y="86" width="92" height="32" rx="7" fill="#e2e8f0" stroke="#64748b" stroke-width="1.5"/>
  <text x="64" y="107" text-anchor="middle" fill="#1e293b" font-family="Fira Code, monospace" font-size="13" font-weight="700">&lt;h2&gt;</text>
  <rect x="130" y="86" width="96" height="32" rx="7" fill="#ccfbf1" stroke="#0d9488" stroke-width="2.2"/>
  <text x="178" y="107" text-anchor="middle" fill="#134e4a" font-family="Fira Code, monospace" font-size="13" font-weight="700">&lt;p&gt; #1</text>
  <rect x="244" y="86" width="96" height="32" rx="7" fill="#dbeafe" stroke="#0284c7" stroke-width="2.2"/>
  <text x="292" y="107" text-anchor="middle" fill="#0c4a6e" font-family="Fira Code, monospace" font-size="13" font-weight="700">&lt;p&gt; #2</text>
  <rect x="358" y="86" width="96" height="32" rx="7" fill="#f1f5f9" stroke="#64748b" stroke-width="1.5"/>
  <text x="406" y="107" text-anchor="middle" fill="#334155" font-family="Fira Code, monospace" font-size="13" font-weight="700">&lt;div&gt;</text>
  <line x1="406" y1="118" x2="406" y2="152" stroke="#64748b" stroke-width="1.8" marker-end="url(#arr-c)"/>
  <rect x="358" y="156" width="96" height="32" rx="7" fill="#fef3c7" stroke="#d97706" stroke-width="2.2"/>
  <text x="406" y="177" text-anchor="middle" fill="#92400e" font-family="Fira Code, monospace" font-size="13" font-weight="700">&lt;p&gt; #3</text>
  <rect x="12" y="200" width="446" height="44" rx="7" fill="#f8fafc" stroke="#cbd5e1"/>
  <text x="22" y="218" fill="#0f766e" font-family="Fira Code, monospace" font-size="11.5" font-weight="700">section p ➔ #1, #2, #3   |   section &gt; p ➔ #1, #2</text>
  <text x="22" y="236" fill="#0369a1" font-family="Fira Code, monospace" font-size="11.5" font-weight="700">h2 + p ➔ #1 (adjacent)   |   h2 ~ p ➔ #1, #2 (all following)</text>
</svg>
</div>

</div>
</div>
</div>

<!--
Combinators filter elements according to topological parent-child, ancestor-descendant, and sibling relationships in the DOM tree while contributing zero weight to specificity. Browser selector engines evaluate complex selectors right-to-left: they first locate candidates matching the rightmost key selector, then walk upward or backward through ancestors and preceding siblings to confirm the combinator constraints. Using explicit direct child (>) or adjacent sibling (+) combinators prevents unintended style leakage into deeply nested subcomponents and keeps matching work tightly bounded.
-->

---

## Selector Category 3: Attribute Selectors

<div class="card-deck">
<div class="two-columns-64">
<div class="card">

### Complete Seven-Operator Attribute Reference

| Syntax | Matching Rule | Practical Example |
| :--- | :--- | :--- |
| `[attr]` | Attribute is present (any value) | `button[disabled]` dims inactive actions |
| `[attr="val"]` | Exact string equality | `input[type="email"]` styles email fields |
| `[attr^="val"]` | Value starts with **prefix** | `a[href^="https"]` flags external URLs |
| `[attr$="val"]` | Value ends with **suffix** | `a[href$=".pdf"]` appends PDF badge |
| `[attr*="val"]` | Value contains **substring** | `[class*="icon-"]` shares icon base rules |
| `[attr~="val"]` | Whitespace-separated **word** | `a[rel~="noopener"]` targets safe links |
| `[attr\|="val"]` | Exact value or hyphen-prefixed | `[lang\|="zh"]` matches `zh` and `zh-TW` |

</div>
<div class="card">

### Case Flags (`i` / `s`) & Semantic State

```css
/* Case-insensitive flag i matches .PDF and .pdf */
a[href$=".pdf" i]::after {
  content: " [PDF]";
  font-size: 0.8em;
  color: #dc2626;
}

/* Hook directly onto ARIA or data-* state */
.alert[data-status="error"] {
  border-inline-start: 4px solid #dc2626;
}
```

- **Engineering Win**: Styling native attributes (`type`, `href`, `aria-expanded`, `data-*`) enforces a single source of truth without duplicate CSS classes

<div class="ui-preview">
<div class="ui-preview-head"><span>🖥️ Rendered Output</span><span>[href$=".pdf"] &amp; [data-status="error"]</span></div>
<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
  <span style="color:#0f766e;font-weight:600;text-decoration:underline;">lecture-ch03.pdf <strong style="color:#dc2626;font-size:11px;">[PDF]</strong></span>
  <span style="background:#fef2f2;border-inline-start:4px solid #dc2626;padding:3px 8px;color:#991b1b;font-size:12px;border-radius:4px;">data-status="error" Alert</span>
</div>
</div>

</div>
</div>
</div>

<!--
Attribute selectors inspect the presence or string pattern of HTML attributes directly and carry the same (0,1,0) specificity weight as class selectors. In modern accessible component design, targeting ARIA attributes (such as [aria-current="page"] or [aria-expanded="true"]) and custom data-* state attributes eliminates synchronization bugs between JavaScript behavior and CSS presentation. Appending the Selectors Level 4 case-insensitive modifier i inside the brackets prevents subtle matching failures when user-uploaded URLs or filenames use uppercase extensions such as .PDF.
-->

---

## Selector Category 4: User-Action & Form State Pseudo-Classes

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Pointer & Keyboard Focus Pseudo-Classes

- **Link Order (LVHA)**: `:link` ➔ `:visited` ➔ `:hover` ➔ `:active` so active states are never masked
  - Privacy guardrail: `:visited` restricts styling to color properties only, blocking history sniffing
- **The Focus Trio**:
  - `:focus`: Fires on both mouse click and keyboard `Tab`
  - **`:focus-visible`**: **Modern default**—shows crisp ring for keyboard navigation without distracting mouse clicks
  - **`:focus-within`**: Matches a parent when any descendant receives focus (highlights whole form groups)

</div>
<div class="card">

### Native Form Control & Validation States

| Pseudo-Class | Trigger Condition &amp; UX Role |
| :--- | :--- |
| `:checked` | Checked checkbox, radio input, or selected `<option>` |
| `:disabled` / `:enabled` | Disabled vs. interactive form controls |
| `:placeholder-shown` | Input currently displays placeholder (floating labels) |
| `:valid` / `:invalid` | Constraint validation (fires red **before** user types!) |
| **`:user-invalid`** | **Fires only after user interaction**—dramatically better UX |

```css
input:user-invalid { border-color: #dc2626; }
.field:focus-within { background: #f0fdfa; }
```

<div class="ui-preview">
<div class="ui-preview-head"><span>🖥️ Live State Output</span><span>:focus-within / :user-invalid / :focus-visible</span></div>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;align-items:center;">
  <div style="background:#f0fdfa;border:1.5px solid #0d9488;border-radius:6px;padding:5px 8px;">
    <div style="font-size:11px;font-weight:700;color:#0f766e;">.field:focus-within</div>
    <div style="background:#fff;border:1.5px solid #dc2626;border-radius:4px;padding:2px 6px;font-size:11.5px;color:#991b1b;margin-top:2px;">bad-email <strong>(:user-invalid)</strong></div>
  </div>
  <div style="text-align:center;">
    <span style="display:inline-block;padding:5px 12px;background:#0d9488;color:#fff;border-radius:6px;font-size:12px;font-weight:700;outline:3px solid #0284c7;outline-offset:2px;">Tab Focus (:focus-visible)</span>
  </div>
</div>
</div>

</div>
</div>
</div>

<!--
Dynamic pseudo-classes reflect live interaction and form validation states without manual JavaScript class toggling. For keyboard accessibility under WCAG 2.4.7, replacing blanket outline: none removals with :focus-visible preserves unambiguous keyboard focus indicators while keeping pointer interactions clean. On web forms, legacy :invalid highlights required fields in red immediately upon page load before a user has typed anything; Selectors Level 4 :user-invalid and :user-valid (now Baseline Widely Available) defer error styling until the user has interacted with or attempted to submit the field.
-->

---

## Selector Category 5: Structural Pseudo-Classes

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Position & <code>An+B</code> Indexing Family

- **Boundary & Empty**: `:first-child`, `:last-child`, `:only-child`, `:empty` (no child nodes or text)
- **Periodic `:nth-child(An+B)`** (1-based index):
  - `odd` (`2n+1`) / `even` (`2n`): table zebra striping
  - `3n+1`: first card of every 3-column row
  - `-n+3`: selects only the first 3 items
- **Modern Filtered Syntax `:nth-child(2n of .visible)`**:
  Filters matching `.visible` siblings first, then stripes every 2nd item cleanly after filtering!

</div>
<div class="card">

### Classic Trap: <code>:nth-child()</code> vs. <code>:nth-of-type()</code>

```html
<section>
  <h2>Notices</h2>       <!-- 1st child overall (h2) -->
  <p>First notice</p>    <!-- 2nd child overall, 1st <p> -->
  <p>Second notice</p>   <!-- 3rd child overall, 2nd <p> -->
</section>
```

- `p:nth-child(2)` ➔ matches **"First notice"** (2nd child among ALL siblings AND is a `p`)
- `p:nth-of-type(2)` ➔ matches **"Second notice"** (2nd `<p>` among `<p>` siblings only)
- `p:first-child` ➔ **matches NOTHING** (because child #1 is `<h2>`!)

<div class="ui-preview">
<div class="ui-preview-head"><span>🖥️ DOM Index Preview</span><span>nth-child vs nth-of-type</span></div>
<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;font-size:11.5px;text-align:center;">
  <div style="background:#e2e8f0;padding:4px 6px;border-radius:5px;color:#334155;">#1 &lt;h2&gt; Notices</div>
  <div style="background:#ccfbf1;border:1.5px solid #0d9488;padding:4px 6px;border-radius:5px;color:#134e4a;font-weight:700;">#2 &lt;p&gt; 1st ➔ nth-child(2)</div>
  <div style="background:#dbeafe;border:1.5px solid #0284c7;padding:4px 6px;border-radius:5px;color:#1e40af;font-weight:700;">#3 &lt;p&gt; 2nd ➔ nth-of-type(2)</div>
</div>
</div>

</div>
</div>
</div>

<!--
Structural pseudo-classes match elements by their ordinal position inside a parent's child list. Distinguishing :nth-child() from :nth-of-type() resolves one of the most frequent CSS debugging mistakes: :nth-child(k) checks whether an element occupies slot k among all sibling elements regardless of tag name before verifying its own tag or class, whereas :nth-of-type(k) partitions siblings by tag name first and selects slot k within that tag group. Selectors Level 4 extends :nth-child() with an optional "of S" clause so zebra striping and grid rhythm remain accurate even when hidden or decorative siblings are interleaved.
-->

---

## Selector Category 6: Pseudo-Elements

<div class="card-deck">
<div class="two-columns-64">
<div class="card">

### Essential Double-Colon (`::`) Pseudo-Elements

| Pseudo-Element | Targeted Sub-Part &amp; Common Usage |
| :--- | :--- |
| `::before` / `::after` | Virtual first/last child inside element (**requires `content`**) |
| `::first-line` / `::first-letter` | Editorial lead-line styling &amp; magazine drop caps |
| `::placeholder` | Custom color and weight for input placeholder text |
| `::selection` | Foreground and background highlight of user-selected text |
| `::marker` | Direct styling of `<li>` bullets and list numerals |
| `::backdrop` | Custom overlay behind native `<dialog>` or fullscreen media |

</div>
<div class="card">

### Production Idioms & Accessibility Tip

```css
/* Pure-CSS breadcrumb separator */
.breadcrumb li + li::before {
  content: "/" / "";
  margin-inline: 0.5rem;
  color: #64748b;
}

/* Native <dialog> frosted glass backdrop */
dialog::backdrop {
  background: rgb(15 23 42 / 0.55);
  backdrop-filter: blur(4px);
}
```

- **Notation**: Single `:` for pseudo-classes; double `::` for pseudo-elements (scored in specificity column C)
- **A11y Tip**: `content: "/" / ""` hides purely decorative slashes from screen readers

<div class="ui-preview">
<div class="ui-preview-head"><span>🖥️ Rendered Pseudo-Elements</span><span>::before &amp; ::backdrop</span></div>
<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
  <div style="font-size:12px;color:#334155;">Home <span style="color:#64748b;margin:0 4px;">/</span> CSS3 <span style="color:#64748b;margin:0 4px;">/</span> <strong style="color:#0f766e;">Pseudo</strong></div>
  <div style="background:rgba(15,23,42,0.55);padding:4px 10px;border-radius:6px;"><span style="background:#fff;padding:2px 8px;border-radius:4px;font-size:11px;font-weight:700;color:#0f172a;">&lt;dialog&gt; over Backdrop</span></div>
</div>
</div>

</div>
</div>
</div>

<!--
Unlike pseudo-classes that filter existing elements by state, pseudo-elements target virtual fragments or sub-regions generated in the rendering tree and use double-colon :: syntax in CSS3. Both ::before and ::after require a content declaration (even an empty string "") to materialize a box, and they cannot attach to replaced elements such as <img> or <input> that have no inner document content. Using CSS Content Level 3 alternative text syntax (content: "/" / "") ensures assistive screen readers skip decorative separators while preserving visual clarity.
-->

---

## Selector Category 7: Modern Functional Selectors (<code>:is()</code>, <code>:where()</code>, <code>:not()</code>, <code>:has()</code>)

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Four Functional Pseudo-Classes Compared

| Selector | Purpose | Specificity Rule |
| :--- | :--- | :--- |
| `:is(A, B)` | Compact selector grouping &amp; forgiving list | Takes **highest** specificity in list |
| `:where(A, B)` | Zero-weight defaults &amp; resets | **Always `(0, 0, 0)`** |
| `:not(A, B)` | Exclude matching elements cleanly | Takes **highest** specificity in list |
| `:has(rel)` | **Parent &amp; preceding-sibling match** | Takes **highest** specificity in list |

- `:is()` and `:where()` use **Forgiving Selector Lists**: one unrecognized selector never breaks the whole rule

</div>
<div class="card">

### Zero-JS State Styling with <code>:has()</code>

```css
/* 1. Style parent card from child checkbox state */
.card:has(input:checked) {
  border-color: var(--color-accent);
}

/* 2. Pure-CSS radio category filter */
.app:has(#cat-css:checked)
  .item:not([data-cat="css"]) {
  display: none;
}

/* 3. Tighten heading margin before a subtitle */
h2:has(+ .subtitle) { margin-block-end: 0.25rem; }
```

- **Performance Tip**: Anchor `:has()` to the narrowest enclosing container (e.g. `.card`) rather than `body`

<div class="ui-preview">
<div class="ui-preview-head"><span>🖥️ Zero-JS :has() Preview</span><span>Checked vs Unchecked</span></div>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:11.5px;">
  <div style="background:#fff;border:1.5px solid #cbd5e1;border-radius:6px;padding:4px 8px;color:#64748b;">☐ Unchecked: Gray Border</div>
  <div style="background:#f0fdfa;border:2px solid #0d9488;border-radius:6px;padding:4px 8px;color:#134e4a;font-weight:700;">☑ :has(:checked) Accented!</div>
</div>
</div>

</div>
</div>
</div>

<!--
Selectors Level 4 functional pseudo-classes dramatically reduce stylesheet repetition while unlocking upward relational queries. :is() collapses verbose groups such as header a, nav a, footer a into :is(header, nav, footer) a while absorbing the maximum specificity of its arguments; :where() provides identical grouping with guaranteed (0,0,0) specificity, making it ideal for design-system defaults and reset layers. :has() breaks CSS's historical top-down restriction by inspecting descendant or following-sibling states such as :checked, :invalid, or :focus, enabling zero-JavaScript filtering and contextual layout spacing.
-->

---

## Modern Scoping: Native CSS Nesting & <code>@scope</code>

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Native CSS Nesting (No Preprocessor Needed)

```css
.card {
  padding: 1rem;
  border: 1px solid #cbd5e1;

  & > h3 { color: #134e4a; }
  &:hover { border-color: #0d9488; }

  /* Nest @media or @container right inside component */
  @media (width >= 48rem) {
    padding: 1.5rem;
  }
}
```

- **Baseline Native**: Eliminates requiring Sass solely for selector nesting
- **Depth Guardrail**: Keep nesting **≤ 3 levels** to avoid hidden specificity inflation

</div>
<div class="card">

### Donut Scoping & Proximity: <code>@scope</code>

```css
/* Scope inside .card, stop before nested .slot */
@scope (.card) to (.slot) {
  p { color: #334155; }
}

/* Proximity wins over source order! */
@scope (.light) { a { color: #0f766e; } }
@scope (.dark)  { a { color: #5eead4; } }
```

- **Solves `.dark .light` Ties**: When a `.light` widget sits inside a `.dark` panel, `@scope` chooses the rule whose scope root is **closer in the DOM tree**, and `to (...)` protects inner component slots

<div class="ui-preview">
<div class="ui-preview-head"><span>🖥️ Donut Scope Diagram</span><span>@scope (.card) to (.slot)</span></div>
<div style="background:#ccfbf1;border:1.5px solid #0d9488;border-radius:6px;padding:5px 8px;display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:11.5px;">
  <span style="color:#134e4a;font-weight:700;">.card (@scope active ✅)</span>
  <span style="background:#ffffff;border:1.5px dashed #94a3b8;border-radius:5px;padding:2px 8px;color:#475569;">.slot (excluded ❌)</span>
</div>
</div>

</div>
</div>
</div>

<!--
Native CSS Nesting and CSS Scoping (@scope) bring first-class component encapsulation into standard stylesheets. Native nesting uses the & selector to reference the parent rule (desugaring internally like :is()) and lets developers co-locate responsive @media and @container rules alongside base component properties. @scope adds a new cascade tie-breaker called Scoping Proximity: when two scoped rules share equal specificity, the rule whose scoping root sits closer to the target element in the DOM wins regardless of source order. Adding a lower-bound limit via to (.slot) creates "donut scopes" that style a component shell without leaking into embedded child slots.
-->

---

## Interactive Lab: CSS Selector Matcher & Specificity Inspector

<div class="web-lab-stage" id="ch03-selector-lab">
  <div class="web-lab-toolbar" id="sel-lab-toolbar">
    <button type="button" class="web-lab-btn is-active" data-sel-idx="0">article &gt; p</button>
    <button type="button" class="web-lab-btn" data-sel-idx="1">h3 + p</button>
    <button type="button" class="web-lab-btn" data-sel-idx="2">a[href$=".pdf"]</button>
    <button type="button" class="web-lab-btn" data-sel-idx="3">li:nth-child(even)</button>
    <button type="button" class="web-lab-btn" data-sel-idx="4">li:not(:last-child)</button>
    <button type="button" class="web-lab-btn" data-sel-idx="5">label:has(:checked)</button>
    <button type="button" class="web-lab-btn" data-sel-idx="6">:where(.card) p</button>
    <button type="button" class="web-lab-btn" data-sel-idx="7">#nav .link:hover</button>
  </div>
  <div class="web-lab-grid-55">
    <div class="web-lab-panel">
      <h3>Live Mini DOM Tree Highlight (Click Any Preset Above)</h3>
      <div class="sel-dom-tree" id="sel-dom-tree">
        <div class="sel-node" data-node="nav"><code>&lt;nav id="nav"&gt;</code> <span class="sel-inline-node" data-node="nav-link">&lt;a class="link"&gt;Home&lt;/a&gt;</span></div>
        <div class="sel-node" data-node="article"><code>&lt;article class="card"&gt;</code>
          <div class="sel-children">
            <div class="sel-node" data-node="h3"><code>&lt;h3&gt;Ch03 Notes&lt;/h3&gt;</code></div>
            <div class="sel-node" data-node="p1"><code>&lt;p&gt;Direct child #1 (after h3)&lt;/p&gt;</code></div>
            <div class="sel-node" data-node="note"><code>&lt;div class="note"&gt;</code> <span class="sel-inline-node" data-node="p2">&lt;p&gt;Nested grandchild #2&lt;/p&gt;</span></div>
            <div class="sel-node" data-node="links">
              <span class="sel-inline-node" data-node="a-pdf">&lt;a href="ch03.pdf"&gt;PDF&lt;/a&gt;</span>
              <span class="sel-inline-node" data-node="a-web">&lt;a href="https://fcu.edu.tw"&gt;Web&lt;/a&gt;</span>
            </div>
            <div class="sel-node sel-ul-row" data-node="ul"><code>&lt;ul&gt;</code>
              <span class="sel-inline-node" data-node="li1">li#1</span>
              <span class="sel-inline-node" data-node="li2">li#2</span>
              <span class="sel-inline-node" data-node="li3">li#3</span>
              <span class="sel-inline-node" data-node="li4">li#4</span>
            </div>
            <div class="sel-node" data-node="label-wrap">
              <label class="sel-chk-label" for="sel-live-chk">
                <input id="sel-live-chk" type="checkbox" checked>
                <code>&lt;label&gt; with :checked (click to toggle)</code>
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="web-lab-panel">
      <h3>Category, Specificity Tuple &amp; Match Explanation</h3>
      <div class="sel-meta-row">
        <span class="web-lab-badge" id="sel-cat-badge">Cat 2: Combinator (Direct Child)</span>
        <span class="web-lab-badge is-warn" id="sel-count-badge">Matched 1 node</span>
      </div>
      <div class="sel-spec-grid">
        <div class="sel-spec-box"><small>A · ID</small><strong id="sel-spec-a">0</strong></div>
        <div class="sel-spec-box"><small>B · Class/Attr/Pseudo</small><strong id="sel-spec-b">0</strong></div>
        <div class="sel-spec-box"><small>C · Element/::Pseudo</small><strong id="sel-spec-c">2</strong></div>
      </div>
      <div class="web-lab-console" id="sel-lab-console">article &gt; p { /* Specificity: (0, 0, 2) */ }
Matched: direct child &lt;p&gt; #1 (excludes nested &lt;p&gt; #2 inside div.note)</div>
      <div class="callout" id="sel-lab-explain" style="font-size: 13.5px; padding: 8px 12px; margin-top: auto;">
        The direct child combinator <code>&gt;</code> matches only immediate <code>&lt;p&gt;</code> children of <code>&lt;article&gt;</code>; combinators add 0 specificity, giving (0, 0, 2).
      </div>
    </div>
  </div>
</div>

<!--
This interactive inspector unifies all seven selector categories against a shared live mini DOM tree. Selecting any of the eight presets highlights the exact matched nodes while decomposing the specificity tuple (A, B, C) into ID, class/attribute/pseudo-class, and element/pseudo-element counts. Students can contrast direct child (>) against descendant matching, observe why :where(.card) p drops its class weight to (0,0,1), and toggle the live checkbox inside <label> to watch the relational selector label:has(:checked) update dynamically.
-->

---
<!-- header: 'Concept Check Questions (CCQ)' -->

## Concept Check Question (CCQ 1)

<div class="ccq-columns">
<div class="ccq-text">

Inspect the HTML snippet below. If a stylesheet defines both <code>section &gt; p:nth-of-type(2)</code> and <code>h2 + p</code>, which paragraph elements does each selector match?

```html
<section>
  <h2>Key Notice</h2>
  <p id="p1">First paragraph</p>
  <div class="box"><p id="p2">Boxed paragraph</p></div>
  <p id="p3">Third paragraph</p>
</section>
```

- **A.** <code>section &gt; p:nth-of-type(2)</code> matches <code>#p2</code>, while <code>h2 + p</code> matches both <code>#p1</code> and <code>#p3</code>.
- **B.** <code>section &gt; p:nth-of-type(2)</code> matches <code>#p3</code>, while <code>h2 + p</code> matches only the immediately adjacent <code>#p1</code>.
- **C.** <code>section &gt; p:nth-of-type(2)</code> matches <code>#p1</code>, while <code>h2 + p</code> matches both <code>#p1</code> and nested <code>#p2</code>.
- **D.** <code>section &gt; p:nth-of-type(2)</code> matches nothing, while <code>h2 + p</code> matches only the direct child <code>#p3</code>.

</div>
<div class="ccq-logo">
  <div class="ccq-badge-card">
    <div class="ccq-badge-icon">🔍</div>
    <strong>CCQ 3-1</strong><br>
    Combinators &amp; Structural<br>
    Think for 60 seconds
  </div>
</div>
</div>

<!--
This question tests precise DOM matching across direct child (>), next-sibling (+), and :nth-of-type(). The direct children of <section> are h2, p#p1, div.box, and p#p3. Because p#p2 sits inside div.box, it is not a direct child of <section>. Among direct <p> children of <section>, p#p1 is the 1st <p> and p#p3 is the 2nd <p>, so section > p:nth-of-type(2) matches #p3. The adjacent sibling combinator + matches only the single sibling directly after <h2>, selecting #p1 alone (matching both #p1 and #p3 requires h2 ~ p). Option B is correct.
-->

---
<!-- _class: lead -->
<!-- header: '3.2 Cascade, Inheritance & Cascade Layers' -->

# 3.2 Cascade, Inheritance & Cascade Layers

### Deterministic Conflict Resolution, Specificity & <code>@layer</code>

> "Master the CSS cascade pipeline to architect predictable overrides and permanently retire <code>!important</code> specificity wars."

<!--
This six-slide unit examines the W3C CSS Cascading and Inheritance Level 5 resolution pipeline. When multiple declarations target the same property on an element, browsers follow a strict four-stage hierarchy: origin and importance, explicit cascade layers, specificity tuples, and source order. We cover origin inversion under !important, worked specificity scoring across six selector patterns, property inheritance and five reset keywords, and layered stylesheet governance with @layer.
-->

---

## The CSS Cascade Pipeline

<div class="card-deck">
<div class="flow-strip">
  <div class="flow-node"><strong>1. Origin &amp; Importance</strong>UA / User / Author</div>
  <div class="flow-arrow">➔</div>
  <div class="flow-node"><strong>2. Cascade Layers</strong><code>@layer</code> Order</div>
  <div class="flow-arrow">➔</div>
  <div class="flow-node"><strong>3. Specificity</strong>Tuple (A, B, C)</div>
  <div class="flow-arrow">➔</div>
  <div class="flow-node"><strong>4. Source Order</strong>Later Rule Wins</div>
</div>

<div class="two-columns">
<div class="card">

### Style Origin Precedence

- **Normal declarations (low ➔ high)**:
  User-Agent (browser default) ➔ User ➔ Author (developer)
- **Reversed under `!important`**:
  Author `!important` ➔ User `!important` ➔ UA `!important` (protects assistive user stylesheets)
- **Active Animations**: Running CSS transitions and `@keyframes` occupy dedicated high-priority slots

</div>
<div class="card">

### Why <code>!important</code> Is a Last Resort

- **Breaks Local Reasoning**: Adding `!important` to a component forces future overrides to escalate selector depth plus `!important`
- **Rare Legitimate Uses**:
  - Narrow single-purpose utilities (`.sr-only`, `.is-hidden`)
  - Overriding immutable third-party inline styles
- **Modern Solution**: Manage override tiers explicitly with `@layer`

</div>
</div>
</div>

<!--
The W3C Cascade specification resolves competing declarations through a deterministic four-stage pipeline. Stage one evaluates style origin and importance: normal author rules override browser and user defaults, while !important reverses origin priority so user accessibility stylesheets retain final authority. Stage two compares explicit Cascade Layers, stage three evaluates selector specificity tuples (with inline style attributes ranking above selector rules), and stage four breaks remaining ties by later source order.
-->

---

## Specificity Tuple <code>(A, B, C)</code> Rules & Worked Scoring Table

<div class="card-deck">
<div class="card">

### Six-Row Worked Specificity Comparison

| Selector Example | `A` (ID) | `B` (Class / Attr / Pseudo) | `C` (Element / `::Pseudo`) | Tuple | Engineering Analysis |
| :--- | :---: | :---: | :---: | :---: | :--- |
| Inline `style="color:red"` | — | — | — | **Beats selectors** | Outranks selectors outside `@layer` |
| `#header .nav > a` | `1` | `1` | `1` | `(1, 1, 1)` | Combinator `>` adds 0; ID blocks overrides |
| `.btn:hover[disabled]` | `0` | `3` | `0` | `(0, 3, 0)` | Class, pseudo-class &amp; attribute all score in B |
| `:is(#hero, .card) p` | `1` | `0` | `1` | `(1, 0, 1)` | `:is()` inherits **highest** argument (`#hero`) |
| `ul > li::before` | `0` | `0` | `2` | `(0, 0, 2)` | Elements and `::` pseudo-elements score in C |
| `*` or `:where(#nav .btn)` | `0` | `0` | `0` | `(0, 0, 0)` | `:where()` forces entire argument list to zero |

</div>

<div class="callout callout-warn">
<strong>Lexicographical Rule:</strong> Specificity tuples never carry over in base-10! Even 100 chained classes <code>(0, 100, 0)</code> lose to a single ID <code>(1, 0, 0)</code>—keep selectors flat (e.g. <code>(0, 1, 0)</code>).
</div>
</div>

<!--
Specificity compares three integer counters lexicographically from left to right: A counts ID selectors, B counts classes, attribute selectors, and single-colon pseudo-classes, and C counts type selectors and double-colon pseudo-elements. Universal selectors (*), combinators (+, >, ~, whitespace), and :where() contribute zero weight. Crucially, :is(), :not(), and :has() themselves add zero weight but adopt the maximum specificity among their argument selectors—meaning :is(#hero, .card) imposes (1,0,0) weight even when matching a plain .card element.
-->

---

## CSS Inheritance & Five Explicit Reset Keywords

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Inherited vs. Non-Inherited Properties

- **Inherited by default (Typography & Tokens)**:
  - `color`, `font-family`, `font-size`, `font-weight`
  - `line-height`, `text-align`, `letter-spacing`, `cursor`
  - **CSS Custom Properties** inherit down the entire DOM tree
- **Non-inherited (Box & Layout Geometry)**:
  - `margin`, `padding`, `border`, `width`, `height`
  - `background`, `display`, `position`, `z-index`
- **Form Control Gotcha**: `<button>` and `<input>` do not inherit font styles by default—add `font: inherit;` in reset

</div>
<div class="card">

### Five Explicit Reset Keywords

| Keyword | Resolution Behavior |
| :--- | :--- |
| `inherit` | Forces inheritance of the parent's computed value |
| `initial` | Resets to W3C spec initial value (`display` becomes `inline`!) |
| `unset` | Acts as `inherit` for inherited properties, `initial` otherwise |
| `revert` | Rolls back to **User-Agent (browser default)** styling |
| `revert-layer` | Rolls back strictly to the **previous `@layer`** |

</div>
</div>
</div>

<!--
When no declaration matches a property on an element, the browser checks whether the property is inherited by specification: inherited properties copy the parent's computed value, whereas non-inherited properties fall back to their spec-defined initial value. A common mistake is applying display: initial expecting to restore a block element, only to get inline because inline is the universal spec initial value for display. Use revert to restore native browser User-Agent defaults, or revert-layer inside layered architectures to undo overrides cleanly to the immediately preceding cascade layer.
-->

---

## Cascade Layers (<code>@layer</code>): Taming Large Stylesheets

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Five-Layer Order & Third-Party Isolation

```css
/* 1. Lock global layer order up front (later = stronger) */
@layer reset, tokens, base, components, utilities;

/* 2. Confine third-party CSS into a low-priority layer */
@import url("vendor.css") layer(base);

@layer reset {
  #hero h1 { margin: 0; }      /* (1,0,1) still loses! */
}
@layer components {
  h1 { margin-block: 1rem; }   /* (0,0,1) wins cleanly! */
}
```

</div>
<div class="card">

### Three Core Rules of <code>@layer</code>

1. **Layer Beats Specificity**: A `(0,0,1)` rule in a later layer unconditionally overrides a `(1,2,0)` rule in an earlier layer
2. **Unlayered Rules Always Win**: Normal rules outside any `@layer` sit above every named layer—ideal for gradual legacy migration
3. **`!important` Reverses Layers**: `!important` in an earlier layer outranks `!important` in a later layer, protecting core accessibility invariants

- **DevTools Support**: Chrome Styles panel groups rules explicitly by `@layer` name

<div class="ui-preview">
<div class="ui-preview-head"><span>🖥️ Cascade Priority Ladder</span><span>Low ➔ High Override Order</span></div>
<div style="display:flex;align-items:center;gap:4px;flex-wrap:wrap;font-size:11px;font-weight:700;">
  <span style="background:#f1f5f9;color:#64748b;padding:3px 6px;border-radius:4px;">1. reset</span><span>➔</span>
  <span style="background:#e2e8f0;color:#475569;padding:3px 6px;border-radius:4px;">2. base</span><span>➔</span>
  <span style="background:#ccfbf1;color:#0f766e;padding:3px 6px;border-radius:4px;border:1px solid #0d9488;">3. components Wins!</span><span>➔</span>
  <span style="background:#fef3c7;color:#92400e;padding:3px 6px;border-radius:4px;">4. utilities</span><span>➔</span>
  <span style="background:#fee2e2;color:#991b1b;padding:3px 6px;border-radius:4px;">5. Unlayered Highest</span>
</div>
</div>

</div>
</div>
</div>

<!--
CSS Cascade Layers introduce architectural precedence above selector specificity. Declaring a single top-level order statement such as @layer reset, tokens, base, components, utilities; ensures that low-specificity component and utility classes reliably override foundational resets or imported third-party libraries wrapped via @import url(...) layer(vendor). Unlayered author styles automatically prevail over all named layers, allowing teams to adopt layers incrementally without breaking existing stylesheets, while !important declarations invert layer precedence so foundational accessibility rules cannot be accidentally overwritten.
-->

---
<!-- header: 'Concept Check Questions (CCQ)' -->

## Concept Check Question (CCQ 2)

<div class="ccq-columns">
<div class="ccq-text">

A stylesheet begins with <code>@layer base, components;</code> and defines two rules targeting the same <code>&lt;button id="submit" class="btn"&gt;</code> element. Which background color is applied, and why?

```css
@layer base       { #submit.btn { background: gray; } }
@layer components { :where(.btn) { background: teal; } }
```

- **A.** It renders <code>gray</code> because <code>#submit.btn</code> holds a high <code>(1,1,0)</code> specificity that outweighs the zero specificity of <code>:where(.btn)</code>.
- **B.** It renders <code>teal</code> because without <code>!important</code>, <code>@layer</code> order is evaluated before specificity so later layers always win.
- **C.** It renders <code>gray</code> because <code>:where()</code> uses forgiving selector parsing and cannot override rules declared inside earlier named layers.
- **D.** It renders <code>teal</code> because <code>@layer</code> flattens all selector weights across the entire stylesheet and resolves purely by final source line.

</div>
<div class="ccq-logo">
  <div class="ccq-badge-card">
    <div class="ccq-badge-icon">🎯</div>
    <strong>CCQ 3-2</strong><br>
    Cascade Layers &amp; Specificity<br>
    Think for 60 seconds
  </div>
</div>
</div>

<!--
This question evaluates mastery of the CSS Cascade Level 5 priority order. Option A reflects the pre-layer misconception that specificity always dominates. Option C mischaracterizes forgiving selector parsing as a cascade restriction. Option D confuses inter-layer precedence with intra-layer specificity comparison (within a single layer, specificity still applies normally). Option B is correct: for normal declarations without !important, the browser resolves cascade layer order prior to specificity, so components declared after base wins even with a (0,0,0) :where(.btn) selector.
-->

---
<!-- _class: lead -->
<!-- header: '3.3 Units, Color, Typography & Design Tokens' -->

# 3.3 Units, Color, Typography & Design Tokens

### Modern Length Units, OKLCH Color Science & Runtime Variables

> "The right length units guarantee distortion-free scaling across devices, while perceptual color spaces and layered Design Tokens make theming effortless."

<!--
This seven-slide unit establishes the visual engineering foundation of modern CSS3: the complete length unit taxonomy including dynamic viewport (dvh) and container (cqi) units, perceptual color science with oklch() and WCAG contrast thresholds, readable and performant web typography, four-tier semantic design tokens powered by CSS custom properties, and polished surface styling via shadows, gradients, and filters.
-->

---

## Complete CSS Length Units Taxonomy

<div class="card-deck">
<div class="card">

### Four Families of CSS Length Units

| Family | Key Units | Reference Basis | Best Engineering Use Cases |
| :--- | :--- | :--- | :--- |
| **Absolute** | `px` | 1 CSS reference pixel (DPR-scaled) | Hairline borders (`1px`), shadow offsets; **never lock body text** |
| **Font-Relative** | `rem`, `em`, `ch`, `lh` | `rem`: root `html`; `em`: local/parent; `ch`: `0` width | **Default to `rem`** for type &amp; spacing; `65ch` reading measure |
| **Viewport** | `vw`, `vh`, **`dvh`/`svh`/`lvh`** | Viewport %; `dvh` tracks mobile browser bars | Always use **`100dvh`** for full-screen mobile shells (not `100vh`) |
| **Container** | **`cqi`**, `cqb` | 1% of nearest `@container` inline/block size | Component-internal fluid typography &amp; padding |

</div>

<div class="callout callout-warn">
<strong>Classic Trap — <code>em</code> Compounding:</strong> Setting <code>font-size: 1.2em</code> on nested lists multiplies at each depth (1.2 ➔ 1.44 ➔ 1.73). Standardize typography and layout spacing on <code>rem</code>; reserve <code>em</code> for padding proportional to a button's own text size.
</div>
</div>

<!--
CSS Values and Units Level 4 greatly expands responsive sizing precision. Root-relative rem references <html> font size (typically 16px), avoiding recursive em compounding while respecting user browser font-size preferences for accessibility. To fix chronic mobile browser clipping caused by expanding and collapsing URL bars under legacy 100vh, modern CSS defines three viewport height variants: svh (small stable viewport), lvh (large expanded viewport), and dvh (dynamic live viewport). Container query units such as cqi (1% of container inline size) enable self-contained fluid scaling inside modular cards.
-->

---

## Modern Color Science: <code>oklch()</code>, <code>color-mix()</code> & WCAG Contrast

<div class="card-deck">
<div class="two-columns">
<div class="card">

### From HEX / HSL to Perceptual <code>oklch()</code>

- **HEX / `rgb()`**: Hardware channel encodings; unintuitive to lighten or harmonize manually
- **Why `hsl()` Misleads**: At identical `L: 50%`, yellow appears vastly brighter than blue, breaking consistent contrast
- **Modern Standard `oklch(L C H)`**:
  - `L` (Perceptual Lightness `0–1`), `C` (Chroma), `H` (Hue `0–360`)
  - Hold `L` and `C` constant while rotating `H` to generate brand palettes with **uniform perceived brightness and WCAG contrast**!

</div>
<div class="card">

### Dynamic Mixing & WCAG 2.1 AA Thresholds

```css
:root {
  --brand: oklch(0.58 0.12 182); /* Course Teal */
  /* Derive soft tint & hover shade dynamically */
  --brand-soft: color-mix(in oklch, var(--brand) 15%, white);
  --brand-dark: color-mix(in oklch, var(--brand) 80%, black);
}
.icon { stroke: currentColor; } /* Syncs with text */
```

- **WCAG AA Minimum Contrast Ratios**:
  - Normal body text: **≥ 4.5 : 1**
  - Large headings (≥ 24px or bold ≥ 18.6px) &amp; UI controls: **≥ 3 : 1**

<div class="ui-preview">
<div class="ui-preview-head"><span>🖥️ Rendered Swatch &amp; Contrast Preview</span><span>oklch() + color-mix()</span></div>
<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;font-size:11px;text-align:center;font-weight:700;">
  <div style="background:#f0fdfa;color:#134e4a;padding:5px 4px;border-radius:5px;border:1px solid #99f6e4;">15% Soft ✅</div>
  <div style="background:#0d9488;color:#ffffff;padding:5px 4px;border-radius:5px;">--brand ✅</div>
  <div style="background:#0f766e;color:#ffffff;padding:5px 4px;border-radius:5px;">80% Dark ✅</div>
  <div style="background:#ccfbf1;color:#ffffff;padding:5px 4px;border-radius:5px;border:1px solid #fca5a5;">Low Contrast ❌</div>
</div>
</div>

</div>
</div>
</div>

<!--
CSS Color Module Level 4 and Level 5 introduce OKLCH, a perceptually uniform cylindrical color space modeled on human vision. Unlike sRGB HSL where changing hue drastically alters perceived luminance and contrast ratio, OKLCH maintains predictable contrast when shifting hues across accent palettes, while also unlocking Display-P3 wide-gamut displays. Paired with color-mix(in oklch, ...), teams can derive subtle surfaces, borders, and hover states directly from one semantic base token at runtime. Every foreground/background pair must be verified against WCAG 2.1 AA thresholds (4.5:1 for normal text, 3:1 for large text and graphical controls).
-->

---

## Web Typography Best Practices

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Font Stacks, Loading & Vertical Rhythm

```css
@font-face {
  font-family: "Inter";
  src: url("inter-var.woff2") format("woff2");
  font-display: swap; /* Prevents invisible FOIT */
}
body {
  font-family: "Inter", "Noto Sans TC", system-ui, sans-serif;
  line-height: 1.6; /* Unitless: scales per element */
}
```

- **Unitless `line-height`**: Fixed `24px` line height inherited by a `40px` heading causes overlapping lines
- **WOFF2 Variable Fonts**: One compact file covers every weight axis, slashing network round-trips

</div>
<div class="card">

### Four Modern Readability Refinements

```css
article p {
  max-inline-size: 65ch; /* Ideal 45–75 char measure */
  text-wrap: pretty;     /* Prevents trailing orphans */
}
h1, h2 {
  font-size: clamp(1.5rem, 1rem + 2vw, 2.5rem);
  text-wrap: balance;    /* Balances multi-line titles */
}
```

- **`max-inline-size: 65ch`**: Stops ultra-wide lines that fatigue eye return sweeps
- **`text-wrap: balance` / `pretty`**: Zero-JS typographic polish for headings and body copy

<div class="ui-preview">
<div class="ui-preview-head"><span>🖥️ Rendered Typography Comparison</span><span>Cramped vs Readable</span></div>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:11.5px;">
  <div style="background:#fff5f5;border:1px solid #fecaca;padding:5px 7px;border-radius:5px;line-height:1.15;">
    <strong style="color:#991b1b;">❌ Cramped + Orphan:</strong> Tight lines collide &amp; leave a lone trailing <strong>word</strong>
  </div>
  <div style="background:#f0fdfa;border:1px solid #99f6e4;padding:5px 7px;border-radius:5px;line-height:1.55;">
    <strong style="color:#0f766e;">✅ line-height: 1.6</strong> — Airy rhythm &amp; balanced heading line-breaks
  </div>
</div>
</div>

</div>
</div>
</div>

<!--
Typography carries the majority of web information and directly shapes both perceived performance and reading comprehension. Serving variable fonts in WOFF2 with font-display: swap renders system fallback text immediately rather than blocking on invisible text (FOIT). Declaring unitless line-height multipliers (roughly 1.5 to 1.7 for prose, 1.15 to 1.3 for headings) ensures every nested heading recalculates spacing proportionally to its own font size. Capping paragraph measure near 65ch alongside clamp() fluid sizing and text-wrap: balance or pretty produces publication-grade typography across every viewport.
-->

---

## Design Tokens (4-Tier Architecture) & CSS Custom Properties

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Four-Tier Design Token Architecture

```css
@layer tokens {
  :root {
    /* 1. Literal (Raw Palette) */
    --teal-600: oklch(0.58 0.12 182);
    /* 2. Semantic (Intent Role) */
    --color-accent: var(--teal-600);
    /* 3. UI (Interactive State) */
    --focus-ring: 0 0 0 3px var(--color-accent);
    /* 4. Component (Scoped Token) */
    --btn-bg: var(--color-accent);
  }
}
.btn { background: var(--btn-bg, #0d9488); }
```

</div>
<div class="card">

### Native Custom Properties vs. Sass Variables

| Dimension | CSS Custom Properties | Sass `$var` |
| :--- | :--- | :--- |
| **Evaluation** | Browser runtime (live in DOM) | Static build-time substitution |
| **Responsive** | Updates live inside `@media`, `@container`, `:has()` | Frozen after compilation |
| **Inheritance** | Cascades &amp; overrides per component subtree | Lexical file scope only |
| **Fallback** | `var(--token, fallback)` guards missing values | Throws compile error |

- **Why Four Tiers?**: Switching to Dark Mode or high-contrast branding only remaps **Tier 2 Semantic** tokens—zero component CSS edits required!

</div>
</div>
</div>

<!--
CSS Custom Properties form the runtime backbone of modern design systems. Organizing tokens across four progressive layers—Literal raw palette values, Semantic intent roles, UI state composites, and Component-scoped bindings—decouples visual decisions from component selectors. When dark mode, brand themes, or compact density modes activate, redefining Tier 2 semantic mappings in a single block updates every card, button, and form field instantly. Unlike static Sass variables, custom properties participate directly in DOM inheritance, respond to @media and @container queries at runtime, and interoperate seamlessly with JavaScript.
-->

---

## Visual Polish: Borders, Shadows, Gradients & Filters

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Borders, Layout-Safe <code>outline</code> & Elevation

- **`border` vs. `outline`**:
  - `border` consumes box space; toggling width triggers layout shift
  - **`outline` takes zero space** and supports `outline-offset`—ideal for focus and hover rings
- **`border-radius`**: Soft corners or `9999px` pill badges
- **Layered Elevation (`box-shadow`)**: Pair a tight contact shadow with a soft ambient shadow for natural depth

```css
.card-elevated {
  box-shadow: 0 1px 2px rgb(15 23 42 / 0.06),
              0 10px 24px rgb(15 23 42 / 0.10);
}
```

</div>
<div class="card">

### Gradients, Glassmorphism & Pixel Filters

```css
/* OKLCH gradient avoids muddy gray midpoints */
.hero {
  background: linear-gradient(
    135deg in oklch, #f0fdfa, #ccfbf1
  );
}
/* Frosted glass header */
.glass-nav {
  background: rgb(255 255 255 / 0.78);
  backdrop-filter: blur(12px);
}
/* Shadow hugging transparent SVG/PNG contours */
.logo { filter: drop-shadow(0 4px 8px rgb(0 0 0 / 0.2)); }
```

- **GPU Caution**: Reserve `backdrop-filter` for static overlays or headers; animating blur over large areas taxes mobile GPUs

<div class="ui-preview">
<div class="ui-preview-head"><span>🖥️ Visual Effects Output</span><span>Shadow / Gradient / Glass / Outline</span></div>
<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;font-size:11px;text-align:center;">
  <div style="background:#fff;padding:6px 4px;border-radius:6px;box-shadow:0 1px 2px rgba(15,23,42,.08),0 6px 14px rgba(15,23,42,.14);font-weight:700;">Elevation</div>
  <div style="background:linear-gradient(135deg,#0d9488,#0284c7);color:#fff;padding:6px 4px;border-radius:6px;font-weight:700;">Gradient</div>
  <div style="background:linear-gradient(45deg,#14b8a6,#f59e0b);padding:3px;border-radius:6px;"><div style="background:rgba(255,255,255,0.72);backdrop-filter:blur(6px);padding:3px;border-radius:4px;font-weight:700;color:#0f172a;">Glass</div></div>
  <div style="background:#fff;padding:6px 4px;border-radius:6px;outline:2px solid #0d9488;outline-offset:2px;font-weight:700;color:#0f766e;">Outline</div>
</div>
</div>

</div>
</div>
</div>

<!--
Thoughtful surface styling establishes visual hierarchy without sacrificing layout stability or frame rate. Preferring outline over border for transient hover or focus states eliminates box-size reflows. Specifying perceptual interpolation spaces (in oklch) inside linear-gradient and radial-gradient prevents desaturated gray bands when transitioning between complementary colors. Whereas box-shadow casts shadows solely from an element's rectangular bounding box, filter: drop-shadow() respects alpha transparency to trace irregular SVG icons and cut-out illustrations accurately.
-->

---
<!-- header: 'Concept Check Questions (CCQ)' -->

## Concept Check Question (CCQ 3)

<div class="ccq-columns">
<div class="ccq-text">

Given a default root <code>&lt;html&gt;</code> font size of <code>16px</code>, a page contains nested lists <code>ul &gt; li &gt; ul &gt; li</code> styled with <code>ul { font-size: 1.25em; }</code>, and pins a bottom action bar inside a container set to <code>min-height: 100vh</code>. Which statement is accurate?

- **A.** The inner <code>ul</code> computes to <code>20px</code>, and <code>100vh</code> automatically subtracts mobile browser URL bars during scroll.
- **B.** The inner <code>ul</code> compounds to <code>25px</code>, and mobile shells should use <code>100dvh</code> so address bars do not clip the footer bar.
- **C.** The inner <code>ul</code> stays locked at <code>16px</code> because nested <code>em</code> values always reference <code>&lt;body&gt;</code> rather than parent elements.
- **D.** The inner <code>ul</code> shrinks to <code>12.8px</code>, and mobile shells require <code>100vw</code> to track dynamic vertical screen height safely.

</div>
<div class="ccq-logo">
  <div class="ccq-badge-card">
    <div class="ccq-badge-icon">📏</div>
    <strong>CCQ 3-3</strong><br>
    Units &amp; Dynamic Viewport<br>
    Think for 60 seconds
  </div>
</div>
</div>

<!--
This question evaluates two classic CSS unit pitfalls: recursive em compounding and mobile 100vh clipping. The outer ul multiplies the 16px root size by 1.25 to reach 20px; the nested inner ul inherits 20px and multiplies by 1.25 again to reach 25px (using 1.25rem instead locks both levels cleanly at 20px). Meanwhile, legacy 100vh maps to the maximum viewport height with browser chrome retracted, causing bottom toolbars to be clipped below the fold when mobile address bars are visible; 100dvh dynamically adjusts to match visible height. Option B is correct.
-->

---
<!-- _class: lead -->
<!-- header: '3.4 Box Model, Display & Positioning' -->

# 3.4 Box Model, Display & Positioning

### Box Sizing, Margin Collapse, Logical Props & Stacking Contexts

> "Every HTML element is a geometric rectangle to the layout engine—master box sizing, margin collapse, positioning anchors, and stacking contexts to eliminate 90% of layout bugs."

<!--
This eight-slide unit dissects the geometric and layering mechanics of browser rendering engines. We examine the four-layer box model and validate sizing formulas in an interactive calculator, unpack vertical margin collapse rules and overflow control (including overflow: clip), standardize writing-mode-aware logical properties, classify display modes and three hiding techniques, analyze all five position values (including sticky debugging), and demystify z-index stacking context traps.
-->

---

## CSS Box Model Four Layers & <code>box-sizing</code> Modes

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Visual Four-Layer Box Model

<div class="box-model-demo">
  Margin (transparent outer spacing, no background)
  <div class="box-model-border">
    Border (visible stroke thickness)
    <div class="box-model-padding">
      Padding (inner cushion, shares background)
      <div class="box-model-content">
        Content (text, images &amp; inner media)
      </div>
    </div>
  </div>
</div>

</div>
<div class="card">

### <code>content-box</code> vs. <code>border-box</code>

- **Default `content-box`**: `width` sizes only Content; adding `padding` and `border` expands the rendered box and triggers horizontal overflow
- **Industry Standard `border-box`**: `width` includes Content + Padding + Border for predictable column math

```css
@layer reset {
  *, *::before, *::after {
    box-sizing: border-box;
  }
}
```

- **Key Fact**: `margin` always sits outside the border box in both modes to separate neighboring elements

</div>
</div>
</div>

<!--
The browser layout engine models every visual element as four concentric rectangles: Content, Padding, Border, and Margin. Under the legacy CSS2 default of box-sizing: content-box, declaring width: 100% alongside padding or borders pushes the box beyond its parent container, causing horizontal scrollbars. Modern engineering resets standardize box-sizing: border-box across all elements and pseudo-elements so declared dimensions correspond directly to outer border-box geometry, keeping grid and percentage math completely predictable.
-->

---

## Interactive Lab: Live Box Model Calculator (content-box vs. border-box)

<div class="web-lab-stage" id="ch03-box-lab">
  <div class="web-lab-toolbar">
    <button type="button" class="web-lab-btn is-active" data-box-mode="border-box">border-box (Modern Standard)</button>
    <button type="button" class="web-lab-btn" data-box-mode="content-box">content-box (Browser Default)</button>
    <span class="web-lab-badge" id="box-lab-status-badge">✅ Total Width Locked at 220px (Predictable)</span>
  </div>
  <div class="web-lab-grid-46">
    <div class="web-lab-panel">
      <h3>Box Model Sliders</h3>
      <div class="web-lab-slider-row">
        <label for="box-sl-w">width</label>
        <input id="box-sl-w" type="range" min="160" max="300" step="2" value="220">
        <span id="box-val-w">220px</span>
      </div>
      <div class="web-lab-slider-row">
        <label for="box-sl-p">padding</label>
        <input id="box-sl-p" type="range" min="0" max="36" step="2" value="20">
        <span id="box-val-p">20px</span>
      </div>
      <div class="web-lab-slider-row">
        <label for="box-sl-b">border</label>
        <input id="box-sl-b" type="range" min="0" max="14" step="1" value="6">
        <span id="box-val-b">6px</span>
      </div>
      <div class="web-lab-slider-row">
        <label for="box-sl-m">margin</label>
        <input id="box-sl-m" type="range" min="0" max="24" step="2" value="12">
        <span id="box-val-m">12px</span>
      </div>
      <div class="callout" style="font-size: 13.5px; padding: 8px 12px; margin-top: auto;">
        <strong>Experiment:</strong> Switch to <code>content-box</code> and drag <code>padding</code> or <code>border</code> to watch the rendered box expand past its declared <code>width</code> and trigger an overflow warning.
      </div>
    </div>
    <div class="web-lab-panel">
      <h3>Live Four-Layer Box Preview &amp; Formula</h3>
      <div class="box-stage-wrap">
        <div class="box-ref-ruler"><span>0px</span><span>300px Column Ref</span></div>
        <div class="box-model-demo" id="box-vis-margin">
          <div class="box-layer-tag">Margin: <span id="box-lbl-m">12px</span></div>
          <div class="box-model-border" id="box-vis-border">
            <div class="box-layer-tag" style="padding: 2px 6px;">Border: <span id="box-lbl-b">6px</span></div>
            <div class="box-model-padding" id="box-vis-padding">
              <div class="box-layer-tag">Padding: <span id="box-lbl-p">20px</span></div>
              <div class="box-model-content" id="box-vis-content">Content: 168px</div>
            </div>
          </div>
        </div>
      </div>
      <div class="web-lab-console" id="box-lab-console">box-sizing: border-box; /* width: 220px, padding: 20px, border: 6px */
content-width = 220 - 40 - 12 = 168px
Total Rendered Box Width = 220px (Locked) | With Margin = 244px</div>
    </div>
  </div>
</div>

<!--
This interactive laboratory visually contrasts the two sizing algorithms defined in W3C CSS Box Sizing Module Level 3. Under border-box, the declared width constrains the outer border-box perimeter, so the inner content width automatically shrinks by twice the horizontal padding plus twice the horizontal border thickness, keeping total rendered width invariant against layout overflow. Under legacy content-box, width constrains only the innermost content box, causing total rendered width to grow by 2 * padding + 2 * border and routinely breaking fixed-track or percentage-based column grids. Outer margin remains outside the border box in both modes, contributing to overall layout footprint without inheriting the element background.
-->

---

## Margin Collapse & Overflow Control (<code>overflow</code>)

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Three Classic Margin Collapse Rules

1. **Adjacent Vertical Siblings**: `margin-bottom: 24px` meeting `margin-top: 16px` merges to the **larger `24px`** (not `40px`)
2. **Parent & First/Last Child**: With no parent `border` or `padding`, a child's `margin-top` escapes outside the parent box!
3. **Empty Blocks**: A zero-height empty `<div>` collapses its own top and bottom margins into one

- **Eliminate Surprises**: **Flex and Grid containers never collapse margins**—use `gap`, or add `display: flow-root` to establish a BFC

<div class="ui-preview">
<div class="ui-preview-head"><span>🖥️ Margin Collapse Preview</span><span>24px + 16px ➔ 24px</span></div>
<div style="display:flex;flex-direction:column;font-size:11.5px;text-align:center;">
  <div style="background:#dbeafe;border:1px solid #0284c7;padding:3px 6px;border-radius:4px;font-weight:700;color:#0c4a6e;">Upper Block A (margin-bottom: 24px)</div>
  <div style="background:repeating-linear-gradient(45deg,#fef3c7,#fef3c7 5px,#fde68a 5px,#fde68a 10px);border-inline:1px dashed #d97706;padding:3px;color:#92400e;font-weight:700;">↕ Collapsed Gap = max(24px, 16px) = 24px</div>
  <div style="background:#ccfbf1;border:1px solid #0d9488;padding:3px 6px;border-radius:4px;font-weight:700;color:#134e4a;">Lower Block B (margin-top: 16px)</div>
</div>
</div>

</div>
<div class="card">

### Overflow Modes & Scroll Chaining

| `overflow` Value | Behavior &amp; Modern Trade-Off |
| :--- | :--- |
| `visible` | Default: clipped content paints outside box boundaries |
| `hidden` | Clips content AND creates a scroll container (**breaks `sticky`!**) |
| **`clip`** | Pure visual clip without scroll container (**preserves `sticky`**) |
| `auto` | Displays scrollbars strictly when overflow occurs (responsive tables) |

```css
.modal-body {
  overflow-y: auto;
  overscroll-behavior: contain; /* Stops page scroll bleed */
}
```

</div>
</div>
</div>

<!--
Vertical margin collapsing occurs strictly inside normal Block Formatting Contexts (BFC) and never horizontally. Originally designed to keep vertical spacing between prose paragraphs consistent, parent-child margin collapse often surprises developers when a heading's top margin pushes down an entire banner container. Establishing an independent BFC via display: flow-root, or laying out components with Flex/Grid and gap, disables margin collapse cleanly. For visual clipping, overflow: clip (Baseline Widely Available) replaces overflow: hidden whenever descendants rely on position: sticky, and overscroll-behavior: contain prevents scrolling inside modals or drawers from chaining onto the background page.
-->

---

## Logical Properties: Writing-Mode-Aware Internationalization

<div class="card-deck">
<div class="two-columns-64">
<div class="card">

### Physical Direction vs. Logical Axis Mapping

| Physical Property | Logical Property | Axis Semantics |
| :--- | :--- | :--- |
| `width` / `height` | `inline-size` / `block-size` | Inline / block dimension |
| `margin-left` &amp; `right` | `margin-inline` | Both inline-axis margins |
| `padding-top` &amp; `bottom` | `padding-block` | Both block-axis paddings |
| `border-left` | `border-inline-start` | Reading-start border |
| `top: 0; left: 1rem;` | `inset-block-start: 0; inset-inline-start: 1rem;` | Logical positioning offset |

</div>
<div class="card">

### Why Teams Standardize on Logical Properties

- **Automatic i18n Adaptation**: Works seamlessly across LTR (English), RTL (Arabic/Hebrew), and vertical CJK (`vertical-rl`)
- **Single-Axis Precision**: `margin-inline: auto` centers horizontally without zeroing top/bottom margins
- **Concise Shorthands**: `padding-inline: 1rem` replaces separate left and right declarations

</div>
</div>

<div class="callout">
<strong>Mental Model:</strong> In standard horizontal text (English or horizontal Chinese), the <strong>Inline axis</strong> follows text flow (left ➔ right), while the <strong>Block axis</strong> follows paragraph stacking (top ➔ bottom).
</div>
</div>

<!--
CSS Logical Properties and Values decouple layout geometry from physical screen edges (top, right, bottom, left) by expressing dimensions and offsets relative to the document writing-mode and text direction. When a component uses border-inline-start instead of border-left, switching an interface to right-to-left (RTL) Arabic automatically mirrors accent borders to the right edge without maintaining duplicate override stylesheets. Similarly, shorthands like margin-inline: auto and padding-block: 1.5rem restrict changes strictly to one axis, eliminating accidental overrides of orthogonal spacing inherited from utility or component classes.
-->

---

## Display Modes Taxonomy & Three Ways to Hide Elements

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Six Core <code>display</code> Modes

| Mode | Outer Flow &amp; Inner Formatting |
| :--- | :--- |
| `block` | Claims full line; respects width, height &amp; all margins (`div`, `p`) |
| `inline` | Flows with text; **ignores `width`/`height` &amp; vertical `margin`** |
| `inline-block` | Flows inline yet honors explicit box dimensions (badges, pills) |
| `flex` | Establishes 1D flexible box formatting context |
| `grid` | Establishes 2D grid track formatting context |
| `flow-root` | Creates a clean BFC (modern replacement for clearfix hacks) |

</div>
<div class="card">

### Hiding Techniques Compared

| Declaration | Takes Space? | Clickable / Focusable? | Screen Reader? |
| :--- | :---: | :---: | :---: |
| `display: none` | ❌ Removed | ❌ No | ❌ Hidden |
| `visibility: hidden` | ✅ Reserved | ❌ No | ❌ Hidden |
| `opacity: 0` | ✅ Reserved | ⚠️ **Still clickable!** | ✅ Announced |

- **Fade-Out Pattern**: Pair `opacity: 0` with `pointer-events: none` (or HTML `inert`) to block accidental clicks on invisible controls
- **Screen-Reader Only**: Use a standard `.sr-only` clip class for visually hidden labels

<div class="ui-preview">
<div class="ui-preview-head"><span>🖥️ Hiding Layout Output</span><span>Boxes 1, 2 (Hidden), 3</span></div>
<div style="display:flex;flex-direction:column;gap:4px;font-size:11px;">
  <div style="display:flex;gap:6px;align-items:center;"><strong style="width:92px;">display:none</strong><span style="background:#0d9488;color:#fff;padding:2px 8px;border-radius:4px;">Box 1</span><span style="background:#0d9488;color:#fff;padding:2px 8px;border-radius:4px;">Box 3 (Shifts)</span></div>
  <div style="display:flex;gap:6px;align-items:center;"><strong style="width:92px;">visibility:hidden</strong><span style="background:#0d9488;color:#fff;padding:2px 8px;border-radius:4px;">Box 1</span><span style="border:1.5px dashed #cbd5e1;padding:2px 8px;border-radius:4px;color:#cbd5e1;">Empty Gap</span><span style="background:#0d9488;color:#fff;padding:2px 8px;border-radius:4px;">Box 3</span></div>
  <div style="display:flex;gap:6px;align-items:center;"><strong style="width:92px;">opacity:0</strong><span style="background:#0d9488;color:#fff;padding:2px 8px;border-radius:4px;">Box 1</span><span style="border:1.5px dashed #fca5a5;padding:2px 8px;border-radius:4px;color:#991b1b;">Clickable!</span><span style="background:#0d9488;color:#fff;padding:2px 8px;border-radius:4px;">Box 3</span></div>
</div>
</div>

</div>
</div>
</div>

<!--
CSS Display Module Level 3 separates an element's outer display role (how it participates in its parent flow, such as block or inline) from its inner formatting context (flow, flex, or grid). Attempting to set width or top/bottom margins on non-replaced inline elements like <span> or <a> has no effect by specification. Equally important are the accessibility and hit-testing consequences of hiding elements: display: none strips elements from both layout and the accessibility tree; visibility: hidden preserves empty layout space while disabling interaction; opacity: 0 keeps elements interactive and audible unless guarded with pointer-events: none or the HTML inert attribute.
-->

---

## CSS Positioning (<code>position</code>) & Why <code>sticky</code> Breaks

<div class="card-deck">
<div class="two-columns-64">
<div class="card">

### Five Positioning Schemes Compared

| `position` | Leaves Flow? | Containing Block (Offset Reference) |
| :--- | :---: | :--- |
| `static` | ❌ Default | Ignores `top/right/bottom/left/z-index` |
| `relative` | ❌ Keeps space | Offset from self; primary anchor for `absolute` children |
| `absolute` | ✅ Removed | **Nearest non-`static` ancestor** (else initial viewport) |
| `fixed` | ✅ Removed | Viewport (unless an ancestor sets `transform` or `filter`!) |
| `sticky` | ❌ Pins on scroll | Sticks to scrollport threshold within its parent bounds |

</div>
<div class="card">

### Why Did My <code>position: sticky</code> Stop Working?

```css
.sticky-nav {
  position: sticky;
  inset-block-start: 0; /* At least one threshold required! */
  z-index: 20;
}
```

- **Cause 1**: Missing threshold offset (`top` / `inset-block-start`)
- **Cause 2 (#1 Culprit)**: An ancestor sets `overflow: hidden` or `auto`, hijacking the scroll container—switch to **`overflow: clip`**!
- **Cause 3**: Parent container has no extra height to scroll through

<div class="ui-preview">
<div class="ui-preview-head"><span>🖥️ relative + absolute + sticky Output</span><span>Position Anchors</span></div>
<div style="position:relative;background:#fff;border:1.5px solid #cbd5e1;border-radius:6px;padding:6px 8px;font-size:11.5px;">
  <div style="background:#0d9488;color:#fff;padding:2px 8px;border-radius:4px;font-weight:700;margin-bottom:5px;">📌 sticky bar (top: 0, avoid ancestor overflow: hidden)</div>
  <div style="display:flex;justify-content:space-between;align-items:center;">
    <span style="color:#475569;">Parent card: <code>position: relative</code></span>
    <span style="background:#fef3c7;border:1px solid #d97706;color:#92400e;padding:1px 7px;border-radius:999px;font-weight:700;font-size:11px;">absolute corner badge</span>
  </div>
</div>
</div>

</div>
</div>
</div>

<!--
CSS positioning controls how elements offset relative to normal flow or a designated containing block. A frequent misconception assumes position: absolute anchors to the immediate parent; per specification it anchors to the nearest ancestor with position other than static, falling back to the initial containing block if none exists. Similarly, position: fixed breaks out of viewport anchoring whenever an ancestor establishes a transform, perspective, or filter containing block. For position: sticky, any ancestor declaring overflow: hidden creates a programmatic scroll container that traps the sticky element; replacing visual overflow: hidden with overflow: clip resolves this immediately.
-->

---

## <code>z-index</code> & Stacking Context Traps

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Why <code>z-index: 9999</code> Still Loses!

- `z-index` is **NOT a global flat ranking**—it compares strictly inside the element's own **Stacking Context**!
- **Trap**: If Parent A has `z-index: 1` and Parent B has `z-index: 2`, a child inside A with `z-index: 9999` can **never** paint above Parent B!
- **What Quietly Creates a New Stacking Context?**
  - Non-static `position` + integer `z-index`
  - **`opacity < 1`**, `transform`, `filter`, `backdrop-filter`
  - Flex/Grid child with `z-index`, **`isolation: isolate`**

</div>
<div class="card">

### Clean Governance: <code>isolation: isolate</code> & Scale Tokens

```css
/* Establish a clean stacking boundary with zero side effects */
.card-widget {
  isolation: isolate;
}
/* Centralize z-index scale in :root—ban 99999 */
:root {
  --z-base: 0;
  --z-sticky: 100;
  --z-dropdown: 200;
  --z-modal: 300;
  --z-toast: 400;
}
```

- **Top Layer Shortcut**: Native `<dialog>` via `showModal()` and Popover API render in the browser **Top Layer**, automatically above every `z-index`!

<div class="ui-preview">
<div class="ui-preview-head"><span>🖥️ Stacking Context Hierarchy</span><span>Parent Seals Child Rank</span></div>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:11px;">
  <div style="background:#f1f5f9;border:1.5px solid #94a3b8;border-radius:6px;padding:5px 7px;">
    <strong>Parent A (z-index: 1)</strong>
    <div style="background:#fee2e2;border:1px solid #dc2626;color:#991b1b;padding:2px 6px;border-radius:4px;margin-top:3px;font-weight:700;">Child A1 (z: 9999 still loses!)</div>
  </div>
  <div style="background:#ccfbf1;border:2px solid #0d9488;border-radius:6px;padding:5px 7px;">
    <strong>Parent B (z-index: 2) Wins!</strong>
    <div style="background:#0d9488;color:#fff;padding:2px 6px;border-radius:4px;margin-top:3px;font-weight:700;">Child B1 (z: 1 overlaps A1)</div>
  </div>
</div>
</div>

</div>
</div>
</div>

<!--
Stacking contexts organize Z-axis painting order hierarchically as a tree rather than a single global integer space. Unexpected layering bugs—such as a dropdown menu trapped behind an adjacent card—commonly occur when a seemingly unrelated property like opacity: 0.99, transform: translateY(0), or backdrop-filter silently spawns a new stacking context on an ancestor. Disciplined teams centralize a small semantic z-index token scale in :root, use isolation: isolate explicitly to contain component-internal negative z-indices without side effects, and adopt native <dialog> or Popover API so modals render cleanly in the browser's Top Layer.
-->

---
<!-- _class: lead -->
<!-- header: '3.5 One-Dimensional Layout: Flexbox' -->

# 3.5 One-Dimensional Layout: Flexbox

### Dual-Axis Alignment, Flex Sizing Algorithm & Core UI Patterns

> "Drop the rigid 'horizontal vs. vertical' myth—master the 90° main/cross axis rotation and the <code>flex</code> distribution math to command every 1D component."

<!--
This six-slide unit examines W3C CSS Flexible Box Layout Module Level 1 in depth. We establish the orthogonal main-axis and cross-axis container model, validate axis rotation in a live Flexbox Playground, dissect the flex-grow/flex-shrink/flex-basis algorithm plus the min-width: 0 overflow fix and order accessibility warnings, implement three ubiquitous production patterns, and verify understanding through CCQ 4.
-->

---

## Flexbox Container Model: Main Axis & Cross Axis

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Key Flex Container Properties

- **Activate container**: `display: flex` (or `inline-flex`)
- **Set main axis**: `flex-direction: row | column | row-reverse`
- **Allow wrapping**: `flex-wrap: nowrap | wrap`
- **Main-axis alignment**: `justify-content` (`flex-start`, `center`, `space-between`, `space-evenly`)
- **Single-line cross axis**: `align-items` (`stretch`, `center`, `baseline`)
- **Multi-line cross axis**: `align-content` (active only when `flex-wrap: wrap` creates 2+ lines)
- **Clean spacing**: `gap: row-gap col-gap` (zero negative-margin hacks)

</div>
<div class="card">

### Axis Orientation Reference

<div class="callout" style="margin-bottom: 10px;">
<strong><code>flex-direction: row</code> (default horizontal)</strong><br>
Main Axis ➔ Horizontal (<code>justify-content</code>)<br>
Cross Axis ➔ Vertical (<code>align-items</code>)
</div>

<div class="callout callout-warn">
<strong><code>flex-direction: column</code> (vertical stack)</strong><br>
Main Axis ➔ Vertical (<code>justify-content</code>)<br>
Cross Axis ➔ Horizontal (<code>align-items</code>)
</div>

- **Core Rule**: `justify-*` always aligns along the main axis, while `align-*` always aligns along the cross axis; rotating `flex-direction` rotates both axes by 90°

</div>
</div>
</div>

<!--
Flexible Box Layout is purpose-built for one-dimensional space distribution and alignment along a single row or column. Setting display: flex transforms direct children into flex items laid out along the Main Axis. Strictly per specification, justify properties always operate on the main axis and align properties on the perpendicular cross axis. Switching flex-direction from row to column rotates both axes ninety degrees. Note also the distinction between align-items (aligns items within each flex line) and align-content (distributes multiple wrapped lines across the cross axis).
-->

---

## Interactive Lab: Flexbox Main Axis & Cross Axis Playground

<div class="web-lab-stage" id="ch03-flex-lab">
  <div class="web-lab-panel flex-ctrl-panel">
    <div class="flex-ctrl-row">
      <span class="flex-ctrl-label">flex-direction:</span>
      <button type="button" class="web-lab-btn is-active" data-flex-prop="direction" data-flex-val="row">row</button>
      <button type="button" class="web-lab-btn" data-flex-prop="direction" data-flex-val="column">column</button>
    </div>
    <div class="flex-ctrl-row">
      <span class="flex-ctrl-label">justify-content:</span>
      <button type="button" class="web-lab-btn is-active" data-flex-prop="justify" data-flex-val="flex-start">flex-start</button>
      <button type="button" class="web-lab-btn" data-flex-prop="justify" data-flex-val="center">center</button>
      <button type="button" class="web-lab-btn" data-flex-prop="justify" data-flex-val="space-between">space-between</button>
      <button type="button" class="web-lab-btn" data-flex-prop="justify" data-flex-val="space-evenly">space-evenly</button>
    </div>
    <div class="flex-ctrl-row">
      <span class="flex-ctrl-label">align-items:</span>
      <button type="button" class="web-lab-btn is-active" data-flex-prop="align" data-flex-val="stretch">stretch</button>
      <button type="button" class="web-lab-btn" data-flex-prop="align" data-flex-val="flex-start">flex-start</button>
      <button type="button" class="web-lab-btn" data-flex-prop="align" data-flex-val="center">center</button>
      <button type="button" class="web-lab-btn" data-flex-prop="align" data-flex-val="flex-end">flex-end</button>
    </div>
  </div>
  <div class="web-lab-grid-55">
    <div class="web-lab-panel">
      <div class="flex-axis-bar">
        <span class="web-lab-badge" id="flex-axis-main">Main Axis: ➔ Horizontal (justify-content)</span>
        <span class="web-lab-badge is-warn" id="flex-axis-cross">Cross Axis: ⬇ Vertical (align-items)</span>
      </div>
      <div class="flex-canvas" id="flex-canvas">
        <div class="flex-item flex-item-1"><span>1</span><small>Short</small></div>
        <div class="flex-item flex-item-2"><span>2</span><small>Medium</small></div>
        <div class="flex-item flex-item-3"><span>3</span><small>Compact</small></div>
        <div class="flex-item flex-item-4"><span>4</span><small>Tall</small></div>
      </div>
    </div>
    <div class="web-lab-panel">
      <h3>Live CSS Snippet &amp; Axis Behavior</h3>
      <div class="web-lab-console" id="flex-lab-console">.flex-container {
  display: flex;
  flex-direction: row;
  justify-content: flex-start;
  align-items: stretch;
  gap: 10px;
}</div>
      <div class="callout" id="flex-lab-explain" style="font-size: 13.5px; padding: 8px 12px; margin-top: auto;">
        Main axis is Horizontal: justify-content (flex-start) distributes horizontal free space, while align-items (stretch) stretches all 4 staggered-height cards vertically.
      </div>
    </div>
  </div>
</div>

<!--
This interactive playground demonstrates the orthogonal two-axis alignment model specified in W3C CSS Flexible Box Layout Level 1. Four numbered items intentionally carry distinct intrinsic minimum sizes while leaving cross-axis sizing automatic, making the behavioral shift between align-items: stretch and flex-start, center, or flex-end immediately observable. Toggling flex-direction from row to column rotates both coordinate axes by ninety degrees: justify-content switches to distributing vertical free space (highlighting edge-spacing distinctions between space-between and space-evenly), while align-items transitions to controlling horizontal alignment across the column stack.
-->

---

## Flex Item Sizing: <code>flex</code> Shorthand, <code>order</code> & Blowout Fix

<div class="card-deck">
<div class="card">

### <code>flex: &lt;flex-grow&gt; &lt;flex-shrink&gt; &lt;flex-basis&gt;</code> Reference

| Shorthand | Expanded Value | Distribution Behavior &amp; Best Use Case |
| :--- | :--- | :--- |
| `flex: 1` | `1 1 0%` | Ignores intrinsic size; **splits space equally** (equal-width nav tabs) |
| `flex: auto` | `1 1 auto` | Respects content size first, then grows/shrinks (adaptive toolbar chips) |
| `flex: none` | `0 0 auto` | Locks intrinsic size; **never grows or shrinks** (avatars, icons, badges) |
| `flex: 1 1 260px` | `1 1 260px` | Ideal basis `260px`; expands on wide screens, wraps cleanly on mobile |

</div>

<div class="two-columns">
<div class="callout callout-warn">
<strong>Debugging Must-Know <code>min-inline-size: 0</code>:</strong> Flex items default to <code>min-width: auto</code>, preventing shrinkage below unbroken URLs or <code>text-overflow: ellipsis</code>. Add <code>min-width: 0</code> to unlock clean truncation!
</div>
<div class="callout">
<strong><code>align-self</code> &amp; <code>order</code> Warning:</strong> <code>align-self</code> overrides one item's cross-axis alignment; <code>order</code> changes visual order only—<strong>not DOM/Tab order</strong>—so avoid reordering interactive controls!
</div>
</div>
</div>

<!--
The Flexbox sizing algorithm computes each item's hypothetical base size via flex-basis, calculates remaining positive or negative free space along the main axis, and distributes surplus proportionally to flex-grow or absorbs deficits weighted by flex-shrink multiplied by flex-basis. Using the three-value flex shorthand is strongly preferred over individual longhands because CSS resets omitted values intelligently (e.g., flex: 1 sets flex-basis: 0% for truly equal widths). Developers must also remember two crucial constraints: adding min-width: 0 unlocks shrinking for columns containing long unbroken strings or code blocks, and reordering items via CSS order breaks keyboard Tab navigation parity with visual order under WCAG 1.3.2.
-->

---

## Classic Flexbox UI Patterns

<div class="card-deck">
<div class="three-columns">
<div class="card">

### 1. Sticky Navbar + Breadcrumb

```css
.header-inner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1rem;
}
.nav { margin-inline-start: auto; }

.crumb { display: flex; gap: 0.4rem; }
.crumb li + li::before { content: "/"; }
```

Auto margin pushes trailing links; `li + li::before` inserts slashes.

<div class="ui-preview">
<div class="ui-preview-head"><span>🖥️ Rendered Output</span><span>Navbar</span></div>
<div style="display:flex;align-items:center;gap:6px;background:#fff;border:1px solid #cbd5e1;border-radius:5px;padding:4px 8px;font-size:11px;">
  <strong style="color:#0f766e;">Logo</strong>
  <span style="margin-inline-start:auto;color:#475569;">Home / Ch03</span>
</div>
</div>

</div>
<div class="card">

### 2. Centered Hero & Media Object

```css
.hero-center {
  display: flex;
  justify-content: center;
  align-items: center;
}
.media-icon { flex: 0 0 auto; }
.media-body {
  flex: 1;
  min-inline-size: 0;
}
```

Locks fixed icon dimensions while text wraps or truncates safely.

<div class="ui-preview">
<div class="ui-preview-head"><span>🖥️ Rendered Output</span><span>Media Object</span></div>
<div style="display:flex;align-items:center;gap:8px;background:#fff;border:1px solid #cbd5e1;border-radius:5px;padding:4px 8px;font-size:11px;">
  <span style="flex:0 0 auto;width:24px;height:24px;border-radius:50%;background:#0d9488;color:#fff;display:inline-flex;align-items:center;justify-content:center;font-weight:700;">JS</span>
  <span style="flex:1;min-inline-size:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#334155;">Long title truncates safely without blowout</span>
</div>
</div>

</div>
<div class="card">

### 3. Equal-Height Card Footer

```css
.card {
  display: flex;
  flex-direction: column;
  block-size: 100%;
}
.card-footer {
  margin-block-start: auto;
  padding-block-start: 0.75rem;
}
```

Pins action bars cleanly to the bottom regardless of summary length.

<div class="ui-preview">
<div class="ui-preview-head"><span>🖥️ Rendered Output</span><span>Pinned Footer</span></div>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;height:52px;font-size:10.5px;">
  <div style="display:flex;flex-direction:column;background:#fff;border:1px solid #cbd5e1;border-radius:4px;padding:3px 6px;"><span>Short</span><span style="margin-top:auto;background:#0d9488;color:#fff;border-radius:3px;text-align:center;">Open</span></div>
  <div style="display:flex;flex-direction:column;background:#fff;border:1px solid #cbd5e1;border-radius:4px;padding:3px 6px;"><span>Longer summary…</span><span style="margin-top:auto;background:#0d9488;color:#fff;border-radius:3px;text-align:center;">Open</span></div>
</div>
</div>

</div>
</div>
</div>

<!--
These three Flexbox patterns solve the vast majority of real-world one-dimensional component layouts. Pattern one pairs auto logical margins with sibling-combinator pseudo-elements to separate branding, navigation, and breadcrumbs with minimal markup. Pattern two implements the classic Media Object, locking icon or avatar dimensions with flex: 0 0 auto (equivalent to flex: none) while allowing flexible text wrapping via min-inline-size: 0. Pattern three turns each card into a vertical flex column where margin-block-start: auto on the footer absorbs uneven vertical whitespace, keeping button baselines aligned across adjacent cards.
-->

---
<!-- header: 'Concept Check Questions (CCQ)' -->

## Concept Check Question (CCQ 4)

<div class="ccq-columns">
<div class="ccq-text">

A vertical card container uses <code>display: flex; flex-direction: column; height: 320px;</code>. The engineer wants to <strong>horizontally center</strong> the card's title and buttons, AND prevent an inner flex row containing a long unbroken URL from overflowing the card. Which CSS pairing is correct?

- **A.** Set <code>justify-content: center</code> on the vertical container to center horizontally, and add <code>flex-shrink: 0</code> to stop URL overflow.
- **B.** Set <code>align-items: center</code> on the vertical container to center horizontally, and add <code>min-width: 0</code> on the flexible text column.
- **C.** Set <code>align-content: center</code> on the vertical container to center horizontally, and set <code>flex: none</code> to force the URL to shrink.
- **D.** Set <code>justify-items: center</code> on the vertical container to center horizontally, and switch back to <code>content-box</code> to wrap the URL.

</div>
<div class="ccq-logo">
  <div class="ccq-badge-card">
    <div class="ccq-badge-icon">🧭</div>
    <strong>CCQ 3-4</strong><br>
    Flexbox Axes &amp; Overflow<br>
    Think for 60 seconds
  </div>
</div>
</div>

<!--
This question checks both Flexbox axis rotation and the min-width: 0 blowout fix. Under flex-direction: column, the main axis runs vertically (controlled by justify-content) and the cross axis runs horizontally (controlled by align-items), so horizontal centering requires align-items: center (eliminating option A). Option C fails because align-content applies only to wrapped multi-line containers and flex: none prohibits shrinking; option D fails because justify-items is ignored in Flexbox. Meanwhile, flex items default to min-width: auto equal to their min-content size, so adding min-width: 0 is necessary to allow long unbroken URLs to shrink and wrap or truncate. Option B is correct.
-->

---
<!-- _class: lead -->
<!-- header: '3.6 Two-Dimensional Layout: CSS Grid' -->

# 3.6 Two-Dimensional Layout: CSS Grid

### Tracks, Intrinsic Zero-Breakpoint Grids, Named Areas & Subgrid

> "CSS Grid equips the browser with a native two-dimensional geometry engine—one line of <code>repeat(auto-fit, minmax(...))</code> replaces an entire legacy 12-column framework."

<!--
This five-slide unit covers W3C CSS Grid Layout Level 1 and Level 2. We introduce grid lines, tracks, cells, the fractional fr unit, and the intrinsic zero-media-query responsive card formula (contrasting auto-fit with auto-fill), advance to explicit placement, semantic grid-template-areas, and cross-card alignment with subgrid, then synthesize a Flexbox vs. CSS Grid decision matrix verified by CCQ 5.
-->

---

## CSS Grid Core Model: Tracks, <code>fr</code> & Zero-Breakpoint Grids

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Core Grid Terminology & <code>fr</code> Unit

- **Grid Lines**: Numbered dividing lines (`1` from start; `-1` marks end line)
- **Grid Tracks**: Space between two adjacent lines forming a column or row
- **Cells & Areas**: Single grid intersection vs. rectangular multi-cell region
- **Fractional Unit `fr`**: Allocates **remaining free space** after fixed tracks and `gap` are reserved
- **Blowout Guard**: `minmax(0, 1fr)` prevents wide code blocks from inflating a track (plain `1fr` means `minmax(auto, 1fr)`)

</div>
<div class="card">

### Intrinsic Grid & <code>auto-fit</code> vs. <code>auto-fill</code>

```css
.project-grid {
  display: grid;
  grid-template-columns: repeat(
    auto-fit,
    minmax(min(260px, 100%), 1fr)
  );
  gap: 1.25rem;
}
```

- **`min(260px, 100%)`**: Zero horizontal overflow even on ultra-narrow (< 260px) containers
- **`auto-fit` vs. `auto-fill`** (when items < max columns):
  - **`auto-fit`**: Collapses empty tracks to `0px` so existing cards stretch full width
  - **`auto-fill`**: Preserves empty track slots, keeping card widths consistent

<div class="ui-preview">
<div class="ui-preview-head"><span>🖥️ Rendered Result (2 Cards in 4-Col Grid)</span><span>auto-fit vs auto-fill</span></div>
<div style="display:flex;flex-direction:column;gap:4px;font-size:11px;font-weight:700;text-align:center;">
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px;"><div style="background:#ccfbf1;color:#134e4a;padding:3px;border-radius:4px;border:1px solid #0d9488;">auto-fit #1 (Stretches)</div><div style="background:#ccfbf1;color:#134e4a;padding:3px;border-radius:4px;border:1px solid #0d9488;">auto-fit #2 (Stretches)</div></div>
  <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:4px;"><div style="background:#dbeafe;color:#1e40af;padding:3px;border-radius:4px;">fill #1</div><div style="background:#dbeafe;color:#1e40af;padding:3px;border-radius:4px;">fill #2</div><div style="border:1px dashed #94a3b8;color:#94a3b8;padding:3px;border-radius:4px;">Empty</div><div style="border:1px dashed #94a3b8;color:#94a3b8;padding:3px;border-radius:4px;">Empty</div></div>
</div>
</div>

</div>
</div>
</div>

<!--
CSS Grid Layout provides native two-dimensional control over columns and rows simultaneously. Unlike percentage tracks that ignore gutters and frequently exceed 100% total width, the fractional unit fr distributes remaining space strictly after fixed tracks and gap gutters are subtracted. Because bare 1fr resolves to minmax(auto, 1fr), wrapping tracks in minmax(0, 1fr) protects against wide preformatted code blocks blowing out column widths. In the intrinsic repeat formula, auto-fit and auto-fill behave identically when a row is full, but diverge when fewer items exist than columns fit: auto-fit collapses empty tracks to let cards expand, whereas auto-fill retains empty slots.
-->

---

## Explicit Placement, Named Regions & <code>subgrid</code> Alignment

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Semantic <code>grid-template-areas</code> & Spanning

```css
.dashboard {
  display: grid;
  grid-template-columns: 16rem minmax(0, 1fr);
  grid-template-areas:
    "header  header"
    "sidebar main"
    "footer  footer";
  gap: 1rem;
}
.site-header { grid-area: header; }
.featured    { grid-column: span 2; } /* Spans 2 cols */
```

- **One-Line Centering**: `place-items: center` combines `align-items` + `justify-items` cleanly

<div class="ui-preview">
<div class="ui-preview-head"><span>🖥️ Rendered Area Skeleton</span><span>Dashboard</span></div>
<div style="display:grid;grid-template-columns:64px 1fr;gap:4px;font-size:10.5px;font-weight:700;text-align:center;">
  <div style="grid-column:1/-1;background:#134e4a;color:#fff;padding:3px;border-radius:3px;">header (span 2)</div>
  <div style="background:#fef3c7;color:#92400e;padding:6px 2px;border-radius:3px;">sidebar</div>
  <div style="background:#ccfbf1;color:#134e4a;padding:6px 2px;border-radius:3px;">main content</div>
  <div style="grid-column:1/-1;background:#e2e8f0;color:#334155;padding:3px;border-radius:3px;">footer</div>
</div>
</div>

</div>
<div class="card">

### CSS Grid Level 2 Breakthrough: <code>subgrid</code>

```css
.card-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1.25rem;
}
.card {
  display: grid;
  grid-row: span 3; /* Title, summary, footer rows */
  grid-template-rows: subgrid; /* Share parent lines! */
}
```

- **Cross-Card Baseline Sync**: Even when titles wrap to 1 vs. 3 lines, **heading baselines and summaries** align horizontally across every column!

<div class="ui-preview">
<div class="ui-preview-head"><span>🖥️ Rendered subgrid Alignment</span><span>Baseline Sync</span></div>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;font-size:11px;">
  <div style="background:#fff;border:1px solid #0d9488;border-radius:4px;padding:4px 6px;"><strong style="display:block;border-bottom:1px solid #5eead4;padding-bottom:8px;">Short Title</strong><span style="color:#475569;">Aligned summary</span></div>
  <div style="background:#fff;border:1px solid #0d9488;border-radius:4px;padding:4px 6px;"><strong style="display:block;border-bottom:1px solid #5eead4;padding-bottom:2px;">Two-Line Title<br>Syncs Baseline</strong><span style="color:#475569;">Aligned summary</span></div>
</div>
</div>

</div>
</div>
</div>

<!--
Named grid areas via grid-template-areas express macro page architecture declaratively as a two-dimensional map, requiring each named region to form a contiguous rectangle. At responsive breakpoints, rearranging an entire dashboard requires editing only the template string rather than renumbering grid line indices. CSS Grid Level 2 subgrid (now Baseline Widely Available) solves nested cross-card alignment: when each card spans three parent row tracks and declares grid-template-rows: subgrid, the parent grid calculates shared row heights across all cards in the same row so titles, summaries, and action bars align horizontally.
-->

---

## Engineering Decision Matrix: Flexbox vs. CSS Grid

<div class="card-deck">
<div class="card">

| Dimension | Flexbox (1D Flexible Box) | CSS Grid (2D Matrix Grid) |
| :--- | :--- | :--- |
| **Layout Axes** | **1D**: Optimizes a single row or a single column at a time | **2D**: Controls columns and rows simultaneously |
| **Sizing Paradigm** | **Content-First**: Items size organically around content | **Layout-First**: Tracks define structure before placing items |
| **Wrapped Alignment** | Each wrapped line sizes independently (ragged edges) | All rows strictly share identical column track lines |
| **Layering / Overlap** | Requires negative margins or absolute positioning | Native overlap by assigning items to shared `grid-area` |
| **Prime Use Cases** | Navbars, filter pills, toolbars, vertical card internals | Page skeletons, dashboards, card catalogs, multi-column forms |

</div>

<div class="callout">
<strong>Golden Rule (Complementary, Not Competing):</strong> Use <strong>CSS Grid</strong> for macro two-dimensional page shells and card matrices, and nest <strong>Flexbox</strong> inside headers, toolbars, and cards for micro one-dimensional alignment!
</div>
</div>

<!--
Flexbox and CSS Grid occupy distinct, complementary roles in modern web layout architecture. Flexbox is content-driven (content-out), ideal when item count varies dynamically and elements such as filter chips, navigation links, or action buttons should size around their natural text length; wrapped rows compute their distribution independently. CSS Grid is layout-driven (layout-in), establishing rigid two-dimensional track geometry first so items snap into aligned matrices or overlapping editorial regions. Production interfaces routinely pair both: Grid orchestrates overall page structure and card catalogs while Flexbox handles linear alignment inside each individual component.
-->

---
<!-- header: 'Concept Check Questions (CCQ)' -->

## Concept Check Question (CCQ 5)

<div class="ccq-columns">
<div class="ccq-text">

A <code>1200px</code> card grid currently renders only <strong>2 cards</strong> using <code>grid-template-columns: repeat(auto-fill, minmax(260px, 1fr))</code>. Each card has a title, summary, and footer, and the team wants those 2 cards to stretch full width while keeping titles and summaries horizontally aligned across both cards. Which update is best?

- **A.** Switch to <code>auto-fit</code> so the 2 cards expand across the full row, and set <code>grid-row: span 3; grid-template-rows: subgrid;</code> on each card.
- **B.** Keep <code>auto-fill</code> so the 2 cards expand across the full row, and switch cards to <code>display: flex; flex-wrap: wrap;</code> to align titles across siblings.
- **C.** Switch to <code>auto-fit</code> to reserve two empty right-hand columns, and revert each card's <code>box-sizing</code> to <code>content-box</code> to sync footers.
- **D.** Use <code>minmax(260px, auto)</code> to remove fractional sizing, and fix every card to <code>height: 240px; overflow: hidden;</code> to align headings.

</div>
<div class="ccq-logo">
  <div class="ccq-badge-card">
    <div class="ccq-badge-icon">🧱</div>
    <strong>CCQ 3-5</strong><br>
    auto-fit &amp; subgrid<br>
    Think for 60 seconds
  </div>
</div>
</div>

<!--
This question evaluates the behavioral difference between auto-fit and auto-fill alongside Grid Level 2 subgrid. In a 1200px container where four 260px columns fit, rendering only 2 cards under auto-fill leaves two empty right-hand tracks intact; switching to auto-fit collapses empty tracks to 0px so the two cards stretch evenly across the full row. Furthermore, independent Flexbox cards cannot align internal title baselines and summary start lines across sibling elements—only spanning parent rows and declaring grid-template-rows: subgrid synchronizes internal tracks across adjacent cards. Option A is correct.
-->

---
<!-- _class: lead -->
<!-- header: '3.7 RWD, Container Queries & Accessible Motion' -->

# 3.7 RWD, Container Queries & Accessible Motion

### Mobile-First Breakpoints, <code>@container</code>, Mobile UI & GPU Motion

> "Responsive design has evolved from viewport-only scaling into component-aware containers, thumb-friendly mobile ergonomics, and hardware-composited accessible motion."

<!--
This seven-slide unit brings together the complete responsive and interaction engineering stack: mobile-first @media breakpoints with Level 4 range syntax, fluid clamp() and aspect-ratio, component-scoped Container Queries with an interactive width resizer simulator, desktop-to-mobile component adaptation and touch guardrails, GPU-composited transitions and @keyframes animations, plus native dark mode and vestibular/keyboard accessibility.
-->

---

## Mobile-First <code>@media</code>, Range Syntax, <code>clamp()</code> & <code>aspect-ratio</code>

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Mobile-First & Level 4 Range Syntax

```html
<meta name="viewport"
  content="width=device-width, initial-scale=1.0">
```
```css
/* Base: single-column mobile flow */
.page-layout { display: grid; gap: 1.5rem; }

/* Media Queries Level 4 range syntax */
@media (width >= 60rem) {
  .page-layout {
    grid-template-columns: minmax(0, 1fr) 20rem;
  }
}
```

- **Content-Driven Breakpoints**: Trigger layout shifts in `rem` where content naturally crowds rather than targeting specific phone models

</div>
<div class="card">

### Fluid <code>clamp()</code> & <code>aspect-ratio</code>

```css
:root {
  /* clamp(min, preferred, max) */
  --text-hero: clamp(1.75rem, 1.15rem + 2.4vw, 2.85rem);
}
.card-thumb {
  aspect-ratio: 16 / 9;
  object-fit: cover;
}
```

- **WCAG 1.4.4 Zoom Safety**: Always mix `rem + vw` in the preferred term (never pure `vw`) so 200% browser zoom still scales text
- **Zero Layout Shift (CLS)**: `aspect-ratio` reserves exact media geometry before images finish decoding

</div>
</div>
</div>

<!--
Mobile-First Responsive Web Design establishes a lean single-column baseline for narrow viewports and layers multi-column complexity via progressive breakpoints. Media Queries Level 4 range syntax (such as width >= 60rem) improves readability and eliminates off-by-one boundary overlaps common with legacy min-width/max-width pairs. Combining clamp(min, rem + vw, max) for fluid typography with aspect-ratio for media slots drastically lowers breakpoint count while honoring WCAG text-resize accessibility and protecting Core Web Vitals Cumulative Layout Shift (CLS).
-->

---

## Component-Driven RWD: Container Queries (<code>@container</code>)

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Why Viewport <code>@media</code> Falls Short

- **Viewport Blindness**: `@media` measures only the entire browser window, blind to whether a card sits in a **wide main column** or a **narrow sidebar**
- **Legacy Technical Debt**: Fragile modifier classes (`.card--compact`, `.card--wide`) tightly couple components to page placement
- **Modern Paradigm**: Components query their **own enclosing container width** for true drop-in reusability

</div>
<div class="card">

### Two-Step <code>@container</code> Setup & Units

```css
/* 1. Establish inline size containment on wrapper */
.card-slot {
  container-type: inline-size;
  container-name: project-card;
}

/* 2. Adapt inner card from local slot width */
@container project-card (width >= 30rem) {
  .project-card { flex-direction: row; }
  .card-title   { font-size: clamp(1.1rem, 4cqi, 1.6rem); }
}
```

- **Key Constraint**: **A container cannot query itself** (avoids circular layout loops); `@container` rules must target its **descendants**

<div class="ui-preview">
<div class="ui-preview-head"><span>🖥️ Same Card Adapts to Slot Width</span><span>Narrow vs Wide</span></div>
<div style="display:grid;grid-template-columns:1fr 1.6fr;gap:8px;font-size:11px;">
  <div style="background:#fff;border:1px solid #cbd5e1;border-radius:5px;padding:4px 6px;text-align:center;"><div style="background:#ccfbf1;height:14px;border-radius:3px;margin-bottom:3px;"></div><strong>Narrow Vertical</strong></div>
  <div style="background:#fff;border:1.5px solid #0d9488;border-radius:5px;padding:4px 6px;display:flex;align-items:center;gap:6px;"><div style="background:#0d9488;width:28px;height:24px;border-radius:3px;flex-shrink:0;"></div><div><strong>Wide Horizontal Auto</strong><br><span style="color:#64748b;">Zero JS class hacks</span></div></div>
</div>
</div>

</div>
</div>
</div>

<!--
Container Queries (Baseline Widely Available since 2023) shift responsive design from viewport-centric pages to self-contained modular components. When an identical card component appears simultaneously inside a wide spotlight banner, a multi-column catalog grid, and a narrow sidebar on a 1440px desktop, viewport media queries cannot differentiate those three slots. Declaring container-type: inline-size on an outer wrapper establishes inline size containment, allowing descendant rules inside @container (and container-relative units such as cqi) to switch layouts and scale typography purely from locally available space.
-->

---

## Interactive Lab: CSS Grid & @container Width Resizer

<div class="web-lab-stage" id="ch03-rwd-lab">
  <div class="web-lab-toolbar">
    <button type="button" class="web-lab-btn" data-rwd-w="340">📱 340px Mobile</button>
    <button type="button" class="web-lab-btn" data-rwd-w="540">📟 540px Sidebar/Tablet</button>
    <button type="button" class="web-lab-btn is-active" data-rwd-w="820">🖥️ 820px Desktop</button>
    <input id="rwd-sl-w" type="range" min="300" max="860" step="10" value="820" style="flex: 1; min-width: 170px; accent-color: #0d9488; cursor: pointer;">
    <span class="web-lab-badge" id="rwd-val-w">820px</span>
  </div>
  <div class="rwd-status-bar">
    <span>Container Width: <strong id="rwd-stat-w">820px</strong></span>
    <span>Active Columns: <strong id="rwd-stat-cols">3 Columns (Grid auto-fit)</strong></span>
    <span>Card Tier: <strong id="rwd-stat-mode">≥ 700px 3-Col Horizontal Badges</strong></span>
    <span class="web-lab-badge" id="rwd-stat-rule">✅ Wide Guardrails: Touch ≥ 44px · 100dvh · Zero horizontal overflow</span>
  </div>
  <div class="rwd-viewport-stage">
    <div class="rwd-frame" id="rwd-frame" data-tier="desktop">
      <div class="rwd-frame-bar">
        <span>container-type: inline-size</span>
        <span id="rwd-frame-readout">820px · repeat(auto-fit, minmax(170px, 1fr))</span>
      </div>
      <div class="rwd-grid" id="rwd-grid">
        <div class="rwd-card">
          <div class="rwd-card-head"><span class="rwd-card-title">🎨 Design Tokens</span></div>
          <div class="rwd-card-desc">Runtime CSS variables &amp; instant theme switching</div>
          <div class="rwd-card-badges"><span class="rwd-pill">CSS3</span><span class="rwd-pill is-blue">@layer</span></div>
        </div>
        <div class="rwd-card">
          <div class="rwd-card-head"><span class="rwd-card-title">📐 Fluid Grid</span></div>
          <div class="rwd-card-desc">Breakpoint-free intrinsic columns with zero blowout</div>
          <div class="rwd-card-badges"><span class="rwd-pill">auto-fit</span><span class="rwd-pill is-blue">minmax()</span></div>
        </div>
        <div class="rwd-card">
          <div class="rwd-card-head"><span class="rwd-card-title">📱 Mobile RWD</span></div>
          <div class="rwd-card-desc">Thumb-friendly ergonomics &amp; dynamic viewport height</div>
          <div class="rwd-card-badges"><span class="rwd-pill">100dvh</span><span class="rwd-pill is-blue">Touch ≥ 44px</span></div>
        </div>
      </div>
    </div>
  </div>
  <div class="web-lab-console" id="rwd-lab-console">.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); } /* -> 3 cols */
@container (min-width: 700px) { .card-badges { border-top: 1px dashed #99f6e4; /* horizontal row */ } }</div>
</div>

<!--
This simulator pairs an intrinsic CSS Grid track formula (repeat(auto-fit, minmax(170px, 1fr))) with component-level Container Queries (@container) inside a live resizable frame. Dragging the width slider or selecting the 340px Mobile, 540px Sidebar/Tablet, or 820px Desktop presets recalculates grid column tracks dynamically without relying on global viewport @media rules, while simultaneously adapting internal card layout tiers across narrow (< 480px stacked), medium (480 to 699px compact 2-column), and wide (700px and above horizontal badge row) container thresholds. The status bar reinforces essential mobile engineering invariants including 44px minimum touch targets, dynamic 100dvh height, and zero horizontal overflow.
-->

---

## Mobile-First UI Patterns: <code>100dvh</code>, Touch Targets & Adaptation

<div class="card-deck">
<div class="two-columns-64">
<div class="card">

### Desktop ➔ Mobile Component Adaptation Matrix

| UI Component | Desktop Layout | 📱 Mobile Responsive Adaptation |
| :--- | :--- | :--- |
| **Navbar** | Horizontal link row | Hamburger drawer or thumb-zone **bottom nav** |
| **Breadcrumb** | Full hierarchy trail | Horizontal scroll or compact "`‹ Back`" link |
| **Accordion** | Multi-column sections | **Collapse long details**; summary `≥ 44px` |
| **Modal Dialog** | Centered overlay | Full-width sheet or **Bottom Sheet** |
| **Data Table** | Multi-column grid | Scoped `overflow-x: auto` or stacked cards |

</div>
<div class="card">

### 📱 Four Non-Negotiable Mobile CSS Rules

```css
.app-shell {
  min-height: 100dvh; /* replaces 100vh */
}
.touch-btn {
  min-width: 44px; min-height: 44px;
}
.bottom-nav {
  padding-bottom:
    env(safe-area-inset-bottom);
}
input, select { font-size: 1rem; } /* ≥ 16px */
```

- **Ergonomics**: Tap targets `≥ 44px × 44px`, inputs `≥ 16px` (blocks iOS auto-zoom), and never hide core actions behind `:hover`

</div>
</div>
</div>

<!--
Effective mobile responsive design goes beyond shrinking desktop columns; it addresses touch ergonomics, dynamic browser chrome, and information density on 375px viewports. Because mobile browser address bars and toolbars expand and collapse during scrolling, legacy 100vh frequently clips bottom call-to-action bars, making dynamic viewport units (100dvh) and safe-area insets (env(safe-area-inset-bottom)) essential. Interactive controls such as accordion headers, back-navigation breadcrumbs, and form buttons should maintain at least a 44px by 44px hit target, while form inputs should keep font sizes at 16px or higher to avoid unexpected iOS zoom behavior. Standard UI patterns preserve HTML semantics while adapting spatial presentation for thumb-friendly single-hand navigation.
-->

---

## Transitions, 2D Transforms & <code>@keyframes</code> Performance

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Rendering Pipeline & GPU Compositor

<div class="flow-strip" style="margin: 4px 0 10px 0;">
  <div class="flow-node" style="padding: 8px;"><strong>Layout</strong>Geometry</div>
  <div class="flow-arrow">➔</div>
  <div class="flow-node" style="padding: 8px;"><strong>Paint</strong>Pixels</div>
  <div class="flow-arrow">➔</div>
  <div class="flow-node" style="padding: 8px;"><strong>Composite</strong>GPU Layer</div>
</div>

- **Expensive (Triggers Layout/Paint)**: Animating `width`, `height`, `top`, `left`, or `margin` stalls the main thread and drops frames
- **60fps Compositor Rule**: Animate **`transform`** (`translate`, `scale`, `rotate`) and **`opacity`** directly on the GPU compositor thread
- **Avoid `transition: all`**: Name exact properties so layout changes never animate unintentionally

</div>
<div class="card">

### <code>transition</code> & <code>@keyframes</code> Patterns

```css
.card {
  transition: transform 200ms cubic-bezier(0.2, 0.8, 0.2, 1),
              opacity 200ms ease;
}
.card:hover { transform: translateY(-4px); }

@keyframes pulse-dot {
  0%, 100% { transform: scale(1); opacity: 1; }
  50%      { transform: scale(1.18); opacity: 0.65; }
}
.live-dot {
  animation: pulse-dot 1.8s ease-in-out infinite;
}
```

</div>
</div>
</div>

<!--
Within the browser Critical Rendering Path, each 60Hz frame allows roughly 16.6ms to execute style calculation, Layout (reflow), Paint, and Composite. Continuously animating geometric properties such as width, top, or margin forces repeated main-thread layout and pixel repaint cycles, producing noticeable jank on mobile hardware. Animating transform and opacity promotes work to the GPU compositor thread, bypassing Layout and Paint altogether. Explicitly listing transitioned properties instead of using transition: all further safeguards frame budgets and prevents unintended delays when theme tokens change.
-->

---

## Dark Mode & Vestibular / Keyboard Accessibility

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Native Dark Mode & System Chrome Sync

```css
:root {
  color-scheme: light dark;
  --color-bg: #f8fafc;
  --color-surface: #ffffff;
  --color-text: #0f172a;
}

@media (prefers-color-scheme: dark) {
  :root {
    --color-bg: #0b1318;
    --color-surface: #132028;
    --color-text: #f1f5f9;
  }
}
```

- Declaring **`color-scheme: light dark`** automatically themes native scrollbars, date pickers, and checkboxes

<div class="ui-preview">
<div class="ui-preview-head"><span>🖥️ Light vs Dark Rendered Output</span><span>Token Swap</span></div>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:11px;">
  <div style="background:#ffffff;color:#0f172a;border:1px solid #cbd5e1;border-radius:5px;padding:5px 8px;"><strong>☀️ Light Mode</strong><br><span style="color:#475569;">White surface / Slate text</span></div>
  <div style="background:#132028;color:#f1f5f9;border:1px solid #0d9488;border-radius:5px;padding:5px 8px;"><strong>🌙 Dark Mode</strong><br><span style="color:#94a3b8;">Deep teal / Crisp contrast</span></div>
</div>
</div>

</div>
<div class="card">

### Reduced Motion & Keyboard Focus Rings

```css
/* Opt into spatial motion only when user permits it */
@media (prefers-reduced-motion: no-preference) {
  .card {
    transition: transform 200ms ease, opacity 200ms ease;
  }
  .card:hover { transform: translateY(-4px); }
}

/* High-contrast keyboard focus without mouse clutter */
:is(a, button, input, summary):focus-visible {
  outline: 3px solid var(--color-accent);
  outline-offset: 2px;
}
```

- **Do Not Nuke Feedback**: Prefer `no-preference` opt-in for spatial motion while keeping non-motion color feedback intact; **avoid** global `0.01ms` hacks

</div>
</div>
</div>

<!--
Accessibility is an architectural invariant of production CSS rather than an optional afterthought. Pairing color-scheme: light dark with prefers-color-scheme semantic tokens synchronizes both custom components and native browser UI controls across light and dark environments. For users sensitive to vestibular motion triggers, defaulting to calm static geometry and opting into spatial transforms exclusively inside @media (prefers-reduced-motion: no-preference) prevents discomfort while preserving clear color feedback on hover and focus. Finally, :focus-visible guarantees WCAG-compliant keyboard navigation outlines without visually cluttering pointer clicks.
-->

---
<!-- header: '3.8 CSS Frameworks, Lab & Summary' -->

## 3.8 From Native CSS to Frameworks: The Four Paradigms

<div class="card-deck">

> 🧭 Frameworks like **Bootstrap** once bridged missing layout engines; with modern CSS3 native in browsers, understanding **architectural trade-offs** matters far more than memorizing class names.

| Paradigm | Representative Tools | Core Philosophy | Strengths &amp; Trade-offs |
| :--- | :--- | :--- | :--- |
| **1. Native Modern CSS** | CSS3 + Design Tokens | Zero dependencies via `@layer`, Grid &amp; variables | Minimal overhead, total control; teams author own components |
| **2. Component Kits** | **Bootstrap**, Bulma, MUI | Pre-styled buttons, navbars &amp; 12-column grids | Rapid MVP &amp; admin panels; look-alike UI, harder deep overrides |
| **3. Utility-First** | **Tailwind CSS** | Composable atomic utilities + build-time purging | **Industry &amp; AI-workflow standard**; verbose HTML without components |
| **4. Headless UI** | Radix, Reka, shadcn/ui | Accessible behavior/ARIA only; styling is 100% yours | Strong a11y + custom branding; requires design system ownership |

</div>

<!--
During the 2012 to 2018 era, component CSS frameworks such as Bootstrap were essential because browsers lacked mature Flexbox, CSS Grid, Custom Properties, and native dialog overlays, while cross-browser inconsistencies required defensive abstractions. In modern Baseline web development, native CSS solves those layout fundamentals directly. Consequently, computer science students gain far more durable value by comparing the four styling paradigms along abstraction level, bundle footprint, customization cost, and accessibility boundaries rather than memorizing framework-specific class catalogs.
-->

---

## Practice Comparison: Bootstrap vs. Tailwind CSS Selection

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 🅱️ Bootstrap (Pre-Styled Component Classes)

```html
<div class="card shadow-sm">
  <div class="card-body">
    <h3 class="card-title h5">Course Notice</h3>
    <p class="card-text text-muted">Lab 03 is live now</p>
    <a class="btn btn-primary" href="#lab">Open Lab</a>
  </div>
</div>
```

- **Strength**: Drop-in CDN link, zero build tooling needed
- **Trade-off**: Heavy custom branding fights preset specificity; default bundles ship unused CSS rules

</div>
<div class="card">

### 🌊 Tailwind CSS (Atomic Utility-First)

```html
<article class="rounded-xl border p-5 shadow-sm">
  <h3 class="text-lg font-bold text-teal-900">Course Notice</h3>
  <p class="mt-1 text-slate-600">Lab 03 is live now</p>
  <a class="mt-3 inline-block rounded-lg bg-teal-600
    px-4 py-2 text-white" href="#lab">Open Lab</a>
</article>
```

- **Strength**: Zero naming fatigue, build-time purging keeps CSS tiny, pairs cleanly with **Ch05 Vue/React components**
- **Trade-off**: Repeated class lists in raw static HTML unless encapsulated in reusable components

</div>
</div>

<div class="ui-preview" style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:2px;padding:7px 14px;">
  <div><strong>🖥️ Unified Rendered Result of Both Snippets Above:</strong><span style="font-size:14px;font-weight:700;color:#134e4a;margin-left:6px;">Course Notice</span> — <span style="color:#64748b;">Lab 03 is now live</span></div>
  <span style="background:#0d9488;color:#fff;padding:4px 12px;border-radius:6px;font-weight:700;font-size:12.5px;white-space:nowrap;">Open Lab</span>
</div>

<div class="callout">
<strong>CS Selection Heuristic:</strong> (1) Master native Grid, Flexbox, and tokens first so you can debug any framework; (2) pick <strong>Bootstrap / UI Kits</strong> for fast prototypes or internal dashboards; (3) adopt <strong>Tailwind CSS + Headless UI</strong> for custom component-driven apps.
</div>
</div>

<!--
Comparing an identical card component highlights the architectural boundary between pre-styled kits and utility-first systems. Bootstrap encapsulates layout, typography, and button appearance behind coarse component classes such as .card and .btn-primary, accelerating static prototypes without requiring a bundler, though diverging from its visual defaults frequently triggers specificity overrides. Tailwind CSS maps design tokens directly to single-purpose utility classes and statically scans source files at build time to emit only referenced rules, preventing dead-CSS accumulation and global selector collisions. Its verbosity in repeated HTML fragments is resolved once UI pieces are encapsulated into components in Chapter 05.
-->

---
<!-- header: 'Concept Check Questions (CCQ)' -->

## Concept Check Question (CCQ 6)

<div class="ccq-columns">
<div class="ccq-text">

A team builds one reusable <code>.project-card</code> component that must display horizontally inside a wide main column and vertically inside a narrow sidebar on the same <code>1440px</code> desktop screen. Which CSS architecture is correct?

- **A.** Use <code>@media (width &gt;= 64rem)</code> on the desktop viewport so both the main column and sidebar cards automatically select the right layout.
- **B.** Declare <code>container-type: inline-size</code> directly on <code>.project-card</code> and switch <code>.project-card</code> direction inside an <code>@container</code> block.
- **C.** Set <code>container-type: inline-size</code> on an outer wrapper and apply <code>@container (width &gt;= 30rem)</code> to switch the inner card horizontally.
- **D.** Disable <code>border-box</code> sizing and tie the card <code>flex-direction</code> to dynamic <code>dvh</code> units so each column automatically flips orientation.

</div>
<div class="ccq-logo">
  <div class="ccq-badge-card">
    <div class="ccq-badge-icon">🧩</div>
    <strong>CCQ 3-6</strong><br>
    Container Queries<br>
    Think for 60 seconds
  </div>
</div>
</div>

<!--
This question tests the core motivation and containment constraint of CSS Container Queries. Option A fails because both slots occupy the exact same 1440px viewport, making @media unable to distinguish their available widths. Option B commits the classic self-query error: an element cannot query its own container dimensions without risking circular layout dependency. Option D conflates box-sizing and viewport height with layout orientation. Option C is correct: establishing inline-size containment on a wrapper lets descendant card rules adapt cleanly to each slot width independently of the viewport.
-->

---
<!-- header: 'Discussion & Refactor Challenge' -->

## Pair Discussion: Legacy CSS Architecture Refactor Challenge

<div class="discussion-columns">
<div class="discussion-text">

<strong>Scenario:</strong> A legacy department site styles its shell and card grid with the CSS below, causing mobile overflow, clipped bottom bars, hard-to-extend colors, and frequent <code>!important</code> hacks:

```css
.app-shell { height: 100vh; overflow: hidden; }
#content div.cards .card-box {
  float: left; width: 33.33%; padding: 20px;
  border: 1px solid #ccc; background: #ffffff !important;
  transition: all 0.4s;
}
```

<strong>Discuss with your partner (5 minutes) and propose 4 modern CSS3 refactors:</strong>

1. How do you eliminate `float` breakage, `33.33% + padding` overflow, and `100vh` / `overflow: hidden` traps?
2. How do you flatten `(1,2,1)` specificity and introduce `@layer` + 4-tier Design Tokens?
3. How do you replace `transition: all` for 60fps GPU performance and `prefers-reduced-motion`?

</div>
<div class="discussion-logo">
  <div class="ccq-badge-card">
    <div class="ccq-badge-icon">💬</div>
    <strong>Pair Refactor</strong><br>
    5-minute peer audit<br>
    Modernize legacy CSS
  </div>
</div>
</div>

<!--
This collaborative exercise synthesizes anti-pattern recognition across the entire chapter. Students should identify four structural defects: (1) Under default content-box, 33.33% width plus 20px padding and 1px border exceeds 100% and forces the third card onto a new line; refactor using border-box and CSS Grid repeat(auto-fit, minmax(min(260px, 100%), 1fr)) with gap. (2) height: 100vh and overflow: hidden on .app-shell clip mobile bottom chrome and break nested position: sticky; replace with min-height: 100dvh and overflow-x: clip. (3) #content div.cards .card-box carries (1,2,1) specificity compounded by !important; flatten to .project-card inside @layer components and replace hardcoded hex colors with semantic tokens. (4) Replace transition: all with GPU-composited transform and opacity guarded by prefers-reduced-motion: no-preference.
-->

---
<!-- header: 'Lab 03 Hands-On Preview' -->

## Lab 03 Preview: Zero-JS CSS3 Showcase & Antigravity RWD Audit

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Project: FCU IECS Showcase

- **Zero JavaScript**: Complete interactive UI built purely with HTML5 + Modern CSS3
- **6 Cascade Layers**: `reset, tokens, base, layout, components, utilities`
- **Pure-CSS State**: Category filtering, featured toggle, and 3-state theme switcher via `:has(:checked)`
- **True Component Reuse**: Identical `.project-card` adapts horizontally in Spotlight and vertically in Grid/Sidebar

</div>
<div class="card">

### Lab Manual & Antigravity AI Workflow

- 📘 **Lab 03 Manual**:<br>[Open Step-by-Step Lab 03 Guide](../../lab.html?file=LabDemo/u03_css/lab03_modern_css.md)
- 🚀 **Live Demo**:<br>[Launch Zero-JS Modern CSS3 Showcase](../../LabDemo/u03_css/demo/index.html)
- 🤖 **Antigravity Guardrails & Skill**:
  - Author `.agents/rules/mobile-rwd.md` enforcing `100dvh`, `44px` tap targets &amp; zero `!important`
  - Run the `rwd-audit` Skill to inspect both Desktop (`1280px`) &amp; Mobile (`375px`) viewports

</div>
</div>
</div>

<!--
Lab 03 guides students through constructing a production-style, zero-JavaScript showcase interface using modern CSS3 primitives. Beyond authoring clean layers, tokens, Grid/Flexbox compositions, and container queries, students practice contemporary browser DevTools workflows (Grid/Flexbox overlays, Cascade Layer inspection, prefers-color-scheme and prefers-reduced-motion emulation) and codify mobile engineering standards into an Antigravity rule file (.agents/rules/mobile-rwd.md) paired with the rwd-audit custom Skill to verify dual-viewport quality automatically.
-->

---
<!-- header: 'Reference Answers & Summary' -->

## CCQ Reference Answers (1/2: CCQ 1 – CCQ 3)

<div class="card-deck">
<div class="card">

### First Half Concept Check Solutions

- **CCQ 1 Answer: B (`section > p:nth-of-type(2)` ➔ `#p3`; `h2 + p` ➔ `#p1`)**
  - `#p2` is wrapped inside `<div class="box">`, so it is not a direct child of `<section>`; `#p3` is the 2nd direct `<p>` child, and `+` matches only the immediately adjacent sibling `#p1`.
- **CCQ 2 Answer: B (renders `teal`)**
  - Without `!important`, `@layer` order runs before specificity; because `components` follows `base`, zero-weight `:where(.btn)` outranks `(1,1,0)` `#submit.btn`.
- **CCQ 3 Answer: B (compounds to `25px`; use `100dvh` on mobile)**
  - Nested `em` values multiply (`16px × 1.25 × 1.25 = 25px`, preferring `rem`); `100dvh` dynamically tracks mobile browser address bars so bottom bars stay unclipped.

</div>
</div>

<!--
This slide consolidates reference solutions for the first three Concept Check Questions: CCQ 1 reinforces exact DOM tree matching for combinators and structural pseudo-classes; CCQ 2 confirms layer-before-specificity precedence under Cascade Level 5; and CCQ 3 highlights em compounding traps alongside dynamic 100dvh viewport sizing.
-->

---

## CCQ Reference Answers (2/2: CCQ 4 – CCQ 6) & Chapter Takeaways

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Second Half Concept Check Solutions

- **CCQ 4 Answer: B (`align-items: center` + `min-width: 0`)**
  - Under `flex-direction: column`, the cross axis becomes horizontal; adding `min-width: 0` unlocks shrinking to prevent unbroken-URL blowout.
- **CCQ 5 Answer: A (`auto-fit` + `subgrid`)**
  - `auto-fit` collapses empty tracks so 2 cards fill full width; `grid-template-rows: subgrid` shares parent row lines across sibling cards.
- **CCQ 6 Answer: C (outer wrapper + `@container`)**
  - A container cannot query itself; declare `container-type: inline-size` on an outer slot wrapper so inner cards adapt cleanly.

</div>
<div class="card">

### Ch03 Modern CSS3 Engineering Checklist

- Master all 7 selector categories, `@layer`, and `:where()`—retire `!important`
- Standardize `border-box`, logical properties, `rem`/`dvh`, `oklch()`, and Design Tokens
- Avoid `overflow: hidden` breaking `sticky` and unintended stacking contexts
- **Grid for 2D macro structure (with `subgrid`), Flexbox for 1D internals**, spaced with `gap`
- Pair Mobile-First, `clamp()`, `@container`, GPU-composited motion, and inclusive a11y

</div>
</div>
</div>

<!--
To conclude Chapter 03, five architectural pillars define production-grade CSS engineering: full selector fluency paired with explicit cascade layering over specificity escalation, modern units and perceptual color tokens over hardcoded pixels and hex codes, geometric control over box sizing, overflow, and stacking contexts, intentional division of labor between two-dimensional CSS Grid (plus subgrid) and one-dimensional Flexbox, and container-aware responsive design backed by hardware-composited motion, dark mode, focus visibility, and reduced-motion safeguards. Chapter 04 transitions into modern JavaScript to layer behavioral state, DOM events, and asynchronous data onto this styling foundation.
-->

<style>
#ch03-selector-lab .web-lab-btn {
  padding: 4px 10px;
  font-size: 12.5px;
  font-family: 'Fira Code', monospace;
}
#ch03-selector-lab .sel-dom-tree {
  background: #f8fafc;
  border: 1.5px dashed #94a3b8;
  border-radius: 8px;
  padding: 8px 10px;
  display: flex;
  flex-direction: column;
  gap: 5px;
  font-size: 12.5px;
  line-height: 1.35;
}
#ch03-selector-lab .sel-node {
  background: #ffffff;
  border: 1.5px solid #cbd5e1;
  border-radius: 6px;
  padding: 4px 8px;
  color: #334155;
  transition: all 0.16s ease;
}
#ch03-selector-lab .sel-children {
  margin-top: 5px;
  padding-left: 12px;
  border-left: 2px solid #cbd5e1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
#ch03-selector-lab .sel-inline-node {
  display: inline-block;
  background: #f1f5f9;
  border: 1.5px solid #cbd5e1;
  border-radius: 5px;
  padding: 1px 7px;
  margin-left: 4px;
  font-family: 'Fira Code', monospace;
  font-size: 11.5px;
  font-weight: 600;
  color: #334155;
  transition: all 0.16s ease;
}
#ch03-selector-lab .sel-ul-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px;
}
#ch03-selector-lab .sel-chk-label {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  font-size: 12px;
  font-weight: 600;
  color: #1e293b;
}
#ch03-selector-lab .sel-chk-label input {
  accent-color: #0d9488;
  cursor: pointer;
}
#ch03-selector-lab .is-matched {
  background: #ccfbf1 !important;
  border-color: #0d9488 !important;
  color: #134e4a !important;
  box-shadow: 0 0 0 2px rgba(13, 148, 136, 0.28);
  font-weight: 700;
}
#ch03-selector-lab .sel-meta-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
}
#ch03-selector-lab .sel-spec-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}
#ch03-selector-lab .sel-spec-box {
  background: #f0fdfa;
  border: 1.5px solid #99f6e4;
  border-radius: 8px;
  padding: 6px 8px;
  text-align: center;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
#ch03-selector-lab .sel-spec-box small {
  font-size: 11px;
  font-weight: 700;
  color: #0f766e;
}
#ch03-selector-lab .sel-spec-box strong {
  font-family: 'Fira Code', monospace;
  font-size: 22px;
  line-height: 1.1;
  color: #134e4a;
}
#ch03-box-lab .box-stage-wrap {
  background: #f8fafc;
  border: 1.5px dashed #94a3b8;
  border-radius: 8px;
  padding: 10px 12px;
  min-height: 205px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  overflow: hidden;
  box-sizing: border-box;
}
#ch03-box-lab .box-ref-ruler {
  width: 300px;
  border-bottom: 2px solid #94a3b8;
  display: flex;
  justify-content: space-between;
  font-size: 11px;
  font-family: 'Fira Code', monospace;
  font-weight: 700;
  color: #64748b;
  padding-bottom: 2px;
}
#ch03-box-lab .box-model-demo {
  transition: padding 0.12s ease;
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  max-width: 100%;
  box-sizing: border-box;
}
#ch03-box-lab .box-model-border {
  box-sizing: border-box;
  margin-top: 4px;
  padding: 0;
  transition: width 0.12s ease, border-width 0.12s ease;
  display: flex;
  flex-direction: column;
  align-items: stretch;
}
#ch03-box-lab .box-model-padding {
  box-sizing: border-box;
  margin-top: 0;
  width: 100%;
  transition: padding 0.12s ease;
  display: flex;
  flex-direction: column;
  align-items: stretch;
}
#ch03-box-lab .box-model-content {
  box-sizing: border-box;
  margin-top: 4px;
  padding: 8px 6px;
  font-size: 12.5px;
  line-height: 1.3;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
#ch03-box-lab .box-layer-tag {
  font-size: 11px;
  font-weight: 700;
  line-height: 1.2;
}
#ch03-flex-lab .flex-ctrl-panel {
  padding: 10px 14px;
  gap: 7px;
}
#ch03-flex-lab .flex-ctrl-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 7px;
}
#ch03-flex-lab .flex-ctrl-label {
  min-width: 132px;
  font-family: 'Fira Code', monospace;
  font-size: 13px;
  font-weight: 700;
  color: #134e4a;
}
#ch03-flex-lab .web-lab-btn {
  padding: 4px 11px;
  font-size: 13px;
  font-family: 'Fira Code', monospace;
}
#ch03-flex-lab .flex-axis-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 4px;
}
#ch03-flex-lab .flex-canvas {
  display: flex;
  flex-direction: row;
  justify-content: flex-start;
  align-items: stretch;
  gap: 10px;
  height: 230px;
  padding: 12px;
  background: #f8fafc;
  border: 2px dashed #0d9488;
  border-radius: 10px;
  box-sizing: border-box;
  overflow: hidden;
  transition: all 0.18s ease;
}
#ch03-flex-lab .flex-item {
  border-radius: 8px;
  color: #ffffff;
  font-weight: 700;
  font-size: 14px;
  padding: 8px 14px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  box-shadow: 0 3px 8px rgba(15, 23, 42, 0.14);
  box-sizing: border-box;
  transition: all 0.18s ease;
}
#ch03-flex-lab .flex-item small {
  font-size: 11px;
  font-weight: 600;
  opacity: 0.9;
}
#ch03-flex-lab .flex-item-1 { background: #0d9488; min-width: 86px; min-height: 50px; }
#ch03-flex-lab .flex-item-2 { background: #0284c7; min-width: 100px; min-height: 82px; }
#ch03-flex-lab .flex-item-3 { background: #0f766e; min-width: 90px; min-height: 62px; }
#ch03-flex-lab .flex-item-4 { background: #0369a1; min-width: 106px; min-height: 102px; }
#ch03-flex-lab .flex-canvas.is-col .flex-item {
  flex-direction: row;
  gap: 8px;
  padding: 4px 12px;
  min-height: 36px;
}
#ch03-flex-lab .flex-canvas.is-col .flex-item-1 { min-width: 110px; }
#ch03-flex-lab .flex-canvas.is-col .flex-item-2 { min-width: 175px; }
#ch03-flex-lab .flex-canvas.is-col .flex-item-3 { min-width: 135px; }
#ch03-flex-lab .flex-canvas.is-col .flex-item-4 { min-width: 215px; }
#ch03-rwd-lab .rwd-status-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  background: #ffffff;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  padding: 7px 12px;
  font-size: 13px;
  color: #334155;
}
#ch03-rwd-lab .rwd-viewport-stage {
  background: #f8fafc;
  border: 1.5px dashed #94a3b8;
  border-radius: 10px;
  padding: 10px 12px;
  display: flex;
  flex-direction: column;
  align-items: center;
  box-sizing: border-box;
}
#ch03-rwd-lab .rwd-frame {
  width: 820px;
  max-width: 100%;
  background: #ffffff;
  border: 2px solid #0d9488;
  border-radius: 10px;
  padding: 10px 12px;
  box-shadow: 0 5px 16px rgba(15, 23, 42, 0.08);
  box-sizing: border-box;
  transition: width 0.1s ease;
}
#ch03-rwd-lab .rwd-frame-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-family: 'Fira Code', monospace;
  font-size: 11.5px;
  font-weight: 700;
  color: #0f766e;
  border-bottom: 1px solid #e2e8f0;
  padding-bottom: 5px;
  margin-bottom: 8px;
}
#ch03-rwd-lab .rwd-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
  gap: 8px;
  width: 100%;
  box-sizing: border-box;
}
#ch03-rwd-lab .rwd-card {
  background: #f0fdfa;
  border: 1.5px solid #99f6e4;
  border-left: 4px solid #0d9488;
  border-radius: 8px;
  padding: 8px 10px;
  display: flex;
  flex-direction: column;
  gap: 5px;
  box-sizing: border-box;
  transition: all 0.15s ease;
}
#ch03-rwd-lab .rwd-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}
#ch03-rwd-lab .rwd-card-title {
  font-size: 13.5px;
  font-weight: 700;
  color: #134e4a;
}
#ch03-rwd-lab .rwd-card-desc {
  font-size: 12px;
  color: #475569;
  line-height: 1.3;
}
#ch03-rwd-lab .rwd-card-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  align-items: center;
}
#ch03-rwd-lab .rwd-pill {
  font-family: 'Fira Code', monospace;
  font-size: 11px;
  font-weight: 700;
  padding: 2px 7px;
  border-radius: 999px;
  background: #ccfbf1;
  color: #0f766e;
}
#ch03-rwd-lab .rwd-pill.is-blue {
  background: #e0f2fe;
  color: #0369a1;
}
#ch03-rwd-lab .rwd-frame[data-tier="mobile"] .rwd-card {
  background: #fffbeb;
  border-color: #fde68a;
  border-left-color: #d97706;
  padding: 6px 10px;
  gap: 3px;
}
#ch03-rwd-lab .rwd-frame[data-tier="mobile"] .rwd-card-badges {
  justify-content: space-between;
}
#ch03-rwd-lab .rwd-frame[data-tier="tablet"] .rwd-card {
  background: #eff6ff;
  border-color: #bfdbfe;
  border-left-color: #0284c7;
}
#ch03-rwd-lab .rwd-frame[data-tier="desktop"] .rwd-card-badges {
  border-top: 1px dashed #99f6e4;
  padding-top: 5px;
}
</style>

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

    initCh03Labs(isEn);
  }

  function stopMarpEvents(el) {
    ['click', 'mousedown', 'pointerdown', 'touchstart', 'keydown'].forEach(function(evt) {
      el.addEventListener(evt, function(e) { e.stopPropagation(); });
    });
  }

  function initCh03Labs(isEn) {
    /* Lab 0: CSS Selector Matcher & Specificity Inspector */
    var selLab = document.getElementById('ch03-selector-lab');
    if (selLab && selLab.dataset.labBound !== 'true') {
      selLab.dataset.labBound = 'true';
      var selIdx = 0;
      var selBtns = selLab.querySelectorAll('[data-sel-idx]');
      var selChk = document.getElementById('sel-live-chk');
      var selNodes = selLab.querySelectorAll('[data-node]');
      var catBadge = document.getElementById('sel-cat-badge');
      var cntBadge = document.getElementById('sel-count-badge');
      var specA = document.getElementById('sel-spec-a');
      var specB = document.getElementById('sel-spec-b');
      var specC = document.getElementById('sel-spec-c');
      var selConsole = document.getElementById('sel-lab-console');
      var selExplain = document.getElementById('sel-lab-explain');

      var selPresets = [
        {
          sel: 'article > p',
          spec: [0, 0, 2],
          nodes: function() { return ['p1']; },
          catTw: '第 2 類：組合選擇器 (Direct Child)',
          catEn: 'Cat 2: Combinator (Direct Child)',
          logTw: 'Matched: <p> 直接子段 #1（排除 <div.note> 內的孫段 #2）',
          logEn: 'Matched: direct child <p> #1 (excludes nested <p> #2 inside div.note)',
          expTw: '直接子代組合子 > 僅比對 <article> 下一層的直接 <p>，組合子本身權重為 0，故特異度為 (0, 0, 2)。',
          expEn: 'The direct child combinator > matches only immediate <p> children of <article>; combinators add 0 specificity, giving (0, 0, 2).'
        },
        {
          sel: 'h3 + p',
          spec: [0, 0, 2],
          nodes: function() { return ['p1']; },
          catTw: '第 2 類：組合選擇器 (Next-Sibling)',
          catEn: 'Cat 2: Combinator (Next-Sibling)',
          logTw: 'Matched: 緊接於 <h3> 後方的同層兄弟 <p> #1',
          logEn: 'Matched: immediate sibling <p> #1 right after <h3>',
          expTw: '相鄰兄弟運算子 + 只命中緊跟在 <h3> 之後的單一同層節點，常用於縮減標題後首段間距。',
          expEn: 'The next-sibling combinator + matches only the single sibling immediately following <h3>, ideal for tight lead-paragraph spacing.'
        },
        {
          sel: 'a[href$=".pdf"]',
          spec: [0, 1, 1],
          nodes: function() { return ['a-pdf']; },
          catTw: '第 3 類：屬性選擇器 (Suffix $=)',
          catEn: 'Cat 3: Attribute Selector (Suffix $=)',
          logTw: 'Matched: <a href="ch03.pdf">（排除 https://fcu.edu.tw）',
          logEn: 'Matched: <a href="ch03.pdf"> (skips https://fcu.edu.tw)',
          expTw: '字尾比對 $= 鎖定以 .pdf 結尾的連結；屬性選擇器計入 B 欄，加上元素 a 計入 C 欄，總計 (0, 1, 1)。',
          expEn: 'Suffix matcher $= targets href values ending in .pdf; attributes score in column B and element a in column C, totaling (0, 1, 1).'
        },
        {
          sel: 'li:nth-child(even)',
          spec: [0, 1, 1],
          nodes: function() { return ['li2', 'li4']; },
          catTw: '第 5 類：結構偽類 (:nth-child)',
          catEn: 'Cat 5: Structural Pseudo-Class',
          logTw: 'Matched: li#2 與 li#4（偶數序號 2n，自 1 起算）',
          logEn: 'Matched: li#2 and li#4 (1-based even positions 2n)',
          expTw: '結構偽類 :nth-child(even) 等同 2n，於索引 1 起算下命中第 2 與第 4 項，常搭配斑馬條紋。',
          expEn: ':nth-child(even) equals 2n on 1-based child indices, matching items #2 and #4 for zebra striping or grid rhythms.'
        },
        {
          sel: 'li:not(:last-child)',
          spec: [0, 1, 1],
          nodes: function() { return ['li1', 'li2', 'li3']; },
          catTw: '第 7 類：否定功能偽類 (:not)',
          catEn: 'Cat 7: Functional Negation (:not)',
          logTw: 'Matched: li#1, li#2, li#3（自動排除最後一項 li#4）',
          logEn: 'Matched: li#1, li#2, li#3 (excludes final li#4)',
          expTw: ':not() 本身不加分，採內部 :last-child 的 (0,1,0) 加上 li 得 (0,1,1)；免去先加底線再覆寫清掉末項的冗餘寫法。',
          expEn: ':not() adopts the specificity of its argument :last-child (0,1,0) plus li -> (0,1,1), avoiding extra override rules on the last item.'
        },
        {
          sel: 'label:has(:checked)',
          spec: [0, 1, 1],
          nodes: function(chk) { return chk ? ['label-wrap'] : []; },
          catTw: '第 7 類：父層關係選擇器 (:has)',
          catEn: 'Cat 7: Relational Parent Selector (:has)',
          logTw: 'Matched: 依核取方塊狀態即時切換 <label>（試著取消勾選！）',
          logEn: 'Matched: live-tracks <label> state (toggle the checkbox!)',
          expTw: ':has(:checked) 讓父層 <label> 依內部勾選框狀態變色，實現零 JS 互動；點擊左側勾選框即可看到即時重算。',
          expEn: ':has(:checked) styles the parent <label> from its descendant input state without JavaScript—toggle the checkbox to see it react live.'
        },
        {
          sel: ':where(.card) p',
          spec: [0, 0, 1],
          nodes: function() { return ['p1', 'p2']; },
          catTw: '第 7 類：零權重群組 (:where)',
          catEn: 'Cat 7: Zero-Specificity (:where)',
          logTw: 'Matched: .card 內所有後代 <p> #1 與 #2，但 .card 權重歸零！',
          logEn: 'Matched: all descendant <p> #1 & #2 in .card with zero class weight!',
          expTw: ':where(.card) 強制將類別權重壓為 (0,0,0)，只剩元素 p 貢獻 (0,0,1)，是最安全的元件預設樣式寫法。',
          expEn: ':where(.card) zeros out the class weight to (0,0,0), leaving only element p at (0,0,1) for effortlessly overridable base styles.'
        },
        {
          sel: '#nav .link:hover',
          spec: [1, 2, 0],
          nodes: function() { return ['nav-link']; },
          catTw: '第 1+4 類：ID + Class + 互動偽類',
          catEn: 'Cat 1+4: ID + Class + User-Action',
          logTw: 'Matched: <nav#nav> 內的 <a.link>（滑鼠懸停狀態）',
          logEn: 'Matched: <a.link> inside <nav#nav> (on pointer hover)',
          expTw: 'ID (#nav) 計 A=1，類別 (.link) 與偽類 (:hover) 計 B=2，高達 (1,2,0)；實務上應移除 #nav 保持低權重。',
          expEn: 'ID (#nav) scores A=1 while .link and :hover score B=2, yielding (1,2,0). In production, drop #nav to keep overrides simple.'
        }
      ];

      function renderSelLab() {
        var p = selPresets[selIdx];
        var isChecked = selChk ? selChk.checked : true;
        var matched = p.nodes(isChecked);
        selNodes.forEach(function(n) {
          n.classList.toggle('is-matched', matched.indexOf(n.dataset.node) !== -1);
        });
        specA.textContent = String(p.spec[0]);
        specB.textContent = String(p.spec[1]);
        specC.textContent = String(p.spec[2]);
        catBadge.textContent = isEn ? p.catEn : p.catTw;
        cntBadge.textContent = isEn
          ? ('Matched ' + matched.length + (matched.length === 1 ? ' node' : ' nodes'))
          : ('命中 ' + matched.length + ' 個節點');
        var tuple = '(' + p.spec[0] + ', ' + p.spec[1] + ', ' + p.spec[2] + ')';
        selConsole.textContent =
          p.sel + ' { /* Specificity: ' + tuple + ' */ }\n' +
          (isEn ? p.logEn : p.logTw);
        selExplain.textContent = isEn ? p.expEn : p.expTw;
      }

      selBtns.forEach(function(btn) {
        stopMarpEvents(btn);
        btn.addEventListener('click', function() {
          selIdx = parseInt(btn.dataset.selIdx, 10) || 0;
          selBtns.forEach(function(b) { b.classList.toggle('is-active', b === btn); });
          renderSelLab();
        });
      });
      if (selChk) {
        stopMarpEvents(selChk);
        if (selChk.parentElement) stopMarpEvents(selChk.parentElement);
        selChk.addEventListener('change', renderSelLab);
      }
      renderSelLab();
    }

    /* Lab A: Live Box Model Calculator */
    var boxLab = document.getElementById('ch03-box-lab');
    if (boxLab && boxLab.dataset.labBound !== 'true') {
      boxLab.dataset.labBound = 'true';
      var boxMode = 'border-box';
      var slW = document.getElementById('box-sl-w');
      var slP = document.getElementById('box-sl-p');
      var slB = document.getElementById('box-sl-b');
      var slM = document.getElementById('box-sl-m');
      var valW = document.getElementById('box-val-w');
      var valP = document.getElementById('box-val-p');
      var valB = document.getElementById('box-val-b');
      var valM = document.getElementById('box-val-m');
      var visM = document.getElementById('box-vis-margin');
      var visB = document.getElementById('box-vis-border');
      var visP = document.getElementById('box-vis-padding');
      var visC = document.getElementById('box-vis-content');
      var lblM = document.getElementById('box-lbl-m');
      var lblB = document.getElementById('box-lbl-b');
      var lblP = document.getElementById('box-lbl-p');
      var badge = document.getElementById('box-lab-status-badge');
      var boxConsole = document.getElementById('box-lab-console');
      var modeBtns = boxLab.querySelectorAll('[data-box-mode]');

      function renderBoxLab() {
        var w = parseInt(slW.value, 10);
        var p = parseInt(slP.value, 10);
        var b = parseInt(slB.value, 10);
        var m = parseInt(slM.value, 10);
        valW.textContent = w + 'px';
        valP.textContent = p + 'px';
        valB.textContent = b + 'px';
        valM.textContent = m + 'px';
        lblM.textContent = m + 'px';
        lblB.textContent = b + 'px';
        lblP.textContent = p + 'px';

        var contentW = boxMode === 'border-box' ? Math.max(0, w - 2 * p - 2 * b) : w;
        var totalW = boxMode === 'border-box' ? w : (w + 2 * p + 2 * b);
        var withMarginW = totalW + 2 * m;
        var extra = totalW - w;

        var vPadM = Math.min(14, Math.max(4, Math.round(m * 0.45)));
        visM.style.padding = vPadM + 'px ' + m + 'px';
        visB.style.width = totalW + 'px';
        visB.style.borderWidth = b + 'px';
        visB.style.outline = b === 0 ? '1px dashed #ea580c' : 'none';
        var vPadP = Math.min(16, Math.max(4, Math.round(p * 0.42)));
        visP.style.padding = vPadP + 'px ' + p + 'px';
        visC.textContent = 'Content: ' + contentW + 'px';

        badge.classList.remove('is-danger', 'is-warn');
        if (boxMode === 'border-box') {
          badge.textContent = isEn
            ? ('✅ Total Width Locked at ' + totalW + 'px (Predictable)')
            : ('✅ 總寬鎖定 ' + totalW + 'px（符合宣告寬度）');
          boxConsole.textContent =
            'box-sizing: border-box; /* width: ' + w + 'px, padding: ' + p + 'px, border: ' + b + 'px */\n' +
            'content-width = ' + w + ' - ' + (2 * p) + ' - ' + (2 * b) + ' = ' + contentW + 'px\n' +
            'Total Rendered Box Width = ' + totalW + 'px (Locked) | With Margin = ' + withMarginW + 'px';
        } else {
          if (extra > 0) {
            badge.classList.add('is-danger');
            badge.textContent = isEn
              ? ('⚠️ Overflow! Total = ' + totalW + 'px (+' + extra + 'px past width)')
              : ('⚠️ 寬度膨脹至 ' + totalW + 'px（超出宣告 width +' + extra + 'px）');
          } else {
            badge.classList.add('is-warn');
            badge.textContent = isEn
              ? ('ℹ️ Total = ' + totalW + 'px (padding & border are 0)')
              : ('ℹ️ 總寬 ' + totalW + 'px（目前 padding 與 border 皆為 0）');
          }
          boxConsole.textContent =
            'box-sizing: content-box; /* width: ' + w + 'px, padding: ' + p + 'px, border: ' + b + 'px */\n' +
            'content-width = ' + contentW + 'px\n' +
            'Total Rendered Box Width = ' + w + ' + ' + (2 * p) + ' + ' + (2 * b) + ' = ' + totalW + 'px (+' + extra + 'px!) | With Margin = ' + withMarginW + 'px';
        }
      }

      modeBtns.forEach(function(btn) {
        stopMarpEvents(btn);
        btn.addEventListener('click', function() {
          boxMode = btn.dataset.boxMode;
          modeBtns.forEach(function(b) { b.classList.toggle('is-active', b === btn); });
          renderBoxLab();
        });
      });
      [slW, slP, slB, slM].forEach(function(sl) {
        stopMarpEvents(sl);
        sl.addEventListener('input', renderBoxLab);
      });
      renderBoxLab();
    }

    /* Lab B: Flexbox Main Axis & Cross Axis Playground */
    var flexLab = document.getElementById('ch03-flex-lab');
    if (flexLab && flexLab.dataset.labBound !== 'true') {
      flexLab.dataset.labBound = 'true';
      var flexState = { direction: 'row', justify: 'flex-start', align: 'stretch' };
      var canvas = document.getElementById('flex-canvas');
      var mainBadge = document.getElementById('flex-axis-main');
      var crossBadge = document.getElementById('flex-axis-cross');
      var flexConsole = document.getElementById('flex-lab-console');
      var flexExplain = document.getElementById('flex-lab-explain');
      var flexBtns = flexLab.querySelectorAll('[data-flex-prop]');

      function renderFlexLab() {
        var isCol = flexState.direction === 'column';
        canvas.style.flexDirection = flexState.direction;
        canvas.style.justifyContent = flexState.justify;
        canvas.style.alignItems = flexState.align;
        canvas.classList.toggle('is-col', isCol);

        mainBadge.textContent = isCol
          ? (isEn ? 'Main Axis: ⬇ Vertical (justify-content)' : '主軸 Main Axis：⬇ 垂直 (justify-content)')
          : (isEn ? 'Main Axis: ➔ Horizontal (justify-content)' : '主軸 Main Axis：➔ 水平 (justify-content)');
        crossBadge.textContent = isCol
          ? (isEn ? 'Cross Axis: ➔ Horizontal (align-items)' : '交叉軸 Cross Axis：➔ 水平 (align-items)')
          : (isEn ? 'Cross Axis: ⬇ Vertical (align-items)' : '交叉軸 Cross Axis：⬇ 垂直 (align-items)');

        flexConsole.textContent =
          '.flex-container {\n' +
          '  display: flex;\n' +
          '  flex-direction: ' + flexState.direction + ';\n' +
          '  justify-content: ' + flexState.justify + ';\n' +
          '  align-items: ' + flexState.align + ';\n' +
          '  gap: 10px;\n' +
          '}';

        if (isEn) {
          flexExplain.textContent = isCol
            ? ('Main axis rotated to Vertical: justify-content (' + flexState.justify + ') distributes vertical free space, while align-items (' + flexState.align + ') aligns all 4 cards horizontally.')
            : ('Main axis is Horizontal: justify-content (' + flexState.justify + ') distributes horizontal free space, while align-items (' + flexState.align + ') aligns cards vertically across varying heights.');
        } else {
          flexExplain.textContent = isCol
            ? ('主軸已旋轉 90° 為垂直方向：justify-content (' + flexState.justify + ') 改為控制上下空間分配，align-items (' + flexState.align + ') 則負責水平交叉軸之拉伸或對齊。')
            : ('目前主軸為水平方向：justify-content (' + flexState.justify + ') 控制左右剩餘空間分配，align-items (' + flexState.align + ') 控制 4 張不同高度卡片之垂直對齊方式。');
        }
      }

      flexBtns.forEach(function(btn) {
        stopMarpEvents(btn);
        btn.addEventListener('click', function() {
          var prop = btn.dataset.flexProp;
          var val = btn.dataset.flexVal;
          flexState[prop] = val;
          flexLab.querySelectorAll('[data-flex-prop="' + prop + '"]').forEach(function(b) {
            b.classList.toggle('is-active', b === btn);
          });
          renderFlexLab();
        });
      });
      renderFlexLab();
    }

    /* Lab C: CSS Grid & @container Width Resizer */
    var rwdLab = document.getElementById('ch03-rwd-lab');
    if (rwdLab && rwdLab.dataset.labBound !== 'true') {
      rwdLab.dataset.labBound = 'true';
      var rwdSlider = document.getElementById('rwd-sl-w');
      var rwdVal = document.getElementById('rwd-val-w');
      var rwdFrame = document.getElementById('rwd-frame');
      var rwdFrameReadout = document.getElementById('rwd-frame-readout');
      var statW = document.getElementById('rwd-stat-w');
      var statCols = document.getElementById('rwd-stat-cols');
      var statMode = document.getElementById('rwd-stat-mode');
      var statRule = document.getElementById('rwd-stat-rule');
      var rwdConsole = document.getElementById('rwd-lab-console');
      var presetBtns = rwdLab.querySelectorAll('[data-rwd-w]');

      function renderRwdLab(w) {
        rwdSlider.value = String(w);
        rwdVal.textContent = w + 'px';
        statW.textContent = w + 'px';
        rwdFrame.style.width = w + 'px';
        rwdFrameReadout.textContent = w + 'px · repeat(auto-fit, minmax(170px, 1fr))';

        var innerW = Math.max(0, w - 28);
        var cols = innerW >= 526 ? 3 : (innerW >= 348 ? 2 : 1);
        var tier = w < 480 ? 'mobile' : (w < 700 ? 'tablet' : 'desktop');
        rwdFrame.dataset.tier = tier;

        presetBtns.forEach(function(btn) {
          btn.classList.toggle('is-active', parseInt(btn.dataset.rwdW, 10) === w);
        });

        statCols.textContent = isEn
          ? (cols + (cols === 1 ? ' Column' : ' Columns') + ' (Grid auto-fit)')
          : (cols + ' 欄 (Grid auto-fit)');

        statRule.classList.remove('is-warn');
        if (tier === 'mobile') {
          statMode.textContent = isEn ? '< 480px Vertical Stacked' : '< 480px 垂直堆疊卡片';
          statRule.classList.add('is-warn');
          statRule.textContent = isEn
            ? '📱 Mobile Rules: Touch ≥ 44px · 100dvh · Zero horizontal overflow'
            : '📱 手機規則啟動：Touch ≥ 44px · 100dvh · Zero horizontal overflow';
          rwdConsole.textContent =
            '.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); } /* -> ' + cols + ' col */\n' +
            '@container (max-width: 479px) { .card { flex-direction: column; } .touch-btn { min-height: 44px; } } /* 100dvh */';
        } else if (tier === 'tablet') {
          statMode.textContent = isEn ? '480–699px Compact 2-Col' : '480–699px 緊湊雙欄配置';
          statRule.textContent = isEn
            ? '📟 Mid Container: Touch ≥ 44px · 100dvh · Zero horizontal overflow'
            : '📟 中幅容器適配：Touch ≥ 44px · 100dvh · Zero horizontal overflow';
          rwdConsole.textContent =
            '.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); } /* -> ' + cols + ' cols */\n' +
            '@container (min-width: 480px) and (max-width: 699px) { .card { /* compact 2-col density */ } }';
        } else {
          statMode.textContent = isEn ? '≥ 700px 3-Col Horizontal Badges' : '≥ 700px 三欄水平徽章列';
          statRule.textContent = isEn
            ? '✅ Wide Guardrails: Touch ≥ 44px · 100dvh · Zero horizontal overflow'
            : '✅ 規則啟用：Touch ≥ 44px · 100dvh · Zero horizontal overflow';
          rwdConsole.textContent =
            '.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); } /* -> ' + cols + ' cols */\n' +
            '@container (min-width: 700px) { .card-badges { border-top: 1px dashed #99f6e4; /* horizontal row */ } }';
        }
      }

      presetBtns.forEach(function(btn) {
        stopMarpEvents(btn);
        btn.addEventListener('click', function() {
          renderRwdLab(parseInt(btn.dataset.rwdW, 10));
        });
      });
      stopMarpEvents(rwdSlider);
      rwdSlider.addEventListener('input', function() {
        renderRwdLab(parseInt(rwdSlider.value, 10));
      });
      renderRwdLab(820);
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
