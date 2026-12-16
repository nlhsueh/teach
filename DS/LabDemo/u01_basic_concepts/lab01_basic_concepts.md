# Lab 01：基本演算法實作與 Big-O 效能實測簽退實習

- **實習時間**：2 小時（電腦教室，完成 C 實作並通過自動測資後簽退）
- **互動實驗室**：開啟 [`demo/index.html`](demo/index.html) 觀察選擇排序、二元搜尋與 Big-O 曲線。
- **Python 真實計時實測**：執行 `python3 benchmark/big_o_benchmark.py`，親眼觀察 `O(n)` vs `O(log n)` 與 `O(n^2)` vs `O(n log n)` 的秒數差距。

## 必做實作項目（編輯 `starter.c`）

1. `void selection_sort(int list[], int n)`：以選擇排序將陣列由小到大排序。
2. `int binary_search_rec(const int list[], int target, int left, int right)`：以遞迴版二元搜尋回傳目標索引（找不到回傳 `-1`），中點須採防溢位寫法。
3. `int count_permutations(char *str, int i, int n)`：實作遞迴排列並回傳總排列數（`n!`），注意回溯復原。

## 自動驗收指令

```bash
cd LabDemo/u01_basic_concepts
make test          # 測試你的 starter.c
make test-sol      # 檢視參考解答執行結果
```
