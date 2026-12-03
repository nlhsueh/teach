package u07_mockito.prime;

import org.junit.jupiter.api.Disabled;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

/**
 * Unit 07 課堂練習 (Exercise)：Prime 質數系統整合與 Mockito 實戰
 *
 * 實習手冊：LabDemo/docs/u08_integration/mokito.md (Part 2)
 * 說明：請移除 @Disabled，依 TODO 提示修正或補完測試並跑出綠燈！
 */
@DisplayName("Unit 07 練習：Prime 系統 Mock / Spy / verify (Exercise)")
public class PrimeExerciseTest {

    @Test
    @Disabled("學生實作練習 1：完成後請移除 @Disabled")
    @DisplayName("練習 1：找出並修正 verify(mockChecker, times(1)).isPrime(1) 紅燈陷阱")
    void exercise1_fixVerifyTrap() {
        PrimeChecker mockChecker = mock(PrimeChecker.class);
        when(mockChecker.isPrime(2)).thenReturn(true);
        when(mockChecker.isPrime(3)).thenReturn(true);
        when(mockChecker.isPrime(5)).thenReturn(true);
        when(mockChecker.isPrime(7)).thenReturn(true);

        Prime prime = new Prime(mockChecker);
        assertArrayEquals(new int[]{2, 3, 5, 7}, prime.allPrime(10));

        // TODO：執行後觀察為何下面這行失敗（參考 Prime.allPrime 的迴圈起點），將 times(1) 修正為正確的次數驗證！
        verify(mockChecker, times(1)).isPrime(1);
    }

    @Test
    @Disabled("學生實作練習 2：完成後請移除 @Disabled")
    @DisplayName("練習 2 (Spy)：用 spy(new RealPrimeChecker()) 跑真實運算並驗證呼叫次數")
    void exercise2_spyRealPrimeChecker() {
        // TODO 1：建立 spyChecker = spy(new RealPrimeChecker())
        // TODO 2：注入 new Prime(spyChecker) 並呼叫 allPrime(10)，斷言回傳 {2, 3, 5, 7}
        // TODO 3：驗證 isPrime(7) 恰好被呼叫 times(1)，且 isPrime(1) 為 never()
        fail("尚未完成練習 2：請使用 spy() 同時驗證真實運算結果與呼叫次數");
    }

    @Test
    @Disabled("學生實作練習 3：完成後請移除 @Disabled")
    @DisplayName("練習 3 (thenThrow)：模擬 isPrime(101) 超出上限拋出 IllegalArgumentException")
    void exercise3_mockBoundaryException() {
        // TODO 1：建立 mock(PrimeChecker.class)
        // TODO 2：設定 when(mockChecker.isPrime(101)).thenThrow(new IllegalArgumentException("Out of range"))
        // TODO 3：使用 assertThrows 驗證 prime.allPrime(101) 會拋出 IllegalArgumentException
        fail("尚未完成練習 3：請補齊異常模擬與 assertThrows 驗證");
    }
}
