---
marp: true
theme: web-theme
_class: lead
paginate: true
html: true
header: '網頁程式設計 (Web) | Ch06 Web API'
footer: '[nlh·teach](https://nlhsueh.github.io/teach/) · [網頁程式設計 (Web)](../../index.html) <span class="footer-nav-group"><a class="footer-ch-nav" href="slide05t_framework.html" title="上一章：Ch05 前端框架" aria-label="上一章：Ch05 前端框架">‹</a><a class="footer-ch-nav" href="slide07t_backend.html" title="下一章：Ch07 後端架構" aria-label="下一章：Ch07 後端架構">›</a></span>'
---

# Ch06 Web API、前後端契約設計與即時通訊
### Web APIs, Contracts & Real-Time Communication

薛念林 教授 (Professor Nien-Lin Hsueh)
逢甲大學資訊工程學系 · Department of Information Engineering and Computer Science, Feng Chia University

> 本章建立現代全端系統的「介面通訊工程」核心素養：從 RESTful 資源模型、HTTP 冪等性與 RFC 9457 錯誤規範出發，導入 OpenAPI 3.1 契約優先開發，深入剖析瀏覽器同源政策與 CORS 預檢握手、ETag 條件快取與分頁限流，並系統比較 GraphQL、SSE 與 WebSocket 的實戰選型。

<!--
本章為「網頁程式設計」課程第六章，扮演連結前端框架（Ch05）與後端服務實作（Ch07）的核心橋樑。現代前後端分離架構的成敗關鍵往往不在單一語言的語法細節，而在跨網路邊界的介面契約品質、HTTP 協定語意正確性、快取與分頁效能治理，以及即時資料推送的協定選擇。本章對齊 IETF HTTP Semantics (RFC 9110)、RFC 9457 Problem Details、OpenAPI 3.1 (JSON Schema 2020-12) 與 WHATWG Fetch / EventSource 標準，並以「逢甲校園選課與即時公告系統」貫穿全章範例與 Lab 06 實作。
-->

---
<!-- _class: outline-slide -->
<!-- header: '本章重點導讀' -->

## 本章重點導讀 (Chapter Outline)

<div class="card-deck">
<div class="two-columns">
<div class="card">

### API 設計、契約與跨來源安全

- [**6.1 RESTful API 設計原則**](#3)：資源導向 URI、HTTP 安全性與冪等性矩陣、語意狀態碼、RFC 9457 與版本演進
- [**6.2 契約優先開發與 OpenAPI 3.1**](#7)：前後端解耦、`openapi.yaml` 結構解剖與 Spec-Driven AI 開發流程
- [**6.3 同源政策 (SOP) 與 CORS 深入解析**](#10)：Origin 三元組、Simple vs. Preflight `OPTIONS`、Credentials 陷阱與 `Vary: Origin`

</div>
<div class="card">

### 快取效能、即時通訊與除錯實作

- [**6.4 HTTP 快取、分頁與限流治理**](#13)：`Cache-Control`、`ETag` / `304` 驗證快取、Offset vs. Cursor 分頁與 `429` 限流
- [**6.5 超越 REST：GraphQL 與即時通訊**](#16)：GraphQL 權衡、Polling / **SSE** / **WebSocket** 比較與 AI 串流架構
- [**6.6 課堂思辨、Lab 06 與總結**](#20)：隨堂測驗 (CCQ 1–2)、CORS & Cache 除錯診所、Lab 06 實戰與解答

</div>
</div>
<div class="callout">
🎯 <strong>本章核心主軸：</strong>「<strong>先定契約 (OpenAPI 3.1) ➔ 善用 HTTP 語意 (冪等 / RFC 9457 / ETag) ➔ 精準治理邊界 (CORS / 限流) ➔ 依通訊方向選型 (REST / GraphQL / SSE / WebSocket)</strong>」。
</div>
</div>

<!--
本章分為五大理論單元與一個實作思辨單元，共 24 頁。前半部（6.1 至 6.3 節）聚焦於靜態介面規範與瀏覽器安全邊界，幫助學生脫離「能通就好」的隨意端點設計，建立可由機器驗證的介面契約與正確的 CORS 除錯心智模型；後半部（6.4 至 6.6 節）進階探討高併發與即時互動需求下的快取驗證、游標分頁、限流保護以及 GraphQL、SSE、WebSocket 的架構取捨，最終落實於零相依 Node.js 與瀏覽器雙模式運行的 Lab 06 實習專案。
-->

---
<!-- header: '6.1 RESTful API 設計原則' -->

## 6.1 REST 架構約束與資源導向 URI 設計

<div class="card-deck">
<div class="two-columns">
<div class="card">

### REST 核心架構約束 (Roy Fielding)

- **無狀態 (Stateless)**：每個請求獨立攜帶驗證與上下文，伺服器不留存個人會話記憶體，利於水平擴展。
- **統一介面 (Uniform Interface)**：以標準 URI 定位資源，搭配標準 HTTP 方法與表述 (JSON)。
- **可快取性 (Cacheable)**：回應明確標註快取規則，降低重複運算與網路延遲。
- **分層系統 (Layered System)**：用戶端透明穿越 CDN、Load Balancer 與 API Gateway。

</div>
<div class="card">

### 資源名詞 URI vs. RPC 動詞反模式

| 操作意圖 | ❌ 動詞反模式 (RPC) | ✅ REST 資源導向 |
| :--- | :--- | :--- |
| 查詢集合 | `/api/getAllCourses` | `GET /api/courses?dept=IECS` |
| 查詢單筆 | `/api/courseDetail?c=1` | `GET /api/courses/CS301` |
| 建立加選 | `/api/createEnroll` | `POST /api/enrollments` |
| 退選刪除 | `GET /api/delEnroll/1` | `DELETE /api/enrollments/1` |
| 層級關聯 | `/api/studentCourses` | `GET /api/students/D1/enrollments` |

- 集合一律用<strong>複數名詞</strong>與小寫連字號，篩選排序放查詢參數。

</div>
</div>
<div class="callout">
💡 <strong>設計直覺：</strong>URI 表達「<strong>操作哪個資源（名詞）</strong>」，HTTP Method 表達「<strong>做什麼動作（動詞）</strong>」，兩者職責正交分離。
</div>
</div>

<!--
REST (Representational State Transfer) 並非單純的「傳送 JSON 的 HTTP API」，而是 Roy Fielding 於 2000 年博士論文定義的網路架構風格。其核心精神是充分借力 HTTP 協定既有的語意、快取與中介代理基礎設施，而非把 HTTP 降格為純粹的傳輸管道（例如全部塞進 POST /rpc）。實務上 URI 採用複數名詞集合（如 /api/courses）與階層路徑（如 /api/students/{id}/enrollments），而篩選、排序與分頁等非資源識別參數則置於查詢字串 (?dept=IECS&limit=4)，避免路徑深度過度嵌套（一般建議不超過兩層關聯）。
-->

---
<!-- header: '6.1 RESTful API 設計原則' -->

## 6.1 HTTP 方法語意：安全性 (Safety) 與冪等性 (Idempotency)

<div class="card-deck">
<div class="card">

| HTTP 方法 | 核心語意 | 安全性 (Safe) | 冪等性 (Idempotent) | 可快取 | 實務工程關鍵注意 |
| :--- | :--- | :---: | :---: | :---: | :--- |
| **`GET`** | 讀取資源 | ✅ 是 | ✅ 是 | ✅ 是 | 嚴禁以 `GET` 執行刪除、扣款或狀態變更 |
| **`HEAD`** | 僅讀回應標頭 | ✅ 是 | ✅ 是 | ✅ 是 | 探測資源是否存在、檢查 `ETag` 與檔案大小 |
| **`PUT`** | 完整替換資源 | ❌ 否 | ✅ 是 | ❌ 否 | 重送相同完整 JSON 資源最終狀態一致 |
| **`DELETE`** | 移除目標資源 | ❌ 否 | ✅ 是 | ❌ 否 | 第 2 次刪除回 `404`/`204`，資源狀態皆為「已移除」 |
| **`POST`** | 建立資源／動作 | ❌ 否 | ❌ 否 | ⚠️ 少見 | 網路超時重試會重複建立 ➔ 必搭 **`Idempotency-Key`** |
| **`PATCH`** | 部分更新欄位 | ❌ 否 | ⚠️ 視設計 | ❌ 否 | `{"credits": 3}` 冪等；`{"seats": -1}` 非冪等 |

</div>
<div class="callout">
🔑 <strong>為什麼冪等性至關重要？</strong>行動網路切換或反向代理逾時必然觸發重試。對非冪等的 <code>POST</code>（如刷卡扣款、課程加選），用戶端須帶入唯一 UUID <code>Idempotency-Key</code> 標頭，由伺服器去重回傳原始結果！
</div>
</div>

<!--
依據 IETF RFC 9110 (HTTP Semantics)，安全性 (Safety) 指請求在語意上屬於唯讀，不會修改伺服器狀態（因此搜尋引擎爬蟲與瀏覽器預載可安心呼叫 GET/HEAD）；冪等性 (Idempotency) 則指「執行一次與連續執行 N 次對伺服器產生的最終資源狀態完全等價」（注意：回應狀態碼允許不同，例如第一次 DELETE 回傳 204、第二次回傳 404，但資源「不存在」的狀態一致，故 DELETE 仍屬冪等）。在分散式系統中，用戶端無法區分「請求沒送到伺服器」與「伺服器已寫入但回應遺失」，因此針對非冪等的 POST 寫入端點，業界標準（如 Stripe、IETF Idempotency-Key 草案）皆透過用戶端產生 UUID 放入 Idempotency-Key 標頭來防止重複扣款或重複選課。
-->

---
<!-- header: '6.1 RESTful API 設計原則' -->

## 6.1 語意化狀態碼與 RFC 9457 Problem Details 錯誤契約

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 善用精準 HTTP 狀態碼（禁全回 `200`）

- **2xx 成功**：`200 OK`、`201 Created`（附 `Location`）、`204 No Content`（刪除無本文）。
- **3xx 導向／快取**：`304 Not Modified`（驗證快取命中）。
- **4xx 用戶端問題**：
  - `400` 格式錯誤、`422` 語意驗證失敗
  - `401` 未驗證（沒登入）、`403` 權限不足（沒資格）
  - `404` 查無資源、**`409 Conflict`（衝堂／滿額／版本衝突）**
  - `429 Too Many Requests`（超額限流）
- **5xx 伺服器異常**：`500` 內部錯誤、`502`/`503` 上游故障或過載。

</div>
<div class="card">

### RFC 9457 (`application/problem+json`)

```json
{
  "type": "https://api.fcu.edu.tw/problems/schedule-conflict",
  "title": "Course Schedule Conflict",
  "status": 409,
  "detail": "CS302 (Tue-02-04) conflicts with CS301.",
  "instance": "/api/enrollments",
  "errors": [
    { "field": "courseCode", "reason": "Time slot clash" }
  ]
}
```

- 統一機器可讀的錯誤格式（取代舊版 RFC 7807），前端與監控系統不需為每支 API 寫客製解析。

</div>
</div>
</div>

<!--
許多早期 API 習慣無論成敗一律回傳 HTTP 200 OK，再於 JSON 內塞入 { "success": false, "errCode": 1004 }，這會徹底破壞 HTTP 語意：APM 監控與負載平衡器無法自動統計錯誤率，快取代理更可能誤把錯誤回應快取下來。正確設計應先以精準狀態碼區分責任歸屬（特別要辨別 401 Unauthorized 代表未通過身分驗證 vs. 403 Forbidden 代表已驗證但無權限，以及 409 Conflict 表達領域狀態衝突）。在錯誤本文結構上，IETF RFC 9457 (Problem Details for HTTP APIs) 定義了標準媒體型別 application/problem+json 與五大核心成員 (type, title, status, detail, instance) 及可擴充欄位（如欄位驗證陣列 errors），讓前後端與跨微服務錯誤處理完全標準化。
-->

---
<!-- header: '6.1 RESTful API 設計原則' -->

## 6.1 API 版本控制與工程演進紀律

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 三大版本控制策略比較

| 策略 | 範例 | 優點與取捨 |
| :--- | :--- | :--- |
| **URI 路徑版號** | `/api/v1/courses` | ✅ 最直覺、易路由與觀測；網址會變動（業界最常用） |
| **標頭協商** | `Accept: application/vnd.fcu.v2+json` | ✅ URI 保持純淨；⚠️ 除錯與瀏覽器測試較繁瑣 |
| **查詢參數** | `/api/courses?version=2` | ⚠️ 易實作，但易與業務查詢參數及快取鍵混雜 |

</div>
<div class="card">

### 向後相容演進四守則

- **新增而非破壞**：加入「可選欄位」屬非破壞性演進；**移除欄位、改名或改型別**才升級主版本（`v1 ➔ v2`）。
- **時間標準化**：一律回傳 **ISO 8601 UTC** 字串（`2026-09-01T01:30:00Z`），由前端依使用者時區呈現。
- **一致命名慣例**：JSON 屬性全專案統一 `camelCase`（與 JS/TS 無縫接軌），布林值採肯定語意（如 `isActive`）。
- **淘汰預告標頭**：棄用舊版端點時回傳 `Deprecation` 與 `Sunset` 標頭，給予用戶端明確遷移緩衝期。

</div>
</div>
</div>

<!--
當公開或內部 API 同時服務網頁前端、iOS/Android App 與外部合作夥伴時，用戶端不可能在同一秒鐘同步更新，因此「向後相容演進 (Backward-Compatible Evolution)」比頻繁切換主版號更重要。工程實務遵循 Postel 定律的謹慎變體：用戶端應容忍並忽略未知的新增 JSON 欄位，而伺服器絕不任意刪除既有欄位或把字串欄位改成數字。在眾多版本控制方案中，URI 路徑版本 (/api/v1/...) 因可直接在 API Gateway 進行路由分流、日誌分析與快取區隔，成為多數團隊務實首選；同時搭配 RFC 8594 Sunset 標頭可自動化通知呼叫端舊版下線時程。
-->

---
<!-- header: '6.2 契約優先開發與 OpenAPI 3.1' -->

## 6.2 為什麼採用契約優先 (Contract-First)？

<div class="card-deck">
<div class="flow-strip">
<div class="flow-node"><strong>1. 設計評審</strong>前後端共議資源與錯誤</div>
<div class="flow-arrow">➔</div>
<div class="flow-node"><strong>2. 定案契約</strong>簽核 <code>openapi.yaml</code></div>
<div class="flow-arrow">➔</div>
<div class="flow-node"><strong>3. 並行開發</strong>前端接 Mock · 後端寫實作</div>
<div class="flow-arrow">➔</div>
<div class="flow-node"><strong>4. 契約驗證</strong>自動化測試零整合地雷</div>
</div>
<div class="two-columns">
<div class="card">

### ❌ 傳統 Code-First 開發痛點

- **串行阻塞**：前端必須等後端寫完 Controller 並部署測試機才能開始串接畫面。
- **口頭約定漂移**：後端隨手將 `course_id` 改為 `courseCode`，直到整合日才全線報錯。
- **文件永遠過時**：手寫 Word / Wiki API 文件與實際程式脫節，成為團隊最大技術債。

</div>
<div class="card">

### ✅ Contract-First 核心工程價值

- **單一真相來源 (SSOT)**：`openapi.yaml` 納入 Git 版控，任何介面變更皆透過 Pull Request 審查。
- **前後端真正解耦**：前端立即用 Mock Server 開發介面；後端可抽換語言（如 Ch07 Express ⇄ FastAPI）而前端零修改！
- **機器可驗證**：自動產出文件、型別定義、驗證器與整合測試。

</div>
</div>
</div>

<!--
在軟體工程與分散式團隊協作中，介面邊界的歧義是整合階段缺陷率最高的主因之一。Code-First 模式下，API 規格是程式碼的附屬品，往往缺乏從呼叫端視角出發的人體工學思考，且前端工程師在開發前期被迫以硬編碼假資料開發，待後端完成後再大幅改寫。Contract-First (Design-First) 將 OpenAPI 3.1 規格檔案提升為一等公民與單一真相來源 (Single Source of Truth)：介面設計在撰寫第一行商業邏輯前即經由 PR 審查定案，讓前端 Mock、後端實作與 QA 測試得以完全並行，大幅壓縮交付週期並降低整合成本。
-->

---
<!-- header: '6.2 契約優先開發與 OpenAPI 3.1' -->

## 6.2 `openapi.yaml` 核心結構解剖 (OpenAPI 3.1)

<div class="card-deck">
<div class="two-columns-64">
<div class="card">

### 選課系統契約精簡範例 (`LabDemo/u06_api/openapi.yaml`)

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
            schema: { $ref: '#/components/schemas/EnrollmentRequest' }
      responses:
        '201':
          headers: { Location: { schema: { type: string } } }
          content:
            application/json:
              schema: { $ref: '#/components/schemas/Enrollment' }
        '409':
          $ref: '#/components/responses/ProblemConflict'
```

</div>
<div class="card">

### 五大結構元件與 3.1 新特性

- **`info` & `servers`**：API 語意版本與環境基底網址（本機／測試／正式）。
- **`paths`**：端點路徑、HTTP 方法、`parameters`（query/path/header）與 `responses`。
- **`components`**：可重用的 `schemas`、共用 `responses`（如 RFC 9457）與 `securitySchemes`。
- **`$ref` 指標參照**：消除重複定義，維持 DRY 原則。
- **OpenAPI 3.1 亮點**：100% 相容 **JSON Schema 2020-12**（如 `type: [string, 'null']`）。

</div>
</div>
</div>

<!--
OpenAPI Specification (OAS) 是目前 RESTful API 最廣泛採用的業界開放標準（由 Linux Foundation 旗下 OpenAPI Initiative 維護）。相較於早期的 OpenAPI 3.0 使用自訂子集（需寫 nullable: true），OpenAPI 3.1 實現了與 JSON Schema Draft 2020-12 的完全對齊，因此可直接撰寫型別陣列 type: [string, 'null']、const 固定值與標準 examples 陣列，且現有 JSON Schema 驗證器（如 Ajv）能無縫複用同一份定義。將錯誤回應抽取至 components.responses（例如 ProblemConflict），可確保整套系統數十支端點的 409 錯誤格式絕對一致。
-->

---
<!-- header: '6.2 契約優先開發與 OpenAPI 3.1' -->

## 6.2 AI 時代的 Spec-Driven 契約驅動開發管線

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 一份 `openapi.yaml` 驅動全自動化生態

| 自動化產物 | 代表工具／工作流 | 工程效益 |
| :--- | :--- | :--- |
| **互動式 API 文件** | Swagger UI / Scalar / Redoc | 瀏覽器直接試打端點，免手寫文件 |
| **Mock 模擬伺服器** | Prism / MSW / 內建模擬器 | 前端第 1 天即可串接真實契約與錯誤碼 |
| **強型別 Client SDK** | `openapi-typescript` / Orval | 欄位拼錯在編譯期即報錯，零執行期猜測 |
| **契約一致性測試** | Schemathesis / Dredd / Node 腳本 | CI 自動驗證後端回應 100% 符合 Schema |

</div>
<div class="card">

### 🤖 AI 與 Antigravity 契約護欄模式

- **為什麼不能只用口語叫 AI 寫 API？**
  - 缺乏規格約束時，AI 極易在不同檔案間產生欄位名稱不一致（`seats` vs `seatsLeft`）與錯誤碼混亂。
- **Spec-Driven 三步閉環**：
  1. **人類架構師定案** `openapi.yaml` 與 `.agents/rules/api-contract.md`。
  2. **授權 AI 依契約生成**後端路由、前端 Client 與契約測試。
  3. **機器自動驗收**：跑契約測試驗證狀態碼、`ETag` 與 RFC 9457，零幻覺漏網！

</div>
</div>
</div>

<!--
在大型語言模型與 AI 程式碼代理普及的時代，契約優先開發展現出前所未有的槓桿價值。AI 代理極度擅長依明確形式化規格撰寫樣板程式碼、型別轉換與邊界測試，但若僅給予模糊的自然語言需求，模型在不同回合間容易產生細微的命名與結構偏移。透過將 openapi.yaml 鎖定為不可擅改的機器可讀契約，並搭配專案規則檔（如 .agents/rules/api-contract.md），開發者能將心力集中於高價值的領域模型、安全邊界與系統權衡，把重複性的 Client SDK 與驗證測試交由工具鏈與 AI 自動化產出與核驗。
-->

---
<!-- header: '6.3 同源政策 (SOP) 與 CORS 深入解析' -->

## 6.3 瀏覽器同源政策 (SOP) 與 Origin 三元組

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 同源政策 (Same-Origin Policy, SOP)

- **核心安全目標**：防止你造訪的惡意網頁（`evil.example`）暗中發送 `fetch()`，挾帶你的登入 Cookie 去讀取銀行或選課系統（`portal.fcu.edu.tw`）的敏感資料。
- **執行主體是瀏覽器**：`curl`、Postman 或後端 Server-to-Server 呼叫**不受 SOP / CORS 限制**。
- **同源判定公式**：嚴格比對三元組 **`(scheme, host, port)`**，缺一不可！

</div>
<div class="card">

### Origin 同源比對實測（基準：`https://api.fcu.edu.tw:443/v1`）

| 目標網址 | 同源？ | 判定依據 |
| :--- | :---: | :--- |
| `https://api.fcu.edu.tw/v2/courses` | ✅ 同源 | 協定、主機、預設埠 443 全同（路徑無關） |
| `http://api.fcu.edu.tw/v1` | ❌ 跨來源 | Scheme 不同（`http` vs `https`） |
| `https://portal.fcu.edu.tw/v1` | ❌ 跨來源 | Host 子網域不同（`portal` vs `api`） |
| `https://api.fcu.edu.tw:3060/v1` | ❌ 跨來源 | Port 連接埠不同（`3060` vs `443`） |

</div>
</div>
<div class="callout">
⚠️ <strong>常見誤解澄清：</strong>SOP 預設會阻擋前端 JS「<strong>讀取</strong>」跨來源回應內容，但簡單請求本身可能已經送達伺服器（這也是 Ch09 探討 CSRF 攻擊的根源）。
</div>
</div>

<!--
同源政策 (Same-Origin Policy, SOP) 定義於 RFC 6454 與 WHATWG HTML 標準，是整個 Web 沙盒安全模型的基石。只要兩個 URL 的協定 (scheme)、主機名稱 (host) 或連接埠 (port) 任一不同，即視為跨來源 (Cross-Origin)。特別需要釐清的是：現代前後端分離開發中，前端開發伺服器常跑在 http://localhost:8080 或 :5173，而 API 跑在 http://localhost:3060，即使主機都是 localhost，因 Port 不同仍構成跨來源；且 SOP 是瀏覽器端的防護邊界，因此用終端機 curl 測試通過絕不代表瀏覽器前端能成功讀取回應。
-->

---
<!-- header: '6.3 同源政策 (SOP) 與 CORS 深入解析' -->

## 6.3 CORS 握手流程：Simple Request vs. Preflight `OPTIONS`

<div class="card-deck">
<div class="flow-strip">
<div class="flow-node"><strong>1. Preflight 預檢</strong><code>OPTIONS /api/enrollments</code><br>帶 <code>Origin</code> + 預告方法與標頭</div>
<div class="flow-arrow">➔</div>
<div class="flow-node"><strong>2. 伺服器核准 (204)</strong>回傳 <code>Allow-Origin</code> / <code>Methods</code><br><code>Allow-Headers</code> + <code>Max-Age</code></div>
<div class="flow-arrow">➔</div>
<div class="flow-node"><strong>3. 正式主請求</strong><code>POST /api/enrollments</code><br>通過預檢才真正送出 JSON</div>
</div>
<div class="two-columns">
<div class="card">

### 什麼條件會觸發 Preflight `OPTIONS`？

只要滿足以下**任一項**，瀏覽器必先送出 `OPTIONS`：
- 方法非 `GET` / `HEAD` / `POST`（例如 **`PUT`、`PATCH`、`DELETE`**）。
- `Content-Type` 為 **`application/json`**（僅 `text/plain`、`form-urlencoded`、`multipart/form-data` 免預檢）。
- 攜帶自訂或授權標頭（如 **`Authorization`、`Idempotency-Key`、`X-Client-Lab`**）。

</div>
<div class="card">

### 伺服器關鍵 CORS 回應標頭

```http
Access-Control-Allow-Origin: http://localhost:8080
Access-Control-Allow-Methods: GET, POST, DELETE, OPTIONS
Access-Control-Allow-Headers: Content-Type, Idempotency-Key, X-Client-Lab
Access-Control-Expose-Headers: ETag, Location, Retry-After
Access-Control-Max-Age: 600
Vary: Origin
```

- 沒有 `Expose-Headers`，前端 JS 讀不到跨來源 `ETag`！

</div>
</div>
</div>

<!--
CORS (Cross-Origin Resource Sharing) 定義於 WHATWG Fetch Standard，提供了一套由伺服器宣告授權的受控放寬機制。針對可能改變伺服器狀態的現代 REST 請求（特別是攜帶 application/json 本文、Authorization Bearer Token 或 DELETE/PUT 方法者），瀏覽器會在發送主請求前先自動送出無憑證的 OPTIONS 預檢請求 (Preflight Request)，藉由 Access-Control-Request-Method 與 Access-Control-Request-Headers 詢問伺服器是否允許。伺服器回應 204 No Content 並附上 Access-Control-Max-Age（例如 600 秒）可讓瀏覽器快取預檢結果，避免每次請求都付出雙倍 RTT 延遲。另須留意：CORS 預設僅暴露 7 個安全回應標頭給 JS，欲讀取 ETag、Location 或 Retry-After 必須明列於 Access-Control-Expose-Headers。
-->

---
<!-- header: '6.3 同源政策 (SOP) 與 CORS 深入解析' -->

## 6.3 CORS 憑證地雷、快取汙染與正確治理方案

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 🚨 兩大經典生產環境地雷

1. **Credentials 禁止搭配萬用字元 `*`**：
   - 當前端設定 `fetch(url, { credentials: 'include' })` 攜帶 Cookie 時，後端若回傳 `Access-Control-Allow-Origin: *` 搭配 `Access-Control-Allow-Credentials: true`，**瀏覽器會直接阻擋！**
   - ✅ 必須白名單檢核後回傳<strong>精確單一來源</strong>。
2. **動態回傳 `Origin` 卻漏寫 `Vary: Origin`**：
   - CDN / 代理快取會把網域 A 的 `Allow-Origin: A` 快取後誤發給網域 B，引發隨機 CORS 故障！

</div>
<div class="card">

### 為什麼不能靠修改前端 JS 解決 CORS？

- ❌ **`mode: 'no-cors'` 是假解法**：強制禁止 `application/json` 與自訂標頭，且回應變成無法讀取內容的 **Opaque Response**（`status === 0`）。
- ❌ **前端無法刪除或偽造 `Origin` 標頭**（屬瀏覽器鎖定的 Forbidden Header）。
- ✅ **三大正統解法**：
  1. **後端 API 白名單設定 CORS 標頭**（最標準）。
  2. **反向代理收攏同源**：開發期用 Vite Proxy，正式環境用 Nginx `/api` 反代。
  3. **BFF (Backend for Frontend)** 中介轉發外部第三方 API。

</div>
</div>
<div class="callout-warn callout">
🛡️ <strong>資安警告：</strong>後端<strong>絕對不可</strong>不經白名單驗證就直接無條件鏡射 <code>req.headers.origin</code> 並開啟 <code>Allow-Credentials: true</code>，這等同於把使用者帳密 Cookie 拱手開放給全網際網路的任意惡意網站！
</div>
</div>

<!--
實務開發中最常遇到的兩個 CORS 陷阱分別與憑證安全及代理快取有關。首先，當請求需要附帶 Cookie 或 HTTP 認證資訊 (credentials: 'include') 時，規範強制禁止 Access-Control-Allow-Origin 使用萬用字元 '*'，以防止粗心的開放設定導致跨站資料外洩；但工程師也切忌為了省事而無條件把請求的 Origin 標頭原樣寫回 Access-Control-Allow-Origin，必須針對受信任的白名單陣列進行嚴格比對。其次，只要 Access-Control-Allow-Origin 的值會因請求 Origin 而動態變化，回應就必須附帶 Vary: Origin，指示共享快取（CDN、Reverse Proxy）依 Origin 分桶儲存。最後，學生必須徹底建立「CORS 錯誤要修伺服器或代理層，而非在前端找偏方」的工程直覺。
-->

---
<!-- header: '6.4 HTTP 快取、分頁與限流治理' -->

## 6.4 HTTP 新鮮度快取 (`Cache-Control`) 精準控制

<div class="card-deck">
<div class="card">

### `Cache-Control` 關鍵指令決策表

| 指令組合 | 作用機制與快取層級 | 最佳適用場景 |
| :--- | :--- | :--- |
| `public, max-age=31536000, immutable` | 瀏覽器與 CDN 長期快取一年且不重驗 | 檔名含內容雜湊之靜態檔（`app.8a2f.js`） |
| `public, max-age=5, must-revalidate` | 5 秒內直接命中，過期後須回源驗證 | 變動頻繁之課程目錄、公開商品列表 |
| **`no-cache`** | **仍可儲存**，但每次使用前**必先驗證 `ETag`** | 需即時一致又想省頻寬之 `index.html` / API |
| **`no-store`** | 嚴禁任何瀏覽器與代理將回應寫入快取 | 個人個資、帳單、登入憑證、機密回應 |
| `private, max-age=60` | 僅限使用者本機瀏覽器快取，禁止 CDN 共享 | 個人課表、已登入之使用者個人資料 |
| `max-age=10, stale-while-revalidate=60` | 過期後 60 秒內秒回舊快取並於背景靜默更新 | 新聞首頁、看板統計（極致體感速度） |

</div>
<div class="callout">
💡 <strong>破除命名迷思：</strong><code>Cache-Control: no-cache</code> 並不是「不快取」，而是「<strong>先驗證再使用</strong>」；真正完全禁止儲存回應的指令是 <code>no-store</code>！
</div>
</div>

<!--
HTTP 快取（RFC 9111）分為「新鮮度模型 (Freshness)」與「驗證模型 (Validation)」兩大機制。在新鮮度模型中，伺服器透過 Cache-Control 告知瀏覽器（私有快取）與 CDN（共享快取）一份回應可直接使用多久而完全無需聯繫源站。工程師最常混淆的兩個指令是 no-cache 與 no-store：no-cache 允許快取存放副本，但強制每次重用前發送條件請求（搭配 ETag）確認資源未變更；no-store 則徹底禁止快取寫入磁碟或記憶體，用於保護高度敏感資料。而 modern 指令 stale-while-revalidate (RFC 5861) 則在延遲與資料新鮮度間取得絕佳平衡，讓用戶端立即渲染快取內容，同時於背景非同步刷新下一次請求的資料。
-->

---
<!-- header: '6.4 HTTP 快取、分頁與限流治理' -->

## 6.4 驗證快取：`ETag` + `If-None-Match` ➔ `304 Not Modified`

<div class="card-deck">
<div class="flow-strip">
<div class="flow-node"><strong>1. 首次請求</strong><code>GET /api/courses</code><br>尚無本地快取</div>
<div class="flow-arrow">➔</div>
<div class="flow-node"><strong>2. 回傳 200 + ETag</strong><code>ETag: "9a7e2c10"</code><br>附完整 JSON (4 KB)</div>
<div class="flow-arrow">➔</div>
<div class="flow-node"><strong>3. 條件再驗證</strong><code>If-None-Match: "9a7e2c10"</code><br>詢問資料是否異動</div>
<div class="flow-arrow">➔</div>
<div class="flow-node"><strong>4. 命中 304</strong><code>304 Not Modified</code><br><strong>0 bytes 本文</strong>省頻寬！</div>
</div>
<div class="two-columns">
<div class="card">

### `ETag` vs. `Last-Modified` 比較

- **強驗證器 (`"9a7e..."`)**：位元組層級完全一致（如對序列化 JSON 計算 SHA-256 摘要）。
- **弱驗證器 (`W/"9a7e..."`)**：語意等價即可（允許 Gzip 壓縮差異或非關鍵空白變動）。
- **為何優先用 `ETag`？**：`Last-Modified` / `If-Modified-Since` 僅精確至**秒**，高併發秒內多次異動會誤判；兩者並存時，規範明定以 `If-None-Match` 優先！

</div>
<div class="card">

### 後端實作精簡模式 (`LabDemo/u06_api/server.mjs`)

```javascript
const serialized = JSON.stringify(bodyObj);
const etag = computeSha256Etag(serialized);

if (req.headers['if-none-match'] === etag) {
  res.writeHead(304, { ETag: etag, Vary: 'Origin' });
  return res.end(); // 零回應本文，秒速返回
}
res.writeHead(200, {
  'Content-Type': 'application/json',
  ETag: etag,
  'Cache-Control': 'public, max-age=5, must-revalidate',
});
res.end(serialized);
```

</div>
</div>
</div>

<!--
條件式驗證快取 (Conditional Validation Caching) 特別適合「偶爾變動但讀取極頻繁」的動態 API（如課程目錄、文章列表、系統設定）。當資源內容未變更時，伺服器僅需比對請求標頭 If-None-Match 與當前資源 ETag，相符即回傳 304 Not Modified 與空本文，大幅節省行動端下行流量與 JSON 反序列化開銷；一旦有人加選或退選造成課程餘額變動，重新計算出的 ETag 立即改變，下一次驗證自然回傳 200 OK 與最新內容。此外，ETag 還可搭配 If-Match 標頭用於 PUT/PATCH 更新，實作分散式樂觀鎖 (Optimistic Concurrency Control)，若版本衝突則回傳 412 Precondition Failed 避免覆蓋他人編輯。
-->

---
<!-- header: '6.4 HTTP 快取、分頁與限流治理' -->

## 6.4 分頁策略 (Offset vs. Cursor) 與限流治理 (`429`)

<div class="card-deck">
<div class="two-columns">
<div class="card">

### Offset 分頁 vs. Cursor (Keyset) 分頁

| 比較構面 | Offset (`?page=500&limit=20`) | Cursor (`?cursor=CS301&limit=20`) |
| :--- | :--- | :--- |
| **SQL 查詢** | `LIMIT 20 OFFSET 9980` | `WHERE code > 'CS301' LIMIT 20` |
| **深頁效能** | ❌ `O(Offset + Limit)` 線性衰退 | ✅ `O(log N + Limit)` 恆定走索引 |
| **動態漂移** | ❌ 插入／刪除造成重複或漏列 | ✅ 游標精準定位，零漂移 |
| **跳頁能力** | ✅ 可直接跳至第 12 頁 | ❌ 僅適合下一頁／無限捲動 |

</div>
<div class="card">

### 限流治理 (Rate Limiting) 與 `429`

- **目的**：防禦暴力破解、爬蟲濫刷與單一用戶端引發的雪崩過載。
- **常見演算法**：
  - **Token Bucket (令牌桶)**：允許短暫合法突發流量 (Burst)。
  - **Sliding Window (滑動視窗)**：消除固定視窗交界雙倍尖峰。
- **標準限流回應契約**：
  - 狀態碼 **`429 Too Many Requests`** + RFC 9457 本文
  - **`Retry-After: 15`**（指示用戶端退避秒數）
  - `X-RateLimit-Limit` / `X-RateLimit-Remaining`

</div>
</div>
<div class="callout">
🎯 <strong>用戶端韌性配合：</strong>收到 <code>429</code> 或 <code>503</code> 時，前端與批次程式應遵守 <code>Retry-After</code> 並搭配<strong>指數退避加抖動 (Exponential Backoff + Jitter)</strong>，避免所有用戶端在同一毫秒集體重試再度打垮伺服器。
</div>
</div>

<!--
大量清單查詢若未實施分頁會造成資料庫 OOM、慢查詢與瀏覽器凍結。傳統 Offset 分頁在資料量小時開發最省事，但在百萬級資料表翻到深頁時，資料庫必須掃描並丟棄前面數十萬列（O(Offset + Limit)），且只要第一頁新增了一筆資料，原本第 1 頁最後一筆會被擠到第 2 頁開頭造成重複顯示（Page Drift）。Cursor (Keyset) 分頁利用排序鍵值（常編碼為不透明 Base64 字串）直接定位 B-Tree 索引區間，無論翻到第幾頁皆維持 O(log N) 高效能與資料穩定性。在流量治理上，搭配 Token Bucket 或 Sliding Window 限流並回傳 429 與 Retry-After，是保護公開 API 可用性的必備防線。
-->

---
<!-- header: '6.5 超越 REST：GraphQL 與即時通訊' -->

## 6.5 超越 REST：GraphQL 的優勢與工程權衡

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 解決 REST 兩大痛點：精準宣告資料形狀

- **Over-fetching（過度擷取）**：行動端只要課號與餘額，REST 卻傳回 30 個冗餘欄位。
- **Under-fetching（擷取不足）**：載入個人首頁須連發 3～5 支關聯端點（多次往返延遲）。

```graphql
query StudentDashboard($sid: ID!) {
  student(id: $sid) {
    name
    enrollments {
      course { code title seatsLeft }
    }
  }
}
```

</div>
<div class="card">

### 工程權衡：為何 GraphQL 不是銀彈？

- **失去原生 HTTP 快取**：查詢多透過單一 `POST /graphql`，無法直接套用 CDN URL 快取與 `ETag`（需額外導入 Persisted Queries）。
- **資料庫 N+1 查詢陷阱**：巢狀 Resolver 若未導入 **DataLoader** 批次合併查詢，單一請求可能引爆上百次 SQL！
- **查詢複雜度攻擊 (DoS)**：惡意用戶端可送出深層循環巢狀查詢，必須強制限制查詢深度與成本預算。
- **結論**：適合多終端複雜資料聚合視圖；標準 CRUD 與公開快取 API 仍首選 REST。

</div>
</div>
</div>

<!--
GraphQL 由 Meta (Facebook) 於 2012 年開發並於 2015 年開源，核心理念是把資料關聯建模為強型別圖形 Schema，並將「需要哪些欄位」的決策權由伺服器移交給用戶端。這在行動網路頻寬有限且 Web、iOS、Android 各自需要不同資料切片的大型產品中威力顯著。然而資工系學生在選型時必須正視其隱藏成本：REST 免費享有的 HTTP 層快取、狀態碼監控與簡潔限流，在單一 POST 端點的 GraphQL 中皆需重新在應用層建構（如 Apollo Client 正規化快取、DataLoader 防 N+1、Query Depth Limiting 防 DoS），因此切勿盲目為了跟風而用 GraphQL 取代簡潔的 REST API。
-->

---
<!-- header: '6.5 超越 REST：GraphQL 與即時通訊' -->

## 6.5 即時通訊協定光譜：Polling vs. SSE vs. WebSocket

<div class="card-deck">
<div class="card">

| 比較構面 | Short Polling | Long Polling | **SSE (`EventSource`)** | **WebSocket (`wss://`)** |
| :--- | :--- | :--- | :--- | :--- |
| **通訊方向** | 單向定時拉取 | 單向長等待拉取 | **伺服器 ➔ 瀏覽器單向推播** | **全雙工雙向即時傳輸** |
| **傳輸協定** | 標準 HTTP | 標準 HTTP | **標準 HTTP (`text/event-stream`)** | HTTP `101` 升級獨立 TCP |
| **資料格式** | 任意 | 任意 | UTF-8 純文字事件流 | 文字與二進位訊框 (Binary) |
| **斷線重連** | 下次輪詢自動恢復 | 須手動重建請求 | ✅ **瀏覽器原生重連 + `Last-Event-ID`** | ❌ 須自行實作心跳與重連 |
| **代理／HTTP/2** | 最高 | 高 | ✅ **原生支援 HTTP/2 多工** | ⚠️ 須代理支援升級與黏滯連線 |
| **典型場景** | 30 秒低頻狀態檢查 | 舊瀏覽器相容通知 | **AI 串流輸出**、公告、股價看板 | 聊天室、多人遊戲、協作白板 |

</div>
<div class="callout">
💡 <strong>選型黃金法則：</strong>若場景只需要「<strong>伺服器即時推送給前端，前端偶爾送 REST POST</strong>」，請優先選用更輕量、相容性極高的 <strong>SSE</strong>，無需殺雞用牛刀維護有狀態 WebSocket！
</div>
</div>

<!--
傳統 HTTP 的請求-回應模型無法讓伺服器主動通知用戶端。早期的 Short Polling 透過 setInterval 定期發問，在無新資料時浪費大量頻寬與伺服器 CPU；Long Polling 則讓伺服器掛起請求直到有事件才回應，減少空轉但仍須反覆建立請求。現代 Web 即時通訊的兩大主力則是 SSE (Server-Sent Events) 與 WebSocket：許多開發者誤以為所有即時功能都必須上 WebSocket，事實上 SSE 直接運行於標準 HTTP/HTTPS 之上，天然相容企業防火牆、負載平衡器、HTTP/2 多工（解決早期 HTTP/1.1 同網域 6 條連線上限）並內建自動重連與事件補發機制，在單向推播場景中遠比 WebSocket 簡單穩健。
-->

---
<!-- header: '6.5 超越 REST：GraphQL 與即時通訊' -->

## 6.5 SSE (`EventSource`) 協定剖析與 AI LLM 串流實務

<div class="card-deck">
<div class="two-columns">
<div class="card">

### SSE 線路格式 (`Content-Type: text/event-stream`)

```text
retry: 3000

id: 42
event: seat-update
data: {"courseCode":"CS301","seatsLeft":2}

: keep-alive 2026-09-01T02:00:00Z
```

- 每筆事件以空白行 `\n\n` 結尾；冒號開頭 `: ...` 為心跳註解，防止代理逾時斷線。
- 斷線重連時瀏覽器自動送出 **`Last-Event-ID: 42`**，讓後端補發遺漏事件！

</div>
<div class="card">

### 前端 `EventSource` 與 AI 打字機串流

```javascript
const es = new EventSource('http://localhost:3060/api/events');
es.addEventListener('seat-update', (evt) => {
  const payload = JSON.parse(evt.data);
  updateCourseSeats(payload.courseCode, payload.seatsLeft);
});
```

- **為什麼 ChatGPT / Gemini 串流輸出都用 SSE？**
  - 使用者送一次 Prompt ➔ 模型伺服器**單向持續推播文字 Token**（搭配 `fetch()` + `ReadableStream` 解析 SSE 訊框支援 `POST` 與自訂授權標頭）。
  - 免除 WebSocket 狀態機，輕鬆水平擴展！

</div>
</div>
</div>

<!--
SSE (Server-Sent Events) 定義於 WHATWG HTML Living Standard，其線路協定極度簡潔：回應標頭設為 Content-Type: text/event-stream 與 Cache-Control: no-cache，伺服器保持連線不關閉並持續寫入由 \n\n 分隔的純文字事件塊（支援 id、event、data 與 retry 四個欄位）。值得特別補充一個業界實戰細節：瀏覽器原生的 EventSource 建構子僅支援 GET 請求且無法直接附加自訂 Authorization Bearer 標頭，因此在現代 LLM AI API（如 OpenAI / Gemini Streaming API）中，後端仍輸出完全標準的 SSE text/event-stream 格式，而前端則以 fetch() 發送 POST + Authorization 標頭，再透過 response.body.getReader() 與 TextDecoder({ stream: true }) 逐塊解析 SSE 事件流，兼顧 POST 載荷、權限標頭與 HTTP 串流優勢。
-->

---
<!-- header: '6.5 超越 REST：GraphQL 與即時通訊' -->

## 6.5 WebSocket (`101 Upgrade`) 與 API 協定選型決策矩陣

<div class="card-deck">
<div class="two-columns">
<div class="card">

### WebSocket 握手與全雙工生命週期

1. **HTTP 升級請求**：用戶端發送 `GET /chat` 附帶 `Upgrade: websocket`、`Connection: Upgrade` 與 `Sec-WebSocket-Key`。
2. **協定切換**：伺服器回應 **`101 Switching Protocols`** 後，同一條 TCP 升級為**全雙工低延遲訊框通道**（支援 `ws://` 與加密 `wss://`）。
3. **工程維運挑戰**：長連線屬**有狀態 (Stateful)**，多台伺服器水平擴展時須搭配 Redis Pub/Sub 跨節點廣播與應用層 Ping/Pong 心跳偵測。

</div>
<div class="card">

### 全端 API 協定選型決策矩陣

| 系統需求特徵 | 首選協定 | 關鍵理由 |
| :--- | :---: | :--- |
| 資源 CRUD、公開快取 API | **REST + OpenAPI** | HTTP 快取、生態成熟、跨團隊門檻最低 |
| 多端複雜關聯資料切片 | **GraphQL** | 消除過度／不足擷取，前端自主取欄 |
| 公告、餘額監控、AI 串流 | **SSE** | 單向推播最輕量、自動重連 + `Last-Event-ID` |
| 聊天室、協作編輯、即時遊戲 | **WebSocket** | 毫秒級雙向低延遲與二進位訊框傳輸 |

</div>
</div>
</div>

<!--
WebSocket (RFC 6455) 透過 HTTP 101 Switching Protocols 完成初次握手後即脫離 HTTP 請求-回應框架，轉為輕量級雙向訊框協定，單筆訊息標頭開銷僅 2 至 14 位元組，非常適合每秒數十次雙向同步的聊天室、即時協作編輯器與連線遊戲。但也正因為 WebSocket 是長駐的有狀態 TCP 連線，當系統於 Ch08 進入中型與大型水平擴展階段時，會面臨跨機廣播（需引入 Redis Pub/Sub 或訊息佇列）、斷線重連風暴與負載平衡設定等額外複雜度。資工系工程師的架構素養體現在「依真實通訊需求選型」，同一系統往往會混合採用 REST（核心 CRUD）搭配 SSE（即時推播）或局部 WebSocket（聊天模組）。
-->

---
<!-- header: '6.6 課堂思辨、Lab 06 與總結' -->

## 概念核對問答 (CCQ 1)

<div class="ccq-columns">
<div class="ccq-text">

在選課系統 API 中，使用者點擊「加選」送出 `POST /api/enrollments`，但因校園網路瞬斷而未收到回應。若系統要防止用戶端重試造成重複扣名額，並以標準格式回報衝堂錯誤，下列哪一項設計最符合 REST 與現代 HTTP 規範？

- **A.** 改以 `GET` 傳遞學號與課號進行加選，並於衝堂時一律回傳 `200 OK` 搭配 `{ "error": true }` 欄位提示前端。
- **B.** 要求 `POST` 攜帶 `Idempotency-Key` 標頭確保重試安全，衝堂時回傳 `409 Conflict` 與 RFC 9457 `application/problem+json`。
- **C.** 仰賴 `POST` 本身具備的天然冪等性直接重送，衝堂時回傳 `500 Internal Server Error` 要求用戶端重新整理頁面。
- **D.** 將選課狀態寫入網址查詢字串交給 `PATCH` 處理，衝堂時回傳 `404 Not Found` 並於標頭附帶自訂錯誤代碼。

</div>
<div class="ccq-logo">
<div class="ccq-badge-card">
<div class="ccq-badge-icon">🧭</div>
<strong>CCQ 1</strong><br>
HTTP 方法冪等性<br>
Idempotency-Key<br>
RFC 9457 與狀態碼
</div>
</div>
</div>

<!--
本題檢測學生對 REST 資源語意、HTTP 冪等性與 RFC 9457 標準錯誤格式的綜合掌握。選項 A 違反了 GET 安全唯讀原則，且以 200 OK 掩蓋錯誤違反語意化狀態碼規範。選項 C 混淆了 HTTP 方法特性：POST 並非冪等方法，直接重試會造成重複加選，且選課衝堂屬於商業領域狀態衝突（4xx 用戶端狀態錯誤）而非伺服器未預期崩潰（500）。選項 D 誤將修改載荷塞入查詢字串且 404 代表資源不存在而非衝突。唯獨選項 B 正確使用 Idempotency-Key 賦予 POST 冪等重試防護，並以 409 Conflict 搭配 RFC 9457 application/problem+json 回報衝堂。正確答案為 B。
-->

---
<!-- header: '6.6 課堂思辨、Lab 06 與總結' -->

## 概念核對問答 (CCQ 2)

<div class="ccq-columns">
<div class="ccq-text">

前端頁面位於 `https://portal.fcu.edu.tw`，呼叫跨來源 API `https://api.fcu.edu.tw/api/enrollments`（含 `Content-Type: application/json`、`X-Client-Lab` 與 `credentials: 'include'`）時遭瀏覽器阻擋。下列哪一組伺服器端設定與診斷完全正確？

- **A.** 在前端 `fetch()` 加入 `mode: 'no-cors'` 繞過預檢，並在伺服器端回傳 `Access-Control-Allow-Origin: *` 允許全部跨來源請求。
- **B.** 由伺服器核准 `OPTIONS` 預檢並白名單回傳精確 `Origin`、`Access-Control-Allow-Credentials: true`、允許標頭與 `Vary: Origin`。
- **C.** 僅需在伺服器端回應 `Access-Control-Allow-Origin: *` 搭配 `Access-Control-Allow-Credentials: true`，即可免除 `OPTIONS` 預檢。
- **D.** 在前端刪除 `Origin` 請求標頭避免觸發同源政策，並於伺服器回傳 `304 Not Modified` 強制瀏覽器沿用上次快取結果。

</div>
<div class="ccq-logo">
<div class="ccq-badge-card">
<div class="ccq-badge-icon">🛡️</div>
<strong>CCQ 2</strong><br>
CORS Preflight<br>
Credentials 限制<br>
Vary: Origin 防汙染
</div>
</div>
</div>

<!--
本題檢核跨來源安全協定的四項關鍵觀念。由於請求同時帶有 application/json、自訂標頭 X-Client-Lab 與憑證 credentials: 'include'，瀏覽器必然發起 OPTIONS 預檢並要求精確來源授權。選項 A 的 mode: 'no-cors' 不僅無法送出 JSON 與自訂標頭，回應也會成為不可讀取的 opaque response；選項 C 踩中規範明確禁止的「Allow-Origin: * 與 Allow-Credentials: true 併用」地雷；選項 D 誤以為前端 JS 可以刪除受瀏覽器保護的 Forbidden Header (Origin)。唯獨選項 B 完整涵蓋 OPTIONS 預檢核准、白名單精確來源回傳、憑證旗標、允許標頭與防止 CDN 快取汙染的 Vary: Origin。正確答案為 B。
-->

---
<!-- header: '6.6 課堂思辨、Lab 06 與總結' -->

## 課堂雙人除錯診所 (CORS & Cache Clinic)

<div class="discussion-columns">
<div class="discussion-text">

請兩人一組，於 <strong>4 分鐘</strong>內診斷以下 <strong>3 個真實上線 API 故障</strong>，說出根本原因與伺服器端修補標頭：

1. **故障一：`curl` 正常，但瀏覽器 `POST` 遭攔截**
   - 前端送出 `POST /api/enrollments`（含 `X-Client-Lab: u06`），伺服器僅回傳 `Access-Control-Allow-Headers: Content-Type`，結果 Console 報 CORS 失敗。
2. **故障二：接入 CDN 後跨站隨機爆發 CORS 錯誤**
   - 後端依白名單動態回傳 `Access-Control-Allow-Origin: <origin>`，但漏寫 `Vary` 標頭，網域 B 的用戶偶爾收到網域 A 的回應遭瀏覽器拒絕。
3. **故障三：前端永遠讀不到 `ETag`，`304` 命中率為 0%**
   - 跨來源呼叫 `GET /api/courses` 在 DevTools 看得到 `ETag`，但前端 JS 呼叫 `res.headers.get('etag')` 永遠回傳 `null`！

</div>
<div class="discussion-logo">
<div class="ccq-badge-card">
<div class="ccq-badge-icon">🩺</div>
<strong>API Clinic</strong><br>
限時 4 分鐘<br>
診斷 3 大真實故障<br>
開出正確 HTTP 標頭
</div>
</div>
</div>

<!--
本頁課堂診所取材自業界上線最常耗費工程師數小時排查的三個 HTTP 標頭隱形陷阱：(1) 開發者以 curl 測試通過卻忽略了自訂標頭觸發瀏覽器 OPTIONS 預檢，必須將 X-Client-Lab 加入 Access-Control-Allow-Headers；(2) 多來源動態授權 API 若未附上 Vary: Origin，會讓 CDN 或共享快取把前一個來源的 CORS 回應錯發給另一個來源，產生極難重現的間歇性故障；(3) 跨來源回應中，ETag 並不屬於預設 CORS-safelisted response headers，因此儘管 DevTools Network 面板看得到它，前端 JavaScript 仍被遮蔽而讀到 null，必須加上 Access-Control-Expose-Headers: ETag 才能解鎖。這三項現象皆可在 Lab 06 的 server.mjs 除錯診所模式中親自重現。
-->

---
<!-- header: '6.6 課堂思辨、Lab 06 與總結' -->

## Lab 06 實作預覽：OpenAPI、CORS、ETag 與 SSE 儀表板

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 實習專案與雙模式體驗（零 `npm install`）

- 📖 **實習手冊**：[Lab 06 OpenAPI、CORS 與 SSE 實戰](../../lab.html?file=LabDemo/u06_api/lab06_rest_cors_sse.md)
- 🚀 **互動展示**：[API Contract & SSE Dashboard](../../LabDemo/u06_api/demo/index.html)

| 實驗模組 | 對應本章核心協定與實作 |
| :--- | :--- |
| **`openapi.yaml`** | OpenAPI 3.1 選課契約、Cursor 分頁與 RFC 9457 |
| **`server.mjs`** | 零相依 Node.js HTTP/SSE 伺服器（支援 `--clinic-bug`） |
| **ETag 304 實測** | `If-None-Match` 驗證命中 `304` 與加選後自動失效 |
| **SSE 即時串流** | `EventSource` 接收名額推播與 `Last-Event-ID` 補發 |

</div>
<div class="card">

### 上機實測與 AI 契約任務

1. **啟動真實本機伺服器**：執行 `node server.mjs`（連接埠 `:3060`），另開 `:8080` 頁面實測跨來源 CORS 預檢（未啟動時頁面亦自動啟用**瀏覽器互動模擬器**）。
2. **觸發 RFC 9457 與冪等鍵**：加選衝堂課 `CS302` 看 `409 Conflict`；產生 `Idempotency-Key` 連送兩次 `SE310` 驗證防重複扣額。
3. **CORS Clinic 實戰**：改跑 `node server.mjs --clinic-bug`，用 DevTools 抓出遺漏的標頭。
4. **🤖 AI Spec-Driven**：以 `openapi.yaml` 驅動 Antigravity 產出自動化契約驗證腳本。

</div>
</div>
</div>

<!--
Lab 06 設計兼顧「深度協定實測」與「課堂零阻礙演示」雙重目標。在完整實驗環境下，學生僅需執行零相依的 node server.mjs 即可啟動完全遵循 openapi.yaml 的 REST + SSE 伺服器，並藉由不同埠號 (:8080 呼叫 :3060) 在 Chrome DevTools Network 面板親眼檢視真實的 OPTIONS 預檢封包、304 Not Modified 空本文回應、429 Retry-After 與 SSE 事件流；而在無法啟動本機 Node.js 程序的環境（例如直接開啟 GitHub Pages 線上教材），前端儀表板會自動偵測並無縫降級為規格一致的瀏覽器互動模擬器，確保全班學生隨時都能親手操作每一項協定行為。
-->

---
<!-- header: '6.6 課堂思辨、Lab 06 與總結' -->

## 本章參考解答與核心總結 (Reference Answers & Summary)

<div class="card-deck">
<div class="two-columns">
<div class="card">

### CCQ 與除錯診所參考解答

- **CCQ 1 正解：B**
  - `POST` 非冪等須靠 `Idempotency-Key` 防重試扣額；衝堂屬狀態衝突應回 `409 Conflict` 與 RFC 9457 `application/problem+json`。
- **CCQ 2 正解：B**
  - 含 JSON／自訂標頭與憑證時，須由後端核准 `OPTIONS`、白名單回傳精確 `Origin`、`Allow-Credentials: true`、允許標頭與 `Vary: Origin`。
- **API Clinic 3 大修補標頭**
  1. `Access-Control-Allow-Headers` 補上 `X-Client-Lab`；
  2. 動態 `Allow-Origin` 必補 `Vary: Origin`；
  3. 補上 `Access-Control-Expose-Headers: ETag`。

</div>
<div class="card">

### Ch06 Web API 工程心法總結

- **REST 紀律**：名詞 URI、善用冪等性與 `Idempotency-Key`、精準狀態碼與 RFC 9457 統一錯誤格式。
- **契約先於程式碼**：用 `openapi.yaml` 讓前後端與 AI 代理對齊單一真相來源（銜接 Ch07 雙後端實作！）。
- **善用 HTTP 內建能力**：`Cache-Control` + `ETag` 304 降載、Cursor 分頁防漂移、`429` 限流護盤。
- **依通訊方向務實選型**：CRUD 用 REST、多端聚合看 GraphQL、單向推播與 AI 串流用 SSE、高頻雙向用 WebSocket。

</div>
</div>
</div>

<!--
本頁彙整本章隨堂測驗與除錯診所之標準解答，並提煉四大 Web API 系統設計原則。本章所建立的 OpenAPI 3.1 契約與 HTTP 通訊模型將直接銜接下一章（Ch07 後端架構典範與 Express ⇄ FastAPI 雙後端契約對照），屆時我們將以兩種截然不同的後端語言實作同一份介面契約，親眼見證「前端零修改、一鍵抽換後端」的契約解耦威力，同時於 Ch08 與 Ch09 進一步擴展至分散式快取架構與縱深資安防禦。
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
