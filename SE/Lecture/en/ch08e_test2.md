# Chapter 8: Software Testing II — Integration Testing, System Testing & Acceptance Testing

**Lecture Outline & Key Concepts**
> * **8.1 Integration Testing Foundations**: Why modules with 100% green unit tests still fail when assembled, the V-Model testing hierarchy, the **six classic integration faults**, the *"Two Green Classes, One Crash"* contract mismatch case study (`Calculator` + `RealCalculatorService`), and **Design for Testability** via **Constructor Dependency Injection (DI)**.
> * **8.2 Integration Strategies**: Incremental vs. non-incremental assembly, **Big-Bang**, **Bottom-Up** (Test Drivers & JUnit `@Test` as Driver, `RealPrimeChecker` → `Prime` walkthrough), **Top-Down** (Test Stubs, 3-stage `display()` → `Prime` → `PrimeChecker` walkthrough), **Sandwich (Hybrid)** integration, a four-strategy comparison matrix, and a 7-module `PrimeApp` progression walkthrough (plus **CCQ 1**).
> * **8.3 Test Doubles & Integration Best Practices**: Gerard Meszaros's **Five Test Doubles** (**Dummy, Stub, Spy, Mock, Fake**), state vs. behavior verification, the `MarketTest` stock portfolio valuation golden boundary, when to mock vs. when not to, brittle tests and over-mocking anti-patterns, **Mockito** at a glance, the **Test Pyramid (70 / 20 / 10)**, Martin Fowler's **Narrow vs. Broad** integration testing, and **CI/CD test layering** (plus **CCQ 2**).
> * **8.4 System Testing Panorama**: Bridging module seams to whole-product behavior, **Functional vs. Non-Functional** system testing axes, **Use-Case Flows** (Basic Flow, Alternative Flows, and Scenario Matrices), **Behavior-Driven Development (BDD)** (Three Amigos, `Given-When-Then`, Living Documentation, TDD vs. BDD), and **Web End-to-End (E2E)** engineering principles (stable locators, explicit waits, Page Object Model).
> * **8.5 Non-Functional System Testing**: Five essential quality defenses — **Usability** (Jakob's Law, Nielsen's 10 Heuristics, Heuristic Evaluation, Hallway Testing, A/B Testing), **Performance** (Load, Stress, Spike, Soak; P95/P99 latency, Saturation Point, Usage Profiles & Think Time), **Compatibility** (traffic-driven matrices), **Security** (OWASP Top 10, Shift-Left SAST/DAST/SCA/Fuzzing, CVSS gates), and **Resilience** (**RPO, RTO, MTBF, MTTR**, failover drills, Chaos Engineering; plus **CCQ 3**).
> * **8.6 Acceptance Testing**: **Verification vs. Validation**, the four acceptance testing types (**UAT, OAT, Contract & Regulatory, Alpha / Beta & Canary Releases**), writing measurable acceptance criteria with production-like data, **Go / No-Go** release gates, and common acceptance pitfalls.
> * **8.7 Conceptual Synthesis, Self-Assessment & References**: Chapter 8 panorama matrix, 12-item fill-in-the-blank conceptual review, classic literature, and **Appendix: Complete Solutions to All CCQs (1–3)**.

---

## 8.1 Integration Testing Foundations

> *"Two door handles each turn smoothly alone (unit tests pass), yet jam when mounted on the same double door. That is why we need integration testing."*

In Chapter 7, we verified individual software units in isolation using black-box techniques (equivalence partitioning, boundary value analysis, decision tables) and white-box coverage criteria (statement, branch, and basis path testing). **Chapter 8 climbs the upper right side of the V-Model**: first **Integration Testing**, which verifies that assembled modules honor each other's interface contracts, and then **System Testing** and **Acceptance Testing**, which judge the complete product from the user's, operator's, and customer's perspectives.

### 8.1.1 Why Do Green Unit Tests Still Fail When Assembled?

In the V-Model, each development artifact maps to a corresponding verification level:

| Test Level | Primary Scope & Target | Corresponding V-Model Artifact | What It Proves |
| :--- | :--- | :--- | :--- |
| **Unit Testing** | Internal logic of a single class or function in isolation | Detailed Design | Each part works correctly on its own assumptions |
| **Integration Testing** | Interfaces, parameter contracts, data passing, and collaboration across classes, modules, or services | Architectural & Interface Design | Parts fit together and honor shared contracts |
| **System Testing** | Whole assembled product (software + hardware + environment) as a black box | High-Level Requirements (SRS) | End-to-end journeys and quality attributes hold |
| **Acceptance Testing** | Business readiness and operational suitability judged by customers or end users | Business & User Needs | The product delivers the promised value and is ready for sign-off |

Many severe production defects **cannot exist inside a single module**; they live strictly in the **seams** between modules. Because unit tests frequently replace neighboring collaborators with mocks, those mocks merely encode the *author's own assumptions* about how the neighbor behaves—never proving that the real neighbor actually behaves that way.

Six classic categories of defects surface primarily during integration testing:

1. **Interface Version Drift:** One subsystem upgrades an API signature, DTO field name, or serialization format while its caller still compiles or invokes against an older version.
2. **Missing, Duplicated, or Conflicting Functions:** Two teams misunderstand responsibility boundaries—either neither team implements a required step (e.g., input sanitization), or both apply it twice (e.g., double-charging a discount or double-escaping HTML).
3. **Inconsistent Data Structures or Units:** One module emits distances in kilometers, timestamps in milliseconds, or currencies in cents, while the receiver interprets them as miles, seconds, or dollars.
4. **Client Violates a Server Precondition:** The caller passes `null`, an empty list, an unsorted array, or a zero divisor that the callee assumed was already validated upstream.
5. **Wrong Parameter Values or Order:** Two parameters share the same type (e.g., `transfer(String fromAccount, String toAccount)` or `(latitude, longitude)`), and the caller accidentally swaps their positions.
6. **Thread Conflicts and Deadlocks:** Concurrency bugs, race conditions, connection-pool exhaustion, and database lock inversions rarely appear when a single thread exercises an isolated class with in-memory doubles.

![System Integration Concept](../../img/ch07/system_integration_concept_en.svg)

*Figure 8.1.1: Integration testing bridges isolated unit verification and whole-system verification, targeting the interface seams where modules exchange data and control.*

---

### 8.1.2 Case Study: Two Green Classes, One Crash (Contract Mismatch)

To see how **100% passing unit tests** can still crash in production, consider a deliberately compact **contract mismatch** between a caller (`Calculator`) and its collaborator (`RealCalculatorService`). Each engineer assumes the **other side** guards against division by zero.

* **Caller (`Calculator`):** Delegates `divide(a, b)` to `CalculatorService` and assumes the **service** throws `IllegalArgumentException` when `b == 0`. In `CalculatorTest`, the developer programs a mock to throw `IllegalArgumentException` for `divide(6, 0)`. The unit test turns **green**.
* **Callee (`RealCalculatorService`):** Directly computes `a / b`, assuming the **caller** already validated `b != 0`. Its own unit tests only pass normal non-zero values (such as `6 / 2 = 3`). Its unit test also turns **green**.

```java
// Caller assumes service checks b == 0
public class Calculator {
    private final CalculatorService svc;
    public Calculator(CalculatorService svc) {
        this.svc = svc;
    }
    public int divide(int a, int b) {
        return svc.divide(a, b);
    }
}

// Callee assumes caller already checked b != 0
public class RealCalculatorService
        implements CalculatorService {
    @Override
    public int divide(int a, int b) {
        return a / b; // throws ArithmeticException!
    }
}
```

When we wire the **real** `Calculator` and `RealCalculatorService` together in an integration test and invoke `calculator.divide(6, 0)`:

* **Observed Result:** Java throws `ArithmeticException: / by zero` instead of the expected `IllegalArgumentException`.
* **Core Lesson:** A mock only validates **your assumption** about a collaborator; a real integration test validates that **both sides honor the exact same contract**.
* **Engineering Remedy:** Document preconditions and exception contracts explicitly on the `CalculatorService` interface (Design by Contract), enforce the guard on the responsible side, and back unit tests with an integration test using the real collaborator.

> 💡 **Beware the False Green Light:** Whenever a test double is hand-configured to return an idealized value or exception that the real implementation never produces, the unit suite reports a **false green light**—hiding a contract gap until assembly or production.

---

### 8.1.3 Design for Testability: Constructor Dependency Injection (DI)

Every incremental integration strategy in Section 8.2 depends on one foundational architectural habit: **Constructor Dependency Injection (DI)**. Instead of hardcoding a concrete collaborator inside a class, the class depends on an **abstract interface** and receives its implementation through its constructor.

| Dimension | Hardcoded Dependency (Anti-Pattern) | Interface + Constructor Injection (Testable Design) |
| :--- | :--- | :--- |
| **Wiring Mechanism** | Class instantiates collaborator internally via `new RealService()` | Caller passes any `Service` implementation into `new Client(service)` |
| **Parallel Development** | Cannot test caller until the real collaborator is finished | Caller can be tested immediately using a lightweight Stub |
| **Test Double Support** | Cannot swap in a Stub, Mock, or Fake without bytecode hacks | One production class supports Stubs, Mocks, Fakes, and real objects seamlessly |
| **Infrastructure Isolation** | Real databases, clocks, or network calls leak into every unit test | External boundaries are cleanly isolated behind interfaces |

```java
// Anti-Pattern: Hardcoded dependency traps tests
public class BadPrime {
    private final PrimeChecker checker =
            new RealPrimeChecker(); // locked!
}

// Testable Design: Interface + Constructor DI
public class Prime {
    private final PrimeChecker checker;
    public Prime(PrimeChecker checker) {
        this.checker = checker; // injectable!
    }
}
```

With Constructor DI in place, **one unmodified class** seamlessly supports three testing modes:
1. **Top-Down Integration:** Inject a hand-written **Stub** before lower modules exist.
2. **Isolated Unit Testing:** Inject a **Mock** to freeze external I/O or verify interactions.
3. **Bottom-Up Integration:** Inject the verified **real implementation** to test true cross-module collaboration.

---

## 8.2 Integration Strategies

> *"Never wire everything at once. Integrate in small steps so that every new failure points at the newest interface."*

Once modules are designed for testability, the central engineering decision is the **order of assembly**. That order determines which temporary test harness code (**Drivers** vs. **Stubs**) must be written, how quickly faults can be localized, and how early stakeholders can see a working top-level flow.

### 8.2.1 Big-Bang Integration (Non-Incremental Anti-Pattern)

In **Big-Bang Integration**, every module is developed independently and then wired together **all at once** at the end of the coding phase.

* **Apparent Appeal:** Zero temporary Drivers or Stubs need to be written.
* **Fatal Flaw:** When the assembled system crashes, fails to boot, or produces wrong results, **fault isolation is nearly impossible**. A single visible failure may be caused by dozens of simultaneous interface mismatches across every layer, turning debugging into an expensive guessing game.
* **Verdict:** Acceptable only for tiny, throwaway toy programs—never for production software.

---

### 8.2.2 Bottom-Up Integration: Start from the Leaves with Drivers

**Bottom-Up Integration** starts at the **lowest leaf modules** of the dependency tree—modules that have **zero outgoing dependencies**—and assembles upward layer by layer until the top control module joins.

* **Test Driver:** A lightweight temporary caller that invokes a lower-level module, feeds test inputs, and asserts on the returned outputs because the real parent module is not yet integrated. In **JUnit 5**, every `@Test` method **is itself a Test Driver**.
* **Five-Step Progression:**
  1. Test leaf modules (`E`, `F`, `G`, `D`) directly using Test Drivers.
  2. Replace the lower drivers with real parent modules (`B`, `C`) and drive those assembled clusters.
  3. Continue replacing drivers layer by layer until the top-level module (`A`) integrates the entire tree.
* **Strengths:** Drivers are easy to write; the foundation is rock solid before upper layers rely on it; every new failure is immediately localized to the newly added layer.
* **Weakness:** The user interface and top-level business flow are verified **last**, delaying visual demos to stakeholders.

![Bottom-Up Integration](../../img/ch07/HyQJGyS4T.png)

*Figure 8.2.1: Bottom-Up Integration starts at zero-dependency leaf modules driven by Test Drivers and progressively replaces drivers with real parent modules moving upward.*

#### Concrete Bottom-Up Walkthrough: `RealPrimeChecker` → `Prime`

Consider a prime-number generator where `Prime` depends on `PrimeChecker` (implemented by leaf class `RealPrimeChecker`):

```java
// Step 1: Verify leaf module with a JUnit Test Driver
@Test
void testRealIsPrimeDriver() {
    RealPrimeChecker checker = new RealPrimeChecker();
    assertTrue(checker.isPrime(2));
    assertFalse(checker.isPrime(10));
}

// Step 2: Assemble upward with real Prime via DI
@Test
void testBottomUpPrimeIntegration() {
    Prime prime = new Prime(new RealPrimeChecker());
    assertArrayEquals(
        new int[]{2, 3, 5, 7},
        prime.allPrime(10)
    );
}
```

Notice why Bottom-Up shines here: **zero Stubs and zero Mocks** are required. Once `RealPrimeChecker` passes Step 1, any failure in Step 2 points directly at `Prime`'s loop logic or its contract with `PrimeChecker`.

---

### 8.2.3 Top-Down Integration: Start from the Top with Stubs

**Top-Down Integration** starts from the **highest control or UI module** and moves downward. Whenever an upper module calls a lower module that has not yet been implemented, the team plugs in a **Test Stub**.

* **Test Stub:** A minimal stand-in that matches the lower module's interface signature and returns **canned (hardcoded) data** so the upper control flow can execute and be demonstrated early.
* **Five-Step Progression:**
  1. Test top module `A` wired to stubs `b`, `c`, `d`.
  2. Swap in real middle-layer modules `B`, `C`, `D`, backed by lower-layer stubs `e`, `f`, `g`.
  3. Progressively replace stubs downward until all leaf modules are real.
* **Strengths:** High-level control flow, architecture, and user interface can be verified and demonstrated **very early**.
* **Weakness:** **Writing realistic Stubs is significantly harder than writing Drivers.** A stub hardcoded for a handful of inputs breaks or misleads as soon as the caller expands its test scenarios.

![Top-Down Integration](../../img/ch07/Sye8GJrVT.png)

*Figure 8.2.2: Top-Down Integration validates the top control module first using Test Stubs for unfinished lower layers, then replaces stubs downward with real implementations.*

#### Concrete Top-Down Walkthrough: Three-Module Prime Printing Pipeline

Suppose three developers work in parallel on `display() → Prime.allPrime() → PrimeChecker.isPrime()`:

```java
// Stage 1: Stub allPrime() to test top-level display()
int[] allPrime(int n) {
    return new int[]{2, 3, 5, 7}; // canned array
}

// Stage 2: Real Prime + hand-written leaf Stub
class MockPrimeChecker implements PrimeChecker {
    public boolean isPrime(int n) {
        return (n == 2 || n == 3 || n == 5);
    }
}

@Test
void testTopDownWithStub() {
    Prime prime = new Prime(new MockPrimeChecker());
    assertArrayEquals(
        new int[]{2, 3, 5},
        prime.allPrime(5)
    );
}
```

* **Limitation Revealed:** Stage 2 passes for `allPrime(5)`, but expanding the test to `allPrime(10)` immediately breaks because `MockPrimeChecker` omitted `7`.
* **Stage 3 (Final Assembly):** Once `RealPrimeChecker` is finished, replace `MockPrimeChecker` with `new RealPrimeChecker()` to complete full integration.

---

### 8.2.4 Sandwich (Hybrid) Integration & Strategy Comparison

Because **writing Stubs is harder than writing Drivers**, industrial teams rarely rely purely on Top-Down or Bottom-Up. **Sandwich (Hybrid) Integration** combines both directions:
* **Upper Layer (UI / API Controllers):** Integrated **Top-Down** using Stubs so stakeholders see working workflows early.
* **Lower Layer (Core Algorithms / Data Access):** Integrated **Bottom-Up** using Drivers so foundational logic is battle-tested early.
* **Target Layer (Middle Business Services):** Both fronts meet and merge in the middle.

| Dimension | Big-Bang | Top-Down | Bottom-Up | Sandwich (Hybrid) |
| :--- | :--- | :--- | :--- | :--- |
| **Direction** | All at once | Top → Bottom | Bottom → Top | Both ends → meet in middle |
| **Test Harness** | None | **Stubs** (harder to write) | **Drivers** (easier to write) | Stubs on top, Drivers below |
| **Primary Strength** | No helper code | **Early UI & workflow validation** | **Solid foundation, easy fault isolation** | Early demos + rock-solid core |
| **Primary Risk** | **Zero fault isolation** | Stubs oversimplify real state | **Top flow & UI verified last** | Requires parallel schedule coordination |
| **Best Fit** | Toy projects only | Unstable requirements, UI-driven apps | Stable core algorithms & data layers | Large teams, parallel engineering |

#### Strategy Progression on a 7-Module `PrimeApp` Dependency Tree

Consider a 7-module tree where `A: PrimeApp` calls `B: PrimeService`, `C: Formatter`, and `D: AuditLogger`; `B` calls leaves `E: RealPrimeChecker` and `F: RangeValidator`; and `D` calls leaf `G: FileWriter`:

| Strategy | Step 1 | Step 2 | Step 3 (Final) | Prototype Visibility |
| :--- | :--- | :--- | :--- | :--- |
| **Bottom-Up** | Verify leaves `E, F, G` using Drivers for `B, D` (2 Drivers, 0 Stubs) | Integrate real `B, C, D` using Driver for `A` (1 Driver, 0 Stubs) | Connect real top `A` (7/7 real) | **Late** |
| **Top-Down** | Verify top `A` using Stubs for `B, C, D` (0 Drivers, 3 Stubs) | Replace with real `B, C, D` + Stubs for `E, F, G` (0 Drivers, 3 Stubs) | Replace stubs with real `E, F, G` (7/7 real) | **Early** |
| **Sandwich** | Parallel: top `A` with Stubs (`B, C, D`) AND leaves `E, F, G` with Drivers (`B, D`) | Merge at middle layer `B, C, D` replacing both Stubs and Drivers | Full 7/7 real system verified | **Early + Solid Core** |
| **Big-Bang** | Wait until all 7 modules finish; wire `A–G` simultaneously | Debug tangled failures across all seams | High risk of schedule overrun | **All-or-Nothing** |

---

<!-- id: ase-ch08-ccq1 -->
#### 🙋 **Concept Check (CCQ 1) — Choosing an Integration Strategy**

**Question**

An autonomous-driving team has fragile, overheating sensor hardware at the bottom and decision algorithms at the top. Which integration strategy is most reasonable at this stage?

- A. Big-Bang integration, then drive the whole vehicle on the road.
- B. Bottom-Up integration, reading the real sensor bus for long periods.
- C. Top-Down integration, using stubs to simulate radar data for the algorithms.
- D. Skip integration testing because unit tests already cover the sensor module.

[Interactive Activity](https://nlhsueh.github.io/nickedupocket/#/student/ase-ch08-ccq1)

<details>
<summary>Click to view Answer & Explanation</summary>

**Correct Answer**: C
**Explanation**: Fragile, overheating hardware should not be exercised until necessary. **Top-Down integration** uses **Stubs** to feed simulated radar and lidar streams into the decision-making algorithms, validating control and path planning safely and early. **A** offers no fault isolation and is dangerous; **B** risks damaging the hardware; **D** misses protocol, framing, and timing faults that only surface at the module interface.
</details>

---

## 8.3 Test Doubles & Integration Best Practices

> *"Isolate only what you cannot control, verify behavior through contracts, and keep integration tests fast enough to run on every commit."*

### 8.3.1 Gerard Meszaros's Five Test Doubles

Borrowed from the film industry's "stunt double," a **Test Double** is any substitute object used in place of a real dependency during testing. In JUnit 5, the `@Test` method serves as the **Driver**, while the substitutes isolating indirect inputs and outputs fall into **five distinct roles** classified by Gerard Meszaros:

| Test Double | Core Definition | Mnemonic | Verification Focus | Typical Example |
| :--- | :--- | :--- | :---: | :--- |
| **Dummy** | Passed solely to satisfy a required parameter list; never actually invoked | Placeholder | None | Passing `null` or `new DummyLogger()` to a constructor |
| **Stub** | Returns **canned answers** (controls indirect inputs to the SUT) | Tape recorder | **State** | Returning a frozen stock price `1035.0` |
| **Spy** | Wraps a **real object**, runs real code, and records calls made to it | Surveillance camera | **State + Behavior** | Verifying an audit service was called while keeping real formatting |
| **Mock** | Pre-programmed with expectations; verifies **interactions** (call count, arguments, order) | Strict examiner | **Behavior** | `verify(emailSvc, times(1)).send(receipt)` |
| **Fake** | A **working simplified implementation** unsuitable for production | Lightweight substitute | **State** | In-memory `H2` database or `HashMap`-backed `FakeUserRepository` |

> 💡 **State Verification vs. Behavior Verification:**
> * **State Verification** asserts on the **return value** or **final observable state** of the System Under Test (SUT) after execution (supported by **Stubs** and **Fakes**).
> * **Behavior Verification** asserts that the SUT **invoked its collaborators** with the expected arguments and call counts (supported by **Mocks**; **Spies** support both).

---

### 8.3.2 Case Study: Stock Portfolio Valuation (`MarketTest`)

Why are test doubles indispensable in real systems? Suppose `Market.getMarketValue()` computes a user's stock portfolio value by querying a live stock exchange API (`StockService`). If the test calls the real network:
1. **Non-Determinism:** TSMC (`2330`) trades at `1035.0` in the morning and `1050.0` in the afternoon—the assertion breaks every time the market moves.
2. **Slowness & Offline Failure:** The test fails whenever the build server lacks internet access or the exchange API rate-limits requests.

![Market UML Class Diagram](../../img/ch08/market_uml_en.svg)

*Figure 8.3.1: The `Market` UML class diagram illustrates the golden boundary of test doubles: stub the external `StockService` boundary while instantiating `Stock` domain entities as real objects.*

```java
// 1. Isolate live API with a StockService double
StockService svc = mock(StockService.class);
market.setStockService(svc);

// 2. Keep domain entities REAL (never mock Stock!)
Stock tsmc = new Stock("2330", "TSMC", 10);
Stock etf  = new Stock("0050", "0050", 100);
market.setStocks(List.of(tsmc, etf));

// 3. Stub prices for 100% determinism
when(svc.getPrice(tsmc)).thenReturn(1035.0);
when(svc.getPrice(etf)).thenReturn(195.0);

// 4. Assert: 1035 * 10 + 195 * 100 = 29,850.0
assertEquals(29850.0, market.getMarketValue());
```

**Golden Rule of Thumb:** Mock/stub **external I/O boundaries** (`StockService`); keep **domain entities and collections** (`Stock`, `List`) **real**.

---

### 8.3.3 When to Mock, When Not To, and Brittle Tests

Always test **observable behavior**, not internal implementation steps. Over-mocking turns a test suite from a safety net into an obstacle against refactoring.

| Isolate These (Good Candidates for Doubles) | Do NOT Mock These (Keep Real!) |
| :--- | :--- |
| External or third-party services (payment gateways, stock APIs, SMS/email) | Pure domain logic, pricing formulas, and algorithms |
| Slow or shared infrastructure (remote databases, file systems, message brokers) | Value objects, DTOs, and domain entities (`Stock`, `Order`) |
| Unfinished modules during parallel Top-Down development | Standard library collections (`List`, `Map`, `Set`) |
| **Non-deterministic sources** (system clock `Clock`, random number generators) | Internal helper methods inside the class under test |

#### Brittle Tests and Three Over-Mocking Anti-Patterns

A **brittle test** breaks whenever a developer performs a harmless internal refactoring (such as rewriting a `for` loop into a Java Stream) even though the public behavior is 100% unchanged. Three anti-patterns drive brittleness:

1. **Mock Everything:** The test replaces every collaborator with mocks and re-types the production logic in Mockito syntax, testing nothing except that the code matches itself.
2. **Over-Verify Internals:** Asserting exact invocation counts on private or internal helper steps locks the test to one specific implementation.
3. **Mock Contract Drift:** When a real collaborator changes its return type, exception, or side effect, outdated mocks continue returning the old answer—producing **false green lights**. Every mocked boundary owned by your team must be backed by real integration tests.

---

### 8.3.4 Mockito at a Glance

Modern frameworks like **Mockito** generate test doubles dynamically at runtime, eliminating boilerplate hand-written stub classes:

| Capability | Typical Mockito API | Purpose |
| :--- | :--- | :--- |
| **Create a double** | `mock(Type.class)` / `@Mock` | Creates an empty shell; unstubbed calls return `0`, `false`, or `null` |
| **Wrap a real object** | `spy(obj)` / `@Spy` | Executes real methods unless specific methods are explicitly stubbed |
| **Auto-assemble SUT** | `@InjectMocks` | Instantiates the class under test and injects `@Mock`/`@Spy` fields |
| **Program a response** | `when(...).thenReturn(...)` | Returns a fixed value, or uses `thenThrow(...)` to simulate failures |
| **Verify interaction** | `verify(mock, times(n))` | Asserts call counts, `never()`, `atLeastOnce()`, or argument matchers |

---

### 8.3.5 Integration Testing in Practice: Pyramid, Narrow vs. Broad, and CI Layering

A sustainable test strategy balances **speed**, **fault isolation**, and **realism**:

1. **The Test Pyramid (70 / 20 / 10 Guideline):**
   * **Unit Tests (~70%):** Millisecond execution, high logic-combination coverage, but blind to contract mismatches.
   * **Integration Tests (~20%):** Highest return on investment—verifies module seams, serialization, SQL queries, and external boundaries.
   * **End-to-End (E2E) Tests (~10%):** Maximum realism across UI and backend, but slow, expensive, and prone to flakiness.
2. **Narrow vs. Broad Integration Tests (Martin Fowler):**
   * **Narrow Integration:** Exercises **one adjacent module pair or one external boundary** (e.g., repository + real container DB) while doubling unrelated services. Fast, deterministic, and run on **every commit**.
   * **Broad Integration:** Connects **multiple real subsystems** together across live or staging infrastructure. High realism, run **nightly or before release**.
3. **CI/CD Pipeline Layering:**

| Pipeline Stage | Target Duration | Suites Executed | Primary Goal |
| :--- | :--- | :--- | :--- |
| **Local / Pre-Commit** | Seconds | Unit tests + Narrow integration | Instant developer feedback before pushing |
| **Pull Request (PR)** | 1–5 minutes | Cross-module assembly, boundary & exception tests | Prevent contract regressions from merging |
| **Nightly / Pre-Release** | 15–60+ minutes | Broad integration, performance, security, acceptance | Full release-readiness confidence |

4. **Five Integration Anti-Patterns to Avoid:**
   * **Over-mocking** internal domain classes.
   * **Shared mutable state** across tests (causing order-dependent failures).
   * **Happy-path only** testing (ignoring timeouts, network errors, and constraint violations).
   * **Hardcoded `Thread.sleep()`** (creating slow, **flaky tests** that pass and fail randomly).
   * **Ice-Cream Cone Anti-Pattern** (inverting the pyramid by pushing almost all verification into slow, brittle UI E2E tests).

---

<!-- id: ase-ch08-ccq2 -->
#### 🙋 **Concept Check (CCQ 2) — Over-Mocking**

**Question**

A reviewer tells a developer to avoid mocking the tax calculator, the discount engine, and the order entity in a checkout test. Which of the following is **NOT** a drawback of over-mocking?

- A. Refactoring helper methods makes tests fail unexpectedly (brittle tests).
- B. The test merely re-types production logic in Mockito syntax.
- C. Contract changes of real dependencies are hidden, giving false green lights.
- D. The test automatically exercises real database locks and finds deadlocks.

[Interactive Activity](https://nlhsueh.github.io/nickedupocket/#/student/ase-ch08-ccq2)

<details>
<summary>Click to view Answer & Explanation</summary>

**Correct Answer**: D
**Explanation**: A mock is a pure in-memory shell with **no real database locking or transaction isolation**, so it can never automatically exercise database locks or uncover deadlocks—that is a blind spot of over-mocking, not a drawback caused by it (and certainly not a capability it possesses). **A, B, and C** are the three classic harms of over-mocking: brittle tests, duplicated production logic, and false green lights.
</details>

---

## 8.4 System Testing Panorama

> *"System testing assembles hardware and software completely and judges the product like a real user or operator: do the flows work, and does it stand up under stress, attack, and failure?"*

### 8.4.1 Functional vs. Non-Functional System Testing

**System Testing** is the first level in the V-Model that treats the fully assembled product as a **black box** running in a realistic production-like environment. Local green lights from unit and integration tests cannot guarantee a usable system: session expiration, broken cross-page navigation, state loss between checkout steps, or memory leaks under sustained load only surface when the entire user journey runs end-to-end.

System testing spans two orthogonal axes:

1. **Functional Axis (*"Do the right things"*):**
   * **Use-Case Flows:** End-to-end verification of basic flows, alternative flows, and exception branches.
   * **BDD & Web E2E:** Executable specifications aligned across business and engineering, automated through browser drivers for critical journeys.
2. **Non-Functional Axis (*"Do them well, fast, safely, and reliably"*):**
   * **Usability:** Easy to learn, efficient, and error-tolerant.
   * **Performance:** Fast response times and predictable capacity under load.
   * **Compatibility, Security, and Resilience:** Runs across target environments, resists attackers, and recovers gracefully from failure.

![System Testing Panorama](../../img/ch08/system_testing_panorama_en.svg)

*Figure 8.4.1: System testing evaluates the assembled system along both the Functional axis (use-case flows, BDD, E2E) and the Non-Functional axis (usability, performance, compatibility, security, resilience), leading into customer Acceptance Testing.*

---

### 8.4.2 Use Cases and Flows: Deriving System Test Scenarios

A **Use Case** scripts the goal-oriented dialogue between an **Actor** (human user or external system) and the **System**. Because use cases are authored during **requirements analysis** (not after integration!), they serve both as development specifications and as the direct blueprint for system test scenarios.

* **Basic Flow (BF):** The primary, error-free "happy path" that achieves the actor's goal.
* **Alternative Flows (AF):** Valid branches and exception paths—for example, in a library or ATM system: *book already borrowed*, *borrowing limit exceeded*, *wrong PIN entered three times*, or *cash not taken within timeout*.
* **Scenario Matrix:** System test scenarios are systematically derived by combining flows:

| Scenario ID | Flow Combination | Representative Verification Target |
| :--- | :--- | :--- |
| **SC-01** | `BF` | Standard happy path completes and updates state |
| **SC-02** | `BF + AF1` | First alternative branch (e.g., item already borrowed) handled cleanly |
| **SC-03** | `BF + AF2` | Second alternative branch (e.g., over borrow limit) rejects request |
| **SC-04** | `BF + AF1 + AF3` | Multi-branch recovery path returns to basic flow or exits safely |

> ⚠️ **Two Common Myths to Debunk:**
> 1. *"Use cases are written after integration testing."* — **False.** Use cases are defined during requirements engineering so system tests can be planned early.
> 2. *"Testing only the basic flow (or only alternative flows) is enough."* — **False.** Complete functional system coverage requires exercising the **basic flow AND every alternative flow** (plus realistic multi-branch combinations).

![Use Case Flows](../../img/ch08/use_case_flows_en.svg)

*Figure 8.4.2: Deriving concrete system test scenarios from a Use Case's Basic Flow (BF) and Alternative Flows (AF1, AF2, ...).*

---

### 8.4.3 BDD and Web End-to-End Testing in One Picture

#### Behavior-Driven Development (BDD)

**Behavior-Driven Development (BDD)** bridges communication gaps between business and engineering by agreeing on concrete examples *before* coding begins:

* **The Three Amigos:** Before implementing a story, the **Product Owner (PO — business value)**, **Developer (Dev — technical feasibility)**, and **Tester (QA — edge cases & exceptions)** collaborate to write shared examples.
* **Specification by Example (`Given-When-Then`):** Scenarios are written in plain, structured language (such as Gherkin) that double as **Living Documentation**—executable specifications that automatically verify themselves on every build.
* **TDD vs. BDD:** **TDD** asks *"Did we build the thing right?"* (code correctness and design); **BDD** asks *"Did we build the right thing?"* (shared business behavior).

```gherkin
Scenario: Reject withdrawal when balance is insufficient
  Given an account with balance 500 TWD
  When the customer requests to withdraw 1000 TWD
  Then the withdrawal is declined with "Insufficient funds"
  And the account balance remains 500 TWD
```

#### Web End-to-End (E2E) Engineering Principles

Unstable Web E2E suites rarely fail because of the testing tool itself; they fail because of **fragile locators**, **arbitrary timing assumptions**, and **polluted test data**. Four principles keep E2E suites maintainable:

1. **Prefer Stable Locators & Explicit Waits:** Target elements by semantic attributes (`id`, `data-testid`, ARIA `role`) rather than brittle CSS paths or XPath indices. Wait explicitly for observable UI conditions (element visible, API response received) and **never use hardcoded `sleep()` calls**.
2. **Encapsulate Pages with the Page Object Model (POM):** Isolate UI selectors and page interactions inside dedicated Page Object classes so that a layout redesign requires updating only one class rather than fifty test scripts.
3. **Reserve UI E2E for Core Journeys:** Test only high-value user journeys through the browser (e.g., login → search → cart → checkout); push combinatorial validation down to fast unit and API integration tests.
4. **Evolution of E2E Automation:** Tooling has evolved across three generations: **Record-and-Replay** → **Scripted Browser Drivers** (Selenium, Playwright, Cypress) → **AI Testing Agents** combining computer vision with live DOM inspection.

---

## 8.5 Non-Functional System Testing

> *"Correct functions are only the entry ticket. Real systems must be learnable, fast, portable, safe, and able to heal."*

Non-functional quality attributes frequently determine whether users adopt or abandon a product. Section 8.5 surveys five critical quality defenses.

### 8.5.1 Usability Testing

**Jakob's Law** reminds engineers that users spend most of their time on *other* products—so they expect your interface to behave consistently with familiar conventions. Usability testing verifies that a system is **learnable, efficient, and hard to misuse**.

#### Jakob Nielsen's 10 Usability Heuristics (Checklist Overview)

| # | Heuristic | Core Principle |
| :---: | :--- | :--- |
| 1 | **Visibility of System Status** | Always keep users informed of what is happening via timely feedback |
| 2 | **Match Between System & Real World** | Speak the user's language and follow real-world conventions |
| 3 | **User Control and Freedom** | Provide clear "emergency exits" (undo, redo, cancel) |
| 4 | **Consistency and Standards** | Follow platform conventions so identical terms/icons mean identical things |
| 5 | **Error Prevention** | Eliminate error-prone conditions or ask for confirmation before destructive actions |
| 6 | **Recognition Rather Than Recall** | Make options, actions, and context visible rather than forcing memorization |
| 7 | **Flexibility and Efficiency of Use** | Support accelerators (shortcuts, presets) for expert users without cluttering novices |
| 8 | **Aesthetic and Minimalist Design** | Remove irrelevant information that competes with essential content |
| 9 | **Help Users Recognize, Diagnose & Recover** | Express error messages in plain language and suggest constructive fixes |
| 10 | **Help and Documentation** | Provide concise, searchable, task-focused help when needed |

#### Three Usability Evaluation Methods

1. **Heuristic Evaluation:** 3 to 5 UX experts independently inspect the interface against Nielsen's 10 heuristics. Fast and low-cost, ideal early in design.
2. **Hallway Testing (Think-Aloud):** Recruit 5 to 6 people outside the project team and ask them to complete realistic tasks while speaking their thoughts aloud. Empirically, **about 5 users** uncover roughly 80–85% of severe usability issues.
3. **A/B Testing:** Randomly split live production traffic between Variant A (control) and Variant B (treatment), measuring statistically significant differences in **click-through rate (CTR)**, **conversion rate**, or task completion time.

![A/B Testing Flow](../../img/ch08/ab_testing_flow_en.svg)

*Figure 8.5.1: Online A/B testing randomly partitions live users between Control (A) and Variant (B) to evaluate usability and business impact with quantitative metrics.*

---

### 8.5.2 Performance Testing: Load, Stress, Spike, and Soak

Performance testing answers three engineering questions: **how fast is the system, how many concurrent users can it serve, and where does it break?**

#### Four Performance Test Types

| Test Type | Workload Pattern | Primary Engineering Question |
| :--- | :--- | :--- |
| **Load Testing** | Expected normal and peak target traffic | Does the system meet its SLA under planned production load? |
| **Stress Testing** | Gradually pushed **beyond** design capacity | Where is the breaking point, and does the system fail gracefully? |
| **Spike Testing** | Sudden, extreme traffic surge (e.g., concert tickets, midnight sale) | Can autoscaling and queues absorb an abrupt vertical burst? |
| **Soak (Endurance) Testing** | Sustained normal load for **24 to 72 hours** | Are there slow **memory leaks**, file-handle leaks, or DB connection exhaustion? |

#### Core Terminology & Golden Metrics

* **Key Terms:** **Response Time** (end-to-end user wait), **Latency** (network/processing delay), **Throughput** (requests per second, RPS / TPS), and **Scalability** (**Scale Up** = bigger machine vs. **Scale Out** = more machines).
* **Realistic Usage Profile & Think Time:** Model real user ratios (e.g., *Browse 70%, Search 20%, Checkout 10%*) and insert realistic **Think Time** (pauses between clicks). Always execute in three phases: **Warm-up (Ramp Up) → Hold Peak → Cool-down (Ramp Down)**.
* **Watch Tail Latency (P95 / P99), Not Averages:** Averages hide pain—if 95% of requests take `50ms` and 5% take `4,000ms`, the average looks deceptively fast (`247ms`) while 1 in 20 users suffers a 4-second freeze.
* **Saturation Point:** The inflection point where adding more concurrent users causes **throughput to plateau** while **latency climbs steeply** and error rates surge.
* **Monitoring + CI Gates:** Never run load generators blindly—correlate latency and error rate with **CPU, Garbage Collection (GC), and database lock waits**, and enforce automated performance thresholds in CI using tools like **k6** or **JMeter**.

---

### 8.5.3 Compatibility, Security, and Resilience: Three More Lines of Defense

Modern teams treat compatibility, security, and resilience as **automated quality gates in CI/CD**, not last-minute manual checklists before release.

![Non-Functional Quality Shield](../../img/ch08/nfr_shield_overview_en.svg)

*Figure 8.5.2: Compatibility, Security, and Resilience form three continuous non-functional shields protecting the product across platforms, adversaries, and infrastructure failures.*

1. **Compatibility Testing (*"Runs Everywhere"*):**
   * Verify behavior across matrices of **operating systems, browser engines (Chromium, WebKit, Gecko), screen sizes/devices, database versions, and backward-compatible API versions**.
   * Because testing every combination is infeasible, prioritize the **top browser and device combinations observed in real user traffic analytics**.
2. **Security Testing (*"Resists Attack"*):**
   * Adopt an **attacker's mindset** and follow the rule **"never trust external input."**
   * Defend against the **OWASP Top 10**—especially *Broken Access Control*, *Injection (SQL/Command/XSS)*, and *Vulnerable and Outdated Components*.
   * **Shift Security Left** into CI/CD using four automated techniques:
     * **SAST** (Static Application Security Testing): scans source code for vulnerability patterns.
     * **DAST** (Dynamic Application Security Testing): probes running applications from the outside like an attacker.
     * **SCA** (Software Composition Analysis): scans third-party libraries for known CVEs.
     * **Fuzzing:** feeds malformed, randomized inputs to expose crashes and parser flaws.
   * Block releases automatically when critical or high **CVSS** (Common Vulnerability Scoring System) vulnerabilities are detected.
3. **Resilience & Recovery Testing (*"Heals Itself"*):**
   * Quantify disaster-recovery targets with two core objectives:
     * **RPO (Recovery Point Objective):** Maximum tolerable **data loss window** (looks *backward* from the outage to the last safe backup/replica).
     * **RTO (Recovery Time Objective):** Maximum tolerable **downtime** (looks *forward* from the outage until service is restored).
   * Track operational reliability with **MTBF** (Mean Time Between Failures — higher is better) and **MTTR** (Mean Time To Recovery — lower is better), enforcing **`MTTR ≤ RTO`**.
   * Verify recovery proactively via **failover drills** and **Chaos Engineering** (deliberately injecting faults in controlled environments). Remember the operational maxim: ***"A backup that has never been restored is not a backup."***

---

<!-- id: ase-ch08-ccq3 -->
#### 🙋 **Concept Check (CCQ 3) — Resilience Metrics**

**Question**

A bank's disaster-recovery specification states: *"After a data-center power failure, the standby site must restore transfers within **3 minutes**, and **no confirmed transaction may be lost**."* Which metrics do these two requirements correspond to, in order?

- A. MTBF = 3 minutes, MTTR = 0 seconds.
- B. RPO = 3 minutes, RTO = 0 seconds.
- C. RTO = 3 minutes, RPO = 0 seconds.
- D. MTTR = 3 minutes, MTBF = 0 seconds.

[Interactive Activity](https://nlhsueh.github.io/nickedupocket/#/student/ase-ch08-ccq3)

<details>
<summary>Click to view Answer & Explanation</summary>

**Correct Answer**: C
**Explanation**: **RTO (Recovery Time Objective)** caps maximum tolerable **downtime**—restoring transfers within 3 minutes means `RTO = 3 minutes`. **RPO (Recovery Point Objective)** caps maximum tolerable **data loss**—losing zero confirmed transactions means `RPO = 0 seconds`. **MTBF** and **MTTR** are historical statistical averages of failure spacing and repair duration, not contractual recovery objectives.
</details>

---

## 8.6 Acceptance Testing

> *"System testing shows the team built the system right (**Verification**). Acceptance testing lets the customer judge whether it is the right system (**Validation**)."*

Sitting at the very top of the V-Model, **Acceptance Testing** is the commercial delivery gate. Its goal is no longer hunting for low-level coding bugs; its goal is building **stakeholder confidence to sign off and launch**.

### 8.6.1 Four Types of Acceptance Testing

| Acceptance Type | Primary Evaluators | Core Focus & Modern Practice |
| :--- | :--- | :--- |
| **UAT (User Acceptance Testing)** | Customers or business end-users | Execute real business workflows to confirm business value |
| **OAT (Operational Acceptance Testing)** | Operations / SRE / IT admins | Verify backup & restore, monitoring alerts, log retention, security patching, and runbooks |
| **Contract & Regulatory Acceptance** | Legal, compliance, auditors | Verify contractual SLAs, data privacy (GDPR / PDPA), and industry regulations |
| **Alpha / Beta Testing** | Internal staff (Alpha) → external early adopters (Beta) | Controlled internal trial followed by real-world external exposure; modern teams frequently run **Canary Releases** (gradually shifting 1% → 10% → 100% of traffic) |

![Acceptance Testing Flow](../../img/ch08/acceptance_testing_flow_en.svg)

*Figure 8.6.1: Acceptance testing progresses from measurable criteria and UAT/OAT/Alpha-Beta validation to a formal Go / No-Go release decision.*

---

### 8.6.2 Measurable Acceptance Criteria, Go / No-Go Gates & Common Traps

Agreeing on **objective, measurable acceptance criteria** up front prevents endless, subjective *"it just feels wrong"* disputes at delivery time.

1. **Characteristics of Strong Acceptance Criteria:**
   * **Testable & Unambiguous:** Expressed as concrete `Given-When-Then` scenarios rather than vague adjectives.
   * **Includes Non-Functional Thresholds:** Explicitly states latency (`P95 < 300ms`), concurrency, security (zero high-CVSS flaws), and recovery (`RTO`, `RPO`) bars.
   * **Production-Like Sanitized Data:** Testing with 10 dummy rows hides slow queries and pagination bugs that immediately freeze when loaded with 100,000 real records.
2. **Formal Go / No-Go Release Checklist:**
   * All **P0 (Blocker)** and **P1 (Critical)** defects are fixed and verified.
   * Both **UAT** (business) and **OAT** (operations) have formally signed off.
   * **Rollback plan**, feature flags, and live launch monitoring dashboards are tested and ready.
3. **Three Classic Acceptance Traps to Avoid:**
   * **Scope Creep During Acceptance:** New feature wishes discovered during UAT must be logged as **change requests for the next release**, not used to block sign-off on agreed scope.
   * **Engineers Impersonating Users:** Developers know the happy path by heart and unconsciously avoid traps that real business users hit immediately.
   * **No Defect Severity Scale:** Without agreed definitions of P0–P3 severity, a cosmetic typo can derail an entire launch.

---

## 8.7 Conceptual Synthesis, Self-Assessment & References

### 8.7.1 Chapter 8 Panorama Matrix

| Testing Dimension | Core Engineering Question | Representative Methods & Metrics |
| :--- | :--- | :--- |
| **Integration Foundations (8.1)** | Do assembled modules honor the same interface contract? | Six integration faults, Constructor DI, real-collaborator tests |
| **Integration Strategies (8.2)** | In what order should modules be assembled? | Bottom-Up (Drivers), Top-Down (Stubs), Sandwich, avoid Big-Bang |
| **Test Doubles & CI (8.3)** | What should be isolated vs. kept real, and when should tests run? | Dummy/Stub/Spy/Mock/Fake, Mockito, 70/20/10 Pyramid, Narrow vs. Broad, CI layers |
| **Use Cases, BDD & E2E (8.4)** | Do end-to-end journeys and branches work reliably? | Basic + Alternative Flows, Scenario Matrix, Given-When-Then, Page Object, explicit waits |
| **Usability & Performance (8.5)** | Is it intuitive, fast, and scalable under load? | Nielsen 10 Heuristics, Hallway (5 users), A/B; Load/Stress/Spike/Soak, P95/P99, Saturation Point |
| **Compatibility, Security, Resilience (8.5)** | Does it run everywhere, resist attack, and self-heal? | Traffic matrix, OWASP Top 10, SAST/DAST/SCA, CVSS, RPO/RTO, Chaos Engineering |
| **Acceptance Testing (8.6)** | Does it deliver business value and qualify for sign-off? | UAT / OAT, Contract/Regulatory, Alpha / Beta / Canary, Go / No-Go gate |

---

### 8.7.2 Comprehensive Conceptual Review: 12 Fill-in-the-Blank Quizzes

> **🏷️ Word Bank:**
> `Constructor DI` · `Test Driver` · `Test Stub` · `Sandwich Integration` · `Fake` · `Brittle Test` · `Narrow Integration` · `Page Object Model` · `Soak Testing` · `Saturation Point` · `RPO (Recovery Point Objective)` · `OAT (Operational Acceptance Testing)`

1. Passing a collaborator interface into a class constructor so the class can accept a Stub, Mock, or real implementation without modification is called **[ Constructor DI ]**.
2. In Bottom-Up integration, a lightweight caller that invokes leaf modules and checks outputs (such as a JUnit `@Test` method) acts as a **[ Test Driver ]**.
3. In Top-Down integration, a minimal stand-in returning canned data for an unfinished lower-level module is called a **[ Test Stub ]**.
4. Combining Top-Down testing for the UI layer with Bottom-Up testing for the core foundation so both fronts meet at the middle service layer is known as **[ Sandwich Integration ]**.
5. Among Meszaros's five test doubles, a working simplified implementation such as an in-memory database is a **[ Fake ]**.
6. A test coupled to internal implementation steps that turns red during harmless refactoring even though public behavior is unchanged is called a **[ Brittle Test ]**.
7. Testing a single adjacent module pair or external boundary while doubling unrelated dependencies so it can run on every commit is **[ Narrow Integration ]**.
8. Encapsulating web UI selectors and user interactions inside dedicated classes to reduce E2E maintenance cost is the **[ Page Object Model ]**.
9. Running normal production load continuously for 24 to 72 hours to expose slow memory leaks or resource exhaustion is called **[ Soak Testing ]**.
10. On a performance curve, the inflection point where throughput plateaus while latency climbs steeply is the **[ Saturation Point ]**.
11. The disaster-recovery objective specifying the maximum tolerable window of **data loss** looking backward from a failure is **[ RPO (Recovery Point Objective) ]**.
12. Acceptance testing performed by SRE or IT staff to verify backup/restore procedures, monitoring, logging, and compliance before launch is **[ OAT (Operational Acceptance Testing) ]**.

---

### 8.7.3 Classic Literature & Essential References

* **Meszaros, G. (2007).** *xUnit Test Patterns: Refactoring Test Code*. Addison-Wesley. *(Definitive taxonomy of the five Test Doubles: Dummy, Stub, Spy, Mock, Fake).*
* **Fowler, M. (2007 / 2018).** *Mocks Aren't Stubs* & *ContractTest / Narrow vs. Broad Integration Tests*. martinfowler.com.
* **Khorikov, V. (2020).** *Unit Testing Principles, Practices, and Patterns*. Manning Publications. *(Authoritative analysis of brittle tests, over-mocking, and observable behavior).*
* **Wynne, M., & Hellesøy, A. (2017).** *The Cucumber Book: Behaviour-Driven Development for Testers and Developers* (2nd ed.). Pragmatic Bookshelf.
* **Nielsen, J. (1994).** *Usability Engineering*. Morgan Kaufmann. *(Ten Usability Heuristics and the 5-user hallway testing curve).*
* **OWASP Foundation.** *OWASP Top 10 Web Application Security Risks*. owasp.org.
* **Sommerville, I. (2016).** *Software Engineering* (10th ed., Chapter 8: Software Testing). Pearson.

---

## Appendix: Complete Solutions to All Concept Check Questions (CCQ 1–3)

| Question | Ans | Core Principle & Detailed Engineering Rationale |
| :--- | :---: | :--- |
| **CCQ 1 (Sec 8.2)**<br>*Integration Strategy* | **C** | **Top-Down with Stubs Protects Fragile Hardware:** Fragile, overheating bottom-layer sensors should not be stressed prematurely. Feeding simulated radar/lidar data via **Stubs** allows safe, early validation of top-level decision algorithms. Big-Bang (**A**) destroys fault isolation; Bottom-Up (**B**) risks hardware damage; skipping integration (**D**) misses interface protocol and timing faults. |
| **CCQ 2 (Sec 8.3)**<br>*Over-Mocking* | **D** | **Mocks Have No Real Infrastructure Locks:** A Mockito double is an in-memory shell with zero database locking or transaction isolation, so it *cannot* uncover deadlocks (that is a blind spot of over-mocking, not a drawback it causes). Options **A** (brittle tests), **B** (re-typing production logic), and **C** (hidden contract drift / false green lights) are all real harms of over-mocking. |
| **CCQ 3 (Sec 8.5)**<br>*Resilience Metrics* | **C** | **RTO = Downtime, RPO = Data Loss:** Restoring transfer service within 3 minutes sets **RTO = 3 minutes** (looking forward from outage to recovery). Losing zero confirmed transactions sets **RPO = 0 seconds** (looking backward from outage to the last safe copy). MTBF and MTTR measure historical averages rather than recovery objectives. |
