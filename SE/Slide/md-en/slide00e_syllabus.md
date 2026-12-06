---
marp: true
theme: syllabus-theme
_class: lead
paginate: true
header: 'Advanced Software Engineering | Course Syllabus & Roadmap'
footer: '[Prof. Nien-Lin Hsueh](https://nlhsueh.github.io/teach/) · [Software Engineering](../../index.html#en) <span class="footer-nav-group"><a class="footer-ch-nav" href="slide01e_intro.html" title="Next Chapter: Ch 01 Introduction" aria-label="Next Chapter: Ch 01 Introduction">›</a></span>'
---

# Software Engineering

### Course Syllabus & Roadmap — Fall 2026 (115-1)

<div style="margin-top: 24px; text-align: center;">

<strong>Graduate Seminar (進階軟體工程)</strong>  
Instructor: Prof. Nien-Lin Hsueh (薛念林 教授)  
Department of Information Engineering and Computer Science · Feng Chia University

</div>

---
<!-- header: '1. Course Overview & Learning Objectives' -->
## Course Overview & Philosophy

- **Core Methodologies & The Impact of AI:**
  - Master **foundational software engineering methodologies** across the complete lifecycle (specification, architecture, validation, evolution).
  - Explore how **Generative & Agentic AI** fundamentally impacts and reshapes every software activity.
- **Graduate-Level Pedagogy: Research & Empirical Practice:**
  - **Scholarly Exploration:** Investigate cutting-edge research topics and empirical studies through **paper presentations and panel discussions**.
  - **Hands-on Experimentation:** Experience software development directly through **practical implementation and empirical experiments**.
- **Key Course Attributes:**
  - **Target Audience:** Graduate students and motivated senior undergraduates.
  - **Language of Instruction:** English-friendly / bilingual materials.
  - **Interactive Pedagogy:** Concept Check Questions (CCQ) with real-time polling, architectural critiques, and collaborative discussions.

---
## Course Learning Objectives (CLOs)

- **1. Master Core SE Disciplines:**
  - Understand lifecycles, requirements, OO modeling, and architecture.
- **2. Quality-First & Empirical Mindset:**
  - Internalize testing (black-box, white-box), CI/CD, and experiments.
- **3. Responsible & Rigorous AI Integration:**
  - Steer AI coding agents, validate generated code, and mitigate technical debt.
- **4. Scholarly & Professional Communication:**
  - Deconstruct peer-reviewed literature, run panels, and deliver post-mortems.

---
<!-- header: '2. Curriculum Roadmap & Grading' -->
## Curriculum Roadmap: Five Core Modules

- <strong>Module 1: Foundations (Week 1)</strong> — 1968 Software Crisis to Modern SE.
- <strong>Module 2: Processes & Requirements (Weeks 2–4)</strong> — Agile, Scrum, DevOps, Spec-Driven AI.
- <strong>Module 3: Design & Modeling (Weeks 5–9)</strong> — SOLID, Patterns, UML, Architecture, **Midterm**.
- <strong>Module 4: QA & Testing (Weeks 10–13)</strong> — Black/white box, coverage, quality models.
- <strong>Module 5: Empirical SE & Capstone (Weeks 14–16)</strong> — Controlled experiments, demos & panels.

> ⚠️ <strong>Week 3 (09/28) & Week 7 (10/26): National Holidays (No class)</strong>

---
## Grading Scheme

- <strong>25% — Midterm Exam (Nov. 2nd)</strong>
  - Part I Evaluation (Core principles & software design)
- <strong>25% — Final Exam (Dec. 7th)</strong>
  - Part II Evaluation (Testing, QA models & empirical methods)
- **20% — Attendance & In-Class Engagement**
  - Active presence, live CCQ polling, discussions & Q&A
- **30% — Final Capstone Project**
  - Execution of Track 1 (Panel), Track 2 (Prototype), or Track 3 (Experiment)

---
<!-- header: '3. Capstone Project Tracks & Examples' -->
## Final Capstone Project: Three Flexible Tracks

- **Team Collaboration:** Teams of **2~4 members** (presentation time: ~25 min/person).
- **Track 1: Academic Paper Panel Discussion**
  - Unified theme panel presenting top papers (*ICSE, FSE, ASE, TSE, TOSEM*).
  - Student moderator synthesizes trade-offs and leads audience Q&A.
- **Track 2: Software System Prototype & Post-Mortem**
  - Live vertical-slice demo + in-depth SE post-mortem (Requirements, Design, UX, Testing & CI/CD).
- **Track 3: Empirical Software Engineering Experiment**
  - Scientific benchmark (RQ<sub>1</sub>, RQ<sub>2</sub>), statistical telemetry, and replication package.

---
## Track 1: Academic Paper Panel — How It Works

- **What is an Academic Paper Panel?**
  - Similar to paper presentations, but with a **unified theme and strong narrative coherence**.
  - Four panelists present four related papers (*ICSE, FSE, ASE, TSE, TOSEM*).
  - A **Student Moderator** opens with a theme overview, connects the presentations, provides a final synthesis, and leads audience Q&A.
- <strong>Theme Example: "Security & Trust in Generative AI Code Assistants"</strong>
  - **Moderator Intro:** Why AI code security matters to enterprise systems.
  - **Panelist 1 (*ICSE*):** Prevalence and taxonomy of CWE flaws in Copilot code.
  - **Panelist 2 (*FSE*):** Automated hallucination detection in generated tests.
  - **Panelist 3 (*ASE*):** Developer over-reliance & cognitive bias in AI code reviews.
  - **Panelist 4 (*TOSEM*):** Code licensing contamination and privacy leakages.
  - **Moderator Synthesis & Q&A:** Synthesizing trade-offs and moderating class debate.

---
<!-- _class: title-image-slide -->

## Track 1: Academic Paper Panel — Visual Setup & Flow

<div class="image-wrapper">
  <img src="../../img/syllabus_panel_discussion.jpg" alt="Academic Paper Panel Discussion Setup" />
</div>

---

## Track 2: System Prototype & Post-Mortem — Examples

- <strong>System Example: "Smart Food Ordering & Real-Time Delivery Service"</strong>
  - **Thin Vertical Slice:**
    - Customer cart & order placement → Real-time kitchen dispatch webhook → Driver location tracking simulation → Order fulfillment status (secondary billing, reviews, and catalog mocked).
  - **Engineering Rigor:**
    - **Clean Architecture:** Strict separation between Domain entities, Use Cases, and Web/DB adapters.
    - **Event-Driven & Async:** Message queues for order events, schema validation with Pydantic/Zod.
    - **Automated CI/CD & Testing:** Dockerized testing environment with >85% unit and integration test coverage.
  - **SE Post-Mortem Presentation:**
    - Live vertical-slice demo, followed by an in-depth engineering post-mortem:
    - Concurrency bottlenecks, AI coding logs, prompt reproducibility, and architectural trade-offs.

---
<!-- header: '4. Track II: Oral Presentation Guide' -->
## Track II Oral Presentation: Beyond Features to SE Rigor

> 🎯 <strong>Core Principle:</strong> Do <strong>not</strong> spend your entire talk demoing UI features. Reserve <strong>~30–35%</strong> for a live demo and <strong>~65–70%</strong> for how you engineered, verified, and reflected on the system.

<div class="two-columns compact-grid">
<div class="card">

<h3>🖥️ 1. Live Demo &amp; Engineering Process</h3>
<ul>
  <li><strong>Mandatory Live Demo (Ch 08):</strong> Run a live end-to-end vertical slice covering both normal flows and <strong>error/edge recovery</strong> (prepare a backup video).</li>
  <li><strong>Requirements Elicitation (Ch 03):</strong> Explain how you gathered pain points (interviews, personas, use cases) and defined measurable <strong>NFRs</strong>.</li>
  <li><strong>Design &amp; Development (Ch 02, 04, 05):</strong> Walk through architecture choices, UML models, SOLID/patterns, and your development workflow (staged Git history is an optional bonus).</li>
</ul>

</div>
<div class="card">

<h3>🧪 2. Testing, UX Check &amp; AI Defense</h3>
<ul>
  <li><strong>Testing Rigor (Ch 07, 08):</strong> Highlight <strong>Boundary Value Analysis (BVA)</strong>, <strong>Equivalence Partitioning (EP)</strong>, <strong>Property-Based Testing (PBT)</strong>, and Integration/E2E tests.</li>
  <li><strong>UX Ingenuity &amp; Audit (Ch 06):</strong> Showcase key interaction designs (and <strong>UX4AI</strong>) plus results from a <strong>Nielsen Heuristic</strong> check.</li>
  <li><strong>AI Reflection &amp; Oral Q&amp;A (Ch 01–08):</strong> Share how specs guided AI, ≥ 2 <strong>AI-flaw → human-fix</strong> cases (no full chat dumps), and expect live probing on your code &amp; trade-offs.</li>
</ul>

</div>
</div>

<!--
This slide defines the oral presentation expectations for Track II (Software System Prototype & Post-Mortem). Graduate and senior engineering teams often fall into the trap of treating a capstone presentation as a product pitch consisting solely of UI walkthroughs. Instead, the evaluation centers on visible software engineering discipline across all eight chapters. A balanced talk allocates roughly one-third of the time to a live, resilient vertical-slice demonstration (including failure/edge cases) and two-thirds to engineering methodology: requirement elicitation traceability, architectural and modeling decisions, structured verification using BVA, EP, and Property-Based Testing, usability inspection, honest post-mortems of AI coding assistants, and how structured SE workflows improved reliability compared to ad-hoc coding.
-->

---
<!-- header: '5. Track II: Written Report Specification' -->
## Track II Written Report: Required Structure & Artifacts

<table class="report-table">
  <thead>
    <tr>
      <th style="width: 24%;">Report Chapter</th>
      <th style="width: 14%;">Course Link</th>
      <th style="width: 62%;">Required Specifications, Diagrams &amp; Evidence</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. Intro &amp; SE Process</strong></td>
      <td>Ch 01, 02</td>
      <td>Problem scope, team role matrix, process model (Agile/Spec-Driven), <strong>ISO/IEC 25010</strong> targets (<em>Bonus: staged Git history timeline</em>).</td>
    </tr>
    <tr>
      <td><strong>2. Functional &amp; NFR Spec (SRS)</strong></td>
      <td>Ch 03, 04</td>
      <td>Elicitation summary, Stakeholder Personas, <strong>UML Use Case Diagram &amp; Specs</strong>, numbered Functional Reqs, and measurable <strong>NFRs</strong> (latency, security).</td>
    </tr>
    <tr>
      <td><strong>3. System Design Spec (SDD)</strong></td>
      <td>Ch 04, 05</td>
      <td>Architecture diagram + <strong>ADRs</strong>, <strong>UML Class / Sequence / State / Activity Diagrams</strong>, <strong>ERD / Schema</strong>, SOLID / Design Patterns &amp; API contracts.</td>
    </tr>
    <tr>
      <td><strong>4. UX Design &amp; Audit</strong></td>
      <td>Ch 06</td>
      <td>User flows &amp; wireframes, Tidwell patterns / <strong>UX4AI</strong> safeguards, plus a <strong>Nielsen 10 Heuristics Audit</strong> table (Severity 0–4 &amp; fixes applied).</td>
    </tr>
    <tr>
      <td><strong>5. Test Design &amp; Test Cases</strong></td>
      <td>Ch 07, 08</td>
      <td>Static review findings; concrete <strong>Test Case Table</strong> (<strong>EP</strong>, <strong>BVA</strong>, <strong>Property-Based</strong> invariants); Integration tests (Stub/Mock/Fake), E2E &amp; <strong>RTM</strong>.</td>
    </tr>
    <tr>
      <td><strong>6. AI Reflection &amp; Lessons</strong></td>
      <td>Ch 01–08</td>
      <td><strong>No full chat logs needed:</strong> summarize spec/context constraints, ≥ 2 <strong>AI Failure → Human Fix</strong> cases (Before/After), and SE value vs. vibe coding.</td>
    </tr>
  </tbody>
</table>

<!--
This slide lays out the mandatory blueprint for the Track II written technical report, explicitly tying each report chapter back to the eight modules of the course. Rather than submitting user manuals or screenshots alone, teams must produce verifiable engineering artifacts: measurable functional and non-functional requirements (SRS), multi-view UML diagrams and architectural decision records (SDD), formal usability audit logs with severity ratings, structured test design tables demonstrating Equivalence Partitioning, Boundary Value Analysis, and Property-Based invariants, a Requirements Traceability Matrix (RTM), and an honest empirical reflection on Human-AI collaboration.
-->

---
<!-- header: '6. Ch 01–08 Checklist & Recommendations' -->
## Ch 01–08 Alignment Checklist & Key Recommendations

<div class="two-columns compact-grid">
<div class="card">

<h3>🔍 High-Value Artifacts Often Missed</h3>
<ul>
  <li><strong>Traceability Matrix (Ch 03):</strong> Include a simple table linking <code>Req ID → Design Module → Test Case ID</code> to prove nothing was forgotten.</li>
  <li><strong>ADRs &amp; Tech Debt Log (Ch 02, 05):</strong> Document 1–2 <strong>Architectural Decision Records</strong> (why X over Y), known AI/shortcut technical debt, and <em>(Bonus)</em> staged Git commits.</li>
  <li><strong>Ethics &amp; Dark Patterns Check (Ch 01, 06):</strong> Verify privacy protection, AI output disclaimers, and zero deceptive UI nudges.</li>
</ul>

</div>
<div class="card">

<h3>🛡️ Stronger Verification &amp; Team Clarity</h3>
<ul>
  <li><strong>Test Negative Paths &amp; Doubles (Ch 07, 08):</strong> Don't only test happy paths! Include invalid inputs, timeout/DB failures, and state what was <strong>Mocked/Stubbed</strong>.</li>
  <li><strong>Define PBT Invariants (Ch 07):</strong> State at least 1–2 <strong>domain invariants</strong> (e.g., cart total &ge; 0, idempotency, sort preservation) tested across random inputs.</li>
  <li><strong>Individual Ownership:</strong> Clearly list each member's engineering contribution across Spec, Design, UX, Coding, and Testing.</li>
</ul>

</div>
</div>

<div class="callout-tip">
  💡 <strong>Golden Rule for Grading:</strong> A clean vertical slice backed by solid SRS/SDD diagrams, explicit BVA/EP/PBT test cases, a UX heuristic check, and honest AI post-mortem outscores a bloated half-broken app with zero engineering discipline.
</div>

<!--
This closing Capstone guidance slide fills in practical software engineering checkpoints across all eight chapters that students frequently overlook. Specifically, it emphasizes end-to-end traceability via a compact Requirements Traceability Matrix (Chapter 3), documenting concrete Architectural Decision Records and Technical Debt (Chapters 2 and 5), auditing ethics and UX4AI reliability (Chapters 1 and 6), writing negative/failure-path test cases alongside explicit Property-Based Testing invariants and Test Doubles documentation (Chapters 7 and 8), and establishing transparent individual ownership across the team.
-->

---
<!-- header: '3. Capstone Project Tracks & Examples' -->
## Track 3: Empirical SE Experiment — Examples

- <strong>Study Example A: "Benchmarking Open-Source vs. Commercial Coding LLMs"</strong>
  - **Objective:** Controlled benchmark evaluating code correctness and security across models.
  - **Research Questions:**
    - RQ<sub>1</sub>: Do open-source models (e.g., DeepSeek-Coder, Llama-Code) inject higher rates of CWE flaws than GPT-4o on HumanEval-Security?
    - RQ<sub>2</sub>: How does test-driven iterative prompting affect pass@k accuracy and token costs?
  - **Deliverables:** Curated benchmark datasets, automated evaluation scripts, and replication Docker repo.
- <strong>Study Example B: "Empirical Evaluation of Automated Program Repair (APR) in CI"</strong>
  - **Objective:** Measure real-world patch correctness vs. plausible test-overfitting across APR tools.
  - **Research Questions:**
    - RQ<sub>1</sub>: What percentage of LLM-generated bug fixes are semantically sound vs. merely overfitting?
    - RQ<sub>2</sub>: How does token context window depth impact multi-file bug repair success?
  - **Deliverables:** Defects4J benchmark replication suite, execution telemetry logs, and threat analysis.

---
<!-- header: '7. AI Policy, Resources & Week 1' -->
## Academic Integrity & Generative AI Policy

- **Generative AI is Welcomed, but Must Be Steered Responsibly:**
  - Actively leverage modern AI tools (Claude, Cursor, ChatGPT, Copilot).
- **Rule of Transparency:**
  - Summarize how specs constrained AI and show ≥ 2 **AI-mistake → human-fix** cases in your report (no need to paste full chat logs; staged Git history is an optional bonus).
- **The "Accountability" Rule:**
  - **You are 100% responsible** for correctness, security, and architectural integrity.
  - Blindly accepting hallucinated code or fabricated citations results in severe penalties.
- **Strict Prohibition of Plagiarism:**
  - Uncredited copying of external code, text, or papers is strictly prohibited.

---
## References & Recommended Resources

<div class="two-columns">
<div class="card">

### 📚 Core Academic References
- Ian Sommerville, *Software Engineering*, 10th Ed. (Pearson)
- Robert C. Martin, *Clean Architecture* (Prentice Hall)
- Selected research papers from *ACM/IEEE ICSE, IEEE TSE, ACM TOSEM*

</div>
<div class="card">

### 🛠️ Digital Toolchains
- **Version Control & CI/CD:** GitHub, GitHub Actions, Docker.
- **Interactive Polling:** NickEduPocket CCQ System (`nickedupocket`).
- **Slide Engine:** Marp Markdown Slide Engine.

</div>
</div>

<!--
Looking at Slide 11, here are our primary course resources and tools.

Our core textbook is Ian Sommerville's classic *Software Engineering*, 10th Edition. For software design, we also reference Uncle Bob's *Clean Architecture*.

We will also read selected papers from top-tier venues like ICSE, TSE, and TOSEM.

For our digital toolchains:
All project collaboration and CI/CD pipelines will use GitHub, GitHub Actions, and Docker.
For live classroom polling, we use our own NickEduPocket CCQ system.
And all slides and handouts are built with the Marp Markdown Slide Engine.

Now, let's examine how our course materials are structured and co-created on Slide 12.
-->
---
## Course Materials Architecture & Progressive Evolution

- **Three-Pillar Learning Materials Architecture:**
  - **1. In-Depth Lecture Notes:** Markdown & A4 PDFs for foundational rigor and deep dives.
  - **2. 16:9 Visual Slide Decks:** High-level conceptual diagrams and classroom flow.
  - **3. Real-Time Interactive CCQs:** Micro-assessments with instant mobile QR polling.
- **Human-in-the-Loop AI Collaboration:**
  - Pedagogical design led by instructor; AI assists with scenario synthesis and bilingual polishing.
- **Progressive Updates:** Materials are updated weekly alongside class pacing.

<!--
Now, let's move to Slide 12: Course Materials Architecture and how our learning resources are built.

Our course materials are built around three interconnected pillars:
First, in-depth lecture notes in both Markdown and formatted A4 PDFs, covering comprehensive theories, engineering context, and case studies.
Second, visual 16:9 presentation slides formatted with Marp for our classroom lectures and high-level reviews.
Third, real-time interactive Concept Check Questions—or CCQs—integrated with QR codes and our NickEduPocket cloud platform for live classroom polling.

Here is an essential note on how these materials are made: in the true spirit of modern software engineering, portions of these lecture materials are co-created through human-AI collaboration between the instructor and generative AI models like Gemini and Claude.
The instructor directs the syllabus structure, designs the pedagogical trajectory, and rigorously validates technical accuracy, while AI tools assist with drafting, synthesizing rich scenarios, and bilingual polishing.

Finally, please note that this repository is a living, evolving project! The materials are not completely finalized at the start of the semester.
Instead, lecture notes, slides, and exercise sets will be rolled out and updated progressively week by week to align with our classroom discussions.
If you spot any typos or have suggestions for improvements, please feel free to let me know—your input will directly improve the materials for everyone!

Let's now look at your action items for Week 1 on Slide 13.
-->
---
## Getting Started & Action Items for Week 1

- **Immediate Next Steps:**
  - 1. Review the Three Capstone Tracks (Panel, Prototype, Experiment).
  - 2. Brainstorm topics and start reaching out to teammates (teams of ~4).
  - 3. Bring your laptop/mobile device to class for interactive CCQ polls.
- **Course Inquiries & Office Hours:**
  - **Instructor:** Prof. Nien-Lin Hsueh (薛念林 教授)
  - **Office:** Dept. of Information Engineering & Computer Science
  - **Contact:** Via course LMS or email

<!--
Here are your immediate action items for this week:

First, review the three Capstone tracks with your classmates and decide which track fits your interests.

Second, begin team formation. Target teams of approximately four members and start discussing topics.

Third, bring your laptop, tablet, or smartphone to every class so you can participate in our interactive CCQ polls.

Finally, my door is always open. You can find me in the Department of Information Engineering and Computer Science, or reach out by email or the course LMS.

Let's wrap up on our final slide!
-->
---
<!-- _class: lead -->

# Questions & Discussion

### Welcome to Advanced Software Engineering!

<div style="margin-top: 20px; font-size: 0.95em; color: #475569; text-align: center;">

Let's build reliable, elegant, and impactful software systems together.

</div>

<!--
And that brings us to the end of our course syllabus presentation!

Does anyone have any questions regarding the grading scheme, the project tracks, or teaming rules? Please feel free to ask now!

Once again, welcome to Advanced Software Engineering. I am excited to work with you this semester.

Let's build reliable, elegant, and impactful software systems together.

Thank you everyone, and let's dive into Chapter 1!
-->

<script>
(function() {
  function initHeaderDropdown() {
    const sections = [];
    const seenTitles = new Set();
    const slideSections = document.querySelectorAll('section[id]');

    slideSections.forEach(sec => {
      const header = sec.querySelector('header');
      if (!header) return;
      let title = header.textContent.trim().replace(/^[◄◀]\s*/, '').replace(/\s*[►▶]$/, '').trim();
      if (!title || seenTitles.has(title)) return;
      seenTitles.add(title);
      sections.push({ id: sec.id, title: title });
    });

    if (sections.length === 0) return;

    const allTitles = sections.map(s => s.title).join('');
    const isEn = !/[\u4e00-\u9fa5]/.test(allTitles);
    const txtOutline = isEn ? '📑 Syllabus Sections' : '📑 課程綱要目錄';
    const txtTitleTooltip = isEn ? 'Click to pin or hover to view sections' : '點擊固定或懸停查看目錄';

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
        if (!wasOpen) wrapper.classList.add('is-open');
      });

      const dropdown = document.createElement('div');
      dropdown.className = 'nav-dropdown';
      dropdown.addEventListener('click', function(e) { e.stopPropagation(); });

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

      let title = header.textContent.trim().replace(/^[◄◀]\s*/, '').replace(/\s*[►▶]$/, '').trim();
      if (!title) return;

      header.innerHTML = '';
      header.appendChild(createLangSwitchBtn(sec.id));
      header.appendChild(createDropdownWrapper(title));
    });
  }

  function initNumberQuickJump() {
    let inputBuffer = '';
    let timer = null;
    let hud = null;
    const slideSections = document.querySelectorAll('section[id]');
    let hasZh = false;
    slideSections.forEach(s => { if (/[\u4e00-\u9fa5]/.test(s.textContent || '')) hasZh = true; });
    const isEn = !hasZh;

    function getOrCreateHud() {
      if (!hud) {
        hud = document.createElement('div');
        hud.id = 'slide-quick-jump-hud';
        (document.fullscreenElement || document.body).appendChild(hud);
      }
      const parent = document.fullscreenElement || document.body;
      if (hud.parentElement !== parent) parent.appendChild(hud);
      return hud;
    }

    function getTotalSlides() { return document.querySelectorAll('section[id]').length || 1; }

    function showHud() {
      const el = getOrCreateHud();
      const label = isEn ? 'Go to slide:' : '跳至頁碼:';
      const enterHint = isEn ? 'Enter ↵' : 'Enter 確認 ↵';
      el.innerHTML = '<span>🧭 ' + label + '</span> ' +
        '<strong style="color: #38bdf8; font-size: 20px; font-weight: 700; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; letter-spacing: 1px;">' + inputBuffer + '</strong> ' +
        '<span style="opacity: 0.6; font-size: 13px;">/ ' + getTotalSlides() + '</span> ' +
        '<span style="background: rgba(255,255,255,0.18); padding: 2px 7px; border-radius: 6px; font-size: 11px; margin-left: 2px; font-weight: 600;">' + enterHint + '</span>';
      el.style.display = 'flex';
      el.style.opacity = '1';
      if (timer) clearTimeout(timer);
      timer = setTimeout(clearInput, 2800);
    }

    function clearInput() {
      inputBuffer = '';
      if (timer) { clearTimeout(timer); timer = null; }
      if (hud) {
        hud.style.opacity = '0';
        setTimeout(() => { if (inputBuffer === '' && hud) hud.style.display = 'none'; }, 150);
      }
    }

    function jumpToSlide(num) {
      const target = Math.max(1, Math.min(num, getTotalSlides()));
      const targetHash = '#' + target;
      const el = getOrCreateHud();
      el.innerHTML = '<span style="color: #34d399; font-weight: 700; font-size: 15px;">' + (isEn ? '✓ Slide ' : '✓ 第 ') + target + (isEn ? '' : ' 頁') + '</span>';
      el.style.display = 'flex';
      el.style.opacity = '1';
      setTimeout(clearInput, 500);
      if (window.location.hash === targetHash) window.dispatchEvent(new HashChangeEvent('hashchange'));
      else window.location.hash = targetHash;
    }

    window.addEventListener('keydown', function(e) {
      const active = document.activeElement;
      if (active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA' || active.tagName === 'SELECT' || active.isContentEditable)) return;
      if (e.ctrlKey || e.altKey || e.metaKey) return;
      let digit = null;
      if (e.key >= '0' && e.key <= '9') digit = e.key;
      else if (/^(?:Digit|Numpad)([0-9])$/.test(e.key)) digit = e.key.replace(/^(?:Digit|Numpad)/, '');
      else if (/^(?:Digit|Numpad)([0-9])$/.test(e.code || '')) digit = (e.code || '').replace(/^(?:Digit|Numpad)/, '');
      if (digit !== null) { inputBuffer = (inputBuffer + digit).slice(-4); showHud(); return; }
      if ((e.key === 'Backspace' || e.code === 'Backspace') && inputBuffer.length > 0) {
        e.preventDefault(); e.stopPropagation();
        inputBuffer = inputBuffer.slice(0, -1);
        inputBuffer.length === 0 ? clearInput() : showHud();
        return;
      }
      if ((e.key === 'Escape' || e.code === 'Escape') && inputBuffer.length > 0) {
        e.preventDefault(); e.stopPropagation(); clearInput(); return;
      }
      if ((e.key === 'Enter' || e.code === 'Enter' || e.code === 'NumpadEnter') && inputBuffer.length > 0) {
        e.preventDefault(); e.stopPropagation();
        const targetPage = parseInt(inputBuffer, 10);
        !isNaN(targetPage) ? jumpToSlide(targetPage) : clearInput();
      }
    }, true);
  }

  function init() { initHeaderDropdown(); initNumberQuickJump(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
  setTimeout(init, 400);
})();
</script>

