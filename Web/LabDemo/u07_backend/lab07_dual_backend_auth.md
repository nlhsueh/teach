# Lab 07：雙語言後端契約實戰（Express ⇄ FastAPI）、身分驗證與索引壓測

> **課程名稱**：網頁程式設計 (Web Programming)
> **授課教師**：薛念林 教授（逢甲大學資訊工程學系）
> **實作專案**：Dual-Backend Auth & Task API（Node.js Express ⇄ Python FastAPI）
> **參考範例**：[`demo-node/server.mjs`](./demo-node/server.mjs)｜[`demo-python/main.py`](./demo-python/main.py)｜[`contract_test.mjs`](./contract_test.mjs)｜[`demo-client/index.html`](./demo-client/index.html)

---

## 1. 實驗目標與核心能力 (Learning Objectives)

完成本實習後，你將親手驗證「**契約優先 (Contract-First)** 與**潔淨分層架構 (Clean Layering)**」如何讓前端零修改、無縫抽換不同語言之後端引擎，並建立正確的資安與資料庫效能直覺：

1. **雙語言同契約實作**：在 **Node.js (Express)** 與 **Python (FastAPI + Pydantic v2)** 分別實作 100% 相同之 RESTful API 契約、狀態碼與 JSON 回應結構。
2. **潔淨三層架構**：嚴格區分 **Router / Controller**（HTTP 介面）、**Service**（商業規則與權限檢查）與 **Repository / DAO**（參數化 SQLite 存取），避免商業邏輯與 SQL 散落於路由中。
3. **中介層與依賴注入**：對照實作 Express `app.use()` 中介層責任鏈與 FastAPI `Depends()` 依賴注入，並統一輸出 `X-Response-Time` 與 `X-Backend-Engine` 標頭。
4. **安全認證與授權 (AuthN / AuthZ)**：以加鹽 `scrypt` 雜湊密碼（常數時間比對）、實作 `HttpOnly` Cookie ＋ Bearer Token 工作階段、即時登出撤銷，以及 RBAC (`admin`) 與物件所有權 (`ownerId`) 雙重防護。
5. **資料庫索引實測**：透過 SQLite `EXPLAIN QUERY PLAN` 實證 10 萬筆資料在有／無索引下的掃描策略與查詢延遲差異。

---

## 2. 專案檔案架構與統一 API 契約

本實驗所有程式碼位於 `LabDemo/u07_backend/` 目錄下：

| 路徑 | 角色與執行埠號 | 核心技術重點 |
| :--- | :--- | :--- |
| `demo-node/server.mjs` | Node.js + Express (`:3001`) | `app.use()` 中介層、`node:crypto` `scrypt`、`node:sqlite` |
| `demo-python/main.py` | Python + FastAPI (`:8000`) | Pydantic v2 驗證、`Depends()`、自動 `/docs`、`sqlite3` |
| `contract_test.mjs` | 零依賴自動化契約測試腳本 | 針對 `:3001` 與 `:8000` 執行 15 項同規格驗收 |
| `demo-client/index.html` | 一鍵抽換後端互動前端 | 切換模擬器 / Express / FastAPI，即時檢視回應契約 |

### 雙後端共用 API 契約規格表

兩套後端必須對下列 10 個端點回傳**完全一致的 HTTP 狀態碼與 JSON 欄位名稱**：

| 方法與路徑 | 權限要求 | 成功狀態碼 | 常見錯誤碼 |
| :--- | :--- | :---: | :--- |
| `GET /api/health` | 公開 | `200` | — |
| `POST /api/auth/register` | 公開 | `201` | `409` 重複、`422` 格式錯 |
| `POST /api/auth/login` | 公開 | `200` | `401` 帳密錯、`422` 缺欄位 |
| `POST /api/auth/logout` | 需登入 | `200` | `401` 未驗證 |
| `GET /api/auth/me` | 需登入 | `200` | `401` 未驗證或已撤銷 |
| `GET /api/tasks` | 需登入 | `200` | `401`（學生僅見自己任務） |
| `POST /api/tasks` | 需登入 | `201` | `401`、`422` 標題/優先權錯 |
| `PATCH /api/tasks/:id` | 擁有者/管理員 | `200` | `401`、`403` 越權、`404` |
| `DELETE /api/tasks/:id` | 擁有者/管理員 | `200` | `401`、`403` 越權、`404` |
| `GET /api/admin/audit` | 僅 `admin` | `200` | `401`、`403` 非管理員 |

> 💡 **內建示範帳號**：兩套後端啟動時皆會自動建立兩組加鹽雜湊測試帳號——一般學生 `alice` / `Student#2026`，以及管理員 `admin` / `Admin#2026`。

---

## 3. 分步驟實作與啟動指引 (Step-by-Step Guide)

### Step 1：啟動 Node.js Express 後端（Port `3001`）

開啟第一個終端機視窗，安裝 Express 並啟動服務：

```bash
cd LabDemo/u07_backend/demo-node
npm install
npm start
# 輸出：[node-express] Listening on http://127.0.0.1:3001
```

檢視 `demo-node/server.mjs` 中的 `X-Response-Time` 中介層與權限守衛，觀察 Express 如何透過 `next()` 串接責任鏈：

```javascript
function requireRole(role) {
  return (req, _res, next) => {
    if (!req.user || req.user.role !== role) {
      return next(new HttpError(403, 'Forbidden', 'Admin only'));
    }
    return next();
  };
}
```

---

### Step 2：啟動 Python FastAPI 後端（Port `8000`）

開啟第二個終端機視窗，建立虛擬環境並啟動 FastAPI（建議使用 Python 3.10+）：

```bash
cd LabDemo/u07_backend/demo-python
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --host 127.0.0.1 --port 8000 --reload
```

啟動後，使用瀏覽器開啟 `http://127.0.0.1:8000/docs`，即可看到由 Pydantic v2 型別宣告**自動產生的 Swagger UI 互動式 OpenAPI 文件**！對照 `demo-python/main.py` 中的依賴注入寫法：

```python
def require_admin(
    auth: tuple[str, dict] = Depends(get_current_auth),
) -> dict:
    _, user = auth
    if user["role"] != "admin":
        raise HTTPException(status_code=403, detail="Admin only")
    return user
```

---

### Step 3：執行同一份自動化契約測試驗證兩套後端

開啟第三個終端機視窗，使用零依賴的 `contract_test.mjs` 分別對兩套後端執行 15 項端對端契約驗證（涵蓋註冊、重複 `409`、短密碼 `422`、錯誤密碼 `401`、`HttpOnly` Cookie 檢核、RBAC `403`、所有權越權 `403`、不存在資源 `404` 與登出後立即撤銷）：

```bash
cd LabDemo/u07_backend
node contract_test.mjs http://127.0.0.1:3001
node contract_test.mjs http://127.0.0.1:8000
```

若兩次執行皆輸出 `Summary: 15 passed, 0 failed.`，代表 Node.js Express 與 Python FastAPI 的外部行為契約已達 **100% 數學等價**。

---

### Step 4：開啟互動前端體驗「零修改、一鍵抽換後端」

以本機靜態伺服器（如 `python3 -m http.server 8088` 或 VS Code Live Server 擴充外掛）開啟 `demo-client/index.html`（若於 GitHub Pages 直接瀏覽，亦可先使用內建的「瀏覽器模擬器」模式）：

1. 點選單選卡片在 **Node.js Express (`:3001`)** 與 **Python FastAPI (`:8000`)** 間切換，觀察頂部膠囊與 `X-Response-Time` 標頭變化。
2. 先以 `alice` 登入，點擊「🔒 存取 `/api/admin/audit`」，驗證系統攔截並回傳 `HTTP 403 Forbidden`。
3. 改以 `admin` 登入，再次存取 `/api/admin/audit` 與 `/api/tasks`，驗證管理員可檢視系統統計與所有使用者任務。
4. 點擊「登出（立即撤銷 Session）」，再按「驗證 `/api/auth/me`」，確認伺服器端工作階段已失效並回傳 `HTTP 401`。

---

### Step 5：SQLite 索引與 `EXPLAIN QUERY PLAN` 效能實測

為了親眼見證索引如何將查詢從線性掃描 `O(N)` 降至對數搜尋 `O(log N)`，請以 Python 執行下列 10 萬筆資料基準測試（可直接存為 `bench_index.py` 執行）：

```python
import sqlite3, time

conn = sqlite3.connect(":memory:")
conn.execute(
    "CREATE TABLE logs("
    "id INTEGER PRIMARY KEY, uid INT, tag TEXT)"
)
rows = [(i % 500, f"tag_{i % 20}") for i in range(100_000)]
conn.executemany(
    "INSERT INTO logs(uid, tag) VALUES (?, ?)", rows
)

def bench(label):
    plan = conn.execute(
        "EXPLAIN QUERY PLAN SELECT * FROM logs WHERE uid = 42"
    ).fetchall()
    t0 = time.perf_counter()
    for _ in range(50):
        conn.execute(
            "SELECT * FROM logs WHERE uid = 42"
        ).fetchall()
    ms = (time.perf_counter() - t0) * 1000
    print(f"[{label}] {ms:.2f}ms | {plan[0][3]}")

bench("無索引")
conn.execute("CREATE INDEX idx_logs_uid ON logs(uid)")
bench("建立 B-Tree 索引後")
```

觀察輸出結果：
- **無索引**：`SCAN logs`（全表掃描 10 萬筆），50 次查詢耗時數百毫秒。
- **有索引**：`SEARCH logs USING INDEX idx_logs_uid (uid=?)`，耗時往往縮短 **20 倍至 100 倍以上**。

---

## 4. 驗證與資安攻防實測清單 (Verification Checklist)

| 測項編號 | 驗證項目 | 預期正確結果 |
| :---: | :--- | :--- |
| **T1 (契約等價)** | 對 `:3001` 與 `:8000` 執行 `contract_test.mjs` | 兩套後端皆通過全部 `15/15` 測項 |
| **T2 (密碼雜湊)** | 以 SQLite 檢視 `users` 資料表 `password_hash` | 皆為 `scrypt$<salt>$<hash>`，無明文密碼 |
| **T3 (SQLi 防禦)** | 登入帳號輸入 `' OR 1=1 --` | 參數化查詢視為普通字串，安全回傳 `401` |
| **T4 (RBAC 防護)** | 以 `alice` 呼叫 `GET /api/admin/audit` | 兩套後端皆回傳 `403 Forbidden` |
| **T5 (所有權防越權)** | 以 `alice` 嘗試 `DELETE` 他人任務 ID | 拒絕跨帳號刪除，回傳 `403 Forbidden` |
| **T6 (立即撤銷)** | 登出後重送舊 `Authorization: Bearer` 標頭 | Session 已自資料表刪除，立即回傳 `401` |

---

## 5. 延伸挑戰任務與評分標準 (Bonus & Rubric)

### 延伸挑戰（Exercise 07 進階選做）
1. **新增任務標籤與分頁查詢**：為 `GET /api/tasks` 加入 Cursor 或 Limit/Offset 分頁（`limit`、`offset`），並同步更新 Express、FastAPI 與 `contract_test.mjs`。
2. **N+1 查詢對照實驗**：刻意撰寫「先查所有使用者，再於迴圈逐一查每個使用者的任務數（`1 + N` 次 SQL）」與「單一 `LEFT JOIN ... GROUP BY` 查詢」，記錄 500 位使用者下的耗時差距。
3. **Refresh Token 輪替原型**：思考若將本專案改為無狀態 JWT，如何搭配 `HttpOnly` Refresh Cookie 與黑名單資料表兼顧撤銷能力。

### 評分檢核標準

| 評分項目 | 權重 | 滿分達成條件 |
| :--- | :---: | :--- |
| **潔淨分層與參數化 SQL** | 25% | 嚴格分離 Router / Service / Repository，零字串拼接 SQL |
| **雙後端契約一致性** | 25% | Express 與 FastAPI 皆通過 `contract_test.mjs` 全部測項 |
| **AuthN / AuthZ 與密碼安全** | 25% | 正確實作加鹽雜湊、`HttpOnly` Cookie、RBAC 與所有權檢查 |
| **索引壓測與報告紀錄** | 25% | 完整記錄 `EXPLAIN QUERY PLAN` 數據與 AI 遷移審查發現 |

---

## 🤖 6. AI 與 Antigravity 實戰練習（跨語言遷移與契約驗收）

在 AI 輔助開發時代，工程師的核心價值在於「**鎖定架構紅線 ＋ 用自動化契約測試驗收 AI 產出**」。請完成以下閉環演練：

1. **建立後端工程規則檔 `.agents/rules/backend-clean.md`**：
   在專案中新增規則檔，明確要求 Antigravity 撰寫任何 Node.js 或 Python 後端程式碼時必須遵守 4 條不可妥協的紅線：
   - **潔淨分層**：Route Handler 僅負責解析 HTTP 請求與呼叫 Service，禁止在路由函式內直接撰寫 SQL。
   - **零 SQL 注入**：所有資料庫查詢一律使用 `?` 參數化佔位符，嚴禁使用樣板字串或 f-string 拼接 SQL。
   - **安全密碼學**：密碼一律以 `scrypt` / `bcrypt` / `Argon2id` 加鹽雜湊並使用常數時間比對，禁止明文或單純 SHA-256。
   - **契約不漂移**：錯誤狀態碼（`401`、`403`、`404`、`409`、`422`）與 JSON 欄位名稱須完全對齊既定 API 契約。
2. **AI 跨語言端點遷移實戰（Express ⇄ FastAPI）**：
   - 先在其中一套後端（例如 `demo-node/server.mjs`）親手新增一個新端點：`GET /api/tasks/stats`（回傳目前登入使用者的 `{ "total", "todo", "done" }` 統計，且為 `admin` 時統計全站）。
   - 請 Antigravity Agent 依據 `.agents/rules/backend-clean.md` 將此端點遷移至另一套語言（`demo-python/main.py`）。
3. **自動化契約驗收與人工審查**：
   - 在 `contract_test.mjs` 補上第 16 項測試驗證 `GET /api/tasks/stats`（含未登入 `401` 與登入 `200` 欄位型別檢核）。
   - 對 `:3001` 與 `:8000` 同時跑過測試，並在實驗報告中記錄至少 1 項 AI 遷移時可能產生的細節差異（如 camelCase vs snake_case 欄位命名、未驗證 `401` vs `403` 混用或空值處理）與你的修正方式。
