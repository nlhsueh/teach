# 第 5 章：前端架構演進與現代框架雙語實戰（React ⇄ Vue 3）

> **課程名稱**：網頁程式設計 (Web Programming)
> **授課教師**：薛念林 教授（逢甲大學資訊工程學系）
> **章節主題**：Frontend Architectures & Modern Frameworks (React ⇄ Vue 3)
> **搭配實習**：[Lab 05：React ⇄ Vue 3 雙語實戰任務追蹤器](../../LabDemo/u05_framework/lab05_react_vue_dual.md)

---

## 本章學習目標 (Learning Objectives)

閱讀完本章講義並完成對應實習後，學習者應具備以下現代前端架構與跨框架工程能力：

1. 理解為何從 Ch04 命令式 DOM 演進至宣告式介面模型 (`UI = f(State)`) 與**控制反轉 (Inversion of Control, IoC)**。
2. 系統化比較四大 Web 渲染架構（**MPA / 傳統 SSR ➔ SPA / CSR ➔ 混合式 Meta-Framework ➔ Islands 群島架構**），能依 LCP、SEO、INP 與伺服器成本做出理性技術選型。
3. 透視四大現代前端框架底層更新引擎（**React Virtual DOM、Vue 3 ES6 Proxy、Angular DI+Signals、Svelte 5 編譯期零 VDOM**），並能以 20 行原生 JS `Proxy` 實作極簡響應式系統。
4. 精通 **React 18+ ⇄ Vue 3 Composition API** 核心對照：狀態與衍生狀態、元件樹單向資料流、副作用治理、經典工程陷阱，以及手機端無障礙元件封裝。
5. 掌握現代元件生態（Custom Hooks vs. Composables、SPA 路由、Zustand / Pinia、Tailwind CSS + Headless UI）與 **AI 時代規格驅動跨框架遷移審查工作流**。

---

## 5.1 頁面與渲染架構演進

### 5.1.1 從 Ch04 命令式 DOM 到宣告式 `UI = f(State)` 與控制反轉 (IoC)

在第四章 Study Sprint Task Tracker 實習中，即使透過 ES2023 不可變陣列與 `replaceChildren()` 保持程式碼整潔，每當一筆任務狀態異動時，開發者仍須手動協調五個獨立 DOM 節點（任務清單、總數與完成數、完成率文字、CSS `--progress` 變數、分類統計列）。當介面規模成長為數十個互相連動的檢視面板時，命令式同步路徑將呈 `O(N`<sup>`2`</sup>`)` 膨脹，極易出現資料與畫面不一致的**狀態漂移 (State Drift)**。

現代前端框架藉由兩項核心軟體工程原則根治此痛點：

- **宣告式介面 (`UI = f(State)`)**：開發者不再逐步指揮瀏覽器「新增哪個 `<li>`、改寫哪個 `textContent`」，而是專注描述「給定狀態 `S`，畫面應該呈現何種結構」。
- **控制反轉 (Inversion of Control, IoC)**：不同於由工程師主動呼叫的工具函式庫（Library），框架遵循好萊塢原則（Don't call us, we'll call you）——由框架鎖定**凍結點 (Frozen Spots)**（更新排程、Diff / 響應式追蹤與最小化 DOM 修補），僅保留**熱點 (Hot Spots)**（元件結構、狀態定義與事件處理）供開發者填入。

### 5.1.2 四大渲染架構演進脈絡

過去二十年 Web 應用之頁面交付與渲染架構歷經四個主要世代：

1. **MPA / 傳統伺服器端渲染 (Traditional SSR)**：每次導覽皆向伺服器請求新 URL，由後端框架（如 Django、Rails、JSP）查詢資料庫並套用模板回傳完整 HTML。首屏快且天然利於 SEO，但每次切換頁面會整頁白屏重整，且伺服器 CPU 隨連線數線性上升。
2. **SPA / 用戶端渲染 (Client-Side Rendering, CSR)**：伺服器僅傳回幾乎空白的 HTML 殼層（`<div id="root"></div>`）與打包後的 JS Bundle；瀏覽器下載執行後透過 JSON API 取回資料並建構 DOM，換頁則改用 History API 達成無重整絲滑體驗。缺點是首屏須等待 JS 解析執行（影響 LCP）且不利於無 JS 爬蟲與社群預覽。
3. **混合式 Meta-Framework（Next.js / Nuxt）**：整合 **SSR**（動態首屏 HTML）、**SSG**（建置期預產靜態 HTML）與 **CSR**（水合後接管為 SPA）。然而瀏覽器繪製首屏 HTML 後，仍須下載整頁 JS 執行**水合 (Hydration)** 以掛載事件監聽器，水合完成前點擊無反應會拖累 **INP (Interaction to Next Paint)**；因此 React 進一步推出 **React Server Components (RSC)** 將純展示元件留於伺服器端以減少用戶端 JS。
4. **Islands 群島架構（如 Astro）**：預設整頁皆為**零 JS 的靜態 HTML 海洋**，僅將搜尋列、投票區、購物車等真正需要互動的元件標記為「島嶼」，透過 `client:load` 或 `client:visible` 進行**局部選擇性水合 (Partial Hydration)**，甚至允許同一頁面混搭 React 與 Vue 島嶼。

### 5.1.3 渲染架構選型決策矩陣

| 比較構面 | MPA / 傳統 SSR | SPA / CSR | 混合式 Meta-Framework | Islands 群島架構 |
| :--- | :--- | :--- | :--- | :--- |
| **首屏繪製 (LCP)** | 快（直出 HTML） | 較慢（須等 JS+API） | 極快（SSR / SSG） | 最快（靜態優先） |
| **SEO 與分享預覽** | 原生最佳 | 弱（須執行 JS） | 極佳（完整 HTML） | 極佳（純 HTML） |
| **互動流暢度 (INP)** | 換頁整頁重整 | 極佳（載入後零重整） | 佳（須控管水合量） | 極佳（主執行緒極輕） |
| **伺服器維運成本** | 中高 | 最低（純靜態 CDN） | 中高（需運算節點） | 極低（多數靜態） |
| **最佳適用場景** | 傳統企業 CRUD | 登入後儀表板、IDE | 電商、公開 SaaS 產品 | 文件站、部落格、課程入口 |

---

## 5.2 四大前端框架底層更新引擎全景

### 5.2.1 Virtual DOM、ES6 Proxy、Signals+DI 與編譯期架構比較

| 框架 | 底層更新引擎 | 依賴追蹤策略 | 核心設計哲學 |
| :--- | :--- | :--- | :--- |
| **React 18+** | Virtual DOM + Fiber 協調 | Pull：子樹函式重算 + `Object.is` 淺比對 | 函式式不可變資料流、可中斷排程保 INP |
| **Vue 3** | ES6 `Proxy` + 模板編譯 Patch Flags | Push：執行期自動收集 (`get`) 與派發 (`set`) | 漸進式上手、免手寫依賴陣列 |
| **Angular** | 階層式 DI 容器 + Signals（走向無 Zone.js） | Push：`signal()` / `computed()` 細粒度圖 | 企業級強型別全家桶架構 |
| **Svelte 5** | 編譯期零 VDOM + Runes Signals | 建置期編譯為精準 DOM 指令 | 極致輕量 Bundle、零執行期 Diff 負擔 |

> 💡 **2025+ 技術匯流趨勢**：除 React 持續演進自動記憶化的 **React Compiler** 外，Vue 3、Angular、Svelte 5 與 SolidJS 已在底層演算法全面匯流至「**細粒度 Signals 依賴圖**」。

### 5.2.2 破除框架黑箱：20 行原生 JS `Proxy` 響應式引擎

框架的「狀態改變即自動更新畫面」並非魔法，而是建立在 ES6 `Proxy`、`Reflect` 與 `WeakMap ➔ Map ➔ Set` 資料結構之上。以下 20 行原生 JavaScript 重現了 Vue 3 Reactivity 的核心機制：

```javascript
let activeEffect = null;
const bucket = new WeakMap();

function reactive(target) {
  return new Proxy(target, {
    get(obj, key, receiver) {
      if (activeEffect) {
        let depsMap = bucket.get(obj);
        if (!depsMap) bucket.set(obj, (depsMap = new Map()));
        let deps = depsMap.get(key);
        if (!deps) depsMap.set(key, (deps = new Set()));
        deps.add(activeEffect); // 1. Track：收集相依副作用
      }
      return Reflect.get(obj, key, receiver);
    },
    set(obj, key, value, receiver) {
      const ok = Reflect.set(obj, key, value, receiver);
      bucket.get(obj)?.get(key)?.forEach((fn) => fn());
      return ok; // 2. Trigger：僅觸發訂閱該鍵的副作用
    },
  });
}

function effect(fn) {
  activeEffect = fn;
  fn();
  activeEffect = null;
}
```

採用 `WeakMap` 作為最外層容器的工程理由至關重要：當某個狀態物件失去外部參考時，垃圾回收器 (GC) 可自動回收對應的依賴表，徹底避免長時間執行的 SPA 發生記憶體洩漏。

---

### 概念核對問答 (CCQ 1)

某新創團隊規劃建置一座「**公開技術文件與教學部落格網站**」，95% 內容為靜態文章，僅右上角搜尋框與文末互動投票區需要 JavaScript，且極度重視搜尋引擎排名 (SEO) 與行動網路首屏載入速度 (LCP)。下列哪一種架構選型最為適切？

- **A.** 純 SPA / CSR 架構（空 HTML 殼搭配大型單一 JS Bundle），將所有文章包進前端路由動態載入。
- **B.** Islands 群島架構（如 Astro），預設輸出純靜態 HTML，僅針對搜尋框與投票區進行局部水合。
- **C.** 傳統動態 SSR 架構，每次讀者瀏覽同一篇靜態文章時皆即時查詢資料庫重新組裝整頁 HTML。
- **D.** 純用戶端動態渲染搭配全頁水合，先在瀏覽器執行完所有文章元件腳本後再繪製首次畫面。

---

## 5.3 React 18+ ⇄ Vue 3 Composition API 核心實戰對照

本節以 Lab 05 的 `Study Sprint Task & Snippet Tracker` 為統一案例，逐一對照兩大主流框架在五大工程構面的實作方式。

### 5.3.1 狀態與衍生狀態 (`useState`/`useMemo` vs. `ref`/`computed`)

兩套框架皆遵守同一條狀態建模鐵律：**最小化原始狀態（Single Source of Truth），所有可計算欄位一律宣告為衍生狀態**。

**React 18+（顯式依賴陣列 + 不可變更新）**：

```javascript
const [tasks, setTasks] = useState(SEED_TASKS);
const [filterCat, setFilterCat] = useState('all');

const visibleTasks = useMemo(() => {
  return tasks
    .filter((t) => filterCat === 'all'
                || t.category === filterCat)
    .toSorted((a, b) => b.priority - a.priority);
}, [tasks, filterCat]);

const addTask = (item) => setTasks((prev) => [item, ...prev]);
```

**Vue 3 Composition API（ES6 Proxy 自動依賴追蹤）**：

```javascript
const tasks = ref(structuredClone(SEED_TASKS));
const filterCat = ref('all');

const visibleTasks = computed(() => {
  return tasks.value
    .filter((t) => filterCat.value === 'all'
                || t.category === filterCat.value)
    .toSorted((a, b) => b.priority - a.priority);
});

const addTask = (item) => {
  tasks.value = [item, ...tasks.value];
};
```

### 5.3.2 元件樹切分與單向資料流 (Props / Callback / `emit` / Slots)

在 Lab 05 中，兩套框架皆將應用程式 1 對 1 切分為根元件 `App` 與四個專責子元件：`TaskFilterBar`、`TaskList`、`TaskItem`、`TaskDialog`。所有跨元件共享資料（`tasks` 與 `filters`）集中由 `App` 持有：

| 通訊方向 | React 18+ 實作 | Vue 3 實作 |
| :--- | :--- | :--- |
| **資料由上往下** | Props 唯讀傳遞（`task={item}`） | Props 唯讀綁定（`:task="item"`） |
| **事件由下往上** | 傳入回呼函式（`onToggle={handleToggle}`） | 宣告 `emits` 並派發（`@toggle="handleToggle"`） |
| **內容結構插槽** | `props.children` 或具名 JSX Prop | `<slot />` 與具名插槽 `#header` |

### 5.3.3 副作用、生命週期與原生 `<dialog>` 橋接

副作用僅應用於**同步外部系統**（CSS 變數、`localStorage`、`URLSearchParams`、`fetch()` 與原生 `<dialog>.showModal()`）。切忌在 `useEffect` 或 `watch` 中更新衍生資料造成多餘二次渲染：

```javascript
// React 18+：useRef + useEffect 橋接原生 <dialog>
useEffect(() => {
  const dlg = dialogRef.current;
  if (!dlg) return;
  if (open && !dlg.open) dlg.showModal();
  else if (!open && dlg.open) dlg.close();
}, [open]);
```

```javascript
// Vue 3：template ref + watch 橋接原生 <dialog>
watch(() => props.open, (isOpen) => {
  const dlg = dialogRef.value;
  if (isOpen && dlg && !dlg.open) dlg.showModal();
  else if (!isOpen && dlg?.open) dlg.close();
});
```

### 5.3.4 四大經典工程陷阱與防禦寫法

| 框架 | 經典陷阱 | 根因分析 | 正確工程寫法 |
| :--- | :--- | :--- | :--- |
| **React** | 原地呼叫 `tasks.push()` / `.sort()` | 陣列參考未變，`Object.is(prev, next)` 為 `true` 導致跳過重繪 | 使用 `[newItem, ...prev]`、`.with()`、`.toSorted()` |
| **React** | 非同步或連續更新讀取過期閉包 | 閉包捕獲舊渲染幀的變數快照（Stale Closure） | 改用函式更新器 `setCount((c) => c + 1)` |
| **Vue 3** | 直接解構 `const { q } = reactive(...)` | 基本型別依值複製脫離 `Proxy`，響應追蹤斷裂 | 全面優先使用 `ref()`，或以 `toRefs(state)` 解構 |
| **Vue 3** | 將 `Proxy` 陣列直接丟入 `structuredClone()` | 瀏覽器結構化複製演算法不支援 `Proxy`（拋 `DataCloneError`） | 先淺拷貝為純物件 `items.map((t) => ({ ...t }))` 或 `toRaw()` |

### 5.3.5 常用 UI 模式元件化與手機端響應式準則

導入框架絕不代表可以退回 `<div>` 堆疊。Ch02/Ch03 確立的語意化與行動優先規則在框架元件中依然是硬性標準：
- **模態對話框**：保留原生 `<dialog closedby="any" aria-labelledby="...">`（不加多餘 `role="dialog"` 與 `aria-modal`），搭配 `dialog:modal` 與 `dialog::backdrop` 之 `overscroll-behavior: contain` 及 `max-height: 90dvh`。
- **手機端四大檢核紅線**：全頁高度採 `100dvh`、所有按鈕與互動目標高度 `≥ 44px`、輸入框字體 `≥ 16px`（防止 iOS Safari 自動縮放）、於 `375px` 寬度實測零水平溢出並為頁尾加上 `env(safe-area-inset-bottom)`。

---

### 概念核對問答 (CCQ 2)

關於 **React 18+** 與 **Vue 3** 底層狀態更新機制的工程陷阱與正確寫法，下列敘述何者**正確**？

- **A.** 在 React 中直接呼叫 `tasks.push(item); setTasks(tasks);` 即可觸發重繪，因為 Virtual DOM 會逐欄比對原陣列內容。
- **B.** 在 Vue 3 中將 `reactive({ q: '' })` 直接解構為 `const { q } = state` 仍可維持響應性，因為基本型別會自動繼承 Proxy。
- **C.** React 須透過新陣列參考（如 `setTasks(prev => [...prev, item])`）觸發重繪；Vue 3 若須解構 `reactive()` 應使用 `toRefs()`。
- **D.** 兩大框架皆規定必須在 `useEffect` 或 `watchEffect` 中手動撰寫完整的依賴陣列，否則無法追蹤任何衍生計算狀態。

---

## 5.4 現代元件化工程生態與樣式協作

### 5.4.1 邏輯複用、SPA 路由與全域狀態

1. **跨元件邏輯複用（Custom Hooks vs. Composables）**：將 `localStorage` 讀寫（如 Lab 05 的 `useLocalStorage`）、防抖動搜尋或網路請求抽離為純函式模組，讓 UI 元件專注於渲染。React Custom Hook 須遵守 `use*` 命名與頂層呼叫規範；Vue 3 Composable 則直接回傳 `ref` / `computed`。
2. **SPA 用戶端路由**：React Router / TanStack Router 與 Vue Router 底層皆利用瀏覽器 `history.pushState()` 與 `popstate` 事件實現無重整切換；部署靜態伺服器時須設定未知路徑 Fallback 至 `index.html`，以免使用者直接重整子路徑收到 `404`。
3. **全域狀態與伺服器快取分離**：跨多層元件共享狀態可採用輕量化的 **Zustand (React)** 或 **Pinia (Vue 3)** 消除 Prop Drilling；至於遠端 API 資料快取、重試與失效刷新，則建議交給專責工具（如 TanStack Query），切勿將所有狀態混塞入單一全域 Store。

### 5.4.2 樣式協作：Tailwind CSS + Headless UI vs. 成品元件庫

| 選型路線 | 代表工具 | 工程優點與適用定位 |
| :--- | :--- | :--- |
| **原生 CSS + Design Tokens** | 本課程 Lab 04 / 05 | 零相依、完全掌控 CSS 標準與 `@layer` / `dvh` |
| **Tailwind CSS + Headless UI** | Radix UI、Reka UI、shadcn/ui | 行為與無障礙由 Headless 負責、視覺完全客製，對外品牌首選 |
| **成品企業元件庫** | MUI、Vuetify、Element Plus | 開箱即用複雜表格與表單控制項，企業內部後台首選 |

---

## 5.5 AI 時代跨框架工程與遷移審查工作流

在 AI 代理高度成熟的時代，工程師應以**規格驅動開發 (Spec-Driven Development)** 作為核心工作法：
1. **先定契約再寫碼**：清楚列明元件的 Props、Events、空狀態、錯誤降級與鍵盤無障礙需求。
2. **固化遷移規則**：建立 `.agents/skills/framework-port/SKILL.md`，明確對應 `useState ⇄ ref`、`useMemo ⇄ computed`、`useEffect ⇄ watch/watchEffect` 與安全紅線。
3. **四大人工必檢審查項目**：
   - **響應與不可變性**：查核 React 零原地陣列變異與零 Stale Closure；查核 Vue 3 零解構失效與 `structuredClone` 脫離 `Proxy`。
   - **副作用與記憶體洩漏**：查核 `useEffect` 依賴陣列完整度與元件卸載時之監聽器清理。
   - **資安與無障礙**：嚴禁對使用者輸入使用 `dangerouslySetInnerHTML` 或 `v-html`；保留 `<button>` 與原生 `<dialog>` 語意。
   - **行動端實測**：於 Chrome DevTools `375px` 檢核零橫向溢出、`100dvh` 與 `44px` 觸控目標。

---

## 5.6 課堂動腦挑戰、參考解答與 Exercise 05

### 課堂 Mini Proxy 實驗題目

執行第 5.2.2 節的 20 行 `reactive` 與 `effect` 後，推演下列程式行為並回答兩個問題：

```javascript
const state = reactive({ total: 4, done: 1, label: 'Sprint' });
effect(() => {
  const pct = Math.round((state.done / state.total) * 100);
  console.log(`進度：${pct}%`);
});
state.label = 'Ch05'; // 問題 1：會觸發上方 effect 重跑嗎？
state.done = 2;       // 問題 2：會輸出什麼？由哪個攔截器派發？
```

### 參考解答與詳細解析

1. **CCQ 1 正解：B（Islands 群島架構）**
   - 95% 為靜態文章且極重視 SEO 與行動 LCP，Islands 預設輸出零 JS 純靜態 HTML，僅針對搜尋框與投票區進行局部選擇性水合，兼顧極致效能與低維運成本。
2. **CCQ 2 正解：C**
   - React 以 `Object.is` 比較前後參考，必須建立新陣列參考才會觸發重繪；Vue 3 直接解構 `reactive()` 會斷開 Proxy 連結，須改用 `toRefs()` 或全面使用 `ref()`；且 Vue 3 的 `computed` 與 `watchEffect` 自動追蹤依賴，無需手動填寫依賴陣列。
3. **Mini Proxy 實驗解答**
   - **問題 1**：**不會重跑**。因為 `effect` 執行期間僅讀取 `state.done` 與 `state.total`，未曾讀取 `state.label`，故 `bucket` 內 `label` 鍵並無任何訂閱者。
   - **問題 2**：輸出 **`進度：50%`**，由 `Proxy` 的 **`set`** 攔截器查表並重新執行訂閱的 `effect`。
   - **元件狀態放置原則**：跨多個子面板共享的 `tasks` 與 `filters` 應提升至根元件 `App`；編輯表單輸入過程中的暫存草稿（`title`、`snippet` 等）則應保留在 `TaskDialog` 局部狀態，避免每次鍵盤輸入引發整棵任務清單樹重算。

### 課後延伸作業（Exercise 05 · 主實作＋AI 跨框架遷移審查）

請開啟 [Lab 05 實習手冊](../../LabDemo/u05_framework/lab05_react_vue_dual.md)，並排體驗 [React 18+ 範例](../../LabDemo/u05_framework/demo-react/index.html) 與 [Vue 3 範例](../../LabDemo/u05_framework/demo-vue/index.html)，完成兩階段作業：
1. **主實作（二選一）**：自選 React 或 Vue 3，新增一個 `CategoryProgressCard` 元件顯示四類主題進度條與未完成 `P5` 任務警示徽章。
2. **AI 跨框架遷移與審查（Port & Verify）**：建立 `.agents/skills/framework-port/SKILL.md` 驅動 AI 將元件遷移至另一個框架，實測兩版於桌機與 `375px` 手機視口皆運作無誤，並撰寫審查報告記錄至少 2 項語法差異與遷移過程抓出修正的潛在 Bug。
