# Chapter 03：現代 CSS3 樣式、版面配置與響應式設計

> **課程名稱**：網頁程式設計 (Web Programming)  
> **授課教師**：薛念林 教授（逢甲大學資訊工程學系）  
> **搭配資源**：[繁中簡報](../../Slide/html-tw/slide03t_css.html) ｜ [英文簡報](../../Slide/html-en/slide03e_css.html) ｜ [Lab 03 實習手冊](../../lab.html?file=LabDemo/u03_css/lab03_modern_css.md) ｜ [Live Demo](../../LabDemo/u03_css/demo/index.html)

---

## 本章學習目標

現代 CSS3 早已超越「幫網頁換顏色、調字體」的裝飾工具，演化為一套具備**層疊架構管理、二維數學網格、元件級響應式查詢與硬體加速合成**的宣告式介面工程語言。研讀本章後，你將具備以下核心能力：

1. 精準判讀瀏覽器 CSS 層疊演算法（Origin ➔ `@layer` ➔ Specificity ➔ Source Order），並以 **Cascade Layers (`@layer`)** 與 **`:where()`** 徹底取代 `!important` 權重戰。
2. 掌握現代功能型選擇器（`:is()`、`:where()`、`:not()`、`:has()`），甚至能在零 JavaScript 情境下以 `:has()` 實現父容器狀態驅動與資料篩選。
3. 建立 **CSS 盒模型 (`border-box`)**、外距折疊 (Margin Collapse)、**邏輯屬性 (`inline` / `block`)** 與 **Design Tokens**（CSS Custom Properties）的穩固底層。
4. 系統性區分並互補運用 **Flexbox（一維彈性版面）** 與 **CSS Grid（二維網格版面）**，解決導覽列、等高卡片與零斷點自適應作品牆等實戰問題。
5. 實作 **行動優先 (Mobile-First) RWD**、`clamp()` 流體字級、**Container Queries (`@container`)**、深色模式以及兼顧效能與無障礙的 GPU 合成動態。

---

## 3.1 層疊機制、特異度與現代選擇器

### 3.1.1 CSS 層疊演算法 (The Cascade Algorithm)

當同一 DOM 元素的同一個 CSS 屬性被多條規則同時宣告時，瀏覽器會依 W3C CSS Cascading and Inheritance Level 5 規範，嚴格按照以下**四道關卡**由先至後進行裁決：

| 關卡順序 | 裁決依據 | 規則說明與工程意義 |
| :---: | :--- | :--- |
| **1** | **來源與重要性** (Origin & `!important`) | 一般規則由低至高為：瀏覽器預設 (User-Agent) ➔ 使用者樣式 (User) ➔ 開發者樣式 (Author)。加上 `!important` 會反轉優先序，讓使用者的輔助無障礙樣式高於開發者樣式。 |
| **2** | **層疊層級** (Cascade Layers `@layer`) | 在無 `!important` 時，**後宣告的 `@layer` 永遠勝過先宣告的 `@layer`**，且未分層 (unlayered) 樣式優先權高於所有具名層級。 |
| **3** | **特異度權重** (Specificity) | 僅在同一來源且同一 `@layer` 內發生衝突時，才比較選擇器三元組 `(A, B, C)`。 |
| **4** | **原始碼順序** (Source Order) | 若前三關皆平手，則較晚出現在樣式表中的宣告勝出。 |

> ⚠️ **工程警語**：切勿將 `!important` 當作修補樣式衝突的快捷鍵。一旦在元件中濫用 `!important`，後續維護者只能以更長選擇器加 `!important` 疊床架屋，迅速陷入無法收拾的權重升級戰。

#### 繼承 (Inheritance) 與控制關鍵字

- **會自動繼承的屬性**：多為排版與文字屬性，例如 `color`、`font-family`、`font-size`、`line-height`、`text-align`。
- **不會繼承的屬性**：多為盒模型與定位屬性，例如 `margin`、`padding`、`border`、`background`、`width`。
- **四個重置關鍵字**：`inherit`（強制繼承父元素值）、`initial`（退回 W3C 規格初始值）、`unset`（可繼承屬性比照 `inherit`，否則比照 `initial`）、`revert`（退回上一層樣式來源，例如回復瀏覽器原生按鈕外觀）。

### 3.1.2 特異度 (Specificity) 計算模型

特異度以三元組 **`(A, B, C)`** 表示，採**字典序比較**（先比 A，平手比 B，再平手比 C），並非十進位加總——亦即 100 個 `.class` 也無法超越 1 個 `#id`：

| 選擇器類型 | 範例 | 特異度 `(A, B, C)` | 實務建議 |
| :--- | :--- | :---: | :--- |
| 行內樣式 (Inline) | `style="color: red"` | 凌駕所有選擇器 | 避免手寫於 HTML，僅留給 JS 動態計算座標 |
| ID 選擇器 (`A`) | `#header .nav` | `(1, 1, 0)` | 盡量保留給錨點或表單 `for`，**避免拿來寫樣式** |
| 類別 / 屬性 / 偽類 (`B`) | `.btn:hover[disabled]` | `(0, 3, 0)` | 現代 CSS 樣式主力，保持結構扁平 |
| 元素 / 偽元素 (`C`) | `ul > li::before` | `(0, 0, 2)` | 組合子（`>`、`+`、`~`、空白）不增加權重 |
| 通用 / `:where()` | `*`、`:where(.card a)` | `(0, 0, 0)` | 零特異度，最安全之預設樣式寫法 |

### 3.1.3 現代層疊架構：Cascade Layers (`@layer`)

在大型網站或整合第三方 UI 函式庫與外掛 CSS 時，開發者最頭痛的問題是「第三方選擇器寫太深，自己覆寫不了」。`@layer` 將優先權控制提升至**架構層級**：

```css
/* 1. 於樣式表最上方一次宣告全站層級順序（由低至高） */
@layer reset, tokens, base, layout, components, utilities;

@layer reset {
  /* 即使特異度高達 (1, 0, 1)，仍屬於最底層 reset */
  #hero h1 { margin: 0; }
}

@layer components {
  /* 特異度僅 (0, 0, 1)，但因 components 層較高而穩勝！ */
  h1 { margin-block: 1rem; }
}
```

**`@layer` 三大核心規則**：
1. 優先權取決於**首次宣告順序**，而非檔案中區塊撰寫的上下位置。
2. 未被 `@layer` 包裹的樣式優先權**高於所有具名層級**，因此在既有專案導入 `@layer` 時可平滑遷移。
3. 匯入第三方外掛樣式時，可透過 `@import url("vendor.css") layer(vendor);` 將其安全鎖入低優先層，完全無須動用 `!important` 覆寫。

### 3.1.4 現代功能型選擇器：`:is()`、`:where()`、`:not()` 與 `:has()`

Selectors Level 4 帶來四個極具工程價值的選擇器：

| 選擇器 | 核心能力 | 特異度計算 | 經典使用場景 |
| :--- | :--- | :--- | :--- |
| `:is(A, B)` | 精簡多組選擇器，具寬容解析 | 取清單內**最高**者 | `:is(h1, h2, h3) > code` |
| `:where(A, B)` | 同 `:is()` 但強制歸零權重 | 永遠為 **`(0, 0, 0)`** | Reset 與元件預設樣式 |
| `:not(A, B)` | 排除符合清單之元素 | 取清單內**最高**者 | `.item:not([data-cat="css"])` |
| `:has(rel)` | 依子孫或後續兄弟狀態選取父層 | 取清單內**最高**者 | 純 CSS 主題切換、表單錯誤框、分類篩選 |

`:has()` 打破過去 CSS 只能「由父選子」的單向限制。下例示範如何在完全不寫 JavaScript 的情況下，依據內部勾選框與單選鈕即時改變父容器狀態：

```css
/* 卡片內有勾選的 checkbox 時高亮外框 */
.project-card:has(input:checked) {
  border-color: var(--color-accent);
}

/* 僅顯示符合所選分類的卡片（錨定於 .showcase-app 縮減重算範圍） */
.showcase-app:has(#cat-css:checked)
  .project-card-wrap:not([data-category="css"]) {
  display: none;
}
```

> 💡 **效能原則**：使用 `:has()` 時應盡量錨定於最靠近的最小範圍容器（例如 `.card` 或 `.showcase-app`），減少瀏覽器在大規模 DOM 變動時的樣式重算範圍。

---

## 3.2 盒模型、邏輯屬性與設計代幣

### 3.2.1 盒模型四層結構與 `box-sizing: border-box`

瀏覽器排版引擎將每個元素呈現為由內而外的四層同心矩形：**Content（內容區）➔ Padding（內距，套用背景）➔ Border（邊框）➔ Margin（外距，透明緩衝）**。

- **`content-box`（瀏覽器預設）**：設定 `width: 300px; padding: 20px; border: 2px solid;` 後，實際渲染寬度暴增為 `300 + 40 + 4 = 344px`，極易在多欄版面造成意外折行或橫向捲軸。
- **`border-box`（業界標準）**：設定 `width: 300px;` 即鎖定含 Padding 與 Border 的總外框寬度為 `300px`，欄位幾何計算完全直覺可預期。

```css
@layer reset {
  *, *::before, *::after {
    box-sizing: border-box;
  }
}
```

#### 外距折疊 (Margin Collapse)

在一般區塊流（Block Formatting Context, BFC）中，兩個垂直相鄰的段落若分別設有 `margin-bottom: 24px` 與 `margin-top: 16px`，實際間距並非相加的 `40px`，而是折疊取較大值 **`24px`**。需注意：**Flexbox 與 CSS Grid 容器內部的子項目絕不會發生外距折疊**，改用 `gap` 統一管理間距最為乾淨。

### 3.2.2 CSS 邏輯屬性 (Logical Properties)

傳統的 `left`/`right`/`top`/`bottom` 綁定螢幕物理方向，無法自然支援由右至左（RTL，如阿拉伯文）或中文直排（`writing-mode: vertical-rl`）。現代 CSS 導入與書寫方向解耦的兩條邏輯軸：**Inline 軸（文字行進方向）**與 **Block 軸（區塊堆疊方向）**。

| 實體屬性 (Physical) | 邏輯屬性 (Logical) | 橫排中文／英文對應 |
| :--- | :--- | :--- |
| `width` / `height` | `inline-size` / `block-size` | 寬度 / 高度 |
| `margin-left` & `margin-right` | `margin-inline` | 左右外距（`auto` 即水平置中） |
| `padding-top` & `padding-bottom` | `padding-block` | 上下內距 |
| `border-left` | `border-inline-start` | 左側強調邊框（RTL 自動鏡像至右側） |
| `top` / `left` | `inset-block-start` / `inset-inline-start` | 絕對／黏性定位起始偏移 |

### 3.2.3 設計代幣 (Design Tokens) 與 CSS Custom Properties

與 Sass 變數在編譯階段即寫死不同，原生 **CSS Custom Properties** 活在執行期 DOM 中，完整參與繼承與層疊，能配合 `@media`、`@container` 與 `:has()` 動態切換整站色盤與間距密度：

```css
@layer tokens {
  :root {
    --color-bg: #f4f7f8;
    --color-surface: #ffffff;
    --color-text: #0f172a;
    --color-accent: #0d9488;
    --space-md: 1.25rem;
  }
}

.card {
  background: var(--color-surface, #ffffff);
  padding-inline: var(--space-md);
  border: 1px solid currentColor;
}
```

- **語意命名優先**：命名為 `--color-surface`、`--color-accent` 而非 `--color-white`、`--color-teal`，深色模式切換時才不會語意錯亂。
- **`currentColor` 關鍵字**：自動引用元素當前的 `color` 計算值，讓圖示邊框與 SVG 線條永遠與文字保持視覺一致。

---

## 3.3 一維彈性版面：Flexbox

### 3.3.1 主軸 (Main Axis) 與交叉軸 (Cross Axis)

宣告 `display: flex` 後，直接子元素即成為 Flex Items，沿著由 `flex-direction` 決定的**主軸**排列：

| `flex-direction` | 主軸方向 (`justify-content`) | 交叉軸方向 (`align-items`) |
| :--- | :--- | :--- |
| `row`（預設） | 水平（左 ➔ 右） | 垂直（上 ➔ 下） |
| `column` | 垂直（上 ➔ 下） | 水平（左 ➔ 右） |

> 💡 **關鍵口訣**：`justify-*` 永遠負責主軸，`align-*` 永遠負責交叉軸；切勿把 `justify-content` 死記成水平置中。另請一律使用 `gap` 控制項目間距，淘汰過時的 `margin-right` 搭配 `:last-child` 歸零寫法。

### 3.3.2 彈性伸縮 `flex` 縮寫與 `min-inline-size: 0` 除錯

`flex` 縮寫依序對應 `flex-grow`、`flex-shrink` 與 `flex-basis`：

| 常用寫法 | 展開值 | 空間分配行為 | 典型應用 |
| :--- | :--- | :--- | :--- |
| `flex: 1` | `1 1 0%` | 忽略內容寬，均分容器空間 | 等寬分頁頁籤 |
| `flex: auto` | `1 1 auto` | 先尊重各自內容寬再伸縮 | 彈性文字按鈕群組 |
| `flex: none` | `0 0 auto` | 鎖死原始尺寸絕不壓縮 | 圖示、使用者頭像、徽章 |
| `flex: 1 1 280px` | `1 1 280px` | 基準寬 `280px`，寬展開、窄換行 | 響應式工具列區塊 |

**實務排雷**：Flex 項目預設的最小尺寸為 `auto`（受限於內部最長無空格單字或 `<pre>` 寬度）。若彈性文字欄撐破版面，請對該子項加上 **`min-inline-size: 0`**（即 `min-width: 0`）解除下限限制。

### 3.3.3 三大實戰 Flexbox 模式

1. **黏性導覽列 (Sticky Navbar)**：`.header-inner` 設為 `display: flex; flex-wrap: wrap; align-items: center; gap: 1rem;`，並在右側選單加上 `margin-inline-start: auto;` 將其推至尾端。
2. **媒體物件 (Media Object)**：左側圖示設 `flex: none;`，右側文字區設 `flex: 1; min-inline-size: 0;`。
3. **等高卡片置底頁尾**：卡片設 `display: flex; flex-direction: column; block-size: 100%;`，頁尾加 `margin-block-start: auto;`，無論摘要字數多寡，所有按鈕列皆能水平齊底。

---

## 3.4 二維網格版面：CSS Grid

### 3.4.1 核心術語、`fr` 單位與零斷點響應式網格

CSS Grid 透過**網格線 (Grid Lines)** 劃分出水平列與垂直欄的**軌道 (Grid Tracks)**。彈性分數單位 **`fr`** 會先扣除固定寬度與 `gap` 間距，再將剩餘空間按比例分配，徹底消除傳統百分比加間距爆版的困擾。

以下這行「內在響應式卡片網格」公式完全無須撰寫 `@media` 查詢即可自動適應各種螢幕寬度：

```css
.project-grid {
  display: grid;
  grid-template-columns: repeat(
    auto-fit,
    minmax(min(270px, 100%), 1fr)
  );
  gap: 1.25rem;
}
```

- **`auto-fit` vs. `auto-fill`**：當卡片總數不足一整列時，`auto-fit` 會收合空白軌道讓現有卡片均分拉寬；`auto-fill` 則保留空軌道佔位。
- **`min(270px, 100%)` 防護**：確保當裝置視窗窄於 `270px` 時，欄位上限自動縮小為 `100%` 而不會產生水平捲軸。

### 3.4.2 語意化區域配置 (`grid-template-areas`) 與 `subgrid`

透過 `grid-template-areas` 可用直覺的二維字串規劃整頁骨架，並在不同斷點輕鬆重排：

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
.site-header  { grid-area: header; }
.site-sidebar { grid-area: sidebar; }
.site-main    { grid-area: main; }
```

此外，**`grid-template-rows: subgrid`** 讓巢狀卡片直接繼承父層網格列線，確保並排卡片即使標題行數不同，內文與按鈕依然跨卡片精準對齊。

### 3.4.3 工程選型指南：Flexbox vs. CSS Grid

| 比較構面 | Flexbox (1D) | CSS Grid (2D) |
| :--- | :--- | :--- |
| **控制維度** | 單一列或單一欄 | 同時控制欄與列 |
| **排版哲學** | 內容優先 (Content-First) | 版面優先 (Layout-First) |
| **多列對齊** | 換行後每列獨立分配 | 所有列嚴格共享欄線 |
| **典型場景** | 導覽列、膠囊標籤、卡片內部堆疊 | 整頁骨架、儀表板、作品目錄牆 |

**黃金原則**：兩者互補而非互斥——外層用 **CSS Grid** 建立二維骨架與卡片牆，內層用 **Flexbox** 微調導覽列與元件對齊。

---

## 3.5 響應式設計、容器查詢與無障礙動態

### 3.5.1 行動優先 RWD 與 `clamp()` 流體字級

1. **必要 Viewport 宣告**：HTML `<head>` 必須包含 `<meta name="viewport" content="width=device-width, initial-scale=1.0">`。
2. **Mobile-First 漸進增強**：預設撰寫精簡手機單欄，再以 `@media (min-width: 60rem)`（或現代範圍語法 `@media (width >= 60rem)`）隨內容需求向上擴充多欄版面。
3. **`clamp()` 流體排版**：`clamp(最小值, 首選動態值, 最大值)` 可平滑縮放字級與留白。務必在首選值混用 `rem` 與 `vw`（例如 `clamp(1.75rem, 1.15rem + 2.4vw, 2.85rem)`），避免純 `vw` 鎖死視障使用者的瀏覽器 200% 縮放功能。
4. **防止版面跳動 (CLS)**：圖片容器加上 `aspect-ratio: 16 / 9; object-fit: cover;`，於圖檔載入前即鎖定精準高度。

### 3.5.2 元件級響應式革命：Container Queries (`@container`)

傳統 `@media` 只能量測整個瀏覽器視窗，無法分辨同一張 `.project-card` 是被放入「寬主欄」還是「窄側邊欄」。**Container Queries**（Baseline Widely Available）讓元件改依**自身父容器寬度**自主變形：

```css
/* Step 1：於外層包裝宣告行內尺寸查詢容器 */
.card-container {
  container-type: inline-size;
  container-name: project-card;
}

/* Step 2：針對容器內的子孫元素撰寫 @container 規則 */
@container project-card (min-width: 30rem) {
  .project-card { flex-direction: row; }
  .card-extra   { display: block; }
}
```

> ⚠️ **必考限制**：容器本身不能查詢自己（否則形成無窮幾何循環），`@container` 規則必須作用於容器的**子孫元素**。

### 3.5.3 GPU 合成動態、深色模式與無障礙設計

- **渲染管線效能**：修改 `width`、`top`、`margin` 會觸發昂貴的主執行緒 **Layout (Reflow) ➔ Paint ➔ Composite**；動畫與轉場應優先操作 **`transform`** 與 **`opacity`**，直接交由 GPU 合成執行緒維持流暢 60fps。
- **尊重前庭無障礙 (`prefers-reduced-motion`)**：預設採用靜止狀態，僅在 `@media (prefers-reduced-motion: no-preference)` 內啟用位移動畫（如卡片懸停 `translateY(-4px)`）；保留色彩與邊框變化的非動態回饋，且**勿用** `animation-duration: 0.01ms !important` 等粗暴覆寫。
- **深色模式與焦點可見性**：於 `:root` 宣告 `color-scheme: light dark` 搭配 `@media (prefers-color-scheme: dark)` 切換代幣，並為所有互動元素設定清晰之 `:focus-visible` 外框。

### 3.5.4 手機介面響應式 UI 模式與常用元件適配

行動端設計不只是把桌機版面等比縮小，更須考量**拇指操作熱區、行動瀏覽器動態網址列與零水平溢出**：

| UI 元件 | 桌面寬螢幕呈現 | 📱 手機窄螢幕響應式適配策略 |
| :--- | :--- | :--- |
| **導覽列 (Navbar)** | 頂部水平連結列 | 收折為漢堡抽屜（Drawer）或將高頻入口置於底部導覽列 |
| **麵包屑 (Breadcrumb)** | 完整階層路徑（`/` 分隔） | 設定橫向滑動或精簡為「`‹ 返回上一層`」，避免多行壓縮首屏 |
| **手風琴 (Accordion)** | 多欄並排展開 | 將長規格與 FAQ 收合節省捲動長度，摘要列高度至少 `44px` |
| **對話框 (Modal)** | 視窗正中央浮層 | 改為貼邊滿版或底部抽屜（Bottom Sheet），最高 `90dvh` |
| **資料表 (Table)** | 多欄水平並列 | 外層包覆 `overflow-x: auto` 局部捲動，或改為堆疊卡片呈現 |

```css
/* 手機端三大必備保護：動態視口、觸控目標與安全區留白 */
.app-shell  { min-height: 100dvh; }
.touch-btn  { min-width: 44px; min-height: 44px; }
.bottom-nav { padding-bottom: env(safe-area-inset-bottom); }
```

> 📱 **實務檢核提醒**：手機端沒有滑鼠懸停（`:hover`）狀態，浮動提示應以點擊（`popover`）觸發；輸入框字體維持 `≥ 16px` 可避免 iOS Safari 點擊聚焦時畫面自動放大。

---

## 3.6 CSS 框架光譜與工程選型（Bootstrap、Tailwind 與 Headless UI）

過去（2012–2018 年）網頁開發常將 **Bootstrap** 視為必學工具，主因是當時瀏覽器缺乏完整的 Flexbox、CSS Grid、自訂屬性與原生 `<dialog>`，必須仰賴框架的 12 欄浮動網格與 jQuery 外掛維持跨瀏覽器一致。如今現代原生 CSS3 已補足底層能力，資工系學生更應掌握**四大樣式工程典範的抽象層級與選型取捨**，而非死背單一框架的 class 名稱：

| 典範類型 | 代表工具 | 核心設計哲學 | 實務適用情境與取捨 |
| :--- | :--- | :--- | :--- |
| **原生現代 CSS** | CSS3 + Design Tokens | 零依賴，以 `@layer`、Grid、變數維護 | 基礎教學、極致效能與零建置專案；元件需自行維護 |
| **預設元件庫型** | **Bootstrap**、Bulma、MUI | 開箱即用按鈕、表單與 12 欄網格 | 內部後台、黑客松、無設計師快速 MVP；深度客製易與預設特異度衝突 |
| **Utility-First** | **Tailwind CSS** | 原子化工具類別組合＋編譯期清除未用 CSS | **業界與 AI 輔助開發主流**，產出體積極小；搭 Ch05 元件化框架最有效率 |
| **Headless UI** | Radix、Reka、shadcn/ui | 只封裝無障礙鍵盤與狀態邏輯，視覺全自訂 | 中大型團隊建置專屬設計系統（Design System） |

### Bootstrap 與 Tailwind CSS 實作風格對照

```html
<!-- Bootstrap：高階語意元件類別（免建置即可套用預設外觀） -->
<div class="card shadow-sm">
  <div class="card-body">
    <h3 class="card-title h5">課程公告</h3>
    <a class="btn btn-primary" href="#lab">前往查看</a>
  </div>
</div>

<!-- Tailwind CSS：設計代幣對應之原子類別（建置期自動瘦身） -->
<article class="rounded-xl border p-5 shadow-sm">
  <h3 class="text-lg font-bold text-teal-900">課程公告</h3>
  <a class="mt-3 inline-block rounded-lg bg-teal-600 px-4 py-2
    text-white" href="#lab">前往查看</a>
</article>
```

> 💡 **工程選型建議**：先精熟原生 Flexbox、Grid 與設計代幣，才能在框架樣式跑版時精準除錯；快速出原型可選 Bootstrap，長期維護與高度客製的元件化應用（Ch05 Vue / React）則優先採用 **Tailwind CSS ＋ Headless UI**。

---

## 🎯 隨堂概念核對問答 (CCQ)

### CCQ 3-1：Cascade Layers 與特異度裁決

某專案在樣式表開頭宣告 `@layer base, components;`，並撰寫以下兩條規則，皆命中同一個 `<button id="submit" class="btn">` 元素。請問最終套用的背景色與正確原因為何？

```css
@layer base       { #submit.btn { background: gray; } }
@layer components { :where(.btn) { background: teal; } }
```

- **A.** 套用 `gray`，因為 `#submit.btn` 具備 `(1,1,0)` 的高特異度且遠大於 `:where(.btn)` 的零特異度。
- **B.** 套用 `teal`，因為在無 `!important` 時 `@layer` 宣告順序優先於選擇器特異度，後層必勝前層。
- **C.** 套用 `gray`，因為 `:where()` 屬於寬容選擇器，在具名 `@layer` 區塊內部會自動失去覆寫能力。
- **D.** 套用 `teal`，因為 `@layer` 會把內部所有選擇器權重拉平，改以程式碼最後一行順序直接裁決。

<details>
<summary>👉 點擊展開參考解答與解析</summary>

**正確答案：B**  
依據 W3C CSS Cascade Level 5 規範，在無 `!important` 時，層疊層級 (`@layer`) 的裁決順位高於特異度。由於 `components` 層晚於 `base` 層宣告，即使內部採用特異度為 `(0, 0, 0)` 的 `:where(.btn)`，依然無條件勝過 `base` 層的 `#submit.btn`。需注意同一層內部的規則仍會正常比較特異度，因此選項 D 不正確。

</details>

---

### CCQ 3-2：元件級 Container Queries 架構

團隊開發一張可複用的 `.project-card` 元件，需要同時放進「寬版主內容區（改為左右橫排）」與「狹窄側邊欄（維持上下直排）」，且桌面螢幕寬度始終為 `1440px`。下列哪一項現代 CSS 架構方案最為恰當？

- **A.** 使用 `@media (min-width: 1024px)` 偵測桌面寬度，即可讓主區與側邊欄卡片各自自動切換正確排版。
- **B.** 在 `.project-card` 本身加上 `container-type: inline-size`，再於 `@container` 內直接改變 `.project-card` 方向。
- **C.** 以獨立容器外層設定 `container-type: inline-size`，再由 `@container (min-width: 30rem)` 切換內部卡片為橫排。
- **D.** 停用 `border-box` 並將卡片 `flex-direction` 綁定 `vw` 視窗單位，即可依據所在欄位比例自動換向。

<details>
<summary>👉 點擊展開參考解答與解析</summary>

**正確答案：C**  
選項 A 在同一 `1440px` 視窗下無法區分寬主欄與窄側邊欄；選項 B 違反容器查詢規範（元素不可查詢自身尺寸，必須查詢祖先容器）；選項 D 混淆盒模型與版面方向。唯選項 C 透過外層容器建立尺寸查詢上下文，讓內部元件真正跨位置複用。

</details>

---

## 📚 延伸閱讀與官方規格參考

- [MDN Web Docs — Cascade Layers (`@layer`)](https://developer.mozilla.org/en-US/docs/Web/CSS/@layer)
- [MDN Web Docs — CSS Container Queries (`@container`)](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_containment/Container_queries)
- [MDN Web Docs — Relational Pseudo-class (`:has()`)](https://developer.mozilla.org/en-US/docs/Web/CSS/:has)
- [W3C CSS Cascading and Inheritance Level 5 Specification](https://www.w3.org/TR/css-cascade-5/)
- [web.dev — Learn CSS (Modern Layout, Logical Properties & Accessibility)](https://web.dev/learn/css)
