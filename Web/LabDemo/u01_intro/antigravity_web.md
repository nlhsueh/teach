# 🤖 Google Antigravity IDE 與 Web 開發客製化實務指南（AGENTS / Rules / Skills）

本手冊介紹如何在 **網頁程式設計（Web Programming）** 課程中善用 **Google Antigravity IDE** 進行現代 AI 協作開發，重點不僅是「請 AI 寫程式」，而是學習如何透過 **`AGENTS.md`、Rules（規範）與 Skills（技能）** 建立工程護欄，並結合瀏覽器驗證工具確保產出符合語意、響應式、效能與資安標準。

---

## 1. 從「聊天複製貼上」進化到「Agentic 網頁開發」

在傳統 AI 聊天視窗寫網頁時，常發生「複製程式碼 ➔ 貼上跑版 ➔ 再截圖問 AI」的低效循環；**Google Antigravity** 將 Agentic AI 深度整合於 IDE 與終端機／瀏覽器中，提供三種核心協作模式：

| 協作模式 | 啟動方式 | Web 開發典型應用場景 |
| :--- | :--- | :--- |
| **Antigravity Tab** | `Tab` / `→` | 撰寫重複性 HTML 欄位、CSS Design Tokens、JS 事件處理補全 |
| **Inline Command** | `Cmd + I` (Mac)<br>`Ctrl + I` (Win) | 框選一段 `div`-soup 或舊式 CSS，就地重構為語意標籤或 CSS Grid |
| **Agent Mode** | 側邊欄代理人面板 | 跨檔案實作功能、啟動本機伺服器、呼叫 **Browser Subagent** 截圖檢查桌機／手機 RWD 與執行測試 |

### 規劃模式（Planning Mode）與沙盒安全
- **先看計畫再動手**：進行多檔修改或架構重構時，先審閱 Agent 產出的實作計畫（Implementation Plan），確認未偏離課程規格再點擊核准。
- **沙盒隔離防護**：預設終端機沙盒會限制 Agent 僅能讀寫專案目錄；凡涉及安裝外部套件（`npm install`）、`git push` 或對外網路連線，系統會請求人工確認，養成「**每一道提權指令都先看懂再放行**」的安全習慣。

---

## 2. Antigravity 客製化架構（Customization System）

AI 預設訓練資料中混雜了許多十年前的過時寫法（例如 `float` 排版、`<div onclick>`、`innerHTML` 拼接導致 XSS、`100vh` 在手機被截斷）。透過 Antigravity 的客製化目錄，你可以將團隊規範直接鎖進專案 Git 倉儲中：

```text
my-web-project/
├── AGENTS.md                        # 專案最高行為紅線（每次對話常駐生效）
├── .agents/
│   ├── rules/                       # 細部領域規範（可依檔案或任務觸發）
│   │   ├── html-a11y.md             # 語意 HTML5 與無障礙紅線
│   │   ├── mobile-rwd.md            # 手機響應式與 44px 觸控規範
│   │   └── web-security.md          # XSS / SQLi / CSRF 防禦準則
│   ├── skills/                      # 專屬多步驟工作流（Progressive Disclosure）
│   │   ├── rwd-audit/
│   │   │   └── SKILL.md             # 桌機 + 375px 手機版面健檢 SOP
│   │   └── owasp-check/
│   │       └── SKILL.md             # 上線前弱點掃描流程
│   ├── hooks.json                   # 工具執行前後的自動化鉤子（選用）
│   └── mcp_config.json              # 連線外部工具（如資料庫、DevTools MCP）
└── index.html
```

### 各組件定位與載入機制

| 組件 | 存放位置 | 載入特性 | Web 課程核心用途 |
| :--- | :--- | :--- | :--- |
| **Rules（行為準則）** | `AGENTS.md`、`GEMINI.md`、`.agents/rules/*.md` | 依目錄層級向上自動探索；常駐規則每次必讀 | 設定「絕不可違反的紅線」（例如禁用 `innerHTML`、必用 `100dvh`、表單必配 `<label>`） |
| **Skills（領域技能）** | `.agents/skills/<name>/SKILL.md` | **漸進式揭露（Progressive Disclosure）**：平常僅載入名稱與描述，不浪費 Context，符合任務時才全文載入 | 封裝可重複執行的多步驟 SOP（如無障礙審查、跨框架遷移驗證、OpenAPI 契約對照） |
| **Plugins（外掛套件）** | 透過外掛管理員安裝（如 `modern-web-guidance`） | 一次打包相關 Skills、Rules 與工具 | 讓 Agent 優先查詢最新 Baseline 現代 Web 標準，避免生成過時 API |
| **MCP Servers** | `mcp_config.json` | 透過標準協定連線外部服務 | 讓 Agent 查詢本機資料庫 Schema、讀取 Figma 設計或操作 DevTools |

---

## 3. 實作演練：為你的 Web 專案建立 `AGENTS.md` 與第一個 Skill

### 步驟一：建立專案級 `AGENTS.md`

在你的 Web 實習專案根目錄建立 `AGENTS.md`，明確寫下開發紅線：

```markdown
# Web 專案開發規範 (AGENTS.md)

## 1. HTML5 語意與無障礙
- 必須使用語意地標（header, nav, main, footer），嚴禁 div-soup。
- 嚴禁使用 `<div onclick>`；動作一律用 `<button type="button">`。
- 對話框優先使用原生 `<dialog>`，手風琴使用 `<details name="...">`。

## 2. 現代 CSS3 與手機響應式
- 採用 Mobile-First，全螢幕高度使用 `100dvh` 而非 `100vh`。
- 所有可點擊元件觸控區至少 `44px × 44px`，表單輸入字體 `>= 16px`。
- 嚴禁使用全域 `* { margin: 0; padding: 0; }` 或濫用 `!important`。

## 3. JavaScript 與安全防線
- 嚴禁將使用者輸入寫入 `innerHTML`；一律用 `textContent` 或 `replaceChildren()`。
- 所有 `fetch()` 必須檢查 `response.ok` 並設定 `AbortSignal.timeout()`。
```

### 步驟二：建立自訂 Skill（`.agents/skills/rwd-audit/SKILL.md`）

Skill 必須包含 YAML Frontmatter（`name` 與 `description`），讓 Agent 判斷何時自動啟動：

```markdown
---
name: rwd-audit
description: >-
  針對本機 Web 頁面執行桌機（1280px）與手機（375px）響應式、
  無障礙語意與常見安全盲區健檢。當使用者要求「檢查 RWD」
  或「審查頁面品質」時觸發。
---

# Web RWD 與品質健檢流程

執行本技能時，依序檢查以下項目並條列問題與修補建議：

1. **語意與鍵盤檢查**：確認單一 `<h1>`、無跳階標題、無 `<div onclick>`。
2. **手機端檢核（375px）**：檢查是否出現非預期水平捲軸、是否使用 `100dvh`、
   按鈕與連結是否達 `44px × 44px` 觸控目標。
3. **效能與安全檢查**：圖片是否標明 `width`/`height` 防 CLS、
   JavaScript 是否誤用 `innerHTML` 寫入動態字串。
```

---

## 4. 對照實驗：驗證 `AGENTS.md` 的真實威力

1. **對照組（無 `AGENTS.md`）**：在空白資料夾請 AI 撰寫「一個含彈出視窗與常見問答的活動頁」，觀察它是否產出過多 `<div>`、手寫複雜 JS Modal 或忽略手機 `44px` 觸控尺寸。
2. **實驗組（啟用上述 `AGENTS.md`）**：在放入 `AGENTS.md` 的資料夾下達完全相同的提示詞，觀察 AI 是否自動改用 `<dialog>`、`<details name="faq">`、`100dvh` 與 `replaceChildren()`。
3. **觸發自訂 Skill**：在對話中輸入「請依 `rwd-audit` 檢查我的 `index.html`」，驗證 Agent 是否確實讀取 `.agents/skills/rwd-audit/SKILL.md` 並逐條產出健檢報告。

> 💡 **資工系核心心法**：AI 是極強的加速器，但**架構規範（`AGENTS.md`）、流程編排（`Skills`）與最終驗證（DevTools / 自動化測試）**永遠是軟體工程師的核心專業。
