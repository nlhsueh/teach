# oTeach 教學教材 Monorepo / 多課程開發規範與架構備忘錄

本檔案由 Antigravity AI 與薛念林教授共同梳理建立，記錄了從 Google Drive 遷移至本機工作區的架構決策與最新進度。

---

## 1. 核心架構決策背景（為什麼搬移至 oTeach？）

1. **脫離 Google Drive 雲端鎖死**：
   * 原先在 Google Drive (`gTEACH/`) 進行 Git 開發，頻繁發生 `.git/index.lock` 鎖死、雲端雙向同步衝突（產生如 `demoBMI 2` 副本）與極度卡頓問題。
2. **職責徹底分離原則**：
   * **`~/oTeach/` (本機 SSD + Git + GitHub)**：
     - 專門存放「教材源碼（Markdown、CSS、產出之 HTML/PDF、範例程式碼、`AGENTS.md`）」。
     - 完全由 Git 與 GitHub 進行版本控制，離線操作飛速、零衝突。
   * **`Google Drive (gTEACH/gTeachXX)` (雲端硬碟)**：
     - 專門存放「不進 GitHub 之非公開私密資料」（如未公開之期中期末考題、標準解答、評分表、未剪輯大錄影檔、大型 zip 包）。
     - Google Drive 端的重複 Git 歷史與源碼已移至 `_backup_old_git/` 封存，不再受 Git 監控。

---

## 2. 雙機多工作區架構 (nTeach / oTeach) 與目錄結構

* **家裡電腦 (Home)**：`/Users/nlh/homeTeach/`
  * `~/homeTeach/nTeach/` (本機教材 Git 倉儲)
  * `~/homeTeach/nickedupocket/` (互動題庫系統 Git 倉儲)
* **辦公室電腦 (Office)**：`~/oTeach/`
  * 同層並列 `nickedupocket/`，完全透過 GitHub 雙向同步。

```
<工作區根目錄 (nTeach 或 oTeach)>/
  ├── scripts/                     <-- ★ 自動化腳本庫
  │     ├── sync_iActivity.py      (互動題目 CCQ、QR Code 與 nickedupocket 同步)
  │     ├── generate_lecture_pdf.js(講義手冊 PDF 編譯)
  │     └── zip_labdemo.sh         (LabDemo 打包至 Google Drive 腳本)
  │
  ├── themes/                      <-- ★ 跨課程共用主題庫
  │     ├── quiz-theme.css         (全章節即時互動自我測驗樣式)
  │     ├── syllabus-theme.css     (課程大綱與導覽樣式)
  │     └── academic-theme.css     (學術簡報樣式)
  │
  ├── SQA/                         <-- 軟體品質保證 (SQA) 課程工作區
  │     ├── Slide/                 (投影片 Markdown、HTML、PDF)
  │     ├── Lecture/               (講義)
  │     ├── LabDemo/               (Java 實作範例程式碼與實習手冊)
  │     ├── img/                   (教學圖檔與自動產生之 CCQ QR Code)
  │     ├── index.html / lab.html  (SQA 課程門戶入口)
  │     └── .marprc.json           (配置引入 ../themes/)
  │
  ├── UX/                          <-- 使用者體驗設計 (UX) 課程工作區
  ├── Python/                      <-- Python 程式設計與 AI 應用課程工作區
  └── SE/                          <-- 軟體工程 (SE / ASE) 課程工作區
```

---

## 3. 重要技術規格與標準

1. **投影片撰寫規格 (Marp)**：
   * 題庫與隨堂測驗一律使用 **100% 純 Markdown 格式**（禁止手寫 `<div class="quiz-layout">` 等 HTML 標籤），由主題腳本透過 Progressive Enhancement 自動原地增強為即時點擊作答回饋與解析展開。
   * 選項清單一律直接顯示（使用 `-` 符號，不使用 `*` 漸進逐條淡入）。
   * 投影片頂部 Header 導覽一律採用純目錄下拉選單（`nav-dropdown`），預設隱藏，hover/click 時展開。
   * **雙語簡報即時切換按鈕規範（EN ⇄ 繁，禁加日夜模式）**：
     - 凡同時產出英文與繁體中文雙版本之 Marp 投影片，頂部 Header 右側（緊鄰 `Sections ▾`／`章節導覽 ▾` 下拉選單左側）一律配置**雙語切換按鈕**：英文版顯示 `🌐 繁`（代表繁體中文）、中文版顯示 `🌐 EN`。
     - **同頁同步切換**：點擊切換按鈕時須透過腳本自動保留當前頁碼 hash（`window.location.hash`，如 `#12`），讓讀者無縫停留在同一頁對應之語言版本，不可重置回第 1 頁。
     - **不提供日夜模式切換**：頂部導覽列保持精簡，**嚴禁額外加入白天／夜間（Light/Dark mode）切換按鈕**。
   * **第 2 頁「本章重點導讀 (Outline)」章節點擊跳轉與虛線樣式規範**：每一份投影片第 2 頁的大綱／重點導讀所列出的各章節（如 `5.1 ...`、`5.2 ...`），一律提供可點擊跳轉至該章節起始頁的超連結（`[**X.Y 章節標題**](#目標頁碼)`），並於底部導覽腳本中透過章節編號自動動態校準目標頁碼 `#id`。**視覺樣式一律比照 SE 規範採用低調虛線底線**（`color: #0b3c5d !important; text-decoration: none !important; border-bottom: 1.5px dashed #328cc1 !important;`，`:hover` 轉為實線 `#0284c7` 搭配淺藍底 `#e0f2fe`），**嚴禁被全域藍色實底線 `section a` 規則覆蓋**。
   * **練習題、CCQ 與互動實驗室背景變色規範（比照 SE `#eaf2f8`）**：凡包含隨堂測驗（`div.ccq-columns`）、課堂推演／動腦挑戰／思辨練習，或各類互動式探索實驗室的投影片，一律透過主題 CSS 的 `section:has(...)` 將投影片背景色設為淺藍 **`background-color: #eaf2f8 !important;`**，與一般白底概念投影片形成清楚視覺區隔。
   * **全版圖片投影片 (full-image-slide)**：比照 SE / ASE 規範，即便是全版圖片，頁碼（`::after`，右下角深色浮動膠囊）與頂部 Header 導覽（右上角淺色毛玻璃膠囊）均須正常呈現，確保簡報換頁進度與章節跳轉不中斷；僅底部 `footer` 予以隱藏。
   * **圖文分割版面 (`content-figure` / `split46` / `split55` / `split64` / `split73` / `.card img` / 程式碼區塊) 點擊原地放大 (In-Place Click-to-Zoom)**：在各分割版面圖片、卡片內圖片（排除 `.emoji` 與 `.name-card`）與可放大程式碼區塊中，**嚴禁滑鼠移入（`:hover`）即自動放大造成閱讀干擾**；改為**滑鼠移至上方時僅顯示放大鏡游標（`cursor: zoom-in`），點擊後才在原位置平滑放大（切換 `.is-inplace-zoomed`，游標變為 `cursor: zoom-out`），再次點擊（或按 `Esc`／點擊空白處）即恢復原狀**。右側欄位定錨於右側往左放大、左側欄位定錨於左側往右放大，並透過 `--zoom-scale` / `--split-zoom-scale` 動態限制放大後絕不超出 `1280×720` 投影片邊界；且 `<div class="left">`、`</div>`、`<div class="right">` 標籤一律頂格撰寫（0 縮排）。
   * **行內程式碼 (Inline `` `code` ``) 無背景色渲染規範**：比照 SQA 簡報主題（`sqa-theme.css`），投影片中的行內程式碼（`:not(pre, marp-pre) > code`）一律採用**無背景色、無邊框、零內距**（`background: transparent !important; border: none !important; padding: 0 !important;`），搭配等寬字體（`0.9em`、粗體 `600`、石板灰 `#475569`；標題內為深海軍藍 `#0b3c5d`；超連結內為連結藍 `#2563eb`），消除 Gaia 預設深色膠囊底塊造成的畫面雜亂感。
   * **Marp / CommonMark 粗體與行內語法防破版規範（嚴禁印出裸露 `**`）**：
     - **中文全形標點緊鄰禁令**：在中文句子中，若粗體開頭或結尾包含全形標點（如 `（...）`、`「...」`、`《...》`）且前後緊鄰中文字元（例如 `**主動式助手（Proactive Assistant）**架構`），CommonMark 的 flanking delimiter 規則會判定失效而直接把 `**` 印在 HTML 與 PDF 畫面上！凡此情境**一律改用 HTML `<strong>...</strong>` 標籤**。
     - **HTML 區塊內禁寫 Markdown 語法**：在 `<div class="callout">`、`<div>`、`<span>` 等 HTML 區塊內，嚴禁混寫 Markdown `**...**` 或 `` `...` ``，**一律改用 `<strong>...</strong>` 與 `<code>...</code>`**。
     - **編譯後必檢**：每次編譯 Marp HTML 後，必須檢查 `<section>` 內文不得殘留非統計顯著星號（如 `p < 0.01` 之 `**`）的裸露 `**`。
   * **投影片深度註解 (Marp Presentation Notes) 強制規範**：
     - **定位與風格（論文／教材精讀補充，非口說順稿）**：每一頁投影片底部的 `<!-- ... -->` 註解，重點在於**詳細解說與補充簡報因版面精簡而省略的論文／教材內容**，讓讀者同時瀏覽投影片與 Notes 時，獲得如同閱讀完整論文或講義般的深度理解。**嚴禁撰寫口頭報告串場順稿**（如「大家好」、「接下來我們看下一頁」、「歡迎提問」等口語過場句）。
     - **內容要點**：每頁註解應視該頁主題深入補充（1）**理論背景與設計動機**（為何如此設計、與既有文獻之差異）、（2）**方法與公式細節**（變數定義、參數設定、實驗控管與演算法流程）、（3）**數據與圖表深度解讀**（統計檢定值、樣本分組意義、例外現象與論文原文討論之研究限制），並與該頁簡報語言一致（英文簡報寫嚴謹英文學術解說、中文簡報寫繁體中文學術解說）。
     - **語法隔離**：註解必須獨立為該頁最底部的 `<!-- ... -->` 區塊（不可與 `<!-- _class: ... -->` 等 Marp 指令混寫），且內容嚴禁出現連續雙減號 `--` 以免截斷 HTML 註解。
   * **CCQ 隨堂測驗排版與命題規範**：
     - **禁止重複標題**：投影片頂部已具備 `## 概念核對問答 (CCQ X)`，`<div class="ccq-text">` 內部直接進入題目，嚴禁重複出現 `#### 🙋 **概念核對問答**` 產生冗餘。
     - **選項長度對稱平衡**：所有選項（A, B, C, D）字數應精準提煉且長度相當，**嚴禁標準答案明顯比干擾項長**，避免洩漏線索（Anti-Length Cue Bias）。
     - **答錯不立即揭露正解（引導重試原則）**：CCQ 隨堂觀念測驗在學生點選錯誤選項時，**嚴禁立即標示出正確選項、顯示正確答案代號或展開完整解答解析**；僅將該錯誤選項標紅並提示「再想想看，請重新嘗試」，待學生真正選中正確答案後才亮綠燈並展開完整解析。
   * 編譯投影片時必須在課程目錄下執行（例如 `cd SQA && npx @marp-team/marp-cli ...`）或帶入 `--config .marprc.json`，以確保 `sqa-theme.css` 與全套樣式正確注入。
2. **互動題目 (CCQ) 生命週期與同步 SOP**：
   * **執行同步**：`python3 scripts/sync_iActivity.py -c sqa`（亦可指定 `ux`、`se`、`python` 或 `--all`）。
   * **自適應機制**：腳本會自動尋找同層或相鄰的 `nickedupocket` 專案，自動解析 Lecture、Slide 與 LabDemo 手冊中的題目，產出 QR Code 圖檔，更新 `nickedupocket/public/courses/` 題庫，並自動完成 `git push` 到 GitHub Pages。
3. **日常工作流程 SOP**：
   * **開工**：`git pull`
   * **開發**：在本機 SSD 快速編輯 Markdown、編譯投影片、同步 CCQ。
   * **收工**：`git add . && git commit -m "..." && git push`
3. **教材封裝與自動化指令 (Custom Triggers)**：
   * **觸發語句**：當使用者指示 **`zip the LabDemo`**、**`打包 LabDemo`** 或類似語句時：
     - **自動執行動作**：立即執行腳本 `/Users/nick-mini-26/oTeach/scripts/zip_labdemo.sh`。
     - **背景機制**：該腳本會將 `oTeach/SQA/LabDemo` 排除 `target/`、`.DS_Store`、`logs/*` 與 macOS `._*` 隱藏元資料，打包成最乾淨的 `LabDemo.zip`，並自動原子性更新至 Google Drive：
       `~/Library/CloudStorage/GoogleDrive-nlhsueh@gmail.com/我的雲端硬碟/gTEACH/gTeachSQA/LabDemo-zip/LabDemo.zip`。
     - **結果反饋**：執行完成後立即回報檔案大小與完整性檢查結果。
4. **講義手冊 (Lecture PDF) 排版與防橫向溢出規範 (Anti-Overflow & Zero-ASCII-Box Rules)**：
   * **全面禁止 ASCII 框線表格与文字圖**：不論單行字元長短，嚴禁在程式碼區塊（` ``` `）中使用 `+----+`、`┌───┐`、`| ... |`、`--->` 等 ASCII 符號拼製表格、方框或文字流程圖（避免中英文混排與自動折行造成右邊界錯位跑版）。
   * **標準替代語法**：結構化表格一律使用標準 GitHub Flavored Markdown 表格語法（`| ... |`）；重點框使用引言（`> ...`）；架構與流程圖一律直接引用 SVG/PNG 圖檔或改用 GFM 表格／清單。
   * 程式碼區塊（真實程式碼如 Java/Python/PlantUML）與 AI 提示詞單行長度上限嚴格控制在 60–65 字元以內。
   * 講義編譯一律調用 `scripts/generate_lecture_pdf.js`，確保 `white-space: pre-wrap`、目錄書籤與印刷防溢出樣式生效。
5. **GitHub Pages 跨平台相容性與符號排版規範 (Anti-LaTeX Rules)**：
   * **嚴禁使用 LaTeX 數學標記**：GitHub Pages 靜態網站不支援原生 LaTeX 解析，嚴禁在 Markdown（Slide、Lecture、LabDemo）中使用 `$\rightarrow$`、`$\ge$`、`$\le$`、`$\pm$` 等語法，避免學生在網頁端看到未解析的裸露代碼。
   * **符號替代原則（全面採用 Emoji / Unicode / 純文字）**：
     - **流程推進 / 箭頭**：使用 `➔` 或 Emoji `➡️`、`👉`（嚴禁使用 `$\rightarrow$`）。
     - **不等式與邊界**：使用 `>= 65`、`<= 10` 或 `≥ 65`、`≤ 10`（嚴禁使用 `$\ge$`、`$\le$`）。
     - **正負與運算**：使用 `± 1`、`×`、`*`、`5^n`（嚴禁使用 `$\pm$`、`$\times$`）。
     - **邏輯符號**：使用 `AND`、`OR`、`NOT`、`&&`、`||`、`!` 或中文說明（嚴禁使用 `$\land$`、`$\lor$`、`$\neg$`、`$\implies$`）。
     - **重點指示與狀態**：多善用直覺的 Emoji，如 🎯, 💡, ⚠️, ❌, ✅, ⏱️, 🏁。
   * **變數上下標規範 (HTML sup / sub)**：
     - **上標**：一律使用 `<sup>`（如 `a<sup>1</sup>`、`f<sup>t</sup>`），嚴禁使用裸露脫字號 `a^1`。
     - **下標**：一律使用 `<sub>`（如 `M<sub>4</sub>`、`D<sub>1</sub>`、`TC<sub>1</sub>`），嚴禁使用裸露下底線 `M_4`。
6. **投影片表格排版與防溢出規範 (Slide Table Anti-Overflow)**：
   * 投影片 (16:9) 高度有限，全域 `table` 字體一律設定為緊緻之 `0.78em`（約 17px~18px），儲存格垂直內距設定為 `5px~6px`。
   * 確保 8～10 列之大型規格表或打點矩陣能完整容納於單頁中，嚴禁垂直向下溢出遮蔽投影片底部之 `footer`（章節資訊）與頁碼。
7. **台灣繁體中文技術術語規範 (Terminology Guardrails)**：
   * **外掛（禁用「插件」）**：撰寫繁體中文投影片、講義、實習手冊與回覆時，翻譯 `plugin` 一律使用「**外掛**」（或「外掛程式」），**嚴禁使用「插件」**。
8. **Moodle 考題／測驗命題與 XML 封裝規範 (Exam & Quiz Authoring Guardrails)**：
   * **反線索偏誤（Anti-Cue Bias，單選與複選全面適用）**：
     - **選項長度對稱平衡**：所有選項字數應相當，**嚴禁正確答案明顯比干擾項長**；事後修正不平衡題目時，應**將較短的干擾項（incorrect）拉長、寫具體，而非縮短正確選項（correct）**。
     - **禁止單獨加註英文翻譯**：嚴禁僅在正確答案中刻意加上括號英文翻譯（如 `（Fault Masking）`）；英文術語須各選項自然一致，否則一律不用。
     - **禁止多餘提示與過度綁定講義**：題幹與正確選項不可藏入洩題線索（如暗示測資個數、提示「誤寫」），亦不可引用未附於題幹中之講義表格列號或圖片，每題須 100% 自足。
   * **圖表判讀題與圖片原生嵌入**：
     - 考卷不應全部是純文字，須適度加入圖表判讀題（如 CFG、真值表、狀態轉換圖、模組呼叫樹、工具報表圖等）。
     - 圖片一律透過 Moodle XML 原生 `<file name="..." path="/" encoding="base64">` 與 `@@PLUGINFILE@@/<filename>` 內嵌，確保單檔匯入 Moodle 與本機預覽皆免額外上傳圖檔。
   * **複選題計分對稱對齊（Symmetric Multi-Choice Scoring）**：
     - 複選題（`<single>false</single>`）採部分給分，且**每個錯誤選項的倒扣比例須與單一正確選項的得分對齊**（不得直接扣 `-100%`）：例如 2 個正解為 `+50% / -50%`、3 個正解為 `+33.33333% / -33.33333%`、4 個正解為 `+25% / -25%`（單題最低 0 分）。
   * **Exam 與 Quiz 合併單一 XML 檔（以 Category 分流）**：
     - 同一階段之隨堂練習（Quiz）與正式考試（Exam）一律合併輸出為**單一 Moodle XML 檔案**，僅以 `<category>` 階層路徑區隔（例如 `$course$/top/SQA_Part2_Quiz/...` 與 `$course$/top/SQA_Final_Exam/...`），一次匯入 Moodle 即可自動分類。
     - 匯入 Moodle 前，使用 `scripts/moodle_xml_previewer.html` 進行純本機健檢、試做與審題標記。
9. **教學簡報影片自動化產製規範 (Slide Video Production Standards)**：
   * 產製腳本：`scripts/generate_slide_videos.py`（支援 `--html` Playwright 互動式錄製模式與 `.pdf` 靜態模式，依小節批次產出 1280×720 H.264 MP4，並同步產出英文字幕 `.srt` 與時間軸完全對齊之繁體中文字幕 `_zh-TW.srt`）。
   * **互動式簡報錄製模式（`--html`，預設優先採用）**：
     - **分段揭露（Fragment Reveals）**：依旁白語句節奏自動觸發 Marp `Space` 鍵逐步顯示 `data-marpit-fragment` 條目。
     - **圖片懸停原地放大（Hover Image Zoom）**：當旁白提及圖表、流程圖或架構圖時，自動觸發 CSS 原地放大效果（`is-inplace-zoomed`），講完後平滑復原。
     - **紅色雷射筆動態導引（Laser Pointer）**：於講述標題、重點卡片、表格列或放大圖示時，透過發光紅色雷射光點即時指向對應視覺區域。
   * **三合一自然收尾設計（杜絕結尾突兀切斷）**：
     - **口語收束語**：每小節最後一頁旁白尾端自動加上簡短自然收尾語（含下一節預告，最後一節則作本章總結收尾）。
     - **留白與淡出**：最後一頁旁白結束後保留 **1.5 秒** 定格靜音緩衝，並於尾端執行 **0.8 秒** 畫面淡出（Fade Out）。
     - **統一學術 Outro 片尾卡**：銜接 **4.5 秒** 統一深藍學術風片尾卡（顯示課程名稱、本節完成標示、`Up Next` 下一節預告與授課教授資訊，含淡入淡出），方便 YouTube 直接套用片尾畫面（End Screen）而不遮擋投影片。
   * **精簡單頁總結（杜絕冗贅複述）**：
     - 投影片旁白若於每頁結尾皆附帶「`To summarize this slide, remember this key takeaway: ...`」等重複性總結句，容易造成聽覺繁瑣；產片腳本僅在**該頁主文旁白確實較長且資訊密集（≥ 140 英文單字）**時才保留單頁總結，一般頁面自動省略。
   * **測驗題（CCQ / 填字 Quiz）引導與思考停頓規範**：
     - 偵測到 `ccq-columns`、`Concept Check Question` 或 `fill-blank-container` 等測驗投影片時，**嚴禁逐字朗讀題目與選項**。
     - 改為簡短口語引導（點出該題對應核心主題，並主動提示觀眾**「可以按暫停鍵思考一下」**），接著在該頁停留 **10 秒** 靜音思考緩衝時間（畫面上保持題目供閱讀），再接續下一頁（或於無獨立解答頁時進入下一節）。
   * **自動產出 YouTube 上架素材 (`youtube_descriptions.md`)**：
     - 每次產片完成後，必須自動於影片輸出目錄（例如 `SE/Slide/video-en/ch04/`）同步產生 **`youtube_descriptions.md`**，完整提供每一支影片的 **YouTube Title（< 100 字元、中英雙語）**、**YouTube Description（含中英文重點條列、授課資訊與 Hashtags）** 與影片時長，方便直接複製貼上至 YouTube Studio。

---

## 4. 下一步規劃藍圖

* **全課程統一教學門戶 (Portal 模式)**：
  - 未來可在 `~/oTeach/index.html` 建立統整入口首頁，展示薛教授所有開設課程（UX, SQA, ASE...）。
  - 單一 GitHub Pages 網址分流給各班級：
    - `https://nlhsueh.github.io/teach/` (總首頁)
    - `https://nlhsueh.github.io/teach/ux/` (給 UX 班級)
    - `https://nlhsueh.github.io/teach/sqa/` (給 SQA 班級)
