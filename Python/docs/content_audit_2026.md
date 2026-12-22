# Python 教材與程式碼健檢報告（2026 現代化盤點）

> 盤點日期：2026-12-22  
> 盤點範圍：`Ch 01` – `Ch 07` 全數講義內容、程式碼範例與 60 支教學影片

---

## 一、已直接修復的小幅度問題（本次已上線）

1. **Pandas 2.0 破壞性變更（`Ch 06` 6.1、6.2）**：
   - `DataFrame.append()` 已於 Pandas 2.0 正式移除，學生原地執行會直接報 `AttributeError`。
   - **已修改**：改為標準 **`pd.concat([...])`** 並加註版本說明。
2. **未轉譯的 GitHub Alert 標記與 Emoji 短碼（8 個單元）**：
   - 原講義內殘留 `[!TIP]`、`[!NOTE]`、`[!WARNING]`、`[!IMPORTANT]` 及 `:football:`、`:basketball:`、`:sunglasses:` 裸文字。
   - **已修改**：批次轉為清楚的視覺標題與真實 Emoji（⚽、🏀、😎）。
3. **過時服務提醒（`Ch 05` 5.4、`Ch 06` 6.3）**：
   - 在單元頂部加入「薛教授 2026 更新叮嚀」與「助教補充」氣泡，避免學生照著做 `pytube` / `LINE Notify` 卡關。

---

## 二、幅度較大、建議未來重拍或重編的項目（按優先度排序）

| 優先度 | 章節 / 影片 | 現況問題（為什麼不能用或已過時） | 建議現代化替代做法 |
| :--- | :--- | :--- | :--- |
| **🔴 P0（已失效）** | **Ch 05 (5.4)**<br>`5-6-3 用 line 傳股價` | **LINE Notify 已於 2025/03/31 正式停止服務**，API 已無法使用。 | 重拍改用 **Discord Webhook**（3 行 `requests.post`、免審核）或 **LINE Messaging API**。 |
| **🔴 P0（常失效）** | **Ch 05 (5.4)**<br>`5-6-1 影片下載 (pytube)` | `pytube` 缺乏維護，因 YouTube 簽章改版幾乎無法正常下載。 | 重拍改用 **`yt-dlp`**，或改為「用 `requests` 串接公開 JSON API（氣象／匯率／Gemini API）」。 |
| **🟡 P1（工具換代）** | **Ch 01 (1.3 / 1.4)**<br>`IDLE`、`Anaconda`、`Spyder` | 現代跨領域主流已轉為 **Google Colab（免安裝）＋ VS Code ＋ `uv`**；Anaconda 體積龐大且商用授權有爭議、Spyder 逐漸式微。 | `1.4` 兩支影片可重拍為「**VS Code 實戰 ＋ 現代套件管理 (`uv`)**」，或將 Anaconda/Spyder 標註為「選看補充」。 |
| **🟡 P1（資料源更新）** | **Ch 04 (4.3)** `iBike`<br>**Ch 06 (6.3)** `YourBike` / 中文繪圖 | 台中 iBike 1.0 已全面升級為 **YouBike 2.0**；標題 `YourBike` 有拼字筆誤；`itread01.com` 舊中文字型設定教學已過時。 | 重錄或補充時統一使用 **YouBike 2.0 Open Data**，繪圖中文改示範 Colab 適用的 `Noto Sans TC` / `matplotlib-fontja`。 |
| **🟢 P2（語法現代化）** | **Ch 02–Ch 07** 部分講義 | 少數範例仍使用舊版 `.format()`，以及 Ch 04/Ch 05 個別程式碼區塊混入全形標點（影響原地執行）。 | 新錄教材全面統一採用 **`f-string`**（Python 3.6+ 主流），並逐步清理講義中非示範錯誤用途的語法瑕疵。 |
