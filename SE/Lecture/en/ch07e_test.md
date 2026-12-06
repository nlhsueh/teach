# Chapter 7: Software Testing I — Foundations, Static, Black-Box & White-Box Testing

**Lecture Outline & Key Concepts**
> * **7.1 Software Testing Foundations, Principles & Oracles**: The ISTQB 7 Core Testing Principles (Dijkstra's axiom, impossibility of exhaustive testing, Shift-Left `1:10:100` economics, `80/20` Pareto defect clustering, Pesticide Paradox & AI fluency bias, context dependence, absence-of-errors fallacy), the **Error → Fault → Failure** causal chain, multi-dimensional testing taxonomies (**V&V**, Defect vs. Validation, Static vs. Dynamic, Black-Box vs. White-Box), the Three Testing Levels & Practical Test Pyramid, Design for Testability, the Software Behavior Venn Diagram (`S, P, T`), Test Case anatomy, the **3W2H Landscape**, and overcoming the **Test Oracle Problem** (Metamorphic Testing, Differential Testing, and LLM-as-a-Judge).
> * **7.2 Static Software Inspection & Code Review**: The Testing Iceberg metaphor, the **IEEE 1028** review spectrum (Formal Inspection vs. Walkthrough), **Fagan Inspection** (6 structured steps, 5 specialized roles, `200–400 LOC/hr` pacing, non-punitive golden rule), full-lifecycle review targets (SRS, UML design models, source code, Code Smells, OWASP Top 10), and automated **SAST / CI/CD two-stage quality gates**.
> * **7.3 Black-Box Testing — Boundary Value Analysis (BVA) & Equivalence Partitioning (EP)**: Opaque-box specification verification, BVA formulas under Single-Fault vs. Multiple-Fault assumptions (`4n + 1`, `6n + 1`, `5`<sup>`n`</sup>, `7`<sup>`n`</sup>), the Triangle Diversity Deficit, 3-Point (`Out-On-In`) sampling & floating-point business resolution, JUnit 5 `@ParameterizedTest` & `assertAll`, EP mathematical axioms & 2 × 2 coverage matrix (Weak/Strong × Normal/Robust), **Single Invalid Rule & Fault Masking**, classic walkthroughs (**Binary Search** with even/odd parity and **`NextDate(Y, M, D)`** coupled supplements), and the **3-Step Unified EP + BVA SOP** (`34 → 14` points in Swimming Pool pricing).
> * **7.4 Combinatorial (Pairwise), State Transition & Property-Based Testing**: NIST 2-way interaction theory (67%–93% fault coverage), NP-Hard Minimum Set Cover & greedy heuristics (**AETG** and **IPO**), industrial tools (`AllPairs4J`, Microsoft `PICT`, NIST `ACTS`), `LoanCalculator` (`36 → 9`) and JUnit 5 Oracle strategies (`@TestFactory` vs. 2-Stage `@CsvSource`), **State Transition Testing** (State/Node vs. `0-Switch` Edge vs. `1-Switch` coverage, Airline Reservation 5-path walkthrough, JUnit 5 `@Nested`), and **Property-Based Testing (`jqwik`) & Metamorphic Testing** (Universal Invariants, Round-Trip Invertibility, Automatic Shrinking, Domain Monotonicity/Symmetry/Noise MRs, and AI evaluation).
> * **7.5 White-Box Structural Coverage, Basis Path & Mutation Testing**: The 4-Quadrant Spec-vs-Code Blind Spot Matrix, the **Coverage Subsumption Hierarchy** (`SC`, `BC`, `CC`, `B/CC`, `MC/DC`, `MCC`, `All-Paths`), the `CC` vs. `BC` paradox, Short-Circuit evaluation & JaCoCo's `75%` yellow diamond, `Triangle.java` infeasible transitivity dead branch, avionics **DO-178C Level A MC/DC (`n + 1` linear pairs vs. `2`<sup>`n`</sup> MCC)**, loop path explosion (`4`<sup>`20`</sup>), Goodhart's Law & 3 myths of 100% coverage, **McCabe's Basis Path Testing** (`V(G) = R = E - N + 2 = P + 1`, compound condition decomposition, `computeAverage` & `nextDate` walkthroughs), **Cognitive Complexity (`CogC`)** & Guard Clause refactoring, and **Mutation Testing** (Competent Programmer & Coupling Effect hypotheses, 4-stage **RIPR** fault model, `MS = K / (M - E)`, Equivalent Mutants, `p(a)` & `func(X, Y)` hunting matrices, `BinarySearch` loop mutants, and **PITest**).
> * **7.6 Conceptual Synthesis, Self-Assessment & References**: End-to-end testing synthesis matrix, 8 fill-in-the-blank review quizzes, classic literature, and **Appendix: Complete Solutions to All CCQs (1–5) & Case Study Discussions**.

---

## 7.1 Software Testing Foundations, Principles & Oracles

Writing production source code is only half of software engineering. Delivering a dependable, maintainable, and regulation-compliant system requires systematic, repeatable, and scientific verification. Before writing a single JUnit assertion, engineers must master the epistemology of software testing—what testing can and cannot prove, how defects propagate from human mistakes to production outages, and how to judge correctness when no single ground-truth answer exists.

### 7.1.1 ISTQB 7 Core Software Testing Principles

Codified by the International Software Testing Qualifications Board (**ISTQB CTFL v4.0**) and rooted in Glenford Myers's *The Art of Software Testing*, seven foundational principles prevent blind, wasteful verification:

1. **Principle 1 — Testing Shows the Presence of Defects, Never Their Absence (Dijkstra, 1970):**
   * Edsger W. Dijkstra's foundational axiom states: *"Program testing can be used to show the presence of bugs, but never to show their absence."*
   * Passing 1,000 unit tests only proves that the software behaved correctly on those 1,000 specific input states and environment configurations. Therefore, the engineering objective of testing is **falsification**: designing adversarial test cases to expose hidden assumptions, reduce residual risk, and quantify release confidence.
   * **AI-Era Warning (Fluency Bias):** LLM-generated code appears syntactically polished and idiomatic, creating a dangerous illusion of correctness while silently hiding concurrency race conditions, memory leaks, or subtle off-by-one boundary defects.

2. **Principle 2 — Exhaustive Testing Is Impossible:**
   * A program with 100 boolean flags has 2<sup>100</sup> ≈ 1.27 × 10<sup>30</sup> states; even a 10-field checkout form with 10 choices each yields 10<sup>10</sup> combinations. Exhaustive execution is physically impossible.
   * Worse, **blind random testing fails** because bugs lurk in narrow corners. Consider:
   ```java
   int scale(int j) {
       j = j - 1; // Bug! Spec required: j = j + 1
       j = j / 3000;
       return j;
   }
   ```
   * Across all 65,536 16-bit integers, integer truncation (`/ 3000`) masks the `j - 1` vs. `j + 1` defect everywhere except at **18 corner values** adjacent to multiples of `3000`. Blind random sampling has a hit probability of only `18 / 65536 ≈ 0.027%`. Engineers must replace brute force with risk-based sampling: **Equivalence Partitioning (EP)**, **Boundary Value Analysis (BVA)**, and **Pairwise Testing**.

3. **Principle 3 — Early Testing Saves Time and Money (Shift-Left & `1 : 10 : 100` Cost Rule):**
   * Static and dynamic verification must begin at the earliest stages of the SDLC (Requirements and Architecture).
   * According to Barry Boehm's defect cost escalation curve, fixing a logical contradiction during an SRS review costs **1×** (editing one sentence), fixing it during unit testing costs **10×** (local code rewrite and CI re-run), and fixing it after production release costs **100× to 1,000×** (hotfixes, database migrations, SLA penalties, and customer churn).

4. **Principle 4 — Defects Cluster Together (80/20 Pareto Rule):**
   * Empirical studies across IBM, NASA, and Microsoft consistently confirm that roughly **80% of production defects cluster within 20% of source modules**—typically modules with high cyclomatic/cognitive complexity, frequent Git churn, shared mutable state, or fragile third-party integrations.
   * Never spread testing effort uniformly over trivial getter/setter classes; concentrate Fagan inspections, MC/DC, and PITest mutation testing on high-risk defect hotspots.

5. **Principle 5 — Beware of the Pesticide Paradox (Boris Beizer, 1990):**
   * Spraying the exact same pesticide crop after crop breeds resistant pests; running the exact same static test suite build after build eventually stops finding new bugs. Old tests remain vital as a **regression safety net**, but teams must continuously evolve suites with new boundary cases, **Mutation Testing**, and **Property-Based Testing (`jqwik`)**.
   * **AI-Era Warning (Self-Confirming Bias):** Prompting the same LLM context to generate both production code and unit tests encodes the same hallucinated blind spots into both the implementation and the assertions. Always derive test oracles independently from specifications.

6. **Principle 6 — Testing Is Context Dependent:**
   * Safety-critical avionics (DO-178C Level A) and medical devices mandate formal verification, 100% MC/DC, and Hardware-in-the-Loop (HIL) testing; an agile e-commerce web platform prioritizes fast CI/CD unit tests, API contract testing, concurrency load testing, and usability experiments.

7. **Principle 7 — Absence-of-Errors Is a Fallacy:**
   * *"Zero bugs" ≠ "Successful system."* A technically crash-free application that passes 100% of unit tests is still a complete failure if it solves the wrong user problem, violates legal regulations, or fails usability expectations.

![ISTQB 7 Core Software Testing Principles](../../img/ch07/istqb_seven_principles.png)

*Figure 7.1.1: Visual panorama of the ISTQB 7 Core Software Testing Principles.*

![The Economic Case for Shift-Left: Bug Fix Cost Curve](../../img/ch07/bug_cost_curve.svg)

*Figure 7.1.2: Exponential defect remediation cost curve across the SDLC, illustrating the economic imperative of Shift-Left verification.*

---

### 7.1.2 Error, Fault, Failure & Multi-Dimensional Testing Taxonomies

Precise engineering communication requires distinguishing three causal stages of a software defect:

| Stage | Technical Term | Definition & Engineering Example | Primary Detection Mechanism |
| :---: | :--- | :--- | :--- |
| **1** | **Error (Mistake)** | A human cognitive slip or misunderstanding made by a developer or analyst (e.g., misreading "inclusive of 10" as strictly less than 10). | Requirements review, pair programming, formal design training. |
| **2** | **Fault (Defect / Bug)** | The concrete static manifestation of an Error embedded in an artifact—such as `if (input < 10)` instead of `if (input <= 10)` in source code. | **Static Testing** (Fagan Inspection, Code Review, SAST). |
| **3** | **Failure** | An observable runtime deviation of the executing program's actual behavior from its specified Oracle when a Fault is triggered by input `10`. | **Dynamic Testing** (Unit, Integration, System, UAT). |

To navigate the broader testing discipline, software engineering organizes testing along four orthogonal axes:

1. **Verification vs. Validation (V&V — Barry Boehm):**
   * **Verification (*"Are we building the product right?"*):** Checks conformance of each phase's artifact against upstream specifications, architecture blueprints, and coding standards (via static reviews, SAST, unit/integration tests).
   * **Validation (*"Are we building the right product?"*):** Confirms that the finished system genuinely satisfies customer needs, operational workflows, and business value (via User Acceptance Testing, usability labs, and beta trials).

![Verification vs. Validation Architecture](../../img/ch07/verification_vs_validation.svg)

*Figure 7.1.3: Verification (conformance to specification) versus Validation (fitness for real user and business purpose).*

2. **Defect Testing vs. Validation Testing:**
   * **Validation Testing** adopts a constructive mindset (*"Demonstrate that core happy-path workflows succeed"*).
   * **Defect Testing** adopts an adversarial, destructive mindset (*"Break the system at its corners, boundaries, and error paths to expose latent faults"*).

3. **Static Testing vs. Dynamic Testing:**
   * **Static Testing** inspects requirements, design models, and source code **without executing the binary**, directly pinpointing root **Faults** at low cost.
   * **Dynamic Testing** executes the compiled program with concrete test data and compares actual outputs against expected Oracles to observe runtime **Failures**.

4. **Black-Box vs. White-Box Testing:**
   * **Black-Box (Functional / Specification-Based) Testing** treats the System Under Test (SUT) as an opaque box, deriving test cases purely from external input-output contracts (EP, BVA, Pairwise, State Transition, PBT).
   * **White-Box (Structural / Glass-Box) Testing** inspects internal source code, Control Flow Graphs (CFGs), boolean predicates, and bytecode branches (SC, BC, CC, MC/DC, Basis Path, Mutation Testing).

![Black-Box vs. White-Box Testing Comparison](../../img/ch07/blackbox_vs_whitebox_testing.svg)

*Figure 7.1.4: Structural comparison of opaque Black-Box functional testing and transparent White-Box structural testing.*

---

### 7.1.3 Testing Levels, Practical Test Pyramid & Design for Testability

Dynamic testing scales across three core granularity levels:
1. **Unit Testing (Component / Class Level):** Verifies a single method or class in strict isolation from external I/O; executes in milliseconds inside CI pipelines.
2. **Integration Testing (Interface & Contract Level):** Verifies interface contracts, serialization, and interaction protocols across collaborating modules, microservices, or databases.
3. **System Testing (End-to-End Level):** Verifies complete user journeys and non-functional quality attributes (concurrency load, stress, security) in production-like staging environments. *(Integration and System Testing are examined in depth in Chapter 8.)*

Following Mike Cohn's **Practical Test Pyramid**, healthy engineering teams invest heavily in a broad base of fast, deterministic unit tests, a moderate middle layer of integration/contract tests, and a lean apex of end-to-end UI tests—avoiding the fragile, slow "Ice-Cream Cone" anti-pattern.

![Three Core Testing Levels Hierarchy](../../img/ch07/testing_levels_hierarchy.png)

*Figure 7.1.5: Progression from isolated Unit Testing through Integration Testing to full System and Acceptance Testing.*

![Practical Test Pyramid](../../img/ch07/practical_test_pyramid.svg)

*Figure 7.1.6: The Practical Test Pyramid balancing execution speed, isolation, cost, and end-to-end realism.*

**Design for Testability (Decoupling Pure Logic from I/O):**
High testability is a deliberate architectural property. Mixing interactive UI prompts or network I/O directly inside business computation blocks CI automation. Refactoring pure logic to throw explicit contract exceptions unlocks sub-millisecond JUnit verification:

```java
// Low Testability: Coupled to interactive UI (Blocks CI!)
double divBad(double x, double y) {
    while (y == 0) {
        y = uiPrompt("Divisor != 0:");
    }
    return x / y;
}

// High Testability: Pure function + explicit contract
double divGood(double x, double y) {
    if (y == 0) {
        throw new IllegalArgumentException("Divisor == 0");
    }
    return x / y; // Verified in < 1ms via assertThrows!
}
```

---

### 7.1.4 Software Behavior Venn Diagram (`S, P, T`) & Test Case Anatomy

To reason mathematically about test completeness, consider three behavioral sets:
* **Specified Behavior (`S`):** Functional rules and constraints promised in the SRS.
* **Programmed Behavior (`P`):** Actual logic encoded in the compiled executable.
* **Verified Behavior (`T`):** Scenarios actively exercised and asserted by the test suite.

| Region | Set Expression | Engineering Meaning & Risk Diagnosis |
| :---: | :---: | :--- |
| **Region 1** | `S ∩ P ∩ T` | **Golden Core:** Specified, implemented, and verified! The primary goal of QA is to maximize this overlap. |
| **Region 2** | `S \ P` | **Missing Implementation:** Promised in the SRS, but omitted by the developer (caught by Black-Box tests). |
| **Region 3** | `(P ∩ T) \ S` | **Gold-Plating:** Unrequested extra feature coded and tested without specification approval. |
| **Region 6** | `P \ (S ∪ T)` | **Highest Danger (Ghost Logic / Backdoors):** Undocumented **and** untested code—latent time-bombs or malicious backdoors! |

![Software Behavior Venn Diagram](../../img/ch07/behavior_venn.svg)

*Figure 7.1.7: The Software Behavior Venn Diagram aligning Specification (`S`), Implementation (`P`), and Test Suite (`T`).*

**Test Case vs. Test Data & 5 Standard Components:**
A **Test Case** is the architectural logical specification (*what scenario* is verified, independent of specific numbers), whereas **Test Data** refers to the concrete parameter tuples (`(5, 0)`, `(-99, 0)`) or fixtures substituted at runtime (e.g., via `@ParameterizedTest`). Every rigorous test case contains **5 standard components**:
1. **Test ID & Objective:** Unique traceable identifier (e.g., `TC-AUTH-001`) and verification goal.
2. **Preconditions (`Arrange`):** Required initial state, auth tokens, and database fixtures.
3. **Test Inputs (`Act`):** Concrete parameters, API payloads, or event sequences.
4. **Expected Oracle (`Assert`):** Expected return value, HTTP status, or exception type.
5. **Postconditions (`Teardown`):** State invariant verification and clean environment reset.

![Test Case vs. Test Data Mindmap](../../img/ch07/testcase_testdata_mindmap.svg)

*Figure 7.1.8: Structural separation between logical Test Cases and concrete runtime Test Data tuples.*

---

### 7.1.5 The 3W2H Software Testing Landscape

The entire software testing universe can be organized across five systematic dimensions (**3W2H**):

| Dimension | Core Question | Key Categories & Engineering Practices |
| :--- | :--- | :--- |
| **1. Who Tests?** | Who holds verification responsibility across the independence spectrum? | **Developers** (Unit/TDD, fastest loop, lowest independence), **Peers & Dedicated QA** (Code inspection, CI automation, in-house **Alpha Testing**), **Domain Experts & Users** (**UAT** & real-world **Beta Testing**). |
| **2. What Is Tested?** | Which software aspects are targeted? | **Functional Logic** (Black-Box EP/BVA), **Structural Paths** (White-Box SC/BC/MC/DC), **Scenarios & Non-Functional** (E2E journeys, load/stress, OWASP security). |
| **3. Why Test?** | What engineering value is delivered? | **Risk Mitigation**, **Design-by-Contract (DbC) Invariant Defense**, and **Continuous Regression Safety Net** in CI/CD. |
| **4. How to Execute?** | How are test inputs driven against the SUT? | **Scripted CI/CD Automation** (JUnit 5, Playwright), **Exploratory Testing**, **Fuzzing**, and **Record & Replay**. |
| **5. How to Evaluate?** | How do we judge pass vs. fail and adequacy? | **Test Oracle Comparators** (`Actual y` vs. `Expected y*`), **Metamorphic / Differential / LLM Judges**, and **Coverage & Mutation Metrics**. |

![3W2H Deep Dive: Who Tests and How to Execute](../../img/ch07/testing_3w2h_dim1_dim4_concepts.svg)

*Figure 7.1.9: Deep dive into Dimension 1 (Who Tests? across independence levels) and Dimension 4 (How to Execute? across automation paradigms).*

---

### 7.1.6 Test Oracles & Breaking the Test Oracle Problem

A **Test Oracle** is the ground-truth mechanism (SRS formula, reference model, or domain invariant) used to determine whether the Program Under Test (`PUT`) produced the right output. In traditional deterministic software (`f(x) → y`), a comparator feeds the same input `x` to both `PUT` (`Actual y`) and the Oracle (`Expected y*`) and asserts `Actual == Expected`.

**The Test Oracle Problem:** In complex non-deterministic systems—such as autonomous driving perception, web search engines, climate simulations, and generative LLMs (`Temperature > 0`)—there is **no single exact ground-truth output string**. Hardcoded `assertEquals` completely breaks down. Modern software engineering breaks the Test Oracle Problem via three paradigms:

1. **Metamorphic Testing (MT):** Even when `f(x)` cannot be verified in isolation, applying a controlled input transformation `x → x'` must satisfy a **Metamorphic Relation (MR)** between `f(x)` and `f(x')`:
   * *Autonomous Vision:* Rotating a pedestrian image by `5°` or adding light rain noise must preserve `"Pedestrian"` detection.
   * *Search Engine:* Results for `"TSMC AND revenue"` must be a strict subset (`⊆`) of results for `"TSMC"`.
   * *Shortest Path:* Doubling every road weight (`× 2`) must preserve the exact same optimal route node sequence.
2. **Differential Testing (Cross-Implementation):** Feed identical inputs into multiple independent implementations (e.g., `GCC` vs. `Clang`, Legacy v1 vs. Refactored v2 in shadow mode, or `Model A` vs. `Model B`). Any unexpected divergence immediately flags a defect.
3. **LLM-as-a-Judge & Safety Guardrails:** Evaluate open-ended generative outputs against structured rubrics measuring **Faithfulness** (grounded in RAG context with zero hallucination), **Answer Relevance** (addresses user intent), and **Safety Guardrails** (zero prompt injection or PII leakage).

![6 Core Paradigms of Test Oracles and Modern Evaluation Architectures](../../img/ch07/test_oracle_evaluation_concepts.svg)

*Figure 7.1.10: Six modern Test Oracle and evaluation paradigms bridging deterministic assertions and non-deterministic AI verification.*

---

## 7.2 Static Software Inspection & Code Review

Dynamic testing only illuminates the tip of the iceberg above the waterline; static inspection drains the ocean to expose deep architectural reefs, logic bugs, and security vulnerabilities before a single binary is executed.

### 7.2.1 The Testing Iceberg & IEEE 1028 Review Spectrum

Dynamic tests only exercise paths triggered by chosen test data, and an early exception can mask downstream defects (**Fault Masking**). Consider the loop bug `for (int i = 1; i < max; i++)` (accidentally skipping index `0`): a human reviewer spots the `i = 1` slip in three seconds during static review, whereas dynamic tests miss it completely whenever element `0` happens not to alter the final output. Empirical studies show that static review removes roughly **70% of defects prior to compilation at 1/10 the cost** of dynamic debugging.

![The Software Testing Iceberg Metaphor](../../img/ch07/testing_iceberg_concept.svg)

*Figure 7.2.1: The Testing Iceberg—contrasting visible runtime failures caught by dynamic testing against deep latent faults exposed by static inspection.*

Under **IEEE Std 1028**, static reviews span a formality spectrum:

| Review Type | Formality & Leadership | Process Mechanics & Primary Objective |
| :--- | :--- | :--- |
| **Walkthrough** | Informal; led by the **Author** | Author walks peers through code or design to share knowledge, onboard teammates, and gather quick feedback. |
| **Technical / Peer Review** | Semi-formal; GitHub/GitLab Pull Request | Asynchronous diff review verifying functional correctness, Clean Code adherence, and test coverage before merge. |
| **Formal Inspection (Fagan)** | Rigorous, checklist-driven; chaired by an independent **Moderator** | Structured defect-hunting session with formal entry/exit criteria, independent **Reader** paraphrasing, and quantitative defect logging. |

> 💡 **The Golden Rule of Software Review:** *Inspect the artifact, never the author!* Defect counts collected during inspections must strictly drive process improvement and **never** be used for HR performance punishment—otherwise teams hide bugs instead of surfacing them.

---

### 7.2.2 Fagan Inspection: 6 Standard Steps & 5 Specialized Roles

Introduced by Michael Fagan at IBM in 1976, **Fagan Inspection** achieves the highest defect-removal efficiency in software engineering through strict role separation and disciplined pacing (`200–400 LOC/hr`, maximum 2 hours per session to prevent cognitive fatigue):

1. **5 Specialized Roles:**
   * **Moderator (Chair):** Schedules sessions, enforces entry/exit criteria, controls pace, and halts off-topic solution debates.
   * **Author:** Created the artifact; answers clarifying questions during the meeting and executes all rework afterward.
   * **Reader:** Independently paraphrases the code/spec line-by-line during the meeting (*never* the Author, so hidden mental assumptions are exposed!).
   * **Scribe (Recorder):** Logs every defect's location, severity, and category cleanly into the inspection log.
   * **Inspectors (Reviewers):** Domain, architecture, QA, and security specialists hunting defects using checklists.
2. **6 Standard Steps:**
   * **Step 1 — Planning:** Verify entry criteria (clean build, checklist ready) and assign roles.
   * **Step 2 — Overview (Optional):** Author briefly explains background context for unfamiliar reviewers.
   * **Step 3 — Individual Preparation:** Reviewers independently study the artifact against checklists at `200–400 LOC/hr` (*where ~75% of defects are actually found!*).
   * **Step 4 — Inspection Meeting:** Reader paraphrases; team logs defects strictly without debating how to fix them.
   * **Step 5 — Rework:** Author resolves all logged defects and updates affected tests/docs.
   * **Step 6 — Follow-Up:** Moderator verifies every fix and signs off on exit criteria (triggering re-inspection if defect density exceeded threshold).

![Fagan Inspection 6-Step Workflow and 5 Core Roles](../../img/ch07/fagan_inspection_flow.svg)

*Figure 7.2.2: Michael Fagan's 6-step formal inspection workflow and 5 specialized team roles.*

---

### 7.2.3 Full-Lifecycle Static Review Targets

Static review is not limited to source code—it spans every lifecycle artifact:
* **Requirements (SRS):** Hunt ambiguous wording ("fast", "user-friendly"), missing boundary conditions, untestable claims, and missing traceability links.
* **Design & Architecture Models (SDD / UML):** Verify SOLID conformance, acyclic package dependencies, DbC contracts, and thread-safety/concurrency hazards.
* **Source Code, Code Smells & Security:** Audit null-pointer dereferences, resource leaks, Martin Fowler's **Code Smells** (Long Method, God Class, Feature Envy, Primitive Obsession), and **OWASP Top 10** vulnerabilities (SQL Injection, XSS, hardcoded secrets, broken access control).

![Full-Lifecycle Static Review Targets](../../img/ch07/static_review_targets.svg)

*Figure 7.2.3: Full-lifecycle static inspection targets spanning Requirements (SRS), Design Models (UML), and Source Code / Security.*

---

### 7.2.4 Automated Static Analysis Toolchain & Two-Stage CI/CD Gate

Modern DevSecOps pipelines combine automated AST/bytecode static analyzers with human semantic review in a **Two-Stage CI/CD Quality Gate**:
* **Stage 1 — Automated Mechanical Gate (Seconds, Zero Human Effort):**
  * **Style & Formatting:** `Checkstyle` / `Spotless` enforce consistent formatting.
  * **AST & Bytecode Bug Finders:** `PMD` (copy-paste, dead code, complexity) and `SpotBugs` (null dereferences, unclosed streams, concurrency bugs).
  * **Continuous Quality & SAST Security:** `SonarQube` (Cyclomatic/Cognitive Complexity, Technical Debt, Quality Gate) and `Semgrep` / `CodeQL` (OWASP taint analysis, secret scanning).
* **Stage 2 — Human + AI-Assisted Semantic Review (PR Approval):**
  * Once Stage 1 passes green, human peers focus 100% of their cognitive energy on domain logic correctness, architectural modularity, and edge-case resilience—never wasting meeting minutes on indentation or missing semicolons!

![Automated Static Analysis Toolchain and Two-Stage CI/CD Quality Gate](../../img/ch07/automated_static_review_pipeline.svg)

*Figure 7.2.4: Modern two-stage static review pipeline integrating automated SAST/linters in CI with human architectural PR review.*

---

## 7.3 Black-Box Testing: Boundary Value Analysis & Equivalence Partitioning

Black-Box (Specification-Based) Testing validates external system behavior strictly against requirement contracts without inspecting internal code. Because tests are decoupled from *how* an algorithm is implemented, internal refactoring breaks zero black-box tests.

### 7.3.1 Black-Box Architecture & Impossibility of Exhaustive Testing

Even a trivial 32-bit integer addition `int add(int a, int b)` spans 2<sup>32</sup> × 2<sup>32</sup> = 2<sup>64</sup> ≈ 1.84 × 10<sup>19</sup> input pairs. Executed at **1 billion tests per second (1 GHz)**, exhaustive testing would require **584 years**. The engineering mission of Black-Box testing is to select the **smallest representative subset** that maximizes defect-detection probability.

![Black-Box Testing Concept Architecture](../../img/ch07/black_box_testing_simple.svg)

*Figure 7.3.1: Opaque-box testing architecture mapping specification-derived inputs through the SUT to Oracle verification.*

---

### 7.3.2 Boundary Value Analysis (BVA)

Empirical studies confirm that over **60% of functional defects cluster directly on domain boundaries**, primarily due to relational operator off-by-one errors (`<` vs. `<=`, `>` vs. `>=`, or loop bounds off by `± 1`).

**The Single Fault Assumption & 5 Standard Points:**
Failures are rarely caused by simultaneous independent defects in multiple variables. Under the **Single Fault Assumption**, we hold `n - 1` variables at their **nominal midpoint (`norm`)** and sweep the target variable across its boundary points: `min`, `min+` (`min + 1`), `norm`, `max-` (`max - 1`), and `max` (plus `min-` and `max+` for Robustness testing).

| BVA Strategy | Single-Fault (Independent) | Multiple-Fault (Worst-Case Cartesian) | When to Select |
| :--- | :---: | :---: | :--- |
| **Normal BVA** *(Valid only)* | **`4n + 1`** *(`n=3 → 13`)* | **`5`<sup>`n`</sup>** *(`n=3 → 125`)* | Pure valid-domain smoke baseline (independent) or coupled valid inputs (worst-case). |
| **Robust BVA** *(`min-, max+`)* | **`6n + 1`** *(`n=3 → 19`)* | **`7`<sup>`n`</sup>** *(`n=3 → 343`)* | **Industrial Default (`6n + 1`)**: linear cost with defensive exception testing. |

**The Triangle Diversity Deficit Trap & Remedy:**
Applying blind `4n + 1` to `Triangle(a, b, c)` with `a, b, c ∈ [1, 200]` and `norm = 100` generates 13 cases: varying `a ∈ {1, 2, 199, 200}` with `(b=100, c=100)`, repeating for `b` and `c`, plus `(100, 100, 100)`. Notice the subtle trap: in **every single one of the 13 cases, at least two sides equal `100`**! Consequently, the suite tests *Equilateral*, *Isosceles*, and *NotATriangle*—but **zero Scalene triangles (`a ≠ b ≠ c`) are ever tested!**
* **Remedies:** (1) Assign **distinct nominal values** (`a_norm = 100, b_norm = 101, c_norm = 102`); (2) Always pair BVA with **Output-Guided Equivalence Partitioning**.

**Practical BVA FAQs:**
* **2-Point (`On-Off`) vs. 3-Point (`Out-On-In`, ISO 29119):** For a boundary at `100`, 3-point sampling tests `99 (In), 100 (On), 101 (Out)` to catch both `>` vs. `>=` and `==` off-by-one slips.
* **Floating-Point (`double`) Neighbors:** Step by **Business Resolution** (`± 0.01` for currency, `± 0.1` for GPA/scores), or `Math.nextUp(x)` / `Math.nextDown(x)` for strict IEEE 754 scientific math.

**Implementing BVA Cleanly in JUnit 5 (`@ParameterizedTest` & `assertAll`):**
Use `@ParameterizedTest` to eliminate boilerplate duplication, and wrap boundary checks in `assertAll` lambdas so a single failing boundary does **not** cause Early Abort of subsequent checks:

```java
@ParameterizedTest
@CsvSource({
    "0,   3, FREE",   // V1 min & max
    "4,  12, CHILD",  // V2 min & max
    "13, 64, ADULT",  // V3 min & max
    "65,120, SENIOR"  // V4 min & max
})
void testPoolAgeBoundaries(int lo, int hi, String tier) {
    assertAll("Tier " + tier,
        () -> assertEquals(tier, PoolTicket.eval(lo)),
        () -> assertEquals(tier, PoolTicket.eval(hi))
    );
}
```

---

### 7.3.3 Equivalence Partitioning (EP) & The Single Invalid Rule

**Core Definition:** Partition the input domain `D` into mutually exclusive **Equivalence Classes** `D = E`<sub>`1`</sub> `∪ E`<sub>`2`</sub> `∪ ... ∪ E`<sub>`k`</sub> satisfying two mathematical axioms:
1. **Completeness (Union):** Every possible input belongs to at least one partition (`∪ E`<sub>`i`</sub> `= D`).
2. **Disjointness (Mutual Exclusion):** No two partitions overlap (`E`<sub>`i`</sub> `∩ E`<sub>`j`</sub> `= ∅` for `i ≠ j`).

Under the **Equal Defect-Detection Hypothesis**, all values inside `E`<sub>`i`</sub> trigger the same execution path—so testing one representative verifies the entire class. We explicitly partition both **Valid Classes (`V`)** and **Invalid Classes (`I`)**, choosing among four coverage strategies:

| Strategy | Valid Coverage | Invalid Coverage | Formula / Characteristic |
| :--- | :--- | :--- | :--- |
| **Weak Normal EP** | Every valid partition ≥ once | None | `max(|V`<sub>`1`</sub>`|, |V`<sub>`2`</sub>`|, ...)` — Single Fault Assumption. |
| **Strong Normal EP** | Full Cartesian product of valid partitions | None | `|V`<sub>`1`</sub>`| × |V`<sub>`2`</sub>`| × ...` — Multiple Fault Assumption. |
| **Weak Robust EP** | Every valid partition ≥ once | Each invalid partition tested **individually** | **Industrial Standard:** enforces the **Single Invalid Rule**. |
| **Strong Robust EP** | Full Cartesian product of valid + invalid | All multi-invalid combinations | Exponential & redundant (suffers from Fault Masking). |

> ⚠️ **The Single Invalid Rule (Preventing Fault Masking):**
> Defensive entry guards execute sequentially (`if (pwdTooShort) throw ...; if (badEmail) throw ...;`). If a test injects **two invalid inputs simultaneously**, the first guard throws early and **masks any bug in the second validator**! Therefore: pack multiple **Valid** partitions aggressively into one test case, but isolate **Invalid** partitions strictly **one per test case** while keeping all other inputs valid.

---

### 7.3.4 Classic EP Case Studies: Binary Search & `NextDate(Y, M, D)`

#### Case Study 1: Binary Search `search(key k, int[] A)`
We identify 4 structural partition dimensions: Array size `A` (`a`<sup>`0`</sup> empty, `a`<sup>`1`</sup> single, `a`<sup>`*`</sup> multi-element), Match status `F` (`f`<sup>`t`</sup> found, `f`<sup>`f`</sup> not found), Target location `C` (`c`<sup>`1`</sup> head, `c`<sup>`m`</sup> middle, `c`<sup>`t`</sup> tail), and Key validity `K` (`k` valid, `k!` invalid type/null).

| Case | Partition Combination | Test Inputs (`k, A`) | Expected Output | Verification Target |
| :---: | :--- | :--- | :---: | :--- |
| **R<sub>1</sub>** | `a`<sup>`1`</sup> `× f`<sup>`t`</sup> `× c`<sup>`1`</sup> `× k` | `k=7, A=[7]` | `index = 0` | Single-element hit |
| **R<sub>2</sub>** | `a`<sup>`1`</sup> `× f`<sup>`f`</sup> `× k` | `k=7, A=[8]` | `index = -1` | Single-element miss |
| **R<sub>3</sub>** | `a`<sup>`*`</sup> `× f`<sup>`t`</sup> `× c`<sup>`1`</sup> `× k` | `k=7, A=[7, 9, 11]` | `index = 0` | Multi-element head hit |
| **R<sub>4</sub>** | `a`<sup>`*`</sup> `× f`<sup>`t`</sup> `× c`<sup>`m`</sup> `× k` | `k=9, A=[7, 9, 11]` | `index = 1` | Multi-element middle hit |
| **R<sub>5</sub>** | `a`<sup>`*`</sup> `× f`<sup>`t`</sup> `× c`<sup>`t`</sup> `× k` | `k=11, A=[7, 9, 11]` | `index = 2` | Multi-element tail hit |
| **R<sub>6</sub>** | `a`<sup>`*`</sup> `× f`<sup>`f`</sup> `× k` | `k=8, A=[7, 9, 11]` | `index = -1` | Multi-element gap miss |
| **R<sub>7</sub>** | `a`<sup>`0`</sup> `× f`<sup>`f`</sup> `× k` | `k=7, A=[]` | `index = -1` | Empty array boundary defense |
| **R<sub>8</sub>** | `a`<sup>`*`</sup> `× k!` | `k="abc", A=[7, 9]` | `TypeException` | Single invalid input isolation (`k!`) |

**Two Deep Engineering Insights from Binary Search:**
1. **Why NOT Strong Coverage?** Full Cartesian multiplication produces **mathematically infeasible** tests (e.g., `a`<sup>`0`</sup> `× f`<sup>`t`</sup> `× c`<sup>`m`</sup> = *"key found at middle of empty array"*), and crossing `k!` with all array positions violates the **Single Invalid Rule**.
2. **Even vs. Odd Parity (`a`<sup>`odd`</sup> vs. `a`<sup>`even`</sup>):** Because `mid = (low + high) / 2` truncates via integer division, an **odd-length** array (`N = 7`) splits symmetrically (`3` left, `3` right), whereas an **even-length** array (`N = 8`) splits asymmetrically (`3` left, `4` right). Refining `a`<sup>`*`</sup> into `a`<sup>`odd`</sup> and `a`<sup>`even`</sup> exposes subtle infinite-loop or off-by-one midpoint bugs (`high = mid` vs. `high = mid - 1`)!

#### Case Study 2: `NextDate(Y, M, D)` & Coupled Risk Supplements
**Golden Rule of EP:** Inputs belong to the same equivalence partition *if and only if* they trigger identical state transitions. Therefore, **December (`M`<sub>`4`</sub> `= {12}`)** must be separated from other 31-day months (`M`<sub>`2`</sub> `= {1,3,5,7,8,10}`), because Dec 31 increments the **Year**!
* **Year (`Y`, `1812..2030`):** `Y`<sub>`1`</sub> (Leap Year), `Y`<sub>`2`</sub> (Common Year).
* **Month (`M`, `1..12`):** `M`<sub>`1`</sub> (`{4,6,9,11}`), `M`<sub>`2`</sub> (`{1,3,5,7,8,10}`), `M`<sub>`3`</sub> (`{2}`), `M`<sub>`4`</sub> (`{12}`).
* **Day (`D`, `1..31`):** `D`<sub>`1`</sub> (`1..27`), `D`<sub>`2`</sub> (`28`), `D`<sub>`3`</sub> (`29`), `D`<sub>`4`</sub> (`30`), `D`<sub>`5`</sub> (`31`).

Achieving **100% Weak Normal Coverage** requires only `max(4, 5, 2) = 5` base cases (`TC`<sub>`1`</sub>–`TC`<sub>`5`</sub>), yet full Strong EP (`4 × 5 × 2 = 40` cases) explodes with impossible dates (`Feb 30`, `Apr 31`, `2023/02/29`). The optimal engineering solution pairs the **5 Base Weak cases** with **3 Risk-Driven Coupled Supplements (`TC`<sub>`6`</sub>–`TC`<sub>`8`</sub>)**:

| Case | Input Date | Partitions Covered | Expected Output | Specific Bug / Blind Spot Caught |
| :---: | :---: | :---: | :---: | :--- |
| **TC<sub>1</sub>** | `2023/05/15` | `M`<sub>`2`</sub>, `D`<sub>`1`</sub>, `Y`<sub>`2`</sub> | `2023/05/16` | Base 1/5: Mid-month `Day + 1` |
| **TC<sub>2</sub>** | `2024/02/28` | `M`<sub>`3`</sub>, `D`<sub>`2`</sub>, `Y`<sub>`1`</sub> | `2024/02/29` | Base 2/5: Leap Feb 28 increment |
| **TC<sub>3</sub>** | `2024/02/29` | `M`<sub>`3`</sub>, `D`<sub>`3`</sub>, `Y`<sub>`1`</sub> | `2024/03/01` | Base 3/5: Leap Feb 29 month rollover |
| **TC<sub>4</sub>** | `2023/04/30` | `M`<sub>`1`</sub>, `D`<sub>`4`</sub>, `Y`<sub>`2`</sub> | `2023/05/01` | Base 4/5: 30-day month rollover |
| **TC<sub>5</sub>** | `2023/12/31` | `M`<sub>`4`</sub>, `D`<sub>`5`</sub>, `Y`<sub>`2`</sub> | `2024/01/01` | Base 5/5: Dec 31 Year rollover |
| **TC<sub>6</sub> (+1)** | `2023/07/31` | `M`<sub>`2`</sub> `× D`<sub>`5`</sub> `× Y`<sub>`2`</sub> | `2023/08/01` | Catches `if (day == 31) year++` bug |
| **TC<sub>7</sub> (+2)** | `2023/12/15` | `M`<sub>`4`</sub> `× D`<sub>`1`</sub> `× Y`<sub>`2`</sub> | `2023/12/16` | Catches `if (month == 12) year++` bug |
| **TC<sub>8</sub> (+3)** | `2023/02/28` | `M`<sub>`3`</sub> `× D`<sub>`2`</sub> `× Y`<sub>`2`</sub> | `2023/03/01` | Catches common-year `02/28 → 02/29` bug |

---

### 7.3.5 Integrating EP + BVA Without Duplication: Swimming Pool (`34 → 14`)

A boundary is the geometric edge of an Equivalence Partition—**never treat EP and BVA as disjoint activities**. Consider `calcPoolTicket(int age)` with 4 valid tiers (`V`<sub>`1`</sub> `[0..3]` Free, `V`<sub>`2`</sub> `[4..12]` Child, `V`<sub>`3`</sub> `[13..64]` Adult, `V`<sub>`4`</sub> `[65..120]` Senior) and 2 invalid zones (`I`<sub>`1`</sub> `age < 0`, `I`<sub>`2`</sub> `age > 120`):

* **The Naive 34-Point Trap:** Running EP alone (`6` pts) + naive 7-point Robust BVA on each valid tier (`4 × 7 = 28` pts) produces **34 points**—wasting **20 redundant points** across seam collisions (`-6`, e.g., `V`<sub>`1`</sub>'s `max=3, max+=4` equals `V`<sub>`2`</sub>'s `min-=3, min=4`), EP/BVA nominal overlap (`-6`), and redundant interior `min+/max-` points (`-8`).
* **The 3-Step Unified SOP (`34 → 14` Exact Points):**
  1. **Step 1 (Partition via EP):** Identify all Valid (`V`<sub>`1`</sub>–`V`<sub>`4`</sub>) and Invalid (`I`<sub>`1`</sub>, `I`<sub>`2`</sub>) classes.
  2. **Step 2 (Locate Adjoining Seams):** Share boundary pairs across internal seams (`3|4`, `12|13`, `64|65`).
  3. **Step 3 (Sample `{min, nom, max}` + Outer Off-Points):** Pick `{0, 2, 3}`, `{4, 8, 12}`, `{13, 30, 64}`, `{65, 80, 120}` plus outer invalid off-points `{-1, 121}` = **`4 × 3 + 2 = 14` exact points**!

![Naive 34-Point EP+BVA Duplication Trap](../../img/ch07/pool_ep_bva_naive34.svg)

*Figure 7.3.2: Visualizing the 34-point naive separation of EP and BVA and its three sources of duplicate waste.*

![Unified 14-Point EP+BVA Number Line](../../img/ch07/pool_ep_bva_unified14.svg)

*Figure 7.3.3: Applying the 3-Step Unified EP + 2-Value BVA SOP compresses 34 points cleanly to 14 non-redundant test points.*

In JUnit 5, enforce the Single Invalid Rule with `assertThrows` and drive valid partitions cleanly via `@CsvSource`:

```java
@ParameterizedTest
@CsvSource({
    "-1,  5,  5", // Invalid side a <= 0 (b, c valid)
    " 5,  0,  5", // Invalid side b <= 0 (a, c valid)
    " 1,  2,  5"  // Violates triangle inequality a + b <= c
})
void testInvalidTriangles(int a, int b, int c) {
    assertThrows(IllegalArgumentException.class,
        () -> Triangle.classifyOrThrow(a, b, c));
}
```

---

## 7.4 Combinatorial (Pairwise), State Transition & Property-Based Testing

When input factors interact across configurations, when behavior depends on prior state history, or when input domains are infinite, engineers escalate beyond EP and BVA to **Pairwise Testing**, **State Transition Testing**, and **Property-Based / Metamorphic Testing**.

### 7.4.1 Combinatorial Explosion & Pairwise (All-Pairs) Testing

A configuration screen with `10` parameters of `3` choices each requires 3<sup>10</sup> = **59,049** Strong EP tests. Empirical studies by **NIST (Kuhn et al.)** across aerospace, medical, browser, and database defect logs revealed a breakthrough: **67% to 93% of all software faults are triggered by a single parameter (1-way) or the interaction of just two parameters (2-way)**!

**Pairwise (All-Pairs) Testing** guarantees that **every possible value pair `(v`<sub>`i`</sub>`, v`<sub>`j`</sub>`)` between any two parameters appears together in at least one test case**:
* *Swimming Pool Fee (`TimeSlot(3) × DayType(2) × Member(2)`):* Full Cartesian product = `12` cases → Pairwise covers all `6 + 6 + 4 = 16` pairs in just **6 cases (50% reduction)**.
* *Mortgage `LoanCalculator` (`3 × 3 × 2 × 2`):* Full Cartesian product = `36` cases → Pairwise covers all 2-way pairs in just **9 cases (75% reduction)**!

![All-Pairs Pairwise Combinatorial Reduction](../../img/ch07/all_pairs_testing.svg)

*Figure 7.4.1: Compressing multi-parameter Cartesian explosions via 2-way Pairwise (All-Pairs) combinatorial coverage.*

![Loan Calculator Pairwise Testing Case Study](../../img/ch07/loan_calculator_en.svg)

*Figure 7.4.2: Mortgage `LoanCalculator` 4-factor configuration reduced from 36 Strong EP combinations to 9 Pairwise test cases.*

**NP-Hardness & Industrial Heuristics:**
Finding the mathematically absolute smallest pairwise suite reduces to the **NP-Hard Minimum Set Cover Problem** (covering a universe of `∑ (|V`<sub>`i`</sub>`| × |V`<sub>`j`</sub>`|)` pairs where each row covers at most `C(k, 2)` pairs). Industrial tools therefore use polynomial-time greedy heuristics:
* **AETG (Automatic Efficient Test Generator):** Constructs rows one by one, greedily maximizing newly covered pairs.
* **IPO (In-Parameter-Order — used by NIST `ACTS` & `AllPairs4J`):** Starts with the full Cartesian product of the two largest parameters (e.g., `3 × 2 = 6` rows), then performs **Horizontal Greedy Extension** to append each subsequent parameter column by scoring values on how many uncovered pairs they eliminate (adding vertical rows only if needed).
* **Industrial Tools:** **`AllPairs4J`** (pure Java fluent builder for JUnit 5), **Microsoft `PICT`** (CLI with constraint pruning), and **NIST `ACTS`** (supports `t`-way coverage up to `3-way`/`4-way` with SAT solvers).

**Solving the Pairwise Oracle Problem in JUnit 5:**
Because `AllPairs4J` only generates compressed *inputs*, pair it with either:
1. **Strategy A — Dynamic Invariant Oracle (`@TestFactory`):** Generates `List<Case>` at runtime and asserts universal business bounds (`50 <= price <= 200`).
2. **Strategy B — 2-Stage Exact Oracle (`AllPairs4J → @CsvSource`):** Stage 1 prints the 6 or 9 compressed input rows with `TODO` placeholders; Stage 2 fills exact SRS expected prices into `@CsvSource` for deterministic `assertEquals` verification.

```java
@ParameterizedTest
@CsvSource({
    "MORNING, HOLIDAY, true,  100",
    "MORNING, WEEKDAY, false,  80",
    "NOON,    HOLIDAY, false, 200",
    "NOON,    WEEKDAY, true,   50",
    "OTHER,   HOLIDAY, true,  100",
    "OTHER,   WEEKDAY, false, 100"
})
void testPoolPairwise(Time t, Day d, boolean m, int exp) {
    assertEquals(exp, Pool.calc(t, d, m));
}
```

---

### 7.4.2 State Transition Testing (FSMs & JUnit 5 `@Nested`)

For stateful systems (order lifecycles, airline reservations, network protocols, bounded stacks), the same input event yields different outcomes depending on the **current state**. Engineers model behavior as a Finite State Machine (FSM) and apply hierarchical coverage criteria:

| Coverage Criterion | Formal Requirement | Strength & Engineering Role |
| :--- | :--- | :--- |
| **State Coverage (Node)** | Visit every state at least once. | **Weak:** Can achieve 100% Node coverage while missing critical cancel/timeout transitions! |
| **Transition Coverage (`0-Switch` / Edge)** | Traverse every valid directed transition `(State_A --Event--> State_B)` at least once. | **Mandatory Baseline:** Strictly subsumes State Coverage. |
| **`1-Switch` (Transition-Pair) Coverage** | Traverse every valid consecutive pair of transitions (`Edge_1 → Edge_2`). | **High Rigor:** Detects state-memory leaks across consecutive operations. |
| **Negative State Testing** | Trigger illegal events in every state (e.g., `cancel()` after `USED`). | **Security & Robustness:** Ensures invalid transitions throw `IllegalStateException`. |

**Airline Reservation Walkthrough (6 States, 8 Transitions):**
Covering all `8/8` transitions (`100% 0-Switch`) requires **5 paths**:
1. `giveInfo → payMoney → print → giveTicket` *(Happy Path → `USED`)*
2. `giveInfo → payMoney → print → cancel` *(Ticketed cancel)*
3. `giveInfo → payMoney → cancel` *(Paid cancel)*
4. `giveInfo → cancel` *(Made cancel)*
5. `giveInfo → payTimeExpire` *(Timeout auto-cancel → `CANCELLED_NON_PAY`)*

![Airline Booking State Machine](../../img/ch07/airline_booking_state_machine.svg)

*Figure 7.4.3: Finite State Machine of an Airline Reservation lifecycle illustrating states, valid transitions, and timeout/cancel branches.*

In JUnit 5, `@Nested` classes combined with `@BeforeEach` mirror FSM state hierarchies cleanly:

```java
class AirlineReservationStateTest {
    AirlineTicket ticket;
    @BeforeEach void init() { ticket = new AirlineTicket(); }

    @Nested class WhenReservationMade {
        @BeforeEach void book() {
            ticket.giveInfo("TPE-NRT"); // Init -> Made
        }
        @Test void timeoutCancelsReservation() {
            ticket.payTimeExpire();
            assertEquals(State.CANCELLED_NON_PAY,
                         ticket.getState());
        }
    }
}
```

---

### 7.4.3 Property-Based Testing (`jqwik`) & Metamorphic Testing (MT)

Example-Based Testing (EBT) relies on hand-picked inputs (`assertEquals(5, add(2, 3))`) that suffer from human confirmation bias. Pioneered by **Prof. John Hughes** (*QuickCheck*, 2000) and brought to Java via **`jqwik`**, **Property-Based Testing (PBT)** shifts the paradigm: *"Don't write individual test examples—specify universal domain properties!"*

`jqwik` automates verification through three engines:
1. **Property (`@Property`):** Declares a universal invariant `P(x, f(x)) == true`.
2. **Generator (`@ForAll`):** Bombards the SUT with **1,000+ randomized and edge-biased inputs** (`0, -1, Integer.MIN_VALUE, MAX_VALUE`, empty lists).
3. **Automatic Shrinking:** Whenever a random input fails (e.g., `amount = 48,752` or a 600-character JSON string), `jqwik` automatically binary-searches down to the **smallest minimal reproducible counterexample** (e.g., `amount = 2901` exposing a `$3,000` VIP pricing cliff, or the 2-character trigger `"\\\""`)!

**Six Core Pillars of Property-Based & Metamorphic Testing:**
1. **Universal Invariants:** Catch silent two's-complement overflow (`Math.abs(Integer.MIN_VALUE) < 0`), checkout floor/ceiling clamps (`0 <= finalPay <= originalPrice`), and idempotence (`f(f(x)) == f(x)`).
2. **Round-Trip Invertibility & Structural Conservation:** `decrypt(encrypt(m, k)) == m`, `fromJson(toJson(dto)).equals(dto)`, `reverse(reverse(xs)).equals(xs)`, and sorting conservation (`Y.size() == L.size()` AND `Y[i] <= Y[i+1]`).
3. **Automatic Test Case Shrinking:** Pinpoints exact failing thresholds automatically:
```java
@Property // Buying $100 more must never cost less!
boolean vipMonotonic(
        @ForAll @IntRange(min = 100, max = 50000) int amt) {
    return checkout(Tier.VIP, amt)
        <= checkout(Tier.VIP, amt + 100);
}
```
4. **Metamorphic Testing (MT — Two-Run Oracle):** Verify `MR(f(x), f(x'))` across source input `x` and transformed follow-up `x'` (search subset inclusion `|y'| <= |y|`, GPS edge-weight scaling, compiler dead-code insertion equivalence).
5. **Domain Monotonicity, Symmetry & Noise Perturbation:** E-commerce tier ordering (`pay(VIP) <= pay(REGULAR) <= pay(GUEST)`), permutation symmetry (`Triangle.classify(a,b,c) == classify(b,c,a)`), and noise invariance (`search("  sqa ") == search("SQA")`).
6. **Differential Testing & LLM-as-a-Judge:** Cross-implementation comparison (`GCC` vs. `Clang`, Legacy v1 vs. Refactored v2) and rubric-based AI quality gates (`Faithfulness`, `Answer Relevance`, `Safety Guardrails`).

![6 Core Pillars of Property-Based and Metamorphic Testing](../../img/ch07/pbt_mt_concept_thumbnails.svg)

*Figure 7.4.4: Synthesis of the six foundational pillars of Property-Based Testing (PBT) and Metamorphic Testing (MT).*

---

## 7.5 White-Box Structural Coverage, Basis Path & Mutation Testing

Opening the glass box allows engineers to inspect internal control flow, boolean conditions, complexity hotspots, and bytecode mutation resilience.

### 7.5.1 The 4-Quadrant Spec-vs-Code Matrix & Hybrid Workflow

Neither Black-Box nor White-Box testing alone is sufficient because defects hide in opposite quadrants of the Spec-vs-Code gap:

| Quadrant Scenario | In Spec? | In Code? | Black-Box Only | White-Box Only |
| :--- | :---: | :---: | :---: | :---: |
| **1. Normal Feature** | Yes | Yes | Verified | Covered |
| **2. Missing Requirement** | **Yes** | **No** | **Catches immediately!** | **100% Blind!** *(Can't cover unwritten code)* |
| **3. Extra / Trojan Code** | **No** | **Yes** | **100% Blind!** | **Red uncovered lines expose it!** |
| **4. Subtle Boundary Quirk** | Yes | Buggy | Easy to miss | **MC/DC & Mutation catch it!** |

**Hybrid 3-Step Engineering Workflow:**
1. **Step 1 — Black-Box Baseline First:** Derive functional tests from the SRS (EP / BVA / Pairwise) to catch **Missing Requirements (Quadrant 2)**.
2. **Step 2 — White-Box Coverage Microscope (`JaCoCo`):** Execute the black-box suite under bytecode instrumentation and inspect **red (uncovered)** and **yellow (partially covered)** branches (**Quadrants 3 & 4**).
3. **Step 3 — Reverse Supplementation or Dead-Code Removal:** If an uncovered branch is valid logic, add a targeted white-box test; if it is unreachable or unauthorized, delete the dead/trojan code!

---

### 7.5.2 White-Box Coverage Subsumption Hierarchy (`SC` → `MC/DC` / `MCC` & `All-Paths`)

Coverage criteria form a partial order (**subsumption hierarchy**: `A → B` means 100% `A` mathematically guarantees 100% `B`) along two parallel axes:
* **Logic-Condition Axis:** `MCC (2`<sup>`n`</sup>`)` → `MC/DC (n + 1)` → `Branch/Condition (B/CC)` → `BC & CC` → `SC`.
* **Control-Flow Path Axis:** `All-Paths` → `Branch Coverage (BC)` → `Statement Coverage (SC)`. *(Warning: All-Paths does NOT subsume MCC, and under non-short-circuit evaluation, CC and BC are incomparable!)*

![White-Box Coverage Subsumption Hierarchy](../../img/ch07/coverage_subsumption_hierarchy.svg)

*Figure 7.5.1: Subsumption hierarchy of White-Box structural coverage criteria across Logic-Condition and Control-Flow Path axes.*

Consider the classic **Double-Decision Benchmark**:
```java
1: input A, B, X
2: if (A > 1) and (B == 0) then // D1 (C1: A>1, C2: B==0)
3:     Y = A
4: if (A == 2) or (X > 1) then  // D2 (C3: A==2, C4: X>1)
5:     Y = X
6: print Y
```

1. **Statement Coverage (`SC`, Weakest):** Just **1 test `t1 = (2, 0, 3)`** achieves `100% SC` (`6/6` lines), yet completely misses if Line 2's `and` was mistyped as `or`, if Line 3 was mistyped as `Y = 999` (overwritten by Line 5!), or any `False` branch.
2. **Branch / Decision Coverage (`BC`):** Requires every decision (`D1`, `D2`) to evaluate to both `True` and `False`. Achievable in **2 tests**: `t1 = (3, 0, 3)` (`T, T`) and `t2 = (3, 1, 1)` (`F, F`). Blind spot: `C1 (A > 1)` was *always* `True` and `C3 (A == 2)` was *always* `False`!
3. **Condition Coverage (`CC`) & The `CC` vs. `BC` Paradox:** Requires every atomic condition to take both `True` and `False`. Under **non-short-circuit** evaluation of `if (p && q)`, tests `t1 = (T, F)` and `t2 = (F, T)` achieve **100% CC** (`p ∈ {T, F}`, `q ∈ {F, T}`), yet `p && q` is **always `False`** → **only 50% BC**!
   * **Short-Circuit Evaluation & JaCoCo's 75% Yellow Diamond:** In Java/C/Python, `if (A && B)` compiles to **2 bytecode jumps (`4` branches)**. When `A = False`, `B` is skipped (not evaluated). Testing only `(T, T)` and `(F, x)` covers `3/4 = 75%` branches (**Yellow Diamond in JaCoCo**). Covering `4/4` requires `(T, F)` as well—meaning **JaCoCo Bytecode Branch Coverage equals Short-Circuit B/CC** (`CC100 ⇒ BC100`).
4. **Infeasible Dead Branch Case Study (`Triangle.java`):**
   * Writing `if (a == b && b == c && a == c)` gets permanently stuck at **5/6 = 83.3% (Yellow Diamond)** in JaCoCo! Why? Under short-circuit `&&`, the CPU only reaches `a == c` when `a == b` is `True` **and** `b == c` is `True`. By mathematical transitivity (`a = b = c`), `a == c` can **never** evaluate to `False`! Removing the redundant `&& a == c` immediately unlocks `100%` coverage.
5. **Multiple Condition Coverage (`MCC`, `2`<sup>`n`</sup>) vs. Avionics `MC/DC` (`n + 1`):**
   * **MCC** tests all `2`<sup>`n`</sup> truth-table rows per decision—infeasible when `n = 10` (`1,024` tests) or `n = 20` (`1,048,576` tests).
   * **Modified Condition / Decision Coverage (`MC/DC`)**, mandated by **DO-178C Level A** (avionics) and **ISO 26262 ASIL D** (automotive), compresses `2`<sup>`n`</sup> down to a linear minimum of **`n + 1` tests** (e.g., `n = 4 → 5` tests; `n = 10 → 11` tests). It requires an **Independence Pair `(Test X, Test Y)`** for every atomic condition `C`<sub>`i`</sub> such that **only `C`<sub>`i`</sub> flips (`T ↔ F`)** while other conditions stay fixed (or masked under FAA **Masking MC/DC**) and **the overall Decision outcome also flips (`T ↔ F`)**.
6. **Path Coverage (`All-Paths`) & Loop Explosion (`4`<sup>`20`</sup>):**
   * Even `100% MCC` on the Double-Decision benchmark (`(2,0,4), (2,1,1), (1,0,2), (1,1,1)`) misses control-flow path `a → c → d` (requiring `(3, 0, 1)`). Yet exhaustive All-Paths explodes in loops: a single loop running up to `20` times with a 4-way branch yields **4<sup>20</sup> ≈ 1.1 × 10<sup>12</sup> paths** (12.7 days at 1M tests/sec)!
7. **Debunking the 3 Myths of 100% Coverage (Goodhart's Law):**
   * *(1) Diminishing ROI (`95% → 100%`)* wastes mocking effort on trivial boilerplate; *(2) Executed ≠ Verified* (tests without assertions reach 100% coverage while catching 0 bugs!); *(3) 100% Coverage ≠ 0 Bugs* (cannot detect Missing Requirements in Quadrant 2).

---

### 7.5.3 McCabe's Basis Path Testing (1976)

To tame loop path explosion, **Thomas J. McCabe (1976)** introduced **Basis Path Testing**, using graph theory to derive a minimal **linearly independent path basis** from the Control Flow Graph (CFG) in **4 standard steps**:

1. **Step 1 — Draw the CFG & Decompose Compound Conditions:**
   * Sequence statements merge into 1 Basic Block (`+0`). `if-else` adds `+1` predicate node; `while/for` adds `+1`; `switch(k)` adds `+k`.
   * **Mandatory Decomposition Rule:** Under short-circuit evaluation, a compound condition with `m` logical operators (`&&` or `||`) MUST split into **`m + 1` binary predicate nodes** (contributing `+(m + 1)` to `V(G)`).
2. **Step 2 — Compute Cyclomatic Complexity `V(G)` (3 Equivalent Formulas):**
   * **Region Formula:** `V(G) = R` (number of enclosed planar regions + 1 outer infinite region).
   * **Euler Graph Formula:** `V(G) = E - N + 2` (`E`: directed edges, `N`: nodes).
   * **Predicate Node Formula:** `V(G) = P + 1` (`P`: binary predicate nodes; `V(G) = 1` when `P = 0`).
3. **Step 3 — Derive the Basis Path Set:** Select `V(G)` linearly independent paths where each new path introduces **at least one previously unvisited edge**.
4. **Step 4 — Design Test Cases & Prune Infeasible Paths:** Solve input values for each path, documenting and merging mathematically infeasible data-flow paths.

![Linear vs. Branch Control Flow Graph](../../img/ch07/basis_path_cfg_intro.svg)

*Figure 7.5.2: Basic Control Flow Graph (CFG) topology comparing linear sequence (`V(G) = 1`) against a binary decision branch (`V(G) = 2`).*

#### Walkthrough 1: `computeAverage(int[] grade)` (`V(G) = 6`)
```java
public double computeAverage(int[] grade) {
  int sum = 0, max = 100, min = 10, valid = 0, i = 0; // (1)
  double avg;
  while (grade[i] != -999 && i < 50) {       // Pred (2),(3)
    if (grade[i] >= min && grade[i] <= max) {// Pred (4),(5)
      sum += grade[i]; valid++;              // Node (6)
    } else {
      System.out.println("Out of range");    // Node (7)
    }
    i++;                                     // Node (8)
  }
  if (valid > 0) avg = (double) sum / valid; // Pred (9)->10
  else avg = -999;                           // Node (11)
  return avg;                                // Node (12)
}
```

![Control Flow Graph for computeAverage](../../img/ch07/H1iSmLifyl.png)

*Figure 7.5.3: Decomposed Control Flow Graph (Nodes `1..12`, `P = 5`) for `computeAverage(int[] grade)`, yielding `V(G) = 6`.*

| Path | CFG Trajectory | New Edge(s) | Test Input `grade[]` & Feasibility | Expected |
| :---: | :--- | :--- | :--- | :---: |
| **Path 1** | `1→2→9→10→12` | Baseline | **Infeasible!** Immediate `-999` leaves `valid = 0`, so `9→10` is impossible. | *(Merged)* |
| **Path 2** | `1→2→9→11→12` | `(2)F, (9)F→11` | `{-999}` (immediate sentinel exit) | `-999.0` |
| **Path 3** | `1→(2..6→8)×50→2→3→9→10→12` | `2→3, 3→9, 9→10` | 51 valid scores (fifty `80`s then `90`) | `80.0` |
| **Path 4** | `1→2→3→4→7→8→2→9→11→12` | `4→7, 7→8` | `{5, -999}` (`5 < min`) | `-999.0` |
| **Path 5** | `1→2→3→4→5→7→8→2→9→11→12` | `5→7` (16/16 edges) | `{105, -999}` (`105 > max`) | `-999.0` |
| **Path 6** | `1→(2..6→8)×2→2→9→10→12` | Normal sentinel exit | `{80, 90, -999}` (valid exit via `2→9→10`) | `85.0` |

#### Walkthrough 2: `nextDate(int m, int d)` — Two-Level `V(G)`
In a non-leap `nextDate(m, d)` with 6 `if / else if` blocks (`D1..D6`), **Decision-Level `V(G) = 6 + 1 = 7` trunk paths** (`(0,15)` out-of-range, `(4,31)` 30-day overflow, `(2,29)` Feb overflow, `(3,15)` mid-month, `(6,30)` 30-day rollover, `(2,28)` Feb rollover, `(12,31)` New Year rollover). Splitting all `||` sub-conditions yields `P = 12` → **Condition-Level `V(G) = 13` independent paths**.

> 💡 **Coverage Guarantee of Basis Path Testing:** Executing all `V(G)` feasible basis paths guarantees **100% Statement Coverage (SC) and 100% Branch Coverage (BC)**—and when compound conditions (`&&`, `||`) are decomposed into binary nodes, it achieves **100% Branch/Condition Coverage (B/CC)** (matching JaCoCo 100% bytecode branch coverage). However, it does **not** guarantee All-Paths or strict avionics MC/DC.

---

### 7.5.4 Code Complexity & Maintainability Metrics (`v(G)`, `CogC`, `WMC`)

Monitored via SonarQube or IntelliJ `MetricsReloaded`, structural complexity metrics guide refactoring before methods become untestable:

| Metric | Definition | Industry Limit | Architectural Smell & Remedy |
| :--- | :--- | :---: | :--- |
| **`v(G)` Cyclomatic** | Linearly independent paths (`P + 1`) | **`≤ 10`** | Too many branches → **Extract Method** / Polymorphism |
| **`CogC` Cognitive** | Human comprehension load: adds incremental **nesting penalties** (`+1` per nesting level) and flow breaks | **`≤ 15`** | Deep **Arrow Anti-Pattern** nesting → Flatten with **Guard Clauses** (early `return`) |
| **`WMC`** | Weighted Methods per Class (`∑ v(G)`) | **`≤ 30–40`** | **God Class** (violates SRP) → **Extract Class** |
| **`OCavg` / `LOC`** | Average method complexity (`WMC / N`) / Physical lines | `≤ 3–5` / `≤ 30–50` | Identifies whether bloat is concentrated in hotspots or spread across the class |

**Why `v(G)` Alone Is Not Enough:**
A 3-level nested loop (`for` → `for` → `if`) in `sumPrimes(max)` has **`v(G) = 4`** and **`CogC = 1 + 2 + 3 = 6`**. A flat 3-case `switch` in `getSymbol(num)` also has **`v(G) = 4`**, yet its **`CogC = 1`** (6× lower human reading load!). Refactoring deeply nested `if-else` trees into flat **Guard Clauses** preserves `v(G)` while dramatically slashing `CogC`.

---

### 7.5.5 Mutation Testing ("Testing the Tests")

Traditional testing uses test suite `T` to evaluate program `P`. **Mutation Testing** reverses the lens: it injects single-point syntactic faults (**Mutants** `P`<sub>`1`</sub>`, P`<sub>`2`</sub>`, ...`) into `P` to measure the **fault-detection strength of test suite `T`**!
* **Killed Mutant:** At least one test `t ∈ T` produces `P(t) != P`<sub>`i`</sub>`(t)` (test fails red) → `T` caught the fault.
* **Survived Mutant:** All tests finish with `P(t) == P`<sub>`i`</sub>`(t)` (passes green) → `T` or its assertions are too weak!

![Mutation Testing Concept Workflow](../../img/ch07/mutation_testing_concept.svg)

*Figure 7.5.4: Mutation Testing workflow—spawning syntactic mutants from `P` to audit whether test suite `T` kills them or lets them survive.*

**Concrete Example (`getMax(x, y)`):** If `if (x > y)` is mutated to `P`<sub>`1`</sub>: `if (x < y)`, a symmetric test `t1 = (1, 1)` returns `1` on both `P` and `P`<sub>`1`</sub> (**Survived!**). Only an asymmetric test like `t2 = (5, 2)` (`P = 5` vs. `P`<sub>`1`</sub> `= 2`) kills `P`<sub>`1`</sub>.

**6 Core Mutation Operators (PITest Mutators):**

| Operator | PITest Mutator | Typical Mutation | Blind Spot Exposed |
| :---: | :--- | :--- | :--- |
| **ROR** | `ConditionalsBoundary` | `>` ↔ `>=`, `<` ↔ `<=` | Missing BVA On/Off boundary points |
| **COR** | `NegateConditionals` | `==` ↔ `!=`, `&&` ↔ `\|\|` | Weak branch / short-circuit tests |
| **AOR** | `MathMutator` | `+` ↔ `-`, `*` ↔ `/` | Symmetric inputs (`2 + 2` vs. `2 * 2`) |
| **INC** | `IncrementsMutator` | `i++` ↔ `i--`, `+=1` ↔ `-=1` | Loop step & counter updates |
| **RV** | `Primitive / EmptyReturns` | `return true` → `false`, `0` | **Assertion-free tests!** |
| **VMC** | `VoidMethodCallMutator` | Delete `save()`, `clear()` | Unverified state side effects |

**Two Theoretical Pillars & The 4-Stage RIPR Fault Model:**
Why do single-point First-Order Mutants suffice?
1. **Competent Programmer Hypothesis (DeMillo, 1978):** Skilled engineers write code close to correct in AST space; real residual bugs are small slips (`<=` vs. `<`, `&&` vs. `||`).
2. **Coupling Effect Hypothesis (Offutt, 1992):** Complex higher-order faults couple to first-order faults—a suite killing 100% of First-Order Mutants empirically kills **> 99.5%** of 2nd- and 3rd-order mutants!

To kill a mutant, a test must complete all **4 stages of the RIPR Chain**:
1. **R — Reachability:** Execution reaches the mutated line (`NO_COVERAGE` if unreached).
2. **I — Infection (Weak Mutation):** Mutated execution alters internal program state relative to `P`.
3. **P — Propagation:** Infected internal state propagates to the final return value/output without being overwritten.
4. **R — Revealability (Strong Mutation):** A test assertion (`assertEquals`) explicitly inspects that output and fails!

**Mutation Score & Equivalent Mutants:**
> **`MS = K / (M - E)`**  *(where `K` = Killed, `M` = Total Mutants, `E` = Equivalent Mutants)*

An **Equivalent Mutant (`E`)** differs syntactically from `P` yet is **100% semantically identical for all possible inputs** (e.g., changing `if (x > max) max = x;` to `if (x >= max) max = x;` when returning the maximum *value*, or `if (i == 10) break;` to `if (i >= 10) break;` in a `0`-up `i++` loop). Because equivalence detection is theoretically undecidable (Halting Problem), industry applies a **5-layer defense**: (1) Selective Mutation (`PITest DEFAULTS`), (2) **Trivial Compiler Equivalence (TCE)** comparing optimized bytecode (auto-prunes 30%–40%), (3) Static Filtering (skip logging/getters), (4) Pragmatic targets (**75%–85% MS**), and (5) LLM semantic triage.

#### Walkthrough 1: Array Max Index `p(a)` (`MS: 66.7% → 100%`)
For `p(a)` returning the **index `r`** of the max element in a 3-element array (`for i in [1, 2]: if a[i] > a[r]: r = i`), consider 4 mutants: `P`<sub>`1`</sub> (`[0,1,2]`), `P`<sub>`2`</sub> (`i > a[r]`), `P`<sub>`3`</sub> (`>=`), and `P`<sub>`4`</sub> (`True`).
* `P`<sub>`1`</sub> is **Equivalent (`E = 1`)** since `a[0] > a[0]` is always `False`.
* Initial suite `t1=[1,2,3]` (kills `P`<sub>`2`</sub>), `t2=[1,2,1]` (kills `P`<sub>`4`</sub>), `t3=[3,1,2]` leaves `P`<sub>`3`</sub> alive (`MS = 2 / (4 - 1) = 66.7%`).
* Adding duplicate-max **`t4 = [2, 2, 1]`** causes `P` to return `0` while `P`<sub>`3`</sub> returns `1` → **Killed! `MS = 3 / 3 = 100%`**.

#### Walkthrough 2: 5-Mutant Hunting Matrix (`func(X, Y)`) & `BinarySearch` Loop Mutants
For `func(X, Y)` with 5 non-equivalent mutants (`P`<sub>`1`</sub>: `X >= 10`, `P`<sub>`2`</sub>: `&& → ||`, `P`<sub>`3`</sub>: `<= 2`, `P`<sub>`4`</sub>: `Y >= 10`, `P`<sub>`5`</sub>: `X = 4`), initial suite `{(12,1), (6,5), (7,11)}` kills only `P`<sub>`2`</sub> and `P`<sub>`5`</sub> (`MS = 2/5 = 40%`). Adding three exact boundary inputs—`t4 = (10, 1)` (kills `P`<sub>`1`</sub>), `t5 = (8, 6)` (kills `P`<sub>`3`</sub>), and `t6 = (7, 10)` (kills `P`<sub>`4`</sub>)—raises `MS` to **100%**.

Similarly, in `BinarySearch` (`while (left <= right)`):
* Killing `bs02` (`while (left < right)`) requires an input that narrows down to the 1-element window `left == right` (e.g., `search(2, [0, 1, 2])` or `search(1, [1])`).
* Killing `bs03` (`while (left >= right)`) requires an array of length `≥ 2` (e.g., `search(1, [0, 1, 2])` where `0 >= 2` is immediately `False`).

In Java CI pipelines, **PITest** (`mvn test-compile org.pitest:pitest-maven:mutationCoverage`) mutates JVM bytecode in memory and classifies each line as `KILLED` (green), `SURVIVED` (light red), `NO_COVERAGE` (dark red), or `TIMED_OUT`.

![PITest Bytecode Mutation Coverage Report](../../img/ch07/pitest_triangle_code.png)

*Figure 7.5.5: Industrial PITest mutation coverage report highlighting killed mutants (green) versus surviving boundary mutants (red).*

---

## 7.6 Conceptual Synthesis, Self-Assessment & References

### 7.6.1 End-to-End Chapter 7 Testing Synthesis Matrix

| Section & Technique | Primary Target | Core Mathematical / Engineering Metric | Best-Fit Industrial Tooling |
| :--- | :--- | :--- | :--- |
| **7.1 Foundations & Oracles** | Risk strategy, V&V, AI Oracles | `1:10:100` cost curve; `S ∩ P ∩ T` | JUnit 5, RAG/LLM Judges |
| **7.2 Static Inspection** | SRS, UML, Source Code, Security | `200–400 LOC/hr` (Fagan); ~70% early defect removal | Checkstyle, PMD, SpotBugs, SonarQube, Semgrep |
| **7.3 Black-Box BVA & EP** | Range boundaries & input partitions | `4n+1`, `6n+1`, `5`<sup>`n`</sup>, `7`<sup>`n`</sup>; Single Invalid Rule | JUnit 5 `@ParameterizedTest`, `@CsvSource`, `assertAll` |
| **7.4 Pairwise, State & PBT** | Multi-factor configs, FSMs, infinite domains | 2-way All-Pairs; `0-Switch` / `1-Switch`; Shrinking | `AllPairs4J`, `PICT`, `ACTS`, `jqwik`, `@Nested` |
| **7.5 White-Box & Mutation** | CFG paths, boolean logic, test-suite quality | `MC/DC (n+1)`; `V(G) = E-N+2 = P+1`; `CogC`; `MS = K/(M-E)` | JaCoCo, SonarQube, `MetricsReloaded`, PITest |

---

### 7.6.2 Comprehensive Conceptual Review: 8 Fill-in-the-Blank Quizzes

```text
Word Bank:
[ Pesticide Paradox ]     [ Metamorphic Testing ]
[ Fagan Inspection ]      [ Single Fault Assumption ]
[ Pairwise (All-Pairs) ]  [ MC/DC (n + 1) ]
[ Cyclomatic Complexity V(G) ]  [ Equivalent Mutants ]
```

1. Repeating the exact same static test cases build after build eventually stops discovering new defects—a phenomenon known in ISTQB as the **[ Pesticide Paradox ]**.
2. In AI vision, search engines, and LLMs where no single ground-truth answer exists (the Test Oracle Problem), **[ Metamorphic Testing ]** verifies invariant relationships `R(f(x), f(x'))` across controlled input transformations `x → x'`.
3. Introduced at IBM in 1976, a formal **[ Fagan Inspection ]** follows 6 structured steps with an independent Reader and Moderator, inspecting code at `200–400 LOC/hr` without debating solutions during the meeting.
4. Both Independent BVA (`4n + 1`, `6n + 1`) and Weak Equivalence Partitioning rely on the **[ Single Fault Assumption ]**, varying one variable at a time while keeping other variables nominal or valid.
5. Based on NIST's finding that 67%–93% of bugs stem from 1-way or 2-way parameter interactions, **[ Pairwise (All-Pairs) ]** testing uses IPO + Greedy heuristics to cover all value pairs in a fraction of the Cartesian product.
6. Mandated by DO-178C Level A avionics standards, **[ MC/DC (n + 1) ]** proves that each atomic condition independently flips the decision outcome (Independence Pairs) in a linear minimum of `n + 1` test cases.
7. In McCabe's Basis Path Testing, **[ Cyclomatic Complexity V(G) ]** (`E - N + 2` or `P + 1`) defines the exact number of linearly independent basis paths that guarantee 100% Statement and Branch Coverage.
8. In Mutation Testing (`MS = K / (M - E)`), mutated programs whose input-output behavior is mathematically identical to the original program for all possible inputs are called **[ Equivalent Mutants ]**.

---

### 7.6.3 Classic Literature & Essential References

* **Myers, G. J., Sandler, C., & Badgett, T. (2011).** *The Art of Software Testing* (3rd ed.). Wiley. *(Foundational classic on testing psychology, BVA, EP, and logic coverage).*
* **Jorgensen, P. C., & DeVries, B. (2021).** *Software Testing: A Craftsman's Approach* (5th ed.). CRC Press. *(Comprehensive mathematical treatment of BVA, EP, Triangle/NextDate, and CFG path testing).*
* **Ammann, P., & Offutt, J. (2016).** *Introduction to Software Testing* (2nd ed.). Cambridge University Press. *(Definitive textbook on RIPR, MC/DC, logic coverage, and Mutation Testing).*
* **McCabe, T. J. (1976).** "A Complexity Measure." *IEEE Transactions on Software Engineering*, SE-2(4), 308–320. *(Original paper introducing Cyclomatic Complexity `V(G)` and Basis Path Testing).*
* **Fagan, M. E. (1976).** "Design and Code Inspections to Reduce Errors in Program Development." *IBM Systems Journal*, 15(3), 182–211.
* **Kuhn, D. R., Wallace, D. R., & Gallo, A. M. (2004).** "Software Fault Interactions and Implications for Software Testing." *IEEE TSE*, 30(6), 418–421. *(Empirical NIST proof of 2-way Pairwise testing).*
* **ISTQB (2023).** *Certified Tester Foundation Level (CTFL) Syllabus v4.0* & **IEEE Std 1028-2008** *(Standard for Software Reviews and Audits)*.

---

## Appendix: Complete Solutions to All CCQs (1–5) & Case Study Discussions

### A. Solutions to Concept Check Questions (CCQ 1 – CCQ 5)

| Question | Ans | Core Testing Principle / Formula & Detailed Engineering Rationale |
| :--- | :---: | :--- |
| **CCQ 1 (Sec 7.1)**<br>*Testing Principles & Shift-Left* | **B** | **Dijkstra's Axiom & Shift-Left Economics:** Testing can prove the **presence of defects, never their absence**, and catching defects early in requirements/design costs 10×–100× less than fixing them post-release. Option A contradicts Dijkstra; Option C confuses statement coverage with zero defects; Option D ignores customer validation (Principle 7). |
| **CCQ 2 (Sec 7.3)**<br>*BVA Formulas (`n = 4`)* | **B** | **Single-Fault BVA (`17` vs. `25`):** For `n = 4` independent inputs, **Independent Normal BVA** requires `4n + 1 = 4(4) + 1 = 17` cases, and **Independent Robust BVA** requires `6n + 1 = 6(4) + 1 = 25` cases. Option A omits the shared `+ 1` center point; Option C overcounts `norm`; Option D gives Worst-Case Cartesian `5`<sup>`4`</sup> `= 625` and `7`<sup>`4`</sup> `= 2,401`. |
| **CCQ 3 (Sec 7.4)**<br>*Pairwise Testing (`3`<sup>`10`</sup>)* | **B** | **NIST 2-Way Interaction Coverage:** Pairwise covers every value pair between any two parameters using IPO + Greedy heuristics, catching 67%–93% of interaction bugs in ~15–20 tests instead of `59,049`. Pairwise still requires Oracles (ruling out C) and tests 2-way interactions rather than 1-way single-fault BVA (ruling out D). |
| **CCQ 4 (Sec 7.5)**<br>*CC vs. BC Paradox* | **B** | **100% Condition Coverage, 50% Branch Coverage:** Under non-short-circuit evaluation of `if (A && B)`, Test 1 `(T, F)` and Test 2 `(F, T)` exercise both `T` and `F` for `A` and `B` (**100% CC**), yet `A && B` evaluates to **`False` both times**—never entering the `True` branch (**50% BC**). |
| **CCQ 5 (Sec 7.5)**<br>*Avionics MC/DC vs. MCC (`n = 4`)* | **B** | **Linear `n + 1` vs. Exponential `2`<sup>`n`</sup>:** Under DO-178C Level A, **MC/DC** shares baseline rows across `n` independence pairs, requiring a minimum of **`n + 1 = 5`** test cases, whereas exhaustive **MCC** requires the full truth table of **`2`<sup>`4`</sup> `= 16`** test cases. |

---

### B. Solution to FoodExpress Delivery Fee Engine Case Study (Sec 7.4 Follow-Up)

* **Domain Factors (`3 × 3 × 2 × 2 = 36` Strong EP combinations):** `subtotal` (`100..299`, `300..799`, `800..10000`), `distanceKm` (`1..3`, `4..8`, `9..15`), `memberTier` (`NONE`, `VIP`), and `isRainyPeak` (`false`, `true`), subject to a `NT$ 250` cap.
* **Task 1 — Pairwise Compression (`36 → 9` Tests, 75% Reduction) & Oracle:**
  * **Lower Bound:** The two largest factors are `subtotal (3) × distanceKm (3) = 9` rows.
  * **9-Row Pairwise Matrix:** `(200,2,NONE,F→$60)`, `(200,5,VIP,T→$88)`, `(200,10,NONE,T→$180)`, `(500,2,VIP,T→$24)`, `(500,5,NONE,F→$55)`, `(500,10,VIP,F→$72)`, `(1200,2,NONE,T→$30)`, `(1200,5,NONE,T→$50)`, `(1200,10,VIP,F→$72)`.
  * **2-Stage Oracle:** Generate the 9 input tuples via `AllPairs4J`, then populate exact expected fees in JUnit 5 `@CsvSource`.
* **Task 2 — 3 Universal `jqwik` Property-Based Invariants:**
  1. **P1 (Global Clamp):** `0 <= calcFee(sub, d, m, r) <= 250` for all valid tuples.
  2. **P2 (Subtotal & VIP Monotonicity):** `calcFee(sub + 1, d, m, r) <= calcFee(sub, d, m, r)` and `calcFee(sub, d, VIP, r) <= calcFee(sub, d, NONE, r)`.
  3. **P3 (Distance & Rain Surge Non-Decreasing):** `calcFee(sub, d + 1, m, r) >= calcFee(sub, d, m, r)` and `calcFee(sub, d, m, true) >= calcFee(sub, d, m, false)`.

---

### C. Solution to Basis Path Coverage Think-First Discussion (Sec 7.5)

* **Question:** Under McCabe's Basis Path Testing—with compound conditions decomposed into binary predicate nodes and all `V(G)` feasible basis paths executed—which White-Box Coverage criterion is guaranteed?
* **Answer:** **100% Branch Coverage (BC) + Decomposed Condition Coverage (B/CC)** (equivalent to **JaCoCo 100% Bytecode Branch Coverage**).
* **Rationale:**
  * Because the `V(G)` linearly independent paths span the CFG edge space, every directed edge (every `True/False` branch) and every node (every statement) is executed at least once (**100% SC + 100% BC**).
  * Splitting `&&` / `||` into separate binary nodes turns each atomic condition's `T/F` exit into an independent CFG edge (**100% B/CC**).
  * It does **not** guarantee **All-Paths** (two sequential `if`s have `V(G) = 3` vs. `4` total paths) and does **not** enforce **MC/DC**'s strict independence pairs.
