---
marp: true
theme: sqa-theme
_class: lead
_header: ''
paginate: true
html: true
header: '軟體品質保證 (SQA)'
footer: '[nlh·teach](https://nlhsueh.github.io/teach/) · [軟體測試與品質保證 (SQA)](../../index.html) <span class="footer-nav-group"><a class="footer-ch-nav" href="slide08t_system.html" title="上一章：Ch08 系統測試與驗收測試" aria-label="上一章：Ch08 系統測試與驗收測試">‹</a><a class="footer-ch-nav" href="slide10t_doc.html" title="下一章：Ch10 測試文件標準與現代活文件" aria-label="下一章：Ch10 測試文件標準與現代活文件">›</a></span>'
---

# 軟體品質與測試

### 第 9 章：進階品質工程與 DevOps CI/CD

授課教師：薛念林 教授

> 「品質不是靠最後一週的人海戰術『測』出來的，  
> 而是透過 Git 協作紀律與自動化 CI/CD 品質門檻，在每一次程式碼提交時被即時『守』出來的。」  
> 串聯全學期的測試工具鏈（JUnit 5、JaCoCo、PITest、PMD），打造不可繞過的自動化品質防線！

<!--
本章定位為全學期軟體品質保證工具鏈的總整合（Capstone Engineering Layer）。重點說明為何單機執行的測試容易因人為疏忽而失效，必須透過版本控制協作紀律（Git / PR）與持續整合流水線（GitHub Actions Quality Gate），將品質驗證制度化、自動化。
-->

---

<!-- _class: outline-slide -->
<!-- header: '本章大綱 (Outline)' -->

## 本章重點導讀 (Key Highlights)

<div class="outline-columns">
<div>

### 🛡️ 自動化品質防線與 Git 協作
- [**9.1 從人治測試到自動化品質門檻**](#3)：
  - 測試左移 (Shift-Left) 與即時回饋迴路
  - 整合全學期工具鏈的五道自動化防線
- [**9.2 Git 協作流程與分支策略**](#6)：
  - 開發者與測試者雙軌分支協作實戰（對應 `using_git.md`）
  - GitHub Flow / Git Flow / Trunk-Based 比較
  - Conventional Commits 規範與合併衝突排解 (CCQ 1)

</div>
<div>

### 🚀 CI/CD 流水線、安全交付與實習
- [**9.3 GitHub Actions CI/CD 品質門檻**](#11)：
  - Workflow、Trigger、Runner、Artifact 核心架構
  - 完整 `ci.yml` 流水線拆解（JUnit 5 + JaCoCo + PITest + Sonar）
  - Branch Protection 規則：讓品質門檻不可繞過 (CCQ 2)
- [**9.4 安全發布策略與可觀測性**](#17)：
  - 藍綠部署、金絲雀發布 (Canary) 與 Feature Flags
- [**9.5 課堂實習與參考解答**](#19)：
  - LabDemo 兩大實習指引與 CCQ 解答

</div>
</div>

<!--
本章架構直接呼應 LabDemo/docs/u11_devops/ 下的兩份實習手冊（using_git.md 與 github_actions_quality_gate.md），從團隊版本控制協作切入，進階到 GitHub Actions 自動化品質門檻設計，最後延伸至生產環境的安全交付策略。
-->

---

<!-- _class: lead -->
<!-- header: '9.1 從人治測試到自動化品質門檻' -->

# **9.1 從人治測試到自動化品質門檻**

> 「如果你的測試只在工程師記得按播放鍵時才執行，  
> 那麼在趕專案截止日的前一晚，測試永遠會是第一個被犧牲的項目。」

<!--
本節探討軟體工程團隊在規模化過程中面臨的典型品質退化問題：本機測試缺乏強制力、環境不一致（「在我電腦上明明會動」），以及為何必須藉由 CI/CD 實現制度化的品質左移。
-->

---

<!-- header: '9.1 從人治測試到自動化品質門檻' -->

## 為何需要 CI/CD 品質工程？「人治」vs.「機制」

<div class="card-deck">

> 💡 **測試左移 (Shift-Left Testing)**：將缺陷發現時間從「上線前夕」大幅提前至「每次 Commit 與 Pull Request 當下」，將修復成本壓低 10 至 100 倍。

<div class="two-columns">
<div class="card">

### ⚠️ 傳統人工把關的四大痛點
- **「在我電腦上正常」**：本機 JDK 版本、快取、作業系統差異導致整合失敗。
- **趕工跳過測試**：截止日前手動註解測試或忘記跑 `mvn test` 直接合併。
- **合併地獄 (Merge Hell)**：數週未整合的分支在發布前夕爆出大量衝突與回歸錯誤。
- **品質指標黑箱**：覆蓋率與變異分數缺乏歷史追蹤，技術債悄然累積。

</div>
<div class="card">

### ✅ DevOps CI/CD 自動化防線價值
- **潔淨沙盒驗證**：每次 PR 都在全新雲端容器（Ubuntu Runner）從零建置。
- **秒級／分鐘級回饋**：提交後數分鐘內自動回報紅綠燈狀態與錯誤堆疊。
- **客觀品質門檻 (Quality Gate)**：未達覆蓋率或變異分數標準即自動阻擋合併。
- **活報表留存**：自動歸檔 JaCoCo、PITest 與 Surefire 報告作為稽核證據。

</div>
</div>
</div>

<!--
CI（Continuous Integration）的核心價值在於縮短「寫出缺陷」到「發現缺陷」的時間差（Mean Time to Detection）。將檢查邏輯移入乾淨的雲端 Runner，能徹底消除本機環境污染（Works on my machine）造成的盲區。
-->

---

<!-- header: '9.1 從人治測試到自動化品質門檻' -->

## 全學期 SQA 工具鏈全景：五道自動化品質防線

<div class="card-deck">

> 💡 將本學期各單元所學的測試與分析工具串聯成一條自動化流水線，層層過濾不同類型的軟體缺陷：

| 防線階段 | 對應課程單元 | 執行工具 / 指令 | 攔截之核心缺陷類型 | 建議執行時機 |
| :---: | :--- | :--- | :--- | :--- |
| **第 1 道** | Ch04 靜態分析 | **PMD / Checkstyle / SonarQube** | 程式碼異味、潛在空指標、安全漏洞 (SAST) | 每次 Push / PR |
| **第 2 道** | Ch05 單元與黑箱 | **JUnit 5 + jqwik** (`mvn test`) | 業務邏輯錯誤、邊界條件漏洞、不變量違背 | 每次 Push / PR |
| **第 3 道** | Ch06 白箱覆蓋率 | **JaCoCo** (`jacoco:report` / `check`) | 未覆蓋分支、死碼、漏測路徑 | 每次 PR |
| **第 4 道** | Ch06 變異測試 | **PITest** (`pitest:mutationCoverage`) | 弱斷言、假性高覆蓋率、邊界算子漏洞 | PR / 每日夜間建置 |
| **第 5 道** | Ch07–08 整合與系統 | **Mockito / Testcontainers / Playwright / k6** | 介面契約破壞、SQL 錯誤、E2E 流程斷裂、效能退化 | 合併至 `main` / 發布前 |

</div>

<!--
在實務 CI 設計中，必須權衡「回饋速度」與「檢驗深度」：快速的靜態分析與單元測試應在每次 Push 時立即執行（< 2 分鐘）；較耗時的 PITest 變異測試、Testcontainers 整合測試與 k6 壓測則可配置於 PR 審查階段或夜間排程（Nightly Build）。
-->

---

<!-- _class: lead -->
<!-- header: '9.2 Git 協作流程與分支策略' -->

# **9.2 Git 協作流程與分支策略**

> 「沒有分支保護與 Code Review 的 Git 儲存庫，  
> 只是一個昂貴且會互相覆蓋檔案的網路硬碟。」

<!--
本節對應實習手冊 LabDemo/docs/u11_devops/using_git.md，說明開發者與測試者如何透過獨立分支、Pull Request 與程式碼審查進行安全協作，並比較業界三大主流分支模型。
-->

---

<!-- header: '9.2 Git 協作流程與分支策略' -->

## 開發與測試雙軌協作實戰（對應 `using_git.md`）

<div class="card-deck">

> 💡 情境：開發者 A 負責實作核心業務邏輯，測試者 B 負責撰寫單元測試，兩人透過獨立 Feature 分支與 Pull Request 安全合併至 `main`。

<div class="two-columns">
<div class="card" style="font-size:0.88em;">

### 🌿 步驟 1–4：各自開枝與同步開發
- **開發者 A（邏輯分支）**：
  ```bash
  git checkout -b feature/calculator-logic
  git add . && git commit -m "feat: add calculator logic"
  git push origin feature/calculator-logic
  ```
- **測試者 B（測試分支）**：
  ```bash
  git checkout -b feature/test-cases
  git fetch origin
  # 取得最新邏輯介面後撰寫 JUnit 5 測試並推送
  git push origin feature/test-cases
  ```

</div>
<div class="card" style="font-size:0.88em;">

### 🔍 步驟 5–8：PR 審查、CI 驗證與清理
- **發送 Pull Request (PR)**：嚴禁直接 `git push origin main`，一律透過 PR 申請合併。
- **雙重把關**：
  1. **機器把關**：自動觸發 GitHub Actions 跑單元測試與靜態分析。
  2. **人工把關**：同儕進行 Code Review，檢視命名、邊界條件與斷言品質。
- **合併與清理**：審查通過並合併後，同步最新 `main` 並刪除已完成之功能分支（`git branch -d`）。

</div>
</div>
</div>

<!--
在雙軌協作情境中，若 A 與 B 在同一時間修改到共用介面，越早透過 PR 進行小批量合併（Small Batch Integration），衝突範圍就越小、解決成本越低。切忌在單一分支累積數週未合併的龐大變更。
-->

---

<!-- header: '9.2 Git 協作流程與分支策略' -->

## 業界三大主流分支策略比較

<div class="card-deck">

> 💡 選擇分支策略的核心考量是團隊規模、發布頻率與 CI/CD 自動化成熟度：

| 分支策略 | 核心分支結構 | 優點 | 風險與挑戰 | 最適合之專案類型 |
| :--- | :--- | :--- | :--- | :--- |
| **GitHub Flow** | `main` + 短期 `feature/*` 分支 | 簡單直覺、每次 PR 皆經 CI 驗證後即刻合併部署 | 需要完善的自動化測試套件保護 `main` | **Web 應用、課程專案、敏捷小團隊（推薦）** |
| **Git Flow** | `main`、`develop`、`feature`、`release`、`hotfix` | 嚴格區分開發線與多版本維護線，適合定期發版 | 分支生命週期長，易產生合併衝突與流程沉重 | 需同時維護多舊版之套裝軟體／App |
| **Trunk-Based Development** | 所有人每日直接／極短分支合併回 `main` | 徹底消滅 Merge Hell，CI 回饋速度最快 | 對自動化測試、Feature Flags 與工程紀律要求極高 | 高成熟度雲端 SaaS 與大型 DevOps 團隊 |

</div>

<!--
根據 DORA（DevOps Research and Assessment）長期實證研究，高效能軟體團隊普遍採用短生命週期分支（如 GitHub Flow 或 Trunk-Based Development），分支存活時間通常不超過 1 至 2 天，並搭配高涵蓋度的自動化測試與 Feature Flags 控制未完成功能的曝光。
-->

---

<!-- header: '9.2 Git 協作流程與分支策略' -->

## Commit 規範與合併衝突排解守則

<div class="card-deck">

<div class="two-columns">
<div class="card">

### 📝 Conventional Commits 規範
- 統一格式：`&lt;type&gt;(&lt;scope&gt;): &lt;簡明描述&gt;`
- 常用前綴型態：
  - `feat:` 新增功能（如 `feat(calc): add discount rule`）
  - `fix:` 修復缺陷（如 `fix(bmi): handle zero height`）
  - `test:` 補強測試（如 `test(pit): kill boundary mutants`）
  - `refactor:` 重構但不改變外部行為
  - `ci:` 修改 GitHub Actions 流水線設定
- **原子提交 (Atomic Commit)**：一次 Commit 只做一件獨立且可通過編譯的事，方便日後 `git bisect` 追蹤臭蟲。

</div>
<div class="card">

### 🔧 遇到合併衝突 (Merge Conflict) 怎麼辦？
1. **不要慌張，先同步主幹**：
   ```bash
   git fetch origin
   git merge origin/main   # 或 git rebase origin/main
   ```
2. **檢視衝突標記**：檢查 `<<<<<<<`、`=======`、`>>>>>>>` 區段，**務必與修改同一段的隊友確認業務意圖**，切勿盲目全部選「保留我的」。
3. **驗證必做步驟**：解決衝突後**必須重新執行完整測試（`mvn test`）**，確認語意合併沒有破壞邏輯後才 `git commit` 推送。

</div>
</div>
</div>

<!--
「語法衝突」容易被 Git 標記出來，但更危險的是「語意衝突（Semantic Conflict）」——兩個分支修改了不同檔案卻導致邏輯不相容，Git 會靜默合併成功。這正是解決合併衝突後必須重跑自動化測試與 CI 的根本原因。
-->

---

<!-- header: '9.2 Git 協作流程與分支策略' -->

## 概念核對問答 (CCQ 1)

<div class="ccq-columns">
<div class="ccq-text">

<!-- id: sqa-ch09-ccq1 -->
**問題情境**：  
團隊採用 GitHub Flow 協作，開發者 A 與測試者 B 各自在獨立分支開發後準備合併回 `main`。下列哪一項做法最能有效降低整合風險並維持主幹品質？

- **A)** 兩人先累積一個月的所有程式碼變更，最後在發布前一天一次合併回主幹
- **B)** 透過 Pull Request 小批量提交，經自動化 CI 測試綠燈與同儕審查後再合併
- **C)** 遇到合併衝突時直接以強制推送覆蓋遠端主幹，以節省團隊溝通與協調時間
- **D)** 關閉所有自動化測試流程，改由組長在每個週末以人工目視方式抽檢程式碼

</div>
</div>

<!--
本題檢測學生對 GitHub Flow 與小批量持續整合精神的理解。選項 A 會導致典型的 Merge Hell；選項 C 的 force push 會破壞團隊歷史紀錄與他人心血；選項 D 退回低效率的人治抽檢；唯有選項 B 兼顧小批量 PR、自動化 CI 驗證與同儕 Code Review。
-->

---

<!-- _class: lead -->
<!-- header: '9.3 GitHub Actions CI/CD 品質門檻' -->

# **9.3 GitHub Actions CI/CD 品質門檻**

> 「Quality Gate 是專案的最後一道防線：  
> 當覆蓋率不足、變異體存活或靜態掃描亮紅燈時，機器人會毫不留情地攔下這次合併。」

<!--
本節直接對應實習手冊 LabDemo/docs/u11_devops/github_actions_quality_gate.md，深入解析 GitHub Actions 的核心架構、YAML 流水線語法、品質門檻設計以及 Branch Protection 設定。
-->

---

<!-- header: '9.3 GitHub Actions CI/CD 品質門檻' -->

## GitHub Actions 核心架構與運作模型

<div class="card-deck">

> 💡 只要在專案根目錄建立 `.github/workflows/*.yml`，GitHub 就會依據事件自動啟動雲端虛擬機執行建置與測試。

| 核心元素 | 英文關鍵字 | 實務作用說明 |
| :--- | :--- | :--- |
| **工作流程** | `Workflow` | 定義於 `.github/workflows/ci.yml` 的完整自動化管線設定檔。 |
| **觸發事件** | `on:` (`push` / `pull_request`) | 決定何時自動啟動流水線（例如每次推上 `main` 或建立 PR 時）。 |
| **工作任務** | `jobs:` | 流水線中的獨立任務區塊（如 `build-and-verify`、`e2e-test`），預設可平行執行。 |
| **執行環境** | `runs-on: ubuntu-latest` | 每次執行皆啟動一台全新、乾淨的雲端虛擬機（Runner），確保環境可重現。 |
| **執行步驟** | `steps:` (`uses:` / `run:`) | 依序執行的動作；`uses` 呼叫官方 Action 外掛，`run` 執行 Shell / Maven 指令。 |
| **產出封存** | `upload-artifact` | 將測試產出的 `target/site/jacoco/` 與 `target/pit-reports/` 打包供團隊下載檢視。 |

</div>

<!--
理解 GitHub Actions 的無狀態（Stateless）特性至關重要：每次 Job 結束後雲端 Runner 即銷毀，因此必須透過 actions/upload-artifact 將 JaCoCo、PITest 等 HTML 報表保留下來，並可透過 setup-java 的 cache: maven 選項快取相依套件以加速建置。
-->

---

<!-- header: '9.3 GitHub Actions CI/CD 品質門檻' -->

## 完整 SQA 品質門檻 `ci.yml` 拆解（對應實習 14）

<div class="card-deck">

<div class="split55">
<div class="left" style="font-size:0.84em;">

```yaml
name: SQA Automated Quality Gate
on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main ]

jobs:
  build-and-verify:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-java@v4
        with:
          java-version: '21'
          distribution: 'temurin'
          cache: maven
      - name: Unit & Property Tests
        run: mvn test
      - name: JaCoCo Coverage Report
        run: mvn jacoco:report
      - name: PITest Mutation Analysis
        run: mvn org.pitest:pitest-maven:mutationCoverage
      - name: Upload QA Reports
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: qa-verification-reports
          path: |
            target/site/jacoco/
            target/pit-reports/
```

</div>
<div class="right" style="font-size:0.88em;">

### 🔍 關鍵設計亮點解析
- **`cache: maven`**：自動快取 `~/.m2` 依賴套件，避免每次建置重複下載數百 MB JAR 檔，大幅縮短 CI 時間。
- **循序品質漏斗**：先跑最快的 `mvn test`，若單元測試已失敗則立即中止（Fail-Fast），不浪費算力跑耗時的變異測試。
- **`if: always()`**：即使前面測試失敗亮紅燈，仍強制上傳 JaCoCo 與 PITest 報告，讓開發者能直接下載報告除錯！
- **機密管理 (`secrets.*`)**：SonarQube Token 等憑證一律存於 GitHub Secrets，嚴禁明文寫進 YAML。

</div>
</div>
</div>

<!--
注意 if: always() 是實務上極易忽略卻非常關鍵的設定：GitHub Actions 預設只要前一個 Step 失敗就會跳過後續所有 Steps，若沒加 if: always()，在測試失敗最需要查看報告的時候反而拿不到 Artifact 報表。
-->

---

<!-- header: '9.3 GitHub Actions CI/CD 品質門檻' -->

## 品質門檻 (Quality Gate) 指標設計哲學

<div class="card-deck">

> 💡 Quality Gate 並非把所有數字設成 100%，而是設定「**兼顧工程效率與風險防禦**」的客觀量化底線：

<div class="two-columns">
<div class="card" style="font-size:0.9em;">

### 📊 建議之 SQA 品質門檻基準
- **單元測試通過率**：**100%**（嚴禁容忍 Failing Tests 進入主幹）。
- **分支覆蓋率 (JaCoCo Branch)**：**>= 80%**（核心商業邏輯要求 >= 90%）。
- **變異測試殺死率 (PITest)**：**>= 75%**（確保測試具備強斷言與邊界防護）。
- **靜態分析 (PMD / SonarQube)**：**0 Blocker / 0 Critical** 嚴重安全漏洞與缺陷。

</div>
<div class="card" style="font-size:0.9em;">

### ⚖️ 實務防呆：「新程式碼優先」(Clean as You Code)
- **老舊遺留系統 (Legacy Code)** 無法一夜達成 80% 覆蓋率，若強設全專案門檻只會讓團隊停擺。
- **現代最佳實務（SonarQube 哲學）**：
  - 對**既有舊程式碼**採漸進償還技術債。
  - 對**本次 PR 新增／修改的程式碼 (New Code)** 嚴格執行高門檻，確保專案品質「只升不降」！

</div>
</div>
</div>

<!--
Clean as You Code（只對 New Code 設嚴格門檻）是業界導入 Quality Gate 能否成功的關鍵。透過設定新增程式碼的覆蓋率與零新增嚴重異味，團隊既不會被歷史包袱卡死，又能確保長期品質持續向上收斂。
-->

---

<!-- header: '9.3 GitHub Actions CI/CD 品質門檻' -->

## Branch Protection：讓品質門檻「不可繞過」

<div class="card-deck">

> 💡 若只寫了 `ci.yml` 卻未開啟分支保護，任何人仍可在紅燈狀態強行按下 Merge，或直接把未測試程式碼 Push 到 `main`！

<div class="two-columns">
<div class="card">

### 🔒 GitHub `main` 分支保護四大核心設定
1. **Require a pull request before merging**：禁止直接推送至 `main`，強制走 PR 審查流程（可要求至少 1 位 Reviewer 核准）。
2. **Require status checks to pass**：指定 `build-and-verify` 必須為 🟩 綠燈，否則 **Merge 按鈕直接反灰鎖定**！
3. **Require branches to be up to date**：合併前要求分支已同步最新 `main`，防止「過時綠燈」引發整合炸彈。
4. **Do not allow bypassing / force pushes**：連管理員也不隨意繞過規則，保護歷史軌跡不可竄改。

</div>
<div class="card">

### 🚦 PR 品質攔截實戰流程
- **Step 1**：開發者在分支上故意引入邊界漏洞或刪除斷言並建立 PR。
- **Step 2**：GitHub Actions 自動啟動並執行單元測試、JaCoCo 與 PITest。
- **Step 3**：PITest 偵測變異分數低於門檻 ➔ 回報 🟥 **Checks Failed** ➔ PR 遭系統自動鎖定無法合併。
- **Step 4**：補齊邊界測試後再次 Push ➔ 流水線重跑轉為 🟩 **All Checks Passed** ➔ 核准合併！

</div>
</div>
</div>

<!--
Branch Protection Rules 與 Status Checks 的結合，才真正完成了「從人治到機制」的最後一哩路。尤其 Require branches to be up to date 能避免兩個各自綠燈的 PR 同時合併後互相破壞的競態問題。
-->

---

<!-- header: '9.3 GitHub Actions CI/CD 品質門檻' -->

## 概念核對問答 (CCQ 2)

<div class="ccq-columns">
<div class="ccq-text">

<!-- id: sqa-ch09-ccq2 -->
**問題情境**：  
團隊已在 GitHub Actions 的 `ci.yml` 中設定當測試失敗時上傳 JaCoCo 與 PITest 報告，並希望「只要 CI 紅燈就禁止合併至 `main`」。下列哪一組設定組合最正確？

- **A)** 上傳報告步驟加上 `if: always()`，並在 Repository 設定啟用 `Require status checks to pass`
- **B)** 上傳報告步驟加上 `if: success()`，並以口頭方式提醒團隊成員看到紅燈不要點合併
- **C)** 將 `mvn test` 移到合併進 `main` 之後才執行，並關閉所有 Pull Request 審查與分支保護
- **D)** 把所有測試斷言改為 `assertTrue(true)` 以確保流水線永遠綠燈，並停用報表上傳功能

</div>
</div>

<!--
本題整合 GitHub Actions 兩個最核心的實務要點：第一，報表上傳步驟必須加上 if: always()，否則測試失敗時反而無法取得除錯報表；第二，必須在 Branch Protection 中啟用 Require status checks to pass，才能從技術層面強制攔截紅燈 PR。
-->

---

<!-- _class: lead -->
<!-- header: '9.4 安全發布策略與可觀測性' -->

# **9.4 安全發布策略與可觀測性**

> 「CI 綠燈代表程式碼通過了已知測試，  
> 而漸進式發布與可觀測性，則是保護真實生產環境面對『未知風險』的最後安全網。」

<!--
本節從持續整合（CI）延伸至持續交付（CD）與線上品質工程（Testing in Production），說明高可靠度系統如何透過藍綠部署、金絲雀發布與功能開關將上線爆炸半徑降到最低。
-->

---

<!-- header: '9.4 安全發布策略與可觀測性' -->

## 生產環境安全上線三策略：把爆炸半徑降到最小

<div class="card-deck">

> 💡 現代品質工程不追求「零失誤神話」，而是追求「**萬一有漏網缺陷，能在幾秒內偵測並無痛回滾 (Rollback)**」：

| 發布策略 | 運作機制 | 品質防禦優勢 | 主要成本／注意事項 |
| :--- | :--- | :--- | :--- |
| **藍綠部署 (Blue-Green)** | 同時維護兩套完整環境（舊版 Blue、新版 Green），驗證無誤後瞬間切換流量 | 發現異常可**秒級切回舊版**，實現零停機更新 | 需負擔雙倍運算資源，資料庫 Schema 須向下相容 |
| **金絲雀發布 (Canary)** | 先導流 **1% ➔ 5% ➔ 20% ➔ 100%** 真實流量至新版，同步監控錯誤率與 P<sub>99</sub> 延遲 | 將未知缺陷的影響範圍鎖定在極少數用戶，數據異常自動回滾 | 需要完善的可觀測性指標（Logs / Metrics / Traces） |
| **功能開關 (Feature Flags)** | 將「程式碼部署 (Deploy)」與「功能開啟 (Release)」解耦，由設定檔動態開關 | 不必重新打包部署即可**即時關閉異常功能**，亦支援 A/B 測試 | 需定期清理過期開關，避免條件分支膨脹成技術債 |

</div>

<!--
藍綠部署、金絲雀發布與 Feature Flags 體現了現代品質工程的「右移測試（Shift-Right）」理念：結合自動化監控指標（如 HTTP 5xx 錯誤率、P99 延遲突升），讓系統在真實流量的壓力下仍保有極高的可控性與自癒能力。
-->

---

<!-- _class: lead -->
<!-- header: '9.5 課堂實習與全景總結' -->

# **9.5 課堂實習與全景總結**

> 「親手建立一次被 GitHub Actions 紅燈攔截的 PR，  
> 你就會真正體會自動化品質門檻帶來的工程安全感！」

<!--
本節彙整本章對應的兩份 LabDemo 實習手冊與核心實作任務，引導學生實際動手操作 Git 雙軌協作與 GitHub Actions CI/CD 品質門檻。
-->

---

<!-- header: '9.5 課堂實習與全景總結' -->

## LabDemo 實習指引：Git 協作 ＆ GitHub Actions Quality Gate

<div class="card-deck">

> 💡 本章對應 `LabDemo/docs/u11_devops/` 兩份實戰手冊，請依序完成實作與驗收：

<div class="two-columns">
<div class="card">

### 🌿 實習 1：Git 協作流程實務指南
- **手冊**：[`using_git.md`](../../lab.html?file=LabDemo/docs/u11_devops/using_git.md)
- **核心演練**：
  1. 兩人一組分別建立 `feature/logic` 與 `feature/test-cases` 分支。
  2. 透過 Pull Request 執行同儕 Code Review 並合併至 `main`。
  3. 刻意製造同一行衝突，練習安全排解衝突並重跑 `mvn test` 驗證。

</div>
<div class="card">

### 🚀 實習 2：GitHub Actions CI/CD 品質門檻
- **手冊**：[`github_actions_quality_gate.md`](../../lab.html?file=LabDemo/docs/u11_devops/github_actions_quality_gate.md)
- **核心演練**：
  1. 建立 `.github/workflows/ci.yml` 串接 JUnit 5、JaCoCo 與 PITest。
  2. 開啟 `main` 分支保護（Require PR + Status Checks）。
  3. 刻意送出低覆蓋率或斷言錯誤的 PR 驗證**紅燈攔截**，修復後確認轉綠並下載 Artifact 報告。

</div>
</div>
</div>

<!--
實習驗收重點不只是「把 YAML 貼上去跑綠燈」，更重要的是「驗證防線真的會亮紅燈」——就像測試需要確認變異體能被殺死一樣，CI 品質門檻也必須透過刻意注入錯誤來驗證攔截機制有效。
-->

---

<!-- header: '附錄：課堂互動參考解答' -->

## 附錄：課堂互動參考解答

<div class="card-deck">

> 💡 本章課堂互動 (CCQ 1 ～ CCQ 2) 官方標準解答與核心觀念解析。

<div class="two-columns">
<div class="card">

### 🌿 CCQ 1：GitHub Flow 協作與整合風險
- **標準答案**：**B) 透過 Pull Request 小批量提交，經自動化 CI 測試綠燈與同儕審查後再合併**
- **觀念解析**：
  - 累積一個月才合併（A）會釀成嚴重的 Merge Hell；
  - 強制推送覆蓋主幹（C）會摧毀團隊提交歷史與他人程式碼；
  - 人工抽檢（D）缺乏客觀覆蓋與即時回饋。
  - 小批量 PR 搭配自動化 CI 與同儕 Review 是現代敏捷品質協作的黃金標準。

</div>
<div class="card">

### 🚀 CCQ 2：GitHub Actions 報表與分支保護
- **標準答案**：**A) 上傳報告步驟加上 `if: always()`，並在 Repository 設定啟用 `Require status checks to pass`**
- **觀念解析**：
  - 預設情況下，測試失敗會中止後續步驟，唯有設定 `if: always()` 才能確保失敗時依然保存 JaCoCo / PITest 報告供除錯；
  - 唯有透過 Branch Protection 啟用 `Require status checks to pass`，才能從系統機制強制鎖定紅燈 PR，避免人為繞過。

</div>
</div>
</div>

<!--
本章 CCQ 解答可於課堂討論後即時核對，協助學生建立 Git 協作、CI 流水線除錯與分支保護機制的完整心智模型。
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
