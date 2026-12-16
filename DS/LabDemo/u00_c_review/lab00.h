#ifndef LAB00_H
#define LAB00_H

typedef struct Node {
    int data;
    struct Node *next;
} Node;

void swap_int(int *a, int *b);
int *create_scaled_array(int n, int factor);
void prepend_node(Node **head, int val);
void free_list(Node **head);

#endif
