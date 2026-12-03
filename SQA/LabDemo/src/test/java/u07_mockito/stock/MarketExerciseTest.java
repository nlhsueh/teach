package u07_mockito.stock;

import org.junit.jupiter.api.Disabled;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

/**
 * Unit 07 課堂練習 (Exercise)：股票市值系統外部 API 隔離與效能次數驗證
 *
 * 實習手冊：LabDemo/docs/u08_integration/mokito.md (Part 4)
 * 說明：請移除 @Disabled，依 TODO 提示完成實作！
 */
@DisplayName("Unit 07 練習：MarketTest 外部依賴隔離與異常模擬 (Exercise)")
public class MarketExerciseTest {

    @Test
    @Disabled("學生實作練習 1：完成後請移除 @Disabled")
    @DisplayName("練習 1：新增第 3 檔聯發科持股並驗證每檔股票僅查詢 API 一次")
    void exercise1_addThirdStockAndVerifySingleQuery() {
        // TODO 1：建立 Market 與 mock(StockService.class) 並注入
        // TODO 2：建立三檔真實 Stock（切勿 Mock Stock！）：
        //         - tsmc ("2330", "TSMC", 10)     ➔ stub 股價 1035.0
        //         - etf  ("0050", "0050", 100)    ➔ stub 股價 195.0
        //         - mtk  ("2454", "MediaTek", 20) ➔ stub 股價 1200.0
        // TODO 3：斷言 market.getMarketValue() == 53850.0
        // TODO 4：用 verify(stockService, times(1)).getPrice(mtk) 確認不會重複呼叫外部 API
        fail("尚未完成練習 1：請新增第 3 檔股票並驗證總市值與 API 呼叫次數");
    }

    @Test
    @Disabled("學生實作練習 2：完成後請移除 @Disabled")
    @DisplayName("練習 2：模擬證交所 API 斷線逾時（thenThrow）")
    void exercise2_stockApiTimeout() {
        // TODO 1：建立 Market 與 mock(StockService.class)，放入 1 檔真實 Stock
        // TODO 2：設定 when(stockService.getPrice(any(Stock.class))).thenThrow(new RuntimeException("TWSE API Timeout"))
        // TODO 3：以 assertThrows 驗證 market.getMarketValue() 會拋出 RuntimeException
        fail("尚未完成練習 2：請模擬外部報價服務逾時例外");
    }
}
