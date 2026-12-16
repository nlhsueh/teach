#include <stdlib.h>
#include "lab00.h"

void swap_int(int *a, int *b) {
    if (!a || !b) return;
    int tmp = *a;
    *a = *b;
    *b = tmp;
}

int *create_scaled_array(int n, int factor) {
    if (n <= 0) return NULL;
    int *arr = (int *)malloc((size_t)n * sizeof(int));
    if (!arr) return NULL;
    for (int i = 0; i < n; i++) {
        arr[i] = i * factor;
    }
    return arr;
}

void prepend_node(Node **head, int val) {
    if (!head) return;
    Node *node = (Node *)malloc(sizeof(Node));
    if (!node) return;
    node->data = val;
    node->next = *head;
    *head = node;
}

void free_list(Node **head) {
    if (!head) return;
    Node *cur = *head;
    while (cur != NULL) {
        Node *next = cur->next;
        free(cur);
        cur = next;
    }
    *head = NULL;
}
