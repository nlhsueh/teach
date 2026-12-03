package u07_mockito.doubles;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

/**
 * Unit 07 Demo：Gerard Meszaros 五大測試替身 (Test Doubles) 一次看懂
 *
 * 對應 Ch07 投影片 7.5（五大替身詳解）與 7.6（為何驗證預計執行次數很重要）：
 * 1. Dummy：純填補建構子參數，測試中絕不被呼叫
 * 2. Stub ：鎖定固定間接輸入（餘額），進行狀態驗證 (assertTrue / assertFalse)
 * 3. Fake ：具真實可運作記憶體狀態 (HashMap)，save() 後真的能 findNameById()
 * 4. Spy  ：手寫側錄器記錄無回傳值 (void) 的 AuditLogger 訊息
 * 5. Mock ：透過 verify(times(1)) / verify(never()) 守住不可逆扣款副作用
 */
@DisplayName("Unit 07 Demo：五大測試替身 (Dummy / Stub / Fake / Spy / Mock)")
public class TestDoublesDemoTest {

    // =========================================================================
    // 1. Dummy（虛設物件：湊數假人，全程零呼叫）
    // =========================================================================
    @Nested
    @DisplayName("1. Dummy：純佔位湊數，測試全程絕不被呼叫")
    class DummyDemo {

        @Test
        @DisplayName("測試 calcTotal 純計算時，三個建構子依賴皆傳入 Dummy (null)")
        void testCalcTotalWithDummyDependencies() {
            // calcTotal() 不會碰到任何外部依賴，直接傳入 null 當 Dummy 即可
            OrderCheckoutService svc = new OrderCheckoutService(null, null, null);

            int total = svc.calcTotal(List.of(100, 250, 50));
            assertEquals(400, total);
        }
    }

    // =========================================================================
    // 2. Stub（測試存根：劇本錄音機，鎖死間接輸入做狀態驗證）
    // =========================================================================
    @Nested
    @DisplayName("2. Stub：提供固定預設回傳值，專注狀態驗證")
    class StubDemo {

        @Test
        @DisplayName("佈樁鎖死餘額為 200 元，驗證結帳 500 元應回傳 false（餘額不足）")
        void testCheckoutFailsWhenBalanceInsufficient() {
            PaymentGateway stubGateway = mock(PaymentGateway.class);
            AuditLogger dummyLogger = msg -> {}; // 空實作避免 NullPointerException

            // Stubbing：固定劇本回傳餘額 200
            when(stubGateway.getBalance("U01")).thenReturn(200);

            OrderCheckoutService svc = new OrderCheckoutService(stubGateway, null, dummyLogger);

            // 狀態驗證：只關心回傳結果為 false
            assertFalse(svc.checkout("U01", 500));
        }
    }

    // =========================================================================
    // 3. Fake（偽造物件：真的會動的記憶體簡化實作）
    // =========================================================================
    static class InMemoryUserRepository implements UserRepository {
        private final Map<String, String> store = new HashMap<>();

        @Override
        public void save(String userId, String userName) {
            store.put(userId, userName);
        }

        @Override
        public String findNameById(String userId) {
            return store.get(userId);
        }

        @Override
        public void delete(String userId) {
            store.remove(userId);
        }
    }

    @Nested
    @DisplayName("3. Fake：HashMap 記憶體實作，存入後真的查得到")
    class FakeDemo {

        @Test
        @DisplayName("使用 InMemoryUserRepository 驗證「註冊 ➔ 立刻查詢」完整狀態循環")
        void testRegisterAndGreetWithFakeRepo() {
            UserRepository fakeRepo = new InMemoryUserRepository();
            OrderCheckoutService svc = new OrderCheckoutService(null, fakeRepo, null);

            String greeting = svc.registerAndGreet("U01", "Alice");

            assertEquals("Welcome, Alice", greeting);
            assertEquals("Alice", fakeRepo.findNameById("U01"));
        }
    }

    // =========================================================================
    // 4. Spy（間諜物件：秘密側錄間接輸出供事後查帳）
    // =========================================================================
    static class RecordingAuditLogger implements AuditLogger {
        final List<String> recordedMessages = new ArrayList<>();

        @Override
        public void log(String message) {
            recordedMessages.add(message);
        }
    }

    @Nested
    @DisplayName("4. Spy：側錄無回傳值 (void) 的稽核日誌輸出")
    class SpyDemo {

        @Test
        @DisplayName("使用手寫 Spy 驗證餘額不足時確實寫入稽核紀錄")
        void testInsufficientBalanceRecordsAuditLog() {
            PaymentGateway stubGateway = mock(PaymentGateway.class);
            when(stubGateway.getBalance("U02")).thenReturn(100);

            RecordingAuditLogger spyLogger = new RecordingAuditLogger();
            OrderCheckoutService svc = new OrderCheckoutService(stubGateway, null, spyLogger);

            svc.checkout("U02", 500);

            // 事後查帳：檢查 void 方法的間接輸出
            assertEquals(1, spyLogger.recordedMessages.size());
            assertEquals("INSUFFICIENT_BALANCE:U02", spyLogger.recordedMessages.get(0));
        }
    }

    // =========================================================================
    // 5. Mock（模擬物件：嚴格驗證互動次數與不可逆外部副作用）
    // =========================================================================
    @Nested
    @DisplayName("5. Mock：驗證不可逆扣款恰好 1 次 (times(1)) 與非法金額絕不扣款 (never())")
    class MockDemo {

        @Test
        @DisplayName("正常結帳：驗證 charge() 恰好只扣款 1 次，避免重複刷卡")
        void testCheckoutChargesExactlyOnce() {
            PaymentGateway mockGateway = mock(PaymentGateway.class);
            AuditLogger mockLogger = mock(AuditLogger.class);

            when(mockGateway.getBalance("U03")).thenReturn(1000);
            when(mockGateway.charge("U03", 500)).thenReturn(true);

            OrderCheckoutService svc = new OrderCheckoutService(mockGateway, null, mockLogger);
            assertTrue(svc.checkout("U03", 500));

            // 行為驗證：即使回傳 true，也必須確保只扣 1 次、稽核寫 1 次
            verify(mockGateway, times(1)).charge("U03", 500);
            verify(mockLogger, times(1)).log("CHARGED:U03:500");
        }

        @Test
        @DisplayName("非法金額 (<=0)：驗證完全不會呼叫 getBalance() 與 charge()")
        void testInvalidAmountNeverCallsGateway() {
            PaymentGateway mockGateway = mock(PaymentGateway.class);
            AuditLogger mockLogger = mock(AuditLogger.class);

            OrderCheckoutService svc = new OrderCheckoutService(mockGateway, null, mockLogger);
            assertFalse(svc.checkout("U03", -100));

            // 資安防呆驗證：確認敏感外部介面 0 次呼叫
            verify(mockGateway, never()).getBalance(anyString());
            verify(mockGateway, never()).charge(anyString(), anyInt());
            verify(mockLogger, never()).log(anyString());
        }
    }
}
