#ifndef LAB03_H
#define LAB03_H

#define CQ_MAX 6

typedef struct {
    int data[CQ_MAX];
    int front;
    int rear;
} CircularQueue;

void cq_init(CircularQueue *q);
int cq_enqueue(CircularQueue *q, int val);
int cq_dequeue(CircularQueue *q, int *out);
int cq_size(const CircularQueue *q);

int eval_postfix(const char *expr);
void infix_to_postfix(const char *infix, char *out);

#endif
