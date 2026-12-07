# Lab 03：零 JavaScript 現代 CSS3 響應式作品展示平台

> **課程名稱**：網頁程式設計 (Web Programming)  
> **授課教師**：薛念林 教授（逢甲大學資訊工程學系）  
> **對應章節**：Chapter 03 現代 CSS3 樣式、版面配置與響應式設計  
> **實作範例**：[開啟 Live Demo](./demo/index.html) ｜ 原始碼：`demo/index.html`、`demo/styles.css`

---

## 🎯 實習目標 (Learning Objectives)

完成本實習後，你將能夠獨立運用純 HTML5 與現代 CSS3（**0 行 JavaScript**）實作下列工程功能：

1. **層疊架構管理**：以 `@layer reset, tokens, base, layout, components, utilities;` 建立零衝突樣式表，徹底消除 `!important`。
2. **設計代幣與三態深淺主題**：在 `:root` 定義語意化 CSS Custom Properties，結合 `color-scheme: light dark`、`@media (prefers-color-scheme: dark)` 與 `:has(:checked)` 完成「自動／淺色／深色」即時切換。
3. **純 CSS 互動篩選**：利用 `:has()` 與原生 `<input type="radio">`、`<input type="checkbox">` 打造支援鍵盤操作的分類與精選篩選器。
4. **Flexbox + CSS Grid 互補排版**：使用 Flexbox 建構黏性導覽列與等高卡片，搭配 `repeat(auto-fit, minmax(min(270px, 100%), 1fr))` 打造零斷點自適應作品牆。
5. **元件級 Container Queries (`@container`)**：讓完全相同的 `.project-card` HTML 在寬焦點區自動橫排、在網格與側邊欄自動直排。
6. **流體字級、邏輯屬性與無障礙動態**：導入 `clamp()`、`padding-inline` / `margin-block` 與 `@media (prefers-reduced-motion: no-preference)`。

---

## 📋 專案目錄結構

| 檔案路徑 | 職責說明 |
| :--- | :--- |
| `demo/index.html` | 語意化 HTML5 骨架（含 Skip Link、單選鈕篩選器、三區卡片） |
| `demo/styles.css` | 六層 `@layer` 現代 CSS3 樣式表（零外部套件、零 JS） |

> 💡 **環境建議**：使用 VS Code 搭配 Live Server 外掛或 Python 內建伺服器（`python3 -m http.server`）於本機開啟 `demo/index.html`，方便同步使用 Chrome DevTools 檢視 Grid、Flexbox 與 Container Queries。

---

## 🛠️ Step 1：建立六層 `@layer` 與 `border-box` 基礎重置

開啟 `styles.css`，在檔案最頂端宣告明確的層疊順序（由左至右優先權遞增），並於 `reset` 層統一設定 `border-box`，避免欄位因 `padding` 與 `border` 溢出。

```css
/* 由低到高宣告 6 個層疊層級 */
@layer reset, tokens, base, layout, components, utilities;

@layer reset {
  *,
  *::before,
  *::after {
    box-sizing: border-box;
  }

  body, h1, h2, h3, p, ol, fieldset {
    margin: 0;
  }

  fieldset {
    border: 0;
    padding: 0;
  }
}
```

### ✅ 驗證重點

- 為什麼不直接寫 `* { margin: 0; padding: 0; }`？因為全域歸零會一併抹除原生 `<input>`、`<button>` 與清單項目的預設內距，反而增加後續修補成本。

---

## 🛠️ Step 2：設計代幣 (Design Tokens) 與純 CSS 三態主題切換

在 `tokens` 層中，宣告 `color-scheme: light dark` 讓原生捲軸與表單控制項跟隨系統主題，並定義語意化色盤與 `clamp()` 流體字級。接著利用 `:has()` 偵測頂部三個單選鈕（`#theme-system`、`#theme-light`、`#theme-dark`）的勾選狀態。

```css
@layer tokens {
  :root {
    color-scheme: light dark;
    --color-bg: #f4f7f8;
    --color-surface: #ffffff;
    --color-text: #0f172a;
    --color-muted: #475569;
    --color-border: #cbd5e1;
    --color-accent: #0d9488;
    --text-hero: clamp(1.75rem, 1.15rem + 2.4vw, 2.85rem);
  }

  /* 選擇「自動」時跟隨作業系統深色偏好 */
  @media (prefers-color-scheme: dark) {
    .showcase-app:has(#theme-system:checked) {
      color-scheme: dark;
      --color-bg: #0b1318;
      --color-surface: #132028;
      --color-text: #f1f5f9;
      --color-accent: #2dd4bf;
    }
  }

  /* 手動鎖定深色主題 */
  .showcase-app:has(#theme-dark:checked) {
    color-scheme: dark;
    --color-bg: #0b1318;
    --color-surface: #132028;
    --color-text: #f1f5f9;
    --color-accent: #2dd4bf;
  }
}
```

> 💡 **無障礙細節**：`--text-hero` 的中間首選值採 `1.15rem + 2.4vw` 混用相對字級與視窗寬度，確保使用者將瀏覽器放大 200% 時文字仍能正常縮放，符合 WCAG 1.4.4 規範。

---

## 🛠️ Step 3：Flexbox 黏性導覽列與行動優先 Grid 頁面骨架

在 `layout` 層組合 **Flexbox** 與 **CSS Grid**：

- **導覽列（1D Flexbox）**：使用 `position: sticky` 與 `inset-block-start: 0`，並以 `margin-inline-start: auto` 將導覽連結推向右側。
- **作品清單（2D CSS Grid）**：使用 `repeat(auto-fit, minmax(min(270px, 100%), 1fr))` 實現零斷點響應式卡片牆。
- **桌面雙欄（Mobile-First）**：手機端預設單欄堆疊，達 `60rem` 以上再切換為「彈性主欄 + 20rem 側邊欄」。

```css
@layer layout {
  .header-inner {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.75rem 1.25rem;
    padding-block: 0.85rem;
  }

  .primary-nav {
    display: flex;
    gap: 1.25rem;
    margin-inline-start: auto;
  }

  .project-grid {
    display: grid;
    grid-template-columns: repeat(
      auto-fit,
      minmax(min(270px, 100%), 1fr)
    );
    gap: 1.25rem;
  }

  @media (min-width: 60rem) {
    .page-layout {
      grid-template-columns: minmax(0, 1fr) 20rem;
      align-items: start;
    }
  }
}
```

---

## 🛠️ Step 4：以 `:has()` 實作純 CSS 分類與精選篩選器

在 HTML 中放置一組 `<input type="radio" name="category">` 與一個 `<input type="checkbox" id="only-featured">`，每張作品卡片外層標註 `data-category` 與 `data-featured` 屬性。透過 `:has()` 即可零 JS 隱藏不符合條件的項目：

```css
@layer components {
  .showcase-app:has(#cat-css:checked)
    .project-card-wrap:not([data-category="css"]),
  .showcase-app:has(#cat-fullstack:checked)
    .project-card-wrap:not([data-category="fullstack"]),
  .showcase-app:has(#cat-ai:checked)
    .project-card-wrap:not([data-category="ai"]),
  .showcase-app:has(#cat-iot:checked)
    .project-card-wrap:not([data-category="iot"]),
  .showcase-app:has(#only-featured:checked)
    .project-card-wrap:not([data-featured="true"]) {
    display: none;
  }
}
```

### 🔑 鍵盤無障礙必備守則

隱藏原生單選鈕時**不可**使用 `display: none`（否則鍵盤 `Tab` 與方向鍵無法聚焦），應保持在無障礙樹中，並在對應 `<label>` 上繪製清晰的 `:focus-visible` 外框：

```css
.filter-group input:focus-visible + label {
  outline: 3px solid var(--color-focus);
  outline-offset: 2px;
}
```

---

## 🛠️ Step 5：Container Queries (`@container`) 元件級自適應卡片

將每一張 `.project-card` 包進 `.card-container` 中宣告行內尺寸容器。卡片預設為垂直堆疊（適合窄側邊欄與手機），當父容器寬度達到 `30rem`（480px）以上時，自動切換為左右橫排並顯示 `.card-extra` 補充資訊：

```css
@layer components {
  .card-container {
    container-type: inline-size;
    container-name: project-card;
    block-size: 100%;
  }

  .project-card {
    display: flex;
    flex-direction: column;
    block-size: 100%;
  }

  .card-extra { display: none; }

  @container project-card (min-width: 30rem) {
    .project-card { flex-direction: row; }
    .card-media   { flex: 0 0 38%; }
    .card-extra   { display: block; }
  }
}
```

---

## 🛠️ Step 6：GPU 合成動態與 `prefers-reduced-motion` 無障礙防護

預設保持卡片靜止，僅於使用者**未開啟**減少動態偏好時，才啟用基於 GPU 合成屬性 `transform` 的懸停上浮效果；無論是否啟用動態，邊框色與陰影回饋皆保持運作：

```css
@media (prefers-reduced-motion: no-preference) {
  .project-card {
    transition: transform 0.22s ease,
      border-color 0.2s ease, box-shadow 0.2s ease;
  }

  .project-card:hover {
    transform: translateY(-4px);
  }
}
```

---

## 🧪 DevTools 實機驗證檢核表

請開啟瀏覽器開發者工具（`F12`），逐項完成以下 5 項檢核並截圖紀錄：

| 編號 | 驗證項目 | 操作方式與預期結果 |
| :---: | :--- | :--- |
| 1 | **Cascade Layers 排序** | 於 Elements ➔ Styles 面板確認各規則皆歸屬於對應 `@layer` |
| 2 | **Grid & Flexbox 疊加層** | 點擊 `.project-grid` 旁的 `grid` 徽章，拖曳視窗觀察欄數自動由 3 ➔ 2 ➔ 1 |
| 3 | **Container Query 雙態驗證** | 在桌面寬度下同時檢視「焦點專題（橫排）」與「側邊欄示範卡（直排）」，兩者 HTML 結構完全相同 |
| 4 | **純 CSS 篩選與空狀態** | 依序點擊各分類膠囊，並勾選 `Mobile & IoT` + `僅看精選`，確認空狀態提示自動浮現 |
| 5 | **無障礙模擬測試** | 於 Rendering 面板模擬 `prefers-color-scheme: dark` 與 `prefers-reduced-motion: reduce`，並以 `Tab` 鍵完整操作全頁 |

---

## 🚀 延伸挑戰任務 (Bonus Challenges)

1. **新增分類**：在 HTML 中加入第 7 張「資安與網路 (Security)」專題卡片與對應單選鈕，並於 `components` 層補上對應 `:has()` 規則。
2. **導入 `subgrid`**：嘗試讓 `.project-grid` 中的所有卡片標題與頁尾改以 `grid-template-rows: subgrid` 跨欄對齊。
3. **直排測試**：在 DevTools 中將 `.panel` 暫時加上 `writing-mode: vertical-rl;`，觀察使用 `padding-inline` 與 `border-inline-start` 的元素如何自動旋轉方向。

---

## 🤖 AI 與 Antigravity 實戰練習（Modern CSS 與手機 RWD 健檢）

1. **安裝／啟用現代標準護欄**：於專案 `.agents/rules/mobile-rwd.md` 明訂：
   - 採 Mobile-First，全螢幕高度用 `100dvh` 取代 `100vh`，底部固定列加 `env(safe-area-inset-bottom)`。
   - 可點擊元素至少 `44px × 44px`，表單輸入框字體 `≥ 16px`；嚴禁全域 `*` reset 與濫用 `!important`。
2. **結合自訂 Skill 審查手機版面**：套用 Lab 01B 建立的 `.agents/skills/rwd-audit/SKILL.md`，請 Antigravity 同時在 **桌機 (`1280px`)** 與 **手機 (`375px`)** 檢視你的頁面，排查是否出現水平溢出、過小按鈕或未設定 `@container` 斷點的問題。
3. **Bootstrap / Tailwind 轉換實驗**：挑選本頁一張 `.project-card`，請 AI 協助改寫為 Tailwind CSS 原子類別版本，並比較兩者在 CSS 檔案大小與可讀性上的權衡。
