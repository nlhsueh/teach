# 資料結構 (Data Structures) — 18 週課程總規劃藍圖 (`plan.md`)

> **適用對象**：逢甲大學資訊工程學系（CS）大學部二年級學生  
> **授課教師**：薛念林 教授（Prof. Nien-Lin Hsueh）  
> **指定教材**：*Fundamentals of Data Structures in C*, 2nd Edition — Ellis Horowitz, Sartaj Sahni, Susan Anderson-Freed（中文版）  
> **上課時數**：每週 5 學時（3 堂一般教室正課 ＋ 2 堂電腦教室簽退制上機實習）  
> **教材規格**：**純 HTML 互動漫畫簡報（免 Marp，比照 `oLearn/Python` 漫畫風）**＋ **學生／助教／老師三角色對話與自訂頭像** ＋ 右上角章節跳頁與 `EN ⇄ 繁` 同頁碼即時切換 ＋ 記憶體／概念圖解 ＋ 演算法互動步進模擬器 ＋ 每節 CCQ ＋ 每章 10 題自動計分重練測驗 ＋ `LabDemo`（HTML5/JS 視覺化實例 ＋ C 簽退實習套件 ＋ Python 基準）

---

## 1. 課程定位與核心教學架構

本課程針對大二資工系學生設計，以 Horowitz & Sahni 經典教材為骨幹，採**「理論嚴謹定義 ➔ 記憶體視覺化 ➔ 演算法步進模擬 ➔ 實務視覺化應用 ➔ C 語言簽退實作」**五步教學法：

1. **雙語 HTML 互動簡報（`Slide/md-tw/`、`Slide/md-en/` ➔ `Slide/html/`）**：
   - **完整學術敘述**：針對核心定義、定理、抽象資料型別（ADT）與演算法複雜度提供嚴謹且自足的文字敘述，搭配概念圖與 Stack/Heap 記憶體盒狀圖。
   - **演算法三段式呈現**：① 定義與 C 虛擬碼／實作 ➔ ② 靜態追蹤表（Trace Table） ➔ ③ 內嵌互動模擬器（Step / Play / Pause / 自訂輸入）。
   - **即時互動評量**：每小節穿插 2–3 題即時點擊回饋之觀念測驗（CCQ）；每章結尾提供「全章觀念總整理」與「**10 題自動計分互動測驗**」（支援即時判分、解析檢視、錯題標記與重新自我練習）。
   - **無縫導覽**：右上角配置目錄下拉選單（`章節導覽 ▾`）與 `🌐 EN` ⇄ `🌐 繁` 同頁碼切換按鈕；所有圖表與程式碼區塊支援點擊原地放大（In-Place Click-to-Zoom）。
2. **三軌並進實習與展示系統（`LabDemo/`）**：
   - **視覺化真實應用展間（純 HTML5 / SVG / Canvas + JS）**：免安裝、開瀏覽器即玩、可直接部署於 GitHub Pages 並內嵌至簡報中，讓學生親眼看見資料結構如何驅動真實軟體（如文字編輯器 Undo/Redo、急診室分診、迷宮探索、校園導航、檔案系統樹、拼字檢查雜湊表）。
   - **2 小時電腦教室「簽退式實習」（C 語言 Check-off Kit）**：每週提供 C Starter Code、`Makefile` 與自動化測試程式 `test_runner.c`；學生完成程式並通過所有測資（全綠燈），向老師或助教口頭說明關鍵指標／邏輯後即可簽退離開。
   - **真實大數據效能基準（Python 標準函式庫）**：在複雜度分析、排序與雜湊章節中，以 Python 執行 10 萬～100 萬筆真實資料實測，讓學生體會 $O(n^2)$ 與 $O(n \log n)$ / $O(1)$ 的量級差異。

---

## 2. 18 週學期進度與章節總覽

| 週次 | 章節 | 單元名稱（中 / 英） | 建置狀態 | LabDemo 視覺化實例（HTML5/JS） | 電腦教室 C 簽退實習（2h Check-off） |
| :---: | :---: | :--- | :---: | :--- | :--- |
| W01 | **App. C** | 附錄：資料結構必備 C 語言複習<br>*Appendix: C Language Review for Data Structures* | ✅ 已建置 | `u00_c_review`：Stack / Heap 指標記憶體沙盒 | 指標交換、動態陣列 `malloc`/`free` 與 `struct` 傳址操作 |
| W02 | **Ch01** | 基本概念與演算法複雜度分析<br>*Basic Concepts & Performance Analysis* | ✅ 已建置 | `u01_basic_concepts`：選擇排序／二元搜尋步進模擬 ＋ Big-O 成長曲線 ＋ Python 效能實測 | 選擇排序、遞迴二元搜尋與字元排列（Permutations） |
| W03–04 | **Ch02** | 陣列與結構<br>*Arrays and Structures* | ✅ 已建置 | `u02_arrays`：多項式加法器、稀疏矩陣快速轉置視覺化、KMP 失敗函數配對器 | 稀疏多項式相加、Fast Transpose 與 KMP 配對 |
| W05–06 | **Ch03** | 堆疊與佇列<br>*Stacks and Queues* | ✅ 已建置 | `u03_stacks_queues`：文字編輯器 Undo/Redo、迷宮探索模擬、Infix ➔ Postfix 計算機 | 環狀佇列（Circular Queue）與中序轉後序求值 |
| W07–08 | **Ch04** | 鏈結串列<br>*Linked Lists* | ✅ 已建置 | `u04_linked_lists`：音樂播放清單（雙向／環狀串列）與記憶體指標即時動畫 | 單向鏈結串列反轉、有序合併與雙向串列實作 |
| W09 | — | **期中考與階段檢核（App. C + Ch01–Ch04）** | — | 期中複習模擬題庫 | 期中上機實作評量 |
| W10–11 | **Ch05** | 樹、二元樹、堆積與二元搜尋樹<br>*Trees, Binary Trees, Heaps & BST* | 📋 規劃中 | `u05_trees`：檔案系統樹瀏覽器、急診室 Max-Heap 分診系統、BST 走訪與刪除模擬器 | 二元樹前／中／後／層序走訪與 BST 插入刪除 |
| W12–13 | **Ch06** | 圖形結構與演算法<br>*Graphs* | 📋 規劃中 | `u06_graphs`：逢甲校園最短路徑導航（Dijkstra）、社群網路 BFS 好友推薦、MST 佈線模擬 | Adjacency List 建圖、DFS/BFS 與 Dijkstra 最短路徑 |
| W14–15 | **Ch07** | 排序演算法<br>*Sorting* | 📋 規劃中 | `u07_sorting`：六大排序並排競速場 ＋ Python 10 萬筆資料基準實測 | QuickSort、MergeSort 與 HeapSort 實作與比較 |
| W16 | **Ch08** | 雜湊與碰撞處理<br>*Hashing* | 📋 規劃中 | `u08_hashing`：即時拼字檢查／通訊錄雜湊表（Linear Probing vs. Chaining 碰撞視覺化） | 開放定址法與鏈結法雜湊表實作 |
| W17 | **Ch09** | 進階平衡搜尋樹精選（AVL Tree / B-Tree）<br>*Balanced Search Trees (AVL & B-Tree)* | 📋 規劃中 | `u09_balanced_trees`：AVL 四種旋轉（LL/RR/LR/RL）與資料庫 B-Tree 節點分裂動畫 | AVL Tree 左旋／右旋與自動平衡插入 |
| W18 | — | **期末考與總複習（Ch05–Ch09）** | — | 期末跨章節綜合模擬測驗 | 期末綜合上機測驗 |

---

## 3. 已建置單元詳細規格（Phase 1）

### Appendix C｜資料結構必備 C 語言複習（✅ 已建置）
- **簡報**：`Slide/md-tw/slide00t_c_review.md`、`Slide/md-en/slide00e_c_review.md` ➔ `Slide/html/slide00t_c_review.html`、`Slide/html/slide00e_c_review.html`
- **核心主題**：
  - 0.1 記憶體模型：Stack、Heap、位址（`&`）與指標（`*`）完整定義
  - 0.2 指標運算、陣列衰變（Array Decay）與傳值／傳址呼叫（含二級指標 `**`）
  - 0.3 結構（`struct`）、`typedef`、`->` 運算子與自我參考結構（Self-Referential Structures）
  - 0.4 動態記憶體配置（`malloc` / `calloc` / `realloc` / `free`）與常見 C 指標地雷（Dangling Pointer、Memory Leak、Wild Pointer）
- **互動元件**：內嵌 **Stack / Heap 記憶體指標互動模擬器**、3 題小節 CCQ、全章重點整理、**10 題計分可重練測驗**。
- **LabDemo（`LabDemo/u00_c_review/`）**：
  - 視覺化互動網頁：`demo/index.html`（Memory & Pointer Sandbox）
  - C 簽退實習套件：`lab00_c_review.md`、`starter.c`、`test_runner.c`、`Makefile`

### Ch01｜基本概念與演算法複雜度分析（✅ 已建置）
- **簡報**：`Slide/md-tw/slide01t_intro.md`、`Slide/md-en/slide01e_intro.md` ➔ `Slide/html/slide01t_intro.html`、`Slide/html/slide01e_intro.html`
- **核心主題**：
  - 1.1 系統生命週期（System Life Cycle）與演算法五大準則（Input, Output, Definiteness, Finiteness, Effectiveness）
  - 1.2 演算法規格與實作典範：選擇排序（Selection Sort）、二元搜尋（Binary Search）與遞迴排列（Recursive Permutations）
  - 1.3 資料抽象化（Data Abstraction）與抽象資料型別（ADT）正式規格
  - 1.4 空間複雜度（固定部分 + 變動部分，含遞迴堆疊深度分析）與時間複雜度（Step Count 分析）
  - 1.5 漸近表示法（Asymptotic Notations：Big-O、Big-Omega Ω、Big-Theta Θ）正式數學定義與成長率階梯
- **互動元件**：內嵌 **選擇排序／二元搜尋步進模擬器**、**Big-O 成長曲線互動實驗室**、4 題小節 CCQ、全章觀念總整理、**10 題計分可重練測驗**。
- **LabDemo（`LabDemo/u01_basic_concepts/`）**：
  - 視覺化互動網頁：`demo/index.html`（Algorithm Step Simulator & Big-O Explorer）
  - Python 實測腳本：`benchmark/big_o_benchmark.py`（真實計時對比線性搜尋 vs 二元搜尋、選擇排序 vs 內建排序）
  - C 簽退實習套件：`lab01_basic_concepts.md`、`starter.c`、`test_runner.c`、`Makefile`

---

## 4. 維護與驗證指令（純 HTML 免編譯）

所有簡報皆為純 HTML（位於 `DS/Slide/html/`），共用 `DS/assets/ds-manga.css`、`DS/assets/ds-manga.js` 與 `DS/assets/ds-cast.js`，修改後**重新整理瀏覽器即可立即生效**，不需執行 Marp 編譯。

```bash
# 執行 C 簽退實習自動測資（於 DS/ 目錄下）
make -C LabDemo/u00_c_review test-sol
make -C LabDemo/u01_basic_concepts test-sol
make -C LabDemo/u02_arrays test-sol
make -C LabDemo/u03_stacks_queues test-sol
make -C LabDemo/u04_linked_lists test-sol

# 執行 Python 複雜度實測基準
python3 LabDemo/u01_basic_concepts/benchmark/big_o_benchmark.py
```

---

## 5. 外部參考影片與視覺化資源（External Reference Videos）

### 🎬 Learn Data Structures and Algorithms in Python with Visualizations
- **來源**：freeCodeCamp.org（作者：Javid Bodurov）
- **原始連結**：https://youtu.be/ybe6EGe_wjo?si=w85tILm-soJ62RgM
- **用途**：作為各章節（特別是視覺化動畫、記憶體模型、互動教材與補充參考）之分段參考素材。

| 對應本課程章節 | 影片章節主題 | 時間戳記 | 分段直達連結 |
| :---: | :--- | :---: | :--- |
| **Ch01** | Big O Part 1: How to Measure a Program | `0:02:55` | https://youtu.be/ybe6EGe_wjo?t=175 |
| **Ch01** | Big O Part 2: The Dangerous Shapes and the Rules | `0:05:32` | https://youtu.be/ybe6EGe_wjo?t=332 |
| **Ch01** | Recursion: A Function That Calls Itself | `1:37:30` | https://youtu.be/ybe6EGe_wjo?t=5850 |
| **Ch01 / Ch07** | Searching: Finding a Needle Fast | `1:51:16` | https://youtu.be/ybe6EGe_wjo?t=6676 |
| **Ch02** | Arrays Part 1: How Data Lives in Memory | `0:10:37` | https://youtu.be/ybe6EGe_wjo?t=637 |
| **Ch02** | Arrays Part 2: Adding, Removing, and Searching | `0:13:34` | https://youtu.be/ybe6EGe_wjo?t=814 |
| **Ch03** | Stacks Part 1: Last In, First Out | `0:27:14` | https://youtu.be/ybe6EGe_wjo?t=1634 |
| **Ch03** | Stacks Part 2: Where Stacks Live and Balanced Brackets | `0:29:47` | https://youtu.be/ybe6EGe_wjo?t=1787 |
| **Ch03** | Queues: First In, First Out | `0:35:00` | https://youtu.be/ybe6EGe_wjo?t=2100 |
| **Ch04** | Linked Lists Part 1: The Node and the Pointer | `0:19:20` | https://youtu.be/ybe6EGe_wjo?t=1160 |
| **Ch04** | Linked Lists Part 2: Insert, Remove, and the Doubly Linked List | `0:22:05` | https://youtu.be/ybe6EGe_wjo?t=1325 |
| **Ch05** | Trees: Data with Branches | `0:56:09` | https://youtu.be/ybe6EGe_wjo?t=3369 |
| **Ch05** | Heaps: Always the Smallest One First | `1:11:48` | https://youtu.be/ybe6EGe_wjo?t=4308 |
| **Ch06** | Graphs: Everything Is Connected | `1:23:47` | https://youtu.be/ybe6EGe_wjo?t=5027 |
| **Ch07** | Sorting Algorithms | `2:00:29` | https://youtu.be/ybe6EGe_wjo?t=7229 |
| **Ch08** | Hash Tables: The Fastest Search in Programming | `0:42:20` | https://youtu.be/ybe6EGe_wjo?t=2540 |
| **補充 / 總複習** | Problem-Solving Patterns / Interview Problems / Course Review | `2:10:18` | https://youtu.be/ybe6EGe_wjo?t=7818 |
