package u06_mutation;

/**
 * Unit 07 Mutation Testing Exercise：電商結帳折扣計算器
 *
 * 業務規格：
 * 1. 若原價 amount <= 0 或商品件數 items <= 0，拋出 IllegalArgumentException。
 * 2. 滿額折扣（擇優適用）：
 *    - amount >= 3000：享 8 折（折扣率 0.20）
 *    - amount >= 1000：享 9 折（折扣率 0.10）
 *    - 未滿 1000：無滿額折扣（折扣率 0.0）
 * 3. VIP 會員額外折扣：若為 VIP，再多折 5%（折扣率 +0.05）。
 * 4. 多件優惠：若購買件數 items >= 3，結帳總額再減 50 元。
 * 5. 最終結帳金額不得低於 0（若低於 0 則回傳 0），結果無條件捨去取整數 (int)。
 */
public class DiscountCalculator {

    public static int calculateFinalPrice(int amount, int items, boolean isVip) {
        if (amount <= 0 || items <= 0) {
            throw new IllegalArgumentException("Amount and items must be positive");
        }

        double discountRate = 0.0;
        if (amount >= 3000) {
            discountRate = 0.20;
        } else if (amount >= 1000) {
            discountRate = 0.10;
        }

        if (isVip) {
            discountRate += 0.05;
        }

        int finalPrice = (int) (amount * (1.0 - discountRate));

        if (items >= 3) {
            finalPrice -= 50;
        }

        if (finalPrice < 0) {
            return 0;
        }
        return finalPrice;
    }
}
