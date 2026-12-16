#include <string.h>
#include "lab02.h"

int poly_add(const PolyTerm a[], int na, const PolyTerm b[], int nb, PolyTerm out[]) {
    /* TODO: 雙指標合併稀疏多項式 a 與 b 至 out，回傳項數 */
    (void)a; (void)na; (void)b; (void)nb; (void)out;
    return 0;
}

void fast_transpose(const MatrixTerm a[], MatrixTerm b[]) {
    /* TODO: 以 rowTerms 與 startingPos 實作 O(cols + terms) 快速轉置 */
    (void)a; (void)b;
}

void kmp_failure(const char *pat, int failure[]) {
    /* TODO: 計算 0-indexed 失敗函數 failure[] */
    (void)pat; (void)failure;
}

int kmp_match(const char *str, const char *pat) {
    /* TODO: 實作 KMP 配對，回傳首次出現索引或 -1 */
    (void)str; (void)pat;
    return -1;
}
