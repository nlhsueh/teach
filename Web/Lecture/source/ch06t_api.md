# 第 6 章：Web API、前後端契約設計與即時通訊

> **課程名稱**：網頁程式設計 (Web Programming)
> **授課教師**：薛念林 教授（逢甲大學資訊工程學系）
> **章節主題**：Web APIs, Contracts & Real-Time Communication
> **搭配實習**：[Lab 06：OpenAPI 契約、CORS、ETag 快取與 SSE 即時儀表板](../../LabDemo/u06_api/lab06_rest_cors_sse.md)

---

## 本章學習目標 (Learning Objectives)

閱讀完本章講義並完成對應實習後，學習者應具備以下前後端通訊與系統介面工程能力：

1. 掌握 **RESTful API** 資源導向 URI 設計原則、HTTP 方法之安全性 (Safety) 與冪等性 (Idempotency) 矩陣、語意化狀態碼與 **RFC 9457 Problem Details** 標準錯誤格式。
2. 理解**契約優先開發 (Contract-First)** 的團隊協作價值，能撰寫並閱讀 **OpenAPI 3.1** (`openapi.yaml`) 規格，實踐 Spec-Driven AI 開發與前後端並行交付。
3. 深入剖析瀏覽器**同源政策 (SOP)** 與 **CORS** 完整握手流程（Simple Request vs. Preflight `OPTIONS`、Credentials 憑證陷阱與 `Vary: Origin`），並理解為何 CORS 必須由伺服器端（或代理層）治理。
4. 能運用 `Cache-Control`、`ETag` / `If-None-Match` (`304 Not Modified`) 設計高效率快取策略，權衡 **Offset vs. Cursor 分頁**效能差異，並設計具 `429` / `Retry-After` 的限流保護。
5. 系統化比較 **REST、GraphQL、Short/Long Polling、SSE (Server-Sent Events) 與 WebSocket** 的底層協定與適用情境，並理解現代 AI LLM 串流輸出為何廣泛採用 SSE。

---

## 6.1 RESTful API 設計原則與工程慣例

### 6.1.1 REST 架構約束與資源導向 URI

**REST (Representational State Transfer)** 由 Roy Fielding 於 2000 年博士論文提出，並非特定函式庫或套件，而是一套充分利用 HTTP 既有協定的分散式軟體架構風格，包含核心約束：

- **無狀態 (Stateless)**：伺服器不在記憶體保存個別用戶端的會話上下文，每個請求皆須攜帶完整驗證與狀態資訊，利於水平擴展。
- **統一介面 (Uniform Interface)**：所有資源透過統一 URI 識別，並以標準 HTTP 方法操作資源表述 (Representation，通常為 JSON)。
- **可快取性 (Cacheable)**：回應明確標示快取指令（如 `Cache-Control`、`ETag`），讓瀏覽器與 CDN 減少重複運算。
- **分層系統 (Layered System)**：用戶端不需感知請求是否經過負載平衡器、API Gateway 或快取代理。

在 URI 設計上，**路徑應為代表資源集合的複數名詞，動作語意則交由 HTTP 方法表達**：

| 設計構面 | ❌ 反模式 (RPC 風格動詞路徑) | ✅ 標準 RESTful 資源導向設計 |
| :--- | :--- | :--- |
| **查詢集合** | `GET /api/getAllCourses` | `GET /api/courses?dept=IECS&limit=10` |
| **查詢單筆** | `POST /api/courseDetail` | `GET /api/courses/CS301` |
| **新增資源** | `POST /api/createEnrollment` | `POST /api/enrollments` |
| **刪除資源** | `GET /api/deleteEnrollment?id=5` | `DELETE /api/enrollments/enr-1001` |
| **子資源關聯** | `GET /api/getStudentCourses?sid=1` | `GET /api/students/D1234567/enrollments` |

### 6.1.2 HTTP 方法：安全性 (Safety) 與冪等性 (Idempotency)

網路連線天生不可靠——行動網路切換或逾時重試經常導致同一個 HTTP 請求被發送兩次。因此區分方法的**安全性**（不改變伺服器狀態）與**冪等性**（執行 1 次與執行 N 次對伺服器產生的最終狀態相同）至關重要：

| HTTP 方法 | 語意用途 | 安全性 (Safe) | 冪等性 (Idempotent) | 可快取 | 實務工程注意 |
| :--- | :--- | :---: | :---: | :---: | :--- |
| **`GET`** | 讀取資源 | ✅ 是 | ✅ 是 | ✅ 是 | 嚴禁以 `GET` 執行刪除或扣款等副作用 |
| **`HEAD`** | 僅讀取標頭 | ✅ 是 | ✅ 是 | ✅ 是 | 檢查檔案大小、`ETag` 或資源存活 |
| **`PUT`** | 完整替換資源 | ❌ 否 | ✅ 是 | ❌ 否 | 重送相同完整物件結果一致 |
| **`DELETE`** | 移除資源 | ❌ 否 | ✅ 是 | ❌ 否 | 第二次刪除回 `404` 或 `204`，資源狀態皆為「不存在」 |
| **`POST`** | 建立資源／觸發處理 | ❌ 否 | ❌ 否 | ⚠️ 少見 | 連續送兩次會建立兩筆；需加 **`Idempotency-Key`** 防重送 |
| **`PATCH`** | 部分更新欄位 | ❌ 否 | ⚠️ 視實作 | ❌ 否 | `{ "credits": 3 }` 冪等；`{ "delta": +1 }` 非冪等 |

> 💡 **實務防重送黃金模式 (`Idempotency-Key`)**：對於建立訂單、扣款或加選課程的 `POST` 請求，用戶端應於初次點擊時產生 UUID 放入 `Idempotency-Key` 標頭。若因逾時重試，伺服器偵測到相同金鑰時直接回傳原始結果而不重複執行寫入。

### 6.1.3 語意化狀態碼與 RFC 9457 Problem Details

切忌「所有 API 都回傳 `200 OK`，再把錯誤藏在 `{ "code": -1 }` 裡」，這會讓瀏覽器快取、監控工具與 API Gateway 無法正確判斷請求成敗。常用狀態碼分工如下：

- **2xx 成功**：`200 OK`（讀取／更新成功）、`201 Created`（建立成功，附 `Location` 標頭）、`204 No Content`（刪除成功且無回應本文）。
- **3xx 重導向與快取**：`304 Not Modified`（驗證快取命中，不重傳本文）。
- **4xx 用戶端錯誤**：`400 Bad Request`（格式驗證失敗）、`401 Unauthorized`（未登入／憑證無效）、`403 Forbidden`（已登入但權限不足）、`404 Not Found`（資源不存在）、`409 Conflict`（領域狀態衝突，如選課衝堂或名額已滿）、`422 Unprocessable Content`（語法正確但語意驗證失敗）、`429 Too Many Requests`（超出限流配額）。
- **5xx 伺服器錯誤**：`500 Internal Server Error`（未預期異常）、`502 Bad Gateway`（上游服務失敗）、`503 Service Unavailable`（維護或過載）。

為了讓所有錯誤回應擁有一致的機器可讀結構，IETF 制定了 **RFC 9457 (Problem Details for HTTP APIs)**（取代舊版 RFC 7807），規定 `Content-Type: application/problem+json` 並包含五大標準欄位：

```json
{
  "type": "https://api.fcu.edu.tw/problems/schedule-conflict",
  "title": "Course Schedule Conflict",
  "status": 409,
  "detail": "CS302 (Tue-02-04) conflicts with CS301.",
  "instance": "/api/enrollments"
}
```

### 6.1.4 API 版本控制與演進紀律

API 一旦對外公開就無法強制所有用戶端瞬間升級。常見版本策略包含：

1. **URI 路徑版本（最常見、最直覺）**：`/api/v1/courses` ➔ `/api/v2/courses`，易於路由與日誌觀測。
2. **標頭／媒體型別協商**：`Accept: application/vnd.fcu.v2+json`，維持 URI 純淨但除錯成本較高。
3. **非破壞性演進優先**：僅在移除欄位、改變欄位型別或更改語意時才升級主版本；新增可選欄位皆屬向後相容。日期時間一律採用 **ISO 8601 UTC**（如 `2026-09-01T01:30:00Z`），避免跨時區解析災難。

---

## 6.2 契約優先開發 (Contract-First) 與 OpenAPI 3.1

### 6.2.1 為什麼需要「契約優先」？

傳統「先寫後端再補文件 (Code-First)」常造成三大團隊瓶頸：前端被迫苦等後端開發完畢才能串接、欄位命名隨手更改導致整合日爆雷、文件永遠落後程式碼三個版本。

**契約優先開發 (Contract-First)** 將流程反轉為：**共同定案 `openapi.yaml` ➔ 前後端並行開發 ➔ 自動化契約驗證**：

1. **前端團隊**：直接依據 `openapi.yaml` 啟動 Mock Server 與產生 TypeScript 型別，不需等待後端完工。
2. **後端團隊**：將 `openapi.yaml` 作為驗收規格（如 Ch07 的 Express / FastAPI 雙後端共享同一份契約）。
3. **測試與維運團隊**：自動生成互動文件（Swagger UI / Redoc）與 API 邊界測試。

### 6.2.2 OpenAPI 3.1 規格核心解剖

OpenAPI 3.1 全面對齊 **JSON Schema Draft 2020-12**（例如支援 `type: [string, 'null']` 與 `examples` 陣列）。一份精簡且完整的 `openapi.yaml` 包含四個關鍵區塊：

```yaml
openapi: 3.1.0
info:
  title: Campus Course Enrollment API
  version: 1.0.0
paths:
  /api/enrollments:
    post:
      operationId: createEnrollment
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/EnrollmentRequest'
      responses:
        '201':
          description: Enrollment created
        '409':
          $ref: '#/components/responses/ProblemConflict'
components:
  schemas:
    EnrollmentRequest:
      type: object
      required: [studentId, courseCode]
      properties:
        studentId: { type: string, pattern: '^[A-Z]\d{7}$' }
        courseCode: { type: string }
```

### 6.2.3 AI 時代的 Spec-Driven 開發閉環

在 Google Antigravity 與現代 AI 輔助開發中，**`openapi.yaml` 是最精準的工程提示詞**：先由架構師與團隊人工審核通過 `openapi.yaml`，再授權 AI 依契約一次生成 Mock 伺服器、前端 API Client 封裝、表單驗證規則與契約測試腳本。如此既能享受 AI 的極速產出，又能透過機器可驗證的 Schema 徹底防止幻覺與欄位漂移。

---

### 概念核對問答 (CCQ 1)

在選課系統 API 中，使用者點擊「加選」送出 `POST /api/enrollments`，但因校園網路瞬斷而未收到回應。若系統要防止用戶端重試造成重複扣名額，並以標準格式回報衝堂錯誤，下列哪一項設計最符合 REST 與現代 HTTP 規範？

- **A.** 改以 `GET` 傳遞學號與課號進行加選，並於衝堂時一律回傳 `200 OK` 搭配 `{ "error": true }` 欄位提示前端。
- **B.** 要求 `POST` 攜帶 `Idempotency-Key` 標頭確保重試安全，衝堂時回傳 `409 Conflict` 與 RFC 9457 `application/problem+json`。
- **C.** 仰賴 `POST` 本身具備的天然冪等性直接重送，衝堂時回傳 `500 Internal Server Error` 要求用戶端重新整理頁面。
- **D.** 將選課狀態寫入網址查詢字串交給 `PATCH` 處理，衝堂時回傳 `404 Not Found` 並於標頭附帶自訂錯誤代碼。

---

## 6.3 瀏覽器同源政策 (SOP) 與 CORS 深入解析

### 6.3.1 同源政策 (Same-Origin Policy, SOP) 與 Origin 三元組

**同源政策 (SOP)** 是瀏覽器最核心的資安隔離邊界：防止惡意網站 (`https://evil.example`) 利用使用者瀏覽器內既有的登入 Cookie，暗中讀取銀行或選課網站 (`https://portal.fcu.edu.tw`) 的私密 API 資料。

兩個 URL 是否「同源」，嚴格取決於三元組 **`(scheme, host, port)`** 是否完全一致（基準：`https://api.fcu.edu.tw:443/v1`）：

| 比較目標 URL | 與基準是否同源？ | 判定原因 |
| :--- | :---: | :--- |
| `https://api.fcu.edu.tw/v2/courses` | ✅ 同源 | 協定 `https`、主機與預設埠 `443` 皆相同 |
| `http://api.fcu.edu.tw/v1` | ❌ 跨來源 | 協定不同 (`http` vs `https`) |
| `https://portal.fcu.edu.tw/v1` | ❌ 跨來源 | 子網域主機不同 (`portal` vs `api`) |
| `https://api.fcu.edu.tw:3060/v1` | ❌ 跨來源 | 連接埠不同 (`3060` vs `443`) |

> ⚠️ **關鍵觀念**：SOP 與 CORS 是**瀏覽器**執行的安全機制，因此使用 `curl`、Postman 或後端程式直接呼叫 API 不會遇到 CORS 錯誤——這也是新手常困惑「為什麼 `curl` 可以、網頁不行」的根本原因。

### 6.3.2 Simple Request vs. Preflight `OPTIONS` 預檢流程

**CORS (Cross-Origin Resource Sharing)** 是伺服器透過 HTTP 回應標頭，向瀏覽器明確授權「允許哪些跨來源讀取回應」的標準協定。瀏覽器將跨來源請求分為兩類：

1. **簡單請求 (Simple Request)**：必須同時滿足——方法僅為 `GET`/`HEAD`/`POST`、無自訂請求標頭、且 `Content-Type` 僅限 `text/plain`、`application/x-www-form-urlencoded` 或 `multipart/form-data`。瀏覽器會直接送出主請求，再檢查回應是否帶有合法的 `Access-Control-Allow-Origin`。
2. **預檢請求 (Preflighted Request)**：只要出現下列**任一條件**，瀏覽器就會先自動送出一筆 **`OPTIONS`** 預檢請求詢問伺服器許可：
   - 使用 `PUT`、`PATCH`、`DELETE` 等方法。
   - `Content-Type` 為 `application/json`（幾乎所有現代 REST API 寫入皆會觸發！）。
   - 攜帶 `Authorization`、`Idempotency-Key`、`X-Client-Lab` 等非安全清單自訂標頭。

完整的 Preflight 握手流程如下：

1. **瀏覽器發送 `OPTIONS`**：攜帶 `Origin`、`Access-Control-Request-Method: POST` 與 `Access-Control-Request-Headers: content-type, x-client-lab`。
2. **伺服器核准 (`204 No Content`)**：回傳 `Access-Control-Allow-Origin`、`Access-Control-Allow-Methods`、`Access-Control-Allow-Headers` 與快取預檢結果的 `Access-Control-Max-Age: 600`。
3. **瀏覽器執行主請求**：預檢通過後才真正發出 `POST`；若伺服器需讓前端 JS 讀取 `ETag`、`Location` 或 `Retry-After`，還必須設定 `Access-Control-Expose-Headers`。

### 6.3.3 經典工程地雷：Credentials 憑證與 `Vary: Origin`

當跨來源請求需要攜帶 Cookie 或憑證（`fetch(url, { credentials: 'include' })`）時，規範實施嚴格保護：

- ❌ **禁止萬用字元**：當 `Access-Control-Allow-Credentials: true` 時，伺服器**嚴禁**回傳 `Access-Control-Allow-Origin: *`，瀏覽器會直接阻擋並報錯。
- ✅ **正確做法**：伺服器以**白名單**驗證 `req.headers.origin` 後，回傳**精確單一來源**（如 `Access-Control-Allow-Origin: https://portal.fcu.edu.tw`），並**務必加上 `Vary: Origin`**，避免 CDN 或共享快取將 A 網域的授權標頭誤發給 B 網域。
- **解方永遠在伺服器或反向代理**：修改前端 `fetch()` 加入 `mode: 'no-cors'` 只會拿到無法讀取內容的 opaque 回應，絕非解方；正式環境應於後端白名單設定 CORS，或透過 Nginx / Vite Dev Proxy 將前後端收攏於同源。

---

## 6.4 HTTP 快取控制、分頁策略與限流治理

### 6.4.1 新鮮度快取 (`Cache-Control`) 與驗證快取 (`ETag` / `304`)

HTTP 快取分為兩大層次，能大幅降低後端資料庫負載與網路延遲：

1. **新鮮度模型 (`Cache-Control`)**：在有效期內直接命中本地快取，**完全不發出網路請求**。

| 指令 | 意義與適用情境 |
| :--- | :--- |
| `public, max-age=31536000, immutable` | 帶內容雜湊檔名的靜態資源（如 `app.9f3a.js`），長期快取 |
| `public, max-age=5, must-revalidate` | 短期快取 5 秒，過期後必須向源站驗證 |
| `no-cache` | **並非不快取！**而是每次使用快取前必須先向伺服器驗證 `ETag` |
| `no-store` | 徹底禁止任何瀏覽器與代理儲存（適用於密碼、銀行明細、個人隱私） |
| `private` | 僅允許使用者個人瀏覽器快取，禁止共享 CDN 儲存 |
| `stale-while-revalidate=60` | 過期後 60 秒內先秒回舊快取，同時於背景非同步更新 |

2. **驗證模型 (`ETag` + `If-None-Match` ➔ `304 Not Modified`)**：
   - 第一次請求 `GET /api/courses` 時，伺服器對回應內容計算雜湊摘要，隨 `200 OK` 回傳 `ETag: "8b91e4a2"`（另有弱驗證器 `W/"..."` 表示語意等價但不要求位元完全一致）。
   - 快取過期後，用戶端再次請求並附上 **`If-None-Match: "8b91e4a2"`**。
   - 若資料未變，伺服器回傳 **`304 Not Modified`** 且**不傳送 JSON 本文**，用戶端直接沿用快取；若資料已變更（例如有人加選課程），伺服器回傳最新 `200 OK` 與新 `ETag`。
   - 相較於時間戳驗證（`Last-Modified` / `If-Modified-Since` 僅精確至秒），`ETag` 依據內容摘要判斷，精準度遠高於秒級時間戳，且規範明定兩者並存時以 `If-None-Match` 優先。

### 6.4.2 分頁策略：Offset Pagination vs. Cursor (Keyset) Pagination

當資源集合高達數十萬筆時，API 絕不可一次回傳全部資料，必須實作分頁：

| 比較構面 | Offset 分頁 (`?page=500&limit=20`) | Cursor / Keyset 分頁 (`?cursor=CS301&limit=20`) |
| :--- | :--- | :--- |
| **資料庫查詢模式** | `LIMIT 20 OFFSET 9980` | `WHERE code > 'CS301' ORDER BY code LIMIT 20` |
| **深頁效能複雜度** | 隨頁碼線性惡化 `O(Offset + Limit)` | 搭配 B-Tree 索引恆定 `O(log N + Limit)` |
| **即時異動穩定性** | ❌ 易發生**重複列或漏列 (Page Drift)** | ✅ 以游標定位，資料插入刪除不漂移 |
| **任意跳頁支援** | ✅ 支援直接跳至第 12 頁 | ❌ 僅適合「下一頁／無限捲動」 |
| **適用場景** | 後台管理報表、頁數少之靜態目錄 | 社群動態牆、課程即時清單、大型日誌流 |

### 6.4.3 限流治理 (Rate Limiting)

為防禦惡意爬蟲、暴力破解與單一用戶端耗盡系統資源，API Gateway 或應用伺服器須實施限流（常見演算法包含 **Token Bucket 令牌桶**允許適度突發流量，以及 **Sliding Window 滑動視窗**避免固定視窗邊界雙倍尖峰）。超額時應回傳：

- HTTP 狀態碼 **`429 Too Many Requests`**
- 標準待機標頭 **`Retry-After: 15`**（秒數或 HTTP 日期）
- 配額提示標頭（如 `X-RateLimit-Limit`、`X-RateLimit-Remaining`）與 RFC 9457 錯誤本文。

---

## 6.5 超越 REST：GraphQL 與即時通訊協定光譜

### 6.5.1 GraphQL：由用戶端宣告所需資料形狀

當前端畫面（特別是行動裝置 App）需要同時組合多層關聯資源時，傳統 REST 容易面臨兩大痛點：
- **過度擷取 (Over-fetching)**：只需課程名稱與餘額，API 卻回傳 30 個用不到的欄位浪費行動流量。
- **擷取不足 (Under-fetching)**：載入首頁需先呼叫 `/students/me`，再逐一呼叫 `/enrollments` 與 `/courses/{id}`，造成多次網路往返 (Round-Trips)。

**GraphQL** 透過強型別 Schema 與單一端點（通常為 `POST /graphql`），讓用戶端精準指定欄位：

```graphql
query CourseCard {
  student(id: "D1234567") {
    name
    enrollments { course { code title seatsLeft } }
  }
}
```

**工程權衡（為何 GraphQL 不是銀彈？）**：
1. 由於多數請求改走 `POST /graphql`，失去了 REST 原生的 HTTP URL 快取與 CDN `ETag` 優勢（須額外導入 Persisted Queries）。
2. 巢狀 Resolver 極易引發資料庫 **N+1 查詢問題**，必須搭配批次載入器 (**DataLoader**)。
3. 須額外限制查詢深度與複雜度，防範惡意深層遞迴查詢導致伺服器 DoS。

### 6.5.2 即時通訊協定光譜：Polling、SSE 與 WebSocket

傳統 HTTP 採「用戶端主動詢問、伺服器被動回應」模式；當系統需要伺服器主動推播即時狀態時，主要有四種技術光譜：

| 協定 / 模式 | 通訊方向 | 底層連線 | 重連與補發 | 防火牆／代理相容 | 典型應用場景 |
| :--- | :---: | :--- | :--- | :---: | :--- |
| **Short Polling** | 單向拉取 | 定時發 HTTP | 自行重試 | ✅ 最高 | 低頻狀態檢查（每 30 秒） |
| **Long Polling** | 準推播 | 掛起 HTTP 等回應 | 回應後再開新請求 | ✅ 高 | 舊系統相容通知 |
| **SSE (`EventSource`)** | **伺服器 ➔ 瀏覽器單向** | 標準 HTTP 長連線 | ✅ **內建 `Last-Event-ID`** | ✅ 極佳（相容 HTTP/2） | **AI LLM 串流**、即時公告、股價與儀表板 |
| **WebSocket (`wss://`)** | **全雙工雙向** | HTTP `101` 升級獨立 TCP | ❌ 需自行實作心跳重連 | ⚠️ 需代理特別支援 | 多人聊天室、協作白板、線上即時遊戲 |

### 6.5.3 SSE (`EventSource`) 協定細節與 AI 時代角色

**SSE (Server-Sent Events)** 並非神秘新協定，而是單純回應 `Content-Type: text/event-stream` 的長效 HTTP 串流。每筆事件以空白行 `\n\n` 分隔，支援 `id:`、`event:`、`data:` 與 `retry:` 欄位：

```text
retry: 3000

id: 42
event: seat-update
data: {"courseCode":"CS301","seatsLeft":2}
```

瀏覽器原生 `EventSource` 物件在斷線時會自動等待 `retry` 毫秒重連，並自動於請求標頭帶上 **`Last-Event-ID: 42`**，讓後端精準補發漏接事件。現代 **ChatGPT / Gemini 等生成式 AI 服務的逐字打字機輸出**，絕大多數皆採用 SSE（或基於 `fetch` 讀取 SSE `ReadableStream`）——因為 AI 生成本質上是「一次提問 ➔ 伺服器單向持續推送文字 Token」，使用 SSE 既能無痛穿透企業防火牆與負載平衡器，又省去維護雙向 WebSocket 狀態機的複雜度。

### 6.5.4 WebSocket (`101 Switching Protocols`) 與工程選型指南

當應用確實需要高頻率、低延遲的**雙向同時收發**（如每秒數十次座標同步的線上遊戲或多人共編）或二進位訊框傳輸時，應選用 **WebSocket**：用戶端先發送含 `Upgrade: websocket` 的 HTTP 請求，伺服器回應 **`101 Switching Protocols`** 後即切換為全雙工 TCP 通道。

**實務架構選型決策原則**：
- 標準 CRUD、公開可快取資源、跨團隊公開 API ➔ 首選 **REST + OpenAPI 3.1**。
- 多終端（Web / iOS / Android）複雜關聯聚合視圖 ➔ 評估 **GraphQL**（搭配 DataLoader）。
- 伺服器單向即時推播、AI Token 串流、進度條／監控看板 ➔ 首選 **SSE**。
- 高頻雙向即時互動、聊天室、協作與二進位遊戲狀態 ➔ 首選 **WebSocket**。

---

### 概念核對問答 (CCQ 2)

前端頁面位於 `https://portal.fcu.edu.tw`，呼叫跨來源 API `https://api.fcu.edu.tw/api/enrollments`（含 `Content-Type: application/json`、`X-Client-Lab` 與 `credentials: 'include'`）時遭瀏覽器阻擋。下列哪一組伺服器端設定與診斷完全正確？

- **A.** 在前端 `fetch()` 加入 `mode: 'no-cors'` 繞過預檢，並在伺服器端回傳 `Access-Control-Allow-Origin: *` 允許全部跨來源請求。
- **B.** 由伺服器核准 `OPTIONS` 預檢並白名單回傳精確 `Origin`、`Access-Control-Allow-Credentials: true`、允許標頭與 `Vary: Origin`。
- **C.** 僅需在伺服器端回應 `Access-Control-Allow-Origin: *` 搭配 `Access-Control-Allow-Credentials: true`，即可免除 `OPTIONS` 預檢。
- **D.** 在前端刪除 `Origin` 請求標頭避免觸發同源政策，並於伺服器回傳 `304 Not Modified` 強制瀏覽器沿用上次快取結果。

---

## 6.6 課堂除錯診所、參考解答與課後作業

### 課堂雙人除錯練習：CORS & Cache Clinic

請兩人一組診斷以下三個真實上線常見的 API 故障現象，指出根因與精準修補方式：

1. **故障一（`curl` 正常但瀏覽器送出 `POST` 失敗）**：前端送出 `POST /api/enrollments`（含 `X-Client-Lab: u06`），伺服器回應 `Access-Control-Allow-Headers: Content-Type`，結果瀏覽器直接中止主請求。
2. **故障二（CDN 上線後跨站隨機爆發 CORS 錯誤）**：後端動態回傳 `Access-Control-Allow-Origin: <req.origin>`，但遺漏 `Vary` 標頭，導致網域 B 的使用者收到網域 A 的快取回應。
3. **故障三（前端永遠讀不到 `ETag`、`304` 命中率為 0%）**：跨來源 `GET /api/courses` 在 DevTools Network 裡明明看得到 `ETag` 標頭，但前端 JS 呼叫 `res.headers.get('etag')` 永遠回傳 `null`。

### 參考解答與詳細解析

1. **CCQ 1 正解：B**
   - `GET` 屬安全唯讀方法，絕不可執行加選等寫入副作用（排除 A）；`POST` 天生非冪等，無法靠重送避免重複扣額，且商業邏輯衝堂屬用戶端狀態衝突而非伺服器 `500` 崩潰（排除 C）；`404` 代表查無資源而非衝堂（排除 D）。唯獨 B 以 `Idempotency-Key` 賦予 `POST` 重試冪等保護，並以 `409 Conflict` 搭配 RFC 9457 標準格式回報衝堂。
2. **CCQ 2 正解：B**
   - `mode: 'no-cors'` 無法傳送 `application/json` 且回應不可讀（排除 A）；帶憑證請求嚴禁 `Access-Control-Allow-Origin: *`（排除 C）；`Origin` 屬瀏覽器保護的 Forbidden Header，前端 JS 無法刪除或偽造（排除 D）。正確作法是由伺服器處理 `OPTIONS` 預檢、白名單回傳精確 `Origin`、設定 `Access-Control-Allow-Credentials: true`、列出允許標頭並附上 `Vary: Origin`。
3. **CORS & Cache Clinic 診斷解答**
   - **故障一**：`X-Client-Lab` 觸發了 Preflight `OPTIONS`，但伺服器未將其納入 `Access-Control-Allow-Headers` ➔ 後端補上 `X-Client-Lab` 並正確回應 `OPTIONS 204`。
   - **故障二**：共享快取未依 `Origin` 分桶造成快取汙染 ➔ 後端動態回傳 `Access-Control-Allow-Origin` 時必加 `Vary: Origin`。
   - **故障三**：`ETag` 不在 CORS 預設安全公開標頭清單中 ➔ 後端須補上 `Access-Control-Expose-Headers: ETag`，瀏覽器才會開放給前端 JS 讀取。

### 課後延伸作業 (Exercise 06)

1. **OpenAPI 3.1 選課契約設計**：參考 `LabDemo/u06_api/openapi.yaml`，為「線上選課系統」新增「退選紀錄查詢 (`GET /api/enrollments/history`)」與「課程候補排隊 (`POST /api/waitlist`)」兩條端點，須完整定義 Cursor 分頁參數、`409 Conflict` (RFC 9457) 與 `429 Too Many Requests` (`Retry-After`) 回應。
2. **即時通訊架構選型分析報告**：以表格與文字論證比較 Short Polling、SSE 與 WebSocket 在「(a) 股票即時報價與漲跌幅推播」、「(b) 500 人同時在線聊天室」、「(c) 生成式 AI 逐字串流回應」三種情境下的最佳技術選型、連線成本與容錯設計。
3. **Lab 06 實測與驗證**：完成 [Lab 06 實習手冊](../../LabDemo/u06_api/lab06_rest_cors_sse.md) 的 T1–T6 全數測項，並撰寫一段簡短除錯心得記錄 `--clinic-bug` 實測中於 Chrome DevTools 觀察到的 `OPTIONS` 預檢標頭變化。
