---
marp: true
theme: ds-theme
_class: lead
paginate: true
html: true
header: 'Ch02 Arrays & Structs'
footer: '[nlh·teach](https://nlhsueh.github.io/teach/) · [Data Structures (DS)](../../index.html) <span class="footer-nav-group"><a class="footer-ch-nav" href="slide01e_intro.html" title="Previous: Ch01 Basic Concepts" aria-label="Previous: Ch01 Basic Concepts">‹</a><a class="footer-ch-nav" href="slide03e_stacks_queues.html" title="Next: Ch03 Stacks & Queues" aria-label="Next: Ch03 Stacks & Queues">›</a></span>'
---

# Ch02 Arrays and Structures

### Memory Mapping, Polynomials, Sparse Matrices & KMP Matching

Department of Information Engineering and Computer Science, Feng Chia University ｜ Prof. Nien-Lin Hsueh

> "Arrays sit directly atop linear hardware memory. Mastering index mapping, sparse compression, and prefix transition tables transforms quadratic bottlenecks into linear-time algorithms."

<!--
This chapter corresponds to Chapter 2 of Horowitz & Sahni's Fundamentals of Data Structures in C (2nd Ed.). Starting from the Array ADT, Row-Major/Column-Major memory mapping, dynamic 2D allocation, and struct/union layouts, it develops three classic array-backed algorithms: sparse polynomial addition (padd), linear-time sparse matrix Fast Transpose, and linear-time Knuth-Morris-Pratt (KMP) string matching.
-->

---
<!-- _class: outline-slide -->
<!-- header: 'Outline' -->

## Chapter Outline

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 🗺️ Core Sections & Learning Path

- [**2.1 Array ADT, Memory Mapping & Dynamic 2D Arrays**](#3)
  Row-Major address formulas and `make2dArray` pointer layout
- [**2.2 Structures (`struct`), Unions (`union`) & Padding**](#6)
  Composite records, Tagged Unions, and memory alignment
- [**2.3 Polynomial ADT & Two-Pointer Merge (`padd`)**](#7)
  Dense vs. sparse non-zero term arrays, linear addition
- [**2.4 Sparse Matrices & Fast Transpose**](#10)
  Triplet compression, `rowTerms` / `startingPos` & simulator
- [**2.5 Strings & KMP Pattern Matching**](#15)
  Failure function `failure[]`, zero-backtrack scan & simulator

</div>
<div class="card">

### 🎯 Learning Objectives & Interactive Checks

- <strong>Compute Exact Addresses</strong>: Apply Row-Major and Column-Major formulas to map multidimensional indices to physical RAM.
- <strong>Master Sparse Compression</strong>: Analyze space-time trade-offs for polynomials and implement linear-time <code>fastTranspose</code>.
- <strong>Master KMP Failure Function</strong>: Hand-compute <code>failure[]</code> for any pattern and prove why text index <code>i</code> never moves backward.
- <strong>Interactive Practice</strong>:
  - Concept Checks: [CCQ 1](#5) ｜ [CCQ 2](#9) ｜ [CCQ 3](#14) ｜ [CCQ 4](#18)
  - Simulators: [Fast Transpose Lab](#13) ｜ [KMP Simulator](#17)
  - Assessment: [Summary](#19) ｜ [10-Question Scored Quiz](#20)

</div>
</div>
</div>

<!--
Sections 2.1 and 2.2 ground multidimensional arrays and composite types in physical memory; Sections 2.3 and 2.4 tackle sparse polynomials and sparse matrices via compact representations and prefix-sum placement; Section 2.5 introduces KMP linear-time string matching. Both simulators and a 10-question auto-graded quiz are embedded directly in the deck.
-->

---
<!-- header: '2.1 Arrays & Memory' -->

## 2.1 Array ADT & Multidimensional Memory Mapping

<div class="card-deck">
<div class="def-box">
<strong>Array ADT</strong>: A finite set of <code>&lt;index, value&gt;</code> pairs where each valid index maps uniquely to a value, supporting <strong><code>O(1)</code> Random Access</strong> backed by contiguous memory.
</div>

<div class="two-columns-64">
<div class="card">

### 📐 Address Mapping Formulas (Base `α`, Element Size `s`)

- <strong>1D Array <code>A[n]</code></strong>: <code>Loc(A[i]) = α + i × s</code>
- <strong>2D Array <code>A[r][c]</code> (Row-Major, used in C)</strong>:<br>
  <code>Loc(A[i][j]) = α + (i × c + j) × s</code>
- <strong>2D Array <code>A[r][c]</code> (Column-Major, Fortran/MATLAB)</strong>:<br>
  <code>Loc(A[i][j]) = α + (j × r + i) × s</code>

</div>
<div class="card" style="display:flex;flex-direction:column;justify-content:center;align-items:center;">
<svg class="diagram-svg" viewBox="0 0 380 205" width="100%" height="195" role="img" aria-label="2D Row-Major Memory Layout">
  <text x="190" y="20" text-anchor="middle" font-size="13" font-weight="700" fill="#312e81">2×3 Logical Matrix ➔ 1D Contiguous RAM (Row-Major)</text>
  <g transform="translate(85,32)" font-size="13" font-weight="700" text-anchor="middle">
    <rect x="0" y="0" width="68" height="34" fill="#eef2ff" stroke="#4f46e5"/><text x="34" y="22" fill="#1e1b4b">A[0][0]</text>
    <rect x="68" y="0" width="68" height="34" fill="#eef2ff" stroke="#4f46e5"/><text x="102" y="22" fill="#1e1b4b">A[0][1]</text>
    <rect x="136" y="0" width="68" height="34" fill="#eef2ff" stroke="#4f46e5"/><text x="170" y="22" fill="#1e1b4b">A[0][2]</text>
    <rect x="0" y="34" width="68" height="34" fill="#dcfce7" stroke="#16a34a"/><text x="34" y="56" fill="#14532d">A[1][0]</text>
    <rect x="68" y="34" width="68" height="34" fill="#dcfce7" stroke="#16a34a"/><text x="102" y="56" fill="#14532d">A[1][1]</text>
    <rect x="136" y="34" width="68" height="34" fill="#dcfce7" stroke="#16a34a"/><text x="170" y="56" fill="#14532d">A[1][2]</text>
  </g>
  <text x="190" y="122" text-anchor="middle" font-size="16" font-weight="800" fill="#4f46e5">⬇</text>
  <g transform="translate(14,132)" font-size="11.5" font-weight="700" text-anchor="middle">
    <rect x="0" y="0" width="58" height="38" fill="#eef2ff" stroke="#4f46e5"/><text x="29" y="24" fill="#1e1b4b">A[0][0]</text>
    <rect x="58" y="0" width="58" height="38" fill="#eef2ff" stroke="#4f46e5"/><text x="87" y="24" fill="#1e1b4b">A[0][1]</text>
    <rect x="116" y="0" width="58" height="38" fill="#eef2ff" stroke="#4f46e5"/><text x="145" y="24" fill="#1e1b4b">A[0][2]</text>
    <rect x="174" y="0" width="58" height="38" fill="#dcfce7" stroke="#16a34a"/><text x="203" y="24" fill="#14532d">A[1][0]</text>
    <rect x="232" y="0" width="58" height="38" fill="#dcfce7" stroke="#16a34a"/><text x="261" y="24" fill="#14532d">A[1][1]</text>
    <rect x="290" y="0" width="58" height="38" fill="#dcfce7" stroke="#16a34a"/><text x="319" y="24" fill="#14532d">A[1][2]</text>
  </g>
  <text x="43" y="188" text-anchor="middle" font-size="11" fill="#64748b">α+0</text>
  <text x="217" y="188" text-anchor="middle" font-size="11" fill="#64748b">α+3s</text>
  <text x="333" y="188" text-anchor="middle" font-size="11" fill="#64748b">α+5s</text>
</svg>
</div>
</div>
</div>

<!--
Physical RAM is strictly one-dimensional; compilers simulate multidimensional arrays via linear index arithmetic. Because C lays out rows contiguously (Row-Major), traversing a 2D array with the row index in the outer loop and column index in the inner loop maximizes CPU cache spatial locality.
-->

---
<!-- header: '2.1 Arrays & Memory' -->

## Dynamically Allocated 2D Arrays (`make2dArray`)

<div class="card-deck">
<div class="two-columns-64">
<div class="card">

### 💻 Horowitz & Sahni Dynamic 2D Array (Program 2.3)

```c
int **make2dArray(int rows, int cols) {
    int **x = (int **)malloc(rows * sizeof(*x));
    for (int i = 0; i < rows; i++) {
        x[i] = (int *)malloc(cols * sizeof(**x));
    }
    return x;
}
// Free in reverse order: free every row FIRST, then free x!
void free2dArray(int **x, int rows) {
    for (int i = 0; i < rows; i++) free(x[i]);
    free(x);
}
```

</div>
<div class="card" style="display:flex;flex-direction:column;justify-content:center;align-items:center;">
<svg class="diagram-svg" viewBox="0 0 360 195" width="100%" height="185" role="img" aria-label="Dynamic 2D Array Pointer Layout">
  <rect x="10" y="65" width="52" height="34" rx="6" fill="#312e81"/><text x="36" y="87" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">x</text>
  <path d="M 62 82 L 96 82" stroke="#4f46e5" stroke-width="2" marker-end="url(#a2de)"/>
  <g transform="translate(100,26)" font-size="12" font-weight="700" text-anchor="middle">
    <rect x="0" y="0" width="60" height="36" fill="#eef2ff" stroke="#4f46e5"/><text x="30" y="23" fill="#312e81">x[0]</text>
    <rect x="0" y="36" width="60" height="36" fill="#eef2ff" stroke="#4f46e5"/><text x="30" y="59" fill="#312e81">x[1]</text>
    <rect x="0" y="72" width="60" height="36" fill="#eef2ff" stroke="#4f46e5"/><text x="30" y="95" fill="#312e81">x[2]</text>
  </g>
  <path d="M 160 44 L 204 44" stroke="#16a34a" stroke-width="2" marker-end="url(#a2ge)"/>
  <path d="M 160 80 L 204 80" stroke="#16a34a" stroke-width="2" marker-end="url(#a2ge)"/>
  <path d="M 160 116 L 204 116" stroke="#16a34a" stroke-width="2" marker-end="url(#a2ge)"/>
  <g transform="translate(208,28)" font-size="11.5" font-weight="700" text-anchor="middle" fill="#14532d">
    <rect x="0" y="0" width="136" height="30" rx="4" fill="#dcfce7" stroke="#16a34a"/><text x="68" y="20">cols ints (Row 0)</text>
    <rect x="0" y="36" width="136" height="30" rx="4" fill="#dcfce7" stroke="#16a34a"/><text x="68" y="56">cols ints (Row 1)</text>
    <rect x="0" y="72" width="136" height="30" rx="4" fill="#dcfce7" stroke="#16a34a"/><text x="68" y="92">cols ints (Row 2)</text>
  </g>
  <text x="180" y="168" text-anchor="middle" font-size="12" fill="#475569">Supports Ragged Arrays where each row has independent length</text>
  <defs>
    <marker id="a2de" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto"><path d="M0,0 L0,6 L6,3 z" fill="#4f46e5"/></marker>
    <marker id="a2ge" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto"><path d="M0,0 L0,6 L6,3 z" fill="#16a34a"/></marker>
  </defs>
</svg>
</div>
</div>
</div>

<!--
An array-of-pointers 2D allocation allows standard x[i][j] indexing and even ragged rows of varying lengths, but individual rows are not guaranteed to be contiguous in Heap memory. Always free inside-out (each x[i] first, then x) to avoid leaking every row block.
-->

---
<!-- header: '2.1 CCQ 1' -->

## 🙋 Concept Check Question (CCQ 1)

<div class="ccq-columns">
<div class="ccq-text ccq-box" data-answer="C" data-explain="In C Row-Major layout, Loc(A[3][2]) = 1000 + (3 × 5 + 2) × 4 = 1000 + 17 × 4 = 1068.">

Given a Row-Major C array `int A[4][5]` with base address `Loc(A[0][0]) = 1000` and `sizeof(int) = 4` bytes, what is the memory address of `A[3][2]`?

- A. Address `1044` (offset of 11 integer elements)
- B. Address `1056` (offset of 14 integer elements)
- C. Address `1068` (offset of 17 integer elements)
- D. Address `1080` (offset of 20 integer elements)

</div>
</div>

<!--
A[3][2] skips 3 full rows of 5 elements (15) plus 2 elements into row 3, totaling 17 × 4 = 68 bytes past 1000, yielding 1068. Option A (1044) corresponds to mistakenly applying the Column-Major formula.
-->

---
<!-- header: '2.2 Structs & Unions' -->

## 2.2 Structures (`struct`), Unions (`union`) & Alignment

<div class="card-deck">
<div class="def-box">
<strong>Structure & Union</strong>: A <code>struct</code> allocates <strong>separate memory</strong> for every field; a <code>union</code> makes all members <strong>share the exact same starting address</strong>, sized to the largest member, with only one active field at a time.
</div>

<div class="two-columns">
<div class="card">

### 🏷️ Tagged Union Pattern

```c
typedef struct {
    enum { FEMALE, MALE } sex;
    union {
        int children; // Active when FEMALE
        int beard;    // Active when MALE
    } u;
} SexType;
```
- Always pair a `union` with a tag field (`sex`) indicating which member is currently valid.

</div>
<div class="card">

### ⚖️ `struct` vs. `union` & Padding

| Property | `struct` | `union` |
| :--- | :--- | :--- |
| Memory Size | Sum of fields + **Padding** | **Largest member** (+ alignment) |
| Coexistence | All fields live simultaneously | Only one field active at a time |
| Typical Use | Nodes, terms, triplets | Space-saving variant records |

- **Padding Rule**: `struct { char c; int x; }` takes **`8` bytes** (not 5) under 4-byte alignment; always use `sizeof`.

</div>
</div>
</div>

<!--
Horowitz & Sahni uses Tagged Unions to store mutually exclusive attributes compactly. Compilers insert padding bytes inside structs to align fields on natural word boundaries for CPU efficiency, so never assume struct size equals the raw sum of field sizes.
-->

---
<!-- header: '2.3 Polynomial ADT' -->

## 2.3 Polynomial ADT & Two Array Representations

<div class="card-deck">
<div class="def-box">
<strong>Polynomial ADT</strong>: A set of ordered pairs <code>&lt;e<sub>i</sub>, a<sub>i</sub>&gt;</code> representing <code>∑ a<sub>i</sub> x<sup>e<sub>i</sub></sup></code> (<code>a<sub>i</sub> ≠ 0</code>, <code>e<sub>i</sub> ≥ 0</code>), supporting <code>Add</code>, <code>Mult</code>, <code>LeadExp</code>, and <code>Coef</code>.
</div>

<div class="two-columns">
<div class="card">

### 📦 Rep 1: Dense Array (Index = Exponent)

```c
typedef struct {
    int degree;
    float coef[MAX_DEGREE]; // coef[e] stores x^e
} Polynomial;
```
- ✅ Trivial addition and `O(1)` lookup by exponent.
- ❌ **Major flaw**: Storing <code>2x<sup>1000</sup> + 1</code> wastes **999 zero slots**!

</div>
<div class="card">

### 🎯 Rep 2: Sparse Non-Zero Terms (Horowitz & Sahni)

```c
typedef struct {
    float coef;   // Non-zero coefficient
    int expon;    // Exponent in decreasing order
} Term;
Term terms[MAX_TERMS]; // Shared array via start/finish
```
- ✅ Stores only non-zero terms: <code>2x<sup>1000</sup> + 1</code> takes just **2 slots**.
- ✅ Ideal for high-degree sparse polynomials.

</div>
</div>
</div>

<!--
Comparing dense vs. sparse polynomial arrays illustrates the classic space-time trade-off. While dense representation wins when almost all terms are non-zero, sparse representation saves orders of magnitude in memory for high-degree polynomials with few terms.
-->

---
<!-- header: '2.3 Polynomial ADT' -->

## Polynomial Addition (`padd`): Two-Pointer Merge `O(m + n)`

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 💻 Linear Two-Pointer Merge in C

Because `A` (`startA..finishA`) and `B` (`startB..finishB`) are sorted by **decreasing exponent**:

```c
while (startA <= finishA && startB <= finishB) {
  if (terms[startA].expon > terms[startB].expon)
    attach(terms[startA].coef, terms[startA++].expon);
  else if (terms[startA].expon < terms[startB].expon)
    attach(terms[startB].coef, terms[startB++].expon);
  else { // Equal exponents: add, attach only if non-zero!
    float sum = terms[startA].coef + terms[startB].coef;
    if (sum != 0) attach(sum, terms[startA].expon);
    startA++; startB++;
  }
}
// Attach remaining tail of A or B
```

</div>
<div class="card">

### 📊 Trace: <code>A = 2x<sup>1000</sup> + 1</code>, <code>B = x<sup>4</sup> + 10x<sup>3</sup> + 3x<sup>2</sup> + 1</code>

| Step | Exponent Compare | Action | Output `D` |
| :---: | :---: | :--- | :--- |
| 1 | `1000 > 4` | Take `A`, `startA++` | <code>2x<sup>1000</sup></code> |
| 2 | `0 < 4` | Take `B`, `startB++` | <code>+ x<sup>4</sup></code> |
| 3 | `0 < 3` | Take `B`, `startB++` | <code>+ 10x<sup>3</sup></code> |
| 4 | `0 < 2` | Take `B`, `startB++` | <code>+ 3x<sup>2</sup></code> |
| 5 | `0 == 0` | Sum `1 + 1 = 2` | `+ 2` |

- **Time Complexity**: Each iteration advances at least one pointer ➔ **`O(m + n)`**.

</div>
</div>
</div>

<!--
The padd algorithm introduces the two-pointer sorted merge pattern that reappears in Linked List polynomials (Ch04) and Merge Sort (Ch07). Always verify sum != 0 before calling attach so cancelled terms never pollute the sparse array.
-->

---
<!-- header: '2.3 CCQ 2' -->

## 🙋 Concept Check Question (CCQ 2)

<div class="ccq-columns">
<div class="ccq-text ccq-box" data-answer="B" data-explain="With only 2 non-zero terms each (m=2, n=2), the sparse representation uses 4 slots and padd runs in O(m+n) = O(4), completely independent of degree 10000.">

When storing and adding <code>A(x) = 3x<sup>10000</sup> + 5</code> and <code>B(x) = -3x<sup>10000</sup> + 2x<sup>50</sup></code> using the sparse non-zero term array (Rep 2) with `padd`, what is the primary advantage?

- A. Direct `O(1)` random access to any exponent's coefficient via array indexing
- B. Both storage and addition time depend only on non-zero terms `m + n`, not degree `10000`
- C. Cancelled zero terms like <code>0·x<sup>10000</sup></code> are preserved to keep array length constant
- D. Unsorted exponent arrays can still be merged correctly in linear time

</div>
</div>

<!--
Sparse representation decouples both time and memory from the polynomial degree. Notice also that 3x^10000 and -3x^10000 cancel out, so padd omits the zero term and outputs only 2x^50 + 5.
-->

---
<!-- header: '2.4 Sparse Matrix' -->

## 2.4 Sparse Matrix & Triplet Representation

<div class="card-deck">
<div class="def-box">
<strong>Sparse Matrix</strong>: A matrix where the vast majority of entries are <code>0</code> (e.g., web graphs, finite-element meshes, recommendation matrices). We store only non-zero entries as triplets <code>&lt;row, col, value&gt;</code> in row-major order.
</div>

<div class="two-columns">
<div class="card">

### 🧱 C Triplet Structure

```c
typedef struct {
    int row;
    int col;
    int value;
} Term;
// a[0] stores matrix metadata:
// a[0].row = rows, a[0].col = cols, a[0].value = numTerms
// a[1 .. numTerms] stores non-zero entries
```
- A triplet array takes `3(t + 1)` ints; whenever `t < m·n / 3`, sparse triplets save memory!

</div>
<div class="card">

### 📊 6×6 Sparse Matrix (8 Non-Zero Terms)

| Index | `row` | `col` | `value` | Meaning |
| :---: | :---: | :---: | :---: | :--- |
| **`a[0]`** | **`6`** | **`6`** | **`8`** | **6 rows × 6 cols, 8 terms** |
| `a[1]` | `0` | `0` | `15` | `M[0][0] = 15` |
| `a[2]` | `0` | `3` | `22` | `M[0][3] = 22` |
| `a[3]` | `0` | `5` | `-15` | `M[0][5] = -15` |
| `a[4]` | `1` | `1` | `11` | `M[1][1] = 11` |
| `a[5..8]` | `...` | `...` | `...` | Remaining 4 non-zero entries |

</div>
</div>
</div>

<!--
Storing matrix dimensions and term count in a[0] allows every sparse matrix function in Horowitz & Sahni to accept just Term a[] without separate dimension parameters.
-->

---
<!-- header: '2.4 Sparse Matrix' -->

## Transpose: Naive `O(cols · t)` vs. Fast Transpose `O(cols + t)`

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 🐢 Naive Transpose (`transpose`)

- **Strategy**: For each column `col = 0 .. cols-1`, scan the entire `a[1..t]` array and copy matching entries with `(row, col)` swapped into `b[]`.
- **Time Complexity**: `O(cols × t)`.
- For a dense matrix (`t ≈ rows × cols`), this degrades to <strong><code>O(rows × cols<sup>2</sup>)</code></strong>—worse than a plain 2D array transpose!

</div>
<div class="card">

### 🚀 Fast Transpose (`fastTranspose`) Breakthrough

- **Key Insight**: Precompute the **exact starting index** in `b[]` for each transposed row (original column) so every element lands directly in place!
- **Three Linear Passes**:
  1. **Count per column** `rowTerms[col]`: `O(t)`
  2. **Prefix sums** `startingPos[i] = startingPos[i-1] + rowTerms[i-1]`: `O(cols)`
  3. **Direct placement** via `startingPos[col]++`: `O(t)`
- **Total Time**: **`O(cols + t)`** (classic **Space-for-Time** trade-off!).

</div>
</div>
</div>

<!--
Fast Transpose introduces the Counting Sort prefix-sum placement trick: using just O(cols) auxiliary space for rowTerms and startingPos, it places every non-zero triplet directly into its sorted destination in b[] in a single pass.
-->

---
<!-- header: '2.4 Sparse Matrix' -->

## Fast Transpose C Code & Trace Table

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 💻 `fastTranspose` Implementation

```c
void fastTranspose(Term a[], Term b[]) {
    int rowTerms[MAX_COL] = {0}, startingPos[MAX_COL];
    int numCols = a[0].col, numTerms = a[0].value;
    b[0].row = numCols; b[0].col = a[0].row; b[0].value = numTerms;
    if (numTerms <= 0) return;
    for (int i = 1; i <= numTerms; i++)
        rowTerms[a[i].col]++;                     // Pass 1: O(t)
    startingPos[0] = 1;
    for (int i = 1; i < numCols; i++)
        startingPos[i] = startingPos[i-1] + rowTerms[i-1]; // Pass 2: O(c)
    for (int i = 1; i <= numTerms; i++) {         // Pass 3: O(t)
        int j = startingPos[a[i].col]++;
        b[j].row = a[i].col; b[j].col = a[i].row; b[j].value = a[i].value;
    }
}
```

</div>
<div class="card">

### 📊 Trace Table (Horowitz & Sahni 6×6 Example)

| Original `col` | `0` | `1` | `2` | `3` | `4` | `5` |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **`rowTerms[col]`** | `2` | `1` | `2` | `2` | `0` | `1` |
| **`startingPos[col]`** | `1` | `3` | `4` | `6` | `8` | `8` |

- Read `a[1] = (0, 0, 15)`: `col = 0`, `j = startingPos[0]++` ➔ writes **`b[1] = (0, 0, 15)`**, `startingPos[0]` becomes `2`.
- Read `a[2] = (0, 3, 22)`: `col = 3`, `j = startingPos[3]++` ➔ writes **`b[6] = (3, 0, 22)`**, `startingPos[3]` becomes `7`.

</div>
</div>
</div>

<!--
Note how post-increment j = startingPos[a[i].col]++ both fetches the next available slot for that transposed row and advances the cursor for subsequent entries in the same column, preserving stability (ascending original row order).
-->

---
<!-- _class: lab-slide -->
<!-- header: '🧪 Fast Transpose Lab' -->

## 🧪 Interactive Simulator: Sparse Matrix Fast Transpose

<div class="sim-lab" id="ch02-ft-sim">
  <div class="sim-controls">
    <button class="sim-btn primary" id="ft-step-btn">▶ Next Step</button>
    <button class="sim-btn" id="ft-auto-btn">⏯ Auto Play</button>
    <button class="sim-btn" id="ft-reset-btn">↺ Reset</button>
    <a class="sim-btn" href="../../LabDemo/u02_arrays/demo/index.html" target="_blank" style="margin-left:auto;text-decoration:none;">🔗 Full Lab 02</a>
  </div>
  <div class="two-columns" style="gap:12px;">
    <div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:8px;padding:10px;">
      <div style="font-weight:800;color:#312e81;margin-bottom:6px;font-size:17px;">📥 Input Triplets `a[1..6]` (4×4)</div>
      <div id="ft-a-view" style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;font-family:monospace;font-size:15px;"></div>
    </div>
    <div style="background:#f0fdf4;border:1px solid #86efac;border-radius:8px;padding:10px;">
      <div style="font-weight:800;color:#14532d;margin-bottom:6px;font-size:17px;">📤 Transposed `b[1..6]`</div>
      <div id="ft-b-view" style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;font-family:monospace;font-size:15px;"></div>
    </div>
  </div>
  <div id="ft-aux-view" style="display:flex;gap:14px;flex-wrap:wrap;font-family:monospace;font-size:16px;background:#eef2ff;padding:8px 12px;border-radius:8px;"></div>
  <div class="sim-status" id="ft-status">👉 Click "▶ Next Step" to watch Pass 1 (rowTerms), Pass 2 (startingPos), and Pass 3 direct placement into b[]!</div>
</div>

<!--
This simulator animates all three passes of Fast Transpose live, clarifying how prefix sums enable O(1) direct placement of every triplet without sorting.
-->

---
<!-- header: '2.4 CCQ 3' -->

## 🙋 Concept Check Question (CCQ 3)

<div class="ccq-columns">
<div class="ccq-text ccq-box" data-answer="C" data-explain="Fast Transpose runs Pass 1 in O(t), Pass 2 in O(cols), and Pass 3 in O(t), giving O(cols + t) time using two O(cols) auxiliary arrays.">

For a `rows × cols` sparse matrix with `t` non-zero elements, what are the time and auxiliary space complexities of `fastTranspose`?

- A. Time complexity `O(cols × t)` and auxiliary space `O(1)`
- B. Time complexity `O(rows × cols)` and auxiliary space `O(t)`
- C. Time complexity `O(cols + t)` and auxiliary space `O(cols)`
- D. Time complexity `O(t log t)` and auxiliary space `O(rows + cols)`

</div>
</div>

<!--
Fast Transpose trades O(cols) auxiliary space to reduce time complexity from O(cols·t) down to linear O(cols + t).
-->

---
<!-- header: '2.5 KMP Matching' -->

## 2.5 Pattern Matching: Naive `O(mn)` vs. KMP `O(m + n)`

<div class="card-deck">
<div class="def-box">
<strong>String Pattern Matching</strong>: Given text <code>string</code> of length <code>n</code> and pattern <code>pat</code> of length <code>m</code>, find the first starting index where <code>pat</code> occurs in <code>string</code> (or <code>-1</code> if absent).
</div>

<div class="two-columns">
<div class="card">

### 🐢 Why Naive Matching Degrades to `O(m × n)`

- Example: `string = "aaaa...aaab"`, `pat = "aaab"`.
- On every late mismatch, text pointer `i` **backtracks repeatedly**, re-comparing already known characters!
- **Knuth-Morris-Pratt Question**: Since we already matched `pat[0..j-1]`, can we **never backtrack `i`** and shift `pat` directly to the next viable alignment?

</div>
<div class="card">

### ⚡ KMP Core Insight: Self-Overlapping Prefixes

- Upon mismatch at `pat[j]`, inspect the **Longest Proper Prefix = Suffix** of the matched segment `pat[0..j-1]`.
- Jump pattern index `j` directly to `failure[j - 1] + 1` while **text index `i` never moves backward**!
- **Total Time**: Preprocessing `O(m)` + Matching `O(n)` = **`O(m + n)`**!

</div>
</div>
</div>

<!--
KMP (1977) preprocesses only the pattern itself to build failure[], allowing the text to be streamed strictly left-to-right in O(n) without ever backtracking i.
-->

---
<!-- header: '2.5 KMP Matching' -->

## KMP Failure Function (`failure[]`) & Computation Table

<div class="card-deck">
<div class="def-box">
<strong>Failure Function (Horowitz & Sahni 0-indexed)</strong>:<br>
<code>failure(j) = largest k (0 ≤ k &lt; j) such that p<sub>0</sub>p<sub>1</sub>...p<sub>k</sub> = p<sub>j-k</sub>...p<sub>j</sub></code>; otherwise <code>failure(j) = -1</code>.
</div>

<div class="two-columns">
<div class="card">

### 💻 `fail()` Core C Implementation

```c
void fail(const char *pat, int failure[]) {
    int n = strlen(pat);
    failure[0] = -1;
    for (int j = 1; j < n; j++) {
        int i = failure[j - 1];
        while (pat[j] != pat[i + 1] && i >= 0) i = failure[i];
        failure[j] = (pat[j] == pat[i + 1]) ? i + 1 : -1;
    }
}
```
- **Mismatch Rule**: If `string[i] != pat[j]`, advance `i++` when `j == 0`; otherwise set `j = failure[j - 1] + 1` (`i` stays put!).

</div>
<div class="card">

### 📊 Classic Example: `pat = "abcabcacab"`

| `j` | `0` | `1` | `2` | `3` | `4` | `5` | `6` | `7` | `8` | `9` |
| :--- | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| `pat[j]` | `a` | `b` | `c` | `a` | `b` | `c` | `a` | `c` | `a` | `b` |
| `failure[j]` | `-1` | `-1` | `-1` | `0` | `1` | `2` | `3` | `-1` | `0` | `1` |

- Check `j = 6` (`"abcabca"`): longest proper prefix = suffix is `"abca"` (ends at `k = 3`) ➔ `failure[6] = 3`.
- Check `j = 7` (`"abcabcac"`): falls back `i=3 ➔ i=0 ➔ i=-1`, no match ➔ `failure[7] = -1`.

</div>
</div>
</div>

<!--
Horowitz & Sahni's 0-indexed failure[j] relates to the 1-based LPS length table via LPS[j] = failure[j] + 1. By amortized analysis, i increases at most once per outer iteration and decreases by at least 1 per while iteration without dropping below -1, proving fail() runs in strict O(m) time.
-->

---
<!-- _class: lab-slide -->
<!-- header: '🧪 KMP Simulator' -->

## 🧪 Interactive Simulator: KMP Matching & Failure Jumps

<div class="sim-lab" id="ch02-kmp-sim">
  <div class="sim-controls">
    <button class="sim-btn primary" id="kmp-step-btn">▶ Next Step</button>
    <button class="sim-btn" id="kmp-auto-btn">⏯ Auto Play</button>
    <button class="sim-btn" id="kmp-reset-btn">↺ Reset</button>
    <span style="font-size:16px;color:#334155;font-weight:700;">Text: <code>ababcabcacbab</code> ｜ Pat: <code>abcac</code> (failure: <code>[-1,-1,-1,0,-1]</code>)</span>
    <a class="sim-btn" href="../../LabDemo/u02_arrays/demo/index.html" target="_blank" style="margin-left:auto;text-decoration:none;">🔗 Custom Strings</a>
  </div>
  <div id="kmp-board" style="background:#f8fafc;border:1px dashed #cbd5e1;border-radius:10px;padding:14px 18px;font-family:monospace;font-size:21px;line-height:1.8;"></div>
  <div class="sim-status" id="kmp-status">👉 Click "▶ Next Step" to observe zero-backtracking i and instant j jumps via failure[j-1]+1!</div>
</div>

<!--
This step simulator demonstrates live KMP alignment and failure jumps. Launch LabDemo/u02_arrays/demo/index.html to test custom text and pattern strings.
-->

---
<!-- header: '2.5 CCQ 4' -->

## 🙋 Concept Check Question (CCQ 4)

<div class="ccq-columns">
<div class="ccq-text ccq-box" data-answer="A" data-explain="j=0:'a'(-1), j=1:'b'(-1), j=2:'a'(prefix 'a'=suffix 'a', k=0), j=3:'b'(prefix 'ab'=suffix 'ab', k=1), j=4:'a'(prefix 'aba'=suffix 'aba', k=2) ➔ [-1, -1, 0, 1, 2].">

Under Horowitz & Sahni's 0-indexed definition, what is the failure function array `failure[0..4]` for `pat = "ababa"`?

- A. `[-1, -1, 0, 1, 2]` (longest proper prefix-suffix end index grows steadily)
- B. `[-1, 0, 1, 2, 3]` (every index from `1` onward matches the previous position)
- C. `[0, 0, 1, 2, 3]` (starts counting overlap indices from `0` instead of `-1`)
- D. `[-1, -1, 0, -1, 0]` (tracks only single-character `a` matches without overlap)

</div>
</div>

<!--
Computing failure[] by hand is a staple midterm question. Notice how "ababa" exhibits overlapping proper prefix/suffix "aba" of length 3, whose 0-based end index is k = 2.
-->

---
<!-- header: 'Summary' -->

## Ch02 Summary & Lab 02 Check-off Preview

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 📋 Key Formulas & Complexities

| Topic | Core Formula / Algorithm | Time |
| :--- | :--- | :---: |
| 2D Row-Major | `α + (i × cols + j) × s` | `O(1)` |
| Sparse Polynomial | Two-pointer merge `padd` | `O(m + n)` |
| Naive Transpose | Column-by-column scan | `O(cols × t)` |
| Fast Transpose | `rowTerms` + `startingPos` | **`O(cols + t)`** |
| KMP Matching | `fail()` + `pmatch()` | **`O(m + n)`** |

</div>
<div class="card">

### 💻 This Week's 2-Hour Check-off Lab (Lab 02)

- **Interactive Web App**: `LabDemo/u02_arrays/demo/index.html` (Fast Transpose + Custom KMP Matcher)
- **C Check-off Tasks (Pass all tests to leave)**:
  1. `poly_add(a, na, b, nb, out)`: linear sparse polynomial addition.
  2. `fast_transpose(a, b)`: linear triplet sparse matrix transpose.
  3. `kmp_failure(pat, fail)` & `kmp_match(str, pat)`: linear KMP matcher.
  - Verify: `make -C LabDemo/u02_arrays test`

</div>
</div>
</div>

<!--
Review these five core array algorithms and complexity bounds before taking the 10-question auto-graded quiz on the next slide.
-->

---
<!-- _class: quiz-slide -->
<!-- header: '📝 10-Q Quiz' -->

## 📝 Ch02 Self-Assessment: 10-Question Quiz (Auto-Graded)

<div class="chapter-quiz" data-quiz-id="ds-ch02-en">
<script type="application/json" class="cq-data">
[
  {"q":"1. Given Row-Major array int A[5][6] starting at address 2000 with sizeof(int) = 4, what is the address of A[2][4]?","opts":["A. Address 2048 (offset of 12 elements)","B. Address 2064 (offset of 16 elements)","C. Address 2088 (offset of 22 elements)","D. Address 2096 (offset of 24 elements)"],"ans":1,"exp":"Row-Major: 2000 + (2 × 6 + 4) × 4 = 2000 + 16 × 4 = 2064."},
  {"q":"2. What is the correct deallocation order for a dynamic 2D array int **x created by make2dArray(rows, cols)?","opts":["A. Call free(x) first, then loop to call free(x[i]) on each row","B. Loop to call free(x[i]) on each row first, then call free(x) last","C. Call free(x) once and the runtime recursively frees all rows","D. Free only x[0], since all rows are guaranteed contiguous"],"ans":1,"exp":"Always free inner rows x[i] before freeing the outer pointer array x to prevent memory leaks and dangling reads."},
  {"q":"3. Which statement accurately compares struct and union memory allocation in C?","opts":["A. A union allocates separate space for every member equal to their sum","B. A struct makes all members share one starting address with one active","C. A union shares one memory block sized to its largest member plus alignment","D. A struct never inserts padding bytes between differently sized members"],"ans":2,"exp":"Unions overlap all members in one block sized to the largest member; structs allocate separate fields with alignment padding."},
  {"q":"4. What is the time complexity of adding two sparse polynomials of m and n non-zero terms using padd?","opts":["A. O(1) constant time","B. O(m + n) linear time","C. O(m × n) quadratic product time","D. O(maxDegree) proportional to the highest exponent"],"ans":1,"exp":"Because both arrays are sorted by decreasing exponent, two-pointer merge padd finishes in O(m + n) steps."},
  {"q":"5. In sparse polynomial padd, what should happen when A and B have equal exponents whose coefficients sum to 0?","opts":["A. Attach a zero-coefficient term to preserve index alignment","B. Skip calling attach and advance both startA and startB","C. Abort the merge loop immediately and return an error","D. Advance only startA while keeping startB for the next comparison"],"ans":1,"exp":"Sparse representation stores only non-zero terms; cancelled terms are omitted while both pointers advance."},
  {"q":"6. In Horowitz & Sahni's sparse matrix triplet array Term a[], what is stored at index a[0]?","opts":["A. The first non-zero matrix entry's row, column, and value","B. Matrix metadata: total rows, total columns, and non-zero count","C. The largest non-zero entry and its matrix coordinates","D. An unused dummy header filled with all zeros"],"ans":1,"exp":"a[0] stores total rows, total columns, and total non-zero terms; actual entries begin at a[1]."},
  {"q":"7. In fastTranspose, how is the startingPos[] array initialized and computed?","opts":["A. startingPos[0] = 0, and startingPos[i] = startingPos[i-1] + 1","B. startingPos[0] = 1, and startingPos[i] = startingPos[i-1] + rowTerms[i-1]","C. startingPos[0] = 1, and startingPos[i] = startingPos[i-1] + rowTerms[i]","D. startingPos[i] equals the first non-zero value in row i"],"ans":1,"exp":"Entries start at b[1], so startingPos[0] = 1, and each column's start is the previous start plus rowTerms[i-1]."},
  {"q":"8. Comparing naive transpose vs. fastTranspose for a sparse matrix with cols columns and t non-zero terms:","opts":["A. Naive is O(cols + t); Fast Transpose is O(cols × t)","B. Naive is O(cols × t); Fast Transpose is O(cols + t)","C. Both run in O(cols × t) differing only by a constant factor","D. Both run in O(t log t) because triplets must be re-sorted"],"ans":1,"exp":"Naive scans all t terms per column O(cols·t); Fast Transpose uses O(cols) space to achieve linear O(cols + t)."},
  {"q":"9. In KMP matching, when string[i] != pat[j] and j > 0, how are indices i and j updated?","opts":["A. Reset i to the next starting position and set j = 0","B. Keep i unchanged and set j = failure[j - 1] + 1","C. Increment i by 1 and set j = failure[j] + 1","D. Decrement both i and j by 1 to re-check the prior character"],"ans":1,"exp":"Text pointer i never backtracks in KMP; on mismatch with j > 0, i stays put and j jumps to failure[j - 1] + 1."},
  {"q":"10. What is the 0-indexed failure function array failure[0..5] for pat = \"aabaab\"?","opts":["A. [-1, 0, -1, 0, 1, 2]","B. [-1, -1, 0, 1, 2, 3]","C. [-1, 0, 0, 1, 2, 3]","D. [0, 1, 0, 1, 2, 3]"],"ans":0,"exp":"j=0('a'):-1; j=1('aa'):0; j=2('aab'):-1; j=3('aaba'):0; j=4('aabaa'):1; j=5('aabaab'):2 ➔ [-1, 0, -1, 0, 1, 2]."}
]
</script>
</div>

<!--
This 10-question quiz assesses Row-Major addressing, dynamic 2D array cleanup, struct vs. union memory, sparse polynomial padd, zero-cancellation handling, sparse matrix metadata, Fast Transpose startingPos prefix sums, complexity comparison, KMP mismatch jumps, and failure[] computation.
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

    var ftSim = document.getElementById('ch02-ft-sim');
    if (ftSim && !ftSim.dataset.ready) {
      ftSim.dataset.ready = 'true';
      var src = [{r:0,c:0,v:15},{r:0,c:3,v:22},{r:1,c:1,v:11},{r:1,c:2,v:3},{r:2,c:3,v:-6},{r:3,c:0,v:91}];
      var fSteps = [], fIdx = 0, fTimer = null;
      function buildFT() {
        var rt = [0,0,0,0], sp = [1,0,0,0], b = [null,null,null,null,null,null], res = [];
        res.push({ rt: rt.slice(), sp: ['?','?','?','?'], b: b.slice(), ai: -1, bi: -1, msg: 'Initial: 6 non-zero triplets (4×4 matrix). Ready for Pass 1 column counting.' });
        for (var i = 0; i < src.length; i++) {
          rt[src[i].c]++;
          res.push({ rt: rt.slice(), sp: ['?','?','?','?'], b: b.slice(), ai: i, bi: -1, msg: 'Pass 1: Read a['+(i+1)+']=(r:'+src[i].r+', c:'+src[i].c+') ➔ rowTerms['+src[i].c+']++ = ' + rt[src[i].c] });
        }
        for (var c = 1; c < 4; c++) sp[c] = sp[c-1] + rt[c-1];
        res.push({ rt: rt.slice(), sp: sp.slice(), b: b.slice(), ai: -1, bi: -1, msg: 'Pass 2: Prefix sums give startingPos = [' + sp.join(', ') + ']!' });
        var curSp = sp.slice();
        for (var k = 0; k < src.length; k++) {
          var pos = curSp[src[k].c]++;
          b[pos - 1] = { r: src[k].c, c: src[k].r, v: src[k].v };
          res.push({ rt: rt.slice(), sp: curSp.slice(), b: b.slice(), ai: k, bi: pos - 1, msg: 'Pass 3: a['+(k+1)+'] col='+src[k].c+' ➔ place directly at b['+pos+']=('+src[k].c+','+src[k].r+','+src[k].v+'), startingPos['+src[k].c+']++!' });
        }
        res.push({ rt: rt.slice(), sp: curSp.slice(), b: b.slice(), ai: -1, bi: -1, msg: '🎉 Fast Transpose complete in linear O(cols + t) time!' });
        return res;
      }
      function renderFT() {
        var st = fSteps[fIdx];
        document.getElementById('ft-a-view').innerHTML = src.map(function(x, i) {
          var hl = (i === st.ai) ? 'background:#fef3c7;border:2px solid #f59e0b;' : 'background:#fff;border:1px solid #cbd5e1;';
          return '<div style="padding:6px;border-radius:6px;text-align:center;' + hl + '">a['+(i+1)+']: ('+x.r+','+x.c+','+x.v+')</div>';
        }).join('');
        document.getElementById('ft-b-view').innerHTML = st.b.map(function(x, i) {
          var hl = (i === st.bi) ? 'background:#dcfce7;border:2px solid #16a34a;font-weight:700;' : 'background:#fff;border:1px solid #cbd5e1;';
          return '<div style="padding:6px;border-radius:6px;text-align:center;' + hl + '">b['+(i+1)+']: ' + (x ? '('+x.r+','+x.c+','+x.v+')' : '—') + '</div>';
        }).join('');
        document.getElementById('ft-aux-view').innerHTML = '<span><strong>rowTerms[0..3]:</strong> [' + st.rt.join(', ') + ']</span><span><strong>startingPos[0..3]:</strong> [' + st.sp.join(', ') + ']</span>';
        document.getElementById('ft-status').textContent = '[Step ' + fIdx + '/' + (fSteps.length - 1) + '] ' + st.msg;
      }
      fSteps = buildFT(); renderFT();
      document.getElementById('ft-step-btn').addEventListener('click', function() { if (fIdx < fSteps.length - 1) { fIdx++; renderFT(); } });
      document.getElementById('ft-reset-btn').addEventListener('click', function() { if (fTimer) { clearInterval(fTimer); fTimer = null; } fIdx = 0; renderFT(); });
      document.getElementById('ft-auto-btn').addEventListener('click', function() {
        if (fTimer) { clearInterval(fTimer); fTimer = null; return; }
        fTimer = setInterval(function() { if (fIdx < fSteps.length - 1) { fIdx++; renderFT(); } else { clearInterval(fTimer); fTimer = null; } }, 850);
      });
    }

    var kmpSim = document.getElementById('ch02-kmp-sim');
    if (kmpSim && !kmpSim.dataset.ready) {
      kmpSim.dataset.ready = 'true';
      var text = 'ababcabcacbab', pat = 'abcac', fail = [-1,-1,-1,0,-1];
      var kSteps = [], kIdx = 0, kTimer = null;
      function buildKMP() {
        var i = 0, j = 0, res = [];
        res.push({ i: 0, j: 0, ok: null, msg: 'Initial alignment: i = 0, j = 0. Begin comparing.' });
        while (i < text.length && j < pat.length) {
          if (text[i] === pat[j]) {
            res.push({ i: i, j: j, ok: true, msg: '✅ text['+i+']=\''+text[i]+'\' == pat['+j+']=\''+pat[j]+'\' ➔ advance i='+(i+1)+', j='+(j+1) });
            i++; j++;
          } else if (j === 0) {
            res.push({ i: i, j: j, ok: false, msg: '❌ Mismatch at j=0 ➔ advance i to ' + (i+1) });
            i++;
          } else {
            var nj = fail[j - 1] + 1;
            res.push({ i: i, j: j, ok: false, msg: '⚡ Mismatch! Keep i='+i+' fixed, jump j from '+j+' to failure['+(j-1)+']+1 = ' + nj });
            j = nj;
          }
        }
        if (j === pat.length) res.push({ i: i - 1, j: j - 1, ok: 'done', start: i - pat.length, msg: '🎉 Match found! Pattern "abcac" starts at index ' + (i - pat.length) + '!' });
        return res;
      }
      function renderKMP() {
        var st = kSteps[kIdx], shift = (st.ok === 'done') ? st.start : (st.i - st.j);
        var row1 = text.split('').map(function(ch, idx) {
          var style = 'display:inline-block;width:30px;text-align:center;border-radius:5px;margin:0 2px;';
          if (st.ok === 'done' && idx >= st.start && idx < st.start + pat.length) style += 'background:#dcfce7;color:#14532d;font-weight:800;';
          else if (idx === st.i) style += (st.ok === false ? 'background:#fee2e2;color:#991b1b;font-weight:800;' : 'background:#fef3c7;color:#92400e;font-weight:800;');
          return '<span style="' + style + '">' + ch + '</span>';
        }).join('');
        var pad = '';
        for (var p = 0; p < Math.max(0, shift); p++) pad += '<span style="display:inline-block;width:34px;"></span>';
        var row2 = pad + pat.split('').map(function(ch, idx) {
          var style = 'display:inline-block;width:30px;text-align:center;border-radius:5px;margin:0 2px;border:1px solid #c7d2fe;';
          if (st.ok === 'done') style += 'background:#dcfce7;color:#14532d;font-weight:800;';
          else if (idx === st.j) style += (st.ok === false ? 'background:#fee2e2;color:#991b1b;font-weight:800;' : 'background:#e0e7ff;color:#312e81;font-weight:800;');
          return '<span style="' + style + '">' + ch + '</span>';
        }).join('');
        document.getElementById('kmp-board').innerHTML = '<div><span style="color:#64748b;font-size:15px;">text: </span>' + row1 + '</div><div><span style="color:#64748b;font-size:15px;">pat : </span>' + row2 + '</div>';
        document.getElementById('kmp-status').textContent = '[Step ' + kIdx + '/' + (kSteps.length - 1) + '] ' + st.msg;
      }
      kSteps = buildKMP(); renderKMP();
      document.getElementById('kmp-step-btn').addEventListener('click', function() { if (kIdx < kSteps.length - 1) { kIdx++; renderKMP(); } });
      document.getElementById('kmp-reset-btn').addEventListener('click', function() { if (kTimer) { clearInterval(kTimer); kTimer = null; } kIdx = 0; renderKMP(); });
      document.getElementById('kmp-auto-btn').addEventListener('click', function() {
        if (kTimer) { clearInterval(kTimer); kTimer = null; return; }
        kTimer = setInterval(function() { if (kIdx < kSteps.length - 1) { kIdx++; renderKMP(); } else { clearInterval(kTimer); kTimer = null; } }, 850);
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
