---
marp: true
theme: ds-theme
_class: lead
paginate: true
html: true
header: 'Ch04 鏈結串列'
footer: '[nlh·teach](https://nlhsueh.github.io/teach/) · [資料結構 (DS)](../../index.html) <span class="footer-nav-group"><a class="footer-ch-nav" href="slide03t_stacks_queues.html" title="上一章：Ch03 堆疊與佇列" aria-label="上一章：Ch03 堆疊與佇列">‹</a></span>'
---

# Ch04 鏈結串列

### Singly, Circular & Doubly Linked Lists, Inversion & Polynomials

逢甲大學 資訊工程學系 ｜ 薛念林 教授 (Prof. Nien-Lin Hsueh)

> 「當資料不再被強迫擠進連續記憶體，指標賦予我們 O(1) 任意插刪的自由——鏈結串列是從線性結構邁向樹與圖的必經橋樑。」

<!--
本章對應 Horowitz & Sahni《Fundamentals of Data Structures in C (2nd Ed.)》第四章。承接第三章尾聲「多重堆疊在連續陣列中被迫頻繁搬移」的痛點，本章全面導入動態指標結構——鏈結串列（Linked Lists）。課程涵蓋單向鏈結串列、鏈結堆疊與佇列、經典三指標原地反轉（invert）、環狀鏈結串列與可用空間池（avail / cerase）、鏈結多項式與等價類別，以及具備 O(1) 雙向移動與刪除能力的雙向鏈結串列（Doubly Linked List）。
-->

---
<!-- _class: outline-slide -->
<!-- header: '重點導讀' -->

## 本章重點導讀 (Outline)

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 🗺️ 核心章節與學習路徑

- [**4.1 單向鏈結串列與基本插刪操作**](#3)
  陣列 vs 串列權衡、節點指標重接順序
- [**4.2 鏈結堆疊與鏈結佇列**](#6)
  突破固定容量限制、`front`/`rear` 雙指標維護
- [**4.3 串列反轉 (`invert`) 與環狀鏈結串列**](#8)
  三指標原地反轉、`last` 指標與 `O(1)` 整條釋放 `cerase`
- [**4.4 經典應用：鏈結多項式與等價類別**](#12)
  標頭節點（Header Node）與 `O(m + n)` 等價分群
- [**4.5 雙向鏈結串列 (Doubly Linked List)**](#14)
  `llink`/`rlink` 雙向指標、`O(1)` 刪除與音樂清單模擬

</div>
<div class="card">

### 🎯 學習目標與課堂互動檢核

- <strong>精準重接指標</strong>：零遺漏掌握插入、刪除與三指標反轉的先後順序，避免斷鏈與記憶體洩漏。
- <strong>靈活選用串列變體</strong>：能依據需求決定使用單向、環狀（配 <code>last</code>）、標頭節點或雙向鏈結串列。
- <strong>連結真實應用</strong>：透過 Lab 04 體驗環狀雙向音樂播放清單，並以 C 完成串列反轉、有序合併與雙向刪除。
- <strong>互動與評量</strong>：
  - 隨堂測驗：[CCQ 1](#5) ｜ [CCQ 2](#11) ｜ [CCQ 3](#17) ｜ [CCQ 4](#18)
  - 互動模擬：[三指標反轉模擬](#9) ｜ [雙向播放清單模擬](#16)
  - 章末評量：[觀念總整理](#19) ｜ [10 題自動計分測驗](#20)

</div>
</div>
</div>

<!--
本章五個小節由淺入深：4.1 建立鏈結與陣列的本質差異及插刪紀律；4.2 實作無容量上限的堆疊與佇列；4.3 深入三指標反轉演算法與環狀串列技巧；4.4 應用於多項式與等價類別分群；4.5 介紹雙向鏈結串列並以互動模擬器呈現真實音樂播放清單操作。
-->

---
<!-- header: '4.1 單向鏈結串列' -->

## 4.1 單向鏈結串列：陣列 vs 鏈結串列權衡

<div class="card-deck">
<div class="def-box">
<strong>單向鏈結串列（Singly Linked List）</strong>：由零個或多個配置於 Heap 的節點（Node）串接而成，每個節點包含資料欄位 <code>data</code> 與指向下一個節點的指標 <code>link</code>（尾節點指向 <code>NULL</code>）。
</div>

### 📊 陣列（Array）vs 鏈結串列（Linked List）核心比較

| 比較維度 | 連續陣列（Array） | 單向鏈結串列（Linked List） |
| :--- | :---: | :---: |
| **記憶體配置** | 連續區塊（支援快取局部性） | 分散配置於 Heap（額外存指標） |
| **隨機存取第 `k` 項** | **`O(1)`** ✅ | `O(n)` ❌（須從頭循序走訪） |
| **已知位置後方插入／刪除** | `O(n)` ❌（須搬移後方元素） | **`O(1)`** ✅（僅改寫 1–2 個指標） |
| **前端插入／刪除** | `O(n)` ❌ | **`O(1)`** ✅ |
| **動態擴容成本** | 須 `realloc` 複製 | 隨時 `malloc` 單一節點 |

</div>

<!--
選擇陣列或鏈結串列沒有絕對勝負，取決於應用程式的存取模式：若高度依賴索引隨機存取（如二元搜尋、矩陣運算），連續陣列因 O(1) 定址與優異的 CPU Cache 命中率遠勝串列；若需要頻繁在已知節點旁進行插入、刪除或串列合併（如多項式、作業系統行程佇列），鏈結串列則能徹底免除 O(n) 元素搬移。
-->

---
<!-- header: '4.1 單向鏈結串列' -->

## 單向鏈結串列的插入與刪除（指標重接紀律）

<div class="card-deck">
<div class="two-columns">
<div class="card">

### ➕ 在節點 `x` 後方插入新節點 `temp`

```c
// ✅ 正確順序：先接後面，再斷前面！
temp->link = x->link;
x->link = temp;

// ❌ 錯誤順序：若先寫 x->link = temp，
// 原本 x 後方整條串列的位址會瞬間遺失！
```

### 🗑️ 刪除節點 `x`（已知前驅節點 `trail`）

```c
if (trail != NULL) trail->link = x->link;
else               *first = (*first)->link;
free(x); // 務必歸還 Heap 空間！
```

</div>
<div class="card" style="display:flex;flex-direction:column;justify-content:center;align-items:center;">
<svg class="diagram-svg" viewBox="0 0 360 195" width="100%" height="185" role="img" aria-label="Singly Linked List Insert After x">
  <text x="180" y="20" text-anchor="middle" font-size="13.5" font-weight="800" fill="#312e81">插入紀律：① temp-&gt;link = x-&gt;link ➔ ② x-&gt;link = temp</text>
  <rect x="18" y="46" width="90" height="44" rx="7" fill="#eef2ff" stroke="#4f46e5" stroke-width="2"/>
  <line x1="74" y1="46" x2="74" y2="90" stroke="#4f46e5"/><text x="46" y="73" text-anchor="middle" font-size="14" font-weight="700" fill="#1e1b4b">x (20)</text>
  <rect x="242" y="46" width="90" height="44" rx="7" fill="#eef2ff" stroke="#4f46e5" stroke-width="2"/>
  <line x1="298" y1="46" x2="298" y2="90" stroke="#4f46e5"/><text x="270" y="73" text-anchor="middle" font-size="14" font-weight="700" fill="#1e1b4b">30</text>
  <path d="M 108 68 L 238 68" stroke="#94a3b8" stroke-width="2" stroke-dasharray="5,4" marker-end="url(#lGray)"/>
  <text x="173" y="60" text-anchor="middle" font-size="11.5" fill="#dc2626">原連結 (斷開)</text>
  <rect x="128" y="132" width="96" height="44" rx="7" fill="#dcfce7" stroke="#16a34a" stroke-width="2"/>
  <line x1="188" y1="132" x2="188" y2="176" stroke="#16a34a"/><text x="158" y="159" text-anchor="middle" font-size="14" font-weight="700" fill="#14532d">temp(25)</text>
  <path d="M 210 154 Q 260 154 270 94" fill="none" stroke="#16a34a" stroke-width="2.4" marker-end="url(#lGrn)"/>
  <text x="276" y="142" font-size="12" font-weight="800" fill="#166534">① 先接後</text>
  <path d="M 92 90 Q 92 154 124 154" fill="none" stroke="#4f46e5" stroke-width="2.4" marker-end="url(#lBlu)"/>
  <text x="64" y="142" font-size="12" font-weight="800" fill="#312e81">② 再接前</text>
  <defs>
    <marker id="lGray" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto"><path d="M0,0 L0,6 L6,3 z" fill="#94a3b8"/></marker>
    <marker id="lGrn" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto"><path d="M0,0 L0,6 L6,3 z" fill="#16a34a"/></marker>
    <marker id="lBlu" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto"><path d="M0,0 L0,6 L6,3 z" fill="#4f46e5"/></marker>
  </defs>
</svg>
</div>
</div>
</div>

<!--
「先接後、再改前」是所有鏈結結構修改的鐵則。在單向鏈結串列中，由於每個節點只知道下一個節點而不知前一個節點，刪除任意節點 x 時必須同時握有其前驅指標 trail（若 x 就是第一個節點則 trail == NULL，須更新 *first 頭指標）。
-->

---
<!-- header: '4.1 CCQ 1' -->

## 🙋 概念核對問答 (CCQ 1)

<div class="ccq-columns">
<div class="ccq-text ccq-box" data-answer="D" data-explain="先執行 x->link = temp 會立刻覆蓋原本指向後半段串列的指標，接著執行 temp->link = x->link 會讓 temp->link 指向 temp 自己，形成無限自迴圈並導致後半段串列全部洩漏！">

欲在單向鏈結串列的節點 `x` 後方插入新節點 `temp`，若不小心把兩行程式碼寫反成以下順序，會發生什麼後果？

```c
x->link = temp;
temp->link = x->link;
```

- A. 程式仍可正確插入 `temp`，只是走訪順序會變成反序
- B. 編譯器會在編譯階段直接偵測出循環參照並拒絕編譯
- C. 僅會略過 `temp` 節點，原本 `x` 後方的串列仍完整保留
- D. 原本 `x` 後方的串列位址全部遺失，且 `temp->link` 會指向自身形成無窮迴圈

</div>
</div>

<!--
這個錯誤是大二學生第一次寫鏈結串列最常犯的 bug。透過手畫兩步指標變化，可以清楚看見第二行 temp->link = x->link 其實等同於 temp->link = temp，造成程式走訪時卡死在無窮迴圈。
-->

---
<!-- header: '4.2 鏈結堆疊與佇列' -->

## 4.2 鏈結堆疊 (Linked Stack) 與鏈結佇列 (Linked Queue)

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 📦 鏈結堆疊（`top` 位於串列頭）

- **為何把 `top` 放在串列頭？**
  - 前端插入（`Push`）：`O(1)`
  - 前端刪除（`Pop`）：`O(1)`
  - （若放串列尾，單向串列 `Pop` 須 `O(n)` 找前驅！）

<svg class="diagram-svg" viewBox="0 0 320 75" width="100%" height="72" role="img" aria-label="Linked Stack Diagram">
  <text x="26" y="42" font-size="13" font-weight="800" fill="#dc2626">top➔</text>
  <rect x="64" y="18" width="66" height="36" rx="6" fill="#e0e7ff" stroke="#4f46e5"/><text x="97" y="41" text-anchor="middle" font-size="13" font-weight="700">C | •</text>
  <path d="M 130 36 L 158 36" stroke="#4f46e5" stroke-width="2" marker-end="url(#lsA)"/>
  <rect x="162" y="18" width="66" height="36" rx="6" fill="#eef2ff" stroke="#4f46e5"/><text x="195" y="41" text-anchor="middle" font-size="13" font-weight="700">B | •</text>
  <path d="M 228 36 L 256 36" stroke="#4f46e5" stroke-width="2" marker-end="url(#lsA)"/>
  <rect x="260" y="18" width="52" height="36" rx="6" fill="#eef2ff" stroke="#4f46e5"/><text x="286" y="41" text-anchor="middle" font-size="12" font-weight="700">A | ∅</text>
  <defs><marker id="lsA" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0,0 L0,6 L6,3 z" fill="#4f46e5"/></marker></defs>
</svg>

</div>
<div class="card">

### 🚶 鏈結佇列（`front` 在頭、`rear` 在尾）

- **前端出隊 `deleteq`**：從 `front` 刪除 ➔ **`O(1)`**
- **尾端入隊 `addq`**：從 `rear->link` 插入並更新 `rear` ➔ **`O(1)`**
- 徹底擺脫固定容量上限與假性溢位，可同時維護任意多個獨立堆疊／佇列！

<svg class="diagram-svg" viewBox="0 0 320 75" width="100%" height="72" role="img" aria-label="Linked Queue Diagram">
  <text x="22" y="14" font-size="12" font-weight="800" fill="#0284c7">front ↓</text>
  <text x="275" y="14" font-size="12" font-weight="800" fill="#16a34a">rear ↓</text>
  <rect x="18" y="22" width="70" height="36" rx="6" fill="#e0f2fe" stroke="#0284c7"/><text x="53" y="45" text-anchor="middle" font-size="13" font-weight="700">A | •</text>
  <path d="M 88 40 L 122 40" stroke="#0284c7" stroke-width="2" marker-end="url(#lqA)"/>
  <rect x="126" y="22" width="70" height="36" rx="6" fill="#f0f9ff" stroke="#0284c7"/><text x="161" y="45" text-anchor="middle" font-size="13" font-weight="700">B | •</text>
  <path d="M 196 40 L 230 40" stroke="#0284c7" stroke-width="2" marker-end="url(#lqA)"/>
  <rect x="234" y="22" width="76" height="36" rx="6" fill="#dcfce7" stroke="#16a34a"/><text x="272" y="45" text-anchor="middle" font-size="13" font-weight="700">C | ∅</text>
  <defs><marker id="lqA" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0,0 L0,6 L6,3 z" fill="#0284c7"/></marker></defs>
</svg>

</div>
</div>
</div>

<!--
鏈結佇列必須「頭出尾進（front 刪除、rear 插入）」，不可反過來「頭進尾出」，因為單向串列在尾端刪除無法 O(1) 退回前一個節點。
-->

---
<!-- header: '4.2 鏈結堆疊與佇列' -->

## 鏈結佇列 C 實作的兩個必考邊界條件

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 💻 入隊 `addq`（空佇列首節點特例）

```c
void addq(Node **front, Node **rear, int val) {
    Node *t = (Node *)malloc(sizeof(Node));
    t->data = val; t->link = NULL;
    if (*front != NULL) (*rear)->link = t;
    else                *front = t; // 邊界 1：空佇列須同步設 front!
    *rear = t;
}
```

</div>
<div class="card">

### 💻 出隊 `deleteq`（最後一節點特例）

```c
int deleteq(Node **front, Node **rear, int *out) {
    if (*front == NULL) return 0;
    Node *t = *front;
    *out = t->data;
    *front = t->link;
    if (*front == NULL) *rear = NULL; // 邊界 2：清空時須歸零 rear!
    free(t);
    return 1;
}
```

</div>
</div>
<div class="pitfall-card">
<strong>⚠️ 實習課最常踩的坑</strong>：當佇列只剩最後 1 個節點並執行 <code>deleteq</code> 時，若忘記加 <code>if (*front == NULL) *rear = NULL;</code>，<code>rear</code> 會變成指向已釋放節點的<strong>懸空指標（Dangling Pointer）</strong>！
</div>
</div>

<!--
此兩項邊界條件（空佇列首次插入與最後一節點刪除）是檢驗鏈結佇列實作是否嚴謹的標準試金石。
-->

---
<!-- header: '4.3 串列反轉與環狀串列' -->

## 4.3 經典演算法：三指標原地反轉 (`invert`)

<div class="card-deck">
<div class="def-box">
<strong>串列原地反轉（In-Place Inversion）</strong>：僅使用常數額外空間 <strong><code>O(1)</code></strong> 與線性時間 <strong><code>O(n)</code></strong>，透過三個相鄰指標（<code>trail</code>、<code>middle</code>、<code>lead</code>）像毛毛蟲般同步右移並逐一反轉每個節點的 <code>link</code> 方向！
</div>

<div class="two-columns">
<div class="card">

### 💻 Horowitz & Sahni `invert()`（Program 4.16）

```c
Node *invert(Node *lead) {
    Node *middle = NULL, *trail;
    while (lead != NULL) {
        trail = middle;       // 1. trail 跟上 middle
        middle = lead;        // 2. middle 跟上 lead
        lead = lead->link;    // 3. lead 先往右探路（防斷鏈！）
        middle->link = trail; // 4. 反轉 middle 指向 trail
    }
    return middle; // 回傳新的串列頭指標
}
```

</div>
<div class="card">

### 📊 三指標毛毛蟲移動軌跡（`10 ➔ 20 ➔ 30 ➔ NULL`）

| 回合 | `trail` | `middle` | `lead` | 反轉動作 |
| :---: | :---: | :---: | :---: | :--- |
| 初始 | — | `NULL` | `10` | 準備開始 |
| 1 | `NULL` | `10` | `20` | `10->link = NULL` |
| 2 | `10` | `20` | `30` | `20->link = 10` |
| 3 | `20` | `30` | `NULL` | `30->link = 20` |
| 結束 | — | **`30`** | `NULL` | 回傳 `30 ➔ 20 ➔ 10` |

</div>
</div>
</div>

<!--
invert 函式是資料結構面試與期中考的超高頻經典題！四行敘述的順序不可任意調換：必須先讓 lead = lead->link 取得下一個節點位址，才能安心改寫 middle->link = trail，否則後半段串列立即斷鏈。
-->

---
<!-- _class: lab-slide -->
<!-- header: '🧪 串列反轉模擬器' -->

## 🧪 互動模擬器：三指標原地反轉 (`invert`)

<div class="sim-lab" id="ch04-inv-sim">
  <div class="sim-controls">
    <button class="sim-btn primary" id="inv-step-btn">▶ 下一步 (Step)</button>
    <button class="sim-btn" id="inv-auto-btn">⏯ 自動播放</button>
    <button class="sim-btn" id="inv-reset-btn">↺ 重設</button>
    <a class="sim-btn" href="../../LabDemo/u04_linked_lists/demo/index.html" target="_blank" style="margin-left:auto;text-decoration:none;">🔗 完整串列與音樂清單實驗室</a>
  </div>
  <div id="inv-stage" style="display:flex;align-items:center;justify-content:center;gap:8px;min-height:130px;padding:14px;background:#f8fafc;border:1px dashed #cbd5e1;border-radius:10px;font-family:monospace;font-size:18px;flex-wrap:wrap;"></div>
  <div class="sim-status" id="inv-status">👉 點擊「▶ 下一步」觀察 trail、middle、lead 三個指標如何逐步把箭頭方向全部翻轉！</div>
</div>

<!--
此模擬器讓學生親眼見證每個節點的箭頭從 ➔ 翻轉為 ⬅ 的瞬間，並清楚對照 trail、middle、lead 三指標的相對位置。
-->

---
<!-- header: '4.3 串列反轉與環狀串列' -->

## 環狀鏈結串列與 `O(1)` 整條釋放 (`avail` / `cerase`)

<div class="card-deck">
<div class="two-columns">
<div class="card">

### ⭕ 環狀串列的精妙設計：維護 `last` 而非 `first`！

- 尾節點的 `link` 指向頭節點（無 `NULL`）。
- 若指標指向**尾節點 `last`**，則 `last->link` 就是頭節點！
  - **前端插入**：`node->link = last->link; last->link = node;` ➔ **`O(1)`**
  - **尾端插入**：做完前端插入後再 `last = node;` ➔ **`O(1)`**！
  - **合併兩條環狀串列**：只需交換兩條的 `last->link` ➔ **`O(1)`**！

</div>
<div class="card">

### ♻️ 可用空間池 (`avail`) 與 `O(1)` 整條回收 (`cerase`)

- 系統維護一條空閒節點串列 `avail`（取代頻繁呼叫 `malloc`/`free`）。
- 欲釋放一整條長度 `n` 的環狀串列 `ptr`（指向尾節點），**不需 `O(n)` 迴圈**，僅需改寫 3 個指標（**`O(1)`**）：

```c
void cerase(Node **ptr) {
    if (*ptr != NULL) {
        Node *temp = (*ptr)->link; // 暫存頭節點
        (*ptr)->link = avail;      // 尾節點接上舊 avail
        avail = temp;              // avail 改指向新頭節點
        *ptr = NULL;
    }
}
```

</div>
</div>
</div>

<!--
在單向環狀鏈結串列中，把外部入口指標指向「尾節點 last」而非「頭節點 first」是一個極具巧思的設計：只需一個指標就能同時在 O(1) 時間存取頭與尾！而 cerase 更是 Horowitz & Sahni 第四章的精華，示範如何以 O(1) 時間將整條環狀串列瞬間掛回可用節點池 avail。
-->

---
<!-- header: '4.3 CCQ 2' -->

## 🙋 概念核對問答 (CCQ 2)

<div class="ccq-columns">
<div class="ccq-text ccq-box" data-answer="B" data-explain="若指標指向環狀串列尾節點 last，透過 last->link 即可 O(1) 存取頭節點；前端插入與尾端插入皆只需改寫常數個指標，時間皆為 O(1)。">

若有一條單向環狀鏈結串列（Singly Circular Linked List），我們僅保留**單一指標 `last` 指向尾節點**（不另設 `first` 指標），則在該串列的「最前端插入」與「最尾端插入」的時間複雜度分別為何？

- A. 最前端插入為 `O(1)`，最尾端插入為 `O(n)`
- B. 最前端插入為 `O(1)`，最尾端插入為 `O(1)`
- C. 最前端插入為 `O(n)`，最尾端插入為 `O(1)`
- D. 最前端插入為 `O(n)`，最尾端插入為 `O(n)`

</div>
</div>

<!--
反之，若只保留指向頭節點的 first 指標，則不論在前端或尾端插入都必須先花 O(n) 走訪找到尾節點以更新尾節點的回頭指標。這正是為何環狀鏈結串列一律建議指向 last。
-->

---
<!-- header: '4.4 多項式與等價類別' -->

## 4.4 應用一：環狀鏈結多項式與標頭節點 (Header Node)

<div class="card-deck">
<div class="def-box">
<strong>標頭節點（Header Node / Dummy Node）</strong>：置於串列最前端的哨兵節點（對多項式令 <code>expon = -1</code>）。即使多項式為零多項式，串列仍保有此節點（<code>header->link = header</code>），能<strong>徹底消除所有「空串列特例」判斷</strong>！
</div>

<div class="two-columns">
<div class="card">

### 🧮 環狀多項式相加 `cpadd(a, b)`

- 兩多項式皆以 `expon = -1` 的 Header Node 作為環狀起點兼終止哨兵。
- 雙指標 `a = a->link`、`b = b->link` 同步比較指數，直到兩者都繞回 `expon == -1`（`done = TRUE`）自然結束！
- **無須寫額外的收尾 while 迴圈**，因為任一方先繞回 `-1` 時，其指數 `-1` 必小於另一方所有剩餘非負指數！

</div>
<div class="card">

### 💡 為何這比陣列版更強？

- 陣列版受限於 `MAX_TERMS` 全域上限，且刪除多項式後空間難以回收。
- 環狀鏈結版可動態配置任意多項式，計算完畢後呼叫 **`cerase(&poly)` 在 `O(1)` 時間整條回收**至 `avail` 節點池！

</div>
</div>
</div>

<!--
哨兵標頭節點（expon = -1）是程式設計中「用結構簡化控制流程」的典範：原本 padd 需要主迴圈加兩個殘餘項收尾迴圈，引入 expon = -1 後因為任何合法指數皆 ≥ 0 > -1，單一主迴圈就會自動把較長多項式的剩餘項全部處理完畢。
-->

---
<!-- header: '4.4 多項式與等價類別' -->

## 4.4 應用二：等價類別分群 (Equivalence Classes)

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 🔗 問題描述（Horowitz & Sahni 4.6）

給定 `n` 個物件 `0..n-1` 與 `m` 組等價關係 `(i ≡ j)`（具反身性、對稱性、遞移性，例如電路節點連通或資料分群），將所有物件劃分為互不相交的**等價類別**。

- **範例輸入**：`0≡4, 3≡1, 6≡10, 8≡9, 7≡4, 6≡8, 3≡5, 2≡11, 11≡0`
- **輸出三大等價類別**：
  - `{0, 4, 7, 11, 2}`
  - `{1, 3, 5}`
  - `{6, 8, 9, 10}`

</div>
<div class="card">

### ⚡ 兩階段 `O(m + n)` 鏈結演算法

1. **階段一（建鄰接串列，`O(m + n)`）**：
   - 建立指標陣列 `seq[0..n-1]`；每讀入一組 `(i, j)`，將 `j` 插入 `seq[i]` 前端，並將 `i` 插入 `seq[j]` 前端。
2. **階段二（走訪輸出各類別，`O(m + n)`）**：
   - 依序掃描 `i = 0..n-1`，若 `out[i]` 尚未輸出，則印出 `i` 並利用**鏈結堆疊**深度展開所有相連節點（此結構即為 Ch06 圖形的 **Adjacency List** 前身！）。

</div>
</div>
</div>

<!--
等價類別演算法將每個節點與其直接等價鄰居存成陣列 + 鏈結串列的混合結構（即第六章的鄰接串列），避免建立 O(n²) 的二維布林矩陣。每個節點與每條關係邊在兩階段中皆僅處理常數次，故總時間與空間皆為最佳的 O(m + n)。
-->

---
<!-- header: '4.5 雙向鏈結串列' -->

## 4.5 雙向鏈結串列 (Doubly Linked List)

<div class="card-deck">
<div class="def-box">
<strong>雙向鏈結串列（Doubly Linked List）</strong>：每個節點皆包含兩個指標——指向前驅的 <code>llink</code>（左鏈結）與指向後繼的 <code>rlink</code>（右鏈結），支援<strong>雙向走訪</strong>與<strong>僅憑節點指標 <code>x</code> 即以 <code>O(1)</code> 刪除自身</strong>！
</div>

<div class="two-columns-64">
<div class="card">

### 🧱 C 結構定義與不變量

```c
typedef struct DNode {
    struct DNode *llink;
    int data;
    struct DNode *rlink;
} DNode;
```
- **恆等不變量（對任意有效節點 `p`）**：
  <code>p == p->llink->rlink == p->rlink->llink</code>
- 搭配環狀 Header Node 時，空串列滿足 `head->llink == head && head->rlink == head`！

</div>
<div class="card" style="display:flex;flex-direction:column;justify-content:center;align-items:center;">
<svg class="diagram-svg" viewBox="0 0 360 135" width="100%" height="130" role="img" aria-label="Doubly Linked List Diagram">
  <rect x="14" y="42" width="88" height="46" rx="7" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>
  <text x="58" y="70" text-anchor="middle" font-size="13" font-weight="800" fill="#92400e">Header</text>
  <rect x="136" y="42" width="88" height="46" rx="7" fill="#eef2ff" stroke="#4f46e5" stroke-width="2"/>
  <text x="180" y="70" text-anchor="middle" font-size="14" font-weight="700" fill="#1e1b4b">10</text>
  <rect x="258" y="42" width="88" height="46" rx="7" fill="#eef2ff" stroke="#4f46e5" stroke-width="2"/>
  <text x="302" y="70" text-anchor="middle" font-size="14" font-weight="700" fill="#1e1b4b">20</text>
  <path d="M 102 54 L 132 54" stroke="#4f46e5" stroke-width="2" marker-end="url(#dlR)"/>
  <path d="M 136 76 L 106 76" stroke="#16a34a" stroke-width="2" marker-end="url(#dlL)"/>
  <path d="M 224 54 L 254 54" stroke="#4f46e5" stroke-width="2" marker-end="url(#dlR)"/>
  <path d="M 258 76 L 228 76" stroke="#16a34a" stroke-width="2" marker-end="url(#dlL)"/>
  <path d="M 302 42 C 302 10, 58 10, 58 38" fill="none" stroke="#4f46e5" stroke-width="1.6" stroke-dasharray="4,3" marker-end="url(#dlR)"/>
  <path d="M 58 88 C 58 122, 302 122, 302 92" fill="none" stroke="#16a34a" stroke-width="1.6" stroke-dasharray="4,3" marker-end="url(#dlL)"/>
  <defs>
    <marker id="dlR" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0,0 L0,6 L6,3 z" fill="#4f46e5"/></marker>
    <marker id="dlL" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0,0 L0,6 L6,3 z" fill="#16a34a"/></marker>
  </defs>
</svg>
</div>
</div>
</div>

<!--
環狀雙向鏈結串列加上標頭節點（Header Node）是實務系統最愛用的鏈結結構（例如 Linux Kernel 的 list_head、C++ std::list 與 Java LinkedList）：不僅支援雙向 O(1) 移動，更消除了所有 NULL 指標檢查。
-->

---
<!-- header: '4.5 雙向鏈結串列' -->

## 雙向鏈結串列：`dinsert` 與 `ddelete` 精確實作

<div class="card-deck">
<div class="two-columns">
<div class="card">

### ➕ 在 `node` 右方插入 `newnode`（改寫 4 條指標）

```c
void dinsert(DNode *node, DNode *newnode) {
    newnode->llink = node;          // 1. 新節點左指 node
    newnode->rlink = node->rlink;   // 2. 新節點右指原後繼
    node->rlink->llink = newnode;   // 3. 原後繼左指新節點
    node->rlink = newnode;          // 4. node 右指新節點
}
```
- 依然遵守「**先填新節點與後繼，最後才覆蓋 `node->rlink`**」的鐵則！

</div>
<div class="card">

### 🗑️ 刪除指定節點 `deleted`（僅改寫 2 條指標！）

```c
void ddelete(DNode *head, DNode *deleted) {
    if (deleted == head) return; // 禁止刪除標頭節點！
    deleted->llink->rlink = deleted->rlink;
    deleted->rlink->llink = deleted->llink;
    free(deleted);
}
```
- 只需傳入欲刪除節點本身，**完全不需 `O(n)` 找前驅**，嚴格 **`O(1)`** 完成！

</div>
</div>
</div>

<!--
對比單向串列刪除必須額外傳入前驅 trail（否則得花 O(n) 從頭找起），雙向串列的 ddelete 直接透過 deleted->llink 與 deleted->rlink 讓左右鄰居牽手即可安全刪除。這也是 LRU Cache（HashMap + Doubly Linked List）能夠實現 O(1) 淘汰與移動的核心原因！
-->

---
<!-- _class: lab-slide -->
<!-- header: '🧪 雙向串列模擬器' -->

## 🧪 互動模擬器：音樂播放清單（環狀雙向鏈結串列）

<div class="sim-lab" id="ch04-dll-sim">
  <div class="sim-controls">
    <button class="sim-btn primary" id="dll-prev-btn">⏮ 上一首 (llink)</button>
    <button class="sim-btn primary" id="dll-next-btn">⏭ 下一首 (rlink)</button>
    <button class="sim-btn" id="dll-add-btn">➕ 在目前後方插歌 (dinsert)</button>
    <button class="sim-btn" id="dll-del-btn">🗑️ 移除目前歌曲 (ddelete O(1))</button>
    <a class="sim-btn" href="../../LabDemo/u04_linked_lists/demo/index.html" target="_blank" style="margin-left:auto;text-decoration:none;">🔗 完整 Lab 04</a>
  </div>
  <div id="dll-stage" style="display:flex;align-items:center;justify-content:center;gap:8px;flex-wrap:wrap;min-height:110px;padding:12px;background:#f8fafc;border:1px dashed #cbd5e1;border-radius:10px;font-size:17px;"></div>
  <div class="sim-status" id="dll-status">👉 體驗真實軟體中的環狀雙向串列：隨時按「上一首 / 下一首」循環切換，或 O(1) 插入／刪除目前歌曲！</div>
</div>

<!--
音樂播放器（如 Spotify / Apple Music 的循環播放清單）正是環狀雙向鏈結串列的經典實例：上一首沿 llink 移動、下一首沿 rlink 移動、播到最後一首自動循環回第一首，且移除目前播放曲目只需 O(1) 指標重接。
-->

---
<!-- header: '4.5 CCQ 3' -->

## 🙋 概念核對問答 (CCQ 3)

<div class="ccq-columns">
<div class="ccq-text ccq-box" data-answer="C" data-explain="單向鏈結串列無法往回存取前驅節點，若僅給定欲刪除節點指標 x，必須從 head 走訪 O(n) 尋找前驅；雙向鏈結串列可直接由 x->llink 取得前驅，故刪除為 O(1)。">

若我們已經握有指向某個中間節點的指標 `x`（但**沒有**握有其前驅節點指標），分別在「單向鏈結串列」與「雙向鏈結串列」中刪除節點 `x` 並釋放其記憶體，標準做法的時間複雜度各為何？

- A. 單向鏈結串列為 `O(1)`，雙向鏈結串列為 `O(1)`
- B. 單向鏈結串列為 `O(1)`，雙向鏈結串列為 `O(n)`
- C. 單向鏈結串列為 `O(n)`，雙向鏈結串列為 `O(1)`
- D. 單向鏈結串列為 `O(n)`，雙向鏈結串列為 `O(n)`

</div>
</div>

<!--
此題突顯雙向鏈結串列多花一條 llink 指標（每節點多 8 bytes）所換來的核心價值：任何給定節點指標皆可 O(1) 刪除。
-->

---
<!-- header: '4.5 CCQ 4' -->

## 🙋 概念核對問答 (CCQ 4)

<div class="ccq-columns">
<div class="ccq-text ccq-box" data-answer="A" data-explain="在 while 迴圈中，若先呼叫 free(cur) 再讀取 cur->link，屬於嚴重的 Use-After-Free 懸空指標存取！正確做法必須先以 Node *next = cur->link; 備份下一個位址，再呼叫 free(cur)。">

欲完整釋放一條單向鏈結串列的所有節點，下列哪一個 C 迴圈寫法是**正確且無記憶體安全錯誤**的？

- A. 先存 `Node *next = cur->link;`，再 `free(cur);`，最後 `cur = next;`
- B. 先執行 `free(cur);`，再執行 `cur = cur->link;` 繼續移動至下一節點
- C. 直接執行 `free(head);` 並設 `head = NULL;`，系統會自動釋放整條串列
- D. 僅執行 `head = NULL;` 斷開入口指標，由 C 執行期垃圾回收機制接手

</div>
</div>

<!--
此題再次強化附錄 C 與本章實作中最關鍵的記憶體紀律：釋放節點前必須先備份後繼指標，絕不可在 free(cur) 後存取 cur->link。
-->

---
<!-- header: '觀念總整理' -->

## Ch04 觀念總整理與 Lab 04 簽退實習

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 📋 本章核心結構與複雜度總表

| 鏈結變體 / 演算法 | 核心設計特點 | 關鍵複雜度 |
| :--- | :--- | :---: |
| 單向鏈結串列 | 已知前驅插刪 `O(1)`、隨機存取 `O(n)` | 插刪 `O(1)` |
| 鏈結堆疊／佇列 | 頭進頭出（棧）／頭出尾進（隊） | 皆 `O(1)` |
| 三指標反轉 `invert` | `trail`、`middle`、`lead` 原地翻轉 | 時間 `O(n)` 空間 `O(1)` |
| 環狀串列 (`last` + `cerase`) | 頭尾插入皆 `O(1)`、整條回收至 `avail` | **`O(1)`** |
| 雙向鏈結串列 (`ddelete`) | 僅憑 `x` 免找前驅直接刪除 | **`O(1)`** |

</div>
<div class="card">

### 💻 本週電腦教室簽退實習（Lab 04）

- **視覺化實驗室**：`LabDemo/u04_linked_lists/demo/index.html`（音樂播放清單環狀雙向串列 ＋ 單向串列插刪反轉）
- **C 簽退實習（通過全部測資簽退）**：
  1. `list_invert(Node *head)`：三指標 `O(1)` 空間原地反轉。
  2. `list_merge_sorted(Node *a, Node *b)`：合併兩條已排序單向串列。
  3. `dinsert` / `ddelete`：環狀雙向串列插入與 `O(1)` 刪除。
  - 驗收指令：`make -C LabDemo/u04_linked_lists test`

</div>
</div>
</div>

<!--
完成本章後，學生已全面掌握動態指標串接的所有線性技巧，下一章（Ch05 樹與二元樹）將把單一後繼擴展為左右子節點，正式進入非線性階層式資料結構！
-->

---
<!-- _class: quiz-slide -->
<!-- header: '📝 10 題測驗' -->

## 📝 Ch04 自我評量：10 題測驗（即時計分／可重新練習）

<div class="chapter-quiz" data-quiz-id="ds-ch04-tw">
<script type="application/json" class="cq-data">
[
  {"q":"1. 比較連續陣列與單向鏈結串列，在「讀取第 k 個元素（隨機存取）」的時間複雜度分別為何？","opts":["A. 陣列為 O(1)，單向鏈結串列為 O(n)","B. 陣列為 O(n)，單向鏈結串列為 O(1)","C. 陣列與單向鏈結串列兩者皆為 O(1)","D. 陣列為 O(log n)，單向鏈結串列為 O(n)"],"ans":0,"exp":"陣列透過線性位址公式可直接 O(1) 隨機存取；單向鏈結串列須從頭依序走 k 步，最壞為 O(n)。"},
  {"q":"2. 在單向鏈結串列的節點 p 後方插入新節點 temp，正確的指標賦值順序為何？","opts":["A. 先 p->link = temp; 再 temp->link = p->link;","B. 先 temp->link = p->link; 再 p->link = temp;","C. 先 temp->link = p; 再 p->link = NULL;","D. 兩行順序對調執行結果完全相同，皆可正確插入"],"ans":1,"exp":"必須先將 temp->link 接上原後繼 p->link，最後才能改寫 p->link = temp，避免後半段串列斷鏈遺失。"},
  {"q":"3. 使用單向鏈結串列實作佇列（含 front 與 rear 指標）時，為何必須選擇「前端刪除、尾端插入」？","opts":["A. 因為前端無法在 O(1) 時間內插入新節點","B. 因為在單向串列尾端刪除節點無法 O(1) 退回前一個節點更新 rear","C. 因為 C 語言規定 malloc 配置的新節點只能掛在尾端","D. 因為頭進尾出會使佇列變成 LIFO 堆疊"],"ans":1,"exp":"單向串列在尾端插入只需 rear->link = node; rear = node;（O(1)），但在尾端刪除必須 O(n) 找前驅，故須前端刪除、尾端插入。"},
  {"q":"4. 在鏈結佇列執行 deleteq 刪除「最後僅存的 1 個節點」後，除了更新 front = NULL 外，還必須做什麼？","opts":["A. 必須同步將 rear 設為 NULL，避免成為懸空指標","B. 必須將 rear 指標往前減一，指向前一個記憶體位址","C. 必須立刻配置一個新的空標頭節點掛在 front 上","D. 不需要做任何額外處理，rear 會在下一次 addq 自動歸零"],"ans":0,"exp":"若不將 rear = NULL，rear 會繼續指向剛被 free 的舊節點，形成懸空指標。"},
  {"q":"5. Horowitz & Sahni 的三指標原地反轉函式 invert(lead)，其時間複雜度與額外空間複雜度為何？","opts":["A. 時間 O(n²)，額外空間 O(1)","B. 時間 O(n)，額外空間 O(n)","C. 時間 O(n)，額外空間 O(1)","D. 時間 O(log n)，額外空間 O(1)"],"ans":2,"exp":"invert 僅使用 trail、middle、lead 三個區域指標，單次走訪完 n 個節點即完成反轉，故為時間 O(n)、空間 O(1)。"},
  {"q":"6. 在環狀鏈結串列中，利用 avail 可用空間池執行 cerase(&ptr) 釋放一整條含 n 個節點的串列，其時間複雜度為何？","opts":["A. O(1) 常數時間","B. O(log n) 對數時間","C. O(n) 線性時間","D. O(n²) 平方時間"],"ans":0,"exp":"cerase 僅需改寫 3 個指標（把環狀串列頭尾直接接回 avail 鏈頭），無論 n 多大皆為 O(1)！"},
  {"q":"7. 在環狀鏈結多項式表示法中，於串列頭放置一個 expon = -1 的標頭節點（Header Node）的主要好處為何？","opts":["A. 可以將多項式相加的時間複雜度從 O(m+n) 降為 O(1)","B. 統一空多項式與非空多項式處理，並作為哨兵省去殘餘項收尾迴圈","C. 強制讓所有多項式最多只能儲存 100 個非零項","D. 讓多項式可以在完全不排序指數的情況下直接相加"],"ans":1,"exp":"expon = -1 既是空串列的統一結構，也是比所有合法指數（≥ 0）都小的哨兵，讓單一迴圈即可完成全部合併。"},
  {"q":"8. 對於環狀雙向鏈結串列中的任意有效節點 p，下列哪一個指標恆等式必定成立？","opts":["A. p->llink == p->rlink 恆成立","B. p->llink->rlink == p 且 p->rlink->llink == p","C. p->llink == NULL 且 p->rlink == NULL","D. p->rlink->rlink == p 恆成立"],"ans":1,"exp":"往左一步再往右一步（或往右一步再往左一步）必定回到節點 p 自身。"},
  {"q":"9. 在雙向鏈結串列中執行 ddelete(head, x) 刪除指定非標頭節點 x 時，需要改寫幾條指標？","opts":["A. 僅需改寫 1 條指標","B. 僅需改寫 2 條指標（x->llink->rlink 與 x->rlink->llink）","C. 必須改寫 4 條指標並從頭掃描串列","D. 必須改寫 n 條指標以平移所有後續節點"],"ans":1,"exp":"只需讓前驅的 rlink 指向後繼、後繼的 llink 指向前驅（共 2 條指標），即可 free(x)。"},
  {"q":"10. 在等價類別演算法（Section 4.6）中，針對 n 個物件與 m 組等價關係建立鄰接串列並輸出所有分群，總時間複雜度為何？","opts":["A. O(m + n)","B. O(m × n)","C. O(n²)","D. O(m log n)"],"ans":0,"exp":"建構鄰接串列每組關係插入兩次共 O(m + n)，走訪輸出每個物件與每條邊各一次亦為 O(m + n)，總時間 O(m + n)。"}
]
</script>
</div>

<!--
本頁提供 Ch04 完整 10 題自動計分測驗，涵蓋陣列與串列複雜度對比、單向插入順序、鏈結佇列方向與邊界、三指標反轉、cerase O(1) 回收、多項式標頭節點哨兵、雙向串列恆等式、ddelete 指標數與等價類別複雜度。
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

    /* 3-Pointer List Reversal Simulator */
    var invSim = document.getElementById('ch04-inv-sim');
    if (invSim && !invSim.dataset.ready) {
      invSim.dataset.ready = 'true';
      var vals = [10, 20, 30, 40];
      var iSteps = [
        { flipped: 0, trail: -1, mid: -1, lead: 0, msg: '初始狀態：middle = NULL，lead 指向 10。準備反轉 10 ➔ 20 ➔ 30 ➔ 40。' },
        { flipped: 1, trail: -1, mid: 0, lead: 1, msg: '回合 1：trail=NULL, middle=10, lead=20 ➔ 反轉 10->link = NULL！' },
        { flipped: 2, trail: 0, mid: 1, lead: 2, msg: '回合 2：trail=10, middle=20, lead=30 ➔ 反轉 20->link = 10！' },
        { flipped: 3, trail: 1, mid: 2, lead: 3, msg: '回合 3：trail=20, middle=30, lead=40 ➔ 反轉 30->link = 20！' },
        { flipped: 4, trail: 2, mid: 3, lead: 4, msg: '🎉 回合 4：trail=30, middle=40, lead=NULL ➔ 反轉 40->link = 30，回傳新頭指標 40！' }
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
        document.getElementById('inv-status').textContent = '[步驟 ' + iIdx + '/' + (iSteps.length - 1) + '] ' + st.msg;
      }
      renderInv();
      document.getElementById('inv-step-btn').addEventListener('click', function() { if (iIdx < iSteps.length - 1) { iIdx++; renderInv(); } });
      document.getElementById('inv-reset-btn').addEventListener('click', function() { if (iTimer) { clearInterval(iTimer); iTimer = null; } iIdx = 0; renderInv(); });
      document.getElementById('inv-auto-btn').addEventListener('click', function() {
        if (iTimer) { clearInterval(iTimer); iTimer = null; return; }
        iTimer = setInterval(function() { if (iIdx < iSteps.length - 1) { iIdx++; renderInv(); } else { clearInterval(iTimer); iTimer = null; } }, 900);
      });
    }

    /* Doubly Linked List Music Playlist Simulator */
    var dllSim = document.getElementById('ch04-dll-sim');
    if (dllSim && !dllSim.dataset.ready) {
      dllSim.dataset.ready = 'true';
      var songs = ['🎵 Track 1', '🎵 Track 2', '🎵 Track 3', '🎵 Track 4'];
      var curSong = 0, nextTrackNum = 5;
      function renderDll(msg) {
        var stage = document.getElementById('dll-stage');
        if (!songs.length) { stage.innerHTML = '<span style="color:#64748b;">播放清單為空（只剩 Header Node）</span>'; }
        else {
          stage.innerHTML = '<span style="color:#d97706;font-weight:800;">[Header] ⇄</span> ' + songs.map(function(s, i) {
            var active = (i === curSong);
            return '<span style="padding:8px 14px;border-radius:8px;font-weight:700;border:2px solid '+(active?'#16a34a':'#818cf8')+';background:'+(active?'#dcfce7':'#fff')+';color:'+(active?'#14532d':'#1e1b4b')+';">' + (active?'▶ ':'') + s + '</span>';
          }).join(' <span style="color:#4f46e5;font-weight:800;">⇄</span> ') + ' <span style="color:#d97706;font-weight:800;">⇄ [Header]</span>';
        }
        if (msg) document.getElementById('dll-status').textContent = msg;
      }
      renderDll();
      document.getElementById('dll-prev-btn').addEventListener('click', function() { if (!songs.length) return; curSong = (curSong - 1 + songs.length) % songs.length; renderDll('⏮ 沿 llink 往左移動：目前播放 ' + songs[curSong]); });
      document.getElementById('dll-next-btn').addEventListener('click', function() { if (!songs.length) return; curSong = (curSong + 1) % songs.length; renderDll('⏭ 沿 rlink 往右移動：目前播放 ' + songs[curSong]); });
      document.getElementById('dll-add-btn').addEventListener('click', function() {
        var name = '🎵 Track ' + (nextTrackNum++);
        if (!songs.length) { songs.push(name); curSong = 0; } else { songs.splice(curSong + 1, 0, name); }
        renderDll('➕ dinsert：於目前歌曲後方 O(1) 插入 ' + name + '（修改 4 條指標）！');
      });
      document.getElementById('dll-del-btn').addEventListener('click', function() {
        if (!songs.length) { renderDll('⚠️ 清單已空，不可刪除 Header Node！'); return; }
        var removed = songs.splice(curSong, 1)[0];
        if (curSong >= songs.length) curSong = Math.max(0, songs.length - 1);
        renderDll('🗑️ ddelete：免找前驅，僅改 2 條指標 O(1) 移除 ' + removed + '！');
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
