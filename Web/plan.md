# 網頁程式設計 (Web Programming) — 10 章課程總規劃藍圖 (`plan.md`)

> **適用對象**：逢甲大學資訊工程學系（CS）大學部學生  
> **授課教師**：薛念林 教授（Prof. Nien-Lin Hsueh）  
> **教材規格**：中英雙語 Marp 簡報（`EN ⇄ 繁` 同頁碼切換）＋ 課程講義（Markdown / PDF）＋ 原生／實戰上機實習（LabDemo）＋ 單元課堂練習與作業（Exercises & CCQ）

---

## 1. 課程定位與資工系教學目標

本課程針對**資訊工程學系學生**設計，跳脫單純切版與背誦單一框架語法的訓練，改以**系統思維、底層協定、架構演進、資安防禦與軟體工程治理**為主軸，貫穿 4 大階段共 10 個章節：

1. **階段一｜Web 平台與原生前端基石（Ch01–Ch04，✅ 已建置）**：從 HTTP/HTTPS、瀏覽器渲染管線出發，扎實掌握語意化 HTML5、現代 CSS3 與 ES6+ DOM 互動。
2. **階段二｜現代框架與全端通訊契約（Ch05–Ch07，✅ 已建置）**：由控制反轉與狀態同步剖析前端框架原理，銜接 REST/即時通訊 API 契約與分層後端資料持久化。
3. **階段三｜系統規模化與架構演進（Ch08，📋 規劃中）**：系統化比較**小型單體 ➔ 中型負載平衡與快取 ➔ 大型分散式微服務**之工程權衡。
4. **階段四｜Web 資安攻防與軟體工程（Ch09–Ch10，📋 規劃中）**：落實 OWASP Top 10 攻防實作、自動化測試金字塔、效能指標（Core Web Vitals）與 CI/CD 流水線。

---

## 2. 10 章總覽與 18 週學期進度對應

| 週次 | 章節 | 單元名稱（中 / 英） | 建置狀態 | LabDemo 專案 | 課堂練習與作業類型 |
| :---: | :---: | :--- | :---: | :--- | :--- |
| W01 | **Ch01** | 現代網頁開發導論<br>*Introduction to Modern Web Development* | ✅ 已完成 | `u01_intro`：DevTools & HTTP Playground | CCQ ×2、雙人討論、URL/HTTP 觀測練習 |
| W02–03 | **Ch02** | 語意化 HTML5 與現代文件結構<br>*Semantic HTML5 & Modern Document Architecture* | ✅ 已完成 | `u02_html`：校園科技論壇報名頁 | CCQ ×2、無障礙地標審查、`div`-soup 重構作業 |
| W04–05 | **Ch03** | 現代 CSS3 樣式、版面配置與響應式設計<br>*Modern CSS3 Styling, Layout & RWD* | ✅ 已完成 | `u03_css`：零 JS 純 CSS 響應式展間 | CCQ ×2、權重計算練習、Flex/Grid 卡片重構 |
| W06–07 | **Ch04** | 現代 JavaScript (ES6+)、DOM 與事件驅動<br>*Modern JavaScript, DOM & Event-Driven UI* | ✅ 已完成 | `u04_js`：Study Sprint Task Tracker | CCQ ×2、XSS/Event Loop 除錯、事件委派實作 |
| W08 | **Ch05** | 前端架構演進與現代框架雙語實戰（React ⇄ Vue 3）<br>*Frontend Architectures & Modern Frameworks (React & Vue 3)* | ✅ 已完成 | `u05_framework`：React & Vue 3 雙實作任務看板 | CCQ ×2、Proxy 響應式實驗、AI 跨框架遷移與審查 |
| W09 | — | **期中評量與階段整合檢核（Ch01–Ch05）** | — | 期中實作小專題（前端互動 SPA） | 筆試／上機實作評量 |
| W10–11 | **Ch06** | Web API、前後端契約與即時通訊<br>*Web APIs, Contracts & Real-Time Web* | ✅ 已完成 | `u06_api`：OpenAPI 串接與 SSE 即時看板 | CCQ ×2、CORS 除錯診斷、API 契約設計題 |
| W12–13 | **Ch07** | 後端架構典範、雙語言 API 實戰與身分驗證<br>*Backend Paradigms, Dual APIs (Express & FastAPI) & Auth* | ✅ 已完成 | `u07_backend`：Express & FastAPI 雙後端契約實作 | CCQ ×2、N+1 索引實測、AI 跨語言遷移與契約驗證 |
| W14 | **Ch08** | Web 系統架構演進：小型、中型到大型<br>*Web System Architecture: Small to Large Scale* | 📋 規劃中 | `u08_architecture`：Docker Compose 快取壓測 | CCQ ×2、架構評審工作坊、瓶頸分析計算題 |
| W15 | **Ch09** | Web 資安攻防與 OWASP Top 10<br>*Web Security & Secure-by-Design* | 📋 規劃中 | `u09_security`：Break & Fix 弱點修補沙盒 | CCQ ×2、紅藍隊滲透演練、程式碼弱點修補 |
| W16 | **Ch10** | Web 軟體工程、測試自動化、效能與 CI/CD<br>*Web SE, Automated Testing, Perf & CI/CD* | 📋 規劃中 | `u10_se_devops`：Vitest + Playwright + CI | CCQ ×2、Core Web Vitals 調校、CI 流水線實作 |
| W17–18 | — | **期末專題發表、程式碼審查與總結** | — | 全端 Web 專題（含架構圖、測試與部署） | 團隊專題 Demo 與同儕 Code Review |

---

## 3. 各單元詳細規劃（Slides、LabDemo 與 Exercises）

---

### Unit 01｜現代網頁開發導論（✅ 已建置）

- **簡報與講義**：`Slide/md-tw/slide01t_intro.md`、`Slide/md-en/slide01e_intro.md`（20 頁對齊）、`Lecture/source/ch01t_intro.md`
- **核心涵蓋主題**：
  - 1.1 Web 演進與開放標準（W3C / WHATWG / TC39 / Baseline、HTML/CSS/JS 關注點分離）
  - 1.2 Client-Server、DNS、URL 結構與 HTTP/HTTPS 請求回應、方法與狀態碼家族（2xx–5xx）
  - 1.3 瀏覽器關鍵渲染路徑（DOM ➔ CSSOM ➔ Render Tree ➔ Layout ➔ Paint ➔ Composite）與 Core Web Vitals
  - 1.4 開發工作流、Chrome DevTools 五大面板與 AI 時代工程驗證思維
- **LabDemo（`LabDemo/u01_intro/`）**：
  - 手冊：`lab01_devtools_http.md`（DevTools 與 HTTP 探索）、**`antigravity_web.md`（Antigravity IDE、`AGENTS.md` 與 `.agents/skills/` Web 客製化實務指南）**
  - 互動範例：`demo/index.html`（Web & Browser Anatomy Playground，即時拆解 URL、模擬 HTTP 狀態碼、觀察 DOM 與視窗尺寸）
- **🤖 AI 與 Antigravity 實戰**：
  - 建立專案第一份 `AGENTS.md`（定義 HTML/CSS/JS 紅線）與自訂 `.agents/skills/rwd-audit/SKILL.md`，實測有／無規則約束下 AI 生成程式碼之品質落差。
- **Exercises 課堂練習與延伸作業**：
  - **CCQ 1–2**：URL/HTTP 狀態碼判讀、關鍵渲染路徑與關注點分離概念核對。
  - **課堂雙人討論（Pair Discussion）**：使用 DevTools Network 面板解剖任一真實新聞或電商網站之載入瀑布圖（Waterfall），找出最大 LCP 資源與慢速請求。
  - **課後延伸練習（Exercise 01）**：
    1. 針對三個常見情境（查無資源、未登入存取、表單格式錯誤）設計對應 HTTP Method 與 Status Code 並說明理由。
    2. 實際截圖記錄自己電腦存取 `http://localhost:8000` 時 Request/Response Headers 中至少 5 個欄位之用途。

---

### Unit 02｜語意化 HTML5 與現代文件結構（✅ 已建置）

- **簡報與講義**：`Slide/md-tw/slide02t_html.md`、`Slide/md-en/slide02e_html.md`（54 頁對齊，含 DOM 樹狀 SVG ＋ 3 組互動實驗室 ＋ 5 題 CCQ）、`Lecture/source/ch02t_html.md`
- **核心涵蓋主題**：
  - 2.1 HTML5 文件骨架、DOM 樹與布林屬性規範
  - 2.2 語意地標（`<header>`、`<nav>`、`<main>`、`<search>`、`<article>`、`<aside>`、`<footer>`）與標題階層
  - 2.3 連結 vs 按鈕語意、**麵包屑導覽（Breadcrumb：`<nav>` + `<ol>` + `aria-current="page"`）**、無障礙表格、響應式圖片（`srcset`、`<picture>`、`width`/`height` 防 CLS、`fetchpriority`、`loading="lazy"`）
  - 2.4 現代 HTML5 表單（`<fieldset>`、`<legend>`、`autocomplete`、`inputmode`、`<datalist>`、`:user-invalid`）
  - 2.5 原生互動疊層（`<dialog>`、`[popover]`、互斥手風琴 `<details name="...">`、`inert` 與 ARIA 第一原則）
- **LabDemo（`LabDemo/u02_html/`）**：
  - 手冊：`lab02_semantic_html.md`
  - 互動範例：`demo/index.html`（逢甲校園科技論壇報名頁，完整實作零 `div`-soup 地標、無障礙表單與原生疊層）
- **🤖 AI 與 Antigravity 實戰**：
  - 在 `.agents/rules/html-a11y.md` 設定語意與無障礙規則，讓 Antigravity 自動將一段 `div`-soup 頁面重構為標準地標與原生 `<dialog>`/`<details>`，並由學生用 DevTools Accessibility Tree 逐項驗證 AI 是否有遺漏。
- **Exercises 課堂練習與延伸作業**：
  - **CCQ 1–2**：語意地標與 `<a>` vs `<button>` 選用、`<dialog>` / `[popover]` / `<details>` 與圖片 CLS/LCP 屬性判斷。
  - **課堂審查練習（Pair Audit）**：針對一份佈滿 `<div onclick>` 與跳階標題的「反模式網頁」，透過鍵盤 `Tab` 導覽與 DevTools Accessibility Tree 列出至少 6 項無障礙缺陷。
  - **課後延伸練習（Exercise 02）**：
    1. 將一段個人履歷或課程簡介頁改寫為 100% 語意化 HTML5，並通過 W3C HTML Validator 零錯誤驗證。
    2. 以原生 `<details name="syllabus">` 與 `<dialog>` 實作無需外掛套件之常見問答與確認視窗。

---

### Unit 03｜現代 CSS3 樣式、版面配置與響應式設計（✅ 已建置）

- **簡報與講義**：`Slide/md-tw/slide03t_css.md`、`Slide/md-en/slide03e_css.md`（60 頁對齊，含 7 大類選擇器全解析 ＋ 4 組互動實驗室 ＋ 6 題 CCQ）、`Lecture/source/ch03t_css.md`
- **核心涵蓋主題**：
  - 3.1 串接演算法、權重計算 `(ID, Class, Element)` 與 Cascade Layers（`@layer`）、現代選擇器（`:is()`、`:where()`、`:not()`、`:has()`）
  - 3.2 盒模型（`border-box` vs `content-box`）、邏輯屬性（`padding-inline` / `margin-block`）與設計權杖（Custom Properties）
  - 3.3 一維版面 Flexbox（主軸／交叉軸、彈性收縮與常用導覽列模式）
  - 3.4 二維版面 CSS Grid（`fr`、`repeat(auto-fit, minmax(...))`、`grid-template-areas` 與 Flex vs Grid 決策矩陣）
  - 3.5 行動優先 RWD、`clamp()` 流體字級、容器查詢（`@container`）、**手機介面 UI 適配（`100dvh`、44px 觸控目標、麵包屑／抽屜／表格／手風琴手機版變形）**、GPU 合成動畫與 `prefers-reduced-motion`
  - 3.6 **CSS 框架光譜與工程選型**：原生現代 CSS vs. 元件庫型（**Bootstrap**）vs. Utility-First（**Tailwind CSS**）vs. Headless UI（Radix / Reka / shadcn/ui）的演進脈絡與選型權衡
- **LabDemo（`LabDemo/u03_css/`）**：
  - 手冊：`lab03_modern_css.md`
  - 互動範例：`demo/index.html` + `styles.css`（零 JavaScript 純 CSS 響應式專題展間，實作 `@layer`、`:has()` 主題切換與分類篩選、Grid 與 `@container` 卡片自適應）
- **🤖 AI 與 Antigravity 實戰**：
  - 介紹如何搭配 **Modern Web Guidance 外掛**與 `.agents/rules/mobile-rwd.md`，避免 AI 產出過時 `float`、`100vh` 或濫用 `!important`；並透過 Antigravity 呼叫瀏覽器同時檢核 `1280px` 桌機與 `375px` 手機版面是否水平溢出。
- **Exercises 課堂練習與延伸作業**：
  - **CCQ 1–2**：CSS 權重與 `@layer` / `:where()` 勝負判斷、Flexbox vs Grid 與 `@container` 適用情境。
  - **課堂重構練習（Layout Refactor）**：將舊式 `float` + 固定像素寬度卡片列表重構為 `CSS Grid` + `box-sizing: border-box` + `@container` 自適應卡片。
  - **課後延伸練習（Exercise 03）**：
    1. 計算 5 組複雜選擇器的 `(ID, Class, Element)` 權重並預測最終套用色彩（含 `@layer` 覆蓋案例）。
    2. 設計一套包含 Light / Dark 兩組 Design Tokens 的雙欄課程儀表板，於寬度 `≤ 768px` 自動堆疊且支援 `prefers-reduced-motion`。

---

### Unit 04｜現代 JavaScript (ES6+)、DOM 與事件驅動介面（✅ 已建置）

- **簡報與講義**：`Slide/md-tw/slide04t_js.md`、`Slide/md-en/slide04e_js.md`（56 頁對齊，含 6 組架構 SVG ＋ 3 組互動實驗室 ＋ 6 題 CCQ）、`Lecture/source/ch04t_js.md`
- **核心涵蓋主題**：
  - 4.1 ES6+ 現代語法（`const`/`let` 區塊作用域、`===`、解構、展開、箭頭函式、ES Modules）
  - 4.2 函數式資料轉換與現代內建原語（`.toSorted()`、`.with()`、`structuredClone()`、`Object.groupBy()`、`URLSearchParams`）
  - 4.3 DOM 選取、安全節點渲染（`textContent` + `replaceChildren()` 防範 XSS）與 CSS 變數狀態傳遞
  - 4.4 事件驅動模型（Capturing ➔ Target ➔ Bubbling）、`addEventListener`、事件委派（`closest()`）與 `CustomEvent`
  - 4.5 非同步 Event Loop（Call Stack / Microtask / Macrotask）、`Promise` / `async-await`、`fetch()` + `AbortSignal.timeout()` 與 `localStorage`
- **LabDemo（`LabDemo/u04_js/`）**：
  - 手冊：`lab04_modern_js_dom.md`
  - 互動範例：`demo/index.html` + `app.js`（Study Sprint Task Tracker，含事件委派、不可變狀態、URL 篩選同步、本地儲存與逾時保護之非同步載入）
- **🤖 AI 與 Antigravity 實戰**：
  - 建立 `.agents/skills/js-review/SKILL.md`，實作「AI 生成 ➔ 人工審查」閉環，專門抓出 AI 寫前端 JS 最常犯的 4 大盲區：`innerHTML` XSS、忘記檢查 `response.ok`、直接 `.sort()` 突變原陣列、以及 `fetch` 缺乏 `AbortSignal.timeout()`。
- **Exercises 課堂練習與延伸作業**：
  - **CCQ 1–2**：Event Loop 輸出順序推演、`innerHTML` XSS 風險與事件委派優勢。
  - **課堂除錯挑戰（Code Review Challenge）**：閱讀一段含 4 個常見 Bug（忘記檢查 `res.ok`、直接修改原陣列 `.sort()`、`innerHTML` 注入、動態清單重複綁定 listener）的程式碼並於 10 分鐘內修正。
  - **課後延伸練習（Exercise 04）**：
    1. 擴充 `Study Sprint Task Tracker`，新增「依截止日排序（使用 `.toSorted()`）」與「關鍵字即時搜尋並同步至 `URLSearchParams`」。
    2. 實作一個可取消的搜尋輸入框（`AbortController` + `AbortSignal.timeout(3000)`），避免舊請求覆蓋新結果（Race Condition）。

---

### Unit 05｜前端架構演進與現代框架雙語實戰：React ⇄ Vue 3（✅ 已建置）

- **簡報與講義**：`Slide/md-tw/slide05t_framework.md`、`Slide/md-en/slide05e_framework.md`（24 頁對齊）、`Lecture/source/ch05t_framework.md`
- **核心涵蓋主題（「先講架構演進，再雙框架並排對照」）**：
  - 5.1 頁面與渲染架構演進：**MPA / 傳統 SSR ➔ SPA / CSR ➔ 混合式 Meta-Framework（SSR + Hydration + SSG，如 Next.js / Nuxt）➔ Islands 群島架構（Astro）**
  - 5.2 四大前端框架底層更新引擎全景：從 Ch04 命令式 DOM 到**宣告式 UI（`UI = f(State)`）**與控制反轉（IoC），以同一計數器範例並排比較 **React（Virtual DOM）**、**Vue 3（ES6 Proxy）**、**Angular（DI 容器＋Signals）** 與 **Svelte 5（編譯期無 VDOM）**
  - 5.3 **React ⇄ Vue 3 核心概念左右對照**：以同一任務元件實戰對比 ① 狀態（`useState` vs. `ref`）、② 衍生狀態（`useMemo` vs. `computed`）、③ 單向資料流（Props + Callback vs. Props + `emit`）、④ 副作用（`useEffect` vs. `watchEffect`）、⑤ 經典工程陷阱（React 過期閉包 Stale Closure & 不可變更新 vs. Vue 解構失去響應性）
  - 5.4 元件化工程生態：邏輯複用（Custom Hooks vs. Composables）、SPA 路由、全域狀態管理（Zustand / Pinia），以及與 **Tailwind CSS / UI 元件庫（shadcn/ui、Vuetify、Element Plus）** 之樣式協作
  - 5.5 AI 時代的跨框架開發思維：如何以一致規格書（Spec）驅動 AI 產生元件，並針對渲染效能、依賴陣列與無障礙進行人工審查
- **LabDemo（`LabDemo/u05_framework/`）**：
  - 手冊：`lab05_react_vue_dual.md`
  - 雙對照互動範例：`demo-react/` 與 `demo-vue/`（同一份 Ch04 Task Tracker 規格分別以 **React** 與 **Vue 3 Composition API** 實作，元件切分 1 對 1 對應：`TaskFilterBar`、`TaskList`、`TaskItem`、`TaskDialog`，方便學生逐檔對比並皆附免建置瀏覽器預覽與 Vite 結構）
- **🤖 AI 與 Antigravity 實戰**：
  - 撰寫專屬遷移技能 `.agents/skills/framework-port/SKILL.md`，以同一份元件規格驅動 Antigravity 在 **React ⇄ Vue 3** 間進行跨框架遷移，並建立檢核表驗證狀態不可變性、`useEffect` 依賴與無障礙焦點管理。
- **Exercises 課堂練習與延伸作業**：
  - **CCQ 1–2**：MPA / SPA / SSR / Islands 架構選型決策、React 不可變更新 vs. Vue Proxy 響應性陷阱辨析。
  - **課堂動腦練習（Mini Reactivity Lab）**：用不到 25 行原生 JS `Proxy` 實作極簡響應式物件，揭開框架「狀態驅動重繪」的黑盒子。
  - **課後延伸練習（Exercise 05 · AI 跨框架遷移與審查實戰）**：
    1. **主實作（二選一深入寫）**：自選 React 或 Vue 3，為 Task Tracker 新增一個「分類進度條＋逾期警示」元件與自訂 `useLocalStorage` Hook / Composable。
    2. **AI 跨框架遷移與審查（Port & Verify）**：借助 AI 將自己寫好的功能遷移到另一個框架（React ➔ Vue 3 或 Vue 3 ➔ React），實測執行並撰寫簡短審查報告，記錄至少 2 項語法差異或 AI 遷移過程產生的潛在 Bug（如依賴遺漏、直接修改狀態、無障礙屬性漏失）與修正方式。

---

### Unit 06｜Web API、前後端契約設計與即時通訊（✅ 已建置）

- **簡報與講義**：`Slide/md-tw/slide06t_api.md`、`Slide/md-en/slide06e_api.md`（24 頁對齊）、`Lecture/source/ch06t_api.md`
- **核心涵蓋主題**：
  - 6.1 RESTful API 設計原則：資源導向 URI、HTTP 語意、冪等性（Idempotency）與標準錯誤格式（RFC 9457 Problem Details）
  - 6.2 契約優先開發（Contract-First）：**OpenAPI 3.1 / Swagger** 規格、Mock Server 與前後端並行開發
  - 6.3 瀏覽器同源政策（SOP）與 **CORS** 完整流程（Simple Request vs. Preflight `OPTIONS`、Credentials 陷阱）
  - 6.4 HTTP 快取控制（`Cache-Control`、`ETag`、`304 Not Modified`）、分頁策略（Offset vs. Cursor Pagination）與限流（Rate Limiting）
  - 6.5 超越 REST：**GraphQL**（解決 Over/Under-fetching）、**SSE（Server-Sent Events）** 與 **WebSocket** 雙向即時通訊比較
- **LabDemo（`LabDemo/u06_api/`）**：
  - 手冊：`lab06_rest_cors_sse.md`
  - 互動範例：`demo/`（附 OpenAPI `openapi.yaml` 規格、小型本機 API/SSE 示範伺服器與前端即時儀表板，讓學生親手觀測 Preflight `OPTIONS`、`ETag` 304 快取與 SSE 串流推送）
- **🤖 AI 與 Antigravity 實戰**：
  - 實踐 **Spec-Driven（契約驅動 AI 開發）**：先人工定案 `openapi.yaml`，再授權 Antigravity 依契約一次生成 Mock Server、前端 API Client 與錯誤處理測試，並引導 AI 協助判讀 CORS Preflight 標頭錯誤。
- **Exercises 課堂練習與延伸作業**：
  - **CCQ 1–2**：HTTP 方法冪等性與狀態碼搭配、CORS Preflight 觸發條件與解決方案（為何修改前端程式碼無法解決 CORS 錯誤）。
  - **課堂除錯練習（CORS & Cache Clinic）**：在 Lab 伺服器刻意關閉 `Access-Control-Allow-Headers` 與遺漏 `Vary`，請小組利用 DevTools Network 診斷並修正。
  - **課後延伸練習（Exercise 06）**：
    1. 為「線上選課系統」撰寫一份完整的 OpenAPI YAML（含查詢課程、加選、退選、分頁參數與 `409 Conflict` 衝堂錯誤回應）。
    2. 比較 Short Polling、SSE 與 WebSocket 在「股票即時報價」、「多人聊天室」與「AI 串流打字機輸出」三種場景的最佳選型。

---

### Unit 07｜後端架構典範、雙語言 API 實戰與身分驗證（✅ 已建置）

- **簡報與講義**：`Slide/md-tw/slide07t_backend.md`、`Slide/md-en/slide07e_backend.md`（24 頁對齊）、`Lecture/source/ch07t_backend.md`
- **核心涵蓋主題（「先剖析全端單體 vs. API 分離架構光譜，再以 Express ⇄ FastAPI 雙後端對照實作」）**：
  - 7.1 **後端框架架構光譜與全端單體解析**：
    - **經典全端單體（Full-Stack / Batteries-Included）**：以 **Python Django**（對照 Rails / Laravel）深入解析「ORM ＋ MVT 伺服器端 HTML 模板 ＋ Admin 後台 ＋ 內建 Session/CSRF 防護」的全端整合架構，說明何時單體開發效率遠勝前後端分離（銜接 Ch08 單體架構）。
    - **前後端分離微框架（API-First）**：**Node.js (Express)** 與 **Python (FastAPI)** 專注於 JSON API 契約與高彈性組裝。
    - **企業級與現代全端**：對照 Java Spring Boot / NestJS（強型別 DI）與 Next.js / Nuxt（現代 JS 全端回歸）。
  - 7.2 **Node.js (Express) ⇄ Python (FastAPI) 雙後端對照與潔淨分層**：
    - 共通分層架構：Router / Controller ➔ Service（商業邏輯）➔ Repository / DAO（資料存取）。
    - 核心機制左右對比：Middleware 責任鏈（`app.use()`）vs. 依賴注入（`Depends()`）、手動 Schema 驗證（Zod）vs. **Pydantic 型別即驗證並自動生成 `/docs` OpenAPI 互動文件**、Event Loop vs. `async/await` 協程。
  - 7.3 資料庫選型與工程陷阱：關聯式（PostgreSQL / SQLite）vs. NoSQL（Redis / MongoDB）、交易（ACID）、索引設計與 **N+1 查詢問題**
  - 7.4 狀態保存與身分驗證（Authentication vs. Authorization）：**Server-side Session + HttpOnly Cookie** vs. **Stateless JWT（Access / Refresh Token 輪替）**
  - 7.5 第三方授權協定：**OAuth 2.0（Authorization Code + PKCE）** 與 OpenID Connect (OIDC) 運作流程
- **LabDemo（`LabDemo/u07_backend/`）**：
  - 手冊：`lab07_dual_backend_auth.md`
  - 雙後端契約對照範例：`demo-node/`（Node.js + Express + SQLite）與 `demo-python/`（Python + FastAPI + SQLite），兩者嚴格實作**同一份 Ch06 OpenAPI 契約**（皆含分層架構、日誌中介層、參數驗證、bcrypt 密碼雜湊與登入驗證）。
  - **課堂經典展示（「前端零修改，一鍵抽換後端」）**：將 Ch05 前端僅修改一行 `API_BASE_URL`（從 `:3001` Express 切至 `:8000` FastAPI），現場驗證前後端真正解耦與介面契約威力。
- **🤖 AI 與 Antigravity 實戰**：
  - 在 `.agents/rules/backend-clean.md` 鎖定「Controller ➔ Service ➔ Repository 分層、參數化 SQL、密碼必用 bcrypt」紅線，並透過 Antigravity 將 Express 端點遷移為 FastAPI，最後用同一份契約測試自動驗收。
- **Exercises 課堂練習與延伸作業**：
  - **CCQ 1–2**：Django 全端單體 vs. API 分離架構選型、Session Cookie 與 JWT 登出／撤銷機制比較與 N+1 查詢辨識。
  - **課堂實作練習（Middleware & Dependency Pipeline）**：於選用之後端新增「請求耗時追蹤 (`X-Response-Time`)」與「RBAC 角色權限守衛 (`admin`)」。
  - **課後延伸練習（Exercise 07 · 雙後端契約驗證與效能實測）**：
    1. **主實作與 AI 跨語言遷移**：二選一（Node.js Express 或 Python FastAPI）完成「註冊 ➔ 登入 ➔ 個人資料 ➔ 登出」端點，再借助 AI 遷移至另一套語言，並以**同一支自動化 API 契約測試腳本**驗證兩套後端之狀態碼（`200` / `401` / `403` / `404`）與 JSON 格式 100% 一致。
    2. 使用 `EXPLAIN QUERY PLAN` 比較有／無資料庫索引下 10 萬筆資料查詢耗時差異並記錄數據。

---

### Unit 08｜Web 系統架構演進：小型、中型到大型分散式架構（📋 規劃中）

- **預計檔案**：`Slide/md-tw/slide08t_architecture.md`、`Slide/md-en/slide08e_architecture.md`（24 頁）、`Lecture/source/ch08t_architecture.md`
- **核心涵蓋主題**：
  - 8.1 系統架構設計的本質：吞吐量（QPS）、延遲（P50 / P95 / P99）、可用性（SLA 99.9% vs. 99.99%）與「不過度設計（YAGNI）」
  - 8.2 **小型架構（Small Scale · 單體 Monolith）**：`Browser ➔ Nginx ➔ App Server ➔ Single DB`、模組化單體（Modular Monolith）的維護優勢與垂直擴展（Scale-Up）極限
  - 8.3 **中型架構（Medium Scale · 水平擴展與快取層）**：Load Balancer（L7 反向代理）、無狀態應用叢集、**Redis 快取策略（Cache-Aside、穿透／擊穿／雪崩）**、CDN 靜態分流、DB 讀寫分離（Read Replica）與 **Message Queue 非同步削峰**
  - 8.4 **大型架構（Large Scale · 分散式與雲原生）**：API Gateway 與 BFF（Backend for Frontend）、微服務切分邊界與分散式交易取捨（CAP / 最終一致性）、資料庫分片（Sharding）、熔斷降級（Circuit Breaker）與可觀測性三支柱（Logs / Metrics / Traces）
  - 8.5 架構決策實戰矩陣：依 DAU、資料一致性要求、團隊人數與預算進行系統設計（System Design）推演
- **LabDemo（`LabDemo/u08_architecture/`）**：
  - 手冊：`lab08_scalable_architecture.md`
  - 互動範例：`demo/`（**Docker Compose 中型架構迷你實驗室**：`Nginx Load Balancer ➔ 2× Node.js Stateless App ➔ Redis Cache + SQLite/Postgres`，附壓測腳本實測開啟／關閉 Redis Cache-Aside 與負載平衡前後的 P95 延遲與 QPS 對比）
- **🤖 AI 與 Antigravity 實戰**：
  - 運用 Antigravity **Planning Mode** 針對「搶課系統／短網址服務」產出架構決策紀錄（ADR）與 `docker-compose.yml` 草案，並由學生扮演架構師審查 AI 提案是否有過度設計（YAGNI）或快取不一致風險。
- **Exercises 課堂練習與延伸作業**：
  - **CCQ 1–2**：有狀態（Stateful）Session 放在單機記憶體導致水平擴展失效問題、快取雪崩與讀寫分離複寫延遲（Replication Lag）診斷。
  - **課堂架構工作坊（System Design Whiteboard）**：分組設計「逢甲大學搶課系統（高併發瞬間寫入）」或「校園短網址服務（讀多寫少）」，畫出小型 MVP 版與中型擴展版架構圖並說明瓶頸轉移點。
  - **課後延伸練習（Exercise 08）**：
    1. 執行 Lab 08 Docker Compose 壓測，量測並以表格比較「單節點無快取」、「雙節點負載平衡」、「導入 Redis 快取」三組實驗之平均延遲、P95 延遲與錯誤率。
    2. 針對「停掉其中一個 App 容器」進行故障演練，觀察 Nginx Health Check 如何自動切換流量達成高可用。

---

### Unit 09｜Web 資安攻防與 OWASP Top 10（📋 規劃中）

- **預計檔案**：`Slide/md-tw/slide09t_security.md`、`Slide/md-en/slide09e_security.md`（22–24 頁）、`Lecture/source/ch09t_security.md`
- **核心涵蓋主題**：
  - 9.1 Web 威脅建模與信任邊界：「永遠不可信任客戶端輸入」與縱深防禦（Defense in Depth）
  - 9.2 **注入類攻擊防禦**：Stored / Reflected / DOM **XSS**（輸出編碼、Sanitizer API、**CSP Content-Security-Policy**）與 **SQL / NoSQL Injection**（參數化查詢）
  - 9.3 **請求偽造與存取控制失效**：**CSRF**（`SameSite=Lax/Strict` + Anti-CSRF Token）、**IDOR / BOLA 越權存取**（物件層級所有權檢查）與 **SSRF**
  - 9.4 傳輸、密碼與 Cookie 安全：HTTPS / TLS 與 HSTS、密碼加鹽雜湊（`Argon2id` / `bcrypt`）、Cookie 安全旗標（`HttpOnly`、`Secure`、`SameSite`）與安全標頭（`X-Content-Type-Options`、`frame-ancestors`）
  - 9.5 現代供應鏈與 AI 生成程式碼資安：`npm audit`、鎖定檔、**SRI（Subresource Integrity）**、環境變數金鑰外洩防範與審查 AI 程式碼常見漏洞
- **LabDemo（`LabDemo/u09_security/`）**：
  - 手冊：`lab09_owasp_break_and_fix.md`
  - 互動範例：`demo/`（**Break & Fix 本機資安沙盒**：刻意內含 4 個受控弱點——留言板 DOM XSS、登入頁 SQLi、轉帳 CSRF、訂單 API IDOR；學生依手冊先重現攻擊，再逐一修補並通過內建資安驗證腳本）
- **🤖 AI 與 Antigravity 實戰**：
  - 實證演示「未設安全規則時 AI 生成程式碼之 CWE 漏洞風險」，並設計 `.agents/skills/owasp-audit/SKILL.md` 讓 Antigravity 自動掃描 XSS、SQLi、IDOR 與寬鬆 CORS 設定，強調安全沙盒與人工最終簽核責任。
- **Exercises 課堂練習與延伸作業**：
  - **CCQ 1–2**：`HttpOnly` Cookie 能否防禦 CSRF（觀念陷阱題）、CSP 指令與參數化查詢原理辨析。
  - **課堂紅藍隊演練（Patch Sprint）**：每組分配一段含有安全漏洞的真實風格程式碼片段（如字串拼接 SQL、寬鬆 CORS `origin: '*'` 搭配 `credentials: true`、硬編碼 JWT Secret），限時找出風險並給出修補方案。
  - **課後延伸練習（Exercise 09）**：
    1. 完成 `LabDemo/u09_security/` 全部 4 項弱點修補，並為回應加上嚴格的 `Content-Security-Policy` 標頭，截圖展示攻擊腳本被瀏覽器阻擋之 Console 訊息。
    2. 撰寫一份簡短「Web 專案上線前資安檢核清單（Security Checklist）」並套用於自己的期末專題。

---

### Unit 10｜Web 軟體工程、測試自動化、效能最佳化與 CI/CD（📋 規劃中）

- **預計檔案**：`Slide/md-tw/slide10t_se_devops.md`、`Slide/md-en/slide10e_se_devops.md`（22–24 頁）、`Lecture/source/ch10t_se_devops.md`
- **核心涵蓋主題**：
  - 10.1 現代 Web 專案工程化：Git Flow / Trunk-Based 協作、PR Code Review、**TypeScript** 靜態型別防線、ESLint / Prettier 與 Vite 打包（Tree-Shaking & Code Splitting）
  - 10.2 Web 自動化測試金字塔：單元測試（**Vitest**）、元件測試、API 整合測試、端對端跨瀏覽器測試（**Playwright**）與自動化無障礙檢核（axe / Lighthouse）
  - 10.3 Web 效能工程實戰：深入量測與優化 **Core Web Vitals（LCP / INP / CLS）**、關鍵資源預載、圖片現代格式（WebP / AVIF）與 HTTP/2、HTTP/3 特性
  - 10.4 容器化與 CI/CD 自動化部署：多階段建置 `Dockerfile`、**GitHub Actions** 品質門檻（Lint ➔ TypeCheck ➔ Unit ➔ Playwright E2E ➔ Security Audit ➔ Deploy）與零停機發布（Preview URL / Blue-Green）
  - 10.5 AI 時代的 Web 軟體工程：規格驅動開發（Spec-Driven）、AI 生成前端元件之無障礙／效能／資安審查工作流與期末專題評量準則
- **LabDemo（`LabDemo/u10_se_devops/`）**：
  - 手冊：`lab10_testing_perf_cicd.md`
  - 互動範例：`demo/`（完整工程化 Web 專案範例，整合 Vitest 單元測試、Playwright E2E 測試腳本、Lighthouse 效能報告範例、多階段 `Dockerfile` 與 `.github/workflows/web-ci.yml`）
- **🤖 AI 與 Antigravity 實戰**：
  - 示範 Antigravity **Subagents ＋ Browser Subagent ＋ Hooks** 完整工作流：由 Agent 自動產出 Vitest / Playwright 測試與 GitHub Actions CI，並在期末專題中要求每組繳交專屬 `AGENTS.md` 與至少 1 個專案自訂 `SKILL.md`。
- **Exercises 課堂練習與延伸作業**：
  - **CCQ 1–2**：測試金字塔層級配置權衡、LCP / INP / CLS 對應的具體改善手段判別。
  - **課堂實作練習（Lighthouse & Playwright Clinic）**：對一份故意放入未壓縮大圖、同步阻塞 script 與無尺寸圖片的「效能災難頁」執行 Lighthouse 稽核，記錄優化前後的分數與 LCP/CLS 變化。
  - **課後延伸練習（Exercise 10 · 期末專題整合門檻）**：
    1. 為期末專題撰寫至少 5 個核心商業邏輯單元測試（Vitest）與 2 條完整使用者旅程 E2E 測試（Playwright）。
    2. 設定 GitHub Actions CI 工作流，確保每次 Pull Request 自動通過 Lint、測試與建置後方可合併。

---

## 4. 常用 Web UI 元件與手機端響應式設計對照表（Ch02 ➔ Ch05）

常見的 Web UI 設計模式（呼應本系《使用者體驗設計》之 Tidwell 介面模式）不獨立切章，而是依「驅動技術層級」貫穿 **Ch02–Ch05**，並於各章同步納入**手機介面響應式適配（Mobile-First RWD）**準則：

| UI 元件 / 樣式 | Ch02 語意 HTML5 | Ch03 CSS3 樣式與排版 | Ch04 JS 狀態與互動 | Ch05 框架封裝與設計系統 | 📱 手機介面響應式適配準則 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **麵包屑 (Breadcrumb)** | `<nav aria-label="Breadcrumb"><ol>` + `aria-current="page"` | Flexbox + `li + li::before { content: "/"; }` | 動態路由同步（選用） | `<Breadcrumb :items />` 路由自動產生 | 窄螢幕改為**水平滑動**（`overflow-x: auto`）或精簡為「`‹ 返回上一層`」，避免多行折疊佔滿首屏 |
| **手風琴 (Accordion)** | 原生 `<details name="faq">` + `<summary>` | `details[open]` 箭頭旋轉與內距過場 | 零 JS 即可運作 | `<Accordion>` 搭配動畫或 Headless UI | **手機長文／篩選器首選元件**：將次要資訊折疊，摘要列高度至少 `44px` 方便拇指點擊 |
| **對話框 (Modal / Dialog)** | 原生 `<dialog>` + `<form method="dialog">` | `::backdrop` 柔焦與 `overscroll-behavior: contain` | `.showModal()` / `.returnValue` | `<Modal>` / Teleport / Portal 元件 | 手機版改為**底部抽屜（Bottom Sheet）**或貼邊滿版，使用 `max-height: 90dvh` 避免被網址列裁切 |
| **浮動選單 / 提示 (Popover)** | 原生 `[popover]` + `popovertarget` | 邊距防溢出與卡片陰影 | 零 JS 開關，JS 處理選項動作 | Headless Menu / Dropdown 元件 | 手機缺乏 Hover 狀態，**不可僅靠 `:hover` 顯示提示**，一律改為點擊觸發或底端 Action Sheet |
| **導覽列 (Navbar / Drawer)** | `<header>` + `<nav>` + `<ul>` | Sticky 頂部列 + Flexbox 分散對齊 | 漢堡選單開關 + `inert` 鎖定背景 | 全站 Layout 導覽元件 | 手機收折為**漢堡抽屜（Drawer）**或高頻功能改置於拇指區**底部導覽列（Bottom Nav）**並加 `env(safe-area-inset-bottom)` |
| **頁籤 (Tabs)** | `role="tablist"` / `tab` / `tabpanel` | 下底線指示條與啟用態高亮 | `aria-selected` 切換與方向鍵導覽 | `<Tabs>` / Headless UI Tabs | 頁籤超過 3–4 個時改用**水平可捲動藥丸列（Scrollable Pills）**，避免字體壓扁折行 |
| **吐司通知 (Toast)** | `role="status"` + `aria-live="polite"` | 固定浮層與 GPU `transform`/`opacity` 進出場 | 自動計時器與手動關閉按鈕 | 全域 Toast Store / Provider | 置於頂部或底部安全區內（避開鍵盤與底部導覽列），單次最多堆疊 1–2 則 |
| **資料表與卡片 (Table / Card)** | `<table>` + `<thead>` + `<th scope>` | Grid `auto-fit` + `@container` 自適應卡片 | 排序（`.toSorted()`）與篩選 | Data Table 元件 | 寬表格加外層 `overflow-x: auto` 橫向捲動容器，或於窄螢幕透過 CSS / `@container` 轉為**堆疊卡片** |
| **表單控制項 (Forms)** | `<label>` + `type` + `inputmode` + `autocomplete` | `:user-invalid` 即時視覺回饋、單欄堆疊 | `FormData` 與客製驗證訊息 | 受控表單元件與 Schema 驗證 | 輸入框字體 `≥ 16px`（防 iOS 自動縮放）、按鈕與核取方塊觸控區 `≥ 44×44px`、依欄位移用數字／Email 虛擬鍵盤 |

> 📱 **手機響應式四大硬性檢核指標（貫穿 Ch02–Ch10 LabDemo）**：
> 1. **動態視口高度**：全螢幕區塊優先使用 `100dvh` 取代 `100vh`，避免手機瀏覽器上下工具列伸縮造成內容被遮擋。
> 2. **觸控目標尺寸**：所有可點擊按鈕、連結與頁籤點擊區域至少 `44px × 44px`，相鄰按鈕保留足夠間距防誤觸。
> 3. **安全區留白**：固定底部按鈕或導覽列須加上 `padding-bottom: env(safe-area-inset-bottom)` 適配全螢幕手機橫條。
> 4. **零水平溢出**：頁面主體於 `375px` 寬度實測不得出現非預期橫向捲軸（表格與程式碼區塊須局部包覆捲動容器）。

---

## 5. 全學期 AI 與 Antigravity 實作貫穿地圖（Agents / Rules / Skills）

本課程不將 AI 視為「代寫作業的黑箱」，而是循序教導學生駕馭 **Google Antigravity** 的客製化與驗證體系，建立 AI 時代資工系工程師的核心工作流：

| 階段 | 對應章節 | 學習之 Antigravity 核心能力 | 專案客製化產出（納入 Git 版控） |
| :--- | :---: | :--- | :--- |
| **入門配置** | Ch01 | IDE 三大模式（Tab / `Cmd+I` / Agent）、沙盒安全與 `AGENTS.md` | `AGENTS.md`、`.agents/skills/rwd-audit/SKILL.md` |
| **品質護欄** | Ch02–04 | 分領域 Rules、**Modern Web Guidance 外掛**、Browser Subagent 桌機/手機截圖驗證 | `.agents/rules/html-a11y.md`、`mobile-rwd.md`、`.agents/skills/js-review/SKILL.md` |
| **契約與遷移** | Ch05–07 | **Spec-Driven 契約開發**、跨框架（React ⇄ Vue 3）與跨語言（Express ⇄ FastAPI）AI 遷移驗證 | `openapi.yaml`、`.agents/skills/framework-port/SKILL.md`、`.agents/rules/backend-clean.md` |
| **架構與治理** | Ch08–10 | **Planning Mode（ADR 架構審查）**、資安紅藍隊 Skill、Subagents 協同測試與 CI 門檻 | `.agents/skills/owasp-audit/SKILL.md`、期末專題完整 `.agents/` 工程規範 |

---

## 6. 與本系其他課程之知識銜接（避免重複、強調互補）

| 關聯課程（本教材庫） | 本課程（Web）之定位與互補重點 |
| :--- | :--- |
| **軟體工程（SE）** | SE 講授敏捷、需求與通用架構理論；Web Ch06 / Ch08 / Ch10 將其落地於 OpenAPI 契約、高併發 Web 系統演進與前端 CI/CD。 |
| **軟體品質保證（SQA）** | SQA 以 Java / JUnit / Mockito / 變異測試為核心；Web Ch10 聚焦瀏覽器端 Vitest、Playwright E2E、Lighthouse 效能與無障礙稽核。 |
| **使用者體驗設計（UX）** | UX 探討易用性原則與介面模式；Web Ch02 / Ch03 將無障礙語意、鍵盤焦點管理、`prefers-reduced-motion` 與響應式排版落地為標準程式碼。 |
| **軟體框架設計（Framework）** | Framework 探討 SOLID、IoC 與熱點／凍結點；Web Ch05 展示前端框架（React、Vue 3、Angular）如何以響應式引擎、元件生命週期與 DI 具體實現 IoC。 |

---

## 7. 目錄結構與建置規範（延續 `AGENTS.md`）

```text
Web/
├── plan.md                            # 本課程 10 章總規劃藍圖
├── index.html                         # Web 課程門戶（Grid/List 切換、雙語簡報與實習入口）
├── lab.html                           # 上機實習與講義互動閱讀器
├── .marprc.json / marp.config.mjs     # Marp 主題與編譯設定
├── Slide/
│   ├── themes/web-theme.css           # SQA 衍生青綠色系主題（含 EN ⇄ 繁 切換樣式）
│   ├── md-tw/                         # slide01t_*.md ~ slide10t_*.md（繁體中文）
│   ├── md-en/                         # slide01e_*.md ~ slide10e_*.md（英文 1:1 頁碼對應）
│   └── html/                          # 編譯後互動式簡報 HTML（PDF 待定案後統一編譯）
├── Lecture/
│   └── source/                        # ch01t_*.md ~ ch10t_*.md（講義手冊，無 ASCII 框線圖）
└── LabDemo/
    ├── README.md                      # 實習專案總索引
    ├── u01_intro/   ... u07_backend/  # ✅ Ch01–Ch07（已建置）
    └── u08_architecture/ ... u10_se_devops/ # 📋 Ch08–Ch10（待建置）
```

### 品質檢核標準（每章交付必檢）
1. **雙語精準對齊**：同一章 `md-tw` 與 `md-en` 總頁數 100% 相同，每頁皆附對應語言的深度學術簡報筆記（Presentation Notes，非口語順稿）。
2. **Marp 排版零瑕疵**：編譯後 `<section>` 不得殘留裸露 `**`、嚴禁 LaTeX 語法、繁體中文術語統一使用「**外掛**」（禁用「插件」）。
3. **LabDemo 與 Exercise 閉環**：每章皆提供「可獨立執行的實習範例（`demo/`）＋ 步驟手冊（`labXX_*.md`）＋ 2 題平衡選項 CCQ ＋ 課堂互動練習 ＋ 課後延伸作業」。

---

## 8. 後續建置前已拍板與待確認技術選型

| 決策項目 | 預設推薦方案 | 備選方案 | 備註 |
| :--- | :--- | :--- | :--- |
| **Ch05 前端框架** | ✅ **已拍板：React ＋ Vue 3 雙框架對照實作**（含四大渲染架構與引擎全景） | — | 透過 AI 時代「主實作＋跨框架遷移審查」讓學生看懂原理而非死背語法 |
| **Ch07 後端實作架構** | ✅ **已拍板（方案 C）：Node.js (Express) ⇄ Python (FastAPI) 雙後端契約對照**，前半部深入解析 **Django 全端單體架構** | — | 與 Ch05 前後呼應，現場示範「前端零修改、一鍵切換後端」並銜接 Ch08 單體與分離架構演進 |
| **Ch08 架構實習工具** | **Docker Compose（Nginx + 2× App + Redis）** | 純本機 Node Proxy | 若教室機未預裝 Docker，可附輕量 Node.js 替代腳本 |
| **批次建置順序** | 先建置 **Ch05–Ch07**（框架與全端），再建置 **Ch08–Ch10**（架構、資安與工程） | 單章逐章產出審閱 | 與 Ch01–Ch04 相同：先產出 Slide MD/HTML、LabDemo 與 Lecture MD，PDF 最後統一編譯 |
