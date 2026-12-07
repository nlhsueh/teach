---
marp: true
theme: web-theme
_class: lead
paginate: true
html: true
header: '網頁程式設計 (Web) | Ch01 導論'
footer: '[nlh·teach](https://nlhsueh.github.io/teach/) · [網頁程式設計 (Web)](../../index.html) <span class="footer-nav-group"><a class="footer-ch-nav" href="slide02t_html.html" title="下一章：Ch02 HTML5" aria-label="下一章：Ch02 HTML5">›</a></span>'
---

# Ch01 現代網頁開發導論

### Introduction to Modern Web Development

逢甲大學 資訊工程學系 ｜ 薛念林 教授 (Prof. Nien-Lin Hsueh)

> 「理解瀏覽器如何解析標準、透過 HTTP 溝通並繪製像素，是駕馭一切現代前端框架與 AI 協作開發的根基。」

<!--
本章作為《網頁程式設計》課程的開篇總論，旨在建立全球資訊網（World Wide Web）運作的全棧心智模型。多數初學者常將網頁開發簡化為「拼湊標籤與套件」，忽略了底層開放標準（W3C、WHATWG、TC39）、網路協定（DNS、TLS、HTTP）與瀏覽器關鍵渲染路徑（Critical Rendering Path）之間的嚴密因果鏈。本章從 1989 年 CERN 提出超文本架構的歷史脈絡切入，系統性串聯 Client-Server 通訊、URL 與 HTTP 語意、瀏覽器雙樹建構與 Core Web Vitals 效能工程，並進一步界定 AI 輔助時代下，網頁工程師從「語法書寫者」轉型為「語意、無障礙與資安把關者」的核心專業職責。
-->

---
<!-- _class: outline-slide -->
<!-- header: '本章重點導讀 (Outline)' -->

## 本章重點導讀 (Outline)

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 🗺️ 核心章節與學習路徑

- [**1.1 全球資訊網的演進與開放標準**](#3)
  從 Web 1.0 到 Baseline 平台、W3C/WHATWG/TC39 與關注點分離
- [**1.2 網頁運作原理：Client-Server、DNS、URL 與 HTTP**](#6)
  輸入網址後的全流程、URL 六大元件、HTTP 封包與狀態碼家族
- [**1.3 現代瀏覽器內部：關鍵渲染路徑**](#11)
  DOM/CSSOM 雙樹建構、Layout/Paint/Composite 與 Core Web Vitals
- [**1.4 開發工作流、DevTools 與 AI 協作工程**](#14)
  現代開發環境、Chrome DevTools 五大面板與 AI 程式碼驗證紀律

</div>
<div class="card">

### 🎯 本章學習目標與課堂活動

- <strong>建立全鏈路架構觀</strong>：能完整追蹤從輸入網址、HTTP 交換到畫面繪製的每一個關鍵階段。
- <strong>精通協定與原生 API</strong>：能區分 HTTP 方法的安全性與冪等性，並以 <code>URL</code> / <code>URLSearchParams</code> 解析網址。
- <strong>診斷渲染與效能瓶頸</strong>：理解渲染阻塞、強制重排與 LCP / INP / CLS 三大核心體驗指標。
- <strong>課堂檢核與實作</strong>：
  - 隨堂測驗：[CCQ 1](#10) ｜ [CCQ 2](#17)
  - 雙人思辨：[壞掉網頁診斷討論](#18)
  - 實作演練：[Lab 01：DevTools 與 HTTP 實戰](#19)

</div>
</div>
</div>

<!--
本章結構依循「由宏觀生態到微觀底層、由理論原理到工具實證」的四段式教學設計。1.1 節釐清 Web 開放標準治理與三層關注點分離原則；1.2 節深入傳輸與應用層協定，建立正確的網路請求與狀態碼判讀能力；1.3 節揭開瀏覽器渲染引擎黑箱，連結程式碼寫法與真實效能指標（Core Web Vitals）；1.4 節則將上述知識落地於本地開發伺服器、Chrome DevTools 診斷工作流以及 AI 輔助開發的工程驗證規範。各小節超連結可直接跳轉至對應起始投影片，並於中段與後段穿插兩題概念核對問答（CCQ）與實作演練。
-->

---
<!-- header: '1.1 全球資訊網的演進與開放標準' -->

## 全球資訊網的誕生與世代演進

<div class="card-deck">
<div class="flow-strip">
  <div class="flow-node"><strong>1989 CERN</strong>Tim Berners-Lee 提出超文本架構</div>
  <div class="flow-arrow">➔</div>
  <div class="flow-node"><strong>Web 1.0 (1990s)</strong>靜態文件發布、單向唯讀瀏覽</div>
  <div class="flow-arrow">➔</div>
  <div class="flow-node"><strong>Web 2.0 (2000s)</strong>AJAX 非同步互動、UGC 與 SPA</div>
  <div class="flow-arrow">➔</div>
  <div class="flow-node"><strong>Modern Baseline</strong>原生 HTML5/CSS/JS、跨裝置與無障礙</div>
</div>
<div class="two-columns">
<div class="card">

### 🏛️ 1989 年奠定的三大核心基石

- <strong>URL (統一資源定位符)</strong>：賦予全球每一份資源唯一且可定址的識別位址。
- <strong>HTTP (超文本傳輸協定)</strong>：定義用戶端與伺服器之間輕量、無狀態的請求與回應對話規則。
- <strong>HTML (超文本標記語言)</strong>：以語意標籤描述文件結構，並透過超連結（Hyperlink）串接知識網路。

</div>
<div class="card">

### 🚀 現代 Baseline Web 的範式轉移

- <strong>原生能力大幅躍進</strong>：<code>&lt;dialog&gt;</code>、Popover、CSS Grid / <code>:has()</code>、<code>fetch()</code> 與 <code>URLSearchParams</code> 已成為瀏覽器原生標配。
- <strong>去臃腫化思維</strong>：過去需仰賴龐大第三方函式庫才能達成的版面與互動，今日優先以標準平台能力實作。
- <strong>多終端與普適存取</strong>：同一份語意程式碼須同時適配桌機、行動裝置、螢幕閱讀器與鍵盤操作。

</div>
</div>
</div>

<!--
1989 年英國電腦科學家 Tim Berners-Lee 在歐洲核子研究組織（CERN）撰寫《Information Management: A Proposal》，旨在解決跨研究團隊的文件共享難題，並於 1990 年底實作出全球第一個瀏覽器（WorldWideWeb）與網頁伺服器（CERN httpd）。其最關鍵的架構貢獻在於將「資源定址（URL）」、「傳輸協定（HTTP）」與「文件表示（HTML）」解耦，並於 1993 年由 CERN 宣布免授權金開放給全世界。Web 1.0 以伺服器端靜態 HTML 頁面為主；Web 2.0 在 XMLHttpRequest（AJAX）與高效能 JavaScript 引擎（如 V8）推動下，演進為可局部更新的互動式應用程式與單頁應用（SPA）；邁入 2020 年代後，各大瀏覽器引擎（Blink、Gecko、WebKit）加速收斂標準，推動「Baseline」現代網頁開發模式，強調善用瀏覽器原生標準能力以降低打包體積、提升穩定性與長期可維護性。
-->

---

## 開放標準組織與 Web Baseline 生態

<div class="card-deck">

| 標準組織 | 核心職責與治理範疇 | 代表性規範與標準 | 實務演進特色 |
| :--- | :--- | :--- | :--- |
| **W3C** | 全球資訊網聯盟，負責 CSS、無障礙與多媒體等 Web 標準 | CSS3/4 模組、WCAG 2.2、ARIA、SVG | 採模組化推薦標準（Recommendation）推進 |
| **WHATWG** | 由主流瀏覽器廠商組成的超文本應用技術工作群 | HTML Living Standard、DOM、Fetch、URL | 採「活標準」持續滾動更新，貼近瀏覽器實作 |
| **TC39** | Ecma 國際第 39 技術委員會，制定 JavaScript 語言規格 | ECMAScript (ES2015–ES2025+) | 採 Stage 0 ➔ Stage 4 四階段提案共識機制 |
| **IETF** | 網際網路工程任務組，負責底層網路與傳輸協定 | RFC 9110 (HTTP)、HTTP/2、HTTP/3、TLS 1.3 | 以 RFC 文件定義網際網路基礎通訊規約 |

<div class="callout">
<strong>💡 什麼是 Web Platform Baseline？</strong> 由 W3C WebDX 社群推動的跨瀏覽器相容指標：<strong>Newly Available</strong> 代表 Chrome、Edge、Firefox、Safari 最新穩定版皆已支援；<strong>Widely Available</strong> 代表所有主流瀏覽器已穩定支援滿 <strong>30 個月</strong>，可直接安心用於生產環境。
</div>
</div>

<!--
現代網頁之所以能在不同作業系統與瀏覽器上呈現一致行為，仰賴多個開放標準組織的分工協作。歷史上 W3C 與 WHATWG 曾於 2004 至 2019 年間分別維護 HTML 規格，最終雙方於 2019 年簽署合作協議，正式確立由 WHATWG 統一維護 HTML 與 DOM 的 Living Standard（活標準），而 W3C 則聚焦於 CSS 模組、無障礙指南（WCAG / WAI-ARIA）及各類 Web API。JavaScript 的語言核心則由 TC39 每年六月發布新版 ECMAScript（如 `structuredClone`、非破壞性陣列方法 `.toSorted()`、`Object.groupBy()` 等）。對工程師而言，判斷一項新語法能否直接上線的現代準則即為 Web Platform Baseline（由 MDN 與 Can I Use 同步標示）：Widely Available 功能無須引入 polyfill 即可安全採用，大幅降低技術債與跨瀏覽器除錯成本。
-->

---

## 關注點分離：HTML、CSS 與 JavaScript

<div class="card-deck">
<div class="three-columns">
<div class="card">

### 🦴 HTML：語意結構
<strong>Structure &amp; Meaning</strong>

- 定義文件的資訊階層與內容意義，而非外觀樣式。
- 善用語意地標：<code>&lt;header&gt;</code>、<code>&lt;nav&gt;</code>、<code>&lt;main&gt;</code>、<code>&lt;article&gt;</code>、<code>&lt;footer&gt;</code>。
- 為搜尋引擎（SEO）與螢幕閱讀器提供可解析的語意樹。

</div>
<div class="card">

### 🎨 CSS：視覺呈現
<strong>Presentation &amp; Layout</strong>

- 負責排版網格（Grid / Flexbox）、色彩系統、字體與響應式設計。
- 透過設計權杖（Custom Properties）與 <code>@layer</code> 管理樣式層級。
- 支援深淺色模式、動態狀態（<code>:has()</code>）與減少動態偏好。

</div>
<div class="card">

### ⚡ JavaScript：互動行為
<strong>Behavior &amp; State</strong>

- 處理使用者事件、表單邏輯、非同步 API 通訊與 DOM 狀態更新。
- 一律使用 <code>addEventListener()</code> 綁定事件，嚴禁在 HTML 寫 <code>onclick</code>。
- 透過變更 CSS 變數或屬性來驅動視覺，不直接硬寫複雜內聯樣式。

</div>
</div>
<div class="callout">
<strong>🛡️ 漸進增強原則 (Progressive Enhancement)</strong>：先以語意清晰的 HTML 確保核心資訊可讀，再疊加 CSS 強化版面與可讀性，最後以 JavaScript 增強互動體驗；即使腳本延遲或失效，頁面依然維持基本可用。
</div>
</div>

<!--
關注點分離（Separation of Concerns, SoC）是軟體工程的核心設計準則，在前端架構中具體體現為 HTML、CSS 與 JavaScript 三層職責的明確劃分。將結構、樣式與行為分離能帶來三大工程效益：第一，可維護性大幅提升，調整品牌視覺僅須修改 CSS Custom Properties 而無須更動 HTML 骨架；第二，效能與快取效率更佳，外部 CSS 與 JS 檔案可獨立被瀏覽器快取與平行下載；第三，無障礙性與強韌性提高，遵循漸進增強（Progressive Enhancement）的網頁在低頻寬、輔助科技或腳本錯誤情境下仍能保留核心內容。實務上應嚴格避免將靜態樣式寫入 HTML `style` 屬性，並杜絕內聯事件處理器（如 `onclick="..."`），因為內聯腳本不僅破壞職責邊界，更會與嚴格內容安全政策（CSP）產生衝突。
-->

---
<!-- header: '1.2 網頁運作原理：Client-Server、DNS、URL 與 HTTP' -->

## 輸入網址後發生了什麼事？Client-Server 全景

<div class="card-deck">
<div class="flow-strip">
  <div class="flow-node"><strong>1. DNS 解析</strong>網域名稱轉為 IP 位址</div>
  <div class="flow-arrow">➔</div>
  <div class="flow-node"><strong>2. TCP / TLS</strong>建立可靠加密通道</div>
  <div class="flow-arrow">➔</div>
  <div class="flow-node"><strong>3. HTTP 請求</strong>發送方法、路徑與標頭</div>
  <div class="flow-arrow">➔</div>
  <div class="flow-node"><strong>4. 伺服器處理</strong>路由驗證與組裝資料</div>
  <div class="flow-arrow">➔</div>
  <div class="flow-node"><strong>5. HTTP 回應</strong>回傳狀態碼與資源</div>
  <div class="flow-arrow">➔</div>
  <div class="flow-node"><strong>6. 瀏覽器渲染</strong>解析並繪製畫面</div>
</div>
<div class="two-columns">
<div class="card">

### 🔍 DNS 階層查詢與多層快取

- 瀏覽器依序檢查：<strong>瀏覽器快取 ➔ 作業系統快取 ➔ 路由器 ➔ ISP 遞迴解析器</strong>。
- 若皆未命中，則由根伺服器（Root）➔ 頂級域（<code>.tw</code> / <code>.com</code>）➔ 權威名稱伺服器取得目標 IPv4 / IPv6 位址。
- 透過 TTL（Time To Live）平衡解析延遲與位址更新彈性。

</div>
<div class="card">

### 🔒 TCP 三向交握與 HTTPS / TLS 1.3

- <strong>TCP (可靠傳輸)</strong>：以 SYN ➔ SYN-ACK ➔ ACK 建立連線，確保封包有序且不遺失（HTTP/3 則改用基於 UDP 的 QUIC）。
- <strong>TLS 1.3 (HTTPS)</strong>：驗證伺服器數位憑證並協商對稱加密金鑰，防止中間人攻擊（MITM）與竊聽。
- 現代瀏覽器多數強大 API（如定位、剪貼簿）僅允許在 HTTPS 或 <code>localhost</code> 安全上下文運作。

</div>
</div>
</div>

<!--
「當你在瀏覽器輸入網址並按下 Enter 後發生了什麼事？」是檢驗工程師網路與系統底層素養的經典問題。整個請求-回應生命週期橫跨多個網路分層：首先在應用層解析 URL 並透過 DNS（Domain Name System）將人類可讀的主機名稱轉換為 IP 位址；接著於傳輸層建立 TCP 三向交握連線，並在現代 HTTPS 架構中進行 TLS 1.3 握手（僅需 1-RTT 即可完成憑證驗證與密鑰交換），確保資料具備機密性、完整性與身份真實性。若雙方支援 HTTP/3，則透過 QUIC 協定將傳輸建立與加密握手合併於 UDP 之上，徹底消除 TCP 隊頭阻塞（Head-of-Line Blocking）問題。連線就緒後，瀏覽器才送出 HTTP Request，伺服器回傳 HTML 後，瀏覽器解析時又會針對 CSS、JS、圖片等子資源發起併發 HTTP 請求。
-->

---

## URL 結構剖析與現代原生 API

<div class="card-deck">
<div class="flow-strip">
  <div class="flow-node"><strong>Scheme</strong><code>https://</code></div>
  <div class="flow-node"><strong>Host</strong><code>api.fcu.edu.tw</code></div>
  <div class="flow-node"><strong>Port</strong><code>:443</code></div>
  <div class="flow-node"><strong>Path</strong><code>/courses/web</code></div>
  <div class="flow-node"><strong>Query</strong><code>?lang=zh&amp;unit=1</code></div>
  <div class="flow-node"><strong>Fragment</strong><code>#lab</code></div>
</div>
<div class="two-columns">
<div class="card">

### 🧭 各元件職責與關鍵特性

- <strong>Origin (同源定義)</strong>：由 <strong>Scheme + Host + Port</strong> 三者共同決定，是瀏覽器安全模型（CORS）的邊界。
- <strong>Default Port</strong>：<code>http</code> 預設 80、<code>https</code> 預設 443，省略時由瀏覽器自動補齊。
- <strong>Query String</strong>：以 <code>?</code> 開頭、<code>&amp;</code> 分隔鍵值對，會隨 HTTP 請求傳送至伺服器。
- <strong>Fragment (<code>#lab</code>)</strong>：僅供用戶端頁面錨點定位或前端路由使用，<strong>絕對不會傳送給伺服器</strong>。

</div>
<div class="card">

### 💻 現代原生解析：<code>URL</code> 與 <code>URLSearchParams</code>

```js
const url = new URL(
  'https://api.fcu.edu.tw/courses/web?lang=zh&unit=1#lab'
);

console.log(url.origin);   // "https://api.fcu.edu.tw"
console.log(url.pathname); // "/courses/web"
console.log(url.hash);     // "#lab"

// 安全讀取與修改查詢參數（禁用手寫 split('&')）
url.searchParams.get('unit');     // "1"
url.searchParams.set('unit', '2');
url.toString(); // 自動完成百分比編碼
```

</div>
</div>
</div>

<!--
統一資源定位符（URL）遵循 WHATWG URL Standard，將協定、伺服器位置、階層路徑、查詢參數與片段識別碼封裝為單一字串。其中兩個觀念在實務除錯與資安領域最為關鍵：第一是「同源（Same-Origin）」定義，只要 Scheme（如 http 與 https）、Host（如 example.com 與 api.example.com）或 Port（如 3000 與 8080）任一不同，即屬跨來源（Cross-Origin），須受 CORS 規則約束；第二是 Fragment（`#` 之後的字串），瀏覽器在構造 HTTP Request-Target 時會主動剝離 Fragment，因此伺服器端日誌與後端路由永遠看不到 `#` 後的內容。在 JavaScript 實務中，應一律使用瀏覽器原生 `new URL()` 與 `URLSearchParams` 解析與組裝網址，取代脆弱的手寫 `.split('&')` 與 `.split('=')`（手寫分割會截斷含 `=` 的 Base64 Token，且容易引發原型污染或編碼錯誤）。
-->

---

## HTTP 請求與回應封包結構

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 📤 HTTP Request（用戶端發送）

```http
GET /courses/web?unit=1 HTTP/1.1
Host: api.fcu.edu.tw
Accept: text/html, application/json
Accept-Language: zh-TW, en;q=0.9
User-Agent: Mozilla/5.0 ...
```

- <strong>請求行 (Request Line)</strong>：Method + Request Target + 協定版本。
- <strong>標頭 (Headers)</strong>：攜帶目標主機、可接受格式、語系與憑證（<code>Cookie</code> / <code>Authorization</code>）。
- <strong>主體 (Body)</strong>：<code>POST</code> / <code>PUT</code> 傳送表單或 JSON 資料（<code>GET</code> 通常無主體）。

</div>
<div class="card">

### 📥 HTTP Response（伺服器回傳）

```http
HTTP/1.1 200 OK
Content-Type: text/html; charset=utf-8
Cache-Control: max-age=3600
Content-Length: 1428

<!DOCTYPE html>
<html lang="zh-Hant">...</html>
```

- <strong>狀態行 (Status Line)</strong>：協定版本 + 3 位數狀態碼 + 狀態短語。
- <strong>標頭 (Headers)</strong>：宣告 MIME 類型（<code>Content-Type</code>）、快取策略、安全標頭（<code>CSP</code>）與 <code>Set-Cookie</code>。
- <strong>主體 (Body)</strong>：實際傳回的 HTML、CSS、JS、JSON 或二進位媒體檔案。

</div>
</div>
<div class="callout">
<strong>🔄 無狀態協定 (Stateless Protocol)</strong>：HTTP 伺服器預設不會記憶前一次請求的身分；登入狀態與購物車須透過 <strong>Cookie</strong>、<strong>Server Session</strong> 或 <strong>Bearer Token (JWT)</strong> 在每次請求標頭中主動附帶。
</div>
</div>

<!--
HTTP（Hypertext Transfer Protocol）是一種純文字語意清晰（於 HTTP/2 與 HTTP/3 轉為二進位幀傳送以提升壓縮與多工效率）的請求-回應協定。每一則 HTTP 訊息皆由起始行（Start Line）、若干組鍵值對標頭（Headers）、一行空白列（CRLF）以及選填的訊息主體（Message Body）組成。其中 `Content-Type` 標頭極為重要，瀏覽器依據其宣告的 MIME Type（如 `text/html; charset=utf-8`、`application/json`、`text/css`）決定如何解析回應位元組；若編碼宣告錯誤，中文字將出現亂碼。HTTP 的「無狀態性（Statelessness）」讓伺服器無須為海量連線長期保存記憶體上下文，易於水平擴展與導入快取代理，而跨請求狀態管理則委由 `Set-Cookie` / `Cookie` 標頭或 `Authorization` 權杖機制補齊。
-->

---

## HTTP 請求方法與狀態碼家族

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 🛠️ 常用 HTTP 請求方法 (Methods)

| 方法 | 核心語意 | 安全性 (Safe) | 冪等性 (Idempotent) |
| :--- | :--- | :---: | :---: |
| `GET` | 讀取資源，不應改變伺服器狀態 | ✅ 是 | ✅ 是 |
| `POST` | 新增資源或提交處理 | ❌ 否 | ❌ 否 |
| `PUT` | 完整取代指定位址之資源 | ❌ 否 | ✅ 是 |
| `PATCH` | 局部更新指定資源欄位 | ❌ 否 | ⚠️ 視實作 |
| `DELETE` | 刪除指定位址之資源 | ❌ 否 | ✅ 是 |

</div>
<div class="card">

### 🚦 HTTP 狀態碼五大分類 (Status Codes)

| 區間 | 類別意義 | 開發最常見代表狀態碼 |
| :--- | :--- | :--- |
| **1xx** | 資訊回應 | `101 Switching Protocols` (WebSocket) |
| **2xx** | 請求成功 | `200 OK`、`201 Created`、`204 No Content` |
| **3xx** | 重新導向 | `301 Moved Permanently`、`304 Not Modified` |
| **4xx** | 用戶端錯誤 | `400 Bad Request`、`401`、`403`、`404` |
| **5xx** | 伺服器錯誤 | `500 Internal Error`、`502`、`503` |

</div>
</div>
<div class="callout">
<strong>⚖️ 必考辨析</strong>：<strong>401 Unauthorized</strong> 是「尚未驗證身分（未登入）」；<strong>403 Forbidden</strong> 是「已驗證身分但權限不足」；<strong>冪等性 (Idempotent)</strong> 指同一請求重複執行 N 次與執行 1 次對伺服器最終狀態效果相同。
</div>
</div>

<!--
理解 HTTP 方法的「安全性（Safe）」與「冪等性（Idempotent）」是設計可靠 Web API 與處理網路重試機制的關鍵。Safe 方法（如 `GET`、`HEAD`）承諾不對伺服器資源產生副作用，因此搜尋引擎爬蟲與瀏覽器預載（Prefetch）可放心呼叫，絕不可用 `GET /delete?id=5` 來執行刪除動作。Idempotent 方法（如 `PUT`、`DELETE`）則保證網路逾時重送不會造成重複建單，反之 `POST` 非冪等，重複送出可能建立兩筆訂單（故實務常搭配 Idempotency-Key）。在狀態碼除錯層面，工程師必須精準歸責：4xx 代表問題出在請求端（格式錯 `400`、未登入 `401`、無權限 `403`、路徑不存在 `404`），而 5xx 代表伺服器端程式崩潰（`500`）或上游服務暫時不可用（`502`/`503`）；此外 `304 Not Modified` 則是瀏覽器快取驗證成功、節省頻寬的重要訊號。
-->

---
<!-- header: '1.2 隨堂測驗：CCQ 1' -->

## 概念核對問答 (CCQ 1)

<div class="ccq-columns">
<div class="ccq-text">

某使用者在瀏覽器網址列輸入 `https://shop.example.com/items?cat=books#reviews` 並按下 Enter，結果伺服器回傳了 HTTP 狀態碼 `404 Not Found`。下列關於此次網路通訊的敘述，何者最為正確？

- <strong>A.</strong> 瀏覽器會把包含 `#reviews` 的完整路徑送往伺服器，伺服器因找不到該段落錨點而回傳 `404`。
- <strong>B.</strong> 瀏覽器僅傳送 `/items?cat=books` 而不含 `#reviews`，且伺服器確認此請求資源並不存在。
- <strong>C.</strong> 回傳 `404` 代表伺服器端資料庫發生未預期的內部程式崩潰，與用戶端請求路徑完全無關。
- <strong>D.</strong> 因為網址採用 `https://` 加密傳輸，所以 `?cat=books` 查詢參數只留在本機而不送給伺服器。

</div>
<div class="ccq-logo">
<div class="ccq-badge-card">
<div class="ccq-badge-icon">🙋</div>
<strong>CCQ 1</strong><br>
URL 結構與<br>HTTP 狀態碼判讀<br>
<small>⏱️ 獨立思考 60 秒</small>
</div>
</div>
</div>

<!--
本題（CCQ 1）同時檢核學生對 URL Fragment 行為與 HTTP 狀態碼分類（4xx vs 5xx）的準確理解。依據 RFC 9110 與 WHATWG URL 規範，URL 中的 Fragment（`#reviews`）僅供用戶端文件定位使用，瀏覽器組裝 HTTP 請求時會自動去除 Fragment，只將 `/items?cat=books` 放入 Request-Target 送往伺服器（排除選項 A）。其次，HTTPS（TLS）保護的是傳輸通道本身，並非隱藏 Query String 不送往伺服器，查詢參數仍會於加密通道內送達後端處理（排除選項 D）。最後，`404 Not Found` 屬於 4xx 用戶端錯誤家族，表示伺服器已正常收到請求但找不到對應資源，而非代表伺服器內部程式崩潰（5xx 家族，排除選項 C）。故正確答案為 B。
-->

---
<!-- header: '1.3 現代瀏覽器內部：關鍵渲染路徑' -->

## 瀏覽器架構與關鍵渲染路徑 (CRP)

<div class="card-deck">
<div class="flow-strip">
  <div class="flow-node"><strong>HTML ➔ DOM</strong>解析標籤為文件物件樹</div>
  <div class="flow-arrow">+</div>
  <div class="flow-node"><strong>CSS ➔ CSSOM</strong>解析規則為樣式物件樹</div>
  <div class="flow-arrow">➔</div>
  <div class="flow-node"><strong>Render Tree</strong>結合可見節點與計算樣式</div>
  <div class="flow-arrow">➔</div>
  <div class="flow-node"><strong>Layout</strong>計算幾何寬高與座標</div>
  <div class="flow-arrow">➔</div>
  <div class="flow-node"><strong>Paint &amp; Composite</strong>柵格化與 GPU 合成</div>
</div>
<div class="two-columns">
<div class="card">

### 🌳 雙樹建構與 Render Tree 過濾

- <strong>DOM (Document Object Model)</strong>：由 HTML 位元組 ➔ 字元 ➔ Token ➔ 節點逐步建構，可漸進式解析。
- <strong>CSSOM (CSS Object Model)</strong>：受樣式階層覆蓋（Cascade）影響，須解析完所有關鍵 CSS 才能建構，屬於<strong>渲染阻塞資源</strong>。
- <strong>Render Tree</strong>：僅保留需視覺呈現的節點；<code>&lt;head&gt;</code>、<code>&lt;script&gt;</code> 與 <code>display: none</code> 節點會被排除（但 <code>visibility: hidden</code> 仍占空間故保留）。

</div>
<div class="card">

### 📐 Layout ➔ Paint ➔ Composite 三階段

- <strong>Layout (Reflow / 排版)</strong>：依視窗尺寸計算每個可見盒子的精確座標與寬高，計算成本最高。
- <strong>Paint (Repaint / 繪製)</strong>：將文字、色彩、邊框、陰影轉換為像素圖層指令。
- <strong>Composite (合成)</strong>：交由 GPU 將多個獨立圖層依疊放順序（<code>z-index</code>）高速合併輸出至螢幕。

</div>
</div>
</div>

<!--
關鍵渲染路徑（Critical Rendering Path, CRP）描述瀏覽器將接收到的 HTML、CSS 與 JavaScript 位元組轉換為螢幕上實際像素的完整管線。DOM 的建立是漸進的（HTML 串流解析器可邊下載邊建樹），但 CSS 具有由後覆蓋前的層疊特性，若在 CSSOM 未建構完成前就繪製畫面會導致無樣式內容閃爍（FOUC），因此外部 CSS 預設會阻塞初次渲染。DOM 與 CSSOM 合併成為 Render Tree 時，不可見元素（如 `display: none`）完全不會進入 Render Tree；反之 `visibility: hidden` 仍需保留其版面佔位，因此會進入 Render Tree 並參與 Layout。了解 Layout ➔ Paint ➔ Composite 的成本階梯極為重要：修改幾何屬性（如 `width`、`top`）會觸發完整 Layout ➔ Paint ➔ Composite；修改色彩僅觸發 Paint ➔ Composite；而修改 `transform` 與 `opacity` 則可跳過前兩者，直接於 GPU Composite 階段以 60/120fps 流暢執行。
-->

---

## 資源阻塞與渲染最佳化策略

<div class="card-deck">
<div class="two-columns">
<div class="card">

### ⏳ <code>&lt;script&gt;</code> 載入模式比較

| 寫法 | 下載時機 | 執行時機 | 是否阻塞 HTML 解析 |
| :--- | :--- | :--- | :---: |
| `<script src>` | 立即暫停下載 | 下載完立即執行 | ❌ 嚴重阻塞 |
| `<script async>` | 背景平行下載 | 下載完立即中斷執行 | ⚠️ 執行時短暫阻塞 |
| `<script defer>` | 背景平行下載 | HTML 解析完成後依序執行 | ✅ 不阻塞 (推薦) |
| `<script type="module">` | 背景平行下載 | 預設等同 `defer` 行為 | ✅ 不阻塞 (現代首選) |

</div>
<div class="card">

### ⚡ 避開兩大常見渲染效能地雷

- <strong>避免過大 CSS 阻塞首屏</strong>：僅在 <code>&lt;head&gt;</code> 載入必要樣式，避免引入未使用的巨型樣式庫。
- <strong>避免強制同步排版 (Layout Thrashing)</strong>：切忌在迴圈中交替「寫入樣式」與「讀取 <code>offsetHeight</code>」，以免強迫瀏覽器反覆重新計算 Layout。
- <strong>動畫首選合成層屬性</strong>：製作位移、縮放與淡入淡出時，優先使用 <code>transform</code> 與 <code>opacity</code>，避開頻繁改動 <code>top</code> / <code>left</code> / <code>width</code>。

</div>
</div>
<div class="callout">
<strong>📌 現代腳本引入黃金法則</strong>：將 <code>&lt;script src="app.js" defer&gt;&lt;/script&gt;</code> 或 <code>&lt;script type="module" src="app.js"&gt;&lt;/script&gt;</code> 放置於 <code>&lt;head&gt;</code> 中，讓瀏覽器預掃描器盡早平行下載，且不阻礙 DOM 解析。
</div>
</div>

<!--
在傳統網頁開發中，將無屬性的 `<script>` 放在 `<head>` 會導致致命的解析阻塞（Parser Blocking）：HTML 解析器一遇到同步腳本標籤就必須停下來等待網路下載與 JS 執行，而且若此時 CSSOM 尚未建構完畢，JS 引擎還會先等待 CSSOM 完成（因為腳本可能查詢計算樣式），造成嚴重的白屏延遲。現代標準提供 `defer` 與原生 ES Modules（`type="module"`）徹底解決此問題：兩者皆允許背景平行下載，且保證於 HTML 完整解析為 DOM 後、觸發 `DOMContentLoaded` 事件前，嚴格依照文件出現順序執行。至於 `async` 則因下載完畢立即插隊執行且不保證順序，僅適合獨立無相依性的第三方分析腳本。動畫設計方面，利用瀏覽器主執行緒與合成器執行緒分離的架構，將視覺動態限縮於 `transform` 與 `opacity`，即可大幅減少卡頓掉幀。
-->

---

## 為什麼效能重要？Core Web Vitals 核心指標

<div class="card-deck">
<div class="three-columns">
<div class="card">

### 🖼️ LCP (載入效能)
<strong>Largest Contentful Paint</strong>

- <strong>衡量目標</strong>：視窗內最大主視覺（圖片或標題區塊）完成繪製的時間。
- <strong>優良門檻</strong>：<strong>≤ 2.5 秒</strong>。
- <strong>關鍵優化</strong>：為主視覺圖加上 <code>fetchpriority="high"</code>，切勿對首屏圖套用 <code>loading="lazy"</code>。

</div>
<div class="card">

### 👆 INP (互動回應)
<strong>Interaction to Next Paint</strong>

- <strong>衡量目標</strong>：使用者點擊、按鍵後，瀏覽器畫出下一個視覺回饋幀的延遲。
- <strong>優良門檻</strong>：<strong>≤ 200 毫秒</strong>。
- <strong>關鍵優化</strong>：避免主執行緒執行超過 50ms 的長任務（Long Tasks），拆解繁重 JS 運算。

</div>
<div class="card">

### 🧱 CLS (視覺穩定)
<strong>Cumulative Layout Shift</strong>

- <strong>衡量目標</strong>：頁面載入期間，畫面元素意外跳動造成誤觸的累積位移分數。
- <strong>優良門檻</strong>：<strong>≤ 0.1</strong>。
- <strong>關鍵優化</strong>：所有 <code>&lt;img&gt;</code> 與 <code>&lt;video&gt;</code> 皆須明定 <code>width</code> 與 <code>height</code> 預留長寬比空間。

</div>
</div>
<div class="callout">
<strong>📈 效能即使用者體驗 (UX)</strong>：Google Core Web Vitals 以真實使用者第 75 百分位（p75）數據為準，直接影響轉換率、留存率與搜尋引擎排名；效能優化應從 Ch01 寫下第一行 HTML 開始內建，而非事後補救。
</div>
</div>

<!--
Core Web Vitals（CWV）是 Google 針對真實使用者體驗（Real User Monitoring, RUM）定義的三大核心指標，分別對應「載入速度」、「互動流暢度」與「視覺穩定性」。LCP 聚焦於使用者感知到主要內容出現的時刻，因此延遲載入（`loading="lazy"`）若誤用於首屏 Hero 圖片反而會惡化 LCP，正確做法是搭配 `fetchpriority="high"` 與現代影像格式（WebP / AVIF）。INP 已於 2024 年正式取代舊有的 FID（First Input Delay），改為評估整個瀏覽生命週期中所有互動的最差代表延遲，這要求開發者不可用龐大的同步腳本霸佔主執行緒。CLS 則量化了「正要點擊按鈕，上方突然插入廣告或未設尺寸圖片導致按錯」的惱人體驗；只要在 HTML 明確標註媒體的 `width` / `height` 屬性，瀏覽器就能在圖片尚未下載前即透過固有長寬比預留版面，將 CLS 壓低至趨近於 0。
-->

---
<!-- header: '1.4 開發工作流、DevTools 與 AI 協作工程' -->

## 現代前端開發環境與即時預覽工作流

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 🧰 標準現代工具鏈

- <strong>程式碼編輯器 / IDE</strong>：VS Code 或 Antigravity，搭配程式碼格式化（Prettier）、語法檢查（ESLint）與 Live Preview 外掛。
- <strong>版本控制 (Git)</strong>：從第一份作業即養成小步提交（Commit）與分支實驗習慣。
- <strong>本地 HTTP 開發伺服器</strong>：透過 Live Server 外掛、<code>python3 -m http.server</code> 或 <code>npx serve</code> 於 <code>http://localhost</code> 預覽。

</div>
<div class="card">

### ⚠️ 為什麼不要只雙擊 HTML（<code>file://</code>）？

- <strong>ES Modules 被封鎖</strong>：基於安全政策，瀏覽器會因 CORS 錯誤拒絕在 <code>file://</code> 下載入 <code>&lt;script type="module"&gt;</code>。
- <strong><code>fetch()</code> 與安全 API 受限</strong>：讀取本地 JSON、Service Worker 與部分現代 API 必須運行在 <code>http://localhost</code> 或 HTTPS。
- <strong>路徑解析失真</strong>：以 <code>/</code> 開頭的根相對路徑在 <code>file://</code> 下會指向作業系統磁碟根目錄，與部署後的伺服器環境不符。

</div>
</div>
<div class="callout">
<strong>✅ 本課程實習標準動作</strong>：開發與測試靜態網頁時，一律啟動本地 HTTP 伺服器並以 <code>http://localhost:PORT</code> 開啟，確保開發環境與真實線上網站行為完全一致。
</div>
</div>

<!--
建立貼近生產環境的本地開發工作流是初學者跨過環境陷阱的第一步。許多新手習慣直接於檔案總管雙擊 `index.html`，讓瀏覽器以 `file://` 協定開啟檔案。然而在現代瀏覽器安全架構下，每個本地檔案的 Origin 都被視為不透明的 `null`，導致同目錄下的 ES Module 匯入（`import`）或 `fetch('./data.json')` 全數觸發 CORS 阻擋。此外，瀏覽器僅將 `https://` 與 `http://localhost`（及 `127.0.0.1`）視為安全上下文（Secure Context），因此許多新世代 Web API 無法在 `file://` 執行。透過編輯器外掛（如 Live Server）或單行指令啟動輕量本地伺服器，不僅能享有存檔自動重整（Live Reload）的高效率，更能在 Chrome DevTools 的 Network 面板中觀察到真實的 HTTP 請求標頭與狀態碼。
-->

---

## Chrome DevTools 五大必備診斷面板

<div class="card-deck">

| 面板名稱 | 核心診斷功能 | 日常最常見除錯情境 | 實用快捷與技巧 |
| :--- | :--- | :--- | :--- |
| **Elements** | 即時檢視與編輯 DOM 樹、CSS 套用與 Box Model | 樣式未生效、優先權衝突、版面寬高溢位 | `Cmd/Ctrl + Shift + C` 選取元素；於 Console 以 `$0` 存取選中節點 |
| **Console** | 顯示 JS 錯誤堆疊、執行即時運算式與日誌 | `TypeError`、DOM 選取回傳 `null`、觀察資料結構 | 善用 `console.table()`、`console.group()` 結構化輸出 |
| **Network** | 攔截並分析所有 HTTP 請求、標頭、狀態碼與瀑布流 | API 回傳 `404`/`500`、圖片破圖、CORS 失敗、載入緩慢 | 勾選 `Disable cache`、以 `Fetch/XHR` 篩選並模擬慢速 3G |
| **Sources** | 檢視原始碼、設定斷點（Breakpoint）單步追蹤 | 非同步流程變數值異常、條件分支未如預期觸發 | 條件斷點（Conditional Breakpoint）與 Watch 監視變數 |
| **Lighthouse** | 自動化檢測效能（CWV）、無障礙、最佳實務與 SEO | 檢查缺少 `alt`、對比度不足、未設圖片尺寸造成 CLS | 以無痕模式執行評測，避免瀏覽器外掛干擾分數 |

<div class="callout">
<strong>🔬 工程除錯黃金鐵律</strong>：遇到頁面異常時，<strong>先開 Network 與 Console 蒐集證據，再動手修改程式碼</strong>；絕不憑空猜測或盲目重寫。
</div>
</div>

<!--
Chrome DevTools（以及 Firefox / Safari 開發者工具）是網頁工程師的顯微鏡與示波器，其重要性等同於系統工程師的除錯器與封包分析儀。本表彙整課程最頻繁使用的五大面板：Elements 面板能清楚呈現 CSS Cascade 的覆蓋結果（被劃掉的規則代表優先權較低或無效）與即時 Computed 值；Console 除了看紅字報錯，更支援直接在頁面上下文呼叫 `$0` 操作當前選取的 DOM 節點；Network 面板則是驗證 1.2 節所有 HTTP 知識的最佳實證場域，可逐一檢視 Request Headers、Response Status、Timing（DNS、TLS、TTFB、Content Download）與快取狀態；Sources 提供精確的中斷點除錯取代滿地 `console.log`；而 Lighthouse 則提供客觀的 Core Web Vitals 與 WCAG 無障礙稽核報告。
-->

---

## AI 時代的網頁工程師：從手寫到驗證把關

<div class="card-deck">
<div class="two-columns">
<div class="card">

### ⚠️ 盲目複製 AI 程式碼的四大風險

- <strong>過時語法與「Div 湯」</strong>：AI 訓練語料含大量舊網頁，常產出 <code>&lt;div onclick="..."&gt;</code>、全域 <code>*</code> 重置或手動 <code>split('&amp;')</code> 解析網址。
- <strong>無障礙嚴重缺漏</strong>：漏寫表單 <code>&lt;label&gt;</code>、缺少鍵盤焦點樣式，或僅用紅綠顏色區分錯誤狀態。
- <strong>資安漏洞風險</strong>：直接把使用者輸入塞進 <code>innerHTML</code>，開啟跨站腳本攻擊（XSS）大門。
- <strong>過度引入套件</strong>：為了一個原生 <code>&lt;dialog&gt;</code> 或 <code>&lt;details&gt;</code> 就能完成的功能，引入數百 KB 第三方框架。

</div>
<div class="card">

### ✅ 現代工程師的四大驗證清單

- <strong>1. 語意驗證 (Semantics)</strong>：按鈕用 <code>&lt;button&gt;</code>、導覽用 <code>&lt;a&gt;</code>、版面具清晰地標與單一 <code>&lt;h1&gt;</code>。
- <strong>2. 無障礙驗證 (Accessibility)</strong>：只用 <code>Tab</code> / <code>Enter</code> / <code>Esc</code> 能否完整操作？對比度與螢幕閱讀器標籤是否到位？
- <strong>3. 資安驗證 (Security)</strong>：動態文字一律用 <code>textContent</code> 與 <code>replaceChildren()</code>，杜絕未消毒的 <code>innerHTML</code>。
- <strong>4. 標準驗證 (Modern Baseline)</strong>：優先採用原生 HTML/CSS/JS 平台標準，於 DevTools 驗證零報錯與優良 CWV。

</div>
</div>
<div class="callout callout-warn">
<strong>🧭 本課程核心態度</strong>：AI 可以當你的高效副駕駛，但<strong>你必須是具備底層知識與審查能力的機長</strong>；任何你無法解釋運作原理的程式碼，都不應放進你的專案。
</div>
</div>

<!--
在生成式 AI 高度普及的開發環境下，撰寫基礎樣板程式碼的邊際成本已趨近於零，然而網頁工程的核心價值並未消失，而是明確轉向「架構設計、需求轉譯、品質驗證與風險治理」。大型語言模型受限於歷史網路語料的統計分布，往往偏好輸出多年前的過時模式（例如大量濫用無語意 `<div>`、內聯 `onclick`、不安全的 `innerHTML` 字串拼接，或忽略鍵盤與螢幕閱讀器體驗）。因此，具備紮實的 Web 標準素養正是區分「提示詞搬運工」與「專業網頁工程師」的分水嶺：唯有理解 DOM 安全模型、無障礙規範、HTTP 契約與瀏覽器渲染管線，才能有效指導 AI、精準審查產出，並對最終上線產品的可靠性負起全責。
-->

---
<!-- header: '1.3–1.4 隨堂測驗：CCQ 2' -->

## 概念核對問答 (CCQ 2)

<div class="ccq-columns">
<div class="ccq-text">

某團隊在 `<head>` 放入一支未加 `defer` 或 `async` 的大型 `<script src="app.js"></script>`，且在頁面動畫中每幀不斷修改橫幅元素的 CSS `top` 屬性。此做法對瀏覽器關鍵渲染路徑會造成何種直接影響？

- <strong>A.</strong> HTML 解析會暫停等待該腳本下載與執行，且修改 `top` 會每幀反覆觸發高成本的 Layout 重排。
- <strong>B.</strong> 瀏覽器會自動將該腳本移至頁面底部平行載入，且修改 `top` 可跳過 Layout 直接由 GPU 合成。
- <strong>C.</strong> CSSOM 會在該腳本執行完畢後才開始下載，且修改 `top` 僅會觸發色彩 Paint 而不影響幾何排版。
- <strong>D.</strong> 該腳本會改以 `file://` 模式在本機背景執行，且修改 `top` 僅會改變 DOM 結構而不更新畫面。

</div>
<div class="ccq-logo">
<div class="ccq-badge-card">
<div class="ccq-badge-icon">🙋</div>
<strong>CCQ 2</strong><br>
關鍵渲染路徑與<br>效能最佳化判讀<br>
<small>⏱️ 獨立思考 60 秒</small>
</div>
</div>
</div>

<!--
本題（CCQ 2）綜合檢驗學生對 1.3 節「腳本阻塞機制」與「Layout / Paint / Composite 渲染成本」的掌握度。首先，未加 `defer` 或 `async` 的傳統 `<script src="...">` 屬於同步解析阻塞資源，瀏覽器 HTML 解析器遇到它時必須立即暫停建構 DOM，直到腳本下載並執行完畢（排除選項 B 與 D）；且瀏覽器預掃描器會平行抓取 CSS 而非等腳本執行後才下載（排除選項 C）。其次，CSS 的 `top` 屬於幾何位置屬性，每幀修改都會迫使瀏覽器重新計算受影響節點的位置與幾何關係（Layout / Reflow），再進行 Paint 與 Composite，造成嚴重掉幀；若改用 `transform: translateY(...)` 則可完全跳過 Layout 與 Paint，直接由 GPU 合成。故正確答案為 A。
-->

---
<!-- header: '課堂討論：雙人思辨' -->

## 雙人思辨討論：診斷一個「壞掉的電商網頁」

<div class="discussion-columns">
<div class="discussion-text">

<strong>情境描述</strong>：一位使用者開啟某購物網站商品頁時，同時遇到以下三個異常現象。請與身旁同學討論 <strong>3 分鐘</strong>，為每個症狀指出「優先打開哪一個 DevTools 面板」以及「最可能的底層原因」：

1. <strong>商品清單一片空白</strong>，但頁首與頁尾正常顯示。
2. <strong>主視覺橫幅載入後</strong>，下方「加入購物車」按鈕突然往下跳動導致按錯。
3. <strong>點擊「加入購物車」按鈕</strong>毫無反應，畫面上沒有任何提示訊息。

<br>
<strong>💡 討論引導</strong>：試著將三個現象分別對應到 <strong>HTTP 狀態碼 / CORS</strong>、<strong>Core Web Vitals (CLS)</strong> 與 <strong>JS 事件 / Console 錯誤</strong>。

</div>
<div class="discussion-logo">
<div class="ccq-badge-card">
<div class="ccq-badge-icon">💬</div>
<strong>Pair Discussion</strong><br>
限時 3 分鐘<br>
<small>先找證據，再下診斷</small>
</div>
</div>
</div>

<!--
此雙人思辨活動將本章抽象的網路協定、渲染指標與 DevTools 工具串聯為真實的工程除錯推理練習。教師引導收斂時可點出三項標準診斷路徑：（1）商品清單空白但骨架正常，表示 HTML 本身載入成功（200 OK），問題極可能出在非同步抓取商品 API 失敗，應先開啟 **Network** 面板篩選 `Fetch/XHR`，檢查是否出現 `404`、`401`、`500` 或跨域 CORS 阻擋；（2）按鈕突然下移屬於典型的視覺不穩定（**CLS 指標惡化**），應透過 **Elements** 面板與 **Lighthouse** 檢查主視覺 `<img>` 是否遺漏明確的 `width` / `height` 或 `aspect-ratio` 空間預留；（3）點擊按鈕無反應，應先開啟 **Console** 檢查是否有 `TypeError` 或事件監聽未綁定，再至 **Elements > Event Listeners** 與 **Network** 確認點擊是否成功發出 `POST` 請求。
-->

---
<!-- header: 'Lab 01 實作預告' -->

## Lab 01：DevTools 與 HTTP 實戰演練

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 🛠️ 本次實習四項任務

1. <strong>啟動本地伺服器</strong>：透過 Live Server 或 Python 啟動 <code>http://localhost</code>，開啟互動演練場。
2. <strong>解剖真實 URL</strong>：在演練場輸入含 Query 與 Fragment 的網址，觀察 <code>URLSearchParams</code> 如何即時拆解與修改參數。
3. <strong>觀測 HTTP 狀態碼</strong>：操作狀態碼模擬器並觸發真實 <code>fetch()</code> 200 / 404 請求，於 DevTools <strong>Network</strong> 面板比對 Request/Response 標頭。
4. <strong>即時檢查 DOM 與 Console</strong>：調整視窗寬度觀察 Viewport 數值，透過 <strong>Elements</strong> 與 <strong>Console</strong> 驗證動態節點更新。

</div>
<div class="card">

### 🔗 實習手冊與互動演練場

- [📖 開啟 Lab 01 實習手冊 (`lab01_devtools_http.md`)](../../lab.html?file=LabDemo/u01_intro/lab01_devtools_http.md)
- [🧪 啟動 Web &amp; Browser Anatomy Playground (`demo/index.html`)](../../LabDemo/u01_intro/demo/index.html)

### ✅ 課後自我檢核標準

- 能於 Network 面板截圖指出 `Status Code`、`Content-Type` 與 `Request URL`（確認無 `#fragment`）。
- 能在 Console 使用 `$0` 讀取選取元素，並解釋 `file://` 與 `http://localhost` 的關鍵差異。

</div>
</div>
</div>

<!--
Lab 01 搭配本課程專屬設計的互動教材「Web & Browser Anatomy Playground」，完全遵循現代原生網頁標準（語意 HTML5、CSS Custom Properties 與 Cascade Layers、`addEventListener`、`new URL()`、`URLSearchParams` 與 `replaceChildren()`），無任何外部框架依賴。學生可先透過演練場直覺操作 URL 拆解、模擬六種常見 HTTP 狀態碼（200/301/400/401/404/500），並進一步按下真實網路測試按鈕，在 Chrome DevTools 的 Network 與 Console 面板親眼驗證封包交換與 DOM 節點變化，將 Ch01 投影片中的協定與渲染理論轉化為立即可用的除錯肌肉記憶。
-->

---
<!-- header: '參考解答與本章總結' -->

## 參考解答與本章重點回顧

<div class="card-deck">
<div class="two-columns">
<div class="card">

### ✔️ 隨堂測驗參考解答

- <strong>CCQ 1 答案：B</strong>
  - URL 的 <code>#reviews</code> Fragment 僅供瀏覽器本地定位，<strong>不會送往伺服器</strong>；而 <code>404 Not Found</code> 屬 4xx 家族，代表伺服器確認請求路徑對應的資源不存在。
- <strong>CCQ 2 答案：A</strong>
  - 未加 <code>defer</code> / <code>async</code> 的 <code>&lt;script&gt;</code> 會阻塞 HTML 解析；且每幀改動幾何屬性 <code>top</code> 會反覆觸發 <strong>Layout ➔ Paint ➔ Composite</strong>，應改用 <code>transform</code> 交由 GPU 合成。

</div>
<div class="card">

### 🧭 Ch01 核心心智模型與下章預告

- <strong>開放標準與分層</strong>：W3C / WHATWG / TC39 構築 Baseline 平台；HTML 管結構、CSS 管視覺、JS 管行為。
- <strong>網路通訊全貌</strong>：DNS ➔ TCP/TLS ➔ HTTP Request/Response（無狀態 + 語意方法與狀態碼）。
- <strong>瀏覽器渲染與除錯</strong>：掌握 CRP 管線、Core Web Vitals，並以 DevTools 證據驗證 AI 產出。
- <strong>下一章預告 (Ch02)</strong>：深入 <strong>HTML5 語意架構、表單與無障礙網頁設計</strong>。

</div>
</div>
</div>

<!--
本章最後統整兩題 CCQ 的關鍵解題邏輯，並將 Ch01 四大主軸收束為一條連貫的現代網頁工程思維鏈：先尊重開放標準與關注點分離，再理解網路層 HTTP 對話契約，進而以瀏覽器關鍵渲染路徑與 Core Web Vitals 作為效能判準，最終落實於 Chrome DevTools 實證除錯與 AI 程式碼審查。具備此全景藍圖後，下一章（Ch02）將正式進入三層基石的第一層——HTML5 語意標記、現代原生表單控制項與無障礙設計（Accessibility），開始親手打造結構嚴謹且對所有人友善的網頁文件。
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
