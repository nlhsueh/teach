package u06_mutation;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

/**
 * Unit 07 Mutation Testing 實作練習：DiscountCalculator (Exercise)
 *
 * 實習手冊：LabDemo/docs/u07_mutation/mutation_test.md
 *
 * 說明：
 * 本起始測試檔已刻意涵蓋所有程式分支（Line Coverage 幾乎 100%），
 * 但因為「缺乏邊界值測資」且「斷言過於寬鬆（只檢查 >= 0）」，
 * 在 PITest 變異測試中會讓大量變異體存活（SURVIVED）！
 *
 * 執行方式：
 * 1. IntelliJ IDEA 右側 Maven 工具：Plugins -> pitest -> pitest:mutationCoverage
 * 2. 或於 LabDemo 目錄執行指令：
 *    mvn test-compile org.pitest:pitest-maven:mutationCoverage \
 *        -DtargetClasses="u06_mutation.DiscountCalculator" \
 *        -DtargetTests="u06_mutation.DiscountCalculatorMutationExerciseTest"
 *
 * 任務目標：
 * 開啟 target/pit-reports/index.html 檢視存活變異體，依下方 TODO 補強測試，
 * 將 Mutation Coverage 提升至 90% 以上（挑戰 100%）！
 */
@DisplayName("Unit 07 Exercise：DiscountCalculator 變異測試獵殺練習")
class DiscountCalculatorMutationExerciseTest {

    @Test
    @DisplayName("TC1 (起始範例)：覆蓋高消費 VIP 多件情境（弱斷言）")
    void testHighAmountVipBulk_WeakAssertion() {
        int price = DiscountCalculator.calculateFinalPrice(4000, 5, true);
        // 思考：這行有執行到 >=3000、isVip、items>=3，但只檢查 price > 0 能殺死變異體嗎？
        assertTrue(price > 0);
    }

    @Test
    @DisplayName("TC2 (起始範例)：覆蓋中額度一般會員情境（弱斷言）")
    void testMidAmountRegular_WeakAssertion() {
        int price = DiscountCalculator.calculateFinalPrice(1500, 1, false);
        assertTrue(price > 0);
    }

    @Test
    @DisplayName("TC3 (起始範例)：覆蓋低金額與最低 0 元保底情境")
    void testLowAmountAndFloor() {
        int price = DiscountCalculator.calculateFinalPrice(30, 5, false);
        assertTrue(price >= 0);
    }

    @Test
    @DisplayName("TC4 (起始範例)：覆蓋非法輸入例外")
    void testInvalidInput() {
        assertThrows(IllegalArgumentException.class,
                () -> DiscountCalculator.calculateFinalPrice(-100, 1, false));
    }

    // =========================================================================
    // TODO 1：強化斷言（Strong Oracle）
    //   將 TC1～TC3 的 assertTrue 改為精確的 assertEquals(預期金額, 實際金額)，
    //   重跑 PITest，觀察 MathMutator 與 ReturnValsMutator 變異體是否被大量擊殺！
    // =========================================================================

    // =========================================================================
    // TODO 2：補齊邊界值測資（獵殺 ConditionalsBoundaryMutator）
    //   請針對以下 5 個關鍵邊界設計測試案例：
    //   - amount == 0 與 items == 0（獵殺 <= 0 變成 < 0）
    //   - amount == 3000（獵殺 >= 3000 變成 > 3000）
    //   - amount == 1000（獵殺 >= 1000 變成 > 1000）
    //   - items == 3 與 items == 2（獵殺 >= 3 變成 > 3）
    //   - finalPrice == 0（例如 amount=50, items=3, isVip=false，獵殺 < 0 變成 <= 0）
    // =========================================================================

    // =========================================================================
    // TODO 3：檢查是否還有存活變異體（Survivors）
    //   重跑 PITest，開啟 target/pit-reports/index.html，確認是否仍有紅色 SURVIVED 行，
    //   並補充測試或判斷其是否為「等價變異體 (Equivalent Mutant)」。
    // =========================================================================
}
