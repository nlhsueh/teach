package u07_mockito.doubles;

import org.junit.jupiter.api.Disabled;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

/**
 * Unit 07 課堂練習 (Exercise)：五大 Test Doubles 與 verify() 實作
 *
 * 實習手冊：LabDemo/docs/u08_integration/mokito.md (Part 1)
 * 說明：請移除各測試方法上的 @Disabled，依 TODO 提示完成實作並執行到全數綠燈！
 */
@DisplayName("Unit 07 練習：五大測試替身與行為驗證 (Exercise)")
public class TestDoublesExerciseTest {

    @Test
    @Disabled("學生實作練習 1：完成後請移除 @Disabled")
    @DisplayName("練習 1 (Fake)：驗證 InMemoryUserRepository 存入後刪除應查無此人")
    void exercise1_fakeDeleteUser() {
        // TODO 1：建立 TestDoublesDemoTest.InMemoryUserRepository 實例
        // TODO 2：存入 ("U99", "Bob")，確認 findNameById("U99") 回傳 "Bob"
        // TODO 3：呼叫 delete("U99")，確認 findNameById("U99") 回傳 null
        fail("尚未完成練習 1：請實作 Fake 的 save ➔ find ➔ delete 狀態驗證");
    }

    @Test
    @Disabled("學生實作練習 2：完成後請移除 @Disabled")
    @DisplayName("練習 2 (Mock + never)：餘額不足時驗證絕對不可呼叫 charge()")
    void exercise2_insufficientBalanceNeverCharges() {
        // TODO 1：以 mock() 建立 PaymentGateway 與 AuditLogger
        // TODO 2：用 when(...).thenReturn(300) 設定使用者 "U10" 餘額為 300
        // TODO 3：建立 OrderCheckoutService 並呼叫 checkout("U10", 500)，斷言回傳 false
        // TODO 4：使用 verify(mockGateway, never()).charge(anyString(), anyInt()) 驗證絕未扣款
        // TODO 5：使用 verify(mockLogger, times(1)).log("INSUFFICIENT_BALANCE:U10") 驗證已寫入稽核
        fail("尚未完成練習 2：請補齊 Stubbing 與 verify(never()) 驗證");
    }

    @Test
    @Disabled("學生實作練習 3：完成後請移除 @Disabled")
    @DisplayName("練習 3 (Stub + thenThrow)：模擬金流服務逾時例外")
    void exercise3_gatewayTimeoutThrowsException() {
        // TODO 1：建立 mock PaymentGateway 與 mock AuditLogger
        // TODO 2：用 when(mockGateway.getBalance("U10")).thenThrow(new RuntimeException("Gateway Timeout"))
        // TODO 3：使用 assertThrows(RuntimeException.class, () -> svc.checkout("U10", 100)) 驗證例外傳播
        // TODO 4：確認發生例外後，charge() 與 log() 皆 never() 被呼叫
        fail("尚未完成練習 3：請實作外部金流異常路徑測試");
    }
}
