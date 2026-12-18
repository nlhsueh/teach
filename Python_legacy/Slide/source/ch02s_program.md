---
marp: true
theme: python-theme
_class: lead
paginate: true
header: 'Python 程式設計 | Unit 2 變數、資料型態與輸出入'
footer: '[nlh·teach](https://nlhsueh.github.io/teach/) · [Python 程式設計](../../index.html) <span class="footer-nav-group"><a class="footer-ch-nav" href="ch01s_intro.html" title="上一單元：Unit 1 導論與環境建置" aria-label="上一單元：Unit 1 導論與環境建置">‹</a><a class="footer-ch-nav" href="ch03s_control.html" title="下一單元：Unit 3 流程控制：選擇與迴圈" aria-label="下一單元：Unit 3 流程控制：選擇與迴圈">›</a></span>'
---

<!-- _header: '' -->

# Unit 2 變數、資料型態與輸出入

### 打造程式的資料基石與互動能力

**薛念林 教授**
逢甲大學 資訊工程學系

---

<!-- _class: outline-slide -->
<!-- header: '本單元重點導讀' -->

## 本單元重點導讀 (Outline)

- [**2.1 IPO 基本架構**](#3)：輸入（Input）➔ 處理（Process）➔ 輸出（Output）。
- [**2.2 變數與基本資料型態**](#5)：動態型別、命名規範、四大基本型態與 ASCII 編碼。
- [**2.3 算術、字串與邏輯運算**](#10)：整數除法、銀行家捨入 `round()`、字串切片、`and / or / not`。
- [**2.4 互動輸出入與檔案讀寫**](#16)：`input()` 型別轉換、`f-string` 排版、逃脫字元、`with open()`。
- [**2.5 程式三大錯誤與註解習慣**](#21)：語法／執行期／邏輯錯誤與乾淨註解原則。

> 💡 程式碼與圖表皆支援**點擊放大**；自我測驗點擊選項後會針對該選項即時診斷！

---

<!-- _class: lead -->
<!-- header: '2.1 IPO 基本架構' -->

# 2.1 程式的基本架構 (IPO)

> 所有程式的核心本質，都是把「輸入資料」經過「邏輯處理」轉換為「有價值的輸出」。

---

<!-- header: '2.1 IPO 基本架構' -->

## Input ➔ Process ➔ Output 實戰範例

<div class="split55">
<div class="left">

```python
# 1. Input（輸入）
height_cm = float(input("身高 (cm): "))
weight_kg = float(input("體重 (kg): "))

# 2. Process（處理）
height_m = height_cm / 100
bmi = weight_kg / (height_m ** 2)

# 3. Output（輸出）
print(f"你的 BMI 為：{bmi:.2f}")
```

</div>
<div class="right">

![IPO 程式基本架構](../../img/ch02/svg/ipo_pipeline.svg)

</div>
</div>

---

<!-- _class: lead -->
<!-- header: '2.2 變數與基本資料型態' -->

# 2.2 變數與基本資料型態

> 變數就像貼在資料上的「名稱標籤」，讓程式能記住並重複取用狀態。

---

<!-- header: '2.2 變數與基本資料型態' -->

## 變數命名規則與 Python 慣例 (PEP 8)

<div class="split55">
<div class="left">

```python
# ✅ 合法且推薦的 snake_case 命名
student_name = "Nick"
max_score = 100
is_passed = True

# ❌ 不合法的命名（會直接 SyntaxError）
2nd_place = "Bob"     # 不能以數字開頭
my-score = 90         # 不能含連字號 -
class = "CS101"       # 不能用保留字
```

</div>
<div class="right">

<div class="card">

### 📋 命名四大守則

1. 只能由**英文字母、數字、底線 `_`** 組成（亦支援中文，但實務建議英文）。
2. **不可用數字開頭**，不可含空白或 `-`。
3. **大小寫有別**：`score` 與 `Score` 是兩個不同變數。
4. **避開保留字**（如 `if`, `for`, `class`, `True`）與內建函式名（如 `str`, `list`）。

</div>

</div>
</div>

---

<!-- header: '2.2 變數與基本資料型態' -->

## 四大基礎資料型態與動態型別

<div class="split46">
<div class="left">

```python
age = 20          # int
gpa = 3.85        # float
name = "Alice"    # str
ok = True         # bool

# 用 type() 隨時檢查型別
print(type(gpa))  # <class 'float'>

# 動態型別：變數可重新指向他型別
x = 10
x = "十"          # 完全合法！
```

</div>
<div class="right">

![Python 四大基礎資料型態](../../img/ch02/svg/variable_types.svg)

</div>
</div>

---

<!-- header: '2.2 變數與基本資料型態' -->

## 延伸觀念：ASCII / Unicode 字元編碼

<div class="split55">
<div class="left">

```python
# 字元 ➔ 編碼數字 (ord)
print(ord("A"))      # 65
print(ord("a"))      # 97（大小寫差 32）
print(ord("0"))      # 48

# 編碼數字 ➔ 字元 (chr)
print(chr(66))       # 'B'
print(chr(20013))    # '中' (Unicode)
```

</div>
<div class="right">

<div class="card">

### 🔢 電腦怎麼存文字？

- 電腦底層只認識 `0` 與 `1`，每個字元都對應一個整數編號。
- **ASCII** 定義英數字與符號（`A=65`, `a=97`, `0=48`）。
- Python 3 字串原生採用 **Unicode (UTF-8)**，繁體中文與 Emoji `🐍` 都能直接處理！

</div>

</div>
</div>

---

<!-- _class: quiz-slide -->
<!-- header: '2.2 自我測驗' -->

## 自我測驗 1：變數命名與型別觀念

> 下列哪一行 Python 變數指派語句**完全合法**且符合 PEP 8 命名規範？

- A) `2026_score = 95`
- B) `student-name = "小明"`
- C) `user_age = 20`
- D) `for = 10`

<details>
<summary>💡 點擊展開完整解答與各選項解析</summary>

**正確答案：C**
- **A 解析**：變數名稱不能以數字開頭，`2026_score` 會直接引發 `SyntaxError`。
- **B 解析**：連字號 `-` 在 Python 會被當成減法運算子，變數名稱應改用底線 `student_name`。
- **C 解析**：完全正確！使用小寫字母與底線連接（`snake_case`），既合法又符合 PEP 8 規範。
- **D 解析**：`for` 是 Python 的迴圈關鍵字（保留字），不能拿來當作變數名稱。

</details>

---

<!-- _class: lead -->
<!-- header: '2.3 算術、字串與邏輯運算' -->

# 2.3 算術、字串與邏輯運算

> 搞懂 `/` vs `//`、`round()` 捨入陷阱、字串切片與布林邏輯優先權。

---

<!-- header: '2.3 算術、字串與邏輯運算' -->

## 算術運算子與銀行家捨入法 `round()`

<div class="split55">
<div class="left">

```python
print(7 / 2)      # 3.5  (真除法，恆為 float)
print(7 // 2)     # 3    (整數商數除法)
print(7 % 2)      # 1    (取餘數，常判奇偶)
print(2 ** 10)    # 1024 (次方運算)

# ⚠️ Python 3 的 round() 採「四捨六入五成雙」
print(round(2.5)) # 2（靠向最近的偶數 2）
print(round(3.5)) # 4（靠向最近的偶數 4）
```

</div>
<div class="right">

<div class="card">

### ⚠️ 新手兩大算術地雷

1. **`/` 與 `//` 別搞混**：`10 / 2` 得到 `5.0`（浮點數），要整數商請用 `10 // 2`（`5`）。
2. **`round()` 不是小學四捨五入**：遇到 `.5` 時會捨入到**最接近的偶數**（銀行家捨入法），避免大量統計累積偏差。

</div>

</div>
</div>

---

<!-- header: '2.3 算術、字串與邏輯運算' -->

## 字串運算、正負索引與切片 (Slicing)

<div class="split46">
<div class="left">

```python
s = "PYTHON"
print(s[0], s[-1])   # P N
print(s[1:4])        # YTH（含頭不含尾）
print(s[:3])         # PYT
print(s[::-1])       # NOHTYP（字串反轉）

# 串接與重複
print("Hi " + "Python")
print("=" * 10)      # ==========
```

</div>
<div class="right">

![字串正負索引與切片圖解](../../img/ch02/svg/string_slicing.svg)

</div>
</div>

---

<!-- header: '2.3 算術、字串與邏輯運算' -->

## 關係運算與布林邏輯 (`and` / `or` / `not`)

![關係與邏輯運算子圖解](../../img/ch02/svg/logic_gates.svg)

> 💡 Python 支援優雅的**鏈式比較**：`60 <= score <= 100` 等價於 `(score >= 60) and (score <= 100)`！

---

<!-- _class: quiz-slide -->
<!-- header: '2.3 自我測驗' -->

## 自我測驗 2：算術與字串運算結果

> 執行以下程式碼後，畫面會印出什麼結果？ `print(7 // 2, "Hi" * 2)`

- A) `3.5 Hi2`
- B) `3 HiHi`
- C) `3.5 HiHi`
- D) `TypeError`（字串不能乘以整數）

<details>
<summary>💡 點擊展開完整解答與各選項解析</summary>

**正確答案：B**
- **A 解析**：`//` 是整數除法會捨去小數點得到 `3`（不是 `3.5`），且 `"Hi" * 2` 會重複字串而不是把 `2` 拼在後面。
- **B 解析**：完全正確！`7 // 2` 商數為 `3`，`"Hi" * 2` 重複字串兩次為 `"HiHi"`。
- **C 解析**：`7 / 2` 才是 `3.5`；題目用的是雙斜線 `7 // 2`（整數商數除法），結果為整數 `3`。
- **D 解析**：在 Python 中「字串乘以整數」是完全合法的重複運算（會報 `TypeError` 的是字串加上整數 `"Hi" + 2`）。

</details>

---

<!-- _class: quiz-slide -->
<!-- header: '2.3 自我測驗' -->

## 自我測驗 3：邏輯運算子優先權

> 下列布林運算式 `True or False and False` 的運算結果為何？

- A) `False`，因為由左至右依序計算 `(True or False)` 後再 `and False`。
- B) `True`，因為 `and` 優先權高於 `or`，先算 `False and False` 得 `False`，再算 `True or False`。
- C) `SyntaxError`，因為混合使用 `or` 與 `and` 時 Python 強制規定必須加上小括號。
- D) `None`，因為布林運算式沒有指派給任何變數儲存。

<details>
<summary>💡 點擊展開完整解答與各選項解析</summary>

**正確答案：B**
- **A 解析**：邏輯運算子並非單純由左至右；`and` 的優先順序高於 `or`（如同先乘除後加減）。
- **B 解析**：完全正確！優先權順序為 `not > and > or`，因此先算 `False and False` 得到 `False`，再算 `True or False` 得到 `True`。
- **C 解析**：不加括號語法仍然合法，不過實務上加上括號確實能讓可讀性更好。
- **D 解析**：任何布林運算式都會直接求值為 `True` 或 `False`，即使未指派給變數也不會變成 `None`。

</details>

---

<!-- _class: lead -->
<!-- header: '2.4 互動輸出入與檔案讀寫' -->

# 2.4 互動輸出入與檔案讀寫

> 記住鐵律：`input()` 回傳的永遠是字串 `str`，要算數學請先轉型！

---

<!-- header: '2.4 互動輸出入與檔案讀寫' -->

## `input()` 型別轉換與避開 `eval()` 風險

<div class="split55">
<div class="left">

```python
# ⚠️ input() 永遠回傳 str！
raw = input("請輸入單價：")   # 例如 "120"
price = int(raw)             # 明確轉成 int
tax = float(input("稅率："))  # 明確轉成 float

print(f"含稅價：{price * (1 + tax):.1f}")

# ❌ 實務切勿對外部輸入使用 eval(input())
#    惡意輸入可直接執行系統指令！
```

</div>
<div class="right">

<div class="card">

### 🔒 型別轉換最佳實務

- **整數輸入**：一律用 `int(input(...))`。
- **小數輸入**：一律用 `float(input(...))`。
- **安全警告**：雖然 `eval()` 能自動判斷型別，但在真實系統中會造成嚴重的**任意程式碼執行漏洞**，請養成明確轉型的好習慣。

</div>

</div>
</div>

---

<!-- header: '2.4 互動輸出入與檔案讀寫' -->

## `f-string` 格式化排版與逃脫字元

<div class="split46">
<div class="left">

```python
price = 12345.678
print(f"金額：{price:>10,.2f} 元")
# 輸出：金額： 12,345.68 元

# 常見逃脫字元
print("第一行\n第二行")    # \n 換行
print("姓名\t成績")        # \t Tab 對齊
print(r"C:\new\test.txt")  # r"" 原始字串
```

</div>
<div class="right">

![f-string 格式化語法拆解](../../img/ch02/svg/fstring_formatting.svg)

</div>
</div>

---

<!-- header: '2.4 互動輸出入與檔案讀寫' -->

## 安全讀寫文字檔：`with open()`

<div class="split55">
<div class="left">

```python
# 寫入檔案（"w" 覆寫，"a" 附加）
with open("notes.txt", "w", encoding="utf-8") as f:
    f.write("Python 學習筆記\n")
    f.write("Unit 2 完成！\n")

# 讀取檔案（"r" 唯讀）
with open("notes.txt", "r", encoding="utf-8") as f:
    content = f.read()
    print(content)
```

</div>
<div class="right">

<div class="card">

### 🛡️ 為何一定要用 `with open()`？

- **自動關檔**：離開縮排區塊時自動呼叫 `f.close()`，即使中途發生錯誤也不會洩漏檔案資源。
- **必加 `encoding="utf-8"`**：避免在 Windows 系統讀寫繁體中文時出現 `UnicodeDecodeError` 亂碼。

</div>

</div>
</div>

---

<!-- _class: quiz-slide -->
<!-- header: '2.4 自我測驗' -->

## 自我測驗 4：`input()` 與字串相加陷阱

> 執行 `x = input("數字1: ")`（使用者輸入 `10`）與 `y = input("數字2: ")`（使用者輸入 `20`），接著執行 `print(x + y)` 會輸出什麼？

- A) `30`，因為 Python 會自動偵測內容是純數字並進行加法運算。
- B) `"1020"`，因為 `input()` 永遠回傳字串，`+` 會變成字串串接。
- C) `TypeError`，因為兩個輸入值沒有先經過 `str()` 轉換。
- D) `10 20`，因為 `+` 號在 `print()` 裡會自動補上一個空白字元。

<details>
<summary>💡 點擊展開完整解答與各選項解析</summary>

**正確答案：B**
- **A 解析**：Python 不會自動把字串轉成數字相加，必須自己明確呼叫 `int(x) + int(y)` 才會得到 `30`。
- **B 解析**：完全正確！`input()` 回傳值型別永遠是 `str`，因此 `"10" + "20"` 執行字串串接得到 `"1020"`。
- **C 解析**：`x` 與 `y` 本來就已經是 `str`，字串與字串相加完全合法，不會發生 `TypeError`。
- **D 解析**：只有 `print(x, y)` 用逗號分隔參數時才會自動補空白，`x + y` 會緊密串接無空白。

</details>

---

<!-- _class: lead -->
<!-- header: '2.5 程式三大錯誤與註解習慣' -->

# 2.5 程式三大錯誤與註解習慣

> 寫程式一定會遇到 Bug，關鍵是看懂錯誤屬於哪一類、快速定位並修正。

---

<!-- header: '2.5 程式三大錯誤與註解習慣' -->

## 語法錯誤 vs. 執行期錯誤 vs. 邏輯錯誤

![程式三大錯誤類型對照](../../img/ch02/svg/three_bug_types.svg)

> 💡 **好註解原則**：註解要寫「**為什麼這樣做（Why）**」，而不是重複翻譯程式碼表面在幹嘛（What）！

---

<!-- _class: quiz-slide -->
<!-- header: '2.5 自我測驗' -->

## 自我測驗 5：辨識三大程式錯誤

> 小華想算兩科成績平均，寫了 `avg = math_score + eng_score / 2`，程式順利跑完沒有任何紅字報錯，但算出來的平均比預期高很多。這屬於哪一種錯誤？

- A) 語法錯誤（Syntax Error），因為除法符號 `/` 必須寫在括號裡面。
- B) 執行期錯誤（Runtime Error），因為整數除以 2 時會觸發溢位例外。
- C) 邏輯錯誤（Logic Error），因為先乘除後加減導致只有英文分數被除以 2。
- D) 編碼錯誤（Encoding Error），因為變數名稱沒有使用 UTF-8 儲存。

<details>
<summary>💡 點擊展開完整解答與各選項解析</summary>

**正確答案：C**
- **A 解析**：如果是語法錯誤，程式根本無法啟動執行；但題目中程式有順利跑完。
- **B 解析**：執行期錯誤會讓程式中途崩潰並印出紅字 Traceback，此處完全沒報錯且 Python 整數不會溢位。
- **C 解析**：完全正確！沒報錯卻算出錯的結果就是最隱蔽的邏輯錯誤，應加上括號 `(math_score + eng_score) / 2`。
- **D 解析**：變數皆為標準英文 ASCII 字元，與檔案編碼完全無關。

</details>

---

<!-- header: '本單元總結' -->

## Unit 2 重點回顧

<div class="two-columns">
<div class="card">

### 📦 資料與運算核心
- **IPO 架構**：輸入 ➔ 處理 ➔ 輸出，寫程式前先釐清三階段。
- **四大基礎型態**：`int`、`float`、`str`、`bool`（`type()` 隨時檢查）。
- **易錯細節**：`//` 整除、`round()` 偶數捨入、`not > and > or`。

</div>
<div class="card">

### 💬 互動與工程習慣
- **明確轉型**：`input()` 恆為 `str`，用 `int()` / `float()` 取代 `eval()`。
- **專業輸出入**：善用 `f-string` 排版與 `with open(..., encoding="utf-8")`。
- **除錯思維**：分清 Syntax / Runtime / Logic Error，邏輯錯誤最需測試把關。

</div>
</div>

> 👉 下一單元 **Unit 3 流程控制：選擇與迴圈**：讓程式學會做決策（`if-elif-else`）與重複自動化（`for` / `while`）！

<script src="python-slide-enhance.js"></script>
