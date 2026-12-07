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
本章定位為現代網頁前端架構的結構基石。從 WHATWG HTML Living Standard 的規範精神出發，HTML 負責描述文件的語意階層（Document Semantics）與互動契約，而非視覺外觀（視覺呈現由 CSS 負責，行為邏輯由 JavaScript 負責）。在實務工程中，良好的 HTML5 結構不僅能確保瀏覽器以標準模式解析並建構穩定的 DOM 樹，更能原生提供鍵盤導覽、無障礙樹（Accessibility Tree）對映、搜尋引擎語意理解，以及表單驗證與原生覆蓋層（Top Layer）等能力，大幅降低對第三方 JavaScript 套件與手寫 ARIA 屬性的依賴。
-->

---
<!-- _class: outline-slide -->
<!-- header: 'Ch02 本章導讀' -->

## 📌 本章重點導讀 (Chapter Outline)

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 結構、語意與媒體基礎

- [**2.1 HTML5 文件結構與 DOM 樹**](#3)：標準宣告、中繼資料、元素與布林屬性、巢狀與樹狀階層
- [**2.2 語意化地標與內容分組**](#6)：告別 `div`-soup、八大語意地標、`h1`–`h6` 階層與 `<figure>`
- [**2.3 連結、清單、表格與媒體**](#9)：`<a>` 與 `<button>` 分工、無障礙表格、響應式影像與 CWV 屬性

</div>
<div class="card">

### 表單、原生互動與實作驗證

- [**2.4 現代 HTML5 表單與輸入語意**](#12)：表單分組、`type` / `inputmode` / `autocomplete` 三重奏與內建驗證
- [**2.5 原生互動元件與無障礙設計**](#15)：`<dialog>` 對話框、`[popover]`、`<details>` 手風琴、`inert` 與 ARIA 原則
- **隨堂測驗、健檢討論與 Lab 02**：CCQ 概念核對、實務語意健檢與研討會系統實作

</div>
</div>
</div>

<!--
本章結構依循「由底層文件模型至高階互動元件」的系統化脈絡。2.1 節建立 HTML5 解析與 DOM 樹的理論模型；2.2 與 2.3 節聚焦於語意地標、文件大綱、資料表格與響應式媒體的 Core Web Vitals 最佳實踐；2.4 節深入表單架構、行動裝置輸入體驗與約束驗證 API；2.5 節導入現代 HTML Living Standard 的原生互動機制（Dialog、Popover、Exclusive Details 與 inert），並以 ARIA 第一法則統整無障礙工程準則。頁末搭配兩題概念核對問答（CCQ）、程式碼健檢討論與完整可執行的 Lab 02 實作。
-->

---
<!-- header: '2.1 文件結構與 DOM 樹' -->

## 2.1 HTML5 文件骨架與標準宣告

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

### 關鍵宣告的底層作用

- <code>&lt;!DOCTYPE html&gt;</code>：強制瀏覽器進入<strong>標準模式（Standards Mode）</strong>，避免退回怪異模式（Quirks Mode）導致盒模型錯亂
- <code>lang="zh-Hant"</code>：告知螢幕閱讀器切換語音引擎、瀏覽器翻譯與 CSS 斷字（<code>hyphens</code>）規則
- <code>&lt;meta charset="utf-8"&gt;</code>：須置於 <code>&lt;head&gt;</code> 前 1024 位元組內，避免中文亂碼與重新解析
- <code>viewport</code>：確保行動裝置依裝置寬度排版，<strong>嚴禁</strong>設定 <code>user-scalable=no</code> 鎖死縮放

</div>
</div>
</div>

<!--
在 HTML5 規範中，DOCTYPE 不再需要引用冗長的 DTD 網址，簡化的 `<!DOCTYPE html>` 單純作為切換至「無怪異模式（No-Quirks Mode）」的開關；若遺漏 DOCTYPE，瀏覽器會啟用相容 1990 年代舊網頁的 Quirks Mode，造成盒模型計算、行內元素基線對齊與表格繼承行為產生難以預期之偏差。`lang` 屬性遵循 BCP 47 語言標籤（繁體中文為 `zh-Hant` 或 `zh-Hant-TW`，英文為 `en`），不僅影響無障礙輔助科技的語音合成發音，也決定搜尋引擎語系索引與瀏覽器內建拼字檢查。`<meta name="viewport">` 若加入 `maximum-scale=1` 或 `user-scalable=no`，將違反 WCAG 2.1 準則 1.4.4（文字縮放），阻礙低視力使用者放大閱讀。
-->

---
<!-- header: '2.1 文件結構與 DOM 樹' -->

## 2.1 元素結構、空元素與布林屬性

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 元素剖析與空元素 (Void Elements)

- **完整元素**：由開始標籤、屬性、內容與結束標籤組成
  `<a href="/about" target="_self">關於我們</a>`
- **空元素 (Void Elements)**：天生無子節點、無結束標籤，例如 `<img>`、`<input>`、`<meta>`、`<link>`、`<br>`、`<hr>`
- **HTML5 寫法**：空元素不需要 XML 風格的結尾斜線（建議寫 `<meta charset="utf-8">` 而非 `<meta ... />`）

</div>
<div class="card">

### 全域屬性與布林屬性規範

- **常用全域屬性**：`id`（全頁唯一）、`class`（樣式群組）、`lang`（局部語系）、`data-*`（自訂資料）、`hidden`、`inert`
- **布林屬性 (Boolean Attributes)**：只要「屬性存在」即為 `true`，不存在即為 `false`
- **正確寫法**：`<button disabled>`、`<input required>`、`<details open>`
- **反模式警告**：寫 `disabled="false"` 仍會被解析為 `true`！亦無須撰寫冗餘的 `disabled="disabled"`

</div>
</div>
<div class="callout">
<strong>工程原則：</strong><code>id</code> 與 <code>data-*</code> 屬性名稱區分大小寫或需嚴格一致；布林屬性一律採簡潔存在式寫法，避免誤以為傳入字串 <code>"false"</code> 能關閉狀態。
</div>
</div>

<!--
WHATWG HTML 規範明確定義了六大類元素，其中 Void Elements（`area`, `base`, `br`, `col`, `embed`, `hr`, `img`, `input`, `link`, `meta`, `source`, `track`, `wbr`）在語法層即不允許擁有結束標籤或子內容；在 HTML 序列化器中，結尾斜線 `/` 會被直接忽略（僅在 SVG 或 MathML 外來元素中才有自閉合意義）。布林屬性則是初學者最常見的誤區：依規範，凡布林屬性出現在開始標籤中，不論其值為空字串、屬性自身名稱或任何非空字串（甚至 `"false"`），其語意狀態皆為真（true）；若要透過 JavaScript 切換狀態，應操作對應的 DOM IDL 布林屬性（如 `el.disabled = false`）或呼叫 `removeAttribute('disabled')`。
-->

---
<!-- header: '2.1 文件結構與 DOM 樹' -->

## 2.1 巢狀規則、內容模型與 DOM 樹狀階層

<div class="card-deck">
<div class="flow-strip">
  <div class="flow-node"><strong>HTML 位元組流</strong>UTF-8 解碼</div>
  <div class="flow-arrow">➔</div>
  <div class="flow-node"><strong>Tokenization</strong>詞法切分標籤</div>
  <div class="flow-arrow">➔</div>
  <div class="flow-node"><strong>Tree Construction</strong>依內容模型建樹</div>
  <div class="flow-arrow">➔</div>
  <div class="flow-node"><strong>DOM Tree</strong>記憶體節點樹</div>
</div>

<div class="two-columns">
<div class="card">

### 嚴格 LIFO 巢狀與常見違規

- **合法巢狀（後開先關）**：`<p>請閱讀<strong>重要公告</strong>。</p>`
- **非法交錯**：`<p><strong>文字</p></strong>` ➔ 瀏覽器被迫執行容錯修復（Adoption Agency 演算法），產生非預期 DOM 結構
- **互動元素禁巢狀**：不可在 `<a>` 內放 `<button>`，也不可在 `<p>` 內放置 `<div>` 或 `<ul>`（會提早自動閉合 `<p>`）

</div>
<div class="card">

### HTML5 內容模型 (Content Models)

- **Metadata**：置於 `<head>` 的文件資訊（`<title>`, `<meta>`, `<link>`）
- **Flow**：多數可用於 `<body>` 的區塊與行內元素
- **Sectioning**：定義章節範圍（`<article>`, `<section>`, `<nav>`, `<aside>`）
- **Phrasing**：段落內的文字與行內標記（`<span>`, `<strong>`, `<code>`, `<a>`）

</div>
</div>
</div>

<!--
瀏覽器解析 HTML 的流程由 WHATWG HTML Parsing Specification 精確定義，包含編碼偵測、預處理輸入流、狀態機詞法分析（Tokenization）與樹狀建構（Tree Construction）四階段。不同於 XML 遇錯即中止（Draconian Error Handling），HTML5 解析器採標準化容錯修復：例如 `<p>` 屬於只接受 Phrasing Content 的元素，當解析器在 `<p>` 尚未關閉前讀到 `<div>` 或 `<table>` 時，會隱式插入 `</p>`，導致開發者透過 CSS 或 JavaScript 查詢子節點時出現結構錯位。在工程開發中，建議搭配 W3C Nu Html Checker 驗證文件是否符合各元素的內容模型規範，確保不同瀏覽器建構出完全一致的 DOM 樹。
-->

---
<!-- header: '2.2 語意化地標與內容分組' -->

## 2.2 告別 `div`-soup：語意化 HTML 的工程價值

<div class="card-deck">
<div class="two-columns">
<div class="card">

### ❌ 反模式：`div`-soup（缺乏語意）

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
  <div class="card"><h4>♿ 無障礙導覽</h4>螢幕閱讀器可直接依地標跳轉至主內容，無須逐行聽完導覽列。</div>
  <div class="card"><h4>🔍 SEO 與機器可讀</h4>搜尋爬蟲與閱讀模式能精準區分核心文章、側邊欄與頁尾版權。</div>
  <div class="card"><h4>🛠️ 維護與預設行為</h4>原生元素自帶鍵盤焦點、點擊觸發與語意結構，大幅減少樣板程式碼。</div>
</div>
</div>

<!--
所謂 `div`-soup 是指過度使用無語意的通用容器 `<div>` 與 `<span>` 來拼湊頁面結構與互動元件。瀏覽器在建立 DOM 樹的同時，會平行建構「無障礙樹（Accessibility Tree）」供螢幕閱讀器（如 NVDA、VoiceOver、JAWS）與語音控制工具讀取。每個通用 `<div>` 在無障礙樹中僅為無意義的通用容器（generic），迫使視障使用者必須逐一瀏覽所有節點；反之，語意化標籤自動映射至標準 WAI-ARIA 地標角色（如 `<main>` 對應 `main`、`<nav>` 對應 `navigation`），使用者按下單一快捷鍵即可在頁面區域間快速跳轉。在 SEO 層面，搜尋引擎亦仰賴 `<main>`、`<article>` 與標題階層判斷文件權重與摘要擷取範圍。
-->

---
<!-- header: '2.2 語意化地標與內容分組' -->

## 2.2 HTML5 八大語意地標元素 (Landmarks)

<div class="card-deck">

| HTML5 元素 | 對應 ARIA 地標角色 | 語意定位與使用準則 | 數量與巢狀規範 |
| :--- | :--- | :--- | :--- |
| `<header>` | `banner`（頂層時） | 網站標頭、Logo 或文章開頭資訊 | 頂層 `banner` 全頁至多 1 個；`<article>` 內可另有表頭 |
| `<nav>` | `navigation` | 主要導覽連結區塊（頁首、麵包屑、分頁） | 多組 `<nav>` 須以 `aria-label` 區分名稱 |
| `<main>` | `main` | 該頁最核心、獨一無二的主體內容 | **每頁僅限 1 個**可見的 `<main>`，不可置於 `<aside>` 內 |
| `<search>` | `search` | 站內搜尋、篩選表單的專用容器（取代 `role="search"`） | HTML Living Standard 原生支援，包覆搜尋 `<form>` |
| `<article>` | `article` | 可獨立發行或轉載的自足內容（貼文、新聞、議程卡片） | 內部可包含自己的 `<header>`、`<footer>` 與標題 |
| `<section>` | `region`（具名時） | 主題性章節分組，通常應配有標題（`<h2>`–`<h6>`） | 單純為了 CSS 排版切版時應使用 `<div>`，勿濫用 `<section>` |
| `<aside>` | `complementary` | 與主內容間接相關的補充資訊（側欄、目錄、延伸閱讀） | 移除後不影響 `<main>` 核心文意理解 |
| `<footer>` | `contentinfo`（頂層時） | 頁尾版權、聯絡資訊、政策連結或文章作者註記 | 頂層 `contentinfo` 全頁至多 1 個 |

</div>

<!--
地標元素的設計原則在於「讓輔助科技使用者一覽頁面功能分區」，因此必須嚴格控制地標數量與角色對映。依據 HTML Accessibility API Mappings (HTML-AAM) 規範，`<header>` 與 `<footer>` 只有在作為 `<body>` 直接子代（未嵌套於 `<article>`、`<aside>`、`<main>`、`<nav>` 或 `<section>` 內）時，才會暴露為全頁的 `banner` 與 `contentinfo` 地標。`<search>` 元素已於 2023 年正式納入 HTML Living Standard 並獲主流瀏覽器支援，可直接取代過去的 `<div role="search">`。特別提醒：`<section>` 若未透過 `aria-labelledby` 或 `aria-label` 賦予無障礙名稱，並不會自動成為 `region` 地標，亦不應被當成純粹的版面樣式外框使用。
-->

---
<!-- header: '2.2 語意化地標與內容分組' -->

## 2.2 標題階層 (`h1`–`h6`) 與內容分組元素

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 標題階層黃金守則 (`h1`–`h6`)

- **全頁單一 `<h1>`**：代表本頁核心主題（原生模態 `<dialog>` 內部可視為獨立範圍另設 `<h1>`）
- **循序漸進不跳級**：`<h1>` ➔ `<h2>` ➔ `<h3>`；**嚴禁**從 `<h2>` 直接跳至 `<h4>`
- **語意與樣式分離**：絕不可因「字體太大」改用 `<h4>`，視覺大小一律交由 CSS `font-size` 控制
- **螢幕閱讀器大綱**：多數視障使用者優先以標題清單掃描整頁結構

</div>
<div class="card">

### 內容分組與引用語意

- **`<figure>` 與 `<figcaption>`**：包覆自足且可被內文參照的圖表、程式碼或引文，`<figcaption>` 置於首或尾子元素
- **`<blockquote>` 與 `<cite>`**：長篇引文使用 `blockquote` 搭配 `cite="URL"`；`<cite>` 標註**作品名稱**（非作者姓名）
- **`<pre><code>`**：區塊程式碼須同時使用 `<pre>`（保留空白換行）與 `<code>`（宣告程式碼語意）；若會橫向捲動應加 `tabindex="0"` 與 `role="region"`

</div>
</div>
<div class="callout">
<strong>反模式提醒：</strong>切勿用 <code>&lt;blockquote&gt;</code> 單純製造縮排效果，也不要把每一張裝飾性圖示都包進 <code>&lt;figure&gt;</code>；僅在需要圖說或獨立參照單元時使用 <code>&lt;figure&gt;</code>。
</div>
</div>

<!--
根據 WebAIM 針對螢幕閱讀器使用者的長期調查，近七成使用者進入新網頁時，會優先透過「標題清單」瀏覽頁面架構。早期 HTML5 規格曾提出「大綱演算法（Document Outline Algorithm）」，允許在每個 `<section>` 內重複使用 `<h1>` 並由瀏覽器自動降階；然而主流瀏覽器與螢幕閱讀器從未實作此演算法，WHATWG 亦已正式廢除該提案。因此現代最佳實踐明確要求開發者以 `<h1>` 至 `<h6>` 手動維護嚴格的樹狀階層。在內容分組方面，`<pre>` 單獨使用僅代表預格式化文字，唯有內嵌 `<code>` 才能正確表達程式語言片段；若程式碼區塊可能溢出產生捲軸，加上 `tabindex="0"` 可讓純鍵盤使用者聚焦並以方向鍵捲動檢視。
-->

---
<!-- header: '2.3 連結、清單、表格與響應式媒體' -->

## 2.3 連結 `<a>` vs 按鈕 `<button>` 與清單語意

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 互動分工：`<a>` 與 `<button>`

- **`<a href="...">`（導覽用）**：跳轉至其他網頁、檔案下載或頁內錨點（`#faq`）；支援右鍵「開新分頁」與複製網址
- **`<button type="button">`（動作觸發）**：開啟對話框、切換面板、觸發 JavaScript 互動；表單內非送出鈕**務必加 `type="button"`** 以免預設 `submit`
- **嚴禁 `<div onclick>`**：失去鍵盤 `Tab` 聚焦、`Enter`/`Space` 觸發與無障礙名稱
- **外連安全**：開新分頁須配 `rel="noopener"` 並提示使用者

</div>
<div class="card">

### 三大語意清單與麵包屑導覽 (Breadcrumb)

- **無序 `<ul>`**（導覽／標籤）、**有序 `<ol>`**（步驟／層級）、**描述 `<dl>`**（`<dt>`/`<dd>` 鍵值對）
- **麵包屑標準寫法**：以 `<nav aria-label="Breadcrumb">` 包覆 `<ol>`，末項加 `aria-current="page"`：

```html
<nav aria-label="Breadcrumb">
  <ol>
    <li><a href="/">首頁</a></li>
    <li><a href="/web/">網頁設計</a></li>
    <li aria-current="page">Ch02 HTML5</li>
  </ol>
</nav>
```

- 📱 手機窄螢幕可改為橫向捲動或僅留「`‹ 返回上一層`」避免多行折疊

</div>
</div>
</div>

<!--
「連結去某處，按鈕做某事（Links go places, buttons do things）」是無障礙互動設計的核心準則。從鍵盤操作差異即可見一斑：原生 `<a href>` 僅能由 `Enter` 鍵觸發（不接受 `Space` 鍵），而原生 `<button>` 同時支援 `Enter` 與 `Space` 鍵觸發，且瀏覽器會將兩者在無障礙樹中分別宣告為 `link` 與 `button` 角色，讓語音控制軟體能準確辨識「點擊按鈕」或「開啟連結」。此外，在 `<form>` 標籤內部，未指定 `type` 屬性的 `<button>` 依據 HTML 規範預設為 `type="submit"`，這經常導致表單中的「開啟說明」或「新增一列」按鈕意外觸發表單送出，故凡非送出用途皆須顯式聲明 `type="button"`。
-->

---
<!-- header: '2.3 連結、清單、表格與響應式媒體' -->

## 2.3 無障礙資料表格結構 (`<table>`)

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
</table>
```

</div>
<div class="card">

### 表格設計核心準則

- **`<caption>`**：置於 `<table>` 第一個子元素，提供表格的無障礙名稱與標題
- **區塊劃分**：明確區分 `<thead>`（表頭）、`<tbody>`（主體）與 `<tfoot>`（合計摘要），利於列印分頁重複表頭
- **`<th scope="col|row">`**：建立表頭與資料格的語意關聯，螢幕閱讀器進入每個 `<td>` 時會自動朗讀所屬欄名與列名
- **嚴禁排版濫用**：表格僅供二維結構化資料使用，頁面排版一律採用 CSS Grid / Flexbox

</div>
</div>
</div>

<!--
資料表格在視覺上容易透過行列位置對應欄位意義，但對於線性閱讀的螢幕閱讀器而言，若缺少 `<th>` 與 `scope` 屬性，使用者在儲存格間移動時只會聽到孤立數值而無法得知其代表欄位。`scope="col"` 宣告該表頭涵蓋整欄，`scope="row"` 宣告涵蓋整列；若是多層合併表頭（涉及 `colspan` 或 `rowspan`）的複雜報表，則應改採 `headers` 屬性對應表頭儲存格的 `id` 清單。在行動裝置響應式呈現上，應將寬表格包覆於具 `overflow-x: auto`、`tabindex="0"` 與 `role="region"` 的捲動容器內，而非將 `<table>` 改寫成缺乏行列語意的 `<div>` 網格。
-->

---
<!-- header: '2.3 連結、清單、表格與響應式媒體' -->

## 2.3 響應式影像與 Core Web Vitals 效能屬性

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 無障礙 `alt` 與效能核心屬性

- **替代文字 `alt`**：資訊圖表撰寫簡明功能描述；純裝飾性圖片務必留空 **`alt=""`**（讓螢幕閱讀器略過，切勿省略 `alt` 屬性）
- **防止版面位移 (CLS)**：所有 `<img>` 與 `<video>` 皆須提供固有 `width` 與 `height`，讓瀏覽器預先保留長寬比空間
- **加速最大內容繪製 (LCP)**：首屏主圖（Hero）加上 `fetchpriority="high"`，**絕對不可**對首屏圖設定 `loading="lazy"`！
- **延遲載入**：首屏下方（Below-the-fold）圖片使用 `loading="lazy"` 節省頻寬

</div>
<div class="card">

### 響應式解析度與格式切換

```html
<!-- 依裝置寬度挑選最適解析度 -->
<img src="hero-1200.webp"
     srcset="hero-480.webp 480w, hero-1200.webp 1200w"
     sizes="(max-width: 600px) 100vw, 70vw"
     alt="逢甲大學研討會主視覺"
     width="1200" height="600"
     fetchpriority="high">

<!-- <picture> 進行 AVIF/WebP 漸進降級與裁切 -->
<picture>
  <source srcset="stage.avif" type="image/avif">
  <source srcset="stage.webp" type="image/webp">
  <img src="stage.jpg" alt="國際會議廳現場"
       width="800" height="450" loading="lazy">
</picture>
```

</div>
</div>
</div>

<!--
網頁影像處理直接影響兩大核心網頁指標（Core Web Vitals）：累計版面配置轉移（CLS, Cumulative Layout Shift）與最大內容繪製（LCP, Largest Contentful Paint）。當 `<img>` 明確宣告固有 `width` 與 `height` 屬性時，現代瀏覽器會透過預設樣式表自動推導 `aspect-ratio`，在圖片下載完成前即預留正確高度，徹底消除版面跳動。`fetchpriority="high"` 則是資源優先權提示（Priority Hints），能在 HTML 預先掃描器（Preload Scanner）階段即提升首屏 LCP 影像的 HTTP 請求權重；反之若誤加 `loading="lazy"`，瀏覽器必須等待版面計算完成才開始抓取首屏圖，嚴重拖慢 LCP。`<picture>` 則專用於「藝術指導（Art Direction，如手機改用方形裁切）」與次世代影像格式（AVIF/WebP）的安全漸進增強。
-->

---
<!-- header: '2.4 現代 HTML5 表單與輸入語意' -->

## 2.4 現代 HTML5 表單架構與語意分組

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 表單容器、方法與標記準則

- **`<form action method>`**：查詢／篩選等冪等操作用 `method="GET"`（包在 `<search>` 內）；資料寫入或敏感欄位用 `method="POST"`
- **`<fieldset>` 與 `<legend>`**：將關聯欄位群組化（如單選題群組、聯絡資訊），`<legend>` 須為第一個子元素
- **顯式綁定 `<label for="id">`** ：放大點擊熱區並賦予無障礙名稱；**切勿**以 `placeholder` 取代 `<label>`（輸入後即消失且對比不足）
- **輔助提示綁定**：透過 `aria-describedby` 將欄位關聯至格式說明或錯誤訊息文字

</div>
<div class="card">

### 選項控制項選用決策矩陣

| 選項數 | 選擇類型 | 推薦元件 | UX 與無障礙理由 |
| :--- | :--- | :--- | :--- |
| **1** | 是／否切換 | `checkbox` | 可逆狀態，空白鍵開關 |
| **2–5** | 單選互斥 | `radio` | 零點擊一覽所有選項 |
| **6+** | 單選互斥 | `<select>` | 節省垂直捲動空間 |
| **10+** | 動態提示 | `<datalist>` | 支援關鍵字模糊篩選 |
| **2+** | 複選多項 | `checkbox` | 原生非互斥勾選語意 |

<div class="callout" style="margin-top:8px; font-size:15.5px;">
<strong>記憶心法：</strong>2 至 5 個互斥選項優先展開為 <code>radio</code>；唯有選項多或空間受限時才改用 <code>&lt;select&gt;</code>。
</div>

</div>
</div>
</div>

<!--
表單是 Web 應用程式與使用者雙向互動最頻繁的介面，其語意結構同時影響鍵盤操作效率、螢幕閱讀器播報與觸控可用性。使用 `<label for="field-id">` 與 `<input id="field-id">` 顯式配對後，點擊標籤文字本身即可聚焦輸入框或切換核取方塊，大幅增加行動裝置觸控面積。將相關的單選鈕（Radio Group）包覆於 `<fieldset>` 並於首位放置 `<legend>`，可使螢幕閱讀器在焦點進入群組時，先朗讀群組題目再朗讀個別選項。格式要求（例如「密碼需 8 碼以上」）必須置於常駐可見文字並以 `aria-describedby` 連結，而不可僅寫在 `placeholder` 中，否則一旦使用者開始輸入，提示便會消失並加重短期記憶負擔。
-->

---
<!-- header: '2.4 現代 HTML5 表單與輸入語意' -->

## 2.4 原生輸入型別、`inputmode` 與 `autocomplete` 三重奏

<div class="card-deck">

| 屬性面向 | 核心職責 | 推薦用法範例 | 常見陷阱與修正 |
| :--- | :--- | :--- | :--- |
| **`type`** | 資料語意、內建驗證與原生 UI 元件 | `email`, `url`, `date`, `range`, `search`, `tel`, `number` | **勿用 `type="number"` 填學號、郵遞區號或驗證碼**（會吃掉前導 0 且滾輪易誤改） |
| **`inputmode`** | 指定行動裝置彈出最適虛擬鍵盤 | `<input type="text" inputmode="numeric" pattern="\d{6}">` | 搭配 `type="text"` 可保留前導 0、避免上下微調鈕並仍彈出數字鍵盤 |
| **`autocomplete`** | 精準對應瀏覽器自動填寫與密碼管理員 | `name`, `email`, `organization`, `tel`, `current-password`, `new-password` | 勿對帳號與聯絡欄位設 `autocomplete="off"`（瀏覽器與密碼管理員會忽略） |
| **識別字修正** | 避免手機自動校正破壞代碼或帳號 | `autocorrect="off" autocapitalize="none" spellcheck="false"` | 適用於帳號、Email、網址與代碼欄位；自由留言欄保持預設 |

<div class="callout">
<strong>三重奏實踐：</strong><code>type</code> 管驗證與元件、<code>inputmode</code> 管虛擬鍵盤、<code>autocomplete</code> 管自動填寫——三者各司其職且相輔相成，例如 <code>&lt;input type="email" inputmode="email" autocomplete="email"&gt;</code>。
</div>
</div>

<!--
現代行動優先（Mobile-First）表單設計高度仰賴 `type`、`inputmode` 與 `autocomplete` 三個正交屬性的協作。許多開發者誤以為「只要輸入數字就用 `type="number"`」，但 HTML 規範將 `type="number"` 定義為「可加減運算的數值量度」（如商品數量、年齡）；若用於學號 `D1234567`、郵遞區號 `001`、信用卡號或 OTP 驗證碼，不僅會被自動去除前導零、允許輸入科學記號 `e`，還會在桌機上因滑鼠滾輪意外增減數值。正確解法是採用 `type="text"` 結合 `inputmode="numeric"` 與 `pattern`。在身分驗證場景中，明確區分登入用的 `autocomplete="current-password"` 與註冊用的 `autocomplete="new-password"`，能協助密碼管理員精準觸發自動填入或強密碼生成。
-->

---
<!-- header: '2.4 現代 HTML5 表單與輸入語意' -->

## 2.4 內建約束驗證、`datalist` 與安全邊界

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 宣告式驗證與自動建議

```html
<label for="dept">所屬系所（必填）</label>
<input id="dept" name="dept" type="text"
       list="dept-list" autocomplete="organization"
       required minlength="2" maxlength="40">
<datalist id="dept-list">
  <option value="資訊工程學系"></option>
  <option value="電機工程學系"></option>
  <option value="人工智慧技術與應用學士學位學程"></option>
</datalist>

<label for="sid">學號（1 碼大寫英文 + 7 碼數字）</label>
<input id="sid" name="sid" type="text"
       pattern="[A-Z]\d{7}" required>
```

</div>
<div class="card">

### 驗證時機、樣式與安全鐵律

- **CSS `:user-invalid`**：只在**使用者互動後**才標紅錯誤，避免頁面一載入就把空白必填欄全部標成紅框（優於原始 `:invalid`）
- **客製錯誤提示**：透過 ValidityState API (`setCustomValidity()`) 撰寫明確修正引導，並於 `input` 事件清除錯誤狀態
- **雙層防線鐵律**：
  - **前端 HTML5 驗證 = 使用者體驗 (UX)**（即時回饋、減少無效請求）
  - **後端伺服器驗證 = 資訊安全 (Security)**（瀏覽器限制可被 DevTools 繞過，永遠不可單獨信任）

</div>
</div>
</div>

<!--
HTML5 Constraint Validation API 提供零 JavaScript 即可運作的宣告式驗證屬性（`required`、`minlength`、`maxlength`、`min`、`max`、`step`、`pattern`），大幅減少手寫正規表達式檢查程式碼。過去使用 `:invalid` 偽類的一大痛點在於頁面剛載入時，所有尚未填寫的 `required` 欄位即立刻符合 `:invalid` 狀態而亮起紅框；現代瀏覽器已廣泛支援 `:user-invalid` 與 `:user-valid` 偽類（Baseline Widely Available），僅在使用者離開欄位（blur）或嘗試送出後才套用錯誤視覺樣式。必須反覆向學生強調的是：前端 HTML 屬性與 JavaScript 皆運行於使用者可完全控制的客戶端環境，攻擊者可直接以 `curl` 或修改 DOM 繞過所有前端限制，故所有資料完整性與安全防禦皆必須在後端再次驗證。
-->

---
<!-- header: '2.5 原生互動元件與無障礙設計' -->

## 2.5 原生互動元件 (一)：`<dialog>` 模態對話框

<div class="card-deck">
<div class="two-columns-64">
<div class="card">

### 宣告式關閉與極簡呼叫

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
  dlg.returnValue = '';         // 清除殘留值
});
```

</div>
<div class="card">

### `.showModal()` 免費贈送的五大能力

- **頂層渲染 (Top Layer)**：自動置於所有 `z-index` 之上，永遠不再為 `z-index: 99999` 煩惱
- **背景自動惰性 (`inert`)**：底層頁面自動不可點擊與不可 `Tab` 聚焦
- **原生遮罩 (`::backdrop`)**：可用 CSS 美化霧面背景，搭配 `overscroll-behavior: contain` 防止穿透捲動
- **焦點與 `Esc` 管理**：自動限制焦點在視窗內，按 `Esc` 關閉後**自動把焦點還給觸發按鈕**
- **嚴禁重複加 ARIA**：原生 `<dialog>` 勿再手寫 `role="dialog"` 或 `aria-modal`

</div>
</div>
</div>

<!--
過去實作一個符合 WAI-ARIA Authoring Practices 的無障礙模態對話框（Modal Dialog），工程師必須手動處理焦點陷阱（Focus Trap）、攔截 `Tab`/`Shift+Tab`、將背景節點設為 `inert`、綁定 `Esc` 鍵監聽、處理 `z-index` 堆疊上下文衝突，以及關閉後將焦點歸還原觸發元件。HTML5 原生 `<dialog>` 搭配 `.showModal()`（切勿與非模態的 `.show()` 混淆）將上述機制全部納入瀏覽器核心實作。其中 `<form method="dialog">` 可在不發送 HTTP 請求的情況下原生關閉對話框，並將點擊按鈕的 `value` 寫入 `dialog.returnValue`；在 `close` 監聽器讀取後建議將 `returnValue` 重設為空字串，以免下次按 `Esc` 取消時殘留舊值。`closedby="any"` 則允許原生點擊遮罩輕量關閉（Light Dismiss），針對尚未支援的瀏覽器可提供簡短的座標判定漸進增強。
-->

---
<!-- header: '2.5 原生互動元件與無障礙設計' -->

## 2.5 原生互動元件 (二)：`[popover]` 與 `<details>` 手風琴

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 零 JS 非模態 `[popover]` 與互斥 `<details>`

```html
<!-- 非模態說明氣泡：點擊外部自動關閉 -->
<button type="button" popovertarget="help-tip">
  ℹ️ 學號格式說明
</button>
<div id="help-tip" popover="auto">
  <p>請輸入 1 碼英文加 7 碼數字，如 D1234567。</p>
</div>

<!-- 同 name 值組成原生互斥手風琴 -->
<section aria-labelledby="faq-title">
  <h2 id="faq-title">常見問題</h2>
  <details name="faq" open>
    <summary>是否提供研習證明？</summary>
    <p>全程參與即可於會後下載電子證書。</p>
  </details>
  <details name="faq">
    <summary>中午是否供應餐點？</summary>
    <p>完成線上報名者免費提供午餐餐盒。</p>
  </details>
</section>
```

</div>
<div class="card">

### 原生覆蓋與展開元件決策矩陣

| 元件 | 模態性 | 焦點行為 | 關閉方式 | 適用情境 |
| :--- | :--- | :--- | :--- | :--- |
| `<dialog>` (`.showModal`) | **模態**（阻斷背景） | 自動焦點陷阱 | `Esc` / 表單 / `closedby` | 確認視窗、關鍵表單 |
| `[popover]` | **非模態** | 一般 `Tab` 順序 | 輕量點擊外部（`auto`） | 工具提示、下拉選單、通知 |
| `<details>` | **行內展開** | 一般 `Tab` 順序 | 切換 `<summary>` | FAQ、折疊詳情、手風琴 |

<div class="callout-warn callout" style="margin-top:8px; font-size:15.5px;">
<strong>避坑提醒：</strong>勿將 <code>&lt;h3&gt;</code> 等標題或按鈕放進 <code>&lt;summary&gt;</code> 內，否則部分螢幕閱讀器會因按鈕語意而吞掉標題階層；也勿對含 <code>popover</code> 的元素呼叫 <code>showModal()</code>。
</div>

</div>
</div>
</div>

<!--
Popover API（Baseline Newly Available since 2025-01）與互斥 `<details name="...">`（Baseline Newly Available since 2024-09）大幅擴展了純 HTML 宣告式互動的邊界。`popover="auto"` 同樣享有瀏覽器 Top Layer 渲染優勢，不會被父容器的 `overflow: hidden` 裁切，且自動具備「點擊外部即關閉（Light Dismiss）」與「同時僅顯示一個 auto popover」的特性，非常適合選單與輔助說明卡片。`<details>` 與 `<summary>` 原生支援瀏覽器內建「在頁面中尋找（Ctrl/Cmd+F）」自動展開命中的隱藏內容；只要在同組 `<details>` 賦予相同 `name` 屬性即可實現單開互斥手風琴，但實務上需權衡使用者是否需要同時比對多個答案。
-->

---
<!-- header: '2.5 原生互動元件與無障礙設計' -->

## 2.5 焦點邊界 (`inert`) 與 ARIA 第一法則

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 焦點管理與全域 `inert` 屬性

- **`inert` 屬性**：將整個隱藏或停用區塊（如收合中的側邊抽屜、非作用中分頁）移出鍵盤 `Tab` 序列與無障礙樹
- **自然 DOM 順序**：仰賴正確 HTML 結構決定焦點順序，**嚴禁使用正數 `tabindex="1"`**（會徹底破壞全頁導覽邏輯）；僅用 `0`（納入序列）或 `-1`（僅供程式聚焦）
- **視覺與順序一致**：勿用 CSS `order` 或 `row-reverse` 任意顛倒互動元件順序

</div>
<div class="card">

### WAI-ARIA 第一法則 (First Rule of ARIA)

> 「如果原生的 HTML 元素或屬性已具備所需的語意與行為，**請優先使用原生 HTML**，而不是用通用元素拼湊 ARIA。」

- **反例**：`<div role="button" tabindex="0">送出</div>`（仍缺 `Enter`/`Space` 鍵盤事件與 `disabled` 狀態）
- **正解**：`<button type="submit">送出</button>`
- **ARIA 正確時機**：補充原生 HTML 尚未涵蓋的動態狀態，例如 `aria-live="polite"`（即時播報表單結果）、`aria-describedby`、`aria-current="page"`

</div>
</div>
<div class="callout">
<strong>無障礙快篩 3 步：</strong>① 只用鍵盤 <code>Tab</code> / <code>Shift+Tab</code> / <code>Enter</code> / <code>Esc</code> 操作整頁；② 開啟 DevTools Accessibility Tree 檢視地標與名稱；③ 跑一次 Lighthouse Accessibility 稽核。
</div>
</div>

<!--
WAI-ARIA（Accessible Rich Internet Applications）的設計初衷是彌補 HTML 語意不足以描述複雜動態元件（如樹狀檢視、即時狀態提示區域 `aria-live`）時的缺口，而非取代 HTML 本身。社群名言「沒有 ARIA 勝過錯誤的 ARIA（No ARIA is better than bad ARIA）」正是因為錯誤的 `role` 宣告只會向輔助科技許下承諾，卻不會自動附上任何鍵盤互動行為。全域 `inert` 屬性（已全面成為 Baseline Widely Available）則簡化了過去極為繁瑣的背景鎖定工作：只要在離屏選單或未啟用的步驟容器加上 `inert`，其內部所有連結、按鈕與文字即自動不可點擊、不可聚焦且對螢幕閱讀器隱形，同時建議搭配 CSS `[inert] { opacity: 0.5; }` 提供視覺提示。
-->

---
<!-- header: '隨堂測驗 (CCQ)' -->

## 概念核對問答 (CCQ 1)

<div class="ccq-columns">
<div class="ccq-text">

在開發一個表單介面時，設計師在 `<form>` 內部放置了一個「開啟格式說明對話框」的互動元件，且不應觸發表單送出。下列哪一種 HTML 寫法最符合語意與無障礙規範？

- **A.** 使用 `<a href="#" onclick="openHelp()">格式說明</a>` 連結元素，並以空錨點取代頁面跳轉行為
- **B.** 使用 `<button type="button" id="help-btn">格式說明</button>` 按鈕，並以事件監聽器開啟對話框
- **C.** 使用 `<button id="help-btn">格式說明</button>` 省略型別屬性，並由瀏覽器自動辨識為非送出按鈕
- **D.** 使用 `<div role="button" tabindex="0">格式說明</div>` 通用區塊，並透過屬性補齊按鈕的互動語意

</div>
<div class="ccq-logo">
<div class="ccq-badge-card">
<div class="ccq-badge-icon">🧠</div>
<strong>CCQ 1</strong><br>
語意元件分工與<br>表單按鈕預設行為
</div>
</div>
</div>

<!--
本題同時測驗三個核心觀念：(1) `<a href>` 專用於 URL 導覽，`<button>` 專用於頁內動作觸發；(2) `<button>` 置於 `<form>` 內部時，若省略 `type` 屬性會預設為 `type="submit"`，導致點擊「格式說明」時意外送出表單；(3) 依 ARIA 第一法則，原生 `<button type="button">` 內建鍵盤 `Enter`/`Space` 觸發與無障礙名稱，遠優於以 `<div>` 搭配 `role="button"` 拼湊，且應避免內聯 `onclick` 屬性以符合嚴格 CSP 安全規範。因此正確答案為 B。
-->

---
<!-- header: '隨堂測驗 (CCQ)' -->

## 概念核對問答 (CCQ 2)

<div class="ccq-columns">
<div class="ccq-text">

某活動首頁上方有一張佔滿版面寬度的首屏主視覺橫幅（LCP 影像），以及一個需要鎖定背景並要求使用者確認後才能繼續操作的「報名確認視窗」。下列哪一組 HTML5 屬性與元素選用最正確？

- **A.** 首屏圖片加上 `loading="lazy"` 與固有寬高；確認視窗使用 `popover="auto"` 呈現以自動鎖定背景
- **B.** 首屏圖片加上 `fetchpriority="high"` 與固有寬高；確認視窗使用 `<dialog>` 搭配 `.showModal()` 開啟
- **C.** 首屏圖片省略 `width` 與 `height` 以自適應螢幕；確認視窗使用 `<dialog>` 搭配 `.show()` 方法開啟
- **D.** 首屏圖片加上 `loading="lazy"` 與 `fetchpriority="low"`；確認視窗使用 `<details open>` 呈現覆蓋畫面

</div>
<div class="ccq-logo">
<div class="ccq-badge-card">
<div class="ccq-badge-icon">⚡</div>
<strong>CCQ 2</strong><br>
核心網頁效能指標與<br>原生覆蓋元件選用
</div>
</div>
</div>

<!--
本題整合 2.3 節 Core Web Vitals 影像效能與 2.5 節原生覆蓋層決策矩陣。首屏主視覺屬於 LCP（Largest Contentful Paint）關鍵資源，應標記 `fetchpriority="high"` 提升下載優先序，並指定固有 `width` 與 `height` 避免版面位移（CLS），切不可套用 `loading="lazy"` 延遲載入。需要阻斷背景操作並管理焦點陷阱的「確認視窗」屬於模態（Modal）互動，必須使用 `<dialog>` 並呼叫 `.showModal()`（`.show()` 與 `[popover]` 均為非模態，不會讓背景變成 `inert`）。因此正確答案為 B。
-->

---
<!-- header: '課堂討論與健檢' -->

## 🗣️ 課堂配對健檢：找出 5 處語意與無障礙缺陷

<div class="discussion-columns">
<div class="discussion-text">

請與鄰座同學討論 **5 分鐘**，指出下列程式碼中的 **5 個結構、表單或效能缺陷**，並寫出對應的現代 HTML5 修正方案：

```html
<div class="banner">
  <img src="hero.webp" loading="lazy">
  <h4>2026 逢甲科技研討會</h4>
</div>
<form>
  <input type="number" placeholder="請輸入學號（如 0123456）">
  <div onclick="showRules()">查看規則</div>
  <button>儲存草稿</button>
</form>
```

- **思考引導**：地標與標題階層、影像 `alt`/CLS/LCP、輸入型別與 `<label>`、按鈕語意與表單預設行為。

</div>
<div class="discussion-logo">
<div class="ccq-badge-card">
<div class="ccq-badge-icon">🔍</div>
<strong>Code Audit</strong><br>
5 分鐘配對討論<br>抓出 5 大缺陷
</div>
</div>
</div>

<!--
這段短短 9 行的程式碼濃縮了初學者與舊專案中最常見的五類真實缺陷：(1) 首屏主圖缺少 `alt` 屬性、缺少 `width`/`height`（引發 CLS），且誤用 `loading="lazy"` 拖慢 LCP（應改為 `fetchpriority="high"`）；(2) 頁面缺乏 `<header>`/`<main>` 語意地標，且主標題誤用跳級的 `<h4>` 而非 `<h1>`；(3) 學號使用 `type="number"` 會吃掉前導 0（應改為 `type="text" inputmode="numeric"`），且缺少 `<label for>` 僅依賴 `placeholder`；(4) `<div onclick="showRules()">` 既無鍵盤聚焦能力也違反 CSP，應改為 `<button type="button">`；(5) 「儲存草稿」若為輔助按鈕未標註 `type="button"`，預設將觸發整份表單送出（若是主送出鈕則應明確標記 `type="submit"`）。
-->

---
<!-- header: '實作預告 (Lab 02)' -->

## 🧪 Lab 02 實作預告：逢甲校園科技研討會語意網頁

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 你將親手建構的現代 HTML5 特色

- **完整八大地標骨架**：`<header>`、`<nav>`、`<main>`、`<search>`、`<article>`、`<aside>`、`<footer>`，零 `div`-soup
- **圖表與無障礙表格**：`<figure>` / `<figcaption>` 主視覺，搭配 `<caption>` 與 `<th scope>` 議程表
- **現代線上報名表單**：`<fieldset>` / `<legend>`、`<label for>`、`inputmode`、`autocomplete`、`<datalist>` 與 `:user-invalid`
- **零肥大套件互動元件**：`<dialog>` 報名預覽確認視窗、`[popover]` 學號格式提示、`<details name="faq">` 互斥常見問答

</div>
<div class="card">

### 實習手冊與範例入口

- 📘 **實作手冊**：[Lab 02 語意化 HTML5 與原生互動元件實作](../../lab.html?file=LabDemo/u02_html/lab02_semantic_html.md)
- 🚀 **線上互動 Demo**：[開啟 FCU Campus Tech Symposium Demo](../../LabDemo/u02_html/demo/index.html)
- 🔬 **驗收工具**：
  - Chrome DevTools ➔ Elements ➔ **Accessibility Tree**
  - 純鍵盤 `Tab` / `Shift+Tab` / `Enter` / `Space` / `Esc` 實測
  - Lighthouse Accessibility 檢核（目標 ≥ 95 分）

</div>
</div>
</div>

<!--
Lab 02 讓學生將本章所有理論落地為一個完整可執行的靜態專案「逢甲校園科技研討會（FCU Campus Tech Symposium）」。範例程式碼嚴格遵守結構（`index.html`）、表現（`style.css`）與極簡行為（`app.js`）的關注點分離原則：JavaScript 僅保留不到數十行，負責觸發 `.showModal()`、即時議程關鍵字篩選與透過安全的 DOM API（`replaceChildren()`）產生報名摘要預覽，完全不使用 `innerHTML` 或內聯 `onclick`。學生在實作過程中將親眼在 DevTools Accessibility Tree 驗證每一塊語意地標與表單關聯。
-->

---
<!-- header: '參考解答與總結' -->

## ✅ 參考解答與本章核心心法

<div class="card-deck">
<div class="two-columns">
<div class="card">

### CCQ 與健檢參考解答

- **CCQ 1 正解：B**
  `<form>` 內非送出用途的動作鈕必須顯式宣告 `<button type="button">`，兼具原生鍵盤支援與避免誤送表單。
- **CCQ 2 正解：B**
  首屏 LCP 影像應使用 `fetchpriority="high"` 與 `width`/`height`；阻斷背景的模態視窗須用 `<dialog>` 搭配 `.showModal()`。
- **課堂健檢 5 大修正**：補 `alt`＋寬高＋`fetchpriority="high"`、改 `<header>`＋`<h1>`、學號改 `type="text" inputmode="numeric"`＋`<label>`、`<div onclick>` 改 `<button type="button">`、釐清表單按鈕 `type`。

</div>
<div class="card">

### Ch02 三大工程心法總結

1. **語意先於視覺**：先寫出無 CSS 也清晰可讀的地標、標題與表單結構，再交由 Ch03 CSS3 賦予版面美學。
2. **原生優先原則**：善用 `<dialog>`、`[popover]`、`<details>`、`inert` 與 HTML5 表單驗證，少寫數百行易出錯的自製 JS。
3. **體驗與安全分層**：以 `width`/`height`/`fetchpriority` 守住效能指標，並牢記「前端驗證顧 UX，後端驗證保安全」。

</div>
</div>
</div>

<!--
本章總結三大可遷移至任何前端框架（React、Vue、Angular、Next.js）的底層工程原則。即便未來使用元件化框架開發，瀏覽器最終解析與渲染的依舊是 HTML DOM 與無障礙樹；唯有扎實掌握語意地標、表單輸入語意、資源優先序提示與原生覆蓋層 API，才能在導入 CSS（第三章）與 JavaScript（第四章）之前打下無可撼動的架構基礎。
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
