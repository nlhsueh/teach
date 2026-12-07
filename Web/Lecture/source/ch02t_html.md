# Ch02 語意化 HTML5 與現代文件結構

Chapter 02: Semantic HTML5 & Modern Document Architecture

> 💡 「HTML 不是用來『畫出長相』的排版工具，而是用來向瀏覽器、搜尋引擎與輔助科技宣告『資訊意義』的結構化契約。」
>
> 在前端框架日新月異的時代，無論開發者使用 React、Vue、Angular 或純原生開發，瀏覽器最終解析與渲染的依舊是 HTML DOM 與無障礙樹（Accessibility Tree）。寫出精準、無障礙且高效能的 HTML5，是所有 Web 工程師不可動搖的基本功。

---

## 📌 本章目錄與重點導讀 (Table of Contents & Highlights)

本章依照 WHATWG HTML Living Standard 的現代設計精神，由文件底層解析模型一路推進至原生互動元件與無障礙工程準則：

| 章節單元 | 核心學習重點 (Key Takeaways) |
| :--- | :--- |
| **[2.1 HTML5 文件結構與 DOM 樹](#21-html5-文件結構與-dom-樹)** | 剖析 `<!DOCTYPE html>` 標準模式切換、`lang`、`charset`、`viewport` 中繼宣告；辨析一般元素、空元素（Void Elements）與布林屬性；理解瀏覽器解析流程、LIFO 巢狀規則與內容模型。 |
| **[2.2 語意化地標與內容分組](#22-語意化地標與內容分組)** | 告別 `div`-soup，掌握八大語意地標元素（`<header>`, `<nav>`, `<main>`, `<search>`, `<article>`, `<section>`, `<aside>`, `<footer>`）與 ARIA 角色對映；維護循序標題階層（`h1`–`h6`）及 `<figure>`、`<blockquote>`、`<pre><code>` 分組語意。 |
| **[2.3 連結、清單、表格與響應式媒體](#23-連結清單表格與響應式媒體)** | 確立 `<a href>` 導覽與 `<button type="button">` 動作之嚴格分工；精準選用 `<ul>`、`<ol>`、`<dl>`；建置無障礙 `<table>`；透過 `alt`、`width`/`height`、`fetchpriority="high"`、`loading="lazy"`、`srcset` 與 `<picture>` 守住 Core Web Vitals（LCP 與 CLS）。 |
| **[2.4 現代 HTML5 表單與輸入語意](#24-現代-html5-表單與輸入語意)** | 以 `<fieldset>`、`<legend>` 與顯式 `<label for>` 建構無障礙表單；掌握 `type`、`inputmode`、`autocomplete` 三重奏；運用 `<datalist>`、內建約束驗證與 `:user-invalid`，並釐清前端 UX 驗證與後端安全防線的邊界。 |
| **[2.5 原生互動元件與無障礙設計](#25-原生互動元件與無障礙設計)** | 導入零肥大套件之現代原生元件：`<dialog>`（`.showModal()`、`<form method="dialog">`、`closedby`）、`[popover]` 非模態覆蓋層、互斥 `<details name>` 手風琴、`inert` 焦點邊界與 WAI-ARIA 第一法則。 |
| **[2.6 概念核對問答 (CCQ) 與課堂健檢](#26-概念核對問答-ccq-與課堂健檢)** | 透過兩道隨堂概念核對問答（CCQ 1、CCQ 2）、5 大缺陷程式碼健檢挑戰與 Lab 02 實作指引，驗證全章知識落地能力。 |

---

## 2.1 HTML5 文件結構與 DOM 樹

### 2.1.1 標準文件骨架與中繼資料宣告

每一份現代 HTML5 文件都應以簡潔且標準的骨架作為起點，讓瀏覽器、搜尋引擎與輔助科技在讀取檔案的前 1024 個位元組內，即能正確判斷文件模式、語系與字元編碼：

```html
<!DOCTYPE html>
<html lang="zh-Hant">
<head>
  <meta charset="utf-8">
  <meta name="viewport"
        content="width=device-width, initial-scale=1.0">
  <title>逢甲校園科技研討會 | FCU Tech Symposium</title>
</head>
<body>
  <main>
    <h1>歡迎參加 2026 逢甲校園科技研討會</h1>
  </main>
</body>
</html>
```

各項核心宣告的底層工程意義如下：

| 標記語法 | 底層作用與規範細節 | 常見錯誤與風險 |
| :--- | :--- | :--- |
| `<!DOCTYPE html>` | 告知瀏覽器啟用**標準模式（Standards Mode）**解析排版與盒模型。 | 遺漏宣告會觸發**怪異模式（Quirks Mode）**，導致 CSS 盒模型寬高計算與舊版 IE 行為混亂。 |
| `<html lang="zh-Hant">` | 依 BCP 47 宣告文件主語系，引導螢幕閱讀器發音引擎、翻譯工具與 CSS `hyphens` 斷字。 | 遺漏 `lang` 或誤填錯誤語系，會導致中文網頁被英文語音引擎生硬拼讀。 |
| `<meta charset="utf-8">` | 指定 UTF-8 編碼，必須置於 `<head>` 最前方（前 1024 位元組內）。 | 放得太後面可能導致瀏覽器先以預設編碼解析再回頭重讀，甚至產生亂碼。 |
| `<meta name="viewport" ...>` | 設定行動裝置檢視區寬度等於裝置邏輯寬度，維持 1.0 初始縮放。 | 設定 `user-scalable=no` 或 `maximum-scale=1` 鎖死縮放，違反 WCAG 1.4.4 無障礙準則。 |
| `<title>` | 顯示於瀏覽器分頁、書籤與搜尋結果標題，亦是螢幕閱讀器進頁後最先朗讀的資訊。 | 全站每頁使用相同標題（例如僅寫「首頁」），不利分頁辨識與 SEO。 |

### 2.1.2 元素結構、空元素 (Void Elements) 與布林屬性

HTML 文件由階層化的**元素（Element）**構成。標準元素包含開始標籤（Start Tag）、屬性（Attributes）、子內容與結束標籤（End Tag）。但在 HTML5 規範中，有兩類特殊規則必須精準掌握：

1. **空元素（Void Elements）**：
   * 天生不可包含子節點、也沒有結束標籤的元素，例如 `<img>`、`<input>`、`<meta>`、`<link>`、`<br>`、`<hr>`、`<source>`、`<track>`。
   * 在 HTML5 語法中，空元素不需撰寫 XML 風格的結尾斜線（建議寫 `<img src="a.webp" alt="...">`，而非 `<img ... />`）。
2. **布林屬性（Boolean Attributes）**：
   * 例如 `disabled`、`required`、`checked`、`open`、`hidden`、`inert`、`readonly`。
   * **核心規則**：只要屬性「存在」於開始標籤中，其布林值即為 `true`；唯有屬性「完全不存在」時才為 `false`。
   * **正確寫法**：`<button disabled>`、`<input required>`、`<details open>`。
   * **反模式警告**：寫 `<button disabled="false">` 仍會被瀏覽器判定為「已停用（`true`）」！亦無須撰寫冗餘的 `disabled="disabled"`。若需以 JavaScript 動態解除，應改為 `btn.disabled = false` 或 `btn.removeAttribute('disabled')`。

### 2.1.3 瀏覽器解析流程、巢狀規則與內容模型

當瀏覽器接收到伺服器傳回的 HTML 回應後，會依據 WHATWG HTML Parsing Specification 執行四個階段，將純文字轉換為記憶體中的 **DOM 樹（Document Object Model Tree）**：

1. **位元組解碼（Byte Decoding）**：依 HTTP `Content-Type` 標頭或 `<meta charset="utf-8">` 將原始位元組解碼為字元流。
2. **詞法分析（Tokenization）**：透過有限狀態機切分出開始標籤、屬性、結束標籤、註解與純文字 Token。
3. **樹狀建構（Tree Construction）**：依據各元素所屬的**內容模型（Content Models）**建立父子節點關係。
4. **容錯修復（Error Recovery）**：不同於 XML 遇錯即報錯中止，HTML5 定義了跨瀏覽器一致的容錯演算法。

> ⚠️ **切勿依賴瀏覽器容錯！** 撰寫 HTML 時必須遵守嚴格的 **LIFO（後開先關）巢狀規則** 與內容模型限制：
> * **非法交錯**：`<p><strong>重要文字</p></strong>` 會迫使解析器啟動 Adoption Agency 演算法拆解節點，產生非預期 DOM 結構。
> * **隱式閉合陷阱**：`<p>` 只允許包含行內語句內容（Phrasing Content）；若在 `<p>` 內放入 `<div>`、`<ul>` 或 `<table>`，解析器會強制提前插入 `</p>`，使區塊元素脫離 `<p>` 之外。
> * **互動元素禁巢狀**：不可在 `<a>` 內部放置 `<button>`，亦不可在 `<button>` 內部放置 `<a>` 或 `<input>`，否則會造成鍵盤焦點與事件冒泡衝突。

| 內容模型類別 | 代表元素 | 語意定位 |
| :--- | :--- | :--- |
| **Metadata Content** | `<title>`, `<meta>`, `<link>`, `<style>` | 置於 `<head>`，設定文件行為、樣式與外部資源關聯。 |
| **Flow Content** | `<header>`, `<main>`, `<p>`, `<ul>`, `<div>` | 多數可用於 `<body>` 的區塊與行內元素。 |
| **Sectioning Content** | `<article>`, `<section>`, `<nav>`, `<aside>` | 定義獨立章節與導覽區塊的邊界。 |
| **Phrasing Content** | `<span>`, `<strong>`, `<em>`, `<code>`, `<a>` | 構成段落內文的文字與行內標記。 |

---

## 2.2 語意化地標與內容分組

### 2.2.1 告別 `div`-soup：語意化 HTML 的三大工程價值

早年網頁開發常大量以無語意的 `<div>` 與 `<span>` 搭配 CSS class 拼湊頁面（俗稱 **`div`-soup**）。然而現代瀏覽器在建構 DOM 樹的同時，會平行維護一棵**無障礙樹（Accessibility Tree）**供螢幕閱讀器（NVDA、VoiceOver、JAWS）與語音控制系統存取。`div` 在無障礙樹中僅為毫無意義的通用節點（`generic`），導致下列嚴重問題：

1. **無障礙導覽價值**：語意標籤會自動映射為 WAI-ARIA 地標角色，讓視障使用者透過單一快捷鍵直接跳至 `<main>` 主內容或 `<search>` 搜尋列，無須每次進入頁面都從頭聽完冗長的導覽選單。
2. **SEO 與機器可讀性**：搜尋引擎爬蟲、瀏覽器閱讀模式（Reader Mode）與 AI 摘要系統仰賴 `<main>`、`<article>` 與標題階層判斷文章核心權重，排除側邊欄與頁尾雜訊。
3. **維護性與內建行為**：原生語意元件（如 `<button>`、`<a>`、`<details>`）自帶鍵盤聚焦、`Enter`/`Space` 觸發與狀態語意，可省去大量脆弱的自訂 JavaScript。

### 2.2.2 HTML5 八大語意地標元素 (Landmarks)

依據 W3C HTML Accessibility API Mappings（HTML-AAM）規範，八大核心地標元素的角色對映與數量限制如下：

| HTML5 元素 | 對應 ARIA 角色 | 語意職責與應用情境 | 數量與巢狀規範 |
| :--- | :--- | :--- | :--- |
| `<header>` | `banner`（頂層） | 網站主標頭、品牌識別，或單篇文章開頭資訊。 | 頂層 `banner` 每頁至多 1 個；置於 `<article>` 內則不具 `banner` 角色。 |
| `<nav>` | `navigation` | 主要導覽連結群組（主選單、麵包屑、分頁列）。 | 頁面有超過一個 `<nav>` 時，須以 `aria-label` 區分用途。 |
| `<main>` | `main` | 該頁面獨一無二的核心主體內容。 | **全頁嚴格僅限 1 個**可見 `<main>`；不可巢狀於 `<aside>` 或 `<article>` 內。 |
| `<search>` | `search` | 站內搜尋或資料篩選表單的專屬容器。 | HTML Living Standard 原生支援，取代舊式 `<div role="search">`。 |
| `<article>` | `article` | 可獨立發行、轉載或訂閱的自足單元（部落格文章、新聞、議程卡）。 | 內部可擁有專屬的 `<header>`、`<footer>` 與標題。 |
| `<section>` | `region`（具名時） | 具有明確主題的章節分組，通常以標題開頭。 | 純為排版格線切版時應使用 `<div>`，切勿濫用 `<section>`。 |
| `<aside>` | `complementary` | 與主內容間接相關的輔助資訊（側欄、目錄、延伸閱讀）。 | 移除 `<aside>` 後不應影響 `<main>` 核心內容的完整理解。 |
| `<footer>` | `contentinfo`（頂層） | 網站版權、聯絡資訊、隱私權政策，或文章末段作者資訊。 | 頂層 `contentinfo` 每頁至多 1 個。 |

### 2.2.3 標題階層 (`h1`–`h6`) 與內容分組元素

* **標題階層黃金守則**：
  * **單一 `<h1>` 原則**：每個頁面／視圖使用一個 `<h1>` 代表核心主題（原生模態 `<dialog>` 屬獨立對話範圍，可另設一個 `<h1>`）。
  * **嚴格循序不跳級**：由 `<h1>` ➔ `<h2>` ➔ `<h3>` 逐層遞進，**嚴禁**由 `<h2>` 直接跳至 `<h4>`。
  * **語意與字體大小脫鉤**：絕不可為了字體較小而誤選 `<h4>`，視覺字級一律交由 CSS `font-size` 調整。
* **內容分組與引用標記**：
  * **`<figure>` 與 `<figcaption>`**：封裝自足且可由內文參照的視覺圖表、程式碼清單或獨立引文，`<figcaption>` 應置於 `<figure>` 的第一個或最後一個子節點。單純裝飾性圖示不需包進 `<figure>`。
  * **`<blockquote>` 與 `<cite>`**：長篇引文使用 `<blockquote>` 並透過 `cite` 屬性提供來源網址；`<cite>` 專用於標註**作品名稱**（書名、論文名、網站名），而非作者姓名。切勿用 `<blockquote>` 製造視覺縮排。
  * **`<pre><code>`**：多行程式碼須以 `<pre>` 保留空白換行並內嵌 `<code>` 宣告程式語意；若程式碼區塊可能產生橫向捲軸，應於 `<pre>` 加上 `tabindex="0"` 與 `role="region"`（配合 `aria-labelledby`），讓純鍵盤使用者能聚焦並捲動閱讀。

```html
<figure>
  <blockquote cite="https://www.w3.org/TR/using-aria/">
    <p>若原生 HTML 元素已具備所需的語意與行為，
       請優先採用原生元素，而非改用 ARIA 拼湊。</p>
  </blockquote>
  <figcaption>
    摘自 W3C <cite>Using ARIA</cite> 規範第一法則
  </figcaption>
</figure>
```

---

## 2.3 連結、清單、表格與響應式媒體

### 2.3.1 互動元件分工：`<a>` 與 `<button>`

在前端無障礙實踐中，最常被混淆的一對元素便是 `<a>` 與 `<button>`。兩者遵循明確的黃金準則：**「連結去某處，按鈕做某事（Links go places, buttons do things）」**。

| 比較維度 | 超連結 `<a href="...">` | 按鈕 `<button type="...">` |
| :--- | :--- | :--- |
| **語意用途** | 前往新網址、下載檔案、跳至頁內錨點（`#faq`） | 觸發頁內動作（開關對話框、篩選、送出表單） |
| **鍵盤觸發鍵** | 僅支援 `Enter` 鍵 | 同時支援 `Enter` 與 `Space`（空白鍵） |
| **瀏覽器原生支援** | 支援右鍵「開新分頁」、複製網址、加入書籤 | 支援 `disabled` 停用狀態與表單關聯 |
| **常見錯誤** | 寫 `<a href="#">` 綁定 JS 動作（會跳回頁頂並誤導輔具） | 在 `<form>` 內省略 `type="button"` 導致誤送表單 |

> 💡 **安全與表單提醒**：
> 1. 凡位於 `<form>` 內部的輔助按鈕（如「格式說明」、「清除搜尋」），務必顯式宣告 `type="button"`，因為 `<button>` 在表單內的預設值為 `type="submit"`。
> 2. 絕不使用 `<div onclick="...">` 假冒按鈕，這不僅失去鍵盤聚焦與無障礙角色，也違反嚴格的內容安全政策（CSP）；所有事件處理一律透過外部 JavaScript 檔案以 `addEventListener()` 綁定。

### 2.3.2 三大清單語意 (`<ul>`、`<ol>`、`<dl>`) 與麵包屑導覽

* **無序清單 `<ul>`**：項目順序對調不影響意義（如導覽列連結、功能特色列表）。
* **有序清單 `<ol>`**：具明確先後步驟或層級關係（如安裝指引、排行榜、**麵包屑導覽**），支援 `start` 與 `reversed` 屬性。
* **描述清單 `<dl>`**：由 `<dt>`（術語／鍵名）與 `<dd>`（定義／值）組成，最適合呈現活動時間地點、規格表與名詞解釋。

#### 經典 UI 模式：語意化麵包屑（Breadcrumb）

麵包屑代表頁面在網站階層中的「有序路徑」，因此應以 `<nav aria-label="Breadcrumb">` 包覆 `<ol>`，並在目前所在頁加上 `aria-current="page"`（分隔符號 `/` 交由 CSS `::before` 繪製，避免螢幕閱讀器唸出多餘符號）：

```html
<nav aria-label="Breadcrumb">
  <ol>
    <li><a href="/">首頁</a></li>
    <li><a href="/web/">網頁程式設計</a></li>
    <li aria-current="page">Ch02 HTML5</li>
  </ol>
</nav>
```

> 📱 **手機端響應式考量**：在 `375px` 等窄螢幕上，長路徑麵包屑容易折成 2–3 行壓縮首屏內容；實務上可對 `<ol>` 設定橫向捲動（`overflow-x: auto; white-space: nowrap;`），或於手機版精簡為單一「`‹ 返回上一層`」連結。

### 2.3.3 無障礙資料表格結構 (`<table>`)

資料表格（Data Table）須將行列標頭與儲存格建立程式化關聯，讓螢幕閱讀器在焦點進入任一 `<td>` 時，能主動播報該格所屬之欄名與列名：

```html
<table>
  <caption>2026 逢甲校園科技研討會議程表</caption>
  <thead>
    <tr>
      <th scope="col">時段</th>
      <th scope="col">議程主題</th>
      <th scope="col">講者</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th scope="row">09:30–10:30</th>
      <td>語意化 HTML5 與現代文件結構</td>
      <td>薛念林 教授</td>
    </tr>
  </tbody>
</table>
```

* **`<caption>`**：必須作為 `<table>` 第一個子元素，提供表格標題與無障礙名稱。
* **`<thead>` / `<tbody>` / `<tfoot>`**：結構化分組，在列印跨頁時可自動重複表頭。
* **`scope="col"` 與 `scope="row"`**：標明表頭適用範圍；若遇複雜跨欄合併表頭，則改以 `headers` 對應表頭 `id`。
* **行動版防溢位**：寬表格應包覆於具備 `overflow-x: auto`、`role="region"` 與 `tabindex="0"` 的捲動容器，切勿改用 `<div>` 破壞表格語意。

### 2.3.4 響應式影像與 Core Web Vitals 效能屬性

圖片通常是網頁中體積最大的資源，直接決定 Google 兩大核心網頁指標（Core Web Vitals）：**LCP（最大內容繪製速度）** 與 **CLS（累計版面配置轉移）**。

1. **替代文字 `alt`**：
   * 資訊性圖片（架構圖、照片）：撰寫簡潔準確的替代說明。
   * 純裝飾性圖片（背景花紋、視覺分隔線）：務必保留空屬性 **`alt=""`**，通知螢幕閱讀器略過（切勿整個省略 `alt`，否則輔具會把檔名整串念出來）。
2. **防止版面位移（CLS）**：每張 `<img>` 與 `<video>` 都應指定固有 `width` 與 `height` 屬性，使瀏覽器在下載完成前即預留正確長寬比空間。
3. **資源優先序提示（LCP 優化）**：
   * 首屏主視覺（Hero / LCP 圖片）：加上 **`fetchpriority="high"`** 提升網路下載優先權，**絕對不可加上 `loading="lazy"`**（會嚴重延遲 LCP）。
   * 首屏下方（Below-the-fold）圖片與 `<iframe>`：加上 **`loading="lazy"`** 延後載入，節省使用者流量與主執行緒資源。
4. **響應式解析度與格式切換**：
   * 使用 `srcset` 搭配 `sizes`，讓瀏覽器依螢幕寬度與像素密度（DPR）自動挑選最省流量的尺寸。
   * 使用 `<picture>` 搭配 `<source type="image/avif">`、`<source type="image/webp">` 與底層 `<img>`，實現次世代高壓縮格式漸進降級，或透過 `media` 屬性進行不同螢幕的裁切切換（Art Direction）。

```html
<picture>
  <source srcset="stage.avif" type="image/avif">
  <source srcset="stage.webp" type="image/webp">
  <img src="stage.jpg"
       alt="逢甲大學人言大樓國際會議廳主舞台"
       width="800" height="450"
       loading="lazy">
</picture>
```

---

## 2.4 現代 HTML5 表單與輸入語意

### 2.4.1 表單架構、分組與無障礙標記

一個專業級的 HTML5 表單須同時兼顧鍵盤導覽、行動裝置觸控與螢幕閱讀器播報：

* **`action` 與 `method`**：查詢與篩選等冪等（Idempotent）請求使用 `method="get"` 並置於 `<search>` 內；會修改伺服器狀態或含敏感資料的請求一律使用 `method="post"`（嚴禁以 `GET` 傳送密碼或個資，避免留存於瀏覽紀錄與伺服器日誌）。
* **`<fieldset>` 與 `<legend>`**：將語意相關的欄位分組（尤其是單選題群組與複選題群組），`<legend>` 須位於 `<fieldset>` 第一個子節點。
* **顯式 `<label for="id">`** ：每個控制項都必須有可見且綁定 `id` 的 `<label>`；點擊文字即可聚焦輸入框。**切勿以 `placeholder` 取代 `<label>`**，因為輸入字元後提示會立刻消失且通常對比度不足。
* **`aria-describedby`**：將欄位連結至常駐顯示的格式說明或錯誤文字（如學號規則）。

#### 選項控制項選用決策矩陣

| 選項數量 | 選擇類型 | 推薦原生元件 | 可用性與無障礙設計邏輯 |
| :--- | :--- | :--- | :--- |
| **1** | 二元開關（是／否） | `<input type="checkbox">` | 可逆切換（空白鍵勾選與取消），不會像單選鈕一旦選中便無法取消。 |
| **2–5** | 單選（互斥） | `<input type="radio">` | 零點擊一覽所有選項，減少認知負荷與掃描時間。 |
| **6+** | 單選（互斥） | `<select>` | 當選項過多或垂直版面吃緊時，節省頁面空間。 |
| **10+ / 動態** | 建議輸入 | `<input list>` + `<datalist>` | 允許自由輸入並同時提供關鍵字模糊比對建議。 |
| **2+** | 多選（非互斥） | `<input type="checkbox">` | 標準複選語意，各選項獨立狀態。 |

### 2.4.2 輸入體驗三重奏：`type`、`inputmode` 與 `autocomplete`

現代行動網頁表單仰賴三個正交屬性的精準搭配：

1. **`type`（語意、元件與驗證）**：提供 `email`、`url`、`tel`、`search`、`date`、`range`、`number` 等原生型別。
   * **經典陷阱**：**切勿將 `type="number"` 用於學號、郵遞區號、信用卡號或簡訊 OTP 驗證碼！** `type="number"` 專為可加減運算之數值量度設計，不僅會自動抹除前導零（例如 `0123` 變成 `123`），還允許輸入科學記號 `e`，並在桌機滑鼠滾動頁面時意外增減欄位數字。
2. **`inputmode`（行動裝置虛擬鍵盤）**：針對純數字識別碼（如郵遞區號、驗證碼、手機號），正確寫法是採用 `type="text"`（或 `type="tel"`）搭配 **`inputmode="numeric"`** 與 `pattern`，既保留前導零又能在手機上彈出大格數字鍵盤。
3. **`autocomplete`（自動填寫與密碼管理員）**：使用標準化權杖（`name`、`email`、`organization`、`tel`、`postal-code`），並在驗證表單精確區分登入用的 `autocomplete="current-password"` 與註冊／改密碼用的 `autocomplete="new-password"`。切勿在聯絡或帳密欄位設定 `autocomplete="off"`（現代瀏覽器與密碼管理員會刻意忽略之）。
4. **關閉識別字自動校正**：對於帳號、學號、Email、網址等非自然語句欄位，建議加上 `autocorrect="off" autocapitalize="none" spellcheck="false"`，避免手機鍵盤擅自首字大寫或改字。

### 2.4.3 內建約束驗證、`<datalist>` 與安全雙層防線

HTML5 內建約束驗證（Constraint Validation）透過宣告式屬性即可在瀏覽器端即時把關：

```html
<label for="dept">所屬系所 *</label>
<input type="text" id="dept" name="dept"
       list="dept-options" autocomplete="organization"
       required minlength="2" maxlength="50">
<datalist id="dept-options">
  <option value="逢甲大學 資訊工程學系"></option>
  <option value="逢甲大學 電機工程學系"></option>
</datalist>

<label for="sid">學號 *</label>
<input type="text" id="sid" name="sid"
       pattern="[A-Za-z]\d{7}" required
       aria-describedby="sid-hint">
<small id="sid-hint">1 碼英文字母加 7 碼數字</small>
```

* **以 `:user-invalid` 取代 `:invalid`**：原始 `:invalid` 偽類會在頁面剛載入、使用者尚未輸入前就將所有空白必填欄標紅，造成極差體驗；現代 CSS **`:user-invalid`** 僅在使用者編輯並離開欄位（`blur`）或嘗試送出後才呈現錯誤樣式。
* **驗證時機與安全邊界**：
  * **前端 HTML5 驗證 = 使用者體驗（UX）**：即時提醒格式錯誤、減少無效網路往返。
  * **後端伺服器驗證 = 資訊安全（Security）**：任何 HTML 屬性與客戶端 JavaScript 皆可被 DevTools 或 `curl` 輕易繞過，伺服器永遠不可單獨信任前端驗證結果。

---

## 2.5 原生互動元件與無障礙設計

過去開發者在實作對話框、說明氣泡與折疊手風琴時，往往需要引入數十 KB 的 JavaScript UI 套件並手寫繁複的 `z-index` 與焦點陷阱程式碼。現代 HTML Living Standard 已將這三大常見互動模式全面原生化。

### 2.5.1 原生模態對話框：`<dialog>`

當覆蓋層需要**中斷目前操作並鎖定底層頁面**（例如確認刪除、表單送出前預覽、登入視窗）時，應採用原生 `<dialog>` 搭配 JavaScript `.showModal()` 開啟：

```html
<button type="button" id="open-guide-btn">報到須知</button>

<dialog id="guide-dialog" closedby="any"
        aria-labelledby="guide-title">
  <h1 id="guide-title">研討會報到與現場須知</h1>
  <p>請攜帶學生證於 09:00 前完成現場報到。</p>
  <form method="dialog">
    <button value="cancel">取消</button>
    <button value="ok" autofocus>我已瞭解</button>
  </form>
</dialog>
```

* **`.showModal()` 的五大原生保證**：
  1. **頂層渲染（Top Layer）**：直接脫離傳統 `z-index` 堆疊上下文，永不被父元素 `overflow: hidden` 遮蓋。
  2. **底層自動 `inert`**：背景所有連結與表單皆無法點擊或以 `Tab` 聚焦。
  3. **原生遮罩 `::backdrop`**：透過 CSS 美化遮罩並加上 `dialog:modal { overscroll-behavior: contain; }` 與 `dialog::backdrop { overflow: hidden; overscroll-behavior: contain; }` 防止背景穿透捲動。
  4. **自動焦點陷阱與歸還**：焦點鎖定在視窗內；按 `Esc` 或送出 `<form method="dialog">` 關閉後，焦點自動回到開啟視窗的原觸發按鈕。
  5. **零冗餘 ARIA**：切勿在原生 `<dialog>` 額外手寫 `role="dialog"` 或 `aria-modal="true"`。
* **`dialog.returnValue` 與 `closedby="any"`**：
  * `<form method="dialog">` 不會發送網路請求，而是直接關閉對話框並把所點按鈕的 `value` 存入 `dialog.returnValue`。讀取後應手動重設 `dialog.returnValue = ''`，避免下次按 `Esc` 時殘留前一次的值。
  * `closedby="any"` 提供原生點擊遮罩輕量關閉（Light Dismiss）；在不支援的瀏覽器中則自然退化為 `Esc` 與關閉按鈕，或搭配極簡座標偵測作為漸進增強。

### 2.5.2 非模態覆蓋層 `[popover]` 與原生互斥手風琴 `<details>`

* **Popover API（`popover="auto"`）**：專為**不須阻斷背景**的非模態介面設計（工具提示、輔助說明卡、下拉選單）。透過 `<button type="button" popovertarget="help-id">` 即可零 JavaScript 切換顯示，同時享有 Top Layer 渲染與點擊外部自動關閉（Light Dismiss）。注意：不可對帶有 `popover` 屬性的元素呼叫 `.showModal()`。
* **原生展開與互斥手風琴（`<details>` + `<summary>`）**：
  * `<summary>` 必須作為 `<details>` 第一個子節點，且**不可在 `<summary>` 內放入標題（如 `<h3>`）或額外按鈕**，以免破壞螢幕閱讀器語意。
  * 只要為一組相鄰的 `<details>` 指定相同的 `name` 屬性（如 `name="faq"`），瀏覽器即原生實現「同時僅展開一項」的互斥手風琴效果（Baseline Newly Available since 2024-09），且隱藏文字仍可被瀏覽器內建「在頁面中尋找（Ctrl/Cmd+F）」搜尋並自動展開。

#### 原生覆蓋與展開元件決策矩陣

| 原生元件 | 模態性 | 焦點行為 | 關閉機制 | 最佳應用情境 |
| :--- | :--- | :--- | :--- | :--- |
| **`<dialog>` (`.showModal`)** | 模態（鎖定背景） | 自動焦點陷阱 | `Esc` / `<form method="dialog">` / `closedby` | 關鍵確認、報名預覽、重要設定 |
| **`[popover]` (`auto`)** | 非模態 | 標準 `Tab` 順序 | 點擊外部輕量關閉 / `Esc` | 欄位說明氣泡、動作選單、輕量提示 |
| **`<details>` (`name`)** | 行內展開 | 標準 `Tab` 順序 | 點擊或按鍵切換 `<summary>` | 常見問題 FAQ、折疊詳細規格 |

### 2.5.3 焦點邊界 (`inert`) 與 WAI-ARIA 第一法則

* **全域 `inert` 屬性**：若頁面上存在自製的離屏抽屜或未啟用的多步驟表單容器，只需在該容器加上 `inert` 屬性，即可一次將其內部所有元素移出鍵盤 `Tab` 順序、點擊事件與無障礙樹（建議搭配 `[inert] { opacity: 0.5; }` 提示視覺狀態）。
* **尊重自然 DOM 順序**：嚴禁使用正數 `tabindex`（如 `tabindex="1"`），僅允許 `0`（納入自然焦點流）或 `-1`（僅供程式 `.focus()` 聚焦）。
* **WAI-ARIA 第一法則（First Rule of ARIA）**：
  > 若原生 HTML 元素或屬性已具備所需的語意與互動行為，請優先使用原生 HTML，而不是在通用 `<div>` 上堆疊 ARIA 角色與狀態。
  * 僅在原生 HTML 尚未涵蓋的動態需求時使用 ARIA，例如動態狀態播報區域（`role="status"` / `aria-live="polite"`）、目前頁面標示（`aria-current="page"`）與輔助說明關聯（`aria-describedby`）。

---

## 2.6 概念核對問答 (CCQ) 與課堂健檢

### 🙋 CCQ 1：語意元件分工與表單按鈕預設行為

> **題目**：在開發一個表單介面時，設計師在 `<form>` 內部放置了一個「開啟格式說明對話框」的互動元件，且不應觸發表單送出。下列哪一種 HTML 寫法最符合語意與無障礙規範？
>
> - **A.** 使用 `<a href="#" onclick="openHelp()">格式說明</a>` 連結元素，並以空錨點取代頁面跳轉行為
> - **B.** 使用 `<button type="button" id="help-btn">格式說明</button>` 按鈕，並以事件監聽器開啟對話框
> - **C.** 使用 `<button id="help-btn">格式說明</button>` 省略型別屬性，並由瀏覽器自動辨識為非送出按鈕
> - **D.** 使用 `<div role="button" tabindex="0">格式說明</div>` 通用區塊，並透過屬性補齊按鈕的互動語意

* **參考解答**：**B**
* **解析**：頁內動作須使用原生 `<button>`；置於 `<form>` 內時若省略 `type` 會預設為 `type="submit"` 而誤送表單（故 C 錯誤）。A 誤用導覽連結與不安全的內聯 `onclick`；D 違反 ARIA 第一法則且缺乏原生 `Enter`/`Space` 鍵盤事件處理。

---

### ⚡ CCQ 2：核心網頁效能指標與原生覆蓋元件選用

> **題目**：某活動首頁上方有一張佔滿版面寬度的首屏主視覺橫幅（LCP 影像），以及一個需要鎖定背景並要求使用者確認後才能繼續操作的「報名確認視窗」。下列哪一組 HTML5 屬性與元素選用最正確？
>
> - **A.** 首屏圖片加上 `loading="lazy"` 與固有寬高；確認視窗使用 `popover="auto"` 呈現以自動鎖定背景
> - **B.** 首屏圖片加上 `fetchpriority="high"` 與固有寬高；確認視窗使用 `<dialog>` 搭配 `.showModal()` 開啟
> - **C.** 首屏圖片省略 `width` 與 `height` 以自適應螢幕；確認視窗使用 `<dialog>` 搭配 `.show()` 方法開啟
> - **D.** 首屏圖片加上 `loading="lazy"` 與 `fetchpriority="low"`；確認視窗使用 `<details open>` 呈現覆蓋畫面

* **參考解答**：**B**
* **解析**：首屏 LCP 影像必須以 `fetchpriority="high"` 提升載入順序，並提供固有 `width`/`height` 防止 CLS，切不可設定 `loading="lazy"`。需要阻斷背景互動與焦點陷阱的確認視窗屬模態對話框，須使用 `<dialog>` 並呼叫 `.showModal()`（`.show()` 與 `[popover]` 皆為非模態，不鎖定背景）。

---

### 🔍 課堂配對健檢與 Lab 02 實作延伸

請檢視下列 9 行常見的缺陷程式碼，練習逐一指出並修正 5 處語意、表單與效能問題：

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

| 缺陷編號 | 問題診斷 | 現代 HTML5 修正方案 |
| :--- | :--- | :--- |
| **1** | 首屏主圖缺 `alt`、缺寬高（引發 CLS），又誤加 `loading="lazy"` 拖慢 LCP。 | 補上描述性 `alt`、`width`/`height`，並改為 `fetchpriority="high"`。 |
| **2** | 缺乏語意地標，且頁面主標題跳級誤用 `<h4>`。 | 改用 `<header>` / `<main>` 並將主標題設為唯一 `<h1>`。 |
| **3** | 學號用 `type="number"` 會吃掉前導 0，且缺 `<label for>` 僅靠 `placeholder`。 | 改為 `type="text" inputmode="numeric" pattern="\d{7}"` 並配對顯式 `<label>`。 |
| **4** | `<div onclick>` 無法鍵盤聚焦且違反 CSP。 | 改為 `<button type="button" id="rules-btn">` 並以 `addEventListener` 綁定。 |
| **5** | 「儲存草稿」位於 `<form>` 內未指定 `type`，預設為 `submit`。 | 若非正式送出鈕，須顯式標記 `type="button"`（或主送出鈕明確標記 `type="submit"`）。 |

> 🚀 **動手實作**：請接著開啟 [Lab 02 語意化 HTML5 實作手冊](../../lab.html?file=LabDemo/u02_html/lab02_semantic_html.md) 與 [逢甲校園科技研討會互動 Demo](../../LabDemo/u02_html/demo/index.html)，實際在 Chrome DevTools 的 **Accessibility Tree** 驗證本章所學的所有地標、表單與原生互動元件！
