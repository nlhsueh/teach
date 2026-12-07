# Ch01 現代網頁開發導論

Chapter 01: Introduction to Modern Web Development

**授課教師**：逢甲大學 資訊工程學系 薛念林 教授 (Prof. Nien-Lin Hsueh)

> 💡 理解瀏覽器如何解析開放標準、透過 HTTP 協定溝通，並在毫秒之間將程式碼繪製為螢幕像素，是駕馭一切現代前端框架與 AI 協作開發的根本內功。

---

## 📌 本章目錄與重點導讀 (Table of Contents & Highlights)

本章作為《網頁程式設計》課程的起點，將建立一套貫穿「開放標準 ➔ 網路協定 ➔ 瀏覽器渲染 ➔ 開發與驗證工作流」的全棧心智模型：

| 章節單元 | 核心學習重點 (Key Takeaways) |
| :--- | :--- |
| **[1.1 全球資訊網的演進與開放標準](#11-全球資訊網的演進與開放標準)** | 從 1989 年 Tim Berners-Lee 提出超文本架構出發，歷經 Web 1.0、Web 2.0 到現代 Baseline Web；釐清 W3C、WHATWG、TC39、IETF 分工與三層關注點分離。 |
| **[1.2 網頁運作原理：Client-Server、DNS、URL 與 HTTP](#12-網頁運作原理client-serverdnsurl-與-http)** | 完整追蹤輸入網址後的六大階段；剖析 URL 六大元件與 `URLSearchParams`；解析 HTTP 封包結構、方法安全性／冪等性與狀態碼家族。 |
| **[1.3 現代瀏覽器內部：關鍵渲染路徑與效能指標](#13-現代瀏覽器內部關鍵渲染路徑與效能指標)** | 深入 DOM 與 CSSOM 雙樹建構、Render Tree 過濾、Layout ➔ Paint ➔ Composite 成本階梯、`<script defer>` 與 Core Web Vitals (LCP / INP / CLS)。 |
| **[1.4 開發工作流、DevTools 與 AI 協作工程](#14-開發工作流devtools-與-ai-協作工程)** | 建立本地 HTTP 開發伺服器習慣、精通 Chrome DevTools 五大診斷面板，並確立 AI 時代的語意、無障礙與資安驗證紀律。 |
| **[1.5 概念核對問答 (CCQ) 與實作預告](#15-概念核對問答-ccq-與實作預告)** | 透過兩題課堂隨堂測驗檢核核心觀念，並銜接 Lab 01 互動演練場實作。 |

---

## 1.1 全球資訊網的演進與開放標準

### 1.1.1 從 1989 CERN 到 Modern Baseline Web

1989 年，英國電腦科學家 Tim Berners-Lee 在歐洲核子研究組織（CERN）發表《Information Management: A Proposal》，旨在解決跨研究機構的文件共享與索引難題。他於 1990 年底寫出世上第一個網頁瀏覽器（WorldWideWeb）與網頁伺服器（CERN httpd），並於 1993 年由 CERN 宣布將這套技術免授權金開放給全人類使用。

其最深遠的架構貢獻，在於將全球資訊網解耦為三大核心基石：

1. **URL (Uniform Resource Locator)**：提供全球唯一且具階層結構的資源定址方式。
2. **HTTP (Hypertext Transfer Protocol)**：定義用戶端與伺服器間輕量、無狀態的請求與回應對話規則。
3. **HTML (HyperText Markup Language)**：以開放、跨平台的標記語法描述文件結構，並透過超連結串聯資訊。

過去三十餘年間，Web 平台歷經四個主要演進階段：

| 演進階段 | 時代背景 | 核心架構與技術特徵 |
| :--- | :--- | :--- |
| **起源期** | 1989–1993 | CERN 提出超文本概念，確立 URL、HTTP/0.9 與 HTML 基本雛型 |
| **Web 1.0** | 1990 年代 | 以伺服器回傳靜態 HTML 頁面為主，屬單向「唯讀（Read-Only）」資訊發布 |
| **Web 2.0** | 2000–2010s | AJAX（`XMLHttpRequest`）與高效能 JS 引擎興起，走向非同步互動、UGC 與單頁應用（SPA） |
| **Modern Baseline** | 2020s 至今 | 主流瀏覽器引擎高度收斂，原生支援 `<dialog>`、CSS Grid、`:has()`、`fetch()` 等現代標準 |

現代網頁開發不再需要為了基本排版、彈窗或日期查詢而引入數百 KB 的舊式相容函式庫，而是回歸**原生標準優先（Platform-First）**，追求更低的打包體積、更高的執行效能與更長期的可維護性。

---

### 1.1.2 開放標準組織與 Web Platform Baseline

網頁技術之所以沒有被單一商業公司壟斷，全賴多個獨立標準組織的長期分工：

| 標準組織 | 全稱與定位 | 主要維護標準 | 治理與發布模式 |
| :--- | :--- | :--- | :--- |
| **W3C** | World Wide Web Consortium | CSS3/4 模組、WCAG 2.2、WAI-ARIA、SVG | 模組化工作草案 ➔ 正式推薦標準 |
| **WHATWG** | Web Hypertext Application Technology Working Group | HTML Living Standard、DOM、Fetch、URL | 隨瀏覽器實作持續演進之「活標準」 |
| **TC39** | Ecma Technical Committee 39 | ECMAScript（ES2015–ES2025+） | Stage 0 ➔ Stage 4 共識提案，每年 6 月定版 |
| **IETF** | Internet Engineering Task Force | RFC 9110 (HTTP)、HTTP/2、HTTP/3、TLS 1.3 | 以公開 RFC 規格定義底層網路協定 |

在工程實務上，判斷一項新語法能否安全導入正式專案的現代指標稱為 **Web Platform Baseline**（由 W3C WebDX 社群維護，整合於 MDN 與 Can I Use）：

- **Newly Available**：代表 Chrome、Edge、Firefox、Safari 四大瀏覽器核心的最新穩定版本皆已完整支援。
- **Widely Available**：代表所有主流瀏覽器已穩定支援該功能滿 **30 個月** 以上，實務上可視為免 polyfill、可安全上線的基準能力。

---

### 1.1.3 關注點分離 (Separation of Concerns) 與漸進增強

現代前端工程將網頁清楚劃分為三個互不越界的技術層級：

| 層級 | 技術 | 職責定位 | 現代工程最佳實務 |
| :--- | :--- | :--- | :--- |
| **結構層** | HTML5 | 定義內容語意與文件階層 | 使用 `<header>`、`<nav>`、`<main>`、`<article>`、`<footer>`；按鈕用 `<button>`、導覽用 `<a>` |
| **表現層** | CSS | 控制版面配置、視覺與響應式設計 | 使用 `:root` Custom Properties 設計權杖與 `@layer` 管理層疊；避免全域 `*` 重置 |
| **行為層** | JavaScript | 處理互動事件、非同步通訊與狀態 | 一律使用 `addEventListener()` 註冊事件；嚴禁於 HTML 寫內聯 `onclick` 或靜態內聯樣式 |

搭配 **漸進增強（Progressive Enhancement）** 設計哲學：先以語意嚴謹的 HTML 確保核心內容與表單在任何環境皆可存取，再以 CSS 呈現優雅的視覺排版，最後以 JavaScript 賦予流暢的動態互動體驗。

---

## 1.2 網頁運作原理：Client-Server、DNS、URL 與 HTTP

### 1.2.1 輸入網址後發生了什麼事？

當使用者在瀏覽器網址列輸入 `https://api.fcu.edu.tw/courses/web` 並按下 Enter，系統依序完成六大階段：

1. **DNS 名稱解析**：依序查詢瀏覽器快取 ➔ 作業系統快取 ➔ 路由器 ➔ ISP 遞迴解析器；若皆未命中，則由根伺服器（Root）➔ 頂級域（`.tw`）➔ 權威名稱伺服器取得目標 IP 位址（受 TTL 控制存活時間）。
2. **建立可靠與加密連線**：透過 TCP 三向交握（SYN ➔ SYN-ACK ➔ ACK）建立連線，並於 HTTPS 下執行 **TLS 1.3 握手**驗證數位憑證與協商對稱加密金鑰（若雙方支援 HTTP/3，則透過基於 UDP 的 QUIC 合併傳輸與加密握手，消除隊頭阻塞）。
3. **發送 HTTP Request**：瀏覽器依循協定組裝請求行、標頭與選填主體並送往伺服器。
4. **伺服器處理請求**：後端路由分派、驗證憑證、查詢資料庫並組裝回應內容。
5. **回傳 HTTP Response**：伺服器傳回狀態碼、回應標頭（如 `Content-Type`）與實際檔案內容。
6. **瀏覽器解析與渲染**：瀏覽器解析 HTML，遇見外部 CSS、JS、圖片時再發起併發請求，最終完成畫面繪製。

---

### 1.2.2 URL 結構剖析與現代原生 API

以 `https://api.fcu.edu.tw:443/courses/web?lang=zh&unit=1#lab` 為例，URL 由六大元件構成：

| 元件名稱 | 範例值 | 核心職責與重要特性 |
| :--- | :--- | :--- |
| **Scheme** | `https://` | 決定通訊協定；`https` 啟用 TLS 加密與安全上下文（Secure Context） |
| **Host** | `api.fcu.edu.tw` | 目標主機網域或 IP 位址 |
| **Port** | `:443` | 伺服器監聽埠號；`http` 預設 80、`https` 預設 443，省略時自動補齊 |
| **Path** | `/courses/web` | 伺服器端資源路徑或 API 路由 |
| **Query** | `?lang=zh&unit=1` | 以 `?` 開頭、`&` 分隔之查詢鍵值對，會隨 HTTP 請求傳送至伺服器 |
| **Fragment** | `#lab` | 頁面內部錨點或前端路由狀態；**瀏覽器絕不傳送 Fragment 給伺服器** |

> ⚠️ **安全關鍵概念：Origin（同源邊界）**
> 瀏覽器判斷兩個網址是否同源（Same-Origin），嚴格依據 **(Scheme, Host, Port)** 三元組。即使主機相同，只要埠號不同（例如 `http://localhost:3000` 與 `http://localhost:8080`），即屬於跨來源（Cross-Origin），須遵守 CORS 規則。

在 JavaScript 中解析或修改網址時，**嚴禁手寫 `.split('&')` 或 `.split('=')`**（遇見 Base64 權杖中的 `=` 會截斷資料且無法正確處理重複鍵與編碼），應一律使用原生 `new URL()` 與 `URLSearchParams`：

```js
const endpoint = new URL(
  'https://api.fcu.edu.tw/courses/web?lang=zh&unit=1#lab'
);

console.log(endpoint.origin);   // "https://api.fcu.edu.tw"
console.log(endpoint.pathname); // "/courses/web"
console.log(endpoint.hash);     // "#lab"

// 安全讀取與修改查詢參數
console.log(endpoint.searchParams.get('unit')); // "1"
endpoint.searchParams.set('unit', '2');
endpoint.searchParams.append('tag', 'http');
console.log(endpoint.toString());
```

---

### 1.2.3 HTTP 封包結構、方法特性與狀態碼家族

HTTP 是一種**無狀態（Stateless）**的請求-回應協定，伺服器預設不會記憶前一次請求的使用者身分，因此登入狀態須透過請求標頭中的 `Cookie` 或 `Authorization: Bearer <token>` 主動攜帶。

一份標準的 HTTP Request 與 Response 結構如下：

```http
GET /courses/web?unit=1 HTTP/1.1
Host: api.fcu.edu.tw
Accept: text/html, application/json
Accept-Language: zh-TW, en;q=0.9
```

```http
HTTP/1.1 200 OK
Content-Type: text/html; charset=utf-8
Cache-Control: max-age=3600
Content-Length: 1428

<!DOCTYPE html>
<html lang="zh-Hant">...</html>
```

#### 常用 HTTP 方法的安全性與冪等性

- **安全性（Safe）**：呼叫此方法不應改變伺服器上的資源狀態（僅讀取），因此瀏覽器預載與搜尋引擎爬蟲可以安全呼叫。
- **冪等性（Idempotent）**：對同一資源連續發送 N 次相同請求，伺服器最終狀態與僅執行 1 次完全相同（利於網路逾時後的自動重試）。

| HTTP 方法 | 語意用途 | 安全性 (Safe) | 冪等性 (Idempotent) |
| :--- | :--- | :---: | :---: |
| `GET` | 取得指定資源（不可用來執行刪除或修改） | ✅ 是 | ✅ 是 |
| `POST` | 新增資源或提交處理（重送可能建立重複資料） | ❌ 否 | ❌ 否 |
| `PUT` | 完整取代指定位址之資源 | ❌ 否 | ✅ 是 |
| `PATCH` | 局部更新指定資源之特定欄位 | ❌ 否 | ⚠️ 視實作 |
| `DELETE` | 刪除指定位址之資源 | ❌ 否 | ✅ 是 |

#### HTTP 狀態碼五大分類

| 分類 | 類別意義 | 核心代表狀態碼與實務判讀 |
| :--- | :--- | :--- |
| **1xx** | 資訊回應 | `101 Switching Protocols`（升級至 WebSocket） |
| **2xx** | 成功回應 | `200 OK`（成功）、`201 Created`（建立成功）、`204 No Content`（成功無內容） |
| **3xx** | 重新導向 | `301 Moved Permanently`（永久轉址）、`304 Not Modified`（快取有效省頻寬） |
| **4xx** | 用戶端錯誤 | `400 Bad Request`（參數錯）、`401`（未登入）、`403`（無權限）、`404`（找不到） |
| **5xx** | 伺服器錯誤 | `500 Internal Server Error`（程式崩潰）、`502 Bad Gateway`、`503 Service Unavailable` |

---

## 1.3 現代瀏覽器內部：關鍵渲染路徑與效能指標

### 1.3.1 關鍵渲染路徑 (Critical Rendering Path, CRP)

當瀏覽器收到 HTML 與 CSS 回應後，會依序走過五個核心渲染階段：

1. **HTML ➔ DOM (Document Object Model)**：HTML 解析器可邊下載邊串流建構文件節點樹。
2. **CSS ➔ CSSOM (CSS Object Model)**：因 CSS 具備層疊覆蓋特性，瀏覽器須等關鍵 CSS 解析完畢才建構 CSSOM，故 CSS 屬於**渲染阻塞資源（Render-Blocking）**。
3. **建立 Render Tree（渲染樹）**：合併 DOM 與 CSSOM，僅保留視覺上需要呈現的節點。`<head>`、`<script>` 與 `display: none` 的節點會被排除；但 `visibility: hidden` 仍占據空間，故會保留在 Render Tree 中。
4. **Layout（排版 / Reflow）**：根據視窗大小計算每個可見盒子的精確幾何座標與寬高，是 CPU 負擔最重的階段。
5. **Paint（繪製）➔ Composite（合成）**：將文字、背景、陰影轉為像素指令，最後交由 GPU 將多個獨立圖層依疊放順序合併顯示於螢幕。

---

### 1.3.2 資源阻塞與最佳化策略

傳統將無屬性的 `<script src="app.js"></script>` 放在 `<head>` 會立即中斷 HTML 解析，嚴重拖慢首屏出現時間。現代標準提供明確的非阻塞載入策略：

| 腳本引入寫法 | 下載時機 | 執行時機 | 是否阻塞 HTML 解析 |
| :--- | :--- | :--- | :---: |
| `<script src>` | 暫停解析立即下載 | 下載完立即執行 | ❌ 嚴重阻塞 |
| `<script async>` | 背景平行下載 | 下載完立刻中斷執行（不保證順序） | ⚠️ 執行時短暫阻塞 |
| `<script defer>` | 背景平行下載 | HTML 解析完畢後依出現順序執行 | ✅ 不阻塞（推薦） |
| `<script type="module">` | 背景平行下載 | 預設具備 `defer` 行為與嚴格模式 | ✅ 不阻塞（現代首選） |

在動態視覺設計上，應遵守以下渲染效能準則：

- **避免強制同步排版（Layout Thrashing）**：切勿在迴圈中交替修改樣式與讀取 `offsetHeight` 等幾何屬性，否則會迫使瀏覽器同步重算多次 Layout。
- **動畫優先使用合成層屬性**：位移、縮放與透明過渡應優先使用 `transform` 與 `opacity`，藉此跳過 Layout 與 Paint 階段，直接由 GPU Composite 流暢渲染。

---

### 1.3.3 Core Web Vitals (CWV) 核心體驗指標

Google 定義三項以真實使用者第 75 百分位（p75）數據衡量的核心體驗指標：

| 指標 | 全稱與衡量維度 | 優良門檻 | 關鍵開發最佳實務 |
| :--- | :--- | :---: | :--- |
| **LCP** | Largest Contentful Paint（載入速度） | **≤ 2.5 秒** | 首屏主圖加上 `fetchpriority="high"`，**切勿**對首屏圖使用 `loading="lazy"` |
| **INP** | Interaction to Next Paint（互動流暢度） | **≤ 200 毫秒** | 避免阻塞主執行緒之長任務（Long Tasks > 50ms），拆解繁重運算 |
| **CLS** | Cumulative Layout Shift（視覺穩定性） | **≤ 0.1** | 所有 `<img>` 與 `<video>` 一律明定 `width` 與 `height` 預留長寬比空間 |

---

## 1.4 開發工作流、DevTools 與 AI 協作工程

### 1.4.1 本地 HTTP 開發伺服器：為何不可只用 `file://`？

初學者常直接於資料夾雙擊 `index.html`，以 `file://` 協定開啟網頁。此做法在現代開發會引發三項嚴重問題：

1. **ES Modules 遭 CORS 封鎖**：瀏覽器將本機檔案視為不透明 Origin `null`，直接拒絕 `<script type="module">` 匯入同目錄檔案。
2. **`fetch()` 與現代安全 API 失效**：讀取本地 JSON 或啟用部分現代平台 API 僅允許運行在 `https://` 或 `http://localhost` 安全上下文。
3. **根相對路徑失真**：以 `/` 開頭的路徑會指向本機硬碟根目錄而非專案資料夾。

**標準實作規範**：一律使用編輯器外掛（如 VS Code Live Server）或終端機指令啟動本地 HTTP 伺服器：

```bash
# 使用 Python 3 快速啟動本地 HTTP 伺服器
python3 -m http.server 8080
```

---

### 1.4.2 Chrome DevTools 五大核心面板

養成「**先看 Network 與 Console 證據，再動手改程式碼**」的科學除錯紀律：

| DevTools 面板 | 核心功能 | 最常見實務除錯用途 |
| :--- | :--- | :--- |
| **Elements** | 檢視即時 DOM 樹、CSS 覆蓋結果與 Box Model | 排查樣式優先權衝突、版面溢位；搭配 Console 的 `$0` 檢查選中節點 |
| **Console** | 顯示 JS 例外堆疊與即時 REPL 互動 | 定位 `TypeError`、`null` 選取錯誤；以 `console.table()` 檢視陣列物件 |
| **Network** | 攔截全部 HTTP 請求、標頭、狀態碼與瀑布流 | 辨識 `404`/`500`/CORS 錯誤；勾選 `Disable cache` 測試真實載入速度 |
| **Sources** | 檢視原始碼並設定斷點（Breakpoint）單步除錯 | 追蹤非同步流程與條件分支中變數的真實數值 |
| **Lighthouse** | 自動化稽核效能、無障礙、最佳實務與 SEO | 檢查漏寫 `alt`、色彩對比不足、未設圖片尺寸造成 CLS 等問題 |

---

### 1.4.3 AI 時代網頁工程師的四大驗證清單

生成式 AI 雖能快速產出網頁程式碼，但受限於歷史訓練語料，經常輸出無語意的 `<div onclick="...">`、全域 `*` CSS 重置、忽略無障礙標籤，甚至將使用者輸入直接寫入 `innerHTML` 而引發 XSS 跨站腳本漏洞。專業工程師在採納任何程式碼前，必須執行四項嚴格審查：

1. **語意驗證（Semantics）**：互動動作使用 `<button>`、頁面導覽使用 `<a>`、具備正確地標結構與單一 `<h1>`。
2. **無障礙驗證（Accessibility）**：僅靠鍵盤 `Tab` / `Enter` / `Esc` 能否順暢操作？表單是否正確綁定 `<label>`？狀態提示是否不只依賴顏色？
3. **資安驗證（Security）**：渲染動態文字一律使用 `textContent` 與 `replaceChildren()`，杜絕未消毒的 `innerHTML` 字串拼接。
4. **現代標準驗證（Modern Baseline）**：優先採用原生 HTML5 / CSS / JS 平台 API，並在 DevTools 確認零報錯與優良 CWV。

---

## 1.5 概念核對問答 (CCQ) 與實作預告

### 🙋 CCQ 1：URL 結構與 HTTP 狀態碼判讀

某使用者在瀏覽器網址列輸入 `https://shop.example.com/items?cat=books#reviews` 並按下 Enter，結果伺服器回傳了 HTTP 狀態碼 `404 Not Found`。下列關於此次網路通訊的敘述，何者最為正確？

- **A.** 瀏覽器會把包含 `#reviews` 的完整路徑送往伺服器，伺服器因找不到該段落錨點而回傳 `404`。
- **B.** 瀏覽器僅傳送 `/items?cat=books` 而不含 `#reviews`，且伺服器確認此請求資源並不存在。
- **C.** 回傳 `404` 代表伺服器端資料庫發生未預期的內部程式崩潰，與用戶端請求路徑完全無關。
- **D.** 因為網址採用 `https://` 加密傳輸，所以 `?cat=books` 查詢參數只留在本機而不送給伺服器。

> **參考解答與解析**：**B**。URL 中的 Fragment（`#reviews`）僅供瀏覽器本地定位，組裝 HTTP 請求時會被自動去除，不會送往伺服器；`?cat=books` 則會隨加密通道傳送給伺服器；而 `404 Not Found` 屬 4xx 用戶端錯誤家族，代表請求路徑對應之資源不存在（伺服器內部崩潰為 5xx）。

---

### 🙋 CCQ 2：關鍵渲染路徑與效能最佳化判讀

某團隊在 `<head>` 放入一支未加 `defer` 或 `async` 的大型 `<script src="app.js"></script>`，且在頁面動畫中每幀不斷修改橫幅元素的 CSS `top` 屬性。此做法對瀏覽器關鍵渲染路徑會造成何種直接影響？

- **A.** HTML 解析會暫停等待該腳本下載與執行，且修改 `top` 會每幀反覆觸發高成本的 Layout 重排。
- **B.** 瀏覽器會自動將該腳本移至頁面底部平行載入，且修改 `top` 可跳過 Layout 直接由 GPU 合成。
- **C.** CSSOM 會在該腳本執行完畢後才開始下載，且修改 `top` 僅會觸發色彩 Paint 而不影響幾何排版。
- **D.** 該腳本會改以 `file://` 模式在本機背景執行，且修改 `top` 僅會改變 DOM 結構而不更新畫面。

> **參考解答與解析**：**A**。未加 `defer` / `async` 的同步 `<script>` 會直接阻塞 HTML 解析器直到下載與執行完畢；此外 `top` 屬於幾何位置屬性，每幀改動會迫使瀏覽器反覆執行高成本的 Layout ➔ Paint ➔ Composite，實務應改以 `transform` 交由 GPU 合成。

---

### 🧪 搭配實作：Lab 01

請開啟實習手冊 `Web/LabDemo/u01_intro/lab01_devtools_http.md` 與互動演練場 `Web/LabDemo/u01_intro/demo/index.html`，依照步驟啟動本地 HTTP 伺服器，親手透過 Chrome DevTools 驗證本章所有 URL、HTTP 與 DOM 核心原理。
