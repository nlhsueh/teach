# Lab 01：現代網頁開發環境、HTTP 封包與 Chrome DevTools 實戰

> **對應章節**：Ch01 現代網頁開發導論 (Introduction to Modern Web Development)
> **授課教師**：逢甲大學 資訊工程學系 薛念林 教授 (Prof. Nien-Lin Hsueh)
> **預估實作時間**：50 分鐘
> **互動演練場位置**：`Web/LabDemo/u01_intro/demo/index.html`

---

## 🎯 實習目標 (Learning Objectives)

完成本次實習後，你將能夠：

1. 使用本地 HTTP 開發伺服器（`http://localhost`）啟動網頁專案，並實證其與直接雙擊開檔（`file://`）的關鍵差異。
2. 運用 Chrome DevTools **Network** 面板攔截真實 HTTP 請求，判讀 `Status Code`、`Content-Type` 與 `Request URL`（驗證 `#fragment` 不會送往伺服器）。
3. 透過原生 JavaScript `new URL()` 與 `URLSearchParams` 安全拆解與修改網址查詢參數。
4. 使用 **Elements** 與 **Console** 面板（含 `$0`、`console.table()`、`console.group()`）觀察即時 DOM 結構樹與視窗尺寸變化。

---

## 🛠️ 事前準備與檔案結構 (Prerequisites)

| 必要工具 | 建議版本／說明 |
| :--- | :--- |
| **瀏覽器** | Google Chrome（或 Chromium 核心瀏覽器如 Edge）最新版本 |
| **編輯器 / IDE** | VS Code（建議安裝 Live Server 外掛）或 Antigravity IDE |
| **本地伺服器（擇一）** | VS Code Live Server 外掛、Python 3 內建伺服器或 Node.js `npx serve` |

本次實習的互動範例位於 `demo/` 資料夾，完全採用原生 HTML5、現代 CSS 與 Vanilla JS 實作（無任何第三方套件）：

| 檔案名稱 | 關注點分離職責 (Separation of Concerns) |
| :--- | :--- |
| `demo/index.html` | 語意化 HTML5 骨架（`<header>`、`<nav>`、`<main>`、`<section>`、`<footer>`），以 `<script defer>` 載入腳本 |
| `demo/style.css` | 採用 `@layer` 層疊分層與 `:root` CSS Custom Properties 設計權杖，無全域 `*` 重置 |
| `demo/app.js` | 以 `addEventListener()`、`new URL()`、`URLSearchParams`、`replaceChildren()` 與 `AbortSignal.timeout()` 實作互動邏輯 |

---

## 📋 Step 1：體驗 `file://` 與 `http://localhost` 的差異

### 1.1 先觀察直接雙擊開檔的限制（對照組）

1. 在檔案總管中雙擊打開 `demo/index.html`。
2. 觀察頁面最上方「目前執行協定」提示列：你會看到狀態顯示為 `file:// 本機檔案模式`。
3. 捲動至第 2 區「真實網路請求測試」，點擊 **「發送真實 GET (200 OK)」** 按鈕。
4. 你會發現瀏覽器基於安全限制（不透明 Origin `null` 與 CORS 防護）拒絕該次 `fetch()` 請求。

### 1.2 改用本地 HTTP 伺服器啟動（標準做法）

開啟終端機並切換至 `Web/LabDemo/u01_intro/demo/` 目錄，擇一執行下列指令：

```bash
# 方式 A：使用 Python 3 內建靜態伺服器（推薦）
cd Web/LabDemo/u01_intro/demo
python3 -m http.server 8080
```

```bash
# 方式 B：使用 Node.js 臨時伺服器
cd Web/LabDemo/u01_intro/demo
npx -y serve -l 8080 .
```

接著在 Chrome 網址列開啟 `http://localhost:8080/`：

- 確認上方提示列轉變為綠色標籤 **「標準 HTTP 環境」**，顯示 `http://localhost:8080`。
- 若使用 VS Code，亦可直接於 `index.html` 按右鍵選擇 **Open with Live Server**。

---

## 📋 Step 2：URL 結構解剖與 `URLSearchParams` 實測

1. 捲動至演練場第 1 區 **「Live URL 解剖器」**。
2. 依序點擊三個「快速範例」按鈕，觀察六大元件卡片的變化：
   - **逢甲課程 API**：觀察 `Origin`、`Port`（443）、`Pathname` 與重複鍵值 `tag=http&tag=dom`。
   - **CCQ 1 電商網址**：注意黃色強調卡片 `Hash (Fragment)` 顯示 `#reviews`，其提示明確標示「僅限瀏覽器端定位，不會送給伺服器」。
   - **含 Base64 `=` 權杖**：觀察 `token=YWJjMTIz==` 尾端的兩個等號 `==` 被 `URLSearchParams` 完整保留（若手寫 `.split('=')` 會將權杖截斷導致驗證失敗）。
3. 在下方「查詢參數即時編輯器」輸入 Key：`student`、Value：`fcu_csie`，按下 **套用參數**，觀察頂部網址列與參數表同步更新。
4. 開啟 Chrome DevTools **Console** 面板（Windows：`F12`；macOS：`Cmd + Option + I`），親自執行以下原生 API 驗證：

```js
const u = new URL(
  'https://shop.example.com/items?cat=books&tag=js#reviews'
);
console.log('Origin:', u.origin);
console.log('Path:', u.pathname);
console.log('Cat:', u.searchParams.get('cat'));
console.log('Hash:', u.hash);
```

---

## 📋 Step 3：HTTP 封包模擬與 DevTools Network 真實攔截

### 3.1 操作狀態碼模擬器

1. 捲動至第 2 區 **「HTTP 請求回應與狀態碼模擬器」**。
2. 切換 HTTP 方法（`GET`、`POST`、`PUT`、`DELETE`），觀察下方 `Safe` 與 `Idempotent` 標籤變化，並比較 `GET`（無 Body）與 `POST`（含 `Content-Type`、`Content-Length` 與 JSON Body）的封包差異。
3. 依序點擊 `200`、`301`、`400`、`401`、`404`、`500` 六顆狀態碼按鈕，特別對照：
   - `301 Moved Permanently` 回應標頭中的 `Location` 欄位。
   - `401 Unauthorized` 回應標頭中的 `WWW-Authenticate` 欄位。
   - `500 Internal Server Error` 的歸責對象（伺服器端程式錯誤，而非前端網址拼錯）。

### 3.2 用 Chrome DevTools Network 攔截真實請求

1. 切換至 Chrome DevTools 的 **Network** 面板。
2. 勾選上方工具列的 **Disable cache**，並點選篩選器中的 **Fetch/XHR**（或 **All**）。
3. 回到演練場第 2 區，點擊 **「發送真實 GET (200 OK)」** 按鈕：
   - 在 Network 清單點選新出現的 `style.css?probe=ok`。
   - 切至 **Headers** 頁籤，記錄下 `Request Method`、`Status Code` 與 `Response Headers` 內的 `Content-Type`。
4. 接著點擊 **「發送真實 GET (404 + #fragment 測試)」** 按鈕：
   - 在 Network 清單點選紅色的 `non-existent-endpoint.json?demo=ch01`。
   - **關鍵驗證**：檢查 **Headers ➔ General ➔ Request URL**，確認 `#ignored-hash` 已被瀏覽器剝離，完全未出現在送往伺服器的請求網址中！

---

## 📋 Step 4：Elements、即時 DOM 樹與 Console 除錯實戰

### 4.1 觀測視窗尺寸與動態 DOM 變更

1. 捲動至第 3 區 **「即時 DOM 樹與視窗尺寸觀測器」**。
2. 拖拉瀏覽器視窗寬度，觀察 `innerWidth`、`innerHeight` 與 `devicePixelRatio` 即時更新。
3. 切至 DevTools **Elements** 面板，按 `Cmd/Ctrl + F` 搜尋 `sandbox-list` 並展開 `<ul id="sandbox-list">`。
4. 連續點擊 **「新增語意項目」** 與 **「反轉排序 (`toReversed`)」** 按鈕：
   - 觀察 Elements 面板中的 `<li>` 節點在每次呼叫 `replaceChildren()` 時閃爍高亮。
   - 確認「目前 DOM 元素總數」同步增減。

### 4.2 演練 `$0` 快捷選取與結構化 Console 輸出

1. 按下 `Cmd/Ctrl + Shift + C` 開啟元素選取器，點擊頁面頂部深綠色的 `<h1>` 標題。
2. 切回 **Console** 面板，輸入以下指令檢視剛剛點選的節點：

```js
console.log('選中標籤：', $0.tagName);
console.log('標題文字：', $0.textContent);
console.log('計算字級：', getComputedStyle($0).fontSize);
```

3. 捲動至第 4 區，依序點擊 **「輸出 `console.table()`」**、**「輸出 `console.group()`」** 與 **「觸發 `console.warn()`」**，體驗如何以結構化日誌取代雜亂的純文字 `console.log`。

---

## ✅ 實習成果自我檢核表 (Deliverables & Checklist)

請於課堂結束前確認已完成以下五項驗證：

| 檢核項目 | 驗證方式與預期結果 | 完成 |
| :--- | :--- | :---: |
| 1. 本地伺服器啟動 | 網址列為 `http://localhost:...`，協定狀態顯示綠色「標準 HTTP 環境」 | [ ] |
| 2. URL Fragment 驗證 | Network 面板中 404 請求之 `Request URL` 不含 `#ignored-hash` | [ ] |
| 3. HTTP 標頭判讀 | 能正確讀出 `style.css?probe=ok` 回應之 `200` 狀態碼與 `text/css` MIME 類型 | [ ] |
| 4. DOM 節點追蹤 | 能於 Elements 展開 `#sandbox-list` 並於 Console 以 `$0` 讀出節點屬性 | [ ] |
| 5. 無障礙與標準檢查 | 僅用鍵盤 `Tab` / `Enter` 即可操作演練場所有按鈕與 `<details>` 折疊選單 | [ ] |

---

## 💡 延伸挑戰 (Bonus Challenge)

1. 開啟 DevTools **Network** 面板，將連線限速由 `No throttling` 切換為 `Slow 3G`，重新整理頁面並觀察 **Waterfall（瀑布流）** 中 `style.css` 與 `app.js` 的平行下載與解析時間。
2. 在無痕視窗開啟本演練場並執行 **Lighthouse** 檢測（勾選 Performance、Accessibility、Best Practices），記錄四項分數並閱讀報告內的具體建議項目。

---

## 🤖 AI 與 Antigravity 實戰練習

1. **閱讀與設定環境**：請接續閱讀本單元另一份手冊 [Lab 01B：Google Antigravity IDE 與 Web 客製化實務指南](./antigravity_web.md)，在你的練習資料夾建立第一份 `AGENTS.md`。
2. **用 Agent 解讀 DevTools 證據**：將 Network 面板擷取的 HTTP Request/Response Headers 貼給 Antigravity Agent，要求它逐一解釋 `Cache-Control`、`Content-Type` 與狀態碼含義，並親自對照 MDN 確認無幻覺。
3. **沙盒安全習慣**：練習請 Antigravity 啟動本機測試伺服器，觀察它何時在沙盒內自動執行、何時要求你人工授權核准。
