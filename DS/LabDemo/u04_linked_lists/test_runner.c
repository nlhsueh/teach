#include <assert.h>
#include <stdio.h>
#include <stdlib.h>
#include "lab04.h"

static Node *make_list(const int arr[], int n) {
    Node *head = NULL;
    for (int i = n - 1; i >= 0; i--) {
        Node *node = (Node *)malloc(sizeof(Node));
        node->data = arr[i];
        node->link = head;
        head = node;
    }
    return head;
}

static void free_slist(Node *h) {
    while (h) { Node *nxt = h->link; free(h); h = nxt; }
}

int main(void) {
    int a1[] = {10, 20, 30, 40};
    Node *h = make_list(a1, 4);
    h = list_invert(h);
    assert(h->data == 40 && h->link->data == 30 && h->link->link->data == 20 && h->link->link->link->data == 10);
    assert(h->link->link->link->link == NULL);
    free_slist(h);
    printf("[PASS] Test 1: list_invert (3-pointer in-place)\n");

    int x[] = {1, 4, 7}, y[] = {2, 3, 8, 9};
    Node *m = list_merge_sorted(make_list(x, 3), make_list(y, 4));
    int exp[] = {1, 2, 3, 4, 7, 8, 9};
    Node *cur = m;
    for (int i = 0; i < 7; i++) { assert(cur && cur->data == exp[i]); cur = cur->link; }
    assert(cur == NULL);
    free_slist(m);
    printf("[PASS] Test 2: list_merge_sorted\n");

    DNode *head = (DNode *)malloc(sizeof(DNode));
    head->llink = head; head->rlink = head; head->data = -1;
    DNode *n1 = (DNode *)malloc(sizeof(DNode)); n1->data = 100;
    DNode *n2 = (DNode *)malloc(sizeof(DNode)); n2->data = 200;
    dinsert(head, n1);
    dinsert(n1, n2);
    assert(head->rlink == n1 && n1->rlink == n2 && n2->rlink == head);
    assert(head->llink == n2 && n2->llink == n1 && n1->llink == head);
    ddelete(head, n1);
    assert(head->rlink == n2 && n2->llink == head);
    ddelete(head, head); /* Must not delete header */
    ddelete(head, n2);
    assert(head->rlink == head && head->llink == head);
    free(head);
    printf("[PASS] Test 3: dinsert & ddelete (circular doubly linked)\n");

    printf("\n🎉 ALL LAB 04 TESTS PASSED! Ready for check-off!\n");
    return 0;
}
