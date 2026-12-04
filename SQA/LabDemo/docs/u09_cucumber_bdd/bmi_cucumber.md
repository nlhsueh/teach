# Lab 08-1：BDD 行為驅動開發 (Cucumber) ＆ Web 自動化測試 (Selenium)

> 🎯 **實習目標**：
> 1. 理解 **BDD（Behavior-Driven Development）**「三劍客協作」與**範例化規格（SBE）**理念，學會用 **Gherkin**（`Given / When / Then`）撰寫活文件。
> 2. 運用 **Cucumber + JUnit 5** 將 `.feature` 規格檔自動映射至 Java Step Definitions 執行驗證。
> 3. 運用 **Selenium WebDriver** 驅動瀏覽器進行端對端（E2E）Web 表單操作與 DOM 斷言驗證。

---

## Part 1：BDD 導論與 Gherkin 活規格

BDD 透過商業人員、開發者與測試人員皆看得懂的自然語言（Gherkin），讓「需求規格」直接成為「可執行的自動化測試」：

* **`Feature`**：描述系統功能與商業價值。
* **`Scenario` / `Scenario Outline`**：描述具體使用情境；搭配 `Examples` 表格可執行參數化多組測試資料。
* **`Given / When / Then`**：前置狀態 ➔ 觸發動作 ➔ 預期結果。

### 對應規格檔（`src/test/resources/features/`）
* **BMI 計算規格**：[bmi_calculation.feature](../../src/test/resources/features/bmi_calculation.feature)
* **參數化大綱範例**：[using_outline.feature](../../src/test/resources/features/using_outline.feature)
* **其他業務範例**：[Login.feature](../../src/test/resources/features/Login.feature)、[Shopping.feature](../../src/test/resources/features/Shopping.feature)

```gherkin
Feature: BMI Calculator
  Scenario: Calculate BMI successfully
    Given I am on the BMI calculator page
    When I enter "Nick" in the name field
    And I enter "172" in the height field
    And I enter "67" in the weight field
    And I click the calculate button
    Then I should see the greeting "你好，Nick！"
    And I should see the BMI value "你的 BMI 值為：22.65"
    And I should see the BMI status "你的健康狀態：適中"
```

---

## Part 2：Cucumber + JUnit 5 實務操作

### 1. 對應程式碼
* **待測網頁**：[bmi.html](../../src/test/resources/bmi.html)（亦備份於 [bmi.html](./bmi.html)）
* **步驟實作（Step Definitions）**：[BMICalculatorStepDefs.java](../../src/test/java/u08_cucumber/bmi/BMICalculatorStepDefs.java)
* **JUnit 5 測試進入點**：[RunCucumberTest.java](../../src/test/java/u08_cucumber/bmi/RunCucumberTest.java)

### 2. 啟動待測網頁與執行測試
1. 使用 VS Code **Live Server**（或於 `src/test/resources/` 執行 `python3 -m http.server 5500`）啟動本機靜態網頁，確認可開啟 `bmi.html`，並核對測試程式中的 `testedURL` 位址一致。
2. 執行 Cucumber 測試（注意：`LabDemo/pom.xml` 的 Surefire 預設排除需瀏覽器的 `u08_cucumber` 與 `u09_web`，因此須指定類別執行，或直接在 IntelliJ 右鍵點擊 `RunCucumberTest` 執行）：
   ```bash
   mvn test -Dtest=RunCucumberTest
   ```

---

## Part 3：Selenium Web 自動化測試

在未使用 BDD 規格層時，也可直接使用 **JUnit 5 + Selenium WebDriver** 撰寫瀏覽器端對端測試：

### 1. 對應程式碼
* **無頭模式（Headless Chrome，適合 CI）**：[BMICalculatorTest.java](../../src/test/java/u09_web/bmi/BMICalculatorTest.java)
* **可視化瀏覽器模式（適合課堂演示與除錯）**：[BMICalculatorVisibleTest.java](../../src/test/java/u09_web/bmi/BMICalculatorVisibleTest.java)

### 2. 核心操作流程
1. 建立 `ChromeDriver` 並設定隱式等待（`implicitlyWait`）與 `--headless`（選用）。
2. 使用 `driver.get(testedURL)` 載入頁面，透過 `By.id(...)` 定位輸入欄與按鈕並呼叫 `sendKeys()`、`click()`。
3. 讀取結果區文字並透過 `assertEquals`／`assertTrue` 驗證畫面顯示是否符合規格。
4. 於 `@AfterEach` 呼叫 `driver.quit()` 釋放瀏覽器行程。

```bash
mvn test -Dtest=BMICalculatorTest
```

---

## 🧪 Part 4：課堂實作練習 (Exercises)

1. **Exercise 1（Gherkin 參數化擴充）**：在 [bmi_calculation.feature](../../src/test/resources/features/bmi_calculation.feature) 中新增一個 `Scenario Outline`，以 `Examples` 表格一次驗證「過輕（BMI < 18.5）」、「適中」、「過重」與「肥胖」四種邊界狀態，並透過 `RunCucumberTest` 跑通。
2. **Exercise 2（異常輸入驗證）**：於 [BMICalculatorTest.java](../../src/test/java/u09_web/bmi/BMICalculatorTest.java) 新增測試方法，輸入非法身高或體重（如 `0` 或負數），驗證頁面的錯誤提示行為。
3. **Exercise 3（重構思考）**：將 `BMICalculatorTest` 中重複的 `driver.findElement(By.id(...))` 抽離為 **Page Object Model（`BMIPage` 類別）**，比較重構前後測試程式碼的可讀性與維護性。
