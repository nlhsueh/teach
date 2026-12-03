# 實習 09：整合測試與 Mockito 測試替身實戰 (`u07_mockito`)

> 🎯 **實習目標**：
> 1. 一次掌握 Gerard Meszaros **五大測試替身（Dummy / Stub / Fake / Spy / Mock）** 的真實程式碼寫法與選型差異。
> 2. 透過純 Java 建構子依賴注入（Constructor DI），體驗 **由上而下（Top-Down + Stub）**、**由下而上（Bottom-Up + Driver）** 與跨模組契約失配排查。
> 3. 精熟 **Mockito** 核心語法：`mock()`、`@Mock`／`@InjectMocks`、`when().thenReturn()`、`thenThrow()`、`spy()` 局部打樁，以及為何必須用 `verify()` 守住不可逆外部副作用與預計執行次數。
> 4. 完成課堂綜合設計練習：**FoodExpress 外送平台結帳與派單系統五人平行開發與整合測試規劃**。

---

## 🧭 `u07_mockito` 範例地圖（每個 Demo 的存在理由）

| 子套件 | Demo 檔案 | 對應 Exercise 練習檔 | 唯一核心教學目標（對應 Ch07 投影片） |
| :--- | :--- | :--- | :--- |
| `doubles/` | `TestDoublesDemoTest.java` | `TestDoublesExerciseTest.java` | **7.5 & 7.6**：一次完整對照 Dummy / Stub / Fake (`InMemoryUserRepository`) / Spy (側錄 `void` 日誌) / Mock (`times(1)` 防重複扣款、`never()` 防呆) |
| `prime/` | `PrimeTest.java` | `PrimeExerciseTest.java` | **7.2 & 7.3 & 7.6**：四階段整合演進（手寫 Top-Down Stub ➔ Mockito Mock ➔ `thenThrow` 異常模擬 ➔ Bottom-Up 真實 `RealPrimeChecker`） |
| `prime/` | `PrimePlusTest.java` | `PrimeExerciseTest.java` | **7.6**：`@ExtendWith(MockitoExtension.class)` + `@Mock` / `@InjectMocks` 註解風格與 `verify()` 次數語法大全（`times`、`never`、`atLeastOnce`、`atMost`） |
| `prime/` | `PrimeSpyTest.java` | `PrimeExerciseTest.java` | **7.6**：`spy()` 雙重實戰——對半成品 `MockPrimeChecker` 局部打補丁（`doReturn`）＋ 包裹真實 `RealPrimeChecker` 邊算邊側錄 |
| `calculator/` | `CalculatorTest.java` & `RealCalculatorTest.java` | （於 `RealCalculatorTest` 實作） | **7.1**：揪出「兩邊單元測試都綠燈、真實組裝 `divide(6, 0)` 卻爆 `ArithmeticException`」的前後置條件契約失配 |
| `stock/` | `MarketTest.java` | `MarketExerciseTest.java` | **7.5**：隔離不可控外部即時股價 API（`StockService` 用 Stub），同時堅持純領域資料實體（`Stock`）直接 `new` 不 Mock |

---

## Part 1：五大測試替身與執行次數防線 (`u07_mockito/doubles`)

* **待測原始碼**：`OrderCheckoutService.java`、`PaymentGateway.java`、`UserRepository.java`、`AuditLogger.java`
* **示範測試**：`src/test/java/u07_mockito/doubles/TestDoublesDemoTest.java`
* **動手練習**：`src/test/java/u07_mockito/doubles/TestDoublesExerciseTest.java`

### 🧪 動手任務 1：
1. 執行 `TestDoublesDemoTest.java`，依序觀察 5 個 `@Nested` 類別：
   * `DummyDemo`：純計算 `calcTotal()` 全程不碰依賴，傳入 `null` 即可。
   * `StubDemo`：鎖死餘額為 `200`，用 `assertFalse` 做狀態驗證。
   * `FakeDemo`：用 `HashMap` 實作 `InMemoryUserRepository`，真的 `save()` 後再 `findNameById()`。
   * `SpyDemo`：手寫 `RecordingAuditLogger` 側錄無回傳值（`void`）的稽核訊息。
   * `MockDemo`：用 `verify(times(1)).charge(...)` 防止重複扣款，用 `verify(never())` 守住非法金額防呆。
2. 打開 `TestDoublesExerciseTest.java`，逐一移除 `@Disabled` 並完成 3 個 TODO（Fake 刪除驗證、餘額不足 `never()` 扣款、金流 `thenThrow` 逾時例外）。

---

## Part 2：質數系統 (`u07_mockito/prime`) —— 從手寫 Stub 到 Mockito 與 Spy

* **待測原始碼**：`Prime.java`、`PrimeChecker.java`、`MockPrimeChecker.java`、`RealPrimeChecker.java`
* **示範測試**：`PrimeTest.java`、`PrimePlusTest.java`、`PrimeSpyTest.java`
* **動手練習**：`src/test/java/u07_mockito/prime/PrimeExerciseTest.java`

### 🧪 動手任務 2：
1. 執行 `PrimeTest.java`，對照四階段演進（手寫 Stub ➔ Mockito `mock()` ➔ `thenThrow()` ➔ 真實 `RealPrimeChecker`）。
2. 執行 `PrimePlusTest.java` 與 `PrimeSpyTest.java`，比較 `@Mock`/`@InjectMocks`、`verify()` 次數語法大全，以及 `spy()` 局部打補丁 vs. 真實側錄的差異。
3. 打開 `PrimeExerciseTest.java`，移除 `@Disabled` 並完成 3 個練習（修正 `verify(..., times(1)).isPrime(1)` 紅燈陷阱、`spy(new RealPrimeChecker())` 驗證、以及 `isPrime(101)` 例外模擬）。

---

## Part 3：計算機系統 (`u07_mockito/calculator`) —— 揪出「前後置條件契約失配」

* **待測原始碼**：`Calculator.java`、`CalculatorService.java`、`RealCalculatorService.java`
* **測試程式碼**：`CalculatorTest.java`、`RealCalculatorTest.java`

### 🧪 動手任務 3：
1. 執行 `CalculatorTest.testDivideByZeroThrowsException()`，觀察使用 `@Mock` 時測試綠燈通過。
2. 在 `RealCalculatorTest.java` 新增一個**真實整合測試**（將 `new RealCalculatorService()` 傳入 `new Calculator(...)` 並呼叫 `divide(6, 0)`），觀察為何拋出的是 `ArithmeticException` 而非預期的 `IllegalArgumentException`。
3. 取消 `Calculator.java` 第 25～27 行的防呆註解，使上層與下層的例外契約達成一致！

---

## Part 4：股票市值系統 (`u07_mockito/stock`) —— 外部即時 API 隔離

* **待測原始碼**：`Market.java`、`Stock.java`、`StockService.java`
* **示範測試**：`MarketTest.java`
* **動手練習**：`src/test/java/u07_mockito/stock/MarketExerciseTest.java`

### 🧪 動手任務 4：
1. 執行 `MarketTest.testMarketValue()`，理解為何外部網路股價 `StockService` 必須以 `mock()` 佈樁，而純資料實體 `Stock` 則直接 `new` 真實物件。
2. 打開 `MarketExerciseTest.java`，移除 `@Disabled` 並完成 2 個練習（新增第 3 檔聯發科 `"2454"` 並用 `verify(..., times(1))` 確認不重複查 API、以及模擬證交所 API 逾時 `thenThrow`）。

---

## Part 5：綜合演練 —— FoodExpress 外送結帳與派單系統五人平行開發

![FoodExpress Integration Architecture](../../../img/ch07/foodexpress_integration_arch.svg)

上圖為 **FoodExpress 外送平台結帳與派單系統** 的五模組架構圖，由 **A、B、C、D、F** 五位工程師平行開發：
* **A (`OrderController`)**：接收顧客訂單，呼叫 B 算出含運費總金額，再呼叫 C 完成扣款與派單。
* **B (`PricingService`)**：純記憶體計價引擎（滿 500 免運、200～499 運費 30、未滿 200 運費 60）。
* **C (`FulfillmentService`)**：交易履約協調服務，先呼叫 D 執行扣款，扣款成功後才呼叫 F 推播通知外送員接單。
* **D (`PaymentClient`)**：外部第三方信用卡扣款 API（不可逆外部副作用）。
* **F (`DeliveryNotifier`)**：外部外送員推播服務（`void` 無回傳值副作用）。

請設計並回答下列三個階段的整合測試策略：

1. **問題 1（初期平行開發 — 模組 A `OrderController`）**：
   * 一開始開發時，**A (`OrderController`)** 的核心驗證重點為何？
   * 當 B (`PricingService`) 與 C (`FulfillmentService`) 尚未完成時，A 該如何進行測試？（請具體說明：誰該用 `mock()`？哪個方法用 `when().thenReturn()` 佈樁？哪裡用 `verify(times(1))` 或 `verify(never())`？哪裡下 `assertEquals`？）
2. **問題 2（初期平行開發 — 模組 C `FulfillmentService`）**：
   * 當底層 D (`PaymentClient`) 與 F (`DeliveryNotifier`) 尚未完成時，**C** 該如何利用 JUnit Driver 與 Mockito 驗證以下兩條關鍵契約：
     1. 扣款成功時，`DeliveryNotifier.notifyDriver()` 恰好被呼叫 `times(1)`。
     2. 當 `PaymentClient.charge()` 扣款失敗（回傳 `false`）或網路逾時（`thenThrow`）時，`DeliveryNotifier.notifyDriver()` 必須為 `never()`（絕不可白白派外送員出發）！
3. **問題 3（中期漸進整合 — A + B + C 窄整合）**：
   * 當 **B (`PricingService`)** 與 **C (`FulfillmentService`)** 開發完成並通過各自單元測試後，A 的整合測試程式碼應做何種調整？（哪些原本的 Mock 應改為真實 `new` 組裝？哪些外部邊界仍應保留測試替身以維持 CI 秒級窄整合的穩定性？）
