---
marp: true
theme: python-theme
_class: lead
paginate: true
header: 'Python 程式設計 | Unit 1 導論與環境建置'
footer: '[nlh·teach](https://nlhsueh.github.io/teach/) · [Python 程式設計](../../index.html) <span class="footer-nav-group"><a class="footer-ch-nav" href="ch02s_program.html" title="下一單元：Unit 2 變數、資料型態與輸出入" aria-label="下一單元：Unit 2 變數、資料型態與輸出入">›</a></span>'
---

<!-- _header: '' -->

# Unit 1 導論與環境建置

### Python 程式設計與 AI 應用入門

**薛念林 教授**
逢甲大學 資訊工程學系

---

<!-- _class: outline-slide -->
<!-- header: '本章重點導讀' -->

## 本章重點導讀 (Outline)

- [**1.1 程式語言與運算思維**](#3)：AI 時代為何更需要寫程式、運算思維四大基石。
- [**1.2 Python 特色與執行機制**](#6)：Python 生態全景、Python 之禪、編譯 vs. 直譯原理。
- [**1.3 現代開發環境與工具鏈**](#11)：Colab 雲端、VS Code 本機開發、虛擬環境 `venv` 與 `uv`。
- [**1.4 AI 時代學習心法與新手避坑**](#16)：正確與 AI 協作除錯、新手 5 大經典語法地雷。

> 💡 本章所有圖片與程式碼皆支援**點擊原地放大**，隨堂測驗可直接點擊選項即時核對答案。

---

<!-- _class: lead -->
<!-- header: '1.1 程式語言與運算思維' -->

# 1.1 程式語言與運算思維

> 「每個人都應該學寫程式，因為它教你如何思考。」 — Steve Jobs

---

<!-- header: '1.1 程式語言與運算思維' -->

## AI 時代，為何學程式反而更重要？

<div class="split55">
<div class="left">

- **從使用者跨向創造者**：
  - 只會下指令（Prompting），能力永遠被鎖在既有介面裡。
  - 會寫 Python，就能串接 API、控制資料流，打造專屬自動化與 AI 應用。
- **精確控制與驗證**：
  - 金融交易、資料清洗、系統整合不能靠「猜」，需要可驗證的程式邏輯。
- **善用 AI 的放大器**：
  - 懂程式的人能讀懂 AI 產出的程式碼、抓出漏洞並快速重構。

</div>
<div class="right">

![AI User vs Creator](../../img/ch01/svg/ai_user_vs_creator.svg)

</div>
</div>

---

<!-- header: '1.1 程式語言與運算思維' -->

## 運算思維 (Computational Thinking) 四大基石

<div class="split46">
<div class="left">

- **1. 問題拆解**：把大問題切小，逐一擊破。
- **2. 模式識別**：從歷史與資料中發現重複規律。
- **3. 抽象化**：過濾無關細節，只留核心模型。
- **4. 演算法設計**：寫出明確、有序、可重現的執行步驟。

> 🎯 學程式不是背語法，而是訓練這套跨領域通用的解題思維。

</div>
<div class="right">

![運算思維四大基石](../../img/ch01/svg/computational_thinking.svg)

</div>
</div>

---

<!-- _class: lead -->
<!-- header: '1.2 Python 特色與執行機制' -->

# 1.2 Python 特色與執行機制

> 人生苦短，我用 Python — *Life is short, you need Python.*

---

<!-- header: '1.2 Python 特色與執行機制' -->

## 為何全世界都在用 Python？

<div class="split46">
<div class="left">

- **極簡可讀**：以縮排取代繁複大括號 `{}`，語法最接近自然英文。
- **龐大開源生態**：PyPI 擁有超過 40 萬套套件，幾乎所有領域都能站在巨人肩膀上。
- **跨平台膠水語言**：Windows / macOS / Linux 通吃，底層可無縫呼叫 C/C++ 高速運算庫（如 NumPy、PyTorch）。

</div>
<div class="right">

![Python 跨領域生態全景](../../img/ch01/svg/python_ecosystem.svg)

</div>
</div>

---

<!-- header: '1.2 Python 特色與執行機制' -->

## Python 之禪 (The Zen of Python)

<div class="split55">
<div class="left">

```python
# 在任何 Python 終端機執行這一行
import this
```

**給初學者的四大核心心法：**
- **優美勝於醜陋**（Beautiful is better than ugly）
- **明瞭勝於晦澀**（Explicit is better than implicit）
- **簡潔勝於複雜**（Simple is better than complex）
- **可讀性很重要**（Readability counts）

</div>
<div class="right">

<div class="card">

### 💡 寫給「人」看，不只是給機器看

- 程式碼**被閱讀的次數**，遠遠大於被撰寫的次數。
- 命名清楚（如 `student_score` 而非 `a1`）、適度拆解函式，六個月後的自己與團隊都會感謝你。
- 錯誤絕不該靜默略過（Errors should never pass silently）。

</div>

</div>
</div>

---

<!-- header: '1.2 Python 特色與執行機制' -->

## 編譯式語言 vs. 直譯式語言

<div class="split46">
<div class="left">

| 比較項目 | 編譯式 (C/C++/Rust) | 直譯式 (Python) |
| :--- | :--- | :--- |
| **轉換時機** | 執行前一次編譯成機器碼 | 轉為 `.pyc` 由 PVM 逐行執行 |
| **執行速度** | 極快（直接跑在 CPU） | 中等（可用 C 套件彌補） |
| **開發除錯** | 修改後需重新編譯 | 隨寫隨測、支援 REPL |
| **跨平台性** | 需針對不同 OS 重編 | 裝好 Python 即可跨平台跑 |

</div>
<div class="right">

![編譯式與直譯式語言流程對照](../../img/ch01/svg/compiled_vs_interpreted.svg)

</div>
</div>

---

<!-- _class: quiz-slide -->
<!-- header: '1.2 自我測驗' -->

## 自我測驗 1：編譯式與直譯式語言

> 以下關於「編譯式語言（如 C++）」與「直譯式語言（如 Python）」特性的比較，何者正確？

- A) 直譯式語言在執行前必須花費大量時間編譯成 `.exe` 二進位檔才能運行。
- B) 編譯式語言執行效能極高但修改後需重編；Python 支援逐行直譯，開發除錯快速且跨平台容易。
- C) Python 虛擬機可以直接讓 CPU 執行原始英文字串，完全不需經過任何轉譯。
- D) 編譯式語言天生不具備型別檢查，直譯式語言則會在編譯期抓出全部錯誤。

<details>
<summary>💡 點擊展開完整解答與各選項解析</summary>

**正確答案：B**
- **A 解析**：直譯式語言不需要在執行前編譯成 `.exe` 機器碼執行檔，那是編譯式語言（如 C/C++）的特徵。
- **B 解析**：編譯式語言效能高但修改後需重編；Python 透過 PVM 逐行執行，換取開發快速與跨平台彈性。
- **C 解析**：CPU 只能直接執行二進位機器碼，Python 仍會先轉成 `.pyc` 位元組碼再交由 PVM 轉譯執行。
- **D 解析**：剛好相反！靜態編譯式語言才會在編譯期做嚴格型別檢查，Python 是動態型別語言。

</details>

---

<!-- _class: lead -->
<!-- header: '1.3 現代開發環境與工具鏈' -->

# 1.3 現代開發環境與工具鏈

> 工欲善其事，必先利其器：從零安裝雲端 Colab 到專業本機 VS Code ＋ `uv`

---

<!-- header: '1.3 現代開發環境與工具鏈' -->

## 現代 Python 開發工具怎麼選？

![現代 Python 開發工具決策圖](../../img/ch01/svg/dev_toolkit.svg)

> 💡 **版本建議**：請使用 **Python 3.12 或 3.13+**（內建 `match-case`、強化錯誤提示與顯著效能提升）。

---

<!-- header: '1.3 現代開發環境與工具鏈' -->

## 檢查版本與執行你的第一支程式

<div class="split55">
<div class="left">

```bash
# 檢查本機 Python 版本
python --version      # Windows
python3 --version     # macOS / Linux
```

```python
# hello.py — 你的第一支 Python 程式
name = "同學"
print(f"你好，{name}！歡迎來到 Python 世界")
```

</div>
<div class="right">

<div class="card">

### ⚠️ Windows 安裝關鍵一步

- 到 `python.org` 下載官方安裝檔時，**務必勾選**：
  **`Add python.exe to PATH`**
- 接著在 **VS Code** 安裝微軟官方 **Python 延伸模組**，按右上角 ▶ 即可一鍵執行！
- 忘記勾選 PATH ➔ 終端機會找不到 `python` 指令。

</div>

</div>
</div>

---

<!-- header: '1.3 現代開發環境與工具鏈' -->

## 虛擬環境與現代極速套件管理 (`venv` vs. `uv`)

<div class="split55">
<div class="left">

```bash
# 傳統內建做法 (venv + pip)
python3 -m venv .venv
source .venv/bin/activate
pip install pandas requests

# 2026 主流極速做法 (uv — 快 10~100 倍)
uv init my_project
cd my_project
uv add pandas requests
uv run main.py
```

</div>
<div class="right">

![虛擬環境與 uv 專案隔離](../../img/ch01/svg/venv_uv_isolation.svg)

</div>
</div>

---

<!-- _class: quiz-slide -->
<!-- header: '1.3 自我測驗' -->

## 自我測驗 2：Windows PATH 與環境設定

> 在 Windows 安裝 Python 官方安裝檔時，若忘記勾選「Add python.exe to PATH」，在終端機輸入 `python` 最常遇到什麼狀況？

- A) 電腦螢幕解析度會被自動調降，導致編輯器字體變模糊。
- B) 系統提示「'python' 不是內部或外部命令」，因為作業系統找不到 `python.exe` 所在目錄。
- C) 安裝程式會自動切換為唯讀模式，導致所有 `.py` 檔案無法儲存。
- D) Python 程式中的中文字串會全部變成亂碼，必須重裝字型。

<details>
<summary>💡 點擊展開完整解答與各選項解析</summary>

**正確答案：B**
- **A 解析**：`PATH` 是終端機搜尋指令路徑的環境變數，與顯示卡或螢幕解析度完全無關。
- **B 解析**：未將安裝目錄加入 `PATH` 時，Windows 不知道去哪裡找 `python.exe`，因此會回報找不到指令。
- **C 解析**：`PATH` 設定不影響檔案系統的讀寫權限，`.py` 檔案一樣可以正常編輯儲存。
- **D 解析**：中文亂碼通常是檔案編碼（UTF-8）問題，而不是 `PATH` 環境變數造成的。

</details>

---

<!-- _class: lead -->
<!-- header: '1.4 AI 時代學習心法與新手避坑' -->

# 1.4 AI 時代學習心法與新手避坑

> 讓 AI 當你的 24 小時助教，而不是幫你代寫作業的槍手

---

<!-- header: '1.4 AI 時代學習心法與新手避坑' -->

## 高效與 AI 協作除錯的黃金公式

<div class="split55">
<div class="left">

```text
❌ 無效提問：
「我的程式壞了，幫我修好。」

✅ 高品質提問（背景＋目標＋程式＋錯誤）：
「我是 Python 初學者，想計算購物車總金額。
這是我的程式碼（貼上），
預期輸出 500，但實際得到 300 且沒有報錯。
請問邏輯哪裡出錯？請先給我提示就好。」
```

</div>
<div class="right">

<div class="card">

### 🧭 AI 世代學習四大原則

1. **親手敲打與破壞測試**：改動變數看結果變化，建立肌肉記憶。
2. **把 AI 當起點而非終點**：追問「為什麼選 `dict` 不用 `list`？」
3. **學會讀錯誤訊息**：先看 `Traceback` 最後一行錯誤類型與行號。
4. **用小專題驅動學習**：做自己有興趣的小工具或資料分析！

</div>

</div>
</div>

---

<!-- header: '1.4 AI 時代學習心法與新手避坑' -->

## 新手最常踩的 5 大語法地雷

<div class="split55">
<div class="left">

```python
# ❌ 地雷 1：大小寫混用
Print("Hi")          # NameError

# ❌ 地雷 2：中英文全形標點
print（"Hi"）         # SyntaxError

# ❌ 地雷 3：縮排不一致（Tab 與空白混用）
if True:
  print("A")
    print("B")       # IndentationError
```

</div>
<div class="right">

<div class="card">

### 🛡️ 避坑速查清單

1. **大小寫嚴格區分**：`print`、`True`、`False` 拼寫需完全正確。
2. **一律半形英文標點**：切換成純英文輸入法寫程式。
3. **固定 4 格空白縮排**：在 VS Code 設定 Tab 自動轉 4 空白。
4. **變數先定義再使用**：避免 `NameError`。
5. **禁與內建模組撞名**：絕不把檔名取為 `random.py`、`math.py`！

</div>

</div>
</div>

---

<!-- _class: quiz-slide -->
<!-- header: '1.4 自我測驗' -->

## 自我測驗 3：新手避坑與模組撞名

> 小明在專案資料夾建立了一個練習檔並命名為 `random.py`，接著在檔案裡寫了 `import random` 並呼叫 `random.randint(1, 10)`，結果報錯 `AttributeError`。最可能的原因是什麼？

- A) Python 3.12 已經移除內建的 `random` 模組，必須改用 `pip` 安裝。
- B) `randint()` 函式只能接受浮點數參數，傳入整數會引發屬性錯誤。
- C) Python 優先載入了目前資料夾自己的 `random.py`，遮蔽了系統內建的 `random` 模組。
- D) `import` 語句必須寫在檔案最底端，寫在頂端會導致模組尚未初始化。

<details>
<summary>💡 點擊展開完整解答與各選項解析</summary>

**正確答案：C**
- **A 解析**：`random` 一直是 Python 標準函式庫的內建模組，Python 3.12+ 並未移除它。
- **B 解析**：`random.randint(1, 10)` 正是專門用來產生整數亂數的函式，傳入整數完全正確。
- **C 解析**：Python 匯入模組時會優先搜尋目前資料夾，自己建的 `random.py` 會遮蔽系統內建的 `random` 模組。
- **D 解析**：慣例上 `import` 本來就應該寫在檔案最頂端，寫在頂端完全不會導致未初始化。

</details>

---

<!-- header: '本章總結' -->

## Unit 1 重點回顧

<div class="two-columns">
<div class="card">

### 🧠 觀念與思維
- **運算思維四大基石**：拆解、模式識別、抽象化、演算法。
- **AI 時代定位**：用 Python 從單純使用者晉升為系統創造者。
- **執行原理**：Python 透過 `.pyc` 與 PVM 兼顧跨平台與開發效率。

</div>
<div class="card">

### 🛠️ 環境與習慣
- **雙軌環境**：入門用 **Google Colab**，專案用 **VS Code ＋ `uv`**。
- **專案隔離**：每個專案獨立 `.venv`，絕不汙染全域環境。
- **避坑守則**：半形標點、4 格縮排、不與內建模組撞名。

</div>
</div>

> 👉 下一單元 **Unit 2 變數、資料型態與輸出入**：正式開始動手寫出會互動、會運算的 Python 程式！

<script src="python-slide-enhance.js"></script>
