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

### Cascade Layers, Flexbox, CSS Grid & Container Queries

Prof. Nien-Lin Hsueh (薛念林 教授)
Department of Information Engineering and Computer Science, Feng Chia University

> "Modern CSS has evolved from decorative styling into a declarative UI engineering language uniting cascade architecture, two-dimensional mathematical grids, and component-level responsiveness."

<!--
Building on semantic HTML5 document structure from Chapter 02, this chapter develops a systematic engineering command of modern CSS3. Topics span the W3C CSS Cascading and Inheritance Level 5 resolution pipeline and Cascade Layers, box-model geometry and writing-mode-aware logical properties, semantic design tokens, one-dimensional Flexbox and two-dimensional CSS Grid layout systems, mobile-first responsive web design, component-scoped Container Queries, and compositor-friendly accessible motion. Every pattern targets Baseline Widely Available browser specifications, replacing legacy float layouts and escalating specificity hacks with maintainable architecture.
-->

---
<!-- _class: outline-slide -->
<!-- header: 'Chapter Outline' -->

## Chapter Outline

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Styling Engine, Box Model & 1D Layout

- [**3.1 Cascade, Specificity & Modern Selectors**](#3)
  - Resolution pipeline, <code>@layer</code>, <code>:is()</code> / <code>:where()</code> / <code>:has()</code>
- [**3.2 Box Model, Logical Properties & Design Tokens**](#6)
  - <code>border-box</code>, margin collapse, <code>inline/block</code>, CSS Custom Properties
- [**3.3 One-Dimensional Layout: Flexbox**](#9)
  - Main vs. cross axis, <code>flex</code> sizing model &amp; three core UI patterns

</div>
<div class="card">

### 2D Grid, Responsive Design & Hands-On Practice

- [**3.4 Two-Dimensional Layout: CSS Grid**](#12)
  - <code>fr</code> tracks, <code>auto-fit</code>/<code>minmax()</code>, named areas &amp; selection guide
- [**3.5 RWD, Container Queries & Mobile UI Patterns**](#15)
  - Mobile-First, <code>clamp()</code>, <code>@container</code>, <code>100dvh</code> &amp; touch adaptation
- [**3.6 CSS Frameworks & Engineering Spectrum**](#19)
  - Native CSS, Bootstrap, Tailwind CSS &amp; Headless UI trade-offs
- [**Concept Checks, Refactor Challenge & Lab 03**](#21)
  - CCQ mastery checks, legacy CSS refactoring &amp; zero-JS showcase lab

</div>
</div>

<div class="callout">
<strong>Learning Outcomes:</strong> Architect conflict-free stylesheets using <code>@layer</code> and design tokens, pair CSS Grid with Flexbox intentionally, and build reusable, accessible components powered by <code>@container</code> and <code>prefers-reduced-motion</code>.
</div>
</div>

<!--
This chapter progresses through five core technical units followed by applied assessment. The first half establishes browser engine fundamentals: cascade precedence, specificity tuples, box-model sizing, logical properties, and runtime design tokens. The second half constructs complementary layout models for one-dimensional Flexbox and two-dimensional CSS Grid before addressing mobile-first breakpoints, fluid typography, container-aware component styling, and accessible animation performance. Two Concept Check Questions, a pair refactoring challenge, and a zero-JavaScript hands-on lab consolidate architectural mastery.
-->

---
<!-- header: '3.1 Cascade, Specificity & Modern Selectors' -->

## 3.1 The CSS Cascade: How Conflicting Rules Win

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

- **Normal rules (low ➔ high)**: User-Agent (browser default) ➔ User ➔ Author (developer)
- **Reversed with <code>!important</code>**: User <code>!important</code> overrides Author <code>!important</code> to protect assistive overrides
- **Engineering Discipline**: Never patch broken architecture with <code>!important</code>, which triggers uncontrollable specificity wars

</div>
<div class="card">

### Inheritance & Keyword Resets

- **Inherited by default**: Typography properties such as <code>color</code>, <code>font-family</code>, and <code>line-height</code>
- **Non-inherited**: Box properties such as <code>margin</code>, <code>padding</code>, <code>border</code>, and <code>background</code>
- **Control keywords**: <code>inherit</code> (force parent value), <code>initial</code> (spec default), <code>revert</code> (roll back one origin)

</div>
</div>
</div>

<!--
The W3C CSS Cascading and Inheritance specification defines a deterministic pipeline for resolving conflicting property declarations on a single DOM element. Stage one compares style origin and importance: under normal declarations author styles prevail over user and browser defaults, whereas important declarations invert origin priority so user accessibility stylesheets retain ultimate control. Stage two resolves explicit Cascade Layers, stage three compares selector specificity tuples, and stage four breaks ties by source order. Properties without explicit declarations either inherit from the parent element if inherited by specification or fall back to their initial value.
-->

---

## Specificity Calculation Model & Cascade Layers (<code>@layer</code>)

<div class="card-deck">
<div class="two-columns-64">
<div class="card">

### Specificity Tuple `(ID, Class/Attr/Pseudo, Element)`

| Selector Example | Tuple `(A,B,C)` | Notes |
| :--- | :---: | :--- |
| Inline `style="..."` | Highest (beats selectors) | Harms maintainability; reserve for dynamic JS |
| `#header .nav` | `(1, 1, 0)` | ID weight is hard to override later |
| `.btn:hover[disabled]` | `(0, 3, 0)` | Classes, pseudo-classes &amp; attributes count in B |
| `ul > li::before` | `(0, 0, 2)` | Elements &amp; pseudo-elements in C; combinators = 0 |
| `*` or `:where(.card a)` | `(0, 0, 0)` | Zero specificity; ideal for safe defaults |

</div>
<div class="card">

### Modern Architecture: <code>@layer</code>

```css
/* Later layers always have higher priority */
@layer reset, tokens, base,
       layout, components;

@layer reset {
  #hero h1 { margin: 0; } /* (1,0,1) */
}
@layer components {
  h1 { margin-block: 1rem; } /* Wins! */
}
```

- **Key Rule**: <code>@layer</code> precedence runs **before** specificity
- **Unlayered Styles**: Always override layered styles, simplifying third-party CSS integration

</div>
</div>

<div class="callout callout-warn">
<strong>Guardrail:</strong> Avoid styling via <code>#id</code> or deep descendant chains (<code>.sidebar ul li a span</code>). Keep flat class selectors inside ordered <code>@layer</code> blocks, and avoid blanket <code>* { margin: 0; padding: 0; }</code> resets that strip native form spacing.
</div>
</div>

<!--
Specificity is evaluated lexicographically as a three-component tuple (A, B, C) rather than a base-10 integer; no number of class selectors can outrank a single ID selector. Historically, integrating third-party component libraries often caused escalating selector depth and !important chains. CSS Cascade Layers solve this structurally: declaring an explicit layer order at the top of a stylesheet guarantees that normal rules in a later layer supersede earlier layers regardless of selector weight. Unlayered author styles sit above all named layers, while !important declarations reverse layer priority so earlier foundational layers can enforce critical invariants.
-->

---

## Modern Functional Selectors: <code>:is()</code>, <code>:where()</code>, <code>:not()</code> &amp; <code>:has()</code>

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Comparison of Four Functional Pseudo-Classes

| Selector | Purpose | Specificity Behavior |
| :--- | :--- | :--- |
| `:is(A, B)` | Compact selector grouping | Takes **highest** specificity in list |
| `:where(A, B)` | Zero-weight defaults / resets | Always **`(0, 0, 0)`** |
| `:not(A, B)` | Exclude matching elements | Takes **highest** specificity in list |
| `:has(rel)` | **Parent / sibling relational match** | Takes **highest** specificity in list |

- Both `:is()` and `:where()` use a **Forgiving Selector List**, so one unsupported selector does not invalidate the whole rule

</div>
<div class="card">

### Zero-JS Interactivity via <code>:has()</code>

```css
/* 1. Style parent card from child state */
.card:has(input:checked) {
  border-color: var(--color-accent);
}

/* 2. Pure-CSS radio category filter */
.app:has(#cat-css:checked)
  .item:not([data-cat="css"]) {
  display: none;
}
```

- <strong>Performance Tip:</strong> Anchor <code>:has()</code> to the narrowest enclosing container (e.g., <code>.card</code> or <code>.app</code>) rather than <code>body</code> to limit style recalculation scope

</div>
</div>
</div>

<!--
Selectors Level 4 functional pseudo-classes expand expressive power while reducing stylesheet verbosity. Unlike comma-separated selector lists where a single unrecognized pseudo-class discards the entire rule, :is() and :where() employ forgiving parsing that ignores only invalid entries. Their key distinction lies in specificity: :where() forces zero specificity, making it ideal for overridable base resets and design-system defaults. The :has() relational pseudo-class enables upward and backward matching based on descendant or sibling state such as :checked, :invalid, or :focus, unlocking zero-JavaScript filtering, form-group validation styling, and scoped theme toggles.
-->

---
<!-- header: '3.2 Box Model, Logical Properties & Design Tokens' -->

## 3.2 CSS Box Model &amp; <code>box-sizing</code> Sizing Modes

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

- **Default <code>content-box</code>**: <code>width</code> sizes only Content; adding <code>padding</code> and <code>border</code> expands the rendered box and triggers horizontal overflow
- **Industry Standard <code>border-box</code>**: <code>width</code> includes Content + Padding + Border for predictable column math

```css
@layer reset {
  *, *::before, *::after {
    box-sizing: border-box;
  }
}
```

- **Margin Collapse**: Adjacent vertical block margins merge into the larger value; Flex and Grid containers **never** collapse margins

</div>
</div>
</div>

<!--
The browser layout engine models every visual element as four concentric rectangles: Content, Padding, Border, and Margin. Under the legacy CSS2 default of box-sizing: content-box, declaring width: 100% alongside padding or borders pushes the box beyond its parent container, causing horizontal scrollbars. Modern engineering resets standardize box-sizing: border-box across all elements and pseudo-elements so declared dimensions correspond directly to outer border-box geometry. Developers must also account for vertical margin collapsing within normal Block Formatting Contexts, whereas Flex containers, Grid containers, and elements establishing an independent BFC prevent margin collapse automatically.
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

- **Automatic i18n Adaptation**: Works seamlessly across LTR (English), RTL (Arabic/Hebrew), and vertical CJK (<code>vertical-rl</code>)
- **Single-Axis Precision**: <code>margin-inline: auto</code> centers horizontally without zeroing top/bottom margins
- **Concise Shorthands**: <code>padding-inline: 1rem</code> replaces separate left and right declarations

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

## Design Tokens &amp; CSS Custom Properties

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Semantic Design Tokens in <code>:root</code>

```css
@layer tokens {
  :root {
    --color-bg: #f4f7f8;
    --color-surface: #ffffff;
    --color-text: #0f172a;
    --color-accent: #0d9488;
    --space-md: 1.25rem;
    --radius-md: 0.875rem;
  }
}
.card {
  background: var(--color-surface, #fff);
  padding: var(--space-md);
  border: 1px solid currentColor;
}
```

</div>
<div class="card">

### Native Properties vs. Preprocessor Variables

- **Runtime Reactivity**: Native custom properties live in the DOM and recompute live inside <code>@media</code>, <code>@container</code>, and <code>:has()</code>; Sass <code>$var</code> compiles away statically
- **Scoped Inheritance**: Define global tokens on <code>:root</code> and override selectively inside sub-components
- **Resilient Fallbacks**: <code>var(--token, fallback)</code> guards against undefined tokens
- **<code>currentColor</code>**: Automatically mirrors the active text color onto borders or SVG icons

</div>
</div>
</div>

<!--
CSS Custom Properties form the runtime foundation of scalable design systems and semantic design tokens. Whereas preprocessor variables in Sass or Less perform static compile-time substitution, custom properties participate directly in cascade inheritance and recompute dynamically when media queries, container queries, or :has() state selectors activate. Naming tokens by semantic role (such as surface, muted, and accent) rather than raw color names (such as light-gray) enables dark mode, high-contrast accessibility modes, and brand themes to swap entire palettes by redefining token mappings in one location while component rules remain untouched.
-->

---
<!-- header: '3.3 One-Dimensional Layout: Flexbox' -->

## 3.3 Flexbox Core Model: Main Axis &amp; Cross Axis

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Key Flex Container Properties

- **Activate container**: <code>display: flex</code> (or <code>inline-flex</code>)
- **Set main axis**: <code>flex-direction: row | column</code>
- **Allow wrapping**: <code>flex-wrap: nowrap | wrap</code>
- **Main-axis alignment**: <code>justify-content</code> (<code>flex-start</code>, <code>center</code>, <code>space-between</code>)
- **Cross-axis alignment**: <code>align-items</code> (<code>stretch</code>, <code>center</code>, <code>baseline</code>)
- **Clean spacing**: <code>gap: row-gap col-gap</code> (zero negative-margin hacks)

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

- <strong>Core Rule:</strong> <code>justify-*</code> always aligns along the main axis, while <code>align-*</code> always aligns along the cross axis; rotating <code>flex-direction</code> rotates both axes by 90°

</div>
</div>
</div>

<!--
Flexible Box Layout (Flexbox) is purpose-built for one-dimensional space distribution and alignment along a single row or column. Setting display: flex transforms direct children into flex items laid out along the Main Axis. A common misconception equates justify-content with horizontal alignment and align-items with vertical alignment; strictly per specification, justify properties always operate on the main axis and align properties on the perpendicular cross axis. Switching flex-direction from row to column rotates both axes ninety degrees. Native gap support in Flexbox also eliminates legacy margin-right plus :last-child zeroing workarounds.
-->

---

## Flex Item Sizing: Mastering the <code>flex</code> Shorthand

<div class="card-deck">
<div class="card">

### <code>flex: &lt;flex-grow&gt; &lt;flex-shrink&gt; &lt;flex-basis&gt;</code> Reference

| Shorthand | Expanded Value | Distribution Behavior &amp; Best Use Case |
| :--- | :--- | :--- |
| `flex: 1` | `1 1 0%` | Ignores intrinsic size; **splits space equally** (equal-width nav tabs) |
| `flex: auto` | `1 1 auto` | Respects content size first, then grows/shrinks (adaptive toolbar chips) |
| `flex: none` | `0 0 auto` | Locks intrinsic size; **never grows or shrinks** (avatars, icons, badges) |
| `flex: 1 1 280px` | `1 1 280px` | Ideal basis `280px`; expands on wide screens, wraps cleanly on mobile |

</div>

<div class="callout callout-warn">
<strong>Debugging Must-Know <code>min-inline-size: 0</code> (<code>min-width: 0</code>):</strong> Flex items default to <code>min-width: auto</code>, preventing shrinkage below their longest unbroken word or <code>&lt;pre&gt;</code> block. Adding <code>min-inline-size: 0</code> unlocks proper truncation and stops container overflow!
</div>
</div>

<!--
The Flexbox sizing algorithm computes each item's hypothetical base size via flex-basis, calculates remaining positive or negative free space along the main axis, and distributes surplus proportionally to flex-grow or absorbs deficits weighted by flex-shrink multiplied by flex-basis. Using the three-value flex shorthand is strongly preferred over individual longhands because CSS automatically resets omitted values intelligently—for example, flex: 1 sets flex-basis to 0% to guarantee equal tracks. Because flex items default to an automatic minimum size equal to their min-content width, applying min-inline-size: 0 on flexible columns containing code blocks or long URLs is essential to prevent horizontal overflow.
-->

---

## Three Essential Flexbox UI Patterns

<div class="card-deck">
<div class="three-columns">
<div class="card">

### 1. Sticky Navbar

```css
.site-header {
  position: sticky;
  inset-block-start: 0;
}
.header-inner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1rem;
}
.nav {
  margin-inline-start: auto;
}
```

Auto logical margin cleanly pushes navigation items to the trailing edge.

</div>
<div class="card">

### 2. Centered Media Object

```css
.hero-badge {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 0.75rem;
}
.media-icon {
  flex: none;
}
.media-body {
  flex: 1;
  min-inline-size: 0;
}
```

Locks fixed icon dimensions while allowing flexible text wrapping.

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

Pins action bars neatly to the bottom regardless of summary length.

</div>
</div>
</div>

<!--
These three Flexbox patterns solve the vast majority of real-world one-dimensional component layouts. Pattern one combines position: sticky with margin-inline-start: auto to separate branding from trailing navigation controls without unnecessary wrapper divs. Pattern two implements the classic Media Object, locking icon or avatar dimensions with flex: none while allowing the body copy to absorb remaining width safely via min-inline-size: 0. Pattern three turns each card into a vertical flex column where margin-block-start: auto on the footer absorbs uneven vertical whitespace, keeping button baselines aligned across adjacent cards of varying text length.
-->

---
<!-- header: '3.4 Two-Dimensional Layout: CSS Grid' -->

## 3.4 CSS Grid Two-Dimensional Layout &amp; <code>fr</code> Tracks

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Grid Terminology &amp; <code>fr</code> Unit

- **Grid Lines**: Numbered dividing lines (`1` from start; `-1` marks end line)
- **Grid Tracks**: Space between two adjacent lines forming a column or row
- **Fractional Unit <code>fr</code>**: Distributes **remaining free space** after fixed tracks and <code>gap</code> are subtracted
- **Blowout Guard**: Use <code>minmax(0, 1fr)</code> so wide code blocks cannot expand a track beyond its share

</div>
<div class="card">

### Zero-Media-Query Responsive Card Grid

```css
.project-grid {
  display: grid;
  grid-template-columns: repeat(
    auto-fit,
    minmax(min(270px, 100%), 1fr)
  );
  gap: 1.25rem;
}
```

- **Intrinsic Column Count**: Automatically flows 3–4 columns on desktop and collapses to 1 column on phones
- **<code>min(270px, 100%)</code>**: Guarantees zero horizontal overflow even on ultra-narrow viewports

</div>
</div>
</div>

<!--
CSS Grid Layout provides native two-dimensional control over columns and rows simultaneously. Unlike percentage tracks that ignore gutters and frequently exceed 100% total width, the fractional unit fr allocates remaining space strictly after explicit lengths and gap gutters are reserved. Combining repeat(auto-fit, minmax(min(270px, 100%), 1fr)) creates an intrinsic responsive grid that adapts column count smoothly across any container width without writing a single @media breakpoint, while nesting min(270px, 100%) protects ultra-small screens narrower than 270px from horizontal overflow.
-->

---

## Semantic Page Regions: <code>grid-template-areas</code> &amp; <code>subgrid</code>

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Visual ASCII-Free Named Layout Skeleton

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
.site-header  { grid-area: header; }
.site-sidebar { grid-area: sidebar; }
.site-main    { grid-area: main; }
```

</div>
<div class="card">

### Advanced Grid Capabilities

- **<code>auto-fit</code> vs. <code>auto-fill</code>**: When items do not fill a full row, <code>auto-fit</code> collapses empty tracks so cards expand; <code>auto-fill</code> preserves empty track slots
- **Explicit vs. Implicit Tracks**: Dynamically added rows are sized by <code>grid-auto-rows</code>
- **Cross-Card <code>subgrid</code>**: Setting <code>grid-template-rows: subgrid</code> lets sibling cards inherit parent row lines so titles, summaries, and footers align horizontally across every column

</div>
</div>
</div>

<!--
Named grid areas via grid-template-areas express macro page architecture declaratively as a two-dimensional map, requiring each named region to form a contiguous rectangle. At responsive breakpoints, rearranging an entire dashboard requires editing only the template string rather than renumbering grid line indices. CSS Grid Level 2 subgrid further resolves nested alignment across sibling components: when each card spans multiple parent row tracks and declares grid-template-rows: subgrid, varying heading line counts automatically synchronize adjacent card sections to shared horizontal baselines.
-->

---

## Engineering Decision Guide: Flexbox vs. CSS Grid

<div class="card-deck">
<div class="card">

| Dimension | Flexbox (1D Flexible Box) | CSS Grid (2D Matrix Grid) |
| :--- | :--- | :--- |
| **Layout Axes** | **1D**: Optimizes a single row or a single column at a time | **2D**: Controls columns and rows simultaneously |
| **Sizing Paradigm** | **Content-First**: Items size organically around content | **Layout-First**: Tracks define structure before placing items |
| **Wrapped Alignment** | Each wrapped line sizes independently (ragged edges) | All rows strictly share identical column track lines |
| **Layering / Overlap** | Requires negative margins or absolute positioning | Native overlap by assigning items to shared <code>grid-area</code> |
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
<!-- header: '3.5 RWD, Container Queries & Accessible Motion' -->

## 3.5 Mobile-First RWD &amp; Fluid Typography with <code>clamp()</code>

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Mobile-First <code>@media</code> Strategy

```html
<meta name="viewport"
  content="width=device-width, initial-scale=1.0">
```
```css
/* Base: single-column mobile flow */
.page-layout { display: grid; gap: 1.5rem; }

/* Progressive enhancement for wider viewports */
@media (min-width: 60rem) {
  .page-layout {
    grid-template-columns: minmax(0, 1fr) 20rem;
  }
}
```

- Start with a lean single-column baseline and layer multi-column complexity via content-driven <code>min-width</code> breakpoints

</div>
<div class="card">

### Fluid <code>clamp()</code> &amp; <code>aspect-ratio</code>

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

- **Accessible Fluid Scale**: Mix <code>rem</code> + <code>vw</code> in the preferred term so 200% browser zoom still scales text (WCAG 1.4.4)
- **Zero Layout Shift (CLS)**: <code>aspect-ratio</code> reserves exact media space before images load

</div>
</div>
</div>

<!--
Mobile-First Responsive Web Design establishes a clean, fast single-column baseline for small screens and progressively enhances layout complexity via min-width media queries (or Level 4 range syntax such as width >= 60rem) placed where content naturally breaks rather than targeting fixed device widths. The CSS clamp(min, preferred, max) math function produces smooth fluid typography and spacing across viewports. Crucially, the preferred expression must combine a relative rem offset with a viewport unit (e.g., 1.15rem + 2.4vw) rather than pure vw, preserving user text zoom accessibility under WCAG Success Criterion 1.4.4.
-->

---

## Component-Driven RWD: Container Queries (<code>@container</code>)

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Why Viewport <code>@media</code> Falls Short

- **Core Limitation**: <code>@media</code> measures only the entire browser viewport, blind to whether a card sits in a **wide hero** or a **narrow sidebar**
- **Legacy Workaround**: Fragile modifier classes (<code>.card--compact</code>, <code>.card--wide</code>) tightly coupled to page placement
- **Modern Paradigm**: Components query their **own enclosing container width** for true drop-in reusability

</div>
<div class="card">

### Two-Step <code>@container</code> Setup

```css
/* 1. Establish size containment on wrapper */
.card-container {
  container-type: inline-size;
  container-name: project-card;
}

/* 2. Adapt inner card when container is wide */
@container project-card (min-width: 30rem) {
  .project-card { flex-direction: row; }
  .card-extra   { display: block; }
}
```

- <strong>Key Constraint:</strong> A container cannot query itself; <code>@container</code> rules must target its <strong>descendants</strong>

</div>
</div>
</div>

<!--
Container Queries (Baseline Widely Available since early 2023) shift responsive design from viewport-centric pages to self-contained modular components. When an identical card component appears simultaneously inside a wide spotlight banner, a multi-column catalog grid, and a narrow sidebar on a 1440px desktop, viewport media queries cannot differentiate those three slots. Declaring container-type: inline-size on a wrapper element establishes inline size containment, allowing inner rules inside @container (and container query length units like cqi) to switch layouts and reveal supplementary metadata strictly according to locally available space.
-->

---

## GPU-Composited Motion, Dark Mode &amp; Accessible UX

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Rendering Pipeline &amp; Reduced Motion

<div class="flow-strip" style="margin: 4px 0 10px 0;">
  <div class="flow-node" style="padding: 8px;"><strong>Layout</strong>Geometry</div>
  <div class="flow-arrow">➔</div>
  <div class="flow-node" style="padding: 8px;"><strong>Paint</strong>Pixels</div>
  <div class="flow-arrow">➔</div>
  <div class="flow-node" style="padding: 8px;"><strong>Composite</strong>GPU Layer</div>
</div>

- **60fps Rule**: Animate only <code>transform</code> and <code>opacity</code> to stay on the GPU compositor thread
- **Vestibular Accessibility**: Opt into spatial motion inside <code>@media (prefers-reduced-motion: no-preference)</code>; keep color feedback active and **avoid** global <code>0.01ms</code> hacks

</div>
<div class="card">

### Dark Mode &amp; Keyboard Focus

```css
:root { color-scheme: light dark; }

@media (prefers-color-scheme: dark) {
  :root {
    --color-bg: #0b1318;
    --color-text: #f1f5f9;
  }
}

:is(a, button, label):focus-visible {
  outline: 3px solid var(--color-focus);
  outline-offset: 2px;
}
```

- <code>color-scheme: light dark</code> adapts native scrollbars and form controls automatically

</div>
</div>
</div>

<!--
Within the browser Critical Rendering Path, animating geometric properties such as width, top, or margin triggers expensive main-thread Layout (reflow) and Paint cycles, whereas animating transform and opacity runs directly on the GPU compositor thread for smooth frame rates. For vestibular accessibility, defaulting to static layout states and opting into spatial movement inside @media (prefers-reduced-motion: no-preference) prevents motion sickness while keeping subtle color transitions intact. Pairing color-scheme: light dark with semantic tokens adapts native browser chrome seamlessly, and :focus-visible provides high-contrast keyboard navigation rings without distracting mouse click outlines.
-->

---
<!-- header: '3.5 RWD, Container Queries & Accessible Motion' -->

## Mobile-First UI Patterns: <code>dvh</code>, Touch Targets &amp; Adaptation

<div class="card-deck">
<div class="two-columns-64">
<div class="card">

### Desktop ➔ Mobile Component Adaptation Matrix

| UI Component | Desktop Layout | 📱 Mobile Responsive Adaptation |
| :--- | :--- | :--- |
| **Navbar** | Horizontal link row | Hamburger drawer or thumb-zone **bottom nav** |
| **Breadcrumb** | Full hierarchy trail | Horizontal scroll or compact "<code>‹ Back</code>" link |
| **Accordion** | Multi-column sections | **Collapse long details**; summary <code>≥ 44px</code> |
| **Modal Dialog** | Centered overlay | Full-width sheet or **Bottom Sheet** |
| **Data Table** | Multi-column grid | Scoped <code>overflow-x: auto</code> or stacked cards |

</div>
<div class="card">

### 📱 Three Non-Negotiable Mobile CSS Rules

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
```

- **Dynamic Viewport <code>100dvh</code>**: Survives mobile browser address bar expansion/collapse
- **Inputs <code>≥ 16px</code>**: Prevents iOS auto-zoom; never rely solely on <code>:hover</code> on touch screens

</div>
</div>
</div>

<!--
Effective mobile responsive design goes beyond shrinking desktop columns; it addresses touch ergonomics, dynamic browser chrome, and information density on 375px viewports. Because mobile browser address bars and toolbars expand and collapse during scrolling, legacy 100vh frequently clips bottom call-to-action bars, making dynamic viewport units (100dvh) and safe-area insets (env(safe-area-inset-bottom)) essential. Interactive controls such as accordion headers, back-navigation breadcrumbs, and form buttons should maintain at least a 44px by 44px hit target, while form inputs should keep font sizes at 16px or higher to avoid unexpected iOS zoom behavior. Standard UI patterns—navbars, breadcrumbs, accordions, modals, and data tables—preserve identical HTML semantics while transforming their spatial presentation for thumb-friendly single-hand navigation.
-->

---
<!-- header: '3.6 CSS Frameworks & Engineering Spectrum' -->

## 3.6 From Native CSS to Frameworks: The Four Paradigms

<div class="card-deck">

> 🧭 Frameworks like **Bootstrap** once bridged missing layout engines; with modern CSS3 native in browsers, understanding **architectural trade-offs** matters far more than memorizing class names.

| Paradigm | Representative Tools | Core Philosophy | Strengths &amp; Trade-offs |
| :--- | :--- | :--- | :--- |
| **1. Native Modern CSS** | CSS3 + Design Tokens | Zero dependencies via <code>@layer</code>, Grid &amp; variables | Minimal overhead, total control; teams author own components |
| **2. Component Kits** | **Bootstrap**, Bulma, MUI | Pre-styled buttons, navbars &amp; 12-column grids | Rapid MVP &amp; admin panels; look-alike UI, harder deep overrides |
| **3. Utility-First** | **Tailwind CSS** | Composable atomic utilities + build-time purging | **Industry &amp; AI-workflow standard**; verbose HTML without components |
| **4. Headless UI** | Radix, Reka, shadcn/ui | Accessible behavior/ARIA only; styling is 100% yours | Strong a11y + custom branding; requires design system ownership |

</div>

<!--
During the 2012 to 2018 era, component CSS frameworks such as Bootstrap were essential because browsers lacked mature Flexbox, CSS Grid, Custom Properties, and native dialog overlays, while cross-browser inconsistencies required defensive abstractions. In modern Baseline web development, native CSS solves those layout fundamentals directly. Consequently, computer science students gain far more durable value by comparing the four styling paradigms along abstraction level, bundle footprint, customization cost, and accessibility boundaries rather than memorizing framework-specific class catalogs.
-->

---
<!-- header: '3.6 CSS Frameworks & Engineering Spectrum' -->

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

<div class="callout">
<strong>CS Selection Heuristic:</strong> (1) Master native Grid, Flexbox, and tokens first so you can debug any framework; (2) pick <strong>Bootstrap / UI Kits</strong> for fast prototypes or internal dashboards; (3) adopt <strong>Tailwind CSS + Headless UI</strong> for custom component-driven apps.
</div>
</div>

<!--
Comparing an identical card component highlights the architectural boundary between pre-styled kits and utility-first systems. Bootstrap encapsulates layout, typography, and button appearance behind coarse component classes such as .card and .btn-primary, accelerating static prototypes without requiring a bundler, though diverging from its visual defaults frequently triggers specificity overrides. Tailwind CSS maps design tokens directly to single-purpose utility classes and statically scans source files at build time to emit only referenced rules, preventing dead-CSS accumulation and global selector collisions. Its verbosity in repeated HTML fragments is resolved once UI pieces are encapsulated into components in Chapter 05.
-->

---
<!-- header: 'Concept Check Questions (CCQ)' -->

## Concept Check Question (CCQ 1)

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
    <strong>CCQ 3-1</strong><br>
    Cascade Layers &amp; Specificity<br>
    Think for 60 seconds
  </div>
</div>
</div>

<!--
This question evaluates mastery of the CSS Cascade Level 5 priority order. Option A reflects the pre-layer misconception that specificity always dominates. Option C mischaracterizes forgiving selector parsing as a cascade restriction. Option D confuses inter-layer precedence with intra-layer specificity comparison (within a single layer, specificity still applies normally). Option B is correct: for normal declarations without !important, the browser resolves cascade layer order prior to specificity, so components declared after base wins even with a (0,0,0) :where(.btn) selector.
-->

---

## Concept Check Question (CCQ 2)

<div class="ccq-columns">
<div class="ccq-text">

A team builds one reusable <code>.project-card</code> component that must display horizontally inside a wide main column and vertically inside a narrow sidebar on the same <code>1440px</code> desktop screen. Which CSS architecture is correct?

- **A.** Use <code>@media (min-width: 1024px)</code> on the desktop viewport so both the main column and sidebar cards automatically select the right layout.
- **B.** Declare <code>container-type: inline-size</code> directly on <code>.project-card</code> and switch <code>.project-card</code> direction inside an <code>@container</code> block.
- **C.** Set <code>container-type: inline-size</code> on an outer wrapper and apply <code>@container (min-width: 30rem)</code> to switch the inner card horizontally.
- **D.** Disable <code>border-box</code> sizing and tie the card <code>flex-direction</code> to viewport <code>vw</code> units so each column automatically flips orientation.

</div>
<div class="ccq-logo">
  <div class="ccq-badge-card">
    <div class="ccq-badge-icon">🧩</div>
    <strong>CCQ 3-2</strong><br>
    Container Queries<br>
    Think for 60 seconds
  </div>
</div>
</div>

<!--
This question tests the core motivation and containment constraint of CSS Container Queries. Option A fails because both slots occupy the exact same 1440px viewport, making @media unable to distinguish their available widths. Option B commits the classic self-query error: an element cannot query its own container dimensions without risking circular layout dependency. Option D conflates box-sizing with layout orientation. Option C is correct: establishing inline-size containment on a wrapper lets descendant card rules adapt cleanly to each slot width independently of the viewport.
-->

---
<!-- header: 'Discussion & Refactor Challenge' -->

## Pair Discussion: Legacy CSS Architecture Refactor Challenge

<div class="discussion-columns">
<div class="discussion-text">

<strong>Scenario:</strong> A legacy department site styles its card grid with the CSS below, causing mobile overflow, hard-to-extend colors, and frequent <code>!important</code> hacks:

```css
#content div.cards .card-box {
  float: left; width: 33.33%; padding: 20px;
  border: 1px solid #ccc; background: #ffffff !important;
  transition: all 0.4s;
}
```

<strong>Discuss with your partner (5 minutes) and propose 4 modern CSS3 refactors:</strong>

1. How do you eliminate <code>float</code> breakage and <code>width: 33.33% + padding</code> overflow?
2. How do you flatten selector specificity and introduce <code>@layer</code> + Design Tokens?
3. How do you replace <code>transition: all</code> for GPU performance and <code>prefers-reduced-motion</code>?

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
This collaborative exercise synthesizes anti-pattern recognition across all five units. Students should identify four structural defects: (1) Under default content-box, 33.33% width plus 20px padding and 1px border exceeds 100% and forces the third card onto a new line; refactor using border-box and CSS Grid repeat(auto-fit, minmax(min(270px, 100%), 1fr)) with gap. (2) #content div.cards .card-box carries (1,2,1) specificity compounded by !important; flatten to .project-card inside @layer components and replace hardcoded hex colors with semantic tokens. (3) transition: all observes layout-triggering properties indiscriminately; restrict motion to transform and opacity guarded by @media (prefers-reduced-motion: no-preference).
-->

---
<!-- header: 'Lab 03 Hands-On Preview' -->

## Lab 03 Preview: Zero-JS Modern CSS3 Course &amp; Project Showcase

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Project: FCU IECS Showcase

- **Zero JavaScript**: Complete interactive UI built purely with HTML5 + Modern CSS3
- **6 Cascade Layers**: <code>reset, tokens, base, layout, components, utilities</code>
- **Pure-CSS State**: Category filtering, featured toggle, and 3-state theme switcher via <code>:has(:checked)</code>
- **True Component Reuse**: Identical <code>.project-card</code> adapts horizontally in Spotlight and vertically in Grid/Sidebar

</div>
<div class="card">

### Lab Manual &amp; Live Demo Links

- 📘 **Lab 03 Manual**:<br>[Open Step-by-Step Lab 03 Guide](../../lab.html?file=LabDemo/u03_css/lab03_modern_css.md)
- 🚀 **Live Demo**:<br>[Launch Zero-JS Modern CSS3 Showcase](../../LabDemo/u03_css/demo/index.html)
- 🧪 **DevTools Verification**:
  - Resize the viewport to watch <code>@container</code> transform card orientation live
  - Test System/Light/Dark switching, category pills, keyboard <code>Tab</code> focus &amp; reduced motion

</div>
</div>
</div>

<!--
Lab 03 guides students through constructing a production-style, zero-JavaScript showcase interface using modern CSS3 primitives. Beyond authoring clean layers, tokens, Grid/Flexbox compositions, and container queries, students practice contemporary browser DevTools workflows: inspecting Grid and Flexbox overlays, verifying Cascade Layer precedence in the Styles pane, emulating prefers-color-scheme and prefers-reduced-motion via the Rendering drawer, and validating keyboard focus visibility across hidden radio-button controls.
-->

---
<!-- header: 'Reference Answers & Summary' -->

## CCQ Reference Answers &amp; Chapter Takeaways

<div class="card-deck">
<div class="two-columns">
<div class="card">

### CCQ Reference Answers

- **CCQ 1 Answer: B (renders <code>teal</code>)**
  - <code>@layer</code> order is evaluated before specificity; because <code>components</code> follows <code>base</code>, even zero-weight <code>:where(.btn)</code> overrides <code>#submit.btn</code>.
- **CCQ 2 Answer: C (outer wrapper + <code>@container</code>)**
  - A component cannot query its own dimensions; an enclosing wrapper sets <code>container-type: inline-size</code> so inner card rules adapt cleanly to slot width.

</div>
<div class="card">

### Ch03 Modern CSS3 Engineering Checklist

- Govern style order with <code>@layer</code> and retire <code>!important</code> hacks
- Standardize <code>border-box</code>, logical properties, and <code>:root</code> Design Tokens
- **Grid for 2D macro structure, Flexbox for 1D internals**, spaced with <code>gap</code>
- Pair Mobile-First, <code>clamp()</code>, and <code>@container</code> for modular responsiveness
- Composite only <code>transform</code>/<code>opacity</code> and honor <code>prefers-reduced-motion</code>

</div>
</div>
</div>

<!--
To conclude Chapter 03, five architectural pillars define production-grade CSS engineering: explicit cascade layering over specificity escalation, writing-mode-agnostic box geometry backed by semantic design tokens, intentional division of labor between two-dimensional CSS Grid and one-dimensional Flexbox, container-aware component responsiveness decoupled from global viewports, and hardware-composited animations paired with inclusive dark mode, focus visibility, and reduced-motion safeguards. Chapter 04 transitions into modern JavaScript to layer behavioral state, DOM manipulation, and asynchronous data onto this styling foundation.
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
