# Lab 02：多項式相加、稀疏矩陣快速轉置與 KMP 簽退實習

- **實習時間**：2 小時（電腦教室，完成並通過全部自動測資後簽退）
- **互動實驗室**：開啟 [`demo/index.html`](demo/index.html) 自由實驗 KMP 失敗函數與 6×6 快速轉置。

## 必做實作項目（編輯 `starter.c`）

1. `int poly_add(const PolyTerm a[], int na, const PolyTerm b[], int nb, PolyTerm out[])`：將兩稀疏多項式以雙指標合併相加，結果寫入 `out[]`（相消為 0 不寫入），回傳結果項數。
2. `void fast_transpose(const MatrixTerm a[], MatrixTerm b[])`：在 `O(cols + terms)` 時間內完成稀疏矩陣三元組快速轉置。
3. `void kmp_failure(const char *pat, int failure[])` 與 `int kmp_match(const char *str, const char *pat)`：實作 Horowitz & Sahni 0-indexed KMP 失敗函數與線性時間模式配對。

## 自動驗收指令

```bash
cd LabDemo/u02_arrays
make test          # 測試你的 starter.c
make test-sol      # 檢視參考解答執行結果
```
