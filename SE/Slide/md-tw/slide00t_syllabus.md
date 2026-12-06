---
marp: true
theme: syllabus-theme
_class: lead
paginate: true
header: '軟體工程 (大學部) | 課程綱要與學習地圖'
footer: '[薛念林教授](https://nlhsueh.github.io/teach/) · [軟體工程 (SE)](../../index.html#tw) <span class="footer-nav-group"><a class="footer-ch-nav" href="slide01t_intro.html" title="下一章：Ch 01 軟體工程導論" aria-label="下一章：Ch 01 軟體工程導論">›</a></span>'
---


# 軟體工程 (Software Engineering)

### 課程綱要與學習地圖 — 115學年度第一學期 (115-1)

<div style="margin-top: 24px; text-align: center;">

**大學部核心必選修課程**  
授課教師：薛念林 教授 
逢甲大學 資訊工程學系 

</div>

---

<!-- header: '1. 課程全貌與學習目標' -->
## 課程全貌與教學理念 (Course Overview & Philosophy)

- **結合理論基礎、現代工具鏈與 AI 典範轉移：**
  - 軟體開發正從傳統手動編寫程式碼，迅速邁向 <strong>AI 輔助與規格驅動工程 (Spec-Driven AI Engineering)</strong>。
  - 本課程兼顧<strong>經典工程嚴謹性</strong>（生命週期、架構設計、品質保證）與<strong>現代工程典範</strong>（AI 協作、CI/CD 流程、實證評測）。
- **課程核心屬性：**
  - **修課對象：** 資訊多元專班。
  - **互動式教學法：** 課堂概念檢驗題 (CCQ) 即時線上作答、架構思辨分析與小組協作研討。

---

## 課程核心學習目標 (CLOs)

- **1. 精通軟體工程核心領域 (Master Core SE Disciplines)：**
  - 深入理解生命週期模型、敏捷/Scrum、需求分析、UML 塑模與系統架構。
- **2. 建立「品質優先」與實證思維 (Quality-First Mindset)：**
  - 內化軟體測試方法（黑箱/白箱測試、覆蓋率）、自動化 CI/CD 與實證量測。
- **3. 嚴謹且負責任的 AI 協作技能 (Rigorous AI Integration)：**
  - 以嚴密規格引導 AI 編程代理人，驗證生成程式碼，防範 AI 幻覺與技術債。
- **4. 使用者體驗的認識與設計 (User Experience Design)：**
  - 理解以人為本的易用性原則 (Heuristics)，掌握介面視覺階層與互動原型。

---

<!-- header: '2. 課程模組與評分標準' -->
## 五大核心課程模組與進度 (Curriculum Roadmap)

- <strong>模組 1：基礎篇 (第 1 週)</strong> — 1968 軟體危機、軟工本質、從程式碼到合格系統。
- <strong>模組 2：流程與需求 (第 2–4 週)</strong> — 敏捷、Scrum、DevOps、規格驅動 AI 流程。
- <strong>模組 3：設計與塑模 (第 5–9 週)</strong> — SOLID 原則、設計模式、UML 塑模、UX、**期中考**。
- <strong>模組 4：品質保證與測試 (第 10–13 週)</strong> — 黑箱/白箱測試、覆蓋率、CI/CD 自動化。
- <strong>模組 5：期末專題發表 (第 15–16 週)</strong> — 實機展示、設計規格追溯答辯。

> ⚠️ **休假提醒：第 3 週 (09/28) 與 第 7 週 (10/26) 為國定假日補假，停課一次。**

---

## 成績評定標準 (Grading Scheme)

- <strong>20% — 期中考 (11/2)</strong>
  - 第一階段專業觀念、設計原則與 UML 塑模評量
- <strong>20% — 期末考 (12/7)</strong>
  - 第二階段品質保證、測試技術與軟工綜合評量
- <strong>20% — 平時課堂互動與問答參與 (Engagement & QA)</strong>
  - 課堂 CCQ 即時線上作答、同儕論壇提問與實體討論參與度
- <strong>20% — 課堂作業 (Homework)</strong>
  - 個別工程實作與觀念演練
- <strong>20% — 期末團隊專題 (Final Capstone Project)</strong>
  - AI 輔助軟體工程實務：需求分析、設計文件與可運行系統雛形

---

<!-- header: '3. 期末團隊專題與發想範例' -->
## 期末團隊專題：AI 輔助軟體工程與雛形實作

- **團隊合作形式：** 每組約 **3 位成員**。
- **專案核心目標：**
  - 在 **生成式 AI 的深度輔助下**，完整經歷軟體生命週期：需求分析 → 系統架構設計 → 規格產出 → 系統雛形實作。
- **三大核心交付成果 (Project Deliverables)：**
  - **1. 完整需求規格書 (SRS)：** 問題陳述、使用案例、功能與非功能需求。
  - **2. 系統架構與設計書 (SDD)：** 類別圖、循序圖、架構分層與介面流程。
  - **3. 可運行軟體雛形系統 (Working Prototype)：** 垂直切片互動系統。

---

## 專題主題發想指引：領域專業 × AI 賦能 (Domain + AI)

- **資訊多元專班的獨特優勢：豐富的跨領域與職場經驗 (Domain Knowledge)：**
  - 同學深刻了解職場或生活中的**真實痛點**；題目請以「**解決真實世界的具體痛點**」為核心。
- **善用 AI 槓桿，技術門檻不再是限制（大膽嘗試，不用太客氣！）：**
  - 善用 Claude, Cursor, v0.dev, ChatGPT 快速搭建前端介面與程式邏輯。
  - 重點在於打造能驗證核心價值的<strong>垂直切片雛形 (Working Prototype)</strong>。
- **四大推薦專題方向：**
  - **1. 企業智慧營運與自動化工作流**、**2. 智慧健康生活與數位照護**
  - **3. 創新商業體驗與顧客互動**、**4. 日常生活與智慧休閒體驗**

---

## 專題範例系統 (一)：企業智慧流程 & 數位健康照護

### 🏢 企業智慧採購與合約助手
- **業務痛點：** 人工審閱報價與合約耗時，易漏看異常條款。
- **垂直切片流程：** 上傳合約 PDF → AI 提取規格與風險 → 並排對比 → 一鍵簽核。
- **UI/UX 亮點：** 比價矩陣、風險標籤色塊警示、即時流程追蹤。

### 💊 高齡長者智慧用藥照護系統
- **業務痛點：** 慢性病長者多重用藥易混淆，家屬難即時確認。
- **垂直切片流程：** 拍照辨識藥袋 → 定時大字/語音提醒 → 一鍵確認 → LINE 回報。
- **UI/UX 亮點：** 高對比無障礙介面、防呆大按鈕、清晰反饋。

---

## 專題範例系統 (二)：智慧餐飲 & 生活娛樂體驗

### 🍔 商圈快點：線上即時外帶訂餐
- **業務痛點：** 熱門時段電話佔線、客製化易漏單、取餐時間難掌握。
- **垂直切片流程：** 瀏覽菜單 → 客製規格 → AI 推薦套餐 → 模擬支付 → 即時推播。
- **UI/UX 亮點：** 分類標籤、防呆客製選項、動態進度條（接單/製作/取餐）。

### 🎟️ 智慧影城線上劃位與餐飲選購
- **業務痛點：** 手機選位易誤觸、座位狀態更新延遲、餐飲加購繁瑣。
- **垂直切片流程：** 瀏覽場次 → 互動選位 → AI 推薦餐飲 → 模擬付款 → 電子票券。
- **UI/UX 亮點：** 響應式座位圖防呆縮放、選位倒數計時、兩步驟結帳指引。


---

<!-- header: '4. 專題上台報告重點' -->
## 期末上台報告重點：系統展示與軟體工程實踐

> 🎯 <strong>報告核心原則：</strong>切勿只展示介面與功能！建議將 <strong>~30–35%</strong> 時間用於實機展示，<strong>~65–70%</strong> 深入剖析背後的軟體工程方法、測試驗證、UX 審查與 AI 反思。

<div class="two-columns compact-grid">
<div class="card">

<h3>🖥️ 一、實機展示與工程實作流程</h3>
<ul>
  <li><strong>系統實機展示 (Ch 08)：</strong>現場 Demo 核心垂直切片與<strong>錯誤／邊界情境</strong>處理（建議預備錄影備援）。</li>
  <li><strong>需求截取與定義 (Ch 03)：</strong>說明如何訪談/發掘痛點、定義使用案例與可量測之<strong>非功能需求 (NFR)</strong>。</li>
  <li><strong>設計與開發實踐 (Ch 02, 04, 05)：</strong>介紹採用之軟體流程、UML 塑模、架構與 SOLID 設計（分段 Git 紀錄可列為加分佐證）。</li>
</ul>

</div>
<div class="card">

<h3>🧪 二、測試、UX 審查與 AI 問答把關</h3>
<ul>
  <li><strong>測試設計與嚴謹度 (Ch 07, 08)：</strong>檢核是否運用<strong>邊界值 (BVA)</strong>、<strong>等價分割 (EP)</strong>、<strong>Property-Based 測試 (PBT)</strong>，以及整合/系統測試。</li>
  <li><strong>UX 設計巧思與檢查 (Ch 06)：</strong>說明互動防呆與體驗亮點（含 <strong>UX4AI</strong>），以及是否執行 <strong>Nielsen 10 原則</strong>評估。</li>
  <li><strong>AI 協作反思與現場追問 (Ch 01–08)：</strong>無須貼完整對話紀錄！重點報告如何以規格駕馭 AI、至少 2 個 <strong>AI 失誤 ➔ 人工修正</strong>案例與軟工流程助益（含現場技術追問）。</li>
</ul>

</div>
</div>

<!--
本頁投影片明確界定課程期末團隊專題（對應英文版 Track II 系統雛形實作）於上台發表時的核心評量基準。學生常將期末簡報誤當成純產品介紹，僅演示功能操作流程而忽略工程內涵。規範明確要求「展示約佔三成至三成五、工程實踐與反思約佔六成五至七成」，涵蓋：實機 Demo 與例外復原展現、需求擷取與規格定義方法、系統建模與設計決策（對應 Ch 02–05）、包含 BVA/EP 與 Property-Based Testing（Ch 07–08）在內的測試策略、Nielsen 易用性檢查（Ch 06），以及負責任的 AI 協作經驗與軟體工程生命週期實作助益反思。
-->

---
<!-- header: '5. 期末書面報告撰寫規格' -->
## 期末書面報告規格：文件內容與設計圖清單

<table class="report-table">
  <thead>
    <tr>
      <th style="width: 24%;">書面報告建議章節</th>
      <th style="width: 14%;">對應課程</th>
      <th style="width: 62%;">應包含之詳細規格、設計圖表與驗證證據</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. 專案緣起與開發流程</strong></td>
      <td>Ch 01, 02</td>
      <td>痛點定義、成員分工表、採用之開發流程（敏捷／規格驅動）與 <strong>ISO/IEC 25010</strong> 品質目標（<em>加分項：分段 Git 演進截圖</em>）。</td>
    </tr>
    <tr>
      <td><strong>2. 功能與非功能規格 (SRS)</strong></td>
      <td>Ch 03, 04</td>
      <td>需求擷取方法、利害關係人/人物誌、<strong>UML 使用案例圖與規格書</strong>、條列功能需求與可驗證 <strong>NFR</strong> 指標。</td>
    </tr>
    <tr>
      <td><strong>3. 系統設計規格書 (SDD)</strong></td>
      <td>Ch 04, 05</td>
      <td>系統架構圖與 <strong>ADR 決策紀錄</strong>、<strong>UML 類別圖／循序圖／狀態圖／活動圖</strong>、<strong>ERD 資料模型</strong>、設計模式與介面契約。</td>
    </tr>
    <tr>
      <td><strong>4. UX 設計與易用性檢查</strong></td>
      <td>Ch 06</td>
      <td>核心操作流程與線框圖、Tidwell 樣式與 <strong>UX4AI</strong> 設計巧思，及 <strong>Nielsen 10 原則檢核表</strong>（嚴重度 0–4 與修正前後對比）。</td>
    </tr>
    <tr>
      <td><strong>5. 測試設計與測試案例</strong></td>
      <td>Ch 07, 08</td>
      <td>靜態檢查結果；含<strong>等價分割 (EP)</strong>、<strong>邊界值 (BVA)</strong>、<strong>Property-Based 不變量</strong>之<strong>測試案例表</strong>；整合（Mock/Stub）、E2E 測試與 <strong>需求追蹤矩陣 (RTM)</strong>。</td>
    </tr>
    <tr>
      <td><strong>6. AI 協作實證與反思</strong></td>
      <td>Ch 01–08</td>
      <td><strong>無須貼完整對話紀錄：</strong>摘要各階段規格約束方式，並舉 ≥ 2 個<strong>「AI 翻車 ➔ 人工修正」</strong>Before/After 案例與課程軟工助益。</td>
    </tr>
  </tbody>
</table>

<!--
本頁完整條列期末書面報告必須具備的六大章節與交付產物清單，將本課程一至八章的核心工程產出整合為嚴謹的技術報告結構：從開發流程與 ISO 25010 品質設定（Ch 01–02）、SRS 需求規格與使用案例（Ch 03–04）、包含靜態與動態視角的 UML 設計圖與 ERD 資料模型（Ch 04–05）、UX 設計巧思與 Nielsen 嚴重度評估紀錄（Ch 06），到包含等價分割、邊界值分析、Property-Based Testing 不變量與測試案例表之驗證報告（Ch 07–08），最後輔以 AI 協作紀錄與工程反思，徹底杜絕「只交操作說明書與畫面截圖」之弊端。
-->

---
<!-- header: '6. 八章實務檢核與額外建議' -->
## 對應 Ch 01–Ch 08 實務檢核與加分建議（避免常見盲點）

<div class="two-columns compact-grid">
<div class="card">

<h3>🔍 補充建議（一）：追溯、決策與倫理</h3>
<ul>
  <li><strong>需求追蹤矩陣 (RTM, Ch 03)：</strong>附上簡易追蹤表 <code>需求編號 → 設計類別/API → 測試案例編號</code>，確保規格與實作一致不走鐘。</li>
  <li><strong>架構決策、技術債與 Git 加分 (Ch 02, 05)：</strong>記錄 1–2 項 <strong>ADR</strong> 與盤點 AI 技術債；若有分階段 <strong>Git Commit 演進紀錄</strong>可列為<em>加分選項</em>（非強制）。</li>
  <li><strong>倫理與黑暗模式檢查 (Ch 01, 06)：</strong>檢視是否落實隱私保護、AI 幻覺免責提示，且無欺騙性 UI 引導。</li>
</ul>

</div>
<div class="card">

<h3>🛡️ 補充建議（二）：深層驗證與團隊分工</h3>
<ul>
  <li><strong>負向測試與測試替身 (Ch 07, 08)：</strong>不只測正常情境！需涵蓋無效輸入、斷線／逾時處理，並寫明整合測試用了哪些 <strong>Mock / Stub / Fake</strong>。</li>
  <li><strong>具體寫出 PBT 不變量 (Ch 07)：</strong>例如金額必不為負、冪等性或排序前後數量不變，並附上測試執行結果截圖。</li>
  <li><strong>明確個人工程貢獻度：</strong>報告末頁應條列每位組員在需求、設計、UX、開發與測試之具體負責項目。</li>
</ul>

</div>
</div>

<div class="callout-tip">
  💡 <strong>評分高分關鍵：</strong>功能精簡但具備完整規格書、關鍵設計圖、BVA/EP/PBT 測試案例、UX 啟發式檢查與誠實 AI 反思的「精實工程專案」，分數遠高於功能龐雜卻缺乏工程紀律的系統！
</div>

<!--
本頁針對學生專題中最容易遺漏的環節提供符合八章課程精神的補充檢核建議。實務指導上常見盲點包括：文件與程式碼脫節（可透過 Ch 03 需求追蹤矩陣 RTM 解決）、只畫靜態類別圖而忽略循序與狀態行為圖及架構權衡（Ch 04–05）、UX 僅談配色而忽略錯誤預防與啟發式嚴重度審查（Ch 06）、測試僅驗證快樂路徑而缺乏反向測試案例、Test Doubles 隔離說明與 Property-Based Testing 不變量（Ch 07–08），以及小組貢獻不清與缺乏倫理／AI 技術債盤點（Ch 01–02）。
-->

---
<!-- header: '7. 規範、資源與起步指引' -->
## 學術誠信與生成式 AI 使用規範 (AI Policy)

- **歡迎且鼓勵負責任地運用生成式 AI：**
  - 鼓勵在學習與專案中積極運用現代 AI 工具（Claude, Cursor, ChatGPT）。
- **透明公開原則 (Rule of Transparency)：**
  - 在報告中摘要說明如何以規格引導 AI，並附上至少 2 個「<strong>AI 失誤 ➔ 人工修正</strong>」實例（無須貼冗長完整對話紀錄；分階段 Git Commit 紀錄可列為**加分選項**）。
- **100% 責任承擔原則 (Accountability Rule)：**
  - **你必須對自己提交的所有代碼與架構負 100% 責任**。絕不能將 Bug、資安漏洞歸咎於 AI。
- **嚴禁抄襲與剽竊 (Plagiarism)：**
  - 未經授權直接抄襲外部專案或他人作業，一律校規處分。

---

## 參考教材與推薦學習資源 (References & Resources)

### 📚 經典核心教材
- Ian Sommerville, *Software Engineering*, 10th Ed.（全球經典軟體工程教科書）
- Robert C. Martin, *Clean Architecture*（整潔架構之道）
- 頂級國際會議論文（*ICSE, IEEE TSE, ACM TOSEM*）

### 🛠️ 數位工程工具鏈
- **版本控制與 CI/CD：** GitHub, GitHub Actions, Docker.
- **即時作答平台：** NickEduPocket CCQ 雲端系統。
- **簡報排版引擎：** Marp Markdown Slide Engine.

---

## 教材架構與協作演進說明 (Course Materials Architecture)

- **三大核心教材支柱 (Three-Pillar Materials)：**
  - **1. 深度主題講義 (Lecture Notes)：** 理論推導與案例剖析（Markdown & A4 PDF）。
  - **2. 視覺化簡報 (Marp Slide Decks)：** 16:9 投影片，聚焦架構精要與課堂思辨。
  - **3. 互動觀念題 (Interactive CCQs)：** NickEduPocket 平台即時作答與思辨。
- **人機協作共創模式 (Human-in-the-Loop AI Co-Creation)：**
  - 教師主導工程嚴謹性與核心架構，AI 輔助豐富案例情境與雙語編修。
- **敏捷疊代機制：** 每週依課程進度逐步推播最新版本，歡迎隨時反饋優化！

---

## 第一週起步指引與行動清單 (Getting Started & Week 1 Action Items)

- **本週立即行動清單：**
  - 1. 開始探索感興趣應用主題，構思 AI 輔助需求分析與架構設計。
  - 2. 尋找專案夥伴完成分組（每組約 3 位成員，鼓勵跨領域合作）。
  - 3. 每週上課請備妥筆電或智慧型手機，參與課堂 CCQ 即時作答。
- **教師研究室與課後諮詢 (Office Hours)：**
  - **授課教師：** 薛念林 教授 (Prof. Nien-Lin Hsueh)
  - **地點管道：** 資訊工程學系系館 · 歡迎透過 LMS 預約討論

---
<!-- _class: lead -->

# 提問與交流時間 (Questions & Discussion)

### 歡迎加入軟體工程課程！
### Welcome to Software Engineering!

<div style="margin-top: 20px; font-size: 0.95em; color: #475569; text-align: center;">

讓我們在這個學期中，一起打造可靠、優雅且具備長遠影響力的現代軟體系統！

</div>

<script>
(function() {
  function initHeaderDropdown() {
    const sections = [];
    const seenTitles = new Set();
    const slideSections = document.querySelectorAll('section[id]');

    slideSections.forEach(sec => {
      const header = sec.querySelector('header');
      if (!header) return;
      let title = header.textContent.trim().replace(/^[◄◀]\s*/, '').replace(/\s*[►▶]$/, '').trim();
      if (!title || seenTitles.has(title)) return;
      seenTitles.add(title);
      sections.push({ id: sec.id, title: title });
    });

    if (sections.length === 0) return;

    const allTitles = sections.map(s => s.title).join('');
    const isEn = !/[\u4e00-\u9fa5]/.test(allTitles);
    const txtOutline = isEn ? '📑 Syllabus Sections' : '📑 課程綱要目錄';
    const txtTitleTooltip = isEn ? 'Click to pin or hover to view sections' : '點擊固定或懸停查看目錄';

    function createLangSwitchBtn(secId) {
      const btn = document.createElement('a');
      btn.className = 'header-lang-switch';
      btn.textContent = isEn ? '🌐 繁' : '🌐 EN';
      btn.title = isEn ? '切換至繁體中文版 (同頁碼)' : 'Switch to English version (same slide)';
      btn.href = '#';
      btn.addEventListener('click', function(e) {
        e.preventDefault();
        e.stopPropagation();
        const loc = window.location;
        const hash = loc.hash || ('#' + (secId || '1'));
        const swappedPath = loc.pathname.replace(/(slide\d+)([et])(_[^/]*\.html)$/i, function(_, p1, lang, p3) {
          return p1 + (lang.toLowerCase() === 't' ? 'e' : 't') + p3;
        });
        if (swappedPath !== loc.pathname) {
          window.location.href = swappedPath + (loc.search || '') + hash;
        }
      });
      return btn;
    }

    function createDropdownWrapper(currentTitle) {
      const wrapper = document.createElement('span');
      wrapper.className = 'header-nav-wrapper';

      const titleSpan = document.createElement('span');
      titleSpan.className = 'header-nav-title';
      titleSpan.title = txtTitleTooltip;
      titleSpan.innerHTML = currentTitle + '<span class="nav-caret"> ▾</span>';

      titleSpan.addEventListener('click', function(e) {
        e.stopPropagation();
        const wasOpen = wrapper.classList.contains('is-open');
        document.querySelectorAll('.header-nav-wrapper.is-open').forEach(w => w.classList.remove('is-open'));
        if (!wasOpen) wrapper.classList.add('is-open');
      });

      const dropdown = document.createElement('div');
      dropdown.className = 'nav-dropdown';
      dropdown.addEventListener('click', function(e) { e.stopPropagation(); });

      const dropHeader = document.createElement('div');
      dropHeader.className = 'nav-dropdown-header';
      dropHeader.innerHTML = '<span>' + txtOutline + '</span>';
      dropdown.appendChild(dropHeader);

      const grid = document.createElement('div');
      grid.className = 'nav-dropdown-grid';

      sections.forEach(s => {
        const item = document.createElement('a');
        const isActive = (s.title === currentTitle);
        item.className = 'nav-dropdown-item' + (isActive ? ' active' : '');
        item.href = '#' + s.id;
        item.innerHTML = '<span class="badge">#' + s.id.padStart(2, '0') + '</span><span class="item-text" title="' + s.title + '">' + s.title + '</span>';

        item.addEventListener('click', function(e) {
          e.preventDefault();
          wrapper.classList.remove('is-open');
          dropdown.style.display = 'none';
          const targetHash = '#' + s.id;
          if (window.location.hash === targetHash) {
            window.dispatchEvent(new HashChangeEvent('hashchange'));
          } else {
            window.location.hash = targetHash;
          }
          setTimeout(() => { dropdown.style.display = ''; }, 350);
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
        document.querySelectorAll('.header-nav-wrapper.is-open').forEach(w => w.classList.remove('is-open'));
      }
    });

    slideSections.forEach(sec => {
      const header = sec.querySelector('header');
      if (!header || header.dataset.navEnhanced) return;
      header.dataset.navEnhanced = 'true';

      let title = header.textContent.trim().replace(/^[◄◀]\s*/, '').replace(/\s*[►▶]$/, '').trim();
      if (!title) return;

      header.innerHTML = '';
      header.appendChild(createLangSwitchBtn(sec.id));
      header.appendChild(createDropdownWrapper(title));
    });
  }

  function initNumberQuickJump() {
    let inputBuffer = '';
    let timer = null;
    let hud = null;
    const slideSections = document.querySelectorAll('section[id]');
    let hasZh = false;
    slideSections.forEach(s => { if (/[\u4e00-\u9fa5]/.test(s.textContent || '')) hasZh = true; });
    const isEn = !hasZh;

    function getOrCreateHud() {
      if (!hud) {
        hud = document.createElement('div');
        hud.id = 'slide-quick-jump-hud';
        (document.fullscreenElement || document.body).appendChild(hud);
      }
      const parent = document.fullscreenElement || document.body;
      if (hud.parentElement !== parent) parent.appendChild(hud);
      return hud;
    }

    function getTotalSlides() { return document.querySelectorAll('section[id]').length || 1; }

    function showHud() {
      const el = getOrCreateHud();
      const label = isEn ? 'Go to slide:' : '跳至頁碼:';
      const enterHint = isEn ? 'Enter ↵' : 'Enter 確認 ↵';
      el.innerHTML = '<span>🧭 ' + label + '</span> ' +
        '<strong style="color: #38bdf8; font-size: 20px; font-weight: 700; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; letter-spacing: 1px;">' + inputBuffer + '</strong> ' +
        '<span style="opacity: 0.6; font-size: 13px;">/ ' + getTotalSlides() + '</span> ' +
        '<span style="background: rgba(255,255,255,0.18); padding: 2px 7px; border-radius: 6px; font-size: 11px; margin-left: 2px; font-weight: 600;">' + enterHint + '</span>';
      el.style.display = 'flex';
      el.style.opacity = '1';
      if (timer) clearTimeout(timer);
      timer = setTimeout(clearInput, 2800);
    }

    function clearInput() {
      inputBuffer = '';
      if (timer) { clearTimeout(timer); timer = null; }
      if (hud) {
        hud.style.opacity = '0';
        setTimeout(() => { if (inputBuffer === '' && hud) hud.style.display = 'none'; }, 150);
      }
    }

    function jumpToSlide(num) {
      const target = Math.max(1, Math.min(num, getTotalSlides()));
      const targetHash = '#' + target;
      const el = getOrCreateHud();
      el.innerHTML = '<span style="color: #34d399; font-weight: 700; font-size: 15px;">' + (isEn ? '✓ Slide ' : '✓ 第 ') + target + (isEn ? '' : ' 頁') + '</span>';
      el.style.display = 'flex';
      el.style.opacity = '1';
      setTimeout(clearInput, 500);
      if (window.location.hash === targetHash) window.dispatchEvent(new HashChangeEvent('hashchange'));
      else window.location.hash = targetHash;
    }

    window.addEventListener('keydown', function(e) {
      const active = document.activeElement;
      if (active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA' || active.tagName === 'SELECT' || active.isContentEditable)) return;
      if (e.ctrlKey || e.altKey || e.metaKey) return;
      let digit = null;
      if (e.key >= '0' && e.key <= '9') digit = e.key;
      else if (/^(?:Digit|Numpad)([0-9])$/.test(e.key)) digit = e.key.replace(/^(?:Digit|Numpad)/, '');
      else if (/^(?:Digit|Numpad)([0-9])$/.test(e.code || '')) digit = (e.code || '').replace(/^(?:Digit|Numpad)/, '');
      if (digit !== null) { inputBuffer = (inputBuffer + digit).slice(-4); showHud(); return; }
      if ((e.key === 'Backspace' || e.code === 'Backspace') && inputBuffer.length > 0) {
        e.preventDefault(); e.stopPropagation();
        inputBuffer = inputBuffer.slice(0, -1);
        inputBuffer.length === 0 ? clearInput() : showHud();
        return;
      }
      if ((e.key === 'Escape' || e.code === 'Escape') && inputBuffer.length > 0) {
        e.preventDefault(); e.stopPropagation(); clearInput(); return;
      }
      if ((e.key === 'Enter' || e.code === 'Enter' || e.code === 'NumpadEnter') && inputBuffer.length > 0) {
        e.preventDefault(); e.stopPropagation();
        const targetPage = parseInt(inputBuffer, 10);
        !isNaN(targetPage) ? jumpToSlide(targetPage) : clearInput();
      }
    }, true);
  }

  function init() { initHeaderDropdown(); initNumberQuickJump(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
  setTimeout(init, 400);
})();
</script>
