---
marp: true
theme: ds-theme
_class: lead
paginate: true
html: true
header: 'Ch04 Linked Lists'
footer: '[nlh·teach](https://nlhsueh.github.io/teach/) · [Data Structures (DS)](../../index.html) <span class="footer-nav-group"><a class="footer-ch-nav" href="slide03e_stacks_queues.html" title="Previous: Ch03 Stacks & Queues" aria-label="Previous: Ch03 Stacks & Queues">‹</a></span>'
---

# Ch04 Linked Lists

### Singly, Circular & Doubly Linked Lists, Inversion & Polynomials

Department of Information Engineering and Computer Science, Feng Chia University ｜ Prof. Nien-Lin Hsueh

> "Freeing data from contiguous memory unlocks O(1) arbitrary insertions and deletions—Linked Lists form the essential bridge from linear structures to Trees and Graphs."

<!--
This chapter corresponds to Chapter 4 of Horowitz & Sahni's Fundamentals of Data Structures in C (2nd Ed.). Motivated by the shifting overhead of sharing a single array across multiple stacks, it develops dynamic pointer-linked structures: Singly Linked Lists, Linked Stacks & Queues, 3-pointer in-place inversion, Circular Lists with O(1) cerase via an avail pool, Linked Polynomials, Equivalence Classes, and Doubly Linked Lists.
-->

---
<!-- _class: outline-slide -->
<!-- header: 'Outline' -->

## Chapter Outline

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 🗺️ Core Sections & Learning Path

- [**4.1 Singly Linked Lists & Pointer Rewiring**](#3)
  Array vs. list trade-offs, insertion & deletion order
- [**4.2 Linked Stacks & Linked Queues**](#6)
  Unbounded capacity & `front`/`rear` boundary invariants
- [**4.3 List Inversion (`invert`) & Circular Lists**](#8)
  3-pointer in-place reverse, `last` pointer & `O(1)` `cerase`
- [**4.4 Applications: Polynomials & Equivalence Classes**](#12)
  Header sentinel nodes & `O(m + n)` equivalence grouping
- [**4.5 Doubly Linked Lists**](#14)
  `llink`/`rlink`, `O(1)` deletion & music playlist simulator

</div>
<div class="card">

### 🎯 Learning Objectives & Interactive Checks

- <strong>Rewire Pointers Safely</strong>: Execute insertions, deletions, and 3-pointer reversal without breaking links or leaking Heap memory.
- <strong>Choose the Right Variant</strong>: Select between singly, circular (<code>last</code>), header-node, and doubly linked lists by workload.
- <strong>Real Software Connection</strong>: Interact with a circular doubly linked music playlist in Lab 04 and code C check-off tasks.
- <strong>Interactive Practice</strong>:
  - Concept Checks: [CCQ 1](#5) ｜ [CCQ 2](#11) ｜ [CCQ 3](#17) ｜ [CCQ 4](#18)
  - Simulators: [3-Pointer Reversal](#9) ｜ [Doubly Playlist Lab](#16)
  - Assessment: [Summary](#19) ｜ [10-Question Scored Quiz](#20)

</div>
</div>
</div>

<!--
Sections 4.1–4.2 contrast arrays with linked lists and build unbounded stacks/queues; Section 4.3 covers in-place reversal and circular lists with avail pools; Section 4.4 applies linked lists to polynomials and equivalence classes; Section 4.5 introduces doubly linked lists with an interactive music playlist simulator.
-->

---
<!-- header: '4.1 Singly Linked Lists' -->

## 4.1 Singly Linked Lists: Array vs. Linked List Trade-Offs

<div class="card-deck">
<div class="def-box">
<strong>Singly Linked List</strong>: A dynamic chain of zero or more Heap-allocated nodes where each node stores a payload <code>data</code> and a pointer <code>link</code> to the next node (terminating at <code>NULL</code>).
</div>

### 📊 Contiguous Array vs. Singly Linked List

| Dimension | Contiguous Array | Singly Linked List |
| :--- | :---: | :---: |
| **Memory Layout** | Contiguous (high CPU cache locality) | Scattered in Heap (+ pointer overhead) |
| **Random Access `k`-th** | **`O(1)`** ✅ | `O(n)` ❌ (sequential scan) |
| **Insert / Delete After Known Node** | `O(n)` ❌ (shift trailing items) | **`O(1)`** ✅ (update 1–2 pointers) |
| **Insert / Delete at Front** | `O(n)` ❌ | **`O(1)`** ✅ |
| **Dynamic Resizing** | `realloc` + copy | Allocate single node on demand |

</div>

<!--
Arrays excel at indexed random access and cache-friendly scanning; linked lists excel at O(1) structural splicing when node pointers are known, eliminating O(n) element shifting.
-->

---
<!-- header: '4.1 Singly Linked Lists' -->

## Insertion & Deletion: Pointer Rewiring Discipline

<div class="card-deck">
<div class="two-columns">
<div class="card">

### ➕ Insert `temp` After Node `x`

```c
// ✅ Correct: link successor FIRST, then rewire x!
temp->link = x->link;
x->link = temp;

// ❌ Wrong: writing x->link = temp first immediately
// loses the address of the rest of the list!
```

### 🗑️ Delete Node `x` (Given Predecessor `trail`)

```c
if (trail != NULL) trail->link = x->link;
else               *first = (*first)->link;
free(x); // Always return Heap memory!
```

</div>
<div class="card" style="display:flex;flex-direction:column;justify-content:center;align-items:center;">
<svg class="diagram-svg" viewBox="0 0 360 195" width="100%" height="185" role="img" aria-label="Singly Linked List Insert After x">
  <text x="180" y="20" text-anchor="middle" font-size="13.5" font-weight="800" fill="#312e81">Rule: ① temp-&gt;link = x-&gt;link ➔ ② x-&gt;link = temp</text>
  <rect x="18" y="46" width="90" height="44" rx="7" fill="#eef2ff" stroke="#4f46e5" stroke-width="2"/>
  <line x1="74" y1="46" x2="74" y2="90" stroke="#4f46e5"/><text x="46" y="73" text-anchor="middle" font-size="14" font-weight="700" fill="#1e1b4b">x (20)</text>
  <rect x="242" y="46" width="90" height="44" rx="7" fill="#eef2ff" stroke="#4f46e5" stroke-width="2"/>
  <line x1="298" y1="46" x2="298" y2="90" stroke="#4f46e5"/><text x="270" y="73" text-anchor="middle" font-size="14" font-weight="700" fill="#1e1b4b">30</text>
  <path d="M 108 68 L 238 68" stroke="#94a3b8" stroke-width="2" stroke-dasharray="5,4" marker-end="url(#lGraye)"/>
  <text x="173" y="60" text-anchor="middle" font-size="11.5" fill="#dc2626">Old link (cut)</text>
  <rect x="128" y="132" width="96" height="44" rx="7" fill="#dcfce7" stroke="#16a34a" stroke-width="2"/>
  <line x1="188" y1="132" x2="188" y2="176" stroke="#16a34a"/><text x="158" y="159" text-anchor="middle" font-size="14" font-weight="700" fill="#14532d">temp(25)</text>
  <path d="M 210 154 Q 260 154 270 94" fill="none" stroke="#16a34a" stroke-width="2.4" marker-end="url(#lGrne)"/>
  <text x="276" y="142" font-size="12" font-weight="800" fill="#166534">① Attach next</text>
  <path d="M 92 90 Q 92 154 124 154" fill="none" stroke="#4f46e5" stroke-width="2.4" marker-end="url(#lBlue)"/>
  <text x="64" y="142" font-size="12" font-weight="800" fill="#312e81">② Rewire prev</text>
  <defs>
    <marker id="lGraye" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto"><path d="M0,0 L0,6 L6,3 z" fill="#94a3b8"/></marker>
    <marker id="lGrne" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto"><path d="M0,0 L0,6 L6,3 z" fill="#16a34a"/></marker>
    <marker id="lBlue" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto"><path d="M0,0 L0,6 L6,3 z" fill="#4f46e5"/></marker>
  </defs>
</svg>
</div>
</div>
</div>

<!--
Always attach outgoing pointers of a new node before overwriting any existing pointer in the list. Deleting node x from a singly linked list requires knowing its predecessor trail (or updating *first when trail == NULL).
-->

---
<!-- header: '4.1 CCQ 1' -->

## 🙋 Concept Check Question (CCQ 1)

<div class="ccq-columns">
<div class="ccq-text ccq-box" data-answer="D" data-explain="Executing x->link = temp first overwrites the pointer to the rest of the list; then temp->link = x->link points temp to itself, creating an infinite self-loop and leaking the remaining nodes!">

When inserting `temp` after node `x` in a singly linked list, what happens if the two assignment lines are accidentally reversed?

```c
x->link = temp;
temp->link = x->link;
```

- A. `temp` is still inserted properly, only reversing the traversal order
- B. The C compiler detects the circular reference and rejects the program
- C. Only `temp` is skipped while the rest of the list stays completely intact
- D. All nodes originally after `x` are leaked, and `temp->link` loops back to `temp`

</div>
</div>

<!--
Tracing the two lines shows that after line 1, x->link equals temp, so line 2 sets temp->link = temp, causing an infinite loop on traversal.
-->

---
<!-- header: '4.2 Linked Stack & Queue' -->

## 4.2 Linked Stacks & Linked Queues

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 📦 Linked Stack (`top` at Head)

- **Why put `top` at the head?**
  - Insert at head (`Push`): `O(1)`
  - Delete at head (`Pop`): `O(1)`
  - (Putting `top` at the tail would make `Pop` `O(n)`!)

<svg class="diagram-svg" viewBox="0 0 320 75" width="100%" height="72" role="img" aria-label="Linked Stack Diagram">
  <text x="26" y="42" font-size="13" font-weight="800" fill="#dc2626">top➔</text>
  <rect x="64" y="18" width="66" height="36" rx="6" fill="#e0e7ff" stroke="#4f46e5"/><text x="97" y="41" text-anchor="middle" font-size="13" font-weight="700">C | •</text>
  <path d="M 130 36 L 158 36" stroke="#4f46e5" stroke-width="2" marker-end="url(#lsAe)"/>
  <rect x="162" y="18" width="66" height="36" rx="6" fill="#eef2ff" stroke="#4f46e5"/><text x="195" y="41" text-anchor="middle" font-size="13" font-weight="700">B | •</text>
  <path d="M 228 36 L 256 36" stroke="#4f46e5" stroke-width="2" marker-end="url(#lsAe)"/>
  <rect x="260" y="18" width="52" height="36" rx="6" fill="#eef2ff" stroke="#4f46e5"/><text x="286" y="41" text-anchor="middle" font-size="12" font-weight="700">A | ∅</text>
  <defs><marker id="lsAe" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0,0 L0,6 L6,3 z" fill="#4f46e5"/></marker></defs>
</svg>

</div>
<div class="card">

### 🚶 Linked Queue (`front` at Head, `rear` at Tail)

- **Dequeue `deleteq`**: delete from `front` ➔ **`O(1)`**
- **Enqueue `addq`**: append at `rear->link` & update `rear` ➔ **`O(1)`**
- Zero fixed-capacity limits and zero false overflows—supports arbitrarily many dynamic stacks and queues!

<svg class="diagram-svg" viewBox="0 0 320 75" width="100%" height="72" role="img" aria-label="Linked Queue Diagram">
  <text x="22" y="14" font-size="12" font-weight="800" fill="#0284c7">front ↓</text>
  <text x="275" y="14" font-size="12" font-weight="800" fill="#16a34a">rear ↓</text>
  <rect x="18" y="22" width="70" height="36" rx="6" fill="#e0f2fe" stroke="#0284c7"/><text x="53" y="45" text-anchor="middle" font-size="13" font-weight="700">A | •</text>
  <path d="M 88 40 L 122 40" stroke="#0284c7" stroke-width="2" marker-end="url(#lqAe)"/>
  <rect x="126" y="22" width="70" height="36" rx="6" fill="#f0f9ff" stroke="#0284c7"/><text x="161" y="45" text-anchor="middle" font-size="13" font-weight="700">B | •</text>
  <path d="M 196 40 L 230 40" stroke="#0284c7" stroke-width="2" marker-end="url(#lqAe)"/>
  <rect x="234" y="22" width="76" height="36" rx="6" fill="#dcfce7" stroke="#16a34a"/><text x="272" y="45" text-anchor="middle" font-size="13" font-weight="700">C | ∅</text>
  <defs><marker id="lqAe" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0,0 L0,6 L6,3 z" fill="#0284c7"/></marker></defs>
</svg>

</div>
</div>
</div>

<!--
A singly linked queue must dequeue from the head and enqueue at the tail because deleting at the tail cannot update rear in O(1).
-->

---
<!-- header: '4.2 Linked Stack & Queue' -->

## Two Critical Boundary Cases in Linked Queues

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 💻 Enqueue `addq` (Empty Queue Edge Case)

```c
void addq(Node **front, Node **rear, int val) {
    Node *t = (Node *)malloc(sizeof(Node));
    t->data = val; t->link = NULL;
    if (*front != NULL) (*rear)->link = t;
    else                *front = t; // Case 1: update front too!
    *rear = t;
}
```

</div>
<div class="card">

### 💻 Dequeue `deleteq` (Last Node Edge Case)

```c
int deleteq(Node **front, Node **rear, int *out) {
    if (*front == NULL) return 0;
    Node *t = *front;
    *out = t->data;
    *front = t->link;
    if (*front == NULL) *rear = NULL; // Case 2: reset rear!
    free(t);
    return 1;
}
```

</div>
</div>
<div class="pitfall-card">
<strong>⚠️ Common Lab Pitfall</strong>: When dequeuing the final remaining node, forgetting <code>if (*front == NULL) *rear = NULL;</code> leaves <code>rear</code> as a <strong>Dangling Pointer</strong> to freed memory!
</div>
</div>

<!--
Testing empty-queue insertion and single-element deletion immediately exposes missing front/rear synchronization bugs.
-->

---
<!-- header: '4.3 Reversal & Circular' -->

## 4.3 Classic Algorithm: 3-Pointer In-Place Reversal (`invert`)

<div class="card-deck">
<div class="def-box">
<strong>In-Place List Inversion</strong>: Reverses all node links in <strong><code>O(n)</code> time</strong> and <strong><code>O(1)</code> extra space</strong> by marching three adjacent pointers (<code>trail</code>, <code>middle</code>, <code>lead</code>) down the chain like a caterpillar!
</div>

<div class="two-columns">
<div class="card">

### 💻 Horowitz & Sahni `invert()` (Program 4.16)

```c
Node *invert(Node *lead) {
    Node *middle = NULL, *trail;
    while (lead != NULL) {
        trail = middle;       // 1. trail catches up to middle
        middle = lead;        // 2. middle catches up to lead
        lead = lead->link;    // 3. lead scouts ahead (prevent cut!)
        middle->link = trail; // 4. flip middle's link backward
    }
    return middle; // New head pointer
}
```

</div>
<div class="card">

### 📊 3-Pointer Trace (`10 ➔ 20 ➔ 30 ➔ NULL`)

| Pass | `trail` | `middle` | `lead` | Flip Action |
| :---: | :---: | :---: | :---: | :--- |
| Init | — | `NULL` | `10` | Ready |
| 1 | `NULL` | `10` | `20` | `10->link = NULL` |
| 2 | `10` | `20` | `30` | `20->link = 10` |
| 3 | `20` | `30` | `NULL` | `30->link = 20` |
| Done | — | **`30`** | `NULL` | Returns `30 ➔ 20 ➔ 10` |

</div>
</div>
</div>

<!--
Step 3 (lead = lead->link) must always precede Step 4 (middle->link = trail); otherwise the address of the remaining list is overwritten and lost.
-->

---
<!-- _class: lab-slide -->
<!-- header: '🧪 Reversal Simulator' -->

## 🧪 Interactive Simulator: 3-Pointer List Reversal (`invert`)

<div class="sim-lab" id="ch04-inv-sim">
  <div class="sim-controls">
    <button class="sim-btn primary" id="inv-step-btn">▶ Next Step</button>
    <button class="sim-btn" id="inv-auto-btn">⏯ Auto Play</button>
    <button class="sim-btn" id="inv-reset-btn">↺ Reset</button>
    <a class="sim-btn" href="../../LabDemo/u04_linked_lists/demo/index.html" target="_blank" style="margin-left:auto;text-decoration:none;">🔗 Full Lab 04</a>
  </div>
  <div id="inv-stage" style="display:flex;align-items:center;justify-content:center;gap:8px;min-height:130px;padding:14px;background:#f8fafc;border:1px dashed #cbd5e1;border-radius:10px;font-family:monospace;font-size:18px;flex-wrap:wrap;"></div>
  <div class="sim-status" id="inv-status">👉 Click "▶ Next Step" to watch trail, middle, and lead flip every arrow direction in O(1) space!</div>
</div>

<!--
Step through all 4 passes to visualize how each arrow flips from ➔ to ⬅ without ever losing track of the remaining nodes.
-->

---
<!-- header: '4.3 Reversal & Circular' -->

## Circular Linked Lists & `O(1)` Bulk Erase (`avail` / `cerase`)

<div class="card-deck">
<div class="two-columns">
<div class="card">

### ⭕ Clever Entry Point: Point to `last`, Not `first`!

- The tail node links back to the head node (no `NULL`).
- Keeping a single pointer to **`last`** gives `last->link` as the head:
  - **Insert Front**: `node->link = last->link; last->link = node;` ➔ **`O(1)`**
  - **Insert Rear**: Insert Front, then `last = node;` ➔ **`O(1)`**!
  - **Concatenate Two Circular Lists**: swap their `last->link` ➔ **`O(1)`**!

</div>
<div class="card">

### ♻️ Available Space Pool (`avail`) & `O(1)` `cerase`

- Maintain a free-node pool `avail` instead of repeated `malloc`/`free`.
- Erasing an entire circular list of `n` nodes takes **`O(1)`** (just 3 pointer writes!):

```c
void cerase(Node **ptr) {
    if (*ptr != NULL) {
        Node *temp = (*ptr)->link; // Save head
        (*ptr)->link = avail;      // Tail links to old avail
        avail = temp;              // avail starts at list head
        *ptr = NULL;
    }
}
```

</div>
</div>
</div>

<!--
Pointing to the tail (last) of a circular singly linked list unlocks O(1) insertion at both ends and O(1) list concatenation. Combined with an avail pool, cerase reclaims an entire n-node circular list in constant O(1) time.
-->

---
<!-- header: '4.3 CCQ 2' -->

## 🙋 Concept Check Question (CCQ 2)

<div class="ccq-columns">
<div class="ccq-text ccq-box" data-answer="B" data-explain="Pointing to last gives O(1) access to the head via last->link; both front insertion and rear insertion require only constant-time pointer updates O(1).">

In a Singly Circular Linked List where we maintain **only a single pointer `last` to the tail node**, what are the time complexities of inserting at the **front** and inserting at the **rear**?

- A. Front insertion `O(1)`, rear insertion `O(n)`
- B. Front insertion `O(1)`, rear insertion `O(1)`
- C. Front insertion `O(n)`, rear insertion `O(1)`
- D. Front insertion `O(n)`, rear insertion `O(n)`

</div>
</div>

<!--
By contrast, pointing only to the head node would require O(n) traversal to locate the tail node before updating its wrap-around link.
-->

---
<!-- header: '4.4 Polynomials & Equiv' -->

## 4.4 App 1: Circular Linked Polynomials & Header Nodes

<div class="card-deck">
<div class="def-box">
<strong>Header Node (Dummy Sentinel)</strong>: A dedicated sentinel node at the front of a circular list (with <code>expon = -1</code> for polynomials). Even an empty polynomial retains this node (<code>header->link = header</code>), <strong>eliminating all empty-list edge cases</strong>!
</div>

<div class="two-columns">
<div class="card">

### 🧮 Circular Polynomial Addition `cpadd(a, b)`

- Both polynomials start and terminate at their `expon = -1` header node.
- Advance `a = a->link` and `b = b->link` until both wrap back to `expon == -1`.
- **No trailing tail loops needed**: whichever polynomial finishes first sits at `expon = -1`, which is strictly less than every remaining non-negative exponent of the other!

</div>
<div class="card">

### 💡 Why Superior to Array Polynomials?

- No global `MAX_TERMS` ceiling and no fragmentation across multiple polynomials.
- When a polynomial is no longer needed, **`cerase(&poly)` recycles every node in `O(1)` time** back to `avail`!

</div>
</div>
</div>

<!--
The expon = -1 sentinel header node cleanly unifies empty and non-empty lists and removes the two post-merge cleanup loops required in array padd.
-->

---
<!-- header: '4.4 Polynomials & Equiv' -->

## 4.4 App 2: Equivalence Classes (Section 4.6)

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 🔗 Problem Statement

Given `n` objects `0..n-1` and `m` equivalence pairs `(i ≡ j)` (reflexive, symmetric, transitive—e.g., electrical net connectivity), partition all objects into disjoint **equivalence classes**.

- **Input**: `0≡4, 3≡1, 6≡10, 8≡9, 7≡4, 6≡8, 3≡5, 2≡11, 11≡0`
- **Output Classes**:
  - `{0, 4, 7, 11, 2}`
  - `{1, 3, 5}`
  - `{6, 8, 9, 10}`

</div>
<div class="card">

### ⚡ Two-Phase `O(m + n)` Linked Algorithm

1. **Phase 1 (Build Adjacency Lists, `O(m + n)`)**:
   - Create pointer array `seq[0..n-1]`; for each pair `(i, j)`, prepend `j` to `seq[i]` and prepend `i` to `seq[j]`.
2. **Phase 2 (Traverse & Emit Classes, `O(m + n)`)**:
   - Scan `i = 0..n-1`; if `out[i]` is unprinted, print `i` and explore all reachable nodes via a **linked stack** (the direct precursor to Ch06 Graph **Adjacency Lists**!).

</div>
</div>
</div>

<!--
Representing sparse equivalence pairs with an array of linked lists avoids an O(n²) boolean matrix and runs in optimal O(m + n) time and space.
-->

---
<!-- header: '4.5 Doubly Linked Lists' -->

## 4.5 Doubly Linked Lists (`llink` & `rlink`)

<div class="card-deck">
<div class="def-box">
<strong>Doubly Linked List</strong>: Each node contains two pointers—<code>llink</code> (previous) and <code>rlink</code> (next)—enabling <strong>bidirectional traversal</strong> and <strong><code>O(1)</code> self-deletion given only node pointer <code>x</code></strong>!
</div>

<div class="two-columns-64">
<div class="card">

### 🧱 C Struct & Core Invariant

```c
typedef struct DNode {
    struct DNode *llink;
    int data;
    struct DNode *rlink;
} DNode;
```
- **Invariant (for any valid node `p`)**:
  <code>p == p->llink->rlink == p->rlink->llink</code>
- With a circular Header Node, an empty list satisfies `head->llink == head && head->rlink == head`!

</div>
<div class="card" style="display:flex;flex-direction:column;justify-content:center;align-items:center;">
<svg class="diagram-svg" viewBox="0 0 360 135" width="100%" height="130" role="img" aria-label="Doubly Linked List Diagram">
  <rect x="14" y="42" width="88" height="46" rx="7" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>
  <text x="58" y="70" text-anchor="middle" font-size="13" font-weight="800" fill="#92400e">Header</text>
  <rect x="136" y="42" width="88" height="46" rx="7" fill="#eef2ff" stroke="#4f46e5" stroke-width="2"/>
  <text x="180" y="70" text-anchor="middle" font-size="14" font-weight="700" fill="#1e1b4b">10</text>
  <rect x="258" y="42" width="88" height="46" rx="7" fill="#eef2ff" stroke="#4f46e5" stroke-width="2"/>
  <text x="302" y="70" text-anchor="middle" font-size="14" font-weight="700" fill="#1e1b4b">20</text>
  <path d="M 102 54 L 132 54" stroke="#4f46e5" stroke-width="2" marker-end="url(#dlRe)"/>
  <path d="M 136 76 L 106 76" stroke="#16a34a" stroke-width="2" marker-end="url(#dlLe)"/>
  <path d="M 224 54 L 254 54" stroke="#4f46e5" stroke-width="2" marker-end="url(#dlRe)"/>
  <path d="M 258 76 L 228 76" stroke="#16a34a" stroke-width="2" marker-end="url(#dlLe)"/>
  <path d="M 302 42 C 302 10, 58 10, 58 38" fill="none" stroke="#4f46e5" stroke-width="1.6" stroke-dasharray="4,3" marker-end="url(#dlRe)"/>
  <path d="M 58 88 C 58 122, 302 122, 302 92" fill="none" stroke="#16a34a" stroke-width="1.6" stroke-dasharray="4,3" marker-end="url(#dlLe)"/>
  <defs>
    <marker id="dlRe" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0,0 L0,6 L6,3 z" fill="#4f46e5"/></marker>
    <marker id="dlLe" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0,0 L0,6 L6,3 z" fill="#16a34a"/></marker>
  </defs>
</svg>
</div>
</div>
</div>

<!--
Circular doubly linked lists with a header node power Linux kernel's list_head, C++ std::list, and LRU Caches because every insert and delete runs in O(1) with zero NULL checks.
-->

---
<!-- header: '4.5 Doubly Linked Lists' -->

## Doubly Linked List: `dinsert` & `ddelete` in C

<div class="card-deck">
<div class="two-columns">
<div class="card">

### ➕ Insert `newnode` Right of `node` (4 Pointer Writes)

```c
void dinsert(DNode *node, DNode *newnode) {
    newnode->llink = node;          // 1. new left -> node
    newnode->rlink = node->rlink;   // 2. new right -> old next
    node->rlink->llink = newnode;   // 3. old next left -> new
    node->rlink = newnode;          // 4. node right -> new
}
```
- Still follows the golden rule: **overwrite `node->rlink` last**!

</div>
<div class="card">

### 🗑️ Delete `deleted` Node (Only 2 Pointer Writes!)

```c
void ddelete(DNode *head, DNode *deleted) {
    if (deleted == head) return; // Never delete header!
    deleted->llink->rlink = deleted->rlink;
    deleted->rlink->llink = deleted->llink;
    free(deleted);
}
```
- Strictly **`O(1)`** with no predecessor search needed!

</div>
</div>
</div>

<!--
This O(1) deletion capability is what enables LRU Caches (Hash Table + Doubly Linked List) to evict and promote entries in constant time.
-->

---
<!-- _class: lab-slide -->
<!-- header: '🧪 Doubly Playlist Lab' -->

## 🧪 Interactive Simulator: Music Playlist (Circular Doubly Linked List)

<div class="sim-lab" id="ch04-dll-sim">
  <div class="sim-controls">
    <button class="sim-btn primary" id="dll-prev-btn">⏮ Prev (llink)</button>
    <button class="sim-btn primary" id="dll-next-btn">⏭ Next (rlink)</button>
    <button class="sim-btn" id="dll-add-btn">➕ Insert After (dinsert)</button>
    <button class="sim-btn" id="dll-del-btn">🗑️ Remove Current (ddelete O(1))</button>
    <a class="sim-btn" href="../../LabDemo/u04_linked_lists/demo/index.html" target="_blank" style="margin-left:auto;text-decoration:none;">🔗 Full Lab 04</a>
  </div>
  <div id="dll-stage" style="display:flex;align-items:center;justify-content:center;gap:8px;flex-wrap:wrap;min-height:110px;padding:12px;background:#f8fafc;border:1px dashed #cbd5e1;border-radius:10px;font-size:17px;"></div>
  <div class="sim-status" id="dll-status">👉 Experience a real-world circular doubly linked playlist: loop Prev/Next and insert or remove tracks in O(1)!</div>
</div>

<!--
Looping music playlists naturally map to circular doubly linked lists: Prev follows llink, Next follows rlink, and removing the current track runs in O(1).
-->

---
<!-- header: '4.5 CCQ 3' -->

## 🙋 Concept Check Question (CCQ 3)

<div class="ccq-columns">
<div class="ccq-text ccq-box" data-answer="C" data-explain="A singly linked list must scan from head in O(n) to find x's predecessor; a doubly linked list accesses x->llink directly in O(1).">

Given only a pointer `x` to an interior node (without a predecessor pointer), what are the standard time complexities to delete `x` from a **Singly Linked List** vs. a **Doubly Linked List**?

- A. Singly Linked List `O(1)`, Doubly Linked List `O(1)`
- B. Singly Linked List `O(1)`, Doubly Linked List `O(n)`
- C. Singly Linked List `O(n)`, Doubly Linked List `O(1)`
- D. Singly Linked List `O(n)`, Doubly Linked List `O(n)`

</div>
</div>

<!--
Paying one extra pointer per node (llink) buys O(1) arbitrary-node deletion.
-->

---
<!-- header: '4.5 CCQ 4' -->

## 🙋 Concept Check Question (CCQ 4)

<div class="ccq-columns">
<div class="ccq-text ccq-box" data-answer="A" data-explain="Reading cur->link after free(cur) is a Use-After-Free undefined behavior bug. Always save Node *next = cur->link; before calling free(cur).">

Which C loop safely frees every node of a singly linked list without memory-safety bugs?

- A. Save `Node *next = cur->link;`, call `free(cur);`, then set `cur = next;`
- B. Call `free(cur);` first, then advance with `cur = cur->link;`
- C. Call `free(head); head = NULL;` once and let the runtime free the chain
- D. Simply set `head = NULL;` so C's garbage collector reclaims the nodes

</div>
</div>

<!--
Always back up the successor pointer before freeing the current node.
-->

---
<!-- header: 'Summary' -->

## Ch04 Summary & Lab 04 Check-off Preview

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 📋 Key Linked Variants & Complexities

| Variant / Algorithm | Key Property | Complexity |
| :--- | :--- | :---: |
| Singly Linked List | `O(1)` insert/del w/ prev; `O(n)` access | `O(1)` / `O(n)` |
| Linked Stack / Queue | Head Push/Pop; Head Deq / Tail Enq | All `O(1)` |
| 3-Pointer `invert` | `trail`, `middle`, `lead` in-place flip | `O(n)` time, `O(1)` space |
| Circular (`last` + `cerase`) | Front/Rear insert & bulk reclaim to `avail` | **`O(1)`** |
| Doubly Linked (`ddelete`) | Delete node `x` without predecessor scan | **`O(1)`** |

</div>
<div class="card">

### 💻 This Week's 2-Hour Check-off Lab (Lab 04)

- **Interactive Web App**: `LabDemo/u04_linked_lists/demo/index.html` (Circular Doubly Music Playlist + Singly List Visualizer)
- **C Check-off Tasks (Pass all tests to leave)**:
  1. `list_invert(Node *head)`: 3-pointer `O(1)` space reversal.
  2. `list_merge_sorted(Node *a, Node *b)`: merge two sorted singly lists.
  3. `dinsert` / `ddelete`: circular doubly linked insert & `O(1)` delete.
  - Verify: `make -C LabDemo/u04_linked_lists test`

</div>
</div>
</div>

<!--
With dynamic linear pointer structures mastered, Chapter 5 extends one link into left/right child pointers to introduce Trees, Heaps, and Binary Search Trees!
-->

---
<!-- _class: quiz-slide -->
<!-- header: '📝 10-Q Quiz' -->

## 📝 Ch04 Self-Assessment: 10-Question Quiz (Auto-Graded)

<div class="chapter-quiz" data-quiz-id="ds-ch04-en">
<script type="application/json" class="cq-data">
[
  {"q":"1. What are the time complexities of random access (reading the k-th item) in an Array vs. a Singly Linked List?","opts":["A. Array O(1), Singly Linked List O(n)","B. Array O(n), Singly Linked List O(1)","C. Both Array and Singly Linked List are O(1)","D. Array O(log n), Singly Linked List O(n)"],"ans":0,"exp":"Arrays compute addresses in O(1); singly linked lists traverse sequentially in O(n)."},
  {"q":"2. What is the correct order of pointer assignments to insert temp after node p in a singly linked list?","opts":["A. First p->link = temp; then temp->link = p->link;","B. First temp->link = p->link; then p->link = temp;","C. First temp->link = p; then p->link = NULL;","D. Either order produces the exact same linked list"],"ans":1,"exp":"Attach temp->link to the successor before overwriting p->link so the tail is never lost."},
  {"q":"3. Why must a singly linked queue delete from front (head) and insert at rear (tail)?","opts":["A. Because inserting at the head cannot be done in O(1)","B. Because deleting at the tail cannot update rear to its predecessor in O(1)","C. Because C requires malloc nodes to attach only at the tail","D. Because inserting at head turns the queue into a LIFO stack"],"ans":1,"exp":"Tail insertion is O(1), but tail deletion in a singly linked list requires O(n) to find the previous node."},
  {"q":"4. When dequeuing the last remaining node from a linked queue (setting front = NULL), what else is required?","opts":["A. Set rear = NULL to prevent rear from becoming a dangling pointer","B. Decrement rear by 1 to point to the previous memory address","C. Immediately allocate an empty header node at front","D. Nothing else; rear automatically resets on the next enqueue"],"ans":0,"exp":"Leaving rear pointing to the freed node creates a dangling pointer bug."},
  {"q":"5. What are the time and extra space complexities of 3-pointer in-place reversal invert(lead)?","opts":["A. Time O(n²), extra space O(1)","B. Time O(n), extra space O(n)","C. Time O(n), extra space O(1)","D. Time O(log n), extra space O(1)"],"ans":2,"exp":"invert flips all n pointers in a single pass using only 3 local pointers: O(n) time, O(1) space."},
  {"q":"6. What is the time complexity of cerase(&ptr) reclaiming an n-node circular list into the avail pool?","opts":["A. O(1) constant time","B. O(log n) logarithmic time","C. O(n) linear time","D. O(n²) quadratic time"],"ans":0,"exp":"cerase splices the entire circular chain onto avail in just 3 pointer updates—strictly O(1)."},
  {"q":"7. Why do circular linked polynomials place an expon = -1 Header Node at the front?","opts":["A. To reduce polynomial addition from O(m+n) to O(1)","B. To unify empty/non-empty lists and act as a sentinel removing tail loops","C. To cap every polynomial at a maximum of 100 terms","D. To allow adding unsorted exponent sequences directly"],"ans":1,"exp":"The expon = -1 sentinel eliminates empty-list checks and terminates the merge cleanly in one loop."},
  {"q":"8. For any valid node p in a circular doubly linked list, which pointer identity always holds?","opts":["A. p->llink == p->rlink always holds","B. p->llink->rlink == p and p->rlink->llink == p","C. p->llink == NULL and p->rlink == NULL","D. p->rlink->rlink == p always holds"],"ans":1,"exp":"Stepping left then right (or right then left) always returns to node p."},
  {"q":"9. How many pointer links must be updated in ddelete(head, x) to remove a non-header node x?","opts":["A. 1 pointer link","B. 2 pointer links (x->llink->rlink and x->rlink->llink)","C. 4 pointer links plus a full head-to-tail scan","D. n pointer links to shift remaining nodes"],"ans":1,"exp":"Only the predecessor's rlink and successor's llink are updated before freeing x."},
  {"q":"10. What is the total time complexity of the linked Equivalence Classes algorithm for n objects and m pairs?","opts":["A. O(m + n)","B. O(m × n)","C. O(n²)","D. O(m log n)"],"ans":0,"exp":"Building adjacency lists takes O(m + n) and traversing all nodes/edges once takes O(m + n)."}
]
</script>
</div>

<!--
This 10-question quiz covers array vs. list access, insertion order, linked queue orientation and edge cases, 3-pointer invert, O(1) cerase, polynomial sentinel header nodes, doubly linked invariants, ddelete pointer count, and equivalence classes complexity.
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

    var invSim = document.getElementById('ch04-inv-sim');
    if (invSim && !invSim.dataset.ready) {
      invSim.dataset.ready = 'true';
      var vals = [10, 20, 30, 40];
      var iSteps = [
        { flipped: 0, trail: -1, mid: -1, lead: 0, msg: 'Initial: middle = NULL, lead = 10. Ready to invert 10 ➔ 20 ➔ 30 ➔ 40.' },
        { flipped: 1, trail: -1, mid: 0, lead: 1, msg: 'Pass 1: trail=NULL, middle=10, lead=20 ➔ flip 10->link = NULL!' },
        { flipped: 2, trail: 0, mid: 1, lead: 2, msg: 'Pass 2: trail=10, middle=20, lead=30 ➔ flip 20->link = 10!' },
        { flipped: 3, trail: 1, mid: 2, lead: 3, msg: 'Pass 3: trail=20, middle=30, lead=40 ➔ flip 30->link = 20!' },
        { flipped: 4, trail: 2, mid: 3, lead: 4, msg: '🎉 Pass 4: trail=30, middle=40, lead=NULL ➔ flip 40->link = 30, return new head 40!' }
      ];
      var iIdx = 0, iTimer = null;
      function renderInv() {
        var st = iSteps[iIdx], html = '<span style="color:#64748b;font-weight:700;">NULL</span>';
        for (var k = 0; k < vals.length; k++) {
          var arr = (k < st.flipped) ? '<span style="color:#16a34a;font-weight:900;">⬅</span>' : (k === 0 ? '<span style="color:#cbd5e1;">·</span>' : '<span style="color:#4f46e5;font-weight:900;">➔</span>');
          if (k === 0 && st.flipped === 0) arr = '';
          var tags = [];
          if (st.trail === k) tags.push('<span style="color:#0284c7;">trail</span>');
          if (st.mid === k) tags.push('<span style="color:#dc2626;">mid</span>');
          if (st.lead === k) tags.push('<span style="color:#d97706;">lead</span>');
          var bg = (st.mid === k) ? '#dcfce7' : (st.lead === k ? '#fef3c7' : '#eef2ff');
          html += arr + '<div style="display:flex;flex-direction:column;align-items:center;"><div style="padding:10px 18px;border-radius:8px;border:2px solid #4f46e5;background:'+bg+';font-weight:800;">'+vals[k]+'</div><div style="font-size:13px;height:18px;font-weight:800;">'+tags.join('/')+'</div></div>';
        }
        html += (st.flipped < vals.length ? '<span style="color:#4f46e5;font-weight:900;">➔</span><span style="color:#64748b;font-weight:700;">NULL</span>' : '');
        document.getElementById('inv-stage').innerHTML = html;
        document.getElementById('inv-status').textContent = '[Step ' + iIdx + '/' + (iSteps.length - 1) + '] ' + st.msg;
      }
      renderInv();
      document.getElementById('inv-step-btn').addEventListener('click', function() { if (iIdx < iSteps.length - 1) { iIdx++; renderInv(); } });
      document.getElementById('inv-reset-btn').addEventListener('click', function() { if (iTimer) { clearInterval(iTimer); iTimer = null; } iIdx = 0; renderInv(); });
      document.getElementById('inv-auto-btn').addEventListener('click', function() {
        if (iTimer) { clearInterval(iTimer); iTimer = null; return; }
        iTimer = setInterval(function() { if (iIdx < iSteps.length - 1) { iIdx++; renderInv(); } else { clearInterval(iTimer); iTimer = null; } }, 900);
      });
    }

    var dllSim = document.getElementById('ch04-dll-sim');
    if (dllSim && !dllSim.dataset.ready) {
      dllSim.dataset.ready = 'true';
      var songs = ['🎵 Track 1', '🎵 Track 2', '🎵 Track 3', '🎵 Track 4'];
      var curSong = 0, nextTrackNum = 5;
      function renderDll(msg) {
        var stage = document.getElementById('dll-stage');
        if (!songs.length) { stage.innerHTML = '<span style="color:#64748b;">Playlist empty (Header Node only)</span>'; }
        else {
          stage.innerHTML = '<span style="color:#d97706;font-weight:800;">[Header] ⇄</span> ' + songs.map(function(s, i) {
            var active = (i === curSong);
            return '<span style="padding:8px 14px;border-radius:8px;font-weight:700;border:2px solid '+(active?'#16a34a':'#818cf8')+';background:'+(active?'#dcfce7':'#fff')+';color:'+(active?'#14532d':'#1e1b4b')+';">' + (active?'▶ ':'') + s + '</span>';
          }).join(' <span style="color:#4f46e5;font-weight:800;">⇄</span> ') + ' <span style="color:#d97706;font-weight:800;">⇄ [Header]</span>';
        }
        if (msg) document.getElementById('dll-status').textContent = msg;
      }
      renderDll();
      document.getElementById('dll-prev-btn').addEventListener('click', function() { if (!songs.length) return; curSong = (curSong - 1 + songs.length) % songs.length; renderDll('⏮ Follow llink left: Now playing ' + songs[curSong]); });
      document.getElementById('dll-next-btn').addEventListener('click', function() { if (!songs.length) return; curSong = (curSong + 1) % songs.length; renderDll('⏭ Follow rlink right: Now playing ' + songs[curSong]); });
      document.getElementById('dll-add-btn').addEventListener('click', function() {
        var name = '🎵 Track ' + (nextTrackNum++);
        if (!songs.length) { songs.push(name); curSong = 0; } else { songs.splice(curSong + 1, 0, name); }
        renderDll('➕ dinsert: Inserted ' + name + ' after current track in O(1) (4 pointer writes)!');
      });
      document.getElementById('dll-del-btn').addEventListener('click', function() {
        if (!songs.length) { renderDll('⚠️ Empty list—cannot delete Header Node!'); return; }
        var removed = songs.splice(curSong, 1)[0];
        if (curSong >= songs.length) curSong = Math.max(0, songs.length - 1);
        renderDll('🗑️ ddelete: Removed ' + removed + ' in O(1) (2 pointer writes, no scan)!');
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
