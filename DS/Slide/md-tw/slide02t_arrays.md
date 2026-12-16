---
marp: true
theme: ds-theme
_class: lead
paginate: true
html: true
header: 'Ch02 陣列與結構'
footer: '[nlh·teach](https://nlhsueh.github.io/teach/) · [資料結構 (DS)](../../index.html) <span class="footer-nav-group"><a class="footer-ch-nav" href="slide01t_intro.html" title="上一章：Ch01 基本概念" aria-label="上一章：Ch01 基本概念">‹</a><a class="footer-ch-nav" href="slide03t_stacks_queues.html" title="下一章：Ch03 堆疊與佇列" aria-label="下一章：Ch03 堆疊與佇列">›</a></span>'
---

# Ch02 陣列與結構

### Arrays, Structures, Sparse Matrices & KMP String Matching

逢甲大學 資訊工程學系 ｜ 薛念林 教授 (Prof. Nien-Lin Hsueh)

> 「陣列是最貼近硬體記憶體的連續結構。懂得如何透過索引映射、稀疏壓縮與前綴轉移表壓榨連續記憶體的潛力，才能將平方時間化為線性奇蹟。」

<!--
本章對應 Horowitz & Sahni《Fundamentals of Data Structures in C (2nd Ed.)》第二章。課程從陣列 ADT 與一維／二維記憶體位址映射（Row-Major 與 Column-Major）出發，進而深入 C 語言的動態二維陣列配置、struct 與 union 的記憶體佈局；隨後透過三個經典工程問題——「多項式相加」、「稀疏矩陣快速轉置（Fast Transpose）」以及「KMP 線性時間字串配對」——展示如何以精巧的陣列表示法與預處理索引表，將原本 O(m·n) 或 O(cols·terms) 的演算法最佳化為線性時間複雜度。
-->

---
<!-- _class: outline-slide -->
<!-- header: '重點導讀' -->

## 本章重點導讀 (Outline)

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 🗺️ 核心章節與學習路徑

- [**2.1 陣列 ADT、記憶體映射與動態二維陣列**](#3)
  Row-Major 位址公式與 `make2dArray` 指標配置
- [**2.2 結構 (`struct`)、聯合 (`union`) 與對齊**](#6)
  複合資料封裝、Tagged Union 與 Padding 觀念
- [**2.3 多項式 ADT 與雙指標合併 (`padd`)**](#7)
  稠密陣列 vs 稀疏非零項陣列、線性相加
- [**2.4 稀疏矩陣與快速轉置 (Fast Transpose)**](#10)
  三元組壓縮、`rowTerms`／`startingPos` 與互動模擬
- [**2.5 字串與 KMP 模式配對演算法**](#15)
  失敗函數 `failure[]`、不回溯主字串與互動模擬

</div>
<div class="card">

### 🎯 學習目標與課堂互動檢核

- <strong>精算記憶體位址</strong>：能套用 Row-Major / Column-Major 公式計算任意多維元素位址。
- <strong>精通空間換時間壓縮</strong>：能分析稀疏多項式與稀疏矩陣的空間節省條件，並實作線性時間 <code>fastTranspose</code>。
- <strong>掌握 KMP 失敗函數</strong>：能手算任意模式字串的 <code>failure[]</code> 陣列，解釋為何主字串指標 <code>i</code> 永不回退。
- <strong>互動與評量</strong>：
  - 隨堂測驗：[CCQ 1](#5) ｜ [CCQ 2](#9) ｜ [CCQ 3](#14) ｜ [CCQ 4](#18)
  - 互動模擬：[快速轉置模擬器](#13) ｜ [KMP 模擬器](#17)
  - 章末評量：[觀念總整理](#19) ｜ [10 題自動計分測驗](#20)

</div>
</div>
</div>

<!--
本章五個小節將陣列從基礎語法提升至資料結構與演算法設計層次：2.1 與 2.2 釐清底層記憶體映射與複合型別；2.3 與 2.4 解決大規模「稀疏資料」的空間與時間瓶頸；2.5 則透過 KMP 演算法示範如何利用一維輔助陣列（失敗函數）消除字串比對的重複工作。章末附完整總整理與 10 題自動計分測驗。
-->

---
<!-- header: '2.1 陣列與記憶體' -->

## 2.1 陣列 ADT 與多維記憶體映射公式

<div class="card-deck">
<div class="def-box">
<strong>陣列（Array ADT）</strong>：一組有限的 <code>&lt;index, value&gt;</code> 配對集合，每個合法索引皆唯一對應一個值；支援 <strong><code>O(1)</code> 隨機存取（Random Access）</strong>，其底層以連續記憶體區塊儲存。
</div>

<div class="two-columns-64">
<div class="card">

### 📐 位址映射公式（起始位址 `α`，元素大小 `s`）

- <strong>一維陣列 <code>A[n]</code></strong>：<code>Loc(A[i]) = α + i × s</code>
- <strong>二維陣列 <code>A[r][c]</code>（列優先 Row-Major，C 採用）</strong>：<br>
  <code>Loc(A[i][j]) = α + (i × c + j) × s</code>
- <strong>二維陣列 <code>A[r][c]</code>（行優先 Column-Major，Fortran/MATLAB）</strong>：<br>
  <code>Loc(A[i][j]) = α + (j × r + i) × s</code>

</div>
<div class="card" style="display:flex;flex-direction:column;justify-content:center;align-items:center;">
<svg class="diagram-svg" viewBox="0 0 380 205" width="100%" height="195" role="img" aria-label="2D Row-Major Memory Layout">
  <text x="190" y="20" text-anchor="middle" font-size="13" font-weight="700" fill="#312e81">2×3 矩陣邏輯視圖 ➔ 一維連續記憶體 (Row-Major)</text>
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
實體 RAM 本質上是一維線性位址空間，多維陣列只是編譯器透過線性公式模擬出來的邏輯視圖。在 C 語言中採 Row-Major（列優先）排列：同一列（Row）的相鄰元素緊鄰存放於記憶體中，因此撰寫雙層迴圈走訪二維陣列時，外層跑列 i、內層跑行 j 能獲得最高的 CPU Cache 命中率（空間局部性 Spatial Locality），效能可比反序走訪快上數倍。
-->

---
<!-- header: '2.1 陣列與記憶體' -->

## 動態配置二維陣列 (`make2dArray`)

<div class="card-deck">
<div class="two-columns-64">
<div class="card">

### 💻 Horowitz & Sahni 動態二維配置（Program 2.3）

```c
int **make2dArray(int rows, int cols) {
    int **x = (int **)malloc(rows * sizeof(*x));
    for (int i = 0; i < rows; i++) {
        x[i] = (int *)malloc(cols * sizeof(**x));
    }
    return x;
}
// 釋放時務必「先釋放每一列，最後釋放指標陣列 x」！
void free2dArray(int **x, int rows) {
    for (int i = 0; i < rows; i++) free(x[i]);
    free(x);
}
```

</div>
<div class="card" style="display:flex;flex-direction:column;justify-content:center;align-items:center;">
<svg class="diagram-svg" viewBox="0 0 360 195" width="100%" height="185" role="img" aria-label="Dynamic 2D Array Pointer Layout">
  <rect x="10" y="65" width="52" height="34" rx="6" fill="#312e81"/><text x="36" y="87" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">x</text>
  <path d="M 62 82 L 96 82" stroke="#4f46e5" stroke-width="2" marker-end="url(#a2d)"/>
  <g transform="translate(100,26)" font-size="12" font-weight="700" text-anchor="middle">
    <rect x="0" y="0" width="60" height="36" fill="#eef2ff" stroke="#4f46e5"/><text x="30" y="23" fill="#312e81">x[0]</text>
    <rect x="0" y="36" width="60" height="36" fill="#eef2ff" stroke="#4f46e5"/><text x="30" y="59" fill="#312e81">x[1]</text>
    <rect x="0" y="72" width="60" height="36" fill="#eef2ff" stroke="#4f46e5"/><text x="30" y="95" fill="#312e81">x[2]</text>
  </g>
  <path d="M 160 44 L 204 44" stroke="#16a34a" stroke-width="2" marker-end="url(#a2g)"/>
  <path d="M 160 80 L 204 80" stroke="#16a34a" stroke-width="2" marker-end="url(#a2g)"/>
  <path d="M 160 116 L 204 116" stroke="#16a34a" stroke-width="2" marker-end="url(#a2g)"/>
  <g transform="translate(208,28)" font-size="11.5" font-weight="700" text-anchor="middle" fill="#14532d">
    <rect x="0" y="0" width="136" height="30" rx="4" fill="#dcfce7" stroke="#16a34a"/><text x="68" y="20">cols 個 int (列 0)</text>
    <rect x="0" y="36" width="136" height="30" rx="4" fill="#dcfce7" stroke="#16a34a"/><text x="68" y="56">cols 個 int (列 1)</text>
    <rect x="0" y="72" width="136" height="30" rx="4" fill="#dcfce7" stroke="#16a34a"/><text x="68" y="92">cols 個 int (列 2)</text>
  </g>
  <text x="180" y="168" text-anchor="middle" font-size="12" fill="#475569">支援不規則鋸齒陣列（Ragged Array），各列可獨立配置長度</text>
  <defs>
    <marker id="a2d" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto"><path d="M0,0 L0,6 L6,3 z" fill="#4f46e5"/></marker>
    <marker id="a2g" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto"><path d="M0,0 L0,6 L6,3 z" fill="#16a34a"/></marker>
  </defs>
</svg>
</div>
</div>
</div>

<!--
透過「指標陣列（Array of Pointers）」配置動態二維陣列，雖可直接使用熟悉的 x[i][j] 語法存取，且每一列長度甚至可以不同（鋸齒陣列），但需留意兩點：(1) 各列之間在 Heap 中未必連續；(2) 釋放記憶體時必須依「由內而外」的逆序先釋放所有 x[i]，最後才 free(x)，否則先 free(x) 會瞬間遺失所有列指標造成嚴重 Memory Leak。
-->

---
<!-- header: '2.1 CCQ 1' -->

## 🙋 概念核對問答 (CCQ 1)

<div class="ccq-columns">
<div class="ccq-text ccq-box" data-answer="C" data-explain="C 語言採 Row-Major，Loc(A[3][2]) = 1000 + (3 × 5 + 2) × 4 = 1000 + 17 × 4 = 1068。">

已知 C 語言二維整數陣列 `int A[4][5]` 採列優先（Row-Major）配置，起始位址 `Loc(A[0][0]) = 1000`，每個 `int` 佔 `4` bytes，則 `A[3][2]` 的記憶體位址為何？

- A. 記憶體位址為 `1044`（共偏移 11 個整數位置）
- B. 記憶體位址為 `1056`（共偏移 14 個整數位置）
- C. 記憶體位址為 `1068`（共偏移 17 個整數位置）
- D. 記憶體位址為 `1080`（共偏移 20 個整數位置）

</div>
</div>

<!--
本題練習二維陣列 Row-Major 位址計算：A[3][2] 前方完整跨過第 0、1、2 共 3 列（每列 5 個元素，計 15 個），再加上第 3 列前方的 A[3][0]、A[3][1] 共 2 個元素，總偏移量為 17 個 int = 68 bytes，故位址為 1068。若誤代 Column-Major 公式會算出 1000 + (2×4 + 3)×4 = 1044（即選項 A 誘答）。
-->

---
<!-- header: '2.2 結構與聯合' -->

## 2.2 結構 (`struct`)、聯合 (`union`) 與記憶體對齊

<div class="card-deck">
<div class="def-box">
<strong>結構（Structure）與聯合（Union）</strong>：<code>struct</code> 將不同型別的欄位<strong>各自獨立配置空間</strong>封裝成單一複合型別；<code>union</code> 則讓所有成員<strong>共用同一塊起始記憶體</strong>，大小等於最大成員之大小，同一時間僅能有效儲存其中一個欄位。
</div>

<div class="two-columns">
<div class="card">

### 🏷️ Tagged Union（帶標籤聯合）

```c
typedef struct {
    enum { FEMALE, MALE } sex;
    union {
        int children; // FEMALE 使用
        int beard;    // MALE 使用
    } u;
} SexType;
```
- 必須搭配標籤欄位 `sex` 記錄目前 `union` 中有效的是哪一個成員。

</div>
<div class="card">

### ⚖️ `struct` vs `union` 與對齊（Padding）

| 比較項目 | `struct` | `union` |
| :--- | :--- | :--- |
| 記憶體空間 | 各欄位大小總和 ＋ **對齊補白** | **最大成員**之大小（＋對齊） |
| 成員共存性 | 所有欄位同時有效 | 同時僅一個欄位有效 |
| 典型應用 | 節點、多項式項、三元組 | 節省空間之變體型別 |

- **Padding 提醒**：`struct { char c; int x; }` 在 4-byte 對齊下佔 **`8` bytes**（非 5 bytes），不可手算位移，一律用 `sizeof`。

</div>
</div>
</div>

<!--
Horowitz & Sahni 在 2.2 節以 HumanBeing 範例展示 Tagged Union 如何節省互斥欄位的記憶體空間。同時需提醒大二學生注意編譯器的記憶體對齊（Memory Alignment / Struct Padding）：為了讓 CPU 以單次記憶體週期讀取 int 或指標，編譯器會在較小成員後方插入未使用的補白位元組，因此跨結構體複製或動態配置時永遠必須使用 sizeof(MyStruct)。
-->

---
<!-- header: '2.3 多項式 ADT' -->

## 2.3 多項式 ADT 與兩種陣列表示法比較

<div class="card-deck">
<div class="def-box">
<strong>多項式（Polynomial ADT）</strong>：由一組有序對 <code>&lt;e<sub>i</sub>, a<sub>i</sub>&gt;</code> 組成，代表 <code>∑ a<sub>i</sub> x<sup>e<sub>i</sub></sup></code>（係數 <code>a<sub>i</sub> ≠ 0</code>、指數 <code>e<sub>i</sub> ≥ 0</code>）；核心運算包含 <code>Add</code>、<code>Mult</code>、<code>LeadExp</code>、<code>Coef</code>。
</div>

<div class="two-columns">
<div class="card">

### 📦 表示法 1：稠密陣列（依指數當索引）

```c
typedef struct {
    int degree;
    float coef[MAX_DEGREE]; // coef[e] 存 x^e 係數
} Polynomial;
```
- ✅ 加法實作極簡單，查詢指定次方係數 `O(1)`。
- ❌ **致命缺點**：儲存 <code>2x<sup>1000</sup> + 1</code> 竟浪費 **999 個零空間**！

</div>
<div class="card">

### 🎯 表示法 2：稀疏非零項陣列（Horowitz & Sahni）

```c
typedef struct {
    float coef;   // 非零係數
    int expon;    // 指數（由大到小遞減排列）
} Term;
Term terms[MAX_TERMS]; // 全域共享陣列，以 start/finish 切分
```
- ✅ 只存非零項！<code>2x<sup>1000</sup> + 1</code> 僅需 **2 格**。
- ✅ 適合高次稀疏多項式，且多個多項式可共享同一陣列。

</div>
</div>
</div>

<!--
比較這兩種表示法是資料結構「空間與時間權衡（Space-Time Trade-off）」的經典教材。當多項式幾乎每一項皆非零（稠密）時，表示法 1 較省空間（不需存指數欄位）；但實務科學計算常見高次稀疏多項式（例如 x^10000 + 3x^50 + 1），表示法 2 的空間節省可達數千倍。
-->

---
<!-- header: '2.3 多項式 ADT' -->

## 多項式相加 (`padd`)：雙指標線性合併 `O(m + n)`

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 💻 雙指標合併邏輯（比照 Merge）

因 `A`（範圍 `startA..finishA`）與 `B`（範圍 `startB..finishB`）皆依指數**由大到小**排列，只需雙指標各掃描一次：

```c
while (startA <= finishA && startB <= finishB) {
  if (terms[startA].expon > terms[startB].expon)
    attach(terms[startA].coef, terms[startA++].expon);
  else if (terms[startA].expon < terms[startB].expon)
    attach(terms[startB].coef, terms[startB++].expon);
  else { // 指數相同：係數相加，非零才加入！
    float sum = terms[startA].coef + terms[startB].coef;
    if (sum != 0) attach(sum, terms[startA].expon);
    startA++; startB++;
  }
}
// 最後將 A 或 B 尚未掃完的剩餘項全部 attach
```

</div>
<div class="card">

### 📊 追蹤範例：<code>A = 2x<sup>1000</sup> + 1</code>，<code>B = x<sup>4</sup> + 10x<sup>3</sup> + 3x<sup>2</sup> + 1</code>

| 步驟 | 比較指數 | 動作 | 輸出至 `D` |
| :---: | :---: | :--- | :--- |
| 1 | `1000 > 4` | 取 `A`，`startA++` | <code>2x<sup>1000</sup></code> |
| 2 | `0 < 4` | 取 `B`，`startB++` | <code>+ x<sup>4</sup></code> |
| 3 | `0 < 3` | 取 `B`，`startB++` | <code>+ 10x<sup>3</sup></code> |
| 4 | `0 < 2` | 取 `B`，`startB++` | <code>+ 3x<sup>2</sup></code> |
| 5 | `0 == 0` | 係數相加 `1+1=2` | `+ 2` |

- **時間複雜度**：每步至少推進 `startA` 或 `startB` 一格 ➔ **`O(m + n)`**（`m, n` 為兩多項式非零項個數）。

</div>
</div>
</div>

<!--
padd 演算法展示了排序序列「雙指標線性合併（Two-Pointer Merge）」的威力——這也是第七章 Merge Sort 與第四章鏈結串列多項式相加的核心骨架。實作時切記檢查 sum != 0（若兩項係數互為相反數如 +3x^2 與 -3x^2，相加為零後不可寫入結果陣列），並在 while 迴圈結束後補上兩個收尾迴圈複製剩餘項。
-->

---
<!-- header: '2.3 CCQ 2' -->

## 🙋 概念核對問答 (CCQ 2)

<div class="ccq-columns">
<div class="ccq-text ccq-box" data-answer="B" data-explain="多項式 A 與 B 各只有 2 個非零項（m=2, n=2），採用稀疏非零項陣列僅需 4 格儲存空間，且雙指標合併 padd 僅需 O(m+n) = O(4) 步即可完成，與最高次方 10000 無關。">

欲儲存並相加兩個多項式 <code>A(x) = 3x<sup>10000</sup> + 5</code> 與 <code>B(x) = -3x<sup>10000</sup> + 2x<sup>50</sup></code>，採用「非零項三元組／成對陣列表示法（表示法 2）」搭配 `padd` 演算法，其最大優勢為何？

- A. 可在 `O(1)` 時間內直接以指數作為陣列索引隨機讀取任意次方係數
- B. 儲存空間與相加時間僅取決於非零項個數 `m + n`，與最高次方 `10000` 無關
- C. 系統會自動保留係數相消後的 <code>0·x<sup>10000</sup></code> 項以維持陣列長度不變
- D. 即使兩個多項式的指數未經排序，雙指標合併仍可在線性時間正確相加

</div>
</div>

<!--
本題同時檢核兩個關鍵細節：(1) 稀疏表示法讓時間與空間都從 O(degree) 降為 O(非零項數)；(2) 題中 3x^10000 與 -3x^10000 剛好相消，padd 判斷 sum == 0 不予 attach，最終結果僅剩 2x^50 + 5。
-->

---
<!-- header: '2.4 稀疏矩陣' -->

## 2.4 稀疏矩陣 (Sparse Matrix) 與三元組表示法

<div class="card-deck">
<div class="def-box">
<strong>稀疏矩陣（Sparse Matrix）</strong>：矩陣中絕大多數元素為 <code>0</code>（例如工程有限元素、網頁連結圖、推薦系統評分矩陣）。僅以三元組陣列 <code>&lt;row, col, value&gt;</code> 儲存非零元素，並依<strong>列優先順序</strong>排列。
</div>

<div class="two-columns">
<div class="card">

### 🧱 C 三元組結構定義

```c
typedef struct {
    int row;
    int col;
    int value;
} Term;
// a[0] 存放矩陣詮釋資料 (metadata)：
// a[0].row = 總列數, a[0].col = 總行數, a[0].value = 非零項數
// a[1 .. numTerms] 依序存放非零元素
```
- 若 `m × n` 矩陣有 `t` 個非零項，三元組佔 `3(t + 1)` 整數；當 `t < m·n / 3` 即開始省空間！

</div>
<div class="card">

### 📊 6×6 稀疏矩陣（8 個非零項）三元組表

| 索引 | `row` | `col` | `value` | 說明 |
| :---: | :---: | :---: | :---: | :--- |
| **`a[0]`** | **`6`** | **`6`** | **`8`** | **6列 × 6行，共 8 項** |
| `a[1]` | `0` | `0` | `15` | `M[0][0] = 15` |
| `a[2]` | `0` | `3` | `22` | `M[0][3] = 22` |
| `a[3]` | `0` | `5` | `-15` | `M[0][5] = -15` |
| `a[4]` | `1` | `1` | `11` | `M[1][1] = 11` |
| `a[5..8]` | `...` | `...` | `...` | 其餘 4 個非零元素 |

</div>
</div>
</div>

<!--
Horowitz & Sahni 規定稀疏矩陣陣列索引 0（a[0]）專門存放矩陣總列數、總行數與非零元素總數，真實資料從 a[1] 開始按 (row, col) 遞增排序。這種約定讓函式只需傳入單一陣列參數即可得知所有維度資訊。
-->

---
<!-- header: '2.4 稀疏矩陣' -->

## 矩陣轉置：一般法 `O(cols · t)` vs 快速轉置 `O(cols + t)`

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 🐢 一般轉置 (`transpose`)

- **策略**：外層依序枚舉原矩陣的每一行 `col = 0 .. cols-1`，內層掃描整個 `a[1..t]`，把 `a[j].col == col` 的元素交換 `(row, col)` 後放入 `b[]`。
- **時間複雜度**：<code>O(cols × t)</code>。
- 若矩陣較稠密（`t ≈ rows × cols`），最壞退化成 <strong><code>O(rows × cols<sup>2</sup>)</code></strong>，比直接轉置二維陣列 `O(rows × cols)` 還慢！

</div>
<div class="card">

### 🚀 快速轉置 (`fastTranspose`) 核心突破

- **問題本質**：只要預先知道「轉置後每一列（即原矩陣每一行）在 `b[]` 中的**起始索引位置**」，就能單次掃描直接就定位！
- **三步驟線性演算法**：
  1. **統計各行個數** `rowTerms[col]`：`O(t)`
  2. **前綴和算起始位置** `startingPos[i] = startingPos[i-1] + rowTerms[i-1]`：`O(cols)`
  3. **直接就定位**（每放一個就 `startingPos[col]++`）：`O(t)`
- **總時間**：**`O(cols + t)`**（典型**以空間換時間**！）。

</div>
</div>
</div>

<!--
Fast Transpose 是整本資料結構教科書中「計數排序（Counting Sort）前綴和定位技巧」的首次驚艷登場！它只額外配置兩個大小為 cols 的整數陣列 rowTerms 與 startingPos，就能將每個非零元素一步到位（Direct Placement）放入轉置陣列 b[] 中，且保持同列元素原有的行次遞增順序（穩定性）。
-->

---
<!-- header: '2.4 稀疏矩陣' -->

## 快速轉置 C 實作與 `rowTerms` / `startingPos` 追蹤

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 💻 `fastTranspose` 完整 C 程式碼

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

### 📊 追蹤表（Horowitz & Sahni 6×6 經典範例）

| 原行號 `col` | `0` | `1` | `2` | `3` | `4` | `5` |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **`rowTerms[col]`** | `2` | `1` | `2` | `2` | `0` | `1` |
| **`startingPos[col]`** | `1` | `3` | `4` | `6` | `8` | `8` |

- 讀到 `a[1] = (0, 0, 15)`：`col = 0`，查表 `j = startingPos[0]++` ➔ 直接寫入 **`b[1] = (0, 0, 15)`**，`startingPos[0]` 變為 `2`。
- 讀到 `a[2] = (0, 3, 22)`：`col = 3`，查表 `j = startingPos[3]++` ➔ 直接寫入 **`b[6] = (3, 0, 22)`**，`startingPos[3]` 變為 `7`。

</div>
</div>
</div>

<!--
請特別留意 Pass 3 的 j = startingPos[a[i].col]++：後置遞增運算子一舉完成兩件事——先取出當前該目標列下一個空槽位索引 j，同時將指標往後推一格供同列下一個元素使用。空間複雜度因額外陣列為 O(cols)，若進一步優化，甚至能只用一個陣列原地覆寫完成（將 rowTerms 轉成 startingPos）。
-->

---
<!-- _class: lab-slide -->
<!-- header: '🧪 快速轉置模擬' -->

## 🧪 互動模擬器：稀疏矩陣快速轉置 (Fast Transpose)

<div class="sim-lab" id="ch02-ft-sim">
  <div class="sim-controls">
    <button class="sim-btn primary" id="ft-step-btn">▶ 下一步 (Step)</button>
    <button class="sim-btn" id="ft-auto-btn">⏯ 自動播放</button>
    <button class="sim-btn" id="ft-reset-btn">↺ 重設</button>
    <a class="sim-btn" href="../../LabDemo/u02_arrays/demo/index.html" target="_blank" style="margin-left:auto;text-decoration:none;">🔗 開啟完整 Lab 02</a>
  </div>
  <div class="two-columns" style="gap:12px;">
    <div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:8px;padding:10px;">
      <div style="font-weight:800;color:#312e81;margin-bottom:6px;font-size:17px;">📥 原三元組 `a[1..6]` (4×4)</div>
      <div id="ft-a-view" style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;font-family:monospace;font-size:15px;"></div>
    </div>
    <div style="background:#f0fdf4;border:1px solid #86efac;border-radius:8px;padding:10px;">
      <div style="font-weight:800;color:#14532d;margin-bottom:6px;font-size:17px;">📤 轉置三元組 `b[1..6]`</div>
      <div id="ft-b-view" style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;font-family:monospace;font-size:15px;"></div>
    </div>
  </div>
  <div id="ft-aux-view" style="display:flex;gap:14px;flex-wrap:wrap;font-family:monospace;font-size:16px;background:#eef2ff;padding:8px 12px;border-radius:8px;"></div>
  <div class="sim-status" id="ft-status">👉 點擊「▶ 下一步」依序觀看 Pass 1 統計 rowTerms、Pass 2 計算 startingPos，以及 Pass 3 直接寫入 b[]！</div>
</div>

<!--
此模擬器完整呈現 Fast Transpose 三個階段：先累計每一行的非零個數 rowTerms，接著以前綴和推算出 startingPos，最後逐筆讀取原矩陣三元組並依據 startingPos[col]++ 一步到位放入 b[]，幫助學生徹底消除對「為何不需排序就能排好序」的疑惑。
-->

---
<!-- header: '2.4 CCQ 3' -->

## 🙋 概念核對問答 (CCQ 3)

<div class="ccq-columns">
<div class="ccq-text ccq-box" data-answer="C" data-explain="Fast Transpose 依序執行 Pass 1（掃描 t 個非零項）、Pass 2（掃描 cols 行前綴和）、Pass 3（掃描 t 個非零項直接定位），總時間複雜度為 O(cols + t)。">

對一個 `rows × cols`、包含 `t` 個非零元素的稀疏矩陣執行 `fastTranspose`，其時間複雜度與額外輔助空間複雜度分別為何？

- A. 時間複雜度為 `O(cols × t)`，額外空間複雜度為 `O(1)`
- B. 時間複雜度為 `O(rows × cols)`，額外空間複雜度為 `O(t)`
- C. 時間複雜度為 `O(cols + t)`，額外空間複雜度為 `O(cols)`
- D. 時間複雜度為 `O(t log t)`，額外空間複雜度為 `O(rows + cols)`

</div>
</div>

<!--
這題精準檢核快速轉置的時間與空間權衡：以額外兩個長度為 cols 的陣列 O(cols) 換取時間複雜度由 O(cols·t) 降至線性 O(cols + t)。
-->

---
<!-- header: '2.5 KMP 字串配對' -->

## 2.5 字串模式配對：暴力法 `O(mn)` vs KMP `O(m + n)`

<div class="card-deck">
<div class="def-box">
<strong>字串模式配對（Pattern Matching）</strong>：給定長度為 <code>n</code> 的主字串 <code>string</code> 與長度為 <code>m</code> 的模式字串 <code>pat</code>，找出 <code>pat</code> 在 <code>string</code> 中首次出現的起始索引（找不到回傳 <code>-1</code>）。
</div>

<div class="two-columns">
<div class="card">

### 🐢 暴力法為何退化成 `O(m × n)`？

- 範例：`string = "aaaa...aaab"`、`pat = "aaab"`。
- 每次比到最後一字元失配時，主字串指標 `i` 都**大幅往回倒退**，重覆比對已經看過的字元！
- **核心發問（Knuth, Morris, Pratt）**：我們明明已經知道 `pat[0..j-1]` 都配對成功，失配時能否**絕不倒退 `i`**，直接把 `pat` 滑動到下一個可能對齊的位置？

</div>
<div class="card">

### ⚡ KMP 核心洞察：利用「自身重疊前綴」

- 若在 `pat[j]` 失配，檢查已配對區段 `pat[0..j-1]` 的**最長相等真前綴與真後綴（Longest Proper Prefix = Suffix）**。
- 直接將模式指標 `j` 跳轉至 `failure[j - 1] + 1`，**主字串指標 `i` 永遠只往前不倒退**！
- **總時間複雜度**：預處理 `O(m)` ＋ 配對 `O(n)` = **`O(m + n)`**！

</div>
</div>
</div>

<!--
KMP 演算法（1977）是演算法史上極具代表性的線性時間字串演算法。它的偉大之處在於「僅分析模式字串 pat 自身的重複結構（與主字串無關）」，預先建出大小為 m 的失敗函數陣列 failure[]，使主字串可以像串流資料（Stream）一樣從頭到尾單向掃描一次完成配對。
-->

---
<!-- header: '2.5 KMP 字串配對' -->

## KMP 失敗函數 (`failure[]`) 定義與計算表

<div class="card-deck">
<div class="def-box">
<strong>失敗函數（Failure Function，Horowitz & Sahni 0-indexed）</strong>：<br>
<code>failure(j) = 最大的 k（0 ≤ k &lt; j）使得 p<sub>0</sub>p<sub>1</sub>...p<sub>k</sub> = p<sub>j-k</sub>...p<sub>j</sub></code>；若不存在此 <code>k</code>，則 <code>failure(j) = -1</code>。
</div>

<div class="two-columns">
<div class="card">

### 💻 `fail()` 與 `pmatch()` 核心 C 實作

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
- **失配跳轉規則**：若 `string[i] != pat[j]`，當 `j == 0` 則 `i++`；否則 `j = failure[j - 1] + 1`（`i` 不動！）。

</div>
<div class="card">

### 📊 經典範例：`pat = "abcabcacab"`

| `j` | `0` | `1` | `2` | `3` | `4` | `5` | `6` | `7` | `8` | `9` |
| :--- | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| `pat[j]` | `a` | `b` | `c` | `a` | `b` | `c` | `a` | `c` | `a` | `b` |
| `failure[j]` | `-1` | `-1` | `-1` | `0` | `1` | `2` | `3` | `-1` | `0` | `1` |

- 驗證 `j = 6`（子串 `abcabca`）：最長相等真前後綴為 `abca`（結尾索引 `k = 3`），故 `failure[6] = 3`。
- 驗證 `j = 7`（子串 `abcabcac`）：退回 `i=3 ➔ i=0 ➔ i=-1` 皆不符 `c`，故 `failure[7] = -1`。

</div>
</div>
</div>

<!--
Horowitz & Sahni 採用的 failure[] 是 0-indexed 索引值（找不到回傳 -1），與某些競賽教材使用的 LPS（最長前綴長度，找不到為 0）恰好相差 1：LPS[j] = failure[j] + 1。雖然 while 迴圈看似雙層巢狀，但因為 i 每次在外層迴圈最多加 1，而內層 while 每次至少讓 i 減少 1 且不低於 -1，透過攤銷分析（Amortized Analysis）可知內層 while 總執行次數不超過 m 次，故 fail() 嚴格為 O(m)。
-->

---
<!-- _class: lab-slide -->
<!-- header: '🧪 KMP 模擬器' -->

## 🧪 互動模擬器：KMP 模式配對與失敗函數跳轉

<div class="sim-lab" id="ch02-kmp-sim">
  <div class="sim-controls">
    <button class="sim-btn primary" id="kmp-step-btn">▶ 下一步 (Step)</button>
    <button class="sim-btn" id="kmp-auto-btn">⏯ 自動播放</button>
    <button class="sim-btn" id="kmp-reset-btn">↺ 重設</button>
    <span style="font-size:16px;color:#334155;font-weight:700;">主字串：<code>ababcabcacbab</code> ｜ 模式：<code>abcac</code>（failure: <code>[-1,-1,-1,0,-1]</code>）</span>
    <a class="sim-btn" href="../../LabDemo/u02_arrays/demo/index.html" target="_blank" style="margin-left:auto;text-decoration:none;">🔗 自訂字串實驗</a>
  </div>
  <div id="kmp-board" style="background:#f8fafc;border:1px dashed #cbd5e1;border-radius:10px;padding:14px 18px;font-family:monospace;font-size:21px;line-height:1.8;"></div>
  <div class="sim-status" id="kmp-status">👉 點擊「▶ 下一步」觀察失配時 i 絕不回退、僅將 j 依 failure[j-1]+1 瞬間右滑！</div>
</div>

<!--
透過此互動步進模擬器，學生可以親眼見證 KMP 演算法在失配瞬間的滑動機制：主字串指標 i 只會停在原地或往右前進，永遠不會倒退。可進一步點開 Lab 02 完整網頁自行輸入任意主字串與模式字串進行測試。
-->

---
<!-- header: '2.5 CCQ 4' -->

## 🙋 概念核對問答 (CCQ 4)

<div class="ccq-columns">
<div class="ccq-text ccq-box" data-answer="A" data-explain="j=0:'a'(-1), j=1:'b'(-1), j=2:'a'(前綴'a'=後綴'a', k=0), j=3:'b'(前綴'ab'=後綴'ab', k=1), j=4:'a'(前綴'aba'=後綴'aba', k=2)，故為 [-1, -1, 0, 1, 2]。">

依據 Horowitz & Sahni 的 0-indexed 定義，模式字串 `pat = "ababa"` 的失敗函數陣列 `failure[0..4]` 為何？

- A. `[-1, -1, 0, 1, 2]`（真前後綴最長結尾索引依序遞增）
- B. `[-1, 0, 1, 2, 3]`（從索引 `1` 起每個位置皆與前一位相符）
- C. `[0, 0, 1, 2, 3]`（以 `-1` 作為未配對旗標並從 `0` 開始計數）
- D. `[-1, -1, 0, -1, 0]`（僅比對首字元 `a` 而忽略多字元重疊）

</div>
</div>

<!--
手算失敗函數是期中考必考題型。對 "ababa"：j=0 固定為 -1；j=1 ("ab") 無相等真前後綴為 -1；j=2 ("aba") 最長真前後綴 "a" 結尾於索引 0；j=3 ("abab") 最長真前後綴 "ab" 結尾於索引 1；j=4 ("ababa") 最長真前後綴 "aba" 結尾於索引 2。
-->

---
<!-- header: '觀念總整理' -->

## Ch02 觀念總整理與 Lab 02 簽退實習

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 📋 本章核心公式與複雜度總表

| 主題 | 核心公式 / 演算法 | 時間複雜度 |
| :--- | :--- | :---: |
| 2D Row-Major | `α + (i × cols + j) × s` | `O(1)` |
| 稀疏多項式相加 | 雙指標合併 `padd` | `O(m + n)` |
| 稀疏矩陣一般轉置 | 逐行掃描 `transpose` | `O(cols × t)` |
| 稀疏矩陣快速轉置 | `rowTerms` + `startingPos` | **`O(cols + t)`** |
| KMP 字串配對 | `fail()` + `pmatch()` | **`O(m + n)`** |

</div>
<div class="card">

### 💻 本週電腦教室簽退實習（Lab 02）

- **視覺化實驗室**：`LabDemo/u02_arrays/demo/index.html`（稀疏矩陣快速轉置 ＋ 自訂 KMP 配對器）
- **C 簽退實習（通過全部測資簽退）**：
  1. `poly_add(a, na, b, nb, out)`：稀疏多項式線性相加。
  2. `fast_transpose(a, b)`：三元組稀疏矩陣快速轉置。
  3. `kmp_failure(pat, fail)` & `kmp_match(str, pat)`：線性時間字串配對。
  - 驗收指令：`make -C LabDemo/u02_arrays test`

</div>
</div>
</div>

<!--
本章五個單元緊密圍繞「連續記憶體」與「空間換時間」兩大主軸。完成本章後，學生已具備實作多項式合併、快速轉置與 KMP 演算法的能力。下一頁為 10 題自動計分自我評量測驗，檢視對全章細節的掌握度。
-->

---
<!-- _class: quiz-slide -->
<!-- header: '📝 10 題測驗' -->

## 📝 Ch02 自我評量：10 題測驗（即時計分／可重新練習）

<div class="chapter-quiz" data-quiz-id="ds-ch02-tw">
<script type="application/json" class="cq-data">
[
  {"q":"1. 已知二維陣列 int A[5][6] 採 Row-Major 配置，起始位址為 2000，每個 int 佔 4 bytes，則 A[2][4] 的位址為何？","opts":["A. 位址為 2048（偏移 12 個元素）","B. 位址為 2064（偏移 16 個元素）","C. 位址為 2088（偏移 22 個元素）","D. 位址為 2096（偏移 24 個元素）"],"ans":1,"exp":"Row-Major 公式：2000 + (2 × 6 + 4) × 4 = 2000 + 16 × 4 = 2064。"},
  {"q":"2. 釋放由 make2dArray(rows, cols) 配置的動態二維陣列 int **x 時，正確的釋放順序為何？","opts":["A. 先執行 free(x)，再以迴圈逐一釋放各列 free(x[i])","B. 先以迴圈逐一釋放各列 free(x[i])，最後再執行 free(x)","C. 只需要執行一次 free(x)，系統會自動遞迴釋放所有子列","D. 只需釋放 x[0]，因為所有列在 Heap 中保證連續相鄰"],"ans":1,"exp":"必須由內而外先釋放每一列指標 x[i]，最後才釋放外層指標陣列 x，否則先 free(x) 會導致記憶體洩漏與懸空存取。"},
  {"q":"3. 關於 C 語言中 struct 與 union 記憶體配置的比較，下列敘述何者正確？","opts":["A. union 同時為所有成員分配獨立空間，大小等於各成員總和","B. struct 所有成員共用同一塊起始位址，同一時間僅一個有效","C. union 所有成員共用同一塊記憶體，大小取決於最大成員與對齊","D. struct 絕對不會產生任何補白位元組，大小必等於成員精確總和"],"ans":2,"exp":"union 共用記憶體且大小取決於最大成員；struct 則為各成員獨立配置並可能插入對齊 Padding。"},
  {"q":"4. 以稀疏非零項陣列表示兩個多項式（分別有 m 與 n 個非零項），執行雙指標相加演算法 padd 的時間複雜度為何？","opts":["A. O(1) 常數時間","B. O(m + n) 線性時間","C. O(m × n) 乘積時間","D. O(maxDegree) 取決於最高次方"],"ans":1,"exp":"兩多項式已依指數遞減排序，padd 每步至少前進一個指標，最多執行 m + n 步，故為 O(m + n)。"},
  {"q":"5. 執行稀疏多項式相加 padd 時，當 A 與 B 目前項的指數相同且兩係數相加剛好等於 0，應如何處理？","opts":["A. 仍將係數 0 與該指數寫入結果陣列以維持項目對齊","B. 不寫入結果陣列，直接將 startA 與 startB 同時往前推一格","C. 立即終止整個相加迴圈並回傳錯誤代碼","D. 僅推進 startA，保留 startB 供下一輪重複比對"],"ans":1,"exp":"稀疏表示法嚴格規定只儲存非零項，係數相消為 0 時不可 attach，並同步推進兩指標。"},
  {"q":"6. 在 Horowitz & Sahni 的稀疏矩陣三元組陣列 Term a[] 中，索引 a[0] 儲存的內容為何？","opts":["A. 矩陣中第一個非零元素的列、行與數值","B. 矩陣的總列數、總行數以及非零元素的總個數","C. 矩陣中數值最大的非零元素及其座標位置","D. 保留不用的空標頭，所有欄位固定填入 0"],"ans":1,"exp":"a[0].row 存總列數、a[0].col 存總行數、a[0].value 存非零項總數，真實非零資料從 a[1] 開始存放。"},
  {"q":"7. 稀疏矩陣快速轉置 fastTranspose 中，輔助陣列 startingPos[col] 的計算方式為何？","opts":["A. startingPos[0] = 0，且 startingPos[i] = startingPos[i-1] + 1","B. startingPos[0] = 1，且 startingPos[i] = startingPos[i-1] + rowTerms[i-1]","C. startingPos[0] = 1，且 startingPos[i] = startingPos[i-1] + rowTerms[i]","D. startingPos[i] 直接等於原矩陣第 i 列的第一個非零元素值"],"ans":1,"exp":"因資料從 b[1] 開始放，故 startingPos[0] = 1，且第 i 行的起始位置等於前一行起始位置加上前一行個數 rowTerms[i-1]。"},
  {"q":"8. 比較稀疏矩陣一般轉置與快速轉置的時間複雜度（cols 為行數、t 為非零項數），下列何者正確？","opts":["A. 一般轉置為 O(cols + t)，快速轉置為 O(cols × t)","B. 一般轉置為 O(cols × t)，快速轉置為 O(cols + t)","C. 兩者時間複雜度皆為 O(cols × t)，僅差在常數係數","D. 兩者時間複雜度皆為 O(t log t)，因為皆須重新排序"],"ans":1,"exp":"一般轉置對每一行都掃描 t 項需 O(cols·t)；快速轉置以 O(cols) 空間換取線性時間 O(cols + t)。"},
  {"q":"9. 在 KMP 演算法比對主字串 string[i] 與模式字串 pat[j] 發生失配（且 j > 0）時，指標 i 與 j 應如何更新？","opts":["A. i 退回起始位置下一格，j 歸零重頭比對","B. i 保持不動，j 更新為 failure[j - 1] + 1","C. i 往前進一格，j 更新為 failure[j] + 1","D. i 往回退一格，j 減一繼續比對前一個字元"],"ans":1,"exp":"KMP 的核心精髓是主字串指標 i 絕不回退；當 j > 0 失配時，i 不動且 j 跳轉至 failure[j - 1] + 1。"},
  {"q":"10. 計算模式字串 pat = \"aabaab\" 的 0-indexed 失敗函數 failure[0..5]，其結果為何？","opts":["A. [-1, 0, -1, 0, 1, 2]","B. [-1, -1, 0, 1, 2, 3]","C. [-1, 0, 0, 1, 2, 3]","D. [0, 1, 0, 1, 2, 3]"],"ans":0,"exp":"j=0('a'):-1；j=1('aa'):0；j=2('aab'):-1；j=3('aaba'):0；j=4('aabaa'):1；j=5('aabaab'):2，故為 [-1, 0, -1, 0, 1, 2]。"}
]
</script>
</div>

<!--
本頁提供 Ch02 完整 10 題自動計分測驗，涵蓋 Row-Major 位址計算、動態二維陣列釋放順序、struct/union 記憶體差異、稀疏多項式 padd、係數相消處理、稀疏矩陣 a[0] 規格、Fast Transpose startingPos 公式、時間複雜度對比、KMP 失配跳轉規則與 failure[] 手算。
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
          feedback.innerHTML = (ok ? '✅ 答對了！' : '❌ 再想想！正確答案為 ' + correctLetter + '。') + explainText;
        });
        buttons.push(btn); optList.appendChild(btn);
      });
      ul.replaceWith(optList); box.appendChild(feedback);
    });

    /* Fast Transpose Simulator */
    var ftSim = document.getElementById('ch02-ft-sim');
    if (ftSim && !ftSim.dataset.ready) {
      ftSim.dataset.ready = 'true';
      var src = [{r:0,c:0,v:15},{r:0,c:3,v:22},{r:1,c:1,v:11},{r:1,c:2,v:3},{r:2,c:3,v:-6},{r:3,c:0,v:91}];
      var fSteps = [], fIdx = 0, fTimer = null;
      function buildFT() {
        var rt = [0,0,0,0], sp = [1,0,0,0], b = [null,null,null,null,null,null], res = [];
        res.push({ rt: rt.slice(), sp: ['?','?','?','?'], b: b.slice(), ai: -1, bi: -1, msg: '初始狀態：6 個非零三元組（4×4 矩陣），準備執行 Pass 1 統計各行個數。' });
        for (var i = 0; i < src.length; i++) {
          rt[src[i].c]++;
          res.push({ rt: rt.slice(), sp: ['?','?','?','?'], b: b.slice(), ai: i, bi: -1, msg: 'Pass 1：讀取 a['+(i+1)+']=(r:'+src[i].r+', c:'+src[i].c+') ➔ rowTerms['+src[i].c+']++ 變為 ' + rt[src[i].c] });
        }
        for (var c = 1; c < 4; c++) sp[c] = sp[c-1] + rt[c-1];
        res.push({ rt: rt.slice(), sp: sp.slice(), b: b.slice(), ai: -1, bi: -1, msg: 'Pass 2：以前綴和算出各行起始位置 startingPos = [' + sp.join(', ') + ']！' });
        var curSp = sp.slice();
        for (var k = 0; k < src.length; k++) {
          var pos = curSp[src[k].c]++;
          b[pos - 1] = { r: src[k].c, c: src[k].r, v: src[k].v };
          res.push({ rt: rt.slice(), sp: curSp.slice(), b: b.slice(), ai: k, bi: pos - 1, msg: 'Pass 3：a['+(k+1)+'] col='+src[k].c+' ➔ 直接放入 b['+pos+']=('+src[k].c+','+src[k].r+','+src[k].v+')，startingPos['+src[k].c+']++！' });
        }
        res.push({ rt: rt.slice(), sp: curSp.slice(), b: b.slice(), ai: -1, bi: -1, msg: '🎉 快速轉置完成！全程僅單次掃描，總時間 O(cols + t)！' });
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
        document.getElementById('ft-status').textContent = '[步驟 ' + fIdx + '/' + (fSteps.length - 1) + '] ' + st.msg;
      }
      fSteps = buildFT(); renderFT();
      document.getElementById('ft-step-btn').addEventListener('click', function() { if (fIdx < fSteps.length - 1) { fIdx++; renderFT(); } });
      document.getElementById('ft-reset-btn').addEventListener('click', function() { if (fTimer) { clearInterval(fTimer); fTimer = null; } fIdx = 0; renderFT(); });
      document.getElementById('ft-auto-btn').addEventListener('click', function() {
        if (fTimer) { clearInterval(fTimer); fTimer = null; return; }
        fTimer = setInterval(function() { if (fIdx < fSteps.length - 1) { fIdx++; renderFT(); } else { clearInterval(fTimer); fTimer = null; } }, 850);
      });
    }

    /* KMP Simulator */
    var kmpSim = document.getElementById('ch02-kmp-sim');
    if (kmpSim && !kmpSim.dataset.ready) {
      kmpSim.dataset.ready = 'true';
      var text = 'ababcabcacbab', pat = 'abcac', fail = [-1,-1,-1,0,-1];
      var kSteps = [], kIdx = 0, kTimer = null;
      function buildKMP() {
        var i = 0, j = 0, res = [];
        res.push({ i: 0, j: 0, ok: null, msg: '初始對齊：i = 0, j = 0，開始逐字比對。' });
        while (i < text.length && j < pat.length) {
          if (text[i] === pat[j]) {
            res.push({ i: i, j: j, ok: true, msg: '✅ text['+i+']=\''+text[i]+'\' == pat['+j+']=\''+pat[j]+'\' ➔ 雙指標前進 i='+(i+1)+', j='+(j+1) });
            i++; j++;
          } else if (j === 0) {
            res.push({ i: i, j: j, ok: false, msg: '❌ 失配且 j=0 ➔ i 前進至 ' + (i+1) });
            i++;
          } else {
            var nj = fail[j - 1] + 1;
            res.push({ i: i, j: j, ok: false, msg: '⚡ 失配！i='+i+' 絕不回退，j 由 '+j+' 跳轉至 failure['+(j-1)+']+1 = ' + nj });
            j = nj;
          }
        }
        if (j === pat.length) res.push({ i: i - 1, j: j - 1, ok: 'done', start: i - pat.length, msg: '🎉 配對成功！模式 "abcac" 首次出現於索引 ' + (i - pat.length) + '！' });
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
        document.getElementById('kmp-status').textContent = '[步驟 ' + kIdx + '/' + (kSteps.length - 1) + '] ' + st.msg;
      }
      kSteps = buildKMP(); renderKMP();
      document.getElementById('kmp-step-btn').addEventListener('click', function() { if (kIdx < kSteps.length - 1) { kIdx++; renderKMP(); } });
      document.getElementById('kmp-reset-btn').addEventListener('click', function() { if (kTimer) { clearInterval(kTimer); kTimer = null; } kIdx = 0; renderKMP(); });
      document.getElementById('kmp-auto-btn').addEventListener('click', function() {
        if (kTimer) { clearInterval(kTimer); kTimer = null; return; }
        kTimer = setInterval(function() { if (kIdx < kSteps.length - 1) { kIdx++; renderKMP(); } else { clearInterval(kTimer); kTimer = null; } }, 850);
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
