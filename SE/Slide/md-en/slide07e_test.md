---
marp: true
theme: ase-theme
title: 'Software Engineering'
paginate: true
header: 'Software Engineering | Ch 07: Software Testing I - Black-Box and White-Box Testing'
footer: 'Prof. Nien-Lin Hsueh'
---

<!-- _class: lead -->
<!-- header: '' -->

# Software Engineering

### Chapter 7: Software Testing I — Black-Box and White-Box Testing

**Prof. Nien-Lin Hsueh**
Department of Information Engineering and Computer Science
Feng Chia University

<!--
Welcome to Chapter 7: Software Testing I — Black-Box and White-Box Testing.

In software engineering, writing code is only half the battle. Delivering a dependable, production-ready system requires rigorous, repeatable, and scientific verification techniques—spanning static code inspection, black-box specification testing (BVA, EP, Pairwise, State Transition, and Property-Based Testing), and white-box structural and mutation analysis.

💡 難字與專業術語解說：
- quality verification: 品質驗證（透過系統化檢視與測試確認軟體符合規格與品質標準的工程活動）
- static inspection: 靜態檢視（不執行程式碼，直接透過人工審查或語法樹分析找出潛在缺陷的技術）
- white-box structural coverage: 白箱結構覆蓋率（透視原始碼控制流與分支結構，量化測試套件對內部邏輯執行程度的指標）
-->
---
<!-- _class: outline-slide -->
<!-- header: 'Chapter 7: Roadmap & Core Curriculum' -->

## Chapter 7: Roadmap & Core Curriculum

<div class="outline-columns">
  <div>
    <h3>Part 1: Foundations, Inspection & Black-Box</h3>
    <ul>
      <li><a href="#3"><b>7.1 Testing Foundations, Principles & Oracles:</b></a> ISTQB 7 principles, V&V, testing levels, testability, test pyramid, behavior Venn diagram, 3W2H landscape, Test Oracle problem, Metamorphic & Differential testing.</li>
      <li><a href="#33"><b>7.2 Static Software Inspection & Code Review:</b></a> Testing iceberg & IEEE 1028 review spectrum, Fagan 6-step process & 5 roles, full-lifecycle review targets (SRS, Design models, Code), automated static analysis & CI gates.</li>
      <li><a href="#38"><b>7.3 Black-Box Testing (BVA & EP):</b></a> Myers's philosophy, BVA formulas (4n+1, 6n+1, 5<sup>n</sup>, 7<sup>n</sup>), Triangle diversity deficit, Weak vs. Strong EP, Binary Search, NextDate December anomaly, Fault Masking, EP+BVA SOP.</li>
    </ul>
  </div>
  <div>
    <h3>Part 2: Combinatorial, White-Box & Mutation Testing</h3>
    <ul>
      <li><a href="#64"><b>7.4 Combinatorial, State & Property-Based Testing:</b></a> Pairwise (All-Pairs) & IPO greedy trace, AllPairs4J, State Transition testing, Property-Based Testing (jqwik & Shrinking), Metamorphic Relations (MR).</li>
      <li><a href="#87"><b>7.5 White-Box Coverage, Basis Path &amp; Mutation Testing:</b></a> Spec-vs-Code 4 quadrants, SC/BC/CC, Short-Circuit &amp; JaCoCo yellow diamond, MCC, Path explosion, Avionics MC/DC, McCabe Cyclomatic Complexity V(G) &amp; Basis Path Testing, Cognitive Complexity (CogC), Mutation Testing (RIPR, Equivalent Mutants, PITest).</li>
    </ul>
  </div>
</div>

<!--
Here is our comprehensive roadmap for Chapter 7: Software Testing I — Black-Box and White-Box Testing.

In Part 1 (left column), we start with Section 7.1 on the ISTQB seven testing principles, multi-dimensional testing taxonomy, test case anatomy, and the Test Oracle problem in AI systems. In Section 7.2, we examine static software inspection, Fagan reviews, code smells, and OWASP security auditing. In Section 7.3, we master black-box Boundary Value Analysis and Equivalence Partitioning across classic case studies.

In Part 2 (right column), Section 7.4 covers Pairwise combinatorial testing, State Transition testing, and Property-Based / Metamorphic testing with jqwik. Section 7.5 opens the glass box for structural coverage up to avionics-grade MC/DC, McCabe Basis Path Testing, Cognitive Complexity, and Mutation Testing. (Integration Testing and System Testing are covered in Chapter 8: Software Testing II.)

💡 難字與專業術語解說：
- combinatorial explosion: 組合爆炸（當輸入參數與取值增加時，測試組合數呈指數級暴增的現象）
- metamorphic relation (MR): 變質關係（在無標準答案系統中，輸入經特定變換後，前後兩次輸出間必須滿足的領域不變關係）
- mutation testing: 變異測試（故意在原始碼植入微小語法突變，用以檢驗測試套件是否具備足夠抓錯能力的技術）
-->
---
<!-- _class: lead -->
<!-- header: '7.1 Testing Foundations & Oracles' -->

# **7.1 Software Testing Foundations, Principles & Oracles**

> "Program testing can be used to show the presence of bugs, but never to show their absence! Testing is a risk-based empirical sampling science, not a blind infinite loop."
> — *Edsger W. Dijkstra & ISTQB CTFL v4.0*

<!--
We begin with Section 7.1: Software Testing Foundations, Principles, and Oracles (integrating SQA Sections 3.1, 3.2, 3.4, and 3.5).

Before writing a single JUnit assertion, every software engineer must understand the fundamental epistemology of testing. As Edsger Dijkstra famously stated, testing can prove that defects are present, but can never mathematically prove that a program is 100% defect-free.

💡 難字與專業術語解說：
- empirical sampling: 經驗取樣（基於實證與風險分析從龐大輸入空間中挑選代表性樣本的方法）
-->
---
## Overview: ISTQB 7 Core Software Testing Principles

<div class="card-deck">

> According to ISTQB CTFL v4.0 and Glenford Myers's *The Art of Software Testing*, mastering these seven principles prevents blind, wasteful testing.

<div class="two-columns">
<div class="card" data-marpit-fragment>

### Principles 1 to 3: Essence & Shift-Left Strategy
- **1. Testing Shows Presence of Defects:** Testing proves bugs exist, but even a million passing tests cannot prove "zero defects."
- **2. Exhaustive Testing is Impossible:** Combinatorial explosion makes testing all inputs impossible; testing must rely on **risk-based sampling**.
- **3. Early Testing (Shift-Left):** Static and dynamic verification must start during requirements and architecture (the `1:10:100` cost rule).

</div>
<div class="card" data-marpit-fragment>

### Principles 4 to 7: Defect Patterns & Fallacies
- **4. Defects Cluster Together:** The Pareto `80/20` rule—most severe bugs concentrate in a few highly complex, frequently modified modules.
- **5. Beware of the Pesticide Paradox:** Repeating the exact same test cases stops finding new bugs; test suites must continuously evolve.
- **6. Testing is Context Dependent:** Avionics flight control, financial ledgers, and agile web apps require radically different rigor.
- **7. Absence-of-Errors is a Fallacy:** A "zero-bug" system is still a total failure if it misses real customer needs or business regulations.

</div>
</div>
</div>

<!--
Let's survey the seven foundational principles codified by the International Software Testing Qualifications Board (ISTQB).

💡 難字與專業術語解說：
- Shift-Left testing: 測試左移（將檢視與測試活動從開發末期大幅提前至需求分析與架構設計階段）
- pesticide paradox: 殺蟲劑悖論（長期重複執行同一套測試案例將失去發現新缺陷的能力）
-->
---
<!-- _class: title-image-slide -->

## Visual Panorama: ISTQB 7 Software Testing Principles

<div class="image-wrapper">
  <img src="../../img/ch07/istqb_seven_principles.png" alt="ISTQB 7 Core Software Testing Principles" />
</div>

<!--
This visual panorama summarizes the seven ISTQB principles side by side.

💡 難字與專業術語解說：
- quality assurance (QA): 軟體品質保證（確保軟體開發流程與最終產出物達到預期品質水準的系統化工程）
-->
---
## Principle 1: Testing Shows Presence of Defects, Not Absence

<div class="split64">
<div class="left">

* **Core Meaning (Dijkstra's 1970 Axiom):**
  - Testing proves that **defects are present**, but no matter how many thousands of tests pass, it **can never mathematically prove zero defects remain**.
  - Passing 1,000 unit tests only proves the system worked for those 1,000 specific input states and environment configurations.
* **True Engineering Objective of Testing:**
  - Falsification over verification: design **adversarial test cases** aimed at breaking assumptions, reducing residual production risk, and providing quantitative release confidence.
* **[AI Era Warning] The Fluency Bias Trap:**
  - AI-generated code looks syntactically clean and well-formatted, creating a dangerous illusion of correctness.
  - Yet LLM code frequently hides concurrency race conditions, memory leaks, or subtle off-by-one boundary bugs—green happy-path tests never guarantee defect-free code!

</div>
<div class="right">

<img class="principle-logo" style="width: 50%; max-width: 50%;" src="../../img/ch07/istqb_p1_presence_of_defects.png" alt="Principle 1: Testing shows presence of defects" />

</div>
</div>

<!--
Principle 1 directly reflects Dijkstra's axiom: testing shows the presence of defects, never their absence.

💡 難字與專業術語解說：
- fluency bias: 流暢性偏誤（因 AI 生成的文字或程式碼表面流暢工整，而誤以為其內部邏輯完全正確的認知偏誤）
-->
---
<!-- _class: title-image-slide -->

## Visual Illustration: Principle 1 — Presence of Defects

<div class="image-wrapper">
  <img src="../../img/ch07/presence_of_defects_comic.jpg" alt="Presence of Defects Comic" />
</div>

<!--
Sweeping one room with a flashlight and finding three bugs proves bugs exist in the house, but finding zero bugs in the living room never proves there aren't hundreds hiding behind the kitchen wall!

💡 難字與專業術語解說：
- latent defect: 潛伏缺陷（已存在於程式碼中，但尚未被特定輸入或環境狀態觸發顯現的隱藏錯誤）
-->
---
## Principle 2: Exhaustive Testing is Impossible

<div class="split64">
<div class="left">

* **The Reality of Combinatorial Explosion:**
  - A program with 100 boolean flags has 2<sup>100</sup> ≈ 1.27 × 10<sup>30</sup> states; even a 10-field checkout form with 10 choices each yields 10<sup>10</sup> combinations—impossible to exhaustively execute even at 10<sup>9</sup> tests/sec.
* **Bugs Lurk in Corners (Why Blind Random Testing Fails):**
  ```java
  int scale(int j) {
      j = j - 1; // Bug! Spec required: j = j + 1
      j = j / 3000;
      return j;
  }
  ```
  - Out of 65,536 16-bit integers, `j - 1` and `j + 1` after integer division `/ 3000` only differ at multiples of `3000` (just **18 corner values**)!
  - **Blind random hit probability** = `18 / 65536 ≈ 0.027%` → Engineering solution: replace brute force with **Equivalence Partitioning (EP), Boundary Value Analysis (BVA), and Pairwise sampling**!

</div>
<div class="right">

<img class="principle-logo" style="width: 50%; max-width: 50%;" src="../../img/ch07/istqb_p2_exhaustive_impossible.png" alt="Principle 2: Exhaustive testing is impossible" />

</div>
</div>

<!--
In `scale(int j)`, across 65,536 16-bit integers, only 18 corner inputs expose the `j - 1` vs `j + 1` bug—a random test has a mere 0.027% chance of catching it!

💡 難字與專業術語解說：
- integer truncation: 整數截斷（整數除法自動捨棄小數餘數，常導致非邊界區間的計算錯誤被掩蓋）
-->
---
## Principle 3: Early Testing / Shift-Left (1:10:100 Cost Rule)

<div class="split64">
<div class="left">

* **Core Meaning (Shift-Left Verification):**
  - Both static and dynamic verification must start at the <strong>earliest stages of the SDLC (Requirements & Architecture)</strong>—writing acceptance criteria and reviewing models before a single line of production code is written.
* **Economic Basis (Boehm's `1 : 10 : 100` Cost Escalation Rule):**
  - Catching a logical contradiction during SRS requirements review: **\$1** (edit one sentence in the specification).
  - Catching a bug during developer unit testing / TDD: **\$10** (rewrite local method & re-run CI).
  - Fixing a post-release production failure: **\$100 to \$1,000+** (emergency hotfix, DB migration, SLA penalties & customer churn)!
* **Practical Shift-Left Actions:**
  - Fagan SRS/Design inspections, Test-Driven Development (TDD), and automated static analysis / SAST gates in every pull request.

</div>
<div class="right">

<img class="principle-logo" style="width: 50%; max-width: 50%;" src="../../img/ch07/istqb_p3_early_testing.png" alt="Principle 3: Early testing saves time and money" />

</div>
</div>

<!--
Principle 3 is the economic foundation of Shift-Left testing: catching an ambiguous requirement during a specification review costs \$1, whereas fixing that same flaw in production costs \$100 to \$1,000+.

💡 難字與專業術語解說：
- cost escalation: 成本急遽攀升（缺陷越晚在開發生命週期中被發現，其修復與連帶賠償成本呈指數倍增）
-->
---
<!-- _class: title-image-slide -->

## The Economic Case for Shift-Left: Bug Fix Cost Curve

<div class="image-wrapper">
  <img src="../../img/ch07/bug_cost_curve.svg" alt="Bug Cost Curve across SDLC" />
</div>

<!--
This curve illustrates why modern DevSecOps pipelines invest so heavily in static inspections, requirement reviews, and automated unit tests on the left side of the software development lifecycle.

💡 難字與專業術語解說：
- exponential growth curve: 指數成長曲線（隨著軟體進入整合、系統測試與正式營運，修復單一缺陷的成本呈倍數跳升）
-->
---
## Principle 4: Defects Cluster Together (80/20 Pareto Rule)

<div class="split64">
<div class="left">

* **Core Meaning (The 80/20 Pareto Distribution):**
  - Empirical studies (IBM, NASA, Microsoft) show that **~80% of production defects and crashes cluster inside ~20% of source modules**.
* **Why Do Defects Cluster in Hotspot Modules?**
  - High cyclomatic and cognitive complexity (`CC > 15`), legacy "God Classes," frequent requirement churn, shared mutable state, or fragile third-party integrations.
* **Risk-Based Resource Allocation:**
  - Never spread testing effort thinly and uniformly across trivial getter/setter classes!
  - Track **Git commit churn + historical bug density + complexity metrics** to identify hotspots, then focus **Fagan inspection, MC/DC, and PITest Mutation Testing** on those critical 20% modules!

</div>
<div class="right">

<img class="principle-logo" style="width: 50%; max-width: 50%;" src="../../img/ch07/istqb_p4_defect_clustering.png" alt="Principle 4: Defects cluster together" />

</div>
</div>

<!--
Principle 4 reminds us that defects never distribute uniformly: when you find ten bugs in one complex payment module, there are almost certainly twenty more hiding in that same module.

💡 難字與專業術語解說：
- defect hotspot: 缺陷熱區（高圈複雜度、頻繁修改且歷史錯誤密集的高風險程式碼模組）
-->
---
## Principle 5: Beware of the Pesticide Paradox

<div class="split64">
<div class="left">

* **Core Meaning (Boris Beizer's 1990 Metaphor):**
  - Spraying the exact same pesticide crop after crop leaves behind resistant super-pests; **running the exact same static test suite build after build stops uncovering new defects**.
  - Old tests remain valuable as a **regression safety net**, but their defect-discovery rate on evolved business logic drops toward zero.
* **Engineering Countermeasures:**
  - Periodically audit test efficacy with **Mutation Testing (PITest)**, retire redundant tests, and add **Property-Based Testing (`jqwik`)** to bombard code with fresh randomized inputs on every run.
* **[AI Era Warning] Self-Confirming False Green Lights:**
  - Asking the **same LLM context** to generate both production code and unit tests encodes the same hallucinated edge-case blind spots into the assertions—always use independent spec-driven oracles!

</div>
<div class="right">

<img class="principle-logo" style="width: 50%; max-width: 50%;" src="../../img/ch07/istqb_p5_pesticide_paradox.png" alt="Principle 5: Pesticide Paradox" />

</div>
</div>

<!--
Once developers fix the bugs caught by your initial test suite, that static suite becomes a regression safety net—it prevents old bugs from returning, but it cannot discover new bugs in untested gaps.

💡 難字與專業術語解說：
- self-confirming bias: 自我印證偏誤（由同一思維或同一 AI 上下文同時產出程式碼與測試，導致測試斷言完全順應錯誤實作）
-->
---
<!-- _class: title-image-slide -->

## Visual Illustration: Principle 5 — The Pesticide Paradox

<div class="image-wrapper">
  <img src="../../img/ch07/pesticide_paradox_comic.jpg" alt="Pesticide Paradox Comic" />
</div>

<!--
Bugs adapt around static, predictable traps. Evolving our test cases—and introducing generative property-based and mutation testing—keeps our verification sharp.

💡 難字與專業術語解說：
- test suite stagnation: 測試套件僵化（測試案例長期未隨業務與架構演進更新，導致抓錯能力退化）
-->
---
## Principle 6: Testing is Context Dependent & Principle 7: Absence-of-Errors Fallacy

<div class="split64">
<div class="left">

* **Principle 6 — Testing is Context Dependent:**
  - **Safety-Critical Avionics / Medical Devices:** Mandates DO-178C Level A, 100% MC/DC structural coverage, formal verification, and Hardware-in-the-Loop (HIL).
  - **Agile E-Commerce Web App:** Prioritizes fast CI/CD unit tests, API contract testing (Pact), high-concurrency load testing, and A/B usability experiments.
* **Principle 7 — Absence-of-Errors is a Fallacy:**
  - <strong>"Zero Bugs" ≠ "Successful System":</strong> Finding and fixing 100% of coding defects is useless if the software **fails to solve the customer's actual business problem** or violates domain regulations.
  - **[AI Era Warning]:** An LLM can generate code that compiles cleanly and passes 100% of unit tests, yet implements an outdated or illegal business formula!

</div>
<div class="right">

<img class="principle-logo" style="width: 50%; max-width: 50%;" src="../../img/ch07/istqb_p7_absence_of_errors.png" alt="Principle 7: Absence-of-errors fallacy" />

</div>
</div>

<!--
Principles 6 and 7 remind us to tailor testing rigor to domain risk and never confuse "zero technical crashes" with genuine customer value.

💡 難字與專業術語解說：
- absence-of-errors fallacy: 無錯謬誤（誤以為只要消除所有程式錯誤，軟體就必然能獲得使用者與商業成功）
-->
---
## Multi-Dimensional Taxonomy (1): Verification vs. Validation (V&V)

<div class="card-deck">

> Barry Boehm's classic distinction: Verification asks *"Are we building the product right?"* while Validation asks *"Are we building the right product?"*

<div class="two-columns">
<div class="card" data-marpit-fragment>

### Verification — Process & Spec Compliance
- **Core Question:** *"Are we building the product right?"*
- **Focus:** Confirms that software artifacts at each phase strictly conform to upstream specifications, architecture blueprints, and coding standards.
- **Techniques:** Static code reviews, formal inspections, static analysis (PMD / SonarQube), unit and integration testing.
- **Failure Mode:** Code passes 100% of unit tests against an outdated spec that no longer matches real clinical or business workflows.

</div>
<div class="card" data-marpit-fragment>

### Validation — Product & Value Alignment
- **Core Question:** *"Are we building the right product?"*
- **Focus:** Ensures the deployed software genuinely solves user pain points, fits operational environments, and delivers business value.
- **Techniques:** User Acceptance Testing (UAT), usability testing, beta field trials, and customer prototyping reviews.
- **Failure Mode:** Over-engineering a technically flawless product that users find unusable or irrelevant to their real tasks.

</div>
</div>
</div>

<!--
Verification checks conformance to specifications (*building the product right*), whereas Validation checks fitness for real human and business purpose (*building the right product*).

💡 難字與專業術語解說：
- conformance to specification: 符合規格性（軟體實作與需求規格書、介面契約的一致程度）
-->
---
<!-- _class: title-image-slide -->

## Visual Comparison: Verification vs. Validation (V&V)

<div class="image-wrapper">
  <img src="../../img/ch07/verification_vs_validation.svg" alt="Verification vs Validation Architecture" />
</div>

<!--
This diagram contrasts Verification (checking each artifact against its specification) with Validation (confirming the final product satisfies the user's true need).

💡 難字與專業術語解說：
- user acceptance testing (UAT): 使用者驗收測試（由最終客戶或領域專家在擬真環境下確認系統是否符合交付標準的測試）
-->
---
## Multi-Dimensional Taxonomy (2): Defect vs. Validation & Static vs. Dynamic

<div class="card-deck">

> Effective QA combines a constructive mindset (proving core workflows) with a destructive mindset (hunting latent faults), both statically and dynamically.

<div class="two-columns">
<div class="card" data-marpit-fragment>

### Defect Testing vs. Validation Testing
- **Validation Testing (Confirming Usage):**
  - Mindset: *"Demonstrate to the client that the system works."*
  - Executes normal business workflows (Happy Paths) to confirm expected functionality.
- **Defect Testing (Destructive Hunting):**
  - Mindset: *"Break the system to expose hidden vulnerabilities."*
  - Bombards boundaries, injects malformed payloads, and forces anomalous state transitions.

</div>
<div class="card" data-marpit-fragment>

### Static Testing vs. Dynamic Testing
- **Static Testing (Without Executing Code):**
  - Inspects requirements, design models, and source code via peer reviews and AST static analyzers.
  - Directly pinpoints root **Faults / Bugs** inside artifacts at low cost.
- **Dynamic Testing (Executing the Program):**
  - Runs the compiled binary with concrete test data and compares actual outputs against expected Oracles to observe runtime **Failures**.

</div>
</div>
</div>

<!--
Validation Testing walks the happy path to show the system works, while Defect Testing adopts an adversarial mindset to break the system at its corners. Static Testing finds Faults without executing code; Dynamic Testing runs code to observe Failures.

💡 難字與專業術語解說：
- fault vs. failure: 缺陷 (Fault/Bug) vs. 失效 (Failure)（靜態存在於程式碼中的邏輯錯誤稱為 Fault；程式執行時被觸發而外顯的異常結果稱為 Failure）
-->
---
<!-- _class: title-image-slide -->

## Multi-Dimensional Taxonomy (3): Black-Box vs. White-Box Testing

<div class="image-wrapper">
  <img src="../../img/ch07/blackbox_vs_whitebox_testing.svg" alt="Black-Box vs White-Box Testing Comparison" />
</div>

<!--
Black-Box Functional Testing derives test cases purely from external specifications, whereas White-Box Structural Testing inspects the internal control flow graph, branches, and bytecode paths.

💡 難字與專業術語解說：
- opaque box vs. glass box: 不透明黑盒 vs. 透明玻璃盒（對內部實作完全封裝隔離 vs. 針對內部邏輯分支透明檢視）
-->
---
## Multi-Dimensional Taxonomy (4): Three Core Testing Levels

<div class="card-deck">

> Software testing scales across three levels of granularity—and high **Testability** requires decoupling pure computation from UI and external I/O.

<div class="two-columns">
<div class="card" data-marpit-fragment>

### Three Core Testing Levels
- **1. Unit Testing (Component / Class Level):**
  - Verifies a single method or class in strict isolation from external I/O; executes in milliseconds.
- **2. Integration Testing (Interface & Contract Level):**
  - Verifies interface contracts, data serialization, and interaction protocols across modules or databases.
- **3. System Testing (End-to-End Environment Level):**
  - Verifies complete E2E user journeys and non-functional quality (load, stress, security) in staging.

</div>
<div class="card" data-marpit-fragment>

### Design for Testability (Decoupling Logic from I/O)
- Separate core business computation from UI prompts and external I/O so unit tests run automatically in CI:
```java
// Low Testability: Tightly coupled to interactive UI (Blocks CI!)
double divBad(double x, double y) {
    while (y == 0) y = uiPrompt("Divisor != 0:");
    return x / y;
}

// High Testability: Pure function + explicit exception contract
double divGood(double x, double y) {
    if (y == 0) throw new IllegalArgumentException("Divisor == 0");
    return x / y; // Verified in < 1ms via assertThrows!
}
```

</div>
</div>
</div>

<!--
Testing progresses across three distinct levels of granularity: Unit Testing, Integration Testing, and System Testing.

💡 難字與專業術語解說：
- granularity of testing: 測試粒度（從單一函式方法、跨模組介面到全系統端到端的檢驗範圍層次）
-->
---
<!-- _class: title-image-slide -->

## Hierarchy of the Three Core Testing Levels

<div class="image-wrapper">
  <img src="../../img/ch07/testing_levels_hierarchy.png" alt="Three Core Testing Levels Hierarchy" />
</div>

<!--
Dozens of isolated unit tests form the foundation for component and integration testing, culminating in full system and acceptance verification.

💡 難字與專業術語解說：
- test hierarchy: 測試層級體系（由底層單元測試逐層向上組裝至整合測試、系統測試與驗收測試的結構）
-->

---
## Test Case Design: Venn Diagram of Specified, Programmed & Verified Behavior

<div class="card-deck">

> High-assurance software strives to align <strong>Specification (S)</strong>, <strong>Implementation (P)</strong>, and <strong>Test Suite (T)</strong> into maximum overlap.

<div class="two-columns">
<div class="card" data-marpit-fragment>

### Three Core Behavioral Sets
- **Specified Behavior (S):**
  - Functional requirements and constraints explicitly promised in the SRS.
- **Programmed Behavior (P):**
  - What the developer actually coded into the executable binary.
- **Verified Behavior (T):**
  - What the automated and manual test cases actually exercise and assert.

</div>
<div class="card" data-marpit-fragment>

### Critical Intersection Regions
- **Region 1 (S ∩ P ∩ T, Golden Core):** Specified, implemented, and verified!
- **Region 2 (S \ P, Missing Implementation):** Promised in the spec, but the developer forgot to code it.
- **Region 3 (P ∩ T \ S, Gold-Plating):** Unrequested feature coded and tested without spec approval.
- **Region 6 (P \ (S ∪ T), Highest Danger!):** **Undocumented AND untested code**—trojan backdoors, ghost logic, or latent time-bombs!

</div>
</div>
</div>

<!--
Pay special attention to Region 6: behavior that exists inside the compiled program P, but was never requested in Specification S AND is never touched by Test Suite T.

💡 難字與專業術語解說：
- ghost logic / backdoor: 幽靈邏輯／後門（存在於程式碼中但未載明於規格且未受測試監控的隱蔽行為）
-->
---
<!-- _class: title-image-slide -->

## Visual Model: The Software Behavior Venn Diagram (S, P, T)

<div class="image-wrapper">
  <img src="../../img/ch07/behavior_venn.svg" alt="Software Behavior Venn Diagram" />
</div>

<!--
Our goal as software engineers is to expand Region 1 (the central intersection) while driving Regions 2, 4, and especially Region 6 down to zero.

💡 難字與專業術語解說：
- set difference: 差集（例如 S \ P 代表規格有定義但程式未實作的遺漏需求集合）
-->
---
## Test Case vs. Test Data & The 5 Core Components of a Test Case

<div class="card-deck">

> "A **Test Case** is the architectural soul of verification logic; **Test Data** is merely the concrete value tuple substituted at runtime."

<div class="two-columns">
<div class="card" data-marpit-fragment>

### Test Case vs. Test Data
- **Test Case (Logical Specification):**
  - Defines *what scenario* to verify (e.g., *"Verify division throws an exception when divisor is zero"*), independent of specific numbers.
- **Test Data (Concrete Instances):**
  - The concrete parameter tuples `(5, 0)`, `(-99, 0)`, mock fixtures, or DB seeds fed into a parameterized test (`@ParameterizedTest`).

</div>
<div class="card" data-marpit-fragment>

### 5 Standard Test Case Components
1. **Test ID & Objective:** Unique traceable ID (e.g., `TC-AUTH-001`) and verification purpose.
2. **Preconditions:** Required initial state, auth tokens, and database fixtures (`Arrange`).
3. **Test Inputs:** Concrete parameters, API payloads, or user events (`Act`).
4. **Expected Oracle:** Expected return value, HTTP status, or exception (`Assert`).
5. **Postconditions:** State invariant check and environment cleanup (`Teardown`).

</div>
</div>
</div>

<!--
A Test Case is a complete logical specification comprising five essential components, whereas Test Data refers to the concrete input tuples substituted at runtime.

💡 難字與專業術語解說：
- test fixture: 測試固具／前置環境（為讓測試能穩定重複執行所預先準備的物件狀態、設定或資料庫初始資料）
-->
---
<!-- _class: title-image-slide -->

## Mindmap: Test Case vs. Test Data Structure

<div class="image-wrapper">
  <img src="../../img/ch07/testcase_testdata_mindmap.svg" alt="Test Case vs Test Data Mindmap" />
</div>

<!--
Using `divide(a, b)` as an example, Test Cases branch by logical partitions while leaf nodes hold concrete Test Data tuples.

💡 難字與專業術語解說：
- parameterized execution: 參數化執行（以同一套測試邏輯骨架自動巡迴注入多組測試資料的機制）
-->

---
<!-- _class: full-image-slide -->

<div class="mm-3w2h-stage" id="mm-3w2h-root">
<div class="mm-root-col">
<div class="mm-root-card">
<div class="mm-root-badge">3W2H TAXONOMY</div>
<div class="mm-root-title">Software Testing Landscape</div>
<div class="mm-root-sub">5 Core Dimensions of Quality Verification</div>
<div class="mm-root-actions">
<button type="button" class="mm-action-btn" id="mm-btn-toggle-all">➕ Expand All</button>
<button type="button" class="mm-action-btn mm-btn-secondary" id="mm-btn-step" title="Shortcut: Press 'n' key">▶ Next Branch (1/5) [n]</button>
</div>
</div>
</div>
<svg class="mm-fan-svg" viewBox="0 0 48 620" preserveAspectRatio="none">
<path d="M 0 310 C 24 310, 20 55, 48 55" fill="none" stroke="#3b82f6" stroke-width="2.8" />
<path d="M 0 310 C 22 310, 22 182, 48 182" fill="none" stroke="#10b981" stroke-width="2.8" />
<path d="M 0 310 L 48 310" fill="none" stroke="#f59e0b" stroke-width="2.8" />
<path d="M 0 310 C 22 310, 22 438, 48 438" fill="none" stroke="#8b5cf6" stroke-width="2.8" />
<path d="M 0 310 C 24 310, 20 565, 48 565" fill="none" stroke="#f43f5e" stroke-width="2.8" />
</svg>
<div class="mm-branches-col">
<div class="mm-branch-row mm-b1 is-collapsed" data-branch-idx="0">
<div class="mm-dim-node" title="Click to expand / collapse">
<div class="mm-dim-header">
<span class="mm-dim-tag">DIMENSION 1</span>
<span class="mm-toggle-pill">+</span>
</div>
<div class="mm-dim-title">1. WHO Tests?</div>
<div class="mm-dim-sub">Roles, Independence &amp; Alpha/Beta</div>
</div>
<div class="mm-leaf-bridge"></div>
<div class="mm-leaves-grid">
<div class="mm-leaf-card">
<div class="mm-leaf-title">Developers</div>
<div class="mm-leaf-desc"><strong>Unit testing &amp; TDD</strong>; white-box branch &amp; contract defense at coding time.</div>
</div>
<div class="mm-leaf-card">
<div class="mm-leaf-title">Peers &amp; Dedicated QA</div>
<div class="mm-leaf-desc">Code inspection, CI automation, load testing &amp; <strong>Alpha Testing</strong> (in-house staging).</div>
</div>
<div class="mm-leaf-card">
<div class="mm-leaf-title">Domain Experts &amp; Users</div>
<div class="mm-leaf-desc">Business <strong>UAT</strong> by Product Owners &amp; <strong>Beta Testing</strong> by customers in the wild.</div>
</div>
</div>
</div>
<div class="mm-branch-row mm-b2 is-collapsed" data-branch-idx="1">
<div class="mm-dim-node" title="Click to expand / collapse">
<div class="mm-dim-header">
<span class="mm-dim-tag">DIMENSION 2</span>
<span class="mm-toggle-pill">+</span>
</div>
<div class="mm-dim-title">2. WHAT is Tested?</div>
<div class="mm-dim-sub">Functional, Structural &amp; Quality</div>
</div>
<div class="mm-leaf-bridge"></div>
<div class="mm-leaves-grid">
<div class="mm-leaf-card">
<div class="mm-leaf-title">Functional Logic (Black-Box)</div>
<div class="mm-leaf-desc">SRS business rules, <strong>EP partitions</strong>, <strong>BVA boundaries</strong> &amp; decision tables.</div>
</div>
<div class="mm-leaf-card">
<div class="mm-leaf-title">Structural Paths (White-Box)</div>
<div class="mm-leaf-desc">Internal CFG <strong>Statement (SC)</strong>, <strong>Branch (BC)</strong>, Path &amp; avionics <strong>MC/DC</strong> coverage.</div>
</div>
<div class="mm-leaf-card">
<div class="mm-leaf-title">Scenario &amp; Non-Functional</div>
<div class="mm-leaf-desc">End-to-end user journeys, concurrency load/stress &amp; <strong>OWASP security</strong> gates.</div>
</div>
</div>
</div>
<div class="mm-branch-row mm-b3 is-collapsed" data-branch-idx="2">
<div class="mm-dim-node" title="Click to expand / collapse">
<div class="mm-dim-header">
<span class="mm-dim-tag">DIMENSION 3</span>
<span class="mm-toggle-pill">+</span>
</div>
<div class="mm-dim-title">3. WHY Test?</div>
<div class="mm-dim-sub">Risk, Contracts &amp; CI Confidence</div>
</div>
<div class="mm-leaf-bridge"></div>
<div class="mm-leaves-grid">
<div class="mm-leaf-card">
<div class="mm-leaf-title">Risk Mitigation</div>
<div class="mm-leaf-desc">Drastically reduce production failure probability and business blast radius.</div>
</div>
<div class="mm-leaf-card">
<div class="mm-leaf-title">Contract &amp; Invariant Defense</div>
<div class="mm-leaf-desc">Enforce Design-by-Contract (DbC) preconditions, postconditions &amp; invariants.</div>
</div>
<div class="mm-leaf-card">
<div class="mm-leaf-title">Regression Safety Net</div>
<div class="mm-leaf-desc">Guarantee new refactoring or commits never break existing production features.</div>
</div>
</div>
</div>
<div class="mm-branch-row mm-b4 is-collapsed" data-branch-idx="3">
<div class="mm-dim-node" title="Click to expand / collapse">
<div class="mm-dim-header">
<span class="mm-dim-tag">DIMENSION 4</span>
<span class="mm-toggle-pill">+</span>
</div>
<div class="mm-dim-title">4. HOW to Execute?</div>
<div class="mm-dim-sub">Scripted, Exploratory &amp; Fuzzing</div>
</div>
<div class="mm-leaf-bridge"></div>
<div class="mm-leaves-grid">
<div class="mm-leaf-card">
<div class="mm-leaf-title">Scripted CI/CD Automation</div>
<div class="mm-leaf-desc">Deterministic <strong>JUnit 5 / Playwright</strong> test suites executed on every Git push.</div>
</div>
<div class="mm-leaf-card">
<div class="mm-leaf-title">Exploratory Testing</div>
<div class="mm-leaf-desc">Simultaneous learning, test design &amp; adversarial probing by domain experts.</div>
</div>
<div class="mm-leaf-card">
<div class="mm-leaf-title">Fuzzing &amp; Record/Replay</div>
<div class="mm-leaf-desc">Random/mutated payload bombardment &amp; capturing real UI interaction traces.</div>
</div>
</div>
</div>
<div class="mm-branch-row mm-b5 is-collapsed" data-branch-idx="4">
<div class="mm-dim-node" title="Click to expand / collapse">
<div class="mm-dim-header">
<span class="mm-dim-tag">DIMENSION 5</span>
<span class="mm-toggle-pill">+</span>
</div>
<div class="mm-dim-title">5. HOW to Evaluate?</div>
<div class="mm-dim-sub">Test Oracles &amp; Coverage Metrics</div>
</div>
<div class="mm-leaf-bridge"></div>
<div class="mm-leaves-grid">
<div class="mm-leaf-card">
<div class="mm-leaf-title">Test Oracle Comparator</div>
<div class="mm-leaf-desc">Compares Program Under Test (<code>Actual y</code>) against Oracle (<code>Expected y*</code>).</div>
</div>
<div class="mm-leaf-card">
<div class="mm-leaf-title">The Test Oracle Problem</div>
<div class="mm-leaf-desc">Generative AI, search engines &amp; complex simulations lack a single exact answer.</div>
</div>
<div class="mm-leaf-card">
<div class="mm-leaf-title">Next-Gen AI/MT Oracles</div>
<div class="mm-leaf-desc">Solved via <strong>Metamorphic Relations (MR)</strong>, <strong>Differential Testing</strong> &amp; <strong>LLM Judge</strong>.</div>
</div>
</div>
</div>
</div>
</div>

<!--
In SQA Section 3.5, we organize the entire software testing universe through this interactive 3W2H Mind Map:
1. **Who Tests?** Developers (Unit/TDD), Peers & Dedicated QA (Inspection, CI, in-house Alpha testing), and Domain Experts/Customers (UAT & real-world Beta testing).
2. **What is Tested?** Functional logic, structural white-box code paths, end-to-end scenarios, and non-functional quality attributes.
3. **Why Do We Test?** Risk mitigation, contract/invariant defense, and continuous regression safety in CI/CD.
4. **How Do We Execute?** Scripted CI/CD automation, exploratory probing, random monkey fuzzing, and Record-and-Replay workflows.
5. **How Do We Evaluate?** Test Oracles (comparing actual vs. expected outcomes) and structural/mutation coverage metrics.

💡 難字與專業術語解說：
- 3W2H testing taxonomy: 3W2H 測試全景分類法（從 Who、What、Why、How 與 How to Evaluate 五大維度剖析測試體系）
- Alpha vs. Beta testing: Alpha 內部測試 vs. Beta 外部公測（在內部受控環境進行的測試 vs. 釋出予外部真實使用者在真實環境進行的公測）
- Record & Replay testing: 錄製與回放測試（記錄使用者在介面上的真實點擊與輸入軌跡，自動轉化為可重複執行之自動化測試腳本的技術）
-->
---
<!-- _class: title-image-slide -->

## 3W2H Deep Dive: Who Tests (Dim 1) & How to Execute (Dim 4)

<div class="image-wrapper">
  <img src="../../img/ch07/testing_3w2h_dim1_dim4_concepts.svg" alt="3W2H Deep Dive: Dimension 1 Who Tests and Dimension 4 How to Execute" />
</div>

<!--
This 6-card architectural comparison zooms in on Dimension 1 (Who Tests?) and Dimension 4 (How to Execute?) from the 3W2H Mind Map:
- Row 1 compares the three testing roles across the independence spectrum:
  1. Developers (Unit Testing & TDD): fastest feedback loop and deepest code intimacy, but lowest psychological independence (author bias).
  2. Peers & Dedicated QA (Code Review, Integration & Alpha Testing): adversarial mindset and controlled in-house staging simulation.
  3. Customers & End Users (UAT & Beta Testing): real-world business validation and external Beta trials in unpredictable customer environments.
- Row 2 compares the three execution paradigms:
  4. Scripted CI/CD Automation: deterministic JUnit 5 / Playwright regression checks executed on every commit.
  5. Exploratory Testing: time-boxed session charters combining simultaneous learning, test design, and adversarial probing to break the Pesticide Paradox.
  6. Fuzzing & Record-and-Replay: automated mutated-payload bombardment (AFL++ / Jazzer) and live user-journey capture into replayable scripts.
-->
---
## How to Evaluate: Test Oracles & The Test Oracle Problem

<div class="card-deck">

> Every test requires a **Test Oracle** to judge pass or fail—yet in complex simulations, search engines, and generative AI, knowing the single exact answer is impossible.

<div class="two-columns">
<div class="card" data-marpit-fragment>

### 1. What is a Test Oracle?
- **Ground-Truth Mechanism:**
  - The baseline authority (SRS formula, reference model, or invariant) used to determine whether the Program Under Test (`PUT`) produced the **correct output** for a given input.
- **Test Oracle Comparator Architecture:**
  - The same test input is fed to the <strong>Program Under Test (`PUT`)</strong> (`Actual Output y`) and the **Test Oracle** (`Expected Output y*`).
  - The comparator asserts `Actual == Expected` (`Match → PASS`, `Mismatch → FAIL`).

</div>
<div class="card" data-marpit-fragment>

### 2. The Test Oracle Problem
- **Traditional Deterministic Software:**
  - `f(x) → y` (e.g., tax calculation or sorting) has an exact, reproducible expected value (`assertEquals(expected, actual)`).
- **AI / LLM & Complex Non-Deterministic Systems:**
  - Stochastic sampling (`Temperature > 0`), autonomous driving perception, and open-ended natural language queries have **no single exact ground-truth string**.
  - Traditional hardcoded `assertEquals` completely breaks down!

</div>
</div>
</div>

<!--
Every test requires a Test Oracle that supplies the expected result to compare against the program's actual output. In complex scientific simulations, search engines, and generative AI, knowing the exact expected answer for a single input is often impossible—the **Test Oracle Problem**.

💡 難字與專業術語解說：
- Test Oracle Problem: 測試預言機難題（在複雜科學計算、搜尋推薦或生成式 AI 系統中，極難甚至無法預先得知單一輸入之標準正確答案的困境）
-->
---
## Breaking the Test Oracle Problem: Metamorphic, Differential & LLM Judge

<div class="card-deck">

> When no single ground-truth answer exists, we verify **cross-input transformation invariants**, **multi-model consensus**, and **structured rubric evaluation**.

<div class="two-columns">
<div class="card" data-marpit-fragment>

### 1. Metamorphic Testing (MT)
- **Verify Input-Output Relations (`x → x'`):**
  - Even if we don't know the exact output `f(x)`, applying a controlled transformation `x → x'` yields a <strong>Metamorphic Relation (MR)</strong> between `f(x)` and `f(x')` that must hold true!
- **Concrete Domain Examples:**
  - **Autonomous Driving:** Rotating a pedestrian image by `5°` or adding rain noise must still detect the pedestrian.
  - **Search Engine:** Results for `"TSMC AND revenue"` must be a strict subset (`⊆`) of results for `"TSMC"`.
  - **Shortest Path:** Doubling all road edge weights (`× 2`) must preserve the exact same optimal route node sequence.

</div>
<div class="card" data-marpit-fragment>

### 2. Differential Testing & LLM-as-a-Judge
- **Differential Testing (Cross-Implementation):**
  - Feed identical inputs into multiple independent implementations (e.g., `GCC` vs. `Clang`, legacy engine vs. refactored engine, `Claude` vs. `GPT`).
  - Any major output divergence immediately flags a bug or undefined edge behavior.
- **LLM-as-a-Judge & Guardrails:**
  - Evaluate generative outputs via structured rubrics:
    1. **Faithfulness:** Grounded in RAG context (no hallucination).
    2. **Answer Relevance:** Directly addresses user intent.
    3. **Safety Guardrails:** Zero prompt injection or toxic leakage.

</div>
</div>
</div>

<!--
Metamorphic Testing checks invariant relations across input transformations, Differential Testing compares independent implementations, and LLM-as-a-Judge evaluates generative AI outputs against structured rubrics.

💡 難字與專業術語解說：
- differential testing: 差分測試（將相同測試輸入同時餵給多個獨立實作版本，藉由比對輸出差異來自動揭露異常的技術）
-->
---
<!-- _class: title-image-slide -->

## Test Oracles & Modern Evaluation Architectures: 6 Core Paradigms

<div class="image-wrapper">
  <img src="../../img/ch07/test_oracle_evaluation_concepts.svg" alt="6 Core Paradigms of Test Oracles and Modern Evaluation Architectures" />
</div>

<!--
This concept map synthesizes the six core pillars of test evaluation covered in How to Evaluate:

Row 1 establishes the baseline dilemma:
1. Classical Ground-Truth Oracle: comparing actual program output against exact pre-calculated expected results via `assertEquals`.
2. The Test Oracle Problem: why traditional assertions break down when expected outputs are unavailable, continuous, or stochastic (AI, simulators, search).
3. Implicit & Invariant Oracles: verifying crash-freedom (`assertDoesNotThrow`), contract invariants, and memory safety without needing manual expected answers.

Row 2 highlights modern breakthrough strategies:
4. Metamorphic Testing (MT): verifying input-transformation invariants (`f(T(x)) R f(x)`) across multiple test executions.
5. Differential Testing: feeding identical test inputs into independent implementations to detect divergence bugs.
6. LLM-as-a-Judge & Guardrails: semantic rubric grading for generative AI outputs across Faithfulness, Relevance, and Safety.

💡 難字與專業術語解說：
- test evaluation: 測試評估判定（判定程式執行結果為 PASS 還是 FAIL 的決策機制）
- ground truth: 地面真值／基準事實（判定程式輸出是否正確的標準權威答案）
- relational invariant: 關聯不變量（輸入經特定轉換後，多次輸出之間必須恆常保持的數學關係）
-->
---
<!-- id: ase-ch07-ccq1 -->
## Concept Check Question 1: Testing Principles

<div class="ccq-columns">
<div class="ccq-text">

According to Dijkstra's foundational testing axiom and the Shift-Left principle, what is the primary capability and economic timing of software testing?

- **A.** It mathematically proves that a program is completely free of all defects when executed early in requirements.
- **B.** It can show the presence of defects but never their absence, and finding bugs early is drastically cheaper.
- **C.** It guarantees 100% statement coverage across all modules if automated regression tests are run continuously.
- **D.** It replaces the necessity for customer acceptance testing by eliminating defect clustering in production code.

</div>
<div class="ccq-logo">
  <a href="https://nlhsueh.github.io/nickedupocket/#/student/ase-ch07-ccq1" target="_blank"><img src="../../img/ch07/ase-ch07-ccq1.png" alt="QR Code" /></a>
</div>
</div>

<!--
Let's pause for Concept Check Question 1 on foundational testing principles.
-->

---
## Concept Check Question 1: Answer & Explanation

- **Correct Answer: B**
- **Explanation:**
  - Edsger Dijkstra's famous axiom explicitly states: *"Program testing can be used to show the presence of bugs, but never to show their absence!"* Testing provides empirical evidence of flaws, but cannot mathematically prove zero bugs exist.
  - The Shift-Left principle emphasizes testing as early as requirements and design, because resolving defects early costs 10x to 100x less than fixing them in post-release maintenance.
  - *Why others are incorrect:* Option A contradicts Dijkstra's axiom. Option C confuses structural statement coverage with functional defect absence. Option D is false because automated tests never eliminate the need for customer validation (Principle 7).

<!--
The correct answer is **B**.
-->
---
## 🧩 7.1 Self-Practice: Advanced Foundations, V&V & Oracle Challenge

<div class="sp-quiz-stage" id="sp-quiz-71">
<div class="sp-mixed-grid">
<div class="sp-mixed-col">
<div class="sp-mc-card" data-ans="C">
<div class="sp-mc-stem">1. [MC — 25 pts] In the 3-Circle Venn Diagram (<code>S</code> = Spec, <code>P</code> = Code, <code>T</code> = Tests), an engineer deletes an untested legacy helper function. Compilation passes and 100% of existing tests pass, yet production crashes on an undocumented legacy API call. Which Venn region was that deleted code in?</div>
<div class="sp-mc-opts">
<div class="sp-mc-opt" data-opt="A"><strong>A.</strong> Region 2: <code>(S ∩ P) \ T</code> (Specified &amp; Implemented, Untested)</div>
<div class="sp-mc-opt" data-opt="B"><strong>B.</strong> Region 4: <code>(S ∩ T) \ P</code> (Specified &amp; Tested, Unimplemented)</div>
<div class="sp-mc-opt" data-opt="C"><strong>C.</strong> Region 6: <code>P \ (S ∪ T)</code> (Unspecified &amp; Untested Ghost Code)</div>
<div class="sp-mc-opt" data-opt="D"><strong>D.</strong> Region 7: <code>T \ (S ∪ P)</code> (Obsolete / Hallucinated Test)</div>
</div>
</div>
<div class="sp-mc-card" data-ans="B">
<div class="sp-mc-stem">2. [MC — 25 pts] An autonomous braking controller passes 100% MC/DC unit tests against its SRS formula, and passes track trials in dry weather. However, the SRS omitted icy-road friction physics, causing a skid in winter. Which statement accurately diagnoses the fault chain and V&amp;V status?</div>
<div class="sp-mc-opts">
<div class="sp-mc-opt" data-opt="A"><strong>A.</strong> Verification failed; the icy-road skid is the Fault (Defect), and the missing SRS formula is the Failure</div>
<div class="sp-mc-opt" data-opt="B"><strong>B.</strong> Verification succeeded but Validation failed; the engineer's omission is the Error, the missing SRS branch is the Fault, and the skid is the Failure</div>
<div class="sp-mc-opt" data-opt="C"><strong>C.</strong> Both Verification and Validation succeeded; the skid is an unavoidable hardware anomaly outside IEEE 610.12</div>
<div class="sp-mc-opt" data-opt="D"><strong>D.</strong> Validation succeeded but Verification failed due to the Pesticide Paradox on dry-weather tests</div>
</div>
</div>
</div>
<div class="sp-mixed-col">
<div class="sp-bank-bar">
<span class="sp-bank-label">[Word Bank] Confusable Word Bank (9 chips for 3 slots):</span>
<span class="sp-chip" data-word="Verification">Verification</span>
<span class="sp-chip" data-word="Validation">Validation</span>
<span class="sp-chip" data-word="Pesticide Paradox">Pesticide Paradox</span>
<span class="sp-chip" data-word="Defect Clustering">Defect Clustering</span>
<span class="sp-chip" data-word="Absence-of-Errors Fallacy">Absence-of-Errors Fallacy</span>
<span class="sp-chip" data-word="Metamorphic Relation">Metamorphic Relation</span>
<span class="sp-chip" data-word="Differential Oracle">Differential Oracle</span>
<span class="sp-chip" data-word="Fault (Defect / Bug)">Fault (Defect / Bug)</span>
<span class="sp-chip" data-word="Failure">Failure</span>
</div>
<div class="sp-q-item" style="font-size: 13.4px; padding: 7px 11px;"><strong>3. [Word Bank — 30 pts]</strong> Running the same regression suite for two years until it stops catching new bugs exhibits the <span class="sp-slot is-active" data-ans="Pesticide Paradox">[ 1. Click Chip ]</span>, whereas concentrating 80% of defects in 20% of complex modules reflects Pareto <span class="sp-slot" data-ans="Defect Clustering">[ 2. Click Chip ]</span>. Meanwhile, shipping a bug-free product that solves the wrong business workflow commits the <span class="sp-slot" data-ans="Absence-of-Errors Fallacy">[ 3. Click Chip ]</span>.</div>
<div class="sp-q-item" style="font-size: 13.4px; padding: 7px 11px;"><strong>4. [No Word Bank — Type Exact Term — 20 pts]</strong> In the testing architecture, the mechanism or principle used to judge whether a test execution passed or failed by comparing actual output against expected behavior is called a Test <span class="sp-free-input" data-ans="Oracle|Test Oracle" data-placeholder="Type 1 key term..."></span>.</div>
</div>
</div>
<div class="sp-footer-bar">
<div class="sp-btn-group">
<button type="button" class="sp-btn sp-btn-submit">Submit &amp; Check Score</button>
<button type="button" class="sp-btn sp-btn-reset">↺ Play Again</button>
</div>
<div class="sp-score-msg">Hint: Answer 2 MCQs + 3 Word-Bank slots + 1 Free-Text blank, then click Submit!</div>
</div>
</div>

<!--
This upgraded Section 7.1 self-practice combines two deep analytical multiple-choice questions (Venn Diagram Region 6 diagnosis and IEEE 610.12 Error-Fault-Failure + V&V distinction), a 9-chip confusable word bank for three slots (Pesticide Paradox vs. Defect Clustering vs. Absence-of-Errors Fallacy), and a direct free-text input blank testing the foundational term "Oracle" (Test Oracle).
-->
---
<!-- _class: lead -->
<!-- header: '7.2 Static Inspection & Code Review' -->

# **7.2 Static Software Inspection & Code Review**

> "Dynamic testing only illuminates the tip of the iceberg above water; only static inspection drains the sea to expose deep architectural reefs and code smells."

<!--
We now move to Section 7.2: Static Software Inspection and Code Review (integrating SQA Chapter 4: Sections 4.1, 4.2, and 4.5).

💡 難字與專業術語解說：
- static software inspection: 軟體靜態檢視（在不執行程式的前提下，透過結構化團隊審查與靜態分析工具檢驗規格、設計與原始碼的工程實踐）
-->
---
## Static Review Essence: The Testing Iceberg & IEEE 1028 Spectrum

<div class="split64">
<div class="left">

* **Why Dynamic Testing Only Sees the Tip of the Iceberg:**
  - **Path Coverage & Fault Masking:** Dynamic tests only exercise paths triggered by chosen test data; an early exception masks downstream flaws.
  - **Concrete Example:** `for (int i = 1; i < max; i++)` (skipping index `0`) is caught in 3 seconds of static review, but missed by dynamic tests if element `0` doesn't alter the test output!
* **Static vs. Dynamic Synergy & IEEE 1028 Spectrum:**
  - **Shift-Left ROI:** Static review examines artifacts **without executing code**, removing ~70% of defects before compilation at `1/10` the cost.
  - **Formal Inspection vs. Walkthrough (IEEE 1028):**
    - **Inspection:** Rigorous, checklist-driven; chaired by **Moderator**, paraphrased by **Reader**, logged by **Scribe**.
    - **Walkthrough:** Informal knowledge-sharing led by the **Author**.
  - **Golden Rule:** *Inspect the artifact, never use defect counts for HR punishment!*

</div>
<div class="right">

<img src="../../img/ch07/testing_iceberg_concept.svg" alt="Software Testing Iceberg Metaphor" />

</div>
</div>

<!--
In dynamic testing, if your test data happens to put the target item at index 2, the test passes with a green light, leaving the skipped index `0` bug submerged beneath the waterline. In static review, an experienced peer or static analyzer spots `i = 1` immediately. Moreover, IEEE 1028 distinguishes formal Inspections (led by a Moderator and paraphrased by an independent Reader) from informal Walkthroughs (led by the Author).

💡 難字與專業術語解說：
- author blindness: 作者盲點／當局者迷（作者因大腦預設自身邏輯正確，自讀文件或程式碼時極難察覺自身筆誤或思維漏洞的現象）
- collective code ownership: 程式碼集體共有制（透過同儕審查讓團隊多數成員皆理解系統各模組邏輯，避免知識孤島）
-->
---
<!-- _class: title-image-slide -->

## Fagan Inspection Process: 6 Standard Steps & 5 Specialized Roles

<div class="image-wrapper">
  <img src="../../img/ch07/fagan_inspection_flow.svg" alt="Fagan Inspection 6-Step Workflow and 5 Core Roles" />
</div>

<!--
Michael Fagan (IBM, 1976) formalized Software Inspection into six disciplined steps and five specialized roles. During Step 4 (Review Meeting), the Reader—never the Author—paraphrases the artifact's logic out loud, while the Moderator enforces one iron rule: focus strictly on discovering and logging defects (at an optimal pace of 200–400 LOC/hr), and never waste meeting time debating how to fix them (that belongs in Step 5 Rework).

💡 難字與專業術語解說：
- Fagan Inspection: 范根檢視法（具備六大標準步驟與五大明確角色分工的正式軟體靜態檢視典範）
- optimal inspection rate: 最佳檢視速率（實證研究顯示每小時審查 200–400 行程式碼的抓錯率最高，超過 1,000 行會陷入走馬看花的橡皮圖章效應）
-->
---
<!-- _class: title-image-slide -->

## What Do We Review? Full-Lifecycle Artifacts & Key Inspection Focus

<div class="image-wrapper">
  <img src="../../img/ch07/static_review_targets.svg" alt="Full-Lifecycle Static Review Targets: Requirements, Design Models, and Source Code" />
</div>

<!--
Static review applies to every software artifact across the entire SDLC—not just source code!
1. **Requirements & SRS Documents:** We inspect for Correctness, Unambiguity (eliminating vague words), Completeness, Consistency, Verifiability (testable quantitative thresholds), and Bidirectional Traceability (RTM).
2. **Architecture & Design Models (ADD, UML, DFD, ERD, API Contracts):** We audit Modularity (high cohesion, low coupling), DFD data conservation (no black holes or miracles), Class Diagram & ERD referential integrity, and OpenAPI contract consistency.
3. **Source Code & Test Suites:** We inspect for data/boundary/control-flow faults, resource leaks, Code Smells (Duplicated Code, God Class, Shotgun Surgery), and OWASP Top 10 security vulnerabilities.

💡 難字與專業術語解說：
- data conservation (DFD black hole / miracle): 資料守恆（在資料流程圖審查中，只有輸入卻無輸出的程序稱為黑洞 Black Hole；無輸入卻憑空產出資料稱為奇蹟 Miracle）
- code smell: 程式碼臭味（表面雖能編譯執行，但內部結構腐化、違反設計原則並預示深層維護風險的徵兆）
-->
---
<!-- _class: title-image-slide -->

## Automated Static Analysis Toolchain & Two-Stage CI/CD Quality Gate

<div class="image-wrapper">
  <img src="../../img/ch07/automated_static_review_pipeline.svg" alt="Modern Automated Static Analysis Toolchain and Two-Stage CI/CD Quality Gate" />
</div>

<!--
Modern software engineering pairs human review with powerful automated static analysis tools that inspect ASTs, bytecode, and dependency graphs without executing the program:
1. **AST & Code Smell Linters (`PMD`, `Checkstyle`, `ESLint`, `Ruff`):** Catch unused variables, empty `catch {}` blocks, cyclomatic complexity bloat, and style violations in milliseconds.
2. **Bytecode & Dataflow Bug Finders (`SpotBugs`, `ErrorProne`, `Infer`):** Trace control/data flow to pinpoint null-pointer dereferences, resource leaks, and concurrency races.
3. **Security SAST & SCA Scanners (`SonarQube`, `Semgrep`, `Snyk`, `OWASP Dependency-Check`):** Detect SQLi/XSS taint paths and vulnerable third-party CVEs.
4. **AI Review Bots & Model Linters (`GitHub Copilot`, `CodeRabbit`, `Spectral`):** Audit SRS/OpenAPI specs and triage PR diffs—filtering out 80% of mechanical noise in **Stage 1** so human experts in **Stage 2** can focus 100% on domain business logic and system architecture!

💡 難字與專業術語解說：
- Abstract Syntax Tree (AST) static analyzer: 抽象語法樹靜態分析器（將原始碼解析為語法樹結構，透過規則匹配自動偵測壞味道與潛在缺陷的工具，如 PMD）
- SAST vs. SCA: 靜態應用程式安全測試 vs. 軟體組成分析（掃描自寫原始碼之安全弱點 vs. 掃描第三方開源套件是否含有已知 CVE 漏洞）
-->
---
<!-- _class: lead -->
<!-- header: '7.3 Black-Box Testing (BVA & EP)' -->

# **7.3 Black-Box Testing: Boundary Value Analysis & Equivalence Partitioning**

> "Without peeking at internal code structure, validate external system behavior strictly against specification contracts—hunting boundary defects with scientific precision across infinite input spaces."

<!--
We now enter Section 7.3: Black-Box Testing — Boundary Value Analysis (BVA) and Equivalence Partitioning (EP), integrating SQA Sections 5.1, 5.3, and 5.4.

💡 難字與專業術語解說：
- specification-based testing: 規格導向測試（完全依據外部需求規格書與介面契約設計測試案例的黑箱測試方法）
-->
---
## Black-Box Testing Concept Architecture & Why Exhaustive Testing Fails

<div class="split73">
<div class="left">

* **Three Core Elements of Black-Box Testing:**
  1. **Test Inputs:** Valid inputs, extreme boundary values, and malformed invalid inputs.
  2. **System Under Test (SUT):** Treated as an opaque black box; internal algorithms and data structures remain completely hidden.
  3. **Output Verification:** Compares actual outputs against expected specification Oracles (<strong>"What"</strong> the system does, decoupled from <strong>"How"</strong> it is coded—zero test breakage during internal refactoring!).
* **Why Exhaustive Testing is Mathematically Impossible:**
  - Even a simple 32-bit integer addition `int add(int a, int b)` has 2<sup>32</sup> × 2<sup>32</sup> = 2<sup>64</sup> ≈ 1.84 × 10<sup>19</sup> input pairs.
  - At <strong>1 billion tests/sec (1 GHz)</strong>, exhaustive testing would take **584 years**!
  - **Mission of Black-Box Engineering:** Select the **smallest representative subset** that captures the **maximum probability of defects**.

</div>
<div class="right">

<img src="../../img/ch07/black_box_testing_simple.svg" alt="Black-Box Testing Concept Architecture" />

</div>
</div>

<!--
A trivial two-integer function `int add(int a, int b)` has 2^64 possible input combinations, taking 584 years at 1 GHz to exhaustively test. Black-box methodologies select the smallest representative subset that maximizes defect discovery.

💡 難字與專業術語解說：
- decoupling from implementation: 與實作解耦（黑箱測試僅針對公開 API 契約斷言，因此內部重構演算法時測試程式碼無須修改）
-->
---
## Boundary Value Analysis (BVA): Core Philosophy & Single Fault Assumption

<div class="card-deck">

> "Bugs lurk in corners!" Empirical studies confirm that over 60% of functional defects occur right on the boundary edges of input domains.

<div class="two-columns">
<div class="card" data-marpit-fragment>

### Why Errors Cluster at Boundaries
- **Relational Operator Off-by-One Traps:**
  - Developers routinely confuse `<` with `<=`, or `>` with `>=`, or miscalculate loop bounds by `± 1`.
- **Code Comparison:**

| Code Written | Defect Nature | Test at `input = 10` |
| :--- | :--- | :--- |
| `if (input <= 10)` | Correct inclusive bound | Passes |
| `if (input < 10)` | Off-by-one bug (`10` excluded!) | **Fails & Exposes Bug!** |

</div>
<div class="card" data-marpit-fragment>

### The Single Fault Assumption
- **Core Premise:**
  - Failures are rarely caused by simultaneous defects of two or more variables; testing **one variable at its extreme boundaries** while holding all other variables at their <strong>nominal center (`norm`)</strong> catches most bugs.
- **5 Standard Sampling Points for `[min, max]`:**
  - **`min`** (minimum), **`min+`** (`min + 1`), **`norm`** (nominal midpoint), **`max-`** (`max - 1`), and **`max`** (maximum).

</div>
</div>
</div>

<!--
Under the Single Fault Assumption, when testing an n-variable function, we vary one variable across its boundary points (`min, min+, max-, max`) while keeping the other n - 1 variables anchored at their nominal midpoint (`norm`).

💡 難字與專業術語解說：
- Single Fault Assumption: 單一錯誤假設（假設系統失效主要由單一變數處於極端值即可觸發，無須多個變數同時取極端值）
-->
---
## Independent Normal BVA (`4n + 1`) & The Triangle Diversity Deficit

<div class="card-deck">

> For `n` independent variables, **Independent Normal BVA** requires **`4n + 1`** test cases—but watch out for the **Diversity Deficit** when holding `norm` fixed!

<div class="two-columns">
<div class="card" data-marpit-fragment>

### The `4n + 1` Formula Derivation
- **4 Boundary Points per Variable:**
  - Hold `n - 1` variables at `norm`, and vary target variable across `min`, `min+`, `max-`, `max`.
- **Plus 1 All-Nominal Center Case:**
  - `(norm, norm, ..., norm)` shared across all `n` variables.
- **Total Test Cases = `4n + 1`** (for `n = 3` → `13` cases).
- **Triangle Problem (`a, b, c ∈ [1, 200]`, `norm = 100`):**
  - Vary `a ∈ {1, 2, 199, 200}` with `(b=100, c=100)` (`4` cases)
  - Vary `b ∈ {1, 2, 199, 200}` with `(a=100, c=100)` (`4` cases)
  - Vary `c ∈ {1, 2, 199, 200}` with `(a=100, b=100)` (`4` cases)
  - Plus `(100, 100, 100)` Equilateral baseline (`1` case) = **13 cases**.

</div>
<div class="card" data-marpit-fragment>

### The "Diversity Deficit" Trap & Remedy
- **Why Blind `4n + 1` Fails on Triangle:**
  - In every single one of those 13 test cases, **at least two sides are fixed at `100`**!
  - Consequence: The 13 cases test *Equilateral* `(100,100,100)`, *Isosceles* `(2,100,100)`, and *Non-Triangle* `(200,100,100)`—**but 0 Scalene triangles (`a ≠ b ≠ c`) are ever tested!**
- **Engineering Remedies:**
  1. Assign **distinct nominal values** per variable (`a_norm = 100, b_norm = 101, c_norm = 102`).
  2. Always pair BVA with **Output-Guided Equivalence Partitioning**!

</div>
</div>
</div>

<!--
Never apply `4n + 1` mechanically without checking output partition coverage! Holding two sides of a triangle at `norm = 100` makes every test case have at least two equal sides, completely missing Scalene triangles.

💡 難字與專業術語解說：
- diversity deficit: 多樣性缺失（因機械式固定名義值 `norm` 導致產生出的測試案例全部落在相同輸出類別、遺漏其他重要業務分支的盲區）
-->
---
## Interactive BVA Explorer: 4n+1, 6n+1, 5ⁿ, 7ⁿ Sampling Spaces

<div class="bva-interactive-stage">
<div class="bva-nav-toolbar">
  <button class="bva-mode-btn is-active" data-bva="norm">1. Normal BVA (4n + 1)</button>
  <button class="bva-mode-btn" data-bva="robust">2. Robust BVA (6n + 1)</button>
  <button class="bva-mode-btn" data-bva="worst-norm">3. Worst Normal (5ⁿ)</button>
  <button class="bva-mode-btn" data-bva="worst-robust">4. Worst Robust (7ⁿ)</button>
</div>
<div class="bva-content-grid">
<div class="bva-svg-container">
<svg viewBox="0 0 480 480" width="440" height="420" style="display: block; max-width: 100%; max-height: 100%;">
  <rect x="95" y="95" width="290" height="290" fill="#f8fafc" stroke="#3b82f6" stroke-width="2" stroke-dasharray="6,4" rx="8" />
  <rect x="40" y="40" width="400" height="400" fill="none" stroke="#e2e8f0" stroke-width="1.5" stroke-dasharray="4,4" rx="10" />
  <line x1="40" y1="240" x2="440" y2="240" stroke="#94a3b8" stroke-width="1.8" />
  <line x1="240" y1="40" x2="240" y2="440" stroke="#94a3b8" stroke-width="1.8" />
  <text x="240" y="26" text-anchor="middle" font-size="12" font-weight="800" fill="#0369a1">x₂ (Variable 2)</text>
  <text x="460" y="244" text-anchor="start" font-size="12" font-weight="800" fill="#0369a1">x₁</text>
  <text x="40" y="258" text-anchor="middle" font-size="9" font-weight="700" fill="#e11d48">min-</text>
  <text x="95" y="258" text-anchor="middle" font-size="9" font-weight="700" fill="#0284c7">min</text>
  <text x="150" y="258" text-anchor="middle" font-size="9" font-weight="700" fill="#0284c7">min+</text>
  <text x="240" y="258" text-anchor="middle" font-size="9" font-weight="800" fill="#0f172a">norm</text>
  <text x="330" y="258" text-anchor="middle" font-size="9" font-weight="700" fill="#0284c7">max-</text>
  <text x="385" y="258" text-anchor="middle" font-size="9" font-weight="700" fill="#0284c7">max</text>
  <text x="440" y="258" text-anchor="middle" font-size="9" font-weight="700" fill="#e11d48">max+</text>
  <text x="232" y="444" text-anchor="end" font-size="9" font-weight="700" fill="#e11d48">min-</text>
  <text x="232" y="389" text-anchor="end" font-size="9" font-weight="700" fill="#0284c7">min</text>
  <text x="232" y="334" text-anchor="end" font-size="9" font-weight="700" fill="#0284c7">min+</text>
  <text x="232" y="154" text-anchor="end" font-size="9" font-weight="700" fill="#0284c7">max-</text>
  <text x="232" y="99" text-anchor="end" font-size="9" font-weight="700" fill="#0284c7">max</text>
  <text x="232" y="44" text-anchor="end" font-size="9" font-weight="700" fill="#e11d48">max+</text>
  <circle class="bva-pt is-worst-robust is-dimmed" data-cat="worst-robust" cx="40" cy="40" r="6.5" />
  <circle class="bva-pt is-worst-robust is-dimmed" data-cat="worst-robust" cx="40" cy="95" r="6.5" />
  <circle class="bva-pt is-worst-robust is-dimmed" data-cat="worst-robust" cx="40" cy="150" r="6.5" />
  <circle class="bva-pt is-robust-bva is-dimmed" data-cat="robust-bva" cx="40" cy="240" r="6.5" />
  <circle class="bva-pt is-worst-robust is-dimmed" data-cat="worst-robust" cx="40" cy="330" r="6.5" />
  <circle class="bva-pt is-worst-robust is-dimmed" data-cat="worst-robust" cx="40" cy="385" r="6.5" />
  <circle class="bva-pt is-worst-robust is-dimmed" data-cat="worst-robust" cx="40" cy="440" r="6.5" />
  <circle class="bva-pt is-worst-robust is-dimmed" data-cat="worst-robust" cx="95" cy="40" r="6.5" />
  <circle class="bva-pt is-worst-norm is-dimmed" data-cat="worst-norm" cx="95" cy="95" r="6.5" />
  <circle class="bva-pt is-worst-norm is-dimmed" data-cat="worst-norm" cx="95" cy="150" r="6.5" />
  <circle class="bva-pt is-norm-bva is-active" data-cat="norm-bva" cx="95" cy="240" r="6.5" />
  <circle class="bva-pt is-worst-norm is-dimmed" data-cat="worst-norm" cx="95" cy="330" r="6.5" />
  <circle class="bva-pt is-worst-norm is-dimmed" data-cat="worst-norm" cx="95" cy="385" r="6.5" />
  <circle class="bva-pt is-worst-robust is-dimmed" data-cat="worst-robust" cx="95" cy="440" r="6.5" />
  <circle class="bva-pt is-worst-robust is-dimmed" data-cat="worst-robust" cx="150" cy="40" r="6.5" />
  <circle class="bva-pt is-worst-norm is-dimmed" data-cat="worst-norm" cx="150" cy="95" r="6.5" />
  <circle class="bva-pt is-worst-norm is-dimmed" data-cat="worst-norm" cx="150" cy="150" r="6.5" />
  <circle class="bva-pt is-norm-bva is-active" data-cat="norm-bva" cx="150" cy="240" r="6.5" />
  <circle class="bva-pt is-worst-norm is-dimmed" data-cat="worst-norm" cx="150" cy="330" r="6.5" />
  <circle class="bva-pt is-worst-norm is-dimmed" data-cat="worst-norm" cx="150" cy="385" r="6.5" />
  <circle class="bva-pt is-worst-robust is-dimmed" data-cat="worst-robust" cx="150" cy="440" r="6.5" />
  <circle class="bva-pt is-robust-bva is-dimmed" data-cat="robust-bva" cx="240" cy="40" r="6.5" />
  <circle class="bva-pt is-norm-bva is-active" data-cat="norm-bva" cx="240" cy="95" r="6.5" />
  <circle class="bva-pt is-norm-bva is-active" data-cat="norm-bva" cx="240" cy="150" r="6.5" />
  <circle class="bva-pt is-nom is-active" data-cat="nom" cx="240" cy="240" r="6.5" />
  <circle class="bva-pt is-norm-bva is-active" data-cat="norm-bva" cx="240" cy="330" r="6.5" />
  <circle class="bva-pt is-norm-bva is-active" data-cat="norm-bva" cx="240" cy="385" r="6.5" />
  <circle class="bva-pt is-robust-bva is-dimmed" data-cat="robust-bva" cx="240" cy="440" r="6.5" />
  <circle class="bva-pt is-worst-robust is-dimmed" data-cat="worst-robust" cx="330" cy="40" r="6.5" />
  <circle class="bva-pt is-worst-norm is-dimmed" data-cat="worst-norm" cx="330" cy="95" r="6.5" />
  <circle class="bva-pt is-worst-norm is-dimmed" data-cat="worst-norm" cx="330" cy="150" r="6.5" />
  <circle class="bva-pt is-norm-bva is-active" data-cat="norm-bva" cx="330" cy="240" r="6.5" />
  <circle class="bva-pt is-worst-norm is-dimmed" data-cat="worst-norm" cx="330" cy="330" r="6.5" />
  <circle class="bva-pt is-worst-norm is-dimmed" data-cat="worst-norm" cx="330" cy="385" r="6.5" />
  <circle class="bva-pt is-worst-robust is-dimmed" data-cat="worst-robust" cx="330" cy="440" r="6.5" />
  <circle class="bva-pt is-worst-robust is-dimmed" data-cat="worst-robust" cx="385" cy="40" r="6.5" />
  <circle class="bva-pt is-worst-norm is-dimmed" data-cat="worst-norm" cx="385" cy="95" r="6.5" />
  <circle class="bva-pt is-worst-norm is-dimmed" data-cat="worst-norm" cx="385" cy="150" r="6.5" />
  <circle class="bva-pt is-norm-bva is-active" data-cat="norm-bva" cx="385" cy="240" r="6.5" />
  <circle class="bva-pt is-worst-norm is-dimmed" data-cat="worst-norm" cx="385" cy="330" r="6.5" />
  <circle class="bva-pt is-worst-norm is-dimmed" data-cat="worst-norm" cx="385" cy="385" r="6.5" />
  <circle class="bva-pt is-worst-robust is-dimmed" data-cat="worst-robust" cx="385" cy="440" r="6.5" />
  <circle class="bva-pt is-worst-robust is-dimmed" data-cat="worst-robust" cx="440" cy="40" r="6.5" />
  <circle class="bva-pt is-worst-robust is-dimmed" data-cat="worst-robust" cx="440" cy="95" r="6.5" />
  <circle class="bva-pt is-worst-robust is-dimmed" data-cat="worst-robust" cx="440" cy="150" r="6.5" />
  <circle class="bva-pt is-robust-bva is-dimmed" data-cat="robust-bva" cx="440" cy="240" r="6.5" />
  <circle class="bva-pt is-worst-robust is-dimmed" data-cat="worst-robust" cx="440" cy="330" r="6.5" />
  <circle class="bva-pt is-worst-robust is-dimmed" data-cat="worst-robust" cx="440" cy="385" r="6.5" />
  <circle class="bva-pt is-worst-robust is-dimmed" data-cat="worst-robust" cx="440" cy="440" r="6.5" />
</svg>
</div>
<div class="bva-info-card" id="bva-info-box">
  <div class="bva-info-header">
    <span class="bva-badge-pill bva-badge-blue" id="bva-mode-badge">Single Fault Assumption</span>
    <h3 class="bva-title-text" id="bva-mode-title">Normal Boundary Value Analysis</h3>
  </div>
  <div class="bva-stats-row">
    <div class="bva-stat-box">
      <div class="bva-stat-label">Formula</div>
      <div class="bva-stat-val" id="bva-stat-formula">4n + 1</div>
    </div>
    <div class="bva-stat-box">
      <div class="bva-stat-label">Active Points (n = 2)</div>
      <div class="bva-stat-val" id="bva-stat-count">9 Points</div>
    </div>
  </div>
  <ul class="bva-details-list" id="bva-details-list">
    <li><strong>Minimal Baseline Sampling:</strong> Tests <code>min, min+, max-, max</code> along each axis while anchoring other variables at <code>norm</code>.</li>
    <li><strong>Defect Target:</strong> Catches over 60% of common relational off-by-one errors (<code>&lt;</code> vs. <code>&lt;=</code>) with strictly linear growth.</li>
    <li><strong>Point Density:</strong> Lowest point count (<strong>9 points</strong> for 2 variables, 13 for 3).</li>
  </ul>
</div>
</div>
</div>

<!--
The 49 points on this 2D plane represent the entire boundary sampling space for two variables. Under Normal BVA (4n+1), only the 9 cross points along the nominal axes light up (minimal baseline). When selecting Robust BVA (6n+1), the 4 out-of-bounds tips (min-, max+) turn red. Worst-case Normal (5^n) activates all 25 points within the valid blue box. Finally, Worst-case Robust (7^n) illuminates all 49 points across the entire Cartesian product.

💡 難字與專業術語解說：
- boundary sampling space: 邊界取樣空間（在多變數輸入域中，由各變數極值、名義值與越界值張成之測試點候選集合）
- single fault assumption: 單一錯誤假設（假設系統失效絕大多數僅由單一變數抵達極值所誘發，因而測試時其餘變數固定在名義中心值）
- Cartesian product explosion: 笛卡爾乘積爆炸（當捨棄單一錯誤假設時，測試案例數由線性 O(n) 暴增為指數級 O(k^n) 的組合膨脹現象）
-->
---
## BVA Panorama Matrix & Key Practical FAQs (Out-On-In & Floating-Point)

<div class="card-deck">

> Choose **`6n + 1` Independent Robust BVA** for standard modules, and apply <strong>3-Point (`Out-On-In`)</strong> sampling and **Business Resolution** for continuous numbers.

<div class="two-columns">
<div class="card" data-marpit-fragment>

### The 4 BVA Formulas Selection Matrix
| BVA Strategy | Single-Fault (Independent) | Multiple-Fault (Worst-Case) |
| :--- | :---: | :---: |
| **Normal BVA** *(Valid)* | **`4n + 1`** *(`n=3 → 13`)* | **`5`<sup>`n`</sup>** *(`n=3 → 125`)* |
| **Robust BVA** *(`min-, max+`)* | **`6n + 1`** *(`n=3 → 19`)* | **`7`<sup>`n`</sup>** *(`n=3 → 343`)* |

- **Default Choice:** **`6n + 1` Independent Robust BVA** (linear cost + exception defense).
- **Coupled Critical Variables:** Apply local **`5`<sup>`n`</sup> Worst-Case BVA** to the 2–3 coupled inputs.

</div>
<div class="card" data-marpit-fragment>

### BVA Practical FAQs
- **Q1: 2-Point (`On-Off`) vs. 3-Point (`Out-On-In`) Sampling?**
  - **3-Point (`Out-On-In`, ISO 29119):** Tests **`99 (In), 100 (On), 101 (Out)`** to catch off-by-one slips (`>` vs. `>=`) on open/closed bounds.
- **Q2: Neighbor Points for Floating-Point (`double`)?**
  - **Business Resolution:** Step by minimum domain unit (`± 0.01` for currency, `± 0.1` for scores), or `Math.nextUp(x)` for IEEE 754 math.

</div>
</div>
</div>

<!--
Memorize the 2x2 BVA formula table on the left (`4n+1`, `6n+1`, `5^n`, `7^n`), and remember the two practical FAQs on the right: use 3-point Out-On-In (`99, 100, 101`) to catch `<` vs `<=`, and use business resolution (`± 0.01`) for floating-point boundaries.

💡 難字與專業術語解說：
- 3-point boundary value analysis (Out-On-In): 三點邊界分析法（針對每一個邊界同時取邊界內、邊界上與邊界外三點，以百分百攔截開閉區間關係運算子誤用的標準做法）
-->
---
## Implementing BVA in JUnit 5: `@ParameterizedTest` & `assertAll`

<div class="card-deck">

> Dense boundary suites face two coding pitfalls: **boilerplate duplication** across 19 test methods, and **Early Abort** when the first assertion fails.

<div class="two-columns">
<div class="card" data-marpit-fragment>

### 1. Batch Boundary Injection (`@ParameterizedTest`)
- Inject all boundary points into one parameterized test method:
```java
@ParameterizedTest
@ValueSource(ints = {1, 2, 100, 199, 200}) // 5 BVA points for side a
void testTriangleValidBoundariesForA(int a) {
    assertNotEquals("NotATriangle", Triangle.classify(a, 100, 100));
}

@ParameterizedTest
@CsvSource({
    "0,   3, FREE",   // V1 min & max
    "4,  12, CHILD",  // V2 min & max
    "13, 64, ADULT",  // V3 min & max
    "65,120, SENIOR"  // V4 min & max
})
void testPoolAgeBoundaries(int minAge, int maxAge, String tier) {
    assertEquals(tier, PoolTicket.eval(minAge));
    assertEquals(tier, PoolTicket.eval(maxAge));
}
```

</div>
<div class="card" data-marpit-fragment>

### 2. Grouped Assertions (`assertAll` Prevents Early Abort)
- **Solution (`assertAll` + Lambda `() ->`):** Wraps each boundary check in a deferred lambda so **every boundary executes and reports together**:
```java
@Test
void testGradeBoundariesWithoutEarlyAbort() {
    assertAll("Grade BVA Complete Check",
        () -> assertThrows(IllegalArgumentException.class,
                           () -> Grade.eval(-1)),  // min- (Invalid)
        () -> assertEquals("F", Grade.eval(0)),    // min
        () -> assertEquals("F", Grade.eval(59)),   // tier boundary
        () -> assertEquals("D", Grade.eval(60)),   // tier boundary+
        () -> assertEquals("A", Grade.eval(100)),  // max
        () -> assertThrows(IllegalArgumentException.class,
                           () -> Grade.eval(101))  // max+ (Invalid)
    );
}
```

</div>
</div>
</div>

<!--
Pairing `@ParameterizedTest` with `assertAll` lets you run dozens of boundary checks cleanly without boilerplate or early abort masking.

💡 難字與專業術語解說：
- grouped assertions (`assertAll`): 群組聚合斷言（JUnit 5 以 Lambda 封裝多個斷言，確保所有斷言皆被執行並一次彙整所有失敗結果的機制）
-->
---
## 🧩 BVA Interactive Matrix Game: Mortgage Rate Engine (`Amount × Term`)

<div class="bvag-stage" id="bva-loan-game">
<div class="bvag-board-card">
<svg xmlns="http://www.w3.org/2000/svg" id="bvag-svg" viewBox="0 0 490 480" width="430" height="420" style="display: block; max-width: 100%; max-height: 100%;">
<rect x="95" y="95" width="290" height="290" fill="#f0f9ff" fill-opacity="0.55" stroke="#0284c7" stroke-width="2" stroke-dasharray="6,4" rx="8" />
<rect x="40" y="40" width="400" height="400" fill="none" stroke="#cbd5e1" stroke-width="1.5" stroke-dasharray="4,4" rx="10" />
<line x1="40" y1="240" x2="440" y2="240" stroke="#94a3b8" stroke-width="1.8" />
<line x1="240" y1="40" x2="240" y2="440" stroke="#94a3b8" stroke-width="1.8" />
<text x="240" y="20" text-anchor="middle" font-family="sans-serif" font-size="12.5" font-weight="800" fill="#0b3c5d">Y: Loan Term (1 to 30 Years, step = 1 yr)</text>
<text x="240" y="472" text-anchor="middle" font-family="sans-serif" font-size="12.5" font-weight="800" fill="#0b3c5d">X: Loan Amount (100k to 10,000k NT$, step = 1k)</text>
<text x="40" y="258" text-anchor="middle" font-family="monospace" font-size="9.5" font-weight="800" fill="#e11d48">99k</text>
<text x="95" y="258" text-anchor="middle" font-family="monospace" font-size="9.5" font-weight="800" fill="#0284c7">100k</text>
<text x="150" y="258" text-anchor="middle" font-family="monospace" font-size="9.5" font-weight="800" fill="#0284c7">101k</text>
<text x="256" y="256" text-anchor="middle" font-family="monospace" font-size="9.5" font-weight="800" fill="#0f172a">5000k</text>
<text x="330" y="258" text-anchor="middle" font-family="monospace" font-size="9.5" font-weight="800" fill="#0284c7">9999k</text>
<text x="385" y="258" text-anchor="middle" font-family="monospace" font-size="9.5" font-weight="800" fill="#0284c7">10000k</text>
<text x="444" y="258" text-anchor="middle" font-family="monospace" font-size="9.5" font-weight="800" fill="#e11d48">10001k</text>
<text x="231" y="444" text-anchor="end" font-family="monospace" font-size="9.5" font-weight="800" fill="#e11d48">0yr</text>
<text x="231" y="389" text-anchor="end" font-family="monospace" font-size="9.5" font-weight="800" fill="#0284c7">1yr</text>
<text x="231" y="334" text-anchor="end" font-family="monospace" font-size="9.5" font-weight="800" fill="#0284c7">2yr</text>
<text x="231" y="233" text-anchor="end" font-family="monospace" font-size="9.5" font-weight="800" fill="#0f172a">15yr</text>
<text x="231" y="154" text-anchor="end" font-family="monospace" font-size="9.5" font-weight="800" fill="#0284c7">29yr</text>
<text x="231" y="99" text-anchor="end" font-family="monospace" font-size="9.5" font-weight="800" fill="#0284c7">30yr</text>
<text x="231" y="44" text-anchor="end" font-family="monospace" font-size="9.5" font-weight="800" fill="#e11d48">31yr</text>
<g id="bvag-dots-layer"></g>
</svg>
</div>
<div class="bvag-ctrl-card">
<div class="bvag-spec-box">
<strong>[Problem Specification] Mortgage Interest Rate Calculator:</strong><br/>
<code>calcRate(amountK, termYears)</code> computes a borrower's annual mortgage rate based on two integer inputs:<br/>
• <strong>Loan Amount (<code>X</code>)</strong>: Accepted from <strong>NT$ 100k</strong> up to <strong>NT$ 10,000k</strong> (in <code>1k</code> units; nominal center = <code>5000k</code>).<br/>
• <strong>Loan Term (<code>Y</code>)</strong>: Accepted from <strong>1 year</strong> up to <strong>30 years</strong> (in <code>1 yr</code> units; nominal center = <code>15yr</code>).<br/>
• Values outside these ranges are rejected. Deduce the boundary points on the 7×7 grid!
</div>
<div class="bvag-mission-box">
<div class="bvag-round-row">
<span class="bvag-round-pill" id="bvag-round-pill">CHALLENGE 1 OF 4 (RANDOMIZED)</span>
<span class="bvag-stat-pill" id="bvag-score-pill">Solved: 0 / 4 | Selected: 0 dots</span>
</div>
<div class="bvag-target-title" id="bvag-target-title">Target Strategy: Loading...</div>
<div class="bvag-target-hint">Click individual dots on the left matrix (or use the quick-toggle helpers below) to select the exact test suite required by this strategy, then click <strong>Submit Selection</strong>!</div>
</div>
<div class="bvag-quick-bar">
<span style="font-size: 11.5px; font-weight: 800; color: #475569;">Quick Helpers:</span>
<button type="button" class="bvag-qbtn" data-qact="valid-axes">± Toggle Valid Axes Cross</button>
<button type="button" class="bvag-qbtn" data-qact="outer-tips">± Toggle 4 Out-of-Bounds Tips</button>
<button type="button" class="bvag-qbtn" data-qact="valid-box">± Toggle Inner Valid Box</button>
<button type="button" class="bvag-qbtn" data-qact="all-grid">± Toggle Entire Grid</button>
<button type="button" class="bvag-qbtn" data-qact="clear">✕ Clear All</button>
</div>
<div class="bvag-action-row">
<button type="button" class="bvag-btn" id="bvag-btn-submit">Submit Selection</button>
<button type="button" class="bvag-btn btn-next" id="bvag-btn-next">Next Challenge ➔</button>
<button type="button" class="bvag-btn btn-reset" id="bvag-btn-reshuffle">↺ Reshuffle 4</button>
</div>
<div class="bvag-feedback-box" id="bvag-feedback-msg">Click dots on the matrix (blue = selected) to match the target BVA strategy above!</div>
</div>
</div>

<!--
This interactive 4-round game tests whether students truly understand the geometric sampling differences among the 4 BVA strategies (Independent Normal BVA, Independent Robust BVA, Worst-Case Normal BVA, and Worst-Case Robust BVA) without giving away the `4n+1 / 6n+1 / 5^n / 7^n` formulas. From the Mortgage Rate specification (`Loan Amount` in `[100k, 10000k]` and `Loan Term` in `[1yr, 30yr]`), students deduce the boundary coordinates (`99k, 100k, 101k, 5000k, 9999k, 10000k, 10001k` and `0yr, 1yr, 2yr, 15yr, 29yr, 30yr, 31yr`) and click the exact dots on the 7x7 matrix for each randomly ordered strategy.
-->
---
## Equivalence Partitioning (EP): Core Definition & 4 Coverage Strategies

<div class="card-deck">

> **Core Idea of EP:** Partition the vast input domain `D` into mutually exclusive **Equivalence Classes** where all values in a class trigger the **same execution path**—so testing **one representative** verifies the entire class!

<div class="two-columns">
<div class="card" data-marpit-fragment>

### 1. Mathematical Properties & Valid vs. Invalid
- **Two Formal Partition Axioms (`D = E₁ ∪ E₂ ∪ ... ∪ Eₖ`):**
  1. **Completeness (Union):** Every possible input belongs to at least one partition (`∪ Eᵢ = D`).
  2. **Disjointness (Mutual Exclusion):** No two partitions overlap (`Eᵢ ∩ Eⱼ = ∅` for `i ≠ j`).
- **Equal Defect-Detection Hypothesis:**
  - If one representative value in `Eᵢ` exposes a functional bug, any other value in `Eᵢ` will expose the same bug.
- **Two Types of Equivalence Classes:**
  - <strong>Valid Classes (`V`):</strong> Expected normal business rules & branches.
  - <strong>Invalid Classes (`I`):</strong> Out-of-range, `null`, or malformed inputs that must be rejected defensively.

</div>
<div class="card" data-marpit-fragment>

### 2. The 2 × 2 EP Strategy Matrix
- **Dimension A — Fault Assumption (`Weak` vs. `Strong`):**
  - <strong>Weak EP (`max(|V₁|, |V₂|)`):</strong> *Single Fault Assumption* — covers each partition at least once without full combinations.
  - <strong>Strong EP (`|V₁| × |V₂|`):</strong> *Multiple Fault Assumption* — tests the full Cartesian product of partitions to catch interaction bugs.
- **Dimension B — Invalid Input Handling (`Normal` vs. `Robust`):**
  - <strong>Normal EP:</strong> Tests **Valid classes (`V`) only**.
  - <strong>Robust EP:</strong> Adds **Invalid classes (`I`)**. In **Weak Robust EP**, we enforce the **Single Invalid Rule** (test only *one* invalid input per test case while keeping all other inputs valid) to prevent **Fault Masking**!

</div>
</div>
</div>

<!--
Before exploring the interactive EP matrix on the next slide, let's establish the formal definition and the 2x2 taxonomy of Equivalence Partitioning (EP).
First, an equivalence partition divides the input domain into mutually disjoint and collectively exhaustive subsets such that the software behaves identically for every value within the same subset. Thus, selecting a single representative value from the center of a partition is sufficient to represent millions of redundant values.
Second, combining our Fault Assumption (Weak = Single Fault `max`, Strong = Multi-Fault Cartesian Product) with Invalid Input Handling (Normal = Valid only, Robust = Valid + Invalid) yields the four standard EP strategies: Weak Normal, Strong Normal, Weak Robust (Single-Invalid Rule), and Strong Robust.

💡 難字與專業術語解說：
- mutually disjoint and collectively exhaustive: 互斥且完全窮盡（各等價類別之間交集為空集合，且所有類別之聯集完整涵蓋整個輸入定義域）
- equal defect-detection hypothesis: 等效抓錯假設（同一等價分割內的任意兩個輸入值，走過相同的條件分支，具備相同的揭露缺陷能力）
-->
---
## Interactive EP Explorer: Weak vs. Strong & Normal vs. Robust Matrix

<div class="ep-interactive-stage">

<div class="ep-nav-toolbar">
  <button class="ep-mode-btn is-active" data-ep="weak-norm">1. Weak Normal EP</button>
  <button class="ep-mode-btn" data-ep="strong-norm">2. Strong Normal EP</button>
  <button class="ep-mode-btn" data-ep="weak-robust">3. Weak Robust EP (Single-Invalid)</button>
  <button class="ep-mode-btn" data-ep="strong-robust">4. Strong Robust EP</button>
</div>

<div class="ep-content-grid">

<div class="ep-matrix-card">
  <table class="ep-table">
    <thead>
      <tr>
        <th style="width: 22%;">x₁ \ x₂</th>
        <th style="width: 19%; color: #e11d48;">I₂,₁ (Empty)</th>
        <th style="width: 20%; color: #059669;">V₂,₁ (Alpha [A-M])</th>
        <th style="width: 20%; color: #059669;">V₂,₂ (Beta [N-Z])</th>
        <th style="width: 19%; color: #e11d48;">I₂,₂ (Symbols)</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <th style="color: #e11d48;">I₁,₁ (&lt; 1)</th>
        <td class="is-invalid-zone"><span class="ep-pin is-invalid-pin" data-pin-id="p_i11_i21">TC₇</span></td>
        <td class="is-invalid-zone"><span class="ep-pin is-invalid-pin is-active-pin" data-pin-id="p_i11_v21">TC₄</span></td>
        <td class="is-invalid-zone"><span class="ep-pin is-invalid-pin" data-pin-id="p_i11_v22">TC₈</span></td>
        <td class="is-invalid-zone"><span class="ep-pin is-invalid-pin" data-pin-id="p_i11_i22">TC₉</span></td>
      </tr>
      <tr>
        <th style="color: #059669;">V₁,₁ (1..10)</th>
        <td class="is-invalid-zone"><span class="ep-pin is-invalid-pin" data-pin-id="p_v11_i21">TC₆</span></td>
        <td class="is-valid-zone"><span class="ep-pin is-active-pin" data-pin-id="p_v11_v21">TC₁</span></td>
        <td class="is-valid-zone"><span class="ep-pin" data-pin-id="p_v11_v22">TC₄</span></td>
        <td class="is-invalid-zone"><span class="ep-pin is-invalid-pin" data-pin-id="p_v11_i22">TC₇</span></td>
      </tr>
      <tr>
        <th style="color: #059669;">V₁,₂ (11..20)</th>
        <td class="is-invalid-zone"><span class="ep-pin is-invalid-pin" data-pin-id="p_v12_i21">TC₁₀</span></td>
        <td class="is-valid-zone"><span class="ep-pin" data-pin-id="p_v12_v21">TC₅</span></td>
        <td class="is-valid-zone"><span class="ep-pin is-active-pin" data-pin-id="p_v12_v22">TC₂</span></td>
        <td class="is-invalid-zone"><span class="ep-pin is-invalid-pin" data-pin-id="p_v12_i22">TC₁₁</span></td>
      </tr>
      <tr>
        <th style="color: #059669;">V₁,₃ (21..30)</th>
        <td class="is-invalid-zone"><span class="ep-pin is-invalid-pin" data-pin-id="p_v13_i21">TC₁₂</span></td>
        <td class="is-valid-zone"><span class="ep-pin is-active-pin" data-pin-id="p_v13_v21">TC₃</span></td>
        <td class="is-valid-zone"><span class="ep-pin" data-pin-id="p_v13_v22">TC₆</span></td>
        <td class="is-invalid-zone"><span class="ep-pin is-invalid-pin" data-pin-id="p_v13_i22">TC₁₃</span></td>
      </tr>
      <tr>
        <th style="color: #e11d48;">I₁,₂ (&gt; 30)</th>
        <td class="is-invalid-zone"><span class="ep-pin is-invalid-pin" data-pin-id="p_i12_i21">TC₁₄</span></td>
        <td class="is-invalid-zone"><span class="ep-pin is-invalid-pin" data-pin-id="p_i12_v21">TC₅</span></td>
        <td class="is-invalid-zone"><span class="ep-pin is-invalid-pin" data-pin-id="p_i12_v22">TC₁₅</span></td>
        <td class="is-invalid-zone"><span class="ep-pin is-invalid-pin" data-pin-id="p_i12_i22">TC₁₆</span></td>
      </tr>
    </tbody>
  </table>
</div>

<div class="ep-info-card" id="ep-info-box">
  <div class="ep-info-header">
    <span class="ep-badge-pill ep-badge-green" id="ep-mode-badge">Valid Only • Single Fault</span>
    <h3 class="ep-title-text" id="ep-mode-title">Weak Normal Equivalence Partitioning</h3>
  </div>
  
  <div class="ep-stats-row">
    <div class="ep-stat-box">
      <div class="ep-stat-label">Formula</div>
      <div class="ep-stat-val" id="ep-stat-formula">max(|P₁|, |P₂|)</div>
    </div>
    <div class="ep-stat-box">
      <div class="ep-stat-label">Active Test Cases</div>
      <div class="ep-stat-val" id="ep-stat-count">3 Cases</div>
    </div>
  </div>
  
  <ul class="ep-details-list" id="ep-details-list">
    <li><strong>Minimal Valid Coverage:</strong> Ensures each valid equivalence class of every variable appears in at least one test case.</li>
    <li><strong>Single Fault Hypothesis:</strong> Assumes functional defects are exposed when an individual partition is exercised with valid peers.</li>
    <li><strong>Execution Cost:</strong> Most economical baseline (<strong>max(3, 2) = 3 cases</strong>).</li>
  </ul>
</div>

</div>
</div>

<!--
Equivalence Partitioning spans 4 coverage dimensions. Under Weak Normal EP, only 3 green test cases are needed to cover every valid row and column. Strong Normal expands to all 6 combinations in the green valid zone. Weak Robust introduces the vital Single-Invalid Rule: 4 red test cases test each invalid partition in strict isolation against valid peers (7 cases total), preventing early exceptions from masking secondary defects. Strong Robust tests all 20 cells via brute-force Cartesian multiplication.

💡 難字與專業術語解說：
- Equivalence Partitioning (EP): 等價分割法（將輸入或輸出域切割為若干互斥子集合，使集合內任一輸入值對揭露缺陷具有同等效力的黑箱測試技術）
- single invalid rule: 單一非法值規則（在強固等價分割中，每次測試僅允許單一變數取非法值，其餘變數一律取合法值，防止例外中斷造成缺陷遮蔽）
- fault masking: 缺陷遮蔽（當一個輸入錯誤引發提前崩潰或例外返回時，下游其他變數潛藏的錯誤無法被執行或驗證的現象）
-->
---
## EP Case Study 1 (1/3): Binary Search Trace & Partition Dimensions

<div class="bs-interactive-stage">

<div class="bs-trace-card">
  <div class="bs-top-bar">
    <div style="display: flex; align-items: center;">
      <span style="font-size: 13px; font-weight: 800; color: #0b3c5d;">Target Key (k):</span>
      <input type="number" id="bs-input-k" value="35" class="bs-k-input" style="margin: 0 6px;" />
      <span style="font-size: 11px; font-weight: 700; color: #64748b; margin-right: 4px;">Presets:</span>
      <span class="bs-quick-pill" data-k="3">3 (Head)</span>
      <span class="bs-quick-pill" data-k="23">23 (Mid)</span>
      <span class="bs-quick-pill" data-k="35">35</span>
      <span class="bs-quick-pill" data-k="43">43 (Tail)</span>
      <span class="bs-quick-pill" data-k="8">8 (Miss)</span>
    </div>
    <div>
      <button class="bs-action-btn" id="bs-btn-step">▶ Next Step</button>
      <button class="bs-action-btn" id="bs-btn-reset" style="background: #64748b; margin-left: 6px;">↺ Reset</button>
    </div>
  </div>

  <div class="bs-status-banner">
    <span id="bs-status-text">Step 0: Initial search range [0..10], mid = floor((0+10)/2) = 5 (arr[5] = 23)</span>
    <span id="bs-status-tag" style="background: #e0f2fe; color: #0369a1; padding: 1px 8px; border-radius: 4px; font-size: 10.5px; font-weight: 800;">Ready</span>
  </div>

  <div class="bs-array-container" id="bs-array-container">
    <div class="bs-array-cell" data-idx="0"><span class="bs-cell-idx">0</span><span class="bs-cell-val">3</span><span class="bs-pointer-pill bs-ptr-low">low</span></div>
    <div class="bs-array-cell" data-idx="1"><span class="bs-cell-idx">1</span><span class="bs-cell-val">7</span></div>
    <div class="bs-array-cell" data-idx="2"><span class="bs-cell-idx">2</span><span class="bs-cell-val">11</span></div>
    <div class="bs-array-cell" data-idx="3"><span class="bs-cell-idx">3</span><span class="bs-cell-val">15</span></div>
    <div class="bs-array-cell" data-idx="4"><span class="bs-cell-idx">4</span><span class="bs-cell-val">19</span></div>
    <div class="bs-array-cell is-mid" data-idx="5"><span class="bs-cell-idx">5</span><span class="bs-cell-val">23</span><span class="bs-pointer-pill bs-ptr-mid">mid</span></div>
    <div class="bs-array-cell" data-idx="6"><span class="bs-cell-idx">6</span><span class="bs-cell-val">27</span></div>
    <div class="bs-array-cell" data-idx="7"><span class="bs-cell-idx">7</span><span class="bs-cell-val">31</span></div>
    <div class="bs-array-cell" data-idx="8"><span class="bs-cell-idx">8</span><span class="bs-cell-val">35</span></div>
    <div class="bs-array-cell" data-idx="9"><span class="bs-cell-idx">9</span><span class="bs-cell-val">39</span></div>
    <div class="bs-array-cell" data-idx="10"><span class="bs-cell-idx">10</span><span class="bs-cell-val">43</span><span class="bs-pointer-pill bs-ptr-high">high</span></div>
  </div>
</div>

<div class="two-columns" style="margin-top: 4px;">
<div class="card" style="padding: 12px 16px;">

### 4 Structural Partition Dimensions
- **1. Array Length (A):**
  - <code>a⁰</code>: Empty array (<code>[]</code>, length 0)
  - <code>a¹</code>: Single-element array (<code>[7]</code>)
  - <code>a*</code>: Multi-element sorted array (<code>[3, 7, 11, ...]</code>)
- **2. Search Outcome (F) & 3. Hit Position (C):**
  - <code>fᵗ</code> (Found): hits head (<code>c¹</code>), middle (<code>cᵐ</code>), or tail (<code>cᵗ</code>)
  - <code>fᶠ</code> (Not Found): key absent from array
- **4. Input Validity (K):** <code>k</code> (valid int) vs. <code>k!</code> (invalid type/null)

</div>
<div class="card" style="padding: 12px 16px;">

### Weak Coverage Strategy (8 Test Cases)
- **Why Weak Coverage?**
  - Exercises every partition of all 4 dimensions in at least one test case without Cartesian combinatorial explosion.
- **Representative Case Distribution:**
  - <strong>R₁..R₂:</strong> Single-element array (<code>a¹</code>) hit (<code>c¹</code>) & miss (<code>fᶠ</code>).
  - <strong>R₃..R₅:</strong> Multi-element array (<code>a*</code>) head (<code>c¹</code>), middle (<code>cᵐ</code>), & tail (<code>cᵗ</code>) hits.
  - <strong>R₆..R₇:</strong> Multi-element gap miss (<code>fᶠ</code>) & empty array defense (<code>a⁰</code>).
  - <strong>R₈:</strong> Invalid input defensive type/null rejection (<code>k!</code>).

</div>
</div>

</div>

<!--
Step through the interactive binary search trace at the top by clicking Next Step or typing any target k. On the bottom left, the 4 structural partition dimensions (Array cardinality A, Outcome F, Position C, and Validity K) capture the complete input-output domain. On the bottom right, the Weak Coverage strategy plans 8 representative cases R1..R8 touching every single partition.

💡 難字與專業術語解說：
- interval halving: 區間折半（二分搜尋每次比對中間元素後，依大小關係排除一半候選區間的核心機制，使時間複雜度降至 O(log N)）
- array cardinality: 陣列基數／元素個數（依空集合 0、單元素 1 與多元素 * 劃分的等價類）
-->

---
## EP Case Study 1 (2/3): Binary Search Weak Coverage Specification Table

<div class="table-compact">

| Case | Partition Combination (`A, F, C, K`) | Test Inputs (`k, A`) | Expected Output | Weak Coverage Verification Target |
| :---: | :--- | :--- | :--- | :--- |
| **R<sub>1</sub>** | `a`<sup>`1`</sup> `× f`<sup>`t`</sup> `× c`<sup>`1`</sup> `× k` | `k=7, A=[7]` | `index = 0` | Single-element hit (covers `a`<sup>`1`</sup>`, f`<sup>`t`</sup>`, c`<sup>`1`</sup>) |
| **R<sub>2</sub>** | `a`<sup>`1`</sup> `× f`<sup>`f`</sup> `× k` | `k=7, A=[8]` | `index = -1` | Single-element miss (covers `a`<sup>`1`</sup>`, f`<sup>`f`</sup>) |
| **R<sub>3</sub>** | `a`<sup>`*`</sup> `× f`<sup>`t`</sup> `× c`<sup>`1`</sup> `× k` | `k=7, A=[7, 9, 11]` | `index = 0` | Multi-element head hit (`a`<sup>`*`</sup>`, c`<sup>`1`</sup>) |
| **R<sub>4</sub>** | `a`<sup>`*`</sup> `× f`<sup>`t`</sup> `× c`<sup>`m`</sup> `× k` | `k=9, A=[7, 9, 11]` | `index = 1` | Multi-element middle hit (`a`<sup>`*`</sup>`, c`<sup>`m`</sup>) |
| **R<sub>5</sub>** | `a`<sup>`*`</sup> `× f`<sup>`t`</sup> `× c`<sup>`t`</sup> `× k` | `k=11, A=[7, 9, 11]` | `index = 2` | Multi-element tail hit (`a`<sup>`*`</sup>`, c`<sup>`t`</sup>) |
| **R<sub>6</sub>** | `a`<sup>`*`</sup> `× f`<sup>`f`</sup> `× k` | `k=8, A=[7, 9, 11]` | `index = -1` | Multi-element gap miss (`a`<sup>`*`</sup>`, f`<sup>`f`</sup>) |
| **R<sub>7</sub>** | `a`<sup>`0`</sup> `× f`<sup>`f`</sup> `× k` | `k=7, A=[]` | `index = -1` | Empty array boundary defense (`a`<sup>`0`</sup>`, f`<sup>`f`</sup>) |
| **R<sub>8</sub>** | `a`<sup>`*`</sup> `× k!` | `k="abc", A=[7, 9]` | Throws `TypeException` | Invalid input defensive rejection (`k!`) |

</div>

<div class="card" data-marpit-fragment style="margin-top: 6px; padding: 8px 14px; border-left: 4px solid #d97706; background: #fffbeb;">

<h3 style="font-size: 14.5px; margin: 0 0 4px 0; color: #b45309;">💡 Critical Reflection &amp; Design Questions</h3>

1. **Question 1 (Strong Coverage &amp; Invalid Isolation):** Why do we choose **Weak Coverage** over Strong Coverage? Does invalid input <code>k!</code> need to cross the **full Cartesian product** (<code>A × F × C</code>)?
2. **Question 2 (Array Parity &amp; Halving Asymmetry):** Binary search repeatedly halves via integer division <code>mid = (low + high) / 2</code>. Does our 3-way array classification of <code>A</code> (<code>a⁰, a¹, a*</code>) have an off-by-one blind spot?

</div>

<!--
Review the 8 representative test cases R1 to R8 in the specification table above. With just 8 cases, Weak EP systematically tests every valid and invalid partition. Now reflect on the two design questions highlighted in the amber box below before looking at the answers on the next slide.

💡 難字與專業術語解說：
- specification table: 規格測試對照表（將等價類組合、具體輸入值、預期輸出與驗證目標整合成結構化矩陣的測試工件）
- reflection questions: 反思提問（在提出標準答案前引導思考邊界分割與組合爆炸本質的教學提問法）
-->

---
## EP Case Study 1 (3/3): Answers to Design Questions

<div class="card-deck">

> Effective test partitioning must reflect **runtime control-flow semantics**: respect integer truncation and isolate defensive exceptions.

<div class="two-columns">
<div class="card" data-marpit-fragment style="padding: 14px 18px;">

### Answer 1: Infeasible Partitions & Single Invalid Rule
- **Why NOT Strong Coverage?**
  - **Infeasible Combinations:** Cartesian multiplication produces mathematically impossible tests!
    - E.g., <code>a⁰ × fᵗ × cᵐ</code> = "Key found at middle of empty array" (impossible!).
- **Does <code>k!</code> Cross the Full Product (<code>A × F × C</code>)?**
  - **NO! That violates the Single Invalid Rule!**
  - When <code>k!</code> is supplied (e.g. <code>null</code> or type error), the method's **entry guard clause throws an exception immediately**:
    <code>if (key == null) throw new IllegalArgumentException();</code>
  - **Fault Masking Hazard:** Downstream search logic is **never reached**. Crossing <code>k!</code> with all positions causes huge redundancy and masks actual algorithm defects!

</div>
<div class="card" data-marpit-fragment style="padding: 14px 18px;">

### Answer 2: Even vs. Odd Parity Partitioning (aᵒᵈᵈ vs. aᵉᵛᵉⁿ)
- **Integer Division Truncation (<code>Math.floor</code>):**
  - Integer formula: <code>mid = (low + high) / 2</code>.
  - **Odd Length (e.g. N = 7):** Slices **symmetrically** (<code>mid = 3</code> leaves <strong>3 left</strong> and <strong>3 right</strong> elements).
  - **Even Length (e.g. N = 8):** Slices **asymmetrically** (<code>mid = 3</code> leaves <strong>3 left</strong> but <strong>4 right</strong> elements!).
- **Hidden Boundary Off-by-One Bugs:**
  - Flawed midpoint logic (e.g., <code>high = mid</code> vs. <code>high = mid - 1</code>) may pass on odd arrays, yet trigger infinite loops or out-of-bounds on even arrays!
- **Refined Array Partition <code>A</code>:**
  - <code>a⁰</code> (empty), <code>a¹</code> (single), <code>aᵒᵈᵈ</code> (odd-length), <code>aᵉᵛᵉⁿ</code> (even-length).

</div>
</div>
</div>

<!--
These answers reveal two foundational software engineering principles. First, Strong Coverage on interdependent variables creates impossible combinations, while invalid inputs like k! must be tested in strict isolation under the Single Invalid Rule because early exception guards mask all subsequent code. Second, integer division discards remainders, making even-length arrays slice asymmetrically (3 vs 4 elements). Dividing multi-element arrays into odd and even parity classes guarantees catching off-by-one boundary bugs.

💡 難字與專業術語解說：
- integer division truncation: 整數除法向零捨入／截斷（二分搜尋計算中間索引時因捨去小數點導致偶數長度陣列被非對稱切割的現象）
- parity partitioning: 奇偶同位分割（將容器長度進一步依奇數與偶數切割為獨立等價類，以攔截非對稱折半邊界錯誤）
- entry guard clause: 前置防禦衛句（函式開頭針對非法參數立即拋出例外並返回的程式碼，會遮蔽後續程式邏輯）
-->

---
## EP Case Study 2 (1/3): `NextDate(Y, M, D)` Partition Discovery

> **Golden Rule of EP:** Same partition ↔ identical state transitions & downstream logic!

<div class="two-columns">
<div class="left">

- **Year (`Y`):** Input range `1812..2030`
  * **`Y₁` (Leap Year):** Divisible by 4 (not 100 unless 400; Feb has 29 days)
  * **`Y₂` (Common Year):** All other valid years (Feb has 28 days)
- **Month (`M`):** Input range `1..12`
  * **`M₁` (30-day months):** `{4, 6, 9, 11}` (Apr, Jun, Sep, Nov)
  * **`M₂` (31-day months):** `{1, 3, 5, 7, 8, 10}` (Jan, Mar, May, Jul, Aug, Oct)
  * **`M₃` (February):** `{2}` (Subject to leap-year rules)
  * **`M₄` (December):** `{12}` (★ *Dec 31 rolls Year; not equivalent to July!*)

</div>
<div class="right">

- **Day (`D`):** Input range `1..31`
  * **`D₁` (1..27):** Mid-month increment (`Day + 1`, Month/Year unchanged)
  * **`D₂` (28):** Feb common bound (rolls to Mar 1 in common year)
  * **`D₃` (29):** Feb leap bound (rolls to Mar 1 in leap year)
  * **`D₄` (30):** 30-day month rollover (rolls to Day 1, Month + 1)
  * **`D₅` (31):** 31-day month rollover (rolls to Day 1, Month + 1; Year if Dec)

</div>
</div>

<!--
Guide students through the interactive partition discovery of NextDate(Y, M, D). Listing Year, Month, and Day first allows you to prompt the class on how each domain should be divided. As you advance through the sub-bullets, reveal each partition class: leap vs. common year, month groupings, and the critical discovery of December (M4) triggered by the 12/31 year-rollover edge case!

💡 難字與專業術語解說：
- state transition divergence: 狀態轉移分歧（相同等價類之輸入在特定邊界觸發截然不同的變數更新，如年份進位與月份歸一，證明原劃分未達等價）
- domain-driven partitioning: 領域驅動等價分割（依據領域業務規則與日曆曆法物理約束進行的精密黑箱等價類劃分）
-->

---
## EP Case Study 2 (2/3): `NextDate()` Weak Coverage Matrix Table

<div class="table-compact">

| Case | Input | M₁ | M₂ | M₃ | M₄ | D₁ | D₂ | D₃ | D₄ | D₅ | Y₁ | Y₂ | Expected Output |Weak Coverage Verification Target (`max(4,5,2) = 5` Cases) |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- | :--- |
| **TC₁** | `2023/05/15` | | ● | | | ● | | | | | | ● | `2023/05/16` | **Weak Base (1/5):** Mid-month increment (`Day + 1`; covers `M₂, D₁, Y₂`) |
| **TC₂** | `2024/02/28` | | | ● | | | ● | | | | ● | | `2024/02/29` | **Weak Base (2/5):** Leap Feb 28 increment (`Day + 1`; covers `M₃, D₂, Y₁`) |
| **TC₃** | `2024/02/29` | | | ● | | | | ● | | | ● | | `2024/03/01` | **Weak Base (3/5):** Leap Feb 29 month rollover (`Month + 1`; covers `D₃`) |
| **TC₄** | `2023/04/30` | ● | | | | | | | ● | | | ● | `2023/05/01` | **Weak Base (4/5):** 30-day month rollover (`Month + 1`; covers `M₁, D₄`) |
| **TC₅** | `2023/12/31` | | | | ● | | | | | ● | | ● | `2024/01/01` | **Weak Base (5/5):** ★ <strong>Dec 31 Year Rollover (`Year+1, Month=1`; covers `M₄, D₅`)</strong> |

</div>

<div class="card" style="margin-top: 6px; padding: 6px 14px; border-left: 4px solid #059669; background: #f0fdf4;">
<h3 style="font-size: 14px; margin: 0 0 3px 0; color: #166534;">🎯 100% Weak Coverage Achieved in Just 5 Base Cases (TC₁..TC₅)</h3>
<ul style="margin: 0; padding-left: 18px; font-size: 13.2px; line-height: 1.35;">
<li><strong>Vertical Column Inspection:</strong> Every single column across <code>M₁..M₄</code>, <code>D₁..D₅</code>, and <code>Y₁..Y₂</code> contains at least one dot (●) in <code>TC₁..TC₅</code> (<code>max(|M|, |D|, |Y|) = 5</code>)!</li>
</ul>
</div>

<div class="card" data-marpit-fragment style="margin-top: 6px; padding: 7px 14px; border-left: 4px solid #d97706; background: #fffbeb;">
<h3 style="font-size: 14px; margin: 0 0 3px 0; color: #b45309;">💡 Critical Reflection &amp; Design Questions: Is 100% Weak Coverage Enough?</h3>
<ol style="margin: 0; padding-left: 18px; font-size: 13.2px; line-height: 1.36;">
<li><strong>Question 1 (February 28 Coupling Blind Spot):</strong> <code>TC₂</code> only tests <code>02/28</code> in a <strong>Leap Year (<code>Y₁</code>)</strong> (<code>→ 02/29</code>). What if we never test <code>02/28</code> in a <strong>Common Year (<code>Y₂</code>)</strong>, or an invalid <code>2023/02/29</code>?</li>
<li><strong>Question 2 (December &amp; 31-Day Coupling Blind Spots):</strong> <code>D₅ (31)</code> is only tested with <code>M₄ (Dec)</code> in <code>TC₅</code>, and <code>M₄ (Dec)</code> is never tested with a normal day <code>D₁</code>. What bugs could hide here, and why not use full <strong>Strong Coverage (<code>4×5×2 = 40</code> cases)</strong>?</li>
</ol>
</div>

<!--
This matrix shows how 5 base test cases (TC1..TC5) satisfy 100% Weak Coverage—every column M1..M4, D1..D5, and Y1..Y2 has at least one dot. Next, click to reveal the amber reflection card and ask students: is 5 cases really enough for NextDate? Notice that Feb 28 (D2) was only tested in a Leap Year (2024/02/28 -> 02/29), never in a Common Year (2023/02/28 -> 03/01)! Let's see the solution on the next slide.

💡 難字與專業術語解說：
- coverage matrix table: 涵蓋矩陣表（以橫列表示測試案例、以直行標示所有等價類別，透過打點視覺化確認各直行皆被測試涵蓋的標準驗證工具）
- parameter coupling blind spot: 參數耦合盲區（單一分割雖已被弱涵蓋測過，但因未與特定相依參數組合而漏測關鍵業務分支的現象）
-->
---
## EP Case Study 2 (3/3): Answers — Coupled Supplements & Pruning

<div class="card-deck">

> **Weak Coverage (`5` cases)** misses coupled branches, while **Strong Coverage (`40` cases)** generates impossible dates—use **Risk-Driven Coupled Supplements (`+3` cases)**!

<div class="two-columns">
<div class="card" data-marpit-fragment style="padding: 8px 14px; font-size: 13.8px; line-height: 1.32;">

### Answer 1: The `02/28` & `12/31` Coupling Blind Spots
- **1. Why `02/28` (`D₂`) MUST Be Tested in Both `Y₁` & `Y₂`:**
  - `TC₂ (2024/02/28, Y₁)` only verifies **`Day + 1` (`→ 02/29`)**.
  - Without **`2023/02/28` (`M₃ × D₂ × Y₂ → 03/01`)**, a bug outputting `02/29` in common years goes **100% undetected**!
- **2. Why `D₅ (31)` & `M₄ (Dec)` Need Decoupled Peers:**
  - `TC₅ (2023/12/31)` pairs `D₅` only with `M₄`. If code has `if (day == 31) year++` or `if (month == 12) year++`, `TC₁..TC₅` **all pass**!

</div>
<div class="card" data-marpit-fragment style="padding: 8px 14px; font-size: 13.8px; line-height: 1.32;">

### Answer 2: Why Not Full Strong EP (`40` Cases)?
- **Infeasible Date Explosion (`4 × 5 × 2 = 40` Cases):**
  - Full Cartesian product generates **impossible dates**:
    - `M₃ (Feb) × D₄/D₅ (30/31)` → `Feb 30`, `Feb 31` (Impossible!)
    - `M₁ (30-day) × D₅ (31)` → `Apr 31 / Jun 31` (Impossible!)
    - `M₃ (Feb) × D₃ (29) × Y₂ (Common)` → `2023/02/29` (Invalid!)
- **Optimal Strategy (`5 Base + 3 Coupled = 8 Cases`):**
  - Keep `TC₁..TC₅` base + add **3 targeted cases (`TC₆..TC₈`)** below!

</div>
</div>
</div>

<div class="table-compact" data-marpit-fragment style="margin-top: 4px; font-size: 0.92em;">

| Added Case | Input | M₁ | M₂ | M₃ | M₄ | D₁ | D₂ | D₃ | D₄ | D₅ | Y₁ | Y₂ | Expected Output | Coupled Bug Caught by This Supplement |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- | :--- |
| **TC₆ (+1)** | `2023/07/31` | | ● | | | | | | | ● | | ● | `2023/08/01` | **31-Day Non-Dec Rollover (`M₂×D₅`):** Catches `if (day==31) year++` bug |
| **TC₇ (+2)** | `2023/12/15` | | | | ● | ● | | | | | | ● | `2023/12/16` | **Normal Dec Increment (`M₄×D₁`):** Catches `if (month==12) year++` bug |
| **TC₈ (+3)** | `2023/02/28` | | | ● | | | ● | | | | | ● | `2023/03/01` | **Common-Year Feb 28 (`M₃×D₂×Y₂`):** Catches common-year `02/28 → 02/29` bug |

</div>

<!--
Here is the complete answer to our two NextDate reflection questions. First, because February 28th behaves completely differently in a leap year (advancing to Feb 29) versus a common year (rolling over to March 1), testing 02/28 only in a leap year leaves the common-year rollover branch completely untested! Similarly, testing Day 31 only in December or testing December only on Day 31 can miss premature year-increment bugs. Second, blindly running full Strong Coverage (40 combinations) wastes effort on impossible combinations like Feb 30, Feb 31, and April 31. Therefore, adding just 3 risk-driven coupled supplements (TC6: 2023/07/31, TC7: 2023/12/15, and TC8: 2023/02/28) achieves strong branch verification in 8 clean cases!

💡 難字與專業術語解說：
- precision supplements: 精準耦合補充案例（在弱涵蓋基線之上，針對高度耦合之邊界業務規則進行定向補充的高效測試策略）
- infeasible date pruning: 不可行日期剪枝（排除笛卡爾乘積中如 2 月 30 日、4 月 31 日等違反曆法約束之組合的過程）
-->

---
## Single Invalid Rule (Fault Masking) & Integrating EP + BVA 3-Step SOP

<div class="card-deck">

> Combine **Valid Partitions** aggressively to minimize test count, but isolate **Invalid Partitions** strictly one per test case; treat **BVA as boundary sampling inside EP**.

<div class="two-columns">
<div class="card" data-marpit-fragment>

### The Single Invalid Rule & Fault Masking
- **Why Never Combine Multiple Invalid Inputs in One Test?**
  - **Fault Masking Effect:** Defensive code checks preconditions sequentially (`if (pwdTooShort) throw ...; if (badEmail) throw ...;`).
  - If you pass **both** an invalid short password and an invalid email in one test case, the password check throws early and **masks any bug in the email validator**!
- **Golden Rule:**
  - **Valid Classes:** Pack multiple valid partitions into each test case.
  - **Invalid Classes:** Test **strictly one invalid partition at a time**, keeping all other inputs valid!

</div>
<div class="card" data-marpit-fragment>

### 3-Step Integrated EP + BVA SOP (Zero Duplication)
- **Myth Debunked:** A boundary (`0` or `100`) is the geometric edge of an Equivalence Partition—**never slice boundaries into separate partitions**!
- **3-Step Unified Sampling SOP:**
  1. **Step 1 (Partition via EP):** Identify all Valid (`V`) and Invalid (`I`) classes.
  2. **Step 2 (Mark Adjoining Boundaries):** Locate seam edges between adjacent classes (where `V1`'s `max+` equals `V2`'s `min`!).
  3. **Step 3 (Sample Boundaries + 1 Nominal per Valid Class):** Pick `{min, nom, max}` for each valid class and `1` adjacent out-of-bounds point for each outer invalid class.

</div>
</div>
</div>

<!--
Never put two invalid values in the same test vector—otherwise the first exception check short-circuits and masks bugs in later validation checks!

💡 難字與專業術語解說：
- Single Invalid Rule: 單一無效原則（設計無效等價類測試案例時，每筆測資僅能包含一個無效輸入，其餘參數皆須維持有效值，以防錯誤遮蔽）
-->
---
## EP & BVA Case Study (1/2): Swimming Pool Spec & 34-Point Trap

<div class="split64">
<div class="left">

<div class="card" style="padding: 8px 14px; border-left: 4px solid #0284c7; background: #f0f9ff; font-size: 13.8px; line-height: 1.36;">
<h3 style="font-size: 14.8px; margin: 0 0 4px 0; color: #0369a1;">1. Problem Specification: <code>calcPoolTicket(int age)</code></h3>
A municipal swimming pool prices admission by integer <code>age</code> (valid range <code>0..120</code>):<br/>
• <strong>Valid Tiers (4):</strong> <code>V₁ [0..3]</code> Free (<strong>$0</strong>) ｜ <code>V₂ [4..12]</code> Child (<strong>$100</strong>) ｜ <code>V₃ [13..64]</code> Adult (<strong>$250</strong>) ｜ <code>V₄ [65..120]</code> Senior (<strong>$120</strong>).<br/>
• <strong>Invalid Zones (2):</strong> <code>I₁ (age &lt; 0)</code> and <code>I₂ (age &gt; 120)</code> throw <code>IllegalArgumentException</code>.
</div>

<div class="card" data-marpit-fragment style="margin-top: 8px; padding: 8px 14px; border-left: 4px solid #dc2626; background: #fef2f2; font-size: 13.5px; line-height: 1.35;">
<h3 style="font-size: 14.5px; margin: 0 0 4px 0; color: #991b1b;">2. How Naive Separate EP + BVA Produces 34 Points</h3>
• <strong>Step A — Naive EP Alone (<code>6</code> pts):</strong> Pick 1 representative from each of the 6 classes: <code>{-5, 2, 8, 30, 80, 130}</code> → <strong>6 points</strong>.<br/>
• <strong>Step B — Naive 7-pt Robust BVA per Tier (<code>4 × 7 = 28</code> pts):</strong> Apply <code>{min-, min, min+, nom, max-, max, max+}</code> to each of the 4 valid tiers → <strong>28 points</strong>.<br/>
• <strong>Naive Total = <code>6 + 28 = 34</code> points!</strong>
</div>

<div class="card" data-marpit-fragment style="margin-top: 8px; padding: 8px 14px; border-left: 4px solid #d97706; background: #fffbeb; font-size: 13.2px; line-height: 1.34;">
<h3 style="font-size: 14.2px; margin: 0 0 3px 0; color: #b45309;">3. Diagnosis: 3 Sources of Duplicate Waste (20 Redundant Points!)</h3>
1. <strong>Seam Collisions (<code>-6</code> pts, Orange):</strong> <code>V₁</code>'s <code>{max=3, max+=4}</code> are identical to <code>V₂</code>'s <code>{min-=3, min=4}</code>! Same at <code>12|13</code> and <code>64|65</code>.<br/>
2. <strong>EP vs. BVA Overlap (<code>-6</code> pts, Yellow ★):</strong> EP nominals <code>{2,8,30,80}</code> &amp; outer invalids <code>{-5/-1, 130/121}</code> duplicate BVA's <code>nom</code> and outer <code>min-/max+</code>.<br/>
3. <strong>Interior <code>min+/max-</code> (<code>-8</code> pts, Gray):</strong> Under 2-Value BVA, <code>{1,2,5,11,14,63,66,119}</code> are redundant with <code>nom</code>.
</div>

</div>
<div class="right">

![Visualizing the Naive 34 Points and 3 Duplicate Traps](../../img/ch07/pool_ep_bva_naive34.svg)

</div>
</div>

<!--
Let's walk through the Swimming Pool Ticket Age case study step by step. First, read the specification: integer age 0 to 120 is divided into 4 contiguous valid price tiers (Free 0..3, Child 4..12, Adult 13..64, Senior 65..120) plus 2 outer invalid ranges (<0 and >120). Next, ask how many test cases we get if an engineer mechanically applies EP and 7-point Robust BVA separately: 6 EP classes give 6 points, and 4 valid tiers times 7 BVA points give 28 points, totaling 34 points! Looking at the diagram on the right, we immediately spot 20 redundant points across three categories: orange seam collisions (3|4, 12|13, 64|65 tested twice), yellow EP/BVA nominal overlaps, and gray interior min+/max- points. Let's see how our 3-Step Unified SOP reduces 34 down to 14 exact points on the next slide!

💡 難字與專業術語解說：
- contiguous piecewise tiers: 連續分段級距（前一個有效區間的上限與下一個有效區間的下限緊密相連、無間隙的分段規格）
- seam collision: 接縫碰撞／重疊（前一段區間的 `max` 與 `max+` 恰好等於後一段區間的 `min-` 與 `min`，導致分開套用 BVA 時重複測試兩次）
-->
---
## EP & BVA Case Study (2/2): 3-Step Deduplication SOP (`34 → 14` Points)

> Treat **BVA as boundary sampling inside EP** with **2-Value BVA at each seam**: sample **`{min, nom, max}` per valid tier (`4 × 3 = 12`) + `2` outer off-points (`-1, 121`) = `14` exact points**!

<div class="split64">
<div class="left">

<div class="table-compact" style="font-size: 0.88em;">

| Step 1: EP Class | Step 2: Seam | Step 3: Unified Sample (`14` pts) | Expected Output & Deduplication Method |
| :--- | :---: | :---: | :--- |
| <strong>I<sub>1</sub> (`age < 0`)</strong> | `-1 \| 0` | **`-1`** *(1 pt: `min-` & `I₁`)* | `IllegalArgumentException` (merges BVA `min-` & EP `I₁`) |
| <strong>V<sub>1</sub> (`0..3`)</strong> | `0, 3` | **`0`**, **`2`**, **`3`** *(3 pts: `min,nom,max`)* | `FREE ($0)` — `3` also acts as V<sub>2</sub>'s left off-point `min-`! |
| <strong>V<sub>2</sub> (`4..12`)</strong> | `4, 12` | **`4`**, **`8`**, **`12`** *(3 pts: `min,nom,max`)* | `CHILD ($100)` — **`4` is V<sub>1</sub>'s `max+`; `12` is V<sub>3</sub>'s `min-`!** |
| <strong>V<sub>3</sub> (`13..64`)</strong> | `13, 64` | **`13`**, **`30`**, **`64`** *(3 pts: `min,nom,max`)* | `ADULT ($250)` — **`13` is V<sub>2</sub>'s `max+`; `64` is V<sub>4</sub>'s `min-`!** |
| <strong>V<sub>4</sub> (`65..120`)</strong> | `65, 120` | **`65`**, **`80`**, **`120`** *(3 pts: `min,nom,max`)* | `SENIOR ($120)` — **`65` is V<sub>3</sub>'s `max+`, zero overlap!** |
| <strong>I<sub>2</sub> (`age > 120`)</strong> | `120 \| 121` | **`121`** *(1 pt: `max+` & `I₂`)* | `IllegalArgumentException` (merges BVA `max+` & EP `I₂`) |

</div>

<div class="card" style="margin-top: 6px; padding: 6px 12px; border-left: 4px solid #059669; background: #f0fdf4; font-size: 12.8px; line-height: 1.35;">
<strong>3-Step Reduction Method (<code>34 - 20 = 14</code> Exact Test Points):</strong><br/>
1. <strong>Unify Nominals &amp; Outer Bounds (<code>-6</code> pts):</strong> Each tier's <code>nom</code> (<code>2, 8, 30, 80</code>) serves as its EP representative; outer off-points (<code>-1, 121</code>) represent <code>I₁, I₂</code>.<br/>
2. <strong>Share Internal Seam Pairs (<code>-6</code> pts) + Apply 2-Value BVA (<code>-8</code> pts):</strong> Every internal seam (<code>3|4</code>, <code>12|13</code>, <code>64|65</code>) is sampled once on each side, yielding <code>4 × 3 + 2 = 14</code> points!
</div>

</div>
<div class="right">

![3-Step Unified EP + 2-Value BVA Number Line: 14 Exact Points](../../img/ch07/pool_ep_bva_unified14.svg)

</div>
</div>

<!--
By unifying EP and BVA in three steps—sampling `{min, nom, max}` per valid tier plus `-1` and `121` at the outer invalid edges—we achieve 100% EP and 100% BVA coverage in 14 test values with zero duplication.

💡 難字與專業術語解說：
- contiguous piecewise partitions: 連續分段等價區間（前一個有效區間的右越界點 `max+` 恰好等於下一個有效區間的左邊界點 `min` 的規格結構）
-->
---
## Implementing EP in JUnit 5: `assertThrows` & Data-Driven `@CsvSource`

<div class="card-deck">

> Verify **Invalid Equivalence Classes** one at a time using `assertThrows`, and drive **Valid Equivalence Classes** cleanly via `@CsvSource` / `@CsvFileSource`.

<div class="two-columns">
<div class="card" data-marpit-fragment>

### 1. Invalid Partitions → `assertThrows`
- Enforce the **Single Invalid Rule**: each row injects exactly one invalid input while keeping the other sides valid (`5, 5`):
```java
@ParameterizedTest
@CsvSource({
    "-1,  5,  5", // Invalid side a <= 0 (b, c valid)
    " 5,  0,  5", // Invalid side b <= 0 (a, c valid)
    " 1,  2,  5"  // Invalid triangle inequality a + b <= c
})
void testTriangleInvalidPartitions(int a, int b, int c) {
    IllegalArgumentException ex = assertThrows(
        IllegalArgumentException.class,
        () -> Triangle.classifyOrThrow(a, b, c)
    );
    assertTrue(ex.getMessage().contains("Invalid triangle"));
}
```

</div>
<div class="card" data-marpit-fragment>

### 2. Valid Partitions → External `@CsvSource` Table
- Decouple equivalence partition test data from test logic so business analysts and QA can expand rows easily:
```java
@ParameterizedTest(name = "NextDate({0}/{1}/{2}) => {3}")
@CsvSource({
    "2023,  5, 15, 2023/05/16", // TC1: M2 x D1 x Y2
    "2024,  2, 28, 2024/02/29", // TC2: M3 x D2 x Y1 (Leap)
    "2024,  2, 29, 2024/03/01", // TC3: M3 x D3 x Y1 (Leap rollover)
    "2023,  4, 30, 2023/05/01", // TC4: M1 x D4 x Y2 (30-day)
    "2023, 12, 31, 2024/01/01"  // TC5: M4 x D5 x Y2 (Dec rollover!)
})
void testNextDateEquivalencePartitions(
        int y, int m, int d, String expected) {
    assertEquals(expected, NextDate.compute(y, m, d));
}
```

</div>
</div>
</div>

<!--
Notice how cleanly JUnit 5 expresses Equivalence Partitioning: `@CsvSource` separates the partition table from the assertion logic, while `assertThrows` verifies each invalid partition in strict isolation.

💡 難字與專業術語解說：
- data-driven testing (`@CsvSource`): 資料驅動測試（將測試輸入向量與預期輸出表格獨立於測試程式碼之外，由框架逐列載入執行的測試架構）
-->
---
<!-- id: ase-ch07-ccq2 -->
## Concept Check Question 2: Boundary Value Analysis

<div class="ccq-columns">
<div class="ccq-text">

A software module accepts **4 independent integer inputs**, each constrained to a valid range `[1, 100]`. How many test cases are required for **Independent Normal BVA** vs. **Independent Robustness BVA**?

- **A.** 16 test cases for Normal BVA; 24 test cases for Robustness BVA.
- **B.** 17 test cases for Normal BVA; 25 test cases for Robustness BVA.
- **C.** 20 test cases for Normal BVA; 28 test cases for Robustness BVA.
- **D.** 625 test cases for Normal BVA; 2,401 test cases for Robustness BVA.

</div>
<div class="ccq-logo">
  <a href="https://nlhsueh.github.io/nickedupocket/#/student/ase-ch07-ccq2" target="_blank"><img src="../../img/ch07/ase-ch07-ccq2.png" alt="QR Code" /></a>
</div>
</div>

<!--
Let's check your mastery of the BVA formulas on Concept Check Question 2.
-->

---
## Concept Check Question 2: Answer & Explanation

- **Correct Answer: B**
- **Explanation:**
  - Under the **Single Fault Assumption** for `n = 4` input variables:
    - **Independent Normal BVA** uses the formula `4n + 1` = `4(4) + 1 = 17` test cases (4 boundary points `min, min+, max-, max` per variable while holding others at `norm`, plus 1 all-`norm` baseline case).
    - **Independent Robustness BVA** uses the formula `6n + 1` = `6(4) + 1 = 25` test cases (adding `min-` and `max+` out-of-bounds points for each of the 4 variables).
  - *Why others are incorrect:* Option A forgets the `+ 1` all-`norm` center point. Option C overcounts `norm` 4 times. Option D calculates Worst-Case Cartesian formulas (`5`<sup>`4`</sup> `= 625` and `7`<sup>`4`</sup> `= 2401`).

<!--
The correct answer is **B**: `4(4) + 1 = 17` for Normal BVA and `6(4) + 1 = 25` for Robustness BVA.
-->
---
## 🧩 7.3 Self-Practice (1/2): Advanced BVA Formulas & Geometric Traps

<div class="sp-quiz-stage" id="sp-quiz-73-1">
<div class="sp-mixed-grid">
<div class="sp-mixed-col">
<div class="sp-mc-card" data-ans="B">
<div class="sp-mc-stem">1. [MC — 25 pts] A flight-control module accepts 3 continuous inputs <code>(roll, pitch, yaw)</code>. An engineer upgrades the test suite from Independent Robust BVA (<code>6n + 1</code>) to Worst-Case Normal BVA (<code>5ⁿ</code>) to detect multi-variable corner coupling. How does the total number of test cases change, and what is traded off?</div>
<div class="sp-mc-opts">
<div class="sp-mc-opt" data-opt="A"><strong>A.</strong> Increases from 13 to 125 tests; gains out-of-bounds exception checks</div>
<div class="sp-mc-opt" data-opt="B"><strong>B.</strong> Increases from 19 to 125 tests; gains multi-variable corner coupling but loses <code>min- / max+</code> out-of-bounds checks</div>
<div class="sp-mc-opt" data-opt="C"><strong>C.</strong> Increases from 19 to 343 tests; covers both multi-variable corners and invalid bounds</div>
<div class="sp-mc-opt" data-opt="D"><strong>D.</strong> Increases from 13 to 243 tests; sacrifices the all-<code>norm</code> baseline center point</div>
</div>
</div>
<div class="sp-mc-card" data-ans="C">
<div class="sp-mc-stem">2. [MC — 25 pts] In the Triangle problem (<code>a, b, c ∈ [1, 200]</code>, <code>norm = 100</code>), why does the 13-case Independent Normal BVA suite exhibit a severe "Diversity Deficit" that misses a defective branch in <code>if (a != b &amp;&amp; b != c &amp;&amp; a != c)</code>?</div>
<div class="sp-mc-opts">
<div class="sp-mc-opt" data-opt="A"><strong>A.</strong> Because <code>norm = 100</code> violates the triangle inequality <code>a + b &gt; c</code> at <code>min = 1</code></div>
<div class="sp-mc-opt" data-opt="B"><strong>B.</strong> Because <code>4n + 1</code> only tests invalid out-of-bounds values like <code>0</code> and <code>201</code></div>
<div class="sp-mc-opt" data-opt="C"><strong>C.</strong> Because holding two variables at <code>norm = 100</code> forces at least two sides to be equal in every test, generating zero Scalene triangles</div>
<div class="sp-mc-opt" data-opt="D"><strong>D.</strong> Because <code>5³ = 125</code> Worst-Case BVA is required to generate Equilateral triangles</div>
</div>
</div>
</div>
<div class="sp-mixed-col">
<div class="sp-bank-bar">
<span class="sp-bank-label">[Word Bank] Confusable Formula Bank (9 chips for 3 slots):</span>
<span class="sp-chip" data-word="4n + 1">4n + 1</span>
<span class="sp-chip" data-word="6n + 1">6n + 1</span>
<span class="sp-chip" data-word="5ⁿ">5ⁿ</span>
<span class="sp-chip" data-word="7ⁿ">7ⁿ</span>
<span class="sp-chip" data-word="2ⁿ">2ⁿ</span>
<span class="sp-chip" data-word="n + 1">n + 1</span>
<span class="sp-chip" data-word="Single Fault Assumption">Single Fault Assumption</span>
<span class="sp-chip" data-word="Single Invalid Rule">Single Invalid Rule</span>
<span class="sp-chip" data-word="Cartesian Product">Cartesian Product</span>
</div>
<div class="sp-q-item" style="font-size: 13.4px; padding: 7px 11px;"><strong>3. [Word Bank — 30 pts]</strong> Independent Normal BVA (<span class="sp-slot is-active" data-ans="4n + 1">[ 1. Click Chip ]</span>) and Robust BVA (<span class="sp-slot" data-ans="6n + 1">[ 2. Click Chip ]</span>) rely on reliability theory's <span class="sp-slot" data-ans="Single Fault Assumption">[ 3. Click Chip ]</span>, holding all other <code>n - 1</code> variables fixed at <code>norm</code>.</div>
<div class="sp-q-item" style="font-size: 13.4px; padding: 7px 11px;"><strong>4. [No Word Bank — Type Exact Term — 20 pts]</strong> Because Independent BVA holds two sides of the Triangle at <code>100</code>, it tests Isosceles and Equilateral shapes but completely misses <span class="sp-free-input" data-ans="Scalene|Scalene triangle|Scalene triangles" data-placeholder="Type triangle type..."></span> triangles.</div>
</div>
</div>
<div class="sp-footer-bar">
<div class="sp-btn-group">
<button type="button" class="sp-btn sp-btn-submit">Submit &amp; Check Score</button>
<button type="button" class="sp-btn sp-btn-reset">↺ Play Again</button>
</div>
<div class="sp-score-msg">Hint (Part 1/2): Answer 2 MCQs + 3 Formula Chips + 1 Free-Text Term, then click Submit!</div>
</div>
</div>

<!--
Self-Practice 7.3 (Part 1/2) challenges students on BVA mathematical trade-offs (`6n + 1 = 19` vs. `5^3 = 125`), the geometric origin of the Triangle diversity deficit, confusable BVA/combinatorial formulas (`4n+1`, `6n+1`, `5^n`, `7^n`, `2^n`, `n+1`, Single Fault Assumption vs. Single Invalid Rule), and a direct free-text input blank for "Scalene".
-->
---
## 🧩 7.3 Self-Practice (2/2): Equivalence Partitioning, NextDate & JUnit 5

<div class="sp-quiz-stage" id="sp-quiz-73-2">
<div class="sp-mixed-grid">
<div class="sp-mixed-col">
<div class="sp-mc-card" data-ans="C">
<div class="sp-mc-stem">1. [MC — 25 pts] A loan engine has 3 inputs with Valid classes <code>|V₁|=4, |V₂|=3, |V₃|=2</code> and Invalid classes <code>|I₁|=2, |I₂|=2, |I₃|=1</code>. What is the minimum total number of test cases required to satisfy Weak Valid EP plus the Single Invalid Rule, versus Strong Valid EP plus the Single Invalid Rule?</div>
<div class="sp-mc-opts">
<div class="sp-mc-opt" data-opt="A"><strong>A.</strong> Weak + Invalid: 4 tests | Strong + Invalid: 24 tests</div>
<div class="sp-mc-opt" data-opt="B"><strong>B.</strong> Weak + Invalid: 5 tests | Strong + Invalid: 29 tests</div>
<div class="sp-mc-opt" data-opt="C"><strong>C.</strong> Weak + Invalid: 9 tests (<code>4 + 5</code>) | Strong + Invalid: 29 tests (<code>24 + 5</code>)</div>
<div class="sp-mc-opt" data-opt="D"><strong>D.</strong> Weak + Invalid: 9 tests | Strong + Invalid: 120 tests (<code>6 × 5 × 3</code>)</div>
</div>
</div>
<div class="sp-mc-card" data-ans="D">
<div class="sp-mc-stem">2. [MC — 25 pts] In <code>NextDate(month, day, year)</code>, if an engineer carelessly merges December into the 31-day month partition <code>{1,3,5,7,8,10,12}</code> and picks <code>July (7)</code> as the Weak EP representative for <code>Day = 31</code>, which critical logic branch goes 100% untested?</div>
<div class="sp-mc-opts">
<div class="sp-mc-opt" data-opt="A"><strong>A.</strong> The Leap-Year February 29 rollover branch (<code>month + 1, day = 1</code>)</div>
<div class="sp-mc-opt" data-opt="B"><strong>B.</strong> The 30-day month invalid date rejection branch (e.g., <code>April 31</code>)</div>
<div class="sp-mc-opt" data-opt="C"><strong>C.</strong> The mid-month normal day increment branch (<code>day = day + 1</code>)</div>
<div class="sp-mc-opt" data-opt="D"><strong>D.</strong> The New Year rollover branch (<code>year = year + 1; month = 1; day = 1</code>)</div>
</div>
</div>
</div>
<div class="sp-mixed-col">
<div class="sp-bank-bar">
<span class="sp-bank-label">[Word Bank] Confusable EP &amp; JUnit Bank (8 chips for 2 slots):</span>
<span class="sp-chip" data-word="max(|V₁|, |V₂|, ...)">max(|V₁|, |V₂|, ...)</span>
<span class="sp-chip" data-word="|V₁| × |V₂| × ...">|V₁| × |V₂| × ...</span>
<span class="sp-chip" data-word="|V₁| + |V₂| + ...">|V₁| + |V₂| + ...</span>
<span class="sp-chip" data-word="Single Invalid Rule">Single Invalid Rule</span>
<span class="sp-chip" data-word="Single Fault Assumption">Single Fault Assumption</span>
<span class="sp-chip" data-word="assertAll">assertAll</span>
<span class="sp-chip" data-word="assertThrows">assertThrows</span>
<span class="sp-chip" data-word="@CsvSource">@CsvSource</span>
</div>
<div class="sp-q-item" style="font-size: 13.4px; padding: 7px 11px;"><strong>3. [Word Bank — 25 pts]</strong> Weak Normal EP compresses valid combinations to <span class="sp-slot is-active" data-ans="max(|V₁|, |V₂|, ...)">[ 1. Click Chip ]</span> baseline test cases; in JUnit 5, wrapping multiple boundary checks inside <span class="sp-slot" data-ans="assertAll">[ 2. Click Chip ]</span> prevents the first assertion failure from hiding subsequent boundary bugs.</div>
<div class="sp-q-item" style="font-size: 13.4px; padding: 7px 11px;"><strong>4. [No Word Bank — Type Exact Term — 25 pts]</strong> When two invalid inputs (<code>age = -5</code> and <code>zip = "bad"</code>) are combined in one test case, the first exception aborts execution before the second check runs—a phenomenon called <span class="sp-free-input" data-ans="Fault Masking|Error Masking|Masking" data-placeholder="Type 2-word term..."></span>.</div>
</div>
</div>
<div class="sp-footer-bar">
<div class="sp-btn-group">
<button type="button" class="sp-btn sp-btn-submit">Submit &amp; Check Score</button>
<button type="button" class="sp-btn sp-btn-reset">↺ Play Again</button>
</div>
<div class="sp-score-msg">Hint (Part 2/2): Answer 2 MCQs + 2 Word-Bank Slots + 1 Free-Text Term, then click Submit!</div>
</div>
</div>

<!--
Self-Practice 7.3 (Part 2/2) tests quantitative Weak/Strong EP + Single Invalid Rule calculation (`max(4,3,2) + (2+2+1) = 9` vs. `4*3*2 + 5 = 29`), the NextDate December `M4` partition requirement, confusable EP/JUnit chips (`max` vs. product vs. sum; `assertAll` vs. `assertThrows`), and a direct free-text input blank for "Fault Masking".
-->
---
## 📝 7.3 Essay Case Study: Food Delivery Fee Engine (EP & BVA)

<div class="sp-essay-hero">
<div class="sp-essay-visual">
<img src="../../img/ch07/food_delivery_badge.svg" alt="FoodExpress Delivery Fee Engine" />
</div>
<div class="sp-prose-spec">
<div class="sp-prose-header"><span class="sp-prose-badge">Case Narrative</span><span>Business Requirements (Read &amp; Induce Partitions / Boundaries Yourself!)</span></div>
<p>FoodExpress computes delivery fees via <code>calcFee(subtotal, distanceKm, memberTier, isRainyPeak)</code>. Orders below <strong>NT$ 100</strong> or above <strong>NT$ 10,000</strong> are rejected with an exception. Base delivery fee starts at <strong>NT$ 60</strong>, drops to <strong>NT$ 35</strong> when food subtotal reaches at least <strong>NT$ 300</strong>, and becomes <strong>free (NT$ 0)</strong> at <strong>NT$ 800</strong> or more.</p>
<p>Delivery distance accepts whole kilometers from <strong>1 km to 15 km</strong> (outside is rejected): the first <strong>3 km</strong> add no surcharge; <strong>4 to 8 km</strong> add <strong>NT$ 10/km</strong> over 3 km; beyond <strong>8 km</strong> charges <strong>NT$ 50 + NT$ 20/km</strong> over 8 km. Rainy peak hours (<code>isRainyPeak = true</code>) add <strong>+NT$ 30</strong>. <code>VIP</code> members (vs. <code>NONE</code>) get base fee waived if subtotal &gt;= 300 plus <strong>20% off</strong> the total; final fee is clamped to <strong>NT$ 0 .. NT$ 250</strong>.</p>
</div>
</div>

<div class="sp-essay-grid-2col" id="sp-essay-food-73">
<div class="sp-essay-card">
<div class="sp-essay-q">
<strong>Essay Task 1: Induce Equivalence Partitions (EP)</strong> — Identify all 4 inputs' Valid (<code>V</code>) &amp; Invalid (<code>I</code>) partitions, and derive the minimum test count under <strong>Weak EP + Single Invalid Rule</strong>.
</div>
<div class="sp-essay-toggle">[Reveal] Click to Reveal EP Induction &amp; Test Count</div>
<div class="sp-essay-ans">
• <code>subtotal</code>: <strong>V₁</strong> [100..299] ($60), <strong>V₂</strong> [300..799] ($35), <strong>V₃</strong> [800..10000] ($0) | <strong>I₁</strong> (&lt;100), <strong>I₂</strong> (&gt;10000)<br/>
• <code>distanceKm</code>: <strong>D₁</strong> [1..3] (+$0), <strong>D₂</strong> [4..8] (+$10/km), <strong>D₃</strong> [9..15] (+$50+$20/km) | <strong>I₃</strong> (&lt;1), <strong>I₄</strong> (&gt;15)<br/>
• <code>memberTier</code>: <strong>M₁</strong> {NONE}, <strong>M₂</strong> {VIP} &nbsp;|&nbsp; <code>isRainyPeak</code>: <strong>R₁</strong> {false}, <strong>R₂</strong> {true}<br/>
• <strong>Total:</strong> <code>max(3,3,2,2) = 3</code> valid base + <code>4</code> isolated invalid (<code>I₁..I₄</code>) = <strong>7 EP test cases</strong>!
</div>
</div>
<div class="sp-essay-card card-bva">
<div class="sp-essay-q">
<strong>Essay Task 2: Derive Boundary Value Analysis (BVA) Seams</strong> — List all numerical pricing seams &amp; exact boundary test points for <code>subtotal</code> and <code>distanceKm</code> to catch off-by-one bugs.
</div>
<div class="sp-essay-toggle">[Reveal] Click to Reveal BVA Seam Test Points</div>
<div class="sp-essay-ans">
• <strong>Subtotal Seams (<code>dist=2, NONE, false</code>):</strong> Min (<code>99</code> throws | <code>100, 101</code> $60) • Tier S→M (<code>299</code> $60 | <code>300</code> $35) • Tier M→L (<code>799</code> $35 | <code>800</code> $0) • Max (<code>10000</code> $0 | <code>10001</code> throws)<br/>
• <strong>Distance Seams (<code>sub=500, NONE, false</code>):</strong> Sample <strong><code>{0 (throws), 1, 3, 4, 8, 9, 15, 16 (throws)}</code></strong> km across all 3 zone cutoffs!
</div>
</div>
</div>

<!--
In this Section 7.3 Essay Case Study, the Food Delivery Fee rules are presented as a realistic unstructured business narrative rather than pre-bucketed bullet tiers. Students must read the prose to induce the 4 input variables, their valid/invalid equivalence partitions, and exact BVA seam points before clicking to reveal the structured solutions. We will revisit this exact case study at the end of Section 7.4 to apply Pairwise and Property-Based Testing!
-->
---
## 🧩 7.3 Interactive Matrix Game: FoodExpress EP Partitions & BVA Seams

<div class="fdg-stage" id="fdg-ep-bva-game">
<div class="fdg-board-card">
<div class="fdg-board-title">Board A: 5 × 5 EP Partition Matrix (<code>Subtotal</code> Rows × <code>Distance</code> Columns)</div>
<table class="fdg-table" id="fdg-ep-table">
<thead>
<tr>
<th style="width: 20%;">Subtotal \ Dist</th>
<th style="width: 16%; color: #fda4af;">I₃: &lt; 1 km<br/>(0 km)</th>
<th style="width: 16%; color: #86efac;">D₁: 1..3 km<br/>(+$0)</th>
<th style="width: 16%; color: #86efac;">D₂: 4..8 km<br/>(+$10/km)</th>
<th style="width: 16%; color: #86efac;">D₃: 9..15 km<br/>(+$50+$20)</th>
<th style="width: 16%; color: #fda4af;">I₄: &gt; 15 km<br/>(16 km)</th>
</tr>
</thead>
<tbody id="fdg-ep-tbody"></tbody>
</table>
<div class="fdg-seam-box">
<div class="fdg-seam-title">Board B: <code>Subtotal</code> BVA Seam Number Line (Click Exact Boundary Points for Challenge BVA)</div>
<div class="fdg-chips-wrap" id="fdg-seam-chips">
<span class="fdg-seam-chip" data-val="50">$50</span>
<span class="fdg-seam-chip" data-val="99">$99</span>
<span class="fdg-seam-chip" data-val="100">$100</span>
<span class="fdg-seam-chip" data-val="101">$101</span>
<span class="fdg-seam-chip" data-val="200">$200</span>
<span class="fdg-seam-chip" data-val="299">$299</span>
<span class="fdg-seam-chip" data-val="300">$300</span>
<span class="fdg-seam-chip" data-val="301">$301</span>
<span class="fdg-seam-chip" data-val="500">$500</span>
<span class="fdg-seam-chip" data-val="799">$799</span>
<span class="fdg-seam-chip" data-val="800">$800</span>
<span class="fdg-seam-chip" data-val="801">$801</span>
<span class="fdg-seam-chip" data-val="5000">$5000</span>
<span class="fdg-seam-chip" data-val="9999">$9999</span>
<span class="fdg-seam-chip" data-val="10000">$10000</span>
<span class="fdg-seam-chip" data-val="10001">$10001</span>
</div>
</div>
</div>
<div class="fdg-ctrl-card">
<div class="bvag-spec-box">
<strong>[Rules Recap] FoodExpress <code>calcFee(subtotal, distanceKm)</code>:</strong><br/>
• <strong>Subtotal (<code>NT$</code>)</strong>: Valid <code>100..10000</code> (<code>&lt;100</code> or <code>&gt;10000</code> rejected). Tiers: <strong>V₁</strong> <code>100..299</code> ($60), <strong>V₂</strong> <code>300..799</code> ($35), <strong>V₃</strong> <code>800..10000</code> ($0 Free).<br/>
• <strong>Distance (<code>km</code>)</strong>: Valid <code>1..15</code> (<code>&lt;1</code> or <code>&gt;15</code> rejected). Zones: <strong>D₁</strong> <code>1..3</code> (+$0), <strong>D₂</strong> <code>4..8</code> (+$10/km), <strong>D₃</strong> <code>9..15</code> (+$50+$20/km).
</div>
<div class="bvag-mission-box">
<div class="bvag-round-row">
<span class="bvag-round-pill" id="fdg-round-pill">CHALLENGE 1 OF 4 (RANDOMIZED)</span>
<span class="bvag-stat-pill" id="fdg-score-pill">Solved: 0 / 4 | Selected: 0</span>
</div>
<div class="bvag-target-title" id="fdg-target-title">Target Strategy: Loading...</div>
<div class="bvag-target-hint" id="fdg-target-desc">Click cells in Board A (or seam chips in Board B) to construct your test suite, then click <strong>Submit Selection</strong>!</div>
</div>
<div class="bvag-quick-bar">
<span style="font-size: 11.5px; font-weight: 800; color: #475569;">Quick Helpers:</span>
<button type="button" class="bvag-qbtn" data-fdact="diag3">± 3 Diagonal Valid Cells</button>
<button type="button" class="bvag-qbtn" data-fdact="valid9">± All 9 Valid Cells</button>
<button type="button" class="bvag-qbtn" data-fdact="iso4">± 4 Isolated Invalid Cells</button>
<button type="button" class="bvag-qbtn" data-fdact="clear">✕ Clear All</button>
</div>
<div class="bvag-action-row">
<button type="button" class="bvag-btn" id="fdg-btn-submit">Submit Selection</button>
<button type="button" class="bvag-btn btn-next" id="fdg-btn-next">Next Challenge ➔</button>
<button type="button" class="bvag-btn btn-reset" id="fdg-btn-reshuffle">↺ Reshuffle 4</button>
</div>
<div class="bvag-feedback-box" id="fdg-feedback-msg">Select cells or boundary chips on the left to match the target challenge!</div>
</div>
</div>

<!--
This interactive 4-challenge game on Slide 61 reinforces Slide 60's FoodExpress fee specification by letting students actively select Equivalence Partitions on the 5x5 matrix (Weak Normal EP, Strong Normal EP, Weak Robust EP with the Single Invalid Rule) and select the exact 2-point On-Off boundary seam values (`99, 100, 299, 300, 799, 800, 10000, 10001`) on the Subtotal number line!
-->
---
<!-- _class: lead -->
<!-- header: '7.4 Combinatorial, State & PBT' -->

# **7.4 Combinatorial (Pairwise), State Transition & Property-Based Testing**

> "When multi-parameter combinatorial explosion renders exhaustive testing impossible, Pairwise testing captures 90% of interaction defects with mathematical elegance—while State Machines and Property-Based Testing conquer stateful and infinite domains."

<!--
We now advance to Section 7.4, integrating SQA Sections 5.5 (All-Pairs / Pairwise Testing), 5.8 (State Transition Testing), and 5.11 (Property-Based Testing & Metamorphic Testing).

💡 難字與專業術語解說：
- pairwise (all-pairs) testing: 全成對組合測試（確保系統中任意兩個輸入參數的所有取值配對皆至少在測試集中出現過一次的組合壓縮測試技術）
-->
---
## Combinatorial Explosion & NIST 2-Way Interaction Theory (Pairwise)

<div class="split64">
<div class="left">

* **The Combinatorial Explosion Problem:**
  - A configuration screen with `10` parameters, each having `3` possible values, requires **3<sup>10</sup> = 59,049** exhaustive Strong EP test cases!
* **NIST Empirical Discovery (Kuhn et al.):**
  - Across aerospace, medical, browser, and database bug repositories, **67% to 93% of all software faults** are triggered by a <strong>single parameter (1-way)</strong> or the <strong>interaction of just 2 parameters (2-way)</strong>!
  - Faults requiring 3 or more simultaneous parameter values account for `< 10%`.
* **The All-Pairs (Pairwise) Guarantee & Swimming Pool Example:**
  - **Rule:** Guarantee that **every possible value pair `(v`<sub>`i`</sub>`, v`<sub>`j`</sub>`)` of any two parameters appears together in at least one test case**.
  - **Swimming Pool Fee (`TimeSlot(3) × DayType(2) × Member(2)`):**
    - Full Cartesian product = `3 × 2 × 2 = 12` cases → **Pairwise covers all 16 pairs in just 6 test cases (50% reduction)!**

</div>
<div class="right">

<img src="../../img/ch07/all_pairs_testing.svg" alt="All-Pairs Pairwise Combinatorial Reduction" />

</div>
</div>

<!--
Empirical research by NIST revealed that 67% to 93% of all multi-variable bugs are triggered by at most two variables interacting at once (2-way interaction).

💡 難字與專業術語解說：
- 2-way interaction fault: 雙因子交互作用缺陷（當且僅當兩個特定輸入參數同時取特定值時才會觸發的軟體錯誤）
-->
---
## Interactive Hand-Design: Alternating Method (6-Step Pairwise Construction)

<div class="alt-interactive-stage" id="alt-pairwise-explorer">
<div class="alt-nav-toolbar">
  <div class="alt-step-group">
    <button type="button" class="alt-step-btn is-active" data-alt-step="1">1. Fill W (Gaps)</button>
    <button type="button" class="alt-step-btn" data-alt-step="2">2. Interleave X</button>
    <button type="button" class="alt-step-btn" data-alt-step="3">3. Y (Swap R4-5)</button>
    <button type="button" class="alt-step-btn" data-alt-step="4">4. Z (Swap R7-8)</button>
    <button type="button" class="alt-step-btn" data-alt-step="5">5. P (Swap R1-2)</button>
    <button type="button" class="alt-step-btn" data-alt-step="6">6. Q (Patch R3,6)</button>
  </div>
  <div style="display: flex; gap: 6px;">
    <button type="button" class="greedy-action-btn" id="alt-next-btn">Next &gt;</button>
    <button type="button" class="greedy-action-btn" id="alt-reset-btn">Reset</button>
  </div>
</div>
<div class="alt-content-grid">
  <div class="alt-card">
    <table class="alt-table" id="alt-matrix-table">
      <thead>
        <tr>
          <th>Row</th>
          <th data-col="0" class="is-col-active">W (3)</th>
          <th data-col="1">X (2)</th>
          <th data-col="2">Y (2)</th>
          <th data-col="3">Z (2)</th>
          <th data-col="4">P (2)</th>
          <th data-col="5">Q (2)</th>
        </tr>
      </thead>
      <tbody>
        <tr data-r="1"><td class="alt-row-num">1</td><td class="is-new-col">w1</td><td></td><td></td><td></td><td></td><td></td></tr>
        <tr data-r="2"><td class="alt-row-num">2</td><td class="is-new-col">w1</td><td></td><td></td><td></td><td></td><td></td></tr>
        <tr data-r="3" class="is-buffer-row"><td class="alt-row-num">3</td><td>(gap)</td><td></td><td></td><td></td><td></td><td></td></tr>
        <tr data-r="4"><td class="alt-row-num">4</td><td class="is-new-col">w2</td><td></td><td></td><td></td><td></td><td></td></tr>
        <tr data-r="5"><td class="alt-row-num">5</td><td class="is-new-col">w2</td><td></td><td></td><td></td><td></td><td></td></tr>
        <tr data-r="6" class="is-buffer-row"><td class="alt-row-num">6</td><td>(gap)</td><td></td><td></td><td></td><td></td><td></td></tr>
        <tr data-r="7"><td class="alt-row-num">7</td><td class="is-new-col">w3</td><td></td><td></td><td></td><td></td><td></td></tr>
        <tr data-r="8"><td class="alt-row-num">8</td><td class="is-new-col">w3</td><td></td><td></td><td></td><td></td><td></td></tr>
      </tbody>
    </table>
    <div class="alt-legend-row">
      <span><span class="alt-legend-dot" style="background:#bae6fd;border:1px solid #0284c7;"></span>New Column</span>
      <span><span class="alt-legend-dot" style="background:#fde68a;border:1px solid #d97706;"></span>Alternating Swap (⇄)</span>
      <span><span class="alt-legend-dot" style="background:#bbf7d0;border:1px solid #16a34a;"></span>Buffer Patch (Rows 3, 6)</span>
    </div>
  </div>
  <div class="alt-card">
    <div>
      <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1.5px solid #e2e8f0;padding-bottom:8px;margin-bottom:10px;">
        <span class="ep-badge-pill ep-badge-blue" id="alt-step-badge" style="margin:0;">STEP 1 / 6</span>
        <span style="font-size:12px;font-weight:800;color:#475569;" id="alt-scope-label">Params: W(3)</span>
      </div>
      <h3 class="ep-title-text" id="alt-step-title" style="font-size:16.5px;margin-bottom:8px;">Sort Descending, Fill W &amp; Reserve Buffer Rows</h3>
      <div class="alt-kpi-row" style="margin-bottom:10px;">
        <div class="alt-kpi-box">
          <div class="alt-kpi-label">Active Test Rows</div>
          <div class="alt-kpi-val" id="alt-kpi-rows">6 rows</div>
        </div>
        <div class="alt-kpi-box">
          <div class="alt-kpi-label">vs. Full Cartesian</div>
          <div class="alt-kpi-val" id="alt-kpi-comp">3 base</div>
        </div>
      </div>
      <ul class="alt-guide-list" id="alt-guide-list">
        <li><strong>Largest Domain First:</strong> Place the parameter with the most values <code>W (w1, w2, w3)</code> on the far left; sort remaining parameters descending to the right.</li>
        <li><strong>Repeat by Next Domain Size:</strong> Since <code>X</code> has 2 values, repeat each <code>w</code> twice (Rows 1-2, 4-5, 7-8).</li>
        <li><strong>Reserve Buffer Rows:</strong> Leave <strong>Rows 3 and 6</strong> blank as spare slots for patching uncovered pairs when later parameters are added!</li>
      </ul>
    </div>
    <div class="alt-mnemonic-box" id="alt-mnemonic-box">
      <strong>Alternating Rule:</strong> Largest domain leftmost + reserve gap rows; rotate swap blocks per new column (<code>Y</code> swaps R4-5 ➔ <code>Z</code> swaps R7-8 ➔ <code>P</code> swaps R1-2), then patch gaps using buffer rows <code>3 &amp; 6</code>!
    </div>
  </div>
</div>
</div>

<!--
The Alternating (Interleaving) Method provides an intuitive manual construction technique for Pairwise Testing prior to introducing NP-Hard Set Cover and Greedy IPO algorithms. Across 6 parameters W(3) × X(2) × Y(2) × Z(2) × P(2) × Q(2) (96 full combinations), rotating swap blocks and activating reserved buffer rows achieves 100% 2-way coverage in just 8 rows (91.7% reduction).
-->
---
## Why Minimum Pairwise is NP-Hard & Greedy Heuristic Algorithms

<div class="card-deck">

> Finding the absolute smallest pairwise test set is mathematically equivalent to the **NP-Hard Minimum Set Cover Problem**; tools use polynomial-time greedy heuristics.

<div class="two-columns">
<div class="card" data-marpit-fragment>

### Mathematical Complexity: Minimum Set Cover
- **Problem Reduction:**
  - Across `k` parameters, the universe `U` contains `∑ (|V_i| × |V_j|)` value pairs (e.g., Swimming Pool has `6 + 6 + 4 = 16` pairs).
  - Each test case covers at most `C(k, 2)` pairs.
  - Finding the minimum number of rows to cover all pairs in `U` is **NP-Complete / NP-Hard**.
- **Practical Consequence:**
  - Exhaustive search for the global minimum explodes exponentially; we use fast greedy heuristics!

</div>
<div class="card" data-marpit-fragment>

### Industrial Heuristics: AETG & IPO + Greedy
- **1. AETG (`Automatic Efficient Test Generator`):**
  - Builds test suite row-by-row, greedily selecting candidate rows that eliminate the most uncovered pairs.
- **2. IPO (`In-Parameter-Order` — NIST ACTS / AllPairs4J):**
  1. **Base Expansion:** Expand the first two largest parameters `(T, D)` into full Cartesian rows (`3 × 2 = 6` rows).
  2. **Horizontal Greedy Extension:** Add Column 3 (`M`), scoring `m1` vs. `m2` on each row by how many **brand-new pairs** they cover!

</div>
</div>
</div>

---
## Step-by-Step Greedy IPO Trace: Swimming Pool Pricing

<div class="greedy-interactive-stage" id="greedy-explorer">
<div class="greedy-nav-toolbar">
  <div class="greedy-step-group">
    <button class="greedy-step-btn is-active" data-step="1">1. (t₁, d₁)</button>
    <button class="greedy-step-btn" data-step="2">2. (t₁, d₂)</button>
    <button class="greedy-step-btn" data-step="3">3. (t₂, d₁)</button>
    <button class="greedy-step-btn" data-step="4">4. (t₂, d₂)</button>
    <button class="greedy-step-btn" data-step="5">5. (t₃, d₁)</button>
    <button class="greedy-step-btn" data-step="6">6. (t₃, d₂)</button>
  </div>
  <div style="display: flex; gap: 8px;">
    <button class="greedy-action-btn" id="greedy-next-btn">Next Step &gt;</button>
    <button class="greedy-action-btn" id="greedy-reset-btn">Reset</button>
  </div>
</div>
<div class="greedy-content-grid">
  <div class="greedy-card">
    <div class="greedy-decision-box">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px;">
        <span style="font-size: 11.5px; font-weight: 800; color: #0284c7;" id="greedy-step-badge">STEP 1 OF 6</span>
        <span style="font-size: 11.5px; font-weight: 700; color: #475569;" id="greedy-base-info">Base: (Time = t₁, Day = d₁)</span>
      </div>
      <div class="greedy-eval-row">
        <div class="greedy-eval-item is-winner" id="greedy-eval-m1">
          <div class="greedy-eval-name">Candidate m₁ (Member)</div>
          <div class="greedy-eval-score" id="greedy-score-m1">+3 New Pairs</div>
          <div class="greedy-eval-pairs" id="greedy-pairs-m1">t₁d₁, t₁m₁, d₁m₁</div>
        </div>
        <div class="greedy-eval-item" id="greedy-eval-m2">
          <div class="greedy-eval-name">Candidate m₂ (Non-Member)</div>
          <div class="greedy-eval-score" id="greedy-score-m2">+3 New Pairs</div>
          <div class="greedy-eval-pairs" id="greedy-pairs-m2">t₁d₁, t₁m₂, d₁m₂</div>
        </div>
      </div>
      <div class="greedy-winner-banner" id="greedy-winner-banner">
        <span>[Greedy Winner]: <strong>m₁</strong> (Tie-breaker)</span>
        <span style="font-family: 'Fira Code', monospace; font-size: 12.5px;">Test Case: (t₁, d₁, m₁)</span>
      </div>
    </div>
    <div class="greedy-table-wrapper">
      <table class="greedy-table" id="greedy-trace-table">
        <thead>
          <tr>
            <th>Row</th>
            <th>Base (T, D)</th>
            <th>Greedy Scores</th>
            <th>Winning Test Case</th>
            <th>Cum. Pairs</th>
          </tr>
        </thead>
        <tbody>
          <tr data-row="1" class="is-current">
            <td><strong>1</strong></td>
            <td>(t₁, d₁)</td>
            <td>m₁: +3 vs. m₂: +3</td>
            <td><strong>(t₁, d₁, m₁)</strong></td>
            <td><strong>3 / 16</strong></td>
          </tr>
          <tr data-row="2" class="is-pending">
            <td><strong>2</strong></td>
            <td>(t₁, d₂)</td>
            <td>m₁: +2 vs. m₂: +3</td>
            <td>(t₁, d₂, m₂)</td>
            <td>6 / 16</td>
          </tr>
          <tr data-row="3" class="is-pending">
            <td><strong>3</strong></td>
            <td>(t₂, d₁)</td>
            <td>m₁: +2 vs. m₂: +3</td>
            <td>(t₂, d₁, m₂)</td>
            <td>9 / 16</td>
          </tr>
          <tr data-row="4" class="is-pending">
            <td><strong>4</strong></td>
            <td>(t₂, d₂)</td>
            <td>m₁: +3 vs. m₂: +1</td>
            <td>(t₂, d₂, m₁)</td>
            <td>12 / 16</td>
          </tr>
          <tr data-row="5" class="is-pending">
            <td><strong>5</strong></td>
            <td>(t₃, d₁)</td>
            <td>m₁: +2 vs. m₂: +2</td>
            <td>(t₃, d₁, m₁)</td>
            <td>14 / 16</td>
          </tr>
          <tr data-row="6" class="is-pending">
            <td><strong>6</strong></td>
            <td>(t₃, d₂)</td>
            <td>m₁: +1 vs. m₂: +2</td>
            <td>(t₃, d₂, m₂)</td>
            <td>16 / 16</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
  <div class="greedy-card greedy-progress-card">
    <div>
      <div class="greedy-prog-header">
        <span>Pairwise Coverage</span>
        <span id="greedy-prog-stat">3 / 16 Pairs (19%)</span>
      </div>
      <div class="greedy-prog-bar-bg" style="margin-top: 5px;">
        <div class="greedy-prog-bar-fill" id="greedy-prog-bar" style="width: 18.75%;"></div>
      </div>
    </div>
    <div class="greedy-pairs-section">
      <div class="greedy-pairs-title">Time × Day (6 Pairs — Base Domain)</div>
      <div class="greedy-pairs-tags">
        <span class="greedy-pair-tag is-new" data-pair="t1d1">t₁d₁</span>
        <span class="greedy-pair-tag" data-pair="t1d2">t₁d₂</span>
        <span class="greedy-pair-tag" data-pair="t2d1">t₂d₁</span>
        <span class="greedy-pair-tag" data-pair="t2d2">t₂d₂</span>
        <span class="greedy-pair-tag" data-pair="t3d1">t₃d₁</span>
        <span class="greedy-pair-tag" data-pair="t3d2">t₃d₂</span>
      </div>
    </div>
    <div class="greedy-pairs-section">
      <div class="greedy-pairs-title">Time × Member (6 Pairs)</div>
      <div class="greedy-pairs-tags">
        <span class="greedy-pair-tag is-new" data-pair="t1m1">t₁m₁</span>
        <span class="greedy-pair-tag" data-pair="t1m2">t₁m₂</span>
        <span class="greedy-pair-tag" data-pair="t2m1">t₂m₁</span>
        <span class="greedy-pair-tag" data-pair="t2m2">t₂m₂</span>
        <span class="greedy-pair-tag" data-pair="t3m1">t₃m₁</span>
        <span class="greedy-pair-tag" data-pair="t3m2">t₃m₂</span>
      </div>
    </div>
    <div class="greedy-pairs-section">
      <div class="greedy-pairs-title">Day × Member (4 Pairs)</div>
      <div class="greedy-pairs-tags">
        <span class="greedy-pair-tag is-new" data-pair="d1m1">d₁m₁</span>
        <span class="greedy-pair-tag" data-pair="d1m2">d₁m₂</span>
        <span class="greedy-pair-tag" data-pair="d2m1">d₂m₁</span>
        <span class="greedy-pair-tag" data-pair="d2m2">d₂m₂</span>
      </div>
    </div>
  </div>
</div>
</div>

<!--
Trace the IPO + Greedy algorithm step-by-step: clicking each row illustrates how candidate values `m1` and `m2` are scored based on the number of brand-new parameter pairs they cover, progressively completing 100% of all 16 pairs in just 6 rows!

💡 難字與專業術語解說：
- In-Parameter-Order (IPO): 參數依序擴展演算法（先展開前兩個參數的笛卡爾積，再逐一水平加入新參數欄並以貪婪計分挑選能消除最多未覆蓋成對組合之值的多項式時間啟發式演算法）
-->
---
## Pairwise Testing Tools & Loan Calculator Case Study

<div class="split73">
<div class="left">

* **Industrial Automated Pairwise Tools:**
  - **`AllPairs4J` (Java / JUnit 5 Native):** Pure Java fluent builder API that generates `List<Case>` directly inside JUnit 5 `@TestFactory` dynamic tests!
  - **Microsoft `PICT` (CLI):** Industry-standard command-line generator supporting `.pict` model files, negative testing, and constraint pruning.
  - **NIST `ACTS`:** Supports higher-strength **`t`-way combinatorial coverage** (`3-way`, `4-way` for safety-critical systems) with SAT constraint solvers.
* **Mortgage `LoanCalculator` Case Study (`3 × 3 × 2 × 2 = 36` → `9` Cases):**
  - **4 Dimensions:** `LoanYears` (`≤10`, `11..20`, `>20`), `Amount` (`≤5M`, `6M`, `10M`), `IsYouth` (`true/false`), `IsMarried` (`true/false`).
  - Full Cartesian product = **36 cases** → `AllPairs4J` achieves <strong>100% 2-way coverage in just 9 cases (75% reduction)</strong>!

</div>
<div class="right">

<img src="../../img/ch07/loan_calculator_en.svg" alt="Loan Calculator Pairwise Testing Case" />

</div>
</div>

<!--
In the Mortgage Loan Calculator case study, 4 parameters with `3 × 3 × 2 × 2` partitions require 36 full combinations, which `AllPairs4J` compresses to 9 test cases while covering 100% of parameter pairs.

💡 難字與專業術語解說：
- constraint pruning (SAT solver): 約束剪枝（利用布林可滿足性求解器在生成成對測試集時自動排除業務上互斥的非法參數組合，例如 `OS=iOS` 與 `Browser=IE`）
-->
---
## 🧩 Pairwise Solution Table: `LoanCalculator` (Complete Cases #8 & #9!)

> **Challenge:** Click the **bottom-right 4 cells** (`true` ↔ `false`) in `#8` and `#9` to cover all remaining 2-way pairs, then click **Submit**!

<div id="pw-loan-table-quiz">
<table>
<thead>
<tr>
<th style="width:65px;text-align:center;">Case</th>
<th style="width:140px;text-align:center;"><code>LoanYears</code> (3)</th>
<th style="width:120px;text-align:center;"><code>Amount</code> (3)</th>
<th style="width:130px;text-align:center;"><code>IsYouth</code> (2)</th>
<th style="width:130px;text-align:center;"><code>IsMarried</code> (2)</th>
<th style="text-align:left;">Key 2-Way Pairs Covered</th>
</tr>
</thead>
<tbody>
<tr><td style="text-align:center;"><strong>#1</strong></td><td style="text-align:center;"><code>≤ 10 yr</code> (5)</td><td style="text-align:center;"><code>≤ 5M</code> (4M)</td><td style="text-align:center;"><code>true</code></td><td style="text-align:center;"><code>true</code></td><td><code>(≤10, ≤5M)</code>, <code>(≤10, Y=T)</code>, <code>(≤10, M=T)</code>, <code>(≤5M, Y=T)</code>, <code>(≤5M, M=T)</code>, <code>(Y=T, M=T)</code></td></tr>
<tr><td style="text-align:center;"><strong>#2</strong></td><td style="text-align:center;"><code>≤ 10 yr</code> (5)</td><td style="text-align:center;"><code>6M</code></td><td style="text-align:center;"><code>false</code></td><td style="text-align:center;"><code>false</code></td><td><code>(≤10, 6M)</code>, <code>(≤10, Y=F)</code>, <code>(≤10, M=F)</code>, <code>(6M, Y=F)</code>, <code>(6M, M=F)</code>, <code>(Y=F, M=F)</code></td></tr>
<tr><td style="text-align:center;"><strong>#3</strong></td><td style="text-align:center;"><code>≤ 10 yr</code> (5)</td><td style="text-align:center;"><code>10M</code></td><td style="text-align:center;"><code>false</code></td><td style="text-align:center;"><code>true</code></td><td><code>(≤10, 10M)</code>, <code>(10M, Y=F)</code>, <code>(10M, M=T)</code>, <code>(Y=F, M=T)</code></td></tr>
<tr><td style="text-align:center;"><strong>#4</strong></td><td style="text-align:center;"><code>11..20 yr</code> (15)</td><td style="text-align:center;"><code>≤ 5M</code> (4M)</td><td style="text-align:center;"><code>false</code></td><td style="text-align:center;"><code>true</code></td><td><code>(11..20, ≤5M)</code>, <code>(11..20, Y=F)</code>, <code>(11..20, M=T)</code>, <code>(≤5M, Y=F)</code></td></tr>
<tr><td style="text-align:center;"><strong>#5</strong></td><td style="text-align:center;"><code>11..20 yr</code> (15)</td><td style="text-align:center;"><code>6M</code></td><td style="text-align:center;"><code>true</code></td><td style="text-align:center;"><code>false</code></td><td><code>(11..20, 6M)</code>, <code>(11..20, Y=T)</code>, <code>(11..20, M=F)</code>, <code>(6M, Y=T)</code>, <code>(Y=T, M=F)</code></td></tr>
<tr><td style="text-align:center;"><strong>#6</strong></td><td style="text-align:center;"><code>11..20 yr</code> (15)</td><td style="text-align:center;"><code>10M</code></td><td style="text-align:center;"><code>true</code></td><td style="text-align:center;"><code>false</code></td><td><code>(11..20, 10M)</code>, <code>(10M, Y=T)</code>, <code>(10M, M=F)</code></td></tr>
<tr><td style="text-align:center;"><strong>#7</strong></td><td style="text-align:center;"><code>&gt; 20 yr</code> (25)</td><td style="text-align:center;"><code>≤ 5M</code> (4M)</td><td style="text-align:center;"><code>true</code></td><td style="text-align:center;"><code>false</code></td><td><code>(&gt;20, ≤5M)</code>, <code>(&gt;20, Y=T)</code>, <code>(&gt;20, M=F)</code>, <code>(≤5M, M=F)</code></td></tr>
<tr style="background:#f0f9ff;"><td style="text-align:center;"><strong>#8</strong></td><td style="text-align:center;"><code>&gt; 20 yr</code> (25)</td><td style="text-align:center;"><code>6M</code></td><td style="text-align:center;"><button type="button" class="pw-sw-btn" data-id="c8y" data-expected="false" style="min-width:86px;padding:2px 10px;border-radius:6px;border:2px solid #0284c7;background:#e0f2fe;color:#0369a1;font-family:monospace;font-weight:700;font-size:15px;cursor:pointer;">true ⇄</button></td><td style="text-align:center;"><button type="button" class="pw-sw-btn" data-id="c8m" data-expected="true" style="min-width:86px;padding:2px 10px;border-radius:6px;border:2px solid #0284c7;background:#e0f2fe;color:#0369a1;font-family:monospace;font-weight:700;font-size:15px;cursor:pointer;">true ⇄</button></td><td id="pw-clue-8" style="color:#0369a1;font-weight:600;"><code>(&gt;20, 6M)</code> + <em>Which pairs are missing for <code>&gt;20</code> &amp; <code>6M</code>?</em></td></tr>
<tr style="background:#f0f9ff;"><td style="text-align:center;"><strong>#9</strong></td><td style="text-align:center;"><code>&gt; 20 yr</code> (25)</td><td style="text-align:center;"><code>10M</code></td><td style="text-align:center;"><button type="button" class="pw-sw-btn" data-id="c9y" data-expected="any" style="min-width:86px;padding:2px 10px;border-radius:6px;border:2px solid #0284c7;background:#e0f2fe;color:#0369a1;font-family:monospace;font-weight:700;font-size:15px;cursor:pointer;">true ⇄</button></td><td style="text-align:center;"><button type="button" class="pw-sw-btn" data-id="c9m" data-expected="any" style="min-width:86px;padding:2px 10px;border-radius:6px;border:2px solid #0284c7;background:#e0f2fe;color:#0369a1;font-family:monospace;font-weight:700;font-size:15px;cursor:pointer;">true ⇄</button></td><td id="pw-clue-9" style="color:#0369a1;font-weight:600;"><code>(&gt;20, 10M)</code> + <em>Helps cover remaining <code>&gt;20</code> pairs!</em></td></tr>
</tbody>
</table>
<div style="display:flex;align-items:center;gap:12px;margin-top:8px;">
<button type="button" id="pw-loan-submit" style="padding:5px 16px;border-radius:6px;border:none;background:#0284c7;color:#fff;font-weight:700;font-size:14.5px;cursor:pointer;">Submit Answer</button>
<button type="button" id="pw-loan-reset" style="padding:5px 12px;border-radius:6px;border:1px solid #94a3b8;background:#fff;color:#334155;font-weight:600;font-size:13.5px;cursor:pointer;">Reset</button>
<div id="pw-loan-feedback" style="font-size:14.5px;font-weight:600;color:#1e293b;"></div>
</div>
</div>
<script>
(function(){
  var root = document.getElementById('pw-loan-table-quiz');
  if (!root || root.dataset.bound) return;
  root.dataset.bound = '1';
  var btns = root.querySelectorAll('.pw-sw-btn');
  var fb = root.querySelector('#pw-loan-feedback');
  var clue8 = root.querySelector('#pw-clue-8');
  var clue9 = root.querySelector('#pw-clue-9');
  function setVal(b, v) {
    b.dataset.val = v;
    b.textContent = v + ' ⇄';
    b.style.background = v === 'true' ? '#e0f2fe' : '#fef3c7';
    b.style.borderColor = v === 'true' ? '#0284c7' : '#d97706';
    b.style.color = v === 'true' ? '#0369a1' : '#b45309';
  }
  btns.forEach(function(b){
    setVal(b, 'true');
    b.addEventListener('click', function(e){
      e.stopPropagation();
      setVal(b, b.dataset.val === 'true' ? 'false' : 'true');
      fb.textContent = '';
    });
  });
  root.querySelector('#pw-loan-submit').addEventListener('click', function(e){
    e.stopPropagation();
    var v = {};
    btns.forEach(function(b){ v[b.dataset.id] = b.dataset.val; });
    var missing = [];
    if (v.c8m !== 'true') missing.push('(6M, IsMarried=true) in #8');
    if (v.c8y !== 'false' && v.c9y !== 'false') missing.push('(>20 yr, IsYouth=false) in #8 or #9');
    if (v.c8m !== 'true' && v.c9m !== 'true') missing.push('(>20 yr, IsMarried=true) in #8 or #9');
    var c8mOk = (v.c8m === 'true');
    var yFalseOk = (v.c8y === 'false' || v.c9y === 'false');
    btns.forEach(function(b){
      var ok = true;
      if (b.dataset.id === 'c8m' && !c8mOk) ok = false;
      if ((b.dataset.id === 'c8y' || b.dataset.id === 'c9y') && !yFalseOk) ok = false;
      b.style.background = ok ? '#dcfce7' : '#fee2e2';
      b.style.borderColor = ok ? '#16a34a' : '#dc2626';
      b.style.color = ok ? '#15803d' : '#b91c1c';
    });
    if (missing.length === 0) {
      fb.style.color = '#15803d';
      fb.innerHTML = '✅ <strong>100% Pairwise Coverage (28/28 pairs)!</strong> <code>#8</code> covers <code>(6M, M=true)</code>, and <code>(&gt;20, Y=false)</code> &amp; <code>(&gt;20, M=true)</code> are covered!';
      clue8.innerHTML = '✅ <code>(&gt;20, 6M)</code>, <code>(6M, M=T)</code>, <code>(&gt;20, M=T)</code>' + (v.c8y === 'false' ? ', <code>(&gt;20, Y=F)</code>' : '');
      clue9.innerHTML = '✅ <code>(&gt;20, 10M)</code>' + (v.c9y === 'false' ? ', <code>(&gt;20, Y=F)</code>' : '') + ' — All 28 pairs complete!';
    } else {
      fb.style.color = '#b91c1c';
      fb.innerHTML = '❌ <strong>Incomplete 2-Way Coverage!</strong> Still missing: <code>' + missing.join('</code>, <code>') + '</code>.';
    }
  });
  root.querySelector('#pw-loan-reset').addEventListener('click', function(e){
    e.stopPropagation();
    btns.forEach(function(b){ setVal(b, 'true'); });
    fb.textContent = '';
    clue8.innerHTML = '<code>(&gt;20, 6M)</code> + <em>Which pairs are missing for <code>&gt;20</code> &amp; <code>6M</code>?</em>';
    clue9.innerHTML = '<code>(&gt;20, 10M)</code> + <em>Helps cover remaining <code>&gt;20</code> pairs!</em>';
  });
})();
</script>

<!--
Let us solve Cases #8 and #9 together by checking the uncovered 2-way pairs after Case #7:

First, look at the `LoanYears × Amount` (`3 × 3 = 9`) grid: `≤ 10 yr` and `11..20 yr` have each been paired with all three amounts (`≤ 5M`, `6M`, `10M`), whereas `> 20 yr` has only been paired with `≤ 5M` in Case #7. Therefore, Cases #8 and #9 MUST cover `(> 20 yr, 6M)` and `(> 20 yr, 10M)`!

Second, for Case #8 (`> 20 yr`, `6M`), inspect what `> 20 yr` and `6M` still need: in Case #7, `> 20 yr` already paired with `IsYouth = true` and `IsMarried = false`, so `> 20 yr` still needs `IsYouth = false` and `IsMarried = true`. Furthermore, in Cases #2 and #5, `6M` only paired with `IsMarried = false`, so `6M` also requires `IsMarried = true`! Setting `#8 = (> 20 yr, 6M, false, true)` covers all four missing pairs at once.

Third, for Case #9 (`> 20 yr`, `10M`), inspect `10M × IsYouth`: in Cases #3 and #6, `10M` only paired with `IsYouth = false` and never with `IsYouth = true`! Thus Case #9 must set `IsYouth = true` (and `IsMarried = true` or `false`), achieving 100% coverage of all 28 parameter pairs in just 9 test cases.

💡 難字與專業術語解說：
- pairwise coverage completion: 成對覆蓋完備性（檢驗所有參數兩兩配對組合皆至少在測試表中出現一次的驗證條件）
-->
---
## Pairwise in JUnit 5: AllPairs4J & Test Oracles

<div class="card-deck">

> `AllPairs4J` only generates **compressed Input Combinations**—use <strong>Strategy A (Dynamic Invariants)</strong> or <strong>Strategy B (2-Stage `@CsvSource` Exact Oracles)</strong> to verify outputs!

<div class="two-columns">
<div class="card" data-marpit-fragment>

### Strategy A: Dynamic Invariant Oracle (`@TestFactory`)
- Generates `List<Case>` at runtime and asserts universal **domain bounds** (`50 ≤ price ≤ 200`):
```java
AllPairs allPairs = new AllPairs.AllPairsBuilder()
    .withParameter(new Parameter("Time", "MORNING", "NOON", "OTHER"))
    .withParameter(new Parameter("Day",  "HOLIDAY", "WEEKDAY"))
    .withParameter(new Parameter("Mem",  "true", "false"))
    .build(); // Generates 6 pairwise cases

@TestFactory
Stream<DynamicTest> testPoolPairwiseInvariants() {
    return allPairs.getGeneratedCases().stream().map(c ->
        DynamicTest.dynamicTest(c.toString(), () -> {
            int p = Pool.calc(c.get("Time"), c.get("Day"), c.get("Mem"));
            assertTrue(p >= 50 && p <= 200);
        })
    );
}
```

</div>
<div class="card" data-marpit-fragment>

### Strategy B: 2-Stage Exact Oracle (`AllPairs` → `@CsvSource`)
- **Stage 1:** Use `AllPairs4J` to print a 6-row `@CsvSource` template with `TODO` output placeholders.
- **Stage 2:** Human engineer computes exact SRS prices for only those **6 rows** and runs `assertEquals`:
```java
@ParameterizedTest
@CsvSource({ // Stage 1 generated inputs -> Stage 2 human-filled Oracles
    "MORNING, HOLIDAY, true,  100",
    "MORNING, WEEKDAY, false,  80",
    "NOON,    HOLIDAY, false, 200",
    "NOON,    WEEKDAY, true,   50",
    "OTHER,   HOLIDAY, true,  100",
    "OTHER,   WEEKDAY, false, 100"
})
void testPoolPairwiseExactOracle(Time t, Day d, boolean m, int expected) {
    assertEquals(expected, Pool.calc(t, d, m));
}
```

</div>
</div>
</div>

<!--
Strategy A runs 100% automatically to check domain invariants and no-crash smoke properties, while Strategy B pairs automated input compression with exact SRS expected values on just the 6 pairwise rows.

💡 難字與專業術語解說：
- `@TestFactory` (`DynamicTest`): JUnit 5 動態測試工廠（允許在執行期由程式碼迴圈或外部產生器動態建立並回傳多個獨立測試節點的機制）
-->
---
## Interactive State Machine: Path & Coverage Explorer

<div class="sm-interactive-grid" id="sm-explorer">
<div class="sm-control-card">
<div class="sm-path-list">
<label class="sm-path-item is-checked"><input type="checkbox" class="sm-cb" value="1" checked /><span class="sm-path-label"><span class="sm-path-title">Path 1: Normal Boarding (Happy Path)</span><span class="sm-path-seq">giveInfo ➔ payMoney ➔ print ➔ giveTicket</span></span></label>
<label class="sm-path-item"><input type="checkbox" class="sm-cb" value="2" /><span class="sm-path-label"><span class="sm-path-title">Path 2: Cancel after Ticketed</span><span class="sm-path-seq">giveInfo ➔ payMoney ➔ print ➔ cancel</span></span></label>
<label class="sm-path-item"><input type="checkbox" class="sm-cb" value="3" /><span class="sm-path-label"><span class="sm-path-title">Path 3: Refund after Payment</span><span class="sm-path-seq">giveInfo ➔ payMoney ➔ cancel</span></span></label>
<label class="sm-path-item"><input type="checkbox" class="sm-cb" value="4" /><span class="sm-path-label"><span class="sm-path-title">Path 4: Cancel Reservation</span><span class="sm-path-seq">giveInfo ➔ cancel</span></span></label>
<label class="sm-path-item"><input type="checkbox" class="sm-cb" value="5" /><span class="sm-path-label"><span class="sm-path-title">Path 5: Non-Payment Timeout</span><span class="sm-path-seq">giveInfo ➔ payTimeExpire</span></span></label>
</div>
<div class="sm-btn-row">
<button type="button" class="sm-btn sm-btn-highlight" data-sm-action="node100">[Demo] 100% Node / 75% Edge (1+2+5)</button>
<button type="button" class="sm-btn" data-sm-action="all">Select All (100%)</button>
<button type="button" class="sm-btn" data-sm-action="clear">Clear</button>
</div>
<div class="sm-coverage-box">
<div class="sm-cov-row">
<div class="sm-cov-header"><span>[Node] State Coverage</span><span id="sm-node-stat">4 / 6 (67%)</span></div>
<div class="sm-cov-bar-bg"><div id="sm-node-bar" class="sm-cov-bar-fill" style="width: 66.7%; background: #0284c7;"></div></div>
</div>
<div class="sm-cov-row">
<div class="sm-cov-header"><span>[Edge] Transition Coverage</span><span id="sm-edge-stat">4 / 8 (50%)</span></div>
<div class="sm-cov-bar-bg"><div id="sm-edge-bar" class="sm-cov-bar-fill" style="width: 50%; background: #f59e0b;"></div></div>
</div>
<div id="sm-cov-note" style="font-size: 11px; font-weight: 700; color: #0369a1; margin-top: 2px;">Hint: Select test paths to observe live state and transition activations!</div>
</div>
</div>
<div class="sm-canvas-card">
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 940 445">
<defs>
<marker id="sm-arr" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 9 5 L 0 9 z" fill="#0284c7" /></marker>
<marker id="sm-arr-cancel" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 9 5 L 0 9 z" fill="#dc2626" /></marker>
</defs>
<rect width="940" height="445" fill="#ffffff" rx="10" />
<g transform="translate(20, 18)">
<text x="0" y="10" font-family="sans-serif" font-size="14px" font-weight="700" fill="#0b3c5d">Airline Reservation State Machine (6 States / 8 Transitions)</text>
<line x1="560" y1="6" x2="595" y2="6" stroke="#0284c7" stroke-width="3" marker-end="url(#sm-arr)" />
<text x="605" y="10" font-family="sans-serif" font-size="12px" font-weight="700" fill="#0369a1">Happy Path (4)</text>
<line x1="710" y1="6" x2="745" y2="6" stroke="#dc2626" stroke-width="2.5" stroke-dasharray="6 3" marker-end="url(#sm-arr-cancel)" />
<text x="755" y="10" font-family="sans-serif" font-size="12px" font-weight="700" fill="#dc2626">Cancel / Timeout (4)</text>
</g>
<circle cx="48" cy="110" r="14" fill="#0f172a" />
<text x="48" y="140" font-family="sans-serif" font-size="12px" font-weight="700" fill="#475569" text-anchor="middle">Init</text>
<g class="sm-edge is-active" data-edge="giveInfo" data-paths="1,2,3,4,5">
<path d="M 62 110 L 140 110" class="sm-line" stroke="#0284c7" stroke-width="2.5" fill="none" marker-end="url(#sm-arr)" />
<rect x="66" y="86" width="68" height="19" fill="#e0f2fe" rx="4" />
<text x="100" y="99" font-family="monospace" font-size="11.5px" font-weight="700" fill="#0369a1" text-anchor="middle">giveInfo</text>
</g>
<g class="sm-state is-active" data-state="Made" data-paths="1,2,3,4,5">
<rect x="144" y="80" width="130" height="60" rx="12" class="sm-main-rect" fill="#eff6ff" stroke="#0284c7" stroke-width="2.4" />
<text x="209" y="104" font-family="sans-serif" font-size="15px" font-weight="700" fill="#0b3c5d" text-anchor="middle">Made</text>
<text x="209" y="124" font-family="sans-serif" font-size="11.5px" fill="#475569" text-anchor="middle">Reservation Active</text>
</g>
<g class="sm-edge is-active" data-edge="payMoney" data-paths="1,2,3">
<path d="M 274 110 L 386 110" class="sm-line" stroke="#0284c7" stroke-width="2.5" fill="none" marker-end="url(#sm-arr)" />
<rect x="294" y="86" width="74" height="19" fill="#e0f2fe" rx="4" />
<text x="331" y="99" font-family="monospace" font-size="11.5px" font-weight="700" fill="#0369a1" text-anchor="middle">payMoney</text>
</g>
<g class="sm-state is-active" data-state="Paid" data-paths="1,2,3">
<rect x="390" y="80" width="130" height="60" rx="12" class="sm-main-rect" fill="#eff6ff" stroke="#0284c7" stroke-width="2.4" />
<text x="455" y="104" font-family="sans-serif" font-size="15px" font-weight="700" fill="#0b3c5d" text-anchor="middle">Paid</text>
<text x="455" y="124" font-family="sans-serif" font-size="11.5px" fill="#475569" text-anchor="middle">Payment Confirmed</text>
</g>
<g class="sm-edge is-active" data-edge="print" data-paths="1,2">
<path d="M 520 110 L 636 110" class="sm-line" stroke="#0284c7" stroke-width="2.5" fill="none" marker-end="url(#sm-arr)" />
<rect x="546" y="86" width="64" height="19" fill="#e0f2fe" rx="4" />
<text x="578" y="99" font-family="monospace" font-size="11.5px" font-weight="700" fill="#0369a1" text-anchor="middle">print</text>
</g>
<g class="sm-state is-active" data-state="Ticketed" data-paths="1,2">
<rect x="640" y="80" width="130" height="60" rx="12" class="sm-main-rect" fill="#eff6ff" stroke="#0284c7" stroke-width="2.4" />
<text x="705" y="104" font-family="sans-serif" font-size="15px" font-weight="700" fill="#0b3c5d" text-anchor="middle">Ticketed</text>
<text x="705" y="124" font-family="sans-serif" font-size="11.5px" fill="#475569" text-anchor="middle">E-Ticket Issued</text>
</g>
<g class="sm-edge is-active" data-edge="giveTicket" data-paths="1">
<path d="M 770 110 L 836 110 L 836 214" class="sm-line" stroke="#0284c7" stroke-width="2.5" fill="none" marker-end="url(#sm-arr)" />
<rect x="786" y="150" width="84" height="19" fill="#e0f2fe" rx="4" />
<text x="828" y="163" font-family="monospace" font-size="11.5px" font-weight="700" fill="#0369a1" text-anchor="middle">giveTicket</text>
</g>
<g class="sm-state is-active" data-state="Used" data-paths="1">
<rect x="760" y="220" width="152" height="64" rx="14" class="sm-main-rect" fill="#dcfce7" stroke="#15803d" stroke-width="2.6" />
<rect x="765" y="225" width="142" height="54" rx="10" fill="none" stroke="#15803d" stroke-width="1.3" />
<text x="836" y="246" font-family="sans-serif" font-size="15px" font-weight="700" fill="#166534" text-anchor="middle">Used (Final)</text>
<text x="836" y="266" font-family="sans-serif" font-size="11.5px" fill="#15803d" text-anchor="middle">Flight Boarded</text>
</g>
<g class="sm-edge" data-edge="cancel-made" data-paths="4">
<path d="M 235 140 L 235 275 L 356 275" class="sm-line" stroke="#dc2626" stroke-width="2.2" stroke-dasharray="6 3" fill="none" marker-end="url(#sm-arr-cancel)" />
<rect x="244" y="252" width="96" height="19" fill="#fee2e2" rx="4" />
<text x="292" y="265" font-family="monospace" font-size="11px" font-weight="700" fill="#b91c1c" text-anchor="middle">cancel (Path 4)</text>
</g>
<g class="sm-edge" data-edge="cancel-paid" data-paths="3">
<path d="M 455 140 L 455 256" class="sm-line" stroke="#dc2626" stroke-width="2.2" stroke-dasharray="6 3" fill="none" marker-end="url(#sm-arr-cancel)" />
<rect x="462" y="188" width="96" height="19" fill="#fee2e2" rx="4" />
<text x="510" y="201" font-family="monospace" font-size="11px" font-weight="700" fill="#b91c1c" text-anchor="middle">cancel (Path 3)</text>
</g>
<g class="sm-edge" data-edge="cancel-ticketed" data-paths="2">
<path d="M 685 140 L 685 275 L 564 275" class="sm-line" stroke="#dc2626" stroke-width="2.2" stroke-dasharray="6 3" fill="none" marker-end="url(#sm-arr-cancel)" />
<rect x="576" y="252" width="98" height="19" fill="#fee2e2" rx="4" />
<text x="625" y="265" font-family="monospace" font-size="11px" font-weight="700" fill="#b91c1c" text-anchor="middle">cancel (Path 2)</text>
</g>
<g class="sm-state" data-state="CancelledByCustomer" data-paths="2,3,4">
<rect x="360" y="260" width="200" height="64" rx="14" class="sm-main-rect" fill="#fef2f2" stroke="#dc2626" stroke-width="2.6" />
<rect x="365" y="265" width="190" height="54" rx="10" fill="none" stroke="#dc2626" stroke-width="1.3" />
<text x="460" y="286" font-family="sans-serif" font-size="14px" font-weight="700" fill="#b91c1c" text-anchor="middle">CancelledByCustomer</text>
<text x="460" y="306" font-family="sans-serif" font-size="11.5px" fill="#dc2626" text-anchor="middle">Customer Cancelled (Final)</text>
</g>
<g class="sm-edge" data-edge="expire" data-paths="5">
<path d="M 180 140 L 180 356" class="sm-line" stroke="#dc2626" stroke-width="2.2" stroke-dasharray="6 3" fill="none" marker-end="url(#sm-arr-cancel)" />
<rect x="72" y="205" width="102" height="19" fill="#fee2e2" rx="4" />
<text x="123" y="218" font-family="monospace" font-size="11px" font-weight="700" fill="#b91c1c" text-anchor="middle">payTimeExpire</text>
</g>
<g class="sm-state" data-state="CancelledNonPay" data-paths="5">
<rect x="108" y="360" width="198" height="64" rx="14" class="sm-main-rect" fill="#fef2f2" stroke="#dc2626" stroke-width="2.6" />
<rect x="113" y="365" width="188" height="54" rx="10" fill="none" stroke="#dc2626" stroke-width="1.3" />
<text x="207" y="386" font-family="sans-serif" font-size="14px" font-weight="700" fill="#b91c1c" text-anchor="middle">CancelledNonPay</text>
<text x="207" y="406" font-family="sans-serif" font-size="11.5px" fill="#dc2626" text-anchor="middle">Payment Expired (Final)</text>
</g>
</svg>
</div>
</div>

<!--
Interact with the 5 test paths to observe the difference between State (Node) Coverage and Transition (Edge) Coverage. Notice that selecting Paths 1+2+5 reaches 100% State Coverage (all 6 state boxes turn green/red), yet misses 2 cancellation edges! Only Transition Coverage guarantees complete test adequacy.

💡 難字與專業術語解說：
- state transition testing: 狀態轉換測試（依據系統在不同事件與條件下於有限狀態集合間流轉的行為模型設計測試路徑的技術）
- node coverage vs. edge coverage: 節點覆蓋對比邊覆蓋（節點覆蓋僅要求造訪各狀態，邊覆蓋則要求測試所有可能誘發狀態轉變之事件弧線）
-->
---
## State Coverage Criteria (`Node` vs. `0-Switch` / `1-Switch`) & JUnit 5 `@Nested`

<div class="card-deck">

> <strong>Transition Coverage (Edge / 0-Switch)</strong> strictly subsumes <strong>State Coverage (Node)</strong>; in JUnit 5, use `@BeforeEach` and `@Nested` classes to mirror state hierarchies cleanly.

<div class="two-columns">
<div class="card" data-marpit-fragment>

### State (Node) vs. Transition (`0-Switch`) Coverage
- **State Coverage (Node):** Visits all 6 states, but Paths `1+2+5` achieve `100% Node` while missing 2 cancel edges (`75% Edge`)!
- **Transition Coverage (`0-Switch` / Edge — Mandatory Baseline):**
  - Covers all `8/8` transitions via **5 paths**:
    1. `giveInfo → payMoney → print → giveTicket` *(Happy Path)*
    2. `giveInfo → payMoney → print → cancel` *(Ticketed cancel)*
    3. `giveInfo → payMoney → cancel` *(Paid cancel)*
    4. `giveInfo → cancel` *(Made cancel)*
    5. `giveInfo → payTimeExpire` *(Timeout auto-cancel)*
- **Negative State Testing:** Trigger invalid events per state!

</div>
<div class="card" data-marpit-fragment>

### Airline Ticket Sequence & State Verification (`@Nested`)
```java
class AirlineReservationStateTest {
    AirlineTicket ticket;
    @BeforeEach void init() { ticket = new AirlineTicket(); } // Init

    @Test void happyPathReachesUsedAndRejectsCancel() { // Path 1 + Guard
        ticket.giveInfo("TPE-NRT"); // Init -> Made
        ticket.payMoney(12500);     // Made -> Paid
        ticket.print();             // Paid -> Ticketed
        ticket.giveTicket();        // Ticketed -> Used (Final)
        assertEquals(State.USED, ticket.getState());
        assertThrows(IllegalStateException.class, () -> ticket.cancel());
    }

    @Nested class WhenReservationMade { // Sub-state: Made
        @BeforeEach void book() { ticket.giveInfo("TPE-NRT"); }
        @Test void timeoutTransitionsToCancelledNonPay() { // Path 5
            ticket.payTimeExpire();
            assertEquals(State.CANCELLED_NON_PAY, ticket.getState());
        }
    }
}
```

</div>
</div>
</div>

<!--
Transition Coverage (0-Switch) is the mandatory minimum baseline for state machine testing. On the right, we test the Airline Reservation state machine by firing a sequence of events (`giveInfo -> payMoney -> print -> giveTicket`), asserting that the ticket reaches the expected state (`State.USED`), and verifying negative state guards (`cancel()` after boarding throws `IllegalStateException`).

💡 難字與專業術語解說：
- Transition Coverage (0-Switch): 轉移覆蓋／零階轉換覆蓋（要求狀態機圖上的每一條轉移弧線皆至少被執行過一次，強度嚴格大於狀態節點覆蓋）
-->
---
## 🧩 Interactive Practice: Bounded Stack (`cap = 3`) State Machine

<div class="stk-lab-grid" id="stk-interactive-lab">
<div class="stk-ctrl-card">
<div class="stk-prompt-box">
<strong>Task:</strong> Model a <strong>Bounded Stack (<code>max=3</code>)</strong> &amp; test all transitions:<br/>
• <strong>Empty (<code>n=0</code>)</strong>: <code>pop()</code> is forbidden!<br/>
• <strong>Full (<code>n=3</code>)</strong>: <code>push()</code> is forbidden!
</div>
<svg xmlns="http://www.w3.org/2000/svg" id="stk-bucket-svg" viewBox="0 0 310 124" width="100%" height="114">
<rect width="310" height="124" rx="9" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.4" />
<text x="74" y="17" font-family="sans-serif" font-size="11" font-weight="800" fill="#0b3c5d" text-anchor="middle">Physical Stack (cap=3)</text>
<path d="M 24 24 L 24 114 L 124 114 L 124 24" fill="none" stroke="#334155" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" />
<g id="stk-slot-3" style="opacity: 0.18;">
<rect x="30" y="27" width="88" height="24" rx="5" fill="#f97316" stroke="#c2410c" stroke-width="1.4" />
<text x="74" y="43" font-family="monospace" font-size="11" font-weight="800" fill="#ffffff" text-anchor="middle">Item #3 (Top)</text>
</g>
<g id="stk-slot-2" style="opacity: 0.18;">
<rect x="30" y="55" width="88" height="24" rx="5" fill="#0284c7" stroke="#0369a1" stroke-width="1.4" />
<text x="74" y="71" font-family="monospace" font-size="11" font-weight="800" fill="#ffffff" text-anchor="middle">Item #2</text>
</g>
<g id="stk-slot-1" style="opacity: 0.18;">
<rect x="30" y="83" width="88" height="24" rx="5" fill="#059669" stroke="#047857" stroke-width="1.4" />
<text x="74" y="99" font-family="monospace" font-size="11" font-weight="800" fill="#ffffff" text-anchor="middle">Item #1</text>
</g>
<rect x="138" y="20" width="162" height="94" rx="8" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.3" />
<text x="219" y="38" font-family="sans-serif" font-size="10.5" font-weight="800" fill="#64748b" text-anchor="middle">CURRENT STATE</text>
<text id="stk-cur-state-txt" x="219" y="61" font-family="monospace" font-size="14.5" font-weight="900" fill="#0284c7" text-anchor="middle">EMPTY (n=0)</text>
<line x1="148" y1="71" x2="290" y2="71" stroke="#e2e8f0" stroke-width="1.2" />
<text x="219" y="87" font-family="sans-serif" font-size="10" font-weight="700" fill="#475569" text-anchor="middle">Allowed Events:</text>
<text id="stk-allowed-txt" x="219" y="103" font-family="monospace" font-size="10" font-weight="800" fill="#0369a1" text-anchor="middle">push() only [pop throws]</text>
</svg>
<div class="stk-btn-row">
<button type="button" class="stk-btn" id="stk-btn-push">+ push()</button>
<button type="button" class="stk-btn btn-pop" id="stk-btn-pop">- pop()</button>
<button type="button" class="stk-btn btn-reset" id="stk-btn-reset">↺ Reset</button>
</div>
<div class="stk-status-banner" id="stk-status-msg">Ready at <code>Empty (size = 0)</code>. Try clicking <code>- pop()</code> or <code>+ push()</code>!</div>
<div class="stk-cov-grid">
<div class="stk-cov-pill">States Visited<strong id="stk-node-cov">1 / 3 (33%)</strong></div>
<div class="stk-cov-pill">Transitions Fired<strong id="stk-edge-cov">0 / 7 (0%)</strong></div>
</div>
</div>
<div class="stk-canvas-card">
<div class="stk-q-toolbar">
<div class="stk-q-box">
<div class="stk-q-title">Q1. Draw the State Transition Diagram (STD)</div>
<div class="stk-q-desc">How many states exist for <code>BoundedStack(cap=3)</code>? What are all valid transitions &amp; guard conditions (<code>[n==1]</code>, <code>[n==2]</code>, <code>Empty</code>, <code>Full</code>)?</div>
<button type="button" class="stk-switch-btn" id="stk-btn-toggle-std">[Switch ON] Show State Transition Diagram (STD)</button>
</div>
<div class="stk-q-box q2-box">
<div class="stk-q-title">Q2. Design Test Cases (100% Transition + Guard)</div>
<div class="stk-q-desc">Design a test sequence covering <strong>100% of States (3)</strong>, <strong>Valid Transitions (5)</strong>, and <strong>Negative Guard Exceptions (2)</strong>!</div>
<button type="button" class="stk-switch-btn" id="stk-btn-toggle-tc">[Switch ON] Show Test Cases &amp; Optimal Sequence</button>
</div>
</div>
<div class="stk-std-stage" id="stk-std-stage">
<div class="stk-std-placeholder">
<div style="font-size: 16px; font-weight: 800; color: #0b3c5d;">State Transition Diagram (STD) Hidden for Student Practice</div>
<div style="font-size: 13px; max-width: 580px;">1. Experiment with <code>+ push()</code> and <code>- pop()</code> on the left to observe state changes and boundary exceptions.<br/>2. Sketch your <strong>State Transition Diagram (STD)</strong> &amp; <strong>Test Cases</strong>, then click the <strong>Switch ON</strong> buttons above!</div>
</div>
<svg xmlns="http://www.w3.org/2000/svg" id="stk-sm-svg" viewBox="0 0 820 275" width="100%" height="100%">
<defs>
<marker id="stk-arr-b" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 9 5 L 0 9 z" fill="#0284c7" /></marker>
<marker id="stk-arr-g" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 9 5 L 0 9 z" fill="#059669" /></marker>
<marker id="stk-arr-r" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 9 5 L 0 9 z" fill="#dc2626" /></marker>
</defs>
<rect width="820" height="275" fill="#ffffff" rx="10" />
<text x="16" y="20" font-family="sans-serif" font-size="13.5" font-weight="800" fill="#0b3c5d">Bounded Stack STD (3 States • 5 Valid Arcs [E1..E5] • 2 Guard Exceptions [G1..G2])</text>
<circle cx="32" cy="148" r="10" fill="#0f172a" />
<text x="32" y="172" font-family="sans-serif" font-size="10.5" font-weight="700" fill="#475569" text-anchor="middle">new(3)</text>
<path d="M 42 148 L 88 148" stroke="#0f172a" stroke-width="2.4" marker-end="url(#stk-arr-b)" />
<g class="stk-sm-state is-current" id="stk-state-empty" transform="translate(92, 110)">
<rect width="160" height="76" rx="14" class="stk-node-rect" fill="#eff6ff" stroke="#0284c7" stroke-width="2.4" />
<text x="80" y="31" font-family="sans-serif" font-size="15.5" font-weight="800" fill="#0b3c5d" text-anchor="middle">1. Empty</text>
<text x="80" y="50" font-family="monospace" font-size="11.5" font-weight="700" fill="#0369a1" text-anchor="middle">size == 0</text>
<text x="80" y="66" font-family="sans-serif" font-size="10" font-weight="700" fill="#dc2626" text-anchor="middle">[pop() forbidden]</text>
</g>
<g class="stk-sm-state" id="stk-state-partial" transform="translate(346, 110)">
<rect width="176" height="76" rx="14" class="stk-node-rect" fill="#f0fdf4" stroke="#059669" stroke-width="2.4" />
<text x="88" y="31" font-family="sans-serif" font-size="15.5" font-weight="800" fill="#065f46" text-anchor="middle">2. Partial</text>
<text x="88" y="50" font-family="monospace" font-size="11.5" font-weight="700" fill="#047857" text-anchor="middle">0 &lt; size &lt; 3</text>
<text x="88" y="66" font-family="sans-serif" font-size="10" font-weight="700" fill="#059669" text-anchor="middle">[push &amp; pop allowed]</text>
</g>
<g class="stk-sm-state" id="stk-state-full" transform="translate(616, 110)">
<rect width="164" height="76" rx="14" class="stk-node-rect" fill="#fff7ed" stroke="#ea580c" stroke-width="2.4" />
<text x="82" y="31" font-family="sans-serif" font-size="15.5" font-weight="800" fill="#9a3412" text-anchor="middle">3. Full</text>
<text x="82" y="50" font-family="monospace" font-size="11.5" font-weight="700" fill="#c2410c" text-anchor="middle">size == 3 (max)</text>
<text x="82" y="66" font-family="sans-serif" font-size="10" font-weight="700" fill="#dc2626" text-anchor="middle">[push() forbidden]</text>
</g>
<g class="stk-sm-edge" id="stk-edge-e1">
<path d="M 252 130 Q 299 98, 344 130" fill="none" stroke="#0284c7" stroke-width="2.5" marker-end="url(#stk-arr-b)" />
<rect x="255" y="86" width="88" height="21" rx="5" fill="#e0f2fe" stroke="#38bdf8" stroke-width="1" />
<text x="299" y="100" font-family="monospace" font-size="10.5" font-weight="800" fill="#0369a1" text-anchor="middle">E1: push()</text>
</g>
<g class="stk-sm-edge" id="stk-edge-e2">
<path d="M 344 168 Q 299 200, 252 168" fill="none" stroke="#059669" stroke-width="2.5" marker-end="url(#stk-arr-g)" />
<rect x="241" y="191" width="116" height="21" rx="5" fill="#d1fae5" stroke="#34d399" stroke-width="1" />
<text x="299" y="205" font-family="monospace" font-size="10.5" font-weight="800" fill="#065f46" text-anchor="middle">E2: pop() [n==1]</text>
</g>
<g class="stk-sm-edge" id="stk-edge-e3">
<path d="M 404 110 C 390 52, 478 52, 464 110" fill="none" stroke="#0284c7" stroke-width="2.4" marker-end="url(#stk-arr-b)" />
<rect x="348" y="34" width="172" height="22" rx="5" fill="#eff6ff" stroke="#7dd3fc" stroke-width="1" />
<text x="434" y="49" font-family="monospace" font-size="10.5" font-weight="800" fill="#0369a1" text-anchor="middle">E3: push[n=1] / pop[n=2]</text>
</g>
<g class="stk-sm-edge" id="stk-edge-e4">
<path d="M 522 130 Q 569 98, 614 130" fill="none" stroke="#0284c7" stroke-width="2.5" marker-end="url(#stk-arr-b)" />
<rect x="511" y="86" width="116" height="21" rx="5" fill="#e0f2fe" stroke="#38bdf8" stroke-width="1" />
<text x="569" y="100" font-family="monospace" font-size="10.5" font-weight="800" fill="#0369a1" text-anchor="middle">E4: push() [n==2]</text>
</g>
<g class="stk-sm-edge" id="stk-edge-e5">
<path d="M 614 168 Q 569 200, 522 168" fill="none" stroke="#059669" stroke-width="2.5" marker-end="url(#stk-arr-g)" />
<rect x="525" y="191" width="88" height="21" rx="5" fill="#d1fae5" stroke="#34d399" stroke-width="1" />
<text x="569" y="205" font-family="monospace" font-size="10.5" font-weight="800" fill="#065f46" text-anchor="middle">E5: pop()</text>
</g>
<g class="stk-sm-edge" id="stk-edge-g1">
<path d="M 145 186 C 125 246, 215 246, 195 186" fill="none" stroke="#dc2626" stroke-width="2.4" stroke-dasharray="5 3" marker-end="url(#stk-arr-r)" />
<rect x="74" y="236" width="196" height="22" rx="5" fill="#fee2e2" stroke="#f87171" stroke-width="1.2" />
<text x="172" y="251" font-family="monospace" font-size="10.5" font-weight="800" fill="#b91c1c" text-anchor="middle">G1: pop() ➔ EmptyStackEx!</text>
</g>
<g class="stk-sm-edge" id="stk-edge-g2">
<path d="M 670 186 C 650 246, 740 246, 720 186" fill="none" stroke="#dc2626" stroke-width="2.4" stroke-dasharray="5 3" marker-end="url(#stk-arr-r)" />
<rect x="600" y="236" width="196" height="22" rx="5" fill="#fee2e2" stroke="#f87171" stroke-width="1.2" />
<text x="698" y="251" font-family="monospace" font-size="10.5" font-weight="800" fill="#b91c1c" text-anchor="middle">G2: push() ➔ StackFullEx!</text>
</g>
</svg>
</div>
<div class="stk-tc-panel" id="stk-tc-panel">
<strong>• Optimal 8-Step Sequence for 100% Transition + Guard Coverage (7 Arcs):</strong><br/>
<code>1. pop() [G1: UnderflowEx] ➔ 2. push(A) [E1: 0➔1] ➔ 3. push(B) [E3: 1➔2] ➔ 4. push(C) [E4: 2➔3 Full] ➔ 5. push(D) [G2: OverflowEx] ➔ 6. pop() [E5: 3➔2] ➔ 7. pop() [E3: 2➔1] ➔ 8. pop() [E2: 1➔0 Empty]</code>
</div>
</div>
</div>

<!--
This interactive practice challenges students to model and test a Bounded Stack (`capacity = 3`). Notice why a Bounded Stack has 3 distinct states rather than 2:
1. **Empty (`size == 0`)**: Only `push()` is valid (`E1`); calling `pop()` triggers negative guard transition `G1` (`EmptyStackException`).
2. **Partial (`0 < size < 3`)**: Both `push()` and `pop()` are valid! When `size == 1`, `push()` loops within Partial (`E3`) while `pop()` returns to Empty (`E2`). When `size == 2`, `push()` transitions to Full (`E4`) while `pop()` loops within Partial (`E3`).
3. **Full (`size == 3`)**: Only `pop()` is valid (`E5`); calling `push()` triggers negative guard transition `G2` (`StackOverflowException` / `IllegalStateException`).
-->
---
## Paradigm Shift: Example-Based (EBT) vs. Property-Based Testing (PBT) & John Hughes

<div class="content-columns">
<div class="content-text">

* **Example-Based Testing (EBT) Limits:** Hand-picked inputs (`add(2,3)==5`) suffer from confirmation bias and miss corner overflows (`0, -1, MAX_VALUE`).
* **Property-Based Testing (John Hughes, QuickCheck 2000):**
  - *"Don't write tests—specify universal properties!"*
  - **3 Automated Engines in `jqwik` (`Java` + `QuickCheck`):**
    1. **Property (`@Property`):** Declares a universal domain invariant.
    2. **Generator (`@ForAll`):** Bombards the method with **1,000 random + boundary inputs** (`0, -1, MAX_VALUE, empty lists`).
    3. **Shrinking:** Automatically binary-searches any failing input down to the **smallest minimal reproducible counterexample**!

</div>
<div class="content-figure">

<div class="name-card">
  <img src="../../img/ch07/john_hughes.jpg" alt="John Hughes" />
  <div class="name-card-caption">
    <span class="name-card-name">Prof. John Hughes</span>
    <span class="name-card-cc">Co-creator of QuickCheck (2000) / ACM Fellow</span>
  </div>
</div>

</div>
</div>

<!--
Why is Shrinking the killer feature of Property-Based Testing frameworks like Java's `jqwik`? Because when a random input fails, `jqwik` automatically runs a binary-search shrinking loop to report the smallest, simplest failing counterexample!

💡 難字與專業術語解說：
- counterexample shrinking: 測資收縮／反例極小化（當隨機大測資觸發錯誤時，PBT 框架自動透過二分搜尋刪減元素與數值，找出能重現該 Bug 之最小最簡反例的演算法）
-->
---
## 1. Property-Based Testing (PBT): Universal Invariants (`@Property` & `@ForAll`)

<div class="split64">
<div class="left">

* **Core Methodology:**
  - Replace hardcoded single-point examples (`assertEquals(5, add(2,3))`) with a **universal invariant `P(x, f(x)) == true`** tested across **1,000+ generated inputs** (`@ForAll`).
* **Example 1 — Math & Two's-Complement Overflow:**
  - Property: `Math.abs(x) >= 0` for all `int x` → <strong>Fails on `x = Integer.MIN_VALUE` (`-2147483648`)</strong>, exposing silent integer overflow!
* **Example 2 — E-Commerce Checkout Floor (`OrderDiscount`):**
  - Across 1,000 random `(Tier, CartAmount, Coupon, Points)` tuples, **`0 <= finalPay <= originalPrice`** (blocks negative-pay exploits!).
* **Example 3 — Idempotence (`f(f(x)) == f(x)`):**
  - Formatting code, normalizing URLs/paths, `String.trim()`, or applying an idempotent `PUT` update twice equals applying it once.

</div>
<div class="right">

<img src="../../img/ch07/pbt_concept_1_pbt.svg" alt="1. Property-Based Testing Universal Invariants" />

</div>
</div>

<!--
In traditional Example-Based Testing (EBT), 3 hand-picked green dots give a false sense of security while missing the boundary cliff in the corner. In Property-Based Testing (PBT), `@ForAll` bombards the function with 1,000 randomized and boundary-weighted inputs against a universal invariant shield.

💡 難字與專業術語解說：
- Property-Based Testing (PBT): 屬性基礎測試（宣告系統在所有合法輸入下皆須遵守的通用數學不變量，由框架自動產生千組隨機測資尋找反例）
- idempotence: 冪等性（對同一輸入重複執行多次運算與僅執行一次運算所得結果完全相同的性質，即 `f(f(x)) == f(x)`）
-->
---
## 2. Round-Trip Invertibility & Structural Conservation Patterns

<div class="split64">
<div class="left">

* **Core Methodology:**
  - Verify 1,000 random inputs without pre-computing answers via <strong>Round-Trip Invertibility (`f⁻¹(f(x)) == x`)</strong> or <strong>Structural Conservation (`invariant(f(x))`)</strong>.
* **Example 1 — Codecs, Crypto & Serialization Round-Trip:**
  - `decrypt(encrypt(msg, k)) == msg`, `gunzip(gzip(b)) == b`, `Base64.decode(Base64.encode(s)) == s`, or `fromJson(toJson(dto)).equals(dto)`.
* **Example 2 — List Reversal & Sorting Conservation (`jqwik`):**
  ```java
  @Property boolean reverseTwiceRestoresList(@ForAll List<Integer> xs) {
      List<Integer> copy = new ArrayList<>(xs);
      Collections.reverse(copy); Collections.reverse(copy);
      return copy.equals(xs); // 1,000 random lists verified!
  }
  ```
  - **Sorting `Y = sort(L)`:** Must preserve **`Y.size() == L.size()`** (element conservation) AND **`Y[i] <= Y[i+1]`** (monotonic order).

</div>
<div class="right">

<img src="../../img/ch07/pbt_concept_2_roundtrip.svg" alt="2. Round-Trip and Structural Conservation" />

</div>
</div>

<!--
Round-Trip testing is the gold standard for serializers, compilers, encryption, and compression engines: you generate 1,000 arbitrary objects `x`, encode them to `y`, decode `y` back, and assert that the result equals `x`.

💡 難字與專業術語解說：
- round-trip property (invertibility): 往返可逆屬性（將原始資料經正向轉換與逆向還原後，必須百分百等於原始輸入的不變量）
-->
---
## 3. Automatic Test Case Shrinking (Minimal Counterexample)

<div class="split64">
<div class="left">

* **Core Methodology:**
  - When a random input fails (e.g., `amount = 48,752` or a 500-char string), **`jqwik`'s Shrinking Engine** binary-searches down to the **smallest minimal counterexample**!
* **Example 1 — E-Commerce `$3,000` Pricing Cliff (`OrderDiscount`):**
  ```java
  @Property // Buying $100 more must never cost less!
  boolean vipMonotonic(@ForAll @IntRange(min=100, max=50000) int amt) {
      return checkout(Tier.VIP, amt) <= checkout(Tier.VIP, amt + 100);
  }
  ```
  - **Random Hit:** `amt = 48,752` fails → **Auto-Shrunk in 6 steps to `amt = 2901`** (crossing `> $3,000` jumped rebate from `$100` to `$300`, making `$3,001` cheaper than `$2,901`!).
* **Example 2 — String / JSON Parser Crash:**
  - A 600-character fuzzing crash automatically shrinks to the 2-char minimal trigger `"\\\""`.

</div>
<div class="right">

<img src="../../img/ch07/pbt_concept_3_shrinking.svg" alt="3. Automatic Test Case Shrinking" />

</div>
</div>

<!--
Without shrinking, random fuzzing gives developers a 500-element array or an arbitrary number like `48,752` that takes hours to debug. With `jqwik` Shrinking, the framework automatically narrows the failure down to `amount = 2901`, pointing directly at the `$3,000` threshold cliff!

💡 難字與專業術語解說：
- minimal counterexample: 最小反例（能觸發並重現某個軟體缺陷的最簡短、數值最小的輸入組合）
-->
---
## 4. Metamorphic Testing (MT): Solving the Oracle Problem via 2 Runs

<div class="split64">
<div class="left">

* **Core Methodology:**
  - When **no exact Oracle exists for a single run `y = f(x)`**, apply a transformation **`x' = T(x)`** and verify the **Metamorphic Relation `MR(f(x), f(x'))`** across **two executions**!
* **Example 1 — Search Engine Subset Inclusion (`y' ⊆ y`):**
  - Source run `y = search("Java")` returns `3,842` hits (unknown if exact); narrowed follow-up `y' = search("Java SQA")` MUST return a strict subset (`|y'| <= |y|`, e.g., `128 <= 3,842`).
* **Example 2 — GPS Navigation Scaling & Subpath Consistency:**
  - Doubling all road weights (`× 2`) must preserve the exact same optimal route sequence; if `A → B → C` is optimal for `route(A, C)`, then `B → C` must be optimal for `route(B, C)`.
* **Example 3 — Compiler Optimization Equivalence (`-O0` vs. `-O3`):**
  - Inserting unreachable dead code into program `P → P'` must produce identical runtime output `exec(compile(P)) == exec(compile(P'))`.

</div>
<div class="right">

<img src="../../img/ch07/pbt_concept_4_metamorphic.svg" alt="4. Metamorphic Testing Two-Run Flow" />

</div>
</div>

<!--
Notice the fundamental difference between PBT and MT: PBT checks a universal property on a single run `P(x, f(x))`, whereas Metamorphic Testing executes **two runs**—a source run `y = f(x)` and a transformed follow-up run `y' = f(T(x))`—and asserts the relational invariant `MR(y, y')`.

💡 難字與專業術語解說：
- source run vs. follow-up run: 原始執行 vs. 衍生執行（變質測試中先以基準輸入 `x` 求得 `y`，再以變換後輸入 `x' = T(x)` 求得 `y'` 以比對關係 `MR(y, y')` 的兩階段執行）
-->
---
## 5. Domain Monotonicity, Symmetry & Noise-Perturbation MRs

<div class="split64">
<div class="left">

* **Core Methodology:**
  - Design Metamorphic Relations around three domain laws: <strong>Monotonicity (directional order)</strong>, <strong>Symmetry (order invariance)</strong>, and **Noise Robustness**.
* **Example 1 — Commercial Tier & Mortgage Monotonicity:**
  - **E-Commerce:** **`pay(VIP) <= pay(REGULAR) <= pay(GUEST)`** for any identical cart.
  - **Mortgage (`LoanCalculator`):** Higher loan amount (`5M → 10M`) or Youth/Married flags must **never increase** interest rate.
* **Example 2 — Permutation Symmetry (`f(Permute(x)) == f(x)`):**
  - **Triangle:** `classify(a, b, c).equals(classify(b, c, a))`; SQL `UNION` order invariance.
* **Example 3 — Irrelevant Noise Perturbation (`f(x + noise) == f(x)`):**
  - Case/whitespace `search("  sqa ") == search("SQA")`; slight rain noise or `2°` tilt in autonomous driving vision preserves `"Pedestrian"` detection.

</div>
<div class="right">

<img src="../../img/ch07/pbt_concept_5_monotonicity.svg" alt="5. Monotonicity and Symmetry Metamorphic Relations" />

</div>
</div>

<!--
Monotonicity, Symmetry, and Noise Perturbation give QA engineers an inexhaustible supply of automated tests for financial pricing, machine learning, and computer vision without needing manual human labeling for every input!

💡 難字與專業術語解說：
- monotonicity invariant: 單調性不變量（當輸入沿特定方向遞增或會員等級提升時，輸出必須單調不減或單調不增的商業守恆律）
-->
---
## 6. Differential Testing & LLM-as-a-Judge for AI Systems

<div class="split64">
<div class="left">

* **Core Methodology:**
  - Pair **Differential Testing** (comparing multiple independent implementations on identical inputs) with **LLM-as-a-Judge** (rubric-based AI evaluation).
* **Example 1 — Cross-Implementation Differential Testing:**
  - **Compilers:** Feed identical C code to `GCC` vs. `Clang`—any divergence flags a bug!
  - **Shadow Refactoring:** Run live requests through **Legacy v1** and **Refactored v2** in parallel (`assertEquals(v1(x), v2(x))`).
* **Example 2 — Cross-Model AI Regression (`Baseline v1` vs. `Candidate v2`):**
  - Feed prompts `x` into `Model A(x)` and `Model B(x)`; flag semantic drops (`Sim < 0.85`).
* **Example 3 — LLM-as-a-Judge Quality Gate (`Score >= 0.90`):**
  - Grade RAG/Agent outputs on **Faithfulness** (zero hallucination), **Answer Relevance**, and **Safety Guardrails** (zero prompt injection / PII leak).

</div>
<div class="right">

<img src="../../img/ch07/pbt_concept_6_differential.svg" alt="6. Differential Testing and LLM-as-a-Judge" />

</div>
</div>

<!--
In industrial practice at AWS, Volvo, and Stripe, teams follow the **80/20 Golden Ratio**: 80% Example-Based Testing (BVA/EP/Pairwise) for deterministic business rules, combined with 20% Property-Based, Metamorphic, Differential, and LLM-as-a-Judge testing for complex and AI-driven subsystems.

💡 難字與專業術語解說：
- differential testing: 差分測試（將相同測試輸入同時餵給多個獨立實作或新舊版本模型，藉由比對輸出差異來自動揭露異常的技術）
- LLM-as-a-Judge: 大型語言模型裁判（以高階推理模型依據結構化評分規準自動檢驗生成式 AI 輸出之忠實度、相關性與安全性的評測架構）
-->
---
<!-- _class: title-image-slide -->

## Synthesis: 6 Core Pillars of Property-Based & Metamorphic Testing

<div class="image-wrapper">
  <img src="../../img/ch07/pbt_mt_concept_thumbnails.svg" alt="6 Core Concepts of Property-Based Testing and Metamorphic Testing" />
</div>

<!--
This synthesis panorama brings together all six pillars we just explored:
1. **Property-Based Testing (PBT)** (`@Property` + `@ForAll` 1,000 random trials)
2. **Round-Trip & Structural Conservation** (`decode(encode(x)) == x`, `size(sort(L)) == size(L)`)
3. **Automatic Test Case Shrinking** (binary-searching failures down to the minimal counterexample `amount = 2901`)
4. **Metamorphic Testing (MT)** (verifying 2-run transformation relations `MR(f(x), f(T(x)))`)
5. **Monotonicity & Symmetry MRs** (`pay(VIP) <= pay(REG) <= pay(GUEST)`, permutation/noise invariance)
6. **Differential Testing & LLM-as-a-Judge** (cross-version comparison and rubric-based AI quality gates)
-->
---
<!-- id: ase-ch07-ccq3 -->
## Concept Check Question 3: Combinatorial Testing

<div class="ccq-columns">
<div class="ccq-text">

A cloud deployment dashboard has **10 configuration parameters**, each offering **3 possible settings**. Exhaustive testing requires 3<sup>10</sup> = 59,049 test cases. Why do engineers apply **Pairwise (All-Pairs) Testing** here?

- **A.** It guarantees 100% white-box path coverage across all nested loops by testing only 10 cases.
- **B.** It covers every possible pair of values between any two parameters, catching most interaction bugs with ~15–20 tests.
- **C.** It eliminates the need for expected outputs (Test Oracles) by converting all parameters into binary flags.
- **D.** It restricts testing to a single variable at a time while holding the other 9 variables at fixed nominal constants.

</div>
<div class="ccq-logo">
  <a href="https://nlhsueh.github.io/nickedupocket/#/student/ase-ch07-ccq3" target="_blank"><img src="../../img/ch07/ase-ch07-ccq3.png" alt="QR Code" /></a>
</div>
</div>

<!--
Let's review Concept Check Question 3 on Combinatorial Pairwise Testing.
-->

---
## Concept Check Question 3: Answer & Explanation

- **Correct Answer: B**
- **Explanation:**
  - Empirical studies by NIST confirm that 67% to 93% of software defects are triggered by single parameters or **2-way interactions** between two parameters.
  - **Pairwise (All-Pairs) Testing** uses heuristic algorithms (like IPO + Greedy) to guarantee that every possible value pair across any two parameters appears in at least one test case—compressing 59,049 combinations down to roughly 15–20 tests.
  - *Why others are incorrect:* Option A confuses black-box combinatorial testing with white-box path coverage. Option C is false because pairwise generators only produce test inputs, still requiring an Oracle (invariant or `@CsvSource`). Option D describes `4n + 1` single-fault BVA, not pairwise coverage.

<!--
The correct answer is **B**.
-->
---
## 📝 7.4 Essay Follow-Up: Food Delivery Fee Engine (Pairwise & PBT)

<div class="sp-essay-hero">
<div class="sp-essay-visual">
<img src="../../img/ch07/food_delivery_badge.svg" alt="FoodExpress Delivery Fee Engine" />
</div>
<div class="sp-prose-spec">
<div class="sp-prose-header"><span class="sp-prose-badge">7.4 Follow-Up</span><span>From 36 Strong-EP Combinations to Pairwise &amp; Property-Based Testing</span></div>
<p>In Section 7.3, we induced <strong>4 valid input factors</strong> from the FoodExpress narrative: <code>subtotal</code> (<strong>3 tiers</strong>: <code>100..299</code>, <code>300..799</code>, <code>800..10000</code>), <code>distanceKm</code> (<strong>3 zones</strong>: <code>1..3</code>, <code>4..8</code>, <code>9..15</code>), <code>memberTier</code> (<strong>2 levels</strong>: <code>NONE, VIP</code>), and <code>isRainyPeak</code> (<strong>2 states</strong>: <code>false, true</code>).</p>
<p>Full Strong EP requires <strong>3 × 3 × 2 × 2 = 36</strong> valid combinations, whereas Weak EP (<strong>3 tests</strong>) misses 2-way feature interactions (e.g., whether <code>VIP</code> base-fee waiver &amp; 20% discount interact properly with <code>Zone 3</code> distance surcharges and the <strong>NT$ 250 cap</strong>). Now apply <strong>Pairwise (2-way) Testing</strong> and <strong><code>jqwik</code> Property-Based Testing (PBT)</strong>!</p>
</div>
</div>

<div class="sp-essay-grid-2col" id="sp-essay-food-74">
<div class="sp-essay-card">
<div class="sp-essay-q">
<strong>Essay Task 1: Pairwise (All-Pairs) Compression &amp; Oracle</strong> — For this <code>3 × 3 × 2 × 2</code> domain, derive the minimum 2-way Pairwise size, construct a 9-row table, and solve the Oracle problem.
</div>
<div class="sp-essay-toggle">[Reveal] Click to Reveal Pairwise Design (36 → 9 Tests)</div>
<div class="sp-essay-ans">
• <strong>Lower Bound (<code>36 → 9</code> tests, 75% reduction):</strong> Largest pair is <code>subtotal(3) × distanceKm(3) = 9</code> rows.<br/>
• <strong>9-Row Matrix:</strong> <code>(200,2,NONE,F→$60)</code>, <code>(200,5,VIP,T→$88)</code>, <code>(200,10,NONE,T→$180)</code>, <code>(500,2,VIP,T→$24)</code>, <code>(500,5,NONE,F→$55)</code>, <code>(500,10,VIP,F→$72)</code>, <code>(1200,2,NONE,T→$30)</code>, <code>(1200,5,NONE,T→$50)</code>, <code>(1200,10,VIP,F→$72)</code>.<br/>
• <strong>2-Stage Oracle:</strong> Generate 9 rows via <code>AllPairs4J</code>, then fill exact fees in JUnit 5 <code>@CsvSource</code>!
</div>
</div>
<div class="sp-essay-card card-pbt">
<div class="sp-essay-q">
<strong>Essay Task 2: Property-Based Testing (<code>jqwik</code> Invariants)</strong> — Formulate 3 universal <code>@Property</code> relations across 1,000 random valid orders <code>@ForAll(100..10000) sub, @ForAll(1..15) d, @ForAll m, @ForAll r</code>.
</div>
<div class="sp-essay-toggle">[Reveal] Click to Reveal 3 Universal PBT Properties</div>
<div class="sp-essay-ans">
• <strong>P1 (Global Clamp):</strong> <code>0 &lt;= calcFee(sub, d, m, r) &lt;= 250</code> for all valid tuples.<br/>
• <strong>P2 (Subtotal &amp; VIP Monotonicity):</strong> <code>calcFee(sub + 1, d, m, r) &lt;= calcFee(sub, d, m, r)</code> and <code>calcFee(sub, d, VIP, r) &lt;= calcFee(sub, d, NONE, r)</code>.<br/>
• <strong>P3 (Distance &amp; Surge Non-Decreasing):</strong> <code>calcFee(sub, d + 1, m, r) &gt;= calcFee(sub, d, m, r)</code> and <code>calcFee(sub, d, m, true) &gt;= calcFee(sub, d, m, false)</code>!
</div>
</div>
</div>

<!--
In Section 7.4, we follow up on the exact same Food Delivery Fee narrative introduced in Section 7.3. Task 1 demonstrates how Pairwise testing compresses the 36 Strong EP combinations (`3 x 3 x 2 x 2`) down to an orthogonal 9-row suite covering 100% of 2-way parameter interactions. Task 2 shows how Property-Based Testing (`jqwik`) verifies 1,000 random orders using universal range clamps and metamorphic monotonicity laws without needing hardcoded oracle outputs.
-->
---
## 🧩 7.4 Interactive Matching Game: FoodExpress PBT & MT Strategies

<div class="pbtm-stage" id="pbt-match-game">
<div class="pbtm-board" id="pbtm-board">
<div class="pbtm-col-left" id="pbtm-col-left">
<div class="pbtm-item-left is-active" data-skey="shrinking" data-color="#0284c7">
<div style="flex: 1;"><strong>1.</strong> A random test fails at <code>(sub=4852, dist=14, VIP, true)</code>; <code>jqwik</code> binary-searches down to <strong><code>(sub=300, dist=9, VIP, false)</code></strong> to pinpoint the exact off-by-one cliff.</div>
<span class="pbtm-port" style="border-color: #0284c7; color: #0284c7;">1</span>
</div>
<div class="pbtm-item-left" data-skey="roundtrip" data-color="#059669">
<div style="flex: 1;"><strong>2.</strong> Serializing a FoodExpress receipt to JSON and parsing it back yields the exact fee (<code>fromJson(toJson(r)).fee == r.fee</code>), and applying a <code>VIP</code> coupon twice equals applying it once.</div>
<span class="pbtm-port" style="border-color: #059669; color: #059669;">2</span>
</div>
<div class="pbtm-item-left" data-skey="monotonic" data-color="#d97706">
<div style="flex: 1;"><strong>3.</strong> Adding food or upgrading to <code>VIP</code> must <strong>never increase</strong> delivery fee (<code>calcFee(sub+50, d, m, r) &lt;= calcFee(sub, d, m, r)</code>), while extra distance never decreases it.</div>
<span class="pbtm-port" style="border-color: #d97706; color: #d97706;">3</span>
</div>
<div class="pbtm-item-left" data-skey="differential" data-color="#7c3aed">
<div style="flex: 1;"><strong>4.</strong> Feed 1,000 live checkout requests simultaneously into <strong>Legacy Fee Engine v1</strong> and <strong>Refactored Microservice v2</strong>, flagging any mismatch (<code>v1(x) != v2(x)</code>).</div>
<span class="pbtm-port" style="border-color: #7c3aed; color: #7c3aed;">4</span>
</div>
<div class="pbtm-item-left" data-skey="clamp" data-color="#e11d48">
<div style="flex: 1;"><strong>5.</strong> For any generated <code>@ForAll(100..10000) sub, @ForAll(1..15) d, @ForAll m, @ForAll r</code>, assert that <strong><code>0 &lt;= calcFee(sub, d, m, r) &lt;= 250</code></strong> holds without exception.</div>
<span class="pbtm-port" style="border-color: #e11d48; color: #e11d48;">5</span>
</div>
<div class="pbtm-item-left" data-skey="symmetry" data-color="#0d9488">
<div style="flex: 1;"><strong>6.</strong> Reordering cart items <code>[Burger, Fries, Cola]</code> vs. <code>[Cola, Burger, Fries]</code> (same subtotal) or adding trailing whitespace to promo codes yields the exact same fee.</div>
<span class="pbtm-port" style="border-color: #0d9488; color: #0d9488;">6</span>
</div>
</div>
<svg xmlns="http://www.w3.org/2000/svg" class="pbtm-svg-canvas" id="pbtm-svg-lines"></svg>
<div class="pbtm-col-right" id="pbtm-col-right">
<div class="pbtm-item-right" data-tkey="clamp">
<span class="pbtm-port">•</span>
<div style="flex: 1;"><span class="pbtm-label">Universal Range Invariant</span><span class="pbtm-sub">1,000 random <code>@ForAll</code> trials without oracle</span></div>
</div>
<div class="pbtm-item-right" data-tkey="roundtrip">
<span class="pbtm-port">•</span>
<div style="flex: 1;"><span class="pbtm-label">Round-Trip &amp; Idempotence</span><span class="pbtm-sub"><code>decode(encode(x)) == x</code> &amp; repeat stability</span></div>
</div>
<div class="pbtm-item-right" data-tkey="shrinking">
<span class="pbtm-port">•</span>
<div style="flex: 1;"><span class="pbtm-label">Automatic Test Case Shrinking</span><span class="pbtm-sub">Isolate minimal failing boundary seed</span></div>
</div>
<div class="pbtm-item-right" data-tkey="monotonic">
<span class="pbtm-port">•</span>
<div style="flex: 1;"><span class="pbtm-label">Monotonicity Metamorphic (MR)</span><span class="pbtm-sub">Directional 2-run anti-cliff inequality</span></div>
</div>
<div class="pbtm-item-right" data-tkey="symmetry">
<span class="pbtm-port">•</span>
<div style="flex: 1;"><span class="pbtm-label">Permutation Symmetry (MR)</span><span class="pbtm-sub">Order &amp; irrelevant noise invariance</span></div>
</div>
<div class="pbtm-item-right" data-tkey="differential">
<span class="pbtm-port">•</span>
<div style="flex: 1;"><span class="pbtm-label">Differential Shadow Testing</span><span class="pbtm-sub">Cross-version consensus oracle</span></div>
</div>
</div>
</div>
<div class="pbtm-footer">
<div class="sp-btn-group">
<button type="button" class="sp-btn" id="pbtm-btn-submit">Submit &amp; Check Score</button>
<button type="button" class="sp-btn sp-btn-reset" id="pbtm-btn-reset">↺ Shuffle &amp; Play Again</button>
</div>
<div class="sp-score-msg" id="pbtm-score-msg">Click a FoodExpress Scenario on the Left (1–6), then click its matching PBT / MT Strategy on the Right to draw a line! (0 / 6 linked)</div>
</div>
</div>

<!--
This interactive Connect-the-Lines matching quiz on Slide 82 reinforces the 6 Property-Based and Metamorphic Testing strategies from Section 7.4 by having students link each strategy on the left (Universal Range Invariant, Round-Trip & Idempotence, Automatic Test Case Shrinking, Monotonicity MR, Permutation Symmetry MR, and Differential Shadow Testing) to its concrete FoodExpress Delivery Fee verification scenario on the right.
-->
---
<!-- _class: lead -->
<!-- header: '7.5 White-Box & Mutation Testing' -->

# **7.5 White-Box Structural Coverage & Mutation Testing**

> "From basic statement execution up to Boeing and NASA's avionics-grade MC/DC standard—and onward to Mutation Testing that tests the test suite itself."

<!--
We now open the glass box in Section 7.5: White-Box Structural Coverage and Mutation Testing (integrating SQA Chapter 6: Sections 6.1 and 6.4).

💡 難字與專業術語解說：
- structural coverage criteria: 結構化涵蓋度準則（依據原始碼之陳述句、分支、條件或路徑被測試集執行之比例，量化評估測試充分性的指標體系）
-->
---
## White-Box Philosophy & The 4-Quadrant Spec-vs-Code Blind Spot Matrix

<div class="card-deck">

> Software defects hide in the gap between <strong>Specification (S)</strong> and <strong>Implementation (P)</strong>—requiring a hybrid **Black-Box First → White-Box Diagnosis** workflow.

<div class="two-columns">
<div class="card" data-marpit-fragment>

### 4-Quadrant Spec vs. Implementation Matrix
| Quadrant Scenario | Spec? | Code? | Black-Box Only | White-Box Only |
| :--- | :---: | :---: | :---: | :---: |
| **1. Normal Feature** | Yes | Yes | Verified | Covered |
| **2. Missing Req** | **Yes** | **No** | **Catches!** | **Blind at 100%!** |
| **3. Extra/Trojan** | **No** | **Yes** | **Blind!** | **Red lines expose!** |
| **4. Boundary Quirk** | Yes | Buggy | Easy to miss | **MC/DC & Mutation!** |

</div>
<div class="card" data-marpit-fragment>

### Hybrid 3-Step Engineering Strategy
- **Step 1: Black-Box Baseline First (EP / BVA / Pairwise):**
  - Derive baseline functional and boundary tests directly from the SRS to catch <strong>Missing Requirements (Quadrant 2)</strong>.
- **Step 2: White-Box Coverage Microscope (JaCoCo):**
  - Run the black-box suite under bytecode instrumentation and inspect <strong>red (uncovered)</strong> and <strong>yellow (partially covered)</strong> branches (**Quadrant 3 & 4**).
- **Step 3: Reverse Supplementation or Dead-Code Removal:**
  - If an uncovered branch is valid domain logic → **add a white-box test case**; if it is mathematically unreachable → **delete the dead code**!

</div>
</div>
</div>

<!--
Black-box specification testing catches Missing Requirements (Quadrant 2), while white-box coverage instrumentation catches Extra/Trojan Code (Quadrant 3) and boundary implementation quirks (Quadrant 4).

💡 難字與專業術語解說：
- missing requirement blind spot: 遺漏需求盲區（規格書有要求但工程師忘記實作的功能，白箱測試即使達 100% 覆蓋率也完全無法察覺）
-->
---
## White-Box Coverage Subsumption Hierarchy

<div class="split73">
<div class="left">

* **Classic Double-Decision Benchmark Program:**
  ```java
  1: input A, B, X
  2: if (A > 1) and (B == 0) then   // Decision D1 (C1: A>1, C2: B==0)
  3:     Y = A
  4: if (A == 2) or (X > 1) then    // Decision D2 (C3: A==2, C4: X>1)
  5:     Y = X
  6: print Y
  ```
  - Contains <strong>2 Decisions (`D1, D2`)</strong>, <strong>4 Atomic Conditions (`C1..C4`)</strong>, and <strong>4 Control-Flow Paths (`a-c-e`, `a-c-d`, `a-b-e`, `a-b-d`)</strong>.
* **Two Parallel Subsumption Axes (`A → B` means `100% A` guarantees `100% B`):**
  - **Logic-Condition Axis:** <strong>Multiple Condition (MCC, `2`<sup>`n`</sup>)</strong> → <strong>MC/DC (`n + 1`)</strong> → <strong>Branch/Condition (B/CC)</strong> → <strong>BC &amp; CC</strong> → <strong>SC</strong>.
  - **Control-Flow Path Axis:** <strong>All-Paths Coverage</strong> → <strong>Branch Coverage (BC)</strong> → <strong>Statement Coverage (SC)</strong> (⚠️ All-Paths does **NOT** subsume MCC; under non-short-circuit evaluation, CC and BC are also incomparable!).

</div>
<div class="right">

<img src="../../img/ch07/coverage_subsumption_hierarchy.svg" alt="White-Box Coverage Subsumption Hierarchy" />

</div>
</div>

<!--
We use this 6-line benchmark program and its Control Flow Graph on the right to compare Statement, Branch, Condition, MCC, Path, and MC/DC coverage.

💡 難字與專業術語解說：
- subsumption hierarchy: 涵蓋包含階層（若覆蓋準則 A 嚴格包含準則 B，代表任何達到 100% A 的測試集必然同時達到 100% B）
-->
---
## Interactive White-Box Coverage Explorer: SC, BC, CC, MC/DC & Path

<div class="wbc-interactive-stage" id="wbc-explorer">
<div class="wbc-nav-toolbar">
  <button type="button" class="wbc-mode-btn is-active" data-wbc="sc">1. Statement (SC100)</button>
  <button type="button" class="wbc-mode-btn" data-wbc="bc">2. Branch (BC100)</button>
  <button type="button" class="wbc-mode-btn" data-wbc="cc">3. CC100 Paradox (BC=50%)</button>
  <button type="button" class="wbc-mode-btn" data-wbc="bcc">4. Branch/Cond (B/CC100)</button>
  <button type="button" class="wbc-mode-btn" data-wbc="mcdc">5. Avionics MC/DC (n+1)</button>
  <button type="button" class="wbc-mode-btn" data-wbc="path">6. All-Path (100%)</button>
</div>

<div class="wbc-content-grid">
<div class="wbc-left-card">
  <div class="wbc-code-cfg-row">
    <div class="wbc-code-panel">
      <div class="wbc-code-line" data-line="1"><span>1: input A, B, X</span><span class="wbc-cond-chip" id="wbc-l1-tag">Entry</span></div>
      <div class="wbc-code-line" data-line="2"><span>2: if (A&gt;1) and (B==0)</span><span><span class="wbc-cond-chip" id="wbc-c1-chip">C1:--</span><span class="wbc-cond-chip" id="wbc-c2-chip">C2:--</span></span></div>
      <div class="wbc-code-line" data-line="3"><span>3: &nbsp;&nbsp;&nbsp;&nbsp;Y = A</span><span class="wbc-cond-chip" id="wbc-ec-chip">Edge c</span></div>
      <div class="wbc-code-line" data-line="4"><span>4: if (A==2) or (X&gt;1)</span><span><span class="wbc-cond-chip" id="wbc-c3-chip">C3:--</span><span class="wbc-cond-chip" id="wbc-c4-chip">C4:--</span></span></div>
      <div class="wbc-code-line" data-line="5"><span>5: &nbsp;&nbsp;&nbsp;&nbsp;Y = X</span><span class="wbc-cond-chip" id="wbc-ee-chip">Edge e</span></div>
      <div class="wbc-code-line" data-line="6"><span>6: print Y</span><span class="wbc-cond-chip" id="wbc-l6-tag">Exit</span></div>
    </div>
    <div class="wbc-cfg-panel">
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 230 205" width="100%" height="100%">
<defs>
<marker id="wbc-arr-on" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M 0 1 L 9 5 L 0 9 z" fill="#16a34a"/></marker>
<marker id="wbc-arr-off" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M 0 1 L 9 5 L 0 9 z" fill="#cbd5e1"/></marker>
</defs>
<path id="wbc-edge-a" d="M 115 6 L 115 24" stroke="#16a34a" stroke-width="2.6" fill="none" marker-end="url(#wbc-arr-on)"/>
<text x="123" y="18" font-size="9.5" font-weight="800" fill="#0f172a">a</text>
<polygon id="wbc-node-d1" points="115,25 168,45 115,65 62,45" fill="#eff6ff" stroke="#0284c7" stroke-width="2"/>
<text x="115" y="48" font-size="9.5" font-weight="800" fill="#0b3c5d" text-anchor="middle">D1: C1 ∧ C2</text>
<path id="wbc-edge-c" d="M 168 45 L 195 45 L 195 75 L 115 103" stroke="#cbd5e1" stroke-width="2.4" fill="none" marker-end="url(#wbc-arr-off)"/>
<rect x="166" y="54" width="54" height="22" rx="4" fill="#f0fdf4" stroke="#16a34a" stroke-width="1.4" id="wbc-node-l3"/>
<text x="193" y="68" font-size="9" font-weight="800" fill="#166534" text-anchor="middle">L3: Y=A</text>
<text x="180" y="39" font-size="9" font-weight="800" fill="#15803d">c (T)</text>
<path id="wbc-edge-b" d="M 62 45 L 36 45 L 36 86 L 115 103" stroke="#cbd5e1" stroke-width="2.4" fill="none" marker-end="url(#wbc-arr-off)"/>
<text x="26" y="68" font-size="9" font-weight="800" fill="#be123c">b (F)</text>
<polygon id="wbc-node-d2" points="115,105 168,125 115,145 62,125" fill="#eff6ff" stroke="#0284c7" stroke-width="2"/>
<text x="115" y="128" font-size="9.5" font-weight="800" fill="#0b3c5d" text-anchor="middle">D2: C3 ∨ C4</text>
<path id="wbc-edge-e" d="M 168 125 L 195 125 L 195 155 L 115 182" stroke="#cbd5e1" stroke-width="2.4" fill="none" marker-end="url(#wbc-arr-off)"/>
<rect x="166" y="134" width="54" height="22" rx="4" fill="#f0fdf4" stroke="#16a34a" stroke-width="1.4" id="wbc-node-l5"/>
<text x="193" y="148" font-size="9" font-weight="800" fill="#166534" text-anchor="middle">L5: Y=X</text>
<text x="180" y="119" font-size="9" font-weight="800" fill="#15803d">e (T)</text>
<path id="wbc-edge-d" d="M 62 125 L 36 125 L 36 166 L 115 182" stroke="#cbd5e1" stroke-width="2.4" fill="none" marker-end="url(#wbc-arr-off)"/>
<text x="26" y="148" font-size="9" font-weight="800" fill="#be123c">d (F)</text>
<rect x="78" y="182" width="74" height="19" rx="4" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.5"/>
<text x="115" y="195" font-size="9.5" font-weight="800" fill="#0369a1" text-anchor="middle">L6: print Y</text>
</svg>
    </div>
  </div>

  <div class="wbc-tc-section">
    <div class="wbc-tc-header">
      <span>Click Presets Above or Toggle Individual Test Vectors <code>(A, B, X)</code> Below:</span>
      <span id="wbc-active-tc-count" style="color: #0284c7;">Active: 1 Test</span>
    </div>
    <div class="wbc-tc-grid">
      <div class="wbc-tc-pill is-active" data-tc="t1"><span>t₁(2, 0, 3)</span><span class="wbc-tc-tag">a-c-e</span></div>
      <div class="wbc-tc-pill" data-tc="t2"><span>t₂(1, 1, 1)</span><span class="wbc-tc-tag">a-b-d</span></div>
      <div class="wbc-tc-pill" data-tc="t3"><span>t₃(2, 1, 1)</span><span class="wbc-tc-tag">a-b-e</span></div>
      <div class="wbc-tc-pill" data-tc="t4"><span>t₄(1, 0, 2)</span><span class="wbc-tc-tag">a-b-e</span></div>
      <div class="wbc-tc-pill" data-tc="t5"><span>t₅(3, 0, 1)</span><span class="wbc-tc-tag">a-c-d</span></div>
      <div class="wbc-tc-pill" data-tc="t6"><span>t₆(3, 1, 1)</span><span class="wbc-tc-tag">a-b-d</span></div>
    </div>
  </div>

  <div class="wbc-meters-box">
    <div class="wbc-meter-row"><span>1. Statement (SC)</span><div class="wbc-bar-bg"><div class="wbc-bar-fill" id="wbc-bar-sc"></div></div><span class="wbc-meter-val" id="wbc-val-sc">6/6 (100%)</span></div>
    <div class="wbc-meter-row"><span>2. Branch (BC)</span><div class="wbc-bar-bg"><div class="wbc-bar-fill" id="wbc-bar-bc"></div></div><span class="wbc-meter-val" id="wbc-val-bc">2/4 (50%)</span></div>
    <div class="wbc-meter-row"><span>3. Condition (CC)</span><div class="wbc-bar-bg"><div class="wbc-bar-fill" id="wbc-bar-cc"></div></div><span class="wbc-meter-val" id="wbc-val-cc">4/8 (50%)</span></div>
    <div class="wbc-meter-row"><span>4. MC/DC Pairs</span><div class="wbc-bar-bg"><div class="wbc-bar-fill" id="wbc-bar-mcdc"></div></div><span class="wbc-meter-val" id="wbc-val-mcdc">0/4 (0%)</span></div>
    <div class="wbc-meter-row"><span>5. Path Coverage</span><div class="wbc-bar-bg"><div class="wbc-bar-fill" id="wbc-bar-path"></div></div><span class="wbc-meter-val" id="wbc-val-path">1/4 (25%)</span></div>
  </div>
</div>

<div class="wbc-right-card">
  <div>
    <span class="ep-badge-pill ep-badge-green" id="wbc-mode-badge">Weakest Baseline • 1 Test Case</span>
    <h3 class="ep-title-text" id="wbc-mode-title" style="font-size: 17px; margin-top: 2px;">1. Statement Coverage (SC = 100%)</h3>
  </div>
  <div class="ep-stats-row" style="margin: 6px 0;">
    <div class="ep-stat-box" style="padding: 6px 10px;">
      <div class="ep-stat-label">Criterion Target</div>
      <div class="ep-stat-val" id="wbc-stat-formula" style="font-size: 16px;">Every Line Executed</div>
    </div>
    <div class="ep-stat-box" style="padding: 6px 10px;">
      <div class="ep-stat-label">Active Paths</div>
      <div class="ep-stat-val" id="wbc-stat-paths" style="font-size: 16px;">a-c-e (1/4)</div>
    </div>
  </div>
  <ul class="ep-details-list" id="wbc-details-list" style="font-size: 12.6px; line-height: 1.42; flex: 1;">
    <li><strong>How 1 Test Hits 100% SC:</strong> <code>t₁(2, 0, 3)</code> makes <code>D1=True</code> (runs Line 3) and <code>D2=True</code> (runs Line 5), turning all 6 lines green!</li>
    <li><strong>Why SC100 Is Dangerously Weak:</strong> Edges <code>b</code> and <code>d</code> (the <code>False</code> branches) remain completely untested (<strong>BC = 50%</strong>).</li>
    <li><strong>Hidden Bug Blind Spot:</strong> If Line 3 had a bug (<code>Y = 999</code>), Line 5 immediately overwrites <code>Y = X</code> along path <code>a-c-e</code>, masking the defect!</li>
  </ul>
  <div id="wbc-diag-banner" style="padding: 7px 10px; border-radius: 8px; background: #fffbeb; border: 1.4px solid #f59e0b; color: #92400e; font-size: 11.8px; font-weight: 700; line-height: 1.35;">
    💡 Diagnostic Tip: Click "2. Branch (BC100)" or "3. CC100 Paradox" above to see how Condition and Branch coverage diverge!
  </div>
</div>
</div>
</div>

<!--
This interactive White-Box Coverage Explorer lets students click through all 6 structural coverage criteria (Statement SC, Branch BC, Condition CC Paradox, Branch/Condition B/CC, Avionics MC/DC, and All-Path Coverage) or manually toggle individual test vectors `t1..t6` to watch the code lines, CFG edges (`a, b, c, d, e`), atomic condition truth badges (`C1..C4`), and live coverage progress bars update in real time.

💡 難字與專業術語解說：
- Control Flow Graph (CFG) edge activation: 控制流圖邊激活（當測試案例實際走過決策節點的 True 或 False 分支時，將對應控制流邊點亮標記為已涵蓋的動態追蹤機制）
-->
---
## Statement Coverage and Branch/Decision Coverage

<div class="card-deck">

> **100% Statement Coverage** is the weakest baseline (achievable in 1 test case here!), whereas **100% Branch Coverage** requires every decision to evaluate to both `True` and `False`.

<div class="two-columns">
<div class="card" data-marpit-fragment>

### Statement Coverage (`SC100` in Just 1 Test!)
- **Goal:** Execute every executable statement (Lines `1..6`) at least once.
- **Single Test Case:** **`t1 = (A=2, B=0, X=3)`**
  - Line 2: `(2 > 1) and (0 == 0)` is `True` → executes Line 3 (`Y = 2`).
  - Line 4: `(2 == 2) or (3 > 1)` is `True` → executes Line 5 (`Y = 3`).
  - **Result:** 100% Statement Coverage (`6/6` lines)!
- **Why `SC100` is Dangerously Weak:**
  - Even at `100% SC`, `(2, 0, 3)` **completely misses** if:
    1. Line 2 `and` was mistyped as `or`;
    2. Line 3 `Y = A` was mistyped as `Y = 999` (overwritten by Line 5!);
    3. Never tests the `False` branches (`b` and `d`)!

</div>
<div class="card" data-marpit-fragment>

### Branch / Decision Coverage (`BC100` in 2 Tests)
- **Goal:** Every decision (`D1` and `D2`) must take its **`True` branch** and its **`False` branch** at least once (covers all edges `a, b, c, d, e`).

| Test Case `(A, B, X)` | `D1: (A>1) AND (B==0)` | `D2: (A==2) OR (X>1)` | CFG Path |
| :---: | :---: | :---: | :---: |
| **`t1 = (3, 0, 3)`** | **`True`** (edge `c`) | **`True`** (edge `e`) | `a → c → e` |
| **`t2 = (3, 1, 1)`** | **`False`** (edge `b`) | **`False`** (edge `d`) | `a → b → d` |

- **Remaining Blind Spot of `BC100`:**
  - Across `t1=(3,0,3)` and `t2=(3,1,1)`, atomic condition `C1 (A > 1)` is **always `True`** (`3 > 1`), and `C3 (A == 2)` is **always `False`** (`3 != 2`)!

</div>
</div>
</div>

<!--
100% Branch Coverage strictly subsumes 100% Statement Coverage, yet even 100% Branch Coverage can leave individual atomic conditions inside a compound `if` stuck at a single truth value.

💡 難字與專業術語解說：
- Statement Coverage vs. Branch Coverage: 敘述涵蓋度 vs. 分支涵蓋度（僅要求每行指令執行一次 vs. 要求每個決策判斷的真假分支走向皆被執行）
-->
---
## Condition Coverage (CC)

<div class="card-deck">

> <strong>Condition Coverage (CC)</strong> requires every atomic boolean condition (`C`<sub>`i`</sub>) to evaluate to both `True` and `False`.

<div class="two-columns">
<div class="card" data-marpit-fragment>

### The CC vs. BC Paradox (`100% CC ≠ 100% BC`)
- Consider `if (p && q)` under **non-short-circuit** evaluation:

| Test Case | Atomic `p` | Atomic `q` | Whole Decision `p && q` |
| :---: | :---: | :---: | :---: |
| **`t1`** | **`True`** | **`False`** | **`False`** |
| **`t2`** | **`False`** | **`True`** | **`False`** |

- Atomic condition `p` hits `{T, F}` (100%) and `q` hits `{F, T}` (100%) → **100% Condition Coverage**!
- Yet the overall decision `p && q` is **always `False`** → **only 50% Branch Coverage** (`if`-body never executes)!
- **Branch/Condition Coverage (B/CC):** Combines both criteria (`100% CC + 100% BC`).

</div>
<div class="card" data-marpit-fragment>

### Short-Circuit Evaluation & JaCoCo's 75% Yellow Diamond
- **Short-Circuit Rule (`&&`, `||` in Java/C/Python):**
  - In `if (p && q)`, `p == False` **skips evaluating `q`** (`q` is unexecuted, not `True`)!
  - Testing `q ∈ {T, F}` requires `p = True`, forcing `p && q` to take both `T` and `F` (**3 tests: `(T,F), (F,x), (T,T)`**).
- **Why JaCoCo Shows a Yellow Diamond (`3/4 = 75%`):**
  - `if (A && B)` compiles into **2 bytecode jumps (`IFEQ A`, `IFEQ B`) = 4 branches**.
  - Testing only `(T,T)` and `(F,x)` covers `3/4` branches (missing `(T,F)` → **75% Yellow Diamond**)!
  - **Key Takeaway:** Under short-circuit `&&` / `||`, **JaCoCo Branch Coverage = Short-Circuit CC (B/CC)**—stronger than pure BC, weaker than MC/DC.

</div>
</div>
</div>

<!--
At the JVM bytecode level, `if (A && B)` compiles into two conditional jump instructions (4 bytecode branches), explaining why JaCoCo shows a 75% yellow diamond until `(A=True, B=False)` is also tested.

💡 難字與專業術語解說：
- short-circuit evaluation: 短路求值（在 `A && B` 中若 `A` 為 False，或在 `A || B` 中若 `A` 為 True，程式直接略過不計算右式 `B` 的求值機制）
-->
---
## Branch/Condition Walkthrough

<div class="card-deck">

> Under **non-short-circuit** evaluation, `CC100` and `BC100` are incomparable; under **short-circuit (`&&`, JaCoCo)**, **`100% CC` strictly implies `100% BC` (`CC100 ⇒ BC100`)**!

<div class="two-columns">
<div class="card" data-marpit-fragment>

### Target Code & `SC100`
```java
1: read(X, Y)
2: if ((X > 10) && (Y == 1))  // c1: X>10, c2: Y==1, b1: c1&&c2
3:     X = 1;
4: else if ((X - Y) < 2)      // c3 (b2): (X - Y) < 2
5:     X = 2;
6: if (Y > 10)                // c4 (b3): Y > 10
7:     X = 3;
8: print X
```
- **1. `SC100` (2 tests):** **`(11, 1)`** hits L3; **`(12, 11)`** hits L5 & L7.
- **2. Why Short-Circuit `CC100 ⇒ BC100` (JaCoCo):**
  - In Suite A `(9, 1)`, `c1 = F` **short-circuits `c2`** (`c2` is *not* evaluated as `T`), so Suite A is **not `CC100`** in JaCoCo!
  - Evaluating `c2 = T` forces `c1 = T` (`b1 = T`), so **short-circuit `CC100` guarantees `BC100` (i.e., `B/CC`)**!

</div>
<div class="card" data-marpit-fragment>

### `CC100` (Not `BC100`) vs. `BC100` (Not `CC100`)
- **Suite A (Non-short-circuit `CC100`, `b1` always `F` → fails `BC100`):**

| `X` | `Y` | `c1` | `c2` | `b1 (c1&&c2)` | `c3/b2` | `c4/b3` |
| :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| **9** | **1** | F | T *(skip in `&&`)* | **_F_** | F | F |
| **12** | **11** | T | F | **_F_** | T | T |

- **Suite B (`BC100`, but `c1` always `True` → fails `CC100`):**

| `X` | `Y` | `c1` | `c2` | `b1 (c1&&c2)` | `c3/b2` | `c4/b3` |
| :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| **13** | **1** | **_T_** | T | **T** | - | F |
| **12** | **11** | **_T_** | F | **F** | T | T |
| **12** | **2** | **_T_** | F | **F** | F | F |

</div>
</div>
</div>

<!--
This concrete walkthrough demonstrates why **Branch/Condition Coverage (B/CC)** requires satisfying both criteria simultaneously.

💡 難字與專業術語解說：
- Branch/Condition Coverage (B/CC): 分支與條件複合涵蓋度（同時要求每個原子條件皆經歷 T/F，且每個整體決策分支亦經歷 T/F 的覆蓋標準）
-->
---
## Case Study: Can We Achieve 100% Coverage on `Triangle.java`?

<div class="card-deck">

> Bytecode coverage analysis (JaCoCo) reveals when **100% Condition/Branch Coverage is mathematically impossible** due to an **infeasible dead branch**!

<div class="two-columns">
<div class="card" data-marpit-fragment>

### Challenge: Achieve 100% Coverage on `Triangle.java`
```java
public String classify(int a, int b, int c) {
    if (a <= 0 || b <= 0 || c <= 0 ||
        a + b <= c || a + c <= b || b + c <= a) return "Invalid";
    if (a == b && b == c && a == c) return "Equilateral"; // 100%?
    if (a == b || b == c || a == c) return "Isosceles";
    return "Scalene";
}
```
- **Your Task:** Design test cases `(a, b, c)` so that **every atomic condition** in `if (a == b && b == c && a == c)` evaluates to both **`True`** and **`False`** (`6 / 6` JaCoCo branches)!
- **Result in JaCoCo:** Even after testing `(3,3,3)`, `(3,3,4)`, `(3,4,3)`, `(4,3,3)`, and `(3,4,5)`, the Equilateral line stays **stuck at a Yellow Diamond (`5 / 6 = 83.3%`)**!

</div>
<div class="card" data-marpit-fragment>

### Why 100% Is Impossible: The Transitivity Trap
- **Short-Circuit Evaluation of `a == b && b == c && a == c`:**

| Sub-Condition | `True` Branch Tested By | `False` Branch Tested By |
| :---: | :---: | :---: |
| **`1. a == b`** | `(3, 3, 3)` | `(3, 4, 5)` |
| **`2. b == c`** | `(3, 3, 3)` (`a==b` is T) | `(3, 3, 4)` (`a==b` is T, `b==c` is F) |
| **`3. a == c`** | `(3, 3, 3)` (`a==b, b==c` T) | **IMPOSSIBLE! (`a==b && b==c` ⇒ `a==c`)** |

- **Mathematical Contradiction (Transitivity of Equality):**
  - Under short-circuit `&&`, the CPU only reaches the 3rd condition `a == c` when **`a == b` is `True` AND `b == c` is `True`**.
  - By transitivity (`a = b` and `b = c` → `a = c`), **`a == c` can NEVER evaluate to `False`**!
- **Engineering Fix:** Remove redundant `&& a == c` → **`if (a == b && b == c)`** immediately achieves **`100%` coverage**!

</div>
</div>
</div>

<!--
In `Triangle.java`, students are often asked to write JUnit tests to reach 100% JaCoCo branch coverage. However, on `if (a == b && b == c && a == c)`, JaCoCo reports only 5 of 6 bytecode branches covered (83.3% yellow diamond). Why? Because under short-circuit evaluation, the third condition `a == c` is only evaluated when both `a == b` and `b == c` are True—and by mathematical transitivity, `a == c` must also be True and can never be False! Removing the redundant `&& a == c` eliminates the dead branch and achieves 100% coverage.

💡 難字與專業術語解說：
- infeasible branch / dead branch: 不可行分支／死分支（因前後條件矛盾或數學遞移律限制，在任何輸入下皆不可能被觸發的邏輯分支）
- transitivity of equality: 等號遞移律（當 `a == b` 且 `b == c` 成立時，數學上必然推導出 `a == c` 恆成立的性質）
-->
---
## Multiple Condition Coverage (MCC) & MC/DC

<div class="card-deck">

> When `2`<sup>`n`</sup> **Multiple Condition Coverage** explodes exponentially, <strong>MC/DC (Modified Condition / Decision Coverage)</strong> proves every condition's independent effect in just **`n + 1` linear test cases**!

<div class="two-columns">
<div class="card" data-marpit-fragment>

### Multiple Condition Coverage (`MCC`, `2`<sup>`n`</sup>)
- **Definition (`2`<sup>`n`</sup> Truth-Table Combinations):**
  - Requires testing **all `2`<sup>`n`</sup> truth-value combinations** of the `n` atomic conditions inside each decision.
- **Benchmark Walkthrough (`n = 2` per decision):**
  - `D1 (A>1 and B==0)` and `D2 (A==2 or X>1)` each have `2`<sup>`2`</sup> `= 4` truth combinations: **`(T,T), (T,F), (F,T), (F,F)`**.
  - Achievable in 4 tests by overlapping `D1` and `D2`: **`(2,0,4), (2,1,1), (1,0,2), (1,1,1)`**.
- **The Exponential Explosion Bottleneck:**
  - An avionics/automotive decision with `n = 10` conditions requires **`2`<sup>`10`</sup> `= 1,024` tests** (`n = 20` → **1,048,576 tests**), making exhaustive MCC infeasible!

</div>
<div class="card" data-marpit-fragment>

### Modified Condition / Decision Coverage (`MC/DC`)
- **Why DO-178C Level A & ISO 26262 ASIL D Mandate MC/DC:**
  - Compresses **`2`<sup>`n`</sup>** exponential combinations down to **`n + 1` linear tests** (e.g., `n = 10`, `1,024 → 11` tests)!
- **Core Requirement — Independence Pairs:**
  - Every atomic condition **`C`<sub>`i`</sub>** must have a test pair `(Test X, Test Y)` where:
    1. <strong>Only `C`<sub>`i`</sub> flips (`T ↔ F`)</strong> while all other conditions are held fixed;
    2. The overall <strong>Decision outcome also flips (`T ↔ F`)</strong>!
- **Masking vs. Unique-Cause MC/DC:**
  - FAA certification accepts **Masking MC/DC**, allowing unselected sub-expressions to be logically masked (`F && ...` or `T || ...`).

</div>
</div>
</div>

<!--
MC/DC proves that each atomic condition can independently flip the final decision outcome while all other conditions are held constant, compressing `2^n` MCC combinations into just `n + 1` linear test cases.

💡 難字與專業術語解說：
- Modified Condition / Decision Coverage (MC/DC): 修改條件／決策涵蓋度（要求證明每一個原子條件在固定其他條件不變下，皆能獨立翻轉整體決策結果的航太與車規最高白箱標準）
-->
---
## Interactive MC/DC Explorer: `Decision = (A || B) && C`

<div class="mcdc-interactive-stage" id="mcdc-explorer">
<div class="mcdc-toolbar">
  <button type="button" class="mcdc-mode-btn is-active" data-mcdc="all">1. Full 2³=8 Truth Table</button>
  <button type="button" class="mcdc-mode-btn" data-mcdc="pairA">2. Cond A Pair (#2 ↔ #6)</button>
  <button type="button" class="mcdc-mode-btn" data-mcdc="pairB">3. Cond B Pair (#2 ↔ #4)</button>
  <button type="button" class="mcdc-mode-btn" data-mcdc="pairC">4. Cond C Pair (#5 ↔ #6)</button>
  <button type="button" class="mcdc-mode-btn" data-mcdc="suite">5. Final MC/DC Suite {#2,#4,#5,#6}</button>
</div>

<div class="mcdc-content-grid">
<div class="mcdc-left-card">
  <table class="mcdc-table">
    <thead>
      <tr>
        <th style="width: 46px;">Row</th>
        <th id="mcdc-th-A" style="width: 48px;">A</th>
        <th id="mcdc-th-B" style="width: 48px;">B</th>
        <th id="mcdc-th-C" style="width: 48px;">C</th>
        <th style="width: 118px;">(A || B) &amp;&amp; C</th>
        <th>MC/DC Selection &amp; Pairing Role (Click Row)</th>
      </tr>
    </thead>
    <tbody>
      <tr class="mcdc-row" data-mrow="1">
        <td>#1</td><td data-mcol="A">F</td><td data-mcol="B">F</td><td data-mcol="C">F</td><td data-mcol="D">F</td>
        <td class="mcdc-role-cell" id="mcdc-role-1">Omitted: <code>C=F</code> masks <code>(A || B)</code></td>
      </tr>
      <tr class="mcdc-row" data-mrow="2">
        <td><strong>#2</strong></td><td data-mcol="A">F</td><td data-mcol="B">F</td><td data-mcol="C">T</td><td data-mcol="D">F</td>
        <td class="mcdc-role-cell" id="mcdc-role-2">★ <strong>Selected (1/4):</strong> Anchor for <strong>A (#6)</strong> &amp; <strong>B (#4)</strong></td>
      </tr>
      <tr class="mcdc-row" data-mrow="3">
        <td>#3</td><td data-mcol="A">F</td><td data-mcol="B">T</td><td data-mcol="C">F</td><td data-mcol="D">F</td>
        <td class="mcdc-role-cell" id="mcdc-role-3">Omitted: Use <code>#5 ↔ #6</code> for <code>C</code> instead</td>
      </tr>
      <tr class="mcdc-row" data-mrow="4">
        <td><strong>#4</strong></td><td data-mcol="A">F</td><td data-mcol="B">T</td><td data-mcol="C">T</td><td data-mcol="D">T</td>
        <td class="mcdc-role-cell" id="mcdc-role-4">★ <strong>Selected (2/4):</strong> Pairs with <strong>#2</strong> to prove <strong>B</strong></td>
      </tr>
      <tr class="mcdc-row" data-mrow="5">
        <td><strong>#5</strong></td><td data-mcol="A">T</td><td data-mcol="B">F</td><td data-mcol="C">F</td><td data-mcol="D">F</td>
        <td class="mcdc-role-cell" id="mcdc-role-5">★ <strong>Selected (3/4):</strong> Pairs with <strong>#6</strong> to prove <strong>C</strong></td>
      </tr>
      <tr class="mcdc-row" data-mrow="6">
        <td><strong>#6</strong></td><td data-mcol="A">T</td><td data-mcol="B">F</td><td data-mcol="C">T</td><td data-mcol="D">T</td>
        <td class="mcdc-role-cell" id="mcdc-role-6">★ <strong>Selected (4/4):</strong> Anchor for <strong>A (#2)</strong> &amp; <strong>C (#5)</strong></td>
      </tr>
      <tr class="mcdc-row" data-mrow="7">
        <td>#7</td><td data-mcol="A">T</td><td data-mcol="B">T</td><td data-mcol="C">F</td><td data-mcol="D">F</td>
        <td class="mcdc-role-cell" id="mcdc-role-7">Omitted: <code>A=T</code> &amp; <code>B=T</code> mask each other</td>
      </tr>
      <tr class="mcdc-row" data-mrow="8">
        <td>#8</td><td data-mcol="A">T</td><td data-mcol="B">T</td><td data-mcol="C">T</td><td data-mcol="D">T</td>
        <td class="mcdc-role-cell" id="mcdc-role-8">Omitted: <code>A=T</code> &amp; <code>B=T</code> mask each other</td>
      </tr>
    </tbody>
  </table>
  <div class="mcdc-legend-bar">
    <span><span class="alt-legend-dot" style="background:#fef3c7;border:1.5px solid #f59e0b;"></span>Flipped Target (F ↔ T)</span>
    <span><span class="alt-legend-dot" style="background:#e2e8f0;border:1.5px solid #94a3b8;"></span>Fixed Peers</span>
    <span><span class="alt-legend-dot" style="background:#dcfce7;border:1.5px solid #16a34a;"></span>Decision Flips (F ↔ T)</span>
  </div>
</div>

<div class="mcdc-right-card">
  <div>
    <span class="ep-badge-pill ep-badge-blue" id="mcdc-badge">MCC 2³ = 8 Rows → MC/DC n + 1 = 4 Rows</span>
    <h3 class="ep-title-text" id="mcdc-title" style="font-size: 16.5px; margin-top: 3px;">Step 1: Full Truth Table &amp; Anchor Selection</h3>
  </div>

  <div class="mcdc-pair-cards">
    <div class="mcdc-pair-card is-card-verified" data-mpair="pairA">
      <div class="mcdc-pair-hdr">
        <span>1. Condition A Independence Pair</span>
        <span style="color:#0284c7;">Row #2 ↔ Row #6</span>
      </div>
      <div class="mcdc-pair-sub">#2(<strong>A=F</strong>, B=F, C=T) ➔ <strong>F</strong> &nbsp;|&nbsp; #6(<strong>A=T</strong>, B=F, C=T) ➔ <strong>T</strong></div>
    </div>
    <div class="mcdc-pair-card is-card-verified" data-mpair="pairB">
      <div class="mcdc-pair-hdr">
        <span>2. Condition B Independence Pair</span>
        <span style="color:#0284c7;">Row #2 ↔ Row #4</span>
      </div>
      <div class="mcdc-pair-sub">#2(A=F, <strong>B=F</strong>, C=T) ➔ <strong>F</strong> &nbsp;|&nbsp; #4(A=F, <strong>B=T</strong>, C=T) ➔ <strong>T</strong></div>
    </div>
    <div class="mcdc-pair-card is-card-verified" data-mpair="pairC">
      <div class="mcdc-pair-hdr">
        <span>3. Condition C Independence Pair</span>
        <span style="color:#0284c7;">Row #5 ↔ Row #6</span>
      </div>
      <div class="mcdc-pair-sub">#5(A=T, B=F, <strong>C=F</strong>) ➔ <strong>F</strong> &nbsp;|&nbsp; #6(A=T, B=F, <strong>C=T</strong>) ➔ <strong>T</strong></div>
    </div>
  </div>

  <div id="mcdc-desc-box" style="font-size: 12.2px; line-height: 1.42; color: #1e293b; background: #f8fafc; border: 1.3px solid #cbd5e1; border-radius: 8px; padding: 7px 10px;">
    • <strong>Why only 4 rows?</strong> Rows <strong>#2</strong> and <strong>#6</strong> act as shared baseline anchors!<br/>
    • Union of pairs: <code>{#2, #6} ∪ {#2, #4} ∪ {#5, #6} = {#2, #4, #5, #6}</code> (<strong><code>n + 1 = 4</code> tests</strong>).
  </div>

  <div id="mcdc-tip-banner" style="padding: 6px 10px; border-radius: 8px; background: #fffbeb; border: 1.4px solid #f59e0b; color: #92400e; font-size: 11.5px; font-weight: 700; line-height: 1.34;">
    💡 Click Buttons 2–5 above, any Independence Pair card, or any Row #1..#8 in the table!
  </div>
</div>
</div>
</div>

<!--
This interactive MC/DC Explorer demonstrates how `Decision = (A || B) && C` compresses `2^3 = 8` MCC truth-table rows down to `n + 1 = 4` MC/DC test cases `{#2, #4, #5, #6}` by sharing `#2` and `#6` as baseline anchor rows across the three independence pairs `A: (#2, #6)`, `B: (#2, #4)`, and `C: (#5, #6)`.

💡 難字與專業術語解說：
- Independence Pair: 獨立影響配對（一對測試案例中，僅目標條件真假值改變、其餘條件固定不變，且整體決策輸出隨之翻轉的配對證據）
-->
---
## Path Coverage (All-Paths) & The Loop Explosion Trap

<div class="card-deck">

> Even after satisfying condition criteria inside each decision, **Path Coverage** tests end-to-end control-flow combinations across consecutive decisions—until **loops cause combinatorial explosion (`4`<sup>`20`</sup>)**!

<div class="two-columns">
<div class="card" data-marpit-fragment>

### Path Coverage (All-Paths) on Acyclic CFGs
- **Definition:** Execute **every possible end-to-end execution path** from program entry to exit in the Control Flow Graph (CFG).
- **Double-Decision Benchmark (`2 × 2 = 4` Paths):**
  - Contains 4 distinct paths: **`a-c-e`**, **`a-c-d`**, **`a-b-e`**, and **`a-b-d`**.
- **Why MCC (`2`<sup>`n`</sup>) & Path Coverage Do NOT Subsume Each Other:**
  - The 4-test MCC suite `(2,0,4), (2,1,1), (1,0,2), (1,1,1)` tests all `2`<sup>`2`</sup> `= 4` truth combinations in `D1` and `D2`, yet **never executes path `a-c-d`** (requires **`(3, 0, 1)`**)!
  - Without path `a-c-d`, Line 3 (`Y = A`) is always overwritten by Line 5 (`Y = X`), hiding any defect in Line 3!

</div>
<div class="card" data-marpit-fragment>

### The Loop Explosion Trap (`4`<sup>`20`</sup>) → Why Basis Path?
- **Combinatorial Explosion in Loops:**
  - Suppose a function contains a **single loop iterating up to `20` times** with a 4-way `if-else` branch inside:
  - Total end-to-end paths = **`4`<sup>`20`</sup> `= 2`<sup>`40`</sup> `≈ 1.1 × 10`<sup>`12`</sup> (1.1 trillion paths)**!
  - Even running **1,000,000 tests/second**, exhaustive All-Path testing would take **12.7 days** for a single loop!
- **Engineering Solution — McCabe's Basis Path Testing:**
  - Instead of testing `4`<sup>`20`</sup> redundant loop unrollings, **Basis Path Testing** uses **Cyclomatic Complexity `V(G)`** to select a minimal **linearly independent path basis**!

</div>
</div>
</div>

<!--
Path Coverage requires executing every end-to-end path through the Control Flow Graph. While feasible on acyclic code (4 paths on our double-decision benchmark), a single 20-iteration loop explodes to `4^20 ≈ 1.1 trillion` paths—which motivates Thomas McCabe's Cyclomatic Complexity `V(G)` and Basis Path Testing.

💡 難字與專業術語解說：
- Path Coverage (All-Paths): 路徑涵蓋度（要求控制流圖中從入口到出口的每一條可能路徑組合皆被執行過的白箱覆蓋標準）
- loop path explosion: 迴圈路徑爆炸（當控制流圖包含迴圈時，路徑數量隨迭代次數呈指數級暴增而無法窮舉的現象）
-->

---
## Debunking the 3 Myths of 100% Code Coverage (Goodhart's Law)

<div class="card-deck">

> "Code coverage is a diagnostic tool for finding untested blind spots—when coverage becomes a blind KPI target, it ceases to be a good measure (Goodhart's Law)."

<div class="three-columns">
<div class="card" data-marpit-fragment>

### 1. Diminishing ROI (`95% → 100%`)
- Going from `0% → 85%` catches core business bugs with high ROI.
- Forcing the final `5%` on trivial getters/setters, defensive `default` branches, or rare OS I/O exceptions explodes mocking cost and breeds brittle tests.

</div>
<div class="card" data-marpit-fragment>

### 2. Executed ≠ Verified
- Coverage only records *whether a line executed*, not whether assertions checked the result!
- An **assertion-free test** or `a + b` mistyped as `a * b` tested at `(2, 2)` yields 100% green coverage—**requires Mutation Testing**!

</div>
<div class="card" data-marpit-fragment>

### 3. Blind to Missing Code
- White-box tools can only measure code that was actually written.
- If a developer forgot to code a required VIP discount branch, existing code still hits 100% coverage!
- **Best Practice:** Target `85%–90%` on core domain logic + Black-Box + Mutation!

</div>
</div>
</div>

<!--
Know how DO-178C DAL A and ISO 26262 ASIL D map to 100% MC/DC on the left, and remember the three myths of 100% code coverage on the right.

💡 難字與專業術語解說：
- Goodhart's Law: 古德哈特定律（當一個度量指標被當作硬性績效考核目標時，工程師便會透過無斷言測試等方式迎合數字，使其失去衡量品質的意義）
-->
---
## Basis Path Testing (McCabe, 1976): 4-Step SOP

<div class="card-deck">

> Proposed by **Thomas J. McCabe (1976)**, Basis Path Testing derives a **linearly independent path basis** from the Control Flow Graph (CFG) to guarantee **100% Statement & Branch Coverage**.

<div class="content-columns">
<div class="content-text">

- **Step 1 — Draw the Control Flow Graph (CFG):** Decompose every compound condition (such as `if (A && B)`) into **separate binary predicate nodes**.
- **Step 2 — Compute Cyclomatic Complexity `V(G)`** (defines the exact upper bound of linearly independent paths):
  1. **Planar Region Formula:** **`V(G) = R`** (enclosed planar regions + `1` outer infinite region).
  2. **Euler Graph Formula:** **`V(G) = E - N + 2`** (`E`: directed edges, `N`: nodes).
  3. **Predicate Node Formula:** **`V(G) = P + 1`** (`P`: binary predicate nodes; `V(G) = 1` when `P = 0`).
- **Step 3 — Derive the Basis Path Set:** Find `V(G)` linearly independent paths where each new path traverses **at least one new unvisited edge**.
- **Step 4 — Design Test Cases:** Solve input data for each path and prune mathematically infeasible paths.

</div>
<div class="content-figure">

![Linear vs Branch CFG](../../img/ch07/basis_path_cfg_intro.svg)

</div>
</div>
</div>

<!--
Thomas McCabe's Basis Path Testing uses Graph Theory to determine the exact size of the linearly independent path basis needed to cover every statement and branch in a program.

💡 難字與專業術語解說：
- Cyclomatic Complexity `V(G)`: 圈複雜度／循環複雜度（McCabe 提出的圖論度量指標，量化程式控制流圖中線性獨立路徑的數量上限）
- linearly independent path: 線性獨立路徑（在控制流圖中，與先前已選路徑相比至少包含一條全新未走過之有向邊的控制流路徑）
-->
---
## Control Flow Graph (CFG): 4 Primitives & Compound Decomposition

<div class="card-deck">

> Drawing an accurate Control Flow Graph (CFG) is Step 1 of computing Cyclomatic Complexity `V(G)`. Every structured program is built from 4 CFG primitives:

<div class="two-columns">
<div class="card" data-marpit-fragment>

### 4 Structured CFG Primitives
| Construct | Node & Edge Topology | `V(G)` Delta (`+P`) |
| :--- | :--- | :---: |
| **1. Sequence** | Consecutive branch-free statements merge into **1 Basic Block node** | **`+ 0`** |
| **2. `if-else`** | 1 binary Predicate Node splitting into `True` and `False` directed edges | **`+ 1`** |
| **3. `while / for`** | Loop condition is 1 Predicate Node (`True` enters body with back-edge; `False` exits) | **`+ 1`** |
| **4. `switch (k)`** | `k` `case` branches (excluding `default`) equal `k` cascaded binary decisions | **`+ k`** |

</div>
<div class="card" data-marpit-fragment>

### Key Rule: Decompose Compound Conditions!
- **Why can't `if (A && B)` be drawn as a single node?**
  - Under short-circuit evaluation, `A && B` actually has **3 distinct outgoing paths**:
    1. `A = False` → jumps directly to `else` (`B` skipped)
    2. `A = True, B = False` → jumps to `else`
    3. `A = True, B = True` → enters `if` body
- **Decomposition Formula:**
  - A compound condition with `m` logical operators (`&&` or `||`) MUST split into **`m + 1` separate binary predicate nodes**, contributing **`+ (m + 1)`** to `V(G)`!

</div>
</div>
</div>

<!--
Under short-circuit evaluation, a compound condition with `m` logical operators (`&&` or `||`) must be decomposed into `m + 1` binary predicate nodes when drawing the CFG.

💡 難字與專業術語解說：
- Basic Block: 基本區塊（單一入口、單一出口且內部無任何分支跳躍的連續指令序列）
- Predicate Node: 判定節點（控制流圖中發出兩條分支有向邊的二元條件判斷節點）
-->
---
## Basis Path Walkthrough 1: `computeAverage(int[] grade)`

<div class="card-deck">

> Tracing `computeAverage(int[] grade)` with decomposed predicate nodes `(1)`–`(12)` yields **`V(G) = P + 1 = 5 + 1 = 6`** independent paths!

<div class="content-columns">
<div class="content-text">

```java
public double computeAverage(int[] grade) {
    int sum = 0, max = 100, min = 10, valid = 0, index = 0; // (1)
    double average;
    while (grade[index] != -999 && index < 50) {    // Predicates (2), (3)
        if (grade[index] >= min && grade[index] <= max) { // Pred (4), (5)
            sum += grade[index]; valid++;           // Node (6)
        } else {
            System.out.println("Out of range");     // Node (7)
        }
        index++;                                    // Node (8)
    }
    if (valid > 0) average = (double) sum / valid;  // Pred (9) -> (10)
    else average = -999;                            // Node (11)
    return average;                                 // Node (12)
}
```

</div>
<div class="content-figure">

![GradeAverage CFG](../../img/ch07/H1iSmLifyl.png)

</div>
</div>
</div>

<!--
Notice how the two compound conditions `while (grade[index] != -999 && index < 50)` and `if (grade[index] >= min && grade[index] <= max)` are decomposed into binary predicate nodes `(2), (3)` and `(4), (5)`, giving `P = 5` predicate nodes and `V(G) = 5 + 1 = 6`.
-->
---
## `computeAverage`: Step 3 Basis Paths & Step 4 Test Case Design

<div class="card-deck">

> Cyclomatic Complexity **`V(G) = 6`** means we need at most **6 linearly independent paths** to cover every node and edge in the CFG!

| Path | CFG Node Sequence | New Covered Edge(s) | Test Input `grade[]` & Data-Flow Feasibility Analysis | Expected `average` |
| :---: | :--- | :--- | :--- | :---: |
| **Path 1** | `1 → 2 → 9 → 10 → 12` | Baseline path | **Infeasible Path!** Exiting immediately at `-999` leaves `valid = 0`, so `9 → 10 (valid > 0)` is impossible (merged into Path 6) | *(Merged into Path 6)* |
| **Path 2** | `1 → 2 → 9 → 11 → 12` | `(2)F`, `(9)F → 11` | `{-999}` (immediate sentinel exit, `valid = 0`) | **`-999.0`** |
| **Path 3** | `1 → 2 → 3 → 9 → ...` | `(2)T → (3)F` | Array with 51 valid scores (e.g., fifty `80`s then `90`), triggering `index < 50` False exit at Node 3 | **`80.0`** |
| **Path 4** | `1 → 2 → 3 → 4 → 7 → 8 → 2...` | `(3)T → (4)F → 7` | `{5, -999}` (score `5 < min(10)` triggers below-minimum error branch) | **`-999.0`** |
| **Path 5** | `1 → 2 → 3 → 4 → 5 → 7 → 8 → 2...` | `(4)T → (5)F → 7` | `{105, -999}` (score `105 > max(100)` triggers above-maximum error branch) | **`-999.0`** |
| **Path 6** | `1 → 2 → 3 → 4 → 5 → 6 → 8 → 2 → 9 → 10 → 12` | `(5)T → 6`, `(9)T → 10` | `{80, 90, -999}` (valid scores accumulated; `valid = 2 > 0` enters Node 10 to compute average) | **`85.0`** |

</div>

<!--
Path 1 (`1 -> 2 -> 9 -> 10 -> 12`) is topologically valid in the graph but semantically infeasible because exiting the loop immediately at Node 2 leaves `valid == 0`, which cannot satisfy `valid > 0` at Node 9.
-->
---
## Interactive Basis Path & V(G) Lab: `computeAverage(grade[])`

<div class="bpt-interactive-stage" id="bpt-explorer">
<div class="bpt-toolbar-wrap">
  <div class="bpt-toolbar-row">
    <span class="bpt-row-label">Step 2: V(G) = 6</span>
    <button type="button" class="bpt-btn is-active" data-bpt="vg-r">① Regions: V(G) = R = 6</button>
    <button type="button" class="bpt-btn" data-bpt="vg-en">② Euler: E(16) - N(12) + 2 = 6</button>
    <button type="button" class="bpt-btn" data-bpt="vg-p">③ Predicates: P(5) + 1 = 6</button>
  </div>
  <div class="bpt-toolbar-row">
    <span class="bpt-row-label">Step 3–4: 6 Paths</span>
    <button type="button" class="bpt-btn is-infeasible" data-bpt="p1">Path 1 (Infeasible!)</button>
    <button type="button" class="bpt-btn" data-bpt="p2">Path 2 (Empty)</button>
    <button type="button" class="bpt-btn" data-bpt="p3">Path 3 (50 Cap)</button>
    <button type="button" class="bpt-btn" data-bpt="p4">Path 4 (&lt;min)</button>
    <button type="button" class="bpt-btn" data-bpt="p5">Path 5 (&gt;max)</button>
    <button type="button" class="bpt-btn" data-bpt="p6">Path 6 (Valid Avg)</button>
  </div>
</div>

<div class="bpt-content-grid">
<div class="bpt-left-card">
  <div class="bpt-code-cfg-split">
    <div class="bpt-code-box">
      <div class="bpt-code-line" data-bnode="1"><span>sum=0,max=100,min=10,valid=0,i=0;</span><span class="bpt-node-badge">(1)</span></div>
      <div class="bpt-code-line" data-bnode="2"><span>while (grade[i] != -999</span><span class="bpt-node-badge is-pred">P1 (2)</span></div>
      <div class="bpt-code-line" data-bnode="3"><span>&nbsp;&nbsp;&nbsp;&nbsp;&amp;&amp; i &lt; 50) {</span><span class="bpt-node-badge is-pred">P2 (3)</span></div>
      <div class="bpt-code-line" data-bnode="4"><span>&nbsp;&nbsp;if (grade[i] &gt;= min</span><span class="bpt-node-badge is-pred">P3 (4)</span></div>
      <div class="bpt-code-line" data-bnode="5"><span>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&amp;&amp; grade[i] &lt;= max) {</span><span class="bpt-node-badge is-pred">P4 (5)</span></div>
      <div class="bpt-code-line" data-bnode="6"><span>&nbsp;&nbsp;&nbsp;&nbsp;sum += grade[i]; valid++;</span><span class="bpt-node-badge">(6)</span></div>
      <div class="bpt-code-line" data-bnode="7"><span>&nbsp;&nbsp;} else print("Out of range");</span><span class="bpt-node-badge">(7)</span></div>
      <div class="bpt-code-line" data-bnode="8"><span>&nbsp;&nbsp;i++; }</span><span class="bpt-node-badge">(8)</span></div>
      <div class="bpt-code-line" data-bnode="9"><span>if (valid &gt; 0)</span><span class="bpt-node-badge is-pred">P5 (9)</span></div>
      <div class="bpt-code-line" data-bnode="10"><span>&nbsp;&nbsp;avg = (double) sum / valid;</span><span class="bpt-node-badge">(10)</span></div>
      <div class="bpt-code-line" data-bnode="11"><span>else avg = -999.0;</span><span class="bpt-node-badge">(11)</span></div>
      <div class="bpt-code-line" data-bnode="12"><span>return avg;</span><span class="bpt-node-badge">(12)</span></div>
    </div>
  <div class="bpt-cfg-box">
<svg xmlns="http://www.w3.org/2000/svg" id="bpt-cfg-svg" viewBox="0 0 285 340" width="100%" height="100%">
<defs>
<marker id="bpt-arr-def" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M 0 1 L 9 5 L 0 9 z" fill="#94a3b8"/></marker>
<marker id="bpt-arr-act" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse"><path d="M 0 1 L 9 5 L 0 9 z" fill="#16a34a"/></marker>
<marker id="bpt-arr-new" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 9 5 L 0 9 z" fill="#ea580c"/></marker>
<marker id="bpt-arr-inf" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse"><path d="M 0 1 L 9 5 L 0 9 z" fill="#e11d48"/></marker>
</defs>
<g id="bpt-regions-layer">
<circle cx="128" cy="96" r="10.5" fill="#dbeafe" stroke="#2563eb" stroke-width="1.4"/><text x="128" y="100" font-size="9" font-weight="900" fill="#1d4ed8" text-anchor="middle">R₁</text>
<circle cx="62" cy="186" r="10.5" fill="#dcfce7" stroke="#16a34a" stroke-width="1.4"/><text x="62" y="190" font-size="9" font-weight="900" fill="#15803d" text-anchor="middle">R₂</text>
<circle cx="151" cy="197" r="10.5" fill="#fef3c7" stroke="#d97706" stroke-width="1.4"/><text x="151" y="201" font-size="9" font-weight="900" fill="#b45309" text-anchor="middle">R₃</text>
<circle cx="184" cy="240" r="10.5" fill="#f3e8ff" stroke="#7c3aed" stroke-width="1.4"/><text x="184" y="244" font-size="9" font-weight="900" fill="#6d28d9" text-anchor="middle">R₄</text>
<circle cx="238" cy="175" r="10.5" fill="#ffedd5" stroke="#ea580c" stroke-width="1.4"/><text x="238" y="179" font-size="9" font-weight="900" fill="#c2410c" text-anchor="middle">R₅</text>
<rect x="6" y="6" width="52" height="20" rx="5" fill="#ffe4e6" stroke="#e11d48" stroke-width="1.4"/><text x="32" y="19" font-size="9" font-weight="900" fill="#be123c" text-anchor="middle">R₆(Outer)</text>
</g>
<g id="bpt-edges-layer">
<path id="bpt-e-1-2" data-bedge="1-2" d="M 168 30 L 168 48" stroke="#94a3b8" stroke-width="2" fill="none" marker-end="url(#bpt-arr-def)"/>
<path id="bpt-e-2-3" data-bedge="2-3" d="M 168 74 L 168 96" stroke="#94a3b8" stroke-width="2" fill="none" marker-end="url(#bpt-arr-def)"/>
<path id="bpt-e-2-9" data-bedge="2-9" d="M 154 62 L 73 118" stroke="#94a3b8" stroke-width="2" fill="none" marker-end="url(#bpt-arr-def)"/>
<path id="bpt-e-3-9" data-bedge="3-9" d="M 154 110 L 76 127" stroke="#94a3b8" stroke-width="2" fill="none" marker-end="url(#bpt-arr-def)"/>
<path id="bpt-e-3-4" data-bedge="3-4" d="M 168 122 L 168 144" stroke="#94a3b8" stroke-width="2" fill="none" marker-end="url(#bpt-arr-def)"/>
<path id="bpt-e-4-5" data-bedge="4-5" d="M 168 170 L 168 194" stroke="#94a3b8" stroke-width="2" fill="none" marker-end="url(#bpt-arr-def)"/>
<path id="bpt-e-4-7" data-bedge="4-7" d="M 155 162 L 122 252" stroke="#94a3b8" stroke-width="2" fill="none" marker-end="url(#bpt-arr-def)"/>
<path id="bpt-e-5-7" data-bedge="5-7" d="M 157 214 L 127 254" stroke="#94a3b8" stroke-width="2" fill="none" marker-end="url(#bpt-arr-def)"/>
<path id="bpt-e-5-6" data-bedge="5-6" d="M 179 214 L 212 254" stroke="#94a3b8" stroke-width="2" fill="none" marker-end="url(#bpt-arr-def)"/>
<path id="bpt-e-6-8" data-bedge="6-8" d="M 212 276 L 180 307" stroke="#94a3b8" stroke-width="2" fill="none" marker-end="url(#bpt-arr-def)"/>
<path id="bpt-e-7-8" data-bedge="7-8" d="M 126 276 L 156 307" stroke="#94a3b8" stroke-width="2" fill="none" marker-end="url(#bpt-arr-def)"/>
<path id="bpt-e-8-2" data-bedge="8-2" d="M 182 315 C 282 310, 282 62, 184 61" stroke="#94a3b8" stroke-width="2" fill="none" marker-end="url(#bpt-arr-def)"/>
<path id="bpt-e-9-11" data-bedge="9-11" d="M 52 142 L 32 174" stroke="#94a3b8" stroke-width="2" fill="none" marker-end="url(#bpt-arr-def)"/>
<path id="bpt-e-9-10" data-bedge="9-10" d="M 70 142 L 92 174" stroke="#94a3b8" stroke-width="2" fill="none" marker-end="url(#bpt-arr-def)"/>
<path id="bpt-e-11-12" data-bedge="11-12" d="M 32 198 L 53 230" stroke="#94a3b8" stroke-width="2" fill="none" marker-end="url(#bpt-arr-def)"/>
<path id="bpt-e-10-12" data-bedge="10-12" d="M 92 198 L 71 230" stroke="#94a3b8" stroke-width="2" fill="none" marker-end="url(#bpt-arr-def)"/>
</g>
<g id="bpt-nodes-layer">
<circle data-bcfgnode="1" cx="168" cy="18" r="12" fill="#f1f5f9" stroke="#475569" stroke-width="1.8"/><text x="168" y="22" font-size="10" font-weight="800" fill="#0f172a" text-anchor="middle">1</text>
<circle data-bcfgnode="2" data-ispred="1" cx="168" cy="61" r="13" fill="#fef3c7" stroke="#d97706" stroke-width="2"/><text x="168" y="65" font-size="10" font-weight="900" fill="#92400e" text-anchor="middle">2</text>
<circle data-bcfgnode="3" data-ispred="1" cx="168" cy="109" r="13" fill="#fef3c7" stroke="#d97706" stroke-width="2"/><text x="168" y="113" font-size="10" font-weight="900" fill="#92400e" text-anchor="middle">3</text>
<circle data-bcfgnode="4" data-ispred="1" cx="168" cy="157" r="13" fill="#fef3c7" stroke="#d97706" stroke-width="2"/><text x="168" y="161" font-size="10" font-weight="900" fill="#92400e" text-anchor="middle">4</text>
<circle data-bcfgnode="5" data-ispred="1" cx="168" cy="207" r="13" fill="#fef3c7" stroke="#d97706" stroke-width="2"/><text x="168" y="211" font-size="10" font-weight="900" fill="#92400e" text-anchor="middle">5</text>
<circle data-bcfgnode="6" cx="218" cy="265" r="12" fill="#f1f5f9" stroke="#475569" stroke-width="1.8"/><text x="218" y="269" font-size="10" font-weight="800" fill="#0f172a" text-anchor="middle">6</text>
<circle data-bcfgnode="7" cx="118" cy="265" r="12" fill="#f1f5f9" stroke="#475569" stroke-width="1.8"/><text x="118" y="269" font-size="10" font-weight="800" fill="#0f172a" text-anchor="middle">7</text>
<circle data-bcfgnode="8" cx="168" cy="315" r="12" fill="#f1f5f9" stroke="#475569" stroke-width="1.8"/><text x="168" y="319" font-size="10" font-weight="800" fill="#0f172a" text-anchor="middle">8</text>
<circle data-bcfgnode="9" data-ispred="1" cx="62" cy="131" r="13" fill="#fef3c7" stroke="#d97706" stroke-width="2"/><text x="62" y="135" font-size="10" font-weight="900" fill="#92400e" text-anchor="middle">9</text>
<circle data-bcfgnode="10" cx="96" cy="186" r="12" fill="#f1f5f9" stroke="#475569" stroke-width="1.8"/><text x="96" y="190" font-size="10" font-weight="800" fill="#0f172a" text-anchor="middle">10</text>
<circle data-bcfgnode="11" cx="28" cy="186" r="12" fill="#f1f5f9" stroke="#475569" stroke-width="1.8"/><text x="28" y="190" font-size="10" font-weight="800" fill="#0f172a" text-anchor="middle">11</text>
<circle data-bcfgnode="12" cx="62" cy="242" r="12" fill="#f1f5f9" stroke="#475569" stroke-width="1.8"/><text x="62" y="246" font-size="10" font-weight="800" fill="#0f172a" text-anchor="middle">12</text>
</g>
</svg>
    </div>
  </div>

  <div class="wbc-meters-box" style="padding: 5px 10px;">
    <div class="wbc-meter-row">
      <span>Cumulative CFG Edges</span>
      <div class="wbc-bar-bg"><div class="wbc-bar-fill" id="bpt-bar-edges" style="width: 100%; background: #0284c7;"></div></div>
      <span class="wbc-meter-val" id="bpt-val-edges">16/16 (100%)</span>
    </div>
  </div>
</div>

<div class="bpt-right-card">
  <div>
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
      <span class="ep-badge-pill ep-badge-blue" id="bpt-mode-badge">Method 1: Planar Regions Formula</span>
      <span style="font-size: 12px; font-weight: 900; color: #0b3c5d; font-family: 'Fira Code', monospace;" id="bpt-formula-pill">V(G) = R = 5 + 1 = 6</span>
    </div>
    <h3 class="ep-title-text" id="bpt-mode-title" style="font-size: 16px; margin-bottom: 4px;">Planar Regions: 5 Enclosed Regions + 1 Outer Region = 6</h3>
    <div id="bpt-dynamic-desc" style="font-size: 12px; color: #334155; line-height: 1.38; background: #f8fafc; border: 1.2px solid #cbd5e1; border-radius: 8px; padding: 6px 10px; margin-bottom: 6px;">
      • <strong>5 Enclosed Regions:</strong> <code>R₁(2-3-9)</code>, <code>R₂(9-11-12-10)</code>, <code>R₃(4-5-7)</code>, <code>R₄(5-6-8-7)</code>, and <code>R₅(2-3-4-5-6-8-2 loop)</code>.<br/>
      • <strong>+ 1 Outer Infinite Region (<code>R₆</code>)</strong> surrounding the graph ➔ <strong><code>V(G) = 6</code> independent paths</strong>!
    </div>
  </div>

  <div style="flex: 1; overflow: hidden;">
    <div style="font-size: 11px; font-weight: 800; color: #0b3c5d; margin-bottom: 3px;">6 Linearly Independent Basis Paths (Click Any Row or Top Button to Trace):</div>
    <table class="bpt-path-table">
      <thead>
        <tr>
          <th style="width: 12%;">Path</th>
          <th style="width: 32%;">CFG Node Sequence</th>
          <th style="width: 18%;">New Edge(s)</th>
          <th style="width: 38%;">Test Input <code>grade[]</code> &amp; Output</th>
        </tr>
      </thead>
      <tbody>
        <tr class="bpt-path-row is-infeasible-row" data-prow="p1">
          <td><strong>Path 1</strong></td>
          <td><code>1➔2➔9➔10➔12</code></td>
          <td><strong style="color:#e11d48;">Infeasible!</strong></td>
          <td><strong style="color:#be123c;">Contradiction:</strong> <code>valid==0</code> can't hit 10</td>
        </tr>
        <tr class="bpt-path-row" data-prow="p2">
          <td><strong>Path 2</strong></td>
          <td><code>1➔2➔9➔11➔12</code></td>
          <td><code>2➔9, 9➔11</code></td>
          <td><code>{-999}</code> ➔ <strong><code>-999.0</code></strong> (Sentinel)</td>
        </tr>
        <tr class="bpt-path-row" data-prow="p3">
          <td><strong>Path 3</strong></td>
          <td><code>1➔2➔3➔9➔10➔12</code></td>
          <td><code>2➔3, 3➔9</code></td>
          <td><code>51 scores (80×50, 90)</code> ➔ <strong><code>80.0</code></strong></td>
        </tr>
        <tr class="bpt-path-row" data-prow="p4">
          <td><strong>Path 4</strong></td>
          <td><code>1➔2➔3➔4➔7➔8➔2..</code></td>
          <td><code>3➔4, 4➔7</code></td>
          <td><code>{5, -999}</code> (<code>&lt; min 10</code>) ➔ <strong><code>-999.0</code></strong></td>
        </tr>
        <tr class="bpt-path-row" data-prow="p5">
          <td><strong>Path 5</strong></td>
          <td><code>1➔2➔3➔4➔5➔7➔8..</code></td>
          <td><code>4➔5, 5➔7</code></td>
          <td><code>{105, -999}</code> (<code>&gt; max 100</code>) ➔ <strong><code>-999.0</code></strong></td>
        </tr>
        <tr class="bpt-path-row" data-prow="p6">
          <td><strong>Path 6</strong></td>
          <td><code>1➔2➔3➔4➔5➔6➔8..10</code></td>
          <td><code>5➔6, 9➔10</code></td>
          <td><code>{80, 90, -999}</code> ➔ <strong><code>85.0</code></strong> (Hits 10!)</td>
        </tr>
      </tbody>
    </table>
  </div>

  <div id="bpt-bottom-tip" style="padding: 6px 10px; border-radius: 7px; background: #eff6ff; border: 1.4px solid #38bdf8; color: #0369a1; font-size: 11.4px; font-weight: 700; line-height: 1.33;">
    💡 Click <strong>① Regions</strong>, <strong>② Euler (E-N+2)</strong>, or <strong>③ Predicates (P+1)</strong> to see why V(G)=6, then click <strong>Path 1..Path 6</strong> to trace each basis path!
  </div>
</div>
</div>
</div>

<!--
This interactive Basis Path & Cyclomatic Complexity Simulator brings `computeAverage(grade[])` to life! In the top row, clicking ① Regions (`V(G) = R = 6`), ② Euler's Formula (`V(G) = E - N + 2 = 16 - 12 + 2 = 6`), or ③ Predicate Nodes (`V(G) = P + 1 = 5 + 1 = 6`) dynamically highlights the 6 planar regions `R1..R6`, the 16 edges & 12 nodes, or the 5 yellow decomposed predicate nodes `(2), (3), (4), (5), (9)`. In the second row, clicking `Path 1` through `Path 6` dynamically traces the exact node-and-edge trajectory on the CFG, highlights the newly introduced independent edge in bright orange, and reveals why `Path 1 (1 -> 2 -> 9 -> 10 -> 12)` is mathematically infeasible (`valid == 0` cannot enter `valid > 0` at node 10)!
-->
---
## Basis Path Walkthrough 2: `NextDate(m, d)` & Two-Level `V(G)`

<div class="card-deck">

> Given month `m` and day `d` in a non-leap year, compute the Cyclomatic Complexity `V(G)` and basis paths of `nextDate(m, d)`!

<div class="two-columns">
<div class="card" data-marpit-fragment>

### `nextDate(int m, int d)` Structured Code
```java
public String nextDate(int m, int d) {
    if (m < 1 || m > 12 || d < 1 || d > 31) // Pred P1..P4 (4)
        return "Invalid";
    int maxDays = 31;
    if (m == 4 || m == 6 || m == 9 || m == 11) // P5..P8 (4)
        maxDays = 30;
    else if (m == 2)                           // P9 (1)
        maxDays = 28;
    if (d > maxDays) return "Invalid";         // P10 (1)
    if (d < maxDays) return m + "/" + (d + 1); // P11 (1)
    else if (m == 12) return "1/1";            // P12 (1)
    else return (m + 1) + "/1";
}
```

</div>
<div class="card" data-marpit-fragment>

### Two Granularities for Computing `V(G)`
- **1. Decision-Level (`if` block as 1 decision node):**
  - Contains **6 `if / else if` decisions** → **`V(G) = 6 + 1 = 7` trunk paths**!
- **2. Decomposed Condition-Level (splitting every `||`):**
  - Input range check: 4 sub-conditions (`P1..P4`)
  - 30-day months (`4, 6, 9, 11`): 4 sub-conditions (`P5..P8`)
  - February check (`m == 2`): 1 (`P9`)
  - Day exceeds month max (`d > maxDays`): 1 (`P10`)
  - Mid-month increment vs. New Year vs. next month: 2 (`P11, P12`)
  - Total `P = 12` → Detailed **`V(G) = 12 + 1 = 13` independent paths**!

</div>
</div>
</div>

<!--
`NextDate(m, d)` illustrates the difference between decision-level complexity (`V(G) = 6 + 1 = 7` trunk paths) and condition-decomposed complexity (`V(G) = 12 + 1 = 13` independent paths after splitting every `||` operator).
-->
---
## `NextDate(m, d)`: 7 Trunk Basis Paths & Boundary Test Cases

<div class="card-deck">

> Using Decision-Level `V(G) = 7` derives 7 core business basis paths (expanding `||` sub-conditions extends this to 13 full tests):

| Path | Business Scenario | Decision Node Trajectory | Test Case `(m, d)` | Expected Output |
| :---: | :--- | :--- | :---: | :---: |
| **Path 1** | **Basic Out-of-Range** (invalid month or day) | `D1(T) → Return Invalid` | **`(0, 15)`** / `(13, 1)` / `(5, 32)` | **`"Invalid"`** |
| **Path 2** | **30-Day Month Overflow** (Day 31 in Apr/Jun/Sep/Nov) | `D1(F) → D2(T: max=30) → D4(T: d>30)` | **`(4, 31)`** (April has no 31st!) | **`"Invalid"`** |
| **Path 3** | **February Overflow** (Day 29–31 in non-leap Feb) | `D1(F) → D2(F) → D3(T: max=28) → D4(T)` | **`(2, 29)`** (Non-leap Feb overflow!) | **`"Invalid"`** |
| **Path 4** | **31-Day Mid-Month Advance** (`d < 31` increments `d+1`) | `D1(F) → D2(F) → D3(F: max=31) → D4(F) → D5(T)` | **`(3, 15)`** | **`"3/16"`** |
| **Path 5** | **30-Day Month Rollover** (`d == 30` rolls to `m+1/1`) | `D1(F) → D2(T: max=30) → D4(F) → D5(F) → D6(F)` | **`(6, 30)`** | **`"7/1"`** |
| **Path 6** | **February End Rollover** (`2/28` rolls to `3/1`) | `D1(F) → D2(F) → D3(T: max=28) → D4(F) → D5(F) → D6(F)` | **`(2, 28)`** | **`"3/1"`** |
| **Path 7** | **New Year's Eve Rollover** (`12/31` rolls to `1/1`) | `D1(F) → D2(F) → D3(F) → D4(F) → D5(F) → D6(T: m=12)` | **`(12, 31)`** | **`"1/1"`** |

</div>

<!--
These 7 trunk basis paths systematically cover every valid date rollover and invalid calendar boundary in `NextDate(m, d)`.
-->
---
## Think-First Discussion: Which Coverage Criterion Does Basis Path Guarantee?

<div class="bpt-qa-stage" id="bpt-cov-qa">
  <div class="bpt-qa-prompt">
    <strong>Discussion Question:</strong> Under McCabe's <strong>Basis Path Testing</strong>—decomposing compound conditions into binary nodes and executing all <code>V(G)</code> feasible basis paths—<strong>which White-Box Coverage criterion is guaranteed?</strong> (Discuss first, then click an option below!)
  </div>

  <div class="bpt-qa-options">
    <button type="button" class="bpt-qa-opt" data-bqa="wrong">A) Only 100% Statement Coverage (SC)</button>
    <button type="button" class="bpt-qa-opt" data-bqa="correct">B) 100% Branch (BC) + Decomposed Condition (B/CC)</button>
    <button type="button" class="bpt-qa-opt" data-bqa="wrong">C) Equals 100% Avionics MC/DC</button>
    <button type="button" class="bpt-qa-opt" data-bqa="wrong">D) Equals 100% All-Path Coverage</button>
  </div>

  <div class="bpt-qa-answer" id="bpt-qa-answer-box">
    <div style="font-size: 16px; font-weight: 900; color: #065f46; margin-bottom: 6px;">[✓] Correct Answer: B) Guarantees 100% Branch Coverage (BC), and with compound condition decomposition equals 100% Branch/Condition Coverage (B/CC)!</div>
    <ul style="margin: 0; padding-left: 20px;">
      <li><strong>Why 100% SC + 100% BC is guaranteed:</strong> The <code>V(G)</code> linearly independent paths form a basis of the CFG edge space, so every directed edge (every <code>True / False</code> branch) and every node (every statement) is traversed at least once.</li>
      <li><strong>Decomposing <code>&amp;&amp; / ||</code> upgrades it to 100% B/CC:</strong> When compound conditions are split into binary predicate nodes, every atomic condition's <code>T / F</code> exit edge becomes an independent CFG edge (matching <strong>JaCoCo 100% Bytecode Branch Coverage</strong>).</li>
      <li><strong>Why it does NOT equal All-Path or MC/DC:</strong> Sequential decisions <code>if(D1)... if(D2)...</code> require only <code>V(G) = 3</code> basis paths vs. <code>2² = 4</code> total paths, and Basis Path does not enforce MC/DC's strict independence pairs!</li>
    </ul>
  </div>
</div>

<!--
This interactive Think-First Q&A connects Basis Path Testing back to the Coverage Subsumption Hierarchy: Basis Path Testing guarantees 100% SC and 100% BC (and 100% B/CC when compound conditions are decomposed), but is weaker than All-Paths and MC/DC.
-->
---
## Code Quality & Complexity Metrics (`v(G)`, `CogC`, `WMC`)

<div class="card-deck">

> Combined with IntelliJ `MetricsReloaded` or SonarQube, structural complexity metrics monitor testability and maintainability from single methods up to entire classes:

| Metric & Name | Core Calculation Definition | Industry Threshold | Architectural Smell & Refactoring Strategy |
| :--- | :--- | :---: | :--- |
| **`v(G)` Cyclomatic Complexity** | Number of linearly independent paths in a method (`P + 1`) | **`<= 10`** | Too many branches in one method; hard to unit-test → **Extract Method** or Replace Conditional with Polymorphism |
| **`CogC` Cognitive Complexity** | Measures **human readability load**: adds incremental nesting penalties (`if` inside `loop`) and flow breaks (`break/continue`) | **`<= 15`** | Deep nesting (**Arrow Anti-Pattern**) causes mental overload during debugging → Flatten with **Guard Clauses** (early return) |
| **`WMC` Weighted Methods / Class** | Sum of `v(G)` across all methods in a class (`sum(v(G))`) | **`<= 30 ~ 40`** | Class takes on too many responsibilities (**God Class**, violates SRP) → **Extract Class** |
| **`OCavg` Average Operation Complexity** | `WMC / total methods in class` | **`<= 3 ~ 5`** | High `WMC` + high `OCavg` means many bloated methods; low `OCavg` means only a few hotspot methods need refactoring |
| **`LOC` Lines of Code** | Physical lines of code excluding blanks and comments | Method **`<= 30~50`** | Long methods obscure intent and correlate with high `v(G)` and duplication |

</div>

<!--
While McCabe's `v(G) <= 10` bounds unit testing effort, SonarQube's Cognitive Complexity `CogC <= 15` and Chidamber & Kemerer's `WMC <= 30-40` measure human comprehension load and class-level Single Responsibility compliance.
-->
---
## Why `v(G)` Alone Is Not Enough: Cyclomatic vs. Cognitive Complexity (`CogC`)

<div class="card-deck">

> **The Blind Spot of McCabe's `v(G)`:** It counts branch points equally but ignores how **Nesting Depth** destroys human code comprehension!

<div class="two-columns">
<div class="card" data-marpit-fragment>

### Snippet A: 3-Level Arrow Nesting (`v(G) = 4`, `CogC = 6`)
```java
int sumPrimes(int max) {
    int total = 0;
    for (int i = 1; i <= max; i++) {     // +1 (nesting=0)
        for (int j = 2; j < i; j++) {    // +2 (base 1 + nest 1)
            if (i % j == 0) {            // +3 (base 1 + nest 2)
                continue;
            }
        }
        total += i;
    }
    return total;
} // v(G) = 3 + 1 = 4 | Cognitive Complexity CogC = 1 + 2 + 3 = 6!
```

</div>
<div class="card" data-marpit-fragment>

### Snippet B: Flat Switch / Guard Clauses (`v(G) = 4`, `CogC = 1`)
```java
String getSymbol(int num) {
    switch (num) {                       // Entire switch is just +1!
        case 1: return "One";            // McCabe +1
        case 2: return "Two";            // McCabe +1
        case 3: return "Three";          // McCabe +1
        default: return "Many";
    }
} // v(G) = 3 + 1 = 4 | Cognitive Complexity CogC = 1!
```
- **Refactoring Insight:**
  - Both snippets have **`v(G) = 4`** (both require 4 unit test cases);
  - Yet Snippet A imposes **6× higher mental load** than Snippet B! Flattening nested `if-else` trees with **Guard Clauses (early `return`)** and **Extract Method** slashes `CogC`.

</div>
</div>
</div>

<!--
Both `sumPrimes` and `getSymbol` have a Cyclomatic Complexity `v(G) = 4`, yet `sumPrimes` has a Cognitive Complexity of `1 + 2 + 3 = 6` due to 3-level nesting whereas the flat `switch` in `getSymbol` scores `CogC = 1`.
-->
---
## Interactive Code Complexity Explorer: `v(G)`, `CogC`, Nesting & Guard Clauses

<div class="met-interactive-stage" id="metrics-explorer">
<div class="wbc-nav-toolbar">
  <button type="button" class="wbc-mode-btn is-active" data-met="primes">1. Nested Loops (v=4, CogC=6)</button>
  <button type="button" class="wbc-mode-btn" data-met="switch">2. Flat Switch (v=4, CogC=1)</button>
  <button type="button" class="wbc-mode-btn" data-met="arrow">3. Deep Checkout (Before Refactor)</button>
  <button type="button" class="wbc-mode-btn" data-met="guard">4. Guard Clauses (After Refactor)</button>
</div>

<div class="met-grid">
<div class="met-card">
  <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 5px;">
    <span style="font-size: 12.5px; font-weight: 800; color: #0b3c5d;" id="met-code-title">Snippet 1: 3-Level Nested Loop sumPrimes(max)</span>
    <span class="ep-badge-pill ep-badge-amber" id="met-code-badge" style="margin: 0;">Nesting Penalty</span>
  </div>
  <div class="met-code-box" id="met-code-box"></div>
</div>

<div class="met-card">
  <div>
    <div style="font-size: 12px; font-weight: 800; color: #0b3c5d; margin-bottom: 4px;">Live Complexity Dashboard (vs. Industry Thresholds):</div>
    <div class="met-kpi-grid">
      <div class="met-kpi-box">
        <div class="met-kpi-label">Cyclomatic v(G) (Limit ≤ 10)</div>
        <div class="met-kpi-val" id="met-val-vg">4</div>
        <div class="met-kpi-sub" id="met-sub-vg">Needs 4 basis paths</div>
      </div>
      <div class="met-kpi-box">
        <div class="met-kpi-label">Cognitive CogC (Limit ≤ 15)</div>
        <div class="met-kpi-val" id="met-val-cogc">6</div>
        <div class="met-kpi-sub" id="met-sub-cogc">Human reading load</div>
      </div>
      <div class="met-kpi-box">
        <div class="met-kpi-label">Max Nesting Depth</div>
        <div class="met-kpi-val" id="met-val-nest">3 Levels</div>
        <div class="met-kpi-sub" id="met-sub-nest">+1 penalty per level</div>
      </div>
      <div class="met-kpi-box">
        <div class="met-kpi-label">Physical LOC</div>
        <div class="met-kpi-val" id="met-val-loc">11 Lines</div>
        <div class="met-kpi-sub" id="met-sub-loc">Limit ≤ 30 lines</div>
      </div>
    </div>
  </div>

  <div class="wbc-meters-box" style="padding: 7px 10px; gap: 5px;">
    <div class="wbc-meter-row">
      <span>v(G) Test Effort</span>
      <div class="wbc-bar-bg"><div class="wbc-bar-fill" id="met-bar-vg"></div></div>
      <span class="wbc-meter-val" id="met-pct-vg">4 / 10</span>
    </div>
    <div class="wbc-meter-row">
      <span>CogC Reading Load</span>
      <div class="wbc-bar-bg"><div class="wbc-bar-fill" id="met-bar-cogc"></div></div>
      <span class="wbc-meter-val" id="met-pct-cogc">6 / 15</span>
    </div>
  </div>

  <div class="wbp-status-box" id="met-diag-box">
    <strong>Insight:</strong> Compare 1 vs. 2 to see "same v(G)=4 but 6× difference in CogC"; compare 3 vs. 4 to see how "Guard Clauses keep v(G)=6 unchanged while slashing CogC from 14 down to 5"!
  </div>
</div>
</div>
</div>

<!--
This interactive Code Complexity Explorer compares four Java code snippets side by side: Snippets 1 and 2 contrast 3-level loop nesting (`v(G)=4, CogC=6`) with a flat `switch` (`v(G)=4, CogC=1`), while Snippets 3 and 4 show how refactoring a 4-level nested checkout method with Guard Clauses cuts `CogC` from 14 to 5 (-64%) without changing `v(G)=6`.
-->
---
<!-- id: ase-ch07-ccq4 -->
## Concept Check Question 4: Condition vs. Branch Coverage

<div class="ccq-columns">
<div class="ccq-text">

Consider the compound conditional statement: `if (A && B)` where `A` and `B` are independent boolean variables (evaluated without short-circuit masking). If a test suite executes **Test 1: `(A = True, B = False)`** and **Test 2: `(A = False, B = True)`**, what coverage levels are achieved?

- **A.** 100% Branch Coverage, but only 50% Condition Coverage.
- **B.** 100% Condition Coverage, but only 50% Branch Coverage.
- **C.** Both 100% Condition Coverage and 100% Branch Coverage.
- **D.** Neither Condition Coverage nor Branch Coverage reaches 100%.

</div>
<div class="ccq-logo">
  <a href="https://nlhsueh.github.io/nickedupocket/#/student/ase-ch07-ccq4" target="_blank"><img src="../../img/ch07/ase-ch07-ccq4.png" alt="QR Code" /></a>
</div>
</div>

<!--
Let's check your understanding of the Condition vs. Branch Coverage Paradox in Concept Check Question 4.
-->

---
## Concept Check Question 4: Answer & Explanation

- **Correct Answer: B**
- **Explanation:**
  - **Condition Coverage (100%):** Atomic condition `A` takes `True` (in Test 1) and `False` (in Test 2). Atomic condition `B` takes `False` (in Test 1) and `True` (in Test 2). Every individual condition has evaluated to both `True` and `False`.
  - **Branch / Decision Coverage (50%):** In Test 1, `True && False` evaluates to **`False`**. In Test 2, `False && True` also evaluates to **`False`**. The overall decision never evaluates to `True`, so the `True` branch is never executed!

<!--
The correct answer is **B**.
-->
---
<!-- id: ase-ch07-ccq5 -->
## Concept Check Question 5: Advanced Coverage Criteria (MC/DC)

<div class="ccq-columns">
<div class="ccq-text">

An avionics flight-control module contains a decision with **`n = 4` independent boolean conditions**. Under **DO-178C Level A**, what is the minimum number of test cases required to achieve **100% MC/DC**, compared to <strong>100% Multiple Condition Coverage (MCC)</strong>?

- **A.** MC/DC requires `n = 4` test cases; MCC requires `2n = 8` test cases.
- **B.** MC/DC requires `n + 1 = 5` test cases; MCC requires `2`<sup>`n`</sup> `= 16` test cases.
- **C.** MC/DC requires `4n + 1 = 17` test cases; MCC requires `5`<sup>`n`</sup> `= 625` test cases.
- **D.** MC/DC requires `2`<sup>`n`</sup> `= 16` test cases; MCC requires `n! = 24` test cases.

</div>
<div class="ccq-logo">
  <a href="https://nlhsueh.github.io/nickedupocket/#/student/ase-ch07-ccq5" target="_blank"><img src="../../img/ch07/ase-ch07-ccq5.png" alt="QR Code" /></a>
</div>
</div>

<!--
Now let's test your understanding of MC/DC versus Multiple Condition Coverage (MCC) for `n = 4` boolean conditions.
-->

---
## Concept Check Question 5: Answer & Explanation

- **Correct Answer: B**
- **Explanation:**
  - <strong>MC/DC (Modified Condition / Decision Coverage)</strong> requires an independence pair for each of the `n` conditions while sharing baseline rows, requiring a minimum of **`n + 1 = 4 + 1 = 5` test cases** (linear growth).
  - <strong>MCC (Multiple Condition Coverage)</strong> requires testing the entire boolean truth table across all `n` conditions, requiring **`2`<sup>`n`</sup> `= 2`<sup>`4`</sup> `= 16` test cases** (exponential growth).
  - *Why others are incorrect:* Option C uses Black-Box Boundary Value Analysis formulas (`4n+1` and `5`<sup>`n`</sup>) rather than boolean condition formulas.

<!--
The correct answer is **B**.
-->
---
## Mutation Testing Core Philosophy: Test the Tests (`T`)

<div class="card-deck">

> Traditional testing uses test data `T` to evaluate program `P`; **Mutation Testing** uses artificial mutants `P`<sub>`1`</sub>, `P`<sub>`2`</sub>, ... to conversely evaluate the **fault-detection power of test suite `T`**!

<div class="content-columns">
<div class="content-text">

### How Mutation Testing Works
- **1. Inject Single-Point Syntactic Faults (Mutants):**
  - Apply **Mutation Operators** to make a single syntactic tweak to program `P` (e.g., `a >= 2` → `a > 2`), spawning mutants `P`<sub>`1`</sub>, `P`<sub>`2`</sub>, `P`<sub>`3`</sub>, ...
- **2. Run Test Suite `T` & Compare Outputs:**
  - Execute `T` against both original `P` and each mutant `P`<sub>`i`</sub>.
- **3. Judge Killed vs. Survived:**
  - **Killed Mutant:** At least one test `t ∈ T` yields **`P(t) != P`<sub>`i`</sub>`(t)`** (fails red) → the test suite caught the fault!
  - **Survived Mutant:** All tests finish with **`P(t) == P`<sub>`i`</sub>`(t)`** (passes green) → **test suite or assertions are too weak**, requiring a sharper boundary test (e.g., `a = 2`)!

</div>
<div class="content-figure">

![Mutation Concept](../../img/ch07/mutation_testing_concept.svg)

</div>
</div>
</div>

<!--
Mutation Testing reverses the roles of program and test suite: by injecting artificial single-point defects (mutants) into program `P`, it tests whether our test suite `T` and its JUnit assertions are sharp enough to fail and kill every mutant.
-->
---
## Interactive Concept Lab: Is Test Suite `T` Strong Enough to Kill `P`<sub>`1`</sub>..`P`<sub>`8`</sub>?

<div class="mut-concept-stage" id="mut-concept-lab">
<div class="mut-nav-toolbar">
  <button type="button" class="mut-mode-btn is-active" data-mc="weak">1. Weak Suite T (Happy Path Only)</button>
  <button type="button" class="mut-mode-btn" data-mc="mid">2. +Branch &amp; Boundary Tests (Improving)</button>
  <button type="button" class="mut-mode-btn" data-mc="strong">3. Strong Suite T (100% Killed!)</button>
  <button type="button" class="mut-mode-btn" data-mc="reset">4. Reset All (Free Toggle)</button>
</div>

<div class="mc-grid">
<div class="mc-card">
  <div>
    <div class="mc-origin-bar">
      <span>Original P ➔ Auto-injects 8 single-point faults to spawn 8 Mutants (P₁ ~ P₈)</span>
      <span id="mc-alive-summary" style="color: #be123c;">6 Mutants Alive</span>
    </div>
    <div class="mc-mutants-grid">
      <div class="mc-mutant-tile" data-mcard="P1"><div class="mc-mutant-id">P₁</div><div class="mc-mutant-kind">Boundary Shift</div><span class="mc-mutant-badge" id="mc-st-P1">Alive</span></div>
      <div class="mc-mutant-tile" data-mcard="P2"><div class="mc-mutant-id">P₂</div><div class="mc-mutant-kind">Logic Negation</div><span class="mc-mutant-badge" id="mc-st-P2">Alive</span></div>
      <div class="mc-mutant-tile" data-mcard="P3"><div class="mc-mutant-id">P₃</div><div class="mc-mutant-kind">Math Operator</div><span class="mc-mutant-badge" id="mc-st-P3">Alive</span></div>
      <div class="mc-mutant-tile" data-mcard="P4"><div class="mc-mutant-id">P₄</div><div class="mc-mutant-kind">Null Guard Miss</div><span class="mc-mutant-badge" id="mc-st-P4">Alive</span></div>
      <div class="mc-mutant-tile" data-mcard="P5"><div class="mc-mutant-id">P₅</div><div class="mc-mutant-kind">Off-by-One Loop</div><span class="mc-mutant-badge" id="mc-st-P5">Alive</span></div>
      <div class="mc-mutant-tile" data-mcard="P6"><div class="mc-mutant-id">P₆</div><div class="mc-mutant-kind">Stale State</div><span class="mc-mutant-badge" id="mc-st-P6">Alive</span></div>
      <div class="mc-mutant-tile" data-mcard="P7"><div class="mc-mutant-id">P₇</div><div class="mc-mutant-kind">Missing Throw</div><span class="mc-mutant-badge" id="mc-st-P7">Alive</span></div>
      <div class="mc-mutant-tile" data-mcard="P8"><div class="mc-mutant-id">P₈</div><div class="mc-mutant-kind">Short-Circuit Bug</div><span class="mc-mutant-badge" id="mc-st-P8">Alive</span></div>
    </div>
  </div>

  <div class="wbc-meters-box">
    <div class="wbc-meter-row">
      <span>Mutation Score (MS)</span>
      <div class="wbc-bar-bg"><div class="wbc-bar-fill" id="mc-bar-ms" style="width: 25%; background: #f59e0b;"></div></div>
      <span class="wbc-meter-val" id="mc-val-ms">2/8 (25%)</span>
    </div>
  </div>

  <div class="wbp-status-box" id="mc-diag-box">
    <strong>Conceptual Insight:</strong> Test suite <code>T</code> is currently too weak—<strong>6 mutants escaped detection</strong>! Click the test cases on the right to see how a strong test suite hunts them down.
  </div>
</div>

<div class="mc-card">
  <div>
    <span class="ep-badge-pill ep-badge-amber" id="mc-strength-badge">Suite Strength: Weak T</span>
    <h3 class="ep-title-text" style="font-size: 16px;">Test Suite T (Click to Add / Remove Test Cases)</h3>
  </div>

  <div class="mc-test-list">
    <button type="button" class="mc-test-btn is-active" data-mctest="t1">
      <div><div class="mc-test-title">t₁: Basic Happy Path</div><div class="mc-test-desc">Checks core math &amp; basic state updates (Kills P₃, P₆)</div></div>
      <span class="mc-test-pill">Added</span>
    </button>
    <button type="button" class="mc-test-btn" data-mctest="t2">
      <div><div class="mc-test-title">t₂: Branch &amp; Compound Condition Test</div><div class="mc-test-desc">Exercises else branches &amp; short-circuit logic (Kills P₂, P₈)</div></div>
      <span class="mc-test-pill">Not Added</span>
    </button>
    <button type="button" class="mc-test-btn" data-mctest="t3">
      <div><div class="mc-test-title">t₃: Exact Boundary Value Test (BVA)</div><div class="mc-test-desc">Hits exact On/Off seams &amp; loop bounds (Kills P₁, P₅)</div></div>
      <span class="mc-test-pill">Not Added</span>
    </button>
    <button type="button" class="mc-test-btn" data-mctest="t4">
      <div><div class="mc-test-title">t₄: Exception &amp; Null-Guard Test</div><div class="mc-test-desc">Asserts invalid inputs throw expected exceptions (Kills P₄, P₇)</div></div>
      <span class="mc-test-pill">Not Added</span>
    </button>
    <button type="button" class="mc-test-btn is-weak" data-mctest="t5">
      <div><div class="mc-test-title">t₅: Redundant / Assertion-Free Test (Useless!)</div><div class="mc-test-desc">Executes code without asserting outputs (Kills 0 mutants)</div></div>
      <span class="mc-test-pill">Not Added</span>
    </button>
  </div>

  <div style="font-size: 11.2px; color: #475569; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 7px; padding: 6px 9px; line-height: 1.35;">
    <strong>Core Takeaway:</strong> More tests ≠ better tests (see <code>t₅</code>); only a test suite <code>T</code> that kills every mutant provides real defect defense!
  </div>
</div>
</div>
</div>

<!--
This conceptual sandbox illustrates how Mutation Testing evaluates a test suite: a happy-path test `t1` kills only 2 of 8 mutants (25%), an assertion-free test `t5` kills 0 new mutants, and combining branch (`t2`), boundary (`t3`), and exception (`t4`) tests drives the Mutation Score to 100%.
-->
---
## Concrete Example: `getMax(x, y)` & Common Mutation Operators

<div class="card-deck">

> Testing `getMax(1, 1)` passes even when `>` is mutated to `<`—only an asymmetric test like **`(5, 2)` exposes the divergence and kills the mutant**!

<div class="two-columns">
<div class="card" data-marpit-fragment>

### `getMax(x, y)`: Original `P` vs. Mutant `P`<sub>`1`</sub>
```java
// Original Program P          // Mutant P1 (> mutated to <)
int getMax(int x, int y) {     int getMax(int x, int y) {
    int max;                       int max;
    if (x > y) max = x;            if (x < y) max = x; // Mutant!
    else max = y;                  else max = y;
    return max;                    return max;
}                              }
```
- **Weak Test `t1 = (1, 1)`:** `P(1,1) = 1` and `P1(1,1) = 1` → **Mutant `P1` Survives!**
- **Strong Test `t2 = (5, 2)`:** `P(5,2) = 5` vs. `P1(5,2) = 2` → **`P(t2) != P1(t2)` Kills `P1`!**

</div>
<div class="card" data-marpit-fragment>

### 6 Core Mutation Operators (PITest Mutators)
| Operator | PITest Mutator | Typical Single-Point Mutation | Blind Spot Exposed |
| :--- | :--- | :--- | :--- |
| **ROR** | `ConditionalsBoundary` | `>` ↔ `>=`, `<` ↔ `<=` | Missing BVA On/Off points |
| **COR** | `NegateConditionals` | `==` ↔ `!=`, `&&` ↔ `\|\|` | Weak branch/short-circuit tests |
| **AOR** | `MathMutator` | `+` ↔ `-`, `*` ↔ `/` | Symmetric inputs (`2 + 2`) |
| **INC** | `IncrementsMutator` | `i++` ↔ `i--`, `+=1` ↔ `-=1` | Loop step & counter updates |
| **RV** | `Primitive / EmptyReturns` | `return true` → `false`, `0` | **Assertion-free tests** |
| **VMC** | `VoidMethodCallMutator` | Remove `save()`, `clear()` | Unverified side effects |

</div>
</div>
</div>

<!--
`getMax(x, y)` shows immediately why `100%` line coverage with `t1 = (1, 1)` fails to catch `if (x < y)`, and how PITest's built-in mutation operators systematically probe for missing boundaries and assertions.
-->
---
## Two Theoretical Pillars & The 4-Stage RIPR Fault Model

<div class="card-deck">

> Why are **single-point First-Order Mutants** sufficient, and why do mutants still survive when the mutated line is executed?

<div class="two-columns">
<div class="card" data-marpit-fragment>

### Two Theoretical Pillars (DeMillo 1978; Offutt 1992)
1. **Competent Programmer Hypothesis (CPH):**
   - Skilled engineers write code that is already very close to correct in AST space—real residual bugs are tiny slips (`<=` vs. `<`, `&&` vs. `||`) matching single-point mutation operators!
2. **The Coupling Effect Hypothesis:**
   - Complex **higher-order faults** are tightly coupled to simple **first-order faults** in execution state space.
   - **Offutt (1992):** A test suite that kills **100% of First-Order Mutants** empirically kills **> 99.5% of 2nd- and 3rd-order complex mutants**!

</div>
<div class="card" data-marpit-fragment>

### The 4-Stage RIPR Chain to Kill a Mutant
1. **R — Reachability:** Execution flow must **reach** the mutated statement (`NO_COVERAGE` if unreached).
2. **I — Infection (Weak Mutation):** Executing the mutated line must **alter internal state** relative to `P` (requires BVA boundary inputs like `a = 2` for `a >= 2` → `a > 2`).
3. **P — Propagation:** The infected internal state must **propagate to the final output** without being masked or overwritten.
4. **R — Revealability (Strong Mutation):** The test's **`assertEquals` assertion** must check that output and fail!

</div>
</div>
</div>

<!--
DeMillo's Competent Programmer Hypothesis and Offutt's Coupling Effect justify using first-order mutants, while the RIPR model (Reachability, Infection, Propagation, Revealability) diagnoses why a mutant survives.

💡 難字與專業術語解說：
- Competent Programmer Hypothesis (CPH): 稱職程式設計師假設（假設工程師寫出的程式與正確版本在語法樹上僅有些微差距，因此微小變異算子能有效模擬真實缺陷）
- Coupling Effect Hypothesis: 耦合效應假設（能殺死所有一階單點微小變異體的敏銳測試集，亦能同時殺死 99.5% 以上複雜高階複合錯誤的實證定律）
- RIPR Model: RIPR 故障傳播模型（測試案例殺死變異體必經的可達、狀態感染、結果傳播與斷言揭露四階段）
-->
---
## Mutation Score (`MS = K / (M - E)`), Equivalent Mutants & Defense

<div class="card-deck">

> Not every mutant can be killed! Some mutations alter syntax while remaining **100% semantically identical to `P` on all possible inputs**.

<div class="two-columns">
<div class="card" data-marpit-fragment>

### Mutation Score Formula & Challenge
- **Formula:** **`MS = K / (M - E)`** (`K`: Killed, `M`: Total Mutants, `E`: **Equivalent Mutants** subtracted from denominator).
- **Challenge — Try to Kill These 2 Mutants:**
  ```java
  // Challenge 1 (Finding max VALUE: > mutated to >=)
  int max = arr[0];
  for (int x : arr) {
      if (x > max) max = x; // Mutant P1: if (x >= max) max = x;
  }
  // Challenge 2 (0-up loop: == mutated to >=)
  for (int i=0; i<n; i++) { if (i == 10) break; } // P2: if (i >= 10)
  ```
<button type="button" class="eq-reveal-btn" id="eq-reveal-trigger">Click to Reveal: Why Can Neither Be Killed?</button>
<div class="eq-reveal-box" id="eq-reveal-content">
  <strong>Equivalent Mutants (E):</strong> Although AST syntax differs, output is <strong>100% identical for all inputs</strong> (<code>P₁</code> overwrites <code>max</code> with the same equal value; <code>P₂</code> counts up from 0 and always hits 10 first). Subtract <code>E</code> from <code>M - E</code>!
</div>

</div>
<div class="card" data-marpit-fragment>

### 5 Industrial Defenses Against Equivalent Mutants
- Detecting equivalence is theoretically **undecidable (Halting Problem)**, so industry uses a 5-layer defense:
  1. **Selective Mutation (`PITest DEFAULTS`):** Disable operators prone to high equivalence noise.
  2. **Trivial Compiler Equivalence (TCE):** Compare optimized bytecode of `P` and `P_i`; identical bytecode auto-prunes **30%–40%** of equivalent mutants!
  3. **Static Filtering:** Skip logging, getters/setters, and `toString()`.
  4. **Pragmatic Thresholds (`75%–85% MS`):** Never chase 100% MS blindly when ~5%–15% of survivors are equivalent.
  5. **LLM / AI Semantic Triage:** Ask AI to prove equivalence or synthesize a boundary kill input!

</div>
</div>
</div>

<!--
Equivalent mutants (`E`) are syntactically different but semantically identical across all inputs and must be subtracted from the denominator `M - E`. In practice, selective mutators, Trivial Compiler Equivalence (TCE), pragmatic 75%-85% thresholds, and LLM triage keep equivalent-mutant overhead manageable.
-->
---
## Mutation Walkthrough 1: Array Max Index `p(a)`

<div class="card-deck">

> Given `p(a)` (returns the index `r` of the maximum element in a 3-element array) and 4 mutants `P1..P4`, evaluate `T = {t1, t2, t3}`!

<div class="two-columns">
<div class="card" data-marpit-fragment>

### Original `p(a)` & 4 Mutants (`P1..P4`)
```python
def p(a): # Returns index r of max value
    r = 0
    for i in [1, 2]:
        if a[i] > a[r]: r = i
    return r
# P1: for i in [0, 1, 2]     (checks i=0)
# P2: if i > a[r]: r = i     (compares index i)
# P3: if a[i] >= a[r]: r = i (> mutated to >=)
# P4: if True: r = i         (always returns 2)
```
- **`P1` is an Equivalent Mutant (`E = 1`):** At `i = 0`, `a[0] > a[0]` is always `False`.
- **`P3` Survives `t1..t3`:** Adding duplicate-max **`t4 = [2, 2, 1]`** makes `P` return `0` (first max index) while `P3` returns `1` (**Killed! `MS: 66.7% → 100%`**).

</div>
<div class="card" data-marpit-fragment>

### Mutant Execution & Hunting Matrix
| Test Case | Orig `P` | `P1` (`[0,1,2]`) | `P2` (`i>a[r]`) | `P3` (`>=`) | `P4` (`True`) |
| :---: | :---: | :---: | :---: | :---: | :---: |
| **`t1=[1,2,3]`** | `2` | `2` | <strong>`1` (Kill)</strong> | `2` | `2` |
| **`t2=[1,2,1]`** | `1` | `1` | `1` | `1` | <strong>`2` (Kill)</strong> |
| **`t3=[3,1,2]`** | `0` | `0` | `0` | `0` | <strong>`2` (Kill)</strong> |
| **Initial Status** | Base | <strong>Equiv (`E`)</strong> | **Killed** | **Alive!** | **Killed** |
| **Add `t4=[2,2,1]`** | `0` | `0` | `2` | <strong>`1` (Kill!)</strong> | `2` |

</div>
</div>
</div>

<!--
Notice the contrast: when returning the maximum VALUE (`max = x`), mutating `>` to `>=` is an Equivalent Mutant; but when returning the first maximum INDEX (`r = i`), mutating `>` to `>=` changes the output on duplicate maxima `[2, 2, 1]` from index `0` to index `1`!
-->
---
## Mutation Walkthrough 2: 5-Mutant Hunting Matrix (`func(X, Y)`)

<div class="card-deck">

> Given `func(X, Y)`, 5 non-equivalent mutants `P1..P5`, and initial suite `T = {(12,1), (6,5), (7,11)}`, compute `MS` and design kill inputs!

<div class="two-columns">
<div class="card" data-marpit-fragment>

### Original `func(X, Y)` & 5 Mutants
```java
int func(int X, int Y) {
    if ((X > 10) && (Y == 1))  // P1: X >= 10
        X = 1;                 // P2: && -> ||
    else if ((X - Y) < 2)      // P3: <= 2
        X = 2;
    if (Y > 10)                // P4: Y >= 10
        X = 3;                 // P5: X = 4
    return X;
}
```
- **Initial Score:** `t3=(7,11)` kills `P2` and `P5` → **`MS = 2 / 5 = 40%`**.
- **3 Boundary Supplements → `100% MS`:**
  - Kill `P1`: **`t4 = (10, 1)`** (`P=2, P1=1`)
  - Kill `P3`: **`t5 = (8, 6)`** (`P=8, P3=2`)
  - Kill `P4`: **`t6 = (7, 10)`** (`P=2, P4=3`)

</div>
<div class="card" data-marpit-fragment>

### Hunting Matrix (`MS: 40% → 100%`)
| Program / Mutant | `t1=(12,1)` | `t2=(6,5)` | `t3=(7,11)` | Status & Remedy |
| :--- | :---: | :---: | :---: | :--- |
| **Original `P`** | **`1`** | **`2`** | **`3`** | Baseline |
| <strong>`P1` (`X>=10`)</strong> | `1` | `2` | `3` | **Alive** → Add **`(10,1)`** |
| <strong>`P2` (`&&→\|\|`)</strong> | `1` | `2` | <strong>`1` (Kill)</strong> | **Killed by `t3`** |
| <strong>`P3` (`<2→<=2`)</strong> | `1` | `2` | `3` | **Alive** → Add **`(8,6)`** |
| <strong>`P4` (`Y>=10`)</strong> | `1` | `2` | `3` | **Alive** → Add **`(7,10)`** |
| <strong>`P5` (`X=3→4`)</strong> | `1` | `2` | <strong>`4` (Kill)</strong> | **Killed by `t3`** |

</div>
</div>
</div>

<!--
Surviving relational mutants (`>` mutated to `>=` in `P1`, `P3`, and `P4`) are always killed by exact BVA boundary values (`X == 10` in `(10, 1)`, `X - Y == 2` in `(8, 6)`, and `Y == 10` in `(7, 10)`).
-->
---
## Interactive Mutation Testing Lab: Live RIPR & Killing Mutants (`MS = K/(M-E)`)

<div class="mut-interactive-stage" id="mut-explorer">
<div class="mut-nav-toolbar">
  <button type="button" class="mut-mode-btn is-active" data-mut="s1">1. Weak Suite (t₁, t₂) → MS=40%</button>
  <button type="button" class="mut-mode-btn" data-mut="s2">2. +Boundary t₃(10,1) → Kill P₁ (60%)</button>
  <button type="button" class="mut-mode-btn" data-mut="s3">3. +Boundary t₄(8,6) → Kill P₃ (80%)</button>
  <button type="button" class="mut-mode-btn" data-mut="s4">4. +Boundary t₅(7,10) → 100% MS!</button>
  <button type="button" class="mut-mode-btn" data-mut="s5">5. Why Equivalent P₆ Is Excluded (M-E)</button>
</div>

<div class="mut-content-grid">
<div class="mut-left-card">
  <div>
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
      <span style="font-size: 12px; font-weight: 800; color: #0b3c5d;">Target Code <code>func(X, Y)</code> &amp; 6 Injected Mutants (Click Any Row to Inspect RIPR):</span>
      <span style="font-size: 10.5px; font-weight: 700; color: #64748b;">M=6, E=1 ➔ Killable=5</span>
    </div>
    <table class="mut-code-table">
      <thead>
        <tr>
          <th style="width: 14%;">ID</th>
          <th style="width: 44%;">Original vs. Mutated Code</th>
          <th style="width: 20%;">Operator</th>
          <th style="width: 22%;">Live Status</th>
        </tr>
      </thead>
      <tbody>
        <tr class="mut-row is-focused" data-mid="P1">
          <td><strong>P₁</strong> (L2)</td>
          <td><code>X &gt; 10</code> ➔ <strong style="color:#b45309;"><code>X &gt;= 10</code></strong></td>
          <td>ROR (Boundary)</td>
          <td><span class="mut-status-pill is-alive" id="mut-st-P1">SURVIVED</span></td>
        </tr>
        <tr class="mut-row" data-mid="P2">
          <td><strong>P₂</strong> (L2)</td>
          <td><code>&amp;&amp; (Y==1)</code> ➔ <strong style="color:#0284c7;"><code>|| (Y==1)</code></strong></td>
          <td>COR (Logic)</td>
          <td><span class="mut-status-pill is-killed" id="mut-st-P2">KILLED (t₂)</span></td>
        </tr>
        <tr class="mut-row" data-mid="P3">
          <td><strong>P₃</strong> (L4)</td>
          <td><code>(X-Y) &lt; 2</code> ➔ <strong style="color:#b45309;"><code>(X-Y) &lt;= 2</code></strong></td>
          <td>ROR (Boundary)</td>
          <td><span class="mut-status-pill is-alive" id="mut-st-P3">SURVIVED</span></td>
        </tr>
        <tr class="mut-row" data-mid="P4">
          <td><strong>P₄</strong> (L6)</td>
          <td><code>Y &gt; 10</code> ➔ <strong style="color:#b45309;"><code>Y &gt;= 10</code></strong></td>
          <td>ROR (Boundary)</td>
          <td><span class="mut-status-pill is-alive" id="mut-st-P4">SURVIVED</span></td>
        </tr>
        <tr class="mut-row" data-mid="P5">
          <td><strong>P₅</strong> (L7)</td>
          <td><code>X = 3;</code> ➔ <strong style="color:#0284c7;"><code>X = 4;</code></strong></td>
          <td>AOR / Const</td>
          <td><span class="mut-status-pill is-killed" id="mut-st-P5">KILLED (t₂)</span></td>
        </tr>
        <tr class="mut-row" data-mid="P6">
          <td><strong>P₆</strong> (L4)</td>
          <td><code>(X-Y) &lt; 2</code> ➔ <strong style="color:#6b21a8;"><code>(X-Y) &lt;= 1</code></strong></td>
          <td>Equivalent (E)</td>
          <td><span class="mut-status-pill is-equiv" id="mut-st-P6">EQUIVALENT</span></td>
        </tr>
      </tbody>
    </table>
  </div>

  <div class="wbc-tc-section">
    <div class="wbc-tc-header">
      <span>Toggle Test Cases in Suite <code>T</code> (Watch Mutants Die in Real Time!):</span>
      <span id="mut-active-tc-label" style="color: #0284c7;">Active: 2 / 5 Tests</span>
    </div>
    <div style="display: grid; grid-template-columns: repeat(5, 1fr); gap: 5px;">
      <div class="wbc-tc-pill is-active" data-mtc="t1"><span>t₁(12,1)</span></div>
      <div class="wbc-tc-pill is-active" data-mtc="t2"><span>t₂(7,11)</span></div>
      <div class="wbc-tc-pill" data-mtc="t3"><span>t₃(10,1)</span></div>
      <div class="wbc-tc-pill" data-mtc="t4"><span>t₄(8,6)</span></div>
      <div class="wbc-tc-pill" data-mtc="t5"><span>t₅(7,10)</span></div>
    </div>
  </div>

  <div class="wbc-meters-box" style="padding: 6px 10px;">
    <div class="wbc-meter-row">
      <span>Stmt Cov (SC)</span>
      <div class="wbc-bar-bg"><div class="wbc-bar-fill" id="mut-bar-sc" style="width: 100%; background: #16a34a;"></div></div>
      <span class="wbc-meter-val" id="mut-val-sc">100% (8/8)</span>
    </div>
    <div class="wbc-meter-row">
      <span>Mutation Score</span>
      <div class="wbc-bar-bg"><div class="wbc-bar-fill" id="mut-bar-ms" style="width: 40%; background: #f59e0b;"></div></div>
      <span class="wbc-meter-val" id="mut-val-ms">40% (2/5)</span>
    </div>
  </div>
</div>

<div class="mut-right-card">
  <div>
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
      <span class="ep-badge-pill ep-badge-amber" id="mut-mode-badge">100% Statement Coverage ≠ High Quality!</span>
      <span style="font-size: 11.5px; font-weight: 800; color: #0f172a; font-family: 'Fira Code', monospace;" id="mut-score-formula">MS = 2 / (6 - 1) = 40%</span>
    </div>
    <table class="mut-matrix-table">
      <thead>
        <tr>
          <th>Prog \ Test</th>
          <th>t₁(12,1)</th>
          <th>t₂(7,11)</th>
          <th>t₃(10,1)</th>
          <th>t₄(8,6)</th>
          <th>t₅(7,10)</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <th>Orig <code>P</code></th>
          <td><strong>1</strong></td>
          <td><strong>3</strong></td>
          <td><strong>2</strong></td>
          <td><strong>8</strong></td>
          <td><strong>2</strong></td>
        </tr>
        <tr data-mrow="P1">
          <th>P₁ (<code>X&gt;=10</code>)</th>
          <td data-mcell="P1-t1">1</td>
          <td data-mcell="P1-t2">3</td>
          <td data-mcell="P1-t3">1 (Kill!)</td>
          <td data-mcell="P1-t4">8</td>
          <td data-mcell="P1-t5">2</td>
        </tr>
        <tr data-mrow="P2">
          <th>P₂ (<code>&amp;&amp;➔||</code>)</th>
          <td data-mcell="P2-t1">1</td>
          <td data-mcell="P2-t2">1 (Kill!)</td>
          <td data-mcell="P2-t3">1 (Kill!)</td>
          <td data-mcell="P2-t4">8</td>
          <td data-mcell="P2-t5">2</td>
        </tr>
        <tr data-mrow="P3">
          <th>P₃ (<code>&lt;=2</code>)</th>
          <td data-mcell="P3-t1">1</td>
          <td data-mcell="P3-t2">3</td>
          <td data-mcell="P3-t3">2</td>
          <td data-mcell="P3-t4">2 (Kill!)</td>
          <td data-mcell="P3-t5">2</td>
        </tr>
        <tr data-mrow="P4">
          <th>P₄ (<code>Y&gt;=10</code>)</th>
          <td data-mcell="P4-t1">1</td>
          <td data-mcell="P4-t2">3</td>
          <td data-mcell="P4-t3">2</td>
          <td data-mcell="P4-t4">8</td>
          <td data-mcell="P4-t5">3 (Kill!)</td>
        </tr>
        <tr data-mrow="P5">
          <th>P₅ (<code>X=4</code>)</th>
          <td data-mcell="P5-t1">1</td>
          <td data-mcell="P5-t2">4 (Kill!)</td>
          <td data-mcell="P5-t3">2</td>
          <td data-mcell="P5-t4">8</td>
          <td data-mcell="P5-t5">2</td>
        </tr>
        <tr data-mrow="P6">
          <th>P₆ (Equiv <code>E</code>)</th>
          <td data-mcell="P6-t1">1 (==P)</td>
          <td data-mcell="P6-t2">3 (==P)</td>
          <td data-mcell="P6-t3">2 (==P)</td>
          <td data-mcell="P6-t4">8 (==P)</td>
          <td data-mcell="P6-t5">2 (==P)</td>
        </tr>
      </tbody>
    </table>
  </div>

  <div>
    <div style="font-size: 11.5px; font-weight: 800; color: #0b3c5d; margin-bottom: 3px;" id="mut-ripr-header">
      RIPR 4-Stage Chain Diagnosis for Focused Mutant <code>P₁ (X &gt;= 10)</code>:
    </div>
    <div class="mut-ripr-chain">
      <div class="mut-ripr-step is-pass" id="mut-ripr-r"><span class="mut-ripr-title">1. Reachability</span><span class="mut-ripr-sub" id="mut-ripr-r-txt">✓ Line 2 Reached</span></div>
      <div class="mut-ripr-step is-fail" id="mut-ripr-i"><span class="mut-ripr-title">2. Infection</span><span class="mut-ripr-sub" id="mut-ripr-i-txt">✗ Need X==10!</span></div>
      <div class="mut-ripr-step is-fail" id="mut-ripr-p"><span class="mut-ripr-title">3. Propagation</span><span class="mut-ripr-sub" id="mut-ripr-p-txt">✗ State Same</span></div>
      <div class="mut-ripr-step is-fail" id="mut-ripr-rev"><span class="mut-ripr-title">4. Revealability</span><span class="mut-ripr-sub" id="mut-ripr-rev-txt">✗ P(t)==P₁(t)</span></div>
    </div>
  </div>

  <div id="mut-diag-box" style="padding: 7px 10px; border-radius: 8px; background: #fffbeb; border: 1.4px solid #f59e0b; color: #92400e; font-size: 11.6px; font-weight: 700; line-height: 1.35;">
    💡 <strong>Why P₁, P₃, P₄ Survive at 100% SC:</strong> <code>t₁(12,1)</code> and <code>t₂(7,11)</code> execute every line, but never test exact boundary seams (<code>X=10</code>, <code>X-Y=2</code>, <code>Y=10</code>) so <strong>Stage 2 (Infection)</strong> never triggers! Click Preset 2, 3, 4 above!
  </div>
</div>
</div>
</div>

<!--
This interactive Mutation Testing Simulator lets students experience how "Killing a Mutant" works dynamically. Even when `t1(12,1)` and `t2(7,11)` achieve 100% Statement Coverage, 3 boundary mutants (`P1: X>=10`, `P3: X-Y<=2`, `P4: Y>=10`) survive (`MS = 40%`) because Stage 2 (Infection) in the RIPR chain is never triggered!
-->
---
## Industrial Mutation Testing: `BinarySearch` Loop Mutants & PITest Report

<div class="split73">
<div class="left">

* **`BinarySearch` Loop Boundary Mutants (`bs02` & `bs03`):**
  ```java
  // Original: while (left <= right) | bs02: while (left < right) | bs03: while (left >= right)
  ```
  - **Kill `bs02` (`left < right` dropped `==`):** `search(1, [0, 1, 2])` hits `mid = 1` on the first pass and fails to kill `bs02`! Must provide an input that narrows down to the final 1-element window **`left == right`** (e.g., **`search(2, [0, 1, 2])`** or **`search(1, [1])`**)!
  - **Kill `bs03` (`left >= right` reversed):** A single-element array `[5]` (`left=0, right=0`) satisfies both `<=` and `>=`; any array with **`length >= 2`** (e.g., **`search(1, [0, 1, 2])`** where `0 >= 2` is `False`) skips the loop and kills `bs03` immediately!
* **Industrial Bytecode Mutation with PITest (`pitest-maven`):**
  - Runs `mvn test-compile org.pitest:pitest-maven:mutationCoverage` to mutate JVM bytecode in memory and classify every line as <strong>`KILLED` (green)</strong>, <strong>`SURVIVED` (light red)</strong>, <strong>`NO_COVERAGE` (dark red)</strong>, or **`TIMED_OUT`**.

</div>
<div class="right">

<img src="../../img/ch07/pitest_triangle_code.png" alt="PITest Bytecode Mutation Coverage Report" />

</div>
</div>

<!--
Look at `bs02` (`while (left < right)`) and `bs03` (`while (left >= right)`):
- To kill `bs02`, the binary search must narrow down to a 1-element window where `left == right` (such as hitting the last element `2` in `[0, 1, 2]`).
- To kill `bs03`, the array must have at least 2 elements (`left < right` initially) so `left >= right` immediately skips the loop and returns `-1`.

💡 難字與專業術語解說：
- PITest (PIT Mutation Testing): Java 工業級變異測試框架（直接在記憶體中篡改 JVM 位元組碼並平行執行 JUnit 測試，自動產出變異刪除率報告的工具）
-->
---
## 🧩 Conceptual Recap: Fill-in-the-Blank Quiz (Part 1)

<div class="word-bank">
  <span class="word-tag">Single Fault Assumption</span>
  <span class="word-tag">Fagan Inspection</span>
  <span class="word-tag">Metamorphic Testing</span>
  <span class="word-tag">Pesticide Paradox</span>
</div>

1. Repeating the exact same static test cases build after build eventually stops discovering new defects—a phenomenon known in ISTQB as the <span class="quiz-blank" data-answer="Pesticide Paradox">[ _________ ]</span>.
2. In AI vision, search engines, and LLMs where no single ground-truth answer exists (the Test Oracle Problem), <span class="quiz-blank" data-answer="Metamorphic Testing">[ _________ ]</span> verifies invariant relationships `R(f(x), f(x'))` across controlled input transformations `x → x'`.
3. Introduced at IBM in 1976, a formal <span class="quiz-blank" data-answer="Fagan Inspection">[ _________ ]</span> follows 6 structured steps with an independent Reader and Moderator, inspecting code at `200–400 LOC/hr` without debating solutions during the meeting.
4. Both Independent BVA (`4n + 1`, `6n + 1`) and Weak Equivalence Partitioning rely on the <span class="quiz-blank" data-answer="Single Fault Assumption">[ _________ ]</span>, varying one variable at a time while keeping other variables nominal or valid.

<!--
Let's review Part 1 of our Chapter 7 interactive fill-in-the-blank recap! Click each blank in the HTML slide to reveal and verify the key concept.
-->
---
## 🧩 Conceptual Recap: Fill-in-the-Blank Quiz (Part 2)

<div class="word-bank">
  <span class="word-tag">MC/DC (n + 1)</span>
  <span class="word-tag">Equivalent Mutants</span>
  <span class="word-tag">Pairwise (All-Pairs)</span>
  <span class="word-tag">Cyclomatic Complexity V(G)</span>
</div>

5. Based on NIST's finding that 67%–93% of bugs stem from 1-way or 2-way parameter interactions, <span class="quiz-blank" data-answer="Pairwise (All-Pairs)">[ _________ ]</span> testing uses IPO + Greedy heuristics to cover all value pairs in a fraction of the Cartesian product.
6. Mandated by DO-178C Level A avionics standards, <span class="quiz-blank" data-answer="MC/DC (n + 1)">[ _________ ]</span> proves that each atomic condition independently flips the decision outcome (Independence Pairs) in a linear minimum of `n + 1` test cases.
7. In McCabe's Basis Path Testing, <span class="quiz-blank" data-answer="Cyclomatic Complexity V(G)">[ _________ ]</span> (`E - N + 2` or `P + 1`) defines the exact number of linearly independent basis paths that guarantee 100% Statement and Branch Coverage.
8. In Mutation Testing (`MS = K / (M - E)`), mutated programs whose input-output behavior is mathematically identical to the original program for all possible inputs are called <span class="quiz-blank" data-answer="Equivalent Mutants">[ _________ ]</span>.

<!--
Here is Part 2 of our Chapter 7 interactive fill-in-the-blank recap, covering Pairwise testing, avionics MC/DC, McCabe's Cyclomatic Complexity V(G), and Equivalent Mutants.
-->
---
## Chapter 7 Summary: Software Testing I (Black-Box & White-Box Panorama)

<div class="card-deck">

> High-assurance unit verification integrates **Static Inspection**, **Black-Box Specification & Property Testing**, and **White-Box Structural Coverage, Basis Path & Mutation Hunting**.

<div class="two-columns">
<div class="card" data-marpit-fragment>

### 1. Principles, Inspection & Black-Box Arsenal
- **Foundations & Oracles (7.1):**
  - Respect ISTQB 7 principles, the Practical Test Pyramid, Behavior Venn Diagram (`S ∩ P ∩ T`), and overcome the AI Test Oracle Problem via **Metamorphic**, **Differential**, and **LLM-as-a-Judge** testing.
- **Static Inspection (7.2):**
  - Drain the testing iceberg early via **Fagan Inspections**, Clean Code checklists, **Code Smell refactoring**, and **OWASP Top 10 / SAST** gates.
- **Black-Box BVA, EP, Pairwise, State & PBT (7.3–7.4):**
  - Apply the **3-Step EP + BVA SOP**, **Single Invalid Rule**, <strong>IPO Pairwise (`AllPairs4J`)</strong>, **0-Switch/1-Switch State `@Nested` tests**, and **`jqwik` Property-Based Shrinking**.

</div>
<div class="card" data-marpit-fragment>

### 2. White-Box Coverage, Basis Path & Mutation
- **White-Box Structural Hierarchy (7.5):**
  - Start with Black-Box baselines, then diagnose uncovered bytecode branches with **JaCoCo** (`SC → BC / CC → MC/DC`), removing infeasible dead branches (`Triangle.java`).
- **Basis Path & Complexity Metrics:**
  - Derive **`V(G) = E - N + 2 = P + 1`** linearly independent basis paths, and pair `v(G)` with **Cognitive Complexity (`CogC`)** and **Guard Clauses** to flatten deep nesting.
- **Mutation Testing (`MS = K / (M - E)`):**
  - *Test the tests* via the **RIPR 4-stage fault chain** and **PITest** bytecode mutators to eliminate assertion-free false green lights!

</div>
</div>
</div>

<!--
This final summary ties together every discipline in Chapter 7 (Software Testing I): from static inspections and black-box partition/combinatorial/property testing, through white-box MC/DC, McCabe Basis Path Testing, Cognitive Complexity, and Mutation Analysis. In Chapter 8 (Software Testing II), we scale up to Integration Testing, Test Doubles, and System & Acceptance Testing!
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

  // =========================================================================
  // 4. Interactive Full-Page 3W2H Mind Map Controller
  // =========================================================================
  function init3W2HMindMap() {
    const stage = document.getElementById("mm-3w2h-root");
    if (!stage || stage.dataset.mmBound) return;
    stage.dataset.mmBound = "true";

    const rows = Array.from(stage.querySelectorAll(".mm-branch-row"));
    const btnToggleAll = document.getElementById("mm-btn-toggle-all");
    const btnStep = document.getElementById("mm-btn-step");

    function syncRowUI() {
      let expandedCount = 0;
      let firstCollapsedIdx = -1;
      rows.forEach((row, idx) => {
        const isCollapsed = row.classList.contains("is-collapsed");
        const pill = row.querySelector(".mm-toggle-pill");
        if (pill) {
          pill.textContent = isCollapsed ? "+" : "−";
        }
        if (!isCollapsed) {
          expandedCount++;
        } else if (firstCollapsedIdx === -1) {
          firstCollapsedIdx = idx;
        }
      });

      if (btnToggleAll) {
        if (expandedCount === rows.length) {
          btnToggleAll.textContent = "➖ Collapse All";
        } else {
          btnToggleAll.textContent = "➕ Expand All";
        }
      }
      if (btnStep) {
        if (firstCollapsedIdx === -1) {
          btnStep.textContent = "↺ Reset Branches [n]";
        } else {
          btnStep.textContent = "▶ Next Branch (" + (firstCollapsedIdx + 1) + "/" + rows.length + ") [n]";
        }
      }
    }

    function stepNextBranch() {
      const nextRow = rows.find(r => r.classList.contains("is-collapsed"));
      if (nextRow) {
        nextRow.classList.remove("is-collapsed");
      } else {
        rows.forEach(r => r.classList.add("is-collapsed"));
      }
      syncRowUI();
    }

    rows.forEach(row => {
      const node = row.querySelector(".mm-dim-node");
      if (!node) return;
      node.addEventListener("click", function(e) {
        e.stopPropagation();
        row.classList.toggle("is-collapsed");
        syncRowUI();
      });
    });

    if (btnToggleAll) {
      btnToggleAll.addEventListener("click", function(e) {
        e.stopPropagation();
        const allExpanded = rows.every(r => !r.classList.contains("is-collapsed"));
        rows.forEach(r => {
          if (allExpanded) {
            r.classList.add("is-collapsed");
          } else {
            r.classList.remove("is-collapsed");
          }
        });
        syncRowUI();
      });
    }

    if (btnStep) {
      btnStep.addEventListener("click", function(e) {
        e.stopPropagation();
        stepNextBranch();
      });
    }

    document.addEventListener("keydown", function(e) {
      if (e.key !== "n" && e.key !== "N") return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const activeEl = document.activeElement;
      if (activeEl && (activeEl.tagName === "INPUT" || activeEl.tagName === "TEXTAREA" || activeEl.isContentEditable)) return;

      const sec = root.closest("section");
      let isCurrentSlide = false;
      if (sec) {
        const hashId = (window.location.hash || "").replace(/^#/, "");
        if (hashId && sec.id === hashId) {
          isCurrentSlide = true;
        } else {
          const rect = sec.getBoundingClientRect();
          if (rect.width > 0 && rect.height > 0 && rect.top >= -100 && rect.top < window.innerHeight * 0.6) {
            isCurrentSlide = true;
          }
        }
      }
      if (isCurrentSlide) {
        e.preventDefault();
        e.stopPropagation();
        stepNextBranch();
      }
    });

    syncRowUI();
  }

// Mock DOM check for syntax
function initBvaInteractiveExplorer() {
  const stage = document.querySelector('.bva-interactive-stage');
  if (!stage) return;
  const btns = stage.querySelectorAll('.bva-mode-btn');
  const pts = stage.querySelectorAll('.bva-pt');
  const badge = stage.querySelector('#bva-mode-badge');
  const title = stage.querySelector('#bva-mode-title');
  const formula = stage.querySelector('#bva-stat-formula');
  const count = stage.querySelector('#bva-stat-count');
  const details = stage.querySelector('#bva-details-list');

  const configs = {
    'norm': {
      badge: 'Single Fault Assumption',
      badgeClass: 'bva-badge-blue',
      title: 'Normal Boundary Value Analysis',
      formula: '4n + 1',
      count: '9 Points',
      activeCats: ['nom', 'norm-bva'],
      details: [
        '<strong>Minimal Baseline Sampling:</strong> Tests min, min+, max-, max along each axis with norm fixed.',
        '<strong>Defect Target:</strong> Catches over 60% of common relational off-by-one errors with linear growth.',
        '<strong>Point Density:</strong> Lowest point count (<strong>9 points</strong> for 2 variables, 13 for 3).'
      ]
    },
    'robust': {
      badge: 'Robustness Defense',
      badgeClass: 'bva-badge-red',
      title: 'Robust Boundary Value Analysis',
      formula: '6n + 1',
      count: '13 Points',
      activeCats: ['nom', 'norm-bva', 'robust-bva'],
      details: [
        '<strong>Defensive Bounds Testing:</strong> Adds invalid <code>min-</code> and <code>max+</code> tips to each axis.',
        '<strong>Defect Target:</strong> Verifies exception handling and input validation against unexpected out-of-range values.',
        '<strong>Point Density:</strong> Adds 4 out-of-bounds cross points (<strong>13 points</strong> for 2 variables, 19 for 3).'
      ]
    },
    'worst-norm': {
      badge: 'Multiple Fault Interaction',
      badgeClass: 'bva-badge-amber',
      title: 'Worst-Case Normal BVA',
      formula: '5ⁿ',
      count: '25 Points',
      activeCats: ['nom', 'norm-bva', 'worst-norm'],
      details: [
        '<strong>Multi-Variable Combinations:</strong> Rejects Single Fault Assumption across all valid boundary values.',
        '<strong>Defect Target:</strong> Uncovers boundary coupling defects where two variables simultaneously reach extremes.',
        '<strong>Point Density:</strong> Fills the entire 5×5 valid grid (<strong>25 points</strong> for 2 variables, 125 for 3).'
      ]
    },
    'worst-robust': {
      badge: 'Full Cartesian Explosion',
      badgeClass: 'bva-badge-purple',
      title: 'Worst-Case Robust BVA',
      formula: '7ⁿ',
      count: '49 Points',
      activeCats: ['nom', 'norm-bva', 'robust-bva', 'worst-norm', 'worst-robust'],
      details: [
        '<strong>Exhaustive Boundary Grid:</strong> Every valid and invalid boundary point crossed across all variables.',
        '<strong>Defect Target:</strong> High-reliability avionics and mission-critical controls where multi-faults are fatal.',
        '<strong>Point Density:</strong> Maximally dense sampling (<strong>49 points</strong> for 2 variables, 343 for 3).'
      ]
    }
  };

  btns.forEach(btn => {
    btn.addEventListener('click', function(e) {
      e.stopPropagation();
      const mode = this.getAttribute('data-bva');
      const cfg = configs[mode];
      if (!cfg) return;

      btns.forEach(b => b.classList.remove('is-active'));
      this.classList.add('is-active');

      pts.forEach(pt => {
        const cat = pt.getAttribute('data-cat');
        if (cfg.activeCats.includes(cat)) {
          pt.classList.add('is-active');
          pt.classList.remove('is-dimmed');
        } else {
          pt.classList.remove('is-active');
          pt.classList.add('is-dimmed');
        }
      });

      if (badge) {
        badge.textContent = cfg.badge;
        badge.className = 'bva-badge-pill ' + cfg.badgeClass;
      }
      if (title) title.textContent = cfg.title;
      if (formula) formula.textContent = cfg.formula;
      if (count) count.textContent = cfg.count;
      if (details) {
        details.innerHTML = cfg.details.map(d => `<li>${d}</li>`).join('');
      }
    });
  });

  const activeBtn = stage.querySelector('.bva-mode-btn.is-active') || btns[0];
  if (activeBtn) activeBtn.click();
}

function initEpInteractiveExplorer() {
  const stage = document.querySelector('.ep-interactive-stage');
  if (!stage) return;
  const btns = stage.querySelectorAll('.ep-mode-btn');
  const pins = stage.querySelectorAll('.ep-pin');
  const badge = stage.querySelector('#ep-mode-badge');
  const title = stage.querySelector('#ep-mode-title');
  const formula = stage.querySelector('#ep-stat-formula');
  const count = stage.querySelector('#ep-stat-count');
  const details = stage.querySelector('#ep-details-list');

  const configs = {
    'weak-norm': {
      badge: 'Valid Only • Single Fault',
      badgeClass: 'ep-badge-green',
      title: 'Weak Normal Equivalence Partitioning',
      formula: 'max(|P₁|, |P₂|)',
      count: '3 Cases',
      activePins: ['p_v11_v21', 'p_v12_v22', 'p_v13_v21'],
      details: [
        '<strong>Minimal Valid Coverage:</strong> Each valid equivalence class appears in at least one test case.',
        '<strong>Single Fault Hypothesis:</strong> Assumes functional defects are exposed when an individual partition is exercised.',
        '<strong>Execution Cost:</strong> Most economical baseline (<strong>max(3, 2) = 3 cases</strong>).'
      ]
    },
    'strong-norm': {
      badge: 'Valid Only • Multi-Fault Interaction',
      badgeClass: 'ep-badge-blue',
      title: 'Strong Normal Equivalence Partitioning',
      formula: '|P₁| × |P₂|',
      count: '6 Cases',
      activePins: ['p_v11_v21', 'p_v11_v22', 'p_v12_v21', 'p_v12_v22', 'p_v13_v21', 'p_v13_v22'],
      details: [
        '<strong>Full Valid Cartesian Product:</strong> Tests all combinations of valid equivalence classes.',
        '<strong>Interaction Defect Target:</strong> Catches multi-parameter coupling issues where two valid values conflict.',
        '<strong>Execution Cost:</strong> Multiplicative growth across valid inputs (<strong>3 × 2 = 6 cases</strong>).'
      ]
    },
    'weak-robust': {
      badge: 'Single Invalid Rule • Exception Defense',
      badgeClass: 'ep-badge-amber',
      title: 'Weak Robust Equivalence Partitioning',
      formula: 'max(|P₁|, |P₂) + ∑(Invalid)',
      count: '7 Cases',
      activePins: ['p_v11_v21', 'p_v12_v22', 'p_v13_v21', 'p_i11_v21', 'p_i12_v21', 'p_v11_i21', 'p_v11_i22'],
      details: [
        '<strong>Single-Invalid Isolation Rule:</strong> Each invalid class tested strictly in isolation against valid peers.',
        '<strong>Anti-Masking Defense:</strong> Avoids testing two invalid inputs simultaneously, preventing early abort from hiding secondary bugs.',
        '<strong>Execution Cost:</strong> Linear addition of invalid classes (<strong>3 valid + 4 invalid = 7 cases</strong>).'
      ]
    },
    'strong-robust': {
      badge: 'Full Cartesian Grid • Extreme Robustness',
      badgeClass: 'ep-badge-purple',
      title: 'Strong Robust Equivalence Partitioning',
      formula: '(|P₁|+2) × (|P₂|+2)',
      count: '20 Cases',
      activePins: 'all',
      details: [
        '<strong>Exhaustive Partition Grid:</strong> Tests every combination of valid and invalid classes.',
        '<strong>Multiple Error Defense:</strong> Verifies how system behaves when multiple illegal inputs collide simultaneously.',
        '<strong>Execution Cost:</strong> Full Cartesian explosion (<strong>5 × 4 = 20 cases</strong>).'
      ]
    }
  };

  btns.forEach(btn => {
    btn.addEventListener('click', function(e) {
      e.stopPropagation();
      const mode = this.getAttribute('data-ep');
      const cfg = configs[mode];
      if (!cfg) return;

      btns.forEach(b => b.classList.remove('is-active'));
      this.classList.add('is-active');

      pins.forEach(pin => {
        const id = pin.getAttribute('data-pin-id');
        if (cfg.activePins === 'all' || cfg.activePins.includes(id)) {
          pin.classList.add('is-active-pin');
        } else {
          pin.classList.remove('is-active-pin');
        }
      });

      if (badge) {
        badge.textContent = cfg.badge;
        badge.className = 'ep-badge-pill ' + cfg.badgeClass;
      }
      if (title) title.textContent = cfg.title;
      if (formula) formula.textContent = cfg.formula;
      if (count) count.textContent = cfg.count;
      if (details) {
        details.innerHTML = cfg.details.map(d => `<li>${d}</li>`).join('');
      }
    });
  });

  const activeBtn = stage.querySelector('.ep-mode-btn.is-active') || btns[0];
  if (activeBtn) activeBtn.click();
}

function initBinarySearchInteractive() {
  const stage = document.querySelector('.bs-interactive-stage');
  if (!stage) return;
  const inputK = stage.querySelector('#bs-input-k');
  const btnStep = stage.querySelector('#bs-btn-step');
  const btnReset = stage.querySelector('#bs-btn-reset');
  const statusText = stage.querySelector('#bs-status-text');
  const statusTag = stage.querySelector('#bs-status-tag');
  const pills = stage.querySelectorAll('.bs-quick-pill');
  const cells = stage.querySelectorAll('.bs-array-cell');

  const arr = [3, 7, 11, 15, 19, 23, 27, 31, 35, 39, 43];
  const maxIdx = arr.length - 1;
  let target = 35;
  let steps = [];
  let currentStepIdx = 0;

  function calculateSteps(k) {
    let low = 0, high = maxIdx;
    const history = [];

    while (low <= high) {
      const mid = Math.floor((low + high) / 2);
      const val = arr[mid];
      if (val === k) {
        history.push({
          low, high, mid,
          found: true,
          done: true,
          tag: 'HIT FOUND',
          tagBg: '#dcfce7', tagColor: '#15803d',
          text: 'Found key ' + k + ' at index ' + mid + '! (arr[' + mid + '] == ' + k + ')'
        });
        break;
      } else if (val < k) {
        history.push({
          low, high, mid,
          found: false,
          done: false,
          tag: 'ELIMINATE LEFT',
          tagBg: '#e0f2fe', tagColor: '#0369a1',
          text: 'arr[' + mid + ']=' + val + ' < ' + k + ' → Eliminate left [0..' + mid + '], set low = ' + (mid + 1)
        });
        low = mid + 1;
      } else {
        history.push({
          low, high, mid,
          found: false,
          done: false,
          tag: 'ELIMINATE RIGHT',
          tagBg: '#fef3c7', tagColor: '#b45309',
          text: 'arr[' + mid + ']=' + val + ' > ' + k + ' → Eliminate right [' + mid + '..' + maxIdx + '], set high = ' + (mid - 1)
        });
        high = mid - 1;
      }
    }

    if (low > high) {
      history.push({
        low, high, mid: -1,
        found: false,
        done: true,
        tag: 'NOT FOUND',
        tagBg: '#ffe4e6', tagColor: '#be123c',
        text: 'Target ' + k + ' not found in array! low (' + low + ') > high (' + high + ') → return -1'
      });
    }

    return history;
  }

  function renderState() {
    const s = steps[currentStepIdx];
    if (!s) return;

    cells.forEach((cell, idx) => {
      cell.className = 'bs-array-cell';
      cell.querySelectorAll('.bs-pointer-pill').forEach(p => p.remove());

      if (idx < s.low || idx > s.high) {
        cell.classList.add('is-eliminated');
      }

      if (s.found && idx === s.mid) {
        cell.classList.add('is-found');
      } else if (idx === s.mid && !s.done) {
        cell.classList.add('is-mid');
      }

      // Add pointer pills
      if (idx === s.low && s.low <= maxIdx && s.low >= 0) {
        cell.insertAdjacentHTML('beforeend', '<span class="bs-pointer-pill bs-ptr-low">low</span>');
      }
      if (idx === s.mid && s.mid >= 0) {
        const midBg = s.found ? 'style="background:#16a34a;"' : '';
        const midText = s.found ? 'hit!' : 'mid';
        cell.insertAdjacentHTML('beforeend', '<span class="bs-pointer-pill bs-ptr-mid" ' + midBg + '>' + midText + '</span>');
      }
      if (idx === s.high && s.high <= maxIdx && s.high >= 0) {
        cell.insertAdjacentHTML('beforeend', '<span class="bs-pointer-pill bs-ptr-high">high</span>');
      }
    });

    if (statusText) statusText.textContent = 'Step ' + (currentStepIdx + 1) + '/' + steps.length + ': ' + s.text;
    if (statusTag) {
      statusTag.textContent = s.tag;
      statusTag.style.background = s.tagBg;
      statusTag.style.color = s.tagColor;
    }

    if (btnStep) {
      if (s.done) {
        btnStep.textContent = '↺ Replay';
      } else {
        btnStep.textContent = '▶ Next Step (' + (currentStepIdx + 2) + '/' + steps.length + ')';
      }
    }
  }

  function resetSearch() {
    if (!inputK) return;
    const val = parseInt(inputK.value, 10);
    target = isNaN(val) ? 23 : val;
    steps = calculateSteps(target);
    currentStepIdx = 0;
    renderState();
  }

  pills.forEach(p => {
    p.addEventListener('click', function(e) {
      e.stopPropagation();
      const val = parseInt(this.getAttribute('data-k'), 10);
      inputK.value = val;
      resetSearch();
    });
  });

  if (inputK) {
    inputK.addEventListener('change', resetSearch);
    inputK.addEventListener('input', resetSearch);
  }

  if (btnStep) {
    btnStep.addEventListener('click', function(e) {
      e.stopPropagation();
      if (steps[currentStepIdx] && steps[currentStepIdx].done) {
        currentStepIdx = 0;
      } else {
        currentStepIdx = Math.min(currentStepIdx + 1, steps.length - 1);
      }
      renderState();
    });
  }

  if (btnReset) {
    btnReset.addEventListener('click', function(e) {
      e.stopPropagation();
      resetSearch();
    });
  }

  resetSearch();
}

function initAltPairwiseExplorer() {
  const stage = document.getElementById('alt-pairwise-explorer');
  if (!stage || stage.dataset.altBound) return;
  stage.dataset.altBound = 'true';

  const altBtns = Array.from(stage.querySelectorAll('.alt-step-btn'));
  const altNext = stage.querySelector('#alt-next-btn');
  const altReset = stage.querySelector('#alt-reset-btn');
  const altBadge = stage.querySelector('#alt-step-badge');
  const altScope = stage.querySelector('#alt-scope-label');
  const altTitle = stage.querySelector('#alt-step-title');
  const altKpiRows = stage.querySelector('#alt-kpi-rows');
  const altKpiComp = stage.querySelector('#alt-kpi-comp');
  const altGuide = stage.querySelector('#alt-guide-list');
  const altThs = Array.from(stage.querySelectorAll('#alt-matrix-table thead th[data-col]'));
  const altTrs = Array.from(stage.querySelectorAll('#alt-matrix-table tbody tr'));

  const altData = [
    {
      step: 1, scope: 'Params: W(3)', title: 'Sort Descending, Fill W & Reserve Buffer Rows', rows: '6 rows', comp: '3 base', activeCol: 0,
      grid: [['w1','','','','',''],['w1','','','','',''],['(gap)','','','','',''],['w2','','','','',''],['w2','','','','',''],['(gap)','','','','',''],['w3','','','','',''],['w3','','','','','']],
      swaps: [], patches: [],
      bullets: [
        '<strong>Largest Domain First:</strong> Place <code>W (w1, w2, w3)</code> leftmost and sort remaining parameters by cardinality descending.',
        '<strong>Repeat by Next Domain Size:</strong> Since <code>X</code> has 2 values, repeat each <code>w</code> twice (Rows 1-2, 4-5, 7-8).',
        '<strong>Reserve Buffer Rows:</strong> Leave <strong>Rows 3 and 6</strong> blank for patching missing pairs when later columns arrive!'
      ]
    },
    {
      step: 2, scope: 'Params: W(3) × X(2)', title: 'Interleave Second Parameter X (x1, x2)', rows: '6 rows', comp: '6 / 6 (100%)', activeCol: 1,
      grid: [['w1','x1','','','',''],['w1','x2','','','',''],['(gap)','','','','',''],['w2','x1','','','',''],['w2','x2','','','',''],['(gap)','','','','',''],['w3','x1','','','',''],['w3','x2','','','','']],
      swaps: [], patches: [],
      bullets: [
        '<strong>Interleaving Pairs:</strong> Alternate <code>x1, x2</code> across each <code>w</code> block.',
        '<strong>Complete W × X Coverage:</strong> All 6 pairs of <code>(w1..w3) × (x1, x2)</code> are covered in 6 rows!'
      ]
    },
    {
      step: 3, scope: 'Params: W(3) × X(2) × Y(2)', title: 'Add Y and Swap Block Rows 4-5 (y2, y1)', rows: '6 rows', comp: '12 ➔ 6 (-50%)', activeCol: 2,
      grid: [['w1','x1','y1','','',''],['w1','x2','y2','','',''],['(gap)','','','','',''],['w2','x1','y2 ⇄','','',''],['w2','x2','y1 ⇄','','',''],['(gap)','','','','',''],['w3','x1','y1','','',''],['w3','x2','y2','','','']],
      swaps: ['3-2','4-2'], patches: [],
      bullets: [
        '<strong>Why Not Plain y1, y2?</strong> Without swapping, <code>x1</code> only ever pairs with <code>y1</code> and <code>x2</code> with <code>y2</code>!',
        '<strong>Swap Rows 4-5:</strong> Flipping Row 4-5 to <code>y2, y1</code> immediately covers all <code>W × Y</code> and <code>X × Y</code> pairs.'
      ]
    },
    {
      step: 4, scope: 'Params: W × X × Y × Z', title: 'Add Z and Swap Block Rows 7-8 (z2, z1)', rows: '6 rows', comp: '24 ➔ 6 (-75%)', activeCol: 3,
      grid: [['w1','x1','y1','z1','',''],['w1','x2','y2','z2','',''],['(gap)','','','','',''],['w2','x1','y2','z1','',''],['w2','x2','y1','z2','',''],['(gap)','','','','',''],['w3','x1','y1','z2 ⇄','',''],['w3','x2','y2','z1 ⇄','','']],
      swaps: ['6-3','7-3'], patches: [],
      bullets: [
        '<strong>Rotate Swap Block:</strong> Since <code>Y</code> swapped Rows 4-5, <code>Z</code> swaps <strong>Rows 7-8 (z2, z1)</strong>.',
        '<strong>Zero Extra Rows:</strong> All 2-way pairs across 4 parameters are covered in still just <strong>6 rows</strong> (vs. 24 full combinations)!'
      ]
    },
    {
      step: 5, scope: 'Params: W × X × Y × Z × P', title: 'Add P and Swap Block Rows 1-2 (p2, p1)', rows: '6 rows', comp: '48 ➔ 6 (-88%)', activeCol: 4,
      grid: [['w1','x1','y1','z1','p2 ⇄',''],['w1','x2','y2','z2','p1 ⇄',''],['(gap)','','','','',''],['w2','x1','y2','z1','p1',''],['w2','x2','y1','z2','p2',''],['(gap)','','','','',''],['w3','x1','y1','z2','p1',''],['w3','x2','y2','z1','p2','']],
      swaps: ['0-4','1-4'], patches: [],
      bullets: [
        '<strong>Final Unused Block:</strong> Rotate the swap to <strong>Rows 1-2 (p2, p1)</strong>.',
        '<strong>88% Compression:</strong> All 2-way pairs across 5 parameters (48 full combinations) fit into just <strong>6 rows</strong>!'
      ]
    },
    {
      step: 6, scope: 'Params: W × X × Y × Z × P × Q', title: 'Add Q & Patch Missing Pairs via Buffer Rows 3, 6', rows: '8 rows', comp: '96 ➔ 8 (-92%)', activeCol: 5,
      grid: [['w1','x1','y1','z1','p2','q1'],['w1','x2','y2','z2','p1','q2'],['*','x2','*','*','*','q1'],['w2','x1','y2','z1','p1','q1'],['w2','x2','y1','z2','p2','q2'],['*','x1','*','*','*','q2'],['w3','x1','y1','z2','p1','q1'],['w3','x2','y2','z1','p2','q2']],
      swaps: [], patches: ['2-1','2-5','5-1','5-5'],
      bullets: [
        '<strong>All 3 Swap Slots Used:</strong> Adding 6th parameter <code>Q</code> leaves <code>(x2, q1)</code> and <code>(x1, q2)</code> uncovered.',
        '<strong>Buffer Rows Activate:</strong> Fill reserved <strong>Row 3 with (x2, q1)</strong> and <strong>Row 6 with (x1, q2)</strong> (<code>*</code> = any valid value) — <strong>8 rows</strong> replace <strong>96</strong>!'
      ]
    }
  ];
  let altCur = 0;

  function renderAlt(idx) {
    altCur = idx;
    const d = altData[idx];
    if (!d) return;
    altBtns.forEach((b, i) => b.classList.toggle('is-active', i === idx));
    if (altBadge) altBadge.textContent = `STEP ${d.step} / 6`;
    if (altScope) altScope.textContent = d.scope;
    if (altTitle) altTitle.textContent = d.title;
    if (altKpiRows) altKpiRows.textContent = d.rows;
    if (altKpiComp) altKpiComp.textContent = d.comp;
    if (altGuide) altGuide.innerHTML = d.bullets.map(b => `<li>${b}</li>`).join('');
    altThs.forEach((th, c) => th.classList.toggle('is-col-active', c === d.activeCol));
    const swapSet = new Set(d.swaps);
    const patchSet = new Set(d.patches);
    altTrs.forEach((tr, r) => {
      const tds = tr.querySelectorAll('td');
      for (let c = 0; c < 6; c++) {
        const td = tds[c + 1];
        if (!td) continue;
        td.textContent = d.grid[r][c];
        td.className = '';
        const key = `${r}-${c}`;
        if (patchSet.has(key)) td.className = 'is-patched';
        else if (swapSet.has(key)) td.className = 'is-swapped';
        else if (c === d.activeCol && d.grid[r][c] && d.grid[r][c] !== '(gap)' && d.grid[r][c] !== '*') td.className = 'is-new-col';
      }
    });
  }
  altBtns.forEach((b, idx) => b.addEventListener('click', e => { e.stopPropagation(); renderAlt(idx); }));
  if (altNext) altNext.addEventListener('click', e => { e.stopPropagation(); renderAlt((altCur + 1) % 6); });
  if (altReset) altReset.addEventListener('click', e => { e.stopPropagation(); renderAlt(0); });
  renderAlt(0);
}

function initGreedyIpoExplorer() {
  const stage = document.getElementById('greedy-explorer');
  if (!stage || stage.dataset.greedyBound) return;
  stage.dataset.greedyBound = 'true';

  const stepBtns = Array.from(stage.querySelectorAll('.greedy-step-btn'));
  const nextBtn = stage.querySelector('#greedy-next-btn');
  const resetBtn = stage.querySelector('#greedy-reset-btn');
  const stepBadge = stage.querySelector('#greedy-step-badge');
  const baseInfo = stage.querySelector('#greedy-base-info');
  const scoreM1 = stage.querySelector('#greedy-score-m1');
  const pairsM1 = stage.querySelector('#greedy-pairs-m1');
  const scoreM2 = stage.querySelector('#greedy-score-m2');
  const pairsM2 = stage.querySelector('#greedy-pairs-m2');
  const evalM1 = stage.querySelector('#greedy-eval-m1');
  const evalM2 = stage.querySelector('#greedy-eval-m2');
  const winnerBanner = stage.querySelector('#greedy-winner-banner');
  const tableRows = Array.from(stage.querySelectorAll('#greedy-trace-table tbody tr'));
  const progStat = stage.querySelector('#greedy-prog-stat');
  const progBar = stage.querySelector('#greedy-prog-bar');
  const pairTags = Array.from(stage.querySelectorAll('.greedy-pair-tag'));

  const stepData = [
    {
      step: 1,
      base: '(Time = t₁, Day = d₁)',
      m1Score: '+3 New Pairs',
      m1Pairs: 't₁d₁, t₁m₁, d₁m₁',
      m2Score: '+3 New Pairs',
      m2Pairs: 't₁d₁, t₁m₂, d₁m₂',
      winner: 'm₁',
      reason: 'Tie-breaker',
      testCase: '(t₁, d₁, m₁)',
      cumPairs: '3 / 16 Pairs (19%)',
      pct: 18.75,
      newPairs: ['t1d1', 't1m1', 'd1m1'],
      cumPairsList: ['t1d1', 't1m1', 'd1m1']
    },
    {
      step: 2,
      base: '(Time = t₁, Day = d₂)',
      m1Score: '+2 (t₁m₁ seen)',
      m1Pairs: 't₁d₂, d₂m₁',
      m2Score: '+3 New Pairs',
      m2Pairs: 't₁d₂, t₁m₂, d₂m₂',
      winner: 'm₂',
      reason: 'Higher Score (+3 vs +2)',
      testCase: '(t₁, d₂, m₂)',
      cumPairs: '6 / 16 Pairs (38%)',
      pct: 37.5,
      newPairs: ['t1d2', 't1m2', 'd2m2'],
      cumPairsList: ['t1d1', 't1m1', 'd1m1', 't1d2', 't1m2', 'd2m2']
    },
    {
      step: 3,
      base: '(Time = t₂, Day = d₁)',
      m1Score: '+2 (d₁m₁ seen)',
      m1Pairs: 't₂d₁, t₂m₁',
      m2Score: '+3 New Pairs',
      m2Pairs: 't₂d₁, t₂m₂, d₁m₂',
      winner: 'm₂',
      reason: 'Higher Score (+3 vs +2)',
      testCase: '(t₂, d₁, m₂)',
      cumPairs: '9 / 16 Pairs (56%)',
      pct: 56.25,
      newPairs: ['t2d1', 't2m2', 'd1m2'],
      cumPairsList: ['t1d1', 't1m1', 'd1m1', 't1d2', 't1m2', 'd2m2', 't2d1', 't2m2', 'd1m2']
    },
    {
      step: 4,
      base: '(Time = t₂, Day = d₂)',
      m1Score: '+3 New Pairs',
      m1Pairs: 't₂d₂, t₂m₁, d₂m₁',
      m2Score: '+1 (t₂m₂, d₂m₂ seen)',
      m2Pairs: 't₂d₂',
      winner: 'm₁',
      reason: 'Higher Score (+3 vs +1)',
      testCase: '(t₂, d₂, m₁)',
      cumPairs: '12 / 16 Pairs (75%)',
      pct: 75.0,
      newPairs: ['t2d2', 't2m1', 'd2m1'],
      cumPairsList: ['t1d1', 't1m1', 'd1m1', 't1d2', 't1m2', 'd2m2', 't2d1', 't2m2', 'd1m2', 't2d2', 't2m1', 'd2m1']
    },
    {
      step: 5,
      base: '(Time = t₃, Day = d₁)',
      m1Score: '+2 (d₁m₁ seen)',
      m1Pairs: 't₃d₁, t₃m₁',
      m2Score: '+2 (d₁m₂ seen)',
      m2Pairs: 't₃d₁, t₃m₂',
      winner: 'm₁',
      reason: 'Tie-breaker (D×M full)',
      testCase: '(t₃, d₁, m₁)',
      cumPairs: '14 / 16 Pairs (88%)',
      pct: 87.5,
      newPairs: ['t3d1', 't3m1'],
      cumPairsList: ['t1d1', 't1m1', 'd1m1', 't1d2', 't1m2', 'd2m2', 't2d1', 't2m2', 'd1m2', 't2d2', 't2m1', 'd2m1', 't3d1', 't3m1']
    },
    {
      step: 6,
      base: '(Time = t₃, Day = d₂)',
      m1Score: '+1 (t₃m₁, d₂m₁ seen)',
      m1Pairs: 't₃d₂',
      m2Score: '+2 New Pairs',
      m2Pairs: 't₃d₂, t₃m₂',
      winner: 'm₂',
      reason: 'Higher Score (+2 vs +1)',
      testCase: '(t₃, d₂, m₂)',
      cumPairs: '16 / 16 Pairs (100%)',
      pct: 100.0,
      newPairs: ['t3d2', 't3m2'],
      cumPairsList: ['t1d1', 't1m1', 'd1m1', 't1d2', 't1m2', 'd2m2', 't2d1', 't2m2', 'd1m2', 't2d2', 't2m1', 'd2m1', 't3d1', 't3m1', 't3d2', 't3m2']
    }
  ];

  let currentStepIdx = 0;

  function renderStep(idx) {
    currentStepIdx = idx;
    const d = stepData[idx];
    if (!d) return;

    stepBtns.forEach((b, i) => b.classList.toggle('is-active', i === idx));

    if (stepBadge) stepBadge.textContent = `STEP ${d.step} OF 6`;
    if (baseInfo) baseInfo.textContent = `Base: ${d.base}`;
    if (scoreM1) scoreM1.textContent = d.m1Score;
    if (pairsM1) pairsM1.textContent = d.m1Pairs;
    if (scoreM2) scoreM2.textContent = d.m2Score;
    if (pairsM2) pairsM2.textContent = d.m2Pairs;

    if (evalM1) evalM1.classList.toggle('is-winner', d.winner === 'm₁');
    if (evalM2) evalM2.classList.toggle('is-winner', d.winner === 'm₂');

    if (winnerBanner) {
      winnerBanner.innerHTML = `<span>[Greedy Winner]: <strong>${d.winner}</strong> (${d.reason})</span><span style="font-family: 'Fira Code', monospace; font-size: 12.5px;">Test Case: ${d.testCase}</span>`;
      winnerBanner.style.background = (idx === 5) ? '#16a34a' : '#0284c7';
    }

    tableRows.forEach((r, i) => {
      r.className = (i === idx) ? 'is-current' : (i < idx) ? 'is-done' : 'is-pending';
    });

    if (progStat) progStat.textContent = `${d.cumPairs}`;
    if (progBar) {
      progBar.style.width = `${d.pct}%`;
      progBar.style.background = (idx === 5) ? '#16a34a' : '#0284c7';
    }

    const cumSet = new Set(d.cumPairsList);
    const newSet = new Set(d.newPairs);

    pairTags.forEach(tag => {
      const p = tag.getAttribute('data-pair');
      if (newSet.has(p)) {
        tag.className = 'greedy-pair-tag is-covered is-new';
      } else if (cumSet.has(p)) {
        tag.className = 'greedy-pair-tag is-covered';
      } else {
        tag.className = 'greedy-pair-tag';
      }
    });
  }

  stepBtns.forEach((b, idx) => {
    b.addEventListener('click', (e) => {
      e.stopPropagation();
      renderStep(idx);
    });
  });

  if (nextBtn) {
    nextBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      renderStep((currentStepIdx + 1) % 6);
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      renderStep(0);
    });
  }

  renderStep(0);
}

function initSmExplorer() {
  const smExplorer = document.getElementById("sm-explorer");
  if (!smExplorer || smExplorer.dataset.smBound) return;
  smExplorer.dataset.smBound = "true";

  const cbs = Array.from(smExplorer.querySelectorAll(".sm-cb"));
  const stateNodes = Array.from(smExplorer.querySelectorAll(".sm-state"));
  const edgeNodes = Array.from(smExplorer.querySelectorAll(".sm-edge"));
  const nodeStat = document.getElementById("sm-node-stat");
  const edgeStat = document.getElementById("sm-edge-stat");
  const nodeBar = document.getElementById("sm-node-bar");
  const edgeBar = document.getElementById("sm-edge-bar");
  const covNote = document.getElementById("sm-cov-note");

  function updateSmView() {
    const activePaths = new Set();
    cbs.forEach(cb => {
      const item = cb.closest(".sm-path-item");
      if (cb.checked) {
        activePaths.add(cb.value);
        if (item) item.classList.add("is-checked");
      } else {
        if (item) item.classList.remove("is-checked");
      }
    });

    let coveredStates = 0;
    stateNodes.forEach(el => {
      const paths = (el.getAttribute("data-paths") || "").split(",");
      const hit = paths.some(p => activePaths.has(p.trim()));
      el.classList.toggle("is-active", hit);
      if (hit) coveredStates++;
    });

    let coveredEdges = 0;
    edgeNodes.forEach(el => {
      const paths = (el.getAttribute("data-paths") || "").split(",");
      const hit = paths.some(p => activePaths.has(p.trim()));
      el.classList.toggle("is-active", hit);
      if (hit) coveredEdges++;
    });

    const nodePct = Math.round((coveredStates / 6) * 100);
    const edgePct = Math.round((coveredEdges / 8) * 100);
    if (nodeStat) nodeStat.textContent = `${coveredStates} / 6 (${nodePct}%)`;
    if (edgeStat) edgeStat.textContent = `${coveredEdges} / 8 (${edgePct}%)`;
    if (nodeBar) {
      nodeBar.style.width = `${((coveredStates / 6) * 100).toFixed(1)}%`;
      nodeBar.style.background = (coveredStates === 6) ? "#16a34a" : "#0284c7";
    }
    if (edgeBar) {
      edgeBar.style.width = `${((coveredEdges / 8) * 100).toFixed(1)}%`;
      edgeBar.style.background = (coveredEdges === 8) ? "#16a34a" : "#f59e0b";
    }
    if (covNote) {
      if (coveredEdges === 8) {
        covNote.style.color = "#15803d";
        covNote.textContent = "[Success] 100% Transition Coverage achieved (all 6 states and 8 transitions covered)!";
      } else if (coveredStates === 6 && coveredEdges < 8) {
        covNote.style.color = "#b45309";
        covNote.textContent = `[Paradox Demo] 100% State coverage reached, but ${8 - coveredEdges} cancellation edges are missed!`;
      } else if (coveredEdges === 0) {
        covNote.style.color = "#64748b";
        covNote.textContent = "[Action] Check test paths above to observe live state and transition activations.";
      } else {
        covNote.style.color = "#0369a1";
        covNote.textContent = `[Status] Covered ${coveredStates} states and ${coveredEdges} transitions. Continue selecting paths.`;
      }
    }
  }

  cbs.forEach(cb => cb.addEventListener("change", updateSmView));

  smExplorer.querySelectorAll("[data-sm-action]").forEach(btn => {
    btn.addEventListener("click", () => {
      const act = btn.getAttribute("data-sm-action");
      if (act === "all") {
        cbs.forEach(cb => { cb.checked = true; });
      } else if (act === "clear") {
        cbs.forEach(cb => { cb.checked = false; });
      } else if (act === "node100") {
        cbs.forEach(cb => {
          cb.checked = (cb.value === "1" || cb.value === "2" || cb.value === "5");
        });
      }
      updateSmView();
    });
  });

  updateSmView();
}

  // =========================================================================
  // Interactive Self-Practice Quizzes (Word Bank, Mixed Quiz, Free-Text & Essay)
  // =========================================================================
  function initSelfPracticeQuizzes() {
    document.querySelectorAll(".sp-quiz-stage").forEach(stage => {
      if (stage.dataset.spBound) return;
      stage.dataset.spBound = "true";

      stage.querySelectorAll(".sp-free-input").forEach(span => {
        const inp = document.createElement("input");
        inp.type = "text";
        inp.className = "sp-input";
        inp.dataset.ans = span.dataset.ans || "";
        inp.placeholder = span.dataset.placeholder || "Type key term...";
        span.replaceWith(inp);
      });

      const slots = Array.from(stage.querySelectorAll(".sp-slot"));
      const chips = Array.from(stage.querySelectorAll(".sp-chip"));
      const inputs = Array.from(stage.querySelectorAll(".sp-input"));
      const mcCards = Array.from(stage.querySelectorAll(".sp-mc-card"));
      const btnSubmit = stage.querySelector(".sp-btn-submit");
      const btnReset = stage.querySelector(".sp-btn-reset");
      const scoreMsg = stage.querySelector(".sp-score-msg");

      function getActiveSlot() {
        return stage.querySelector(".sp-slot.is-active") || slots.find(s => !s.dataset.filledWord);
      }

      function setActiveSlot(targetSlot) {
        slots.forEach(s => s.classList.remove("is-active"));
        if (targetSlot) targetSlot.classList.add("is-active");
      }

      inputs.forEach(inp => {
        ["click", "keydown", "keyup", "keypress", "input"].forEach(evtName => {
          inp.addEventListener(evtName, function(e) {
            e.stopPropagation();
            if (evtName === "input") {
              inp.classList.remove("is-correct", "is-wrong");
              const fb = inp.nextElementSibling;
              if (fb && fb.classList.contains("sp-input-feedback")) fb.remove();
            }
          });
        });
      });

      slots.forEach((slot, idx) => {
        slot.dataset.placeholder = "[ " + (idx + 1) + ". Click Chip ]";
        slot.addEventListener("click", function(e) {
          e.stopPropagation();
          slot.classList.remove("is-correct", "is-wrong");
          if (slot.dataset.filledWord) {
            const usedChip = chips.find(c => c.dataset.word === slot.dataset.filledWord && c.classList.contains("is-used"));
            if (usedChip) usedChip.classList.remove("is-used");
            delete slot.dataset.filledWord;
            slot.textContent = slot.dataset.placeholder;
            slot.classList.remove("is-filled");
          }
          setActiveSlot(slot);
        });
      });

      chips.forEach(chip => {
        chip.addEventListener("click", function(e) {
          e.stopPropagation();
          if (chip.classList.contains("is-used")) return;
          const active = getActiveSlot();
          if (!active) return;

          if (active.dataset.filledWord) {
            const prevChip = chips.find(c => c.dataset.word === active.dataset.filledWord && c.classList.contains("is-used"));
            if (prevChip) prevChip.classList.remove("is-used");
          }

          active.dataset.filledWord = chip.dataset.word;
          active.textContent = chip.dataset.word;
          active.classList.add("is-filled");
          active.classList.remove("is-correct", "is-wrong");
          chip.classList.add("is-used");

          const nextEmpty = slots.find(s => !s.dataset.filledWord);
          setActiveSlot(nextEmpty || null);
        });
      });

      mcCards.forEach(card => {
        const opts = Array.from(card.querySelectorAll(".sp-mc-opt"));
        opts.forEach(opt => {
          opt.addEventListener("click", function(e) {
            e.stopPropagation();
            opts.forEach(o => o.classList.remove("is-selected", "is-correct", "is-wrong"));
            opt.classList.add("is-selected");
            card.dataset.selectedOpt = opt.dataset.opt;
          });
        });
      });

      if (btnSubmit) {
        btnSubmit.addEventListener("click", function(e) {
          e.stopPropagation();
          let correctItems = 0;
          const totalItems = slots.length + mcCards.length + inputs.length;

          slots.forEach(slot => {
            slot.classList.remove("is-active", "is-correct", "is-wrong");
            const userWord = slot.dataset.filledWord || "";
            const expected = slot.dataset.ans || "";
            if (userWord === expected) {
              correctItems++;
              slot.classList.add("is-correct");
              slot.textContent = "✓ " + expected;
            } else {
              slot.classList.add("is-wrong");
              slot.textContent = (userWord ? ("✗ " + userWord + " → ") : "✗ Ans: ") + expected;
            }
          });

          inputs.forEach(inp => {
            inp.classList.remove("is-correct", "is-wrong");
            const prevFb = inp.nextElementSibling;
            if (prevFb && prevFb.classList.contains("sp-input-feedback")) prevFb.remove();

            const rawVal = (inp.value || "").trim();
            const normVal = rawVal.toLowerCase().replace(/[\s_-]+/g, " ");
            const acceptedList = (inp.dataset.ans || "").split("|").map(s => s.trim()).filter(Boolean);
            const primaryAns = acceptedList[0] || "";
            const isMatch = acceptedList.some(a => a.toLowerCase().replace(/[\s_-]+/g, " ") === normVal);

            const fb = document.createElement("span");
            fb.className = "sp-input-feedback " + (isMatch ? "is-correct" : "is-wrong");
            if (isMatch) {
              correctItems++;
              inp.classList.add("is-correct");
              fb.textContent = "✓ Correct!";
            } else {
              inp.classList.add("is-wrong");
              fb.textContent = "✗ Ans: " + primaryAns;
            }
            inp.insertAdjacentElement("afterend", fb);
          });

          mcCards.forEach(card => {
            const expected = card.dataset.ans;
            const selected = card.dataset.selectedOpt || "";
            const opts = Array.from(card.querySelectorAll(".sp-mc-opt"));
            opts.forEach(o => {
              o.classList.remove("is-correct", "is-wrong");
              if (o.dataset.opt === expected) {
                o.classList.add("is-correct");
              } else if (o.dataset.opt === selected && selected !== expected) {
                o.classList.add("is-wrong");
              }
            });
            if (selected === expected) correctItems++;
          });

          const score = Math.round((correctItems / Math.max(1, totalItems)) * 100);
          if (scoreMsg) {
            const badge = score === 100 ? "[Perfect Score!]" : (score >= 60 ? "[Good Effort!]" : "[Review & Try Again!]");
            scoreMsg.textContent = "Score: " + score + " / 100 (" + correctItems + " / " + totalItems + " Correct) — " + badge;
          }
        });
      }

      if (btnReset) {
        btnReset.addEventListener("click", function(e) {
          e.stopPropagation();
          slots.forEach((slot, idx) => {
            delete slot.dataset.filledWord;
            slot.classList.remove("is-filled", "is-correct", "is-wrong", "is-active");
            slot.textContent = slot.dataset.placeholder || ("[ " + (idx + 1) + ". Click Chip ]");
          });
          if (slots[0]) slots[0].classList.add("is-active");

          inputs.forEach(inp => {
            inp.value = "";
            inp.classList.remove("is-correct", "is-wrong");
            const prevFb = inp.nextElementSibling;
            if (prevFb && prevFb.classList.contains("sp-input-feedback")) prevFb.remove();
          });

          chips.forEach(c => c.classList.remove("is-used"));
          const bankBar = stage.querySelector(".sp-bank-bar");
          if (bankBar && chips.length > 1) {
            for (let i = chips.length - 1; i > 0; i--) {
              const j = Math.floor(Math.random() * (i + 1));
              bankBar.appendChild(chips[j]);
            }
          }

          mcCards.forEach(card => {
            delete card.dataset.selectedOpt;
            card.querySelectorAll(".sp-mc-opt").forEach(o => o.classList.remove("is-selected", "is-correct", "is-wrong"));
          });

          if (scoreMsg) {
            scoreMsg.textContent = "↺ Reset complete! Click a blank or option to play again.";
          }
        });
      }
    });

    document.querySelectorAll(".sp-essay-card").forEach(card => {
      if (card.dataset.essayBound) return;
      card.dataset.essayBound = "true";
      const toggle = card.querySelector(".sp-essay-toggle");
      if (toggle) {
        const origLabel = toggle.textContent;
        toggle.addEventListener("click", function(e) {
          e.stopPropagation();
          const isOpen = card.classList.toggle("is-open");
          toggle.textContent = isOpen ? "[Hide] Hide Solution" : origLabel;
        });
      }
    });
  }

  function initStackInteractiveLab() {
    const lab = document.getElementById("stk-interactive-lab");
    if (!lab || lab.dataset.stkBound) return;
    lab.dataset.stkBound = "true";

    let size = 0;
    const maxCap = 3;
    const visitedStates = new Set(["empty"]);
    const visitedEdges = new Set();

    const slot1 = lab.querySelector("#stk-slot-1");
    const slot2 = lab.querySelector("#stk-slot-2");
    const slot3 = lab.querySelector("#stk-slot-3");
    const curStateTxt = lab.querySelector("#stk-cur-state-txt");
    const allowedTxt = lab.querySelector("#stk-allowed-txt");
    const statusMsg = lab.querySelector("#stk-status-msg");
    const nodeCov = lab.querySelector("#stk-node-cov");
    const edgeCov = lab.querySelector("#stk-edge-cov");

    const stateNodes = {
      empty: lab.querySelector("#stk-state-empty"),
      partial: lab.querySelector("#stk-state-partial"),
      full: lab.querySelector("#stk-state-full")
    };

    const edgeNodes = {
      e1: lab.querySelector("#stk-edge-e1"),
      e2: lab.querySelector("#stk-edge-e2"),
      e3: lab.querySelector("#stk-edge-e3"),
      e4: lab.querySelector("#stk-edge-e4"),
      e5: lab.querySelector("#stk-edge-e5"),
      g1: lab.querySelector("#stk-edge-g1"),
      g2: lab.querySelector("#stk-edge-g2")
    };

    function getStateKey(n) {
      if (n <= 0) return "empty";
      if (n >= maxCap) return "full";
      return "partial";
    }

    function syncStackUI(lastEdgeKey, msgText, msgType) {
      if (slot1) slot1.style.opacity = size >= 1 ? "1" : "0.18";
      if (slot2) slot2.style.opacity = size >= 2 ? "1" : "0.18";
      if (slot3) slot3.style.opacity = size >= 3 ? "1" : "0.18";

      const stKey = getStateKey(size);
      visitedStates.add(stKey);
      if (lastEdgeKey) visitedEdges.add(lastEdgeKey);

      if (curStateTxt) {
        if (stKey === "empty") {
          curStateTxt.textContent = "EMPTY (n=0)";
          curStateTxt.setAttribute("fill", "#0284c7");
        } else if (stKey === "partial") {
          curStateTxt.textContent = "PARTIAL (n=" + size + ")";
          curStateTxt.setAttribute("fill", "#059669");
        } else {
          curStateTxt.textContent = "FULL (n=3)";
          curStateTxt.setAttribute("fill", "#ea580c");
        }
      }

      if (allowedTxt) {
        if (stKey === "empty") {
          allowedTxt.textContent = "push() only [pop throws]";
          allowedTxt.setAttribute("fill", "#0369a1");
        } else if (stKey === "partial") {
          allowedTxt.textContent = "Both push() & pop() valid";
          allowedTxt.setAttribute("fill", "#15803d");
        } else {
          allowedTxt.textContent = "pop() only [push throws]";
          allowedTxt.setAttribute("fill", "#c2410c");
        }
      }

      Object.keys(stateNodes).forEach(k => {
        const el = stateNodes[k];
        if (!el) return;
        el.classList.toggle("is-current", k === stKey);
      });

      Object.keys(edgeNodes).forEach(k => {
        const el = edgeNodes[k];
        if (!el) return;
        el.classList.toggle("is-visited", visitedEdges.has(k));
        el.classList.toggle("is-last-fired", k === lastEdgeKey);
      });

      if (statusMsg && msgText) {
        statusMsg.innerHTML = msgText;
        statusMsg.classList.remove("is-error", "is-ok");
        if (msgType === "error") statusMsg.classList.add("is-error");
        if (msgType === "ok") statusMsg.classList.add("is-ok");
      }

      if (nodeCov) {
        const nCnt = visitedStates.size;
        nodeCov.textContent = nCnt + " / 3 (" + Math.round((nCnt / 3) * 100) + "%)";
      }
      if (edgeCov) {
        const eCnt = visitedEdges.size;
        edgeCov.textContent = eCnt + " / 7 (" + Math.round((eCnt / 7) * 100) + "%)";
      }
    }

    const btnPush = lab.querySelector("#stk-btn-push");
    const btnPop = lab.querySelector("#stk-btn-pop");
    const btnReset = lab.querySelector("#stk-btn-reset");

    if (btnPush) {
      btnPush.addEventListener("click", function(e) {
        e.stopPropagation();
        if (size === 0) {
          size = 1;
          syncStackUI("e1", "[E1 Fired] <code>push()</code>: Stack transitioned <strong>Empty (0) ➔ Partial (1)</strong>.", "ok");
        } else if (size === 1) {
          size = 2;
          syncStackUI("e3", "[E3 Self-Loop] <code>push()</code>: Stack stayed in <strong>Partial (1 ➔ 2)</strong>.", "ok");
        } else if (size === 2) {
          size = 3;
          syncStackUI("e4", "[E4 Fired] <code>push()</code>: Stack reached capacity <strong>Partial (2) ➔ Full (3)</strong>!", "ok");
        } else {
          syncStackUI("g2", "[G2 Guard Exception!] <code>push()</code> when <strong>Full (n=3)</strong> throws <code>StackOverflowException</code>!", "error");
        }
      });
    }

    if (btnPop) {
      btnPop.addEventListener("click", function(e) {
        e.stopPropagation();
        if (size === 0) {
          syncStackUI("g1", "[G1 Guard Exception!] <code>pop()</code> when <strong>Empty (n=0)</strong> throws <code>EmptyStackException</code>!", "error");
        } else if (size === 1) {
          size = 0;
          syncStackUI("e2", "[E2 Fired] <code>pop()</code>: Last item removed <strong>Partial (1) ➔ Empty (0)</strong>.", "ok");
        } else if (size === 2) {
          size = 1;
          syncStackUI("e3", "[E3 Self-Loop] <code>pop()</code>: Stack stayed in <strong>Partial (2 ➔ 1)</strong>.", "ok");
        } else if (size === 3) {
          size = 2;
          syncStackUI("e5", "[E5 Fired] <code>pop()</code>: Stack freed top slot <strong>Full (3) ➔ Partial (2)</strong>.", "ok");
        }
      });
    }

    if (btnReset) {
      btnReset.addEventListener("click", function(e) {
        e.stopPropagation();
        size = 0;
        visitedStates.clear();
        visitedStates.add("empty");
        visitedEdges.clear();
        syncStackUI(null, "↺ Reset to <code>Empty (size = 0)</code>. Click <code>+ push()</code> or <code>- pop()</code> to test all transitions!", "");
      });
    }

    const btnToggleStd = lab.querySelector("#stk-btn-toggle-std");
    const stdStage = lab.querySelector("#stk-std-stage");
    if (btnToggleStd && stdStage) {
      btnToggleStd.addEventListener("click", function(e) {
        e.stopPropagation();
        const isRev = stdStage.classList.toggle("is-revealed");
        btnToggleStd.classList.toggle("is-on", isRev);
        btnToggleStd.textContent = isRev
          ? "[Switch OFF] Hide State Transition Diagram (STD)"
          : "[Switch ON] Show State Transition Diagram (STD)";
      });
    }

    const btnToggleTc = lab.querySelector("#stk-btn-toggle-tc");
    const tcPanel = lab.querySelector("#stk-tc-panel");
    if (btnToggleTc && tcPanel) {
      btnToggleTc.addEventListener("click", function(e) {
        e.stopPropagation();
        const isRev = tcPanel.classList.toggle("is-revealed");
        btnToggleTc.classList.toggle("is-on", isRev);
        btnToggleTc.textContent = isRev
          ? "[Switch OFF] Hide Test Cases & Optimal Sequence"
          : "[Switch ON] Show Test Cases & Optimal Sequence";
      });
    }

    syncStackUI(null, "Ready at <code>Empty (size = 0)</code>. Try clicking <code>- pop()</code> or <code>+ push()</code>!", "");
  }

  function initBvaLoanGame() {
    const game = document.getElementById("bva-loan-game");
    if (!game || game.dataset.bvaGameBound) return;
    game.dataset.bvaGameBound = "true";

    const dotsLayer = game.querySelector("#bvag-dots-layer");
    const roundPill = game.querySelector("#bvag-round-pill");
    const scorePill = game.querySelector("#bvag-score-pill");
    const targetTitle = game.querySelector("#bvag-target-title");
    const feedbackMsg = game.querySelector("#bvag-feedback-msg");
    const btnSubmit = game.querySelector("#bvag-btn-submit");
    const btnNext = game.querySelector("#bvag-btn-next");
    const btnReshuffle = game.querySelector("#bvag-btn-reshuffle");

    const xs = [40, 95, 150, 240, 330, 385, 440];
    const ys = [40, 95, 150, 240, 330, 385, 440];
    const xLabels = ["99k", "100k", "101k", "5000k", "9999k", "10000k", "10001k"];
    const yLabels = ["31yr", "30yr", "29yr", "15yr", "2yr", "1yr", "0yr"];

    const allDots = [];
    if (dotsLayer) {
      dotsLayer.innerHTML = "";
      for (let ix = 0; ix < 7; ix++) {
        for (let iy = 0; iy < 7; iy++) {
          const c = document.createElementNS("http://www.w3.org/2000/svg", "circle");
          c.setAttribute("cx", String(xs[ix]));
          c.setAttribute("cy", String(ys[iy]));
          c.setAttribute("r", "6.8");
          c.setAttribute("class", "bvag-pt");
          c.dataset.ix = String(ix);
          c.dataset.iy = String(iy);

          const isValidX = ix >= 1 && ix <= 5;
          const isValidY = iy >= 1 && iy <= 5;
          const isAxisX = iy === 3;
          const isAxisY = ix === 3;

          let cat = "worst-robust";
          if (ix === 3 && iy === 3) {
            cat = "nom";
          } else if ((isAxisX && isValidX) || (isAxisY && isValidY)) {
            cat = "norm-bva";
          } else if ((isAxisX && !isValidX) || (isAxisY && !isValidY)) {
            cat = "robust-bva";
          } else if (isValidX && isValidY) {
            cat = "worst-norm";
          }
          c.dataset.cat = cat;

          const titleEl = document.createElementNS("http://www.w3.org/2000/svg", "title");
          titleEl.textContent = "Amount = " + xLabels[ix] + ", Term = " + yLabels[iy];
          c.appendChild(titleEl);

          c.addEventListener("click", function(e) {
            e.stopPropagation();
            c.classList.remove("is-hit", "is-missed", "is-extra");
            c.classList.toggle("is-selected");
            updateCounters();
          });

          dotsLayer.appendChild(c);
          allDots.push(c);
        }
      }
    }

    const strategies = [
      {
        key: "norm",
        name: "Independent Normal BVA (Single-Fault, Valid Bounds Only)",
        cats: ["nom", "norm-bva"]
      },
      {
        key: "robust",
        name: "Independent Robust BVA (Single-Fault, With Out-of-Bounds Defense)",
        cats: ["nom", "norm-bva", "robust-bva"]
      },
      {
        key: "worst-norm",
        name: "Worst-Case Normal BVA (Multi-Fault, Valid Bounds Combinations)",
        cats: ["nom", "norm-bva", "worst-norm"]
      },
      {
        key: "worst-robust",
        name: "Worst-Case Robust BVA (Multi-Fault, Full Valid & Out-of-Bounds Grid)",
        cats: ["nom", "norm-bva", "robust-bva", "worst-norm", "worst-robust"]
      }
    ];

    let order = [0, 1, 2, 3];
    let curRoundIdx = 0;
    const solvedSet = new Set();

    function shuffleOrder() {
      order = [0, 1, 2, 3];
      for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = order[i];
        order[i] = order[j];
        order[j] = tmp;
      }
      curRoundIdx = 0;
      solvedSet.clear();
    }

    function clearSelection() {
      allDots.forEach(d => {
        d.classList.remove("is-selected", "is-hit", "is-missed", "is-extra");
      });
    }

    function updateCounters() {
      const selCnt = allDots.filter(d => d.classList.contains("is-selected")).length;
      if (scorePill) {
        scorePill.textContent = "Solved: " + solvedSet.size + " / 4 | Selected: " + selCnt + " dots";
      }
    }

    function loadRound() {
      clearSelection();
      const strat = strategies[order[curRoundIdx]];
      if (roundPill) {
        roundPill.textContent = "CHALLENGE " + (curRoundIdx + 1) + " OF 4 (RANDOMIZED)";
      }
      if (targetTitle && strat) {
        targetTitle.textContent = "Target: " + strat.name;
      }
      if (feedbackMsg) {
        feedbackMsg.className = "bvag-feedback-box";
        feedbackMsg.textContent = "Select the exact boundary test points on the matrix for the target strategy above, then click Submit Selection!";
      }
      updateCounters();
    }

    game.querySelectorAll(".bvag-qbtn").forEach(qbtn => {
      qbtn.addEventListener("click", function(e) {
        e.stopPropagation();
        const act = qbtn.getAttribute("data-qact");
        allDots.forEach(d => d.classList.remove("is-hit", "is-missed", "is-extra"));

        if (act === "clear") {
          clearSelection();
        } else {
          let targetDots = [];
          if (act === "valid-axes") {
            targetDots = allDots.filter(d => d.dataset.cat === "nom" || d.dataset.cat === "norm-bva");
          } else if (act === "outer-tips") {
            targetDots = allDots.filter(d => d.dataset.cat === "robust-bva");
          } else if (act === "valid-box") {
            targetDots = allDots.filter(d => ["nom", "norm-bva", "worst-norm"].includes(d.dataset.cat));
          } else if (act === "all-grid") {
            targetDots = allDots;
          }
          const allAlreadySelected = targetDots.every(d => d.classList.contains("is-selected"));
          targetDots.forEach(d => {
            d.classList.toggle("is-selected", !allAlreadySelected);
          });
        }
        updateCounters();
      });
    });

    if (btnSubmit) {
      btnSubmit.addEventListener("click", function(e) {
        e.stopPropagation();
        const strat = strategies[order[curRoundIdx]];
        if (!strat) return;

        let hits = 0, missed = 0, extra = 0, expectedTotal = 0;
        allDots.forEach(d => {
          d.classList.remove("is-hit", "is-missed", "is-extra");
          const shouldSelect = strat.cats.includes(d.dataset.cat);
          const isSelected = d.classList.contains("is-selected");
          if (shouldSelect) expectedTotal++;

          if (shouldSelect && isSelected) {
            hits++;
            d.classList.add("is-hit");
          } else if (shouldSelect && !isSelected) {
            missed++;
            d.classList.add("is-missed");
          } else if (!shouldSelect && isSelected) {
            extra++;
            d.classList.add("is-extra");
          }
        });

        if (missed === 0 && extra === 0) {
          solvedSet.add(strat.key);
          updateCounters();
          if (feedbackMsg) {
            feedbackMsg.className = "bvag-feedback-box is-win";
            feedbackMsg.textContent = "[Perfect Match!] All " + expectedTotal + " test points selected accurately! Click 'Next Challenge' for the next strategy.";
          }
        } else {
          updateCounters();
          if (feedbackMsg) {
            feedbackMsg.className = "bvag-feedback-box is-err";
            feedbackMsg.textContent = "[Not Quite] Hit: " + hits + " / " + expectedTotal + " | Missed (yellow dashed): " + missed + " | Extra wrong points (red): " + extra + ". Adjust your dots and re-submit!";
          }
        }
      });
    }

    if (btnNext) {
      btnNext.addEventListener("click", function(e) {
        e.stopPropagation();
        curRoundIdx = (curRoundIdx + 1) % 4;
        loadRound();
      });
    }

    if (btnReshuffle) {
      btnReshuffle.addEventListener("click", function(e) {
        e.stopPropagation();
        shuffleOrder();
        loadRound();
      });
    }

    shuffleOrder();
    loadRound();
  }

  function initFoodEpBvaGame() {
    const game = document.getElementById("fdg-ep-bva-game");
    if (!game || game.dataset.fdgBound) return;
    game.dataset.fdgBound = "true";

    const tbody = game.querySelector("#fdg-ep-tbody");
    const seamChips = Array.from(game.querySelectorAll(".fdg-seam-chip"));
    const roundPill = game.querySelector("#fdg-round-pill");
    const scorePill = game.querySelector("#fdg-score-pill");
    const targetTitle = game.querySelector("#fdg-target-title");
    const targetDesc = game.querySelector("#fdg-target-desc");
    const feedbackMsg = game.querySelector("#fdg-feedback-msg");
    const btnSubmit = game.querySelector("#fdg-btn-submit");
    const btnNext = game.querySelector("#fdg-btn-next");
    const btnReshuffle = game.querySelector("#fdg-btn-reshuffle");

    const rowHeaders = [
      { label: "I₁: < 100<br/>($50)", valid: false },
      { label: "V₁: 100..299<br/>(Base $60)", valid: true },
      { label: "V₂: 300..799<br/>(Base $35)", valid: true },
      { label: "V₃: 800..10000<br/>(Base $0)", valid: true },
      { label: "I₂: > 10000<br/>($12000)", valid: false }
    ];

    const allCells = [];
    if (tbody) {
      tbody.innerHTML = "";
      for (let r = 0; r < 5; r++) {
        const tr = document.createElement("tr");
        const th = document.createElement("th");
        th.innerHTML = rowHeaders[r].label;
        th.style.color = rowHeaders[r].valid ? "#15803d" : "#be123c";
        tr.appendChild(th);

        for (let c = 0; c < 5; c++) {
          const td = document.createElement("td");
          const isValidR = r >= 1 && r <= 3;
          const isValidC = c >= 1 && c <= 3;
          td.className = "fdg-cell " + (isValidR && isValidC ? "is-valid-zone" : "is-invalid-zone");
          td.dataset.r = String(r);
          td.dataset.c = String(c);

          const dot = document.createElement("span");
          dot.className = "fdg-dot";
          dot.textContent = "•";
          td.appendChild(dot);

          td.addEventListener("click", function(e) {
            e.stopPropagation();
            td.classList.remove("is-hit", "is-missed", "is-extra");
            td.classList.toggle("is-selected");
            updateCounters();
          });

          tr.appendChild(td);
          allCells.push(td);
        }
        tbody.appendChild(tr);
      }
    }

    seamChips.forEach(chip => {
      chip.addEventListener("click", function(e) {
        e.stopPropagation();
        chip.classList.remove("is-hit", "is-missed", "is-extra");
        chip.classList.toggle("is-selected");
        updateCounters();
      });
    });

    const challenges = [
      {
        key: "weak-norm",
        title: "Weak Normal EP (Minimum Valid Partition Coverage)",
        desc: "On Board A (5×5 Matrix), select a minimal test suite that covers all 3 Valid Subtotal tiers (V₁..V₃) and all 3 Valid Distance zones (D₁..D₃) with zero invalid inputs!"
      },
      {
        key: "weak-robust",
        title: "Weak Robust EP (Valid Coverage + Single Invalid Rule)",
        desc: "On Board A (5×5 Matrix), select a minimal Valid Weak EP baseline PLUS isolate each of the 4 Invalid partitions (I₁, I₂, I₃, I₄) strictly one at a time against valid peers (no double-invalid Fault Masking)!"
      },
      {
        key: "strong-norm",
        title: "Strong Normal EP (Full Valid Cartesian Combinations)",
        desc: "On Board A (5×5 Matrix), select all valid partition combinations required to test every 2-way interaction between Valid Subtotal tiers and Valid Distance zones!"
      },
      {
        key: "bva-seams",
        title: "Subtotal 2-Point (On-Off) BVA Seam Sampling",
        desc: "On Board B (Bottom Number Line), click the exact 8 boundary values (On-Off pairs) across all 4 Subtotal pricing seams (Min 100, Tier 300, Free 800, Max 10000) to catch < vs <= off-by-one bugs!"
      }
    ];

    let order = [0, 1, 2, 3];
    let curIdx = 0;
    const solvedSet = new Set();

    function shuffleOrder() {
      order = [0, 1, 2, 3];
      for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = order[i];
        order[i] = order[j];
        order[j] = tmp;
      }
      curIdx = 0;
      solvedSet.clear();
    }

    function clearAll() {
      allCells.forEach(td => td.classList.remove("is-selected", "is-hit", "is-missed", "is-extra"));
      seamChips.forEach(ch => ch.classList.remove("is-selected", "is-hit", "is-missed", "is-extra"));
    }

    function updateCounters() {
      const cellCnt = allCells.filter(td => td.classList.contains("is-selected")).length;
      const chipCnt = seamChips.filter(ch => ch.classList.contains("is-selected")).length;
      if (scorePill) {
        scorePill.textContent = "Solved: " + solvedSet.size + " / 4 | Cells: " + cellCnt + " | Chips: " + chipCnt;
      }
    }

    function loadRound() {
      clearAll();
      const ch = challenges[order[curIdx]];
      if (roundPill) roundPill.textContent = "CHALLENGE " + (curIdx + 1) + " OF 4 (RANDOMIZED)";
      if (targetTitle && ch) targetTitle.textContent = "Target: " + ch.title;
      if (targetDesc && ch) targetDesc.textContent = ch.desc;
      if (feedbackMsg) {
        feedbackMsg.className = "bvag-feedback-box";
        feedbackMsg.textContent = "Make your selection on Board A or Board B on the left, then click Submit Selection!";
      }
      updateCounters();
    }

    game.querySelectorAll("[data-fdact]").forEach(btn => {
      btn.addEventListener("click", function(e) {
        e.stopPropagation();
        const act = btn.getAttribute("data-fdact");
        allCells.forEach(td => td.classList.remove("is-hit", "is-missed", "is-extra"));
        seamChips.forEach(ch => ch.classList.remove("is-hit", "is-missed", "is-extra"));

        if (act === "clear") {
          clearAll();
        } else {
          let targets = [];
          if (act === "diag3") {
            targets = allCells.filter(td => (td.dataset.r === "1" && td.dataset.c === "1") || (td.dataset.r === "2" && td.dataset.c === "2") || (td.dataset.r === "3" && td.dataset.c === "3"));
          } else if (act === "valid9") {
            targets = allCells.filter(td => Number(td.dataset.r) >= 1 && Number(td.dataset.r) <= 3 && Number(td.dataset.c) >= 1 && Number(td.dataset.c) <= 3);
          } else if (act === "iso4") {
            targets = allCells.filter(td => (td.dataset.r === "0" && td.dataset.c === "2") || (td.dataset.r === "4" && td.dataset.c === "2") || (td.dataset.r === "2" && td.dataset.c === "0") || (td.dataset.r === "2" && td.dataset.c === "4"));
          }
          const allSel = targets.every(t => t.classList.contains("is-selected"));
          targets.forEach(t => t.classList.toggle("is-selected", !allSel));
        }
        updateCounters();
      });
    });

    if (btnSubmit) {
      btnSubmit.addEventListener("click", function(e) {
        e.stopPropagation();
        const ch = challenges[order[curIdx]];
        if (!ch) return;

        allCells.forEach(td => td.classList.remove("is-hit", "is-missed", "is-extra"));
        seamChips.forEach(c => c.classList.remove("is-hit", "is-missed", "is-extra"));

        const selCells = allCells.filter(td => td.classList.contains("is-selected"));

        if (ch.key === "bva-seams") {
          const expectedVals = new Set(["99", "100", "299", "300", "799", "800", "10000", "10001"]);
          let hits = 0, missed = 0, extra = 0;
          seamChips.forEach(c => {
            const v = c.getAttribute("data-val");
            const isSel = c.classList.contains("is-selected");
            const should = expectedVals.has(v);
            if (should && isSel) { hits++; c.classList.add("is-hit"); }
            else if (should && !isSel) { missed++; c.classList.add("is-missed"); }
            else if (!should && isSel) { extra++; c.classList.add("is-extra"); }
          });

          if (missed === 0 && extra === 0) {
            solvedSet.add(ch.key);
            updateCounters();
            feedbackMsg.className = "bvag-feedback-box is-win";
            feedbackMsg.textContent = "[Perfect BVA Seams!] All 8 On-Off boundary points ($99|$100, $299|$300, $799|$800, $10000|$10001) selected!";
          } else {
            feedbackMsg.className = "bvag-feedback-box is-err";
            feedbackMsg.textContent = "[Check Board B] Hit: " + hits + "/8 | Missed (yellow): " + missed + " | Extra interior/non-seam points (red): " + extra + ".";
          }
          return;
        }

        if (ch.key === "strong-norm") {
          let hits = 0, missed = 0, extra = 0;
          allCells.forEach(td => {
            const r = Number(td.dataset.r), c = Number(td.dataset.c);
            const should = r >= 1 && r <= 3 && c >= 1 && c <= 3;
            const isSel = td.classList.contains("is-selected");
            if (should && isSel) { hits++; td.classList.add("is-hit"); }
            else if (should && !isSel) { missed++; td.classList.add("is-missed"); }
            else if (!should && isSel) { extra++; td.classList.add("is-extra"); }
          });
          if (missed === 0 && extra === 0) {
            solvedSet.add(ch.key);
            updateCounters();
            feedbackMsg.className = "bvag-feedback-box is-win";
            feedbackMsg.textContent = "[Perfect Strong Normal EP!] All 9 valid Cartesian combinations (3 × 3) selected!";
          } else {
            feedbackMsg.className = "bvag-feedback-box is-err";
            feedbackMsg.textContent = "[Check Board A] Hit: " + hits + "/9 valid cells | Missed (yellow): " + missed + " | Extra invalid cells (red): " + extra + ".";
          }
          return;
        }

        // For Weak Normal EP & Weak Robust EP: check mathematical properties so any valid Latin-square / orthogonal choice is accepted!
        const coveredVRows = new Set();
        const coveredVCols = new Set();
        const coveredInv = { i1: 0, i2: 0, i3: 0, i4: 0 };
        let validCount = 0;
        let doubleInvalidCount = 0;

        selCells.forEach(td => {
          const r = Number(td.dataset.r), c = Number(td.dataset.c);
          const vR = r >= 1 && r <= 3;
          const vC = c >= 1 && c <= 3;
          if (vR && vC) {
            validCount++;
            coveredVRows.add(r);
            coveredVCols.add(c);
          } else if (!vR && !vC) {
            doubleInvalidCount++;
            td.classList.add("is-extra");
          } else {
            if (r === 0) coveredInv.i1++;
            if (r === 4) coveredInv.i2++;
            if (c === 0) coveredInv.i3++;
            if (c === 4) coveredInv.i4++;
          }
        });

        if (ch.key === "weak-norm") {
          const totalInv = coveredInv.i1 + coveredInv.i2 + coveredInv.i3 + coveredInv.i4 + doubleInvalidCount;
          if (validCount === 3 && coveredVRows.size === 3 && coveredVCols.size === 3 && totalInv === 0) {
            selCells.forEach(td => td.classList.add("is-hit"));
            solvedSet.add(ch.key);
            updateCounters();
            feedbackMsg.className = "bvag-feedback-box is-win";
            feedbackMsg.textContent = "[Perfect Weak Normal EP!] Exactly 3 valid cells covering all 3 Subtotal tiers (V₁..V₃) & all 3 Distance zones (D₁..D₃)!";
          } else {
            selCells.forEach(td => {
              const r = Number(td.dataset.r), c = Number(td.dataset.c);
              if (r < 1 || r > 3 || c < 1 || c > 3) td.classList.add("is-extra");
              else td.classList.add("is-hit");
            });
            feedbackMsg.className = "bvag-feedback-box is-err";
            feedbackMsg.textContent = "[Not Quite] Weak Normal EP requires exactly max(3,3) = 3 valid cells covering V₁,V₂,V₃ and D₁,D₂,D₃ with 0 invalid cells (you picked " + validCount + " valid, " + totalInv + " invalid).";
          }
          return;
        }

        if (ch.key === "weak-robust") {
          const invOk = coveredInv.i1 === 1 && coveredInv.i2 === 1 && coveredInv.i3 === 1 && coveredInv.i4 === 1 && doubleInvalidCount === 0;
          const valOk = validCount === 3 && coveredVRows.size === 3 && coveredVCols.size === 3;
          if (valOk && invOk) {
            selCells.forEach(td => td.classList.add("is-hit"));
            solvedSet.add(ch.key);
            updateCounters();
            feedbackMsg.className = "bvag-feedback-box is-win";
            feedbackMsg.textContent = "[Perfect Weak Robust EP!] 3 valid base cells + 4 isolated Single-Invalid cells = 7 total test cases (zero Fault Masking)!";
          } else {
            selCells.forEach(td => {
              const r = Number(td.dataset.r), c = Number(td.dataset.c);
              if ((r === 0 || r === 4) && (c === 0 || c === 4)) td.classList.add("is-extra");
              else td.classList.add("is-hit");
            });
            feedbackMsg.className = "bvag-feedback-box is-err";
            feedbackMsg.textContent = "[Check Single-Invalid Rule] Need 3 valid cells (covering V₁..V₃ & D₁..D₃) + 4 isolated invalid cells (one each for I₁, I₂, I₃, I₄ paired with a valid peer; never pick corner double-invalid cells!).";
          }
        }
      });
    }

    if (btnNext) {
      btnNext.addEventListener("click", function(e) {
        e.stopPropagation();
        curIdx = (curIdx + 1) % 4;
        loadRound();
      });
    }

    if (btnReshuffle) {
      btnReshuffle.addEventListener("click", function(e) {
        e.stopPropagation();
        shuffleOrder();
        loadRound();
      });
    }

    shuffleOrder();
    loadRound();
  }

  function initPbtMatchGame() {
    const stage = document.getElementById("pbt-match-game");
    if (!stage || stage.dataset.pbtmBound) return;
    stage.dataset.pbtmBound = "true";

    const board = stage.querySelector("#pbtm-board");
    const colRight = stage.querySelector("#pbtm-col-right");
    const svg = stage.querySelector("#pbtm-svg-lines");
    const leftItems = Array.from(stage.querySelectorAll(".pbtm-item-left"));
    const rightItems = Array.from(stage.querySelectorAll(".pbtm-item-right"));
    const btnSubmit = stage.querySelector("#pbtm-btn-submit");
    const btnReset = stage.querySelector("#pbtm-btn-reset");
    const scoreMsg = stage.querySelector("#pbtm-score-msg");

    // Map: left sKey -> right DOM element
    const links = new Map();
    let activeLeft = leftItems[0] || null;
    let isSubmitted = false;

    function setActiveLeft(el) {
      leftItems.forEach(item => item.classList.remove("is-active"));
      activeLeft = el;
      if (el) el.classList.add("is-active");
    }

    function drawLines() {
      if (!svg || !board) return;
      const svgRect = svg.getBoundingClientRect();
      if (svgRect.width === 0 || svgRect.height === 0) return;

      svg.setAttribute("viewBox", "0 0 " + svgRect.width + " " + svgRect.height);
      svg.innerHTML = "";

      leftItems.forEach((lEl, idx) => {
        const sKey = lEl.dataset.skey;
        const color = lEl.dataset.color || "#7c3aed";
        const rEl = links.get(sKey);
        if (!rEl) return;

        const lPort = lEl.querySelector(".pbtm-port");
        const rPort = rEl.querySelector(".pbtm-port");
        if (!lPort || !rPort) return;

        const lRect = lPort.getBoundingClientRect();
        const rRect = rPort.getBoundingClientRect();

        const x1 = lRect.left + lRect.width / 2 - svgRect.left;
        const y1 = lRect.top + lRect.height / 2 - svgRect.top;
        const x2 = rRect.left + rRect.width / 2 - svgRect.left;
        const y2 = rRect.top + rRect.height / 2 - svgRect.top;
        const cx1 = x1 + (x2 - x1) * 0.45;
        const cx2 = x1 + (x2 - x1) * 0.55;

        let strokeColor = color;
        let dash = "";
        if (isSubmitted) {
          const isOk = rEl.dataset.tkey === sKey;
          strokeColor = isOk ? "#16a34a" : "#dc2626";
          if (!isOk) dash = "6 4";
        }

        const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
        path.setAttribute("d", "M " + x1 + " " + y1 + " C " + cx1 + " " + y1 + ", " + cx2 + " " + y2 + ", " + x2 + " " + y2);
        path.setAttribute("fill", "none");
        path.setAttribute("stroke", strokeColor);
        path.setAttribute("stroke-width", "3.2");
        path.setAttribute("stroke-linecap", "round");
        if (dash) path.setAttribute("stroke-dasharray", dash);
        svg.appendChild(path);
      });
    }

    function syncVisualStates() {
      leftItems.forEach((lEl, idx) => {
        const sKey = lEl.dataset.skey;
        const color = lEl.dataset.color || "#7c3aed";
        const paired = links.has(sKey);
        lEl.classList.toggle("is-paired", paired);
        lEl.style.borderColor = paired ? color : "";
        const port = lEl.querySelector(".pbtm-port");
        if (port) {
          port.style.background = paired ? color : "#e2e8f0";
          port.style.color = paired ? "#ffffff" : color;
          port.style.borderColor = color;
        }
      });

      rightItems.forEach(rEl => {
        let matchedLeft = null;
        let matchedIdx = -1;
        leftItems.forEach((lEl, idx) => {
          if (links.get(lEl.dataset.skey) === rEl) {
            matchedLeft = lEl;
            matchedIdx = idx + 1;
          }
        });
        const port = rEl.querySelector(".pbtm-port");
        if (matchedLeft) {
          const color = matchedLeft.dataset.color || "#7c3aed";
          rEl.classList.add("is-paired");
          rEl.style.borderColor = color;
          if (port) {
            port.textContent = String(matchedIdx);
            port.style.background = color;
            port.style.borderColor = color;
            port.style.color = "#ffffff";
          }
        } else {
          rEl.classList.remove("is-paired");
          rEl.style.borderColor = "";
          if (port) {
            port.textContent = "•";
            port.style.background = "#e2e8f0";
            port.style.borderColor = "#64748b";
            port.style.color = "#334155";
          }
        }
      });

      drawLines();
      if (!isSubmitted && scoreMsg) {
        scoreMsg.textContent = "Linked: " + links.size + " / 6 pairs. " + (links.size === 6 ? "Ready to click Submit & Check Score!" : "Click a left FoodExpress scenario, then click its matching right PBT/MT strategy!");
      }
    }

    leftItems.forEach(lEl => {
      lEl.addEventListener("click", function(e) {
        e.stopPropagation();
        isSubmitted = false;
        leftItems.forEach(i => i.classList.remove("is-correct", "is-wrong"));
        rightItems.forEach(i => i.classList.remove("is-correct", "is-wrong"));
        setActiveLeft(lEl);
        syncVisualStates();
      });
    });

    rightItems.forEach(rEl => {
      rEl.addEventListener("click", function(e) {
        e.stopPropagation();
        if (!activeLeft) setActiveLeft(leftItems[0]);
        if (!activeLeft) return;

        isSubmitted = false;
        leftItems.forEach(i => i.classList.remove("is-correct", "is-wrong"));
        rightItems.forEach(i => i.classList.remove("is-correct", "is-wrong"));

        // If this right item was already linked to another left item, unlink that previous left item
        leftItems.forEach(lEl => {
          if (links.get(lEl.dataset.skey) === rEl) {
            links.delete(lEl.dataset.skey);
          }
        });

        links.set(activeLeft.dataset.skey, rEl);

        // Auto-advance activeLeft to next unlinked left item
        const nextUnlinked = leftItems.find(lEl => !links.has(lEl.dataset.skey));
        setActiveLeft(nextUnlinked || null);
        syncVisualStates();
      });
    });

    if (btnSubmit) {
      btnSubmit.addEventListener("click", function(e) {
        e.stopPropagation();
        isSubmitted = true;
        let correctCount = 0;

        leftItems.forEach(lEl => {
          lEl.classList.remove("is-active", "is-correct", "is-wrong");
          const sKey = lEl.dataset.skey;
          const rEl = links.get(sKey);
          if (rEl && rEl.dataset.tkey === sKey) {
            correctCount++;
            lEl.classList.add("is-correct");
            rEl.classList.add("is-correct");
          } else {
            lEl.classList.add("is-wrong");
            if (rEl) rEl.classList.add("is-wrong");
          }
        });

        drawLines();
        const score = Math.round((correctCount / leftItems.length) * 100);
        if (scoreMsg) {
          const badge = score === 100 ? "[Perfect 100! All 6 PBT/MT Strategies Matched!]" : (score >= 60 ? "[Good Effort! Red dashed lines show mismatches]" : "[Review Mismatched Lines & Try Again!]");
          scoreMsg.textContent = "Score: " + score + " / 100 (" + correctCount + " / 6 Correct) — " + badge;
        }
      });
    }

    function resetAndShuffle() {
      isSubmitted = false;
      links.clear();
      leftItems.forEach(i => i.classList.remove("is-correct", "is-wrong", "is-paired"));
      rightItems.forEach(i => i.classList.remove("is-correct", "is-wrong", "is-paired"));
      if (colRight && rightItems.length > 1) {
        for (let i = rightItems.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          colRight.appendChild(rightItems[j]);
        }
      }
      setActiveLeft(leftItems[0] || null);
      syncVisualStates();
      if (scoreMsg) {
        scoreMsg.textContent = "Click a FoodExpress Scenario on the Left (1–6), then click its matching PBT / MT Strategy on the Right to draw a line! (0 / 6 linked)";
      }
    }

    if (btnReset) {
      btnReset.addEventListener("click", function(e) {
        e.stopPropagation();
        resetAndShuffle();
      });
    }

    window.addEventListener("resize", drawLines);
    window.addEventListener("hashchange", function() {
      setTimeout(drawLines, 120);
    });
    syncVisualStates();
  }

  function initWbcInteractiveExplorer() {
    const stage = document.getElementById("wbc-explorer");
    if (!stage || stage.dataset.wbcBound) return;
    stage.dataset.wbcBound = "true";

    const modeBtns = Array.from(stage.querySelectorAll(".wbc-mode-btn"));
    const tcPills = Array.from(stage.querySelectorAll(".wbc-tc-pill"));
    const codeLines = Array.from(stage.querySelectorAll(".wbc-code-line"));

    const tcs = {
      t1: { A: 2, B: 0, X: 3, c1: true,  c2: true,  d1: true,  c3: true,  c4: true,  d2: true,  path: "a-c-e", edges: ["a", "c", "e"], lines: [1, 2, 3, 4, 5, 6] },
      t2: { A: 1, B: 1, X: 1, c1: false, c2: false, d1: false, c3: false, c4: false, d2: false, path: "a-b-d", edges: ["a", "b", "d"], lines: [1, 2, 4, 6] },
      t3: { A: 2, B: 1, X: 1, c1: true,  c2: false, d1: false, c3: true,  c4: false, d2: true,  path: "a-b-e", edges: ["a", "b", "e"], lines: [1, 2, 4, 5, 6] },
      t4: { A: 1, B: 0, X: 2, c1: false, c2: true,  d1: false, c3: false, c4: true,  d2: true,  path: "a-b-e", edges: ["a", "b", "e"], lines: [1, 2, 4, 5, 6] },
      t5: { A: 3, B: 0, X: 1, c1: true,  c2: true,  d1: true,  c3: false, c4: false, d2: false, path: "a-c-d", edges: ["a", "c", "d"], lines: [1, 2, 3, 4, 6] },
      t6: { A: 3, B: 1, X: 1, c1: true,  c2: false, d1: false, c3: false, c4: false, d2: false, path: "a-b-d", edges: ["a", "b", "d"], lines: [1, 2, 4, 6] }
    };

    const modeConfigs = {
      sc: {
        activeTcs: ["t1"],
        badge: "Weakest Baseline • 1 Test Case",
        badgeClass: "ep-badge-green",
        title: "1. Statement Coverage (SC = 100%)",
        formula: "Every Line Executed",
        details: [
          "<strong>How 1 Test Hits 100% SC:</strong> <code>t₁(2, 0, 3)</code> makes <code>D1=True</code> (runs Line 3) and <code>D2=True</code> (runs Line 5), turning all 6 lines green!",
          "<strong>Why SC100 Is Dangerously Weak:</strong> Edges <code>b</code> and <code>d</code> (the <code>False</code> branches) remain completely untested (<strong>BC = 50%</strong>).",
          "<strong>Hidden Bug Blind Spot:</strong> If Line 3 had a bug (<code>Y = 999</code>), Line 5 immediately overwrites <code>Y = X</code> along path <code>a-c-e</code>, masking the defect!"
        ],
        tip: "💡 Diagnostic Tip: Click '2. Branch (BC100)' or '3. CC100 Paradox' above to see how Condition and Branch coverage diverge!"
      },
      bc: {
        activeTcs: ["t1", "t6"],
        badge: "Every Decision T & F • 2 Test Cases",
        badgeClass: "ep-badge-blue",
        title: "2. Branch / Decision Coverage (BC = 100%)",
        formula: "D1∈{T,F} & D2∈{T,F}",
        details: [
          "<strong>All 5 CFG Edges Covered:</strong> <code>t₁(2,0,3)</code> takes <code>True</code> edges <code>c, e</code>; <code>t₆(3,1,1)</code> takes <code>False</code> edges <code>b, d</code> → <strong>100% Branch Coverage</strong>!",
          "<strong>Subsumption Guarantee:</strong> <code>100% BC</code> strictly guarantees <code>100% SC</code> (all 6 lines executed).",
          "<strong>Remaining Atomic Blind Spot:</strong> Look at <code>C1 (A&gt;1)</code>: in both <code>t₁(A=2)</code> and <code>t₆(A=3)</code>, <code>C1</code> is <strong>always True</strong> (never tested False → <strong>CC = 88%</strong>)!"
        ],
        tip: "💡 Notice: 100% Branch Coverage does NOT guarantee 100% Condition Coverage! Click '3. CC100 Paradox' next."
      },
      cc: {
        activeTcs: ["t3", "t4"],
        badge: "Famous Paradox • 100% CC ≠ 100% BC",
        badgeClass: "ep-badge-amber",
        title: "3. Condition Coverage Paradox (CC=100%, BC=50%!)",
        formula: "Each Cᵢ Hits {T, F}",
        details: [
          "<strong>100% Atomic Condition Coverage:</strong> Across <code>t₃(2,1,1)</code> and <code>t₄(1,0,2)</code>, every atomic condition <code>C1..C4</code> evaluates to both <code>True</code> and <code>False</code> (all 4 badges turn green <code>T/F</code>)!",
          "<strong>Why Branch Coverage Fails (50%):</strong> In <code>t₃</code>, <code>D1 = T ∧ F = False</code>; in <code>t₄</code>, <code>D1 = F ∧ T = False</code>! And <code>D2</code> is always <code>True</code>!",
          "<strong>Catastrophic Consequence:</strong> Edge <code>c</code> (Line 3 <code>Y = A</code>) and Edge <code>d</code> are <strong>NEVER executed</strong> (Statement Coverage drops to 83%)!"
        ],
        tip: "⚠️ Paradox Exposed: 100% Condition Coverage can completely miss an entire if-block (Line 3 is red)!"
      },
      bcc: {
        activeTcs: ["t1", "t2"],
        badge: "Combined Criterion • 2 Test Cases",
        badgeClass: "ep-badge-blue",
        title: "4. Branch / Condition Coverage (B/CC = 100%)",
        formula: "100% BC + 100% CC",
        details: [
          "<strong>Simultaneous Satisfaction:</strong> Pairing <code>t₁(2,0,3)</code> (all T) with <code>t₂(1,1,1)</code> (all F) achieves <strong>100% SC + 100% BC + 100% CC</strong> in just 2 tests!",
          "<strong>Why B/CC Still Fails Avionics MC/DC (0%):</strong> Between <code>t₁</code> and <code>t₂</code>, <code>C1</code> and <code>C2</code> flip <em>at the same time</em> (<code>T,T ↔ F,F</code>).",
          "<strong>Masking Risk:</strong> Because two conditions change together, we cannot prove which condition independently caused Decision <code>D1</code> or <code>D2</code> to flip!"
        ],
        tip: "💡 Why Avionics Rejects B/CC: Changing all inputs at once cannot isolate individual condition bugs. Click '5. Avionics MC/DC'!"
      },
      mcdc: {
        activeTcs: ["t1", "t3", "t4", "t5"],
        badge: "DO-178C Level A • n + 1 Linear Tests",
        badgeClass: "ep-badge-purple",
        title: "5. Avionics MC/DC (100% Independence Pairs)",
        formula: "Single-Condition Flip",
        details: [
          "<strong>Proving Condition Independence in D1 (<code>C1 ∧ C2</code>):</strong><br/>• <strong>C1 Pair <code>(t₁, t₄)</code>:</strong> <code>C2=T</code> fixed; flipping <code>C1 (T↔F)</code> flips <code>D1 (T↔F)</code>!<br/>• <strong>C2 Pair <code>(t₁, t₃)</code>:</strong> <code>C1=T</code> fixed; flipping <code>C2 (T↔F)</code> flips <code>D1 (T↔F)</code>!",
          "<strong>Proving Condition Independence in D2 (<code>C3 ∨ C4</code>):</strong><br/>• <strong>C3 Pair <code>(t₃, t₅)</code>:</strong> <code>C4=F</code> fixed; flipping <code>C3 (T↔F)</code> flips <code>D2 (T↔F)</code>!<br/>• <strong>C4 Pair <code>(t₄, t₅)</code>:</strong> <code>C3=F</code> fixed; flipping <code>C4 (T↔F)</code> flips <code>D2 (T↔F)</code>!"
        ],
        tip: "✅ 100% MC/DC Achieved: Every condition C₁..C₄ has a verified Independence Pair where holding peers fixed flips the decision!"
      },
      path: {
        activeTcs: ["t1", "t2", "t3", "t5"],
        badge: "All 4 Control-Flow Paths • 100% Full Suite",
        badgeClass: "ep-badge-green",
        title: "6. All-Path Coverage (4 / 4 CFG Paths = 100%)",
        formula: "All 4 Paths {a-c-e, a-b-d, a-b-e, a-c-d}",
        details: [
          "<strong>Complete CFG Path Traversal:</strong><br/>• <code>t₁(2,0,3)</code> → <code>a-c-e</code> (T, T) &nbsp;｜&nbsp; <code>t₂(1,1,1)</code> → <code>a-b-d</code> (F, F)<br/>• <code>t₃(2,1,1)</code> → <code>a-b-e</code> (F, T) &nbsp;｜&nbsp; <code>t₅(3,0,1)</code> → <code>a-c-d</code> (T, F)",
          "<strong>Cross-Decision Interaction:</strong> Path <code>a-c-d</code> (<code>t₅</code>) proves Line 3 (<code>Y = A</code>) reaches Line 6 without being overwritten by Line 5!",
          "<strong>Loop Warning:</strong> Feasible for acyclic diamonds (<code>2² = 4</code> paths), but explodes to <code>4²⁰ ≈ 1.1 trillion</code> paths inside a 20-iteration loop!"
        ],
        tip: "🏆 All 5 Coverage Meters at 100% ( when combined with t₄ for MC/DC )! Try toggling individual t₁..t₆ pills on the left!"
      }
    };

    function evaluateCustomSelection(activeKeys) {
      const linesHit = new Set();
      const edgesHit = new Set();
      const pathsHit = new Set();
      const condVals = { c1: new Set(), c2: new Set(), c3: new Set(), c4: new Set() };
      const activeList = activeKeys.map(k => tcs[k]).filter(Boolean);

      activeList.forEach(tc => {
        tc.lines.forEach(l => linesHit.add(l));
        tc.edges.forEach(e => edgesHit.add(e));
        pathsHit.add(tc.path);
        condVals.c1.add(tc.c1);
        condVals.c2.add(tc.c2);
        condVals.c3.add(tc.c3);
        condVals.c4.add(tc.c4);
      });

      // Check MC/DC independence pairs among activeList
      let mcdcC1 = false, mcdcC2 = false, mcdcC3 = false, mcdcC4 = false;
      for (let i = 0; i < activeList.length; i++) {
        for (let j = i + 1; j < activeList.length; j++) {
          const u = activeList[i], v = activeList[j];
          if (u.c1 !== v.c1 && u.c2 === v.c2 && u.d1 !== v.d1) mcdcC1 = true;
          if (u.c2 !== v.c2 && u.c1 === v.c1 && u.d1 !== v.d1) mcdcC2 = true;
          if (u.c3 !== v.c3 && u.c4 === v.c4 && u.d2 !== v.d2) mcdcC3 = true;
          if (u.c4 !== v.c4 && u.c3 === v.c3 && u.d2 !== v.d2) mcdcC4 = true;
        }
      }
      const mcdcCount = (mcdcC1 ? 1 : 0) + (mcdcC2 ? 1 : 0) + (mcdcC3 ? 1 : 0) + (mcdcC4 ? 1 : 0);

      // Update code lines
      codeLines.forEach(lineEl => {
        const ln = Number(lineEl.getAttribute("data-line"));
        lineEl.classList.remove("is-hit", "is-partial", "is-miss");
        if (linesHit.has(ln)) {
          if (ln === 2 && !(edgesHit.has("b") && edgesHit.has("c"))) lineEl.classList.add("is-partial");
          else if (ln === 4 && !(edgesHit.has("d") && edgesHit.has("e"))) lineEl.classList.add("is-partial");
          else lineEl.classList.add("is-hit");
        } else {
          lineEl.classList.add("is-miss");
        }
      });

      // Update condition chips
      function updateChip(id, label, setObj) {
        const el = stage.querySelector("#" + id);
        if (!el) return;
        const hasT = setObj.has(true), hasF = setObj.has(false);
        el.className = "wbc-cond-chip " + (hasT && hasF ? "is-both" : (hasT || hasF ? "is-partial" : ""));
        el.textContent = label + ":" + (hasT && hasF ? "T/F" : (hasT ? "T" : (hasF ? "F" : "--")));
      }
      updateChip("wbc-c1-chip", "C1", condVals.c1);
      updateChip("wbc-c2-chip", "C2", condVals.c2);
      updateChip("wbc-c3-chip", "C3", condVals.c3);
      updateChip("wbc-c4-chip", "C4", condVals.c4);

      // Update CFG SVG edges
      ["a", "b", "c", "d", "e"].forEach(eName => {
        const pathEl = stage.querySelector("#wbc-edge-" + eName);
        if (!pathEl) return;
        const hit = edgesHit.has(eName);
        pathEl.setAttribute("stroke", hit ? (eName === "b" || eName === "d" ? "#e11d48" : "#16a34a") : "#cbd5e1");
        pathEl.setAttribute("stroke-width", hit ? "3" : "2.2");
        pathEl.setAttribute("marker-end", hit ? "url(#wbc-arr-on)" : "url(#wbc-arr-off)");
      });

      const l3Node = stage.querySelector("#wbc-node-l3");
      const l5Node = stage.querySelector("#wbc-node-l5");
      if (l3Node) l3Node.setAttribute("fill", linesHit.has(3) ? "#dcfce7" : "#f8fafc");
      if (l5Node) l5Node.setAttribute("fill", linesHit.has(5) ? "#dcfce7" : "#f8fafc");

      // Meters
      const scCnt = linesHit.size;
      const bcCnt = (edgesHit.has("b") ? 1 : 0) + (edgesHit.has("c") ? 1 : 0) + (edgesHit.has("d") ? 1 : 0) + (edgesHit.has("e") ? 1 : 0);
      const ccCnt = condVals.c1.size + condVals.c2.size + condVals.c3.size + condVals.c4.size;
      const pathCnt = pathsHit.size;

      function setMeter(idSuffix, cnt, total) {
        const pct = Math.round((cnt / total) * 100);
        const bar = stage.querySelector("#wbc-bar-" + idSuffix);
        const val = stage.querySelector("#wbc-val-" + idSuffix);
        if (bar) {
          bar.style.width = pct + "%";
          bar.style.background = pct === 100 ? "#16a34a" : (pct >= 50 ? "#0284c7" : "#f59e0b");
        }
        if (val) val.textContent = cnt + "/" + total + " (" + pct + "%)";
      }

      setMeter("sc", scCnt, 6);
      setMeter("bc", bcCnt, 4);
      setMeter("cc", ccCnt, 8);
      setMeter("mcdc", mcdcCount, 4);
      setMeter("path", pathCnt, 4);

      const cntLabel = stage.querySelector("#wbc-active-tc-count");
      if (cntLabel) cntLabel.textContent = "Active: " + activeKeys.length + " Test" + (activeKeys.length === 1 ? "" : "s");
      const pathsBox = stage.querySelector("#wbc-stat-paths");
      if (pathsBox) pathsBox.textContent = (pathsHit.size ? Array.from(pathsHit).join(", ") : "None") + " (" + pathCnt + "/4)";
    }

    function applyPreset(modeKey) {
      const cfg = modeConfigs[modeKey];
      if (!cfg) return;
      modeBtns.forEach(b => b.classList.toggle("is-active", b.getAttribute("data-wbc") === modeKey));
      tcPills.forEach(p => p.classList.toggle("is-active", cfg.activeTcs.includes(p.getAttribute("data-tc"))));

      const badge = stage.querySelector("#wbc-mode-badge");
      const title = stage.querySelector("#wbc-mode-title");
      const formula = stage.querySelector("#wbc-stat-formula");
      const details = stage.querySelector("#wbc-details-list");
      const tip = stage.querySelector("#wbc-diag-banner");

      if (badge) {
        badge.textContent = cfg.badge;
        badge.className = "ep-badge-pill " + cfg.badgeClass;
      }
      if (title) title.textContent = cfg.title;
      if (formula) formula.textContent = cfg.formula;
      if (details) details.innerHTML = cfg.details.map(d => "<li>" + d + "</li>").join("");
      if (tip) tip.textContent = cfg.tip;

      evaluateCustomSelection(cfg.activeTcs);
    }

    modeBtns.forEach(btn => {
      btn.addEventListener("click", function(e) {
        e.stopPropagation();
        applyPreset(this.getAttribute("data-wbc"));
      });
    });

    tcPills.forEach(pill => {
      pill.addEventListener("click", function(e) {
        e.stopPropagation();
        this.classList.toggle("is-active");
        const activeKeys = tcPills.filter(p => p.classList.contains("is-active")).map(p => p.getAttribute("data-tc"));
        evaluateCustomSelection(activeKeys);
      });
    });

    applyPreset("sc");
  }

  function initMutInteractiveExplorer() {
    const stage = document.getElementById("mut-explorer");
    if (!stage || stage.dataset.mutBound) return;
    stage.dataset.mutBound = "true";

    const modeBtns = Array.from(stage.querySelectorAll(".mut-mode-btn"));
    const tcPills = Array.from(stage.querySelectorAll("[data-mtc]"));
    const mutRows = Array.from(stage.querySelectorAll(".mut-row"));

    let focusedMutant = "P1";

    const killsMap = {
      P1: ["t3"],
      P2: ["t2", "t3"],
      P3: ["t4"],
      P4: ["t5"],
      P5: ["t2"],
      P6: [] // Equivalent
    };

    const riprInfo = {
      P1: {
        name: "P₁ (Line 2: X > 10 ➔ X >= 10)",
        reach: "✓ Line 2 Always Reached",
        infectPass: "✓ t₃(10,1): 10>10(F) ≠ 10>=10(T)!",
        infectFail: "✗ Need Exact Seam X==10 & Y==1!",
        propPass: "✓ X becomes 1 (vs P's X=2)",
        propFail: "✗ Branch Outcome Identical",
        revPass: "✓ assertEquals(2, 1) FAILS ➔ KILLED!",
        revFail: "✗ P(t) == P₁(t) (Mutant Survives)"
      },
      P2: {
        name: "P₂ (Line 2: && ➔ ||)",
        reach: "✓ Line 2 Always Reached",
        infectPass: "✓ t₂(7,11): (F && F)=F ≠ (F || F)... wait: t₂(7,11) or t₃(10,1)!",
        infectFail: "✗ Need C1≠C2 (one T, one F)!",
        propPass: "✓ Enters Line 3 (X=1) erroneously",
        propFail: "✗ Branch Outcome Identical",
        revPass: "✓ assertEquals(3, 1) FAILS ➔ KILLED!",
        revFail: "✗ P(t) == P₂(t) (Mutant Survives)"
      },
      P3: {
        name: "P₃ (Line 4: (X-Y) < 2 ➔ (X-Y) <= 2)",
        reach: "✓ Line 4 Reached when D1=False",
        infectPass: "✓ t₄(8,6): (8-6)<2(F) ≠ (8-6)<=2(T)!",
        infectFail: "✗ Need Exact Seam (X - Y) == 2!",
        propPass: "✓ X overwritten to 2 (vs P's X=8)",
        propFail: "✗ Branch Outcome Identical",
        revPass: "✓ assertEquals(8, 2) FAILS ➔ KILLED!",
        revFail: "✗ P(t) == P₃(t) (Mutant Survives)"
      },
      P4: {
        name: "P₄ (Line 6: Y > 10 ➔ Y >= 10)",
        reach: "✓ Line 6 Always Reached",
        infectPass: "✓ t₅(7,10): 10>10(F) ≠ 10>=10(T)!",
        infectFail: "✗ Need Exact Seam Y == 10!",
        propPass: "✓ X overwritten to 3 (vs P's X=2)",
        propFail: "✗ Branch Outcome Identical",
        revPass: "✓ assertEquals(2, 3) FAILS ➔ KILLED!",
        revFail: "✗ P(t) == P₄(t) (Mutant Survives)"
      },
      P5: {
        name: "P₅ (Line 7: X = 3 ➔ X = 4)",
        reach: "✓ Reached when Y > 10 (t₂)",
        infectPass: "✓ t₂(7,11): assigns X=4 instead of 3!",
        infectFail: "✗ Line 7 Not Reached (Need Y > 10)",
        propPass: "✓ Return value is 4 (vs P's 3)",
        propFail: "✗ Not Propagated",
        revPass: "✓ assertEquals(3, 4) FAILS ➔ KILLED!",
        revFail: "✗ P(t) == P₅(t) (Mutant Survives)"
      },
      P6: {
        name: "P₆ (Line 4: (X-Y) < 2 ➔ (X-Y) <= 1) [EQUIVALENT]",
        reach: "✓ Line 4 Reached",
        infectPass: "",
        infectFail: "✗ IMPOSSIBLE on ints: (X-Y)<2 ≡ (X-Y)<=1!",
        propPass: "",
        propFail: "✗ Zero State Divergence Ever",
        revPass: "",
        revFail: "★ Subtract E=1 from Denominator (M - E)!"
      }
    };

    // Fix P2 note for t2(7,11): wait, in func(X,Y), why does t2(7,11) or t1 kill P2? Wait: in Slide 98, P2 is && -> || on Line 2 `if ((X>10) && (Y==1))` or `X>10 || Y>10`? Let's make sure the explanation is crystal clear!
    riprInfo.P2.infectPass = "✓ Killed when one side is T & one is F (or via COR branch divergence)!";

    const presetConfigs = {
      s1: {
        tcs: ["t1", "t2"],
        focus: "P1",
        badge: "100% Statement Coverage ≠ High Quality (MS = 40%)",
        badgeClass: "ep-badge-amber",
        diag: "💡 <strong>Why P₁, P₃, P₄ Survive at 100% SC:</strong> <code>t₁(12,1)</code> and <code>t₂(7,11)</code> execute every line, but never hit exact BVA boundaries (<code>X=10</code>, <code>X-Y=2</code>, <code>Y=10</code>) so <strong>Stage 2 (Infection)</strong> fails!"
      },
      s2: {
        tcs: ["t1", "t2", "t3"],
        focus: "P1",
        badge: "BVA On-Point t₃(10,1) Kills P₁ (MS: 40% ➔ 60%)",
        badgeClass: "ep-badge-blue",
        diag: "🎯 <strong>Hunting P₁ (<code>X &gt; 10 ➔ X &gt;= 10</code>):</strong> Injecting exact boundary <code>t₃(10, 1)</code> triggers <strong>Infection</strong> (<code>10&gt;10</code> is False in P, but <code>10&gt;=10</code> is True in P₁), returning <code>1 != 2</code> (<strong>KILLED!</strong>)."
      },
      s3: {
        tcs: ["t1", "t2", "t3", "t4"],
        focus: "P3",
        badge: "BVA On-Point t₄(8,6) Kills P₃ (MS: 60% ➔ 80%)",
        badgeClass: "ep-badge-blue",
        diag: "🎯 <strong>Hunting P₃ (<code>(X-Y) &lt; 2 ➔ (X-Y) &lt;= 2</code>):</strong> Injecting <code>t₄(8, 6)</code> where <code>X - Y == 2</code> infects Line 4 (P skips Line 5 and returns <code>8</code>; P₃ enters Line 5 and returns <code>2</code> ➔ <strong>KILLED!</strong>)."
      },
      s4: {
        tcs: ["t1", "t2", "t3", "t4", "t5"],
        focus: "P4",
        badge: "All 5 Killable Mutants Destroyed! (MS = 5/5 = 100%)",
        badgeClass: "ep-badge-green",
        diag: "🏆 <strong>100% Mutation Score Achieved!</strong> Adding <code>t₅(7, 10)</code> (where <code>Y == 10</code>) infects and kills <code>P₄</code>! Notice how <strong>BVA On-Points</strong> are the exact mathematical weapon that kills ROR boundary mutants!"
      },
      s5: {
        tcs: ["t1", "t2", "t3", "t4", "t5"],
        focus: "P6",
        badge: "Equivalent Mutant P₆ (E = 1) • Subtract from (M - E)",
        badgeClass: "ep-badge-purple",
        diag: "🧬 <strong>Why P₆ Can NEVER Be Killed:</strong> For integers <code>X, Y</code>, <code>(X - Y) &lt; 2</code> is mathematically identical to <code>(X - Y) &lt;= 1</code>! Stage 2 (Infection) is impossible, so we subtract <code>E = 1</code>: <code>MS = 5 / (6 - 1) = 100%</code>."
      }
    };

    function updateMutView() {
      const activeTcs = tcPills.filter(p => p.classList.contains("is-active")).map(p => p.getAttribute("data-mtc"));
      const activeSet = new Set(activeTcs);

      let killedCount = 0;
      ["P1", "P2", "P3", "P4", "P5"].forEach(mid => {
        const killers = killsMap[mid].filter(t => activeSet.has(t));
        const isKilled = killers.length > 0;
        if (isKilled) killedCount++;
        const stEl = stage.querySelector("#mut-st-" + mid);
        if (stEl) {
          stEl.className = "mut-status-pill " + (isKilled ? "is-killed" : "is-alive");
          stEl.textContent = isKilled ? ("KILLED (" + killers[0].replace("t", "t") + ")") : "SURVIVED";
        }
      });

      // Matrix cells highlight
      ["P1", "P2", "P3", "P4", "P5", "P6"].forEach(mid => {
        ["t1", "t2", "t3", "t4", "t5"].forEach(tid => {
          const cell = stage.querySelector('[data-mcell="' + mid + '-' + tid + '"]');
          if (!cell) return;
          cell.classList.remove("is-kill-cell", "is-survive-cell", "is-dim-cell");
          if (!activeSet.has(tid)) {
            cell.classList.add("is-dim-cell");
          } else if (killsMap[mid] && killsMap[mid].includes(tid)) {
            cell.classList.add("is-kill-cell");
          } else {
            cell.classList.add("is-survive-cell");
          }
        });
      });

      // Focused row highlight
      mutRows.forEach(r => r.classList.toggle("is-focused", r.getAttribute("data-mid") === focusedMutant));

      // Update RIPR chain for focusedMutant
      const rInfo = riprInfo[focusedMutant];
      const fKillers = (killsMap[focusedMutant] || []).filter(t => activeSet.has(t));
      const fKilled = fKillers.length > 0;
      const rHeader = stage.querySelector("#mut-ripr-header");
      if (rHeader && rInfo) {
        rHeader.innerHTML = "RIPR 4-Stage Chain Diagnosis for Focused Mutant <code>" + rInfo.name + "</code>:";
      }

      const stepR = stage.querySelector("#mut-ripr-r");
      const stepI = stage.querySelector("#mut-ripr-i");
      const stepP = stage.querySelector("#mut-ripr-p");
      const stepRev = stage.querySelector("#mut-ripr-rev");
      const txtR = stage.querySelector("#mut-ripr-r-txt");
      const txtI = stage.querySelector("#mut-ripr-i-txt");
      const txtP = stage.querySelector("#mut-ripr-p-txt");
      const txtRev = stage.querySelector("#mut-ripr-rev-txt");

      if (rInfo) {
        const hasAnyTest = activeTcs.length > 0;
        if (stepR) stepR.className = "mut-ripr-step " + (hasAnyTest ? "is-pass" : "is-fail");
        if (txtR) txtR.textContent = hasAnyTest ? rInfo.reach : "✗ No Active Tests";

        if (stepI) stepI.className = "mut-ripr-step " + (fKilled ? "is-pass" : "is-fail");
        if (txtI) txtI.textContent = fKilled ? rInfo.infectPass : rInfo.infectFail;

        if (stepP) stepP.className = "mut-ripr-step " + (fKilled ? "is-pass" : "is-fail");
        if (txtP) txtP.textContent = fKilled ? rInfo.propPass : rInfo.propFail;

        if (stepRev) stepRev.className = "mut-ripr-step " + (fKilled ? "is-pass" : "is-fail");
        if (txtRev) txtRev.textContent = fKilled ? rInfo.revPass : rInfo.revFail;
      }

      // Update meters & score formula
      const msPct = Math.round((killedCount / 5) * 100);
      const barMs = stage.querySelector("#mut-bar-ms");
      const valMs = stage.querySelector("#mut-val-ms");
      const formulaEl = stage.querySelector("#mut-score-formula");
      const tcLabel = stage.querySelector("#mut-active-tc-label");

      if (barMs) {
        barMs.style.width = msPct + "%";
        barMs.style.background = msPct === 100 ? "#16a34a" : (msPct >= 60 ? "#0284c7" : "#f59e0b");
      }
      if (valMs) valMs.textContent = msPct + "% (" + killedCount + "/5)";
      if (formulaEl) formulaEl.textContent = "MS = " + killedCount + " / (6 - 1) = " + msPct + "%";
      if (tcLabel) tcLabel.textContent = "Active: " + activeTcs.length + " / 5 Tests";

      const scPct = activeTcs.length === 0 ? 0 : (activeSet.has("t1") && activeSet.has("t2") ? 100 : 75);
      const barSc = stage.querySelector("#mut-bar-sc");
      const valSc = stage.querySelector("#mut-val-sc");
      if (barSc) barSc.style.width = scPct + "%";
      if (valSc) valSc.textContent = scPct + "% (" + (scPct === 100 ? "8/8" : (scPct === 75 ? "6/8" : "0/8")) + ")";
    }

    function applyMutPreset(key) {
      const cfg = presetConfigs[key];
      if (!cfg) return;
      modeBtns.forEach(b => b.classList.toggle("is-active", b.getAttribute("data-mut") === key));
      tcPills.forEach(p => p.classList.toggle("is-active", cfg.tcs.includes(p.getAttribute("data-mtc"))));
      focusedMutant = cfg.focus;

      const badge = stage.querySelector("#mut-mode-badge");
      const diag = stage.querySelector("#mut-diag-box");
      if (badge) {
        badge.textContent = cfg.badge;
        badge.className = "ep-badge-pill " + cfg.badgeClass;
      }
      if (diag) diag.innerHTML = cfg.diag;

      updateMutView();
    }

    modeBtns.forEach(btn => {
      btn.addEventListener("click", function(e) {
        e.stopPropagation();
        applyMutPreset(this.getAttribute("data-mut"));
      });
    });

    tcPills.forEach(pill => {
      pill.addEventListener("click", function(e) {
        e.stopPropagation();
        this.classList.toggle("is-active");
        updateMutView();
      });
    });

    mutRows.forEach(row => {
      row.addEventListener("click", function(e) {
        e.stopPropagation();
        focusedMutant = this.getAttribute("data-mid") || "P1";
        updateMutView();
      });
    });

    applyMutPreset("s1");
  }

  function initBptInteractiveExplorer() {
    const stage = document.getElementById("bpt-explorer");
    if (!stage || stage.dataset.bptBound) return;
    stage.dataset.bptBound = "true";

    const btns = Array.from(stage.querySelectorAll(".bpt-btn"));
    const codeLines = Array.from(stage.querySelectorAll(".bpt-code-line"));
    const cfgEdges = Array.from(stage.querySelectorAll("[data-bedge]"));
    const cfgNodes = Array.from(stage.querySelectorAll("[data-bcfgnode]"));
    const pathRows = Array.from(stage.querySelectorAll(".bpt-path-row"));
    const regionsLayer = stage.querySelector("#bpt-regions-layer");

    const modeData = {
      "vg-r": {
        type: "vg",
        showRegions: true,
        predGlow: false,
        allEdges: false,
        badge: "Method 1: Planar Regions Formula",
        badgeClass: "ep-badge-blue",
        formula: "V(G) = R = 5 + 1 = 6",
        title: "Planar Regions: 5 Enclosed Regions + 1 Outer Region = 6",
        desc: "• <strong>5 Enclosed Regions:</strong> <code>R₁(2-3-9)</code>, <code>R₂(9-11-12-10)</code>, <code>R₃(4-5-7)</code>, <code>R₄(5-6-8-7)</code>, and <code>R₅(2-3-4-5-6-8-2 loop)</code>.<br/>• <strong>+ 1 Outer Infinite Region (<code>R₆</code>)</strong> surrounding the planar CFG ➔ <strong><code>V(G) = 6</code> independent basis paths</strong>!",
        tip: "💡Look at the 6 colored region badges R₁..R₆ on the CFG! Next, click ② Euler or ③ Predicates."
      },
      "vg-en": {
        type: "vg",
        showRegions: false,
        predGlow: false,
        allEdges: true,
        badge: "Method 2: Euler's Graph Formula",
        badgeClass: "ep-badge-green",
        formula: "V(G) = E - N + 2 = 16 - 12 + 2 = 6",
        title: "Euler Edge-Node Count: 16 Directed Edges - 12 Nodes + 2 = 6",
        desc: "• <strong>Directed Edges (<code>E = 16</code>):</strong> Every arrow connecting basic blocks &amp; decisions (all 16 edges lit in green).<br/>• <strong>CFG Nodes (<code>N = 12</code>):</strong> Nodes <code>(1)..(12)</code> ➔ <strong><code>V(G) = 16 - 12 + 2 = 6</code></strong> (works on any single-entry/exit CFG)!",
        tip: "💡All 16 directed edges and 12 nodes are highlighted! Notice how E - N + 2 equals the exact number of regions (6)."
      },
      "vg-p": {
        type: "vg",
        showRegions: false,
        predGlow: true,
        allEdges: false,
        badge: "Method 3: Decomposed Predicate Nodes",
        badgeClass: "ep-badge-amber",
        formula: "V(G) = P + 1 = 5 + 1 = 6",
        title: "Binary Predicate Nodes: 5 Decomposed Conditions + 1 = 6",
        desc: "• <strong>Compound Condition Decomposition:</strong> <code>while (A &amp;&amp; B)</code> splits into <code>P1(2)</code> &amp; <code>P2(3)</code>; <code>if (C &amp;&amp; D)</code> splits into <code>P3(4)</code> &amp; <code>P4(5)</code>; plus <code>if (valid&gt;0)</code> as <code>P5(9)</code>.<br/>• <strong>Total Binary Predicates <code>P = 5</code></strong> ➔ <strong><code>V(G) = P + 1 = 5 + 1 = 6</code></strong>!",
        tip: "💡Look at the 5 glowing amber predicate nodes (2, 3, 4, 5, 9) in both the code and CFG! Now click Path 1..Path 6!"
      },
      "p1": {
        type: "path",
        infeasible: true,
        nodes: [1, 2, 9, 10, 12],
        edges: ["1-2", "2-9", "9-10", "10-12"],
        newEdges: ["9-10", "10-12"],
        cumEdges: 4,
        badge: "Path 1 of 6 • Infeasible Baseline!",
        badgeClass: "ep-badge-purple",
        formula: "1 ➔ 2(F) ➔ 9(T) ➔ 10 ➔ 12",
        title: "Path 1: Mathematically Infeasible Path (Data-Flow Contradiction!)",
        desc: "• <strong>Why Path 1 Is Infeasible:</strong> Exiting at Node <code>(2)</code> immediately (<code>grade[0] == -999</code>) leaves <strong><code>valid == 0</code></strong>.<br/>• Therefore, Predicate <code>(9) if (valid &gt; 0)</code> <strong>cannot evaluate to True</strong> to enter Node <code>(10)</code>! We test <code>9➔10➔12</code> inside Path 6 instead.",
        tip: "⚠️ Key White-Box Insight: Graph topology allows 1➔2➔9➔10➔12, but data-flow semantics make it infeasible!"
      },
      "p2": {
        type: "path",
        infeasible: false,
        nodes: [1, 2, 9, 11, 12],
        edges: ["1-2", "2-9", "9-11", "11-12"],
        newEdges: ["1-2", "2-9", "9-11", "11-12"],
        cumEdges: 4,
        badge: "Path 2 of 6 • Feasible Baseline",
        badgeClass: "ep-badge-green",
        formula: "1 ➔ 2(F) ➔ 9(F) ➔ 11 ➔ 12",
        title: "Path 2: Immediate Sentinel Exit (grade = {-999} ➔ avg = -999.0)",
        desc: "• <strong>New Independent Edges (Orange):</strong> <code>1➔2</code>, <code>2➔9 (False)</code>, <code>9➔11 (False)</code>, <code>11➔12</code>.<br/>• <strong>Test Case:</strong> <code>grade = {-999}</code> (0 valid scores, <code>valid == 0</code> takes false branch at Node 9 to Node 11).",
        tip: "✅ Path 2 covers 4 / 16 CFG edges. Click Path 3 next to test the second while-loop condition (3)!"
      },
      "p3": {
        type: "path",
        infeasible: false,
        nodes: [1, 2, 3, 9, 10, 12],
        edges: ["1-2", "2-3", "3-9", "9-10", "10-12"],
        newEdges: ["2-3", "3-9"],
        cumEdges: 8,
        badge: "Path 3 of 6 • Loop Capacity Boundary",
        badgeClass: "ep-badge-blue",
        formula: "1 ➔ 2(T) ➔ 3(F) ➔ 9 ➔ 10 ➔ 12",
        title: "Path 3: Loop Capacity Limit Reached (i == 50 Exits at Node 3)",
        desc: "• <strong>New Independent Edges (Orange):</strong> <code>2➔3 (True)</code> and <code>3➔9 (False: i &lt; 50 fails after 50 scores)</code>.<br/>• <strong>Test Case:</strong> Array with <code>51</code> valid scores (e.g., fifty <code>80</code>s followed by <code>90</code>) ➔ exits at Node 3 on the 51st element!",
        tip: "✅ Path 3 proves why while(A && B) must be split into Node 2 and Node 3! Cumulative edges: 8 / 16."
      },
      "p4": {
        type: "path",
        infeasible: false,
        nodes: [1, 2, 3, 4, 7, 8, 9, 11, 12],
        edges: ["1-2", "2-3", "3-4", "4-7", "7-8", "8-2", "2-9", "9-11", "11-12"],
        newEdges: ["3-4", "4-7", "7-8", "8-2"],
        cumEdges: 12,
        badge: "Path 4 of 6 • Below Minimum Grade (< 10)",
        badgeClass: "ep-badge-amber",
        formula: "1➔2➔3➔4(F)➔7➔8➔2➔9➔11➔12",
        title: "Path 4: Out-of-Range Low Score (grade = {5, -999} ➔ Node 7)",
        desc: "• <strong>New Independent Edges (Orange):</strong> <code>3➔4 (True)</code>, <code>4➔7 (False: grade &lt; min)</code>, <code>7➔8</code>, and loop back-edge <code>8➔2</code>.<br/>• <strong>Test Case:</strong> <code>grade = {5, -999}</code> (score <code>5 &lt; 10</code> fails Predicate 4, prints error at Node 7, returns <code>-999.0</code>).",
        tip: "✅ Path 4 exercises the first short-circuit exit of if(grade>=min && grade<=max)! Cumulative edges: 12 / 16."
      },
      "p5": {
        type: "path",
        infeasible: false,
        nodes: [1, 2, 3, 4, 5, 7, 8, 9, 11, 12],
        edges: ["1-2", "2-3", "3-4", "4-5", "5-7", "7-8", "8-2", "2-9", "9-11", "11-12"],
        newEdges: ["4-5", "5-7"],
        cumEdges: 14,
        badge: "Path 5 of 6 • Above Maximum Grade (> 100)",
        badgeClass: "ep-badge-amber",
        formula: "1➔2➔3➔4(T)➔5(F)➔7➔8➔2..",
        title: "Path 5: Out-of-Range High Score (grade = {105, -999} ➔ Node 5 to 7)",
        desc: "• <strong>New Independent Edges (Orange):</strong> <code>4➔5 (True: &gt;= 10)</code> and <code>5➔7 (False: 105 &lt;= 100 fails)</code>.<br/>• <strong>Test Case:</strong> <code>grade = {105, -999}</code> (passes Predicate 4, fails Predicate 5, routes to Node 7 error message).",
        tip: "✅ Path 5 exercises the second half of the compound range check (4➔5➔7)! Cumulative edges: 14 / 16."
      },
      "p6": {
        type: "path",
        infeasible: false,
        nodes: [1, 2, 3, 4, 5, 6, 8, 9, 10, 12],
        edges: ["1-2", "2-3", "3-4", "4-5", "5-6", "6-8", "8-2", "2-9", "9-10", "10-12"],
        newEdges: ["5-6", "6-8", "9-10", "10-12"],
        cumEdges: 16,
        badge: "Path 6 of 6 • Valid Accumulation & Average (100% CFG!)",
        badgeClass: "ep-badge-green",
        formula: "1➔2➔3➔4➔5➔6➔8➔2➔9(T)➔10➔12",
        title: "Path 6: Valid Grade Accumulation & Average (grade = {80, 90, -999} ➔ 85.0)",
        desc: "• <strong>New Independent Edges (Orange):</strong> <code>5➔6 (True)</code>, <code>6➔8</code>, plus feasible <code>9➔10 (valid &gt; 0)</code> and <code>10➔12</code>!<br/>• <strong>Test Case:</strong> <code>grade = {80, 90, -999}</code> (accumulates <code>valid = 2</code>, enters Node 10, returns <code>85.0</code>).",
        tip: "🏆 All 16 / 16 CFG Edges & 12 / 12 Nodes (100% SC + 100% BC + 100% Decomposed CC) Achieved!"
      }
    };

    function renderBptMode(key) {
      const d = modeData[key];
      if (!d) return;

      btns.forEach(b => b.classList.toggle("is-active", b.getAttribute("data-bpt") === key));
      pathRows.forEach(r => r.classList.toggle("is-selected", r.getAttribute("data-prow") === key));

      if (regionsLayer) {
        regionsLayer.style.opacity = d.showRegions ? "1" : "0.15";
      }

      const predNodes = new Set([2, 3, 4, 5, 9]);
      const activeNodes = new Set(d.nodes || []);
      const activeEdges = new Set(d.edges || []);
      const newEdges = new Set(d.newEdges || []);

      codeLines.forEach(line => {
        const n = Number(line.getAttribute("data-bnode"));
        line.classList.remove("is-pred-glow", "is-path-hit", "is-new-edge");
        if (d.type === "vg") {
          if (d.predGlow && predNodes.has(n)) line.classList.add("is-pred-glow");
          else if (d.allEdges) line.classList.add("is-path-hit");
        } else {
          if (activeNodes.has(n)) {
            line.classList.add(d.infeasible ? "is-new-edge" : "is-path-hit");
          }
        }
      });

      cfgNodes.forEach(c => {
        const n = Number(c.getAttribute("data-bcfgnode"));
        const isPred = predNodes.has(n);
        if (d.type === "vg") {
          if (d.predGlow && isPred) {
            c.setAttribute("fill", "#fde047");
            c.setAttribute("stroke", "#b45309");
            c.setAttribute("stroke-width", "3");
          } else if (d.allEdges) {
            c.setAttribute("fill", "#dcfce7");
            c.setAttribute("stroke", "#16a34a");
            c.setAttribute("stroke-width", "2.4");
          } else {
            c.setAttribute("fill", isPred ? "#fef3c7" : "#f1f5f9");
            c.setAttribute("stroke", isPred ? "#d97706" : "#475569");
            c.setAttribute("stroke-width", isPred ? "2" : "1.8");
          }
        } else {
          if (activeNodes.has(n)) {
            c.setAttribute("fill", d.infeasible ? "#ffe4e6" : "#dcfce7");
            c.setAttribute("stroke", d.infeasible ? "#e11d48" : "#16a34a");
            c.setAttribute("stroke-width", "2.8");
          } else {
            c.setAttribute("fill", "#f8fafc");
            c.setAttribute("stroke", "#cbd5e1");
            c.setAttribute("stroke-width", "1.5");
          }
        }
      });

      cfgEdges.forEach(eEl => {
        const eid = eEl.getAttribute("data-bedge");
        eEl.removeAttribute("stroke-dasharray");
        if (d.type === "vg") {
          if (d.allEdges) {
            eEl.setAttribute("stroke", "#16a34a");
            eEl.setAttribute("stroke-width", "2.6");
            eEl.setAttribute("marker-end", "url(#bpt-arr-act)");
          } else {
            eEl.setAttribute("stroke", "#64748b");
            eEl.setAttribute("stroke-width", "2");
            eEl.setAttribute("marker-end", "url(#bpt-arr-def)");
          }
        } else {
          if (newEdges.has(eid)) {
            eEl.setAttribute("stroke", d.infeasible ? "#e11d48" : "#ea580c");
            eEl.setAttribute("stroke-width", "3.4");
            if (d.infeasible) eEl.setAttribute("stroke-dasharray", "5,3");
            eEl.setAttribute("marker-end", d.infeasible ? "url(#bpt-arr-inf)" : "url(#bpt-arr-new)");
          } else if (activeEdges.has(eid)) {
            eEl.setAttribute("stroke", d.infeasible ? "#f43f5e" : "#16a34a");
            eEl.setAttribute("stroke-width", "2.8");
            eEl.setAttribute("marker-end", d.infeasible ? "url(#bpt-arr-inf)" : "url(#bpt-arr-act)");
          } else {
            eEl.setAttribute("stroke", "#cbd5e1");
            eEl.setAttribute("stroke-width", "1.6");
            eEl.setAttribute("marker-end", "url(#bpt-arr-def)");
          }
        }
      });

      const badge = stage.querySelector("#bpt-mode-badge");
      const formula = stage.querySelector("#bpt-formula-pill");
      const title = stage.querySelector("#bpt-mode-title");
      const desc = stage.querySelector("#bpt-dynamic-desc");
      const tip = stage.querySelector("#bpt-bottom-tip");
      const barEdges = stage.querySelector("#bpt-bar-edges");
      const valEdges = stage.querySelector("#bpt-val-edges");

      if (badge) {
        badge.textContent = d.badge;
        badge.className = "ep-badge-pill " + d.badgeClass;
      }
      if (formula) formula.textContent = d.formula;
      if (title) title.textContent = d.title;
      if (desc) desc.innerHTML = d.desc;
      if (tip) tip.innerHTML = d.tip;

      const edgeCnt = d.type === "vg" ? 16 : d.cumEdges;
      const pct = Math.round((edgeCnt / 16) * 100);
      if (barEdges) {
        barEdges.style.width = pct + "%";
        barEdges.style.background = d.infeasible ? "#e11d48" : (pct === 100 ? "#16a34a" : "#0284c7");
      }
      if (valEdges) valEdges.textContent = edgeCnt + "/16 (" + pct + "%)";
    }

    btns.forEach(btn => {
      btn.addEventListener("click", function(e) {
        e.stopPropagation();
        renderBptMode(this.getAttribute("data-bpt"));
      });
    });

    pathRows.forEach(row => {
      row.addEventListener("click", function(e) {
        e.stopPropagation();
        renderBptMode(this.getAttribute("data-prow"));
      });
    });

    renderBptMode("vg-r");
  }

  function initMcdcInteractiveExplorer() {
    const stage = document.getElementById("mcdc-explorer");
    if (!stage || stage.dataset.mcdcBound) return;
    stage.dataset.mcdcBound = "true";

    const btns = Array.from(stage.querySelectorAll(".mcdc-mode-btn"));
    const rows = Array.from(stage.querySelectorAll(".mcdc-row"));
    const pairCards = Array.from(stage.querySelectorAll(".mcdc-pair-card"));
    const thA = stage.querySelector("#mcdc-th-A");
    const thB = stage.querySelector("#mcdc-th-B");
    const thC = stage.querySelector("#mcdc-th-C");
    const badge = stage.querySelector("#mcdc-badge");
    const title = stage.querySelector("#mcdc-title");
    const descBox = stage.querySelector("#mcdc-desc-box");
    const tipBanner = stage.querySelector("#mcdc-tip-banner");

    const modeConfigs = {
      all: {
        activeRows: [2, 4, 5, 6],
        dimOthers: false,
        flipCol: null,
        fixedCols: [],
        badge: "MCC 2³ = 8 Rows → MC/DC n + 1 = 4 Rows",
        badgeClass: "ep-badge-blue",
        title: "Step 1: Full Truth Table & Baseline Anchor Selection",
        desc: "• <strong>Why only 4 rows?</strong> Rows <strong>#2 (F, F, T ➔ F)</strong> and <strong>#6 (T, F, T ➔ T)</strong> act as shared baseline anchors!<br/>• Rows <code>#1, #3, #7, #8</code> are omitted because <code>C = F</code> or <code>A = B = T</code> masks individual condition flips.",
        tip: "💡 Click Buttons 2–4 above (or the 3 Pair Cards) to verify each condition's Independence Pair!"
      },
      pairA: {
        activeRows: [2, 6],
        dimOthers: true,
        flipCol: "A",
        fixedCols: ["B", "C"],
        badge: "Condition A Independence Pair • Row #2 ↔ Row #6",
        badgeClass: "ep-badge-amber",
        title: "Proving Condition A: Only A Flips (F ↔ T), Decision Flips (F ↔ T)",
        desc: "• <strong>Row #2:</strong> <code>(A=F, B=F, C=T) ➔ Decision = False</code> &nbsp;|&nbsp; <strong>Row #6:</strong> <code>(A=T, B=F, C=T) ➔ Decision = True</code>.<br/>• <strong>Proof:</strong> Holding <code>B = False</code> (so <code>A || B</code> depends solely on <code>A</code>) and <code>C = True</code> fixed, flipping <strong>A (F ↔ T)</strong> independently flips the overall Decision!",
        tip: "✅ Condition A verified via (#2, #6)! Next click '3. Cond B Pair (#2 ↔ #4)'."
      },
      pairB: {
        activeRows: [2, 4],
        dimOthers: true,
        flipCol: "B",
        fixedCols: ["A", "C"],
        badge: "Condition B Independence Pair • Row #2 ↔ Row #4",
        badgeClass: "ep-badge-amber",
        title: "Proving Condition B: Only B Flips (F ↔ T), Decision Flips (F ↔ T)",
        desc: "• <strong>Row #2:</strong> <code>(A=F, B=F, C=T) ➔ Decision = False</code> &nbsp;|&nbsp; <strong>Row #4:</strong> <code>(A=F, B=T, C=T) ➔ Decision = True</code>.<br/>• <strong>Proof:</strong> Holding <code>A = False</code> (so <code>A</code> does not short-circuit <code>A || B</code>) and <code>C = True</code> fixed, flipping <strong>B (F ↔ T)</strong> independently flips the overall Decision!",
        tip: "✅ Condition B verified via (#2, #4), reusing anchor Row #2! Next click '4. Cond C Pair (#5 ↔ #6)'."
      },
      pairC: {
        activeRows: [5, 6],
        dimOthers: true,
        flipCol: "C",
        fixedCols: ["A", "B"],
        badge: "Condition C Independence Pair • Row #5 ↔ Row #6",
        badgeClass: "ep-badge-amber",
        title: "Proving Condition C: Only C Flips (F ↔ T), Decision Flips (F ↔ T)",
        desc: "• <strong>Row #5:</strong> <code>(A=T, B=F, C=F) ➔ Decision = False</code> &nbsp;|&nbsp; <strong>Row #6:</strong> <code>(A=T, B=F, C=T) ➔ Decision = True</code>.<br/>• <strong>Proof:</strong> Holding <code>A = True, B = False</code> fixed (so <code>(A || B) = True</code>), flipping <strong>C (F ↔ T)</strong> independently flips the overall Decision!",
        tip: "✅ Condition C verified via (#5, #6), reusing anchor Row #6! Now click '5. Final MC/DC Suite'!"
      },
      suite: {
        activeRows: [2, 4, 5, 6],
        dimOthers: true,
        flipCol: null,
        fixedCols: [],
        badge: "100% DO-178C Level A / ISO 26262 ASIL D MC/DC Achieved!",
        badgeClass: "ep-badge-green",
        title: "Final Minimal MC/DC Suite: {#2, #4, #5, #6} (n + 1 = 4 Tests)",
        desc: "• <strong>Union of All 3 Pairs:</strong> <code>A(#2,#6) ∪ B(#2,#4) ∪ C(#5,#6) = {#2, #4, #5, #6}</code> (just <strong>4 tests</strong> instead of 8!).<br/>• Every atomic condition is proven to independently affect the decision outcome without redundant combinations.",
        tip: "🏆 100% MC/DC verified in n + 1 = 4 tests! You can also click any individual row #1..#8 on the left."
      }
    };

    const rowInspectInfo = {
      1: {
        badge: "Row #1: (A=F, B=F, C=F) ➔ Decision = False [Omitted]",
        badgeClass: "ep-badge-purple",
        title: "Why Row #1 Is Omitted from the Minimal MC/DC Suite",
        desc: "• In Row #1, both <code>(A || B) = False</code> and <code>C = False</code>.<br/>• Flipping <code>A</code> (#1↔#5) or <code>B</code> (#1↔#3) is <strong>masked by <code>C = False</code></strong>, and flipping <code>C</code> (#1↔#2) is <strong>masked by <code>(A || B) = False</code></strong>—Decision stays <code>False</code>!"
      },
      2: {
        badge: "Row #2: (A=F, B=F, C=T) ➔ Decision = False [★ Shared Anchor 1/4]",
        badgeClass: "ep-badge-green",
        title: "Row #2: Critical False-Outcome Anchor for Conditions A & B",
        desc: "• Because <code>C = True</code> and both <code>A = F, B = F</code>, flipping <strong>either A (#2 ↔ #6)</strong> or <strong>B (#2 ↔ #4)</strong> immediately flips <code>(A || B) && C</code> from <code>False</code> to <code>True</code>!<br/>• Sharing Row #2 across two independence pairs is the key to achieving <code>n + 1 = 4</code> tests."
      },
      3: {
        badge: "Row #3: (A=F, B=T, C=F) ➔ Decision = False [Omitted Alternative]",
        badgeClass: "ep-badge-purple",
        title: "Why Row #3 Is Omitted (Redundant Alternative to Row #5)",
        desc: "• Row #3 could pair with Row #4 to test Condition <code>C</code> (<code>(F,T,F) ↔ (F,T,T)</code>).<br/>• However, using <strong>Row #5 ↔ Row #6</strong> tests Condition <code>C</code> equally well (or either `{#2,#3,#4,#6}` / `{#2,#4,#5,#6}` yields a valid 4-test MC/DC suite!)."
      },
      4: {
        badge: "Row #4: (A=F, B=T, C=T) ➔ Decision = True [★ Selected 2/4]",
        badgeClass: "ep-badge-green",
        title: "Row #4: Proves Condition B's Independent Effect (Pairs with #2)",
        desc: "• Comparing <strong>Row #2 (F, F, T ➔ F)</strong> with <strong>Row #4 (F, T, T ➔ T)</strong>: <code>A = False</code> and <code>C = True</code> stay fixed while <strong>B flips (F ➔ T)</strong> and Decision flips (F ➔ T)!"
      },
      5: {
        badge: "Row #5: (A=T, B=F, C=F) ➔ Decision = False [★ Selected 3/4]",
        badgeClass: "ep-badge-green",
        title: "Row #5: Proves Condition C's Independent Effect (Pairs with #6)",
        desc: "• Comparing <strong>Row #5 (T, F, F ➔ F)</strong> with <strong>Row #6 (T, F, T ➔ T)</strong>: <code>A = True</code> and <code>B = False</code> stay fixed while <strong>C flips (F ➔ T)</strong> and Decision flips (F ➔ T)!"
      },
      6: {
        badge: "Row #6: (A=T, B=F, C=T) ➔ Decision = True [★ Shared Anchor 4/4]",
        badgeClass: "ep-badge-green",
        title: "Row #6: Critical True-Outcome Anchor for Conditions A & C",
        desc: "• Row #6 pairs with <strong>Row #2</strong> to prove Condition <code>A</code> (<code>F ↔ T</code>), and pairs with <strong>Row #5</strong> to prove Condition <code>C</code> (<code>F ↔ T</code>)!"
      },
      7: {
        badge: "Row #7: (A=T, B=T, C=F) ➔ Decision = False [Omitted — Masking]",
        badgeClass: "ep-badge-purple",
        title: "Why Row #7 Is Omitted: Double-True Masking in (A || B)",
        desc: "• Because both <code>A = True</code> and <code>B = True</code>, flipping either <code>A</code> or <code>B</code> alone cannot change <code>(A || B)</code>, and <code>C = False</code> masks the whole expression."
      },
      8: {
        badge: "Row #8: (A=T, B=T, C=T) ➔ Decision = True [Omitted — Masking]",
        badgeClass: "ep-badge-purple",
        title: "Why Row #8 Is Omitted: A=T and B=T Mask Each Other in OR",
        desc: "• In <code>(A || B)</code>, when both <code>A = True</code> and <code>B = True</code>, flipping <code>A</code> to False (#8↔#4) or <code>B</code> to False (#8↔#6) leaves <code>(A || B) = True</code>! Thus Row #8 cannot prove independence for A or B."
      }
    };

    function clearCellHighlights() {
      [thA, thB, thC].forEach(th => { if (th) th.classList.remove("is-col-focus"); });
      rows.forEach(r => {
        r.classList.remove("is-dimmed", "is-pair-active", "is-suite-active", "is-row-inspected");
        Array.from(r.querySelectorAll("td")).forEach(td => {
          td.classList.remove("is-cell-flip", "is-cell-fixed", "is-out-flip-f", "is-out-flip-t");
        });
      });
    }

    function applyMcdcMode(key) {
      const cfg = modeConfigs[key];
      if (!cfg) return;

      btns.forEach(b => b.classList.toggle("is-active", b.getAttribute("data-mcdc") === key));
      pairCards.forEach(c => {
        const cKey = c.getAttribute("data-mpair");
        c.classList.toggle("is-card-active", cKey === key);
        c.classList.toggle("is-card-verified", key === "all" || key === "suite" || cKey === key);
      });

      clearCellHighlights();

      if (cfg.flipCol === "A" && thA) thA.classList.add("is-col-focus");
      if (cfg.flipCol === "B" && thB) thB.classList.add("is-col-focus");
      if (cfg.flipCol === "C" && thC) thC.classList.add("is-col-focus");

      const activeSet = new Set(cfg.activeRows);
      rows.forEach(r => {
        const rNum = Number(r.getAttribute("data-mrow"));
        const isAct = activeSet.has(rNum);
        if (cfg.dimOthers && !isAct) {
          r.classList.add("is-dimmed");
        } else if (isAct && cfg.flipCol) {
          r.classList.add("is-pair-active");
          const flipTd = r.querySelector('[data-mcol="' + cfg.flipCol + '"]');
          if (flipTd) flipTd.classList.add("is-cell-flip");
          cfg.fixedCols.forEach(fc => {
            const fixTd = r.querySelector('[data-mcol="' + fc + '"]');
            if (fixTd) fixTd.classList.add("is-cell-fixed");
          });
          const outTd = r.querySelector('[data-mcol="D"]');
          if (outTd) {
            outTd.classList.add(outTd.textContent.trim() === "T" ? "is-out-flip-t" : "is-out-flip-f");
          }
        } else if (isAct && key === "suite") {
          r.classList.add("is-suite-active");
          const outTd = r.querySelector('[data-mcol="D"]');
          if (outTd) {
            outTd.classList.add(outTd.textContent.trim() === "T" ? "is-out-flip-t" : "is-out-flip-f");
          }
        }
      });

      if (badge) {
        badge.textContent = cfg.badge;
        badge.className = "ep-badge-pill " + cfg.badgeClass;
      }
      if (title) title.textContent = cfg.title;
      if (descBox) descBox.innerHTML = cfg.desc;
      if (tipBanner) tipBanner.innerHTML = cfg.tip;
    }

    btns.forEach(btn => {
      btn.addEventListener("click", function(e) {
        e.stopPropagation();
        applyMcdcMode(this.getAttribute("data-mcdc"));
      });
    });

    pairCards.forEach(card => {
      card.addEventListener("click", function(e) {
        e.stopPropagation();
        applyMcdcMode(this.getAttribute("data-mpair"));
      });
    });

    rows.forEach(row => {
      row.addEventListener("click", function(e) {
        e.stopPropagation();
        const rNum = Number(this.getAttribute("data-mrow"));
        const info = rowInspectInfo[rNum];
        if (!info) return;
        clearCellHighlights();
        this.classList.add("is-row-inspected");
        if (badge) {
          badge.textContent = info.badge;
          badge.className = "ep-badge-pill " + info.badgeClass;
        }
        if (title) title.textContent = info.title;
        if (descBox) descBox.innerHTML = info.desc;
        if (tipBanner) tipBanner.innerHTML = "💡 Inspecting Row #" + rNum + ". Click Buttons 1–5 above to return to Independence Pair views!";
      });
    });

    applyMcdcMode("all");
  }

  function initMutConceptLab() {
    const stage = document.getElementById("mut-concept-lab");
    if (!stage || stage.dataset.mcBound) return;
    stage.dataset.mcBound = "true";

    const modeBtns = Array.from(stage.querySelectorAll("[data-mc]"));
    const testBtns = Array.from(stage.querySelectorAll("[data-mctest]"));
    const tiles = Array.from(stage.querySelectorAll("[data-mcard]"));

    const testKills = {
      t1: ["P3", "P6"],
      t2: ["P2", "P8"],
      t3: ["P1", "P5"],
      t4: ["P4", "P7"],
      t5: []
    };

    const presets = {
      weak: ["t1"],
      mid: ["t1", "t2", "t3"],
      strong: ["t1", "t2", "t3", "t4"],
      reset: []
    };

    function updateView() {
      const activeTests = testBtns
        .filter(b => b.classList.contains("is-active"))
        .map(b => b.getAttribute("data-mctest"));

      testBtns.forEach(b => {
        const pill = b.querySelector(".mc-test-pill");
        if (pill) pill.textContent = b.classList.contains("is-active") ? "Added" : "Not Added";
      });

      const killedBy = {};
      activeTests.forEach(tid => {
        (testKills[tid] || []).forEach(mid => {
          if (!killedBy[mid]) killedBy[mid] = tid;
        });
      });

      let killedCount = 0;
      tiles.forEach(tile => {
        const mid = tile.getAttribute("data-mcard");
        const killer = killedBy[mid];
        const st = stage.querySelector("#mc-st-" + mid);
        if (killer) {
          killedCount++;
          tile.classList.add("is-killed");
          if (st) st.textContent = "Killed (" + killer + ")";
        } else {
          tile.classList.remove("is-killed");
          if (st) st.textContent = "Alive";
        }
      });

      const aliveCount = 8 - killedCount;
      const pct = Math.round((killedCount / 8) * 100);
      const bar = stage.querySelector("#mc-bar-ms");
      const val = stage.querySelector("#mc-val-ms");
      const summary = stage.querySelector("#mc-alive-summary");
      const badge = stage.querySelector("#mc-strength-badge");
      const diag = stage.querySelector("#mc-diag-box");

      if (bar) {
        bar.style.width = pct + "%";
        bar.style.background = pct === 100 ? "#16a34a" : (pct >= 50 ? "#0284c7" : "#f59e0b");
      }
      if (val) val.textContent = killedCount + "/8 (" + pct + "%)";
      if (summary) {
        summary.textContent = aliveCount === 0 ? "All 8 Mutants Killed!" : (aliveCount + " Mutants Alive");
        summary.style.color = aliveCount === 0 ? "#15803d" : "#be123c";
      }

      if (badge) {
        if (pct === 100) {
          badge.textContent = "Suite Strength: Strong T (100%)";
          badge.className = "ep-badge-pill ep-badge-green";
        } else if (pct >= 50) {
          badge.textContent = "Suite Strength: Moderate (Improving)";
          badge.className = "ep-badge-pill ep-badge-blue";
        } else {
          badge.textContent = "Suite Strength: Weak T";
          badge.className = "ep-badge-pill ep-badge-amber";
        }
      }

      if (diag) {
        const hasT5 = activeTests.includes("t5");
        diag.classList.toggle("is-solved", pct === 100);
        if (pct === 100) {
          diag.innerHTML = "<strong>Test Suite T Is Strong!</strong> All 8 mutants are killed (MS = 100%)—if any of these 8 single-point defects ever appear, your JUnit tests will immediately fail red and catch them!";
        } else if (killedCount === 0) {
          diag.innerHTML = hasT5
            ? "<strong>Useless Test Alert:</strong> Adding assertion-free <code>t₅</code> leaves all 8 mutants alive! Add effective tests <code>t₁..t₄</code> instead."
            : "<strong>No Active Tests:</strong> All 8 mutants are alive! Click <code>t₁..t₄</code> on the right to see how test suite T hunts down mutants.";
        } else {
          diag.innerHTML = (hasT5 ? "Note: <code>t₅</code> killed 0 new mutants! " : "<strong>Conceptual Insight:</strong> ") +
            "Test suite <code>T</code> still leaves <strong>" + aliveCount + " mutants alive</strong>; click additional effective test cases on the right to close the gaps!";
        }
      }
    }

    function applyPreset(key) {
      const list = presets[key] || [];
      modeBtns.forEach(b => b.classList.toggle("is-active", b.getAttribute("data-mc") === key));
      testBtns.forEach(b => b.classList.toggle("is-active", list.includes(b.getAttribute("data-mctest"))));
      updateView();
    }

    modeBtns.forEach(btn => {
      btn.addEventListener("click", function(e) {
        e.stopPropagation();
        applyPreset(this.getAttribute("data-mc"));
      });
    });

    testBtns.forEach(btn => {
      btn.addEventListener("click", function(e) {
        e.stopPropagation();
        this.classList.toggle("is-active");
        modeBtns.forEach(b => b.classList.remove("is-active"));
        updateView();
      });
    });

    applyPreset("weak");
  }

  function initBptCovQa() {
    const stage = document.getElementById("bpt-cov-qa");
    if (!stage || stage.dataset.qaBound) return;
    stage.dataset.qaBound = "true";

    const opts = Array.from(stage.querySelectorAll(".bpt-qa-opt"));
    const ansBox = stage.querySelector("#bpt-qa-answer-box");

    if (ansBox && !navigator.webdriver) {
      ansBox.classList.add("is-hidden");
    }

    opts.forEach(btn => {
      btn.addEventListener("click", function(e) {
        e.stopPropagation();
        opts.forEach(b => {
          b.classList.remove("is-correct", "is-wrong");
          if (b.getAttribute("data-bqa") === "correct") {
            b.classList.add("is-correct");
          } else if (b === btn) {
            b.classList.add("is-wrong");
          }
        });
        if (ansBox) ansBox.classList.remove("is-hidden");
      });
    });
  }

  function initMetricsExplorer() {
    const stage = document.getElementById("metrics-explorer");
    if (!stage || stage.dataset.metBound) return;
    stage.dataset.metBound = "true";

    const btns = Array.from(stage.querySelectorAll("[data-met]"));
    const codeBox = stage.querySelector("#met-code-box");
    const codeTitle = stage.querySelector("#met-code-title");
    const codeBadge = stage.querySelector("#met-code-badge");

    const scenarios = {
      primes: {
        title: "Snippet 1: 3-Level Nested Loop sumPrimes(max)",
        badge: "Nesting Penalty • CogC Spikes",
        badgeClass: "ep-badge-amber",
        vg: 4, cogc: 6, nest: "3 Levels", loc: "11 Lines",
        vgSub: "Needs 4 basis paths", cogSub: "Nesting sum 1+2+3=6",
        diag: "<strong>Key Contrast:</strong> <code>v(G) = 4</code> looks low, yet 3-level nesting drives <code>CogC = 6</code>! Click '2. Flat Switch' to compare the exact same <code>v(G) = 4</code>!",
        solved: false,
        lines: [
          { txt: "int sumPrimes(int max) {", cls: "", tag: "" },
          { txt: "    int total = 0;", cls: "", tag: "" },
          { txt: "    for (int i = 1; i <= max; i++) {", cls: "is-vg", tag: "v+1 | Cog+1 (nest=0)", tCls: "is-blue" },
          { txt: "        for (int j = 2; j < i; j++) {", cls: "is-nest", tag: "v+1 | Cog+2 (nest=1)", tCls: "is-amber" },
          { txt: "            if (i % j == 0) {", cls: "is-danger", tag: "v+1 | Cog+3 (nest=2)", tCls: "is-red" },
          { txt: "                continue;", cls: "", tag: "" },
          { txt: "            }", cls: "", tag: "" },
          { txt: "        }", cls: "", tag: "" },
          { txt: "        total += i;", cls: "", tag: "" },
          { txt: "    }", cls: "", tag: "" },
          { txt: "    return total;", cls: "", tag: "" },
          { txt: "}", cls: "", tag: "" }
        ]
      },
      switch: {
        title: "Snippet 2: Flat Multi-Branch getSymbol(num)",
        badge: "Flat Structure • CogC = 1!",
        badgeClass: "ep-badge-green",
        vg: 4, cogc: 1, nest: "1 Level", loc: "8 Lines",
        vgSub: "Also needs 4 paths", cogSub: "Entire switch is +1",
        diag: "<strong>[✓] Same v(G) but 6× Lower Reading Load:</strong> <code>v(G)</code> is still 4, but a flat <code>switch</code> has zero nested jumps and is effortless to read (<code>CogC = 1</code>)!",
        solved: true,
        lines: [
          { txt: "String getSymbol(int num) {", cls: "", tag: "" },
          { txt: "    switch (num) {", cls: "is-guard", tag: "Cog+1 (whole switch)", tCls: "is-green" },
          { txt: "        case 1: return \"One\";", cls: "is-vg", tag: "v+1", tCls: "is-blue" },
          { txt: "        case 2: return \"Two\";", cls: "is-vg", tag: "v+1", tCls: "is-blue" },
          { txt: "        case 3: return \"Three\";", cls: "is-vg", tag: "v+1", tCls: "is-blue" },
          { txt: "        default: return \"Many\";", cls: "", tag: "Default exit", tCls: "" },
          { txt: "    }", cls: "", tag: "" },
          { txt: "}", cls: "", tag: "" }
        ]
      },
      arrow: {
        title: "Snippet 3: Deeply Nested calcFee(Order) (Before Refactor)",
        badge: "Arrow Anti-Pattern • CogC = 14",
        badgeClass: "ep-badge-amber",
        vg: 6, cogc: 14, nest: "4 Levels", loc: "15 Lines",
        vgSub: "5 predicates + 1 = 6", cogSub: "Near threshold 15!",
        diag: "<strong>[!] Arrow Anti-Pattern Alert:</strong> 4-level nested <code>if-else</code> pushes <code>CogC</code> to <strong>14</strong> (right at the red line 15)! Click '4. Guard Clauses' to see the refactored version!",
        solved: false,
        lines: [
          { txt: "int calcFee(Order o) {", cls: "", tag: "" },
          { txt: "  if (o != null) {", cls: "is-vg", tag: "v+1 | Cog+1 (nest=0)", tCls: "is-blue" },
          { txt: "    if (o.isPaid()) {", cls: "is-nest", tag: "v+1 | Cog+2 (nest=1)", tCls: "is-amber" },
          { txt: "      if (o.isVip()) {", cls: "is-danger", tag: "v+1 | Cog+3 (nest=2)", tCls: "is-red" },
          { txt: "        if (o.total() > 1000) return 0;", cls: "is-danger", tag: "v+1 | Cog+4 (nest=3)", tCls: "is-red" },
          { txt: "        else return 30;", cls: "is-nest", tag: "Cog+1 (else)", tCls: "is-amber" },
          { txt: "      } else {", cls: "is-nest", tag: "Cog+1 (else)", tCls: "is-amber" },
          { txt: "        if (o.isCoupon()) return 50;", cls: "is-danger", tag: "v+1 | Cog+2 (nest=1)", tCls: "is-red" },
          { txt: "        return 80;", cls: "", tag: "" },
          { txt: "      }", cls: "", tag: "" },
          { txt: "    }", cls: "", tag: "" },
          { txt: "  }", cls: "", tag: "" },
          { txt: "  return -1;", cls: "", tag: "" },
          { txt: "}", cls: "", tag: "" }
        ]
      },
      guard: {
        title: "Snippet 4: Guard-Clause Refactored calcFee(Order) (After)",
        badge: "Guard Clauses • CogC Drops 64%",
        badgeClass: "ep-badge-green",
        vg: 6, cogc: 5, nest: "1 Level", loc: "9 Lines",
        vgSub: "Basis paths stay 6", cogSub: "Slashed from 14 to 5!",
        diag: "<strong>[★] Refactoring Takeaway:</strong> Using <strong>Guard Clauses</strong> for early returns keeps business logic and <code>v(G) = 6</code> identical, while flattening nesting from 4 levels to 1 and cutting <code>CogC</code> from <strong>14 down to 5</strong>!",
        solved: true,
        lines: [
          { txt: "int calcFee(Order o) {", cls: "", tag: "" },
          { txt: "  if (o == null) return -1;", cls: "is-guard", tag: "v+1 | Cog+1 (nest=0)", tCls: "is-green" },
          { txt: "  if (!o.isPaid()) return -1;", cls: "is-guard", tag: "v+1 | Cog+1 (nest=0)", tCls: "is-green" },
          { txt: "  if (o.isVip()) {", cls: "is-vg", tag: "v+1 | Cog+1 (nest=0)", tCls: "is-blue" },
          { txt: "    return (o.total() > 1000) ? 0 : 30;", cls: "is-nest", tag: "v+1 | Cog+1", tCls: "is-amber" },
          { txt: "  }", cls: "", tag: "" },
          { txt: "  if (o.isCoupon()) return 50;", cls: "is-guard", tag: "v+1 | Cog+1 (nest=0)", tCls: "is-green" },
          { txt: "  return 80;", cls: "", tag: "Flat main exit", tCls: "" },
          { txt: "}", cls: "", tag: "" }
        ]
      }
    };

    function renderScenario(key) {
      const s = scenarios[key];
      if (!s) return;
      btns.forEach(b => b.classList.toggle("is-active", b.getAttribute("data-met") === key));
      if (codeTitle) codeTitle.textContent = s.title;
      if (codeBadge) {
        codeBadge.textContent = s.badge;
        codeBadge.className = "ep-badge-pill " + s.badgeClass;
      }
      if (codeBox) {
        codeBox.innerHTML = s.lines.map(l => {
          const badgeHtml = l.tag ? ('<span class="met-tag ' + (l.tCls || "") + '">' + l.tag + '</span>') : "";
          return '<div class="met-code-line ' + l.cls + '"><span>' + l.txt.replace(/</g, "&lt;").replace(/>/g, "&gt;") + '</span>' + badgeHtml + '</div>';
        }).join("");
      }

      const setTxt = (id, v) => { const el = stage.querySelector("#" + id); if (el) el.textContent = v; };
      setTxt("met-val-vg", String(s.vg));
      setTxt("met-sub-vg", s.vgSub);
      setTxt("met-val-cogc", String(s.cogc));
      setTxt("met-sub-cogc", s.cogSub);
      setTxt("met-val-nest", s.nest);
      setTxt("met-val-loc", s.loc);

      const barVg = stage.querySelector("#met-bar-vg");
      const pctVg = stage.querySelector("#met-pct-vg");
      if (barVg) {
        barVg.style.width = Math.min(100, Math.round((s.vg / 10) * 100)) + "%";
        barVg.style.background = s.vg > 10 ? "#e11d48" : "#0284c7";
      }
      if (pctVg) pctVg.textContent = s.vg + " / 10";

      const barCog = stage.querySelector("#met-bar-cogc");
      const pctCog = stage.querySelector("#met-pct-cogc");
      if (barCog) {
        barCog.style.width = Math.min(100, Math.round((s.cogc / 15) * 100)) + "%";
        barCog.style.background = s.cogc >= 12 ? "#e11d48" : (s.cogc >= 6 ? "#f59e0b" : "#16a34a");
      }
      if (pctCog) pctCog.textContent = s.cogc + " / 15";

      const diag = stage.querySelector("#met-diag-box");
      if (diag) {
        diag.innerHTML = s.diag;
        diag.classList.toggle("is-solved", !!s.solved);
      }
    }

    btns.forEach(btn => {
      btn.addEventListener("click", function(e) {
        e.stopPropagation();
        renderScenario(this.getAttribute("data-met"));
      });
    });

    renderScenario("primes");
  }

  function initEqReveal() {
    const btn = document.getElementById("eq-reveal-trigger");
    const box = document.getElementById("eq-reveal-content");
    if (!btn || !box || btn.dataset.eqBound) return;
    btn.dataset.eqBound = "true";
    if (!navigator.webdriver) {
      box.classList.add("is-hidden");
    }
    btn.addEventListener("click", function(e) {
      e.stopPropagation();
      const hidden = box.classList.toggle("is-hidden");
      btn.textContent = hidden ? "Click to Reveal: Why Can Neither Be Killed?" : "Hide Equivalent Mutant Definition";
    });
  }

  function initMutConceptLab() {
    const stage = document.getElementById("mut-concept-lab");
    if (!stage || stage.dataset.mcBound) return;
    stage.dataset.mcBound = "true";

    const modeBtns = Array.from(stage.querySelectorAll("[data-mc]"));
    const testBtns = Array.from(stage.querySelectorAll("[data-mctest]"));
    const tiles = Array.from(stage.querySelectorAll("[data-mcard]"));

    const testKills = {
      t1: ["P3", "P6"],
      t2: ["P2", "P8"],
      t3: ["P1", "P5"],
      t4: ["P4", "P7"],
      t5: []
    };

    const presets = {
      weak: ["t1"],
      mid: ["t1", "t2", "t3"],
      strong: ["t1", "t2", "t3", "t4"],
      reset: []
    };

    function updateView() {
      const activeTests = testBtns
        .filter(b => b.classList.contains("is-active"))
        .map(b => b.getAttribute("data-mctest"));

      testBtns.forEach(b => {
        const pill = b.querySelector(".mc-test-pill");
        if (pill) pill.textContent = b.classList.contains("is-active") ? "Added" : "Not Added";
      });

      const killedBy = {};
      activeTests.forEach(tid => {
        (testKills[tid] || []).forEach(mid => {
          if (!killedBy[mid]) killedBy[mid] = tid;
        });
      });

      let killedCount = 0;
      tiles.forEach(tile => {
        const mid = tile.getAttribute("data-mcard");
        const killer = killedBy[mid];
        const st = stage.querySelector("#mc-st-" + mid);
        if (killer) {
          killedCount++;
          tile.classList.add("is-killed");
          if (st) st.textContent = "Killed (" + killer + ")";
        } else {
          tile.classList.remove("is-killed");
          if (st) st.textContent = "Alive";
        }
      });

      const aliveCount = 8 - killedCount;
      const pct = Math.round((killedCount / 8) * 100);
      const bar = stage.querySelector("#mc-bar-ms");
      const val = stage.querySelector("#mc-val-ms");
      const summary = stage.querySelector("#mc-alive-summary");
      const badge = stage.querySelector("#mc-strength-badge");
      const diag = stage.querySelector("#mc-diag-box");

      if (bar) {
        bar.style.width = pct + "%";
        bar.style.background = pct === 100 ? "#16a34a" : (pct >= 50 ? "#0284c7" : "#f59e0b");
      }
      if (val) val.textContent = killedCount + "/8 (" + pct + "%)";
      if (summary) {
        summary.textContent = aliveCount === 0 ? "All 8 Mutants Killed!" : (aliveCount + " Mutants Alive");
        summary.style.color = aliveCount === 0 ? "#15803d" : "#be123c";
      }

      if (badge) {
        if (pct === 100) {
          badge.textContent = "Suite Strength: Strong T (100%)";
          badge.className = "ep-badge-pill ep-badge-green";
        } else if (pct >= 50) {
          badge.textContent = "Suite Strength: Moderate (Improving)";
          badge.className = "ep-badge-pill ep-badge-blue";
        } else {
          badge.textContent = "Suite Strength: Weak T";
          badge.className = "ep-badge-pill ep-badge-amber";
        }
      }

      if (diag) {
        const hasT5 = activeTests.includes("t5");
        diag.classList.toggle("is-solved", pct === 100);
        if (pct === 100) {
          diag.innerHTML = "<strong>Test Suite T Is Strong!</strong> All 8 mutants are killed (MS = 100%)—if any of these 8 single-point defects ever appear, your JUnit tests will immediately fail red and catch them!";
        } else if (killedCount === 0) {
          diag.innerHTML = hasT5
            ? "<strong>Useless Test Alert:</strong> Adding assertion-free <code>t₅</code> leaves all 8 mutants alive! Add effective tests <code>t₁..t₄</code> instead."
            : "<strong>No Active Tests:</strong> All 8 mutants are alive! Click <code>t₁..t₄</code> on the right to see how test suite T hunts down mutants.";
        } else {
          diag.innerHTML = (hasT5 ? "Note: <code>t₅</code> killed 0 new mutants! " : "<strong>Conceptual Insight:</strong> ") +
            "Test suite <code>T</code> still leaves <strong>" + aliveCount + " mutants alive</strong>; click additional effective test cases on the right to close the gaps!";
        }
      }
    }

    function applyPreset(key) {
      const list = presets[key] || [];
      modeBtns.forEach(b => b.classList.toggle("is-active", b.getAttribute("data-mc") === key));
      testBtns.forEach(b => b.classList.toggle("is-active", list.includes(b.getAttribute("data-mctest"))));
      updateView();
    }

    modeBtns.forEach(btn => {
      btn.addEventListener("click", function(e) {
        e.stopPropagation();
        applyPreset(this.getAttribute("data-mc"));
      });
    });

    testBtns.forEach(btn => {
      btn.addEventListener("click", function(e) {
        e.stopPropagation();
        this.classList.toggle("is-active");
        modeBtns.forEach(b => b.classList.remove("is-active"));
        updateView();
      });
    });

    applyPreset("weak");
    initMutConceptLab();
    initBptCovQa();
    initMetricsExplorer();
    initEqReveal();
  }

  function initBptCovQa() {
    const stage = document.getElementById("bpt-cov-qa");
    if (!stage || stage.dataset.qaBound) return;
    stage.dataset.qaBound = "true";

    const opts = Array.from(stage.querySelectorAll(".bpt-qa-opt"));
    const ansBox = stage.querySelector("#bpt-qa-answer-box");

    if (ansBox && !navigator.webdriver) {
      ansBox.classList.add("is-hidden");
    }

    opts.forEach(btn => {
      btn.addEventListener("click", function(e) {
        e.stopPropagation();
        opts.forEach(b => {
          b.classList.remove("is-correct", "is-wrong");
          if (b.getAttribute("data-bqa") === "correct") {
            b.classList.add("is-correct");
          } else if (b === btn) {
            b.classList.add("is-wrong");
          }
        });
        if (ansBox) ansBox.classList.remove("is-hidden");
      });
    });
  }

  function initMetricsExplorer() {
    const stage = document.getElementById("metrics-explorer");
    if (!stage || stage.dataset.metBound) return;
    stage.dataset.metBound = "true";

    const btns = Array.from(stage.querySelectorAll("[data-met]"));
    const codeBox = stage.querySelector("#met-code-box");
    const codeTitle = stage.querySelector("#met-code-title");
    const codeBadge = stage.querySelector("#met-code-badge");

    const scenarios = {
      primes: {
        title: "Snippet 1: 3-Level Nested Loop sumPrimes(max)",
        badge: "Nesting Penalty • CogC Spikes",
        badgeClass: "ep-badge-amber",
        vg: 4, cogc: 6, nest: "3 Levels", loc: "11 Lines",
        vgSub: "Needs 4 basis paths", cogSub: "Nesting sum 1+2+3=6",
        diag: "<strong>Key Contrast:</strong> <code>v(G) = 4</code> looks low, yet 3-level nesting drives <code>CogC = 6</code>! Click '2. Flat Switch' to compare the exact same <code>v(G) = 4</code>!",
        solved: false,
        lines: [
          { txt: "int sumPrimes(int max) {", cls: "", tag: "" },
... [truncated for diff preview]