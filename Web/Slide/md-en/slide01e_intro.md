---
marp: true
theme: web-theme
_class: lead
paginate: true
html: true
header: 'Web Programming (Web) | Ch01 Introduction'
footer: '[nlh·teach](https://nlhsueh.github.io/teach/) · [Web Programming (Web)](../../index.html) <span class="footer-nav-group"><a class="footer-ch-nav" href="slide02e_html.html" title="Next Chapter: Ch02 HTML5" aria-label="Next Chapter: Ch02 HTML5">›</a></span>'
---

# Ch01 Introduction to Modern Web Development

### Standards, Protocols, Browser Rendering & Engineering Workflow

Dept. of Information Engineering and Computer Science, Feng Chia University ｜ Prof. Nien-Lin Hsueh

> "Understanding how browsers parse open standards, exchange HTTP messages, and paint pixels is the foundation for mastering every modern framework and AI-assisted workflow."

<!--
This opening chapter establishes a cohesive full-stack mental model of the World Wide Web. Many newcomers equate web development with assembling tags or installing third-party libraries while overlooking the causal chain linking open standards (W3C, WHATWG, TC39), network protocols (DNS, TLS, HTTP), and the browser Critical Rendering Path. Starting from Tim Berners-Lee's 1989 CERN proposal, this chapter traces the evolution toward the Modern Baseline Web, dissects Client-Server communication and URL/HTTP semantics, demystifies browser rendering and Core Web Vitals, and defines the modern engineer's role in the AI era as a rigorous verifier of semantics, accessibility, and security.
-->

---
<!-- _class: outline-slide -->
<!-- header: 'Chapter Outline (Key Highlights)' -->

## Chapter Outline (Key Highlights)

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 🗺️ Core Sections &amp; Learning Path

- [**1.1 Evolution of the Web & Open Standards**](#3)
  From Web 1.0 to Baseline Web, W3C/WHATWG/TC39, and Separation of Concerns
- [**1.2 How the Web Works: Client-Server, DNS, URL & HTTP**](#6)
  End-to-end URL journey, URL anatomy, HTTP messages, methods, and status codes
- [**1.3 Inside the Modern Browser: Critical Rendering Path**](#11)
  DOM/CSSOM trees, Layout/Paint/Composite, and Core Web Vitals (LCP/INP/CLS)
- [**1.4 Developer Workflow, DevTools & AI-Assisted Engineering**](#14)
  Local HTTP servers, five DevTools panels, and AI code verification discipline

</div>
<div class="card">

### 🎯 Learning Objectives &amp; Class Activities

- <strong>Trace End-to-End Execution</strong>: Follow every phase from typing a URL and HTTP exchange to painting pixels on screen.
- <strong>Master Protocols &amp; Native APIs</strong>: Distinguish HTTP safety/idempotency and parse URLs with <code>URL</code> / <code>URLSearchParams</code>.
- <strong>Diagnose Rendering Bottlenecks</strong>: Connect render-blocking assets and layout thrashing to LCP, INP, and CLS metrics.
- <strong>Checkpoints &amp; Lab</strong>:
  - Concept Checks: [CCQ 1](#10) ｜ [CCQ 2](#17)
  - Pair Discussion: [Diagnosing a Broken Page](#18)
  - Hands-on Lab: [Lab 01: DevTools &amp; HTTP](#19)

</div>
</div>
</div>

<!--
This chapter follows a four-stage pedagogical progression from macro standards to micro browser internals and empirical tooling. Section 1.1 introduces Web governance and Separation of Concerns. Section 1.2 unpacks the transport and application protocols behind every browser navigation and API request. Section 1.3 opens the browser rendering engine to connect source code patterns with measurable Core Web Vitals. Section 1.4 operationalizes these principles using local HTTP servers, Chrome DevTools diagnostics, and verification checklists for AI-generated code. Each section heading links directly to its opening slide, punctuated by two Concept Check Questions, a pair discussion, and Lab 01.
-->

---
<!-- header: '1.1 Evolution of the Web & Open Standards' -->

## Birth &amp; Generational Evolution of the Web

<div class="card-deck">
<div class="flow-strip">
  <div class="flow-node"><strong>1989 CERN</strong>Tim Berners-Lee proposes Hypertext</div>
  <div class="flow-arrow">➔</div>
  <div class="flow-node"><strong>Web 1.0 (1990s)</strong>Static documents, read-only browsing</div>
  <div class="flow-arrow">➔</div>
  <div class="flow-node"><strong>Web 2.0 (2000s)</strong>AJAX async apps, UGC &amp; SPAs</div>
  <div class="flow-arrow">➔</div>
  <div class="flow-node"><strong>Modern Baseline</strong>Native HTML5/CSS/JS, universal access</div>
</div>
<div class="two-columns">
<div class="card">

### 🏛️ The Three 1989 Architectural Pillars

- <strong>URL (Uniform Resource Locator)</strong>: Assigns every global resource a unique, addressable location.
- <strong>HTTP (Hypertext Transfer Protocol)</strong>: Defines a lightweight, stateless request-response contract between client and server.
- <strong>HTML (HyperText Markup Language)</strong>: Describes semantic document structure interconnected via hyperlinks.

</div>
<div class="card">

### 🚀 The Modern Baseline Paradigm Shift

- <strong>Powerful Native Primitives</strong>: <code>&lt;dialog&gt;</code>, Popover, CSS Grid / <code>:has()</code>, <code>fetch()</code>, and <code>URLSearchParams</code> ship natively across browsers.
- <strong>Lean Platform-First Engineering</strong>: Favor built-in browser standards over heavy legacy libraries for layout and UI state.
- <strong>Universal Access by Default</strong>: One semantic codebase must serve desktops, mobile screens, keyboards, and screen readers alike.

</div>
</div>
</div>

<!--
In 1989, British computer scientist Tim Berners-Lee authored "Information Management: A Proposal" at CERN to solve cross-team scientific documentation sharing, implementing the first browser (WorldWideWeb) and server (CERN httpd) by late 1990. His pivotal architectural insight was cleanly decoupling resource addressing (URL), transfer semantics (HTTP), and document representation (HTML), made royalty-free by CERN in 1993. Web 1.0 centered on server-rendered static HTML pages. Web 2.0 emerged in the 2000s as XMLHttpRequest (AJAX) and JIT JavaScript engines enabled dynamic user-generated platforms and Single-Page Applications (SPAs). In the 2020s, convergence among Blink, Gecko, and WebKit birthed the Modern Baseline Web, shifting best practices back toward native browser APIs that cut bundle bloat and maximize long-term durability.
-->

---

## Open Standards Bodies &amp; the Web Baseline Ecosystem

<div class="card-deck">

| Standards Body | Primary Governance Scope | Flagship Specifications | Evolution Model |
| :--- | :--- | :--- | :--- |
| **W3C** | World Wide Web Consortium for CSS, accessibility, and web APIs | CSS3/4 Modules, WCAG 2.2, ARIA, SVG | Modular Recommendation tracks |
| **WHATWG** | Browser-vendor working group for core document and network APIs | HTML Living Standard, DOM, Fetch, URL | Continuous "Living Standard" updates |
| **TC39** | Ecma Technical Committee 39 governing the JavaScript language | ECMAScript (ES2015–ES2025+) | Consensus Stage 0 ➔ Stage 4 pipeline |
| **IETF** | Internet Engineering Task Force for foundational network protocols | RFC 9110 (HTTP), HTTP/2, HTTP/3, TLS 1.3 | Formal RFC interoperability standards |

<div class="callout">
<strong>💡 What is Web Platform Baseline?</strong> A cross-browser compatibility signal coordinated by the W3C WebDX community: <strong>Newly Available</strong> means Chrome, Edge, Firefox, and Safari all support the feature; <strong>Widely Available</strong> means <strong>30+ months</strong> of universal support, safe to ship without polyfills.
</div>
</div>

<!--
Cross-browser interoperability rests on clear division of labor across independent open standards bodies. After years of parallel HTML specifications between 2004 and 2019, W3C and WHATWG signed a memorandum of understanding making WHATWG the single authority for the HTML and DOM Living Standards, while W3C focuses on CSS modules, Web Content Accessibility Guidelines (WCAG / WAI-ARIA), and related APIs. TC39 publishes annual ECMAScript releases each June through a four-stage consensus process (delivering modern primitives such as `structuredClone`, non-mutating `.toSorted()`, and `Object.groupBy()`). For practitioners, Web Platform Baseline (displayed on MDN and Can I Use) eliminates guesswork: features marked Widely Available can be adopted natively without polyfill overhead or fragile browser sniffing.
-->

---

## Separation of Concerns: HTML, CSS &amp; JavaScript

<div class="card-deck">
<div class="three-columns">
<div class="card">

### 🦴 HTML: Structure
<strong>Semantic Meaning</strong>

- Encodes document hierarchy and content meaning, never visual styling.
- Uses landmark elements: <code>&lt;header&gt;</code>, <code>&lt;nav&gt;</code>, <code>&lt;main&gt;</code>, <code>&lt;article&gt;</code>, <code>&lt;footer&gt;</code>.
- Supplies a machine-readable semantic tree for search engines and screen readers.

</div>
<div class="card">

### 🎨 CSS: Presentation
<strong>Layout &amp; Visual Design</strong>

- Controls layout (Grid / Flexbox), typography, color tokens, and responsiveness.
- Organizes specificity cleanly via Custom Properties and <code>@layer</code>.
- Handles color schemes, parent state (<code>:has()</code>), and reduced-motion preferences.

</div>
<div class="card">

### ⚡ JavaScript: Behavior
<strong>Interactivity &amp; State</strong>

- Manages user events, validation, async network requests, and DOM updates.
- Registers listeners via <code>addEventListener()</code>; avoids inline <code>onclick</code> attributes.
- Passes dynamic state to CSS via Custom Properties instead of static inline styles.

</div>
</div>
<div class="callout">
<strong>🛡️ Progressive Enhancement</strong>: Build a resilient semantic HTML baseline first, layer CSS for visual layout, and enhance interactivity with JavaScript so core content remains accessible even if scripts fail or load slowly.
</div>
</div>

<!--
Separation of Concerns (SoC) is a foundational software engineering principle instantiated on the Web through the strict division of HTML (structure), CSS (presentation), and JavaScript (behavior). Decoupling these three layers yields three measurable engineering benefits: (1) maintainability, because visual redesigns modify CSS design tokens without restructuring HTML; (2) caching and parallel loading, since external stylesheets and scripts cache independently across routes; and (3) resilience and accessibility, because Progressive Enhancement guarantees usable content for assistive technologies and constrained networks. In production code, inline static styling and inline event handlers (such as `onclick="..."`) should be eliminated because they violate layer boundaries and conflict with strict Content Security Policies (CSP).
-->

---
<!-- header: '1.2 How the Web Works: Client-Server, DNS, URL & HTTP' -->

## What Happens When You Enter a URL? Client-Server Flow

<div class="card-deck">
<div class="flow-strip">
  <div class="flow-node"><strong>1. DNS Lookup</strong>Resolve domain name to IP</div>
  <div class="flow-arrow">➔</div>
  <div class="flow-node"><strong>2. TCP / TLS</strong>Establish encrypted channel</div>
  <div class="flow-arrow">➔</div>
  <div class="flow-node"><strong>3. HTTP Request</strong>Send method, target &amp; headers</div>
  <div class="flow-arrow">➔</div>
  <div class="flow-node"><strong>4. Server Logic</strong>Route, auth &amp; build payload</div>
  <div class="flow-arrow">➔</div>
  <div class="flow-node"><strong>5. HTTP Response</strong>Return status code &amp; body</div>
  <div class="flow-arrow">➔</div>
  <div class="flow-node"><strong>6. Browser Render</strong>Parse &amp; paint pixels</div>
</div>
<div class="two-columns">
<div class="card">

### 🔍 Hierarchical DNS Lookup &amp; Caching

- The client checks caches in order: <strong>Browser Cache ➔ OS Cache ➔ Router ➔ ISP Recursive Resolver</strong>.
- On a cache miss, resolution traverses Root Servers ➔ TLD (<code>.edu</code> / <code>.com</code>) ➔ Authoritative Name Server to obtain the IPv4 / IPv6 address.
- Record TTL (Time To Live) balances lookup latency against IP migration agility.

</div>
<div class="card">

### 🔒 TCP 3-Way Handshake &amp; HTTPS / TLS 1.3

- <strong>TCP (Reliable Transport)</strong>: SYN ➔ SYN-ACK ➔ ACK guarantees ordered, lossless packet delivery (HTTP/3 uses QUIC over UDP).
- <strong>TLS 1.3 (HTTPS)</strong>: Verifies the server certificate and negotiates symmetric session keys in 1-RTT to block eavesdropping and MITM tampering.
- Powerful modern browser APIs require a Secure Context (HTTPS or <code>localhost</code>).

</div>
</div>
</div>

<!--
Tracing the full lifecycle from entering a URL to seeing rendered pixels spans multiple layers of the networking stack. First, the browser parses the URL and queries DNS to translate the human-readable hostname into an IP address, relying heavily on multi-tier caching governed by TTL values. Next, the transport layer establishes a TCP connection via a three-way handshake, followed by a TLS 1.3 handshake for HTTPS that authenticates server identity through X.509 certificates and establishes encrypted transport in a single round trip. With HTTP/3, QUIC merges transport and TLS setup over UDP to eliminate TCP head-of-line blocking. Once the channel opens, the browser transmits an HTTP request; upon receiving the HTML response, parsing discovers subresources (CSS, JS, images) that trigger additional concurrent HTTP requests.
-->

---

## Anatomy of a URL &amp; Modern Native APIs

<div class="card-deck">
<div class="flow-strip">
  <div class="flow-node"><strong>Scheme</strong><code>https://</code></div>
  <div class="flow-node"><strong>Host</strong><code>api.fcu.edu.tw</code></div>
  <div class="flow-node"><strong>Port</strong><code>:443</code></div>
  <div class="flow-node"><strong>Path</strong><code>/courses/web</code></div>
  <div class="flow-node"><strong>Query</strong><code>?lang=zh&amp;unit=1</code></div>
  <div class="flow-node"><strong>Fragment</strong><code>#lab</code></div>
</div>
<div class="two-columns">
<div class="card">

### 🧭 Component Roles &amp; Security Boundaries

- <strong>Origin</strong>: Defined strictly by the tuple <strong>(Scheme, Host, Port)</strong>; governs browser Same-Origin Policy and CORS checks.
- <strong>Default Ports</strong>: <code>http</code> defaults to port 80 and <code>https</code> to port 443 when omitted.
- <strong>Query String</strong>: Begins with <code>?</code>, pairs delimited by <code>&amp;</code>; transmitted to the server inside the HTTP request target.
- <strong>Fragment (<code>#lab</code>)</strong>: Client-side anchor or router state only; <strong>never transmitted to the server</strong>.

</div>
<div class="card">

### 💻 Modern Native Parsing: <code>URL</code> &amp; <code>URLSearchParams</code>

```js
const url = new URL(
  'https://api.fcu.edu.tw/courses/web?lang=zh&unit=1#lab'
);

console.log(url.origin);   // "https://api.fcu.edu.tw"
console.log(url.pathname); // "/courses/web"
console.log(url.hash);     // "#lab"

// Safe query manipulation (never hand-roll split('&'))
url.searchParams.get('unit');     // "1"
url.searchParams.set('unit', '2');
url.toString(); // Percent-encoded automatically
```

</div>
</div>
</div>

<!--
Uniform Resource Locators (URLs) conform to the WHATWG URL Standard, encoding protocol, host, port, hierarchical path, query parameters, and fragment identifier into a single structured string. Two operational rules carry major implications for debugging and security. First, the browser Origin is the exact triple of scheme, host, and port: changing even the port (for example, `localhost:3000` vs `localhost:8080`) crosses an origin boundary and activates CORS enforcement. Second, browsers strip the fragment (`#...`) before constructing the HTTP request line, meaning server logs and backend handlers never observe fragment data. In JavaScript, developers should always use `new URL()` and `URLSearchParams` rather than manual `.split('&')` / `.split('=')` loops, which break on `=` padding inside Base64 tokens, mishandle duplicate keys, and risk prototype pollution.
-->

---

## HTTP Request &amp; Response Message Anatomy

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 📤 HTTP Request (Client ➔ Server)

```http
GET /courses/web?unit=1 HTTP/1.1
Host: api.fcu.edu.tw
Accept: text/html, application/json
Accept-Language: en-US, zh-TW;q=0.9
User-Agent: Mozilla/5.0 ...
```

- <strong>Request Line</strong>: HTTP Method + Request Target + Protocol Version.
- <strong>Headers</strong>: Carry target host, preferred media types, locale, and credentials (<code>Cookie</code> / <code>Authorization</code>).
- <strong>Body</strong>: Carries form or JSON payloads on <code>POST</code> / <code>PUT</code> (omitted on standard <code>GET</code>).

</div>
<div class="card">

### 📥 HTTP Response (Server ➔ Client)

```http
HTTP/1.1 200 OK
Content-Type: text/html; charset=utf-8
Cache-Control: max-age=3600
Content-Length: 1428

<!DOCTYPE html>
<html lang="en">...</html>
```

- <strong>Status Line</strong>: Protocol Version + 3-digit Status Code + Reason Phrase.
- <strong>Headers</strong>: Declare MIME type (<code>Content-Type</code>), caching directives, security policies (<code>CSP</code>), and <code>Set-Cookie</code>.
- <strong>Body</strong>: Raw HTML, CSS, JavaScript, JSON, or binary media payload.

</div>
</div>
<div class="callout">
<strong>🔄 Stateless Protocol</strong>: An HTTP server retains no built-in memory of previous requests; login sessions and shopping carts rely on <strong>Cookies</strong>, <strong>Server Sessions</strong>, or <strong>Bearer Tokens (JWT)</strong> sent explicitly in headers.
</div>
</div>

<!--
HTTP (Hypertext Transfer Protocol) structures every client-server exchange into a start line, header fields, an empty line separator (CRLF), and an optional message body. While HTTP/1.1 serializes these fields as human-readable text and HTTP/2 and HTTP/3 encode them as compressed binary frames for multiplexing, the logical semantics defined in RFC 9110 remain identical. The `Content-Type` header is especially critical because it tells the browser how to interpret response bytes (for instance, `text/html; charset=utf-8` vs `application/json`), preventing character encoding corruption and MIME-sniffing vulnerabilities. HTTP's intentional statelessness allows servers to scale horizontally behind load balancers and caching proxies without pinning client memory, delegating stateful user sessions to explicit `Cookie` or `Authorization` headers.
-->

---

## HTTP Methods &amp; Status Code Families

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 🛠️ Common HTTP Methods

| Method | Intended Semantics | Safe | Idempotent |
| :--- | :--- | :---: | :---: |
| `GET` | Retrieve a resource without side effects | ✅ Yes | ✅ Yes |
| `POST` | Create a resource or trigger processing | ❌ No | ❌ No |
| `PUT` | Replace the target resource completely | ❌ No | ✅ Yes |
| `PATCH` | Apply partial modifications to a resource | ❌ No | ⚠️ Depends |
| `DELETE` | Remove the specified target resource | ❌ No | ✅ Yes |

</div>
<div class="card">

### 🚦 The Five Status Code Families

| Range | Family Meaning | Essential Production Codes |
| :--- | :--- | :--- |
| **1xx** | Informational | `101 Switching Protocols` (WebSocket) |
| **2xx** | Success | `200 OK`, `201 Created`, `204 No Content` |
| **3xx** | Redirection | `301 Moved Permanently`, `304 Not Modified` |
| **4xx** | Client Error | `400 Bad Request`, `401`, `403`, `404` |
| **5xx** | Server Error | `500 Internal Error`, `502`, `503` |

</div>
</div>
<div class="callout">
<strong>⚖️ Crucial Distinction</strong>: <strong>401 Unauthorized</strong> means "unauthenticated (not signed in)"; <strong>403 Forbidden</strong> means "authenticated, but lacking permission"; <strong>Idempotent</strong> means repeating a request N times yields the same server state as executing it once.
</div>
</div>

<!--
Distinguishing HTTP method safety and idempotency underpins resilient API design and network retry logic. Safe methods (`GET`, `HEAD`, `OPTIONS`) promise zero server-side state mutation, enabling search crawlers, caches, and browser prefetchers to invoke them freely; never implement state-changing actions like deleting records via `GET`. Idempotent methods (`PUT`, `DELETE`) ensure that automatic network retries after a timeout do not duplicate side effects, whereas non-idempotent `POST` calls can double-charge or create duplicate entries unless guarded by an idempotency key. For status code triage, 4xx codes point to client-side defects (malformed payload `400`, missing credentials `401`, insufficient role `403`, nonexistent URI `404`), whereas 5xx codes indicate server crashes (`500`) or upstream gateway unavailability (`502`/`503`). Notably, `304 Not Modified` signals successful cache revalidation, saving bandwidth.
-->

---
<!-- header: '1.2 Concept Check: CCQ 1' -->

## Concept Check Question (CCQ 1)

<div class="ccq-columns">
<div class="ccq-text">

A user enters `https://shop.example.com/items?cat=books#reviews` in the browser address bar and receives HTTP status `404 Not Found`. Which statement accurately describes this network exchange?

- <strong>A.</strong> The browser transmits the full path including `#reviews` to the server, which returns `404` because that anchor is missing.
- <strong>B.</strong> The browser sends only `/items?cat=books` without `#reviews`, and the server confirms that the requested resource does not exist.
- <strong>C.</strong> Returning `404` indicates an unexpected database crash inside the server runtime, completely independent of the request path.
- <strong>D.</strong> Because the connection uses `https://` encryption, the `?cat=books` query string stays local and is never sent to the server.

</div>
<div class="ccq-logo">
<div class="ccq-badge-card">
<div class="ccq-badge-icon">🙋</div>
<strong>CCQ 1</strong><br>
URL Anatomy &amp;<br>HTTP Status Codes<br>
<small>⏱️ Think solo for 60s</small>
</div>
</div>
</div>

<!--
CCQ 1 jointly assesses two foundational protocol facts: URL fragment handling and HTTP status code attribution. Under RFC 9110 and the WHATWG URL Standard, the `#reviews` fragment exists strictly for client-side document scrolling or frontend routing; the browser strips it before constructing the HTTP request line, sending only `/items?cat=books` to the server (ruling out A). Second, HTTPS encrypts the transport channel via TLS so intermediaries cannot inspect traffic, yet the query string `?cat=books` is still transmitted inside that encrypted channel to the server (ruling out D). Third, `404 Not Found` belongs to the 4xx client-error family indicating an unrecognized resource target, not an internal server crash which falls under 5xx (ruling out C). Therefore, B is the sole accurate statement.
-->

---
<!-- header: '1.3 Inside the Modern Browser: Critical Rendering Path' -->

## Browser Architecture &amp; Critical Rendering Path (CRP)

<div class="card-deck">
<div class="flow-strip">
  <div class="flow-node"><strong>HTML ➔ DOM</strong>Parse markup into node tree</div>
  <div class="flow-arrow">+</div>
  <div class="flow-node"><strong>CSS ➔ CSSOM</strong>Parse rules into style tree</div>
  <div class="flow-arrow">➔</div>
  <div class="flow-node"><strong>Render Tree</strong>Combine visible nodes &amp; styles</div>
  <div class="flow-arrow">➔</div>
  <div class="flow-node"><strong>Layout</strong>Compute box geometry &amp; coords</div>
  <div class="flow-arrow">➔</div>
  <div class="flow-node"><strong>Paint &amp; Composite</strong>Rasterize &amp; GPU merge layers</div>
</div>
<div class="two-columns">
<div class="card">

### 🌳 Dual Tree Construction &amp; Render Tree Filtering

- <strong>DOM (Document Object Model)</strong>: Built incrementally from bytes ➔ characters ➔ tokens ➔ nodes as HTML streams in.
- <strong>CSSOM (CSS Object Model)</strong>: Must finish parsing all critical CSS due to cascade overrides; thus CSS is <strong>render-blocking</strong>.
- <strong>Render Tree</strong>: Contains only visually rendered nodes; <code>&lt;head&gt;</code>, <code>&lt;script&gt;</code>, and <code>display: none</code> are omitted (while <code>visibility: hidden</code> remains to reserve space).

</div>
<div class="card">

### 📐 The Layout ➔ Paint ➔ Composite Cost Ladder

- <strong>Layout (Reflow)</strong>: Calculates exact pixel geometry and coordinates for every visible box; highest CPU cost.
- <strong>Paint (Repaint)</strong>: Converts text, colors, borders, and shadows into rasterized layer draw calls.
- <strong>Composite</strong>: Hands independent layers to the GPU to merge in stacking order (<code>z-index</code>) at high frame rates.

</div>
</div>
</div>

<!--
The Critical Rendering Path (CRP) describes the pipeline a browser executes to convert raw HTML, CSS, and JavaScript bytes into pixels on screen. While the HTML parser constructs the DOM incrementally as network packets arrive, CSS rules can override earlier declarations via the cascade; consequently, browsers treat external stylesheets as render-blocking until CSSOM construction completes to avoid Flash of Unstyled Content (FOUC). Merging DOM and CSSOM yields the Render Tree, which excludes non-visual nodes (`<head>`, `<script>`, and `display: none`) but keeps `visibility: hidden` elements because they still occupy layout geometry. Recognizing the cost hierarchy of Layout ➔ Paint ➔ Composite explains rendering performance: mutating geometric properties (`width`, `top`) triggers all three stages, mutating color triggers Paint and Composite, whereas mutating `transform` or `opacity` bypasses Layout and Paint entirely on the GPU compositor thread.
-->

---

## Render-Blocking Resources &amp; Optimization Strategies

<div class="card-deck">
<div class="two-columns">
<div class="card">

### ⏳ Comparing <code>&lt;script&gt;</code> Loading Modes

| Syntax | Download Timing | Execution Timing | Blocks HTML Parsing? |
| :--- | :--- | :--- | :---: |
| `<script src>` | Pauses parser immediately | Immediately after download | ❌ Severely blocks |
| `<script async>` | Parallel in background | Interrupts as soon as ready | ⚠️ Blocks on execution |
| `<script defer>` | Parallel in background | In order after HTML parsed | ✅ Non-blocking (Good) |
| `<script type="module">` | Parallel in background | Deferred by default | ✅ Non-blocking (Modern) |

</div>
<div class="card">

### ⚡ Avoiding Two Classic Rendering Pitfalls

- <strong>Trim Render-Blocking CSS</strong>: Keep critical stylesheets lean in <code>&lt;head&gt;</code>; avoid shipping massive unused CSS frameworks.
- <strong>Prevent Layout Thrashing</strong>: Never alternate style writes and geometric reads (e.g., <code>offsetHeight</code>) inside a loop, forcing repeated synchronous reflows.
- <strong>Animate Compositor Properties</strong>: Drive motion with <code>transform</code> and <code>opacity</code> rather than mutating <code>top</code>, <code>left</code>, or <code>width</code> per frame.

</div>
</div>
<div class="callout">
<strong>📌 Modern Script Loading Rule</strong>: Place <code>&lt;script src="app.js" defer&gt;&lt;/script&gt;</code> or <code>&lt;script type="module" src="app.js"&gt;&lt;/script&gt;</code> inside <code>&lt;head&gt;</code> so the preload scanner fetches scripts early without pausing DOM construction.
</div>
</div>

<!--
A classic synchronous `<script src="...">` inside `<head>` halts the HTML parser completely until the network fetch and script execution finish. Worse yet, if external CSS is still downloading when the parser hits that synchronous script, JavaScript execution stalls waiting for CSSOM construction (because scripts may query computed styles), compounding blank-screen latency. Using `defer` or native ES Modules (`type="module"`) resolves this bottleneck: the preload scanner fetches scripts in parallel while HTML parsing continues unimpeded, and execution runs strictly in document order immediately before `DOMContentLoaded`. By contrast, `async` interrupts parsing whenever download finishes and makes no ordering guarantees, suiting only independent analytics scripts. Separating style reads from writes and restricting animations to `transform` and `opacity` keeps frame budgets under 16.6ms (60fps).
-->

---

## Why Performance Matters: Core Web Vitals (CWV)

<div class="card-deck">
<div class="three-columns">
<div class="card">

### 🖼️ LCP (Loading)
<strong>Largest Contentful Paint</strong>

- <strong>Measures</strong>: Time until the largest visible hero image or headline block finishes painting.
- <strong>Good Threshold</strong>: <strong>≤ 2.5 seconds</strong>.
- <strong>Key Practice</strong>: Add <code>fetchpriority="high"</code> to the hero image; never apply <code>loading="lazy"</code> above the fold.

</div>
<div class="card">

### 👆 INP (Interactivity)
<strong>Interaction to Next Paint</strong>

- <strong>Measures</strong>: Latency from user click, tap, or keypress to the next painted visual feedback frame.
- <strong>Good Threshold</strong>: <strong>≤ 200 ms</strong>.
- <strong>Key Practice</strong>: Eliminate main-thread Long Tasks (&gt; 50ms) by chunking heavy JavaScript work.

</div>
<div class="card">

### 🧱 CLS (Visual Stability)
<strong>Cumulative Layout Shift</strong>

- <strong>Measures</strong>: Unexpected visual jumping of page elements during load that causes misclicks.
- <strong>Good Threshold</strong>: <strong>≤ 0.1</strong>.
- <strong>Key Practice</strong>: Always declare explicit <code>width</code> and <code>height</code> on <code>&lt;img&gt;</code> and <code>&lt;video&gt;</code> to reserve aspect ratio.

</div>
</div>
<div class="callout">
<strong>📈 Performance Is User Experience</strong>: Core Web Vitals are evaluated at the 75th percentile (p75) of real user sessions and directly affect conversion, retention, and search ranking; engineer for CWV from your very first HTML line.
</div>
</div>

<!--
Google's Core Web Vitals (CWV) translate abstract rendering internals into three user-centric field metrics measured at the 75th percentile of real user visits. Largest Contentful Paint (LCP) captures perceived load speed; erroneously applying `loading="lazy"` to the above-the-fold hero image delays its discovery and degrades LCP, whereas `fetchpriority="high"` and modern formats (WebP/AVIF) accelerate it. Interaction to Next Paint (INP), which officially replaced First Input Delay (FID) in 2024, measures responsiveness across every interaction during a session, penalizing heavy synchronous JavaScript tasks that block the main thread. Cumulative Layout Shift (CLS) quantifies jarring layout jumps caused by unsized media or late-injected banners; declaring intrinsic `width` and `height` attributes lets the browser reserve exact aspect-ratio geometry before image bytes arrive.
-->

---
<!-- header: '1.4 Developer Workflow, DevTools & AI-Assisted Engineering' -->

## Modern Web Development Environment &amp; Live Workflow

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 🧰 Core Engineering Toolchain

- <strong>Editor / IDE</strong>: VS Code or Antigravity paired with formatting (Prettier), linting (ESLint), and Live Preview extensions.
- <strong>Version Control (Git)</strong>: Commit small, atomic changes from your very first lab assignment.
- <strong>Local HTTP Dev Server</strong>: Serve files over <code>http://localhost</code> via Live Server, <code>python3 -m http.server</code>, or <code>npx serve</code>.

</div>
<div class="card">

### ⚠️ Why Never Just Double-Click HTML (<code>file://</code>)?

- <strong>ES Modules Blocked</strong>: Browsers reject <code>&lt;script type="module"&gt;</code> under <code>file://</code> due to opaque-origin CORS restrictions.
- <strong><code>fetch()</code> &amp; Secure APIs Fail</strong>: Loading local JSON, Service Workers, and modern APIs requires <code>http://localhost</code> or HTTPS.
- <strong>Broken Root-Relative Paths</strong>: Paths starting with <code>/</code> resolve to your OS drive root under <code>file://</code> rather than the project folder.

</div>
</div>
<div class="callout">
<strong>✅ Course Standard Practice</strong>: Always preview and debug static web projects through a local HTTP server at <code>http://localhost:PORT</code> so network headers, module imports, and path resolution match production deployments.
</div>
</div>

<!--
Establishing a production-faithful local development workflow prevents hours of misleading environment bugs. Double-clicking an HTML file opens it via the `file://` scheme, where modern browsers assign an opaque `null` origin to every file for local filesystem protection. Consequently, sibling ES Module imports (`import ...`) and local `fetch('./data.json')` requests fail immediately with CORS errors. Furthermore, browsers classify only `https://` and `http://localhost` (plus `127.0.0.1`) as Secure Contexts capable of running modern platform APIs. Launching a lightweight local HTTP server via an editor extension or a single command line (`python3 -m http.server`) unlocks real HTTP request/response headers in DevTools, accurate root-relative paths, and instant live-reload feedback.
-->

---

## Five Essential Chrome DevTools Panels

<div class="card-deck">

| Panel | Primary Diagnostic Role | Frequent Debugging Scenarios | Pro Shortcuts &amp; Tips |
| :--- | :--- | :--- | :--- |
| **Elements** | Live DOM tree inspection, CSS cascade, and Box Model | Styles overridden, specificity conflicts, overflow bugs | `Cmd/Ctrl + Shift + C` to pick; access selected node via `$0` in Console |
| **Console** | JS error stack traces, live REPL expressions, and logs | `TypeError`, `null` DOM queries, inspecting objects | Use `console.table()` and `console.group()` for structured output |
| **Network** | Intercept every HTTP request, header, status, and waterfall | API `404`/`500`, broken assets, CORS failures, slow loads | Toggle `Disable cache`, filter by `Fetch/XHR`, throttle to Slow 3G |
| **Sources** | Browse source files and pause execution with breakpoints | Async timing bugs, unexpected branch conditions | Set Conditional Breakpoints and Watch expressions |
| **Lighthouse** | Automated audit of CWV performance, accessibility, and SEO | Missing `alt` attributes, low contrast, CLS warnings | Run audits in Incognito mode to exclude browser extensions |

<div class="callout">
<strong>🔬 Golden Rule of Web Debugging</strong>: Whenever a page misbehaves, <strong>inspect Network and Console evidence first before touching your source code</strong>; diagnose from facts, never from guesswork.
</div>
</div>

<!--
Chrome DevTools (and equivalent developer tools in Firefox and Safari) serves as the web engineer's oscilloscope and debugger. Each of the five core panels maps directly to earlier concepts in this chapter. The Elements panel exposes the live DOM and computed CSS cascade, striking through overridden declarations so specificity bugs become immediately visible. The Console captures uncaught runtime exceptions and lets developers interact directly with the currently selected DOM node through `$0`. The Network panel provides empirical proof of Section 1.2 protocols, revealing exact Request URLs, status codes, MIME headers, caching hits, and waterfall timings (DNS, TLS, TTFB, Download). Sources supports step-through breakpoints for complex logic, while Lighthouse runs repeatable audits covering Core Web Vitals and WCAG accessibility compliance.
-->

---

## Web Engineering in the AI Era: From Authoring to Verification

<div class="card-deck">
<div class="two-columns">
<div class="card">

### ⚠️ Four Risks of Blindly Copying AI Code

- <strong>Outdated "Div Soup" Patterns</strong>: Training corpora skew old, often emitting <code>&lt;div onclick="..."&gt;</code>, global <code>*</code> resets, or manual <code>split('&amp;')</code> URL parsing.
- <strong>Accessibility Gaps</strong>: Missing form <code>&lt;label&gt;</code> associations, invisible keyboard focus rings, or color-only error indicators.
- <strong>Security Vulnerabilities</strong>: Injecting untrusted strings directly into <code>innerHTML</code>, opening Cross-Site Scripting (XSS) holes.
- <strong>Dependency Bloat</strong>: Installing heavy libraries for UI primitives like <code>&lt;dialog&gt;</code> or <code>&lt;details&gt;</code> that browsers already provide natively.

</div>
<div class="card">

### ✅ The Engineer's Four-Point Verification Checklist

- <strong>1. Semantics</strong>: Use <code>&lt;button&gt;</code> for actions, <code>&lt;a&gt;</code> for navigation, proper landmarks, and one <code>&lt;h1&gt;</code> per page.
- <strong>2. Accessibility</strong>: Verify full keyboard operation (<code>Tab</code> / <code>Enter</code> / <code>Esc</code>), contrast ratios, and screen-reader labels.
- <strong>3. Security</strong>: Render untrusted text with <code>textContent</code> and <code>replaceChildren()</code>; never splice raw input into <code>innerHTML</code>.
- <strong>4. Modern Baseline</strong>: Prefer native platform APIs and verify zero Console errors plus healthy CWV in DevTools.

</div>
</div>
<div class="callout callout-warn">
<strong>🧭 Course Engineering Stance</strong>: Treat AI as a fast co-pilot, but <strong>you remain the accountable pilot in command</strong>; never ship code whose protocol, DOM, or security behavior you cannot explain and verify.
</div>
</div>

<!--
Generative AI has reduced the marginal cost of drafting boilerplate HTML, CSS, and JavaScript nearly to zero, shifting the core value of a web engineer from typing syntax toward architectural judgment, specification clarity, and systematic verification. Because language models reflect historical web averages, they routinely reproduce outdated anti-patterns such as clickable `<div>` tags, inline event handlers, unsafe `innerHTML` concatenation, or unnecessary npm dependencies. Mastering web standards, HTTP contracts, browser rendering mechanics, and DevTools inspection empowers engineers to prompt precisely, audit AI output critically against semantics, accessibility, and security baselines, and take full ownership of production reliability.
-->

---
<!-- header: '1.3–1.4 Concept Check: CCQ 2' -->

## Concept Check Question (CCQ 2)

<div class="ccq-columns">
<div class="ccq-text">

A team places a large `<script src="app.js"></script>` inside `<head>` without `defer` or `async`, and animates a banner by updating its CSS `top` property on every animation frame. What is the direct impact on the browser's Critical Rendering Path?

- <strong>A.</strong> HTML parsing pauses while the script downloads and executes, and animating `top` repeatedly triggers costly Layout reflows.
- <strong>B.</strong> The browser automatically defers the script to the end of the page, and animating `top` skips Layout to run directly on the GPU.
- <strong>C.</strong> CSSOM download waits until the script finishes running, and animating `top` triggers only color Paint without recalculating layout.
- <strong>D.</strong> The script runs in background `file://` mode automatically, and animating `top` mutates only the DOM without repainting pixels.

</div>
<div class="ccq-logo">
<div class="ccq-badge-card">
<div class="ccq-badge-icon">🙋</div>
<strong>CCQ 2</strong><br>
Critical Rendering Path<br>&amp; Performance<br>
<small>⏱️ Think solo for 60s</small>
</div>
</div>
</div>

<!--
CCQ 2 integrates script parsing semantics with rendering pipeline costs from Section 1.3. A plain `<script src="...">` tag without `defer` or `async` is parser-blocking: the HTML parser halts DOM construction until the script finishes fetching and executing (eliminating B and D). Meanwhile, browser preload scanners fetch stylesheets concurrently rather than waiting for scripts to finish (eliminating C). On the animation side, `top` is a geometric layout property, so modifying it every frame forces the engine to recompute Layout (Reflow), re-execute Paint, and Composite; replacing `top` with `transform: translateY(...)` bypasses Layout and Paint entirely on the GPU compositor thread. Hence A is the exact correct answer.
-->

---
<!-- header: 'Class Activity: Pair Discussion' -->

## Pair Discussion: Diagnosing a Broken E-Commerce Page

<div class="discussion-columns">
<div class="discussion-text">

<strong>Scenario</strong>: A shopper opens a product page and encounters three simultaneous bugs. Discuss with your partner for <strong>3 minutes</strong>: for each symptom, identify which DevTools panel to open first and the most likely root cause.

1. <strong>The product list stays blank</strong>, even though the site header and footer render normally.
2. <strong>After the hero banner loads</strong>, the "Add to Cart" button suddenly jumps downward, causing a misclick.
3. <strong>Clicking "Add to Cart" does nothing</strong>, with zero visual feedback on screen.

<br>
<strong>💡 Prompt</strong>: Map the three symptoms to <strong>HTTP status codes / CORS</strong>, <strong>Core Web Vitals (CLS)</strong>, and <strong>JS events / Console errors</strong>.

</div>
<div class="discussion-logo">
<div class="ccq-badge-card">
<div class="ccq-badge-icon">💬</div>
<strong>Pair Discussion</strong><br>
3 Minutes<br>
<small>Evidence before edits</small>
</div>
</div>
</div>

<!--
This pair discussion translates abstract protocol and rendering concepts into structured diagnostic reasoning. During debrief, emphasize three evidence-first workflows: (1) A blank product list inside an intact page shell proves the base HTML returned `200 OK`, pointing to an asynchronous API fetch failure; engineers should open the Network panel filtered by `Fetch/XHR` to spot `404`, `401`, `500`, or CORS errors. (2) A jumping button after an image appears is a classic Cumulative Layout Shift (CLS) failure; inspect the hero `<img>` in Elements or Lighthouse to verify whether intrinsic `width`/`height` attributes or CSS `aspect-ratio` were omitted. (3) An unresponsive button warrants checking Console for uncaught `TypeError` exceptions first, followed by Elements > Event Listeners and Network to confirm whether the `POST` request fired.
-->

---
<!-- header: 'Lab 01 Hands-on Preview' -->

## Lab 01: Hands-on with DevTools &amp; HTTP

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 🛠️ Four Hands-on Lab Tasks

1. <strong>Launch a Local HTTP Server</strong>: Serve the playground over <code>http://localhost</code> using Live Server or Python.
2. <strong>Dissect Live URLs</strong>: Enter URLs with query strings and fragments to observe real-time parsing via <code>URL</code> and <code>URLSearchParams</code>.
3. <strong>Inspect HTTP Status Codes</strong>: Simulate 200/301/400/401/404/500 responses and trigger real <code>fetch()</code> calls to inspect headers in DevTools <strong>Network</strong>.
4. <strong>Probe DOM &amp; Console</strong>: Resize the viewport, inspect live DOM updates via <strong>Elements</strong>, and trigger structured logs in <strong>Console</strong>.

</div>
<div class="card">

### 🔗 Lab Resources &amp; Live Playground

- [📖 Open Lab 01 Manual (`lab01_devtools_http.md`)](../../lab.html?file=LabDemo/u01_intro/lab01_devtools_http.md)
- [🧪 Launch Web &amp; Browser Anatomy Playground (`demo/index.html`)](../../LabDemo/u01_intro/demo/index.html)

### ✅ Self-Check Deliverables

- Identify `Status Code`, `Content-Type`, and the fragment-free `Request URL` in DevTools Network.
- Inspect a selected node via `$0` in Console and explain why `http://localhost` differs from `file://`.

</div>
</div>
</div>

<!--
Lab 01 pairs with the custom "Web & Browser Anatomy Playground" built strictly with modern vanilla web standards (semantic HTML5, CSS Custom Properties and Cascade Layers, `addEventListener`, `new URL()`, `URLSearchParams`, and `replaceChildren()`) with zero third-party frameworks. Students interactively dissect URLs, compare six essential HTTP status codes (200/301/400/401/404/500), and issue genuine `fetch()` requests so they can observe real HTTP headers, status lines, and live DOM mutations inside Chrome DevTools, turning Chapter 01 concepts into practical debugging habits.
-->

---
<!-- header: 'Reference Answers & Chapter Summary' -->

## Reference Answers &amp; Chapter Takeaways

<div class="card-deck">
<div class="two-columns">
<div class="card">

### ✔️ Concept Check Reference Answers

- <strong>CCQ 1 Answer: B</strong>
  - The <code>#reviews</code> fragment stays strictly client-side and is <strong>never sent to the server</strong>; <code>404 Not Found</code> (4xx family) means the server confirmed no resource exists at that path.
- <strong>CCQ 2 Answer: A</strong>
  - A plain <code>&lt;script&gt;</code> without <code>defer</code>/<code>async</code> blocks HTML parsing, and mutating geometric <code>top</code> every frame triggers repeated <strong>Layout ➔ Paint ➔ Composite</strong> cycles instead of GPU-only <code>transform</code>.

</div>
<div class="card">

### 🧭 Ch01 Mental Model &amp; Next Chapter

- <strong>Standards &amp; Layers</strong>: W3C / WHATWG / TC39 drive the Baseline Web; HTML = structure, CSS = presentation, JS = behavior.
- <strong>Network Contract</strong>: DNS ➔ TCP/TLS ➔ stateless HTTP Requests/Responses with safe/idempotent methods and status families.
- <strong>Rendering &amp; Verification</strong>: Optimize CRP and CWV, and verify both human and AI code empirically in DevTools.
- <strong>Up Next (Ch02)</strong>: Deep dive into <strong>Semantic HTML5, Native Forms &amp; Web Accessibility</strong>.

</div>
</div>
</div>

<!--
This closing slide consolidates both CCQ solutions and synthesizes Chapter 01 into an actionable engineering blueprint: ground every design in open standards and Separation of Concerns, reason rigorously about HTTP client-server contracts, build with the Critical Rendering Path and Core Web Vitals in mind, and rely on Chrome DevTools evidence to verify human-written and AI-assisted code alike. With this end-to-end foundation in place, Chapter 02 dives into the first architectural pillar: semantic HTML5 document structure, accessible native forms, and modern HTML elements.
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
