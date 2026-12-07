# 🧪 LabDemo：現代網頁程式設計 (Web Programming) 實習示範專案

本專案為 **網頁程式設計（Web Programming）** 課程 Ch01–Ch07 之上機實習範例與手冊集合，涵蓋瀏覽器與 HTTP、語意化 HTML5、現代 CSS3、ES6+ DOM、React ⇄ Vue 3 雙框架、OpenAPI/CORS/SSE 以及 Express ⇄ FastAPI 雙後端契約實戰。

所有範例皆採用 **零建置工具、原生標準 Web 平台（Vanilla HTML5 / CSS3 / ES6+）** 撰寫，方便學生直接以瀏覽器或 Live Server 執行與除錯。

---

## 📚 實驗單元導覽 (Lab Units Index)

| 單元 | 主題 | 實習手冊 (Lab Manual) | 互動實作範例 (Live Demo) |
| :--- | :--- | :--- | :--- |
| **Unit 01** | **現代網頁開發導論與 DevTools / AI 工具** | [Lab 01A：DevTools 與 HTTP](./u01_intro/lab01_devtools_http.md) · [Lab 01B：Antigravity 與 AGENTS/Skills](./u01_intro/antigravity_web.md) | [開啟 Demo](./u01_intro/demo/index.html) (`u01_intro/demo/`) |
| **Unit 02** | **語意化 HTML5 與原生互動元件** | [Lab 02：語意化架構、表單與原生疊層](./u02_html/lab02_semantic_html.md) | [開啟 Demo](./u02_html/demo/index.html) (`u02_html/demo/`) |
| **Unit 03** | **現代 CSS3、Flexbox、Grid 與 RWD** | [Lab 03：設計權杖、雙向版面與容器查詢](./u03_css/lab03_modern_css.md) | [開啟 Demo](./u03_css/demo/index.html) (`u03_css/demo/`) |
| **Unit 04** | **現代 JavaScript (ES6+)、DOM 與非同步** | [Lab 04：事件委派、安全渲染與 Fetch](./u04_js/lab04_modern_js_dom.md) | [開啟 Demo](./u04_js/demo/index.html) (`u04_js/demo/`) |
| **Unit 05** | **前端架構與現代框架（React ⇄ Vue 3）** | [Lab 05：雙框架對照與 AI 遷移](./u05_framework/lab05_react_vue_dual.md) | [React Demo](./u05_framework/demo-react/index.html) · [Vue 3 Demo](./u05_framework/demo-vue/index.html) |
| **Unit 06** | **Web API、OpenAPI、CORS 與 SSE** | [Lab 06：REST、CORS 與即時串流](./u06_api/lab06_rest_cors_sse.md) | [開啟儀表板](./u06_api/demo/index.html) (`u06_api/server.mjs`) |
| **Unit 07** | **後端典範與 Express ⇄ FastAPI 雙後端** | [Lab 07：雙後端契約實作與驗證](./u07_backend/lab07_dual_backend_auth.md) | [一鍵切換前端](./u07_backend/demo-client/index.html) (`demo-node` / `demo-python`) |

---

## 📁 專案目錄結構

```text
Web/LabDemo/
├── README.md                          # 專案總導覽
├── u01_intro/                         # Unit 01：導論與 DevTools / HTTP
│   ├── lab01_devtools_http.md         # 實習手冊
│   └── demo/                          # Web & Browser Anatomy Playground
├── u02_html/                          # Unit 02：語意化 HTML5
│   ├── lab02_semantic_html.md         # 實習手冊
│   └── demo/                          # Campus Tech Symposium 語意網頁
├── u03_css/                           # Unit 03：現代 CSS3 與 RWD
│   ├── lab03_modern_css.md            # 實習手冊
│   └── demo/                          # 純 CSS 響應式展示與容器查詢
└── u04_js/                            # Unit 04：現代 JS 與 DOM 互動
    ├── lab04_modern_js_dom.md         # 實習手冊
    └── demo/                          # Study Sprint Task Tracker 應用
├── u05_framework/                     # Unit 05：React ⇄ Vue 3 雙框架對照
│   ├── lab05_react_vue_dual.md        # 實習手冊
│   ├── demo-react/                    # React 18+ 免建置 ESM 實作
│   └── demo-vue/                      # Vue 3 Composition API 實作
├── u06_api/                           # Unit 06：OpenAPI、CORS 與 SSE
│   ├── lab06_rest_cors_sse.md         # 實習手冊
│   ├── openapi.yaml                   # OpenAPI 3.1 契約規格
│   ├── server.mjs                     # 零依賴 Node.js REST/ETag/SSE 伺服器
│   └── demo/                          # API & SSE 互動儀表板（含內建模擬器）
└── u07_backend/                       # Unit 07：Express ⇄ FastAPI 雙後端
    ├── lab07_dual_backend_auth.md     # 實習手冊
    ├── contract_test.mjs              # 15 題自動化 API 契約驗證腳本
    ├── demo-node/                     # Node.js Express 分層後端 (:3001)
    ├── demo-python/                   # Python FastAPI 分層後端 (:8000)
    └── demo-client/                   # 一鍵切換雙後端前端（含內建模擬器）
```

---

## 🛠️ 本地啟動開發伺服器（建議）

為了讓 `fetch()`、ES Modules 與 `lab.html` 講義閱讀器完整運作，建議於 `Web/` 目錄下啟動本機 HTTP 伺服器：

```bash
# 方法 1：使用 Python 內建伺服器
cd Web
python3 -m http.server 8000

# 方法 2：使用 Node.js serve
npx -y serve Web -l 8000
```

啟動後，請在瀏覽器開啟 `http://localhost:8000/` 瀏覽課程總入口與所有實習範例。
