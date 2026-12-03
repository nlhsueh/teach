package u07_mockito.prime;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertArrayEquals;
import static org.mockito.Mockito.*;

/**
 * Unit 07 Demo：Mockito spy() 局部模擬與真實物件側錄
 *
 * 對應 Ch07 投影片 7.6 (mock vs. spy)：
 * 1. 對半成品物件 (MockPrimeChecker) 局部打補丁 (doReturn().when())
 * 2. 包裹真實物件 (RealPrimeChecker) 執行真實演算法並側錄驗證呼叫次數
 */
@DisplayName("Unit 07 Demo：spy() 局部打補丁與真實物件側錄")
public class PrimeSpyTest {

    @Test
    @DisplayName("場景 1：用 spy() 包裹半成品 MockPrimeChecker，僅局部補上 isPrime(7)")
    public void testPartialPatchWithSpy() {
        PrimeChecker partialChecker = new MockPrimeChecker(); // 僅實作 2, 3, 5，漏掉 7
        PrimeChecker spyChecker = spy(partialChecker);

        // 局部打補丁：未打樁的 2, 3, 5 繼續跑原物件邏輯，僅覆寫 7
        doReturn(true).when(spyChecker).isPrime(7);

        Prime prime = new Prime(spyChecker);
        int[] result = prime.allPrime(10);
        assertArrayEquals(new int[]{2, 3, 5, 7}, result);
    }

    @Test
    @DisplayName("場景 2：用 spy() 包裹真實 RealPrimeChecker，跑真實運算同時驗證互動次數")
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
