# Lab 08-3：系統效能與負載壓測實務（k6 Load as Code ＆ Apache JMeter）

> 🎯 **實習目標**：
> 1. 掌握現代雲原生標準——**以程式碼定義負載 (Load as Code with k6)**，設計負載（Load）、突波（Spike）與耐力（Soak）壓測情境。
> 2. 分析高併發下的 **P95 / P99 延遲**、吞吐量（RPS）、錯誤率與系統飽和點。
> 3. 了解經典 GUI 壓測工具 **Apache JMeter** 的核心元件與 HTTP 代理側錄（Record & Replay）流程，並比較兩種工具的適用情境。

---

## Part 1：k6 現代程式化壓測 (Load as Code)

### 1. 為什麼選擇 k6 作為現代壓測工具？

* **以 JavaScript/TypeScript 撰寫測試腳本**：完全納入 Git 版本控管，像寫業務程式碼一樣撰寫與審查壓測。
* **Go 語言底層引擎**：單台筆電即可產生大量虛擬使用者（VUs）並發流量，CPU 與記憶體佔用極低。
* **CI/CD 自動化品質門檻 (Thresholds)**：可直接設定「若 P99 延遲 > 500ms 則自動讓 CI 失敗」。

### 2. 安裝 k6
```bash
# macOS (Homebrew)
brew install k6

# 驗證安裝
k6 version
```

### 3. 實戰演練：撰寫程式化壓測腳本 (`load_test.js`)

```javascript
import http from 'k6/http';
import { check, sleep } from 'k6';

// 1. 定義壓測階段與品質門檻 (Thresholds)
export const options = {
  stages: [
    { duration: '30s', target: 20 },  // 緩慢加壓至 20 VUs (Ramp-up)
    { duration: '1m',  target: 100 }, // 高壓衝刺至 100 VUs (Peak Load)
    { duration: '20s', target: 0 },   // 降壓散場 (Ramp-down)
  ],
  thresholds: {
    // 品質門檻 1：95% 請求 < 250ms，99% 請求 < 500ms
    http_req_duration: ['p(95)<250', 'p(99)<500'],
    // 品質門檻 2：失敗請求率必須小於 1%
    http_req_failed: ['rate<0.01'],
  },
};

// 2. 虛擬使用者 (VU) 執行的情境邏輯
export default function () {
  const url = 'http://localhost:8080/api/v1/orders';
  const payload = JSON.stringify({
    productId: 101,
    quantity: 1,
  });

  const params = {
    headers: { 'Content-Type': 'application/json' },
  };

  const res = http.post(url, payload, params);

  // 驗證回應狀態與內容
  check(res, {
    '狀態碼為 200': (r) => r.status === 200,
    '交易耗時 < 300ms': (r) => r.timings.duration < 300,
  });

  sleep(0.1); // 模擬人類使用者思考時間
}
```

### 4. 執行壓測與分析報告

```bash
k6 run load_test.js
```

<!-- id: sqa-u10-k6loadtesting-ccq1 -->
#### 📊 終端分析指標解讀
* `http_req_duration`：包含 `avg`、`min`、`med`、`max`、`p(90)`、`p(95)`、`p(99)` 響應時間。
* `http_req_failed`：失敗率百分比（高併發下若發生連線池耗盡會飆高）。
* `iterations`：總共成功執行的交易次數。

---

## Part 2：Apache JMeter 經典 GUI 壓力測試實務

若團隊需要視覺化介面或透過代理伺服器側錄瀏覽器流量，**Apache JMeter** 仍是企業廣泛採用的經典工具。

### 1. JMeter 核心元件架構

| 核心元件 | 功能與設定重點 |
| :--- | :--- |
| **執行緒群組 (Thread Group)** | 設定虛擬使用者數（Threads）、啟動爬坡時間（Ramp-Up Period）與迴圈次數（Loop Count）。 |
| **設定元素 (Config Element)** | 共用 `HTTP Request Defaults`（Host / Port）與 Header 管理器。 |
| **取樣器 (HTTP Request Sampler)** | 模擬發送 `GET` / `POST` 等 Web API 請求。 |
| **斷言 (Response Assertion)** | 驗證回傳 HTTP 狀態碼或內容是否符合預期關鍵字。 |
| **監聽器 (Listener)** | `Summary Report`（統計 Average、Error %、Throughput）與 `View Results Tree`。 |

### 2. 建立第一個 JMeter 測試計畫
1. **建立 Thread Group**：在 `Test Plan` 按右鍵 ➔ **Add ➔ Threads (Users) ➔ Thread Group**，設定 Threads = `10`、Ramp-Up = `2`、Loop Count = `5`。
2. **新增 HTTP 取樣器**：加入 `HTTP Request Defaults`（`localhost:8080`）與 `HTTP Request`（`GET /api/v1/products`）。
3. **加入回應斷言**：在取樣器下新增 **Assertions ➔ Response Assertion**，檢查狀態碼或預期關鍵字。
4. **檢視彙整報告**：加入 **Listener ➔ Summary Report**，點擊綠色播放鍵 ▶️ 執行並觀察 **Samples、Average (ms)、Error %、Throughput (RPS)**。

### 3. 代理伺服器側錄 (Record & Replay)
1. 新增 **Non-Test Elements ➔ HTTP(S) Test Script Recorder**，設定 Port（如 `8090`）並指定目標 `Recording Controller`。
2. 將瀏覽器 Proxy 指向 `localhost:8090` 並匯入憑證 `ApacheJMeterTemporaryRootCA.crt`。
3. 點擊 **Start** 後操作網站流程，JMeter 即可自動錄製所有 HTTP 請求腳本。

---

## ⚖️ k6 vs. Apache JMeter 快速對照

| 比較項目 | k6 (Load as Code) | Apache JMeter |
| :--- | :--- | :--- |
| **腳本格式** | JavaScript / TypeScript（好進 Git Diff） | XML (`.jmx`)（GUI 操作為主） |
| **資源效率** | 極高（Go 引擎，輕量級 goroutines） | 中等（JVM 執行緒模型，高併發耗記憶體） |
| **CI/CD 整合** | 原生 `thresholds` 門檻直接控制 Build 成敗 | 需切換 Non-GUI CLI 模式搭配外掛解析報表 |
| **協定與錄製** | 主攻 HTTP / WebSocket / gRPC | 支援極多協定，內建 GUI 代理側錄器 |

---

## 🧪 實習成果驗收標準 (Exercises)
1. [ ] **k6 實戰**：撰寫一份 `load_test.js`，包含至少 2 個 `stages` 與明確的 `thresholds`（例如 `p(95)<250`、`rate<0.01`），對本機服務發動至少 50 VUs 壓測。
2. [ ] **JMeter 對照**：使用 JMeter 建立同規格的 50 Threads 壓測計畫並加入 `Response Assertion`，產出 `Summary Report`。
3. [ ] **瓶頸分析**：比較並記錄不同負載下的 P95/P99 延遲與 RPS 曲線；若超出門檻，請分析系統可能瓶頸（如資料庫連線池上限、缺乏快取或慢查詢）。
