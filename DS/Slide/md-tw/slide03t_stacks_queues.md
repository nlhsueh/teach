---
marp: true
theme: ds-theme
_class: lead
paginate: true
html: true
header: 'Ch03 堆疊與佇列'
footer: '[nlh·teach](https://nlhsueh.github.io/teach/) · [資料結構 (DS)](../../index.html) <span class="footer-nav-group"><a class="footer-ch-nav" href="slide02t_arrays.html" title="上一章：Ch02 陣列與結構" aria-label="上一章：Ch02 陣列與結構">‹</a><a class="footer-ch-nav" href="slide04t_linked_lists.html" title="下一章：Ch04 鏈結串列" aria-label="下一章：Ch04 鏈結串列">›</a></span>'
---

# Ch03 堆疊與佇列

### Stacks, Circular Queues, Mazes & Expression Evaluation

逢甲大學 資訊工程學系 ｜ 薛念林 教授 (Prof. Nien-Lin Hsueh)

> 「限制存取的自由，反而換來極致的秩序與效率——堆疊（LIFO）驅動函式呼叫、回溯探索與編譯器解析；佇列（FIFO）則支撐作業系統排程與廣度優先搜尋。」

<!--
本章對應 Horowitz & Sahni《Fundamentals of Data Structures in C (2nd Ed.)》第三章。堆疊（Stack）與佇列（Queue）是兩種最具代表性的受限線性有序串列（Restricted Ordered Lists）。課程先建立兩者的 ADT 規格與陣列實作細節（含動態倍增擴容與環狀佇列取模技巧），再透過兩個經典實務應用——「迷宮回溯探索（Mazing Problem）」與「中序轉後序及運算式求值（Infix ➔ Postfix Evaluation）」——展現堆疊在系統軟體與演算法中的核心威力，最後探討如何在單一陣列中共用多重堆疊。
-->

---
<!-- _class: outline-slide -->
<!-- header: '重點導讀' -->

## 本章重點導讀 (Outline)

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 🗺️ 核心章節與學習路徑

- [**3.1 堆疊 ADT 與動態倍增陣列實作**](#3)
  LIFO 原則、基本運算與 `realloc` 均攤 `O(1)`
- [**3.2 佇列 ADT 與環狀佇列 (Circular Queue)**](#6)
  解決假性溢位、取模運算與犧牲一格判滿法
- [**3.3 經典應用一：迷宮探索與回溯 (Maze)**](#10)
  八方位位移表、堆疊回溯與互動迷宮模擬器
- [**3.4 經典應用二：中序轉後序與運算式求值**](#12)
  `isp` / `icp` 優先權表、RPN 求值與互動模擬器
- [**3.5 單一陣列共用多重堆疊與佇列**](#17)
  雙堆疊對向配置與 `m` 堆疊動態邊界移位

</div>
<div class="card">

### 🎯 學習目標與課堂互動檢核

- <strong>精通 LIFO / FIFO 底層實作</strong>：能實作零假溢位的環狀佇列，並掌握 <code>front == rear</code> 與 <code>(rear + 1) % MAX == front</code> 判別式。
- <strong>熟練堆疊回溯與編譯解析</strong>：能追蹤迷宮堆疊路徑，並手算任意中序運算式的後序轉換（含括號與優先權）。
- <strong>理解真實軟體應用</strong>：透過 Lab 03 體會雙堆疊 Undo/Redo 編輯器、迷宮探索與後序計算機。
- <strong>互動與評量</strong>：
  - 隨堂測驗：[CCQ 1](#5) ｜ [CCQ 2](#9) ｜ [CCQ 3](#16) ｜ [CCQ 4](#18)
  - 互動模擬：[迷宮堆疊模擬](#11) ｜ [中序轉後序模擬](#15)
  - 章末評量：[觀念總整理](#19) ｜ [10 題自動計分測驗](#20)

</div>
</div>
</div>

<!--
本章五個小節將抽象 ADT 直接對應至系統實作與經典演算法：3.1 建立堆疊與均攤擴容觀念；3.2 解決線性佇列空間浪費並引出環狀佇列；3.3 以堆疊取代遞迴解決迷宮探索；3.4 深入編譯器運算式轉換與求值；3.5 探討記憶體極限下的多重堆疊共享策略。
-->

---
<!-- header: '3.1 堆疊 ADT' -->

## 3.1 堆疊 ADT (Stack) 與 LIFO 運作原理

<div class="card-deck">
<div class="def-box">
<strong>堆疊（Stack ADT）</strong>：一種有序串列，其所有插入（<code>Push</code>）與刪除（<code>Pop</code>）皆嚴格限制在稱作<strong>頂端（Top）</strong>的同一端進行，符合<strong>後進先出（LIFO: Last-In-First-Out）</strong>原則。
</div>

<div class="two-columns-64">
<div class="card">

### ⚙️ 核心運算與真實應用場景

- **基本運算（皆為 `O(1)`）**：`Push(S, item)`、`Pop(S)`、`Peek/Top(S)`、`IsEmpty(S)`、`IsFull(S)`。
- **系統與軟體經典應用**：
  - **函式呼叫堆疊（Call Stack）**：保存區域變數與回傳位址，支撐遞迴執行。
  - **編輯器 Undo / Redo**：以雙堆疊保存操作歷史。
  - **瀏覽器上一頁**、**括號匹配檢核**與**運算式求值**。

</div>
<div class="card" style="display:flex;flex-direction:column;justify-content:center;align-items:center;">
<svg class="diagram-svg" viewBox="0 0 340 205" width="100%" height="195" role="img" aria-label="Stack LIFO Diagram">
  <path d="M 110 38 L 110 182 L 230 182 L 230 38" fill="none" stroke="#312e81" stroke-width="3.5"/>
  <rect x="116" y="142" width="108" height="34" rx="5" fill="#e0e7ff" stroke="#4f46e5"/><text x="170" y="165" text-anchor="middle" font-size="15" font-weight="700" fill="#1e1b4b">A [0]</text>
  <rect x="116" y="102" width="108" height="34" rx="5" fill="#e0e7ff" stroke="#4f46e5"/><text x="170" y="125" text-anchor="middle" font-size="15" font-weight="700" fill="#1e1b4b">B [1]</text>
  <rect x="116" y="62" width="108" height="34" rx="5" fill="#c7d2fe" stroke="#4f46e5" stroke-width="2"/><text x="170" y="85" text-anchor="middle" font-size="15" font-weight="800" fill="#1e1b4b">C [2]</text>
  <text x="52" y="84" text-anchor="middle" font-size="14" font-weight="800" fill="#dc2626">top = 2 ➔</text>
  <path d="M 140 16 Q 155 44 155 56" fill="none" stroke="#16a34a" stroke-width="2.5" marker-end="url(#sPush)"/>
  <text x="108" y="22" font-size="13" font-weight="700" fill="#166534">Push</text>
  <path d="M 188 56 Q 192 32 218 16" fill="none" stroke="#ea580c" stroke-width="2.5" marker-end="url(#sPop)"/>
  <text x="225" y="22" font-size="13" font-weight="700" fill="#9a3412">Pop</text>
  <defs>
    <marker id="sPush" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto"><path d="M0,0 L0,6 L6,3 z" fill="#16a34a"/></marker>
    <marker id="sPop" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto"><path d="M0,0 L0,6 L6,3 z" fill="#ea580c"/></marker>
  </defs>
</svg>
</div>
</div>
</div>

<!--
在陣列實作中，Horowitz & Sahni 將空堆疊初始化為 top = -1。每次 Push 先遞增 top 再寫入 stack[++top] = item；每次 Pop 先回傳元素再遞減 return stack[top--]。執行前必須分別檢查 Stack Overflow（top >= capacity - 1）與 Stack Underflow（top == -1）。
-->

---
<!-- header: '3.1 堆疊 ADT' -->

## 動態倍增陣列堆疊：為何均攤時間為 `O(1)`？

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 💻 `realloc` 容量倍增（Horowitz & Sahni 3.2）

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

### 📊 擴容策略比較（連續 `Push` `n` 次總成本）

| 擴容策略 | 每次複製成本 | `n` 次 `Push` 總時間 | 單次均攤 |
| :--- | :--- | :---: | :---: |
| **每次固定加 1** | `1 + 2 + ... + n` | <strong><code>O(n<sup>2</sup>)</code></strong> ❌ | `O(n)` |
| **每次容量倍增 ×2** | `1 + 2 + 4 + ... + n < 2n` | **`O(n)`** ✅ | **`O(1)`** |

- 雖然單次觸發 `stackFull` 的最壞時間為 `O(n)`，但因兩次倍增之間至少有 `n/2` 次 `O(1)` 插入，均攤（Amortized）成本嚴格為 **`O(1)`**！

</div>
</div>
</div>

<!--
動態陣列倍增策略（Array Doubling）是 Java ArrayList、C++ std::vector 與 Python list 共同採用的核心工程原則。透過幾何級數求和 1 + 2 + 4 + ... + 2^k = 2^(k+1) - 1 < 2n，可嚴謹證明連續 n 次插入的複製總次數不超過 2n，因此平均每次插入僅需常數時間 O(1)。
-->

---
<!-- header: '3.1 CCQ 1' -->

## 🙋 概念核對問答 (CCQ 1)

<div class="ccq-columns">
<div class="ccq-text ccq-box" data-answer="C" data-explain="若先輸出 3，代表 1 與 2 必已依序推入堆疊且 2 在 1 上方；接下來 2 必須先於 1 彈出，絕不可能在 2 尚未彈出前就先輸出 1，故 3, 1, 2, 4 為不可能的序列。">

若整數 `1, 2, 3, 4` 依此順序進入一個初始為空的堆疊（期間可穿插任意合法的 `Pop` 操作），下列哪一個輸出序列是**不可能**產生的？

- A. 輸出序列為 `1, 2, 3, 4`（每推入一個立即彈出）
- B. 輸出序列為 `2, 4, 3, 1`（穿插推入與彈出操作）
- C. 輸出序列為 `3, 1, 2, 4`（先彈出 `3` 再依序彈出 `1, 2`）
- D. 輸出序列為 `4, 3, 2, 1`（全部推入後再依序彈出）

</div>
</div>

<!--
堆疊輸出序列判斷法則（Catalan Number 應用）：對於序列中任意三個數 a < b < c，若最大的 c 最先輸出，則剩餘的 b 必須在 a 之前輸出（絕不可出現 c ... a ... b 的子序列）。n 個元素的合法堆疊輸出序列總數為第 n 個卡特蘭數 C_n = (1/(n+1))·C(2n, n)。
-->

---
<!-- header: '3.2 佇列與環狀佇列' -->

## 3.2 佇列 ADT (Queue) 與線性陣列的「假性溢位」

<div class="card-deck">
<div class="def-box">
<strong>佇列（Queue ADT）</strong>：一種有序串列，所有插入（<code>Enqueue / addq</code>）嚴格在<strong>尾端（Rear）</strong>進行，所有刪除（<code>Dequeue / deleteq</code>）嚴格在<strong>前端（Front）</strong>進行，符合<strong>先進先出（FIFO: First-In-First-Out）</strong>原則。
</div>

<div class="two-columns">
<div class="card">

### ⚠️ 線性陣列佇列的致命缺陷

- 初始 `front = rear = -1`；每次 `addq` 讓 `rear++`，每次 `deleteq` 讓 `front++`。
- 經過數次進出後，會出現 **`rear == MAX - 1`** 但前方索引 `0..front` 全是空位的<strong>「假性溢位（False Overflow）」</strong>！
- 若每次滿就整體左移搬移資料，最壞單次操作退化為 **`O(n)`**！

</div>
<div class="card" style="display:flex;flex-direction:column;justify-content:center;align-items:center;">
<svg class="diagram-svg" viewBox="0 0 360 140" width="100%" height="135" role="img" aria-label="Linear Queue False Overflow">
  <text x="180" y="20" text-anchor="middle" font-size="13" font-weight="700" fill="#9a3412">假性溢位：前方全空，rear 卻已撞牆！</text>
  <g transform="translate(20,38)" font-size="13" font-weight="700" text-anchor="middle">
    <rect x="0" y="0" width="52" height="44" fill="#f1f5f9" stroke="#94a3b8" stroke-dasharray="4,2"/><text x="26" y="27" fill="#94a3b8">空</text>
    <rect x="52" y="0" width="52" height="44" fill="#f1f5f9" stroke="#94a3b8" stroke-dasharray="4,2"/><text x="78" y="27" fill="#94a3b8">空</text>
    <rect x="104" y="0" width="52" height="44" fill="#f1f5f9" stroke="#94a3b8" stroke-dasharray="4,2"/><text x="130" y="27" fill="#94a3b8">空</text>
    <rect x="156" y="0" width="52" height="44" fill="#eef2ff" stroke="#4f46e5"/><text x="182" y="27" fill="#1e1b4b">D</text>
    <rect x="208" y="0" width="52" height="44" fill="#eef2ff" stroke="#4f46e5"/><text x="234" y="27" fill="#1e1b4b">E</text>
    <rect x="260" y="0" width="52" height="44" fill="#fee2e2" stroke="#dc2626" stroke-width="2"/><text x="286" y="27" fill="#991b1b">F</text>
  </g>
  <text x="150" y="106" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0284c7">↑ front=2</text>
  <text x="306" y="106" text-anchor="middle" font-size="12.5" font-weight="700" fill="#dc2626">↑ rear=5 (滿!)</text>
</svg>
</div>
</div>
</div>

<!--
線性陣列佇列隨著前端不斷 deleteq 往右推進，前端遺留的空位永遠無法回收再利用，導致空間明明還有一半卻無法 addq。解決此問題的標準解法就是將陣列首尾相連，形成「環狀佇列（Circular Queue）」。
-->

---
<!-- header: '3.2 佇列與環狀佇列' -->

## 環狀佇列 (Circular Queue) 與「犧牲一格」判滿法

<div class="card-deck">
<div class="def-box">
<strong>環狀佇列（Circular Queue）</strong>：將長度為 <code>MAX</code> 的一維陣列視為環狀圓圈，索引前進一律採<strong>取模運算（Modulo）</strong>：<code>rear = (rear + 1) % MAX</code>、<code>front = (front + 1) % MAX</code>，使 <code>addq</code> 與 <code>deleteq</code> 皆維持嚴格 <strong><code>O(1)</code></strong>！
</div>

<div class="two-columns-64">
<div class="card">

### 🔑 為何必須犧牲 1 格？（Horowitz & Sahni 規範）

- 若允許裝滿全部 `MAX` 格，則「全空」與「全滿」時都會出現 `front == rear`，無法分辨！
- **解法**：永遠保留 **`front` 所在那一格不放資料**（最多存放 **`MAX - 1`** 個元素）：
  - **佇列為空（Empty）**：<code>front == rear</code>
  - **佇列已滿（Full）**：<code>(rear + 1) % MAX == front</code>
  - **目前元素個數**：<code>(rear - front + MAX) % MAX</code>

</div>
<div class="card" style="display:flex;flex-direction:column;justify-content:center;align-items:center;">
<svg class="diagram-svg" viewBox="0 0 280 215" width="100%" height="205" role="img" aria-label="Circular Queue Ring Diagram">
  <circle cx="140" cy="108" r="76" fill="none" stroke="#cbd5e1" stroke-width="26"/>
  <circle cx="140" cy="108" r="76" fill="none" stroke="#6366f1" stroke-width="26" stroke-dasharray="190 290" stroke-dashoffset="-60"/>
  <circle cx="140" cy="108" r="63" fill="#ffffff"/>
  <text x="140" y="102" text-anchor="middle" font-size="13" font-weight="800" fill="#312e81">MAX = 6</text>
  <text x="140" y="122" text-anchor="middle" font-size="12" fill="#475569">最多存 5 個</text>
  <g font-size="12" font-weight="800" text-anchor="middle">
    <circle cx="140" cy="32" r="14" fill="#fee2e2" stroke="#dc2626"/><text x="140" y="36" fill="#991b1b">0</text>
    <circle cx="206" cy="70" r="14" fill="#e0e7ff" stroke="#4f46e5"/><text x="206" y="74" fill="#1e1b4b">1</text>
    <circle cx="206" cy="146" r="14" fill="#e0e7ff" stroke="#4f46e5"/><text x="206" y="150" fill="#1e1b4b">2</text>
    <circle cx="140" cy="184" r="14" fill="#e0e7ff" stroke="#4f46e5"/><text x="140" y="188" fill="#1e1b4b">3</text>
    <circle cx="74" cy="146" r="14" fill="#f1f5f9" stroke="#64748b"/><text x="74" y="150" fill="#475569">4</text>
    <circle cx="74" cy="70" r="14" fill="#f1f5f9" stroke="#64748b"/><text x="74" y="74" fill="#475569">5</text>
  </g>
  <text x="140" y="13" text-anchor="middle" font-size="12" font-weight="800" fill="#dc2626">front=0 (保留空位)</text>
  <text x="140" y="210" text-anchor="middle" font-size="12" font-weight="800" fill="#166534">rear=3 (最後元素)</text>
</svg>
</div>
</div>
</div>

<!--
環狀佇列也可以透過額外維護一個整數變數 count（記錄目前元素個數）或布林旗標 isLastOpAdd 來使用全部 MAX 個槽位；然而 Horowitz & Sahni 採用「犧牲一格」的做法，好處是無需在每次進出都維護額外狀態變數，程式碼更精簡且不易出錯。
-->

---
<!-- header: '3.2 佇列與環狀佇列' -->

## 環狀佇列 C 實作 (`addq` / `deleteq`)

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 💻 入隊 `addq` 與出隊 `deleteq`

```c
typedef struct {
    int data[MAX_Q];
    int front, rear; // 初始皆為 0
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

### 🔄 動態環狀佇列倍增擴容的關鍵陷阱

- 當環狀佇列滿了需要 `realloc` 成 `2 × capacity` 時，**不可直接呼叫 `realloc` 就結束**！
- **原因**：若原資料已發生**環繞（Wrap-around，即 `rear < front`）**，直接擴大陣列會在資料中間裂開一道空白鴻溝！
- **正確做法（Horowitz & Sahni Program 3.10）**：配置新陣列 `newQueue`，分兩段複製：
  1. 先複製 `queue[start .. capacity - 1]` 至 `newQueue[0 ..]`
  2. 再複製 `queue[0 .. rear]` 接在後面，並重設 `front = 2*cap - 1`、`rear = cap - 2`。

</div>
</div>
</div>

<!--
動態環狀佇列擴容是許多工程師也容易忽略的細節：因為取模運算的模數從 cap 變成 2*cap，原本環繞在陣列開頭的元素如果沒有重新拉直（unwrap）複製，就會導致 front 順時針走訪時讀到新擴充的未初始化區間。
-->

---
<!-- header: '3.2 CCQ 2' -->

## 🙋 概念核對問答 (CCQ 2)

<div class="ccq-columns">
<div class="ccq-text ccq-box" data-answer="B" data-explain="使用「犧牲一格」策略的環狀佇列最多存放 MAX - 1 個元素，即 8 - 1 = 7 個；當 front = 3, rear = 1 時，目前元素個數為 (1 - 3 + 8) % 8 = 6 個。">

一個陣列長度為 `MAX = 8` 的環狀佇列（採 Horowitz & Sahni 犧牲一格法，初始 `front = rear = 0`），當目前 `front = 3` 且 `rear = 1` 時，佇列中**最多可存幾個元素**？且**目前存有幾個元素**？

- A. 最多可存 `8` 個元素，目前存有 `2` 個元素
- B. 最多可存 `7` 個元素，目前存有 `6` 個元素
- C. 最多可存 `7` 個元素，目前存有 `5` 個元素
- D. 最多可存 `8` 個元素，目前存有 `6` 個元素

</div>
</div>

<!--
快速驗證：front = 3 為保留空位，有效元素依序位於索引 4, 5, 6, 7, 0, 1，共 6 個元素；套用公式 (rear - front + MAX) % MAX = (1 - 3 + 8) % 8 = 6，完全吻合！
-->

---
<!-- header: '3.3 迷宮問題' -->

## 3.3 堆疊經典應用一：迷宮探索 (Mazing Problem)

<div class="card-deck">
<div class="two-columns-64">
<div class="card">

### 🧭 演算法設計（Horowitz & Sahni 3.4）

- **外圍加牆（Border of 1s）**：將 `m × p` 迷宮四週包一圈 `1`（牆壁），消除所有邊界越界判斷！
- **位移表 `move[8]`**：以結構陣列 `{vert, horiz}` 記錄 N, NE, E, SE, S, SW, W, NW 八個方向。
- **堆疊元素 `{row, col, dir}`**：記錄目前座標與「下一個要嘗試的方向」。
  1. 若下一格 `(nextRow, nextCol)` 為 `0` 且未走過（`mark == 0`）：標記 `mark = 1`，把當前狀態 `Push` 進堆疊並前進！
  2. 若 8 個方向皆死路：從堆疊 **`Pop` 回溯**至上一個岔路口繼續嘗試下一個方向。

</div>
<div class="card" style="display:flex;flex-direction:column;justify-content:center;align-items:center;">
<svg class="diagram-svg" viewBox="0 0 320 215" width="100%" height="205" role="img" aria-label="8-Direction Compass for Maze">
  <text x="160" y="20" text-anchor="middle" font-size="13.5" font-weight="800" fill="#312e81">8 方位位移表 move[0..7]</text>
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
迷宮探索實質上就是以明確堆疊（Explicit Stack）實現的深度優先搜尋（DFS）。因為每個格子最多被標記 mark = 1 並入棧一次，每個格子最多檢查 8 個鄰居，故時間複雜度與最壞堆疊空間皆為 O(m · p)。注意：堆疊法找到的是「一條可行路徑」，但不保證是「最短路徑」（最短路徑須改用 Ch06 的佇列 BFS）。
-->

---
<!-- _class: lab-slide -->
<!-- header: '🧪 迷宮與堆疊模擬' -->

## 🧪 互動模擬器：堆疊迷宮探索與回溯 (Stack Maze)

<div class="sim-lab" id="ch03-maze-sim">
  <div class="sim-controls">
    <button class="sim-btn primary" id="maze-step-btn">▶ 下一步 (Step)</button>
    <button class="sim-btn" id="maze-auto-btn">⏯ 自動探索</button>
    <button class="sim-btn" id="maze-reset-btn">↺ 重設迷宮</button>
    <a class="sim-btn" href="../../LabDemo/u03_stacks_queues/demo/index.html" target="_blank" style="margin-left:auto;text-decoration:none;">🔗 自訂牆壁與 Undo/Redo</a>
  </div>
  <div class="two-columns" style="gap:16px;">
    <div id="maze-grid" style="display:grid;grid-template-columns:repeat(6,44px);gap:4px;justify-content:center;padding:8px;background:#f8fafc;border-radius:10px;border:1px solid #cbd5e1;"></div>
    <div style="background:#eef2ff;border:1px solid #c7d2fe;border-radius:10px;padding:12px;">
      <div style="font-weight:800;color:#312e81;margin-bottom:6px;font-size:17px;">📦 路徑堆疊 Stack (Top 在上)</div>
      <div id="maze-stack-view" style="font-family:monospace;font-size:15.5px;max-height:190px;overflow-y:auto;"></div>
    </div>
  </div>
  <div class="sim-status" id="maze-status">👉 點擊「▶ 下一步」觀察老鼠遇到死路時如何 Pop 回溯至上一個岔路口！</div>
</div>

<!--
此互動迷宮模擬器將 6×6 迷宮與右側路徑堆疊即時同步：綠色為目前在堆疊中的可行路徑，灰色為已走過且回溯退出的死路。點擊右上角可開啟 Lab 03 完整網頁，自由點擊格子繪製牆壁進行實驗。
-->

---
<!-- header: '3.4 運算式求值' -->

## 3.4 運算式表示法：中序 (Infix) vs 後序 (Postfix)

<div class="card-deck">
<div class="def-box">
<strong>後序表示法（Postfix / Reverse Polish Notation, RPN）</strong>：將運算子置於其兩個運算元<strong>之後</strong>（如 <code>a + b</code> 寫成 <code>a b +</code>）。最大優勢是<strong>完全不需要括號與運算子優先權規則</strong>，只需從左到右單次掃描 <code>O(n)</code> 即可搭配堆疊求值！
</div>

### 📊 三種表示法對照表

| 中序（Infix，人類習慣） | 前序（Prefix） | 後序（Postfix，編譯器最愛） |
| :--- | :--- | :--- |
| `a + b * c` | `+ a * b c` | `a b c * +` |
| `(a + b) * c` | `* + a b c` | `a b + c *` |
| `a * (b + c) - d / e` | `- * a + b c / d e` | `a b c + * d e / -` |
| `a / b - c + d * e - a * c` | `- + - / a b c * d e * a c` | `a b / c - d e * + a c * -` |

<div class="callout">
<strong>編譯器兩階段流程</strong>：<code>中序輸入字串</code> ➔ <strong>階段一 `postfix()` 轉成後序</strong> ➔ <strong>階段二 `eval()` 計算數值</strong>，兩階段皆只需單一堆疊且皆為 <code>O(n)</code>！
</div>
</div>

<!--
波蘭數學家 Jan Łukasiewicz 提出無括號表示法後，後序表示法成為編譯器與堆疊虛擬機（如 JVM Bytecode、WebAssembly）執行運算式求值的標準中間碼。任何合法中序式都有唯一對應的後序式，且運算元的相對順序在中序與後序中完全保持不變。
-->

---
<!-- header: '3.4 運算式求值' -->

## 階段二：後序運算式求值 (`eval()`) 與追蹤表

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 💻 後序求值規則（`O(n)`）

由左至右掃描每個 Token：
- 若為**運算元（數字）**：直接 **`Push`** 進堆疊。
- 若為**二元運算子 `op`**：依序 `op2 = Pop()`（**右運算元**）、`op1 = Pop()`（**左運算元**），將 `op1 op op2` 結果 **`Push`** 回堆疊！
- ⚠️ **注意順序**：對減法 `-` 與除法 `/`，**先 Pop 出來的是右運算元 `op2`**，寫反會算錯！

</div>
<div class="card">

### 📊 追蹤範例：`6 2 / 3 - 4 2 * +`

| 讀取 Token | 堆疊狀態（底 ➔ 頂） | 說明 |
| :---: | :--- | :--- |
| `6`, `2` | `[6, 2]` | 依序 Push |
| `/` | `[3]` | `op2=2, op1=6 ➔ 6 / 2 = 3` |
| `3` | `[3, 3]` | Push `3` |
| `-` | `[0]` | `op2=3, op1=3 ➔ 3 - 3 = 0` |
| `4`, `2` | `[0, 4, 2]` | 依序 Push |
| `*` | `[0, 8]` | `4 * 2 = 8` |
| `+` | **`[8]`** | `0 + 8 = 8`（最終答案！） |

</div>
</div>
</div>

<!--
實作後序求值時最常見的 bug 就是減法與除法的運算元順序顛倒：由於堆疊是後進先出，對 "6 2 /" 而言，2 較晚進棧所以會先被 Pop 出來作為除數 op2，6 後被 Pop 出來作為被除數 op1。
-->

---
<!-- header: '3.4 運算式求值' -->

## 階段一：中序轉後序 (`postfix()`) 與 `isp` / `icp` 優先權

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 📐 堆疊內 (`isp`) vs 堆疊外 (`icp`) 優先權表

| Token | 堆疊內 `isp` | 堆疊外 `icp` | 行為特性 |
| :---: | :---: | :---: | :--- |
| `(` | **`0`** | **`20`** | 進棧前最大（必入棧），進棧後最小（不彈出） |
| `)` | `19` | `19` | 持續 Pop 輸出直到遇見 `(` 並丟棄 `(` |
| `*`, `/`, `%` | `13` | `13` | 左結合：同級或更高級先彈出 |
| `+`, `-` | `12` | `12` | 左結合：同級或更高級先彈出 |
| `eos` (`\0`) | `0` | `0` | 結尾清空堆疊剩餘運算子 |

</div>
<div class="card">

### 🔁 轉換核心演算法（Horowitz & Sahni Program 3.15）

1. **運算元**：直接輸出至後序結果。
2. **右括號 `)`**：不斷 `Pop` 並輸出，直到彈出對應的 `(`（括號不輸出）。
3. **一般運算子 `op`（含 `(`）**：
   - 當 **`isp[stack[top]] ≥ icp[op]`** 時，持續 `Pop` 並輸出。
   - 接著將 `op` **`Push`** 進堆疊。
4. **字串結束**：將堆疊內剩餘運算子全數 `Pop` 輸出。

</div>
</div>
</div>

<!--
Horowitz & Sahni 透過區分「堆疊內優先權 isp（In-Stack Precedence）」與「堆疊外優先權 icp（Incoming Precedence）」，用極簡潔的一條迴圈條件 while (isp[stack[top]] >= icp[token]) 就優雅處理了括號與左結合運算子。若未來擴充右結合運算子（如次方 ^），只需設定 icp('^') > isp('^') 即可讓連續次方從右往左結合！
-->

---
<!-- _class: lab-slide -->
<!-- header: '🧪 中序轉後序模擬' -->

## 🧪 互動模擬器：中序轉後序 (`a * ( b + c ) - d`)

<div class="sim-lab" id="ch03-rpn-sim">
  <div class="sim-controls">
    <button class="sim-btn primary" id="rpn-step-btn">▶ 下一步 (Step)</button>
    <button class="sim-btn" id="rpn-auto-btn">⏯ 自動播放</button>
    <button class="sim-btn" id="rpn-reset-btn">↺ 重設</button>
    <a class="sim-btn" href="../../LabDemo/u03_stacks_queues/demo/index.html" target="_blank" style="margin-left:auto;text-decoration:none;">🔗 自訂運算式計算機</a>
  </div>
  <div id="rpn-tokens" style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;font-family:monospace;font-size:20px;"></div>
  <div class="two-columns" style="gap:14px;">
    <div style="background:#eef2ff;border:1px solid #c7d2fe;border-radius:8px;padding:10px 14px;">
      <strong style="color:#312e81;">📦 運算子堆疊 Stack：</strong><span id="rpn-stack" style="font-family:monospace;font-size:20px;color:#4f46e5;">[空]</span>
    </div>
    <div style="background:#f0fdf4;border:1px solid #86efac;border-radius:8px;padding:10px 14px;">
      <strong style="color:#14532d;">📤 後序輸出 Postfix：</strong><span id="rpn-out" style="font-family:monospace;font-size:20px;color:#166534;"></span>
    </div>
  </div>
  <div class="sim-status" id="rpn-status">👉 點擊「▶ 下一步」逐一讀取 Token，觀察 `(` 進棧、`+` 入棧、`)` 清出與 `-` 迫使 `*` 彈出的完整過程！</div>
</div>

<!--
此模擬器完整展示中序轉後序每一步的堆疊進出：左括號 ( 因 icp=20 直接入棧，入棧後 isp=0 成為保護底層的屏障；遇到右括號 ) 時將 + 彈出並消除 (；最後遇到 -（icp=12）時因棧頂 *（isp=13 ≥ 12）先彈出 * 再推入 -，輸出精確的 a b c + * d -。
-->

---
<!-- header: '3.4 CCQ 3' -->

## 🙋 概念核對問答 (CCQ 3)

<div class="ccq-columns">
<div class="ccq-text ccq-box" data-answer="D" data-explain="依序讀取：5, 3 入棧 ➔ '-' 得 5-3=2 ➔ 8 入棧 ➔ 2 入棧 ➔ '/' 得 8/2=4 ➔ '*' 得 2*4=8。">

將後序運算式（Postfix）`5 3 - 8 2 / *` 送入堆疊求值函式 `eval()`，最終計算結果為何？

- A. 最終計算結果為 `-8`（減法運算元順序反置）
- B. 最終計算結果為 `2`（除法優先於乘法導致截斷）
- C. 最終計算結果為 `4`（僅保留最後一次除法結果）
- D. 最終計算結果為 `8`（對應中序 `(5 - 3) * (8 / 2)`）

</div>
</div>

<!--
本題同時檢核減法與除法的左右運算元 Pop 順序：5 3 - 為 5 - 3 = 2；8 2 / 為 8 / 2 = 4；最後 2 4 * 為 8。
-->

---
<!-- header: '3.5 多重堆疊與佇列' -->

## 3.5 單一陣列共用多重堆疊 (Multiple Stacks)

<div class="card-deck">
<div class="two-columns">
<div class="card">

### ⚖️ 兩個堆疊共用陣列（零空間浪費！）

- **對向成長策略**：`Stack 0` 從左端 `0` 往右長（初始 `top0 = -1`）；`Stack 1` 從右端 `MAX - 1` 往左長（初始 `top1 = MAX`）。
- **已滿條件**：唯有當 **`top0 + 1 == top1`** 時才真正滿溢！兩堆疊可動態互借剩餘空間。

<svg class="diagram-svg" viewBox="0 0 340 86" width="100%" height="82" role="img" aria-label="Two Stacks Sharing One Array">
  <rect x="8" y="20" width="324" height="36" rx="6" fill="#f8fafc" stroke="#64748b" stroke-width="1.8"/>
  <rect x="8" y="20" width="110" height="36" rx="6" fill="#e0e7ff" stroke="#4f46e5"/><text x="63" y="43" text-anchor="middle" font-size="13" font-weight="700" fill="#1e1b4b">Stack 0 ➔</text>
  <rect x="212" y="20" width="120" height="36" rx="6" fill="#dcfce7" stroke="#16a34a"/><text x="272" y="43" text-anchor="middle" font-size="13" font-weight="700" fill="#14532d">⬅ Stack 1</text>
  <text x="165" y="43" text-anchor="middle" font-size="12" fill="#64748b">共享空間</text>
  <text x="118" y="74" text-anchor="middle" font-size="11.5" font-weight="700" fill="#4f46e5">top0</text>
  <text x="212" y="74" text-anchor="middle" font-size="11.5" font-weight="700" fill="#16a34a">top1</text>
</svg>

</div>
<div class="card">

### 🧱 `m` 個堆疊共享單一陣列（`m > 2`）

- 初始將長度 `MAX` 的陣列均分給 `m` 個堆疊，維護兩個輔助陣列：
  - `top[i]`：第 `i` 個堆疊的頂端索引
  - `boundary[i]`：第 `i` 個堆疊的起始底界（`boundary[m] = MAX - 1`）
- **單一滿溢條件**：`top[i] == boundary[i + 1]`。
- **處理機制**：往右（或往左）尋找鄰近未滿堆疊，將中間堆疊整體平移一格騰出空間；若想徹底避免搬移，則改用 **Ch04 鏈結串列**！

</div>
</div>
</div>

<!--
多重堆疊共享單一陣列自然銜接了下一章（Ch04 鏈結串列）的動機：2 個堆疊可以完美對向共用而不浪費空間，但當系統需要同時維護 3 個以上動態成長的堆疊或佇列時，連續陣列的平移搬移成本會急劇攀升，此時以指標動態串接的鏈結串列便成為最佳解。
-->

---
<!-- header: '3.5 CCQ 4' -->

## 🙋 概念核對問答 (CCQ 4)

<div class="ccq-columns">
<div class="ccq-text ccq-box" data-answer="A" data-explain="Stack 0 從 0 往右長（初始 -1），Stack 1 從 MAX-1 往左長（初始 MAX），當兩頂端緊鄰相遇即 top0 + 1 == top1 時，整個陣列完全無空位。">

若兩個堆疊 `Stack 0` 與 `Stack 1` 採對向成長方式共用長度為 `MAX` 的一維陣列（初始 `top0 = -1`、`top1 = MAX`），下列何者為整個陣列**完全已滿**的充要條件？

- A. 兩個頂端索引滿足 `top0 + 1 == top1`
- B. 兩個頂端索引滿足 `top0 == top1`
- C. 兩個頂端索引滿足 `top0 + top1 == MAX`
- D. 兩個頂端索引滿足 `top0 == MAX / 2`

</div>
</div>

<!--
驗證邊界案例：若 Stack 1 一直是空的（top1 = MAX），Stack 0 填滿 0..MAX-1 後 top0 = MAX - 1，此時 top0 + 1 == MAX == top1 成立；反之若 Stack 0 空（top0 = -1），Stack 1 填滿 MAX-1..0 後 top1 = 0，此時 -1 + 1 == 0 == top1 亦精準成立。
-->

---
<!-- header: '觀念總整理' -->

## Ch03 觀念總整理與 Lab 03 簽退實習

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 📋 本章核心結構與複雜度總表

| 結構 / 演算法 | 核心原則 / 判別式 | 時間複雜度 |
| :--- | :--- | :---: |
| 靜態／動態倍增 Stack | LIFO；滿溢 `realloc ×2` | 均攤 `O(1)` |
| 環狀佇列 Circular Queue | 空 `f==r`；滿 `(r+1)%M==f` | `O(1)` |
| 迷宮探索（Stack DFS） | `move[8]` ＋ `mark[][]` 回溯 | `O(m × p)` |
| 中序轉後序 `postfix()` | `isp[top] ≥ icp[tok]` 彈出 | `O(n)` |
| 後序求值 `eval()` | 先 Pop `op2`、再 Pop `op1` | `O(n)` |

</div>
<div class="card">

### 💻 本週電腦教室簽退實習（Lab 03）

- **視覺化實驗室**：`LabDemo/u03_stacks_queues/demo/index.html`（文字編輯器 **Undo/Redo 雙堆疊** ＋ 可畫牆迷宮 ＋ 後序計算機）
- **C 簽退實習（通過全部測資簽退）**：
  1. `cq_enqueue` / `cq_dequeue`：環狀佇列實作。
  2. `eval_postfix(const char *expr)`：單數位後序運算式求值。
  3. `infix_to_postfix(const char *infix, char *out)`：含括號中序轉後序。
  - 驗收指令：`make -C LabDemo/u03_stacks_queues test`

</div>
</div>
</div>

<!--
本章串聯了堆疊與佇列從 ADT、陣列記憶體優化到真實系統應用的完整脈絡。下一頁為 Ch03 10 題自動計分自我評量測驗，可反覆自我練習並檢視詳解。
-->

---
<!-- _class: quiz-slide -->
<!-- header: '📝 10 題測驗' -->

## 📝 Ch03 自我評量：10 題測驗（即時計分／可重新練習）

<div class="chapter-quiz" data-quiz-id="ds-ch03-tw">
<script type="application/json" class="cq-data">
[
  {"q":"1. 關於堆疊（Stack）與佇列（Queue）的存取特性，下列敘述何者正確？","opts":["A. 堆疊為 FIFO（先進先出），佇列為 LIFO（後進先出）","B. 堆疊為 LIFO（後進先出），佇列為 FIFO（先進先出）","C. 兩者皆允許在 O(1) 時間內從結構正中央任意刪除元素","D. 兩者的插入與刪除都嚴格限制在完全相同的同一端進行"],"ans":1,"exp":"堆疊在同一端 Top 進行 Push/Pop 屬 LIFO；佇列在 Rear 插入、Front 刪除屬 FIFO。"},
  {"q":"2. 動態陣列堆疊在空間滿溢時採用「容量倍增（×2）」策略，連續執行 n 次 Push 的總時間與單次均攤時間為何？","opts":["A. 總時間 O(n²)，單次均攤 O(n)","B. 總時間 O(n log n)，單次均攤 O(log n)","C. 總時間 O(n)，單次均攤 O(1)","D. 總時間 O(1)，單次均攤 O(1)"],"ans":2,"exp":"倍增複製總量為 1 + 2 + 4 + ... + n < 2n，故 n 次 Push 總時間為 O(n)，單次均攤為 O(1)。"},
  {"q":"3. 若元素 A, B, C, D 依序進入空堆疊（期間可穿插 Pop），下列哪一個是「不可能」的輸出順序？","opts":["A. B, A, D, C","B. C, B, D, A","C. D, B, C, A","D. A, C, B, D"],"ans":2,"exp":"若 D 最先彈出，代表 A, B, C 已依序在堆疊內（C 在最上），故 C 必先於 B 彈出，D, B, C, A 不可能出現。"},
  {"q":"4. 在犧牲一格的環狀佇列（陣列大小為 MAX，初始 front = rear = 0）中，判斷「佇列已滿」的條件為何？","opts":["A. front == rear","B. rear == MAX - 1","C. (rear + 1) % MAX == front","D. (front + 1) % MAX == rear"],"ans":2,"exp":"當 rear 的下一個環狀位置正好撞上 front 保留空位，即 (rear + 1) % MAX == front 時代表佇列已滿。"},
  {"q":"5. 承上題，若環狀佇列陣列長度 MAX = 10，目前 front = 7、rear = 2，則佇列內目前共有幾個元素？","opts":["A. 共有 4 個元素","B. 共有 5 個元素","C. 共有 6 個元素","D. 共有 9 個元素"],"ans":1,"exp":"套用公式 (rear - front + MAX) % MAX = (2 - 7 + 10) % 10 = 5（位於索引 8, 9, 0, 1, 2）。"},
  {"q":"6. 在 Horowitz & Sahni 迷宮探索演算法中，於迷宮四周外圍補上一圈 1（牆壁）的主要用意為何？","opts":["A. 將演算法的時間複雜度由 O(m·p) 降至 O(m + p)","B. 統一邊界條件，省去每次檢查八個方向時的陣列越界判斷","C. 確保堆疊演算法永遠能找到起點至終點的最短路徑","D. 讓程式不需要額外維護 mark[][] 走訪紀錄陣列"],"ans":1,"exp":"外圍補牆後，所有內部合法格子的八個鄰居都一定在陣列合法索引範圍內，大幅簡化程式邏輯。"},
  {"q":"7. 中序運算式 (a + b) * (c - d) 轉換為後序（Postfix）表示法後，正確結果為何？","opts":["A. a b + c d - *","B. a b c d + - *","C. * + a b - c d","D. a b * c + d -"],"ans":0,"exp":"先算 (a+b) ➔ a b +，再算 (c-d) ➔ c d -，最後相乘得 a b + c d - *。"},
  {"q":"8. 在中序轉後序演算法的優先權表中，為何左括號 '(' 的堆疊外優先權 icp 極大（20），而堆疊內優先權 isp 極小（0）？","opts":["A. 確保 '(' 永遠不會被推入堆疊，直接輸出到後序結果","B. 確保 '(' 進棧前能無條件入棧，進棧後不會被括號內運算子誤彈出","C. 讓 '(' 的優先權低於加減乘除，迫使先前所有運算子立即清空","D. 為了區分單目負號與二元減號之間的結合性差異"],"ans":1,"exp":"icp('(')=20 確保左括號進棧時不會彈出任何人；入棧後 isp('(')=0 確保括號內運算子進棧時不會把 '(' 彈出，直到遇見 ')'。"},
  {"q":"9. 計算後序運算式 9 3 / 2 + 4 * 的數值結果為何？","opts":["A. 計算結果為 11","B. 計算結果為 14","C. 計算結果為 20","D. 計算結果為 24"],"ans":2,"exp":"9 3 / = 3 ➔ 3 2 + = 5 ➔ 5 4 * = 20。"},
  {"q":"10. 將動態環狀佇列容量從 cap 倍增為 2*cap 時，若發生環繞（rear < front），為何不能僅呼叫 realloc 就結束？","opts":["A. realloc 在 C 語言中無法擴大結構體內的整數陣列","B. 環繞資料會在新擴充的空間中間斷裂，必須將兩段資料重新拉直複製","C. 呼叫 realloc 會把原陣列所有元素自動清零為 0","D. 環狀佇列的容量一旦建立後在數學上永遠無法擴充"],"ans":1,"exp":"環繞時元素分佈在 [front+1..cap-1] 與 [0..rear]，直接擴大會使後半段空隙插在資料中間，須分段複製拉直並重設 front/rear。"}
]
</script>
</div>

<!--
本頁提供 Ch03 完整 10 題自動計分測驗，涵蓋 LIFO/FIFO 比較、動態倍增均攤 O(1)、堆疊合法輸出序列、環狀佇列判滿與計數公式、迷宮外圍補牆、中序轉後序、isp/icp 左括號原理、後序求值與動態環狀佇列擴容。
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
      btn.textContent = '🌐 EN';
      btn.title = 'Switch to English version (same slide)';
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
      dropHeader.innerHTML = '<span>📑 快速跳轉章節目錄</span><span style="font-size:11px;font-weight:normal;color:#64748b;">共 ' + sections.length + ' 個章節</span>';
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
          feedback.innerHTML = (ok ? '✅ 答對了！' : '❌ 再想想！正確答案為 ' + correctLetter + '。') + explainText;
        });
        buttons.push(btn); optList.appendChild(btn);
      });
      ul.replaceWith(optList); box.appendChild(feedback);
    });

    /* Stack Maze Solver Simulator */
    var mazeSim = document.getElementById('ch03-maze-sim');
    if (mazeSim && !mazeSim.dataset.ready) {
      mazeSim.dataset.ready = 'true';
      var maze = [
        [1,1,1,1,1,1],
        [1,0,0,1,0,1],
        [1,1,0,0,0,1],
        [1,0,0,1,1,1],
        [1,0,0,0,0,1],
        [1,1,1,1,1,1]
      ];
      var dirs = [[0,1,'E'],[1,0,'S'],[0,-1,'W'],[-1,0,'N']];
      var mSteps = [], mIdx = 0, mTimer = null;
      function buildMazeSteps() {
        var vis = maze.map(function(r){ return r.slice(); });
        var st = [{r:1,c:1,d:0}], dead = [], res = [];
        vis[1][1] = 2;
        res.push({ stack: st.map(function(x){return Object.assign({},x);}), dead: [], msg: '起點 (1,1) 入棧，目標終點 (4,4)。' });
        while (st.length > 0) {
          var top = st[st.length - 1];
          if (top.r === 4 && top.c === 4) {
            res.push({ stack: st.map(function(x){return Object.assign({},x);}), dead: dead.slice(), msg: '🎉 抵達終點 (4,4)！堆疊中保留的就是完整可行路徑！' });
            break;
          }
          var moved = false;
          while (top.d < 4) {
            var nr = top.r + dirs[top.d][0], nc = top.c + dirs[top.d][1], dn = dirs[top.d][2];
            top.d++;
            if (vis[nr][nc] === 0) {
              vis[nr][nc] = 2;
              st.push({r:nr,c:nc,d:0});
              res.push({ stack: st.map(function(x){return Object.assign({},x);}), dead: dead.slice(), msg: '▶ 往 ' + dn + ' 走至 ('+nr+','+nc+') ➔ Push 入棧！' });
              moved = true; break;
            }
          }
          if (!moved) {
            var popped = st.pop();
            dead.push(popped.r + ',' + popped.c);
            res.push({ stack: st.map(function(x){return Object.assign({},x);}), dead: dead.slice(), msg: '↩ ('+popped.r+','+popped.c+') 四周皆死路 ➔ Pop 回溯至上一格！' });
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
            if (maze[r][c] === 1) { bg = '#334155'; }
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
        document.getElementById('maze-status').textContent = '[步驟 ' + mIdx + '/' + (mSteps.length - 1) + '] ' + st.msg;
      }
      mSteps = buildMazeSteps(); renderMaze();
      document.getElementById('maze-step-btn').addEventListener('click', function() { if (mIdx < mSteps.length - 1) { mIdx++; renderMaze(); } });
      document.getElementById('maze-reset-btn').addEventListener('click', function() { if (mTimer) { clearInterval(mTimer); mTimer = null; } mIdx = 0; renderMaze(); });
      document.getElementById('maze-auto-btn').addEventListener('click', function() {
        if (mTimer) { clearInterval(mTimer); mTimer = null; return; }
        mTimer = setInterval(function() { if (mIdx < mSteps.length - 1) { mIdx++; renderMaze(); } else { clearInterval(mTimer); mTimer = null; } }, 750);
      });
    }

    /* Infix to Postfix Simulator */
    var rpnSim = document.getElementById('ch03-rpn-sim');
    if (rpnSim && !rpnSim.dataset.ready) {
      rpnSim.dataset.ready = 'true';
      var toks = ['a','*','(','b','+','c',')','-','d'];
      var isp = {'(':0, '+':12, '-':12, '*':13, '/':13};
      var icp = {'(':20, '+':12, '-':12, '*':13, '/':13};
      var rSteps = [], rIdx = 0, rTimer = null;
      function buildRPN() {
        var st = [], out = [], res = [];
        res.push({ idx: -1, st: [], out: [], msg: '準備轉換中序式 a * ( b + c ) - d 為後序表示法。' });
        toks.forEach(function(t, i) {
          if (/^[a-z]$/.test(t)) {
            out.push(t);
            res.push({ idx: i, st: st.slice(), out: out.slice(), msg: '讀取運算元 \''+t+'\' ➔ 直接輸出至後序結果！' });
          } else if (t === ')') {
            while (st.length && st[st.length - 1] !== '(') out.push(st.pop());
            if (st.length) st.pop();
            res.push({ idx: i, st: st.slice(), out: out.slice(), msg: '讀取 \')\' ➔ 持續彈出運算子輸出，直到消除 \'(\'！' });
          } else {
            var popped = [];
            while (st.length && isp[st[st.length - 1]] >= icp[t]) { var x = st.pop(); popped.push(x); out.push(x); }
            st.push(t);
            res.push({ idx: i, st: st.slice(), out: out.slice(), msg: '讀取 \''+t+'\' (icp='+icp[t]+')' + (popped.length ? ' ➔ 先彈出 ['+popped.join(',')+'] 再入棧！' : ' ➔ 直接 Push 入棧！') });
          }
        });
        while (st.length) out.push(st.pop());
        res.push({ idx: toks.length, st: [], out: out.slice(), msg: '🎉 字串結束，清空堆疊！最終後序式：' + out.join(' ') });
        return res;
      }
      function renderRPN() {
        var s = rSteps[rIdx];
        document.getElementById('rpn-tokens').innerHTML = toks.map(function(t, i) {
          var bg = (i === s.idx) ? 'background:#fef3c7;border:2px solid #f59e0b;font-weight:800;' : (i < s.idx ? 'background:#e2e8f0;color:#64748b;' : 'background:#fff;border:1px solid #cbd5e1;');
          return '<span style="padding:5px 12px;border-radius:7px;'+bg+'">'+t+'</span>';
        }).join('');
        document.getElementById('rpn-stack').textContent = s.st.length ? '[' + s.st.join(' , ') + ']' : '[空]';
        document.getElementById('rpn-out').textContent = s.out.join(' ') || '—';
        document.getElementById('rpn-status').textContent = '[步驟 ' + rIdx + '/' + (rSteps.length - 1) + '] ' + s.msg;
      }
      rSteps = buildRPN(); renderRPN();
      document.getElementById('rpn-step-btn').addEventListener('click', function() { if (rIdx < rSteps.length - 1) { rIdx++; renderRPN(); } });
      document.getElementById('rpn-reset-btn').addEventListener('click', function() { if (rTimer) { clearInterval(rTimer); rTimer = null; } rIdx = 0; renderRPN(); });
      document.getElementById('rpn-auto-btn').addEventListener('click', function() {
        if (rTimer) { clearInterval(rTimer); rTimer = null; return; }
        rTimer = setInterval(function() { if (rIdx < rSteps.length - 1) { rIdx++; renderRPN(); } else { clearInterval(rTimer); rTimer = null; } }, 850);
      });
    }

    /* 10-Question Scored Quiz */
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
          scoreBadge.textContent = '總分：' + score + ' / ' + questions.length + ' (' + Math.round(score * 100 / questions.length) + '%)';
        } else { scoreBadge.textContent = '已作答：' + doneCount + ' / ' + questions.length; }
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
        if (graded) { expDiv.classList.add('is-visible'); expDiv.textContent = '💡 解析：' + qObj.exp; }
        footer.innerHTML = '';
        var leftG = document.createElement('div'); leftG.style.display = 'flex'; leftG.style.gap = '8px';
        var prevB = document.createElement('button'); prevB.type = 'button'; prevB.className = 'sim-btn'; prevB.textContent = '← 上一題'; prevB.disabled = (cur === 0);
        prevB.addEventListener('click', function() { if (cur > 0) { cur--; renderQuiz(); } });
        var nextB = document.createElement('button'); nextB.type = 'button'; nextB.className = 'sim-btn'; nextB.textContent = '下一題 →'; nextB.disabled = (cur === questions.length - 1);
        nextB.addEventListener('click', function() { if (cur < questions.length - 1) { cur++; renderQuiz(); } });
        leftG.appendChild(prevB); leftG.appendChild(nextB);
        var rightG = document.createElement('div'); rightG.style.display = 'flex'; rightG.style.gap = '8px';
        var submitB = document.createElement('button'); submitB.type = 'button'; submitB.className = 'sim-btn primary'; submitB.textContent = '✅ 送出計分'; submitB.disabled = graded;
        submitB.addEventListener('click', function() { graded = true; renderQuiz(); });
        var resetB = document.createElement('button'); resetB.type = 'button'; resetB.className = 'sim-btn'; resetB.textContent = '↺ 重新自我練習';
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
