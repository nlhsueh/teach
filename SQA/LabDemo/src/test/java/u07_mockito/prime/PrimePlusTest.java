package u07_mockito.prime;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.junit.jupiter.api.Assertions.assertArrayEquals;
import static org.mockito.Mockito.*;

/**
 * Unit 07 Demo：Mockito 註解風格 (@ExtendWith + @Mock + @InjectMocks) 與 verify() 語法大全
 *
 * 對應 Ch07 投影片 7.6：示範如何以註解自動建構注入 SUT，並完整展示
 * times(n) / never() / atLeastOnce() / atMost(n) 等行為驗證模式。
 */
@ExtendWith(MockitoExtension.class)
@DisplayName("Unit 07 Demo：@Mock/@InjectMocks 註解與 verify() 次數驗證大全")
public class PrimePlusTest {

    @Mock
    PrimeChecker mockChecker;

    @InjectMocks
    Prime prime;

    @Test
    @DisplayName("使用 @InjectMocks 自動注入並驗證精準次數、never() 與區間次數")
    public void testAllPrimeWithAnnotationsAndVerifyModes() {
        when(mockChecker.isPrime(2)).thenReturn(true);
        when(mockChecker.isPrime(3)).thenReturn(true);
        when(mockChecker.isPrime(4)).thenReturn(false);
        when(mockChecker.isPrime(5)).thenReturn(true);

        int[] result = prime.allPrime(5);
        assertArrayEquals(new int[]{2, 3, 5}, result);

        // 1. 精準次數驗證（預設省略即為 times(1)）
        verify(mockChecker).isPrime(2);
        verify(mockChecker, times(1)).isPrime(3);

        // 2. 邊界零呼叫驗證
        verify(mockChecker, never()).isPrime(1);
        verify(mockChecker, never()).isPrime(6);

        // 3. 區間次數驗證（對任意整數呼叫次數總計恰好 4 次：2, 3, 4, 5）
        verify(mockChecker, atLeastOnce()).isPrime(anyInt());
        verify(mockChecker, atMost(4)).isPrime(anyInt());
    }
}
