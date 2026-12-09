---
marp: true
theme: sqa-theme
_class: lead
_header: ''
paginate: true
html: true
header: '軟體品質保證 (SQA)'
footer: '[nlh·teach](https://nlhsueh.github.io/teach/) · [軟體測試與品質保證 (SQA)](../../index.html) <span class="footer-nav-group"><a class="footer-ch-nav" href="slide07t_integration.html" title="上一章：Ch07 整合測試與測試替身" aria-label="上一章：Ch07 整合測試與測試替身">‹</a><a class="footer-ch-nav" href="slide09t_devops.html" title="下一章：Ch09 進階品質工程與 DevOps CI/CD" aria-label="下一章：Ch09 進階品質工程與 DevOps CI/CD">›</a></span>'
---

# 軟體品質與測試

### 第 8 章：系統測試與驗收測試 (System & Acceptance Testing)

授課教師：薛念林 教授

> 「單元測試關心內部零件，整合測試關心齒輪銜接，  
> 而系統測試關注整部車能否在暴風雨中以 120km/h 安全奔馳；驗收測試則由車主親自試駕簽收。」  
> 建立系統測試全景地圖，深度精講 **Web 測試、可用性測試與效能工程**，掌握資安／相容／回復最佳實務，最終完成驗收交付！

---

<!-- _class: outline-slide -->
<!-- header: '本章大綱 (Outline)' -->

## 本章重點導讀 (Key Highlights)

<div class="outline-columns">
<div>

### 🎯 系統測試全景與三大精講核心
- [**8.1 系統測試全景概論與使用案例**](#3)：
  - 系統測試全景架構圖（功能性 vs. 非功能性）
  - 端到端使用案例 (BF / AF) 與 ATM 流程演練
- [**8.2 Web 測試、BDD 與現代 E2E ★精講**](#8)：
  - BDD 精神 ➔ Cucumber；Web 測試原則 ➔ Selenium & POM
  - Playwright、無頭瀏覽器、AI 代理人與 API 契約輔助
  - 🎮 *互動模擬：Web 定位器強健度 ＆ 等待策略診斷* (CCQ 1–2)
- [**8.3 可用性測試與 Nielsen 十原則 ★精講**](#21)：
  - iPhone 計算機之謎與 **Nielsen 十大原則 (NS01–NS10)** 實務圖解
  - 🎮 *互動模擬：介面問題診斷挑戰*、走道測試與 **A/B 測試** (CCQ 3)

</div>
<div>

### 🛡️ 效能精講、其他品質防線與驗收
- [**8.4 效能測試與負載工程 ★精講**](#36)：
  - 負載/壓力/突波/浸泡、流量指標與分散式 VUs
  - 規劃/執行/飽和點分析、**k6 vs. JMeter**
  - 🎮 *互動模擬：系統加壓與飽和點 (Saturation Point) 模擬器* (CCQ 4)
- [**8.5 其他關鍵非功能測試概覽與最佳實務**](#45)：
  - 非功能三道防線概念圖：**相容性、安全性 (OWASP/DevSecOps)、回復性 (RPO/RTO)** (CCQ 5–6)
- [**8.6 驗收測試 (Acceptance Testing)**](#52)：
  - Alpha / Beta、UAT / OAT 演進流程圖、驗收準則與 Go / No-Go 實務
- [**8.7 課堂實習與綜合選型演練**](#55)：
  - LabDemo 實習指引、六大系統選型、全景矩陣與 CCQ 解答

</div>
</div>

---

<!-- _class: lead -->
<!-- header: '8.1 系統測試全景概論與使用案例' -->

# **8.1 系統測試全景概論與使用案例**

> 「系統測試是將軟硬體完整組裝後，站在真實使用者與營運視角進行的全面驗證——  
> 既要確認『功能流程走得通』，更要確認『高壓、跨環境、遭攻擊與當機時都扛得住』。」

---

<!-- header: '8.1 系統測試全景概論與使用案例' -->

## 系統測試全景概論：功能性 vs. 非功能性測試

<div class="card-deck">

> 💡 系統測試對應 V 模型高層驗證，可劃分為**功能性 (Functional)** 與**非功能性 (Non-Functional)** 兩大軸線；本章將深入精講 **Web、可用性、效能** 三大實戰核心！

<div class="split55">
<div class="left" style="font-size:0.86em; line-height:1.4;">

### 🗺️ 系統測試兩大主軸與學習策略
- **⚙️ 功能性系統測試（做對的事）**：
  - **使用案例流程**：驗證端到端基本流與異常替代流。
  - **Web / BDD / E2E 自動化（8.2 精講）**：以活文件與瀏覽器自動化把關真實操作旅程。
- **🛡️ 非功能性系統測試（做得夠好夠穩）**：
  - **可用性（8.3 精講）**：好不好懂、容不容易出錯？
  - **效能工程（8.4 精講）**：高併發下反應速度與飽和點？
  - **相容 / 安全 / 回復（8.5 概覽與最佳實務）**：跨環境一致、防駭客、斷電自癒。
- **🤝 驗收測試（8.6）**：交由客戶與業務代表最終簽核上線！

</div>
<div class="right">

![System Testing Panorama](../../img/ch08/system_testing_panorama.svg)

</div>
</div>
</div>

---

<!-- header: '8.1 系統測試全景概論與使用案例' -->

## 系統測試的核心定位：端到端使用流程 (Usage Flow)

<div class="card-deck">

> 💡 **系統測試 (System Testing)**：對完整整合之系統進行端到端評估，驗證是否符合功能與非功能需求規格。

<div class="two-columns">
<div class="card" style="font-size:0.9em;">

### 🔍 局部測試 vs. 系統測試視角
- **局部視角（單元 / 整合）**：驗證單一按鈕或 `insertOrder()` 寫入資料表。
- **系統流程視角（端到端旅程）**：關注完整連續價值鏈：  
  `登入 ➔ 搜尋 ➔ 購物車 ➔ 填寫收件 ➔ 付款 ➔ 訂單確認信`
- **為何局部綠燈不等於系統可用？** 串聯後仍可能發生 Session 遺失、狀態不同步或跨頁導向斷裂！

</div>
<div class="card" style="font-size:0.88em;">

### 📜 什麼是使用案例 (Use Case)？
- **核心定義**：描述**參與者 (Actor)** 與**系統 (System)** 為達成目標的一系列「對話腳本」，聚焦外部可見行為 (**What**)。

| 步驟 | 使用者動作 (Actor) | 系統反應 (System) |
| :---: | :--- | :--- |
| **1** | 點選「查詢並預借媒體」 | 顯示查詢方式（關鍵字、列出全部） |
| **2** | 選擇「列出所有媒體」 | 列出名稱、數量、狀態與「預借」鈕 |
| **3** | 按下媒體旁「預借」鈕 | 檢查權限，符合則顯示「租借成功」 |

</div>
</div>
</div>

---

<!-- header: '8.1 系統測試全景概論與使用案例' -->

## 基本流與替代流：如何衍生完整流程測試情境？

<div class="card-deck">

> 💡 流程測試須系統性覆蓋順利主幹（基本流）與庫存不足、權限受限等異常分支（替代流）！

<div class="content-columns">
<div class="content-text" style="font-size:0.88em; line-height:1.42;">

### 🌊 兩大事件流結構與路徑組合
- **1. 基本流 (Basic Flow, BF / Happy Path)**：最順利的主幹成功路徑（順利完成圖書預借）。
- **2. 替代流 (Alternative Flows, AF<sub>1</sub>, AF<sub>2</sub>)**：
  - **AF<sub>1</sub>（書已被借走）**：顯示無庫存並加入預約排隊清單。
  - **AF<sub>2</sub>（權限不足 / 重複預借）**：顯示超額或重複，阻擋預借。
- **3. 衍生四大測試情境 (Scenarios)**：
  - **情境一**：`BF`（驗證基本預借成功）
  - **情境二**：`BF ➔ AF1`（驗證已外借預約排隊）
  - **情境三**：`BF ➔ AF2`（驗證重複／超額防呆阻擋）
  - **情境四**：`BF ➔ AF1 ➔ AF2`（驗證多重分支交互路徑）

</div>
<div class="content-figure">

![Use Case Flows](../../img/ch08/use_case_flows.svg)

</div>
</div>
</div>

---

<!-- header: '8.1 系統測試全景概論與使用案例' -->

## 8.1 課堂思辨與實戰演練：使用案例觀念辨析與 ATM 提款

<div class="card-deck">

<div class="two-columns">
<div class="card" style="font-size:0.88em; line-height:1.4;">

### 🧭 使用案例測試五大迷思快篩
- ❌ **迷思 1：「整合測試結束才撰寫使用案例」**  
  ➔ 錯！應在**需求分析階段**建立，作為開發與系統測試依據。
- ✅ **觀念 2：「強調使用者操作情境與先後順序」** ➔ 對！
- ❌ **迷思 3：「對話式是指須兩人以上參與設計」**  
  ➔ 錯！是指 **Actor 與 System 一問一答**的互動格式。
- ❌ **迷思 4：「基本流與替代流二選一測試即可」**  
  ➔ 錯！基本流與所有替代流都必須完整覆蓋。
- ✅ **觀念 5：「使用案例測試屬系統層級測試」** ➔ 對！

</div>
<div class="card" style="font-size:0.86em; line-height:1.38;">

### 🏧 實戰演練：ATM 提款對話式使用案例
| 步驟 | 使用者動作 (Actor) | 系統反應 (System) |
| :---: | :--- | :--- |
| **1** | 插入金融卡 | 驗證晶片，提示輸入 6~12 位密碼 |
| **2** | 輸入密碼並確認 | 核對通過，顯示功能主選單 |
| **3** | 點選提款並輸入金額 | 檢查餘額與鈔箱，吐鈔扣款印明細 |

- **AF<sub>1</sub>（密碼錯誤）**：提示重輸；**滿 3 次吃卡鎖帳**。
- **AF<sub>2</sub>（餘額不足）**：提示餘額不足，詢問重輸或退卡。
- **AF<sub>3</sub>（逾時未取鈔）**：30 秒未取自動回收並沖正交易。

</div>
</div>
</div>

---

<!-- _class: lead -->
<!-- header: '8.2 行為驅動開發與 Web 測試' -->

# **8.2 行為驅動開發 (BDD) 與 Web 測試**

> 「先釐清系統應展現什麼行為，再設計穩健的 Web 測試原則與分層架構，  
> 最後才挑選 Cucumber 與 Selenium 等自動化工具落地執行。」

---

<!-- header: '8.2 行為驅動開發與 Web 測試' -->

## 什麼是行為驅動開發 (BDD)？起源、三劍客與活文件

<div class="card-deck">

> 💡 **BDD (Behavior-Driven Development)** 由 Dan North (2006) 提出，強調在寫程式前用「**具體業務行為範例**」對齊團隊共識，讓規格即測試、測試即文件！

<div class="two-columns">
<div class="card" style="font-size:0.86em; line-height:1.38;">

### 🤝 三大核心精神
1. **三劍客協作 (Three Amigos)**：產品負責人 (**PO** 定義價值) + 開發者 (**Dev** 評估技術) + 測試者 (**QA** 挖掘邊界例外)，開發前共同討論需求範例。
2. **範例化規格 (Specification by Example)**：摒棄模糊形容詞（如「結帳要好用」），改用具體情境與數字描述行為。
3. **活文件 (Living Documentation)**：自然語言規格直接綁定自動化測試——系統一改，過期規格立刻紅燈示警！

</div>
<div class="card" style="font-size:0.86em; line-height:1.38;">

### ⚖️ TDD vs. BDD 精準對照
| 比較維度 | TDD (測試驅動開發) | BDD (行為驅動開發) |
| :--- | :--- | :--- |
| **核心提問** | 程式寫得對不對？<br>*(Build the thing right)* | 有沒有做對的東西？<br>*(Build the right thing)* |
| **主要讀者** | 軟體開發工程師 | PO、開發者、QA 三方 |
| **描述語言** | 程式碼（JUnit） | 自然語言（Gherkin） |
| **關注層級** | 類別／函式（單元） | 使用者行為（系統驗收） |

</div>
</div>
</div>

---

<!-- header: '8.2 行為驅動開發與 Web 測試' -->

## BDD 主流工具介紹：Cucumber 核心架構

<div class="card-deck">

> 💡 [Cucumber](https://cucumber.io/) 是主流 BDD 工具，將自然語言需求規格直接轉化為自動化驗收測試。

<div class="content-columns">
<div class="content-text" style="font-size:0.88em; line-height:1.42;">

### 🥒 四大核心構成與五大工程效益
1. **Gherkin 通用語言**：以結構化自然語言（支援中/英文）描述系統預期行為。
2. **特性文件 (`.feature`)**：儲存業務場景與測試步驟，作為團隊單一事實來源。
3. **步驟定義 (`Step Definitions`)**：將 Gherkin 句子自動映射至 Java / Python / JS 實作程式碼。
4. **跨框架整合**：可結合 JUnit 5、Selenium、Playwright 或 REST Assured 驅動受測系統。
- **五大效益**：促進 **PO / Dev / QA 三方協作**、高可讀性、端到端自動化、視覺化報告與**活文件 (Living Doc)**。

</div>
<div class="content-figure">

![Cucumber BDD](../../img/ch08/HJkRVZhH6.png)

</div>
</div>
</div>

---

<!-- header: '8.2 行為驅動開發與 Web 測試' -->

## Gherkin 語法實戰 (1)：基礎 Scenario 與參數化 Scenario Outline

<div class="card-deck">

> 💡 Gherkin 透過 **`Given-When-Then`** 對應單元測試的 **`Arrange-Act-Assert (3A)`**，並以 **`Scenario Outline + Examples`** 優雅解決多組測資重複問題！

<div class="two-columns">
<div class="card" style="font-size:0.9em; line-height:1.38;">

### 1️⃣ 基礎情境 (`Scenario`)：輸入與預期輸出
- **`Given` (前提條件 / 初始輸入狀態)**：設定測試前置資料。
- **`When` (觸發事件 / 輸入操作)**：描述使用者或系統關鍵動作。
- **`Then` (預期結果 / 輸出驗證)**：定義預期輸出與斷言。
- *(補充：`Background` 則用於抽取同一 Feature 下所有 Scenario 共用的前置步驟，如「Given 使用者已登入系統」)*。

```gherkin
Feature: 購物車結帳功能

  Scenario: 計算購物車商品總價
    Given 使用者的購物車中有一件 100 元的商品與一件 200 元的商品
    When 使用者點擊「前往結帳」
    Then 系統應顯示商品總價為 300 元
```

</div>
<div class="card" style="font-size:0.88em; line-height:1.36;">

### 2️⃣ 參數化情境大綱 (`Scenario Outline & Examples`)
- 以 `<變數>` 佔位符搭配 `Examples:` 資料表（每列自動執行一次）：

```gherkin
Feature: BMI 計算器
  Scenario Outline: 計算不同身高體重的 BMI 值與評級
    Given 使用者的身高為 <height> 公分，體重為 <weight> 公斤
    When 系統進行 BMI 計算
    Then 系統計算出的 BMI 值應為 <expected_bmi>
    And 系統顯示的體重評級應為 "<expected_category>"
    Examples:
      | height | weight | expected_bmi | expected_category |
      | 170    | 60     | 20.8         | 正常體重          |
      | 160    | 80     | 31.3         | 肥胖              |
      | 180    | 50     | 15.4         | 體重過輕          |
```

</div>
</div>
</div>

---

<!-- header: '8.2 行為驅動開發與 Web 測試' -->

## Gherkin 語法實戰 (2)：Java Step Definitions 參數自動映射

<div class="card-deck">

> 💡 透過 Cucumber Expressions（`{double}`, `{string}`），Cucumber-JVM 自動擷取 Gherkin 參數注入 Java 方法並執行 JUnit 斷言！

<div class="two-columns">
<div class="card" style="font-size:0.86em;">

### 🧩 步驟一：`@Given` 與 `@When` 狀態接收與執行
```java
public class BMICalculatorStepDefs {
  private double height, weight, calculatedBmi;
  private String calculatedCategory;

  @Given("使用者的身高為 {double} 公分，體重為 {double} 公斤")
  public void setHeightAndWeight(double h, double w) {
    this.height = h; this.weight = w; // 綁定 <height>, <weight>
  }

  @When("系統進行 BMI 計算")
  public void calculateBMI() {
    double m = height / 100.0;
    calculatedBmi = Math.round((weight / (m * m)) * 10.0) / 10.0;
    calculatedCategory = (calculatedBmi < 18.5) ? "體重過輕"
        : (calculatedBmi < 24.0) ? "正常體重" : "肥胖";
  }
```

</div>
<div class="card" style="font-size:0.85em; line-height:1.36;">

### ✅ 步驟二：`@Then` 預期輸出斷言與 LabDemo 對照
```java
  @Then("系統計算出的 BMI 值應為 {double}")
  public void verifyBMI(double expectedBmi) {
    assertEquals(expectedBmi, calculatedBmi, 0.05);
  }
  @Then("系統顯示的體重評級應為 {string}")
  public void verifyCategory(String expectedCategory) {
    assertEquals(expectedCategory, calculatedCategory);
  }
}
```
- **🧪 課堂實習 ([`bmi_cucumber.md`](../../lab.html?file=LabDemo/docs/u09_cucumber_bdd/bmi_cucumber.md))**：
  - **BMI**：[`BMICalculatorStepDefs.java`](../../lab.html?file=LabDemo/src/test/java/u08_cucumber/bmi/BMICalculatorStepDefs.java)、[`RunCucumberTest.java`](../../lab.html?file=LabDemo/src/test/java/u08_cucumber/bmi/RunCucumberTest.java)
  - **電商**：[`Login.java`](../../lab.html?file=LabDemo/src/test/java/u08_cucumber/ecommerce/Login.java)、[`Register.java`](../../lab.html?file=LabDemo/src/test/java/u08_cucumber/ecommerce/Register.java)、[`Cart.java`](../../lab.html?file=LabDemo/src/test/java/u08_cucumber/ecommerce/Cart.java)

</div>
</div>
</div>

---

<!-- header: '8.2 行為驅動開發與 Web 測試' -->

## Web 測試的核心原則、維度與設計技巧

<div class="card-deck">

> 💡 導入工具前，必須先掌握 **Web 測試要測什麼**、**為什麼容易不穩定 (Flaky)**，以及打造可維護測試套件的四大原則！

<div class="two-columns">
<div class="card" style="font-size:0.85em; line-height:1.38;">

### 🌐 Web 測試五大維度與三大痛點
- **五大驗證維度**：
  1. **DOM 與表單互動**：輸入、驗證提示、按鈕狀態與結果顯示。
  2. **非同步狀態 (AJAX / Fetch)**：等待後端回應與局部畫面更新。
  3. **導覽與狀態保持**：跨頁跳轉、Cookie / Session / 登入權限。
  4. **響應式版面 (RWD)** 與跨瀏覽器渲染一致性。
- **三大實務挑戰**：非同步時序造成的 **Flaky Tests**、UI 改版導致**定位器斷裂**、以及前後測試間的**資料狀態污染**。

</div>
<div class="card" style="font-size:0.85em; line-height:1.38;">

### 🧭 Web 自動化測試四大黃金原則
1. **穩健定位優先**：優先選用 `id` / `data-testid` / 語意角色 (`role`)，避免依賴脆弱的絕對 XPath 或純樣式 CSS class。
2. **顯式條件等待**：永遠以「等待元素可見／可點擊」取代硬編碼 `Thread.sleep()`。
3. **關注點分離 (POM)**：將頁面元件定位與操作封裝成物件，測試腳本只描述業務流程。
4. **測試獨立與收斂**：每支測試自備乾淨狀態；僅核心業務主路徑走 UI E2E，細節驗證下推至單元／API 層。

</div>
</div>
</div>

---

<!-- header: '8.2 行為驅動開發與 Web 測試' -->

## Web 自動化工具實戰：Selenium WebDriver 核心實戰

<div class="card-deck">

> 💡 **Web 測試**驗證真實瀏覽器的 DOM 渲染、表單互動與畫面狀態；**Selenium WebDriver** 是最經典的 W3C 跨瀏覽器自動化框架。

<div class="two-columns">
<div class="card" style="font-size:0.82em; line-height:1.34;">

### 🌐 WebDriver 四步驟與定位器
1. **啟動**：`ChromeDriver(opt)`（支援 `--headless` 或視覺模式）。
2. **導航**：`driver.get(url)` 開啟受測網頁。
3. **互動**：`findElement(By...)` ➔ `sendKeys()` / `click()`。
4. **驗證與清理**：斷言 `getText()`，`@AfterEach` 執行 `driver.quit()`。
- **定位器**：`By.id`（最穩首選）、`By.cssSelector`、`By.xpath`（支援文字查詢）、`By.name`。

</div>
<div class="card" style="font-size:0.84em;">

### 💻 `LabDemo`：[BMICalculatorTest.java](../../lab.html?file=LabDemo/src/test/java/u09_web/bmi/BMICalculatorTest.java)
```java
@BeforeEach void setUp() {
  driver = new ChromeDriver(new ChromeOptions().addArguments("--headless"));
  driver.manage().timeouts().implicitlyWait(Duration.ofSeconds(4));
}
@Test void testBMICalculator() {
  driver.get(testedURL); // 開啟 bmi.html
  driver.findElement(By.id("name")).sendKeys("Nick");
  driver.findElement(By.id("height")).sendKeys("172");
  driver.findElement(By.id("weight")).sendKeys("67");
  driver.findElement(By.xpath("//button[@type='submit']")).click();
  assertEquals("你的 BMI 值為：22.65", driver.findElement(By.id("bmiValue")).getText());
  assertEquals("你的健康狀態：適中", driver.findElement(By.id("bmiStatus")).getText());
}
```

</div>
</div>
</div>

---

<!-- header: '8.2 行為驅動開發與 Web 測試' -->

## Web 測試最佳實務：POM 頁面物件模型與 BDD 整合

<div class="card-deck">

> 💡 導入 **POM** 與**顯式等待**，避免在數十支測試裡硬寫 `By.xpath(...)` 與 `Thread.sleep()` 造成維護惡夢！

<div class="two-columns">
<div class="card" style="font-size:0.88em; line-height:1.4;">

### 🧱 頁面物件模型 (Page Object Model, POM)
- **核心原則**：將定位器與 UI 操作封裝在 `BMIPage` 類別，測試只呼叫語意化方法：
  ```java
  bmiPage.enterProfile("Nick", 172, 67);
  bmiPage.submit();
  assertEquals("22.65", bmiPage.getBmiText());
  ```
- **效益**：UI 改版時**只需修改 `BMIPage` 一處**！
- **等待避坑**：禁用 `Thread.sleep()`（僅限教學如 [BMICalculatorVisibleTest.java](../../lab.html?file=LabDemo/src/test/java/u09_web/bmi/BMICalculatorVisibleTest.java)），改用 `WebDriverWait` 條件等待。

</div>
<div class="card" style="font-size:0.88em; line-height:1.4;">

### 🤝 分層協作：Cucumber BDD ＋ Selenium
1. **`.feature` 活規格層**：用 Gherkin 描述業務場景與預期結果。
2. **`StepDefs` 膠水層**：將自然語言步驟映射為 Java 方法呼叫。
3. **`Page Object` 封裝層**：呼叫 Selenium `WebDriver` 操作表單與 DOM。
4. **真實瀏覽器**：執行端到端互動驗證。
- 🎯 **架構紅利**：底層從 **Selenium** 升級至下一節的 **Playwright** 時，只需抽換第 3 層，**上層 `.feature` 規格一行都不用改**！

</div>
</div>
</div>

---

<!-- header: '8.2 行為驅動開發與 Web 測試' -->

## 現代 E2E 工具演進：Playwright、無頭瀏覽器與 API 契約輔助

<div class="card-deck">

> 💡 除傳統 Selenium 外，現代 Web 團隊常以 **Playwright** 消除閃爍測試，並搭配 **Pact API 契約測試**在單元階段提早攔截前後端欄位漂移！

<div class="two-columns">
<div class="card" style="font-size:0.84em; line-height:1.36;">

### ⚡ Playwright ＋ 無頭瀏覽器 (Headless)
- **Playwright 三大突破**：
  1. **原生智慧自動等待 (Auto-waiting)**：自動等待元素可見、啟用與停止動畫，大幅減少 Flaky Tests。
  2. **HTTP 攔截 Mocking**：可在 E2E 中隔離不穩定第三方 API。
  3. **Trace Viewer 逐幀除錯**：失敗時自動保存錄影、DOM 快照與網路封包。
- **Headless 無頭核心本質**：在無 GUI 視窗下執行完整 Blink/V8 引擎並將像素光柵化於記憶體緩衝區，適合 Linux CI 容器高速跑測；桌面 Electron 應用則可透過 `Playwright _electron.launch()`（取代舊版 Spectron）跨主行程與渲染行程自動化。

</div>
<div class="card" style="font-size:0.84em; line-height:1.36;">

### 💻 Playwright 精簡範例 ＆ API 契約輔助 (Pact)
```java
Page page = browser.newContext().newPage();
page.navigate("http://localhost:8080/login");
page.fill("#username", "alice"); // 自動等待就緒
page.click("#login-button");     // 自動等待可點
assertEquals("歡迎回來，alice", page.textContent("#welcome"));
```
- **🤝 輔助防線 — API 契約測試 (Pact)**：
  - 前後端分離時，後端擅改欄位（`user_id` ➔ `userId`）會讓前端崩潰。
  - **Consumer** 定義預期 JSON 產出 `pact.json` ➔ **Provider** 在 CI 本地回放驗約，**免跑慢速 UI E2E 即可秒級抓出 API 破壞性變更**（詳見 `Lab 11`）！

</div>
</div>
</div>

---

<!-- header: '8.2 行為驅動開發與 Web 測試' -->

## AI 測試代理人畫面模擬 (Browser Subagent) 與三代技術演進

<div class="card-deck">

> 💡 新一代 **AI Browser-Subagent** 結合多模態視覺 (VLM) 與 DOM 感知，徹底擺脫傳統脆弱定位器 (Brittle Locators)！

<div class="two-columns-64">
<div class="card" style="font-size:0.86em; line-height:1.38;">

### 🤖 AI Browser-Subagent 三大核心能力
- **1. VLM 視覺 + DOM 雙軌感知**：同時讀取 DOM 樹與渲染畫面，前端改動 CSS class 或 div 階層也不易崩潰，能以人類視覺辨識按鈕意圖。
- **2. 自主探索測試**：僅下達高階目標提示詞（如「未填品名送出並驗證防呆」），自主完成「導航 ➔ 觀察 ➔ 點擊 ➔ 驗證」閉環。
- **3. 自動化錄影與測試工件**：無頭模式下自動輸出 **WebP / MP4 錄影**與 DOM/網路快照供回放除錯。

</div>
<div class="card" style="font-size:0.88em;">

### 📊 畫面模擬三代演進對比
| 演進階段與工具 | 操作驅動依據 | 強健度與維護成本 |
| :--- | :--- | :--- |
| **第一代：錄製回放**<br>*(Selenium IDE, Rapi)* | 絕對座標或靜態 DOM | 🔴 **極脆弱 / 高成本**<br>*(微調即崩潰)* |
| **第二代：腳本無頭**<br>*(Selenium, Playwright)* | 手寫 CSS / XPath / Role | 🟡 **中強健 / 中成本**<br>*(具自動等待)* |
| **第三代：AI 代理人**<br>*(Antigravity Subagent)* | **VLM 視覺 + 目標推理** | 🟢 **高強健 / 低成本**<br>*(自我修復與錄影)* |

</div>
</div>
</div>

---

<!-- header: '8.2 行為驅動開發與 Web 測試' -->

## 互動式實驗室：Web 測試定位器強健度 ＆ 等待策略診斷

<div class="bva-interactive-stage" id="web-e2e-lab">
<div class="shrink-toolbar">
  <div class="shrink-toolbar-group">
    <button type="button" class="shrink-btn is-active" data-web-case="0">情境 1：前端重構按鈕位置</button>
    <button type="button" class="shrink-btn" data-web-case="1">情境 2：API 回應延遲 1.2 秒</button>
    <button type="button" class="shrink-btn" data-web-case="2">情境 3：前後端欄位改名</button>
  </div>
  <div class="shrink-toolbar-group">
    <button type="button" class="shrink-btn is-primary" id="web-run-btn">▶️ 模擬執行對比</button>
    <button type="button" class="shrink-btn" id="web-next-btn">⏭️ 下一情境</button>
  </div>
</div>

<div class="two-columns" style="margin-top:8px;">
  <div class="card" style="font-size:0.84em; line-height:1.38; border-left:4px solid #dc2626;">
    <h3 style="margin-top:0; color:#b91c1c;" id="web-bad-title">❌ 脆弱寫法：絕對 XPath + 硬編碼等待</h3>
    <pre style="margin:6px 0; font-size:0.86em;"><code id="web-bad-code">driver.findElement(
  By.xpath("/html/body/div[2]/div/button[1]")
).click();</code></pre>
    <div id="web-bad-result" style="padding:8px 10px; border-radius:6px; background:#fef2f2; color:#991b1b; font-weight:600;">點擊「▶️ 模擬執行對比」觀察測試結果...</div>
  </div>
  <div class="card" style="font-size:0.84em; line-height:1.38; border-left:4px solid #16a34a;">
    <h3 style="margin-top:0; color:#15803d;" id="web-good-title">✅ 最佳實務：語意定位器 + POM / Auto-Wait</h3>
    <pre style="margin:6px 0; font-size:0.86em;"><code id="web-good-code">// POM 封裝語意屬性 data-testid / id
bmiPage.submitButton().click();
// 對應 By.id("submit-btn") 或 Playwright getByRole</code></pre>
    <div id="web-good-result" style="padding:8px 10px; border-radius:6px; background:#f0fdf4; color:#166534; font-weight:600;">點擊「▶️ 模擬執行對比」觀察測試結果...</div>
  </div>
</div>
<div class="shrink-banner" id="web-banner" style="margin-top:8px;">👆 切換 3 種真實 Web 開發事故情境，按「▶️ 模擬執行對比」體驗穩健測試設計的威力！</div>
</div>

---

<!-- header: '8.2 行為驅動開發與 Web 測試' -->

## 概念核對問答 (CCQ 1)

<div class="ccq-columns">
<div class="ccq-text">

<!-- id: sqa-ch08-ccq1 -->
**問題情境**：  
【是非題】在 Cucumber (Gherkin 語法) 中，若要使用同一套測試步驟來測試多組不同的輸入值與預期輸出值（參數化資料驅動測試），應該使用 `Scenario` (情境) 搭配 `Background` (背景) 來撰寫。

- **A)** 正確 (True)
- **B)** 錯誤 (False)

</div>
<div class="ccq-logo">

<a href="https://nlhsueh.github.io/nickedupocket/#/student/sqa-ch08-ccq1" target="_blank"><img src="../../img/ch08/sqa-ch08-ccq1.png" alt="QR Code" /></a>

</div>
</div>

---

<!-- header: '8.2 行為驅動開發與 Web 測試' -->

## 概念核對問答 (CCQ 2)

<div class="ccq-columns">
<div class="ccq-text">

<!-- id: sqa-ch08-ccq2 -->
**問題情境**：  
在現代 E2E 系統測試架構中，關於無頭瀏覽器 (Headless Browser)、桌面端自動化框架 (Spectron) 與 AI 瀏覽器代理人 (Browser Subagent) 的技術原理，下列敘述何者**最正確**？

- **A)** 無頭瀏覽器因無 GUI 介面，執行測試時不會載入 CSS 與排版引擎，僅執行純 JS 邏輯運算
- **B)** Spectron 僅用於純 Web 壓測，無法跨入 Electron 主行程控制桌面原生選單與對話框
- **C)** Browser Subagent 結合 VLM 視覺與 DOM 感知，能改善前端結構調整造成的定位器斷裂問題
- **D)** AI 瀏覽器代理人必須在實體螢幕有頭視窗中顯示，無法於 Linux 容器中輸出 WebP 錄影工件

</div>
<div class="ccq-logo">

<a href="https://nlhsueh.github.io/nickedupocket/#/student/sqa-ch08-ccq2" target="_blank"><img src="../../img/ch08/sqa-ch08-ccq2.png" alt="QR Code" /></a>

</div>
</div>

---

<!-- _class: lead -->
<!-- header: '8.3 可用性測試 (Usability Testing)' -->

# **8.3 可用性測試 (Usability Testing)**

> 「拿出你的 iPhone 手機計算機，依序按下 `77 - 38.5 =`，看看答案是多少？  
> 咦，竟然是 `0`？！—— **Jakob's Law**：使用者絕大部分的時間都在別人的系統上，他們期待你的介面符合既定直覺。」

---

<!-- header: '8.3 可用性測試 (Usability Testing)' -->

## 破冰解密與 Jakob Nielsen 十大啟發式原則概覽

<div class="card-deck">

> 💡 **為什麼 iPhone 計算機算 `77 - 38.5` 常按出 `0`？** 因為舊版介面缺乏「算式歷程可見度」，誤觸或重複按鍵時無從察覺——這正是 **Jakob Nielsen 十大可用性啟發原則**（1994）要解決的核心問題！

<div class="two-columns">
<div class="card">

### 🎯 可用性五大指標與原則 NS01 ～ NS05
- 🚦 **NS01. 系統狀態可見度**：透過及時適當回饋，讓使用者隨時掌握系統進度與狀態。
- 🌍 **NS02. 符合真實世界**：採用使用者熟悉的日常語言、概念與自然空間隱喻。
- 🚪 **NS03. 使用者控制與自由度**：提供清晰明確的「緊急出口」（復原 Undo / 重做 / 取消）。
- 📐 **NS04. 一致性與標準性**：遵循產品內部與跨平台通用規範（雅各布定律）。
- 🛡️ **NS05. 防錯設計**：透過防呆約束在第一時間防止錯誤發生，勝過事後道歉。

</div>
<div class="card">

### 🏆 原則 NS06 ～ NS10（減少認知與操作阻力）
- 👁️ **NS06. 辨識取代記憶**：將物件、動作與選項視覺化，減輕人類工作記憶負擔。
- ⚡ **NS07. 彈性與使用效率**：兼顧新手引導與專家加速器（快捷鍵、批次操作）。
- 🎨 **NS08. 簡約美學設計**：剔除無關視覺雜訊，極大化訊噪比（Signal-to-Noise）。
- 🩹 **NS09. 協助辨識與修復錯誤**：用白話指出具體成因，並給予建設性修復出口。
- 📖 **NS10. 說明文件與求助支援**：提供易搜尋、任務導向且情境化的即時引導。

</div>
</div>
</div>

---

<!-- header: '8.3 可用性測試 (Usability Testing)' -->

## NS01：系統狀態可見度 (Visibility of System Status)

<div class="card-deck">

> 💡 「系統應在<strong>合理的時間內</strong>，透過<strong>適當的回饋 (Feedback)</strong>，始終讓使用者明確掌握當前正在發生什麼事。」

<div class="split64">
<div class="left">

### 🚦 核心互動設計與測試檢核點
- **即時觸控與點擊回饋**：按鈕下沉態或微動效波紋，立即確認「輸入已被接收」，防止重複刷卡或連點送出。
- **進度透明化**：顯示具確切百分比的進度條（`%`）、多步驟結帳指示器（`1. 購物車 ➔ 2. 配送 ➔ 3. 付款`）。
- **背景任務即時狀態**：旋轉進度環搭配動態說明（*「正在上傳第 3 張相片，共 5 張...」*）與預估剩餘時間。
- **連線與同步提示**：離線斷網即時警告橫幅、雲端同步完成勾選與最新儲存時間。

</div>
<div class="right">

![NS01 Status Feedback](../../img/ch08/ns01_status_feedback_examples.png)

</div>
</div>
</div>

---

<!-- header: '8.3 可用性測試 (Usability Testing)' -->

## NS02：符合真實世界 (Match Between System & Real World)

<div class="card-deck">

> 💡 「系統應<strong>使用使用者的語言</strong>，採用使用者熟悉的詞彙、概念與真實世界慣例，而非內部工程術語。」

<div class="split55">
<div class="left">

### 🌍 自然空間映射與生活隱喻
- **自然空間映射 (Natural Mapping)**：
  - 控制項的空間配置應精確對應受控物體的物理幾何。
  - *反例*：2×2 四口瓦斯爐的旋鈕卻排成一直線，強迫大腦做座標換算而開錯爐火；改排成 2×2 矩陣即可直覺零出錯。
- **生活實體隱喻 (Familiar Metaphors)**：
  - 資源回收桶代表刪除、資料夾代表目錄、購物車代表待結帳商品。
- **說日常白話取代工程代碼**：
  - 用「目前付款通道繁忙，尚未完成扣款」取代 `HTTP 502 / ERR_SOCKET_TIMEOUT`。

</div>
<div class="right">

![NS02 Natural Mapping](../../img/ch08/ns02_mapping_gas_stove.png)

</div>
</div>
</div>

---

<!-- header: '8.3 可用性測試 (Usability Testing)' -->

## NS03：使用者控制與自由度 (User Control & Freedom)

<div class="card-deck">

> 💡 「使用者常因誤操作進入非預期狀態，系統必須提供清晰標示的<strong>緊急出口 (Emergency Exit)</strong>，讓他們迅速脫離而不必經歷冗長對話。」

<div class="split55">
<div class="left">

### 🚪 必備的工程實踐模式
- **全域復原 / 重做 (Undo / Redo)**：編輯器、行事曆拖曳與破壞性變更全面支援 `Ctrl+Z` / `Cmd+Z` 或底部即時 **Undo Toast**。
- **清晰的取消出口**：彈跳視窗（Modals）、檔案上傳與批次處理必須具備明顯的「取消 (Cancel)」與 `Esc` 關閉。
- **非破壞性導覽**：允許隨時退出或退回多步驟表單上一步，**不擅自抹煞已填寫資料**。
- **軟刪除暫存區 (Soft Deletes)**：刪除先移至垃圾桶保留 30 天復原期，賦予探索安全感。

</div>
<div class="right">

![NS03 Undo Toast](../../img/ch08/ns_ai_03.png)

</div>
</div>
</div>

---

<!-- header: '8.3 可用性測試 (Usability Testing)' -->

## NS04：一致性與標準性 (Consistency & Standards)

<div class="card-deck">

> 💡 「使用者不應懷疑不同詞彙、狀態或操作是否代表同一件事；應遵循<strong>平台與產業既定慣例（雅各布定律）</strong>。」

<div class="split55">
<div class="left">

### 📐 一致性的兩大工程維度
- **雅各布定律 (Jakob's Law)**：
  - 使用者 99% 的時間都在用別人的產品，早已習慣左上角 Logo 回首頁、右上角購物車、放大鏡搜尋。切勿為了特立獨行而破壞直覺。
- **內部一致性 (Internal Consistency)**：
  - 產品內部統一設計系統（Design Tokens），各頁面的「儲存 / 確認 / 取消」按鈕位置、色彩階層與名詞保持一致。
- **外部一致性 (External Consistency)**：
  - 遵循作業系統平台規範（iOS HIG、Material Design）與跨工具快捷慣例（如 `Cmd+K` 命令列）。

</div>
<div class="right">

![NS04 Consistency](../../img/ch08/ns_ai_04.jpg)

</div>
</div>
</div>

---

<!-- header: '8.3 可用性測試 (Usability Testing)' -->

## NS05：防錯設計 (Error Prevention)

<div class="card-deck">

> 💡 「比起再怎麼友善詳盡的錯誤訊息，更卓越的設計是透過<strong>審慎的防呆機制</strong>，在第一時間就<strong>防止錯誤發生</strong>。」

<div class="split64">
<div class="left">

### 🛡️ 主動防禦型設計模式
- **輸入約束 (Input Constraints)**：用日曆選擇器與步進器取代自由文字框，物理性杜絕無效日期（如 2 月 30 日或回程早於去程）。
- **主動攔截矛盾**：偵測到信件提到「附件」卻未夾檔時，寄出前主動彈窗提醒。
- **高阻力破壞性確認**：刪除 GitHub Repo 或 Format 磁碟前，強制輸入專案全名才啟用刪除鈕，防止肌肉記憶誤點。
- **智慧預設值**：預填最常見合理參數，並在必填未過驗證前禁用送出鈕。

</div>
<div class="right">

![NS05 Error Prevention](../../img/ch08/ns05_confirmation_dialogs.png)

</div>
</div>
</div>

---

<!-- header: '8.3 可用性測試 (Usability Testing)' -->

## NS06：辨識取代記憶 (Recognition Rather Than Recall)

<div class="card-deck">

> 💡 「透過將物件、操作與選項清晰可視化，將<strong>工作記憶負擔降到最低</strong>；使用者不應被迫背誦指令或跨頁記憶代碼。」

<div class="split64">
<div class="left">

### 👁️ 認知心理學基石與 UI 實踐
- **辨識 (Recognition) vs. 回憶 (Recall)**：
  - **辨識**如選擇題（看見選項即可秒選，大腦極省力）；**回憶**如申論題或空白終端機（憑空背誦最耗能）。
- **四大工程減負實踐**：
  1. 點擊搜尋框自動展開**近期搜尋歷程與熱門建議**。
  2. 城市／機場搜尋提供**自動補全**，免背 3 碼 IATA 代碼。
  3. 檔案清單顯示**縮圖預覽**，而非冷冰冰的檔名。
  4. 反白文字時在游標旁浮現**情境式工具列**，免去多層選單迷航。

</div>
<div class="right">

![NS06 Recognition](../../img/ch08/ns06_search_keyword_retention.png)

</div>
</div>
</div>

---

<!-- header: '8.3 可用性測試 (Usability Testing)' -->

## NS07：彈性與使用效率 (Flexibility & Efficiency of Use)

<div class="card-deck">

> 💡 「<strong>加速器 (Accelerators)</strong>（新手看不見、不干擾新手）能大幅提升資深專家的操作效率，讓系統同時滿足生手與高手。」

<div class="split64">
<div class="left">

### ⚡ 雙軌互動設計哲學 (Dual-Track)
- **生手路徑 (Novice Path)**：直覺圖形選單、引導精靈、明確按鈕標籤，零門檻上手。
- **高手加速器 (Expert Accelerators)**：
  - 全域鍵盤快捷鍵（`Cmd+K` / `Ctrl+S`）、程式碼片段自動展開（Code Snippets）。
  - 多選核取方塊搭配**批次操作列 (Bulk Actions)**，一次處理數十筆資料。
- **漸進式熟練**：在選單旁標註快捷鍵組合，讓新手在日常點擊中自然習得並晉升專家。

</div>
<div class="right">

![NS07 Efficiency](../../img/ch08/ns07_keyboard_shortcuts_snippets.png)

</div>
</div>
</div>

---

<!-- header: '8.3 可用性測試 (Usability Testing)' -->

## NS08：簡約美學設計 (Aesthetic & Minimalist Design)

<div class="card-deck">

> 💡 「介面不應包含無關或極少需要的冗餘資訊；<strong>每一單位多餘的資訊</strong>都在與核心資訊競爭有限注意力，削弱其能見度。」

<div class="split64">
<div class="left">

### 🎨 極大化訊噪比與漸進式揭露
- **訊噪比 (Signal-to-Noise Ratio, SNR)**：
  - **訊號 (Signal)**：與當前任務決策直接相關的關鍵資訊與主按鈕 (CTA)。
  - **雜訊 (Noise)**：喧賓奪主的裝飾外框、底層資料庫代碼、冗長官樣文案與閃爍廣告。
- **漸進式揭露 (Progressive Disclosure)**：
  - 首層畫面僅展示 80% 使用者最常用的核心指標與功能。
  - 將低頻率專業參數優雅收納於「進階設定 (Advanced)」摺疊區或下鑽報表。

</div>
<div class="right">

![NS08 Minimalist](../../img/ch08/ns08_excessive_info_gates.png)

</div>
</div>
</div>

---

<!-- header: '8.3 可用性測試 (Usability Testing)' -->

## NS09：協助使用者辨識、診斷與修復錯誤

<div class="card-deck">

> 💡 「錯誤訊息應以<strong>平易白話</strong>表達（絕不出現晦澀代碼），<strong>精確指出具體成因</strong>，並<strong>建設性地提出修復方案</strong>。」

<div class="split64">
<div class="left">

### 🩹 卓越錯誤訊息三大黃金法則
- ❌ **災難反例**：`Error 0x80004005: Unexpected runtime exception` 或只顯示「密碼強度不足」（不講缺什麼）。
- ✅ **1. 平易白話**：*「我們無法為您的信用卡完成扣款。」*
- ✅ **2. 精確具體成因**：*「您輸入的有效期限 (05/23) 已經過期。」*（或明確指出「密碼缺少至少 1 個大寫字母」）。
- ✅ **3. 建設性修復出口**：提供一鍵按鈕（`[更新付款資訊]`、404 頁面提供搜尋框與返回首頁），絕不讓使用者停在死胡同，更不可懲罰性清空整張表單！

</div>
<div class="right">

![NS09 Error Recovery](../../img/ch08/ns09_error_404_recovery.png)

</div>
</div>
</div>

---

<!-- header: '8.3 可用性測試 (Usability Testing)' -->

## NS10：說明文件與求助支援 (Help & Documentation)

<div class="card-deck">

> 💡 「系統最好無需手冊即可直覺操作，但必要時仍須提供<strong>易於搜尋、聚焦使用者任務、步驟具體且精簡</strong>的說明支援。」

<div class="split64">
<div class="left">

### 📖 現代嵌入式說明三大典範
- **告別百頁靜態 PDF**：沒有人想在卡關時下載 180 頁管理員手冊來翻找解答！
- **1. 情境式微提示 (Contextual Tooltips)**：在專有欄位（如 API Key、2FA）旁放小問號 `?`，懸停即顯簡明範例。
- **2. 互動式新手導覽 (Interactive Onboarding)**：透過聚光燈高亮與步進卡引導實作，並提供「跳過導覽 (Skip)」出口。
- **3. 任務導向知識庫**：依使用者想完成的「具體任務目標」分類檢索，而非依後端模組名稱排版。

</div>
<div class="right">

![NS10 Help & Onboarding](../../img/ch08/ns10_onboarding_tutorial_modes.png)

</div>
</div>
</div>

---

<!-- header: '8.3 可用性測試 (Usability Testing)' -->

## 互動式實驗室：Nielsen 十大啟發原則情境診斷挑戰

<div class="td-quiz-stage" id="nielsen-quiz-lab">
<div class="shrink-toolbar">
  <div class="shrink-toolbar-group">
    <span style="font-size:13px;font-weight:700;color:#0b3c5d;">🎯 請為以下 5 個真實介面情境點選最對應的 Nielsen 啟發原則：</span>
  </div>
  <div class="shrink-toolbar-group">
    <button type="button" class="shrink-btn is-primary" id="ns-check-btn">✅ 送出核對</button>
    <button type="button" class="shrink-btn" id="ns-explain-btn">💡 顯示解析</button>
    <button type="button" class="shrink-btn" id="ns-reset-btn">↺ 重設</button>
  </div>
</div>

<div class="td-quiz-list" style="display:flex;flex-direction:column;gap:6px;margin-top:6px;">
  <div class="td-quiz-row" data-ans="NS04" style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:7px 10px;background:#fff;border-radius:8px;border:1px solid #cbd5e1;font-size:13.5px;">
    <div><strong>1.</strong> 不同頁面的「儲存」按鈕顏色、位置與用語都不同<div class="td-explain" style="display:none;color:#0369a1;font-size:12px;margin-top:2px;">💡 違反 <strong>NS04 一致性與標準性</strong>：相同操作應維持一致視覺與位置。</div></div>
    <div style="display:flex;gap:4px;flex-shrink:0;"><button type="button" class="td-opt-btn">NS03</button><button type="button" class="td-opt-btn">NS04</button><button type="button" class="td-opt-btn">NS05</button><button type="button" class="td-opt-btn">NS08</button><button type="button" class="td-opt-btn">NS09</button></div>
  </div>
  <div class="td-quiz-row" data-ans="NS03" style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:7px 10px;background:#fff;border-radius:8px;border:1px solid #cbd5e1;font-size:13.5px;">
    <div><strong>2.</strong> 刪除信件後底部立刻跳出「復原 (Undo)」提示列<div class="td-explain" style="display:none;color:#0369a1;font-size:12px;margin-top:2px;">💡 符合 <strong>NS03 使用者控制與自由度</strong>：提供即時緊急出口降低誤刪焦慮。</div></div>
    <div style="display:flex;gap:4px;flex-shrink:0;"><button type="button" class="td-opt-btn">NS03</button><button type="button" class="td-opt-btn">NS04</button><button type="button" class="td-opt-btn">NS05</button><button type="button" class="td-opt-btn">NS08</button><button type="button" class="td-opt-btn">NS09</button></div>
  </div>
  <div class="td-quiz-row" data-ans="NS05" style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:7px 10px;background:#fff;border-radius:8px;border:1px solid #cbd5e1;font-size:13.5px;">
    <div><strong>3.</strong> 刪除專案前強制要求輸入專案全名才啟用刪除按鈕<div class="td-explain" style="display:none;color:#0369a1;font-size:12px;margin-top:2px;">💡 符合 <strong>NS05 防錯設計</strong>：針對不可逆破壞性操作加入高阻力防呆。</div></div>
    <div style="display:flex;gap:4px;flex-shrink:0;"><button type="button" class="td-opt-btn">NS03</button><button type="button" class="td-opt-btn">NS04</button><button type="button" class="td-opt-btn">NS05</button><button type="button" class="td-opt-btn">NS08</button><button type="button" class="td-opt-btn">NS09</button></div>
  </div>
  <div class="td-quiz-row" data-ans="NS08" style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:7px 10px;background:#fff;border-radius:8px;border:1px solid #cbd5e1;font-size:13.5px;">
    <div><strong>4.</strong> 首頁塞滿閃爍廣告、底層資料庫代碼與數十個無關按鈕<div class="td-explain" style="display:none;color:#0369a1;font-size:12px;margin-top:2px;">💡 違反 <strong>NS08 簡約美學設計</strong>：冗餘雜訊嚴重稀釋核心任務能見度。</div></div>
    <div style="display:flex;gap:4px;flex-shrink:0;"><button type="button" class="td-opt-btn">NS03</button><button type="button" class="td-opt-btn">NS04</button><button type="button" class="td-opt-btn">NS05</button><button type="button" class="td-opt-btn">NS08</button><button type="button" class="td-opt-btn">NS09</button></div>
  </div>
  <div class="td-quiz-row" data-ans="NS09" style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:7px 10px;background:#fff;border-radius:8px;border:1px solid #cbd5e1;font-size:13.5px;">
    <div><strong>5.</strong> 註冊時僅顯示「Error 0x800A：密碼無效」卻沒說明缺少哪項條件<div class="td-explain" style="display:none;color:#0369a1;font-size:12px;margin-top:2px;">💡 違反 <strong>NS09 協助辨識、診斷與修復錯誤</strong>：須以白話說清成因並給解法。</div></div>
    <div style="display:flex;gap:4px;flex-shrink:0;"><button type="button" class="td-opt-btn">NS03</button><button type="button" class="td-opt-btn">NS04</button><button type="button" class="td-opt-btn">NS05</button><button type="button" class="td-opt-btn">NS08</button><button type="button" class="td-opt-btn">NS09</button></div>
  </div>
</div>
<div class="shrink-banner" id="ns-feedback" style="margin-top:8px;">👆 請點選各題對應的原則代碼，再按「✅ 送出核對」！</div>
</div>

---

<!-- header: '8.3 可用性測試 (Usability Testing)' -->

## 三大可用性評估方法：啟發式檢視、走道測試與 A/B 測試

<div class="card-deck">

> 💡 結合專家檢視、低成本走道測試與線上數據分流，無須百萬實驗室即可全面把關體驗！

<div class="split55">
<div class="left" style="font-size:0.86em; line-height:1.38;">

### 🧪 三種經典可用性測試方式
1. **啟發式評估 (Heuristic Evaluation)**：由 3~5 位專家依 **Nielsen 十大原則**檢視介面並標記嚴重度。
2. **Hallway 走道測試 (Hallway Testing)**：隨機邀 **5~6 位非專案人員**操作並「放聲思考 (Think Aloud)」。**Nielsen 實證**：測 **5 位**即可揪出 **80% 以上**嚴重盲點！
3. **A/B 測試法 (A/B Testing)**：將 **A（控制組）與 B（實驗組）** 線上隨機分流，依**點擊率 (CTR) 與轉換率 (CVR)** 統計顯著性選出最佳設計！

</div>
<div class="right">

![A/B Testing Flow](../../img/ch08/ab_testing_flow.svg)

</div>
</div>
</div>

---

<!-- header: '8.3 可用性測試 (Usability Testing)' -->

## 概念核對問答 (CCQ 3)

<div class="ccq-columns">
<div class="ccq-text">

<!-- id: sqa-ch08-ccq3 -->
**問題情境**：  
使用者在某網站註冊設定密碼時，系統僅冷冰冰地跳出紅字「❌ 密碼設定強度不足！」，卻沒有說明究竟是「長度未滿 8 碼」、「缺少大寫字母」還是「缺少特殊符號」，導致使用者反覆盲目重試。請問這主要違反了 Jakob Nielsen 十大可用性原則中的哪一項？

- **A)** 原則 3：使用者控制與自由 (User control and freedom)
- **B)** 原則 7：彈性與使用效率 (Flexibility and efficiency of use)
- **C)** 原則 8：美學與極簡設計 (Aesthetic and minimalist design)
- **D)** 原則 9：幫助使用者辨識、診斷並修復錯誤 (Help users recover from errors)

</div>
<div class="ccq-logo">

<a href="https://nlhsueh.github.io/nickedupocket/#/student/sqa-ch08-ccq3" target="_blank"><img src="../../img/ch08/sqa-ch08-ccq3.png" alt="QR Code" /></a>

</div>
</div>

---

<!-- _class: lead -->
<!-- header: '8.4 效能測試與負載工程' -->

# **8.4 效能測試與負載工程 (Performance & Load Testing)**

> 「功能正確只是入場券；當雙 11 零點 10 萬人同時按下結帳時，  
> 系統是優雅承載，還是瞬間雪崩當機？這就是效能工程的戰場。」

---

<!-- header: '8.4 效能測試與負載工程' -->

## 效能測試四大類型與四大核心術語

<div class="card-deck">

> 💡 釐清「負載測試」與「壓力測試」差異，掌握回應時間、延遲、吞吐量與延展性四大核心指標。

<div class="two-columns">
<div class="card" style="font-size:0.86em; line-height:1.38;">

### 📊 效能測試四大測試型態
- **1. 負載測試 (Load)**：驗證系統能否承受**預期目標負載**（如 10 萬人在線）並符合 SLA。
- **2. 壓力測試 (Stress)**：超越設計負荷持續加壓測出**系統極限**，觀察崩潰點與降級復原力。
- **3. 突波測試 (Spike)**：模擬瞬間極端洪峰流量（如演唱會搶票、雙 11 零點）。
- **4. 浸泡 / 耐久測試 (Soak)**：常態負載長時間運行（24~72h），專抓**記憶體洩漏**與連線池耗盡。

</div>
<div class="card" style="font-size:0.86em; line-height:1.38;">

### 🔑 效能測試四大核心名詞
- **回應時間 (Response Time)**：處理單一請求總耗時（電商黃金法則：超過 **8 秒**放棄率飆升）。
- **網路延遲 (Latency)**：網路傳輸耗時；網路慢須從 CDN 或網路架構改善。
- **吞吐量 (Throughput)**：每秒可成功處理之交易量 (RPS / TPS)。
- **延展性 (Scalability)**：
  - **垂直 (Up)**：升級單機硬體；**水平 (Out)**：增加機器 + NLB。⚠️ *若瓶頸在 DB，盲目加機器仍延展不開！*

</div>
</div>
</div>

---

<!-- header: '8.4 效能測試與負載工程' -->

## 為什麼效能測試既昂貴又困難？何時該開始執行？

<div class="card-deck">

> 💡 許多團隊低估了效能測試的工程複雜度，直到上線前夕才倉促加壓而釀成災難。

<div class="two-columns">
<div class="card">

### 💰 為什麼效能測試「並不便宜」？
1. **商用壓測工具與雲端發壓節點昂貴**。
2. **準備擬真測試資料極度耗時**（如百萬筆不重複的會員與訂單資料，避免全部命中資料庫快取而失真）。
3. **建置等比例測試環境 (Staging) 成本高昂**：
   - 若生產環境是大型主機或高規叢集，很難再買一套一模一樣的硬體專供測試。
4. **執行壓測時需獨佔資源**：
   - 壓測期間往往必須暫停其他團隊對共用測試環境與網路的使用。
5. **跨職能專家協同成本高**：
   - 必須動員 **DBA（資料庫管理師）、網管人員、後端開發者与測試工程師**共同監控與調校。

</div>
<div class="card">

### 🧩 為什麼效能測試「並不容易」？何時執行？
- **四大工程難點**：
  1. **軟體必須是最終版本**：微小的程式碼修改都可能劇烈改變效能表現。
  2. **真實行為模擬不易**：必須考慮使用者的**思考時間 (Think Time，如線上考試閱讀題目的停頓)**，並釐清檔案上下傳考驗的是系統效能還是網路頻寬。
  3. **瓶頸歸因困難**：當效能低落時，瓶頸究竟在 CPU、記憶體、DB 鎖定、網路，還是壓測軟體本身？
  4. **跨角色溝通挑戰**：如何說服管理層採購硬體？如何拿數據說服工程師重構慢查詢？
- **⏱️ 何時開始？** 雖屬系統測試，但應**盡早於模組開發期先行檢測核心瓶頸**；正式系統壓測則在軟硬體與網路環境皆安裝就緒後，「**壓測 ➔ 調校 (Tuning) ➔ 再壓測**」反覆迭代進行！

</div>
</div>
</div>

---

<!-- header: '8.4 效能測試與負載工程' -->

## 網路流量度量指標與分散式虛擬使用者 (Virtual Users)

<div class="card-deck">

> 💡 工作負載建模前，須釐清 Visit、Session、Page View 與 Hit 定義，並透過分散式負載產生器模擬併發。

<div class="two-columns">
<div class="card" style="font-size:0.84em; line-height:1.36;">

### 📏 常用流量與會話度量指標
- **拜訪人數 (Visits / Unique Visitors)**：獨立造訪使用者**人數**。
- **會話人次 (Sessions)**：進入系統完成一連串操作的**人次**（常以 30 分鐘無動作超時）。
- **頁面瀏覽數 (Page Views)**：被觀看之**網頁數**（非人次！`Page Views / Session` 越高代表每次逛越多頁）。
- **請求數 (Requests / Hits)**：載入頁面觸發之所有 HTML/JS/CSS/圖片/API **HTTP 請求總數**（1 頁可生 30 Hits，故 **Hit 高 ≠ 人數多**）。
- **其他指標**：尖峰 Session 數、思考時間 (Think Time)、同時上線數 (Concurrent Users)。

</div>
<div class="card" style="font-size:0.84em; line-height:1.34;">

### 🤖 虛擬使用者 (VUs) 與分散式加壓
- 以 **Load Generator** 模擬上萬 **VUs**，單機不足時採 **Master-Slave 分散式加壓**：

<div style="display:flex; flex-direction:column; gap:6px; align-items:center; margin-top:4px;">
  <img src="../../img/ch08/HJEFskS4T.png" alt="Virtual Users" style="max-height:150px; width:96%; object-fit:contain;" />
  <img src="../../img/ch08/BkJb3JSET.png" alt="Distributed Load Generators" style="max-height:150px; width:96%; object-fit:contain;" />
</div>

</div>
</div>
</div>

---

<!-- header: '8.4 效能測試與負載工程' -->

## 效能測試三階段生命週期 (1)：規劃階段與工作負載建模

<div class="card-deck">

> 💡 效能測試分為「**規劃 (Planning) ➔ 執行 (Execution) ➔ 分析 (Analysis)**」三階段；成敗取決於負載真實度！

<div class="two-columns">
<div class="card" style="font-size:0.85em; line-height:1.38;">

### 📋 1. 使用輪廓 (Usage Profile) 與負載建模
- **為何不能單點暴力狂轟？** 真實系統操作比例不同，單點狂轟無法反映真實 DB 鎖定與快取命中率。
- **電商平時輪廓**：瀏覽 `70%`、搜尋 `20%`、購物車與結帳 `10%`。
- **📝 線上考試系統使用輪廓**：
  - **開考前 3 分鐘**：`90%` 集中登入與載入試卷（高併發讀取）。
  - **考試中**：每隔 30~60 秒（**須加 Think Time**）暫存單題作答。
  - **結束前 1 分鐘**：`85%` 同時交卷寫入成績（高併發 DB 寫入）。

</div>
<div class="card" style="font-size:0.85em; line-height:1.38;">

### 📈 2. 三段式加壓曲線 (Ramping Strategy)
1. **上線暖身期 (Ramp-up)**：流量平滑爬升（如 2 分鐘升至 `500 VUs`），觀察系統隨負載變化。
2. **高峰持壓期 (Peak Load)**：維持目標尖峰一段時間（如 `500 VUs` 持續 10 分鐘）驗穩定態。
3. **散場冷卻期 (Ramp-down)**：流量歸零，檢驗記憶體、執行緒與 DB Pool 是否正常釋放。
- **🛡️ 執行鐵律**：**壓測必須與系統監控同步進行**（CPU、RAM、DB Pool、網路），並設定硬性 **Thresholds**！

</div>
</div>
</div>

---

<!-- header: '8.4 效能測試與負載工程' -->

## 效能測試三階段生命週期 (2)：三大黃金指標與飽和點分析

<div class="card-deck">

> 💡 揚棄「平均數陷阱」，從**延遲分位數 (P<sub>95</sub>/P<sub>99</sub>)**、**吞吐量高原**與**錯誤率**找出系統飽和點！

<div class="two-columns">
<div class="card" style="font-size:0.85em; line-height:1.36;">

### 🥇 三大黃金指標與飽和點 (`Saturation Point`)
1. **延遲分位數 (`P95` / `P99` Latency)**：平均值易掩蓋異常；**P<sub>95</sub> / P<sub>99</sub> 長尾延遲**才反映高壓下真實體驗。
2. **吞吐量與飽和點 (`RPS & Saturation`)**：當 **RPS 達高原不再上升且延遲指數飆升**，該拐點即系統容量極限（**飽和點**）。
3. **系統錯誤率 (`Error Rate`)**：監控 HTTP 5xx、Timeout 與拒絕連線比例。
- **🔍 關聯排查**：比對飽和瞬間 CPU 是否 > 80%、頻繁 GC、DB 慢查詢或鎖定等待。

</div>
<div class="card">

<img src="../../img/ch08/performance_testing_three_golden_metrics.jpg" alt="Three Golden Metrics" style="max-height:225px; width:100%; object-fit:contain; margin:0 auto 8px auto; display:block;" />

<div style="display:flex; gap:8px; align-items:center; justify-content:center;">
  <img src="../../img/ch08/rkdcnyBET.png" alt="Response Time Curve" style="max-height:175px; width:49%; object-fit:contain;" />
  <img src="../../img/ch08/BJpnnkBVa.png" alt="CPU vs Response Time" style="max-height:175px; width:49%; object-fit:contain;" />
</div>

</div>
</div>
</div>

---

<!-- header: '8.4 效能測試與負載工程' -->

## 現代壓測雙流派對決：Grafana k6 (Load as Code) vs. Apache JMeter

<div class="card-deck">

> 💡 掌握雲原生程式化壓測 **k6** 與企業級 GUI 壓測 **Apache JMeter** 的雙軌實戰技能！

<div class="two-columns">
<div class="card" style="font-size:0.84em;">

### 🚀 雲原生流派：k6 (`Load as Code`)
- JS/TS 腳本納 Git 版控、Go 引擎單機上萬 VUs、原生 CI **`thresholds` 阻斷**：
```javascript
export const options = {
  stages: [
    { duration: '30s', target: 20 },  // Ramp-up
    { duration: '1m',  target: 100 }, // Peak Load
    { duration: '20s', target: 0 },   // Ramp-down
  ],
  thresholds: { http_req_duration: ['p(95)<250', 'p(99)<500'], http_req_failed: ['rate<0.01'] },
};
export default function () {
  const res = http.post('http://localhost:8080/api/v1/orders');
  check(res, { 'HTTP 200': (r) => r.status === 200 });
  sleep(0.1); // Think Time
}
```

</div>
<div class="card" style="font-size:0.84em; line-height:1.38;">

### 🖥️ 企業級流派：Apache JMeter
- **核心觀念辨析**：
  - 由 **Apache 基金會**開發之開源 Java 工具。
  - **Thread Group**：代表壓測端模擬之**虛擬使用者並發數**（非受測系統多工開關）。
  - **Test Script Recorder**：內建 HTTP Proxy **錄製回放**，可正則過濾圖片等靜態資源。
  - **Listeners**：提供彙總報告與延遲分佈圖表。
- **🛠️ JMeter 四步壓測實務 (`Lab 12 補充`)**：
  1. 依角色配置擬真劇本 ➔ 2. 錄製並參數化 ➔ 3. 同步監控 AP/DB/網路 ➔ 4. 交叉比對分析瓶頸。

</div>
</div>
</div>

---

<!-- header: '8.4 效能測試與負載工程' -->

## 互動式實驗室：系統加壓與飽和點 (Saturation Point) 模擬器

<div class="bva-interactive-stage" id="perf-sat-lab">
<div class="shrink-toolbar">
  <div class="shrink-toolbar-group">
    <button type="button" class="shrink-btn is-active" data-vu="0">① 50 VUs (輕載)</button>
    <button type="button" class="shrink-btn" data-vu="1">② 250 VUs (常態)</button>
    <button type="button" class="shrink-btn" data-vu="2">③ 500 VUs (高壓)</button>
    <button type="button" class="shrink-btn" data-vu="3">④ 800 VUs (飽和拐點)</button>
    <button type="button" class="shrink-btn" data-vu="4">⑤ 1200 VUs (雪崩)</button>
  </div>
  <div class="shrink-toolbar-group">
    <button type="button" class="shrink-btn is-primary" id="perf-next-btn">⚡ 逐步加壓</button>
    <button type="button" class="shrink-btn" id="perf-reset-btn">↺ 重設</button>
  </div>
</div>

<div class="two-columns-64" style="margin-top:8px;">
  <div class="card" style="padding:10px 14px;">
    <svg viewBox="0 0 480 230" width="480" height="215" style="display:block;max-width:100%;height:auto;margin:0 auto;" font-family="sans-serif">
      <rect x="44" y="14" width="416" height="176" fill="#f8fafc" stroke="#cbd5e1"/>
      <line x1="44" y1="58" x2="460" y2="58" stroke="#e2e8f0" stroke-dasharray="4"/>
      <line x1="44" y1="102" x2="460" y2="102" stroke="#e2e8f0" stroke-dasharray="4"/>
      <line x1="44" y1="146" x2="460" y2="146" stroke="#e2e8f0" stroke-dasharray="4"/>
      <line x1="356" y1="14" x2="356" y2="190" stroke="#f59e0b" stroke-width="2" stroke-dasharray="5"/>
      <text x="356" y="26" text-anchor="middle" font-size="10.5" font-weight="700" fill="#b45309">飽和拐點 (800 VUs)</text>
      <!-- RPS Curve (blue) -->
      <polyline points="60,175 158,125 258,64 356,36 446,42" fill="none" stroke="#0284c7" stroke-width="3"/>
      <!-- P95 Latency Curve (red) -->
      <polyline points="60,180 158,172 258,154 356,110 446,24" fill="none" stroke="#dc2626" stroke-width="3"/>
      <!-- Active Marker -->
      <line id="perf-vline" x1="60" y1="14" x2="60" y2="190" stroke="#0f172a" stroke-width="1.5" stroke-dasharray="3"/>
      <circle id="perf-dot-rps" cx="60" cy="175" r="6" fill="#0284c7" stroke="#fff" stroke-width="2"/>
      <circle id="perf-dot-lat" cx="60" cy="180" r="6" fill="#dc2626" stroke="#fff" stroke-width="2"/>
      <!-- Axes labels -->
      <text x="60" y="206" text-anchor="middle" font-size="10.5" fill="#475569">50</text>
      <text x="158" y="206" text-anchor="middle" font-size="10.5" fill="#475569">250</text>
      <text x="258" y="206" text-anchor="middle" font-size="10.5" fill="#475569">500</text>
      <text x="356" y="206" text-anchor="middle" font-size="10.5" font-weight="700" fill="#b45309">800</text>
      <text x="446" y="206" text-anchor="middle" font-size="10.5" fill="#475569">1200 VUs</text>
      <text x="60" y="224" font-size="11" font-weight="700" fill="#0284c7">━ 吞吐量 (RPS)</text>
      <text x="180" y="224" font-size="11" font-weight="700" fill="#dc2626">━ P95 延遲 (ms)</text>
    </svg>
  </div>
  <div class="card" style="font-size:0.84em; line-height:1.42;">
    <h3 style="margin:0 0 6px 0;" id="perf-stage-title">① 輕載暖身 (50 VUs)</h3>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:8px;">
      <div style="background:#f0f9ff;padding:6px 8px;border-radius:6px;"><div style="font-size:11px;color:#0369a1;">吞吐量 (RPS)</div><div id="perf-rps" style="font-size:17px;font-weight:800;color:#0c4a6e;">120 /s</div></div>
      <div style="background:#fef2f2;padding:6px 8px;border-radius:6px;"><div style="font-size:11px;color:#b91c1c;">P95 延遲</div><div id="perf-lat" style="font-size:17px;font-weight:800;color:#991b1b;">45 ms</div></div>
      <div style="background:#f8fafc;padding:6px 8px;border-radius:6px;"><div style="font-size:11px;color:#475569;">CPU 使用率</div><div id="perf-cpu" style="font-size:17px;font-weight:800;color:#1e293b;">15%</div></div>
      <div style="background:#f0fdf4;padding:6px 8px;border-radius:6px;"><div style="font-size:11px;color:#15803d;">錯誤率 (5xx)</div><div id="perf-err" style="font-size:17px;font-weight:800;color:#166534;">0.00%</div></div>
    </div>
    <div id="perf-diag" style="font-size:12.5px;color:#334155;">系統資源極度充裕，吞吐量隨 VUs 線性成長，延遲平穩低於 50ms。</div>
  </div>
</div>
<div class="shrink-banner" id="perf-banner" style="margin-top:8px;">👆 點擊上方負載階梯或「⚡ 逐步加壓」，觀察 RPS 高原與 P95 延遲指數拐點如何出現！</div>
</div>

---

<!-- header: '8.4 效能測試與負載工程' -->

## 概念核對問答 (CCQ 4)

<div class="ccq-columns">
<div class="ccq-text">

<!-- id: sqa-ch08-ccq4 -->
**問題情境**：  
在規劃與執行 Web 系統的效能與壓力測試時，關於工作負載指標與測試執行原則，下列哪一項敘述是**最正確**的？

- **A)** 網站的 Hit (請求點擊數) 越高代表獨立造訪人數越多，且壓力測試應與伺服器系統監控分開執行以免干擾數據
- **B)** 使用輪廓 (Usage Profile) 是設計工作流量的重要依據，且 `Page View / Session` 越高代表每次進入系統瀏覽越多網頁
- **C)** JMeter 中的 Thread (執行緒) 數量是指受測伺服器端是否開啟多工模式，且 JMeter 不具備錄製回放 (Record & Replay) 功能
- **D)** 當系統達到飽和點 (Saturation Point) 時，吞吐量 (RPS) 會持續線性暴增，而回應時間則會保持平坦不變

</div>
<div class="ccq-logo">

<a href="https://nlhsueh.github.io/nickedupocket/#/student/sqa-ch08-ccq4" target="_blank"><img src="../../img/ch08/sqa-ch08-ccq4.png" alt="QR Code" /></a>

</div>
</div>

---

<!-- _class: lead -->
<!-- header: '8.5 其他關鍵非功能測試與最佳實務' -->

# **8.5 其他關鍵非功能測試概覽與最佳實務**

> 「除了 Web、可用性與效能，企業系統上線前還須守住**相容性、安全性與回復性**三道防線——  
> 本節聚焦核心風險概念與實務最佳作法。」

---

<!-- header: '8.5 其他關鍵非功能測試與最佳實務' -->

## 非功能性品質三道防線：相容性 × 安全性 × 回復性

<div class="card-deck">

> 💡 三大非功能品質面向各自防堵不同維度的上線災難，最佳實務是將其納入 **CI/CD 品質門檻 (Quality Gate)** 自動化常態執行！

<div class="split55">
<div class="left" style="font-size:0.86em; line-height:1.42;">

### 🛡️ 三道防線核心定位與共通實務
- **🌐 相容性防線（到處都能穩跑）**：防堵不同 OS、瀏覽器引擎與行動裝置造成的版面破版或 API 失靈。
- **🔐 安全性防線（壞人攻不進去）**：防堵越權、SQL 注入與漏洞套件；導入 **DevSecOps 左移掃描**。
- **🔄 回復性防線（壞了也能自癒）**：確保斷電、斷網或 DB 當機時資料不遺失 (`RPO`)、服務速復原 (`RTO`)。
- 🎯 **實務心法**：不必等到上線前人工苦測，利用多瀏覽器矩陣、自動化安全掃描與定期故障演練常態把關！

</div>
<div class="right">

![Non-Functional Quality Shield](../../img/ch08/nfr_shield_overview.svg)

</div>
</div>
</div>

---

<!-- header: '8.5 其他關鍵非功能測試與最佳實務' -->

## 1. 相容性測試概覽與最佳實務 (Compatibility)

<div class="card-deck">

> 💡 檢驗系統在各種硬體、作業系統、資料庫、瀏覽器與不同軟體版本間的交互運作一致性。

<div class="two-columns">
<div class="card" style="font-size:0.85em; line-height:1.38;">

### 🌐 多維度環境與網頁相容性
- **系統基礎設施**：x86 / ARM、Linux / Windows / macOS、不同資料庫與 Web 伺服器，以及新舊版 API 向後相容。
- **網頁與行動端**：跨瀏覽器引擎（Chrome Blink、Safari WebKit、Firefox Gecko）視覺與 JS 行為一致、RWD 手機碎片化與弱網環境。

</div>
<div class="card" style="font-size:0.85em; line-height:1.38;">

### 🏅 官方認證測試與最佳實務
- **認證測試 (Certification Testing)**：由原廠（如 Oracle / MS SQL Server）發布**官方相容性認證矩陣**，供企業升級合規依據。
- **最佳實務**：依真實用戶流量統計鎖定前 95% 瀏覽器／裝置組合，結合 **Playwright Projects 矩陣**與雲端真機農場在 CI 平行驗證。

</div>
</div>
</div>

---

<!-- header: '8.5 其他關鍵非功能測試與最佳實務' -->

## 2. 安全性測試概覽與 DevSecOps 最佳實務 (Security)

<div class="card-deck">

> 💡 切換為攻擊者思維，驗證系統「無法被誘導做不該做的事」——結合 **OWASP Top 10** 與 **SAST / DAST / SCA / Fuzzing** 左移防禦！

<div class="two-columns">
<div class="card" style="font-size:0.84em; line-height:1.36;">

### 🚨 OWASP 核心風險與防禦鐵律
- **高頻致命漏洞**：**A01 失效存取控制**（水平/垂直越權）、**A02 加密失效**、**A03 注入攻擊**（SQLi / XSS）、**A05 設定缺陷**、**A06 含 CVE 過時套件**（如 `Log4j`）。
- **鐵律：永不信任外部輸入**！SQL 一律用 `PreparedStatement` 參數化查詢取代字串拼接：
```java
String sql = "SELECT * FROM users WHERE user=? AND pass=?";
PreparedStatement ps = conn.prepareStatement(sql);
ps.setString(1, userInput); ps.setString(2, pass);
```

</div>
<div class="card" style="font-size:0.84em; line-height:1.36;">

### 🛡️ DevSecOps 四大掃描與最佳實務
1. **SAST（靜態白箱）**：編譯期掃描原始碼硬編碼金鑰與 SQL 拼接。
2. **DAST（動態黑箱）**：運行期發送惡意 Payload 探測（OWASP ZAP）。
3. **SCA（軟體成分分析）**：掃描 `pom.xml` 比對 NVD 攔截 CVE 套件。
4. **Fuzzing（模糊測試）**：以 **Google Jazzer** 突變輸入挖掘崩潰 (`Lab 13`)。
- **門檻最佳實務**：結合 **STRIDE 威脅建模**，凡 **CVSS > 7.0 (High/Critical)** 強制阻斷發布！

</div>
</div>
</div>

---

<!-- header: '8.5 其他關鍵非功能測試與最佳實務' -->

## 概念核對問答 (CCQ 5)

<div class="ccq-columns">
<div class="ccq-text">

<!-- id: sqa-ch08-ccq5 -->
**問題情境**：  
在 DevSecOps 安全測試流水線中，若團隊希望能自動掃描專案 `pom.xml` 中所引入的第三方開源函式庫（例如檢查是否誤用了含有已知 CVE 高風險漏洞的舊版 `Log4j` 套件），應該優先採用下列哪一種安全測試技術？

- **A)** SAST (Static Application Security Testing，靜態應用安全測試)
- **B)** DAST (Dynamic Application Security Testing，動態應用安全測試)
- **C)** SCA (Software Composition Analysis，軟體成分分析)
- **D)** STRIDE 威脅建模中的 Repudiation (不可否認性檢驗)

</div>
<div class="ccq-logo">

<a href="https://nlhsueh.github.io/nickedupocket/#/student/sqa-ch08-ccq5" target="_blank"><img src="../../img/ch08/sqa-ch08-ccq5.png" alt="QR Code" /></a>

</div>
</div>

---

<!-- header: '8.5 其他關鍵非功能測試與最佳實務' -->

## 3. 回復性與彈性測試概覽與最佳實務 (Resilience)

<div class="card-deck">

> 💡 確保斷電、斷網或 DB 當機時「資料零錯亂、服務時限內自癒」——掌握 **MTBF / RPO / RTO / MTTR** 與混沌工程最佳實務！

<div class="two-columns">
<div class="card" style="font-size:0.84em; line-height:1.36;">

### ⏱️ 四大指標與架構防線
- **MTBF**：平均故障間隔時間（愈長愈穩）。
- **RPO（看過去資料）**：最大可容忍資料遺失窗口（金融 `RPO = 0`）。
- **RTO（看未來停機）**：最大可容忍停機時間；須確保 **`MTTR ≤ RTO`**。
- **四大實戰作法**：**WAL 交易回滾**（防轉帳扣款不一致）、**Resilience4j 斷路器降級**、**主從 Failover 切換**與**混沌工程故障注入** (`Lab 13`)。

</div>
<div class="card" style="font-size:0.84em; line-height:1.36;">

<img src="../../img/ch08/system_resilience_timeline_metrics.jpg" alt="Resilience Timeline Metrics" style="max-height:200px; width:100%; object-fit:contain; margin:0 auto 6px auto; display:block;" />

- **🎯 回復性最佳實務**：定期在 Staging 執行「建立穩態假說 ➔ 注入斷網/殺 Pod ➔ 量測 `MTTR` ➔ 稽核資料一致」四步演練，絕不把備份當成沒測過的安慰劑！

</div>
</div>
</div>

---

<!-- header: '8.5 其他關鍵非功能測試與最佳實務' -->

## 概念核對問答 (CCQ 6)

<div class="ccq-columns">
<div class="ccq-text">

<!-- id: sqa-ch08-ccq6 -->
**問題情境**：  
某銀行核心轉帳系統在災難復原規格書中規定：「當主機房發生斷電災難時，備援機房必須在 **3 分鐘內**完成切換並恢復對外轉帳服務；且已確認之交易紀錄**不允許遺失任何一筆（0 秒資料遺失）**。」請問這兩項要求依序對應至哪兩個回復性指標？

- **A)** MTBF = 3 分鐘，MTTR = 0 秒
- **B)** RPO = 3 分鐘，RTO = 0 秒
- **C)** RTO = 3 分鐘，RPO = 0 秒
- **D)** MTTR = 3 分鐘，MTBF = 0 秒

</div>
<div class="ccq-logo">

<a href="https://nlhsueh.github.io/nickedupocket/#/student/sqa-ch08-ccq6" target="_blank"><img src="../../img/ch08/sqa-ch08-ccq6.png" alt="QR Code" /></a>

</div>
</div>

---

<!-- _class: lead -->
<!-- header: '8.6 驗收測試 (Acceptance Testing)' -->

# **8.6 驗收測試 (Acceptance Testing)**

> 「系統測試證明了工程團隊『把系統做對了』(Verification)；  
> 驗收測試則由客戶與真實使用者親自檢驗『這是不是我們要的系統』(Validation)！」

---

<!-- header: '8.6 驗收測試 (Acceptance Testing)' -->

## 驗收測試全景與四大經典類型

<div class="card-deck">

> 💡 驗收測試是 V 模型最頂層的商業交付關卡，核心目標並非「再找一堆程式 Bug」，而是建立**客戶願意簽署上線的信心**！

<div class="split55">
<div class="left" style="font-size:0.85em; line-height:1.38;">

### 🏛️ 驗收測試四大類型
1. **UAT（使用者驗收測試）**：由客戶／業務代表以真實業務情境核對是否符合商業需求與驗收準則。
2. **OAT（維運驗收測試）**：由維運團隊驗證備份還原、監控告警、日誌稽核與安全合規。
3. **合約與法規驗收**：核對採購合約 SLA、個資法 (GDPR) 或金融／醫療監管條款。
4. **Alpha 測試 vs. Beta 測試**：
   - **Alpha**：開發商內部受控場域模擬真實使用。
   - **Beta**：開放外部早期真實用戶試用（現代常採 **Canary 灰度發布**）。

</div>
<div class="right">

![Acceptance Testing Flow](../../img/ch08/acceptance_testing_flow.svg)

</div>
</div>
</div>

---

<!-- header: '8.6 驗收測試 (Acceptance Testing)' -->

## 驗收準則 (Acceptance Criteria) 與 Go / No-Go 最佳實務

<div class="card-deck">

> 💡 驗收測試最怕陷入「客戶口頭說感覺怪怪的」無止境拉扯；事先約定可量化的**驗收準則**與 **Go / No-Go 門檻**是成功交付的關鍵！

<div class="two-columns">
<div class="card" style="font-size:0.85em; line-height:1.38;">

### 📋 撰寫高品質驗收準則（銜接 8.2 BDD）
- **可測試、無歧義**：直接以 BDD `Given-When-Then` 定義驗收條件（如「滿 1000 元免運費且結帳頁顯示折扣明細」），作為雙方共同完成的定義 (**DoD**)。
- **涵蓋非功能門檻**：除功能外，須明訂效能（`P95 < 300ms`）、可用性與安全無高危漏洞。
- **使用擬真資料 (Production-like Data)**：以脫敏後的真實資料量驗收，避免 10 筆假資料過關、上線 10 萬筆卡死！

</div>
<div class="card" style="font-size:0.85em; line-height:1.38;">

### 🚦 UAT 常見陷阱與 Go / No-Go 檢核清單
- **避開三大陷阱**：❌ 驗收階段才臨時加新需求（應轉為下一版 CR）、❌ 由工程師代打 UAT、❌ 缺乏明確缺失分級標準。
- **✅ 上線 Go / No-Go 簽核清單**：
  - 所有 **P0 / P1（阻斷與嚴重缺陷）** 皆已修復並回歸驗證通過？
  - 關鍵商業流程（UAT）與備份／告警（OAT）皆已實測簽核？
  - 已備妥**回滾計畫 (Rollback Plan)** 與上線初期監控值班機制？

</div>
</div>
</div>

---

<!-- header: '8.7 課堂實習與綜合演練' -->

## 🧪 8.7 課堂實習指引 (LabDemo Ch08 全套實戰演練)

<div class="card-deck">

> 💡 本章對應 `LabDemo` 四大現代系統測試實習模組，從 BDD 活文件、微服務契約與 Playwright，一路涵蓋 k6 壓測、Jazzer 模糊測試與混沌工程！

<div class="two-columns">
<div class="card">

### 🥒 實習 A：BDD、契約與 Web E2E (`u08 / u09`)
- **1. Cucumber BDD 活文件實戰 ([`bmi_cucumber.md`](../../lab.html?file=LabDemo/docs/u09_cucumber_bdd/bmi_cucumber.md))**：
  - 執行 [`RunCucumberTest.java`](../../lab.html?file=LabDemo/src/test/java/u08_cucumber/bmi/RunCucumberTest.java) 與 [`BMICalculatorStepDefs.java`](../../lab.html?file=LabDemo/src/test/java/u08_cucumber/bmi/BMICalculatorStepDefs.java)，觀察 `Scenario Outline` 表格如何自動驅動測試。
  - 延伸體驗電商註冊 ([`Register.java`](../../lab.html?file=LabDemo/src/test/java/u08_cucumber/ecommerce/Register.java))、登入 ([`Login.java`](../../lab.html?file=LabDemo/src/test/java/u08_cucumber/ecommerce/Login.java)) 與購物車 ([`Cart.java`](../../lab.html?file=LabDemo/src/test/java/u08_cucumber/ecommerce/Cart.java)) BDD 劇本。
- **2. Pact 契約與 Playwright E2E (`Lab 11`)**：
  - 手冊：[pact_and_playwright.md](../../lab.html?file=LabDemo/docs/u09_cucumber_bdd/pact_and_playwright.md)
  - 演練 Consumer-Driven `V4Pact` 契約生成，以及 [`BMICalculatorTest.java`](../../lab.html?file=LabDemo/src/test/java/u09_web/bmi/BMICalculatorTest.java) 與 Playwright 自動等待、Trace 錄影！

</div>
<div class="card">

### ⚡ 實習 B：k6 高併發壓測與混沌模糊測試 (`u10`)
- **3. k6 Load as Code 效能工程 (`Lab 12`)**：
  - 手冊：[k6_load_testing.md](../../lab.html?file=LabDemo/docs/u10_performance/k6_load_testing.md)（附 [jmeter.md](../../lab.html?file=LabDemo/docs/u10_performance/jmeter.md) 補充）
  - 撰寫 `stages`（Ramp-up ➔ Peak ➔ Ramp-down）與 `thresholds` (`p(95)<250`, `rate<0.01`)，實測並觀察飽和點與 P<sub>95</sub>/P<sub>99</sub> 延遲。
- **4. Jazzer 模糊測試與 Resilience4j 混沌注入 (`Lab 13`)**：
  - 手冊：[chaos_and_fuzzing.md](../../lab.html?file=LabDemo/docs/u10_chaos_fuzzing/chaos_and_fuzzing.md)
  - 使用 Google Jazzer 挖掘解析器崩潰漏洞，並以 `@CircuitBreaker` 驗證故障注入下之自動熔斷與降級自癒！

</div>
</div>
</div>

---

<!-- header: '8.7 課堂實習與綜合演練' -->

## 綜合情境演練：六大真實系統之系統測試強化重點

<div class="card-deck">

> 💡 不同業務屬性的系統，其風險命脈截然不同！請分析下列六大真實系統，討論各自最應優先強化的系統測試項目：

| 受測系統名稱 | 首要強化之系統測試維度 | 核心風險與測試設計關鍵考量 |
| :--- | :--- | :--- |
| **1. 數位照片網路沖洗系統** | **可用性 + 效能(大檔吞吐) + 相容性** | 一般民眾操作需直覺防呆（照片裁切預覽可見性）；大量高解析照片同時上傳之網路頻寬與儲存吞吐量；跨手機/瀏覽器相容。 |
| **2. 台北捷運換幣系統** | **可用性 + 實體硬體容錯回復 + 壓力** | 旅客匆忙操作介面須極簡零學習成本；卡幣、缺鈔、斷電時之**硬體狀態回復 (Recoverability)** 與帳務一致；尖峰時段連續操作耐久度。 |
| **3. 自動提款機 (ATM)** | **安全性 + 回復性 (RPO=0) + 流程替代流** | 金融防竄改與通訊加密 (**Security**)；斷電/斷網時**交易絕對原子性與沖正回滾 (WAL, RPO=0)**；密碼錯誤鎖卡、逾時回收鈔券等替代流。 |
| **4. 線上遊戲系統 (LOL)** | **極限效能(低延遲 P<sub>99</sub>) + 突波 + 安全性** | 10 人即時對戰對**網路延遲 (Latency)** 極度敏感；新賽季開服瞬間之**突波測試 (Spike)** 與長時間浸泡測試；防外掛封包竄改 (**Security**)。 |
| **5. 大學聯考電腦閱卷系統** | **功能精準度 (100%) + 批次吞吐 + 回復性** | 計分規則與劃卡異常識別（污損、雙重劃記替代流）**零容錯**；全國數十萬考生試卷集中批次處理效能；閱卷中斷之檢查點續跑回復。 |
| **6. 監理所車輛管理系統** | **安全性(個資/權限) + 整合相容 + 負載** | 涵蓋全國車籍與違規個資，嚴防**越權存取 (Broken Access Control) 與 SQLi**；與警政、稅務、保險跨機關介面契約相容與月底繳稅尖峰負載。 |

</div>

---

<!-- header: '系統測試總結與全景指南' -->

## 系統與驗收測試全景總結矩陣 (System & Acceptance Panorama)

<div class="card-deck" style="font-size:0.9em;">

> 💡 從系統測試（驗證 Verification）到驗收測試（確認 Validation），構成軟體交付真實世界前的完整防線！

| 測試維度 | 核心工程問題 | 代表方法與關鍵指標 | 主流自動化工具鏈 |
| :--- | :--- | :--- | :--- |
| **8.1 系統概論與使用案例** | 端到端旅程與分支是否順暢？ | 全景架構、基本流 (BF) + 替代流 (AF) | 情境測試矩陣 |
| **8.2 Web 測試與 BDD ★** | 規格無歧義？Web E2E 是否穩健？ | Gherkin、POM、Auto-wait、VLM、契約輔助 | **Cucumber, Selenium, Playwright, AI** |
| **8.3 可用性測試 ★** | 使用者操作是否直覺、高效、少錯？ | **Nielsen 十大原則**、5 人走道、**A/B 測試** | 啟發式檢視、A/B 分流平台 |
| **8.4 效能與負載工程 ★** | 高併發下何時飽和？延遲是否達標？ | 負載/壓力/突波/浸泡；**RPS, P<sub>95</sub>/P<sub>99</sub>** | **Grafana k6**, Apache JMeter |
| **8.5 相容 / 安全 / 回復** | 跨環境穩跑？防駭客？斷電能自癒？ | 認證矩陣、**OWASP / CVSS**、**RPO / RTO** | Playwright, ZAP, Jazzer, Resilience4j |
| **8.6 驗收測試** | 系統是否真正滿足商業價值並可簽收？ | **Alpha / Beta**、**UAT / OAT**、Go / No-Go | BDD 活規格、Canary 灰度發布 |

</div>

---

<!-- header: '8.7 課堂實習與綜合演練' -->

## 互動式綜合連連看：全課程測試動作 ⇄ 測試名稱配對挑戰

<div class="bva-interactive-stage" id="course-match-lab">
<div class="shrink-toolbar">
  <div class="shrink-toolbar-group">
    <span style="font-size:13px;font-weight:700;color:#0b3c5d;">🔗 先點左側編號 (1～8)，再點右側對應之測試名稱 (a～h) 完成配對：</span>
  </div>
  <div class="shrink-toolbar-group">
    <button type="button" class="shrink-btn is-primary" id="cm-check-btn">✅ 核對配對</button>
    <button type="button" class="shrink-btn" id="cm-ans-btn">💡 顯示標準答案</button>
    <button type="button" class="shrink-btn" id="cm-reset-btn">↺ 重設</button>
  </div>
</div>

<div class="two-columns-64" style="margin-top:6px; gap:14px;">
  <div id="cm-left-list" style="display:flex;flex-direction:column;gap:5px;">
    <button type="button" class="cm-item cm-left" data-id="1" data-ans="d" style="text-align:left;padding:6px 10px;border-radius:7px;border:1.5px solid #cbd5e1;background:#fff;font-size:13px;cursor:pointer;display:flex;justify-content:space-between;align-items:center;"><span><strong>1.</strong> 將輸入年齡分為無效／兒童／成人／敬老區間，各抽 1 代表值測試</span><span class="cm-badge" style="font-weight:800;color:#0369a1;margin-left:8px;">[ ? ]</span></button>
    <button type="button" class="cm-item cm-left" data-id="2" data-ans="f" style="text-align:left;padding:6px 10px;border-radius:7px;border:1.5px solid #cbd5e1;background:#fff;font-size:13px;cursor:pointer;display:flex;justify-content:space-between;align-items:center;"><span><strong>2.</strong> 針對成績 0～100 專門挑 -1, 0, 1, 99, 100, 101 驗證臨界點</span><span class="cm-badge" style="font-weight:800;color:#0369a1;margin-left:8px;">[ ? ]</span></button>
    <button type="button" class="cm-item cm-left" data-id="3" data-ans="a" style="text-align:left;padding:6px 10px;border-radius:7px;border:1.5px solid #cbd5e1;background:#fff;font-size:13px;cursor:pointer;display:flex;justify-content:space-between;align-items:center;"><span><strong>3.</strong> 故意把程式碼中的 <code>&gt;=</code> 改成 <code>&gt;</code>，檢查測試套件能否抓出突變體</span><span class="cm-badge" style="font-weight:800;color:#0369a1;margin-left:8px;">[ ? ]</span></button>
    <button type="button" class="cm-item cm-left" data-id="4" data-ans="h" style="text-align:left;padding:6px 10px;border-radius:7px;border:1.5px solid #cbd5e1;background:#fff;font-size:13px;cursor:pointer;display:flex;justify-content:space-between;align-items:center;"><span><strong>4.</strong> 用 Mockito 建立 Stub 隔離外部股價 API，驗證模組間介面協作</span><span class="cm-badge" style="font-weight:800;color:#0369a1;margin-left:8px;">[ ? ]</span></button>
    <button type="button" class="cm-item cm-left" data-id="5" data-ans="c" style="text-align:left;padding:6px 10px;border-radius:7px;border:1.5px solid #cbd5e1;background:#fff;font-size:13px;cursor:pointer;display:flex;justify-content:space-between;align-items:center;"><span><strong>5.</strong> 啟動真實瀏覽器自動填表、點擊送出並斷言 DOM 畫面文字</span><span class="cm-badge" style="font-weight:800;color:#0369a1;margin-left:8px;">[ ? ]</span></button>
    <button type="button" class="cm-item cm-left" data-id="6" data-ans="g" style="text-align:left;padding:6px 10px;border-radius:7px;border:1.5px solid #cbd5e1;background:#fff;font-size:13px;cursor:pointer;display:flex;justify-content:space-between;align-items:center;"><span><strong>6.</strong> 線上 50/50 分流比較兩版結帳按鈕的點擊率 (CTR) 與轉換率</span><span class="cm-badge" style="font-weight:800;color:#0369a1;margin-left:8px;">[ ? ]</span></button>
    <button type="button" class="cm-item cm-left" data-id="7" data-ans="b" style="text-align:left;padding:6px 10px;border-radius:7px;border:1.5px solid #cbd5e1;background:#fff;font-size:13px;cursor:pointer;display:flex;justify-content:space-between;align-items:center;"><span><strong>7.</strong> 超越設計負荷持續加壓 VUs，找出系統飽和拐點與崩潰極限</span><span class="cm-badge" style="font-weight:800;color:#0369a1;margin-left:8px;">[ ? ]</span></button>
    <button type="button" class="cm-item cm-left" data-id="8" data-ans="e" style="text-align:left;padding:6px 10px;border-radius:7px;border:1.5px solid #cbd5e1;background:#fff;font-size:13px;cursor:pointer;display:flex;justify-content:space-between;align-items:center;"><span><strong>8.</strong> 由客戶業務代表依驗收準則實測核心流程，決定 Go / No-Go 簽核</span><span class="cm-badge" style="font-weight:800;color:#0369a1;margin-left:8px;">[ ? ]</span></button>
  </div>
  <div id="cm-right-list" style="display:flex;flex-direction:column;gap:5px;">
    <button type="button" class="cm-item cm-right" data-key="a" style="text-align:left;padding:6px 10px;border-radius:7px;border:1.5px solid #cbd5e1;background:#fff;font-size:13px;cursor:pointer;"><strong>a.</strong> 變異測試 (Mutation Testing)</button>
    <button type="button" class="cm-item cm-right" data-key="b" style="text-align:left;padding:6px 10px;border-radius:7px;border:1.5px solid #cbd5e1;background:#fff;font-size:13px;cursor:pointer;"><strong>b.</strong> 壓力測試 (Stress Testing)</button>
    <button type="button" class="cm-item cm-right" data-key="c" style="text-align:left;padding:6px 10px;border-radius:7px;border:1.5px solid #cbd5e1;background:#fff;font-size:13px;cursor:pointer;"><strong>c.</strong> Web 自動化測試 (Selenium / Playwright)</button>
    <button type="button" class="cm-item cm-right" data-key="d" style="text-align:left;padding:6px 10px;border-radius:7px;border:1.5px solid #cbd5e1;background:#fff;font-size:13px;cursor:pointer;"><strong>d.</strong> 等價類分割 (Equivalence Partitioning)</button>
    <button type="button" class="cm-item cm-right" data-key="e" style="text-align:left;padding:6px 10px;border-radius:7px;border:1.5px solid #cbd5e1;background:#fff;font-size:13px;cursor:pointer;"><strong>e.</strong> 使用者驗收測試 (UAT)</button>
    <button type="button" class="cm-item cm-right" data-key="f" style="text-align:left;padding:6px 10px;border-radius:7px;border:1.5px solid #cbd5e1;background:#fff;font-size:13px;cursor:pointer;"><strong>f.</strong> 邊界值分析 (Boundary Value Analysis)</button>
    <button type="button" class="cm-item cm-right" data-key="g" style="text-align:left;padding:6px 10px;border-radius:7px;border:1.5px solid #cbd5e1;background:#fff;font-size:13px;cursor:pointer;"><strong>g.</strong> 可用性測試 (A/B Testing)</button>
    <button type="button" class="cm-item cm-right" data-key="h" style="text-align:left;padding:6px 10px;border-radius:7px;border:1.5px solid #cbd5e1;background:#fff;font-size:13px;cursor:pointer;"><strong>h.</strong> 整合測試 (Integration Testing)</button>
  </div>
</div>
<div class="shrink-banner" id="cm-banner" style="margin-top:6px;">👆 點選左邊 1～8 任一題目，再點右邊 a～h 配對（例如：點 1 再點 d），完成後按「✅ 核對配對」！</div>
</div>

---

<!-- header: '附錄：課堂互動參考解答' -->

## 附錄：課堂互動參考解答

<div class="card-deck">

> 💡 本章課堂互動 (CCQ 1 ～ CCQ 6) 官方標準解答與核心觀念解析總整理。

<div class="two-columns">
<div class="card">

### 🧭 CCQ 1 ～ 3：BDD、AI 畫面模擬與可用性
- **CCQ 1【錯誤 (B)】**：在 Cucumber 中進行多組輸入/輸出參數化測試，應使用 **`Scenario Outline`（情境大綱）搭配 `Examples`（範例表格）**；`Background` 是用於抽取各情境共用的前置步驟。
- **CCQ 2【Browser Subagent 結合 VLM 與 DOM 感知 (C)】**：無頭瀏覽器仍會完整載入 CSS 與 Layout 並光柵化至記憶體；Spectron 專用於跨 Electron 主行程與渲染行程；AI Browser Subagent 結合 VLM 視覺與 DOM 語意，有效攻克脆弱定位器問題。
- **CCQ 3【原則 9：幫助辨識、診斷並修復錯誤 (D)】**：錯誤訊息只告知「密碼強度不足」卻未指出具體缺少的條件與解決方式，違反 Nielsen 第 9 條原則。

</div>
<div class="card">

### 🎯 CCQ 4 ～ 6：效能壓測、資安與災難回復
- **CCQ 4【使用輪廓與 Page View/Session (B)】**：Hit 是一頁觸發的所有請求數，Hit 高不代表人數多；壓測必須與系統監控同步進行；JMeter Thread 代表模擬的虛擬使用者數且內建錄製回放；飽和點後 RPS 停滯且延遲指數飆升。
- **CCQ 5【SCA 軟體成分分析 (C)】**：檢查 `pom.xml` 第三方開源套件是否含已知 CVE 漏洞（如 Log4j）屬於 **SCA (Software Composition Analysis)**；SAST 掃描自有原始碼，DAST 則從外部動態攻擊。
- **CCQ 6【RTO = 3 分鐘，RPO = 0 秒 (C)】**：**RTO (Recovery Time Objective)** 為最大容許停機時間（3 分鐘內恢復服務）；**RPO (Recovery Point Objective)** 為最大容許資料遺失量（0 秒零遺失）。

</div>
</div>
</div>

<script>
(function() {
  function initHeaderDropdown() {
    var sections = [];
    var seenTitles = new Set();
    var slideSections = document.querySelectorAll("section[id]");
    
    // 1. Scan unique section titles and their slide IDs
    slideSections.forEach(function(sec) {
      var header = sec.querySelector("header");
      if (!header) return;
      
      var title = header.textContent.trim();
      title = title.replace(/^[◄◀]\s*/, "").replace(/\s*[►▶]$/, "").trim();
      if (!title || seenTitles.has(title)) return;
      
      seenTitles.add(title);
      sections.push({
        id: sec.id,
        title: title
      });
    });

    if (sections.length === 0) return;

    // Helper to create the dropdown DOM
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
        if (!wasOpen) {
          wrapper.classList.add("is-open");
        }
      });
      
      var dropdown = document.createElement("div");
      dropdown.className = "nav-dropdown";
      
      dropdown.addEventListener("click", function(e) {
        e.stopPropagation();
      });
      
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
        
        item.addEventListener("click", function(e) {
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

    // Close any pinned dropdown when clicking anywhere outside
    document.addEventListener("click", function(e) {
      if (!e.target.closest(".header-nav-wrapper")) {
        document.querySelectorAll(".header-nav-wrapper.is-open").forEach(function(w) {
          w.classList.remove("is-open");
        });
      }
    });

    // 2. Enhance each header element across all slides
    slideSections.forEach(function(sec) {
      var header = sec.querySelector("header");
      if (!header || header.dataset.navEnhanced) return;
      header.dataset.navEnhanced = "true";
      
      var title = header.textContent.trim();
      title = title.replace(/^[◄◀]\s*/, "").replace(/\s*[►▶]$/, "").trim();
      if (!title) return;
      
      header.innerHTML = "";
      var wrapper = createDropdownWrapper(title);
      header.appendChild(wrapper);
    });

    // 3. Auto-link and calibrate section items on the Outline slide (Slide 2)
    var secByNum = {};
    sections.forEach(function(s) {
      var m = s.title.match(/^(\d+\.\d+)\b/);
      if (m && !secByNum[m[1]]) {
        secByNum[m[1]] = s.id;
      }
    });
    var outlineSlide = document.querySelector("section.outline-slide, section[id=\"2\"]");
    if (outlineSlide) {
      outlineSlide.querySelectorAll("li").forEach(function(li) {
        var existingLink = li.querySelector(":scope > a, :scope > strong > a");
        if (existingLink) {
          var m = existingLink.textContent.trim().match(/^(\d+\.\d+)\b/);
          if (m && secByNum[m[1]]) {
            existingLink.href = "#" + secByNum[m[1]];
          }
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

    // 5. Interactive Lab 1: Web E2E Locator & Wait Simulator (8.2)
    var webLab = document.getElementById("web-e2e-lab");
    if (webLab && !webLab.dataset.bound) {
      webLab.dataset.bound = "1";
      var WEB_CASES = [
        {
          bt: "❌ 脆弱寫法：絕對 XPath 綁死 DOM 層級",
          bc: 'driver.findElement(\n  By.xpath("/html/body/div[2]/div/button[1]")\n).click();',
          br: "🔴 FAIL：NoSuchElementException！前端在外層加了一個 <div> 排版，絕對路徑瞬間失效！",
          gt: "✅ 最佳實務：語意定位器 (id / testid) + POM",
          gc: '// POM 封裝語意屬性，不依賴排版階層\nbmiPage.submitButton().click();\n// By.id("submit-btn") / getByRole("button")',
          gr: "🟢 PASS (0.12s)：無論前端怎麼調整版面結構，只要語意 ID 不變就 100% 穩定通過！",
          ban: "💡 原則 1 驗證：優先使用 id / data-testid / role 並封裝於 POM，徹底杜絕脆弱定位器！"
        },
        {
          bt: "❌ 脆弱寫法：硬編碼 Thread.sleep(500)",
          bc: 'submitBtn.click();\nThread.sleep(500); // 祈禱 0.5 秒內載完\nassertEquals("22.65", bmiText.getText());',
          br: "🔴 FLAKY FAIL：本次 API 延遲 1.2 秒，讀到空字串 \"\"！改成 sleep(5000) 又拖垮 CI 速度！",
          gt: "✅ 最佳實務：顯式條件等待 / Playwright Auto-Wait",
          gc: '// Selenium WebDriverWait 或 Playwright 自動等待\nwait.until(visibilityOfElementLocated(By.id("bmiValue")));\nassertEquals("22.65", bmiValue.getText());',
          gr: "🟢 PASS (1.22s)：API 一回傳立刻繼續執行並斷言成功，零閃爍且不浪費多餘等待時間！",
          ban: "💡 原則 2 驗證：以顯式條件等待或 Playwright Auto-waiting 全面取代 Thread.sleep()！"
        },
        {
          bt: "❌ 脆弱寫法：只靠慢速 UI E2E 抓 API 欄位變更",
          bc: '// 後端把 JSON user_id 改成 userId\n// 等到夜間跑完 30 分鐘 UI E2E 才發現畫面空白！',
          br: "🔴 SLOW FAIL：30 分鐘後才紅燈，還得逐層排查是前端、後端還是測試環境壞掉！",
          gt: "✅ 最佳實務：Pact API 契約測試秒級左移攔截",
          gc: '// Provider CI 回放 pact.json 契約\n.integerType("user_id", 123) // 偵測欄位缺失！',
          gr: "🟢 CAUGHT IN 2s：後端一改欄位，PR 階段 2 秒內直接指出契約破壞點，免等 UI E2E！",
          ban: "💡 原則 4 驗證：UI E2E 只留給核心主路徑，API 介面契約交給 Pact 秒級攔截！"
        }
      ];
      var wIdx = 0;
      var wBtns = Array.from(webLab.querySelectorAll("[data-web-case]"));
      function renderWeb(run) {
        var c = WEB_CASES[wIdx];
        wBtns.forEach(function(b, i) { b.classList.toggle("is-active", i === wIdx); });
        document.getElementById("web-bad-title").textContent = c.bt;
        document.getElementById("web-bad-code").textContent = c.bc;
        document.getElementById("web-good-title").textContent = c.gt;
        document.getElementById("web-good-code").textContent = c.gc;
        document.getElementById("web-bad-result").textContent = run ? c.br : "點擊「▶️ 模擬執行對比」觀察測試結果...";
        document.getElementById("web-good-result").textContent = run ? c.gr : "點擊「▶️ 模擬執行對比」觀察測試結果...";
        var wb = document.getElementById("web-banner");
        wb.textContent = run ? c.ban : "👆 已切換情境，點擊「▶️ 模擬執行對比」看看兩種寫法的執行結果！";
        wb.classList.toggle("is-done", !!run);
      }
      wBtns.forEach(function(b, i) { b.addEventListener("click", function(e) { e.stopPropagation(); wIdx = i; renderWeb(false); }); });
      document.getElementById("web-run-btn").addEventListener("click", function(e) { e.stopPropagation(); renderWeb(true); });
      document.getElementById("web-next-btn").addEventListener("click", function(e) { e.stopPropagation(); wIdx = (wIdx + 1) % WEB_CASES.length; renderWeb(true); });
      renderWeb(false);
    }

    // 6. Interactive Lab 2: Nielsen 10 Heuristics Diagnostic Quiz (8.3)
    var nsLab = document.getElementById("nielsen-quiz-lab");
    if (nsLab && !nsLab.dataset.bound) {
      nsLab.dataset.bound = "1";
      var nsRows = Array.from(nsLab.querySelectorAll(".td-quiz-row"));
      var nsFb = document.getElementById("ns-feedback");
      nsRows.forEach(function(row) {
        var btns = Array.from(row.querySelectorAll(".td-opt-btn"));
        btns.forEach(function(btn) {
          btn.addEventListener("click", function(e) {
            e.stopPropagation();
            btns.forEach(function(b) { b.classList.remove("is-selected"); });
            btn.classList.add("is-selected");
            row.dataset.pick = btn.textContent.trim();
            row.style.borderColor = "#cbd5e1";
            row.style.background = "#ffffff";
          });
        });
      });
      document.getElementById("ns-check-btn").addEventListener("click", function(e) {
        e.stopPropagation();
        var right = 0;
        nsRows.forEach(function(row) {
          var ok = (row.dataset.pick || "") === row.getAttribute("data-ans");
          row.style.borderColor = ok ? "#16a34a" : "#dc2626";
          row.style.background = ok ? "#f0fdf4" : "#fef2f2";
          var exp = row.querySelector(".td-explain");
          if (exp) exp.style.display = "block";
          if (ok) right++;
        });
        nsFb.classList.toggle("is-done", right === nsRows.length);
        nsFb.textContent = right === nsRows.length
          ? "🎉 滿分 5 / 5！你已能精準運用 Nielsen 十大原則診斷介面缺失！"
          : ("📊 得分：" + right + " / " + nsRows.length + "，請對照各題藍色解析複習對應原則！");
      });
      document.getElementById("ns-explain-btn").addEventListener("click", function(e) {
        e.stopPropagation();
        nsRows.forEach(function(row) {
          var exp = row.querySelector(".td-explain");
          if (exp) exp.style.display = (exp.style.display === "block") ? "none" : "block";
        });
      });
      document.getElementById("ns-reset-btn").addEventListener("click", function(e) {
        e.stopPropagation();
        nsRows.forEach(function(row) {
          delete row.dataset.pick;
          row.style.borderColor = "#cbd5e1";
          row.style.background = "#ffffff";
          row.querySelectorAll(".td-opt-btn").forEach(function(b) { b.classList.remove("is-selected"); });
          var exp = row.querySelector(".td-explain");
          if (exp) exp.style.display = "none";
        });
        nsFb.classList.remove("is-done");
        nsFb.textContent = "👆 請點選各題對應的原則代碼，再按「✅ 送出核對」！";
      });
    }

    // 7. Interactive Lab 3: Performance Saturation Point Simulator (8.4)
    var perfLab = document.getElementById("perf-sat-lab");
    if (perfLab && !perfLab.dataset.bound) {
      perfLab.dataset.bound = "1";
      var PERF_STAGES = [
        { x: 60, ry: 175, ly: 180, title: "① 輕載暖身 (50 VUs)", rps: "120 /s", lat: "45 ms", cpu: "15%", err: "0.00%", diag: "系統資源極度充裕，吞吐量隨 VUs 線性成長，P95 延遲平穩低於 50ms。", ban: "🟢 狀態健康：線性擴展區（Linear Scaling）。" },
        { x: 158, ry: 125, ly: 172, title: "② 常態負載 (250 VUs)", rps: "580 /s", lat: "82 ms", cpu: "42%", err: "0.00%", diag: "符合日常尖峰使用輪廓，RPS 穩定翻倍且 P95 遠低於 250ms SLA 門檻。", ban: "🟢 狀態健康：負載測試 (Load Testing) 達標！" },
        { x: 258, ry: 64, ly: 154, title: "③ 高壓警戒 (500 VUs)", rps: "1,080 /s", lat: "190 ms", cpu: "74%", err: "0.05%", diag: "DB 連線池與 CPU 接近 80% 警戒線，請求開始排隊，長尾延遲緩步抬升。", ban: "🟡 接近上限：建議開始檢視慢查詢與快取命中率。" },
        { x: 356, ry: 36, ly: 110, title: "④ 飽和拐點 (800 VUs) ⚠️", rps: "1,320 /s", lat: "620 ms", cpu: "94%", err: "1.80%", diag: "抵達系統飽和點 (Saturation Point)！吞吐量觸頂形成高原，P95 延遲開始指數飆升，k6 Thresholds 亮紅燈！", ban: "🟠 抵達飽和點：再加人也無法提升 RPS，只會讓排隊延遲惡化！" },
        { x: 446, ry: 42, ly: 24, title: "⑤ 雪崩崩潰 (1200 VUs) 🔴", rps: "1,190 /s", lat: "3,850 ms", cpu: "100%", err: "18.4%", diag: "嚴重過載！Thread Pool 耗盡與大量 Timeout 導致有效吞吐量反降（雪崩效應），急需限流與斷路器保護！", ban: "🔴 壓力測試極限：已觸發雪崩，須靠水平擴展或熔斷降級保護系統！" }
      ];
      var pIdx = 0;
      var pBtns = Array.from(perfLab.querySelectorAll("[data-vu]"));
      function renderPerf() {
        var st = PERF_STAGES[pIdx];
        pBtns.forEach(function(b, i) { b.classList.toggle("is-active", i === pIdx); });
        document.getElementById("perf-vline").setAttribute("x1", st.x);
        document.getElementById("perf-vline").setAttribute("x2", st.x);
        document.getElementById("perf-dot-rps").setAttribute("cx", st.x);
        document.getElementById("perf-dot-rps").setAttribute("cy", st.ry);
        document.getElementById("perf-dot-lat").setAttribute("cx", st.x);
        document.getElementById("perf-dot-lat").setAttribute("cy", st.ly);
        document.getElementById("perf-stage-title").textContent = st.title;
        document.getElementById("perf-rps").textContent = st.rps;
        document.getElementById("perf-lat").textContent = st.lat;
        document.getElementById("perf-cpu").textContent = st.cpu;
        document.getElementById("perf-err").textContent = st.err;
        document.getElementById("perf-diag").textContent = st.diag;
        var pb = document.getElementById("perf-banner");
        pb.textContent = st.ban;
        pb.classList.toggle("is-done", pIdx === 3);
      }
      pBtns.forEach(function(b, i) { b.addEventListener("click", function(e) { e.stopPropagation(); pIdx = i; renderPerf(); }); });
      document.getElementById("perf-next-btn").addEventListener("click", function(e) { e.stopPropagation(); pIdx = (pIdx + 1) % PERF_STAGES.length; renderPerf(); });
      document.getElementById("perf-reset-btn").addEventListener("click", function(e) { e.stopPropagation(); pIdx = 0; renderPerf(); });
      renderPerf();
    }

    // 8. Interactive Lab 4: Full-Course Testing Matching Challenge (8.7)
    var cmLab = document.getElementById("course-match-lab");
    if (cmLab && !cmLab.dataset.bound) {
      cmLab.dataset.bound = "1";
      var cmLefts = Array.from(cmLab.querySelectorAll(".cm-left"));
      var cmRights = Array.from(cmLab.querySelectorAll(".cm-right"));
      var cmBanner = document.getElementById("cm-banner");
      var activeLeft = null;
      cmLefts.forEach(function(btn) {
        btn.addEventListener("click", function(e) {
          e.stopPropagation();
          cmLefts.forEach(function(b) { b.style.boxShadow = ""; });
          activeLeft = btn;
          btn.style.boxShadow = "0 0 0 2.5px #0284c7";
          cmBanner.textContent = "已選取第 " + btn.getAttribute("data-id") + " 題，請點選右側 a～h 進行配對！";
        });
      });
      cmRights.forEach(function(rbtn) {
        rbtn.addEventListener("click", function(e) {
          e.stopPropagation();
          if (!activeLeft) {
            cmBanner.textContent = "⚠️ 請先點選左側 1～8 任一題目，再點右側 a～h！";
            return;
          }
          var key = rbtn.getAttribute("data-key");
          activeLeft.dataset.pick = key;
          activeLeft.querySelector(".cm-badge").textContent = "[ " + key + " ]";
          activeLeft.style.borderColor = "#0284c7";
          activeLeft.style.background = "#f0f9ff";
          activeLeft.style.boxShadow = "";
          var curIdx = cmLefts.indexOf(activeLeft);
          activeLeft = null;
          if (curIdx + 1 < cmLefts.length && !cmLefts[curIdx + 1].dataset.pick) {
            activeLeft = cmLefts[curIdx + 1];
            activeLeft.style.boxShadow = "0 0 0 2.5px #0284c7";
          }
        });
      });
      document.getElementById("cm-check-btn").addEventListener("click", function(e) {
        e.stopPropagation();
        var okCount = 0;
        cmLefts.forEach(function(b) {
          var ok = (b.dataset.pick || "") === b.getAttribute("data-ans");
          b.style.borderColor = ok ? "#16a34a" : "#dc2626";
          b.style.background = ok ? "#f0fdf4" : "#fef2f2";
          b.style.boxShadow = "";
          if (ok) okCount++;
        });
        cmBanner.classList.toggle("is-done", okCount === cmLefts.length);
        cmBanner.textContent = okCount === cmLefts.length
          ? "🎉 滿分 8 / 8！你已完全貫通黑箱、白箱、整合、系統到驗收全課程測試方法！"
          : ("📊 目前答對 " + okCount + " / " + cmLefts.length + " 題，紅色項目可重新配對或點「💡 顯示標準答案」！");
      });
      document.getElementById("cm-ans-btn").addEventListener("click", function(e) {
        e.stopPropagation();
        cmLefts.forEach(function(b) {
          var ans = b.getAttribute("data-ans");
          b.dataset.pick = ans;
          b.querySelector(".cm-badge").textContent = "[ " + ans + " ]";
          b.style.borderColor = "#16a34a";
          b.style.background = "#f0fdf4";
          b.style.boxShadow = "";
        });
        cmBanner.classList.add("is-done");
        cmBanner.textContent = "✅ 標準解答：1-d, 2-f, 3-a, 4-h, 5-c, 6-g, 7-b, 8-e";
      });
      document.getElementById("cm-reset-btn").addEventListener("click", function(e) {
        e.stopPropagation();
        activeLeft = null;
        cmLefts.forEach(function(b) {
          delete b.dataset.pick;
          b.querySelector(".cm-badge").textContent = "[ ? ]";
          b.style.borderColor = "#cbd5e1";
          b.style.background = "#ffffff";
          b.style.boxShadow = "";
        });
        cmBanner.classList.remove("is-done");
        cmBanner.textContent = "👆 點選左邊 1～8 任一題目，再點右邊 a～h 配對，完成後按「✅ 核對配對」！";
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initHeaderDropdown);
  } else {
    initHeaderDropdown();
  }
  setTimeout(initHeaderDropdown, 400);
})();
</script>
