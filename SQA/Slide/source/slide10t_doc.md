---
marp: true
theme: sqa-theme
_class: lead
_header: ''
paginate: true
html: true
header: '軟體品質保證 (SQA)'
footer: '[nlh·teach](https://nlhsueh.github.io/teach/) · [軟體測試與品質保證 (SQA)](../../index.html) <span class="footer-nav-group"><a class="footer-ch-nav" href="slide09t_devops.html" title="上一章：Ch09 進階品質工程與 DevOps CI/CD" aria-label="上一章：Ch09 進階品質工程與 DevOps CI/CD">‹</a></span>'
---

# 軟體品質與測試

### 第 10 章：測試文件標準與現代活文件 (Testing Documentation & Living Docs)

授課教師：薛念林 教授

> 「老實說，我覺得寫這個文件沒有什麼用，還是寫程式比較實在。」  
> 「的確是沒什麼用——那就重寫吧，讓它有用！」  
> 掌握 **IEEE 829 三大支柱**、**Doc-as-Code 現代活文件**、**需求雙向追溯 (RTM)** 與 **AI 輔助測試文件實踐**！

<!--
本章承接自 ch09t_doc.md 講義與 LabDemo/docs/u09_doc/test_doc_lab.md 實習手冊，作為全課程的收官章節，核心目標是翻轉學生對「寫文件＝官僚作業」的刻板印象，建立以活文件（Living Documentation）與 Test Oracle 為核心的現代文件治理觀。
-->

---

<!-- _class: outline-slide -->
<!-- header: '本章大綱 (Outline)' -->

## 本章重點導讀 (Key Highlights)

<div class="outline-columns">
<div>

### 🧭 核心價值與經典標準
- [**10.1 測試文件的核心價值與活文件革命**](#3)：
  - 四大核心價值：對齊、追溯、重現、治理
  - 傳統重型死文件 vs. 現代 **Doc-as-Code 活文件**
- [**10.2 經典標準：精簡版 IEEE 829 三大支柱**](#6)：
  - 測試計畫 (One-Page Plan)、測試規格與 **RTM**
  - 測試日誌、標準缺陷報告 (**RCA**) 與發布總結 (CCQ 1)

</div>
<div>

### 🤖 AI 時代活文件、檢核與實習
- [**10.3 AI 時代的現代測試文件實踐**](#12)：
  - AI 輔助測試文件五大階段工作流
  - PRD 生成測試矩陣與 CI 失敗自動 RCA
  - **三大常見迷思 vs. 核心真相**（Test Oracle 地位）(CCQ 2)
- [**10.4 品質檢核清單與課堂實習**](#17)：
  - 六大品質檢核項目、LabDemo 實習與 CCQ 解答

</div>
</div>

<!--
本章分為四個主要單元：先確立文件價值與活文件思維，再精簡提煉 IEEE 829 國際標準為實務可用的三大支柱，接著剖析生成式 AI 如何放大而非取代測試文件價值，最後以檢核清單與 LabDemo 實作收尾。
-->

---

<!-- _class: lead -->
<!-- header: '10.1 測試文件的核心價值與活文件革命' -->

# **10.1 測試文件的核心價值與活文件革命**

> 「好的測試文件不是為了應付主管或客戶的官僚產物，  
> 而是軟體品質工程的指北針、跨職能溝通契約與 AI 時代的真值基準。」

<!--
本節從工程治理與團隊協作角度，剖析為何即使在高速迭代的敏捷開發中，測試文件依然是不可或缺的核心資產，並說明文件形態如何從靜態 Word 演進為 Doc-as-Code 活文件。
-->

---

<!-- header: '10.1 測試文件的核心價值與活文件革命' -->

## 測試文件的四大核心價值

<div class="card-deck">

<div class="split55">
<div class="left" style="font-size:0.88em; line-height:1.45;">

### 🎯 為何專業團隊離不開測試文件？
- **1. 對齊規格認知 (Alignment)**：消除 PO、開發者與測試人員落差，明確定義 **DoD (完成定義)**。
- **2. 需求雙向可追溯性 (Traceability)**：透過 **RTM** 串聯 `User Story ➔ Code ➔ Test Case`，證明零遺漏、無冗餘。
- **3. 缺陷精準重現 (Reproducibility)**：以客觀步驟終結「在我電腦上明明正常」的推諉。
- **4. 品質治理與審計合規 (Governance & Audit)**：為金融、醫療與航太系統提供 ISO 25010 / FDA / PCI-DSS 客觀稽核證據。

</div>
<div class="right">

![測試文件的四大核心價值](../../img/ch09/test_doc_core_values.jpg)

</div>
</div>
</div>

<!--
四大核心價值構成測試文件的存在理由：在開發前對齊 DoD、在開發中建立雙向追溯、在除錯時確保精準重現、在交付後支撐法規與管理稽核。缺乏這四項基石的團隊，往往在人員異動或系統擴張時付出高昂的知識斷層代價。
-->

---

<!-- header: '10.1 測試文件的核心價值與活文件革命' -->

## 傳統「死文件」vs. 現代「活文件 (Living Documentation)」

<div class="card-deck">

> 💡 敏捷開發反對的從來不是「文件本身」，而是**與程式碼脫節、寫完即過期的重型死文件**！

| 比較維度 | 傳統重型測試文件（死文件） | 現代活文件（Doc-as-Code） |
| :--- | :--- | :--- |
| **存放位置與格式** | 獨立於程式碼外的百頁 Word / Excel 檔 | 與原始碼同存 **Git Repo**（Markdown / Gherkin） |
| **更新同步機制** | 人工手動補寫，需求變更後迅速失真過期 | 隨程式碼 PR 同步審查，CI 執行時自動產出最新報表 |
| **可執行性** | 純靜態文字，無法驗證內容是否仍符合系統 | **可執行契約**：`.feature` 規格、JUnit 測試、JaCoCo / PITest HTML |
| **團隊溝通價值** | 淪為結案交差用的紙本檔案，無人翻閱 | 開發、測試、PM 共同維護的**單一事實來源 (Single Source of Truth)** |

</div>

<!--
Doc-as-Code 哲學的核心在於「將文件視為一等公民程式碼來管理」：使用純文字格式、納入 Git 版本控管、透過 Pull Request 審查變更，並由 CI/CD 流水線自動驗證與發布，徹底消除文件與實作脫鉤的宿命。
-->

---

<!-- _class: lead -->
<!-- header: '10.2 經典標準：精簡版 IEEE 829 三大支柱' -->

# **10.2 經典標準：精簡版 IEEE 829 三大支柱**

> 「國際標準不是用來照單全抄的枷鎖，  
> 而是幫助我們檢視『策略、戰術與證據』三大面向是否缺漏的結構框架。」

<!--
傳統 IEEE 829（現整併至 ISO/IEC/IEEE 29119-3）包含八大類十餘份文件，對現代敏捷團隊過於沉重。本節將其精華去蕪存菁，濃縮為實務中最核心的「三大支柱」：測試計畫、測試規格、測試執行與報告。
-->

---

<!-- header: '10.2 經典標準：精簡版 IEEE 829 三大支柱' -->

## IEEE 829（ISO/IEC/IEEE 29119-3）現代精簡三大支柱

<div class="card-deck">

<div class="split55">
<div class="left" style="font-size:0.88em; line-height:1.45;">

### 🏛️ 從十餘份表格提煉為三大核心
- **第一支柱：測試計畫 (Test Planning)**
  - 宏觀戰略：範疇邊界 (Scope)、時程資源、品質通過門檻與暫停條件。
- **第二支柱：測試規格 (Test Specifications)**
  - 具體戰術：測試設計策略、測試案例 (前置條件／輸入／預期輸出) 與執行程序。
- **第三支柱：測試執行與報告 (Execution & Reporting)**
  - 客觀證據：自動化執行日誌、缺陷事件單 (Incident Report) 與發布總結報告 (Go / No-Go)。

</div>
<div class="right">

![IEEE 829 現代精簡三大支柱](../../img/ch09/ieee829_three_pillars.jpg)

</div>
</div>
</div>

<!--
三大支柱分別對應測試生命週期的「事前規劃（Plan）」、「事中設計（Specs）」與「事後驗證與決策（Reporting）」。即使在兩週一次的敏捷 Sprint 中，這三個層次的資訊仍然不可或缺，只是載體改為輕量的 Markdown、Jira Ticket 與 CI 報表。
-->

---

<!-- header: '10.2 經典標準：精簡版 IEEE 829 三大支柱' -->

## 第一支柱：精簡測試計畫書 (One-Page Test Plan)

<div class="card-deck">

> 💡 一份好的測試計畫書不需要一百頁，只要在 1～2 頁內講清楚「**測什麼、不測什麼、何時算過、何時該停**」：

<div class="two-columns">
<div class="card" style="font-size:0.88em;">

### 🗺️ 範圍邊界與資源配置
- **In-Scope（本輪測試項目）**：本期 Sprint 需驗證之核心模組（如 `DiscountCalculator`）與非功能指標（P<sub>95</sub> 延遲）。
- **Out-of-Scope（明確排除項目）**：第三方金流實境扣款、尚未排程之後台功能，**劃清責任邊界**。
- **環境與資料**：JDK 21、Docker / Testcontainers 容器叢集、測試帳號與資料重置策略。

</div>
<div class="card" style="font-size:0.88em;">

### 🚦 通過準則與暫停機制
- **通過／失敗準則 (Pass/Fail Criteria)**：
  - 所有 P0 / P1 案例 **100% 通過**；
  - 零 Critical / High 資安漏洞；
  - JaCoCo Branch >= 80%、PITest >= 75%。
- **暫停與重啟條件 (Suspension & Resumption)**：
  - 核心登入或建置管線崩潰時**立即暫停測試並退回開發**，待阻斷缺陷修復後重啟，避免空耗人力。

</div>
</div>
</div>

<!--
Out-of-Scope 與 Suspension Criteria 往往是新手最容易遺漏卻最具保護力的欄位：明確寫出不測的範圍可防止專案驗收時的無止境範圍蔓延（Scope Creep）；定義暫停條件則避免測試團隊在極度不穩定的建置版本上浪費時間。
-->

---

<!-- header: '10.2 經典標準：精簡版 IEEE 829 三大支柱' -->

## 第二支柱：測試規格與需求雙向追溯矩陣 (RTM)

<div class="card-deck">

> 💡 **測試案例四大必填要素**：前置條件 (Preconditions) ➔ 輸入測資 (Inputs) ➔ 執行步驟 (Steps) ➔ **預期輸出 (Expected Oracle)**。

### 🔗 需求雙向追溯矩陣 (Requirements Traceability Matrix, RTM) 範例

| 需求 ID | 商業需求摘要 | 對應實作程式碼 | 對應自動化測試案例 | 驗證工具 | 狀態 |
| :---: | :--- | :--- | :--- | :--- | :---: |
| `REQ-01` | 滿 3000 打 8 折、滿 1000 打 9 折 | `DiscountCalculator.java` | `testAmountBoundaries()` | JUnit 5 + PITest | ✅ Pass |
| `REQ-02` | VIP 會員額外再折 5% | `DiscountCalculator.java` | `testVipExtraDiscount()` | JUnit 5 + PITest | ✅ Pass |
| `REQ-03` | 滿 3 件減 50 元，最低保底 0 元 | `DiscountCalculator.java` | `testBulkAndZeroFloor()` | JUnit 5 + PITest | ✅ Pass |
| `REQ-04` | 非法原價或件數 `<= 0` 拋出例外 | `DiscountCalculator.java` | `testInvalidInput()` | JUnit 5 | ✅ Pass |

- **正向追溯（需求 ➔ 測試）**：確保每條商業需求都有測試保護，沒有遺漏。
- **反向追溯（測試／程式 ➔ 需求）**：當需求變更時能瞬間定位受影響的測試，亦能揪出無依據的鍍金程式碼。

</div>

<!--
雙向追溯（Bidirectional Traceability）在高風險領域（醫療、車載、金融）是法規強制要求；在一般軟體開發中，則能大幅加速變更影響分析（Impact Analysis），當 PM 修改折扣規則時，團隊可立即查出所有需要更新的測試案例。
-->

---

<!-- header: '10.2 經典標準：精簡版 IEEE 829 三大支柱' -->

## 第三支柱：執行日誌、標準缺陷報告 (RCA) 與發布總結

<div class="card-deck">

<div class="two-columns">
<div class="card" style="font-size:0.88em;">

### 🐛 高品質缺陷事件報告 (Incident / Bug Report)
- **嚴重度 (Severity)** vs. **優先級 (Priority)**：
  - *Severity*＝技術破壞程度（Critical / Major / Minor）；
  - *Priority*＝商業修復急迫度（P0 / P1 / P2）。
- **最小可重現步驟 (Minimal Repro)**：精確輸入、環境版本、Actual vs. Expected、Log / 截圖。
- **根因分析 (RCA, 5 Whys)**：不只修表面症狀，追查為何該漏洞會漏過既有測試防線！

</div>
<div class="card" style="font-size:0.88em;">

### 📈 測試日誌與發布總結報告 (Summary Report)
- **自動化執行日誌 (Test Log)**：由 CI 產出之 Surefire、JaCoCo、PITest 原始客觀數據，不可人工粉飾。
- **殘留風險評估 (Residual Risks)**：誠實揭露尚未修復的低風險已知問題與暫行緩解措施。
- **發布決策建議 (Go / No-Go)**：提供主管與利害關係人基於數據（而非直覺）的上線簽核依據。

</div>
</div>
</div>

<!--
區分 Severity 與 Priority 是面試與實務常見考點：例如首頁公司 Logo 拼錯字屬於低 Severity（不影響功能）但高 Priority（嚴重損及品牌形象須立即修復）；相反地，極罕見舊版瀏覽器的崩潰可能是高 Severity 但低 Priority。
-->

---

<!-- header: '10.2 經典標準：精簡版 IEEE 829 三大支柱' -->

## 概念核對問答 (CCQ 1)

<div class="ccq-columns">
<div class="ccq-text">

<!-- id: sqa-ch10-ccq1 -->
**問題情境**：  
團隊正在進行專案驗收前的品質審查，產品經理突然提出「要將 VIP 折扣規則由 5% 調整為 8%」，技術主管需要立刻盤點哪些程式碼與測試案例必須同步修改，並確認沒有任何商業需求遭到漏測。此時最應查閱哪一份測試文件？

- **A)** 系統伺服器部署網路拓樸圖與防火牆連線埠清單
- **B)** 需求雙向追溯矩陣 (Requirements Traceability Matrix, RTM)
- **C)** 團隊成員每日站立會議的出缺席與工時打卡紀錄表
- **D)** 舊版專案已結案歸檔的硬體採購單與發票明細清單

</div>
</div>

<!--
本題測驗需求雙向追溯矩陣（RTM）的實務應用場景。當商業需求發生變更時，RTM 能提供從需求編號（REQ）直接定位到受影響實作類別與測試案例的映射能力，並確保所有需求皆具備對應驗證覆蓋。
-->

---

<!-- _class: lead -->
<!-- header: '10.3 AI 時代的現代測試文件實踐' -->

# **10.3 AI 時代的現代測試文件實踐**

> 「生成式 AI 能大幅壓低撰寫文件的機械勞動成本，  
> 但它絕不能取代人類定義『系統應該如何運作（Test Oracle）』的最終責任。」

<!--
本節探討大型語言模型（LLM）如何重塑測試文件的產生與維護流程，包含五大階段 AI 輔助工作流、PRD 轉測試矩陣 Prompt 實戰、自動化 RCA，以及破除「AI 時代不需要寫文件」的三大迷思。
-->

---

<!-- header: '10.3 AI 時代的現代測試文件實踐' -->

## AI 輔助現代化測試文件五大階段工作流

<div class="card-deck">

<div class="split55">
<div class="left" style="font-size:0.85em; line-height:1.42;">

### 🔄 五階段端到端活文件流水線
1. **需求輸入 (User Story / PRD)**：提供業務規格與驗收條件作為真值來源。
2. **AI 核心分析引擎**：依等價分割、邊界值分析與不變量展開測試路徑。
3. **自動產出活文件**：同時生成可執行 **Gherkin Feature** 與結構化 **測試案例矩陣**。
4. **CI/CD 全自動驗證**：Commit 後自動跑 JUnit 5、Playwright 與 Testcontainers。
5. **智慧缺陷與總結報告**：失敗時自動萃取 Stack Trace 與日誌，產出含 **RCA 與修復建議** 的 Issue。

</div>
<div class="right">

![AI 輔助現代化測試文件五大階段工作流](../../img/ch09/ai_test_documentation_workflow.jpg)

</div>
</div>
</div>

<!--
此五大階段工作流將「需求 ➔ AI 展開規格 ➔ 活文件執行 ➔ 自動化 RCA 回饋」串接成閉環。人類工程師的角色從「逐字手打重複表格」升級為「規格定義者、邊界審核者與風險決策者」。
-->

---

<!-- header: '10.3 AI 時代的現代測試文件實踐' -->

## AI 實戰應用：從 PRD 生成測試矩陣 ＆ 自動覆蓋缺口審查

<div class="card-deck">

<div class="two-columns">
<div class="card" style="font-size:0.84em;">

### 🤖 實戰 Prompt：從規格自動產出測試矩陣
```markdown
請扮演資深 SQA 專家，依據以下購物車折價券規格，
產出結構化測試案例矩陣：
1. 涵蓋 Happy Path 與負向邊界（滿額折抵、
   過期券、重複使用、金額為 0 或負數）。
2. 每筆案例須列出：前置條件、輸入參數、
   預期輸出與 ISO 25010 對應品質維度。
3. 以標準 Markdown 表格輸出，方便納入 Git。
```

</div>
<div class="card" style="font-size:0.86em;">

### 🔎 AI 在 PR 與 CI 中的兩大加值場景
- **PR 覆蓋缺口偵測 (Coverage Gap Analysis)**：
  - AI 比對本次 PR Diff 與現有測試文件，主動提醒：「偵測到新增退款重試邏輯，但測試規格缺乏**網路逾時與重複扣款冪等性**案例。」
- **CI 失敗智慧根因分析 (Smart RCA)**：
  - 測試紅燈時自動彙整失敗斷言、Stack Trace 與容器日誌，在 GitHub Issue 草擬最小重現步驟與嫌疑程式碼行。

</div>
</div>
</div>

<!--
撰寫高品質測試 Prompt 的關鍵在於明確指定測試設計技術（如 BVA、EP、負向邊界）與輸出結構（Markdown 表格），讓 AI 產出的內容能直接納入 Doc-as-Code 流程並接受同儕審查。
-->

---

<!-- header: '10.3 AI 時代的現代測試文件實踐' -->

## AI 時代測試文件「三大迷思 vs. 核心真相」

<div class="card-deck">

<div class="split55">
<div class="left" style="font-size:0.82em; line-height:1.4;">

### 🧠 破除「AI 萬能，不需文件」的致命盲點
- **迷思 1：AI 會自己寫測試，文件已經過時？**
  - ✅ **真相**：沒有規格文件作為 **Test Oracle（真值基準）**，AI 只會「照著有 Bug 的程式碼寫出會通過的假測試（自我合理化幻覺）」！
- **迷思 2：AI 產出的測試矩陣 100% 正確？**
  - ✅ **真相**：LLM 仍有語意幻覺與領域邊界盲點，必須落實 **Human-in-the-Loop** 人工審查預期輸出。
- **迷思 3：敏捷與 CI/CD 寫文件是官僚浪費？**
  - ✅ **真相**：納入 Git 的 Markdown／Gherkin 活文件本身就是**可自動執行的驗收契約**。

</div>
<div class="right">

![AI 時代測試文件三大迷思 vs 真相](../../img/ch09/ai_test_doc_myths_truths.jpg)

</div>
</div>
</div>

<!--
迷思一的本質正是軟體測試最核心的 Test Oracle Problem：如果只把實作程式碼丟給 AI 說「幫我寫測試」，AI 會把程式中的錯誤當成正確規格來斷言，導致 100% 綠燈卻 0% 抓蟲效果。唯有以獨立於程式碼的規格與測試文件作為輸入，AI 才能成為可靠的測試加速器。
-->

---

<!-- header: '10.3 AI 時代的現代測試文件實踐' -->

## 概念核對問答 (CCQ 2)

<div class="ccq-columns">
<div class="ccq-text">

<!-- id: sqa-ch10-ccq2 -->
**問題情境**：  
一位工程師寫完折扣計算程式後（不小心把 `>= 3000` 寫成 `> 3000`），未提供任何業務規格文件，直接將該程式碼交給 AI 要求「幫我補滿 100% 單元測試」。最可能發生下列哪一種風險？

- **A)** AI 會自動連線至公司財務資料庫，將錯誤的邏輯直接修正並部署至正式機
- **B)** AI 會將有臭蟲的實作當作正確標準來撰寫斷言，造成測試全綠燈卻放過缺陷
- **C)** AI 會自動刪除整個專案的原始碼檔案，並強制把專案轉換成其他程式語言
- **D)** AI 會拒絕執行任何單元測試的撰寫請求，直到所有程式碼都轉成機器碼為止

</div>
</div>

<!--
本題強化「測試文件作為 Test Oracle」的核心認知。缺乏獨立規格文件時，LLM 只能根據現有程式碼推斷行為，進而產生「合理化缺陷（Bug-confirming tests）」的幻覺測試，這也是為何 AI 時代更需要精準的測試規格與人工 Oracle 審查。
-->

---

<!-- _class: lead -->
<!-- header: '10.4 品質檢核清單與課堂實習' -->

# **10.4 品質檢核清單與課堂實習**

> 「寫完文件不是終點——用客觀檢核清單把關，並讓它與 CI/CD 報表同步呼吸，  
> 才算完成現代軟體品質保證的最後一塊拼圖。」

<!--
本節提供可直接套用於期末專題與實務專案的六大測試文件品質檢核清單，並對應 LabDemo/docs/u09_doc/test_doc_lab.md 實習手冊的四項動手任務。
-->

---

<!-- header: '10.4 品質檢核清單與課堂實習' -->

## 測試文件六大品質檢核清單 (Quality Checklist)

<div class="card-deck">

> 💡 在簽核定稿或提交期末專題測試文件前，逐項核對以下六大準則：

| 檢核維度 | 核心檢查問題 | 合格標準特徵 |
| :--- | :--- | :--- |
| **1. 範圍邊界清晰** | In-Scope 與 Out-of-Scope 是否明確無歧義？ | 清楚劃定測試責任與排除項 |
| **2. 需求雙向追溯** | 是否具備 RTM 對應商業需求與測試案例？ | 無遺漏需求、無孤兒測試 |
| **3. 驗收準則量化** | Pass / Fail Criteria 是否具備客觀數值門檻？ | 如 Branch >= 80%、PITest >= 75%、P<sub>95</sub> < 250ms |
| **4. 案例可重現性** | 前置條件、輸入與預期輸出是否具體明確？ | 新進工程師可零口頭補充直接重現 |
| **5. 負向與邊界涵蓋** | 是否包含無效輸入、邊界值、逾時與權限測試？ | 不只測 Happy Path，亦測異常防禦 |
| **6. Doc-as-Code 維護** | 是否納入 Git 版控並與 CI 報表連動更新？ | 文件隨 PR 同步演進，不淪為死文件 |

</div>

<!--
這份六大檢核清單將 IEEE 829 的核心精神轉化為可操作之 Review Rubric，既可用於團隊內部的 PR 審查，也適合直接作為本課程期末專題品質報告的自評與互評基準。
-->

---

<!-- header: '10.4 品質檢核清單與課堂實習' -->

## LabDemo 實習指引 ＆ 全學期品質工程總結

<div class="card-deck">

> 💡 本章對應實習手冊：[`LabDemo/docs/u09_doc/test_doc_lab.md`](../../lab.html?file=LabDemo/docs/u09_doc/test_doc_lab.md) ｜ 完整講義：[ch09t_doc.pdf](https://github.com/nlhsueh/teach/releases/download/pdfs/SQA__Lecture__pdf__ch09t_doc.pdf)

<div class="two-columns">
<div class="card" style="font-size:0.88em;">

### 🧪 Lab 09／10 四大實作任務
1. **One-Page Test Plan**：為 `DiscountCalculator` 或期末專題撰寫 1 頁 Markdown 測試計畫書。
2. **雙向追溯矩陣 (RTM)**：列出 >= 5 條需求，對應程式碼、測試方法與 JaCoCo / PITest 實測數據。
3. **缺陷報告與 5 Whys RCA**：刻意注入邊界缺陷並撰寫標準 Issue Report 與根因分析。
4. **AI 輔助 RTM 審查**：讓 AI 協助盤點需求測試缺口，並人工查核修正 AI 幻覺。

</div>
<div class="card" style="font-size:0.88em;">

### 🏆 全學期 SQA 知識地圖圓滿收官
- **Ch01–04（預防與靜態）**：品質模型 ➔ 除錯防禦 ➔ 測試原則 ➔ 檢視與 PMD。
- **Ch05–06（單元與深度）**：黑箱／屬性測試 ➔ 白箱覆蓋率 ➔ 變異測試。
- **Ch07–08（整合與系統）**：Mockito / Testcontainers ➔ BDD / E2E / 可用性 / 壓測 / 混沌 / 驗收。
- **Ch09–10（工程化與治理）**：Git ＆ CI/CD 品質門檻 ➔ IEEE 829 與 AI 活文件治理！

</div>
</div>
</div>

<!--
將全學期十個章節收斂為四大層次（預防與靜態、單元與深度、整合與系統、工程化與治理），幫助學生在學期末建立完整的軟體品質保證全局視野，並將所有技術落實於實務專案與團隊協作中。
-->

---

<!-- header: '附錄：課堂互動參考解答' -->

## 附錄：課堂互動參考解答

<div class="card-deck">

> 💡 本章課堂互動 (CCQ 1 ～ CCQ 2) 官方標準解答與核心觀念解析。

<div class="two-columns">
<div class="card">

### 🔗 CCQ 1：需求變更影響分析與漏測盤點
- **標準答案**：**B) 需求雙向追溯矩陣 (Requirements Traceability Matrix, RTM)**
- **觀念解析**：
  - RTM 將每一筆商業需求（REQ）與對應的實作類別、自動化測試案例雙向綁定；
  - 當業務規則異動時，透過 RTM 可立即完成影響分析（Impact Analysis），確保所有受影響的測試案例同步更新且無任何需求遺漏。

</div>
<div class="card">

### 🤖 CCQ 2：缺乏規格文件直接讓 AI 寫測試的風險
- **標準答案**：**B) AI 會將有臭蟲的實作當作正確標準來撰寫斷言，造成測試全綠燈卻放過缺陷**
- **觀念解析**：
  - 大型語言模型無法讀心得知原始商業意圖；若只提供含有邊界錯誤的程式碼而無規格文件作為 **Test Oracle**，AI 會忠實地為錯誤行為寫出通過測試的斷言；
  - 務必提供獨立規格文件並落實 Human-in-the-Loop 人工審查。

</div>
</div>
</div>

<!--
本章 CCQ 解答協助學生鞏固兩大核心觀念：RTM 在需求變更管理中的不可替代性，以及在 AI 輔助測試時代「獨立規格文件作為 Test Oracle」的關鍵工程價值。
-->

<script>
(function() {
  function initHeaderDropdown() {
    var sections = [];
    var seenTitles = new Set();
    var slideSections = document.querySelectorAll("section[id]");

    slideSections.forEach(function(sec) {
      var header = sec.querySelector("header");
      if (!header) return;
      var title = header.textContent.trim();
      title = title.replace(/^[◄◀]\s*/, "").replace(/\s*[►▶]$/, "").trim();
      if (!title || seenTitles.has(title)) return;
      seenTitles.add(title);
      sections.push({ id: sec.id, title: title });
    });

    if (sections.length === 0) return;

    function createDropdownWrapper(currentTitle) {
      var wrapper = document.createElement("span");
      wrapper.className = "header-nav-wrapper";

      var titleSpan = document.createElement("span");
      titleSpan.className = "header-nav-title";
      titleSpan.title = "點擊固定或懸停查看所有章節快速跳轉";

      var textNode = document.createTextNode(currentTitle);
      var caretSpan = document.createElement("span");
      caretSpan.className = "nav-caret";
      caretSpan.textContent = " ▾";
      titleSpan.appendChild(textNode);
      titleSpan.appendChild(caretSpan);

      titleSpan.addEventListener("click", function(e) {
        e.stopPropagation();
        var wasOpen = wrapper.classList.contains("is-open");
        document.querySelectorAll(".header-nav-wrapper.is-open").forEach(function(w) {
          w.classList.remove("is-open");
        });
        if (!wasOpen) wrapper.classList.add("is-open");
      });

      var dropdown = document.createElement("div");
      dropdown.className = "nav-dropdown";
      dropdown.addEventListener("click", function(e) { e.stopPropagation(); });

      var dropHeader = document.createElement("div");
      dropHeader.className = "nav-dropdown-header";
      var titlePart = document.createElement("span");
      titlePart.textContent = "📑 快速跳轉章節目錄";
      var countPart = document.createElement("span");
      countPart.style.fontSize = "11px";
      countPart.style.fontWeight = "normal";
      countPart.style.color = "#64748b";
      countPart.textContent = "共 " + sections.length + " 個章節";
      dropHeader.appendChild(titlePart);
      dropHeader.appendChild(countPart);
      dropdown.appendChild(dropHeader);

      var grid = document.createElement("div");
      grid.className = "nav-dropdown-grid";

      sections.forEach(function(s) {
        var item = document.createElement("a");
        var isActive = (s.title === currentTitle);
        item.className = "nav-dropdown-item" + (isActive ? " active" : "");
        item.href = "#" + s.id;

        var badge = document.createElement("span");
        badge.className = "badge";
        badge.textContent = "#" + s.id.padStart(2, "0");

        var itemText = document.createElement("span");
        itemText.className = "item-text";
        itemText.title = s.title;
        itemText.textContent = s.title;

        item.appendChild(badge);
        item.appendChild(itemText);

        item.addEventListener("click", function() {
          wrapper.classList.remove("is-open");
          dropdown.style.display = "none";
          window.location.hash = "#" + s.id;
          setTimeout(function() { dropdown.style.display = ""; }, 350);
        });

        grid.appendChild(item);
      });

      dropdown.appendChild(grid);
      wrapper.appendChild(titleSpan);
      wrapper.appendChild(dropdown);
      return wrapper;
    }

    document.addEventListener("click", function(e) {
      if (!e.target.closest(".header-nav-wrapper")) {
        document.querySelectorAll(".header-nav-wrapper.is-open").forEach(function(w) {
          w.classList.remove("is-open");
        });
      }
    });

    slideSections.forEach(function(sec) {
      var header = sec.querySelector("header");
      if (!header || header.dataset.navEnhanced) return;
      header.dataset.navEnhanced = "true";
      var title = header.textContent.trim();
      title = title.replace(/^[◄◀]\s*/, "").replace(/\s*[►▶]$/, "").trim();
      if (!title) return;
      header.innerHTML = "";
      header.appendChild(createDropdownWrapper(title));
    });

    var secByNum = {};
    sections.forEach(function(s) {
      var m = s.title.match(/^(\d+\.\d+)\b/);
      if (m && !secByNum[m[1]]) secByNum[m[1]] = s.id;
    });
    var outlineSlide = document.querySelector('section.outline-slide, section[id="2"]');
    if (outlineSlide) {
      outlineSlide.querySelectorAll("li").forEach(function(li) {
        var existingLink = li.querySelector(":scope > a, :scope > strong > a");
        if (existingLink) {
          var m = existingLink.textContent.trim().match(/^(\d+\.\d+)\b/);
          if (m && secByNum[m[1]]) existingLink.href = "#" + secByNum[m[1]];
          return;
        }
        var strong = li.querySelector(":scope > strong, :scope > b");
        if (strong) {
          var m = strong.textContent.trim().match(/^(\d+\.\d+)\b/);
          if (m && secByNum[m[1]]) {
            var a = document.createElement("a");
            a.href = "#" + secByNum[m[1]];
            strong.parentNode.insertBefore(a, strong);
            a.appendChild(strong);
          }
        }
      });
    }

    // 4. Click-to-zoom with auto-clamped scale (--zoom-scale) inside slide (1280x720)
    function updateImgZoomScale(img) {
      var sec = img.closest("section");
      if (!sec) return;
      var w = img.offsetWidth;
      var h = img.offsetHeight;
      if (!w || !h) return;
      var x = 0, y = 0, cur = img;
      while (cur && cur !== sec && sec.contains(cur)) {
        x += cur.offsetLeft;
        y += cur.offsetTop;
        cur = cur.offsetParent;
      }
      var secW = sec.offsetWidth || 1280;
      var secH = sec.offsetHeight || 720;
      var padSide = 36;
      var padTop = 30;
      var isLeftOrigin = img.closest(":is(.two-columns, .two-columns-64, .two-columns-73, .three-columns) > .card:first-child, div.split55 > div.left");
      var availW = isLeftOrigin ? (secW - padSide - x) : ((x + w) - padSide);
      var availH = (y + h) - padTop;
      var tag = img.tagName ? img.tagName.toLowerCase() : "";
      var cap = (tag === "pre" || tag === "marp-pre") ? 1.42 : 2.0;
      var maxS = Math.min(cap, availW / w, availH / h, (secH - 60) / h);
      if (maxS < 1.0) maxS = 1.0;
      img.style.setProperty("--zoom-scale", maxS.toFixed(3));
    }
    function clearAllZoomed() {
      document.querySelectorAll(".is-zoomed").forEach(function(el) {
        el.classList.remove("is-zoomed");
        if (el.dataset.zoomHint) el.title = el.dataset.zoomHint;
      });
    }
    var zoomSelector = ".card img:not(.emoji), div.content-figure > p > img:not(.emoji), div.content-figure > img:not(.emoji), div.split55 > div.left img:not(.emoji), div.split64 > div.right img:not(.emoji), div.split46 > div.right img:not(.emoji), div.split55 > div.right img:not(.emoji), .card pre, .card marp-pre";
    document.querySelectorAll(zoomSelector).forEach(function(el) {
      if (el.dataset.zoomBound || el.closest("a") || el.closest(".name-card")) return;
      el.dataset.zoomBound = "true";
      if (!el.getAttribute("title")) {
        el.dataset.zoomHint = "點擊放大檢視（再次點擊或按 Esc 還原）";
        el.title = el.dataset.zoomHint;
      }
      el.addEventListener("mouseenter", function() { updateImgZoomScale(el); });
      el.addEventListener("load", function() { updateImgZoomScale(el); });
      el.addEventListener("click", function(e) {
        e.preventDefault();
        e.stopPropagation();
        var wasZoomed = el.classList.contains("is-zoomed");
        clearAllZoomed();
        if (!wasZoomed) {
          updateImgZoomScale(el);
          el.classList.add("is-zoomed");
          if (el.dataset.zoomHint) el.title = "點擊縮小還原";
        }
      });
      updateImgZoomScale(el);
    });
    if (!window.__sqaZoomGlobalBound) {
      window.__sqaZoomGlobalBound = true;
      document.addEventListener("click", function(e) {
        if (!e.target.closest(".is-zoomed")) clearAllZoomed();
      });
      document.addEventListener("keydown", function(e) {
        if (e.key === "Escape") clearAllZoomed();
      });
      window.addEventListener("hashchange", clearAllZoomed);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initHeaderDropdown);
  } else {
    initHeaderDropdown();
  }
})();
</script>
