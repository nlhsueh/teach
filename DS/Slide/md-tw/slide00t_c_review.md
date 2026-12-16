---
marp: true
theme: ds-theme
_class: lead
paginate: true
html: true
header: '附錄：C 語言複習'
footer: '[nlh·teach](https://nlhsueh.github.io/teach/) · [資料結構 (DS)](../../index.html) <span class="footer-nav-group"><a class="footer-ch-nav" href="slide01t_intro.html" title="下一章：Ch01 基本概念" aria-label="下一章：Ch01 基本概念">›</a></span>'
---

# 附錄：資料結構必備 C 語言複習

### Appendix: C Language Review for Data Structures

逢甲大學 資訊工程學系 ｜ 薛念林 教授 (Prof. Nien-Lin Hsueh)

> 「資料結構的核心在於『邏輯關係如何映射到實體記憶體』。精通 C 語言的指標、結構與動態記憶體配置，是讀懂 Horowitz & Sahni 並親手打造高效結構的鑰匙。」

<!--
本附錄專為大二《資料結構》開學第一週設計，旨在銜接大一計算機程式設計與 Horowitz & Sahni《Fundamentals of Data Structures in C (2nd Ed.)》之間的語法與記憶體思維落差。資料結構課程幾乎每一章都高度依賴 C 語言的四項關鍵機制：指標（Pointer）、指標與陣列之關係、自我參考結構（Self-Referential Structure）以及動態記憶體配置（malloc / free）。透過建立 Stack 與 Heap 的記憶體心智模型，學生能從底層位址角度精準理解鏈結串列、二元樹與圖形的實作原理。
-->

---
<!-- _class: outline-slide -->
<!-- header: '重點導讀' -->

## 本章重點導讀 (Outline)

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 🗺️ 核心章節與學習路徑

- [**0.1 記憶體模型：Stack、Heap 與指標本質**](#3)
  位址運算子 `&`、解參考 `*`、`NULL` 與記憶體盒狀圖
- [**0.2 指標運算、陣列衰變與參數傳遞**](#6)
  陣列與指標等價性、傳址呼叫與二級指標 `**`
- [**0.3 結構 (struct)、typedef 與自我參考結構**](#9)
  結構記憶體封裝、箭頭運算子 `->` 與節點定義
- [**0.4 動態記憶體配置與常見地雷**](#10)
  `malloc` / `calloc` / `realloc` / `free` 與四大指標陷阱

</div>
<div class="card">

### 🎯 學習目標與課堂互動檢核

- <strong>建立記憶體視覺化思維</strong>：能手繪變數與指標在 Stack 與 Heap 中的位址對應圖。
- <strong>駕馭二級指標與自我參考結構</strong>：理解為何修改函式外部指標（如鏈結串列 <code>head</code>）須傳入 <code>Node **</code>。
- <strong>零洩漏動態配置紀律</strong>：熟練配置檢查、釋放配對與釋放後歸零（<code>p = NULL</code>）。
- <strong>互動與評量</strong>：
  - 小節觀念測驗：[CCQ 1](#5) ｜ [CCQ 2](#8) ｜ [CCQ 3](#12)
  - 互動模擬：[Stack / Heap 記憶體沙盒](#13)
  - 章末評量：[全章總整理](#14) ｜ [10 題自動計分測驗](#15)

</div>
</div>
</div>

<!--
本附錄以「先觀念模型、再語法細節、後動態管理與互動實驗」的順序推進。第 0.1 節建立記憶體位址與指標變數的嚴格定義；第 0.2 節解析 C 語言函式參數一律為傳值（Call-by-Value）的本質，以及如何藉助一級與二級指標達成修改外部狀態的效果；第 0.3 節介紹建構鏈結串列與樹節點必備的自我參考結構；第 0.4 節則完整規範動態記憶體生命週期與四大常見錯誤。最後透過內嵌模擬器與 10 題自動計分測驗驗證學習成效。
-->

---
<!-- header: '0.1 記憶體與指標' -->

## 0.1 記憶體配置空間與指標正式定義

<div class="card-deck">
<div class="def-box">
<strong>指標（Pointer）</strong>：指標是一種專門用來儲存<strong>記憶體位址（Memory Address）</strong>的變數。若變數 <code>x</code> 存放於位址 <code>0x1004</code>，且指標變數 <code>p</code> 的值為 <code>0x1004</code>，則稱 <code>p</code> 指向（points to）<code>x</code>；透過解參考運算子（Dereference Operator）<code>*p</code> 即可讀寫位址 <code>0x1004</code> 所儲存的資料值。
</div>

<div class="two-columns-64">
<div class="card">

### 🧠 程式執行期兩大核心記憶體區

- <strong>堆疊區（Stack）</strong>：由編譯器自動管理，存放函式區域變數、參數與回傳位址；函式結束即自動釋放，速度極快但空間有限。
- <strong>堆積區（Heap）</strong>：由程式設計師透過 <code>malloc</code> / <code>free</code> 手動申請與歸還，生命週期可跨越函式，專用於動態陣列、鏈結串列與樹節點。
- <strong>關鍵運算子</strong>：
  - <code>&amp;x</code>（Address-of）：取得變數 <code>x</code> 的起始位址。
  - <code>*p</code>（Dereference）：前往指標 <code>p</code> 儲存的位址並存取其內容。

</div>
<div class="card" style="display:flex;align-items:center;justify-content:center;">
<svg class="diagram-svg" viewBox="0 0 380 235" width="100%" height="220" role="img" aria-label="Stack and Heap Memory Diagram">
  <rect x="8" y="8" width="168" height="218" rx="10" fill="#eef2ff" stroke="#6366f1" stroke-width="2"/>
  <text x="92" y="30" text-anchor="middle" font-size="14" font-weight="700" fill="#312e81">Stack (自動管理)</text>
  <rect x="22" y="44" width="140" height="48" rx="6" fill="#ffffff" stroke="#818cf8" stroke-width="1.5"/>
  <text x="30" y="63" font-size="12" fill="#64748b">0x1004 | int x</text>
  <text x="92" y="83" text-anchor="middle" font-size="16" font-weight="700" fill="#1e1b4b">42</text>
  <rect x="22" y="106" width="140" height="48" rx="6" fill="#ffffff" stroke="#818cf8" stroke-width="1.5"/>
  <text x="30" y="125" font-size="12" fill="#64748b">0x1008 | int *p</text>
  <text x="92" y="145" text-anchor="middle" font-size="14" font-weight="700" fill="#4f46e5">0x1004</text>
  <rect x="22" y="166" width="140" height="48" rx="6" fill="#ffffff" stroke="#0284c7" stroke-width="1.5"/>
  <text x="30" y="185" font-size="12" fill="#64748b">0x1010 | int *h</text>
  <text x="92" y="205" text-anchor="middle" font-size="14" font-weight="700" fill="#0369a1">0x5000</text>
  <path d="M 162 130 C 185 130, 185 68, 162 68" fill="none" stroke="#4f46e5" stroke-width="2.2" marker-end="url(#arr1)"/>
  <rect x="206" y="8" width="166" height="218" rx="10" fill="#f0fdf4" stroke="#16a34a" stroke-width="2"/>
  <text x="289" y="30" text-anchor="middle" font-size="14" font-weight="700" fill="#14532d">Heap (malloc/free)</text>
  <rect x="220" y="138" width="138" height="62" rx="6" fill="#ffffff" stroke="#16a34a" stroke-width="1.5"/>
  <text x="228" y="158" font-size="12" fill="#64748b">0x5000 | 動態 int</text>
  <text x="289" y="185" text-anchor="middle" font-size="16" font-weight="700" fill="#166534">99</text>
  <path d="M 162 190 L 218 172" fill="none" stroke="#0284c7" stroke-width="2.2" marker-end="url(#arr2)"/>
  <defs>
    <marker id="arr1" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L0,6 L7,3 z" fill="#4f46e5"/></marker>
    <marker id="arr2" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L0,6 L7,3 z" fill="#0284c7"/></marker>
  </defs>
</svg>
</div>
</div>
</div>

<!--
在 C 語言中，理解變數的「左值（位址）」與「右值（儲存內容）」是資料結構實作的第一道門檻。圖中展示一個典型執行期快照：區域變數 x、指標 p 與指標 h 本身都配置在 Stack 區；其中 p 指向同位於 Stack 的 x（0x1004），而 h 則透過 malloc 取得位於 Heap 的 4 位元組空間（0x5000）。需特別注意：64 位元系統下，不論指向 int、double 或大型 struct，指標變數本身的大小 sizeof(p) 一律為 8 bytes，但指標型別決定了「解參考時要讀取幾個位元組」以及「指標加減時的步長」。點擊圖表可原地放大檢視。
-->

---
<!-- header: '0.1 記憶體與指標' -->

## 指標宣告、初始化與狀態追蹤表

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 💻 基礎指標操作程式碼

```c
int x = 10, y = 20;
int *p = NULL;   // 務必初始化為 NULL，避免野指標
p = &x;          // p 儲存 x 的記憶體位址
*p = 35;         // 間接修改 x 的值為 35
p = &y;          // 改指向 y（x 的值仍為 35）
*p = *p + x;     // y = 20 + 35 = 55
```

- <strong>宣告語意提醒</strong>：寫 <code>int *a, b;</code> 時，只有 <code>a</code> 是指標，<code>b</code> 是一般整數；實務上建議每行宣告一個指標變數。
- <strong><code>NULL</code> 的意義</strong>：代表「不指向任何有效記憶體物件」，解參考 <code>*NULL</code> 會立即引發 Segmentation Fault。

</div>
<div class="card">

### 📊 逐行執行追蹤表（Trace Table）

| 執行敘述 | `x` | `y` | `p` 指向對象 | `*p` |
| :--- | :---: | :---: | :---: | :---: |
| `int x = 10, y = 20;` | `10` | `20` | — | — |
| `int *p = NULL;` | `10` | `20` | `NULL` | ❌ 不可存取 |
| `p = &x;` | `10` | `20` | `&x` | `10` |
| `*p = 35;` | **`35`** | `20` | `&x` | `35` |
| `p = &y;` | `35` | `20` | **`&y`** | `20` |
| `*p = *p + x;` | `35` | **`55`** | `&y` | `55` |

</div>
</div>
</div>

<!--
追蹤表（Trace Table）是閱讀與除錯 C 指標程式最有效的方法。此範例清楚區分兩個極易混淆的操作：修改指標本身（p = &y）會改變箭頭所指的目標，而修改解參考內容（*p = 35）則會透過箭頭改變目標變數內部儲存的數值。初始化為 NULL 是良好的防禦性程式設計習慣，能在後續以 if (p != NULL) 檢查指標有效性。
-->

---
<!-- header: '0.1 CCQ 1' -->

## 🙋 概念核對問答 (CCQ 1)

<div class="ccq-columns">
<div class="ccq-text ccq-box" data-answer="C" data-explain="執行 p = &a 後 *p 為 5；接著 b = *p 使 b 變為 5；再執行 *p = 12 修改的是 p 所指向的變數 a（a 變為 12），b 不受影響仍為 5，故輸出 a=12, b=5。">

給定以下 C 語言片段，執行完畢後 `a` 與 `b` 的值分別為何？

```c
int a = 5, b = 10;
int *p = &a;
b = *p;
*p = 12;
```

- A. 變數 `a` 的值維持為 `5`，且變數 `b` 的值更新為 `12`
- B. 變數 `a` 的值更新為 `12`，且變數 `b` 的值更新為 `12`
- C. 變數 `a` 的值更新為 `12`，且變數 `b` 的值更新為 `5`
- D. 變數 `a` 的值維持為 `5`，且變數 `b` 的值維持為 `10`

</div>
</div>

<!--
本題檢測學生是否清楚「數值複製（b = *p）」與「位址別名（p = &a）」的差異。常見迷思是誤以為 b = *p 會讓 b 與 a 產生連動關係；實際上 b 是一般 int 變數，只複製了當時 *p 的數值 5。後續 *p = 12 僅透過指標改變位址 &a 的內容，不會回頭影響 b。
-->

---
<!-- header: '0.2 陣列與參數傳遞' -->

## 0.2 指標運算、陣列衰變與傳址呼叫

<div class="card-deck">
<div class="def-box">
<strong>陣列衰變與指標算術（Array Decay & Pointer Arithmetic）</strong>：在大多數運算式與函式參數傳遞中，陣列名稱 <code>arr</code> 會自動衰變為指向首元素之指標 <code>&amp;arr[0]</code>。對於型別為 <code>T *</code> 的指標 <code>p</code>，運算式 <code>p + k</code> 的實際位址偏移量為 <code>k × sizeof(T)</code> 位元組，且嚴格滿足 <code>arr[i] ≡ *(arr + i)</code>。
</div>

<div class="two-columns">
<div class="card">

### 📏 指標步長與陣列走訪

```c
int arr[4] = {10, 20, 30, 40};
int *p = arr;     // 等同 &arr[0]
// 若 arr 位於 0x2000，sizeof(int) = 4：
// p + 1 位址為 0x2004 ➔ *(p + 1) == 20
// p + 2 位址為 0x2008 ➔ *(p + 2) == 30
```

- <strong>常數指標差異</strong>：<code>arr</code> 不是可重新指派的左值（不可寫 <code>arr++</code>），但指標變數 <code>p</code> 可以執行 <code>p++</code> 移動。

</div>
<div class="card">

### 🔄 C 語言參數傳遞的唯一真理

- C 語言所有參數傳遞本質上皆為 <strong>Call-by-Value（傳值）</strong>。
- 若要在函式內修改呼叫端變數，必須傳入其位址（俗稱 <strong>Call-by-Address</strong>）：

```c
void swap(int *x, int *y) {
    int temp = *x;
    *x = *y;
    *y = temp;
}
// 呼叫方式：swap(&a, &b);
```

</div>
</div>
</div>

<!--
陣列衰變（Array Decay）解釋了為何將陣列傳入 C 函式時（例如 void sort(int a[], int n)），函式內部無法再用 sizeof(a) 取得陣列長度，因為形參 a 實際上已退化為 int * 指標，必須額外傳入元素個數 n。這正是 Horowitz & Sahni 課本中所有陣列演算法都同時接收 (int list[], int n) 兩個參數的根本原因。
-->

---
<!-- header: '0.2 陣列與參數傳遞' -->

## 二級指標 (`**`)：為何鏈結串列需要 `Node **`？

<div class="card-deck">
<div class="two-columns-64">
<div class="card">

### 🧩 經典情境：在函式內修改呼叫端的指標本身

假設我們要寫一個函式 `push_front`，把新節點插到鏈結串列最前端並更新 `head`：

```c
// ❌ 錯誤寫法：只修改了區域複本 h，呼叫端的 head 沒變！
void bad_reset(int *h) {
    h = NULL;
}

// ✅ 正確寫法：傳入指標的位址（二級指標）
void safe_free(int **h) {
    free(*h);
    *h = NULL;   // 直接將呼叫端的指標歸零
}
// 呼叫：safe_free(&p);
```

</div>
<div class="card">

### 🎯 記憶法則（比對表）

| 想在函式內修改的目標 | 形參型別 | 呼叫端傳入 |
| :--- | :--- | :--- |
| 整數 `int x` 的值 | `int *p` | `&x` |
| 指標 `int *p` 的指向 | `int **pp` | `&p` |
| 串列頭 `Node *head` | `Node **headRef` | `&head` |

<div class="callout" style="margin-top:10px;">
<strong>另一種替代設計</strong>：也可回傳更新後的指標（<code>head = push_front(head, val);</code>），兩種寫法在 Horowitz & Sahni 書中都會交替出現！
</div>

</div>
</div>
</div>

<!--
二級指標（Pointer to Pointer）是大二學生進入第四章「鏈結串列」與第五章「二元搜尋樹」時最常卡關的語法。只要緊扣「C 語言永遠是傳值呼叫」的原則即可一眼看穿：若想修改 T 型別的外部變數，函式就必須接收 T*；當外部變數本身的型別就是 Node* 時，對應的形參自然就是 Node**。此頁提前在附錄打通這個關節，能為後續章節省下大量除錯時間。
-->

---
<!-- header: '0.2 CCQ 2' -->

## 🙋 概念核對問答 (CCQ 2)

<div class="ccq-columns">
<div class="ccq-text ccq-box" data-answer="B" data-explain="函式 alloc_fail 採傳值方式接收指標複本 p，將複本指向新配置的 Heap 空間並不會改變呼叫端的 ptr，ptr 仍維持為 NULL（且造成該塊 Heap 記憶體洩漏）。">

若在 `main()` 中執行以下程式碼，呼叫 `alloc_fail(ptr)` 之後 `ptr` 的狀態為何？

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

- A. 呼叫端的 `ptr` 成功指向新配置的整數空間，且解參考值為 `100`
- B. 呼叫端的 `ptr` 仍維持為 `NULL`，且函式內配置的空間發生記憶體洩漏
- C. 編譯器會在編譯階段直接報錯，禁止將 `NULL` 傳入指標參數
- D. 函式結束後系統會自動釋放 `malloc` 空間，並將 `ptr` 設為 `100`

</div>
</div>

<!--
本題是二級指標觀念的經典實戰診斷題。學生常誤以為「只要參數有星號 * 就能修改外面」，忽略了 p = malloc(...) 修改的是「指標變數本身的值」，而非「指標所指向之目標的內容」。要修正此函式，必須將簽章改為 void alloc_ok(int **p) 並以 alloc_ok(&ptr) 呼叫，或改以回傳值 return p。
-->

---
<!-- header: '0.3 結構與節點' -->

## 0.3 結構 (`struct`)、`typedef` 與自我參考結構

<div class="card-deck">
<div class="def-box">
<strong>自我參考結構（Self-Referential Structure）</strong>：一種結構型別，其成員中包含至少一個<strong>指向自身結構型別的指標</strong>。C 語言禁止結構直接包含「自身實例」（否則大小無限大），但允許包含「自身指標」（固定佔 8 bytes），這正是建構鏈結串列、樹與圖形鄰接串列的基石。
</div>

<div class="two-columns-64">
<div class="card">

### 🧱 節點定義與 `.` vs `->` 運算子

```c
typedef struct Node {
    int data;             // 資料欄位
    struct Node *next;    // 指向下一個同型別節點
} Node;

Node a = {10, NULL};      // 實體物件用點號：a.data
Node *p = &a;             // 指標物件用箭頭：p->data
// 語法糖等價關係：p->data ≡ (*p).data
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
  <path d="M 99 72 L 166 72" stroke="#4f46e5" stroke-width="2.2" marker-end="url(#arrN)"/>
  <rect x="170" y="34" width="110" height="58" rx="8" fill="#eef2ff" stroke="#4f46e5" stroke-width="2"/>
  <line x1="228" y1="34" x2="228" y2="92" stroke="#4f46e5" stroke-width="1.8"/>
  <text x="199" y="54" text-anchor="middle" font-size="11" fill="#64748b">data</text>
  <text x="199" y="77" text-anchor="middle" font-size="17" font-weight="700" fill="#1e1b4b">20</text>
  <text x="254" y="54" text-anchor="middle" font-size="11" fill="#64748b">next</text>
  <text x="254" y="77" text-anchor="middle" font-size="12" font-weight="700" fill="#dc2626">NULL</text>
  <text x="65" y="22" text-anchor="middle" font-size="12" font-weight="700" fill="#312e81">head (0x5010)</text>
  <text x="225" y="22" text-anchor="middle" font-size="12" font-weight="700" fill="#312e81">node2 (0x5040)</text>
  <defs>
    <marker id="arrN" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L0,6 L7,3 z" fill="#4f46e5"/></marker>
  </defs>
</svg>
<div style="font-size:14.5px;color:#475569;margin-top:6px;">
注意：在 <code>struct Node</code> 大括號內，別名 <code>Node</code> 尚未定義完成，因此成員必須寫 <code>struct Node *next;</code>。
</div>
</div>
</div>
</div>

<!--
Horowitz & Sahni 第二版在第二章（多項式、稀疏矩陣）與第四章（鏈結串列）大量使用 typedef struct 定義節點與結構指標。撰寫自我參考結構時，務必留意 C 語言的作用域規則：結構體大括號結束前，typedef 別名尚未生效，因此內部指標成員必須使用結構標籤名稱 struct Node *next。此外，(*p).data 之所以需要括號，是因為點號 . 的優先權高於解參考 *，故實務上統一使用箭頭運算子 p->data 以兼顧可讀性與安全性。
-->

---
<!-- header: '0.4 動態記憶體' -->

## 0.4 動態記憶體管理函式家族 (`<stdlib.h>`)

<div class="card-deck">

| 函式 | 語法原型 | 初始化狀態 | 典型資料結構應用 |
| :--- | :--- | :--- | :--- |
| **`malloc`** | `void *malloc(size_t size)` | **未初始化（垃圾值）** | 配置單一節點或動態陣列 |
| **`calloc`** | `void *calloc(size_t n, size_t size)` | **全部清零（0 / NULL）** | 鄰接矩陣、雜湊表桶陣列 |
| **`realloc`** | `void *realloc(void *ptr, size_t new_size)` | 保留舊資料，新增區未初始化 | 動態堆疊／陣列倍增擴容 |
| **`free`** | `void free(void *ptr)` | 歸還 Heap，**不改變 `ptr` 值** | 刪除節點、銷毀整體結構 |

<div class="two-columns">
<div class="card">

### 🛡️ Horowitz & Sahni 標準配置巨集

```c
#define MALLOC(p, s) \
  if (!((p) = malloc(s))) { \
    fprintf(stderr, "Insufficient memory\n"); \
    exit(EXIT_FAILURE); \
  }
```

</div>
<div class="card">

### ✅ 安全配置與釋放標準範本

```c
int *a = (int *)malloc(n * sizeof(int));
if (a == NULL) exit(EXIT_FAILURE);
// ... 使用陣列 a[0..n-1] ...
free(a);
a = NULL;   // 防止後續誤用成為懸空指標！
```

</div>
</div>
</div>

<!--
Horowitz & Sahni 第二版特別定義了 MALLOC(p, s) 與 REALLOC(p, s) 巨集，強調在資料結構實作中「永遠必須檢查記憶體配置是否回傳 NULL」。此外，realloc 在擴容失敗時會回傳 NULL 且不釋放原本的 ptr，因此絕不可直接寫 ptr = realloc(ptr, new_size)，而應先以暫存指標 tmp 接收，確認 tmp != NULL 後再指派給 ptr，以免覆蓋原位址造成記憶體洩漏。
-->

---
<!-- header: '0.4 動態記憶體' -->

## C 指標四大常見地雷區（Common Pitfalls）

<div class="card-deck">
<div class="two-columns">
<div class="pitfall-card">

### ⚠️ 1. 記憶體洩漏 (Memory Leak)
配置了 Heap 空間，卻在沒有 <code>free()</code> 前就覆蓋指標或結束函式，導致該塊記憶體永遠無法回收。
```c
int *p = malloc(sizeof(int));
p = malloc(sizeof(int)); // 第一塊位址遺失！
```

</div>
<div class="pitfall-card">

### ⚠️ 2. 懸空指標 (Dangling Pointer)
呼叫 <code>free(p)</code> 後未將 <code>p = NULL</code>，後續又解參考 <code>*p</code>（Use-After-Free），引發不可預期的資料損毀。
```c
free(p);
*p = 42; // 危險！該記憶體可能已配給他人
```

</div>
</div>
<div class="two-columns">
<div class="pitfall-card">

### ⚠️ 3. 野指標 (Wild Pointer)
宣告局部指標未初始化就直接解參考，指標內含隨機垃圾位址，極易造成程式崩潰。
```c
int *p;   // 未初始化！
*p = 10;  // Undefined Behavior!
```

</div>
<div class="pitfall-card">

### ⚠️ 4. 重複釋放 (Double Free)
對同一塊 Heap 記憶體連續呼叫兩次 <code>free()</code>（常見於兩個別名指標 <code>p</code>、<code>q</code> 指向同一節點），會破壞 Heap 管理結構導致程式異常終止。

</div>
</div>
</div>

<!--
這四類錯誤佔了大二資料結構上機實習除錯時間的八成以上。在實習課中，建議學生編譯時一律開啟 gcc -Wall -Wextra -g -fsanitize=address（AddressSanitizer, ASan），ASan 能在執行期即時捕捉 Memory Leak、Use-After-Free、Double Free 與陣列越界（Buffer Overflow），並精準指出發生錯誤的行號。
-->

---
<!-- header: '0.4 CCQ 3' -->

## 🙋 概念核對問答 (CCQ 3)

<div class="ccq-columns">
<div class="ccq-text ccq-box" data-answer="A" data-explain="呼叫 free(p) 後，p 原本儲存的 Heap 位址並不會自動變成 NULL，且別名 q 也仍存著同一位址；若未歸零就解參考 *q，屬於典型的懸空指標（Dangling Pointer / Use-After-Free）錯誤。">

執行以下程式碼片段後，針對最後一行 `*q = 99;` 的敘述何者正確？

```c
int *p = (int *)malloc(sizeof(int));
*p = 50;
int *q = p;
free(p);
*q = 99;
```

- A. 產生懸空指標（Dangling Pointer）存取錯誤，屬於未定義行為
- B. 系統偵測到 `q` 仍指向該空間，因此會延後釋放並安全寫入 `99`
- C. 呼叫 `free(p)` 會自動將 `p` 與 `q` 同步設為 `NULL` 以防止誤寫
- D. 此段程式屬於單純的記憶體洩漏錯誤，但數值 `99` 仍可保證正確

</div>
</div>

<!--
本題點出 C 語言沒有垃圾回收（Garbage Collection）也沒有引用計數（Reference Counting）的事實。當 p 與 q 指向同一塊 Heap 記憶體（Aliasing），free(p) 會立刻歸還底層空間，q 瞬間成為懸空指標。這在實作鏈結串列刪除節點或二元樹釋放子樹時尤須謹慎，必須先保存 next 指標再 free 當前節點。
-->

---
<!-- _class: lab-slide -->
<!-- header: '🧪 記憶體模擬器' -->

## 🧪 互動實驗室：Stack / Heap 記憶體指標模擬器

<div class="sim-lab" id="c-mem-sim">
  <div class="sim-controls">
    <button class="sim-btn primary" data-act="malloc">1. p = malloc(int)</button>
    <button class="sim-btn" data-act="set42">2. *p = 42</button>
    <button class="sim-btn" data-act="alias">3. q = p (建立別名)</button>
    <button class="sim-btn" data-act="free">4. free(p)</button>
    <button class="sim-btn" data-act="useq">5. *q = 99 (測試懸空)</button>
    <button class="sim-btn" data-act="nullify">6. p = q = NULL</button>
    <button class="sim-btn" data-act="reset">↺ 重設</button>
    <a class="sim-btn" href="../../LabDemo/u00_c_review/demo/index.html" target="_blank" style="margin-left:auto;text-decoration:none;">🔗 開啟完整沙盒</a>
  </div>
  <div class="two-columns" style="gap:14px;">
    <div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:10px;padding:12px;">
      <div style="font-weight:800;color:#312e81;margin-bottom:8px;">📦 Stack 區（指標變數）</div>
      <div id="sim-stack-view" style="display:flex;flex-direction:column;gap:8px;font-family:monospace;font-size:15px;"></div>
    </div>
    <div style="background:#f0fdf4;border:1px solid #86efac;border-radius:10px;padding:12px;">
      <div style="font-weight:800;color:#14532d;margin-bottom:8px;">🧱 Heap 區（動態配置空間）</div>
      <div id="sim-heap-view" style="display:flex;flex-direction:column;gap:8px;font-family:monospace;font-size:15px;"></div>
    </div>
  </div>
  <div class="sim-status" id="sim-c-status">👉 請依序點擊上方按鈕（1 ➔ 2 ➔ 3 ➔ 4 ➔ 5），觀察 Stack 指標與 Heap 記憶體狀態變化！</div>
</div>

<!--
此互動模擬器可直接於課堂簡報中現場操作：依序展示 malloc 配置、解參考寫入、別名指標建立（q = p）、free 釋放後指標位址並未消失的現象，以及嘗試對懸空指標 *q 寫入時產生的 Use-After-Free 警報。學生也可點擊右上角開啟 LabDemo/u00_c_review/demo/index.html 進行更完整的多節點動態配置與結構鏈結實驗。
-->

---
<!-- header: '觀念總整理' -->

## 附錄觀念總整理與 Lab 00 簽退實習

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 📋 資料結構必備 C 語法速查表

| 核心概念 | 關鍵語法 | 資料結構用途 |
| :--- | :--- | :--- |
| 取址 / 解參考 | `&x`、`*p` | 傳址呼叫、節點存取 |
| 陣列與指標 | `a[i] == *(a+i)` | 動態陣列與多項式 |
| 二級指標 | `Node **head` | 函式內修改串列頭指標 |
| 自我參考結構 | `struct Node *next` | 鏈結串列、樹、圖 |
| 動態記憶體 | `malloc` / `free` | 執行期動態增刪節點 |

</div>
<div class="card">

### 💻 本週電腦教室簽退實習（Lab 00）

- **實習套件**：`LabDemo/u00_c_review/`
- **必做任務（通過全部測資即可簽退）**：
  1. `swap_int(int *a, int *b)`：傳址交換兩整數。
  2. `create_scaled_array(int n, int factor)`：以 `malloc` 配置長度 `n` 陣列並填入 `i * factor`。
  3. `prepend_node(Node **head, int val)`：以二級指標在串列頭插入新節點並支援 `free_list`。
- **自動驗收指令**：`make -C LabDemo/u00_c_review test`

</div>
</div>
</div>

<!--
在進入下一頁 10 題自我測驗前，請確認已掌握這張速查表的五個核心工具。本週電腦教室兩堂課的簽退實習（Lab 00）將直接演練這三道題目，並透過內附的自動化測試程式 test_runner.c 與 AddressSanitizer 檢查零記憶體洩漏，確保所有同學都具備撰寫後續九章資料結構的 C 語言基本功。
-->

---
<!-- _class: quiz-slide -->
<!-- header: '📝 10 題測驗' -->

## 📝 附錄自我評量：10 題測驗（即時計分／可重新練習）

<div class="chapter-quiz" data-quiz-id="ds-app-c-tw">
<script type="application/json" class="cq-data">
[
  {"q":"1. 關於 C 語言指標變數的大小 sizeof(p)（在 64 位元作業系統下），下列敘述何者正確？","opts":["A. 指向 int 的指標佔 4 bytes，指向 double 的指標佔 8 bytes","B. 不論指向哪種資料型別，指標變數本身的大小一律為 8 bytes","C. 指向 struct 的指標大小等於該 struct 所有成員大小的總和","D. 未初始化的指標變數其大小在執行期才會動態決定為 0 bytes"],"ans":1,"exp":"指標儲存的是記憶體位址，在 64 位元系統中任何型別的指標（int*、double*、struct Node*）本身一律佔 8 bytes。"},
  {"q":"2. 若 int a[5] = {2, 4, 6, 8, 10}; 且 int *p = a;，則運算式 *(p + 3) 的值為何？","opts":["A. 結果為 5（指標位址直接加上整數 3）","B. 結果為 6（對應陣列索引 2 的元素）","C. 結果為 8（對應陣列索引 3 的元素）","D. 結果為 10（對應陣列索引 4 的元素）"],"ans":2,"exp":"指標運算 p + 3 會依 sizeof(int) 移動 3 個元素，指向 a[3]，解參考後為 8。"},
  {"q":"3. 在宣告 int *p, q; 之後，變數 p 與 q 的資料型別分別為何？","opts":["A. p 與 q 兩者皆為指向整數的指標變數","B. p 為指向整數的指標變數，q 為一般整數變數","C. p 為一般整數變數，q 為指向整數的指標變數","D. 此宣告語法不合法，無法通過標準 C 編譯器"],"ans":1,"exp":"星號 * 在 C 語言中綁定於宣告符（declarator）而非型別，因此只有 p 是 int*，q 是一般 int。"},
  {"q":"4. 若要在函式內修改呼叫端的指標變數 head（使 head 指向新建立的節點），函式參數應如何宣告？","opts":["A. 宣告為 Node head 並於函式內直接指派新位址","B. 宣告為 Node *head 並於函式內執行 head = newNode","C. 宣告為 Node **head 並於函式內執行 *head = newNode","D. 宣告為 const Node *head 以防止記憶體位址遺失"],"ans":2,"exp":"C 語言皆為傳值呼叫，欲修改外部 Node* 指標本身，必須傳入其位址，即使用二級指標 Node **head。"},
  {"q":"5. 關於 malloc 與 calloc 兩者的主要差異，下列敘述何者正確？","opts":["A. malloc 會將配置空間全數清零，calloc 則保留原始垃圾值","B. calloc 會將配置空間全數清零，malloc 則保留未初始化內容","C. malloc 配置於 Stack 記憶體區，calloc 配置於 Heap 記憶體區","D. calloc 配置的記憶體在函式結束時會自動釋放，無需呼叫 free"],"ans":1,"exp":"malloc 與 calloc 皆配置於 Heap 且皆須手動 free；差別在於 calloc 會將所有位元組初始化為 0。"},
  {"q":"6. 在撰寫自我參考結構 struct Node 時，下列哪一種成員宣告方式是合法的？","opts":["A. struct Node next;（直接包含自身結構實體）","B. Node *next;（在 typedef 完成前即使用別名）","C. struct Node *next;（包含指向自身結構的指標）","D. void next;（宣告空型別作為彈性連結欄位）"],"ans":2,"exp":"結構不可包含自身實體（大小會無限遞迴），且在結構大括號結束前 typedef 別名尚未生效，故須寫 struct Node *next;。"},
  {"q":"7. 已知 Node *p 指向一個有效的 Node 結構，下列哪一個寫法與 p->data 完全等價？","opts":["A. *p.data（先存取成員再進行指標解參考）","B. (*p).data（先對指標解參考再存取成員）","C. &p.data（取得結構成員的記憶體起始位址）","D. p.&data（透過指標間接取得欄位偏移位址）"],"ans":1,"exp":"點號 . 的優先權高於 *，因此必須加上括號寫為 (*p).data，箭頭運算子 p->data 正是其語法糖。"},
  {"q":"8. 呼叫 free(p); 之後，緊接著寫上 p = NULL; 的主要目的為何？","opts":["A. 強制作業系統立刻將該區塊所有位元組覆寫為零","B. 避免 p 成為懸空指標，防止後續誤用或重複釋放","C. 通知編譯器加速釋放該變數在 Stack 中的空間","D. 將原本配置的 Heap 記憶體容量擴大一倍備用"],"ans":1,"exp":"free(p) 不會修改 p 儲存的舊位址；將 p 設為 NULL 可避免後續誤判為有效指標或發生 Double Free（free(NULL) 是安全的無操作）。"},
  {"q":"9. 下列哪一種情況最精確地描述了「記憶體洩漏（Memory Leak）」？","opts":["A. 對尚未初始化的區域指標變數執行解參考寫入","B. 對已經呼叫過 free() 的指標位址再度存取其數值","C. 動態配置了 Heap 空間卻在失去所有指向它的指標前未呼叫 free()","D. 函式遞迴呼叫層數過深導致 Stack 記憶體空間耗盡"],"ans":2,"exp":"當程式遺失指向某塊已配置 Heap 空間的最後一個指標且未釋放它，該空間在程式結束前皆無法回收，即為記憶體洩漏。"},
  {"q":"10. 將陣列 int arr[10] 傳入函式 void foo(int a[]) 後，在 foo 內部執行 sizeof(a) 會得到什麼結果？","opts":["A. 得到整個陣列的總位元組數（例如 40 bytes）","B. 得到陣列的元素總個數（即整數 10）","C. 得到指標變數本身的大小（64 位元系統下為 8 bytes）","D. 編譯器報錯，因為函式內部禁止對參數使用 sizeof"],"ans":2,"exp":"陣列作為函式參數時會發生 Array Decay，形參 int a[] 等同於 int *a，故 sizeof(a) 回傳的是指標大小而非陣列大小。"}
]
</script>
</div>

<!--
本頁內建 10 題附錄 C 語言自我評量測驗，涵蓋指標大小、指標運算、宣告語意、二級指標、malloc/calloc、自我參考結構、箭頭運算子、懸空指標、記憶體洩漏與陣列衰變等十大核心考點。學生作答完畢按下「送出計分」即可獲得總分與逐題詳解，並可隨時點擊「重新自我練習」反覆刷題鞏固觀念。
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


    /* Per-section CCQ Progressive Enhancement */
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
          feedback.innerHTML = (ok ? (isEn ? '✅ Correct! ' : '✅ 答對了！') : (isEn ? '❌ Not quite. Correct answer: ' + correctLetter + '. ' : '❌ 再想想！正確答案為 ' + correctLetter + '。')) + explainText;
        });
        buttons.push(btn);
        optList.appendChild(btn);
      });
      ul.replaceWith(optList);
      box.appendChild(feedback);
    });

    /* C Memory Simulator */
    var sim = document.getElementById('c-mem-sim');
    if (sim && !sim.dataset.simReady) {
      sim.dataset.simReady = 'true';
      var state = { p: 'NULL', q: 'NULL', heapAllocated: false, heapVal: '???', status: '' };
      function renderSim(msg) {
        var st = document.getElementById('sim-stack-view');
        var hp = document.getElementById('sim-heap-view');
        var sb = document.getElementById('sim-c-status');
        if (!st || !hp || !sb) return;
        st.innerHTML =
          '<div style="background:#fff;border:1px solid #818cf8;border-radius:6px;padding:8px 10px;display:flex;justify-content:space-between;"><span>int *p (0x1008)</span><strong style="color:' + (state.p === '0x5000' && !state.heapAllocated ? '#dc2626' : '#4f46e5') + '">' + state.p + (state.p === '0x5000' && !state.heapAllocated ? ' (Dangling!)' : '') + '</strong></div>' +
          '<div style="background:#fff;border:1px solid #818cf8;border-radius:6px;padding:8px 10px;display:flex;justify-content:space-between;"><span>int *q (0x1010)</span><strong style="color:' + (state.q === '0x5000' && !state.heapAllocated ? '#dc2626' : '#0284c7') + '">' + state.q + (state.q === '0x5000' && !state.heapAllocated ? ' (Dangling!)' : '') + '</strong></div>';
        hp.innerHTML = state.heapAllocated
          ? '<div style="background:#fff;border:2px solid #16a34a;border-radius:6px;padding:12px;display:flex;justify-content:space-between;"><span>0x5000 [4 bytes, 已配置]</span><strong style="color:#166534;font-size:18px;">' + state.heapVal + '</strong></div>'
          : '<div style="background:#f1f5f9;border:1.5px dashed #94a3b8;border-radius:6px;padding:12px;color:#64748b;text-align:center;">0x5000 [未配置 / 已歸還 OS]</div>';
        if (msg) sb.innerHTML = msg;
      }
      renderSim();
      sim.querySelectorAll('.sim-btn[data-act]').forEach(function(b) {
        b.addEventListener('click', function() {
          var act = b.dataset.act;
          if (act === 'malloc') {
            state.heapAllocated = true; state.heapVal = '??? (垃圾值)'; state.p = '0x5000';
            renderSim(isEn ? '✅ malloc(sizeof(int)) allocated 4 bytes at 0x5000. p now holds 0x5000.' : '✅ 執行 malloc：在 Heap 0x5000 配置 4 bytes（未初始化），p 指向 0x5000。');
          } else if (act === 'set42') {
            if (state.p !== '0x5000' || !state.heapAllocated) {
              renderSim(isEn ? '❌ Segmentation Fault! p does not point to valid Heap memory.' : '❌ 區段錯誤！p 目前未指向有效的 Heap 空間，請先執行 malloc。');
            } else {
              state.heapVal = '42';
              renderSim(isEn ? '✅ *p = 42 wrote 42 into Heap address 0x5000.' : '✅ 執行 *p = 42：透過指標將數值 42 寫入 Heap 位址 0x5000。');
            }
          } else if (act === 'alias') {
            state.q = state.p;
            renderSim(isEn ? '🔗 q = p copied address ' + state.p + '. Both p and q now alias the same block.' : '🔗 執行 q = p：將位址 ' + state.p + ' 複製給 q，兩者指向同一塊記憶體（Aliasing）。');
          } else if (act === 'free') {
            if (!state.heapAllocated) {
              renderSim(isEn ? '⚠️ Double Free or invalid free! Nothing allocated at 0x5000.' : '⚠️ 警報：0x5000 目前並未配置（重複釋放會引發 Double Free 崩潰）！');
            } else {
              state.heapAllocated = false; state.heapVal = '已釋放';
              renderSim(isEn ? '⚠️ free(p) returned 0x5000 to OS, but p and q STILL hold 0x5000 (Dangling Pointers!).' : '⚠️ 執行 free(p)：0x5000 已歸還系統，但 p 與 q 仍殘留舊位址 0x5000（懸空指標）！');
            }
          } else if (act === 'useq') {
            if (state.q === 'NULL') renderSim(isEn ? '❌ Null Pointer Dereference! q is NULL.' : '❌ 空指標解參考！q 目前為 NULL。');
            else if (!state.heapAllocated) renderSim(isEn ? '🚨 USE-AFTER-FREE BUG! Writing *q = 99 to freed address 0x5000 corrupts Heap!' : '🚨 懸空指標警報（Use-After-Free）！0x5000 已釋放卻仍執行 *q = 99，屬嚴重未定義行為！');
            else { state.heapVal = '99'; renderSim(isEn ? '✅ *q = 99 updated 0x5000 to 99.' : '✅ 執行 *q = 99：成功將 0x5000 更新為 99。'); }
          } else if (act === 'nullify') {
            state.p = 'NULL'; state.q = 'NULL';
            renderSim(isEn ? '🛡️ Safe! Both p and q are reset to NULL.' : '🛡️ 安全收尾：將 p 與 q 歸零為 NULL，徹底消除懸空指標風險。');
          } else if (act === 'reset') {
            state = { p: 'NULL', q: 'NULL', heapAllocated: false, heapVal: '???' };
            renderSim(isEn ? '↺ Simulator reset.' : '↺ 已重設模擬器，請重新實驗！');
          }
        });
      });
    }

    /* 10-Question Chapter Scored Quiz Engine */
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

      root.innerHTML = '';
      root.appendChild(topbar); root.appendChild(body); root.appendChild(footer);

      function renderQuiz() {
        pills.innerHTML = '';
        questions.forEach(function(item, idx) {
          var p = document.createElement('button');
          p.type = 'button';
          p.className = 'cq-pill';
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
          scoreBadge.textContent = (isEn ? 'Score: ' : '總分：') + score + ' / ' + questions.length + ' (' + Math.round(score * 100 / questions.length) + '%)';
        } else {
          scoreBadge.textContent = (isEn ? 'Answered: ' : '已作答：') + doneCount + ' / ' + questions.length;
        }

        var qObj = questions[cur];
        body.innerHTML = '<div class="cq-question-text"></div><div class="cq-options"></div><div class="cq-explain"></div>';
        body.querySelector('.cq-question-text').textContent = qObj.q;
        var optsDiv = body.querySelector('.cq-options');
        qObj.opts.forEach(function(optText, oIdx) {
          var ob = document.createElement('button');
          ob.type = 'button';
          ob.className = 'cq-opt';
          ob.textContent = optText;
          if (answers[cur] === oIdx) ob.classList.add('is-selected');
          if (graded) {
            if (oIdx === qObj.ans) ob.classList.add('is-right');
            else if (answers[cur] === oIdx) ob.classList.add('is-wrong');
          }
          ob.addEventListener('click', function() {
            if (graded) return;
            answers[cur] = oIdx;
            renderQuiz();
          });
          optsDiv.appendChild(ob);
        });

        var expDiv = body.querySelector('.cq-explain');
        if (graded) {
          expDiv.classList.add('is-visible');
          expDiv.textContent = (isEn ? '💡 Explanation: ' : '💡 解析：') + qObj.exp;
        }

        footer.innerHTML = '';
        var leftG = document.createElement('div'); leftG.style.display = 'flex'; leftG.style.gap = '8px';
        var prevB = document.createElement('button'); prevB.type = 'button'; prevB.className = 'sim-btn';
        prevB.textContent = isEn ? '← Prev' : '← 上一題';
        prevB.disabled = (cur === 0);
        prevB.addEventListener('click', function() { if (cur > 0) { cur--; renderQuiz(); } });
        var nextB = document.createElement('button'); nextB.type = 'button'; nextB.className = 'sim-btn';
        nextB.textContent = isEn ? 'Next →' : '下一題 →';
        nextB.disabled = (cur === questions.length - 1);
        nextB.addEventListener('click', function() { if (cur < questions.length - 1) { cur++; renderQuiz(); } });
        leftG.appendChild(prevB); leftG.appendChild(nextB);

        var rightG = document.createElement('div'); rightG.style.display = 'flex'; rightG.style.gap = '8px';
        var submitB = document.createElement('button'); submitB.type = 'button'; submitB.className = 'sim-btn primary';
        submitB.textContent = isEn ? '✅ Submit & Grade' : '✅ 送出計分';
        submitB.disabled = graded;
        submitB.addEventListener('click', function() { graded = true; renderQuiz(); });
        var resetB = document.createElement('button'); resetB.type = 'button'; resetB.className = 'sim-btn';
        resetB.textContent = isEn ? '↺ Practice Again' : '↺ 重新自我練習';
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
