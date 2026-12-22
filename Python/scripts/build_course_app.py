#!/usr/bin/env python3
"""Build Python/data/course_data.js from:
- Python/gPython/youtube_map.json (60 YouTube videos)
- Python/Legacy/Lecture/ch01_intro.md .. ch07_OOP.md (matching lecture content & diagrams)
- Curated unit-level Online Python Labs (runnable in-browser via Pyodide)
"""
import json
import re
from pathlib import Path
import markdown

ROOT = Path("/Users/nick-mini-26/oTeach/Python")
YT_MAP_PATH = ROOT / "gPython" / "youtube_map.json"
LECTURE_DIR = ROOT / "Legacy" / "Lecture"
SRT_DIR = ROOT / "gPython" / "srt"
OUT_PATH = ROOT / "data" / "course_data.js"
SUBS_DIR = ROOT / "data" / "subs"


def parse_srt_ts(ts: str) -> float:
    h, m, rest = ts.strip().split(":")
    s, ms = rest.replace(".", ",").split(",")
    return round(int(h) * 3600 + int(m) * 60 + int(s) + int(ms) / 1000.0, 2)


def parse_srt(srt_path: Path) -> list:
    if not srt_path.exists():
        return []
    blocks = re.split(r"\r?\n\r?\n+", srt_path.read_text(encoding="utf-8").strip())
    cues = []
    for blk in blocks:
        lines = [ln.strip() for ln in blk.splitlines() if ln.strip()]
        if len(lines) < 2:
            continue
        ts_idx = 1 if "-->" in lines[1] else (0 if "-->" in lines[0] else -1)
        if ts_idx < 0:
            continue
        parts = lines[ts_idx].split("-->")
        if len(parts) != 2:
            continue
        try:
            start = parse_srt_ts(parts[0])
            end = parse_srt_ts(parts[1])
        except Exception:
            continue
        text = " ".join(lines[ts_idx + 1:]).strip()
        if text:
            cues.append([start, end, text])
    return cues


def fmt_duration(sec: int) -> str:
    m, s = divmod(int(sec), 60)
    return f"{m:02d}:{s:02d}"


def clean_video_title(raw: str) -> str:
    t = raw.strip()
    t = re.sub(r"^Python與資料科學入門[：:]\s*", "", t)
    return t


def split_md_h2(md_path: Path) -> dict[str, str]:
    """Split a Markdown file by H2 (## ...) headings, ignoring lines inside fenced code blocks."""
    text = md_path.read_text(encoding="utf-8")
    sections = {}
    current_key = "_intro"
    buf = []
    in_code = False

    for line in text.splitlines():
        stripped = line.strip()
        if stripped.startswith("```"):
            in_code = not in_code
        if not in_code and re.match(r"^##\s+", line):
            sections[current_key] = "\n".join(buf).strip()
            heading = re.sub(r"^##\s+", "", line).strip()
            heading_clean = re.sub(r"\*\*", "", heading).strip()
            current_key = heading_clean
            buf = [line]
        else:
            buf.append(line)
    sections[current_key] = "\n".join(buf).strip()
    return sections


def md_to_html(md_text: str) -> str:
    if not md_text.strip():
        return ""
    # Rewrite relative image paths from Legacy/Lecture -> Legacy/img
    fixed = md_text.replace("](../img/", "](Legacy/img/").replace('src="../img/', 'src="Legacy/img/')
    # Strip leading H2 since the workspace header already renders the unit title cleanly
    html = markdown.markdown(
        fixed,
        extensions=["tables", "fenced_code", "sane_lists"],
    )
    return html


def get_sections_html(sections: dict[str, str], prefixes: list[str]) -> str:
    chunks = []
    used = set()
    for pref in prefixes:
        for k, v in sections.items():
            if k in used:
                continue
            if k.startswith(pref) or pref in k:
                chunks.append(md_to_html(v))
                used.add(k)
    return "\n".join(chunks)


def build():
    yt_data = json.loads(YT_MAP_PATH.read_text(encoding="utf-8"))
    by_stem = {Path(v["filename"]).stem: v for v in yt_data["videos"]}

    def vid(stem: str) -> dict:
        v = by_stem[stem]
        return {
            "id": stem,
            "title": clean_video_title(v["original_title"]),
            "youtubeId": v["youtube_id"],
            "duration": v["dur_sec"],
            "durationLabel": fmt_duration(v["dur_sec"]),
        }

    # Parse all 7 legacy lectures
    lec = {
        1: split_md_h2(LECTURE_DIR / "ch01_intro.md"),
        2: split_md_h2(LECTURE_DIR / "ch02_program.md"),
        3: split_md_h2(LECTURE_DIR / "ch03_control.md"),
        4: split_md_h2(LECTURE_DIR / "ch04_collection.md"),
        5: split_md_h2(LECTURE_DIR / "ch05_function.md"),
        6: split_md_h2(LECTURE_DIR / "ch06_pandas.md"),
        7: split_md_h2(LECTURE_DIR / "ch07_OOP.md"),
    }

    chapters = [
        {
            "id": "ch01",
            "num": "Ch 01",
            "shortTitle": "導論與環境",
            "title": "Ch 01：導論、資料科學與 Python 開發環境",
            "desc": "認識資料科學與程式思維、Python 語言特色，以及 IDLE、Google Colab、Anaconda 與 Spyder 開發環境建置。",
            "units": [
                {
                    "id": "u1-0",
                    "code": "1.0",
                    "title": "課程導覽與學習地圖",
                    "summary": "快速掌握本課程目標、學習節奏與第一週重點安排。",
                    "videos": [vid("py0-0-0_course_intro"), vid("py1-0-1_week1_intro")],
                    "lectureHtml": get_sections_html(lec[1], ["1.4 給學習者的建議"]),
                    "lab": {
                        "title": "Lab 1.0：你的第一支 Python 程式",
                        "goal": "修改下方姓名與目標，按下「執行 Python」印出你的開學自我介紹，並確認輸出包含「Python」。",
                        "starterCode": (
                            'name = "學習者"\n'
                            'goal = "用 Python 解決跨領域問題與分析資料"\n'
                            'print(f"哈囉，我是 {name}！")\n'
                            'print(f"本學期目標：{goal}")\n'
                        ),
                        "expectedContains": ["Python"],
                        "hint": "直接按下「▶ 執行 Python」，確認輸出訊息包含 Python 字樣即可通關！",
                    },
                },
                {
                    "id": "u1-1",
                    "code": "1.1",
                    "title": "程式思維與資料科學簡介",
                    "summary": "理解運算思維四大基石，以及 AI 時代為何更需要程式能力。",
                    "videos": [vid("py1-1-1_data_science")],
                    "lectureHtml": get_sections_html(lec[1], ["1.1 程式語言"]),
                    "lab": {
                        "title": "Lab 1.1：用運算思維拆解生活算式",
                        "goal": "計算三筆咖啡消費的總額與平均金額，印出平均值（應為 120.0）。",
                        "starterCode": (
                            "prices = [95, 125, 140]\n"
                            "total = sum(prices)\n"
                            "avg = total / len(prices)\n"
                            'print("總金額:", total)\n'
                            'print("平均金額:", avg)\n'
                        ),
                        "expectedContains": ["120.0"],
                        "hint": "觀察 sum() 與 len() 如何把「計算平均」拆解為清楚步驟。",
                    },
                },
                {
                    "id": "u1-2",
                    "code": "1.2",
                    "title": "Python 基本介紹與 Zen 哲學",
                    "summary": "認識 Python 的簡潔語法、跨領域生態系與《Python 之禪》。",
                    "videos": [vid("py1-2-1_python_intro")],
                    "lectureHtml": get_sections_html(lec[1], ["1.2 Python 程式設計入門"]),
                    "lab": {
                        "title": "Lab 1.2：探索 Python 之禪 (import this)",
                        "goal": "執行 import this 查看 Python 設計哲學，並印出 Python 的版本資訊。",
                        "starterCode": (
                            "import sys\n"
                            "import this\n\n"
                            'print("\\n--- 環境資訊 ---")\n'
                            'print("Python 版本:", sys.version.split()[0])\n'
                        ),
                        "expectedContains": ["Beautiful is better than ugly", "Python 版本"],
                        "hint": "import this 是 Python 內建的彩蛋模組，會印出 19 條設計哲學。",
                    },
                },
                {
                    "id": "u1-3",
                    "code": "1.3",
                    "title": "基本工具、IDLE 與 Google Colab",
                    "summary": "比較地端 IDLE 與雲端免安裝 Google Colab 的操作方式。",
                    "videos": [
                        vid("py1-3-1_basic_tools"),
                        vid("py1-3-2_idle"),
                        vid("py1-3-3_google_colab"),
                    ],
                    "lectureHtml": get_sections_html(lec[1], ["1.3 開發環境的選擇與安裝"]),
                    "lab": {
                        "title": "Lab 1.3：REPL 互動式計算演練",
                        "goal": "練習在 Python 中進行基本運算，計算 2 的 10 次方（1024）並印出結果。",
                        "starterCode": (
                            "# 計算 2 的 10 次方並印出\n"
                            "result = 2 ** 10\n"
                            'print("2^10 =", result)\n'
                        ),
                        "expectedContains": ["1024"],
                        "hint": "在 Python 中，次方運算子是 **（兩個星號）。",
                    },
                },
                {
                    "id": "u1-4",
                    "code": "1.4",
                    "title": "Anaconda、Spyder 與線上學習資源",
                    "summary": "認識資料科學套裝環境 Anaconda 與整合開發介面 Spyder。",
                    "videos": [vid("py1-4-1_anaconda"), vid("py1-4-2_spyder")],
                    "lectureHtml": get_sections_html(lec[1], ["1.5 善用線上資源"]),
                    "lab": {
                        "title": "Lab 1.4：檢查標準函式庫模組",
                        "goal": "使用內建的 math 模組計算半徑為 5 的圓面積（保留 2 位小數，應為 78.54）。",
                        "starterCode": (
                            "import math\n\n"
                            "r = 5\n"
                            "area = math.pi * (r ** 2)\n"
                            'print(f"半徑 {r} 的圓面積為 {area:.2f}")\n'
                        ),
                        "expectedContains": ["78.54"],
                        "hint": "math.pi 提供高精度的圓周率常數。",
                    },
                },
            ],
        },
        {
            "id": "ch02",
            "num": "Ch 02",
            "shortTitle": "變數與運算",
            "title": "Ch 02：程式架構、變數型態、運算與輸入輸出",
            "desc": "建立 IPO 程式架構觀念，熟練變數命名、資料型態轉換、算術與字串運算、格式化輸出與除錯基礎。",
            "units": [
                {
                    "id": "u2-1",
                    "code": "2.1",
                    "title": "第二週導覽與程式基本結構 (IPO)",
                    "summary": "了解 Input → Process → Output 三步驟如何構成每支程式。",
                    "videos": [vid("py2-0-1_week2_intro"), vid("py2-1-1_program_structure")],
                    "lectureHtml": get_sections_html(lec[2], ["2.1 程式的基本架構"]),
                    "lab": {
                        "title": "Lab 2.1：攝氏轉華氏溫度轉換器 (IPO)",
                        "goal": "依照 IPO 架構，將攝氏 25 度轉換為華氏溫度（F = C * 9/5 + 32），印出 77.0。",
                        "starterCode": (
                            "# Input\n"
                            "celsius = 25\n\n"
                            "# Process\n"
                            "fahrenheit = celsius * 9 / 5 + 32\n\n"
                            "# Output\n"
                            'print(f"攝氏 {celsius}°C = 華氏 {fahrenheit}°F")\n'
                        ),
                        "expectedContains": ["77.0"],
                        "hint": "試著改變 celsius 的數值看看輸出如何變化，再改回 25 驗證通關。",
                    },
                },
                {
                    "id": "u2-2",
                    "code": "2.2",
                    "title": "變數與資料型態",
                    "summary": "掌握 int、float、str、bool 四大基本型態與型態轉換規則。",
                    "videos": [vid("py2-2-1_variables")],
                    "lectureHtml": get_sections_html(lec[2], ["2.2 變數"]),
                    "lab": {
                        "title": "Lab 2.2：修正字串相加的型態陷阱",
                        "goal": "把字串 '85' 與 '95' 轉為整數後計算總分，讓程式正確印出 180。",
                        "starterCode": (
                            'score1 = "85"\n'
                            'score2 = "95"\n'
                            "# TODO: 將 score1 與 score2 轉為 int 再相加\n"
                            "total = int(score1) + int(score2)\n"
                            'print("總分 =", total)\n'
                        ),
                        "expectedContains": ["180"],
                        "hint": "若不加 int()，'85' + '95' 會變成字串串接 '8595'。",
                    },
                },
                {
                    "id": "u2-3",
                    "code": "2.3",
                    "title": "基本算術與字串運算",
                    "summary": "熟悉整除 //、取餘數 %、次方 ** 與常用字串切片操作。",
                    "videos": [vid("py2-3-1_basic_operators")],
                    "lectureHtml": get_sections_html(lec[2], ["2.3 基本運算"]),
                    "lab": {
                        "title": "Lab 2.3：秒數換算幾分幾秒",
                        "goal": "利用 // 與 % 將 205 秒換算為「3 分 25 秒」。",
                        "starterCode": (
                            "total_sec = 205\n"
                            "minutes = total_sec // 60\n"
                            "seconds = total_sec % 60\n"
                            'print(f"{total_sec} 秒 = {minutes} 分 {seconds} 秒")\n'
                        ),
                        "expectedContains": ["3 分 25 秒"],
                        "hint": "也可以使用內建函式 divmod(205, 60) 一次取得商與餘數。",
                    },
                },
                {
                    "id": "u2-4",
                    "code": "2.4",
                    "title": "輸入、格式化輸出 (f-string)",
                    "summary": "學習 f-string 小數位數控制、對齊排版與基本輸入處理。",
                    "videos": [vid("py2-4-1_input_output")],
                    "lectureHtml": get_sections_html(lec[2], ["2.4 輸入與輸出"]),
                    "lab": {
                        "title": "Lab 2.4：BMI 計算與格式化報表",
                        "goal": "計算身高 1.75 公尺、體重 68 公斤的 BMI，使用 f-string 顯示小數點後 2 位（22.20）。",
                        "starterCode": (
                            "height = 1.75\n"
                            "weight = 68\n"
                            "bmi = weight / (height ** 2)\n"
                            'print(f"身高 {height}m, 體重 {weight}kg -> BMI = {bmi:.2f}")\n'
                        ),
                        "expectedContains": ["22.20"],
                        "hint": ":.2f 會將浮點數格式化為固定兩位小數。",
                    },
                },
                {
                    "id": "u2-5",
                    "code": "2.5",
                    "title": "認識程式錯誤與除錯",
                    "summary": "區分語法錯誤 (SyntaxError)、執行期錯誤 (Runtime) 與邏輯錯誤。",
                    "videos": [vid("py2-5-1_program_errors")],
                    "lectureHtml": get_sections_html(lec[2], ["2.5 程式錯誤"]),
                    "lab": {
                        "title": "Lab 2.5：抓出邏輯錯誤 (Logic Error)",
                        "goal": "下方計算「三科平均」的程式碼有運算優先順序 Bug，請加上括號修正，使其印出 80.0。",
                        "starterCode": (
                            "a, b, c = 70, 80, 90\n"
                            "# 修正這行的邏輯錯誤（提示：先乘除後加減）\n"
                            "avg = (a + b + c) / 3\n"
                            'print("平均分數:", avg)\n'
                        ),
                        "expectedContains": ["80.0"],
                        "hint": "沒有括號時 a + b + c / 3 會先算 c / 3，導致答案錯誤。",
                    },
                },
                {
                    "id": "u2-6",
                    "code": "2.6",
                    "title": "程式註解與綜合練習",
                    "summary": "養成良好註解習慣，讓程式在半年後仍能一眼讀懂。",
                    "videos": [vid("py2-6-1_comments")],
                    "lectureHtml": get_sections_html(lec[2], ["2.6 程式的註解", "2.7 程式練習"]),
                    "lab": {
                        "title": "Lab 2.6：撰寫清晰註解的折扣計算器",
                        "goal": "計算原價 1200 元打 85 折後的金額（1020.0），並為關鍵步驟加上註解。",
                        "starterCode": (
                            "# 定義商品原價與折扣率\n"
                            "price = 1200\n"
                            "discount = 0.85  # 85 折\n\n"
                            "# 計算折後金額\n"
                            "final_price = price * discount\n"
                            'print(f"折後金額：{final_price:.1f} 元")\n'
                        ),
                        "expectedContains": ["1020.0"],
                        "hint": "好的註解說明「為什麼」，而不只是重複翻譯語法。",
                    },
                },
            ],
        },
        {
            "id": "ch03",
            "num": "Ch 03",
            "shortTitle": "流程控制",
            "title": "Ch 03：流程控制 — 分支條件、迴圈與邏輯實戰",
            "desc": "學會用 if/elif/else 做決策、用 while 與 for range 處理重複任務，並挑戰韓信點兵、繪圖與猜數字遊戲。",
            "units": [
                {
                    "id": "u3-1",
                    "code": "3.1",
                    "title": "第三週導覽與分支判斷 (if / elif / else)",
                    "summary": "建立條件判斷邏輯，避開常見的條件重疊與縮排盲點。",
                    "videos": [vid("py3-0-1_week3_intro"), vid("py3-1-1_if_else_elif")],
                    "lectureHtml": get_sections_html(lec[3], ["3.1 分支"]),
                    "lab": {
                        "title": "Lab 3.1：成績等第判斷器",
                        "goal": "依分數判定等第（>=90 為 A, >=80 為 B, >=70 為 C, 其餘 D），測試 86 分應印出 B。",
                        "starterCode": (
                            "score = 86\n"
                            "if score >= 90:\n"
                            '    grade = "A"\n'
                            "elif score >= 80:\n"
                            '    grade = "B"\n'
                            "elif score >= 70:\n"
                            '    grade = "C"\n'
                            "else:\n"
                            '    grade = "D"\n'
                            'print(f"分數 {score} -> 等第 {grade}")\n'
                        ),
                        "expectedContains": ["等第 B"],
                        "hint": "注意 elif 的判斷順序需由高分往低分檢查。",
                    },
                },
                {
                    "id": "u3-2",
                    "code": "3.2",
                    "title": "迴圈控制：while、for、range 與 break/continue",
                    "summary": "完整掌握四支迴圈核心教學影片，靈活控制重複次數與提早跳出。",
                    "videos": [
                        vid("py3-2-1_while_loop"),
                        vid("py3-2-2_for_loop"),
                        vid("py3-2-3_for_range"),
                        vid("py3-2-4_break_continue"),
                    ],
                    "lectureHtml": get_sections_html(lec[3], ["3.2 迴圈"]),
                    "lab": {
                        "title": "Lab 3.2：計算 1 到 100 的偶數總和",
                        "goal": "使用 for 與 range 計算 1 到 100 之間所有偶數的總和（應為 2550）。",
                        "starterCode": (
                            "total = 0\n"
                            "for n in range(2, 101, 2):\n"
                            "    total += n\n"
                            'print("1~100 偶數總和 =", total)\n'
                        ),
                        "expectedContains": ["2550"],
                        "hint": "range(2, 101, 2) 會從 2 開始每次加 2，直到 100。",
                    },
                },
                {
                    "id": "u3-3",
                    "code": "3.3",
                    "title": "邏輯運算實戰：韓信點兵、繪圖與猜數字",
                    "summary": "將條件判斷與迴圈結合，解決經典演算法與遊戲開發題目。",
                    "videos": [
                        vid("py3-3-1_hanxin"),
                        vid("py3-3-2_turtle_draw"),
                        vid("py3-3-3_guess_number"),
                    ],
                    "lectureHtml": get_sections_html(lec[3], ["3.3 應用", "自我測驗"]),
                    "lab": {
                        "title": "Lab 3.3：韓信點兵求解器",
                        "goal": "找出 1~100 中「3 個一數餘 2、5 個一數餘 3、7 個一數餘 2」的最小正整數（應為 23）。",
                        "starterCode": (
                            "for n in range(1, 101):\n"
                            "    if n % 3 == 2 and n % 5 == 3 and n % 7 == 2:\n"
                            '        print("找到答案：", n)\n'
                            "        break\n"
                        ),
                        "expectedContains": ["23"],
                        "hint": "找到第一個符合條件的數字後，用 break 立即結束迴圈！",
                    },
                },
            ],
        },
        {
            "id": "ch04",
            "num": "Ch 04",
            "shortTitle": "集合物件",
            "title": "Ch 04：集合物件 — List、Tuple、Set、Dict 與開放資料",
            "desc": "深入 Python 四大核心容器型態，掌握切片、排序、字典查詢，並實戰台中 iBike 開放資料處理。",
            "units": [
                {
                    "id": "u4-1",
                    "code": "4.1",
                    "title": "第四週導覽與 List 串列（查詢、切片、氣泡排序）",
                    "summary": "從建立串列、增刪改查到實作經典氣泡排序演算法。",
                    "videos": [
                        vid("py4-0-1_week4_intro"),
                        vid("py4-1-1_list_intro"),
                        vid("py4-1-2_list_query"),
                        vid("py4-1-3_bubble_sort"),
                    ],
                    "lectureHtml": get_sections_html(lec[4], ["List 集合物件", "List 與迴圈", "List 應用"]),
                    "lab": {
                        "title": "Lab 4.1：List 切片與列表推導式",
                        "goal": "從分數清單篩選出及格（>= 60）的分數並由高到低排序，印出 [95, 88, 72, 60]。",
                        "starterCode": (
                            "scores = [45, 88, 60, 52, 95, 72]\n"
                            "passed = sorted([s for s in scores if s >= 60], reverse=True)\n"
                            'print("及格名單（高到低）:", passed)\n'
                        ),
                        "expectedContains": ["[95, 88, 72, 60]"],
                        "hint": "sorted(..., reverse=True) 會回傳由大到小排列的新串列。",
                    },
                },
                {
                    "id": "u4-2",
                    "code": "4.2",
                    "title": "Tuple 元組與 Set 集合",
                    "summary": "認識不可變的 Tuple 與不重複、支援交集/聯集的 Set。",
                    "videos": [vid("py4-2-1_tuple"), vid("py4-3-1_set")],
                    "lectureHtml": get_sections_html(lec[4], ["Tuple集合物件", "Set 集合物件"]),
                    "lab": {
                        "title": "Lab 4.2：用 Set 找出兩門課的共同修課學生",
                        "goal": "利用集合交集運算（&）找出同時修習 Python 與統計學的同學。",
                        "starterCode": (
                            'py_class = {"Alice", "Bob", "Carol", "David"}\n'
                            'stat_class = {"Bob", "David", "Eve"}\n'
                            "both = sorted(py_class & stat_class)\n"
                            'print("兩門課都修:", both)\n'
                        ),
                        "expectedContains": ["['Bob', 'David']"],
                        "hint": "集合的交集運算子是 &，聯集是 |，差集是 -。",
                    },
                },
                {
                    "id": "u4-3",
                    "code": "4.3",
                    "title": "Dictionary 字典與 iBike 開放資料實戰",
                    "summary": "掌握鍵值對 (Key-Value) 快速查詢，並解析真實 JSON 開放資料結構。",
                    "videos": [vid("py4-4-1_dictionary"), vid("py4-5-1_ibike_data")],
                    "lectureHtml": get_sections_html(lec[4], ["Dict集合物件", "應用 (台中 iBike)"]),
                    "lab": {
                        "title": "Lab 4.3：模擬 iBike 站點查詢",
                        "goal": "從模擬的 iBike 站點資料清單中，找出可借車輛 (bikes) 最多的站點名稱。",
                        "starterCode": (
                            "stations = [\n"
                            '    {"name": "逢甲大學", "bikes": 12, "spaces": 8},\n'
                            '    {"name": "台中火車站", "bikes": 28, "spaces": 12},\n'
                            '    {"name": "秋紅谷", "bikes": 19, "spaces": 6},\n'
                            "]\n"
                            'best = max(stations, key=lambda s: s["bikes"])\n'
                            'print(f"最多可借站點：{best[\'name\']}（{best[\'bikes\']} 輛）")\n'
                        ),
                        "expectedContains": ["台中火車站", "28"],
                        "hint": "結合 dict 欄位存取與 max(..., key=...) 可一行找到最大值紀錄。",
                    },
                },
            ],
        },
        {
            "id": "ch05",
            "num": "Ch 05",
            "shortTitle": "函式與例外",
            "title": "Ch 05：模組化設計、函式、Lambda、例外與實戰應用",
            "desc": "學會拆解函式、理解參數傳遞與可變物件、運用 Lambda 與 try/except 例外處理，並完成多項專題實作。",
            "units": [
                {
                    "id": "u5-1",
                    "code": "5.1",
                    "title": "第五週導覽、模組化設計與函式宣告",
                    "summary": "學習如何定義函式 (def)、設計回傳值並提升程式重用性。",
                    "videos": [vid("py5-0-1_week5_intro"), vid("py5-1-1_functions")],
                    "lectureHtml": get_sections_html(lec[5], ["模組化設計"]),
                    "lab": {
                        "title": "Lab 5.1：撰寫質數檢查函式 is_prime(n)",
                        "goal": "完成 is_prime(n) 函式，並印出 1~30 之間所有的質數。",
                        "starterCode": (
                            "def is_prime(n):\n"
                            "    if n < 2:\n"
                            "        return False\n"
                            "    for i in range(2, int(n ** 0.5) + 1):\n"
                            "        if n % i == 0:\n"
                            "            return False\n"
                            "    return True\n\n"
                            "primes = [x for x in range(1, 31) if is_prime(x)]\n"
                            'print("1~30 質數:", primes)\n'
                        ),
                        "expectedContains": ["[2, 3, 5, 7, 11, 13, 17, 19, 23, 29]"],
                        "hint": "只需要檢查到 √n 就能判斷是否為質數，大幅提升效率！",
                    },
                },
                {
                    "id": "u5-2",
                    "code": "5.2",
                    "title": "參數傳遞與 Lambda 匿名函式",
                    "summary": "區分不可變 vs. 可變物件的傳遞差異，並靈活運用 Lambda 排序。",
                    "videos": [vid("py5-2-1_parameters"), vid("py5-3-1_lambda")],
                    "lectureHtml": get_sections_html(lec[5], ["進階參數的傳遞", "Lambda 函式"]),
                    "lab": {
                        "title": "Lab 5.2：用 Lambda 對商品依價格排序",
                        "goal": "使用 sorted() 搭配 lambda 依商品價格由低到高排序並印出最便宜商品。",
                        "starterCode": (
                            "items = [('鍵盤', 1200), ('滑鼠', 590), ('螢幕', 4500), ('耳機', 890)]\n"
                            "ranked = sorted(items, key=lambda x: x[1])\n"
                            'print("排序結果:", ranked)\n'
                            'print("最便宜:", ranked[0][0])\n'
                        ),
                        "expectedContains": ["最便宜: 滑鼠"],
                        "hint": "lambda x: x[1] 代表以每個 tuple 的第 2 個元素（價格）作為排序依據。",
                    },
                },
                {
                    "id": "u5-3",
                    "code": "5.3",
                    "title": "例外處理 (try / except)",
                    "summary": "優雅捕捉除零錯誤與型態轉換失敗，讓程式不輕易當機。",
                    "videos": [vid("py5-4-1_exceptions")],
                    "lectureHtml": get_sections_html(lec[5], ["例外"]),
                    "lab": {
                        "title": "Lab 5.3：安全除法函式 safe_divide",
                        "goal": "用 try/except 處理除以 0 的情況，使 safe_divide(10, 0) 回傳 None 而不當機。",
                        "starterCode": (
                            "def safe_divide(a, b):\n"
                            "    try:\n"
                            "        return a / b\n"
                            "    except ZeroDivisionError:\n"
                            '        print("警告：除數不可為 0")\n'
                            "        return None\n\n"
                            'print("10 / 2 =", safe_divide(10, 2))\n'
                            'print("10 / 0 =", safe_divide(10, 0))\n'
                        ),
                        "expectedContains": ["5.0", "None"],
                        "hint": "精準捕捉 ZeroDivisionError 比裸寫 except 更安全。",
                    },
                },
                {
                    "id": "u5-4",
                    "code": "5.4",
                    "title": "函式與套件實戰（河內塔、井字遊戲、股價與電影推薦）",
                    "summary": "透過遞迴、遊戲狀態設計與外部套件整合，體驗模組化威力。",
                    "videos": [
                        vid("py5-5-1_hanoi"),
                        vid("py5-5-2_tic_tac_toe"),
                        vid("py5-6-1_video_download"),
                        vid("py5-6-2_tw_stock"),
                        vid("py5-6-3_line_stock"),
                        vid("py5-7-1_movie_rec"),
                    ],
                    "lectureHtml": get_sections_html(lec[5], ["套件", "應用", "套件應用"]),
                    "lab": {
                        "title": "Lab 5.4：遞迴實戰 — 河內塔步數追蹤",
                        "goal": "執行 3 層河內塔遞迴程式，觀察共需 7 步完成移動。",
                        "starterCode": (
                            "steps = []\n"
                            "def hanoi(n, src, aux, dst):\n"
                            "    if n == 1:\n"
                            '        steps.append(f"{src} -> {dst}")\n'
                            "        return\n"
                            "    hanoi(n - 1, src, dst, aux)\n"
                            '    steps.append(f"{src} -> {dst}")\n'
                            "    hanoi(n - 1, aux, src, dst)\n\n"
                            'hanoi(3, "A", "B", "C")\n'
                            "for i, s in enumerate(steps, 1):\n"
                            '    print(f"Step {i}: {s}")\n'
                            'print("總步數:", len(steps))\n'
                        ),
                        "expectedContains": ["總步數: 7"],
                        "hint": "n 層河內塔的最少步數公式為 2^n - 1。",
                    },
                },
            ],
        },
        {
            "id": "ch06",
            "num": "Ch 06",
            "shortTitle": "Pandas 資料分析",
            "title": "Ch 06：Pandas 資料處理、清理、視覺化與開放資料分析",
            "desc": "跨入資料科學核心工具 Pandas，從 DataFrame 篩選排序、遺失值處理與表格合併，到 YouBike 與大專學生資料分析。",
            "units": [
                {
                    "id": "u6-1",
                    "code": "6.1",
                    "title": "第六週導覽與 Pandas 基礎實作",
                    "summary": "認識 Series 與 DataFrame，掌握資料查詢、過濾與排序。",
                    "videos": [
                        vid("py6-0-1_week6_intro"),
                        vid("py6-1-1_pandas_intro"),
                        vid("py6-1-2_pandas_lab"),
                    ],
                    "lectureHtml": get_sections_html(lec[6], ["基礎 Pandas 介紹"]),
                    "lab": {
                        "title": "Lab 6.1：DataFrame 建立與條件過濾",
                        "goal": "建立水果銷售資料表（支援 Pyodide 載入 pandas），篩選出單價 >= 50 的品項。",
                        "packages": ["pandas"],
                        "starterCode": (
                            "import pandas as pd\n\n"
                            "df = pd.DataFrame({\n"
                            '    "水果": ["蘋果", "香蕉", "芒果", "芭樂"],\n'
                            '    "單價": [55, 30, 80, 45],\n'
                            '    "銷量": [120, 200, 95, 150]\n'
                            "})\n"
                            'df["營收"] = df["單價"] * df["銷量"]\n'
                            'print(df[df["單價"] >= 50])\n'
                        ),
                        "expectedContains": ["蘋果", "芒果"],
                        "hint": "首次執行含 pandas 的 Lab 時，瀏覽器會自動下載載入 pandas（約需數秒）。",
                    },
                },
                {
                    "id": "u6-2",
                    "code": "6.2",
                    "title": "遺失資料處理與資料表合併",
                    "summary": "學會 dropna()、fillna() 清理缺值，以及 merge() / concat() 合併多張表。",
                    "videos": [vid("py6-2-1_missing_data"), vid("py6-2-2_merge_tables")],
                    "lectureHtml": get_sections_html(lec[6], ["進階 Pandas 資料處理"]),
                    "lab": {
                        "title": "Lab 6.2：以平均數填補缺值 (fillna)",
                        "goal": "使用 fillna() 將缺漏成績補上該欄平均數（80.0），確認無缺值後輸出。",
                        "packages": ["pandas"],
                        "starterCode": (
                            "import pandas as pd\n\n"
                            "df = pd.DataFrame({\n"
                            '    "姓名": ["小華", "小明", "小美", "小強"],\n'
                            '    "分數": [70, None, 90, 80]\n'
                            "})\n"
                            'mean_score = df["分數"].mean()\n'
                            'df["分數"] = df["分數"].fillna(mean_score)\n'
                            "print(df)\n"
                            'print("剩餘缺值數:", df["分數"].isna().sum())\n'
                        ),
                        "expectedContains": ["80.0", "剩餘缺值數: 0"],
                        "hint": "df['分數'].mean() 會自動忽略 NaN 計算平均。",
                    },
                },
                {
                    "id": "u6-3",
                    "code": "6.3",
                    "title": "圖表繪製與開放資料分析實戰 (YouBike & 大專學生)",
                    "summary": "將資料轉為洞察，實戰新北 YouBike 與教育部大專院校統計資料。",
                    "videos": [
                        vid("py6-3-1_plotting"),
                        vid("py6-4-1_youbike_part1"),
                        vid("py6-4-2_youbike_part2"),
                        vid("py6-4-3_college_part1"),
                        vid("py6-4-4_college_part2"),
                    ],
                    "lectureHtml": get_sections_html(lec[6], ["圖表繪製", "應用"]),
                    "lab": {
                        "title": "Lab 6.3：分組彙總統計 (groupby)",
                        "goal": "依行政區分組計算 YouBike 總可借車輛數，印出各區加總結果。",
                        "packages": ["pandas"],
                        "starterCode": (
                            "import pandas as pd\n\n"
                            "df = pd.DataFrame({\n"
                            '    "行政區": ["西屯區", "北區", "西屯區", "南區", "北區"],\n'
                            '    "可借車輛": [18, 12, 24, 15, 20]\n'
                            "})\n"
                            'summary = df.groupby("行政區")["可借車輛"].sum().sort_values(ascending=False)\n'
                            "print(summary)\n"
                        ),
                        "expectedContains": ["西屯區", "42"],
                        "hint": "groupby() 是資料分析中最常用的分組統計工具。",
                    },
                },
            ],
        },
        {
            "id": "ch07",
            "num": "Ch 07",
            "shortTitle": "物件導向 OOP",
            "title": "Ch 07：物件導向程式設計 (OOP) — 類別、封裝與繼承",
            "desc": "建立類別與物件思維，掌握私有屬性、@property 特性、類別變數、特殊方法與繼承多型。",
            "units": [
                {
                    "id": "u7-1",
                    "code": "7.1",
                    "title": "類別觀念、私有屬性、@property 與類別變數",
                    "summary": "學習如何封裝資料與行為，用 @property 保護屬性不被亂改。",
                    "videos": [
                        vid("py7-1-1_oop_concepts"),
                        vid("py7-1-2_private_attr"),
                        vid("py7-1-3_property"),
                        vid("py7-1-4_class_var"),
                    ],
                    "lectureHtml": get_sections_html(lec[7], ["類別", "屬性"]),
                    "lab": {
                        "title": "Lab 7.1：設計銀行帳戶類別 (封裝與驗證)",
                        "goal": "建立 BankAccount 類別，實作 deposit() 與 withdraw()，存入 500 再提領 200 後餘額應為 1300。",
                        "starterCode": (
                            "class BankAccount:\n"
                            "    def __init__(self, owner, balance=0):\n"
                            "        self.owner = owner\n"
                            "        self.__balance = balance\n\n"
                            "    @property\n"
                            "    def balance(self):\n"
                            "        return self.__balance\n\n"
                            "    def deposit(self, amount):\n"
                            "        if amount > 0:\n"
                            "            self.__balance += amount\n\n"
                            "    def withdraw(self, amount):\n"
                            "        if 0 < amount <= self.__balance:\n"
                            "            self.__balance -= amount\n\n"
                            'acc = BankAccount("Nick", 1000)\n'
                            "acc.deposit(500)\n"
                            "acc.withdraw(200)\n"
                            'print(f"{acc.owner} 目前餘額：{acc.balance}")\n'
                        ),
                        "expectedContains": ["1300"],
                        "hint": "使用雙底線 __balance 搭配 @property 可以防止外部直接把餘額改為負數。",
                    },
                },
                {
                    "id": "u7-2",
                    "code": "7.2",
                    "title": "特殊方法 (Dunder Methods) 與繼承",
                    "summary": "認識 __str__、__add__ 等魔術方法，以及類別繼承與方法覆寫。",
                    "videos": [vid("py7-2-1_dunder_methods"), vid("py7-2-2_inheritance")],
                    "lectureHtml": get_sections_html(lec[7], ["方法", "繼承"]),
                    "lab": {
                        "title": "Lab 7.2：繼承與 __str__ 客製化輸出",
                        "goal": "建立 Animal 父類別與 Dog 子類別並覆寫 speak()，執行後印出「旺財說：汪汪！」。",
                        "starterCode": (
                            "class Animal:\n"
                            "    def __init__(self, name):\n"
                            "        self.name = name\n"
                            "    def speak(self):\n"
                            '        return "..."\n'
                            "    def __str__(self):\n"
                            '        return f"{self.name}說：{self.speak()}"\n\n'
                            "class Dog(Animal):\n"
                            "    def speak(self):\n"
                            '        return "汪汪！"\n\n'
                            'pet = Dog("旺財")\n'
                            "print(pet)\n"
                        ),
                        "expectedContains": ["旺財說：汪汪！"],
                        "hint": "子類別 Dog 覆寫了 speak()，而 print(pet) 會自動呼叫繼承來的 __str__()。",
                    },
                },
            ],
        },
    ]

    total_videos = sum(len(u["videos"]) for c in chapters for u in c["units"])
    total_units = sum(len(c["units"]) for c in chapters)

    payload = {
        "courseTitle": "Python 與資料科學入門",
        "courseSubtitle": "影音 × 講義 × 線上 Python Lab 互動學習平台",
        "playlistUrl": yt_data["playlist_url"],
        "totalChapters": len(chapters),
        "totalUnits": total_units,
        "totalVideos": total_videos,
        "chapters": chapters,
    }

    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    OUT_PATH.write_text(
        "// Auto-generated by Python/scripts/build_course_app.py\n"
        "window.PYTHON_COURSE_DATA = "
        + json.dumps(payload, ensure_ascii=False, indent=2)
        + ";\n",
        encoding="utf-8",
    )

    # Export per-chapter compact subtitle JS bundles (lazy-loaded by learn-app.js)
    SUBS_DIR.mkdir(parents=True, exist_ok=True)
    total_cues = 0
    for ch in chapters:
        ch_subs = {}
        for u in ch["units"]:
            for v in u["videos"]:
                cues = parse_srt(SRT_DIR / f"{v['id']}.srt")
                ch_subs[v["id"]] = cues
                total_cues += len(cues)
        sub_file = SUBS_DIR / f"{ch['id']}.js"
        sub_file.write_text(
            "window.PYTHON_SUBTITLES = window.PYTHON_SUBTITLES || {};\n"
            + "Object.assign(window.PYTHON_SUBTITLES, "
            + json.dumps(ch_subs, ensure_ascii=False, separators=(",", ":"))
            + ");\n",
            encoding="utf-8",
        )

    print(
        f"Generated {OUT_PATH}: {len(chapters)} chapters, {total_units} units, {total_videos} videos "
        f"({OUT_PATH.stat().st_size / 1024:.1f} KB); subtitles: {total_cues} cues across {len(chapters)} files"
    )


if __name__ == "__main__":
    build()
