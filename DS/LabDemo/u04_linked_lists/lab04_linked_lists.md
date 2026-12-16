# Lab 04：鏈結串列反轉、有序合併與雙向鏈結串列簽退實習

- **實習時間**：2 小時（電腦教室，完成並通過全部自動測資後簽退）
- **互動實驗室**：開啟 [`demo/index.html`](demo/index.html) 體驗環狀雙向音樂播放清單與單向串列即時反轉。

## 必做實作項目（編輯 `starter.c`）

1. `Node *list_invert(Node *head)`：以三指標（`trail`, `middle`, `lead`）原地反轉單向鏈結串列（時間 `O(n)`、空間 `O(1)`），回傳新頭指標。
2. `Node *list_merge_sorted(Node *a, Node *b)`：將兩條遞增排序的單向鏈結串列原地合併為一條有序串列（不另外 `malloc` 節點），回傳新頭指標。
3. `void dinsert(DNode *node, DNode *newnode)` 與 `void ddelete(DNode *head, DNode *deleted)`：實作環狀雙向鏈結串列的插入與 `O(1)` 刪除（`deleted == head` 時不可刪除）。

## 自動驗收指令

```bash
cd LabDemo/u04_linked_lists
make test          # 測試你的 starter.c
make test-sol      # 檢視參考解答執行結果
```
