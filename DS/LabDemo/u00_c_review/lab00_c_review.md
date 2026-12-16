# Lab 00：資料結構必備 C 語言指標與動態記憶體簽退實習

- **實習時間**：2 小時（電腦教室，完成並通過全部自動測資即可口頭簽退）
- **互動沙盒**：開啟 [`demo/index.html`](demo/index.html) 觀察 Stack / Heap 與二級指標運作。

## 必做實作項目（編輯 `starter.c`）

1. `void swap_int(int *a, int *b)`：使用指標交換兩個整數變數的內容。
2. `int *create_scaled_array(int n, int factor)`：使用 `malloc` 配置長度 `n` 的整數陣列，並將 `arr[i]` 設為 `i * factor`（若 `n <= 0` 回傳 `NULL`）。
3. `void prepend_node(Node **head, int val)`：使用二級指標將新配置之 `Node` 插入串列最前端。
4. `void free_list(Node **head)`：安全釋放整條鏈結串列所有節點，並將 `*head` 設為 `NULL`。

## 自動驗收指令

```bash
cd LabDemo/u00_c_review
make test          # 測試你的 starter.c
make test-sol      # 檢視參考解答執行結果（助教／教師用）
```
