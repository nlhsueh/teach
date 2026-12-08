---
marp: true
theme: web-theme
_class: lead
paginate: true
html: true
header: '網頁程式設計 (Web) | Ch05 前端框架'
footer: '[nlh·teach](https://nlhsueh.github.io/teach/) · [網頁程式設計 (Web)](../../index.html) <span class="footer-nav-group"><a class="footer-ch-nav" href="slide04t_js.html" title="上一章：Ch04 JavaScript" aria-label="上一章：Ch04 JavaScript">‹</a><a class="footer-ch-nav" href="slide06t_api.html" title="下一章：Ch06 Web API" aria-label="下一章：Ch06 Web API">›</a></span>'
---

# Ch05 前端架構演進與現代框架雙語實戰
### Frontend Architectures & Modern Frameworks (React ⇄ Vue 3)

薛念林 教授 (Professor Nien-Lin Hsueh)
逢甲大學資訊工程學系 · Department of Information Engineering and Computer Science, Feng Chia University

> 本章從 Ch04 命令式 DOM 的維護痛點切入，系統性梳理 **MPA ➔ SPA ➔ 混合式 Meta-Framework ➔ Islands** 四大渲染架構演進，剖析四大框架底層更新引擎，並以同一任務追蹤器實戰並排對照 **React 18+ ⇄ Vue 3**，最終建立 AI 時代的跨框架遷移與審查工程能力。

<!--
本章為「網頁程式設計」課程第五章，正式銜接前四章之原生 Web 平台基石（HTTP、語意化 HTML5、現代 CSS3 與 ES6+ DOM）進入現代前端框架工程領域。教學設計刻意跳脫單一框架語法背誦，轉而以資訊工程學系的系統觀點出發：先剖析頁面渲染架構（MPA、SPA、SSR+Hydration、Islands）對效能與搜尋引擎最佳化的影響，再從控制反轉 (Inversion of Control) 與響應式原理切入比較 React、Vue 3、Angular 與 Svelte 5 四大更新引擎，最後透過 React 與 Vue 3 雙版本 1 對 1 實作對照及 AI 遷移審查，培養學生跨框架遷移的底層實力。
-->

---
<!-- _class: outline-slide -->
<!-- header: '本章重點導讀' -->

## 本章重點導讀 (Chapter Outline)

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 架構演進與四大更新引擎

- [**5.1 頁面與渲染架構演進**](#3)：從 `UI = f(State)`、控制反轉 (IoC)、MPA/SPA/Hybrid/Islands 到請求水合時序模擬器
- [**5.2 四大框架底層更新引擎全景**](#12)：React VDOM/Fiber、`key={index}` 實測、Vue 3 ES6 Proxy 依賴追蹤與 Angular/Svelte 5
- [**5.3 React ⇄ Vue 3 核心實戰對照**](#25)：狀態衍生、清單表單、元件樹與單向資料流模擬器、副作用與四大陷阱

</div>
<div class="card">

### 現代生態、AI 遷移與實作演練

- [**5.4 現代元件化工程生態與樣式協作**](#42)：Hooks/Composables、SPA 路由、Store 爆炸半徑視覺化與 Testing Pyramid
- [**5.5 AI 時代跨框架工程與遷移審查**](#49)：規格驅動生成、React ⇄ Vue 3 實戰遷移與人工資安/無障礙審查表
- [**5.6 隨堂測驗、實驗與 Lab 05 雙框架實戰**](#54)：CCQ 1–4、Mini Proxy 挑戰、Study Sprint 雙版成品預覽與完整參考解答

</div>
</div>
<div class="callout">
🎯 <strong>貫穿全章的工程主軸：</strong>先理解 <strong>渲染架構與 IoC 控制反轉</strong>，再看懂 <strong>VDOM 與 Proxy 底層機制</strong>，並透過 <strong>5 個互動實驗室 + 畫面成品對照</strong> 徹底掌握 React ⇄ Vue 3 雙向遷移力！
</div>
</div>

<!--
本章共 24 頁，結構由宏觀架構推進至底層機制再落實到工程實戰。5.1 節建立網頁渲染架構的決策模型；5.2 節解構四大現代前端框架的狀態更新引擎並以 20 行原生 Proxy 程式碼破除黑箱；5.3 節透過 Study Sprint Task Tracker 並排對照 React 18+ 與 Vue 3 Composition API 之五大核心構面；5.4 與 5.5 節涵蓋現代前端生態系與 AI 輔助跨框架遷移之驗證紀律；5.6 節則透過兩題概念核對問答、小組 Proxy 實驗與雙版本 Lab 05 完成實作閉環。
-->

---
<!-- _class: lead -->
<!-- header: '5.1 頁面與渲染架構演進' -->

# 5.1 頁面與渲染架構演進
### Declarative `UI = f(State)`, IoC &amp; MPA ➔ SPA ➔ Hybrid ➔ Islands

> 不必每次資料異動都手動追蹤五個 DOM 節點，先決定伺服器與瀏覽器如何分工交付畫面。

<!--
本節從第四章原生 DOM 命令式寫法在狀態數量增加後的維護瓶頸切入，闡明現代前端「宣告式 UI = f(State)」與控制反轉 (Inversion of Control) 的軟體工程本質，並完整比較 MPA、SPA、Hybrid SSR+Hydration 與 Islands 四代渲染架構在首屏速度 (LCP)、SEO 與互動流暢度 (INP) 上的關鍵權衡。
-->

---
<!-- header: '5.1 頁面與渲染架構演進' -->

## 5.1 從 Ch04 命令式 DOM 到宣告式 `UI = f(State)` 與控制反轉

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Ch04 命令式 DOM 的規模化痛點

```javascript
// 每次資料異動，開發者必須手動同步 5 處 DOM！
function onTaskToggled(nextTasks) {
  renderTaskList(nextTasks);       // 1. 重建清單節點
  els.statDone.textContent = done; // 2. 更新完成數字
  els.statRate.textContent = rate; // 3. 更新完成率文字
  setProperty('--progress', rate); // 4. 同步 CSS 進度條
  renderGroupSummary(nextTasks);   // 5. 重繪分類統計
}
```

- 狀態轉移路徑呈 `O(N`<sup>`2`</sup>`)` 爆炸：漏更新任何一處即導致畫面與資料**狀態漂移 (State Drift)**。

</div>
<div class="card">

### 宣告式典範：`UI = f(State)` 與 IoC

- **宣告式介面 (Declarative UI)**：開發者只描述「給定狀態 `S`，畫面該長什麼樣」，**不再手寫** `createElement` / `replaceChildren` 變更步驟。
- **控制反轉 (Inversion of Control, IoC)**：
  - **函式庫 (Library)**：由你呼叫它（如 `lodash`）。
  - **框架 (Framework)**：遵循好萊塢原則「別呼叫我們，我們會在狀態變更時呼叫你的元件函式」並自動執行最小化 DOM 修補。

</div>
</div>
<div class="callout">
💡 <strong>銜接軟體框架設計觀點：</strong>現代前端框架以「<strong>凍結點</strong>（排程器與 Diff / 響應式引擎）」統一接管 DOM 同步，僅將「<strong>熱點</strong>（元件函式、狀態與事件處理）」留給工程師宣告。
</div>
</div>

<!--
在第四章 Study Sprint 實習中，即使透過不可變陣列與 replaceChildren() 保持程式碼整潔，每當任務狀態改變時，開發者仍須手動協調統計卡片、進度條、篩選清單、分類計數與復原按鈕五個獨立 DOM 區塊。當介面互動複雜度上升至數十個連動視圖時，命令式同步 (Imperative Synchronization) 的路徑組合呈二次方成長，極易出現畫面不一致。現代前端框架透過宣告式數學模型 UI = f(State) 與控制反轉 (Inversion of Control) 根本性解決此問題：框架接管「何時更新與如何最小化修改 DOM」的凍結點，開發者只需專注於狀態模型與純粹的介面映射規則。
-->

---
<!-- header: '5.1 頁面與渲染架構演進' -->

## 5.1 視覺剖析：命令式網狀同步 vs. 宣告式單向管線

<div class="card-deck">
<div class="two-columns">
<div class="card">

### ❌ 命令式：狀態轉換網 (`O(N²)` 失控)

<div class="web-svg-box">
<svg viewBox="0 0 460 220" role="img" aria-label="Imperative DOM O(N^2) sync spiderweb">
  <rect x="18" y="20" width="115" height="36" rx="8" fill="#fef2f2" stroke="#dc2626" stroke-width="1.5"/>
  <text x="75" y="43" text-anchor="middle" font-size="13" font-weight="700" fill="#991b1b">Add Task</text>
  <rect x="18" y="92" width="115" height="36" rx="8" fill="#fef2f2" stroke="#dc2626" stroke-width="1.5"/>
  <text x="75" y="115" text-anchor="middle" font-size="13" font-weight="700" fill="#991b1b">Toggle Done</text>
  <rect x="18" y="164" width="115" height="36" rx="8" fill="#fef2f2" stroke="#dc2626" stroke-width="1.5"/>
  <text x="75" y="187" text-anchor="middle" font-size="13" font-weight="700" fill="#991b1b">Filter Change</text>
  <rect x="315" y="16" width="128" height="32" rx="7" fill="#fff7ed" stroke="#ea580c" stroke-width="1.5"/>
  <text x="379" y="37" text-anchor="middle" font-size="12" font-weight="700" fill="#9a3412">&lt;ul&gt; Task List</text>
  <rect x="315" y="68" width="128" height="32" rx="7" fill="#fff7ed" stroke="#ea580c" stroke-width="1.5"/>
  <text x="379" y="89" text-anchor="middle" font-size="12" font-weight="700" fill="#9a3412">Done Counter</text>
  <rect x="315" y="120" width="128" height="32" rx="7" fill="#fff7ed" stroke="#ea580c" stroke-width="1.5"/>
  <text x="379" y="141" text-anchor="middle" font-size="12" font-weight="700" fill="#9a3412">--progress Bar</text>
  <rect x="315" y="172" width="128" height="32" rx="7" fill="#fff7ed" stroke="#ea580c" stroke-width="1.5"/>
  <text x="379" y="193" text-anchor="middle" font-size="12" font-weight="700" fill="#9a3412">Empty Badge</text>
  <g stroke="#dc2626" stroke-width="1.4" opacity="0.72" fill="none">
    <path d="M133 38 L315 32"/><path d="M133 38 L315 84"/><path d="M133 38 L315 136"/><path d="M133 38 L315 188"/>
    <path d="M133 110 L315 32"/><path d="M133 110 L315 84"/><path d="M133 110 L315 136"/>
    <path d="M133 182 L315 32"/><path d="M133 182 L315 188"/>
  </g>
  <text x="224" y="114" text-anchor="middle" font-size="11" font-weight="700" fill="#b91c1c" transform="rotate(-12 224 114)">漏改一條 = 狀態漂移</text>
</svg>
</div>

</div>
<div class="card">

### ✅ 宣告式：`State ➔ f(S) ➔ Minimal Patch`

<div class="web-svg-box">
<svg viewBox="0 0 460 220" role="img" aria-label="Declarative UI = f(State) single pipeline">
  <rect x="18" y="36" width="106" height="58" rx="10" fill="#ecfdf5" stroke="#0f766e" stroke-width="1.8"/>
  <text x="71" y="61" text-anchor="middle" font-size="13" font-weight="700" fill="#0f766e">State (S)</text>
  <text x="71" y="80" text-anchor="middle" font-size="11" fill="#334155">tasks / filter</text>
  <path d="M124 65 L164 65" stroke="#0f766e" stroke-width="2"/>
  <rect x="166" y="30" width="128" height="70" rx="10" fill="#eff6ff" stroke="#2563eb" stroke-width="1.8"/>
  <text x="230" y="57" text-anchor="middle" font-size="13" font-weight="700" fill="#1d4ed8">Framework IoC</text>
  <text x="230" y="76" text-anchor="middle" font-size="11" fill="#334155">UI = f(State)</text>
  <text x="230" y="91" text-anchor="middle" font-size="10" fill="#64748b">VDOM / Proxy Diff</text>
  <path d="M294 65 L334 65" stroke="#2563eb" stroke-width="2"/>
  <rect x="336" y="36" width="108" height="58" rx="10" fill="#f5f3ff" stroke="#7c3aed" stroke-width="1.8"/>
  <text x="390" y="61" text-anchor="middle" font-size="13" font-weight="700" fill="#6d28d9">Real DOM</text>
  <text x="390" y="80" text-anchor="middle" font-size="11" fill="#334155">精準最小修補</text>
  <path d="M390 94 L390 164 L71 164 L71 96" stroke="#7c3aed" stroke-width="1.8" stroke-dasharray="5 4" fill="none"/>
  <rect x="140" y="148" width="180" height="32" rx="16" fill="#faf5ff" stroke="#7c3aed" stroke-width="1.4"/>
  <text x="230" y="169" text-anchor="middle" font-size="11.5" font-weight="700" fill="#5b21b6">事件觸發 ➔ 只更新 State</text>
</svg>
</div>

</div>
</div>
<div class="callout">
🧭 <strong>核心心智模型：</strong>Ch04 你必須手動維繫「N 個動作 × M 個 DOM 區域」的交叉更新網；框架透過 <strong>單向狀態閉環</strong> 將複雜度從 <code>O(N×M)</code> 降維為純粹的 <code>UI = f(State)</code>。
</div>
</div>

<!--
這張雙欄對照圖將軟體工程中的耦合複雜度具象化：在命令式 DOM 開發中，每新增一個使用者操作（左側紅色節點）就必須檢查是否需要手動呼叫五個 DOM 區域的更新函式，只要漏寫一條連線便會在畫面上留下不一致的過期數字（稱為 State Drift 狀態漂移）。導入宣告式框架後，開發者只需專心撰寫「給定任何狀態 S 應呈現什麼視圖」的純函式映射 f(S)，事件處理器唯一職責是更新狀態物件，後續所有 DOM 差異計算與最小修補皆交由框架的控制反轉 (IoC) 引擎統一執行。
-->

---
<!-- header: '5.1 頁面與渲染架構演進' -->

## 5.1 渲染架構演進 (1)：MPA 傳統 SSR vs. SPA / CSR

<div class="card-deck">
<div class="flow-strip">
<div class="flow-node"><strong>1. MPA / 傳統 SSR</strong>每次換頁回伺服器重組整份 HTML</div>
<div class="flow-arrow">➔</div>
<div class="flow-node"><strong>2. SPA / CSR</strong>首次載入 JS Bundle，換頁僅交換 JSON</div>
<div class="flow-arrow">➔</div>
<div class="flow-node"><strong>3. 混合式 Meta-Framework</strong>首屏 SSR / SSG + 互動期 SPA 接管</div>
<div class="flow-arrow">➔</div>
<div class="flow-node"><strong>4. Islands 群島架構</strong>預設零 JS，僅互動元件局部水合</div>
</div>
<div class="two-columns">
<div class="card">

### MPA / 傳統伺服器端渲染 (Traditional SSR)

- **運作模式**：瀏覽器請求 `/tasks/12` ➔ 伺服器查資料庫並套用模板（Django / Rails / JSP）➔ 回傳完整 HTML。
- **優點**：首屏載入快（LCP 佳）、搜尋引擎爬蟲（SEO）原生友善、用戶端 JS 負擔極低。
- **痛點**：每次切換路由皆**整頁白屏重整**、狀態重置、伺服器 CPU 負擔隨連線數上升。

</div>
<div class="card">

### SPA / 用戶端渲染 (Client-Side Rendering)

- **運作模式**：伺服器只回傳空殼 `<div id="root"></div>` 與大型 JS Bundle ➔ 瀏覽器下載執行後呼叫 JSON API 動態建構 DOM。
- **優點**：換頁如原生 App 般絲滑無白屏、前後端透過 API 徹底解耦、可部署於純靜態 CDN。
- **痛點**：JS 下載解析完前呈現白屏（LCP 差）、低階手機主執行緒阻塞、SEO 須額外處理。

</div>
</div>
</div>

<!--
過去二十年 Web 前端架構歷經四個關鍵演進世代。第一代多頁應用程式 (Multi-Page Application, MPA) 由伺服器動態組裝完整 HTML，雖然首屏內容立即可見且天然利於 SEO，但每次點擊連結都必須重新下載與解析整份文件，無法支撐類似 Gmail 或 Figma 的高互動體驗。第二代單頁應用程式 (Single-Page Application, SPA) 搭配用戶端渲染 (CSR) 與瀏覽器 History API 徹底消除了整頁重整，使前後端得以透過 JSON API 解耦；但代價是將整個渲染管線搬到用戶端，導致初始 JavaScript Bundle 膨脹、白屏等待時間拉長以及社群分享預覽與 SEO 索引困難。
-->

---
<!-- header: '5.1 頁面與渲染架構演進' -->

## 5.1 請求與水合時間軸：MPA vs. SPA / CSR 效能落差圖

<div class="card-deck">
<div class="web-svg-box">
<svg viewBox="0 0 920 265" role="img" aria-label="MPA SSR vs SPA CSR request waterfall timeline">
  <text x="22" y="28" font-size="14" font-weight="700" fill="#0f766e">1. MPA 傳統 SSR（伺服器直出完整 HTML，首屏快但換頁整頁重載）</text>
  <rect x="22" y="42" width="136" height="30" rx="6" fill="#e2e8f0" stroke="#64748b"/>
  <text x="90" y="61" text-anchor="middle" font-size="11" font-weight="600" fill="#1e293b">Server DB+HTML</text>
  <rect x="164" y="42" width="210" height="30" rx="6" fill="#d1fae5" stroke="#0f766e" stroke-width="1.5"/>
  <text x="269" y="61" text-anchor="middle" font-size="11" font-weight="700" fill="#065f46">HTML 直達 ➔ 立即首屏 (LCP)</text>
  <rect x="380" y="42" width="122" height="30" rx="6" fill="#fef3c7" stroke="#d97706"/>
  <text x="441" y="61" text-anchor="middle" font-size="11" fill="#92400e">點擊連結換頁</text>
  <rect x="508" y="42" width="235" height="30" rx="6" fill="#fee2e2" stroke="#dc2626"/>
  <text x="625" y="61" text-anchor="middle" font-size="11" font-weight="700" fill="#991b1b">白屏等待 + 整頁 CSS/JS 重洗</text>
  <text x="22" y="114" font-size="14" font-weight="700" fill="#2563eb">2. SPA / CSR（空殼 HTML + 大包 JS Bundle，首屏白但切換極絲滑）</text>
  <rect x="22" y="128" width="76" height="30" rx="6" fill="#e2e8f0" stroke="#64748b"/>
  <text x="60" y="147" text-anchor="middle" font-size="11" fill="#1e293b">HTML 殼</text>
  <rect x="104" y="128" width="222" height="30" rx="6" fill="#fee2e2" stroke="#dc2626"/>
  <text x="215" y="147" text-anchor="middle" font-size="11" font-weight="700" fill="#991b1b">白屏：下載 &amp; 解析 JS Bundle</text>
  <rect x="332" y="128" width="165" height="30" rx="6" fill="#ffedd5" stroke="#ea580c"/>
  <text x="414" y="147" text-anchor="middle" font-size="11" fill="#9a3412">Fetch JSON (Spinner)</text>
  <rect x="503" y="128" width="170" height="30" rx="6" fill="#d1fae5" stroke="#0f766e" stroke-width="1.5"/>
  <text x="588" y="147" text-anchor="middle" font-size="11" font-weight="700" fill="#065f46">首次可互動 (LCP 晚)</text>
  <rect x="679" y="128" width="220" height="30" rx="6" fill="#dbeafe" stroke="#2563eb" stroke-width="1.5"/>
  <text x="789" y="147" text-anchor="middle" font-size="11" font-weight="700" fill="#1e40af">後續換頁：History API 零閃爍</text>
  <line x1="22" y1="186" x2="898" y2="186" stroke="#94a3b8" stroke-dasharray="4 4"/>
  <text x="22" y="210" font-size="12" font-weight="700" fill="#334155">⏱️ 關鍵 Web Vitals 指標讀法：</text>
  <text x="22" y="232" font-size="11" fill="#475569">• TTFB：伺服器算出第一批 HTML/JSON 所需時間　• LCP：主內容出現時刻（MPA 領先，CSR 須等 JS+API）</text>
  <text x="22" y="252" font-size="11" fill="#475569">• Soft Navigation：SPA 換頁不再重載 CSS/JS，僅抽換改變之資料區塊與 DOM，體感接近原生應用。</text>
</svg>
</div>
<div class="callout">
📊 <strong>一眼看穿權衡：</strong>MPA 把重活放在「每次換頁的伺服器與網路往返」；SPA 把代價集中放在「首次進站下載大包 JS 的白屏等待」。
</div>
</div>

<!--
時間軸瀑布圖能讓學生清楚區分首屏效能指標 (LCP) 與後續互動體驗 (INP / Soft Navigation) 的差異。傳統 MPA 在收到第一個 HTML 回應時就包含完整的 DOM 與文字，因此 LCP 極快且無需執行大量 JS；但每一次點擊超連結都必須捨棄整個頁面執行環境與狀態重新解析 CSS/JS。反之，純 SPA 伺服器回傳幾乎空白的 <div id="root"></div>，瀏覽器必須依序經歷「下載 JS Bundle ➔ 剖析並執行框架 ➔ 發起 API Fetch ➔ 渲染畫面」的四段串行等待，在低階手機與 4G 環境下會產生顯著的白屏延遲；然而一旦完成初始化，後續任何換頁都僅透過 History.pushState 與輕量 JSON 更新，實現接近零閃爍的切換體感。
-->

---
<!-- header: '5.1 頁面與渲染架構演進' -->

## 5.1 渲染架構演進 (2)：混合式 Meta-Framework 與 Islands 架構

<div class="card-deck">
<div class="flow-strip">
<div class="flow-node"><strong>Step 1 · Server SSR</strong>伺服器直出首屏 HTML</div>
<div class="flow-arrow">➔</div>
<div class="flow-node"><strong>Step 2 · First Paint</strong>瀏覽器立即繪製（LCP 達標）</div>
<div class="flow-arrow">➔</div>
<div class="flow-node"><strong>Step 3 · Hydration</strong>下載 JS 綁定事件與狀態</div>
<div class="flow-arrow">➔</div>
<div class="flow-node"><strong>Step 4 · SPA Mode</strong>後續換頁純用戶端絲滑切換</div>
</div>
<div class="two-columns">
<div class="card">

### 混合式 Meta-Framework（Next.js / Nuxt）

- **核心結合**：整合 **SSR**（動態首屏）、**SSG**（建置期預先產生靜態 HTML）與 **CSR**（水合後接管互動）。
- **水合 (Hydration) 隱性代價**：瀏覽器看到 HTML 後，仍須下載整頁 JS 重新建立元件樹與綁定事件；水合完成前點擊無反應（拖累 **INP / TTI**）。
- **進階解方**：React Server Components (RSC) 將純展示元件留在伺服器，零 JS 送往瀏覽器。

</div>
<div class="card">

### Islands 群島架構（如 Astro）

- **設計哲學**：把整個網頁視為一片**靜態 HTML 海洋**，只有真正需要互動的小區塊（搜尋列、購物車、輪播）才是**獨立水合的「島嶼」**。
- **局部選擇性水合 (Partial Hydration)**：
  - `client:load`：載入即水合（高優先互動）。
  - `client:visible`：捲動進入視口才下載該島嶼 JS。
- **跨框架混搭**：同一頁面可並存 React 島嶼與 Vue 島嶼。

</div>
</div>
</div>

<!--
為同時兼得 MPA 的首屏速度與 SPA 的流暢互動，第三代混合式全端元框架 (Meta-Frameworks，如 React 生態的 Next.js 與 Vue 生態的 Nuxt) 成為業界主流：首次進站由伺服器回傳完整 HTML (SSR) 或直接由 CDN 提供建置期產出的靜態頁 (SSG)，再於瀏覽器端進行水合 (Hydration) 掛載事件監聽器，之後的站內導覽則無縫切換為 SPA 模式。然而全頁水合仍須傳輸大量與靜態內容無關的 JavaScript，形成所謂「看得到卻點不動」的 Uncanny Valley 現象；因此第四代 Islands Architecture（以 Astro 為代表）提出「預設零 JS、僅針對互動孤島延遲局部水合」的典範，使內容型網站的 Core Web Vitals 達到極致表現。
-->

---
<!-- header: '5.1 頁面與渲染架構演進' -->

## 5.1 視覺剖析：Streaming SSR、RSC 零套件與 Islands 局部水合

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 🌊 Hybrid 全頁水合之痛：Uncanny Valley

<div class="web-svg-box">
<svg viewBox="0 0 460 225" role="img" aria-label="Full Hydration Uncanny Valley vs Islands">
  <rect x="20" y="18" width="420" height="44" rx="8" fill="#dbeafe" stroke="#2563eb"/>
  <text x="230" y="45" text-anchor="middle" font-size="12.5" font-weight="700" fill="#1e40af">Header 導覽 + 靜態文章 (純展示無須互動)</text>
  <rect x="20" y="74" width="420" height="60" rx="8" fill="#fef2f2" stroke="#dc2626" stroke-dasharray="5 3"/>
  <text x="230" y="98" text-anchor="middle" font-size="12.5" font-weight="700" fill="#991b1b">⚠️ 全頁 Hydration 強制下載整頁元件 JS</text>
  <text x="230" y="118" text-anchor="middle" font-size="11" fill="#7f1d1d">畫面已出現但主執行緒忙於掛載事件 ➔ 按鈕「看得到、點不動」</text>
  <rect x="20" y="148" width="420" height="60" rx="8" fill="#ecfdf5" stroke="#0f766e"/>
  <text x="230" y="172" text-anchor="middle" font-size="12.5" font-weight="700" fill="#065f46">✅ React Server Components (RSC) 解法</text>
  <text x="230" y="192" text-anchor="middle" font-size="11" fill="#064e3b">純伺服端元件（如 Markdown 解析庫）JS Bundle 永遠不傳給瀏覽器！</text>
</svg>
</div>

</div>
<div class="card">

### 🏝️ Astro Islands：靜態海洋上的互動孤島

<div class="web-svg-box">
<svg viewBox="0 0 460 225" role="img" aria-label="Astro Islands Partial Hydration">
  <rect x="16" y="14" width="428" height="196" rx="10" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.5"/>
  <text x="32" y="38" font-size="12" font-weight="700" fill="#475569">🌊 靜態 HTML 海洋（0 KB JavaScript）</text>
  <rect x="28" y="48" width="404" height="38" rx="7" fill="#fef3c7" stroke="#d97706" stroke-width="1.6"/>
  <text x="230" y="71" text-anchor="middle" font-size="12" font-weight="700" fill="#92400e">🏝️ Island 1：即時搜尋列 (client:load — 優先水合)</text>
  <rect x="28" y="96" width="235" height="96" rx="7" fill="#e2e8f0" stroke="#94a3b8"/>
  <text x="145" y="138" text-anchor="middle" font-size="12" font-weight="700" fill="#334155">純靜態課程講義內文</text>
  <text x="145" y="158" text-anchor="middle" font-size="11" fill="#64748b">零水合開銷 · 瞬間繪製</text>
  <rect x="275" y="96" width="157" height="96" rx="7" fill="#d1fae5" stroke="#0f766e" stroke-width="1.6"/>
  <text x="353" y="136" text-anchor="middle" font-size="12" font-weight="700" fill="#065f46">🏝️ Island 2</text>
  <text x="353" y="154" text-anchor="middle" font-size="11" fill="#064e3b">互動隨堂測驗</text>
  <text x="353" y="172" text-anchor="middle" font-size="10.5" font-weight="700" fill="#0f766e">client:visible 才載入</text>
</svg>
</div>

</div>
</div>
</div>

<!--
本頁視覺化展示現代第三代與第四代渲染架構如何解決傳統全頁水合 (Full Hydration) 的瓶頸。當 Next.js 或 Nuxt 採用整頁水合時，即使畫面中有九成是無需互動的靜態段落，瀏覽器仍必須下載對應的元件 JS 程式碼與資料副本並重跑一次元件函式來綁定事件，這在低階裝置上容易出現畫面可見卻卡頓無反應的 Uncanny Valley。對此，React Server Components (RSC) 選擇將零互動的伺服器元件永久留在伺服端執行，完全不納入瀏覽器 Bundle；而 Astro Islands 架構更徹底以「預設零 JS 的純靜態 HTML 海洋」為主體，僅針對局部互動元件依 client:load、client:idle 或 client:visible 指令選擇性延遲水合。
-->

---
<!-- header: '5.1 頁面與渲染架構演進' -->

## 5.1 互動實驗室：四大渲染架構時序與指標模擬器

<div class="card-deck">
<div class="web-lab-stage" id="ch05-arch-lab">
<div class="web-lab-toolbar">
  <button type="button" class="web-lab-btn is-active" data-arch="mpa">MPA / 傳統 SSR</button>
  <button type="button" class="web-lab-btn" data-arch="spa">SPA / CSR (React/Vue)</button>
  <button type="button" class="web-lab-btn" data-arch="hybrid">Hybrid (Next.js / Nuxt)</button>
  <button type="button" class="web-lab-btn" data-arch="islands">Islands (Astro)</button>
</div>
<div class="web-lab-grid">
  <div class="web-lab-panel">
    <h4>請求 ➔ 首屏 ➔ 可互動瀑布流模擬</h4>
    <div id="arch-waterfall" class="el-queue-box" style="min-height: 185px;"></div>
    <div id="arch-metrics" style="display:flex; gap:8px; flex-wrap:wrap; margin-top:8px;"></div>
  </div>
  <div class="web-lab-panel">
    <h4>工程行為分析與適用場景</h4>
    <div class="web-lab-console" id="arch-console" style="min-height: 140px;"></div>
    <div class="callout" style="margin-top:8px;" id="arch-advice"></div>
  </div>
</div>
</div>
</div>

<!--
透過此互動實驗室，教師可於課堂上即時切換 MPA、SPA/CSR、Hybrid Meta-Framework 與 Islands 四種渲染模式，讓學生對比瀏覽器在相同 4G 行動網路條件下的 TTFB、FCP/LCP、TTI/INP、SEO 友善度與 Client JS Bundle 大小差異。特別值得觀察 Hybrid 模式在 FCP 與 TTI 之間的水合空窗期 (Hydration Gap)，以及 Islands 架構如何靠零 JS 靜態輸出同時達成極短 FCP 與極低主執行緒占用。
-->

---
<!-- header: '5.1 頁面與渲染架構演進' -->

## 5.1 Web 渲染架構選型決策矩陣

<div class="card-deck">

| 比較構面 | MPA / 傳統 SSR (Django / Rails) | SPA / CSR (Vite + React / Vue) | 混合式 Meta-Framework (Next.js / Nuxt) | Islands 群島架構 (Astro) |
| :--- | :--- | :--- | :--- | :--- |
| **首屏繪製 (LCP)** | 快（直出 HTML） | 較慢（須等 JS + API） | **極快**（SSR / SSG 首屏） | **最快**（純靜態優先） |
| **SEO 與分享預覽** | 原生最佳 | 弱（爬蟲須執行 JS） | **極佳**（完整 HTML 語意） | **極佳**（純 HTML 輸出） |
| **互動流暢度 (INP)** | 換頁會整頁重整 | **極佳**（載入後零重整） | 佳（須控管水合成本） | **極佳**（主執行緒極輕） |
| **伺服器與維運成本** | 中高（每次請求渲染） | **最低**（靜態 CDN 託管） | 中高（需 Node / Edge 執行環境） | **極低**（多數頁面靜態） |
| **最佳適用場景** | 傳統後台、CRUD 企業系統 | 登入後儀表板、Canvas / IDE 應用 | 電商平台、SaaS 行銷與產品整合站 | 技術文件、部落格、課程門戶、媒體站 |

<div class="callout">
📌 <strong>資工系架構選型準則（YAGNI）：</strong>沒有「唯一最好」的架構，只有「最契合需求邊界」的權衡——登入後重度互動的內部系統選 <strong>SPA</strong>；需公開搜尋與高轉換的電商選 <strong>Next.js / Nuxt</strong>；內容閱讀為主則優先考慮 <strong>Islands / SSG</strong>。
</div>
</div>

<!--
軟體架構的核心在於權衡 (Trade-off) 而非盲目追隨流行。本決策矩陣統整四種渲染架構在五個關鍵工程指標上的表現：若系統屬於需登入驗證的後台儀表板或線上協作工具（如 Figma、管理系統），SEO 並非需求且高互動最關鍵，純 SPA 搭配靜態託管反而是維運成本最低的選擇；若是電商與公開內容服務，首屏速度與搜尋排名直接影響營收，則應導入 Next.js/Nuxt 的混合渲染或 RSC；而課程入口網、技術文件與新聞媒體 90% 以上為靜態閱讀內容，採用 Astro Islands 架構能將用戶端 JavaScript 體積縮減一個數量級。
-->

---
<!-- _class: lead -->
<!-- header: '5.2 四大框架底層更新引擎全景' -->

# 5.2 四大框架底層更新引擎全景
### React VDOM / Fiber, Vue 3 ES6 Proxy, Angular Signals &amp; Svelte 5

> 框架語法會迭代，但「虛擬樹比對」與「細粒度依賴追蹤」兩大底層演算法始終主導所有前端引擎。

<!--
本節從系統底層演算法視角拆解現代四大前端框架的核心機制，不再停留在表面語法比較，而是透過樹狀比對示意圖、key={index} 實測錯誤模擬器與 20 行原生 ES6 Proxy 引擎追蹤實驗，幫助學生徹底看透 Reactivity 的實作真相。
-->

---
<!-- header: '5.2 四大框架底層更新引擎全景' -->

## 5.2 底層更新引擎 (1)：React Virtual DOM vs. Vue 3 ES6 Proxy

<div class="card-deck">
<div class="two-columns">
<div class="card">

### ⚛️ React：Virtual DOM + 協調演算法 (Reconciliation)

- **核心理念（Pull / 函式重算）**：狀態更新時，從該元件起**重新執行整棵子樹函式**，產出新的輕量 JS 物件樹（Virtual DOM）。
- **Diffing 與 Fiber 排程**：
  - 比對新舊兩棵 VDOM 樹（同層比較 + 依 `key` 識別清單移動），僅將最小差異（Patch）提交至真實 DOM。
  - **React Fiber** 將大型更新切為可中斷工作單元，優先回應輸入事件以保 **INP** 流暢。
- **開發心智**：強調**不可變資料 (Immutability)** 與純函式推導。

</div>
<div class="card">

### 💚 Vue 3：ES6 `Proxy` 細粒度響應式追蹤

- **核心理念（Push / 依賴訂閱）**：利用 ES6 `Proxy` 攔截物件屬性的讀取 (`get`) 與寫入 (`set`)，自動建立「屬性 ➔ 對應元件／計算值」依賴圖。
- **編譯期最佳化 + 精準更新**：
  - 狀態變更時僅通知相依元件重新渲染，並結合模板編譯器的 **Patch Flags** 跳過靜態節點比對。
  - 免除手動撰寫 `useMemo` / `useEffect` 依賴陣列的認知負擔。
- **開發心智**：直覺操作 `.value` 與宣告式模板指令（`v-for`、`v-if`、`v-model`）。

</div>
</div>
<div class="callout">
🔍 <strong>本質差異一句話：</strong>React 預設是「<strong>狀態變了 ➔ 重算子樹再 Diff 找差異</strong>」（所以需要不可變更新與記憶化）；Vue 3 是「<strong>Proxy 早就記住誰用了這個欄位 ➔ 直接精準通知更新</strong>」。
</div>
</div>

<!--
理解框架底層更新引擎能讓工程師一眼看穿各種 API 設計背後的因果關係。React 採用「粗粒度重新執行 + Virtual DOM 協調」策略：呼叫 setState 後，React 透過 Object.is() 檢查參考是否改變，若改變則重新呼叫元件函式產生新的 React Element 樹，再經由 Fiber 架構的雙緩衝樹比對 (Reconciliation) 計算最小 DOM 操作集合；這正是為何 React 嚴格要求不可變更新（否則 Object.is 判定未變而跳過重繪）並提供 useMemo 避免昂貴重算。相對地，Vue 3 在執行期以 ES6 Proxy 實作細粒度依賴追蹤 (Track & Trigger)，搭配模板編譯器靜態標記動態節點 (Block Tree 與 Patch Flags)，在開發直覺與執行效能間取得高度平衡。
-->

---
<!-- header: '5.2 四大框架底層更新引擎全景' -->

## 5.2 視覺剖析：React Virtual DOM 同層比對 (`O(n)` Diffing)

<div class="card-deck">
<div class="web-svg-box">
<svg viewBox="0 0 920 270" role="img" aria-label="React VDOM Tree Diffing O(n) Heuristics">
  <text x="155" y="26" text-anchor="middle" font-size="14" font-weight="700" fill="#475569">Old Virtual DOM (Render t0)</text>
  <rect x="110" y="42" width="90" height="34" rx="8" fill="#f1f5f9" stroke="#64748b"/>
  <text x="155" y="64" text-anchor="middle" font-size="12" font-weight="700" fill="#1e293b">&lt;ul&gt;</text>
  <path d="M135 76 L72 114 M175 76 L238 114" stroke="#64748b" stroke-width="1.5"/>
  <rect x="20" y="114" width="108" height="36" rx="7" fill="#f1f5f9" stroke="#64748b"/>
  <text x="74" y="136" text-anchor="middle" font-size="11.5" fill="#1e293b">li key="A" (done:false)</text>
  <rect x="184" y="114" width="108" height="36" rx="7" fill="#f1f5f9" stroke="#64748b"/>
  <text x="238" y="136" text-anchor="middle" font-size="11.5" fill="#1e293b">li key="B" (done:false)</text>
  <text x="455" y="92" text-anchor="middle" font-size="13" font-weight="700" fill="#0f766e">Reconciler O(n)</text>
  <path d="M312 104 L588 104" stroke="#0f766e" stroke-width="2.2"/>
  <text x="455" y="126" text-anchor="middle" font-size="11.5" fill="#334155">1. 只比同一層級（不跨層移樹）</text>
  <text x="455" y="146" text-anchor="middle" font-size="11.5" fill="#334155">2. 型別不同 ➔ 直接銷毀重建</text>
  <text x="455" y="166" text-anchor="middle" font-size="11.5" fill="#334155">3. 清單靠穩定 key 識別搬移/保留</text>
  <text x="745" y="26" text-anchor="middle" font-size="14" font-weight="700" fill="#2563eb">New Virtual DOM (Render t1)</text>
  <rect x="700" y="42" width="90" height="34" rx="8" fill="#dbeafe" stroke="#2563eb"/>
  <text x="745" y="64" text-anchor="middle" font-size="12" font-weight="700" fill="#1e40af">&lt;ul&gt;</text>
  <path d="M725 76 L646 114 M765 76 L836 114" stroke="#2563eb" stroke-width="1.5"/>
  <rect x="572" y="114" width="148" height="36" rx="7" fill="#fef3c7" stroke="#d97706" stroke-width="1.6"/>
  <text x="646" y="136" text-anchor="middle" font-size="11" font-weight="700" fill="#92400e">li key="C" (新增插入)</text>
  <rect x="744" y="114" width="154" height="36" rx="7" fill="#d1fae5" stroke="#0f766e" stroke-width="1.6"/>
  <text x="821" y="136" text-anchor="middle" font-size="11" font-weight="700" fill="#065f46">li key="A" (復用移位!)</text>
  <rect x="20" y="192" width="880" height="62" rx="10" fill="#f8fafc" stroke="#cbd5e1"/>
  <text x="40" y="218" font-size="12.5" font-weight="700" fill="#0f766e">✅ Commit 階段提交至 Real DOM 的最小指令：</text>
  <text x="40" y="240" font-size="12" fill="#334155">• 僅執行 ul.prepend(createElement('li#C')) 並保留既有 DOM 節點 A 與 B，避免銷毀子樹內部游標焦點與輸入草稿！</text>
</svg>
</div>
<div class="callout">
⚡ <strong>為何從 <code>O(n<sup>3</sup>)</code> 降為 <code>O(n)</code>：</strong>通用樹比對演算法複雜度高達 <code>O(n<sup>3</sup>)</code>，React 藉由「同層比較、異型拆毀、穩定 Key 識別」三大啟發式假設達成線性時間複雜度。
</div>
</div>

<!--
經典通用樹編輯距離演算法的計算複雜度高達 O(n^3)，無法在每幀 16ms 內完成上千個節點的比較。React Virtual DOM 的協調演算法 (Reconciliation) 引入了三項工程啟發式規則，將時間複雜度成功降為線性 O(n)：(1) 只在相同層級比較節點，不追蹤跨層移動的元件；(2) 若元素類型改變（例如 div 變 span 或 CompA 變 CompB），直接卸載整棵舊子樹並重新掛載；(3) 在陣列清單渲染中依賴開發者提供的穩定唯一 key，讓引擎精確辨識節點是被新增、刪除或單純移動，進而安全復用原有的真實 DOM 節點與元件局部狀態。
-->

---
<!-- header: '5.2 四大框架底層更新引擎全景' -->

## 5.2 `key={index}` 陷阱透視：為何開頭插入會讓輸入狀態錯亂？

<div class="card-deck">
<div class="two-columns">
<div class="card">

### ❌ 錯誤示範：`key={index}` 造成 DOM 張冠李戴

```jsx
{tasks.map((t, index) => (
  <TaskRow key={index} title={t.title} />
))}
```

<div class="ui-preview">
  <div class="ui-preview-head">Render 結果：在最前方插入新任務 C 後...</div>
  <div style="font-size:13px; display:grid; gap:6px;">
    <div style="padding:6px 8px; border:1px solid #dc2626; border-radius:6px; background:#fef2f2;">
      <strong>key=0 (C: 新任務)</strong> ➔ <input type="text" value="A 的手寫備註!" readonly style="width:155px; font-size:12px; border:1px solid #dc2626; padding:2px 6px;"> <span style="color:#dc2626; font-weight:700;">❌ 黏錯列!</span>
    </div>
    <div style="padding:6px 8px; border:1px solid #cbd5e1; border-radius:6px; background:#fff;">
      <strong>key=1 (A: 舊任務)</strong> ➔ <input type="text" value="" placeholder="備註不見了..." readonly style="width:155px; font-size:12px; border:1px solid #cbd5e1; padding:2px 6px;">
    </div>
  </div>
</div>

</div>
<div class="card">

### ✅ 正確作法：永遠綁定穩定資料主鍵 `key={t.id}`

```jsx
{tasks.map((t) => (
  <TaskRow key={t.id} title={t.title} />
))}
```

<div class="ui-preview">
  <div class="ui-preview-head">Render 結果：框架追蹤 ID 把 DOM 整列往下移</div>
  <div style="font-size:13px; display:grid; gap:6px;">
    <div style="padding:6px 8px; border:1px solid #0f766e; border-radius:6px; background:#ecfdf5;">
      <strong>key="t-99" (C: 新任務)</strong> ➔ <input type="text" value="" placeholder="乾淨新空白列" readonly style="width:155px; font-size:12px; border:1px solid #0f766e; padding:2px 6px;">
    </div>
    <div style="padding:6px 8px; border:1px solid #0f766e; border-radius:6px; background:#fff;">
      <strong>key="t-1" (A: 舊任務)</strong> ➔ <input type="text" value="A 的手寫備註!" readonly style="width:155px; font-size:12px; border:1px solid #0f766e; padding:2px 6px;"> <span style="color:#0f766e; font-weight:700;">✅ 跟著 A 走!</span>
    </div>
  </div>
</div>

</div>
</div>
<div class="callout-warn">
⚠️ <strong>Vue 的 <code>v-for</code> 亦適用同一原則：</strong>凡清單有排序、過濾、刪除或開頭插入，React 與 Vue 皆嚴禁用陣列索引 <code>index</code> 當作 <code>key</code>！
</div>
</div>

<!--
這是初學者最常困惑卻最容易在實務中製造隱蔽 Bug 的情境：當使用陣列索引 key={index} 時，在清單頂端插入一筆新資料 C，原本索引為 0 的任務 A 變成了索引 1。從 Reconciler 的視角來看，key=0 與 key=1 依然存在於畫面上，於是引擎只更新了 key=0 節點的文字標題為 C，卻「復用」了原本屬於 A 的底層 <input> DOM 節點及其非受控輸入內容！結果導致使用者原本幫任務 A 打的備註停留在視覺第一列的新任務 C 上面。解決之道永遠是使用資料本身全域唯一且穩定的識別碼（如 task.id）。
-->

---
<!-- header: '5.2 四大框架底層更新引擎全景' -->

## 5.2 互動實驗室：VDOM `key={index}` vs. `key={item.id}` 狀態錯位模擬器

<div class="card-deck">
<div class="web-lab-stage" id="ch05-key-lab">
<div class="web-lab-toolbar">
  <button type="button" class="web-lab-btn is-active" data-keymode="index">❌ 模式：key={index}</button>
  <button type="button" class="web-lab-btn" data-keymode="id">✅ 模式：key={task.id}</button>
  <button type="button" class="web-lab-btn" id="keylab-prepend">➕ 在開頭插入 Urgent 任務</button>
  <button type="button" class="web-lab-btn" id="keylab-reset">↺ 重置清單</button>
</div>
<div class="web-lab-grid">
  <div class="web-lab-panel">
    <h4>模擬瀏覽器真實 DOM 列（請觀察「備註輸入框」跟誰走！）</h4>
    <div id="keylab-rows" style="display:grid; gap:7px;"></div>
  </div>
  <div class="web-lab-panel">
    <h4>Reconciler 比對紀錄</h4>
    <div class="web-lab-console" id="keylab-console" style="min-height: 155px;"></div>
    <div style="margin-top:8px; font-size:13px; color:#334155;" id="keylab-tip"></div>
  </div>
</div>
</div>
</div>

<!--
教師可於課堂直接操作本模擬器：預設任務「Write Ch05 Quiz」內部保留著一則未綁定的非受控 DOM 備註「記得檢查邊界案例」。在「key={index}」模式下點擊「在開頭插入 Urgent 任務」，真實瀏覽器中的輸入框 DOM 會停留在索引 0，導致備註瞬間錯掛到新任務 Urgent 身上；切換到「key={task.id}」再點擊一次插入，便會清楚看到 DOM 備註連同原本任務一起安全下移，徹底建立 key 識別碼的直覺。
-->

---
<!-- header: '5.2 四大框架底層更新引擎全景' -->

## 5.2 React Fiber 可中斷排程與 Vue 3 Proxy 依賴圖

<div class="card-deck">
<div class="two-columns">
<div class="card">

### ⚛️ React Fiber：可切片優先權排程

<div class="web-svg-box">
<svg viewBox="0 0 460 220" role="img" aria-label="React Fiber Interruptible Scheduling Lanes">
  <text x="16" y="24" font-size="12" font-weight="700" fill="#2563eb">16.6ms 瀏覽器單幀預算 (60 FPS)</text>
  <rect x="16" y="38" width="95" height="34" rx="6" fill="#dbeafe" stroke="#2563eb"/>
  <text x="63" y="59" text-anchor="middle" font-size="11" font-weight="700" fill="#1e40af">Diff Chunk 1</text>
  <rect x="120" y="38" width="110" height="34" rx="6" fill="#fee2e2" stroke="#dc2626" stroke-width="1.6"/>
  <text x="175" y="59" text-anchor="middle" font-size="11" font-weight="700" fill="#991b1b">⚡ 使用者打字輸入!</text>
  <rect x="239" y="38" width="95" height="34" rx="6" fill="#dbeafe" stroke="#2563eb"/>
  <text x="286" y="59" text-anchor="middle" font-size="11" font-weight="700" fill="#1e40af">Diff Chunk 2</text>
  <rect x="343" y="38" width="98" height="34" rx="6" fill="#d1fae5" stroke="#0f766e"/>
  <text x="392" y="59" text-anchor="middle" font-size="11" font-weight="700" fill="#065f46">Commit DOM</text>
  <path d="M175 74 L175 110" stroke="#dc2626" stroke-width="1.6"/>
  <rect x="16" y="114" width="426" height="90" rx="8" fill="#f8fafc" stroke="#cbd5e1"/>
  <text x="30" y="138" font-size="12" font-weight="700" fill="#0f766e">Fiber 雙緩衝與並行特性 (Concurrent Features)：</text>
  <text x="30" y="160" font-size="11.5" fill="#334155">• 把遞迴 Diff 改為「鏈結串列 Fiber 節點」，每 5ms 讓出主執行緒。</text>
  <text x="30" y="180" font-size="11.5" fill="#334155">• 搭配 <code>startTransition()</code>，高優先輸入永遠不卡於大型列表篩選！</text>
</svg>
</div>

</div>
<div class="card">

### 💚 Vue 3 Proxy：`WeakMap ➔ Map ➔ Set`

<div class="web-svg-box">
<svg viewBox="0 0 460 220" role="img" aria-label="Vue 3 Proxy WeakMap Track and Trigger Graph">
  <rect x="16" y="26" width="122" height="58" rx="8" fill="#ecfdf5" stroke="#0f766e" stroke-width="1.6"/>
  <text x="77" y="50" text-anchor="middle" font-size="12" font-weight="700" fill="#065f46">WeakMap</text>
  <text x="77" y="70" text-anchor="middle" font-size="11" fill="#334155">target (state 物件)</text>
  <path d="M138 55 L168 55" stroke="#0f766e" stroke-width="1.8"/>
  <rect x="170" y="20" width="116" height="86" rx="8" fill="#eff6ff" stroke="#2563eb" stroke-width="1.6"/>
  <text x="228" y="42" text-anchor="middle" font-size="12" font-weight="700" fill="#1d4ed8">Map (Keys)</text>
  <rect x="182" y="52" width="92" height="20" rx="4" fill="#dbeafe"/>
  <text x="228" y="66" text-anchor="middle" font-size="11" font-weight="700" fill="#1e40af">'count'</text>
  <rect x="182" y="78" width="92" height="20" rx="4" fill="#f1f5f9"/>
  <text x="228" y="92" text-anchor="middle" font-size="11" fill="#64748b">'theme'</text>
  <path d="M274 62 L308 62" stroke="#2563eb" stroke-width="1.8"/>
  <rect x="310" y="22" width="132" height="66" rx="8" fill="#faf5ff" stroke="#7c3aed" stroke-width="1.6"/>
  <text x="376" y="44" text-anchor="middle" font-size="12" font-weight="700" fill="#6d28d9">Set (Effects)</text>
  <text x="376" y="64" text-anchor="middle" font-size="11" fill="#334155">renderCard()</text>
  <text x="376" y="80" text-anchor="middle" font-size="11" fill="#334155">syncTitle()</text>
  <rect x="16" y="130" width="426" height="74" rx="8" fill="#f8fafc" stroke="#cbd5e1"/>
  <text x="30" y="154" font-size="12" font-weight="700" fill="#065f46">精準攔截不重跑無關元件：</text>
  <text x="30" y="175" font-size="11.5" fill="#334155">• <strong>Track (get)</strong>：只把真正讀到 <code>'count'</code> 的 effect 登記進 Set。</text>
  <text x="30" y="194" font-size="11.5" fill="#334155">• <strong>Trigger (set)</strong>：改 <code>state.theme</code> 不觸發 <code>renderCard()</code>！</text>
</svg>
</div>

</div>
</div>
</div>

<!--
左圖展示 React 16 之後徹底重寫的 Fiber 排程架構：舊版 Stack Reconciler 一旦開始遞迴比對大型元件樹便無法中斷，容易造成輸入掉幀；Fiber 將樹狀節點轉化為包含 child、sibling、return 指標的鏈結串列工作單元，得以每 5ms 暫停將控制權還給瀏覽器處理高優先權的點擊與打字輸入。右圖則揭露 Vue 3 的空間換時間策略：透過 ES6 Proxy 搭配三層雜湊結構（WeakMap ➔ Map ➔ Set），Vue 在第一次執行時自動建好「屬性鍵 ➔ 依賴副作用」的精準雙向訂閱表，未來寫入某個欄位時無需重新執行無關元件即可精準觸發目標更新。
-->

---
<!-- header: '5.2 四大框架底層更新引擎全景' -->

## 5.2 底層更新引擎 (2)：Angular Signals+DI 與 Svelte 5 編譯期零 VDOM

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 🅰️ Angular：企業級 DI 容器 + Signals

- **全家桶架構**：原生內建強型別 TypeScript、依賴注入 (**DI**) 容器、Router、表單驗證與 HTTP 攔截器，高度契合大型企業團隊規範（近似後端 Spring Boot 思維）。
- **現代化演進（Signals & Zoneless）**：
  - 早期仰賴 `Zone.js` 攔截所有非同步事件並全樹髒值檢查。
  - 現代 Angular 全面引入細粒度 **`signal()` / `computed()`**，朝無 Zone.js 之精準局部更新演進。

</div>
<div class="card">

### 🔥 Svelte 5：編譯期架構 + Runes（零 VDOM）

- **核心顛覆**：Svelte 不是執行期龐大框架，而是**編譯器 (Compiler)**！在建置期直接把元件轉譯成精準操作真實 DOM 的原生 JS 指令。
- **Runes 響應式原語（Svelte 5）**：
  - 使用 `$state()`、`$derived()` 與 `$effect()`（底層同樣基於 **Signals** 響應圖），徹底消除 Virtual DOM 記憶體與 Diff 開銷。
  - 產出 Bundle 極小、啟動極快，特別適合嵌入式微前端與效能敏感介面。

</div>
</div>
<div class="callout">
🌐 <strong>2025+ 前端匯流趨勢：</strong>除 React 推進 <strong>React Compiler（自動記憶化）</strong>外，Vue、Angular、Svelte 5 與 SolidJS 已全面匯流至「<strong>細粒度 Signals 依賴圖</strong>」的共同演算法基礎！
</div>
</div>

<!--
除了市佔率最高的 React 與 Vue 3，認識 Angular 與 Svelte 5 能讓學生掌握完整的前端技術光譜。Angular 以完整的依賴注入系統 (Dependency Injection) 與嚴謹的架構規範在金融、電信與大型企業系統占有一席之地，且近年透過導入 Signals 逐步擺脫傳統 Zone.js 帶來的全樹髒值檢查開銷。Svelte 則開創「編譯期取代執行期 Virtual DOM」的路線，Svelte 5 更透過 Runes ($state, $derived, $effect) 將編譯期語法與細粒度 Signals 圖結合，讓響應式邏輯能跨越單一元件檔案複用。整體而言，現代前端框架正朝向「編譯期最佳化 + 細粒度依賴追蹤」全面收斂。
-->

---
<!-- header: '5.2 四大框架底層更新引擎全景' -->

## 5.2 細粒度訊號圖 (Signals) vs. 編譯期直接改寫 DOM (`$state`)

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 🔗 Signals 推送-拉取圖 (Angular / Svelte / Solid)

<div class="web-svg-box">
<svg viewBox="0 0 460 215" role="img" aria-label="Signals Push-Pull Dependency Graph">
  <rect x="20" y="28" width="120" height="44" rx="8" fill="#dbeafe" stroke="#2563eb" stroke-width="1.6"/>
  <text x="80" y="48" text-anchor="middle" font-size="12" font-weight="700" fill="#1e40af">Signal: count</text>
  <text x="80" y="64" text-anchor="middle" font-size="11" fill="#334155">0 ➔ 1 (Dirty!)</text>
  <path d="M140 50 L184 50" stroke="#2563eb" stroke-width="1.8"/>
  <rect x="186" y="28" width="126" height="44" rx="8" fill="#fef3c7" stroke="#d97706" stroke-width="1.6"/>
  <text x="249" y="48" text-anchor="middle" font-size="12" font-weight="700" fill="#92400e">Computed: doubled</text>
  <text x="249" y="64" text-anchor="middle" font-size="11" fill="#334155">僅標記髒值 (Lazy)</text>
  <path d="M312 50 L346 50" stroke="#0f766e" stroke-width="1.8"/>
  <rect x="348" y="28" width="96" height="44" rx="8" fill="#d1fae5" stroke="#0f766e" stroke-width="1.6"/>
  <text x="396" y="48" text-anchor="middle" font-size="12" font-weight="700" fill="#065f46">DOM 文字</text>
  <text x="396" y="64" text-anchor="middle" font-size="11" fill="#064e3b">精準重繪</text>
  <rect x="20" y="102" width="424" height="96" rx="8" fill="#f8fafc" stroke="#cbd5e1"/>
  <text x="34" y="126" font-size="12" font-weight="700" fill="#0f766e">Push-Pull 混合策略杜絕「鑽石依賴重複算」：</text>
  <text x="34" y="148" font-size="11.5" fill="#334155">• <strong>Push 階段</strong>：來源變動只沿圖傳播「可能過期 (Dirty)」旗標。</text>
  <text x="34" y="168" font-size="11.5" fill="#334155">• <strong>Pull 階段</strong>：唯有畫面真實讀取時才就地重新運算，避免閃爍錯值。</text>
</svg>
</div>

</div>
<div class="card">

### ⚙️ Svelte 5 編譯器把你的元件轉成什麼？

```javascript
// 你寫的是宣告式 Svelte 5：
// let count = $state(0);
// <button onclick={() => count++}>Count: {count}</button>

// ⚙️ 建置期 Compiler 直接產出（零 Virtual DOM！）：
var btn = root.firstChild;
var text = btn.firstChild;
btn.addEventListener('click', () => set(count, get(count) + 1));
template_effect(() => {
  set_text(text, `Count: ${get(count)}`); // 直接改寫單一文字節點！
});
```

- **極致精簡**：不把整套樹比對器包進產出檔，執行期直擊瀏覽器 `Text` 節點 API。

</div>
</div>
</div>

<!--
Signals（訊號）演算法是目前前端領域的重要演進里程碑。它結合了 Push 階段的「髒值標記傳播」與 Pull 階段的「按需惰性重算」，在多層相依的衍生狀態中（例如鑽石型依賴圖 A 衍生 B 與 C，最後匯入 D）確保 D 只會精準運算一次且永不產生中間不一致的 Glitch 值。右側程式方塊更揭示 Svelte 5 編譯器的本質：開發者撰寫看似響應式的 $state 語法，建置工具在編譯期就已經替你靜態分析出動態洞位並生成直接呼叫 DOM Text 節點賦值的底層原語，完全省去運行期建造與比對 Virtual DOM 樹的記憶體耗損。
-->

---
<!-- header: '5.2 四大框架底層更新引擎全景' -->

## 5.2 四大框架並排直觀對照：極簡計數器 (Counter)

<div class="card-deck">
<div class="two-columns">
<div class="card">

### ⚛️ React 18+ (`useState`) & 💚 Vue 3 (`ref`)

```jsx
// React：狀態函式 + JSX
function Counter() {
  const [n, setN] = useState(0);
  return <button onClick={() => setN(c => c + 1)}>Count: {n} (2× = {n * 2})</button>;
}
```

```html
<!-- Vue 3 (<script setup>)：Proxy ref + computed -->
<script setup>
const n = ref(0);
const doubled = computed(() => n.value * 2);
</script>
<template><button @click="n++">Count: {{ n }} (2× = {{ doubled }})</button></template>
```

</div>
<div class="card">

### 🅰️ Angular (`signal`) & 🔥 Svelte 5 (`$state`)

```typescript
// Angular：強型別元件 + Signals
@Component({
  selector: 'app-counter',
  template: `<button (click)="n.update(c => c + 1)">Count: {{ n() }} (2× = {{ doubled() }})</button>`
})
export class Counter {
  n = signal(0);
  doubled = computed(() => this.n() * 2);
}
```

```svelte
<!-- Svelte 5：Runes 編譯期直轉 DOM -->
<script>let n = $state(0); let doubled = $derived(n * 2);</script>
<button onclick={() => n++}>Count: {n} (2× = {doubled})</button>
```

</div>
</div>
<div class="callout">
🎯 <strong>看穿語法糖背後的共性：</strong>無論語法如何變化，四大框架永遠圍繞同一組核心抽象——<strong>響應狀態 (State) ➔ 衍生值 (Derived) ➔ 事件動作 (Action) ➔ 宣告式視圖 (View)</strong>。
</div>
</div>

<!--
將四個主流框架撰寫同一個「計數器與雙倍衍生值」元件並排比較，能有效打破初學者對多框架的恐懼。仔細觀察四段程式碼：React 的 useState、Vue 3 的 ref、Angular 的 signal 與 Svelte 5 的 $state 皆表達同一概念「可觀察的狀態來源」；而 React 的區域變數推導、Vue 的 computed、Angular 的 computed 與 Svelte 的 $derived 則對應「無副作用的衍生狀態」。學會辨識這四個共通抽象（狀態、衍生值、事件回呼、宣告模板），學生便能在幾天內讀懂並上手任何現代前端框架。
-->

---
<!-- header: '5.2 四大框架底層更新引擎全景' -->

## 5.2 計數器畫面成品與「執行期 VDOM vs. 編譯期」架構光譜

<div class="card-deck">
<div class="two-columns-64">
<div class="card">

### 執行期引擎 vs. 編譯期最佳化光譜比較

| 架構維度 | React (VDOM + Compiler) | Vue 3 (Vapor / Proxy) | Angular (Signals) | Svelte 5 (Runes) |
| :--- | :--- | :--- | :--- | :--- |
| **更新驅動單位** | 元件子樹重新執行 | Proxy 屬性細粒度追蹤 | 顯式 `signal()` 讀取 | 編譯期訊號節點 |
| **是否建造 VDOM** | ✅ 是（記憶體物件樹） | ✅ 是（含靜態提升旗標） | ❌ 否（直接模板指令） | ❌ **完全零 VDOM** |
| **基本心智負擔** | 留意不可變與閉包依賴 | 留意 `.value` 與解構 | 企業強型別與 DI 規範 | 接近原生 JS 賦值感 |
| **生態與就業廣度** | ⭐⭐⭐⭐⭐ 全球最高 | ⭐⭐⭐⭐⭐ 亞洲與全端極高 | ⭐⭐⭐⭐⭐ 大型企業首選 | ⭐⭐⭐ 效能控與新創最愛 |

</div>
<div class="card">

### 🖥️ 對應畫面成品（四框架呈現完全一致）

<div class="ui-preview">
  <div class="ui-preview-head">Rendered Counter Component Output</div>
  <div style="padding:10px; border:1px solid #cbd5e1; border-radius:8px; background:#fff; text-align:center;">
    <div style="font-size:12px; color:#64748b; margin-bottom:6px;">宣告式映射：<code>UI = f(n = 3)</code></div>
    <div style="display:inline-flex; align-items:center; gap:10px; background:#0f766e; color:#fff; padding:8px 16px; border-radius:999px; font-weight:700; font-size:14px; box-shadow:0 3px 8px rgba(15,118,110,0.25);">
      <span>Count: 3</span>
      <span style="background:rgba(255,255,255,0.22); padding:2px 8px; border-radius:999px; font-size:12px;">2× = 6</span>
    </div>
    <div style="font-size:11.5px; color:#0f766e; margin-top:8px;">每次點擊只把狀態 <code>n</code> 推向 <code>n + 1</code>，衍生值 <code>6</code> 自動重算對齊。</div>
  </div>
</div>

</div>
</div>
</div>

<!--
將四大框架並置於同一個光譜視角後，學生能明確分辨「開發體驗與語法外殼」跟「底層執行與編譯開銷」的關係。儘管 React、Vue 3、Angular 與 Svelte 5 在螢幕上產出完全一模一樣的計數器膠囊按鈕與雙倍統計值，背後動用的機制卻各異：React 透過函數重執行與虛擬樹比對取得最高抽象彈性；Vue 3 在執行期靠 Proxy 追蹤並用編譯旗標加速跳過靜態節點；Angular 與 Svelte 5 則不依賴傳統 Virtual DOM 比對，分別藉由階層化依賴注入或極致編譯器轉譯，在啟動體積與大型企業團隊標準化之間取得各自定位。
-->

---
<!-- header: '5.2 四大框架底層更新引擎全景' -->

## 5.2 破除框架黑箱：20 行原生 JS `Proxy` 響應式引擎

<div class="card-deck">
<div class="two-columns-64">
<div class="card">

### 極簡響應式核心 (`reactive` + `effect`)

```javascript
let activeEffect = null;
const bucket = new WeakMap(); // target ➔ Map(key ➔ Set(effect))

function reactive(target) {
  return new Proxy(target, {
    get(obj, key, receiver) {
      if (activeEffect) {
        let depsMap = bucket.get(obj) ?? (bucket.set(obj, new Map()), bucket.get(obj));
        let deps = depsMap.get(key) ?? (depsMap.set(key, new Set()), depsMap.get(key));
        deps.add(activeEffect); // 1. Track：收集依賴
      }
      return Reflect.get(obj, key, receiver);
    },
    set(obj, key, value, receiver) {
      const ok = Reflect.set(obj, key, value, receiver);
      bucket.get(obj)?.get(key)?.forEach((fn) => fn()); // 2. Trigger：派發重繪
      return ok;
    },
  });
}
function effect(fn) { activeEffect = fn; fn(); activeEffect = null; }
```

</div>
<div class="card">

### 運作步驟拆解（Vue 3 核心雛形）

1. **`effect(render)` 啟動**：設定全域指標 `activeEffect`，執行第一次渲染。
2. **讀取 `state.count`**：觸發 `Proxy.get`，自動把 `render` 登記進 `bucket[state]['count']`。
3. **寫入 `state.count++`**：觸發 `Proxy.set`，立即查表取出所有訂閱該欄位的 `effect` 重新執行。
4. **為何用 `WeakMap`？**：當原物件不再被引用時，垃圾回收機制可自動釋放依賴表，杜絕記憶體洩漏。

</div>
</div>
</div>

<!--
這 20 行無外部相依的原生 JavaScript 程式碼完整重現了 Vue 3 Reactivity 模組（@vue/reactivity）的最核心資料結構：WeakMap 對應目標物件、內層 Map 對應屬性鍵名、最內層 Set 存放不重複的副作用函式 (Effect)。透過 ES6 Proxy 搭配 Reflect API，讀取屬性時自動執行依賴收集 (Track)，寫入屬性時自動執行依賴派發 (Trigger)。本頁亦直接為第 22 頁的課堂 Pair Lab 暖身，讓學生親眼驗證框架並非魔法，而是建立在第四章學過的 ES6 語言原語與經典資料結構之上。
-->

---
<!-- header: '5.2 四大框架底層更新引擎全景' -->

## 5.2 互動實驗室：ES6 `Proxy` Track / Trigger 依賴追蹤模擬器

<div class="card-deck">
<div class="web-lab-stage" id="ch05-proxy-lab">
<div class="web-lab-toolbar">
  <button type="button" class="web-lab-btn" id="proxy-inc-price">💲 調高 price (+10)</button>
  <button type="button" class="web-lab-btn" id="proxy-inc-qty">📦 增加 qty (+1)</button>
  <button type="button" class="web-lab-btn" id="proxy-toggle-theme">🎨 切換 theme (無關計算)</button>
  <button type="button" class="web-lab-btn" id="proxy-reset">↺ 重置計數</button>
</div>
<div class="web-lab-grid-55">
  <div class="web-lab-panel">
    <h4>即時 <code>bucket</code> 訂閱圖 &amp; 狀態</h4>
    <div id="proxy-bucket-view" style="display:grid; gap:7px; font-size:13px;"></div>
  </div>
  <div class="web-lab-panel">
    <h4>Effect 執行監控（觀察哪個 Effect 被觸發！）</h4>
    <div id="proxy-effects-view" style="display:grid; gap:7px; margin-bottom:8px;"></div>
    <div class="web-lab-console" id="proxy-console" style="min-height: 75px;"></div>
  </div>
</div>
</div>
</div>

<!--
這個互動實驗室把上一頁那 20 行 ES6 Proxy 響應式核心程式碼轉化為肉眼可見的依賴追蹤面板。左側顯示真實的 Proxy state 與 WeakMap/Map 訂閱表：price 與 qty 屬性下掛載了 calcTotal 這個計算副作用，而 theme 屬性下僅掛載了 renderBadge 副作用。當學生點擊「切換 theme」時，右側的 calcTotal 執行次數保持不動（零浪費重算）；點擊調高 price 或 qty 時，也只有 calcTotal 閃爍重跑，完美驗證細粒度響應式更新的運作原理。
-->

---
<!-- header: '5.2 四大框架底層更新引擎全景' -->

## 5.2 引擎進階補完：條件分支清理 (`cleanup`) 與微任務批次匯流

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 問題 1：條件分支遺留無用依賴 (Dead Deps)

```javascript
// 當 ok 從 true 變 false 後，畫面上再也看不到 text！
effect(() => {
  title = state.ok ? state.text : 'Disabled';
});
// 若未在執行前清除舊訂閱，未來改 state.text 仍會白白重跑！
```

- **標準解法**：每次執行前先把 `effect` 自所有舊 `deps` Set 中移除（`cleanup`），執行過程中再依照本次實際走到的分支重新 `Track`。

</div>
<div class="card">

### 問題 2：連續賦值導致單幀重繪 1000 次

```javascript
// 連續改 3 個欄位，未批次排程會同步閃爍重繪 3 次！
state.a = 1; state.b = 2; state.c = 3;
```

```javascript
// ✅ Vue / React 排程器核心：用 Set 去重 + 微任務批次沖刷
const jobQueue = new Set();
let isFlushing = false;
function flushJob(fn) {
  jobQueue.add(fn);
  if (isFlushing) return;
  isFlushing = true;
  queueMicrotask(() => {
    try { jobQueue.forEach((f) => f()); }
    finally { jobQueue.clear(); isFlushing = false; }
  });
}
```

</div>
</div>
<div class="callout">
🔗 <strong>串聯 Ch04 Event Loop：</strong>Vue 的 <code>nextTick()</code> 與 React 18 自動批次 (Automatic Batching) 正是仰賴微任務佇列將同一步驟內的多筆狀態更新壓縮為單一次 DOM 重繪！
</div>
</div>

<!--
從 20 行教學版引擎邁向真實生產級框架，最關鍵的兩個補完正是「依賴清理」與「微任務批次調度」。第一，由於三元運算式與條件邏輯會動態切換讀取的欄位，框架必須在每次副作用執行前執行 cleanup 清除過期訂閱，以免留下僵屍依賴。第二，當迴圈或單一事件處理器內連續賦值上百次時，直接同步更新 DOM 會觸發災難性的重排風暴 (Layout Thrashing)；框架透過 Set 自動去重並把重繪工作排進第 4 章學過的 queueMicrotask 微任務，等到同步程式碼全部收尾後再一次性批次提交最新畫面。
-->

---
<!-- _class: lead -->
<!-- header: '5.3 React ⇄ Vue 3 核心實戰對照' -->

# 5.3 React ⇄ Vue 3 核心實戰對照
### 狀態與衍生、元件樹與單向資料流、副作用、四大陷阱

> 同一個 Study Sprint 規格、兩套語法表面——看懂「單向資料流與衍生狀態」就同時看懂兩大框架。

<!--
本節採用「同一功能規格、左右雙欄對照 + 畫面成品預覽 + 互動模擬器」的方式系統化拆解 React 18+ 與 Vue 3 Composition API。除了原始與衍生狀態、清單條件渲染、表單受控綁定與單向資料流之外，更納入實務高頻的非同步四態 UI 設計與四大經典除錯陷阱。
-->

---
<!-- header: '5.3 React ⇄ Vue 3 核心實戰對照' -->

## 5.3 React ⇄ Vue 3 (1)：狀態與衍生狀態 (`useState`/`useMemo` vs `ref`/`computed`)

<div class="card-deck">
<div class="two-columns">
<div class="card">

### ⚛️ React 18+（顯式依賴陣列 + 不可變更新）

```javascript
const [tasks, setTasks] = useState(SEED_TASKS);
const [filterCat, setFilterCat] = useState('all');

// 衍生狀態：須手動宣告依賴陣列 [tasks, filterCat]
const visibleTasks = useMemo(() => {
  return tasks
    .filter((t) => filterCat === 'all' || t.category === filterCat)
    .toSorted((a, b) => b.priority - a.priority);
}, [tasks, filterCat]);

// 更新狀態：必須傳入新陣列參考
const addTask = (item) => setTasks((prev) => [item, ...prev]);
```

</div>
<div class="card">

### 💚 Vue 3 Composition API（自動追蹤依賴）

```javascript
const tasks = ref(structuredClone(SEED_TASKS));
const filterCat = ref('all');

// 衍生狀態：讀取 .value 時自動收集依賴，免手寫依賴陣列
const visibleTasks = computed(() => {
  return tasks.value
    .filter((t) => filterCat.value === 'all'
                || t.category === filterCat.value)
    .toSorted((a, b) => b.priority - a.priority);
});

// JS 中須透過 .value 讀寫；模板 {{ }} 內會自動解包
const addTask = (item) => { tasks.value = [item, ...tasks.value]; };
```

</div>
</div>
<div class="callout">
💡 <strong>設計鐵律（兩框架共通）：</strong>凡可由既有狀態計算出來的資料（如 <code>visibleTasks</code>、<code>doneCount</code>、<code>rate</code>），一律設計為<strong>衍生狀態</strong>（<code>useMemo</code> / <code>computed</code>），嚴禁重複存成獨立 State 以免不同步！
</div>
</div>

<!--
狀態設計的第一條工程鐵律是「最小化原始狀態，最大化衍生狀態」(Single Source of Truth)。在 Study Sprint 任務追蹤器中，只有 tasks 與 filters 屬於原始狀態；篩選結果、完成數與進度百分比皆應由原始狀態即時推導。React 的 useMemo 需要開發者顯式維護依賴陣列（遺漏依賴將導致畫面顯示過期資料），且狀態更新嚴格要求產生新參考；Vue 3 的 computed 則依靠 Proxy 的 get 攔截自動追蹤內部讀取到的每一個 ref.value，並內建快取機制，只有相依資料變動時才重新計算。
-->

---
<!-- header: '5.3 React ⇄ Vue 3 核心實戰對照' -->

## 5.3 畫面成品對照：任務切換、統計藥丸與衍生進度條實效

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 程式碼驅動邏輯（Single Source of Truth）

- **唯一原始狀態**：僅儲存 `tasks` 陣列與 `filter` 字串。
- **純函式衍生 (`useMemo` / `computed`)**：
  1. `visibleTasks` = 依關鍵字與類別即時過濾。
  2. `stats` = `{ total: 4, done: 3, rate: 75 }`。
- **為什麼不把 `rate` 存進 `useState`？**
  - 一旦同時存在 `tasks` 與 `rate` 兩個狀態，任何新增/刪除/切換完成都可能忘記同步 `rate`，製造經典 **狀態不一致 Bug**！

</div>
<div class="card">

### 🖥️ 對應畫面成品（React / Vue 同步渲染結果）

<div class="ui-preview">
  <div class="ui-preview-head">Live UI Output · stats.rate = 75%</div>
  <div style="display:grid; gap:8px; font-size:13px;">
    <div style="display:flex; justify-content:space-between; align-items:center;">
      <strong>📚 Study Sprint</strong>
      <span style="background:#d1fae5; color:#065f46; padding:2px 9px; border-radius:999px; font-weight:700; font-size:12px;">Done 3 / 4 (75%)</span>
    </div>
    <div style="height:10px; background:#e2e8f0; border-radius:999px; overflow:hidden;">
      <div style="width:75%; height:100%; background:linear-gradient(90deg, #0f766e, #10b981);"></div>
    </div>
    <div style="padding:6px 10px; border-radius:6px; background:#f8fafc; border:1px solid #cbd5e1; color:#475569; text-decoration:line-through;">☑ Ch03 CSS Tokens &amp; Grid</div>
    <div style="padding:6px 10px; border-radius:6px; background:#fff; border:1.5px solid #0f766e; font-weight:600;">☐ Ch05 React ⇄ Vue 實戰</div>
  </div>
</div>

</div>
</div>
</div>

<!--
將程式碼抽象化為右圖具體的畫面成品能幫助學生理解 Single Source of Truth（單一真相來源）的價值。無論上方切換完成勾選框或增加新任務，右上角的統計藥丸「Done 3 / 4 (75%)」與底下漸層進度條都直接透過純計算（useMemo 或 computed）即時推導而出，絕對不需另外維護 stats.done 或 stats.rate 這類冗餘狀態變數，從源頭消滅資料不同步的可能性。
-->

---
<!-- header: '5.3 React ⇄ Vue 3 核心實戰對照' -->

## 5.3 不可變更新 (`.with` / `...spread`) vs. Proxy 可變與深拷貝邊界

<div class="card-deck">
<div class="two-columns">
<div class="card">

### ⚛️ React：必須產出新參考 (Immutable)

```javascript
// 1. 新增至開頭
setTasks((prev) => [newTask, ...prev]);

// 2. 更新單一項目 (ES2023 非破壞寫法 / .map)
setTasks((prev) =>
  prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
);

// 3. 排序務必使用 .toSorted()，嚴禁 .sort()！
const sorted = visible.toSorted((a, b) => a.prio - b.prio);
```

</div>
<div class="card">

### 💚 Vue 3：Proxy 直接攔截，但深拷貝要 `toRaw`

```javascript
// 1. Vue 3 Proxy 會自動偵測 .unshift / 屬性賦值
tasks.value.unshift(newTask);
const target = tasks.value.find((t) => t.id === id);
if (target) target.done = !target.done;

// 2. Undo 快照坑：Proxy 物件不能直接丟 structuredClone()！
// ❌ TypeError / DataCloneError: Proxy cannot be cloned!
undoSnapshot.value = structuredClone(toRaw(tasks.value).map((t) => ({ ...t })));
```

</div>
</div>
<div class="callout-warn">
📌 <strong>記憶口訣：</strong>React 靠「<strong>參考地址有沒有換 (<code>Object.is</code>)</strong>」判斷重繪；Vue 3 靠「<strong>Proxy set 攔截器</strong>」感知變化，但要把資料序列化或深拷貝出框架邊界外時記得先脫殼 (<code>toRaw</code>)。
</div>
</div>

<!--
這是雙框架切換時工程師最常混淆的心智轉換點：React 與 Vue 3 對狀態物件的操作哲學截然相反。React 的 Reconciliation 以 Object.is(prev, next) 檢查頂層參考是否改變，因此對陣列進行 .push() 或 .sort() 雖改了內容卻沒改記憶體位址，畫面將靜悄悄不重繪，必須使用解構、map 或 ES2023 非破壞性陣列方法 (.toSorted, .with)。反之，Vue 3 在 ref/reactive 外層裹上 ES6 Proxy，直接呼叫 .unshift() 或修改 item.done 就能立刻觸發更新，但當需要建立 Undo 快照並調用瀏覽器原生 structuredClone() API 時，若未先透過 toRaw() 拆除外殼或手動展開成純物件，瀏覽器將立即拋出 DataCloneError。
-->

---
<!-- header: '5.3 React ⇄ Vue 3 核心實戰對照' -->

## 5.3 條件渲染與清單遍歷：`&&` / `.map()` vs. `v-if` / `v-show` / `v-for`

<div class="card-deck">
<div class="two-columns-64">
<div class="card">

### 條件與清單語法 1 對 1 對照

```jsx
// ⚛️ React：純 JS 表達式（小心數字 0 陷阱！）
{items.length > 0 ? (
  <ul>{items.map((t) => <TaskRow key={t.id} task={t} />)}</ul>
) : (
  <EmptyBanner onReset={resetFilter} />
)}
// ⚠️ 陷阱：{items.length && <List />} 若長度為 0 會直接印出 "0"！
```

```html
<!-- 💚 Vue 3：宣告式指令（v-if 真卸載 vs v-show CSS display:none） -->
<ul v-if="items.length > 0">
  <TaskRow v-for="t in items" :key="t.id" :task="t" />
</ul>
<EmptyBanner v-else @reset="resetFilter" />
<!-- 嚴禁 v-if 與 v-for 寫在同一標籤上（效能與優先權衝突） -->
```

</div>
<div class="card">

### 🖥️ 兩種狀態畫面成品預覽

<div class="ui-preview">
  <div class="ui-preview-head">State A: items.length === 0</div>
  <div style="border:1.5px dashed #94a3b8; border-radius:8px; padding:12px; text-align:center; background:#f8fafc;">
    <div style="font-size:20px;">🔍</div>
    <div style="font-weight:700; font-size:13px; color:#1e293b;">目前沒有符合條件的任務</div>
    <span style="display:inline-block; margin-top:6px; background:#0f766e; color:#fff; padding:3px 10px; border-radius:6px; font-size:11.5px; font-weight:700;">清除篩選條件</span>
  </div>
</div>
<div class="ui-preview" style="margin-top:8px;">
  <div class="ui-preview-head">選用指南：<code>v-if</code> vs. <code>v-show</code></div>
  <div style="font-size:12px; color:#334155;">• <strong>頻繁切換</strong>（Tabs/提示條）用 <code>v-show</code>（保留 DOM 免重建）。<br>• <strong>罕見顯示</strong>（權限區塊/彈窗）用 <code>v-if</code>（省初始掛載）。</div>
</div>

</div>
</div>
</div>

<!--
條件渲染與清單遍歷展示了一個有趣的實務細節：React 徹底把邏輯交還給標準 JavaScript 表達式（三元運算子 ?: 與陣列 .map()），但也因為 JSX 會直接渲染數字，常見的新手地雷是在「items.length && <List />」當陣列為空時，畫面上竟然印出裸露的數字 0，務必改寫為明確的布林比較 items.length > 0 或三元運算子。Vue 3 則在模板中提供宣告式指令，其中特別需要分辨 v-if 會真正將 DOM 節點與子元件狀態自頁面銷毀卸載，而 v-show 僅切換行內 style="display: none"，適合需要高頻率切換且不願重失內部輸入狀態的頁籤元件。
-->

---
<!-- header: '5.3 React ⇄ Vue 3 核心實戰對照' -->

## 5.3 表單與雙向綁定：受控元件 (`value` + `onChange`) vs. `v-model.trim`

<div class="card-deck">
<div class="two-columns-64">
<div class="card">

### React 受控顯式迴圈 vs. Vue 語法糖

```jsx
// ⚛️ React Controlled Input：單一真相在 React State
const [title, setTitle] = useState('');
const error = title.trim().length < 2 ? '標題至少 2 個字' : '';
<input
  value={title}
  onChange={(e) => setTitle(e.target.value)}
  aria-invalid={Boolean(error)}
/>
```

```html
<!-- 💚 Vue 3：v-model.trim 本質也是 :value + @input 語法糖！ -->
<script setup>
const title = ref('');
const error = computed(() => title.value.length < 2 ? '標題至少 2 個字' : '');
</script>
<template>
  <input v-model.trim="title" :aria-invalid="Boolean(error)" />
</template>
```

</div>
<div class="card">

### 🖥️ 對應即時驗證畫面成品

<div class="ui-preview">
  <div class="ui-preview-head">Inline Form Validation Output</div>
  <div style="display:grid; gap:8px; font-size:13px;">
    <div>
      <label style="display:block; font-weight:700; font-size:12px; color:#334155;">任務標題 (必須 ≥ 2 字)</label>
      <input type="text" value="A" readonly style="width:100%; box-sizing:border-box; padding:6px 8px; border:2px solid #dc2626; border-radius:6px; background:#fef2f2; font-size:13px; color:#991b1b;">
      <div style="color:#dc2626; font-size:11.5px; font-weight:700; margin-top:3px;">⚠️ 標題至少 2 個字（送出鈕已停用）</div>
    </div>
    <div style="display:flex; justify-content:flex-end; gap:6px;">
      <span style="padding:4px 10px; border-radius:6px; border:1px solid #cbd5e1; color:#64748b; font-size:12px;">取消</span>
      <span style="padding:4px 10px; border-radius:6px; background:#cbd5e1; color:#64748b; font-size:12px; font-weight:700;">儲存任務 (Disabled)</span>
    </div>
  </div>
</div>

</div>
</div>
</div>

<!--
常聽人誤解 Vue 的 v-model 破壞了單向資料流，事實上 v-model 只是一個標準語法糖，編譯器會將它拆解成往下傳遞的 :modelValue 屬性加上往上派發的 @update:modelValue 事件，與 React 顯式撰寫 value 搭配 onChange 在架構哲學上毫無二致。兩者同屬「受控元件 (Controlled Component)」設計：輸入框裡面顯示的每個字元永遠受到框架 State 嚴格控管，這使得即時去空白 (.trim)、字數長度防呆、錯誤訊息與按鈕 disabled 聯動變得極為乾淨直覺。
-->

---
<!-- header: '5.3 React ⇄ Vue 3 核心實戰對照' -->

## 5.3 元件化拆解思維 (Thinking in Components)：畫面線框圖切分

<div class="card-deck">
<div class="web-svg-box">
<svg viewBox="0 0 920 270" role="img" aria-label="Component Decomposition Wireframe of Study Sprint">
  <rect x="20" y="12" width="540" height="246" rx="12" fill="#f8fafc" stroke="#0f766e" stroke-width="2.2"/>
  <text x="36" y="34" font-size="13" font-weight="700" fill="#0f766e">📦 App (Root 擁有 tasks, filter, dialogOpen)</text>
  <rect x="38" y="46" width="504" height="44" rx="8" fill="#dbeafe" stroke="#2563eb" stroke-width="1.6"/>
  <text x="52" y="72" font-size="12.5" font-weight="700" fill="#1e40af">&lt;TaskFilterBar /&gt;　🔍 搜尋框 + 狀態頁籤 + [＋ 新增任務]</text>
  <rect x="38" y="100" width="320" height="142" rx="8" fill="#ecfdf5" stroke="#059669" stroke-width="1.6"/>
  <text x="52" y="122" font-size="12.5" font-weight="700" fill="#065f46">&lt;TaskList /&gt; (純容器負責清單與空狀態)</text>
  <rect x="52" y="134" width="292" height="44" rx="6" fill="#fff" stroke="#10b981" stroke-width="1.4"/>
  <text x="64" y="160" font-size="11" font-weight="600" fill="#0f766e">&lt;TaskItem key="1" /&gt; ☑ 題目複習 [編/刪]</text>
  <rect x="52" y="186" width="292" height="44" rx="6" fill="#fff" stroke="#10b981" stroke-width="1.4"/>
  <text x="64" y="212" font-size="11" font-weight="600" fill="#0f766e">&lt;TaskItem key="2" /&gt; ☐ Lab 05 實作 [編/刪]</text>
  <rect x="372" y="100" width="170" height="142" rx="8" fill="#fef3c7" stroke="#d97706" stroke-width="1.6"/>
  <text x="457" y="124" text-anchor="middle" font-size="12.5" font-weight="700" fill="#92400e">&lt;TaskDialog /&gt;</text>
  <text x="457" y="148" text-anchor="middle" font-size="11" fill="#78350f">原生 &lt;dialog&gt;</text>
  <text x="457" y="168" text-anchor="middle" font-size="11" fill="#78350f">內部自管表單草稿</text>
  <text x="457" y="188" text-anchor="middle" font-size="11" fill="#78350f">draftTitle, draftPrio</text>
  <rect x="394" y="202" width="126" height="26" rx="5" fill="#d97706"/>
  <text x="457" y="219" text-anchor="middle" font-size="11.5" font-weight="700" fill="#fff">onSave(draft)</text>
  <rect x="580" y="12" width="320" height="246" rx="12" fill="#fff" stroke="#cbd5e1" stroke-width="1.6"/>
  <text x="600" y="42" font-size="13.5" font-weight="700" fill="#0f766e">🎯 元件單一職責切分三準則：</text>
  <text x="600" y="74" font-size="12" font-weight="700" fill="#1e293b">1. 按「獨立變化頻率」切分</text>
  <text x="600" y="96" font-size="11.5" fill="#475569">表單打字草稿留在 TaskDialog 內部，</text>
  <text x="600" y="114" font-size="11.5" fill="#475569">避免每按一鍵就重算整條 TaskList！</text>
  <text x="600" y="148" font-size="12" font-weight="700" fill="#1e293b">2. 按「狀態所有權 (Lifting)」擺放</text>
  <text x="600" y="170" font-size="11.5" fill="#475569">被 FilterBar 與 List 共同依賴的</text>
  <text x="600" y="188" font-size="11.5" fill="#475569">filter &amp; tasks 才上提至 App 擁有。</text>
  <text x="600" y="222" font-size="12" font-weight="700" fill="#1e293b">3. 按「視覺重複單元」抽取</text>
  <text x="600" y="242" font-size="11.5" fill="#475569">每列任務封裝為無副作用的 TaskItem。</text>
</svg>
</div>
</div>

<!--
學會切分元件邊界是從原生單檔 JS 跨向元件化架構最關鍵的設計步驟。以 Study Sprint 介面線框圖為例，依據「單一職責原則 (Single Responsibility Principle)」與「狀態最小化擺放」可明確拆出四個角色：App 擔任狀態協調中心；TaskFilterBar 專責接收篩選器 Props 並回報搜尋字串變動；TaskList 與 TaskItem 專注清單迭代與每列任務顯示（可獨立復用於其他頁面）；而互動頻率最高的新增/編輯表單草稿則就地關在 TaskDialog 內部，唯有在按下「儲存」那一刻才把完整資料透過單一回呼向上提交。
-->

---
<!-- header: '5.3 React ⇄ Vue 3 核心實戰對照' -->

## 5.3 React ⇄ Vue 3 (2)：元件樹與單向資料流 (Props / Callback / `emit` / Slots)

<div class="card-deck">
<div class="flow-strip">
<div class="flow-node"><strong>App (Root)</strong>擁有 <code>tasks</code> 與 <code>filters</code> 唯一狀態</div>
<div class="flow-arrow">➔</div>
<div class="flow-node"><strong>TaskFilterBar</strong>Props Down / Filter Up</div>
<div class="flow-arrow">➔</div>
<div class="flow-node"><strong>TaskList ➔ TaskItem</strong>Props 傳任務 / 動作回傳</div>
<div class="flow-arrow">➔</div>
<div class="flow-node"><strong>TaskDialog</strong><code>open</code> 狀態驅動原生彈窗</div>
</div>
<div class="two-columns">
<div class="card">

### ⚛️ React：Props + Callback + `children`

```jsx
// 父元件傳入資料 (Props) 與回呼函式 (Callback)
<TaskItem
  key={task.id}
  task={task}
  onToggle={handleToggle}
  onDelete={handleDelete}
/>

// 內容插槽透過特殊 prop `children` 傳遞
function Panel({ title, children }) {
  return <section><h2>{title}</h2>{children}</section>;
}
```

</div>
<div class="card">

### 💚 Vue 3：Props + `emits` + `<slot>`

```html
<!-- 父元件以 :prop 傳資料、以 @event 監聽子元件派發 -->
<TaskItem
  v-for="task in visibleTasks"
  :key="task.id"
  :task="task"
  @toggle="handleToggle"
  @delete="handleDelete"
/>

<!-- 子元件明確宣告契約 emits: ['toggle', 'delete'] -->
<!-- 內容插槽使用語意化 <slot /> 與具名插槽 #header -->
```

</div>
</div>
</div>

<!--
單向資料流 (Unidirectional Data Flow) 是大型前端專案維持可預測性與可除錯性的關鍵架構約束：資料永遠由上層擁有者透過唯讀 Props 往下流動，下層子元件絕不直接修改 Props，而是透過呼叫父層傳入的 Callback（React）或觸發顯式宣告的事件 $emit（Vue 3）向上請求狀態變更。這意味著任何資料異動都有單一入口可供追蹤與記錄日誌。此外，元件組合（Composition）方面，React 將子內容視為一般的 children prop（或具名 JSX prop），而 Vue 3 則提供符合 Web Components 語意的預設插槽 <slot> 與具名插槽。
-->

---
<!-- header: '5.3 React ⇄ Vue 3 核心實戰對照' -->

## 5.3 單向資料流契約視覺化：`Props Down ➔ Callback / emit Up`

<div class="card-deck">
<div class="web-svg-box">
<svg viewBox="0 0 920 265" role="img" aria-label="Unidirectional Data Flow Props Down Events Up">
  <rect x="275" y="16" width="370" height="66" rx="10" fill="#ecfdf5" stroke="#0f766e" stroke-width="2"/>
  <text x="460" y="41" text-anchor="middle" font-size="13.5" font-weight="700" fill="#065f46">👑 Parent: &lt;App /&gt; (State 唯一擁有者)</text>
  <text x="460" y="63" text-anchor="middle" font-size="11.5" fill="#334155">tasks = [...] · handleToggle(id) { setTasks(...) }</text>
  <path d="M350 82 L220 136" stroke="#2563eb" stroke-width="2.2"/>
  <rect x="192" y="96" width="132" height="22" rx="11" fill="#dbeafe" stroke="#2563eb"/>
  <text x="258" y="111" text-anchor="middle" font-size="11" font-weight="700" fill="#1e40af">⬇ 唯讀 Props 下傳</text>
  <path d="M565 136 L570 82" stroke="#d97706" stroke-width="2.2" stroke-dasharray="5 3"/>
  <rect x="520" y="96" width="175" height="22" rx="11" fill="#fef3c7" stroke="#d97706"/>
  <text x="607" y="111" text-anchor="middle" font-size="11" font-weight="700" fill="#92400e">⬆ 回呼 Callback / $emit</text>
  <rect x="65" y="140" width="320" height="72" rx="9" fill="#eff6ff" stroke="#2563eb" stroke-width="1.6"/>
  <text x="225" y="165" text-anchor="middle" font-size="12.5" font-weight="700" fill="#1e40af">Child 1: &lt;TaskItem :task="t" /&gt;</text>
  <text x="225" y="185" text-anchor="middle" font-size="11" fill="#334155">✅ 可讀取 <code>props.task.title</code> 顯示</text>
  <text x="225" y="201" text-anchor="middle" font-size="11" font-weight="700" fill="#dc2626">❌ 禁止直接改 <code>props.task.done = true</code>！</text>
  <rect x="460" y="140" width="390" height="72" rx="9" fill="#fff7ed" stroke="#ea580c" stroke-width="1.6"/>
  <text x="655" y="165" text-anchor="middle" font-size="12.5" font-weight="700" fill="#9a3412">子元件點按打勾後向上請求變更</text>
  <text x="655" y="185" text-anchor="middle" font-size="11" fill="#334155">• React：呼叫 <code>onToggle(task.id)</code></text>
  <text x="655" y="201" text-anchor="middle" font-size="11" fill="#334155">• Vue 3：派發 <code>emit('toggle', task.id)</code></text>
  <rect x="65" y="226" width="785" height="28" rx="6" fill="#f1f5f9" stroke="#cbd5e1"/>
  <text x="457" y="244" text-anchor="middle" font-size="11.5" font-weight="700" fill="#334155">🔒 架構收益：任何狀態修改都只有 App 的 handle* 單一入口，方便加 Log、Undo 快照與權限驗證！</text>
</svg>
</div>
</div>

<!--
這張單向資料流契約圖精準解釋為何所有現代框架都禁止子元件直接篡改 Props。如果讓底下的 TaskItem 偷偷修改傳入物件的屬性，系統將重演全域可變變數的災難，父元件、統計條與兄弟元件完全不知道誰在何時偷改了資料。相反地，維持「資料唯讀往下流、意圖透過 Callback 或 emit 往上報」的嚴格單向流契約，使得 App 成為唯一的狀態修改守門員，日後要加入 Undo 歷史紀錄或除錯追蹤都能在單一處完成。
-->

---
<!-- header: '5.3 React ⇄ Vue 3 核心實戰對照' -->

## 5.3 插槽與內容組合 (`children` / Render Props vs. `<slot #header>`)

<div class="card-deck">
<div class="two-columns-64">
<div class="card">

### 外殼固定、內容任意注入的組合模式

```jsx
// ⚛️ React：用 header 與 children 兩個 JSX props 組合外框
function SectionCard({ header, children }) {
  return (
    <section className="panel">
      <header>{header}</header>
      <div className="body">{children}</div>
    </section>
  );
}
```

```html
<!-- 💚 Vue 3：具名插槽 #header 與預設 <slot /> -->
<template>
  <section class="panel">
    <header><slot name="header" /></header>
    <div class="body"><slot /></div>
  </section>
</template>
```

</div>
<div class="card">

### 🖥️ 對應畫面成品（外殼插槽注入實效）

<div class="ui-preview">
  <div class="ui-preview-head">Panel Shell + Injected Slots</div>
  <div style="border:2px solid #0f766e; border-radius:10px; overflow:hidden; background:#fff;">
    <div style="background:#0f766e; color:#fff; padding:8px 12px; display:flex; justify-content:space-between; align-items:center; font-size:13px; font-weight:700;">
      <span>📌 #header 插槽內容</span>
      <span style="background:rgba(255,255,255,0.22); padding:2px 8px; border-radius:999px; font-size:11px;">+ Action</span>
    </div>
    <div style="padding:10px 12px; font-size:12.5px; color:#334155;">
      這裡塞入的可以是文字、表格、表單或整張 <code>&lt;TaskList /&gt;</code>——容器本身完全不用認識裡面長什麼！
    </div>
  </div>
</div>

</div>
</div>
</div>

<!--
「組合勝於繼承 (Composition over Inheritance)」是前端 UI 元件複用的核心設計模式。當開發團隊需要一個帶有統一標題列、圓角邊框與內距的 PanelCard 容器時，切忌透過寫死各種 boolean props（例如 showButton, useTable）來控制內容，而應利用 React 的 children／JSX prop 或 Vue 3 的具名 <slot> 留出可抽換的空間，讓呼叫端自由注入任何子元件，使外殼樣式與內部業務徹底解耦。
-->

---
<!-- header: '5.3 React ⇄ Vue 3 核心實戰對照' -->

## 5.3 互動實驗室：元件樹單向資料流與 Props / Emit 即時模擬器

<div class="card-deck">
<div class="web-lab-stage" id="ch05-flow-lab">
<div class="web-lab-toolbar">
  <button type="button" class="web-lab-btn is-active" data-flowfw="react">⚛️ React Props + Callback</button>
  <button type="button" class="web-lab-btn" data-flowfw="vue">💚 Vue 3 :prop + @emit</button>
  <button type="button" class="web-lab-btn" id="flow-toggle-1">☑️ 子元件點擊切換 #1 完成</button>
  <button type="button" class="web-lab-btn" id="flow-filter">🔍 子元件切換 Todo 篩選</button>
</div>
<div class="web-lab-grid-55">
  <div class="web-lab-panel">
    <h4>互動元件樹即時成品（Root <code>&lt;App&gt;</code> ➔ Child 渲染）</h4>
    <div id="flow-ui-preview" class="ui-preview" style="margin:0;"></div>
  </div>
  <div class="web-lab-panel">
    <h4>即時資料封包追蹤 (Props Down ➔ Event Up)</h4>
    <div class="web-lab-console" id="flow-console" style="min-height: 165px;"></div>
  </div>
</div>
</div>
</div>

<!--
此實驗室讓學生在點擊子元件 UI 時親眼見證完整的單向資料流閉環：點擊子列 TaskItem 勾選框或 TaskFilterBar 篩選按鈕，子元件並不直接修改任何陣列，而是把事件 ID 或篩選參數往上發射給父層 App；App 計算出全新的 tasks 與衍生進度 stats 后，才再次透過 Props 往下推播更新整個介面，同時右方即時對照該事件在 React 函式回呼與 Vue 3 @emit 事件語法下的實際寫法。
-->

---
<!-- header: '5.3 React ⇄ Vue 3 核心實戰對照' -->

## 5.3 React ⇄ Vue 3 (3)：副作用、生命週期與原生 `<dialog>` 橋接

<div class="card-deck">
<div class="two-columns">
<div class="card">

### ⚛️ React：`useEffect` + `useRef`

```javascript
// 1. 狀態同步至外部世界（CSS 變數 / localStorage / URL）
useEffect(() => {
  document.documentElement.style.setProperty(
    '--progress', `${stats.rate}%`
  );
}, [stats.rate]);

// 2. 橋接命令式原生 DOM API (<dialog>.showModal)
useEffect(() => {
  const dlg = dialogRef.current;
  if (!dlg) return;
  if (open && !dlg.open) dlg.showModal();
  else if (!open && dlg.open) dlg.close();
}, [open]); // 卸載或重跑前可 return () => cleanup()
```

</div>
<div class="card">

### 💚 Vue 3：`watchEffect` / `watch` + `onMounted`

```javascript
// 1. watchEffect 立即執行並自動追蹤 stats.value.rate
watchEffect(() => {
  document.documentElement.style.setProperty(
    '--progress', `${stats.value.rate}%`
  );
});

// 2. watch 精準監聽 props.open 橋接原生 <dialog>
watch(() => props.open, (isOpen) => {
  const dlg = dialogRef.value;
  if (isOpen && dlg && !dlg.open) dlg.showModal();
  else if (!isOpen && dlg?.open) dlg.close();
}); // 外部事件監聽則於 onMounted 註冊、onBeforeUnmount 清除
```

</div>
</div>
<div class="callout">
⚠️ <strong>副作用最小化原則：</strong><code>useEffect</code> 與 <code>watch</code> 只應用於<strong>與外部系統同步</strong>（網路、<code>localStorage</code>、DOM <code>showModal()</code>、計時器），絕不用來計算可由 <code>useMemo</code> / <code>computed</code> 推導的衍生資料！
</div>
</div>

<!--
在宣告式元件架構中，「副作用 (Side Effects)」指任何會影響元件純函式運算之外的外部系統操作，包括寫入 localStorage、更新瀏覽器網址 History API、發起 fetch 請求、註冊全域事件監聽器，以及呼叫原生 <dialog> 的 showModal() 方法。React 統一透過 useEffect(setup, deps) 處理副作用，並要求在回傳的清理函式中移除監聽器或中止過期請求以防記憶體洩漏與競態條件；Vue 3 則細分為顯式指定來源的 watch()、自動追蹤依賴的 watchEffect()，以及明確的掛載/卸載鉤子 onMounted() 與 onBeforeUnmount()。兩者共通的工程反模式是「在 effect 裡 setState 同步衍生值」，這會造成多餘的二次渲染循環。
-->

---
<!-- header: '5.3 React ⇄ Vue 3 核心實戰對照' -->

## 5.3 副作用與生命週期時間軸 (`Mount ➔ Cleanup ➔ Unmount`)

<div class="card-deck">
<div class="web-svg-box">
<svg viewBox="0 0 920 265" role="img" aria-label="Component Effect and Lifecycle Timeline with StrictMode">
  <rect x="24" y="24" width="180" height="62" rx="9" fill="#dbeafe" stroke="#2563eb" stroke-width="1.8"/>
  <text x="114" y="50" text-anchor="middle" font-size="13" font-weight="700" fill="#1e40af">1. Mount (首次掛載)</text>
  <text x="114" y="70" text-anchor="middle" font-size="11" fill="#334155">Paint 後執行 setup / onMounted</text>
  <path d="M204 55 L268 55" stroke="#0f766e" stroke-width="2"/>
  <rect x="270" y="24" width="330" height="62" rx="9" fill="#fef3c7" stroke="#d97706" stroke-width="1.8"/>
  <text x="435" y="48" text-anchor="middle" font-size="12.5" font-weight="700" fill="#92400e">2. Deps Update (依賴值改變時)</text>
  <text x="435" y="68" text-anchor="middle" font-size="11" fill="#78350f">⚡ 先跑上次的 cleanup()，再跑新的 setup()</text>
  <path d="M600 55 L664 55" stroke="#dc2626" stroke-width="2"/>
  <rect x="666" y="24" width="230" height="62" rx="9" fill="#fef2f2" stroke="#dc2626" stroke-width="1.8"/>
  <text x="781" y="48" text-anchor="middle" font-size="13" font-weight="700" fill="#991b1b">3. Unmount (卸載銷毀)</text>
  <text x="781" y="68" text-anchor="middle" font-size="11" fill="#7f1d1d">跑最終 cleanup / onBeforeUnmount</text>
  <rect x="24" y="112" width="872" height="134" rx="10" fill="#f8fafc" stroke="#cbd5e1"/>
  <text x="44" y="138" font-size="13" font-weight="700" fill="#0f766e">🔬 React 18 StrictMode 開發期刻意雙次執行 (Mount ➔ Cleanup ➔ Re-Mount) 在抓什麼 Bug？</text>
  <text x="44" y="164" font-size="12" fill="#334155">• 情境：在 <code>useEffect</code> 啟動 <code>setInterval</code>、WebSocket 或 <code>fetch</code>，卻忘記寫 <code>return () =&gt; clearInterval(id)</code>。</text>
  <text x="44" y="188" font-size="12" fill="#334155">• StrictMode 透過刻意立即執行一次 Cleanup 再重新 Mount，立刻幫你暴露「監聽器沒清乾淨 / 計時器跑兩倍 / 競態條件」缺陷！</text>
  <text x="44" y="214" font-size="12" font-weight="700" fill="#1e40af">✅ 正確網路副作用清理：搭配 Ch04 學過的 <code>const ac = new AbortController(); return () =&gt; ac.abort();</code></text>
</svg>
</div>
</div>

<!--
理解副作用生命週期能防止極為棘手的非同步競態條件 (Race Condition) 與記憶體洩漏。許多學生誤以為 useEffect 的清理函式只有在元件被移除畫面的那一刻才會執行，其實只要依賴陣列內的變數改變並準備執行下一次副作用之前，框架就會先執行前一次遺留的 Cleanup 函式以撤銷過期請求或移除舊事件監聽。這也正是 React 18 StrictMode 在開發環境下故意將元件「掛載 ➔ 卸載 ➔ 再掛載」跑兩輪的原因：測試你的副作用是否具備乾淨的撤銷能力（例如搭配 AbortController 中止舊 Fetch）。
-->

---
<!-- header: '5.3 React ⇄ Vue 3 核心實戰對照' -->

## 5.3 非同步載入四態設計：`Loading` / `Error` / `Empty` / `Ready`

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 狀態機護城河（杜絕矛盾 Boolean）

```javascript
// ❌ 壞設計：isLoading && hasError 可能同時為 true！
// ✅ 好設計：互斥單一狀態 enum + AbortController 防競態
const [status, setStatus] = useState('loading');
// status ∈ { 'loading', 'error', 'empty', 'ready' }
```

- **為什麼實務上必須設計齊全四態？**
  - 只寫 Happy Path (`ready`) 會讓慢速網路下畫面像當機，且 API 500 報錯時使用者只能重整瀏覽器。

</div>
<div class="card">

### 🖥️ 四種互斥 UI 畫面成品預覽

<div class="ui-preview">
  <div class="ui-preview-head">Four Mutually Exclusive Async UI States</div>
  <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; font-size:12px;">
    <div style="padding:8px; border:1px solid #cbd5e1; border-radius:7px; background:#f8fafc;">
      <strong style="color:#475569;">1. Loading 骨架屏</strong>
      <div style="height:10px; background:#cbd5e1; border-radius:4px; margin:5px 0;"></div>
      <div style="height:10px; width:70%; background:#e2e8f0; border-radius:4px;"></div>
    </div>
    <div style="padding:8px; border:1px solid #dc2626; border-radius:7px; background:#fef2f2;">
      <strong style="color:#991b1b;">2. Error 錯誤降級</strong>
      <div style="color:#7f1d1d; margin:3px 0;">連線逾時 (Timeout)</div>
      <span style="display:inline-block; background:#dc2626; color:#fff; padding:1px 7px; border-radius:4px; font-size:11px;">↻ 重試 Retry</span>
    </div>
    <div style="padding:8px; border:1px dashed #64748b; border-radius:7px; background:#fff;">
      <strong style="color:#334155;">3. Empty 引導空態</strong>
      <div style="color:#64748b; margin:3px 0;">尚無任何任務紀錄</div>
      <span style="display:inline-block; background:#0f766e; color:#fff; padding:1px 7px; border-radius:4px; font-size:11px;">＋ 新增第一筆</span>
    </div>
    <div style="padding:8px; border:1px solid #0f766e; border-radius:7px; background:#ecfdf5;">
      <strong style="color:#065f46;">4. Ready 正常資料</strong>
      <div style="color:#064e3b; margin-top:4px;">☑ API 200 OK · 已繪製 4 筆任務卡片</div>
    </div>
  </div>
</div>

</div>
</div>
</div>

<!--
真實網路應用程式不能假設 fetch 永遠在 10 毫秒內成功且永遠回傳非空陣列。以單一字串列舉 status（loading, error, empty, ready）取代互相獨立的多個布林旗標，能保證 UI 絕對不會陷入「同時在轉圈圈又顯示查無資料」的矛盾畫面狀態，對應右側四個清晰的畫面成品原型，讓使用者在任何邊界情境下都有明確的互動退路（如 Error 狀態的可點擊 Retry 按鈕與 Empty 狀態的引導行動按鈕）。
-->

---
<!-- header: '5.3 React ⇄ Vue 3 核心實戰對照' -->

## 5.3 React ⇄ Vue 3 (4A)：React 經典工程陷阱與修復前後對比

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 1. 直接變異狀態物件／陣列（畫面零重繪）

```javascript
// ❌ 參考位址沒變，Object.is(prev, next) 為 true！
tasks.push(newTask);
setTasks(tasks); // React 判定完全沒變，直接忽略更新！

// ✅ 正解：永遠傳回全新參考（支援 ES2023 .with/.toSorted）
setTasks((prev) => [newTask, ...prev]);
```

- **關鍵檢測**：陣列方法 `.push` / `.splice` / `.sort` 皆屬原地變異；請改用解構展開、`map`、`filter` 與 `.toSorted()`。

</div>
<div class="card">

### 2. 過期閉包 (Stale Closure) 時序還原

```javascript
// ❌ 按下按鈕後連續呼叫兩次，或於 setTimeout 讀取舊快照：
function handleBurst() {
  setCount(count + 1); // count = 0 ➔ 排入 1
  setCount(count + 1); // 閉包裡 count 仍是 0 ➔ 還是排入 1！
}

// ✅ 正解：使用函式更新器讀取最新佇列值
function handleBurstFixed() {
  setCount((c) => c + 1); // 0 ➔ 1
  setCount((c) => c + 1); // 1 ➔ 2 ✅
}
```

</div>
</div>
<div class="callout">
🔍 <strong>閉包本質回顧：</strong>每一次元件函式執行都是一幀獨立的詞法快照；若非同步事件跨越渲染幀，唯獨透過 <code>(prev) =&gt; ...</code> 才能取得引擎佇列中的最新狀態！
</div>
</div>

<!--
此頁深入剖析 React 開發中最常見的兩大除錯陷阱。第一個陷阱源自淺比較參考機制：只要傳給 setTasks 的還是同一個陣列記憶體參考，即便內容多了一筆資料 React 也會判定無變更。第二個陷阱則結合第四章閉包觀念：在單次事件迴圈或非同步計時器內，函式捕捉到的 state 永遠是該渲染幀建立當下的常數快照；連呼叫兩次 setCount(count + 1) 只會重複寫入相同結果，唯有改成函式更新器 setCount(c => c + 1) 才能安全遞增。
-->

---
<!-- header: '5.3 React ⇄ Vue 3 核心實戰對照' -->

## 5.3 React ⇄ Vue 3 (4B)：Vue 3 經典陷阱與跨框架共同反模式

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 💚 Vue 3：解構 `reactive` 斷線 &amp; `structuredClone` 陷阱

```javascript
const state = reactive({ q: '', sort: 'priority' });
// ❌ 拆出純字串，脫離 Proxy 追蹤，後續修改不觸發更新！
const { q } = state;
// ✅ 優先全面採用 ref()，或搭配 toRefs(state) 保留 Ref 連結
const { q: qRef } = toRefs(state);

// ❌ 原生 structuredClone() 遇 Vue Proxy 拋 DataCloneError！
// ✅ 傳入原生 API 前須先脫殼轉為純物件
const snap = structuredClone(toRaw(tasks.value).map((t) => ({ ...t })));
```

</div>
<div class="card">

### 🚫 跨框架共同反模式：誤用 `Effect` 同步衍生狀態

```javascript
// ❌ 壞習慣：在 useEffect / watch 裡為了計算值去 setState！
const [doneCount, setDoneCount] = useState(0);
useEffect(() => {
  setDoneCount(tasks.filter((t) => t.done).length);
}, [tasks]); // 造成「多餘的二次渲染循環 + 畫面短暫閃爍舊值」！

// ✅ 正解：直接在渲染期間推導（完全不用 Effect 與額外 State！）
const doneCount = useMemo(() => tasks.filter(t => t.done).length, [tasks]);
```

</div>
</div>
<div class="callout-warn">
⚠️ <strong>黃金判斷法則：</strong>如果某個值可以完全由現有 Props 或 State 算出來，它就<strong>絕對不該</strong>成為獨立 State，也不該放進 <code>useEffect</code> / <code>watch</code>！
</div>
</div>

<!--
Vue 3 兩大陷阱與跨框架共同反模式並置對照能提醒學生：第一，基本型別在 JavaScript 屬於按值複製，將 reactive 物件直接解構賦值會徹底切斷 ES6 Proxy 攔截器連結；第二，許多從命令式切換到宣告式的工程師習慣用 useEffect 或 watch 監聽資料異動後手動 setState 更新另一份衍生計數，這不僅多餘還會讓元件被迫渲染兩次，正確做法永遠是直接在運算期以 useMemo 或 computed 推導計算。
-->

---
<!-- header: '5.3 React ⇄ Vue 3 核心實戰對照' -->

## 5.3 React ⇄ Vue 3 (5)：常用 UI 模式元件化與手機端響應式適配

<div class="card-deck">

| 常見 UI 模式 | Ch02/Ch03 原生底層 | Ch05 框架封裝 API 範例 | 📱 手機端響應式硬性準則（必檢！） |
| :--- | :--- | :--- | :--- |
| **麵包屑 (Breadcrumb)** | `<nav><ol>` + `aria-current="page"` | `<Breadcrumb items={routes} />` | 窄螢幕採 `overflow-x: auto` 橫向滑動或精簡「`‹ 返回`」 |
| **手風琴 (Accordion)** | `<details name="faq">` + `<summary>` | `<Accordion items={faqs} />` | 手機長文與篩選器首選；摘要列觸控高度 **`≥ 44px`** |
| **頁籤 (Tabs)** | `role="tablist"` + 方向鍵導覽 | `<Tabs value={tab} onChange />` | 超過 3–4 個改為水平可捲動藥丸列，不壓扁換行 |
| **模態框 (Modal)** | 原生 `<dialog closedby="any">` | `<TaskDialog open onClose />` + Portal / `<Teleport>` | 手機版 `max-height: 90dvh`、`overscroll-behavior: contain` |
| **資料表與表單** | `<table>` / `inputmode` / `:user-invalid` | `<TaskList>` / 受控表單元件 | 輸入框字級 **`≥ 16px`**（防 iOS 縮放）、`375px` **零水平溢出** |

<div class="callout">
📱 <strong>框架不會自動替你做好 RWD 與無障礙：</strong>無論使用 React 或 Vue，Lab 05 皆強制落實 <code>100dvh</code> 動態視口、<code>44×44px</code> 最小觸控目標與 <code>env(safe-area-inset-bottom)</code> 安全區留白。
</div>
</div>

<!--
本頁延續課程總藍圖的 UI 元件演進脈絡，說明如何將 Ch02 的語意化 HTML5 與 Ch03 的行動優先 CSS 封裝為跨頁復用的框架元件。實務上常見的誤區是「用了框架就隨意用 div 堆疊手刻 Modal 或手風琴」，反而喪失瀏覽器原生焦點管理與鍵盤無障礙支援。正確的工程實踐應是在框架元件內部保留原生語意標籤（例如在 TaskDialog 內使用原生 <dialog> 並透過 ref 呼叫 showModal()，或於複雜層級時搭配 React Portal / Vue Teleport 掛載至 body），同時嚴格檢核手機 375px 寬度下的觸控尺寸、輸入框防縮放字級與零橫向溢出。
-->

---
<!-- _class: lead -->
<!-- header: '5.4 現代元件化工程生態與樣式協作' -->

# 5.4 現代元件化工程生態與樣式協作
### Custom Hooks vs. Composables, SPA Routing, Global Stores &amp; Testing

> 視圖元件庫只解決 UI 渲染；真正的大型應用靠邏輯抽取、客戶端路由、分層狀態治理與自動化測試支撐。

<!--
本節將視野從單一元件語法擴展至完整的現代前端工程生態系統，並針對最容易導致架構混亂的「跨元件狀態放置與重繪爆炸半徑」提供可視化實驗室，幫助學生建立大型專案治理與測試策略的系統思維。
-->

---
<!-- header: '5.4 現代元件化工程生態與樣式協作' -->

## 5.4 元件工程生態：邏輯複用、SPA 路由與全域狀態管理

<div class="card-deck">
<div class="three-columns">
<div class="card">

### 1. 跨元件邏輯複用

- **React Custom Hooks**：`useLocalStorage`、`useDebounce`（規則：函式名以 `use` 開頭、只於元件頂層呼叫）。
- **Vue 3 Composables**：`useLocalStorage`、`useFetch`（規則：回傳 `ref` / `computed`，無呼叫順序限制）。
- **價值**：將資料擷取、快取與儲存邏輯自 UI 視圖徹底抽離，易於單元測試。

</div>
<div class="card">

### 2. SPA 用戶端路由

- **底層原理**：攔截連結點擊 ➔ 呼叫 `history.pushState()` 改寫網址但不向伺服器重載整頁 ➔ 監聽 `popstate` 切換對應元件。
- **主流方案**：React Router / TanStack Router vs. Vue Router。
- **工程注意**：部署靜態主機時須設定 Fallback 回 `index.html`，避免直接重整子路徑回傳 `404`。

</div>
<div class="card">

### 3. 全域狀態管理

- **解決痛點**：避免跨越多層元件層層傳遞 Props（**Prop Drilling**）。
- **現代輕量主流**：
  - React：**Zustand**（極簡無樣板）或 TanStack Query（專管伺服器快取）。
  - Vue 3：**Pinia**（官方推薦、完整 DevTools 與 TypeScript 推導）。

</div>
</div>
<div class="callout">
💡 <strong>狀態分層心法：</strong>「伺服器資料快取（API）」與「純用戶端 UI 狀態（開關、表單）」應分開治理；中小型專案優先使用元件局部狀態與 URL 參數，切勿過早引入過度複雜的全域 Store。
</div>
</div>

<!--
當單一頁面擴展為包含數十個視圖與共用登入態的真實專案時，單靠核心視圖庫仍不足以支撐團隊協作，因此形成了三大標準生態支柱：(1) 邏輯複用層透過 Custom Hooks 與 Composables 取代早期的 Mixin 與高階元件巢狀地獄；(2) 路由層利用 HTML5 History API 實現無重整切換與延遲載入 (Code Splitting)，但需留意伺服器端必須配置 SPA Fallback 規則；(3) 全域狀態層近年大幅簡化，React 生態從早期繁複的 Redux 轉向輕量的 Zustand 並以 TanStack Query 專責處理伺服器快取，Vue 3 則由 Pinia 正式取代 Vuex，大幅降低樣板碼與學習曲線。
-->

---
<!-- header: '5.4 現代元件化工程生態與樣式協作' -->

## 5.4 實戰比較：Custom Hook (`useStorage`) vs. Vue Composable

<div class="card-deck">
<div class="two-columns">
<div class="card">

### ⚛️ React Custom Hook (`useLocalStorage.js`)

```javascript
export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : initialValue;
    } catch { return initialValue; }
  });
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);
  return [value, setValue];
}
```

- ⚠️ **Hooks 鐵則**：只能在元件最頂層呼叫（不可寫進 `if` 或迴圈內，因為 React 用陣列索引對齊多次渲染之狀態）。

</div>
<div class="card">

### 💚 Vue 3 Composable (`useStorage.js`)

```javascript
import { ref, watch } from 'vue';

export function useStorage(key, initialValue) {
  let start = initialValue;
  try {
    const raw = localStorage.getItem(key);
    if (raw) start = JSON.parse(raw);
  } catch {}
  const data = ref(start);
  watch(data, (v) => localStorage.setItem(key, JSON.stringify(v)), { deep: true });
  return data;
}
```

- ✅ **執行機制優勢**：每次 `setup()` 只跑一次且綁定獨立的響應圖節點，對呼叫順序沒有任何限制！

</div>
</div>
</div>

<!--
將 localStorage 持久化與容錯讀取封裝為 Custom Hook 與 Composable，讓學生直接看到兩大框架如何達成 UI 邏輯與資料邏輯分離。兩段函式在元件呼叫端皆僅需一行程式碼即可為任何狀態自動加上瀏覽器持久化與 JSON 損毀防護，差異僅在底層調度約束：React Hook 每次元件重繪都會依順序重新呼叫，故嚴禁放入條件判斷式；Vue 3 Composable 在初始化 setup 執行一次後即透過 Ref 與 Watch 持續保持響應。
-->

---
<!-- header: '5.4 現代元件化工程生態與樣式協作' -->

## 5.4 SPA 用戶端路由機制：History API、巢狀 Outlet 與靜態站 404 回退

<div class="card-deck">
<div class="web-svg-box">
<svg viewBox="0 0 920 265" role="img" aria-label="SPA Client-Side Routing History API and 404 Fallback">
  <rect x="20" y="20" width="265" height="90" rx="10" fill="#dbeafe" stroke="#2563eb" stroke-width="1.6"/>
  <text x="152" y="46" text-anchor="middle" font-size="13" font-weight="700" fill="#1e40af">1. 點擊 &lt;Link to="/tasks/42"&gt;</text>
  <text x="152" y="68" text-anchor="middle" font-size="11.5" fill="#334155">e.preventDefault() 攔截整頁跳轉</text>
  <text x="152" y="88" text-anchor="middle" font-size="11.5" fill="#334155">呼叫 <code>history.pushState()</code> 改網址列</text>
  <path d="M285 65 L328 65" stroke="#2563eb" stroke-width="2"/>
  <rect x="330" y="20" width="265" height="90" rx="10" fill="#ecfdf5" stroke="#0f766e" stroke-width="1.6"/>
  <text x="462" y="46" text-anchor="middle" font-size="13" font-weight="700" fill="#065f46">2. Route Guard 與比對器</text>
  <text x="462" y="68" text-anchor="middle" font-size="11.5" fill="#334155">驗證登入權限 / 載入懶載入區塊 (Lazy)</text>
  <text x="462" y="88" text-anchor="middle" font-size="11.5" fill="#334155">比對參數 <code>id = "42"</code></text>
  <path d="M595 65 L638 65" stroke="#0f766e" stroke-width="2"/>
  <rect x="640" y="20" width="260" height="90" rx="10" fill="#faf5ff" stroke="#7c3aed" stroke-width="1.6"/>
  <text x="770" y="46" text-anchor="middle" font-size="13" font-weight="700" fill="#6d28d9">3. 巢狀 &lt;Outlet /&gt; / &lt;RouterView /&gt;</text>
  <text x="770" y="68" text-anchor="middle" font-size="11.5" fill="#334155">外層 Navbar / Sidebar 保持不重繪</text>
  <text x="770" y="88" text-anchor="middle" font-size="11.5" fill="#334155">僅替換中央子視圖為 Detail 頁</text>
  <rect x="20" y="136" width="880" height="110" rx="10" fill="#fef2f2" stroke="#dc2626" stroke-width="1.6"/>
  <text x="40" y="164" font-size="13.5" font-weight="700" fill="#991b1b">🚨 部署常見事故：為什麼開發機好好的，一按 F5 重整就變 404 Not Found？</text>
  <text x="40" y="190" font-size="12" fill="#7f1d1d">• 使用者在 <code>https://app.com/tasks/42</code> 按重整，瀏覽器會把路徑直接送去伺服器尋找真實檔案，但伺服器目錄下只有 <code>index.html</code>！</text>
  <text x="40" y="214" font-size="12" font-weight="700" fill="#065f46">• ✅ 解決方案：Nginx / Vercel / Netlify 設定 Fallback rewrite <code>try_files $uri /index.html</code>（或改用 Hash 路由 <code>/#/tasks/42</code>）。</text>
</svg>
</div>
</div>

<!--
本圖解釋單頁應用路由如何在不向伺服器要求新 HTML 的前提下切換頁面，以及學生部署靜態網站（如 GitHub Pages）時幾乎百分之百會遇到的 F5 404 問題。核心原理在於：在用戶端點擊導覽連結時，路由庫攔截瀏覽器預設跳轉並用 HTML5 History API 改寫網址列，再抽換巢狀 <Outlet> 內部元件；然而當使用者直接貼上深層網址或按下 F5 重新整理，請求會直接打到靜態網頁伺服器，若伺服器沒有配置將所有未知路徑重導回單一入口 index.html 的 Fallback 規則，就會立即吐出 404 錯誤頁面。
-->

---
<!-- header: '5.4 現代元件化工程生態與樣式協作' -->

## 5.4 狀態放置與 Prop Drilling (4 層穿透) vs. Store 直連訂閱

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 😫 Prop Drilling：無關中間層被迫層層轉手

<div class="web-svg-box">
<svg viewBox="0 0 460 220" role="img" aria-label="Prop Drilling 4 Layers">
  <rect x="135" y="12" width="190" height="34" rx="8" fill="#dbeafe" stroke="#2563eb"/>
  <text x="230" y="34" text-anchor="middle" font-size="12" font-weight="700" fill="#1e40af">App (user, theme)</text>
  <path d="M230 46 L230 66" stroke="#dc2626" stroke-width="2" stroke-dasharray="4 3"/>
  <rect x="105" y="66" width="250" height="32" rx="7" fill="#fef2f2" stroke="#dc2626"/>
  <text x="230" y="86" text-anchor="middle" font-size="11.5" fill="#991b1b">LayoutShell (根本用不到 user/theme)</text>
  <path d="M230 98 L230 118" stroke="#dc2626" stroke-width="2" stroke-dasharray="4 3"/>
  <rect x="105" y="118" width="250" height="32" rx="7" fill="#fef2f2" stroke="#dc2626"/>
  <text x="230" y="138" text-anchor="middle" font-size="11.5" fill="#991b1b">SidebarNav (純當無辜傳聲筒)</text>
  <path d="M230 150 L230 170" stroke="#dc2626" stroke-width="2" stroke-dasharray="4 3"/>
  <rect x="125" y="170" width="210" height="36" rx="8" fill="#ecfdf5" stroke="#0f766e"/>
  <text x="230" y="193" text-anchor="middle" font-size="12" font-weight="700" fill="#065f46">UserAvatarBadge (才終於用到!)</text>
</svg>
</div>

</div>
<div class="card">

### ⚡ Zustand / Pinia Selector：跨樹精準直連

<div class="web-svg-box">
<svg viewBox="0 0 460 220" role="img" aria-label="Zustand and Pinia Store Direct Subscription">
  <rect x="14" y="16" width="152" height="106" rx="10" fill="#fef3c7" stroke="#d97706" stroke-width="1.8"/>
  <text x="90" y="42" text-anchor="middle" font-size="12.5" font-weight="700" fill="#92400e">Store (外部獨立倉)</text>
  <text x="90" y="66" text-anchor="middle" font-size="11" fill="#78350f">• filter: 'todo'</text>
  <text x="90" y="86" text-anchor="middle" font-size="11" fill="#78350f">• user: 'Nick'</text>
  <text x="90" y="106" text-anchor="middle" font-size="11" fill="#78350f">• setFilter()</text>
  <rect x="220" y="18" width="224" height="36" rx="7" fill="#f1f5f9" stroke="#94a3b8"/>
  <text x="332" y="40" text-anchor="middle" font-size="11.5" fill="#64748b">Layout / Sidebar (零訂閱·免重繪)</text>
  <rect x="220" y="76" width="224" height="44" rx="8" fill="#ecfdf5" stroke="#0f766e" stroke-width="1.6"/>
  <text x="332" y="96" text-anchor="middle" font-size="11.5" font-weight="700" fill="#065f46">TaskFilterBar (選取 s.filter)</text>
  <text x="332" y="112" text-anchor="middle" font-size="10.5" fill="#064e3b">只在 filter 變時才重繪！</text>
  <rect x="220" y="142" width="224" height="44" rx="8" fill="#dbeafe" stroke="#2563eb" stroke-width="1.6"/>
  <text x="332" y="162" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1e40af">UserAvatarBadge (選取 s.user)</text>
  <text x="332" y="178" text-anchor="middle" font-size="10.5" fill="#1e3a8a">只在 user 變時才重繪！</text>
  <path d="M166 64 L220 96 M166 84 L220 162" stroke="#d97706" stroke-width="2"/>
</svg>
</div>

</div>
</div>
</div>

<!--
對比左右兩張架構圖，學生能清楚理解何時該將狀態留在本機 Props、何時該導入輕量 Store。當應用程式階層深達四五層，只為了讓最深處的頭像徽章讀取使用者設定而被迫在 Layout 與 Sidebar 上硬塞過渡性 Props（稱為 Prop Drilling），不僅大幅增加重構阻力，還會迫使中間無辜的父層跟著重新渲染。Zustand 與 Pinia 將這類跨越遠距離且被多處共享的狀態提升至元件樹外部獨立管理，讓終端葉子元件透過 Selector 精準直連訂閱所需欄位。
-->

---
<!-- header: '5.4 現代元件化工程生態與樣式協作' -->

## 5.4 互動實驗室：狀態放置與重繪爆炸半徑視覺化

<div class="card-deck">
<div class="web-lab-stage" id="ch05-state-lab">
<div class="web-lab-toolbar">
  <button type="button" class="web-lab-btn is-active" data-statemode="lift">🌳 狀態全提至 App (Prop Drilling)</button>
  <button type="button" class="web-lab-btn" data-statemode="colocate">📦 局部下放 + Zustand/Pinia Selector</button>
  <button type="button" class="web-lab-btn" id="state-fire-draft">⌨️ 模擬輸入 Modal 表單打字 (1 次)</button>
  <button type="button" class="web-lab-btn" id="state-fire-filter">🔍 模擬切換 Filter</button>
</div>
<div class="web-lab-grid-55">
  <div class="web-lab-panel">
    <h4>元件樹節點重繪熱區（觀察受波及節點數量！）</h4>
    <div id="state-tree-view" style="display:grid; gap:6px; font-size:12.5px;"></div>
  </div>
  <div class="web-lab-panel">
    <h4>爆炸半徑評估與建議</h4>
    <div class="web-lab-console" id="state-console" style="min-height: 155px;"></div>
  </div>
</div>
</div>
</div>

<!--
這座「重繪爆炸半徑模擬器」具體比較兩種實務狀態擺放策略的效能差異：當工程師把連對話框打字草稿都偷懶塞在根元件 App 時，每次按鍵打字都會連帶引發 Sidebar、FilterBar 與整個 TaskList 全部重跑（重繪爆炸半徑 5/5 節點）；若依照狀態最小化原則將草稿下放進 TaskDialog 並讓篩選器與統計徽章直連輕量 Selector Store，輸入打字時重繪半徑直接縮減至單一節點 1/5，流暢度截然不同。
-->

---
<!-- header: '5.4 現代元件化工程生態與樣式協作' -->

## 5.4 現代樣式與 UI 元件庫協作：Tailwind CSS + Headless UI

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 現代主流組合：Utility-First + Headless UI

- **Headless UI（無樣式行為原語）**：
  - **Radix UI / React Aria**（React）、**Reka UI**（Vue 3）。
  - **只管最難的行為與無障礙**：鍵盤方向鍵導覽、焦點圈限、ARIA 屬性、RTL 與螢幕報讀；**零預設樣式**，完全交由你掌控視覺。
- **搭配 Tailwind CSS 與 shadcn/ui**：
  - 以原始碼複製進專案（而非黑箱 npm 套件），兼得**高可客製性**與 **WCAG 無障礙合規**。

</div>
<div class="card">

### 傳統成品元件庫 vs. Headless 權衡

| 選型路線 | 代表生態 | 優點與適用情境 |
| :--- | :--- | :--- |
| **原生 CSS + Tokens** | Lab 04 / 05 範例 | 零相依、完全掌握底層標準 |
| **Tailwind + Headless** | shadcn/ui、shadcn-vue | 客製品牌設計系統、體積輕量 |
| **成品企業元件庫** | MUI、Vuetify、Element Plus | 開箱即用複雜表格／日期選擇器、企業內部後台首選 |

</div>
</div>
<div class="callout">
📌 <strong>搭配原則：</strong>企業內部管理後台追求開發速度可選 <strong>MUI / Vuetify / Element Plus</strong>；對外品牌產品或客製設計系統則首推 <strong>Tailwind CSS + Headless UI (Radix / Reka / shadcn)</strong>。
</div>
</div>

<!--
呼應第三章的 CSS 框架光譜，現代前端框架的樣式協作已從早期難以覆寫的單體式元件庫，演進為「行為與視覺徹底解耦」的 Headless UI 典範。以 Radix UI（React）與 Reka UI（Vue 3）為代表的無樣式原語函式庫，專門承擔工程師最容易寫錯的 WAI-ARIA 規格、複合鍵盤互動與焦點管理，再透過 Tailwind CSS 或 Design Tokens 注入品牌外觀；shadcn/ui 與 shadcn-vue 更進一步採用「CLI 複製元件源碼至專案內」的模式，讓團隊直接擁有完整修改權。然而在需要複雜資料表格與快速交付的企業內部後台，成熟的成品元件庫如 MUI、Vuetify 或 Element Plus 依然具備極高的投資報酬率。
-->

---
<!-- header: '5.4 現代元件化工程生態與樣式協作' -->

## 5.4 元件測試金字塔與 Headless UI 無障礙成品預覽

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 🛡️ 前端三層測試防線（結合 SQA 思維）

| 測試層級 | 工具代表 | 驗證對象與原則 |
| :--- | :--- | :--- |
| **1. 單元測試** | **Vitest** | 純衍生函式 (`filterTasks`, `stats`)、Custom Hook / Composable 邏輯與邊界值 |
| **2. 元件整合** | **Testing Library** | 以 `getByRole('button')` 與真實點擊測試「行為輸出」，**絕不測試內部實作細節** |
| **3. 端對端 (E2E)** | **Playwright** | 真實 Chromium 跑跨頁路徑、`375px` 手機 RWD 與鍵盤 `Esc` 關閉彈窗 |

</div>
<div class="card">

### 🖥️ Headless + Tailwind 成品預覽 (`shadcn` 風格)

<div class="ui-preview">
  <div class="ui-preview-head">Accessible Dropdown + Button Group (Reka/Radix)</div>
  <div style="display:grid; gap:10px; font-size:13px;">
    <div style="display:flex; gap:8px; align-items:center;">
      <span style="background:#0f172a; color:#fff; padding:6px 12px; border-radius:6px; font-weight:700; font-size:12px;">＋ 新增任務</span>
      <span style="border:1.5px solid #2563eb; background:#eff6ff; color:#1e40af; padding:5px 11px; border-radius:6px; font-weight:700; font-size:12px; box-shadow:0 0 0 3px rgba(37,99,235,0.2);">篩選：全部 ▾ (Focused)</span>
    </div>
    <div style="border:1px solid #cbd5e1; border-radius:8px; background:#fff; padding:6px; box-shadow:0 8px 18px rgba(15,23,42,0.1); font-size:12px;">
      <div style="padding:5px 8px; border-radius:4px; background:#f1f5f9; font-weight:700;">✓ All Tasks (aria-selected="true")</div>
      <div style="padding:5px 8px;">○ Pending Only (↑ / ↓ 鍵盤切換)</div>
      <div style="padding:5px 8px;">○ Completed Only (Esc 關閉返回焦點)</div>
    </div>
  </div>
</div>

</div>
</div>
</div>

<!--
高質量的元件庫離不開清晰的測試策略。現代前端測試放棄早期脆弱的 Enzyme 快照與內部狀態探測，全面擁抱 Testing Library 所倡導的「像真實使用者一樣測試你的元件」：優先使用 ARIA Role 與可見標籤選取按鈕，以 userEvent 模擬點擊並斷言真實文字結果，確保未來從 React 重構至 Vue 3 或更換內部實作時測試案例仍舊有效。右側成品預覽則具體展示 Headless UI 搭配 Tailwind 所打造的焦點環圈與鍵盤無障礙選單結構。
-->

---
<!-- _class: lead -->
<!-- header: '5.5 AI 時代跨框架工程與遷移審查' -->

# 5.5 AI 時代跨框架工程與遷移審查
### 規格驅動遷移流、Component Spec 實戰與人工紅線檢核表

> 在 AI 一鍵生成時代，軟體工程師真正不可替代的價值是「明確訂出介面契約」與「抓出 AI 生成碼中的隱蔽缺陷」。

<!--
本節從規格驅動開發出發，完整演練如何將同一份 Component Spec 契約交給 AI 進行 React ⇄ Vue 3 跨框架遷移，並將工程審查拆分為狀態語意與資安無障礙兩組具體檢核表，培養學生擔任 AI 程式碼 Reviewer 的關鍵實戰力。
-->

---
<!-- header: '5.5 AI 時代跨框架工程與遷移審查' -->

## 5.5 AI 時代的跨框架開發：規格驅動與 React ⇄ Vue 3 遷移流

<div class="card-deck">
<div class="flow-strip">
<div class="flow-node"><strong>1. 定義共同規格</strong>Props / Events / 狀態與邊界</div>
<div class="flow-arrow">➔</div>
<div class="flow-node"><strong>2. 主框架手寫實作</strong>深入掌握狀態與元件切分</div>
<div class="flow-arrow">➔</div>
<div class="flow-node"><strong>3. AI Skill 遷移</strong><code>framework-port/SKILL.md</code></div>
<div class="flow-arrow">➔</div>
<div class="flow-node"><strong>4. 人工實測審查</strong>依賴 / XSS / 無障礙 / RWD</div>
</div>
<div class="two-columns">
<div class="card">

### 為何要採「規格驅動 (Spec-Driven)」？

- **消除跨框架語意落差**：先定案「輸入 Props、輸出 Events、空狀態、無障礙鍵盤行為」，再讓 AI 依規格生成另一框架實作。
- **固化專案規範**：將團隊紅線寫入 `.agents/skills/framework-port/SKILL.md`，讓 AI 每次遷移皆遵守一致的元件命名與防禦準則。

</div>
<div class="card">

### 跨框架概念 1 對 1 映射表（遷移字典）

| 抽象概念 | React 18+ | Vue 3 Composition API |
| :--- | :--- | :--- |
| **響應狀態** | `useState` | `ref` |
| **衍生狀態** | `useMemo` | `computed` |
| **副作用** | `useEffect` | `watch` / `watchEffect` |
| **DOM 參考** | `useRef` | template `ref` |
| **邏輯複用** | Custom Hook | Composable |

</div>
</div>
</div>

<!--
在大型語言模型與 AI 程式碼代理普及的環境下，純粹記憶特定框架的語法細節已不再是資工系學生的核心護城河，真正稀缺的能力在於「系統架構設計、跨框架語意對應與嚴格品質審查」。透過規格驅動開發 (Spec-Driven Development)，工程師先將介面契約與狀態邊界明確文字化，接著在主選框架完成實作後，結合客製化的 Antigravity framework-port Skill 驅動 AI 執行跨框架遷移，最後依據自動化語法檢核與瀏覽器端實測逐條驗收。這套流程同時鍛鍊了抽象設計力與 Code Review 洞察力。
-->

---
<!-- header: '5.5 AI 時代跨框架工程與遷移審查' -->

## 5.5 實戰演練：從 Component Spec 遷移 `CategoryProgressCard`

<div class="card-deck">
<div class="two-columns-64">
<div class="card">

### Step 1: 共同規格書 (`spec.md` 單一契約)

- **Props 輸入**：`label: string`, `done: number`, `total: number`
- **衍生計算**：`rate = total > 0 ? Math.round((done/total)*100) : 0`（防除零！）
- **Events**：`onFilterByCategory(label)`
- **無障礙 &amp; RWD**：採用 `<button type="button">`、最小點擊高度 `44px`

### Step 2: 1-to-1 遷移結果（雙版語法對齊）

```jsx
// ⚛️ React Output (Props + Inline Derived + Button)
const rate = total > 0 ? Math.round((done / total) * 100) : 0;
return <button type="button" onClick={() => onSelect(label)}>{label}: {rate}%</button>;
```

```html
<!-- 💚 Vue 3 Port (Props + computed + defineEmits) -->
<script setup>
const rate = computed(() => props.total > 0 ? Math.round((props.done / props.total) * 100) : 0);
</script>
<template><button type="button" @click="emit('select', label)">{{ label }}: {{ rate }}%</button></template>
```

</div>
<div class="card">

### 🖥️ 雙框架一致成品輸出

<div class="ui-preview">
  <div class="ui-preview-head">Exercise 05 Goal · Identical Spec Output</div>
  <div style="display:grid; gap:8px; font-size:12.5px;">
    <div style="padding:9px 11px; border:1.5px solid #0f766e; border-radius:8px; background:#ecfdf5;">
      <div style="display:flex; justify-content:space-between; font-weight:700; color:#065f46; margin-bottom:5px;">
        <span>⚛️ Core JS Tasks</span><span>3 / 4 (75%)</span>
      </div>
      <div style="height:7px; background:#a7f3d0; border-radius:999px; overflow:hidden;">
        <div style="width:75%; height:100%; background:#0f766e;"></div>
      </div>
    </div>
    <div style="padding:9px 11px; border:1.5px solid #64748b; border-radius:8px; background:#f8fafc;">
      <div style="display:flex; justify-content:space-between; font-weight:700; color:#334155; margin-bottom:5px;">
        <span>📭 Empty Category (total=0)</span><span>0 / 0 (0%)</span>
      </div>
      <div style="height:7px; background:#e2e8f0; border-radius:999px;"></div>
    </div>
  </div>
</div>

</div>
</div>
</div>

<!--
此演練頁把 Exercise 05 的核心作業實體化為一個可直接檢視對照的教學樣板。在開始寫一行程式碼或提示 AI 以前，先定義明確的 Component Specification（輸入欄位型別、分母為 0 的邊界保護、向上回傳的事件名稱以及鍵盤無障礙標籤）。接著學生就能要求 AI 依據這份共用契約將自己手寫好的 React 元件 1 對 1 翻譯成 Vue 3 Composition API，並比對兩者在螢幕上的視覺與邊界行為是否達成 100% 等價。
-->

---
<!-- header: '5.5 AI 時代跨框架工程與遷移審查' -->

## 5.5 AI 生成框架程式碼的四大人工審查檢核表 (1)：狀態與副作用

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 1. 狀態響應與不可變性審查

- **React**：是否誤對狀態陣列呼叫 `.push()`、`.sort()` 或在 `setState` 內遺漏函式更新器造成 Stale Closure？
- **Vue 3**：是否誤將 `reactive()` 直接解構導致失去響應性？將狀態傳入 `structuredClone()` 前是否已脫離 `Proxy`？

### 2. 副作用依賴與記憶體洩漏

- `useEffect` 依賴陣列是否完整？是否誤把衍生計算寫進 `useEffect` 造成雙重渲染？
- 外部事件監聽、`setInterval` 或 `fetch` 是否具 `return () => ...` 或 `onBeforeUnmount` 清理？

</div>
<div class="card">

### 3. 資安與原生無障礙 (A11y)

- **零不安全 HTML 注入**：嚴禁對使用者輸入使用 React `dangerouslySetInnerHTML` 或 Vue `v-html`。
- **原生元件語意**：是否擅自把 `<button>` 改成 `<div onClick>`？是否在原生 `<dialog>` 多餘加上 `role="dialog"`？

### 4. 手機端響應式與邊界驗證

- 於 DevTools `375px` 寬度檢查是否出現水平溢出捲軸。
- 確認使用 `100dvh`、按鈕觸控高度 `≥ 44px`、輸入框字級 `≥ 16px` 且鍵盤 `Tab` / `Esc` 操作完整無礙。

</div>
</div>
</div>

<!--
AI 產出框架程式碼雖然速度極快，但極易在四個高風險領域埋下隱蔽缺陷：(1) 跨框架遷移時混淆 React 不可變語意與 Vue Proxy 變異語意；(2) 遺漏 useEffect 依賴陣列或忘記在元件卸載時移除視窗監聽器造成記憶體洩漏；(3) 為了省事輸出 div onclick、冗餘 ARIA 角色或 v-html / dangerouslySetInnerHTML 造成無障礙與 XSS 雙重漏洞；(4) 忽略行動裝置視口動態高度 (100dvh) 與觸控目標尺寸規範。這份四構面檢核表將直接作為 Lab 05 與 Exercise 05 審查報告的評分基準。
-->

---
<!-- header: '5.5 AI 時代跨框架工程與遷移審查' -->

## 5.5 AI 生成框架程式碼人工審查 (2)：資安、無障礙與手機端實測

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 3. 資安 XSS 與原生語意審查（常見 AI 偷懶寫法）

| 審查檢查項目 | ❌ AI 常見高風險輸出 | ✅ 人工改寫基準 |
| :--- | :--- | :--- |
| **HTML 注入防線** | `<div v-html="userBio" />` / `dangerouslySetInnerHTML` | **一律禁止**，或先過 `DOMPurify.sanitize()` |
| **原生互動語意** | `<div class="btn" onClick={save}>儲存</div>` | 必用原生 `<button type="button">` 支援鍵盤 Tab/Enter |
| **模態彈窗無障礙** | 自寫滿屏黑底 `div` 蓋版且缺焦點鎖定 | 使用原生 `<dialog>.showModal()` 搭配 `Esc` 關閉 |

</div>
<div class="card">

### 4. 手機端 `375px` 響應式與邊界實測

<div class="ui-preview">
  <div class="ui-preview-head">DevTools 375px Mobile Checklist</div>
  <div style="font-size:12.5px; display:grid; gap:6px; color:#334155;">
    <div>✅ <strong>動態視口高度</strong>：主容器採 <code>min-height: 100dvh</code>（避開手機網址列遮擋）。</div>
    <div>✅ <strong>最小觸控區</strong>：按鈕與篩選晶片高度 <code>≥ 44px</code>。</div>
    <div>✅ <strong>防 iOS 自動縮放</strong>：所有 <code>&lt;input&gt;</code> 字級 <code>≥ 16px</code>。</div>
    <div>✅ <strong>零水平溢出</strong>：長網址標題加 <code>overflow-wrap: anywhere</code>。</div>
  </div>
</div>

</div>
</div>
</div>

<!--
AI 程式碼代理在產出視覺元件時常為了省事而出現兩大盲點：一是用泛型 <div> 掛上 onclick 替代原生 <button>，導致只用鍵盤操作的使用者完全無法觸及功能；二是直接引用不安全的 v-html 或 dangerouslySetInnerHTML，重新打開在 Ch04 已經嚴格防範的跨站腳本攻擊 (XSS) 漏洞。本檢核表要求學生在驗收 AI 生成碼時，除了逐行審查安全與無障礙標籤外，也必須實地打開 DevTools 切換至 375px 手機寬度檢驗零水平捲軸與 44px 觸控高度。
-->

---
<!-- _class: lead -->
<!-- header: '5.6 隨堂測驗、實驗與 Lab 05 雙框架實戰' -->

# 5.6 隨堂測驗、實驗與 Lab 05 雙框架實戰
### CCQ 1–4、Mini Proxy 挑戰與 Study Sprint 雙版本實戰預覽

> 透過四道觀念核對問答與雙版本免建置 Live Demo，檢驗架構選型、底層引擎與元件設計的真實掌握度。

<!--
最後一節整合了四題概念核對問答（分別針對渲染架構選型、雙框架狀態陷阱、Virtual DOM key 錯位與衍生狀態副作用）、Pair Lab 小組動態追蹤練習，以及 Lab 05 實作展覽，協助學生完成從理解概念到實際動手對照與審查的完整學習閉環。
-->

---
<!-- header: '5.6 隨堂測驗、實驗與 Lab 05 雙框架實戰' -->

## 概念核對問答 (CCQ 1)

<div class="ccq-columns">
<div class="ccq-text">

某新創團隊規劃建置一座「**公開技術文件與教學部落格網站**」，95% 內容為靜態文章，僅右上角搜尋框與文末互動投票區需要 JavaScript，且極度重視搜尋引擎排名 (SEO) 與行動網路首屏載入速度 (LCP)。下列哪一種架構選型最為適切？

- **A.** 純 SPA / CSR 架構（空 HTML 殼搭配大型單一 JS Bundle），將所有文章包進前端路由動態載入。
- **B.** Islands 群島架構（如 Astro），預設輸出純靜態 HTML，僅針對搜尋框與投票區進行局部水合。
- **C.** 傳統動態 SSR 架構，每次讀者瀏覽同一篇靜態文章時皆即時查詢資料庫重新組裝整頁 HTML。
- **D.** 純用戶端動態渲染搭配全頁水合，先在瀏覽器執行完所有文章元件腳本後再繪製首次畫面。

</div>
<div class="ccq-logo">
<div class="ccq-badge-card">
<div class="ccq-badge-icon">🧭</div>
<strong>CCQ 1</strong><br>
渲染架構演進<br>
LCP / SEO 權衡<br>
Islands 局部水合
</div>
</div>
</div>

<!--
本題測驗學生能否依據實際系統特徵進行渲染架構選型。題幹明確指出三個關鍵約束：95% 為靜態閱讀內容、僅極少數局部互動元件、且高度要求 SEO 與行動端 LCP 首屏效能。選項 A 的純 SPA/CSR 須先下載並解析完整 JS Bundle 才繪製內容，首屏與 SEO 表現最弱；選項 C 雖可改善首屏與 SEO，但對高度靜態的文章每次請求都動態查詢資料庫，徒增伺服器運算成本與延遲；選項 D 仍會將大量無謂的 JS 送往用戶端阻塞主執行緒。唯獨選項 B 的 Islands 群島架構以靜態 HTML 為基底、預設零 JS，僅對搜尋框與投票區進行選擇性局部水合，最精準契合題目需求。正確答案為 B。
-->

---
<!-- header: '5.6 隨堂測驗、實驗與 Lab 05 雙框架實戰' -->

## 概念核對問答 (CCQ 2)

<div class="ccq-columns">
<div class="ccq-text">

關於 **React 18+** 與 **Vue 3** 底層狀態更新機制的工程陷阱與正確寫法，下列敘述何者**正確**？

- **A.** 在 React 中直接呼叫 `tasks.push(item); setTasks(tasks);` 即可觸發重繪，因為 Virtual DOM 會逐欄比對原陣列內容。
- **B.** 在 Vue 3 中將 `reactive({ q: '' })` 直接解構為 `const { q } = state` 仍可維持響應性，因為基本型別會自動繼承 Proxy。
- **C.** React 須透過新陣列參考（如 `setTasks(prev => [...prev, item])`）觸發重繪；Vue 3 若須解構 `reactive()` 應使用 `toRefs()`。
- **D.** 兩大框架皆規定必須在 `useEffect` 或 `watchEffect` 中手動撰寫完整的依賴陣列，否則無法追蹤任何衍生計算狀態。

</div>
<div class="ccq-logo">
<div class="ccq-badge-card">
<div class="ccq-badge-icon">⚙️</div>
<strong>CCQ 2</strong><br>
React 不可變更新<br>
Vue Proxy 響應性<br>
工程陷阱辨析
</div>
</div>
</div>

<!--
本題檢驗學生是否真正理解 React Virtual DOM 參考比對與 Vue 3 ES6 Proxy 依賴追蹤的本質差異。選項 A 錯誤：React 透過 Object.is() 比較前後狀態參考，原地 push 並傳回同一陣列參考會使 React 判定未變而略過重新渲染。選項 B 錯誤：從 reactive() 解構出基本型別字串會以值複製脫離 Proxy 物件，導致後續修改失去響應追蹤。選項 D 錯誤：Vue 3 的 computed 與 watchEffect 依靠 Proxy get 攔截自動追蹤依賴，無需手動填寫依賴陣列。唯有選項 C 精準點出兩框架的核心工程規範。正確答案為 C。
-->

---
<!-- header: '5.6 隨堂測驗、實驗與 Lab 05 雙框架實戰' -->

## 概念核對問答 (CCQ 3)

<div class="ccq-columns">
<div class="ccq-text">

在 React 與 Vue 3 的待辦清單中，若清單支援「**在最上方插入新任務**」，且每一列元件內部包含一個非受控備註 `<input>`，開發者卻誤將陣列索引 `index` 設為 `key`（`key={index}`）。插入新任務後會出現何種現象？

- **A.** 框架立即拋出編譯期語法錯誤，拒絕渲染任何清單項目至瀏覽器畫面。
- **B.** 第一列的新任務標題更新了，但原本寫在舊第一列備註欄的文字卻錯留在新第一列！
- **C.** 清單中所有項目的勾選狀態全部重設，且原本寫在第一列的文字被徹底清空。
- **D.** 只有 React 發生備註文字錯位，Vue 3 的 `Proxy` 引擎可自動識別物件位址而不受影響。

</div>
<div class="ccq-logo">
<div class="ccq-badge-card">
<div class="ccq-badge-icon">💡</div>
<strong>CCQ 3</strong><br>
單選概念題<br>
VDOM Key 識別機制<br>
<a href="https://nlhsueh.github.io/nickedupocket/?course=web&unit=05" target="_blank">作答入口</a>
</div>
</div>
</div>

<!--
此題直接檢核學生對「Virtual DOM key 識別演算法」的掌握。當以陣列索引 index 作為 key 並在陣列開頭插入元素時，原本位於索引 0 的舊元素會被推至索引 1，新元素佔據了索引 0；無論 React 還是 Vue 3 的 Reconciler 在同層比對時看到 key=0 依然存在，便會復用該既有真實 DOM 節點並僅更新外部文字 props，導致底層 DOM input 內部的游標或非受控輸入值張冠李戴留在新第一列。正確答案為 B。
-->

---
<!-- header: '5.6 隨堂測驗、實驗與 Lab 05 雙框架實戰' -->

## 概念核對問答 (CCQ 4)

<div class="ccq-columns">
<div class="ccq-text">

審查 AI 生成的 React 程式碼時，發現它為了顯示已完成任務數量，寫了 `const [done, setDone] = useState(0)` 並搭配 `useEffect(() => setDone(tasks.filter(t => t.done).length), [tasks])`。下列哪一項審查評語最準確？

- **A.** 此為標準最佳實踐，`useEffect` 能有效快取過濾後的計算結果避免重複執行。
- **B.** 屬於衍生狀態冗餘：應移除 `done` 狀態與 `useEffect`，直接於渲染期以變數或 `useMemo` 計算。
- **C.** 應將 `[tasks]` 改為空依賴陣列 `[]`，確保元件只在掛載時算一次效能最好。
- **D.** 缺乏 `return () => clearTimeout()` 清理函式，會直接在記憶體造成嚴重 Listener 洩漏。

</div>
<div class="ccq-logo">
<div class="ccq-badge-card">
<div class="ccq-badge-icon">💡</div>
<strong>CCQ 4</strong><br>
單選概念題<br>
衍生狀態 vs. 副作用<br>
<a href="https://nlhsueh.github.io/nickedupocket/?course=web&unit=05" target="_blank">作答入口</a>
</div>
</div>
</div>

<!--
本題考核工程師審查 AI 程式碼時能否辨識「誤將衍生狀態寫進 Effect」的典型反模式。當資料已經完整存在於 tasks 狀態中，doneCount 完全屬於純計算衍生值；額外建立一個獨立 state 再靠 useEffect 去同步更新，不僅破壞單一真相來源原則，更會強迫 React 在每次 tasks 變動時跑兩次渲染（先跑舊 doneCount，再觸發 effect 跑新 doneCount）。最準確的修改評語為移除冗餘 state 與 effect，改為純粹的渲染期推導計算（選項 B）。
-->

---
<!-- header: '5.6 隨堂測驗、實驗與 Lab 05 雙框架實戰' -->

## 課堂動腦挑戰：Mini Proxy 實驗與元件拆分 (Pair Lab)

<div class="discussion-columns">
<div class="discussion-text">

請兩人一組，於 <strong>5 分鐘</strong>內完成以下兩項核心演練：

```javascript
const state = reactive({ total: 4, done: 1, label: 'Sprint' });
effect(() => {
  console.log(`進度：${Math.round((state.done / state.total) * 100)}%`);
});
state.label = 'Ch05';  // 問題 1：會觸發上面 effect 重跑嗎？為什麼？
state.done = 2;        // 問題 2：會輸出什麼？哪個攔截器負責派發？
```

1. **Proxy 精準追蹤驗證**：回答上方註解中問題 1 與問題 2，說明為何修改 `state.label` 不該引發無謂重算。
2. **元件樹職責切分**：針對 Ch04 的 `Study Sprint Task Tracker`，討論為何將介面切為 **`TaskFilterBar`、`TaskList`、`TaskItem`、`TaskDialog`** 4 個元件，並指出哪一項狀態應留在 `App`、哪一項狀態可留在 `TaskDialog` 內部？

</div>
<div class="discussion-logo">
<div class="ccq-badge-card">
<div class="ccq-badge-icon">🔬</div>
<strong>Mini Proxy Lab</strong><br>
限時 5 分鐘<br>
追蹤 Track / Trigger<br>
規劃元件資料流
</div>
</div>
</div>

<!--
本小組練習同時串聯底層原理與架構設計兩項能力。第一部分透過兩行賦值讓學生驗證細粒度依賴追蹤的威力：由於 effect 回呼內只讀取了 state.done 與 state.total，從未讀取 state.label，因此 bucket 內只有 done 與 total 鍵值登錄了該 effect；修改 state.label 時觸發 set 但查無訂閱者，故完全不會浪費運算重跑；直到修改 state.done = 2 時，Proxy.set 才精準派發重跑並印出「進度：50%」。第二部分引導學生練習狀態放置原則：跨元件共享的 tasks 與 filters 必須提升至 App 作為單一真相來源，而表單輸入中的暫存草稿欄位（title、snippet 等）只需封裝在 TaskDialog 局部狀態即可，避免每次打字引發整棵清單樹不必要重算。
-->

---
<!-- header: '5.6 隨堂測驗、實驗與 Lab 05 雙框架實戰' -->

## Lab 05 實作預覽：Study Sprint 雙框架對照實戰

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 實習手冊與雙版本免建置展示

- 📖 **實習手冊**：[Lab 05 React ⇄ Vue 3 雙語實戰手冊](../../lab.html?file=LabDemo/u05_framework/lab05_react_vue_dual.md)
- ⚛️ **React 18+ 展示**：[Study Sprint — React 版](../../LabDemo/u05_framework/demo-react/index.html)
- 💚 **Vue 3 展示**：[Study Sprint — Vue 3 版](../../LabDemo/u05_framework/demo-vue/index.html)

| 1 對 1 元件模組 | React (`demo-react`) | Vue 3 (`demo-vue`) |
| :--- | :--- | :--- |
| **`useLocalStorage`** | Custom Hook | Composable |
| **`TaskFilterBar`** | Props + `onFilterChange` | Props + `@update-filter` |
| **`TaskList / Item`** | `useMemo` + Callback | `computed` + `$emit` |
| **`TaskDialog`** | `useRef` + `useEffect` | template `ref` + `watch` |

</div>
<div class="card">

### 驗收與 Exercise 05 任務重點

1. **一鍵雙版對照**：兩版頁首均提供 `⇄ 切換對照` 按鈕，實際比對相同規格在兩大引擎下的程式碼結構與互動一致性。
2. **資安與 RWD 實測**：輸入 `<img src=x onerror=alert(1)>` 驗證自動跳脫；切換 `375px` 手機寬度檢核零水平溢出與 `44px` 觸控區。
3. **Exercise 05（主實作 + AI 遷移審查）**：
   - 自選 React 或 Vue 3 新增 `CategoryProgressCard` 元件。
   - 建立 `.agents/skills/framework-port/SKILL.md`，驅動 AI 遷移至另一框架並撰寫雙框架審查報告。

</div>
</div>
</div>

<!--
Lab 05 以零建置原生 ES Modules 搭配 Import Map 提供兩個完全獨立可執行且元件切分 1 對 1 對照的 Study Sprint Task Tracker 應用程式（demo-react 與 demo-vue）。兩版本共享相同的 CSS Design Tokens、語意 HTML5 結構、原生 <dialog> 模態視窗、URLSearchParams 篩選同步、structuredClone() 復原快照以及具 AbortSignal.timeout(4000) 防護的 fetch() 離線降級功能。學生不僅能逐檔對照語法差異，更能透過 Exercise 05 的「主實作 ➔ AI 跨框架遷移 ➔ 人工審查」完整體會現代前端工程師與 AI 協作的實務模式。
-->

---
<!-- header: '5.6 隨堂測驗、實驗與 Lab 05 雙框架實戰' -->

## Lab 05 雙框架成品畫面預覽：`demo-react` ⇄ `demo-vue` 一致規格

<div class="card-deck">
<div class="mini-browser">
  <div class="mini-browser-bar">
    <span class="mini-dot mini-dot-r"></span><span class="mini-dot mini-dot-y"></span><span class="mini-dot mini-dot-g"></span>
    <span style="margin-left:8px; font-size:12px; color:#475569;">Study Sprint Task Tracker · 1-to-1 Identical UI in React 18 &amp; Vue 3</span>
  </div>
  <div style="padding:14px 18px; background:#f8fafc; display:grid; gap:10px; font-size:13px;">
    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
      <div><strong style="font-size:15px; color:#0f766e;">📚 Study Sprint (Ch05 Dual Demo)</strong> <span style="background:#dbeafe; color:#1e40af; padding:2px 8px; border-radius:999px; font-size:11.5px; font-weight:700;">⇄ 切換 Vue 3 / React 對照</span></div>
      <div style="display:flex; gap:6px;"><span style="background:#fff; border:1px solid #cbd5e1; padding:3px 9px; border-radius:6px; font-size:12px;">↩ Undo 快照</span><span style="background:#0f766e; color:#fff; padding:3px 10px; border-radius:6px; font-size:12px; font-weight:700;">＋ 新增任務</span></div>
    </div>
    <div style="display:grid; grid-template-columns:2fr 1fr; gap:10px;">
      <div style="background:#fff; border:1px solid #cbd5e1; border-radius:8px; padding:10px; display:grid; gap:6px;">
        <div style="display:flex; gap:6px;"><span style="flex:1; border:1px solid #cbd5e1; border-radius:6px; padding:4px 8px; color:#64748b; font-size:12px;">🔍 搜尋任務... (與 URLSearchParams 同步)</span><span style="background:#0f766e; color:#fff; border-radius:6px; padding:4px 10px; font-size:12px;">Todo</span></div>
        <div style="padding:6px 8px; border:1px solid #cbd5e1; border-radius:6px; display:flex; justify-content:space-between;"><span>☑ 理解 ES6 Proxy Track / Trigger</span><span style="color:#0f766e; font-size:12px;">P1 · Core</span></div>
        <div style="padding:6px 8px; border:1.5px solid #0f766e; border-radius:6px; display:flex; justify-content:space-between; background:#ecfdf5;"><span>☐ 完成 Exercise 05 元件遷移審查</span><span style="color:#b45309; font-size:12px; font-weight:700;">P0 · Lab</span></div>
      </div>
      <div style="background:#fff; border:1px solid #cbd5e1; border-radius:8px; padding:10px;">
        <div style="font-weight:700; color:#334155; margin-bottom:4px;">完成率統計 (<code>--progress</code>)</div>
        <div style="font-size:18px; font-weight:800; color:#0f766e;">50% (1 / 2)</div>
        <div style="height:8px; background:#e2e8f0; border-radius:999px; overflow:hidden; margin:6px 0;"><div style="width:50%; height:100%; background:#0f766e;"></div></div>
        <div style="font-size:11.5px; color:#64748b;">包含 API Fetch 逾時降級與安全 HTML 跳脫防線。</div>
      </div>
    </div>
  </div>
</div>
</div>

<!--
在實際點開 Lab 05 雙版本展示網頁前，此迷你瀏覽器預覽清楚呈現了 React 版與 Vue 3 版必須共同滿足的視覺與互動規格：頁首一鍵切換對照按鈕、與網址查詢字串雙向同步的篩選搜尋列、結合 structuredClone 快照的 Undo 復原功能、CSS 變數進度條以及嚴格防範 XSS 注入的文字轉義輸出。學生可將其作為驗證自己重構或 AI 遷移成果是否與原規格 100% 一致的驗收基準。
-->

---
<!-- header: '5.6 隨堂測驗、實驗與 Lab 05 雙框架實戰' -->

## 本章參考解答 (1)：CCQ 1–4 深入解析

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 架構選型與雙框架陷阱 (CCQ 1–2)

- **CCQ 1 正解：B（Islands 群島架構）**
  - 95% 靜態閱讀內容搭配極少互動區塊，Islands 預設輸出零 JS 純 HTML，同時奪得極致 LCP、原生 SEO 與最低主執行緒負擔。
- **CCQ 2 正解：C**
  - React 嚴格仰賴不可變新參考觸發重繪；Vue 3 若解構 `reactive()` 物件，必須搭配 `toRefs()` 才不會切斷 ES6 Proxy 追蹤連結。

</div>
<div class="card">

### VDOM Key 與衍生計算審查 (CCQ 3–4)

- **CCQ 3 正解：B（非受控 input 黏錯列）**
  - `key={index}` 導致開頭插入後框架把舊索引 0 的 `<input>` DOM 節點就地復用給新任務；改用穩定唯一 `task.id` 方能根治。
- **CCQ 4 正解：B（移除冗餘 State 與 Effect）**
  - 可由 `tasks` 直接算出的 `done` 數量屬於衍生狀態，放進 `useEffect` 會製造無謂雙重渲染；應於渲染期間以 `useMemo` 推導。

</div>
</div>
</div>

<!--
此頁彙整第五章四道概念核對問答的標準答案與核心解析，涵蓋渲染架構選型 (CCQ 1)、狀態不變性與 Proxy 解構語意 (CCQ 2)、Virtual DOM 索引鍵錯位 Bug (CCQ 3) 以及衍生狀態與副作用邊界審查 (CCQ 4)。
-->

---
<!-- header: '5.6 隨堂測驗、實驗與 Lab 05 雙框架實戰' -->

## 本章參考解答 (2)：Pair Lab 解答與 Ch05 核心架構心法

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 🔬 Mini Proxy &amp; 元件拆分解答

1. **問題 1：`state.label = 'Ch05'` 會重跑嗎？**
   - **不會。** 因為 `effect` 函式執行期間只讀取過 `done` 與 `total`，`bucket` 內從未替 `'label'` 鍵登錄訂閱，因此零浪費運算。
2. **問題 2：`state.done = 2` 發生什麼事？**
   - **`Proxy.set` 攔截器** 查表取出該 `effect` 重跑，終端機印出 `進度：50%`。
3. **元件狀態擺放切分**：
   - `tasks`、`filter` 跨元件共享 ➔ 放 **`App`**。
   - 表單輸入打字草稿 ➔ 留在 **`TaskDialog`** 局部狀態。

</div>
<div class="card">

### 🧭 Ch05 前端框架四大工程心法（接軌 Ch06）

- **架構先於工具**：依 LCP、SEO、INP 與維運成本在 MPA / SPA / Hybrid / Islands 間理性權衡。
- **原理通則框架通**：透視 VDOM Diff 與 Proxy / Signals 依賴圖，便能看穿 React、Vue、Angular 與 Svelte 的共通本質。
- **單向資料流紀律**：最小化原始狀態、善用衍生計算、僅對外部系統使用副作用並保留原生無障礙。
- **AI 時代的工程價值**：以規格驅動與人工審查把關不可變性、依賴、XSS 與手機體驗；**下一章 (Ch06)** 將跨出瀏覽器，深入 RESTful API、CORS 與即時通訊！

</div>
</div>
</div>

<!--
本頁完成第五章 Pair Lab 的詳細驗證解答與四大工程心法收束。完成 Ch01 至 Ch05 後，學生已完整掌握瀏覽器端工程的全貌；下一章 (Ch06) 將正式跨越前後端網路邊界，進入 RESTful Web API 設計、OpenAPI 契約、同源政策與 CORS 除錯、HTTP 快取策略以及 SSE / WebSocket 即時通訊機制。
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

    initCh05Labs(isEn);
  }

  function initCh05Labs(isEn) {
    // Lab 1: Architecture Waterfall & Metrics Simulator (#ch05-arch-lab)
    var archRoot = document.getElementById('ch05-arch-lab');
    if (archRoot && !archRoot.dataset.labInit) {
      archRoot.dataset.labInit = 'true';
      var archData = {
        mpa: {
          bars: [
            { l: isEn ? 'Server DB + HTML Render (180ms)' : '伺服器組裝完整 HTML (180ms)', w: 28, c: '#0f766e' },
            { l: isEn ? 'First Paint / LCP Immediately Ready!' : '瀏覽器立即繪製首屏 (LCP ~240ms)', w: 18, c: '#10b981' },
            { l: isEn ? 'Route Click -> Full Page Reload Flash' : '⚠️ 每次點擊連結：整頁拋棄並重載 HTML/CSS', w: 54, c: '#dc2626' }
          ],
          badges: [
            { t: 'LCP: ~0.3s (Fast)', cls: '' },
            { t: 'SEO: A+', cls: '' },
            { t: isEn ? 'Client JS: ~5 KB' : 'Client JS: ~5 KB', cls: '' },
            { t: isEn ? 'Soft Nav: ❌ Full Reload' : '換頁體感：❌ 整頁閃爍', cls: 'is-danger' }
          ],
          log: isEn
            ? '// MPA / Classic SSR (Django / Rails)\n[000ms] GET /tasks -> Server renders full <html>\n[240ms] Browser paints content immediately (Zero big JS)\n[Click] GET /tasks/42 -> Discards JS runtime & reloads all assets'
            : '// MPA / 傳統 SSR (Django / Rails / PHP)\n[000ms] GET /tasks -> 伺服器查詢資料庫並吐出完整 HTML\n[240ms] 瀏覽器直接繪製（免等龐大框架 JS！）\n[換頁點擊] 重送整頁請求 -> 重刷頁面狀態與 CSS',
          advice: isEn
            ? '📌 Best for classic CRUD systems and simple forms; weak for app-like transitions.'
            : '📌 適合傳統後台與 CRUD 表單，但難以做出不中斷音訊或草稿的單頁互動體驗。'
        },
        spa: {
          bars: [
            { l: isEn ? 'Empty <div id="root"></div> HTML (50ms)' : '下載空殼 HTML (50ms)', w: 10, c: '#64748b' },
            { l: isEn ? 'Download & Parse 280KB JS Bundle (900ms)' : '⚠️ 白屏：下載並解析 280KB 框架 JS (900ms)', w: 46, c: '#dc2626' },
            { l: isEn ? 'Fetch JSON API (350ms)' : '等待 API JSON 回傳 (350ms)', w: 24, c: '#ea580c' },
            { l: isEn ? 'Hydrated SPA: Instant 0ms Soft Nav!' : '後續站內換頁：History API 零閃爍', w: 20, c: '#2563eb' }
          ],
          badges: [
            { t: 'LCP: ~1.5s (Slower)', cls: 'is-danger' },
            { t: 'SEO: Weak (CSR)', cls: 'is-warn' },
            { t: 'Client JS: ~280 KB', cls: 'is-warn' },
            { t: isEn ? 'Ops Cost: Static CDN' : '託管成本：極低 (靜態 CDN)', cls: '' }
          ],
          log: isEn
            ? '// SPA / CSR (Vite + React / Vue 3)\n[050ms] Empty HTML arrives (Blank White Screen)\n[950ms] Browser finishes parsing React/Vue + App JS\n[1300ms] fetch("/api/tasks") resolves -> First real paint!\n[Click] history.pushState() -> 12ms client transition!'
            : '// SPA / CSR (Vite + React / Vue 3)\n[050ms] 收到空白 HTML 殼（畫面仍全白）\n[950ms] 手機 CPU 解析完畢 280KB JS Bundle\n[1300ms] API 資料抵達 -> 首屏終於繪製出來\n[換頁點擊] 零整頁重整，12ms 絲滑切換子畫面！',
          advice: isEn
            ? '📌 Ideal for auth-gated dashboards, Canvas/IDE apps hosted cheaply on static CDNs.'
            : '📌 登入後儀表板、內部後台與重度互動工具首選；完全無需擔心爬蟲 SEO 且可免費託管靜態 CDN。'
        },
        hybrid: {
          bars: [
            { l: isEn ? 'Server SSR Streams Full HTML (160ms)' : 'Server SSR 直出首屏 HTML (160ms)', w: 24, c: '#0f766e' },
            { l: isEn ? 'Fast LCP Paint! (220ms)' : '⚡ 首屏迅速繪製完成 (220ms)', w: 16, c: '#10b981' },
            { l: isEn ? 'Uncanny Valley: Full-Page Hydration JS' : '⚠️ 水合空窗：載入整頁 JS 綁事件', w: 36, c: '#d97706' },
            { l: isEn ? 'Full SPA Interactivity Ready' : '完成水合 ➔ 接手 SPA 流暢換頁', w: 24, c: '#2563eb' }
          ],
          badges: [
            { t: 'LCP: ~0.25s (Very Fast)', cls: '' },
            { t: 'SEO: A+', cls: '' },
            { t: 'TTI Delay: Hydration', cls: 'is-warn' },
            { t: isEn ? 'Runtime: Node / Edge' : '主機：需 Node / Edge', cls: 'is-warn' }
          ],
          log: isEn
            ? '// Hybrid Meta-Framework (Next.js / Nuxt)\n[160ms] Server delivers hydrated HTML (SEO & LCP optimal)\n[220ms] User sees buttons (Uncanny Valley while JS downloads)\n[680ms] Hydration attaches event listeners -> Full SPA routing'
            : '// Hybrid 全端元框架 (Next.js / Nuxt)\n[160ms] 伺服器事先算好完整 HTML 直出（SEO 滿分）\n[220ms] 使用者已經看到畫面，但水合完成前點擊可能無反應\n[680ms] 水合結束 ➔ 兼得快速首屏與 SPA 體驗',
          advice: isEn
            ? '📌 Standard choice for e-commerce and public SaaS; leverage RSC to trim client JS.'
            : '📌 電商與公開 SaaS 首選架構；實務搭配 React Server Components (RSC) 可大幅縮短水合空窗。'
        },
        islands: {
          bars: [
            { l: isEn ? 'Static Ocean HTML from Edge CDN (45ms)' : '邊緣 CDN 秒吐純靜態 HTML 海洋 (45ms)', w: 22, c: '#0f766e' },
            { l: isEn ? 'Instant Paint: 90% Content = 0 KB JS!' : '⚡ 90% 文章瞬間繪製 · 0 KB JS!', w: 42, c: '#10b981' },
            { l: isEn ? 'Lazy Hydrate 2 Islands (32KB)' : '🏝️ 僅局部水合 2 座互動孤島 (32KB)', w: 36, c: '#2563eb' }
          ],
          badges: [
            { t: 'LCP: ~0.12s (Fastest)', cls: '' },
            { t: 'SEO: A+', cls: '' },
            { t: 'Client JS: ~32 KB', cls: '' },
            { t: 'INP: A+ (Light Thread)', cls: '' }
          ],
          log: isEn
            ? '// Islands Architecture (Astro)\n[045ms] CDN returns pure static HTML (zero JS overhead)\n[110ms] Instant LCP; static paragraphs ship 0 bytes JS\n[visible] Search bar & Quiz islands hydrate independently!'
            : '// Islands 群島架構 (Astro)\n[045ms] CDN 瞬間傳回純靜態頁面（無需執行巨型框架）\n[110ms] 首屏極速亮起；靜態講義段落完全不送 JS\n[可視時] 搜尋框與測驗題孤島各自獨立完成水合！',
          advice: isEn
            ? '📌 Optimal for documentation portals, blogs, news, and course websites.'
            : '📌 課程門戶、技術文件、媒體與部落格的最高性價比選型！'
        }
      };

      var wfEl = document.getElementById('arch-waterfall');
      var metEl = document.getElementById('arch-metrics');
      var conEl = document.getElementById('arch-console');
      var advEl = document.getElementById('arch-advice');

      function renderArch(mode) {
        var d = archData[mode] || archData.mpa;
        wfEl.replaceChildren();
        d.bars.forEach(function(b) {
          var row = document.createElement('div');
          row.style.cssText = 'display:grid; gap:3px; margin-bottom:7px;';
          var lbl = document.createElement('div');
          lbl.style.cssText = 'font-size:12px; font-weight:700; color:#1e293b;';
          lbl.textContent = b.l;
          var track = document.createElement('div');
          track.style.cssText = 'height:12px; background:#e2e8f0; border-radius:999px; overflow:hidden;';
          var fill = document.createElement('div');
          fill.style.cssText = 'height:100%; width:' + b.w + '%; background:' + b.c + '; border-radius:999px; transition:width 0.3s;';
          track.appendChild(fill);
          row.append(lbl, track);
          wfEl.appendChild(row);
        });
        metEl.replaceChildren();
        d.badges.forEach(function(bg) {
          var sp = document.createElement('span');
          sp.className = 'web-lab-badge' + (bg.cls ? ' ' + bg.cls : '');
          sp.textContent = bg.t;
          metEl.appendChild(sp);
        });
        conEl.textContent = d.log;
        advEl.textContent = d.advice;
      }

      archRoot.querySelectorAll('[data-arch]').forEach(function(btn) {
        btn.addEventListener('click', function() {
          archRoot.querySelectorAll('[data-arch]').forEach(function(b) { b.classList.remove('is-active'); });
          btn.classList.add('is-active');
          renderArch(btn.dataset.arch);
        });
      });
      renderArch('mpa');
    }

    // Lab 2: VDOM key={index} vs key={task.id} Bug Simulator (#ch05-key-lab)
    var keyRoot = document.getElementById('ch05-key-lab');
    if (keyRoot && !keyRoot.dataset.labInit) {
      keyRoot.dataset.labInit = 'true';
      var keyMode = 'index';
      var prependedCount = 0;
      var tasksList = [
        { id: 't-1', title: isEn ? 'Write Ch05 Quiz' : '出 Ch05 隨堂測驗' },
        { id: 't-2', title: isEn ? 'Verify 375px RWD' : '實測 375px 手機版面' }
      ];
      var domInputPool = {
        'index:0': isEn ? 'Check edge cases!' : '記得檢查邊界案例！',
        't-1': isEn ? 'Check edge cases!' : '記得檢查邊界案例！'
      };
      var kRows = document.getElementById('keylab-rows');
      var kCon = document.getElementById('keylab-console');
      var kTip = document.getElementById('keylab-tip');

      function renderKeyLab(lastAction) {
        kRows.replaceChildren();
        tasksList.forEach(function(task, idx) {
          var reconcileKey = keyMode === 'index' ? ('index:' + idx) : task.id;
          var noteVal = domInputPool[reconcileKey] || '';
          var isCorrupt = keyMode === 'index' && prependedCount > 0 && idx === 0 && noteVal;
          var row = document.createElement('div');
          row.style.cssText = 'display:flex; justify-content:space-between; align-items:center; gap:8px; padding:7px 10px; border-radius:7px; font-size:12.5px; border:1.5px solid ' + (isCorrupt ? '#dc2626' : '#0f766e') + '; background:' + (isCorrupt ? '#fef2f2' : '#fff') + ';';
          var left = document.createElement('div');
          left.innerHTML = '<strong>key=' + (keyMode === 'index' ? idx : task.id) + '</strong> · ' + task.title;
          var inp = document.createElement('input');
          inp.type = 'text';
          inp.readOnly = true;
          inp.value = noteVal;
          inp.placeholder = isEn ? '(Empty note)' : '(無備註)';
          inp.style.cssText = 'width:165px; font-size:12px; padding:3px 7px; border-radius:5px; border:1px solid ' + (isCorrupt ? '#dc2626' : '#cbd5e1') + '; background:#f8fafc;';
          row.append(left, inp);
          kRows.appendChild(row);
        });
        kCon.textContent = lastAction;
        if (keyMode === 'index' && prependedCount > 0) {
          kTip.innerHTML = '<span style="color:#dc2626; font-weight:700;">' + (isEn ? '❌ BUG: Note stuck on index 0 (Urgent task) instead of moving with t-1!' : '❌ 抓到 Bug：index=0 的備註框被強行復用給了 Urgent 新任務！') + '</span>';
        } else if (keyMode === 'id' && prependedCount > 0) {
          kTip.innerHTML = '<span style="color:#0f766e; font-weight:700;">' + (isEn ? '✅ SAFE: key="t-1" moved DOM input node cleanly downward with Write Ch05 Quiz!' : '✅ 正確：追蹤到 key="t-1"，整個 input DOM 連同手寫備註安全下移！') + '</span>';
        } else {
          kTip.textContent = isEn ? 'Step 1: Notice t-1 has a note at index 0. Click Prepend Task!' : '觀察：目前「出 Ch05 隨堂測驗」附有手寫備註；請按上方「插入 Urgent 任務」。';
        }
      }

      keyRoot.querySelectorAll('[data-keymode]').forEach(function(b) {
        b.addEventListener('click', function() {
          keyRoot.querySelectorAll('[data-keymode]').forEach(function(x) { x.classList.remove('is-active'); });
          b.classList.add('is-active');
          keyMode = b.dataset.keymode;
          renderKeyLab('// Switched reconciliation strategy -> key={' + (keyMode === 'index' ? 'index' : 'task.id') + '}');
        });
      });

      document.getElementById('keylab-prepend').addEventListener('click', function() {
        prependedCount++;
        var newId = 't-new-' + prependedCount;
        tasksList.unshift({ id: newId, title: (isEn ? 'Urgent Fix #' : '緊急插單 #') + prependedCount });
        renderKeyLab(keyMode === 'index'
          ? '// Prepended ' + newId + ' at index 0:\n// Reconciler saw key=0 still exists -> REUSED old DOM <input> on new task!'
          : '// Prepended ' + newId + ' at index 0:\n// Reconciler matched key="t-1" -> MOVED old DOM <input> cleanly!');
      });

      document.getElementById('keylab-reset').addEventListener('click', function() {
        prependedCount = 0;
        tasksList = [
          { id: 't-1', title: isEn ? 'Write Ch05 Quiz' : '出 Ch05 隨堂測驗' },
          { id: 't-2', title: isEn ? 'Verify 375px RWD' : '實測 375px 手機版面' }
        ];
        renderKeyLab('// Reset list to initial 2 tasks.');
      });
      renderKeyLab('// Ready: t-1 starts at index 0 with uncontrolled note.');
    }

    // Lab 3: Live ES6 Proxy Track / Trigger Inspector (#ch05-proxy-lab)
    var proxyRoot = document.getElementById('ch05-proxy-lab');
    if (proxyRoot && !proxyRoot.dataset.labInit) {
      proxyRoot.dataset.labInit = 'true';
      var pState = { price: 100, qty: 2, theme: 'light' };
      var runCount = { calcTotal: 1, renderBadge: 1 };
      var bView = document.getElementById('proxy-bucket-view');
      var eView = document.getElementById('proxy-effects-view');
      var pCon = document.getElementById('proxy-console');

      function renderProxyLab(hitKey, msg) {
        bView.replaceChildren();
        var entries = [
          { k: 'price', v: pState.price, deps: 'Set{ calcTotal }' },
          { k: 'qty', v: pState.qty, deps: 'Set{ calcTotal }' },
          { k: 'theme', v: '"' + pState.theme + '"', deps: 'Set{ renderBadge }' }
        ];
        entries.forEach(function(e) {
          var box = document.createElement('div');
          var isHit = hitKey === e.k;
          box.style.cssText = 'padding:6px 9px; border-radius:6px; border:1.5px solid ' + (isHit ? '#2563eb' : '#cbd5e1') + '; background:' + (isHit ? '#eff6ff' : '#fff') + '; display:flex; justify-content:space-between;';
          box.innerHTML = '<span><code>state.' + e.k + '</code> = <strong>' + e.v + '</strong></span><span style="color:#0f766e; font-size:12px;">➔ ' + e.deps + '</span>';
          bView.appendChild(box);
        });

        eView.replaceChildren();
        var fx = [
          { name: 'calcTotal()', out: 'price * qty = ' + (pState.price * pState.qty), runs: runCount.calcTotal, hot: (hitKey === 'price' || hitKey === 'qty') },
          { name: 'renderBadge()', out: 'UI class="is-' + pState.theme + '"', runs: runCount.renderBadge, hot: (hitKey === 'theme') }
        ];
        fx.forEach(function(f) {
          var box = document.createElement('div');
          box.style.cssText = 'padding:7px 9px; border-radius:6px; border:1.5px solid ' + (f.hot ? '#0f766e' : '#cbd5e1') + '; background:' + (f.hot ? '#ecfdf5' : '#f8fafc') + '; display:flex; justify-content:space-between; font-size:12.5px;';
          box.innerHTML = '<div><strong>' + f.name + '</strong>: <code>' + f.out + '</code></div><span class="web-lab-badge' + (f.hot ? '' : ' is-warn') + '">' + (isEn ? 'Runs: ' : '執行 ') + f.runs + '</span>';
          eView.appendChild(box);
        });
        pCon.textContent = msg;
      }

      document.getElementById('proxy-inc-price').addEventListener('click', function() {
        pState.price += 10; runCount.calcTotal++;
        renderProxyLab('price', '// Proxy.set("price", ' + pState.price + ') -> Triggered ONLY calcTotal()!');
      });
      document.getElementById('proxy-inc-qty').addEventListener('click', function() {
        pState.qty += 1; runCount.calcTotal++;
        renderProxyLab('qty', '// Proxy.set("qty", ' + pState.qty + ') -> Triggered ONLY calcTotal()!');
      });
      document.getElementById('proxy-toggle-theme').addEventListener('click', function() {
        pState.theme = pState.theme === 'light' ? 'dark' : 'light'; runCount.renderBadge++;
        renderProxyLab('theme', '// Proxy.set("theme", "' + pState.theme + '") -> Triggered ONLY renderBadge() (calcTotal skipped!)');
      });
      document.getElementById('proxy-reset').addEventListener('click', function() {
        pState = { price: 100, qty: 2, theme: 'light' };
        runCount = { calcTotal: 1, renderBadge: 1 };
        renderProxyLab(null, '// Initial Track phase complete: 2 effects registered cleanly.');
      });
      renderProxyLab(null, '// Initial Track phase complete: 2 effects registered cleanly.');
    }

    // Lab 4: Unidirectional Data Flow Simulator (#ch05-flow-lab)
    var flowRoot = document.getElementById('ch05-flow-lab');
    if (flowRoot && !flowRoot.dataset.labInit) {
      flowRoot.dataset.labInit = 'true';
      var fMode = 'react';
      var fFilter = 'all';
      var fDone1 = false;
      var fUi = document.getElementById('flow-ui-preview');
      var fCon = document.getElementById('flow-console');

      function renderFlow(packet) {
        var visible = fFilter === 'todo' && fDone1 ? ['Ch05 Proxy'] : [fDone1 ? '☑ Ch04 DOM' : '☐ Ch04 DOM', '☐ Ch05 Proxy'];
        var rate = fDone1 ? 50 : 0;
        fUi.innerHTML =
          '<div class="ui-preview-head">App State: { filter: "' + fFilter + '", doneRate: ' + rate + '% }</div>' +
          '<div style="display:grid; gap:7px; font-size:12.5px;">' +
          '<div style="padding:5px 8px; border:1px solid #2563eb; border-radius:6px; background:#eff6ff;"><strong>TaskFilterBar</strong> · Props: <code>filter="' + fFilter + '"</code></div>' +
          '<div style="padding:5px 8px; border:1px solid #0f766e; border-radius:6px; background:#fff;"><strong>TaskList</strong> · Visible: ' + visible.join(' | ') + '</div>' +
          '<div style="height:8px; background:#e2e8f0; border-radius:999px; overflow:hidden;"><div style="width:' + rate + '%; height:100%; background:#0f766e; transition:width 0.3s;"></div></div>' +
          '</div>';
        fCon.textContent = packet;
      }

      flowRoot.querySelectorAll('[data-flowfw]').forEach(function(b) {
        b.addEventListener('click', function() {
          flowRoot.querySelectorAll('[data-flowfw]').forEach(function(x) { x.classList.remove('is-active'); });
          b.classList.add('is-active');
          fMode = b.dataset.flowfw;
          renderFlow(fMode === 'react'
            ? '// React Mode:\n<TaskItem task={t} onToggle={handleToggle} />\n<TaskFilterBar filter={filter} onFilter={setFilter} />'
            : '// Vue 3 Mode:\n<TaskItem :task="t" @toggle="handleToggle" />\n<TaskFilterBar :filter="filter" @update-filter="f => filter = f" />');
        });
      });

      document.getElementById('flow-toggle-1').addEventListener('click', function() {
        fDone1 = !fDone1;
        renderFlow(fMode === 'react'
          ? '1. [Child TaskItem] calls props.onToggle("t-1")\n2. [Parent App] setTasks(prev => prev.map(...))\n3. [Props Down] TaskList + Progress receive done=' + fDone1
          : '1. [Child TaskItem] emits emit("toggle", "t-1")\n2. [Parent App] handleToggle("t-1") mutates ref\n3. [Props Down] Template re-binds computed rate!');
      });

      document.getElementById('flow-filter').addEventListener('click', function() {
        fFilter = fFilter === 'all' ? 'todo' : 'all';
        renderFlow(fMode === 'react'
          ? '1. [Child TaskFilterBar] calls props.onFilter("' + fFilter + '")\n2. [Parent App] filter="' + fFilter + '" -> useMemo re-filters\n3. [Props Down] TaskList paints visible items'
          : '1. [Child TaskFilterBar] emit("update-filter", "' + fFilter + '")\n2. [Parent App] filter.value="' + fFilter + '" -> computed updates\n3. [Props Down] TaskList updates v-for list');
      });
      renderFlow('// Click Child actions above to trace Unidirectional Data Flow!');
    }

    // Lab 5: State Placement & Re-Render Blast Radius (#ch05-state-lab)
    var stateRoot = document.getElementById('ch05-state-lab');
    if (stateRoot && !stateRoot.dataset.labInit) {
      stateRoot.dataset.labInit = 'true';
      var sMode = 'lift';
      var tCounts = { App: 1, FilterBar: 1, TaskList: 1, SidebarBadge: 1, TaskDialog: 1 };
      var tView = document.getElementById('state-tree-view');
      var sCon = document.getElementById('state-console');

      function renderStateTree(hits, msg) {
        tView.replaceChildren();
        ['App', 'FilterBar', 'TaskList', 'SidebarBadge', 'TaskDialog'].forEach(function(n) {
          var isHot = hits.indexOf(n) !== -1;
          var box = document.createElement('div');
          box.style.cssText = 'padding:6px 10px; border-radius:6px; display:flex; justify-content:space-between; border:1.5px solid ' + (isHot ? '#dc2626' : '#0f766e') + '; background:' + (isHot ? '#fef2f2' : '#ecfdf5') + ';';
          box.innerHTML = '<strong>&lt;' + n + ' /&gt;</strong><span>' + (isHot ? '🔥 Re-rendered!' : '❄️ Skipped') + ' (' + tCounts[n] + ')</span>';
          tView.appendChild(box);
        });
        sCon.textContent = msg;
      }

      stateRoot.querySelectorAll('[data-statemode]').forEach(function(b) {
        b.addEventListener('click', function() {
          stateRoot.querySelectorAll('[data-statemode]').forEach(function(x) { x.classList.remove('is-active'); });
          b.classList.add('is-active');
          sMode = b.dataset.statemode;
          renderStateTree([], sMode === 'lift'
            ? '// Mode: Everything lifted to App (high blast radius on keystroke!)'
            : '// Mode: Drafts colocated in TaskDialog + Selector Store (Zustand/Pinia)');
        });
      });

      document.getElementById('state-fire-draft').addEventListener('click', function() {
        var hits = sMode === 'lift' ? ['App', 'FilterBar', 'TaskList', 'SidebarBadge', 'TaskDialog'] : ['TaskDialog'];
        hits.forEach(function(n) { tCounts[n]++; });
        renderStateTree(hits, sMode === 'lift'
          ? '⚠️ Blast Radius = 5/5 nodes!\nPutting modal draft text inside App forces TaskList to re-render on every keystroke.'
          : '✅ Blast Radius = 1/5 nodes!\nDraft state stays colocated inside TaskDialog; rest of app sleeps peacefully.');
      });

      document.getElementById('state-fire-filter').addEventListener('click', function() {
        var hits = sMode === 'lift' ? ['App', 'FilterBar', 'TaskList', 'SidebarBadge', 'TaskDialog'] : ['FilterBar', 'TaskList'];
        hits.forEach(function(n) { tCounts[n]++; });
        renderStateTree(hits, sMode === 'lift'
          ? '⚠️ Blast Radius = 5/5 nodes (SidebarBadge & TaskDialog forced to update via App props).'
          : '✅ Blast Radius = 2/5 nodes!\nOnly FilterBar & TaskList subscribe to filter selector via Zustand / Pinia.');
      });
      renderStateTree([], '// Ready: Compare Lifted App State vs Colocated + Store Selector!');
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
