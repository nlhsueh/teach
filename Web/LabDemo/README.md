# 🧪 LabDemo：現代網頁程式設計 (Web Programming) 實習示範專案

本專案為 **網頁程式設計（Web Programming）** 課程 Ch01–Ch04 之上機實習範例與手冊集合，涵蓋瀏覽器與 HTTP 運作原理、語意化 HTML5、現代 CSS3 版面與響應式設計，以及現代 JavaScript (ES6+) 與 DOM 事件驅動開發。

所有範例皆採用 **零建置工具、原生標準 Web 平台（Vanilla HTML5 / CSS3 / ES6+）** 撰寫，方便學生直接以瀏覽器或 Live Server 執行與除錯。

---

## 📚 實驗單元導覽 (Lab Units Index)

| 單元 | 主題 | 實習手冊 (Lab Manual) | 互動實作範例 (Live Demo) |
| :--- | :--- | :--- | :--- |
| **Unit 01** | **現代網頁開發導論與 DevTools / AI 工具** | [Lab 01A：DevTools 與 HTTP](./u01_intro/lab01_devtools_http.md) · [Lab 01B：Antigravity 與 AGENTS/Skills](./u01_intro/antigravity_web.md) | [開啟 Demo](./u01_intro/demo/index.html) (`u01_intro/demo/`) |
| **Unit 02** | **語意化 HTML5 與原生互動元件** | [Lab 02：語意化架構、表單與原生疊層](./u02_html/lab02_semantic_html.md) | [開啟 Demo](./u02_html/demo/index.html) (`u02_html/demo/`) |
| **Unit 03** | **現代 CSS3、Flexbox、Grid 與 RWD** | [Lab 03：設計權杖、雙向版面與容器查詢](./u03_css/lab03_modern_css.md) | [開啟 Demo](./u03_css/demo/index.html) (`u03_css/demo/`) |
| **Unit 04** | **現代 JavaScript (ES6+)、DOM 與非同步** | [Lab 04：事件委派、安全渲染與 Fetch](./u04_js/lab04_modern_js_dom.md) | [開啟 Demo](./u04_js/demo/index.html) (`u04_js/demo/`) |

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
