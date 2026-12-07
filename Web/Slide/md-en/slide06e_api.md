---
marp: true
theme: web-theme
_class: lead
paginate: true
html: true
header: 'Web Programming (Web) | Ch06 Web APIs'
footer: '[nlh·teach](https://nlhsueh.github.io/teach/) · [Web Programming (Web)](../../index.html) <span class="footer-nav-group"><a class="footer-ch-nav" href="slide05e_framework.html" title="Previous Chapter: Ch05 Frontend Frameworks" aria-label="Previous Chapter: Ch05 Frontend Frameworks">‹</a><a class="footer-ch-nav" href="slide07e_backend.html" title="Next Chapter: Ch07 Backend Architecture" aria-label="Next Chapter: Ch07 Backend Architecture">›</a></span>'
---

# Ch06 Web APIs, Contracts & Real-Time Communication
### RESTful Design, OpenAPI 3.1, CORS, HTTP Caching & Real-Time Protocols

Professor Nien-Lin Hsueh (薛念林 教授)
Department of Information Engineering and Computer Science, Feng Chia University

> This chapter establishes full-stack interface engineering fundamentals: resource-oriented REST design, HTTP idempotency and RFC 9457 error contracts, contract-first engineering with OpenAPI 3.1, browser Same-Origin Policy and CORS preflight handshakes, ETag caching, cursor pagination, rate limiting, and architectural trade-offs across GraphQL, SSE, and WebSocket.

<!--
Chapter 06 serves as the architectural bridge between modern frontend frameworks (Ch05) and backend service implementations (Ch07). In decoupled full-stack engineering, integration failures rarely stem from syntax bugs; they arise from ambiguous interface contracts, misused HTTP semantics, misconfigured cross-origin headers, uncached deep pagination, or mismatched real-time transport protocols. Aligned with IETF HTTP Semantics (RFC 9110), RFC 9457 Problem Details, OpenAPI 3.1 (JSON Schema 2020-12), and WHATWG Fetch/EventSource standards, this chapter uses a Campus Course Enrollment and Live Announcements API throughout both theory and Lab 06.
-->

---
<!-- _class: outline-slide -->
<!-- header: 'Chapter Outline' -->

## Chapter Outline

<div class="card-deck">
<div class="two-columns">
<div class="card">

### API Design, Contracts & Cross-Origin Security

- [**6.1 RESTful API Architecture & Design**](#3): Resource-oriented URIs, HTTP Safety & Idempotency matrix, Status Codes, RFC 9457 & Versioning
- [**6.2 Contract-First Engineering with OpenAPI 3.1**](#7): Decoupling teams, `openapi.yaml` anatomy & Spec-Driven AI development
- [**6.3 Same-Origin Policy (SOP) & CORS Deep Dive**](#10): Origin tuple `(scheme, host, port)`, Simple vs. Preflight `OPTIONS`, Credentials & `Vary: Origin`

</div>
<div class="card">

### Caching, Real-Time Web & Hands-on Lab

- [**6.4 HTTP Caching, Pagination & Rate Limiting**](#13): `Cache-Control`, `ETag` / `304` validation, Offset vs. Cursor pagination & `429` throttling
- [**6.5 Beyond REST: GraphQL & Real-Time Web**](#16): GraphQL trade-offs, Polling vs. **SSE** vs. **WebSocket** & AI LLM streaming
- [**6.6 Exercises, Lab 06 & Summary**](#20): Concept Checks (CCQ 1–2), CORS & Cache Debugging Clinic, Lab 06 & Reference Answers

</div>
</div>
<div class="callout">
🎯 <strong>Core Engineering Thread:</strong> <strong>Define the Contract First (OpenAPI 3.1) ➔ Leverage HTTP Semantics (Idempotency / RFC 9457 / ETag) ➔ Enforce Boundaries Server-Side (CORS / Rate Limits) ➔ Pick Protocols by Data Flow (REST / GraphQL / SSE / WebSocket)</strong>.
</div>
</div>

<!--
This 24-slide deck is structured into five technical modules plus a synthesis and lab module. Sections 6.1 through 6.3 establish contract discipline, HTTP correctness, and browser security boundaries so students can design machine-verifiable APIs and diagnose CORS failures systematically. Sections 6.4 through 6.6 address production scalability and real-time delivery—covering conditional caching, keyset pagination, rate limiting, and protocol trade-offs across GraphQL, SSE, and WebSocket—culminating in a zero-dependency Node.js and browser-simulated Lab 06 dashboard.
-->

---
<!-- header: '6.1 RESTful API Architecture & Design' -->

## 6.1 REST Architectural Constraints & Resource-Oriented URIs

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Core REST Constraints (Roy Fielding)

- **Stateless**: Every request carries all context and credentials; servers hold no per-client session state, enabling horizontal scaling.
- **Uniform Interface**: Resources are identified by URIs and manipulated through standard HTTP verbs and representations (JSON).
- **Cacheable**: Responses declare cacheability explicitly to reduce server load and network latency.
- **Layered System**: Clients transparently traverse CDNs, load balancers, and API gateways.

</div>
<div class="card">

### Resource Nouns vs. RPC Verb Anti-Patterns

| Intent | ❌ RPC Anti-Pattern | ✅ RESTful Resource URI |
| :--- | :--- | :--- |
| List items | `/api/getAllCourses` | `GET /api/courses?dept=IECS` |
| Read item | `/api/courseDetail?c=1` | `GET /api/courses/CS301` |
| Create | `/api/createEnroll` | `POST /api/enrollments` |
| Delete | `GET /api/delEnroll/1` | `DELETE /api/enrollments/1` |
| Sub-resource | `/api/studentCourses` | `GET /api/students/D1/enrollments` |

- Use <strong>plural lowercase nouns</strong> for collections; put filtering and sorting in query parameters.

</div>
</div>
<div class="callout">
💡 <strong>Orthogonal Design Principle:</strong> URIs name the <strong>target resource (noun)</strong>; HTTP methods express the <strong>intended operation (verb)</strong>.
</div>
</div>

<!--
REST (Representational State Transfer), formalized in Roy Fielding's 2000 dissertation, is an architectural style rather than a library or wire format. Its core strength lies in aligning application interfaces with HTTP's native semantics, caching layers, and intermediary infrastructure instead of tunneling arbitrary RPC commands over POST endpoints. Practical resource modeling uses plural nouns for collections (/api/courses), stable identifiers for single items (/api/courses/CS301), shallow hierarchical paths for ownership relationships (/api/students/{id}/enrollments), and query strings (?dept=IECS&limit=4) for filtering, projection, sorting, and pagination.
-->

---
<!-- header: '6.1 RESTful API Architecture & Design' -->

## 6.1 HTTP Methods: Safety & Idempotency Matrix

<div class="card-deck">
<div class="card">

| Method | Semantics | Safe? | Idempotent? | Cacheable? | Production Engineering Notes |
| :--- | :--- | :---: | :---: | :---: | :--- |
| **`GET`** | Retrieve resource | ✅ Yes | ✅ Yes | ✅ Yes | Never mutate server state or trigger side effects via `GET` |
| **`HEAD`** | Retrieve headers only | ✅ Yes | ✅ Yes | ✅ Yes | Probe resource existence, `ETag`, or content length |
| **`PUT`** | Full replacement | ❌ No | ✅ Yes | ❌ No | Replaying the full representation yields the same final state |
| **`DELETE`** | Remove resource | ❌ No | ✅ Yes | ❌ No | 2nd call returns `404`/`204`, yet final state ("absent") is identical |
| **`POST`** | Create / process | ❌ No | ❌ No | ⚠️ Rare | Blind retries create duplicates ➔ attach **`Idempotency-Key`** |
| **`PATCH`** | Partial update | ❌ No | ⚠️ Depends | ❌ No | `{"credits": 3}` is idempotent; `{"seats": -1}` is not |

</div>
<div class="callout">
🔑 <strong>Why Idempotency Matters on Unreliable Networks:</strong> Mobile handoffs and proxy timeouts inevitably trigger retries. For non-idempotent <code>POST</code> mutations (payments, course enrollments), clients attach a unique UUID in <code>Idempotency-Key</code> so servers safely deduplicate retries!
</div>
</div>

<!--
Under IETF RFC 9110 (HTTP Semantics), a method is Safe if it is semantically read-only—allowing crawlers, proxies, and browser prefetchers to invoke GET and HEAD without risking state corruption. A method is Idempotent if executing it once or N times leaves the server in the exact same resource state (even if the response code differs, such as 204 on the first DELETE and 404 on subsequent retries). Because distributed clients cannot distinguish a dropped request from a dropped response after a timeout, non-idempotent POST operations must adopt the Idempotency-Key pattern (standardized by payment APIs and IETF drafts) where the server caches and replays the original response for repeated keys.
-->

---
<!-- header: '6.1 RESTful API Architecture & Design' -->

## 6.1 Semantic Status Codes & RFC 9457 Problem Details

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Use Precise Status Codes (Never All `200`)

- **2xx Success**: `200 OK`, `201 Created` (with `Location` header), `204 No Content` (empty delete body).
- **3xx Redirect / Cache**: `304 Not Modified` (conditional cache hit).
- **4xx Client Errors**:
  - `400` malformed syntax, `422` semantic validation error
  - `401` unauthenticated (who are you?), `403` forbidden (no permission)
  - `404` missing resource, **`409 Conflict` (schedule clash / full seats)**
  - `429 Too Many Requests` (rate limit exceeded)
- **5xx Server Errors**: `500` internal bug, `502`/`503` upstream outage or overload.

</div>
<div class="card">

### RFC 9457 (`application/problem+json`)

```json
{
  "type": "https://api.fcu.edu.tw/problems/schedule-conflict",
  "title": "Course Schedule Conflict",
  "status": 409,
  "detail": "CS302 (Tue-02-04) conflicts with CS301.",
  "instance": "/api/enrollments",
  "errors": [
    { "field": "courseCode", "reason": "Time slot clash" }
  ]
}
```

- Standardized machine-readable error payload (superseding RFC 7807) for consistent client and observability handling.

</div>
</div>
</div>

<!--
Returning HTTP 200 OK for every response while burying failures inside { "ok": false, "errorCode": 1004 } undermines HTTP intermediaries: monitoring systems cannot track error budgets accurately, and proxies may mistakenly cache failure payloads. Well-engineered APIs pair accurate status codes (especially distinguishing 401 authentication failure from 403 authorization refusal, and using 409 Conflict for domain state collisions) with RFC 9457 Problem Details for HTTP APIs. Using Content-Type: application/problem+json with standard members (type, title, status, detail, instance) plus extension arrays like errors eliminates ad-hoc error parsing across microservices and frontend clients.
-->

---
<!-- header: '6.1 RESTful API Architecture & Design' -->

## 6.1 API Versioning & Ergonomics

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Comparing Versioning Strategies

| Strategy | Example | Engineering Trade-Offs |
| :--- | :--- | :--- |
| **URI Path** | `/api/v1/courses` | ✅ Explicit, easy routing & logging; mutates URI (most pragmatic) |
| **Header / Media Type** | `Accept: application/vnd.fcu.v2+json` | ✅ Preserves pure URIs; ⚠️ harder to test & inspect in browser |
| **Query Param** | `/api/courses?version=2` | ⚠️ Simple to add, but pollutes cache keys & business query params |

</div>
<div class="card">

### Four Rules of Backward-Compatible Evolution

- **Additive Changes First**: Adding optional fields is non-breaking; bump major versions (`v1 ➔ v2`) only when removing, renaming, or changing field types.
- **ISO 8601 UTC Timestamps**: Always serialize dates in UTC (`2026-09-01T01:30:00Z`) and localize on the client.
- **Consistent Naming**: Standardize JSON keys on `camelCase` across all endpoints with positive boolean flags (`isActive`).
- **Graceful Deprecation**: Emit `Deprecation` and `Sunset` HTTP headers to advertise end-of-life timelines cleanly.

</div>
</div>
</div>

<!--
Public and mobile-facing APIs cannot force all clients to upgrade simultaneously, making backward-compatible evolution far more valuable than frequent breaking version bumps. Teams should design clients to ignore unrecognized JSON properties while servers commit never to delete or alter the type of existing properties within a major version. Among versioning schemes, URI path versioning (/api/v1/...) remains the dominant pragmatic choice because load balancers, CDN routing rules, and access logs can partition traffic effortlessly without inspecting custom Accept headers. Standardizing timestamps to ISO 8601 UTC and emitting RFC 8594 Sunset headers further prevents subtle cross-timezone and migration failures.
-->

---
<!-- header: '6.2 Contract-First Engineering with OpenAPI 3.1' -->

## 6.2 Why Contract-First Decouples Frontend & Backend Teams

<div class="card-deck">
<div class="flow-strip">
<div class="flow-node"><strong>1. Design Review</strong>Align resources &amp; errors</div>
<div class="flow-arrow">➔</div>
<div class="flow-node"><strong>2. Freeze Contract</strong>Sign off <code>openapi.yaml</code></div>
<div class="flow-arrow">➔</div>
<div class="flow-node"><strong>3. Parallel Build</strong>FE uses Mock · BE implements</div>
<div class="flow-arrow">➔</div>
<div class="flow-node"><strong>4. Contract Tests</strong>Automated CI verification</div>
</div>
<div class="two-columns">
<div class="card">

### ❌ Code-First Bottlenecks

- **Serial Blocking**: Frontend engineers sit idle until backend controllers are coded and deployed to staging.
- **Silent Schema Drift**: Ad-hoc field renames (`course_id` ➔ `courseCode`) surface only on integration day.
- **Stale Documentation**: Hand-maintained wikis inevitably diverge from production code.

</div>
<div class="card">

### ✅ Contract-First Advantages

- **Single Source of Truth (SSOT)**: `openapi.yaml` lives in Git; every interface change undergoes Pull Request review.
- **True Decoupling**: Frontend integrates against a Mock Server on Day 1; backend languages can even be swapped (Ch07 Express ⇄ FastAPI) with zero frontend edits!
- **Machine-Verifiable**: Drives docs, type generation, validation, and tests automatically.

</div>
</div>
</div>

<!--
In multi-engineer web projects, ambiguity across the network boundary is a primary source of late-stage integration defects. Under a Code-First workflow, API shapes emerge incidentally from backend implementation details, forcing frontend developers to wait or build against brittle hardcoded fixtures. Contract-First (Design-First) elevates openapi.yaml to a version-controlled first-class artifact agreed upon before implementation starts. This enables true parallel execution—frontend teams immediately target contract-driven mocks while backend teams implement against the exact same schema—and establishes automated contract compliance checks in CI.
-->

---
<!-- header: '6.2 Contract-First Engineering with OpenAPI 3.1' -->

## 6.2 Anatomy of `openapi.yaml` (OpenAPI 3.1)

<div class="card-deck">
<div class="two-columns-64">
<div class="card">

### Campus Enrollment Contract (`LabDemo/u06_api/openapi.yaml`)

```yaml
openapi: 3.1.0
info:
  title: Campus Course Enrollment API
  version: 1.0.0
paths:
  /api/enrollments:
    post:
      operationId: createEnrollment
      requestBody:
        required: true
        content:
          application/json:
            schema: { $ref: '#/components/schemas/EnrollmentRequest' }
      responses:
        '201':
          headers: { Location: { schema: { type: string } } }
          content:
            application/json:
              schema: { $ref: '#/components/schemas/Enrollment' }
        '409':
          $ref: '#/components/responses/ProblemConflict'
```

</div>
<div class="card">

### Five Building Blocks & 3.1 Upgrades

- **`info` & `servers`**: Semantic API version and base URLs (local / staging / prod).
- **`paths`**: Endpoint URIs, HTTP verbs, `parameters` (query/path/header), and `responses`.
- **`components`**: Reusable `schemas`, shared `responses` (RFC 9457), and `securitySchemes`.
- **`$ref` Pointers**: Enforce DRY definitions across all operations.
- **OpenAPI 3.1 Milestone**: 100% aligned with **JSON Schema Draft 2020-12** (native `type: [string, 'null']` & `examples`).

</div>
</div>
</div>

<!--
The OpenAPI Specification (maintained by the Linux Foundation's OpenAPI Initiative) is the de facto language-agnostic standard for describing HTTP APIs. Whereas OpenAPI 3.0 relied on a custom JSON Schema subset requiring non-standard keywords such as nullable: true, OpenAPI 3.1 achieves full compatibility with JSON Schema Draft 2020-12, enabling native union type arrays (type: [string, 'null']), const assertions, and direct reuse with runtime validators like Ajv. Centralizing error definitions under components.responses (e.g., ProblemConflict) guarantees uniform RFC 9457 error shapes across dozens of endpoints.
-->

---
<!-- header: '6.2 Contract-First Engineering with OpenAPI 3.1' -->

## 6.2 Spec-Driven AI Development & Automation Pipeline

<div class="card-deck">
<div class="two-columns">
<div class="card">

### One `openapi.yaml` Powers the Whole Toolchain

| Generated Artifact | Ecosystem Tools | Engineering Payoff |
| :--- | :--- | :--- |
| **Interactive Docs** | Swagger UI / Scalar / Redoc | Live endpoint sandbox directly in browser |
| **Mock Server** | Prism / MSW / Built-in Sim | Realistic 200/304/409 testing from Day 1 |
| **Type-Safe Client** | `openapi-typescript` / Orval | Catch misspelled fields at compile time |
| **Contract Tests** | Schemathesis / Dredd / Node | CI enforces 100% response conformance |

</div>
<div class="card">

### 🤖 Spec-Driven AI Guardrail Loop

- **Why prompt-only API generation fails**:
  - Without a formal spec, LLMs drift across files (`seats` vs. `seatsLeft`) and invent inconsistent error payloads.
- **3-Step Spec-Driven AI Workflow**:
  1. **Architect freezes** `openapi.yaml` + `.agents/rules/api-contract.md`.
  2. **AI agent generates** server handlers, typed clients, and contract verification tests from the spec.
  3. **Automated test suite verifies** status codes, `ETag`, and RFC 9457—zero hallucinated fields!

</div>
</div>
</div>

<!--
Formal API contracts amplify AI-assisted engineering dramatically. Large language models excel at generating boilerplate handlers, typed fetch wrappers, and exhaustive boundary tests when anchored to an unambiguous machine-readable specification, but suffer from subtle cross-file schema drift when prompted with loose prose alone. By locking openapi.yaml and encoding non-negotiable guardrails in .agents/rules/api-contract.md, engineers shift from manual plumbing to architectural review—verifying AI-generated code deterministically against automated contract tests.
-->

---
<!-- header: '6.3 Same-Origin Policy (SOP) & CORS Deep Dive' -->

## 6.3 Same-Origin Policy (SOP) & Origin Tuple

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Same-Origin Policy (SOP) Fundamentals

- **Security Mission**: Prevents a malicious page (`evil.example`) from silently invoking `fetch()` with your active session cookies to read private banking or university portal data (`portal.fcu.edu.tw`).
- **Browser-Enforced Boundary**: `curl`, Postman, and backend-to-backend HTTP clients **do not enforce SOP or CORS**.
- **Strict Origin Tuple**: Two URLs are same-origin if and only if **`(scheme, host, port)`** match identically!

</div>
<div class="card">

### Origin Comparison (Base: `https://api.fcu.edu.tw:443/v1`)

| Target URL | Same Origin? | Reason |
| :--- | :---: | :--- |
| `https://api.fcu.edu.tw/v2/courses` | ✅ Yes | Same scheme, host & default port `443` (path ignored) |
| `http://api.fcu.edu.tw/v1` | ❌ Cross | Scheme differs (`http` vs. `https`) |
| `https://portal.fcu.edu.tw/v1` | ❌ Cross | Host subdomain differs (`portal` vs. `api`) |
| `https://api.fcu.edu.tw:3060/v1` | ❌ Cross | Port differs (`3060` vs. `443`) |

</div>
</div>
<div class="callout">
⚠️ <strong>Crucial Nuance:</strong> SOP blocks cross-origin JavaScript from <strong>reading</strong> the response, yet a simple cross-origin write request may still reach the server—which motivates CSRF defenses in Chapter 09.
</div>
</div>

<!--
Defined by RFC 6454 and the WHATWG HTML Standard, the Same-Origin Policy (SOP) is the foundational isolation boundary of the web security model. Origin equivalence requires an exact match across the 3-tuple (scheme, host, port); paths and query strings are irrelevant. In modern local development, running a frontend dev server on http://localhost:8080 while calling an API on http://localhost:3060 constitutes a cross-origin request because the ports differ. Crucially, SOP is enforced solely by web browsers—explaining why an endpoint can succeed in curl yet fail inside browser JavaScript.
-->

---
<!-- header: '6.3 Same-Origin Policy (SOP) & CORS Deep Dive' -->

## 6.3 CORS Flow: Simple Requests vs. Preflight `OPTIONS`

<div class="card-deck">
<div class="flow-strip">
<div class="flow-node"><strong>1. Preflight Check</strong><code>OPTIONS /api/enrollments</code><br>Sends <code>Origin</code> + requested method/headers</div>
<div class="flow-arrow">➔</div>
<div class="flow-node"><strong>2. Server Approval (204)</strong>Returns <code>Allow-Origin</code> / <code>Methods</code><br><code>Allow-Headers</code> + <code>Max-Age</code></div>
<div class="flow-arrow">➔</div>
<div class="flow-node"><strong>3. Actual Request</strong><code>POST /api/enrollments</code><br>Sent only after preflight passes</div>
</div>
<div class="two-columns">
<div class="card">

### What Triggers a Preflight `OPTIONS`?

**Any** of the following triggers an automatic preflight:
- Methods other than `GET` / `HEAD` / `POST` (e.g., **`PUT`, `PATCH`, `DELETE`**).
- `Content-Type: application/json` (only `text/plain`, `form-urlencoded`, and `multipart/form-data` skip preflight).
- Non-safelisted headers (**`Authorization`, `Idempotency-Key`, `X-Client-Lab`**).

</div>
<div class="card">

### Essential Server CORS Response Headers

```http
Access-Control-Allow-Origin: http://localhost:8080
Access-Control-Allow-Methods: GET, POST, DELETE, OPTIONS
Access-Control-Allow-Headers: Content-Type, Idempotency-Key, X-Client-Lab
Access-Control-Expose-Headers: ETag, Location, Retry-After
Access-Control-Max-Age: 600
Vary: Origin
```

- Without `Expose-Headers`, JS cannot read cross-origin `ETag`!

</div>
</div>
</div>

<!--
Cross-Origin Resource Sharing (CORS), specified in the WHATWG Fetch Standard, allows servers to opt into controlled cross-origin access via HTTP response headers. For modern REST mutations carrying application/json payloads, Authorization tokens, or non-simple verbs like DELETE and PUT, the browser automatically issues an unauthenticated OPTIONS preflight carrying Access-Control-Request-Method and Access-Control-Request-Headers before transmitting the real request. Servers reply 204 No Content with Access-Control-Max-Age (e.g., 600s) to cache preflight decisions and avoid extra round-trip latency. Moreover, browsers restrict JavaScript access to only seven CORS-safelisted response headers by default; exposing ETag, Location, or Retry-After requires listing them explicitly in Access-Control-Expose-Headers.
-->

---
<!-- header: '6.3 Same-Origin Policy (SOP) & CORS Deep Dive' -->

## 6.3 CORS Credentials Pitfall, `Vary: Origin` & Server Fixes

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 🚨 Two Classic Production Pitfalls

1. **Credentials Forbid Wildcard `*`**:
   - When `fetch(url, { credentials: 'include' })` sends cookies, returning `Access-Control-Allow-Origin: *` alongside `Access-Control-Allow-Credentials: true` is **strictly rejected by browsers**!
   - ✅ Validate against an allowlist and echo the <strong>exact single origin</strong>.
2. **Dynamic `Origin` Without `Vary: Origin`**:
   - Shared CDN/proxy caches may serve Origin A's cached `Allow-Origin: A` header to Origin B, causing intermittent CORS outages!

</div>
<div class="card">

### Why Fixing CORS Belongs on the Server/Proxy

- ❌ **`mode: 'no-cors'` is NOT a fix**: Blocks `application/json` and custom headers, returning an unreadable **Opaque Response** (`status === 0`).
- ❌ **Clients cannot strip or spoof `Origin`** (browser-protected Forbidden Header).
- ✅ **Three Proper Engineering Solutions**:
  1. **Server-side CORS allowlist** (standard for public/partner APIs).
  2. **Same-Origin Reverse Proxy**: Vite Dev Proxy locally; Nginx `/api` proxy in production.
  3. **BFF (Backend for Frontend)** aggregating third-party APIs server-side.

</div>
</div>
<div class="callout-warn callout">
🛡️ <strong>Security Red Line:</strong> Never blindly reflect <code>req.headers.origin</code> with <code>Access-Control-Allow-Credentials: true</code> without strict allowlist validation—doing so exposes authenticated user data to every site on the Internet!
</div>
</div>

<!--
Two recurring CORS failure modes plague production deployments. First, combining credentials: 'include' with Access-Control-Allow-Origin: * is forbidden by the Fetch specification to prevent accidental credential exposure; yet blindly echoing any incoming Origin header while enabling credentials creates an equally severe cross-origin data theft vulnerability (CWE-942). Servers must check the incoming Origin against an explicit allowlist. Second, whenever Access-Control-Allow-Origin varies per request, omitting Vary: Origin causes intermediary CDNs to poison cross-origin cache entries. Finally, developers must internalize that client-side hacks like mode: 'no-cors' yield opaque, unreadable responses; legitimate fixes always live in the backend CORS middleware or a reverse proxy.
-->

---
<!-- header: '6.4 HTTP Caching, Pagination & Rate Limiting' -->

## 6.4 HTTP Freshness Caching (`Cache-Control` Directives)

<div class="card-deck">
<div class="card">

### `Cache-Control` Engineering Decision Table

| Directive Combination | Caching Semantics & Scope | Ideal Use Case |
| :--- | :--- | :--- |
| `public, max-age=31536000, immutable` | Browser + CDN cache for 1 year, no revalidation | Content-hashed static assets (`app.8a2f.js`) |
| `public, max-age=5, must-revalidate` | Fresh for 5s; must revalidate with origin after expiry | Frequently read course catalog, product lists |
| **`no-cache`** | **May store**, but **must revalidate (`ETag`)** before reuse | `index.html`, freshness-critical JSON APIs |
| **`no-store`** | Strictly forbids any browser or proxy storage | Personal data, bank statements, auth tokens |
| `private, max-age=60` | User's browser only; shared CDNs forbidden | Authenticated user profile or personal schedule |
| `max-age=10, stale-while-revalidate=60` | Serve stale instantly for 60s while refreshing in background | News feeds, analytics dashboards (low latency) |

</div>
<div class="callout">
💡 <strong>Common Naming Trap:</strong> <code>Cache-Control: no-cache</code> does <strong>NOT</strong> disable caching—it means "<strong>revalidate before reuse</strong>." Use <code>no-store</code> to forbid storing sensitive responses completely!
</div>
</div>

<!--
HTTP Caching (RFC 9111) separates caching into Freshness (reusing stored responses without contacting the origin) and Validation (confirming whether a stale copy is still current). A frequent source of production bugs is misinterpreting no-cache as disabling storage; in reality, no-cache permits storage while requiring conditional revalidation (typically via ETag) on every request, whereas no-store forbids storing any representation on disk or memory. Meanwhile, stale-while-revalidate (RFC 5861) decouples user-perceived latency from origin fetch time by returning a slightly stale cached copy instantaneously and updating the cache asynchronously in the background.
-->

---
<!-- header: '6.4 HTTP Caching, Pagination & Rate Limiting' -->

## 6.4 Validation Caching: `ETag` + `If-None-Match` ➔ `304`

<div class="card-deck">
<div class="flow-strip">
<div class="flow-node"><strong>1. Initial Request</strong><code>GET /api/courses</code><br>No local cache yet</div>
<div class="flow-arrow">➔</div>
<div class="flow-node"><strong>2. 200 OK + ETag</strong><code>ETag: "9a7e2c10"</code><br>Full JSON body (4 KB)</div>
<div class="flow-arrow">➔</div>
<div class="flow-node"><strong>3. Revalidate</strong><code>If-None-Match: "9a7e2c10"</code><br>Ask if data changed</div>
<div class="flow-arrow">➔</div>
<div class="flow-node"><strong>4. 304 Cache Hit</strong><code>304 Not Modified</code><br><strong>0 bytes body</strong> saved!</div>
</div>
<div class="two-columns">
<div class="card">

### `ETag` vs. `Last-Modified`

- **Strong ETag (`"9a7e..."`)**: Guarantees byte-for-byte equivalence (e.g., SHA-256 digest of serialized JSON).
- **Weak ETag (`W/"9a7e..."`)**: Semantic equivalence (ignores gzip framing or trivial whitespace).
- **Why prefer `ETag`?**: `Last-Modified` / `If-Modified-Since` has only **1-second resolution**, missing rapid sub-second updates; when both are sent, `If-None-Match` takes precedence per RFC 9110.

</div>
<div class="card">

### Server Pattern (`LabDemo/u06_api/server.mjs`)

```javascript
const serialized = JSON.stringify(bodyObj);
const etag = computeSha256Etag(serialized);

if (req.headers['if-none-match'] === etag) {
  res.writeHead(304, { ETag: etag, Vary: 'Origin' });
  return res.end(); // Empty body, instant bandwidth win
}
res.writeHead(200, {
  'Content-Type': 'application/json',
  ETag: etag,
  'Cache-Control': 'public, max-age=5, must-revalidate',
});
res.end(serialized);
```

</div>
</div>
</div>

<!--
Conditional validation caching excels on read-heavy dynamic APIs whose underlying records mutate intermittently, such as course catalogs or configuration endpoints. By hashing the serialized representation into an ETag and matching incoming If-None-Match headers, servers short-circuit unchanged responses with 304 Not Modified and an empty body—saving mobile bandwidth and client JSON parsing overhead. Whenever an enrollment changes remaining seat counts, the ETag digest changes automatically and triggers a fresh 200 OK payload. Beyond caching, ETags also pair with If-Match on PUT/PATCH requests to enforce Optimistic Concurrency Control, returning 412 Precondition Failed if another writer updated the record concurrently.
-->

---
<!-- header: '6.4 HTTP Caching, Pagination & Rate Limiting' -->

## 6.4 Pagination (Offset vs. Cursor) & Rate Limiting (`429`)

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Offset vs. Cursor (Keyset) Pagination

| Dimension | Offset (`?page=500&limit=20`) | Cursor (`?cursor=CS301&limit=20`) |
| :--- | :--- | :--- |
| **DB Query** | `LIMIT 20 OFFSET 9980` | `WHERE code > 'CS301' LIMIT 20` |
| **Deep Pages** | ❌ `O(Offset + Limit)` linear scan | ✅ `O(log N + Limit)` index seek |
| **Live Drift** | ❌ Duplicate or skipped rows | ✅ Stable cursor, zero drift |
| **Random Jump** | ✅ Jump directly to page 12 | ❌ Sequential / infinite scroll only |

</div>
<div class="card">

### Rate Limiting & `429 Too Many Requests`

- **Goal**: Mitigate credential stuffing, scraping, and noisy-neighbor exhaustion.
- **Core Algorithms**:
  - **Token Bucket**: Allows controlled short bursts while enforcing average rate.
  - **Sliding Window**: Prevents 2× traffic spikes across fixed window boundaries.
- **Standard Contract**:
  - Status **`429 Too Many Requests`** + RFC 9457 body
  - **`Retry-After: 15`** (seconds or HTTP-date)
  - `X-RateLimit-Limit` / `X-RateLimit-Remaining`

</div>
</div>
<div class="callout">
🎯 <strong>Client Resilience:</strong> Upon receiving <code>429</code> or <code>503</code>, honor <code>Retry-After</code> and apply <strong>Exponential Backoff with Jitter</strong> to prevent synchronized retry storms (thundering herd).
</div>
</div>

<!--
Unbounded collection endpoints invite memory exhaustion and slow queries. While Offset pagination is straightforward for small admin tables requiring page-number jumps, deep offsets force databases to scan and discard O(Offset) rows before returning the requested slice, and concurrent insertions shift row positions (Page Drift), causing users to see duplicate or missing items. Cursor (Keyset) pagination anchors queries to an indexed sort key, achieving consistent O(log N) performance and immunity to live drift. Complementing pagination, rate limiting via Token Bucket or Sliding Window algorithms—signaled through HTTP 429 and Retry-After—protects backend capacity against abuse and retry cascades.
-->

---
<!-- header: '6.5 Beyond REST: GraphQL & Real-Time Web' -->

## 6.5 Beyond REST: GraphQL Paradigm & Trade-Offs

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Solving Over-Fetching & Under-Fetching

- **Over-fetching**: Mobile UI needs only `code` & `seatsLeft`, but REST returns 30 unused fields.
- **Under-fetching**: Rendering a dashboard requires 3–5 chained REST round-trips.

```graphql
query StudentDashboard($sid: ID!) {
  student(id: $sid) {
    name
    enrollments {
      course { code title seatsLeft }
    }
  }
}
```

</div>
<div class="card">

### Engineering Trade-Offs (No Silver Bullet)

- **Loss of Native HTTP Caching**: Queries flow through one `POST /graphql` endpoint, bypassing URL-keyed CDN & `ETag` caches (mitigated via Persisted Queries).
- **N+1 Query Explosion**: Nested resolvers easily trigger hundreds of DB queries unless batched via **DataLoader**.
- **Query Complexity DoS**: Deeply nested recursive queries can exhaust CPU unless depth & cost limits are enforced.
- **Verdict**: Great for multi-client graph views; standard CRUD & cacheable APIs still favor REST.

</div>
</div>
</div>

<!--
GraphQL, created at Meta in 2012 and open-sourced in 2015, models domain data as a strongly typed graph and lets clients specify the exact field projection needed in a single round-trip. This solves REST's over-fetching and under-fetching pain points when diverse clients (Web, iOS, Android) consume deeply nested views. However, GraphQL shifts significant operational responsibility into the application layer: teams give up free HTTP-level caching, standard status-code observability, and trivial per-endpoint rate limiting, while taking on N+1 batching (DataLoader) and query depth/cost analysis to prevent denial-of-service attacks.
-->

---
<!-- header: '6.5 Beyond REST: GraphQL & Real-Time Web' -->

## 6.5 Real-Time Web Spectrum: Polling vs. SSE vs. WebSocket

<div class="card-deck">
<div class="card">

| Dimension | Short Polling | Long Polling | **SSE (`EventSource`)** | **WebSocket (`wss://`)** |
| :--- | :--- | :--- | :--- | :--- |
| **Direction** | Client-pulled timer | Held HTTP pull | **Server ➔ Client (Unidirectional)** | **Full-Duplex Bidirectional** |
| **Transport** | Standard HTTP | Standard HTTP | **Standard HTTP (`text/event-stream`)** | HTTP `101` Upgraded TCP |
| **Payload** | Any | Any | UTF-8 text stream | Text & Binary frames |
| **Reconnect** | Next timer tick | Manual re-issue | ✅ **Built-in + `Last-Event-ID`** | ❌ Manual heartbeat & retry |
| **Proxy / H2** | Highest | High | ✅ **HTTP/2 multiplexing ready** | ⚠️ Sticky proxy/upgrade config |
| **Best Fit** | 30s status check | Legacy fallback | **AI streaming**, feeds, dashboards | Chat, multiplayer, collab docs |

</div>
<div class="callout">
💡 <strong>Pragmatic Rule of Thumb:</strong> When clients only need <strong>live server push + occasional REST POST mutations</strong>, choose lightweight HTTP-native <strong>SSE</strong> instead of maintaining stateful WebSocket fleets!
</div>
</div>

<!--
Standard HTTP request-response cannot initiate server-to-client delivery. Short Polling wastes bandwidth and server cycles on empty responses, while Long Polling reduces idle chatter at the expense of repeated request setup. Modern real-time web systems center on Server-Sent Events (SSE) and WebSocket. A common architectural misconception is reaching for WebSocket whenever "real-time" is mentioned; in practice, SSE runs over ordinary HTTP/HTTPS, passes seamlessly through corporate proxies and load balancers, multiplexes efficiently over HTTP/2 (eliminating HTTP/1.1's 6-connection-per-origin limit), and ships with native auto-reconnection plus Last-Event-ID replay.
-->

---
<!-- header: '6.5 Beyond REST: GraphQL & Real-Time Web' -->

## 6.5 SSE (`EventSource`) Anatomy & AI LLM Token Streaming

<div class="card-deck">
<div class="two-columns">
<div class="card">

### SSE Wire Format (`Content-Type: text/event-stream`)

```text
retry: 3000

id: 42
event: seat-update
data: {"courseCode":"CS301","seatsLeft":2}

: keep-alive 2026-09-01T02:00:00Z
```

- Frames end with a blank line `\n\n`; colon-prefixed lines (`: ...`) act as keep-alive comments for proxies.
- On reconnect, browsers automatically send **`Last-Event-ID: 42`** so servers replay missed events!

</div>
<div class="card">

### Browser `EventSource` & AI Token Streaming

```javascript
const es = new EventSource('http://localhost:3060/api/events');
es.addEventListener('seat-update', (evt) => {
  const payload = JSON.parse(evt.data);
  updateCourseSeats(payload.courseCode, payload.seatsLeft);
});
```

- **Why do ChatGPT / Gemini stream tokens over SSE?**
  - One user prompt ➔ **unidirectional token stream** from the LLM server (often consumed via `fetch()` `POST` + `ReadableStream` SSE parsing to carry JSON bodies & auth headers).
  - Zero WebSocket state-machine overhead!

</div>
</div>
</div>

<!--
Defined in the WHATWG HTML Living Standard, Server-Sent Events use an ultra-simple plain-text wire framing over an open HTTP response with Content-Type: text/event-stream and Cache-Control: no-cache. Events carry id, event, data, and retry fields terminated by double newlines. An important production nuance explains modern Generative AI interfaces: because the native EventSource constructor only issues GET requests without custom Authorization headers, LLM APIs (OpenAI, Gemini) emit standard SSE text/event-stream responses to POST requests, which browsers consume incrementally via fetch(), response.body.getReader(), and TextDecoder({ stream: true })—retaining HTTP compatibility and horizontal scalability without WebSocket complexity.
-->

---
<!-- header: '6.5 Beyond REST: GraphQL & Real-Time Web' -->

## 6.5 WebSocket (`101 Upgrade`) & Protocol Selection Matrix

<div class="card-deck">
<div class="two-columns">
<div class="card">

### WebSocket Handshake & Full-Duplex Lifecycle

1. **HTTP Upgrade Request**: Client sends `GET /chat` with `Upgrade: websocket`, `Connection: Upgrade`, and `Sec-WebSocket-Key`.
2. **Protocol Switch**: Server replies **`101 Switching Protocols`**, promoting the TCP socket to a **low-latency bidirectional frame channel** (`ws://` / TLS `wss://`).
3. **Scaling Reality**: Persistent connections are **stateful**—scaling horizontally across nodes requires pub/sub backplanes (e.g., Redis Pub/Sub) and application-level Ping/Pong heartbeats.

</div>
<div class="card">

### Full-Stack Protocol Selection Decision Matrix

| Workload Characteristics | Recommended Choice | Core Rationale |
| :--- | :---: | :--- |
| Standard CRUD, cacheable public API | **REST + OpenAPI** | Native HTTP caching, universal tooling |
| Multi-client nested graph views | **GraphQL** | Eliminates over/under-fetching across apps |
| Alerts, seat feeds, AI token streams | **SSE** | Lightweight push, auto-reconnect & replay |
| Chat, collab whiteboards, live games | **WebSocket** | Sub-50ms bidirectional & binary frames |

</div>
</div>
</div>

<!--
WebSocket (RFC 6455) upgrades an HTTP connection via status 101 Switching Protocols into a full-duplex framed TCP stream with as little as 2 to 14 bytes of per-message framing overhead. It is the right tool when both client and server transmit high-frequency messages or binary payloads simultaneously. However, stateful WebSocket servers introduce operational overhead when scaling horizontally (explored further in Chapter 08), requiring sticky routing or a distributed message broker such as Redis Pub/Sub to fan out messages across instances. Production web architectures frequently combine protocols: REST for core CRUD, SSE for live notifications/AI output, and WebSocket strictly where true bidirectional interactivity demands it.
-->

---
<!-- header: '6.6 Exercises, Lab 06 & Summary' -->

## Concept Check Question (CCQ 1)

<div class="ccq-columns">
<div class="ccq-text">

In a campus course enrollment API, a student submits `POST /api/enrollments`, but a brief Wi-Fi drop prevents the response from arriving. Which API design best adheres to REST and modern HTTP standards to prevent duplicate seat deductions on retry while reporting a schedule clash cleanly?

- **A.** Switch enrollment submission to a `GET` query URL, and always return `200 OK` with `{ "error": true }` on schedule clashes.
- **B.** Require an `Idempotency-Key` header on `POST` for safe retries, and return `409 Conflict` with RFC 9457 `application/problem+json`.
- **C.** Rely on `POST` being naturally idempotent to resend freely, and return `500 Internal Server Error` to force a full page reload.
- **D.** Encode enrollment state in query parameters on `PATCH`, and return `404 Not Found` with a custom error code in response headers.

</div>
<div class="ccq-logo">
<div class="ccq-badge-card">
<div class="ccq-badge-icon">🧭</div>
<strong>CCQ 1</strong><br>
HTTP Idempotency<br>
Idempotency-Key<br>
RFC 9457 &amp; Status Codes
</div>
</div>
</div>

<!--
This question evaluates mastery of HTTP method safety/idempotency, retry deduplication, and RFC 9457 error modeling. Option A violates GET's read-only safety guarantee and hides errors behind HTTP 200 OK. Option C erroneously assumes POST is natively idempotent and misclassifies a domain schedule conflict as a 500 server crash. Option D misuses query parameters on PATCH and conflates a state conflict with 404 Not Found. Only Option B pairs Idempotency-Key retry protection on POST with semantic 409 Conflict and RFC 9457 application/problem+json. Correct answer: B.
-->

---
<!-- header: '6.6 Exercises, Lab 06 & Summary' -->

## Concept Check Question (CCQ 2)

<div class="ccq-columns">
<div class="ccq-text">

A frontend at `https://portal.fcu.edu.tw` sends a cross-origin request to `https://api.fcu.edu.tw/api/enrollments` with `Content-Type: application/json`, custom header `X-Client-Lab`, and `credentials: 'include'`, but the browser blocks it. Which diagnosis and server configuration is completely correct?

- **A.** Add `mode: 'no-cors'` in frontend `fetch()` to skip preflight, and configure the server to return `Access-Control-Allow-Origin: *`.
- **B.** Approve the `OPTIONS` preflight server-side with an allowlisted exact `Origin`, `Access-Control-Allow-Credentials: true`, allowed headers, and `Vary: Origin`.
- **C.** Return `Access-Control-Allow-Origin: *` together with `Access-Control-Allow-Credentials: true` on the server to bypass `OPTIONS` preflight checks.
- **D.** Strip the `Origin` header in frontend JavaScript to avoid SOP checks, and return `304 Not Modified` so the browser reuses cached data.

</div>
<div class="ccq-logo">
<div class="ccq-badge-card">
<div class="ccq-badge-icon">🛡️</div>
<strong>CCQ 2</strong><br>
CORS Preflight<br>
Credentials Rule<br>
Vary: Origin Caching
</div>
</div>
</div>

<!--
This question tests four interlocking CORS rules. Because the request carries application/json, a custom X-Client-Lab header, and credentials: 'include', the browser enforces an OPTIONS preflight and forbids wildcard origin grants. Option A fails because mode: 'no-cors' disallows JSON/custom headers and yields an unreadable opaque response. Option C violates the Fetch spec's ban on pairing Access-Control-Allow-Origin: * with Access-Control-Allow-Credentials: true. Option D is impossible because Origin is a browser-enforced Forbidden Header that JavaScript cannot strip. Only Option B correctly approves OPTIONS preflight with an allowlisted exact Origin, credentials permission, allowed headers, and Vary: Origin to prevent CDN cache poisoning. Correct answer: B.
-->

---
<!-- header: '6.6 Exercises, Lab 06 & Summary' -->

## Pair Debugging Clinic: CORS & Cache Failures

<div class="discussion-columns">
<div class="discussion-text">

In pairs, take <strong>4 minutes</strong> to diagnose these <strong>3 realistic production API failures</strong> and name the exact server-side header fix for each:

1. **Failure 1: `curl` Succeeds, Browser `POST` Fails**
   - Frontend sends `POST /api/enrollments` with `X-Client-Lab: u06`. Server responds with `Access-Control-Allow-Headers: Content-Type`, and the browser aborts the request.
2. **Failure 2: Random Cross-Site CORS Errors After Enabling CDN**
   - Backend dynamically echoes allowlisted origins in `Access-Control-Allow-Origin`, but omits `Vary`. Site B occasionally receives Site A's cached response and fails CORS!
3. **Failure 3: `ETag` Is Always `null` in JS, Zero `304` Hits**
   - Cross-origin `GET /api/courses` clearly shows `ETag` in DevTools Network, yet `res.headers.get('etag')` in browser JS always returns `null`!

</div>
<div class="discussion-logo">
<div class="ccq-badge-card">
<div class="ccq-badge-icon">🩺</div>
<strong>API Clinic</strong><br>
4-Min Challenge<br>
Diagnose 3 Real Bugs<br>
Prescribe HTTP Fixes
</div>
</div>
</div>

<!--
This debugging clinic mirrors three high-frequency production incidents involving HTTP headers across browser and proxy boundaries: (1) curl ignores CORS, whereas the browser issues an OPTIONS preflight for the non-safelisted X-Client-Lab header—requiring the server to whitelist X-Client-Lab in Access-Control-Allow-Headers; (2) dynamic Access-Control-Allow-Origin responses without Vary: Origin cause shared CDNs to serve one origin's headers to another, producing elusive intermittent failures; and (3) ETag is not among the seven CORS-safelisted response headers, so JavaScript reads null unless the server explicitly sends Access-Control-Expose-Headers: ETag. Students can reproduce and inspect these directly in Lab 06 via the server.mjs clinic bug mode.
-->

---
<!-- header: '6.6 Exercises, Lab 06 & Summary' -->

## Lab 06 Preview: OpenAPI, CORS, ETag & SSE Dashboard

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Dual-Mode Project (Zero `npm install`)

- 📖 **Lab Manual**: [Lab 06 REST, CORS & SSE Guide](../../lab.html?file=LabDemo/u06_api/lab06_rest_cors_sse.md)
- 🚀 **Live Demo**: [API Contract & SSE Dashboard](../../LabDemo/u06_api/demo/index.html)

| Module | Chapter 06 Standards Applied |
| :--- | :--- |
| **`openapi.yaml`** | OpenAPI 3.1 catalog, pagination & RFC 9457 contract |
| **`server.mjs`** | Zero-dep Node.js HTTP/SSE server (with `--clinic-bug`) |
| **ETag 304 Lab** | `If-None-Match` ➔ `304` hit & auto-invalidation on write |
| **SSE Live Feed** | `EventSource` seat pushes & `Last-Event-ID` replay |

</div>
<div class="card">

### Hands-on Verification & AI Spec Workflow

1. **Run Real Local Server**: Start `node server.mjs` (`:3060`) and open the UI from `:8080` to inspect live CORS preflights (when offline or on GitHub Pages, the dashboard automatically switches to a spec-faithful **In-Browser Simulator**).
2. **Test RFC 9457 & Idempotency**: Enroll in clashing `CS302` (`409`); generate an `Idempotency-Key` and submit `SE310` twice to observe safe replay.
3. **CORS Clinic**: Run `node server.mjs --clinic-bug` and diagnose blocked headers in DevTools.
4. **🤖 Spec-Driven AI**: Feed `openapi.yaml` to Antigravity to generate automated contract tests.

</div>
</div>
</div>

<!--
Lab 06 balances authentic network-level inspection with frictionless classroom accessibility. Running node server.mjs (with zero external npm dependencies) launches a full OpenAPI 3.1-compliant HTTP and SSE server on port 3060; serving the demo UI from port 8080 lets students observe real cross-origin OPTIONS preflight handshakes, 304 Not Modified empty bodies, 429 Retry-After headers, and live text/event-stream frames in Chrome DevTools. Whenever the local server is unavailable—such as viewing the course site directly on GitHub Pages—the frontend probes /api/health with AbortSignal.timeout(1200) and falls back seamlessly to an interactive in-browser simulator implementing the identical contract.
-->

---
<!-- header: '6.6 Exercises, Lab 06 & Summary' -->

## Reference Answers & Chapter Takeaways

<div class="card-deck">
<div class="two-columns">
<div class="card">

### CCQ & Debugging Clinic Solutions

- **CCQ 1 Answer: B**
  - `POST` is not natively idempotent—use `Idempotency-Key` for safe retries; schedule clashes map to `409 Conflict` + RFC 9457 `application/problem+json`.
- **CCQ 2 Answer: B**
  - Approve `OPTIONS` preflight server-side with an allowlisted exact `Origin`, `Access-Control-Allow-Credentials: true`, allowed headers, and `Vary: Origin`.
- **API Clinic 3 Server Header Fixes**
  1. Add `X-Client-Lab` to `Access-Control-Allow-Headers`;
  2. Always pair dynamic `Allow-Origin` with `Vary: Origin`;
  3. Add `Access-Control-Expose-Headers: ETag`.

</div>
<div class="card">

### Ch06 Web API Engineering Takeaways

- **REST Semantics**: Noun URIs, safe/idempotent verbs + `Idempotency-Key`, exact status codes, and RFC 9457 errors.
- **Contract-First Discipline**: Freeze `openapi.yaml` before coding so frontend, backend, and AI agents share one source of truth (powering Ch07's dual backends!).
- **HTTP Platform Leverage**: `Cache-Control` + `ETag` `304`, Cursor pagination, and `429` throttling.
- **Right Protocol for the Flow**: REST for CRUD, GraphQL for multi-client graphs, SSE for server push & AI streams, WebSocket for high-frequency bidirectional channels.

</div>
</div>
</div>

<!--
This closing slide consolidates the reference answers for CCQ 1, CCQ 2, and the Pair Debugging Clinic alongside four enduring API engineering principles. The OpenAPI 3.1 contract and HTTP communication semantics mastered here flow directly into Chapter 07 (Backend Paradigms, Dual APIs with Express and FastAPI, and Authentication), where two distinct backend languages implement the identical interface contract with zero frontend code changes, and then expand into scalable caching architectures (Ch08) and defense-in-depth web security (Ch09).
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
