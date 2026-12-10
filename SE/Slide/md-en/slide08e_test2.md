---
marp: true
theme: ase-theme
title: 'Software Engineering'
paginate: true
header: 'Software Engineering | Ch 08: Software Testing II - Integration Testing and System Testing'
footer: '[nlh·teach](https://nlhsueh.github.io/teach/) · [Software Engineering](../../index.html#en) <span class="footer-nav-group"><a class="footer-ch-nav" href="slide07e_test.html" title="Previous Chapter: Ch 07 Software Testing I" aria-label="Previous Chapter: Ch 07 Software Testing I">‹</a></span>'
---

<!-- _class: lead -->
<!-- header: '' -->

# Software Engineering

### Chapter 8: Software Testing II — Integration Testing and System Testing

**Prof. Nien-Lin Hsueh**
Department of Information Engineering and Computer Science
Feng Chia University

<!--
Chapter 7 verified individual units with black-box and white-box techniques. Chapter 8 climbs the upper levels of the V-Model: first integration testing, which checks that modules honor each other's contracts, then system testing and acceptance testing, which judge the whole product against functional and non-functional requirements.

💡 難字與專業術語解說：
- integration testing: 整合測試（驗證多個模組組合後的介面與協作是否正確）
- system testing: 系統測試（站在完整系統與使用者視角驗證功能與非功能需求）
- acceptance testing: 驗收測試（由客戶或使用者確認系統是否值得簽收上線）
-->
---
<!-- _class: outline-slide -->
<!-- header: 'Chapter 8: Roadmap & Core Curriculum' -->

## Chapter 8: Roadmap & Core Curriculum

<div class="outline-columns">
  <div>
    <h3>Part 1: Integration Testing</h3>
    <ul>
      <li><a href="#3"><b>8.1 Integration Testing Foundations:</b></a> Why green unit tests still fail together, six interface faults, contract mismatch, design for testability with Constructor DI.</li>
      <li><a href="#7"><b>8.2 Integration Strategies:</b></a> Big-Bang, Bottom-Up (Drivers), Top-Down (Stubs), Sandwich, and how to choose among them.</li>
      <li><a href="#16"><b>8.3 Test Doubles &amp; Integration Best Practices:</b></a> Dummy, Stub, Spy, Mock, Fake; when to mock; Mockito at a glance; brittle tests; narrow vs. broad integration; CI layering.</li>
    </ul>
  </div>
  <div>
    <h3>Part 2: System &amp; Acceptance Testing</h3>
    <ul>
      <li><a href="#24"><b>8.4 System Testing Panorama:</b></a> Functional vs. non-functional testing, use-case flows (basic and alternative), BDD and Web E2E in one picture.</li>
      <li><a href="#28"><b>8.5 Non-Functional System Testing:</b></a> Usability, performance and load, compatibility, security, resilience (RPO / RTO).</li>
      <li><a href="#34"><b>8.6 Acceptance Testing:</b></a> Alpha / Beta, UAT / OAT, acceptance criteria and Go / No-Go decisions.</li>
    </ul>
  </div>
</div>

<!--
Part 1 follows the classic integration story. We first expose why units that pass alone can still break together, then compare the four integration strategies, and finally learn how test doubles and sound practices keep integration tests fast and trustworthy.

Part 2 gives a panoramic map of system testing rather than tool-level detail. We separate functional from non-functional concerns, walk through usability, performance, compatibility, security and resilience, and close with acceptance testing as the commercial delivery gate.

💡 難字與專業術語解說：
- test double: 測試替身（用來取代真實相依物件的模擬物件總稱）
- non-functional testing: 非功能測試（驗證效能、可用性、安全等品質屬性而非功能對錯）
-->
---
<!-- _class: lead -->
<!-- header: '8.1 Integration Testing Foundations' -->

# **8.1 Integration Testing Foundations**

> "Two door handles each turn smoothly alone (unit tests pass), yet jam when mounted on the same double door. That is why we need integration testing."

<!--
Unit tests prove each part works in isolation. Integration testing proves that the parts fit together.

💡 難字與專業術語解說：
- interface contract: 介面契約（呼叫端與被呼叫端對參數、回傳值與例外的共同約定）
-->
---
<!-- header: '8.1 Integration Testing Foundations' -->

## Why Do Green Unit Tests Still Fail When Assembled?

<div class="card-deck">

> Integration testing checks **interfaces, data passing and collaboration** among classes, modules or services, the layer between unit and system testing in the V-Model.

<div class="split64">
<div class="left">

- **Three levels:**
  - **Unit:** internal logic of one class (detailed design).
  - **Integration:** interface and parameter contracts among modules.
  - **System:** whole product behavior and quality (requirements).
- **Six faults that appear mainly at integration:**
  1. Interface version drift.
  2. Missing, duplicated or conflicting functions.
  3. Inconsistent data structures or units.
  4. Client violates a server precondition.
  5. Wrong parameter values or order.
  6. Thread conflicts and deadlocks.

</div>
<div class="right">

<img src="../../img/ch07/system_integration_concept_en.svg" alt="Integration concept" style="height: 415px !important; max-height: 415px !important; width: auto !important; object-fit: contain;" />

</div>
</div>
</div>

<!--
The V-Model pairs each development level with a test level. Many defects cannot exist inside a single module; they live in the seams, such as a changed interface signature, disagreeing units, or two sides each assuming the other validates the input. Unit tests, which often replace neighbors with mocks, encode the author's assumptions and therefore cannot reveal these seam defects.

💡 難字與專業術語解說：
- interface version drift: 介面版本漂移（一方升級介面而另一方仍用舊版）
- precondition: 前置條件（呼叫方法前必須成立的條件）
-->
---
<!-- header: '8.1 Integration Testing Foundations' -->

## Case: Two Green Classes, One Crash

<div class="card-deck">

> A contract mismatch: each engineer assumes the **other side** guards against division by zero.

<div class="two-columns">
<div class="card" data-marpit-fragment>

### Each Side Looks Correct Alone
- **Caller (Calculator):** delegates `divide(a, b)` to the service and assumes the **service** throws `IllegalArgumentException` when `b = 0`.
- **Unit test with a mock:** the mock is told to throw that exception, so the test is **green**.
- **Callee (RealCalculatorService):** simply computes `a / b`, assuming the **caller** already checked `b != 0`; its own tests only use normal values, also **green**.

</div>
<div class="card" data-marpit-fragment>

### Real Integration Exposes the Gap
- **Wire the real classes together** and call `divide(6, 0)`.
- **Result:** `ArithmeticException (/ by zero)` instead of the expected `IllegalArgumentException`.
- **Lesson:** a mock only validates **your assumption**; real integration validates that **both sides honor the same contract**.
- **Remedy:** state preconditions explicitly in the interface, and add an integration test that uses the real collaborator.

</div>
</div>
</div>

<!--
This case is intentionally tiny so that the point is conceptual: responsibility for a precondition fell between two modules. Design by contract and explicit interface documentation reduce such gaps, but only an integration test with real collaborators proves they are closed.

💡 難字與專業術語解說：
- contract mismatch: 契約失配（雙方對責任歸屬與行為的假設不一致）
- false green light: 假綠燈（因過度理想的替身使測試通過但真實整合失敗）
-->
---
<!-- header: '8.1 Integration Testing Foundations' -->

## Design for Testability: Constructor Dependency Injection

<div class="card-deck">

> Depend on an **interface** and let the caller **inject** the implementation through the constructor, so one class can be tested with a stub, a mock or the real object.

<div class="two-columns">
<div class="card" data-marpit-fragment>

### Hardcoded Dependency (Anti-Pattern)
- The class creates its own collaborator with `new` inside.
- **Consequences:**
  - Cannot be tested before the collaborator is finished.
  - Cannot swap in a stub or mock.
  - Real databases or networks leak into every test.

</div>
<div class="card" data-marpit-fragment>

### Interface plus Constructor Injection
- The class receives its collaborator as a constructor argument.
- **One class, three test modes:**
  1. **Top-Down:** inject a hand-written stub.
  2. **Isolated unit test:** inject a mock.
  3. **Bottom-Up:** inject the real implementation.

</div>
</div>
</div>

<!--
Constructor injection is the architectural enabler behind every integration strategy in the next section. Without it, a class that hides its own `new` calls cannot be assembled gradually.

💡 難字與專業術語解說：
- dependency injection (DI): 依賴注入（由外部傳入相依物件而非在內部自行建立）
- testability: 可測試性（軟體容易被隔離、控制與觀察的程度）
-->
---
<!-- _class: lead -->
<!-- header: '8.2 Integration Strategies' -->

# **8.2 Integration Strategies**

> "Never wire everything at once. Integrate in small steps so that every new failure points at the newest interface."

<!--
The central question is the order in which modules are assembled, because the order decides which helper code is needed and when risks surface.

💡 難字與專業術語解說：
- incremental integration: 漸進式整合（分階段逐步組裝模組）
-->
---
<!-- header: '8.2 Integration Strategies' -->

## Bottom-Up Integration: Start from the Leaves with Drivers

<div class="card-deck">

> Start from the **lowest leaf modules** with zero outgoing dependencies; drive them with lightweight **Test Drivers**, then assemble upward layer by layer until the top module joins.

<div class="split55">
<div class="left">

- **Test Driver:** lightweight caller that feeds inputs and checks results while upper modules are not yet integrated. In JUnit, every `@Test` method **is** a driver.
- **Five-step progression:** test leaves (`E, F, G, D`) with drivers, replace drivers by real parents (`B`, `C`) layer by layer, finish with top module `A`.
- **Strengths:** drivers are easy to write; faults are isolated to the newest layer.
- **Weakness:** UI and top-level flow are validated **last**.

</div>
<div class="right">

<img src="../../img/ch07/HyQJGyS4T.png" alt="Bottom-Up Integration" />

</div>
</div>
</div>

<!--
Bottom-up integration builds confidence from a solid foundation. Because each newly added layer is the only change, any failure points at the freshly connected interface.

💡 難字與專業術語解說：
- test driver: 測試驅動程式（模擬上層呼叫者，主動餵入參數並檢查回傳）
- leaf module: 葉節點模組（不再呼叫其他下層模組的最底層模組）
-->
---
<!-- header: '8.2 Integration Strategies' -->

## Bottom-Up Example: `RealPrimeChecker` → `Prime` Assembly

<div class="card-deck">

> First verify the leaf module `RealPrimeChecker` with a JUnit Driver, then wire it directly into `Prime`—**zero Stubs and zero Mocks**!

<div class="two-columns">
<div class="card" data-marpit-fragment>

### Step 1: Verify Leaf Module with JUnit Driver
- `RealPrimeChecker` has **zero external dependencies** (leaf node).
- A JUnit `@Test` method acts as the **Test Driver**, feeding inputs directly:
```java
@Test
void testRealIsPrimeDriver() {
    RealPrimeChecker checker = new RealPrimeChecker();
    assertTrue(checker.isPrime(2));
    assertFalse(checker.isPrime(10));
}
```
- Once the leaf passes, we know the foundation is rock solid.

</div>
<div class="card" data-marpit-fragment>

### Step 2: Assemble Upward with Real `Prime`
- Inject the verified `RealPrimeChecker` into `Prime` via **Constructor DI**:
```java
@Test
void testBottomUpPrimeIntegration() {
    Prime prime = new Prime(new RealPrimeChecker());
    assertArrayEquals(new int[]{2, 3, 5, 7},
                      prime.allPrime(10));
}
```
- **Why Bottom-Up shines here:** no throwaway stubs to write, and any failure points directly at `Prime`'s loop or contract with `PrimeChecker`.

</div>
</div>
</div>

<!--
In this concrete Prime example from SQA Chapter 7, `RealPrimeChecker` is a pure leaf module. We test it first using JUnit `@Test` as the Test Driver, and once verified we pass a real `RealPrimeChecker` into `Prime`'s constructor to test the assembled pair.
-->
---
<!-- header: '8.2 Integration Strategies' -->

## Top-Down Integration: Start from the Top with Stubs

<div class="card-deck">

> Start from the **top control or UI module**, plug in minimal **Test Stubs** returning canned data for unfinished lower layers, and replace stubs downward with real modules.

<div class="split55">
<div class="left">

- **Test Stub:** minimal stand-in that matches the interface signature and returns **canned data** so high-level logic can run before lower algorithms exist.
- **Five-step progression:** test top `A` with stubs `b, c, d`, swap in real `B, C, D` with lower stubs `e, f, g`, and replace downward until all modules are real.
- **Strengths:** high-level flow and user interface can be demonstrated **early**.
- **Weakness:** good stubs are **harder than drivers**; a stub hardcoded for a few inputs fails once the caller expands its inputs.

</div>
<div class="right">

<img src="../../img/ch07/Sye8GJrVT.png" alt="Top-Down Integration" />

</div>
</div>
</div>

<!--
Top-down integration trades stub effort for early feedback on architecture and user-visible behavior. The typical trap is an over-simplified stub that hides real behavior.

💡 難字與專業術語解說：
- test stub: 測試樁（以固定回傳值頂替尚未完成的被呼叫模組）
-->
---
<!-- header: '8.2 Integration Strategies' -->

## Top-Down Example: Prime Printing Three-Module Walkthrough

<div class="card-deck">

> Parallel development of `display() → Prime.allPrime() → PrimeChecker.isPrime()`: use **Stubs** to verify upper layers before lower layers are built!

<div class="two-columns">
<div class="card" data-marpit-fragment>

### Stage 1: Verify Top `display()` with Stub
- Before `allPrime()` exists, plug in a minimal **Stub** returning a fixed array to test formatting:
```java
// Stub: no algorithm yet, returns canned array
int[] allPrime(int n) {
    return new int[]{2, 3, 5, 7};
}
```
- **Stage 3 (Final Assembly):** once `RealPrimeChecker` is complete, replace the bottom stub with the real implementation to complete full integration!

</div>
<div class="card" data-marpit-fragment>

### Stage 2: Real `Prime` + Leaf `MockPrimeChecker` Stub
- Swap in real `Prime`, and hand-write a minimal **Stub** for `PrimeChecker`:
```java
class MockPrimeChecker implements PrimeChecker {
    public boolean isPrime(int n) {
        return (n == 2 || n == 3 || n == 5); // canned
    }
}
@Test void testTopDownWithStub() {
    Prime prime = new Prime(new MockPrimeChecker());
    assertArrayEquals(new int[]{2, 3, 5}, prime.allPrime(5));
}
```
- **Limitation revealed:** testing `allPrime(10)` breaks because the stub omitted `7`!

</div>
</div>
</div>

<!--
This three-stage Top-Down walkthrough on the Prime printing pipeline makes tangible why writing stubs is harder than writing drivers: `MockPrimeChecker` only hardcoded 2, 3, and 5, so expanding the upper test to `allPrime(10)` immediately exposes the stub's incompleteness.
-->
---
<!-- header: '8.2 Integration Strategies' -->

## Comparing the Four Integration Strategies

> Writing **stubs** is harder than writing **drivers**. **Sandwich integration** combines both: top-down for the UI layer, bottom-up for the foundation, meeting at the middle service layer.

| Dimension | Big-Bang | Top-Down | Bottom-Up | Sandwich |
| :--- | :--- | :--- | :--- | :--- |
| **Direction** | All at once | Top to bottom | Bottom to top | Both ends, meet in the middle |
| **Harness** | None | **Stubs** (harder) | **Drivers** (easier) | Stubs on top, drivers below |
| **Strength** | No helper code | **Early UI and flow check** | **Solid base, easy fault location** | Early flow plus stable core |
| **Risk** | **Faults cannot be isolated** | Stubs oversimplify state | **Top flow verified last** | Needs coordinated schedules |
| **Fit** | Toy projects only | Unstable requirements, UI first | Stable core algorithms and data | Large teams, parallel work |

<!--
Big-Bang looks free but is the most expensive in debugging time. Industry practice usually favors sandwich integration, which allows parallel teams and gives both early demonstration and a stable foundation.

💡 難字與專業術語解說：
- big-bang integration: 大霹靂整合（所有模組完成後一次性全部組裝）
- sandwich integration: 三明治整合（上下夾擊於中間層會師的混合策略）
-->
---
<!-- header: '8.2 Integration Strategies' -->

## Interactive Lab: Four Integration Strategies Simulator (Driver vs. Stub)

<div class="int-interactive-stage" id="int-strat-lab">
<div class="shrink-toolbar">
  <div class="shrink-toolbar-group">
    <button type="button" class="shrink-btn is-active" data-int-mode="bu">1. Bottom-Up</button>
    <button type="button" class="shrink-btn" data-int-mode="td">2. Top-Down</button>
    <button type="button" class="shrink-btn" data-int-mode="sw">3. Sandwich</button>
    <button type="button" class="shrink-btn" data-int-mode="bb">4. Big-Bang</button>
  </div>
  <div class="shrink-toolbar-group">
    <button type="button" class="shrink-btn is-primary" id="int-next-btn">Next Step ▶</button>
    <button type="button" class="shrink-btn" id="int-reset-btn">↺ Reset</button>
  </div>
</div>

<div class="int-grid">
  <div class="shrink-panel">
    <div class="shrink-panel-title">
      <span>Module Dependency Tree (7 Modules)</span>
      <span class="shrink-badge" id="int-step-badge">Step 1 / 3</span>
    </div>
    <div class="int-svg-wrap">
      <svg viewBox="0 0 540 270" xmlns="http://www.w3.org/2000/svg">
        <g stroke="#94a3b8" stroke-width="2" fill="none">
          <line x1="270" y1="54" x2="115" y2="112"/>
          <line x1="270" y1="54" x2="270" y2="112"/>
          <line x1="270" y1="54" x2="425" y2="112"/>
          <line x1="115" y1="158" x2="85" y2="210"/>
          <line x1="115" y1="158" x2="215" y2="210"/>
          <line x1="425" y1="158" x2="425" y2="210"/>
        </g>
        <g class="int-node st-pending" id="int-node-A" transform="translate(195,12)">
          <rect width="150" height="42" rx="8"/><text x="75" y="18" text-anchor="middle" font-size="12" font-weight="800" fill="#0f172a">A: PrimeApp</text><text x="75" y="34" text-anchor="middle" font-size="10.5" fill="#475569" class="node-role">Top Control</text>
        </g>
        <g class="int-node st-driver" id="int-node-B" transform="translate(45,112)">
          <rect width="140" height="46" rx="8"/><text x="70" y="20" text-anchor="middle" font-size="12" font-weight="800" fill="#0f172a">B: PrimeService</text><text x="70" y="36" text-anchor="middle" font-size="10.5" fill="#475569" class="node-role">Driver b</text>
        </g>
        <g class="int-node st-pending" id="int-node-C" transform="translate(205,112)">
          <rect width="130" height="46" rx="8"/><text x="65" y="20" text-anchor="middle" font-size="12" font-weight="800" fill="#0f172a">C: Formatter</text><text x="65" y="36" text-anchor="middle" font-size="10.5" fill="#475569" class="node-role">Output Format</text>
        </g>
        <g class="int-node st-driver" id="int-node-D" transform="translate(355,112)">
          <rect width="140" height="46" rx="8"/><text x="70" y="20" text-anchor="middle" font-size="12" font-weight="800" fill="#0f172a">D: AuditLogger</text><text x="70" y="36" text-anchor="middle" font-size="10.5" fill="#475569" class="node-role">Driver d</text>
        </g>
        <g class="int-node st-real" id="int-node-E" transform="translate(15,210)">
          <rect width="140" height="46" rx="8"/><text x="70" y="20" text-anchor="middle" font-size="10.8" font-weight="800" fill="#0f172a">E: RealPrimeChecker</text><text x="70" y="36" text-anchor="middle" font-size="10.5" fill="#15803d" class="node-role">Real Module [OK]</text>
        </g>
        <g class="int-node st-real" id="int-node-F" transform="translate(175,210)">
          <rect width="140" height="46" rx="8"/><text x="70" y="20" text-anchor="middle" font-size="12" font-weight="800" fill="#0f172a">F: RangeValidator</text><text x="70" y="36" text-anchor="middle" font-size="10.5" fill="#15803d" class="node-role">Real Module [OK]</text>
        </g>
        <g class="int-node st-real" id="int-node-G" transform="translate(355,210)">
          <rect width="140" height="46" rx="8"/><text x="70" y="20" text-anchor="middle" font-size="12" font-weight="800" fill="#0f172a">G: FileWriter</text><text x="70" y="36" text-anchor="middle" font-size="10.5" fill="#15803d" class="node-role">Real Module [OK]</text>
        </g>
      </svg>
    </div>
    <div class="int-legend">
      <span class="int-legend-pill"><span class="int-dot" style="background:#dcfce7;border:1.5px solid #16a34a;"></span>Real Module (Verified)</span>
      <span class="int-legend-pill"><span class="int-dot" style="background:#ffedd5;border:1.5px solid #ea580c;"></span>Test Driver</span>
      <span class="int-legend-pill"><span class="int-dot" style="background:#f3e8ff;border:1.5px solid #9333ea;"></span>Test Stub</span>
      <span class="int-legend-pill"><span class="int-dot" style="background:#f1f5f9;border:1.5px solid #94a3b8;"></span>Pending</span>
    </div>
  </div>

  <div class="shrink-panel">
    <div class="shrink-panel-title">
      <span id="int-mode-title">Bottom-Up Integration</span>
      <span style="font-size:11px;color:#64748b;font-weight:700;" id="int-proto-tag">Prototype Visibility: Late</span>
    </div>
    <div class="int-kpi-triple">
      <div class="shrink-kpi"><div class="k-lbl">Drivers Used</div><div class="k-val" id="int-kpi-drv" style="color:#ea580c;">2</div></div>
      <div class="shrink-kpi"><div class="k-lbl">Stubs Used</div><div class="k-val" id="int-kpi-stb" style="color:#9333ea;">0</div></div>
      <div class="shrink-kpi"><div class="k-lbl">Real Modules Verified</div><div class="k-val" id="int-kpi-real" style="color:#16a34a;">3 / 7</div></div>
    </div>
    <div class="alt-mnemonic-box" id="int-step-desc" style="font-size:12.5px;line-height:1.48;">
      <strong>Step 1: Verify Leaf Modules (E, F, G)</strong><br/>
      Write JUnit Test Drivers in place of B and D to verify core algorithms and I/O directly. Zero stubs needed, and leaf faults surface immediately!
    </div>
    <div class="shrink-banner" id="int-step-banner">Click "Next Step ▶" to watch real modules progressively replace Drivers or Stubs!</div>
  </div>
</div>
</div>

<!--
This interactive simulator lets students step through all four integration strategies (Bottom-Up, Top-Down, Sandwich, and Big-Bang) on a 7-module PrimeApp dependency tree, tracking active Drivers, Stubs, and verified real modules in real time.
-->
---
<!-- header: '8.2 Integration Strategies' -->
<!-- id: ase-ch08-ccq1 -->

## Concept Check Question 1: Choosing an Integration Strategy

<div class="ccq-columns">
<div class="ccq-text">

An autonomous-driving team has fragile, overheating sensor hardware at the bottom and decision algorithms at the top. Which integration strategy is most reasonable at this stage?

- **A.** Big-Bang integration, then drive the whole vehicle on the road.
- **B.** Bottom-Up integration, reading the real sensor bus for long periods.
- **C.** Top-Down integration, using stubs to simulate radar data for the algorithms.
- **D.** Skip integration testing because unit tests already cover the sensor module.

</div>
</div>

<!--
Think about which side is risky, expensive or unavailable, and which side can already be exercised safely.

💡 難字與專業術語解說：
- sensor bus: 感測器匯流排（感測器與控制單元之間傳輸資料的通道）
-->
---
<!-- header: '8.2 Integration Strategies' -->

## Concept Check Question 1: Answer & Explanation

- **Correct answer: C**
- **Explanation:**
  - Fragile hardware should not be exercised until necessary, so **stubs** feed simulated radar and lidar data to the decision layer; this validates control and path planning safely and early.
  - **A** gives no fault isolation; **B** risks damaging the hardware; **D** misses protocol and timing faults that only appear at the interface.

<!--
Top-down integration with stubs protects scarce or fragile resources while still verifying the most valuable logic.

💡 難字與專業術語解說：
- fault isolation: 缺陷隔離（快速定位缺陷來源的能力）
-->
---
<!-- _class: lead -->
<!-- header: '8.3 Test Doubles & Integration Best Practices' -->

# **8.3 Test Doubles & Integration Best Practices**

> "Isolate only what you cannot control, verify behavior through contracts, and keep integration tests fast enough to run on every commit."

<!--
Test doubles generalize the ideas of drivers and stubs into five precise roles. Used wisely they keep tests fast and deterministic; abused, they hide real defects.

💡 難字與專業術語解說：
- test double: 測試替身（取代真實相依物件的模擬物件，借自電影替身）
-->
---
<!-- header: '8.3 Test Doubles & Integration Best Practices' -->

## The Five Test Doubles (Meszaros)

<div class="card-deck">

> In JUnit 5 the **`@Test` method is the driver**; the substitutes that isolate dependencies are called **Test Doubles**.

<div class="two-columns">
<div class="card" data-marpit-fragment>

### Five Roles
1. **Dummy:** fills a required parameter, never used.
2. **Stub:** returns **canned answers** (indirect input).
3. **Spy:** wraps a **real object**, records calls.
4. **Mock:** verifies **interactions** (count, arguments).
5. **Fake:** **working simplified** implementation, such as an in-memory database.

</div>
<div class="card" data-marpit-fragment>

### Quick Reference
| Double | Mnemonic | Verifies |
| :--- | :--- | :---: |
| **Dummy** | Placeholder | None |
| **Stub** | Tape recorder | **State** |
| **Spy** | Surveillance camera | State + behavior |
| **Mock** | Strict examiner | **Behavior** |
| **Fake** | Lightweight substitute | **State** |

</div>
</div>
</div>

<!--
State verification asserts on returned values or final object state; behavior verification asserts that the system under test called its collaborators as expected. Stubs and fakes support the first; mocks support the second; spies can support both.

💡 難字與專業術語解說：
- state verification: 狀態驗證（檢查回傳值或最終狀態）
- behavior verification: 行為驗證（檢查是否依預期呼叫協作者）
-->
---
<!-- header: '8.3 Test Doubles & Integration Best Practices' -->

## Why Test Doubles? Stock Portfolio Valuation (`MarketTest`)

<div class="card-deck">

> If `Market.getMarketValue()` calls a live exchange API, TSMC's price changes every second (**non-deterministic**) and fails offline—stub `StockService`, while keeping `Stock` entities **real**!

<div class="split55">
<div class="left">

![Market UML Class Diagram](../../img/ch08/market_uml_en.svg)

</div>
<div class="right">

<div class="card" style="padding: 12px 16px; font-size: 0.85em;">

### Key Isolation Pattern (`MarketTest`)
```java
// 1. Isolate live API with a StockService stub
StockService svc = mock(StockService.class);
market.setStockService(svc);
// 2. Real domain entities (never mock Stock!)
Stock tsmc = new Stock("2330", "TSMC", 10);
Stock etf  = new Stock("0050", "0050", 100);
market.setStocks(List.of(tsmc, etf));
// 3. Freeze prices for 100% determinism
when(svc.getPrice(tsmc)).thenReturn(1035.0);
when(svc.getPrice(etf)).thenReturn(195.0);
// 4. Assert: 1035*10 + 195*100 = 29,850.0
assertEquals(29850.0, market.getMarketValue());
```
- **Rule of thumb:** Mock external I/O (`StockService`); keep domain entities (`Stock`, `List`) **real**!

</div>

</div>
</div>
</div>

<!--
This UML diagram and test pattern from SQA Chapter 7 illustrate the golden boundary of test doubles: `Market` (SUT) depends on the external `StockService` interface (mocked and stubbed to freeze volatile stock prices) and holds `1..*` `Stock` value objects (instantiated as real objects).
-->
---
<!-- header: '8.3 Test Doubles & Integration Best Practices' -->

## When to Mock, and When Not To

<div class="card-deck">

> Test **observable behavior**, not internal implementation. Over-mocking turns tests into obstacles to refactoring.

<div class="two-columns">
<div class="card" data-marpit-fragment>

### Isolate These
- External or third-party services: payment gateways, stock-price APIs, SMS.
- Slow or shared resources: remote databases, file systems.
- Modules not yet built.
- **Non-deterministic sources:** clock and random numbers.

### Do Not Mock
- Pure domain logic and algorithms.
- Value objects and entities.
- Standard collections such as `List` and `Map`.

</div>
<div class="card" data-marpit-fragment>

### Brittle Tests and Over-Mocking
- **Brittle test:** a harmless refactoring (loop rewritten as stream) turns many tests red although public behavior is unchanged.
- **Three anti-patterns:**
  1. **Mock everything:** test merely re-types production code.
  2. **Over-verify internals:** call counts of private steps.
  3. **Mock contract drift:** false green lights; always back mocks with real integration tests.

</div>
</div>
</div>

<!--
A useful rule is to replace only boundaries you cannot control, such as network, time and randomness. Everything the team owns should be assembled for real in at least one integration test.

💡 難字與專業術語解說：
- brittle test: 脆化測試（綁定內部實作，重構即大量失敗的測試）
- non-deterministic: 非確定性（相同輸入可能產生不同結果）
-->
---
<!-- header: '8.3 Test Doubles & Integration Best Practices' -->

## Mockito at a Glance

> Mockito generates doubles dynamically at runtime, removing hand-written stub classes. Concept first; syntax is learned in the lab.

| Capability | Typical API | Purpose |
| :--- | :--- | :--- |
| **Create a double** | `mock(Type)` / `@Mock` | Empty shell; unstubbed calls return `0`, `false`, `null` |
| **Wrap a real object** | `spy(obj)` / `@Spy` | Real code runs unless specific methods are overridden |
| **Auto assemble** | `@InjectMocks` | Builds the object under test and injects the doubles |
| **Program an answer** | `when(...).thenReturn(...)` | Fixed return value, or `thenThrow` to simulate failure |
| **Verify interaction** | `verify(mock, times(n))` | Check call count, `never()`, `atLeastOnce()` |

<!--
The example discussed in class is a stock-portfolio valuation. The external price service is stubbed so that the total value is deterministic, while the stock entities remain real objects. That single example demonstrates the whole rule: isolate the boundary, keep the domain real.

💡 難字與專業術語解說：
- partial mock: 局部模擬（包裝真實物件，只覆寫指定方法）
- stubbing: 佈樁（為替身設定預先指定的回應）
-->
---
<!-- header: '8.3 Test Doubles & Integration Best Practices' -->

## Integration Testing in Practice: Pyramid, Narrow vs. Broad, CI Layers

<div class="card-deck">

> Keep **logic combinations** in unit tests; give **module seams and external boundaries** to integration tests.

<div class="two-columns">
<div class="card" data-marpit-fragment>

### Test Pyramid and Two Scopes
- **Unit (about 70%):** fast, cannot catch contract mismatch.
- **Integration (about 20%):** best return on investment.
- **End-to-end (about 10%):** realistic but slow and costly.
- **Narrow integration:** one adjacent pair or one boundary, others doubled; fast and stable, run on **every commit**.
- **Broad integration:** several real subsystems; high realism, run **before release**.

</div>
<div class="card" data-marpit-fragment>

### CI Layering and Anti-Patterns
- **Local / pre-commit (seconds):** unit plus narrow integration.
- **Pull request (1 to 5 min):** real cross-module assembly, boundaries and exceptions.
- **Nightly / release:** broad integration and acceptance.
- **Avoid:** over-mocking, shared mutable state, happy-path only, hardcoded sleeps, and the ice-cream cone (everything pushed into slow end-to-end tests).

</div>
</div>
</div>

<!--
Martin Fowler's distinction between narrow and broad integration tests helps schedule them: narrow tests give rapid, specific feedback; broad tests give confidence about the assembled whole. Independent tests, controllable clocks and risk-driven ordering keep the suite trustworthy.

💡 難字與專業術語解說：
- ice-cream cone anti-pattern: 冰淇淋筒反模式（測試金字塔倒置，過度依賴慢速端對端測試）
- flaky test: 不穩定測試（結果時過時不過的測試）
-->
---
<!-- header: '8.3 Test Doubles & Integration Best Practices' -->
<!-- id: ase-ch08-ccq2 -->

## Concept Check Question 2: Over-Mocking

<div class="ccq-columns">
<div class="ccq-text">

A reviewer tells a developer to avoid mocking the tax calculator, the discount engine and the order entity in a checkout test. Which of the following is **NOT** a drawback of over-mocking?

- **A.** Refactoring helper methods makes tests fail unexpectedly (brittle tests).
- **B.** The test merely re-types production logic in Mockito syntax.
- **C.** Contract changes of real dependencies are hidden, giving false green lights.
- **D.** The test automatically exercises real database locks and finds deadlocks.

</div>
</div>

<!--
Ask which option describes something a purely in-memory double can actually do.

💡 難字與專業術語解說：
- deadlock: 死結（多個執行緒互相等待對方釋放資源）
-->
---
<!-- header: '8.3 Test Doubles & Integration Best Practices' -->

## Concept Check Question 2: Answer & Explanation

- **Correct answer: D**
- **Explanation:**
  - A mock is a pure in-memory shell with **no real locking or transaction isolation**, so it cannot expose database deadlocks; that is a blind spot of over-mocking, not an advantage.
  - **A, B and C** are the classic harms: brittle tests, duplicated production code, and false green lights.

<!--
Concurrency and transaction defects require real infrastructure, which is why broad integration tests remain necessary.

💡 難字與專業術語解說：
- transaction isolation: 交易隔離（資料庫避免並行交易互相干擾的機制）
-->
---
<!-- _class: lead -->
<!-- header: '8.4 System Testing Panorama' -->

# **8.4 System Testing Panorama**

> "System testing assembles hardware and software completely and judges the product like a real user or operator: do the flows work, and does it stand up under stress, attack and failure?"

<!--
System testing is the first level that treats the product as a black box in its real environment.

💡 難字與專業術語解說：
- end-to-end: 端到端（涵蓋從使用者操作到後端結果的完整流程）
-->
---
<!-- header: '8.4 System Testing Panorama' -->

## Functional vs. Non-Functional System Testing

<div class="card-deck">

> System testing maps to high-level requirements in the V-Model and has two axes: **functional (do the right things)** and **non-functional (do them well and reliably)**.

<div class="split55">
<div class="left">

- **Functional axis:**
  - **Use-case flows:** end-to-end basic and alternative flows.
  - **BDD and Web E2E:** executable specifications and browser automation.
- **Non-functional axis:**
  - **Usability:** understandable, efficient, error-tolerant.
  - **Performance:** speed and capacity under load.
  - **Compatibility, security, resilience:** runs everywhere, resists attack, recovers from failure.
- **Acceptance testing:** customer sign-off (8.6).

</div>
<div class="right">

![System testing panorama](../../img/ch08/system_testing_panorama_en.svg)

</div>
</div>
</div>

<!--
Local green lights do not guarantee a usable system. Session loss, inconsistent state or broken cross-page navigation appear only when the entire journey, such as login, search, cart, payment and confirmation e-mail, is exercised together.

💡 難字與專業術語解說：
- functional requirement: 功能需求（系統應該做什麼）
- non-functional requirement: 非功能需求（系統做得多好，如效能、安全）
-->
---
<!-- header: '8.4 System Testing Panorama' -->

## Use Cases and Flows: Deriving System Test Scenarios

<div class="card-deck">

> A **use case** scripts the dialogue between an **actor** and the **system** to reach a goal; each distinct flow becomes at least one system test scenario.

<div class="content-columns">
<div class="content-text">

- **Basic flow (BF):** the successful happy path.
- **Alternative flows (AF):** exceptions and branches, such as item already borrowed, over limit, wrong PIN three times, cash not taken.
- **Scenarios** combine flows: `BF`, `BF + AF1`, `BF + AF2`, and multi-branch combinations.
- **Common myths:** use cases are written at requirements time, not after integration; testing only the basic **or** the alternative flows is not enough.

</div>
<div class="content-figure">

![Use case flows](../../img/ch08/use_case_flows_en.svg)

</div>
</div>
</div>

<!--
Because use cases are written during requirements analysis, they serve both as development input and as the source of system test scenarios. Complete coverage requires the basic flow and every alternative flow.

💡 難字與專業術語解說：
- actor: 參與者（與系統互動的使用者或外部系統）
- scenario: 情境（由基本流與替代流組合出的一條完整路徑）
-->
---
<!-- header: '8.4 System Testing Panorama' -->

## BDD and Web End-to-End Testing in One Picture

<div class="card-deck">

> **Behavior-Driven Development** aligns product owner, developer and tester on concrete examples, which can then run as automated acceptance or end-to-end tests.

<div class="two-columns">
<div class="card" data-marpit-fragment>

### BDD in Brief
- **Three Amigos:** PO (value), Dev (feasibility), QA (edge cases) agree on examples **before** coding.
- **Specification by example** with Given-When-Then, kept as **living documentation**.
- **TDD asks** "built the thing right?"; **BDD asks** "built the right thing?"

</div>
<div class="card" data-marpit-fragment>

### Web E2E Principles
- Prefer **stable locators** (id, test id, role) and **explicit waits**; avoid fixed sleeps.
- Encapsulate pages in **Page Objects**.
- Keep UI end-to-end tests for **core journeys**; push details down to unit and API levels.
- Tools evolve from record-replay to scripted drivers (Selenium, Playwright) to AI agents using vision plus DOM.

</div>
</div>
</div>

<!--
This chapter deliberately stays at the level of principles. The key engineering insight is that unstable end-to-end tests usually come from fragile locators, timing assumptions and polluted test data, not from the tools alone.

💡 難字與專業術語解說：
- living documentation: 活文件（可執行、隨系統變動即時驗證的規格）
- Page Object Model: 頁面物件模型（將頁面操作封裝以降低腳本維護成本）
-->
---
<!-- _class: lead -->
<!-- header: '8.5 Non-Functional System Testing' -->

# **8.5 Non-Functional System Testing**

> "Correct functions are only the entry ticket. Real systems must be learnable, fast, portable, safe and able to heal."

<!--
Non-functional qualities often decide whether users keep a product. This section surveys five quality dimensions at the concept level.

💡 難字與專業術語解說：
- quality attribute: 品質屬性（效能、安全、可用性等系統特性）
-->
---
<!-- header: '8.5 Non-Functional System Testing' -->

## Usability Testing: Is It Easy to Learn, Efficient and Hard to Misuse?

<div class="card-deck">

> Jakob's Law: users spend most of their time on **other** products, so they expect yours to behave like them.

<div class="split55">
<div class="left">

- **Nielsen's ten heuristics** (overview): visibility of system status, match with the real world, user control and freedom, consistency, error prevention, recognition over recall, flexibility, minimalist design, help users recover from errors, help and documentation.
- **Three evaluation methods:**
  1. **Heuristic evaluation:** 3 to 5 experts inspect against the heuristics.
  2. **Hallway testing:** 5 to 6 non-project users think aloud; about **5 users** reveal most severe problems.
  3. **A/B testing:** randomized online split judged by click-through and conversion rates.

</div>
<div class="right">

![A/B testing flow](../../img/ch08/ab_testing_flow_en.svg)

</div>
</div>
</div>

<!--
Usability testing complements functional checks: a feature that works but cannot be understood still fails the user. The ten heuristics are used as a checklist, and the three methods differ in cost and evidence strength.

💡 難字與專業術語解說：
- heuristic evaluation: 啟發式評估（專家依經驗法則檢視介面）
- think aloud: 放聲思考（受測者邊操作邊說出想法）
-->
---
<!-- header: '8.5 Non-Functional System Testing' -->

## Performance Testing: Load, Stress, Spike and Soak

<div class="card-deck">

> Performance testing answers: **how fast, how many, and where does it break?**

<div class="two-columns">
<div class="card" data-marpit-fragment>

### Four Test Types and Key Terms
- **Load:** expected target load meets the SLA.
- **Stress:** beyond design load to find the **limit** and failure behavior.
- **Spike:** sudden extreme surge (ticket sales, midnight sale).
- **Soak (endurance):** normal load for 24 to 72 hours, finding memory leaks.
- **Terms:** response time, latency, **throughput** (requests per second), scalability (up vs. out).

</div>
<div class="card" data-marpit-fragment>

### Method and Golden Metrics
- **Model a usage profile** (such as browse 70%, search 20%, checkout 10%) and include **think time**; ramp up, hold peak, ramp down.
- **Watch P95 / P99 latency**, not the average.
- **Saturation point:** throughput plateaus while latency climbs steeply.
- **Track error rate** and correlate with CPU, GC and database waits.
- Run load **together with monitoring**; set thresholds in CI (for example k6 or JMeter).

</div>
</div>
</div>

<!--
Performance testing is expensive because it needs a final build, realistic data, an environment close to production and cross-role expertise. The tail percentiles reveal the experience of the unluckiest users, which averages hide.

💡 難字與專業術語解說：
- saturation point: 飽和點（再加壓吞吐量也不再成長、延遲急遽上升的拐點）
- think time: 思考時間（模擬真實使用者操作之間的停頓）
-->
---
<!-- header: '8.5 Non-Functional System Testing' -->

## Compatibility, Security and Resilience: Three More Lines of Defense

<div class="card-deck">

> Treat these as **quality gates in CI/CD** rather than a manual rush before release.

<div class="split55">
<div class="left">

- **Compatibility (runs everywhere):** OS, browser engine, device, database and API-version matrices; choose the top browser and device combinations from real traffic.
- **Security (resists attack):** think like an attacker; **OWASP Top 10** (broken access control, injection, vulnerable components); never trust input; **SAST, DAST, SCA** and fuzzing shifted left; block release on high CVSS.
- **Resilience (heals itself):** **RPO** is tolerable data loss, **RTO** is tolerable downtime, with **MTTR ≤ RTO**; practice with failover and **chaos engineering**.

</div>
<div class="right">

![Non-functional quality shield](../../img/ch08/nfr_shield_overview_en.svg)

</div>
</div>
</div>

<!--
Compatibility, security and resilience are verified by different techniques but share a philosophy: automate them and run them continuously. A backup that has never been restored is not a backup.

💡 難字與專業術語解說：
- RPO (Recovery Point Objective): 復原點目標（可容忍的最大資料遺失窗口）
- RTO (Recovery Time Objective): 復原時間目標（可容忍的最大停機時間）
- SCA: 軟體組成分析（掃描第三方套件的已知漏洞）
-->
---
<!-- header: '8.5 Non-Functional System Testing' -->
<!-- id: ase-ch08-ccq3 -->

## Concept Check Question 3: Resilience Metrics

<div class="ccq-columns">
<div class="ccq-text">

A bank's disaster-recovery specification states: "After a data-center power failure, the standby site must restore transfers within **3 minutes**, and **no confirmed transaction may be lost**." Which metrics do these two requirements correspond to, in order?

- **A.** MTBF = 3 minutes, MTTR = 0 seconds.
- **B.** RPO = 3 minutes, RTO = 0 seconds.
- **C.** RTO = 3 minutes, RPO = 0 seconds.
- **D.** MTTR = 3 minutes, MTBF = 0 seconds.

</div>
</div>

<!--
One metric looks into the past (data), the other looks into the future (downtime).

💡 難字與專業術語解說：
- MTBF: 平均故障間隔時間（愈長代表愈穩定）
-->
---
<!-- header: '8.5 Non-Functional System Testing' -->

## Concept Check Question 3: Answer & Explanation

- **Correct answer: C**
- **Explanation:**
  - **RTO** limits **downtime**: service must return within 3 minutes.
  - **RPO** limits **data loss**: zero seconds means no confirmed transaction may disappear.
  - MTBF measures average failure spacing and MTTR measures average repair time; neither states a recovery target.

<!--
RPO looks backwards from the failure to the last safe copy of data; RTO looks forwards from the failure to the restored service.

💡 難字與專業術語解說：
- MTTR: 平均修復時間（從故障到恢復的平均時間）
-->
---
<!-- _class: lead -->
<!-- header: '8.6 Acceptance Testing' -->

# **8.6 Acceptance Testing**

> "System testing shows the team built the system right (verification). Acceptance testing lets the customer judge whether it is the right system (validation)."

<!--
Acceptance testing is the commercial delivery gate at the top of the V-Model. Its goal is not to hunt more bugs but to earn the customer's confidence to sign off.

💡 難字與專業術語解說：
- validation: 確認（確認做的是客戶真正需要的東西）
- verification: 驗證（確認系統依規格正確建構）
-->
---
<!-- header: '8.6 Acceptance Testing' -->

## Acceptance Testing Types, Criteria and Go / No-Go

<div class="card-deck">

> Agree on **measurable acceptance criteria** and **Go / No-Go thresholds** in advance to avoid endless "it feels wrong" disputes.

<div class="split55">
<div class="left">

- **Four types:**
  1. **UAT:** customer or business users run real scenarios.
  2. **OAT:** operations verify backup and restore, monitoring, logging, compliance.
  3. **Contract and regulation:** SLA, privacy and sector rules.
  4. **Alpha / Beta:** internal controlled use, then external early users (today often canary releases).
- **Good criteria:** testable (Given-When-Then), include non-functional thresholds, use **production-like data**.
- **Go / No-Go:** all P0 and P1 defects fixed, UAT and OAT signed off, rollback plan and launch monitoring ready.

</div>
<div class="right">

![Acceptance testing flow](../../img/ch08/acceptance_testing_flow_en.svg)

</div>
</div>
</div>

<!--
Common traps are adding new requirements during acceptance (they belong to the next change request), letting engineers play the user, and having no defect severity scale. Using sanitized production-scale data avoids passing with ten records and failing with a hundred thousand.

💡 難字與專業術語解說：
- UAT: 使用者驗收測試（由使用者以真實業務情境驗收）
- canary release: 金絲雀（灰度）發布（先對少量使用者釋出以降低風險）
-->
---
<!-- header: 'Chapter 8 Summary' -->

## Panorama: System and Acceptance Testing Matrix

| Dimension | Core question | Representative methods and metrics |
| :--- | :--- | :--- |
| **Use cases and flows** | Do end-to-end journeys and branches work? | Basic flow plus alternative flows, scenario matrix |
| **BDD and Web E2E** | Are specifications unambiguous and UI tests stable? | Given-When-Then, Page Object, explicit waits, contract tests |
| **Usability** | Is it intuitive, efficient and error-tolerant? | Nielsen heuristics, hallway test, A/B test |
| **Performance** | Where does it saturate and is latency acceptable? | Load, stress, spike, soak; throughput, P95 / P99 |
| **Compatibility, security, resilience** | Runs everywhere, resists attack, self-heals? | Certification matrix, OWASP and CVSS, RPO and RTO |
| **Acceptance** | Does it deliver business value and can it be signed off? | Alpha / Beta, UAT / OAT, Go / No-Go |

<!--
From system testing (verification) to acceptance testing (validation), these dimensions form the complete defensive line before real users touch the product.

💡 難字與專業術語解說：
- CVSS: 通用弱點評分系統（量化漏洞嚴重度的標準）
-->
---
<!-- header: 'Chapter 8 Summary' -->

## Chapter 8 Summary: Software Testing II Panorama

<div class="card-deck">

> From the seams between modules to the whole product in the real world: **integrate gradually, isolate wisely, then judge the system from the user's side**.

<div class="two-columns">
<div class="card" data-marpit-fragment>

### Integration Testing (8.1 - 8.3)
- **Why:** green units still fail together because of **contract mismatch** at interfaces.
- **How:** design with **Constructor DI**; choose **Bottom-Up (drivers)**, **Top-Down (stubs)** or **Sandwich**; avoid Big-Bang.
- **Isolation:** five **test doubles**; mock boundaries, keep the domain real; avoid **brittle over-mocking**.
- **Practice:** pyramid, narrow vs. broad, CI layering.

</div>
<div class="card" data-marpit-fragment>

### System and Acceptance Testing (8.4 - 8.6)
- **Functional:** use-case **basic and alternative flows**, BDD, stable Web E2E.
- **Non-functional:** **usability, performance (saturation, P95)**, compatibility, security (OWASP, SAST / DAST / SCA), resilience (**RPO / RTO**).
- **Acceptance:** **UAT / OAT**, Alpha / Beta, measurable criteria and **Go / No-Go**.

</div>
</div>
</div>

<!--
Chapters 7 and 8 together cover the full testing pyramid: unit-level black-box and white-box techniques, module integration, whole-system quality and customer acceptance.
-->

<script>
(function() {
  // =========================================================================
  // 0. Dynamic Outline Link Calibration & Fill-in-the-Blank Click-to-Reveal
  // =========================================================================
  function initOutlineLinksAndQuizBlanks() {
    const slideSections = document.querySelectorAll('section[id]');
    const sectionMap = {};
    slideSections.forEach(sec => {
      const h1 = sec.querySelector('h1');
      if (h1) {
        const m = (h1.textContent || '').trim().match(/^(\d+\.\d+)/);
        if (m && !sectionMap[m[1]]) {
          sectionMap[m[1]] = sec.id;
        }
      }
    });
    document.querySelectorAll('section.outline-slide a, section.outline a').forEach(a => {
      const m = (a.textContent || '').trim().match(/^(\d+\.\d+)/);
      if (m && sectionMap[m[1]]) {
        a.setAttribute('href', '#' + sectionMap[m[1]]);
      }
    });

    document.querySelectorAll('.quiz-blank[data-answer]').forEach(blank => {
      if (blank.dataset.quizBound) return;
      blank.dataset.quizBound = 'true';
      blank.style.cursor = 'pointer';
      blank.title = 'Click to reveal / hide answer';
      blank.addEventListener('click', function(e) {
        e.stopPropagation();
        const isRevealed = blank.classList.toggle('is-revealed');
        if (isRevealed) {
          blank.textContent = ' ' + blank.dataset.answer + ' ';
        } else {
          blank.textContent = '[ _________ ]';
        }
      });
    });
  }

  // =========================================================================
  // 1. Header Dropdown (Table of Contents / Outline)
  // =========================================================================
  function initHeaderDropdown() {
    const sections = [];
    const seenTitles = new Set();
    const slideSections = document.querySelectorAll('section[id]');
    
    slideSections.forEach(sec => {
      const header = sec.querySelector('header');
      if (!header) return;
      
      let title = header.textContent.trim();
      title = title.replace(/^[◄◀]\s*/, '').replace(/\s*[►▶]$/, '').trim();
      if (!title || seenTitles.has(title)) return;
      
      seenTitles.add(title);
      sections.push({
        id: sec.id,
        title: title
      });
    });

    if (sections.length === 0) return;

    const allTitles = sections.map(s => s.title).join('');
    const isEn = !/[\u4e00-\u9fa5]/.test(allTitles);
    const txtOutline = isEn ? '📑 Table of Contents' : '📑 章節目錄';
    const txtTitleTooltip = isEn ? 'Click to pin or hover to view outline' : '點擊固定或懸停查看章節目錄';
    const txtPrev = isEn ? 'Previous Section' : '上一章節';
    const txtNext = isEn ? 'Next Section' : '下一章節';

    function createLangSwitchBtn(secId) {
      const btn = document.createElement('a');
      btn.className = 'header-lang-switch';
      btn.textContent = isEn ? '🌐 繁' : '🌐 EN';
      btn.title = isEn ? '切換至繁體中文版 (同頁碼)' : 'Switch to English version (same slide)';
      btn.href = '#';
      btn.addEventListener('click', function(e) {
        e.preventDefault();
        e.stopPropagation();
        const loc = window.location;
        const hash = loc.hash || ('#' + (secId || '1'));
        const swappedPath = loc.pathname.replace(/(slide\d+)([et])(_[^/]*\.html)$/i, function(_, p1, lang, p3) {
          return p1 + (lang.toLowerCase() === 't' ? 'e' : 't') + p3;
        });
        if (swappedPath !== loc.pathname) {
          window.location.href = swappedPath + (loc.search || '') + hash;
        }
      });
      return btn;
    }

    function createDropdownWrapper(currentTitle) {
      const wrapper = document.createElement('span');
      wrapper.className = 'header-nav-wrapper';
      
      const titleSpan = document.createElement('span');
      titleSpan.className = 'header-nav-title';
      titleSpan.title = txtTitleTooltip;
      titleSpan.innerHTML = currentTitle + '<span class="nav-caret"> ▾</span>';
      
      titleSpan.addEventListener('click', function(e) {
        e.stopPropagation();
        const wasOpen = wrapper.classList.contains('is-open');
        document.querySelectorAll('.header-nav-wrapper.is-open').forEach(w => w.classList.remove('is-open'));
        if (!wasOpen) {
          wrapper.classList.add('is-open');
        }
      });
      
      const dropdown = document.createElement('div');
      dropdown.className = 'nav-dropdown';
      
      dropdown.addEventListener('click', function(e) {
        e.stopPropagation();
      });
      
      const dropHeader = document.createElement('div');
      dropHeader.className = 'nav-dropdown-header';
      dropHeader.innerHTML = '<span>' + txtOutline + '</span>';
      dropdown.appendChild(dropHeader);
      
      const grid = document.createElement('div');
      grid.className = 'nav-dropdown-grid';
      
      sections.forEach(s => {
        const item = document.createElement('a');
        const isActive = (s.title === currentTitle);
        item.className = 'nav-dropdown-item' + (isActive ? ' active' : '');
        item.href = '#' + s.id;
        item.innerHTML = '<span class="badge">#' + s.id.padStart(2, '0') + '</span><span class="item-text" title="' + s.title + '">' + s.title + '</span>';
        
        item.addEventListener('click', function(e) {
          e.preventDefault();
          wrapper.classList.remove('is-open');
          dropdown.style.display = 'none';
          const targetHash = '#' + s.id;
          if (window.location.hash === targetHash) {
            window.dispatchEvent(new HashChangeEvent('hashchange'));
          } else {
            window.location.hash = targetHash;
          }
          setTimeout(() => { dropdown.style.display = ''; }, 350);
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
        document.querySelectorAll('.header-nav-wrapper.is-open').forEach(w => w.classList.remove('is-open'));
      }
    });

    slideSections.forEach(sec => {
      const header = sec.querySelector('header');
      if (!header || header.dataset.navEnhanced) return;
      header.dataset.navEnhanced = 'true';
      
      const links = header.querySelectorAll('a');
      let prevLink = null;
      let nextLink = null;
      
      links.forEach(a => {
        const txt = a.textContent.trim();
        if (txt === '◄' || txt === '◀') prevLink = a;
        if (txt === '►' || txt === '▶') nextLink = a;
      });
      
      let title = header.textContent.trim();
      title = title.replace(/^[◄◀]\s*/, '').replace(/\s*[►▶]$/, '').trim();
      if (!title) return;
      
      header.innerHTML = '';
      header.appendChild(createLangSwitchBtn(sec.id));
      if (prevLink) {
        prevLink.className = 'header-nav-arrow';
        prevLink.title = txtPrev;
        header.appendChild(prevLink);
        header.appendChild(document.createTextNode(' '));
      }
      
      const wrapper = createDropdownWrapper(title);
      header.appendChild(wrapper);
      
      if (nextLink) {
        header.appendChild(document.createTextNode(' '));
        nextLink.className = 'header-nav-arrow';
        nextLink.title = txtNext;
        header.appendChild(nextLink);
      }
    });

    // Auto-link and calibrate section items on the Outline slide (Slide 2)
    const secByNum = {};
    slideSections.forEach(sec => {
      const h1 = sec.querySelector("h1");
      if (h1) {
        const m = (h1.textContent || "").trim().match(/^(\d+\.\d+)\b/);
        if (m && !secByNum[m[1]]) secByNum[m[1]] = sec.id;
      }
    });
    sections.forEach(s => {
      const m = s.title.match(/^(\d+\.\d+)\b/);
      if (m && !secByNum[m[1]]) secByNum[m[1]] = s.id;
    });
    const outlineSlide = document.querySelector("section.outline-slide, section.outline, section[id=\"2\"]");
    if (outlineSlide) {
      outlineSlide.querySelectorAll("li").forEach(li => {
        const existingLink = li.querySelector(":scope > a, :scope > strong > a, :scope > b > a");
        if (existingLink) {
          const m = existingLink.textContent.trim().match(/^(\d+\.\d+)\b/);
          if (m && secByNum[m[1]]) {
            existingLink.setAttribute("href", "#" + secByNum[m[1]]);
          }
          return;
        }
        const bold = li.querySelector(":scope > b, :scope > strong");
        if (bold) {
          const m = bold.textContent.trim().match(/^(\d+\.\d+)\b/);
          if (m && secByNum[m[1]]) {
            const a = document.createElement("a");
            a.setAttribute("href", "#" + secByNum[m[1]]);
            bold.parentNode.insertBefore(a, bold);
            a.appendChild(bold);
          }
        }
      });
    }

  }

  // =========================================================================
  // 2. Number Quick Jump (<kbd>Num</kbd> + <kbd>Enter</kbd>)
  // =========================================================================
  function initNumberQuickJump() {
    let inputBuffer = '';
    let timer = null;
    let hud = null;

    const slideSections = document.querySelectorAll('section[id]');
    let hasZh = false;
    slideSections.forEach(s => {
      if (/[\u4e00-\u9fa5]/.test(s.textContent || '')) hasZh = true;
    });
    const isEn = !hasZh;

    function getOrCreateHud() {
      if (!hud) {
        hud = document.createElement('div');
        hud.id = 'slide-quick-jump-hud';
        hud.style.cssText = [
          'position: fixed',
          'bottom: 36px',
          'left: 50%',
          'transform: translateX(-50%)',
          'background: rgba(15, 23, 42, 0.94)',
          'color: #ffffff',
          'padding: 8px 18px',
          'border-radius: 28px',
          'font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, system-ui, sans-serif',
          'font-size: 14px',
          'font-weight: 500',
          'box-shadow: 0 16px 36px rgba(0, 0, 0, 0.35), 0 0 0 1px rgba(255, 255, 255, 0.15)',
          'backdrop-filter: blur(16px)',
          '-webkit-backdrop-filter: blur(16px)',
          'z-index: 999999',
          'display: none',
          'align-items: center',
          'gap: 8px',
          'pointer-events: none',
          'opacity: 0',
          'transition: opacity 0.15s ease, transform 0.15s ease'
        ].join(';');
        const targetParent = document.fullscreenElement || document.body;
        targetParent.appendChild(hud);
      }
      const parent = document.fullscreenElement || document.body;
      if (hud.parentElement !== parent) {
        parent.appendChild(hud);
      }
      return hud;
    }

    function getTotalSlides() {
      const secs = document.querySelectorAll('section[id]');
      return secs.length || 1;
    }

    function showHud() {
      const el = getOrCreateHud();
      const total = getTotalSlides();
      const label = isEn ? 'Go to slide:' : '跳至頁碼:';
      const enterHint = isEn ? 'Enter ↵' : 'Enter 確認 ↵';
      el.innerHTML = '<span>🧭 ' + label + '</span> ' +
        '<strong style="color: #38bdf8; font-size: 20px; font-weight: 700; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; letter-spacing: 1px;">' + inputBuffer + '</strong> ' +
        '<span style="opacity: 0.6; font-size: 13px;">/ ' + total + '</span> ' +
        '<span style="background: rgba(255,255,255,0.18); padding: 2px 7px; border-radius: 6px; font-size: 11px; margin-left: 2px; font-weight: 600;">' + enterHint + '</span>';
      el.style.display = 'flex';
      el.style.opacity = '1';

      if (timer) clearTimeout(timer);
      timer = setTimeout(clearInput, 2800);
    }

    function clearInput() {
      inputBuffer = '';
      if (timer) {
        clearTimeout(timer);
        timer = null;
      }
      if (hud) {
        hud.style.opacity = '0';
        setTimeout(() => {
          if (inputBuffer === '' && hud) hud.style.display = 'none';
        }, 150);
      }
    }

    function jumpToSlide(num) {
      const total = getTotalSlides();
      const target = Math.max(1, Math.min(num, total));
      const targetHash = '#' + target;
      
      const el = getOrCreateHud();
      const confirmedMsg = isEn ? ('✓ Slide ' + target) : ('✓ 第 ' + target + ' 頁');
      el.innerHTML = '<span style="color: #34d399; font-weight: 700; font-size: 15px;">' + confirmedMsg + '</span>';
      el.style.display = 'flex';
      el.style.opacity = '1';
      setTimeout(clearInput, 500);

      if (window.location.hash === targetHash) {
        window.dispatchEvent(new HashChangeEvent('hashchange'));
      } else {
        window.location.hash = targetHash;
      }
    }

    window.addEventListener('keydown', function(e) {
      const active = document.activeElement;
      if (active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA' || active.tagName === 'SELECT' || active.isContentEditable)) {
        return;
      }

      if (e.ctrlKey || e.altKey || e.metaKey) {
        return;
      }

      let digit = null;
      if (e.key >= '0' && e.key <= '9') {
        digit = e.key;
      } else if (/^(?:Digit|Numpad)([0-9])$/.test(e.key)) {
        digit = e.key.replace(/^(?:Digit|Numpad)/, '');
      } else if (/^(?:Digit|Numpad)([0-9])$/.test(e.code || '')) {
        digit = (e.code || '').replace(/^(?:Digit|Numpad)/, '');
      }

      if (digit !== null) {
        inputBuffer += digit;
        if (inputBuffer.length > 4) inputBuffer = inputBuffer.slice(-4);
        showHud();
        return;
      }

      if ((e.key === 'Backspace' || e.code === 'Backspace') && inputBuffer.length > 0) {
        e.preventDefault();
        e.stopPropagation();
        inputBuffer = inputBuffer.slice(0, -1);
        if (inputBuffer.length === 0) {
          clearInput();
        } else {
          showHud();
        }
        return;
      }

      if ((e.key === 'Escape' || e.code === 'Escape') && inputBuffer.length > 0) {
        e.preventDefault();
        e.stopPropagation();
        clearInput();
        return;
      }

      if ((e.key === 'Enter' || e.code === 'Enter' || e.code === 'NumpadEnter') && inputBuffer.length > 0) {
        e.preventDefault();
        e.stopPropagation();
        const targetPage = parseInt(inputBuffer, 10);
        if (!isNaN(targetPage)) {
          jumpToSlide(targetPage);
        } else {
          clearInput();
        }
      }
    }, true);
  }

  // =========================================================================
  // 3. Split73 / Split64 Image In-Place Hover Zoom
  // =========================================================================
  function initSplitImageHoverZoom() {
    function updateInPlaceScale(img) {
      const isSplit73 = !!img.closest("div.split73");
      const baseScale = isSplit73 ? 1.52 : 1.38;
      const h = img.offsetHeight || 360;
      const maxAllowedScale = Math.max(1.22, Math.min(baseScale, 640 / h));
      img.style.setProperty("--split-zoom-scale", maxAllowedScale.toFixed(2));
    }

    const targets = document.querySelectorAll("div.split73 img:not(.emoji), div.split64 img:not(.emoji)");
    targets.forEach(img => {
      if (img.dataset.splitZoomBound) return;
      img.dataset.splitZoomBound = "true";
      img.addEventListener("mouseenter", function() {
        updateInPlaceScale(img);
      });
    });

    // Auto-clamp hover zoom scale (--zoom-scale) for code blocks and card images (SQA style)
    function updateCodeAndCardZoomScale(el) {
      const sec = el.closest("section");
      if (!sec) return;
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      if (!w || !h) return;
      let x = 0, y = 0, cur = el;
      while (cur && cur !== sec && sec.contains(cur)) {
        x += cur.offsetLeft;
        y += cur.offsetTop;
        cur = cur.offsetParent;
      }
      const secW = sec.offsetWidth || 1280;
      const secH = sec.offsetHeight || 720;
      const padSide = 36;
      const padTop = 30;
      const isLeftOrigin = !!el.closest(":is(.two-columns, .two-columns-64, .two-columns-73, .three-columns) > .card:first-child, div.split64 > div.left, div.split73 > div.left");
      const availW = isLeftOrigin ? (secW - padSide - x) : ((x + w) - padSide);
      const tag = el.tagName ? el.tagName.toLowerCase() : "";
      const isCode = (tag === "pre" || tag === "marp-pre");
      const cy = y + h / 2;
      const availH = isCode ? ((y + h) - padTop) : (2 * Math.min(cy - padTop, (secH - 30) - cy));
      const cap = isCode ? 1.42 : 1.9;
      let maxS = Math.min(cap, availW / w, availH / h, (secH - 60) / h);
      if (maxS < 1.0) maxS = 1.0;
      el.style.setProperty("--zoom-scale", maxS.toFixed(3));
    }

    document.querySelectorAll(".card img:not(.emoji), div.content-figure img:not(.emoji), .card pre, .card marp-pre, div.split64 > div.left pre, div.split64 > div.left marp-pre, div.split73 > div.left pre, div.split73 > div.left marp-pre").forEach(el => {
      if (el.dataset.zoomBound) return;
      el.dataset.zoomBound = "true";
      el.addEventListener("mouseenter", function() { updateCodeAndCardZoomScale(el); });
      el.addEventListener("load", function() { updateCodeAndCardZoomScale(el); });
      updateCodeAndCardZoomScale(el);
    });

    const origBadges = document.querySelectorAll(".orig-ui-hover[data-orig-src]");
    origBadges.forEach(badge => {
      if (badge.dataset.origZoomBound) return;
      badge.dataset.origZoomBound = "true";
      badge.addEventListener("mouseenter", function() {
        const split = badge.closest("div.split64, div.split73");
        if (!split) return;
        const rightImg = split.querySelector("div.right img:not(.emoji)");
        if (!rightImg) return;
        if (!rightImg.dataset.annotatedSrc) {
          rightImg.dataset.annotatedSrc = rightImg.getAttribute("src");
        }
        rightImg.setAttribute("src", badge.dataset.origSrc);
        updateInPlaceScale(rightImg);
        rightImg.classList.add("is-inplace-zoomed");
      });
      badge.addEventListener("mouseleave", function() {
        const split = badge.closest("div.split64, div.split73");
        if (!split) return;
        const rightImg = split.querySelector("div.right img:not(.emoji)");
        if (!rightImg) return;
        rightImg.classList.remove("is-inplace-zoomed");
        if (rightImg.dataset.annotatedSrc) {
          rightImg.setAttribute("src", rightImg.dataset.annotatedSrc);
        }
      });
    });
  }

  function initIntStratLab() {
    var intLab = document.getElementById("int-strat-lab");
    if (!intLab || intLab.dataset.bound) return;
    intLab.dataset.bound = "1";
    var intModeBtns = Array.from(intLab.querySelectorAll("[data-int-mode]"));
    var intNextBtn = document.getElementById("int-next-btn");
    var intResetBtn = document.getElementById("int-reset-btn");
    var intStepBadge = document.getElementById("int-step-badge");
    var intModeTitle = document.getElementById("int-mode-title");
    var intProtoTag = document.getElementById("int-proto-tag");
    var intDrv = document.getElementById("int-kpi-drv");
    var intStb = document.getElementById("int-kpi-stb");
    var intReal = document.getElementById("int-kpi-real");
    var intDesc = document.getElementById("int-step-desc");
    var intBanner = document.getElementById("int-step-banner");
    var nodeIds = ["A", "B", "C", "D", "E", "F", "G"];

    var INT_DATA = {
      bu: {
        title: "Bottom-Up Integration", proto: "Prototype Visibility: Late",
        steps: [
          { drv: 2, stb: 0, real: 3, states: { A:"pending", B:"driver", C:"pending", D:"driver", E:"real", F:"real", G:"real" },
            roles: { A:"Pending", B:"Driver b", C:"Pending", D:"Driver d", E:"Real [OK]", F:"Real [OK]", G:"Real [OK]" },
            desc: "<strong>Step 1: Verify Leaf Modules (E, F, G)</strong><br/>Write JUnit Test Drivers in place of B and D to verify core algorithms and I/O directly. Zero stubs needed, and leaf faults surface immediately!",
            banner: "Solid foundation first: once E, F, G pass, click 'Next Step ▶' to assemble the middle layer!" },
          { drv: 1, stb: 0, real: 6, states: { A:"driver", B:"real", C:"real", D:"real", E:"real", F:"real", G:"real" },
            roles: { A:"Driver a", B:"Real B [OK]", C:"Real C [OK]", D:"Real D [OK]", E:"Real E [OK]", F:"Real F [OK]", G:"Real G [OK]" },
            desc: "<strong>Step 2: Swap in Real Middle Layer (B, C, D)</strong><br/>Replace old drivers with real B, C, D and use top Driver a to verify real B-E-F and D-G interface contracts!",
            banner: "Middle layer verified (6/7 real modules); only top PrimeApp remains!" },
          { drv: 0, stb: 0, real: 7, states: { A:"real", B:"real", C:"real", D:"real", E:"real", F:"real", G:"real" },
            roles: { A:"Real A [OK]", B:"Real B [OK]", C:"Real C [OK]", D:"Real D [OK]", E:"Real E [OK]", F:"Real F [OK]", G:"Real G [OK]" },
            desc: "<strong>Step 3: Top Module A Joins!</strong><br/>All 7 modules are assembled for real. Trade-off: the complete UI/top flow is only visible at the final step.",
            banner: "Bottom-Up complete! 7/7 real modules verified with zero Stub maintenance overhead." }
        ]
      },
      td: {
        title: "Top-Down Integration", proto: "Prototype Visibility: Very Early",
        steps: [
          { drv: 0, stb: 3, real: 1, states: { A:"real", B:"stub", C:"stub", D:"stub", E:"pending", F:"pending", G:"pending" },
            roles: { A:"Real A [OK]", B:"Stub b", C:"Stub c", D:"Stub d", E:"Pending", F:"Pending", G:"Pending" },
            desc: "<strong>Step 1: Verify Top Control Module A (PrimeApp)</strong><br/>Plug in 3 Stubs (b, c, d) returning canned data so stakeholders can see the system skeleton on Day 1!",
            banner: "Skeleton first: A is verified; click 'Next Step ▶' to replace middle stubs with real modules!" },
          { drv: 0, stb: 3, real: 4, states: { A:"real", B:"real", C:"real", D:"real", E:"stub", F:"stub", G:"stub" },
            roles: { A:"Real A [OK]", B:"Real B [OK]", C:"Real C [OK]", D:"Real D [OK]", E:"Stub e", F:"Stub f", G:"Stub g" },
            desc: "<strong>Step 2: Swap in Real Middle Layer (B, C, D)</strong><br/>Move downward and write Stubs/Mocks for leaves E, F, G (e.g., hand-written MockPrimeChecker or Mockito mock()).",
            banner: "Watch out: incomplete leaf stubs (e.g., hardcoding up to 5 and missing 7) break when inputs grow!" },
          { drv: 0, stb: 0, real: 7, states: { A:"real", B:"real", C:"real", D:"real", E:"real", F:"real", G:"real" },
            roles: { A:"Real A [OK]", B:"Real B [OK]", C:"Real C [OK]", D:"Real D [OK]", E:"Real E [OK]", F:"Real F [OK]", G:"Real G [OK]" },
            desc: "<strong>Step 3: Replace Leaves (E, F, G) with Real Modules</strong><br/>All stubs retire and full real integration is complete!",
            banner: "Top-Down complete! Early architectural validation, at the cost of higher Stub effort." }
        ]
      },
      sw: {
        title: "Sandwich (Hybrid) Integration", proto: "Prototype: Early + Solid Core",
        steps: [
          { drv: 2, stb: 3, real: 4, states: { A:"real", B:"stub", C:"stub", D:"stub", E:"real", F:"real", G:"real" },
            roles: { A:"Real A [OK]", B:"Stub/Drv", C:"Stub c", D:"Stub/Drv", E:"Real E [OK]", F:"Real F [OK]", G:"Real G [OK]" },
            desc: "<strong>Step 1: Top &amp; Bottom Proceed in Parallel!</strong><br/>Top team verifies A with Stubs while bottom team verifies E, F, G algorithms &amp; I/O with JUnit Drivers simultaneously!",
            banner: "Parallel speed-up: both ends advance together, cutting total integration schedule!" },
          { drv: 0, stb: 0, real: 7, states: { A:"real", B:"real", C:"real", D:"real", E:"real", F:"real", G:"real" },
            roles: { A:"Real A [OK]", B:"Real B [OK]", C:"Real C [OK]", D:"Real D [OK]", E:"Real E [OK]", F:"Real F [OK]", G:"Real G [OK]" },
            desc: "<strong>Step 2: Meet in the Middle Service Layer (B, C, D)!</strong><br/>Both top interface and bottom foundation are verified, converging smoothly at the middle business layer.",
            banner: "Sandwich complete! Industry's preferred hybrid strategy for parallel agile teams." }
        ]
      },
      bb: {
        title: "Big-Bang Integration", proto: "Prototype Visibility: Latest",
        steps: [
          { drv: 0, stb: 0, real: 0, states: { A:"pending", B:"pending", C:"pending", D:"pending", E:"pending", F:"pending", G:"pending" },
            roles: { A:"Isolated", B:"Isolated", C:"Isolated", D:"Isolated", E:"Isolated", F:"Isolated", G:"Isolated" },
            desc: "<strong>Stage 1: Zero Incremental Integration</strong><br/>All 7 modules are built separately with unit tests only—no Drivers or Stubs written. Looks effortless at first...",
            banner: "Click 'Next Step ▶' to see what happens when everything is wired on the final day!" },
          { drv: 0, stb: 0, real: 7, states: { A:"driver", B:"driver", C:"driver", D:"driver", E:"driver", F:"driver", G:"driver" },
            roles: { A:"Mixed Faults", B:"Hard Debug", C:"Hard Debug", D:"Hard Debug", E:"Hard Debug", F:"Hard Debug", G:"Hard Debug" },
            desc: "<strong>Stage 2: Wire Everything at Once → Debugging Nightmare!</strong><br/>A dozen interface mismatches, version drifts, and contract bugs explode together—impossible to tell which layer broke!",
            banner: "Lesson: Big-Bang fits toy scripts only; never use it for real software engineering!" }
        ]
      }
    };

    var curMode = "bu", curStep = 0;
    function renderInt() {
      var cfg = INT_DATA[curMode];
      var st = cfg.steps[curStep];
      intModeBtns.forEach(function(b) { b.classList.toggle("is-active", b.getAttribute("data-int-mode") === curMode); });
      if (intModeTitle) intModeTitle.textContent = cfg.title;
      if (intProtoTag) intProtoTag.textContent = cfg.proto;
      if (intStepBadge) {
        intStepBadge.textContent = "Step " + (curStep + 1) + " / " + cfg.steps.length;
        intStepBadge.classList.toggle("is-done", curStep === cfg.steps.length - 1 && curMode !== "bb");
      }
      if (intDrv) intDrv.textContent = String(st.drv);
      if (intStb) intStb.textContent = String(st.stb);
      if (intReal) intReal.textContent = st.real + " / 7";
      if (intDesc) intDesc.innerHTML = st.desc;
      if (intBanner) {
        intBanner.textContent = st.banner;
        intBanner.classList.toggle("is-done", curStep === cfg.steps.length - 1 && curMode !== "bb");
      }
      nodeIds.forEach(function(id) {
        var g = document.getElementById("int-node-" + id);
        if (!g) return;
        g.setAttribute("class", "int-node st-" + st.states[id]);
        var t = g.querySelector(".node-role");
        if (t) t.textContent = st.roles[id];
      });
    }
    intModeBtns.forEach(function(b) {
      b.addEventListener("click", function(e) { e.stopPropagation(); curMode = b.getAttribute("data-int-mode"); curStep = 0; renderInt(); });
    });
    if (intNextBtn) intNextBtn.addEventListener("click", function(e) {
      e.stopPropagation();
      curStep = (curStep + 1) % INT_DATA[curMode].steps.length;
      renderInt();
    });
    if (intResetBtn) intResetBtn.addEventListener("click", function(e) { e.stopPropagation(); curStep = 0; renderInt(); });
    renderInt();
  }

  function init() {
    initOutlineLinksAndQuizBlanks();
    initHeaderDropdown();
    initNumberQuickJump();
    initSplitImageHoverZoom();
    initIntStratLab();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
  setTimeout(init, 400);
})();

</script>
<script src="video_map.js"></script>
<script src="slide-video-player.js"></script>
