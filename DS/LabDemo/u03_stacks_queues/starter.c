#include "lab03.h"

void cq_init(CircularQueue *q) {
    /* TODO: 初始化 front 與 rear 為 0 */
    (void)q;
}

int cq_enqueue(CircularQueue *q, int val) {
    /* TODO: 環狀入隊，已滿回傳 0，成功回傳 1 */
    (void)q; (void)val;
    return 0;
}

int cq_dequeue(CircularQueue *q, int *out) {
    /* TODO: 環狀出隊，空回傳 0，成功寫入 *out 並回傳 1 */
    (void)q; (void)out;
    return 0;
}

int cq_size(const CircularQueue *q) {
    /* TODO: 回傳目前佇列元素個數 */
    (void)q;
    return 0;
}

int eval_postfix(const char *expr) {
    /* TODO: 單數位後序運算式求值 */
    (void)expr;
    return 0;
}

void infix_to_postfix(const char *infix, char *out) {
    /* TODO: 含括號中序轉後序，結果寫入 out */
    (void)infix;
    out[0] = '\0';
}
