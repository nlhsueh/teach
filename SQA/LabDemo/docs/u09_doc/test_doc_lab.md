# Lab 09：測試文件標準（IEEE 829）與現代活文件 (Doc-as-Code) 實作

> 🎯 **實習目標**：
> 1. 將傳統繁重的 IEEE 829 文件精簡為現代敏捷團隊真正會使用的 **三大核心支柱（Test Plan、Test Specs、Test Report）**。
> 2. 實踐 **Doc-as-Code（文件即程式碼）**，以 Markdown 撰寫與 Git 版本控管需求雙向追溯矩陣（**RTM**）與標準缺陷報告（**RCA**）。
> 3. 整合 **JUnit 5 + JaCoCo + PITest** 自動化報表，產出隨程式碼同步更新的**活文件（Living Documentation）**。

---

## Part 1：精簡版 IEEE 829 測試計畫書（One-Page Test Plan）

現代專案不需撰寫百頁 Word 文件，只需在專案 Repo 中以 Markdown 維護一份 1～2 頁的精簡測試計畫（例如 `docs/test-plan.md`），涵蓋以下 5 個核心要素：

| 欄位 | 撰寫重點 | 範例（以 `LabDemo` 結帳模組為例） |
| :--- | :--- | :--- |
| **1. 測試範圍 (Scope)** | 明確定義 **In-Scope** 與 **Out-of-Scope** | In：`DiscountCalculator`、`Triangle`；Out：第三方金流實際扣款 |
| **2. 測試策略 (Strategy)** | 單元／整合／系統／變異測試分工與工具 | JUnit 5 + Mockito + JaCoCo + PITest |
| **3. 進入／退出準則 (Criteria)** | 量化 **DoD**（完成定義）與品質門檻 | 單元測試 100% 通過、Branch Coverage >= 80%、Mutation Score >= 75% |
| **4. 環境與資料 (Env & Data)** | JDK 版本、資料庫、測試替身策略 | Java 21、Maven 3.9、Testcontainers PostgreSQL |
| **5. 風險與緩解 (Risks)** | 高風險業務邏輯與應對措施 | 折扣疊加溢位／負數金額 ➔ 透過 BVA 與 PITest 邊界變異測試防護 |

---

## Part 2：需求雙向追溯矩陣 (RTM) 與 Doc-as-Code

透過 Markdown 表格將 **需求編號（REQ）➔ 實作類別（Code）➔ 測試案例（TC）➔ 驗證狀態** 串聯，確保沒有遺漏需求，也沒有無依據的孤兒測試：

| 需求 ID | 需求摘要 | 對應程式 | 對應測試案例 | 驗證方式 | 狀態 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `REQ-01` | 滿 3000 打 8 折、滿 1000 打 9 折 | `DiscountCalculator.java` | `testAmountBoundaries()` | JUnit 5 + PITest | ✅ Pass |
| `REQ-02` | VIP 額外再折 5% | `DiscountCalculator.java` | `testVipExtraDiscount()` | JUnit 5 + PITest | ✅ Pass |
| `REQ-03` | 滿 3 件減 50 元，最低保底 0 元 | `DiscountCalculator.java` | `testBulkAndZeroFloor()` | JUnit 5 + PITest | ✅ Pass |
| `REQ-04` | 非法原價或件數 `<= 0` 拋出例外 | `DiscountCalculator.java` | `testInvalidInput()` | JUnit 5 | ✅ Pass |

---

## Part 3：從自動化測試產出「活文件」報表

在 `LabDemo/` 目錄下執行以下指令，即可自動產生客觀、不可偽造的測試執行摘要（對應 IEEE 829 **Test Summary Report**）：

```bash
# 1. 執行單元測試並產出 Surefire 測試報告與 JaCoCo 覆蓋率活文件
mvn clean test jacoco:report

# 2. 產出 PITest 變異測試品質報告
mvn test-compile org.pitest:pitest-maven:mutationCoverage
```

* **Surefire 測試結果**：`target/surefire-reports/`
* **JaCoCo 覆蓋率報表**：`target/site/jacoco/index.html`
* **PITest 變異測試報表**：`target/pit-reports/index.html`
* **Cucumber 行為活規格**：`src/test/resources/features/*.feature`

---

## 🧪 Part 4：課堂實作練習 (Exercises)

1. **Exercise 1（撰寫 One-Page Test Plan）**：挑選本學期 `LabDemo` 任一模組（如 `DiscountCalculator` 或 `LoanCalculator`）或期末專題，在專案中以 Markdown 撰寫一份精簡版 IEEE 829 測試計畫書（涵蓋 Scope、Strategy、Exit Criteria 與 Risks）。
2. **Exercise 2（建立雙向追溯矩陣 RTM）**：針對該模組列出至少 5 條功能／非功能需求，建立對應程式碼與 JUnit 5 測試方法的 RTM 表格，並附上實際執行 `mvn test` 與 JaCoCo／PITest 的截圖數據作為 Test Summary Report。
3. **Exercise 3（標準缺陷報告與 RCA 根因分析）**：刻意在程式碼中製造一個邊界錯誤（例如把 `>= 3000` 誤寫為 `> 3000`），撰寫一份具備「重現步驟、預期結果、實際結果、嚴重度與 **5 Whys 根因分析（RCA）**」的 Issue Report。
4. **Exercise 4（AI 輔助活文件審查）**：將一份需求規格與既有測試程式碼貼給 AI，請 AI 自動產出 RTM 並點出「哪些需求尚未被測試覆蓋」，再由人工逐項查核 AI 產出是否有遺漏或幻覺。
