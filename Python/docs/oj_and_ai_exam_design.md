# Python 課程線上作業（Online Judge）與分級 AI 輔助考試架構備忘

> 紀錄日期：2026-12-22  
> 適用規模：單班約 100 位學生（現有基礎：GitHub Pages ＋ Pyodide ＋ Firebase Auth / Firestore `olearn-nlh`）  
> 狀態：規劃備忘（尚未實作）

---

## 1. 線上作業（Online Judge）架構評估

### 現有架構優勢（100 人規模）
- **零伺服器運算壓力**：Pyodide (WebAssembly) 在學生端瀏覽器執行 Python，100 人同時執行也不消耗伺服器 CPU／記憶體。
- **Firebase 免費額度充裕**：Firestore Spark 免費方案每日提供 20,000 次寫入、50,000 次讀取；100 人單次作業各交 20 次僅消耗 2,000 次寫入（約 10%）。
- **既有關聯完整**：沿用 `firebase-sync.js` 的 Google 登入、學號鎖定與 `offerings/{offeringId}` 班級架構，並可銜接教師後台 `admin/teacher.html`。

### 純前端架構的 3 個罩門與對策
1. **隱藏測資與成績防偽**：前端測資可被 DevTools 檢視，分數寫入可被偽造。
   - 方案 A（零伺服器）：前端提供公開測資即時回饋並將**原始程式碼**存進 Firestore；截止後老師在本機執行 Python 批次腳本，拉回全部程式碼跑**隱藏測資**並做抄襲比對。
   - 方案 B（後端即時評測）：於 Firebase 專案掛載輕量 Cloud Run Python 沙盒（或 Judge0），正式繳交由後端跑隱藏測資並直接寫入 Firestore。
2. **無窮迴圈卡死分頁**：將 Pyodide 移至 **Web Worker** 執行，設定 3～5 秒逾時自動 `terminate()` 回報 `TLE`。
3. **標準輸入 `input()` 與多組測資**：於執行前透過 `io.StringIO` 重新導向 `sys.stdin`，即可支援標準 OJ 的多組 `stdin / stdout` 批改（AC / WA / RE / TLE）。

---

## 2. 分級 AI 輔助考試（Tiered AI Scaffolding Exam）架構評估

### 教學與研究設計概念
- 允許學生在考試中依需求主動選擇不同程度的 AI 協助（例如：L0 獨立完成 100%、L1 觀念方向提示、L2 除錯引導、L3 演算法骨架提示），並依選擇層級套用對應分數權重（待對齊薛教授 **Smart Coding Tutor** 論文定義之確切層級與權重）。
- 完整記錄每次求助的時間點、協助層級、當下程式碼快照、提問與 AI 回覆、切頁存證與最終通過狀態，可同時作為評分依據與教育研究資料集。

### 必要架構升級：新增輕量後端代理（Cloud Run / Firebase Cloud Functions）
**不可將 LLM API Key 或 System Prompt 放在前端靜態網頁**（會導致金鑰外洩被盜刷，且學生可竄改 Prompt 讓 AI 直接吐出正解）。

| 面向 | 100 人同時考試評估 |
| :--- | :--- |
| **安全性與防繞過** | 後端驗證 Firebase Auth `id_token`（確認本班學生與考試時段），由後端依選定層級套用鎖定的 System Prompt 呼叫 Gemini API，並將分數／紀錄直接寫入 Firestore。 |
| **API 費用估算** | 以 `gemini-2.5-flash` 估算：100 人 × 每人求助 10 次 × 每次約 1,500 tokens ≈ 150 萬 tokens，整場考試成本約 **USD $0.5～$1（NT$15～30）**。 |
| **併發與限流** | 100 人分散提問約 1～3 req/s；後端加上每人冷卻時間（如 15～30 秒）與每題求助上限即可穩定運作。 |
| **防外部作弊搭配** | 需搭配實體機房監考（或 Safe Exam Browser 鎖定環境）＋現有切頁偵測存證（`visibilitychange` / `blur`），確保學生使用平台內建分級 AI 而非外部工具。 |

---

## 3. 後續待定事項
- [ ] 對齊薛教授 **Smart Coding Tutor** 論文中的 AI 協助分級定義、提示詞規範與評分權重。
- [ ] 決定先從「方案 A：作業用 Web Worker OJ（無後端）」起步，或直接建立「Cloud Run 代理（同時支援隱藏測資＋分級 AI 助教）」。
- [ ] 規劃作業／考試入口位置（嵌入各章節內，或獨立「📝 線上作業／考試區」頁面）。
