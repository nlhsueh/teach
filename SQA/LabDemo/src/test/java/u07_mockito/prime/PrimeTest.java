package u07_mockito.prime;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

/**
 * Unit 07 Demo：質數系統整合測試演進（四種階段完整對照）
 *
 * 1. Top-Down 手寫 Stub (MockPrimeChecker)
 * 2. Top-Down Mockito mock() + when().thenReturn() + verify()
 * 3. Mockito 異常模擬 when().thenThrow()
 * 4. Bottom-Up 真實模組組裝 (RealPrimeChecker)
 */
@DisplayName("Unit 07 Demo：Prime 四階段整合測試演進")
public class PrimeTest {

    @Test
    @DisplayName("階段 1 (Top-Down 手寫 Stub)：不依賴 Mockito，使用手寫 MockPrimeChecker")
    public void testAllPrimeWithMyMock() {
        PrimeChecker stubChecker = new MockPrimeChecker();
        Prime prime = new Prime(stubChecker);
        int[] result = prime.allPrime(5);
        assertArrayEquals(new int[]{2, 3, 5}, result);
    }

    @Test
    @DisplayName("階段 2 (Top-Down Mockito)：佈樁並以 verify() 驗證呼叫次數與邊界 never()")
    public void testAllPrimeWithMockedIsPrime() {
        PrimeChecker mockChecker = mock(PrimeChecker.class);

        when(mockChecker.isPrime(2)).thenReturn(true);
        when(mockChecker.isPrime(3)).thenReturn(true);
        when(mockChecker.isPrime(4)).thenReturn(false);
        when(mockChecker.isPrime(5)).thenReturn(true);
        when(mockChecker.isPrime(7)).thenReturn(true);

        Prime prime = new Prime(mockChecker);
        int[] result = prime.allPrime(10);
        assertArrayEquals(new int[]{2, 3, 5, 7}, result);

        // Prime.allPrime(n) 迴圈從 i = 2 開始，故 isPrime(1) 從未被呼叫（若寫 times(1) 會紅燈！見 PrimeExerciseTest）
        verify(mockChecker, never()).isPrime(1);
        verify(mockChecker, times(1)).isPrime(2);
        verify(mockChecker, times(1)).isPrime(3);
        verify(mockChecker, times(1)).isPrime(4);
        verify(mockChecker, times(1)).isPrime(5);
    }

    @Test
    @DisplayName("階段 3 (異常路徑模擬)：使用 when().thenThrow() 驗證超出範圍時例外傳播")
    public void testMockException() {
        PrimeChecker mockChecker = mock(PrimeChecker.class);

        when(mockChecker.isPrime(101)).thenThrow(new IllegalArgumentException("Should less/equal than 100"));
        when(mockChecker.isPrime(2)).thenReturn(true);

        Prime prime = new Prime(mockChecker);

        assertThrows(IllegalArgumentException.class, () -> prime.allPrime(101));
        int[] result = prime.allPrime(100);
        assertArrayEquals(new int[]{2}, result);
    }

    @Test
    @DisplayName("階段 4 (Bottom-Up 真實整合)：注入已驗證的 RealPrimeChecker 進行真實組裝")
    public void testAllPrimeWithRealPrimeChecker() {
        PrimeChecker realCheck = new RealPrimeChecker();
        Prime prime = new Prime(realCheck);
        int[] result = prime.allPrime(10);
        assertArrayEquals(new int[]{2, 3, 5, 7}, result);
    }
}
