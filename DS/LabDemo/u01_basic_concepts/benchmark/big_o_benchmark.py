#!/usr/bin/env python3
"""
Ch01 Empirical Big-O Benchmark (Standard Library Only)
Compares Linear Search O(n) vs Binary Search O(log n),
and Selection Sort O(n^2) vs Built-in Timsort O(n log n).
"""
import bisect
import random
import time


def linear_search(arr, target):
    for i, v in enumerate(arr):
        if v == target:
            return i
    return -1


def binary_search(arr, target):
    lo, hi = 0, len(arr) - 1
    while lo <= hi:
        mid = lo + (hi - lo) // 2
        if arr[mid] == target:
            return mid
        if arr[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1


def selection_sort(arr):
    a = arr[:]
    n = len(a)
    for i in range(n - 1):
        m = i
        for j in range(i + 1, n):
            if a[j] < a[m]:
                m = j
        a[i], a[m] = a[m], a[i]
    return a


def main():
    print("=== 1. Search Benchmark: Linear O(n) vs Binary O(log n) ===")
    print(f"{'n':>10} | {'Linear (ms)':>12} | {'Binary (ms)':>12} | {'Speedup':>10}")
    print("-" * 54)
    for n in [1_000, 10_000, 100_000]:
        data = list(range(n))
        target = -1  # Worst case: not found
        t0 = time.perf_counter()
        for _ in range(50):
            linear_search(data, target)
        t_lin = (time.perf_counter() - t0) * 1000 / 50

        t0 = time.perf_counter()
        for _ in range(500):
            binary_search(data, target)
        t_bin = (time.perf_counter() - t0) * 1000 / 500
        print(f"{n:>10,} | {t_lin:>12.4f} | {t_bin:>12.5f} | {t_lin / max(t_bin, 1e-9):>9.1f}x")

    print("\n=== 2. Sort Benchmark: Selection Sort O(n^2) vs Timsort O(n log n) ===")
    print(f"{'n':>10} | {'Selection (ms)':>14} | {'Timsort (ms)':>14} | {'Speedup':>10}")
    print("-" * 58)
    for n in [500, 1_500, 3_000]:
        data = [random.randint(0, 100_000) for _ in range(n)]
        t0 = time.perf_counter()
        selection_sort(data)
        t_sel = (time.perf_counter() - t0) * 1000

        t0 = time.perf_counter()
        sorted(data)
        t_tim = (time.perf_counter() - t0) * 1000
        print(f"{n:>10,} | {t_sel:>14.3f} | {t_tim:>14.4f} | {t_sel / max(t_tim, 1e-9):>9.1f}x")


if __name__ == "__main__":
    main()
