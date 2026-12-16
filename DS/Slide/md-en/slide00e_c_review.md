---
marp: true
theme: ds-theme
_class: lead
paginate: true
html: true
header: 'App. C Review'
footer: '[nlh·teach](https://nlhsueh.github.io/teach/) · [Data Structures (DS)](../../index.html) <span class="footer-nav-group"><a class="footer-ch-nav" href="slide01e_intro.html" title="Next: Ch01 Basic Concepts" aria-label="Next: Ch01 Basic Concepts">›</a></span>'
---

# Appendix: C Language Review for Data Structures

### Essential Memory, Pointers, Structs & Dynamic Allocation

Department of Information Engineering and Computer Science, Feng Chia University ｜ Prof. Nien-Lin Hsueh

> "Data structures are fundamentally about how logical relationships map onto physical memory. Mastering C pointers, self-referential structs, and dynamic allocation unlocks Horowitz & Sahni."

<!--
This appendix bridges freshman programming and Horowitz & Sahni's Fundamentals of Data Structures in C (2nd Ed.). Nearly every chapter in Data Structures relies heavily on four C mechanisms: pointers, pointer-array equivalence, self-referential structures, and dynamic heap allocation (malloc/free). By establishing an accurate mental model of Stack versus Heap memory early in Week 1, students can reason precisely about linked lists, binary trees, and graph adjacency lists from physical addresses upward.
-->

---
<!-- _class: outline-slide -->
<!-- header: 'Outline' -->

## Chapter Outline

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 🗺️ Core Sections & Learning Path

- [**0.1 Memory Model: Stack, Heap & Pointers**](#3)
  Address-of `&`, dereference `*`, `NULL`, and memory box diagrams
- [**0.2 Pointer Arithmetic, Array Decay & Parameter Passing**](#6)
  Array-pointer equivalence, call-by-address, and double pointers `**`
- [**0.3 Structures (struct), typedef & Self-Referential Nodes**](#9)
  Struct layout, arrow operator `->`, and recursive node types
- [**0.4 Dynamic Memory Allocation & Common Pitfalls**](#10)
  `malloc` / `calloc` / `realloc` / `free` and the four pointer hazards

</div>
<div class="card">

### 🎯 Learning Objectives & Interactive Checks

- <strong>Visualize Memory Layout</strong>: Accurately sketch Stack and Heap boxes with address arrows for variables and pointers.
- <strong>Master Double Pointers & Nodes</strong>: Explain why mutating a caller's pointer (e.g., <code>head</code>) requires passing <code>Node **</code>.
- <strong>Zero-Leak Allocation Discipline</strong>: Pair every allocation with a <code>NULL</code> check, <code>free()</code>, and pointer nullification.
- <strong>Interactive Practice</strong>:
  - Concept Checks: [CCQ 1](#5) ｜ [CCQ 2](#8) ｜ [CCQ 3](#12)
  - Interactive Lab: [Stack / Heap Pointer Simulator](#13)
  - Assessment: [Summary](#14) ｜ [10-Question Scored Quiz](#15)

</div>
</div>
</div>

<!--
The appendix progresses from conceptual memory layout to pointer syntax, self-referential structures, and dynamic heap discipline. Section 0.1 formalizes memory addresses and pointers; Section 0.2 clarifies that C passes all arguments by value and demonstrates how single and double pointers mutate caller state; Section 0.3 introduces self-referential structs required for linked lists and trees; Section 0.4 covers heap management and memory safety pitfalls, followed by an embedded simulator and a 10-question graded quiz.
-->

---
<!-- header: '0.1 Memory & Pointers' -->

## 0.1 Memory Regions & Formal Pointer Definition

<div class="card-deck">
<div class="def-box">
<strong>Pointer</strong>: A pointer is a variable whose value is the <strong>memory address</strong> of another object. If variable <code>x</code> resides at address <code>0x1004</code> and pointer <code>p</code> holds <code>0x1004</code>, then <code>p</code> points to <code>x</code>; applying the dereference operator <code>*p</code> reads or writes the value stored at <code>0x1004</code>.
</div>

<div class="two-columns-64">
<div class="card">

### 🧠 Two Core Runtime Memory Regions

- <strong>Stack</strong>: Automatically managed by the compiler for local variables, parameters, and return addresses; reclaimed immediately upon function return.
- <strong>Heap</strong>: Manually allocated and freed via <code>malloc</code> / <code>free</code>; persists across function calls and backs dynamic arrays, linked lists, and trees.
- <strong>Core Operators</strong>:
  - <code>&amp;x</code> (Address-of): yields the starting memory address of <code>x</code>.
  - <code>*p</code> (Dereference): accesses the object located at the address stored in <code>p</code>.

</div>
<div class="card" style="display:flex;align-items:center;justify-content:center;">
<svg class="diagram-svg" viewBox="0 0 380 235" width="100%" height="220" role="img" aria-label="Stack and Heap Memory Diagram">
  <rect x="8" y="8" width="168" height="218" rx="10" fill="#eef2ff" stroke="#6366f1" stroke-width="2"/>
  <text x="92" y="30" text-anchor="middle" font-size="14" font-weight="700" fill="#312e81">Stack (Automatic)</text>
  <rect x="22" y="44" width="140" height="48" rx="6" fill="#ffffff" stroke="#818cf8" stroke-width="1.5"/>
  <text x="30" y="63" font-size="12" fill="#64748b">0x1004 | int x</text>
  <text x="92" y="83" text-anchor="middle" font-size="16" font-weight="700" fill="#1e1b4b">42</text>
  <rect x="22" y="106" width="140" height="48" rx="6" fill="#ffffff" stroke="#818cf8" stroke-width="1.5"/>
  <text x="30" y="125" font-size="12" fill="#64748b">0x1008 | int *p</text>
  <text x="92" y="145" text-anchor="middle" font-size="14" font-weight="700" fill="#4f46e5">0x1004</text>
  <rect x="22" y="166" width="140" height="48" rx="6" fill="#ffffff" stroke="#0284c7" stroke-width="1.5"/>
  <text x="30" y="185" font-size="12" fill="#64748b">0x1010 | int *h</text>
  <text x="92" y="205" text-anchor="middle" font-size="14" font-weight="700" fill="#0369a1">0x5000</text>
  <path d="M 162 130 C 185 130, 185 68, 162 68" fill="none" stroke="#4f46e5" stroke-width="2.2" marker-end="url(#arr1e)"/>
  <rect x="206" y="8" width="166" height="218" rx="10" fill="#f0fdf4" stroke="#16a34a" stroke-width="2"/>
  <text x="289" y="30" text-anchor="middle" font-size="14" font-weight="700" fill="#14532d">Heap (malloc/free)</text>
  <rect x="220" y="138" width="138" height="62" rx="6" fill="#ffffff" stroke="#16a34a" stroke-width="1.5"/>
  <text x="228" y="158" font-size="12" fill="#64748b">0x5000 | dynamic int</text>
  <text x="289" y="185" text-anchor="middle" font-size="16" font-weight="700" fill="#166534">99</text>
  <path d="M 162 190 L 218 172" fill="none" stroke="#0284c7" stroke-width="2.2" marker-end="url(#arr2e)"/>
  <defs>
    <marker id="arr1e" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L0,6 L7,3 z" fill="#4f46e5"/></marker>
    <marker id="arr2e" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L0,6 L7,3 z" fill="#0284c7"/></marker>
  </defs>
</svg>
</div>
</div>
</div>

<!--
Distinguishing a variable's address (l-value) from its stored content (r-value) is foundational to implementing C data structures. In this runtime snapshot, local variable x and pointer variables p and h all live on the Stack, whereas the dynamically allocated integer at 0x5000 lives on the Heap. On 64-bit platforms, sizeof(p) is uniformly 8 bytes regardless of the target type; the pointer's type tells the compiler how many bytes to read upon dereferencing and the stride size for pointer arithmetic. Click the diagram to zoom in place.
-->

---
<!-- header: '0.1 Memory & Pointers' -->

## Pointer Declaration, Initialization & Trace Table

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 💻 Fundamental Pointer Operations

```c
int x = 10, y = 20;
int *p = NULL;   // Always initialize to NULL
p = &x;          // p stores the address of x
*p = 35;         // Indirectly updates x to 35
p = &y;          // Retargets p to y (x stays 35)
*p = *p + x;     // y = 20 + 35 = 55
```

- <strong>Declaration Trap</strong>: In <code>int *a, b;</code>, only <code>a</code> is a pointer while <code>b</code> is a plain <code>int</code>; declare one pointer per line for clarity.
- <strong>Role of <code>NULL</code></strong>: Denotes "points to no valid object"; dereferencing <code>*NULL</code> triggers an immediate Segmentation Fault.

</div>
<div class="card">

### 📊 Statement-by-Statement Trace Table

| Statement | `x` | `y` | `p` points to | `*p` |
| :--- | :---: | :---: | :---: | :---: |
| `int x = 10, y = 20;` | `10` | `20` | — | — |
| `int *p = NULL;` | `10` | `20` | `NULL` | ❌ Invalid |
| `p = &x;` | `10` | `20` | `&x` | `10` |
| `*p = 35;` | **`35`** | `20` | `&x` | `35` |
| `p = &y;` | `35` | `20` | **`&y`** | `20` |
| `*p = *p + x;` | `35` | **`55`** | `&y` | `55` |

</div>
</div>
</div>

<!--
A trace table separates the two operations beginners most frequently conflate: assigning to p (p = &y) redirects the arrow to a different memory location, whereas assigning to *p (*p = 35) mutates the value stored at the target address. Initializing pointers to NULL enables defensive checks (if (p != NULL)) before dereferencing.
-->

---
<!-- header: '0.1 CCQ 1' -->

## 🙋 Concept Check Question (CCQ 1)

<div class="ccq-columns">
<div class="ccq-text ccq-box" data-answer="C" data-explain="After p = &a, *p evaluates to 5. Then b = *p copies the value 5 into b. Finally, *p = 12 mutates a through p without affecting b, yielding a = 12 and b = 5.">

After executing the following C snippet, what are the final values of `a` and `b`?

```c
int a = 5, b = 10;
int *p = &a;
b = *p;
*p = 12;
```

- A. Variable `a` remains `5`, and variable `b` becomes `12`
- B. Variable `a` becomes `12`, and variable `b` becomes `12`
- C. Variable `a` becomes `12`, and variable `b` becomes `5`
- D. Variable `a` remains `5`, and variable `b` remains `10`

</div>
</div>

<!--
This question verifies the distinction between value copying (b = *p) and address aliasing (p = &a). Because b is an ordinary int variable, b = *p copies the integer 5 by value; subsequent mutations to *p alter only a.
-->

---
<!-- header: '0.2 Arrays & Params' -->

## 0.2 Pointer Arithmetic, Array Decay & Call-by-Address

<div class="card-deck">
<div class="def-box">
<strong>Array Decay & Pointer Arithmetic</strong>: In most expressions and function arguments, an array name <code>arr</code> decays into a pointer to its first element <code>&amp;arr[0]</code>. For a pointer <code>p</code> of type <code>T *</code>, <code>p + k</code> advances the address by <code>k × sizeof(T)</code> bytes, and <code>arr[i] ≡ *(arr + i)</code>.
</div>

<div class="two-columns">
<div class="card">

### 📏 Stride Scaling & Traversal

```c
int arr[4] = {10, 20, 30, 40};
int *p = arr;     // Equivalent to &arr[0]
// If arr is at 0x2000 and sizeof(int) = 4:
// p + 1 is at 0x2004 ➔ *(p + 1) == 20
// p + 2 is at 0x2008 ➔ *(p + 2) == 30
```

- <strong>Array vs. Pointer Variable</strong>: <code>arr</code> is not a modifiable l-value (<code>arr++</code> is illegal), whereas pointer variable <code>p</code> can be incremented with <code>p++</code>.

</div>
<div class="card">

### 🔄 The Single Rule of C Parameter Passing

- Every argument in C is passed strictly <strong>Call-by-Value</strong>.
- To mutate a caller's variable, pass its address (commonly termed <strong>Call-by-Address</strong>):

```c
void swap(int *x, int *y) {
    int temp = *x;
    *x = *y;
    *y = temp;
}
// Caller: swap(&a, &b);
```

</div>
</div>
</div>

<!--
Array decay explains why passing an array to void sort(int a[], int n) strips away its compile-time length: inside sort, parameter a is actually of type int *, so sizeof(a) returns pointer size rather than array byte length. Consequently, Horowitz & Sahni array algorithms always pass (int list[], int n) together.
-->

---
<!-- header: '0.2 Arrays & Params' -->

## Double Pointers (`**`): Why Linked Lists Use `Node **`

<div class="card-deck">
<div class="two-columns-64">
<div class="card">

### 🧩 Classic Case: Mutating a Caller's Pointer

When a function must update a caller's pointer itself (such as resetting a pointer or inserting at the head of a linked list):

```c
// ❌ Wrong: mutates only the local copy h!
void bad_reset(int *h) {
    h = NULL;
}

// ✅ Correct: pass the pointer's address (double pointer)
void safe_free(int **h) {
    free(*h);
    *h = NULL;   // Directly nullifies caller's pointer
}
// Caller: safe_free(&p);
```

</div>
<div class="card">

### 🎯 Quick Reference Rule

| Caller Target to Mutate | Parameter Type | Caller Argument |
| :--- | :--- | :--- |
| Value of `int x` | `int *p` | `&x` |
| Target of `int *p` | `int **pp` | `&p` |
| List head `Node *head` | `Node **headRef` | `&head` |

<div class="callout" style="margin-top:10px;">
<strong>Alternative Pattern</strong>: Return the updated pointer instead (<code>head = push_front(head, val);</code>). Both styles appear throughout Horowitz &amp; Sahni.
</div>

</div>
</div>
</div>

<!--
Double pointers are one of the highest-friction syntax hurdles when students reach Chapter 4 (Linked Lists) and Chapter 5 (Binary Search Trees). Because C always passes by value, modifying any caller variable of type T requires a parameter of type T*. When T itself is Node *, the parameter naturally becomes Node **.
-->

---
<!-- header: '0.2 CCQ 2' -->

## 🙋 Concept Check Question (CCQ 2)

<div class="ccq-columns">
<div class="ccq-text ccq-box" data-answer="B" data-explain="alloc_fail receives a by-value copy of ptr. Reassigning local parameter p to the newly allocated Heap block never updates ptr in main(), leaving ptr as NULL and leaking the allocated memory.">

In `main()`, what is the state of `ptr` immediately after calling `alloc_fail(ptr)`?

```c
void alloc_fail(int *p) {
    p = (int *)malloc(sizeof(int));
    *p = 100;
}
int main(void) {
    int *ptr = NULL;
    alloc_fail(ptr);
}
```

- A. Caller's `ptr` points to the new Heap integer and `*ptr` equals `100`
- B. Caller's `ptr` remains `NULL`, and the allocated Heap block is leaked
- C. The compiler rejects the code because `NULL` cannot be passed to pointers
- D. The runtime frees the Heap block upon return and sets `ptr` to `100`

</div>
</div>

<!--
This diagnostic question tests whether students recognize that assigning p = malloc(...) modifies the local pointer variable rather than the caller's ptr. Fixing it requires either void alloc_ok(int **p) called via alloc_ok(&ptr), or returning the allocated int * pointer.
-->

---
<!-- header: '0.3 Structs & Nodes' -->

## 0.3 `struct`, `typedef` & Self-Referential Structures

<div class="card-deck">
<div class="def-box">
<strong>Self-Referential Structure</strong>: A <code>struct</code> type containing at least one member that is a <strong>pointer to the same struct type</strong>. C forbids a struct from containing an instance of itself (infinite size), but permits a pointer to itself (fixed 8 bytes), enabling linked lists, trees, and graph adjacency lists.
</div>

<div class="two-columns-64">
<div class="card">

### 🧱 Node Definition & `.` vs. `->`

```c
typedef struct Node {
    int data;             // Payload field
    struct Node *next;    // Pointer to next node
} Node;

Node a = {10, NULL};      // Direct object: a.data
Node *p = &a;             // Pointer access: p->data
// Equivalence: p->data ≡ (*p).data
```

</div>
<div class="card" style="display:flex;flex-direction:column;justify-content:center;align-items:center;">
<svg class="diagram-svg" viewBox="0 0 380 130" width="100%" height="125" role="img" aria-label="Self-Referential Node Diagram">
  <rect x="10" y="34" width="110" height="58" rx="8" fill="#eef2ff" stroke="#4f46e5" stroke-width="2"/>
  <line x1="68" y1="34" x2="68" y2="92" stroke="#4f46e5" stroke-width="1.8"/>
  <text x="39" y="54" text-anchor="middle" font-size="11" fill="#64748b">data</text>
  <text x="39" y="77" text-anchor="middle" font-size="17" font-weight="700" fill="#1e1b4b">10</text>
  <text x="94" y="54" text-anchor="middle" font-size="11" fill="#64748b">next</text>
  <circle cx="94" cy="72" r="5" fill="#4f46e5"/>
  <path d="M 99 72 L 166 72" stroke="#4f46e5" stroke-width="2.2" marker-end="url(#arrNe)"/>
  <rect x="170" y="34" width="110" height="58" rx="8" fill="#eef2ff" stroke="#4f46e5" stroke-width="2"/>
  <line x1="228" y1="34" x2="228" y2="92" stroke="#4f46e5" stroke-width="1.8"/>
  <text x="199" y="54" text-anchor="middle" font-size="11" fill="#64748b">data</text>
  <text x="199" y="77" text-anchor="middle" font-size="17" font-weight="700" fill="#1e1b4b">20</text>
  <text x="254" y="54" text-anchor="middle" font-size="11" fill="#64748b">next</text>
  <text x="254" y="77" text-anchor="middle" font-size="12" font-weight="700" fill="#dc2626">NULL</text>
  <text x="65" y="22" text-anchor="middle" font-size="12" font-weight="700" fill="#312e81">head (0x5010)</text>
  <text x="225" y="22" text-anchor="middle" font-size="12" font-weight="700" fill="#312e81">node2 (0x5040)</text>
  <defs>
    <marker id="arrNe" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L0,6 L7,3 z" fill="#4f46e5"/></marker>
  </defs>
</svg>
<div style="font-size:14.5px;color:#475569;margin-top:6px;">
Note: Inside the <code>struct Node</code> body, alias <code>Node</code> is not yet in scope, so the member must use <code>struct Node *next;</code>.
</div>
</div>
</div>
</div>

<!--
Horowitz & Sahni 2nd Edition uses typedef struct extensively for polynomials, sparse matrices, linked lists, and binary trees. Note the scoping rule: until the closing brace and alias identifier are parsed, the typedef name Node is not yet visible, so internal self-pointers must reference the struct tag (struct Node *next). Because dot (.) has higher precedence than dereference (*), (*p).data requires parentheses; arrow notation p->data is universally preferred.
-->

---
<!-- header: '0.4 Dynamic Memory' -->

## 0.4 Dynamic Memory Management (`<stdlib.h>`)

<div class="card-deck">

| Function | Prototype | Initialization | Typical DS Use Case |
| :--- | :--- | :--- | :--- |
| **`malloc`** | `void *malloc(size_t size)` | **Uninitialized (garbage)** | Single node or dynamic array |
| **`calloc`** | `void *calloc(size_t n, size_t size)` | **Zero-initialized (0 / NULL)** | Adjacency matrix, hash table buckets |
| **`realloc`** | `void *realloc(void *ptr, size_t new_size)` | Preserves old bytes; new tail uninit | Doubling dynamic stack/array capacity |
| **`free`** | `void free(void *ptr)` | Returns Heap block; **`ptr` unchanged** | Deleting nodes, destroying structures |

<div class="two-columns">
<div class="card">

### 🛡️ Horowitz & Sahni `MALLOC` Macro

```c
#define MALLOC(p, s) \
  if (!((p) = malloc(s))) { \
    fprintf(stderr, "Insufficient memory\n"); \
    exit(EXIT_FAILURE); \
  }
```

</div>
<div class="card">

### ✅ Safe Allocate & Free Template

```c
int *a = (int *)malloc(n * sizeof(int));
if (a == NULL) exit(EXIT_FAILURE);
// ... use array a[0..n-1] ...
free(a);
a = NULL;   // Eliminate dangling pointer!
```

</div>
</div>
</div>

<!--
Horowitz & Sahni introduces MALLOC and REALLOC macros to enforce checking every allocation for NULL. When calling realloc, never overwrite the original pointer directly (ptr = realloc(ptr, new_size)): if reallocation fails, realloc returns NULL while leaving the original block allocated, causing an immediate memory leak. Always capture the result in a temporary pointer first.
-->

---
<!-- header: '0.4 Dynamic Memory' -->

## Four Classic C Pointer Pitfalls

<div class="card-deck">
<div class="two-columns">
<div class="pitfall-card">

### ⚠️ 1. Memory Leak
Allocating Heap memory and losing all pointers to it before calling <code>free()</code>, making it unreclaimable until process exit.
```c
int *p = malloc(sizeof(int));
p = malloc(sizeof(int)); // First block leaked!
```

</div>
<div class="pitfall-card">

### ⚠️ 2. Dangling Pointer
Accessing memory after <code>free(p)</code> without resetting <code>p = NULL</code> (Use-After-Free), corrupting Heap state.
```c
free(p);
*p = 42; // Dangerous! Memory may be reused
```

</div>
</div>
<div class="two-columns">
<div class="pitfall-card">

### ⚠️ 3. Wild Pointer
Dereferencing an uninitialized local pointer containing arbitrary garbage bits, causing unpredictable crashes.
```c
int *p;   // Uninitialized!
*p = 10;  // Undefined Behavior!
```

</div>
<div class="pitfall-card">

### ⚠️ 4. Double Free
Calling <code>free()</code> twice on the same Heap block (often via two aliased pointers <code>p</code> and <code>q</code>), corrupting the allocator's free list and aborting the program.

</div>
</div>
</div>

<!--
These four bugs account for the vast majority of debugging time in sophomore C data structures labs. Students should compile with gcc -Wall -Wextra -g -fsanitize=address so AddressSanitizer (ASan) immediately flags leaks, use-after-free, double-free, and out-of-bounds accesses with exact line numbers.
-->

---
<!-- header: '0.4 CCQ 3' -->

## 🙋 Concept Check Question (CCQ 3)

<div class="ccq-columns">
<div class="ccq-text ccq-box" data-answer="A" data-explain="free(p) immediately releases the underlying Heap block without modifying p or its alias q. Writing *q = 99 accesses freed memory, which is a Dangling Pointer (Use-After-Free) undefined behavior bug.">

After executing this code snippet, which statement accurately describes the final line `*q = 99;`?

```c
int *p = (int *)malloc(sizeof(int));
*p = 50;
int *q = p;
free(p);
*q = 99;
```

- A. It triggers a Dangling Pointer (Use-After-Free) undefined behavior bug
- B. The runtime sees `q` still points there and safely delays deallocation
- C. Calling `free(p)` automatically resets both `p` and `q` to `NULL`
- D. It causes only a harmless memory leak while guaranteeing `99` is stored

</div>
</div>

<!--
C provides neither garbage collection nor reference counting. When p and q alias the same Heap block, free(p) releases that memory immediately and leaves q dangling. When freeing linked lists or trees, always save next/child pointers before freeing the current node.
-->

---
<!-- _class: lab-slide -->
<!-- header: '🧪 Memory Simulator' -->

## 🧪 Interactive Lab: Stack / Heap Pointer Simulator

<div class="sim-lab" id="c-mem-sim">
  <div class="sim-controls">
    <button class="sim-btn primary" data-act="malloc">1. p = malloc(int)</button>
    <button class="sim-btn" data-act="set42">2. *p = 42</button>
    <button class="sim-btn" data-act="alias">3. q = p (Alias)</button>
    <button class="sim-btn" data-act="free">4. free(p)</button>
    <button class="sim-btn" data-act="useq">5. *q = 99 (Test Dangling)</button>
    <button class="sim-btn" data-act="nullify">6. p = q = NULL</button>
    <button class="sim-btn" data-act="reset">↺ Reset</button>
    <a class="sim-btn" href="../../LabDemo/u00_c_review/demo/index.html" target="_blank" style="margin-left:auto;text-decoration:none;">🔗 Full Sandbox</a>
  </div>
  <div class="two-columns" style="gap:14px;">
    <div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:10px;padding:12px;">
      <div style="font-weight:800;color:#312e81;margin-bottom:8px;">📦 Stack (Pointer Variables)</div>
      <div id="sim-stack-view" style="display:flex;flex-direction:column;gap:8px;font-family:monospace;font-size:15px;"></div>
    </div>
    <div style="background:#f0fdf4;border:1px solid #86efac;border-radius:10px;padding:12px;">
      <div style="font-weight:800;color:#14532d;margin-bottom:8px;">🧱 Heap (Dynamic Memory)</div>
      <div id="sim-heap-view" style="display:flex;flex-direction:column;gap:8px;font-family:monospace;font-size:15px;"></div>
    </div>
  </div>
  <div class="sim-status" id="sim-c-status">👉 Click steps 1 ➔ 2 ➔ 3 ➔ 4 ➔ 5 in order to observe Stack pointers, aliasing, and dangling pointers live!</div>
</div>

<!--
This embedded simulator demonstrates allocation, dereferencing, pointer aliasing (q = p), deallocation without nullification, and Use-After-Free hazards directly inside the lecture slide. Students can launch the full LabDemo/u00_c_review/demo/index.html sandbox for multi-node dynamic struct experiments.
-->

---
<!-- header: 'Summary' -->

## Appendix Summary & Lab 00 Check-off Preview

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 📋 Essential C-for-DS Cheat Sheet

| Concept | Key Syntax | DS Application |
| :--- | :--- | :--- |
| Address / Deref | `&x`, `*p` | Call-by-address, node access |
| Array Decay | `a[i] == *(a+i)` | Dynamic arrays, polynomials |
| Double Pointer | `Node **head` | Mutating list/tree root pointer |
| Self-Ref Struct | `struct Node *next` | Linked lists, trees, graphs |
| Heap Lifecycle | `malloc` / `free` | Dynamic runtime allocation |

</div>
<div class="card">

### 💻 This Week's 2-Hour Check-off Lab (Lab 00)

- **Lab Kit**: `LabDemo/u00_c_review/`
- **Required Tasks (Pass all tests to check off)**:
  1. `swap_int(int *a, int *b)`: swap two integers via pointers.
  2. `create_scaled_array(int n, int factor)`: dynamically allocate `n` ints filled with `i * factor`.
  3. `prepend_node(Node **head, int val)` & `free_list(Node **head)`: double-pointer list insertion and leak-free cleanup.
- **Auto-Verify Command**: `make -C LabDemo/u00_c_review test`

</div>
</div>
</div>

<!--
Before taking the 10-question self-assessment on the next slide, review these five essential C building blocks. Lab 00 in the computer lab directly exercises these skills with an automated C test runner so students verify correctness and zero memory leaks before check-off.
-->

---
<!-- _class: quiz-slide -->
<!-- header: '📝 10-Q Quiz' -->

## 📝 Appendix Self-Assessment: 10-Question Quiz (Auto-Graded)

<div class="chapter-quiz" data-quiz-id="ds-app-c-en">
<script type="application/json" class="cq-data">
[
  {"q":"1. On a 64-bit operating system, which statement about sizeof(p) for a C pointer variable p is correct?","opts":["A. An int pointer takes 4 bytes while a double pointer takes 8 bytes","B. Regardless of target type, any pointer variable itself takes 8 bytes","C. A struct pointer size equals the sum of all fields inside the struct","D. An uninitialized pointer has a runtime size of 0 bytes until assigned"],"ans":1,"exp":"A pointer stores a memory address; on 64-bit systems every pointer (int*, double*, struct Node*) occupies 8 bytes."},
  {"q":"2. Given int a[5] = {2, 4, 6, 8, 10}; and int *p = a;, what is the value of *(p + 3)?","opts":["A. The value 5 (adding integer 3 directly to the raw byte address)","B. The value 6 (element stored at array index 2)","C. The value 8 (element stored at array index 3)","D. The value 10 (element stored at array index 4)"],"ans":2,"exp":"Pointer arithmetic p + 3 advances by 3 * sizeof(int) bytes to point at a[3], which dereferences to 8."},
  {"q":"3. After the declaration int *p, q;, what are the data types of p and q?","opts":["A. Both p and q are pointer variables pointing to integers","B. p is a pointer to an integer, while q is a plain integer variable","C. p is a plain integer variable, while q is a pointer to an integer","D. This declaration is a syntax error in ISO Standard C"],"ans":1,"exp":"In C, * binds to the declarator rather than the base type, so only p is int* and q is a plain int."},
  {"q":"4. To modify a caller's pointer variable head inside a function so it points to a new node, how should the parameter be declared?","opts":["A. Declare Node head and assign the new address directly inside","B. Declare Node *head and execute head = newNode inside","C. Declare Node **head and execute *head = newNode inside","D. Declare const Node *head to protect the address during update"],"ans":2,"exp":"Because C passes all arguments by value, mutating a caller's Node* requires passing its address as Node **head."},
  {"q":"5. What is the key difference between malloc and calloc?","opts":["A. malloc zero-initializes memory while calloc leaves garbage values","B. calloc zero-initializes memory while malloc leaves uninitialized bytes","C. malloc allocates on the Stack whereas calloc allocates on the Heap","D. calloc memory is freed automatically when the function returns"],"ans":1,"exp":"Both allocate on the Heap and require manual free(); calloc additionally sets every allocated byte to zero."},
  {"q":"6. Which member declaration is valid inside a self-referential struct Node definition?","opts":["A. struct Node next; (embedding a direct instance of itself)","B. Node *next; (using the typedef alias before typedef completes)","C. struct Node *next; (embedding a pointer to the same struct tag)","D. void next; (declaring a typeless field for flexible linking)"],"ans":2,"exp":"A struct cannot contain itself directly (infinite size), and the typedef alias is not yet in scope inside the braces, so struct Node *next; is required."},
  {"q":"7. If Node *p points to a valid Node struct, which expression is strictly equivalent to p->data?","opts":["A. *p.data (accessing the member before dereferencing the pointer)","B. (*p).data (dereferencing the pointer before accessing the member)","C. &p.data (taking the address of the struct member directly)","D. p.&data (indirectly computing the member byte offset)"],"ans":1,"exp":"Because dot (.) binds tighter than *, parentheses are required: (*p).data is identical to p->data."},
  {"q":"8. Why should you immediately write p = NULL; after calling free(p);?","opts":["A. To force the OS to overwrite all freed bytes with zeros","B. To prevent p from becoming a dangling pointer or causing double free","C. To instruct the compiler to reclaim p's Stack space faster","D. To double the reserved Heap capacity for future allocations"],"ans":1,"exp":"free(p) leaves the stale address inside p; setting p = NULL prevents accidental use-after-free and makes any repeated free(NULL) a safe no-op."},
  {"q":"9. Which scenario accurately defines a Memory Leak?","opts":["A. Dereferencing an uninitialized local pointer variable","B. Reading or writing through a pointer after calling free() on it","C. Allocating Heap memory and losing all pointers to it without calling free()","D. Exceeding Stack capacity due to infinitely deep recursion"],"ans":2,"exp":"A memory leak occurs when dynamically allocated Heap memory is no longer reachable by any pointer and was never freed."},
  {"q":"10. When int arr[10] is passed to void foo(int a[]), what does sizeof(a) return inside foo?","opts":["A. Total byte size of the entire array (e.g., 40 bytes)","B. Total number of elements in the array (integer 10)","C. Size of a pointer variable (8 bytes on 64-bit systems)","D. A compile-time error forbidding sizeof on parameters"],"ans":2,"exp":"Array parameters decay to pointers (int *a), so sizeof(a) inside foo evaluates to sizeof(int *), which is 8 bytes on 64-bit systems."}
]
</script>
</div>

<!--
This 10-question self-assessment covers pointer size, pointer arithmetic, declaration semantics, double pointers, malloc vs. calloc, self-referential structs, arrow operator precedence, dangling pointers, memory leaks, and array decay. Students can submit for an instant score with detailed explanations and click Practice Again to retry as many times as needed.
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

    var allTitles = sections.map(function(s) { return s.title; }).join('');
    var isEn = !/[\u4e00-\u9fa5]/.test(allTitles);
    var txtOutline = isEn ? '📑 Sections' : '📑 快速跳轉章節目錄';
    var txtCount = isEn ? (sections.length + ' sections') : ('共 ' + sections.length + ' 個章節');

    function createLangSwitchBtn(secId) {
      var btn = document.createElement('a');
      btn.className = 'header-lang-switch';
      btn.textContent = isEn ? '🌐 繁' : '🌐 EN';
      btn.title = isEn ? '切換至繁體中文版 (同頁碼)' : 'Switch to English version (same slide)';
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
      var wrapper = document.createElement('span');
      wrapper.className = 'header-nav-wrapper';
      var titleSpan = document.createElement('span');
      titleSpan.className = 'header-nav-title';
      titleSpan.appendChild(document.createTextNode(currentTitle));
      var caret = document.createElement('span'); caret.className = 'nav-caret'; caret.textContent = '▾';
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
      dropHeader.innerHTML = '<span>' + txtOutline + '</span><span style="font-size:11px;font-weight:normal;color:#64748b;">' + txtCount + '</span>';
      dropdown.appendChild(dropHeader);
      var grid = document.createElement('div');
      grid.className = 'nav-dropdown-grid';
      sections.forEach(function(s) {
        var item = document.createElement('a');
        item.className = 'nav-dropdown-item' + (s.title === currentTitle ? ' active' : '');
        item.href = '#' + s.id;
        item.innerHTML = '<span class="badge">#' + s.id.padStart(2, '0') + '</span><span class="item-text"></span>';
        item.querySelector('.item-text').textContent = s.title;
        item.addEventListener('click', function() {
          wrapper.classList.remove('is-open');
          window.location.hash = '#' + s.id;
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
      if (!e.target.closest('.is-inplace-zoomed')) {
        document.querySelectorAll('.is-inplace-zoomed').forEach(function(z) { z.classList.remove('is-inplace-zoomed'); });
      }
    });
    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape') {
        document.querySelectorAll('.is-inplace-zoomed').forEach(function(z) { z.classList.remove('is-inplace-zoomed'); });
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
      var ul = box.querySelector('ul');
      if (!ul) return;
      var correctLetter = (box.dataset.answer || '').trim().toUpperCase();
      var explainText = box.dataset.explain || '';
      var optList = document.createElement('div');
      optList.className = 'ccq-options';
      var feedback = document.createElement('div');
      feedback.className = 'ccq-feedback';
      var buttons = [];
      ul.querySelectorAll('li').forEach(function(li) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'ccq-opt-btn';
        btn.innerHTML = li.innerHTML;
        var letter = (li.textContent.trim().charAt(0) || '').toUpperCase();
        btn.dataset.letter = letter;
        btn.addEventListener('click', function() {
          buttons.forEach(function(b) { b.classList.remove('is-correct', 'is-wrong'); });
          var ok = (letter === correctLetter);
          btn.classList.add(ok ? 'is-correct' : 'is-wrong');
          if (!ok) {
            buttons.forEach(function(b) { if (b.dataset.letter === correctLetter) b.classList.add('is-correct'); });
          }
          feedback.className = 'ccq-feedback is-visible' + (ok ? '' : ' is-error-box');
          feedback.innerHTML = (ok ? '✅ Correct! ' : '❌ Not quite. Correct answer: ' + correctLetter + '. ') + explainText;
        });
        buttons.push(btn);
        optList.appendChild(btn);
      });
      ul.replaceWith(optList);
      box.appendChild(feedback);
    });

    var sim = document.getElementById('c-mem-sim');
    if (sim && !sim.dataset.simReady) {
      sim.dataset.simReady = 'true';
      var state = { p: 'NULL', q: 'NULL', heapAllocated: false, heapVal: '???' };
      function renderSim(msg) {
        var st = document.getElementById('sim-stack-view');
        var hp = document.getElementById('sim-heap-view');
        var sb = document.getElementById('sim-c-status');
        if (!st || !hp || !sb) return;
        st.innerHTML =
          '<div style="background:#fff;border:1px solid #818cf8;border-radius:6px;padding:8px 10px;display:flex;justify-content:space-between;"><span>int *p (0x1008)</span><strong style="color:' + (state.p === '0x5000' && !state.heapAllocated ? '#dc2626' : '#4f46e5') + '">' + state.p + (state.p === '0x5000' && !state.heapAllocated ? ' (Dangling!)' : '') + '</strong></div>' +
          '<div style="background:#fff;border:1px solid #818cf8;border-radius:6px;padding:8px 10px;display:flex;justify-content:space-between;"><span>int *q (0x1010)</span><strong style="color:' + (state.q === '0x5000' && !state.heapAllocated ? '#dc2626' : '#0284c7') + '">' + state.q + (state.q === '0x5000' && !state.heapAllocated ? ' (Dangling!)' : '') + '</strong></div>';
        hp.innerHTML = state.heapAllocated
          ? '<div style="background:#fff;border:2px solid #16a34a;border-radius:6px;padding:12px;display:flex;justify-content:space-between;"><span>0x5000 [4 bytes, Allocated]</span><strong style="color:#166534;font-size:18px;">' + state.heapVal + '</strong></div>'
          : '<div style="background:#f1f5f9;border:1.5px dashed #94a3b8;border-radius:6px;padding:12px;color:#64748b;text-align:center;">0x5000 [Unallocated / Freed]</div>';
        if (msg) sb.innerHTML = msg;
      }
      renderSim();
      sim.querySelectorAll('.sim-btn[data-act]').forEach(function(b) {
        b.addEventListener('click', function() {
          var act = b.dataset.act;
          if (act === 'malloc') { state.heapAllocated = true; state.heapVal = '??? (garbage)'; state.p = '0x5000'; renderSim('✅ malloc(sizeof(int)) allocated 4 bytes at 0x5000. p now holds 0x5000.'); }
          else if (act === 'set42') { if (state.p !== '0x5000' || !state.heapAllocated) renderSim('❌ Segmentation Fault! p does not point to valid Heap memory.'); else { state.heapVal = '42'; renderSim('✅ *p = 42 wrote 42 into Heap address 0x5000.'); } }
          else if (act === 'alias') { state.q = state.p; renderSim('🔗 q = p copied address ' + state.p + '. Both p and q now alias the same block.'); }
          else if (act === 'free') { if (!state.heapAllocated) renderSim('⚠️ Double Free! Nothing is currently allocated at 0x5000.'); else { state.heapAllocated = false; state.heapVal = 'Freed'; renderSim('⚠️ free(p) returned 0x5000 to OS, but p and q STILL hold 0x5000 (Dangling Pointers!).'); } }
          else if (act === 'useq') { if (state.q === 'NULL') renderSim('❌ Null Pointer Dereference! q is NULL.'); else if (!state.heapAllocated) renderSim('🚨 USE-AFTER-FREE BUG! Writing *q = 99 to freed address 0x5000 corrupts Heap!'); else { state.heapVal = '99'; renderSim('✅ *q = 99 updated 0x5000 to 99.'); } }
          else if (act === 'nullify') { state.p = 'NULL'; state.q = 'NULL'; renderSim('🛡️ Safe! Both p and q are reset to NULL.'); }
          else if (act === 'reset') { state = { p: 'NULL', q: 'NULL', heapAllocated: false, heapVal: '???' }; renderSim('↺ Simulator reset.'); }
        });
      });
    }

    document.querySelectorAll('.chapter-quiz').forEach(function(root) {
      if (root.dataset.quizReady) return;
      root.dataset.quizReady = 'true';
      var dataEl = root.querySelector('.cq-data');
      if (!dataEl) return;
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
        } else {
          scoreBadge.textContent = 'Answered: ' + doneCount + ' / ' + questions.length;
        }
        var qObj = questions[cur];
        body.innerHTML = '<div class="cq-question-text"></div><div class="cq-options"></div><div class="cq-explain"></div>';
        body.querySelector('.cq-question-text').textContent = qObj.q;
        var optsDiv = body.querySelector('.cq-options');
        qObj.opts.forEach(function(optText, oIdx) {
          var ob = document.createElement('button'); ob.type = 'button'; ob.className = 'cq-opt';
          ob.textContent = optText;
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
