#include <stdlib.h>
#include "lab04.h"

Node *list_invert(Node *head) {
    Node *middle = NULL, *trail = NULL;
    while (head != NULL) {
        trail = middle;
        middle = head;
        head = head->link;
        middle->link = trail;
    }
    return middle;
}

Node *list_merge_sorted(Node *a, Node *b) {
    Node dummy = {0, NULL};
    Node *tail = &dummy;
    while (a != NULL && b != NULL) {
        if (a->data <= b->data) { tail->link = a; a = a->link; }
        else                    { tail->link = b; b = b->link; }
        tail = tail->link;
    }
    tail->link = (a != NULL) ? a : b;
    return dummy.link;
}

void dinsert(DNode *node, DNode *newnode) {
    if (!node || !newnode) return;
    newnode->llink = node;
    newnode->rlink = node->rlink;
    node->rlink->llink = newnode;
    node->rlink = newnode;
}

void ddelete(DNode *head, DNode *deleted) {
    if (!head || !deleted || deleted == head) return;
    deleted->llink->rlink = deleted->rlink;
    deleted->rlink->llink = deleted->llink;
    free(deleted);
}
