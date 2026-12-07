---
marp: true
theme: web-theme
_class: lead
paginate: true
html: true
header: '網頁程式設計 (Web) | Ch03 CSS3'
footer: '[nlh·teach](https://nlhsueh.github.io/teach/) · [網頁程式設計 (Web)](../../index.html) <span class="footer-nav-group"><a class="footer-ch-nav" href="slide02t_html.html" title="上一章：Ch02 HTML5" aria-label="上一章：Ch02 HTML5">‹</a><a class="footer-ch-nav" href="slide04t_js.html" title="下一章：Ch04 JavaScript" aria-label="下一章：Ch04 JavaScript">›</a></span>'
---

# Chapter 03: 現代 CSS3 樣式、版面配置與響應式設計

### Modern CSS3 Styling, Layout & Responsive Design

薛念林 教授 (Prof. Nien-Lin Hsueh)
逢甲大學資訊工程學系 (IECS, Feng Chia University)

> 「現代 CSS 不再只是替網頁上色的裝飾語法，而是結合層疊架構、二維數學網格與元件級響應式能力的宣告式介面工程語言。」

<!--
本章承接 Ch02 語意化 HTML5 文件結構，系統化建立現代 CSS3 樣式工程核心能力。課程涵蓋 W3C CSS Cascading and Inheritance Level 5 規格中之層疊演算法與 Cascade Layers 機制、盒模型與國際化邏輯屬性、設計代幣化管理、一維 Flexbox 與二維 CSS Grid 排版模型，以及行動優先響應式設計、元件級 Container Queries 與無障礙動態合成效能。所有技術皆以現代瀏覽器 Baseline Widely Available 規格為基準，培養脫離過時 float 排版與 !important 暴力覆寫之工程實作素養。
-->

---
<!-- _class: outline-slide -->
<!-- header: '本章重點導讀' -->

## 本章重點導讀 (Chapter Outline)

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 樣式引擎、盒模型與一維排版

- [**3.1 層疊機制、特異度與現代選擇器**](#3)
  - 衝突裁決管線、<code>@layer</code>、<code>:is()</code> / <code>:where()</code> / <code>:has()</code>
- [**3.2 盒模型、邏輯屬性與設計代幣**](#6)
  - <code>border-box</code>、外距折疊、<code>inline/block</code>、CSS Custom Properties
- [**3.3 一維彈性版面：Flexbox**](#9)
  - 主軸與交叉軸、<code>flex</code> 伸縮模型與三大實戰版型

</div>
<div class="card">

### 二維網格、響應式與課堂實作

- [**3.4 二維網格版面：CSS Grid**](#12)
  - <code>fr</code> 軌道、<code>auto-fit</code>/<code>minmax()</code>、區域命名與選型指南
- [**3.5 響應式設計、容器查詢與手機介面適配**](#15)
  - Mobile-First、<code>clamp()</code>、<code>@container</code>、<code>100dvh</code> 與元件適配
- [**3.6 CSS 框架光譜與工程選型**](#19)
  - 原生 CSS、Bootstrap、Tailwind CSS 與 Headless UI 權衡
- [**課堂測驗、重構挑戰與 Lab 03 實習**](#21)
  - CCQ 概念核對、舊版 CSS 重構與零 JS 現代展示平台實作

</div>
</div>

<div class="callout">
<strong>學習目標：</strong>完成本章後，你能運用 <code>@layer</code> 與設計代幣設計零衝突樣式架構，精準選用 Flexbox 與 CSS Grid 建構複雜版面，並以 <code>@container</code> 與 <code>prefers-reduced-motion</code> 實作現代響應式無障礙介面。
</div>
</div>

<!--
本章規劃五大核心主題與實作驗證環節。前半部聚焦於瀏覽器渲染引擎解析樣式規則之底層邏輯，包含層疊順序、特異度計算與盒模型幾何配置；後半部進入現代排版系統，先建立一維 Flexbox 與二維 CSS Grid 之互補心智模型，再推進至行動優先 RWD、流體字級函式、元件級容器查詢以及瀏覽器合成層動態最佳化。最後透過兩題隨堂概念核對問答、課堂重構討論與純 CSS 實習專題驗證學習成效。
-->

---
<!-- header: '3.1 層疊機制、特異度與現代選擇器' -->

## 3.1 CSS 層疊演算法：衝突樣式如何分出勝負？

<div class="card-deck">
<div class="flow-strip">
  <div class="flow-node"><strong>1. 來源與重要性</strong>Origin &amp; <code>!important</code></div>
  <div class="flow-arrow">➔</div>
  <div class="flow-node"><strong>2. 層疊層級</strong><code>@layer</code> 宣告順序</div>
  <div class="flow-arrow">➔</div>
  <div class="flow-node"><strong>3. 特異度權重</strong>Specificity (A, B, C)</div>
  <div class="flow-arrow">➔</div>
  <div class="flow-node"><strong>4. 原始碼順序</strong>後宣告者勝出</div>
</div>

<div class="two-columns">
<div class="card">

### 樣式來源 (Origin) 優先順序

- **由低至高**：瀏覽器預設 (User-Agent) ➔ 使用者樣式 (User) ➔ 開發者樣式 (Author)
- **反轉規則**：加上 <code>!important</code> 會反轉來源順序，應保留給極端無障礙覆寫
- **工程原則**：嚴禁以 <code>!important</code> 修補架構混亂，否則引發無止盡的權重升級戰

</div>
<div class="card">

### 繼承 (Inheritance) 與關鍵字重置

- **自動繼承**：文字屬性如 <code>color</code>、<code>font-family</code>、<code>line-height</code>
- **不繼承**：盒模型屬性如 <code>margin</code>、<code>padding</code>、<code>border</code>、<code>background</code>
- **控制關鍵字**：<code>inherit</code> (強制繼承)、<code>initial</code> (規格初始值)、<code>revert</code> (退回上一層來源)

</div>
</div>
</div>

<!--
W3C CSS Cascading and Inheritance 規範定義瀏覽器在多個宣告同時作用於同一元素與同一屬性時的決定性裁決流程。第一階段比對樣式來源與重要性，一般規則中開發者樣式勝過使用者與瀏覽器預設樣式，但重要規則順序恰好相反，以確保使用者之輔助無障礙樣式不被網站覆蓋。第二階段依 Cascade Layers 排序裁決，第三階段才比較選擇器特異度，最後若仍平手則以原始碼出現較晚者勝出。未直接宣告之屬性則依是否屬可繼承屬性決定由父節點繼承或取規格初始值。
-->

---

## 特異度 (Specificity) 計算模型與層疊層級 (<code>@layer</code>)

<div class="card-deck">
<div class="two-columns-64">
<div class="card">

### 特異度三元組 `(ID, Class/Attr/Pseudo, Element)`

| 選擇器範例 | 權重 `(A,B,C)` | 說明 |
| :--- | :---: | :--- |
| `style="..."` 行內樣式 | 最高 (覆蓋選擇器) | 破壞維護性，僅供動態計算 |
| `#header .nav` | `(1, 1, 0)` | ID 權重極高，極難後續覆寫 |
| `.btn:hover[disabled]` | `(0, 3, 0)` | 類別、偽類與屬性皆計入 B |
| `ul > li::before` | `(0, 0, 2)` | 元素與偽元素計入 C；組合子為 0 |
| `*` 或 `:where(.card a)` | `(0, 0, 0)` | 零權重，最利於安全預設樣式 |

</div>
<div class="card">

### 現代架構：<code>@layer</code> 消除權重戰

```css
/* 越晚宣告的 layer 優先權越高 */
@layer reset, tokens, base,
       layout, components;

@layer reset {
  #hero h1 { margin: 0; } /* (1,0,1) */
}
@layer components {
  h1 { margin-block: 1rem; } /* 勝出! */
}
```

- **核心法則**：<code>@layer</code> 優先於特異度
- **未分層樣式**：永遠高於已分層樣式，便於整合第三方外掛 CSS

</div>
</div>

<div class="callout callout-warn">
<strong>防呆守則：</strong>避免用 <code>#id</code> 撰寫樣式與過深巢狀選擇器（如 <code>.sidebar ul li a span</code>），改用扁平類別搭配 <code>@layer</code> 控制覆寫層級，且不要使用全域 <code>* { margin: 0; padding: 0; }</code> 破壞表單原生間距。
</div>
</div>

<!--
特異度並非十進位加總，而是採字典序比較之三元組 (A, B, C)，因此無論累積多少個類別選擇器皆無法超越單一 ID 選擇器。過去大型專案常因引入第三方 UI 函式庫或外掛樣式而陷入特異度軍備競賽。CSS Cascade Layers 提供架構層級之解法：先於樣式表頂端宣告固定層級順序，後宣告層級之規則即使特異度僅為元素層級，仍無條件勝過前一層級之高特異度規則；而未歸入任何層級之開發者規則則位於所有具名層級之上，但需注意加註 !important 時層級順序亦會反轉。
-->

---

## 現代功能型選擇器：<code>:is()</code>、<code>:where()</code>、<code>:not()</code> 與 <code>:has()</code>

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 四大現代偽類選擇器比較

| 選擇器 | 功能用途 | 特異度計算規則 |
| :--- | :--- | :--- |
| `:is(A, B)` | 精簡群組選擇器、容錯解析 | 取參數清單中**最高**特異度 |
| `:where(A, B)` | 零權重群組選擇器 (Reset 利器) | 永遠為 **`(0, 0, 0)`** |
| `:not(A, B)` | 排除符合清單之元素 | 取參數清單中最高特異度 |
| `:has(rel)` | **父層／前驅關係選擇器** | 取參數清單中最高特異度 |

- `:is()` 與 `:where()` 具備**寬容選擇器清單 (Forgiving List)** 特性，單一無效語法不會讓整條規則失效

</div>
<div class="card">

### 零 JS 互動核心：<code>:has()</code> 狀態驅動

```css
/* 1. 卡片內含勾選框時切換樣式 */
.card:has(input:checked) {
  border-color: var(--color-accent);
}

/* 2. 純 CSS 單選鈕分類篩選 */
.app:has(#cat-css:checked)
  .item:not([data-cat="css"]) {
  display: none;
}
```

- <strong>效能建議：</strong>將 <code>:has()</code> 錨定於最小範圍容器（如 <code>.card</code> 或 <code>.app</code>），避免過度掛載於 <code>body</code> 觸發大範圍重算

</div>
</div>
</div>

<!--
Selectors Level 4 引入之功能型偽類徹底革新 CSS 樣式表達力。傳統逗號分隔選擇器只要其中一項不被瀏覽器支援便會導致整條規則被捨棄，而 :is() 與 :where() 採用寬容解析機制，僅忽略無法識別之項目。兩者最大差異在於特異度：:where() 強制將內部所有選擇器權重歸零，極適合撰寫基礎重置規則或元件庫預設樣式。:has() 則首度實現由子孫或後續兄弟節點狀態反向選取父容器的能力，結合表單偽類如 :checked、:invalid 與 :focus，即可在無須 JavaScript 切換輔助類別下完成篩選、表單驗證標示與局部主題切換。
-->

---
<!-- header: '3.2 盒模型、邏輯屬性與設計代幣' -->

## 3.2 CSS 盒模型與 <code>box-sizing</code> 計算基準

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 視覺化盒模型四層結構

<div class="box-model-demo">
  Margin（外距：透明緩衝區，不計入背景）
  <div class="box-model-border">
    Border（邊框：實體線條厚度）
    <div class="box-model-padding">
      Padding（內距：撐開內容，套用背景色）
      <div class="box-model-content">
        Content（內容區：文字與媒體本體）
      </div>
    </div>
  </div>
</div>

</div>
<div class="card">

### <code>content-box</code> vs. <code>border-box</code>

- **預設 <code>content-box</code>**：<code>width</code> 僅含 Content；加上 <code>padding</code> 與 <code>border</code> 後實際總寬暴增，易導致破版溢出
- **工程標準 <code>border-box</code>**：<code>width</code> 包含 Content + Padding + Border，欄位寬度完全可預期

```css
@layer reset {
  *, *::before, *::after {
    box-sizing: border-box;
  }
}
```

- **外距折疊 (Margin Collapse)**：垂直相鄰區塊之上下 <code>margin</code> 會取較大值合併；在 Flex 與 Grid 容器內**不會**發生折疊

</div>
</div>
</div>

<!--
瀏覽器排版引擎將每個 DOM 視覺元素建模為矩形盒子，由內而外依序為 Content、Padding、Border 與 Margin 四層。W3C 早期規範預設 box-sizing 為 content-box，使得設定 width: 100% 並附加 padding 時元素實際寬度超過父容器造成橫向捲軸。現代工程慣例一律於 reset 層將所有元素及其偽元素設為 border-box，讓宣告尺寸直接對應視覺外框寬高。此外需理解一般區塊流 (Block Formatting Context) 中相鄰垂直外距會產生 Margin Collapse 合併現象，而在 Flex、Grid 容器或獨立 BFC 中此行為會自動停用，改以 gap 控制間距更為清晰。
-->

---

## 邏輯屬性 (Logical Properties)：國際化與直排相容排版

<div class="card-deck">
<div class="two-columns-64">
<div class="card">

### 實體方向 vs. 邏輯軸向對照表

| 傳統實體屬性 (Physical) | 現代邏輯屬性 (Logical) | 軸向語意 |
| :--- | :--- | :--- |
| `width` / `height` | `inline-size` / `block-size` | 行內軸 / 區塊軸尺寸 |
| `margin-left` & `right` | `margin-inline` | 行內雙側外距 |
| `padding-top` & `bottom` | `padding-block` | 區塊上下內距 |
| `border-left` | `border-inline-start` | 閱讀起始側邊框 |
| `top: 0; left: 1rem;` | `inset-block-start: 0; inset-inline-start: 1rem;` | 定位起始偏移 |

</div>
<div class="card">

### 為什麼工程團隊全面轉向邏輯屬性？

- **書寫方向解耦**：自動適應由左至右 (LTR)、阿拉伯文由右至左 (RTL) 與繁中直排 (<code>vertical-rl</code>)
- **語意更簡潔**：<code>margin-inline: auto</code> 一行即完成水平置中，不必覆寫上下 <code>margin</code>
- **減少重複宣告**：<code>padding-inline: 1rem</code> 取代分開撰寫 <code>padding-left</code> 與 <code>padding-right</code>

</div>
</div>

<div class="callout">
<strong>記憶訣竅：</strong>在預設橫排中文／英文介面中，<strong>Inline 軸</strong>對應文字流動方向（左右水平），<strong>Block 軸</strong>對應段落堆疊方向（上下垂直）。
</div>
</div>

<!--
CSS Logical Properties and Values 規範將傳統綁定螢幕物理方位的 top、right、bottom、left 抽象化為相對於文字書寫模式 (writing-mode) 與閱讀方向 (direction) 的兩個正交軸：Inline 軸沿文字行進方向延伸，Block 軸沿區塊堆疊方向延伸。使用 border-inline-start 取代 border-left 時，若頁面切換為阿拉伯文 RTL 模式，強調色條會自動鏡像移至右側；若切換為中文直排排版，padding-block 亦自動對應正確的段落間距，無需額外維護多套語系樣式表。同時如 margin-inline: auto 可精準控制單軸而不意外歸零垂直外距。
-->

---

## 設計代幣 (Design Tokens) 與 CSS 自訂屬性

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 語意化 Design Tokens 定義

```css
@layer tokens {
  :root {
    --color-bg: #f4f7f8;
    --color-surface: #ffffff;
    --color-text: #0f172a;
    --color-accent: #0d9488;
    --space-md: 1.25rem;
    --radius-md: 0.875rem;
  }
}
.card {
  background: var(--color-surface, #fff);
  padding: var(--space-md);
  border: 1px solid currentColor;
}
```

</div>
<div class="card">

### 原生變數 vs. 預處理器變數

- **執行期動態性**：CSS 自訂屬性存在於 DOM 中，可隨 <code>@media</code>、<code>@container</code> 與 <code>:has()</code> 即時重算；Sass <code>$var</code> 編譯後即寫死
- **繼承與作用域**：於 <code>:root</code> 定義全域代幣，於特定元件內局部覆寫即可換色
- **安全預設值**：<code>var(--token, fallback)</code> 防止未定義變數導致屬性失效
- **<code>currentColor</code>**：自動同步當前元素文字色至邊框或 SVG <code>fill</code> / <code>stroke</code>

</div>
</div>
</div>

<!--
CSS Custom Properties (慣稱 CSS 變數) 是建置設計系統與語意化 Design Tokens 的核心基礎。不同於 Sass 或 Less 預處理器僅於建置階段進行靜態字串替換，原生自訂屬性完整參與瀏覽器層疊與繼承機制，允許透過媒體查詢、容器查詢、:has() 狀態選擇器或少許腳本於執行期即時切換全站色彩與間距密度。命名設計應採語意層級 (如 surface、accent、muted) 而非具象色名 (如 light-teal)，如此在切換深色模式或高對比無障礙主題時僅需重寫 token 映射值，所有元件無須更動任何樣式宣告。
-->

---
<!-- header: '3.3 一維彈性版面：Flexbox' -->

## 3.3 Flexbox 核心模型：主軸與交叉軸

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Flex 容器 (Container) 關鍵屬性

- **啟用彈性容器**：<code>display: flex</code>（或行內 <code>inline-flex</code>）
- **決定主軸方向**：<code>flex-direction: row | column</code>
- **允許自動換行**：<code>flex-wrap: nowrap | wrap</code>
- **主軸對齊 (Main Axis)**：<code>justify-content</code>（<code>flex-start</code>、<code>center</code>、<code>space-between</code>）
- **交叉軸對齊 (Cross Axis)**：<code>align-items</code>（<code>stretch</code>、<code>center</code>、<code>baseline</code>）
- **項目間距**：<code>gap: row-gap col-gap</code>（取代負外距 hack）

</div>
<div class="card">

### 主軸與交叉軸視覺對照

<div class="callout" style="margin-bottom: 10px;">
<strong><code>flex-direction: row</code>（預設水平橫排）</strong><br>
主軸 ➔ 左右水平（<code>justify-content</code> 控制）<br>
交叉軸 ➔ 上下垂直（<code>align-items</code> 控制）
</div>

<div class="callout callout-warn">
<strong><code>flex-direction: column</code>（垂直直排）</strong><br>
主軸 ➔ 上下垂直（<code>justify-content</code> 控制）<br>
交叉軸 ➔ 左右水平（<code>align-items</code> 控制）
</div>

- <strong>核心心法：</strong><code>justify-*</code> 永遠對齊主軸，<code>align-*</code> 永遠對齊交叉軸；切換 <code>flex-direction</code> 時兩軸跟著旋轉 90°

</div>
</div>
</div>

<!--
Flexible Box Layout (Flexbox) 是專為一維軸線（單列或單欄）空間分配與項目對齊設計的排版模組。宣告 display: flex 後，直接子元素即成為 Flex Items 並沿著 Main Axis 排列。初學者最常見的誤區是將 justify-content 記憶為水平對齊、align-items 記憶為垂直對齊；正確的規範定義為 justify 屬性群永遠作用於主軸，align 屬性群永遠作用於與主軸正交之交叉軸。因此當 flex-direction 切換為 column 時，justify-content 轉為控制垂直分配，align-items 則控制水平對齊。現代瀏覽器亦全面支援於 Flexbox 使用 gap 屬性，徹底免除首尾元素多餘外距修補問題。
-->

---

## Flex 項目彈性伸縮：<code>flex</code> 縮寫與防溢出守則

<div class="card-deck">
<div class="card">

### <code>flex: &lt;flex-grow&gt; &lt;flex-shrink&gt; &lt;flex-basis&gt;</code> 實戰對照

| 常用寫法 | 等價展開值 | 空間分配行為與適用情境 |
| :--- | :--- | :--- |
| `flex: 1` | `1 1 0%` | 忽略內容初始寬度，依比例**均分剩餘空間**（等寬導覽項目） |
| `flex: auto` | `1 1 auto` | 先尊重各自內容寬度，再依比例伸展或壓縮（彈性工具列按鈕） |
| `flex: none` | `0 0 auto` | 嚴格保持原始尺寸，**絕不伸展也不壓縮**（圖示、頭像、徽章） |
| `flex: 1 1 280px` | `1 1 280px` | 理想基準寬 `280px`，寬螢幕伸展填滿，窄螢幕搭配 `wrap` 自動換行 |

</div>

<div class="callout callout-warn">
<strong>除錯必知 <code>min-inline-size: 0</code>（<code>min-width: 0</code>）：</strong>Flex 項目的預設最小尺寸為 <code>auto</code>（由最長單字或 <code>&lt;pre&gt;</code> 寬度撐開）。若欄位內含長網址或程式碼塊導致撐破容器，請於該 Flex 項目加上 <code>min-inline-size: 0</code> 解除下限鎖定！
</div>
</div>

<!--
Flexbox 的空間分配演算法先依 flex-basis 決定各項目在主軸上的基準尺寸，再計算容器剩餘或不足之自由空間：若有剩餘空間則依各項目之 flex-grow 權重按比例分配；若空間不足則依 flex-shrink 乘以基準尺寸進行收縮。工程實務上強烈建議優先使用 flex 簡寫屬性而非單獨宣告三個子屬性，因為簡寫會自動將省略值設為智慧預設值（如 flex: 1 自動將 flex-basis 設為 0% 以達真正等寬）。另須留意 Flex 項目的 min-width 初始值為 auto，內部長字串或程式碼區塊常會阻止項目正常縮小，加上 min-width: 0 或邏輯屬性 min-inline-size: 0 是解決 Flexbox 溢出的關鍵技巧。
-->

---

## 實戰必備 Flexbox 經典版型三模式

<div class="card-deck">
<div class="three-columns">
<div class="card">

### 1. 黏性導覽列 (Sticky Navbar)

```css
.site-header {
  position: sticky;
  inset-block-start: 0;
}
.header-inner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1rem;
}
.nav {
  margin-inline-start: auto;
}
```

利用 <code>auto</code> 外距把右側選單自然推向行尾。

</div>
<div class="card">

### 2. 完美置中與媒體物件

```css
.hero-badge {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 0.75rem;
}
.media-icon {
  flex: none;
}
.media-body {
  flex: 1;
  min-inline-size: 0;
}
```

圖示鎖定不變形，文字區自動吃滿剩餘空間。

</div>
<div class="card">

### 3. 等高卡片置底頁尾

```css
.card {
  display: flex;
  flex-direction: column;
  block-size: 100%;
}
.card-footer {
  margin-block-start: auto;
  padding-block-start: 0.75rem;
}
```

無論內文長短，每張卡片的操作按鈕與頁尾一律精準對齊底部。

</div>
</div>
</div>

<!--
上述三種 Flexbox 版型模式涵蓋現代 Web 介面中超過八成的一維元件需求。第一模式結合 position: sticky 與 margin-inline-start: auto，在無需多餘包覆 div 的情況下，將品牌標誌固定於起始端並將導覽與工具列推至末端。第二模式為經典 Media Object，透過 flex: none 保護固定尺寸之頭像或圖示，避免在狹窄視窗中被擠壓變形。第三模式利用垂直軸 Flex 容器配合 margin-block-start: auto，將彈性剩餘高度全部吸收於卡片頁尾之前，確保並排卡片即使摘要字數不同，底部按鈕列仍保持完美水平齊線。
-->

---
<!-- header: '3.4 二維網格版面：CSS Grid' -->

## 3.4 CSS Grid 二維版面與 <code>fr</code> 彈性軌道

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Grid 核心術語與 <code>fr</code> 單位

- **網格線 (Grid Line)**：劃分欄與列的編號基準線（從 `1` 起算，`-1` 代表終點線）
- **網格軌道 (Grid Track)**：相鄰兩條線之間的單一欄 (Column) 或列 (Row)
- **彈性分數單位 <code>fr</code>**：依比例瓜分扣掉固定寬度與 <code>gap</code> 後的**剩餘可用空間**
- **防撐破公式**：使用 <code>minmax(0, 1fr)</code> 可防止超長內容撐寬該欄

</div>
<div class="card">

### 零 Media Query 響應式卡片網格

```css
.project-grid {
  display: grid;
  grid-template-columns: repeat(
    auto-fit,
    minmax(min(270px, 100%), 1fr)
  );
  gap: 1.25rem;
}
```

- <strong>自動欄數計算：</strong>視窗變寬自動排成 3～4 欄，手機端自動收斂為單欄
- <strong><code>min(270px, 100%)</code>：</strong>在極窄螢幕（如 250px）也不會產生橫向溢出

</div>
</div>
</div>

<!--
CSS Grid Layout 是原生的二維版面配置系統，能同時精準控管水平欄與垂直列之軌道尺寸與對齊。分數單位 fr (fractional unit) 代表網格容器中剩餘自由空間的一等份，與百分比單位不同，fr 會先扣除 gap 間距與固定像素軌道後再進行分配，因此絕不會因加上 gap 而造成總寬超過 100%。搭配 repeat(auto-fit, minmax(min(270px, 100%), 1fr)) 的內在響應式公式，瀏覽器能依據容器實際寬度自動填入最多不小於 270px 的欄位並平均伸展填滿整列，無須撰寫任何 @media 斷點即可完成流暢的多欄自適應卡片牆。
-->

---

## 語意化區域配置：<code>grid-template-areas</code> 與 <code>subgrid</code>

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 視覺化命名頁面骨架

```css
.dashboard {
  display: grid;
  grid-template-columns: 16rem minmax(0, 1fr);
  grid-template-areas:
    "header  header"
    "sidebar main"
    "footer  footer";
  gap: 1rem;
}
.site-header  { grid-area: header; }
.site-sidebar { grid-area: sidebar; }
.site-main    { grid-area: main; }
```

</div>
<div class="card">

### 進階網格機制重點

- **<code>auto-fit</code> vs. <code>auto-fill</code>**：項目數量不足一整列時，<code>auto-fit</code> 會收合空軌道讓現有卡片拉寬填滿；<code>auto-fill</code> 則保留空白軌道寬度
- **顯式 vs. 隱式軌道**：超出定義列數之新項目由 <code>grid-auto-rows</code> 控制列高
- **<code>subgrid</code> 對齊神器**：子卡片宣告 <code>grid-template-rows: subgrid</code> 可直接共享父網格列線，讓相鄰卡片的標題、圖片、摘要與按鈕跨卡片完美橫向對齊

</div>
</div>
</div>

<!--
grid-template-areas 允許開發者以直覺的二維字串矩陣描述頁面整體骨架，每個同名區域必須構成單一矩形區塊，且在響應式斷點下僅需重寫該字串矩陣即可快速重排區塊順序（如將側邊欄移至主內容下方），大幅提升版面配置之可讀性與維護性。另一方面，CSS Grid Level 2 引入之 subgrid 解決了長期以來巢狀卡片無法跨元件對齊的難題：當卡片跨佔父層數個列軌道並設定 grid-template-rows: subgrid 時，即使各卡片標題行數不一，所有同行卡片的內文起始線與頁尾位置皆由父網格統一對齊。
-->

---

## 工程選型指南：Flexbox vs. CSS Grid 決策矩陣

<div class="card-deck">
<div class="card">

| 評估構面 | Flexbox (一維彈性盒) | CSS Grid (二維網格) |
| :--- | :--- | :--- |
| **排版維度** | **1D**：一次專注控制單一列或單一欄 | **2D**：同時精準控制水平欄與垂直列 |
| **設計思維** | **內容優先 (Content-First)**：依項目內容自然伸縮 | **版面優先 (Layout-First)**：先畫好軌道再放入項目 |
| **換行對齊** | 換行後每列獨立計算，欄位邊界不強制對齊 | 所有列共享同一組欄線，嚴格對齊矩陣 |
| **重疊能力** | 需靠負外距或絕對定位 | 原生支援多元素指定至同一 <code>grid-area</code> 疊合 |
| **典型應用** | 導覽列、標籤群組、按鈕工具列、卡片內部堆疊 | 整頁骨架、儀表板、作品展示牆、多欄表單 |

</div>

<div class="callout">
<strong>現代前端黃金法則（互補而非互斥）：</strong>以 <strong>CSS Grid</strong> 建構巨觀頁面骨架與卡片矩陣，再於每張卡片、導覽列與工具列內部使用 <strong>Flexbox</strong> 處理微觀一維對齊！
</div>
</div>

<!--
Flexbox 與 CSS Grid 在 CSS 排版體系中屬於互補關係而非取代關係。兩者的核心差異在於空間計算方向：Flexbox 屬於內容驅動 (Intrinsic / Content-Out)，適合元素數量不固定、寬度依文字長短自然呈現之工具列、標籤膠囊或麵包屑導覽；當其啟用 flex-wrap 換行時，各列之間的項目寬度各自獨立。反之 CSS Grid 屬於版面驅動 (Layout-In)，先建立嚴謹的二維軌道系統再將元件置入，適合需要嚴格欄列對齊之頁面架構與作品集網格。最佳實務是在外層以 Grid 規劃大局，內層以 Flexbox 微調元件。
-->

---
<!-- header: '3.5 響應式設計、容器查詢與無障礙動態' -->

## 3.5 行動優先 RWD 與 <code>clamp()</code> 流體排版

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Mobile-First <code>@media</code> 設計原則

```html
<meta name="viewport"
  content="width=device-width, initial-scale=1.0">
```
```css
/* 基礎：手機單欄 */
.page-layout { display: grid; gap: 1.5rem; }

/* 漸進增強：桌面雙欄（支援新範圍語法） */
@media (min-width: 60rem) {
  .page-layout {
    grid-template-columns: minmax(0, 1fr) 20rem;
  }
}
```

- 優先撰寫精簡手機版面，再以 <code>min-width</code> 逐步擴充寬螢幕排版，避免不必要的覆寫與資源浪費

</div>
<div class="card">

### <code>clamp()</code> 流體字級與 <code>aspect-ratio</code>

```css
:root {
  /* clamp(最小值, 動態首選值, 最大值) */
  --text-hero: clamp(1.75rem, 1.15rem + 2.4vw, 2.85rem);
}
.card-thumb {
  aspect-ratio: 16 / 9;
  object-fit: cover;
}
```

- **消除字級斷層**：平滑縮放字體與間距，同時保留 <code>rem</code> 確保縮放無障礙（不鎖死純 <code>vw</code>）
- **防止 CLS 版面跳動**：<code>aspect-ratio</code> 在圖片載入前預留精準空間

</div>
</div>
</div>

<!--
響應式網頁設計 (Responsive Web Design) 以行動優先 (Mobile-First) 策略為現代業界標準：先針對窄螢幕建立清晰單欄閱讀動線，再透過 min-width（或 Media Queries Level 4 之 width >= 60rem 範圍語法）依內容自然斷裂點 (Content-driven breakpoints) 向上擴展，而非盲目針對特定手機型號設定斷點。流體排版函式 clamp(min, preferred, max) 則能大幅減少繁瑣的字級斷點；其中動態中間值應混用 rem 與 vw（例如 1.15rem + 2.4vw），以確保視障使用者將瀏覽器放大至 200% 時字體仍能依 WCAG 1.4.4 規範正常放大。
-->

---

## 元件級響應式革命：Container Queries (<code>@container</code>)

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 為什麼 <code>@media</code> 不夠用？

- **痛點**：<code>@media</code> 只看整個瀏覽器視窗寬度，不知道元件被放在**寬主欄**還是**窄側邊欄**
- **舊做法缺陷**：被迫撰寫 <code>.card--compact</code>、<code>.card--wide</code> 等大量修飾類別，元件難以跨頁複用
- **新典範**：元件依據**自身父容器寬度**自主變形，達成真正模組化設計

</div>
<div class="card">

### <code>@container</code> 兩步驟實作

```css
/* 1. 宣告受測容器（寬度查詢用 inline-size） */
.card-container {
  container-type: inline-size;
  container-name: project-card;
}

/* 2. 容器夠寬時自動切換橫排並展開細節 */
@container project-card (min-width: 30rem) {
  .project-card { flex-direction: row; }
  .card-extra   { display: block; }
}
```

- <strong>核心限制：</strong>容器本身不可查詢自己，查詢規則須套用於容器的<strong>子孫元素</strong>

</div>
</div>
</div>

<!--
Container Queries 是近年 CSS 響應式架構最具突破性的規格（自 2023 年起為 Baseline Widely Available）。傳統 @media 查詢僅能偵測全域視窗 (Viewport) 尺寸，當同一張卡片元件同時出現在寬版焦點區、三欄作品網格與狹窄側邊欄時，視窗寬度相同但可用空間迥異，導致元件高度耦合於頁面位置。透過在包裝外層宣告 container-type: inline-size 建立行內尺寸包含上下文 (Size Containment)，內部卡片即可利用 @container 與容器相對單位 (cqi, cqw) 獨立決定呈現直排或橫排，讓設計系統元件具備高度可移植性。
-->

---

## 高效能動態、深色模式與無障礙設計規範

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 瀏覽器渲染管線與 GPU 合成

<div class="flow-strip" style="margin: 4px 0 10px 0;">
  <div class="flow-node" style="padding: 8px;"><strong>Layout</strong>重算幾何</div>
  <div class="flow-arrow">➔</div>
  <div class="flow-node" style="padding: 8px;"><strong>Paint</strong>重繪像素</div>
  <div class="flow-arrow">➔</div>
  <div class="flow-node" style="padding: 8px;"><strong>Composite</strong>GPU 合成</div>
</div>

- **效能原則**：轉場與動畫優先操作 <code>transform</code> 與 <code>opacity</code>，跳過 Layout 與 Paint 維持 60fps
- **尊重前庭無障礙**：以 <code>@media (prefers-reduced-motion: no-preference)</code> 選擇性啟用位移動畫，保留色彩回饋且**勿用** <code>0.01ms</code> 暴力歸零

</div>
<div class="card">

### 深色模式與鍵盤焦點無障礙

```css
:root { color-scheme: light dark; }

@media (prefers-color-scheme: dark) {
  :root {
    --color-bg: #0b1318;
    --color-text: #f1f5f9;
  }
}

:is(a, button, label):focus-visible {
  outline: 3px solid var(--color-focus);
  outline-offset: 2px;
}
```

- 宣告 <code>color-scheme: light dark</code> 可讓原生捲軸與表單控制項自動同步深色主題

</div>
</div>
</div>

<!--
在瀏覽器關鍵渲染路徑 (Critical Rendering Path) 中，修改 width、top 或 margin 等幾何屬性會觸發主執行緒之 Layout (Reflow) 與 Paint 重繪，容易造成掉幀卡頓；僅動畫化 transform 與 opacity 則可直接交由 GPU 合成器執行緒 (Compositor Thread) 處理，確保順暢互動。無障礙方面，針對前庭系統敏感之使用者，建議預設呈現靜態穩定狀態，僅於 @media (prefers-reduced-motion: no-preference) 條件下啟用空間位移或縮放轉場，並保留按鈕變色等非動態視覺回饋。同時使用 :focus-visible 確保鍵盤使用者擁有清晰焦點外框，且不干擾滑鼠點擊視覺。
-->

---
<!-- header: '3.5 響應式設計、容器查詢與無障礙動態' -->

## 手機介面響應式 UI 模式：<code>dvh</code>、觸控目標與元件適配

<div class="card-deck">
<div class="two-columns-64">
<div class="card">

### 經典 UI 元件之桌機 ➔ 手機變形策略

| UI 元件 | 桌面寬螢幕呈現 | 📱 手機窄螢幕響應式適配 |
| :--- | :--- | :--- |
| **導覽列 (Navbar)** | 頂部水平連結列 | 收折為漢堡抽屜或拇指區**底部導覽列** |
| **麵包屑 (Breadcrumb)** | 完整階層路徑 | 橫向滑動或精簡為「<code>‹ 返回上一層</code>」 |
| **手風琴 (Accordion)** | 並排展開區塊 | **折疊次要長文**，摘要列高 <code>≥ 44px</code> |
| **對話框 (Modal)** | 畫面中央浮層 | 貼邊滿版或**底部抽屜 (Bottom Sheet)** |
| **資料表 (Table)** | 多欄水平並列 | 外層 <code>overflow-x: auto</code> 或轉堆疊卡片 |

</div>
<div class="card">

### 📱 手機端三大 CSS 硬性守則

```css
.app-shell {
  min-height: 100dvh; /* 取代 100vh */
}
.touch-btn {
  min-width: 44px; min-height: 44px;
}
.bottom-nav {
  padding-bottom:
    env(safe-area-inset-bottom);
}
```

- **動態視口 <code>100dvh</code>**：避免行動瀏覽器網址列伸縮裁切底部按鈕
- **輸入框 <code>≥ 16px</code>**：防 iOS 聚焦自動放大；且手機無 Hover，互動改用點擊觸發

</div>
</div>
</div>

<!--
行動裝置介面設計不能只是把桌面版面等比縮小，還須兼顧觸控人體工學、視口動態高度與窄螢幕資訊密度。首先，手機瀏覽器上下工具列會隨捲動動態收合，傳統 100vh 容易導致底部行動按鈕遭到遮擋，現代 CSS 應改用動態視口單位 100dvh（Dynamic Viewport Height），並為固定於螢幕下緣的導覽列補上 env(safe-area-inset-bottom) 以避開系統手勢條。其次，依 WCAG 與行動平台人機介面指南，所有可點擊元件（含手風琴摘要列、麵包屑返回鈕、表單核取方塊）之觸控區域至少應達 44px × 44px，且表單輸入欄位字體維持 16px 以上以避免 iOS Safari 自動縮放畫面。最後，導覽列、麵包屑、對話框與資料表皆應依螢幕寬度進行語意不變、呈現變形的響應式適配。
-->

---
<!-- header: '3.6 CSS 框架光譜與工程選型' -->

## 3.6 從原生 CSS 到樣式框架：四大典範光譜

<div class="card-deck">

> 🧭 過去必須仰賴 **Bootstrap** 彌補瀏覽器缺乏 Grid 與元件的痛點；現代原生 CSS3 已補足底層能力，學會框架的<strong>設計哲學與選型權衡</strong>遠比死背 class 名稱更重要。

| 典範類型 | 代表工具 | 核心設計哲學 | 優勢與取捨 (Trade-offs) |
| :--- | :--- | :--- | :--- |
| **1. 原生現代 CSS** | CSS3 + Design Tokens | 零依賴，以 <code>@layer</code>、Grid、變數維護 | 零打包成本、完全掌控；跨專案需自行建立元件規範 |
| **2. 預設元件庫型** | **Bootstrap**、Bulma、MUI | 開箱即用按鈕、導覽列與 12 欄網格 | 上手極快、適合後台與 MVP；視覺易雷同、深度客製易衝突 |
| **3. Utility-First** | **Tailwind CSS** | 細粒度工具類別組合＋自動清除未用樣式 | **現代業界與 AI 協作主流**；HTML 類別較長，搭元件框架最順 |
| **4. Headless UI** | Radix、Reka、shadcn/ui | 只封裝無障礙鍵盤與狀態，視覺完全自訂 | 兼顧無障礙與品牌一致性；需團隊自理設計系統 |

</div>

<!--
早年（2012 至 2018 年）前端開發高度依賴 Bootstrap，主因在於當時瀏覽器尚未普及 Flexbox、CSS Grid、Custom Properties 與原生 dialog 元素，跨瀏覽器相容性問題亦十分嚴重，因此需要透過 12 欄 float 網格與 jQuery 外掛維持一致性。隨著現代 CSS Baseline 規格全面到位，資工系學習重點已從背誦特定樣式表類別名稱，轉向理解四種樣式工程典範背後的抽象層級與維護成本取捨：原生 CSS 提供最低執行期開銷；Bootstrap 類元件庫以預定義樣式換取原型速度；Tailwind CSS 以原子化設計代幣加上編譯期 Tree-Shaking 避免樣式膨脹與命名衝突；Headless UI 則進一步將行為無障礙與視覺呈現解耦。
-->

---
<!-- header: '3.6 CSS 框架光譜與工程選型' -->

## 實戰對比：Bootstrap vs. Tailwind CSS 與選型準則

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 🅱️ Bootstrap（語意元件類別）

```html
<div class="card shadow-sm">
  <div class="card-body">
    <h3 class="card-title h5">課程公告</h3>
    <p class="card-text text-muted">本週實習已上線</p>
    <a class="btn btn-primary" href="#lab">前往查看</a>
  </div>
</div>
```

- **優點**：CDN 引入即可出圖，無需建置工具
- **痛點**：改寫既有元件色系常觸發高特異度覆寫，未客製編譯易載入大量未用 CSS

</div>
<div class="card">

### 🌊 Tailwind CSS（原子化 Utility-First）

```html
<article class="rounded-xl border p-5 shadow-sm">
  <h3 class="text-lg font-bold text-teal-900">課程公告</h3>
  <p class="mt-1 text-slate-600">本週實習已上線</p>
  <a class="mt-3 inline-block rounded-lg bg-teal-600
    px-4 py-2 text-white" href="#lab">前往查看</a>
</article>
```

- **優點**：免煩惱 CSS 命名、自動清除未用類別（極小 CSS 體積）、與 **Ch05 Vue/React 元件**高度契合
- **痛點**：靜態多頁無元件抽離時，HTML class 字串容易重複

</div>
</div>

<div class="callout">
<strong>資工系選型原則：</strong>(1) 先精熟原生 Grid / Flexbox / 變數，才能看懂並除錯任何框架；(2) 快速原型或內部後台可選 <strong>Bootstrap / UI Kit</strong>；(3) 客製化產品與元件化專案優先考慮 <strong>Tailwind CSS ＋ Headless UI</strong>。
</div>
</div>

<!--
透過同一張卡片元件的實作對比，可清楚觀察兩種框架的抽象邊界。Bootstrap 將卡片外觀打包為 .card、.card-body 與 .btn-primary 等高階語意類別，適合無建置步驟或缺乏專職視覺設計師的快速開發情境；但當設計稿偏離預設風格時，開發者往往陷入覆寫既有規則的泥淖。相對地，Tailwind CSS 將設計代幣對應為單一職責工具類別（如 p-5、bg-teal-600），並於建置期靜態掃描原始碼，僅輸出實際用到的 CSS 規則，從根本消除樣式表隨時間膨脹與全域命名衝突的問題；其重複類別的缺點，在 Ch05 導入前端元件化框架（如 Vue 單檔元件）後即可自然封裝解決。
-->

---
<!-- header: '隨堂概念核對 (CCQ)' -->

## 概念核對問答 (CCQ 1)

<div class="ccq-columns">
<div class="ccq-text">

某專案在樣式表開頭宣告 <code>@layer base, components;</code>，並撰寫以下兩條規則，皆命中同一個 <code>&lt;button id="submit" class="btn"&gt;</code> 元素。請問最終套用的背景色與正確原因為何？

```css
@layer base       { #submit.btn { background: gray; } }
@layer components { :where(.btn) { background: teal; } }
```

- **A.** 套用 <code>gray</code>，因為 <code>#submit.btn</code> 具備 <code>(1,1,0)</code> 的高特異度且遠大於 <code>:where(.btn)</code> 的零特異度。
- **B.** 套用 <code>teal</code>，因為在無 <code>!important</code> 時 <code>@layer</code> 宣告順序優先於選擇器特異度，後層必勝前層。
- **C.** 套用 <code>gray</code>，因為 <code>:where()</code> 屬於寬容選擇器，在具名 <code>@layer</code> 區塊內部會自動失去覆寫能力。
- **D.** 套用 <code>teal</code>，因為 <code>@layer</code> 會把內部所有選擇器權重拉平，改以程式碼最後一行順序直接裁決。

</div>
<div class="ccq-logo">
  <div class="ccq-badge-card">
    <div class="ccq-badge-icon">🎯</div>
    <strong>CCQ 3-1</strong><br>
    層疊層級與特異度<br>
    請思考 60 秒並作答
  </div>
</div>
</div>

<!--
本題測驗學生對 CSS Cascade Level 5 裁決順序之精確認知。選項 A 測試傳統思維誤區（誤以為特異度永遠優先）；選項 C 為對 :where() 語意的錯誤推測；選項 D 誤將 @layer 與原始碼順序混為一談（若兩條規則在同一層內仍會比較特異度，並非拉平所有權重）。正確答案為 B：於一般宣告（無 !important）下，層疊演算法先比較 @layer 順序，由於 components 層宣告於 base 層之後，即便內部使用特異度為 (0,0,0) 的 :where(.btn)，仍無條件勝過 base 層的 #submit.btn。
-->

---

## 概念核對問答 (CCQ 2)

<div class="ccq-columns">
<div class="ccq-text">

團隊開發一張可複用的 <code>.project-card</code> 元件，需要同時放進「寬版主內容區（改為左右橫排）」與「狹窄側邊欄（維持上下直排）」，且桌面螢幕寬度始終為 <code>1440px</code>。下列哪一項現代 CSS 架構方案最為恰當？

- **A.** 使用 <code>@media (min-width: 1024px)</code> 偵測桌面寬度，即可讓主區與側邊欄卡片各自自動切換正確排版。
- **B.** 在 <code>.project-card</code> 本身加上 <code>container-type: inline-size</code>，再於 <code>@container</code> 內直接改變 <code>.project-card</code> 方向。
- **C.** 以獨立容器外層設定 <code>container-type: inline-size</code>，再由 <code>@container (min-width: 30rem)</code> 切換內部卡片為橫排。
- **D.** 停用 <code>border-box</code> 並將卡片 <code>flex-direction</code> 綁定 <code>vw</code> 視窗單位，即可依據所在欄位比例自動換向。

</div>
<div class="ccq-logo">
  <div class="ccq-badge-card">
    <div class="ccq-badge-icon">🧩</div>
    <strong>CCQ 3-2</strong><br>
    元件級容器查詢<br>
    請思考 60 秒並作答
  </div>
</div>
</div>

<!--
本題檢驗 Container Queries 的核心設計動機與實作限制。選項 A 忽略主區與側邊欄位於同一個 1440px 視窗下，@media 無法區分容器可用寬度；選項 B 觸犯容器查詢最常見之實作錯誤——元素不可查詢自身尺寸（會造成無窮佈局循環），必須由父層容器承擔 container-type 並讓子孫元素套用 @container 樣式；選項 D 將盒模型設定與版面方向混淆。正確答案為 C，外層包覆容器提供尺寸查詢上下文，內部卡片元件即可完全獨立於視窗寬度運作。
-->

---
<!-- header: '課堂討論與重構挑戰' -->

## 課堂討論：遺留 CSS 樣式表架構重構挑戰

<div class="discussion-columns">
<div class="discussion-text">

<strong>情境：</strong>某舊版系網的卡片區使用以下 CSS，造成行動裝置破版、深色模式難以擴充且覆寫樣式被迫猛加 <code>!important</code>：

```css
#content div.cards .card-box {
  float: left; width: 33.33%; padding: 20px;
  border: 1px solid #ccc; background: #ffffff !important;
  transition: all 0.4s;
}
```

<strong>請與鄰座同學討論（5 分鐘），提出 4 項現代 CSS3 重構策略：</strong>

1. 如何消除 <code>float</code> 破版與 <code>width: 33.33% + padding</code> 溢出問題？
2. 如何重寫過高特異度選擇器並導入 <code>@layer</code> 與 Design Tokens？
3. 如何改寫 <code>transition: all</code> 以兼顧 GPU 效能與 <code>prefers-reduced-motion</code>？

</div>
<div class="discussion-logo">
  <div class="ccq-badge-card">
    <div class="ccq-badge-icon">💬</div>
    <strong>Pair Refactor</strong><br>
    兩兩討論 5 分鐘<br>
    診斷並重構舊 CSS
  </div>
</div>
</div>

<!--
此課堂討論整合本章五大主題之反模式診斷能力。引導學生逐項辨識範例中的四大技術債：(1) 預設 content-box 下 33.33% 寬度加上 20px padding 與 1px border 必然超過 100% 導致第三張卡片掉行，應全面改用 border-box 與 CSS Grid repeat(auto-fit, minmax(min(270px, 100%), 1fr)) 搭配 gap；(2) #content div.cards .card-box 特異度高達 (1,2,1) 又混用 !important，應拆分為扁平類別 .project-card 並納入 @layer components，色彩改用語意化 Design Tokens；(3) transition: all 會監聽不必要之幾何重排屬性，應改為僅於 prefers-reduced-motion: no-preference 條件下對 transform 與 opacity 進行合成轉場。
-->

---
<!-- header: 'Lab 03 實作預覽' -->

## Lab 03 實戰預覽：零 JS 現代 CSS3 作品展示平台

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 實習專案：FCU IECS Showcase

- **零 JavaScript 架構**：純 HTML5 + 現代 CSS3 完成互動體驗
- **6 層 <code>@layer</code>**：<code>reset, tokens, base, layout, components, utilities</code>
- **純 CSS 互動**：以 <code>:has(:checked)</code> 實作分類篩選、精選開關與三態深淺主題切換
- **雙區元件複用**：同一張 <code>.project-card</code> 在焦點區自動橫排、在網格與側邊欄自動直排

</div>
<div class="card">

### 實習手冊與即時範例連結

- 📘 **Lab 03 實習手冊**：<br>[開啟 Lab 03 逐步實作指南](../../lab.html?file=LabDemo/u03_css/lab03_modern_css.md)
- 🚀 **線上互動展示**：<br>[檢視純 CSS3 作品展示平台 Demo](../../LabDemo/u03_css/demo/index.html)
- 🧪 **課堂驗證任務**：
  - 開啟 DevTools 調整視窗寬度，觀察 <code>@container</code> 動態切換
  - 切換「自動／淺色／深色」與分類膠囊，驗證鍵盤 <code>Tab</code> 焦點與 <code>prefers-reduced-motion</code>

</div>
</div>
</div>

<!--
Lab 03 讓學生親手打造一個零 JavaScript 的完整現代網頁介面，驗證純 CSS3 即可勝任過去高度依賴腳本的版面切換、主題控制與基礎資料篩選。實作過程強調開發者工具 (DevTools) 的現代除錯技巧，包含 Grid/Flexbox 疊加檢視器、Computed 面板中的 Cascade Layer 階層檢視、Rendering 面板模擬 prefers-color-scheme 與 prefers-reduced-motion，以及即時拖曳容器觀察 Container Query 觸發斷點。
-->

---
<!-- header: '參考解答與本章總結' -->

## CCQ 參考解答與本章核心總結

<div class="card-deck">
<div class="two-columns">
<div class="card">

### CCQ 參考解答與解析

- **CCQ 1 答案：B（套用 <code>teal</code>）**
  - <code>@layer</code> 裁決順位高於特異度；<code>components</code> 層晚於 <code>base</code> 層宣告，因此即使使用零權重 <code>:where(.btn)</code> 依然勝出。
- **CCQ 2 答案：C（外層容器 + <code>@container</code>）**
  - 元件無法查詢自身容器寬度，必須由外層設定 <code>container-type: inline-size</code>，再由內部子元素依容器寬度切換排版。

</div>
<div class="card">

### Ch03 現代 CSS3 工程檢查清單

- 用 <code>@layer</code> 管理層疊秩序，徹底告別 <code>!important</code>
- 以 <code>border-box</code>、邏輯屬性與 <code>:root</code> Design Tokens 奠基
- **Grid 管二維大局、Flexbox 管一維細節**，用 <code>gap</code> 取代外距 hack
- 結合 Mobile-First、<code>clamp()</code> 與 <code>@container</code> 打造高複用元件
- 只對 <code>transform</code> / <code>opacity</code> 做位移動畫並尊重 <code>prefers-reduced-motion</code>

</div>
</div>
</div>

<!--
總結本章五大設計原則：第一，將層疊視為可架構化管理的系統，善用 @layer 與 :where() 取代高特異度覆寫；第二，透過 border-box、邏輯屬性與語意代幣建立跨語系、跨主題的穩固底層；第三，清晰劃分 CSS Grid 與 Flexbox 職責並善用內在響應式網格；第四，以 Container Queries 解除元件對全域視窗尺寸的依賴；第五，將渲染效能與無障礙體驗（對比度、鍵盤焦點、減少動態偏好）內建於樣式設計之中。下一章將進入現代 JavaScript，結合 DOM 事件與資料流賦予介面完整互動邏輯。
-->

<script>
(function() {
  function initWebSlides() {
    var sections = [];
    var seenTitles = new Set();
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
    var txtTip = isEn ? 'Click to pin or hover to jump' : '點擊固定或懸停查看所有章節快速跳轉';

    function createLangSwitchBtn(secId) {
      var btn = document.createElement('a');
      btn.className = 'header-lang-switch';
      btn.textContent = isEn ? '🌐 繁' : '🌐 EN';
      btn.title = isEn ? '切換至繁體中文版 (同頁碼)' : 'Switch to English version (same slide)';
      btn.href = '#';
      btn.addEventListener('click', function(e) {
        e.preventDefault();
        e.stopPropagation();
        var loc = window.location;
        var hash = loc.hash || ('#' + (secId || '1'));
        var swapped = loc.pathname.replace(/(slide\d+)([et])(_[^/]*\.html)$/i, function(_, p1, lang, p3) {
          return p1 + (lang.toLowerCase() === 't' ? 'e' : 't') + p3;
        });
        if (swapped !== loc.pathname) {
          window.location.href = swapped + (loc.search || '') + hash;
        }
      });
      return btn;
    }

    function createDropdownWrapper(currentTitle) {
      var wrapper = document.createElement('span');
      wrapper.className = 'header-nav-wrapper';

      var titleSpan = document.createElement('span');
      titleSpan.className = 'header-nav-title';
      titleSpan.title = txtTip;
      titleSpan.appendChild(document.createTextNode(currentTitle));
      var caret = document.createElement('span');
      caret.className = 'nav-caret';
      caret.textContent = ' ▾';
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
      var tPart = document.createElement('span');
      tPart.textContent = txtOutline;
      var cPart = document.createElement('span');
      cPart.style.fontSize = '11px';
      cPart.style.fontWeight = 'normal';
      cPart.style.color = '#64748b';
      cPart.textContent = txtCount;
      dropHeader.appendChild(tPart);
      dropHeader.appendChild(cPart);
      dropdown.appendChild(dropHeader);

      var grid = document.createElement('div');
      grid.className = 'nav-dropdown-grid';
      sections.forEach(function(s) {
        var item = document.createElement('a');
        item.className = 'nav-dropdown-item' + (s.title === currentTitle ? ' active' : '');
        item.href = '#' + s.id;
        var badge = document.createElement('span');
        badge.className = 'badge';
        badge.textContent = '#' + s.id.padStart(2, '0');
        var itemText = document.createElement('span');
        itemText.className = 'item-text';
        itemText.title = s.title;
        itemText.textContent = s.title;
        item.appendChild(badge);
        item.appendChild(itemText);
        item.addEventListener('click', function() {
          wrapper.classList.remove('is-open');
          dropdown.style.display = 'none';
          window.location.hash = '#' + s.id;
          setTimeout(function() { dropdown.style.display = ''; }, 350);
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

    function updateZoomScale(el) {
      var sec = el.closest('section');
      if (!sec) return;
      var w = el.offsetWidth, h = el.offsetHeight;
      if (!w || !h) return;
      var x = 0, y = 0, cur = el;
      while (cur && cur !== sec && sec.contains(cur)) {
        x += cur.offsetLeft; y += cur.offsetTop; cur = cur.offsetParent;
      }
      var secW = sec.offsetWidth || 1280, secH = sec.offsetHeight || 720;
      var isLeft = el.closest(':is(.two-columns, .two-columns-64, .two-columns-73, .three-columns) > .card:first-child');
      var availW = isLeft ? (secW - 36 - x) : ((x + w) - 36);
      var availH = (y + h) - 30;
      var tag = (el.tagName || '').toLowerCase();
      var cap = (tag === 'pre' || tag === 'marp-pre') ? 1.38 : 2.0;
      var maxS = Math.max(1.0, Math.min(cap, availW / w, availH / h, (secH - 60) / h));
      el.style.setProperty('--zoom-scale', maxS.toFixed(3));
    }
    document.querySelectorAll('.card img:not(.emoji), div.content-figure img:not(.emoji), .card pre, .card marp-pre').forEach(function(el) {
      if (el.dataset.zoomBound) return;
      el.dataset.zoomBound = 'true';
      el.addEventListener('mouseenter', function() { updateZoomScale(el); });
      updateZoomScale(el);
    });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initWebSlides);
  } else {
    initWebSlides();
  }
  setTimeout(initWebSlides, 400);
})();
</script>
