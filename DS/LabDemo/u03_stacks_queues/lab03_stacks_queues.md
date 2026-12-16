# Lab 03：環狀佇列、中序轉後序與後序求值簽退實習

- **實習時間**：2 小時（電腦教室，完成並通過全部自動測資後簽退）
- **互動實驗室**：開啟 [`demo/index.html`](demo/index.html) 體驗雙堆疊 Undo/Redo 編輯器與即時中序轉後序計算機。

## 必做實作項目（編輯 `starter.c`）

1. `void cq_init(CircularQueue *q)`、`int cq_enqueue(CircularQueue *q, int val)`、`int cq_dequeue(CircularQueue *q, int *out)`、`int cq_size(const CircularQueue *q)`：實作犧牲一格的環狀佇列（滿回傳 `0`、空回傳 `0`、成功回傳 `1`）。
2. `int eval_postfix(const char *expr)`：使用堆疊計算單數位後序運算式（支援 `+`, `-`, `*`, `/` 整數運算，忽略空白）。
3. `void infix_to_postfix(const char *infix, char *out)`：以 `isp`/`icp` 優先權將含括號中序式轉為後序字串（不含空白）。

## 自動驗收指令

```bash
cd LabDemo/u03_stacks_queues
make test          # 測試你的 starter.c
make test-sol      # 檢視參考解答執行結果
```
