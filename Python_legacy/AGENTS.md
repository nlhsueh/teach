# AGENTS.md

## Repository Structure & Build Guidelines for gTeachPython

### 1. Structure
- `Lecture/source/`: Markdown source files for Python lecture notes.
- `Lecture/pdf/`: Generated **A4 portrait (直式) document-style** lecture handout PDFs.
- `Slide/source/`: Marp Markdown source files for **16:9 widescreen (橫式)** presentation slides.
- `Slide/pdf/`: Generated PDF slides.
- `img/`: Shared image assets (`../../img/<chapter>/...`).

---

### 2. 互動題目 (CCQ) 生命週期與同步標準程序 (CCQ Lifecycle & Sync Workflow)

* **階段 1 (初創無 QR 狀態)**：
  * 撰寫新 CCQ 題目時一律為草稿狀態，只需撰寫標準題型、選項與答案解析。
  * **初創時一律為「無 QR」狀態**，不需要手動放 QR Code 圖片或 `[線上作答]` 連結。
* **階段 2 (執行同步)**：
  * 題目撰寫完成後，執行統一同步指令：
    ```bash
    python3 scripts/sync_iActivity.py --course gTeachPython
    ```
  * 同步腳本會自動解析題庫、匯出至 `nickedupocket/public/courses/gTeachPython.md`、產生 QR Code 圖片，並自動回寫嵌入註解編號與 `[課堂互動]` 連結至講義（講義不放 QR Code），投影片則同時嵌入 `[課堂互動]` 連結與 QR 圖檔。
* **階段 3 (題目修改重同步)**：
  * 若後續修改題目內容，保留原有的 `<!-- id: python-chXX-ccqN -->` 註解，再次執行 `sync_iActivity.py` 即可自動冪等更新。
* **階段 4 (編譯 PDF)**：
  * 同步完成後再執行 PDF 編譯。

---

### 3. PDF Generation Rules
- **Lecture (A4 講義手冊 PDF)**:
  ```bash
  node ../scripts/generate_lecture_pdf.js Lecture/source/<name>.md
  ```

- **Slide (16:9 投影片 PDF)**:
  ```bash
  marp --no-stdin Slide/source/<name>.md --pdf --allow-local-files -o Slide/pdf/<name>.pdf
  ```

---

### 4. 新版原生 Web 互動視覺簡報架構 (`Slide/interactive/`)

因 Python 課程講義（`Lecture/`）已承擔閱讀與列印需求、簡報轉 PDF 需求低，自 **Ch03 起** 改採**零建置原生 HTML5 / CSS3 / SVG / Canvas / JS 互動視覺簡報**（保留原 Marp 檔案於 `Slide/source/` 與 `Slide/html/` 供對照，不覆寫；於 `Python/index.html` 卡片提供並列入口）。

#### 目錄與檔案職責
* `Slide/interactive/deck-engine.css` / `deck-engine.js`：跨章節共用簡報引擎（Python 藍 `#0284c7` + 琥珀金 `#f59e0b`，16:9 自適應舞台、頂部章節下拉選單、單行整合底列、逐卡呈現控制器；**不設日夜模式、不設總覽與筆記彈窗**）。
* `Slide/interactive/tour-player.js`：雙軌語音互動導覽引擎（網頁即時導覽 + Playwright 錄影掛鉤 `window.GuidedTour`）。
* `Slide/interactive/chXX_*.html` / `chXX_labs.js`：各章節簡報與互動實驗室（純 DOM 操作、嚴禁不安全 `innerHTML`、按需載入 Pyodide WebAssembly 真 Python 沙盒、整合真實 `../../img/chXX/python-chXX-ccq*.png` QR Code）。
* `Slide/interactive/tours/chXX_full_tour.json`（及離線 `file://` 同步版 `.js`）：劇本與互動動作時間軸。
* `Slide/interactive/tours/audio/<tourId>/`：音檔、`manifest.json`、`manifest.js`（供雙擊 `file://` 免 CORS 載入）與 `.srt` 字幕。

---

### 5. 互動簡報教學排版與 UX 強制規範

1. **「先觀念心法（白底）➔ 再互動實驗（淺藍 `#eaf2f8`）」雙節奏**：
   * 每個重要主題進入互動實驗室（`.slide.is-lab`）前，必須先安排獨立的**白底文字觀念頁**，將語法模板、比較表與記憶口訣寫清楚（例如：`for ... else` = **`nobreak`**、`range(0)` 為空故**內圈完全不執行**、階梯條件**由嚴格寫到寬鬆**、前測迴圈讀到哨兵值須先攔截再累加）。
2. **核心觀念多卡片「引言先行、逐張漸顯」（Progressive Card Reveal）**：
   * 凡核心觀念頁含左右或三欄 `.card`，於 `<section>` 加上 `has-step-cards`，並在卡片列上方放置簡潔**引言（`.slide-lead-intro`）**。
   * 進入該頁時先顯示標題與引言，卡片保持隱藏（純透明不可見，**不顯示虛線佔位框或點擊提示字樣**，比照一般簡報漸進動畫）；點擊簡報畫面或按 `→` / `Space` / `▶` 依序先顯左卡、再顯右卡（若有第 3 張卡再顯第 3 張），展開完畢再翻下一頁；語音導覽劇本可用 `{ "at": ..., "type": "revealCard" }` 同步展開。
3. **表格對齊規範**：
   * **文字敘述／比較表**一律使用 `.concept-table`（**`text-align: left; vertical-align: top;`**）。
   * 僅純布林真值矩陣（`True` / `False`）使用 `.truth-table` 置中對齊。
4. **程式碼追蹤實驗室採 VS Code 逐行除錯風格（Breakpoint Next）與嚴禁字體連字（No Ligatures）**：
   * **嚴禁程式運算子連字**：程式碼與等寬字體（`code, pre, .code-box` 等）必須停用連字（`font-variant-ligatures: none; font-feature-settings: "liga" 0, "calt" 0;`），確保 `>=`、`<=`、`!=`、`==` 明確顯示為兩個 ASCII 字元，絕不可渲染成數學連字（如 `⩾` / `⩽`）。
   * 迴圈與流程追蹤實驗室（如 Ch03 P.17 巢狀迴圈、P.19 `break`/`continue`、P.20 `for...else`）必須拆成逐行執行幀，**單次只高亮當前執行行**：
     * 正常執行行：`.code-line.is-exec`（金黃色底條＋左側 `▶` 箭頭）。
     * 跳過內圈／中斷跳轉行：`.code-line.is-exec-skip`（紅色底條＋左側 `↷` 符號）。
   * 程式碼正下方附 1 行即時執行說明條（`.nest-step-badge`），變數變動時對應 `.mem-box` 加上 `.is-pulse` 強調。
5. **簡報內單行播放列 + 簡報內下方單行字幕 + 零誤差視覺導引**：
   * **Play Bar 置於簡報舞台內（`.deck-dock`）**：頁碼翻頁（`◀ N / M ▶`）、`▶ 播放本頁`/`⏸ 暫停`（快捷鍵 `P` / `K` / `T`）、`⏮`/`⏭`、`自動翻頁`（預設 ON）、`字幕`（預設 ON）、右側 **`語音導讀` 總開關（ON/OFF）**、**`i` 操作說明按鈕（`.deck-help-popover`）** 與 `⛶` 全螢幕整合於**單一行毛玻璃底列**（位於 `#deckStage` 內底端 `bottom: 8px`）；若當前頁面尚未建置語音導讀，自動隱藏全部語音導讀控制項。
   * **簡報內單行輪播字幕**：`.slide-caption` 掛載於 `#deckStage` 內部正下方、緊鄰 `.deck-dock` 上方（`bottom: 44px`，錄影隱藏底列時改為 `12px`；`pointer-events: none`、`white-space: nowrap`），**每次只顯示 1 行短句（12～24 字）**隨語音時間即時切換；劇本可手寫 `captions: [...]` 精準斷句。
   * **防斷音音訊引擎**：`tour-player.js` 採單一持久化已解鎖 `<audio>` 元件＋下一段預載＋`playSessionId` 權杖＋逾時看門狗，避免瀏覽器自動播放策略或舊計時器造成導覽中斷。
   * **空心外角雷射圈＋`rAF` HL 外框**：雷射圈為 16px 半透明空心紅圈停靠元素外角（不遮字）；金色 HL 外框透過 `requestAnimationFrame` 逐幀鎖定 `getBoundingClientRect()`（零偏移誤差）。
6. **CCQ 隨堂觀念檢核規範（不暴雷、去考試化）**：
   * **答錯不馬上公布答案**：只將學生點錯的選項標紅，保持所有選項可立即重試；答錯後才顯示輔助鈕 **「👀 顯示解答」** 供主動查看，答對時則立刻恭喜並展開詳解。
   * **嚴禁提及「考試」**：語音講稿、字幕與畫面提示介紹 CCQ 時，一律聚焦「**確認觀念是否正確**」，嚴禁使用「考試、考題、期中考、必考、拿分數」等措辭。
   * **課堂口語引導節奏**：像台灣大學教授站在講台自然互動，關鍵實驗頁中段主動提示學生「**現在先按一下底下的暫停鍵，自己操作看看**」並於該段設定 `postPauseSec: 2.4` 緩衝。

---

### 6. 高品質 Gemini 2.5 TTS 語音與 MP4 自動化產製流程

#### 模型與聲線定案
* **正式模型**：**`gemini-2.5-pro-preview-tts`**（台灣國語二聲／三聲咬字明顯優於 `gemini-2.5-flash-preview-tts`）。
* **教授聲線**：**`Charon`**（沉穩溫厚、課堂節奏自然）。
* **防 Prompt 洩漏鐵則**（已內建於 `scripts/generate_tour_audio.py`）：
  * **嚴禁將長段中文語氣指令直接放入 Gemini TTS `contents`**（實測模型會偶爾把中文指令一起唸進音檔）。
  * `build_tts_contents()` 一律改用**簡短英文導演前綴 + 冒號 + 引號包住中文正文**（如 `Warm, conversational Taiwanese Mandarin CS professor...: "正文"`），並搭配嚴格時長守衛（`max(18.0, len(text) * 0.275 + 5.0)` 秒）自動偵測異常並重試。

#### 環境需求與常用指令
* **API Key**：於工作區根目錄 `.env`（已 `.gitignore`）設定 `GEMINI_API_KEY=...`；需安裝 `google-genai`。
* **MP3 壓縮與 MP4 錄製（選配）**：安裝 `brew install ffmpeg` 與 `python3 -m pip install playwright && python3 -m playwright install chromium`。
* **合成語音（具 SHA-256 內容雜湊快取，修改哪段只重算哪段，有 `ffmpeg` 時自動正規化 `-16 LUFS` 轉 `.mp3`）**：
  ```bash
  python3 scripts/generate_tour_audio.py Python/Slide/interactive/tours/ch03_full_tour.json --delay 1.5
  ```
* **全自動 Playwright 錄製 1280×720 H.264 MP4 + `.srt`**：
  ```bash
  python3 scripts/record_interactive_tour.py Python/Slide/interactive/tours/ch03_full_tour.json
  ```
* **語音零洩漏抽檢**：可用 `gemini-3.5-flash-lite` 轉錄音檔前 6 秒驗證開頭是否完全吻合正文。

---

### 7. Ch03 目前進度與跨電腦接續待辦 (Handoff Status — 2026-12-13)

* **已完成**：
  * `Python/Slide/interactive/ch03_control.html`：完成 **31 頁**（原 24 頁 + 7 頁白底核心觀念逐卡頁 P.04, P.08, P.10, P.13, P.16, P.18, P.21），文字表全改 `.concept-table` 靠左對齊，所有 `data-jump` 與 `#turtleCanvas` 觸發已同步對齊。
  * `Python/Slide/interactive/ch03_labs.js`：P.17（巢狀迴圈）、P.19（`break`/`continue`）、P.20（`for...else`）已升級為 VS Code 逐行 `▶` 除錯追蹤器；P.27–P.29 全部 13 題 CCQ 已升級為「答錯不暴雷可重試＋手動顯示解答」。
  * `Python/Slide/interactive/tours/ch03_full_tour.json`：已重映射至 31 頁；其中 **P.17（3 段）、P.19（2 段）、P.20（2 段）共 7 段已升級為 `gemini-2.5-pro-preview-tts` (`Charon`) + 單行 `captions` + 暫停引導 + 轉錄驗證零洩漏**。
* **另一台電腦接續待辦（Next Steps）**：
  1. **補寫 7 頁新核心觀念頁（P.04, P.08, P.10, P.13, P.16, P.18, P.21）的導覽劇本與語音**：搭配 `{ "type": "revealCard" }` 展開右卡，統一使用 `gemini-2.5-pro-preview-tts` + `Charon` + 單行 `captions`。
  2. **將其餘既有頁面（P.01–P.03, P.05–P.07, P.09, P.11–P.12, P.14–P.15, P.22–P.31）統一升級為 `gemini-2.5-pro-preview-tts` (`Charon`)**：比照 P.17/P.19/P.20 改寫為自然課堂互動口吻、加入 `captions` 與適度暫停提示，並清除 `s19_01_debugger` / `s22_01_ccq_part3` 等殘留「考點／期中考」措辭，重錄 `s03_01_three_structs` 排除早期舊格式可能的 Prompt 洩漏。
  3. **（建議）為其餘步進實驗室（P.05 縮排、P.11 `while`、P.12 哨兵 `-999`、P.14 `for in list`）補上逐行 `▶` 除錯箭頭**。
  4. **音檔轉 `.mp3` 與 MP4 錄製**：在已安裝 `ffmpeg` 的電腦重跑 `generate_tour_audio.py`（將目前約 41 MB 的 `.wav` 壓縮並 `-16 LUFS` 正規化為約 13 MB `.mp3` 以利 GitHub Pages 發布），並視需要執行 `record_interactive_tour.py` 產製 MP4。
  5. **收尾清理**：發布前刪除試聽／測試暫存檔（`tours/audio/ch03_full_tour/_pro_test_s01_Charon.wav`、`tours/audio/ch03_poc_tour/_voice_samples/`），確認 `.env` 未被追蹤後 `git commit & push`。
