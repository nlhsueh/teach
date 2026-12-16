#include <ctype.h>
#include "lab03.h"

void cq_init(CircularQueue *q) {
    q->front = 0;
    q->rear = 0;
}

int cq_enqueue(CircularQueue *q, int val) {
    int next = (q->rear + 1) % CQ_MAX;
    if (next == q->front) return 0;
    q->rear = next;
    q->data[q->rear] = val;
    return 1;
}

int cq_dequeue(CircularQueue *q, int *out) {
    if (q->front == q->rear) return 0;
    q->front = (q->front + 1) % CQ_MAX;
    if (out) *out = q->data[q->front];
    return 1;
}

int cq_size(const CircularQueue *q) {
    return (q->rear - q->front + CQ_MAX) % CQ_MAX;
}

int eval_postfix(const char *expr) {
    int st[128], top = -1;
    for (int i = 0; expr[i] != '\0'; i++) {
        char c = expr[i];
        if (isspace((unsigned char)c)) continue;
        if (isdigit((unsigned char)c)) {
            st[++top] = c - '0';
        } else {
            int op2 = st[top--];
            int op1 = st[top--];
            if (c == '+') st[++top] = op1 + op2;
            else if (c == '-') st[++top] = op1 - op2;
            else if (c == '*') st[++top] = op1 * op2;
            else if (c == '/') st[++top] = op1 / op2;
        }
    }
    return (top >= 0) ? st[top] : 0;
}

static int isp(char c) {
    if (c == '(') return 0;
    if (c == '+' || c == '-') return 12;
    if (c == '*' || c == '/') return 13;
    return -1;
}

static int icp(char c) {
    if (c == '(') return 20;
    if (c == '+' || c == '-') return 12;
    if (c == '*' || c == '/') return 13;
    return -1;
}

void infix_to_postfix(const char *infix, char *out) {
    char st[128];
    int top = -1, k = 0;
    for (int i = 0; infix[i] != '\0'; i++) {
        char c = infix[i];
        if (isspace((unsigned char)c)) continue;
        if (isalnum((unsigned char)c)) {
            out[k++] = c;
        } else if (c == ')') {
            while (top >= 0 && st[top] != '(') out[k++] = st[top--];
            if (top >= 0) top--;
        } else {
            while (top >= 0 && isp(st[top]) >= icp(c)) out[k++] = st[top--];
            st[++top] = c;
        }
    }
    while (top >= 0) out[k++] = st[top--];
    out[k] = '\0';
}
