---
marp: true
theme: ds-theme
_class: lead
paginate: true
html: true
header: 'Ch03 Stacks & Queues'
footer: '[nlh·teach](https://nlhsueh.github.io/teach/) · [Data Structures (DS)](../../index.html) <span class="footer-nav-group"><a class="footer-ch-nav" href="slide02e_arrays.html" title="Previous: Ch02 Arrays & Structures" aria-label="Previous: Ch02 Arrays & Structures">‹</a><a class="footer-ch-nav" href="slide04e_linked_lists.html" title="Next: Ch04 Linked Lists" aria-label="Next: Ch04 Linked Lists">›</a></span>'
---

# Ch03 Stacks and Queues

### LIFO/FIFO ADTs, Circular Queues, Mazes & RPN Evaluation

Department of Information Engineering and Computer Science, Feng Chia University ｜ Prof. Nien-Lin Hsueh

> "Restricting access yields extraordinary discipline and speed: Stacks (LIFO) power call frames, backtracking, and compilers; Queues (FIFO) drive OS scheduling and breadth-first search."

<!--
This chapter corresponds to Chapter 3 of Horowitz & Sahni's Fundamentals of Data Structures in C (2nd Ed.). It formalizes Stacks and Queues as restricted ordered lists, covers dynamic doubling arrays and Circular Queues, applies Stacks to the classic Mazing Problem and Infix-to-Postfix expression evaluation, and concludes with sharing a single array across multiple stacks.
-->

---
<!-- _class: outline-slide -->
<!-- header: 'Outline' -->

## Chapter Outline

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 🗺️ Core Sections & Learning Path

- [**3.1 Stack ADT & Dynamic Doubling Array**](#3)
  LIFO discipline, core ops & amortized `O(1)` `realloc`
- [**3.2 Queue ADT & Circular Queue**](#6)
  Fixing false overflow, modulo wrap & 1-slot sacrifice
- [**3.3 Classic App 1: Mazing Problem (Backtracking)**](#10)
  8-direction offset table, stack DFS & interactive maze
- [**3.4 Classic App 2: Infix ➔ Postfix & Evaluation**](#12)
  `isp` / `icp` precedence table, RPN eval & simulator
- [**3.5 Multiple Stacks Sharing One Array**](#17)
  Opposite-end 2-stack layout & `m`-stack boundary shifts

</div>
<div class="card">

### 🎯 Learning Objectives & Interactive Checks

- <strong>Master LIFO / FIFO Internals</strong>: Implement zero-false-overflow Circular Queues with <code>front == rear</code> and <code>(rear + 1) % MAX == front</code>.
- <strong>Master Backtracking & Parsing</strong>: Trace stack-driven maze search and hand-convert arbitrary infix expressions to postfix.
- <strong>Connect to Real Software</strong>: Explore Lab 03's dual-stack Undo/Redo editor, interactive maze, and RPN calculator.
- <strong>Interactive Practice</strong>:
  - Concept Checks: [CCQ 1](#5) ｜ [CCQ 2](#9) ｜ [CCQ 3](#16) ｜ [CCQ 4](#18)
  - Simulators: [Maze Stack Lab](#11) ｜ [Infix ➔ Postfix Lab](#15)
  - Assessment: [Summary](#19) ｜ [10-Question Scored Quiz](#20)

</div>
</div>
</div>

<!--
Sections 3.1 and 3.2 build rock-solid array implementations for Stacks and Circular Queues; Sections 3.3 and 3.4 demonstrate two landmark Stack applications (Maze Backtracking and Expression Parsing); Section 3.5 analyzes multiple stacks in a shared array, naturally motivating Chapter 4 Linked Lists.
-->

---
<!-- header: '3.1 Stack ADT' -->

## 3.1 Stack ADT & LIFO Discipline

<div class="card-deck">
<div class="def-box">
<strong>Stack ADT</strong>: An ordered list in which all insertions (<code>Push</code>) and deletions (<code>Pop</code>) occur strictly at one end called the <strong>Top</strong>, obeying <strong>LIFO (Last-In-First-Out)</strong> order.
</div>

<div class="two-columns-64">
<div class="card">

### ⚙️ Core Operations & Real-World Uses

- **Core Ops (all `O(1)`)**: `Push(S, item)`, `Pop(S)`, `Peek/Top(S)`, `IsEmpty(S)`, `IsFull(S)`.
- **Key Software Applications**:
  - **Function Call Stack**: saves activation records and return addresses for recursion.
  - **Editor Undo / Redo**: dual stacks tracking edit history.
  - **Browser Back**, **Parenthesis Matching**, and **Expression Evaluation**.

</div>
<div class="card" style="display:flex;flex-direction:column;justify-content:center;align-items:center;">
<svg class="diagram-svg" viewBox="0 0 340 205" width="100%" height="195" role="img" aria-label="Stack LIFO Diagram">
  <path d="M 110 38 L 110 182 L 230 182 L 230 38" fill="none" stroke="#312e81" stroke-width="3.5"/>
  <rect x="116" y="142" width="108" height="34" rx="5" fill="#e0e7ff" stroke="#4f46e5"/><text x="170" y="165" text-anchor="middle" font-size="15" font-weight="700" fill="#1e1b4b">A [0]</text>
  <rect x="116" y="102" width="108" height="34" rx="5" fill="#e0e7ff" stroke="#4f46e5"/><text x="170" y="125" text-anchor="middle" font-size="15" font-weight="700" fill="#1e1b4b">B [1]</text>
  <rect x="116" y="62" width="108" height="34" rx="5" fill="#c7d2fe" stroke="#4f46e5" stroke-width="2"/><text x="170" y="85" text-anchor="middle" font-size="15" font-weight="800" fill="#1e1b4b">C [2]</text>
  <text x="52" y="84" text-anchor="middle" font-size="14" font-weight="800" fill="#dc2626">top = 2 ➔</text>
  <path d="M 140 16 Q 155 44 155 56" fill="none" stroke="#16a34a" stroke-width="2.5" marker-end="url(#sPushe)"/>
  <text x="108" y="22" font-size="13" font-weight="700" fill="#166534">Push</text>
  <path d="M 188 56 Q 192 32 218 16" fill="none" stroke="#ea580c" stroke-width="2.5" marker-end="url(#sPope)"/>
  <text x="225" y="22" font-size="13" font-weight="700" fill="#9a3412">Pop</text>
  <defs>
    <marker id="sPushe" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto"><path d="M0,0 L0,6 L6,3 z" fill="#16a34a"/></marker>
    <marker id="sPope" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto"><path d="M0,0 L0,6 L6,3 z" fill="#ea580c"/></marker>
  </defs>
</svg>
</div>
</div>
</div>

<!--
Horowitz & Sahni initializes an empty array stack with top = -1. Push increments top before writing (stack[++top] = item), while Pop reads before decrementing (return stack[top--]), guarding against Overflow and Underflow.
-->

---
<!-- header: '3.1 Stack ADT' -->

## Dynamic Doubling Stack: Why Amortized `O(1)`?

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 💻 `realloc` Capacity Doubling (Section 3.2)

```c
void stackFull(Element **stack, int *capacity) {
    *capacity *= 2;
    *stack = (Element *)realloc(*stack, (*capacity) * sizeof(Element));
}

void push(Element **stack, int *top, int *cap, Element item) {
    if (*top >= *cap - 1) stackFull(stack, cap);
    (*stack)[++(*top)] = item;
}
```

</div>
<div class="card">

### 📊 Growth Strategy Comparison (`n` Consecutive Pushes)

| Growth Policy | Cumulative Copy Cost | Total for `n` Pushes | Amortized |
| :--- | :--- | :---: | :---: |
| **Grow by +1** | `1 + 2 + ... + n` | <strong><code>O(n<sup>2</sup>)</code></strong> ❌ | `O(n)` |
| **Double ×2** | `1 + 2 + 4 + ... + n < 2n` | **`O(n)`** ✅ | **`O(1)`** |

- Even though a single resize takes `O(n)`, doubling guarantees at least `n/2` cheap `O(1)` pushes between resizes, yielding **amortized `O(1)`** per push!

</div>
</div>
</div>

<!--
Geometric doubling underpins Java ArrayList, C++ std::vector, and Python list. Because 1 + 2 + 4 + ... + 2^k < 2n, total copying across n pushes stays strictly linear O(n).
-->

---
<!-- header: '3.1 CCQ 1' -->

## 🙋 Concept Check Question (CCQ 1)

<div class="ccq-columns">
<div class="ccq-text ccq-box" data-answer="C" data-explain="Popping 3 first implies 1 and 2 are already pushed onto the stack with 2 above 1; therefore 2 must be popped before 1, making 3, 1, 2, 4 impossible.">

If integers `1, 2, 3, 4` are pushed onto an initially empty stack in that order (with arbitrary legal `Pop` operations interleaved), which output sequence is **impossible**?

- A. Output sequence `1, 2, 3, 4` (pop immediately after each push)
- B. Output sequence `2, 4, 3, 1` (interleaved pushes and pops)
- C. Output sequence `3, 1, 2, 4` (pop `3` first, then `1`, then `2`)
- D. Output sequence `4, 3, 2, 1` (push all four, then pop all four)

</div>
</div>

<!--
For any triple a < b < c pushed in order, c cannot be followed by a before b in a valid stack permutation. The number of valid stack permutations of n elements equals the n-th Catalan number.
-->

---
<!-- header: '3.2 Circular Queue' -->

## 3.2 Queue ADT & Linear Array "False Overflow"

<div class="card-deck">
<div class="def-box">
<strong>Queue ADT</strong>: An ordered list in which all insertions (<code>Enqueue / addq</code>) occur at the <strong>Rear</strong> and all deletions (<code>Dequeue / deleteq</code>) occur at the <strong>Front</strong>, obeying <strong>FIFO (First-In-First-Out)</strong> order.
</div>

<div class="two-columns">
<div class="card">

### ⚠️ The Flaw of a Plain Linear Array Queue

- Starting with `front = rear = -1`, every `addq` increments `rear` and every `deleteq` increments `front`.
- Soon **`rear == MAX - 1`** triggers **"False Overflow"** even though slots `0..front` are completely empty!
- Shifting all remaining elements left on overflow degrades worst-case `addq` to **`O(n)`**!

</div>
<div class="card" style="display:flex;flex-direction:column;justify-content:center;align-items:center;">
<svg class="diagram-svg" viewBox="0 0 360 140" width="100%" height="135" role="img" aria-label="Linear Queue False Overflow">
  <text x="180" y="20" text-anchor="middle" font-size="13" font-weight="700" fill="#9a3412">False Overflow: Front slots empty, rear hits wall!</text>
  <g transform="translate(20,38)" font-size="13" font-weight="700" text-anchor="middle">
    <rect x="0" y="0" width="52" height="44" fill="#f1f5f9" stroke="#94a3b8" stroke-dasharray="4,2"/><text x="26" y="27" fill="#94a3b8">—</text>
    <rect x="52" y="0" width="52" height="44" fill="#f1f5f9" stroke="#94a3b8" stroke-dasharray="4,2"/><text x="78" y="27" fill="#94a3b8">—</text>
    <rect x="104" y="0" width="52" height="44" fill="#f1f5f9" stroke="#94a3b8" stroke-dasharray="4,2"/><text x="130" y="27" fill="#94a3b8">—</text>
    <rect x="156" y="0" width="52" height="44" fill="#eef2ff" stroke="#4f46e5"/><text x="182" y="27" fill="#1e1b4b">D</text>
    <rect x="208" y="0" width="52" height="44" fill="#eef2ff" stroke="#4f46e5"/><text x="234" y="27" fill="#1e1b4b">E</text>
    <rect x="260" y="0" width="52" height="44" fill="#fee2e2" stroke="#dc2626" stroke-width="2"/><text x="286" y="27" fill="#991b1b">F</text>
  </g>
  <text x="150" y="106" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0284c7">↑ front=2</text>
  <text x="306" y="106" text-anchor="middle" font-size="12.5" font-weight="700" fill="#dc2626">↑ rear=5 (Full!)</text>
</svg>
</div>
</div>
</div>

<!--
As elements dequeue from the front of a linear array, freed slots at the beginning can never be reused without an expensive O(n) shift. Wrapping the array into a ring solves this in O(1).
-->

---
<!-- header: '3.2 Circular Queue' -->

## Circular Queue & The 1-Slot Sacrifice Rule

<div class="card-deck">
<div class="def-box">
<strong>Circular Queue</strong>: Treats an array of length <code>MAX</code> as a ring using <strong>modulo wrap-around</strong>: <code>rear = (rear + 1) % MAX</code> and <code>front = (front + 1) % MAX</code>, keeping both <code>addq</code> and <code>deleteq</code> strictly <strong><code>O(1)</code></strong>!
</div>

<div class="two-columns-64">
<div class="card">

### 🔑 Why Sacrifice 1 Slot? (Horowitz & Sahni)

- If all `MAX` slots were filled, both Empty and Full would satisfy `front == rear`, creating ambiguity!
- **Solution**: Always keep **`front`'s slot empty** (max capacity = **`MAX - 1`**):
  - **Empty**: `front == rear`
  - **Full**: `(rear + 1) % MAX == front`
  - **Current Size**: `(rear - front + MAX) % MAX`

</div>
<div class="card" style="display:flex;flex-direction:column;justify-content:center;align-items:center;">
<svg class="diagram-svg" viewBox="0 0 280 215" width="100%" height="205" role="img" aria-label="Circular Queue Ring Diagram">
  <circle cx="140" cy="108" r="76" fill="none" stroke="#cbd5e1" stroke-width="26"/>
  <circle cx="140" cy="108" r="76" fill="none" stroke="#6366f1" stroke-width="26" stroke-dasharray="190 290" stroke-dashoffset="-60"/>
  <circle cx="140" cy="108" r="63" fill="#ffffff"/>
  <text x="140" y="102" text-anchor="middle" font-size="13" font-weight="800" fill="#312e81">MAX = 6</text>
  <text x="140" y="122" text-anchor="middle" font-size="12" fill="#475569">Max 5 items</text>
  <g font-size="12" font-weight="800" text-anchor="middle">
    <circle cx="140" cy="32" r="14" fill="#fee2e2" stroke="#dc2626"/><text x="140" y="36" fill="#991b1b">0</text>
    <circle cx="206" cy="70" r="14" fill="#e0e7ff" stroke="#4f46e5"/><text x="206" y="74" fill="#1e1b4b">1</text>
    <circle cx="206" cy="146" r="14" fill="#e0e7ff" stroke="#4f46e5"/><text x="206" y="150" fill="#1e1b4b">2</text>
    <circle cx="140" cy="184" r="14" fill="#e0e7ff" stroke="#4f46e5"/><text x="140" y="188" fill="#1e1b4b">3</text>
    <circle cx="74" cy="146" r="14" fill="#f1f5f9" stroke="#64748b"/><text x="74" y="150" fill="#475569">4</text>
    <circle cx="74" cy="70" r="14" fill="#f1f5f9" stroke="#64748b"/><text x="74" y="74" fill="#475569">5</text>
  </g>
  <text x="140" y="13" text-anchor="middle" font-size="12" font-weight="800" fill="#dc2626">front=0 (empty slot)</text>
  <text x="140" y="210" text-anchor="middle" font-size="12" font-weight="800" fill="#166534">rear=3 (last item)</text>
</svg>
</div>
</div>
</div>

<!--
While an extra count field can utilize all MAX slots, Horowitz & Sahni's 1-slot sacrifice avoids updating an extra counter on every enqueue/dequeue and keeps the empty/full invariants crystal clear.
-->

---
<!-- header: '3.2 Circular Queue' -->

## Circular Queue C Code (`addq` / `deleteq`)

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 💻 Enqueue `addq` & Dequeue `deleteq`

```c
typedef struct {
    int data[MAX_Q];
    int front, rear; // Initialized to 0
} CircularQueue;

int addq(CircularQueue *q, int item) {
    int next = (q->rear + 1) % MAX_Q;
    if (next == q->front) return 0; // Queue Full!
    q->rear = next;
    q->data[q->rear] = item;
    return 1;
}

int deleteq(CircularQueue *q, int *out) {
    if (q->front == q->rear) return 0; // Queue Empty!
    q->front = (q->front + 1) % MAX_Q;
    *out = q->data[q->front];
    return 1;
}
```

</div>
<div class="card">

### 🔄 Resizing Trap: Dynamic Circular Queue Doubling

- When doubling a Circular Queue to `2 × capacity`, **never just call `realloc` and stop**!
- **Why**: If items have **wrapped around (`rear < front`)**, extending the array opens an uninitialized gap right in the middle of the queue!
- **Fix (Program 3.10)**: Allocate `newQueue` and unwrap in two segments:
  1. Copy `queue[start .. capacity - 1]` to `newQueue[0 ..]`
  2. Copy `queue[0 .. rear]` immediately after, and reset `front = 2*cap - 1`, `rear = cap - 2`.

</div>
</div>
</div>

<!--
Unwrapping wrapped segments during circular buffer expansion is essential because the modulo divisor changes from cap to 2*cap.
-->

---
<!-- header: '3.2 CCQ 2' -->

## 🙋 Concept Check Question (CCQ 2)

<div class="ccq-columns">
<div class="ccq-text ccq-box" data-answer="B" data-explain="With the 1-slot sacrifice rule, max capacity is MAX - 1 = 7; current item count is (rear - front + MAX) % MAX = (1 - 3 + 8) % 8 = 6.">

In a Circular Queue of array size `MAX = 8` (using the 1-slot sacrifice rule, initially `front = rear = 0`), when `front = 3` and `rear = 1`, what are its **maximum capacity** and **current element count**?

- A. Maximum capacity `8` items, currently holding `2` items
- B. Maximum capacity `7` items, currently holding `6` items
- C. Maximum capacity `7` items, currently holding `5` items
- D. Maximum capacity `8` items, currently holding `6` items

</div>
</div>

<!--
Valid items sit at indices 4, 5, 6, 7, 0, 1 (6 items total), matching (1 - 3 + 8) % 8 = 6.
-->

---
<!-- header: '3.3 Mazing Problem' -->

## 3.3 Classic Stack App 1: Mazing Problem

<div class="card-deck">
<div class="two-columns-64">
<div class="card">

### 🧭 Algorithm Design (Section 3.4)

- **Wall Border of 1s**: Surround the `m × p` maze with a ring of `1`s so no bounds checks are ever needed!
- **Offset Table `move[8]`**: Struct array `{vert, horiz}` encoding N, NE, E, SE, S, SW, W, NW directions.
- **Stack Frame `{row, col, dir}`**: Stores current cell and next direction to explore:
  1. If `(nextRow, nextCol)` is open (`0`) and unvisited (`mark == 0`): mark visited, `Push` current state, and advance!
  2. If all 8 directions fail: **`Pop` to backtrack** to the previous junction.

</div>
<div class="card" style="display:flex;flex-direction:column;justify-content:center;align-items:center;">
<svg class="diagram-svg" viewBox="0 0 320 215" width="100%" height="205" role="img" aria-label="8-Direction Compass for Maze">
  <text x="160" y="20" text-anchor="middle" font-size="13.5" font-weight="800" fill="#312e81">8-Direction Offset Table move[0..7]</text>
  <g transform="translate(55,34)" font-size="12" font-weight="700" text-anchor="middle">
    <rect x="0" y="0" width="70" height="52" fill="#eef2ff" stroke="#818cf8"/><text x="35" y="22" fill="#312e81">7: NW</text><text x="35" y="40" fill="#475569">(-1,-1)</text>
    <rect x="70" y="0" width="70" height="52" fill="#eef2ff" stroke="#818cf8"/><text x="105" y="22" fill="#312e81">0: N</text><text x="105" y="40" fill="#475569">(-1, 0)</text>
    <rect x="140" y="0" width="70" height="52" fill="#eef2ff" stroke="#818cf8"/><text x="175" y="22" fill="#312e81">1: NE</text><text x="175" y="40" fill="#475569">(-1,+1)</text>
    <rect x="0" y="52" width="70" height="52" fill="#eef2ff" stroke="#818cf8"/><text x="35" y="74" fill="#312e81">6: W</text><text x="35" y="92" fill="#475569">(0, -1)</text>
    <rect x="70" y="52" width="70" height="52" fill="#4f46e5" stroke="#312e81"/><text x="105" y="83" fill="#ffffff" font-size="14">[r, c]</text>
    <rect x="140" y="52" width="70" height="52" fill="#eef2ff" stroke="#818cf8"/><text x="175" y="74" fill="#312e81">2: E</text><text x="175" y="92" fill="#475569">(0, +1)</text>
    <rect x="0" y="104" width="70" height="52" fill="#eef2ff" stroke="#818cf8"/><text x="35" y="126" fill="#312e81">5: SW</text><text x="35" y="144" fill="#475569">(+1,-1)</text>
    <rect x="70" y="104" width="70" height="52" fill="#eef2ff" stroke="#818cf8"/><text x="105" y="126" fill="#312e81">4: S</text><text x="105" y="144" fill="#475569">(+1, 0)</text>
    <rect x="140" y="104" width="70" height="52" fill="#eef2ff" stroke="#818cf8"/><text x="175" y="126" fill="#312e81">3: SE</text><text x="175" y="144" fill="#475569">(+1,+1)</text>
  </g>
</svg>
</div>
</div>
</div>

<!--
Maze exploration is iterative Depth-First Search (DFS) backed by an explicit stack. Each cell is visited at most once, giving O(m·p) time and space; note that DFS finds a feasible path, not necessarily the shortest path (which requires Queue-based BFS in Ch06).
-->

---
<!-- _class: lab-slide -->
<!-- header: '🧪 Maze Stack Lab' -->

## 🧪 Interactive Simulator: Stack Maze Backtracking

<div class="sim-lab" id="ch03-maze-sim">
  <div class="sim-controls">
    <button class="sim-btn primary" id="maze-step-btn">▶ Next Step</button>
    <button class="sim-btn" id="maze-auto-btn">⏯ Auto Explore</button>
    <button class="sim-btn" id="maze-reset-btn">↺ Reset</button>
    <a class="sim-btn" href="../../LabDemo/u03_stacks_queues/demo/index.html" target="_blank" style="margin-left:auto;text-decoration:none;">🔗 Custom Walls &amp; Undo/Redo</a>
  </div>
  <div class="two-columns" style="gap:16px;">
    <div id="maze-grid" style="display:grid;grid-template-columns:repeat(6,44px);gap:4px;justify-content:center;padding:8px;background:#f8fafc;border-radius:10px;border:1px solid #cbd5e1;"></div>
    <div style="background:#eef2ff;border:1px solid #c7d2fe;border-radius:10px;padding:12px;">
      <div style="font-weight:800;color:#312e81;margin-bottom:6px;font-size:17px;">📦 Path Stack (Top on top)</div>
      <div id="maze-stack-view" style="font-family:monospace;font-size:15.5px;max-height:190px;overflow-y:auto;"></div>
    </div>
  </div>
  <div class="sim-status" id="maze-status">👉 Click "▶ Next Step" to watch the mouse push valid moves and Pop to backtrack out of dead ends!</div>
</div>

<!--
This simulator synchronizes the 6×6 maze grid with the live path stack on the right: green cells are currently on the stack while gray cells mark backtracked dead ends.
-->

---
<!-- header: '3.4 Expressions' -->

## 3.4 Expression Notations: Infix vs. Postfix (RPN)

<div class="card-deck">
<div class="def-box">
<strong>Postfix Notation (Reverse Polish Notation, RPN)</strong>: Places each operator immediately <strong>after</strong> its operands (e.g., <code>a + b</code> becomes <code>a b +</code>). Requires <strong>zero parentheses and zero precedence rules</strong>, evaluating in a single <code>O(n)</code> left-to-right pass!
</div>

### 📊 Notation Comparison Table

| Infix (Human-Readable) | Prefix (Polish) | Postfix (Compiler-Friendly) |
| :--- | :--- | :--- |
| `a + b * c` | `+ a * b c` | `a b c * +` |
| `(a + b) * c` | `* + a b c` | `a b + c *` |
| `a * (b + c) - d / e` | `- * a + b c / d e` | `a b c + * d e / -` |
| `a / b - c + d * e - a * c` | `- + - / a b c * d e * a c` | `a b / c - d e * + a c * -` |

<div class="callout">
<strong>Two-Phase Compiler Pipeline</strong>: <code>Infix Input</code> ➔ <strong>Phase 1 `postfix()`</strong> ➔ <strong>Phase 2 `eval()`</strong>, each using one stack in <code>O(n)</code>!
</div>
</div>

<!--
Parenthesis-free Postfix notation powers stack-based virtual machines such as the JVM and WebAssembly. Notice that operand order never changes between Infix and Postfix.
-->

---
<!-- header: '3.4 Expressions' -->

## Phase 2: Postfix Evaluation (`eval()`) & Trace Table

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 💻 Postfix Evaluation Rule (`O(n)`)

Scan tokens left to right:
- **Operand (number)**: **`Push`** onto stack.
- **Binary operator `op`**: pop `op2 = Pop()` (**right operand**), then `op1 = Pop()` (**left operand**), and **`Push`** `op1 op op2` back!
- ⚠️ **Order Warning**: For `-` and `/`, the **first popped item is the right operand `op2`**!

</div>
<div class="card">

### 📊 Trace Example: `6 2 / 3 - 4 2 * +`

| Token | Stack (Bottom ➔ Top) | Action |
| :---: | :--- | :--- |
| `6`, `2` | `[6, 2]` | Push operands |
| `/` | `[3]` | `op2=2, op1=6 ➔ 6 / 2 = 3` |
| `3` | `[3, 3]` | Push `3` |
| `-` | `[0]` | `op2=3, op1=3 ➔ 3 - 3 = 0` |
| `4`, `2` | `[0, 4, 2]` | Push operands |
| `*` | `[0, 8]` | `4 * 2 = 8` |
| `+` | **`[8]`** | `0 + 8 = 8` (Final Answer!) |

</div>
</div>
</div>

<!--
Reversing op1 and op2 for subtraction or division is the #1 bug when implementing RPN evaluation.
-->

---
<!-- header: '3.4 Expressions' -->

## Phase 1: Infix ➔ Postfix (`postfix()`) & `isp` / `icp`

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 📐 In-Stack (`isp`) vs. Incoming (`icp`) Precedence

| Token | In-Stack `isp` | Incoming `icp` | Behavior |
| :---: | :---: | :---: | :--- |
| `(` | **`0`** | **`20`** | Highest incoming (always pushes); lowest in-stack |
| `)` | `19` | `19` | Pops & outputs until matching `(` is discarded |
| `*`, `/`, `%` | `13` | `13` | Left-associative: pops equal/higher ops |
| `+`, `-` | `12` | `12` | Left-associative: pops equal/higher ops |
| `eos` (`\0`) | `0` | `0` | Flushes remaining operators at end |

</div>
<div class="card">

### 🔁 Conversion Rules (Program 3.15)

1. **Operand**: emit directly to postfix output.
2. **Right paren `)`**: `Pop` and emit until matching `(` is popped (discard both parens).
3. **Operator `op` (including `(`)**:
   - While **`isp[stack[top]] ≥ icp[op]`**, `Pop` and emit.
   - Then **`Push`** `op` onto stack.
4. **End of input**: flush remaining stack operators.

</div>
</div>
</div>

<!--
Separating in-stack precedence (isp) from incoming precedence (icp) lets a single while-loop condition handle parentheses and associativity cleanly. Right-associative operators like exponentiation ^ simply set icp > isp.
-->

---
<!-- _class: lab-slide -->
<!-- header: '🧪 Infix ➔ Postfix Lab' -->

## 🧪 Interactive Simulator: Infix ➔ Postfix (`a * ( b + c ) - d`)

<div class="sim-lab" id="ch03-rpn-sim">
  <div class="sim-controls">
    <button class="sim-btn primary" id="rpn-step-btn">▶ Next Step</button>
    <button class="sim-btn" id="rpn-auto-btn">⏯ Auto Play</button>
    <button class="sim-btn" id="rpn-reset-btn">↺ Reset</button>
    <a class="sim-btn" href="../../LabDemo/u03_stacks_queues/demo/index.html" target="_blank" style="margin-left:auto;text-decoration:none;">🔗 Custom RPN Calculator</a>
  </div>
  <div id="rpn-tokens" style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;font-family:monospace;font-size:20px;"></div>
  <div class="two-columns" style="gap:14px;">
    <div style="background:#eef2ff;border:1px solid #c7d2fe;border-radius:8px;padding:10px 14px;">
      <strong style="color:#312e81;">📦 Operator Stack:</strong> <span id="rpn-stack" style="font-family:monospace;font-size:20px;color:#4f46e5;">[Empty]</span>
    </div>
    <div style="background:#f0fdf4;border:1px solid #86efac;border-radius:8px;padding:10px 14px;">
      <strong style="color:#14532d;">📤 Postfix Output:</strong> <span id="rpn-out" style="font-family:monospace;font-size:20px;color:#166534;"></span>
    </div>
  </div>
  <div class="sim-status" id="rpn-status">👉 Click "▶ Next Step" to step through every token and watch `(` push, `)` flush, and `-` pop `*`!</div>
</div>

<!--
Step through token by token to observe how isp/icp rules produce the exact postfix string "a b c + * d -".
-->

---
<!-- header: '3.4 CCQ 3' -->

## 🙋 Concept Check Question (CCQ 3)

<div class="ccq-columns">
<div class="ccq-text ccq-box" data-answer="D" data-explain="Trace: push 5, 3 ➔ '-' yields 5-3=2 ➔ push 8, 2 ➔ '/' yields 8/2=4 ➔ '*' yields 2*4=8.">

When the postfix expression `5 3 - 8 2 / *` is evaluated by `eval()`, what is the final result?

- A. Final result is `-8` (reversed subtraction operand order)
- B. Final result is `2` (integer division truncating prematurely)
- C. Final result is `4` (retaining only the division sub-result)
- D. Final result is `8` (equivalent to infix `(5 - 3) * (8 / 2)`)

</div>
</div>

<!--
This checks both subtraction and division pop order: 5 3 - = 2, 8 2 / = 4, and 2 4 * = 8.
-->

---
<!-- header: '3.5 Multiple Stacks' -->

## 3.5 Multiple Stacks Sharing One Array

<div class="card-deck">
<div class="two-columns">
<div class="card">

### ⚖️ Two Stacks Sharing One Array (Zero Waste!)

- **Opposite-End Growth**: `Stack 0` grows right from `0` (`top0 = -1`); `Stack 1` grows left from `MAX - 1` (`top1 = MAX`).
- **Full Condition**: Full **only when `top0 + 1 == top1`**—both stacks dynamically share all free slots!

<svg class="diagram-svg" viewBox="0 0 340 86" width="100%" height="82" role="img" aria-label="Two Stacks Sharing One Array">
  <rect x="8" y="20" width="324" height="36" rx="6" fill="#f8fafc" stroke="#64748b" stroke-width="1.8"/>
  <rect x="8" y="20" width="110" height="36" rx="6" fill="#e0e7ff" stroke="#4f46e5"/><text x="63" y="43" text-anchor="middle" font-size="13" font-weight="700" fill="#1e1b4b">Stack 0 ➔</text>
  <rect x="212" y="20" width="120" height="36" rx="6" fill="#dcfce7" stroke="#16a34a"/><text x="272" y="43" text-anchor="middle" font-size="13" font-weight="700" fill="#14532d">⬅ Stack 1</text>
  <text x="165" y="43" text-anchor="middle" font-size="12" fill="#64748b">Shared Free</text>
  <text x="118" y="74" text-anchor="middle" font-size="11.5" font-weight="700" fill="#4f46e5">top0</text>
  <text x="212" y="74" text-anchor="middle" font-size="11.5" font-weight="700" fill="#16a34a">top1</text>
</svg>

</div>
<div class="card">

### 🧱 `m` Stacks in One Array (`m > 2`)

- Partition the array into `m` segments tracked by:
  - `top[i]`: current top of stack `i`
  - `boundary[i]`: base boundary of stack `i` (`boundary[m] = MAX - 1`)
- **Stack `i` Full**: `top[i] == boundary[i + 1]`.
- **Handling**: Shift neighboring stacks right/left to reclaim space—or switch to **Ch04 Linked Lists** to eliminate shifting forever!

</div>
</div>
</div>

<!--
Sharing one contiguous array among 3 or more growing stacks incurs costly element shifting, which directly motivates Chapter 4: Linked Lists.
-->

---
<!-- header: '3.5 CCQ 4' -->

## 🙋 Concept Check Question (CCQ 4)

<div class="ccq-columns">
<div class="ccq-text ccq-box" data-answer="A" data-explain="Stack 0 starts at -1 growing right and Stack 1 starts at MAX growing left; the array has zero free slots precisely when top0 + 1 == top1.">

When `Stack 0` (`top0 = -1`) and `Stack 1` (`top1 = MAX`) grow toward each other inside an array of size `MAX`, what is the exact condition for the shared array being **completely full**?

- A. The two tops satisfy `top0 + 1 == top1`
- B. The two tops satisfy `top0 == top1`
- C. The two tops satisfy `top0 + top1 == MAX`
- D. The two tops satisfy `top0 == MAX / 2`

</div>
</div>

<!--
Boundary check: if Stack 1 is empty (top1 = MAX) and Stack 0 fills indices 0..MAX-1 (top0 = MAX-1), then top0 + 1 == top1 holds identically.
-->

---
<!-- header: 'Summary' -->

## Ch03 Summary & Lab 03 Check-off Preview

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 📋 Key Structures & Complexities

| Structure / Algorithm | Core Rule / Invariant | Time |
| :--- | :--- | :---: |
| Dynamic Doubling Stack | LIFO; `realloc ×2` on full | Amortized `O(1)` |
| Circular Queue | Empty `f==r`; Full `(r+1)%M==f` | `O(1)` |
| Stack Maze Search | `move[8]` + `mark[][]` backtrack | `O(m × p)` |
| Infix ➔ Postfix | Pop while `isp[top] ≥ icp[tok]` | `O(n)` |
| Postfix Evaluation | Pop `op2` first, then `op1` | `O(n)` |

</div>
<div class="card">

### 💻 This Week's 2-Hour Check-off Lab (Lab 03)

- **Interactive Web App**: `LabDemo/u03_stacks_queues/demo/index.html` (Text Editor **Undo/Redo Dual Stacks** + Drawable Maze + RPN Calculator)
- **C Check-off Tasks (Pass all tests to leave)**:
  1. `cq_enqueue` / `cq_dequeue`: Circular Queue implementation.
  2. `eval_postfix(const char *expr)`: single-digit RPN evaluator.
  3. `infix_to_postfix(const char *infix, char *out)`: parenthesized conversion.
  - Verify: `make -C LabDemo/u03_stacks_queues test`

</div>
</div>
</div>

<!--
Review these core invariants before taking the 10-question auto-graded quiz on the next slide.
-->

---
<!-- _class: quiz-slide -->
<!-- header: '📝 10-Q Quiz' -->

## 📝 Ch03 Self-Assessment: 10-Question Quiz (Auto-Graded)

<div class="chapter-quiz" data-quiz-id="ds-ch03-en">
<script type="application/json" class="cq-data">
[
  {"q":"1. Which statement accurately describes the access disciplines of a Stack and a Queue?","opts":["A. Stack is FIFO (First-In-First-Out) and Queue is LIFO (Last-In-First-Out)","B. Stack is LIFO (Last-In-First-Out) and Queue is FIFO (First-In-First-Out)","C. Both allow O(1) deletion from the middle of the sequence","D. Both restrict insertions and deletions to the exact same single end"],"ans":1,"exp":"Stacks insert and remove at Top (LIFO); Queues insert at Rear and remove at Front (FIFO)."},
  {"q":"2. Using capacity doubling (×2) on overflow, what are the total and amortized times for n consecutive Pushes?","opts":["A. Total O(n²), amortized O(n)","B. Total O(n log n), amortized O(log n)","C. Total O(n), amortized O(1)","D. Total O(1), amortized O(1)"],"ans":2,"exp":"Total copies sum to 1 + 2 + 4 + ... + n < 2n = O(n), giving O(1) amortized time per push."},
  {"q":"3. If A, B, C, D are pushed in order onto an empty stack (with arbitrary pops), which output order is IMPOSSIBLE?","opts":["A. B, A, D, C","B. C, B, D, A","C. D, B, C, A","D. A, C, B, D"],"ans":2,"exp":"Popping D first means A, B, C are stacked with C above B, so C must exit before B; D, B, C, A is impossible."},
  {"q":"4. In a 1-slot-sacrifice Circular Queue of array size MAX (front = rear = 0 initially), what is the FULL condition?","opts":["A. front == rear","B. rear == MAX - 1","C. (rear + 1) % MAX == front","D. (front + 1) % MAX == rear"],"ans":2,"exp":"The queue is full when advancing rear wraps right into front's reserved empty slot: (rear + 1) % MAX == front."},
  {"q":"5. In a Circular Queue of size MAX = 10 with front = 7 and rear = 2, how many elements are currently stored?","opts":["A. 4 elements","B. 5 elements","C. 6 elements","D. 9 elements"],"ans":1,"exp":"(rear - front + MAX) % MAX = (2 - 7 + 10) % 10 = 5 elements (at indices 8, 9, 0, 1, 2)."},
  {"q":"6. Why does Horowitz & Sahni surround the maze with a border of 1s (walls)?","opts":["A. To reduce time complexity from O(m·p) down to O(m + p)","B. To eliminate boundary out-of-range checks when probing all 8 neighbors","C. To guarantee the stack finds the shortest possible path","D. To remove the need for a visited mark[][] array"],"ans":1,"exp":"A wall border guarantees every valid interior cell has 8 in-bounds neighbors, simplifying the loop."},
  {"q":"7. What is the Postfix (RPN) equivalent of the infix expression (a + b) * (c - d)?","opts":["A. a b + c d - *","B. a b c d + - *","C. * + a b - c d","D. a b * c + d -"],"ans":0,"exp":"(a+b) ➔ a b +, (c-d) ➔ c d -, multiplied together ➔ a b + c d - *."},
  {"q":"8. In infix-to-postfix conversion, why does '(' have high incoming precedence icp=20 but low in-stack precedence isp=0?","opts":["A. So '(' is never pushed onto the stack and goes straight to output","B. So '(' pushes unconditionally yet never gets popped by operators inside the parens","C. So '(' flushes all earlier operators before entering the stack","D. To distinguish unary minus from binary subtraction"],"ans":1,"exp":"icp=20 lets '(' push without popping anything; isp=0 keeps '(' on the stack until its matching ')' arrives."},
  {"q":"9. What is the value of the postfix expression 9 3 / 2 + 4 *?","opts":["A. 11","B. 14","C. 20","D. 24"],"ans":2,"exp":"9 / 3 = 3 ➔ 3 + 2 = 5 ➔ 5 * 4 = 20."},
  {"q":"10. When doubling a wrapped dynamic Circular Queue (rear < front), why is a plain realloc insufficient?","opts":["A. realloc cannot resize integer arrays inside C structs","B. Expanding the array opens an empty gap inside the wrapped sequence unless unwrapped","C. realloc automatically zeroes all existing queue elements","D. Circular queues can never be resized dynamically"],"ans":1,"exp":"Wrapped data spans [front+1..cap-1] and [0..rear]; resizing must copy and unwrap both segments contiguously."}
]
</script>
</div>

<!--
This 10-question quiz tests LIFO/FIFO concepts, amortized doubling, valid stack permutations, circular queue full/size formulas, maze border walls, infix-to-postfix conversion, isp/icp rules, RPN evaluation, and dynamic circular queue unwrapping.
-->

<script>
(function() {
  function initDSSlides() {
    var sections = [], seenTitles = new Set();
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

    function createLangSwitchBtn(secId) {
      var btn = document.createElement('a');
      btn.className = 'header-lang-switch';
      btn.textContent = '🌐 繁';
      btn.title = '切換至繁體中文版 (同頁碼)';
      btn.href = '#';
      btn.addEventListener('click', function(e) {
        e.preventDefault(); e.stopPropagation();
        var loc = window.location;
        var hash = loc.hash || ('#' + (secId || '1'));
        var swapped = loc.pathname.replace(/(slide\d+)([et])(_[^/]*\.html)$/i, function(_, p1, lang, p3) {
          return p1 + (lang.toLowerCase() === 't' ? 'e' : 't') + p3;
        });
        if (swapped !== loc.pathname) window.location.href = swapped + (loc.search || '') + hash;
      });
      return btn;
    }

    function createDropdownWrapper(currentTitle) {
      var wrapper = document.createElement('span'); wrapper.className = 'header-nav-wrapper';
      var titleSpan = document.createElement('span'); titleSpan.className = 'header-nav-title';
      titleSpan.appendChild(document.createTextNode(currentTitle));
      var caret = document.createElement('span'); caret.className = 'nav-caret'; caret.textContent = '▾'; titleSpan.appendChild(caret);
      titleSpan.addEventListener('click', function(e) {
        e.stopPropagation();
        var wasOpen = wrapper.classList.contains('is-open');
        document.querySelectorAll('.header-nav-wrapper.is-open').forEach(function(w) { w.classList.remove('is-open'); });
        if (!wasOpen) wrapper.classList.add('is-open');
      });
      var dropdown = document.createElement('div'); dropdown.className = 'nav-dropdown';
      dropdown.addEventListener('click', function(e) { e.stopPropagation(); });
      var dropHeader = document.createElement('div'); dropHeader.className = 'nav-dropdown-header';
      dropHeader.innerHTML = '<span>📑 Sections</span><span style="font-size:11px;font-weight:normal;color:#64748b;">' + sections.length + ' sections</span>';
      dropdown.appendChild(dropHeader);
      var grid = document.createElement('div'); grid.className = 'nav-dropdown-grid';
      sections.forEach(function(s) {
        var item = document.createElement('a');
        item.className = 'nav-dropdown-item' + (s.title === currentTitle ? ' active' : '');
        item.href = '#' + s.id;
        item.innerHTML = '<span class="badge">#' + s.id.padStart(2, '0') + '</span><span class="item-text"></span>';
        item.querySelector('.item-text').textContent = s.title;
        item.addEventListener('click', function() { wrapper.classList.remove('is-open'); window.location.hash = '#' + s.id; });
        grid.appendChild(item);
      });
      dropdown.appendChild(grid); wrapper.appendChild(titleSpan); wrapper.appendChild(dropdown);
      return wrapper;
    }

    document.addEventListener('click', function(e) {
      if (!e.target.closest('.header-nav-wrapper')) document.querySelectorAll('.header-nav-wrapper.is-open').forEach(function(w) { w.classList.remove('is-open'); });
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
    sections.forEach(function(s) { var m = s.title.match(/^(\d+\.\d+)\b/); if (m && !secByNum[m[1]]) secByNum[m[1]] = s.id; });
    var outlineSlide = document.querySelector('section.outline-slide, section[id="2"]');
    if (outlineSlide) {
      outlineSlide.querySelectorAll('li').forEach(function(li) {
        var link = li.querySelector(':scope > a, :scope > strong > a');
        if (link) { var m = link.textContent.trim().match(/^(\d+\.\d+)\b/); if (m && secByNum[m[1]]) link.href = '#' + secByNum[m[1]]; }
      });
    }

    if (!window.__dsZoomBound) {
      window.__dsZoomBound = true;
      function closeZoom() { document.querySelectorAll('.ds-zoom-overlay').forEach(function(o) { o.remove(); }); }
      document.addEventListener('keydown', function(e) { if (e.key === 'Escape') closeZoom(); });
      document.addEventListener('click', function(e) {
        if (e.target.closest('.ds-zoom-overlay')) { e.stopPropagation(); closeZoom(); return; }
        var target = e.target.closest('.card img:not(.emoji), .card svg.diagram-svg, .card pre, .card marp-pre');
        if (!target) return;
        e.stopPropagation(); closeZoom();
        var sec = target.closest('section'); if (!sec) return;
        var overlay = document.createElement('div'); overlay.className = 'ds-zoom-overlay';
        var stage = document.createElement('div');
        var tag = (target.tagName || '').toLowerCase();
        stage.className = 'ds-zoom-stage' + ((tag === 'pre' || tag === 'marp-pre') ? ' is-code-stage' : '');
        stage.appendChild(target.cloneNode(true)); overlay.appendChild(stage);
        sec.appendChild(overlay);
      });
    }

    document.querySelectorAll('.ccq-box').forEach(function(box) {
      if (box.dataset.ccqReady) return;
      box.dataset.ccqReady = 'true';
      var ul = box.querySelector('ul'); if (!ul) return;
      var correctLetter = (box.dataset.answer || '').trim().toUpperCase();
      var explainText = box.dataset.explain || '';
      var optList = document.createElement('div'); optList.className = 'ccq-options';
      var feedback = document.createElement('div'); feedback.className = 'ccq-feedback';
      var buttons = [];
      ul.querySelectorAll('li').forEach(function(li) {
        var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'ccq-opt-btn';
        btn.innerHTML = li.innerHTML;
        var letter = (li.textContent.trim().charAt(0) || '').toUpperCase();
        btn.dataset.letter = letter;
        btn.addEventListener('click', function() {
          buttons.forEach(function(b) { b.classList.remove('is-correct', 'is-wrong'); });
          var ok = (letter === correctLetter);
          btn.classList.add(ok ? 'is-correct' : 'is-wrong');
          if (!ok) buttons.forEach(function(b) { if (b.dataset.letter === correctLetter) b.classList.add('is-correct'); });
          feedback.className = 'ccq-feedback is-visible' + (ok ? '' : ' is-error-box');
          feedback.innerHTML = (ok ? '✅ Correct! ' : '❌ Not quite. Correct answer: ' + correctLetter + '. ') + explainText;
        });
        buttons.push(btn); optList.appendChild(btn);
      });
      ul.replaceWith(optList); box.appendChild(feedback);
    });

    var mazeSim = document.getElementById('ch03-maze-sim');
    if (mazeSim && !mazeSim.dataset.ready) {
      mazeSim.dataset.ready = 'true';
      var maze = [[1,1,1,1,1,1],[1,0,0,1,0,1],[1,1,0,0,0,1],[1,0,0,1,1,1],[1,0,0,0,0,1],[1,1,1,1,1,1]];
      var dirs = [[0,1,'E'],[1,0,'S'],[0,-1,'W'],[-1,0,'N']];
      var mSteps = [], mIdx = 0, mTimer = null;
      function buildMazeSteps() {
        var vis = maze.map(function(r){ return r.slice(); });
        var st = [{r:1,c:1,d:0}], dead = [], res = [];
        vis[1][1] = 2;
        res.push({ stack: st.map(function(x){return Object.assign({},x);}), dead: [], msg: 'Start (1,1) pushed; goal is (4,4).' });
        while (st.length > 0) {
          var top = st[st.length - 1];
          if (top.r === 4 && top.c === 4) {
            res.push({ stack: st.map(function(x){return Object.assign({},x);}), dead: dead.slice(), msg: '🎉 Reached goal (4,4)! The stack holds the complete valid path!' });
            break;
          }
          var moved = false;
          while (top.d < 4) {
            var nr = top.r + dirs[top.d][0], nc = top.c + dirs[top.d][1], dn = dirs[top.d][2];
            top.d++;
            if (vis[nr][nc] === 0) {
              vis[nr][nc] = 2; st.push({r:nr,c:nc,d:0});
              res.push({ stack: st.map(function(x){return Object.assign({},x);}), dead: dead.slice(), msg: '▶ Move ' + dn + ' to ('+nr+','+nc+') ➔ Push onto stack!' });
              moved = true; break;
            }
          }
          if (!moved) {
            var popped = st.pop(); dead.push(popped.r + ',' + popped.c);
            res.push({ stack: st.map(function(x){return Object.assign({},x);}), dead: dead.slice(), msg: '↩ Dead end at ('+popped.r+','+popped.c+') ➔ Pop & backtrack!' });
          }
        }
        return res;
      }
      function renderMaze() {
        var st = mSteps[mIdx], grid = document.getElementById('maze-grid');
        var inSt = new Set(st.stack.map(function(x){return x.r+','+x.c;}));
        var deadSet = new Set(st.dead);
        var cur = st.stack.length ? st.stack[st.stack.length - 1] : null;
        var html = '';
        for (var r = 0; r < 6; r++) {
          for (var c = 0; c < 6; c++) {
            var key = r+','+c, bg = '#ffffff', txt = '';
            if (maze[r][c] === 1) bg = '#334155';
            else if (cur && cur.r === r && cur.c === c) { bg = '#f59e0b'; txt = '🐭'; }
            else if (r === 4 && c === 4) { bg = '#dcfce7'; txt = '🏁'; }
            else if (inSt.has(key)) { bg = '#a7f3d0'; txt = '•'; }
            else if (deadSet.has(key)) { bg = '#e2e8f0'; txt = '×'; }
            html += '<div style="width:44px;height:36px;border-radius:6px;display:flex;align-items:center;justify-content:center;font-weight:800;border:1px solid #cbd5e1;background:'+bg+';">' + txt + '</div>';
          }
        }
        grid.innerHTML = html;
        document.getElementById('maze-stack-view').innerHTML = st.stack.slice().reverse().map(function(x, i) {
          return '<div style="background:#fff;border:1px solid #818cf8;border-radius:5px;padding:3px 8px;margin-bottom:4px;">' + (i===0?'👉 TOP: ':'') + '('+x.r+', '+x.c+')</div>';
        }).join('');
        document.getElementById('maze-status').textContent = '[Step ' + mIdx + '/' + (mSteps.length - 1) + '] ' + st.msg;
      }
      mSteps = buildMazeSteps(); renderMaze();
      document.getElementById('maze-step-btn').addEventListener('click', function() { if (mIdx < mSteps.length - 1) { mIdx++; renderMaze(); } });
      document.getElementById('maze-reset-btn').addEventListener('click', function() { if (mTimer) { clearInterval(mTimer); mTimer = null; } mIdx = 0; renderMaze(); });
      document.getElementById('maze-auto-btn').addEventListener('click', function() {
        if (mTimer) { clearInterval(mTimer); mTimer = null; return; }
        mTimer = setInterval(function() { if (mIdx < mSteps.length - 1) { mIdx++; renderMaze(); } else { clearInterval(mTimer); mTimer = null; } }, 750);
      });
    }

    var rpnSim = document.getElementById('ch03-rpn-sim');
    if (rpnSim && !rpnSim.dataset.ready) {
      rpnSim.dataset.ready = 'true';
      var toks = ['a','*','(','b','+','c',')','-','d'];
      var isp = {'(':0, '+':12, '-':12, '*':13, '/':13};
      var icp = {'(':20, '+':12, '-':12, '*':13, '/':13};
      var rSteps = [], rIdx = 0, rTimer = null;
      function buildRPN() {
        var st = [], out = [], res = [];
        res.push({ idx: -1, st: [], out: [], msg: 'Ready to convert infix a * ( b + c ) - d to Postfix.' });
        toks.forEach(function(t, i) {
          if (/^[a-z]$/.test(t)) {
            out.push(t);
            res.push({ idx: i, st: st.slice(), out: out.slice(), msg: 'Read operand \''+t+'\' ➔ emit directly to Postfix output!' });
          } else if (t === ')') {
            while (st.length && st[st.length - 1] !== '(') out.push(st.pop());
            if (st.length) st.pop();
            res.push({ idx: i, st: st.slice(), out: out.slice(), msg: 'Read \')\' ➔ pop & emit until matching \'(\' is discarded!' });
          } else {
            var popped = [];
            while (st.length && isp[st[st.length - 1]] >= icp[t]) { var x = st.pop(); popped.push(x); out.push(x); }
            st.push(t);
            res.push({ idx: i, st: st.slice(), out: out.slice(), msg: 'Read \''+t+'\' (icp='+icp[t]+')' + (popped.length ? ' ➔ pop ['+popped.join(',')+'] first, then push!' : ' ➔ push onto stack!') });
          }
        });
        while (st.length) out.push(st.pop());
        res.push({ idx: toks.length, st: [], out: out.slice(), msg: '🎉 End of input, flush stack! Final Postfix: ' + out.join(' ') });
        return res;
      }
      function renderRPN() {
        var s = rSteps[rIdx];
        document.getElementById('rpn-tokens').innerHTML = toks.map(function(t, i) {
          var bg = (i === s.idx) ? 'background:#fef3c7;border:2px solid #f59e0b;font-weight:800;' : (i < s.idx ? 'background:#e2e8f0;color:#64748b;' : 'background:#fff;border:1px solid #cbd5e1;');
          return '<span style="padding:5px 12px;border-radius:7px;'+bg+'">'+t+'</span>';
        }).join('');
        document.getElementById('rpn-stack').textContent = s.st.length ? '[' + s.st.join(' , ') + ']' : '[Empty]';
        document.getElementById('rpn-out').textContent = s.out.join(' ') || '—';
        document.getElementById('rpn-status').textContent = '[Step ' + rIdx + '/' + (rSteps.length - 1) + '] ' + s.msg;
      }
      rSteps = buildRPN(); renderRPN();
      document.getElementById('rpn-step-btn').addEventListener('click', function() { if (rIdx < rSteps.length - 1) { rIdx++; renderRPN(); } });
      document.getElementById('rpn-reset-btn').addEventListener('click', function() { if (rTimer) { clearInterval(rTimer); rTimer = null; } rIdx = 0; renderRPN(); });
      document.getElementById('rpn-auto-btn').addEventListener('click', function() {
        if (rTimer) { clearInterval(rTimer); rTimer = null; return; }
        rTimer = setInterval(function() { if (rIdx < rSteps.length - 1) { rIdx++; renderRPN(); } else { clearInterval(rTimer); rTimer = null; } }, 850);
      });
    }

    document.querySelectorAll('.chapter-quiz').forEach(function(root) {
      if (root.dataset.quizReady) return;
      root.dataset.quizReady = 'true';
      var dataEl = root.querySelector('.cq-data'); if (!dataEl) return;
      var questions = JSON.parse(dataEl.textContent);
      var cur = 0, answers = new Array(questions.length).fill(-1), graded = false;
      var topbar = document.createElement('div'); topbar.className = 'cq-topbar';
      var pills = document.createElement('div'); pills.className = 'cq-nav-pills';
      var scoreBadge = document.createElement('div'); scoreBadge.className = 'cq-score-badge';
      topbar.appendChild(pills); topbar.appendChild(scoreBadge);
      var body = document.createElement('div'); body.className = 'cq-body';
      var footer = document.createElement('div'); footer.className = 'cq-footer';
      root.innerHTML = ''; root.appendChild(topbar); root.appendChild(body); root.appendChild(footer);
      function renderQuiz() {
        pills.innerHTML = '';
        questions.forEach(function(item, idx) {
          var p = document.createElement('button'); p.type = 'button'; p.className = 'cq-pill';
          if (idx === cur) p.classList.add('is-current');
          if (graded) p.classList.add(answers[idx] === item.ans ? 'is-right' : 'is-wrong');
          else if (answers[idx] !== -1) p.classList.add('is-answered');
          p.textContent = String(idx + 1);
          p.addEventListener('click', function() { cur = idx; renderQuiz(); });
          pills.appendChild(p);
        });
        var doneCount = answers.filter(function(a) { return a !== -1; }).length;
        if (graded) {
          var score = questions.reduce(function(acc, item, i) { return acc + (answers[i] === item.ans ? 1 : 0); }, 0);
          scoreBadge.textContent = 'Score: ' + score + ' / ' + questions.length + ' (' + Math.round(score * 100 / questions.length) + '%)';
        } else { scoreBadge.textContent = 'Answered: ' + doneCount + ' / ' + questions.length; }
        var qObj = questions[cur];
        body.innerHTML = '<div class="cq-question-text"></div><div class="cq-options"></div><div class="cq-explain"></div>';
        body.querySelector('.cq-question-text').textContent = qObj.q;
        var optsDiv = body.querySelector('.cq-options');
        qObj.opts.forEach(function(optText, oIdx) {
          var ob = document.createElement('button'); ob.type = 'button'; ob.className = 'cq-opt'; ob.textContent = optText;
          if (answers[cur] === oIdx) ob.classList.add('is-selected');
          if (graded) { if (oIdx === qObj.ans) ob.classList.add('is-right'); else if (answers[cur] === oIdx) ob.classList.add('is-wrong'); }
          ob.addEventListener('click', function() { if (graded) return; answers[cur] = oIdx; renderQuiz(); });
          optsDiv.appendChild(ob);
        });
        var expDiv = body.querySelector('.cq-explain');
        if (graded) { expDiv.classList.add('is-visible'); expDiv.textContent = '💡 Explanation: ' + qObj.exp; }
        footer.innerHTML = '';
        var leftG = document.createElement('div'); leftG.style.display = 'flex'; leftG.style.gap = '8px';
        var prevB = document.createElement('button'); prevB.type = 'button'; prevB.className = 'sim-btn'; prevB.textContent = '← Prev'; prevB.disabled = (cur === 0);
        prevB.addEventListener('click', function() { if (cur > 0) { cur--; renderQuiz(); } });
        var nextB = document.createElement('button'); nextB.type = 'button'; nextB.className = 'sim-btn'; nextB.textContent = 'Next →'; nextB.disabled = (cur === questions.length - 1);
        nextB.addEventListener('click', function() { if (cur < questions.length - 1) { cur++; renderQuiz(); } });
        leftG.appendChild(prevB); leftG.appendChild(nextB);
        var rightG = document.createElement('div'); rightG.style.display = 'flex'; rightG.style.gap = '8px';
        var submitB = document.createElement('button'); submitB.type = 'button'; submitB.className = 'sim-btn primary'; submitB.textContent = '✅ Submit & Grade'; submitB.disabled = graded;
        submitB.addEventListener('click', function() { graded = true; renderQuiz(); });
        var resetB = document.createElement('button'); resetB.type = 'button'; resetB.className = 'sim-btn'; resetB.textContent = '↺ Practice Again';
        resetB.addEventListener('click', function() { answers = new Array(questions.length).fill(-1); graded = false; cur = 0; renderQuiz(); });
        rightG.appendChild(submitB); rightG.appendChild(resetB);
        footer.appendChild(leftG); footer.appendChild(rightG);
      }
      renderQuiz();
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initDSSlides);
  else initDSSlides();
  setTimeout(initDSSlides, 350);
})();
</script>
