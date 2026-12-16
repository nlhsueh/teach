#ifndef LAB04_H
#define LAB04_H

typedef struct Node {
    int data;
    struct Node *link;
} Node;

typedef struct DNode {
    struct DNode *llink;
    int data;
    struct DNode *rlink;
} DNode;

Node *list_invert(Node *head);
Node *list_merge_sorted(Node *a, Node *b);
void dinsert(DNode *node, DNode *newnode);
void ddelete(DNode *head, DNode *deleted);

#endif
