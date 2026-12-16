---
marp: true
theme: ds-theme
_class: lead
paginate: true
html: true
header: 'Ch01 基本概念'
footer: '[nlh·teach](https://nlhsueh.github.io/teach/) · [資料結構 (DS)](../../index.html) <span class="footer-nav-group"><a class="footer-ch-nav" href="slide00t_c_review.html" title="上一章：附錄 C 語言複習" aria-label="上一章：附錄 C 語言複習">‹</a><a class="footer-ch-nav" href="slide02t_arrays.html" title="下一章：Ch02 陣列與結構" aria-label="下一章：Ch02 陣列與結構">›</a></span>'
---

# Ch01 基本概念與演算法複雜度分析

### Basic Concepts & Performance Analysis

逢甲大學 資訊工程學系 ｜ 薛念林 教授 (Prof. Nien-Lin Hsueh)

> 「寫出會動的程式只是起點；能以抽象資料型別（ADT）封裝問題，並以漸近複雜度精準量化時間與空間成本，才是電腦科學家的核心專業。」

<!--
本章對應 Horowitz & Sahni《Fundamentals of Data Structures in C (2nd Ed.)》第一章，建立整學期資料結構課程的理論基石。課程首先從系統生命週期切入，說明資料結構與演算法在軟體設計中的定位；接著以選擇排序、二元搜尋與遞迴排列三個經典範例建立演算法規格思維；再正式定義抽象資料型別（ADT）以分離「介面規格」與「底層實作」；最後系統性推導空間複雜度、時間步驟計數（Step Count）與三大漸近表示法（Big-O、Big-Omega、Big-Theta），讓學生具備量化比較任意演算法優劣的數學工具。
-->

---
<!-- _class: outline-slide -->
<!-- header: '重點導讀' -->

## 本章重點導讀 (Outline)

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 🗺️ 核心章節與學習路徑

- [**1.1 系統生命週期與演算法五大準則**](#3)
  軟體開發五階段與演算法正式定義
- [**1.2 演算法設計典範與遞迴思維**](#5)
  選擇排序、二元搜尋、遞迴排列與互動步進模擬
- [**1.3 資料抽象化與抽象資料型別 (ADT)**](#10)
  分離規格與實作、`NaturalNumber` ADT 範例
- [**1.4 效能分析：空間與時間複雜度**](#11)
  固定／變動空間、遞迴堆疊深度與步驟計數法
- [**1.5 漸近表示法 (Big-O, Ω, Θ) 與成長階梯**](#14)
  正式數學定義、成長曲線實驗與常見誤區

</div>
<div class="card">

### 🎯 學習目標與課堂互動檢核

- <strong>嚴謹定義與證明</strong>：能完整敘述演算法五大準則、ADT 規格以及 Big-O / Ω / Θ 的數學定義。
- <strong>追蹤與遞迴分析</strong>：能手繪選擇排序／二元搜尋追蹤表與遞迴排列樹，並估算遞迴堆疊空間。
- <strong>量化效能評估</strong>：能透過步驟計數與漸近分析，評估演算法在大規模輸入下的可擴展性。
- <strong>互動與評量</strong>：
  - 隨堂測驗：[CCQ 1](#4) ｜ [CCQ 2](#9) ｜ [CCQ 3](#13) ｜ [CCQ 4](#17)
  - 互動模擬：[排序／搜尋模擬器](#7) ｜ [Big-O 成長曲線](#16)
  - 章末評量：[全章總整理](#19) ｜ [10 題自動計分測驗](#20)

</div>
</div>
</div>

<!--
本章五個小節層層遞進：1.1 建立軟體工程與演算法基本定義；1.2 透過三個經典演算法搭配互動步進模擬器建立演算法直覺；1.3 導入貫穿全書的 ADT 抽象化規範；1.4 以步驟計數與堆疊深度建立精確的效能分析方法；1.5 則將複雜度抽象為不依賴硬體的漸近表示法。各小節均附隨堂觀念測驗（CCQ），章末配有完整觀念整理與 10 題自動計分測驗。
-->

---
<!-- header: '1.1 演算法準則' -->

## 1.1 系統生命週期與演算法正式定義

<div class="card-deck">
<div class="flow-strip">
  <div class="flow-node"><strong>1. Requirements</strong>需求規格</div>
  <div class="flow-arrow">➔</div>
  <div class="flow-node"><strong>2. Analysis</strong>問題分析</div>
  <div class="flow-arrow">➔</div>
  <div class="flow-node"><strong>3. Design</strong>資料結構與演算法設計</div>
  <div class="flow-arrow">➔</div>
  <div class="flow-node"><strong>4. Refinement</strong>細化與編碼</div>
  <div class="flow-arrow">➔</div>
  <div class="flow-node"><strong>5. Verification</strong>證明、測試與除錯</div>
</div>

<div class="def-box">
<strong>演算法（Algorithm）</strong>：一組有限的指令集合，若依序執行即可完成特定任務。任何合法演算法皆必須同時滿足以下<strong>五大準則（Five Criteria）</strong>：
</div>

<div class="two-columns">
<div class="card">

1. <strong>輸入（Input）</strong>：有 <strong>0 個或多個</strong>由外部提供的輸入資料。
2. <strong>輸出（Output）</strong>：至少產生 <strong>1 個或多個</strong>輸出結果。
3. <strong>明確性（Definiteness）</strong>：每一條指令都必須清晰無歧義（例如「加 6 或 7」即違反明確性）。

</div>
<div class="card">

4. <strong>有限性（Finiteness）</strong>：對所有合法輸入，演算法在所有執行路徑上都必須在<strong>有限步驟內終止</strong>。
5. <strong>有效性（Effectiveness）</strong>：每一條指令都必須足夠基本，使人僅用紙筆也能在有限時間內精確執行完成。

</div>
</div>
</div>

<!--
Horowitz & Sahni 在第一章開宗明義點出「程式（Program）」與「演算法（Algorithm）」的關鍵差異：演算法嚴格要求有限性（Finiteness），必須在有限步驟內終止；但實務上許多「程式」（例如作業系統排程器、網頁伺服器、嵌入式系統主迴圈）是刻意設計為永不終止的無限迴圈，因此程式不一定滿足有限性。此外，輸入可以是 0 個（例如印出前 100 個質數的演算法），但輸出至少必須有 1 個，否則運算毫無可觀測效果。
-->

---
<!-- header: '1.1 CCQ 1' -->

## 🙋 概念核對問答 (CCQ 1)

<div class="ccq-columns">
<div class="ccq-text ccq-box" data-answer="D" data-explain="作業系統核心與網頁伺服器被設計為持續回應請求而不主動終止，因此不滿足演算法的「有限性（Finiteness）」準則；演算法允許 0 個輸入，但至少需要 1 個輸出。">

依據 Horowitz & Sahni 對「演算法（Algorithm）」五大準則的正式定義，下列敘述何者正確？

- A. 演算法必須至少接收 1 個外部輸入參數，且可以不產生任何輸出結果
- B. 只要程式碼能夠通過 C 編譯器且無語法錯誤，即自動符合明確性與有限性
- C. 演算法的有效性（Effectiveness）要求程式執行時間必須小於一秒鐘
- D. 永遠持續運行的作業系統排程程式屬於合法程式，但違反演算法的有限性

</div>
</div>

<!--
本題針對演算法五大準則中最常混淆的三個細節進行檢核：(1) 輸入可為 0 個、輸出至少 1 個；(2) 有效性（Effectiveness）指指令具可執行性（feasible），與絕對執行秒數無關；(3) 有限性（Finiteness）正是區分「演算法」與一般「系統程式」的關鍵分水嶺。
-->

---
<!-- header: '1.2 選擇排序' -->

## 1.2 演算法典範一：選擇排序 (Selection Sort)

<div class="card-deck">
<div class="def-box">
<strong>問題規格</strong>：給定包含 <code>n</code> 個整數的陣列 <code>list[0..n-1]</code>，將其由小到大排序為 <code>list[0] ≤ list[1] ≤ ... ≤ list[n-1]</code>。<br>
<strong>核心策略（迴圈不變量 Loop Invariant）</strong>：在第 <code>i</code> 回合中，從未排序區 <code>list[i..n-1]</code> 找出最小值索引 <code>min</code>，並與 <code>list[i]</code> 交換；每回合結束後 <code>list[0..i]</code> 皆已就定位。
</div>

<div class="two-columns">
<div class="card">

### 💻 Horowitz & Sahni C 實作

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

### 📊 追蹤表（輸入：`[29, 10, 14, 37, 13]`）

| 回合 `i` | 找到最小值 `list[min]` | 交換對象 | 回合結束後陣列狀態 |
| :---: | :---: | :---: | :--- |
| `0` | `10` (`min=1`) | `list[0] ⇄ list[1]` | `[`<strong>10</strong>`, 29, 14, 37, 13]` |
| `1` | `13` (`min=4`) | `list[1] ⇄ list[4]` | `[`<strong>10, 13</strong>`, 14, 37, 29]` |
| `2` | `14` (`min=2`) | `list[2] ⇄ list[2]` | `[`<strong>10, 13, 14</strong>`, 37, 29]` |
| `3` | `29` (`min=4`) | `list[3] ⇄ list[4]` | `[`<strong>10, 13, 14, 29, 37</strong>`]` |

- 比較次數固定為 <code>(n-1) + (n-2) + ... + 1 = n(n-1)/2 = O(n<sup>2</sup>)</code>。

</div>
</div>
</div>

<!--
選擇排序是 Horowitz & Sahni 第一章用來示範「由抽象構想逐步細化（Stepwise Refinement）為 C 程式碼」的第一個範例。其正確性可透過數學歸納法證明：基底 i=0 前已排序區為空；歸納步驟假設 list[0..i-1] 已排序且均小於等於未排序區所有元素，本回合選出未排序區最小值置於 list[i] 後，不變量對 list[0..i] 依然成立。值得留意的是，選擇排序的比較次數與輸入資料是否已排序完全無關，最佳與最壞情況皆為 n(n-1)/2 次比較。
-->

---
<!-- header: '1.2 二元搜尋' -->

## 1.2 演算法典範二：二元搜尋 (Binary Search)

<div class="card-deck">
<div class="def-box">
<strong>前置條件（Precondition）</strong>：陣列 <code>list[0..n-1]</code> 必須<strong>已依非遞減順序排好序</strong>。<br>
<strong>分治策略（Divide and Conquer）</strong>：每次取區間中點 <code>middle = (left + right) / 2</code> 與目標 <code>searchnum</code> 比對，若未命中則立即淘汰一半搜尋區間，最多僅需 <code>⌊log<sub>2</sub> n⌋ + 1</code> 次比對。
</div>

<div class="two-columns">
<div class="card">

### 🔁 迭代版（Iterative，空間 `O(1)`）

```c
int binsearch(int list[], int target, int left, int right) {
    while (left <= right) {
        int mid = left + (right - left) / 2;
        if (list[mid] < target)      left = mid + 1;
        else if (list[mid] == target) return mid;
        else                         right = mid - 1;
    }
    return -1; // 未找到
}
```

</div>
<div class="card">

### 🌀 遞迴版（Recursive，空間 `O(log n)`）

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

- <strong>防溢位技巧</strong>：實務建議寫 <code>left + (right - left) / 2</code>，避免 <code>left + right</code> 超出 <code>INT_MAX</code>。

</div>
</div>
</div>

<!--
二元搜尋展示了「利用資料結構的有序性質換取指數級搜尋加速」的核心思想。當 n = 1,000,000 時，線性搜尋最壞需比對 100 萬次，而二元搜尋最多僅需 20 次比對（因為 2^20 = 1,048,576）。請學生注意迴圈終止條件必須是 left <= right（包含等號），否則當搜尋區間縮減到單一元素 left == right 時會漏檢該元素。遞迴版雖結構簡潔，但每次呼叫會壓入一個 Stack Frame，因此額外空間複雜度為 O(log n)，而迭代版僅需 O(1)。
-->

---
<!-- _class: lab-slide -->
<!-- header: '🧪 排序搜尋模擬' -->

## 🧪 互動模擬器：選擇排序 & 二元搜尋步進實驗室

<div class="sim-lab" id="ch01-algo-sim">
  <div class="sim-controls">
    <button class="sim-btn primary" data-mode="sel">📊 選擇排序 (Selection Sort)</button>
    <button class="sim-btn" data-mode="bin">🔍 二元搜尋 (Binary Search, 找 29)</button>
    <button class="sim-btn primary" id="algo-step-btn">▶ 下一步 (Step)</button>
    <button class="sim-btn" id="algo-auto-btn">⏯ 自動播放</button>
    <button class="sim-btn" id="algo-reset-btn">↺ 重設</button>
    <a class="sim-btn" href="../../LabDemo/u01_basic_concepts/demo/index.html" target="_blank" style="margin-left:auto;text-decoration:none;">🔗 完整實驗室</a>
  </div>
  <div class="sim-array" id="algo-bars"></div>
  <div class="sim-status" id="algo-status">👉 點擊「▶ 下一步」逐拍觀察選擇排序的比較與交換過程，或切換為二元搜尋觀察區間對半淘汰！</div>
</div>

<!--
此內嵌模擬器讓老師在課堂上無須切換視窗即可動態示範兩個核心演算法：選擇排序模式以黃色標示目前掃描指標 j、紅色標示當前最小值 min、綠色標示已就定位之區間；二元搜尋模式則將已淘汰區間灰階化，直觀呈現搜尋範圍每次減半的對數收斂威力。若需自訂陣列與搜尋目標，可點擊右上角開啟 LabDemo/u01_basic_concepts/demo/index.html。
-->

---
<!-- header: '1.2 遞迴排列' -->

## 1.2 演算法典範三：遞迴字元排列 (`perm`)

<div class="card-deck">
<div class="two-columns-64">
<div class="card">

### 🌀 遞迴分解定義（Horowitz & Sahni Program 1.8）

欲列舉集合 `{a, b, c}` 的所有 `n!` 種排列：
- <strong>基底條件（Base Case, <code>i == n</code>）</strong>：已決定所有位置，印出當前排列。
- <strong>遞迴步驟（Recursive Step, <code>i &lt; n</code>）</strong>：依序將每個 <code>list[j]</code>（<code>j = i..n</code>）換至位置 <code>i</code>，遞迴排列 <code>list[i+1..n]</code>，<strong>返回後再換回原狀（Backtracking）</strong>。

```c
void perm(char *list, int i, int n) {
    if (i == n) { printf("%s\n", list); return; }
    for (int j = i; j <= n; j++) {
        SWAP(list[i], list[j], temp);
        perm(list, i + 1, n);
        SWAP(list[i], list[j], temp); // 回溯復原！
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
  <text x="180" y="212" text-anchor="middle" font-size="12.5" font-weight="700" fill="#475569">共 3! = 6 個葉節點，總時間 O(n × n!)</text>
</svg>
</div>
</div>
</div>

<!--
遞迴排列（Permutations）展現了回溯法（Backtracking）的核心結構：選擇（第一次 SWAP）➔ 探索子問題（遞迴呼叫 perm）➔ 撤銷選擇（第二次 SWAP 還原現場）。如果忘記第二次 SWAP，陣列內容會被前一個分支破壞，導致後續分支出現重複或遺漏的排列。其遞迴樹深度為 n，共有 n! 個葉節點，印出每個長度為 n 的排列需 O(n) 時間，故總時間複雜度為 O(n · n!)。
-->

---
<!-- header: '1.2 CCQ 2' -->

## 🙋 概念核對問答 (CCQ 2)

<div class="ccq-columns">
<div class="ccq-text ccq-box" data-answer="B" data-explain="2 的 20 次方為 1,048,576，因此對 1,000,000 筆已排序資料執行二元搜尋，最壞情況下最多僅需 ⌊log2(1,000,000)⌋ + 1 = 19 + 1 = 20 次比對。">

對一個包含 `1,000,000`（一百萬）個已排序整數的陣列執行二元搜尋（Binary Search），在<strong>最壞情況（目標值不存在）</strong>下，最多約需執行幾次鍵值比對？

- A. 約需執行 `10` 次鍵值比對即可確認目標不存在
- B. 約需執行 `20` 次鍵值比對即可確認目標不存在
- C. 約需執行 `1,000` 次鍵值比對即可確認目標不存在
- D. 約需執行 `500,000` 次鍵值比對即可確認目標不存在

</div>
</div>

<!--
這題讓學生對對數成長 O(log n) 建立強烈數感：資料量從 1,000 倍增為 1,000,000（膨脹一千倍），二元搜尋的最壞比對次數卻僅從 10 次增加到 20 次（僅多 10 次！）。這是二元搜尋樹、堆積與快速排序得以處理海量資料的根本數學力量。
-->

---
<!-- header: '1.3 抽象資料型別' -->

## 1.3 資料抽象化與抽象資料型別 (ADT)

<div class="card-deck">
<div class="def-box">
<strong>抽象資料型別（Abstract Data Type, ADT）</strong>：一種將<strong>資料物件的規格（Specification of Objects）</strong>與<strong>物件上所定義之運算（Specification of Operations）</strong>，與<strong>物件的底層表示法（Representation）</strong>及<strong>運算的實作方式（Implementation）</strong>徹底分離的資料型別。
</div>

<div class="two-columns">
<div class="card">

### 📜 ADT 規格範例：`NaturalNumber`

- <strong>物件（Objects）</strong>：從 `0` 到機器最大整數 `INT_MAX` 的有序子集合。
- <strong>運算（Functions）</strong>：
  - `Zero()` ➔ 回傳 `0`
  - `IsZero(x)` ➔ 若 `x == 0` 回傳 `TRUE`，否則 `FALSE`
  - `Add(x, y)` ➔ 若 `x + y ≤ INT_MAX` 回傳 `x + y`，否則回傳 `INT_MAX`
  - `Equal(x, y)` ➔ 判斷兩數是否相等

</div>
<div class="card">

### 🏗️ 為何資料結構強調 ADT？

- <strong>封裝與資訊隱藏</strong>：使用者只需知道「<strong>做什麼（What）</strong>」，不需依賴「<strong>怎麼做（How）</strong>」。
- <strong>可替換實作</strong>：例如 `Stack` ADT 底層可用「陣列」實作，也可無縫換成「鏈結串列」實作，呼叫端程式碼完全不必修改。
- <strong>三類基本運算</strong>：建構子（Creator）、轉換子（Transformer）、觀察子（Observer / Reporter）。

</div>
</div>
</div>

<!--
資料抽象化（Data Abstraction）是現代軟體工程與資料結構的橋樑。在 C 語言中，雖然沒有 Java/C++ 的 class 或 interface 關鍵字，但仍可透過「標頭檔 .h 宣告公開函式原型與不透明指標（Opaque Pointer），實作檔 .c 隱藏內部結構細節」來落實 ADT。後續每一章（多項式、稀疏矩陣、堆疊、佇列、樹、圖）都將先給出正式 ADT 規格，再討論不同記憶體表示法的時間與空間取捨。
-->

---
<!-- header: '1.4 空間複雜度' -->

## 1.4 效能分析：空間複雜度 (Space Complexity)

<div class="card-deck">
<div class="def-box">
<strong>空間複雜度（Space Complexity）</strong>：演算法執行完畢所需的總記憶體空間 <code>S(P) = c + S<sub>P</sub>(I)</code>，由兩部分組成：<br>
• <strong>固定空間需求 <code>c</code></strong>：不隨輸入規模改變（指令碼、常數、簡易變數、固定大小結構）。<br>
• <strong>變動空間需求 <code>S<sub>P</sub>(I)</code></strong>：隨問題實例特徵 <code>I</code> 改變（動態配置空間、以及<strong>遞迴呼叫堆疊 Recursion Stack Space</strong>）。
</div>

<div class="two-columns">
<div class="card">

### 🔁 迭代加總：<code>S<sub>sum</sub>(n) = 0</code> ➔ `O(1)`

```c
float sum(float list[], int n) {
    float tempsum = 0;
    for (int i = 0; i < n; i++)
        tempsum += list[i];
    return tempsum;
}
```
- 陣列 `list` 僅傳入首元素位址（不複製陣列），故變動空間 `S(n) = 0`。

</div>
<div class="card">

### 🌀 遞迴加總：<code>S<sub>rsum</sub>(n) = 12(n+1)</code> ➔ `O(n)`

```c
float rsum(float list[], int n) {
    if (n > 0)
        return rsum(list, n - 1) + list[n - 1];
    return 0;
}
```
- 每次遞迴須在 Stack 保存：回傳位址 + 參數 `list` + 參數 `n`，遞迴深度達 `n + 1` 層 ➔ 額外空間為 **`O(n)`**！

</div>
</div>
</div>

<!--
Horowitz & Sahni 透過 sum 與 rsum 的對比，精準揭示了遞迴演算法常被忽略的隱性成本：即使函式內沒有呼叫任何 malloc，遞迴呼叫本身會持續在執行期堆疊（Call Stack）建立活化紀錄（Activation Record / Stack Frame）。若每個 Frame 佔 k 位元組，rsum(list, n) 就會額外消耗 k(n+1) 位元組；當 n 達數十萬時，甚至會引發 Stack Overflow 崩潰。
-->

---
<!-- header: '1.4 時間複雜度' -->

## 1.4 效能分析：時間複雜度與步驟計數法

<div class="card-deck">
<div class="def-box">
<strong>時間複雜度與程式步驟（Time Complexity & Program Step）</strong>：總時間 <code>T(P) = 編譯時間 c + 執行時間 t<sub>P</sub>(I)</code>。由於編譯只需一次且不同機器指令耗時不同，我們定義<strong>程式步驟（Program Step）</strong>為「語法或語意上有意義、且執行時間與實例特徵無關的最小單位」，以總步驟數評估時間複雜度。
</div>

### 📊 步驟計數表（Step Count Table）：以 `sum(list, n)` 為例

| 敘述（Statement） | 每執行一次步數 (`s/e`) | 執行頻率（Frequency） | 總步數（Total Steps） |
| :--- | :---: | :---: | :---: |
| `float sum(float list[], int n) {` | `0` | `0` | `0` |
| `  float tempsum = 0;` | `1` | `1` | `1` |
| `  for (int i = 0; i < n; i++)` | `1` | `n + 1` | `n + 1` |
| `    tempsum += list[i];` | `1` | `n` | `n` |
| `  return tempsum; }` | `1` | `1` | `1` |
| **總計（Total）** | — | — | **`2n + 3` ➔ `Θ(n)`** |

</div>

<!--
步驟計數表（Step Count Table）是精確計算程式執行時間的標準方法：先標記每一行敘述的 s/e（steps per execution，註解、宣告與大括號為 0，基本指定與條件判斷為 1），再乘上該行在規模 n 下的執行頻率（特別注意 for 迴圈條件判斷比迴圈本體多執行 1 次，用於最終判定跳出迴圈），最後加總得到 2n + 3。對二維矩陣加法 add(a, b, c, rows, cols)，同理可得總步數為 2·rows·cols + 2·rows + 1。
-->

---
<!-- header: '1.4 CCQ 3' -->

## 🙋 概念核對問答 (CCQ 3)

<div class="ccq-columns">
<div class="ccq-text ccq-box" data-answer="C" data-explain="遞迴函式 factorial(n) 連續呼叫 n 層，在觸及基底條件 n <= 1 之前，所有活化紀錄（Stack Frame）皆同時存在於 Call Stack 中，故額外空間複雜度為 O(n)。">

計算階乘的遞迴函式 `int fact(int n) { return (n <= 1) ? 1 : n * fact(n - 1); }`，其時間複雜度與**額外空間複雜度**分別為何？

- A. 時間複雜度為 `O(n)`，額外空間複雜度為 `O(1)`
- B. 時間複雜度為 <code>O(n<sup>2</sup>)</code>，額外空間複雜度為 `O(n)`
- C. 時間複雜度為 `O(n)`，額外空間複雜度為 `O(n)`
- D. 時間複雜度為 `O(log n)`，額外空間複雜度為 `O(log n)`

</div>
</div>

<!--
學生常誤以為「函式裡沒有宣告陣列或呼叫 malloc，空間複雜度就是 O(1)」。此題強化「遞迴呼叫深度即為隱性堆疊空間」的核心觀念：fact(n) 需展開 n 層堆疊幀，空間複雜度為 O(n)；若改寫為 for 迴圈迭代版，空間複雜度即可降至 O(1)。
-->

---
<!-- header: '1.5 漸近表示法' -->

## 1.5 漸近表示法正式數學定義

<div class="card-deck">
<div class="two-columns-64">
<div class="card">

### 📐 三大漸近符號嚴格定義（`f(n), g(n) ≥ 0`）

1. <strong>Big-O（漸近上界，Upper Bound）</strong>：<br>
   `f(n) = O(g(n))` ⇔ 存在正常數 `c > 0` 與 <code>n<sub>0</sub> ≥ 0</code>，使得對所有 <code>n ≥ n<sub>0</sub></code>，皆滿足 **`f(n) ≤ c · g(n)`**。
2. <strong>Big-Omega Ω（漸近下界，Lower Bound）</strong>：<br>
   `f(n) = Ω(g(n))` ⇔ 存在正常數 `c > 0` 與 <code>n<sub>0</sub> ≥ 0</code>，使得對所有 <code>n ≥ n<sub>0</sub></code>，皆滿足 **`f(n) ≥ c · g(n)`**。
3. <strong>Big-Theta Θ（漸近緊界，Tight Bound）</strong>：<br>
   `f(n) = Θ(g(n))` ⇔ 存在正常數 <code>c<sub>1</sub>, c<sub>2</sub> > 0</code> 與 <code>n<sub>0</sub> ≥ 0</code>，使得對所有 <code>n ≥ n<sub>0</sub></code>，皆滿足 **<code>c<sub>1</sub>·g(n) ≤ f(n) ≤ c<sub>2</sub>·g(n)</code>**。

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
  <text x="235" y="182" text-anchor="middle" font-size="12" fill="#0369a1">所有 n ≥ n₀ 皆被夾擠 ➔ Θ(g(n))</text>
</svg>
</div>
</div>
</div>

<!--
漸近表示法忽略與硬體相關的常數係數與低次項，專注於輸入規模 n 趨近無窮大時的成長趨勢。定理：若 f(n) = a_m n^m + ... + a_1 n + a_0（且 a_m > 0），則 f(n) = Θ(n^m)。舉例而言，對 f(n) = 3n + 2，取 c = 4, n0 = 2 可證 3n + 2 ≤ 4n（故為 O(n)）；取 c = 3, n0 = 1 可證 3n + 2 ≥ 3n（故為 Ω(n)）；兩者同時成立即得 3n + 2 = Θ(n)。
-->

---
<!-- header: '1.5 複雜度階梯' -->

## 1.5 常見複雜度階梯與實務規模差異

<div class="card-deck">

**成長率由快到慢排序**：<code>O(1) < O(log n) < O(n) < O(n log n) < O(n<sup>2</sup>) < O(n<sup>3</sup>) < O(2<sup>n</sup>) < O(n!)</code>

| 複雜度等級 | 名稱 | 代表演算法 | `n = 10` | `n = 100` | `n = 1,000` |
| :--- | :--- | :--- | :---: | :---: | :---: |
| **`O(1)`** | 常數時間 | 陣列索引存取、堆疊 Push/Pop | `1` | `1` | `1` |
| **`O(log n)`** | 對數時間 | 二元搜尋、平衡樹搜尋 | `3.3` | `6.6` | `10` |
| **`O(n)`** | 線性時間 | 線性搜尋、陣列加總 | `10` | `100` | `1,000` |
| **`O(n log n)`** | 線性對數 | Merge Sort、Heap Sort | `33` | `664` | `9,966` |
| **<code>O(n<sup>2</sup>)</code>** | 平方時間 | Selection Sort、Insertion Sort | `100` | `10,000` | `1,000,000` |
| **<code>O(2<sup>n</sup>)</code>** | 指數時間 | 子集合枚舉、無記憶化費氏數列 | `1,024` | <code>1.27 × 10<sup>30</sup></code> | 宇宙年齡算不完 |

<div class="callout">
<strong>工程直覺</strong>：現代 CPU 每秒約可執行 <code>10<sup>8</sup></code> 次基本運算。當 <code>n = 100,000</code> 時，<code>O(n<sup>2</sup>)</code> 需 <code>10<sup>10</sup></code> 次運算（約 100 秒），而 <code>O(n log n)</code> 僅需 <code>1.7 × 10<sup>6</sup></code> 次運算（不到 0.02 秒）！
</div>
</div>

<!--
這張比較表揭示了選擇正確資料結構與演算法為何比「換一台更快的電腦」重要得多。即使 CPU 時脈提升 10 倍，對 O(2^n) 演算法而言僅能多處理約 3 個輸入元素（因為 2^3.32 ≈ 10）；反之，將演算法從 O(n^2) 改善為 O(n log n)，在 n = 100,000 時就能帶來超過 5,000 倍的真實加速。本週 LabDemo 附有 Python 實測腳本，讓學生在電腦教室親眼計時驗證。
-->

---
<!-- _class: lab-slide -->
<!-- header: '🧪 Big-O 實驗室' -->

## 🧪 互動實驗室：Big-O 成長率即時對比器

<div class="sim-lab" id="ch01-bigo-sim">
  <div class="sim-controls">
    <label for="bigo-n-slider" style="font-weight:700;color:#312e81;">輸入規模 n = <span id="bigo-n-val" style="color:#4f46e5;font-size:19px;">16</span></label>
    <input id="bigo-n-slider" type="range" min="2" max="32" value="16" style="width:240px;accent-color:#4f46e5;">
    <button class="sim-btn" data-n="8">n = 8</button>
    <button class="sim-btn" data-n="16">n = 16</button>
    <button class="sim-btn" data-n="24">n = 24</button>
    <button class="sim-btn" data-n="30">n = 30</button>
    <a class="sim-btn" href="../../LabDemo/u01_basic_concepts/demo/index.html" target="_blank" style="margin-left:auto;text-decoration:none;">🔗 完整實驗室</a>
  </div>
  <div id="bigo-bars" style="display:flex;flex-direction:column;gap:8px;padding:10px 14px;background:#f8fafc;border-radius:10px;border:1px solid #e2e8f0;"></div>
  <div class="sim-status" id="bigo-note">👉 拖動滑桿將 n 從 8 拉到 30，觀察 O(2ⁿ) 如何瞬間碾壓所有多項式複雜度！</div>
</div>

<!--
透過即時互動滑桿，學生可以直觀感受不同複雜度函數隨 n 增長的劇烈分化：當 n = 8 時 2^n = 256 看似與 n^2 = 64 相去不遠，但當 n 拉到 30 時，log2(30) ≈ 5、n^2 = 900，而 2^30 已飆升至 10.7 億次運算。這種視覺衝擊能讓學生牢記指數爆炸的威力。
-->

---
<!-- header: '1.5 CCQ 4' -->

## 🙋 概念核對問答 (CCQ 4)

<div class="ccq-columns">
<div class="ccq-text ccq-box" data-answer="A" data-explain="3n² + 100n + 50 的主導項為 n²，存在正常數 c1=3, c2=153 使 3n² ≤ f(n) ≤ 153n²（對所有 n ≥ 1），故同時屬於 O(n²)、Ω(n²) 與 Θ(n²)。">

已知某演算法的步驟計數函式為 <code>f(n) = 3n<sup>2</sup> + 100n + 50</code>，下列漸近表示法何者為**最精確的緊界（Tight Bound）**？

- A. <code>f(n) = Θ(n<sup>2</sup>)</code>，代表其上界與下界皆與 <code>n<sup>2</sup></code> 同階
- B. <code>f(n) = Θ(n<sup>3</sup>)</code>，因為必須預留較寬鬆的漸近成長上界空間
- C. `f(n) = Θ(100n)`，因為線性項係數 `100` 遠大於平方項係數 `3`
- D. `f(n) = O(n)`，因為常數項與低次項在漸近分析中皆可視為零

</div>
</div>

<!--
這題檢核兩大常見錯誤：(1) 被較大的低次項係數 100 迷惑，忽略當 n > 100 後 3n² 就會遠超 100n；(2) 混淆「合法上界（例如 3n²+100n+50 = O(n³) 數學上為真）」與「最精確緊界 Θ(n²)」。
-->

---
<!-- header: '常見誤區' -->

## 複雜度分析四大常見誤區（Common Pitfalls）

<div class="card-deck">
<div class="two-columns">
<div class="pitfall-card">

### ⚠️ 1. 把 Big-O 誤當成「最壞情況」
<strong>Big-O 描述的是漸近上界（≤），不是輸入情境！</strong>任何演算法的「最佳情況」、「平均情況」與「最壞情況」都可以各自擁有自己的 O、Ω 與 Θ 表示法（例如 Insertion Sort 最佳為 Θ(n)、最壞為 Θ(n²)）。

</div>
<div class="pitfall-card">

### ⚠️ 2. 忽略二元搜尋的排序前提
對未排序陣列直接跑二元搜尋結果是錯的；若為了搜尋一次而先做 `O(n log n)` 排序，反而不如直接跑 `O(n)` 線性搜尋！二元搜尋適合「<strong>排序一次、查詢多次</strong>」。

</div>
</div>
<div class="two-columns">
<div class="pitfall-card">

### ⚠️ 3. 遺漏遞迴堆疊空間
分析空間複雜度時，除了 <code>malloc</code> 陣列大小，務必加上<strong>最大遞迴深度 × 單層 Stack Frame 大小</strong>（例如遞迴二元搜尋空間是 <code>O(log n)</code> 而非 <code>O(1)</code>）。

</div>
<div class="pitfall-card">

### ⚠️ 4. 忽略迴圈內隱藏的 `O(n)` 函式
在 C 語言中寫 `for (int i = 0; i < strlen(s); i++)`，因每次迭代重算 `strlen(s)`（`O(n)`），會讓原本 `O(n)` 的掃描瞬間退化成 **<code>O(n<sup>2</sup>)</code>**！

</div>
</div>
</div>

<!--
這四項誤區在面試、考試與實務開發中反覆出現。特別是第四點 for (i = 0; i < strlen(s); i++) 是 C 語言最經典的效能陷阱：由於 C 字串以 '\0' 結尾而非記錄長度，strlen 必須每次從頭掃描到結尾，務必先以 size_t len = strlen(s); 提出迴圈外快取。
-->

---
<!-- header: '觀念總整理' -->

## Ch01 觀念總整理與 Lab 01 簽退實習

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 📋 本章核心知識圖譜

- **演算法五大準則**：輸入（≥ 0）、輸出（≥ 1）、明確性、有限性、有效性。
- **三大典範**：選擇排序 `Θ(n²)`、二元搜尋 `O(log n)`、遞迴排列 `O(n·n!)`。
- **ADT 原則**：將物件／運算規格與底層實作完全分離。
- **效能公式**：`S(P) = c + S_P(I)`、`T(P) = c + t_P(I)`。
- **漸近符號**：`O`（上界 ≤）、`Ω`（下界 ≥）、`Θ`（緊界 =）。

</div>
<div class="card">

### 💻 本週實習與實測（Lab 01）

- **視覺化實驗室**：`LabDemo/u01_basic_concepts/demo/index.html`
- **Python 真實計時基準**：
  `python3 LabDemo/u01_basic_concepts/benchmark/big_o_benchmark.py`
- **C 簽退實習（通過全部測資簽退）**：
  1. `selection_sort(int a[], int n)`
  2. `binary_search_rec(int a[], int target, int left, int right)`
  3. `count_permutations(char *str, int i, int n)`
  - 驗收指令：`make -C LabDemo/u01_basic_concepts test`

</div>
</div>
</div>

<!--
本章奠定了全學期分析資料結構優劣的共同語言。在進入下一頁 10 題自動計分自我測驗前，請檢視是否能流暢區分空間／時間複雜度、迭代與遞迴之堆疊空間差異，以及 O / Ω / Θ 的正式定義。
-->

---
<!-- _class: quiz-slide -->
<!-- header: '📝 10 題測驗' -->

## 📝 Ch01 自我評量：10 題測驗（即時計分／可重新練習）

<div class="chapter-quiz" data-quiz-id="ds-ch01-tw">
<script type="application/json" class="cq-data">
[
  {"q":"1. 關於演算法（Algorithm）五大準則中「輸入」與「輸出」的要求，下列何者正確？","opts":["A. 至少必須有 1 個輸入，且可以有 0 個輸出","B. 可以有 0 個輸入，但至少必須有 1 個輸出","C. 輸入與輸出兩者皆必須至少有 1 個以上","D. 輸入與輸出兩者皆允許為 0 個以上"],"ans":1,"exp":"依據定義，演算法可接收 0 個或多個外部輸入，但至少必須產生 1 個輸出結果。"},
  {"q":"2. 選擇排序（Selection Sort）對長度為 n 的陣列進行排序，在「原本就已經排好序」的最佳輸入下，其比較次數為何？","opts":["A. 只需 n - 1 次比較，時間複雜度為 Θ(n)","B. 需 n log n 次比較，時間複雜度為 Θ(n log n)","C. 仍需 n(n - 1)/2 次比較，時間複雜度為 Θ(n²)","D. 完全不需進行任何比較，時間複雜度為 Θ(1)"],"ans":2,"exp":"選擇排序每一回合皆須掃描整個未排序區找出最小值，因此不論輸入順序為何，比較次數恆為 n(n-1)/2 = Θ(n²)。"},
  {"q":"3. 在實作二元搜尋時，將中點計算寫成 mid = left + (right - left) / 2 而非 (left + right) / 2 的主要原因為何？","opts":["A. 能夠將搜尋的時間複雜度由 O(log n) 降至 O(1)","B. 防止當 left 與 right 皆很大時相加造成整數溢位","C. 讓未排序的陣列也能直接套用二元搜尋演算法","D. 避免在陣列元素為偶數個時發生無窮遞迴呼叫"],"ans":1,"exp":"當陣列規模極大時，left + right 可能超過 32 位元有號整數上限 INT_MAX，改寫為 left + (right - left) / 2 可徹底避免溢位。"},
  {"q":"4. 在遞迴排列函式 perm(list, i, n) 中，遞迴呼叫返回後執行第二次 SWAP(list[i], list[j]) 的作用為何？","opts":["A. 將剛印出的排列結果反向輸出以節省一半呼叫次數","B. 將陣列還原回本次交換前的狀態，確保後續迴圈分支正確","C. 強制釋放前一層遞迴在 Heap 中動態配置的暫存空間","D. 將目前字元移至陣列最尾端以便觸發基底終止條件"],"ans":1,"exp":"第二次 SWAP 是回溯法（Backtracking）的核心步驟，用來復原陣列現場，避免干擾同一層迴圈的下一個分支。"},
  {"q":"5. 關於抽象資料型別（ADT）的核心設計精神，下列敘述何者最正確？","opts":["A. 強制規定所有資料結構底層都必須使用動態鏈結串列實作","B. 將資料物件與運算的公開規格，與底層資料表示及實作細節分離","C. 要求每個運算函式的時間複雜度皆必須控制在常數 O(1) 以內","D. 僅適用於物件導向語言，在 C 語言中完全無法表達或實作"],"ans":1,"exp":"ADT 的本質在於「規格（What）」與「實作（How）」分離，在 C 語言中可透過標頭檔與實作檔分離來落實。"},
  {"q":"6. 比較計算陣列總和的迭代函式 sum(a, n) 與遞迴函式 rsum(a, n)，兩者的額外空間複雜度分別為何？","opts":["A. 迭代版為 O(1)，遞迴版為 O(n)","B. 迭代版為 O(n)，遞迴版為 O(1)","C. 迭代版與遞迴版兩者皆為 O(1)","D. 迭代版與遞迴版兩者皆為 O(n)"],"ans":0,"exp":"迭代版只用固定個區域變數，空間為 O(1)；遞迴版需展開 n+1 層呼叫堆疊，額外空間為 O(n)。"},
  {"q":"7. 下列哪一個選項正確列出漸近成長率由慢到快（執行效率由快到慢）的順序？","opts":["A. O(1) < O(n) < O(log n) < O(n log n) < O(n²) < O(2ⁿ)","B. O(1) < O(log n) < O(n) < O(n log n) < O(n²) < O(2ⁿ)","C. O(log n) < O(1) < O(n) < O(n²) < O(n log n) < O(2ⁿ)","D. O(1) < O(log n) < O(n log n) < O(n) < O(2ⁿ) < O(n²)"],"ans":1,"exp":"標準複雜度階梯為 O(1) < O(log n) < O(n) < O(n log n) < O(n²) < O(n³) < O(2ⁿ) < O(n!)。"},
  {"q":"8. 依據正式數學定義，若 f(n) = 5n³ + 20n² + 7，則下列哪一個敘述是「錯誤」的？","opts":["A. f(n) = O(n³)","B. f(n) = O(n⁴)","C. f(n) = Ω(n²)","D. f(n) = Θ(n²)"],"ans":3,"exp":"5n³ + 20n² + 7 是三次多項式，n³ 與 n⁴ 都是合法上界，n² 是合法下界，但緊界必為 Θ(n³)，不可能是 Θ(n²)。"},
  {"q":"9. 關於 Big-O 與「最壞情況（Worst-Case）」兩者關係的敘述，下列何者正確？","opts":["A. Big-O 永遠只用來描述最壞情況，Big-Omega 只用來描述最佳情況","B. Big-O 表示函數的漸近上界，可用於描述最佳、平均或最壞情況","C. 只要某演算法最壞情況為 O(n²)，代表所有輸入都必定執行 n² 步","D. 若演算法有明確的 Θ 緊界，就不能再使用 Big-O 表示其時間複雜度"],"ans":1,"exp":"O / Ω / Θ 是描述函數上下界的數學符號，而最佳／平均／最壞情況是指輸入資料的分佈情境，兩者屬不同維度。"},
  {"q":"10. 在 C 語言中撰寫 for (int i = 0; i < strlen(s); i++) 遍歷長度為 n 的字串 s（未經編譯器特別最佳化），其時間複雜度為何？","opts":["A. 常數時間 O(1)，因為迴圈條件只做單次整數比較","B. 對數時間 O(log n)，因為每次迭代會縮短剩餘字串長度","C. 線性時間 O(n)，因為迴圈主體總共僅執行 n 次","D. 平方時間 O(n²)，因為每次檢查條件皆呼叫 O(n) 的 strlen"],"ans":3,"exp":"C 語言的 strlen(s) 每次皆從頭掃描至 '\\0' 需 O(n) 時間，放在執行 n 次的迴圈條件中總時間退化為 O(n²)。"}
]
</script>
</div>

<!--
本頁提供 Ch01 完整 10 題自我評量測驗，覆蓋演算法五大準則、選擇排序最佳情況、二元搜尋防溢位、遞迴回溯、ADT 本質、遞迴堆疊空間、複雜度階梯、漸近定義辨析、Big-O 與最壞情況迷思以及 strlen 迴圈陷阱。支援即時算分、逐題解析與無限次重新練習。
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
        item.addEventListener('click', function() { wrapper.classList.remove('is-open'); window.location.hash = '#' + s.id; });
        grid.appendChild(item);
      });
      dropdown.appendChild(grid);
      wrapper.appendChild(titleSpan); wrapper.appendChild(dropdown);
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
      var ul = box.querySelector('ul');
      if (!ul) return;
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

    /* Ch01 Selection Sort & Binary Search Step Simulator */
    var algoSim = document.getElementById('ch01-algo-sim');
    if (algoSim && !algoSim.dataset.ready) {
      algoSim.dataset.ready = 'true';
      var mode = 'sel', steps = [], stepIdx = 0, timer = null;
      function buildSelSteps() {
        var a = [29, 10, 14, 37, 13, 22], res = [];
        res.push({ arr: a.slice(), sorted: 0, active: -1, min: -1, msg: '初始未排序陣列：[29, 10, 14, 37, 13, 22]。準備開始第 0 回合。' });
        for (var i = 0; i < a.length - 1; i++) {
          var m = i;
          for (var j = i + 1; j < a.length; j++) {
            var upd = a[j] < a[m];
            if (upd) m = j;
            res.push({ arr: a.slice(), sorted: i, active: j, min: m, msg: '回合 i=' + i + '：比較 a[' + j + ']=' + a[j] + ' 與當前最小 a[' + m + ']=' + a[m] + (upd ? ' ➔ 更新 min=' + m : '') });
          }
          var t = a[i]; a[i] = a[m]; a[m] = t;
          res.push({ arr: a.slice(), sorted: i + 1, active: -1, min: -1, msg: '✅ 交換 a[' + i + '] 與 a[' + m + ']，位置 0..' + i + ' 已排定！' });
        }
        res.push({ arr: a.slice(), sorted: a.length, active: -1, min: -1, msg: '🎉 選擇排序完成！共比較 15 次（6×5/2）。' });
        return res;
      }
      function buildBinSteps() {
        var a = [10, 13, 14, 22, 29, 37, 45, 58], target = 29, l = 0, r = a.length - 1, res = [], cmp = 0;
        res.push({ arr: a.slice(), l: l, r: r, mid: -1, found: -1, msg: '已排序陣列，目標 target = 29，初始區間 [0..7]。' });
        while (l <= r) {
          var mid = Math.floor((l + r) / 2); cmp++;
          if (a[mid] === target) {
            res.push({ arr: a.slice(), l: l, r: r, mid: mid, found: mid, msg: '🎉 第 ' + cmp + ' 次比對：mid=' + mid + '，a[' + mid + ']=29 == 29，搜尋成功！' });
            break;
          } else if (a[mid] < target) {
            res.push({ arr: a.slice(), l: l, r: r, mid: mid, found: -1, msg: '第 ' + cmp + ' 次比對：mid=' + mid + '，a[' + mid + ']=' + a[mid] + ' < 29 ➔ 淘汰左半部，left = ' + (mid + 1) });
            l = mid + 1;
          } else {
            res.push({ arr: a.slice(), l: l, r: r, mid: mid, found: -1, msg: '第 ' + cmp + ' 次比對：mid=' + mid + '，a[' + mid + ']=' + a[mid] + ' > 29 ➔ 淘汰右半部，right = ' + (mid - 1) });
            r = mid - 1;
          }
        }
        return res;
      }
      function renderAlgo() {
        var st = steps[stepIdx], bars = document.getElementById('algo-bars'), status = document.getElementById('algo-status');
        if (!bars || !status || !st) return;
        bars.innerHTML = '';
        var maxV = Math.max.apply(null, st.arr);
        st.arr.forEach(function(v, idx) {
          var wrap = document.createElement('div'); wrap.className = 'sim-bar-wrap';
          var bar = document.createElement('div'); bar.className = 'sim-bar';
          bar.style.height = Math.max(34, Math.round((v / maxV) * 125)) + 'px';
          bar.textContent = String(v);
          if (mode === 'sel') {
            if (idx < st.sorted) bar.classList.add('is-sorted');
            else if (idx === st.min) bar.classList.add('is-min');
            else if (idx === st.active) bar.classList.add('is-active');
          } else {
            if (idx === st.found) bar.classList.add('is-sorted');
            else if (idx === st.mid) bar.classList.add('is-active');
            else if (idx < st.l || idx > st.r) bar.classList.add('is-dim');
          }
          var lb = document.createElement('div'); lb.className = 'sim-idx';
          lb.textContent = '[' + idx + ']';
          wrap.appendChild(bar); wrap.appendChild(lb); bars.appendChild(wrap);
        });
        status.textContent = '[步驟 ' + stepIdx + '/' + (steps.length - 1) + '] ' + st.msg;
      }
      function resetAlgo() {
        if (timer) { clearInterval(timer); timer = null; }
        steps = (mode === 'sel') ? buildSelSteps() : buildBinSteps();
        stepIdx = 0; renderAlgo();
      }
      algoSim.querySelectorAll('[data-mode]').forEach(function(b) {
        b.addEventListener('click', function() {
          mode = b.dataset.mode;
          algoSim.querySelectorAll('[data-mode]').forEach(function(x) { x.classList.toggle('primary', x === b); });
          resetAlgo();
        });
      });
      document.getElementById('algo-step-btn').addEventListener('click', function() { if (stepIdx < steps.length - 1) { stepIdx++; renderAlgo(); } });
      document.getElementById('algo-reset-btn').addEventListener('click', resetAlgo);
      document.getElementById('algo-auto-btn').addEventListener('click', function() {
        if (timer) { clearInterval(timer); timer = null; return; }
        timer = setInterval(function() { if (stepIdx < steps.length - 1) { stepIdx++; renderAlgo(); } else { clearInterval(timer); timer = null; } }, 750);
      });
      resetAlgo();
    }

    /* Ch01 Big-O Live Comparator */
    var bigoSim = document.getElementById('ch01-bigo-sim');
    if (bigoSim && !bigoSim.dataset.ready) {
      bigoSim.dataset.ready = 'true';
      var slider = document.getElementById('bigo-n-slider');
      var nVal = document.getElementById('bigo-n-val');
      var barsEl = document.getElementById('bigo-bars');
      function renderBigO(n) {
        nVal.textContent = String(n);
        slider.value = String(n);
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

    /* 10-Question Scored Quiz Engine */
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
