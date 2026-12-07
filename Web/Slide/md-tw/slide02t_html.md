---
marp: true
theme: web-theme
_class: lead
paginate: true
html: true
header: '網頁程式設計 (Web) | Ch02 HTML5'
footer: '[nlh·teach](https://nlhsueh.github.io/teach/) · [網頁程式設計 (Web)](../../index.html) <span class="footer-nav-group"><a class="footer-ch-nav" href="slide01t_intro.html" title="上一章：Ch01 導論" aria-label="上一章：Ch01 導論">‹</a><a class="footer-ch-nav" href="slide03t_css.html" title="下一章：Ch03 CSS3" aria-label="下一章：Ch03 CSS3">›</a></span>'
---

# Ch02 語意化 HTML5 與現代文件結構
### Semantic HTML5 & Modern Document Architecture

薛念林 教授 · 逢甲大學資訊工程學系

> 「HTML 不是用來『畫出長相』的排版工具，而是用來向瀏覽器、搜尋引擎與輔助科技宣告『資訊意義』的結構化契約。」

<!--
本章定位為現代網頁前端架構的結構基石，對應大學資訊工程系 4 至 6 小時之深度課程。從 WHATWG HTML Living Standard 的規範精神出發，HTML 負責描述文件的語意階層（Document Semantics）與互動契約，視覺呈現交由 CSS，行為邏輯交由 JavaScript。在實務工程中，良好的 HTML5 結構不僅能確保瀏覽器以標準模式解析並建構一致的 DOM 樹，更能原生提供鍵盤導覽、無障礙樹（Accessibility Tree）對映、搜尋引擎語意理解、資源載入優先權控制、約束表單驗證以及原生覆蓋層（Top Layer）能力，大幅減少對第三方 JavaScript 套件與手寫 ARIA 屬性的依賴。
-->

---
<!-- _class: outline-slide -->
<!-- header: 'Ch02 本章導讀' -->

## 📌 本章重點導讀 (Chapter Outline)

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 文件基礎、地標與媒體系統

- [**2.1 文件骨架、中繼資料與 DOM 樹**](#3)：Doctype、`<head>` SEO/OG、腳本載入策略、空元素與布林屬性、內容模型、DOM 樹 SVG、CCQ 1
- [**2.2 語意地標、標題與文本微語意**](#11)：告別 `div`-soup、八大地標、決策流程圖、無障礙樹互動實驗室、`h1`–`h6`、行內微語意與技術分組、CCQ 2
- [**2.3 連結、清單、表格與響應式媒體**](#20)：URL 型態、`<a>` vs `<button>`、清單與麵包屑、複雜表格、CWV 影像與 `<picture>`、影音與 `<iframe>`、CCQ 3

</div>
<div class="card">

### 現代表單、原生互動與實作驗證

- [**2.4 現代 HTML5 表單與驗證系統**](#31)：`<form>` 屬性、輸入型別總表、選擇控制項、行動鍵盤三重奏、`<meter>`/`<progress>`、約束驗證、安全邊界、互動模擬器、CCQ 4
- [**2.5 原生互動疊層、焦點與無障礙**](#41)：`<dialog>`、`[popover]`、`<details>` 手風琴、決策矩陣、原生互動沙盒、`inert` 焦點管理、WAI-ARIA 原則、CCQ 5
- [**2.6 綜合演練、Lab 02 與參考解答**](#50)：6 大缺陷配對健檢、FCU 研討會 Lab 02 實作預告、AI 與 Antigravity 規範實戰、CCQ 1–5 詳解

</div>
</div>
</div>

<!--
本章 54 頁教材依循「由底層文件模型至高階互動元件」的系統化脈絡，完整涵蓋現代前端開發所需的 HTML5 結構知識。2.1 節建立標準解析、Head 中繼資料、腳本非同步載入與 DOM 樹建構模型；2.2 節深入語意地標、文件標題大綱與行內微語意；2.3 節完整探討超連結安全、清單與麵包屑、無障礙資料表格、Core Web Vitals 響應式影像與影音嵌入；2.4 節剖析表單傳輸協定、行動輸入三重奏、約束驗證 API 與前後端安全邊界；2.5 節實戰現代 HTML Living Standard 原生互動元件（Dialog、Popover、Exclusive Details、inert）與 WAI-ARIA 第一法則；2.6 節以配對健檢、Lab 02 與 AI 規則實務收束。全章穿插 3 座互動實驗室與 5 題概念核對問答（CCQ）。
-->

---
<!-- _class: lead -->
<!-- header: '2.1 文件骨架、中繼資料與 DOM 樹' -->

# 2.1 HTML5 文件骨架、Head 中繼資料與 DOM 樹
### Document Skeleton, Metadata, Resource Loading & DOM Parsing

> 理解瀏覽器如何從位元組流解析出標準 DOM 樹，是避免版面異常、亂碼與渲染阻塞的第一步。

<!--
本節從瀏覽器底層解析視角出發，系統說明 HTML5 文件的最基礎結構：為何精簡的 `<!DOCTYPE html>` 能決定盒模型與排版行為、`<head>` 中的中繼資料如何服務搜尋引擎與社群分享、`<script>` 的 `defer`/`async`/`module` 屬性如何直接影響首屏渲染效能，以及元素語法、布林屬性、七大內容模型與 DOM 樹狀結構的精確定義。
-->

---
<!-- header: '2.1 文件骨架、中繼資料與 DOM 樹' -->

## 2.1 標準 HTML5 骨架、Doctype、語系與字元編碼

<div class="card-deck">
<div class="two-columns-64">
<div class="card">

### 標準 HTML5 最小完整骨架

```html
<!DOCTYPE html>
<html lang="zh-Hant">
<head>
  <meta charset="utf-8">
  <meta name="viewport"
        content="width=device-width, initial-scale=1.0">
  <title>逢甲校園科技研討會 | FCU Symposium</title>
</head>
<body>
  <main>
    <h1>歡迎參加年度科技研討會</h1>
  </main>
</body>
</html>
```

</div>
<div class="card">

### 四大關鍵宣告的底層機制

- <code>&lt;!DOCTYPE html&gt;</code>：強制切換至<strong>標準模式（Standards Mode）</strong>；遺漏會退回怪異模式（Quirks Mode），導致舊式盒模型與表格字體繼承錯亂
- <code>lang="zh-Hant"</code>：依 BCP 47 宣告語系，決定螢幕閱讀器語音引擎、瀏覽器翻譯、中文字型回退與 CSS <code>hyphens</code> 斷字
- <code>&lt;meta charset="utf-8"&gt;</code>：須置於 <code>&lt;head&gt;</code> 前 <strong>1024 位元組</strong>內，避免中文亂碼與瀏覽器中斷重解析
- <code>viewport</code>：讓行動裝置依裝置邏輯寬度排版；<strong>嚴禁</strong>加上 <code>user-scalable=no</code> 或 <code>maximum-scale=1</code> 鎖死縮放

</div>
</div>
</div>

<!--
在 HTML5 規範中，DOCTYPE 不再引用冗長的 SGML DTD 網址，極簡的 `<!DOCTYPE html>`（不區分大小寫）唯一作用就是作為瀏覽器排版引擎的模式開關：啟用「無怪異模式（No-Quirks / Standards Mode）」。若省略 DOCTYPE 或在其前誤插空白註解（舊 IE），瀏覽器會落入相容 1990 年代舊網頁的 Quirks Mode，造成 `box-sizing`、行內圖片基線間隙與百分比高度計算出現嚴重偏差。`lang` 屬性採用 BCP 47 標準標籤（繁體中文為 `zh-Hant` 或 `zh-Hant-TW`，英文為 `en`），段落中若夾雜外文專有名詞亦可於局部元素加註 `lang="en"` 讓螢幕閱讀器精準切換發音。`<meta charset="utf-8">` 必須放在 `<title>` 之前，確保標題中的中文字元不會亂碼。封鎖縮放的 `user-scalable=no` 直接違反 WCAG 2.1 準則 1.4.4（文字縮放），影響低視力使用者閱讀。
-->

---
<!-- header: '2.1 文件骨架、中繼資料與 DOM 樹' -->

## 2.1 `<head>` 中繼資料深度解析：SEO、社群卡片與圖示

<div class="card-deck">
<div class="two-columns-64">
<div class="card">

### 生產級 `<head>` 中繼資料範例

```html
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>議程總覽 — 2026 逢甲校園科技研討會</title>
  <meta name="description"
        content="逢甲資工年度科技研討會，聚焦現代 Web 與 AI 工程實務。">
  <link rel="canonical" href="https://symposium.fcu.edu.tw/agenda">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <meta property="og:title" content="2026 逢甲校園科技研討會">
  <meta property="og:description" content="立即查看完整議程與報名資訊">
  <meta property="og:image" content="https://symposium.fcu.edu.tw/og.png">
  <meta property="og:type" content="website">
</head>
```

</div>
<div class="card">

### 各類 Metadata 的工程角色

- **`<title>`**：顯示於分頁、書籤與搜尋結果標題，螢幕閱讀器載入頁面時**第一個朗讀**；採「頁面名 — 網站名」格式（≤ 60 字元）
- **`meta[name="description"]`**：搜尋引擎結果頁（SERP）摘要來源，建議 120–155 字元且每頁唯一
- **`link[rel="canonical"]`**：指定唯一標準網址，防止含 `?utm_source=` 參數的網址造成 SEO 權重分散
- **Open Graph (`og:*`)**：控制貼上至 LINE、Facebook、Slack、Discord 時的預覽縮圖與卡片標題
- **Favicon**：現代優先提供向量 `favicon.svg` 搭配 `apple-touch-icon` 備援

</div>
</div>
</div>

<!--
`<head>` 區塊雖然不直接繪製於可視視口（Viewport），卻主導了網頁在搜尋引擎、社群通訊軟體、瀏覽器分頁與行動主畫面上的身份識別。`<title>` 是 WCAG 2.4.2（頁面標題）的核心要求，單頁應用（SPA）切換路由時亦須動態更新 `document.title`。`<meta name="description">` 雖非直接排名權重因子，但高相關度的摘要能顯著提升點擊率（CTR）。`<link rel="canonical">` 在電商篩選頁與行銷追蹤網址（UTM parameters）上極為關鍵，能明確告知爬蟲多個 URL 指向同一份正規內容。Open Graph 協定（由 Meta 提出並被 LINE、Slack、LinkedIn 與 Discord 廣泛支援）要求 `og:image` 必須使用完整的絕對 HTTPS URL，並建議採用 1200×630 的 1.91:1 比例避免縮圖裁切。
-->

---
<!-- header: '2.1 文件骨架、中繼資料與 DOM 樹' -->

## 2.1 `<head>` 資源載入策略：CSS、`<script>`、`defer`、`async` 與 `module`

<div class="card-deck">
<div class="flow-strip">
  <div class="flow-node"><strong>傳統 &lt;script&gt;</strong>暫停解析 ➔ 下載 ➔ 執行 ➔ 續解</div>
  <div class="flow-arrow">vs</div>
  <div class="flow-node"><strong>&lt;script async&gt;</strong>背景下載 ➔ 下載完即中斷執行（亂序）</div>
  <div class="flow-arrow">vs</div>
  <div class="flow-node"><strong>&lt;script defer / module&gt;</strong>背景下載 ➔ 解析完依序執行 ✅</div>
</div>

| 載入方式 | 下載時機 | 是否阻塞 HTML 解析 | 執行時機與順序保證 | 典型實務適用情境 |
| :--- | :--- | :--- | :--- | :--- |
| `<link rel="stylesheet">` | 高優先並行 | **阻塞首次渲染**（防 FOUC） | 下載完成立即建構 CSSOM | 關鍵頁面樣式表（置於 `<head>`） |
| `<script src="...">` | 立即下載 | **完全阻塞解析** | 下載完立即執行（依序） | 幾乎不再建議使用於 `<head>` |
| `<script async src="...">` | 背景並行 | 僅於**執行當下暫停** | 誰先下載完誰先執行（**不保序**） | 獨立第三方腳本（GA 分析、廣告） |
| `<script defer src="...">` | 背景並行 | **不阻塞解析** | DOM 解析完成後、**嚴格依序**執行 | **首選**：需操作 DOM 之應用腳本 |
| `<script type="module">` | 背景並行 | **不阻塞解析**（內建 `defer`） | 依賴圖載入完畢後依序執行、嚴格模式 | **現代 ES Modules** 專案入口 |

</div>

<!--
瀏覽器在解析 HTML 時遇到傳統不帶屬性的 `<script src="...">` 會立即暫停 DOM 建構，等待網路下載並執行完畢後才繼續往下解析，造成明顯的白屏延遲（Render-Blocking）。為解決此問題，HTML5 引入 `defer` 與 `async` 兩個布林屬性：兩者皆允許 HTML 解析器與腳本下載並行，但關鍵差異在於執行時機與順序保證。`async` 腳本下載完畢即刻中斷 HTML 解析並執行，故先下載完的腳本先跑，無法保證彼此相依性；`defer` 腳本則等待整份 HTML 解析完成後、於 `DOMContentLoaded` 事件觸發之前，嚴格按照文件出現順序執行。現代 ES Modules（`<script type="module">`）預設具備 `defer` 語意、自動啟用嚴格模式（Strict Mode）、擁有獨立模組作用域，並支援 `import`/`export` 依賴解析。至於 `<link rel="stylesheet">` 雖然不阻止 HTML 詞法解析，但會阻塞頁面繪製以防止無樣式內容閃爍（FOUC）。
-->

---
<!-- header: '2.1 文件骨架、中繼資料與 DOM 樹' -->

## 2.1 元素剖析、空元素、全域屬性與布林屬性

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 元素剖析與空元素 (Void Elements)

- **標準元素**：開始標籤 + 屬性 + 內容 + 結束標籤
  `<a href="/about" target="_self">關於我們</a>`
- **空元素 (Void Elements)**：天生無子節點、**禁止**結束標籤，全體共 13 個常用代表：`<img>`、`<input>`、`<meta>`、`<link>`、`<br>`、`<hr>`、`<source>`、`<track>`、`<col>`、`<wbr>`
- **HTML5 語法慣例**：HTML 空元素不需 XML 結尾斜線（推薦 `<input type="text">` 而非 `<input ... />`；僅 SVG 外來元素使用自閉合）

</div>
<div class="card">

### 全域屬性與布林屬性規範

- **常用全域屬性**：`id`（全頁唯一）、`class`（多重樣式類別）、`data-*`（自訂資料，JS 透過 `dataset` 存取）、`hidden`、`title`、`tabindex`、`lang`、`inert`
- **布林屬性 (Boolean Attributes)**：只要「**屬性名稱存在**」即為 `true`，不存在即為 `false`
- **標準寫法**：`<button disabled>`、`<input required>`、`<details open>`
- **致命反模式**：寫 `disabled="false"` 在瀏覽器眼中依然是 **`true`**！亦不需寫冗餘的 `disabled="disabled"`

</div>
</div>
<div class="callout">
<strong>工程實務提醒：</strong>動態切換布林狀態時，在 JavaScript 應操作對應的 DOM IDL 布林屬性（如 <code>btn.disabled = false</code>）或呼叫 <code>removeAttribute('disabled')</code>，切勿呼叫 <code>setAttribute('disabled', 'false')</code>。
</div>
</div>

<!--
WHATWG HTML 規格明確劃分六類元素，其中 Void Elements（`area`, `base`, `br`, `col`, `embed`, `hr`, `img`, `input`, `link`, `meta`, `source`, `track`, `wbr`）在語法上不得擁有結束標籤或子節點；HTML 解析器會直接忽略其結尾的 `/` 字元（僅在 SVG 與 MathML 命名空間內具有自閉合語意）。全域屬性（Global Attributes）可套用於所有 HTML 元素，其中 `data-*` 提供標準化的自訂資料掛載機制，避免與未來 HTML 規範新增的屬性撞名，且 `data-user-id` 會自動轉為駝峰命名 `el.dataset.userId`。布林屬性則是前端常見的除錯盲點：依據規格，只要屬性出現於開始標籤內，無論賦予空字串或字串 `"false"`，解析結果皆為真（true）。
-->

---
<!-- header: '2.1 文件骨架、中繼資料與 DOM 樹' -->

## 2.1 嚴格巢狀規則與 HTML5 內容模型 (Content Models)

<div class="card-deck">
<div class="two-columns">
<div class="card">

### HTML5 七大內容模型分類

| 內容模型 | 代表元素 | 語意定位 |
| :--- | :--- | :--- |
| **Metadata** | `<title>`, `<meta>`, `<link>` | 置於 `<head>` 設定文件行為 |
| **Flow** | `<div>`, `<p>`, `<section>`, `<table>` | `<body>` 中絕大多數區塊與行內元素 |
| **Sectioning** | `<article>`, `<section>`, `<nav>`, `<aside>` | 定義文件章節與導覽區域範圍 |
| **Heading** | `<h1>`–`<h6>`, `<hgroup>` | 宣告章節標題階層 |
| **Phrasing** | `<span>`, `<strong>`, `<code>`, `<a>`, `<img>` | 構成段落文字的行內語意元素 |
| **Embedded** | `<img>`, `<svg>`, `<video>`, `<iframe>` | 引入外部或他種命名空間資源 |
| **Interactive** | `<a href>`, `<button>`, `<input>`, `<details>` | 專供使用者點擊或鍵盤互動 |

</div>
<div class="card">

### 巢狀鐵律與解析器容錯陷阱

- **LIFO 後開先關**：`<p><strong>文字</p></strong>` 屬非法交錯，觸發 **Adoption Agency** 容錯演算法拆裂節點
- **`<p>` 僅接受 Phrasing Content**：在 `<p>` 內放置 `<div>`、`<ul>` 或 `<table>` 會強制**提早隱式閉合 `</p>`**，導致 CSS 選取器與 DOM 結構錯位
- **互動元素禁止巢狀**：**嚴禁**在 `<a>` 內放置 `<button>`，或在 `<button>` 內放置 `<a>` / `<input>`，會引發點擊事件與無障礙樹衝突
- **驗證工具**：提交前使用 **W3C Nu Html Checker** 自動抓出內容模型違規

</div>
</div>
</div>

<!--
早期的 HTML4 以簡單的「區塊元素（Block-level）」與「行內元素（Inline-level）」二分法規範巢狀規則，但該分類容易與 CSS 的 `display` 屬性混淆。HTML5 改採七大交集式的「內容模型（Content Models）」，精確定義每個元素能扮演的角色與可容納的子元素類別。例如 `<p>` 屬於 Flow Content，但其允許的子內容模型僅為 Phrasing Content，因此在 HTML 解析器樹狀建構階段，一旦在開啟中的 `<p>` 遇到 `<div>` 或 `<ul>`，解析器就會隱式插入 `</p>`，把原本寫在 `<p>` 裡的區塊推成兄弟節點。互動內容（Interactive Content）禁止相互嵌套則是為了避免點擊目標模糊與鍵盤焦點階層混亂。不同於 XML 遇錯即報紅頁的嚴格模式（Draconian Error Handling），HTML5 透過標準化容錯規則確保各瀏覽器對錯誤碼產生一致的 DOM，但開發者絕不應仰賴容錯修復。
-->

---
<!-- header: '2.1 文件骨架、中繼資料與 DOM 樹' -->

## 2.1 HTML 解析管線與 DOM 樹狀階層

<div class="card-deck">
<div class="flow-strip">
  <div class="flow-node"><strong>1. 位元組流解碼</strong>UTF-8 ➔ 字元串流</div>
  <div class="flow-arrow">➔</div>
  <div class="flow-node"><strong>2. Tokenization</strong>狀態機詞法切分標籤</div>
  <div class="flow-arrow">➔</div>
  <div class="flow-node"><strong>3. Tree Construction</strong>依內容模型堆疊建樹</div>
  <div class="flow-arrow">➔</div>
  <div class="flow-node"><strong>4. Live DOM Tree</strong>記憶體物件樹供 CSS/JS 存取</div>
</div>

<div class="two-columns-64">
<div class="card" style="padding:14px 16px;">

### 🌳 DOM 樹狀階層與節點分類

<div class="web-svg-box" style="padding:8px 10px;">
<svg viewBox="0 0 560 250" width="100%" role="img" aria-label="HTML5 DOM 樹狀階層示意圖：由 Document 根節點展開至 html、head、body 與屬性及文字節點" style="max-height:280px;display:block;">
  <g stroke="#64748b" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round">
    <path d="M280 36 V52"/>
    <path d="M280 80 V92 H130 V104 M280 92 H395 V104"/>
    <path d="M130 132 V144 H68 V156 M130 144 H192 V156"/>
    <path d="M395 132 V144 H295 V156 M395 144 V156 M395 144 H495 V156"/>
    <path d="M192 182 V194 M395 182 V194"/>
  </g>
  <g stroke="#d97706" stroke-width="1.6" stroke-dasharray="4 3" fill="none">
    <path d="M328 66 H356"/>
    <path d="M68 182 V194"/>
  </g>
  <rect x="220" y="8" width="120" height="28" rx="6" fill="#134e4a"/>
  <text x="280" y="26" text-anchor="middle" fill="#ffffff" font-family="Fira Code, monospace" font-size="12.5" font-weight="700">Document</text>
  <g fill="#f0fdfa" stroke="#0d9488" stroke-width="1.8">
    <rect x="232" y="52" width="96" height="28" rx="6"/>
    <rect x="84" y="104" width="92" height="28" rx="6"/>
    <rect x="349" y="104" width="92" height="28" rx="6"/>
    <rect x="24" y="156" width="88" height="26" rx="5"/>
    <rect x="148" y="156" width="88" height="26" rx="5"/>
    <rect x="251" y="156" width="88" height="26" rx="5"/>
    <rect x="351" y="156" width="88" height="26" rx="5"/>
    <rect x="451" y="156" width="88" height="26" rx="5"/>
  </g>
  <g fill="#134e4a" font-family="Fira Code, monospace" font-size="12" font-weight="700" text-anchor="middle">
    <text x="280" y="70">&lt;html&gt;</text>
    <text x="130" y="122">&lt;head&gt;</text>
    <text x="395" y="122">&lt;body&gt;</text>
    <text x="68" y="173">&lt;meta&gt;</text>
    <text x="192" y="173">&lt;title&gt;</text>
    <text x="295" y="173">&lt;header&gt;</text>
    <text x="395" y="173">&lt;main&gt;</text>
    <text x="495" y="173">&lt;footer&gt;</text>
  </g>
  <g fill="#fffbeb" stroke="#d97706" stroke-width="1.5">
    <rect x="356" y="54" width="118" height="24" rx="12"/>
    <rect x="12" y="194" width="112" height="22" rx="11"/>
  </g>
  <g fill="#92400e" font-family="Fira Code, monospace" font-size="10.5" font-weight="600" text-anchor="middle">
    <text x="415" y="70">lang="zh-Hant"</text>
    <text x="68" y="209">charset="utf-8"</text>
  </g>
  <g fill="#eff6ff" stroke="#2563eb" stroke-width="1.5">
    <rect x="136" y="194" width="112" height="22" rx="5"/>
    <rect x="331" y="194" width="128" height="22" rx="5"/>
  </g>
  <g fill="#1e40af" font-family="Fira Code, monospace" font-size="10.5" font-weight="600" text-anchor="middle">
    <text x="192" y="209">"FCU Symposium"</text>
    <text x="395" y="209">#text: 歡迎參加...</text>
  </g>
  <g font-family="PingFang TC, Noto Sans TC, sans-serif" font-size="10.5" font-weight="600" fill="#334155">
    <rect x="36" y="230" width="12" height="12" rx="3" fill="#134e4a"/>
    <text x="53" y="240">Document 根節點</text>
    <rect x="174" y="230" width="12" height="12" rx="3" fill="#f0fdfa" stroke="#0d9488" stroke-width="1.5"/>
    <text x="191" y="240">Element 元素節點</text>
    <rect x="312" y="230" width="12" height="12" rx="6" fill="#fffbeb" stroke="#d97706" stroke-width="1.5"/>
    <text x="329" y="240">Attribute 屬性</text>
    <rect x="434" y="230" width="12" height="12" rx="3" fill="#eff6ff" stroke="#2563eb" stroke-width="1.5"/>
    <text x="451" y="240">Text 文字節點</text>
  </g>
</svg>
</div>

</div>
<div class="card" style="padding:14px 18px;">

### DOM 樹的四大核心節點概念

- **Document (`nodeType = 9`)**：整份文件的進入點，即 JS 中的 `document` 物件
- **Element (`nodeType = 1`)**：所有 HTML 標籤構成的父子與兄弟階層
- **Text (`nodeType = 3`)**：標籤間的純文字內容（連換行縮排空白也是 `#text` 節點）
- **雙重表示對照**：原始碼（View Source）是靜態文字；DevTools Elements 看到的是解析修復且可被 JS 動態修改的 **即時 DOM（Live DOM）**

</div>
</div>
</div>

<!--
瀏覽器收到 HTTP 回應的 HTML 位元組後，會依序經過編碼解碼、預處理、狀態機詞法分析（Tokenization）與樹狀建構（Tree Construction）四階段，在記憶體中建立「文件物件模型（DOM, Document Object Model）」。DOM 樹不僅提供 CSS 選取器進行樣式比對與繼承計算，也是 JavaScript 透過 `querySelector`、事件委派與節點操作修改頁面的唯一介面。初學者常混淆「檢視網頁原始碼（View Page Source）」與「DevTools Elements 面板」的差異：前者是伺服器回傳的原始 HTML 字串，後者則是經過 HTML5 解析器容錯修復（例如自動補上 `<tbody>`）且經過 JavaScript 動態改寫後的即時 DOM 狀態。
-->

---
<!-- header: '2.1 文件骨架、中繼資料與 DOM 樹' -->

## 概念核對問答 (CCQ 1)

<div class="ccq-columns">
<div class="ccq-text">

某網頁在 `<head>` 區段引入了兩支彼此相依的外部腳本（`app.js` 依賴 `core.js`，且兩者皆需查詢 `<body>` 內的 DOM 元素）。下列哪一種寫法能在**不阻塞 HTML 解析**的前提下，同時保證執行順序並於 `DOMContentLoaded` 前就緒？

- **A.** 在 `<head>` 直接放置兩個無屬性的 `<script src="...">`，讓解析器依序下載並立即執行
- **B.** 為兩個 `<script>` 都加上 `async` 屬性，使檔案於背景並行下載並嚴格依文件順序執行
- **C.** 為兩個 `<script>` 都加上 `defer` 屬性，使檔案於背景並行下載並在 HTML 解析完後依序執行
- **D.** 將兩個 `<script>` 移入 `<noscript>` 區塊，讓瀏覽器等待所有樣式表繪製完成後再行執行

</div>
<div class="ccq-logo">
<div class="ccq-badge-card">
<div class="ccq-badge-icon">🧠</div>
<strong>CCQ 1</strong><br>
HTML 解析管線與<br>腳本載入策略比較
</div>
</div>
</div>

<!--
本題評量 2.1 節瀏覽器 HTML 解析管線與 `<script>` 屬性對渲染阻塞及執行順序的影響。選項 A 的傳統 `<script>` 會完全暫停 HTML 解析，且執行當下 `<body>` 尚未建構完畢，查詢 DOM 會回傳 `null`；選項 B 的 `async` 雖不阻塞下載，但誰先下載完成就先執行，無法保證 `core.js` 先於 `app.js` 執行，亦可能在 `<body>` 尚未解析完前就觸發；選項 D 的 `<noscript>` 僅在瀏覽器停用 JavaScript 時才生效，不會執行腳本；唯有選項 C 的 `defer`（或現代 `<script type="module">`）能並行下載不阻塞解析，且於整份 HTML 解析完成後嚴格依序執行。故正確答案為 C。
-->

---
<!-- _class: lead -->
<!-- header: '2.2 語意地標、標題與文本微語意' -->

# 2.2 語意化地標、標題階層與文本微語意
### Semantic Landmarks, Document Outlines & Micro-Semantics

> 好的 HTML5 即使完全拔掉 CSS 樣式表，依然是一份層次分明、邏輯清晰的結構化文件。

<!--
本節從軟體架構與無障礙工程雙重視角，剖析 HTML5 語意化標籤的核心價值。內容涵蓋為何應徹底告別無語意的 `div`-soup、八大核心地標元素的 ARIA 角色對映、實務中最容易混淆的 `<section>`/`<article>`/`<div>` 決策流程、互動式無障礙樹探索器、標題階層 `h1`–`h6` 與已退役大綱演算法的歷史脈絡，以及行內微語意與技術文件分組標記的精準用法。
-->

---
<!-- header: '2.2 語意地標、標題與文本微語意' -->

## 2.2 告別 `div`-soup：語意化 HTML 的四大工程價值

<div class="card-deck">
<div class="two-columns">
<div class="card">

### ❌ 反模式：`div`-soup（缺乏結構語意）

```html
<div class="top-bar">
  <div class="nav-list">
    <div onclick="go('/home')">首頁</div>
  </div>
</div>
<div class="content-wrap">
  <div class="big-title">研討會簡介</div>
  <div class="para">今年聚焦 AI 系統...</div>
</div>
<div class="bottom-bar">© 2026 FCU</div>
```

</div>
<div class="card">

### ✅ 現代實踐：語意化 HTML5

```html
<header>
  <nav aria-label="主導覽">
    <ul><li><a href="/">首頁</a></li></ul>
  </nav>
</header>
<main>
  <article>
    <h1>研討會簡介</h1>
    <p>今年聚焦 AI 系統...</p>
  </article>
</main>
<footer><p>© 2026 FCU</p></footer>
```

</div>
</div>
<div class="three-columns">
  <div class="card"><h4>♿ 無障礙樹與快捷跳轉</h4>螢幕閱讀器可直接依地標跳轉至主內容，無須逐行聽完重複導覽列。</div>
  <div class="card"><h4>🔍 SEO 與閱讀模式</h4>搜尋爬蟲、AI 摘要與 Safari/Firefox 閱讀模式能精準擷取核心正文。</div>
  <div class="card"><h4>🛠️ 維護性與原生行為</h4>標籤自帶可讀架構、鍵盤焦點與互動契約，大幅減少樣板程式碼。</div>
</div>
</div>

<!--
所謂 `div`-soup 是指過度使用無語意的通用容器 `<div>` 與 `<span>` 搭配 CSS 類別名稱拼湊頁面。瀏覽器在解析 HTML 建立 DOM 樹的同時，會平行建構「無障礙樹（Accessibility Tree）」供螢幕閱讀器（NVDA、VoiceOver、JAWS）、點字顯示器與語音控制系統讀取。每一個通用 `<div>` 在無障礙樹中皆為無意義的 `generic` 節點，迫使視障使用者必須逐一聽完所有元素；反之，語意地標會自動對映標準 WAI-ARIA 地標角色，直接滿足 WCAG 2.4.1（略過重複區塊）。此外，搜尋引擎爬蟲與現代 AI 檢索代理（Web Agents）亦高度仰賴 `<main>`、`<article>` 與標題結構區分核心內容與模板雜訊。
-->

---
<!-- header: '2.2 語意地標、標題與文本微語意' -->

## 2.2 HTML5 八大核心語意地標元素 (Landmarks)

<div class="card-deck">

| HTML5 元素 | 對應 ARIA 地標角色 | 語意定位與使用準則 | 數量與巢狀規範 |
| :--- | :--- | :--- | :--- |
| `<header>` | `banner`（頂層時） | 網站標頭、Logo 或文章開頭資訊 | 頂層 `banner` 全頁至多 1 個；`<article>` 內可另有表頭 |
| `<nav>` | `navigation` | 主要導覽連結區塊（頁首、麵包屑、分頁） | 多組 `<nav>` 須以 `aria-label` 區分名稱（勿重複寫「導覽」） |
| `<main>` | `main` | 該頁最核心、獨一無二的主體內容 | **每頁僅限 1 個**可見 `<main>`，不可置於 `<aside>` 或 `<article>` 內 |
| `<search>` | `search` | 站內搜尋、篩選表單的專用容器（取代 `role="search"`） | HTML Living Standard 原生支援，包覆搜尋 `<form>` |
| `<article>` | `article` | 可獨立發行或轉載的自足內容（貼文、新聞、留言、商品卡） | 內部可包含自己的 `<header>`、`<footer>` 與標題，亦可巢狀 |
| `<section>` | `region`（具名時） | 主題性章節分組，通常應配有標題（`<h2>`–`<h6>`） | 單純為了 CSS 排版切版時應使用 `<div>`，勿濫用 `<section>` |
| `<aside>` | `complementary` | 與主內容間接相關的補充資訊（側欄、目錄、延伸閱讀） | 移除後不影響 `<main>` 核心文意理解 |
| `<footer>` | `contentinfo`（頂層時） | 頁尾版權、聯絡資訊、政策連結或文章作者註記 | 頂層 `contentinfo` 全頁至多 1 個 |

</div>

<!--
地標元素的工程設計原則在於「讓輔助科技使用者迅速掌握頁面功能地圖」，因此必須嚴格遵守數量與巢狀限制。依據 W3C HTML Accessibility API Mappings (HTML-AAM) 規範，`<header>` 與 `<footer>` 只有在作為 `<body>` 直接子代（未嵌套於 `<article>`、`<aside>`、`<main>`、`<nav>` 或 `<section>` 內）時，才會自動對映為全頁的 `banner` 與 `contentinfo` 地標；若放在 `<article>` 內則僅為一般結構區塊。`<search>` 於 2023 年納入 HTML Living Standard 並已獲主流瀏覽器全面支援，無須再寫 `<div role="search">`。特別注意：`<section>` 必須搭配 `aria-labelledby` 或 `aria-label` 賦予無障礙名稱，才會暴露為 `region` 地標，否則僅是一般分組。
-->

---
<!-- header: '2.2 語意地標、標題與文本微語意' -->

## 2.2 `<article>` vs `<section>` vs `<div>` 決策流程圖

<div class="card-deck">
<div class="flow-strip">
  <div class="flow-node"><strong>Q1. 單獨抽離仍完整自足？</strong>可單獨轉載／發佈為 RSS？</div>
  <div class="flow-arrow">是 ➔</div>
  <div class="flow-node"><strong>&lt;article&gt;</strong>獨立內容單元</div>
  <div class="flow-arrow">否 ➔</div>
  <div class="flow-node"><strong>Q2. 具明確主題與標題？</strong>屬於文件大綱章節？</div>
  <div class="flow-arrow">是 ➔ &lt;section&gt;<br>否 ➔ &lt;div&gt;</div>
</div>

<div class="two-columns">
<div class="card">

### 實務案例快速對照表

| 網頁常見區塊 | 正確元素 | 判斷理由 |
| :--- | :--- | :--- |
| 部落格文章、新聞稿 | `<article>` | 獨立完整，轉貼至他站仍具意義 |
| 文章下方的每則留言 | `<article>` | 可巢狀於主 `<article>` 內之獨立發言 |
| 論壇文章中的「實驗結果」章節 | `<section>` | 隸屬主文的主題分節，含 `<h2>` 標題 |
| 天氣小工具、電商商品卡片 | `<article>` | 自足資訊元件，可跨頁重用 |
| CSS Grid 容器、水平置中外框 | `<div>` | 純視覺佈局掛鉤，無文件語意 |

</div>
<div class="card">

### 巢狀互包皆合法（依語意決定）

```html
<!-- 案例一：長篇文章內分多個主題章節 -->
<article>
  <h1>現代 Web 架構演進</h1>
  <section><h2>1. 伺服器渲染</h2>...</section>
  <section><h2>2. 邊緣運算</h2>...</section>
</article>

<!-- 案例二：新聞專區內含多篇獨立報導 -->
<section aria-labelledby="news-heading">
  <h2 id="news-heading">最新科技快訊</h2>
  <article><h3>HTML5 新標準</h3>...</article>
  <article><h3>CSS Anchor 問世</h3>...</article>
</section>
```

</div>
</div>
</div>

<!--
`<article>`、`<section>` 與 `<div>` 是初學者最常誤用的三個容器元素。最實用的判斷口訣為「RSS 測試法」：如果把該區塊的 HTML 單獨抽取出來發佈成一篇 RSS 條目或社群卡片，讀者不看周圍頁面仍能完整理解其意義，它就屬於 `<article>`（例如部落格正文、單一新聞項目、單則使用者留言、天氣或股票資訊小工具）。反之，若該區塊必須依附於母文件才有意義、且代表一個帶有標題的主題分區（例如履歷中的「學歷」與「經歷」、首頁的「精選議程」與「合作夥伴」），則應選用 `<section>`。如果只是為了套用 Flexbox、Grid、背景色或內距外框，請大方使用 `<div>`——使用 `<div>` 做純視覺排版完全不是 `div`-soup，濫用無標題的 `<section>` 才是語意污染。
-->

---
<!-- header: '2.2 語意地標、標題與文本微語意' -->

## 互動探索：div-soup vs. 語意地標與無障礙樹 (Accessibility Tree)

<div class="web-lab-stage" id="ch02-landmark-lab">
  <div class="web-lab-toolbar">
    <button type="button" class="web-lab-btn is-active" data-mode="semantic" aria-pressed="true">✅ 語意 HTML5 模式</button>
    <button type="button" class="web-lab-btn" data-mode="soup" aria-pressed="false">⚠️ div-soup 模式</button>
    <span class="web-lab-badge" data-role="mode-summary">♿ 6 個可跳轉語意地標</span>
  </div>
  <div class="web-lab-grid-55">
    <div class="web-lab-panel">
      <h3>📐 互動頁面線框圖（點擊任一區塊檢視）</h3>
      <div class="wf-wireframe" role="group" aria-label="頁面語意地標線框圖">
        <button type="button" class="wf-zone wf-span-2 is-selected" data-zone="header">&lt;header&gt; 網站標頭與 Logo</button>
        <button type="button" class="wf-zone" data-zone="nav">&lt;nav&gt; 主導覽列</button>
        <button type="button" class="wf-zone" data-zone="search">&lt;search&gt; 站內搜尋</button>
        <button type="button" class="wf-zone" data-zone="main" style="min-height:112px;">&lt;main&gt; / &lt;article&gt;<br><span style="font-weight:400;font-size:12px;opacity:0.85;">核心主題文章與議程內容</span></button>
        <button type="button" class="wf-zone" data-zone="aside" style="min-height:112px;">&lt;aside&gt;<br><span style="font-weight:400;font-size:12px;opacity:0.85;">側欄目錄與延伸閱讀</span></button>
        <button type="button" class="wf-zone wf-span-2" data-zone="footer">&lt;footer&gt; 頁尾版權、聯絡與政策</button>
      </div>
    </div>
    <div class="web-lab-panel">
      <h3>🔬 即時無障礙樹與語意檢測器</h3>
      <div style="font-size:13px;font-weight:700;color:#475569;">產生之 HTML 標籤結構</div>
      <div class="web-lab-console" data-role="tag-code">&lt;header&gt;
  &lt;a href="/"&gt;FCU 科技研討會&lt;/a&gt;
&lt;/header&gt;</div>
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 10px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:7px;">
        <span style="font-size:13.5px;font-weight:700;color:#334155;">Accessibility Tree 角色</span>
        <span class="web-lab-badge" data-role="a11y-role">banner</span>
      </div>
      <div style="padding:8px 11px;background:#f0fdfa;border:1px solid #99f6e4;border-left:4px solid #0d9488;border-radius:7px;" data-role="sr-box">
        <div style="font-size:12px;font-weight:700;color:#0f766e;margin-bottom:2px;">螢幕閱讀器播報 (Screen Reader)</div>
        <div style="font-size:14px;color:#134e4a;font-weight:600;" data-role="sr-text">🔊 「Banner 地標 — 可按地標快捷鍵直達頁首」</div>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:auto;">
        <span class="web-lab-badge" data-role="kbd-badge">⌨️ 鍵盤地標導覽：支援</span>
        <span class="web-lab-badge" data-role="seo-badge">🔍 SEO / 閱讀模式：精準識別</span>
      </div>
    </div>
  </div>
</div>

<!--
此互動探索器具體對比 HTML5 語意地標與傳統 `div`-soup 在瀏覽器無障礙樹（Accessibility Tree）與機器可讀性上的結構差異。依據 W3C HTML-AAM（HTML Accessibility API Mappings）規格，瀏覽器會將頂層 `<header>`、`<nav>`、`<search>`、`<main>`、`<aside>` 與頂層 `<footer>` 自動對映至標準 WAI-ARIA 地標角色（分別為 `banner`、`navigation`、`search`、`main`、`complementary` 與 `contentinfo`），直接滿足 WCAG 2.1 準則 1.3.1（資訊與關聯性）與 2.4.1（略過重複區塊）。反之，當所有區塊皆以通用 `<div>` 搭配視覺 class 名稱拼湊時，無障礙樹會將節點全部折疊為無結構語意的 `generic` 容器，導致螢幕閱讀器無法提供地標跳轉清單，搜尋引擎與瀏覽器閱讀模式亦須仰賴啟發式演算法猜測核心內容範圍。
-->

---
<!-- header: '2.2 語意地標、標題與文本微語意' -->

## 2.2 標題階層 (`h1`–`h6`) 與為何 HTML5 大綱演算法退役

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 標題階層黃金守則 (`h1`–`h6`)

- **每頁單一核心 `<h1>`**：代表該頁面最高主題（原生模態 `<dialog>` 屬獨立範圍，可各自擁有 `<h1>`）
- **嚴格循序不跳級**：`<h1>` ➔ `<h2>` ➔ `<h3>`；**嚴禁**從 `<h2>` 直接跳至 `<h4>`（向上回到較高層級則合法，如 `<h3>` 後接下一個 `<h2>`）
- **語意與字級徹底分離**：絕不可因「預設字體太大」改寫 `<h4>`，所有視覺字級一律交由 CSS `font-size` 控制
- **輔助科技首要索引**：WebAIM 調查顯示近 **70%** 螢幕閱讀器使用者優先以標題清單掃描全頁架構

</div>
<div class="card">

### 歷史教訓：大綱演算法為何被廢除？

- **早期 HTML5 構想**：曾提案允許在每個 `<section>` 內都寫 `<h1>`，由瀏覽器依巢狀深度自動降階計算大綱
- **現實落差**：Chrome、Firefox、Safari 與主流螢幕閱讀器**從未實作**該演算法，導致多組 `<h1>` 全被念成一級標題
- **WHATWG 正式定案**：已從規格移除大綱演算法，明確規定一律手動維護 `<h1>`–`<h6>` 階層
- **副標題組合 `<hgroup>`**：主標與副標（`<p>`）需要語意綁定時可用 `<hgroup>` 包覆

</div>
</div>
<div class="callout">
<strong>檢核技巧：</strong>開啟瀏覽器擴充功能（如 HeadingsMap）或 DevTools Console 執行 <code>[...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].map(h =&gt; h.tagName + ': ' + h.textContent)</code> 即可秒查整頁大綱。
</div>
</div>

<!--
標題元素 `<h1>` 至 `<h6>` 建構了整份網頁的邏輯目錄樹，對螢幕閱讀器使用者而言猶如書籍章節目錄（例如 NVDA 按 `H` 鍵跳下一個標題，按數字 `1`–`6` 跳對應層級）。早期 HTML5 草案曾設計「HTML5 Document Outline Algorithm」，試圖讓開發者把元件裡的標題都寫成 `<h1>` 以方便重複利用；然而瀏覽器廠商與輔助科技開發者始終未實作該演算法（僅在預設 UA CSS 中稍微縮小巢狀 `<h1>` 字級，反而誤導開發者以為語意已降階）。最終 WHATWG 正式廢棄該演算法並回歸明確的 `h1`–`h6` 層級規範。在現代元件化開發中，若同一卡片元件會出現在不同層級頁面，可透過 prop 傳入標題層級（如 `as="h2"` 或 `as="h3"`）以維持嚴格大綱。
-->

---
<!-- header: '2.2 語意地標、標題與文本微語意' -->

## 2.2 行內文本微語意 (Inline Text Semantics)

<div class="card-deck">

| 語意元素 | 真正語意定位 | 常見誤用對照 | 正確實務範例 |
| :--- | :--- | :--- | :--- |
| **`<strong>`** vs `<b>` | **重要性／緊迫性／嚴重警告**；`<b>` 僅為不帶重要性的視覺關鍵詞 | 勿僅因想「變粗體」就套用 `<strong>` | `<strong>警告：</strong>此操作無法復原` |
| **`<em>`** vs `<i>` | **語氣重音強調**（改變句意）；`<i>` 用於術語、外來語、書名 | 勿用 `<i>` 放純裝飾圖示而漏加 `aria-hidden` | `請<em>務必</em>於週五前繳交` |
| **`<mark>`** | 與當前上下文相關的**螢光標記**（如搜尋命中關鍵字） | 勿與表達重要性的 `<strong>` 混淆 | `搜尋結果：語意化 <mark>HTML5</mark>` |
| **`<small>`** | 法律免責、版權聲明、條款附註等**邊註 (Side Comments)** | 絕不是「把字變小」的純樣式標籤 | `<footer><small>© 2026 逢甲資工</small></footer>` |
| **`<del>` / `<ins>`** | 文件修訂的**刪除內容**與**新增內容**（可配 `datetime`） | 比單純加刪除線 CSS 具完整編輯語意 | `報名費 <del>1200</del> <ins>免費</ins>` |
| **`<abbr title>`** | 縮寫詞，以 `title` 屬性提供完整展開名稱 | 首次出現專業縮寫時提供解釋 | `<abbr title="HyperText Markup Language">HTML</abbr>` |
| **`<time datetime>`** | 機器可讀之標準 **ISO 8601** 日期、時間或區間 | 利於搜尋引擎、行事曆與爬蟲精準解析 | `<time datetime="2026-05-15T09:30+08:00">5/15 上午</time>` |

</div>

<!--
HTML5 重新定義了許多從 HTML4 延續而來的行內文字標籤，賦予它們精準的語意分工而非單純的字體樣式。`<strong>` 代表「高度重要性、嚴重性或緊迫性」，`<em>` 代表「語句重音（Stress Emphasis）」——改變 `<em>` 放置的位置會實際改變句子涵義（例如「*我*沒拿走你的書」vs「我沒拿走*你的*書」）。相對地，`<b>` 與 `<i>` 則被重新定義為無額外語氣權重的語體區隔（如技術術語、分類學名、外來語或關鍵字抽離）。`<time datetime="...">` 在事件頁面、部落格發佈日與課程表上特別有價值，讓「本週五上午」這類自然語言文字能同時攜帶標準化的 `2026-05-15T09:30+08:00` 機器時間戳記。
-->

---
<!-- header: '2.2 語意地標、標題與文本微語意' -->

## 2.2 技術文件、程式碼與引文分組元素

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 圖表、引文與區塊程式碼分組

- **`<figure>` 與 `<figcaption>`**：包覆自足且可被正文參照的圖表、示意圖、程式碼或詩詞，`<figcaption>` 置於首或尾子元素
- **`<blockquote>` 與 `<cite>`**：長篇引文使用 `blockquote` 搭配 `cite="URL"` 屬性；`<cite>` 標註**作品名稱**（書名、論文、規範，非作者姓名）；短引文改用行內 `<q>`
- **`<pre><code>` 組合**：`<pre>` 保留空白換行，內層 `<code>` 宣告程式語意；若可能水平捲動，為 `<pre>` 加 `tabindex="0"` 讓鍵盤可聚焦捲動

</div>
<div class="card">

### 電腦系統微語意與上下標

```html
<p>在終端機按下 <kbd>Ctrl</kbd>+<kbd>C</kbd> 中斷，
   系統將輸出 <samp>Process exited (code 130)</samp>。</p>
<p>時間複雜度為 O(<var>n</var> log <var>n</var>)，
   水的化學式為 H<sub>2</sub>O，平方為 x<sup>2</sup>。</p>
```

| 標籤 | 語意定位 |
| :--- | :--- |
| `<kbd>` | 使用者鍵盤按鍵或輸入指令 |
| `<samp>` | 電腦程式的輸出訊息範例 |
| `<var>` | 數學公式變數或程式參數名稱 |
| `<sup>` / `<sub>` | 真正的數學指數、腳註與化學式下標 |

</div>
</div>
<div class="callout">
<strong>反模式提醒：</strong>切勿用 <code>&lt;blockquote&gt;</code> 單純製造視覺縮排，亦勿把每張裝飾小圖示包進 <code>&lt;figure&gt;</code>；僅在內容可獨立抽離參照或附圖說時才使用 <code>&lt;figure&gt;</code>。
</div>
</div>

<!--
在撰寫技術文件、API 手冊、線上課程教材與部落格時，HTML5 提供了一套專門描述「人機互動與運算概念」的語意標籤：`<code>` 標示程式碼片段、`<kbd>` 標示鍵盤或語音輸入（可巢狀如 `<kbd><kbd>Cmd</kbd>+<kbd>K</kbd></kbd>`）、`<samp>` 標示系統終端輸出、`<var>` 標示演算法變數。針對多行程式碼區塊，必須同時使用 `<pre><code>`——單獨的 `<pre>` 僅表示預格式化純文字（如詩歌或 ASCII 排版），缺少程式碼語意；且依 WCAG 2.1.1（鍵盤操作），當 `<pre>` 搭配 CSS `overflow-x: auto` 產生水平捲軸時，加上 `tabindex="0"` 與 `role="region"` 才能讓純鍵盤使用者聚焦並以方向鍵左右捲動。
-->

---
<!-- header: '2.2 語意地標、標題與文本微語意' -->

## 概念核對問答 (CCQ 2)

<div class="ccq-columns">
<div class="ccq-text">

某大學新聞入口頁面包含 8 篇各自獨立的校園快訊、網站主導覽列，以及右側的「近期熱門活動」側邊欄。下列哪一種 HTML5 語意架構最符合 HTML-AAM 地標與標題階層規範？

- **A.** 在唯一 `<main>` 內設單一 `<h1>`，每篇快訊以 `<article>` 搭配 `<h2>`，並將側邊欄置於 `<aside>`
- **B.** 將每篇快訊包在 `<section>` 且各自使用 `<h1>`，交由 HTML5 文件大綱演算法自動降階標題層級
- **C.** 為每篇快訊各自配置一個 `<main>` 區塊以強調權重，並將側邊欄放進 `<footer>` 內的 `<header>` 中
- **D.** 使用 `<div class="article">` 搭配 `<h4>` 縮減標題字體，並為每個段落加上 `role="region"` 屬性

</div>
<div class="ccq-logo">
<div class="ccq-badge-card">
<div class="ccq-badge-icon">🧭</div>
<strong>CCQ 2</strong><br>
語意地標選用與<br>標題階層架構規範
</div>
</div>
</div>

<!--
本題整合測驗 2.2 節的三大核心觀念：(1) 每頁僅限單一可見 `<main>` 搭配單一核心 `<h1>`；(2) 可獨立發行與閱讀的每篇校園快訊應標記為 `<article>`，並在頁面主標題 `<h1>` 之下循序使用 `<h2>`；(3) 與正文間接相關的側邊欄應使用 `<aside>`（對映 `complementary` 地標）。選項 B 誤信已被 WHATWG 廢除的 HTML5 文件大綱演算法；選項 C 違反每頁單一 `<main>` 原則且錯誤濫用頁尾標頭；選項 D 落入 `div`-soup、為了視覺字體跳級使用 `<h4>` 並過度製造無障礙區域雜訊。因此正確答案為 A。
-->

---
<!-- _class: lead -->
<!-- header: '2.3 連結、清單、表格與響應式媒體' -->

# 2.3 超連結、清單、麵包屑、表格與響應式媒體
### Links, Navigation Patterns, Accessible Tables & Modern Media

> 從網頁的核心本質「超連結」出發，掌握資訊架構與 Core Web Vitals 媒體最佳化。

<!--
超文本（Hypertext）與多媒體整合是全球資訊網誕生至今的核心能力。本節系統性地展開五大實務主題：URL 路徑解析與外連安全機制、`<a>` 與 `<button>` 的互動語意與鍵盤行為差異、四大語意清單與麵包屑導覽模式、簡易與複雜二維資料表格的無障礙設計，以及兼顧無障礙 `alt`、防 CLS、加速 LCP、響應式 `srcset`/`<picture>` 與原生 `<video>`/`<audio>`/`<iframe>` 的現代媒體工程。
-->

---
<!-- header: '2.3 連結、清單、表格與響應式媒體' -->

## 2.3 超連結 (`<a href>`) 深度解析：路徑、協議與外連安全

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 四大 URL 路徑與特殊協議

| 寫法類型 | 範例 | 解析行為說明 |
| :--- | :--- | :--- |
| **絕對網址** | `https://fcu.edu.tw/news` | 完整協定＋網域，跨站連結必用 |
| **根相對路徑** | `/web/slide02.html` | 從網站根目錄 `/` 起算，不隨當前資料夾飄移 |
| **目錄相對路徑** | `./demo/index.html`、`../img/a.png` | 相對於目前網頁所在路徑 |
| **頁內錨點** | `<a href="#faq">` | 捲動至 `id="faq"` 並移轉鍵盤焦點 |
| **聯絡協議** | `mailto:a@b.tw`、`tel:+886-4-24517250` | 喚起郵件用戶端或行動撥號介面 |

</div>
<div class="card">

### 屬性安全與無障礙細節

```html
<!-- 檔案下載（限同源或帶正確標頭） -->
<a href="/files/agenda.pdf" download="FCU-2026-Agenda.pdf">
  下載議程 PDF（1.2 MB）
</a>

<!-- 外連開新分頁：防範 Reverse Tabnabbing -->
<a href="https://html.spec.whatwg.org/"
   target="_blank" rel="noopener noreferrer">
  WHATWG HTML 規範（另開新分頁）
</a>
```

- **連結文字須具獨立意義**：寫「檢視研討會報名簡章」，**嚴禁**寫「點這裡」、「More」（螢幕閱讀器會列出所有連結清單）
- **無 `href` 的 `<a>`**：不可聚焦、無連結角色，僅作為停用佔位符

</div>
</div>
</div>

<!--
超連結 `<a>` 是 Web 資訊網狀拓撲的基礎。理解絕對 URL、根相對路徑（以 `/` 開頭，部署於子目錄如 GitHub Pages `/teach/` 時須特別留意基底路徑）與目錄相對路徑的差異，能避免本地開發正常、上線後破圖斷鏈的常見故障。當使用 `target="_blank"` 開啟外部網站時，歷史上新開分頁可透過 `window.opener` 反向導向原視窗進行釣魚攻擊（Reverse Tabnabbing）；雖然現代瀏覽器已預設對 `target="_blank"` 隱式套用 `noopener`，顯式撰寫 `rel="noopener noreferrer"` 仍是防禦縱深與隱私保護（不傳送 `Referer` 標頭）的標準實務。此外，為了兼顧認知與視障無障礙，開啟新視窗或下載大型檔案的連結應在文字中明確提示。
-->

---
<!-- header: '2.3 連結、清單、表格與響應式媒體' -->

## 2.3 互動分工：`<a>`（導覽）vs `<button>`（動作）與鍵盤差異

<div class="card-deck">

| 比較面向 | `<a href="...">` 超連結 | `<button type="button">` 按鈕 | ❌ `<div onclick="...">` 反模式 |
| :--- | :--- | :--- | :--- |
| **核心語意** | **去某處（Navigation）**：換頁、錨點、下載 | **做某事（Action）**：開視窗、切換、送出 | 無語意（Accessibility Tree 為 `generic`） |
| **鍵盤觸發鍵** | 僅 **`Enter`** 鍵（`Space` 會捲動頁面） | **`Enter` 與 `Space`** 皆可觸發 | 兩者皆無效（無法以鍵盤操作） |
| **原生焦點 (`Tab`)** | 有 `href` 即自動可聚焦 | 非 `disabled` 即自動可聚焦 | 預設完全無法 `Tab` 聚焦 |
| **瀏覽器右鍵選單** | 支援「開新分頁」、「複製連結網址」 | 標準按鈕行為，不改變 URL | 無連結功能，亦無語音控制按鈕名稱 |
| **表單內預設行為** | 導覽離開頁面 | ⚠️ 未寫 `type` 時預設為 **`submit`**！ | 無法觸發表單驗證或送出 |

<div class="callout-warn callout">
<strong>黃金防雷鐵律：</strong>在 <code>&lt;form&gt;</code> 內部放置任何非送出用途按鈕（如「顯示密碼」、「新增一列」、「開啟說明」）時，<strong>務必顯式加上 <code>type="button"</code></strong>，否則點擊或按 Enter 會意外送出整份表單！
</div>
</div>

<!--
無障礙前端工程界流傳一句經典名言：「Links go places, buttons do things（連結帶你去某處，按鈕幫你做某事）」。這不僅是程式碼整潔問題，更牽動具體的人機互動行為差異：鍵盤與輔助科技使用者預期按下 `Space` 鍵能啟動按鈕、按 `Enter` 鍵能前往連結；語音控制工具（如 macOS Voice Control）亦區分「Click Link」與「Click Button」指令。此外，寫出 `<a href="#">` 或 `<a href="javascript:void(0)">` 來綁定按鈕事件會污染瀏覽器歷史紀錄、導致畫面跳回頂端並違反嚴格的 Content Security Policy（CSP）。相對地，使用 `<button onclick="location.href=...">` 偽裝連結則會剝奪使用者「中鍵開新分頁」與「預覽目標網址」的原生瀏覽器權利。
-->

---
<!-- header: '2.3 連結、清單、表格與響應式媒體' -->

## 2.3 完整語意清單分類學：`<ul>`、`<ol>` 與 `<dl>`

<div class="card-deck">
<div class="three-columns">
<div class="card">

### 1. 無序清單 `<ul>`

- 適用於**順序對調不影響語意**的集合（導覽選單、功能特色、標籤群組）
- 螢幕閱讀器會預告「清單，共 5 項」協助掌握長度
- **嚴格巢狀規則**：子清單 `<ul>`/`<ol>` 必須放在父層 **`<li>` 內部**，不可直接當 `<ul>` 的子元素

```html
<ul>
  <li>前端基礎
    <ul><li>HTML5</li><li>CSS3</li></ul>
  </li>
</ul>
```

</div>
<div class="card">

### 2. 有序清單 `<ol>`

- 適用於**順序具意義**的步驟、排行榜、麵包屑路徑
- 原生控制屬性：
  - `start="5"`：指定起始編號
  - `reversed`：倒數排序（如 Top 10 倒數）
  - `type="1|a|A|i|I"`：編號類型（法律條文／附錄）

```html
<ol start="3" reversed>
  <li>提交表單驗證</li>
  <li>檢查無障礙樹</li>
  <li>撰寫語意骨架</li>
</ol>
```

</div>
<div class="card">

### 3. 描述清單 `<dl>`

- 適用於**術語定義、鍵值對中繼資料 (Key-Value)**、問答規格表
- 由 `<dt>`（術語 Term）與 `<dd>`（描述 Details）組成，支援一對多與多對一；HTML5 允許用 `<div>` 包覆單組 `<dt>`+`<dd>` 方便 CSS 排版

```html
<dl>
  <div>
    <dt>時間</dt>
    <dd><time datetime="2026-05-15">5/15</time></dd>
  </div>
  <div>
    <dt>地點</dt>
    <dd>逢甲大學資電館 B22</dd>
  </div>
</dl>
```

</div>
</div>
</div>

<!--
清單元素是建構結構化群組最輕量且語意最強的工具。依 HTML5 內容模型，`<ul>` 與 `<ol>` 的直接子元素僅允許 `<li>`（以及 `<script>`/`<template>`），因此多層巢狀選單必須將內層清單放在上層 `<li>` 之內，否則會造成無效 DOM 結構並破壞無障礙層級播報。描述清單 `<dl>`（Description List，早期稱 Definition List）常被開發者忽略，但它非常適合用來呈現產品規格、活動資訊（時間／地點／講者）與字典詞條；HTML Living Standard 特別允許在 `<dl>` 中以 `<div>` 包裹每一組 `<dt>` 與 `<dd>`，讓 CSS Grid 或 Flexbox 能輕鬆對齊每一列而不破壞 `<dl>` 的鍵值對語意。
-->

---
<!-- header: '2.3 連結、清單、表格與響應式媒體' -->

## 2.3 麵包屑導覽 (Breadcrumb) UI 模式與行動端策略

<div class="card-deck">
<div class="two-columns-64">
<div class="card">

### WAI-ARIA 標準麵包屑結構

```html
<nav aria-label="Breadcrumb" class="breadcrumb">
  <ol>
    <li><a href="/">首頁</a></li>
    <li><a href="/web/">網頁程式設計</a></li>
    <li><a href="/web/slides/">課程簡報</a></li>
    <li aria-current="page">Ch02 HTML5</li>
  </ol>
</nav>
```

```css
/* 分隔符放 CSS ::before，避免螢幕閱讀器朗讀 "斜線" */
.breadcrumb li + li::before {
  content: "/";
  padding-inline: 0.5rem;
  color: #64748b;
}
```

</div>
<div class="card">

### 結構細節與手機窄螢幕策略

- **為何用 `<ol>` 而非 `<ul>`？** 麵包屑代表由根節點到當前頁面的嚴格階層順序
- **獨立地標命名**：以 `aria-label="Breadcrumb"` 區隔主導覽列 `<nav>`
- **當前頁標記**：末項加上 `aria-current="page"`（若為當前頁文字則不需加連結）
- **分隔符號防干擾**：`/` 或 `›` 放在 CSS 偽元素或加 `aria-hidden="true"`，防止螢幕閱讀器重複念出「大於符號」
- **📱 手機窄螢幕策略**：避免折行佔滿首屏，可採**單行橫向捲動**或精簡為「**`‹ 返回上一層`**」連結

</div>
</div>
</div>

<!--
麵包屑（Breadcrumb Trail）是中大型資訊架構（如電商分類、文件中心、大學課程網站）降低使用者迷航感的核心導覽模式。依據 WAI-ARIA Authoring Practices Guide (APG)，標準麵包屑具備四個必要條件：(1) 外層使用 `<nav aria-label="Breadcrumb">` 宣告為獨立導覽地標；(2) 內部採用有序清單 `<ol>` 反映層級順序；(3) 分隔線符號不應直接寫入無裝飾文字節點，避免螢幕閱讀器朗讀「首頁、斜線、課程、斜線」造成聽覺疲勞；(4) 最後一項標示 `aria-current="page"` 明確傳達所在位置。在行動裝置（寬度 360px–430px）上，長階層麵包屑若自動換行成三四列會將核心標題推離首屏，實務上常結合 CSS `@media (max-width: 600px)` 僅顯示上一層返回鍵或提供平滑橫向捲動。
-->

---
<!-- header: '2.3 連結、清單、表格與響應式媒體' -->

## 2.3 無障礙資料表格結構 (1/2)：標準語意表格

<div class="card-deck">
<div class="two-columns-64">
<div class="card">

### 完整語意資料表格範例

```html
<table>
  <caption>2026 研討會上午場次議程表</caption>
  <thead>
    <tr>
      <th scope="col">時段</th>
      <th scope="col">主題演講</th>
      <th scope="col">講者</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th scope="row">09:30</th>
      <td>現代 Web 平台架構</td>
      <td>薛念林 教授</td>
    </tr>
  </tbody>
  <tfoot>
    <tr><th scope="row" colspan="2">上午總計</th><td>3 小時</td></tr>
  </tfoot>
</table>
```

</div>
<div class="card">

### 資料表格四大核心準則

- **`<caption>`**：必須是 `<table>` 的**第一個子元素**，同時充當可見標題與無障礙表格名稱
- **三區結構化**：清楚切分 `<thead>`（表頭）、`<tbody>`（主體，可有多組）與 `<tfoot>`（合計摘要），列印跨頁時瀏覽器會自動重複 `<thead>`
- **`<th scope="col|row">`**：程式化建立表頭與資料格的歸屬關聯，螢幕閱讀器進入每個 `<td>` 時會自動播報對應欄名與列名
- **嚴禁表格排版**：`<table>` 僅供二維結構化資料呈現，頁面佈局一律使用 CSS Grid / Flexbox

</div>
</div>
</div>

<!--
明眼讀者可以透過二維空間對齊瞬間得知某個儲存格屬於哪一欄、哪一列；但螢幕閱讀器是線性遍歷 DOM 節點，如果開發者只用 `<td>` 加上粗體 CSS 來假冒表頭，視障使用者移動到 `<td>薛念林 教授</td>` 時將完全不知道這是講者、主持人還是報名者。透過 `<th scope="col">`（涵蓋整欄）與 `<th scope="row">`（涵蓋整列），瀏覽器的無障礙 API 能自動計算每個 `<td>` 的所屬標頭並即時播報。`<caption>` 則讓使用者在跳轉表格清單時就能立刻辨識每張表的用途，比把標題寫在表格外面的 `<p>` 具更強的程式化關聯。
-->

---
<!-- header: '2.3 連結、清單、表格與響應式媒體' -->

## 2.3 複雜資料表格與行動適配 (2/2)：跨欄跨列與 `headers`/`id`

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 多層表頭：`colspan`、`rowspan` 與 `headers`/`id`

```html
<div class="table-wrap" role="region"
     aria-labelledby="tbl-score" tabindex="0">
  <table>
    <caption id="tbl-score">各組評分統計表</caption>
    <colgroup>
      <col class="col-team"><col span="2" class="col-score">
    </colgroup>
    <thead>
      <tr><th id="h-team" rowspan="2">組別</th>
          <th id="h-lab" colspan="2">實作成績</th></tr>
      <tr><th id="h-html" headers="h-lab">HTML</th>
          <th id="h-a11y" headers="h-lab">A11y</th></tr>
    </thead>
    <tbody>
      <tr><th id="r-a" scope="row">第一組</th>
          <td headers="r-a h-lab h-html">95</td>
          <td headers="r-a h-lab h-a11y">98</td></tr>
    </tbody>
  </table>
</div>
```

</div>
<div class="card">

### 複雜表格與行動端最佳實踐

- **何時改用 `headers`/`id`？** 當表格具備**兩層以上合併表頭**（同時使用 `colspan`／`rowspan`），單靠 `scope` 不足以精準表達多層歸屬，須於 `<td>` 顯式列出對應表頭的 `id` 清單
- **`<colgroup>` 與 `<col>`**：可對整欄套用寬度與背景色樣式，減少重複類別設定
- **手機橫向捲動容器**：寬表格外層包裹 `overflow-x: auto` 容器，並加上 **`tabindex="0"` + `role="region"` + `aria-labelledby`**，確保鍵盤使用者可聚焦捲動
- **切勿改寫成 `<div>` 網格**：保留原生 `<table>` 才能維持輔助科技的行列導覽快捷鍵

</div>
</div>
</div>

<!--
對於跨欄（`colspan`）或跨列（`rowspan`）的多層次財務報表、課表或評分矩陣，`scope="colgroup"` 有時仍不足以處理交叉關聯。HTML 規範提供的 `headers` 屬性允許在每個資料儲存格上以空白分隔列出所有關聯表頭儲存格的 `id`（例如 `headers="r-a h-lab h-html"`），讓螢幕閱讀器完整朗讀「第一組，實作成績，HTML，95」。在響應式設計中，面對超過 5 欄的寬資料表，最穩健且不破壞表格語意的做法是外層加一個可橫向捲動的容器（`.table-wrap { overflow-x: auto; }`），同時賦予 `tabindex="0"` 與具名 `region` 角色（避免違反 axe-core `scrollable-region-focusable` 規則）。若將 `<table>` 的 CSS 改設 `display: block` 或 `display: grid` 做手機卡片化，部分瀏覽器會因此剝除無障礙樹中的表格角色，須格外審慎。
-->

---
<!-- header: '2.3 連結、清單、表格與響應式媒體' -->

## 2.3 影像無障礙 `alt` 決策樹與 Core Web Vitals 效能屬性

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 🌳 影像 `alt` 替代文字決策樹

- **1. 資訊型圖片**（照片、圖示代表概念）：撰寫簡明功能描述，**省略「一張關於…的圖片」等冗詞**
- **2. 功能型圖片**（包在 `<a>` 或 `<button>` 內）：描述**互動動作目的**（如 `alt="下載 PDF"`，而非 `alt="印表機圖示"`）
- **3. 純裝飾性圖片**（背景花紋、純排版分隔圖）：務必設定空字串 **`alt=""`**（螢幕閱讀器自動略過；**絕不可省略 `alt` 屬性**，否則會朗讀雜亂檔名！）
- **4. 複雜圖表**（架構圖、統計折線圖）：`alt` 寫簡短摘要，詳細數據放於 `<figcaption>` 或相鄰資料表格

</div>
<div class="card">

### ⚡ Core Web Vitals 關鍵屬性（CLS 與 LCP）

- **杜絕版面位移 (CLS)**：所有 `<img>` 一律宣告固有 `width` 與 `height` 屬性，瀏覽器依預設樣式自動推算 `aspect-ratio` 預留空間（搭配 CSS `height: auto` 保持響應式）
- **加速最大內容繪製 (LCP)**：首屏主視覺（Above-the-fold Hero）加上 **`fetchpriority="high"`**，通知 HTML 預先掃描器優先抓取
- **嚴禁首屏延遲載入**：**絕對不可**對首屏 LCP 圖片加上 `loading="lazy"`！
- **首屏下方優化**：捲動後才可見的圖片加上 `loading="lazy"` 與 `decoding="async"` 節省頻寬與主執行緒解碼時間

</div>
</div>
</div>

<!--
網頁影像標記同時牽動無障礙品質（WCAG 1.1.1 非文字內容）與兩大 Core Web Vitals 效能指標：累計版面配置轉移（CLS）與最大內容繪製（LCP）。在 `alt` 處理上，最常見的誤區是「裝飾性圖片直接不寫 `alt`」——當 `alt` 屬性完全缺失時，螢幕閱讀器會被迫唸出 `src` 檔名（例如 `hero_banner_v2_final_1200.webp`）；唯有顯式寫出 `alt=""` 才會將該圖片從無障礙樹隱藏。在效能面，當 `<img>` 具備固有 `width` 與 `height` 時，瀏覽器在圖片位元組尚未抵達前即鎖定長寬比，徹底消除圖片載入瞬間把下方文字往下推的 CLS 跳動。Priority Hints（`fetchpriority="high"`）已成為現代 Web 效能標準，可將首屏 Hero 圖片的 HTTP 優先序由預設 Low 提升至 High；反之若對首屏圖套用 `loading="lazy"`，圖片下載會被迫推遲至版面計算完成後才啟動，顯著惡化 LCP 分數。
-->

---
<!-- header: '2.3 連結、清單、表格與響應式媒體' -->

## 2.3 響應式影像進階：`srcset`/`sizes` 與 `<picture>` 格式漸進增強

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 解析度切換：`srcset` (w 描述符) + `sizes`

```html
<img src="hero-800.webp"
     srcset="hero-480.webp  480w,
             hero-800.webp  800w,
             hero-1200.webp 1200w"
     sizes="(max-width: 600px) 100vw,
            (max-width: 1024px) 80vw,
            720px"
     alt="逢甲大學校園科技研討會主視覺"
     width="1200" height="600"
     fetchpriority="high">
```

- **瀏覽器智慧決策**：依裝置螢幕寬度、裝置像素比（DPR 2x/3x）與網路狀況自動挑選最省流量的圖片檔
- **手機不再浪費流量**：390px 手機下載 `480w`/`800w` 而非 2 MB 桌機大圖

</div>
<div class="card">

### `<picture>` 藝術指導與 AVIF/WebP 降級

```html
<picture>
  <!-- 1. 手機窄螢幕改用方形特寫裁切 (Art Direction) -->
  <source media="(max-width: 600px)"
          srcset="stage-square.avif" type="image/avif">
  <!-- 2. 次世代高壓縮格式優先，自動降級 -->
  <source srcset="stage-wide.avif" type="image/avif">
  <source srcset="stage-wide.webp" type="image/webp">
  <!-- 3. 必要備援 <img>（alt、width、height 放這裡） -->
  <img src="stage-wide.jpg" alt="國際會議廳專題演講現場"
       width="1200" height="675" loading="lazy">
</picture>
```

- **分工準則**：單純「同一張圖給不同解析度」用 `<img>` + `srcset`；需要「**不同裁切構圖**」或「**AVIF ➔ WebP ➔ JPEG 格式協商**」才用 `<picture>`

</div>
</div>
</div>

<!--
響應式影像解決兩大行動 Web 痛點：一是「解析度切換（Resolution Switching）」，透過 `srcset` 搭配寬度描述符（如 `480w`、`800w`、`1200w`，代表圖片檔的實際像素寬度）與 `sizes` 媒體條件，讓瀏覽器在 CSS 尚未載入的 Preload Scanner 階段就能算出圖片渲染寬度乘以裝置像素比（DPR），精準下載最合適的檔案。二是「藝術指導（Art Direction）」與「現代格式協商（Format Negotiation）」，透過 `<picture>` 依序評估 `<source>` 條件，一旦命中瀏覽器支援的 `media` 與 `type`（如 `image/avif` 可較 JPEG 節省 40–50% 體積）即採用該來源。務必注意：`<picture>` 本身只是規則包裝器，真正的圖片顯示元素與 `alt`、`width`、`height`、`loading`、`fetchpriority` 屬性依然掛載於內層的 `<img>` 備援標籤上。
-->

---
<!-- header: '2.3 連結、清單、表格與響應式媒體' -->

## 2.3 原生影音 (`<video>` / `<audio>`) 與安全嵌入 (`<iframe>`)

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 原生 `<video>`、`<audio>` 與字幕軌道

```html
<video controls preload="metadata"
       poster="keynote-cover.webp"
       width="960" height="540">
  <source src="keynote.webm" type="video/webm">
  <source src="keynote.mp4" type="video/mp4">
  <track kind="captions" src="keynote-zh.vtt"
         srclang="zh-Hant" label="繁體中文" default>
  <p>您的瀏覽器不支援原生影片，請
     <a href="keynote.mp4">下載影片</a>。</p>
</video>
```

- **自動播放政策**：瀏覽器封鎖有聲自動播放；僅 `autoplay muted playsinline` 允許背景靜音播放
- **無障礙字幕**：`<track kind="captions">`（WebVTT 格式）為聽障與靜音環境提供必備文字字幕
- **`<audio controls>`**：播客與語音講解同樣須提供文字逐字稿

</div>
<div class="card">

### 嵌入式框架 `<iframe>` 安全與效能守則

```html
<iframe
  src="https://maps.example.com/embed?q=FCU"
  title="逢甲大學校園位置互動地圖"
  width="600" height="400"
  loading="lazy"
  referrerpolicy="no-referrer"
  sandbox="allow-scripts allow-same-origin">
</iframe>
```

- **強制 `title` 屬性**：WCAG 4.1.2 規定每個 `<iframe>` 都須具清晰 `title`，供螢幕閱讀器辨識嵌入框架用途
- **最小權限 `sandbox`**：預設封鎖腳本、表單與彈窗，再逐項白名單開放所需能力（避免同時開放 `allow-scripts` 與 `allow-same-origin` 給不可信第三方）
- **效能防護**：非首屏嵌入（YouTube、地圖）務必加 `loading="lazy"` 避免拖垮初始載入

</div>
</div>
</div>

<!--
HTML5 原生 `<video>` 與 `<audio>` 徹底終結了過去仰賴 Flash 外掛的時代。效能上建議設定 `preload="metadata"`（僅預載片長與尺寸，不浪費流量預載整部影片）並提供 `poster` 靜態封面與固有 `width`/`height` 防止 CLS；無障礙面則依 WCAG 1.2.2 規定為預錄影音提供 `<track kind="captions">` WebVTT 字幕檔。嵌入第三方服務（如地圖、表單、影片播放器）時，`<iframe>` 既是效能黑洞也是安全邊界：`loading="lazy"` 可將第三方腳本與連線延後至捲動接近時才載入；`sandbox` 屬性啟用嚴格的最小權限沙盒隔離，防止惡意第三方框架執行頂層導向（Top Navigation）或彈出視窗，但須謹記對不可信的同源內容切勿同時開啟 `allow-scripts` 與 `allow-same-origin`，否則該框架可自行移除自身 sandbox 屬性。
-->

---
<!-- header: '2.3 連結、清單、表格與響應式媒體' -->

## 概念核對問答 (CCQ 3)

<div class="ccq-columns">
<div class="ccq-text">

你正在審查一個商品詳情頁的 HTML 程式碼，頁面上包含：(1) 頁首的麵包屑導覽、(2) 首屏最大視覺主圖（LCP 影像），以及 (3) 購買 `<form>` 內用來開啟「尺寸對照表」的按鈕。下列哪一組實作完全符合現代 HTML5 最佳實踐？

- **A.** 麵包屑使用 `<ul>` 清單；首屏主圖加上 `loading="lazy"`；尺寸表按鈕使用不帶 `type` 的 `<button>`
- **B.** 麵包屑使用 `<nav aria-label="Breadcrumb"><ol>` 與 `aria-current="page"`；主圖加 `fetchpriority="high"` 與寬高；按鈕設 `type="button"`
- **C.** 麵包屑使用 `<div class="crumb">`；主圖省略 `width`/`height` 以自適應寬度；尺寸表按鈕使用 `<a href="#">`
- **D.** 麵包屑使用 `<dl>` 描述清單；首屏主圖設定 `fetchpriority="low"`；尺寸表按鈕使用 `<div role="button">`

</div>
<div class="ccq-logo">
<div class="ccq-badge-card">
<div class="ccq-badge-icon">⚡</div>
<strong>CCQ 3</strong><br>
導覽模式、CWV 影像與<br>表單內互動按鈕分工
</div>
</div>
</div>

<!--
本題綜合測驗 2.3 節三大實務要點：(1) 麵包屑屬於具階層順序的導覽地標，應採用 `<nav aria-label="Breadcrumb"><ol>` 並在當前頁加上 `aria-current="page"`；(2) 首屏主視覺為 LCP 候選資源，應使用 `fetchpriority="high"` 與固有 `width`/`height`（防 CLS），切不可套用 `loading="lazy"` 或 `fetchpriority="low"`；(3) 置於購買 `<form>` 內部的「尺寸對照表」屬非送出動作鈕，必須顯式宣告 `<button type="button">` 以防止預設 `type="submit"` 觸發表單送出，且不應改用 `<a href="#">` 或 `<div role="button">`。因此正確答案為 B。
-->

---
<!-- _class: lead -->
<!-- header: '2.4 現代 HTML5 表單與驗證系統' -->

# 2.4 現代 HTML5 表單與原生驗證系統
### Forms Architecture, Mobile Input Ergonomics & Validation Boundaries

> 表單是使用者與系統最頻繁的雙向介面——原生輸入語意同時決定行動操作流暢度、無障礙品質與資料正確性。

<!--
表單設計往往是 Web 應用程式轉換率與可用性的關鍵瓶頸。本節系統涵蓋 HTTP 表單傳輸語意（`GET` vs `POST`、`enctype`）、語意分組與標籤綁定、HTML5 完整輸入型別分類學、多元選擇控制項、行動優先的 `type`/`inputmode`/`autocomplete` 三重奏、進度與量表元素、宣告式約束驗證與 `:user-invalid` 體驗優化、前後端安全防禦邊界，並提供即時可操作的表單與行動虛擬鍵盤模擬器。
-->

---
<!-- header: '2.4 現代 HTML5 表單與驗證系統' -->

## 2.4 `<form>` 核心剖析：傳輸方法、`enctype`、分組與標記

<div class="card-deck">
<div class="two-columns">
<div class="card">

### `<form>` 傳輸三要素

- **`action`**：接收表單資料的後端端點 URL
- **`method` (`GET` vs `POST`)**：
  - **`GET`**：查詢／篩選等**冪等操作**，參數附於 URL 查詢字串（`?q=html`），可書籤分享；**嚴禁傳送密碼或個資**
  - **`POST`**：建立、修改、登入等**具副作用或敏感操作**，資料置於 HTTP Request Body
- **`enctype`（編碼格式）**：
  - 預設 `application/x-www-form-urlencoded`（純文字鍵值對）
  - 含 `<input type="file">` 檔案上傳時**必須**改設 **`multipart/form-data`**

</div>
<div class="card">

### `<fieldset>`、`<legend>` 與 `<label>` 綁定

```html
<form action="/register" method="POST">
  <fieldset>
    <legend>參加者基本資料</legend>
    <!-- 推薦：顯式 for/id 綁定（支援最佳、熱區最大） -->
    <label for="stu-email">校園信箱（必填）</label>
    <input id="stu-email" name="email" type="email"
           aria-describedby="email-hint" required>
    <p id="email-hint">將用於寄送電子研習證明</p>
  </fieldset>
</form>
```

- **顯式綁定 (`for`=`id`) 優於包覆式 (`<label><input></label>`)**：所有輔助科技與語音軟體皆 100% 支援，且 CSS 排版彈性高
- **嚴禁用 `placeholder` 取代 `<label>`**：輸入後即消失且對比度不足

</div>
</div>
</div>

<!--
表單元素 `<form>` 定義了瀏覽器封裝欄位資料並發起 HTTP 請求的契約。`GET` 與 `POST` 的選擇必須嚴格對齊 HTTP 語意：以 `GET` 傳送密碼或個資會將明文直接暴露於瀏覽器網址列、歷史紀錄、伺服器 Access Log 與代理伺服器快取中；反之，搜尋表單使用 `GET`（並包覆於 `<search>` 地標內）可讓使用者複製網址分享搜尋結果。當表單內含檔案上傳元件 `<input type="file">` 時，若遺忘設定 `enctype="multipart/form-data"`，瀏覽器僅會送出檔名字串而不會傳送檔案二進位內容。在無障礙結構上，`<fieldset>` 搭配首位子元素 `<legend>` 能讓螢幕閱讀器在焦點進入欄位前先朗讀群組題目；`aria-describedby` 則將常駐的格式提示或錯誤訊息程式化綁定至輸入框。
-->

---
<!-- header: '2.4 現代 HTML5 表單與驗證系統' -->

## 2.4 HTML5 文字與專用輸入型別完整分類表 (`<input type>`)

<div class="card-deck">

| `<input type>` | 語意用途與原生 UI 行為 | 關鍵屬性／注意事項 |
| :--- | :--- | :--- |
| `text` / `password` | 一般單行文字／遮罩密碼輸入 | 密碼欄搭配 `autocomplete="current-password"` 或 `new-password` |
| `email` / `url` | 電子郵件／完整網址，自帶原生格式驗證 | `email` 支援 `multiple` 逗號分隔多信箱；`url` 須含協定 `https://` |
| `tel` / `search` | 電話號碼／站內搜尋框（附原生清除按鈕 `×`） | `tel` 因各國格式差異**不預設驗證**，僅觸發撥號鍵盤 |
| `number` / `range` | **可加減運算之數值量度**／區間滑桿 | `min`/`max`/`step`；⚠️ **勿用 `number` 填學號、郵遞區號、OTP**！ |
| `date` / `time` / `datetime-local` | 原生日期、時間與本地日期時間選擇器 | 跨瀏覽器原生支援，傳值統一採 ISO 8601 (`YYYY-MM-DD`) |
| `color` | 系統原生色彩挑選器 | 固定輸出 7 碼小寫 HEX（如 `#0d9488`） |
| `file` | 本機檔案選取器（手機支援喚起相機） | 搭配 `accept=".pdf,image/*"`、`multiple`，表單須設 `multipart/form-data` |
| `hidden` | 隱藏欄位（如 CSRF Token、紀錄 ID） | 使用者不可見，但**仍可於 DevTools 修改**，絕非安全防護 |

</div>

<!--
HTML5 將原本單調的 `type="text"` 擴展為超過二十種語意輸入型別，讓瀏覽器原生提供格式驗證、專用 UI 元件（日曆、滑桿、色盤）與行動鍵盤適配，且對於尚未支援特定新型別的舊環境會自動優雅降級（Graceful Degradation）為 `type="text"`。其中工程實務最常出錯的是 `type="number"`：HTML 規格將其定義為「可加減運算的數值」（如購買張數、年齡），它會自動移除前導零、接受浮點科學記號 `1e5`，且在桌機游標懸停時轉動滑鼠滾輪會誤改數值，因此凡是「由數字組成的識別碼」（學號、信用卡號、郵遞區號、OTP 驗證碼）一律改用 `type="text"` 搭配 `inputmode="numeric"` 與 `pattern`。
-->

---
<!-- header: '2.4 現代 HTML5 表單與驗證系統' -->

## 2.4 選擇與多行輸入控制項：`radio`、`checkbox`、`<select>`、`<datalist>`

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 單選、複選與分組下拉選單

```html
<!-- 互斥單選：同 name 屬性＋包於 fieldset -->
<fieldset>
  <legend>午餐選擇</legend>
  <label><input type="radio" name="meal" value="meat" required> 葷食</label>
  <label><input type="radio" name="meal" value="veg"> 素食</label>
</fieldset>

<!-- 選項 ≥ 6 個改用 <select> + <optgroup> 分類 -->
<label for="track">議程軌道</label>
<select id="track" name="track">
  <optgroup label="前端工程">
    <option value="html">語意 HTML5 與無障礙</option>
    <option value="css">現代 CSS 版面架構</option>
  </optgroup>
  <optgroup label="AI 整合">
    <option value="agent">AI 輔助開發流程</option>
  </optgroup>
</select>
```

</div>
<div class="card">

### `<textarea>`、`<datalist>` 與選用決策

- **`<textarea rows="4">`**：多行自由文本輸入（留言、摘要）；注意無 `value` 屬性，預設值寫在開合標籤之間
- **`<datalist>` 自動建議**：以 `<input list="dept-list">` 連結 `<datalist id="dept-list">`，允許使用者**從建議挑選或自由輸入**（與強制受限的 `<select>` 不同）

| 選項數 | 選擇模式 | 推薦元件 | 核心理由 |
| :--- | :--- | :--- | :--- |
| **1** | 是／否切換 | `checkbox` | 空白鍵可逆開關 |
| **2–5** | 單選互斥 | `radio` | 零點擊一覽全選項 |
| **6+** | 單選互斥 | `<select>` | 節省垂直視口空間 |
| **10+** | 可自由輸入 | `<datalist>` | 支援關鍵字模糊篩選 |

</div>
</div>
</div>

<!--
選擇控制項的誤用會大幅增加表單填寫認知負荷。單選群組（`type="radio"`）仰賴相同的 `name` 屬性形成互斥狀態，且使用者可透過方向鍵在同組選項間切換，因此整個群組只需在其中一個項目或全部項目加上 `required` 即可要求必選；在 2 至 5 個選項的情境下，直接展開為 `radio` 讓使用者免點擊就能比對所有項目，體驗遠勝折疊式下拉選單。當單選選項達到 6 個以上時改用 `<select>` 並善用 `<optgroup label="...">` 進行視覺與無障礙分類。若需求屬於「提供常見建議值但仍允許自訂輸入」（如就讀科系、城市名稱），原生 `<datalist>` 不需任何第三方自動完成函式庫即可提供輕量篩選。
-->

---
<!-- header: '2.4 現代 HTML5 表單與驗證系統' -->

## 2.4 行動鍵盤與自動填寫三重奏：`type` + `inputmode` + `autocomplete`

<div class="card-deck">

| 屬性面向 | 核心職責 | 常用標準值 | 實務搭配與避坑指南 |
| :--- | :--- | :--- | :--- |
| **`type`** | 資料語意、內建驗證與原生控制項 | `text`, `email`, `tel`, `url`, `password`, `search` | 識別碼與 OTP 用 `type="text"`，不用 `type="number"` |
| **`inputmode`** | 明確指定手機／平板彈出的**虛擬鍵盤** | `numeric`（純 0–9）、`decimal`（含小數點）、`email`（含 `@`）、`tel`（撥號）、`search` | `type="text" inputmode="numeric"` 兼得純數字鍵盤與保留前導 `0` |
| **`autocomplete`** | 精準對應瀏覽器自動填寫與密碼管理員 | `given-name`, `family-name`, `email`, `tel`, `organization`, `current-password`, `new-password`, **`one-time-code`** | 勿設 `autocomplete="off"` 企圖阻止密碼管理員（現代瀏覽器會忽略）；`one-time-code` 可讓 iOS/Android 自動填入簡訊 OTP！ |
| **識別字修正** | 防止手機自動校正或首字大寫破壞帳號 | `autocorrect="off" autocapitalize="none" spellcheck="false"` | 適用於帳號、Email、學號與程式碼輸入框 |

<div class="callout">
<strong>三重奏實戰範例：</strong>簡訊驗證碼 ➔ <code>&lt;input type="text" inputmode="numeric" autocomplete="one-time-code" pattern="\d{6}" maxlength="6" required&gt;</code>
</div>
</div>

<!--
`type`、`inputmode` 與 `autocomplete` 是現代行動優先表單中三個彼此正交、各司其職的屬性。`type` 決定資料型別與約束驗證邏輯；`inputmode` 單純控制觸控裝置軟鍵盤佈局，不會觸發 `type="number"` 的數值解析副作用；`autocomplete` 則遵循 WHATWG Autofill Token 規範，同時服務瀏覽器地址簿、密碼管理員與行動系統級功能。特別值得一提的是 `autocomplete="one-time-code"`：在 iOS Safari 與 Android Chrome 上，只要簡訊驗證碼欄位標註此 token，系統收到驗證簡訊後會直接在鍵盤上方彈出一鍵填入建議，大幅降低使用者切換 App 抄寫驗證碼的流失率。在身分驗證頁面中，嚴格區分登入用 `current-password` 與註冊／改密用 `new-password` 是支援密碼管理員與 Passkeys 生態系的基本前提。
-->

---
<!-- header: '2.4 現代 HTML5 表單與驗證系統' -->

## 2.4 語意輸出、進度量表與表單解耦：`output`、`progress`、`meter`

<div class="card-deck">
<div class="two-columns">
<div class="card">

### `<output>`、`<progress>` 與 `<meter>` 精準區分

| 元素 | 語意定位 | 典型案例與關鍵屬性 |
| :--- | :--- | :--- |
| **`<output>`** | 表單互動計算的即時結果 | 報名總金額、滑桿即時數值；以 `for="a b"` 關聯來源欄位 |
| **`<progress>`** | **任務完成進度**（動態往 100% 推進） | 檔案上傳、多步驟表單（`value="60" max="100"`；無 `value` 表不定進度） |
| **`<meter>`** | 已知區間內的**靜態量度／水位錶** | 磁碟使用率、密碼強度、投票率（`min`, `max`, `low`, `high`, `optimum`） |

- **記憶分界**：會「跑完結束」的任務用 `<progress>`；衡量「目前水位或健康度」的儀表用 `<meter>`

</div>
<div class="card">

### 程式碼範例與 `form="form-id"` 解耦

```html
<!-- 1. 磁碟配額水位（超過 high=80 自動轉警戒色） -->
<label for="disk">專案空間使用率</label>
<meter id="disk" min="0" max="100" low="30" high="80"
       optimum="20" value="86">86%</meter>

<!-- 2. 表單外部按鈕透過 form 屬性關聯送出 -->
<form id="reg-form" action="/register" method="POST">
  <label for="qty">票數</label>
  <input id="qty" type="range" min="1" max="5" value="2">
  <output name="total" for="qty">NT$ 400</output>
</form>

<!-- 即使置於頁尾工具列或 <dialog> 外部也能觸發送出 -->
<button type="submit" form="reg-form">確認報名</button>
```

</div>
</div>
</div>

<!--
HTML5 提供三個常被忽略卻極具無障礙與語意價值的狀態呈現元素。`<output>` 預設隱式對映至 `status`（具 `aria-live="polite"` 效果），當使用者拖曳滑桿或調整數量時，螢幕閱讀器可即時播報更新後的計算結果。`<progress>` 與 `<meter>` 視覺上都呈現為長條圖，但語意截然不同：`<progress>` 表示一項正在進行中的工作進度（例如表單完成 2/3 步、檔案上傳 75%），若省略 `value` 則呈現不確定進度動畫；`<meter>` 則表示固定上下限內的純量測量值（如硬碟容量、電池電量、測驗分數），瀏覽器甚至會根據 `low`、`high`、`optimum` 三個門檻自動將量條染為綠、黃、紅三段狀態色。此外，任何表單控制項或 `<button>` 都可透過 `form="target-form-id"` 屬性與頁面他處的 `<form>` 綁定，徹底解決因 CSS 佈局（如固定於視窗底部的行動工具列）無法將按鈕寫在 `<form>` 標籤內的難題。
-->

---
<!-- header: '2.4 現代 HTML5 表單與驗證系統' -->

## 2.4 內建約束驗證屬性與 `:user-invalid` 體驗革命

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 零 JS 宣告式約束驗證屬性

| 屬性 | 驗證規則與作用說明 |
| :--- | :--- |
| `required` | 必填欄位（布林屬性），不可留空或未勾選 |
| `minlength` / `maxlength` | 字串最小／最大字元數限制 |
| `min` / `max` / `step` | 數值或日期的上下限與遞增步距 |
| `pattern` | 整串匹配的正規表達式（隱含 `^(?:...)$`，不需手動加 `^$`） |

```html
<label for="sid">學號（1 碼大寫英文 + 7 碼數字）</label>
<input id="sid" name="sid" type="text"
       pattern="[A-Z]\d{7}" maxlength="8"
       autocomplete="off" required>
```

</div>
<div class="card">

### CSS `:user-invalid` vs 舊式 `:invalid`

```css
/* ❌ 舊式 :invalid：頁面剛載入就把空白必填欄全標紅框！ */
/* ✅ 現代 :user-invalid：使用者實際互動後才顯示錯誤 */
input:user-invalid {
  border-color: #dc2626;
  background-color: #fef2f2;
}
input:user-valid {
  border-color: #0d9488;
}
```

- **Baseline Widely Available**：現代 Chrome、Firefox、Safari 已全面支援 `:user-invalid` 與 `:user-valid`
- **互動後觸發**：直到使用者輸入並離開欄位（blur）或按下送出，才亮出錯誤狀態，大幅降低挫折感

</div>
</div>
</div>

<!--
HTML5 Constraint Validation（約束驗證）允許開發者直接以宣告式屬性定義常見資料格式限制。必須特別提醒學生：`pattern` 屬性採用 JavaScript 正規表達式的 `v`（Unicode sets）模式，且瀏覽器會自動將整個模式包裹為完整字串比對（等同加上 `^(?:pattern)$`），同時「空字串不會觸發 `pattern` 失敗」，因此若欄位為必填仍須搭配 `required`。在視覺回饋面，過去用 CSS `:invalid` 最大的 UX 災難是使用者剛打開全新表單、一個字都還沒打，所有 `required` 欄位就立刻滿屏紅框；現代 CSS Selectors Level 4 引入的 `:user-invalid` 與 `:user-valid` 偽類完美解決此痛點，僅在使用者完成首次編輯互動或觸發表單送出後才套用驗證樣式。
-->

---
<!-- header: '2.4 現代 HTML5 表單與驗證系統' -->

## 2.4 驗證安全邊界：前端顧 UX，後端保安全

<div class="card-deck">
<div class="flow-strip">
  <div class="flow-node"><strong>Layer 1：HTML5 約束驗證</strong>即時回饋、免網路往返（僅為 UX）</div>
  <div class="flow-arrow">➔</div>
  <div class="flow-node"><strong>Layer 2：ValidityState API</strong>客製友善錯誤提示、焦點導引</div>
  <div class="flow-arrow">➔</div>
  <div class="flow-node"><strong>Layer 3：後端伺服器驗證</strong>唯一可信之安全防線（強制必做）</div>
</div>

<div class="two-columns">
<div class="card">

### 為什麼絕不能單獨信任前端 HTML 驗證？

- **DevTools 瞬間繞過**：攻擊者按 `F12` 即可刪除 `required`、`pattern`、`maxlength` 或在 `<form>` 加上 `novalidate`
- **跳過瀏覽器直打 API**：直接用 `curl`、Postman 或 Python 腳本送出任意畸形 Payload、負數金額或 SQL/XSS 攻擊字串
- **結論鐵律**：前端 HTML5 / JS 驗證的目的永遠是**提升合法使用者的操作體驗（UX）**；所有權限、型別、範圍與防注入檢查都必須在**後端 API 重新驗證**

</div>
<div class="card">

### 客製錯誤訊息與 `novalidate` 正確用途

```js
const sidInput = document.getElementById('sid');
sidInput.addEventListener('invalid', () => {
  if (sidInput.validity.patternMismatch) {
    sidInput.setCustomValidity('請輸入 1 碼大寫英文 + 7 碼數字');
  }
});
// 關鍵：使用者重新輸入時務必清空，否則永遠卡在無效狀態！
sidInput.addEventListener('input', () => {
  sidInput.setCustomValidity('');
});
```

- **`<form novalidate>`**：僅用於要以自製無障礙錯誤摘要（`aria-live`）取代瀏覽器原生氣泡時；**仍須透過 JS 呼叫 `checkValidity()`**

</div>
</div>
</div>

<!--
在資安與軟體工程實務中，將前端表單驗證誤當成安全防線是最危險的觀念錯誤之一（對應 OWASP Top 10 之不安全設計與輸入驗證缺失）。瀏覽器運行於使用者完全掌控的終端環境，任何 `maxlength`、`pattern`、`readonly`、`disabled` 與 `type="hidden"` 欄位皆可在兩秒內透過 DevTools 或 HTTP 客戶端任意竄改。因此正確的雙層防禦架構為：前端利用 HTML5 屬性與 Constraint Validation API（`checkValidity()`、`reportValidity()`、`validity` 物件與 `setCustomValidity()`）提供毫秒級即時回饋、協助合法使用者迅速修正錯誤並節省無效伺服器請求；後端則視所有來自網路的輸入為「不可信資料（Untrusted Input）」，執行嚴格的 Schema 驗證、消毒與商業邏輯核對。
-->

---
<!-- header: '2.4 現代 HTML5 表單與驗證系統' -->

## 互動模擬器：HTML5 表單輸入、行動虛擬鍵盤與約束驗證測試

<div class="web-lab-stage" id="ch02-form-lab">
  <div class="web-lab-toolbar">
    <button type="button" class="web-lab-btn is-active" data-preset="email" aria-pressed="true">📧 Email</button>
    <button type="button" class="web-lab-btn" data-preset="otp" aria-pressed="false">🔐 OTP 6碼</button>
    <button type="button" class="web-lab-btn" data-preset="phone" aria-pressed="false">📱 手機號碼</button>
    <button type="button" class="web-lab-btn" data-preset="password" aria-pressed="false">🔑 新密碼</button>
    <button type="button" class="web-lab-btn" data-preset="sid" aria-pressed="false">🎓 學號 Regex</button>
    <span class="web-lab-badge" data-role="form-kbd-badge">⌨️ Email 專屬鍵盤 (@ / .)</span>
  </div>
  <div class="web-lab-grid-55">
    <div class="web-lab-panel">
      <h3>🧪 即時輸入與瀏覽器 Constraint Validation 實測</h3>
      <label for="ch02-live-input" data-role="form-label" style="font-size:14.5px;font-weight:700;color:#134e4a;">校園電子信箱（必填）</label>
      <input id="ch02-live-input" class="web-lab-input" data-role="form-input" type="email" inputmode="email" autocomplete="email" placeholder="student@fcu.edu.tw" required>
      <div style="font-size:12.5px;color:#475569;" data-role="form-hint">輸入任意內容或點下方範例，即時觀察瀏覽器 ValidityState 變化。</div>
      <div style="display:flex;flex-wrap:wrap;gap:6px;">
        <button type="button" class="web-lab-btn" data-action="fill-valid" style="padding:4px 10px;font-size:12.5px;">✅ 填入合法範例</button>
        <button type="button" class="web-lab-btn" data-action="fill-invalid" style="padding:4px 10px;font-size:12.5px;">❌ 填入錯誤範例</button>
        <button type="button" class="web-lab-btn" data-action="fill-clear" style="padding:4px 10px;font-size:12.5px;">🧹 清空</button>
      </div>
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 10px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:7px;">
        <span style="font-size:13px;font-weight:700;color:#334155;">input.checkValidity()</span>
        <span class="web-lab-badge is-warn" data-role="form-valid-badge">⚠️ 尚未輸入（valueMissing）</span>
      </div>
      <div class="web-lab-console" data-role="form-validity" style="font-size:12px;padding:8px 10px;">validity = { valueMissing: true, typeMismatch: false, patternMismatch: false, tooShort: false, valid: false }</div>
    </div>
    <div class="web-lab-panel">
      <h3>📱 HTML5 屬性三重奏與模擬行動虛擬鍵盤</h3>
      <div class="web-lab-console" data-role="form-code" style="font-size:12.5px;padding:8px 10px;">&lt;input type="email" inputmode="email"
       autocomplete="email"
       autocapitalize="none" required&gt;</div>
      <div style="border:1.5px solid #cbd5e1;border-radius:9px;padding:8px 10px;background:#f1f5f9;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
          <span style="font-size:12px;font-weight:700;color:#334155;" data-role="kbd-title">行動端鍵盤預覽：Email Layout</span>
          <span class="web-lab-badge" style="font-size:11px;" data-role="kbd-autofill">Autofill: email</span>
        </div>
        <div data-role="kbd-keys" style="display:flex;flex-direction:column;gap:4px;"></div>
      </div>
      <div style="padding:7px 10px;background:#f0fdfa;border:1px solid #99f6e4;border-left:4px solid #0d9488;border-radius:7px;font-size:12.5px;color:#134e4a;margin-top:auto;" data-role="form-why">
        💡 結合 type="email"、inputmode="email" 與 autocomplete="email"，手機直接顯示 @ 與 . 快捷鍵並支援一鍵帶入信箱。
      </div>
    </div>
  </div>
</div>

<!--
此互動模擬器讓學生在投影片中直接操作瀏覽器原生的 HTML5 Constraint Validation API（`input.checkValidity()` 與 `input.validity` 各布林旗標），同時觀察不同欄位情境下 `type`、`inputmode`、`autocomplete`、`pattern` 與行動虛擬鍵盤佈局的精準對應關係。透過五種高頻實務案例（Email、6 碼簡訊 OTP、台灣手機號碼、註冊新密碼、逢甲學號 Regex），學生能親眼驗證：為什麼 OTP 驗證碼 `048291` 必須採 `type="text" inputmode="numeric" autocomplete="one-time-code"` 而非 `type="number"`（保留前導零且觸發純數字鍵盤與簡訊自動填入），以及瀏覽器如何在零手寫正規檢查程式碼的情況下即時回報 `valueMissing`、`typeMismatch`、`patternMismatch` 與 `tooShort`。
-->

---
<!-- header: '2.4 現代 HTML5 表單與驗證系統' -->

## 概念核對問答 (CCQ 4)

<div class="ccq-columns">
<div class="ccq-text">

某登入流程包含一個「6 碼簡訊驗證碼（OTP）」輸入欄位，驗證碼可能以數字 `0` 開頭（例如 `048291`）。下列哪一種 HTML5 表單設計同時兼顧行動端最佳體驗與系統安全性？

- **A.** 使用 `<input type="number" autocomplete="off">` 搭配 `method="GET"`，讓手機跳出數字鍵盤並快取紀錄
- **B.** 使用 `<input type="password" inputmode="email">` 並僅靠前端 `pattern="\d{6}"` 驗證，讓後端免再重驗
- **C.** 使用 `<input type="text" inputmode="numeric">` 搭配 `pattern="\d{6}"`，因 DevTools 無法改寫 HTML 故免後端驗證
- **D.** 使用 `<input type="text" inputmode="numeric" autocomplete="one-time-code" pattern="\d{6}">` 以 `POST` 送出，且後端強制重驗

</div>
<div class="ccq-logo">
<div class="ccq-badge-card">
<div class="ccq-badge-icon">🔐</div>
<strong>CCQ 4</strong><br>
行動輸入三重奏與<br>前後端驗證安全邊界
</div>
</div>
</div>

<!--
本題整合 2.4 節表單安全、行動鍵盤三重奏與前後端驗證分層觀念。簡訊驗證碼屬於可能含前導 `0` 的固定長度數字字串，故不可使用 `type="number"`（會移除前導零且允許 `e` 與滾輪誤改），而應採 `type="text"` 配合 `inputmode="numeric"` 彈出純數字鍵盤，並以 `autocomplete="one-time-code"` 支援行動作業系統自動讀取簡訊一鍵填入；登入驗證屬敏感操作，表單必須採用 `method="POST"` 而非 `GET`（避免 OTP 殘留於 URL 與伺服器紀錄）；最關鍵的是前端 `pattern` 僅負責 UX 即時提示，後端伺服器永遠必須重新驗證有效期限、格式與嘗試次數。故正確答案為 D。
-->

---
<!-- _class: lead -->
<!-- header: '2.5 原生互動疊層、焦點與無障礙' -->

# 2.5 原生互動疊層、焦點管理與無障礙
### Native Overlays (`<dialog>`, `[popover]`, `<details>`), `inert` & WAI-ARIA

> 現代瀏覽器已將最難寫對的對話框、氣泡提示與手風琴納入原生 HTML 標準——告別上百行易破版的自製 JS 覆蓋層。

<!--
過去十年間，前端工程師為了製作無障礙的模態對話框、浮動下拉選單與手風琴元件，往往必須引入龐大的第三方 UI 函式庫並撰寫大量焦點陷阱（Focus Trap）與 `z-index` 堆疊管理程式碼。HTML Living Standard 近年的重大進展（Top Layer、`<dialog>`、Popover API、互斥 `<details name>` 與全域 `inert` 屬性）讓瀏覽器引擎直接承擔這些高複雜度任務。本節逐一解析這些現代原語的契約、決策矩陣、鍵盤焦點理論與 WAI-ARIA 核心法則。
-->

---
<!-- header: '2.5 原生互動疊層、焦點與無障礙' -->

## 2.5 原生模態對話框：`<dialog>` 與 `.showModal()`

<div class="card-deck">
<div class="two-columns-64">
<div class="card">

### 宣告式關閉與 `.returnValue`

```html
<button type="button" id="open-btn">檢視報名須知</button>

<dialog id="notice-dialog" closedby="any"
        aria-labelledby="dlg-title">
  <h1 id="dlg-title">研討會報名須知</h1>
  <p>請攜帶學生證於 09:00 前完成現場報到。</p>
  <form method="dialog">
    <button value="cancel">關閉</button>
    <button value="accept" autofocus>我已瞭解</button>
  </form>
</dialog>
```

```js
openBtn.addEventListener('click', () => dlg.showModal());
dlg.addEventListener('close', () => {
  console.log(dlg.returnValue); // "accept" or "cancel"
  dlg.returnValue = '';         // 清空避免下次 Esc 殘留舊值
});
```

</div>
<div class="card">

### `.showModal()` vs `.show()` 與五大免費能力

- **`.showModal()`（模態）vs `.show()`（非模態）**：唯有 `.showModal()` 會進入 **Top Layer**、顯示 `::backdrop` 並自動鎖定背景 `inert`
- **終結 `z-index` 地獄**：Top Layer 永遠凌駕於所有堆疊上下文之上
- **焦點與 `Esc` 全自動**：自動限制焦點於視窗內，按 `Esc` 關閉後**自動把焦點還給原觸發按鈕**
- **原生遮罩輕量關閉**：`closedby="any"` 支援點擊遮罩關閉；`::backdrop` 可自訂毛玻璃效果
- **勿重複加 ARIA**：原生 `<dialog>` 嚴禁再手寫 `role="dialog"` 或 `aria-modal`

</div>
</div>
</div>

<!--
HTML5 原生 `<dialog>` 搭配 `.showModal()` 將 WAI-ARIA Authoring Practices 中最複雜的模態視窗規範直接實作於瀏覽器核心：渲染於獨立的 Top Layer（完全不受父容器 `overflow: hidden` 或 `z-index` 限制）、自動將背景文件設為 `inert`、自動建立 `::backdrop` 偽元素、將焦點移入視窗並於關閉時歸還原觸發元件。`<form method="dialog">` 讓表單送出時不發送 HTTP 請求而直接關閉對話框，並把被點擊按鈕的 `value` 寫入 `dialog.returnValue`（建議在 `close` 事件讀取後重設為空字串，以免下次按 `Esc` 取消時讀到上一次殘留的 `"accept"`）。注意 `.show()` 開啟的是非模態視窗，不會有遮罩也不會鎖定背景，實務上幾乎皆以 `.showModal()` 搭配 `<dialog>`，非模態場景則改用 `[popover]`。
-->

---
<!-- header: '2.5 原生互動疊層、焦點與無障礙' -->

## 2.5 原生非模態浮層：`[popover]` API（零 JavaScript）

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 宣告式零 JS 提示氣泡與功能選單

```html
<!-- popovertarget 直接指向目標 id，零 JS 運作！ -->
<button type="button" popovertarget="help-tip">
  ℹ️ 學號格式說明
</button>

<div id="help-tip" popover="auto">
  <h3>逢甲學號規則</h3>
  <p>請輸入 1 碼大寫英文 + 7 碼數字（如 D1234567）。</p>
  <button type="button" popovertarget="help-tip"
          popovertargetaction="hide">我知道了</button>
</div>
```

- **`popovertargetaction`**：支援 `toggle`（預設）、`show`、`hide` 三種純 HTML 宣告動作
- **同樣進入 Top Layer**：絕不會被卡片的 `overflow: hidden` 裁切

</div>
<div class="card">

### `popover="auto"` vs `popover="manual"`

| 特性 | `popover="auto"`（預設） | `popover="manual"` |
| :--- | :--- | :--- |
| **點擊外部輕量關閉** | ✅ 自動關閉 (Light Dismiss) | ❌ 須由按鈕或 JS 顯式關閉 |
| **`Esc` 鍵關閉** | ✅ 自動支援 | ❌ 不自動關閉 |
| **開啟時自動收合其他** | ✅ 關閉同層其他 `auto` 氣泡 | ❌ 可與其他浮層並存 |
| **典型適用情境** | 下拉選單、格式說明氣泡、行動子選單 | 系統通知 Toast、持久化浮動工具列 |

<div class="callout" style="margin-top:8px; font-size:15.5px;">
<strong>重要提醒：</strong><code>[popover]</code> 天生為<strong>非模態</strong>（背景仍可點擊與操作），切勿對帶有 <code>popover</code> 屬性的元素呼叫 <code>showModal()</code>！
</div>

</div>
</div>
</div>

<!--
Popover API 已於 2025 年 1 月正式達成 Baseline Newly Available（Chrome、Edge、Firefox、Safari 全數支援）。它補齊了 `<dialog>.showModal()` 以外的非模態浮層缺口：過去製作下拉選單或提示卡片時，開發者必須自己監聽全域 `document.addEventListener('click')` 判斷點擊座標是否落在外部、處理 `Esc` 關閉、並費心處理 `z-index` 與父層 `overflow: hidden` 裁切問題。現在只需在觸發按鈕放上 `popovertarget="id"` 並在浮層元素加上 `popover`（等價於 `popover="auto"`），瀏覽器即原生接管 Top Layer 提升、點擊外部輕量關閉（Light Dismiss）、`Esc` 關閉與單開互斥管理，完全不需撰寫一行 JavaScript。搭配 CSS Anchor Positioning（將於 Ch03 介紹）更可精準對齊觸發按鈕位置。
-->

---
<!-- header: '2.5 原生互動疊層、焦點與無障礙' -->

## 2.5 原生揭露與互斥手風琴：`<details>` 與 `<summary>`

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 零 JS 單開互斥手風琴 (`name` 屬性)

```html
<section aria-labelledby="faq-heading">
  <h2 id="faq-heading">常見問題 (FAQ)</h2>

  <!-- 同 name 值自動形成互斥群組：展開一項自動收合他項 -->
  <details name="symposium-faq" open>
    <summary>是否提供電子研習證明？</summary>
    <p>全程參與即可於會後透過報名信箱下載 PDF 證明。</p>
  </details>
  <details name="symposium-faq">
    <summary>現場是否提供電源與 Wi-Fi？</summary>
    <p>資電館會場全區提供插座與校園無線網路。</p>
  </details>
</section>
```

</div>
<div class="card">

### `<details>` 進階特性與必避地雷

- **原生支援 `Ctrl/Cmd+F` 搜尋展開**：收合中的內文採瀏覽器 `hidden=until-found` 機制，搜尋命中隱藏關鍵字時會**自動展開**該面板（優於手寫 `display: none`）
- **狀態選取器**：CSS 以 `details[open]` 客製展開樣式，`summary::marker` 自訂箭頭圖示，JS 可監聽 `toggle` 事件
- **互斥取捨**：加上相同 `name` 可實現單開手風琴（Baseline 2024-09），但若使用者需要同時比對多個答案，省略 `name` 體驗更佳
- **⚠️ 嚴禁在 `<summary>` 內放標題或按鈕**：`<summary>` 隱式角色為 `button`，內嵌 `<h3>` 會導致部分螢幕閱讀器抹除標題語意

</div>
</div>
</div>

<!--
`<details>` 與 `<summary>` 是 HTML5 原生行內揭露（Disclosure）原語，不需 JavaScript 即具備點擊展開、鍵盤 `Enter`/`Space` 切換與自動維護無障礙展開狀態的能力。其一大隱藏優勢在於與瀏覽器內建「在頁面中尋找（Find-in-Page, Ctrl/Cmd+F）」的整合：當使用者搜尋的關鍵字位於尚未展開的 `<details>` 內部時，瀏覽器會自動展開該 `<details>` 並捲動高亮文字，這是傳統以 `display: none` 實作的 JavaScript 手風琴無法提供的體驗。2024 年底跨瀏覽器全面支援的 `<details name="group">` 屬性更讓開發者只需賦予相同 `name`（概念類似 `<input type="radio" name="...">`）就能零程式碼實現互斥手風琴。但務必留意：`<summary>` 在無障礙樹中扮演按鈕角色，其子內容會被扁平化為按鈕文字，故切勿在 `<summary>` 內塞入 `<h2>`/`<h3>`、連結或額外按鈕。
-->

---
<!-- header: '2.5 原生互動疊層、焦點與無障礙' -->

## 2.5 原生覆蓋與揭露元件決策矩陣

<div class="card-deck">

| 評估維度 | `<dialog>` (`.showModal()`) | `[popover="auto"]` | `<details>` / `<summary>` |
| :--- | :--- | :--- | :--- |
| **模態性 (Modality)** | **模態**：強制阻斷背景操作 | **非模態**：背景仍可自由互動 | **行內展開**：佔據正常文件流空間 |
| **渲染層級** | 瀏覽器 **Top Layer** + `::backdrop` | 瀏覽器 **Top Layer**（預設無遮罩） | 文件正常流（受父層版面影響） |
| **鍵盤焦點行為** | 自動**焦點陷阱**＋關閉還原焦點 | 沿用自然 `Tab` 順序，不鎖死焦點 | 沿用自然 `Tab` 順序 |
| **關閉觸發方式** | `Esc`、`<form method="dialog">`、`closedby="any"` | 點擊外部輕量關閉、`Esc`、再次點擊按鈕 | 點擊 `<summary>` 或展開同 `name` 他項 |
| **`Ctrl+F` 搜尋隱藏文** | ❌ 未開啟前不可見 | ❌ 未開啟前不可見 | ✅ **命中關鍵字自動展開** |
| **所需 JavaScript** | 極簡 1 行（`.showModal()`） | **0 行**（純 `popovertarget`） | **0 行**（含 `name` 互斥） |
| **📱 手機端延伸模式** | 重要確認、登入表單、**手機底部抽屜 (Bottom Sheet)** | 下拉選單、格式提示氣泡、快速篩選 | FAQ、條款折疊、進階設定展開 |

<div class="callout">
<strong>三句選型口訣：</strong>「一定要先表態才能繼續」➔ <code>&lt;dialog&gt;.showModal()</code>；「隨看隨關不擋路」➔ <code>[popover]</code>；「行內折疊可搜尋」➔ <code>&lt;details&gt;</code>。
</div>
</div>

<!--
面對真實產品需求時，選擇錯誤的疊層原語會同時破壞可用性與無障礙性：例如將必須確認才能刪除帳號的視窗做成 `popover="auto"`，會讓使用者誤點背景或直接 `Tab` 跑回頁面而漏掉警告；反之若將一個單純的欄位格式說明做成模態 `<dialog>`，又會粗暴打斷填表節奏。這張決策矩陣從模態性、渲染層級、焦點管理、關閉機制、頁內搜尋能力與行動端適配六大維度提供系統化的選型標準。在行動裝置上，將 `<dialog>` 搭配 CSS 定位於視口底緣即可成為無障礙的原生 Bottom Sheet（底部抽屜），完整繼承 Top Layer、背景 `inert` 與 `Esc`/返回鍵關閉語意。
-->

---
<!-- header: '2.5 原生互動疊層、焦點與無障礙' -->

## 互動沙盒：親手體驗 `<dialog>`、`[popover]` 與 `<details name>`

<div class="web-lab-stage" id="ch02-overlay-lab">
  <div class="three-columns">
    <div class="web-lab-panel">
      <h3>1. &lt;dialog&gt; 模態視窗</h3>
      <div style="font-size:13.5px;color:#475569;">開啟模擬模態遮罩，背景轉為 <code>inert</code> 並回傳按鈕 <code>value</code>。</div>
      <div style="position:relative;min-height:142px;border:1.5px dashed #cbd5e1;border-radius:8px;padding:10px;background:#f8fafc;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:8px;overflow:hidden;">
        <div data-role="dlg-bg-content" style="text-align:center;transition:opacity 0.15s ease;">
          <div style="font-size:12.5px;color:#64748b;margin-bottom:6px;">背景主頁面區域</div>
          <button type="button" class="web-lab-btn is-active" data-action="dlg-open">🪟 開啟 showModal()</button>
        </div>
        <div data-role="dlg-backdrop" hidden style="position:absolute;inset:0;background:rgba(15,23,42,0.58);display:none;align-items:center;justify-content:center;padding:10px;z-index:15;">
          <div role="dialog" aria-modal="true" aria-label="報名確認對話框" style="background:#ffffff;border:2px solid #0d9488;border-radius:9px;padding:10px 12px;width:92%;box-shadow:0 10px 24px rgba(15,23,42,0.3);text-align:left;">
            <div style="font-size:14px;font-weight:700;color:#134e4a;margin-bottom:4px;">確認送出研討會報名？</div>
            <div style="font-size:12px;color:#475569;margin-bottom:8px;">按 Esc 或下方按鈕關閉視窗</div>
            <div style="display:flex;justify-content:flex-end;gap:6px;">
              <button type="button" class="web-lab-btn" data-action="dlg-choice" data-val="cancel" style="padding:4px 9px;font-size:12.5px;">Cancel</button>
              <button type="button" class="web-lab-btn is-active" data-action="dlg-choice" data-val="confirm" style="padding:4px 9px;font-size:12.5px;">Confirm</button>
            </div>
          </div>
        </div>
      </div>
      <div class="web-lab-console" data-role="dlg-readout" style="font-size:12.5px;padding:7px 10px;">dialog.returnValue = "(尚未開啟)"</div>
      <div style="display:flex;flex-wrap:wrap;gap:5px;margin-top:auto;">
        <span class="web-lab-badge">Focus Trap: YES</span>
        <span class="web-lab-badge">Esc: YES</span>
        <span class="web-lab-badge is-warn">JS: 1 line</span>
      </div>
    </div>
    <div class="web-lab-panel">
      <h3>2. [popover] 非模態氣泡</h3>
      <div style="font-size:13.5px;color:#475569;">不鎖定背景焦點；點擊氣泡外部任意處即自動輕量關閉。</div>
      <div style="position:relative;min-height:142px;border:1.5px dashed #cbd5e1;border-radius:8px;padding:10px;background:#f8fafc;display:flex;flex-direction:column;gap:8px;">
        <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;">
          <button type="button" class="web-lab-btn is-active" data-action="pop-toggle" aria-expanded="false" style="padding:5px 10px;font-size:13px;">ℹ️ 學號格式說明</button>
          <button type="button" class="web-lab-btn" data-action="pop-bg-ping" style="padding:5px 9px;font-size:12.5px;">背景鈕 (<span data-role="pop-bg-count">0</span>)</button>
        </div>
        <div style="font-size:12px;color:#64748b;">開啟氣泡後試著直接點擊「背景鈕」或空白處，體驗非模態輕量關閉。</div>
        <div data-role="pop-panel" hidden style="position:absolute;top:48px;left:10px;right:10px;z-index:20;background:#ffffff;border:2px solid #0284c7;border-radius:8px;padding:9px 11px;box-shadow:0 10px 24px rgba(15,23,42,0.18);">
          <div style="font-size:13px;font-weight:700;color:#0369a1;margin-bottom:3px;">popover="auto" 格式提示</div>
          <div style="font-size:12.5px;color:#334155;">輸入 1 碼大寫英文 + 7 碼數字（如 <code>D1234567</code>）。點擊外部自動關閉！</div>
        </div>
      </div>
      <div class="web-lab-console" data-role="pop-readout" style="font-size:12.5px;padding:7px 10px;">popover state = "closed"</div>
      <div style="display:flex;flex-wrap:wrap;gap:5px;margin-top:auto;">
        <span class="web-lab-badge">Focus Trap: NO</span>
        <span class="web-lab-badge">Light-Dismiss: YES</span>
        <span class="web-lab-badge">JS: 0 lines</span>
      </div>
    </div>
    <div class="web-lab-panel">
      <h3>3. &lt;details name&gt; 手風琴</h3>
      <div style="font-size:13.5px;color:#475569;">共用 <code>name="ch02-faq"</code>；點開 Q2 自動收合 Q1。</div>
      <div role="group" aria-label="原生互斥手風琴體驗" data-role="faq-group" style="display:flex;flex-direction:column;gap:6px;min-height:142px;">
        <details name="ch02-faq" open style="border:1px solid #cbd5e1;border-radius:7px;padding:6px 9px;background:#f8fafc;font-size:13px;">
          <summary style="cursor:pointer;font-weight:700;color:#134e4a;">Q1. 是否提供電子研習證明？</summary>
          <p style="margin:5px 0 0 0;color:#334155;font-size:12.5px;line-height:1.4;">全程參與即可於會後下載 PDF 證明。</p>
        </details>
        <details name="ch02-faq" style="border:1px solid #cbd5e1;border-radius:7px;padding:6px 9px;background:#f8fafc;font-size:13px;">
          <summary style="cursor:pointer;font-weight:700;color:#134e4a;">Q2. 實作課程需自備筆電嗎？</summary>
          <p style="margin:5px 0 0 0;color:#334155;font-size:12.5px;line-height:1.4;">現場提供電源與 Wi-Fi，建議攜帶筆電。</p>
        </details>
        <details name="ch02-faq" style="border:1px solid #cbd5e1;border-radius:7px;padding:6px 9px;background:#f8fafc;font-size:13px;">
          <summary style="cursor:pointer;font-weight:700;color:#134e4a;">Q3. 支援 Ctrl+F 搜尋隱藏文字？</summary>
          <p style="margin:5px 0 0 0;color:#334155;font-size:12.5px;line-height:1.4;">支援！瀏覽器命中隱藏內文會自動展開。</p>
        </details>
      </div>
      <div class="web-lab-console" data-role="faq-readout" style="font-size:12.5px;padding:7px 10px;">open item = "Q1" (name="ch02-faq")</div>
      <div style="display:flex;flex-wrap:wrap;gap:5px;margin-top:auto;">
        <span class="web-lab-badge">Inline Disclosure</span>
        <span class="web-lab-badge">Auto Ctrl+F</span>
        <span class="web-lab-badge">JS: 0 lines</span>
      </div>
    </div>
  </div>
  <div class="callout" style="padding:9px 14px;font-size:15px;">
    <strong>互動比較重點：</strong>需要阻斷背景強制決策用 <code>&lt;dialog&gt;.showModal()</code>；不干擾主流程的浮動提示用 <code>[popover]</code>；行內折疊詳情則優先用原生 <code>&lt;details&gt;</code>。
  </div>
</div>

<!--
此互動沙盒在同一畫面中並排比較 HTML Living Standard 三大原生覆蓋與揭露原語的互動語意。(1) 模態 `<dialog>` 透過 `.showModal()` 進入瀏覽器頂層（Top Layer）並使背景文件自動進入 `inert` 狀態，透過 `<form method="dialog">` 結束時會將按鈕 `value` 寫入 `dialog.returnValue`（此處於投影片容器內以等價模擬遮罩呈現，避免原生全螢幕頂層脫離簡報縮放視口）；(2) `popover="auto"` 屬非模態覆蓋層，不攔截背景操作與一般 `Tab` 順序，並由瀏覽器原生管理點擊外部與 `Esc` 的輕量關閉（Light Dismiss）；(3) 同名 `<details name="ch02-faq">`（Baseline Newly Available since 2024-09）無須任何 JavaScript 即可實現單開互斥手風琴，且內文保留瀏覽器內建 Find-in-Page（Ctrl/Cmd+F）自動展開能力。
-->

---
<!-- header: '2.5 原生互動疊層、焦點與無障礙' -->

## 2.5 鍵盤焦點管理、`tabindex` 鐵律與全域 `inert` 屬性

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 自然 DOM 焦點順序與 `tabindex` 三態

| `tabindex` 值 | 行為機制 | 工程使用規範 |
| :--- | :--- | :--- |
| **`0`** | 依 **DOM 出現順序**納入鍵盤 `Tab` 循環 | 僅用於可捲動容器（如 `<pre>`、寬表格包裝器）或必要自製元件 |
| **`-1`** | 不進 `Tab` 序列，但可由 **JS `.focus()`** 或錨點聚焦 | 錯誤訊息摘要區、跳轉目標區段（如 `<main id="main" tabindex="-1">`） |
| **`≥ 1`（正數）** | 強制搶先於所有 `0` 與原生互動元件之前 | ❌ **全面禁止！** 會徹底破壞全頁導覽順序且極難維護 |

- **視覺順序＝DOM 順序**：勿用 CSS `order` 或 `flex-direction: row-reverse` 任意顛倒互動按鈕順序，避免 `Tab` 焦點在畫面上亂跳

</div>
<div class="card">

### 全域 `inert` 屬性：一招封鎖非作用中區域

```html
<!-- 側邊抽屜開啟時，將背景主殼層整個設為 inert -->
<div id="page-shell" inert>
  <header>...</header>
  <main>...</main>
</div>

<!-- 離屏收合中的側邊選單加上 inert，防 Tab 跑到畫面外 -->
<aside id="drawer" inert>
  <nav>...</nav>
</aside>
```

- **單一布林屬性達成四大隔離**：內部所有元素自動①不可點擊、②移出 `Tab` 序列、③從無障礙樹隱藏、④不參與 `Ctrl+F` 搜尋
- **視覺提示**：若區塊仍可見，搭配 CSS `[inert] { opacity: 0.45; }` 明確告知已停用

</div>
</div>
</div>

<!--
鍵盤可操作性（WCAG 2.1.1）不僅服務視障與肢體障礙使用者，更是進階工程師日常操作效率的基石。焦點管理的核心原則是「讓 HTML DOM 原始碼順序自然對應視覺閱讀順序」；一旦某個開發者在表單中寫出 `tabindex="1"`，整個頁面的導覽就會先跳過導覽列直接落入該欄位，再回頭補走其他元件，造成嚴重混亂。至於 `tabindex="-1"` 則是實作「跳至主內容連結（Skip to Main Content）」與「表單錯誤自動聚焦標題」的關鍵工具。全域布林屬性 `inert`（Baseline Widely Available）解決了傳統離屏抽屜選單（Off-canvas Drawer）的一大通病：過去用 CSS `transform: translateX(-100%)` 把選單藏到螢幕外時，使用者按 `Tab` 鍵焦點仍會悄悄溜進看不見的按鈕裡；加上 `inert` 即可一鍵將整棵子樹從互動、焦點與無障礙樹完全隔離。
-->

---
<!-- header: '2.5 原生互動疊層、焦點與無障礙' -->

## 2.5 WAI-ARIA 核心原則與 WCAG 2.2 AA 快速檢核表

<div class="card-deck">
<div class="two-columns">
<div class="card">

### WAI-ARIA 第一法則與三大分類

> 「若原生 HTML 元素或屬性已具備所需的語意與行為，**請優先使用原生 HTML**，切勿以通用元素拼湊 ARIA。」

- **Roles（角色）**：宣告元件是什麼（原生 `<button>`、`<nav>` 已內建，勿重複寫 `role="navigation"`）
- **States（動態狀態）**：隨互動改變，如 `aria-expanded="true|false"`、`aria-selected`、`aria-invalid`
- **Properties（關聯屬性）**：
  - `aria-label` / `aria-labelledby`（無障礙名稱）
  - `aria-describedby`（輔助說明與錯誤文字）
  - `aria-controls`（控制對象 ID）、`aria-current="page"`
  - `aria-live="polite"`（不打斷朗讀的即時通知）vs `assertive`（緊急警報）

</div>
<div class="card">

### WCAG 2.2 AA 前端實務快檢表

| 檢核面向 | 最低通過標準 (AA) | HTML / CSS 落地方式 |
| :--- | :--- | :--- |
| **文字對比度** | 一般文字 ≥ **4.5:1**；大字 ≥ **3:1** | DevTools Color Picker 即時驗算 |
| **焦點可見性** | 鍵盤焦點外框清楚不被遮蔽 | 絕不寫 `outline: none`；用 `:focus-visible` |
| **觸控目標尺寸** | 互動元件至少 **24×24 CSS px**（建議 44px） | 搭配 `<label for>` 擴大點擊熱區 |
| **地標與大綱** | 具 `<main>`、循序 `h1`–`h6` 與頁標題 | DevTools Accessibility Tree 實測 |
| **鍵盤全通關** | 全站免滑鼠可操作且無焦點死鎖 | `Tab`/`Shift+Tab`/`Enter`/`Space`/`Esc` |

</div>
</div>
</div>

<!--
WAI-ARIA（Accessible Rich Internet Applications）是由 W3C 制定的補充語意規格，專為 HTML 尚未涵蓋的複合互動元件（如樹狀檢視 Treeview、頁籤群組 Tabs 或非同步即時播報區 Live Regions）而設。業界常言「沒有 ARIA 勝過錯誤的 ARIA（No ARIA is better than bad ARIA）」：加上 `role="button"` 只是向輔助科技許下承諾，瀏覽器並不會自動為 `<div>` 補上鍵盤 `Enter`/`Space` 監聽或焦點能力。正確使用 ARIA 的典範包含：以 `aria-live="polite"` 播報非同步搜尋結果筆數或表單儲存成功訊息、以 `aria-current="page"` 標示當前導覽頁、以 `aria-expanded` 回報手風琴或下拉選單的開合狀態。右表彙整 WCAG 2.2 AA 最常於前端稽核中檢驗的五大條款，其中目標尺寸（SC 2.5.8，至少 24×24 CSS 像素）與焦點不被遮蔽（SC 2.4.11）為 WCAG 2.2 新增重點。
-->

---
<!-- header: '2.5 原生互動疊層、焦點與無障礙' -->

## 概念核對問答 (CCQ 5)

<div class="ccq-columns">
<div class="ccq-text">

某系統需要實作兩個介面元件：(1) 點擊「刪除帳號」後彈出、必須**阻斷背景頁面並鎖定焦點**的危險確認視窗；(2) 點擊「欄位說明」後浮出、**點擊外部空白處即自動關閉**的非模態提示卡。下列哪一組實作最符合 HTML Living Standard 與 ARIA 第一法則？

- **A.** 確認視窗使用 `popover="auto"` 以自動鎖定背景焦點；提示卡使用 `<dialog>` 搭配 `.showModal()` 顯示
- **B.** 確認視窗使用 `<dialog>` 並呼叫 `.showModal()` 開啟；提示卡使用 `popover="auto"` 搭配 `popovertarget` 觸發
- **C.** 兩者皆改用 `<div role="dialog" aria-modal="true">` 自製，並於確認按鈕手動加上 `tabindex="1"` 強制聚焦
- **D.** 確認視窗使用 `<details name="modal">` 呈現遮罩；提示卡開啟時以 JS 將整個 `<body>` 設為 `inert` 鎖定

</div>
<div class="ccq-logo">
<div class="ccq-badge-card">
<div class="ccq-badge-icon">🪟</div>
<strong>CCQ 5</strong><br>
原生疊層原語選型、<br>`inert` 與 ARIA 第一法則
</div>
</div>
</div>

<!--
本題評量 2.5 節原生覆蓋原語的模態性差異、焦點管理與 WAI-ARIA 第一法則。危險刪除確認視窗需要阻斷底層頁面互動、自動將背景設為 `inert` 並建立鍵盤焦點陷阱，這正是 `<dialog>` 搭配 `.showModal()` 的標準職責；欄位格式說明屬於不干擾主流程的輕量浮層，透過 `popover="auto"` 搭配按鈕 `popovertarget` 即可零 JavaScript 實現點擊外部輕量關閉（Light Dismiss）。選項 A 將兩者職責完全顛倒；選項 C 違反 ARIA 第一法則且誤用被禁止的正數 `tabindex="1"`；選項 D 的 `<details>` 屬行內揭露而非模態視窗，且把整個 `<body>` 設為 `inert` 會連同提示卡本身一併鎖死無法關閉。因此正確答案為 B。
-->

---
<!-- header: '2.6 綜合演練、Lab 02 與參考解答' -->

## 🗣️ 課堂配對健檢：找出 6 處語意、表單與無障礙缺陷

<div class="discussion-columns">
<div class="discussion-text">

請與鄰座同學討論 **5 分鐘**，指出下列程式碼中的 **6 個結構、表單、表格或效能缺陷**，並寫出對應的現代 HTML5 修正方案：

```html
<div class="banner">
  <img src="hero.webp" loading="lazy">
  <h4>2026 逢甲科技研討會</h4>
</div>
<form method="GET" action="/register">
  <input type="number" placeholder="學號（如 0123456）">
  <div onclick="showRules()">查看規則</div>
  <button>暫存草稿</button>
</form>
<table><tr><td>09:30</td><td>開幕演講</td></tr></table>
```

- **健檢維度**：① 地標與標題階層 ② 首屏影像 `alt`/CLS/LCP ③ 表單方法與學號輸入 ④ 按鈕語意與 CSP ⑤ 表單按鈕預設型別 ⑥ 無障礙資料表格結構。

</div>
<div class="discussion-logo">
<div class="ccq-badge-card">
<div class="ccq-badge-icon">🔍</div>
<strong>Code Audit</strong><br>
5 分鐘配對討論<br>抓出 6 大缺陷
</div>
</div>
</div>

<!--
這段短短 10 行的程式碼濃縮了初學者與既有專案中最具代表性的六類真實 HTML 工程缺陷，完整橫跨 2.2 至 2.5 節核心知識：(1) 缺乏 `<header>`/`<main>` 語意地標，且頁面主標題跳級誤用 `<h4>` 而非 `<h1>`；(2) 首屏 LCP 主圖遺漏 `alt` 屬性、缺少固有 `width`/`height`（引發 CLS），且誤用 `loading="lazy"` 嚴重拖慢 LCP（應改為 `fetchpriority="high"`）；(3) 報名寫入操作誤用 `method="GET"` 導致個資外洩於網址列（應改 `POST`），學號用 `type="number"` 會吃掉前導 `0`（應改 `type="text" inputmode="numeric"`），且無 `<label for>` 僅靠 `placeholder`；(4) `<div onclick="showRules()">` 既無鍵盤操作與按鈕語意又違反 CSP（應改 `<button type="button">` 搭配 JS 監聽或 `popovertarget`）；(5) 「暫存草稿」未指定 `type="button"`，在 `<form>` 內預設為 `submit` 會意外送出；(6) `<table>` 缺少 `<caption>`、`<thead>`/`<tbody>` 與 `<th scope="col|row">` 標頭關聯。
-->

---
<!-- header: '2.6 綜合演練、Lab 02 與參考解答' -->

## 🧪 Lab 02 實作預告：逢甲校園科技研討會語意網頁

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 你將親手建構的現代 HTML5 特色

- **完整八大地標骨架**：`<header>`、`<nav>`、`<main>`、`<search>`、`<article>`、`<aside>`、`<footer>`，零 `div`-soup
- **麵包屑、圖說與無障礙議程表**：`<figure>` / `<figcaption>` 主視覺，搭配 `<caption>` 與 `<th scope="col|row">` 議程表
- **現代線上報名表單**：`<fieldset>` / `<legend>`、`<label for>`、`inputmode`、`autocomplete`、`<datalist>` 與 `:user-invalid`
- **零肥大套件互動元件**：`<dialog>` 報名預覽確認視窗、`[popover]` 學號格式提示、`<details name="faq">` 互斥常見問答

</div>
<div class="card">

### 實習手冊、範例與驗收清單

- 📘 **實作手冊**：[Lab 02 語意化 HTML5 與原生互動元件實作](../../lab.html?file=LabDemo/u02_html/lab02_semantic_html.md)
- 🚀 **線上互動 Demo**：[開啟 FCU Campus Tech Symposium Demo](../../LabDemo/u02_html/demo/index.html)
- 🔬 **實習驗收三關卡**：
  1. W3C Nu Html Checker 零錯誤通過
  2. Chrome DevTools ➔ Elements ➔ **Accessibility Tree** 地標與表單標籤完整對應
  3. 純鍵盤操作實測 ＋ Lighthouse Accessibility **≥ 95 分**

</div>
</div>
</div>

<!--
Lab 02 將本章所有理論落地為一個零第三方套件依賴、完整可執行的靜態實務專案「逢甲校園科技研討會（FCU Campus Tech Symposium）」。範例專案嚴格落實結構（`index.html`）、視覺（`style.css`）與極簡行為（`app.js`）的關注點分離原則：JavaScript 僅負責呼叫 `.showModal()`、議程即時關鍵字篩選，以及透過安全的 DOM API（`replaceChildren()` 與 `textContent`）產生報名摘要，完全禁止使用不安全的 `innerHTML` 或內聯 `onclick`。學生將在實作過程中親眼驗證無障礙樹如何從零散 `generic` 節點蛻變為結構嚴謹的地標與互動元件樹。
-->

---
<!-- header: '2.6 綜合演練、Lab 02 與參考解答' -->

## 🤖 AI 與 Antigravity 實作實務：用專案規則鎖住語意品質

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 建立 `.agents/rules/html-a11y.md` 開發護欄

```markdown
# HTML5 Semantics & Accessibility Rule
1. 嚴禁輸出 div-soup 或 <div onclick>；
   導覽用 <a href>，動作一律用 <button type="button">。
2. 所有頁面對齊八大地標與循序 h1–h6，每頁僅 1 個 <main>。
3. 表單必備顯式 <label for>、<fieldset>/<legend>、
   正確 type + inputmode + autocomplete，勿用 number 填識別碼。
4. 模態視窗優先用 <dialog>.showModal()，浮層用 [popover]，
   行內折疊用 <details>，避免引入重型 JS UI 套件。
5. 首屏 LCP 圖必加 width/height 與 fetchpriority="high"；
   非首屏才加 loading="lazy"，裝飾圖必設 alt=""。
```

</div>
<div class="card">

### 絕對不可省略的 4 步人機驗收流程

- **為何不能盲信 AI 產出的 HTML？** 大型語言模型訓練資料充斥大量舊時代 `div`-soup、`placeholder` 取代 `<label>` 與首屏誤加 `loading="lazy"` 的範例
- **步驟 1 — 語法驗證**：將產出貼入 **W3C Nu Html Checker** 確認內容模型零違規
- **步驟 2 — 無障礙樹透視**：開啟 Chrome DevTools ➔ Elements ➔ 切換右上角 **Accessibility Tree** 檢查每個地標與按鈕名稱
- **步驟 3 — 拔掉滑鼠實測**：全程以 `Tab`、`Enter`、`Space`、`Esc` 走完表單與 `<dialog>`
- **步驟 4 — 自動化評分**：執行 **Lighthouse** 確認 Accessibility 與 Best Practices ≥ 95

</div>
</div>
</div>

<!--
在 AI 輔助程式開發時代，前端工程師的核心競爭力不再是手打冗長標籤，而是「撰寫精準的架構約束規則（Rules）」與「使用專業工具驗收 AI 產出」。若僅向 AI 下達「幫我做一個研討會報名頁」，模型往往會產出缺乏語意地標、用 `type="number"` 填學號、忘記加 `type="button"` 或手寫複雜 `div` 模態框的程式碼。透過在專案工作區建立專屬的 Antigravity 規則檔（例如 `.agents/rules/html-a11y.md`），可將本章的工程標準固化為持續生效的系統約束；再配合 W3C 驗證器、DevTools Accessibility Tree、純鍵盤走查與 Lighthouse 四步驗收，確保每一次 AI 協作都達到生產級無障礙與效能水準。
-->

---
<!-- header: '2.6 綜合演練、Lab 02 與參考解答' -->

## ✅ 參考解答 (1/2)：CCQ 1–3 解析與關鍵記憶點

<div class="card-deck">
<div class="three-columns">
<div class="card">

### CCQ 1 正解：C

- **核心考點**：`<head>` 腳本載入與 HTML 解析阻塞
- **解析**：`defer`（與現代 `type="module"`）於背景並行下載、**不阻塞 HTML 解析**，且待 DOM 解析完後**嚴格依文件順序**執行
- **排錯**：無屬性 `<script>` 阻塞解析；`async` 不保證執行順序；`<noscript>` 不會執行腳本

</div>
<div class="card">

### CCQ 2 正解：A

- **核心考點**：語意地標與標題階層 (`h1`–`h6`)
- **解析**：唯一 `<main>` 配單一 `<h1>`，獨立新聞採 `<article>` 搭配 `<h2>`，輔助側欄採 `<aside>`（`complementary`）
- **排錯**：HTML5 文件大綱演算法已被廢除；每頁僅能有 1 個 `<main>`；絕不為字體大小跳級用 `<h4>`

</div>
<div class="card">

### CCQ 3 正解：B

- **核心考點**：麵包屑、CWV 影像與表單按鈕分工
- **解析**：麵包屑用 `<nav aria-label="Breadcrumb"><ol>` + `aria-current="page"`；首屏 LCP 圖用 `fetchpriority="high"` + 寬高；表單內非送出鈕顯式設 `type="button"`
- **排錯**：嚴禁首屏圖加 `loading="lazy"` 或省略寬高引發 CLS

</div>
</div>
<div class="callout">
<strong>階段複習焦點：</strong>前半章（2.1–2.3）的核心在於建立<strong>不阻塞渲染的標準 DOM 骨架</strong>、<strong>清晰的無障礙地標與大綱</strong>，以及<strong>兼顧 SEO、鍵盤與 Core Web Vitals 的連結、表格與媒體架構</strong>。
</div>
</div>

<!--
本頁整理 CCQ 1 至 CCQ 3 的標準答案與關鍵排錯邏輯，協助學生快速回顧 2.1（解析與資源載入）、2.2（地標與標題階層）與 2.3（導覽、CWV 媒體與互動元素分工）三個章節的高頻工程錯誤。建議在課堂檢討時，針對每個干擾選項請學生口頭說明「為什麼這個選項在真實瀏覽器中會出問題」，以加深對規格底層原理的記憶。
-->

---
<!-- header: '2.6 綜合演練、Lab 02 與參考解答' -->

## ✅ 參考解答 (2/2)：CCQ 4–5、健檢修正與 Ch02 核心心法

<div class="card-deck">
<div class="two-columns">
<div class="card">

### CCQ 4–5 與配對健檢 6 大修正

- **CCQ 4 正解：D** — 6 碼 OTP 採 `type="text" inputmode="numeric" autocomplete="one-time-code" pattern="\d{6}"` 以 `POST` 傳送，並於**後端強制重驗**
- **CCQ 5 正解：B** — 阻斷背景的確認視窗用 `<dialog>.showModal()`；輕量關閉提示用 `popover="auto"` + `popovertarget`
- **配對健檢 6 大修正**：
  1. 改 `<header>`/`<main>`＋`<h1>`；2. 首屏圖補 `alt`＋寬高＋`fetchpriority="high"`；3. 改 `method="POST"`、學號改 `type="text" inputmode="numeric"`＋`<label for>`；4. `<div onclick>` 改 `<button type="button">`；5. 暫存鈕加 `type="button"`；6. 表格補 `<caption>`、`<thead>`/`<tbody>` 與 `<th scope>`

</div>
<div class="card">

### Ch02 四大工程心法總結

1. **語意先於視覺**：先打造無 CSS 也清晰可讀的地標、大綱、表格與表單結構，再於 **Ch03 CSS3** 賦予美學佈局。
2. **原生平台優先**：善用 `<dialog>`、`[popover]`、`<details>`、`inert`、`inputmode` 與 `:user-invalid`，少寫數百行脆弱的自製 JS。
3. **效能與無障礙並重**：以 `defer`、固有寬高、`fetchpriority` 與 `<picture>` 守住 CWV，並恪守 ARIA 第一法則。
4. **體驗與安全分層**：永遠牢記——**前端 HTML 驗證顧 UX，後端伺服器驗證保安全**。

</div>
</div>
</div>

<!--
本章最後總結的四項架構心法具備高度可遷移性，無論未來在進階章節或職場上採用原生開發、React、Vue、Angular 或 Next.js，瀏覽器最終解析與呈現給使用者的依舊是 HTML DOM 與無障礙樹。徹底內化語意結構、原生互動原語、Core Web Vitals 媒體屬性與前後端驗證邊界，將為接下來第三章現代 CSS3 版面系統與第四章 JavaScript DOM 互動程式設計奠定最穩固的工程基礎。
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

    initCh02Labs(isEn);
  }

  function initCh02Labs(isEn) {
    var landmarkLab = document.getElementById('ch02-landmark-lab');
    if (landmarkLab && !landmarkLab.dataset.labInit) {
      landmarkLab.dataset.labInit = 'true';
      landmarkLab.addEventListener('click', function(e) { e.stopPropagation(); });

      var zoneData = {
        header: {
          semLabel: isEn ? '<header> Site Masthead & Logo' : '<header> 網站標頭與 Logo',
          soupLabel: '<div class="top-bar">',
          semTag: isEn ? '<header>\n  <a href="/">FCU Symposium</a>\n</header>' : '<header>\n  <a href="/">FCU 科技研討會</a>\n</header>',
          soupTag: isEn ? '<div class="top-bar">\n  <div onclick="go(\'/\')">FCU Symposium</div>\n</div>' : '<div class="top-bar">\n  <div onclick="go(\'/\')">FCU 科技研討會</div>\n</div>',
          semRole: 'banner',
          semSR: isEn ? '🔊 "Banner landmark — jump straight to site header"' : '🔊 「Banner 地標 — 可按地標快捷鍵直達頁首」',
          soupSR: isEn ? '🔇 "No landmark — user must Tab blindly through divs"' : '🔇 「無地標角色 — 視障使用者被迫逐節點盲按 Tab」',
          semKbd: isEn ? '⌨️ Landmark Jump: Supported' : '⌨️ 鍵盤地標導覽：支援',
          semSeo: isEn ? '🔍 SEO / Reader: Masthead Identified' : '🔍 SEO / 閱讀模式：精準識別頁首'
        },
        nav: {
          semLabel: isEn ? '<nav> Primary Nav' : '<nav> 主導覽列',
          soupLabel: '<div class="nav-list">',
          semTag: isEn ? '<nav aria-label="Primary">\n  <ul><li><a href="/agenda">Agenda</a></li></ul>\n</nav>' : '<nav aria-label="主導覽">\n  <ul><li><a href="/agenda">議程</a></li></ul>\n</nav>',
          soupTag: isEn ? '<div class="nav-list">\n  <div class="nav-item" onclick="go()">Agenda</div>\n</div>' : '<div class="nav-list">\n  <div class="nav-item" onclick="go()">議程</div>\n</div>',
          semRole: 'navigation',
          semSR: isEn ? '🔊 "Primary, navigation landmark — list of links"' : '🔊 「主導覽，Navigation 地標 — 可略過或快速選單跳轉」',
          soupSR: isEn ? '🔇 "No landmark — links indistinguishable from plain text"' : '🔇 「無導覽地標 — 螢幕閱讀器無法略過重複選單列」',
          semKbd: isEn ? '⌨️ Skip-Nav & Shortcuts: Native' : '⌨️ 鍵盤快速略過導覽：原生支援',
          semSeo: isEn ? '🔍 SEO: Site Hierarchy Mapped' : '🔍 SEO：精準辨識網站導覽架構'
        },
        search: {
          semLabel: isEn ? '<search> Site Search' : '<search> 站內搜尋',
          soupLabel: '<div class="search-box">',
          semTag: isEn ? '<search>\n  <form method="GET"><input type="search"></form>\n</search>' : '<search>\n  <form method="GET"><input type="search"></form>\n</search>',
          soupTag: isEn ? '<div class="search-box">\n  <input type="text" placeholder="Search...">\n</div>' : '<div class="search-box">\n  <input type="text" placeholder="搜尋...">\n</div>',
          semRole: 'search',
          semSR: isEn ? '🔊 "Search landmark — direct jump to site search"' : '🔊 「Search 地標 — 單鍵直達站內搜尋框」',
          soupSR: isEn ? '🔇 "No search landmark — hidden inside generic div"' : '🔇 「無搜尋地標 — 埋沒在大量 generic 容器中」',
          semKbd: isEn ? '⌨️ Native Search Region: YES' : '⌨️ 原生搜尋地標：支援（免寫 ARIA）',
          semSeo: isEn ? '🔍 Browser / AT: Search Box Indexed' : '🔍 輔助科技：直接辨識搜尋功能區'
        },
        main: {
          semLabel: isEn ? '<main> / <article>' : '<main> / <article>',
          semSub: isEn ? 'Core symposium article & schedule' : '核心主題文章與議程內容',
          soupLabel: '<div class="content-wrap">',
          soupSub: isEn ? 'Unstructured nested div blocks' : '無語意的多層巢狀 div',
          semTag: isEn ? '<main>\n  <article>\n    <h1>Keynote Overview</h1>\n  </article>\n</main>' : '<main>\n  <article>\n    <h1>主題演講簡介</h1>\n  </article>\n</main>',
          soupTag: isEn ? '<div class="content-wrap">\n  <div class="big-title">Keynote Overview</div>\n</div>' : '<div class="content-wrap">\n  <div class="big-title">主題演講簡介</div>\n</div>',
          semRole: 'main',
          semSR: isEn ? '🔊 "Main landmark — bypasses header to core content"' : '🔊 「Main 地標 — 一鍵跳過頁首直達核心文章」',
          soupSR: isEn ? '🔇 "No main landmark — user must traverse entire page"' : '🔇 「無主內容地標 — 無法略過重複導覽與側欄」',
          semKbd: isEn ? '⌨️ Bypass Blocks (WCAG 2.4.1): Pass' : '⌨️ WCAG 2.4.1 略過重複區塊：通過',
          semSeo: isEn ? '🔍 SEO / Reader Mode: High Weight' : '🔍 SEO / 閱讀模式：最高權重萃取'
        },
        aside: {
          semLabel: isEn ? '<aside>' : '<aside>',
          semSub: isEn ? 'Sidebar TOC & related links' : '側欄目錄與延伸閱讀',
          soupLabel: '<div class="side-box">',
          soupSub: isEn ? 'Mixed with primary content' : '與主內容混淆無法區分',
          semTag: isEn ? '<aside aria-label="Related">\n  <h2>Related Links</h2>\n</aside>' : '<aside aria-label="延伸閱讀">\n  <h2>相關連結</h2>\n</aside>',
          soupTag: isEn ? '<div class="side-box">\n  <div class="sub-head">Related Links</div>\n</div>' : '<div class="side-box">\n  <div class="sub-head">相關連結</div>\n</div>',
          semRole: 'complementary',
          semSR: isEn ? '🔊 "Complementary landmark — optional sidebar info"' : '🔊 「Complementary 地標 — 明確標示為輔助側欄」',
          soupSR: isEn ? '🔇 "Generic div — read as part of main article flow"' : '🔇 「Generic 容器 — 與正文混讀干擾理解」',
          semKbd: isEn ? '⌨️ Skippable Sidebar: Supported' : '⌨️ 鍵盤可選擇略過側欄：支援',
          semSeo: isEn ? '🔍 Reader Mode: Cleanly Filtered' : '🔍 閱讀模式：自動過濾次要資訊'
        },
        footer: {
          semLabel: isEn ? '<footer> Copyright, Contact & Policies' : '<footer> 頁尾版權、聯絡與政策',
          soupLabel: '<div class="bottom-bar">',
          semTag: isEn ? '<footer>\n  <p>© 2026 FCU IECS · Privacy Policy</p>\n</footer>' : '<footer>\n  <p>© 2026 逢甲資工 · 隱私權政策</p>\n</footer>',
          soupTag: isEn ? '<div class="bottom-bar">\n  <span>© 2026 FCU IECS · Privacy Policy</span>\n</div>' : '<div class="bottom-bar">\n  <span>© 2026 逢甲資工 · 隱私權政策</span>\n</div>',
          semRole: 'contentinfo',
          semSR: isEn ? '🔊 "Contentinfo landmark — site legal & contact info"' : '🔊 「Contentinfo 地標 — 快速跳轉頁尾聯絡資訊」',
          soupSR: isEn ? '🔇 "No contentinfo — buried at end of generic tree"' : '🔇 「無頁尾地標 — 埋在文件末段難以定位」',
          semKbd: isEn ? '⌨️ Direct Footer Jump: Supported' : '⌨️ 鍵盤直達頁尾資訊：支援',
          semSeo: isEn ? '🔍 SEO: Boilerplate Separated' : '🔍 SEO：正確區隔版權與正文'
        }
      };

      var currentMode = 'semantic';
      var currentZone = 'header';
      var modeBtns = landmarkLab.querySelectorAll('[data-mode]');
      var zoneBtns = landmarkLab.querySelectorAll('[data-zone]');
      var modeSummary = landmarkLab.querySelector('[data-role="mode-summary"]');
      var tagCode = landmarkLab.querySelector('[data-role="tag-code"]');
      var a11yRole = landmarkLab.querySelector('[data-role="a11y-role"]');
      var srBox = landmarkLab.querySelector('[data-role="sr-box"]');
      var srText = landmarkLab.querySelector('[data-role="sr-text"]');
      var kbdBadge = landmarkLab.querySelector('[data-role="kbd-badge"]');
      var seoBadge = landmarkLab.querySelector('[data-role="seo-badge"]');

      function renderLandmarkLab() {
        var isSoup = currentMode === 'soup';
        modeBtns.forEach(function(b) {
          var active = b.dataset.mode === currentMode;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        if (modeSummary) {
          modeSummary.className = 'web-lab-badge' + (isSoup ? ' is-danger' : '');
          modeSummary.textContent = isSoup
            ? (isEn ? '⚠️ 0 Landmarks (All generic divs)' : '⚠️ 0 個地標（全為 generic 容器）')
            : (isEn ? '♿ 6 Navigable Semantic Landmarks' : '♿ 6 個可跳轉語意地標');
        }
        zoneBtns.forEach(function(btn) {
          var z = btn.dataset.zone;
          var info = zoneData[z];
          btn.classList.toggle('is-selected', z === currentZone);
          btn.classList.toggle('is-soup', isSoup);
          btn.replaceChildren();
          btn.appendChild(document.createTextNode(isSoup ? info.soupLabel : info.semLabel));
          if (info.semSub) {
            btn.appendChild(document.createElement('br'));
            var sub = document.createElement('span');
            sub.style.fontWeight = '400';
            sub.style.fontSize = '12px';
            sub.style.opacity = '0.85';
            sub.textContent = isSoup ? info.soupSub : info.semSub;
            btn.appendChild(sub);
          }
        });
        var d = zoneData[currentZone];
        if (tagCode) tagCode.textContent = isSoup ? d.soupTag : d.semTag;
        if (a11yRole) {
          a11yRole.textContent = isSoup ? (isEn ? 'generic (no landmark)' : 'generic (無地標)') : d.semRole;
          a11yRole.className = 'web-lab-badge' + (isSoup ? ' is-danger' : '');
        }
        if (srText) srText.textContent = isSoup ? d.soupSR : d.semSR;
        if (srBox) {
          srBox.style.background = isSoup ? '#fffbeb' : '#f0fdfa';
          srBox.style.borderColor = isSoup ? '#fde68a' : '#99f6e4';
          srBox.style.borderLeftColor = isSoup ? '#d97706' : '#0d9488';
          if (srText) srText.style.color = isSoup ? '#92400e' : '#134e4a';
        }
        if (kbdBadge) {
          kbdBadge.className = 'web-lab-badge' + (isSoup ? ' is-danger' : '');
          kbdBadge.textContent = isSoup
            ? (isEn ? '⌨️ Landmark Jump: Broken' : '⌨️ 鍵盤地標導覽：失效')
            : d.semKbd;
        }
        if (seoBadge) {
          seoBadge.className = 'web-lab-badge' + (isSoup ? ' is-warn' : '');
          seoBadge.textContent = isSoup
            ? (isEn ? '🔍 SEO / Reader: Guesswork Only' : '🔍 SEO / 閱讀模式：難以區分權重')
            : d.semSeo;
        }
      }

      modeBtns.forEach(function(b) {
        b.addEventListener('click', function(e) {
          e.stopPropagation();
          currentMode = b.dataset.mode;
          renderLandmarkLab();
        });
      });
      zoneBtns.forEach(function(b) {
        b.addEventListener('click', function(e) {
          e.stopPropagation();
          currentZone = b.dataset.zone;
          renderLandmarkLab();
        });
      });
      renderLandmarkLab();
    }

    var formLab = document.getElementById('ch02-form-lab');
    if (formLab && !formLab.dataset.labInit) {
      formLab.dataset.labInit = 'true';
      formLab.addEventListener('click', function(e) { e.stopPropagation(); });
      formLab.addEventListener('keydown', function(e) { e.stopPropagation(); });
      formLab.addEventListener('keyup', function(e) { e.stopPropagation(); });

      var formPresets = {
        email: {
          label: isEn ? 'Campus Email (required)' : '校園電子信箱（必填）',
          kbdBadge: isEn ? '⌨️ Email Keyboard (@ / .)' : '⌨️ Email 專屬鍵盤 (@ / .)',
          kbdTitle: isEn ? 'Mobile Keyboard: Email Layout' : '行動端鍵盤預覽：Email Layout',
          autofill: 'Autofill: email',
          type: 'email',
          inputmode: 'email',
          autocomplete: 'email',
          pattern: '',
          minlength: '',
          maxlength: '80',
          placeholder: 'student@fcu.edu.tw',
          validSample: 'd1234567@o365.fcu.edu.tw',
          invalidSample: 'not-an-email',
          code: '<input type="email" inputmode="email"\n       autocomplete="email"\n       autocapitalize="none" required>',
          hint: isEn ? 'Triggers native email validation plus quick @ and . keys on mobile.' : '觸發瀏覽器原生信箱格式檢查，並於行動端顯示 @ 與 . 快捷鍵。',
          why: isEn
            ? '💡 Combining type="email", inputmode="email", and autocomplete="email" surfaces @/. keys and enables one-tap address autofill.'
            : '💡 結合 type="email"、inputmode="email" 與 autocomplete="email"，手機直接顯示 @ 與 . 快捷鍵並支援一鍵帶入信箱。',
          rows: [
            ['q','w','e','r','t','y','u','i','o','p'],
            ['a','s','d','f','g','h','j','k','l'],
            ['@*', '.* ', '.com*', 'space', 'go*']
          ]
        },
        otp: {
          label: isEn ? '6-Digit SMS Verification Code (OTP)' : '6 碼簡訊驗證碼（可能含前導 0）',
          kbdBadge: isEn ? '⌨️ 0–9 Numeric Keypad + SMS Autofill' : '⌨️ 0–9 純數字鍵盤＋簡訊自動填入',
          kbdTitle: isEn ? 'Mobile Keyboard: Numeric Pad' : '行動端鍵盤預覽：純數字鍵盤',
          autofill: 'Autofill: one-time-code',
          type: 'text',
          inputmode: 'numeric',
          autocomplete: 'one-time-code',
          pattern: '\\d{6}',
          minlength: '6',
          maxlength: '6',
          placeholder: '048291',
          validSample: '048291',
          invalidSample: '4829A',
          code: '<input type="text" inputmode="numeric"\n       autocomplete="one-time-code"\n       pattern="\\d{6}" maxlength="6" required>',
          hint: isEn ? 'Preserves leading zeros (048291) while still opening a large 0–9 keypad.' : '保留前導 0（如 048291），同時彈出大字 0–9 純數字鍵盤。',
          why: isEn
            ? '💡 Never use type="number" for OTPs! type="text" + inputmode="numeric" preserves leading zeros and autocomplete="one-time-code" auto-fills SMS codes.'
            : '💡 絕不用 type="number" 填驗證碼！type="text" + inputmode="numeric" 保留前導 0，autocomplete="one-time-code" 支援簡訊一鍵帶入。',
          rows: [
            ['SMS: 048291*'],
            ['1','2','3'],
            ['4','5','6'],
            ['7','8','9'],
            ['⌫','0','↵*']
          ]
        },
        phone: {
          label: isEn ? 'Mobile Phone Number (Taiwan 09XX)' : '台灣手機號碼（09 開頭 10 碼）',
          kbdBadge: isEn ? '⌨️ Telephone Dialpad (* / # / +)' : '⌨️ 電話撥號鍵盤 (* / # / +)',
          kbdTitle: isEn ? 'Mobile Keyboard: Tel Dialpad' : '行動端鍵盤預覽：電話撥號盤',
          autofill: 'Autofill: tel',
          type: 'tel',
          inputmode: 'tel',
          autocomplete: 'tel',
          pattern: '09\\d{8}',
          minlength: '10',
          maxlength: '10',
          placeholder: '0912345678',
          validSample: '0912345678',
          invalidSample: '02-24517250',
          code: '<input type="tel" inputmode="tel"\n       autocomplete="tel"\n       pattern="09\\d{8}" maxlength="10" required>',
          hint: isEn ? 'type="tel" has no built-in regex because formats vary globally; add pattern for local rules.' : 'type="tel" 因各國格式不同預設不驗證，故搭配 pattern="09\\d{8}" 檢核台灣手機。',
          why: isEn
            ? '💡 Pair type="tel" with autocomplete="tel" for instant contact autofill, and add an explicit pattern when region-specific validation is needed.'
            : '💡 搭配 type="tel" 與 autocomplete="tel" 可一鍵帶入本機電話，並透過 pattern 精準驗證特定區碼格式。',
          rows: [
            ['1','2','3'],
            ['4','5','6'],
            ['7','8','9'],
            ['+*#','0','⌫']
          ]
        },
        password: {
          label: isEn ? 'New Account Password (min 8 chars)' : '註冊新密碼（至少 8 碼）',
          kbdBadge: isEn ? '⌨️ Password Manager: Suggest Strong' : '⌨️ 密碼管理員：建議高強度密碼',
          kbdTitle: isEn ? 'Mobile Keyboard: Password Mode' : '行動端鍵盤預覽：密碼輸入模式',
          autofill: 'Autofill: new-password',
          type: 'password',
          inputmode: 'text',
          autocomplete: 'new-password',
          pattern: '',
          minlength: '8',
          maxlength: '64',
          placeholder: 'At least 8 characters',
          validSample: 'Web2026!Fcu',
          invalidSample: '12345',
          code: '<input type="password" minlength="8"\n       autocomplete="new-password"\n       autocorrect="off" required>',
          hint: isEn ? 'Use new-password for signup/reset; use current-password for sign-in.' : '註冊與改密用 new-password；登入頁面改用 current-password。',
          why: isEn
            ? '💡 Distinguishing new-password from current-password tells password managers to generate a strong password instead of autofilling an old one.'
            : '💡 區分 new-password 與 current-password，能讓瀏覽器與密碼管理員在註冊時主動產生安全強密碼。',
          rows: [
            ['🔑 Suggest Strong Password*'],
            ['q','w','e','r','t','y','u','i','o','p'],
            ['a','s','d','f','g','h','j','k','l'],
            ['123','space','Done*']
          ]
        },
        sid: {
          label: isEn ? 'FCU Student ID (1 Uppercase + 7 Digits)' : '逢甲大學學號（1 碼大寫英文 + 7 碼數字）',
          kbdBadge: isEn ? '⌨️ QWERTY + Autocorrect OFF' : '⌨️ 標準鍵盤＋關閉自動校正',
          kbdTitle: isEn ? 'Mobile Keyboard: Code / ID Input' : '行動端鍵盤預覽：識別碼輸入',
          autofill: 'autocorrect="off"',
          type: 'text',
          inputmode: 'text',
          autocomplete: 'off',
          pattern: '[A-Z]\\d{7}',
          minlength: '8',
          maxlength: '8',
          placeholder: 'D1234567',
          validSample: 'D1234567',
          invalidSample: 'd12345',
          code: '<input type="text" pattern="[A-Z]\\d{7}"\n       maxlength="8" autocorrect="off"\n       spellcheck="false" required>',
          hint: isEn ? 'HTML pattern anchors full string ^(?:[A-Z]\\d{7})$ automatically.' : 'HTML pattern 自動比對完整字串，等同 ^(?:[A-Z]\\d{7})$。',
          why: isEn
            ? '💡 Disabling autocorrect and spellcheck prevents mobile keyboards from mangling structured IDs like D1234567.'
            : '💡 對結構化代碼關閉 autocorrect 與 spellcheck，避免手機自動把學號 D1234567 錯改成英文字彙。',
          rows: [
            ['1','2','3','4','5','6','7','8','9','0'],
            ['Q','W','E','R','T','Y','U','I','O','P'],
            ['A','S','D*','F','G','H','J','K','L']
          ]
        }
      };

      var currentPreset = 'email';
      var presetBtns = formLab.querySelectorAll('[data-preset]');
      var kbdBadgeEl = formLab.querySelector('[data-role="form-kbd-badge"]');
      var labelEl = formLab.querySelector('[data-role="form-label"]');
      var inputEl = formLab.querySelector('[data-role="form-input"]');
      var hintEl = formLab.querySelector('[data-role="form-hint"]');
      var validBadgeEl = formLab.querySelector('[data-role="form-valid-badge"]');
      var validityEl = formLab.querySelector('[data-role="form-validity"]');
      var codeEl = formLab.querySelector('[data-role="form-code"]');
      var kbdTitleEl = formLab.querySelector('[data-role="kbd-title"]');
      var kbdAutoEl = formLab.querySelector('[data-role="kbd-autofill"]');
      var kbdKeysEl = formLab.querySelector('[data-role="kbd-keys"]');
      var whyEl = formLab.querySelector('[data-role="form-why"]');

      function updateFormValidity() {
        if (!inputEl) return;
        var v = inputEl.validity;
        var ok = inputEl.checkValidity();
        if (validBadgeEl) {
          if (v.valueMissing) {
            validBadgeEl.className = 'web-lab-badge is-warn';
            validBadgeEl.textContent = isEn ? '⚠️ Empty (valueMissing)' : '⚠️ 尚未輸入（valueMissing）';
          } else if (ok) {
            validBadgeEl.className = 'web-lab-badge';
            validBadgeEl.textContent = isEn ? '✅ VALID (Passes HTML5 Constraints)' : '✅ VALID（通過 HTML5 約束驗證）';
          } else {
            var reason = v.typeMismatch ? 'typeMismatch' : (v.patternMismatch ? 'patternMismatch' : (v.tooShort ? 'tooShort' : 'invalid'));
            validBadgeEl.className = 'web-lab-badge is-danger';
            validBadgeEl.textContent = (isEn ? '❌ INVALID (' : '❌ 格式錯誤（') + reason + (isEn ? ')' : '）');
          }
        }
        if (validityEl) {
          validityEl.textContent =
            'validity = {\n' +
            '  valueMissing: ' + v.valueMissing + ', typeMismatch: ' + v.typeMismatch + ',\n' +
            '  patternMismatch: ' + v.patternMismatch + ', tooShort: ' + v.tooShort + ', valid: ' + v.valid + '\n}';
        }
        inputEl.style.borderColor = v.valueMissing ? '#cbd5e1' : (ok ? '#0d9488' : '#dc2626');
        inputEl.style.backgroundColor = v.valueMissing ? '#ffffff' : (ok ? '#f0fdfa' : '#fef2f2');
      }

      function renderKeyboard(rows) {
        if (!kbdKeysEl) return;
        kbdKeysEl.replaceChildren();
        rows.forEach(function(row) {
          var rowDiv = document.createElement('div');
          rowDiv.style.display = 'flex';
          rowDiv.style.gap = '4px';
          rowDiv.style.justifyContent = 'center';
          row.forEach(function(rawKey) {
            var isAccent = rawKey.indexOf('*') !== -1;
            var label = rawKey.replace(/\*/g, '').trim();
            var keySpan = document.createElement('span');
            keySpan.textContent = label;
            keySpan.style.flex = (row.length <= 3) ? '1' : '0 1 auto';
            keySpan.style.minWidth = (row.length <= 3) ? '0' : '24px';
            keySpan.style.textAlign = 'center';
            keySpan.style.padding = '3px 6px';
            keySpan.style.borderRadius = '5px';
            keySpan.style.fontFamily = 'Fira Code, monospace';
            keySpan.style.fontSize = '11.5px';
            keySpan.style.fontWeight = '700';
            keySpan.style.background = isAccent ? '#0d9488' : '#ffffff';
            keySpan.style.color = isAccent ? '#ffffff' : '#1e293b';
            keySpan.style.border = isAccent ? '1px solid #0f766e' : '1px solid #cbd5e1';
            keySpan.style.boxShadow = '0 1px 0 #94a3b8';
            rowDiv.appendChild(keySpan);
          });
          kbdKeysEl.appendChild(rowDiv);
        });
      }

      function applyFormPreset(key) {
        currentPreset = key;
        var p = formPresets[key];
        presetBtns.forEach(function(b) {
          var active = b.dataset.preset === key;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        if (kbdBadgeEl) kbdBadgeEl.textContent = p.kbdBadge;
        if (labelEl) labelEl.textContent = p.label;
        if (hintEl) hintEl.textContent = p.hint;
        if (codeEl) codeEl.textContent = p.code;
        if (kbdTitleEl) kbdTitleEl.textContent = p.kbdTitle;
        if (kbdAutoEl) kbdAutoEl.textContent = p.autofill;
        if (whyEl) whyEl.textContent = p.why;
        if (inputEl) {
          inputEl.type = p.type;
          inputEl.setAttribute('inputmode', p.inputmode);
          inputEl.setAttribute('autocomplete', p.autocomplete);
          if (p.pattern) inputEl.setAttribute('pattern', p.pattern);
          else inputEl.removeAttribute('pattern');
          if (p.minlength) inputEl.setAttribute('minlength', p.minlength);
          else inputEl.removeAttribute('minlength');
          if (p.maxlength) inputEl.setAttribute('maxlength', p.maxlength);
          else inputEl.removeAttribute('maxlength');
          inputEl.placeholder = p.placeholder;
          inputEl.value = p.validSample;
        }
        renderKeyboard(p.rows);
        updateFormValidity();
      }

      presetBtns.forEach(function(b) {
        b.addEventListener('click', function(e) {
          e.stopPropagation();
          applyFormPreset(b.dataset.preset);
        });
      });
      if (inputEl) {
        inputEl.addEventListener('input', updateFormValidity);
      }
      var btnValid = formLab.querySelector('[data-action="fill-valid"]');
      var btnInvalid = formLab.querySelector('[data-action="fill-invalid"]');
      var btnClear = formLab.querySelector('[data-action="fill-clear"]');
      if (btnValid) btnValid.addEventListener('click', function(e) {
        e.stopPropagation();
        if (inputEl) { inputEl.value = formPresets[currentPreset].validSample; updateFormValidity(); }
      });
      if (btnInvalid) btnInvalid.addEventListener('click', function(e) {
        e.stopPropagation();
        if (inputEl) { inputEl.value = formPresets[currentPreset].invalidSample; updateFormValidity(); }
      });
      if (btnClear) btnClear.addEventListener('click', function(e) {
        e.stopPropagation();
        if (inputEl) { inputEl.value = ''; updateFormValidity(); inputEl.focus(); }
      });
      applyFormPreset('email');
    }

    var overlayLab = document.getElementById('ch02-overlay-lab');
    if (overlayLab && !overlayLab.dataset.labInit) {
      overlayLab.dataset.labInit = 'true';
      overlayLab.addEventListener('click', function(e) { e.stopPropagation(); });

      var dlgOpenBtn = overlayLab.querySelector('[data-action="dlg-open"]');
      var dlgBackdrop = overlayLab.querySelector('[data-role="dlg-backdrop"]');
      var dlgBg = overlayLab.querySelector('[data-role="dlg-bg-content"]');
      var dlgReadout = overlayLab.querySelector('[data-role="dlg-readout"]');
      var dlgChoices = overlayLab.querySelectorAll('[data-action="dlg-choice"]');

      function setDlgOpen(open, returnVal, viaEsc) {
        if (!dlgBackdrop) return;
        dlgBackdrop.hidden = !open;
        dlgBackdrop.style.display = open ? 'flex' : 'none';
        if (dlgBg) {
          dlgBg.style.opacity = open ? '0.35' : '1';
          if (open) dlgBg.setAttribute('inert', '');
          else dlgBg.removeAttribute('inert');
        }
        if (open) {
          var confirmBtn = overlayLab.querySelector('[data-val="confirm"]');
          if (confirmBtn) confirmBtn.focus();
          if (dlgReadout) {
            dlgReadout.textContent = isEn
              ? 'dialog.open = true  (background inert)'
              : 'dialog.open = true（背景已 inert 鎖定）';
          }
        } else {
          if (dlgReadout) {
            dlgReadout.textContent = viaEsc
              ? 'dialog.returnValue = "" (Esc)'
              : 'dialog.returnValue = "' + returnVal + '"';
          }
          if (dlgOpenBtn) dlgOpenBtn.focus();
        }
      }

      if (dlgBackdrop) dlgBackdrop.style.display = 'none';
      if (dlgOpenBtn) {
        dlgOpenBtn.addEventListener('click', function(e) {
          e.stopPropagation();
          setDlgOpen(true);
        });
      }
      dlgChoices.forEach(function(btn) {
        btn.addEventListener('click', function(e) {
          e.stopPropagation();
          setDlgOpen(false, btn.dataset.val || '', false);
        });
      });
      document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && dlgBackdrop && !dlgBackdrop.hidden) {
          e.stopPropagation();
          e.preventDefault();
          setDlgOpen(false, '', true);
        }
      });

      var popToggle = overlayLab.querySelector('[data-action="pop-toggle"]');
      var popPanel = overlayLab.querySelector('[data-role="pop-panel"]');
      var popReadout = overlayLab.querySelector('[data-role="pop-readout"]');
      var popBgPing = overlayLab.querySelector('[data-action="pop-bg-ping"]');
      var popBgCount = overlayLab.querySelector('[data-role="pop-bg-count"]');
      var bgClicks = 0;

      function setPopoverOpen(open, reason) {
        if (!popPanel || !popToggle) return;
        popPanel.hidden = !open;
        popToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        if (popReadout) {
          if (open) {
            popReadout.textContent = 'popover state = "open" (non-modal)';
          } else {
            popReadout.textContent = reason
              ? 'popover state = "closed" (' + reason + ')'
              : 'popover state = "closed"';
          }
        }
      }

      if (popToggle) {
        popToggle.addEventListener('click', function(e) {
          e.stopPropagation();
          setPopoverOpen(popPanel.hidden, 'toggle');
        });
      }
      if (popPanel) {
        popPanel.addEventListener('click', function(e) { e.stopPropagation(); });
      }
      if (popBgPing) {
        popBgPing.addEventListener('click', function(e) {
          e.stopPropagation();
          bgClicks += 1;
          if (popBgCount) popBgCount.textContent = String(bgClicks);
          if (popPanel && !popPanel.hidden) {
            setPopoverOpen(false, 'light-dismiss');
          }
        });
      }
      overlayLab.addEventListener('click', function(e) {
        if (popPanel && !popPanel.hidden && !popPanel.contains(e.target) && e.target !== popToggle) {
          setPopoverOpen(false, 'light-dismiss');
        }
      });
      document.addEventListener('click', function(e) {
        if (popPanel && !popPanel.hidden && !overlayLab.contains(e.target)) {
          setPopoverOpen(false, 'light-dismiss');
        }
      });

      var faqGroup = overlayLab.querySelector('[data-role="faq-group"]');
      var faqReadout = overlayLab.querySelector('[data-role="faq-readout"]');
      if (faqGroup) {
        var detailsList = faqGroup.querySelectorAll('details[name="ch02-faq"]');
        detailsList.forEach(function(det) {
          det.addEventListener('click', function(e) { e.stopPropagation(); });
          det.addEventListener('toggle', function() {
            if (det.open && !Object.prototype.hasOwnProperty.call(HTMLDetailsElement.prototype, 'name')) {
              detailsList.forEach(function(other) {
                if (other !== det) other.open = false;
              });
            }
            var openIdx = -1;
            detailsList.forEach(function(d, i) { if (d.open) openIdx = i; });
            if (faqReadout) {
              faqReadout.textContent = openIdx >= 0
                ? 'open item = "Q' + (openIdx + 1) + '" (name="ch02-faq")'
                : 'open item = none (all collapsed)';
            }
          });
        });
      }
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
