---
marp: true
theme: python-theme
_class: lead
paginate: true
header: 'Python 程式設計 | Unit 3 流程控制：選擇與迴圈'
footer: '[nlh·teach](https://nlhsueh.github.io/teach/) · [Python 程式設計](../../index.html) <span class="footer-nav-group"><a class="footer-ch-nav" href="ch02s_program.html" title="上一單元：Unit 2 變數、資料型態與輸出入" aria-label="上一單元：Unit 2 變數、資料型態與輸出入">‹</a><a class="footer-ch-nav" href="ch04s_collection.html" title="下一單元：Unit 4 容器資料結構" aria-label="下一單元：Unit 4 容器資料結構">›</a></span>'
---

<!-- _header: '' -->

# Unit 3 流程控制：選擇與迴圈

### 讓程式學會做決策、重複自動化與實戰解題

**薛念林 教授**
逢甲大學 資訊工程學系

---

<!-- _class: outline-slide -->
<!-- header: '本單元重點導讀' -->

## 本單元重點導讀 (Outline)

- [**3.1 分支控制結構**](#4)：`if / elif / else`、條件順序盲點、乾淨程式碼（Guard Clause）、三元運算與 `match-case`。
- [**3.2 迴圈控制結構**](#13)：`while` 條件迴圈、`for ... in`、`range()`、`enumerate()`、巢狀迴圈追蹤。
- [**3.3 迴圈中斷與進階控制**](#21)：`break`、`continue` 與 Python 獨有的 `for-else` 搜尋慣用法。
- [**3.4 經典實戰應用專題**](#25)：韓信點兵、Turtle 幾何螺旋繪圖、猜數字互動遊戲。

> 💡 本單元含 **6 題互動自我測驗**（答錯會針對該選項提示錯因，先不破題！）與 **7 張向量流程圖**。

---

<!-- header: '程式三大控制流' -->

## 所有演算法的三大基本積木

![程式三大控制流](../../img/ch03/svg/three_control_flows.svg)

> 🧠 **結構化程式設計定理**：任何複雜的軟體系統，底層都可以只用「**循序、分支、迴圈**」三種結構組合而成！

---

<!-- _class: lead -->
<!-- header: '3.1 分支控制結構' -->

# 3.1 分支控制結構

> 讓程式根據不同情境走上不同路線：`if`、`elif`、`else` 與 `match-case`

---

<!-- header: '3.1 分支控制結構' -->

## 單向 `if` 與雙向 `if-else`

<div class="split55">
<div class="left">

```python
score = int(input("請輸入成績："))

# 雙向分支：非此即彼
if score >= 60:
    print("恭喜及格！")
    status = "Pass"
else:
    print("再接再厲，準備補考！")
    status = "Fail"

# 簡潔寫法：條件表達式（三元運算子）
badge = "✅ 及格" if score >= 60 else "❌ 不及格"
print(badge)
```

</div>
<div class="right">

<div class="card">

### 🔑 Python 分支語法三大重點

1. **結尾必加冒號 `:`**：`if`、`elif`、`else` 後面都必須有半形冒號。
2. **用 4 格縮排決定區塊範圍**：同一縮排層級才屬於該分支內。
3. **三元運算子**：適合單行簡單賦值，複雜邏輯請改回標準 `if-else`。

</div>

</div>
</div>

---

<!-- header: '3.1 分支控制結構' -->

## 多重分支 `if-elif-else` 與條件順序盲點

![if-elif-else 條件順序陷阱](../../img/ch03/svg/if_elif_else_flow.svg)

---

<!-- header: '3.1 分支控制結構' -->

## 實務陷阱：獨立 `if` vs. 互斥 `elif`

<div class="split55">
<div class="left">

```python
# ❌ 兩個獨立 if：95 分會「同時」印出 A 與 B！
score = 95
if score >= 90:
    print("A")
if score >= 80:
    print("B")

# ✅ 互斥條件必須用 elif：只會進第一個成立的分支
if score >= 90:
    print("A")
elif score >= 80:
    print("B")
```

</div>
<div class="right">

<div class="card">

### 🧭 什麼時候用獨立 `if`？

- **互斥分類**（成績等第、BMI 分級、年齡區間）➔ 一律用 **`if-elif-else`**。
- **可同時成立的多重檢查**（例如：同時檢查「密碼長度 ≥ 8」、「包含數字」、「包含大寫」）➔ 用**多個獨立 `if`**！

</div>

</div>
</div>

---

<!-- header: '3.1 分支控制結構' -->

## 寫出乾淨的條件程式碼：命名與 Guard Clause

<div class="split46">
<div class="left">

```python
# ✅ 用語意清楚的布林變數取代複雜條件
is_vip = member_level >= 3
has_coupon = coupon_code != ""
is_free_ship = (total >= 1000) or is_vip

if is_free_ship:
    shipping_fee = 0
```

- 布林變數慣用以 **`is_` / `has_` / `can_`** 開頭。
- 寫成 `if is_vip:`，不要寫多餘的 `if is_vip == True:`！

</div>
<div class="right">

![巢狀地獄與 Guard Clause 對照](../../img/ch03/svg/clean_condition_guard.svg)

</div>
</div>

---

<!-- header: '3.1 分支控制結構' -->

## Python 3.10+ 現代語法：`match-case` 模式比對

<div class="split55">
<div class="left">

```python
http_status = int(input("HTTP 狀態碼："))

match http_status:
    case 200 | 201:
        print("✅ 請求成功 (OK / Created)")
    case 400:
        print("⚠️ 請求格式錯誤 (Bad Request)")
    case 404:
        print("🔍 找不到資源 (Not Found)")
    case 500 | 502 | 503:
        print("🔥 伺服器內部錯誤")
    case _:
        print(f"其他狀態碼：{http_status}")
```

</div>
<div class="right">

<div class="card">

### ⚡ `match-case` 的優勢

- 比長串 `elif x == ...` 更乾淨直覺。
- 支援 **`|` 合併多值**（如 `200 | 201`）。
- **`case _:`** 是萬用預設分支（相當於 `else`）。
- 不像 C/Java `switch` 會穿透，**不需要寫 `break`**！

</div>

</div>
</div>

---

<!-- header: '3.1 分支控制結構' -->

## Truthy 與 Falsy：哪些值在 `if` 裡會被當成 `False`？

<div class="split55">
<div class="left">

```python
name = input("請輸入姓名：").strip()

# Pythonic 寫法：直接判斷字串是否非空
if not name:
    print("⚠️ 姓名不可為空！")
else:
    print(f"歡迎，{name}！")

# 同樣適用於數值與空容器
cart = []
if not cart:
    print("購物車目前是空的")
```

</div>
<div class="right">

| Falsy（視為 `False`） | Truthy（視為 `True`） |
| :--- | :--- |
| `False`, `None` | `True` |
| `0`, `0.0` | 任何非零數值（含 `-1`） |
| `""`（空字串） | `" "`（含空白的字串也是 `True`！） |
| `[]`, `{}`, `()`, `set()` | 任何非空容器 |

</div>
</div>

---

<!-- _class: quiz-slide -->
<!-- header: '3.1 自我測驗' -->

## 自我測驗 1：條件順序盲點追蹤

> 已知 `score = 92`，執行以下程式後螢幕會印出什麼？
> `if score >= 60: print("C")` / `elif score >= 80: print("B")` / `elif score >= 90: print("A")`

- A) 印出 `A`，因為 Python 會自動挑出最接近 `92` 的條件執行。
- B) 同時印出 `C`、`B`、`A` 三行，因為三個條件全部都成立。
- C) 只印出 `C`，因為第一個 `if score >= 60` 就已成立，後續 `elif` 全部跳過。
- D) 發生 `SyntaxError`，因為 `elif` 條件必須由大到小排列。

<details>
<summary>💡 點擊展開完整解答與各選項解析</summary>

**正確答案：C**
- **A 解析**：Python 不會自動重排條件或找最接近值，而是嚴格由上往下依序檢查。
- **B 解析**：只有寫成三個獨立 `if` 才會印三行；這裡用的是互斥的 `elif`，只要第一個成立就會結束。
- **C 解析**：完全正確！`92 >= 60` 為 `True`，直接印出 `C` 並跳過後面所有 `elif`，這就是經典的「條件順序陷阱」。
- **D 解析**：語法本身完全合法，不會報 `SyntaxError`，但屬於非常危險的「邏輯錯誤」。

</details>

---

<!-- _class: quiz-slide -->
<!-- header: '3.1 自我測驗' -->

## 自我測驗 2：Truthy / Falsy 判斷陷阱

> 執行以下程式碼：`msg = " "`（一個半形空白字元），接著 `if msg: print("有內容")` `else: print("空的")`，請問會印出什麼？

- A) 印出「空的」，因為空白字元在 Python 一律視為空字串 `False`。
- B) 印出「有內容」，因為 `" "` 長度為 1（非空字串），屬於 Truthy。
- C) 印出「空的」，因為 `if msg:` 沒有加上 `== True` 所以永遠不成立。
- D) 引發 `TypeError`，因為字串不能直接放進 `if` 條件判斷。

<details>
<summary>💡 點擊展開完整解答與各選項解析</summary>

**正確答案：B**
- **A 解析**：只有長度為 0 的 `""` 才是 Falsy；`" "` 含有一個空白字元（長度 1），若想過濾純空白須先呼叫 `msg.strip()`。
- **B 解析**：完全正確！任何非空字串都是 Truthy，因此實務上驗證使用者輸入通常會寫 `if not msg.strip():`。
- **C 解析**：Python 的 `if` 會自動將任何物件轉為布林真假值，不需要也不建議寫 `== True`。
- **D 解析**：所有 Python 物件皆具備真假值（Truthiness），直接放進 `if` 完全合法。

</details>

---

<!-- _class: lead -->
<!-- header: '3.2 迴圈控制結構' -->

# 3.2 迴圈控制結構

> 把重複一萬次的工作交給電腦：搞懂 `while`、`for ... in`、`range()` 與巢狀迴圈

---

<!-- header: '3.2 迴圈控制結構' -->

## `for` 迴圈 vs. `while` 迴圈：該用哪一個？

![for 與 while 迴圈選用指南](../../img/ch03/svg/while_vs_for.svg)

---

<!-- header: '3.2 迴圈控制結構' -->

## `while` 迴圈：條件驅動與哨兵值 (Sentinel)

<div class="split55">
<div class="left">

```python
# 範例 1：計數型 while（計算 1 + 2 + ... + 10）
total = 0
i = 1
while i <= 10:
    total += i
    i += 1        # ⚠️ 忘記這行就會變無窮迴圈！
print(f"總和：{total}")

# 範例 2：哨兵值（輸入 -1 才結束加總）
score = int(input("分數 (-1 結束)："))
while score != -1:
    total += score
    score = int(input("分數 (-1 結束)："))
```

</div>
<div class="right">

<div class="card">

### 🛡️ `while` 迴圈三要素檢查表

1. **初始值**：進入迴圈前先給定初始狀態（如 `i = 1`）。
2. **終止條件**：條件成立就繼續跑（如 `i <= 10`）。
3. **狀態推進**：迴圈內必須讓條件朝 `False` 前進（如 `i += 1`），否則將陷入**無窮迴圈**（按 `Ctrl + C` 強制中止）。

</div>

</div>
</div>

---

<!-- header: '3.2 迴圈控制結構' -->

## `for ... in` 走訪序列與 `enumerate()`

<div class="split55">
<div class="left">

```python
# 直接走訪 List 元素
fruits = ["蘋果", "香蕉", "芒果"]
for fruit in fruits:
    print(f"我喜歡吃 {fruit}")

# 直接走訪字串每一個字元
for ch in "Python":
    print(ch, end=" ")   # P y t h o n

# ✅ 同時需要「編號」與「元素」時用 enumerate()
for idx, fruit in enumerate(fruits, start=1):
    print(f"{idx}. {fruit}")
```

</div>
<div class="right">

<div class="card">

### ✨ 為何偏愛 `enumerate()`？

- 初學者常寫 `for i in range(len(fruits)): print(i, fruits[i])`，既冗長又容易索引出錯。
- 用 `enumerate(fruits, start=1)` 一次解包出 `(編號, 值)`，是公認最道地的 **Pythonic** 寫法！

</div>

</div>
</div>

---

<!-- header: '3.2 迴圈控制結構' -->

## `range(start, stop, step)` 精準控管次數

![range 數線與步長圖解](../../img/ch03/svg/range_anatomy.svg)

---

<!-- header: '3.2 迴圈控制結構' -->

## `range()` 常見四種寫法速查

<div class="split55">
<div class="left">

```python
# 1. 單參數：0 到 n-1（共執行 n 次）
for i in range(5):         # 0, 1, 2, 3, 4
    print(i, end=" ")

# 2. 雙參數：start 到 stop-1
for i in range(1, 6):      # 1, 2, 3, 4, 5
    print(i, end=" ")

# 3. 偶數跳步（step = 2）
for i in range(2, 11, 2):  # 2, 4, 6, 8, 10
    print(i, end=" ")

# 4. 倒數計時（step = -1）
for i in range(5, 0, -1):  # 5, 4, 3, 2, 1
    print(i, end=" ")
```

</div>
<div class="right">

<div class="card">

### 💡 記住「半開區間 `[start, stop)`」

- **包含 `start`，不包含 `stop`**。
- 這樣設計的好處：`range(a, b)` 的元素總數剛好就是 **`b - a`**，而且 `range(0, n)` 剛好對齊長度為 `n` 的 List 索引 `0 ~ n-1`！
- 倒數時若忘了寫負步長（例如 `range(5, 0)`），會產生**空序列**（跑 0 次）。

</div>

</div>
</div>

---

<!-- header: '3.2 迴圈控制結構' -->

## 巢狀迴圈 (Nested Loops)：九九乘法表與圖形

<div class="split55">
<div class="left">

```python
# 經典案例 1：九九乘法表（外層跑 1 步，內層跑完整圈）
for i in range(1, 10):
    for j in range(1, 10):
        print(f"{i}x{j}={i*j:2d}", end="  ")
    print()  # 每印完一列換行

# 經典案例 2：直角三角形星號
for row in range(1, 6):
    print("★" * row)
```

</div>
<div class="right">

<div class="card">

### ⏱️ 執行次數與思考方式

- 外層跑 M 次 × 內層跑 N 次 ➔ 總共執行 **`M × N`** 次（九九乘法表共 `9 × 9 = 81` 次）。
- **寫巢狀迴圈的訣竅**：
  1. 先想「**外層**」代表什麼（第幾列 `row`）。
  2. 再想「**內層**」該印幾個（該列的每一欄 `col`）。

</div>

</div>
</div>

---

<!-- _class: quiz-slide -->
<!-- header: '3.2 自我測驗' -->

## 自我測驗 3：`range()` 邊界與倒數參數

> 執行 `list(range(10, 2, -3))` 會得到哪一個串列？

- A) `[10, 7, 4, 1]`
- B) `[10, 7, 4]`
- C) `[10, 7, 4, 2]`
- D) `[]`（空串列）

<details>
<summary>💡 點擊展開完整解答與各選項解析</summary>

**正確答案：B**
- **A 解析**：`4 - 3 = 1` 已經小於終點 `stop=2` 了，倒數時超過終點就必須停止，不會納入 `1`。
- **B 解析**：完全正確！從 `10` 開始每次減 `3`：`10` ➔ `7` ➔ `4`，下一個 `1` 小於 `2` 停止，結果為 `[10, 7, 4]`。
- **C 解析**：`range` 不論正數或倒數皆「不含終點 `stop`」，且 `4 - 3` 也不等於 `2`。
- **D 解析**：因為有明確指定負步長 `-3` 且起點 `10 > 2`，可以順利倒數，不是空串列（若沒寫 `-3` 才會是空的）。

</details>

---

<!-- _class: lead -->
<!-- header: '3.3 迴圈中斷與進階控制' -->

# 3.3 迴圈中斷與進階控制

> 精準控制迴圈生命週期：`break`、`continue` 與 `for-else`

---

<!-- header: '3.3 迴圈中斷與進階控制' -->

## `break` vs. `continue` 視覺化對照

![break 與 continue 流程對照](../../img/ch03/svg/break_vs_continue.svg)

---

<!-- header: '3.3 迴圈中斷與進階控制' -->

## Python 獨有黑魔法：`for-else` 搜尋慣用法

<div class="split55">
<div class="left">

```python
# 檢查 n 是否為質數（無須額外寫 is_prime 旗標！）
n = 29
for d in range(2, int(n ** 0.5) + 1):
    if n % d == 0:
        print(f"{n} 不是質數（可被 {d} 整除）")
        break
else:
    # 只有「完全沒有觸發 break」才執行！
    print(f"✅ {n} 是質數！")
```

</div>
<div class="right">

<div class="card">

### 🔍 怎麼讀懂 `for-else`？

- 把 `else:` 想像成 **「如果整圈都沒 `break`（no-break）」**！
- **搜尋場景超好用**：
  - 找到了 ➔ `break` 跳出（不跑 `else`）。
  - 找遍整個清單都沒找到 ➔ 正常結束迴圈 ➔ 進入 `else:` 印「查無資料」。

</div>

</div>
</div>

---

<!-- _class: quiz-slide -->
<!-- header: '3.3 自我測驗' -->

## 自我測驗 4：`break`、`continue` 與 `for-else` 追蹤

> 執行以下程式後，總共會印出什麼？
> `for i in range(1, 6):` 若 `i == 3: continue`，若 `i == 5: break`，否則 `print(i, end=" ")`

- A) `1 2 3 4`
- B) `1 2 4 5`
- C) `1 2 4`
- D) `1 2`

<details>
<summary>💡 點擊展開完整解答與各選項解析</summary>

**正確答案：C**
- **A 解析**：當 `i == 3` 時觸發了 `continue`，會跳過該輪的 `print(i)`，所以 `3` 不會被印出。
- **B 解析**：當 `i == 5` 時先遇到 `break` 立刻離開迴圈，根本還沒走到 `print(i)`，所以 `5` 不會被印出。
- **C 解析**：完全正確！`1`、`2` 正常印出，`3` 被 `continue` 跳過，`4` 正常印出，`5` 觸發 `break` 結束迴圈，最終輸出 `1 2 4`。
- **D 解析**：`i == 3` 是 `continue`（跳過本輪）而不是 `break`（終止迴圈），所以 `4` 還是會執行並印出。

</details>

---

<!-- _class: lead -->
<!-- header: '3.4 經典實戰應用專題' -->

# 3.4 經典實戰應用專題

> 用剛剛學的選擇與迴圈，一口氣解決三個經典問題！

---

<!-- header: '3.4 經典實戰應用專題' -->

## 實戰 1：韓信點兵（窮舉搜尋 ＋ 條件篩選）

<div class="split55">
<div class="left">

```python
# 韓信點兵：找 1~100 中滿足三組餘數的最小人數
# 三人一數餘 2、五人一數餘 3、七人一數餘 2
for n in range(1, 101):
    if (n % 3 == 2) and (n % 5 == 3) and (n % 7 == 2):
        print(f"🎯 找到最小兵力：{n} 人")
        break
else:
    print("範圍內找不到符合條件的數字")
```

</div>
<div class="right">

<div class="card">

### 🧮 窮舉法 (Brute-Force Search) 思維

- 電腦每秒可跑上百萬次迴圈！
- **解法模板**：「**用 `for` 逐一嘗試候選值 ➔ 用 `if` 檢查所有條件 ➔ 找到立刻 `break`**」。
- 本題執行後瞬間找出答案：**`23` 人**（`23 % 3 == 2`、`23 % 5 == 3`、`23 % 7 == 2`）。

</div>

</div>
</div>

---

<!-- header: '3.4 經典實戰應用專題' -->

## 實戰 2：用 `turtle` 與迴圈畫出幾何與螺旋

<div class="split55">
<div class="left">

```python
import turtle

t = turtle.Turtle()
t.speed(0)
colors = ["#0b3c5d", "#0284c7", "#059669", "#d97706"]

# 用迴圈畫出漸擴彩色螺旋
for step in range(80):
    t.pencolor(colors[step % 4])
    t.forward(step * 3)
    t.right(91)   # 微微偏轉 91 度產生旋渦美感！

turtle.done()
```

</div>
<div class="right">

<div class="card">

### 🐢 幾何迴圈的數學秘密

- 畫**正 N 邊形**：每邊往前走固定距離，右轉 **`360 / N` 度**，重複 `N` 次！
- 把 `90` 度微調成 **`91` 度**、邊長隨 `step` 遞增，短短 5 行迴圈就能畫出驚豔的幾何螺旋。
- `colors[step % 4]` 利用取餘數 `%` 讓 4 種顏色自動循環輪播！

</div>

</div>
</div>

---

<!-- header: '3.4 經典實戰應用專題' -->

## 實戰 3：猜數字互動遊戲（流程架構）

![猜數字遊戲狀態機流程圖](../../img/ch03/svg/guess_number_loop.svg)

---

<!-- header: '3.4 經典實戰應用專題' -->

## 實戰 3：猜數字遊戲完整程式碼（含次數上限）

<div class="split55">
<div class="left">

```python
import random

ans = random.randint(1, 100)
max_tries = 7

for tries in range(1, max_tries + 1):
    guess = int(input(f"第 {tries} 次猜測 (1~100)："))
    if guess == ans:
        print(f"🎉 太強了！第 {tries} 次就猜中 {ans}！")
        break
    elif guess < ans:
        print("📉 太小了，往大一點猜！")
    else:
        print("📈 太大了，往小一點猜！")
else:
    print(f"😢 次數用完！正確答案是 {ans}")
```

</div>
<div class="right">

<div class="card">

### 🎮 為何這裡的 `max_tries = 7` 剛剛好？

- 結合「**二分搜尋法**」思考：每次猜中間值，範圍砍半！
- 2<sup>7</sup> = 128 > 100，代表只要策略正確，**最多 7 次一定必中** 1～100 的任何數字！
- 這段短短 15 行程式，一口氣用上了 **`for`、`if-elif-else`、`break` 與 `for-else`** 四大核心觀念！

</div>

</div>
</div>

---

<!-- _class: quiz-slide -->
<!-- header: '3.4 自我測驗' -->

## 自我測驗 5：巢狀迴圈執行次數追蹤

> 執行以下巢狀迴圈後，變數 `count` 最終的值是多少？
> `count = 0` / `for i in range(4):` / `    for j in range(i): count += 1`

- A) `16`，因為外層 4 次乘以內層 4 次等於 16。
- B) `10`，因為內層分別跑了 1 + 2 + 3 + 4 = 10 次。
- C) `6`，因為 `i` 依序為 0, 1, 2, 3，內層分別跑 0 + 1 + 2 + 3 = 6 次。
- D) `4`，因為內層迴圈與外層共用同一個計數器。

<details>
<summary>💡 點擊展開完整解答與各選項解析</summary>

**正確答案：C**
- **A 解析**：內層是 `range(i)`（隨 `i` 變化）而不是固定的 `range(4)`，所以不是 `4 × 4`。
- **B 解析**：`range(4)` 產生的是 `0, 1, 2, 3`（從 0 開始、不含 4），不是 `1, 2, 3, 4`，因此不是 `1+2+3+4=10`。
- **C 解析**：完全正確！當 `i=0` 跑 0 次、`i=1` 跑 1 次、`i=2` 跑 2 次、`i=3` 跑 3 次，合計 `0 + 1 + 2 + 3 = 6`。
- **D 解析**：外層變數是 `i`、內層變數是 `j`，彼此獨立互不干擾，總次數會累加而非只算外層。

</details>

---

<!-- _class: quiz-slide -->
<!-- header: '3.4 自我測驗' -->

## 自我測驗 6：避免無窮迴圈的關鍵

> 下列哪一段 `while` 迴圈寫法會造成**無窮迴圈（永遠不會停止）**？

- A) `n = 5`；`while n > 0: print(n); n -= 1`
- B) `n = 1`；`while n <= 10: n *= 2`
- C) `n = 10`；`while n > 0: print(n); n += 1`
- D) `while True: break`

<details>
<summary>💡 點擊展開完整解答與各選項解析</summary>

**正確答案：C**
- **A 解析**：`n` 從 5 遞減為 4, 3, 2, 1, 0，當 `n == 0` 時條件 `n > 0` 變為 `False`，會正常結束。
- **B 解析**：`n` 依序變成 1, 2, 4, 8, 16，超過 10 後條件變 `False`，跑 4 輪就正常結束。
- **C 解析**：完全正確！條件是 `n > 0`，但迴圈內卻寫 `n += 1` 讓 `n` 越變越大（10, 11, 12…），永遠大於 0 無法停止！
- **D 解析**：雖然條件寫 `while True`，但迴圈內立刻執行 `break`，只跑 1 次就跳出結束了。

</details>

---

<!-- header: '本單元總結' -->

## Unit 3 重點回顧

<div class="two-columns">
<div class="card">

### 🔀 選擇控制精要
- **互斥用 `elif`、獨立用多 `if`**，且條件必須**由嚴格到寬鬆**排列。
- 善用 **Guard Clause** 消除深層巢狀，布林變數以 `is_` / `has_` 命名。
- Python 3.10+ 可用 **`match-case`** 讓多值比對更優雅。

</div>
<div class="card">

### 🔁 迴圈控制精要
- 已知次數／走訪容器用 **`for`**（搭配 `range` / `enumerate`）；未知次數用 **`while`**。
- 分清 **`break`**（整個跳出）與 **`continue`**（跳過本輪），善用 **`for-else`** 做搜尋。
- 寫 `while` 前務必檢查**終止條件一定會成立**！

</div>
</div>

> 👉 下一單元 **Unit 4 容器資料結構**：學會用 `List`、`Tuple`、`Set`、`Dict` 一次管理成千上萬筆資料！

<script src="python-slide-enhance.js"></script>
