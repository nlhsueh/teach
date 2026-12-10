---
marp: true
theme: sqa-theme
_class: lead
_header: ''
paginate: true
html: true
header: '軟體品質保證 (SQA)'
footer: '[nlh·teach](https://nlhsueh.github.io/teach/) · [軟體測試與品質保證 (SQA)](../../index.html) <span class="footer-nav-group"><a class="footer-ch-nav" href="slide06t_whitebox.html" title="上一章：Ch06 白箱測試" aria-label="上一章：Ch06 白箱測試">‹</a><a class="footer-ch-nav" href="slide08t_system.html" title="下一章：Ch08 系統測試與驗收測試" aria-label="下一章：Ch08 系統測試與驗收測試">›</a></span>'
---

# 軟體品質與測試

### 第 7 章：整合測試 (Integration Testing) 與測試替身架構

授課教師：薛念林 教授

> 「單元測試證明了零件的完好，整合測試則驗證了齒輪的嚙合。」  
> 從純 Java 建構子依賴注入 (`Constructor DI`) 出發，親手實作 Top-Down (Stub)、Bottom-Up (Driver) 與 **Mockito 測試替身與行為驗證**！

---

<!-- _class: outline-slide -->
<!-- header: '本章大綱 (Outline)' -->

## 本章重點導讀 (Key Highlights)

<div class="outline-columns">
<div>

### 🧩 純 Java 漸進式整合策略
- [**7.1 整合測試與 V 開發模型 (V-Model)**](#3)：
  - 為什麼單元測試全綠燈，組裝起來卻崩潰？六大介面錯誤
  - 純 Java 實戰剖析：`Calculator` 除以零之**前後置契約失配**
  - 建構子依賴注入 (`Constructor Injection`) 與三層架構呼叫鏈
- [**7.2 由下而上整合 (Bottom-Up Integration)**](#7)：
  - 核心哲學、測試驅動程式 (**Test Driver**) 與五步推進流程
  - 純 Java 實戰：`RealPrimeChecker` ➔ `Prime` 真實組裝演練與 **UML 架構解析**
- [**7.3 由上而下整合 (Top-Down Integration)**](#12)：
  - 核心哲學、測試存根 (**Test Stub**) 與質數列印三模組推演
  - 純 Java 實戰：手寫 `MockPrimeChecker` Stub 隔離頂層測試
- [**7.4 整合測試策略比較 (Comparison)**](#12)：
  - Big Bang、Top-Down、Bottom-Up 與三明治整合 (Sandwich) 評比
  - 🎮 *互動模擬：四大整合策略演進與 Driver/Stub 動態追蹤* (CCQ 1)

</div>
<div>

### 🎭 測試替身、Mockito 與最佳實務
- [**7.5 隔離架構與測試替身原則 (Test Doubles)**](#16)：
  - 從 Driver/Stub 到 **5 大替身**（Dummy, Stub, Spy, Mock, Fake）
  - 何時用 Mock vs. 真實物件（`Market` 台積電股價）、脆化測試反模式
  - 🎯 *互動練習：五大測試替身情境判別挑戰* (CCQ 2)
- [**7.6 Lab: Mockito 測試驅動與模擬**](#22)：
  - `mock()`、`@Mock` + `@InjectMocks`、`spy()` 局部隔離與側錄、`verify()` 抓漏
- [**7.7 整合測試原則與最佳實務 (Best Practices)**](#29)：
  - 窄整合 vs. 寬整合、五大設計原則、常見反模式避坑與 CI/CD 分層
- [**7.8 課堂實習與綜合練習 (`LabDemo`)**](#34)：
  - `u07_mockito` 三大模組實戰與綜合練習

</div>
</div>

---

<!-- _class: lead -->
<!-- header: '7.1 整合測試與 V 開發模型' -->

# **7.1 整合測試與 V 開發模型 (V-Model)**

> 「兩把門鎖把手單獨旋轉都很順暢（單元測試 100% 通過），  
> 但安裝在同一扇雙開門上卻互相卡死——這就是為什麼我們需要整合測試。」

---

<!-- header: '7.1 整合測試與 V 開發模型' -->

## 為什麼單元測試全過，組裝起來卻崩潰？V 模型與測試層級

<div class="card-deck">

> 💡 整合測試（Integration Testing）聚焦於檢驗多個類別、模組或服務在**協同作業與介面傳遞**時的交互正確性。

<div class="content-columns">
<div class="content-text">

- **三大測試層級定位**：
  1. **單元測試**：檢視個別類別或單一方法之內部邏輯（對應詳細設計）。
  2. **整合測試**：檢驗多個模組之間的**介面組合與參數契約**。
  3. **系統測試**：檢驗完整軟硬體系統整體行為與非功能品質（對應系統需求）。
- **⚠️ 整合階段常見的六大錯誤**：
  1. **版本管理問題**（A 模組升級了介面，B 模組仍用舊版）
  2. **遺漏、重複或互相衝突的功能**（雙方都沒做防呆，或重複扣款）
  3. **不正確或不一致的資料結構**（回傳陣列順序或單位定義不同）
  4. **Client 送來的資料違反 Server 的前置條件 (Precondition)**
  5. **錯誤的參數值傳遞**（如寬高參數順序傳反）
  6. **多執行緒 (Threads) 之間的資源互相衝突與死結**

</div>
<div class="content-figure">

![系統整合測試概念圖](../../img/ch07/system_integration_concept.svg)

</div>
</div>
</div>

---

<!-- header: '7.1 整合測試與 V 開發模型' -->

## 純 Java 實戰案例：為什麼兩個 100% 綠燈的類別整合後卻崩潰？

<div class="card-deck">

<div class="two-columns">
<div class="card">

##### 💻 兩個各自獨立開發的純 Java 類別
- **上層呼叫者 ([Calculator.java](../../lab.html?file=LabDemo/src/main/java/u07_mockito/calculator/Calculator.java)，工程師 A)**：
  ```java
  public class Calculator {
      private final CalculatorService service;
      // 透過建構子依賴注入 (Constructor DI)
      public Calculator(CalculatorService service) {
          this.service = service;
      }
      public int divide(int a, int b) {
          // 工程師 A 心想：「除以 0 的防呆應該由底層 Service 負責拋出
          // IllegalArgumentException 吧！」所以直接轉交：
          return service.divide(a, b);
      ...
  ```
- **底層實作 ([RealCalculatorService.java](../../lab.html?file=LabDemo/src/main/java/u07_mockito/calculator/RealCalculatorService.java)，工程師 B)**：
  ```java
  public class RealCalculatorService implements CalculatorService {
      @Override
      public int divide(int a, int b) {
          // 工程師 B 心想：「上層傳進來前一定已經檢查過 b != 0 了！」
          return a / b; // 直接相除！
      ...
  ```

</div>
<div class="card">

##### 💥 單元測試全綠燈 vs. 真實整合大爆炸！
- **1. A 做單元測試 ([CalculatorTest.java](../../lab.html?file=LabDemo/src/test/java/u07_mockito/calculator/CalculatorTest.java#L37))** — 🟩 **綠燈！**
  ```java
  // A 用 Mock 假設底層除以 0 會乖乖拋出 IllegalArgumentException：
  when(calculatorService.divide(6, 0))
      .thenThrow(IllegalArgumentException.class);
  assertThrows(IllegalArgumentException.class,
      () -> calculator.divide(6, 0)); // ✅ 單元測試通過！
  ```
- **2. B 做單元測試 ([RealCalculatorTest.java](../../lab.html?file=LabDemo/src/test/java/u07_mockito/calculator/RealCalculatorTest.java))** — 🟩 **綠燈！**
  - B 只測了正常數值 `divide(6,3)==2`，單元測試也通過！
- **3. 真實整合測試** — 🟥 **崩潰！**
  ```java
  Calculator realCalc = new Calculator(new RealCalculatorService());
  realCalc.divide(6, 0);
  // 💥 炸出 ArithmeticException: / by zero！而非預期的 IllegalArgumentException！
  ```
- 單元測試用 Mock 只驗證了「你以為的假設」；唯有真實整合測試，才能抓出模組間「誰該負責檢查前置條件」的契約斷裂！

</div>
</div>
</div>

---

<!-- header: '7.1 整合測試與 V 開發模型' -->

## 支援整合測試的程式設計基石：建構子依賴注入 (Constructor DI)

<div class="card-deck">

<div class="two-columns">
<div class="card">

#### ❌ 內部硬編碼 `new`（無法隔離與漸進整合）
```java
public class Prime {
    // ❌ 致命寫法：把底層實作死鎖在類別內部！
    private final PrimeChecker checker = new RealPrimeChecker();

    public int[] allPrime(int n) { ... }
}
```
- **為什麼這樣寫會讓測試寸步難行？**
  1. 若 `RealPrimeChecker` 還沒寫完，或內部需要連線真實資料庫，`Prime` 就**完全無法單獨編譯與測試**！
  2. 無法在由上而下測試時換成假程式 (`Stub`)，也無法在單元測試時注入 `Mockito` 替身。

</div>
<div class="card">

#### ✅ 依賴介面 + 建構子注入
```java
public class Prime {
    private final PrimeChecker primeChecker; // 依賴抽象介面
    // ✅ 由外部決定要傳入「假樁 (Stub)」還是「真實物件 (Real)」！
    public Prime(PrimeChecker primeChecker) {
        this.primeChecker = primeChecker;
    }
    public int[] allPrime(int n) { ... }
}
```
- **一套程式碼，支援三種測試階段自由插拔**：
  1. **由上而下測試 (Top-Down)**：`new Prime(new MockPrimeChecker())` *(手寫 Stub)*
  2. **Mockito 動態模擬**：`new Prime(mock(PrimeChecker.class))` *(動態 Mock)*
  3. **由下而上真實整合 (Bottom-Up)**：`new Prime(new RealPrimeChecker())` *(真實組裝)*

</div>
</div>
</div>

---

<!-- _class: lead -->
<!-- header: '7.2 由下而上整合 (Bottom-Up)' -->

# **7.2 由下而上整合測試 (Bottom-Up Integration)**

> 「從最底層不依賴任何人的基礎模組測起；  
> 關鍵在於設計『測試驅動程式 (Test Driver)』主動餵入參數，地基穩固後再逐層往上真實組裝！」

---

<!-- header: '7.2 由下而上整合 (Bottom-Up)' -->

## 什麼是由下而上整合測試 (Bottom-Up Integration)？

<div class="card-deck">

> 💡 從系統相依樹的**最底層葉節點模組**開始測試與組裝，確認地基穩定後再**逐層向上整合**高階模組，直到頂層主控模組完成全系統合龍的漸進式整合策略。

<div class="two-columns">
<div class="card">

### 🧱 核心運作機制：測試驅動程式 (Test Driver)
- **為什麼需要 Driver？**
  - 當我們先測底層模組（如 `E, F, G`）時，呼叫它們的上層模組（如 `B, C, A`）尚未整合進來。
  - 因此必須撰寫輕量的 **Test Driver（測試驅動程式）**，主動傳入測試參數並驗證底層回傳值。
- **現代 JUnit 實務對應**：
  - 不需要另外寫 `main()` 當 Driver——**每一個 `@Test` 單元測試方法本身就是標準的 Test Driver！**

</div>
<div class="card">

### ⚖️ 策略特性與適用情境
- **核心優勢**：
  - ✅ **無須手寫複雜 Stub**：底層模組不依賴其他下層，Driver 撰寫門檻遠低於 Stub。
  - ✅ **錯誤極易定位**：每往上組裝一層，若出現異常即可立即鎖定新加入的介面。
- **主要限制**：
  - ⚠️ **高階流程與 UI 最晚成型**：使用者介面與頂層主控流程必須等到最後階段才能整合驗證。

</div>
</div>
</div>

---

<!-- header: '7.2 由下而上整合 (Bottom-Up)' -->

## 由下而上整合：五步漸進推演圖解

<div class="split46">
<div class="left">

#### 🧱 五步推進流程
1. **步驟 1（測底層葉節點）**：
   - 以 `b, c, a` **Test Driver** 測試底層 **E, F, G, D**。
2. **步驟 2（組裝第一層）**：
   - 以真實 **B** 替換 `b`，改由上層 Driver `a` 驗證 **B-E-F** 互動。
3. **步驟 3**：以真實 **C** 替換 `c`，驗證 **C-G** 與 **B-C** 溝通。
4. **步驟 4**：整合真實 **D**，驗證中層模組群協作。
5. **步驟 5（全系統合龍）**：
   - 以最頂層真實 **A** 替換 `a`，由 Driver `x` 測試全系統！

</div>
<div class="right">

![Bottom-Up Integration](../../img/ch07/HyQJGyS4T.png)

</div>
</div>

---

<!-- header: '7.2 由下而上整合 (Bottom-Up)' -->

## 純 Java 由下而上實戰：`RealPrimeChecker` ➔ `Prime` 漸進組裝

<div class="card-deck">
<div class="two-columns">
<div class="card">

##### 1️⃣ 以 JUnit Driver 先把底層 `RealPrimeChecker` 測穩
- 原始碼：[RealPrimeChecker.java](../../lab.html?file=LabDemo/src/main/java/u07_mockito/prime/RealPrimeChecker.java)（葉節點，零外部依賴）
  ```java
  public class RealPrimeChecker implements PrimeChecker {
      public boolean isPrime(int num) {
          if (num < 2) return false;
          for (int i = 2; i * i <= num; i++)
              if (num % i == 0) return false;
          return true;
      }
  }
  ```
- **Test Driver (`@Test`)**：主動餵入參數驗證底層：
  ```java
  @Test
  void testRealIsPrimeDriver() {
      RealPrimeChecker checker = new RealPrimeChecker();
      assertTrue(checker.isPrime(2));
      assertFalse(checker.isPrime(10));
  }
  ```

</div>
<div class="card">

##### 2️⃣ 底層通過後，向上與真實 `Prime` 組裝整合
- 原始碼：[Prime.java](../../lab.html?file=LabDemo/src/main/java/u07_mockito/prime/Prime.java) ＆ [PrimeTest.java](../../lab.html?file=LabDemo/src/test/java/u07_mockito/prime/PrimeTest.java#L85)
  ```java
  public class Prime {
      private final PrimeChecker checker;
      public Prime(PrimeChecker checker) { this.checker = checker; }
      public int[] allPrime(int n) {
          List<Integer> list = new ArrayList<>();
          for (int i = 2; i <= n; i++)
              if (checker.isPrime(i)) list.add(i);
          return list.stream().mapToInt(i -> i).toArray();
      }
  }
  ```
- **由下而上真實整合（零 Stub / 零 Mock）**：
  ```java
  @Test
  void testAllPrimeWithRealPrimeChecker() {
      Prime prime = new Prime(new RealPrimeChecker()); // 真實組裝
      assertArrayEquals(new int[]{2, 3, 5, 7}, prime.allPrime(10));
  }
  ```

</div>
</div>
</div>

---

<!-- header: '7.2 由下而上整合 (Bottom-Up)' -->

## 純 Java 由下而上實戰：UML 架構與 DI 整合解析

> 💡 [Prime.java](../../lab.html?file=LabDemo/src/main/java/u07_mockito/prime/Prime.java) × [PrimeChecker.java](../../lab.html?file=LabDemo/src/main/java/u07_mockito/prime/PrimeChecker.java) × [RealPrimeChecker.java](../../lab.html?file=LabDemo/src/main/java/u07_mockito/prime/RealPrimeChecker.java)：以 **Constructor DI** 支撐漸進整合！

<div class="split55">
<div class="left">

![Prime × PrimeChecker 由下而上整合 UML 架構圖](../../img/ch07/prime_bottomup_uml.svg)

</div>
<div class="right">

<div class="card" style="padding: 10px 14px; font-size: 16px;">

### 📐 UML 架構關係與整合步驟註解

- **1️⃣ 介面實作 (`┄┄▷ PrimeChecker`)**
  - 空心三角虛線代表 `implements`。`RealPrimeChecker` 為零依賴「**葉節點**」，可優先由 JUnit `@Test` Driver 單獨測穩。
- **2️⃣ 依賴反轉與 DI (`Prime ──▶ PrimeChecker`)**
  - `Prime` 僅持有抽象介面欄位，透過建構子 `+ Prime(PrimeChecker)` 外部注入，避免死鎖 `new RealPrimeChecker()`。
- **3️⃣ 兩階段 Test Driver 推進 (`PrimeTest.java`)**
  - **階段 ① (`testRealIsPrimeDriver`)**：直接驅動驗證底層 `isPrime()`。
  - **階段 ② (`testAllPrimeWithRealPrimeChecker`)**：組裝 `new Prime(new RealPrimeChecker())`，全程**免寫 Stub**（`MockPrimeChecker` 留待 7.3 由上而下整合使用）。

</div>

</div>
</div>

<!--
本頁從物件導向設計與 UML 靜態類別圖的視角，解剖上一頁由下而上整合測試之所以能夠平滑推進的架構前提：依賴反轉原則 (Dependency Inversion Principle, DIP) 與建構子依賴注入 (Constructor Dependency Injection)。在傳統高耦合寫法中，上層 Prime 直接在類別內部 new RealPrimeChecker()，不僅違反介面隔離，也使編譯與測試強綁定；引入抽象介面 PrimeChecker 後，高階演算法模組 Prime 與底層演算法實作 RealPrimeChecker 同時依賴同一份抽象契約。圖中標示的兩個關鍵 UML 符號語意為：(1) 實線單向關聯箭頭（Prime 指向 PrimeChecker）表示 Prime 持有抽象型別成員並於 allPrime(n) 呼叫 isPrime(x)；(2) 帶有空心白色三角形的虛線箭頭（RealPrimeChecker 指向 PrimeChecker）代表 UML 實現關係 (Realization / implements)。在測試執行層次上，7.2 節的 JUnit 5 Test Driver 採取兩階段由下而上驅動：先於葉節點階段單獨驗證 RealPrimeChecker 的邊界輸入 (n < 2、合數、質數)，確認基礎單元穩固後再透過建構子注入與真實 Prime 類別組裝，藉此徹底省去手寫左下角 MockPrimeChecker Stub 的維護成本，並在整合瞬間即可真實檢驗 Prime 與 PrimeChecker 間的介面契約是否一致（對應前述 7.1 節 Calculator 與 RealCalculatorService 的契約驗證教訓）。
-->

---

<!-- _class: lead -->
<!-- header: '7.3 由上而下整合 (Top-Down)' -->

# **7.3 由上而下整合測試 (Top-Down Integration)**

> 「當底層演算法或資料庫還沒寫好，但上層邏輯急需先行驗證時——  
> 先接上一個極簡的『假程式 / 存根 (Test Stub)』，讓高階模組能立刻跑起來！」

---

<!-- header: '7.3 由上而下整合 (Top-Down)' -->

## 什麼是由上而下整合測試 (Top-Down Integration)？

> 💡 從系統相依樹的**最頂層主控模組（如 UI／Controller）**出發，在底層模組尚未開發完成前，先以極簡的**測試存根 (Test Stub)** 模擬下層介面與固定回傳值，再**逐層向下替換為真實模組**直到全系統整合完成。

<div class="split46">
<div class="left">

#### 🧩 核心運作與五步推進
- **Test Stub（測試存根／假程式）**：
  - 只求**介面簽章吻合**並回傳固定假資料，不實作真實演算法，讓上層流程提早驗證與展示。
- **五步推進流程**：
  1. 先以 `b, c, d` **Stubs** 測頂層 **A**；
  2. 換上真實 **B, C, D** 並為底層寫 `e, f, g` Stubs；
  3. 採深度優先或廣度優先逐層替換，直到全真模組合龍！

</div>
<div class="right">

![Top-Down Integration](../../img/ch07/Sye8GJrVT.png)

</div>
</div>

---

<!-- header: '7.3 由上而下整合 (Top-Down)' -->

## 由上而下實戰推演：平行開發「質數列印」三模組

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 1️⃣ 階段一：先測頂層 `display()`
- 此時 `allPrime()` 尚未實作，撰寫極簡 **Stub** 固定回傳 `{2, 3, 5, 7}`，讓上層先驗證輸出格式：
```java
// Stub 假程式：不寫演算法，只回傳固定假陣列
int[] allPrime(int n) {
    return new int[]{2, 3, 5, 7};
}
```
- **階段三（最終合龍）**：
  - 待底層實作完畢，最後將 Stub 替換為真實的 `RealPrimeChecker`，完成全系統真實整合！

</div>
<div class="card">

### 2️⃣ 階段二：換上真實 `allPrime()` + 底層手寫 Stub
- 真實 `Prime.allPrime()` 透過介面呼叫下層 `isPrime(i)`，再注入手寫 Stub `MockPrimeChecker` 進行隔離測試：
```java
// 真實中層程式：allPrime() 呼叫下層 primeChecker.isPrime(i)
public int[] allPrime(int n) {
    List<Integer> res = new ArrayList<>();
    for (int i = 2; i <= n; i++)
        if (primeChecker.isPrime(i)) res.add(i);
    return res.stream().mapToInt(i -> i).toArray();
}
// 手寫底層 Stub：硬編碼假資料，不寫質數演算法
public class MockPrimeChecker implements PrimeChecker {
    public boolean isPrime(int n) { return (n == 2 || n == 3 || n == 5); }
}
@Test void testAllPrimeWithMyMock() {
    Prime prime = new Prime(new MockPrimeChecker());
    assertArrayEquals(new int[]{2, 3, 5}, prime.allPrime(5));
}
```

</div>
</div>
</div>

---

<!-- _class: lead -->
<!-- header: '7.4 整合測試策略大比拼' -->

# **7.4 整合測試策略比較與三明治整合法**

> 「由上而下能提早確認高階流程但手寫 Stub 很累；由下而上 Driver 好寫但高階介面太晚驗證——  
> 實務上最常將兩者折衷結合，採用上下夾擊的『三明治整合法 (Sandwich Integration)』！」

---

<!-- header: '7.4 整合測試策略大比拼' -->

## 四大整合測試策略全方位對比矩陣

<div class="card-deck">

> 💡 為什麼從剛才的 `MockPrimeChecker` 可以看出「**設計 Stub 比設計 Driver 困難**」？因為 `MockPrimeChecker` 只硬編碼到 5，一旦上層改測 `allPrime(10)` 就會因漏掉 7 而失靈！

| 評估維度 | 大霹靂整合 (Big Bang) | 由上而下 (Top-Down) | 由下而上 (Bottom-Up) | 三明治整合 (Sandwich / 混合式) |
| :--- | :--- | :--- | :--- | :--- |
| **核心整合方向** | 所有類別寫完一次全部拼裝 | 從頂層主控/UI 往下逐步整合 | 從底層基礎工具/DAO 往上整合 | 以中間核心業務層為目標，上下夾擊 |
| **所需輔助程式** | 無（看似省事，實則災難） | 需設計大量 **Stubs（較困難）** | 需設計 **Drivers（JUnit 即 Driver，較容易）** | 頂層用少量 Stubs，底層用 Drivers |
| **最大優勢** | 無須撰寫額外替身輔助碼 | **儘早向使用者展示並確認系統介面與高階控制流程** | **底層地基穩固、Driver 易於以 JUnit 撰寫、錯誤易定位** | 兼顧早期高階流程確認與底層演算法穩定度 |
| **主要缺點 / 風險** | 錯誤全混在一起，**缺陷極難定位** | 手寫 Stub 難以模擬複雜狀態（如 `allPrime(10)` 漏掉 `7`） | **高階業務與 UI 最晚才成型**，若需求變更將引發大幅重工 | 需較周密的雙向測試規劃與團隊分工 |
| **純 Java `Prime` 對應** | 全部寫完才第一次跑 `main()` | `new Prime(new MockPrimeChecker())` | `RealPrimeChecker` ➔ `new Prime(new RealPrimeChecker())` | 頂層 UI 配 Stub、底層算術配 JUnit，於 `Prime` 層會師 |

</div>

---

<!-- header: '7.4 整合測試策略大比拼' -->

## 互動視覺化實驗室：四大整合策略演進模擬器（Driver vs. Stub）

<div class="int-interactive-stage" id="int-strat-lab">
<div class="shrink-toolbar">
  <div class="shrink-toolbar-group">
    <button type="button" class="shrink-btn is-active" data-int-mode="bu">1. 由下而上 (Bottom-Up)</button>
    <button type="button" class="shrink-btn" data-int-mode="td">2. 由上而下 (Top-Down)</button>
    <button type="button" class="shrink-btn" data-int-mode="sw">3. 三明治 (Sandwich)</button>
    <button type="button" class="shrink-btn" data-int-mode="bb">4. 大霹靂 (Big Bang)</button>
  </div>
  <div class="shrink-toolbar-group">
    <button type="button" class="shrink-btn is-primary" id="int-next-btn">⏭️ 推進下一步</button>
    <button type="button" class="shrink-btn" id="int-reset-btn">↺ 重設</button>
  </div>
</div>

<div class="int-grid">
  <div class="shrink-panel">
    <div class="shrink-panel-title">
      <span>🌳 模組相依樹（7 個純 Java 模組）</span>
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
          <rect width="140" height="46" rx="8"/><text x="70" y="20" text-anchor="middle" font-size="12" font-weight="800" fill="#0f172a">E: RealPrimeChecker</text><text x="70" y="36" text-anchor="middle" font-size="10.5" fill="#15803d" class="node-role">真實模組 ✅</text>
        </g>
        <g class="int-node st-real" id="int-node-F" transform="translate(175,210)">
          <rect width="140" height="46" rx="8"/><text x="70" y="20" text-anchor="middle" font-size="12" font-weight="800" fill="#0f172a">F: RangeValidator</text><text x="70" y="36" text-anchor="middle" font-size="10.5" fill="#15803d" class="node-role">真實模組 ✅</text>
        </g>
        <g class="int-node st-real" id="int-node-G" transform="translate(355,210)">
          <rect width="140" height="46" rx="8"/><text x="70" y="20" text-anchor="middle" font-size="12" font-weight="800" fill="#0f172a">G: FileWriter</text><text x="70" y="36" text-anchor="middle" font-size="10.5" fill="#15803d" class="node-role">真實模組 ✅</text>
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
      <span id="int-mode-title">🧱 由下而上 (Bottom-Up)</span>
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
    <div class="shrink-banner" id="int-step-banner">💡 點擊「⏭️ 推進下一步」觀察各層真實模組如何逐步取代 Driver 或 Stub！</div>
  </div>
</div>
</div>

---

<!-- header: '7.4 整合測試策略大比拼' -->

## 概念核對問答 (CCQ 1)

<div class="ccq-columns">
<div class="ccq-text">

<!-- id: sqa-ch07-ccq1 -->
**問題情境**：  
團隊正在開發一套無人自動駕駛控制系統：底層是直接與感測器（光達、雷達）通訊的高頻硬體驅動模組，頂層是決策與路徑規劃演算法。硬體部門回報感測器實體電路板目前極為脆弱且容易過熱故障。軟體測試工程師此時若要展開整合測試，最合理的策略應為何？

- **A)** 採用大霹靂整合，等待整車硬體與車載電腦全部組裝完畢後直接上路進行道路測試
- **B)** 採用由下而上整合，直接在真實車輛上長時間持續讀取實體匯流排感測器訊號
- **C)** 採用由上而下整合，先為脆弱的底層硬體撰寫 Stubs 模擬雷達資料以驗證高層演算法
- **D)** 完全不進行任何整合測試，只要感測器模組單元測試全數覆蓋即可直接出廠

</div>
<div class="ccq-logo">

<a href="https://nlhsueh.github.io/nickedupocket/#/student/sqa-ch07-ccq1" target="_blank"><img src="../../img/ch07/sqa-ch07-ccq1.png" alt="QR Code" /></a>

</div>
</div>

---

<!-- _class: lead -->
<!-- header: '7.5 隔離架構與測試替身原則' -->

# **7.5 隔離架構與測試替身原則 (Test Doubles)**

> 「剛才為了測 `Prime` 還得自己手寫一個 `MockPrimeChecker.java` 類別，太麻煩了！  
> 現代測試架構將這種替代品統稱為『測試替身 (Test Double)』，並由 Mockito 動態生成！」

---

<!-- header: '7.5 隔離架構與測試替身原則' -->

## 邏輯串接：從 Stubs/Drivers 到 Gerard Meszaros 五大測試替身

<div class="card-deck">

> 💡 在現代 JUnit 5 架構中，**`@Test` 本身就是 Driver**；而用來隔離真實依賴的五種替代品則統稱為 **Test Double（測試替身，源自電影替身演員 Stunt Double）**！

<div class="two-columns-64">
<div class="card">

1. **Dummy Object (虛設物件)**：僅用來**填充建構子或方法的必填參數列表**，測試過程中完全不會被調用（通常直接傳入 `null` 或空物件）。
2. **Stub (樁物件 / 填補物件)**：
   - 為受測物件提供**硬編碼或預設的固定回傳值**（如`when(checker.isPrime(3)).thenReturn(true)`），專司「提供間接輸入」。
3. **Spy (間諜物件)**：包裹真實物件（或部分實作物件），未打樁時執行原本邏輯，同時**秘密記錄被調用的次數與參數**。
4. **Mock Object (模擬物件)**：
   - 專注於**行為驗證 (Behavior Verification)**，透過 `verify()` 檢驗 SUT 是否依預期次數、參數與順序呼叫依賴項。
5. **Fake Object (偽物件)**：
   - 擁有**真實可運作但簡化的邏輯實作**（如用 Java `HashMap` 實作的記憶體資料庫 `FakeUserRepository`），有狀態且會動，但不適合正式生產環境。

</div>
<div class="card">

### 📊 五大測試替身速查表
| 替身種類 | 核心職責與口訣 | 驗證焦點 |
| :--- | :--- | :---: |
| **Dummy** | 純湊數佔位參數（啞巴木頭） | 無 |
| **Stub** | 提供固定預設回傳值（錄音機） | **狀態驗證**<br>*(State)* |
| **Spy** | 包裝真實物件並局部打樁（監視器） | 狀態 + 行為 |
| **Mock** | 驗證互動次數與參數（嚴格教官） | **行為驗證**<br>*(Behavior)* |
| **Fake** | 輕量簡化版可用實作（`HashMap` DB） | **狀態驗證**<br>*(State)* |

</div>
</div>
</div>

---

<!-- header: '7.5 隔離架構與測試替身原則' -->

## 五大測試替身動態圖解：一圖看懂五兄弟互動分工

<div style="text-align:center; margin-top: 6px;">
  <img src="../../img/ch07/test_doubles_5types.svg" alt="五大測試替身動態圖解" style="width: 96%; max-height: 545px; object-fit: contain; border-radius: 10px;" />
</div>

<!--
本頁以動態視覺圖解完整對照 Gerard Meszaros 所定義的五大測試替身（Dummy、Stub、Fake、Spy、Mock）與待測物件（SUT）之間的資料流與驗證焦點：
1. Dummy 僅滿足方法簽章與建構子必填參數，測試期間零呼叫；
2. Stub 負責提供預設的間接輸入（Indirect Input），控制執行分支並以狀態驗證為主；
3. Fake 具備真實簡化版邏輯與記憶體狀態（如 InMemoryRepository），寫入後能真實查出，但不適用於正式環境；
4. Spy 在預設執行真實邏輯的同時進行側錄，兼顧狀態驗證與事後互動查核；
5. Mock 本身無真實邏輯，專責於行為驗證（Behavior Verification），透過 verify() 嚴格確認關鍵外部互動的次數與參數契約。
-->

---

<!-- header: '7.5 隔離架構與測試替身原則' -->

## 五大測試替身詳解 (1)：Dummy（虛設）與 Stub（存根）

<div class="card-deck">
<div class="two-columns">
<div class="card">

### 1. Dummy Object（虛設物件：純湊數佔位）
- **使用時機**：待測方法或建構子的參數簽章規定**必須傳入某個依賴物件**，但本次測試情境根本**不會觸發該依賴**。
- **特性**：只為了讓程式能編譯並通過參數檢查，測試全程不會呼叫它的任何方法。

```java
// 測試「訂單金額加總」，全程不會寫入稽核日誌
AuditLogger dummyLogger = null; // 或 new DummyLogger() {}
OrderService svc = new OrderService(dummyLogger);

int total = svc.calcTotal(List.of(100, 250));
assertEquals(350, total); // ✅ 焦點只在計算結果
```
- **口訣**：**「有傳就好，絕不開口」**。

</div>
<div class="card">

### 2. Stub（測試存根：提供固定間接輸入）
- **使用時機**：待測物件需要向外部查詢資料（如股價、匯率、天氣、時間），我們想**鎖死回傳值**以控制測試分支。
- **特性**：提供預設的「罐頭回應（Canned Answers）」，甚至可模擬拋出例外；驗證焦點是**待測物件的回傳狀態**。

```java
// 佈樁鎖死降雨機率為 85%，測試是否建議帶傘
WeatherApi stubApi = mock(WeatherApi.class);
when(stubApi.getRainProbability("Taipei")).thenReturn(85);

WeatherAdvisor advisor = new WeatherAdvisor(stubApi);
assertTrue(advisor.shouldCarryUmbrella("Taipei")); // 狀態驗證
```
- **口訣**：**「你問我什麼，我就照劇本回什麼」**。

</div>
</div>
</div>

<!--
Dummy 與 Stub 是最基礎且在單元／窄整合測試中出現頻率最高的兩種測試替身。兩者皆不驗證互動次數：Dummy 僅解決型別系統的參數必填要求（若在測試中意外被呼叫，理想實作甚至可拋出 UnsupportedOperationException 以提早發現非預期依賴）；Stub 則專注於提供「間接輸入（Indirect Input）」，讓測試能穩定重現特定邊界條件（例如高降雨機率、帳戶餘額不足或外部 API 逾時），最終仍以待測系統對外的回傳值或狀態變化作為斷言依據（State Verification）。
-->

---

<!-- header: '7.5 隔離架構與測試替身原則' -->

## 五大測試替身詳解 (2)：Fake（偽物件：真的會動的簡化實作）

<div class="card-deck" style="font-size: 0.92em;">
<div class="two-columns-64">
<div class="card" style="padding: 12px 16px;">

### 3. Fake Object（偽造物件：有狀態、可運作）
- **使用時機**：需要真實的「存入 ➔ 查出 ➔ 刪除」狀態演變，但連真實資料庫（PostgreSQL / MySQL）太慢、環境太重。
- **特性**：以輕量結構（如 `HashMap`）寫出**真正會動的簡化實作**，但**不可上線生產環境**（重啟即消失、無併發鎖）。

```java
class InMemoryUserRepo implements UserRepository {
    private final Map<String, User> store = new HashMap<>();
    public void save(User u) { store.put(u.getId(), u); }
    public User findById(String id) { return store.get(id); }
}
```

</div>
<div class="card" style="padding: 12px 16px;">

### 🔍 Fake vs. Stub 一眼分清
| 比較維度 | Stub（測試存根） | Fake（偽造物件） |
| :--- | :--- | :--- |
| **內部邏輯** | 回傳寫死結果 | **有真實簡化邏輯與狀態** |
| **存後再查** | 查不到剛存入資料 | **可查出剛 `save()` 物件** |
| **常見實例** | `when().thenReturn()` | `InMemoryRepo`、H2 DB |

- **實戰案例**：測「註冊 ➔ 立刻登入」流程時，用 `InMemoryUserRepo` 1 毫秒即可跑完完整狀態循環！

</div>
</div>
</div>

<!--
Fake 經常被初學者與 Stub 混淆，關鍵區別在於「是否具備真實可運作的狀態與邏輯」。Stub 只是靜態回應預設值，無法反映多次操作之間的狀態演變；Fake 則提供符合介面契約的輕量實作（例如以 HashMap 模擬資料庫、以 H2 In-Memory DB 取代線上關聯式資料庫、或以記憶體佇列取代雲端訊息中介軟體）。Google 工程實務中非常推崇撰寫可跨測試共用的高品質 Fake，因為它既能維持毫秒級執行速度，又能避免過度依賴 Mock 導致測試與實作細節緊密耦合。
-->

---

<!-- header: '7.5 隔離架構與測試替身原則' -->

## 五大測試替身詳解 (3)：Spy（間諜）與 Mock（模擬物件）

<div class="card-deck" style="font-size: 0.90em;">
<div class="two-columns">
<div class="card" style="padding: 12px 16px; min-width: 0;">

### 4. Spy（間諜物件：事後查帳與雙重型態）
- **核心定位**：記錄間接輸出供事後查帳，**並非所有 Spy 都執行真實外部 I/O**：
  - **手寫 Spy**：攔截外部副作用（如 `RecordingEmailSender` 記下收件人而非真寄信），驗證 SUT 業務規則。
  - **框架 Spy**：Mockito `spy(realObj)` 包裹真實物件、保留既有運算邏輯，必要時以 `doReturn().when()` 局部打樁。

```java
class RecordingEmailSender implements EmailSender {
  List<String> sentTo = new ArrayList<>();
  public void send(String to, String msg) { sentTo.add(to); }
}
var spyMail = new RecordingEmailSender();
var notifier = new OrderNotifier(spyMail); // 僅已付款才通知

notifier.notifyReceipt("guest@fcu.edu.tw", false); // ❌ 未付款
notifier.notifyReceipt("alice@fcu.edu.tw", true);  // ✅ 已付款
assertEquals(List.of("alice@fcu.edu.tw"), spyMail.sentTo);
// 框架 Spy: spy(billing) 跑真邏輯，只用 doNothing() 隔離寄信
```

</div>
<div class="card" style="padding: 12px 16px; min-width: 0;">

### 5. Mock Object（模擬物件：嚴格驗證互動契約）
- **使用時機**：驗證 SUT 是否依約定次數與參數呼叫外部依賴（<strong>行為驗證 Behavior Verification</strong>）。
- **特性**：無真實邏輯之空殼代理，以 `verify()` 把關「該叫 1 次、不該叫 0 次」的互動契約。

```java
var mockPay = mock(PaymentGateway.class);
var svc = new CheckoutService(mockPay);

svc.payOrder("ORD-01", 500);   // ✅ 合法金額：扣款 1 次
verify(mockPay, times(1)).charge("ORD-01", 500);

svc.payOrder("ORD-02", -10);   // ❌ 無效金額：嚴禁扣款
verify(mockPay, never()).charge("ORD-02", -10);
verifyNoMoreInteractions(mockPay); // 不可有額外呼叫
```

- **實務提醒**：僅為關鍵外部副作用立約，**勿對內部步驟過度 `verify()`**，避免測試與實作細節過度耦合而脆化。

</div>
</div>
</div>

<!--
本頁針對五大測試替身中專注於「間接輸出（Indirect Output）」的 Spy 與 Mock 進行概念校準與對照：
1. Spy 的雙重型態與外部 I/O 迷思釐清：根據 Gerard Meszaros 的定義，Spy 的本質是「在系統執行後保留紀錄以供事後查帳（Post-hoc inspection）」。初學者常誤以為所有 Spy 都必須實際連上外部系統（例如真正透過 SMTP 寄信），然而在測試替身語境下存在兩種截然不同的實作形式：(a) 手寫記錄器（Recording Spy，如 RecordingEmailSender），透過實作介面攔截昂貴或不穩定的外部 I/O 副作用，僅於記憶體中記下呼叫參數，並搭配受測系統（SUT，如 OrderNotifier 的付款狀態判斷規則）驗證「未付款不寄、已付款才寄」的商業邏輯，避免孤立測試寫死的信箱清單；(b) 測試框架動態 Spy（如 Mockito.spy(realObj)），將既有的真實運算物件包裝起來，對未打樁的方法執行真實程式碼並同步側錄呼叫歷程，且可搭配 doReturn(...).when(spy).method() 局部覆寫特定方法（Partial Mock）。
2. Mock 的互動契約驗證與反過度耦合提醒：Mock 本身不含真實商業邏輯，專責於行為驗證（Behavior Verification），在測試結尾透過 times(1)、never() 與 verifyNoMoreInteractions() 嚴格確認受測系統對關鍵外部副作用（扣款、寫入稽核、發送通知）的呼叫契約。實務上應僅將行為驗證應用於跨系統邊界或不可逆的外部相依物件，切忌對內部私有協作流程逐行進行 verify()，否則會導致測試與內部實作高度耦合（Brittle Tests），一旦重構內部呼叫順序便全盤紅燈，卻無助於捕捉真實業務契約錯誤。
-->

---

<!-- header: '7.5 隔離架構與測試替身原則' -->

## 為什麼需要測試替身？以 `LabDemo` 股票市值計算 (`MarketTest`) 為例

> 💡 [Market.java](../../lab.html?file=LabDemo/src/main/java/u07_mockito/stock/Market.java) 與 [MarketTest.java](../../lab.html?file=LabDemo/src/test/java/u07_mockito/stock/MarketTest.java)：若直接連線證交所 API，早上測台積電 `1035` 元通過，下午漲到 `1050` 元就會失準——因此須用 **Stub 隔離外部 `StockService`**！

<div class="split55">
<div class="left">

![Market UML 類別圖](../../img/ch07/market_uml.svg)

</div>
<div class="right">

<div class="card" style="padding: 12px 16px;">

### 🧪 關鍵隔離程式碼（`MarketTest.java`）
```java
// 1. 隔離外部股價 API：建立 StockService 替身
StockService stockService = mock(StockService.class);
market.setStockService(stockService);

// 2. 純資料實體直接 new 真實物件（不 Mock！）
Stock tsmc = new Stock("2330", "TSMC", 10);
Stock etf  = new Stock("0050", "0050", 100);
market.setStocks(List.of(tsmc, etf));

// 3. 佈樁凍結股價：徹底消除不確定性與網路依賴
when(stockService.getPrice(tsmc)).thenReturn(1035.0);
when(stockService.getPrice(etf)).thenReturn(195.0);

// 4. 斷言總市值：1035*10 + 195*100 = 29850.0
assertEquals(29850.0, market.getMarketValue());
```
- **重點對比**：外部網路依賴（`StockService`）用 **Mock/Stub**；純資料實體（`Stock`、`List`）用**真實物件**！

</div>

</div>
</div>

---

<!-- header: '7.5 隔離架構與測試替身原則' -->

## 何時該用 Mock？何時不該用？警惕「脆化測試 (Brittle Tests)」

<div class="card-deck">

> 💡 **測試應專注於外顯行為 (Behavior-centric)，而非內部實作細節**！濫用 Mock 將使測試淪為重構的絆腳石。

<div class="two-columns">
<div class="card">

- **✅ 適合使用 Mock / Stub 的四大情境**：
  1. **外部或第三方依賴**：如 `StockService` 股價 API、簡訊發送、信用卡扣款閘道。
  2. **共享或緩慢的外部資源**：遠端資料庫查詢、檔案系統 I/O。
  3. **尚未開發完成的協同模組**：如平行開發中尚未寫好的 `PrimeChecker`。
  4. **非確定性行為 (Non-deterministic)**：系統時間 (`LocalDateTime.now()`)、隨機亂數。

- **❌ 不應使用 Mock 的三大情境（請直接 `new` 物件！）**：
  1. **純領域邏輯與演算法**：排序、金額加減、字串處理。
  2. **值物件與資料實體 (Value Objects / Entities)**：如 `new Stock("2330", "TSMC", 10)`
  3. **Java 標準庫容器**：切勿 Mock `List`、`ArrayList` 或 `Map`。

</div>
<div class="card">

### 🚨 脆化測試與過度 Mock 三大反模式
- **什麼是脆化測試 (Brittle Tests)？**
  - 當你重構了生產程式碼的**內部實作細節**（例如將 `for` 迴圈改寫為 Stream，或調整內部呼叫順序），在**公開業務行為與輸出結果完全正確**的前提下，測試案例卻突然大面積紅燈失敗！
- **過度 Mock (Over-Mocking) 三大反模式**：
  1. **Mock Everything（Mock 所有東西）**：一個測試 mock 了七八個物件並塞滿 `when().thenReturn()`，等於只是把生產程式碼用 Mockito 抄寫一遍。
  2. **緊密耦合內部細節**：過度使用 `verify()` 綁死內部非公開步驟的呼叫次數，一重構就斷裂。
  3. **Test Oracle 迷失（假綠燈）**：如 7.1 的 `CalculatorTest`，只驗證自己幻想的 Mock 例外，結果真實整合時當場炸出 `ArithmeticException`！

</div>
</div>
</div>

---

<!-- header: '7.5 隔離架構與測試替身原則' -->

## 互動實作練習：五大測試替身 (Test Double) 情境判別挑戰

<div class="td-quiz-stage" id="td-quiz-lab">
<div class="shrink-toolbar">
  <div class="shrink-toolbar-group">
    <span style="font-size:15px;font-weight:800;color:#0b3c5d;">🎯 請為以下 5 個 Java 測試情境，點選最精確的 Test Double 類型：</span>
  </div>
  <div class="shrink-toolbar-group">
    <button type="button" class="shrink-btn is-primary" id="td-check-btn">✅ 送出核對</button>
    <button type="button" class="shrink-btn" id="td-explain-btn">📖 顯示詳解</button>
    <button type="button" class="shrink-btn" id="td-reset-btn">↺ 重填</button>
  </div>
</div>

<div class="td-quiz-list">
  <div class="td-quiz-row" data-ans="Dummy">
    <div class="td-q-text"><strong>Q1.</strong> 建構子 <code>new OrderService(repo, logger)</code> 必填 <code>logger</code>，但此測試完全不印日誌，只傳空物件佔位。
      <div class="td-q-explain">💡 <strong>Dummy</strong>：僅為了通過編譯填塞參數列表，過程中從未被呼叫。</div>
    </div>
    <div class="td-opts"><button type="button" class="td-opt-btn">Dummy</button><button type="button" class="td-opt-btn">Stub</button><button type="button" class="td-opt-btn">Spy</button><button type="button" class="td-opt-btn">Mock</button><button type="button" class="td-opt-btn">Fake</button></div>
  </div>
  <div class="td-quiz-row" data-ans="Stub">
    <div class="td-q-text"><strong>Q2.</strong> 測試 <code>MarketTest</code> 時寫 <code>when(stockService.getPrice(tsmc)).thenReturn(1035.0)</code> 固定回傳台積電股價。
      <div class="td-q-explain">💡 <strong>Stub</strong>：專責提供固定預設回傳值（間接輸入），不驗證呼叫次數。</div>
    </div>
    <div class="td-opts"><button type="button" class="td-opt-btn">Dummy</button><button type="button" class="td-opt-btn">Stub</button><button type="button" class="td-opt-btn">Spy</button><button type="button" class="td-opt-btn">Mock</button><button type="button" class="td-opt-btn">Fake</button></div>
  </div>
  <div class="td-quiz-row" data-ans="Spy">
    <div class="td-q-text"><strong>Q3.</strong> 用 <code>spy(new OrderBillingService())</code> 跑真實計價邏輯，只用 <code>doNothing()</code> 隔離寄信副作用並側錄次數。
      <div class="td-q-explain">💡 <strong>Spy</strong>：包裹真實物件執行原程式碼，局部隔離外部時間／I/O 副作用並記錄呼叫。</div>
    </div>
    <div class="td-opts"><button type="button" class="td-opt-btn">Dummy</button><button type="button" class="td-opt-btn">Stub</button><button type="button" class="td-opt-btn">Spy</button><button type="button" class="td-opt-btn">Mock</button><button type="button" class="td-opt-btn">Fake</button></div>
  </div>
  <div class="td-quiz-row" data-ans="Mock">
    <div class="td-q-text"><strong>Q4.</strong> 測試結帳流程時撰寫 <code>verify(paymentGateway, times(1)).charge(500)</code> 嚴格檢驗扣款恰好呼叫 1 次。
      <div class="td-q-explain">💡 <strong>Mock</strong>：核心為「行為驗證 (Behavior Verification)」，檢驗互動次數與參數。</div>
    </div>
    <div class="td-opts"><button type="button" class="td-opt-btn">Dummy</button><button type="button" class="td-opt-btn">Stub</button><button type="button" class="td-opt-btn">Spy</button><button type="button" class="td-opt-btn">Mock</button><button type="button" class="td-opt-btn">Fake</button></div>
  </div>
  <div class="td-quiz-row" data-ans="Fake">
    <div class="td-q-text"><strong>Q5.</strong> 用 <code>HashMap&lt;String, User&gt;</code> 實作輕量級 <code>InMemoryUserRepo</code>，具備真實 <code>save()</code> 與 <code>findByEmail()</code> 狀態。
      <div class="td-q-explain">💡 <strong>Fake</strong>：擁有真實可運作但簡化的邏輯實作，適合快速測試但不可上正式環境。</div>
    </div>
    <div class="td-opts"><button type="button" class="td-opt-btn">Dummy</button><button type="button" class="td-opt-btn">Stub</button><button type="button" class="td-opt-btn">Spy</button><button type="button" class="td-opt-btn">Mock</button><button type="button" class="td-opt-btn">Fake</button></div>
  </div>
</div>
<div class="shrink-banner" id="td-feedback">👆 請依序點選 5 題的替身類型，再按「✅ 送出核對」！</div>
</div>

---

<!-- header: '7.5 隔離架構與測試替身原則' -->

## 概念核對問答 (CCQ 2)

<div class="ccq-columns">
<div class="ccq-text">

<!-- id: sqa-ch07-ccq2 -->
**問題情境**：  
資深架構師在審查小明的測試程式碼時，發現小明在測試 `OrderCheckoutService` 時，將內部的 `TaxCalculator`、`DiscountRuleEngine` 與 `OrderEntity` 全部使用 Mock 嚴格設定並逐行 `verify()`，因而提醒他「避免過度 Mocking，應優先採用真實物件或 Fake 物件」。請問下列哪一項**不是**過度 Mock 帶來的缺點？

- **A)** 重構內部輔助方法或調用順序時，極易造成測試非預期失敗（脆化測試 Brittle Tests）
- **B)** 測試案例過度綁定內部實作細節，如同把生產程式碼用 Mockito 語法重抄一遍
- **C)** 容易掩蓋外部依賴真實行為契約變動，產生「單元測試全綠、上線卻崩潰」的假綠燈幻覺
- **D)** 測試案例能自動啟動真實資料庫鎖定機制，精準抓出高併發交易下的死結 (Deadlock)

</div>
<div class="ccq-logo">

<a href="https://nlhsueh.github.io/nickedupocket/#/student/sqa-ch07-ccq2" target="_blank"><img src="../../img/ch07/sqa-ch07-ccq2.png" alt="QR Code" /></a>

</div>
</div>

---

<!-- _class: lead -->
<!-- header: '7.6 Mockito 實戰與行為驗證' -->

# **7.6 Lab: Mockito 測試驅動與模擬**

> 「打開 `LabDemo/src/test/java/u07_mockito`，直接點擊綠色三角形 ▶️：  
> 體驗從手寫 `MockPrimeChecker` 進化至動態 `mock()`、`@InjectMocks`、`spy()` 與 `verify()`！」

---

<!-- header: '7.6 Mockito 實戰與行為驗證' -->

## Mockito 框架簡介：核心類別、註解與常用方法

<div class="card-deck">

> 💡 **Mockito** 是 Java 生態系最主流的動態測試替身框架：於執行期自動生成介面／類別的代理物件，免去手寫大量 `MockXxx.java` 的負擔，並無縫整合 JUnit 5。

| 類別 / 註解 / 方法 | 所屬階段 | 核心用途與實務說明 |
| :--- | :---: | :--- |
| **`@ExtendWith(MockitoExtension.class)`** | JUnit 5 引擎 | 掛載於測試類別上方，自動初始化所有 `@Mock`、`@Spy` 與 `@InjectMocks` 欄位 |
| **`Mockito.mock(Class)`** / **`@Mock`** | 建立替身 | 產生全虛擬空殼替身（未打樁的方法預設回傳 `0`、`false`、`null`） |
| **`Mockito.spy(obj)`** / **`@Spy`** | 建立替身 | 包裹真實物件，未打樁時執行原程式碼，僅針對特定方法局部覆寫（Partial Mock） |
| **`@InjectMocks`** | 依賴注入 | 自動建立受測物件（SUT），並將同類別內的 `@Mock` / `@Spy` 注入建構子或欄位 |
| **`when(call).thenReturn(val)`** | 佈樁 Stubbing | 指定當替身收到特定參數呼叫時，回傳預設值（亦可改用 `thenThrow(ex)` 模擬例外） |
| **`doReturn(val).when(spy).call()`** | 佈樁 Stubbing | 專用於 `spy()` 局部打樁，避免在設定階段誤觸發真實方法 |
| **`verify(mock, times(n)).call()`** | 行為驗證 | 稽核 SUT 是否依預期次數（`times(1)`、`never()`、`atLeastOnce()`）呼叫依賴項 |

</div>

---

<!-- header: '7.6 Mockito 實戰與行為驗證' -->

## 觀念釐清：避免混淆 Mockito 中的 Stub、Mock 與 Spy！

<div class="card-deck">

> 💡 在 Mockito 中，建 Stub 和建 Mock **都叫 `mock()`**，而 `mock()` 和 `spy()` **都能 `verify()` 驗次數**——抓住兩條分水嶺就能一秒釐清！

<div class="two-columns">
<div class="card">

### ⚖️ 1. `Stub` vs. `Mock`：都在餵假資料，怎麼分？
- **分水嶺：「誰會讓測試失敗？」（驗結果 vs. 驗過程）**
  - **扮演 Stub（狀態驗證 State Verification）**：
    - 只寫 `when(...).thenReturn(...)` 餵入間接輸入，最後只 `assertEquals(SUT 結果)`（如 `MarketTest` 凍結股價）。
    - **Stub 本身永遠不會讓測試失敗**，不在乎被呼叫幾次。
  - **扮演 Mock（行為驗證 Behavior Verification）**：
    - 加上 `verify(dep, times(n))...` 檢查呼叫次數／參數（尤其適合無回傳值的 `void` 方法，如扣款、發信）。
    - 只要互動不符約定，**Mock 驗證直接亮紅燈失敗**！

</div>
<div class="card">

### 🎭 2. `Mock` vs. `Spy`：都能 `verify()` 驗次數，怎麼分？
- **經典理論（Meszaros）**：Spy 偏**事後查帳**，Mock 偏**事前立約**。
- **Mockito 實務分水嶺：「背後有沒有真實物件？」**
  - **`mock(Foo.class)`（全虛擬空殼）**：
    - 內部**沒有真實程式碼**；未打樁的方法一律回傳預設空值（`0` / `false` / `null`）。
  - **`spy(new Foo())`（包裹真實物件 / Partial Mock）**：
    - 內部**是真實物件實體**；未打樁的方法會**執行原本真實程式碼**，僅對少數方法用 `doReturn(...).when(spy)` 局部抽換，同時暗中記錄呼叫歷程供 `verify()` 檢查！

</div>
</div>
</div>

<!--
本頁針對學習 Mockito 時最常見的兩組名詞混淆進行釐清：
1. Stub 與 Mock 的區別（Martin Fowler《Mocks Aren't Stubs》）：在 Mockito 框架中，無論建立 Stub 或 Mock 皆呼叫同一個靜態工廠方法 Mockito.mock(Class)，因此實務上必須依據該替身在測試案例中「扮演的角色」來區分——僅使用 when(...).thenReturn(...) 提供間接輸入並以 assertEquals 驗證受測系統（SUT）輸出狀態者，扮演的是 Stub；使用 verify(...) 檢查 SUT 是否依約定次數與參數呼叫外部協作物件者，扮演的是 Mock。
2. Mock 與 Spy 的區別：雖然 Mockito 的 mock() 與 spy() 在執行結束後皆可搭配 verify() 進行互動次數驗證，但兩者在物件本質上截然不同——mock() 產生的是不含真實實作的虛擬代理空殼，未打樁之方法會回傳型別預設值（0/false/null）；spy() 則是包裹既有真實物件的部分模擬（Partial Mock），未打樁的方法會直接執行原始商業邏輯，僅針對特定方法進行局部攔截與覆寫。
-->

---

<!-- header: '7.6 Mockito 實戰與行為驗證' -->

## Mockito 核心實戰 (1)：`Prime` × `PrimeChecker`（UML ＋ 關鍵程式碼）

> 💡 [PrimeTest.java](../../lab.html?file=LabDemo/src/test/java/u07_mockito/prime/PrimeTest.java) 與 [PrimePlusTest.java](../../lab.html?file=LabDemo/src/test/java/u07_mockito/prime/PrimePlusTest.java)：以 `@Mock` 與 `@InjectMocks` 取代手寫 `MockPrimeChecker`，並用 `verify()` 驗證呼叫次數！

<div class="split55">
<div class="left">

![Prime Mockito UML 類別圖](../../img/ch07/prime_mockito_uml.svg)

</div>
<div class="right">

<div class="card" style="padding: 12px 16px;">

### ✨ 註解自動注入與行為驗證（`PrimePlusTest.java`）
```java
@ExtendWith(MockitoExtension.class)
public class PrimePlusTest {
    @Mock        PrimeChecker mockChecker; // 1. 動態建立替身
    @InjectMocks Prime prime;              // 2. 自動注入建構子

    @Test
    void testAllPrimeAndVerify() {
        // 3. 佈樁 (Stubbing)：指定 2~5 回傳值（或 thenThrow 例外）
        when(mockChecker.isPrime(2)).thenReturn(true);
        when(mockChecker.isPrime(3)).thenReturn(true);
        when(mockChecker.isPrime(4)).thenReturn(false);
        when(mockChecker.isPrime(5)).thenReturn(true);

        // 4. 狀態斷言 + 行為驗證 (verify)
        assertArrayEquals(new int[]{2, 3, 5}, prime.allPrime(5));
        verify(mockChecker, times(1)).isPrime(2);
        verify(mockChecker, times(1)).isPrime(5);
    }
}
```

</div>

</div>
</div>

---

<!-- header: '7.6 Mockito 實戰與行為驗證' -->

## Mockito 核心實戰 (2)：`mock()` vs. `spy()` 差異

<div class="card-deck" style="font-size: 0.90em;">

> 💡 [PrimeSpyTest.java](../../lab.html?file=LabDemo/src/test/java/u07_mockito/prime/PrimeSpyTest.java)：未打樁時，`mock()` 一律回傳預設值 (`0/false/null`)；`spy()` 則會呼叫真實物件程式碼！

<div class="two-columns">
<div class="card" style="padding: 12px 16px; min-width: 0;">

##### 🎭 `mock(App.class)` vs. `spy(App.class)`
- **1. `mock()`（全虛擬空殼）**：
  ```java
  App a = mock(App.class);
  when(a.add(1, 1)).thenReturn(2);
  assertEquals(2, a.add(1, 1)); // ✅ 通過 (有打樁)
  assertEquals(4, a.add(2, 2)); // ❌ 失敗! 未打樁預設回傳 0
  ```
- **2. `spy()`（包裹真實物件，保留真邏輯）**：
  ```java
  App a = spy(new App());
  when(a.add(1, 1)).thenReturn(2);
  assertEquals(2, a.add(1, 1)); // ✅ 通過 (走打樁值)
  assertEquals(4, a.add(2, 2)); // ✅ 通過! 執行真實 add(2,2) 回傳 4
  ```

</div>
<div class="card" style="padding: 12px 16px; min-width: 0;">

##### 🕵️ `spy()` 兩大實務場景（[PrimeSpyTest.java](../../lab.html?file=LabDemo/src/test/java/u07_mockito/prime/PrimeSpyTest.java)）
- **1. Partial Mock**（跑真計價，僅隔離時間與寄信副作用）：
```java
var billing = spy(new OrderBillingService());
doReturn(true).when(billing).isWeekendPromo();
doNothing().when(billing).sendReceiptEmail(anyString(), anyInt());

int total = billing.checkoutWithReceipt("alice", 600, 2);
assertEquals(1020, total); // 真實 600*2*0.85
verify(billing, times(1)).sendReceiptEmail("alice", 1020);
```
- **2. 純側錄真實物件**（不改回傳值，邊算邊驗次數）：
```java
var spyReal = spy(new RealPrimeChecker());
int[] res = new Prime(spyReal).allPrime(10);
assertArrayEquals(new int[]{2, 3, 5, 7}, res);
verify(spyReal, times(1)).isPrime(7);
```

</div>
</div>
</div>

<!--
本頁展示 Mockito.mock() 與 Mockito.spy() 的核心差異，以及 spy() 在工程實務中真正合理的兩種使用情境（切忌拿 spy() 去覆寫生產程式的缺陷、藉此掩蓋真實 Bug）：
1. Partial Mock（局部隔離非決定性時間與外部副作用）：當一個真實類別包含複雜且必須驗證的商業運算邏輯（如 OrderBillingService 的結帳折扣計算），但同時直接相依於不可控時間（isWeekendPromo）或不可逆外部 I/O（sendReceiptEmail）時，可透過 spy(realObj) 保留核心運算，僅針對副作用方法以 doReturn() 與 doNothing() 局部攔截，並同步 verify 寄信確實被觸發 1 次。
2. 純粹側錄觀察真實物件：將零外部依賴的 RealPrimeChecker 包裝為 spy(new RealPrimeChecker())，完全不改變任何方法回傳值，使待測物件 Prime 執行 100% 真實演算法，僅在事後透過 verify() 確認特定邊界呼叫次數是否符合預期。
-->

---

<!-- header: '7.6 Mockito 實戰與行為驗證' -->

## 在學 `verify()` 之前：為什麼「驗證預計執行次數」很重要？

<div class="card-deck" style="font-size: 0.92em;">

> 💡 既然 `assertEquals()` 已確認回傳結果正確，為何還要驗證呼叫次數？——**因為回傳值正確，不代表外部副作用沒釀災！**

<div class="two-columns">
<div class="card" style="padding: 12px 16px;">

### 🚨 回傳值全對，次數錯就出大事
1. **💸 不可逆外部副作用（重複扣款／重複發信）**：
   - `checkout.pay(500)` 回傳 `true`（狀態斷言綠燈），但若迴圈多跑一次呼叫 **2 次** `bank.charge(500)`，顧客信用卡立刻被重複扣款！➔ 必驗 **`times(1)`**。
2. **⚡ 快取命中與效能防退化（Cache Hit）**：
   - 連查兩次同一商品皆回傳正確物件，但若快取失效使 `db.findById()` 被呼叫 **2 次**而非 **1 次**，上線後資料庫直接被打爆！➔ 必驗 **`times(1)`**。

</div>
<div class="card" style="padding: 12px 16px;">

### 🛡️ 防呆邊界與無回傳值（`void`）盲區
3. **🚫 資安防呆邊界（不該發生的呼叫）**：
   - 遇到非法訂單、餘額不足或權限不符時，除了回傳失敗，更要確保 `sms.sendOtp()` 或 `bank.transfer()` **一次都沒觸發**！➔ 必驗 **`never()`**。
4. **🔇 無回傳值方法（`void` Methods）**：
   - 如 `auditLogger.record(...)`、`emailService.send(...)` **沒有回傳值**可供 `assertEquals` 檢查，唯有驗證呼叫次數與參數才能證實其運作！

> 🎯 狀態驗證看「**結果對不對**」；次數驗證（`verify`）守住「**關鍵外部互動是否精準發生**」。

</div>
</div>
</div>

<!--
在導入 Mockito 的 verify() 語法之前，必須先建立「行為驗證（Behavior Verification）」的工程動機。傳統狀態驗證（assertEquals / assertTrue）只能觀測函式的直接回傳值或可讀取之物件狀態，但現代分散式系統充滿「間接輸出（Indirect Outputs）」：金流扣款、簡訊／郵件通知、快取穿透保護、事件佇列發布與稽核日誌寫入。這些操作要嘛沒有回傳值（void），要嘛即使重複呼叫也不會改變最終回傳布林值，卻會在生產環境造成帳務重複扣款、資料庫雪崩或資安越權等嚴重事故。因此，針對關鍵外部邊界驗證預計執行次數（times(1)、never()、atMost(n)）是整合測試不可或缺的防線。
-->

---

<!-- header: '7.6 Mockito 實戰與行為驗證' -->

## Mockito 核心實戰 (3)：`verify()` 次數驗證與 `PrimeTest`

<div class="card-deck">

> [PrimeTest.java](../../lab.html?file=LabDemo/src/test/java/u07_mockito/prime/PrimeTest.java#L21) 執行 `testAllPrimeWithMockedIsPrime()`，為什麼 verify(mockChecker, times(1)).isPrime(1) 會亮紅燈失敗？

<div class="two-columns">
<div class="card">

##### 🔍 `verify()` 如何抓出呼叫契約落差？
- **看看 `PrimeTest.java` 第 37~41 行寫了什麼**：
  ```java
  int[] result = prime.allPrime(10);
  assertArrayEquals(new int[]{2, 3, 5, 7}, result); // ✅ 狀態斷言通過！

  // 💥 但是下面這行行為驗證卻亮紅燈：Wanted but not invoked!
  verify(mockChecker, times(1)).isPrime(1); // !! 為什麼失敗？
  ```
- **原因剖析**：
  - 打開 `Prime.allPrime(n)` 原始碼：`for (int i = 2; i <= n; i++)` —— 迴圈直接從 **`i = 2`** 開始，**根本沒有呼叫過 `mockChecker.isPrime(1)`**！
  - 此外，`allPrime(10)` 會呼叫 `isPrime(2) ~ isPrime(10)`，因為 `6, 8, 9, 10` 沒打樁而預設回傳 `false`，所以狀態斷言 `{2, 3, 5, 7}` 剛好通過，但 **`verify()` 卻能精準監督內部互動次數**！

</div>
<div class="card">

##### 📋 `verify()` 常用次數檢驗語法大全
```java
// 1. 預設驗證恰好呼叫 1 次 (等效於 times(1))
verify(mockedList).add("1");
verify(mockedList, times(1)).add("1");

// 2. 驗證特定呼叫次數
verify(mockedList, times(2)).add("2");
verify(mockedList, times(3)).add("3");

// 3. 驗證從未被呼叫過 (等效於 times(0))
verify(mockedList, never()).add("4");

// 4. 驗證至少 / 至多呼叫次數
verify(mockedList, atLeastOnce()).add("3");
verify(mockedList, atLeast(2)).add("3");
verify(mockedList, atMost(5)).add("3");
```

</div>
</div>
</div>

---

<!-- _class: lead -->
<!-- header: '7.7 整合測試原則與最佳實務' -->

# **7.7 整合測試原則與最佳實務**

> 「好的整合測試不是把所有東西綁在一起跑一遍，  
> 而是在<strong>速度、真實度與錯誤定位力</strong>之間找到最佳平衡點。」

---

<!-- header: '7.7 整合測試原則與最佳實務' -->

## 整合測試的定位：測試金字塔與窄／寬整合

<div class="card-deck">

> 💡 **Martin Fowler 經典分類**：整合測試並非鐵板一塊，依隔離範圍可分為<strong>窄整合 (Narrow)</strong>與<strong>寬整合 (Broad)</strong>，各自承擔不同任務。

<div class="two-columns">
<div class="card">

### 🔺 在測試金字塔中的黃金位置
- **單元測試（底層，約 70%）**：驗證單一類別演算法，毫秒級執行，但**無法發現介面契約失配**。
- **整合測試（中層，約 20%）**：驗證模組協作、資料轉換與例外邊界，是**投資報酬率 (ROI) 最高**的防線。
- **端對端系統測試（頂層，約 10%）**：驗證完整使用者流程，執行慢、維護成本高，不宜承擔所有細節檢查。
- 🎯 **核心策略**：把「邏輯組合」留在單元測試，把「模組接縫與外部邊界」交給整合測試！

</div>
<div class="card">

### 🔍 窄整合 vs. 寬整合對照
- **⚡ 窄整合測試 (Narrow Integration)**：
  - 每次只驗證**一組相鄰模組或單一外部邊界**，其餘非關聯依賴以 Test Double 隔離。
  - **特色**：速度極快（秒級）、穩定不閃爍、失敗時立刻指向單一介面錯誤，適合**每次 Commit / PR 必跑**。
- **🌐 寬整合測試 (Broad Integration)**：
  - 串接多個真實子系統與真實基礎設施，驗證跨層資料流。
  - **特色**：真實度最高，但建置與排錯成本高，適合**關鍵業務主路徑與發佈前驗證**。

</div>
</div>
</div>

---

<!-- header: '7.7 整合測試原則與最佳實務' -->

## 整合測試五大核心設計原則

<div class="card-deck">

> 💡 寫出「高信賴、不脆化、好維護」整合測試的五條黃金準則。

<div class="two-columns">
<div class="card">

### 🏗️ 架構與邊界隔離原則
1. **可測試架構優先 (Design for Testability)**
   - 依賴**介面**而非具體實作，全面採用 `Constructor DI`，杜絕類別內部硬寫 `new` 或隱性全域靜態狀態。
2. **只隔離「無法控制的邊界」**
   - 自己團隊撰寫的領域物件優先**真實組裝**；僅對外部網路 API、系統時鐘 (`Clock`)、亂數與第三方金流使用 Stub / Mock。
3. **驗證契約與狀態，而非內部實作**
   - 優先斷言回傳結果、物件狀態與例外契約；節制 `verify()`，避免重構內部私有步驟就紅燈的脆化測試。

</div>
<div class="card">

### ⚙️ 執行品質與演進原則
4. **獨立性與可重現性 (FIRST / Clean Slate)**
   - 每支整合測試自備輸入與狀態初始化（`@BeforeEach`），**不依賴執行順序**、不殘留髒資料，確保任何時間與機器皆 100% 可重現。
5. **風險驅動之漸進式整合 (Risk-Driven Order)**
   - 遠離一次全接的 Big Bang；優先針對**高扇入 (High Fan-in)** 核心共用模組、高變動率介面與關鍵金流／權限路徑建立整合測試。
- 💡 **口訣**：**介面注入、邊界隔離、驗證契約、獨立乾淨、風險優先**。

</div>
</div>
</div>

---

<!-- header: '7.7 整合測試原則與最佳實務' -->

## 整合測試五大常見反模式與避坑指南

<div class="card-deck">

| 常見反模式 (Anti-Pattern) | 典型症狀與風險 | 最佳實務解法 (Best Practice) |
| :--- | :--- | :--- |
| **1. 萬物皆 Mock**<br/>*(Over-Mocking)* | 內部協作全被替身取代，測試全綠但上線卻因契約不合崩潰（假綠燈）。 | 內部領域物件**真實整合**；僅在 I/O、外部 API 或非決定性邊界使用替身。 |
| **2. 共享可變狀態**<br/>*(Shared Mutable State)* | 單獨跑會過、全套一起跑卻隨機失敗（Flaky Test），難以重現。 | 每個測試方法建立獨立物件與資料夾具，杜絕 `static` 共享變數。 |
| **3. 只測快樂路徑**<br/>*(Happy Path Only)* | 只驗證正常回傳值，忽略 `null`、除以零、網路逾時與錯誤碼。 | 用 `when(...).thenThrow(...)` 主動模擬故障，驗證例外處理與降級機制。 |
| **4. 硬編碼時間與等待**<br/>*(Hardcoded `sleep` / Time)* | 跨日、跨時區或 CI 機器負載高時，測試無預警失敗。 | 注入可控制的 `Clock` 介面；非同步流程改用條件輪詢取代 `Thread.sleep()`。 |
| **5. 冰淇淋筒反模式**<br/>*(Ice-Cream Cone)* | 把所有整合與細節都塞進慢速端對端測試，CI 跑 30 分鐘導致團隊棄測。 | 落實**窄整合測試**分流，將 PR 階段整合套件壓縮在數分鐘內完成。 |

</div>

---

<!-- header: '7.7 整合測試原則與最佳實務' -->

## CI/CD 分層執行策略與實務檢核清單

<div class="card-deck">

<div class="two-columns">
<div class="card">

### 🔄 CI/CD 分層執行節奏
- **💻 本機開發 / Pre-commit（數秒內）**
  - 執行單元測試 + **窄整合測試**（Mockito 隔離外部邊界），提供即時回饋。
- **🔀 Pull Request / CI 建置（1～5 分鐘）**
  - 執行跨模組真實組裝整合測試，驗證介面契約、邊界值與例外路徑。
- **🌙 夜間排程 / 發佈前（Nightly / Release）**
  - 執行**寬整合測試**、跨服務契約與完整系統驗收測試（銜接第 8 章！）。

</div>
<div class="card">

### ✅ 整合測試實務檢核清單 (Checklist)
- **介面契約**：參數型別、單位、回傳值與 `null` / 例外約定皆已覆蓋？
- **相依注入**：所有外部相依皆透過介面 + `Constructor DI` 注入？
- **錯誤路徑**：是否用 Stub / `thenThrow()` 驗證了外部失敗時的容錯行為？
- **零閃爍性**：隨機打亂測試執行順序，是否仍能 100% 穩定通過？
- **快速定位**：當測試紅燈時，能否在 1 分鐘內定位出哪一對模組失配？

</div>
</div>
</div>

---

<!-- header: '7.8 課堂實習與綜合練習' -->

## 🧪 7.8 課堂實習與綜合練習

<div class="card-deck">

> 💡 請打開 `LabDemo` 專案，搭配手冊 [mokito.md](../../lab.html?file=LabDemo/docs/u08_integration/mokito.md) 動手演練！

<div class="two-columns">
<div class="card">

### 💻 課堂動手實習四部曲 (`LabDemo`)
1. **實驗 1：五大測試替身實戰 (`u07_mockito/doubles/`)**
   - 執行 [TestDoublesDemoTest.java](../../lab.html?file=LabDemo/src/test/java/u07_mockito/doubles/TestDoublesDemoTest.java)，並完成 [TestDoublesExerciseTest.java](../../lab.html?file=LabDemo/src/test/java/u07_mockito/doubles/TestDoublesExerciseTest.java)（Fake、`never()`、`thenThrow`）。
2. **實驗 2：質數系統演進 (`u07_mockito/prime/`)**
   - 對照 [PrimeTest.java](../../lab.html?file=LabDemo/src/test/java/u07_mockito/prime/PrimeTest.java)、`PrimePlusTest` 與 `PrimeSpyTest`，觀察手寫 Stub ➔ `@Mock`/`@InjectMocks` ➔ `spy()` 與 `never()` 驗證差異。
3. **實驗 3：計算機契約失配 (`u07_mockito/calculator/`)**
   - 實作 `divide(6, 0)` 真實整合測試，修復 [Calculator.java](../../lab.html?file=LabDemo/src/main/java/u07_mockito/calculator/Calculator.java) 除以零防呆。
4. **實驗 4：股票外部隔離 (`u07_mockito/stock/`)**
   - 執行 [MarketTest.java](../../lab.html?file=LabDemo/src/test/java/u07_mockito/stock/MarketTest.java)，觀察如何以 Stub 隔離外部即時股價 `StockService`、同時直接 `new` 領域實體 `Stock`。

</div>
<div class="card" style="font-size:0.86em; line-height:1.38;">

- **Q1：關於整合測試，下列何者正確？（複選）**
  - ❌ (A) 整合測試即系統測試 *(錯，測試層級不同)*
  - ❌ (B) 訂好介面規格即可省略整合測試 *(錯，仍有契約誤解)*
  - ✅ **(C) 由下而上整合需設計 Test Driver** *(正確)*
  - ✅ **(D) Stub 的設計通常比 Driver 困難** *(正確)*
- **Q2：關於 Mockito 測試替身，下列何者正確？（複選）**
  - ✅ **(A) `when(...).thenReturn(...)` 設定假回傳值** *(正確)*
  - ❌ (B) `mock(A.class)` 的 `A` 不可為介面 *(錯，最常 mock 介面)*
  - ✅ **(C) `spy()` 包裹真實物件，未打樁則跑原碼** *(正確)*

</div>
</div>
</div>

---

<!-- header: '附錄：課堂互動參考解答' -->

## 附錄：課堂互動參考解答

<div class="card-deck">

> 💡 本章課堂互動 (CCQ 1 ～ CCQ 2) 官方標準解答與核心觀念解析總整理。

<div class="two-columns">
<div class="card">

### 🧭 CCQ 1：由上而下整合與 Test Stubs
- **CCQ 1【採用由上而下整合，先寫 Stubs 模擬感測器 (C)】**：
  - **解析**：當底層硬體尚未穩定、昂貴或容易過熱毀損時，採用「**由上而下 (Top-Down)**」策略，為底層硬體撰寫模擬樁 (**Test Stubs**) 回傳測試訊號餵給高層決策演算法，能在保護脆弱硬體的前提下，提早驗證核心控制與路徑規劃邏輯！
  - 大霹靂整合 (A) 無法定位錯誤；由下而上 (B) 會直接損毀硬體；完全不測整合 (D) 則無法抓出介面協定與時序問題。

</div>
<div class="card">

### 🎯 CCQ 2：過度 Mocking 與脆化測試 (Brittle Tests)
- **CCQ 2【能精準抓出高併發死結不是過度 Mock 的特性 (D)】**：
  - **解析**：Mock 只是純記憶體中的虛擬空殼物件，沒有真實資料庫鎖定或交易隔離機制，**完全不可能測出高併發 Deadlock**（這正是過度依賴 Mock 的盲區，必須靠真實模組與真實環境整合測試才能檢驗）。
  - 選項 A（重構易斷裂之**脆化測試 Brittle Tests**）、選項 B（把生產碼重抄一遍）、選項 C（掩蓋外部依賴契約變更造成**假綠燈**）皆為過度 Mocking 的典型致命缺點！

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

    // 5. Interactive Integration Strategy Simulator (Section 7.4)
    var intLab = document.getElementById("int-strat-lab");
    if (intLab && !intLab.dataset.bound) {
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
          title: "🧱 由下而上 (Bottom-Up)", proto: "原型可見度：晚",
          steps: [
            { drv: 2, stb: 0, real: 3, states: { A:"pending", B:"driver", C:"pending", D:"driver", E:"real", F:"real", G:"real" },
              roles: { A:"待整合", B:"Driver b", C:"待整合", D:"Driver d", E:"真實模組 ✅", F:"真實模組 ✅", G:"真實模組 ✅" },
              desc: "<strong>步驟 1：先測最底層葉節點 (E, F, G)</strong><br/>撰寫 JUnit Test Drivers 取代 B、D，直接驗證最底層演算法與 I/O。零 Stubs、底層錯誤立刻暴露！",
              banner: "💡 地基先固：E、F、G 驗證通過後，點擊「⏭️ 推進下一步」向上組裝中層！" },
            { drv: 1, stb: 0, real: 6, states: { A:"driver", B:"real", C:"real", D:"real", E:"real", F:"real", G:"real" },
              roles: { A:"Driver a", B:"真實 B ✅", C:"真實 C ✅", D:"真實 D ✅", E:"真實 E ✅", F:"真實 F ✅", G:"真實 G ✅" },
              desc: "<strong>步驟 2：換上真實中層 (B, C, D)</strong><br/>用真實 B、C、D 取代舊 Driver，改以頂層 Driver a 驅動測試 B-E-F 與 D-G 之真實介面銜接！",
              banner: "🔎 中層整合完成（6/7 真實模組），只剩最頂層 PrimeApp 尚未合龍！" },
            { drv: 0, stb: 0, real: 7, states: { A:"real", B:"real", C:"real", D:"real", E:"real", F:"real", G:"real" },
              roles: { A:"真實 A ✅", B:"真實 B ✅", C:"真實 C ✅", D:"真實 D ✅", E:"真實 E ✅", F:"真實 F ✅", G:"真實 G ✅" },
              desc: "<strong>步驟 3：頂層 A 合龍完成！</strong><br/>全部 7 個模組真實組裝完畢。缺點是直到最後一步才看見完整使用者介面。",
              banner: "🎉 由下而上整合完成！共 7/7 模組驗證通過，零 Stub 維護負擔。" }
          ]
        },
        td: {
          title: "🏛️ 由上而下 (Top-Down)", proto: "原型可見度：極早",
          steps: [
            { drv: 0, stb: 3, real: 1, states: { A:"real", B:"stub", C:"stub", D:"stub", E:"pending", F:"pending", G:"pending" },
              roles: { A:"真實 A ✅", B:"Stub b", C:"Stub c", D:"Stub d", E:"待整合", F:"待整合", G:"待整合" },
              desc: "<strong>步驟 1：先測最頂層主控 A (PrimeApp)</strong><br/>撰寫 3 個 Stubs (b, c, d) 回傳固定假資料，第一天就能向使用者展示系統骨架與主流程！",
              banner: "💡 骨架先行：A 已驗證，點擊「⏭️ 推進下一步」將中層換成真實模組！" },
            { drv: 0, stb: 3, real: 4, states: { A:"real", B:"real", C:"real", D:"real", E:"stub", F:"stub", G:"stub" },
              roles: { A:"真實 A ✅", B:"真實 B ✅", C:"真實 C ✅", D:"真實 D ✅", E:"Stub e", F:"Stub f", G:"Stub g" },
              desc: "<strong>步驟 2：中層 B, C, D 換成真實模組</strong><br/>向下推進，改為底層 E, F, G 撰寫 Mock/Stub（例如手寫 MockPrimeChecker 或 Mockito mock()）。",
              banner: "⚠️ 注意：底層 Stub 若硬編碼不全（如只寫到 5 漏寫 7），測試容易失靈！" },
            { drv: 0, stb: 0, real: 7, states: { A:"real", B:"real", C:"real", D:"real", E:"real", F:"real", G:"real" },
              roles: { A:"真實 A ✅", B:"真實 B ✅", C:"真實 C ✅", D:"真實 D ✅", E:"真實 E ✅", F:"真實 F ✅", G:"真實 G ✅" },
              desc: "<strong>步驟 3：底層 E, F, G 全數換回真實模組</strong><br/>所有 Stub 退場，完成全系統真實整合！",
              banner: "🎉 由上而下整合完成！早期即可驗證架構，但 Stub 撰寫成本較高。" }
          ]
        },
        sw: {
          title: "🥪 三明治整合 (Sandwich)", proto: "原型可見度：早＋底層穩",
          steps: [
            { drv: 2, stb: 3, real: 4, states: { A:"real", B:"stub", C:"stub", D:"stub", E:"real", F:"real", G:"real" },
              roles: { A:"真實 A ✅", B:"Stub/Drv", C:"Stub c", D:"Stub/Drv", E:"真實 E ✅", F:"真實 F ✅", G:"真實 G ✅" },
              desc: "<strong>步驟 1：上下雙向同時開工！</strong><br/>頂層團隊用 Stub 驗證 A 的介面；底層團隊同步用 JUnit Driver 驗證 E, F, G 核心演算法與資料庫！",
              banner: "⚡ 平行加速：上下兩層同步推進，大幅縮短專案總測試時程！" },
            { drv: 0, stb: 0, real: 7, states: { A:"real", B:"real", C:"real", D:"real", E:"real", F:"real", G:"real" },
              roles: { A:"真實 A ✅", B:"真實 B ✅", C:"真實 C ✅", D:"真實 D ✅", E:"真實 E ✅", F:"真實 F ✅", G:"真實 G ✅" },
              desc: "<strong>步驟 2：於中間業務層 (B, C, D) 會師合龍！</strong><br/>上層介面與底層地基皆已驗證完畢，在核心服務層快速整合收尾。",
              banner: "🎉 三明治整合完成！現代敏捷企業團隊最常用的黃金折衷策略。" }
          ]
        },
        bb: {
          title: "💥 大霹靂整合 (Big Bang)", proto: "原型可見度：最晚",
          steps: [
            { drv: 0, stb: 0, real: 0, states: { A:"pending", B:"pending", C:"pending", D:"pending", E:"pending", F:"pending", G:"pending" },
              roles: { A:"各自開發", B:"各自開發", C:"各自開發", D:"各自開發", E:"各自開發", F:"各自開發", G:"各自開發" },
              desc: "<strong>階段 1：完全不做漸進整合</strong><br/>7 個模組各自開發、各自只跑單元測試，完全不寫 Driver 或 Stub，看似最省事……",
              banner: "⏳ 點擊「⏭️ 推進下一步」看看最後一天全部拼在一起會發生什麼事！" },
            { drv: 0, stb: 0, real: 7, states: { A:"driver", B:"driver", C:"driver", D:"driver", E:"driver", F:"driver", G:"driver" },
              roles: { A:"💥 錯誤混雜", B:"💥 難定位", C:"💥 難定位", D:"💥 難定位", E:"💥 難定位", F:"💥 難定位", G:"💥 難定位" },
              desc: "<strong>階段 2：一次全部組裝 ➔ 災難性除錯！</strong><br/>同時爆出 12 個介面錯誤、版本衝突與契約失配，完全不知道是哪一層壞掉，除錯成本指數飆升！",
              banner: "🚨 教訓：大霹靂整合只適用於極小型玩具專案，正式軟體開發嚴禁採用！" }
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

    // 6. Interactive Test Double 5-Question Quiz (Section 7.5)
    var tdLab = document.getElementById("td-quiz-lab");
    if (tdLab && !tdLab.dataset.bound) {
      tdLab.dataset.bound = "1";
      var tdRows = Array.from(tdLab.querySelectorAll(".td-quiz-row"));
      var tdFb = document.getElementById("td-feedback");
      tdRows.forEach(function(row) {
        var btns = Array.from(row.querySelectorAll(".td-opt-btn"));
        btns.forEach(function(btn) {
          btn.addEventListener("click", function(e) {
            e.stopPropagation();
            btns.forEach(function(b) { b.classList.remove("is-selected"); });
            btn.classList.add("is-selected");
            row.dataset.pick = btn.textContent.trim();
            row.classList.remove("is-correct", "is-wrong");
          });
        });
      });
      var tdCheck = document.getElementById("td-check-btn");
      if (tdCheck) tdCheck.addEventListener("click", function(e) {
        e.stopPropagation();
        var right = 0, answered = 0;
        tdRows.forEach(function(row) {
          var pick = row.dataset.pick || "";
          if (pick) answered++;
          var ok = pick === row.getAttribute("data-ans");
          row.classList.toggle("is-correct", ok);
          row.classList.toggle("is-wrong", !ok);
          row.classList.add("show-explain");
          if (ok) right++;
        });
        if (tdFb) {
          tdFb.classList.toggle("is-done", right === tdRows.length);
          tdFb.textContent = right === tdRows.length
            ? "🎉 滿分 5 / 5！你已完全分清 Dummy、Stub、Spy、Mock、Fake 五大測試替身！"
            : ("📊 得分：" + right + " / " + tdRows.length + "（已答 " + answered + " 題），請對照各題展開之藍色解析複習！");
        }
      });
      var tdExp = document.getElementById("td-explain-btn");
      if (tdExp) tdExp.addEventListener("click", function(e) {
        e.stopPropagation();
        tdRows.forEach(function(row) { row.classList.toggle("show-explain"); });
      });
      var tdReset = document.getElementById("td-reset-btn");
      if (tdReset) tdReset.addEventListener("click", function(e) {
        e.stopPropagation();
        tdRows.forEach(function(row) {
          delete row.dataset.pick;
          row.classList.remove("is-correct", "is-wrong", "show-explain");
          row.querySelectorAll(".td-opt-btn").forEach(function(b) { b.classList.remove("is-selected"); });
        });
        if (tdFb) { tdFb.classList.remove("is-done"); tdFb.textContent = "👆 請依序點選 5 題的替身類型，再按「✅ 送出核對」！"; }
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
