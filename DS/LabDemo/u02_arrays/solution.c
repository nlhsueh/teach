#include <stdlib.h>
#include <string.h>
#include "lab02.h"

int poly_add(const PolyTerm a[], int na, const PolyTerm b[], int nb, PolyTerm out[]) {
    int i = 0, j = 0, k = 0;
    while (i < na && j < nb) {
        if (a[i].expon > b[j].expon) {
            out[k++] = a[i++];
        } else if (a[i].expon < b[j].expon) {
            out[k++] = b[j++];
        } else {
            int sum = a[i].coef + b[j].coef;
            if (sum != 0) {
                out[k].coef = sum;
                out[k].expon = a[i].expon;
                k++;
            }
            i++; j++;
        }
    }
    while (i < na) out[k++] = a[i++];
    while (j < nb) out[k++] = b[j++];
    return k;
}

void fast_transpose(const MatrixTerm a[], MatrixTerm b[]) {
    int rowTerms[MAX_COL] = {0}, startingPos[MAX_COL];
    int numCols = a[0].col, numTerms = a[0].value;
    b[0].row = numCols;
    b[0].col = a[0].row;
    b[0].value = numTerms;
    if (numTerms <= 0) return;

    for (int i = 1; i <= numTerms; i++) rowTerms[a[i].col]++;
    startingPos[0] = 1;
    for (int i = 1; i < numCols; i++) startingPos[i] = startingPos[i - 1] + rowTerms[i - 1];
    for (int i = 1; i <= numTerms; i++) {
        int j = startingPos[a[i].col]++;
        b[j].row = a[i].col;
        b[j].col = a[i].row;
        b[j].value = a[i].value;
    }
}

void kmp_failure(const char *pat, int failure[]) {
    int n = (int)strlen(pat);
    if (n <= 0) return;
    failure[0] = -1;
    for (int j = 1; j < n; j++) {
        int i = failure[j - 1];
        while (pat[j] != pat[i + 1] && i >= 0) i = failure[i];
        failure[j] = (pat[j] == pat[i + 1]) ? i + 1 : -1;
    }
}

int kmp_match(const char *str, const char *pat) {
    int lens = (int)strlen(str), lenp = (int)strlen(pat);
    if (lenp == 0) return 0;
    int *failure = (int *)malloc((size_t)lenp * sizeof(int));
    if (!failure) return -1;
    kmp_failure(pat, failure);
    int i = 0, j = 0;
    while (i < lens && j < lenp) {
        if (str[i] == pat[j]) { i++; j++; }
        else if (j == 0) { i++; }
        else { j = failure[j - 1] + 1; }
    }
    free(failure);
    return (j == lenp) ? (i - lenp) : -1;
}
