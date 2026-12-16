---
marp: true
theme: ds-theme
_class: lead
paginate: true
html: true
header: 'Ch01 Basic Concepts'
footer: '[nlh·teach](https://nlhsueh.github.io/teach/) · [Data Structures (DS)](../../index.html) <span class="footer-nav-group"><a class="footer-ch-nav" href="slide00e_c_review.html" title="Previous: Appendix C Review" aria-label="Previous: Appendix C Review">‹</a><a class="footer-ch-nav" href="slide02e_arrays.html" title="Next: Ch02 Arrays & Structures" aria-label="Next: Ch02 Arrays & Structures">›</a></span>'
---

# Ch01 Basic Concepts & Performance Analysis

### Algorithms, Recursion, ADTs & Asymptotic Complexity

Department of Information Engineering and Computer Science, Feng Chia University ｜ Prof. Nien-Lin Hsueh

> "Writing a program that works is only the starting line; encapsulating problems with Abstract Data Types and quantifying time and space via asymptotic analysis defines a computer scientist."

<!--
This chapter corresponds to Chapter 1 of Horowitz & Sahni's Fundamentals of Data Structures in C (2nd Ed.). It establishes the theoretical foundation for the entire semester: situating data structures inside the system life cycle, formalizing the five criteria of an algorithm, walking through Selection Sort, Binary Search, and Recursive Permutations, separating interface from implementation via Abstract Data Types (ADTs), and developing rigorous Space Complexity, Step Count, and Asymptotic Analysis (Big-O, Big-Omega, Big-Theta).
-->

---
<!-- _class: outline-slide -->
<!-- header: 'Outline' -->

## Chapter Outline

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 🗺️ Core Sections & Learning Path

- [**1.1 System Life Cycle & Five Algorithm Criteria**](#3)
  Five development phases and formal algorithm definition
- [**1.2 Classic Algorithms & Recursive Thinking**](#5)
  Selection Sort, Binary Search, Recursive Permutations & Simulator
- [**1.3 Data Abstraction & Abstract Data Types (ADT)**](#10)
  Separating specification from implementation (`NaturalNumber` ADT)
- [**1.4 Performance Analysis: Space & Time Complexity**](#11)
  Fixed/variable space, recursion stack depth & step count tables
- [**1.5 Asymptotic Notations (Big-O, Ω, Θ) & Growth Hierarchy**](#14)
  Formal definitions, interactive growth curves & common pitfalls

</div>
<div class="card">

### 🎯 Learning Objectives & Interactive Checks

- <strong>Formal Definitions</strong>: State the five algorithm criteria, ADT specification principles, and formal Big-O / Ω / Θ definitions.
- <strong>Tracing & Recursion</strong>: Trace Selection Sort, Binary Search, and recursion trees while accounting for call-stack space.
- <strong>Quantitative Scaling</strong>: Use step counts and asymptotic bounds to predict scalability on large inputs.
- <strong>Interactive Practice</strong>:
  - Concept Checks: [CCQ 1](#4) ｜ [CCQ 2](#9) ｜ [CCQ 3](#13) ｜ [CCQ 4](#17)
  - Simulators: [Sort/Search Lab](#7) ｜ [Big-O Explorer](#16)
  - Assessment: [Summary](#19) ｜ [10-Question Scored Quiz](#20)

</div>
</div>
</div>

<!--
The five sections progress from software engineering context and formal algorithm criteria (1.1), through three canonical algorithms with an interactive step simulator (1.2), to ADT abstraction (1.3), exact step-count and stack-frame performance analysis (1.4), and hardware-independent asymptotic bounds (1.5). Every section includes concept check questions, culminating in a chapter summary and a 10-question auto-graded quiz.
-->

---
<!-- header: '1.1 Algorithm Criteria' -->

## 1.1 System Life Cycle & Formal Algorithm Definition

<div class="card-deck">
<div class="flow-strip">
  <div class="flow-node"><strong>1. Requirements</strong>Problem Specs</div>
  <div class="flow-arrow">➔</div>
  <div class="flow-node"><strong>2. Analysis</strong>Decomposition</div>
  <div class="flow-arrow">➔</div>
  <div class="flow-node"><strong>3. Design</strong>Data Objects & Ops</div>
  <div class="flow-arrow">➔</div>
  <div class="flow-node"><strong>4. Refinement</strong>Coding in C</div>
  <div class="flow-arrow">➔</div>
  <div class="flow-node"><strong>5. Verification</strong>Proof & Testing</div>
</div>

<div class="def-box">
<strong>Algorithm</strong>: A finite set of instructions that, if followed, accomplishes a particular task. Every valid algorithm must satisfy all <strong>Five Criteria</strong>:
</div>

<div class="two-columns">
<div class="card">

1. <strong>Input</strong>: <strong>Zero or more</strong> quantities are externally supplied.
2. <strong>Output</strong>: At least <strong>one</strong> quantity is produced.
3. <strong>Definiteness</strong>: Each instruction is clear and unambiguous (e.g., "add 6 or 7" violates definiteness).

</div>
<div class="card">

4. <strong>Finiteness</strong>: For all valid inputs, the algorithm must <strong>terminate after a finite number of steps</strong> on every execution path.
5. <strong>Effectiveness</strong>: Every instruction must be sufficiently basic that it can in principle be carried out exactly with pencil and paper in finite time.

</div>
</div>
</div>

<!--
Horowitz & Sahni emphasizes the critical distinction between a Program and an Algorithm: an algorithm strictly requires Finiteness, whereas many real-world programs (such as an operating system scheduler or a web server event loop) are intentionally non-terminating. Moreover, an algorithm may take zero external inputs (e.g., printing the first 100 primes), but it must produce at least one observable output.
-->

---
<!-- header: '1.1 CCQ 1' -->

## 🙋 Concept Check Question (CCQ 1)

<div class="ccq-columns">
<div class="ccq-text ccq-box" data-answer="D" data-explain="An operating system scheduler is designed to run indefinitely without terminating, so it violates the Finiteness criterion of an algorithm; algorithms may take zero inputs but must produce at least one output.">

According to Horowitz & Sahni's formal five criteria for an algorithm, which statement is correct?

- A. An algorithm must receive at least one external input and may produce zero outputs
- B. Any C program that compiles cleanly without syntax errors guarantees definiteness and finiteness
- C. The Effectiveness criterion requires the program to finish executing within one second
- D. A continuously running OS scheduler is a valid program, yet violates the Finiteness criterion

</div>
</div>

<!--
This question targets three frequent misconceptions about the five criteria: (1) zero inputs are allowed, whereas at least one output is mandatory; (2) effectiveness means feasible/basic operations rather than wall-clock speed; and (3) finiteness separates algorithms from perpetually running system programs.
-->

---
<!-- header: '1.2 Selection Sort' -->

## 1.2 Algorithm Paradigm 1: Selection Sort

<div class="card-deck">
<div class="def-box">
<strong>Specification</strong>: Given an array <code>list[0..n-1]</code> of <code>n</code> integers, rearrange elements so that <code>list[0] ≤ list[1] ≤ ... ≤ list[n-1]</code>.<br>
<strong>Loop Invariant</strong>: In pass <code>i</code>, locate the minimum element index <code>min</code> in unsorted suffix <code>list[i..n-1]</code> and swap it with <code>list[i]</code>; after pass <code>i</code>, prefix <code>list[0..i]</code> is permanently sorted.
</div>

<div class="two-columns">
<div class="card">

### 💻 Horowitz & Sahni C Implementation

```c
#define SWAP(x, y, t) ((t) = (x), (x) = (y), (y) = (t))

void sort(int list[], int n) {
    int i, j, min, temp;
    for (i = 0; i < n - 1; i++) {
        min = i;
        for (j = i + 1; j < n; j++)
            if (list[j] < list[min]) min = j;
        SWAP(list[i], list[min], temp);
    }
}
```

</div>
<div class="card">

### 📊 Trace Table (Input: `[29, 10, 14, 37, 13]`)

| Pass `i` | Minimum `list[min]` | Swap | Array After Pass |
| :---: | :---: | :---: | :--- |
| `0` | `10` (`min=1`) | `list[0] ⇄ list[1]` | `[`<strong>10</strong>`, 29, 14, 37, 13]` |
| `1` | `13` (`min=4`) | `list[1] ⇄ list[4]` | `[`<strong>10, 13</strong>`, 14, 37, 29]` |
| `2` | `14` (`min=2`) | `list[2] ⇄ list[2]` | `[`<strong>10, 13, 14</strong>`, 37, 29]` |
| `3` | `29` (`min=4`) | `list[3] ⇄ list[4]` | `[`<strong>10, 13, 14, 29, 37</strong>`]` |

- Comparison count is always <code>(n-1) + (n-2) + ... + 1 = n(n-1)/2 = O(n<sup>2</sup>)</code>.

</div>
</div>
</div>

<!--
Selection Sort illustrates stepwise refinement from specification to C code and loop-invariant proof by induction. Notice that Selection Sort performs the exact same n(n-1)/2 comparisons regardless of whether the input is already sorted, reverse-sorted, or random, making its best, average, and worst-case time complexity identically Θ(n²).
-->

---
<!-- header: '1.2 Binary Search' -->

## 1.2 Algorithm Paradigm 2: Binary Search

<div class="card-deck">
<div class="def-box">
<strong>Precondition</strong>: The array <code>list[0..n-1]</code> must already be <strong>sorted in non-decreasing order</strong>.<br>
<strong>Divide & Conquer</strong>: Compare <code>target</code> with <code>list[mid]</code>; each comparison eliminates half of the remaining search interval, requiring at most <code>⌊log<sub>2</sub> n⌋ + 1</code> comparisons.
</div>

<div class="two-columns">
<div class="card">

### 🔁 Iterative Version (Space `O(1)`)

```c
int binsearch(int list[], int target, int left, int right) {
    while (left <= right) {
        int mid = left + (right - left) / 2;
        if (list[mid] < target)      left = mid + 1;
        else if (list[mid] == target) return mid;
        else                         right = mid - 1;
    }
    return -1; // Not found
}
```

</div>
<div class="card">

### 🌀 Recursive Version (Space `O(log n)`)

```c
int binsearch_rec(int list[], int target, int left, int right) {
    if (left > right) return -1;
    int mid = left + (right - left) / 2;
    if (list[mid] == target) return mid;
    if (list[mid] < target)
        return binsearch_rec(list, target, mid + 1, right);
    return binsearch_rec(list, target, left, mid - 1);
}
```

- <strong>Overflow Guard</strong>: Always write <code>left + (right - left) / 2</code> instead of <code>(left + right) / 2</code> to prevent <code>INT_MAX</code> overflow.

</div>
</div>
</div>

<!--
Binary Search demonstrates how exploiting structural order yields exponential speedup: searching 1,000,000 sorted elements takes at most 20 comparisons rather than 1,000,000. Pay attention to the loop guard left <= right (using < would skip a single-element interval when left == right). While both versions run in O(log n) time, the iterative version uses O(1) auxiliary space whereas the recursive version consumes O(log n) call-stack frames.
-->

---
<!-- _class: lab-slide -->
<!-- header: '🧪 Sort/Search Lab' -->

## 🧪 Interactive Simulator: Selection Sort & Binary Search

<div class="sim-lab" id="ch01-algo-sim">
  <div class="sim-controls">
    <button class="sim-btn primary" data-mode="sel">📊 Selection Sort</button>
    <button class="sim-btn" data-mode="bin">🔍 Binary Search (Find 29)</button>
    <button class="sim-btn primary" id="algo-step-btn">▶ Next Step</button>
    <button class="sim-btn" id="algo-auto-btn">⏯ Auto Play</button>
    <button class="sim-btn" id="algo-reset-btn">↺ Reset</button>
    <a class="sim-btn" href="../../LabDemo/u01_basic_concepts/demo/index.html" target="_blank" style="margin-left:auto;text-decoration:none;">🔗 Full LabDemo</a>
  </div>
  <div class="sim-array" id="algo-bars"></div>
  <div class="sim-status" id="algo-status">👉 Click "▶ Next Step" to step through Selection Sort comparisons and swaps, or switch to Binary Search to watch interval halving!</div>
</div>

<!--
This embedded simulator lets instructors demonstrate both algorithms live inside the slide deck: Selection Sort highlights the scanning index j (amber), current minimum (red), and sorted prefix (green); Binary Search dims eliminated halves to visualize logarithmic convergence. Open LabDemo/u01_basic_concepts/demo/index.html for custom inputs.
-->

---
<!-- header: '1.2 Permutations' -->

## 1.2 Algorithm Paradigm 3: Recursive Permutations (`perm`)

<div class="card-deck">
<div class="two-columns-64">
<div class="card">

### 🌀 Recursive Decomposition (Program 1.8)

To generate all `n!` permutations of `{a, b, c}`:
- <strong>Base Case (<code>i == n</code>)</strong>: All positions are fixed; print the current permutation.
- <strong>Recursive Step (<code>i &lt; n</code>)</strong>: For each <code>j = i..n</code>, swap <code>list[j]</code> into position <code>i</code>, recursively permute <code>list[i+1..n]</code>, and <strong>swap back (Backtracking)</strong>.

```c
void perm(char *list, int i, int n) {
    if (i == n) { printf("%s\n", list); return; }
    for (int j = i; j <= n; j++) {
        SWAP(list[i], list[j], temp);
        perm(list, i + 1, n);
        SWAP(list[i], list[j], temp); // Backtrack!
    }
}
```

</div>
<div class="card" style="display:flex;flex-direction:column;justify-content:center;align-items:center;">
<svg class="diagram-svg" viewBox="0 0 360 230" width="100%" height="215" role="img" aria-label="Recursion Tree for Permutations of abc">
  <rect x="135" y="6" width="90" height="30" rx="6" fill="#312e81"/>
  <text x="180" y="26" text-anchor="middle" font-size="13" font-weight="700" fill="#ffffff">perm(abc, 0)</text>
  <line x1="155" y1="36" x2="60" y2="72" stroke="#6366f1" stroke-width="1.8"/>
  <line x1="180" y1="36" x2="180" y2="72" stroke="#6366f1" stroke-width="1.8"/>
  <line x1="205" y1="36" x2="300" y2="72" stroke="#6366f1" stroke-width="1.8"/>
  <rect x="18" y="72" width="84" height="30" rx="6" fill="#e0e7ff" stroke="#4f46e5"/>
  <text x="60" y="92" text-anchor="middle" font-size="12" font-weight="700" fill="#1e1b4b">a + perm(bc)</text>
  <rect x="138" y="72" width="84" height="30" rx="6" fill="#e0e7ff" stroke="#4f46e5"/>
  <text x="180" y="92" text-anchor="middle" font-size="12" font-weight="700" fill="#1e1b4b">b + perm(ac)</text>
  <rect x="258" y="72" width="84" height="30" rx="6" fill="#e0e7ff" stroke="#4f46e5"/>
  <text x="300" y="92" text-anchor="middle" font-size="12" font-weight="700" fill="#1e1b4b">c + perm(ba)</text>
  <line x1="45" y1="102" x2="30" y2="148" stroke="#818cf8" stroke-width="1.5"/>
  <line x1="75" y1="102" x2="90" y2="148" stroke="#818cf8" stroke-width="1.5"/>
  <line x1="165" y1="102" x2="150" y2="148" stroke="#818cf8" stroke-width="1.5"/>
  <line x1="195" y1="102" x2="210" y2="148" stroke="#818cf8" stroke-width="1.5"/>
  <line x1="285" y1="102" x2="270" y2="148" stroke="#818cf8" stroke-width="1.5"/>
  <line x1="315" y1="102" x2="330" y2="148" stroke="#818cf8" stroke-width="1.5"/>
  <g font-size="13" font-weight="700" fill="#166534">
    <rect x="6" y="148" width="48" height="28" rx="6" fill="#dcfce7" stroke="#16a34a"/><text x="30" y="167" text-anchor="middle">abc</text>
    <rect x="66" y="148" width="48" height="28" rx="6" fill="#dcfce7" stroke="#16a34a"/><text x="90" y="167" text-anchor="middle">acb</text>
    <rect x="126" y="148" width="48" height="28" rx="6" fill="#dcfce7" stroke="#16a34a"/><text x="150" y="167" text-anchor="middle">bac</text>
    <rect x="186" y="148" width="48" height="28" rx="6" fill="#dcfce7" stroke="#16a34a"/><text x="210" y="167" text-anchor="middle">bca</text>
    <rect x="246" y="148" width="48" height="28" rx="6" fill="#dcfce7" stroke="#16a34a"/><text x="270" y="167" text-anchor="middle">cba</text>
    <rect x="306" y="148" width="48" height="28" rx="6" fill="#dcfce7" stroke="#16a34a"/><text x="330" y="167" text-anchor="middle">cab</text>
  </g>
  <text x="180" y="212" text-anchor="middle" font-size="12.5" font-weight="700" fill="#475569">3! = 6 leaves; Total Time O(n × n!)</text>
</svg>
</div>
</div>
</div>

<!--
Recursive Permutations introduces the classic Choose-Explore-Unchoose backtracking pattern. Omitting the second SWAP leaves the array mutated for subsequent loop iterations, generating duplicate or missing permutations. With n! leaves and O(n) printing cost per leaf, total time complexity is O(n · n!).
-->

---
<!-- header: '1.2 CCQ 2' -->

## 🙋 Concept Check Question (CCQ 2)

<div class="ccq-columns">
<div class="ccq-text ccq-box" data-answer="B" data-explain="Since 2^20 = 1,048,576, Binary Search on 1,000,000 sorted elements requires at most ⌊log2(1,000,000)⌋ + 1 = 19 + 1 = 20 key comparisons.">

When running Binary Search on a sorted array of `1,000,000` integers, approximately how many key comparisons are required in the **worst case** (target absent)?

- A. Approximately `10` key comparisons are needed to conclude absence
- B. Approximately `20` key comparisons are needed to conclude absence
- C. Approximately `1,000` key comparisons are needed to conclude absence
- D. Approximately `500,000` key comparisons are needed to conclude absence

</div>
</div>

<!--
This question builds numerical intuition for O(log n): scaling input size 1,000x from 1,000 to 1,000,000 increases worst-case Binary Search comparisons only from 10 to 20.
-->

---
<!-- header: '1.3 ADT' -->

## 1.3 Data Abstraction & Abstract Data Types (ADT)

<div class="card-deck">
<div class="def-box">
<strong>Abstract Data Type (ADT)</strong>: A data type organized in such a way that the <strong>specification of the objects</strong> and the <strong>specification of the operations</strong> on the objects are completely separated from the <strong>representation</strong> of the objects and the <strong>implementation</strong> of the operations.
</div>

<div class="two-columns">
<div class="card">

### 📜 Example ADT: `NaturalNumber`

- <strong>Objects</strong>: An ordered subrange of integers starting at `0` and ending at `INT_MAX`.
- <strong>Functions</strong>:
  - `Zero()` ➔ returns `0`
  - `IsZero(x)` ➔ `TRUE` if `x == 0`, else `FALSE`
  - `Add(x, y)` ➔ `x + y` if `x + y ≤ INT_MAX`, else `INT_MAX`
  - `Equal(x, y)` ➔ checks equality of `x` and `y`

</div>
<div class="card">

### 🏗️ Why ADTs Matter in Engineering

- <strong>Information Hiding</strong>: Clients depend strictly on <strong>What</strong> an operation does, never on <strong>How</strong> it is implemented.
- <strong>Swappable Backends</strong>: A `Stack` ADT can switch from a contiguous array to a linked list without altering a single line of caller code.
- <strong>Operation Categories</strong>: Creators/Constructors, Transformers, and Observers/Reporters.

</div>
</div>
</div>

<!--
Even though C lacks class or interface keywords, ADTs are cleanly realized in C by declaring public function prototypes and opaque pointers in .h header files while hiding struct layouts inside .c implementation files. Every subsequent chapter introduces each structure first as a formal ADT before comparing concrete memory representations.
-->

---
<!-- header: '1.4 Space Complexity' -->

## 1.4 Performance Analysis: Space Complexity

<div class="card-deck">
<div class="def-box">
<strong>Space Complexity</strong>: Total memory needed to run a program to completion is <code>S(P) = c + S<sub>P</sub>(I)</code>:<br>
• <strong>Fixed Part <code>c</code></strong>: Independent of instance characteristics (code space, constants, simple variables).<br>
• <strong>Variable Part <code>S<sub>P</sub>(I)</code></strong>: Dependent on instance size <code>I</code> (dynamically allocated structures and <strong>Recursion Stack Space</strong>).
</div>

<div class="two-columns">
<div class="card">

### 🔁 Iterative Sum: <code>S<sub>sum</sub>(n) = 0</code> ➔ `O(1)`

```c
float sum(float list[], int n) {
    float tempsum = 0;
    for (int i = 0; i < n; i++)
        tempsum += list[i];
    return tempsum;
}
```
- Only the base pointer of `list` is passed (no array copy), so variable space `S(n) = 0`.

</div>
<div class="card">

### 🌀 Recursive Sum: <code>S<sub>rsum</sub>(n) = 12(n+1)</code> ➔ `O(n)`

```c
float rsum(float list[], int n) {
    if (n > 0)
        return rsum(list, n - 1) + list[n - 1];
    return 0;
}
```
- Each recursive call pushes return address + `list` + `n` onto the Call Stack across `n + 1` frames ➔ **`O(n)`** auxiliary space!

</div>
</div>
</div>

<!--
Comparing sum and rsum reveals the hidden memory cost of recursion: even with zero malloc calls, recursive functions allocate an activation record (stack frame) per active call. For large n, O(n) stack depth can trigger Stack Overflow.
-->

---
<!-- header: '1.4 Time Complexity' -->

## 1.4 Performance Analysis: Time Complexity & Step Count

<div class="card-deck">
<div class="def-box">
<strong>Time Complexity & Program Step</strong>: Total time <code>T(P) = compile time c + run time t<sub>P</sub>(I)</code>. Because compile time occurs once and hardware speeds vary, we count <strong>Program Steps</strong>—syntactically or semantically meaningful segments whose execution time is independent of instance size.
</div>

### 📊 Step Count Table: `sum(list, n)`

| Statement | Steps / Exec (`s/e`) | Frequency | Total Steps |
| :--- | :---: | :---: | :---: |
| `float sum(float list[], int n) {` | `0` | `0` | `0` |
| `  float tempsum = 0;` | `1` | `1` | `1` |
| `  for (int i = 0; i < n; i++)` | `1` | `n + 1` | `n + 1` |
| `    tempsum += list[i];` | `1` | `n` | `n` |
| `  return tempsum; }` | `1` | `1` | `1` |
| **Total** | — | — | **`2n + 3` ➔ `Θ(n)`** |

</div>

<!--
A step count table systematically multiplies each statement's per-execution step cost (s/e) by its execution frequency. Note that the for-loop header executes n + 1 times (the final test exits the loop), yielding 2n + 3 total steps. For 2D matrix addition of dimensions rows × cols, the same method yields 2·rows·cols + 2·rows + 1 steps.
-->

---
<!-- header: '1.4 CCQ 3' -->

## 🙋 Concept Check Question (CCQ 3)

<div class="ccq-columns">
<div class="ccq-text ccq-box" data-answer="C" data-explain="Recursive fact(n) creates n nested activation records on the Call Stack before hitting the base case n <= 1, requiring O(n) time and O(n) auxiliary space.">

For the recursive factorial function `int fact(int n) { return (n <= 1) ? 1 : n * fact(n - 1); }`, what are its time complexity and **auxiliary space complexity**?

- A. Time complexity `O(n)`, auxiliary space complexity `O(1)`
- B. Time complexity <code>O(n<sup>2</sup>)</code>, auxiliary space complexity `O(n)`
- C. Time complexity `O(n)`, auxiliary space complexity `O(n)`
- D. Time complexity `O(log n)`, auxiliary space complexity `O(log n)`

</div>
</div>

<!--
Students often assume that a function without arrays or malloc uses O(1) space. This question reinforces that maximum recursion depth directly contributes to auxiliary space complexity.
-->

---
<!-- header: '1.5 Asymptotics' -->

## 1.5 Formal Definitions of Asymptotic Notations

<div class="card-deck">
<div class="two-columns-64">
<div class="card">

### 📐 Three Asymptotic Bounds (`f(n), g(n) ≥ 0`)

1. <strong>Big-O (Asymptotic Upper Bound)</strong>:<br>
   `f(n) = O(g(n))` ⇔ <code>∃ c > 0, n<sub>0</sub> ≥ 0</code> such that **`f(n) ≤ c · g(n)`** for all <code>n ≥ n<sub>0</sub></code>.
2. <strong>Big-Omega Ω (Asymptotic Lower Bound)</strong>:<br>
   `f(n) = Ω(g(n))` ⇔ <code>∃ c > 0, n<sub>0</sub> ≥ 0</code> such that **`f(n) ≥ c · g(n)`** for all <code>n ≥ n<sub>0</sub></code>.
3. <strong>Big-Theta Θ (Asymptotic Tight Bound)</strong>:<br>
   `f(n) = Θ(g(n))` ⇔ <code>∃ c<sub>1</sub>, c<sub>2</sub> > 0, n<sub>0</sub> ≥ 0</code> such that **<code>c<sub>1</sub>·g(n) ≤ f(n) ≤ c<sub>2</sub>·g(n)</code>** for all <code>n ≥ n<sub>0</sub></code>.

</div>
<div class="card" style="display:flex;flex-direction:column;justify-content:center;align-items:center;">
<svg class="diagram-svg" viewBox="0 0 360 220" width="100%" height="205" role="img" aria-label="Asymptotic Bounds O, Omega, Theta">
  <line x1="35" y1="190" x2="340" y2="190" stroke="#475569" stroke-width="2"/>
  <line x1="35" y1="190" x2="35" y2="18" stroke="#475569" stroke-width="2"/>
  <text x="332" y="208" font-size="13" font-weight="700" fill="#475569">n</text>
  <text x="12" y="24" font-size="13" font-weight="700" fill="#475569">T(n)</text>
  <path d="M 40 165 Q 150 110 330 28" fill="none" stroke="#dc2626" stroke-width="2.4" stroke-dasharray="6,3"/>
  <text x="268" y="34" font-size="12.5" font-weight="700" fill="#dc2626">c₂·g(n) [O]</text>
  <path d="M 40 120 Q 150 135 330 78" fill="none" stroke="#4f46e5" stroke-width="2.8"/>
  <text x="285" y="74" font-size="13" font-weight="700" fill="#312e81">f(n)</text>
  <path d="M 40 182 Q 160 168 330 124" fill="none" stroke="#16a34a" stroke-width="2.4" stroke-dasharray="6,3"/>
  <text x="268" y="142" font-size="12.5" font-weight="700" fill="#16a34a">c₁·g(n) [Ω]</text>
  <line x1="128" y1="190" x2="128" y2="35" stroke="#0284c7" stroke-width="1.6" stroke-dasharray="4,4"/>
  <text x="128" y="208" text-anchor="middle" font-size="13" font-weight="700" fill="#0284c7">n₀</text>
  <text x="235" y="182" text-anchor="middle" font-size="12" fill="#0369a1">Sandwiched for all n ≥ n₀ ➔ Θ(g(n))</text>
</svg>
</div>
</div>
</div>

<!--
Asymptotic notation abstracts away machine-dependent constant factors and lower-order terms to focus on growth rates as n approaches infinity. Theorem: any degree-m polynomial with positive leading coefficient satisfies f(n) = Θ(n^m). For example, 3n + 2 = Θ(n) because 3n ≤ 3n + 2 ≤ 4n for all n ≥ 2.
-->

---
<!-- header: '1.5 Scaling' -->

## 1.5 Complexity Hierarchy & Real-World Scaling

<div class="card-deck">

**Growth Order (Fastest to Slowest)**: <code>O(1) < O(log n) < O(n) < O(n log n) < O(n<sup>2</sup>) < O(n<sup>3</sup>) < O(2<sup>n</sup>) < O(n!)</code>

| Complexity | Name | Classic Examples | `n = 10` | `n = 100` | `n = 1,000` |
| :--- | :--- | :--- | :---: | :---: | :---: |
| **`O(1)`** | Constant | Array indexing, Stack Push/Pop | `1` | `1` | `1` |
| **`O(log n)`** | Logarithmic | Binary Search, Balanced BST | `3.3` | `6.6` | `10` |
| **`O(n)`** | Linear | Linear Search, Array Sum | `10` | `100` | `1,000` |
| **`O(n log n)`** | Linearithmic | Merge Sort, Heap Sort | `33` | `664` | `9,966` |
| **<code>O(n<sup>2</sup>)</code>** | Quadratic | Selection Sort, Insertion Sort | `100` | `10,000` | `1,000,000` |
| **<code>O(2<sup>n</sup>)</code>** | Exponential | Subset Enumeration, Naive Fib | `1,024` | <code>1.27 × 10<sup>30</sup></code> | Intractable |

<div class="callout">
<strong>Engineering Rule of Thumb</strong>: A modern CPU performs roughly <code>10<sup>8</sup></code> basic ops/sec. At <code>n = 100,000</code>, an <code>O(n<sup>2</sup>)</code> algorithm takes ~100 seconds, whereas <code>O(n log n)</code> finishes in under 0.02 seconds!
</div>
</div>

<!--
Choosing an asymptotically superior algorithm outperforms hardware upgrades by orders of magnitude. Making a CPU 10x faster extends an O(2^n) algorithm's feasible input size by barely 3 elements, whereas upgrading from O(n²) to O(n log n) delivers a 5,000x speedup at n = 100,000. Run LabDemo/u01_basic_concepts/benchmark/big_o_benchmark.py to observe this empirically.
-->

---
<!-- _class: lab-slide -->
<!-- header: '🧪 Big-O Lab' -->

## 🧪 Interactive Lab: Big-O Growth Rate Comparator

<div class="sim-lab" id="ch01-bigo-sim">
  <div class="sim-controls">
    <label for="bigo-n-slider" style="font-weight:700;color:#312e81;">Input Size n = <span id="bigo-n-val" style="color:#4f46e5;font-size:19px;">16</span></label>
    <input id="bigo-n-slider" type="range" min="2" max="32" value="16" style="width:240px;accent-color:#4f46e5;">
    <button class="sim-btn" data-n="8">n = 8</button>
    <button class="sim-btn" data-n="16">n = 16</button>
    <button class="sim-btn" data-n="24">n = 24</button>
    <button class="sim-btn" data-n="30">n = 30</button>
    <a class="sim-btn" href="../../LabDemo/u01_basic_concepts/demo/index.html" target="_blank" style="margin-left:auto;text-decoration:none;">🔗 Full LabDemo</a>
  </div>
  <div id="bigo-bars" style="display:flex;flex-direction:column;gap:8px;padding:10px 14px;background:#f8fafc;border-radius:10px;border:1px solid #e2e8f0;"></div>
  <div class="sim-status" id="bigo-note">👉 Drag the slider from n = 8 to n = 30 to witness how O(2ⁿ) explodes past every polynomial class!</div>
</div>

<!--
This interactive slider lets students observe exponential blowup firsthand: at n = 8, 2^8 = 256 seems comparable to 8^2 = 64, yet at n = 30, 2^30 exceeds one billion operations while n^2 is merely 900.
-->

---
<!-- header: '1.5 CCQ 4' -->

## 🙋 Concept Check Question (CCQ 4)

<div class="ccq-columns">
<div class="ccq-text ccq-box" data-answer="A" data-explain="The dominant term of 3n² + 100n + 50 is n². Choosing c1 = 3, c2 = 153, and n0 = 1 gives 3n² ≤ f(n) ≤ 153n², establishing the tight bound Θ(n²).">

Given step count <code>f(n) = 3n<sup>2</sup> + 100n + 50</code>, which asymptotic bound is the **most precise tight bound**?

- A. <code>f(n) = Θ(n<sup>2</sup>)</code>, capturing both its tight upper and lower growth rate
- B. <code>f(n) = Θ(n<sup>3</sup>)</code>, reserving extra headroom for future input scaling
- C. `f(n) = Θ(100n)`, because coefficient `100` dominates coefficient `3`
- D. `f(n) = O(n)`, because constants and lower-order terms vanish asymptotically

</div>
</div>

<!--
This question checks two classic mistakes: being misled by a large coefficient on a lower-order term (100n vs 3n²), and confusing a loose upper bound O(n³) with the tight bound Θ(n²).
-->

---
<!-- header: 'Common Pitfalls' -->

## Four Common Pitfalls in Complexity Analysis

<div class="card-deck">
<div class="two-columns">
<div class="pitfall-card">

### ⚠️ 1. Equating Big-O with "Worst Case"
<strong>Big-O denotes an asymptotic upper bound (≤), not an input case!</strong> Best, average, and worst cases can each be expressed with O, Ω, and Θ (e.g., Insertion Sort is Θ(n) best-case and Θ(n²) worst-case).

</div>
<div class="pitfall-card">

### ⚠️ 2. Forgetting Binary Search's Precondition
Running Binary Search on an unsorted array gives wrong answers; sorting first takes `O(n log n)`, which is slower than a single `O(n)` linear scan. Binary Search pays off when you <strong>sort once, query many times</strong>.

</div>
</div>
<div class="two-columns">
<div class="pitfall-card">

### ⚠️ 3. Ignoring Recursion Stack Space
Always include <strong>max recursion depth × stack frame size</strong> in space complexity (recursive Binary Search uses <code>O(log n)</code> auxiliary space, not <code>O(1)</code>).

</div>
<div class="pitfall-card">

### ⚠️ 4. Hidden `O(n)` Calls Inside Loops
Writing `for (int i = 0; i < strlen(s); i++)` in C recomputes `O(n)` `strlen(s)` on every iteration, silently degrading a linear loop into **<code>O(n<sup>2</sup>)</code>**!

</div>
</div>
</div>

<!--
Pitfall #4 is notorious in C because C strings are null-terminated rather than length-prefixed. Caching size_t len = strlen(s); before the loop restores O(n) performance.
-->

---
<!-- header: 'Summary' -->

## Ch01 Summary & Lab 01 Check-off Preview

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 📋 Key Concepts & Formulas

- **Five Criteria**: Input (≥ 0), Output (≥ 1), Definiteness, Finiteness, Effectiveness.
- **Classic Algorithms**: Selection Sort `Θ(n²)`, Binary Search `O(log n)`, Permutations `O(n·n!)`.
- **ADT**: Separate object/operation specification from representation/implementation.
- **Performance**: `S(P) = c + S_P(I)`, `T(P) = c + t_P(I)`.
- **Asymptotics**: `O` (upper ≤), `Ω` (lower ≥), `Θ` (tight =).

</div>
<div class="card">

### 💻 This Week's Lab & Benchmark (Lab 01)

- **Interactive Web App**: `LabDemo/u01_basic_concepts/demo/index.html`
- **Python Empirical Benchmark**:
  `python3 LabDemo/u01_basic_concepts/benchmark/big_o_benchmark.py`
- **C Check-off Lab (Pass all tests to leave)**:
  1. `selection_sort(int a[], int n)`
  2. `binary_search_rec(int a[], int target, int left, int right)`
  3. `count_permutations(char *str, int i, int n)`
  - Verify: `make -C LabDemo/u01_basic_concepts test`

</div>
</div>
</div>

<!--
Review these core concepts before taking the 10-question auto-graded quiz on the next slide. This week's computer lab pairs the C check-off implementation with a live Python empirical timing experiment.
-->

---
<!-- _class: quiz-slide -->
<!-- header: '📝 10-Q Quiz' -->

## 📝 Ch01 Self-Assessment: 10-Question Quiz (Auto-Graded)

<div class="chapter-quiz" data-quiz-id="ds-ch01-en">
<script type="application/json" class="cq-data">
[
  {"q":"1. Which statement correctly describes the Input and Output criteria of an algorithm?","opts":["A. Must take at least 1 external input and may produce 0 outputs","B. May take 0 external inputs, but must produce at least 1 output","C. Must both take at least 1 input and produce at least 1 output","D. Both external inputs and outputs are permitted to be 0"],"ans":1,"exp":"By definition, an algorithm accepts zero or more external inputs and must produce at least one output."},
  {"q":"2. What is the comparison count of Selection Sort on an array of length n that is already sorted?","opts":["A. Only n - 1 comparisons, yielding Θ(n) time complexity","B. Exactly n log n comparisons, yielding Θ(n log n) time","C. Still n(n - 1)/2 comparisons, yielding Θ(n²) time","D. Zero comparisons are needed, yielding Θ(1) time"],"ans":2,"exp":"Selection Sort scans the entire unsorted suffix on every pass regardless of initial order, always doing n(n-1)/2 comparisons."},
  {"q":"3. Why is mid = left + (right - left) / 2 preferred over (left + right) / 2 in Binary Search?","opts":["A. It reduces Binary Search time complexity from O(log n) to O(1)","B. It prevents signed integer overflow when left and right are very large","C. It enables Binary Search to work correctly on unsorted arrays","D. It prevents infinite recursion when the array has an even length"],"ans":1,"exp":"Adding two large indices left + right can overflow INT_MAX; left + (right - left) / 2 stays safely within bounds."},
  {"q":"4. In recursive perm(list, i, n), why is a second SWAP(list[i], list[j]) executed after the recursive call returns?","opts":["A. To print the permutation in reverse order and halve recursive calls","B. To restore the array to its prior state for subsequent loop branches","C. To free dynamically allocated Heap memory from the deeper call","D. To move the current character to the end to trigger the base case"],"ans":1,"exp":"The second SWAP performs backtracking, restoring the array so the next iteration of the loop starts cleanly."},
  {"q":"5. Which statement best captures the essence of an Abstract Data Type (ADT)?","opts":["A. Mandating that all data structures use linked lists internally","B. Separating object and operation specifications from implementation details","C. Guaranteeing that every operation runs in constant O(1) time","D. A concept exclusive to OOP languages that cannot be realized in C"],"ans":1,"exp":"ADTs separate 'What' (specification) from 'How' (representation/implementation), cleanly supported in C via .h/.c modularization."},
  {"q":"6. What are the auxiliary space complexities of iterative sum(a, n) versus recursive rsum(a, n)?","opts":["A. Iterative is O(1), recursive is O(n)","B. Iterative is O(n), recursive is O(1)","C. Both iterative and recursive are O(1)","D. Both iterative and recursive are O(n)"],"ans":0,"exp":"Iterative sum uses fixed local variables O(1); recursive rsum pushes n+1 stack frames, requiring O(n) auxiliary space."},
  {"q":"7. Which sequence orders asymptotic growth rates from slowest-growing (fastest) to fastest-growing (slowest)?","opts":["A. O(1) < O(n) < O(log n) < O(n log n) < O(n²) < O(2ⁿ)","B. O(1) < O(log n) < O(n) < O(n log n) < O(n²) < O(2ⁿ)","C. O(log n) < O(1) < O(n) < O(n²) < O(n log n) < O(2ⁿ)","D. O(1) < O(log n) < O(n log n) < O(n) < O(2ⁿ) < O(n²)"],"ans":1,"exp":"The standard hierarchy is O(1) < O(log n) < O(n) < O(n log n) < O(n²) < O(n³) < O(2ⁿ) < O(n!)."},
  {"q":"8. Given f(n) = 5n³ + 20n² + 7, which of the following asymptotic statements is FALSE?","opts":["A. f(n) = O(n³)","B. f(n) = O(n⁴)","C. f(n) = Ω(n²)","D. f(n) = Θ(n²)"],"ans":3,"exp":"For a cubic polynomial, n³ and n⁴ are valid upper bounds and n² is a valid lower bound, but the tight bound is Θ(n³), not Θ(n²)."},
  {"q":"9. Which statement accurately describes the relationship between Big-O and Worst-Case analysis?","opts":["A. Big-O exclusively describes worst case, while Big-Omega describes best case","B. Big-O denotes an asymptotic upper bound applicable to best, average, or worst case","C. An O(n²) worst-case algorithm must execute exactly n² steps on every input","D. Once a tight Θ bound is known, Big-O notation becomes mathematically invalid"],"ans":1,"exp":"O, Ω, and Θ are mathematical bound notations; best, average, and worst cases refer to input distributions—two orthogonal concepts."},
  {"q":"10. Without special compiler optimization, what is the time complexity of for (int i = 0; i < strlen(s); i++) on a C string of length n?","opts":["A. Constant time O(1), since the condition is a single integer comparison","B. Logarithmic time O(log n), as remaining string length halves each step","C. Linear time O(n), since the loop body executes exactly n times","D. Quadratic time O(n²), since O(n) strlen is recomputed on each iteration"],"ans":3,"exp":"C's strlen scans to '\\0' in O(n) time; calling it inside an n-iteration loop condition produces O(n²) total time."}
]
</script>
</div>

<!--
This 10-question self-assessment tests algorithm criteria, Selection Sort best-case comparisons, Binary Search overflow protection, recursive backtracking, ADT principles, recursion stack space, complexity hierarchy, asymptotic definitions, Big-O vs. worst-case misconceptions, and the C strlen loop trap.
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
      if (!e.target.closest('.is-inplace-zoomed')) document.querySelectorAll('.is-inplace-zoomed').forEach(function(z) { z.classList.remove('is-inplace-zoomed'); });
    });
    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape') document.querySelectorAll('.is-inplace-zoomed').forEach(function(z) { z.classList.remove('is-inplace-zoomed'); });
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
      function closeZoom() {
        document.querySelectorAll('.ds-zoom-overlay').forEach(function(o) { o.remove(); });
      }
      document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') closeZoom();
      });
      document.addEventListener('click', function(e) {
        if (e.target.closest('.ds-zoom-overlay')) {
          e.stopPropagation();
          closeZoom();
          return;
        }
        var target = e.target.closest('.card img:not(.emoji), .card svg.diagram-svg, .card pre, .card marp-pre');
        if (!target) return;
        e.stopPropagation();
        closeZoom();
        var sec = target.closest('section');
        if (!sec) return;
        var overlay = document.createElement('div');
        overlay.className = 'ds-zoom-overlay';
        var stage = document.createElement('div');
        var tag = (target.tagName || '').toLowerCase();
        stage.className = 'ds-zoom-stage' + ((tag === 'pre' || tag === 'marp-pre') ? ' is-code-stage' : '');
        var clone = target.cloneNode(true);
        stage.appendChild(clone);
        overlay.appendChild(stage);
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

    var algoSim = document.getElementById('ch01-algo-sim');
    if (algoSim && !algoSim.dataset.ready) {
      algoSim.dataset.ready = 'true';
      var mode = 'sel', steps = [], stepIdx = 0, timer = null;
      function buildSelSteps() {
        var a = [29, 10, 14, 37, 13, 22], res = [];
        res.push({ arr: a.slice(), sorted: 0, active: -1, min: -1, msg: 'Initial unsorted array: [29, 10, 14, 37, 13, 22]. Ready for pass 0.' });
        for (var i = 0; i < a.length - 1; i++) {
          var m = i;
          for (var j = i + 1; j < a.length; j++) {
            var upd = a[j] < a[m]; if (upd) m = j;
            res.push({ arr: a.slice(), sorted: i, active: j, min: m, msg: 'Pass i=' + i + ': compare a[' + j + ']=' + a[j] + ' vs min a[' + m + ']=' + a[m] + (upd ? ' ➔ update min=' + m : '') });
          }
          var t = a[i]; a[i] = a[m]; a[m] = t;
          res.push({ arr: a.slice(), sorted: i + 1, active: -1, min: -1, msg: '✅ Swap a[' + i + '] and a[' + m + ']; prefix 0..' + i + ' is now sorted!' });
        }
        res.push({ arr: a.slice(), sorted: a.length, active: -1, min: -1, msg: '🎉 Selection Sort complete! Total comparisons: 15 (6×5/2).' });
        return res;
      }
      function buildBinSteps() {
        var a = [10, 13, 14, 22, 29, 37, 45, 58], target = 29, l = 0, r = a.length - 1, res = [], cmp = 0;
        res.push({ arr: a.slice(), l: l, r: r, mid: -1, found: -1, msg: 'Sorted array, target = 29, initial interval [0..7].' });
        while (l <= r) {
          var mid = Math.floor((l + r) / 2); cmp++;
          if (a[mid] === target) { res.push({ arr: a.slice(), l: l, r: r, mid: mid, found: mid, msg: '🎉 Comparison #' + cmp + ': mid=' + mid + ', a[' + mid + ']=29 == 29. Found!' }); break; }
          else if (a[mid] < target) { res.push({ arr: a.slice(), l: l, r: r, mid: mid, found: -1, msg: 'Comparison #' + cmp + ': mid=' + mid + ', a[' + mid + ']=' + a[mid] + ' < 29 ➔ discard left half, left=' + (mid + 1) }); l = mid + 1; }
          else { res.push({ arr: a.slice(), l: l, r: r, mid: mid, found: -1, msg: 'Comparison #' + cmp + ': mid=' + mid + ', a[' + mid + ']=' + a[mid] + ' > 29 ➔ discard right half, right=' + (mid - 1) }); r = mid - 1; }
        }
        return res;
      }
      function renderAlgo() {
        var st = steps[stepIdx], bars = document.getElementById('algo-bars'), status = document.getElementById('algo-status');
        if (!bars || !status || !st) return;
        bars.innerHTML = ''; var maxV = Math.max.apply(null, st.arr);
        st.arr.forEach(function(v, idx) {
          var wrap = document.createElement('div'); wrap.className = 'sim-bar-wrap';
          var bar = document.createElement('div'); bar.className = 'sim-bar';
          bar.style.height = Math.max(34, Math.round((v / maxV) * 125)) + 'px'; bar.textContent = String(v);
          if (mode === 'sel') {
            if (idx < st.sorted) bar.classList.add('is-sorted'); else if (idx === st.min) bar.classList.add('is-min'); else if (idx === st.active) bar.classList.add('is-active');
          } else {
            if (idx === st.found) bar.classList.add('is-sorted'); else if (idx === st.mid) bar.classList.add('is-active'); else if (idx < st.l || idx > st.r) bar.classList.add('is-dim');
          }
          var lb = document.createElement('div'); lb.className = 'sim-idx'; lb.textContent = '[' + idx + ']';
          wrap.appendChild(bar); wrap.appendChild(lb); bars.appendChild(wrap);
        });
        status.textContent = '[Step ' + stepIdx + '/' + (steps.length - 1) + '] ' + st.msg;
      }
      function resetAlgo() { if (timer) { clearInterval(timer); timer = null; } steps = (mode === 'sel') ? buildSelSteps() : buildBinSteps(); stepIdx = 0; renderAlgo(); }
      algoSim.querySelectorAll('[data-mode]').forEach(function(b) {
        b.addEventListener('click', function() { mode = b.dataset.mode; algoSim.querySelectorAll('[data-mode]').forEach(function(x) { x.classList.toggle('primary', x === b); }); resetAlgo(); });
      });
      document.getElementById('algo-step-btn').addEventListener('click', function() { if (stepIdx < steps.length - 1) { stepIdx++; renderAlgo(); } });
      document.getElementById('algo-reset-btn').addEventListener('click', resetAlgo);
      document.getElementById('algo-auto-btn').addEventListener('click', function() {
        if (timer) { clearInterval(timer); timer = null; return; }
        timer = setInterval(function() { if (stepIdx < steps.length - 1) { stepIdx++; renderAlgo(); } else { clearInterval(timer); timer = null; } }, 750);
      });
      resetAlgo();
    }

    var bigoSim = document.getElementById('ch01-bigo-sim');
    if (bigoSim && !bigoSim.dataset.ready) {
      bigoSim.dataset.ready = 'true';
      var slider = document.getElementById('bigo-n-slider'), nVal = document.getElementById('bigo-n-val'), barsEl = document.getElementById('bigo-bars');
      function renderBigO(n) {
        nVal.textContent = String(n); slider.value = String(n);
        var items = [
          { name: 'O(1)', val: 1, color: '#10b981' },
          { name: 'O(log₂ n)', val: Math.round(Math.log2(n) * 10) / 10, color: '#0284c7' },
          { name: 'O(n)', val: n, color: '#4f46e5' },
          { name: 'O(n log₂ n)', val: Math.round(n * Math.log2(n)), color: '#7c3aed' },
          { name: 'O(n²)', val: n * n, color: '#f59e0b' },
          { name: 'O(2ⁿ)', val: Math.pow(2, n), color: '#dc2626' }
        ];
        var maxLog = Math.log10(Math.max(10, Math.pow(2, n)));
        barsEl.innerHTML = '';
        items.forEach(function(it) {
          var pct = Math.max(4, Math.min(100, Math.round((Math.log10(Math.max(1, it.val)) / maxLog) * 100)));
          var row = document.createElement('div');
          row.style.cssText = 'display:grid;grid-template-columns:115px 1fr 135px;align-items:center;gap:10px;font-size:14.5px;';
          row.innerHTML = '<strong style="color:#1e1b4b;">' + it.name + '</strong>' +
            '<div style="background:#e2e8f0;border-radius:999px;height:18px;overflow:hidden;"><div style="height:100%;width:' + pct + '%;background:' + it.color + ';border-radius:999px;transition:width 0.2s;"></div></div>' +
            '<span style="font-family:monospace;text-align:right;font-weight:700;color:' + it.color + ';">' + it.val.toLocaleString() + '</span>';
          barsEl.appendChild(row);
        });
      }
      slider.addEventListener('input', function() { renderBigO(Number(slider.value)); });
      bigoSim.querySelectorAll('[data-n]').forEach(function(b) { b.addEventListener('click', function() { renderBigO(Number(b.dataset.n)); }); });
      renderBigO(16);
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
