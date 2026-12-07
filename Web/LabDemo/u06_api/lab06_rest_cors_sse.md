# Lab 06：OpenAPI 契約、CORS 預檢、ETag 快取與 SSE 即時儀表板

> **課程名稱**：網頁程式設計 (Web Programming)
> **授課教師**：薛念林 教授（逢甲大學資訊工程學系）
> **實作專案**：Campus Course Enrollment & Live Announcements API
> **核心檔案**：[`openapi.yaml`](./openapi.yaml)｜[`server.mjs`](./server.mjs)｜[`demo/index.html`](./demo/index.html)｜[`demo/app.js`](./demo/app.js)

---

## 1. 實驗目標與核心能力 (Learning Objectives)

完成本實習後，你將能從「契約規格 ➔ 後端 HTTP 協定實作 ➔ 前端觀測除錯」完整打通現代前後端通訊機制：

1. **契約優先開發 (Contract-First)**：讀懂並擴充 `openapi.yaml` (OpenAPI 3.1)，將資源 URI、分頁參數、`ETag` 與 RFC 9457 `ProblemDetails` 定義為單一真相來源。
2. **REST 語意與冪等保護**：實測 `POST /api/enrollments` 的 `Idempotency-Key` 重播保護、衝堂與滿額 `409 Conflict`、`429 Too Many Requests` (`Retry-After`) 與冪等 `DELETE` (`204`)。
3. **CORS 預檢除錯診斷**：利用 Chrome DevTools Network 面板觀測 Simple Request 與 Preflight `OPTIONS` 的差異，並於 `--clinic-bug` 模式下診斷與修補真實 CORS 與 `Vary: Origin` 缺陷。
4. **HTTP 條件快取與分頁**：比較 Cursor 與 Offset 分頁，並實測 `ETag` 搭配 `If-None-Match` 命中 `304 Not Modified` 零本文回傳。
5. **SSE (`EventSource`) 即時通訊**：觀測 `text/event-stream` 原始訊框 (`id:`、`event:`、`data:`)、即時名額推播與 `Last-Event-ID` 斷線重連補發機制。

---

## 2. 專案檔案架構與雙模式啟動說明

本實驗所有檔案位於 `LabDemo/u06_api/`，完全**零第三方相依套件**（免 `npm install`）：

| 檔案路徑 | 核心職責 | 對應本章技術重點 |
| :--- | :--- | :--- |
| `openapi.yaml` | OpenAPI 3.1 前後端介面契約 | `paths`、`components.schemas`、RFC 9457 |
| `server.mjs` | 零相依 Node.js 原生 HTTP/SSE 伺服器 | CORS、`ETag` 304、限流 429、SSE 推播 |
| `demo/index.html` | 語意化 HTML5 互動觀測儀表板 | `<search>`、`aria-live`、鍵盤可及 `<pre>` |
| `demo/styles.css` | Teal 響應式樣式（`@layer`、`100dvh`） | `44px` 觸控區、`prefers-reduced-motion` |
| `demo/app.js` | 雙模式傳輸層（本機伺服器＋內建模擬器） | `fetch`、`AbortSignal.timeout`、`EventSource` |

### 兩種執行方式

1. **完整實戰模式（強烈建議，可於 DevTools 看到真實封包）**：
   於終端機執行下列指令啟動零相依 Node.js 伺服器（需 Node.js 18+）：

```bash
cd Web/LabDemo/u06_api
node server.mjs
```

   接著可選擇：
   - **同源測試**：瀏覽器開啟 `http://localhost:3060/`
   - **跨來源 CORS 實測（推薦！）**：另開一個終端機執行 `python3 -m http.server 8080`（位於 `demo/` 目錄），以瀏覽器開啟 `http://localhost:8080/`，即可觸發 `localhost:8080 ➔ localhost:3060` 真實跨來源 CORS 握手！

2. **免啟動快速預覽模式（GitHub Pages / 離線教室環境）**：
   直接透過瀏覽器開啟 `demo/index.html` 時，前端偵測不到 `:3060` 會自動切換至**瀏覽器內建互動模擬器**，同樣可完整操作 ETag 304、RFC 9457、CORS 追蹤與 SSE 事件流。

---

## 3. 分步驟實作與觀測指引 (Step-by-Step Guide)

### Step 1：閱讀 `openapi.yaml` 契約骨架

開啟 `openapi.yaml`，確認三大核心設計慣例：

```yaml
/api/courses:
  get:
    parameters:
      - name: mode
        in: query
        schema: { type: string, enum: [cursor, offset] }
      - name: If-None-Match
        in: header
        schema: { type: string }
    responses:
      '200':
        headers:
          ETag: { schema: { type: string } }
          Vary: { schema: { type: string } }
      '304':
        description: Not Modified
```

**檢核重點**：所有錯誤回應（`400`/`404`/`409`/`429`）一律採用 `application/problem+json` 並參照 `#/components/schemas/ProblemDetails`，避免每個端點各自發明不一致的錯誤欄位。

---

### Step 2：觀測 `ETag` 與 `304 Not Modified` 條件快取

1. 在儀表板「1. 課程目錄」按下 **查詢目錄 (200)**，記下頂部指標卡顯示的 `ETag`（例如 `"a8f3..."`）。
2. 立刻按下 **帶 If-None-Match 驗證 (304)**，觀察回應檢視器與 DevTools Network：
   - 狀態碼轉為 **`304 Not Modified`**，回應本文為空（0 bytes），大幅節省網路頻寬。
3. 任意加選或退選一門課（例如加選 `SE310`），再按一次 **帶 If-None-Match 驗證 (304)**：
   - 因為課程餘額改變，伺服器重新計算的 SHA-256 `ETag` 不同，立即回傳 **`200 OK`** 與最新資料！

`server.mjs` 核心驗證邏輯如下：

```javascript
const etag = computeEtag(serialized);
const ifNoneMatch = (req.headers['if-none-match'] || '').trim();
if (ifNoneMatch && ifNoneMatch === etag) {
  res.writeHead(304, { ...corsHeaders, ETag: etag });
  res.end();
  return;
}
```

> 💡 **跨來源陷阱提醒**：跨來源呼叫時，瀏覽器預設隱藏 `ETag` 回應標頭；伺服器**必須**送出 `Access-Control-Expose-Headers: ETag`，前端 JS 呼叫 `res.headers.get('etag')` 才讀得到值！

---

### Step 3：測試 RFC 9457 錯誤與 `Idempotency-Key` 冪等重試

1. **測試衝堂 `409 Conflict`**：學生 `D1234567` 預設已選 `CS301`（時段 `Tue-02-04`）。選擇 `CS302`（同時段）並送出加選，觀察回傳的 `application/problem+json`：

```json
{
  "type": "https://api.fcu.edu.tw/problems/schedule-conflict",
  "title": "Course Schedule Conflict",
  "status": 409,
  "detail": "CS302 (Tue-02-04) conflicts with CS301.",
  "instance": "/api/enrollments"
}
```

2. **測試 `Idempotency-Key` 防止重複送單**：
   - 選擇 `SE310`，按下 **🔑 產生冪等鍵**，接著**連續點擊兩次**「🚀 送出加選」。
   - 第一次建立 `enr-1001` 且餘額 `-1`；第二次雖然同為 `POST`，但因 `Idempotency-Key` 命中伺服器紀錄，回應 `replayed: true` 且**不會重複扣名額或誤報 409**！
3. **測試限流 `429 Too Many Requests`**：點擊 **⏱️ 模擬 429 限流**，觀察回應標頭中的 `Retry-After: 15` 與 `X-RateLimit-Remaining: 0`。

---

### Step 4：實測 CORS Preflight `OPTIONS` 與 `--clinic-bug` 除錯診斷

1. 若使用跨來源啟動（前端 `:8080` ➔ API `:3060`），開啟 DevTools ➔ **Network** 面板並勾選 **Preserve log**。
2. 送出一次 `POST /api/enrollments`，觀察 Network 清單中連續出現兩筆同名請求：
   - 第一筆為瀏覽器自動發出的 **`OPTIONS /api/enrollments` (`204 No Content`)**，因為請求同時帶有 `Content-Type: application/json` 與自訂標頭 `X-Client-Lab`。
   - 第二筆才是真正的 `POST /api/enrollments`。
3. **進入課堂除錯診所 (`--clinic-bug`)**：停止原本伺服器，改以下列指令啟動刻意埋入缺陷的版本：

```bash
node server.mjs --clinic-bug
```

   重新於 `:8080` 頁面點擊加選，觀察 Console 出現的 CORS 錯誤訊息，並比對 `OPTIONS` 回應標頭：
   - **缺陷 A**：`Access-Control-Allow-Headers` 遺漏 `X-Client-Lab` 與 `Idempotency-Key`，導致預檢失敗。
   - **缺陷 B**：回應遺漏 `Vary: Origin`，在多來源共享 CDN 環境下將引發跨來源快取汙染。

---

### Step 5：觀測 SSE (`EventSource`) 串流與 `Last-Event-ID` 補發

1. 在右側「4. 即時 SSE 事件串流」確認狀態為「已連線」。
2. 在「發布即時校園公告」輸入一則訊息並按下 **📢 推播**，同時觀察：
   - **即時事件流**立刻出現新公告卡片；
   - **原始 SSE Wire Format** 顯示標準純文字訊框：

```text
id: 2
event: announcement
data: {"title":"即時教學公告","message":"CS301 加開 5 名額"}
```

3. **驗證斷線補發 (`Last-Event-ID`)**：
   - 先按下 **⏹ 中斷** 關閉 SSE 連線。
   - 在左方加選或退選一門課（或在公告框推播一則訊息），此時事件已在伺服器寫入 `eventLog`。
   - 按下 **🔁 帶 Last-Event-ID 重連**，確認剛才斷線期間漏接的 `seat-update` 或 `announcement` 事件立即完整補發！

---

## 4. 驗證測試矩陣 (Verification Matrix)

| 測項編號 | 操作步驟 | 預期正確行為 |
| :---: | :--- | :--- |
| **T1 (ETag 304)** | 查詢目錄後立刻按「帶 If-None-Match 驗證」 | 回傳 `304 Not Modified` 且快取命中次數 `+1` |
| **T2 (快取失效)** | 加選 `SE310` 後再按「帶 If-None-Match 驗證」 | `ETag` 更新並回傳 `200 OK` 顯示最新餘額 |
| **T3 (RFC 9457)** | 加選衝堂課 `CS302` 與滿額課 `CS405` | 皆回傳 `409 Conflict` 與標準 `ProblemDetails` JSON |
| **T4 (冪等重試)** | 產生 `Idempotency-Key` 後連送兩次 `AI320` | 兩次皆回傳 `201`，第二次 `replayed: true` 不重複扣額 |
| **T5 (CORS 診所)** | 啟動 `node server.mjs --clinic-bug` 跨來源加選 | DevTools 捕捉到預檢遭拒，能指出缺少的標頭並修正 |
| **T6 (SSE 補發)** | 中斷 SSE ➔ 推播公告 ➔ 帶 `Last-Event-ID` 重連 | 漏接事件立即補齊且 `Last-Event-ID` 單調遞增 |

---

## 5. 延伸挑戰任務 (Bonus Challenges)

1. **擴充 `PUT /api/courses/{code}/capacity` 管理端點**：先在 `openapi.yaml` 補上契約（含 `400` 與 `404` RFC 9457 錯誤），再於 `server.mjs` 實作調整名額並透過 SSE 廣播 `seat-update`。
2. **弱驗證器 (`W/"..."`) 與 `Last-Modified` 並存實驗**：為 `/api/courses` 補上 `Last-Modified` 標頭，實測同時攜帶 `If-None-Match` 與 `If-Modified-Since` 時，HTTP 規範為何規定 `If-None-Match` 優先權較高。
3. **比較 LLM Token 串流實作**：新增 `GET /api/ai-stream` SSE 端點，每 120ms 逐詞推播 `event: token` 並在結尾送出 `event: done`，於前端實現 AI 助理打字機效果。

---

## 6. 評分檢核標準 (Rubric)

| 評分項目 | 權重 | 滿分達成條件 |
| :--- | :---: | :--- |
| **OpenAPI 3.1 契約完整度** | 25% | Schema、狀態碼、分頁參數與 RFC 9457 錯誤格式皆一致無缺漏 |
| **CORS 與快取除錯能力** | 25% | 能於 DevTools 正確判讀 `OPTIONS` 預檢、`Vary: Origin` 與 `ETag` 304 |
| **冪等性與錯誤處理實作** | 25% | 正確運作 `Idempotency-Key`、`409` / `429` (`Retry-After`) 與 `204` |
| **SSE 串流與安全 DOM 整合** | 25% | 事件推送與 `Last-Event-ID` 補發無誤，前端零不安全 `innerHTML` |

---

## 🤖 7. AI 與 Antigravity 實戰練習（Spec-Driven 契約驅動開發）

在業界前後端協作中，最容易讓 AI「自由發揮失控」的原因就是**沒有先定好介面契約**。本練習示範如何以 `openapi.yaml` 作為「契約護欄」，驅動 Google Antigravity 產出完全一致的程式與測試：

### 練習 A：先定契約，再授權 AI 生成 Client 與自動化契約測試

1. 在專案根目錄建立 `.agents/rules/api-contract.md` 規則檔，鎖定以下紅線：
   - 所有新增端點必須先更新 `openapi.yaml`，再修改 `server.mjs` 與前端。
   - 所有 4xx / 5xx 錯誤一律回傳 `application/problem+json` (RFC 9457)。
   - 跨來源 API 嚴禁將 `Access-Control-Allow-Origin: *` 與 `Access-Control-Allow-Credentials: true` 併用；動態回傳 `Origin` 時必加 `Vary: Origin`。
2. 對 Antigravity 下達 Spec-Driven 指令：

```text
請嚴格依據 Web/LabDemo/u06_api/openapi.yaml：
1. 新增一支零相依 Node.js 契約驗證腳本 verify_contract.mjs
2. 自動測試 GET /api/courses (200 與 ETag 304)、
   POST /api/enrollments (201 冪等重播、409 衝堂 RFC 9457)
   與 DELETE /api/enrollments/:id (204)。
3. 不得修改 openapi.yaml 既有欄位名稱。
```

### 練習 B：請 AI 協同診斷 `--clinic-bug` 的 CORS 錯誤

1. 啟動 `node server.mjs --clinic-bug`，從 `:8080` 觸發加選失敗後，將 Chrome DevTools Console 的錯誤訊息與 `OPTIONS` 回應標頭貼給 Antigravity。
2. 要求 Antigravity 回答三個問題並人工覆核：
   - 為何 `curl` 在終端機送出相同 `POST` 會成功，瀏覽器卻阻擋？（確認 AI 正確指出 CORS 是**瀏覽器**執行的安全邊界）
   - 為什麼不能把前端改成 `mode: 'no-cors'` 當成解法？（`no-cors` 禁止 `application/json` 與自訂標頭，且回應為無法讀取的 opaque response）
   - 若多網域共存且前端經由 CDN 快取，為何必須同時補上 `Vary: Origin`？
