#ifndef LAB02_H
#define LAB02_H

#define MAX_COL 100

typedef struct {
    int coef;
    int expon;
} PolyTerm;

typedef struct {
    int row;
    int col;
    int value;
} MatrixTerm;

int poly_add(const PolyTerm a[], int na, const PolyTerm b[], int nb, PolyTerm out[]);
void fast_transpose(const MatrixTerm a[], MatrixTerm b[]);
void kmp_failure(const char *pat, int failure[]);
int kmp_match(const char *str, const char *pat);

#endif
