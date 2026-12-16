#include "lab01.h"

void selection_sort(int list[], int n) {
    for (int i = 0; i < n - 1; i++) {
        int min = i;
        for (int j = i + 1; j < n; j++) {
            if (list[j] < list[min]) min = j;
        }
        int tmp = list[i];
        list[i] = list[min];
        list[min] = tmp;
    }
}

int binary_search_rec(const int list[], int target, int left, int right) {
    if (left > right) return -1;
    int mid = left + (right - left) / 2;
    if (list[mid] == target) return mid;
    if (list[mid] < target) return binary_search_rec(list, target, mid + 1, right);
    return binary_search_rec(list, target, left, mid - 1);
}

int count_permutations(char *str, int i, int n) {
    if (i == n) return 1;
    int total = 0;
    for (int j = i; j <= n; j++) {
        char tmp = str[i]; str[i] = str[j]; str[j] = tmp;
        total += count_permutations(str, i + 1, n);
        tmp = str[i]; str[i] = str[j]; str[j] = tmp;
    }
    return total;
}
