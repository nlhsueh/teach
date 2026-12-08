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

> 「現代 CSS 不再只是替網頁上色的裝飾語法，而是結合選擇器查詢、層疊架構、二維數學網格與元件級響應式能力的宣告式介面工程語言。」

<!--
本章承接 Ch02 語意化 HTML5 文件結構，全面深化現代 CSS3 樣式工程之理論與實務能力。內容涵蓋七大類完整 CSS 選擇器與現代作用域機制、W3C CSS Cascading and Inheritance Level 5 層疊演算法與 Cascade Layers、現代單位系統與 OKLCH 色彩科學、盒模型與堆疊上下文、一維 Flexbox 與二維 CSS Grid 深度實戰，以及行動優先 RWD、Container Queries、GPU 合成效能與主流 CSS 框架選型。全章採 60 頁大學資訊工程學系深度講授架構，並內建四座即時互動實驗室與六題隨堂概念核對問答 (CCQ)。
-->

---
<!-- _class: outline-slide -->
<!-- header: '本章重點導讀' -->

## 本章重點導讀 (Chapter Outline)

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 樣式引擎、設計系統與盒模型

- [**3.1 CSS 語法與完整選擇器大全**](#3)
  - 七大類選擇器、原生巢狀、<code>@scope</code> 與互動選擇器檢測器
- [**3.2 串接演算法、繼承與 Cascade Layers**](#15)
  - 衝突裁決管線、特異度三元組、重置關鍵字與 <code>@layer</code>
- [**3.3 單位系統、色彩、字型與設計代幣**](#21)
  - <code>dvh</code>/<code>cqi</code>、<code>oklch()</code>、排版規範與 4 層 Design Tokens
- [**3.4 盒模型、顯示模式與定位堆疊**](#28)
  - <code>border-box</code> 計算機、外距折疊、邏輯屬性與 <code>z-index</code>

</div>
<div class="card">

### 現代排版、響應式工程與實作驗證

- [**3.5 一維彈性版面：Flexbox 深入實戰**](#36)
  - 主軸／交叉軸演練場、<code>flex</code> 伸縮演算法與經典版型
- [**3.6 二維網格版面：CSS Grid 深入實戰**](#42)
  - <code>fr</code>、<code>auto-fit</code>/<code>minmax()</code>、<code>subgrid</code> 與選型矩陣
- [**3.7 響應式設計、容器查詢與無障礙動態**](#47)
  - <code>@container</code> 模擬器、手機 UI 適配、GPU 動畫與深色模式
- [**3.8 CSS 框架光譜、實習與總結**](#54)
  - Bootstrap vs. Tailwind CSS、Pair Refactor 與 Lab 03 預覽

</div>
</div>

<div class="callout">
<strong>學習地圖：</strong>本章包含 <strong>4 座即時互動實驗室</strong>（選擇器檢測器、盒模型計算機、Flexbox 雙軸演練場、Grid 與 <code>@container</code> 拉桿模擬器）與 <strong>6 題隨堂概念核對 (CCQ)</strong>。
</div>
</div>

<!--
本章分為八個結構嚴謹的教學單元，循序漸進由底層語法查詢與瀏覽器層疊演算法出發，再建構單位、色彩與盒模型基礎，後半段深入一維 Flexbox、二維 CSS Grid 與元件級響應式設計，最後以框架工程選型與實作專案收斂。每項重點皆對應實務常見陷阱（如選擇器權重失控、外距折疊、sticky 失效、堆疊上下文隔離、Flex 內容撐破與手機 100vh 裁切），協助學習者建立完整的前端樣式除錯心智模型。
-->

---
<!-- _class: lead -->
<!-- header: '3.1 CSS 語法與完整選擇器大全' -->

# 3.1 CSS 語法與完整選擇器大全

### CSS Syntax, CSSOM & The Seven Categories of Selectors

> 「選擇器就是 CSS 的 DOM 查詢語言——精準駕馭七大類選擇器，就能用極簡 HTML 寫出高表達力、低耦合的樣式系統。」

<!--
本節共十二頁，從 CSS 規則語法結構與瀏覽器 CSSOM 解析流程切入，系統化完整梳理 W3C Selectors Level 3 與 Level 4 所定義之七大類選擇器：基礎選擇器、組合選擇器、屬性選擇器、互動與表單狀態偽類、結構偽類、偽元素，以及現代功能型偽類與原生巢狀、作用域規則。最後透過互動式選擇器匹配與特異度檢測器進行即時驗證。
-->

---

## CSS 規則結構、載入方式與 CSSOM 解析管線

<div class="card-deck">
<div class="two-columns">
<div class="card">

### CSS 規則解剖 (Rule Anatomy)

```css
/* Selector (選擇器) */
article.post > h2 {
  /* Property : Value ; (宣告 Declaration) */
  color: #0f766e;
  margin-block-end: 0.75rem;
}
```

- **選擇器 (Selector)**：鎖定目標 DOM 元素集合
- **宣告區塊 (`{ ... }`)**：包含多組 `屬性: 值;`
- **錯誤恢復機制**：瀏覽器會忽略不認識的單一屬性或宣告，不中斷整份樣式表解析

</div>
<div class="card">

### 三種引入方式與渲染阻塞特性

| 引入方式 | 範例 | 工程定位與建議 |
| :--- | :--- | :--- |
| **外部樣式表** | `<link rel="stylesheet" href="app.css">` | **首選標準**：可快取、分離關注點、易版本控制 |
| **內部樣式表** | `<head><style>...</style></head>` | 僅限單頁關鍵首屏 CSS (Critical CSS) 或郵件模板 |
| **行內樣式** | `<div style="color: red">` | **避免靜態使用**：權重極高難維護，僅供 JS 動態數值 |

- **CSSOM 渲染阻塞**：瀏覽器需合併 DOM 與 CSSOM 建出 Render Tree 才會首次繪製，防畫面閃爍 (FOUC)

</div>
</div>
</div>

<!--
瀏覽器解析 HTML 建立 DOM 樹的同時，會下載並解析 CSS 建立 CSS Object Model (CSSOM)。由於 CSS 具備層疊覆寫特性，在完整 CSSOM 建構完成前，渲染引擎必須暫停繪製以避免出現未套用樣式的畫面閃爍 (Flash of Unstyled Content, FOUC)，因此 CSS 屬於渲染阻塞資源 (Render-Blocking Resource)。CSS 語法本身設計為向前相容：當瀏覽器遇到不支援的新屬性或無效數值時，會靜默略過該單一宣告並繼續解析後續規則，此特性使漸進增強成為可能。
-->

---

## 選擇器第 1 類：基礎選擇器 (Basic Selectors)

<div class="card-deck">
<div class="two-columns-64">
<div class="card">

### 五種基礎選擇器語法與定位

| 類型 | 語法範例 | 匹配對象 | 實務使用原則 |
| :--- | :--- | :--- | :--- |
| **萬用 (Universal)** | `*` | 文件中所有元素 | 僅用於 `box-sizing: border-box` 等安全重置 |
| **型別 (Type)** | `p`, `h2`, `a` | 指定 HTML 標籤 | 定義全域排版基準（放於 `@layer base`） |
| **類別 (Class)** | `.card`, `.btn.primary` | 具指定 `class` 屬性者 | **樣式主力**：可複用、可組合、權重平坦 |
| **識別碼 (ID)** | `#hero` | 唯一 `id` 元素 | **僅供錨點與 JS 掛鉤**，避免拿來寫樣式 |
| **清單 (List)** | `h1, h2, h3` | 同時套用多組選擇器 | 合併共用宣告；若一項無效則整條失效 |

</div>
<div class="card">

### 複合選擇器與兩大工程地雷

```css
/* 複合 (Compound)：同元素同時具兩類別 */
button.btn.is-active {
  background: #0d9488;
}
```

- **地雷 1：拿 `#id` 寫樣式**
  ID 特異度高達 `(1,0,0)`，後續狀態類別根本蓋不過，被迫濫用 `!important`
- **地雷 2：粗暴全域 `*` 重置**
  `* { margin: 0; padding: 0; }` 會破壞表單控制項與列表原生間距，應針對特定標籤重置

<div class="ui-preview">
<div class="ui-preview-head"><span>🖥️ 畫面成品預覽</span><span>Compound Selector</span></div>
<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
  <button type="button" style="padding:5px 11px;border-radius:6px;border:1px solid #cbd5e1;background:#fff;color:#475569;font-size:12px;">button.btn (一般)</button>
  <button type="button" style="padding:5px 11px;border-radius:6px;border:1px solid #0f766e;background:#0d9488;color:#fff;font-weight:700;font-size:12px;">button.btn.is-active ✅</button>
</div>
</div>

</div>
</div>
</div>

<!--
基礎選擇器是構成所有複雜查詢的原子單位。類別選擇器與 ID 選擇器在 HTML 語意與 CSS 維護性上扮演截然不同角色：ID 在單一文件中必須唯一，適合表單 label 關聯、頁內錨點跳轉與無障礙 aria-labelledby 參照，但不應作為樣式掛鉤，因其高特異度會大幅提高日後主題或變體覆寫的成本。將多個基礎選擇器緊密相連（無空白）構成複合選擇器 (Compound Selector)，代表目標元素必須同時滿足所有條件；以逗號分隔則為選擇器清單，傳統清單只要其中一項含不支援語法即導致整條規則作廢。
-->

---

## 選擇器第 2 類：組合選擇器 (Combinators) 與 DOM 關係圖

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 四種階層與兄弟關係運算子

| 組合子 | 語法 | 關係語意 |
| :--- | :--- | :--- |
| **後代 (Descendant)** | `A B` | `A` 內部任意層級之所有 `B` |
| **直接子代 (Child)** | `A > B` | 僅限 `A` 下一層之直接子元素 `B` |
| **相鄰兄弟 (Next-Sibling)** | `A + B` | 緊跟在 `A` 後方且同父層之單一 `B` |
| **後續兄弟 (Subsequent)** | `A ~ B` | 同父層且排在 `A` 後方之所有 `B` |

- **經典實戰**：`h2 + p` 縮減標題後首段間距；`li + li` 只在相鄰項目間加分隔線（自動排除第一項！）

</div>
<div class="card">

### DOM 樹匹配節點視覺對照

<div class="web-svg-box" style="padding: 6px 8px;">
<svg viewBox="0 0 470 250" width="100%" style="max-height: 245px;" role="img" aria-label="CSS Combinators DOM tree match diagram">
  <defs>
    <marker id="arr-c" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#64748b"/>
    </marker>
  </defs>
  <rect x="165" y="8" width="140" height="32" rx="7" fill="#134e4a"/>
  <text x="235" y="29" text-anchor="middle" fill="#ffffff" font-family="Fira Code, monospace" font-size="13" font-weight="700">&lt;section&gt;</text>
  <line x1="205" y1="40" x2="65" y2="82" stroke="#64748b" stroke-width="1.8" marker-end="url(#arr-c)"/>
  <line x1="225" y1="40" x2="178" y2="82" stroke="#64748b" stroke-width="1.8" marker-end="url(#arr-c)"/>
  <line x1="248" y1="40" x2="292" y2="82" stroke="#64748b" stroke-width="1.8" marker-end="url(#arr-c)"/>
  <line x1="270" y1="40" x2="405" y2="82" stroke="#64748b" stroke-width="1.8" marker-end="url(#arr-c)"/>
  <rect x="18" y="86" width="92" height="32" rx="7" fill="#e2e8f0" stroke="#64748b" stroke-width="1.5"/>
  <text x="64" y="107" text-anchor="middle" fill="#1e293b" font-family="Fira Code, monospace" font-size="13" font-weight="700">&lt;h2&gt;</text>
  <rect x="130" y="86" width="96" height="32" rx="7" fill="#ccfbf1" stroke="#0d9488" stroke-width="2.2"/>
  <text x="178" y="107" text-anchor="middle" fill="#134e4a" font-family="Fira Code, monospace" font-size="13" font-weight="700">&lt;p&gt; #1</text>
  <rect x="244" y="86" width="96" height="32" rx="7" fill="#dbeafe" stroke="#0284c7" stroke-width="2.2"/>
  <text x="292" y="107" text-anchor="middle" fill="#0c4a6e" font-family="Fira Code, monospace" font-size="13" font-weight="700">&lt;p&gt; #2</text>
  <rect x="358" y="86" width="96" height="32" rx="7" fill="#f1f5f9" stroke="#64748b" stroke-width="1.5"/>
  <text x="406" y="107" text-anchor="middle" fill="#334155" font-family="Fira Code, monospace" font-size="13" font-weight="700">&lt;div&gt;</text>
  <line x1="406" y1="118" x2="406" y2="152" stroke="#64748b" stroke-width="1.8" marker-end="url(#arr-c)"/>
  <rect x="358" y="156" width="96" height="32" rx="7" fill="#fef3c7" stroke="#d97706" stroke-width="2.2"/>
  <text x="406" y="177" text-anchor="middle" fill="#92400e" font-family="Fira Code, monospace" font-size="13" font-weight="700">&lt;p&gt; #3</text>
  <rect x="12" y="200" width="446" height="44" rx="7" fill="#f8fafc" stroke="#cbd5e1"/>
  <text x="22" y="218" fill="#0f766e" font-family="Fira Code, monospace" font-size="11.5" font-weight="700">section p ➔ #1, #2, #3   |   section &gt; p ➔ #1, #2</text>
  <text x="22" y="236" fill="#0369a1" font-family="Fira Code, monospace" font-size="11.5" font-weight="700">h2 + p ➔ #1 (緊鄰)       |   h2 ~ p ➔ #1, #2 (後續兄弟)</text>
</svg>
</div>

</div>
</div>
</div>

<!--
組合選擇器依據 DOM 節點之間的父子、祖孫與同層兄弟拓撲關係篩選元素，且組合子本身在特異度計算中永遠計為 0。瀏覽器引擎解析複雜選擇器時採由右至左 (Right-to-Left) 匹配策略：先找出頁面上所有符合最右側關鍵選擇器 (Key Selector) 之元素，再逐層向上或向左驗證祖先與前驅兄弟是否吻合。因此過度冗長的後代選擇器會增加無效回溯成本，而明確使用直接子代 > 或相鄰兄弟 + 不僅語意更精準，亦能避免樣式意外洩漏至深層巢狀元件。
-->

---

## 選擇器第 3 類：屬性選擇器 (Attribute Selectors)

<div class="card-deck">
<div class="two-columns-64">
<div class="card">

### 七種屬性比對運算子總覽

| 語法 | 比對意義 | 實務應用範例 |
| :--- | :--- | :--- |
| `[attr]` | 具備該屬性（不論值） | `button[disabled]` 停用按鈕降透明 |
| `[attr="val"]` | 完全精確相等 | `input[type="email"]` 鎖定信箱欄位 |
| `[attr^="val"]` | 值以指定字串**開頭** (Prefix) | `a[href^="https"]` 標示外部連結 |
| `[attr$="val"]` | 值以指定字串**結尾** (Suffix) | `a[href$=".pdf"]` 自動加 PDF 圖示 |
| `[attr*="val"]` | 值包含任意子字串 (Substring) | `[class*="icon-"]` 批次套用圖示基底 |
| `[attr~="val"]` | 空白分隔詞彙含該單字 | `a[rel~="noopener"]` 篩選安全外連 |
| `[attr\|="val"]` | 精確等於或後接連字號 `-` | `[lang\|="zh"]` 命中 `zh`、`zh-TW` |

</div>
<div class="card">

### 大小寫旗標 (`i` / `s`) 與實戰

```css
/* i 旗標：忽略大小寫，命中 .PDF 與 .pdf */
a[href$=".pdf" i]::after {
  content: " [PDF]";
  font-size: 0.8em;
  color: #dc2626;
}

/* 結合 data-* 自訂狀態屬性 */
.alert[data-status="error"] {
  border-inline-start: 4px solid #dc2626;
}
```

- **工程優勢**：直接運用既有 HTML 語意屬性（`type`、`href`、`aria-expanded`、`data-*`），減少無意義輔助類別

<div class="ui-preview">
<div class="ui-preview-head"><span>🖥️ 畫面成品預覽</span><span>[href$=".pdf"] &amp; [data-status="error"]</span></div>
<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
  <span style="color:#0f766e;font-weight:600;text-decoration:underline;">課程講義.pdf <strong style="color:#dc2626;font-size:11px;">[PDF]</strong></span>
  <span style="background:#fef2f2;border-inline-start:4px solid #dc2626;padding:3px 8px;color:#991b1b;font-size:12px;border-radius:4px;">data-status="error" 警告框</span>
</div>
</div>

</div>
</div>
</div>

<!--
屬性選擇器允許樣式表直接根據 HTML 元素上的屬性存在與否或屬性字串模式進行精準篩選，每個屬性選擇器於特異度計算中與類別選擇器同級，計入 (0,1,0)。在現代元件開發中，屬性選擇器常與 ARIA 狀態屬性（例如 [aria-current="page"]、[aria-expanded="true"]）或 data-* 狀態屬性搭配，使狀態來源維持單一真理 (Single Source of Truth)：JavaScript 或無障礙框架只需維護語意狀態屬性，CSS 便自動同步視覺外觀。加上 Selectors Level 4 的 i 旗標可解決副檔名大小寫不一致問題。
-->

---

## 選擇器第 4 類：互動與表單狀態偽類 (User-Action & Form Pseudo-Classes)

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 使用者互動與鍵盤焦點偽類

- **連結四態順序 (LVHA)**：`:link` ➔ `:visited` ➔ `:hover` ➔ `:active`（避免覆寫失靈）
  - 隱私限制：`:visited` 僅能修改色彩，禁改尺寸以防歷史紀錄探測
- **焦點三兄弟的關鍵差異**：
  - `:focus`：滑鼠點擊與鍵盤 `Tab` 都會觸發
  - **`:focus-visible`**：**現代首選**！僅在鍵盤導覽或需要提示時顯示高對比焦點框
  - **`:focus-within`**：元素本身或其內部任一子孫取得焦點時觸發（凸顯整張表單卡片）

</div>
<div class="card">

### 原生表單驗證與控制項狀態偽類

| 偽類 | 觸發條件與 UX 實務 |
| :--- | :--- |
| `:checked` | 核取方塊、單選鈕或 `<option>` 被選取 |
| `:disabled` / `:enabled` | 控制項停用／啟用狀態 |
| `:placeholder-shown` | 尚顯示提示字（常用於浮動標籤效果） |
| `:valid` / `:invalid` | 依 HTML5 驗證規則（載入時即會變紅！） |
| **`:user-invalid`** | **使用者互動過後才標紅**，大幅改善 UX |

```css
input:user-invalid { border-color: #dc2626; }
.field:focus-within { background: #f0fdfa; }
```

<div class="ui-preview">
<div class="ui-preview-head"><span>🖥️ 互動狀態視覺成品</span><span>:focus-within / :user-invalid / :focus-visible</span></div>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;align-items:center;">
  <div style="background:#f0fdfa;border:1.5px solid #0d9488;border-radius:6px;padding:5px 8px;">
    <div style="font-size:11px;font-weight:700;color:#0f766e;">.field:focus-within</div>
    <div style="background:#fff;border:1.5px solid #dc2626;border-radius:4px;padding:2px 6px;font-size:11.5px;color:#991b1b;margin-top:2px;">bad-email <strong>(:user-invalid)</strong></div>
  </div>
  <div style="text-align:center;">
    <span style="display:inline-block;padding:5px 12px;background:#0d9488;color:#fff;border-radius:6px;font-size:12px;font-weight:700;outline:3px solid #0284c7;outline-offset:2px;">Tab 焦點鈕 (:focus-visible)</span>
  </div>
</div>
</div>

</div>
</div>
</div>

<!--
動態偽類反映元素在執行期間的互動與表單狀態，無須手動切換 class 即可呈現即時回饋。針對焦點無障礙設計，傳統移除 outline: none 的寫法會讓鍵盤使用者完全迷失位置，改用 :focus-visible 可兼顧滑鼠操作美觀與 WCAG 2.4.7 鍵盤焦點可見要求。在表單驗證方面，早期 :invalid 會在欄位尚未輸入任何字元時便因 required 條件而亮起紅色警示造成焦慮，Selectors Level 4 新增之 :user-invalid 與 :user-valid 則延遲至使用者輸入後失焦或送出時才觸發樣式，已成現代瀏覽器 Baseline 標準。
-->

---

## 選擇器第 5 類：結構偽類 (Structural Pseudo-Classes)

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 位置與 <code>An+B</code> 公式家族

- **邊界與空節點**：`:first-child`、`:last-child`、`:only-child`、`:empty`（無子節點與文字）
- **週期索引 `:nth-child(An+B)`**（索引自 `1` 起算）：
  - `odd` (`2n+1`) / `even` (`2n`)：資料表斑馬條紋
  - `3n+1`：每 3 格的第 1 張卡片
  - `-n+3`：只選前 3 個項目
- **現代過濾語法 `:nth-child(2n of .visible)`**：
  先篩出 `.visible` 子清單，再對其取偶數項（完美解決篩選後條紋錯亂！）

</div>
<div class="card">

### 經典易錯題：<code>:nth-child()</code> vs. <code>:nth-of-type()</code>

```html
<section>
  <h2>公告列表</h2>      <!-- 第 1 個子元素 (h2) -->
  <p>第一則公告</p>       <!-- 第 2 個子元素，第 1 個 p -->
  <p>第二則公告</p>       <!-- 第 3 個子元素，第 2 個 p -->
</section>
```

- `p:nth-child(2)` ➔ 命中<strong>「第一則公告」</strong>（在所有兄弟中排第 2 且剛好是 `p`）
- `p:nth-of-type(2)` ➔ 命中<strong>「第二則公告」</strong>（在所有 `p` 標籤中排第 2）
- `p:first-child` ➔ **什麼都沒命中**（因第 1 個子元素是 `h2`！）

<div class="ui-preview">
<div class="ui-preview-head"><span>🖥️ DOM 子序號與斑馬紋成品對照</span><span>nth-child vs nth-of-type</span></div>
<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;font-size:11.5px;text-align:center;">
  <div style="background:#e2e8f0;padding:4px 6px;border-radius:5px;color:#334155;">#1 &lt;h2&gt; 公告列表</div>
  <div style="background:#ccfbf1;border:1.5px solid #0d9488;padding:4px 6px;border-radius:5px;color:#134e4a;font-weight:700;">#2 &lt;p&gt; 第一則 ➔ nth-child(2)</div>
  <div style="background:#dbeafe;border:1.5px solid #0284c7;padding:4px 6px;border-radius:5px;color:#1e40af;font-weight:700;">#3 &lt;p&gt; 第二則 ➔ nth-of-type(2)</div>
</div>
</div>

</div>
</div>
</div>

<!--
結構偽類依據元素在父容器 DOM 子節點清單中的相對序號進行選取，其中 :nth-child() 與 :nth-of-type() 的差異是最常造成除錯困惑的關鍵點。:nth-child(k) 先計算目標在父元素所有子元素中的絕對位置是否為第 k 個，再檢查標籤與類別條件是否符合；反之 :nth-of-type(k) 先將同標籤名的兄弟元素獨立分群，再於該群組內取第 k 個。Selectors Level 4 進一步支援 :nth-child(An+B of S) 語法，讓開發者能針對特定類別子集重新編號計算斑馬條紋或欄尾邊距。
-->

---

## 選擇器第 6 類：偽元素 (Pseudo-Elements)

<div class="card-deck">
<div class="two-columns-64">
<div class="card">

### 常見雙冒號 (`::`) 偽元素一覽

| 偽元素 | 作用區域與典型用途 |
| :--- | :--- |
| `::before` / `::after` | 在元素內容首尾生成虛擬子節點（**必設 `content`**） |
| `::first-line` / `::first-letter` | 段落首行排版與雜誌風格首字下沉 (Drop Cap) |
| `::placeholder` | 客製表單輸入框提示文字色彩與字重 |
| `::selection` | 滑鼠反白選取文字時之背景色與前景字色 |
| `::marker` | 直接客製 `<li>` 項目符號或序號顏色字體 |
| `::backdrop` | 客製原生 `<dialog>` 或全螢幕元素後方遮罩層 |

</div>
<div class="card">

### 實戰技巧與無障礙提醒

```css
/* 純 CSS 麵包屑斜線分隔符 */
.breadcrumb li + li::before {
  content: "/" / "";
  margin-inline: 0.5rem;
  color: #64748b;
}

/* 原生對話框毛玻璃遮罩 */
dialog::backdrop {
  background: rgb(15 23 42 / 0.55);
  backdrop-filter: blur(4px);
}
```

- **語法規範**：偽類用單冒號 `:`、偽元素用雙冒號 `::`（計入特異度 C 欄）
- **無障礙**：`content: "/" / ""` 可避免螢幕報讀器唸出裝飾斜線

<div class="ui-preview">
<div class="ui-preview-head"><span>🖥️ 偽元素渲染成品</span><span>::before &amp; ::backdrop</span></div>
<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
  <div style="font-size:12px;color:#334155;">首頁 <span style="color:#64748b;margin:0 4px;">/</span> CSS3 <span style="color:#64748b;margin:0 4px;">/</span> <strong style="color:#0f766e;">偽元素</strong></div>
  <div style="background:rgba(15,23,42,0.55);padding:4px 10px;border-radius:6px;"><span style="background:#fff;padding:2px 8px;border-radius:4px;font-size:11px;font-weight:700;color:#0f172a;">&lt;dialog&gt; 浮於遮罩上</span></div>
</div>
</div>

</div>
</div>
</div>

<!--
偽元素並非選取現有 DOM 狀態，而是在渲染樹中建立或鎖定元素的特定局部片段，CSS3 規範明確以雙冒號 :: 與單冒號偽類加以區隔。::before 與 ::after 必須宣告 content 屬性（即使是空字串 ""）才會實際生成方盒；且因它們掛載於目標元素內容內部，無法套用於 <img>、<input> 等無內容之置換元素 (Replaced Elements)。透過 CSS Content Level 3 的替代文字語法 content: "符號" / ""，可明確告知輔助技術忽略純裝飾性符號，避免干擾視障者閱讀流暢度。
-->

---

## 選擇器第 7 類：現代功能型選擇器 (<code>:is()</code>, <code>:where()</code>, <code>:not()</code>, <code>:has()</code>)

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 四大功能型偽類規格對照

| 選擇器 | 核心用途 | 特異度計算規則 |
| :--- | :--- | :--- |
| `:is(A, B)` | 精簡多層群組選擇器、寬容清單 | 取參數中**最高**特異度 |
| `:where(A, B)` | 零權重預設樣式 (Reset 神器) | **永遠為 `(0, 0, 0)`** |
| `:not(A, B)` | 排除清單條件，免寫覆寫規則 | 取參數中**最高**特異度 |
| `:has(rel)` | **父層與前驅兄弟關係查詢** | 取參數中**最高**特異度 |

- `:is()` 與 `:where()` 採**寬容解析 (Forgiving List)**，清單內單一新語法不支援也不會拖垮整條規則

</div>
<div class="card">

### 零 JS 狀態驅動：<code>:has()</code> 實戰

```css
/* 1. 卡片內含已勾選輸入框時換邊框 */
.card:has(input:checked) {
  border-color: var(--color-accent);
}

/* 2. 純 CSS 單選鈕分類篩選 */
.app:has(#cat-css:checked)
  .item:not([data-cat="css"]) {
  display: none;
}

/* 3. 標題緊接副標時縮減底部間距 */
h2:has(+ .subtitle) { margin-block-end: 0.25rem; }
```

- **效能原則**：將 `:has()` 錨定於最小範圍容器（如 `.card`），避免掛在 `body` 造成大範圍重算

<div class="ui-preview">
<div class="ui-preview-head"><span>🖥️ :has() 零 JS 狀態成品</span><span>Checked vs Unchecked</span></div>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:11.5px;">
  <div style="background:#fff;border:1.5px solid #cbd5e1;border-radius:6px;padding:4px 8px;color:#64748b;">☐ 未勾選：灰框卡片</div>
  <div style="background:#f0fdfa;border:2px solid #0d9488;border-radius:6px;padding:4px 8px;color:#134e4a;font-weight:700;">☑ :has(:checked) 自動亮邊框！</div>
</div>
</div>

</div>
</div>
</div>

<!--
Selectors Level 4 的四大功能型偽類大幅提升了樣式表的表達力與可維護性。:is() 可將冗長的 header a, nav a, footer a 精簡為 :is(header, nav, footer) a，但須注意其特異度取自清單中權重最高者；若用於基礎重置或元件庫預設，改用 :where() 可將整段選擇器權重強制歸零，讓後續單一類別輕鬆覆寫。:has() 則突破 CSS 二十餘年來僅能由上往下選取的限制，實現真正的父選擇器與前驅兄弟選擇器，使純 CSS 表單狀態反饋與篩選介面得以無腳本落地。
-->

---

## 現代樣式封裝：原生 CSS 巢狀 (Nesting) 與 <code>@scope</code> 作用域

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 原生 CSS 巢狀 (CSS Nesting)

```css
.card {
  padding: 1rem;
  border: 1px solid #cbd5e1;

  & > h3 { color: #134e4a; }
  &:hover { border-color: #0d9488; }

  /* 直接在元件內巢狀撰寫媒體查詢 */
  @media (width >= 48rem) {
    padding: 1.5rem;
  }
}
```

- **免預處理器**：現代瀏覽器原生支援，不再必須為巢狀語法安裝 Sass
- **深度戒律**：巢狀層數控制在 **≤ 3 層**，避免隱性堆疊高特異度

</div>
<div class="card">

### 甜甜圈作用域：<code>@scope</code> 解決主題衝突

```css
/* 限定作用於 .card，遇到 .slot 內層即停止 */
@scope (.card) to (.slot) {
  p { color: #334155; }
}

/* 鄰近原則 (Proximity) 勝過原始碼順序 */
@scope (.light) { a { color: #0f766e; } }
@scope (.dark)  { a { color: #5eead4; } }
```

- **解決經典難題**：當 `.dark` 包著 `.light` 時，傳統層疊無法靠原始碼順序判斷誰在外層；`@scope` 依據**DOM 距離最近者勝出**，並支援 `to (...)` 排除內嵌插槽

<div class="ui-preview">
<div class="ui-preview-head"><span>🖥️ 甜甜圈作用域示意圖</span><span>@scope (.card) to (.slot)</span></div>
<div style="background:#ccfbf1;border:1.5px solid #0d9488;border-radius:6px;padding:5px 8px;display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:11.5px;">
  <span style="color:#134e4a;font-weight:700;">.card（@scope 套用區 ✅）</span>
  <span style="background:#ffffff;border:1.5px dashed #94a3b8;border-radius:5px;padding:2px 8px;color:#475569;">.slot（to 邊界隔離 ❌ 不受影響）</span>
</div>
</div>

</div>
</div>
</div>

<!--
CSS Nesting 與 CSS Scoping (@scope) 是近年補足原生 CSS 元件化封裝能力的兩大新標準。原生巢狀透過 & 符號參照父選擇器，並允許將相關的 @media 與 @container 查詢直接寫在元件規則內部，顯著提升程式碼聚合度；編譯機制上 & 行為等同於以 :is() 包覆父選擇器，因此過深巢狀仍會推升特異度。@scope 進一步在層疊演算法中引入「作用域鄰近性 (Scoping Proximity)」：當相同特異度的兩個作用域規則同時命中元素時，作用域根節點在 DOM 樹上離目標更近者勝出，並可透過 to 子句設定下界避免樣式滲透進子元件插槽。
-->

---

## 互動實驗室：CSS 選擇器匹配與特異度檢測器

<div class="web-lab-stage" id="ch03-selector-lab">
  <div class="web-lab-toolbar" id="sel-lab-toolbar">
    <button type="button" class="web-lab-btn is-active" data-sel-idx="0">article &gt; p</button>
    <button type="button" class="web-lab-btn" data-sel-idx="1">h3 + p</button>
    <button type="button" class="web-lab-btn" data-sel-idx="2">a[href$=".pdf"]</button>
    <button type="button" class="web-lab-btn" data-sel-idx="3">li:nth-child(even)</button>
    <button type="button" class="web-lab-btn" data-sel-idx="4">li:not(:last-child)</button>
    <button type="button" class="web-lab-btn" data-sel-idx="5">label:has(:checked)</button>
    <button type="button" class="web-lab-btn" data-sel-idx="6">:where(.card) p</button>
    <button type="button" class="web-lab-btn" data-sel-idx="7">#nav .link:hover</button>
  </div>
  <div class="web-lab-grid-55">
    <div class="web-lab-panel">
      <h3>迷你 DOM 樹即時命中高亮（點擊上方選擇器測試）</h3>
      <div class="sel-dom-tree" id="sel-dom-tree">
        <div class="sel-node" data-node="nav"><code>&lt;nav id="nav"&gt;</code> <span class="sel-inline-node" data-node="nav-link">&lt;a class="link"&gt;首頁&lt;/a&gt;</span></div>
        <div class="sel-node" data-node="article"><code>&lt;article class="card"&gt;</code>
          <div class="sel-children">
            <div class="sel-node" data-node="h3"><code>&lt;h3&gt;Ch03 講義&lt;/h3&gt;</code></div>
            <div class="sel-node" data-node="p1"><code>&lt;p&gt;直接子段 #1 (緊鄰 h3)&lt;/p&gt;</code></div>
            <div class="sel-node" data-node="note"><code>&lt;div class="note"&gt;</code> <span class="sel-inline-node" data-node="p2">&lt;p&gt;深層孫段 #2&lt;/p&gt;</span></div>
            <div class="sel-node" data-node="links">
              <span class="sel-inline-node" data-node="a-pdf">&lt;a href="ch03.pdf"&gt;PDF&lt;/a&gt;</span>
              <span class="sel-inline-node" data-node="a-web">&lt;a href="https://fcu.edu.tw"&gt;網站&lt;/a&gt;</span>
            </div>
            <div class="sel-node sel-ul-row" data-node="ul"><code>&lt;ul&gt;</code>
              <span class="sel-inline-node" data-node="li1">li#1</span>
              <span class="sel-inline-node" data-node="li2">li#2</span>
              <span class="sel-inline-node" data-node="li3">li#3</span>
              <span class="sel-inline-node" data-node="li4">li#4</span>
            </div>
            <div class="sel-node" data-node="label-wrap">
              <label class="sel-chk-label" for="sel-live-chk">
                <input id="sel-live-chk" type="checkbox" checked>
                <code>&lt;label&gt; 內含 :checked（點我切換狀態）</code>
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="web-lab-panel">
      <h3>選擇器分類、特異度三元組與命中解析</h3>
      <div class="sel-meta-row">
        <span class="web-lab-badge" id="sel-cat-badge">第 2 類：組合選擇器 (Direct Child)</span>
        <span class="web-lab-badge is-warn" id="sel-count-badge">命中 1 個節點</span>
      </div>
      <div class="sel-spec-grid">
        <div class="sel-spec-box"><small>A · ID</small><strong id="sel-spec-a">0</strong></div>
        <div class="sel-spec-box"><small>B · Class/Attr/Pseudo</small><strong id="sel-spec-b">0</strong></div>
        <div class="sel-spec-box"><small>C · Element/::Pseudo</small><strong id="sel-spec-c">2</strong></div>
      </div>
      <div class="web-lab-console" id="sel-lab-console">article &gt; p { /* Specificity: (0, 0, 2) */ }
Matched: &lt;p&gt; 直接子段 #1（排除 &lt;div.note&gt; 內的孫段 #2）</div>
      <div class="callout" id="sel-lab-explain" style="font-size: 13.5px; padding: 8px 12px; margin-top: auto;">
        直接子代組合子 <code>&gt;</code> 僅比對 <code>&lt;article&gt;</code> 下一層的直接 <code>&lt;p&gt;</code>，不會誤觸深層 <code>&lt;div class="note"&gt;</code> 內的段落。
      </div>
    </div>
  </div>
</div>

<!--
本互動檢測器將七大類 CSS 選擇器濃縮於同一份迷你 DOM 樹中供即時驗證。八組預設按鈕涵蓋直接子代與相鄰兄弟組合子、字尾屬性選擇器、週期結構偽類、否定排除偽類、父層關係選擇器 :has()、零特異度 :where() 以及混合 ID/Class/互動狀態之高權重選擇器。面板右側同步拆解特異度三元組 (A, B, C)，協助學習者直觀對照為何 :where(.card) p 僅計為 (0,0,1)，並可實際勾選或取消核取方塊，即時觀察 label:has(:checked) 如何隨 DOM 狀態動態響應。
-->

---
<!-- header: '隨堂概念核對 (CCQ)' -->

## 概念核對問答 (CCQ 1)

<div class="ccq-columns">
<div class="ccq-text">

檢視下方 HTML 片段，若樣式表撰寫了 <code>section &gt; p:nth-of-type(2)</code> 與 <code>h2 + p</code> 兩條規則，請問這兩條規則分別命中哪幾個段落？

```html
<section>
  <h2>重點提示</h2>
  <p id="p1">第一段</p>
  <div class="box"><p id="p2">箱內段</p></div>
  <p id="p3">第三段</p>
</section>
```

- **A.** <code>section &gt; p:nth-of-type(2)</code> 命中 <code>#p2</code>，而 <code>h2 + p</code> 同時命中 <code>#p1</code> 與 <code>#p3</code> 兩段。
- **B.** <code>section &gt; p:nth-of-type(2)</code> 命中 <code>#p3</code>，而 <code>h2 + p</code> 僅命中緊接在後的 <code>#p1</code> 單一段落。
- **C.** <code>section &gt; p:nth-of-type(2)</code> 命中 <code>#p1</code>，而 <code>h2 + p</code> 命中所有位於 <code>h2</code> 後方的 <code>#p1</code> 與 <code>#p2</code>。
- **D.** <code>section &gt; p:nth-of-type(2)</code> 無命中結果，而 <code>h2 + p</code> 僅命中同樣為直接子節點的 <code>#p3</code>。

</div>
<div class="ccq-logo">
  <div class="ccq-badge-card">
    <div class="ccq-badge-icon">🔍</div>
    <strong>CCQ 3-1</strong><br>
    組合子與結構偽類<br>
    請思考 60 秒並作答
  </div>
</div>
</div>

<!--
本題綜合檢驗直接子代 >、相鄰兄弟 + 與 :nth-of-type() 之精確語意。首先觀察 <section> 的直接子元素依序為：h2、p#p1、div.box、p#p3。對於 section > p:nth-of-type(2)，p#p2 位於 div.box 內部並非 section 直接子代，在 section 的直接子代中僅有兩個 p 元素（p#p1 為第 1 個 p，p#p3 為第 2 個 p），因此命中 #p3。對於 h2 + p，相鄰兄弟運算子 + 只匹配緊接在 h2 之後的下一個兄弟節點，故僅命中 #p1（若要同時命中 #p1 與 #p3 則需改用 h2 ~ p）。因此正確答案為 B。
-->

---
<!-- _class: lead -->
<!-- header: '3.2 串接演算法、繼承與 Cascade Layers' -->

# 3.2 串接演算法、繼承與 Cascade Layers

### The Cascade Pipeline, Specificity Tuples & Layered Architecture

> 「精通 CSS 衝突裁決管線，你就能主動設計可預測的覆寫秩序，徹底終結 <code>!important</code> 與高特異度軍備競賽。」

<!--
本節共六頁，聚焦於 W3C CSS Cascading and Inheritance Level 5 規範之核心機制。當多條樣式規則同時套用於同一元素的同一屬性時，瀏覽器依嚴格確定的優先管線進行裁決。本節詳解樣式來源與重要性反轉規則、特異度三元組逐項計算實例、屬性繼承與五種重置關鍵字，以及現代大型系統必備之 Cascade Layers (@layer) 分層架構。
-->

---

## CSS 串接演算法 (The Cascade Pipeline)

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

### 樣式來源 (Origin) 優先順位

- **一般宣告（由低至高）**：
  瀏覽器預設 (User-Agent) ➔ 使用者樣式 (User) ➔ 開發者樣式 (Author)
- **重要宣告 (`!important`) 反轉**：
  Author `!important` ➔ User `!important` ➔ UA `!important`（保障無障礙使用者最高控制權）
- **動畫優先**：執行中之 CSS 轉場與 `@keyframes` 在管線中有獨立高層級

</div>
<div class="card">

### 工程原則：為何應視 <code>!important</code> 為最後防線？

- **破壞局部預測性**：在組件內加入 `!important` 會迫使後續維護者堆疊更長選擇器加 `!important`
- **僅有的合理情境**：
  - 極少數功能型工具類別（如 `.sr-only`、`.is-hidden`）
  - 覆寫無法修改原始碼之第三方外部外掛行內樣式
- **現代正道**：全面改用 `@layer` 管理樣式覆寫順序

</div>
</div>
</div>

<!--
W3C CSS 層疊規範將衝突屬性裁決劃分為決定性的多階段管線。第一關比較樣式來源與重要性，確保一般情況下開發者能覆寫瀏覽器預設外觀，但在加上 !important 時反轉順序，讓視障或閱讀障礙使用者自訂的高對比使用者樣式表永遠擁有最終否決權。第二關比較 Cascade Layers 層級順序，第三關才進入傳統選擇器特異度比對（行內 style 屬性視作高於所有選擇器），第四關則在同層同權重下以原始碼中較晚出現者勝出。
-->

---

## 特異度三元組 <code>(A, B, C)</code> 計算規則與實例演練

<div class="card-deck">
<div class="card">

### 六大選擇器特異度評分對照表

| 選擇器範例 | `A` (ID) | `B` (Class / Attr / Pseudo) | `C` (Element / `::Pseudo`) | 權重三元組 | 實務解析 |
| :--- | :---: | :---: | :---: | :---: | :--- |
| 行內 `style="color:red"` | — | — | — | **高於所有選擇器** | 僅在 `@layer` 之外次於 `!important` |
| `#header .nav > a` | `1` | `1` | `1` | `(1, 1, 1)` | 組合子 `>` 計 0；含 ID 極難覆寫 |
| `.btn:hover[disabled]` | `0` | `3` | `0` | `(0, 3, 0)` | 類別、偽類、屬性全計入 B 欄 |
| `:is(#hero, .card) p` | `1` | `0` | `1` | `(1, 0, 1)` | `:is()` 取參數中**最高者** `#hero` |
| `ul > li::before` | `0` | `0` | `2` | `(0, 0, 2)` | 元素與雙冒號偽元素皆計入 C 欄 |
| `*` 或 `:where(#nav .btn)` | `0` | `0` | `0` | `(0, 0, 0)` | `:where()` 強制將內部權重歸零 |

</div>

<div class="callout callout-warn">
<strong>字典序比較鐵律：</strong>三元組並非十進位進位！即使串接 100 個類別 <code>(0, 100, 0)</code> 仍永遠輸給單一 ID <code>(1, 0, 0)</code>；請維持扁平低權重選擇器（如 <code>(0, 1, 0)</code>）。
</div>
</div>

<!--
特異度比較採用由左至右的字典序比較 (Lexicographical Comparison)：先比 A 欄 (ID 選擇器數量)，相等再比 B 欄 (類別、屬性選擇器與單冒號偽類總數)，仍相等才比 C 欄 (標籤元素與雙冒號偽元素總數)。萬用選擇器 *、所有組合子 (+, >, ~, 空白) 與 :where() 本身均不貢獻任何權重。需特別留意功能型選擇器 :is()、:not() 與 :has() 本身不計分，而是取括號內選擇器清單中特異度最高的一項，因此即便只命中 .card，:is(#hero, .card) 仍會背負 (1,0,0) 的高權重。
-->

---

## CSS 繼承機制與五大屬性重置關鍵字

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 哪些屬性會自動繼承 (Inherited)？

- **自動繼承（文字與排版）**：
  - `color`、`font-family`、`font-size`、`font-weight`
  - `line-height`、`text-align`、`letter-spacing`、`cursor`
  - **CSS 自訂屬性**（`--token` 預設全層繼承！）
- **不自動繼承（盒模型與定位）**：
  - `margin`、`padding`、`border`、`width`、`height`
  - `background`、`display`、`position`、`z-index`
- **常見例外**：`<button>` 與 `<input>` 預設不繼承字型，須於 reset 層補上 `font: inherit;`

</div>
<div class="card">

### 五大顯式控制關鍵字比較

| 關鍵字 | 重置行為與用途 |
| :--- | :--- |
| `inherit` | 強制繼承父元素計算值（常用於 `input { font: inherit; }`） |
| `initial` | 恢復至 W3C 規格初始值（例：`display` 退回 `inline`！） |
| `unset` | 可繼承屬性走 `inherit`，不可繼承屬性走 `initial` |
| `revert` | 退回至**瀏覽器預設 (UA)** 樣式（保留 `h1` 原本區塊外觀） |
| `revert-layer` | **僅退回前一個 `@layer`**，極利於元件局部撤銷覆寫 |

</div>
</div>
</div>

<!--
當元素未針對某屬性宣告任何樣式規則時，瀏覽器先檢查該屬性是否屬於規格定義之「可繼承屬性」：若是，則沿 DOM 樹向上取父元素之計算值；若否，則採用規格定義之初始值 (Initial Value)。初學者常誤用 initial 試圖還原瀏覽器預設樣式，卻導致 <div> 的 display 變成規格初始值 inline 而破版；正確做法是使用 revert 退回瀏覽器 User-Agent 樣式表，或在採用 Cascade Layers 之架構中以 revert-layer 精準還原至上一個層疊層的設定。
-->

---

## 層疊層級 (<code>@layer</code>)：現代大型專案的樣式秩序

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 標準 5 層宣告與第三方隔離

```css
/* 1. 檔案頂端一次鎖定全局層級順序（越後越高） */
@layer reset, tokens, base, components, utilities;

/* 2. 直接將第三方 CSS 關進底層，杜絕汙染 */
@import url("vendor.css") layer(base);

@layer reset {
  #hero h1 { margin: 0; }      /* (1,0,1) 仍輸給後層 */
}
@layer components {
  h1 { margin-block: 1rem; }   /* (0,0,1) 勝出！ */
}
```

</div>
<div class="card">

### <code>@layer</code> 三大核心行為鐵律

1. **層級優先於特異度**：後宣告層的 `(0,0,1)` 無條件勝過前宣告層的 `(1,2,0)`
2. **未分層樣式永遠最高**：寫在任何 `@layer` 之外的普通規則，高於所有具名層級（利於漸進導入舊專案）
3. **`!important` 層級反轉**：在較早基礎層加 `!important` 會勝過較晚層的 `!important`，用以鎖死關鍵無障礙不變量

- **DevTools 檢視**：Chrome Styles 面板會依 `@layer` 名稱清楚分組顯示覆寫來源

<div class="ui-preview">
<div class="ui-preview-head"><span>🖥️ 層疊優先權階梯圖</span><span>由低 ➔ 高覆寫順序</span></div>
<div style="display:flex;align-items:center;gap:4px;flex-wrap:wrap;font-size:11px;font-weight:700;">
  <span style="background:#f1f5f9;color:#64748b;padding:3px 6px;border-radius:4px;">1. reset</span><span>➔</span>
  <span style="background:#e2e8f0;color:#475569;padding:3px 6px;border-radius:4px;">2. base</span><span>➔</span>
  <span style="background:#ccfbf1;color:#0f766e;padding:3px 6px;border-radius:4px;border:1px solid #0d9488;">3. components 勝!</span><span>➔</span>
  <span style="background:#fef3c7;color:#92400e;padding:3px 6px;border-radius:4px;">4. utilities</span><span>➔</span>
  <span style="background:#fee2e2;color:#991b1b;padding:3px 6px;border-radius:4px;">5. 未分層最高</span>
</div>
</div>

</div>
</div>
</div>

<!--
CSS Cascade Layers 為大型團隊與設計系統提供架構層級的衝突治理工具。過去開發者必須小心翼翼維持選擇器長度，並用繁瑣命名規範（如 BEM）防範外部元件庫或第三方外掛樣式意外覆寫本地樣式。導入 @layer 後，只需在入口樣式表最頂端宣告一層明確的順序清單（如 reset, tokens, base, components, utilities），並利用 @import ... layer(vendor) 將外部框架置於低優先層，之後任何元件層或工具層都能以極低特異度的單一類別穩定覆寫底層預設，徹底消除 !important 權重戰。
-->

---
<!-- header: '隨堂概念核對 (CCQ)' -->

## 概念核對問答 (CCQ 2)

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
    <strong>CCQ 3-2</strong><br>
    層疊層級與特異度<br>
    請思考 60 秒並作答
  </div>
</div>
</div>

<!--
本題測驗學生對 CSS Cascade Level 5 裁決順序之精確認知。選項 A 測試傳統思維誤區（誤以為特異度永遠優先）；選項 C 為對 :where() 語意的錯誤推測；選項 D 誤將 @layer 與原始碼順序混為一談（若兩條規則在同一層內仍會比較特異度，並非拉平所有權重）。正確答案為 B：於一般宣告（無 !important）下，層疊演算法先比較 @layer 順序，由於 components 層宣告於 base 層之後，即便內部使用特異度為 (0,0,0) 的 :where(.btn)，仍無條件勝過 base 層的 #submit.btn。
-->

---
<!-- _class: lead -->
<!-- header: '3.3 單位系統、色彩、字型與設計代幣' -->

# 3.3 單位系統、色彩、字型與設計代幣

### Units, Modern Color Science, Typography & Design Tokens

> 「選對單位確保版面跨裝置縮放不失真，選對色彩空間與 Design Tokens 讓深淺主題切換與無障礙對比度一次到位。」

<!--
本節共七頁，完整建立現代視覺系統底層的四大支柱：跨裝置與元件級長度單位（特別強調 dvh/svh/lvh 與 cqi）、知覺均勻色彩空間 oklch() 與 WCAG 對比度計算、符合閱讀人體工學之網頁字型排版策略、四層級語意設計代幣與 CSS 自訂屬性，以及邊框、陰影、漸層與濾鏡等視覺打磨技術。
-->

---

## 完整 CSS 長度單位分類學 (Units Taxonomy)

<div class="card-deck">
<div class="card">

### 四大類長度單位與現代最佳選用場景

| 類別 | 關鍵單位 | 計算基準 | 最佳使用場景與工程備註 |
| :--- | :--- | :--- | :--- |
| **絕對單位** | `px` | 1 CSS 參考像素（自動對應 DPR） | 細邊框 (`1px`)、陰影位移；**勿鎖死主文字大小** |
| **字型相對** | `rem`, `em`, `ch`, `lh` | `rem` 看根元素 `html`；`em` 看自身/父層；`ch` 看 `0` 字寬 | **全站字級與間距首選 `rem`**；閱讀欄寬用 `65ch` |
| **視口相對** | `vw`, `vh`, **`dvh`/`svh`/`lvh`** | 視窗寬高百分比；`dvh` 動態追蹤網址列 | 手機全屏容器必用 **`100dvh`**，淘汰會被裁切的 `100vh` |
| **容器相對** | **`cqi`**, `cqb` | 最近 `@container` 容器之行內／區塊尺寸 1% | 元件內部字級與內距依自身卡片寬度自動縮放 |

</div>

<div class="callout callout-warn">
<strong>經典陷阱 <code>em</code> 複利膨脹：</strong>多層巢狀清單皆設 <code>font-size: 1.2em</code> 時會連乘放大（1.2 ➔ 1.44 ➔ 1.73）；全站字級與外距請改用 <code>rem</code>，僅在按鈕內距需隨自身字級連動時才用 <code>em</code>。
</div>
</div>

<!--
CSS Values and Units Level 4 大幅擴充了相對單位家族。rem (Root em) 始終參照根元素 <html> 的字級（瀏覽器預設通常為 16px），既避免 em 在巢狀節點中產生指數級複合縮放問題，又能完整尊重使用者在瀏覽器設定中調大預設字體的無障礙需求。針對行動裝置瀏覽器工具列伸縮造成的 100vh 溢位問題，現代規格引入三種精細視口高度：svh (最小穩定視口)、lvh (最大展開視口) 與 dvh (隨網址列即時調整的動態視口)。而 cqi (Container Query Inline) 則讓元件字體能直接隨父容器寬度成比例縮放。
-->

---

## 現代色彩科學：<code>oklch()</code>、<code>color-mix()</code> 與 WCAG 對比度

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 從 HEX / HSL 進化至知覺均勻 <code>oklch()</code>

- **HEX / `rgb()`**：貼近硬體 RGB 通道，人類難以直覺微調明暗
- **`hsl()` 的缺陷**：相同 `L: 50%` 下，黃色看起來遠比藍色亮，無法穩定控管文字對比
- **現代首選 `oklch(L C H)`**：
  - `L` (Lightness 知覺亮度 `0–1`)、`C` (Chroma 彩度)、`H` (Hue 色相 `0–360`)
  - 鎖定 `L` 與 `C`、僅旋轉 `H`，就能產出視覺亮度與對比度完全一致的多組品牌主色！

</div>
<div class="card">

### 動態混色與 WCAG 2.1 AA 對比門檻

```css
:root {
  --brand: oklch(0.58 0.12 182); /* 課程青綠色 */
  /* 自動混出 15% 淺底與 20% 深色懸停態 */
  --brand-soft: color-mix(in oklch, var(--brand) 15%, white);
  --brand-dark: color-mix(in oklch, var(--brand) 80%, black);
}
.icon { stroke: currentColor; } /* 同步文字色 */
```

- **WCAG AA 硬性對比標準**：
  - 一般內文：**≥ 4.5 : 1**
  - 大字標題（≥ 24px 或粗體 ≥ 18.6px）與 UI 邊框：**≥ 3 : 1**

<div class="ui-preview">
<div class="ui-preview-head"><span>🖥️ 實際色彩與對比度渲染成品</span><span>oklch() + color-mix()</span></div>
<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;font-size:11px;text-align:center;font-weight:700;">
  <div style="background:#f0fdfa;color:#134e4a;padding:5px 4px;border-radius:5px;border:1px solid #99f6e4;">15% Soft ✅</div>
  <div style="background:#0d9488;color:#ffffff;padding:5px 4px;border-radius:5px;">--brand ✅</div>
  <div style="background:#0f766e;color:#ffffff;padding:5px 4px;border-radius:5px;">80% Dark ✅</div>
  <div style="background:#ccfbf1;color:#ffffff;padding:5px 4px;border-radius:5px;border:1px solid #fca5a5;">對比不足 ❌</div>
</div>
</div>

</div>
</div>
</div>

<!--
CSS Color Module Level 4 與 Level 5 引入的 OKLCH 色彩空間以人類視覺系統的知覺均勻度為核心設計，修正了 sRGB 與 HSL 中不同色相在相同數值亮度下實際明度落差極大的結構性問題。配合 color-mix(in oklch, ...) 函式，開發者不需手動挑選十個色階表，只需定義單一核心品牌色即可在執行期自動衍生出柔和底色、懸停加深與停用低彩度變體，且可支援廣色域 Display-P3 螢幕。所有文字與背景配對皆須符合 WCAG 2.1 AA 對比度規範（正文 4.5:1、大字與圖示邊框 3:1），可於瀏覽器 DevTools 色彩選擇器直接檢驗。
-->

---

## 網頁字型排版工程 (Web Typography Best Practices)

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 字型堆疊、載入效能與閱讀節奏

```css
@font-face {
  font-family: "Inter";
  src: url("inter-var.woff2") format("woff2");
  font-display: swap; /* 先顯示系統字防白屏 FOIT */
}
body {
  font-family: "Inter", "Noto Sans TC", system-ui, sans-serif;
  line-height: 1.6; /* 無單位數值，各層級依自身字級重算 */
}
```

- **無單位 `line-height`**：若寫成 `24px` 會導致 `h1` 標題繼承固定行高而上下重疊
- **WOFF2 可變字型 (Variable Font)**：單檔涵蓋全部字重，大幅減少 HTTP 請求

</div>
<div class="card">

### 現代閱讀體驗四大精修屬性

```css
article p {
  max-inline-size: 65ch; /* 最佳每行字數 45–75 字元 */
  text-wrap: pretty;     /* 避免段落末行殘留單一孤字 */
}
h1, h2 {
  font-size: clamp(1.5rem, 1rem + 2vw, 2.5rem);
  text-wrap: balance;    /* 多行標題左右字數自動平衡 */
}
```

- **`max-inline-size: 65ch`**：避免寬螢幕單行文字過長導致眼球回掃疲勞
- **`text-wrap: balance` / `pretty`**：零 JS 解決標題斷行難看與段落孤字問題

<div class="ui-preview">
<div class="ui-preview-head"><span>🖥️ 排版前後成品對照</span><span>Normal vs Balance/Pretty</span></div>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:11.5px;">
  <div style="background:#fff5f5;border:1px solid #fecaca;padding:5px 7px;border-radius:5px;line-height:1.15;">
    <strong style="color:#991b1b;">❌ 固定行高+孤字：</strong>行距壓迫難閱讀，標題最後一行孤單剩<strong>字</strong>
  </div>
  <div style="background:#f0fdfa;border:1px solid #99f6e4;padding:5px 7px;border-radius:5px;line-height:1.55;">
    <strong style="color:#0f766e;">✅ line-height: 1.6</strong>：字行呼吸寬裕，標題左右斷行視覺均衡
  </div>
</div>
</div>

</div>
</div>
</div>

<!--
網頁超過八成以上的資訊由文字承載，良好的排版工程同時影響載入速度與閱讀留存率。自訂網路字型應優先採用壓縮率最佳之 WOFF2 格式並設定 font-display: swap，避免字型下載期間瀏覽器隱藏文字造成白屏 (Flash of Invisible Text, FOIT)。行高一律採用無單位倍率（正文約 1.5 至 1.7、大標題約 1.15 至 1.3），使子元素依自身 font-size 重新計算而不產生行距壓迫。配合 65ch 行寬上限、clamp() 流體字級以及 text-wrap: balance 與 pretty，能顯著提升跨裝置排版精緻度。
-->

---

## 設計代幣 (Design Tokens) 四層架構與 CSS 自訂屬性

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 四層級 Design Tokens 實作範例

```css
@layer tokens {
  :root {
    /* 1. Literal (原始色盤) */
    --teal-600: oklch(0.58 0.12 182);
    /* 2. Semantic (語意角色) */
    --color-accent: var(--teal-600);
    /* 3. UI (介面狀態) */
    --focus-ring: 0 0 0 3px var(--color-accent);
    /* 4. Component (元件局部代幣) */
    --btn-bg: var(--color-accent);
  }
}
.btn { background: var(--btn-bg, #0d9488); }
```

</div>
<div class="card">

### 原生自訂屬性 vs. Sass 靜態變數

| 比較構面 | CSS 自訂屬性 (`--var`) | Sass 變數 (`$var`) |
| :--- | :--- | :--- |
| **解析時機** | 瀏覽器執行期 (Runtime) | 建置編譯期 (Compile-time) |
| **回應媒體/容器** | 可在 `@media`、`@container`、`:has()` 即時更新 | 編譯後即寫死，無法動態變化 |
| **DOM 繼承** | 完整參與層疊與局部元件覆寫 | 僅限檔案語彙作用域 |
| **安全回退** | `var(--token, fallback)` 防缺失 | 未定義直接編譯報錯 |

- **為何分四層**：切換深色模式或高對比主題時，只需重寫 **第 2 層 Semantic**，所有元件自動換裝！

</div>
</div>
</div>

<!--
CSS Custom Properties 是建構可擴充設計系統的核心原語。採用「原始色盤 (Literal) ➔ 語意角色 (Semantic) ➔ 介面狀態 (UI) ➔ 元件代幣 (Component)」的四層抽象，可將設計決策與元件結構徹底解耦：元件樣式只引用語意或元件代幣而不寫死色碼，當品牌換色、啟用深色模式或局部區域切換反色主題時，僅須覆寫對應作用域內之語意代幣即可全局連動。與預處理器靜態變數相比，原生自訂屬性活在 DOM 樹中並與 JavaScript 的 getComputedStyle 與 setProperty 無縫互通。
-->

---

## 視覺打磨：邊框、陰影層級、漸層與毛玻璃濾鏡

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 邊框、外輪廓與分層陰影 (Elevation)

- **`border` vs. `outline`**：
  - `border` 佔據盒模型空間，切換粗細會引發排版抖動
  - **`outline` 不佔空間**且支援 `outline-offset`，最宜用於焦點框與懸停強調
- **`border-radius`**：單值圓角或 `9999px` 膠囊按鈕
- **自然多層陰影 (`box-shadow`)**：結合近距接觸陰影 + 遠距柔焦擴散陰影建立立體階層

```css
.card-elevated {
  box-shadow: 0 1px 2px rgb(15 23 42 / 0.06),
              0 10px 24px rgb(15 23 42 / 0.10);
}
```

</div>
<div class="card">

### 漸層、毛玻璃與像素濾鏡

```css
/* 線性漸層 (於 OKLCH 空間過渡不發灰) */
.hero {
  background: linear-gradient(
    135deg in oklch, #f0fdfa, #ccfbf1
  );
}
/* 毛玻璃導覽列 (Glassmorphism) */
.glass-nav {
  background: rgb(255 255 255 / 0.78);
  backdrop-filter: blur(12px);
}
/* 沿透明 PNG/SVG 輪廓投射陰影 */
.logo { filter: drop-shadow(0 4px 8px rgb(0 0 0 / 0.2)); }
```

- **效能留意**：大面積連續動畫化 `backdrop-filter` 會消耗 GPU 繪製預算，宜用於靜態浮層或導覽列

<div class="ui-preview">
<div class="ui-preview-head"><span>🖥️ 四種視覺修飾渲染成品</span><span>Shadow / Gradient / Glass / Outline</span></div>
<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;font-size:11px;text-align:center;">
  <div style="background:#fff;padding:6px 4px;border-radius:6px;box-shadow:0 1px 2px rgba(15,23,42,.08),0 6px 14px rgba(15,23,42,.14);font-weight:700;">多層陰影</div>
  <div style="background:linear-gradient(135deg,#0d9488,#0284c7);color:#fff;padding:6px 4px;border-radius:6px;font-weight:700;">線性漸層</div>
  <div style="background:linear-gradient(45deg,#14b8a6,#f59e0b);padding:3px;border-radius:6px;"><div style="background:rgba(255,255,255,0.72);backdrop-filter:blur(6px);padding:3px;border-radius:4px;font-weight:700;color:#0f172a;">毛玻璃</div></div>
  <div style="background:#fff;padding:6px 4px;border-radius:6px;outline:2px solid #0d9488;outline-offset:2px;font-weight:700;color:#0f766e;">Outline</div>
</div>
</div>

</div>
</div>
</div>

<!--
微調邊框、陰影、漸層與濾鏡能大幅提升介面階層感與視覺品質，同時仍須兼顧版面穩定度與繪製效能。使用 outline 取代 border 製作懸停或焦點提示，可避免元素寬高隨邊框增減而觸發 Layout 重排。現代漸層支援指定插值色彩空間（如 in oklch），能消除傳統 sRGB 漸層在互補色中間出現灰濁色帶的現象。而 filter: drop-shadow() 與 box-shadow 的關鍵差異在於前者依據元素真實透明像素輪廓投射陰影，特別適合不規則形狀之 SVG 圖示與去背圖片。
-->

---
<!-- header: '隨堂概念核對 (CCQ)' -->

## 概念核對問答 (CCQ 3)

<div class="ccq-columns">
<div class="ccq-text">

假設根元素 <code>&lt;html&gt;</code> 預設字級為 <code>16px</code>，某頁面上存在三層巢狀清單 <code>ul &gt; li &gt; ul &gt; li</code>，並套用 <code>ul { font-size: 1.25em; }</code>；此外頁尾操作列固定在全螢幕容器 <code>min-height: 100vh</code> 的最底部。下列敘述何者正確？

- **A.** 第二層 <code>ul</code> 的計算字級為 <code>20px</code>，且 <code>100vh</code> 在手機捲動時會自動扣除網址列高度不裁切頁尾。
- **B.** 第二層 <code>ul</code> 的計算字級複利放大為 <code>25px</code>，且手機應改用 <code>100dvh</code> 以免網址列遮擋頁尾操作列。
- **C.** 第二層 <code>ul</code> 的計算字級鎖定為 <code>16px</code>，因為 <code>em</code> 在巢狀結構下只會參照 <code>&lt;body&gt;</code> 而不受父層影響。
- **D.** 第二層 <code>ul</code> 的計算字級縮減為 <code>12.8px</code>，且手機必須使用 <code>100vw</code> 才能準確鎖定動態螢幕可用高度。

</div>
<div class="ccq-logo">
  <div class="ccq-badge-card">
    <div class="ccq-badge-icon">📏</div>
    <strong>CCQ 3-3</strong><br>
    單位複利與動態視口<br>
    請思考 60 秒並作答
  </div>
</div>
</div>

<!--
本題同時檢驗字型相對單位 em 的複利繼承行為，以及行動裝置視口單位 100vh 與 100dvh 的實務差異。第一層 ul 繼承 html 的 16px 並乘以 1.25 得出 20px；第二層巢狀 ul 繼承外層的 20px 再乘以 1.25 得出 25px（若改用 1.25rem 則兩層皆穩定為 20px）。同時，傳統 100vh 對應行動瀏覽器網址列收起時的最大視口高度，在初始載入網址列展開時會把底部固定操作列推至螢幕下方造成裁切，改用動態視口單位 100dvh 即可即時貼合可視區域。因此正確答案為 B。
-->

---
<!-- _class: lead -->
<!-- header: '3.4 盒模型、顯示模式與定位堆疊' -->

# 3.4 盒模型、顯示模式與定位堆疊

### Box Model, Margin Collapse, Display Modes & Stacking Contexts

> 「每個 HTML 元素在瀏覽器眼中都是一個幾何方盒——理解尺寸基準、外距折疊、定位基準與堆疊上下文，才能根治 90% 的破版與遮擋蟲。」

<!--
本節共八頁，深入剖析瀏覽器排版引擎之幾何與分層基礎。內容包含 CSS 盒模型四層架構與即時互動計算機、區塊流外距折疊三大規則與溢出控制、國際化邏輯屬性、六種主要 display 顯示模式與隱藏元素三法對比、五種 position 定位機制（含 sticky 失效除錯），以及實務最容易踩雷的 z-index 與堆疊上下文 (Stacking Context) 隔離陷阱。
-->

---

## CSS 盒模型四層結構與 <code>box-sizing</code> 計算基準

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

- **預設 `content-box`**：`width` 僅含 Content；加上 `padding` 與 `border` 後實際總寬暴增，易導致破版溢出
- **工程標準 `border-box`**：`width` 包含 Content + Padding + Border，欄位寬度完全可預期

```css
@layer reset {
  *, *::before, *::after {
    box-sizing: border-box;
  }
}
```

- **記憶要點**：`margin` 在兩種模式下都位於外框之外，負責推開相鄰兄弟元素

</div>
</div>
</div>

<!--
瀏覽器排版引擎將每個視覺 DOM 元素建模為由內而外的四層同心矩形：Content、Padding、Border 與 Margin。早期 CSS2 規範將 box-sizing 預設為 content-box，導致宣告 width: 100% 再加上 padding 時必然超過父容器寬度並引發橫向捲軸。現代工程規範一律在 reset 層將所有元素及其偽元素設為 border-box，使宣告寬高直接對應可見邊框外緣，大幅簡化網格與響應式欄位幾何計算。
-->

---

## 互動實驗室：盒模型即時計算機 (content-box vs. border-box)

<div class="web-lab-stage" id="ch03-box-lab">
  <div class="web-lab-toolbar">
    <button type="button" class="web-lab-btn is-active" data-box-mode="border-box">border-box (現代推薦)</button>
    <button type="button" class="web-lab-btn" data-box-mode="content-box">content-box (瀏覽器預設)</button>
    <span class="web-lab-badge" id="box-lab-status-badge">✅ 總寬鎖定 220px（符合宣告寬度）</span>
  </div>
  <div class="web-lab-grid-46">
    <div class="web-lab-panel">
      <h3>盒模型尺寸參數拉桿</h3>
      <div class="web-lab-slider-row">
        <label for="box-sl-w">width</label>
        <input id="box-sl-w" type="range" min="160" max="300" step="2" value="220">
        <span id="box-val-w">220px</span>
      </div>
      <div class="web-lab-slider-row">
        <label for="box-sl-p">padding</label>
        <input id="box-sl-p" type="range" min="0" max="36" step="2" value="20">
        <span id="box-val-p">20px</span>
      </div>
      <div class="web-lab-slider-row">
        <label for="box-sl-b">border</label>
        <input id="box-sl-b" type="range" min="0" max="14" step="1" value="6">
        <span id="box-val-b">6px</span>
      </div>
      <div class="web-lab-slider-row">
        <label for="box-sl-m">margin</label>
        <input id="box-sl-m" type="range" min="0" max="24" step="2" value="12">
        <span id="box-val-m">12px</span>
      </div>
      <div class="callout" style="font-size: 13.5px; padding: 8px 12px; margin-top: auto;">
        <strong>實驗觀察：</strong>切換為 <code>content-box</code> 後拖曳 <code>padding</code> 與 <code>border</code>，觀察總繪製寬度如何膨脹突破 <code>width</code> 並觸發溢出警告。
      </div>
    </div>
    <div class="web-lab-panel">
      <h3>四層盒模型即時渲染與公式計算</h3>
      <div class="box-stage-wrap">
        <div class="box-ref-ruler"><span>0px</span><span>300px 欄位參考線</span></div>
        <div class="box-model-demo" id="box-vis-margin">
          <div class="box-layer-tag">Margin: <span id="box-lbl-m">12px</span></div>
          <div class="box-model-border" id="box-vis-border">
            <div class="box-layer-tag" style="padding: 2px 6px;">Border: <span id="box-lbl-b">6px</span></div>
            <div class="box-model-padding" id="box-vis-padding">
              <div class="box-layer-tag">Padding: <span id="box-lbl-p">20px</span></div>
              <div class="box-model-content" id="box-vis-content">Content: 168px</div>
            </div>
          </div>
        </div>
      </div>
      <div class="web-lab-console" id="box-lab-console">box-sizing: border-box; /* width: 220px, padding: 20px, border: 6px */
content-width = 220 - 40 - 12 = 168px
Total Rendered Box Width = 220px (Locked) | With Margin = 244px</div>
    </div>
  </div>
</div>

<!--
本互動實驗室以即時幾何視覺化驗證 W3C CSS Box Sizing Module Level 3 中兩種尺寸基準演算法之本質差異。在 border-box 模式下，宣告之 width 屬性代表 border box 外緣總寬度，因此內容區寬度由 width 減去左右雙倍 padding 與左右雙倍 border 動態推導，確保總繪製寬度恆等於宣告值而不撐破父欄位；反之在傳統 content-box 模式下，width 僅約束最內層內容區，實際繪製總寬度為 width 加上左右 padding 與左右 border，極易在搭配百分比寬度或固定欄寬時引發橫向溢出。此外，margin 始終位於 border box 之外並計入總佔位空間，但不會套用元素背景色。
-->

---

## 外距折疊 (Margin Collapse) 與溢出控制 (<code>overflow</code>)

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 垂直外距折疊三大經典情境

1. **相鄰上下兄弟**：上段 `margin-bottom: 24px` 遇下段 `margin-top: 16px` ➔ 合併取大值 **`24px`**（非 `40px`）
2. **父子頂底穿透**：父容器無 `border` 與 `padding` 時，首個子元素的 `margin-top` 會穿透凸出到父容器之外！
3. **空區塊自身折疊**：無內容、無高度與內距的空 `<div>`，其上下外距直接合併

- **徹底避開折疊**：改用 **Flex / Grid 容器搭配 `gap`**，或於父容器宣告 `display: flow-root` 建立獨立 BFC

<div class="ui-preview">
<div class="ui-preview-head"><span>🖥️ 垂直外距折疊視覺示意</span><span>24px vs 16px ➔ 合併為 24px</span></div>
<div style="display:flex;flex-direction:column;font-size:11.5px;text-align:center;">
  <div style="background:#dbeafe;border:1px solid #0284c7;padding:3px 6px;border-radius:4px;font-weight:700;color:#0c4a6e;">上段落 Block A (margin-bottom: 24px)</div>
  <div style="background:repeating-linear-gradient(45deg,#fef3c7,#fef3c7 5px,#fde68a 5px,#fde68a 10px);border-inline:1px dashed #d97706;padding:3px;color:#92400e;font-weight:700;">↕ 合併間距 = max(24px, 16px) = 24px</div>
  <div style="background:#ccfbf1;border:1px solid #0d9488;padding:3px 6px;border-radius:4px;font-weight:700;color:#134e4a;">下段落 Block B (margin-top: 16px)</div>
</div>
</div>

</div>
<div class="card">

### 溢出控制屬性與捲動鏈隔離

| `overflow` 值 | 行為與現代差異 |
| :--- | :--- |
| `visible` | 預設值：超出邊界仍照常繪製，可能重疊鄰近文字 |
| `hidden` | 裁切溢出並建立捲動容器（**會破壞 `position: sticky`!**） |
| **`clip`** | 僅視覺裁切、不建立捲動容器（**不破壞 `sticky`**） |
| `auto` | 僅在實際溢出時才顯示捲軸（表格橫向容器首選） |

```css
.modal-body {
  overflow-y: auto;
  overscroll-behavior: contain; /* 防捲到底帶動背景頁 */
}
```

</div>
</div>
</div>

<!--
外距折疊 (Margin Collapse) 僅發生於一般區塊格式化上下文 (Block Formatting Context, BFC) 的垂直方向外距，水平方向從不折疊。該設計原本是為了讓連續文章段落之間維持一致的呼吸空間，但父子外距穿透卻常讓初學者誤以為背景色莫名下移。除了透過父層加上 padding、border 或 display: flow-root 阻斷折疊外，在 Flex 與 Grid 容器內外距折疊規則會完全停用。溢出控制方面，現代 CSS 新增 overflow: clip 可單純裁切視覺溢出而不觸發程式化捲動容器，解決長期以來 overflow: hidden 意外讓內部 sticky 失效的難題。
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

- **書寫方向解耦**：自動適應由左至右 (LTR)、阿拉伯文由右至左 (RTL) 與繁中直排 (`vertical-rl`)
- **語意更簡潔**：`margin-inline: auto` 一行即完成水平置中，不必意外歸零上下 `margin`
- **減少重複宣告**：`padding-inline: 1rem` 取代分開撰寫 `padding-left` 與 `padding-right`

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

## 顯示模式分類 (<code>display</code>) 與三種隱藏方式對比

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 六大核心 <code>display</code> 顯示模式

| 模式 | 外部流動與內部排版行為 |
| :--- | :--- |
| `block` | 獨佔整列、可設寬高與四向外距（`div`, `p`, `section`） |
| `inline` | 隨文字並排；**忽略 `width`/`height` 與上下 `margin`** |
| `inline-block` | 行內並排但可設寬高（適合單行徽章、小按鈕） |
| `flex` | 啟用一維彈性盒排版上下文 |
| `grid` | 啟用二維網格軌道排版上下文 |
| `flow-root` | 建立乾淨 BFC（消除外距穿透與舊浮動塌陷，現代版 clearfix） |

</div>
<div class="card">

### 元素隱藏三法之關鍵差異

| 宣告方式 | 佔據版面空間？ | 可被點擊/聚焦？ | 螢幕報讀器？ |
| :--- | :---: | :---: | :---: |
| `display: none` | ❌ 移除佔位 | ❌ 不可 | ❌ 忽略 |
| `visibility: hidden` | ✅ 保留空白 | ❌ 不可 | ❌ 忽略 |
| `opacity: 0` | ✅ 保留空白 | ⚠️ **仍可點擊！** | ✅ 仍會朗讀 |

- **動畫要訣**：需淡出動畫時常搭配 `opacity: 0; pointer-events: none;`，避免隱形按鈕誤觸
- **純視覺隱藏但保留報讀**：使用標準 `.sr-only` 工具類別

<div class="ui-preview">
<div class="ui-preview-head"><span>🖥️ 三種隱藏方式佔位成品</span><span>1 號、2 號(隱藏)、3 號方盒</span></div>
<div style="display:flex;flex-direction:column;gap:4px;font-size:11px;">
  <div style="display:flex;gap:6px;align-items:center;"><strong style="width:92px;">display:none</strong><span style="background:#0d9488;color:#fff;padding:2px 8px;border-radius:4px;">Box 1</span><span style="background:#0d9488;color:#fff;padding:2px 8px;border-radius:4px;">Box 3 (補位)</span></div>
  <div style="display:flex;gap:6px;align-items:center;"><strong style="width:92px;">visibility:hidden</strong><span style="background:#0d9488;color:#fff;padding:2px 8px;border-radius:4px;">Box 1</span><span style="border:1.5px dashed #cbd5e1;padding:2px 8px;border-radius:4px;color:#cbd5e1;">空白佔位</span><span style="background:#0d9488;color:#fff;padding:2px 8px;border-radius:4px;">Box 3</span></div>
  <div style="display:flex;gap:6px;align-items:center;"><strong style="width:92px;">opacity:0</strong><span style="background:#0d9488;color:#fff;padding:2px 8px;border-radius:4px;">Box 1</span><span style="border:1.5px dashed #fca5a5;padding:2px 8px;border-radius:4px;color:#991b1b;">透明仍可點擊!</span><span style="background:#0d9488;color:#fff;padding:2px 8px;border-radius:4px;">Box 3</span></div>
</div>
</div>

</div>
</div>
</div>

<!--
CSS Display Module Level 3 將 display 語意釐清為外部顯示類型（元素如何參與父層流，如 block 或 inline）與內部顯示類型（子元素如何排列，如 flow、flex 或 grid）。初學者常在 <span> 或 <a> 等行內元素上設定 width 與 margin-top 卻毫無效果，正是因為非置換行內方盒不接受寬高與區塊軸外距。而在隱藏 UI 元件時，三種方式各有不同語意與無障礙後果：display: none 會將節點徹底移出渲染樹與無障礙樹；visibility: hidden 保留幾何位置但隱藏視覺與互動；opacity: 0 則僅將像素透明化，若未搭配 pointer-events: none 或 inert 屬性，使用者仍可能誤點透明按鈕。
-->

---

## CSS 定位模型 (<code>position</code>) 與 <code>sticky</code> 除錯守則

<div class="card-deck">
<div class="two-columns-64">
<div class="card">

### 五種定位模式核心對照

| `position` 值 | 脫離文件流？ | 偏移定位參照點 (Containing Block) |
| :--- | :---: | :--- |
| `static` | ❌ 否（預設） | 忽略 `top/right/bottom/left/z-index` |
| `relative` | ❌ 保留原佔位 | 相對於自身原位偏移；常用作子層 `absolute` 錨點 |
| `absolute` | ✅ 完全脫離 | **最近一個非 `static` 的祖先元素**（否則視口） |
| `fixed` | ✅ 完全脫離 | 瀏覽器視口（除非祖先設了 `transform`/`filter`！） |
| `sticky` | ❌ 滾動達閾值吸附 | 在父容器範圍內黏附於捲動視口指定閾值 |

</div>
<div class="card">

### 為什麼我的 <code>position: sticky</code> 失效了？

```css
.sticky-nav {
  position: sticky;
  inset-block-start: 0; /* 必須指定至少一個閾值！ */
  z-index: 20;
}
```

- **原因 1**：忘記設定 `top` / `inset-block-start` 吸附閾值
- **原因 2（頭號元凶）**：任一祖先設了 `overflow: hidden` 或 `auto`，導致捲動參照被鎖死！請改用 **`overflow: clip`**
- **原因 3**：父容器高度跟自己一樣高，沒有剩餘滑動軌道

<div class="ui-preview">
<div class="ui-preview-head"><span>🖥️ relative + absolute + sticky 視覺架構</span><span>定位參照示意</span></div>
<div style="position:relative;background:#fff;border:1.5px solid #cbd5e1;border-radius:6px;padding:6px 8px;font-size:11.5px;">
  <div style="background:#0d9488;color:#fff;padding:2px 8px;border-radius:4px;font-weight:700;margin-bottom:5px;">📌 sticky 頂欄 (top: 0，外層禁設 overflow: hidden)</div>
  <div style="display:flex;justify-content:space-between;align-items:center;">
    <span style="color:#475569;">父卡片設 <code>position: relative</code></span>
    <span style="background:#fef3c7;border:1px solid #d97706;color:#92400e;padding:1px 7px;border-radius:999px;font-weight:700;font-size:11px;">右上角 absolute 徽章</span>
  </div>
</div>
</div>

</div>
</div>
</div>

<!--
定位系統決定元素相對於正常文件流或特定參照方盒 (Containing Block) 的空間偏移。開發者必須精準辨別 absolute 的定位參照是「最近一個 position 不為 static 的祖先」，而非直接父元素；若欲以父卡片作為右上角徽章的定位基準，只需為父卡片加上 position: relative 而不設定位移。至於 position: sticky 屬於相對定位與固定定位的混合機制，其黏附行為受限於最近捲動祖先容器的邊界：只要路徑上任一外層容器宣告了 overflow: hidden（包含橫向防溢常用寫法），瀏覽器便會認定該外層為捲動容器並使 sticky 失效，現代解法是全面以 overflow: clip 取代純視覺裁切。
-->

---

## <code>z-index</code> 與堆疊上下文 (Stacking Context) 陷阱

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 為什麼 <code>z-index: 9999</code> 依然被蓋住？

- `z-index` **不是全頁統一排名**，而只在所屬的**堆疊上下文 (Stacking Context)** 內部進行比較！
- **比喻**：若父層 A 的 `z-index: 1`、父層 B 的 `z-index: 2`，則 A 內部的 `z-index: 9999` 永遠輸給 B 內部的 `z-index: 1`！
- **何時會悄悄建立新的堆疊上下文？**
  - `position` (非 static) + 非 `auto` 之 `z-index`
  - **`opacity < 1`**、`transform`、`filter`、`backdrop-filter`
  - Flex/Grid 子項加 `z-index`、**`isolation: isolate`**

</div>
<div class="card">

### 現代治理方案：<code>isolation: isolate</code> 與層級表

```css
/* 不必加 position 或 z-index，直接建立乾淨封閉層 */
.card-widget {
  isolation: isolate;
}
/* 於 :root 集中管理全站 z-index 代幣，杜絕 99999 */
:root {
  --z-base: 0;
  --z-sticky: 100;
  --z-dropdown: 200;
  --z-modal: 300;
  --z-toast: 400;
}
```

- **原生捷徑**：原生 `<dialog>` 搭配 `showModal()` 會直接升至瀏覽器 **Top Layer**，無條件高於一切 `z-index`！

<div class="ui-preview">
<div class="ui-preview-head"><span>🖥️ 堆疊上下文階層圖</span><span>父層決定跨組勝負</span></div>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:11px;">
  <div style="background:#f1f5f9;border:1.5px solid #94a3b8;border-radius:6px;padding:5px 7px;">
    <strong>父層 A (z-index: 1)</strong>
    <div style="background:#fee2e2;border:1px solid #dc2626;color:#991b1b;padding:2px 6px;border-radius:4px;margin-top:3px;font-weight:700;">子層 A1 (z: 9999 仍被 B 蓋!)</div>
  </div>
  <div style="background:#ccfbf1;border:2px solid #0d9488;border-radius:6px;padding:5px 7px;">
    <strong>父層 B (z-index: 2) 勝!</strong>
    <div style="background:#0d9488;color:#fff;padding:2px 6px;border-radius:4px;margin-top:3px;font-weight:700;">子層 B1 (z: 1 蓋過 A1)</div>
  </div>
</div>
</div>

</div>
</div>
</div>

<!--
堆疊上下文是 CSS 渲染樹在 Z 軸上的樹狀分組機制，也是大型前端介面中下拉選單或工具提示被卡片遮蔽的常見根因。許多非定位屬性（如 opacity: 0.99、transform: translateZ(0) 或 backdrop-filter: blur(8px)）會隱性建立獨立的堆疊上下文，將內部所有子元素的 z-index 封鎖於該分組之內，使其無法與外部兄弟分組跨層競爭。工程實務上應以語意化設計代幣統一管理少數明確的全站層級常數（100、200、300），在獨立元件外層主動使用 isolation: isolate 防止內部負 z-index 裝飾穿透到頁底，並優先以原生 <dialog> 與 Popover API 運用瀏覽器 Top Layer。
-->

---
<!-- _class: lead -->
<!-- header: '3.5 一維彈性版面：Flexbox 深入實戰' -->

# 3.5 一維彈性版面：Flexbox 深入實戰

### One-Dimensional Flexible Box Layout Mastery

> 「忘記『水平／垂直』的僵化口訣——掌握主軸與交叉軸的 90° 旋轉邏輯與 <code>flex</code> 空間分配演算法，就能輕鬆駕馭所有一維元件。」

<!--
本節共六頁，完整拆解 W3C CSS Flexible Box Layout Module Level 1 之雙軸對齊與彈性空間計算模型。內容涵蓋容器層級屬性與軸向轉換心智模型、互動式 Flexbox 雙軸演練場、Flex 項目伸縮公式與經典 min-width: 0 防撐破除錯技巧、三大高頻實戰版型，以及隨堂概念核對問答。
-->

---

## Flexbox 核心模型：主軸 (Main Axis) 與交叉軸 (Cross Axis)

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Flex 容器 (Container) 關鍵屬性

- **啟用容器**：`display: flex`（或行內 `inline-flex`）
- **決定主軸**：`flex-direction: row | column | row-reverse`
- **自動換行**：`flex-wrap: nowrap | wrap`
- **主軸對齊**：`justify-content` (`flex-start`, `center`, `space-between`, `space-evenly`)
- **交叉軸單列對齊**：`align-items` (`stretch`, `center`, `baseline`)
- **多列整體對齊**：`align-content`（僅在 `flex-wrap: wrap` 產生多列時生效）
- **潔淨間距**：`gap: row-gap col-gap`（零負外距 hack）

</div>
<div class="card">

### 雙軸旋轉視覺對照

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

- **核心心法**：`justify-*` 永遠對齊主軸，`align-*` 永遠對齊交叉軸；切換 `flex-direction` 時兩軸同步旋轉 90°

</div>
</div>
</div>

<!--
Flexible Box Layout 是專為一維軸線（單列或單欄）空間分配與對齊設計的排版模組。宣告 display: flex 後，所有直接子元素成為 Flex Items 沿主軸依序排列。規範中 justify 屬性群始終控管主軸剩餘空間分配，align 屬性群則控管垂直於主軸之交叉軸對齊；切忌將 justify-content 誤記為水平對齊。此外需區分 align-items 與 align-content：前者控制單一列內各項目在交叉軸上的對齊方式，後者則在啟用 flex-wrap: wrap 形成多列時，控制多列軌道群整體在交叉軸上的分佈間距。
-->

---

## 互動實驗室：Flexbox 主軸 (Main Axis) 與交叉軸演練場

<div class="web-lab-stage" id="ch03-flex-lab">
  <div class="web-lab-panel flex-ctrl-panel">
    <div class="flex-ctrl-row">
      <span class="flex-ctrl-label">flex-direction:</span>
      <button type="button" class="web-lab-btn is-active" data-flex-prop="direction" data-flex-val="row">row</button>
      <button type="button" class="web-lab-btn" data-flex-prop="direction" data-flex-val="column">column</button>
    </div>
    <div class="flex-ctrl-row">
      <span class="flex-ctrl-label">justify-content:</span>
      <button type="button" class="web-lab-btn is-active" data-flex-prop="justify" data-flex-val="flex-start">flex-start</button>
      <button type="button" class="web-lab-btn" data-flex-prop="justify" data-flex-val="center">center</button>
      <button type="button" class="web-lab-btn" data-flex-prop="justify" data-flex-val="space-between">space-between</button>
      <button type="button" class="web-lab-btn" data-flex-prop="justify" data-flex-val="space-evenly">space-evenly</button>
    </div>
    <div class="flex-ctrl-row">
      <span class="flex-ctrl-label">align-items:</span>
      <button type="button" class="web-lab-btn is-active" data-flex-prop="align" data-flex-val="stretch">stretch</button>
      <button type="button" class="web-lab-btn" data-flex-prop="align" data-flex-val="flex-start">flex-start</button>
      <button type="button" class="web-lab-btn" data-flex-prop="align" data-flex-val="center">center</button>
      <button type="button" class="web-lab-btn" data-flex-prop="align" data-flex-val="flex-end">flex-end</button>
    </div>
  </div>
  <div class="web-lab-grid-55">
    <div class="web-lab-panel">
      <div class="flex-axis-bar">
        <span class="web-lab-badge" id="flex-axis-main">主軸 Main Axis：➔ 水平 (justify-content)</span>
        <span class="web-lab-badge is-warn" id="flex-axis-cross">交叉軸 Cross Axis：⬇ 垂直 (align-items)</span>
      </div>
      <div class="flex-canvas" id="flex-canvas">
        <div class="flex-item flex-item-1"><span>1</span><small>Short</small></div>
        <div class="flex-item flex-item-2"><span>2</span><small>Medium</small></div>
        <div class="flex-item flex-item-3"><span>3</span><small>Compact</small></div>
        <div class="flex-item flex-item-4"><span>4</span><small>Tall</small></div>
      </div>
    </div>
    <div class="web-lab-panel">
      <h3>即時 CSS 規則與軸向解析</h3>
      <div class="web-lab-console" id="flex-lab-console">.flex-container {
  display: flex;
  flex-direction: row;
  justify-content: flex-start;
  align-items: stretch;
  gap: 10px;
}</div>
      <div class="callout" id="flex-lab-explain" style="font-size: 13.5px; padding: 8px 12px; margin-top: auto;">
        目前主軸為水平方向，justify-content 控制左右剩餘空間分配；align-items: stretch 讓 4 張不同基礎高度的卡片在垂直交叉軸自動拉齊填滿容器。
      </div>
    </div>
  </div>
</div>

<!--
本互動演練場針對 W3C CSS Flexible Box Layout Level 1 之雙軸對齊模型提供動態驗證。實驗中四張卡片刻意設計為相異基礎尺寸，並維持主軸或交叉軸自動尺寸，以清楚區分 align-items: stretch 與 flex-start、center、flex-end 之視覺差異。當 flex-direction 由 row 切換為 column 時，主軸與交叉軸同步順時針旋轉九十度：justify-content 立即改為沿垂直軸分配四張卡片間的自由空間（如 space-between 與 space-evenly 的邊界間距差異），而 align-items 則改為沿水平軸執行拉伸或靠左、置中、靠右對齊，幫助學習者徹底擺脫物理方向之錯誤記憶。
-->

---

## Flex 項目伸縮演算法：<code>flex</code> 縮寫、<code>order</code> 與防溢出守則

<div class="card-deck">
<div class="card">

### <code>flex: &lt;flex-grow&gt; &lt;flex-shrink&gt; &lt;flex-basis&gt;</code> 實戰對照

| 常用縮寫 | 等價展開值 | 空間分配行為與適用情境 |
| :--- | :--- | :--- |
| `flex: 1` | `1 1 0%` | 忽略內容初始寬度，依比例**均分剩餘空間**（等寬導覽分頁） |
| `flex: auto` | `1 1 auto` | 先尊重各自內容寬度，再依比例伸展或壓縮（彈性工具列按鈕） |
| `flex: none` | `0 0 auto` | 嚴格鎖定原始尺寸，**絕不伸展也不壓縮**（頭像、圖示、徽章） |
| `flex: 1 1 260px` | `1 1 260px` | 理想基準寬 `260px`，寬螢幕伸展、窄螢幕搭 `wrap` 自動換行 |

</div>

<div class="two-columns">
<div class="callout callout-warn">
<strong>除錯必知 <code>min-inline-size: 0</code>：</strong>Flex 項目預設最小寬度為 <code>auto</code>（最長未斷單字寬）。欄位內有長網址或 <code>text-overflow: ellipsis</code> 時，必加 <code>min-width: 0</code> 才能正常截斷不撐破！
</div>
<div class="callout">
<strong><code>align-self</code> 與 <code>order</code> 警告：</strong><code>align-self</code> 可覆寫單一項目之交叉軸對齊；<code>order</code> 僅改視覺順序、<strong>不改鍵盤 Tab 與報讀順序</strong>，勿濫用重排表單或導覽！
</div>
</div>
</div>

<!--
Flexbox 空間分配演算法先以 flex-basis 決定每個項目在主軸上的假設初始尺寸，再計算容器正剩餘或負缺口自由空間：有剩餘空間時依 flex-grow 權重按比例分配；空間不足時則以 flex-shrink 乘以基準尺寸加權壓縮。實務上建議一律使用 flex 三值簡寫，避免個別宣告造成意外初始值殘留。另外須高度警覺兩項常見問題：第一，Flex 項目自動最小尺寸 (min-width: auto) 會阻止內含長文字或程式碼塊的欄位縮窄，須補上 min-width: 0；第二，CSS order 與 flex-direction: row-reverse 會讓視覺閱讀順序與 DOM 鍵盤焦點順序脫節，違反 WCAG 1.3.2 語意順序原則。
-->

---

## 經典 Flexbox 三大實戰 UI 版型

<div class="card-deck">
<div class="three-columns">
<div class="card">

### 1. 黏性導覽列 + 麵包屑

```css
.header-inner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1rem;
}
.nav { margin-inline-start: auto; }

.crumb { display: flex; gap: 0.4rem; }
.crumb li + li::before { content: "/"; }
```

<code>auto</code> 外距推開選單；<code>li + li::before</code> 自動補斜線。

<div class="ui-preview">
<div class="ui-preview-head"><span>🖥️ 成品預覽</span><span>Navbar</span></div>
<div style="display:flex;align-items:center;gap:6px;background:#fff;border:1px solid #cbd5e1;border-radius:5px;padding:4px 8px;font-size:11px;">
  <strong style="color:#0f766e;">Logo</strong>
  <span style="margin-inline-start:auto;color:#475569;">首頁 / 課程</span>
</div>
</div>

</div>
<div class="card">

### 2. 完美置中與媒體物件

```css
.hero-center {
  display: flex;
  justify-content: center;
  align-items: center;
}
.media-icon { flex: 0 0 auto; }
.media-body {
  flex: 1;
  min-inline-size: 0;
}
```

圖示鎖定絕不壓扁，右側文字區安全截斷與換行。

<div class="ui-preview">
<div class="ui-preview-head"><span>🖥️ 成品預覽</span><span>Media Object</span></div>
<div style="display:flex;align-items:center;gap:8px;background:#fff;border:1px solid #cbd5e1;border-radius:5px;padding:4px 8px;font-size:11px;">
  <span style="flex:0 0 auto;width:24px;height:24px;border-radius:50%;background:#0d9488;color:#fff;display:inline-flex;align-items:center;justify-content:center;font-weight:700;">JS</span>
  <span style="flex:1;min-inline-size:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#334155;">超長標題安全省略不撐破欄位</span>
</div>
</div>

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

不論摘要字數長短，所有並排卡片按鈕列一律齊底對齊。

<div class="ui-preview">
<div class="ui-preview-head"><span>🖥️ 成品預覽</span><span>Pinned Footer</span></div>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;height:52px;font-size:10.5px;">
  <div style="display:flex;flex-direction:column;background:#fff;border:1px solid #cbd5e1;border-radius:4px;padding:3px 6px;"><span>短文</span><span style="margin-top:auto;background:#0d9488;color:#fff;border-radius:3px;text-align:center;">查看</span></div>
  <div style="display:flex;flex-direction:column;background:#fff;border:1px solid #cbd5e1;border-radius:4px;padding:3px 6px;"><span>多行說明文字…</span><span style="margin-top:auto;background:#0d9488;color:#fff;border-radius:3px;text-align:center;">查看</span></div>
</div>
</div>

</div>
</div>
</div>

<!--
此三種模式涵蓋現代網頁應用中超過八成的一維元件配置需求。模式一展現 Flexbox 中 auto 外距吸收主軸剩餘空間的強大特性，同時結合組合子與偽元素實現零額外標籤的麵包屑分隔符。模式二為經典 Media Object，將圖示設為 flex: 0 0 auto (等同 flex: none) 保護原始比例，主文設為 flex: 1 搭配 min-inline-size: 0 確保長標題能正確折行或省略。模式三利用垂直方向主軸之 margin-block-start: auto，將彈性空白全部推至頁尾上方，使卡片操作列對齊底部基線。
-->

---
<!-- header: '隨堂概念核對 (CCQ)' -->

## 概念核對問答 (CCQ 4)

<div class="ccq-columns">
<div class="ccq-text">

某垂直堆疊卡片容器設定了 <code>display: flex; flex-direction: column; height: 320px;</code>。開發者希望將卡片內部的標題與按鈕「<strong>水平置中</strong>」，並防止內部一條內含超長無空白網址的水平子列撐破容器。請問正確的 CSS 組合為何？

- **A.** 在垂直容器設定 <code>justify-content: center</code> 達成水平置中，並在文字欄加上 <code>flex-shrink: 0</code> 避免網址溢出。
- **B.** 在垂直容器設定 <code>align-items: center</code> 達成水平置中，並在彈性文字欄加上 <code>min-width: 0</code> 解除最小寬度鎖定。
- **C.** 在垂直容器設定 <code>align-content: center</code> 達成水平置中，並在彈性文字欄改設 <code>flex: none</code> 強制壓縮超長網址。
- **D.** 在垂直容器設定 <code>justify-items: center</code> 達成水平置中，並把盒模型切回 <code>content-box</code> 讓瀏覽器自動折斷網址。

</div>
<div class="ccq-logo">
  <div class="ccq-badge-card">
    <div class="ccq-badge-icon">🧭</div>
    <strong>CCQ 3-4</strong><br>
    Flexbox 軸向與防撐破<br>
    請思考 60 秒並作答
  </div>
</div>
</div>

<!--
本題檢測 Flexbox 軸向旋轉認知與經典 min-width: 0 除錯觀念。當 flex-direction 設為 column 時，主軸旋轉為垂直方向（由 justify-content 控制上下分佈），交叉軸旋轉為水平方向（由 align-items 控制左右對齊），因此水平置中必須使用 align-items: center，排除選項 A。選項 C 的 align-content 僅於多列換行生效且 flex: none 會禁止縮小；選項 D 的 justify-items 在 Flexbox 中無效。至於超長無空白網址撐破 Flex 欄位，原因在於 Flex 項目預設 min-width: auto，須加上 min-width: 0（或邏輯屬性 min-inline-size: 0）才能允許縮小與折行或省略。故正確答案為 B。
-->

---
<!-- _class: lead -->
<!-- header: '3.6 二維網格版面：CSS Grid 深入實戰' -->

# 3.6 二維網格版面：CSS Grid 深入實戰

### Two-Dimensional Matrix Layout, Intrinsic Grids & Subgrid

> 「CSS Grid 讓瀏覽器原生擁有二維幾何網格引擎——一行 <code>repeat(auto-fit, minmax(...))</code> 就能取代過去整套 12 欄框架。」

<!--
本節共五頁，系統講授 CSS Grid Layout Level 1 與 Level 2 規範。從網格線、軌道、單元格、fr 分數單位與零 Media Query 內在響應式公式起步，進階至 grid-template-areas 語意化骨架命名與 subgrid 跨卡片對齊技術，最後建立清晰的 Flexbox vs. CSS Grid 工程選型矩陣並透過 CCQ 驗證概念。
-->

---

## CSS Grid 核心模型：軌道、<code>fr</code> 與零斷點響應式網格

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 核心術語與 <code>fr</code> 彈性單位

- **網格線 (Grid Line)**：劃分欄列的編號線（正數自 `1` 起算，`-1` 代表終點線）
- **網格軌道 (Grid Track)**：相鄰兩線之間的單一欄或列
- **單元格 (Cell) 與區域 (Area)**：最小交叉格或由多格組成的矩形區域
- **分數單位 `fr`**：扣除固定軌道與 `gap` 後，依比例瓜分**剩餘可用空間**
- **防撐破公式**：`minmax(0, 1fr)` 可防長程式碼撐寬整欄（因純 `1fr` 等價 `minmax(auto, 1fr)`）

</div>
<div class="card">

### 內在零斷點網格與 <code>auto-fit</code> vs. <code>auto-fill</code>

```css
.project-grid {
  display: grid;
  grid-template-columns: repeat(
    auto-fit,
    minmax(min(260px, 100%), 1fr)
  );
  gap: 1.25rem;
}
```

- **`min(260px, 100%)`**：在極窄視窗（如 240px）也不會產生橫向溢出
- **`auto-fit` vs. `auto-fill`**（當項目數不足一整列時）：
  - **`auto-fit`**：收合空白軌道為 `0px`，讓現有卡片拉寬填滿整列
  - **`auto-fill`**：保留空白軌道佔位，維持既定欄寬不拉扯卡片

<div class="ui-preview">
<div class="ui-preview-head"><span>🖥️ 僅 2 張卡片時的畫面差異</span><span>auto-fit vs auto-fill</span></div>
<div style="display:flex;flex-direction:column;gap:4px;font-size:11px;font-weight:700;text-align:center;">
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px;"><div style="background:#ccfbf1;color:#134e4a;padding:3px;border-radius:4px;border:1px solid #0d9488;">auto-fit #1 (填滿)</div><div style="background:#ccfbf1;color:#134e4a;padding:3px;border-radius:4px;border:1px solid #0d9488;">auto-fit #2 (填滿)</div></div>
  <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:4px;"><div style="background:#dbeafe;color:#1e40af;padding:3px;border-radius:4px;">fill #1</div><div style="background:#dbeafe;color:#1e40af;padding:3px;border-radius:4px;">fill #2</div><div style="border:1px dashed #94a3b8;color:#94a3b8;padding:3px;border-radius:4px;">空軌</div><div style="border:1px dashed #94a3b8;color:#94a3b8;padding:3px;border-radius:4px;">空軌</div></div>
</div>
</div>

</div>
</div>
</div>

<!--
CSS Grid Layout 提供原生的二維欄列同步控管能力。分數單位 fr 永遠先扣除 gap 間距與固定長度軌道後再均分自由空間，徹底免除傳統百分比網格加上間距後超過 100% 破版的計算負擔。須注意單寫 1fr 在規範中等同於 minmax(auto, 1fr)，當儲存格內含長程式碼區塊時仍可能撐寬軌道，改寫為 minmax(0, 1fr) 即可嚴格鎖定欄寬。在內在響應式公式中，auto-fit 與 auto-fill 於卡片塞滿整列時表現相同，唯有在總數少於單列可容納上限（例如寬螢幕僅有 2 張卡片）時顯現差異：auto-fit 會折疊多餘空欄讓卡片均分滿版，auto-fill 則保留空位維持卡片原尺寸。
-->

---

## 顯式跨欄定位、命名區域與 <code>subgrid</code> 跨卡片對齊

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 語意化 <code>grid-template-areas</code> 與跨欄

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
.site-header { grid-area: header; }
.featured    { grid-column: span 2; } /* 橫跨兩欄 */
```

- **極簡置中**：`place-items: center` 一行同時垂直與水平置中（`align-items` + `justify-items` 縮寫）

<div class="ui-preview">
<div class="ui-preview-head"><span>🖥️ grid-template-areas 渲染骨架</span><span>Dashboard</span></div>
<div style="display:grid;grid-template-columns:64px 1fr;gap:4px;font-size:10.5px;font-weight:700;text-align:center;">
  <div style="grid-column:1/-1;background:#134e4a;color:#fff;padding:3px;border-radius:3px;">header (跨兩欄)</div>
  <div style="background:#fef3c7;color:#92400e;padding:6px 2px;border-radius:3px;">sidebar</div>
  <div style="background:#ccfbf1;color:#134e4a;padding:6px;border-radius:3px;">main 主內容區</div>
  <div style="grid-column:1/-1;background:#e2e8f0;color:#334155;padding:3px;border-radius:3px;">footer</div>
</div>
</div>

</div>
<div class="card">

### CSS Grid Level 2 神器：<code>subgrid</code>

```css
.card-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1.25rem;
}
.card {
  display: grid;
  grid-row: span 3; /* 標題、摘要、頁尾各佔一列 */
  grid-template-rows: subgrid; /* 共享父網格列線！ */
}
```

- **解決多年痛點**：即使標題行數不同（1 行 vs. 3 行），**標題底線與摘要起點**仍能跨卡片橫向齊平！

<div class="ui-preview">
<div class="ui-preview-head"><span>🖥️ subgrid 跨卡片齊平成品</span><span>橫向基線對齊</span></div>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;font-size:11px;">
  <div style="background:#fff;border:1px solid #0d9488;border-radius:4px;padding:4px 6px;"><strong style="display:block;border-bottom:1px solid #5eead4;padding-bottom:8px;">單行標題</strong><span style="color:#475569;">摘要從同一線起</span></div>
  <div style="background:#fff;border:1px solid #0d9488;border-radius:4px;padding:4px 6px;"><strong style="display:block;border-bottom:1px solid #5eead4;padding-bottom:2px;">兩行較長標題<br>自動拉齊底線</strong><span style="color:#475569;">摘要從同一線起</span></div>
</div>
</div>

</div>
</div>
</div>

<!--
grid-template-areas 以直覺的二維字串矩陣描繪整頁巨觀骨架，每個具名區域須形成連續矩形，響應式改版時僅須重寫字串矩陣（例如於手機改為單欄垂直堆疊）即可調整全頁配置而無須重算網格線編號。CSS Grid Level 2 引入之 subgrid（現已為全瀏覽器 Baseline 標準）則突破子容器無法繼承父層軌道線的限制：當並排卡片宣告 grid-row: span 3 與 grid-template-rows: subgrid，瀏覽器會統一計算同行所有卡片中最高的標題列與摘要列，讓相鄰元件的各區段維持出版級的跨欄水平基線對齊。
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
| **重疊能力** | 需靠負外距或絕對定位 | 原生支援多元素指定至同一 `grid-area` 疊合 |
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
<!-- header: '隨堂概念核對 (CCQ)' -->

## 概念核對問答 (CCQ 5)

<div class="ccq-columns">
<div class="ccq-text">

一個 <code>1200px</code> 寬的卡片網格目前只渲染了 <strong>2 張</strong>卡片，使用 <code>grid-template-columns: repeat(auto-fill, minmax(260px, 1fr))</code>；同時每張卡片都包含標題、摘要與按鈕，團隊希望同行卡片的「標題底線與摘要起點」皆能跨卡片橫向對齊。下列調整方案何者最精準？

- **A.** 改為 <code>auto-fit</code> 讓 2 張卡片自動撐滿全寬，並讓卡片設 <code>grid-row: span 3; grid-template-rows: subgrid;</code>。
- **B.** 保留 <code>auto-fill</code> 讓 2 張卡片自動撐滿全寬，並改用 <code>display: flex; flex-wrap: wrap;</code> 強制跨卡片對齊標題線。
- **C.** 改為 <code>auto-fit</code> 保留右側兩個空白欄寬，並把每張卡片的 <code>box-sizing</code> 改回 <code>content-box</code> 鎖齊按鈕位置。
- **D.** 改用 <code>minmax(260px, auto)</code> 取消彈性軌道，並為所有卡片加上固定 <code>height: 240px</code> 與 <code>overflow: hidden</code> 齊平標題。

</div>
<div class="ccq-logo">
  <div class="ccq-badge-card">
    <div class="ccq-badge-icon">🧱</div>
    <strong>CCQ 3-5</strong><br>
    auto-fit 與 subgrid<br>
    請思考 60 秒並作答
  </div>
</div>
</div>

<!--
本題同時考察 CSS Grid 中 auto-fit 與 auto-fill 的行為區分，以及 Grid Level 2 subgrid 的實際用途。在 1200px 寬度下，minmax(260px, 1fr) 原本可容納 4 欄；若僅有 2 張卡片，auto-fill 會保留第 3 與第 4 條空白軌道佔位，使兩張卡片只佔據左側半幅寬度；改用 auto-fit 則會將空軌道收合為 0px，讓 2 張卡片自動擴展平分整列寬度。同時，Flexbox 無法跨獨立兄弟卡片同步內部的標題底線與摘要起始線，唯有在卡片上跨佔父層 3 列並宣告 grid-template-rows: subgrid 才能共享父網格列線達成精準跨卡片對齊。故正確答案為 A。
-->

---
<!-- _class: lead -->
<!-- header: '3.7 響應式設計、容器查詢與無障礙動態' -->

# 3.7 響應式設計、容器查詢與無障礙動態

### Mobile-First RWD, Container Queries, Mobile UI & Accessible Motion

> 「響應式設計已從『只看螢幕寬度的頁面級縮放』，全面進化為『元件自主感知容器空間、貼合觸控人體工學與無障礙偏好的現代工程體系』。」

<!--
本節共七頁，涵蓋現代響應式網頁設計完整技術堆疊：行動優先媒體查詢與 Level 4 範圍語法、流體排版 clamp() 與 aspect-ratio、元件級 Container Queries 與即時寬度拉桿模擬器、手機介面五大元件變形與硬性守則、GPU 合成器動畫效能模型，以及原生深色模式與前庭、鍵盤無障礙標準。
-->

---

## 行動優先 RWD、範圍語法、<code>clamp()</code> 與 <code>aspect-ratio</code>

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Mobile-First <code>@media</code> 與新範圍語法

```html
<meta name="viewport"
  content="width=device-width, initial-scale=1.0">
```
```css
/* 基礎：手機單欄（零額外覆寫） */
.page-layout { display: grid; gap: 1.5rem; }

/* Media Queries Level 4 範圍語法（更直覺） */
@media (width >= 60rem) {
  .page-layout {
    grid-template-columns: minmax(0, 1fr) 20rem;
  }
}
```

- **內容驅動斷點**：依版面自然擁擠處設斷點（用 `rem`），而非死背特定手機型號像素

</div>
<div class="card">

### 流體排版 <code>clamp()</code> 與防抖動 <code>aspect-ratio</code>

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

- **無障礙縮放鐵律**：中間動態值須混用 `rem + vw`（勿寫純 `5vw`），保障視障者放大 200% 時文字仍能正常放大 (WCAG 1.4.4)
- **消除 CLS 跳動**：圖片載入前即靠 `aspect-ratio` 預留精準高寬比空間

</div>
</div>
</div>

<!--
行動優先 (Mobile-First) 策略從最受限的窄螢幕開始建構精簡單欄資訊流，再利用遞增式媒體查詢逐步疊加多欄複雜度，不僅減少樣式覆寫量，更強制團隊優先釐清核心內容層級。Media Queries Level 4 引入之數學範圍語法 (如 width >= 60rem 或 40rem <= width < 64rem) 比傳統 min-width/max-width 更具可讀性且不易產生 1px 邊界重疊錯誤。搭配 clamp() 與 aspect-ratio，可在大幅減少斷點數量的同時兼顧 WCAG 文字縮放合規與 Core Web Vitals 的累積版面偏移 (CLS) 最佳化。
-->

---

## 元件級響應式革命：Container Queries (<code>@container</code>)

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 為什麼 <code>@media</code> 無法解決元件複用？

- **視窗盲點**：`@media` 只測量整個瀏覽器視窗寬度，無法分辨同一張卡片目前被擺在**寬主欄**還是**窄側邊欄**
- **舊法技術債**：被迫人工撰寫 `.card--compact`、`.card--wide` 等修飾類別，導致元件與外層頁面緊密耦合
- **新典範**：卡片依據**自身所處父容器寬度**自主決定直排或橫排，隨插即用

</div>
<div class="card">

### <code>@container</code> 兩步驟實作與單位

```css
/* 1. 外層宣告尺寸包含上下文（寬度查詢用 inline-size） */
.card-slot {
  container-type: inline-size;
  container-name: project-card;
}

/* 2. 內部子元件依容器寬度自動變形 */
@container project-card (width >= 30rem) {
  .project-card { flex-direction: row; }
  .card-title   { font-size: clamp(1.1rem, 4cqi, 1.6rem); }
}
```

- **核心限制**：**容器不可查詢自身**（否則引發循環計算），`@container` 樣式必須作用於容器的子孫元素

<div class="ui-preview">
<div class="ui-preview-head"><span>🖥️ 同元件隨容器寬度自動變形</span><span>&lt; 30rem 直排 vs ≥ 30rem 橫排</span></div>
<div style="display:grid;grid-template-columns:1fr 1.6fr;gap:8px;font-size:11px;">
  <div style="background:#fff;border:1px solid #cbd5e1;border-radius:5px;padding:4px 6px;text-align:center;"><div style="background:#ccfbf1;height:14px;border-radius:3px;margin-bottom:3px;"></div><strong>窄側欄直排</strong></div>
  <div style="background:#fff;border:1.5px solid #0d9488;border-radius:5px;padding:4px 6px;display:flex;align-items:center;gap:6px;"><div style="background:#0d9488;width:28px;height:24px;border-radius:3px;flex-shrink:0;"></div><div><strong>寬主欄自動變橫排</strong><br><span style="color:#64748b;">零 JS 修改 class</span></div></div>
</div>
</div>

</div>
</div>
</div>

<!--
CSS Container Queries 自 2023 年成為全瀏覽器 Baseline 標準後，徹底改寫元件化設計系統的響應式架構。在傳統以 @media 為中心的開發流程中，即使頁面處於 1440px 寬螢幕，位於側邊欄的卡片仍僅有約 320px 可用寬度。透過在外層插槽元素宣告 container-type: inline-size，瀏覽器會建立行內尺寸隔離上下文（避免子內容反過來改變容器寬度造成無窮迴圈），讓內層元件能使用 @container 條件與容器相對單位 cqi 獨立調整佈局與字級，達成真正的模組可移植性。
-->

---

## 互動實驗室：CSS Grid 與 @container 寬度拉桿模擬器

<div class="web-lab-stage" id="ch03-rwd-lab">
  <div class="web-lab-toolbar">
    <button type="button" class="web-lab-btn" data-rwd-w="340">📱 340px 手機</button>
    <button type="button" class="web-lab-btn" data-rwd-w="540">📟 540px 側欄/平板</button>
    <button type="button" class="web-lab-btn is-active" data-rwd-w="820">🖥️ 820px 桌機</button>
    <input id="rwd-sl-w" type="range" min="300" max="860" step="10" value="820" style="flex: 1; min-width: 170px; accent-color: #0d9488; cursor: pointer;">
    <span class="web-lab-badge" id="rwd-val-w">820px</span>
  </div>
  <div class="rwd-status-bar">
    <span>容器寬度：<strong id="rwd-stat-w">820px</strong></span>
    <span>目前欄數：<strong id="rwd-stat-cols">3 欄 (Grid auto-fit)</strong></span>
    <span>卡片模式：<strong id="rwd-stat-mode">≥ 700px 三欄水平徽章列</strong></span>
    <span class="web-lab-badge" id="rwd-stat-rule">✅ 規則啟用：Touch ≥ 44px · 100dvh · Zero horizontal overflow</span>
  </div>
  <div class="rwd-viewport-stage">
    <div class="rwd-frame" id="rwd-frame" data-tier="desktop">
      <div class="rwd-frame-bar">
        <span>container-type: inline-size</span>
        <span id="rwd-frame-readout">820px · repeat(auto-fit, minmax(170px, 1fr))</span>
      </div>
      <div class="rwd-grid" id="rwd-grid">
        <div class="rwd-card">
          <div class="rwd-card-head"><span class="rwd-card-title">🎨 Design Tokens</span></div>
          <div class="rwd-card-desc">語意色彩變數與深淺主題即時切換</div>
          <div class="rwd-card-badges"><span class="rwd-pill">CSS3</span><span class="rwd-pill is-blue">@layer</span></div>
        </div>
        <div class="rwd-card">
          <div class="rwd-card-head"><span class="rwd-card-title">📐 Fluid Grid</span></div>
          <div class="rwd-card-desc">零斷點自動計算欄數且防溢出</div>
          <div class="rwd-card-badges"><span class="rwd-pill">auto-fit</span><span class="rwd-pill is-blue">minmax()</span></div>
        </div>
        <div class="rwd-card">
          <div class="rwd-card-head"><span class="rwd-card-title">📱 Mobile RWD</span></div>
          <div class="rwd-card-desc">單手觸控與動態視口安全高度</div>
          <div class="rwd-card-badges"><span class="rwd-pill">100dvh</span><span class="rwd-pill is-blue">Touch ≥ 44px</span></div>
        </div>
      </div>
    </div>
  </div>
  <div class="web-lab-console" id="rwd-lab-console">.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); }
@container (min-width: 700px) { .rwd-card { /* 3-col horizontal badge row + Zero horizontal overflow */ } }</div>
</div>

<!--
本模擬器結合內在響應式網格 (CSS Grid repeat(auto-fit, minmax(170px, 1fr))) 與容器查詢 (@container) 雙層自適應機制。拉動容器寬度拉桿或切換三組裝置預設時，外層網格不依賴任何全域 @media 視窗斷點，直接依據容器可用行內寬度自動收斂為 3 欄、2 欄或 1 欄；同時每張卡片元件依據自身所處容器區間（窄於 480px 採垂直緊湊堆疊、480px 至 699px 採中幅兩欄配置、達 700px 以上展開完整水平徽章列）切換內部視覺密度，並於窄螢幕狀態下即時提示行動端三大工程底線：觸控目標大於等於 44px、採用 100dvh 動態視口高度與零橫向溢出防護。
-->

---

## 手機介面響應式 UI 模式：<code>100dvh</code>、觸控目標與元件適配

<div class="card-deck">
<div class="two-columns-64">
<div class="card">

### 經典 UI 元件之桌機 ➔ 手機變形策略

| UI 元件 | 桌面寬螢幕呈現 | 📱 手機窄螢幕響應式適配 |
| :--- | :--- | :--- |
| **導覽列 (Navbar)** | 頂部水平連結列 | 收折為漢堡抽屜或拇指區**底部導覽列** |
| **麵包屑 (Breadcrumb)** | 完整階層路徑 | 橫向滑動或精簡為「`‹ 返回上一層`」 |
| **手風琴 (Accordion)** | 並排展開區塊 | **折疊次要長文**，摘要列高 `≥ 44px` |
| **對話框 (Modal)** | 畫面中央浮層 | 貼邊滿版或**底部抽屜 (Bottom Sheet)** |
| **資料表 (Table)** | 多欄水平並列 | 外層 `overflow-x: auto` 或轉堆疊卡片 |

</div>
<div class="card">

### 📱 手機端四大 CSS 硬性守則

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
input, select { font-size: 1rem; } /* ≥ 16px */
```

- **觸控人體工學**：按鈕 ≥ `44px × 44px`；輸入框 `≥ 16px` 防 iOS 聚焦自動縮放；不依賴純 `:hover` 藏功能

</div>
</div>
</div>

<!--
行動裝置介面設計不能只是把桌面版面等比縮小，還須兼顧觸控人體工學、視口動態高度與窄螢幕資訊密度。首先，手機瀏覽器上下工具列會隨捲動動態收合，傳統 100vh 容易導致底部行動按鈕遭到遮擋，現代 CSS 應改用動態視口單位 100dvh，並為固定於螢幕下緣的導覽列補上 env(safe-area-inset-bottom) 以避開系統手勢條。其次，依 WCAG 與行動平台人機介面指南，所有可點擊元件之觸控區域至少應達 44px × 44px，且表單輸入欄位字體維持 16px 以上以避免 iOS Safari 自動縮放畫面。最後，導覽列、麵包屑、對話框與資料表皆應依螢幕寬度進行語意不變、呈現變形的響應式適配。
-->

---

## 轉場、2D 變形與 <code>@keyframes</code> 動畫效能模型

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 瀏覽器渲染管線與 GPU 合成優勢

<div class="flow-strip" style="margin: 4px 0 10px 0;">
  <div class="flow-node" style="padding: 8px;"><strong>Layout</strong>重算幾何</div>
  <div class="flow-arrow">➔</div>
  <div class="flow-node" style="padding: 8px;"><strong>Paint</strong>重繪像素</div>
  <div class="flow-arrow">➔</div>
  <div class="flow-node" style="padding: 8px;"><strong>Composite</strong>GPU 合成</div>
</div>

- **高成本屬性（觸發 Layout/Paint）**：動畫化 `width`、`height`、`top`、`left`、`margin` 會阻塞主執行緒造成掉幀
- **60fps 合成屬性**：優先操作 **`transform`** (`translate`, `scale`, `rotate`) 與 **`opacity`**，全程交由 GPU 合成器執行緒處理
- **嚴禁 `transition: all`**：明確列出轉場屬性，避免意外動畫化高成本幾何屬性

</div>
<div class="card">

### 轉場 (<code>transition</code>) 與關鍵影格 (<code>@keyframes</code>)

```css
.card {
  transition: transform 200ms cubic-bezier(0.2, 0.8, 0.2, 1),
              opacity 200ms ease;
}
.card:hover { transform: translateY(-4px); }

@keyframes pulse-dot {
  0%, 100% { transform: scale(1); opacity: 1; }
  50%      { transform: scale(1.18); opacity: 0.65; }
}
.live-dot {
  animation: pulse-dot 1.8s ease-in-out infinite;
}
```

</div>
</div>
</div>

<!--
在瀏覽器關鍵渲染路徑 (Critical Rendering Path) 中，每一影格僅有約 16.6 毫秒（60Hz 螢幕）預算完成樣式計算、Layout 排版、Paint 繪製與 Composite 圖層合成。若於轉場或 @keyframes 動畫中不斷改動 top、width 或 margin，瀏覽器在每一影格都必須於主執行緒重新計算整棵或局部排版樹並重繪像素，極易在手機裝置引發明顯卡頓。相反地，transform 與 opacity 僅作用於已獨立之合成圖層，可直接交由 GPU 硬體執行矩陣變換與透明度混合。同時應避免寫出 transition: all，精準指定轉場屬性既能節省效能，也防止主題切換時產生非預期延遲。
-->

---

## 深色模式 (Dark Mode) 與前庭、鍵盤無障礙標準

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 原生深色模式與系統元件同步

```css
:root {
  color-scheme: light dark;
  --color-bg: #f8fafc;
  --color-surface: #ffffff;
  --color-text: #0f172a;
}

@media (prefers-color-scheme: dark) {
  :root {
    --color-bg: #0b1318;
    --color-surface: #132028;
    --color-text: #f1f5f9;
  }
}
```

- 宣告 **`color-scheme: light dark`** 可讓瀏覽器原生捲軸、日期選擇器與核取方塊自動切換深色外觀

<div class="ui-preview">
<div class="ui-preview-head"><span>🖥️ Light vs Dark 主題雙態成品</span><span>Tokens 連動</span></div>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:11px;">
  <div style="background:#ffffff;color:#0f172a;border:1px solid #cbd5e1;border-radius:5px;padding:5px 8px;"><strong>☀️ Light Mode</strong><br><span style="color:#475569;">表面白 / 文字深藍灰</span></div>
  <div style="background:#132028;color:#f1f5f9;border:1px solid #0d9488;border-radius:5px;padding:5px 8px;"><strong>🌙 Dark Mode</strong><br><span style="color:#94a3b8;">表面深青灰 / 高可讀淺字</span></div>
</div>
</div>

</div>
<div class="card">

### 前庭安全動態與鍵盤焦點規範

```css
/* 僅在使用者未關閉動態時才啟用位移與縮放動畫 */
@media (prefers-reduced-motion: no-preference) {
  .card {
    transition: transform 200ms ease, opacity 200ms ease;
  }
  .card:hover { transform: translateY(-4px); }
}

/* 清晰鍵盤導覽外框，不干擾滑鼠點擊 */
:is(a, button, input, summary):focus-visible {
  outline: 3px solid var(--color-accent);
  outline-offset: 2px;
}
```

- **勿暴力歸零**：應採 `no-preference` 漸進增強位移動畫，保留色彩與背景回饋，**勿用** `0.01ms` 破壞必要狀態轉場

</div>
</div>
</div>

<!--
無障礙設計並非額外附加功能，而是現代 CSS 樣式系統的基本工程底線。在色彩主題上，結合 prefers-color-scheme 媒體查詢、語意 Design Tokens 與 color-scheme: light dark，能讓自訂元件與瀏覽器原生控制項維持一致的深淺對比度。在前庭系統無障礙方面，針對容易因視差捲動或大幅位移產生暈眩的使用者，最佳實務是預設呈現穩定靜態介面，僅在 prefers-reduced-motion: no-preference 條件下啟用空間位移動畫，同時保留柔和的色彩變化以維持互動可感知性。
-->

---
<!-- header: '3.8 CSS 框架光譜、實習與總結' -->

## 3.8 從原生 CSS 到樣式框架：四大典範光譜

<div class="card-deck">

> 🧭 過去必須仰賴 **Bootstrap** 彌補瀏覽器缺乏 Grid 與元件的痛點；現代原生 CSS3 已補足底層能力，學會框架的<strong>設計哲學與選型權衡</strong>遠比死背 class 名稱更重要。

| 典範類型 | 代表工具 | 核心設計哲學 | 優勢與取捨 (Trade-offs) |
| :--- | :--- | :--- | :--- |
| **1. 原生現代 CSS** | CSS3 + Design Tokens | 零依賴，以 `@layer`、Grid、變數維護 | 零打包成本、完全掌控；跨專案需自行建立元件規範 |
| **2. 預設元件庫型** | **Bootstrap**、Bulma、MUI | 開箱即用按鈕、導覽列與 12 欄網格 | 上手極快、適合後台與 MVP；視覺易雷同、深度客製易衝突 |
| **3. Utility-First** | **Tailwind CSS** | 細粒度工具類別組合＋自動清除未用樣式 | **現代業界與 AI 協作主流**；HTML 類別較長，搭元件框架最順 |
| **4. Headless UI** | Radix、Reka、shadcn/ui | 只封裝無障礙鍵盤與狀態，視覺完全自訂 | 兼顧無障礙與品牌一致性；需團隊自理設計系統 |

</div>

<!--
早年（2012 至 2018 年）前端開發高度依賴 Bootstrap，主因在於當時瀏覽器尚未普及 Flexbox、CSS Grid、Custom Properties 與原生 dialog 元素，跨瀏覽器相容性問題亦十分嚴重，因此需要透過 12 欄 float 網格與 jQuery 外掛維持一致性。隨著現代 CSS Baseline 規格全面到位，資工系學習重點已從背誦特定樣式表類別名稱，轉向理解四種樣式工程典範背後的抽象層級與維護成本取捨：原生 CSS 提供最低執行期開銷；Bootstrap 類元件庫以預定義樣式換取原型速度；Tailwind CSS 以原子化設計代幣加上編譯期 Tree-Shaking 避免樣式膨脹與命名衝突；Headless UI 則進一步將行為無障礙與視覺呈現解耦。
-->

---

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

<div class="ui-preview" style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:2px;padding:7px 14px;">
  <div><strong>🖥️ 上方兩段程式碼之統一畫面成品：</strong><span style="font-size:14px;font-weight:700;color:#134e4a;margin-left:6px;">課程公告</span> — <span style="color:#64748b;">本週實習已上線</span></div>
  <span style="background:#0d9488;color:#fff;padding:4px 12px;border-radius:6px;font-weight:700;font-size:12.5px;white-space:nowrap;">前往查看</span>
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

## 概念核對問答 (CCQ 6)

<div class="ccq-columns">
<div class="ccq-text">

團隊開發一張可複用的 <code>.project-card</code> 元件，需要同時放進「寬版主內容區（改為左右橫排）」與「狹窄側邊欄（維持上下直排）」，且桌面螢幕寬度始終為 <code>1440px</code>。下列哪一項現代 CSS 架構方案最為恰當？

- **A.** 使用 <code>@media (width &gt;= 64rem)</code> 偵測桌面寬度，即可讓主區與側邊欄卡片各自自動切換正確排版。
- **B.** 在 <code>.project-card</code> 本身加上 <code>container-type: inline-size</code>，再於 <code>@container</code> 內直接改變 <code>.project-card</code> 方向。
- **C.** 以獨立容器外層設定 <code>container-type: inline-size</code>，再由 <code>@container (width &gt;= 30rem)</code> 切換內部卡片為橫排。
- **D.** 停用 <code>border-box</code> 並將卡片 <code>flex-direction</code> 綁定 <code>dvh</code> 視口單位，即可依據所在欄位比例自動換向。

</div>
<div class="ccq-logo">
  <div class="ccq-badge-card">
    <div class="ccq-badge-icon">🧩</div>
    <strong>CCQ 3-6</strong><br>
    元件級容器查詢<br>
    請思考 60 秒並作答
  </div>
</div>
</div>

<!--
本題檢驗 Container Queries 的核心設計動機與實作限制。選項 A 忽略主區與側邊欄位於同一個 1440px 視窗下，@media 無法區分容器可用寬度；選項 B 觸犯容器查詢最常見之實作錯誤：元素不可查詢自身尺寸（會造成無窮佈局循環），必須由父層容器承擔 container-type 並讓子孫元素套用 @container 樣式；選項 D 將盒模型設定、視口高度單位與版面方向混淆。正確答案為 C，外層包覆容器提供尺寸查詢上下文，內部卡片元件即可完全獨立於視窗寬度運作。
-->

---
<!-- header: '課堂討論與重構挑戰' -->

## 課堂討論：遺留 CSS 樣式表架構重構挑戰

<div class="discussion-columns">
<div class="discussion-text">

<strong>情境：</strong>某舊版系網的卡片區與手機殼層使用以下 CSS，造成行動裝置破版、底部操作列被遮擋、深色模式難以擴充且覆寫樣式被迫猛加 <code>!important</code>：

```css
.app-shell { height: 100vh; overflow: hidden; }
#content div.cards .card-box {
  float: left; width: 33.33%; padding: 20px;
  border: 1px solid #ccc; background: #ffffff !important;
  transition: all 0.4s;
}
```

<strong>請與鄰座同學討論（5 分鐘），提出 4 項現代 CSS3 重構策略：</strong>

1. 如何消除 `float` 破版、`width: 33.33% + padding` 溢出與 `100vh` / `overflow: hidden` 陷阱？
2. 如何壓平 `(1,2,1)` 高特異度選擇器並導入 `@layer` 與四層 Design Tokens？
3. 如何改寫 `transition: all` 以兼顧 GPU 60fps 效能與 `prefers-reduced-motion`？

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
此課堂討論整合全章之反模式診斷與現代化重構能力。引導學生逐項辨識範例中的核心技術債：(1) 預設 content-box 下 33.33% 寬度加上 20px padding 與 1px border 必然超過 100% 導致第三張卡片掉行，應改用 border-box 與 CSS Grid repeat(auto-fit, minmax(min(260px, 100%), 1fr)) 搭配 gap；(2) .app-shell 的 height: 100vh 與 overflow: hidden 會造成手機網址列裁切並破壞內部 position: sticky，應改用 min-height: 100dvh 與 overflow-x: clip；(3) #content div.cards .card-box 特異度高達 (1,2,1) 又混用 !important，應拆為扁平類別 .project-card 並納入 @layer components，色彩改用語意 Design Tokens；(4) transition: all 應收斂至僅於 prefers-reduced-motion: no-preference 條件下對 transform 與 opacity 進行 GPU 合成轉場。
-->

---
<!-- header: 'Lab 03 實作預覽' -->

## Lab 03 實戰預覽：零 JS 現代 CSS3 展示平台與 AI 健檢

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 實習專案：FCU IECS Showcase

- **零 JavaScript 架構**：純 HTML5 + 現代 CSS3 完成完整互動介面
- **6 層 `@layer`**：`reset, tokens, base, layout, components, utilities`
- **純 CSS 狀態驅動**：以 `:has(:checked)` 實作分類篩選、精選開關與三態深淺主題切換
- **雙區元件複用**：同一張 `.project-card` 在焦點區自動橫排、在網格與側邊欄自動直排

</div>
<div class="card">

### 實習手冊與 Antigravity 規範協作

- 📘 **Lab 03 實習手冊**：<br>[開啟 Lab 03 逐步實作指南](../../lab.html?file=LabDemo/u03_css/lab03_modern_css.md)
- 🚀 **線上互動展示**：<br>[檢視純 CSS3 作品展示平台 Demo](../../LabDemo/u03_css/demo/index.html)
- 🤖 **Antigravity AI 實戰整合**：
  - 建立 `.agents/rules/mobile-rwd.md` 強制 `100dvh`、`44px` 觸控目標與零 `!important`
  - 調用 `rwd-audit` Skill 同步健檢桌機 (`1280px`) 與手機 (`375px`) 版面

</div>
</div>
</div>

<!--
Lab 03 讓學生親手打造一個零 JavaScript 的完整現代網頁介面，驗證純 CSS3 即可勝任過去高度依賴腳本的版面切換、主題控制與基礎資料篩選。實作過程同時結合現代開發者工具 (DevTools) 除錯與 AI 輔助工程規範：學生除須檢視 Grid/Flexbox 疊加層、Cascade Layer 權重與 Rendering 面板模擬 prefers-color-scheme 和 prefers-reduced-motion 外，更將手機 RWD 硬性守則編碼為 Antigravity 專案規則檔 (.agents/rules/mobile-rwd.md)，並執行 rwd-audit 自訂 Skill 自動審查桌機與手機雙視口版面品質。
-->

---
<!-- header: '參考解答與本章總結' -->

## CCQ 參考解答 (1/2：CCQ 1 – CCQ 3)

<div class="card-deck">
<div class="card">

### 前半部隨堂測驗解答與重點解析

- **CCQ 1 答案：B（`section > p:nth-of-type(2)` 命中 `#p3`；`h2 + p` 命中 `#p1`）**
  - `#p2` 包在 `<div class="box">` 內非直接子代，因此 `<section>` 直接子代中的第 2 個 `<p>` 是 `#p3`；`+` 只選緊鄰下一個兄弟，故只命中 `#p1`。
- **CCQ 2 答案：B（套用 `teal`）**
  - 在無 `!important` 時，`@layer` 宣告順序優先於選擇器特異度；`components` 晚於 `base`，故零權重 `:where(.btn)` 仍勝過 `(1,1,0)` 的 `#submit.btn`。
- **CCQ 3 答案：B（複利放大為 `25px`；手機改用 `100dvh`）**
  - `em` 隨巢狀層級連乘：`16px × 1.25 × 1.25 = 25px`（建議改用 `rem`）；`100dvh` 動態追蹤行動瀏覽器網址列伸縮，防止頁尾按鈕被裁切。

</div>
</div>

<!--
本頁彙整前三題隨堂概念核對問答之標準解答與核心觀念：CCQ 1 鞏固 DOM 階層組合子與結構偽類之精確匹配邏輯；CCQ 2 驗證 Cascade Level 5 管線中層疊層級優先於特異度的關鍵法則；CCQ 3 強調字型單位複利陷阱與行動端動態視口高度 100dvh 的必要替換。
-->

---

## CCQ 參考解答 (2/2：CCQ 4 – CCQ 6) 與本章核心總結

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 後半部隨堂測驗解答

- **CCQ 4 答案：B（`align-items: center` + `min-width: 0`）**
  - `flex-direction: column` 時交叉軸轉為水平方向；Flex 項目必加 `min-width: 0` 才能解除最小內容寬鎖定防溢出。
- **CCQ 5 答案：A（`auto-fit` + `subgrid`）**
  - `auto-fit` 收合空軌道讓 2 張卡片撐滿寬度；`grid-template-rows: subgrid` 共享父列線使相鄰卡片區塊齊平。
- **CCQ 6 答案：C（外層容器 + `@container`）**
  - 容器無法查詢自身寬度，須由外層宣告 `container-type: inline-size` 再交由內部卡片回應。

</div>
<div class="card">

### Ch03 現代 CSS3 工程檢查清單

- 善用七大類選擇器、`@layer` 與 `:where()` 徹底告別 `!important`
- 以 `border-box`、邏輯屬性、`rem`/`dvh`、`oklch()` 與 Design Tokens 奠基
- 遠離 `overflow: hidden` 破壞 `sticky` 與隱性堆疊上下文陷阱
- **Grid 管二維大局（搭 `subgrid`）、Flexbox 管一維細節**，統一用 `gap`
- 結合 Mobile-First、`clamp()`、`@container`、GPU 合成動畫與無障礙標準

</div>
</div>
</div>

<!--
本頁收斂後半部三題 CCQ 解答與全章五大工程核心支柱：第一，將選擇器與層疊視為嚴謹的查詢與架構治理系統；第二，以現代單位、OKLCH 色彩科學、邏輯屬性與四層語意代幣建立跨裝置與跨主題基礎；第三，精準掌控盒模型、定位與堆疊上下文消除版面異常；第四，清晰分工 CSS Grid 與 Flexbox 並善用 subgrid 與容器查詢實現高複用元件；第五，內建 GPU 合成效能、深色模式、鍵盤焦點與減少動態偏好的無障礙品質。下一章將進入現代 JavaScript，結合 DOM 事件與資料流賦予介面完整互動邏輯。
-->

<style>
#ch03-selector-lab .web-lab-btn {
  padding: 4px 10px;
  font-size: 12.5px;
  font-family: 'Fira Code', monospace;
}
#ch03-selector-lab .sel-dom-tree {
  background: #f8fafc;
  border: 1.5px dashed #94a3b8;
  border-radius: 8px;
  padding: 8px 10px;
  display: flex;
  flex-direction: column;
  gap: 5px;
  font-size: 12.5px;
  line-height: 1.35;
}
#ch03-selector-lab .sel-node {
  background: #ffffff;
  border: 1.5px solid #cbd5e1;
  border-radius: 6px;
  padding: 4px 8px;
  color: #334155;
  transition: all 0.16s ease;
}
#ch03-selector-lab .sel-children {
  margin-top: 5px;
  padding-left: 12px;
  border-left: 2px solid #cbd5e1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
#ch03-selector-lab .sel-inline-node {
  display: inline-block;
  background: #f1f5f9;
  border: 1.5px solid #cbd5e1;
  border-radius: 5px;
  padding: 1px 7px;
  margin-left: 4px;
  font-family: 'Fira Code', monospace;
  font-size: 11.5px;
  font-weight: 600;
  color: #334155;
  transition: all 0.16s ease;
}
#ch03-selector-lab .sel-ul-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px;
}
#ch03-selector-lab .sel-chk-label {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  font-size: 12px;
  font-weight: 600;
  color: #1e293b;
}
#ch03-selector-lab .sel-chk-label input {
  accent-color: #0d9488;
  cursor: pointer;
}
#ch03-selector-lab .is-matched {
  background: #ccfbf1 !important;
  border-color: #0d9488 !important;
  color: #134e4a !important;
  box-shadow: 0 0 0 2px rgba(13, 148, 136, 0.28);
  font-weight: 700;
}
#ch03-selector-lab .sel-meta-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
}
#ch03-selector-lab .sel-spec-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}
#ch03-selector-lab .sel-spec-box {
  background: #f0fdfa;
  border: 1.5px solid #99f6e4;
  border-radius: 8px;
  padding: 6px 8px;
  text-align: center;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
#ch03-selector-lab .sel-spec-box small {
  font-size: 11px;
  font-weight: 700;
  color: #0f766e;
}
#ch03-selector-lab .sel-spec-box strong {
  font-family: 'Fira Code', monospace;
  font-size: 22px;
  line-height: 1.1;
  color: #134e4a;
}
#ch03-box-lab .box-stage-wrap {
  background: #f8fafc;
  border: 1.5px dashed #94a3b8;
  border-radius: 8px;
  padding: 10px 12px;
  min-height: 205px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  overflow: hidden;
  box-sizing: border-box;
}
#ch03-box-lab .box-ref-ruler {
  width: 300px;
  border-bottom: 2px solid #94a3b8;
  display: flex;
  justify-content: space-between;
  font-size: 11px;
  font-family: 'Fira Code', monospace;
  font-weight: 700;
  color: #64748b;
  padding-bottom: 2px;
}
#ch03-box-lab .box-model-demo {
  transition: padding 0.12s ease;
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  max-width: 100%;
  box-sizing: border-box;
}
#ch03-box-lab .box-model-border {
  box-sizing: border-box;
  margin-top: 4px;
  padding: 0;
  transition: width 0.12s ease, border-width 0.12s ease;
  display: flex;
  flex-direction: column;
  align-items: stretch;
}
#ch03-box-lab .box-model-padding {
  box-sizing: border-box;
  margin-top: 0;
  width: 100%;
  transition: padding 0.12s ease;
  display: flex;
  flex-direction: column;
  align-items: stretch;
}
#ch03-box-lab .box-model-content {
  box-sizing: border-box;
  margin-top: 4px;
  padding: 8px 6px;
  font-size: 12.5px;
  line-height: 1.3;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
#ch03-box-lab .box-layer-tag {
  font-size: 11px;
  font-weight: 700;
  line-height: 1.2;
}
#ch03-flex-lab .flex-ctrl-panel {
  padding: 10px 14px;
  gap: 7px;
}
#ch03-flex-lab .flex-ctrl-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 7px;
}
#ch03-flex-lab .flex-ctrl-label {
  min-width: 132px;
  font-family: 'Fira Code', monospace;
  font-size: 13px;
  font-weight: 700;
  color: #134e4a;
}
#ch03-flex-lab .web-lab-btn {
  padding: 4px 11px;
  font-size: 13px;
  font-family: 'Fira Code', monospace;
}
#ch03-flex-lab .flex-axis-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 4px;
}
#ch03-flex-lab .flex-canvas {
  display: flex;
  flex-direction: row;
  justify-content: flex-start;
  align-items: stretch;
  gap: 10px;
  height: 230px;
  padding: 12px;
  background: #f8fafc;
  border: 2px dashed #0d9488;
  border-radius: 10px;
  box-sizing: border-box;
  overflow: hidden;
  transition: all 0.18s ease;
}
#ch03-flex-lab .flex-item {
  border-radius: 8px;
  color: #ffffff;
  font-weight: 700;
  font-size: 14px;
  padding: 8px 14px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  box-shadow: 0 3px 8px rgba(15, 23, 42, 0.14);
  box-sizing: border-box;
  transition: all 0.18s ease;
}
#ch03-flex-lab .flex-item small {
  font-size: 11px;
  font-weight: 600;
  opacity: 0.9;
}
#ch03-flex-lab .flex-item-1 { background: #0d9488; min-width: 86px; min-height: 50px; }
#ch03-flex-lab .flex-item-2 { background: #0284c7; min-width: 100px; min-height: 82px; }
#ch03-flex-lab .flex-item-3 { background: #0f766e; min-width: 90px; min-height: 62px; }
#ch03-flex-lab .flex-item-4 { background: #0369a1; min-width: 106px; min-height: 102px; }
#ch03-flex-lab .flex-canvas.is-col .flex-item {
  flex-direction: row;
  gap: 8px;
  padding: 4px 12px;
  min-height: 36px;
}
#ch03-flex-lab .flex-canvas.is-col .flex-item-1 { min-width: 110px; }
#ch03-flex-lab .flex-canvas.is-col .flex-item-2 { min-width: 175px; }
#ch03-flex-lab .flex-canvas.is-col .flex-item-3 { min-width: 135px; }
#ch03-flex-lab .flex-canvas.is-col .flex-item-4 { min-width: 215px; }
#ch03-rwd-lab .rwd-status-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  background: #ffffff;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  padding: 7px 12px;
  font-size: 13px;
  color: #334155;
}
#ch03-rwd-lab .rwd-viewport-stage {
  background: #f8fafc;
  border: 1.5px dashed #94a3b8;
  border-radius: 10px;
  padding: 10px 12px;
  display: flex;
  flex-direction: column;
  align-items: center;
  box-sizing: border-box;
}
#ch03-rwd-lab .rwd-frame {
  width: 820px;
  max-width: 100%;
  background: #ffffff;
  border: 2px solid #0d9488;
  border-radius: 10px;
  padding: 10px 12px;
  box-shadow: 0 5px 16px rgba(15, 23, 42, 0.08);
  box-sizing: border-box;
  transition: width 0.1s ease;
}
#ch03-rwd-lab .rwd-frame-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-family: 'Fira Code', monospace;
  font-size: 11.5px;
  font-weight: 700;
  color: #0f766e;
  border-bottom: 1px solid #e2e8f0;
  padding-bottom: 5px;
  margin-bottom: 8px;
}
#ch03-rwd-lab .rwd-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
  gap: 8px;
  width: 100%;
  box-sizing: border-box;
}
#ch03-rwd-lab .rwd-card {
  background: #f0fdfa;
  border: 1.5px solid #99f6e4;
  border-left: 4px solid #0d9488;
  border-radius: 8px;
  padding: 8px 10px;
  display: flex;
  flex-direction: column;
  gap: 5px;
  box-sizing: border-box;
  transition: all 0.15s ease;
}
#ch03-rwd-lab .rwd-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}
#ch03-rwd-lab .rwd-card-title {
  font-size: 13.5px;
  font-weight: 700;
  color: #134e4a;
}
#ch03-rwd-lab .rwd-card-desc {
  font-size: 12px;
  color: #475569;
  line-height: 1.3;
}
#ch03-rwd-lab .rwd-card-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  align-items: center;
}
#ch03-rwd-lab .rwd-pill {
  font-family: 'Fira Code', monospace;
  font-size: 11px;
  font-weight: 700;
  padding: 2px 7px;
  border-radius: 999px;
  background: #ccfbf1;
  color: #0f766e;
}
#ch03-rwd-lab .rwd-pill.is-blue {
  background: #e0f2fe;
  color: #0369a1;
}
#ch03-rwd-lab .rwd-frame[data-tier="mobile"] .rwd-card {
  background: #fffbeb;
  border-color: #fde68a;
  border-left-color: #d97706;
  padding: 6px 10px;
  gap: 3px;
}
#ch03-rwd-lab .rwd-frame[data-tier="mobile"] .rwd-card-badges {
  justify-content: space-between;
}
#ch03-rwd-lab .rwd-frame[data-tier="tablet"] .rwd-card {
  background: #eff6ff;
  border-color: #bfdbfe;
  border-left-color: #0284c7;
}
#ch03-rwd-lab .rwd-frame[data-tier="desktop"] .rwd-card-badges {
  border-top: 1px dashed #99f6e4;
  padding-top: 5px;
}
</style>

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

    initCh03Labs(isEn);
  }

  function stopMarpEvents(el) {
    ['click', 'mousedown', 'pointerdown', 'touchstart', 'keydown'].forEach(function(evt) {
      el.addEventListener(evt, function(e) { e.stopPropagation(); });
    });
  }

  function initCh03Labs(isEn) {
    /* Lab 0: CSS Selector Matcher & Specificity Inspector */
    var selLab = document.getElementById('ch03-selector-lab');
    if (selLab && selLab.dataset.labBound !== 'true') {
      selLab.dataset.labBound = 'true';
      var selIdx = 0;
      var selBtns = selLab.querySelectorAll('[data-sel-idx]');
      var selChk = document.getElementById('sel-live-chk');
      var selNodes = selLab.querySelectorAll('[data-node]');
      var catBadge = document.getElementById('sel-cat-badge');
      var cntBadge = document.getElementById('sel-count-badge');
      var specA = document.getElementById('sel-spec-a');
      var specB = document.getElementById('sel-spec-b');
      var specC = document.getElementById('sel-spec-c');
      var selConsole = document.getElementById('sel-lab-console');
      var selExplain = document.getElementById('sel-lab-explain');

      var selPresets = [
        {
          sel: 'article > p',
          spec: [0, 0, 2],
          nodes: function() { return ['p1']; },
          catTw: '第 2 類：組合選擇器 (Direct Child)',
          catEn: 'Cat 2: Combinator (Direct Child)',
          logTw: 'Matched: <p> 直接子段 #1（排除 <div.note> 內的孫段 #2）',
          logEn: 'Matched: direct child <p> #1 (excludes nested <p> #2 inside div.note)',
          expTw: '直接子代組合子 > 僅比對 <article> 下一層的直接 <p>，組合子本身權重為 0，故特異度為 (0, 0, 2)。',
          expEn: 'The direct child combinator > matches only immediate <p> children of <article>; combinators add 0 specificity, giving (0, 0, 2).'
        },
        {
          sel: 'h3 + p',
          spec: [0, 0, 2],
          nodes: function() { return ['p1']; },
          catTw: '第 2 類：組合選擇器 (Next-Sibling)',
          catEn: 'Cat 2: Combinator (Next-Sibling)',
          logTw: 'Matched: 緊接於 <h3> 後方的同層兄弟 <p> #1',
          logEn: 'Matched: immediate sibling <p> #1 right after <h3>',
          expTw: '相鄰兄弟運算子 + 只命中緊跟在 <h3> 之後的單一同層節點，常用於縮減標題後首段間距。',
          expEn: 'The next-sibling combinator + matches only the single sibling immediately following <h3>, ideal for tight lead-paragraph spacing.'
        },
        {
          sel: 'a[href$=".pdf"]',
          spec: [0, 1, 1],
          nodes: function() { return ['a-pdf']; },
          catTw: '第 3 類：屬性選擇器 (Suffix $=)',
          catEn: 'Cat 3: Attribute Selector (Suffix $=)',
          logTw: 'Matched: <a href="ch03.pdf">（排除 https://fcu.edu.tw）',
          logEn: 'Matched: <a href="ch03.pdf"> (skips https://fcu.edu.tw)',
          expTw: '字尾比對 $= 鎖定以 .pdf 結尾的連結；屬性選擇器計入 B 欄，加上元素 a 計入 C 欄，總計 (0, 1, 1)。',
          expEn: 'Suffix matcher $= targets href values ending in .pdf; attributes score in column B and element a in column C, totaling (0, 1, 1).'
        },
        {
          sel: 'li:nth-child(even)',
          spec: [0, 1, 1],
          nodes: function() { return ['li2', 'li4']; },
          catTw: '第 5 類：結構偽類 (:nth-child)',
          catEn: 'Cat 5: Structural Pseudo-Class',
          logTw: 'Matched: li#2 與 li#4（偶數序號 2n，自 1 起算）',
          logEn: 'Matched: li#2 and li#4 (1-based even positions 2n)',
          expTw: '結構偽類 :nth-child(even) 等同 2n，於索引 1 起算下命中第 2 與第 4 項，常搭配斑馬條紋。',
          expEn: ':nth-child(even) equals 2n on 1-based child indices, matching items #2 and #4 for zebra striping or grid rhythms.'
        },
        {
          sel: 'li:not(:last-child)',
          spec: [0, 1, 1],
          nodes: function() { return ['li1', 'li2', 'li3']; },
          catTw: '第 7 類：否定功能偽類 (:not)',
          catEn: 'Cat 7: Functional Negation (:not)',
          logTw: 'Matched: li#1, li#2, li#3（自動排除最後一項 li#4）',
          logEn: 'Matched: li#1, li#2, li#3 (excludes final li#4)',
          expTw: ':not() 本身不加分，採內部 :last-child 的 (0,1,0) 加上 li 得 (0,1,1)；免去先加底線再覆寫清掉末項的冗餘寫法。',
          expEn: ':not() adopts the specificity of its argument :last-child (0,1,0) plus li -> (0,1,1), avoiding extra override rules on the last item.'
        },
        {
          sel: 'label:has(:checked)',
          spec: [0, 1, 1],
          nodes: function(chk) { return chk ? ['label-wrap'] : []; },
          catTw: '第 7 類：父層關係選擇器 (:has)',
          catEn: 'Cat 7: Relational Parent Selector (:has)',
          logTw: 'Matched: 依核取方塊狀態即時切換 <label>（試著取消勾選！）',
          logEn: 'Matched: live-tracks <label> state (toggle the checkbox!)',
          expTw: ':has(:checked) 讓父層 <label> 依內部勾選框狀態變色，實現零 JS 互動；點擊左側勾選框即可看到即時重算。',
          expEn: ':has(:checked) styles the parent <label> from its descendant input state without JavaScript—toggle the checkbox to see it react live.'
        },
        {
          sel: ':where(.card) p',
          spec: [0, 0, 1],
          nodes: function() { return ['p1', 'p2']; },
          catTw: '第 7 類：零權重群組 (:where)',
          catEn: 'Cat 7: Zero-Specificity (:where)',
          logTw: 'Matched: .card 內所有後代 <p> #1 與 #2，但 .card 權重歸零！',
          logEn: 'Matched: all descendant <p> #1 & #2 in .card with zero class weight!',
          expTw: ':where(.card) 強制將類別權重壓為 (0,0,0)，只剩元素 p 貢獻 (0,0,1)，是最安全的元件預設樣式寫法。',
          expEn: ':where(.card) zeros out the class weight to (0,0,0), leaving only element p at (0,0,1) for effortlessly overridable base styles.'
        },
        {
          sel: '#nav .link:hover',
          spec: [1, 2, 0],
          nodes: function() { return ['nav-link']; },
          catTw: '第 1+4 類：ID + Class + 互動偽類',
          catEn: 'Cat 1+4: ID + Class + User-Action',
          logTw: 'Matched: <nav#nav> 內的 <a.link>（滑鼠懸停狀態）',
          logEn: 'Matched: <a.link> inside <nav#nav> (on pointer hover)',
          expTw: 'ID (#nav) 計 A=1，類別 (.link) 與偽類 (:hover) 計 B=2，高達 (1,2,0)；實務上應移除 #nav 保持低權重。',
          expEn: 'ID (#nav) scores A=1 while .link and :hover score B=2, yielding (1,2,0). In production, drop #nav to keep overrides simple.'
        }
      ];

      function renderSelLab() {
        var p = selPresets[selIdx];
        var isChecked = selChk ? selChk.checked : true;
        var matched = p.nodes(isChecked);
        selNodes.forEach(function(n) {
          n.classList.toggle('is-matched', matched.indexOf(n.dataset.node) !== -1);
        });
        specA.textContent = String(p.spec[0]);
        specB.textContent = String(p.spec[1]);
        specC.textContent = String(p.spec[2]);
        catBadge.textContent = isEn ? p.catEn : p.catTw;
        cntBadge.textContent = isEn
          ? ('Matched ' + matched.length + (matched.length === 1 ? ' node' : ' nodes'))
          : ('命中 ' + matched.length + ' 個節點');
        var tuple = '(' + p.spec[0] + ', ' + p.spec[1] + ', ' + p.spec[2] + ')';
        selConsole.textContent =
          p.sel + ' { /* Specificity: ' + tuple + ' */ }\n' +
          (isEn ? p.logEn : p.logTw);
        selExplain.textContent = isEn ? p.expEn : p.expTw;
      }

      selBtns.forEach(function(btn) {
        stopMarpEvents(btn);
        btn.addEventListener('click', function() {
          selIdx = parseInt(btn.dataset.selIdx, 10) || 0;
          selBtns.forEach(function(b) { b.classList.toggle('is-active', b === btn); });
          renderSelLab();
        });
      });
      if (selChk) {
        stopMarpEvents(selChk);
        if (selChk.parentElement) stopMarpEvents(selChk.parentElement);
        selChk.addEventListener('change', renderSelLab);
      }
      renderSelLab();
    }

    /* Lab A: Live Box Model Calculator */
    var boxLab = document.getElementById('ch03-box-lab');
    if (boxLab && boxLab.dataset.labBound !== 'true') {
      boxLab.dataset.labBound = 'true';
      var boxMode = 'border-box';
      var slW = document.getElementById('box-sl-w');
      var slP = document.getElementById('box-sl-p');
      var slB = document.getElementById('box-sl-b');
      var slM = document.getElementById('box-sl-m');
      var valW = document.getElementById('box-val-w');
      var valP = document.getElementById('box-val-p');
      var valB = document.getElementById('box-val-b');
      var valM = document.getElementById('box-val-m');
      var visM = document.getElementById('box-vis-margin');
      var visB = document.getElementById('box-vis-border');
      var visP = document.getElementById('box-vis-padding');
      var visC = document.getElementById('box-vis-content');
      var lblM = document.getElementById('box-lbl-m');
      var lblB = document.getElementById('box-lbl-b');
      var lblP = document.getElementById('box-lbl-p');
      var badge = document.getElementById('box-lab-status-badge');
      var boxConsole = document.getElementById('box-lab-console');
      var modeBtns = boxLab.querySelectorAll('[data-box-mode]');

      function renderBoxLab() {
        var w = parseInt(slW.value, 10);
        var p = parseInt(slP.value, 10);
        var b = parseInt(slB.value, 10);
        var m = parseInt(slM.value, 10);
        valW.textContent = w + 'px';
        valP.textContent = p + 'px';
        valB.textContent = b + 'px';
        valM.textContent = m + 'px';
        lblM.textContent = m + 'px';
        lblB.textContent = b + 'px';
        lblP.textContent = p + 'px';

        var contentW = boxMode === 'border-box' ? Math.max(0, w - 2 * p - 2 * b) : w;
        var totalW = boxMode === 'border-box' ? w : (w + 2 * p + 2 * b);
        var withMarginW = totalW + 2 * m;
        var extra = totalW - w;

        var vPadM = Math.min(14, Math.max(4, Math.round(m * 0.45)));
        visM.style.padding = vPadM + 'px ' + m + 'px';
        visB.style.width = totalW + 'px';
        visB.style.borderWidth = b + 'px';
        visB.style.outline = b === 0 ? '1px dashed #ea580c' : 'none';
        var vPadP = Math.min(16, Math.max(4, Math.round(p * 0.42)));
        visP.style.padding = vPadP + 'px ' + p + 'px';
        visC.textContent = 'Content: ' + contentW + 'px';

        badge.classList.remove('is-danger', 'is-warn');
        if (boxMode === 'border-box') {
          badge.textContent = isEn
            ? ('✅ Total Width Locked at ' + totalW + 'px (Predictable)')
            : ('✅ 總寬鎖定 ' + totalW + 'px（符合宣告寬度）');
          boxConsole.textContent =
            'box-sizing: border-box; /* width: ' + w + 'px, padding: ' + p + 'px, border: ' + b + 'px */\n' +
            'content-width = ' + w + ' - ' + (2 * p) + ' - ' + (2 * b) + ' = ' + contentW + 'px\n' +
            'Total Rendered Box Width = ' + totalW + 'px (Locked) | With Margin = ' + withMarginW + 'px';
        } else {
          if (extra > 0) {
            badge.classList.add('is-danger');
            badge.textContent = isEn
              ? ('⚠️ Overflow! Total = ' + totalW + 'px (+' + extra + 'px past width)')
              : ('⚠️ 寬度膨脹至 ' + totalW + 'px（超出宣告 width +' + extra + 'px）');
          } else {
            badge.classList.add('is-warn');
            badge.textContent = isEn
              ? ('ℹ️ Total = ' + totalW + 'px (padding & border are 0)')
              : ('ℹ️ 總寬 ' + totalW + 'px（目前 padding 與 border 皆為 0）');
          }
          boxConsole.textContent =
            'box-sizing: content-box; /* width: ' + w + 'px, padding: ' + p + 'px, border: ' + b + 'px */\n' +
            'content-width = ' + contentW + 'px\n' +
            'Total Rendered Box Width = ' + w + ' + ' + (2 * p) + ' + ' + (2 * b) + ' = ' + totalW + 'px (+' + extra + 'px!) | With Margin = ' + withMarginW + 'px';
        }
      }

      modeBtns.forEach(function(btn) {
        stopMarpEvents(btn);
        btn.addEventListener('click', function() {
          boxMode = btn.dataset.boxMode;
          modeBtns.forEach(function(b) { b.classList.toggle('is-active', b === btn); });
          renderBoxLab();
        });
      });
      [slW, slP, slB, slM].forEach(function(sl) {
        stopMarpEvents(sl);
        sl.addEventListener('input', renderBoxLab);
      });
      renderBoxLab();
    }

    /* Lab B: Flexbox Main Axis & Cross Axis Playground */
    var flexLab = document.getElementById('ch03-flex-lab');
    if (flexLab && flexLab.dataset.labBound !== 'true') {
      flexLab.dataset.labBound = 'true';
      var flexState = { direction: 'row', justify: 'flex-start', align: 'stretch' };
      var canvas = document.getElementById('flex-canvas');
      var mainBadge = document.getElementById('flex-axis-main');
      var crossBadge = document.getElementById('flex-axis-cross');
      var flexConsole = document.getElementById('flex-lab-console');
      var flexExplain = document.getElementById('flex-lab-explain');
      var flexBtns = flexLab.querySelectorAll('[data-flex-prop]');

      function renderFlexLab() {
        var isCol = flexState.direction === 'column';
        canvas.style.flexDirection = flexState.direction;
        canvas.style.justifyContent = flexState.justify;
        canvas.style.alignItems = flexState.align;
        canvas.classList.toggle('is-col', isCol);

        mainBadge.textContent = isCol
          ? (isEn ? 'Main Axis: ⬇ Vertical (justify-content)' : '主軸 Main Axis：⬇ 垂直 (justify-content)')
          : (isEn ? 'Main Axis: ➔ Horizontal (justify-content)' : '主軸 Main Axis：➔ 水平 (justify-content)');
        crossBadge.textContent = isCol
          ? (isEn ? 'Cross Axis: ➔ Horizontal (align-items)' : '交叉軸 Cross Axis：➔ 水平 (align-items)')
          : (isEn ? 'Cross Axis: ⬇ Vertical (align-items)' : '交叉軸 Cross Axis：⬇ 垂直 (align-items)');

        flexConsole.textContent =
          '.flex-container {\n' +
          '  display: flex;\n' +
          '  flex-direction: ' + flexState.direction + ';\n' +
          '  justify-content: ' + flexState.justify + ';\n' +
          '  align-items: ' + flexState.align + ';\n' +
          '  gap: 10px;\n' +
          '}';

        if (isEn) {
          flexExplain.textContent = isCol
            ? ('Main axis rotated to Vertical: justify-content (' + flexState.justify + ') distributes vertical free space, while align-items (' + flexState.align + ') aligns all 4 cards horizontally.')
            : ('Main axis is Horizontal: justify-content (' + flexState.justify + ') distributes horizontal free space, while align-items (' + flexState.align + ') aligns cards vertically across varying heights.');
        } else {
          flexExplain.textContent = isCol
            ? ('主軸已旋轉 90° 為垂直方向：justify-content (' + flexState.justify + ') 改為控制上下空間分配，align-items (' + flexState.align + ') 則負責水平交叉軸之拉伸或對齊。')
            : ('目前主軸為水平方向：justify-content (' + flexState.justify + ') 控制左右剩餘空間分配，align-items (' + flexState.align + ') 控制 4 張不同高度卡片之垂直對齊方式。');
        }
      }

      flexBtns.forEach(function(btn) {
        stopMarpEvents(btn);
        btn.addEventListener('click', function() {
          var prop = btn.dataset.flexProp;
          var val = btn.dataset.flexVal;
          flexState[prop] = val;
          flexLab.querySelectorAll('[data-flex-prop="' + prop + '"]').forEach(function(b) {
            b.classList.toggle('is-active', b === btn);
          });
          renderFlexLab();
        });
      });
      renderFlexLab();
    }

    /* Lab C: CSS Grid & @container Width Resizer */
    var rwdLab = document.getElementById('ch03-rwd-lab');
    if (rwdLab && rwdLab.dataset.labBound !== 'true') {
      rwdLab.dataset.labBound = 'true';
      var rwdSlider = document.getElementById('rwd-sl-w');
      var rwdVal = document.getElementById('rwd-val-w');
      var rwdFrame = document.getElementById('rwd-frame');
      var rwdFrameReadout = document.getElementById('rwd-frame-readout');
      var statW = document.getElementById('rwd-stat-w');
      var statCols = document.getElementById('rwd-stat-cols');
      var statMode = document.getElementById('rwd-stat-mode');
      var statRule = document.getElementById('rwd-stat-rule');
      var rwdConsole = document.getElementById('rwd-lab-console');
      var presetBtns = rwdLab.querySelectorAll('[data-rwd-w]');

      function renderRwdLab(w) {
        rwdSlider.value = String(w);
        rwdVal.textContent = w + 'px';
        statW.textContent = w + 'px';
        rwdFrame.style.width = w + 'px';
        rwdFrameReadout.textContent = w + 'px · repeat(auto-fit, minmax(170px, 1fr))';

        var innerW = Math.max(0, w - 28);
        var cols = innerW >= 526 ? 3 : (innerW >= 348 ? 2 : 1);
        var tier = w < 480 ? 'mobile' : (w < 700 ? 'tablet' : 'desktop');
        rwdFrame.dataset.tier = tier;

        presetBtns.forEach(function(btn) {
          btn.classList.toggle('is-active', parseInt(btn.dataset.rwdW, 10) === w);
        });

        statCols.textContent = isEn
          ? (cols + (cols === 1 ? ' Column' : ' Columns') + ' (Grid auto-fit)')
          : (cols + ' 欄 (Grid auto-fit)');

        statRule.classList.remove('is-warn');
        if (tier === 'mobile') {
          statMode.textContent = isEn ? '< 480px Vertical Stacked' : '< 480px 垂直堆疊卡片';
          statRule.classList.add('is-warn');
          statRule.textContent = isEn
            ? '📱 Mobile Rules: Touch ≥ 44px · 100dvh · Zero horizontal overflow'
            : '📱 手機規則啟動：Touch ≥ 44px · 100dvh · Zero horizontal overflow';
          rwdConsole.textContent =
            '.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); } /* -> ' + cols + ' col */\n' +
            '@container (max-width: 479px) { .card { flex-direction: column; } .touch-btn { min-height: 44px; } } /* 100dvh */';
        } else if (tier === 'tablet') {
          statMode.textContent = isEn ? '480–699px Compact 2-Col' : '480–699px 緊湊雙欄配置';
          statRule.textContent = isEn
            ? '📟 Mid Container: Touch ≥ 44px · 100dvh · Zero horizontal overflow'
            : '📟 中幅容器適配：Touch ≥ 44px · 100dvh · Zero horizontal overflow';
          rwdConsole.textContent =
            '.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); } /* -> ' + cols + ' cols */\n' +
            '@container (min-width: 480px) and (max-width: 699px) { .card { /* compact 2-col density */ } }';
        } else {
          statMode.textContent = isEn ? '≥ 700px 3-Col Horizontal Badges' : '≥ 700px 三欄水平徽章列';
          statRule.textContent = isEn
            ? '✅ Wide Guardrails: Touch ≥ 44px · 100dvh · Zero horizontal overflow'
            : '✅ 規則啟用：Touch ≥ 44px · 100dvh · Zero horizontal overflow';
          rwdConsole.textContent =
            '.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); } /* -> ' + cols + ' cols */\n' +
            '@container (min-width: 700px) { .card-badges { border-top: 1px dashed #99f6e4; /* horizontal row */ } }';
        }
      }

      presetBtns.forEach(function(btn) {
        stopMarpEvents(btn);
        btn.addEventListener('click', function() {
          renderRwdLab(parseInt(btn.dataset.rwdW, 10));
        });
      });
      stopMarpEvents(rwdSlider);
      rwdSlider.addEventListener('input', function() {
        renderRwdLab(parseInt(rwdSlider.value, 10));
      });
      renderRwdLab(820);
    }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initWebSlides);
  } else {
    initWebSlides();
  }
  setTimeout(initWebSlides, 400);
})();
</script>
