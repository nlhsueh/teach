# Mutation Testing Lab（變異測試與 PITest 實戰手冊）

本實驗手冊帶你從「手動植入變異體獵殺」進階到工業界主流的 **PITest (PIT Mutation Testing)** 自動化位元組碼變異測試框架，全部整合於 `LabDemo` 專案（**Java 21 + JUnit 5 + Maven**）中直接執行。

---

## Part 1：手動變異體獵殺熱身 (`u06_mutation`)

### Triangle
* **待測原始碼**：[Triangle.java](../../src/main/java/u06_mutation/Triangle.java)
* **手動變異獵殺程式**：[TriangleMuTest.java](../../src/test/java/u06_mutation/TriangleMuTest.java)
* 在 `u06_mutation.mutant` 下已建立 3 隻手寫變異體（`Triangle02`、`Triangle03`、`Triangle04`），執行 `TriangleMuTest.main()`：
  1. 觀察每組測試資料執行後，哪些變異體被刪除（Killed）、哪些依然存活（Alive）。
  2. 嘗試自行新增更多變異體，觀察現有測資是否能將其刪除。
  3. 補充測試資料直到刪除所有非等價變異體；若發現無法刪除者，請說明其是否為**等價變異體 (Equivalent Mutant)**。

### BinarySearch
* **待測原始碼**：[BinarySearch.java](../../src/main/java/u06_mutation/BinarySearch.java)
* **手動變異獵殺程式**：[BinarySearchTest.java](../../src/test/java/u06_mutation/BinarySearchTest.java)
* 在 `u06_mutation.mutant` 下已建立 `BinarySearch02`（`while (left < right)`）與 `BinarySearch03`（`while (left >= right)`）：
  1. 執行 `BinarySearchTest.main()`，觀察如何設計邊界測資一擊必殺 `bs02`。
  2. 取消註解 `bs03` 相關程式碼，觀察單元素陣列與多元素陣列對 `bs03` 的獵殺結果。
  3. 思考：手工建立變異體是否耗時費力？這正是我們需要 **PITest** 自動化工具的原因！

---

## ⚙️ Part 2：PITest 環境與測試對象設定 (`pom.xml`)

`LabDemo` 專案的 [pom.xml](../../pom.xml) 已完整配置 `pitest-maven` 與 `pitest-junit5-plugin` 外掛，可直接針對 JUnit 5 單元測試在記憶體中自動注入 Bytecode 變異體並產出 HTML 報告。

### 2.1 `pom.xml` 中的 PITest 設定

```xml
<!-- Mutation Testing with Pitest -->
<plugin>
    <groupId>org.pitest</groupId>
    <artifactId>pitest-maven</artifactId>
    <version>${pitest.version}</version>
    <dependencies>
        <dependency>
            <groupId>org.pitest</groupId>
            <artifactId>pitest-junit5-plugin</artifactId>
            <version>1.2.1</version>
        </dependency>
    </dependencies>
    <configuration>
        <targetClasses>
            <param>u06_mutation.Triangle</param>
            <param>u06_mutation.BinarySearch</param>
            <param>u06_mutation.DiscountCalculator</param>
            <param>u06_coverage.*</param>
        </targetClasses>
        <excludedClasses>
            <param>u06_mutation.mutant.*</param>
        </excludedClasses>
        <targetTests>
            <param>u06_mutation.*Test</param>
            <param>u06_coverage.*Test</param>
        </targetTests>
        <mutators>DEFAULTS</mutators>
        <timestampedReports>false</timestampedReports>
        <outputFormats>
            <param>HTML</param>
        </outputFormats>
    </configuration>
</plugin>
```

### 2.2 核心設定項目說明

| `pom.xml` 標籤 | 作用與設定說明 |
| :--- | :--- |
| **`<targetClasses>`** | 指定要被植入變異體的**待測程式（SUT）**範圍，支援完整類別名稱或萬用字元 `*`（例如 `u06_mutation.Triangle`、`u06_coverage.*`）。 |
| **`<excludedClasses>`** | 排除不應被變異的類別。此處排除 `u06_mutation.mutant.*`，避免 PITest 對 Part 1 的手寫變異體再次變異。 |
| **`<targetTests>`** | 指定要用來獵殺變異體的 **JUnit 5 測試套件**（例如 `u06_mutation.*Test` 會自動匹配所有以 `Test` 結尾的測試類別）。 |
| **`<mutators>`** | 指定要啟用的變異算子集。`DEFAULTS` 涵蓋邊界條件（`<=` 變 `<`）、算術運算（`+` 變 `-`）、條件反轉與回傳值變異等常用變異器（進階可改為 `STRONGER` 或 `ALL`）。 |
| **`<timestampedReports>`** | 設為 `false` 時，報告固定輸出至 `target/pit-reports/index.html` 而不建立時間戳記子目錄，方便在瀏覽器直接按重整檢視最新結果。 |
| **`<outputFormats>`** | 報告輸出格式（`HTML` 供人類閱讀；CI/CD 環境可額外加入 `XML`）。 |

> **💡 變更測試對象的方式**：  
> 當你使用 **IntelliJ IDEA 右側 Maven 工具** 直接執行 PITest 時，測試對象完全由上述 `pom.xml` 的 `<targetClasses>` 與 `<targetTests>` 決定。若想只針對自己正在練習的單一類別快速執行（例如只保留 `u06_mutation.DiscountCalculator` 與 `u06_mutation.DiscountCalculatorMutationExerciseTest`），修改 `pom.xml` 後點擊 Maven 視窗左上角的 **Reload All Maven Projects (🔄)** 即可生效！

---

## 🚀 Part 3：執行 PITest 變異測試（IntelliJ Maven 工具 vs. CLI）

### 對應程式碼與 JUnit 5 測試套件
* **Triangle（範例）**：[Triangle.java](../../src/main/java/u06_mutation/Triangle.java) ＆ [TrianglePitestTest.java](../../src/test/java/u06_mutation/TrianglePitestTest.java)
* **BinarySearch（範例）**：[BinarySearch.java](../../src/main/java/u06_mutation/BinarySearch.java) ＆ [BinarySearchPitestTest.java](../../src/test/java/u06_mutation/BinarySearchPitestTest.java)
* **DiscountCalculator（課堂練習）**：[DiscountCalculator.java](../../src/main/java/u06_mutation/DiscountCalculator.java) ＆ [DiscountCalculatorMutationExerciseTest.java](../../src/test/java/u06_mutation/DiscountCalculatorMutationExerciseTest.java)

---

### 3.1 方法 A：透過 IntelliJ IDEA 右側 Maven 工具執行（免打指令）

若不習慣操作終端機，可直接透過 IntelliJ IDEA 內建的 Maven 面板以圖形化方式執行 PITest：

1. 點擊 IntelliJ IDEA 視窗最右側邊欄的 **Maven** 圖示（`m`），開啟 Maven 工具視窗。
2. 若剛修改過原始碼或測試程式，建議先展開 **`Lifecycle`** 雙擊 **`test-compile`**，確保最新的 `.class` 檔已編譯完成。
3. 展開 **`Plugins` ➔ `pitest`**，找到並雙擊 **`pitest:mutationCoverage`** 即可開始執行變異測試。
4. 執行完畢後，終端機視窗會顯示變異分數統計，並於 `target/pit-reports/index.html` 產出最新報告。

![IntelliJ IDEA 右側 Maven 工具執行 pitest:mutationCoverage](../img/mutationCoverage.png)

> **⚠️ 注意事項**：  
> 直接雙擊 `pitest:mutationCoverage` 不會帶入命令列參數，因此會**完整套用 `pom.xml` 中的 `<targetClasses>` 與 `<targetTests>` 設定**（預設一次掃描整個 Unit 06 的待測類別）。若只想加速測試單一類別，請依 Part 2.2 提示調整 `pom.xml` 或改用下方方法 B。

---

### 3.2 方法 B：透過 Maven CLI 指令執行（快速指定單一類別）

在終端機切換至 `LabDemo/` 目錄後，可透過 `-DtargetClasses` 與 `-DtargetTests` 參數**臨時覆寫 `pom.xml` 的預設範圍**，不需改動設定檔就能快速針對單一類別執行：

* **只針對 `Triangle` 執行 PITest**：
  ```bash
  mvn test-compile org.pitest:pitest-maven:mutationCoverage \
      -DtargetClasses="u06_mutation.Triangle" \
      -DtargetTests="u06_mutation.TrianglePitestTest"
  ```
* **只針對 `BinarySearch` 執行 PITest**：
  ```bash
  mvn test-compile org.pitest:pitest-maven:mutationCoverage \
      -DtargetClasses="u06_mutation.BinarySearch" \
      -DtargetTests="u06_mutation.BinarySearchPitestTest"
  ```
* **只針對課堂練習 `DiscountCalculator` 執行 PITest**：
  ```bash
  mvn test-compile org.pitest:pitest-maven:mutationCoverage \
      -DtargetClasses="u06_mutation.DiscountCalculator" \
      -DtargetTests="u06_mutation.DiscountCalculatorMutationExerciseTest"
  ```
* **依 `pom.xml` 預設設定，一次掃描整個 Unit 06**：
  ```bash
  mvn test-compile org.pitest:pitest-maven:mutationCoverage
  ```

#### 兩種執行方式比較

| 比較項目 | 方法 A：IntelliJ 右側 Maven 工具 | 方法 B：Maven CLI 命令列 |
| :--- | :--- | :--- |
| **操作方式** | 雙擊 `Plugins ➔ pitest ➔ pitest:mutationCoverage` | 於終端機執行 `mvn` 指令 |
| **測試對象設定** | 完全依據 `pom.xml` 的 `<targetClasses>` 與 `<targetTests>` | 可用 `-DtargetClasses`／`-DtargetTests` 臨時覆寫 |
| **適用情境** | 視覺化操作、一次檢視整個單元的變異報告 | 單一類別快速反覆除錯、CI/CD 自動化管線 |

---

## 📊 Part 4：檢視與判讀 HTML 變異測試報告

執行完成後，使用瀏覽器開啟 **`LabDemo/target/pit-reports/index.html`** 檢視彩色互動報告：

| 狀態標記 | 意義說明 | 實務處理建議 |
| :--- | :--- | :--- |
| 🟩 **`KILLED`** | 測試亮紅燈失敗，成功攔截該變異體！ | 該處邊界或邏輯已有良好防護。 |
| 🟥 **`SURVIVED`** | 變異後測試仍全綠燈通過，代表測資邊界或斷言不足！ | **優先補強**：檢視滑鼠提示的變異算子，補齊邊界值或強化 `assertEquals`。 |
| 🟥 **`NO_COVERAGE`** | 測試從未執行到該行程式碼。 | 補寫測試案例觸發該條路徑，或確認是否為死碼。 |
| ⏳ **`TIMED_OUT`** | 變異造成無窮迴圈，被框架強制中止並計入攔截（視同 Killed）。 | 常見於迴圈條件變異，代表測試已有效觸發迴圈。 |

* 參考文件：[PITest Official Mutators Documentation](https://pitest.org/quickstart/mutators/)

#### `Triangle.java` 變異測試詳細報告範例（含第 11 行存活之邊界變異體）
![Triangle PITest Mutation Report](../img/pitest_triangle_report.jpg)

---

## 🧪 Part 5：課堂實作練習 (Hands-on Exercises)

### 📋 Exercise 1（核心實戰）：`DiscountCalculator` —「高覆蓋率卻藏滿漏洞？」

本練習讓你親身體驗「**Line Coverage 幾乎 100%，但 Mutation Score 極低**」的經典陷阱，並練習根據 PITest 報告逐一獵殺存活變異體！

1. **檢視程式碼**：開啟待測程式 [DiscountCalculator.java](../../src/main/java/u06_mutation/DiscountCalculator.java) 與起始練習檔 [DiscountCalculatorMutationExerciseTest.java](../../src/test/java/u06_mutation/DiscountCalculatorMutationExerciseTest.java)。
   - 業務規則摘要：原價或件數 `<= 0` 拋出例外；滿 3000 打 8 折、滿 1000 打 9 折；VIP 再多折 5%；購買 `>= 3` 件再減 50 元；最終金額低於 0 則回傳 0。
2. **執行初始變異測試**：
   - 使用 **方法 B**（CLI 指令）或 **方法 A**（於 `pom.xml` 將 `<targetClasses>` 縮小為 `u06_mutation.DiscountCalculator` 後，在 IntelliJ 右側 Maven 工具雙擊 `pitest:mutationCoverage`）。
   - 開啟 `target/pit-reports/index.html`，觀察初始數據：**行覆蓋率高達 94%（方法內可執行行 100% 覆蓋、0 個未覆蓋變異體），但 Mutation Score 卻只有約 17%（18 隻變異體僅殺死 3 隻）！**
3. **依 `TODO` 逐步補彈獵殺**：
   - **TODO 1（強化斷言）**：將起始範例中寬鬆的 `assertTrue(price > 0)` 改為精確的 `assertEquals(預期金額, 實際金額)`，重跑 PITest 並記錄 Mutation Score 提升了多少。
   - **TODO 2（補齊邊界值）**：針對 `amount == 0`、`items == 0`、`amount == 3000`、`amount == 1000`、`items == 3`、`items == 2` 以及 `finalPrice == 0` 設計邊界測資，逐一消滅 `ConditionalsBoundaryMutator` 存活者。
   - **TODO 3（收尾檢查）**：重新檢視 HTML 報告，確認所有非等價變異體皆已轉為 🟩 **`KILLED`**，目標將 Mutation Score 提升至 **90% 以上（挑戰 100%）**！

---

### 📋 Exercise 2：`Triangle` 邊界變異體與等價變異體分析

1. 開啟 [TrianglePitestTest.java](../../src/test/java/u06_mutation/TrianglePitestTest.java)，先暫時註解掉 `testTriangleInequalityBoundary()`。
2. 重跑 PITest，記錄 **Line Coverage** 與 **Mutation Score** 的落差，並在報告中找出存活的邊界變異體行號。
3. 恢復該測試方法並重跑 PITest，觀察 Mutation Score 的變化；檢查第 16 行 `if (a == b && b == c && a == c)` 是否仍有無法被殺死的**等價變異體（Equivalent Mutant）**，並說明為何依數學遞移律無法設計出能區分它的測資。

---

### 📋 Exercise 3：`BinarySearch` 覆蓋率與變異分數對照

1. 先針對 [BinarySearchPitestTest.java](../../src/test/java/u06_mutation/BinarySearchPitestTest.java) 執行 PITest，觀察 `mid = left + (right - left) / 2` 與 `while (left <= right)` 產生的各類變異體（包含 `TIMED_OUT`）。
2. 試著註解掉 `testEmptyAndSingleElement()` 中的單元素陣列測試 `assertEquals(0, bs.search(5, new int[]{5}))`，比較 **Branch Coverage** 與 **Mutation Score** 的敏感度差異。

---

### 📋 Exercise 4：AI 輔助「存活變異體獵殺」與 Oracle 審查

1. 挑選 Exercise 1～3 中 PITest 報告仍標示為 🟥 **`SURVIVED`** 的變異體，將待測程式碼與報告中的變異描述（例如 `Line 24: changed conditional boundary -> SURVIVED`）貼給 AI：
   > **Prompt 範本**：  
   > 「你是 Java 軟體測試專家。以下程式碼使用 PITest 進行變異測試後，第 X 行回報 `changed conditional boundary -> SURVIVED`（存活變異體）。請分析為何現有測試未能攔截該變異，並撰寫一個 JUnit 5 測試方法將其擊殺；若該變異屬於等價變異體，請說明理由。」
2. 將 AI 產出的測試加入專案並重跑 PITest，驗證該變異體是否轉為 `KILLED`。
3. **安全防線（Oracle 審查）**：務必對照業務規格書人工核對 AI 寫的預期答案是否正確，切勿盲目信任 AI 根據程式碼反推的結果。
