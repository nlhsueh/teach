package u07_mockito.doubles;

import java.util.List;

/**
 * 電商結帳與會員服務（Unit 07 五大 Test Doubles 與 verify 次數驗證示範用 SUT）
 *
 * 透過建構子依賴注入 (Constructor DI) 接收三個外部依賴介面，
 * 讓測試能依據不同情境自由替換為 Dummy、Stub、Fake、Spy 或 Mock。
 */
public class OrderCheckoutService {

    private final PaymentGateway paymentGateway;
    private final UserRepository userRepository;
    private final AuditLogger auditLogger;

    public OrderCheckoutService(PaymentGateway paymentGateway,
                                UserRepository userRepository,
                                AuditLogger auditLogger) {
        this.paymentGateway = paymentGateway;
        this.userRepository = userRepository;
        this.auditLogger = auditLogger;
    }

    /**
     * 純金額加總計算（不會呼叫任何外部依賴，適合示範 Dummy）
     */
    public int calcTotal(List<Integer> itemPrices) {
        int total = 0;
        for (int p : itemPrices) {
            if (p < 0) {
                throw new IllegalArgumentException("商品價格不可為負數: " + p);
            }
            total += p;
        }
        return total;
    }

    /**
     * 會員註冊後立刻查詢確認（有狀態讀寫循環，適合示範 Fake）
     */
    public String registerAndGreet(String userId, String userName) {
        userRepository.save(userId, userName);
        String savedName = userRepository.findNameById(userId);
        return "Welcome, " + savedName;
    }

    /**
     * 執行訂單結帳：
     * 1. 若金額 <= 0，直接拒絕（不得扣款、不得寫入成功稽核）
     * 2. 向金流閘道查詢餘額；若餘額不足，拒絕結帳（不得扣款）
     * 3. 餘額足夠時，僅呼叫一次 charge() 扣款，並記錄稽核日誌
     */
    public boolean checkout(String userId, int amount) {
        if (amount <= 0) {
            return false;
        }
        int balance = paymentGateway.getBalance(userId);
        if (balance < amount) {
            auditLogger.log("INSUFFICIENT_BALANCE:" + userId);
            return false;
        }
        boolean charged = paymentGateway.charge(userId, amount);
        if (charged) {
            auditLogger.log("CHARGED:" + userId + ":" + amount);
        }
        return charged;
    }
}
