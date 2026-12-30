#!/usr/bin/env python3
"""Build Python/data/course_data.js from:
- Python/gPython/youtube_map.json (60 YouTube videos)
- Python/Legacy/Lecture/ch01_intro.md .. ch07_OOP.md (matching lecture content & diagrams)
- Curated unit-level Online Python Labs (runnable in-browser via Pyodide)
"""
import base64
import json
import re
from pathlib import Path
import markdown

ROOT = Path(__file__).resolve().parent.parent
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


def extract_html_slices(
    unit_html: str,
    ranges: list[tuple[str, str | None]],
) -> str:
    """Slice unit_html into video-specific subsections by matching heading text.
    Each tuple is (start_substring, stop_substring_or_None).
    If stop_substring is None, stops at the next heading of equal or higher level
    (or end of unit_html / self-quiz section).
    """
    if not unit_html:
        return ""
    heading_re = re.compile(r"<h([2-4])[^>]*>(.*?)</h\1>", re.S)
    matches = list(heading_re.finditer(unit_html))
    if not matches:
        return unit_html

    def clean_h(raw: str) -> str:
        return re.sub(r"<[^>]+>", "", raw).strip()

    chunks = []
    for start_kw, stop_kw in ranges:
        start_idx = None
        start_level = None
        for i, m in enumerate(matches):
            if start_kw in clean_h(m.group(2)):
                start_idx = i
                start_level = int(m.group(1))
                break
        if start_idx is None:
            continue
        start_pos = matches[start_idx].start()
        end_pos = len(unit_html)
        for j in range(start_idx + 1, len(matches)):
            h_level = int(matches[j].group(1))
            h_text = clean_h(matches[j].group(2))
            if stop_kw is not None:
                if stop_kw in h_text:
                    end_pos = matches[j].start()
                    break
            else:
                if h_level <= start_level or "自我測驗" in h_text:
                    end_pos = matches[j].start()
                    break
        chunk = unit_html[start_pos:end_pos].strip()
        if chunk:
            chunks.append(chunk)
    return "\n".join(chunks)


def make_video_overview_html(title: str, bullets: list[str]) -> str:
    items = "".join(f"<li>{b}</li>" for b in bullets)
    return (
        f"<h3>🎬 本支影片導覽：{title}</h3>"
        f"<p>本支影片為單元重點導讀與操作示範，建議搭配上方影片與「💬 互動逐字稿」一起學習：</p>"
        f"<ul>{items}</ul>"
    )


def attach_video_lectures(chapters: list[dict]) -> None:
    """Attach video-specific lectureHtml to every video in multi-video units
    so scrolling down under different videos shows only that video's matching section.
    """
    # Map video_id -> list of (start_heading_kw, stop_heading_kw_or_None)
    slice_rules: dict[str, list[tuple[str, str | None]]] = {
        # Ch 01
        "py1-3-1_basic_tools": [("1.3.1 Python 版本演進與選擇", "1.3.3 初學者的兩條安裝路徑")],
        "py1-3-2_idle": [("路徑二：在本機電腦安裝", None), ("1.3.4 Python 虛擬環境", None)],
        "py1-3-3_google_colab": [("路徑一：線上開發環境", None)],
        # Ch 02
        "py2-1-1_program_structure": [("2.1 程式的基本架構", None)],
        # Ch 03
        "py3-1-1_if_else_elif": [("3.1 分支", None)],
        "py3-2-1_while_loop": [("3.2.1 while 迴圈", None)],
        "py3-2-2_for_loop": [("3.2.2 for", None)],
        "py3-2-3_for_range": [("3.2.3 for range", None)],
        "py3-2-4_break_continue": [("3.2.4 迴圈的中斷", None)],
        "py3-3-1_hanxin": [("3.3.1 韓信點兵", None)],
        "py3-3-2_turtle_draw": [("3.3.2 用 turtle 套件繪圖", "3.3.3 猜數字遊戲")],
        "py3-3-3_guess_number": [("3.3.3 猜數字遊戲", None)],
        # Ch 04
        "py4-1-1_list_intro": [("List 集合物件", "資料的擷取")],
        "py4-1-2_list_query": [("資料的擷取", "氣泡排序法")],
        "py4-1-3_bubble_sort": [("氣泡排序法", None), ("json.loads()", None), ("split 與 join", None)],
        "py4-2-1_tuple": [("Tuple集合物件", None)],
        "py4-3-1_set": [("Set 集合物件", None)],
        "py4-4-1_dictionary": [("Dict集合物件", None)],
        "py4-5-1_ibike_data": [("應用 (台中 iBike)", None)],
        # Ch 05
        "py5-1-1_functions": [("模組化設計", None)],
        "py5-2-1_parameters": [("進階參數的傳遞", None)],
        "py5-3-1_lambda": [("Lambda 函式", None)],
        "py5-5-1_hanoi": [("函式應用：河內塔程式設計", None)],
        "py5-5-2_tic_tac_toe": [("函式應用：井字遊戲設計", None)],
        "py5-6-1_video_download": [("套件", "應用")],
        # Ch 06
        "py6-1-1_pandas_intro": [("基礎 Pandas 介紹", "Pandas 實作")],
        "py6-1-2_pandas_lab": [("Pandas 實作", None)],
        "py6-2-1_missing_data": [("遺失資料之處理", "資料表合併")],
        "py6-2-2_merge_tables": [("資料表合併", None)],
        "py6-3-1_plotting": [("圖表繪製", None)],
        "py6-4-1_youbike_part1": [("新北 YourBike 分析", "Youbike_station_scatter2")],
        "py6-4-2_youbike_part2": [("Youbike_station_scatter2", "大專院校學生")],
        "py6-4-3_college_part1": [("大專院校學生", "男女比例")],
        "py6-4-4_college_part2": [("男女比例", None), ("每個縣市有多少大學", None)],
        # Ch 07
        "py7-1-1_oop_concepts": [("類別", "私有屬性")],
        "py7-1-2_private_attr": [("私有屬性", "特性")],
        "py7-1-3_property": [("特性", "再談類別變數")],
        "py7-1-4_class_var": [("再談類別變數", None), ("動態屬性", None)],
        "py7-2-1_dunder_methods": [("方法", None)],
        "py7-2-2_inheritance": [("繼承", None)],
    }

    # Custom concise notes for weekly intro videos & demo-only videos without a dedicated legacy markdown section
    custom_notes: dict[str, tuple[str, list[str]]] = {
        "py1-4-1_anaconda": (
            "Anaconda 的安裝與使用",
            [
                "了解 Anaconda 資料科學整合套件包，以及 Conda 環境管理的好處。",
                "若不想在本機安裝大型軟體，也可直接使用 Google Colab 或本平台內建的線上 Python Lab。",
            ],
        ),
        "py1-4-2_spyder": (
            "Spyder 開發環境介紹",
            [
                "認識 Spyder 的程式碼編輯區、互動式 IPython Console 與變數檢視器（Variable Explorer）。",
                "完整線上學習資源與實作指引請見本單元的「📖 單元講義與重點」。",
            ],
        ),
        "py2-0-1_week2_intro": (
            "第二週課程導覽",
            [
                "本週核心主題：IPO 程式基本架構、變數與資料型態、算術與字串運算、輸入輸出（f-string）、除錯與程式註解。",
                "看完導覽後請接著觀看下一支影片「2-1-1 程式的基本結構」。",
            ],
        ),
        "py3-0-1_week3_intro": (
            "第三週課程導覽",
            [
                "本週核心主題：程式執行流程（循序、分支、迴圈）、if / elif / else 條件判斷、while 與 for 迴圈。",
                "實戰案例預告：忙碌的小烏龜（Turtle）、韓信點兵與猜數字遊戲。",
            ],
        ),
        "py4-0-1_week4_intro": (
            "第四週課程導覽",
            [
                "本週核心主題：Python 四大集合物件 — List 串列、Tuple 元組、Set 集合與 Dictionary 字典。",
                "實戰案例預告：氣泡排序法與台中 iBike 開放資料查詢分析。",
            ],
        ),
        "py5-0-1_week5_intro": (
            "第五週課程導覽",
            [
                "本週核心主題：模組化設計、函式宣告與參數傳遞、Lambda 匿名函式、例外處理（try / except）與套件應用。",
                "實戰案例預告：河內塔遞迴、井字遊戲、股價查詢與電影推薦。",
            ],
        ),
        "py6-0-1_week6_intro": (
            "第六週課程導覽",
            [
                "本週核心主題：Pandas DataFrame 資料建立、篩選、排序、缺值處理、資料表合併（merge）與視覺化圖表。",
                "實戰案例預告：新北 YouBike 站點分析與台灣大專院校學生統計。",
            ],
        ),
        "py5-6-2_tw_stock": (
            "套件應用：台灣股價查詢",
            [
                "示範如何安裝並使用第三方套件查詢台灣上市櫃股票即時與歷史價格資料。",
                "本範例需連線外部股市 API，建議於本機 Python 或 Colab 實作；可切換至「💬 互動逐字稿」快速搜尋程式碼重點。",
            ],
        ),
        "py5-6-3_line_stock": (
            "套件應用：自動推播股價通知",
            [
                "示範結合股價查詢與即時通訊 Webhook 推播自動化通知的實務流程。",
                "註：LINE Notify 服務已於 2025 年停用，現代實務建議改用 Discord Webhook 或 LINE Messaging API（詳見重拍補充單元）。",
            ],
        ),
        "py5-7-1_movie_rec": (
            "綜合實戰：電影推薦系統概念",
            [
                "示範如何運用函式、字典與資料相似度計算，實作簡易的電影推薦邏輯。",
                "可搭配上方「💬 互動逐字稿」點擊任一句快速跳轉重看關鍵段落。",
            ],
        ),
    }

    # Map unit_id -> target video_id where the unit's fused Lab should appear (for multi-video units)
    lab_target_video: dict[str, str] = {
        "u1-3": "py1-3-3_google_colab",
        "u1-4": "py1-4-2_spyder",
        "u2-1": "py2-1-1_program_structure",
        "u3-1": "py3-1-1_if_else_elif",
        "u3-2": "py3-2-3_for_range",
        "u3-3": "py3-3-1_hanxin",
        "u4-1": "py4-1-2_list_query",
        "u4-2": "py4-3-1_set",
        "u4-3": "py4-5-1_ibike_data",
        "u5-1": "py5-1-1_functions",
        "u5-2": "py5-3-1_lambda",
        "u5-4": "py5-5-1_hanoi",
        "u6-1": "py6-1-2_pandas_lab",
        "u6-2": "py6-2-1_missing_data",
        "u6-3": "py6-4-1_youbike_part1",
        "u7-1": "py7-1-2_private_attr",
        "u7-2": "py7-2-2_inheritance",
    }

    for ch in chapters:
        for u in ch.get("units", []):
            vids = u.get("videos", [])
            unit_html = u.get("lectureHtml", "")
            if not vids:
                continue
            if len(vids) == 1:
                vids[0]["lectureHtml"] = unit_html
                if u.get("lab"):
                    vids[0]["lab"] = u["lab"]
                continue

            target_vid_id = lab_target_video.get(u["id"], vids[-1]["id"])
            for v in vids:
                vid_id = v["id"]
                if vid_id in custom_notes:
                    t, bullets = custom_notes[vid_id]
                    v["lectureHtml"] = make_video_overview_html(t, bullets)
                elif vid_id in slice_rules:
                    sliced = extract_html_slices(unit_html, slice_rules[vid_id])
                    if sliced:
                        v["lectureHtml"] = sliced
                if u.get("lab") and vid_id == target_vid_id:
                    v["lab"] = u["lab"]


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

    def placeholder_vid(vid_id: str, title: str, note: str = "") -> dict:
        return {
            "id": vid_id,
            "title": title,
            "youtubeId": "",
            "duration": 0,
            "durationLabel": "重拍中",
            "placeholder": True,
            "placeholderNote": note or "老師正在重新錄製新版教學影片，上線後將自動更新於此位置。請先閱讀下方重點講義或前往下一個項目！",
        }

    def release_vid(
        vid_id: str,
        title: str,
        video_url: str,
        duration: int = 0,
        duration_label: str = "",
        no_skip_intro: bool = True,
    ) -> dict:
        if not duration_label and duration > 0:
            duration_label = f"{duration // 60:02d}:{duration % 60:02d}"
        return {
            "id": vid_id,
            "title": title,
            "youtubeId": "",
            "videoUrl": video_url,
            "duration": duration,
            "durationLabel": duration_label or "歡迎影片",
            "noSkipIntro": no_skip_intro,
        }

    def drive_vid(
        vid_id: str,
        title: str,
        drive_id: str,
        subtitle: str = "",
        duration_label: str = "歡迎影片",
    ) -> dict:
        return {
            "id": vid_id,
            "title": title,
            "youtubeId": "",
            "driveId": drive_id,
            "driveSubtitle": subtitle,
            "duration": 0,
            "durationLabel": duration_label,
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

    ch00_u1_md = """## **0.1.1 課程目的：為什麼人人都能學 Python？**

本課程為**面向所有跨領域學習者**設計的入門課程——無論你是否曾寫過程式、來自哪個科系或專業背景，都能從零開始建立完整的程式思維與資料分析能力。

> 🎯 **核心學習目標**
>
> 1. **建立運算思維與邏輯拆解能力**：學會把日常與專業領域的複雜問題，拆解成電腦可逐步執行的清晰步驟。
> 2. **掌握 Python 核心語法與實作能力**：從基本輸入輸出、變數型態、流程控制、集合物件、函式設計到物件導向（OOP）完整貫通。
> 3. **銜接資料科學與真實世界實戰**：善用 `Pandas` 處理真實開放資料（如 YouBike、大專院校統計、台灣股價等），完成資料清理、統計分析與圖表繪製。

---

## **0.1.2 課程介紹與 7 章學習地圖**

全課程在完成本單元「課程介紹」後，分為 **7 大核心章節（Ch 01–Ch 07）**，採循序漸進的模組化設計：

| 章節 | 主題名稱 | 核心學習重點 | 代表實戰案例 |
| :--- | :--- | :--- | :--- |
| **Ch 01** | 導論與環境 | 資料科學概念、運算思維、Python 特色、IDLE / Colab / Anaconda | 第一支程式、Python 之禪 |
| **Ch 02** | 變數與運算 | IPO 程式架構、資料型態、算術與字串運算、f-string、除錯與註解 | 溫度換算、BMI 計算 |
| **Ch 03** | 流程控制 | `if / elif / else` 分支、`while` 與 `for` 迴圈、`break / continue` | 韓信點兵、猜數字、繪圖 |
| **Ch 04** | 集合物件 | `List` 串列、`Tuple` 元組、`Set` 集合、`Dictionary` 字典 | 氣泡排序、iBike 開放資料 |
| **Ch 05** | 函式與例外 | 模組化設計、參數傳遞、`lambda`、例外處理 `try / except` | 河內塔、井字遊戲、股價查詢 |
| **Ch 06** | Pandas 資料分析 | DataFrame 操作、遺失值處理、資料表合併、資料視覺化 | 新北 YouBike 與大專學生分析 |
| **Ch 07** | 物件導向 OOP | 類別與物件、封裝與 `@property`、特殊方法、繼承設計 | 物件導向系統架構實作 |

---

## **0.1.3 教材特色與評量機制**

* **三合一整合體驗**：每一單元皆整合**教學影片（含繁中同步字幕）**、**重點講義**與**瀏覽器內建線上 Python Lab（免安裝即寫即跑）**。
* **彈性自主節奏**：未登入訪客亦可自由瀏覽所有教材；加入開課班級後，系統將自動同步雲端進度，並提供階段性隨堂小考與**個人學習成就證書 PNG 下載**。
"""

    ch00_u2_md = """## **0.2.1 推薦的四步學習循環**

為了讓學習效果最大化，建議每進入一個新單元時，依照以下四個步驟推進：

1. **🎬 看影片建觀念**：先觀看單元教學影片，掌握老師講解的核心脈絡與範例推演（觀看達 **80%** 即自動標記完成）。
2. **📖 讀講義補細節**：搭配講義檢視語法對照表、觀念圖解與避坑重點（停留閱讀 **5 秒** 自動標記完成）。
3. **🧪 做 Lab 練手感**：進入該單元的線上 Python Lab，親手修改並執行程式碼，確認輸出符合預期並通過自動檢核。
4. **📝 小考與回顧**：完成階段章節後，透過課程首頁的隨堂小考檢驗吸收程度，並善用影片「互動逐字稿」搜尋快速複習。

---

## **0.2.2 建議學習節奏**

> 💡 **每週固定投入，勝過考前一次衝刺**
>
> * 建議每週安排 **2～3 個時段**、每次 **40～60 分鐘**，依序推進 1 個章節。
> * 看到講義中的範例程式時，別只用眼睛看——善用程式碼區塊右上角的 **「▶ 在線上 Lab 試跑」**，親手改改看數值與條件，觀察程式如何反應。

---

## **0.2.3 零基礎學習者的四大黃金原則**

* **動手敲打，拒絕只看不寫**：寫程式就像學游泳或彈樂器，親手輸入並做小修改，大腦與肌肉才會真正記住語法。
* **把錯誤訊息當成提示，而不是挫折**：遇到紅字報錯（如 `SyntaxError`、`NameError`）時，先看最後一行的錯誤名稱與行號，學會除錯就是進步最快的時刻。
* **先想步驟，再寫語法**：卡關時先用中文條列「輸入 ➔ 處理 ➔ 輸出」的步驟，想通邏輯後再翻譯成 Python。
* **讓 AI 成為你的個人助教，而非代寫工具**：遇到看不懂的錯誤訊息時，可以把自己的程式碼與錯誤訊息提供給 AI，請它用白話解釋原因，並多追問「為什麼這樣改比較好」。
"""

    ch00_u3_md = """## **0.3.1 介面配置與導覽操作**

本平台採用「**頂部章節列 ＋ 左側單元目錄 ＋ 右側學習工作區**」三區設計，讓你隨時掌握全局與目前位置：

| 介面區域 | 功能說明 |
| :--- | :--- |
| **頂部章節列** | 點選 `Ch 00`～`Ch 07` 快速切換章節；圓點顏色即時反映進度（灰：未開始、黃：進行中、綠：100% 完成）。 |
| **頂部右側工具** | 顯示全課程總進度條，並提供 **🌙／☀️ 深色與淺色護眼模式** 切換、Google 帳號登入狀態。 |
| **左側單元目錄** | 展開任一單元即可在 🎬 影片、📖 講義、🧪 線上 Lab 間切換；點左上角 **`☰`** 可收合側欄放大閱讀空間。 |
| **工作區頂部列** | 顯示目前所在位置麵包屑、完成狀態膠囊（可手動點擊切換完成狀態），以及 **「← 上一個 / 下一個 →」** 順讀按鈕。 |

---

## **0.3.2 教學影片播放器操作**

* **⏩ 播放倍速**：支援 `1.0x`、`1.25x`、`1.5x`、`1.75x`、`2.0x` 五段速度，系統會自動記住你的偏好設定。
* **💬 CC 即時字幕與互動逐字稿**：
  * 影片下方即時同步顯示繁體中文字幕，可隨時點擊 **「💬 CC 字幕」** 開關。
  * 切換下方 **「💬 互動逐字稿」** 分頁可輸入關鍵字搜尋，**點擊任一句字幕即可直接跳轉至該時間點播放**。
* **⏭ 跳過片頭**：預設開啟，自動略過影片前 8 秒片頭動畫，連續看片更流暢。
* **✅ 完成紀錄**：影片觀看達 **80%** 即自動標記完成並更新進度條。

---

## **0.3.3 講義閱讀與「一鍵在線上 Lab 試跑」**

* 每一單元的講義頁面停留閱讀 **5 秒** 後會自動標記為已完成。
* 講義中的程式碼區塊右上角皆附有 **「📋 複製」** 與 **「▶ 在線上 Lab 試跑」** 按鈕，點一下就會把該段範例自動載入線上 Python 環境，方便立即動手實驗。

---

## **0.3.4 瀏覽器內建線上 Python Lab（免安裝）**

本平台內建 **Pyodide (WebAssembly)** Python 執行引擎，打開瀏覽器就能直接執行真實 Python（含 `pandas` 資料分析套件），不需先安裝任何軟體：

* **快捷鍵**：在程式碼編輯區按 **`Ctrl + Enter`**（Mac 為 **`Cmd + Enter`**）即可立即執行；按 **`Tab`** 自動插入 4 格空白縮排。
* **輔助按鈕**：卡關時可按 **「💡 顯示提示」**；想重新練習可按 **「↺ 重設起始程式」**。
* **自動檢核**：執行結果符合任務目標後，下方會顯示綠色通關訊息並自動標記本單元 Lab 完成。

---

## **0.3.5 班級登入、雲端同步與學習成就**

* **訪客模式**：不登入也能自由觀看影片、閱讀講義與操作線上 Lab（進度暫存於目前瀏覽器）。
* **加入班級（建議）**：點擊右上角登入 **Google 帳號** 並輸入開課班級代碼後，所有觀看與 Lab 進度會自動同步至雲端，換電腦或手機也能無縫接續學習。
* **學習成就與隨堂小考**：加入班級後，回到課程首頁即可進入 **「🎖️ 查看學習成就」** 檢視徽章與下載成就卡 PNG，以及參加 **「📝 隨堂小考」**。

> 🧪 **馬上試試看！** 點擊下方「前往本單元線上 Lab」按鈕，親手執行一次程式，體驗完整的操作流程。
"""

    chapters = [
        {
            "id": "ch00",
            "num": "Ch 00",
            "shortTitle": "課程介紹",
            "title": "Ch 00：課程介紹、學習方式與系統操作",
            "desc": "開始 Ch 01 之前，先快速了解課程目的、7 大章節學習地圖、推薦學習方法，以及本平台影音、講義與線上 Python Lab 的操作方式。",
            "units": [
                {
                    "id": "u0-0",
                    "code": "0.0",
                    "title": "角色與學習夥伴設定",
                    "summary": "自訂你的稱呼與頭像、選擇專屬助教與老師造型，打造個人化互動學習體驗。",
                    "lectureLabel": "設定學生／助教／老師角色",
                    "isCastSetup": True,
                    "videos": [],
                    "lectureHtml": "",
                    "lab": None,
                },
                {
                    "id": "u0-1",
                    "code": "0.1",
                    "title": "課程目的與課程介紹",
                    "summary": "了解課程設計目的、適合對象、7 大核心章節學習地圖與評量方式。",
                    "lectureLabel": "課程目的與大綱介紹",
                    "videos": [
                        release_vid(
                            "py0-0-0_course_intro",
                            "Welcome to Python course",
                            "https://github.com/nlhsueh/teach/releases/download/python-videos/Welcome_to_Python_Course_Comic.mp4",
                            duration=48,
                            duration_label="00:48",
                            no_skip_intro=True,
                        )
                    ],
                    "lectureHtml": md_to_html(ch00_u1_md),
                    "lab": None,
                },
                {
                    "id": "u0-2",
                    "code": "0.2",
                    "title": "如何有效學習本課程",
                    "summary": "掌握影片、講義、線上 Lab 的四步學習循環與 AI 時代程式學習心法。",
                    "lectureLabel": "學習方法與節奏建議",
                    "videos": [],
                    "lectureHtml": md_to_html(ch00_u2_md),
                    "lab": None,
                },
                {
                    "id": "u0-3",
                    "code": "0.3",
                    "title": "學習平台系統操作指南",
                    "summary": "熟悉章節導覽、倍速與字幕逐字稿、線上 Python Lab 與雲端進度同步操作。",
                    "lectureLabel": "平台功能與操作教學",
                    "videos": [],
                    "lectureHtml": md_to_html(ch00_u3_md),
                    "lab": {
                        "title": "Lab 0.3：體驗線上 Python Lab 操作",
                        "goal": "熟悉線上 Lab 操作流程：直接按下「▶ 執行 Python」（或按 Ctrl+Enter / Cmd+Enter），也可將 name 改成你的名字，確認輸出包含「準備開始學習 Python」即可通關！",
                        "starterCode": (
                            'name = "同學"\n'
                            'print(f"哈囉 {name}，我已經熟悉系統操作，準備開始學習 Python！")\n'
                        ),
                        "expectedContains": ["準備開始學習 Python"],
                        "hint": "按下編輯器上方的「▶ 執行 Python」按鈕（或使用快捷鍵 Ctrl+Enter / Cmd+Enter）即可執行並完成體驗！",
                    },
                },
            ],
        },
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
                    "title": "第一週導覽與學習建議",
                    "summary": "快速掌握第一週重點安排、程式學習心法與初學者五大避坑指南。",
                    "videos": [
                        placeholder_vid(
                            "py1-0-1_week1_intro",
                            "1-0-1 第一週課程介紹（新版重拍中）",
                            "本支第一週導覽影片正在重新錄製中，完成後將更新於此。請先閱讀下方「給學習者的建議與避坑指南」講義，或前往 1.1 開始觀看！",
                        )
                    ],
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
                            "total = score1 + score2\n"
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
                            "avg = a + b + c / 3\n"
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
            "ojProblems": [
                {
                    "id": "hw2-1",
                    "code": "HW 2-1",
                    "title": "咖啡廳點餐結帳",
                    "difficulty": "基礎",
                    "tags": ["IPO", "int()", "f-string"],
                    "description": (
                        "<p>請撰寫一支咖啡廳結帳程式，依序讀取<strong>飲品名稱</strong>、<strong>單價（整數）</strong>與<strong>購買杯數（整數）</strong>，"
                        "計算總金額並依指定格式輸出。</p>"
                        "<h4>📥 輸入格式（共 3 行）</h4>"
                        "<ul>"
                        "<li>第 1 行：飲品名稱（字串，如 <code>拿鐵</code>）</li>"
                        "<li>第 2 行：單價（正整數，如 <code>120</code>）</li>"
                        "<li>第 3 行：購買杯數（正整數，如 <code>3</code>）</li>"
                        "</ul>"
                        "<h4>📤 輸出格式（共 2 行）</h4>"
                        "<ul>"
                        "<li>第 1 行：<code>品項：&lt;名稱&gt; x &lt;杯數&gt;</code>（注意 <code>x</code> 前後各有一個半形空白，冒號為全形 <code>：</code>）</li>"
                        "<li>第 2 行：<code>總計：&lt;總金額&gt; 元</code>（注意「元」前面有一個半形空白）</li>"
                        "</ul>"
                    ),
                    "starterCode": (
                        "# 依序讀取品項名稱、單價與杯數（注意 input() 讀進來都是字串！）\n"
                        "item = input()\n"
                        "price = int(input())\n"
                        "qty = int(input())\n\n"
                        "# TODO: 計算總金額並依照規定格式輸出\n"
                    ),
                    "hint": "用 total = price * qty 計算總金額，再用 print(f'品項：{item} x {qty}') 與 print(f'總計：{total} 元') 輸出。",
                    "publicTests": [
                        {"input": "拿鐵\n120\n3\n", "output": "品項：拿鐵 x 3\n總計：360 元"},
                        {"input": "美式咖啡\n85\n2\n", "output": "品項：美式咖啡 x 2\n總計：170 元"},
                    ],
                    "hiddenTests": [
                        {"inputB64": base64.b64encode("抹茶歐蕾\n145\n4\n".encode()).decode(), "outputB64": base64.b64encode("品項：抹茶歐蕾 x 4\n總計：580 元".encode()).decode()},
                        {"inputB64": base64.b64encode("紅茶\n40\n10\n".encode()).decode(), "outputB64": base64.b64encode("品項：紅茶 x 10\n總計：400 元".encode()).decode()},
                        {"inputB64": base64.b64encode("手沖單品\n180\n1\n".encode()).decode(), "outputB64": base64.b64encode("品項：手沖單品 x 1\n總計：180 元".encode()).decode()},
                    ],
                },
                {
                    "id": "hw2-2",
                    "code": "HW 2-2",
                    "title": "秒數換算時分秒",
                    "difficulty": "基礎",
                    "tags": ["// 整除", "% 取餘數"],
                    "description": (
                        "<p>給定一個非負整數代表<strong>總秒數</strong>，請利用整除（<code>//</code>）與取餘數（<code>%</code>）運算子，"
                        "將其換算為「小時、分鐘、秒」。</p>"
                        "<h4>📥 輸入格式（共 1 行）</h4>"
                        "<ul><li>第 1 行：一個非負整數 <code>total_seconds</code>（例如 <code>3665</code>）</li></ul>"
                        "<h4>📤 輸出格式（共 1 行）</h4>"
                        "<ul><li><code>&lt;時&gt; 小時 &lt;分&gt; 分 &lt;秒&gt; 秒</code>（數字與中文字之間各一個半形空白）</li></ul>"
                    ),
                    "starterCode": (
                        "total_seconds = int(input())\n\n"
                        "# TODO: 利用 // 與 % 算出 hours, minutes, seconds 並輸出\n"
                    ),
                    "hint": "1 小時 = 3600 秒：hours = total_seconds // 3600，剩下 rem = total_seconds % 3600，再算 minutes = rem // 60 與 seconds = rem % 60。",
                    "publicTests": [
                        {"input": "3665\n", "output": "1 小時 1 分 5 秒"},
                        {"input": "7322\n", "output": "2 小時 2 分 2 秒"},
                    ],
                    "hiddenTests": [
                        {"inputB64": base64.b64encode("0\n".encode()).decode(), "outputB64": base64.b64encode("0 小時 0 分 0 秒".encode()).decode()},
                        {"inputB64": base64.b64encode("59\n".encode()).decode(), "outputB64": base64.b64encode("0 小時 0 分 59 秒".encode()).decode()},
                        {"inputB64": base64.b64encode("86399\n".encode()).decode(), "outputB64": base64.b64encode("23 小時 59 分 59 秒".encode()).decode()},
                    ],
                },
                {
                    "id": "hw2-3",
                    "code": "HW 2-3",
                    "title": "手機號碼隱私遮罩",
                    "difficulty": "中階",
                    "tags": ["字串切片", "字串拼接"],
                    "description": (
                        "<p>為了保護會員隱私，系統在顯示 10 碼台灣手機號碼時，需要將中間 3 碼隱藏為 <code>***</code>，"
                        "並以連字號 <code>-</code> 分隔（例如 <code>0912345678</code> ➔ <code>0912-***-678</code>）。</p>"
                        "<h4>📥 輸入格式（共 1 行）</h4>"
                        "<ul><li>第 1 行：一組 10 碼數字字串（例如 <code>0912345678</code>）</li></ul>"
                        "<h4>📤 輸出格式（共 1 行）</h4>"
                        "<ul><li><code>&lt;前4碼&gt;-***-&lt;後3碼&gt;</code></li></ul>"
                    ),
                    "starterCode": (
                        "phone = input().strip()\n\n"
                        "# TODO: 使用字串切片取出前 4 碼與後 3 碼，中間改為 *** 並輸出\n"
                    ),
                    "hint": "字串切片 phone[:4] 可取得前 4 碼，phone[-3:] 可取得後 3 碼，再用 f'{phone[:4]}-***-{phone[-3:]}' 組合。",
                    "publicTests": [
                        {"input": "0912345678\n", "output": "0912-***-678"},
                        {"input": "0987654321\n", "output": "0987-***-321"},
                    ],
                    "hiddenTests": [
                        {"inputB64": base64.b64encode("0900111222\n".encode()).decode(), "outputB64": base64.b64encode("0900-***-222".encode()).decode()},
                        {"inputB64": base64.b64encode("0955000999\n".encode()).decode(), "outputB64": base64.b64encode("0955-***-999".encode()).decode()},
                        {"inputB64": base64.b64encode("0919888777\n".encode()).decode(), "outputB64": base64.b64encode("0919-***-777".encode()).decode()},
                    ],
                },
                {
                    "id": "hw2-4",
                    "code": "HW 2-4",
                    "title": "BMI 健康指標計算器",
                    "difficulty": "中階",
                    "tags": ["float()", "** 次方", ":.2f 格式化"],
                    "description": (
                        "<p>BMI（身體質量指數）公式為 <code>體重(公斤) / (身高(公尺) ** 2)</code>。"
                        "請讀取身高（單位：<strong>公分</strong>）與體重（單位：<strong>公斤</strong>），"
                        "換算後計算 BMI 並格式化輸出至<strong>小數點後 2 位</strong>。</p>"
                        "<h4>📥 輸入格式（共 2 行）</h4>"
                        "<ul>"
                        "<li>第 1 行：身高（公分，浮點數，如 <code>175</code>）</li>"
                        "<li>第 2 行：體重（公斤，浮點數，如 <code>70</code>）</li>"
                        "</ul>"
                        "<h4>📤 輸出格式（共 1 行）</h4>"
                        "<ul><li><code>BMI = &lt;數值&gt;</code>（固定顯示小數點後 2 位，如 <code>BMI = 22.86</code>）</li></ul>"
                    ),
                    "starterCode": (
                        "height_cm = float(input())\n"
                        "weight_kg = float(input())\n\n"
                        "# TODO: 將身高換算成公尺，計算 BMI 並輸出至小數點後 2 位\n"
                    ),
                    "hint": "height_m = height_cm / 100，接著 bmi = weight_kg / (height_m ** 2)，最後使用 print(f'BMI = {bmi:.2f}')。",
                    "publicTests": [
                        {"input": "175\n70\n", "output": "BMI = 22.86"},
                        {"input": "160\n52.5\n", "output": "BMI = 20.51"},
                    ],
                    "hiddenTests": [
                        {"inputB64": base64.b64encode("180\n81\n".encode()).decode(), "outputB64": base64.b64encode("BMI = 25.00".encode()).decode()},
                        {"inputB64": base64.b64encode("165.5\n58.2\n".encode()).decode(), "outputB64": base64.b64encode("BMI = 21.25".encode()).decode()},
                        {"inputB64": base64.b64encode("150\n45\n".encode()).decode(), "outputB64": base64.b64encode("BMI = 20.00".encode()).decode()},
                    ],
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
                    "title": "函式應用實戰（河內塔與井字遊戲）",
                    "summary": "透過遞迴拆解與遊戲狀態設計，體驗函式模組化的威力。",
                    "videos": [
                        vid("py5-5-1_hanoi"),
                        vid("py5-5-2_tic_tac_toe"),
                    ],
                    "lectureHtml": get_sections_html(lec[5], ["應用"]),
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
                {
                    "id": "u5-5",
                    "code": "5.5",
                    "title": "套件應用與專題（影片下載、股價與電影推薦）",
                    "summary": "學習匯入第三方套件並整合真實應用：影片下載、股價查詢、推播通知與電影推薦。",
                    "videos": [
                        vid("py5-6-1_video_download"),
                        vid("py5-6-2_tw_stock"),
                        vid("py5-6-3_line_stock"),
                        vid("py5-7-1_movie_rec"),
                    ],
                    "lectureHtml": get_sections_html(lec[5], ["套件", "套件應用"]),
                    "lab": None,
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
                    "title": "圖表繪製與新北 YouBike 分析",
                    "summary": "學習 Matplotlib / Pandas 繪圖技巧，實戰新北 YouBike 站點分析。",
                    "videos": [
                        vid("py6-3-1_plotting"),
                        vid("py6-4-1_youbike_part1"),
                        vid("py6-4-2_youbike_part2"),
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
                {
                    "id": "u6-4",
                    "code": "6.4",
                    "title": "開放資料實戰：大專院校學生分析",
                    "summary": "分析教育部大專院校公開資料：各校人數、公私立數量、男女比例與縣市分佈。",
                    "videos": [
                        vid("py6-4-3_college_part1"),
                        vid("py6-4-4_college_part2"),
                    ],
                    "lectureHtml": get_sections_html(lec[6], ["應用"]),
                    "lab": None,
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

    # Attach video-specific lecture slices for multi-video units
    attach_video_lectures(chapters)

    # Merge external curated OJ problems (Ch 02 - Ch 07) from data/oj_problems.json if present
    oj_json_path = ROOT / "data" / "oj_problems.json"
    if oj_json_path.exists():
        oj_map = json.loads(oj_json_path.read_text(encoding="utf-8"))
        for c in chapters:
            if c["id"] in oj_map:
                c["ojProblems"] = oj_map[c["id"]]

    total_videos = sum(len(u["videos"]) for c in chapters for u in c["units"])
    total_units = sum(len(c["units"]) for c in chapters)
    total_oj = sum(len(c.get("ojProblems", [])) for c in chapters)

    payload = {
        "courseTitle": "Python 與資料科學入門",
        "courseSubtitle": "影音 × 講義 × 線上 Python Lab 互動學習平台",
        "playlistUrl": yt_data["playlist_url"],
        "totalChapters": len(chapters),
        "totalUnits": total_units,
        "totalVideos": total_videos,
        "totalOjProblems": total_oj,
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
