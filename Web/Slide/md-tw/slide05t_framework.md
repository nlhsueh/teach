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

- [**5.1 頁面與渲染架構演進**](#3)：從命令式 DOM 到 `UI = f(State)`、控制反轉 (IoC) 與 MPA / SPA / Hybrid / Islands 選型矩陣
- [**5.2 四大框架底層更新引擎全景**](#7)：React Virtual DOM、Vue 3 ES6 Proxy、Angular Signals+DI、Svelte 5 編譯期零 VDOM 與 20 行 Proxy 實驗
- [**5.3 React ⇄ Vue 3 核心實戰對照**](#11)：狀態與衍生計算、元件樹單向資料流、副作用、經典工程陷阱與手機端元件複用

</div>
<div class="card">

### 現代生態、AI 遷移與實作演練

- [**5.4 現代元件化工程生態與樣式協作**](#16)：Custom Hooks vs. Composables、SPA 路由、Zustand / Pinia 與 Tailwind + Headless UI
- [**5.5 AI 時代跨框架工程與遷移審查**](#18)：規格驅動生成、React ⇄ Vue 3 遷移流程與人工審查檢核表
- [**5.6 隨堂測驗、實驗與 Lab 05 雙框架實戰**](#20)：CCQ 1–2、Mini Proxy 響應式挑戰、`demo-react` vs `demo-vue` 與參考解答

</div>
</div>
<div class="callout">
🎯 <strong>學習主軸：</strong>先看懂「<strong>為何需要架構與控制反轉</strong>」，再透視「<strong>框架底層如何把狀態同步到 DOM</strong>」，最後透過 React ⇄ Vue 3 並排對照與 AI 審查，練就學一通百的跨框架工程視野。
</div>
</div>

<!--
本章共 24 頁，結構由宏觀架構推進至底層機制再落實到工程實戰。5.1 節建立網頁渲染架構的決策模型；5.2 節解構四大現代前端框架的狀態更新引擎並以 20 行原生 Proxy 程式碼破除黑箱；5.3 節透過 Study Sprint Task Tracker 並排對照 React 18+ 與 Vue 3 Composition API 之五大核心構面；5.4 與 5.5 節涵蓋現代前端生態系與 AI 輔助跨框架遷移之驗證紀律；5.6 節則透過兩題概念核對問答、小組 Proxy 實驗與雙版本 Lab 05 完成實作閉環。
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

## 5.2 四大框架並排直觀對照：極簡計數器 (Counter)

<div class="card-deck">
<div class="two-columns">
<div class="card">

### ⚛️ React 18+ (`useState`) & 💚 Vue 3 (`ref`)

```jsx
// React：狀態函式 + JSX 表達式
function Counter() {
  const [n, setN] = useState(0);
  return <button onClick={() => setN(c => c + 1)}>
    Count: {n} (2× = {n * 2})
  </button>;
}
```

```html
<!-- Vue 3 (<script setup>)：Proxy ref + 衍生 computed -->
<script setup>
const n = ref(0);
const doubled = computed(() => n.value * 2);
</script>
<template>
  <button @click="n++">Count: {{ n }} (2× = {{ doubled }})</button>
</template>
```

</div>
<div class="card">

### 🅰️ Angular (`signal`) & 🔥 Svelte 5 (`$state`)

```typescript
// Angular：強型別元件裝飾器 + Signals
@Component({
  selector: 'app-counter',
  template: `<button (click)="inc()">
    Count: {{ n() }} (2× = {{ doubled() }})
  </button>`
})
export class Counter {
  n = signal(0);
  doubled = computed(() => this.n() * 2);
  inc() { this.n.update(c => c + 1); }
}
```

```svelte
<!-- Svelte 5：Runes 編譯期直轉 DOM 更新 -->
<script>
  let n = $state(0);
  let doubled = $derived(n * 2);
</script>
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

## 5.3 React ⇄ Vue 3 (4)：最易踩雷的四大經典工程陷阱

<div class="card-deck">
<div class="two-columns">
<div class="card">

### ⚛️ React 兩大經典陷阱

1. **直接變異狀態物件／陣列（畫面不重繪）**：
   ```javascript
   // ❌ 參考位址沒變，Object.is(prev, next) 為 true！
   tasks.push(newTask); setTasks(tasks);
   // ✅ 必須產生新陣列（搭配 ES2023 .with/.toSorted）
   setTasks((prev) => [newTask, ...prev]);
   ```
2. **過期閉包 (Stale Closure)**：
   ```javascript
   // ❌ 連續呼叫三次或非同步回呼讀到舊的 count
   setCount(count + 1);
   // ✅ 一律改用函式更新器 (Functional Updater)
   setCount((c) => c + 1);
   ```

</div>
<div class="card">

### 💚 Vue 3 兩大經典陷阱

1. **直接解構 `reactive()` 失去響應性**：
   ```javascript
   const state = reactive({ q: '', sort: 'priority' });
   // ❌ 拆出純字串，脫離 Proxy 追蹤，後續修改不觸發更新！
   const { q } = state;
   // ✅ 優先全面用 ref()，或改用 toRefs(state) 保留連結
   const { q } = toRefs(state);
   ```
2. **`.value` 遺漏與 `Proxy` 傳入 `structuredClone()`**：
   - JS 邏輯忘寫 `.value` 會誤比對 Ref 物件本身；且原生 `structuredClone()` 遇 Vue `Proxy` 會拋 `DataCloneError`，須先轉為純物件（如 `{ ...t }` 或 `toRaw()`）。

</div>
</div>
</div>

<!--
掌握這四個高頻工程陷阱能大幅縮短除錯時間。React 端最常發生的兩個 Bug 都源於 JavaScript 參考語意與閉包特性：第一，原地呼叫 tasks.push() 或 tasks.sort() 後傳回原陣列，React 的淺比較判定狀態未變更而直接跳過重繪；第二，在 setTimeout、事件監聽或批次更新中直接讀取外層狀態變數，會捕獲舊渲染幀的過期快照 (Stale Closure)，應改用函式更新器 setState(prev => ...)。Vue 3 端最常見的缺陷則是將 reactive() 物件解構為區域變數，由於基本型別以值複製脫離了 Proxy 物件，響應追蹤瞬間斷裂；此外將受 Vue Proxy 包裝的陣列直接傳給原生 structuredClone() 會觸發 DataCloneError，在 Lab 05 Undo 功能中即可實際驗證此現象。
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

## 5.5 AI 生成框架程式碼的四大人工審查檢核表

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

## 本章參考解答與核心總結 (Reference Answers & Takeaways)

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 隨堂測驗與 Pair Lab 解答

- **CCQ 1 正解：B（Islands 群島架構）**
  - 95% 靜態閱讀內容搭配極少互動區塊，Islands 預設零 JS 輸出純 HTML，兼顧極致 LCP、原生 SEO 與局部互動。
- **CCQ 2 正解：C**
  - React 仰賴不可變新參考觸發重繪；Vue 3 若解構 `reactive()` 須用 `toRefs()` 保留 Proxy 響應連結。
- **Mini Proxy Lab 解析**
  - 問題 1：**不會**重跑（`effect` 未讀取 `label`，未建立依賴）。
  - 問題 2：輸出 `進度：50%`（由 `Proxy.set` 派發）。
  - 狀態切分：`tasks` / `filters` 留 `App`，編輯表單草稿留 `TaskDialog`。

</div>
<div class="card">

### Ch05 前端框架核心工程心法

- **架構先於工具**：依 LCP、SEO、INP 與維運成本在 MPA / SPA / Hybrid / Islands 間理性權衡。
- **原理通則框架通**：透視 VDOM Diff 與 Proxy / Signals 依賴圖，便能看穿 React、Vue、Angular 與 Svelte 的共通本質。
- **單向資料流紀律**：最小化原始狀態、善用衍生計算、僅對外部系統使用副作用並保留原生無障礙語意。
- **AI 時代的工程價值**：以規格驅動與 `framework-port` 檢核清單把關不可變性、依賴、資安與手機體驗。

</div>
</div>
</div>

<!--
本頁統整第五章兩題 CCQ、小組 Mini Proxy 實驗與元件狀態放置之標準答案，並收束四項現代前端架構心法。完成 Ch01 至 Ch05 後，學生已完整走過瀏覽器前端從底層協定、語意結構、響應樣式、原生 JavaScript 到現代元件化框架的知識主幹。下一章（Ch06）將正式跨越瀏覽器邊界，深入探討 RESTful Web API、OpenAPI 契約優先設計、同源政策與 CORS、HTTP 快取以及 SSE / WebSocket 即時通訊機制，為前後端全端整合奠定堅實基礎。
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
