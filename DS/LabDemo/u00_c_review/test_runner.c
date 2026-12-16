#include <assert.h>
#include <stdio.h>
#include <stdlib.h>
#include "lab00.h"

int main(void) {
    int x = 15, y = 42;
    swap_int(&x, &y);
    assert(x == 42 && y == 15);
    printf("[PASS] Test 1: swap_int\n");

    int *arr = create_scaled_array(5, 3);
    assert(arr != NULL);
    for (int i = 0; i < 5; i++) assert(arr[i] == i * 3);
    free(arr);
    assert(create_scaled_array(0, 5) == NULL);
    printf("[PASS] Test 2: create_scaled_array\n");

    Node *head = NULL;
    prepend_node(&head, 10);
    prepend_node(&head, 20);
    prepend_node(&head, 30);
    assert(head != NULL && head->data == 30);
    assert(head->next != NULL && head->next->data == 20);
    assert(head->next->next != NULL && head->next->next->data == 10);
    assert(head->next->next->next == NULL);
    printf("[PASS] Test 3: prepend_node (double pointer)\n");

    free_list(&head);
    assert(head == NULL);
    printf("[PASS] Test 4: free_list (nullified & leak-free)\n");

    printf("\n🎉 ALL LAB 00 TESTS PASSED! Ready for check-off!\n");
    return 0;
}
