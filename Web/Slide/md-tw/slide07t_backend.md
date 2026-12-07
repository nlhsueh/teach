---
marp: true
theme: web-theme
_class: lead
paginate: true
html: true
header: '網頁程式設計 (Web) | Ch07 後端架構'
footer: '[nlh·teach](https://nlhsueh.github.io/teach/) · [網頁程式設計 (Web)](../../index.html) <span class="footer-nav-group"><a class="footer-ch-nav" href="slide06t_api.html" title="上一章：Ch06 Web API" aria-label="上一章：Ch06 Web API">‹</a></span>'
---

# Ch07 後端架構典範、雙語言 API 實戰與身分驗證
### Backend Paradigms, Dual APIs (Express & FastAPI) & Auth

薛念林 教授 (Professor Nien-Lin Hsueh)
逢甲大學資訊工程學系 · Department of Information Engineering and Computer Science, Feng Chia University

> 本章建立資工系全端視角的後端工程心智模型：先剖析全端單體（Django）與 API 分離微框架的架構光譜，再透過 **Node.js (Express) ⇄ Python (FastAPI)** 雙語言同契約對照實作潔淨分層，最後深入資料庫索引、N+1 陷阱、Session 與 JWT 權衡，以及 OAuth 2.0 + OIDC 授權協定。

<!--
本章為「網頁程式設計」課程第七章，承接 Ch05 前端框架與 Ch06 Web API 契約設計，正式進入伺服器端架構與資料持久化領域。課程不綁定單一程式語言，而是先從軟體架構光譜出發，系統性比較全端電池全含單體 (Full-Stack Batteries-Included Monolith，以 Python Django 為核心案例)、API 優先微框架 (Express、FastAPI)、企業級強型別容器 (Spring Boot、NestJS) 與現代全端框架 (Next.js、Nuxt)；隨後以同一份 OpenAPI 契約並排實作 Express 與 FastAPI 雙後端，具象化介面解耦、分層架構、密碼學加鹽雜湊、授權邊界與聯邦認證 (OAuth 2.0 PKCE 與 OIDC)。
-->

---
<!-- _class: outline-slide -->
<!-- header: '本章重點導讀' -->

## 本章重點導讀 (Chapter Outline)

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 架構典範與雙語言契約實作

- [**7.1 後端架構光譜與全端單體解析**](#3)：多元語言生態、Django MVT 電池全含架構、單體效率優勢與選型矩陣
- [**7.2 Express ⇄ FastAPI 雙後端對照**](#7)：潔淨三層架構、Middleware vs `Depends()`、Zod vs Pydantic `/docs` 與並發模型
- [**7.3 資料持久化、索引與 N+1 陷阱**](#12)：SQL vs NoSQL 選型、參數化查詢防 SQLi、ORM 權衡與 `EXPLAIN QUERY PLAN`

</div>
<div class="card">

### 身分驗證、授權協定與實作驗收

- [**7.4 認證、授權與狀態保存權衡**](#15)：AuthN vs AuthZ (RBAC / 所有權)、加鹽雜湊、`HttpOnly` Session vs 無狀態 JWT
- [**7.5 聯邦授權：OAuth 2.0 與 OIDC**](#18)：Authorization Code + PKCE 完整流程、ID Token vs Access Token 與資安守則
- [**7.6 課堂思辨、Lab 07 與解答總結**](#20)：雙語契約實戰、一鍵抽換後端展示、索引基準測試與測驗詳解

</div>
</div>
<div class="callout">
🎯 <strong>學習主軸：</strong>後端的核心不是背誦特定框架語法，而是掌握「<strong>架構選型權衡 + 潔淨分層解耦 + 安全資料存取 + 可驗證之認證授權邊界</strong>」。
</div>
</div>

<!--
本章共分六節循序展開。上半部（7.1 至 7.3 節）聚焦系統架構與資料層：先打破「後端只能用一種語言或一律前後端分離」的迷思，深入解析經典全端單體 Django 的工程價值，再透過 Express 與 FastAPI 左右並排展示共通的分層與契約抽象，並切入關聯式與非關聯式資料庫效能瓶頸。下半部（7.4 至 7.6 節）聚焦信任邊界與狀態管理：釐清密碼儲存、Session 與 JWT 在水平擴展與即時撤銷間的結構性張力，剖析 OAuth 2.0 PKCE 與 OIDC，最終於 Lab 07 親手驗證「前端零修改、一鍵切換 Express 與 FastAPI」。
-->

---
<!-- header: '7.1 後端架構光譜與全端單體解析' -->

## 7.1 為什麼後端是多元語言生態？四大架構典範

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 前端唯一標準 vs 後端多元並存

- **前端受制於瀏覽器**：所有瀏覽器僅原生執行 HTML / CSS / JavaScript (與 WebAssembly)，語言選擇高度收斂。
- **後端運行於自家伺服器**：只要能透過 TCP/HTTP 說同一套標準協定（JSON / HTML / gRPC），伺服器可用任何語言撰寫。
- **核心職責不隨語言改變**：
  1. 路由分派與請求驗證（Input Validation）
  2. 商業規則執行與交易一致性（ACID）
  3. 身分認證、權限控管與機密金鑰保護
  4. 資料庫讀寫、快取與外部服務整合

</div>
<div class="card">

### 當代 Web 後端四大架構典範

1. **經典全端單體 (Batteries-Included Monolith)**
   - 代表：**Python Django**、Ruby on Rails、PHP Laravel
   - 單一專案涵蓋 ORM、伺服器端模板、Admin 後台與表單資安。
2. **API 優先微框架 (API-First Micro-Framework)**
   - 代表：**Node.js Express**、**Python FastAPI**、Go Gin
   - 輕量靈活、專注 JSON/REST API，與 React/Vue SPA 或行動 App 解耦。
3. **企業級強型別架構 (Enterprise DI Container)**
   - 代表：Java **Spring Boot**、TypeScript **NestJS**、C# ASP.NET Core
   - 高度模組化與依賴注入，利於大型團隊長期治理。
4. **現代 JS 全端框架 (Modern JS Full-Stack)**
   - 代表：**Next.js**、**Nuxt**、SvelteKit（SSR + Server Actions 回歸整合）。

</div>
</div>
</div>

<!--
瀏覽器端因歷史與開放標準演進，由 JavaScript 成為事實上的單一主宰語言；相對地，伺服器端屬於開發團隊完全可控的執行環境，因此演化出百花齊放的多元語言生態 (Polyglot Ecosystem)。在軟體工程視角下，選擇後端技術棧時不應只看語法偏好，而應優先區分四種截然不同的架構典範：電池全含的全端單體重視開發慣例與交付速度；API 優先微框架強調最小核心與高自由度組裝；企業級框架著重強型別契約、控制反轉 (IoC) 與多團隊協作一致性；現代 JS 全端元框架則試圖在前後端同構語言的基礎上，重新結合伺服器渲染與元件化開發體驗。
-->

---
<!-- header: '7.1 後端架構光譜與全端單體解析' -->

## 7.1 深度剖析：經典全端單體 (Python Django MVT)

<div class="card-deck">
<div class="flow-strip">
<div class="flow-node"><strong>URLs 路由</strong>比對路徑分派請求</div>
<div class="flow-arrow">➔</div>
<div class="flow-node"><strong>View 視圖</strong>商業邏輯與權限檢查</div>
<div class="flow-arrow">➔</div>
<div class="flow-node"><strong>Model (ORM)</strong>資料表映射與遷移</div>
<div class="flow-arrow">➔</div>
<div class="flow-node"><strong>Template 模板</strong>伺服器渲染 HTML</div>
</div>
<div class="two-columns">
<div class="card">

### Batteries-Included（電池全含）內建武器

- **ORM ＋ 自動遷移 (Migrations)**：以 Python 類別宣告資料表，自動生成跨資料庫 SQL 變更腳本。
- **零程式碼後台 (`django.contrib.admin`)**：定義 Model 後立即自動產生具備搜尋、篩選與權限管理的後台介面。
- **開箱即用資安防線**：內建加鹽密碼雜湊（PBKDF2 / Argon2）、Session Cookie、模板自動跳脫（防 XSS）與內建 **CSRF Token** 驗證。
- 同類典範：**Ruby on Rails**（慣例優於設定）與 **PHP Laravel**（Eloquent ORM ＋ Blade 模板）。

</div>
<div class="card">

### Django 精簡全端片段示意

```python
# models.py — 資料模型即資料庫結構與 Admin 規格
class Course(models.Model):
    code = models.CharField(max_length=16, unique=True)
    title = models.CharField(max_length=120)

# views.py — 查詢資料庫並直接由伺服器渲染 HTML
@login_required
def course_list(request):
    courses = Course.objects.order_by("code")
    return render(request, "courses.html", {"courses": courses})
```

- 瀏覽器直接收到完整 HTML，無需撰寫第二套前端狀態管理、API Client 或 CORS 設定。

</div>
</div>
</div>

<!--
Python Django 是經典全端單體架構 (Full-Stack Monolith) 的代表典範，採用 MVT (Model-View-Template) 分層模式，與傳統 MVC 的對應關係為：Django 的 Model 負責資料與 ORM，Template 負責呈現層 HTML，View 則扮演類似 Controller 的請求協調與商業邏輯角色。Django 秉持 Batteries-Included 哲學，將專案開發最容易出錯且重複的基礎設施——資料庫結構遷移 (Schema Migrations)、使用者認證、角色權限群組、後台管理介面 (Admin) 以及 CSRF 與 XSS 預設防禦——全部整合為經過長期實戰檢驗的官方模組。Rails 與 Laravel 亦共享相同的整合設計理念。
-->

---
<!-- header: '7.1 後端架構光譜與全端單體解析' -->

## 7.1 何時「全端單體」遠勝「前後端分離」？（銜接 Ch08）

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 單體架構的五大工程紅利

1. **零 CORS 與跨源憑證折騰**：HTML 與 API 同源（Same-Origin），Session Cookie 天然運作，免除預檢請求（Preflight `OPTIONS`）。
2. **單一程式庫、單次部署**：沒有前後端版本漂移（API 版本不同步）問題，一個 Git Commit 同時改好資料表與畫面。
3. **極致交付速度**：2–5 人新創或校園系統團隊，用 Django / Rails / Laravel 數天即可上線含後台之完整 MVP。
4. **首屏 SEO 與效能友善**：伺服器直接輸出語意 HTML，免下載龐大 JS Bundle。
5. **型別與驗證不重複寫**：表單規則與資料庫約束集中於同一處。

</div>
<div class="card">

### 何時才該切為 API 分離架構？

- **多端點共享後端**：同一套核心 API 必須同時服務 Web SPA、iOS/Android 原生 App、外部合作夥伴或 CLI。
- **高度互動桌面級 Web 介面**：如 Figma、Google Docs、即時協作看板，需要複雜前端本地狀態與樂觀更新。
- **獨立擴展與多語言分工**：前端團隊專精 React/Vue，後端則需串接 Python AI 推論引擎或高併發微服務。
- 🔗 **銜接 Ch08 預告**：多數成功系統皆是「**從模組化單體起步 ➔ 依流量瓶頸演進為負載平衡與分散式架構**」，而非一開始就過度設計！

</div>
</div>
<div class="callout callout-warn">
⚠️ <strong>資工系架構思維（YAGNI 原則）：</strong>前後端分離不是唯一政治正確！它帶來雙倍部署管線、CORS 複雜度與網路序列化成本，務必依「團隊規模與多端需求」務實取捨。
</div>
</div>

<!--
許多學生在接觸 SPA 框架後，容易產生「現代系統一律必須前後端完全分離」的盲點。從軟體工程與系統架構的總體擁有成本 (Total Cost of Ownership) 評估，前後端分離引入了額外的網路邊界、CORS 安全組態、雙份型別驗證、跨服務部署同步與狀態快取一致性的維護開銷。對於小型團隊、內部管理系統、內容型網站或初期驗證商業模式的 MVP，以 Django、Rails 或 Laravel 打造的模組化單體往往能在開發速度與維護穩定度上大幅勝出。這也直接鋪陳第八章的主軸：架構設計應遵循 YAGNI (You Aren't Gonna Need It) 原則，隨真實負載與組織邊界漸進演進。
-->

---
<!-- header: '7.1 後端架構光譜與全端單體解析' -->

## 7.1 後端主流框架選型比較矩陣

<div class="card-deck">

| 比較構面 | **Django / Rails / Laravel** | **Node.js (Express)** | **Python (FastAPI)** | **Spring Boot / NestJS** | **Next.js / Nuxt** |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **架構典範** | 經典全端單體 | API 優先微框架 | 現代非同步 API 框架 | 企業級強型別 DI | 現代 JS 全端元框架 |
| **主要語言** | Python / Ruby / PHP | JavaScript / TS | Python 3.10+ (型別標註) | Java / TypeScript | TypeScript / JS |
| **預設渲染** | 伺服器 HTML 模板 | JSON API（無預設 UI） | JSON API ＋ 自動 `/docs` | JSON API / 企業服務 | SSR + Hydration + API |
| **內建基礎設施** | ORM、Admin、Auth、CSRF | 極簡核心，自由挑選外掛 | Pydantic 驗證、OpenAPI、DI | DI 容器、安全、交易管理 | 檔案路由、快取、Server Actions |
| **最佳適用場景** | 小團隊 MVP、後台系統、內容站 | 輕量微服務、JS 全端整合 | AI/資料科學 API、高速開發 | 大型跨團隊金融/電商核心 | SEO 電商、現代 React/Vue 全端 |

<div class="callout">
🧭 <strong>Ch07 方案 C 教學策略：</strong>先看懂全端單體（Django）的整合威力，再以 <strong>Express ⇄ FastAPI</strong> 雙微框架並排實作，讓你同時精通兩種語言與「契約優先」解耦思維！
</div>
</div>

<!--
本比較矩陣整合了當前業界最常出現的五大後端開發路徑。觀察表格可以發現兩個核心維度：一是「慣例整合度 vs 自由組裝度」（Django、Spring Boot 提供高度一致的開發規範，Express 則將幾乎所有元件選擇交由團隊決定），二是「語言生態紅利」（Node.js 享有前後端同語與龐大 npm 生態；Python FastAPI 則無縫對接 PyTorch、pandas、LLM 推論等人工智慧與資料科學函式庫；Java Spring Boot 在大型企業的高穩定度與工具鏈成熟度仍具強大優勢）。工程師應依團隊專長、生態依賴與系統生命週期選擇工具。
-->

---
<!-- header: '7.2 Express ⇄ FastAPI 雙後端對照' -->

## 7.2 跨語言共通基石：潔淨三層架構 (Clean Layering)

<div class="card-deck">
<div class="flow-strip">
<div class="flow-node"><strong>HTTP Client</strong>瀏覽器 / App / 測試</div>
<div class="flow-arrow">➔</div>
<div class="flow-node"><strong>1. Router / Controller</strong>解析 HTTP、驗證與回傳狀態碼</div>
<div class="flow-arrow">➔</div>
<div class="flow-node"><strong>2. Service 層</strong>純商業規則、RBAC 與交易協調</div>
<div class="flow-arrow">➔</div>
<div class="flow-node"><strong>3. Repository / DAO</strong>參數化 SQL 與資料庫存取</div>
</div>
<div class="two-columns">
<div class="card">

### ❌ 反模式：把所有邏輯塞進 Route Handler

- 在單一路由函式內同時解析 `req.body`、算商業規則、組 SQL 字串、寫 `res.status(200)`。
- **後果**：商業邏輯無法脫離 HTTP 單獨單元測試；換資料庫或加 CLI 任務時被迫整段重寫；權限檢查容易漏寫。

</div>
<div class="card">

### ✅ 潔淨分層三大紀律（跨語言通用）

1. **Controller 只懂 HTTP**：負責拆封標頭、查詢參數與請求體，呼叫 Service 後轉成 JSON 與狀態碼。
2. **Service 不碰 `req`/`res` 也不寫 SQL**：專注「使用者能否刪除這筆任務？」等純領域規則。
3. **Repository 只管持久化**：封裝參數化查詢，上層無需知道底層是 SQLite 還是 PostgreSQL。

</div>
</div>
</div>

<!--
無論使用 Node.js、Python、Java 或 Go，可維護的後端系統幾乎皆遵循分層架構 (Layered Architecture) 與關注點分離原則。Router/Controller 層屬於介面適配器，僅處理傳輸層協定（HTTP 方法、路徑參數、Cookie、狀態碼轉換）；Service 層承載領域商業邏輯（例如判斷帳號是否重複、驗證操作者是否為任務擁有者或管理員），因為它不依賴 Express 的 req/res 物件或 FastAPI 的 Request 物件，所以極易撰寫高速單元測試；Repository/DAO 層隔離資料存取細節，使 SQLite 遷移至 PostgreSQL 時 Service 層幾乎零修改。Lab 07 的 demo-node 與 demo-python 皆嚴格落實此三層邊界。
-->

---
<!-- header: '7.2 Express ⇄ FastAPI 雙後端對照' -->

## 7.2 請求管線並排：Express Middleware vs FastAPI `Depends()`

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 🟢 Node.js Express：`app.use()` 責任鏈

```javascript
// 全域中介層：量測每次請求耗時並寫入標頭
app.use((req, res, next) => {
  const start = process.hrtime.bigint();
  const origEnd = res.end.bind(res);
  res.end = (...args) => {
    const ms = Number(process.hrtime.bigint() - start) / 1e6;
    if (!res.headersSent) res.setHeader('X-Response-Time', `${ms.toFixed(2)}ms`);
    return origEnd(...args);
  };
  next(); // 交棒給下一個中介層或路由
});

// 路由層串接驗證與角色守衛
app.get('/api/admin/audit', requireAuth, requireRole('admin'), handler);
```

- 採**線性責任鏈 (Chain of Responsibility)**，透過呼叫 `next()` 往下傳遞，或呼叫 `next(err)` 跳至集中錯誤處理器。

</div>
<div class="card">

### 🐍 Python FastAPI：Middleware ＋ `Depends()` 依賴注入

```python
@app.middleware("http")
async def add_timing(request: Request, call_next):
    t0 = time.perf_counter()
    response = await call_next(request)
    response.headers["X-Response-Time"] = f"{(time.perf_counter()-t0)*1000:.2f}ms"
    return response

# 宣告式依賴注入：自動解析、可巢狀組合、自動納入 OpenAPI
def require_admin(auth=Depends(get_current_auth)) -> dict:
    _, user = auth
    if user["role"] != "admin":
        raise HTTPException(status_code=403, detail="Admin role required")
    return user

@app.get("/api/admin/audit")
def admin_audit(admin: dict = Depends(require_admin)): ...
```

- `Depends()` 具**強型別簽章與依賴樹組合**能力，且自動反映在 `/docs` 安全規格中。

</div>
</div>
</div>

<!--
本頁左右對比兩個框架處理橫切關注點 (Cross-Cutting Concerns，如日誌、耗時量測、身分認證與角色權限檢查) 的核心機制。Express 採用經典的線性中介層管線，開發者透過將欄位動態掛載於 req 物件（例如 req.user）並呼叫 next() 傳遞狀態，語法直覺但在大型專案中若未搭配 TypeScript 容易遺漏隱含依賴順序。FastAPI 除了支援標準 ASGI HTTP Middleware 外，更引入宣告式依賴注入系統 Depends()：每個端點明確在函式參數宣告所需依賴（如 require_admin 依賴 get_current_auth），框架自動解析有向無環依賴圖 (DAG)、提供靜態型別推論，且在測試時可直接透過 app.dependency_overrides 替換模擬實作。
-->

---
<!-- header: '7.2 Express ⇄ FastAPI 雙後端對照' -->

## 7.2 輸入驗證並排：Express + Zod vs FastAPI + Pydantic v2

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 🟢 Express：需顯式引入 Schema 驗證（如 Zod）

```javascript
import { z } from 'zod';

const CreateTaskSchema = z.object({
  title: z.string().trim().min(1).max(120),
  priority: z.number().int().min(1).max(5).default(3),
});

app.post('/api/tasks', requireAuth, (req, res, next) => {
  const parsed = CreateTaskSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(422).json({ error: 'Validation Error' });
  }
  res.status(201).json(service.createTask(req.user, parsed.data));
});
```

- Express 核心本身不做型別驗證，須手動搭配 **Zod / Valibot** 並另裝外掛才能生成 OpenAPI 文件。

</div>
<div class="card">

### 🐍 FastAPI：Pydantic v2「型別即驗證 ＋ 自動 `/docs`」

```python
from pydantic import BaseModel, Field

class CreateTaskRequest(BaseModel):
    title: str = Field(min_length=1, max_length=120)
    priority: int = Field(default=3, ge=1, le=5)

@app.post("/api/tasks", status_code=201)
def create_task(
    payload: CreateTaskRequest,
    auth=Depends(get_current_auth),
):
    return service.create_task(auth[1], payload.title, payload.priority)
```

- **單一真相來源 (Single Source of Truth)**：一份 Python 類別同時完成① 執行期驗證（失敗自動回 `422`）、② IDE 自動補完、③ 自動產出 **`/docs` Swagger UI**！

</div>
</div>
</div>

<!--
輸入驗證是後端安全與契約穩定性的第一道防線，切忌假設前端已驗證表單就省略後端檢核（攻擊者可直接以 curl 或程式送出任意畸形 JSON）。在 Node.js Express 生態中，因框架定位為極簡路由核心，團隊通常引入 Zod 或 Valibot 撰寫執行期驗證器並從 Schema 推導 TypeScript 型別。Python FastAPI 則將驗證原生內建於架構核心：透過 Python Type Hints 搭配底層以 Rust 加速的 Pydantic v2，同一份資料模型宣告既能在請求進入路由前自動執行反序列化與邊界檢查（不合規自動回應 HTTP 422 Unprocessable Entity），又能即時編譯出標準 OpenAPI 3.1 JSON 與互動式 /docs 文件，大幅降低文件與程式碼脫節的風險。
-->

---
<!-- header: '7.2 Express ⇄ FastAPI 雙後端對照' -->

## 7.2 執行期並發模型：Node.js Event Loop vs Python ASGI

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 🟢 Node.js：單執行緒 Event Loop + `libuv`

- 主執行緒單一 Event Loop 搭配非阻塞 I/O（資料庫、網路、檔案由 OS / `libuv` 執行緒池完成）。
- **強項**：高併發 I/O 密集型連線（REST API、SSE、WebSocket）記憶體佔用極低。
- **致命地雷**：在主執行緒執行同步重運算（如巨大迴圈、同步加密或影像轉碼）會**凍結所有其他使用者的請求**！
- **解法**：使用非同步版本（如 `crypto.scrypt` async）、`Worker Threads` 或獨立背景佇列。

</div>
<div class="card">

### 🐍 Python FastAPI (ASGI)：`async def` 協程 ＋ 執行緒池

- 透過 **Uvicorn (ASGI)** 執行 `asyncio` 事件迴圈，與 Node.js 具備同等非阻塞 I/O 能力。
- **FastAPI 獨特的雙軌分派機制**：
  - `async def` 路由：直接跑在主 Event Loop（須搭配 `async` 驅動如 `httpx`/`asyncpg`，**嚴禁呼叫阻塞式 `time.sleep` 或同步 DB**！）。
  - 一般 `def` 路由：FastAPI 自動丟入**背景執行緒池 (Threadpool)** 執行，因此安全相容同步 `sqlite3`！
- **CPU 密集運算**：受限 Python GIL，需以多進程（`--workers N`）或獨立 Worker 擴展。

</div>
</div>
<div class="callout callout-warn">
⚡ <strong>資工系必知陷阱：</strong>在 FastAPI 中，若端點呼叫同步 <code>sqlite3</code> 卻誤寫成 <code>async def</code>，反而會阻塞整個事件迴圈！同步 I/O 請宣告為標準 <code>def</code> 交由執行緒池處理。
</div>
</div>

<!--
理解伺服器執行期的並發模型 (Concurrency Model) 是後端效能除錯的關鍵。Node.js 基於 V8 引擎與 libuv 實現單執行緒事件迴圈，對 I/O 等待極具效率，但任何超過數十毫秒的同步 CPU 運算都會阻塞事件迴圈並拉高所有並發請求的尾端延遲 (Tail Latency)。Python 早期 WSGI 框架（如傳統 Flask/Django 同步模式）採多執行緒或多進程阻塞模型，而現代 FastAPI 建立於 ASGI (Asynchronous Server Gateway Interface) 之上：當路由宣告為 async def 時直接於事件迴圈執行協程，但若在其中誤用阻塞式函式庫將凍結整個工作進程；反之若宣告為一般同步 def，Starlette/FastAPI 會自動將其委派至 AnyIO 外部執行緒池，這正是 Lab 07 的 demo-python 採用 def 搭配同步 sqlite3 的工程原因。
-->

---
<!-- header: '7.2 Express ⇄ FastAPI 雙後端對照' -->

## 7.2 契約優先的威力：前端零修改，一鍵抽換後端

<div class="card-deck">
<div class="flow-strip">
<div class="flow-node"><strong>單一前端 Client</strong><code>demo-client/app.js</code><br>僅改一行 <code>API_BASE_URL</code></div>
<div class="flow-arrow">➔</div>
<div class="flow-node"><strong>同一份 API 契約</strong>Status <code>200/201/401/403/404/422</code><br>＋ 統一 JSON Schema</div>
<div class="flow-arrow">➔</div>
<div class="flow-node"><strong>可抽換後端實作</strong>🟢 Express (<code>:3001</code>)<br>🐍 FastAPI (<code>:8000</code>)</div>
</div>
<div class="two-columns">
<div class="card">

### 為什麼契約比語言更重要？

- 依循軟體工程**依賴反轉原則 (DIP)**：前端與後端共同依賴抽象的 HTTP/OpenAPI 契約，而非彼此內部實作細節。
- 實務遷移案例：初期以 Express 打造 MVP，後期因導入 PyTorch AI 模型改寫部分服務為 FastAPI——只要契約維持一致，Web 與 App 端完全無感！

</div>
<div class="card">

### 自動化契約測試 (`contract_test.mjs`)

```bash
# 同一支零依賴測試腳本，無差別驗收兩套語言後端！
node contract_test.mjs http://127.0.0.1:3001  # ➔ 15/15 PASS
node contract_test.mjs http://127.0.0.1:8000  # ➔ 15/15 PASS
```

- 驗證清單：`X-Response-Time` 標頭、`HttpOnly` Cookie、密碼雜湊不外洩、RBAC `403`、所有權越權 `403` 與登出即時撤銷 `401`。

</div>
</div>
</div>

<!--
介面契約 (Interface Contract) 是前後端真正解耦的核心。在 Lab 07 的示範系統中，前端 demo-client 僅透過修改目標 URL（從 http://127.0.0.1:3001 切換至 http://127.0.0.1:8000），即可在完全不修改任何一行前端渲染與業務程式碼的情況下，無縫對接 Node.js Express 與 Python FastAPI 兩套異質後端。更重要的是，透過獨立於實作語言的黑箱自動化契約測試腳本 contract_test.mjs，我們能以可重複驗證的方式證明兩套後端在正常路徑與所有異常邊界（401、403、404、409、422）皆呈現 100% 行為等價，這也是 AI 輔助跨語言遷移時最重要的自動化驗收防線。
-->

---
<!-- header: '7.3 資料持久化、索引與 N+1 陷阱' -->

## 7.3 資料庫選型指南：關聯式 SQL vs 非關聯式 NoSQL

<div class="card-deck">

| 比較維度 | **關聯式 SQL（PostgreSQL / SQLite）** | **鍵值 NoSQL（Redis）** | **文件型 NoSQL（MongoDB）** |
| :--- | :--- | :--- | :--- |
| **資料結構** | 嚴格 Schema 資料表 ＋ 外鍵關聯 (`JOIN`) | 記憶體 Key-Value、Hash、Sorted Set | 彈性 JSON/BSON 文件（巢狀內嵌） |
| **交易一致性** | 完整 **ACID**（原子、一致、隔離、持久） | 單執行緒原子指令、可設定 TTL 自動過期 | 單文件原子性、多文件交易成本較高 |
| **典型應用** | 帳號、選課、訂單、金流帳務等核心主資料 | Session 儲存、熱門快取、限流計數器、排行榜 | 結構多變之商品目錄、日誌事件、內容草稿 |
| **核心優勢** | 強資料完整性、複雜關聯查詢能力最強 | 亞毫秒 (`< 1ms`) 極速讀寫 | 欄位彈性高、易於水平分片 |

<div class="callout">
🧭 <strong>實務黃金法則（預設選 PostgreSQL / SQLite）：</strong>系統 90% 的核心業務都具明確關聯與一致性需求，應優先以<strong>關聯式資料庫為主資料來源 (Source of Truth)</strong>，再依需求搭配 <strong>Redis</strong> 承擔 Session 與高速快取（詳見 Ch08）。
</div>
</div>

<!--
資料庫選型最常見的誤區，是以為 NoSQL 必然比 SQL 更現代或更快。事實上，關聯式資料庫（特別是 PostgreSQL，以及單機輕量開發與邊緣部署首選的 SQLite）憑藉嚴格的關聯約束 (Foreign Key)、成熟的查詢最佳化器與完整的 ACID 交易保證，能夠在資料庫層即杜絕孤兒資料與帳務超賣等嚴重缺陷。相對地，NoSQL 家族各司其職：Redis 作為記憶體資料結構伺服器，極度適合儲存具時效性 (TTL) 的 Session、API 限流計數與熱點快取；MongoDB 則適合欄位頻繁異動且查詢以單一聚合文件為主的場景。多數成熟 Web 系統採用 Polyglot Persistence，以 SQL 為主、Redis 為輔。
-->

---
<!-- header: '7.3 資料持久化、索引與 N+1 陷阱' -->

## 7.3 參數化查詢防 SQL 注入與 ORM 工程權衡

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 🛡️ 參數化查詢 (Prepared Statements)

```python
# ❌ 致命漏洞：字串拼接讓攻擊者輸入 "' OR 1=1 --" 篡改語意
sql = f"SELECT * FROM users WHERE username = '{user}'"

# ✅ 絕對防線：指令骨架與資料參數徹底分離
row = conn.execute(
    "SELECT id, username, password_hash FROM users WHERE username = ?",
    (user,),
).fetchone()
```

- 資料庫引擎會先將 SQL 結構編譯為語法樹，再把參數當作**純資料值**代入，攻擊字串永遠無法變成 SQL 指令。

</div>
<div class="card">

### 資料存取三層抽象權衡

| 抽象層級 | 代表工具 | 優點 | 潛在代價 |
| :--- | :--- | :--- | :--- |
| **Raw SQL** | `sqlite3`, `pg` | 完全掌控查詢與效能 | 樣板程式多、須自管映射 |
| **Query Builder** | Knex, Kysely | 兼具 SQL 掌控與型別安全 | 複雜關聯仍須手寫組裝 |
| **ORM** | Prisma, SQLAlchemy, Django ORM | 開發極快、內建遷移與關聯映射 | 易掩蓋低效查詢（如 N+1） |

- ⚠️ **原則**：用 ORM 加速開發，但**必須能讀懂 ORM 底層產出的實際 SQL**！

</div>
</div>
</div>

<!--
SQL Injection (SQLi) 長年名列 OWASP 高危弱點，其成因在於程式將未信任輸入直接拼接進 SQL 字串，使資料跨越邊界成為可執行語法。參數化查詢 (Parameterized Queries / Prepared Statements) 透過在資料庫協定層將 SQL 語法模板與綁定參數完全分開傳送，從根本上消除了語法注入的可能。在工程抽象層級上，Raw SQL、Query Builder 與 ORM 各有適用情境：ORM（如 Django ORM、SQLAlchemy、Prisma）能將資料列自動映射為程式物件並管理資料庫遷移，大幅提升生產力，但過度依賴黑箱 ORM 容易在不知情下觸發全表掃描或 N+1 查詢風暴，因此資工系學生必須同時具備閱讀實際執行計畫的能力。
-->

---
<!-- header: '7.3 資料持久化、索引與 N+1 陷阱' -->

## 7.3 資料庫索引 (`EXPLAIN QUERY PLAN`) 與 N+1 查詢陷阱

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 🌲 B-Tree 索引：`O(N)` ➔ `O(log N)`

```sql
-- 1. 建立複合索引（符合查詢條件 owner_id + status）
CREATE INDEX idx_tasks_owner_status
  ON tasks(owner_id, status);

-- 2. 檢視執行計畫驗證是否命中索引
EXPLAIN QUERY PLAN
SELECT * FROM tasks WHERE owner_id = 42 AND status = 'todo';
```

- **無索引**：`SCAN tasks`（全表掃描 10 萬筆 ➔ 數百 ms）。
- **有索引**：`SEARCH tasks USING INDEX idx_tasks_owner_status`（對數搜尋 ➔ `< 1ms`）。
- **權衡**：索引加速 `SELECT`，但每次 `INSERT`/`UPDATE` 須同步維護 B-Tree，不可盲目對所有欄位建索引。

</div>
<div class="card">

### 🔥 經典效能殺手：N+1 查詢問題

```python
# ❌ N+1 陷阱：1 次查所有使用者 + N 次迴圈查各自任務！
users = repo.find_all_users()          # 1 次 SQL（假設 500 人）
for u in users:
    u["tasks"] = repo.find_tasks(u["id"])  # 執行 500 次 SQL！

# ✅ 單次 JOIN 或批次 IN 查詢（恆定 1~2 次往返）
sql = """
SELECT u.id, u.username, COUNT(t.id) AS task_count
FROM users u LEFT JOIN tasks t ON t.owner_id = u.id
GROUP BY u.id;
"""
```

- 在 ORM 中存取延遲載入關聯（Lazy Loading）最容易在不知不覺間引爆 **N+1 往返延遲**，應改用 `JOIN` 或 Eager Loading（如 Django `select_related` / `prefetch_related`）。

</div>
</div>
</div>

<!--
資料庫效能調校有兩大必考基礎：索引設計與消除 N+1 查詢。多數關聯式資料庫預設採用 B+Tree / B-Tree 索引，能將等值查詢與範圍查詢的時間複雜度從線性全表掃描 O(N) 壓低至 O(log N)；設計複合索引 (Composite Index) 時須遵守最左前綴原則 (Leftmost Prefix Rule)，將等值過濾欄位放於前方、範圍或排序欄位放於後方，並以 EXPLAIN QUERY PLAN（PostgreSQL 為 EXPLAIN ANALYZE）實證而非憑感覺猜測。另一方面，N+1 查詢問題發生於應用程式先以 1 次查詢取回 N 筆父資源，隨後於迴圈內逐一對資料庫發出 N 次子查詢，網路往返次數隨資料量線性爆炸；正確做法是以單次 JOIN 或 WHERE owner_id IN (...) 批次撈取並於記憶體映射。
-->

---
<!-- header: '7.4 認證、授權與狀態保存權衡' -->

## 7.4 AuthN vs AuthZ 與安全密碼雜湊設計

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 兩大安全概念切勿混淆

- **身分認證 (Authentication, AuthN)**：**「你是誰？」**
  - 驗證憑證（帳密、Passkey、OAuth 權杖）。
  - 失敗一律回傳 **`HTTP 401 Unauthorized`**。
- **權限授權 (Authorization, AuthZ)**：**「你能做什麼？」**
  - **RBAC（角色存取控制）**：例如僅 `admin` 可讀 `/api/admin/audit`。
  - **物件所有權 (Ownership / ABAC)**：一般學生只能修改 `task.ownerId === req.user.id` 的資料（防 IDOR 越權，詳見 Ch09）。
  - 失敗一律回傳 **`HTTP 403 Forbidden`**。

</div>
<div class="card">

### 🔐 密碼儲存鐵律：慢速加鹽雜湊

- ❌ **嚴禁明文儲存**，亦**嚴禁使用快速雜湊**（MD5、SHA-1、單純 SHA-256）：現代 GPU 每秒可暴力窮舉數十億次 SHA-256！
- ✅ **必須使用抗暴力破解的 KDF**：**`Argon2id`**（首選）、**`scrypt`**（Node/Python 內建免外掛）或 **`bcrypt`**。
- **三大保護機制**：
  1. **隨機鹽值 (Per-User Salt)**：16 bytes 隨機鹽，相同密碼產出完全不同雜湊，徹底失效彩虹表。
  2. **刻意調慢 (Work Factor / Memory-Hard)**：拉高單次計算成本。
  3. **常數時間比對 (`timingSafeEqual` / `hmac.compare_digest`)**：防時序側通道攻擊。

</div>
</div>
</div>

<!--
身分認證 (AuthN) 與授權 (AuthZ) 對應截然不同的安全問題與 HTTP 狀態碼：當請求缺乏有效憑證或憑證過期時應回應 401 Unauthorized；當系統已確認使用者身分，但該身分不具備目標角色 (RBAC) 或並非該資源的合法擁有者 (Object-Level Authorization) 時，則應回應 403 Forbidden。在密碼學儲存實務上，密碼絕不可加密後還原，而應採不可逆之單向金鑰衍生函式 (Password-Based Key Derivation Function)。相較於為資料完整性設計的高速 SHA-256，Argon2id 與 scrypt 兼具計算困難與記憶體困難 (Memory-Hard) 特性，能有效抵禦 GPU/ASIC 大規模離線破解；而每人獨立的隨機鹽值確保兩位使用相同密碼的帳號在資料庫中呈現完全不同的雜湊字串。
-->

---
<!-- header: '7.4 認證、授權與狀態保存權衡' -->

## 7.4 狀態管理兩大路線：Session Cookie vs 無狀態 JWT

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 🍪 路線 A：伺服器端 Session + `HttpOnly` Cookie

1. 登入成功後，後端產生高熵隨機不透明識別碼 `sid`，寫入 DB 或 **Redis**（綁定 `userId` 與過期時間）。
2. 透過標頭下發安全 Cookie：
   `Set-Cookie: __Host-sid=...; HttpOnly; Secure; SameSite=Lax; Path=/`
3. 後續同站請求由瀏覽器自動附帶 Cookie，後端查表還原使用者。
4. **最大亮點**：**天然支援即時登出與停權**（刪除儲存紀錄，舊 `sid` 瞬間失效！）。

</div>
<div class="card">

### 🎫 路線 B：無狀態 JWT (JSON Web Token)

- 三段 Base64URL 結構：`Header.Payload.Signature`
  - Payload 內含 `sub`、`role`、`exp`（**僅簽章未加密！切勿放入密碼或個資**）。
  - 後端僅憑密鑰／公鑰驗證簽章即可信任，無需每次查資料庫。
- **短效 Access + Refresh 輪替 (Token Rotation)**：
  - **Access Token**：短效（5–15 分鐘），降低外洩衝擊窗口。
  - **Refresh Token**：長效且存於 `HttpOnly` Cookie，每次換發立即作廢舊 Refresh Token 並偵測重放攻擊。

</div>
</div>
<div class="callout callout-warn">
⚠️ <strong>常見誤解澄清：</strong>JWT 的 Payload 只是 Base64URL 編碼而非加密，任何人都能解碼看見內容；簽章保護的是「<strong>不可竄改性 (Integrity)</strong>」，不是機密性！
</div>
</div>

<!--
HTTP 本身屬於無狀態 (Stateless) 協定，後端必須透過憑證機制在連續請求之間維持使用者登入狀態。伺服器端 Session 搭配 HttpOnly Cookie 是最成熟且安全的傳統方案：Cookie 內僅攜帶毫無語意的隨機識別碼 (Opaque Token)，真實工作階段狀態掌握於伺服器端資料庫或集中式 Redis，不僅前端 JavaScript 無法透過 document.cookie 竊取 (防禦 XSS 偷憑證)，更能做到毫秒級的強制登出與封鎖帳號。無狀態 JWT (RFC 7519) 則將身分宣告與過期時間直接簽章後交由用戶端保管，免除每次請求查詢工作階段儲存，極利於跨微服務驗簽與行動 App 串接，但因其簽發後在過期前天生無法直接作廢，實務上必須縮短 Access Token 壽命並結合具撤銷機制的 Refresh Token Rotation。
-->

---
<!-- header: '7.4 認證、授權與狀態保存權衡' -->

## 7.4 Session Cookie vs 無狀態 JWT 工程權衡矩陣

<div class="card-deck">

| 評估構面 | **伺服器端 Session (Redis + `HttpOnly` Cookie)** | **無狀態 JWT (Bearer Access + Refresh)** |
| :--- | :--- | :--- |
| **即時登出與強制停權** | ✅ **極佳**（刪除 Redis/DB 鍵值瞬間失效） | ⚠️ **困難**（Access Token 過期前仍有效，須靠短效期或黑名單） |
| **水平擴展能力** | 須共用集中式 Session Store（如 Redis，切忌放單機記憶體） | ✅ **原生友善**（任一節點用公鑰／密鑰即可離線驗簽） |
| **XSS 竊取憑證風險** | ✅ **`HttpOnly` 阻擋 JS 讀取** | ❌ 若誤存 `localStorage`，一遭 XSS 即遭完整竊取 |
| **CSRF 跨站偽造風險** | 須搭配 `SameSite=Lax/Strict`（必要時加 CSRF Token） | ✅ 放 `Authorization: Bearer` 標頭不自動隨跨站表單送出 |
| **最佳適用架構** | 傳統網頁、全端單體、對即時撤銷要求嚴格之系統 | 行動 App、跨網域微服務 API、聯邦認證 (OAuth / OIDC) |

<div class="callout">
💡 <strong>黃金建議：</strong>一般 Web 應用首選「<strong>Redis Session + <code>HttpOnly; Secure; SameSite=Lax</code> Cookie</strong>」；若採 JWT，Access Token 放記憶體、Refresh Token 放 <code>HttpOnly</code> Cookie，<strong>嚴禁將長效憑證存入 <code>localStorage</code></strong>！
</div>
</div>

<!--
本對照表總結了 Session 與 JWT 在實務架構設計中的核心取捨。切記「Session 無法水平擴展」是過時的誤解——只要將工作階段從單機進程記憶體外移至集中式 Redis，Session 同樣可輕鬆支撐數十台無狀態應用節點（將在 Ch08 實測），同時保有即時撤銷與 HttpOnly 抗 XSS 竊取的優勢。相反地，若專案包含原生行動 App、多個不同網域的微服務或第三方授權生態，無狀態 JWT 搭配公私鑰非對稱簽章 (RS256/ES256) 可讓下游資源伺服器免查授權中心即可獨立驗簽。安全儲存方面，瀏覽器端絕不應將高權限長期 JWT 放入 localStorage。
-->

---
<!-- header: '7.5 聯邦授權：OAuth 2.0 與 OIDC' -->

## 7.5 第三方授權協定：OAuth 2.0 (Authorization Code + PKCE)

<div class="card-deck">
<div class="flow-strip">
<div class="flow-node"><strong>1. 導向授權頁</strong>攜帶 <code>state</code> 與<br><code>code_challenge</code></div>
<div class="flow-arrow">➔</div>
<div class="flow-node"><strong>2. 使用者同意</strong>於 Google/GitHub<br>登入並確認權限範圍</div>
<div class="flow-arrow">➔</div>
<div class="flow-node"><strong>3. 回傳短效 Code</strong>重導向回 Client<br>（僅授權碼，非權杖）</div>
<div class="flow-arrow">➔</div>
<div class="flow-node"><strong>4. 後端換取 Token</strong>帶 <code>code_verifier</code><br>直接向 Auth Server 換權杖</div>
</div>
<div class="two-columns">
<div class="card">

### OAuth 2.0 四大標準角色

1. **Resource Owner**：終端使用者（帳號擁有者）。
2. **Client**：請求存取權限的應用程式（你的 Web App）。
3. **Authorization Server**：驗證身分並核發權杖（如 Google / GitHub）。
4. **Resource Server**：保管受保護 API 的伺服器（如 Google Calendar API）。

</div>
<div class="card">

### 為什麼必須使用 PKCE (RFC 7636)？

- 步驟 1 前，Client 先產生高熵亂數 **`code_verifier`**，並計算其 SHA-256 雜湊 **`code_challenge`** 送給授權伺服器。
- 步驟 4 用授權碼換權杖時，必須繳出原始 **`code_verifier`** 驗證雜湊相符。
- **防禦效果**：就算惡意程式在中途攔截了網址列上的 `code`，因拿不到 `code_verifier`，依然無法冒換 Access Token！

</div>
</div>
</div>

<!--
OAuth 2.0 (RFC 6749) 是一套「委派授權 (Delegated Authorization)」框架，讓使用者無需將自己的 Google 或 GitHub 帳號密碼交給第三方應用程式，就能授予該應用程式限定範圍 (Scope，例如僅讀取行事曆或基本個人資料) 的存取權杖。現代 Web 與行動裝置應一律採用 Authorization Code Flow 搭配 PKCE (Proof Key for Code Exchange, RFC 7636)：瀏覽器端僅經手一次性且極短效的授權碼 (Authorization Code)，真正的高權限 Access Token 則透過點對點 HTTPS 請求並驗證動態生成的 code_verifier 後才核發，徹底防禦授權碼攔截攻擊。
-->

---
<!-- header: '7.5 聯邦授權：OAuth 2.0 與 OIDC' -->

## 7.5 OpenID Connect (OIDC) 身分層與聯邦認證資安守則

<div class="card-deck">
<div class="two-columns">
<div class="card">

### OAuth 2.0 vs OpenID Connect (OIDC)

- **OAuth 2.0 本質是「授權 (AuthZ)」**：核發給資源伺服器的 **Access Token**，重點是「允許呼叫哪些 API（Scope）」，規範本身不保證使用者是誰。
- **OIDC 建立於 OAuth 2.0 之上，補齊「認證 (AuthN)」**：
  - 請求時加入 `scope=openid profile email`。
  - 授權伺服器除了 Access Token，額外核發標準化簽章 JWT——**`ID Token`**（內含 `iss`、`sub`、`aud`、`exp`、`nonce`）。
  - 你的後端以 IdP 的公開 **JWKS** 驗證 `ID Token` 簽章後，即可安全建立本機登入 Session！

</div>
<div class="card">

### 🛡️ 聯邦登入五大強制資安守則

1. **全面淘汰舊式 Implicit Flow (`response_type=token`)**：絕不讓 Access Token 出現在瀏覽器網址列 `#hash`（會外洩至歷史紀錄與 Referrer）。
2. **強制驗證 `state` 參數**：隨機不可預測字串，防止登入型 **CSRF**（強迫受害者綁定攻擊者帳號）。
3. **強制啟用 PKCE (`S256`)**：不論公開 SPA 或機密後端（BFF）皆建議啟用。
4. **嚴格比對 `redirect_uri`**：授權伺服器必須使用完整精確字串比對，防開放重導向竊取授權碼。
5. **驗證 `ID Token` 全部關鍵聲明**：簽章 (`JWKS`)、`iss`、`aud`、`exp` 與 `nonce`。

</div>
</div>
</div>

<!--
業界常誤將「使用 Google 登入」籠統稱為 OAuth 2.0，但精確而言，純 OAuth 2.0 解決的是 API 資源存取授權，而 OpenID Connect (OIDC) 才是建立在其上的標準身分認證層。OIDC 定義了標準化的 ID Token（JWT 格式）、UserInfo 端點以及自動化探索文件 (.well-known/openid-configuration 與 JWKS 公鑰集)。在安全設計上，OAuth 2.1 草案已正式廢除 Implicit Flow 與 Resource Owner Password Credentials Flow，統一要求採用 Authorization Code + PKCE，並強制驗證 state 防禦登入 CSRF、精確核對 redirect_uri，以及在驗證 ID Token 時務必檢查 aud (Audience) 與 iss (Issuer) 避免跨應用權杖混淆攻擊 (Confused Deputy Attack)。
-->

---
<!-- header: '7.6 課堂思辨、Lab 07 與解答總結' -->

## 概念核對問答 (CCQ 1)

<div class="ccq-columns">
<div class="ccq-text">

某三人新創團隊須於六週內推出具備管理後台與關聯式帳務表的校園服務，且上線後發現「清單頁先查 200 位會員，再於迴圈內逐筆查每位會員訂單」導致延遲飆升。下列哪一組架構選型與效能對策最為恰當？

- **A.** 採用全端單體框架（如 Django）整合 ORM、模板與 Admin 加速交付，並改用 `JOIN` 或批次 `IN` 查詢消除 N+1 瓶頸。
- **B.** 拆分多組微服務與獨立前端 SPA 降低初期開發成本，並把迴圈內逐筆 SQL 查詢改為 `async/await` 循序等待消除瓶頸。
- **C.** 採用純無資料庫架構將會員與訂單改存於 `localStorage`，並於每次迴圈查詢前手動建立重複複合索引以加速讀取。
- **D.** 採用前後端分離搭配無結構純文字檔儲存帳務資料，並於每個 HTTP 請求中關閉連線池與外鍵約束來消除查詢延遲。

</div>
<div class="ccq-logo">
<div class="ccq-badge-card">
<div class="ccq-badge-icon">🏗️</div>
<strong>CCQ 1</strong><br>
架構典範選型<br>
Django 全端單體<br>
消除 N+1 查詢
</div>
</div>
</div>

<!--
本題整合評量第 7.1 節的架構選型判斷與第 7.3 節的資料庫效能瓶頸診斷。針對三人團隊、六週時程、具備後台與關聯式帳務表的需求，採用電池全含的全端單體（如 Django）可免除 CORS、雙套專案同步與手刻後台成本，交付效率遠高於過早拆分微服務（選項 B 的過度設計且 async 循序等待仍會發出 201 次往返查詢）。選項 C 違反伺服器端持久化與安全邊界，選項 D 破壞 ACID 帳務一致性並惡化連線開銷。將迴圈內逐筆查詢改寫為單次 SQL JOIN 或批次 IN 查詢（ORM 的 prefetch/select_related）才是根治 N+1 查詢風暴的標準工程解。正確答案為 A。
-->

---
<!-- header: '7.6 課堂思辨、Lab 07 與解答總結' -->

## 概念核對問答 (CCQ 2)

<div class="ccq-columns">
<div class="ccq-text">

某金融課程入口系統要求「帳號被停權或使用者按下全部裝置登出時，既有憑證必須在 1 秒內立即失效」，且未來計畫部署多台後端實例做水平擴展。下列哪一種狀態與驗證設計最符合需求？

- **A.** 簽發 7 天效期的無狀態 JWT 並存入 `localStorage`，登出時僅刪除前端儲存值即可讓所有伺服器立即拒絕舊憑證。
- **B.** 採用集中式 Redis 保存伺服器端 Session 搭配 `HttpOnly` Cookie，登出或停權時刪除 Redis 鍵值即可跨實例即時撤銷。
- **C.** 將伺服器端 Session 存放於各台後端進程的本機記憶體雜湊表，無需共用儲存即可讓負載平衡器隨機導流至任意節點。
- **D.** 將使用者帳號與明文密碼以 Base64 編碼後寫入一般 Cookie，每次請求時由後端直接解碼比對即可兼顧擴展與撤銷。

</div>
<div class="ccq-logo">
<div class="ccq-badge-card">
<div class="ccq-badge-icon">🔐</div>
<strong>CCQ 2</strong><br>
Session vs JWT<br>
即時撤銷機制<br>
多節點水平擴展
</div>
</div>
</div>

<!--
本題評量第 7.4 節狀態管理在「即時撤銷 (Immediate Revocation)」與「多實例水平擴展 (Horizontal Scaling)」兩項架構約束下的權衡能力。選項 A 的 7 天長效無狀態 JWT 即使前端刪除了 localStorage，攻擊者若已側錄該 Token 仍可持續呼叫後端長達 7 天，且 localStorage 易遭 XSS 竊取。選項 C 將 Session 存於單機記憶體會造成水平擴展失效：當使用者下一次請求被負載平衡器導向另一台實例時，將因查無 Session 而被迫登出。選項 D 將明文帳密以可逆編碼存入 Cookie 屬嚴重資安缺陷。唯獨選項 B 透過集中式 Redis 共享伺服器端工作階段搭配 HttpOnly Cookie，能同時滿足跨節點水平擴展、防 XSS 讀取與毫秒級強制撤銷。正確答案為 B。
-->

---
<!-- header: '7.6 課堂思辨、Lab 07 與解答總結' -->

## 課堂實作思辨：Middleware 管線與索引壓測設計

<div class="discussion-columns">
<div class="discussion-text">

請兩人一組，於 <strong>5 分鐘</strong>內完成以下兩項後端架構設計推演：

1. **Middleware & RBAC 管線順序設計**：
   - 你有四個處理單元：`[A] X-Response-Time 耗時追蹤`、`[B] requireAuth 驗證憑證`、`[C] requireRole('admin') 角色檢查`、`[D] CORS 預檢處理`。
   - **思考**：這四個單元的正確註冊順序為何？若把 `[B]` 排在 `[D]` 之前，瀏覽器跨源請求會發生什麼故障？
2. **索引與查詢診斷實測**：
   - 資料表 `tasks(id, owner_id, status, priority, created_at)` 存有 10 萬筆資料，高頻查詢為 `WHERE owner_id = ? AND status = 'todo' ORDER BY priority DESC`。
   - **思考**：應如何設計複合索引欄位順序？如何透過 `EXPLAIN QUERY PLAN` 確認已從 `SCAN` 轉為 `SEARCH USING INDEX`？

</div>
<div class="discussion-logo">
<div class="ccq-badge-card">
<div class="ccq-badge-icon">⚙️</div>
<strong>Pair Design</strong><br>
限時 5 分鐘<br>
管線執行順序<br>
複合索引推演
</div>
</div>
</div>

<!--
本頁課堂思辨旨在訓練學生對請求生命週期順序與資料庫執行計畫的敏感度。第一題的關鍵在於瀏覽器發送 CORS Preflight (OPTIONS) 請求時「不會攜帶 Authorization 標頭或使用者認證資訊」：若開發者誤將 requireAuth 掛在 CORS 中介層之前，OPTIONS 預檢請求會直接被回傳 401 Unauthorized，導致所有前端跨源呼叫全面癱瘓；正確順序應為 X-Response-Time（最外層才能量測完整時間）➔ CORS 處理 ➔ requireAuth ➔ requireRole('admin')。第二題引導學生思考等值條件 (owner_id, status) 置於索引前導、排序欄位 (priority) 接續其後的複合索引結構，以同時消除全表掃描與額外暫存排序 (TEMP B-TREE)。
-->

---
<!-- header: '7.6 課堂思辨、Lab 07 與解答總結' -->

## Lab 07 實作預覽：Express ⇄ FastAPI 雙後端契約實戰

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 雙後端實作專案與入口連結

- 📖 **實習手冊**：[Lab 07 雙語言後端與身分驗證實戰](../../lab.html?file=LabDemo/u07_backend/lab07_dual_backend_auth.md)
- 🚀 **一鍵抽換展示**：[One-Click Backend Switcher Client](../../LabDemo/u07_backend/demo-client/index.html)

| 元件目錄 | 技術棧與執行指令 |
| :--- | :--- |
| **`demo-node/`** | Express (`:3001`) + `node:sqlite` + `scrypt` |
| **`demo-python/`** | FastAPI (`:8000`) + Pydantic `/docs` + `sqlite3` |
| **`contract_test.mjs`** | 零依賴自動化測試（15 項契約驗收） |
| **`demo-client/`** | 支援模擬器 / `:3001` / `:8000` 一鍵切換 |

</div>
<div class="card">

### 核心驗收步驟與 🤖 AI 遷移演練

1. **同步驗收雙後端**：執行 `node contract_test.mjs http://127.0.0.1:3001` 與 `:8000`，雙雙達成 `15/15 PASS`。
2. **一鍵抽換展示**：開啟 `demo-client`，不改任何前端程式碼，現場切換 Express 與 FastAPI 驗證 `alice` (`403`) 與 `admin` (`200`)。
3. **10 萬筆索引實測**：以 SQLite `EXPLAIN QUERY PLAN` 記錄有無索引之耗時倍率。
4. **🤖 Antigravity 實戰**：以 `.agents/rules/backend-clean.md` 鎖定三層架構與參數化 SQL 紅線，請 AI 跨語言遷移新端點並以契約測試驗收！

</div>
</div>
</div>

<!--
Lab 07 是本章最核心的綜合實作實驗，完整實踐了本課程「方案 C」的教學藍圖。專案中提供結構完全對稱的 demo-node (Node.js Express) 與 demo-python (Python FastAPI)，兩者皆落實 Router/Service/Repository 三層分離、加鹽 scrypt 密碼雜湊、HttpOnly Cookie 搭配 Bearer Token 雙軌驗證、RBAC 管理員審計守衛、所有權越權防禦與登出即時撤銷。互動前端 demo-client 亦內建瀏覽器模擬器模式，讓學生即便在 GitHub Pages 靜態網頁也能立刻操作完整 API 契約，回到本機後再啟動真實雙後端執行 contract_test.mjs 與 Antigravity 跨語言遷移練習。
-->

---
<!-- header: '7.6 課堂思辨、Lab 07 與解答總結' -->

## 本章參考解答與核心總結 (Reference Answers & Summary)

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 隨堂測驗與思辨參考解答

- **CCQ 1 正解：A**
  - 小團隊限期交付含後台與關聯帳務系統首選全端單體（Django），並以 `JOIN` 或批次 `IN` 消除迴圈 N+1 查詢。
- **CCQ 2 正解：B**
  - 集中式 Redis Session ＋ `HttpOnly` Cookie 同時滿足跨節點水平擴展、防 XSS 讀取與 1 秒內強制撤銷。
- **Pair Design 重點解**
  1. 正確管線順序：`[A] Timing` ➔ `[D] CORS` ➔ `[B] AuthN` ➔ `[C] RBAC`（若 AuthN 在 CORS 前會擋掉無憑證的 `OPTIONS` 預檢）。
  2. 複合索引建議：`CREATE INDEX idx_tasks ON tasks(owner_id, status, priority DESC)`。

</div>
<div class="card">

### Ch07 後端架構工程心法總結

- **架構務實選型**：小團隊與內容後台善用全端單體（Django/Rails）；多端點與異質服務則以契約驅動 API 分離。
- **潔淨三層解耦**：Router 只管 HTTP、Service 管規則、Repository 管參數化 SQL；用自動化契約測試保護跨語言演進。
- **效能與資料防線**：預設關聯式 SQL 搭配 Redis；永遠用參數化查詢防 SQLi、善用 `EXPLAIN` 驗證索引、杜絕 N+1 查詢。
- **可驗證的信任邊界**：密碼必用加鹽 `Argon2id`/`scrypt`；理解 Session vs JWT 權衡，第三方登入一律採 **OAuth 2.0 PKCE + OIDC**。

</div>
</div>
</div>

<!--
本頁匯整 Ch07 兩題概念核對問答、課堂管線與索引思辨之參考解答，以及全章四大工程心法。從下週第八章開始，我們將延續本章對單體架構、Redis 集中式狀態與無狀態服務的基礎認識，將視角從「單台後端應用程式」拉升至「整體 Web 系統架構演進」，深入剖析系統如何從小型單體逐步擴展為具備負載平衡、快取策略、讀寫分離與非同步佇列的中大型分散式系統。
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
