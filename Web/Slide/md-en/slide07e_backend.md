---
marp: true
theme: web-theme
_class: lead
paginate: true
html: true
header: 'Web Programming (Web) | Ch07 Backend Architecture'
footer: '[nlh·teach](https://nlhsueh.github.io/teach/) · [Web Programming (Web)](../../index.html) <span class="footer-nav-group"><a class="footer-ch-nav" href="slide06e_api.html" title="Previous Chapter: Ch06 Web APIs" aria-label="Previous Chapter: Ch06 Web APIs">‹</a></span>'
---

# Ch07 Backend Paradigms, Dual APIs (Express & FastAPI) & Auth
### 後端架構典範、雙語言 API 實戰與身分驗證

Professor Nien-Lin Hsueh (薛念林 教授)
Department of Information Engineering and Computer Science, Feng Chia University

> This chapter builds a systems-oriented backend engineering mental model: comparing full-stack monoliths (Django) against API-first micro-frameworks, implementing clean layered architecture side-by-side in **Node.js (Express) ⇄ Python (FastAPI)** under one API contract, and mastering database indexing, the N+1 trap, Session vs. JWT trade-offs, and OAuth 2.0 + OIDC.

<!--
Chapter 07 of the Web Programming course bridges frontend frameworks (Ch05) and Web API contracts (Ch06) into server-side system design and data persistence. Rather than locking students into a single language, the chapter surveys the architectural spectrum from batteries-included full-stack monoliths (Python Django, Rails, Laravel) to API-first micro-frameworks (Express, FastAPI), enterprise DI containers (Spring Boot, NestJS), and modern JS full-stack meta-frameworks (Next.js, Nuxt). Students then compare identical clean-layered Node.js and Python implementations against one contract, followed by relational vs. NoSQL persistence, query indexing, salted password hashing, session/JWT trade-offs, and federated authorization via OAuth 2.0 PKCE and OpenID Connect.
-->

---
<!-- _class: outline-slide -->
<!-- header: 'Chapter Outline' -->

## Chapter Outline (Key Highlights)

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Architectural Paradigms & Dual-Backend APIs

- [**7.1 Backend Paradigms & Full-Stack Monoliths**](#3): Polyglot server ecosystem, Django MVT batteries-included architecture, monolith velocity & selection matrix
- [**7.2 Dual-Backend Side-by-Side (Express ⇄ FastAPI)**](#7): Clean 3-layer architecture, Middleware vs. `Depends()`, Zod vs. Pydantic `/docs` & concurrency models
- [**7.3 Data Persistence, Indexing & N+1 Pitfalls**](#12): SQL vs. NoSQL guide, parameterized queries against SQLi, ORM trade-offs & `EXPLAIN QUERY PLAN`

</div>
<div class="card">

### Identity, Federated Auth & Hands-On Lab

- [**7.4 AuthN, AuthZ & State Management Trade-Offs**](#15): AuthN vs. AuthZ (RBAC & ownership), salted password hashing, `HttpOnly` Sessions vs. stateless JWT
- [**7.5 Federated Auth: OAuth 2.0 & OIDC**](#18): Authorization Code + PKCE workflow, ID Token vs. Access Token & federated security guardrails
- [**7.6 Pair Design, Lab 07 & Reference Answers**](#20): One-click backend swap lab, automated contract tests, index benchmarking & quiz explanations

</div>
</div>
<div class="callout">
🎯 <strong>Core Engineering Theme:</strong> Backend mastery is not memorizing one framework's syntax, but understanding <strong>architectural trade-offs + clean layered decoupling + safe persistence + verifiable authentication &amp; authorization boundaries</strong>.
</div>
</div>

<!--
The chapter unfolds across six structured sections. Sections 7.1 through 7.3 examine architectural selection and data storage: challenging the misconception that decoupled SPAs are always optimal by unpacking Django's batteries-included monolith, then demonstrating language-agnostic layering and interface contracts through side-by-side Express and FastAPI code, and finally analyzing database indexing and N+1 bottlenecks. Sections 7.4 through 7.6 address security trust boundaries and state management, contrasting Redis-backed HttpOnly sessions with stateless JWTs, detailing OAuth 2.0 PKCE and OpenID Connect, and synthesizing everything in Lab 07's zero-frontend-change backend swap.
-->

---
<!-- header: '7.1 Backend Paradigms & Full-Stack Monoliths' -->

## 7.1 Why Backend Is Polyglot & Four Architectural Paradigms

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Browser Monopoly vs. Server-Side Diversity

- **Frontend is constrained by browsers**: Every browser natively runs HTML / CSS / JavaScript (plus WebAssembly), converging on one runtime.
- **Backend runs on your own infrastructure**: As long as a server speaks standard HTTP/JSON/HTML/gRPC over TCP, it can be implemented in any language.
- **Universal backend responsibilities**:
  1. Routing and strict server-side input validation
  2. Domain rules and transactional integrity (ACID)
  3. Authentication, authorization, and secret custody
  4. Database access, caching, and external integrations

</div>
<div class="card">

### Four Dominant Web Backend Paradigms

1. **Classic Full-Stack Monolith (Batteries-Included)**
   - Examples: **Python Django**, Ruby on Rails, PHP Laravel
   - Unified ORM, server HTML templates, admin portal, and built-in auth/CSRF.
2. **API-First Micro-Framework**
   - Examples: **Node.js Express**, **Python FastAPI**, Go Gin
   - Minimal core focused on JSON/REST contracts for SPAs and mobile apps.
3. **Enterprise Strongly-Typed DI Container**
   - Examples: Java **Spring Boot**, TypeScript **NestJS**, ASP.NET Core
   - Standardized modularity and dependency injection for large organizations.
4. **Modern JS Full-Stack Meta-Framework**
   - Examples: **Next.js**, **Nuxt**, SvelteKit (SSR + Server Actions reunification).

</div>
</div>
</div>

<!--
While client-side execution converged on JavaScript through browser standardization, server-side software executes inside developer-controlled environments, giving rise to a rich polyglot ecosystem. From a software architecture perspective, evaluating a backend stack begins with choosing among four structural paradigms rather than syntax aesthetics: batteries-included monoliths maximize cohesion and delivery velocity via convention; API-first micro-frameworks prioritize composability and decoupled JSON contracts; enterprise containers emphasize static typing, inversion of control (IoC), and organizational governance; and modern JS meta-frameworks blend server rendering with component-level full-stack RPC primitives.
-->

---
<!-- header: '7.1 Backend Paradigms & Full-Stack Monoliths' -->

## 7.1 Deep Dive: Classic Full-Stack Monolith (Python Django MVT)

<div class="card-deck">
<div class="flow-strip">
<div class="flow-node"><strong>URLconf</strong>Dispatches path to view</div>
<div class="flow-arrow">➔</div>
<div class="flow-node"><strong>View</strong>Business rules &amp; auth</div>
<div class="flow-arrow">➔</div>
<div class="flow-node"><strong>Model (ORM)</strong>Schema &amp; migrations</div>
<div class="flow-arrow">➔</div>
<div class="flow-node"><strong>Template</strong>Server-rendered HTML</div>
</div>
<div class="two-columns">
<div class="card">

### Batteries-Included Built-In Arsenal

- **ORM + Automatic Migrations**: Declarative Python models automatically generate versioned SQL schema migrations.
- **Zero-Code Admin (`django.contrib.admin`)**: Defining a model immediately yields a searchable, permission-aware management back office.
- **Secure-by-Default Guardrails**: Built-in salted password hashing (PBKDF2 / Argon2), session cookies, template auto-escaping (XSS defense), and native **CSRF tokens**.
- Peer paradigms: **Ruby on Rails** (Convention over Configuration) and **PHP Laravel** (Eloquent ORM + Blade).

</div>
<div class="card">

### Concise Django Full-Stack Example

```python
# models.py — single definition drives DB schema & Admin UI
class Course(models.Model):
    code = models.CharField(max_length=16, unique=True)
    title = models.CharField(max_length=120)

# views.py — query DB and render semantic HTML directly
@login_required
def course_list(request):
    courses = Course.objects.order_by("code")
    return render(request, "courses.html", {"courses": courses})
```

- Browsers receive complete HTML directly—eliminating separate frontend state stores, API clients, and CORS headers.

</div>
</div>
</div>

<!--
Python Django exemplifies the batteries-included full-stack monolith via its MVT (Model-View-Template) architecture, where Models encapsulate relational schema and ORM queries, Templates handle HTML presentation with automatic context-aware escaping, and Views orchestrate request validation and business logic (analogous to Controllers in classical MVC). By bundling schema migrations, authentication, role permissions, CSRF middleware, and an auto-generated Admin panel as first-party maintained modules, Django—like Rails and Laravel—eliminates boilerplate integration friction and reduces security misconfigurations caused by stitching together dozens of incompatible third-party packages.
-->

---
<!-- header: '7.1 Backend Paradigms & Full-Stack Monoliths' -->

## 7.1 When a Full-Stack Monolith Beats Decoupled APIs (Ch08 Bridge)

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Five Engineering Advantages of a Monolith

1. **Zero CORS & Cross-Origin Friction**: HTML and endpoints share one origin—session cookies work natively without Preflight `OPTIONS` round-trips.
2. **Single Repo, Atomic Deployments**: Eliminates frontend/backend schema drift; one Git commit updates database tables and UI together.
3. **High Small-Team Velocity**: A 2–5 engineer team can ship a production MVP with full back-office admin in days.
4. **Fast First Paint & SEO**: Server-rendered HTML avoids shipping megabytes of hydration JavaScript.
5. **Single Validation Layer**: Form rules and model constraints live in one codebase without duplication.

</div>
<div class="card">

### When Should You Decouple into API-First?

- **Multi-Client Reuse**: One backend must serve a Web SPA, native iOS/Android apps, partner integrations, and CLIs simultaneously.
- **Desktop-Grade Interactive UI**: Rich local state, optimistic updates, or real-time canvas apps (e.g., Figma, collaborative boards).
- **Polyglot Team Boundaries**: Dedicated React/Vue frontend engineers collaborating with Python AI/ML or high-throughput Go backend teams.
- 🔗 **Bridge to Ch08**: Most successful systems start as a **Modular Monolith** and evolve toward load balancers, caches, and distributed services only when real traffic bottlenecks demand it!

</div>
</div>
<div class="callout callout-warn">
⚠️ <strong>Systems Thinking (YAGNI Principle):</strong> Decoupled SPA + API is not universally superior. It introduces dual deployment pipelines, CORS complexity, and JSON serialization overhead—choose based on team size and multi-client needs.
</div>
</div>

<!--
A frequent architectural mistake among junior developers is assuming every web project must start as a decoupled SPA plus separate API microservices. Evaluating Total Cost of Ownership reveals that decoupling adds network serialization hops, CORS configuration hazards, duplicated validation logic, and coordinated release complexity. For small teams, internal tools, content-driven portals, and early-stage MVPs, a modular full-stack monolith delivers higher reliability and faster iteration speed. This trade-off directly sets up Chapter 08, which studies systematic architecture evolution from single-node monoliths to cached horizontal clusters and distributed microservices following the YAGNI (You Aren't Gonna Need It) principle.
-->

---
<!-- header: '7.1 Backend Paradigms & Full-Stack Monoliths' -->

## 7.1 Backend Framework Selection Matrix

<div class="card-deck">

| Dimension | **Django / Rails / Laravel** | **Node.js (Express)** | **Python (FastAPI)** | **Spring Boot / NestJS** | **Next.js / Nuxt** |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Paradigm** | Classic Full-Stack Monolith | API-First Micro-Framework | Modern Async API Framework | Enterprise Typed DI | Modern JS Full-Stack |
| **Primary Language** | Python / Ruby / PHP | JavaScript / TS | Python 3.10+ (Type Hints) | Java / TypeScript | TypeScript / JS |
| **Default Output** | Server HTML Templates | JSON API (unopinionated) | JSON API + Auto `/docs` | JSON API / Enterprise | SSR + Hydration + API |
| **Built-In Core** | ORM, Admin, Auth, CSRF | Minimal core + plugins | Pydantic, OpenAPI, `Depends` | DI, Security, Transactions | File routing, Cache, RPC |
| **Best Fit** | Small-team MVP, Back-office | Lightweight APIs, JS teams | AI/ML APIs, Rapid contracts | Large enterprise core apps | SEO commerce, JS full-stack |

<div class="callout">
🧭 <strong>Ch07 Option C Strategy:</strong> Understand why monoliths (Django) excel first, then implement <strong>Express ⇄ FastAPI</strong> side-by-side so you master dual languages and contract-first decoupling!
</div>
</div>

<!--
This comparison matrix summarizes the five mainstream server-side stacks encountered in industry. Two orthogonal axes govern selection: convention versus composability (Django and Spring Boot enforce cohesive conventions out of the box, whereas Express delegates almost every architectural decision to the team) and ecosystem alignment (Node.js offers unified JavaScript/TypeScript across stack boundaries, while Python FastAPI connects directly to scientific computing, PyTorch, and LLM inference ecosystems). Informed engineers evaluate team expertise, domain libraries, and organizational lifecycle rather than chasing framework hype.
-->

---
<!-- header: '7.2 Dual-Backend Side-by-Side (Express ⇄ FastAPI)' -->

## 7.2 Language-Agnostic Foundation: Clean 3-Layer Architecture

<div class="card-deck">
<div class="flow-strip">
<div class="flow-node"><strong>HTTP Client</strong>Browser / App / Tests</div>
<div class="flow-arrow">➔</div>
<div class="flow-node"><strong>1. Router / Controller</strong>HTTP parsing, validation &amp; status</div>
<div class="flow-arrow">➔</div>
<div class="flow-node"><strong>2. Service Layer</strong>Domain rules, RBAC &amp; workflows</div>
<div class="flow-arrow">➔</div>
<div class="flow-node"><strong>3. Repository / DAO</strong>Parameterized SQL &amp; persistence</div>
</div>
<div class="two-columns">
<div class="card">

### ❌ Anti-Pattern: Fat Route Handlers

- Cramming `req.body` parsing, permission logic, raw SQL strings, and `res.status(200)` inside one route callback.
- **Consequences**: Business logic cannot be unit-tested without spinning up HTTP servers; migrating databases or adding CLI jobs forces full rewrites; auth checks are easily missed.

</div>
<div class="card">

### ✅ Three Clean Layering Rules (Any Language)

1. **Controller speaks HTTP only**: Extracts headers/params/body, invokes the Service, and maps results/errors to HTTP status codes.
2. **Service touches neither `req`/`res` nor SQL**: Enforces pure domain rules (e.g., "Can this user delete task #42?").
3. **Repository owns persistence only**: Executes parameterized queries; upper layers remain agnostic of SQLite vs. PostgreSQL.

</div>
</div>
</div>

<!--
Across Node.js, Python, Java, and Go, maintainable server codebases consistently enforce layered separation of concerns. The Router/Controller layer acts as an HTTP transport adapter, translating HTTP verbs, cookies, and status codes without embedding business policy. The Service layer isolates domain invariants—such as duplicate account checks, role-based access control, and resource ownership verification—making it fast and deterministic to unit test without HTTP mocks. The Repository/DAO layer encapsulates parameterized SQL execution so swapping SQLite for PostgreSQL leaves Service logic untouched. Both demo-node and demo-python in Lab 07 strictly mirror these three layers.
-->

---
<!-- header: '7.2 Dual-Backend Side-by-Side (Express ⇄ FastAPI)' -->

## 7.2 Request Pipeline: Express Middleware vs. FastAPI `Depends()`

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 🟢 Node.js Express: `app.use()` Middleware Chain

```javascript
// Global middleware: measure latency and emit X-Response-Time
app.use((req, res, next) => {
  const start = process.hrtime.bigint();
  const origEnd = res.end.bind(res);
  res.end = (...args) => {
    const ms = Number(process.hrtime.bigint() - start) / 1e6;
    if (!res.headersSent) res.setHeader('X-Response-Time', `${ms.toFixed(2)}ms`);
    return origEnd(...args);
  };
  next(); // Hand control to next middleware or route
});

// Route-level chaining of AuthN + RBAC guards
app.get('/api/admin/audit', requireAuth, requireRole('admin'), handler);
```

- **Linear Chain of Responsibility**: Calls `next()` to advance or `next(err)` to jump to the centralized error handler.

</div>
<div class="card">

### 🐍 Python FastAPI: Middleware + `Depends()` DI

```python
@app.middleware("http")
async def add_timing(request: Request, call_next):
    t0 = time.perf_counter()
    response = await call_next(request)
    response.headers["X-Response-Time"] = f"{(time.perf_counter()-t0)*1000:.2f}ms"
    return response

# Declarative Dependency Injection: typed, composable, OpenAPI-aware
def require_admin(auth=Depends(get_current_auth)) -> dict:
    _, user = auth
    if user["role"] != "admin":
        raise HTTPException(status_code=403, detail="Admin role required")
    return user

@app.get("/api/admin/audit")
def admin_audit(admin: dict = Depends(require_admin)): ...
```

- `Depends()` builds a **typed dependency graph** automatically reflected in OpenAPI security schemas.

</div>
</div>
</div>

<!--
This side-by-side comparison highlights how Express and FastAPI handle cross-cutting concerns such as request timing, authentication, and RBAC enforcement. Express relies on an imperative middleware chain where state is attached dynamically to the mutable req object (e.g., req.user) and ordering depends entirely on registration sequence. FastAPI pairs ASGI HTTP middleware with a declarative Dependency Injection system (Depends): route signatures explicitly declare their required providers (e.g., require_admin depending on get_current_auth), allowing the framework to resolve a directed acyclic dependency graph, preserve static type checking, auto-document security schemes, and simplify test doubles via app.dependency_overrides.
-->

---
<!-- header: '7.2 Dual-Backend Side-by-Side (Express ⇄ FastAPI)' -->

## 7.2 Schema Validation: Express + Zod vs. FastAPI + Pydantic v2

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 🟢 Express: Explicit Schema Library (e.g., Zod)

```javascript
import { z } from 'zod';

const CreateTaskSchema = z.object({
  title: z.string().trim().min(1).max(120),
  priority: z.number().int().min(1).max(5).default(3),
});

app.post('/api/tasks', requireAuth, (req, res, next) => {
  const parsed = CreateTaskSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(422).json({ error: 'Validation Error' });
  }
  res.status(201).json(service.createTask(req.user, parsed.data));
});
```

- Express core performs zero schema validation; teams wire **Zod / Valibot** plus extra plugins to generate OpenAPI specs.

</div>
<div class="card">

### 🐍 FastAPI: Pydantic v2 ("Types = Validation + `/docs`")

```python
from pydantic import BaseModel, Field

class CreateTaskRequest(BaseModel):
    title: str = Field(min_length=1, max_length=120)
    priority: int = Field(default=3, ge=1, le=5)

@app.post("/api/tasks", status_code=201)
def create_task(
    payload: CreateTaskRequest,
    auth=Depends(get_current_auth),
):
    return service.create_task(auth[1], payload.title, payload.priority)
```

- **Single Source of Truth**: One Python model simultaneously drives ① runtime validation (auto `422`), ② IDE static types, and ③ live **`/docs` Swagger UI**!

</div>
</div>
</div>

<!--
Server-side input validation is a mandatory trust boundary because attackers bypass browser UI constraints trivially via curl or custom scripts. Because Express intentionally ships as a bare routing layer, production Node.js services adopt runtime schema validators such as Zod or Valibot to parse untrusted JSON payloads and derive TypeScript types. FastAPI elevates declarative validation into the framework core via Pydantic v2 (whose core validator is compiled in Rust): annotating a route parameter with a BaseModel triggers automatic deserialization, constraint checking with standardized HTTP 422 responses, and real-time OpenAPI 3.1 schema generation served at /docs, eliminating documentation drift.
-->

---
<!-- header: '7.2 Dual-Backend Side-by-Side (Express ⇄ FastAPI)' -->

## 7.2 Runtime Concurrency: Node.js Event Loop vs. Python ASGI

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 🟢 Node.js: Single-Threaded Event Loop + `libuv`

- One JavaScript main thread drives non-blocking I/O (network, filesystem, DNS offloaded to OS / `libuv` pool).
- **Strength**: Handles thousands of concurrent I/O-bound connections (REST, SSE, WebSocket) with low memory overhead.
- **Critical Pitfall**: Heavy synchronous CPU work (large loops, sync hashing, image encoding) **freezes all concurrent users**!
- **Mitigation**: Use async APIs (e.g., async `crypto.scrypt`), `Worker Threads`, or background job queues.

</div>
<div class="card">

### 🐍 Python FastAPI (ASGI): `async def` + Threadpool

- Runs on **Uvicorn (ASGI)** atop Python's `asyncio` event loop for non-blocking I/O parity with Node.js.
- **FastAPI's Dual Dispatch Mechanism**:
  - `async def` routes run directly on the event loop (must use async drivers like `httpx`/`asyncpg`; **NEVER call blocking `time.sleep` or sync DB!**).
  - Plain `def` routes are automatically offloaded to an **external threadpool**, safely supporting sync `sqlite3`!
- **CPU-Bound Scale**: Due to Python's GIL, scale CPU tasks via multiple worker processes (`--workers N`) or task queues.

</div>
</div>
<div class="callout callout-warn">
⚡ <strong>Classic Production Trap:</strong> Calling synchronous <code>sqlite3</code> or <code>requests.get()</code> inside a FastAPI <code>async def</code> route blocks the entire event loop! Use standard <code>def</code> for blocking I/O so FastAPI dispatches it to the threadpool.
</div>
</div>

<!--
Diagnosing backend tail latency requires understanding each runtime's concurrency model. Node.js executes user JavaScript on a single event loop backed by libuv, achieving high concurrency for I/O-bound workloads while remaining vulnerable to event-loop starvation whenever synchronous CPU-intensive code runs inline. FastAPI runs atop the ASGI specification: coroutines declared with async def execute cooperatively on the event loop and yield only at await boundaries, meaning a single blocking library call stalls every other in-flight request. Conversely, Starlette/FastAPI automatically runs synchronous def endpoints inside an AnyIO worker threadpool—which is precisely why Lab 07's demo-python defines SQLite endpoints with standard def.
-->

---
<!-- header: '7.2 Dual-Backend Side-by-Side (Express ⇄ FastAPI)' -->

## 7.2 The Contract Principle: "Zero Frontend Changes, One-Click Swap"

<div class="card-deck">
<div class="flow-strip">
<div class="flow-node"><strong>One Frontend Client</strong><code>demo-client/app.js</code><br>Swap ONE <code>API_BASE_URL</code></div>
<div class="flow-arrow">➔</div>
<div class="flow-node"><strong>Shared API Contract</strong>Status <code>200/201/401/403/404/422</code><br>+ Unified JSON Schema</div>
<div class="flow-arrow">➔</div>
<div class="flow-node"><strong>Swappable Backends</strong>🟢 Express (<code>:3001</code>)<br>🐍 FastAPI (<code>:8000</code>)</div>
</div>
<div class="two-columns">
<div class="card">

### Why Contracts Outlive Implementations

- Applies the **Dependency Inversion Principle (DIP)**: Both frontend and backend depend on an abstract HTTP/OpenAPI contract rather than concrete language internals.
- Real-world evolution: Ship an MVP in Express, then migrate ML-heavy endpoints to Python FastAPI—if the contract holds, web and mobile clients require zero changes!

</div>
<div class="card">

### Automated Contract Verification (`contract_test.mjs`)

```bash
# One zero-dependency test suite validates BOTH languages!
node contract_test.mjs http://127.0.0.1:3001  # ➔ 15/15 PASS
node contract_test.mjs http://127.0.0.1:8000  # ➔ 15/15 PASS
```

- Verifies `X-Response-Time`, `HttpOnly` cookie flags, no password hash leaks, RBAC `403`, ownership `403`, and post-logout revocation `401`.

</div>
</div>
</div>

<!--
An explicit API contract transforms frontend-backend decoupling from theory into an executable guarantee. In Lab 07, demo-client switches between Node.js Express (:3001) and Python FastAPI (:8000) by changing only a single base URL string while keeping 100% of UI rendering and state logic untouched. Furthermore, black-box automated contract tests (contract_test.mjs) verify behavioral equivalence across both happy paths and failure boundaries (401, 403, 404, 409, 422), providing an objective safety net whenever migrating services across programming languages or reviewing AI-assisted backend ports.
-->

---
<!-- header: '7.3 Data Persistence, Indexing & N+1 Pitfalls' -->

## 7.3 Database Selection Guide: Relational SQL vs. NoSQL

<div class="card-deck">

| Dimension | **Relational SQL (PostgreSQL / SQLite)** | **Key-Value NoSQL (Redis)** | **Document NoSQL (MongoDB)** |
| :--- | :--- | :--- | :--- |
| **Data Model** | Strict schema tables + foreign keys (`JOIN`) | In-memory Key-Value, Hash, Sorted Set | Flexible nested JSON/BSON documents |
| **Consistency** | Full **ACID** transactions & integrity constraints | Single-threaded atomic ops + TTL expiry | Single-document atomicity; heavier multi-doc tx |
| **Ideal Workloads** | Users, enrollments, orders, billing & ledgers | Session stores, hot caches, rate limits, queues | Evolving catalogs, event logs, nested drafts |
| **Core Strength** | Strong integrity, expressive ad-hoc joins | Sub-millisecond (`< 1ms`) throughput | Schema flexibility & horizontal sharding |

<div class="callout">
🧭 <strong>Practical Default (Start with PostgreSQL / SQLite):</strong> Over 90% of web domain data is inherently relational. Use <strong>SQL as your primary Source of Truth</strong>, and pair it with <strong>Redis</strong> for sessions, rate limiting, and hot caching (expanded in Ch08).
</div>
</div>

<!--
A common misconception is that NoSQL databases replace relational databases wholesale. In practice, relational engines—PostgreSQL for production servers and SQLite for local development, embedded apps, or read-heavy edge nodes—enforce foreign-key referential integrity, unique constraints, and full ACID transactions directly inside the storage engine, preventing data corruption bugs such as double-booking or orphaned records. NoSQL systems excel at specialized access patterns: Redis delivers sub-millisecond in-memory operations with native TTL expiration ideal for distributed sessions and caching, while MongoDB accommodates rapidly shifting semi-structured documents. Production architectures typically adopt polyglot persistence: SQL as the authoritative store plus Redis for ephemeral high-speed state.
-->

---
<!-- header: '7.3 Data Persistence, Indexing & N+1 Pitfalls' -->

## 7.3 Parameterized Queries (Defeating SQLi) & ORM Trade-Offs

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 🛡️ Parameterized Queries (Prepared Statements)

```python
# ❌ Vulnerable: string interpolation allows "' OR 1=1 --" injection
sql = f"SELECT * FROM users WHERE username = '{user}'"

# ✅ Safe: SQL structure and untrusted data are strictly separated
row = conn.execute(
    "SELECT id, username, password_hash FROM users WHERE username = ?",
    (user,),
).fetchone()
```

- The database parses and compiles the SQL AST **before** binding parameters as inert literal values—user input can never alter query syntax.

</div>
<div class="card">

### Data Access Abstraction Spectrum

| Layer | Examples | Strengths | Engineering Trade-Off |
| :--- | :--- | :--- | :--- |
| **Raw SQL** | `sqlite3`, `pg` | Total SQL & plan control | Boilerplate mapping code |
| **Query Builder** | Knex, Kysely | Composable & type-safe SQL | Complex joins still manual |
| **ORM** | Prisma, SQLAlchemy, Django ORM | Fast CRUD, migrations, relations | Can hide slow SQL (e.g., N+1) |

- ⚠️ **Rule of Thumb**: Use ORMs for productivity, but **always inspect the actual SQL generated under the hood**!

</div>
</div>
</div>

<!--
SQL Injection occurs when untrusted input is concatenated into a SQL command string, crossing the boundary between data and executable code. Parameterized queries (Prepared Statements) eliminate this vulnerability structurally by transmitting the query skeleton and parameter bindings separately at the database wire protocol level, guaranteeing that injected quotes or SQL keywords remain inert data literals. When choosing a data-access abstraction—Raw SQL, Query Builder, or ORM—engineers balance development velocity against transparency. ORMs accelerate schema migrations and object mapping, yet lazy-loaded relationships and leaky abstractions can silently generate inefficient queries unless developers routinely audit the emitted SQL.
-->

---
<!-- header: '7.3 Data Persistence, Indexing & N+1 Pitfalls' -->

## 7.3 Database Indexing (`EXPLAIN QUERY PLAN`) & The N+1 Problem

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 🌲 B-Tree Index: `O(N)` ➔ `O(log N)`

```sql
-- 1. Create composite index matching WHERE predicates
CREATE INDEX idx_tasks_owner_status
  ON tasks(owner_id, status);

-- 2. Verify index usage via execution plan
EXPLAIN QUERY PLAN
SELECT * FROM tasks WHERE owner_id = 42 AND status = 'todo';
```

- **Without index**: `SCAN tasks` (full scan of 100k rows ➔ hundreds of ms).
- **With index**: `SEARCH tasks USING INDEX idx_tasks_owner_status` (`< 1ms`).
- **Trade-Off**: Indexes speed up `SELECT` reads, but add write overhead on `INSERT`/`UPDATE`—index selectively!

</div>
<div class="card">

### 🔥 Classic Performance Killer: N+1 Queries

```python
# ❌ N+1 Trap: 1 query for users + N loop queries for tasks!
users = repo.find_all_users()          # 1 SQL (e.g., 500 users)
for u in users:
    u["tasks"] = repo.find_tasks(u["id"])  # 500 round-trip SQLs!

# ✅ Single JOIN or batched IN query (constant 1-2 round-trips)
sql = """
SELECT u.id, u.username, COUNT(t.id) AS task_count
FROM users u LEFT JOIN tasks t ON t.owner_id = u.id
GROUP BY u.id;
"""
```

- ORM lazy-loading loops commonly trigger **N+1 round-trip storms**; fix with `JOIN` or eager loading (`select_related` / `prefetch_related`).

</div>
</div>
</div>

<!--
Two foundational database performance disciplines explain the majority of real-world web slowdowns: proper indexing and eliminating N+1 queries. Relational databases implement standard indexes as balanced B+Trees, reducing lookup complexity from linear full-table scans O(N) to logarithmic searches O(log N). Composite indexes follow the leftmost prefix rule, placing equality filters before range or sort columns, and must always be verified using EXPLAIN QUERY PLAN (or PostgreSQL EXPLAIN ANALYZE) rather than guesswork. The N+1 problem arises when code fetches N parent rows in one query and then executes one child query per row inside a loop, multiplying network round-trip latency linearly with result size; replacing loops with a single JOIN or batched WHERE id IN (...) clause collapses latency to O(1) database round-trips.
-->

---
<!-- header: '7.4 AuthN, AuthZ & State Management Trade-Offs' -->

## 7.4 AuthN vs. AuthZ & Cryptographic Password Hashing

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Never Confuse AuthN with AuthZ

- **Authentication (AuthN)**: **"Who are you?"**
  - Verifies identity credentials (password, passkey, OAuth token).
  - Failure returns **`HTTP 401 Unauthorized`**.
- **Authorization (AuthZ)**: **"What are you allowed to do?"**
  - **RBAC (Role-Based Access Control)**: e.g., only `admin` can call `/api/admin/audit`.
  - **Object Ownership (ABAC)**: Students may only modify rows where `task.ownerId === req.user.id` (prevents IDOR, covered in Ch09).
  - Failure returns **`HTTP 403 Forbidden`**.

</div>
<div class="card">

### 🔐 Password Storage Law: Slow Salted KDFs

- ❌ **NEVER store plaintext** and **NEVER use fast hashes** (MD5, SHA-1, plain SHA-256): modern GPUs brute-force billions of SHA-256 hashes per second!
- ✅ **Always use a memory-hard password KDF**: **`Argon2id`** (top choice), **`scrypt`** (built into Node & Python stdlib), or **`bcrypt`**.
- **Three Mandatory Properties**:
  1. **Per-User Random Salt** (16 bytes): Identical passwords produce distinct hashes, defeating rainbow tables.
  2. **Intentional Slowness (Work Factor)**: Dramatically raises offline cracking cost.
  3. **Constant-Time Compare (`timingSafeEqual` / `hmac.compare_digest`)**: Prevents timing side-channel leaks.

</div>
</div>
</div>

<!--
Authentication (AuthN) and Authorization (AuthZ) represent distinct trust checks with separate HTTP semantics: missing, malformed, or expired credentials trigger 401 Unauthorized, whereas an authenticated user lacking the required role (RBAC) or resource ownership (object-level authorization) receives 403 Forbidden. For password storage, reversible encryption and fast cryptographic hashes like SHA-256 are fundamentally unsuitable because leaked database dumps can be cracked rapidly on commodity GPUs. Production systems must apply purpose-built, memory-hard password key derivation functions—Argon2id, scrypt, or bcrypt—paired with unique cryptographic salts per user and constant-time digest comparison to neutralize both precomputed rainbow tables and timing attacks.
-->

---
<!-- header: '7.4 AuthN, AuthZ & State Management Trade-Offs' -->

## 7.4 Two State Management Models: Session Cookie vs. Stateless JWT

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 🍪 Model A: Server-Side Session + `HttpOnly` Cookie

1. After login, server generates a high-entropy opaque ID `sid` and stores `(sid ➔ userId, expiresAt)` in DB or **Redis**.
2. Server issues a hardened cookie header:
   `Set-Cookie: __Host-sid=...; HttpOnly; Secure; SameSite=Lax; Path=/`
3. Browser automatically attaches the cookie on same-site requests; backend looks up the active session.
4. **Killer Feature**: **Instant logout & account ban**—deleting the Redis/DB key revokes the session immediately!

</div>
<div class="card">

### 🎫 Model B: Stateless JWT (JSON Web Token)

- Three Base64URL segments: `Header.Payload.Signature`
  - Payload holds claims (`sub`, `role`, `exp`)—**signed, NOT encrypted! Never put secrets or PII inside**.
  - Any backend node verifies the signature mathematically without querying a session store.
- **Short-Lived Access + Refresh Token Rotation**:
  - **Access Token**: Short TTL (5–15 min) limits blast radius if leaked.
  - **Refresh Token**: Stored in an `HttpOnly` cookie, rotated on every renewal to detect token theft/replay.

</div>
</div>
<div class="callout callout-warn">
⚠️ <strong>Common Myth:</strong> A standard JWT payload is merely Base64URL-encoded, NOT encrypted—anyone can decode it instantly. The signature guarantees <strong>tamper-proof integrity</strong>, not confidentiality!
</div>
</div>

<!--
Because HTTP is stateless by design, web applications persist authenticated state across requests via either server-side sessions or client-held signed tokens. Server-side sessions issue an opaque random identifier inside an HttpOnly, Secure, SameSite=Lax cookie while keeping authoritative session state in Redis or SQL; JavaScript cannot read the cookie (blocking XSS token theft), and revoking a compromised session takes a single server-side deletion. Stateless JWTs (RFC 7519) embed signed identity claims directly in the token so distributed services can verify requests without central lookups; however, because issued JWTs remain valid until exp elapses, secure designs pair very short-lived access tokens with HttpOnly rotating refresh tokens tracked server-side.
-->

---
<!-- header: '7.4 AuthN, AuthZ & State Management Trade-Offs' -->

## 7.4 Session Cookie vs. Stateless JWT Trade-Off Matrix

<div class="card-deck">

| Criterion | **Server-Side Session (Redis + `HttpOnly` Cookie)** | **Stateless JWT (Bearer Access + Refresh)** |
| :--- | :--- | :--- |
| **Instant Logout & Ban** | ✅ **Immediate** (delete key in Redis/DB ➔ revoked) | ⚠️ **Hard** (valid until `exp` unless short TTL / denylist) |
| **Horizontal Scaling** | Needs shared Session Store (Redis; never in-process RAM) | ✅ **Naturally stateless** (verify via shared secret / public key) |
| **XSS Token Theft Risk** | ✅ **`HttpOnly` blocks JS `document.cookie` access** | ❌ Storing long-lived JWT in `localStorage` exposes it to XSS |
| **CSRF Exposure** | Mitigated via `SameSite=Lax/Strict` (+ CSRF token if needed) | ✅ `Authorization: Bearer` header is not auto-sent cross-site |
| **Best Fit** | Web apps, monoliths, strict revocation & banking portals | Native mobile apps, multi-domain microservices, OAuth / OIDC |

<div class="callout">
💡 <strong>Golden Rule:</strong> Default to <strong>Redis Session + <code>HttpOnly; Secure; SameSite=Lax</code> Cookie</strong> for web apps. If using JWT, keep Access Tokens in memory and Refresh Tokens in <code>HttpOnly</code> cookies—<strong>never store long-lived tokens in <code>localStorage</code></strong>!
</div>
</div>

<!--
This trade-off matrix clarifies when to adopt sessions versus JWTs. A persistent misconception claims sessions cannot scale horizontally; in reality, moving session storage out of local process memory into a centralized Redis cluster lets stateless application servers scale seamlessly (demonstrated in Ch08) while retaining instant revocation and HttpOnly XSS immunity. Conversely, stateless asymmetrically signed JWTs (RS256/ES256) shine in native mobile clients, cross-domain microservice meshes, and federated OAuth/OIDC ecosystems where downstream APIs verify tokens using cached public JWKS keys without contacting the identity provider on every request.
-->

---
<!-- header: '7.5 Federated Auth: OAuth 2.0 & OIDC' -->

## 7.5 Delegated Authorization: OAuth 2.0 (Auth Code + PKCE)

<div class="card-deck">
<div class="flow-strip">
<div class="flow-node"><strong>1. Redirect to IdP</strong>Send <code>state</code> &amp;<br><code>code_challenge</code></div>
<div class="flow-arrow">➔</div>
<div class="flow-node"><strong>2. User Consent</strong>User authenticates at<br>Google/GitHub &amp; approves</div>
<div class="flow-arrow">➔</div>
<div class="flow-node"><strong>3. Short-Lived Code</strong>Redirect back to Client<br>(auth code only, no token)</div>
<div class="flow-arrow">➔</div>
<div class="flow-node"><strong>4. Back-Channel Swap</strong>Send <code>code_verifier</code> to<br>exchange for Access Token</div>
</div>
<div class="two-columns">
<div class="card">

### Four Standard OAuth 2.0 Roles

1. **Resource Owner**: End user who owns the protected account.
2. **Client**: Application requesting delegated access (your Web App).
3. **Authorization Server**: Authenticates user & issues tokens (e.g., Google, GitHub).
4. **Resource Server**: Hosts protected APIs accepting Access Tokens (e.g., Calendar API).

</div>
<div class="card">

### Why PKCE (RFC 7636) Is Mandatory

- Before Step 1, Client creates a high-entropy secret **`code_verifier`** and sends its SHA-256 hash **`code_challenge`** to the Authorization Server.
- At Step 4, exchanging the authorization code requires presenting the original **`code_verifier`** so the server verifies the hash match.
- **Defense**: Even if malware intercepts the redirect `code` in transit, it cannot redeem the code without `code_verifier`!

</div>
</div>
</div>

<!--
OAuth 2.0 (RFC 6749) is a delegated authorization protocol enabling users to grant third-party applications scoped access to protected resources without sharing their primary credentials. Modern web, SPA, and native mobile applications must universally adopt the Authorization Code Flow enhanced with PKCE (Proof Key for Code Exchange, RFC 7636). Keeping the Access Token off the browser redirect URL and binding the one-time authorization code to a dynamically generated cryptographic code_verifier eliminates authorization code interception attacks, even for public clients unable to safeguard a static client_secret.
-->

---
<!-- header: '7.5 Federated Auth: OAuth 2.0 & OIDC' -->

## 7.5 OpenID Connect (OIDC) & Federated Security Guardrails

<div class="card-deck">
<div class="two-columns">
<div class="card">

### OAuth 2.0 vs. OpenID Connect (OIDC)

- **OAuth 2.0 is Authorization (AuthZ)**: Issues an **Access Token** granting API scopes to a Resource Server; the protocol itself does not standardize user identity proof.
- **OIDC layers Authentication (AuthN) atop OAuth 2.0**:
  - Client requests `scope=openid profile email`.
  - Identity Provider returns a signed JWT **`ID Token`** containing standard identity claims (`iss`, `sub`, `aud`, `exp`, `nonce`).
  - Your backend verifies the `ID Token` signature against the IdP's public **JWKS** endpoint and establishes a local session!

</div>
<div class="card">

### 🛡️ Five Mandatory Federated Auth Rules

1. **Retire Legacy Implicit Flow (`response_type=token`)**: Never expose Access Tokens in URL `#hash` fragments (leaked via browser history & Referrer).
2. **Always Validate `state`**: Cryptographically random token bound to the user's browser session prevents **login CSRF** (account-binding attacks).
3. **Enforce PKCE (`S256`)**: Required for both public SPAs and confidential BFF backends (OAuth 2.1 standard).
4. **Exact `redirect_uri` Matching**: Prevents open-redirect theft of authorization codes.
5. **Verify All `ID Token` Claims**: Check signature (`JWKS`), `iss`, `aud`, `exp`, and `nonce`.

</div>
</div>
</div>

<!--
Developers frequently refer to "Sign in with Google" simply as OAuth 2.0, yet technically pure OAuth 2.0 addresses delegated API authorization while OpenID Connect (OIDC) adds the standardized authentication identity layer. OIDC introduces the signed ID Token (JWT), the UserInfo endpoint, and automated provider discovery (.well-known/openid-configuration and JWKS public key rotation). Reflecting OAuth 2.1 security best practices, legacy Implicit and Password Grant flows are deprecated in favor of Authorization Code + PKCE, paired with strict state verification against login CSRF, exact redirect URI registration, and full cryptographic and claim validation (especially iss and aud) to prevent confused-deputy token substitution attacks.
-->

---
<!-- header: '7.6 Pair Design, Lab 07 & Reference Answers' -->

## Concept Check Question (CCQ 1)

<div class="ccq-columns">
<div class="ccq-text">

A 3-person startup has 6 weeks to launch a campus portal with an admin back office and relational billing tables. After launch, a listing page queries 200 members and then runs one SQL query per member inside a loop to load orders, causing severe latency. Which architecture and optimization choice is best?

- **A.** Adopt a batteries-included monolith (e.g., Django) for ORM, templates, and Admin, and replace the loop with a SQL `JOIN` or batched `IN` query to fix N+1.
- **B.** Split into multiple microservices and a separate SPA to cut early build effort, and wrap each loop query in sequential `async/await` calls to fix N+1.
- **C.** Remove the server database by saving members and orders in browser `localStorage`, and rebuild duplicate composite indexes before every loop iteration.
- **D.** Decouple into an API backed by unstructured flat text files for billing data, and disable connection pooling and foreign keys on every HTTP request.

</div>
<div class="ccq-logo">
<div class="ccq-badge-card">
<div class="ccq-badge-icon">🏗️</div>
<strong>CCQ 1</strong><br>
Paradigm Selection<br>
Django Monolith<br>
Eliminating N+1
</div>
</div>
</div>

<!--
This question synthesizes architectural paradigm selection (Section 7.1) and database bottleneck diagnosis (Section 7.3). For a 3-person team facing a 6-week deadline with relational billing and back-office admin requirements, a batteries-included full-stack monolith like Django avoids CORS overhead, dual-project drift, and manual admin scaffolding, whereas premature microservices (Option B) inflate delivery cost and sequential async/await still executes 201 database round-trips. Option C violates server persistence and trust boundaries, while Option D sacrifices ACID billing integrity and degrades throughput. Replacing the per-row query loop with a single SQL JOIN or batched WHERE IN query (eager loading) directly eliminates the N+1 bottleneck. Correct answer: A.
-->

---
<!-- header: '7.6 Pair Design, Lab 07 & Reference Answers' -->

## Concept Check Question (CCQ 2)

<div class="ccq-columns">
<div class="ccq-text">

A financial course portal requires that "when an account is suspended or a user clicks Log Out All Devices, existing credentials must stop working within 1 second," while scaling horizontally across multiple backend server instances. Which state and authentication design satisfies both constraints?

- **A.** Issue 7-day stateless JWTs stored in `localStorage`, where deleting the client storage entry on logout forces all backend servers to reject copied tokens.
- **B.** Store server-side sessions in a centralized Redis instance paired with `HttpOnly` cookies, so deleting the Redis key revokes access across all nodes instantly.
- **C.** Store server-side sessions inside each backend process's local in-memory hash map so a load balancer can route every request randomly without shared storage.
- **D.** Base64-encode the username and plaintext password inside a standard cookie so any server instance can decode and compare credentials on every request.

</div>
<div class="ccq-logo">
<div class="ccq-badge-card">
<div class="ccq-badge-icon">🔐</div>
<strong>CCQ 2</strong><br>
Session vs. JWT<br>
Instant Revocation<br>
Horizontal Scaling
</div>
</div>
</div>

<!--
This question evaluates the structural trade-off between immediate credential revocation and multi-instance horizontal scaling (Section 7.4). Option A fails because a 7-day stateless JWT remains cryptographically valid until expiration even after client-side deletion, leaving stolen tokens usable for a week, and localStorage exposes tokens to XSS. Option C breaks horizontal scaling because requests routed to a different backend node will not find an in-process session. Option D exposes plaintext passwords in reversible Base64 cookies. Only Option B—centralized Redis sessions with HttpOnly cookies—achieves instant cross-node revocation, horizontal scalability, and protection against JavaScript token theft. Correct answer: B.
-->

---
<!-- header: '7.6 Pair Design, Lab 07 & Reference Answers' -->

## Pair Design Exercise: Middleware Ordering & Index Benchmarking

<div class="discussion-columns">
<div class="discussion-text">

Work in pairs for <strong>5 minutes</strong> to solve two real-world backend design challenges:

1. **Middleware & RBAC Pipeline Ordering**:
   - You have four units: `[A] X-Response-Time timer`, `[B] requireAuth token check`, `[C] requireRole('admin') guard`, and `[D] CORS preflight handler`.
   - **Discuss**: What is the exact execution order? What breaks in browsers if `[B]` runs before `[D]`?
2. **Composite Index & Execution Plan Design**:
   - Table `tasks(id, owner_id, status, priority, created_at)` holds 100,000 rows, frequently queried via `WHERE owner_id = ? AND status = 'todo' ORDER BY priority DESC`.
   - **Discuss**: What column order should the composite index use, and what output change do you expect in `EXPLAIN QUERY PLAN`?

</div>
<div class="discussion-logo">
<div class="ccq-badge-card">
<div class="ccq-badge-icon">⚙️</div>
<strong>Pair Design</strong><br>
5 Minutes<br>
Pipeline Ordering<br>
Composite Index
</div>
</div>
</div>

<!--
This pair design exercise sharpens intuition on HTTP request lifecycle ordering and relational query planning. In Problem 1, browsers deliberately omit Authorization headers and credentials from CORS Preflight OPTIONS requests; placing requireAuth before the CORS middleware causes every preflight probe to fail with 401 Unauthorized, breaking all cross-origin frontend calls. The correct sequence is X-Response-Time (outermost to measure total request duration) -> CORS -> requireAuth -> requireRole('admin'). In Problem 2, placing equality predicates (owner_id, status) before the sort key (priority DESC) satisfies the leftmost prefix rule so SQLite transitions from full-table SCAN to index-backed SEARCH while avoiding an extra temporary B-tree sort.
-->

---
<!-- header: '7.6 Pair Design, Lab 07 & Reference Answers' -->

## Lab 07 Preview: Dual-Backend Contract (Express ⇄ FastAPI)

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Dual-Backend Project & Interactive Entry Points

- 📖 **Lab Manual**: [Lab 07 Dual-Backend & Auth Guide](../../lab.html?file=LabDemo/u07_backend/lab07_dual_backend_auth.md)
- 🚀 **Live Switcher UI**: [One-Click Backend Switcher Client](../../LabDemo/u07_backend/demo-client/index.html)

| Directory / File | Tech Stack & Role |
| :--- | :--- |
| **`demo-node/`** | Express (`:3001`) + `node:sqlite` + `scrypt` |
| **`demo-python/`** | FastAPI (`:8000`) + Pydantic `/docs` + `sqlite3` |
| **`contract_test.mjs`** | Zero-dependency 15-case contract runner |
| **`demo-client/`** | One-click toggle: Simulator / `:3001` / `:8000` |

</div>
<div class="card">

### Verification Workflow & 🤖 AI Porting Exercise

1. **Automated Contract Equivalence**: Run `node contract_test.mjs` against both `:3001` and `:8000` to verify `15/15 PASS`.
2. **Zero-Change Frontend Swap**: Toggle backends live in `demo-client`, testing `alice` (`403` on admin audit) vs. `admin` (`200`).
3. **100k-Row Index Benchmark**: Record `EXPLAIN QUERY PLAN` speedup with vs. without a B-Tree index.
4. **🤖 Antigravity Lab**: Lock 3-layer & parameterized-SQL guardrails in `.agents/rules/backend-clean.md`, port a new endpoint across languages with AI, and verify with `contract_test.mjs`!

</div>
</div>
</div>

<!--
Lab 07 operationalizes Chapter 07's Option C blueprint through symmetric Node.js Express (demo-node) and Python FastAPI (demo-python) backends implementing one shared REST API contract. Both servers enforce Router/Service/Repository layering, salted scrypt password hashing with constant-time comparison, dual HttpOnly cookie and Bearer token authentication, RBAC admin audit guards, object ownership checks, and immediate session revocation on logout. The interactive demo-client ships with an in-browser contract simulator for instant static preview on GitHub Pages while seamlessly targeting live local Express or FastAPI instances.
-->

---
<!-- header: '7.6 Pair Design, Lab 07 & Reference Answers' -->

## Reference Answers & Chapter Takeaways

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Quiz & Pair Design Solutions

- **CCQ 1 Answer: A**
  - A 3-person team shipping relational billing and admin in 6 weeks maximizes velocity with a batteries-included monolith (Django), and a SQL `JOIN` or batched `IN` query eliminates the N+1 loop.
- **CCQ 2 Answer: B**
  - Centralized Redis sessions with `HttpOnly` cookies combine instant multi-node revocation, horizontal scaling, and XSS protection.
- **Pair Design Solutions**
  1. Pipeline order: `[A] Timing` ➔ `[D] CORS` ➔ `[B] AuthN` ➔ `[C] RBAC` (AuthN before CORS rejects credential-less `OPTIONS` preflights).
  2. Composite index: `CREATE INDEX idx_tasks ON tasks(owner_id, status, priority DESC)`.

</div>
<div class="card">

### Ch07 Backend Engineering Principles

- **Pragmatic Paradigm Choice**: Embrace full-stack monoliths (Django/Rails) for small-team cohesion; decouple with API contracts for multi-client or polyglot needs.
- **Clean 3-Layer Isolation**: Controllers handle HTTP, Services enforce domain rules, Repositories run parameterized SQL—validated by black-box contract tests.
- **Persistence & Performance**: Default to relational SQL + Redis; always parameterize queries, verify indexes via `EXPLAIN`, and eliminate N+1 loops.
- **Verifiable Trust Boundaries**: Hash passwords with salted `Argon2id`/`scrypt`; weigh Session vs. JWT trade-offs; use **OAuth 2.0 PKCE + OIDC** for federated sign-in.

</div>
</div>
</div>

<!--
This closing slide consolidates solutions for CCQ 1, CCQ 2, and the pair design exercise alongside four durable backend engineering principles. These concepts—particularly modular monoliths, externalized Redis session storage, and stateless application processes—form the direct architectural foundation for Chapter 08, where we scale beyond a single backend instance to examine load balancing, cache-aside strategies, read replicas, message queues, and distributed microservices.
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
