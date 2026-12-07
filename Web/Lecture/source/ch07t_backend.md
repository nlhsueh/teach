# 第 7 章：後端架構典範、雙語言 API 實戰與身分驗證

> **課程名稱**：網頁程式設計 (Web Programming)
> **授課教師**：薛念林 教授（逢甲大學資訊工程學系）
> **章節主題**：Backend Paradigms, Dual APIs (Express & FastAPI) & Auth
> **搭配實習**：[Lab 07：Express ⇄ FastAPI 雙後端契約與身分驗證實戰](../../LabDemo/u07_backend/lab07_dual_backend_auth.md)

---

## 本章學習目標 (Learning Objectives)

閱讀完本章講義並完成對應上機實習後，學習者應具備以下後端系統工程核心能力：

1. **後端架構典範選型**：理解伺服器端為何呈現多元語言生態，能剖析經典全端單體（以 Python Django MVT 為代表）與 API 優先微框架的工程紅利與取捨，建立不盲目過度設計（YAGNI）的架構判斷力。
2. **雙語言同契約與潔淨分層**：熟練 **Router / Controller ➔ Service ➔ Repository** 三層架構，並能並排對照 **Node.js (Express)** 與 **Python (FastAPI)** 的中介層／依賴注入、Schema 驗證與非同步並發模型。
3. **資料持久化與效能診斷**：掌握關聯式 SQL（PostgreSQL / SQLite）與 NoSQL（Redis / MongoDB）的選型邏輯，全面採用參數化查詢防範 SQL Injection，並能運用 `EXPLAIN QUERY PLAN` 驗證複合索引與消除 **N+1 查詢陷阱**。
4. **身分認證、授權與狀態保存**：精準區分 AuthN (`401`) 與 AuthZ (`403`，含 RBAC 與物件所有權)，實作加鹽慢速雜湊（`Argon2id` / `scrypt` / `bcrypt`），並權衡集中式 Redis Session (`HttpOnly` Cookie) 與無狀態 JWT（Access + Refresh Token 輪替）。
5. **聯邦授權協定**：理解 **OAuth 2.0 (Authorization Code + PKCE)** 與 **OpenID Connect (OIDC)** 的角色分工、權杖差異與實務資安防線。

---

## 7.1 後端架構光譜與全端單體解析

### 7.1.1 為什麼後端呈現多元語言生態？

前端開發受限於瀏覽器開放標準，所有瀏覽器皆原生執行 HTML、CSS 與 JavaScript（及 WebAssembly），因此生態高度收斂。相反地，後端程式運行於開發團隊自行掌控的伺服器或雲端容器中——只要能透過 TCP/HTTP 說出標準協定（HTML、JSON、SSE、WebSocket 或 gRPC），即可依團隊專長與領域函式庫選用 Python、Node.js、Java、Go、Ruby、PHP 或 C#。

無論採用哪種程式語言，Web 後端皆承擔四大核心職責：
1. **協定介面與輸入防線**：路由分派、請求標頭與 JSON Schema 嚴格驗證（永遠不可信任客戶端輸入）。
2. **商業規則與交易一致性**：執行領域邏輯，確保跨資料表異動符合 ACID 交易特性。
3. **安全信任邊界**：負責身分認證、角色／資源所有權授權，以及資料庫密碼與 API 機密金鑰保管。
4. **持久化與外部整合**：操作資料庫、集中式快取（Redis）、訊息佇列與第三方金流／AI 服務。

### 7.1.2 經典全端單體深度解析：Python Django (MVT)

在投入前後端分離之前，資工系工程師必須先認識歷久不衰的**經典全端單體（Batteries-Included Full-Stack Monolith）**典範，代表框架包括 **Python Django**、**Ruby on Rails** 與 **PHP Laravel**。

Django 採用 **MVT (Model-View-Template)** 分層模式：
- **URLconf**：依請求路徑比對並分派至對應 View。
- **View**：扮演類似傳統 MVC 中 Controller 的角色，負責權限檢核、呼叫 Model 查詢資料並決定回應內容。
- **Model (ORM)**：以 Python 類別宣告資料結構，內建 **Migrations** 自動產生跨資料庫版本化 SQL 遷移腳本。
- **Template**：在伺服器端將資料安全渲染為完整 HTML（預設啟用自動跳脫以防禦 XSS）。

Django 最具工程價值的特色在於「**電池全含 (Batteries-Included)**」：開箱即內建 ORM、自動生成的後台管理系統 (`django.contrib.admin`)、加鹽密碼雜湊（PBKDF2 / Argon2）、Session Cookie 與 **CSRF Token** 中介層。以下精簡範例即可完成資料表定義、後台管理與受登入保護之 HTML 頁面：

```python
# models.py — 一份模型同時驅動資料表與 Admin 後台
class Course(models.Model):
    code = models.CharField(max_length=16, unique=True)
    title = models.CharField(max_length=120)

# views.py — 驗證登入後由伺服器直接渲染語意 HTML
@login_required
def course_list(request):
    courses = Course.objects.order_by("code")
    return render(
        request, "courses.html", {"courses": courses}
    )
```

### 7.1.3 全端單體 vs 前後端分離的工程權衡（銜接 Ch08）

許多開發者誤以為「前後端完全分離（SPA ＋ 獨立 API）」必然優於全端單體。事實上，前後端分離帶來了雙程式庫維護、CORS 預檢組態、型別與驗證邏輯重複撰寫，以及版本發布不同步等額外成本。

- **優先選用全端單體的情境**：2–5 人小型團隊、限期交付 MVP、以表單／內容／管理後台為主的企業或校園系統。HTML 與 API 天然同源（零 CORS 問題），單一 Git Commit 即可原子性部署資料表與畫面。
- **適合切換為 API 分離架構的情境**：同一套後端須同時支援 Web SPA、原生 iOS/Android App 與外部夥伴串接；前端具備高度複雜的本地互動狀態（如設計工具、即時協作看板）；或團隊需讓 React/Vue 前端與 Python AI/ML 服務各自獨立擴展。

> 💡 **銜接 Ch08 架構演進原則**：業界最穩健的演進路徑通常是「**先以模組化單體快速驗證需求 ➔ 待真實流量與組織規模成長，再逐步引入負載平衡、快取與獨立服務**」，切忌在專案第一天就過度設計。

### 7.1.4 當代後端四大典範選型矩陣

| 比較構面 | Django / Rails / Laravel | Node.js (Express) | Python (FastAPI) | Spring Boot / NestJS | Next.js / Nuxt |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **架構典範** | 經典全端單體 | API 優先微框架 | 現代非同步 API | 企業級強型別 DI | 現代 JS 全端框架 |
| **核心語言** | Python / Ruby / PHP | JavaScript / TS | Python 3.10+ | Java / TypeScript | TypeScript / JS |
| **預設輸出** | 伺服器 HTML 模板 | JSON API | JSON API + `/docs` | JSON API / 企業服務 | SSR + Hydration |
| **內建能力** | ORM、Admin、Auth、CSRF | 極簡核心、自選外掛 | Pydantic、DI、OpenAPI | DI 容器、安全、交易 | 檔案路由、快取 |
| **最佳場景** | 小團隊 MVP、後台系統 | 輕量微服務、JS 同語 | AI/資料科學 API | 大型跨團隊企業核心 | SEO 商務全端站 |

---

## 7.2 雙後端並排實戰（Node.js Express ⇄ Python FastAPI）

### 7.2.1 跨語言共通基石：潔淨三層架構 (Clean Layering)

無論使用 Express 或 FastAPI，新手最常見的反模式是將 HTTP 參數解析、權限判斷與 SQL 字串全部塞進同一個路由函式，導致商業邏輯無法脫離網路進行單元測試，也極易遺漏安全檢查。潔淨後端嚴格切分三層職責：

| 架構層級 | 核心職責 | 嚴格禁止事項 |
| :--- | :--- | :--- |
| **1. Router / Controller** | 解析路徑／標頭／Cookie／Body、呼叫 Service、轉換狀態碼 | 禁止直接撰寫 SQL 或塞入複雜商業決策 |
| **2. Service（領域層）** | 執行商業規則、RBAC 角色檢核、所有權驗證、密碼雜湊 | 禁止直接相依 Express `req`/`res` 或 SQL 語法 |
| **3. Repository / DAO** | 封裝 100% 參數化 SQL 查詢與資料庫連線管理 | 禁止包含 HTTP 狀態碼或跨領域業務邏輯 |

### 7.2.2 請求管線對照：Express Middleware vs FastAPI `Depends()`

**Node.js Express** 採用線性**責任鏈 (Chain of Responsibility)**，透過 `app.use()` 註冊全域中介層並呼叫 `next()` 往下交棒；路由層亦可依序串接多個守衛函式：

```javascript
// Express：全域耗時中介層 + 路由串接 AuthN / RBAC 守衛
app.use((req, res, next) => {
  const start = process.hrtime.bigint();
  const origEnd = res.end.bind(res);
  res.end = (...args) => {
    const ms = Number(process.hrtime.bigint() - start) / 1e6;
    if (!res.headersSent) {
      res.setHeader('X-Response-Time', `${ms.toFixed(2)}ms`);
    }
    return origEnd(...args);
  };
  next();
});

app.get(
  '/api/admin/audit',
  requireAuth,
  requireRole('admin'),
  handler
);
```

**Python FastAPI** 除了支援 ASGI HTTP 中介層外，更透過宣告式**依賴注入 (`Depends()`)** 將驗證與授權寫成可組合、具靜態型別且能自動反映於 OpenAPI 文件中的依賴樹：

```python
# FastAPI：ASGI 中介層 + 宣告式 Depends() 權限注入
@app.middleware("http")
async def add_timing(request: Request, call_next):
    t0 = time.perf_counter()
    res = await call_next(request)
    ms = (time.perf_counter() - t0) * 1000
    res.headers["X-Response-Time"] = f"{ms:.2f}ms"
    return res

def require_admin(auth=Depends(get_current_auth)) -> dict:
    _, user = auth
    if user["role"] != "admin":
        raise HTTPException(status_code=403, detail="Admin only")
    return user

@app.get("/api/admin/audit")
def admin_audit(admin: dict = Depends(require_admin)):
    return service.get_admin_audit(admin)
```

### 7.2.3 輸入 Schema 驗證對照：Zod vs Pydantic v2

- **Express + Zod**：Express 核心不內建請求體型別驗證，實務上搭配 `zod` 或 `valibot` 撰寫 Schema 驗證器（驗證失敗統一回應 `422 Unprocessable Entity`），並需另裝外掛才能生成 OpenAPI 規格。
- **FastAPI + Pydantic v2**：以 Python 型別標註宣告 `BaseModel`，即可同時獲得**單一真相來源 (Single Source of Truth)**——請求進入路由前由 Rust 加速引擎自動驗證並回傳 `422`，同時自動生成即時可測試的 **`/docs` Swagger UI**。

```python
class CreateTaskRequest(BaseModel):
    title: str = Field(min_length=1, max_length=120)
    priority: int = Field(default=3, ge=1, le=5)
```

### 7.2.4 執行期並發模型：Node.js Event Loop vs Python ASGI

| 比較項目 | Node.js (Express) | Python FastAPI (Uvicorn / ASGI) |
| :--- | :--- | :--- |
| **I/O 並發機制** | 單執行緒 Event Loop + `libuv` 非阻塞 I/O | `asyncio` 事件迴圈（`async def`） |
| **同步阻塞處理** | 主執行緒嚴禁同步重運算，會凍結全部請求 | 一般 `def` 路由由 FastAPI 自動派至**執行緒池** |
| **最常見效能地雷** | 在主執行緒執行同步加密、壓縮或大迴圈 | 在 `async def` 路由內誤用同步 `sqlite3` / `requests` |
| **CPU 密集擴展** | `Worker Threads` 或獨立背景佇列 Worker | 多工作進程（`--workers N`）繞開 GIL |

> ⚠️ **FastAPI 實務關鍵守則**：若路由函式內部呼叫的是同步資料庫驅動（例如標準函式庫 `sqlite3`），請宣告為一般 **`def`** 而非 `async def`，讓 FastAPI 自動放入外部執行緒池，避免卡死整個 ASGI 事件迴圈。

### 7.2.5 契約優先威力：「前端零修改，一鍵抽換後端」

依據**依賴反轉原則 (Dependency Inversion Principle)**，前端與後端應共同依賴抽象的 HTTP / OpenAPI 契約而非彼此實作語言。在 `LabDemo/u07_backend/` 中，`demo-node/server.mjs` (`:3001`) 與 `demo-python/main.py` (`:8000`) 實作完全一致的 10 個端點、狀態碼（`200`/`201`/`401`/`403`/`404`/`409`/`422`）與 JSON 欄位。透過單一零依賴測試腳本 `contract_test.mjs`，即可證明兩套異質後端 100% 行為等價，前端 `demo-client` 僅需切換目標 URL 即可無縫抽換引擎。

---

## 7.3 資料持久化、索引設計與 N+1 查詢陷阱

### 7.3.1 關聯式 SQL vs 非關聯式 NoSQL 選型指南

| 資料庫類別 | 代表系統 | 核心特性 | 最佳適用場景 |
| :--- | :--- | :--- | :--- |
| **關聯式 SQL** | PostgreSQL、SQLite | 嚴格 Schema、外鍵約束、`JOIN`、完整 **ACID** | 會員、選課、訂單、金流帳務等系統核心主資料 |
| **鍵值 NoSQL** | Redis | 記憶體極速讀寫（`< 1ms`）、原生 TTL 過期 | 集中式 Session、熱點快取、API 限流計數器 |
| **文件型 NoSQL** | MongoDB | 彈性巢狀 JSON/BSON 文件、易水平分片 | 結構多變之商品規格、日誌事件、內容草稿 |

> 🧭 **工程預設準則**：超過 90% 的應用核心資料具有明確關聯與一致性要求，建議一律以**關聯式資料庫（PostgreSQL / SQLite）作為主要事實來源**，再搭配 **Redis** 承載高速 Session 與快取。

### 7.3.2 參數化查詢防禦 SQL Injection 與 ORM 權衡

切勿將使用者輸入直接拼接進 SQL 字串（例如 `f"WHERE username = '{user}'"`），否則攻擊者輸入 `' OR 1=1 --` 即可篡改語意繞過登入或竊取整張資料表。**參數化查詢 (Prepared Statements)** 將 SQL 語法骨架與資料參數徹底分離，資料庫先編譯查詢計畫再代入純資料值，從根源杜絕注入風險：

```python
# 正確做法：使用 ? 佔位符綁定參數，嚴禁字串拼接
row = conn.execute(
    "SELECT id, username, password_hash "
    "FROM users WHERE username = ?",
    (username,),
).fetchone()
```

在資料存取抽象層級上：**Raw SQL** 掌控力最高但樣板較多；**Query Builder**（Knex / Kysely）兼顧可讀性與效能；**ORM**（Django ORM / SQLAlchemy / Prisma）開發與遷移效率最高，但可能掩蓋低效查詢。使用 ORM 的前提是工程師能檢視其產生的實際 SQL。

### 7.3.3 資料庫索引 (`EXPLAIN QUERY PLAN`) 與 N+1 查詢問題

關聯式資料庫預設採用 **B-Tree / B+Tree 索引**，能將等值與範圍條件的查詢複雜度由線性全表掃描 `O(N)` 壓低至 `O(log N)`。設計複合索引時應遵循**最左前綴原則 (Leftmost Prefix Rule)**，將高選擇性的等值過濾欄位放於前方，排序欄位接續其後，並透過 `EXPLAIN QUERY PLAN` 實證是否由 `SCAN` 轉為 `SEARCH USING INDEX`：

```sql
CREATE INDEX idx_tasks_owner_status
  ON tasks(owner_id, status, priority DESC);

EXPLAIN QUERY PLAN
SELECT * FROM tasks
WHERE owner_id = 42 AND status = 'todo'
ORDER BY priority DESC;
```

另一項常見效能殺手為 **N+1 查詢問題**：應用程式先發 1 次 SQL 取得 N 位使用者，接著在迴圈內對每位使用者各發 1 次 SQL 查詢其任務清單，造成 `1 + N` 次網路與資料庫往返。正確解法是以單次 `LEFT JOIN` 或批次 `WHERE owner_id IN (...)`（於 ORM 中對應 Eager Loading 如 `select_related` / `prefetch_related`）將往返次數降至常數 `O(1)`。

---

### 概念核對問答 (CCQ 1)

某三人新創團隊須於六週內推出具備管理後台與關聯式帳務表的校園服務，且上線後發現「清單頁先查 200 位會員，再於迴圈內逐筆查每位會員訂單」導致延遲飆升。下列哪一組架構選型與效能對策最為恰當？

- **A.** 採用全端單體框架（如 Django）整合 ORM、模板與 Admin 加速交付，並改用 `JOIN` 或批次 `IN` 查詢消除 N+1 瓶頸。
- **B.** 拆分多組微服務與獨立前端 SPA 降低初期開發成本，並把迴圈內逐筆 SQL 查詢改為 `async/await` 循序等待消除瓶頸。
- **C.** 採用純無資料庫架構將會員與訂單改存於 `localStorage`，並於每次迴圈查詢前手動建立重複複合索引以加速讀取。
- **D.** 採用前後端分離搭配無結構純文字檔儲存帳務資料，並於每個 HTTP 請求中關閉連線池與外鍵約束來消除查詢延遲。

---

## 7.4 認證、授權與狀態管理權衡

### 7.4.1 AuthN vs AuthZ 與安全密碼學雜湊

後端必須明確區分兩層信任檢核並回傳對應的標準 HTTP 狀態碼：
- **身分認證 (Authentication, AuthN)**：驗證「你是誰？」（帳密、Passkey、OAuth 權杖）。未提供憑證、憑證過期或驗簽失敗，一律回傳 **`HTTP 401 Unauthorized`**。
- **權限授權 (Authorization, AuthZ)**：驗證已登入者「能否執行此操作？」，包含 **RBAC 角色控管**（僅 `admin` 可讀 `/api/admin/audit`）與**物件所有權檢核**（一般使用者僅能讀寫 `ownerId === req.user.id` 之任務，防止 IDOR 越權）。權限不足一律回傳 **`HTTP 403 Forbidden`**。

在密碼儲存方面，**嚴禁儲存明文密碼，亦嚴禁使用 MD5、SHA-1 或單純 SHA-256 等高速雜湊演算法**（現代 GPU 每秒可窮舉數十億次 SHA-256）。實務上必須採用抗暴力破解且具記憶體困難特性（Memory-Hard）的金鑰衍生函式：**`Argon2id`**（首選）、**`scrypt`**（Node.js `node:crypto` 與 Python `hashlib` 原生內建）或 **`bcrypt`**，並落實三項要點：
1. 每組帳號配發 16 bytes 以上**獨立隨機鹽值 (Salt)**，徹底消除彩虹表攻擊。
2. 調整運算成本參數拉高離線破解門檻。
3. 驗證比對時使用**常數時間比較函式**（Node `crypto.timingSafeEqual` / Python `hmac.compare_digest`）防止時序側通道洩漏。

### 7.4.2 伺服器端 Session Cookie vs 無狀態 JWT

由於 HTTP 為無狀態協定，現代 Web 系統主要透過以下兩種模型維持跨請求登入狀態：

1. **伺服器端 Session ＋ `HttpOnly` Cookie**：
   登入後由伺服器產生高熵隨機識別碼 `sid`，將 `(sid ➔ userId, expiresAt)` 寫入資料庫或集中式 **Redis**，並透過標頭下發安全 Cookie：
   `Set-Cookie: __Host-sid=...; HttpOnly; Secure; SameSite=Lax; Path=/`
   因 `HttpOnly` 阻擋前端 JavaScript 透過 `document.cookie` 讀取，可有效降低 XSS 竊取憑證風險；且登出或停權時只要刪除 Redis/DB 紀錄，憑證即於毫秒內全球失效。
2. **無狀態 JWT (JSON Web Token, RFC 7519)**：
   結構為 `Header.Payload.Signature` 三段 Base64URL 字串。須特別注意 **Payload 僅經編碼而未加密**，任何人均能解碼閱讀，簽章確保的是不可竄改性（Integrity）而非機密性。由於 JWT 在 `exp` 到期前無法單靠伺服器直接作廢，安全實踐一律採用「**短效 Access Token（5–15 分鐘，存於記憶體）＋ 長效 Refresh Token（存於 `HttpOnly` Cookie 並於每次換發時執行輪替與重放偵測）**」。

| 評估構面 | 集中式 Session (Redis + `HttpOnly` Cookie) | 無狀態 JWT (Bearer Access + Refresh) |
| :--- | :--- | :--- |
| **即時登出與停權** | ✅ 極佳（刪除 Redis 鍵值瞬間失效） | ⚠️ 須靠短效期或額外黑名單補償 |
| **水平擴展能力** | 透過共用 Redis 輕鬆水平擴展（禁存單機 RAM） | ✅ 任一節點憑密鑰／公鑰即可離線驗簽 |
| **XSS 竊取風險** | ✅ `HttpOnly` 阻擋 JS 存取 | ❌ 若誤存 `localStorage`，遇 XSS 即遭竊 |
| **CSRF 防護** | 須搭配 `SameSite=Lax/Strict`（或 CSRF Token） | ✅ 置於 `Authorization` 標頭不自動隨跨站送出 |
| **最佳適用情境** | 傳統網頁、全端單體、嚴格撤銷需求系統 | 行動 App、跨網域微服務、OAuth / OIDC 生態 |

---

### 概念核對問答 (CCQ 2)

某金融課程入口系統要求「帳號被停權或使用者按下全部裝置登出時，既有憑證必須在 1 秒內立即失效」，且未來計畫部署多台後端實例做水平擴展。下列哪一種狀態與驗證設計最符合需求？

- **A.** 簽發 7 天效期的無狀態 JWT 並存入 `localStorage`，登出時僅刪除前端儲存值即可讓所有伺服器立即拒絕舊憑證。
- **B.** 採用集中式 Redis 保存伺服器端 Session 搭配 `HttpOnly` Cookie，登出或停權時刪除 Redis 鍵值即可跨實例即時撤銷。
- **C.** 將伺服器端 Session 存放於各台後端進程的本機記憶體雜湊表，無需共用儲存即可讓負載平衡器隨機導流至任意節點。
- **D.** 將使用者帳號與明文密碼以 Base64 編碼後寫入一般 Cookie，每次請求時由後端直接解碼比對即可兼顧擴展與撤銷。

---

## 7.5 聯邦授權協定：OAuth 2.0 與 OpenID Connect (OIDC)

### 7.5.1 OAuth 2.0 (Authorization Code + PKCE) 運作流程

**OAuth 2.0 (RFC 6749)** 是標準化的「委派授權」協定，讓使用者（Resource Owner）在不把 Google 或 GitHub 帳號密碼交給第三方應用（Client）的前提下，由授權伺服器（Authorization Server）核發限定權限範圍（Scope）的存取權杖給資源伺服器（Resource Server）。

現代 Web 與行動 App 一律採用 **Authorization Code + PKCE (RFC 7636)** 流程：
1. **產生挑戰碼**：Client 先生成高熵亂數 `code_verifier`，計算其 SHA-256 雜湊為 `code_challenge`，並產生防 CSRF 的隨機 `state` 存入工作階段。
2. **導向授權與同意**：瀏覽器導向授權伺服器並附帶 `client_id`、`redirect_uri`、`scope`、`state` 與 `code_challenge`，使用者完成登入與授權確認。
3. **回傳一次性授權碼**：授權伺服器重導向回 `redirect_uri`，僅在查詢參數帶回極短效的 `code` 與原樣 `state`（絕不直接在網址中回傳 Access Token）。
4. **背景通道換取權杖**：Client 先驗證 `state` 一致，再以點對點 HTTPS 請求攜帶 `code` 與原始 `code_verifier` 向授權伺服器換取 `Access Token`。即使攻擊者攔截網址中的 `code`，因無法提供對應之 `code_verifier`，仍無法冒領權杖。

### 7.5.2 OpenID Connect (OIDC) 與五大聯邦資安守則

純 OAuth 2.0 解決的是「能否存取某 API（授權 AuthZ）」；**OpenID Connect (OIDC)** 則疊加於 OAuth 2.0 之上補齊標準化的「**身分認證層 (AuthN)**」。當 Client 請求包含 `scope=openid profile email` 時，身分提供者除核發 `Access Token` 外，還會核發一枚經非對稱簽章的 JWT——**`ID Token`**（含標準聲明 `iss`、`sub`、`aud`、`exp`、`nonce`）。後端透過 IdP 公開的 **JWKS** 公鑰驗證簽章與所有聲明無誤後，即可安全建立本機登入 Session。

實作聯邦登入時必須嚴守五大防線：
1. 全面淘汰舊式 **Implicit Flow (`response_type=token`)**，避免權杖曝露於瀏覽器網址 `#hash`。
2. 強制產生並驗證 **`state`** 參數，防禦登入型 CSRF。
3. 強制啟用 **PKCE (`code_challenge_method=S256`)**。
4. 在授權伺服器設定精確比對的 **`redirect_uri`**，杜絕開放重導向竊取授權碼。
5. 後端完整檢核 `ID Token` 的簽章、`iss`、`aud`、`exp` 與 `nonce`。

---

## 7.6 課堂思辨、課後作業與參考解答

### 課堂設計思辨 (Pair Design Exercise)

1. **Middleware 順序推演**：現有四個處理單元 `[A] X-Response-Time`、`[B] requireAuth`、`[C] requireRole('admin')`、`[D] CORS 處理`。請排出正確註冊順序，並說明若將 `[B]` 排在 `[D]` 之前會導致何種跨源故障？
2. **複合索引設計**：針對 `tasks(id, owner_id, status, priority, created_at)` 的高頻查詢 `WHERE owner_id = ? AND status = 'todo' ORDER BY priority DESC`，應如何排列複合索引欄位？

### 課後延伸練習 (Exercise 07)

1. **雙語言實作與 AI 遷移契約驗收**：於 `demo-node` 或 `demo-python` 二選一新增端點 `GET /api/tasks/stats`（回傳 `{ "total", "todo", "done" }` 統計），再以 `.agents/rules/backend-clean.md` 引導 Antigravity 遷移至另一套語言，最後擴充 `contract_test.mjs` 驗證兩套後端 100% 通過所有測項。
2. **10 萬筆資料索引基準實驗**：執行 Lab 07 Step 5 的 SQLite 基準腳本，記錄有／無索引的 `EXPLAIN QUERY PLAN` 輸出文字與 50 次查詢總耗時倍率，並撰寫一段工程結論。

### 參考解答與詳細解析

1. **CCQ 1 正解：A**
   - 三人團隊於六週內須交付含管理後台與關聯帳務表的系統，採用全端單體（如 Django）可免除 CORS、雙程式庫漂移與手刻後台的時間成本，遠勝過早拆微服務（B）；而將迴圈內逐筆 SQL 查詢改寫為單次 `JOIN` 或批次 `IN` 查詢，方能將 `1 + 200` 次往返降回常數次往返，徹底消除 N+1 瓶頸。
2. **CCQ 2 正解：B**
   - 7 天效期的無狀態 JWT（A）無法於登出或停權時讓已複製的舊憑證於 1 秒內失效，且 `localStorage` 易受 XSS 竊取；單機記憶體 Session（C）無法跨實例共享，水平擴展時會造成使用者頻繁掉線；Base64 明文帳密 Cookie（D）屬嚴重資安漏洞。唯獨集中式 Redis Session 搭配 `HttpOnly` Cookie（B）同時滿足多節點水平擴展、防 XSS 讀取與即時強制撤銷。
3. **課堂設計思辨解答**
   - **正確管線順序**：`[A] X-Response-Time`（最外層量測完整耗時）➔ `[D] CORS` ➔ `[B] requireAuth` ➔ `[C] requireRole('admin')`。若將 `requireAuth` 置於 CORS 之前，瀏覽器自動送出且**不含認證標頭**的 Preflight `OPTIONS` 請求將直接遭回傳 `401`，導致所有跨源 API 呼叫全數失敗。
   - **複合索引建議**：`CREATE INDEX idx_tasks_owner_status_prio ON tasks(owner_id, status, priority DESC);`。將等值過濾欄位 `(owner_id, status)` 置於前導符合最左前綴原則，並接續排序欄位 `priority DESC`，可同時免除全表 `SCAN` 與額外 `USE TEMP B-TREE FOR ORDER BY` 排序開銷。

---

## 本章重點整理與實作延伸

請開啟 [Lab 07 實習手冊](../../LabDemo/u07_backend/lab07_dual_backend_auth.md) 與 [一鍵抽換後端互動工作台](../../LabDemo/u07_backend/demo-client/index.html)，實際啟動 `demo-node (:3001)` 與 `demo-python (:8000)` 並以 `contract_test.mjs` 進行雙語言黑箱契約驗收，為下一章（Ch08 Web 系統架構演進：從小型單體到中型快取與大型分散式系統）奠定扎實的後端工程基石。
