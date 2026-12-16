#include <assert.h>
#include <stdio.h>
#include <string.h>
#include "lab01.h"

int main(void) {
    int a[] = {29, 10, 14, 37, 13};
    int expected[] = {10, 13, 14, 29, 37};
    selection_sort(a, 5);
    for (int i = 0; i < 5; i++) assert(a[i] == expected[i]);
    printf("[PASS] Test 1: selection_sort\n");

    assert(binary_search_rec(a, 29, 0, 4) == 3);
    assert(binary_search_rec(a, 10, 0, 4) == 0);
    assert(binary_search_rec(a, 99, 0, 4) == -1);
    printf("[PASS] Test 2: binary_search_rec\n");

    char s[] = "abcd";
    int cnt = count_permutations(s, 0, 3);
    assert(cnt == 24);
    assert(strcmp(s, "abcd") == 0); /* 確認回溯有正確復原原字串 */
    printf("[PASS] Test 3: count_permutations (4! = 24 & backtracked cleanly)\n");

    printf("\n🎉 ALL LAB 01 TESTS PASSED! Ready for check-off!\n");
    return 0;
}
