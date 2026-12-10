---
marp: true
theme: ase-theme
title: '軟體工程 (Software Engineering)'
paginate: true
header: '軟體工程 | 第八章：軟體測試 (二) — 整合測試與系統測試'
footer: '[nlh·teach](https://nlhsueh.github.io/teach/) · [軟體工程 (SE)](../../index.html#tw) <span class="footer-nav-group"><a class="footer-ch-nav" href="slide07t_test.html" title="上一章：Ch 07 軟體測試 (一)" aria-label="上一章：Ch 07 軟體測試 (一)">‹</a></span>'
---

<!-- _class: lead -->
<!-- header: '' -->

# 軟體工程 (Software Engineering)

### 第八章：軟體測試 (二) — 整合測試與系統測試 (Integration Testing and System Testing)

**薛念林 教授**
逢甲大學 資訊工程學系

<!--
第七章以黑箱與白箱技術驗證了個別單元。第八章則往 V 模型上層推進：先談整合測試，確認模組之間是否遵守彼此的介面契約；再談系統測試與驗收測試，以功能與非功能需求評判整個產品。

難字與專業術語解說：
- integration testing: 整合測試（驗證多個模組組合後的介面與協作是否正確）
- system testing: 系統測試（站在完整系統與使用者視角驗證功能與非功能需求）
- acceptance testing: 驗收測試（由客戶或使用者確認系統是否值得簽收上線）
-->
---
<!-- _class: outline-slide -->
<!-- header: '第八章：課程藍圖與核心架構' -->

## 第八章：課程藍圖與核心架構 (Roadmap & Core Curriculum)

<div class="outline-columns">
  <div>
    <h3>Part 1：整合測試</h3>
    <ul>
      <li><a href="#3"><b>8.1 整合測試基礎：</b></a>為何單元測試全綠、組起來卻失敗、六大介面錯誤、契約失配案例、以建構子依賴注入設計可測試性。</li>
      <li><a href="#7"><b>8.2 整合策略：</b></a>大爆炸、由下而上（Driver）、由上而下（Stub）、三明治整合，以及如何選擇。</li>
      <li><a href="#16"><b>8.3 測試替身與整合測試最佳實務：</b></a>Dummy、Stub、Spy、Mock、Fake；何時該 Mock；Mockito 速覽；脆化測試；窄／寬整合；CI 分層。</li>
    </ul>
  </div>
  <div>
    <h3>Part 2：系統與驗收測試</h3>
    <ul>
      <li><a href="#24"><b>8.4 系統測試全景：</b></a>功能性 vs. 非功能性測試、使用案例流程（基本流與替代流）、BDD 與 Web E2E 概觀。</li>
      <li><a href="#28"><b>8.5 非功能性系統測試：</b></a>可用性、效能與負載、相容性、安全性、回復性（RPO / RTO）。</li>
      <li><a href="#34"><b>8.6 驗收測試：</b></a>Alpha / Beta、UAT / OAT、驗收準則與 Go / No-Go 決策。</li>
    </ul>
  </div>
</div>

<!--
Part 1 依循經典的整合測試脈絡：先揭露為何單獨通過的單元組合後仍會失敗，再比較四種整合策略，最後學習如何以測試替身與良好實務維持整合測試的速度與可信度。

Part 2 提供系統測試的全景地圖而非工具細節：區分功能與非功能面向，概覽可用性、效能、相容性、安全性與回復性，最後以驗收測試作為商業交付的關卡。

難字與專業術語解說：
- test double: 測試替身（用來取代真實相依物件的模擬物件總稱）
- non-functional testing: 非功能測試（驗證效能、可用性、安全等品質屬性而非功能對錯）
-->
---
<!-- _class: lead -->
<!-- header: '8.1 整合測試基礎' -->

# **8.1 整合測試基礎**

> 「兩個門把單獨轉動都很順暢（單元測試通過），裝在同一扇雙開門上卻互相卡死——這就是我們需要整合測試的原因。」

<!--
單元測試證明各零件單獨可用；整合測試證明零件之間能夠嚴絲合縫。

難字與專業術語解說：
- interface contract: 介面契約（呼叫端與被呼叫端對參數、回傳值與例外的共同約定）
-->
---
<!-- header: '8.1 整合測試基礎' -->

## 為什麼單元測試全綠，組起來卻失敗？

<div class="card-deck">

> 整合測試檢驗多個類別、模組或服務在**介面、資料傳遞與協同運作**時的正確性，是 V 模型中位於單元與系統之間的一層。

<div class="split64">
<div class="left">

- **三大測試層級：**
  - **單元：** 單一類別內部邏輯（對應詳細設計）。
  - **整合：** 模組間的介面與參數契約。
  - **系統：** 完整產品的行為與品質（對應需求）。
- **主要於整合階段浮現的六大錯誤：**
  1. 介面版本漂移。
  2. 功能遺漏、重複或互相衝突。
  3. 資料結構或單位不一致。
  4. 呼叫端違反伺服端前置條件。
  5. 參數值或順序傳錯。
  6. 執行緒資源衝突與死結。

</div>
<div class="right">

<img src="../../img/ch07/system_integration_concept.svg" alt="整合測試概念圖" style="height: 415px !important; max-height: 415px !important; width: auto !important; object-fit: contain;" />

</div>
</div>
</div>

<!--
V 模型讓每個開發層級對應一個測試層級。許多缺陷不存在於單一模組內，而是存在於接縫處，例如介面簽章被修改、雙方單位不同，或兩邊都以為對方會驗證輸入。單元測試常以 Mock 取代鄰居，等於把作者的假設寫進測試，因此無法揭露這類接縫缺陷。

難字與專業術語解說：
- interface version drift: 介面版本漂移（一方升級介面而另一方仍用舊版）
- precondition: 前置條件（呼叫方法前必須成立的條件）
-->
---
<!-- header: '8.1 整合測試基礎' -->

## 案例：兩個綠燈的類別，整合後卻崩潰

<div class="card-deck">

> 契約失配：雙方工程師都以為**對方**會防範除以零。

<div class="two-columns">
<div class="card" data-marpit-fragment>

### 各自單獨看都正確
- **呼叫端（Calculator）：** 把 `divide(a, b)` 轉交給 Service，並假設 **Service** 在 `b = 0` 時會拋出 `IllegalArgumentException`。
- **以 Mock 做的單元測試：** Mock 被設定成拋出該例外，因此測試**綠燈**。
- **被呼叫端（RealCalculatorService）：** 直接計算 `a / b`，假設**呼叫端**已檢查過 `b != 0`；自己的測試只用正常數值，同樣**綠燈**。

</div>
<div class="card" data-marpit-fragment>

### 真實整合才暴露缺口
- **把真實類別串起來**並呼叫 `divide(6, 0)`。
- **結果：** 拋出 `ArithmeticException (/ by zero)`，而非預期的 `IllegalArgumentException`。
- **啟示：** Mock 只驗證**你的假設**；真實整合才驗證**雙方遵守同一份契約**。
- **對策：** 在介面中明確寫出前置條件，並加入使用真實協作者的整合測試。

</div>
</div>
</div>

<!--
這個案例刻意極小，目的是傳達觀念：前置條件的責任掉進了兩個模組之間的縫隙。契約式設計與明確的介面文件能減少此類缺口，但唯有以真實協作者進行的整合測試才能證明缺口已被補上。

難字與專業術語解說：
- contract mismatch: 契約失配（雙方對責任歸屬與行為的假設不一致）
- false green light: 假綠燈（因過度理想的替身使測試通過但真實整合失敗）
-->
---
<!-- header: '8.1 整合測試基礎' -->

## 可測試性設計：建構子依賴注入

<div class="card-deck">

> 依賴**介面**，並由呼叫端透過建構子**注入**實作，同一個類別就能搭配 Stub、Mock 或真實物件進行測試。

<div class="two-columns">
<div class="card" data-marpit-fragment>

### 寫死的依賴（反模式）
- 類別在內部自行 `new` 出協作者。
- **後果：**
  - 協作者未完成前，無法測試。
  - 無法替換成 Stub 或 Mock。
  - 真實資料庫或網路滲入每一個測試。

</div>
<div class="card" data-marpit-fragment>

### 介面 ＋ 建構子注入
- 類別以建構子參數接收協作者。
- **一個類別，三種測試模式：**
  1. **由上而下：** 注入手寫 Stub。
  2. **隔離單元測試：** 注入 Mock。
  3. **由下而上：** 注入真實實作。

</div>
</div>
</div>

<!--
建構子注入是下一節所有整合策略背後的架構推手。若類別把 `new` 藏在內部，就無法漸進式地組裝。

難字與專業術語解說：
- dependency injection (DI): 依賴注入（由外部傳入相依物件而非在內部自行建立）
- testability: 可測試性（軟體容易被隔離、控制與觀察的程度）
-->
---
<!-- _class: lead -->
<!-- header: '8.2 整合策略' -->

# **8.2 整合策略**

> 「絕不一次全部接上。以小步伐整合，讓每個新出現的失敗都指向最新加入的介面。」

<!--
核心問題是模組組裝的順序，因為順序決定了需要哪些輔助程式碼，以及風險在何時浮現。

難字與專業術語解說：
- incremental integration: 漸進式整合（分階段逐步組裝模組）
-->
---
<!-- header: '8.2 整合策略' -->

## 由下而上整合：從葉節點出發，搭配 Driver

<div class="card-deck">

> 從系統相依樹的**最底層葉節點模組**開始測試與組裝，以輕量的**測試驅動程式 (Test Driver)** 主動餵入參數，確認地基穩定後再**逐層向上整合**直到全系統合龍。

<div class="split55">
<div class="left">

- **測試驅動程式 (Driver)：** 輕量呼叫者，主動餵入輸入並檢查結果，因為真實上層模組尚未存在。在 JUnit 中，每個 `@Test` 方法**本身就是** Driver。
- **五步驟推進：** 以 Driver 測底層葉節點（`E, F, G, D`），逐層以真實上層（`B, C`）取代 Driver，最後接上頂層模組 `A`。
- **優點：** Driver 容易撰寫；缺陷直接鎖定在最新加入的介面。
- **缺點：** UI 與頂層流程**最晚**才被驗證。

</div>
<div class="right">

<img src="../../img/ch07/HyQJGyS4T.png" alt="由下而上整合" />

</div>
</div>
</div>

<!--
由下而上整合從穩固的地基建立信心。由於每次只新增一層，任何失敗都指向剛接上的介面。

難字與專業術語解說：
- test driver: 測試驅動程式（模擬上層呼叫者，主動餵入參數並檢查回傳）
- leaf module: 葉節點模組（不再呼叫其他下層模組的最底層模組）
-->
---
<!-- header: '8.2 整合策略' -->

## 由下而上實戰範例：`RealPrimeChecker` → `Prime` 漸進組裝

<div class="card-deck">

> 先以 JUnit Driver 把底層葉節點 `RealPrimeChecker` 測穩，再透過建構子注入直接與 `Prime` 真實組裝——**零 Stub、零 Mock**！

<div class="two-columns">
<div class="card" data-marpit-fragment>

### 步驟 1：以 JUnit Driver 先把底層葉節點測穩
- `RealPrimeChecker` 為最底層葉節點，**零外部依賴**。
- JUnit `@Test` 方法即為 **Test Driver**，主動餵入參數驗證底層：
```java
@Test
void testRealIsPrimeDriver() {
    RealPrimeChecker checker = new RealPrimeChecker();
    assertTrue(checker.isPrime(2));
    assertFalse(checker.isPrime(10));
}
```
- 底層通過後，地基即可確保穩固可靠。

</div>
<div class="card" data-marpit-fragment>

### 步驟 2：底層通過後，向上與真實 `Prime` 組裝
- 透過 **Constructor DI** 注入已驗證之真實 `RealPrimeChecker`：
```java
@Test
void testBottomUpPrimeIntegration() {
    Prime prime = new Prime(new RealPrimeChecker());
    assertArrayEquals(new int[]{2, 3, 5, 7},
                      prime.allPrime(10));
}
```
- **由下而上優勢**：免手寫拋棄式 Stub；一旦失敗可立刻定位於 `Prime` 與 `PrimeChecker` 之介面契約。

</div>
</div>
</div>

<!--
在這個取自 SQA 第 7 章的質數實戰案例中，`RealPrimeChecker` 是零依賴的純葉節點。我們先以 JUnit `@Test` 作為 Test Driver 驗證底層，確認無誤後直接將真實的 `RealPrimeChecker` 注入 `Prime` 建構子完成由下而上組裝。
-->
---
<!-- header: '8.2 整合策略' -->

## 由上而下整合：從頂層出發，搭配 Stub

<div class="card-deck">

> 從系統相依樹的**最頂層主控或 UI 模組**出發，在底層尚未開發完成前先以**測試樁 (Test Stub)** 回傳固定假資料，再**逐層向下替換為真實模組**直到合龍。

<div class="split55">
<div class="left">

- **測試樁 (Stub)：** 只求介面簽章吻合的極簡替身，回傳**固定假資料**，讓上層流程能在底層完成前提早驗證與展示。
- **五步驟推進：** 先以 `b, c, d` Stubs 測頂層 `A`，再換上真實 `B, C, D` 並為底層寫 `e, f, g` Stubs，逐層替換為真實模組。
- **優點：** 高階流程與使用者介面可以**提早**展示確認。
- **缺點：** 好的 Stub **比 Driver 難寫**；只為少數輸入寫死的 Stub，一旦呼叫端擴大輸入就會失靈。

</div>
<div class="right">

<img src="../../img/ch07/Sye8GJrVT.png" alt="由上而下整合" />

</div>
</div>
</div>

<!--
由上而下整合以 Stub 的撰寫成本，換取對架構與使用者可見行為的早期回饋。典型陷阱是過度簡化的 Stub 掩蓋了真實行為。

難字與專業術語解說：
- test stub: 測試樁（以固定回傳值頂替尚未完成的被呼叫模組）
-->
---
<!-- header: '8.2 整合策略' -->

## 由上而下實戰範例：質數列印三模組與手寫 Stub

<div class="card-deck">

> 平行開發 `display() → Prime.allPrime() → PrimeChecker.isPrime()`：先以 **Stub** 驗證高層流程，待底層完成後再逐層替換！

<div class="two-columns">
<div class="card" data-marpit-fragment>

### 階段 1：先以 Stub 驗證頂層 `display()`
- `allPrime()` 尚未實作時，先寫極簡 **Stub** 固定回傳假陣列，驗證輸出格式：
```java
// Stub 假程式：不寫演算法，只回傳固定假陣列
int[] allPrime(int n) {
    return new int[]{2, 3, 5, 7};
}
```
- **階段 3（最終合龍）：** 待 `RealPrimeChecker` 完工後，將底層 Stub 替換為真實實作，完成全系統真實整合！

</div>
<div class="card" data-marpit-fragment>

### 階段 2：真實 `Prime` + 底層手寫 `MockPrimeChecker`
- 換上真實 `Prime`，並為底層 `PrimeChecker` 手寫極簡 **Stub**：
```java
class MockPrimeChecker implements PrimeChecker {
    public boolean isPrime(int n) {
        return (n == 2 || n == 3 || n == 5); // 硬編碼
    }
}
@Test void testTopDownWithStub() {
    Prime prime = new Prime(new MockPrimeChecker());
    assertArrayEquals(new int[]{2, 3, 5}, prime.allPrime(5));
}
```
- **暴露限制：** 一旦改測 `allPrime(10)`，因 Stub 漏寫了 `7` 而立刻失靈！

</div>
</div>
</div>

<!--
這個質數列印三模組的由上而下推演，具體展現了為何「設計 Stub 比設計 Driver 困難」：`MockPrimeChecker` 只硬編碼了 2、3、5，當上層改測 `allPrime(10)` 時就會因漏掉 7 而失靈。
-->
---
<!-- header: '8.2 整合策略' -->

## 四大整合策略對照

> 撰寫 **Stub** 比撰寫 **Driver** 更困難。**三明治整合**兼採兩者：UI 層由上而下、地基由下而上，於中間服務層會師。

| 比較維度 | 大爆炸 | 由上而下 | 由下而上 | 三明治 |
| :--- | :--- | :--- | :--- | :--- |
| **推進方向** | 一次全接 | 由上往下 | 由下往上 | 兩端並進，中間會師 |
| **輔助程式** | 無 | **Stub**（較難） | **Driver**（較易） | 上層 Stub、下層 Driver |
| **優勢** | 無需輔助碼 | **提早驗證 UI 與流程** | **地基穩固、易定位缺陷** | 兼顧早期流程與穩固核心 |
| **風險** | **缺陷無法隔離** | Stub 簡化複雜狀態 | **頂層流程最後才驗證** | 需協調雙軌時程 |
| **適用** | 僅限玩具專案 | 需求不穩、UI 優先 | 核心演算法與資料穩定 | 大型團隊、平行開發 |

<!--
大爆炸整合看似零成本，實際上是除錯時間最昂貴的做法。業界實務常偏好三明治整合，因為它允許團隊平行作業，同時兼顧早期展示與穩固地基。

難字與專業術語解說：
- big-bang integration: 大霹靂整合（所有模組完成後一次性全部組裝）
- sandwich integration: 三明治整合（上下夾擊於中間層會師的混合策略）
-->
---
<!-- header: '8.2 整合策略' -->

## 互動視覺化實驗室：四大整合策略演進模擬器（Driver vs. Stub）

<div class="int-interactive-stage" id="int-strat-lab">
<div class="shrink-toolbar">
  <div class="shrink-toolbar-group">
    <button type="button" class="shrink-btn is-active" data-int-mode="bu">1. 由下而上 (Bottom-Up)</button>
    <button type="button" class="shrink-btn" data-int-mode="td">2. 由上而下 (Top-Down)</button>
    <button type="button" class="shrink-btn" data-int-mode="sw">3. 三明治 (Sandwich)</button>
    <button type="button" class="shrink-btn" data-int-mode="bb">4. 大爆炸 (Big-Bang)</button>
  </div>
  <div class="shrink-toolbar-group">
    <button type="button" class="shrink-btn is-primary" id="int-next-btn">推進下一步 ▶</button>
    <button type="button" class="shrink-btn" id="int-reset-btn">↺ 重設</button>
  </div>
</div>

<div class="int-grid">
  <div class="shrink-panel">
    <div class="shrink-panel-title">
      <span>模組相依樹（7 個純 Java 模組）</span>
      <span class="shrink-badge" id="int-step-badge">步驟 1 / 3</span>
    </div>
    <div class="int-svg-wrap">
      <svg viewBox="0 0 540 270" xmlns="http://www.w3.org/2000/svg">
        <g stroke="#94a3b8" stroke-width="2" fill="none">
          <line x1="270" y1="54" x2="115" y2="112"/>
          <line x1="270" y1="54" x2="270" y2="112"/>
          <line x1="270" y1="54" x2="425" y2="112"/>
          <line x1="115" y1="158" x2="85" y2="210"/>
          <line x1="115" y1="158" x2="215" y2="210"/>
          <line x1="425" y1="158" x2="425" y2="210"/>
        </g>
        <g class="int-node st-pending" id="int-node-A" transform="translate(195,12)">
          <rect width="150" height="42" rx="8"/><text x="75" y="18" text-anchor="middle" font-size="12" font-weight="800" fill="#0f172a">A: PrimeApp</text><text x="75" y="34" text-anchor="middle" font-size="10.5" fill="#475569" class="node-role">頂層主控</text>
        </g>
        <g class="int-node st-driver" id="int-node-B" transform="translate(45,112)">
          <rect width="140" height="46" rx="8"/><text x="70" y="20" text-anchor="middle" font-size="12" font-weight="800" fill="#0f172a">B: PrimeService</text><text x="70" y="36" text-anchor="middle" font-size="10.5" fill="#475569" class="node-role">Driver b</text>
        </g>
        <g class="int-node st-pending" id="int-node-C" transform="translate(205,112)">
          <rect width="130" height="46" rx="8"/><text x="65" y="20" text-anchor="middle" font-size="12" font-weight="800" fill="#0f172a">C: Formatter</text><text x="65" y="36" text-anchor="middle" font-size="10.5" fill="#475569" class="node-role">輸出格式化</text>
        </g>
        <g class="int-node st-driver" id="int-node-D" transform="translate(355,112)">
          <rect width="140" height="46" rx="8"/><text x="70" y="20" text-anchor="middle" font-size="12" font-weight="800" fill="#0f172a">D: AuditLogger</text><text x="70" y="36" text-anchor="middle" font-size="10.5" fill="#475569" class="node-role">Driver d</text>
        </g>
        <g class="int-node st-real" id="int-node-E" transform="translate(15,210)">
          <rect width="140" height="46" rx="8"/><text x="70" y="20" text-anchor="middle" font-size="10.8" font-weight="800" fill="#0f172a">E: RealPrimeChecker</text><text x="70" y="36" text-anchor="middle" font-size="10.5" fill="#15803d" class="node-role">真實模組 [OK]</text>
        </g>
        <g class="int-node st-real" id="int-node-F" transform="translate(175,210)">
          <rect width="140" height="46" rx="8"/><text x="70" y="20" text-anchor="middle" font-size="12" font-weight="800" fill="#0f172a">F: RangeValidator</text><text x="70" y="36" text-anchor="middle" font-size="10.5" fill="#15803d" class="node-role">真實模組 [OK]</text>
        </g>
        <g class="int-node st-real" id="int-node-G" transform="translate(355,210)">
          <rect width="140" height="46" rx="8"/><text x="70" y="20" text-anchor="middle" font-size="12" font-weight="800" fill="#0f172a">G: FileWriter</text><text x="70" y="36" text-anchor="middle" font-size="10.5" fill="#15803d" class="node-role">真實模組 [OK]</text>
        </g>
      </svg>
    </div>
    <div class="int-legend">
      <span class="int-legend-pill"><span class="int-dot" style="background:#dcfce7;border:1.5px solid #16a34a;"></span>真實模組 (已測)</span>
      <span class="int-legend-pill"><span class="int-dot" style="background:#ffedd5;border:1.5px solid #ea580c;"></span>Test Driver</span>
      <span class="int-legend-pill"><span class="int-dot" style="background:#f3e8ff;border:1.5px solid #9333ea;"></span>Test Stub</span>
      <span class="int-legend-pill"><span class="int-dot" style="background:#f1f5f9;border:1.5px solid #94a3b8;"></span>待整合</span>
    </div>
  </div>

  <div class="shrink-panel">
    <div class="shrink-panel-title">
      <span id="int-mode-title">由下而上 (Bottom-Up)</span>
      <span style="font-size:11px;color:#64748b;font-weight:700;" id="int-proto-tag">原型可見度：晚</span>
    </div>
    <div class="int-kpi-triple">
      <div class="shrink-kpi"><div class="k-lbl">使用 Drivers</div><div class="k-val" id="int-kpi-drv" style="color:#ea580c;">2</div></div>
      <div class="shrink-kpi"><div class="k-lbl">使用 Stubs</div><div class="k-val" id="int-kpi-stb" style="color:#9333ea;">0</div></div>
      <div class="shrink-kpi"><div class="k-lbl">已驗證真實模組</div><div class="k-val" id="int-kpi-real" style="color:#16a34a;">3 / 7</div></div>
    </div>
    <div class="alt-mnemonic-box" id="int-step-desc" style="font-size:12.5px;line-height:1.48;">
      <strong>步驟 1：先測最底層葉節點 (E, F, G)</strong><br/>
      撰寫 JUnit Test Drivers 取代 B、D，直接驗證最底層演算法與 I/O。優點是零 Stubs、底層錯誤立刻暴露！
    </div>
    <div class="shrink-banner" id="int-step-banner">點擊「推進下一步 ▶」觀察各層真實模組如何逐步取代 Driver 或 Stub！</div>
  </div>
</div>
</div>

<!--
這座互動視覺化實驗室讓學生在 7 個模組的 PrimeApp 相依樹上，一步步切換並體驗由下而上、由上而下、三明治與大爆炸四大整合策略，即時追蹤 Driver、Stub 與已驗證真實模組的數量消長。
-->
---
<!-- header: '8.2 整合策略' -->
<!-- id: ase-ch08-ccq1 -->

## 概念核對問答 (CCQ 1)：選擇整合策略

<div class="ccq-columns">
<div class="ccq-text">

某自駕系統團隊的底層感測器硬體脆弱且容易過熱，頂層則是決策演算法。此階段最合理的整合策略為何？

- **A.** 採用大爆炸整合，待全部組裝後直接上路測試。
- **B.** 採用由下而上整合，長時間讀取真實感測器匯流排。
- **C.** 採用由上而下整合，以 Stub 模擬雷達資料驗證演算法。
- **D.** 不做整合測試，因為感測器模組單元測試已覆蓋。

</div>
</div>

<!--
請思考哪一端風險高、昂貴或尚不可用，哪一端已可安全演練。

難字與專業術語解說：
- sensor bus: 感測器匯流排（感測器與控制單元之間傳輸資料的通道）
-->
---
<!-- header: '8.2 整合策略' -->

## 概念核對問答 (CCQ 1)：解答與解析

- **正確答案：C**
- **解析：**
  - 脆弱硬體在非必要時不應被操作，因此以 **Stub** 餵入模擬的雷達與光達資料給決策層，既安全又能及早驗證控制與路徑規劃。
  - **A** 無法隔離缺陷；**B** 可能損毀硬體；**D** 會漏掉只出現在介面的協定與時序錯誤。

<!--
搭配 Stub 的由上而下整合，能保護稀少或脆弱的資源，同時仍驗證最有價值的邏輯。

難字與專業術語解說：
- fault isolation: 缺陷隔離（快速定位缺陷來源的能力）
-->
---
<!-- _class: lead -->
<!-- header: '8.3 測試替身與整合測試最佳實務' -->

# **8.3 測試替身與整合測試最佳實務**

> 「只隔離你無法控制的部分，透過契約驗證行為，並讓整合測試快到每次 Commit 都能執行。」

<!--
測試替身把 Driver 與 Stub 的概念一般化為五種精確角色。善用能讓測試快速且具確定性；濫用則會掩蓋真實缺陷。

難字與專業術語解說：
- test double: 測試替身（取代真實相依物件的模擬物件，借自電影替身）
-->
---
<!-- header: '8.3 測試替身與整合測試最佳實務' -->

## 五大測試替身 (Meszaros)

<div class="card-deck">

> 在 JUnit 5 中，**`@Test` 方法就是 Driver**；用來隔離相依的替代品統稱為**測試替身 (Test Double)**。

<div class="two-columns">
<div class="card" data-marpit-fragment>

### 五種角色
1. **Dummy：** 僅湊必填參數，從未被使用。
2. **Stub：** 回傳**固定罐頭答案**（間接輸入）。
3. **Spy：** 包裝**真實物件**並記錄呼叫。
4. **Mock：** 驗證**互動行為**（次數、參數）。
5. **Fake：** **可運作的簡化版**實作，如記憶體內資料庫。

</div>
<div class="card" data-marpit-fragment>

### 速查表
| 替身 | 口訣 | 驗證焦點 |
| :--- | :--- | :---: |
| **Dummy** | 佔位木頭 | 無 |
| **Stub** | 錄音機 | **狀態** |
| **Spy** | 監視器 | 狀態＋行為 |
| **Mock** | 嚴格教官 | **行為** |
| **Fake** | 輕量替代品 | **狀態** |

</div>
</div>
</div>

<!--
狀態驗證是斷言回傳值或物件最終狀態；行為驗證是斷言受測系統是否依預期呼叫其協作者。Stub 與 Fake 支援前者，Mock 支援後者，Spy 則兩者皆可。

難字與專業術語解說：
- state verification: 狀態驗證（檢查回傳值或最終狀態）
- behavior verification: 行為驗證（檢查是否依預期呼叫協作者）
-->
---
<!-- header: '8.3 測試替身與整合測試最佳實務' -->

## 為什麼需要測試替身？以股票市值計算 (`MarketTest`) 為例

<div class="card-deck">

> 若 `Market.getMarketValue()` 直接連線證交所 API，早上測台積電 `1035` 元通過，下午漲到 `1050` 元就會失準——因此須用 **Stub 隔離外部 `StockService`**，同時讓 `Stock` 保持**真實物件**！

<div class="split55">
<div class="left">

![Market UML 類別圖](../../img/ch08/market_uml.svg)

</div>
<div class="right">

<div class="card" style="padding: 12px 16px; font-size: 0.85em;">

### 關鍵隔離模式 (`MarketTest`)
```java
// 1. 隔離外部股價 API：建立 StockService 替身
StockService svc = mock(StockService.class);
market.setStockService(svc);
// 2. 純資料實體直接 new 真實物件（不 Mock！）
Stock tsmc = new Stock("2330", "TSMC", 10);
Stock etf  = new Stock("0050", "0050", 100);
market.setStocks(List.of(tsmc, etf));
// 3. 佈樁凍結股價：徹底消除不確定性與網路依賴
when(svc.getPrice(tsmc)).thenReturn(1035.0);
when(svc.getPrice(etf)).thenReturn(195.0);
// 4. 斷言總市值：1035*10 + 195*100 = 29,850.0
assertEquals(29850.0, market.getMarketValue());
```
- **黃金分界：** 外部網路依賴（`StockService`）用 **Mock/Stub**；純資料實體（`Stock`、`List`）用**真實物件**！

</div>

</div>
</div>
</div>

<!--
這張取自 SQA 第 7 章的 UML 類別圖與隔離範例清楚展現測試替身的黃金分界：`Market`（SUT）依賴外部 `StockService` 介面（以 Mockito 佈樁凍結即時股價），同時持有 `1..*` 個 `Stock` 純資料實體（直接 new 真實物件）。
-->
---
<!-- header: '8.3 測試替身與整合測試最佳實務' -->

## 何時該 Mock，何時不該

<div class="card-deck">

> 測試**可觀察的行為**，而非內部實作。過度 Mock 會讓測試變成重構的絆腳石。

<div class="two-columns">
<div class="card" data-marpit-fragment>

### 適合隔離
- 外部或第三方服務：金流閘道、股價 API、簡訊。
- 緩慢或共享資源：遠端資料庫、檔案系統。
- 尚未開發完成的模組。
- **非確定性來源：** 系統時鐘與亂數。

### 不要 Mock
- 純領域邏輯與演算法。
- 值物件與實體。
- 標準集合，如 `List`、`Map`。

</div>
<div class="card" data-marpit-fragment>

### 脆化測試與過度 Mock
- **脆化測試：** 無害的重構（迴圈改寫為 Stream）使許多測試轉紅，但公開行為其實沒變。
- **三大反模式：**
  1. **萬物皆 Mock：** 測試只是把正式程式碼重抄一遍。
  2. **過度驗證內部：** 綁死私有步驟的呼叫次數。
  3. **Mock 契約漂移：** 假綠燈；Mock 務必搭配真實整合測試。

</div>
</div>
</div>

<!--
實用規則是只替換你無法控制的邊界，例如網路、時間與亂數。團隊自己擁有的一切，至少應在一個整合測試中真實組裝。

難字與專業術語解說：
- brittle test: 脆化測試（綁定內部實作，重構即大量失敗的測試）
- non-deterministic: 非確定性（相同輸入可能產生不同結果）
-->
---
<!-- header: '8.3 測試替身與整合測試最佳實務' -->

## Mockito 速覽

> Mockito 在執行期動態產生替身，免去手寫 Stub 類別。此處重觀念；語法留待實習課學習。

| 能力 | 典型 API | 用途 |
| :--- | :--- | :--- |
| **建立替身** | `mock(Type)` / `@Mock` | 空殼；未佈樁的呼叫回傳 `0`、`false`、`null` |
| **包裝真實物件** | `spy(obj)` / `@Spy` | 除非覆寫特定方法，否則執行真實程式碼 |
| **自動組裝** | `@InjectMocks` | 建立受測物件並注入替身 |
| **設定回應** | `when(...).thenReturn(...)` | 固定回傳值，或以 `thenThrow` 模擬故障 |
| **驗證互動** | `verify(mock, times(n))` | 檢查呼叫次數、`never()`、`atLeastOnce()` |

<!--
課堂上討論的範例是股票投資組合估值：外部報價服務被 Stub 以使總市值具確定性，而股票實體仍是真實物件。這個單一範例就展示了整條規則：隔離邊界、讓領域保持真實。

難字與專業術語解說：
- partial mock: 局部模擬（包裝真實物件，只覆寫指定方法）
- stubbing: 佈樁（為替身設定預先指定的回應）
-->
---
<!-- header: '8.3 測試替身與整合測試最佳實務' -->

## 整合測試實務：金字塔、窄／寬整合與 CI 分層

<div class="card-deck">

> 把**邏輯組合**留在單元測試；把**模組接縫與外部邊界**交給整合測試。

<div class="two-columns">
<div class="card" data-marpit-fragment>

### 測試金字塔與兩種範圍
- **單元（約 70%）：** 快速，但抓不到契約失配。
- **整合（約 20%）：** 投資報酬率最高。
- **端到端（約 10%）：** 擬真但緩慢昂貴。
- **窄整合：** 每次只驗一組相鄰模組或單一邊界，其餘以替身隔離；快速穩定，**每次 Commit** 都跑。
- **寬整合：** 串接多個真實子系統；擬真度高，**發佈前**執行。

</div>
<div class="card" data-marpit-fragment>

### CI 分層與反模式
- **本機／Pre-commit（數秒）：** 單元＋窄整合。
- **Pull Request（1～5 分鐘）：** 真實跨模組組裝、邊界與例外。
- **夜間／發佈前：** 寬整合與驗收。
- **避免：** 過度 Mock、共享可變狀態、只測快樂路徑、硬編碼 sleep，以及冰淇淋筒（所有檢查都塞進慢速端對端測試）。

</div>
</div>
</div>

<!--
Martin Fowler 對窄整合與寬整合的區分有助於排程：窄測試給出快速而具體的回饋；寬測試對組裝後的整體提供信心。獨立的測試、可控制的時鐘與風險驅動的順序，能讓測試套件值得信賴。

難字與專業術語解說：
- ice-cream cone anti-pattern: 冰淇淋筒反模式（測試金字塔倒置，過度依賴慢速端對端測試）
- flaky test: 不穩定測試（結果時過時不過的測試）
-->
---
<!-- header: '8.3 測試替身與整合測試最佳實務' -->
<!-- id: ase-ch08-ccq2 -->

## 概念核對問答 (CCQ 2)：過度 Mock

<div class="ccq-columns">
<div class="ccq-text">

審查者建議開發者在結帳測試中不要把稅額計算器、折扣引擎與訂單實體全部 Mock。下列何者**不是**過度 Mock 的缺點？

- **A.** 重構輔助方法時，測試意外失敗（脆化測試）。
- **B.** 測試只是把正式邏輯用 Mockito 語法重抄一遍。
- **C.** 掩蓋真實相依物件的契約變動，產生假綠燈。
- **D.** 測試能自動啟動真實資料庫鎖定機制並抓出死結。

</div>
</div>

<!--
請思考哪個選項描述的是純記憶體替身實際上做得到的事。

難字與專業術語解說：
- deadlock: 死結（多個執行緒互相等待對方釋放資源）
-->
---
<!-- header: '8.3 測試替身與整合測試最佳實務' -->

## 概念核對問答 (CCQ 2)：解答與解析

- **正確答案：D**
- **解析：**
  - Mock 只是純記憶體空殼，**沒有真實的鎖定與交易隔離**，不可能測出資料庫死結；這正是過度 Mock 的盲區，而不是優點。
  - **A、B、C** 皆為典型危害：脆化測試、重抄正式碼、假綠燈。

<!--
並行與交易缺陷需要真實基礎設施，這也是寬整合測試依然必要的原因。

難字與專業術語解說：
- transaction isolation: 交易隔離（資料庫避免並行交易互相干擾的機制）
-->
---
<!-- _class: lead -->
<!-- header: '8.4 系統測試全景' -->

# **8.4 系統測試全景**

> 「系統測試將軟硬體完整組裝後，以真實使用者或維運者的視角評判產品：流程走得通嗎？在壓力、攻擊與故障下撐得住嗎？」

<!--
系統測試是第一個在真實環境中把產品視為黑箱的測試層級。

難字與專業術語解說：
- end-to-end: 端到端（涵蓋從使用者操作到後端結果的完整流程）
-->
---
<!-- header: '8.4 系統測試全景' -->

## 功能性 vs. 非功能性系統測試

<div class="card-deck">

> 系統測試對應 V 模型的高階需求，分為兩軸：**功能性（做對的事）**與**非功能性（做得夠好夠穩）**。

<div class="split55">
<div class="left">

- **功能軸：**
  - **使用案例流程：** 端到端的基本流與替代流。
  - **BDD 與 Web E2E：** 可執行規格與瀏覽器自動化。
- **非功能軸：**
  - **可用性：** 易懂、高效、容錯。
  - **效能：** 負載下的速度與容量。
  - **相容、安全、回復：** 到處能跑、抵禦攻擊、故障自癒。
- **驗收測試：** 客戶簽收（8.6）。

</div>
<div class="right">

![系統測試全景圖](../../img/ch08/system_testing_panorama.svg)

</div>
</div>
</div>

<!--
局部綠燈不保證系統可用。Session 遺失、狀態不一致或跨頁導覽斷裂，只有在整段旅程（登入、搜尋、購物車、付款、確認信）一起演練時才會浮現。

難字與專業術語解說：
- functional requirement: 功能需求（系統應該做什麼）
- non-functional requirement: 非功能需求（系統做得多好，如效能、安全）
-->
---
<!-- header: '8.4 系統測試全景' -->

## 使用案例與流程：衍生系統測試情境

<div class="card-deck">

> **使用案例**描述**參與者**與**系統**為達成目標的對話腳本；每一條不同流程至少衍生一個系統測試情境。

<div class="content-columns">
<div class="content-text">

- **基本流 (BF)：** 最順利的成功路徑。
- **替代流 (AF)：** 例外與分支，如書已被借走、超額、密碼錯誤三次、逾時未取鈔。
- **情境**由流程組合而成：`BF`、`BF + AF1`、`BF + AF2` 與多重分支組合。
- **常見迷思：** 使用案例是在需求階段撰寫，而非整合測試後；只測基本流**或**只測替代流都不夠。

</div>
<div class="content-figure">

![使用案例流程](../../img/ch08/use_case_flows.svg)

</div>
</div>
</div>

<!--
因為使用案例在需求分析階段撰寫，它既是開發的輸入，也是系統測試情境的來源。完整覆蓋必須包含基本流與每一條替代流。

難字與專業術語解說：
- actor: 參與者（與系統互動的使用者或外部系統）
- scenario: 情境（由基本流與替代流組合出的一條完整路徑）
-->
---
<!-- header: '8.4 系統測試全景' -->

## BDD 與 Web 端到端測試概觀

<div class="card-deck">

> **行為驅動開發 (BDD)** 讓產品負責人、開發者與測試者以具體範例對齊共識，這些範例可進一步成為自動化的驗收或端到端測試。

<div class="two-columns">
<div class="card" data-marpit-fragment>

### BDD 精要
- **三劍客：** PO（價值）、Dev（可行性）、QA（邊界例外）在寫程式**之前**共同議定範例。
- 以 Given-When-Then 做**範例化規格**，並成為**活文件**。
- **TDD 問**「東西做對了嗎？」；**BDD 問**「做對的東西了嗎？」

</div>
<div class="card" data-marpit-fragment>

### Web E2E 原則
- 優先**穩健定位器**（id、test id、role）與**顯式等待**；避免固定 sleep。
- 以 **Page Object** 封裝頁面。
- UI 端到端只留給**核心旅程**；細節下推至單元與 API 層。
- 工具由錄製回放，演進到腳本驅動（Selenium、Playwright），再到結合視覺與 DOM 的 AI 代理人。

</div>
</div>
</div>

<!--
本章刻意停留在原則層次。關鍵的工程洞察是：不穩定的端到端測試通常來自脆弱的定位器、時序假設與受污染的測試資料，而不單是工具本身。

難字與專業術語解說：
- living documentation: 活文件（可執行、隨系統變動即時驗證的規格）
- Page Object Model: 頁面物件模型（將頁面操作封裝以降低腳本維護成本）
-->
---
<!-- _class: lead -->
<!-- header: '8.5 非功能性系統測試' -->

# **8.5 非功能性系統測試**

> 「功能正確只是入場券。真實系統還必須好學、夠快、可移植、夠安全，而且能自我修復。」

<!--
非功能品質往往決定使用者是否繼續使用產品。本節以概念層次概覽五個品質面向。

難字與專業術語解說：
- quality attribute: 品質屬性（效能、安全、可用性等系統特性）
-->
---
<!-- header: '8.5 非功能性系統測試' -->

## 可用性測試：好學、高效、不易出錯？

<div class="card-deck">

> 雅各布定律：使用者大部分時間都在使用**別人**的產品，因此期待你的產品行為與之相仿。

<div class="split55">
<div class="left">

- **Nielsen 十大啟發原則**（概覽）：系統狀態可見度、符合真實世界、使用者控制與自由、一致性、防錯、辨識取代記憶、彈性與效率、簡約設計、協助修復錯誤、說明文件。
- **三種評估方法：**
  1. **啟發式評估：** 3～5 位專家依原則檢視。
  2. **走道測試：** 5～6 位非專案人員放聲思考；約 **5 位**即可揪出多數嚴重問題。
  3. **A/B 測試：** 線上隨機分流，以點擊率與轉換率判定。

</div>
<div class="right">

![A/B 測試流程](../../img/ch08/ab_testing_flow.svg)

</div>
</div>
</div>

<!--
可用性測試補足功能檢查：功能正常但使用者看不懂，對使用者而言仍是失敗。十大原則當作檢核清單使用，三種方法在成本與證據強度上各有不同。

難字與專業術語解說：
- heuristic evaluation: 啟發式評估（專家依經驗法則檢視介面）
- think aloud: 放聲思考（受測者邊操作邊說出想法）
-->
---
<!-- header: '8.5 非功能性系統測試' -->

## 效能測試：負載、壓力、突波與浸泡

<div class="card-deck">

> 效能測試回答：**多快、多少人、在哪裡崩潰？**

<div class="two-columns">
<div class="card" data-marpit-fragment>

### 四種測試與核心名詞
- **負載：** 預期目標負載符合 SLA。
- **壓力：** 超越設計負荷，找出**極限**與失效行為。
- **突波：** 瞬間極端洪峰（搶票、雙 11 零點）。
- **浸泡（耐久）：** 常態負載跑 24～72 小時，找記憶體洩漏。
- **名詞：** 回應時間、延遲、**吞吐量**（每秒請求數）、延展性（垂直 vs. 水平）。

</div>
<div class="card" data-marpit-fragment>

### 方法與黃金指標
- **建立使用輪廓**（如瀏覽 70%、搜尋 20%、結帳 10%）並加入**思考時間**；暖身、持壓、冷卻。
- **看 P95 / P99 延遲**，而非平均值。
- **飽和點：** 吞吐量持平而延遲陡升。
- **追蹤錯誤率**，並與 CPU、GC、資料庫等待交叉比對。
- 壓測要**搭配監控**；在 CI 設定門檻（如 k6、JMeter）。

</div>
</div>
</div>

<!--
效能測試昂貴，是因為它需要最終版本、擬真資料、接近正式環境的環境，以及跨角色專業。尾端百分位數揭露最倒楣使用者的體驗，而平均值會將其掩蓋。

難字與專業術語解說：
- saturation point: 飽和點（再加壓吞吐量也不再成長、延遲急遽上升的拐點）
- think time: 思考時間（模擬真實使用者操作之間的停頓）
-->
---
<!-- header: '8.5 非功能性系統測試' -->

## 相容性、安全性與回復性：另外三道防線

<div class="card-deck">

> 將它們視為 **CI/CD 的品質閘門**，而非上線前的人工趕工。

<div class="split55">
<div class="left">

- **相容性（到處能跑）：** 作業系統、瀏覽器引擎、裝置、資料庫與 API 版本矩陣；依真實流量挑選前幾大瀏覽器與裝置組合。
- **安全性（抵禦攻擊）：** 以攻擊者思維；**OWASP Top 10**（失效存取控制、注入、含漏洞元件）；永不信任輸入；**SAST、DAST、SCA** 與 Fuzzing 左移；高 CVSS 阻斷發布。
- **回復性（壞了能自癒）：** **RPO** 為可容忍資料遺失，**RTO** 為可容忍停機，且 **MTTR ≤ RTO**；以 Failover 與**混沌工程**演練。

</div>
<div class="right">

![非功能品質盾牌](../../img/ch08/nfr_shield_overview.svg)

</div>
</div>
</div>

<!--
相容性、安全性與回復性以不同技術驗證，卻共享同一種哲學：自動化並持續執行。從未還原過的備份，不算備份。

難字與專業術語解說：
- RPO (Recovery Point Objective): 復原點目標（可容忍的最大資料遺失窗口）
- RTO (Recovery Time Objective): 復原時間目標（可容忍的最大停機時間）
- SCA: 軟體組成分析（掃描第三方套件的已知漏洞）
-->
---
<!-- header: '8.5 非功能性系統測試' -->
<!-- id: ase-ch08-ccq3 -->

## 概念核對問答 (CCQ 3)：回復性指標

<div class="ccq-columns">
<div class="ccq-text">

某銀行災難復原規格書規定：「機房斷電後，備援機房必須在 **3 分鐘內**恢復轉帳服務，且**已確認交易不得遺失任何一筆**。」這兩項要求依序對應哪兩個指標？

- **A.** MTBF = 3 分鐘，MTTR = 0 秒。
- **B.** RPO = 3 分鐘，RTO = 0 秒。
- **C.** RTO = 3 分鐘，RPO = 0 秒。
- **D.** MTTR = 3 分鐘，MTBF = 0 秒。

</div>
</div>

<!--
一個指標看向過去（資料），另一個看向未來（停機）。

難字與專業術語解說：
- MTBF: 平均故障間隔時間（愈長代表愈穩定）
-->
---
<!-- header: '8.5 非功能性系統測試' -->

## 概念核對問答 (CCQ 3)：解答與解析

- **正確答案：C**
- **解析：**
  - **RTO** 限制**停機時間**：服務須在 3 分鐘內恢復。
  - **RPO** 限制**資料遺失**：0 秒代表已確認交易不得消失。
  - MTBF 衡量平均故障間隔、MTTR 衡量平均修復時間，兩者皆非復原目標。

<!--
RPO 從故障點回頭看最後一份安全的資料副本；RTO 從故障點往前看服務恢復的時刻。

難字與專業術語解說：
- MTTR: 平均修復時間（從故障到恢復的平均時間）
-->
---
<!-- _class: lead -->
<!-- header: '8.6 驗收測試' -->

# **8.6 驗收測試**

> 「系統測試證明團隊『把系統做對了』（驗證）；驗收測試則由客戶判斷『這是不是對的系統』（確認）。」

<!--
驗收測試是 V 模型頂端的商業交付關卡。目標不是再找更多 Bug，而是贏得客戶簽收的信心。

難字與專業術語解說：
- validation: 確認（確認做的是客戶真正需要的東西）
- verification: 驗證（確認系統依規格正確建構）
-->
---
<!-- header: '8.6 驗收測試' -->

## 驗收測試類型、準則與 Go / No-Go

<div class="card-deck">

> 事先約定**可量化的驗收準則**與 **Go / No-Go 門檻**，避免陷入無止境的「感覺怪怪的」爭執。

<div class="split55">
<div class="left">

- **四大類型：**
  1. **UAT：** 客戶或業務使用者執行真實情境。
  2. **OAT：** 維運驗證備份還原、監控、日誌與合規。
  3. **合約與法規：** SLA、個資與產業規範。
  4. **Alpha / Beta：** 內部受控使用，再到外部早期用戶（現代常採灰度發布）。
- **好的準則：** 可測試（Given-When-Then）、含非功能門檻、使用**擬真資料**。
- **Go / No-Go：** P0、P1 缺陷全數修復、UAT 與 OAT 皆簽核、回滾計畫與上線監控就緒。

</div>
<div class="right">

![驗收測試流程](../../img/ch08/acceptance_testing_flow.svg)

</div>
</div>
</div>

<!--
常見陷阱是在驗收階段臨時加需求（應轉入下一次變更請求）、由工程師代打使用者，以及缺乏缺陷嚴重度分級。使用脫敏的正式規模資料，可避免 10 筆資料過關、10 萬筆卻卡死。

難字與專業術語解說：
- UAT: 使用者驗收測試（由使用者以真實業務情境驗收）
- canary release: 金絲雀（灰度）發布（先對少量使用者釋出以降低風險）
-->
---
<!-- header: '第八章總結' -->

## 全景總結：系統與驗收測試矩陣

| 測試維度 | 核心問題 | 代表方法與指標 |
| :--- | :--- | :--- |
| **使用案例與流程** | 端到端旅程與分支是否順暢？ | 基本流＋替代流、情境矩陣 |
| **BDD 與 Web E2E** | 規格無歧義？UI 測試是否穩健？ | Given-When-Then、Page Object、顯式等待、契約測試 |
| **可用性** | 是否直覺、高效、容錯？ | Nielsen 原則、走道測試、A/B 測試 |
| **效能** | 在哪裡飽和？延遲是否可接受？ | 負載、壓力、突波、浸泡；吞吐量、P95 / P99 |
| **相容、安全、回復** | 到處能跑？抵禦攻擊？能自癒？ | 認證矩陣、OWASP 與 CVSS、RPO 與 RTO |
| **驗收** | 是否交付商業價值並可簽收？ | Alpha / Beta、UAT / OAT、Go / No-Go |

<!--
從系統測試（驗證）到驗收測試（確認），這些面向構成真實使用者接觸產品之前的完整防線。

難字與專業術語解說：
- CVSS: 通用弱點評分系統（量化漏洞嚴重度的標準）
-->
---
<!-- header: '第八章總結' -->

## 第 8 章總結：軟體測試 (二) 全景

<div class="card-deck">

> 從模組之間的接縫，到真實世界中的整個產品：**漸進整合、聰明隔離，再從使用者的角度評判系統**。

<div class="two-columns">
<div class="card" data-marpit-fragment>

### 整合測試 (8.1 - 8.3)
- **為何：** 單元全綠仍會因介面的**契約失配**而在整合時失敗。
- **如何：** 以**建構子依賴注入**設計；選擇**由下而上（Driver）**、**由上而下（Stub）**或**三明治**；避免大爆炸。
- **隔離：** 五大**測試替身**；Mock 邊界、讓領域保持真實；避免**脆化的過度 Mock**。
- **實務：** 金字塔、窄／寬整合、CI 分層。

</div>
<div class="card" data-marpit-fragment>

### 系統與驗收測試 (8.4 - 8.6)
- **功能性：** 使用案例的**基本流與替代流**、BDD、穩健的 Web E2E。
- **非功能性：** **可用性、效能（飽和點、P95）**、相容性、安全性（OWASP、SAST / DAST / SCA）、回復性（**RPO / RTO**）。
- **驗收：** **UAT / OAT**、Alpha / Beta、可量化準則與 **Go / No-Go**。

</div>
</div>
</div>

<!--
第 7 與第 8 章合起來涵蓋完整的測試金字塔：單元層級的黑箱與白箱技術、模組整合、整個系統的品質，以及客戶驗收。
-->

<script>
(function() {
  // =========================================================================
  // 0. Dynamic Outline Link Calibration & Fill-in-the-Blank Click-to-Reveal
  // =========================================================================
  function initOutlineLinksAndQuizBlanks() {
    const slideSections = document.querySelectorAll('section[id]');
    const sectionMap = {};
    slideSections.forEach(sec => {
      const h1 = sec.querySelector('h1');
      if (h1) {
        const m = (h1.textContent || '').trim().match(/^(\d+\.\d+)/);
        if (m && !sectionMap[m[1]]) {
          sectionMap[m[1]] = sec.id;
        }
      }
    });
    document.querySelectorAll('section.outline-slide a, section.outline a').forEach(a => {
      const m = (a.textContent || '').trim().match(/^(\d+\.\d+)/);
      if (m && sectionMap[m[1]]) {
        a.setAttribute('href', '#' + sectionMap[m[1]]);
      }
    });

    document.querySelectorAll('.quiz-blank[data-answer]').forEach(blank => {
      if (blank.dataset.quizBound) return;
      blank.dataset.quizBound = 'true';
      blank.style.cursor = 'pointer';
      blank.title = '點擊揭曉／隱藏答案';
      blank.addEventListener('click', function(e) {
        e.stopPropagation();
        const isRevealed = blank.classList.toggle('is-revealed');
        if (isRevealed) {
          blank.textContent = ' ' + blank.dataset.answer + ' ';
        } else {
          blank.textContent = '[ _________ ]';
        }
      });
    });
  }

  // =========================================================================
  // 1. Header Dropdown (Table of Contents / Outline)
  // =========================================================================
  function initHeaderDropdown() {
    const sections = [];
    const seenTitles = new Set();
    const slideSections = document.querySelectorAll('section[id]');
    
    slideSections.forEach(sec => {
      const header = sec.querySelector('header');
      if (!header) return;
      
      let title = header.textContent.trim();
      title = title.replace(/^[◄◀]\s*/, '').replace(/\s*[►▶]$/, '').trim();
      if (!title || seenTitles.has(title)) return;
      
      seenTitles.add(title);
      sections.push({
        id: sec.id,
        title: title
      });
    });

    if (sections.length === 0) return;

    const allTitles = sections.map(s => s.title).join('');
    const isEn = !/[\u4e00-\u9fa5]/.test(allTitles);
    const txtOutline = isEn ? '📑 Table of Contents' : '📑 章節目錄';
    const txtTitleTooltip = isEn ? 'Click to pin or hover to view outline' : '點擊固定或懸停查看章節目錄';
    const txtPrev = isEn ? 'Previous Section' : '上一章節';
    const txtNext = isEn ? 'Next Section' : '下一章節';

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
        if (!wasOpen) {
          wrapper.classList.add('is-open');
        }
      });
      
      const dropdown = document.createElement('div');
      dropdown.className = 'nav-dropdown';
      
      dropdown.addEventListener('click', function(e) {
        e.stopPropagation();
      });
      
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
      
      const links = header.querySelectorAll('a');
      let prevLink = null;
      let nextLink = null;
      
      links.forEach(a => {
        const txt = a.textContent.trim();
        if (txt === '◄' || txt === '◀') prevLink = a;
        if (txt === '►' || txt === '▶') nextLink = a;
      });
      
      let title = header.textContent.trim();
      title = title.replace(/^[◄◀]\s*/, '').replace(/\s*[►▶]$/, '').trim();
      if (!title) return;
      
      header.innerHTML = '';
      header.appendChild(createLangSwitchBtn(sec.id));
      if (prevLink) {
        prevLink.className = 'header-nav-arrow';
        prevLink.title = txtPrev;
        header.appendChild(prevLink);
        header.appendChild(document.createTextNode(' '));
      }
      
      const wrapper = createDropdownWrapper(title);
      header.appendChild(wrapper);
      
      if (nextLink) {
        header.appendChild(document.createTextNode(' '));
        nextLink.className = 'header-nav-arrow';
        nextLink.title = txtNext;
        header.appendChild(nextLink);
      }
    });

    // Auto-link and calibrate section items on the Outline slide (Slide 2)
    const secByNum = {};
    slideSections.forEach(sec => {
      const h1 = sec.querySelector("h1");
      if (h1) {
        const m = (h1.textContent || "").trim().match(/^(\d+\.\d+)\b/);
        if (m && !secByNum[m[1]]) secByNum[m[1]] = sec.id;
      }
    });
    sections.forEach(s => {
      const m = s.title.match(/^(\d+\.\d+)\b/);
      if (m && !secByNum[m[1]]) secByNum[m[1]] = s.id;
    });
    const outlineSlide = document.querySelector("section.outline-slide, section.outline, section[id=\"2\"]");
    if (outlineSlide) {
      outlineSlide.querySelectorAll("li").forEach(li => {
        const existingLink = li.querySelector(":scope > a, :scope > strong > a, :scope > b > a");
        if (existingLink) {
          const m = existingLink.textContent.trim().match(/^(\d+\.\d+)\b/);
          if (m && secByNum[m[1]]) {
            existingLink.setAttribute("href", "#" + secByNum[m[1]]);
          }
          return;
        }
        const bold = li.querySelector(":scope > b, :scope > strong");
        if (bold) {
          const m = bold.textContent.trim().match(/^(\d+\.\d+)\b/);
          if (m && secByNum[m[1]]) {
            const a = document.createElement("a");
            a.setAttribute("href", "#" + secByNum[m[1]]);
            bold.parentNode.insertBefore(a, bold);
            a.appendChild(bold);
          }
        }
      });
    }

  }

  // =========================================================================
  // 2. Number Quick Jump (<kbd>Num</kbd> + <kbd>Enter</kbd>)
  // =========================================================================
  function initNumberQuickJump() {
    let inputBuffer = '';
    let timer = null;
    let hud = null;

    const slideSections = document.querySelectorAll('section[id]');
    let hasZh = false;
    slideSections.forEach(s => {
      if (/[\u4e00-\u9fa5]/.test(s.textContent || '')) hasZh = true;
    });
    const isEn = !hasZh;

    function getOrCreateHud() {
      if (!hud) {
        hud = document.createElement('div');
        hud.id = 'slide-quick-jump-hud';
        hud.style.cssText = [
          'position: fixed',
          'bottom: 36px',
          'left: 50%',
          'transform: translateX(-50%)',
          'background: rgba(15, 23, 42, 0.94)',
          'color: #ffffff',
          'padding: 8px 18px',
          'border-radius: 28px',
          'font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, system-ui, sans-serif',
          'font-size: 14px',
          'font-weight: 500',
          'box-shadow: 0 16px 36px rgba(0, 0, 0, 0.35), 0 0 0 1px rgba(255, 255, 255, 0.15)',
          'backdrop-filter: blur(16px)',
          '-webkit-backdrop-filter: blur(16px)',
          'z-index: 999999',
          'display: none',
          'align-items: center',
          'gap: 8px',
          'pointer-events: none',
          'opacity: 0',
          'transition: opacity 0.15s ease, transform 0.15s ease'
        ].join(';');
        const targetParent = document.fullscreenElement || document.body;
        targetParent.appendChild(hud);
      }
      const parent = document.fullscreenElement || document.body;
      if (hud.parentElement !== parent) {
        parent.appendChild(hud);
      }
      return hud;
    }

    function getTotalSlides() {
      const secs = document.querySelectorAll('section[id]');
      return secs.length || 1;
    }

    function showHud() {
      const el = getOrCreateHud();
      const total = getTotalSlides();
      const label = isEn ? 'Go to slide:' : '跳至頁碼:';
      const enterHint = isEn ? 'Enter ↵' : 'Enter 確認 ↵';
      el.innerHTML = '<span>🧭 ' + label + '</span> ' +
        '<strong style="color: #38bdf8; font-size: 20px; font-weight: 700; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; letter-spacing: 1px;">' + inputBuffer + '</strong> ' +
        '<span style="opacity: 0.6; font-size: 13px;">/ ' + total + '</span> ' +
        '<span style="background: rgba(255,255,255,0.18); padding: 2px 7px; border-radius: 6px; font-size: 11px; margin-left: 2px; font-weight: 600;">' + enterHint + '</span>';
      el.style.display = 'flex';
      el.style.opacity = '1';

      if (timer) clearTimeout(timer);
      timer = setTimeout(clearInput, 2800);
    }

    function clearInput() {
      inputBuffer = '';
      if (timer) {
        clearTimeout(timer);
        timer = null;
      }
      if (hud) {
        hud.style.opacity = '0';
        setTimeout(() => {
          if (inputBuffer === '' && hud) hud.style.display = 'none';
        }, 150);
      }
    }

    function jumpToSlide(num) {
      const total = getTotalSlides();
      const target = Math.max(1, Math.min(num, total));
      const targetHash = '#' + target;
      
      const el = getOrCreateHud();
      const confirmedMsg = isEn ? ('✓ Slide ' + target) : ('✓ 第 ' + target + ' 頁');
      el.innerHTML = '<span style="color: #34d399; font-weight: 700; font-size: 15px;">' + confirmedMsg + '</span>';
      el.style.display = 'flex';
      el.style.opacity = '1';
      setTimeout(clearInput, 500);

      if (window.location.hash === targetHash) {
        window.dispatchEvent(new HashChangeEvent('hashchange'));
      } else {
        window.location.hash = targetHash;
      }
    }

    window.addEventListener('keydown', function(e) {
      const active = document.activeElement;
      if (active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA' || active.tagName === 'SELECT' || active.isContentEditable)) {
        return;
      }

      if (e.ctrlKey || e.altKey || e.metaKey) {
        return;
      }

      let digit = null;
      if (e.key >= '0' && e.key <= '9') {
        digit = e.key;
      } else if (/^(?:Digit|Numpad)([0-9])$/.test(e.key)) {
        digit = e.key.replace(/^(?:Digit|Numpad)/, '');
      } else if (/^(?:Digit|Numpad)([0-9])$/.test(e.code || '')) {
        digit = (e.code || '').replace(/^(?:Digit|Numpad)/, '');
      }

      if (digit !== null) {
        inputBuffer += digit;
        if (inputBuffer.length > 4) inputBuffer = inputBuffer.slice(-4);
        showHud();
        return;
      }

      if ((e.key === 'Backspace' || e.code === 'Backspace') && inputBuffer.length > 0) {
        e.preventDefault();
        e.stopPropagation();
        inputBuffer = inputBuffer.slice(0, -1);
        if (inputBuffer.length === 0) {
          clearInput();
        } else {
          showHud();
        }
        return;
      }

      if ((e.key === 'Escape' || e.code === 'Escape') && inputBuffer.length > 0) {
        e.preventDefault();
        e.stopPropagation();
        clearInput();
        return;
      }

      if ((e.key === 'Enter' || e.code === 'Enter' || e.code === 'NumpadEnter') && inputBuffer.length > 0) {
        e.preventDefault();
        e.stopPropagation();
        const targetPage = parseInt(inputBuffer, 10);
        if (!isNaN(targetPage)) {
          jumpToSlide(targetPage);
        } else {
          clearInput();
        }
      }
    }, true);
  }

  // =========================================================================
  // 3. Split73 / Split64 Image In-Place Hover Zoom
  // =========================================================================
  function initSplitImageHoverZoom() {
    function updateInPlaceScale(img) {
      const isSplit73 = !!img.closest("div.split73");
      const baseScale = isSplit73 ? 1.52 : 1.38;
      const h = img.offsetHeight || 360;
      const maxAllowedScale = Math.max(1.22, Math.min(baseScale, 640 / h));
      img.style.setProperty("--split-zoom-scale", maxAllowedScale.toFixed(2));
    }

    const targets = document.querySelectorAll("div.split73 img:not(.emoji), div.split64 img:not(.emoji)");
    targets.forEach(img => {
      if (img.dataset.splitZoomBound) return;
      img.dataset.splitZoomBound = "true";
      img.addEventListener("mouseenter", function() {
        updateInPlaceScale(img);
      });
    });

    // Auto-clamp hover zoom scale (--zoom-scale) for code blocks and card images (SQA style)
    function updateCodeAndCardZoomScale(el) {
      const sec = el.closest("section");
      if (!sec) return;
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      if (!w || !h) return;
      let x = 0, y = 0, cur = el;
      while (cur && cur !== sec && sec.contains(cur)) {
        x += cur.offsetLeft;
        y += cur.offsetTop;
        cur = cur.offsetParent;
      }
      const secW = sec.offsetWidth || 1280;
      const secH = sec.offsetHeight || 720;
      const padSide = 36;
      const padTop = 30;
      const isLeftOrigin = !!el.closest(":is(.two-columns, .two-columns-64, .two-columns-73, .three-columns) > .card:first-child, div.split64 > div.left, div.split73 > div.left");
      const availW = isLeftOrigin ? (secW - padSide - x) : ((x + w) - padSide);
      const tag = el.tagName ? el.tagName.toLowerCase() : "";
      const isCode = (tag === "pre" || tag === "marp-pre");
      const cy = y + h / 2;
      const availH = isCode ? ((y + h) - padTop) : (2 * Math.min(cy - padTop, (secH - 30) - cy));
      const cap = isCode ? 1.42 : 1.9;
      let maxS = Math.min(cap, availW / w, availH / h, (secH - 60) / h);
      if (maxS < 1.0) maxS = 1.0;
      el.style.setProperty("--zoom-scale", maxS.toFixed(3));
    }

    document.querySelectorAll(".card img:not(.emoji), div.content-figure img:not(.emoji), .card pre, .card marp-pre, div.split64 > div.left pre, div.split64 > div.left marp-pre, div.split73 > div.left pre, div.split73 > div.left marp-pre").forEach(el => {
      if (el.dataset.zoomBound) return;
      el.dataset.zoomBound = "true";
      el.addEventListener("mouseenter", function() { updateCodeAndCardZoomScale(el); });
      el.addEventListener("load", function() { updateCodeAndCardZoomScale(el); });
      updateCodeAndCardZoomScale(el);
    });

    const origBadges = document.querySelectorAll(".orig-ui-hover[data-orig-src]");
    origBadges.forEach(badge => {
      if (badge.dataset.origZoomBound) return;
      badge.dataset.origZoomBound = "true";
      badge.addEventListener("mouseenter", function() {
        const split = badge.closest("div.split64, div.split73");
        if (!split) return;
        const rightImg = split.querySelector("div.right img:not(.emoji)");
        if (!rightImg) return;
        if (!rightImg.dataset.annotatedSrc) {
          rightImg.dataset.annotatedSrc = rightImg.getAttribute("src");
        }
        rightImg.setAttribute("src", badge.dataset.origSrc);
        updateInPlaceScale(rightImg);
        rightImg.classList.add("is-inplace-zoomed");
      });
      badge.addEventListener("mouseleave", function() {
        const split = badge.closest("div.split64, div.split73");
        if (!split) return;
        const rightImg = split.querySelector("div.right img:not(.emoji)");
        if (!rightImg) return;
        rightImg.classList.remove("is-inplace-zoomed");
        if (rightImg.dataset.annotatedSrc) {
          rightImg.setAttribute("src", rightImg.dataset.annotatedSrc);
        }
      });
    });
  }

  function initIntStratLab() {
    var intLab = document.getElementById("int-strat-lab");
    if (!intLab || intLab.dataset.bound) return;
    intLab.dataset.bound = "1";
    var intModeBtns = Array.from(intLab.querySelectorAll("[data-int-mode]"));
    var intNextBtn = document.getElementById("int-next-btn");
    var intResetBtn = document.getElementById("int-reset-btn");
    var intStepBadge = document.getElementById("int-step-badge");
    var intModeTitle = document.getElementById("int-mode-title");
    var intProtoTag = document.getElementById("int-proto-tag");
    var intDrv = document.getElementById("int-kpi-drv");
    var intStb = document.getElementById("int-kpi-stb");
    var intReal = document.getElementById("int-kpi-real");
    var intDesc = document.getElementById("int-step-desc");
    var intBanner = document.getElementById("int-step-banner");
    var nodeIds = ["A", "B", "C", "D", "E", "F", "G"];

    var INT_DATA = {
      bu: {
        title: "由下而上 (Bottom-Up)", proto: "原型可見度：晚",
        steps: [
          { drv: 2, stb: 0, real: 3, states: { A:"pending", B:"driver", C:"pending", D:"driver", E:"real", F:"real", G:"real" },
            roles: { A:"待整合", B:"Driver b", C:"待整合", D:"Driver d", E:"真實模組 [OK]", F:"真實模組 [OK]", G:"真實模組 [OK]" },
            desc: "<strong>步驟 1：先測最底層葉節點 (E, F, G)</strong><br/>撰寫 JUnit Test Drivers 取代 B、D，直接驗證最底層演算法與 I/O。零 Stubs、底層錯誤立刻暴露！",
            banner: "地基先固：E、F、G 驗證通過後，點擊「推進下一步 ▶」向上組裝中層！" },
          { drv: 1, stb: 0, real: 6, states: { A:"driver", B:"real", C:"real", D:"real", E:"real", F:"real", G:"real" },
            roles: { A:"Driver a", B:"真實 B [OK]", C:"真實 C [OK]", D:"真實 D [OK]", E:"真實 E [OK]", F:"真實 F [OK]", G:"真實 G [OK]" },
            desc: "<strong>步驟 2：換上真實中層 (B, C, D)</strong><br/>用真實 B、C、D 取代舊 Driver，改以頂層 Driver a 驅動測試 B-E-F 與 D-G 之真實介面銜接！",
            banner: "中層整合完成（6/7 真實模組），只剩最頂層 PrimeApp 尚未合龍！" },
          { drv: 0, stb: 0, real: 7, states: { A:"real", B:"real", C:"real", D:"real", E:"real", F:"real", G:"real" },
            roles: { A:"真實 A [OK]", B:"真實 B [OK]", C:"真實 C [OK]", D:"真實 D [OK]", E:"真實 E [OK]", F:"真實 F [OK]", G:"真實 G [OK]" },
            desc: "<strong>步驟 3：頂層 A 合龍完成！</strong><br/>全部 7 個模組真實組裝完畢。缺點是直到最後一步才看見完整使用者介面。",
            banner: "由下而上整合完成！共 7/7 模組驗證通過，零 Stub 維護負擔。" }
        ]
      },
      td: {
        title: "由上而下 (Top-Down)", proto: "原型可見度：極早",
        steps: [
          { drv: 0, stb: 3, real: 1, states: { A:"real", B:"stub", C:"stub", D:"stub", E:"pending", F:"pending", G:"pending" },
            roles: { A:"真實 A [OK]", B:"Stub b", C:"Stub c", D:"Stub d", E:"待整合", F:"待整合", G:"待整合" },
            desc: "<strong>步驟 1：先測最頂層主控 A (PrimeApp)</strong><br/>撰寫 3 個 Stubs (b, c, d) 回傳固定假資料，第一天就能向使用者展示系統骨架與主流程！",
            banner: "骨架先行：A 已驗證，點擊「推進下一步 ▶」將中層換成真實模組！" },
          { drv: 0, stb: 3, real: 4, states: { A:"real", B:"real", C:"real", D:"real", E:"stub", F:"stub", G:"stub" },
            roles: { A:"真實 A [OK]", B:"真實 B [OK]", C:"真實 C [OK]", D:"真實 D [OK]", E:"Stub e", F:"Stub f", G:"Stub g" },
            desc: "<strong>步驟 2：中層 B, C, D 換成真實模組</strong><br/>向下推進，改為底層 E, F, G 撰寫 Mock/Stub（例如手寫 MockPrimeChecker 或 Mockito mock()）。",
            banner: "注意：底層 Stub 若硬編碼不全（如只寫到 5 漏寫 7），測試容易失靈！" },
          { drv: 0, stb: 0, real: 7, states: { A:"real", B:"real", C:"real", D:"real", E:"real", F:"real", G:"real" },
            roles: { A:"真實 A [OK]", B:"真實 B [OK]", C:"真實 C [OK]", D:"真實 D [OK]", E:"真實 E [OK]", F:"真實 F [OK]", G:"真實 G [OK]" },
            desc: "<strong>步驟 3：底層 E, F, G 全數換回真實模組</strong><br/>所有 Stub 退場，完成全系統真實整合！",
            banner: "由上而下整合完成！早期即可驗證架構，但 Stub 撰寫成本較高。" }
        ]
      },
      sw: {
        title: "三明治整合 (Sandwich)", proto: "原型可見度：早＋底層穩",
        steps: [
          { drv: 2, stb: 3, real: 4, states: { A:"real", B:"stub", C:"stub", D:"stub", E:"real", F:"real", G:"real" },
            roles: { A:"真實 A [OK]", B:"Stub/Drv", C:"Stub c", D:"Stub/Drv", E:"真實 E [OK]", F:"真實 F [OK]", G:"真實 G [OK]" },
            desc: "<strong>步驟 1：上下雙向同時開工！</strong><br/>頂層團隊用 Stub 驗證 A 的介面；底層團隊同步用 JUnit Driver 驗證 E, F, G 核心演算法與資料庫！",
            banner: "平行加速：上下兩層同步推進，大幅縮短專案總測試時程！" },
          { drv: 0, stb: 0, real: 7, states: { A:"real", B:"real", C:"real", D:"real", E:"real", F:"real", G:"real" },
            roles: { A:"真實 A [OK]", B:"真實 B [OK]", C:"真實 C [OK]", D:"真實 D [OK]", E:"真實 E [OK]", F:"真實 F [OK]", G:"真實 G [OK]" },
            desc: "<strong>步驟 2：於中間業務層 (B, C, D) 會師合龍！</strong><br/>上層介面與底層地基皆已驗證完畢，在核心服務層快速整合收尾。",
            banner: "三明治整合完成！現代敏捷企業團隊最常用的黃金折衷策略。" }
        ]
      },
      bb: {
        title: "大爆炸整合 (Big-Bang)", proto: "原型可見度：最晚",
        steps: [
          { drv: 0, stb: 0, real: 0, states: { A:"pending", B:"pending", C:"pending", D:"pending", E:"pending", F:"pending", G:"pending" },
            roles: { A:"各自開發", B:"各自開發", C:"各自開發", D:"各自開發", E:"各自開發", F:"各自開發", G:"各自開發" },
            desc: "<strong>階段 1：完全不做漸進整合</strong><br/>7 個模組各自開發、各自只跑單元測試，完全不寫 Driver 或 Stub，看似最省事……",
            banner: "點擊「推進下一步 ▶」看看最後一天全部拼在一起會發生什麼事！" },
          { drv: 0, stb: 0, real: 7, states: { A:"driver", B:"driver", C:"driver", D:"driver", E:"driver", F:"driver", G:"driver" },
            roles: { A:"錯誤混雜", B:"難定位", C:"難定位", D:"難定位", E:"難定位", F:"難定位", G:"難定位" },
            desc: "<strong>階段 2：一次全部組裝 ➔ 災難性除錯！</strong><br/>同時爆出 12 個介面錯誤、版本衝突與契約失配，完全不知道是哪一層壞掉，除錯成本指數飆升！",
            banner: "教訓：大爆炸整合只適用於極小型玩具專案，正式軟體開發嚴禁採用！" }
        ]
      }
    };

    var curMode = "bu", curStep = 0;
    function renderInt() {
      var cfg = INT_DATA[curMode];
      var st = cfg.steps[curStep];
      intModeBtns.forEach(function(b) { b.classList.toggle("is-active", b.getAttribute("data-int-mode") === curMode); });
      if (intModeTitle) intModeTitle.textContent = cfg.title;
      if (intProtoTag) intProtoTag.textContent = cfg.proto;
      if (intStepBadge) {
        intStepBadge.textContent = "步驟 " + (curStep + 1) + " / " + cfg.steps.length;
        intStepBadge.classList.toggle("is-done", curStep === cfg.steps.length - 1 && curMode !== "bb");
      }
      if (intDrv) intDrv.textContent = String(st.drv);
      if (intStb) intStb.textContent = String(st.stb);
      if (intReal) intReal.textContent = st.real + " / 7";
      if (intDesc) intDesc.innerHTML = st.desc;
      if (intBanner) {
        intBanner.textContent = st.banner;
        intBanner.classList.toggle("is-done", curStep === cfg.steps.length - 1 && curMode !== "bb");
      }
      nodeIds.forEach(function(id) {
        var g = document.getElementById("int-node-" + id);
        if (!g) return;
        g.setAttribute("class", "int-node st-" + st.states[id]);
        var t = g.querySelector(".node-role");
        if (t) t.textContent = st.roles[id];
      });
    }
    intModeBtns.forEach(function(b) {
      b.addEventListener("click", function(e) { e.stopPropagation(); curMode = b.getAttribute("data-int-mode"); curStep = 0; renderInt(); });
    });
    if (intNextBtn) intNextBtn.addEventListener("click", function(e) {
      e.stopPropagation();
      curStep = (curStep + 1) % INT_DATA[curMode].steps.length;
      renderInt();
    });
    if (intResetBtn) intResetBtn.addEventListener("click", function(e) { e.stopPropagation(); curStep = 0; renderInt(); });
    renderInt();
  }

  function init() {
    initOutlineLinksAndQuizBlanks();
    initHeaderDropdown();
    initNumberQuickJump();
    initSplitImageHoverZoom();
    initIntStratLab();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
  setTimeout(init, 400);
})();

</script>
<script src="video_map.js"></script>
<script src="audio_map.js"></script>
<script src="slide-video-player.js"></script>
