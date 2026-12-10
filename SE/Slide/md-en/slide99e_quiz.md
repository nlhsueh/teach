---
marp: true
theme: quiz-theme
title: 'Software Engineering'
paginate: true
size: 16:9
footer: '[nlh·teach](https://nlhsueh.github.io/teach/) · [Software Engineering](../../index.html#en)'
---

<!-- _class: lead -->
<!-- _header: '' -->
<!-- _footer: '' -->
<!-- _paginate: false -->

# Software Engineering
## Comprehensive Self-Study Quiz Deck (Chapters 1–8)

> "Tell me and I forget, teach me and I may remember, involve me and I learn." — Benjamin Franklin

<div style="display: flex; justify-content: center; gap: 14px; margin-top: 24px;">
  <span class="quiz-tag" style="font-size: 14px; padding: 6px 16px;">📘 8 Core Chapters</span>
  <span class="quiz-tag" style="font-size: 14px; padding: 6px 16px;">🎯 55 Conceptual Questions</span>
  <span class="quiz-tag" style="font-size: 14px; padding: 6px 16px;">💡 Instant Answer Feedback</span>
  <span class="quiz-tag" style="font-size: 14px; padding: 6px 16px;">⚡ Self-Paced Learning</span>
</div>

<!--
Welcome to the Comprehensive Self-Study Quiz Deck for Advanced Software Engineering!

This slide deck consolidates all 55 conceptual check questions spanning Chapters 1 through 8 (Introduction, Process Models, Requirements, System Modeling, Design & Architecture, UX, and Software Testing I & II).

Unlike in-class live polling, this deck is engineered for self-paced mastery. When you click any choice in the HTML presentation, you will receive instant right-or-wrong verification accompanied by comprehensive explanations.

To summarize this slide, remember this key takeaway: Active self-testing is proven to accelerate conceptual retention and solidify software engineering mental models.
-->

---
<!-- header: 'SE Self-Study Quiz Deck ▾ | Master Table of Contents' -->

## Self-Study Knowledge Map & Chapter Navigation

> Select any chapter below to begin self-testing, or use the header dropdown above to jump to any specific question.

<div class="four-columns" style="margin-top: 10px; gap: 11px;">

<div class="card" style="padding: 10px 13px;">
  <h3 style="color: #0284c7; margin: 0 0 3px 0; font-size: 15.5px;">📘 Ch 1 · Intro</h3>
  <p style="font-size: 11.5px; color: #64748b; line-height: 1.35; margin: 0 0 6px 0;">Software crisis, IEEE definition, core activities, ISO 25010, ethics & AI.</p>
  <div style="display: flex; justify-content: space-between; align-items: center; font-size: 11.5px;">
    <strong>Q01–Q09 (9 Qs)</strong>
    <a href="#4" class="btn-primary" style="padding: 2px 10px; font-size: 11.5px;">Go ➔</a>
  </div>
</div>

<div class="card" style="padding: 10px 13px;">
  <h3 style="color: #0284c7; margin: 0 0 3px 0; font-size: 15.5px;">⚙️ Ch 2 · Process</h3>
  <p style="font-size: 11.5px; color: #64748b; line-height: 1.35; margin: 0 0 6px 0;">Waterfall, V-Model, Agile, Kanban WIP, Scrum, Tech Debt, TDD & CI/CD.</p>
  <div style="display: flex; justify-content: space-between; align-items: center; font-size: 11.5px;">
    <strong>Q10–Q23 (14 Qs)</strong>
    <a href="#14" class="btn-primary" style="padding: 2px 10px; font-size: 11.5px;">Go ➔</a>
  </div>
</div>

<div class="card" style="padding: 10px 13px;">
  <h3 style="color: #0284c7; margin: 0 0 3px 0; font-size: 15.5px;">📋 Ch 3 · Reqt Eng.</h3>
  <p style="font-size: 11.5px; color: #64748b; line-height: 1.35; margin: 0 0 6px 0;">User vs. System, NFR metrics, Ethnography, Use Cases & AI hallucinations.</p>
  <div style="display: flex; justify-content: space-between; align-items: center; font-size: 11.5px;">
    <strong>Q24–Q31 (8 Qs)</strong>
    <a href="#29" class="btn-primary" style="padding: 2px 10px; font-size: 11.5px;">Go ➔</a>
  </div>
</div>

<div class="card" style="padding: 10px 13px;">
  <h3 style="color: #0284c7; margin: 0 0 3px 0; font-size: 15.5px;">📐 Ch 4 · Modeling</h3>
  <p style="font-size: 11.5px; color: #64748b; line-height: 1.35; margin: 0 0 6px 0;">Perspectives, include/extend, Composition, BCE, Fork/Join & PlantUML.</p>
  <div style="display: flex; justify-content: space-between; align-items: center; font-size: 11.5px;">
    <strong>Q32–Q39 (8 Qs)</strong>
    <a href="#38" class="btn-primary" style="padding: 2px 10px; font-size: 11.5px;">Go ➔</a>
  </div>
</div>

<div class="card" style="padding: 10px 13px;">
  <h3 style="color: #0284c7; margin: 0 0 3px 0; font-size: 15.5px;">🏛️ Ch 5 · Design</h3>
  <p style="font-size: 11.5px; color: #64748b; line-height: 1.35; margin: 0 0 6px 0;">Cohesion & Coupling, Microservices, DbC & Component UML, OCP, Polyglot DBs.</p>
  <div style="display: flex; justify-content: space-between; align-items: center; font-size: 11.5px;">
    <strong>Q40–Q44 (5 Qs)</strong>
    <a href="#47" class="btn-primary" style="padding: 2px 10px; font-size: 11.5px;">Go ➔</a>
  </div>
</div>

<div class="card" style="padding: 10px 13px;">
  <h3 style="color: #0284c7; margin: 0 0 3px 0; font-size: 15.5px;">🎨 Ch 6 · UX & HCI</h3>
  <p style="font-size: 11.5px; color: #64748b; line-height: 1.35; margin: 0 0 6px 0;">Affordances vs. Signifiers, Nielsen NS05 Error Prevention & UX4AI HITL.</p>
  <div style="display: flex; justify-content: space-between; align-items: center; font-size: 11.5px;">
    <strong>Q45–Q47 (3 Qs)</strong>
    <a href="#53" class="btn-primary" style="padding: 2px 10px; font-size: 11.5px;">Go ➔</a>
  </div>
</div>

<div class="card" style="padding: 10px 13px;">
  <h3 style="color: #0284c7; margin: 0 0 3px 0; font-size: 15.5px;">🧪 Ch 7 · Testing I</h3>
  <p style="font-size: 11.5px; color: #64748b; line-height: 1.35; margin: 0 0 6px 0;">Dijkstra Axiom, BVA formulas, Pairwise, Condition/Branch & MC/DC.</p>
  <div style="display: flex; justify-content: space-between; align-items: center; font-size: 11.5px;">
    <strong>Q48–Q52 (5 Qs)</strong>
    <a href="#57" class="btn-primary" style="padding: 2px 10px; font-size: 11.5px;">Go ➔</a>
  </div>
</div>

<div class="card" style="padding: 10px 13px;">
  <h3 style="color: #0284c7; margin: 0 0 3px 0; font-size: 15.5px;">🔗 Ch 8 · Testing II</h3>
  <p style="font-size: 11.5px; color: #64748b; line-height: 1.35; margin: 0 0 6px 0;">Top-Down integration & stubs, over-mocking blind spots & RTO/RPO.</p>
  <div style="display: flex; justify-content: space-between; align-items: center; font-size: 11.5px;">
    <strong>Q53–Q55 (3 Qs)</strong>
    <a href="#63" class="btn-primary" style="padding: 2px 10px; font-size: 11.5px;">Go ➔</a>
  </div>
</div>

</div>

<!--
Master navigation map spanning all 55 conceptual check questions across Chapters 1 through 8. Proceed sequentially or jump to any chapter using the cards or the top-right header dropdown.
-->
---
<!-- _class: lead -->
<!-- header: 'Ch 1. Introduction | Overview ▾' -->

# **Chapter 1. Introduction to Software Engineering**
## Foundations, Complexity, Professional Ethics & AI Impact

> "The first false assumption: All programmers are created equal. The second: More programmers will make it faster." — *Fred Brooks*

<div style="margin-top: 20px;">
  <span class="quiz-tag" style="font-size: 14px; padding: 6px 16px;">🎯 9 Questions (Q01 – Q09)</span>
</div>

<!--
Entering Chapter 1. Introduction to Software Engineering.

This section challenges your grasp on the fundamental principles introduced in this chapter.

Read each scenario carefully, make your selection, and review the detailed rationale.

To summarize this slide, remember this key takeaway: Reflect critically on each question before clicking your final answer.
-->

---
<!-- header: 'Ch 1. Introduction | Q01 of 55 ▾' -->

<div class="quiz-layout">
  <div class="quiz-meta">
    <span class="quiz-tag">Ch 1. Introduction • Question 01</span>
    <span class="quiz-prog">Topic: Software Crisis & Complexity</span>
  </div>

  <div class="quiz-qbox">
    Why couldn't the 1968 Software Crisis be resolved simply by purchasing faster computer hardware or larger memory?
  </div>

  <div class="quiz-grid">
    <div class="quiz-choice" data-opt="A" data-correct="false">
      <span class="q-badge">A</span>
      <span class="q-text">Computer hardware manufacturing and memory fabrication completely stagnated in the late 1960s, preventing computational speedups.</span>
    </div>
    <div class="quiz-choice" data-opt="B" data-correct="true">
      <span class="q-badge">B</span>
      <span class="q-text">The crisis was fundamentally an intellectual and organizational challenge of system complexity, which faster hardware only amplified.</span>
    </div>
    <div class="quiz-choice" data-opt="C" data-correct="false">
      <span class="q-badge">C</span>
      <span class="q-text">Programming languages of that era strictly lacked mathematical calculation primitives and compiler memory allocation capabilities.</span>
    </div>
    <div class="quiz-choice" data-opt="D" data-correct="false">
      <span class="q-badge">D</span>
      <span class="q-text">Early mainframe computers were physically incompatible with shared telecommunication networks and multi-terminal architectures.</span>
    </div>
  </div>

  <div class="quiz-fb state-idle">
    <div class="fb-head">
      <span class="fb-msg">👉 Click an option above to test your understanding</span>
      <span class="btn-retry" style="display: none;">↺ Retry</span>
    </div>
    <div class="fb-body">
      <strong>💡 Correct Answer: B</strong> — The crisis was fundamentally an intellectual and organizational failure in managing system complexity. Increasing hardware capacity allowed organizations to build systems of unprecedented scale, which human programmers using ad-hoc, informal techniques could not manage. Faster CPU chips do not fix missing requirements, tangled spaghetti dependencies, or miscommunicated interface contracts.
    </div>

</div>
</div>

<!--
Let us examine Question 1: Software Crisis & Complexity.

The core challenge asks: Why couldn't the 1968 Software Crisis be resolved simply by purchasing faster computer hardware or larger memory?

Option B is correct because: The crisis was fundamentally an intellectual and organizational failure in managing system complexity. Increasing hardware capacity allowed organizations to build systems of unprecedented scale, which human programmers using ad-hoc, informal techniques could not manage. Faster CPU chips do not fix missing requirements, tangled spaghetti dependencies, or miscommunicated interface contracts.

To summarize this slide, remember this key takeaway: Software Crisis & Complexity highlights that software engineering requires disciplined problem definition rather than ad-hoc speculation.
-->

---
<!-- header: 'Ch 1. Introduction | Q02 of 55 ▾' -->

<div class="quiz-layout">
  <div class="quiz-meta">
    <span class="quiz-tag">Ch 1. Introduction • Question 02</span>
    <span class="quiz-prog">Topic: IEEE Software Definition</span>
  </div>

  <div class="quiz-qbox">
    According to the IEEE standard definition of software, which of the following is NOT considered a component of software?
  </div>

  <div class="quiz-grid">
    <div class="quiz-choice" data-opt="A" data-correct="false">
      <span class="q-badge">A</span>
      <span class="q-text">Executable computer programs and source code files.</span>
    </div>
    <div class="quiz-choice" data-opt="B" data-correct="false">
      <span class="q-badge">B</span>
      <span class="q-text">System database schemas and configuration files.</span>
    </div>
    <div class="quiz-choice" data-opt="C" data-correct="true">
      <span class="q-badge">C</span>
      <span class="q-text">CPU processor hardware and physical memory units.</span>
    </div>
    <div class="quiz-choice" data-opt="D" data-correct="false">
      <span class="q-badge">D</span>
      <span class="q-text">Software installation and deployment procedures.</span>
    </div>
  </div>

  <div class="quiz-fb state-idle">
    <div class="fb-head">
      <span class="fb-msg">👉 Click an option above to test your understanding</span>
      <span class="btn-retry" style="display: none;">↺ Retry</span>
    </div>
    <div class="fb-body">
      <strong>💡 Correct Answer: C</strong> — The IEEE standard defines software as computer programs, procedures, and possibly associated documentation and data. CPU hardware and physical memory are physical electronic devices (hardware) that execute software, rather than components of the software itself.
    </div>

</div>
</div>

<!--
Let us examine Question 2: IEEE Software Definition.

The core challenge asks: According to the IEEE standard definition of software, which of the following is NOT considered a component of software?

Option C is correct because: The IEEE standard defines software as computer programs, procedures, and possibly associated documentation and data. CPU hardware and physical memory are physical electronic devices (hardware) that execute software, rather than components of the software itself.

To summarize this slide, remember this key takeaway: IEEE Software Definition highlights that software engineering requires disciplined problem definition rather than ad-hoc speculation.
-->

---
<!-- header: 'Ch 1. Introduction | Q03 of 55 ▾' -->

<div class="quiz-layout">
  <div class="quiz-meta">
    <span class="quiz-tag">Ch 1. Introduction • Question 03</span>
    <span class="quiz-prog">Topic: Core Engineering Activities</span>
  </div>

  <div class="quiz-qbox">
    Which of the following pairs correctly matches a specific software engineering action with its corresponding universal core activity?
  </div>

  <div class="quiz-grid">
    <div class="quiz-choice" data-opt="A" data-correct="true">
      <span class="q-badge">A</span>
      <span class="q-text">Conducting stakeholder interviews to draft user stories → Software Specification</span>
    </div>
    <div class="quiz-choice" data-opt="B" data-correct="false">
      <span class="q-badge">B</span>
      <span class="q-text">Writing automated unit tests to mock database responses → Software Design & Implementation</span>
    </div>
    <div class="quiz-choice" data-opt="C" data-correct="false">
      <span class="q-badge">C</span>
      <span class="q-text">Refactoring database schemas to improve query speed → Software Validation</span>
    </div>
    <div class="quiz-choice" data-opt="D" data-correct="false">
      <span class="q-badge">D</span>
      <span class="q-text">Swapping a third-party payment API for a new gateway → Software Specification</span>
    </div>
  </div>

  <div class="quiz-fb state-idle">
    <div class="fb-head">
      <span class="fb-msg">👉 Click an option above to test your understanding</span>
      <span class="btn-retry" style="display: none;">↺ Retry</span>
    </div>
    <div class="fb-body">
      <strong>💡 Correct Answer: A</strong> — Eliciting and modeling requirements through stakeholder interviews is a direct action in Software Specification. Writing unit tests is part of Software Validation (specifically verification). Refactoring database schemas is Software Evolution (preventive/perfective maintenance). Swapping APIs is Design & Implementation or Evolution.
    </div>

</div>
</div>

<!--
Let us examine Question 3: Core Engineering Activities.

The core challenge asks: Which of the following pairs correctly matches a specific software engineering action with its corresponding universal core activity?

Option A is correct because: Eliciting and modeling requirements through stakeholder interviews is a direct action in Software Specification. Writing unit tests is part of Software Validation (specifically verification). Refactoring database schemas is Software Evolution (preventive/perfective maintenance). Swapping APIs is Design & Implementation or Evolution.

To summarize this slide, remember this key takeaway: Core Engineering Activities highlights that software engineering requires disciplined problem definition rather than ad-hoc speculation.
-->

---
<!-- header: 'Ch 1. Introduction | Q04 of 55 ▾' -->

<div class="quiz-layout">
  <div class="quiz-meta">
    <span class="quiz-tag">Ch 1. Introduction • Question 04</span>
    <span class="quiz-prog">Topic: Brooks's Law & Team Scaling</span>
  </div>

  <div class="quiz-qbox">
    A project is 3 weeks behind schedule with 2 weeks remaining before release. The manager hires 4 junior programmers to speed up progress. What will happen according to Brooks's Law?
  </div>

  <div class="quiz-grid">
    <div class="quiz-choice" data-opt="A" data-correct="false">
      <span class="q-badge">A</span>
      <span class="q-text">The project will finish 1 week early.</span>
    </div>
    <div class="quiz-choice" data-opt="B" data-correct="true">
      <span class="q-badge">B</span>
      <span class="q-text">The project will be delayed further because senior engineers must spend time onboarding and mentoring new hires.</span>
    </div>
    <div class="quiz-choice" data-opt="C" data-correct="false">
      <span class="q-badge">C</span>
      <span class="q-text">The existing developers will code twice as fast.</span>
    </div>
    <div class="quiz-choice" data-opt="D" data-correct="false">
      <span class="q-badge">D</span>
      <span class="q-text">Communication complexity remains unchanged.</span>
    </div>
  </div>

  <div class="quiz-fb state-idle">
    <div class="fb-head">
      <span class="fb-msg">👉 Click an option above to test your understanding</span>
      <span class="btn-retry" style="display: none;">↺ Retry</span>
    </div>
    <div class="fb-body">
      <strong>💡 Correct Answer: B</strong> — Frederick Brooks demonstrated in The Mythical Man-Month that complex software development is not partitionable like manual labor. Adding people to a late project increases communication overhead quadratically according to n(n-1)/2, while senior engineers must stop productive coding to onboard newcomers.
    </div>

</div>
</div>

<!--
Let us examine Question 4: Brooks's Law & Team Scaling.

The core challenge asks: A project is 3 weeks behind schedule with 2 weeks remaining before release. The manager hires 4 junior programmers to speed up progress. What will happen according to Brooks's Law?

Option B is correct because: Frederick Brooks demonstrated in The Mythical Man-Month that complex software development is not partitionable like manual labor. Adding people to a late project increases communication overhead quadratically according to n(n-1)/2, while senior engineers must stop productive coding to onboard newcomers.

To summarize this slide, remember this key takeaway: Brooks's Law & Team Scaling highlights that software engineering requires disciplined problem definition rather than ad-hoc speculation.
-->

---
<!-- header: 'Ch 1. Introduction | Q05 of 55 ▾' -->

<div class="quiz-layout">
  <div class="quiz-meta">
    <span class="quiz-tag">Ch 1. Introduction • Question 05</span>
    <span class="quiz-prog">Topic: Separation of Concerns</span>
  </div>

  <div class="quiz-qbox">
    An order-processing module directly handles HTTP requests, executes payment transactions, queries the SQL database, and generates HTML receipt emails. Which fundamental design principle is most severely violated?
  </div>

  <div class="quiz-grid">
    <div class="quiz-choice" data-opt="A" data-correct="true">
      <span class="q-badge">A</span>
      <span class="q-text">Separation of Concerns: Multiple distinct responsibilities are tightly tangled in a single module.</span>
    </div>
    <div class="quiz-choice" data-opt="B" data-correct="false">
      <span class="q-badge">B</span>
      <span class="q-text">YAGNI: Speculative future features are implemented before actual business requirements emerge.</span>
    </div>
    <div class="quiz-choice" data-opt="C" data-correct="false">
      <span class="q-badge">C</span>
      <span class="q-text">Brooks's Law: Adding developers to the order module increases communication complexity exponentially.</span>
    </div>
    <div class="quiz-choice" data-opt="D" data-correct="false">
      <span class="q-badge">D</span>
      <span class="q-text">Anticipation of Change: System configurations are hardcoded into compiled production binaries.</span>
    </div>
  </div>

  <div class="quiz-fb state-idle">
    <div class="fb-head">
      <span class="fb-msg">👉 Click an option above to test your understanding</span>
      <span class="btn-retry" style="display: none;">↺ Retry</span>
    </div>
    <div class="fb-body">
      <strong>💡 Correct Answer: A</strong> — Separation of Concerns (and the Single Responsibility Principle) dictates that a module should have only one reason to change and encapsulate a single coherent responsibility. Tangling HTTP routing, business payment processing, database access, and UI rendering in one module creates severe coupling and high fragility.
    </div>

</div>
</div>

<!--
Let us examine Question 5: Separation of Concerns.

The core challenge asks: An order-processing module directly handles HTTP requests, executes payment transactions, queries the SQL database, and generates HTML receipt emails. Which fundamental design principle is most severely violated?

Option A is correct because: Separation of Concerns (and the Single Responsibility Principle) dictates that a module should have only one reason to change and encapsulate a single coherent responsibility. Tangling HTTP routing, business payment processing, database access, and UI rendering in one module creates severe coupling and high fragility.

To summarize this slide, remember this key takeaway: Separation of Concerns highlights that software engineering requires disciplined problem definition rather than ad-hoc speculation.
-->

---
<!-- header: 'Ch 1. Introduction | Q06 of 55 ▾' -->

<div class="quiz-layout">
  <div class="quiz-meta">
    <span class="quiz-tag">Ch 1. Introduction • Question 06</span>
    <span class="quiz-prog">Topic: ISO 25010 Quality Model</span>
  </div>

  <div class="quiz-qbox">
    Which of the following matches a real-world software issue with its corresponding ISO 25010 quality characteristic?
  </div>

  <div class="quiz-grid">
    <div class="quiz-choice" data-opt="A" data-correct="false">
      <span class="q-badge">A</span>
      <span class="q-text">A database query taking 15 seconds to return results → Maintainability (Testability)</span>
    </div>
    <div class="quiz-choice" data-opt="B" data-correct="true">
      <span class="q-badge">B</span>
      <span class="q-text">A system crash occurring when a third-party API goes offline → Reliability (Fault Tolerance)</span>
    </div>
    <div class="quiz-choice" data-opt="C" data-correct="false">
      <span class="q-badge">C</span>
      <span class="q-text">Developers struggling to write unit tests due to tight coupling → Portability (Adaptability)</span>
    </div>
    <div class="quiz-choice" data-opt="D" data-correct="false">
      <span class="q-badge">D</span>
      <span class="q-text">An unencrypted session cookie allowing account takeover → Usability (Operability)</span>
    </div>
  </div>

  <div class="quiz-fb state-idle">
    <div class="fb-head">
      <span class="fb-msg">👉 Click an option above to test your understanding</span>
      <span class="btn-retry" style="display: none;">↺ Retry</span>
    </div>
    <div class="fb-body">
      <strong>💡 Correct Answer: B</strong> — A system's ability to cope with external service failures without crashing is the definition of Fault Tolerance (a sub-characteristic of Reliability). Slow query execution is Performance Efficiency (Time Behavior). Struggling to write unit tests is Maintainability (Testability). Unencrypted session cookies belong to Security (Confidentiality).
    </div>

</div>
</div>

<!--
Let us examine Question 6: ISO 25010 Quality Model.

The core challenge asks: Which of the following matches a real-world software issue with its corresponding ISO 25010 quality characteristic?

Option B is correct because: A system's ability to cope with external service failures without crashing is the definition of Fault Tolerance (a sub-characteristic of Reliability). Slow query execution is Performance Efficiency (Time Behavior). Struggling to write unit tests is Maintainability (Testability). Unencrypted session cookies belong to Security (Confidentiality).

To summarize this slide, remember this key takeaway: ISO 25010 Quality Model highlights that software engineering requires disciplined problem definition rather than ad-hoc speculation.
-->

---
<!-- header: 'Ch 1. Introduction | Q07 of 55 ▾' -->

<div class="quiz-layout">
  <div class="quiz-meta">
    <span class="quiz-tag">Ch 1. Introduction • Question 07</span>
    <span class="quiz-prog">Topic: ACM/IEEE Code of Ethics</span>
  </div>

  <div class="quiz-qbox">
    Under the ACM/IEEE Code of Ethics, if an employer directs an engineer to implement an algorithm that falsifies safety compliance reports, what is the engineer's obligation?
  </div>

  <div class="quiz-grid">
    <div class="quiz-choice" data-opt="A" data-correct="false">
      <span class="q-badge">A</span>
      <span class="q-text">Comply, because the employer pays the engineer's salary.</span>
    </div>
    <div class="quiz-choice" data-opt="B" data-correct="true">
      <span class="q-badge">B</span>
      <span class="q-text">Refuse and escalate, because the Public Interest takes precedence over Employer loyalty.</span>
    </div>
    <div class="quiz-choice" data-opt="C" data-correct="false">
      <span class="q-badge">C</span>
      <span class="q-text">Implement the code but omit documentation.</span>
    </div>
    <div class="quiz-choice" data-opt="D" data-correct="false">
      <span class="q-badge">D</span>
      <span class="q-text">Outsource the code to an external vendor.</span>
    </div>
  </div>

  <div class="quiz-fb state-idle">
    <div class="fb-head">
      <span class="fb-msg">👉 Click an option above to test your understanding</span>
      <span class="btn-retry" style="display: none;">↺ Retry</span>
    </div>
    <div class="fb-body">
      <strong>💡 Correct Answer: B</strong> — Principle 1 of the ACM/IEEE Software Engineering Code of Ethics states that software engineers shall act consistently with the public interest, which takes absolute precedence over loyalty to an employer or client.
    </div>

</div>
</div>

<!--
Let us examine Question 7: ACM/IEEE Code of Ethics.

The core challenge asks: Under the ACM/IEEE Code of Ethics, if an employer directs an engineer to implement an algorithm that falsifies safety compliance reports, what is the engineer's obligation?

Option B is correct because: Principle 1 of the ACM/IEEE Software Engineering Code of Ethics states that software engineers shall act consistently with the public interest, which takes absolute precedence over loyalty to an employer or client.

To summarize this slide, remember this key takeaway: ACM/IEEE Code of Ethics highlights that software engineering requires disciplined problem definition rather than ad-hoc speculation.
-->

---
<!-- header: 'Ch 1. Introduction | Q08 of 55 ▾' -->

<div class="quiz-layout">
  <div class="quiz-meta">
    <span class="quiz-tag">Ch 1. Introduction • Question 08</span>
    <span class="quiz-prog">Topic: Code Churn & AI Assistants</span>
  </div>

  <div class="quiz-qbox">
    In empirical studies evaluating AI coding assistants (such as GitClear's analysis of 150M lines of code), &quot;Code Churn&quot; emerged as a major warning sign. What does high Code Churn indicate in an AI-assisted codebase?
  </div>

  <div class="quiz-grid">
    <div class="quiz-choice" data-opt="A" data-correct="true">
      <span class="q-badge">A</span>
      <span class="q-text">Code is rapidly rewritten, deleted, or patched shortly after commit, indicating brittle code accepted without sufficient verification.</span>
    </div>
    <div class="quiz-choice" data-opt="B" data-correct="false">
      <span class="q-badge">B</span>
      <span class="q-text">Compilers and bundlers are aggressively removing unreachable dead code from application binaries during automated deployment.</span>
    </div>
    <div class="quiz-choice" data-opt="C" data-correct="false">
      <span class="q-badge">C</span>
      <span class="q-text">Software engineering teams are switching programming languages frequently due to automated polyglot syntax translation.</span>
    </div>
    <div class="quiz-choice" data-opt="D" data-correct="false">
      <span class="q-badge">D</span>
      <span class="q-text">Automated test cases are executing too quickly and depleting available CI/CD pipeline virtual machine compute resources.</span>
    </div>
  </div>

  <div class="quiz-fb state-idle">
    <div class="fb-head">
      <span class="fb-msg">👉 Click an option above to test your understanding</span>
      <span class="btn-retry" style="display: none;">↺ Retry</span>
    </div>
    <div class="fb-body">
      <strong>💡 Correct Answer: A</strong> — Code churn measures the percentage of code that is modified, replaced, or deleted within two weeks of being committed. In AI coding environments, high code churn reveals that developers rapidly accept AI suggestions that compile on localhost but fail under real-world integration, forcing frequent rewrites and accumulating maintainability debt.
    </div>

</div>
</div>

<!--
Let us examine Question 8: Code Churn & AI Assistants.

The core challenge asks: In empirical studies evaluating AI coding assistants (such as GitClear's analysis of 150M lines of code), &quot;Code Churn&quot; emerged as a major warning sign. What does high Code Churn indicate in an AI-assisted codebase?

Option A is correct because: Code churn measures the percentage of code that is modified, replaced, or deleted within two weeks of being committed. In AI coding environments, high code churn reveals that developers rapidly accept AI suggestions that compile on localhost but fail under real-world integration, forcing frequent rewrites and accumulating maintainability debt.

To summarize this slide, remember this key takeaway: Code Churn & AI Assistants highlights that software engineering requires disciplined problem definition rather than ad-hoc speculation.
-->

---
<!-- header: 'Ch 1. Introduction | Q09 of 55 ▾' -->

<div class="quiz-layout">
  <div class="quiz-meta">
    <span class="quiz-tag">Ch 1. Introduction • Question 09</span>
    <span class="quiz-prog">Topic: GenAI Architectural Slop Risk</span>
  </div>

  <div class="quiz-qbox">
    An engineer prompts an AI to generate a complex payment calculation module, and then asks the same AI to write unit tests without providing a formal specification. All tests pass. What is the primary risk?
  </div>

  <div class="quiz-grid">
    <div class="quiz-choice" data-opt="A" data-correct="true">
      <span class="q-badge">A</span>
      <span class="q-text">Echo-chamber validation: The generated tests merely mirror the AI's internal flawed assumptions rather than actual business requirements.</span>
    </div>
    <div class="quiz-choice" data-opt="B" data-correct="false">
      <span class="q-badge">B</span>
      <span class="q-text">Performance bottleneck: AI-generated test assertions take significantly longer to execute than human-written assertions.</span>
    </div>
    <div class="quiz-choice" data-opt="C" data-correct="false">
      <span class="q-badge">C</span>
      <span class="q-text">Compilation failure: Testing frameworks cannot parse automated mock datasets generated by large language models.</span>
    </div>
    <div class="quiz-choice" data-opt="D" data-correct="false">
      <span class="q-badge">D</span>
      <span class="q-text">Version lock-in: The test suite becomes tightly coupled to a single specific cloud runtime environment.</span>
    </div>
  </div>

  <div class="quiz-fb state-idle">
    <div class="fb-head">
      <span class="fb-msg">👉 Click an option above to test your understanding</span>
      <span class="btn-retry" style="display: none;">↺ Retry</span>
    </div>
    <div class="fb-body">
      <strong>💡 Correct Answer: A</strong> — When AI writes both the implementation and its own test cases without an independent specification contract, it falls into "echo-chamber testing"—validating only what it assumed, rather than what the system is actually required to do. Independent verification is required ("Who tests the tester?").
    </div>

</div>
</div>

<!--
Let us examine Question 9: GenAI Architectural Slop Risk.

The core challenge asks: An engineer prompts an AI to generate a complex payment calculation module, and then asks the same AI to write unit tests without providing a formal specification. All tests pass. What is the primary risk?

Option A is correct because: When AI writes both the implementation and its own test cases without an independent specification contract, it falls into "echo-chamber testing"—validating only what it assumed, rather than what the system is actually required to do. Independent verification is required ("Who tests the tester?").

To summarize this slide, remember this key takeaway: GenAI Architectural Slop Risk highlights that software engineering requires disciplined problem definition rather than ad-hoc speculation.
-->

---
<!-- _class: lead -->
<!-- header: 'Ch 2. Development Processes | Overview ▾' -->

# **Chapter 2. Software Development Processes & Methodologies**
## Plan-Driven vs. Agile, Scrum, Kanban, Technical Debt & Extreme Programming

> "Individuals and interactions over processes and tools; working software over comprehensive documentation." — *Agile Manifesto (2001)*

<div style="margin-top: 20px;">
  <span class="quiz-tag" style="font-size: 14px; padding: 6px 16px;">🎯 14 Questions (Q10 – Q23)</span>
</div>

<!--
Entering Chapter 2. Software Development Processes & Methodologies.

This section challenges your grasp on the fundamental principles introduced in this chapter.

Read each scenario carefully, make your selection, and review the detailed rationale.

To summarize this slide, remember this key takeaway: Reflect critically on each question before clicking your final answer.
-->

---
<!-- header: 'Ch 2. Development Processes | Q10 of 55 ▾' -->

<div class="quiz-layout">
  <div class="quiz-meta">
    <span class="quiz-tag">Ch 2. Development Processes • Question 10</span>
    <span class="quiz-prog">Topic: Waterfall Late Integration Risk</span>
  </div>

  <div class="quiz-qbox">
    What is the primary operational drawback of the traditional Waterfall model?
  </div>

  <div class="quiz-grid">
    <div class="quiz-choice" data-opt="A" data-correct="false">
      <span class="q-badge">A</span>
      <span class="q-text">It produces inadequate documentation for external auditing and compliance.</span>
    </div>
    <div class="quiz-choice" data-opt="B" data-correct="true">
      <span class="q-badge">B</span>
      <span class="q-text">It makes accommodating changing requirements extremely difficult and costly once underway.</span>
    </div>
    <div class="quiz-choice" data-opt="C" data-correct="false">
      <span class="q-badge">C</span>
      <span class="q-text">It eliminates the need for component and system testing during execution.</span>
    </div>
    <div class="quiz-choice" data-opt="D" data-correct="false">
      <span class="q-badge">D</span>
      <span class="q-text">It cannot be deployed across large-scale multi-site engineering organizations.</span>
    </div>
  </div>

  <div class="quiz-fb state-idle">
    <div class="fb-head">
      <span class="fb-msg">👉 Click an option above to test your understanding</span>
      <span class="btn-retry" style="display: none;">↺ Retry</span>
    </div>
    <div class="fb-body">
      <strong>💡 Correct Answer: B</strong> — The Waterfall model rigidly partitions activities into sequential stages with formal handoffs. Accommodating changing user needs requires costly backward iterations, contract renegotiation, and massive specification rework.
    </div>

</div>
</div>

<!--
Let us examine Question 10: Waterfall Late Integration Risk.

The core challenge asks: What is the primary operational drawback of the traditional Waterfall model?

Option B is correct because: The Waterfall model rigidly partitions activities into sequential stages with formal handoffs. Accommodating changing user needs requires costly backward iterations, contract renegotiation, and massive specification rework.

To summarize this slide, remember this key takeaway: Waterfall Late Integration Risk highlights that software engineering requires disciplined problem definition rather than ad-hoc speculation.
-->

---
<!-- header: 'Ch 2. Development Processes | Q11 of 55 ▾' -->

<div class="quiz-layout">
  <div class="quiz-meta">
    <span class="quiz-tag">Ch 2. Development Processes • Question 11</span>
    <span class="quiz-prog">Topic: V-Model Verification & Validation</span>
  </div>

  <div class="quiz-qbox">
    What is the primary engineering advantage of the V-Model over the classic Waterfall model?
  </div>

  <div class="quiz-grid">
    <div class="quiz-choice" data-opt="A" data-correct="false">
      <span class="q-badge">A</span>
      <span class="q-text">It produces working software increments in short two-week sprint iterations.</span>
    </div>
    <div class="quiz-choice" data-opt="B" data-correct="true">
      <span class="q-badge">B</span>
      <span class="q-text">It enforces test planning and acceptance criteria design concurrently with early specification phases.</span>
    </div>
    <div class="quiz-choice" data-opt="C" data-correct="false">
      <span class="q-badge">C</span>
      <span class="q-text">It eliminates the need for detailed architecture design and interface contracts.</span>
    </div>
    <div class="quiz-choice" data-opt="D" data-correct="false">
      <span class="q-badge">D</span>
      <span class="q-text">It allows customers to dynamically modify requirements at zero cost during implementation.</span>
    </div>
  </div>

  <div class="quiz-fb state-idle">
    <div class="fb-head">
      <span class="fb-msg">👉 Click an option above to test your understanding</span>
      <span class="btn-retry" style="display: none;">↺ Retry</span>
    </div>
    <div class="fb-body">
      <strong>💡 Correct Answer: B</strong> — The V-Model's definitive breakthrough is horizontal symmetry: test suites are authored concurrently with their corresponding specification phases (e.g., acceptance tests designed during requirements analysis), front-loading defect discovery.
    </div>

</div>
</div>

<!--
Let us examine Question 11: V-Model Verification & Validation.

The core challenge asks: What is the primary engineering advantage of the V-Model over the classic Waterfall model?

Option B is correct because: The V-Model's definitive breakthrough is horizontal symmetry: test suites are authored concurrently with their corresponding specification phases (e.g., acceptance tests designed during requirements analysis), front-loading defect discovery.

To summarize this slide, remember this key takeaway: V-Model Verification & Validation highlights that software engineering requires disciplined problem definition rather than ad-hoc speculation.
-->

---
<!-- header: 'Ch 2. Development Processes | Q12 of 55 ▾' -->

<div class="quiz-layout">
  <div class="quiz-meta">
    <span class="quiz-tag">Ch 2. Development Processes • Question 12</span>
    <span class="quiz-prog">Topic: Incremental vs. Iterative Process</span>
  </div>

  <div class="quiz-qbox">
    In software process engineering, what is the fundamental conceptual difference between &quot;Incremental&quot; and &quot;Iterative&quot; development?
  </div>

  <div class="quiz-grid">
    <div class="quiz-choice" data-opt="A" data-correct="false">
      <span class="q-badge">A</span>
      <span class="q-text">Incremental focuses on automated testing; Iterative focuses on UI design.</span>
    </div>
    <div class="quiz-choice" data-opt="B" data-correct="true">
      <span class="q-badge">B</span>
      <span class="q-text">Incremental delivers finished functional slices stage-by-stage; Iterative refines an end-to-end working draft over repeated cycles.</span>
    </div>
    <div class="quiz-choice" data-opt="C" data-correct="false">
      <span class="q-badge">C</span>
      <span class="q-text">Incremental is managed by product owners; Iterative is managed exclusively by external regulators.</span>
    </div>
    <div class="quiz-choice" data-opt="D" data-correct="false">
      <span class="q-badge">D</span>
      <span class="q-text">Incremental follows waterfall rules; Iterative produces no documentation.</span>
    </div>
  </div>

  <div class="quiz-fb state-idle">
    <div class="fb-head">
      <span class="fb-msg">👉 Click an option above to test your understanding</span>
      <span class="btn-retry" style="display: none;">↺ Retry</span>
    </div>
    <div class="fb-body">
      <strong>💡 Correct Answer: B</strong> — Incremental builds software piece by piece by vertical functional slices; iterative starts with a rough draft of the entire system and progressively refines depth, fidelity, and polish through repeated cycles.
    </div>

</div>
</div>

<!--
Let us examine Question 12: Incremental vs. Iterative Process.

The core challenge asks: In software process engineering, what is the fundamental conceptual difference between &quot;Incremental&quot; and &quot;Iterative&quot; development?

Option B is correct because: Incremental builds software piece by piece by vertical functional slices; iterative starts with a rough draft of the entire system and progressively refines depth, fidelity, and polish through repeated cycles.

To summarize this slide, remember this key takeaway: Incremental vs. Iterative Process highlights that software engineering requires disciplined problem definition rather than ad-hoc speculation.
-->

---
<!-- header: 'Ch 2. Development Processes | Q13 of 55 ▾' -->

<div class="quiz-layout">
  <div class="quiz-meta">
    <span class="quiz-tag">Ch 2. Development Processes • Question 13</span>
    <span class="quiz-prog">Topic: Kniberg's MVP Analogy (Skateboard)</span>
  </div>

  <div class="quiz-qbox">
    In Henrik Kniberg's famous Minimum Viable Product (MVP) analogy (Skateboard to Car), why is delivering a standalone car wheel in the first release considered an anti-pattern?
  </div>

  <div class="quiz-grid">
    <div class="quiz-choice" data-opt="A" data-correct="false">
      <span class="q-badge">A</span>
      <span class="q-text">Because manufacturing an isolated wheel is significantly more expensive than building a skateboard.</span>
    </div>
    <div class="quiz-choice" data-opt="B" data-correct="true">
      <span class="q-badge">B</span>
      <span class="q-text">Because an isolated wheel provides zero end-to-end transportation value, preventing users from validating core problem assumptions.</span>
    </div>
    <div class="quiz-choice" data-opt="C" data-correct="false">
      <span class="q-badge">C</span>
      <span class="q-text">Because modern vehicle designs prohibit upgrading wheels into scooters.</span>
    </div>
    <div class="quiz-choice" data-opt="D" data-correct="false">
      <span class="q-badge">D</span>
      <span class="q-text">Because software engineering standards mandate that all early increments must be rectangular.</span>
    </div>
  </div>

  <div class="quiz-fb state-idle">
    <div class="fb-head">
      <span class="fb-msg">👉 Click an option above to test your understanding</span>
      <span class="btn-retry" style="display: none;">↺ Retry</span>
    </div>
    <div class="fb-body">
      <strong>💡 Correct Answer: B</strong> — An MVP must deliver standalone, end-to-end usable value that solves a real user problem. A single wheel cannot transport a person, leaving the user dissatisfied and generating zero empirical feedback on transportation needs.
    </div>

</div>
</div>

<!--
Let us examine Question 13: Kniberg's MVP Analogy (Skateboard).

The core challenge asks: In Henrik Kniberg's famous Minimum Viable Product (MVP) analogy (Skateboard to Car), why is delivering a standalone car wheel in the first release considered an anti-pattern?

Option B is correct because: An MVP must deliver standalone, end-to-end usable value that solves a real user problem. A single wheel cannot transport a person, leaving the user dissatisfied and generating zero empirical feedback on transportation needs.

To summarize this slide, remember this key takeaway: Kniberg's MVP Analogy (Skateboard) highlights that software engineering requires disciplined problem definition rather than ad-hoc speculation.
-->

---
<!-- header: 'Ch 2. Development Processes | Q14 of 55 ▾' -->

<div class="quiz-layout">
  <div class="quiz-meta">
    <span class="quiz-tag">Ch 2. Development Processes • Question 14</span>
    <span class="quiz-prog">Topic: Agile Manifesto Living Software</span>
  </div>

  <div class="quiz-qbox">
    The Agile Manifesto states: <em>&quot;Working software over comprehensive documentation.&quot;</em> What does this value primarily advocate in practice?
  </div>

  <div class="quiz-grid">
    <div class="quiz-choice" data-opt="A" data-correct="false">
      <span class="q-badge">A</span>
      <span class="q-text">Engineering teams are completely prohibited from writing architecture blueprints or API specifications.</span>
    </div>
    <div class="quiz-choice" data-opt="B" data-correct="true">
      <span class="q-badge">B</span>
      <span class="q-text">While documentation has value, delivering working, tested, and validated software is the primary measure of progress and customer value.</span>
    </div>
    <div class="quiz-choice" data-opt="C" data-correct="false">
      <span class="q-badge">C</span>
      <span class="q-text">Projects should be evaluated solely on executive PowerPoint presentations.</span>
    </div>
    <div class="quiz-choice" data-opt="D" data-correct="false">
      <span class="q-badge">D</span>
      <span class="q-text">Source code comments must be erased before deployment to production.</span>
    </div>
  </div>

  <div class="quiz-fb state-idle">
    <div class="fb-head">
      <span class="fb-msg">👉 Click an option above to test your understanding</span>
      <span class="btn-retry" style="display: none;">↺ Retry</span>
    </div>
    <div class="fb-body">
      <strong>💡 Correct Answer: B</strong> — The Agile Manifesto emphasizes that running, tested software delivering actual business value takes precedence over generating exhaustive paperwork. Documentation is authored when it serves an essential communicative purpose, but never at the expense of working software.
    </div>

</div>
</div>

<!--
Let us examine Question 14: Agile Manifesto Living Software.

The core challenge asks: The Agile Manifesto states: *&quot;Working software over comprehensive documentation.&quot;* What does this value primarily advocate in practice?

Option B is correct because: The Agile Manifesto emphasizes that running, tested software delivering actual business value takes precedence over generating exhaustive paperwork. Documentation is authored when it serves an essential communicative purpose, but never at the expense of working software.

To summarize this slide, remember this key takeaway: Agile Manifesto Living Software highlights that software engineering requires disciplined problem definition rather than ad-hoc speculation.
-->

---
<!-- header: 'Ch 2. Development Processes | Q15 of 55 ▾' -->

<div class="quiz-layout">
  <div class="quiz-meta">
    <span class="quiz-tag">Ch 2. Development Processes • Question 15</span>
    <span class="quiz-prog">Topic: Agile Sustainable Development Pace</span>
  </div>

  <div class="quiz-qbox">
    Agile Principle 8 states: <em>&quot;Agile processes promote sustainable development. The sponsors, developers, and users should be able to maintain a constant pace indefinitely.&quot;</em> What is the primary engineering motivation?
  </div>

  <div class="quiz-grid">
    <div class="quiz-choice" data-opt="A" data-correct="true">
      <span class="q-badge">A</span>
      <span class="q-text">To prevent code quality degradation, accumulated defects, and developer burnout caused by chronic overtime and crunch periods.</span>
    </div>
    <div class="quiz-choice" data-opt="B" data-correct="false">
      <span class="q-badge">B</span>
      <span class="q-text">To mandate that developers submit at least 50 pull requests per day.</span>
    </div>
    <div class="quiz-choice" data-opt="C" data-correct="false">
      <span class="q-badge">C</span>
      <span class="q-text">To eliminate the need for software upgrades after initial system launch.</span>
    </div>
    <div class="quiz-choice" data-opt="D" data-correct="false">
      <span class="q-badge">D</span>
      <span class="q-text">To restrict development teams to working only on legacy systems.</span>
    </div>
  </div>

  <div class="quiz-fb state-idle">
    <div class="fb-head">
      <span class="fb-msg">👉 Click an option above to test your understanding</span>
      <span class="btn-retry" style="display: none;">↺ Retry</span>
    </div>
    <div class="fb-body">
      <strong>💡 Correct Answer: A</strong> — Chronic overtime causes severe cognitive fatigue, multiplying defect injection rates and accelerating developer burnout. A sustainable, predictable pace produces higher quality code and predictable delivery velocity over years.
    </div>

</div>
</div>

<!--
Let us examine Question 15: Agile Sustainable Development Pace.

The core challenge asks: Agile Principle 8 states: *&quot;Agile processes promote sustainable development. The sponsors, developers, and users should be able to maintain a constant pace indefinitely.&quot;* What is the primary engineering motivation?

Option A is correct because: Chronic overtime causes severe cognitive fatigue, multiplying defect injection rates and accelerating developer burnout. A sustainable, predictable pace produces higher quality code and predictable delivery velocity over years.

To summarize this slide, remember this key takeaway: Agile Sustainable Development Pace highlights that software engineering requires disciplined problem definition rather than ad-hoc speculation.
-->

---
<!-- header: 'Ch 2. Development Processes | Q16 of 55 ▾' -->

<div class="quiz-layout">
  <div class="quiz-meta">
    <span class="quiz-tag">Ch 2. Development Processes • Question 16</span>
    <span class="quiz-prog">Topic: Kanban WIP Limits & Flow Control</span>
  </div>

  <div class="quiz-qbox">
    In the Kanban process framework, what is the primary operational purpose of enforcing strict &quot;Work In Progress&quot; (WIP) limits on columns?
  </div>

  <div class="quiz-grid">
    <div class="quiz-choice" data-opt="A" data-correct="false">
      <span class="q-badge">A</span>
      <span class="q-text">To prevent developers from modifying automated unit test scripts.</span>
    </div>
    <div class="quiz-choice" data-opt="B" data-correct="true">
      <span class="q-badge">B</span>
      <span class="q-text">To expose bottlenecks, reduce multitasking context-switching waste, and maximize delivery flow throughput.</span>
    </div>
    <div class="quiz-choice" data-opt="C" data-correct="false">
      <span class="q-badge">C</span>
      <span class="q-text">To mandate that every team member attends daily 15-minute standup meetings.</span>
    </div>
    <div class="quiz-choice" data-opt="D" data-correct="false">
      <span class="q-badge">D</span>
      <span class="q-text">To ensure all software increments are packaged into fixed 2-week sprint iterations.</span>
    </div>
  </div>

  <div class="quiz-fb state-idle">
    <div class="fb-head">
      <span class="fb-msg">👉 Click an option above to test your understanding</span>
      <span class="btn-retry" style="display: none;">↺ Retry</span>
    </div>
    <div class="fb-body">
      <strong>💡 Correct Answer: B</strong> — By restricting WIP limits, teams prevent hidden queues, eliminate context-switching waste, and immediately highlight process bottlenecks where cards pile up.
    </div>

</div>
</div>

<!--
Let us examine Question 16: Kanban WIP Limits & Flow Control.

The core challenge asks: In the Kanban process framework, what is the primary operational purpose of enforcing strict &quot;Work In Progress&quot; (WIP) limits on columns?

Option B is correct because: By restricting WIP limits, teams prevent hidden queues, eliminate context-switching waste, and immediately highlight process bottlenecks where cards pile up.

To summarize this slide, remember this key takeaway: Kanban WIP Limits & Flow Control highlights that software engineering requires disciplined problem definition rather than ad-hoc speculation.
-->

---
<!-- header: 'Ch 2. Development Processes | Q17 of 55 ▾' -->

<div class="quiz-layout">
  <div class="quiz-meta">
    <span class="quiz-tag">Ch 2. Development Processes • Question 17</span>
    <span class="quiz-prog">Topic: Daily Scrum Coordination Goals</span>
  </div>

  <div class="quiz-qbox">
    In the Scrum framework, what is the primary operational objective of the <strong>Sprint Retrospective</strong> held at the end of each sprint?
  </div>

  <div class="quiz-grid">
    <div class="quiz-choice" data-opt="A" data-correct="false">
      <span class="q-badge">A</span>
      <span class="q-text">To demonstrate working software increments to external business stakeholders.</span>
    </div>
    <div class="quiz-choice" data-opt="B" data-correct="true">
      <span class="q-badge">B</span>
      <span class="q-text">To inspect internal team collaboration, engineering practices, and tools, and identify actionable process improvements for the next sprint.</span>
    </div>
    <div class="quiz-choice" data-opt="C" data-correct="false">
      <span class="q-badge">C</span>
      <span class="q-text">To assign individual performance ratings and conduct annual salary reviews.</span>
    </div>
    <div class="quiz-choice" data-opt="D" data-correct="false">
      <span class="q-badge">D</span>
      <span class="q-text">To rewrite the entire product backlog and discard unfinished user stories.</span>
    </div>
  </div>

  <div class="quiz-fb state-idle">
    <div class="fb-head">
      <span class="fb-msg">👉 Click an option above to test your understanding</span>
      <span class="btn-retry" style="display: none;">↺ Retry</span>
    </div>
    <div class="fb-body">
      <strong>💡 Correct Answer: B</strong> — While the Sprint Review focuses on inspecting the product with stakeholders, the Sprint Retrospective focuses inward on the team's processes, collaboration dynamics, and engineering practices to implement continuous self-improvement.
    </div>

</div>
</div>

<!--
Let us examine Question 17: Daily Scrum Coordination Goals.

The core challenge asks: In the Scrum framework, what is the primary operational objective of the **Sprint Retrospective** held at the end of each sprint?

Option B is correct because: While the Sprint Review focuses on inspecting the product with stakeholders, the Sprint Retrospective focuses inward on the team's processes, collaboration dynamics, and engineering practices to implement continuous self-improvement.

To summarize this slide, remember this key takeaway: Daily Scrum Coordination Goals highlights that software engineering requires disciplined problem definition rather than ad-hoc speculation.
-->

---
<!-- header: 'Ch 2. Development Processes | Q18 of 55 ▾' -->

<div class="quiz-layout">
  <div class="quiz-meta">
    <span class="quiz-tag">Ch 2. Development Processes • Question 18</span>
    <span class="quiz-prog">Topic: Technical Debt Metaphor</span>
  </div>

  <div class="quiz-qbox">
    According to Ward Cunningham's Technical Debt metaphor, what represents the &quot;compounding interest&quot; paid by a software organization?
  </div>

  <div class="quiz-grid">
    <div class="quiz-choice" data-opt="A" data-correct="false">
      <span class="q-badge">A</span>
      <span class="q-text">The annual licensing fees paid for cloud hosting infrastructure and IDEs.</span>
    </div>
    <div class="quiz-choice" data-opt="B" data-correct="true">
      <span class="q-badge">B</span>
      <span class="q-text">The ongoing extra time, degraded velocity, and regression defects suffered during all future development.</span>
    </div>
    <div class="quiz-choice" data-opt="C" data-correct="false">
      <span class="q-badge">C</span>
      <span class="q-text">The bonus compensation paid to engineers who complete sprint tickets ahead of schedule.</span>
    </div>
    <div class="quiz-choice" data-opt="D" data-correct="false">
      <span class="q-badge">D</span>
      <span class="q-text">The legal costs of acquiring open-source third-party dependencies.</span>
    </div>
  </div>

  <div class="quiz-fb state-idle">
    <div class="fb-head">
      <span class="fb-msg">👉 Click an option above to test your understanding</span>
      <span class="btn-retry" style="display: none;">↺ Retry</span>
    </div>
    <div class="fb-body">
      <strong>💡 Correct Answer: B</strong> — The interest on technical debt is the extra friction and slowed velocity encountered every time engineers attempt to add new features or modify brittle, untested, poorly factored code.
    </div>

</div>
</div>

<!--
Let us examine Question 18: Technical Debt Metaphor.

The core challenge asks: According to Ward Cunningham's Technical Debt metaphor, what represents the &quot;compounding interest&quot; paid by a software organization?

Option B is correct because: The interest on technical debt is the extra friction and slowed velocity encountered every time engineers attempt to add new features or modify brittle, untested, poorly factored code.

To summarize this slide, remember this key takeaway: Technical Debt Metaphor highlights that software engineering requires disciplined problem definition rather than ad-hoc speculation.
-->

---
<!-- header: 'Ch 2. Development Processes | Q19 of 55 ▾' -->

<div class="quiz-layout">
  <div class="quiz-meta">
    <span class="quiz-tag">Ch 2. Development Processes • Question 19</span>
    <span class="quiz-prog">Topic: Martin Fowler's Flaccid Scrum</span>
  </div>

  <div class="quiz-qbox">
    Martin Fowler coined the term <strong>&quot;Flaccid Scrum&quot;</strong> to describe which critical software engineering failure?
  </div>

  <div class="quiz-grid">
    <div class="quiz-choice" data-opt="A" data-correct="true">
      <span class="q-badge">A</span>
      <span class="q-text">Adopting Scrum management ceremonies (daily standups, sprints, story points) while completely neglecting technical engineering practices like TDD, refactoring, and CI.</span>
    </div>
    <div class="quiz-choice" data-opt="B" data-correct="false">
      <span class="q-badge">B</span>
      <span class="q-text">Refusing to use Jira or commercial issue tracking software in favor of physical sticky notes.</span>
    </div>
    <div class="quiz-choice" data-opt="C" data-correct="false">
      <span class="q-badge">C</span>
      <span class="q-text">Allowing product owners to adjust backlog priorities between sprint planning sessions.</span>
    </div>
    <div class="quiz-choice" data-opt="D" data-correct="false">
      <span class="q-badge">D</span>
      <span class="q-text">Enforcing automated test execution on every Git commit in the continuous integration pipeline.</span>
    </div>
  </div>

  <div class="quiz-fb state-idle">
    <div class="fb-head">
      <span class="fb-msg">👉 Click an option above to test your understanding</span>
      <span class="btn-retry" style="display: none;">↺ Retry</span>
    </div>
    <div class="fb-body">
      <strong>💡 Correct Answer: A</strong> — Flaccid Scrum occurs when organizations adopt agile project management rituals but ignore engineering craftsmanship. Without automated tests, refactoring, and clean architecture, code quickly becomes fragile and unmaintainable.
    </div>

</div>
</div>

<!--
Let us examine Question 19: Martin Fowler's Flaccid Scrum.

The core challenge asks: Martin Fowler coined the term **&quot;Flaccid Scrum&quot;** to describe which critical software engineering failure?

Option A is correct because: Flaccid Scrum occurs when organizations adopt agile project management rituals but ignore engineering craftsmanship. Without automated tests, refactoring, and clean architecture, code quickly becomes fragile and unmaintainable.

To summarize this slide, remember this key takeaway: Martin Fowler's Flaccid Scrum highlights that software engineering requires disciplined problem definition rather than ad-hoc speculation.
-->

---
<!-- header: 'Ch 2. Development Processes | Q20 of 55 ▾' -->

<div class="quiz-layout">
  <div class="quiz-meta">
    <span class="quiz-tag">Ch 2. Development Processes • Question 20</span>
    <span class="quiz-prog">Topic: XP Pair Programming Roles</span>
  </div>

  <div class="quiz-qbox">
    In Extreme Programming (XP), what is the primary role of the &quot;Navigator&quot; during a pair programming session?
  </div>

  <div class="quiz-grid">
    <div class="quiz-choice" data-opt="A" data-correct="false">
      <span class="q-badge">A</span>
      <span class="q-text">Typing out code syntax and executing local terminal commands.</span>
    </div>
    <div class="quiz-choice" data-opt="B" data-correct="true">
      <span class="q-badge">B</span>
      <span class="q-text">Thinking strategically, reviewing code in real time, considering edge cases, and looking at the broader architecture.</span>
    </div>
    <div class="quiz-choice" data-opt="C" data-correct="false">
      <span class="q-badge">C</span>
      <span class="q-text">Serving as the official sprint facilitator and managing Jira backlog ticket status.</span>
    </div>
    <div class="quiz-choice" data-opt="D" data-correct="false">
      <span class="q-badge">D</span>
      <span class="q-text">Negotiating customer contracts and approving annual engineering budgets.</span>
    </div>
  </div>

  <div class="quiz-fb state-idle">
    <div class="fb-head">
      <span class="fb-msg">👉 Click an option above to test your understanding</span>
      <span class="btn-retry" style="display: none;">↺ Retry</span>
    </div>
    <div class="fb-body">
      <strong>💡 Correct Answer: B</strong> — In pair programming, the Driver types the code while the Navigator thinks strategically, reviews code in real time, catches bugs, considers edge cases, and ensures the implementation aligns with overall architecture.
    </div>

</div>
</div>

<!--
Let us examine Question 20: XP Pair Programming Roles.

The core challenge asks: In Extreme Programming (XP), what is the primary role of the &quot;Navigator&quot; during a pair programming session?

Option B is correct because: In pair programming, the Driver types the code while the Navigator thinks strategically, reviews code in real time, catches bugs, considers edge cases, and ensures the implementation aligns with overall architecture.

To summarize this slide, remember this key takeaway: XP Pair Programming Roles highlights that software engineering requires disciplined problem definition rather than ad-hoc speculation.
-->

---
<!-- header: 'Ch 2. Development Processes | Q21 of 55 ▾' -->

<div class="quiz-layout">
  <div class="quiz-meta">
    <span class="quiz-tag">Ch 2. Development Processes • Question 21</span>
    <span class="quiz-prog">Topic: TDD Red-Green-Refactor Cycle</span>
  </div>

  <div class="quiz-qbox">
    In Extreme Programming's Test-Driven Development (TDD), what is the specific objective of the <strong>&quot;Refactor&quot;</strong> step in the Red-Green-Refactor cycle?
  </div>

  <div class="quiz-grid">
    <div class="quiz-choice" data-opt="A" data-correct="false">
      <span class="q-badge">A</span>
      <span class="q-text">Adding new functional capabilities and expanding the module's public API contract.</span>
    </div>
    <div class="quiz-choice" data-opt="B" data-correct="true">
      <span class="q-badge">B</span>
      <span class="q-text">Improving the internal structure and readability of the code while ensuring all existing automated tests continue to pass.</span>
    </div>
    <div class="quiz-choice" data-opt="C" data-correct="false">
      <span class="q-badge">C</span>
      <span class="q-text">Removing unit tests that take longer than one second to execute in the local test suite.</span>
    </div>
    <div class="quiz-choice" data-opt="D" data-correct="false">
      <span class="q-badge">D</span>
      <span class="q-text">Rewriting the application from an object-oriented language to a functional programming language.</span>
    </div>
  </div>

  <div class="quiz-fb state-idle">
    <div class="fb-head">
      <span class="fb-msg">👉 Click an option above to test your understanding</span>
      <span class="btn-retry" style="display: none;">↺ Retry</span>
    </div>
    <div class="fb-body">
      <strong>💡 Correct Answer: B</strong> — Refactoring strictly means altering the internal structure of software to make it easier to understand and cheaper to modify without changing its observable external behavior, protected by passing unit tests.
    </div>

</div>
</div>

<!--
Let us examine Question 21: TDD Red-Green-Refactor Cycle.

The core challenge asks: In Extreme Programming's Test-Driven Development (TDD), what is the specific objective of the **&quot;Refactor&quot;** step in the Red-Green-Refactor cycle?

Option B is correct because: Refactoring strictly means altering the internal structure of software to make it easier to understand and cheaper to modify without changing its observable external behavior, protected by passing unit tests.

To summarize this slide, remember this key takeaway: TDD Red-Green-Refactor Cycle highlights that software engineering requires disciplined problem definition rather than ad-hoc speculation.
-->

---
<!-- header: 'Ch 2. Development Processes | Q22 of 55 ▾' -->

<div class="quiz-layout">
  <div class="quiz-meta">
    <span class="quiz-tag">Ch 2. Development Processes • Question 22</span>
    <span class="quiz-prog">Topic: Continuous Delivery vs. Deployment</span>
  </div>

  <div class="quiz-qbox">
    What is the defining operational distinction between &quot;Continuous Delivery&quot; and &quot;Continuous Deployment&quot;?
  </div>

  <div class="quiz-grid">
    <div class="quiz-choice" data-opt="A" data-correct="false">
      <span class="q-badge">A</span>
      <span class="q-text">Continuous Delivery requires manual code compilation; Continuous Deployment automates compilation.</span>
    </div>
    <div class="quiz-choice" data-opt="B" data-correct="true">
      <span class="q-badge">B</span>
      <span class="q-text">Continuous Delivery stops at staging and requires human business approval to release; Continuous Deployment automatically deploys passing builds directly to live production.</span>
    </div>
    <div class="quiz-choice" data-opt="C" data-correct="false">
      <span class="q-badge">C</span>
      <span class="q-text">Continuous Delivery is used solely for mobile apps; Continuous Deployment is used solely for backend databases.</span>
    </div>
    <div class="quiz-choice" data-opt="D" data-correct="false">
      <span class="q-badge">D</span>
      <span class="q-text">Continuous Delivery eliminates unit testing; Continuous Deployment mandates pair programming.</span>
    </div>
  </div>

  <div class="quiz-fb state-idle">
    <div class="fb-head">
      <span class="fb-msg">👉 Click an option above to test your understanding</span>
      <span class="btn-retry" style="display: none;">↺ Retry</span>
    </div>
    <div class="fb-body">
      <strong>💡 Correct Answer: B</strong> — Continuous Delivery ensures that every build passing the automated pipeline is immediately deployable to production, but waits for a human business decision. Continuous Deployment automatically promotes every passing build straight to production with zero manual gates.
    </div>

</div>
</div>

<!--
Let us examine Question 22: Continuous Delivery vs. Deployment.

The core challenge asks: What is the defining operational distinction between &quot;Continuous Delivery&quot; and &quot;Continuous Deployment&quot;?

Option B is correct because: Continuous Delivery ensures that every build passing the automated pipeline is immediately deployable to production, but waits for a human business decision. Continuous Deployment automatically promotes every passing build straight to production with zero manual gates.

To summarize this slide, remember this key takeaway: Continuous Delivery vs. Deployment highlights that software engineering requires disciplined problem definition rather than ad-hoc speculation.
-->

---
<!-- header: 'Ch 2. Development Processes | Q23 of 55 ▾' -->

<div class="quiz-layout">
  <div class="quiz-meta">
    <span class="quiz-tag">Ch 2. Development Processes • Question 23</span>
    <span class="quiz-prog">Topic: Automated CI/CD Quality Gates</span>
  </div>

  <div class="quiz-qbox">
    In modern AI Specification-Driven development, what is the primary role of automated CI/CD verification gates?
  </div>

  <div class="quiz-grid">
    <div class="quiz-choice" data-opt="A" data-correct="false">
      <span class="q-badge">A</span>
      <span class="q-text">To prevent human developers from reviewing artificial intelligence output.</span>
    </div>
    <div class="quiz-choice" data-opt="B" data-correct="true">
      <span class="q-badge">B</span>
      <span class="q-text">To enforce deterministic quality, test compliance, and defect containment before AI-generated code merges into production.</span>
    </div>
    <div class="quiz-choice" data-opt="C" data-correct="false">
      <span class="q-badge">C</span>
      <span class="q-text">To convert natural language prompts directly into cloud infrastructure invoices.</span>
    </div>
    <div class="quiz-choice" data-opt="D" data-correct="false">
      <span class="q-badge">D</span>
      <span class="q-text">To replace software specifications with unverified prompt histories.</span>
    </div>
  </div>

  <div class="quiz-fb state-idle">
    <div class="fb-head">
      <span class="fb-msg">👉 Click an option above to test your understanding</span>
      <span class="btn-retry" style="display: none;">↺ Retry</span>
    </div>
    <div class="fb-body">
      <strong>💡 Correct Answer: B</strong> — AI coding agents can generate code rapidly, but they may introduce subtle hallucinations or security flaws. Automated CI/CD gates provide deterministic verification barriers that prevent unverified code from reaching production.
    </div>

</div>
</div>

<!--
Let us examine Question 23: Automated CI/CD Quality Gates.

The core challenge asks: In modern AI Specification-Driven development, what is the primary role of automated CI/CD verification gates?

Option B is correct because: AI coding agents can generate code rapidly, but they may introduce subtle hallucinations or security flaws. Automated CI/CD gates provide deterministic verification barriers that prevent unverified code from reaching production.

To summarize this slide, remember this key takeaway: Automated CI/CD Quality Gates highlights that software engineering requires disciplined problem definition rather than ad-hoc speculation.
-->

---
<!-- _class: lead -->
<!-- header: 'Ch 3. Requirements Engineering | Overview ▾' -->

# **Chapter 3. Requirements Engineering**
## Elicitation, Functional & Non-Functional Specifications, Modeling & Validation

> "The hardest single part of building a software system is deciding precisely what to build." — *Fred Brooks (1987)*

<div style="margin-top: 20px;">
  <span class="quiz-tag" style="font-size: 14px; padding: 6px 16px;">🎯 8 Questions (Q24 – Q31)</span>
</div>

<!--
Entering Chapter 3. Requirements Engineering.

This section challenges your grasp on the fundamental principles introduced in this chapter.

Read each scenario carefully, make your selection, and review the detailed rationale.

To summarize this slide, remember this key takeaway: Reflect critically on each question before clicking your final answer.
-->

---
<!-- header: 'Ch 3. Requirements Engineering | Q24 of 55 ▾' -->

<div class="quiz-layout">
  <div class="quiz-meta">
    <span class="quiz-tag">Ch 3. Requirements Engineering • Question 24</span>
    <span class="quiz-prog">Topic: User vs. System Requirements</span>
  </div>

  <div class="quiz-qbox">
    In requirements engineering, what is the critical operational distinction between <strong>User Requirements</strong> and <strong>System Requirements</strong>?
  </div>

  <div class="quiz-grid">
    <div class="quiz-choice" data-opt="A" data-correct="true">
      <span class="q-badge">A</span>
      <span class="q-text">User requirements are high-level stakeholder goals; system requirements are detailed functional contracts for developers.</span>
    </div>
    <div class="quiz-choice" data-opt="B" data-correct="false">
      <span class="q-badge">B</span>
      <span class="q-text">User requirements specify UI wireframes; system requirements specify backend database schemas.</span>
    </div>
    <div class="quiz-choice" data-opt="C" data-correct="false">
      <span class="q-badge">C</span>
      <span class="q-text">User requirements can never change; system requirements are refactored continuously during daily scrums.</span>
    </div>
    <div class="quiz-choice" data-opt="D" data-correct="false">
      <span class="q-badge">D</span>
      <span class="q-text">User requirements come from external legal auditors; system requirements are generated by compiler tools.</span>
    </div>
  </div>

  <div class="quiz-fb state-idle">
    <div class="fb-head">
      <span class="fb-msg">👉 Click an option above to test your understanding</span>
      <span class="btn-retry" style="display: none;">↺ Retry</span>
    </div>
    <div class="fb-body">
      <strong>💡 Correct Answer: A</strong> — User requirements communicate the overarching business capabilities to non-technical stakeholders, while system requirements bridge those desires into precise, contract-level engineering specifications.
    </div>

</div>
</div>

<!--
Let us examine Question 24: User vs. System Requirements.

The core challenge asks: In requirements engineering, what is the critical operational distinction between **User Requirements** and **System Requirements**?

Option A is correct because: User requirements communicate the overarching business capabilities to non-technical stakeholders, while system requirements bridge those desires into precise, contract-level engineering specifications.

To summarize this slide, remember this key takeaway: User vs. System Requirements highlights that software engineering requires disciplined problem definition rather than ad-hoc speculation.
-->

---
<!-- header: 'Ch 3. Requirements Engineering | Q25 of 55 ▾' -->

<div class="quiz-layout">
  <div class="quiz-meta">
    <span class="quiz-tag">Ch 3. Requirements Engineering • Question 25</span>
    <span class="quiz-prog">Topic: Domain Requirements (UberEats)</span>
  </div>

  <div class="quiz-qbox">
    Consider the following specification for the UberEats platform: <em>&ldquo;Due to municipal food hygiene regulations, perishable warm food delivery transit time shall not exceed 45 minutes, and containers must maintain a temperature above 60°C throughout transit.&rdquo;</em> What category of software requirement does this statement represent?
  </div>

  <div class="quiz-grid">
    <div class="quiz-choice" data-opt="A" data-correct="true">
      <span class="q-badge">A</span>
      <span class="q-text">Domain Requirement (a constraint imposed by the operational environment, industry regulations, or physical laws)</span>
    </div>
    <div class="quiz-choice" data-opt="B" data-correct="false">
      <span class="q-badge">B</span>
      <span class="q-text">Functional Requirement (a specification of an active software computation, user feature, or system service)</span>
    </div>
    <div class="quiz-choice" data-opt="C" data-correct="false">
      <span class="q-badge">C</span>
      <span class="q-text">Non-Functional Requirement (a general software quality attribute concerning performance, scalability, or uptime)</span>
    </div>
    <div class="quiz-choice" data-opt="D" data-correct="false">
      <span class="q-badge">D</span>
      <span class="q-text">User Requirement (a high-level, natural-language goal or business vision expressed by end consumers)</span>
    </div>
  </div>

  <div class="quiz-fb state-idle">
    <div class="fb-head">
      <span class="fb-msg">👉 Click an option above to test your understanding</span>
      <span class="btn-retry" style="display: none;">↺ Retry</span>
    </div>
    <div class="fb-body">
      <strong>💡 Correct Answer: A</strong> — While this requirement mentions a 45-minute timing constraint, it does not arise from user preference or general system performance tuning. Instead, it is dictated by external municipal health laws and thermodynamic physical properties of food safety. In software engineering, constraints that originate from industry regulations, physics, or the operating domain are classified as Domain Requirements.
    </div>

</div>
</div>

<!--
Let us examine Question 25: Domain Requirements (UberEats).

The core challenge asks: Consider the following specification for the UberEats platform: > *&quot;Due to municipal food hygiene regulations, perishable warm food delivery transit time shall not exceed 45 minutes, and containers must maintain a temperature above 60°C throughout transit.&quot;* What category of software requirement does this statement represent?

Option A is correct because: While this requirement mentions a 45-minute timing constraint, it does not arise from user preference or general system performance tuning. Instead, it is dictated by external municipal health laws and thermodynamic physical properties of food safety. In software engineering, constraints that originate from industry regulations, physics, or the operating domain are classified as Domain Requirements.

To summarize this slide, remember this key takeaway: Domain Requirements (UberEats) highlights that software engineering requires disciplined problem definition rather than ad-hoc speculation.
-->

---
<!-- header: 'Ch 3. Requirements Engineering | Q26 of 55 ▾' -->

<div class="quiz-layout">
  <div class="quiz-meta">
    <span class="quiz-tag">Ch 3. Requirements Engineering • Question 26</span>
    <span class="quiz-prog">Topic: Verifiable & Measurable NFRs</span>
  </div>

  <div class="quiz-qbox">
    A client provides an imprecise non-functional goal: <em>&quot;The order checkout system must be blazing fast and highly reliable.&quot;</em> Which of the following correctly transforms this vague goal into a <strong>verifiable, testable engineering metric</strong>?
  </div>

  <div class="quiz-grid">
    <div class="quiz-choice" data-opt="A" data-correct="true">
      <span class="q-badge">A</span>
      <span class="q-text">99% of checkouts shall have response time $\le 500$ ms, and peak uptime shall be $\ge 99.95\%$.</span>
    </div>
    <div class="quiz-choice" data-opt="B" data-correct="false">
      <span class="q-badge">B</span>
      <span class="q-text">The checkout UI shall use sleek animations so customers perceive maximum speed.</span>
    </div>
    <div class="quiz-choice" data-opt="C" data-correct="false">
      <span class="q-badge">C</span>
      <span class="q-text">All checkout services shall use memory-safe code to guarantee bug-free execution.</span>
    </div>
    <div class="quiz-choice" data-opt="D" data-correct="false">
      <span class="q-badge">D</span>
      <span class="q-text">The cloud database shall allocate unlimited RAM whenever transaction load increases.</span>
    </div>
  </div>

  <div class="quiz-fb state-idle">
    <div class="fb-head">
      <span class="fb-msg">👉 Click an option above to test your understanding</span>
      <span class="btn-retry" style="display: none;">↺ Retry</span>
    </div>
    <div class="fb-body">
      <strong>💡 Correct Answer: A</strong> — A verifiable NFR must be quantifiable so that test engineers can objectively measure pass or fail. Specifying 95th- or 99th-percentile latency under 500 milliseconds and four-nines availability provides an unambiguous, enforceable engineering contract.
    </div>

</div>
</div>

<!--
Let us examine Question 26: Verifiable & Measurable NFRs.

The core challenge asks: A client provides an imprecise non-functional goal: *&quot;The order checkout system must be blazing fast and highly reliable.&quot;* Which of the following correctly transforms this vague goal into a **verifiable, testable engineering metric**?

Option A is correct because: A verifiable NFR must be quantifiable so that test engineers can objectively measure pass or fail. Specifying 95th- or 99th-percentile latency under 500 milliseconds and four-nines availability provides an unambiguous, enforceable engineering contract.

To summarize this slide, remember this key takeaway: Verifiable & Measurable NFRs highlights that software engineering requires disciplined problem definition rather than ad-hoc speculation.
-->

---
<!-- header: 'Ch 3. Requirements Engineering | Q27 of 55 ▾' -->

<div class="quiz-layout">
  <div class="quiz-meta">
    <span class="quiz-tag">Ch 3. Requirements Engineering • Question 27</span>
    <span class="quiz-prog">Topic: Root Cause & The 5 Whys Heuristic</span>
  </div>

  <div class="quiz-qbox">
    During a requirements elicitation interview, an executive insists: <em>&quot;Our clinical software must include a blockchain ledger to record patient vitals.&quot;</em> What is the most effective engineering interview heuristic to apply?
  </div>

  <div class="quiz-grid">
    <div class="quiz-choice" data-opt="A" data-correct="true">
      <span class="q-badge">A</span>
      <span class="q-text">Apply the &quot;5 Whys&quot; to investigate the underlying data integrity and audit problem rather than prematurely locking in the suggested technology.</span>
    </div>
    <div class="quiz-choice" data-opt="B" data-correct="false">
      <span class="q-badge">B</span>
      <span class="q-text">Immediately begin drafting smart contracts and relational database schemas for the requested blockchain feature.</span>
    </div>
    <div class="quiz-choice" data-opt="C" data-correct="false">
      <span class="q-badge">C</span>
      <span class="q-text">Reject the executive's request outright because non-technical stakeholders are prohibited from proposing system capabilities.</span>
    </div>
    <div class="quiz-choice" data-opt="D" data-correct="false">
      <span class="q-badge">D</span>
      <span class="q-text">Politely terminate the interview and switch exclusively to passive workplace observation.</span>
    </div>
  </div>

  <div class="quiz-fb state-idle">
    <div class="fb-head">
      <span class="fb-msg">👉 Click an option above to test your understanding</span>
      <span class="btn-retry" style="display: none;">↺ Retry</span>
    </div>
    <div class="fb-body">
      <strong>💡 Correct Answer: A</strong> — Stakeholders frequently suggest specific technical tools because they heard a buzzword, when their real business requirement is data integrity or regulatory traceability. An engineer's job is to uncover the underlying problem, not prematurely implement proposed technical band-aids.
    </div>

</div>
</div>

<!--
Let us examine Question 27: Root Cause & The 5 Whys Heuristic.

The core challenge asks: During a requirements elicitation interview, an executive insists: *&quot;Our clinical software must include a blockchain ledger to record patient vitals.&quot;* What is the most effective engineering interview heuristic to apply?

Option A is correct because: Stakeholders frequently suggest specific technical tools because they heard a buzzword, when their real business requirement is data integrity or regulatory traceability. An engineer's job is to uncover the underlying problem, not prematurely implement proposed technical band-aids.

To summarize this slide, remember this key takeaway: Root Cause & The 5 Whys Heuristic highlights that software engineering requires disciplined problem definition rather than ad-hoc speculation.
-->

---
<!-- header: 'Ch 3. Requirements Engineering | Q28 of 55 ▾' -->

<div class="quiz-layout">
  <div class="quiz-meta">
    <span class="quiz-tag">Ch 3. Requirements Engineering • Question 28</span>
    <span class="quiz-prog">Topic: Ethnography & Tacit Knowledge</span>
  </div>

  <div class="quiz-qbox">
    In requirements engineering, why is <strong>Ethnography (workplace observation)</strong> uniquely vital when analyzing complex operational environments such as hospital emergency rooms or air traffic control?
  </div>

  <div class="quiz-grid">
    <div class="quiz-choice" data-opt="A" data-correct="true">
      <span class="q-badge">A</span>
      <span class="q-text">It uncovers tacit knowledge—ingrained habits, physical workarounds, and unwritten shortcuts that users perform automatically but never mention during interviews.</span>
    </div>
    <div class="quiz-choice" data-opt="B" data-correct="false">
      <span class="q-badge">B</span>
      <span class="q-text">It automatically compiles natural language requirements directly into executable acceptance test suites without human intervention.</span>
    </div>
    <div class="quiz-choice" data-opt="C" data-correct="false">
      <span class="q-badge">C</span>
      <span class="q-text">It eliminates the need for subsequent software architecture design, database modeling, or code review phases.</span>
    </div>
    <div class="quiz-choice" data-opt="D" data-correct="false">
      <span class="q-badge">D</span>
      <span class="q-text">It guarantees that the resulting software requirements will achieve 100% mathematical completeness on the initial development sprint.</span>
    </div>
  </div>

  <div class="quiz-fb state-idle">
    <div class="fb-head">
      <span class="fb-msg">👉 Click an option above to test your understanding</span>
      <span class="btn-retry" style="display: none;">↺ Retry</span>
    </div>
    <div class="fb-body">
      <strong>💡 Correct Answer: A</strong> — People often cannot articulate everything they do because habits become second nature. By observing practitioners in their actual physical workspace, engineers uncover critical tacit knowledge—like sticky notes, manual spreadsheets, and physical handoffs—that never appear in official manuals or interviews.
    </div>

</div>
</div>

<!--
Let us examine Question 28: Ethnography & Tacit Knowledge.

The core challenge asks: In requirements engineering, why is **Ethnography (workplace observation)** uniquely vital when analyzing complex operational environments such as hospital emergency rooms or air traffic control?

Option A is correct because: People often cannot articulate everything they do because habits become second nature. By observing practitioners in their actual physical workspace, engineers uncover critical tacit knowledge—like sticky notes, manual spreadsheets, and physical handoffs—that never appear in official manuals or interviews.

To summarize this slide, remember this key takeaway: Ethnography & Tacit Knowledge highlights that software engineering requires disciplined problem definition rather than ad-hoc speculation.
-->

---
<!-- header: 'Ch 3. Requirements Engineering | Q29 of 55 ▾' -->

<div class="quiz-layout">
  <div class="quiz-meta">
    <span class="quiz-tag">Ch 3. Requirements Engineering • Question 29</span>
    <span class="quiz-prog">Topic: Use Case Diagrams vs. Descriptions</span>
  </div>

  <div class="quiz-qbox">
    A software engineering team creates a UML Use Case Diagram showing an actor connected to the &quot;Withdraw Cash&quot; use case. Why must engineers author a detailed textual <strong>Use Case Description</strong> in addition to the diagram?
  </div>

  <div class="quiz-grid">
    <div class="quiz-choice" data-opt="A" data-correct="true">
      <span class="q-badge">A</span>
      <span class="q-text">Diagrams only show high-level scope; descriptions define sequential flows, preconditions, postconditions, and exception handling.</span>
    </div>
    <div class="quiz-choice" data-opt="B" data-correct="false">
      <span class="q-badge">B</span>
      <span class="q-text">UML diagrams cannot be rendered by web browsers without accompanying markdown text.</span>
    </div>
    <div class="quiz-choice" data-opt="C" data-correct="false">
      <span class="q-badge">C</span>
      <span class="q-text">Compilers require use case descriptions to allocate heap memory for actor threads.</span>
    </div>
    <div class="quiz-choice" data-opt="D" data-correct="false">
      <span class="q-badge">D</span>
      <span class="q-text">Descriptions convert non-functional requirements into automated GUI wireframes.</span>
    </div>
  </div>

  <div class="quiz-fb state-idle">
    <div class="fb-head">
      <span class="fb-msg">👉 Click an option above to test your understanding</span>
      <span class="btn-retry" style="display: none;">↺ Retry</span>
    </div>
    <div class="fb-body">
      <strong>💡 Correct Answer: A</strong> — A use case diagram is just a visual table of contents; it shows who interacts with what feature. But engineers cannot write code or tests from an ellipse alone. They need the textual use case description to know the exact preconditions, the sequential normal flow, and how to handle exception flows when things go wrong.
    </div>

</div>
</div>

<!--
Let us examine Question 29: Use Case Diagrams vs. Descriptions.

The core challenge asks: A software engineering team creates a UML Use Case Diagram showing an actor connected to the &quot;Withdraw Cash&quot; use case. Why must engineers author a detailed textual **Use Case Description** in addition to the diagram?

Option A is correct because: A use case diagram is just a visual table of contents; it shows who interacts with what feature. But engineers cannot write code or tests from an ellipse alone. They need the textual use case description to know the exact preconditions, the sequential normal flow, and how to handle exception flows when things go wrong.

To summarize this slide, remember this key takeaway: Use Case Diagrams vs. Descriptions highlights that software engineering requires disciplined problem definition rather than ad-hoc speculation.
-->

---
<!-- header: 'Ch 3. Requirements Engineering | Q30 of 55 ▾' -->

<div class="quiz-layout">
  <div class="quiz-meta">
    <span class="quiz-tag">Ch 3. Requirements Engineering • Question 30</span>
    <span class="quiz-prog">Topic: Exponential Cost of Late Defects</span>
  </div>

  <div class="quiz-qbox">
    Why is fixing a requirements error after software delivery significantly more expensive than fixing an error during early development?
  </div>

  <div class="quiz-grid">
    <div class="quiz-choice" data-opt="A" data-correct="false">
      <span class="q-badge">A</span>
      <span class="q-text">Requirements documents cannot be legally modified once signed by clients.</span>
    </div>
    <div class="quiz-choice" data-opt="B" data-correct="true">
      <span class="q-badge">B</span>
      <span class="q-text">A late fix requires redesigning, recoding, retesting, and redeploying cascading components that were built on the flawed premise.</span>
    </div>
    <div class="quiz-choice" data-opt="C" data-correct="false">
      <span class="q-badge">C</span>
      <span class="q-text">Compilers automatically lock code repositories against changes after the first production release.</span>
    </div>
    <div class="quiz-choice" data-opt="D" data-correct="false">
      <span class="q-badge">D</span>
      <span class="q-text">Automated unit tests lose their validity after code has been deployed to cloud environments.</span>
    </div>
  </div>

  <div class="quiz-fb state-idle">
    <div class="fb-head">
      <span class="fb-msg">👉 Click an option above to test your understanding</span>
      <span class="btn-retry" style="display: none;">↺ Retry</span>
    </div>
    <div class="fb-body">
      <strong>💡 Correct Answer: B</strong> — When a requirement defect escapes into production, all the downstream work built on that false premise—the architectural design, database schemas, API contracts, frontend views, and automated tests—must be ripped out and rebuilt. That cascading rework is what causes the 100x cost explosion.
    </div>

</div>
</div>

<!--
Let us examine Question 30: Exponential Cost of Late Defects.

The core challenge asks: Why is fixing a requirements error after software delivery significantly more expensive than fixing an error during early development?

Option B is correct because: When a requirement defect escapes into production, all the downstream work built on that false premise—the architectural design, database schemas, API contracts, frontend views, and automated tests—must be ripped out and rebuilt. That cascading rework is what causes the 100x cost explosion.

To summarize this slide, remember this key takeaway: Exponential Cost of Late Defects highlights that software engineering requires disciplined problem definition rather than ad-hoc speculation.
-->

---
<!-- header: 'Ch 3. Requirements Engineering | Q31 of 55 ▾' -->

<div class="quiz-layout">
  <div class="quiz-meta">
    <span class="quiz-tag">Ch 3. Requirements Engineering • Question 31</span>
    <span class="quiz-prog">Topic: LLM Hallucinations in Requirements</span>
  </div>

  <div class="quiz-qbox">
    When software engineering teams use Large Language Models (LLMs) to generate requirements specifications from stakeholder interview transcripts, what is the primary operational risk requiring human-in-the-loop verification?
  </div>

  <div class="quiz-grid">
    <div class="quiz-choice" data-opt="A" data-correct="true">
      <span class="q-badge">A</span>
      <span class="q-text">The LLM may hallucinate plausible-sounding but fictitious business logic, omitted edge-case constraints, and non-existent external API integrations.</span>
    </div>
    <div class="quiz-choice" data-opt="B" data-correct="false">
      <span class="q-badge">B</span>
      <span class="q-text">The LLM cannot output text formatted in Markdown bullet points or standard user story Given-When-Then acceptance criteria.</span>
    </div>
    <div class="quiz-choice" data-opt="C" data-correct="false">
      <span class="q-badge">C</span>
      <span class="q-text">The LLM will consume excessive server memory and cause database deadlock errors across production microservice clusters.</span>
    </div>
    <div class="quiz-choice" data-opt="D" data-correct="false">
      <span class="q-badge">D</span>
      <span class="q-text">The LLM strictly enforces waterfall development practices and refuses to generate requirements for iterative agile sprint cycles.</span>
    </div>
  </div>

  <div class="quiz-fb state-idle">
    <div class="fb-head">
      <span class="fb-msg">👉 Click an option above to test your understanding</span>
      <span class="btn-retry" style="display: none;">↺ Retry</span>
    </div>
    <div class="fb-body">
      <strong>💡 Correct Answer: A</strong> — LLMs are fluent text predictors, not domain experts. They frequently invent plausible-sounding business rules or overlook subtle safety constraints that were never stated by the stakeholder. An experienced requirements engineer must critically audit every generated requirement.
    </div>

</div>
</div>

<!--
Let us examine Question 31: LLM Hallucinations in Requirements.

The core challenge asks: When software engineering teams use Large Language Models (LLMs) to generate requirements specifications from stakeholder interview transcripts, what is the primary operational risk requiring human-in-the-loop verification?

Option A is correct because: LLMs are fluent text predictors, not domain experts. They frequently invent plausible-sounding business rules or overlook subtle safety constraints that were never stated by the stakeholder. An experienced requirements engineer must critically audit every generated requirement.

To summarize this slide, remember this key takeaway: LLM Hallucinations in Requirements highlights that software engineering requires disciplined problem definition rather than ad-hoc speculation.
-->

---
<!-- _class: lead -->
<!-- header: 'Ch 4. System Modeling & UML | Overview ▾' -->

# **Chapter 4. Object-Oriented System Modeling & UML**
## Modeling Perspectives, Use Cases, Class, Sequence, Activity, State Machines & PlantUML

> "All models are wrong, but some are useful." — *George E. P. Box*

<div style="margin-top: 20px;">
  <span class="quiz-tag" style="font-size: 14px; padding: 6px 16px;">🎯 8 Questions (Q32 – Q39)</span>
</div>

<!--
Entering Chapter 4: Object-Oriented System Modeling & UML. This section covers 8 conceptual questions (Q32–Q39) on modeling perspectives, Use Case include/extend relationships, Composition vs. Aggregation, BCE sequence diagrams, Activity Fork/Join, State Machine actions vs. activities, and Diagram-as-Code with PlantUML.
-->
---
<!-- header: 'Ch 4. Modeling & UML | Q32 of 55 ▾' -->

<div class="quiz-layout">
  <div class="quiz-meta">
    <span class="quiz-tag">Ch 4. Modeling & UML • Question 32</span>
    <span class="quiz-prog">Topic: Modeling Perspectives</span>
  </div>

  <div class="quiz-qbox">
    A software architect wants to define <strong>how domain entity data is structured and how classes inherit and associate with each other</strong>, completely independent of runtime execution order. Which modeling perspective should the architect adopt?
  </div>

  <div class="quiz-grid">
    <div class="quiz-choice" data-opt="A" data-correct="false">
      <span class="q-badge">A</span>
      <span class="q-text">External Perspective</span>
    </div>
    <div class="quiz-choice" data-opt="B" data-correct="false">
      <span class="q-badge">B</span>
      <span class="q-text">Interaction Perspective</span>
    </div>
    <div class="quiz-choice" data-opt="C" data-correct="true">
      <span class="q-badge">C</span>
      <span class="q-text">Structural Perspective</span>
    </div>
    <div class="quiz-choice" data-opt="D" data-correct="false">
      <span class="q-badge">D</span>
      <span class="q-text">Behavioral Perspective</span>
    </div>
  </div>

  <div class="quiz-fb state-idle">
    <div class="fb-head">
      <span class="fb-msg">👉 Click an option above to test your understanding</span>
      <span class="btn-retry" style="display: none;">↺ Retry</span>
    </div>
    <div class="fb-body">
      <strong>💡 Correct Answer: C</strong> — External models the environment boundary; Interaction models message exchanges over time; Behavioral models state transitions and control workflows; only the <strong>Structural Perspective</strong> defines the static organization of data, classes, attributes, and relationships independent of execution timing.
    </div>
  </div>
</div>

<!--
Question 32 (Modeling Perspectives): Option C is correct. External models the environment boundary; Interaction models message exchanges over time; Behavioral models state transitions and control workflows; only the <strong>Structural Perspective</strong> defines the static organization of data, classes, attributes, and relationships independent of execution timing.
-->
---
<!-- header: 'Ch 4. Modeling & UML | Q33 of 55 ▾' -->

<div class="quiz-layout">
  <div class="quiz-meta">
    <span class="quiz-tag">Ch 4. Modeling & UML • Question 33</span>
    <span class="quiz-prog">Topic: UML History & Use Cases</span>
  </div>

  <div class="quiz-qbox">
    Which of the "Three Amigos" was specifically renowned for inventing <strong>Use Cases (1986)</strong> to anchor software architecture to tangible user goals?
  </div>

  <div class="quiz-grid">
    <div class="quiz-choice" data-opt="A" data-correct="false">
      <span class="q-badge">A</span>
      <span class="q-text">Grady Booch</span>
    </div>
    <div class="quiz-choice" data-opt="B" data-correct="false">
      <span class="q-badge">B</span>
      <span class="q-text">James Rumbaugh</span>
    </div>
    <div class="quiz-choice" data-opt="C" data-correct="true">
      <span class="q-badge">C</span>
      <span class="q-text">Ivar Jacobson</span>
    </div>
    <div class="quiz-choice" data-opt="D" data-correct="false">
      <span class="q-badge">D</span>
      <span class="q-text">Martin Fowler</span>
    </div>
  </div>

  <div class="quiz-fb state-idle">
    <div class="fb-head">
      <span class="fb-msg">👉 Click an option above to test your understanding</span>
      <span class="btn-retry" style="display: none;">↺ Retry</span>
    </div>
    <div class="fb-body">
      <strong>💡 Correct Answer: C</strong> — <strong>Ivar Jacobson</strong> introduced Use Cases at Ericsson in 1986 to anchor architectures in user-driven goals. Grady Booch pioneered the Booch Method, James Rumbaugh developed OMT, and Martin Fowler authored <em>UML Distilled</em> (though he was not one of the Three Amigos).
    </div>
  </div>
</div>

<!--
Question 33 (UML History & Use Cases): Option C is correct. <strong>Ivar Jacobson</strong> introduced Use Cases at Ericsson in 1986 to anchor architectures in user-driven goals. Grady Booch pioneered the Booch Method, James Rumbaugh developed OMT, and Martin Fowler authored <em>UML Distilled</em> (though he was not one of the Three Amigos).
-->
---
<!-- header: 'Ch 4. Modeling & UML | Q34 of 55 ▾' -->

<div class="quiz-layout">
  <div class="quiz-meta">
    <span class="quiz-tag">Ch 4. Modeling & UML • Question 34</span>
    <span class="quiz-prog">Topic: Use Case Relationships</span>
  </div>

  <div class="quiz-qbox">
    In our Food Delivery Use Case Model, why does <code>Apply Promo Voucher</code> point to <code>Place Food Order</code> with <code>&lt;&lt;extend&gt;&gt;</code>, while <code>Place Food Order</code> points to <code>Process Payment</code> with <code>&lt;&lt;include&gt;&gt;</code>?
  </div>

  <div class="quiz-grid">
    <div class="quiz-choice" data-opt="A" data-correct="false">
      <span class="q-badge">A</span>
      <span class="q-text">Voucher application is mandatory for all orders; payment is optional.</span>
    </div>
    <div class="quiz-choice" data-opt="B" data-correct="true">
      <span class="q-badge">B</span>
      <span class="q-text">Vouchers are conditional optional behavior; payment is mandatory shared execution.</span>
    </div>
    <div class="quiz-choice" data-opt="C" data-correct="false">
      <span class="q-badge">C</span>
      <span class="q-text">Vouchers are executed by supporting actors; payment is executed by primary actors.</span>
    </div>
    <div class="quiz-choice" data-opt="D" data-correct="false">
      <span class="q-badge">D</span>
      <span class="q-text">Vouchers represent class inheritance; payment represents object composition.</span>
    </div>
  </div>

  <div class="quiz-fb state-idle">
    <div class="fb-head">
      <span class="fb-msg">👉 Click an option above to test your understanding</span>
      <span class="btn-retry" style="display: none;">↺ Retry</span>
    </div>
    <div class="fb-body">
      <strong>💡 Correct Answer: B</strong> — Applying a promo voucher is optional conditional behavior (<code>&lt;&lt;extend&gt;&gt;</code>)—orders succeed fine without a coupon. Processing payment is mandatory shared execution (<code>&lt;&lt;include&gt;&gt;</code>) required by every placed order.
    </div>
  </div>
</div>

<!--
Question 34 (Use Case Relationships): Option B is correct. Applying a promo voucher is optional conditional behavior (<code>&lt;&lt;extend&gt;&gt;</code>)—orders succeed fine without a coupon. Processing payment is mandatory shared execution (<code>&lt;&lt;include&gt;&gt;</code>) required by every placed order.
-->
---
<!-- header: 'Ch 4. Modeling & UML | Q35 of 55 ▾' -->

<div class="quiz-layout">
  <div class="quiz-meta">
    <span class="quiz-tag">Ch 4. Modeling & UML • Question 35</span>
    <span class="quiz-prog">Topic: Composition vs. Aggregation</span>
  </div>

  <div class="quiz-qbox">
    In our Food Delivery Class Diagram, why is the relationship between <code>Order</code> and <code>OrderItem</code> modeled as <strong>Composition (◆)</strong>, whereas <code>Order</code> and <code>Courier</code> is modeled as <strong>Aggregation (◇)</strong>?
  </div>

  <div class="quiz-grid">
    <div class="quiz-choice" data-opt="A" data-correct="false">
      <span class="q-badge">A</span>
      <span class="q-text">An <code>OrderItem</code> can exist independently, but a <code>Courier</code> cannot exist without an <code>Order</code>.</span>
    </div>
    <div class="quiz-choice" data-opt="B" data-correct="true">
      <span class="q-badge">B</span>
      <span class="q-text">An <code>OrderItem</code> is destroyed with its parent <code>Order</code>, whereas a <code>Courier</code> maintains an independent lifecycle.</span>
    </div>
    <div class="quiz-choice" data-opt="C" data-correct="false">
      <span class="q-badge">C</span>
      <span class="q-text">Composition represents inheritance between classes, while aggregation represents method invocation.</span>
    </div>
    <div class="quiz-choice" data-opt="D" data-correct="false">
      <span class="q-badge">D</span>
      <span class="q-text">Composition requires zero-to-one multiplicity, while aggregation requires one-to-many multiplicity.</span>
    </div>
  </div>

  <div class="quiz-fb state-idle">
    <div class="fb-head">
      <span class="fb-msg">👉 Click an option above to test your understanding</span>
      <span class="btn-retry" style="display: none;">↺ Retry</span>
    </div>
    <div class="fb-body">
      <strong>💡 Correct Answer: B</strong> — Under <strong>Composition (◆)</strong>, child lifecycles are strictly bound to the parent—deleting an <code>Order</code> cascade-deletes every <code>OrderItem</code>. Under <strong>Aggregation (◇)</strong>, a freelance <code>Courier</code> continues existing independently whether assigned to an order or not.
    </div>
  </div>
</div>

<!--
Question 35 (Composition vs. Aggregation): Option B is correct. Under <strong>Composition (◆)</strong>, child lifecycles are strictly bound to the parent—deleting an <code>Order</code> cascade-deletes every <code>OrderItem</code>. Under <strong>Aggregation (◇)</strong>, a freelance <code>Courier</code> continues existing independently whether assigned to an order or not.
-->
---
<!-- header: 'Ch 4. Modeling & UML | Q36 of 55 ▾' -->

<div class="quiz-layout">
  <div class="quiz-meta">
    <span class="quiz-tag">Ch 4. Modeling & UML • Question 36</span>
    <span class="quiz-prog">Topic: BCE Sequence Architecture</span>
  </div>

  <div class="quiz-qbox">
    In a Boundary-Control-Entity (BCE) sequence diagram, which object should receive the customer's <code>submitOrder()</code> event from the checkout UI boundary?
  </div>

  <div class="quiz-grid">
    <div class="quiz-choice" data-opt="A" data-correct="false">
      <span class="q-badge">A</span>
      <span class="q-text">The <code>Order</code> entity object to immediately save database state.</span>
    </div>
    <div class="quiz-choice" data-opt="B" data-correct="false">
      <span class="q-badge">B</span>
      <span class="q-text">The <code>PaymentGatewayAPI</code> boundary object to process payment immediately.</span>
    </div>
    <div class="quiz-choice" data-opt="C" data-correct="true">
      <span class="q-badge">C</span>
      <span class="q-text">The <code>OrderController</code> control object to orchestrate business validation and service calls.</span>
    </div>
    <div class="quiz-choice" data-opt="D" data-correct="false">
      <span class="q-badge">D</span>
      <span class="q-text">The <code>Restaurant</code> entity object to confirm kitchen capacity.</span>
    </div>
  </div>

  <div class="quiz-fb state-idle">
    <div class="fb-head">
      <span class="fb-msg">👉 Click an option above to test your understanding</span>
      <span class="btn-retry" style="display: none;">↺ Retry</span>
    </div>
    <div class="fb-body">
      <strong>💡 Correct Answer: C</strong> — In BCE architecture, UI boundary objects must never bypass control logic to touch database entities or external gateways directly. The event must go first to the <code>OrderController</code> <strong>control object</strong> to validate business rules, check stock, process payment, and persist the order.
    </div>
  </div>
</div>

<!--
Question 36 (BCE Sequence Architecture): Option C is correct. In BCE architecture, UI boundary objects must never bypass control logic to touch database entities or external gateways directly. The event must go first to the <code>OrderController</code> <strong>control object</strong> to validate business rules, check stock, process payment, and persist the order.
-->
---
<!-- header: 'Ch 4. Modeling & UML | Q37 of 55 ▾' -->

<div class="quiz-layout">
  <div class="quiz-meta">
    <span class="quiz-tag">Ch 4. Modeling & UML • Question 37</span>
    <span class="quiz-prog">Topic: Activity Diagrams: Fork vs. Decision</span>
  </div>

  <div class="quiz-qbox">
    In a UML Activity Diagram, what is the critical behavioral difference between a <strong>Fork/Join</strong> synchronization bar and a <strong>Decision/Merge</strong> diamond?
  </div>

  <div class="quiz-grid">
    <div class="quiz-choice" data-opt="A" data-correct="true">
      <span class="q-badge">A</span>
      <span class="q-text">Fork/Join splits and synchronizes concurrent parallel threads; Decision/Merge evaluates guards to pick exactly one mutually exclusive branch.</span>
    </div>
    <div class="quiz-choice" data-opt="B" data-correct="false">
      <span class="q-badge">B</span>
      <span class="q-text">Fork/Join is used for sequential database transactions; Decision/Merge is used for swimlane partitioning.</span>
    </div>
    <div class="quiz-choice" data-opt="C" data-correct="false">
      <span class="q-badge">C</span>
      <span class="q-text">Fork/Join models class inheritance; Decision/Merge models object creation.</span>
    </div>
    <div class="quiz-choice" data-opt="D" data-correct="false">
      <span class="q-badge">D</span>
      <span class="q-text">Fork/Join requires human operator approval; Decision/Merge is executed by automated timers.</span>
    </div>
  </div>

  <div class="quiz-fb state-idle">
    <div class="fb-head">
      <span class="fb-msg">👉 Click an option above to test your understanding</span>
      <span class="btn-retry" style="display: none;">↺ Retry</span>
    </div>
    <div class="fb-body">
      <strong>💡 Correct Answer: A</strong> — A <strong>Fork/Join</strong> bar splits execution into concurrent parallel threads running simultaneously and waits for all to finish before continuing, whereas a <strong>Decision/Merge</strong> diamond evaluates guard conditions to select one mutually exclusive execution branch.
    </div>
  </div>
</div>

<!--
Question 37 (Activity Diagrams: Fork vs. Decision): Option A is correct. A <strong>Fork/Join</strong> bar splits execution into concurrent parallel threads running simultaneously and waits for all to finish before continuing, whereas a <strong>Decision/Merge</strong> diamond evaluates guard conditions to select one mutually exclusive execution branch.
-->
---
<!-- header: 'Ch 4. Modeling & UML | Q38 of 55 ▾' -->

<div class="quiz-layout">
  <div class="quiz-meta">
    <span class="quiz-tag">Ch 4. Modeling & UML • Question 38</span>
    <span class="quiz-prog">Topic: State Machine Actions vs. Activities</span>
  </div>

  <div class="quiz-qbox">
    In a UML State Machine, what is the critical architectural difference between an <strong>Action</strong> (such as <code>/ refundCharge()</code> or <code>entry / startTimer()</code>) and an <strong>Activity</strong> (<code>do / playAudio()</code>)?
  </div>

  <div class="quiz-grid">
    <div class="quiz-choice" data-opt="A" data-correct="true">
      <span class="q-badge">A</span>
      <span class="q-text">Actions are instantaneous, atomic, and non-interruptible; Activities are ongoing computations that take time and can be interrupted by incoming events.</span>
    </div>
    <div class="quiz-choice" data-opt="B" data-correct="false">
      <span class="q-badge">B</span>
      <span class="q-text">Actions are written in Python code; Activities are written in SQL queries.</span>
    </div>
    <div class="quiz-choice" data-opt="C" data-correct="false">
      <span class="q-badge">C</span>
      <span class="q-text">Actions only apply to class diagrams; Activities only apply to sequence diagrams.</span>
    </div>
    <div class="quiz-choice" data-opt="D" data-correct="false">
      <span class="q-badge">D</span>
      <span class="q-text">Actions represent manual human tasks; Activities are executed by database servers.</span>
    </div>
  </div>

  <div class="quiz-fb state-idle">
    <div class="fb-head">
      <span class="fb-msg">👉 Click an option above to test your understanding</span>
      <span class="btn-retry" style="display: none;">↺ Retry</span>
    </div>
    <div class="fb-body">
      <strong>💡 Correct Answer: A</strong> — In formal UML State Machine semantics, an <strong>Action</strong> (transition action, <code>entry/</code>, <code>exit/</code>) completes in zero logical time and cannot be interrupted, whereas a <strong>do / Activity</strong> runs continuously over time while inside the state and halts immediately when an outgoing transition fires.
    </div>
  </div>
</div>

<!--
Question 38 (State Machine Actions vs. Activities): Option A is correct. In formal UML State Machine semantics, an <strong>Action</strong> (transition action, <code>entry/</code>, <code>exit/</code>) completes in zero logical time and cannot be interrupted, whereas a <strong>do / Activity</strong> runs continuously over time while inside the state and halts immediately when an outgoing transition fires.
-->
---
<!-- header: 'Ch 4. Modeling & UML | Q39 of 55 ▾' -->

<div class="quiz-layout">
  <div class="quiz-meta">
    <span class="quiz-tag">Ch 4. Modeling & UML • Question 39</span>
    <span class="quiz-prog">Topic: Text-Based Modeling (PlantUML)</span>
  </div>

  <div class="quiz-qbox">
    What is the primary engineering advantage of using text-based diagramming tools like <strong>PlantUML</strong> over traditional proprietary GUI drawing software?
  </div>

  <div class="quiz-grid">
    <div class="quiz-choice" data-opt="A" data-correct="false">
      <span class="q-badge">A</span>
      <span class="q-text">PlantUML eliminates the need to understand software architecture and UML principles.</span>
    </div>
    <div class="quiz-choice" data-opt="B" data-correct="true">
      <span class="q-badge">B</span>
      <span class="q-text">Text markup can be version-controlled in Git, diffed in Pull Requests, and automated in CI/CD pipelines.</span>
    </div>
    <div class="quiz-choice" data-opt="C" data-correct="false">
      <span class="q-badge">C</span>
      <span class="q-text">PlantUML automatically generates full production databases and microservices without writing code.</span>
    </div>
    <div class="quiz-choice" data-opt="D" data-correct="false">
      <span class="q-badge">D</span>
      <span class="q-text">PlantUML is strictly limited to class diagrams and cannot model dynamic workflows.</span>
    </div>
  </div>

  <div class="quiz-fb state-idle">
    <div class="fb-head">
      <span class="fb-msg">👉 Click an option above to test your understanding</span>
      <span class="btn-retry" style="display: none;">↺ Retry</span>
    </div>
    <div class="fb-body">
      <strong>💡 Correct Answer: B</strong> — PlantUML brings <strong>Diagram-as-Code</strong> into modern engineering workflows: plain-text definitions can be version-controlled in Git, reviewed line-by-line in Pull Requests, and automatically compiled into living documentation within CI/CD pipelines.
    </div>
  </div>
</div>

<!--
Question 39 (Text-Based Modeling (PlantUML)): Option B is correct. PlantUML brings <strong>Diagram-as-Code</strong> into modern engineering workflows: plain-text definitions can be version-controlled in Git, reviewed line-by-line in Pull Requests, and automatically compiled into living documentation within CI/CD pipelines.
-->
---
<!-- _class: lead -->
<!-- header: 'Ch 5. Design & Architecture | Overview ▾' -->

# **Chapter 5. Software Design, Architecture & OO Principles**
## Cohesion & Coupling, Architectural Patterns, Design by Contract (DbC), SOLID & Polyglot Storage

> "Good architecture makes the system easy to understand, easy to develop, easy to maintain, and easy to deploy." — *Robert C. Martin*

<div style="margin-top: 20px;">
  <span class="quiz-tag" style="font-size: 14px; padding: 6px 16px;">🎯 5 Questions (Q40 – Q44)</span>
</div>

<!--
Entering Chapter 5: Software Design, Architecture & OO Principles. This section covers 5 conceptual questions (Q40–Q44) examining High Cohesion & Low Coupling, Microservices fault isolation, Design by Contract with Component Diagrams, SOLID Open/Closed Principle, and Polyglot Persistence.
-->
---
<!-- header: 'Ch 5. Design & Arch | Q40 of 55 ▾' -->

<div class="quiz-layout">
  <div class="quiz-meta">
    <span class="quiz-tag">Ch 5. Design & Arch • Question 40</span>
    <span class="quiz-prog">Topic: Cohesion & Coupling</span>
  </div>

  <div class="quiz-qbox">
    In software system design, what is the primary practical benefit of combining <strong>High Cohesion</strong> with <strong>Low Coupling</strong>?
  </div>

  <div class="quiz-grid">
    <div class="quiz-choice" data-opt="A" data-correct="false">
      <span class="q-badge">A</span>
      <span class="q-text">Maximizes raw CPU execution speed by inlining all helper methods into one monolithic binary executable.</span>
    </div>
    <div class="quiz-choice" data-opt="B" data-correct="true">
      <span class="q-badge">B</span>
      <span class="q-text">Isolates internal class changes behind clean boundaries so modifications cause minimal ripple effects.</span>
    </div>
    <div class="quiz-choice" data-opt="C" data-correct="false">
      <span class="q-badge">C</span>
      <span class="q-text">Mandates storing all shared domain data structures inside a single globally mutable memory namespace.</span>
    </div>
    <div class="quiz-choice" data-opt="D" data-correct="false">
      <span class="q-badge">D</span>
      <span class="q-text">Eliminates the need to run automated integration test suites or continuous regression checks in CI/CD.</span>
    </div>
  </div>

  <div class="quiz-fb state-idle">
    <div class="fb-head">
      <span class="fb-msg">👉 Click an option above to test your understanding</span>
      <span class="btn-retry" style="display: none;">↺ Retry</span>
    </div>
    <div class="fb-body">
      <strong>💡 Correct Answer: B</strong> — <strong>High Cohesion</strong> keeps each module focused on a single cohesive responsibility, while <strong>Low Coupling</strong> constrains dependencies to narrow, clean interfaces—strictly limiting the blast radius of modifications across the codebase.
    </div>
  </div>
</div>

<!--
Question 40 (Cohesion & Coupling): Option B is correct. <strong>High Cohesion</strong> keeps each module focused on a single cohesive responsibility, while <strong>Low Coupling</strong> constrains dependencies to narrow, clean interfaces—strictly limiting the blast radius of modifications across the codebase.
-->
---
<!-- header: 'Ch 5. Design & Arch | Q41 of 55 ▾' -->

<div class="quiz-layout">
  <div class="quiz-meta">
    <span class="quiz-tag">Ch 5. Design & Arch • Question 41</span>
    <span class="quiz-prog">Topic: Microservices Fault Isolation</span>
  </div>

  <div class="quiz-qbox">
    When comparing a Monolithic architecture with a Microservices architecture, what is the primary structural reason that Microservices provide superior <strong>fault isolation</strong> (blast radius containment)?
  </div>

  <div class="quiz-grid">
    <div class="quiz-choice" data-opt="A" data-correct="false">
      <span class="q-badge">A</span>
      <span class="q-text">All services read and write to a single shared enterprise SQL database instance with global table locks.</span>
    </div>
    <div class="quiz-choice" data-opt="B" data-correct="true">
      <span class="q-badge">B</span>
      <span class="q-text">Each service runs in an isolated process with a private database, containing the blast radius of crashes.</span>
    </div>
    <div class="quiz-choice" data-opt="C" data-correct="false">
      <span class="q-badge">C</span>
      <span class="q-text">Distributed service calls completely eliminate network serialization overhead and inter-node TCP latency.</span>
    </div>
    <div class="quiz-choice" data-opt="D" data-correct="false">
      <span class="q-badge">D</span>
      <span class="q-text">Decomposing a monolith into microservices drastically reduces DevOps infrastructure and monitoring costs.</span>
    </div>
  </div>

  <div class="quiz-fb state-idle">
    <div class="fb-head">
      <span class="fb-msg">👉 Click an option above to test your understanding</span>
      <span class="btn-retry" style="display: none;">↺ Retry</span>
    </div>
    <div class="fb-body">
      <strong>💡 Correct Answer: B</strong> — By running each microservice inside its own OS process with a <strong>private database</strong> (no shared tables or shared memory heap), a crash or memory leak in one service is isolated and cannot bring down neighboring services.
    </div>
  </div>
</div>

<!--
Question 41 (Microservices Fault Isolation): Option B is correct. By running each microservice inside its own OS process with a <strong>private database</strong> (no shared tables or shared memory heap), a crash or memory leak in one service is isolated and cannot bring down neighboring services.
-->
---
<!-- header: 'Ch 5. Design & Arch | Q42 of 55 ▾' -->

<div class="quiz-layout">
  <div class="quiz-meta">
    <span class="quiz-tag">Ch 5. Design & Arch • Question 42</span>
    <span class="quiz-prog">Topic: Design by Contract & Component UML</span>
  </div>

  <div class="quiz-qbox">
    In Stage 2 (<strong>Interface &amp; Contract Specification</strong>), how do Bertrand Meyer's <strong>Design by Contract (DbC)</strong> and the <strong>UML Component Diagram</strong> work together when <code>Order Management</code> calls <code>Payment Component</code> via the <code>IPaymentGateway</code> interface?
  </div>

  <div class="quiz-grid">
    <div class="quiz-choice" data-opt="A" data-correct="false">
      <span class="q-badge">A</span>
      <span class="q-text"><code>Order Management</code> exposes a Lollipop (<code>—○</code>) and may freely pass negative order amounts without validation.</span>
    </div>
    <div class="quiz-choice" data-opt="B" data-correct="true">
      <span class="q-badge">B</span>
      <span class="q-text">Client Socket (<code>—(</code>) must satisfy the <strong>Precondition</strong>, while Supplier Lollipop (<code>—○</code>) guarantees the <strong>Postcondition</strong>.</span>
    </div>
    <div class="quiz-choice" data-opt="C" data-correct="false">
      <span class="q-badge">C</span>
      <span class="q-text">Component diagrams use 3D hardware node cubes (<code>&lt;&lt;device&gt;&gt;</code>) to bypass runtime Precondition and Postcondition checks.</span>
    </div>
    <div class="quiz-choice" data-opt="D" data-correct="false">
      <span class="q-badge">D</span>
      <span class="q-text">Design by Contract requires the caller component to directly mutate private SQL tables inside the supplier module.</span>
    </div>
  </div>

  <div class="quiz-fb state-idle">
    <div class="fb-head">
      <span class="fb-msg">👉 Click an option above to test your understanding</span>
      <span class="btn-retry" style="display: none;">↺ Retry</span>
    </div>
    <div class="fb-body">
      <strong>💡 Correct Answer: B</strong> — In a UML Component Diagram, the Client's required <strong>Socket (<code>—(</code>)</strong> obligates it to satisfy the interface's <strong>Precondition</strong> (valid token and positive amount), while the Supplier's provided <strong>Lollipop (<code>—○</code>)</strong> guarantees the <strong>Postcondition</strong>.
    </div>
  </div>
</div>

<!--
Question 42 (Design by Contract & Component UML): Option B is correct. In a UML Component Diagram, the Client's required <strong>Socket (<code>—(</code>)</strong> obligates it to satisfy the interface's <strong>Precondition</strong> (valid token and positive amount), while the Supplier's provided <strong>Lollipop (<code>—○</code>)</strong> guarantees the <strong>Postcondition</strong>.
-->
---
<!-- header: 'Ch 5. Design & Arch | Q43 of 55 ▾' -->

<div class="quiz-layout">
  <div class="quiz-meta">
    <span class="quiz-tag">Ch 5. Design & Arch • Question 43</span>
    <span class="quiz-prog">Topic: SOLID Principles (OCP)</span>
  </div>

  <div class="quiz-qbox">
    Which SOLID object-oriented design principle explicitly advocates that when introducing new system capabilities, developers should extend functionality by adding new classes rather than modifying existing, battle-tested code?
  </div>

  <div class="quiz-grid">
    <div class="quiz-choice" data-opt="A" data-correct="false">
      <span class="q-badge">A</span>
      <span class="q-text">Single Responsibility Principle (SRP)</span>
    </div>
    <div class="quiz-choice" data-opt="B" data-correct="true">
      <span class="q-badge">B</span>
      <span class="q-text">Open / Closed Principle (OCP)</span>
    </div>
    <div class="quiz-choice" data-opt="C" data-correct="false">
      <span class="q-badge">C</span>
      <span class="q-text">Interface Segregation Principle (ISP)</span>
    </div>
    <div class="quiz-choice" data-opt="D" data-correct="false">
      <span class="q-badge">D</span>
      <span class="q-text">Liskov Substitution Principle (LSP)</span>
    </div>
  </div>

  <div class="quiz-fb state-idle">
    <div class="fb-head">
      <span class="fb-msg">👉 Click an option above to test your understanding</span>
      <span class="btn-retry" style="display: none;">↺ Retry</span>
    </div>
    <div class="fb-body">
      <strong>💡 Correct Answer: B</strong> — The <strong>Open / Closed Principle (OCP)</strong> states that software entities should be open for extension (by adding new polymorphic subclasses/implementations) but closed for modification—protecting battle-tested production code from regressions.
    </div>
  </div>
</div>

<!--
Question 43 (SOLID Principles (OCP)): Option B is correct. The <strong>Open / Closed Principle (OCP)</strong> states that software entities should be open for extension (by adding new polymorphic subclasses/implementations) but closed for modification—protecting battle-tested production code from regressions.
-->
---
<!-- header: 'Ch 5. Design & Arch | Q44 of 55 ▾' -->

<div class="quiz-layout">
  <div class="quiz-meta">
    <span class="quiz-tag">Ch 5. Design & Arch • Question 44</span>
    <span class="quiz-prog">Topic: Polyglot Persistence & Data Design</span>
  </div>

  <div class="quiz-qbox">
    In Stage 4 (<strong>Data &amp; Persistence Design</strong>), why does a Food Delivery Platform store <code>orders</code> and <code>payments</code> in <strong>PostgreSQL (Relational OLTP)</strong> while storing 50,000 real-time courier GPS coordinates in <strong>Redis (<code>GeoHash</code> + <code>TTL = 30s</code>)</strong>?
  </div>

  <div class="quiz-grid">
    <div class="quiz-choice" data-opt="A" data-correct="false">
      <span class="q-badge">A</span>
      <span class="q-text">PostgreSQL lacks primary key support for tables, whereas Redis enforces Third Normal Form (3NF) foreign keys.</span>
    </div>
    <div class="quiz-choice" data-opt="B" data-correct="false">
      <span class="q-badge">B</span>
      <span class="q-text">Redis archives historical financial ledgers on disk, whereas PostgreSQL evicts all unpaid orders after 30 seconds.</span>
    </div>
    <div class="quiz-choice" data-opt="C" data-correct="true">
      <span class="q-badge">C</span>
      <span class="q-text">PostgreSQL ensures ACID financial integrity, while in-memory Redis serves high-frequency GPS queries in <code>&lt; 5ms</code>.</span>
    </div>
    <div class="quiz-choice" data-opt="D" data-correct="false">
      <span class="q-badge">D</span>
      <span class="q-text">Writing live courier GPS streams into PostgreSQL eliminates all wireless network latency on mobile client devices.</span>
    </div>
  </div>

  <div class="quiz-fb state-idle">
    <div class="fb-head">
      <span class="fb-msg">👉 Click an option above to test your understanding</span>
      <span class="btn-retry" style="display: none;">↺ Retry</span>
    </div>
    <div class="fb-body">
      <strong>💡 Correct Answer: C</strong> — <strong>Polyglot Persistence</strong> matches each workload to its ideal storage engine: <strong>PostgreSQL</strong> guarantees strict ACID transactional integrity for durable financial records, while in-memory <strong>Redis</strong> with <code>GeoHash</code> + 30s TTL handles massive ephemeral GPS pings and spatial searches in <code>&lt; 5ms</code>.
    </div>
  </div>
</div>

<!--
Question 44 (Polyglot Persistence & Data Design): Option C is correct. <strong>Polyglot Persistence</strong> matches each workload to its ideal storage engine: <strong>PostgreSQL</strong> guarantees strict ACID transactional integrity for durable financial records, while in-memory <strong>Redis</strong> with <code>GeoHash</code> + 30s TTL handles massive ephemeral GPS pings and spatial searches in <code>&lt; 5ms</code>.
-->
---
<!-- _class: lead -->
<!-- header: 'Ch 6. UX Design & HCI | Overview ▾' -->

# **Chapter 6. User Experience (UX) Design & HCI**
## Affordances & Signifiers, Nielsen's 10 Usability Heuristics & Human-Centered AI (UX4AI)

> "Good design is actually a lot harder to notice than poor design, in part because good designs fit our needs so well that the design is invisible." — *Don Norman*

<div style="margin-top: 20px;">
  <span class="quiz-tag" style="font-size: 14px; padding: 6px 16px;">🎯 3 Questions (Q45 – Q47)</span>
</div>

<!--
Entering Chapter 6: User Experience Design & HCI. This section covers 3 conceptual questions (Q45–Q47) testing Don Norman's Affordances vs. Signifiers, Nielsen's Error Prevention heuristic (NS05), and Human-in-the-Loop guardrails for autonomous AI assistants.
-->
---
<!-- header: 'Ch 6. UX & HCI | Q45 of 55 ▾' -->

<div class="quiz-layout">
  <div class="quiz-meta">
    <span class="quiz-tag">Ch 6. UX & HCI • Question 45</span>
    <span class="quiz-prog">Topic: Affordances vs. Signifiers</span>
  </div>

  <div class="quiz-qbox">
    In a redesigned hospital check-in kiosk, <code>"Confirm Check-In"</code> is styled as flat, borderless grey text for a "minimalist UI." Although the screen <strong>can</strong> register taps there, <strong>75% of elderly patients freeze</strong> and ask where to press. According to <strong>Don Norman</strong>, what is the root flaw?
  </div>

  <div class="quiz-grid">
    <div class="quiz-choice" data-opt="A" data-correct="false">
      <span class="q-badge">A</span>
      <span class="q-text"><strong>Missing Affordance</strong>; the touchscreen hardware lacks the physical touch-sensing capability to detect finger taps on text regions.</span>
    </div>
    <div class="quiz-choice" data-opt="B" data-correct="true">
      <span class="q-badge">B</span>
      <span class="q-text"><strong>Missing Signifier</strong>; tapping works, but the flat text lacks perceivable visual cues (border, contrast, shadow) showing it is tappable.</span>
    </div>
    <div class="quiz-choice" data-opt="C" data-correct="false">
      <span class="q-badge">C</span>
      <span class="q-text"><strong>User Training Deficit</strong>; the hospital should tape a printed step-by-step instruction sheet beside the kiosk to guide elderly patients.</span>
    </div>
    <div class="quiz-choice" data-opt="D" data-correct="false">
      <span class="q-badge">D</span>
      <span class="q-text"><strong>System Model Latency</strong>; the backend appointment database schema should be refactored with in-memory caching to speed up check-in queries.</span>
    </div>
  </div>

  <div class="quiz-fb state-idle">
    <div class="fb-head">
      <span class="fb-msg">👉 Click an option above to test your understanding</span>
      <span class="btn-retry" style="display: none;">↺ Retry</span>
    </div>
    <div class="fb-body">
      <strong>💡 Correct Answer: B</strong> — Because the touchscreen physically supports tapping that area, the <strong>Affordance</strong> already exists. What is missing is the perceivable visual cue—the <strong>Signifier</strong> (border, contrast, elevation shadow)—showing users <em>where</em> to tap. Adding printed posters beside the UI is the classic Norman Door mistake.
    </div>
  </div>
</div>

<!--
Question 45 (Affordances vs. Signifiers): Option B is correct. Because the touchscreen physically supports tapping that area, the <strong>Affordance</strong> already exists. What is missing is the perceivable visual cue—the <strong>Signifier</strong> (border, contrast, elevation shadow)—showing users <em>where</em> to tap. Adding printed posters beside the UI is the classic Norman Door mistake.
-->
---
<!-- header: 'Ch 6. UX & HCI | Q46 of 55 ▾' -->

<div class="quiz-layout">
  <div class="quiz-meta">
    <span class="quiz-tag">Ch 6. UX & HCI • Question 46</span>
    <span class="quiz-prog">Topic: Usability Heuristics (NS05)</span>
  </div>

  <div class="quiz-qbox">
    When designing an e-commerce checkout flow, a team replaces raw text date inputs with an interactive calendar picker and automatically disables the "Place Order" button until all required shipping addresses pass validation. Which Nielsen Heuristic is primarily demonstrated?
  </div>

  <div class="quiz-grid">
    <div class="quiz-choice" data-opt="A" data-correct="false">
      <span class="q-badge">A</span>
      <span class="q-text">NS01: Visibility of System Status.</span>
    </div>
    <div class="quiz-choice" data-opt="B" data-correct="true">
      <span class="q-badge">B</span>
      <span class="q-text">NS05: Error Prevention.</span>
    </div>
    <div class="quiz-choice" data-opt="C" data-correct="false">
      <span class="q-badge">C</span>
      <span class="q-text">NS07: Flexibility and Efficiency of Use.</span>
    </div>
    <div class="quiz-choice" data-opt="D" data-correct="false">
      <span class="q-badge">D</span>
      <span class="q-text">NS10: Help and Documentation.</span>
    </div>
  </div>

  <div class="quiz-fb state-idle">
    <div class="fb-head">
      <span class="fb-msg">👉 Click an option above to test your understanding</span>
      <span class="btn-retry" style="display: none;">↺ Retry</span>
    </div>
    <div class="fb-body">
      <strong>💡 Correct Answer: B</strong> — <strong>NS05 (Error Prevention)</strong> prioritizes proactive constraints over reactive error messages (NS09): by using a structured calendar picker and disabling invalid submission states until fields validate, the UI eliminates the error before it can occur.
    </div>
  </div>
</div>

<!--
Question 46 (Usability Heuristics (NS05)): Option B is correct. <strong>NS05 (Error Prevention)</strong> prioritizes proactive constraints over reactive error messages (NS09): by using a structured calendar picker and disabling invalid submission states until fields validate, the UI eliminates the error before it can occur.
-->
---
<!-- header: 'Ch 6. UX & HCI | Q47 of 55 ▾' -->

<div class="quiz-layout">
  <div class="quiz-meta">
    <span class="quiz-tag">Ch 6. UX & HCI • Question 47</span>
    <span class="quiz-prog">Topic: UX for AI Guardrails</span>
  </div>

  <div class="quiz-qbox">
    When designing an autonomous AI coding assistant that can inspect directories, edit source files, and execute shell commands, which design pattern best fulfills <strong>Error Prevention (NS05)</strong> and <strong>User Agency (NS03)</strong>?
  </div>

  <div class="quiz-grid">
    <div class="quiz-choice" data-opt="A" data-correct="false">
      <span class="q-badge">A</span>
      <span class="q-text">Allowing the agent to execute all file deletions and shell scripts silently in the background without user interruption.</span>
    </div>
    <div class="quiz-choice" data-opt="B" data-correct="true">
      <span class="q-badge">B</span>
      <span class="q-text">Requiring explicit human-in-the-loop review and confirmation before executing high-risk file modifications or system terminal commands.</span>
    </div>
    <div class="quiz-choice" data-opt="C" data-correct="false">
      <span class="q-badge">C</span>
      <span class="q-text">Removing the ability to stop or cancel running background tasks once the AI begins executing code.</span>
    </div>
    <div class="quiz-choice" data-opt="D" data-correct="false">
      <span class="q-badge">D</span>
      <span class="q-text">Hiding all command execution logs from developers to avoid visual clutter and information overload.</span>
    </div>
  </div>

  <div class="quiz-fb state-idle">
    <div class="fb-head">
      <span class="fb-msg">👉 Click an option above to test your understanding</span>
      <span class="btn-retry" style="display: none;">↺ Retry</span>
    </div>
    <div class="fb-body">
      <strong>💡 Correct Answer: B</strong> — Requiring <strong>Human-in-the-Loop (HITL)</strong> review, staged diff previews, and explicit confirmation prior to destructive file writes or terminal execution fulfills both <strong>Error Prevention (NS05)</strong> and <strong>User Agency (NS03)</strong>.
    </div>
  </div>
</div>

<!--
Question 47 (UX for AI Guardrails): Option B is correct. Requiring <strong>Human-in-the-Loop (HITL)</strong> review, staged diff previews, and explicit confirmation prior to destructive file writes or terminal execution fulfills both <strong>Error Prevention (NS05)</strong> and <strong>User Agency (NS03)</strong>.
-->
---
<!-- _class: lead -->
<!-- header: 'Ch 7. Software Testing I | Overview ▾' -->

# **Chapter 7. Software Testing I: Black-Box & White-Box**
## Testing Axioms, Shift-Left Economics, Boundary Value Analysis, Pairwise & MC/DC

> "Program testing can be used to show the presence of bugs, but never to show their absence!" — *Edsger W. Dijkstra*

<div style="margin-top: 20px;">
  <span class="quiz-tag" style="font-size: 14px; padding: 6px 16px;">🎯 5 Questions (Q48 – Q52)</span>
</div>

<!--
Entering Chapter 7: Software Testing I (Black-Box & White-Box). This section features 5 conceptual questions (Q48–Q52) testing Dijkstra's axiom & Shift-Left, 4n+1 / 6n+1 BVA formulas, Pairwise combinatorial testing, the Condition vs. Branch coverage paradox, and MC/DC vs. MCC sizing.
-->
---
<!-- header: 'Ch 7. Testing I | Q48 of 55 ▾' -->

<div class="quiz-layout">
  <div class="quiz-meta">
    <span class="quiz-tag">Ch 7. Testing I • Question 48</span>
    <span class="quiz-prog">Topic: Testing Axioms & Shift-Left</span>
  </div>

  <div class="quiz-qbox">
    According to Dijkstra's foundational testing axiom and the Shift-Left principle, what is the primary capability and economic timing of software testing?
  </div>

  <div class="quiz-grid">
    <div class="quiz-choice" data-opt="A" data-correct="false">
      <span class="q-badge">A</span>
      <span class="q-text">It mathematically proves that a program is completely free of all defects when executed early in requirements.</span>
    </div>
    <div class="quiz-choice" data-opt="B" data-correct="true">
      <span class="q-badge">B</span>
      <span class="q-text">It can show the presence of defects but never their absence, and finding bugs early is drastically cheaper.</span>
    </div>
    <div class="quiz-choice" data-opt="C" data-correct="false">
      <span class="q-badge">C</span>
      <span class="q-text">It guarantees 100% statement coverage across all modules if automated regression tests are run continuously.</span>
    </div>
    <div class="quiz-choice" data-opt="D" data-correct="false">
      <span class="q-badge">D</span>
      <span class="q-text">It replaces the necessity for customer acceptance testing by eliminating defect clustering in production code.</span>
    </div>
  </div>

  <div class="quiz-fb state-idle">
    <div class="fb-head">
      <span class="fb-msg">👉 Click an option above to test your understanding</span>
      <span class="btn-retry" style="display: none;">↺ Retry</span>
    </div>
    <div class="fb-body">
      <strong>💡 Correct Answer: B</strong> — Dijkstra's axiom warns that testing demonstrates the <strong>presence</strong> of bugs, never their complete absence; meanwhile, the <strong>Shift-Left</strong> principle emphasizes early testing in requirements and design where defect remediation costs 10×–100× less.
    </div>
  </div>
</div>

<!--
Question 48 (Testing Axioms & Shift-Left): Option B is correct. Dijkstra's axiom warns that testing demonstrates the <strong>presence</strong> of bugs, never their complete absence; meanwhile, the <strong>Shift-Left</strong> principle emphasizes early testing in requirements and design where defect remediation costs 10×–100× less.
-->
---
<!-- header: 'Ch 7. Testing I | Q49 of 55 ▾' -->

<div class="quiz-layout">
  <div class="quiz-meta">
    <span class="quiz-tag">Ch 7. Testing I • Question 49</span>
    <span class="quiz-prog">Topic: Boundary Value Analysis (BVA)</span>
  </div>

  <div class="quiz-qbox">
    A software module accepts <strong>4 independent integer inputs</strong>, each constrained to a valid range <code>[1, 100]</code>. How many test cases are required for <strong>Independent Normal BVA</strong> vs. <strong>Independent Robustness BVA</strong>?
  </div>

  <div class="quiz-grid">
    <div class="quiz-choice" data-opt="A" data-correct="false">
      <span class="q-badge">A</span>
      <span class="q-text">16 test cases for Normal BVA; 24 test cases for Robustness BVA.</span>
    </div>
    <div class="quiz-choice" data-opt="B" data-correct="true">
      <span class="q-badge">B</span>
      <span class="q-text">17 test cases for Normal BVA; 25 test cases for Robustness BVA.</span>
    </div>
    <div class="quiz-choice" data-opt="C" data-correct="false">
      <span class="q-badge">C</span>
      <span class="q-text">20 test cases for Normal BVA; 28 test cases for Robustness BVA.</span>
    </div>
    <div class="quiz-choice" data-opt="D" data-correct="false">
      <span class="q-badge">D</span>
      <span class="q-text">625 test cases for Normal BVA; 2,401 test cases for Robustness BVA.</span>
    </div>
  </div>

  <div class="quiz-fb state-idle">
    <div class="fb-head">
      <span class="fb-msg">👉 Click an option above to test your understanding</span>
      <span class="btn-retry" style="display: none;">↺ Retry</span>
    </div>
    <div class="fb-body">
      <strong>💡 Correct Answer: B</strong> — Under the Single Fault Assumption for <code>n = 4</code>: <strong>Independent Normal BVA</strong> uses <code>4n + 1 = 4(4) + 1 = 17</code> tests (4 boundaries per variable plus 1 all-<code>norm</code> baseline), while <strong>Robustness BVA</strong> uses <code>6n + 1 = 6(4) + 1 = 25</code> tests (adding <code>min-</code> and <code>max+</code>).
    </div>
  </div>
</div>

<!--
Question 49 (Boundary Value Analysis (BVA)): Option B is correct. Under the Single Fault Assumption for <code>n = 4</code>: <strong>Independent Normal BVA</strong> uses <code>4n + 1 = 4(4) + 1 = 17</code> tests (4 boundaries per variable plus 1 all-<code>norm</code> baseline), while <strong>Robustness BVA</strong> uses <code>6n + 1 = 6(4) + 1 = 25</code> tests (adding <code>min-</code> and <code>max+</code>).
-->
---
<!-- header: 'Ch 7. Testing I | Q50 of 55 ▾' -->

<div class="quiz-layout">
  <div class="quiz-meta">
    <span class="quiz-tag">Ch 7. Testing I • Question 50</span>
    <span class="quiz-prog">Topic: Pairwise Combinatorial Testing</span>
  </div>

  <div class="quiz-qbox">
    A cloud deployment dashboard has <strong>10 configuration parameters</strong>, each offering <strong>3 possible settings</strong>. Exhaustive testing requires 3<sup>10</sup> = 59,049 test cases. Why do engineers apply <strong>Pairwise (All-Pairs) Testing</strong> here?
  </div>

  <div class="quiz-grid">
    <div class="quiz-choice" data-opt="A" data-correct="false">
      <span class="q-badge">A</span>
      <span class="q-text">It guarantees 100% white-box path coverage across all nested loops by testing only 10 cases.</span>
    </div>
    <div class="quiz-choice" data-opt="B" data-correct="true">
      <span class="q-badge">B</span>
      <span class="q-text">It covers every possible pair of values between any two parameters, catching most interaction bugs with ~15–20 tests.</span>
    </div>
    <div class="quiz-choice" data-opt="C" data-correct="false">
      <span class="q-badge">C</span>
      <span class="q-text">It eliminates the need for expected outputs (Test Oracles) by converting all parameters into binary flags.</span>
    </div>
    <div class="quiz-choice" data-opt="D" data-correct="false">
      <span class="q-badge">D</span>
      <span class="q-text">It restricts testing to a single variable at a time while holding the other 9 variables at fixed nominal constants.</span>
    </div>
  </div>

  <div class="quiz-fb state-idle">
    <div class="fb-head">
      <span class="fb-msg">👉 Click an option above to test your understanding</span>
      <span class="btn-retry" style="display: none;">↺ Retry</span>
    </div>
    <div class="fb-body">
      <strong>💡 Correct Answer: B</strong> — NIST empirical studies show that 67%–93% of defects are triggered by 1-way or 2-way parameter interactions. <strong>Pairwise testing</strong> guarantees every value pair across any two parameters appears in at least one test case, compressing 59,049 cases down to ~15–20 tests.
    </div>
  </div>
</div>

<!--
Question 50 (Pairwise Combinatorial Testing): Option B is correct. NIST empirical studies show that 67%–93% of defects are triggered by 1-way or 2-way parameter interactions. <strong>Pairwise testing</strong> guarantees every value pair across any two parameters appears in at least one test case, compressing 59,049 cases down to ~15–20 tests.
-->
---
<!-- header: 'Ch 7. Testing I | Q51 of 55 ▾' -->

<div class="quiz-layout">
  <div class="quiz-meta">
    <span class="quiz-tag">Ch 7. Testing I • Question 51</span>
    <span class="quiz-prog">Topic: Condition vs. Branch Coverage Paradox</span>
  </div>

  <div class="quiz-qbox">
    Consider the compound conditional statement: <code>if (A &amp;&amp; B)</code> where <code>A</code> and <code>B</code> are independent boolean variables (evaluated without short-circuit masking). If a test suite executes <strong>Test 1: <code>(A = True, B = False)</code></strong> and <strong>Test 2: <code>(A = False, B = True)</code></strong>, what coverage levels are achieved?
  </div>

  <div class="quiz-grid">
    <div class="quiz-choice" data-opt="A" data-correct="false">
      <span class="q-badge">A</span>
      <span class="q-text">100% Branch Coverage, but only 50% Condition Coverage.</span>
    </div>
    <div class="quiz-choice" data-opt="B" data-correct="true">
      <span class="q-badge">B</span>
      <span class="q-text">100% Condition Coverage, but only 50% Branch Coverage.</span>
    </div>
    <div class="quiz-choice" data-opt="C" data-correct="false">
      <span class="q-badge">C</span>
      <span class="q-text">Both 100% Condition Coverage and 100% Branch Coverage.</span>
    </div>
    <div class="quiz-choice" data-opt="D" data-correct="false">
      <span class="q-badge">D</span>
      <span class="q-text">Neither Condition Coverage nor Branch Coverage reaches 100%.</span>
    </div>
  </div>

  <div class="quiz-fb state-idle">
    <div class="fb-head">
      <span class="fb-msg">👉 Click an option above to test your understanding</span>
      <span class="btn-retry" style="display: none;">↺ Retry</span>
    </div>
    <div class="fb-body">
      <strong>💡 Correct Answer: B</strong> — Both atomic conditions <code>A</code> and <code>B</code> evaluate to both <code>True</code> and <code>False</code> (achieving <strong>100% Condition Coverage</strong>), yet the overall decision <code>A &amp;&amp; B</code> evaluates to <code>False</code> in both tests—so the <code>True</code> branch is never taken (<strong>50% Branch Coverage</strong>).
    </div>
  </div>
</div>

<!--
Question 51 (Condition vs. Branch Coverage Paradox): Option B is correct. Both atomic conditions <code>A</code> and <code>B</code> evaluate to both <code>True</code> and <code>False</code> (achieving <strong>100% Condition Coverage</strong>), yet the overall decision <code>A &amp;&amp; B</code> evaluates to <code>False</code> in both tests—so the <code>True</code> branch is never taken (<strong>50% Branch Coverage</strong>).
-->
---
<!-- header: 'Ch 7. Testing I | Q52 of 55 ▾' -->

<div class="quiz-layout">
  <div class="quiz-meta">
    <span class="quiz-tag">Ch 7. Testing I • Question 52</span>
    <span class="quiz-prog">Topic: Advanced White-Box Criteria (MC/DC)</span>
  </div>

  <div class="quiz-qbox">
    An avionics flight-control module contains a decision with <strong><code>n = 4</code> independent boolean conditions</strong>. Under <strong>DO-178C Level A</strong>, what is the minimum number of test cases required to achieve <strong>100% MC/DC</strong>, compared to <strong>100% Multiple Condition Coverage (MCC)</strong>?
  </div>

  <div class="quiz-grid">
    <div class="quiz-choice" data-opt="A" data-correct="false">
      <span class="q-badge">A</span>
      <span class="q-text">MC/DC requires <code>n = 4</code> test cases; MCC requires <code>2n = 8</code> test cases.</span>
    </div>
    <div class="quiz-choice" data-opt="B" data-correct="true">
      <span class="q-badge">B</span>
      <span class="q-text">MC/DC requires <code>n + 1 = 5</code> test cases; MCC requires <code>2<sup>n</sup> = 16</code> test cases.</span>
    </div>
    <div class="quiz-choice" data-opt="C" data-correct="false">
      <span class="q-badge">C</span>
      <span class="q-text">MC/DC requires <code>4n + 1 = 17</code> test cases; MCC requires <code>5<sup>n</sup> = 625</code> test cases.</span>
    </div>
    <div class="quiz-choice" data-opt="D" data-correct="false">
      <span class="q-badge">D</span>
      <span class="q-text">MC/DC requires <code>2<sup>n</sup> = 16</code> test cases; MCC requires <code>n! = 24</code> test cases.</span>
    </div>
  </div>

  <div class="quiz-fb state-idle">
    <div class="fb-head">
      <span class="fb-msg">👉 Click an option above to test your understanding</span>
      <span class="btn-retry" style="display: none;">↺ Retry</span>
    </div>
    <div class="fb-body">
      <strong>💡 Correct Answer: B</strong> — <strong>MC/DC</strong> requires one independence pair per condition while sharing baseline rows, scaling linearly with a minimum of <code>n + 1 = 5</code> tests; <strong>MCC</strong> requires the complete boolean truth table across all <code>n</code> conditions, scaling exponentially at <code>2<sup>n</sup> = 16</code> tests.
    </div>
  </div>
</div>

<!--
Question 52 (Advanced White-Box Criteria (MC/DC)): Option B is correct. <strong>MC/DC</strong> requires one independence pair per condition while sharing baseline rows, scaling linearly with a minimum of <code>n + 1 = 5</code> tests; <strong>MCC</strong> requires the complete boolean truth table across all <code>n</code> conditions, scaling exponentially at <code>2<sup>n</sup> = 16</code> tests.
-->
---
<!-- _class: lead -->
<!-- header: 'Ch 8. Software Testing II | Overview ▾' -->

# **Chapter 8. Software Testing II: Integration & System**
## Integration Strategies, Test Doubles & Over-Mocking, and System Resilience Metrics

> "Integration testing catches the contract mismatches and timing faults that hide between individually passing unit tests." — *Software Testing Practice*

<div style="margin-top: 20px;">
  <span class="quiz-tag" style="font-size: 14px; padding: 6px 16px;">🎯 3 Questions (Q53 – Q55)</span>
</div>

<!--
Entering Chapter 8: Software Testing II (Integration & System). This section closes the deck with 3 conceptual questions (Q53–Q55) covering Top-Down vs. Bottom-Up integration strategies, the blind spots of over-mocking, and RTO vs. RPO resilience metrics.
-->
---
<!-- header: 'Ch 8. Testing II | Q53 of 55 ▾' -->

<div class="quiz-layout">
  <div class="quiz-meta">
    <span class="quiz-tag">Ch 8. Testing II • Question 53</span>
    <span class="quiz-prog">Topic: Choosing an Integration Strategy</span>
  </div>

  <div class="quiz-qbox">
    An autonomous-driving team has fragile, overheating sensor hardware at the bottom and decision algorithms at the top. Which integration strategy is most reasonable at this stage?
  </div>

  <div class="quiz-grid">
    <div class="quiz-choice" data-opt="A" data-correct="false">
      <span class="q-badge">A</span>
      <span class="q-text">Big-Bang integration, then drive the whole vehicle on the road.</span>
    </div>
    <div class="quiz-choice" data-opt="B" data-correct="false">
      <span class="q-badge">B</span>
      <span class="q-text">Bottom-Up integration, reading the real sensor bus for long periods.</span>
    </div>
    <div class="quiz-choice" data-opt="C" data-correct="true">
      <span class="q-badge">C</span>
      <span class="q-text">Top-Down integration, using stubs to simulate radar data for the algorithms.</span>
    </div>
    <div class="quiz-choice" data-opt="D" data-correct="false">
      <span class="q-badge">D</span>
      <span class="q-text">Skip integration testing because unit tests already cover the sensor module.</span>
    </div>
  </div>

  <div class="quiz-fb state-idle">
    <div class="fb-head">
      <span class="fb-msg">👉 Click an option above to test your understanding</span>
      <span class="btn-retry" style="display: none;">↺ Retry</span>
    </div>
    <div class="fb-body">
      <strong>💡 Correct Answer: C</strong> — Fragile hardware should be protected early on; <strong>Top-Down integration</strong> uses <strong>stubs</strong> to feed simulated radar and lidar streams to the decision layer so control and path planning can be verified safely while isolating interface timing and protocol faults.
    </div>
  </div>
</div>

<!--
Question 53 (Choosing an Integration Strategy): Option C is correct. Fragile hardware should be protected early on; <strong>Top-Down integration</strong> uses <strong>stubs</strong> to feed simulated radar and lidar streams to the decision layer so control and path planning can be verified safely while isolating interface timing and protocol faults.
-->
---
<!-- header: 'Ch 8. Testing II | Q54 of 55 ▾' -->

<div class="quiz-layout">
  <div class="quiz-meta">
    <span class="quiz-tag">Ch 8. Testing II • Question 54</span>
    <span class="quiz-prog">Topic: Test Doubles & Over-Mocking</span>
  </div>

  <div class="quiz-qbox">
    A reviewer tells a developer to avoid mocking the tax calculator, the discount engine and the order entity in a checkout test. Which of the following is <strong>NOT</strong> a drawback of over-mocking?
  </div>

  <div class="quiz-grid">
    <div class="quiz-choice" data-opt="A" data-correct="false">
      <span class="q-badge">A</span>
      <span class="q-text">Refactoring helper methods makes tests fail unexpectedly (brittle tests).</span>
    </div>
    <div class="quiz-choice" data-opt="B" data-correct="false">
      <span class="q-badge">B</span>
      <span class="q-text">The test merely re-types production logic in Mockito syntax.</span>
    </div>
    <div class="quiz-choice" data-opt="C" data-correct="false">
      <span class="q-badge">C</span>
      <span class="q-text">Contract changes of real dependencies are hidden, giving false green lights.</span>
    </div>
    <div class="quiz-choice" data-opt="D" data-correct="true">
      <span class="q-badge">D</span>
      <span class="q-text">The test automatically exercises real database locks and finds deadlocks.</span>
    </div>
  </div>

  <div class="quiz-fb state-idle">
    <div class="fb-head">
      <span class="fb-msg">👉 Click an option above to test your understanding</span>
      <span class="btn-retry" style="display: none;">↺ Retry</span>
    </div>
    <div class="fb-body">
      <strong>💡 Correct Answer: D</strong> — An in-memory mock has <strong>no real database locking or transaction isolation</strong>, so it cannot expose deadlocks—making D a blind spot of over-mocking rather than a feature. Options A, B, and C are the classic drawbacks of over-mocking.
    </div>
  </div>
</div>

<!--
Question 54 (Test Doubles & Over-Mocking): Option D is correct. An in-memory mock has <strong>no real database locking or transaction isolation</strong>, so it cannot expose deadlocks—making D a blind spot of over-mocking rather than a feature. Options A, B, and C are the classic drawbacks of over-mocking.
-->
---
<!-- header: 'Ch 8. Testing II | Q55 of 55 ▾' -->

<div class="quiz-layout">
  <div class="quiz-meta">
    <span class="quiz-tag">Ch 8. Testing II • Question 55</span>
    <span class="quiz-prog">Topic: Resilience Metrics (RTO / RPO)</span>
  </div>

  <div class="quiz-qbox">
    A bank's disaster-recovery specification states: "After a data-center power failure, the standby site must restore transfers within <strong>3 minutes</strong>, and <strong>no confirmed transaction may be lost</strong>." Which metrics do these two requirements correspond to, in order?
  </div>

  <div class="quiz-grid">
    <div class="quiz-choice" data-opt="A" data-correct="false">
      <span class="q-badge">A</span>
      <span class="q-text">MTBF = 3 minutes, MTTR = 0 seconds.</span>
    </div>
    <div class="quiz-choice" data-opt="B" data-correct="false">
      <span class="q-badge">B</span>
      <span class="q-text">RPO = 3 minutes, RTO = 0 seconds.</span>
    </div>
    <div class="quiz-choice" data-opt="C" data-correct="true">
      <span class="q-badge">C</span>
      <span class="q-text">RTO = 3 minutes, RPO = 0 seconds.</span>
    </div>
    <div class="quiz-choice" data-opt="D" data-correct="false">
      <span class="q-badge">D</span>
      <span class="q-text">MTTR = 3 minutes, MTBF = 0 seconds.</span>
    </div>
  </div>

  <div class="quiz-fb state-idle">
    <div class="fb-head">
      <span class="fb-msg">👉 Click an option above to test your understanding</span>
      <span class="btn-retry" style="display: none;">↺ Retry</span>
    </div>
    <div class="fb-body">
      <strong>💡 Correct Answer: C</strong> — <strong>RTO (Recovery Time Objective)</strong> caps forward service downtime (must restore within 3 minutes), while <strong>RPO (Recovery Point Objective)</strong> caps backward data loss (0 seconds means zero confirmed transactions may disappear). MTBF and MTTR measure average intervals rather than recovery targets.
    </div>
  </div>
</div>

<!--
Question 55 (Resilience Metrics (RTO / RPO)): Option C is correct. <strong>RTO (Recovery Time Objective)</strong> caps forward service downtime (must restore within 3 minutes), while <strong>RPO (Recovery Point Objective)</strong> caps backward data loss (0 seconds means zero confirmed transactions may disappear). MTBF and MTTR measure average intervals rather than recovery targets.
-->
---
<!-- _class: lead -->
<!-- header: 'SE Self-Study Quiz Deck ▾ | Complete' -->

# **🎉 Congratulations! Quiz Deck Completed**
## You Have Reviewed All 55 Conceptual Milestones Across Chapters 1–8

> "Continuous improvement is better than delayed perfection." — *Mark Twain*

<div class="four-columns" style="margin-top: 16px; gap: 10px;">

<div class="card" style="padding: 10px 12px;">
  <h3 style="color: #0284c7; margin: 0 0 4px 0; font-size: 15px;">📘 Review Ch 1</h3>
  <p style="font-size: 11.5px; color: #475569; margin: 0 0 6px 0;">Crisis, ISO 25010 & Ethics</p>
  <a href="#4" class="btn-secondary" style="padding: 2px 10px; font-size: 11.5px;">Jump to Q01 ➔</a>
</div>

<div class="card" style="padding: 10px 12px;">
  <h3 style="color: #0284c7; margin: 0 0 4px 0; font-size: 15px;">⚙️ Review Ch 2</h3>
  <p style="font-size: 11.5px; color: #475569; margin: 0 0 6px 0;">Agile, Scrum, Debt & TDD</p>
  <a href="#14" class="btn-secondary" style="padding: 2px 10px; font-size: 11.5px;">Jump to Q10 ➔</a>
</div>

<div class="card" style="padding: 10px 12px;">
  <h3 style="color: #0284c7; margin: 0 0 4px 0; font-size: 15px;">📋 Review Ch 3</h3>
  <p style="font-size: 11.5px; color: #475569; margin: 0 0 6px 0;">Elicitation, NFRs & Use Cases</p>
  <a href="#29" class="btn-secondary" style="padding: 2px 10px; font-size: 11.5px;">Jump to Q24 ➔</a>
</div>

<div class="card" style="padding: 10px 12px;">
  <h3 style="color: #0284c7; margin: 0 0 4px 0; font-size: 15px;">📐 Review Ch 4</h3>
  <p style="font-size: 11.5px; color: #475569; margin: 0 0 6px 0;">UML Perspectives & PlantUML</p>
  <a href="#38" class="btn-secondary" style="padding: 2px 10px; font-size: 11.5px;">Jump to Q32 ➔</a>
</div>

<div class="card" style="padding: 10px 12px;">
  <h3 style="color: #0284c7; margin: 0 0 4px 0; font-size: 15px;">🏛️ Review Ch 5</h3>
  <p style="font-size: 11.5px; color: #475569; margin: 0 0 6px 0;">Design, DbC & Polyglot DBs</p>
  <a href="#47" class="btn-secondary" style="padding: 2px 10px; font-size: 11.5px;">Jump to Q40 ➔</a>
</div>

<div class="card" style="padding: 10px 12px;">
  <h3 style="color: #0284c7; margin: 0 0 4px 0; font-size: 15px;">🎨 Review Ch 6</h3>
  <p style="font-size: 11.5px; color: #475569; margin: 0 0 6px 0;">Signifiers, NS05 & UX4AI</p>
  <a href="#53" class="btn-secondary" style="padding: 2px 10px; font-size: 11.5px;">Jump to Q45 ➔</a>
</div>

<div class="card" style="padding: 10px 12px;">
  <h3 style="color: #0284c7; margin: 0 0 4px 0; font-size: 15px;">🧪 Review Ch 7</h3>
  <p style="font-size: 11.5px; color: #475569; margin: 0 0 6px 0;">BVA, Pairwise & MC/DC</p>
  <a href="#57" class="btn-secondary" style="padding: 2px 10px; font-size: 11.5px;">Jump to Q48 ➔</a>
</div>

<div class="card" style="padding: 10px 12px;">
  <h3 style="color: #0284c7; margin: 0 0 4px 0; font-size: 15px;">🔗 Review Ch 8</h3>
  <p style="font-size: 11.5px; color: #475569; margin: 0 0 6px 0;">Integration, Mocks & RTO/RPO</p>
  <a href="#63" class="btn-secondary" style="padding: 2px 10px; font-size: 11.5px;">Jump to Q53 ➔</a>
</div>

</div>

<!--
Congratulations on completing all 55 conceptual check questions across Chapters 1 through 8! Use any review card above to revisit challenging topics and reinforce resilient software engineering intuition.
-->
<script>
(function() {
  // =========================================================================
  // 1. Header Dropdown (Table of Contents / Outline)
  // =========================================================================
  function initHeaderDropdown() {
    const slideSections = document.querySelectorAll('section[id]');
    const allHeaderTxt = Array.from(slideSections).map(s => (s.querySelector('header') || {}).textContent || '').join('');
    const isEn = !/[\u4e00-\u9fa5]/.test(allHeaderTxt);

    // 1. Scan and group outline entries by Chapter (TOC, Chapter Leads, Completion)
    const chapters = [];
    slideSections.forEach(sec => {
      const header = sec.querySelector('header');
      if (!header) return;

      let rawTitle = header.textContent.trim();
      rawTitle = rawTitle.replace(/^[◄◀]\s*/, '').replace(/\s*[►▶]$/, '').trim();
      if (!rawTitle) return;

      const secNum = parseInt(sec.id, 10) || 0;
      const isQuiz = !!sec.querySelector('.quiz-layout');

      if (!isQuiz) {
        let label = rawTitle.replace(/\s*▾\s*/g, '').trim();
        label = label.replace(/\s*\|\s*(?:章節導讀|Overview)\s*$/i, '').trim();
        label = label.replace(/^.*?\s*\|\s*/, '').trim() || label;
        chapters.push({
          id: sec.id,
          startNum: secNum,
          endNum: secNum,
          qCount: 0,
          firstQ: null,
          lastQ: null,
          title: label
        });
      } else if (chapters.length > 0) {
        const cur = chapters[chapters.length - 1];
        cur.endNum = secNum;
        cur.qCount += 1;
        const qMatch = rawTitle.match(/(?:第\s*(\d+)\s*題|Q(\d+))/i);
        const qNum = qMatch ? (qMatch[1] || qMatch[2]).padStart(2, '0') : null;
        if (qNum) {
          if (!cur.firstQ) cur.firstQ = qNum;
          cur.lastQ = qNum;
        }
      }
    });

    if (chapters.length === 0) return;

    const sections = chapters.map(ch => {
      let displayTitle = ch.title;
      if (ch.qCount > 0 && ch.firstQ && ch.lastQ) {
        displayTitle += isEn
          ? ' (Q' + ch.firstQ + '–Q' + ch.lastQ + ')'
          : ' (Q' + ch.firstQ + '–Q' + ch.lastQ + ' · ' + ch.qCount + '題)';
      }
      return {
        id: ch.id,
        startNum: ch.startNum,
        endNum: ch.endNum,
        title: displayTitle
      };
    });

    const txtOutline = isEn ? '📑 Chapters Directory' : '📑 章節目錄（以章為單位）';
    const txtTitleTooltip = isEn ? 'Click to pin or hover to jump by chapter' : '點擊固定或懸停按章節跳轉';
    const txtPrev = isEn ? 'Previous Section' : '上一章節';
    const txtNext = isEn ? 'Next Section' : '下一章節';

    // Helper to create the dropdown DOM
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

    function createDropdownWrapper(currentTitle, currentSecNum) {
      const wrapper = document.createElement('span');
      wrapper.className = 'header-nav-wrapper';
      
      const titleSpan = document.createElement('span');
      titleSpan.className = 'header-nav-title';
      titleSpan.title = txtTitleTooltip;
      titleSpan.innerHTML = currentTitle.replace(/\s*▾$/, '') + '<span class="nav-caret"> ▾</span>';
      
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
        const isActive = (currentSecNum >= s.startNum && currentSecNum <= s.endNum);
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

    // Close any pinned dropdown when clicking anywhere outside
    document.addEventListener('click', function(e) {
      if (!e.target.closest('.header-nav-wrapper')) {
        document.querySelectorAll('.header-nav-wrapper.is-open').forEach(w => w.classList.remove('is-open'));
      }
    });

    // 2. Enhance each header element across all slides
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
      
      const wrapper = createDropdownWrapper(title, parseInt(sec.id, 10) || 0);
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

    // Detect language: check titles or body text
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
      
      // Visual flash confirmation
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
      // Don't intercept when focusing editable form elements
      const active = document.activeElement;
      if (active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA' || active.tagName === 'SELECT' || active.isContentEditable)) {
        return;
      }

      // Ignore if modifier keys are pressed
      if (e.ctrlKey || e.altKey || e.metaKey) {
        return;
      }

      // Resolve digit from key or code (supports '2', 'Digit2', 'Numpad2')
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

      // Backspace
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

      // Escape
      if ((e.key === 'Escape' || e.code === 'Escape') && inputBuffer.length > 0) {
        e.preventDefault();
        e.stopPropagation();
        clearInput();
        return;
      }

      // Enter key confirms numeric jump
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
  // 4. Interactive Quiz Choice Handling & Keyboard Shortcuts (A-D, R)
  // =========================================================================
  function initQuizInteraction() {
    const isEnPage = !/[\u4e00-\u9fa5]/.test((document.querySelector('h1') || {}).textContent || '');
    const msgGuide = isEnPage
      ? '👉 Click an option (or press A–D) to test your understanding'
      : '👉 請點選左側選項（或按 A–D 鍵）進行自我檢測';
    const msgCorrect = isEnPage
      ? '<span style="color:#15803d;font-weight:700;">🎉 Correct! Well done! 👏</span>'
      : '<span style="color:#15803d;font-weight:700;">🎉 太棒了，完全答對！👏</span>';
    const msgWrong = function(opt) {
      return isEnPage
        ? '<span style="color:#dc2626;font-weight:700;">❌ Option (' + opt + ') is not quite right — try another! 💪</span>'
        : '<span style="color:#dc2626;font-weight:700;">❌ 選項 (' + opt + ') 不太對喔，再換個選項試試看！💪</span>';
    };

    document.querySelectorAll('.quiz-layout').forEach(function(layout) {
      if (layout.dataset.quizBound) return;
      layout.dataset.quizBound = 'true';

      const choices = Array.from(layout.querySelectorAll('.quiz-choice'));
      const fbBox = layout.querySelector('.quiz-fb');
      if (!fbBox || choices.length === 0) return;

      const fbMsg = fbBox.querySelector('.fb-msg');
      const btnRetry = fbBox.querySelector('.btn-retry');

      let guideEl = fbBox.querySelector('.fb-guide');
      if (!guideEl) {
        guideEl = document.createElement('div');
        guideEl.className = 'fb-guide';
        guideEl.textContent = msgGuide;
        fbBox.appendChild(guideEl);
      }

      function handleChoice(choice) {
        if (!choice) return;
        const opt = choice.dataset.opt || '';
        const isCorrect = choice.dataset.correct === 'true';
        if (isCorrect) {
          choices.forEach(function(c) {
            c.classList.remove('is-wrong');
            c.style.pointerEvents = 'none';
          });
          choice.classList.add('is-correct');
          fbBox.className = 'quiz-fb state-correct';
          if (fbMsg) fbMsg.innerHTML = msgCorrect;
          if (btnRetry) btnRetry.style.display = 'inline-block';
          if (guideEl) guideEl.style.display = 'none';
        } else {
          choice.classList.add('is-wrong');
          choice.style.animation = 'none';
          void choice.offsetHeight;
          choice.style.animation = 'quizShake 0.35s ease-in-out';
          fbBox.className = 'quiz-fb state-wrong';
          if (fbMsg) fbMsg.innerHTML = msgWrong(opt);
          if (btnRetry) btnRetry.style.display = 'inline-block';
          if (guideEl) guideEl.style.display = 'none';
        }
      }

      function resetQuiz() {
        choices.forEach(function(c) {
          c.classList.remove('is-wrong', 'is-correct');
          c.style.pointerEvents = '';
          c.style.animation = '';
        });
        fbBox.className = 'quiz-fb state-idle';
        if (fbMsg) fbMsg.textContent = msgGuide;
        if (btnRetry) btnRetry.style.display = 'none';
        if (guideEl) guideEl.style.display = '';
      }

      choices.forEach(function(choice) {
        choice.addEventListener('click', function(e) {
          e.preventDefault();
          e.stopPropagation();
          handleChoice(choice);
        });
      });

      if (btnRetry) {
        btnRetry.addEventListener('click', function(e) {
          e.preventDefault();
          e.stopPropagation();
          resetQuiz();
        });
      }
    });

    if (!window._quizKeyBound) {
      window._quizKeyBound = true;
      window.addEventListener('keydown', function(e) {
        if (e.ctrlKey || e.altKey || e.metaKey) return;
        const activeEl = document.activeElement;
        if (activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA' || activeEl.tagName === 'SELECT' || activeEl.isContentEditable)) {
          return;
        }
        const activeSlide =
          document.querySelector('svg.bespoke-marp-active section') ||
          document.querySelector('section[id="' + ((window.location.hash || '#1').slice(1)) + '"]');
        if (!activeSlide) return;
        const layout = activeSlide.querySelector('.quiz-layout');
        if (!layout) return;

        const key = (e.key || '').toUpperCase();
        if (['A', 'B', 'C', 'D'].indexOf(key) !== -1) {
          const targetChoice = layout.querySelector('.quiz-choice[data-opt="' + key + '"]');
          if (targetChoice && targetChoice.style.pointerEvents !== 'none') {
            e.preventDefault();
            e.stopPropagation();
            targetChoice.click();
          }
        } else if (key === 'R') {
          const retryBtn = layout.querySelector('.btn-retry');
          if (retryBtn && retryBtn.style.display !== 'none') {
            e.preventDefault();
            e.stopPropagation();
            retryBtn.click();
          }
        }
      }, true);
    }
  }

  // Initialize all features
  function init() {
    initHeaderDropdown();
    initNumberQuickJump();
    initSplitImageHoverZoom();
    initQuizInteraction();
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
