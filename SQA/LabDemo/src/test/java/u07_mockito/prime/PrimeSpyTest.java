package u07_mockito.prime;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertArrayEquals;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

/**
 * Unit 07 Demo：Mockito spy() 兩大實務場景
 *
 * 對應 Ch07 投影片 7.6 (mock vs. spy)：
 * 1. Partial Mock（局部隔離）：真實商業物件保留運算邏輯，僅覆寫時間判定／外部寄信副作用
 * 2. 純側錄觀察：包裹真實物件 (RealPrimeChecker) 執行真實演算法並側錄驗證呼叫次數
 */
@DisplayName("Unit 07 Demo：spy() 局部隔離副作用與真實物件側錄")
public class PrimeSpyTest {

    /**
     * 示範用真實商業類別：核心計價必須執行真碼，但日期判定與外部寄信屬不可控／不可逆副作用。
     */
    static class OrderBillingService {
        public int checkoutWithReceipt(String user, int unitPrice, int qty) {
            int subtotal = unitPrice * qty;
            int total = isWeekendPromo() ? (int) (subtotal * 0.85) : subtotal;
            sendReceiptEmail(user, total);
            return total;
        }

        protected boolean isWeekendPromo() {
            // 實務上會讀取系統日期 LocalDate.now()（受執行日期影響之外部因子）
            return false;
        }

        protected void sendReceiptEmail(String user, int total) {
            // 實務上會呼叫外部 SMTP 發信（測試環境不可觸發真實外部 I/O）
            throw new UnsupportedOperationException("測試環境不可直接發送真實 Email");
        }
    }

    @Test
    @DisplayName("場景 1 (Partial Mock)：保留真實計價運算，只用 spy() 隔離時間與寄信副作用")
    public void testPartialMockIsolateTimeAndSideEffect() {
        OrderBillingService billing = spy(new OrderBillingService());

        // 局部隔離不可控時間與外部 I/O 副作用；checkoutWithReceipt() 核心計算仍跑真碼！
        doReturn(true).when(billing).isWeekendPromo();
        doNothing().when(billing).sendReceiptEmail(anyString(), anyInt());

        int total = billing.checkoutWithReceipt("alice", 600, 2);

        assertEquals(1020, total); // 真實執行 600 * 2 * 0.85
        verify(billing, times(1)).sendReceiptEmail("alice", 1020);
    }

    @Test
    @DisplayName("場景 2 (純側錄觀察)：包裹真實 RealPrimeChecker，不改回傳值並驗證互動次數")
    public void testRealExecutionAndVerifyWithSpy() {
        PrimeChecker spyReal = spy(new RealPrimeChecker());

        Prime prime = new Prime(spyReal);
        int[] result = prime.allPrime(10);
        assertArrayEquals(new int[]{2, 3, 5, 7}, result);

        // 同時擁有真實計算結果與行為驗證能力
        verify(spyReal, times(1)).isPrime(7);
        verify(spyReal, never()).isPrime(1);
    }
}
