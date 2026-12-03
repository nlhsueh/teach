package u07_mockito.doubles;

/**
 * 外部金流閘道介面（供 Stub 與 Mock 行為驗證示範）
 */
public interface PaymentGateway {
    /** 查詢使用者目前可用餘額（間接輸入） */
    int getBalance(String userId);

    /** 執行信用卡／帳戶扣款（不可逆外部副作用） */
    boolean charge(String userId, int amount);
}
