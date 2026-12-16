#include <assert.h>
#include <stdio.h>
#include <string.h>
#include "lab03.h"

int main(void) {
    CircularQueue q;
    cq_init(&q);
    int out = 0;
    assert(cq_dequeue(&q, &out) == 0);
    for (int i = 1; i <= 5; i++) assert(cq_enqueue(&q, i * 10) == 1);
    assert(cq_enqueue(&q, 60) == 0); /* Full at MAX - 1 = 5 */
    assert(cq_size(&q) == 5);
    assert(cq_dequeue(&q, &out) == 1 && out == 10);
    assert(cq_dequeue(&q, &out) == 1 && out == 20);
    assert(cq_enqueue(&q, 60) == 1); /* Wrap-around! */
    assert(cq_size(&q) == 4);
    printf("[PASS] Test 1: CircularQueue (wrap-around & 1-slot full)\n");

    assert(eval_postfix("6 2 / 3 - 4 2 * +") == 8);
    assert(eval_postfix("5 3 - 8 2 / *") == 8);
    assert(eval_postfix("9 3 / 2 + 4 *") == 20);
    printf("[PASS] Test 2: eval_postfix\n");

    char buf[128];
    infix_to_postfix("a*(b+c)-d", buf);
    assert(strcmp(buf, "abc+*d-") == 0);
    infix_to_postfix("(5+3)*(8-2)/4", buf);
    assert(strcmp(buf, "53+82-*4/") == 0);
    assert(eval_postfix(buf) == 12);
    printf("[PASS] Test 3: infix_to_postfix & pipeline eval\n");

    printf("\n🎉 ALL LAB 03 TESTS PASSED! Ready for check-off!\n");
    return 0;
}
