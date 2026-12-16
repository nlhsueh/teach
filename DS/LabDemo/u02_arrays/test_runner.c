#include <assert.h>
#include <stdio.h>
#include "lab02.h"

int main(void) {
    PolyTerm pa[] = {{3, 1000}, {2, 2}, {1, 0}};
    PolyTerm pb[] = {{-3, 1000}, {5, 50}, {4, 2}};
    PolyTerm pout[10];
    int k = poly_add(pa, 3, pb, 3, pout);
    assert(k == 3);
    assert(pout[0].coef == 5 && pout[0].expon == 50);
    assert(pout[1].coef == 6 && pout[1].expon == 2);
    assert(pout[2].coef == 1 && pout[2].expon == 0);
    printf("[PASS] Test 1: poly_add (with zero-cancellation)\n");

    MatrixTerm ma[] = {
        {6, 6, 8},
        {0, 0, 15}, {0, 3, 22}, {0, 5, -15},
        {1, 1, 11}, {1, 2, 3},
        {2, 3, -6}, {4, 0, 91}, {5, 2, 28}
    };
    MatrixTerm mb[9];
    fast_transpose(ma, mb);
    assert(mb[0].row == 6 && mb[0].col == 6 && mb[0].value == 8);
    assert(mb[1].row == 0 && mb[1].col == 0 && mb[1].value == 15);
    assert(mb[2].row == 0 && mb[2].col == 4 && mb[2].value == 91);
    assert(mb[6].row == 3 && mb[6].col == 0 && mb[6].value == 22);
    assert(mb[8].row == 5 && mb[8].col == 0 && mb[8].value == -15);
    printf("[PASS] Test 2: fast_transpose (Horowitz & Sahni 6x6)\n");

    int fail[10];
    kmp_failure("abcabcacab", fail);
    int exp_fail[] = {-1, -1, -1, 0, 1, 2, 3, -1, 0, 1};
    for (int i = 0; i < 10; i++) assert(fail[i] == exp_fail[i]);
    assert(kmp_match("ababcabcacbab", "abcac") == 5);
    assert(kmp_match("aaaaab", "aaab") == 2);
    assert(kmp_match("abcdef", "xyz") == -1);
    printf("[PASS] Test 3: kmp_failure & kmp_match\n");

    printf("\n🎉 ALL LAB 02 TESTS PASSED! Ready for check-off!\n");
    return 0;
}
