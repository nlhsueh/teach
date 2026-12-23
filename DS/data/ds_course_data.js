/* DS (Data Structures in C) · Ch 01 & Ch 02 Pilot Interactive LMS Data */
window.NLH_COURSE_LMS_DATA = {
  courseId: 'ds',
  courseTitle: '資料結構 Data Structures (C 語言)',
  chapters: [
    {
      id: 'ch01',
      num: 'Ch 01',
      shortTitle: '基本觀念與演算法',
      title: 'Ch 01：基本觀念、Big-O 與遞迴演算法',
      units: [
        {
          id: 'u1-1',
          code: '1.1',
          title: '演算法分析、Big-O 與互動視覺化',
          pages: [
            {
              id: 'ds_1_1_slide',
              kind: 'slide',
              icon: '🎞️',
              shortLabel: '課程投影片',
              title: 'Ch 01 課程投影片（基本觀念、時間複雜度與遞迴）',
              src: './Slide/html/slide01t_intro.html',
              introHtml: '<p>本單元從資料結構與演算法的定義出發，建立時間／空間複雜度（Big-O）與遞迴分析的核心直覺。</p>'
            },
            {
              id: 'ds_1_1_demo',
              kind: 'demo',
              icon: '🎮',
              shortLabel: '演算法互動 Demo',
              title: '選擇排序、二元搜尋與 Big-O 成長曲線互動實驗室',
              src: './LabDemo/u01_basic_concepts/demo/index.html',
              introHtml: '<p>動手調整資料量 <code>n</code>，直觀比較 <code>O(log n)</code>、<code>O(n)</code> 與 <code>O(n²)</code> 的步數差距，並操作選擇排序與二元搜尋動畫。</p>'
            }
          ]
        },
        {
          id: 'u1-2',
          code: '1.2',
          title: 'C 語言逐行追蹤：選擇排序與二元搜尋',
          pages: [
            {
              id: 'ds_1_2_selsort',
              kind: 'trace',
              icon: '⚡',
              shortLabel: '選擇排序追蹤',
              title: 'C 語言逐行追蹤：Selection Sort（選擇排序）',
              lang: 'C',
              introHtml: '<p>點擊 <strong>▶ 下一步</strong> 逐步觀察每回合如何找出最小值索引 <code>min_idx</code> 並與 <code>list[i]</code> 交換，右側同步呈現記憶體陣列狀態。</p>',
              codeText: [
                'void selection_sort(int list[], int n) {',
                '    for (int i = 0; i < n - 1; i++) {',
                '        int min_idx = i;',
                '        for (int j = i + 1; j < n; j++) {',
                '            if (list[j] < list[min_idx])',
                '                min_idx = j;',
                '        }',
                '        int tmp = list[i];',
                '        list[i] = list[min_idx];',
                '        list[min_idx] = tmp;',
                '    }',
                '}'
              ].join('\n'),
              steps: [
                { line: 2, vars: { i: 0, n: 4 }, array: [29, 10, 14, 7], arrayLabel: 'list[] (n=4)', highlight: [0], sorted: [], note: '第 1 回合開始（i = 0），準備為位置 [0] 找最小值。', stdout: '' },
                { line: 3, vars: { i: 0, min_idx: 0 }, array: [29, 10, 14, 7], arrayLabel: 'list[]', highlight: [0], sorted: [], note: '先假設 list[0] = 29 是目前最小值（min_idx = 0）。', stdout: '' },
                { line: 5, vars: { i: 0, j: 1, min_idx: 0 }, array: [29, 10, 14, 7], arrayLabel: 'list[]', highlight: [0, 1], sorted: [], note: '比較 list[1]=10 < list[0]=29 成立！更新 min_idx = 1。', stdout: '' },
                { line: 6, vars: { i: 0, j: 1, min_idx: 1 }, array: [29, 10, 14, 7], arrayLabel: 'list[]', highlight: [1], sorted: [], note: '目前最小值為 list[1] = 10。', stdout: '' },
                { line: 5, vars: { i: 0, j: 2, min_idx: 1 }, array: [29, 10, 14, 7], arrayLabel: 'list[]', highlight: [1, 2], sorted: [], note: '比較 list[2]=14 < list[1]=10 不成立，min_idx 維持 1。', stdout: '' },
                { line: 5, vars: { i: 0, j: 3, min_idx: 1 }, array: [29, 10, 14, 7], arrayLabel: 'list[]', highlight: [1, 3], sorted: [], note: '比較 list[3]=7 < list[1]=10 成立！更新 min_idx = 3。', stdout: '' },
                { line: 10, vars: { i: 0, min_idx: 3, tmp: 29 }, array: [7, 10, 14, 29], arrayLabel: 'list[]', highlight: [0, 3], sorted: [0], note: '交換 list[0] 與 list[3]：最小值 7 已就位至索引 [0]！', stdout: 'Pass 1: [7, 10, 14, 29]' },
                { line: 2, vars: { i: 1, min_idx: 1 }, array: [7, 10, 14, 29], arrayLabel: 'list[]', highlight: [1], sorted: [0], note: '第 2 回合（i = 1）：檢查 [1..3]，最小值已是 list[1]=10。', stdout: 'Pass 1: [7, 10, 14, 29]' },
                { line: 10, vars: { i: 1, min_idx: 1 }, array: [7, 10, 14, 29], arrayLabel: 'list[]', highlight: [1], sorted: [0, 1], note: '10 固定於索引 [1]。', stdout: 'Pass 1: [7, 10, 14, 29]\nPass 2: [7, 10, 14, 29]' },
                { line: 0, vars: { i: 3, status: 'Done' }, array: [7, 10, 14, 29], arrayLabel: 'list[] (已排序完成)', highlight: [], sorted: [0, 1, 2, 3], note: '排序完成！共比較 n(n-1)/2 次，時間複雜度為 O(n²)。', stdout: 'Pass 1: [7, 10, 14, 29]\nPass 2: [7, 10, 14, 29]\nPass 3: [7, 10, 14, 29]\nSorted: 7 10 14 29' }
              ]
            },
            {
              id: 'ds_1_2_bsearch',
              kind: 'trace',
              icon: '⚡',
              shortLabel: '二元搜尋追蹤',
              title: 'C 語言逐行追蹤：Recursive Binary Search（遞迴二元搜尋）',
              lang: 'C',
              introHtml: '<p>觀察 <code>mid = left + (right - left) / 2</code> 如何避免整數溢位，以及每次遞迴如何將搜尋區間直接砍半（<code>O(log n)</code>）。</p>',
              codeText: [
                'int binary_search(const int a[], int target, int left, int right) {',
                '    if (left > right) return -1;',
                '    int mid = left + (right - left) / 2;',
                '    if (a[mid] == target) return mid;',
                '    if (a[mid] > target)',
                '        return binary_search(a, target, left, mid - 1);',
                '    return binary_search(a, target, mid + 1, right);',
                '}'
              ].join('\n'),
              steps: [
                { line: 2, vars: { target: 23, left: 0, right: 6 }, array: [4, 8, 15, 16, 23, 42, 50], arrayLabel: '已排序陣列 a[]', highlight: [0, 6], sorted: [], note: '搜尋目標 target = 23，初始區間 [0..6]。', stdout: '' },
                { line: 3, vars: { target: 23, left: 0, right: 6, mid: 3 }, array: [4, 8, 15, 16, 23, 42, 50], arrayLabel: 'a[] (mid=3)', highlight: [3], sorted: [], note: '計算中點 mid = 0 + (6 - 0) / 2 = 3，檢查 a[3] = 16。', stdout: '' },
                { line: 7, vars: { target: 23, left: 0, right: 6, mid: 3, 'a[mid]': 16 }, array: [4, 8, 15, 16, 23, 42, 50], arrayLabel: 'a[]', highlight: [4, 5, 6], sorted: [], note: 'a[3] = 16 < 23，捨棄左半部！遞迴搜尋右半部 [mid+1..right] = [4..6]。', stdout: 'Call 1: left=0, right=6, mid=3 (a[3]=16 < 23)' },
                { line: 3, vars: { target: 23, left: 4, right: 6, mid: 5 }, array: [4, 8, 15, 16, 23, 42, 50], arrayLabel: 'a[] (mid=5)', highlight: [5], sorted: [], note: '第 2 層遞迴：mid = 4 + (6 - 4) / 2 = 5，檢查 a[5] = 42。', stdout: 'Call 1: left=0, right=6, mid=3 (a[3]=16 < 23)' },
                { line: 6, vars: { target: 23, left: 4, right: 6, mid: 5, 'a[mid]': 42 }, array: [4, 8, 15, 16, 23, 42, 50], arrayLabel: 'a[]', highlight: [4], sorted: [], note: 'a[5] = 42 > 23，捨棄右半部！遞迴搜尋 [4..4]。', stdout: 'Call 1: left=0, right=6, mid=3 (a[3]=16 < 23)\nCall 2: left=4, right=6, mid=5 (a[5]=42 > 23)' },
                { line: 4, vars: { target: 23, left: 4, right: 4, mid: 4, 'a[mid]': 23 }, array: [4, 8, 15, 16, 23, 42, 50], arrayLabel: 'a[] (找到目標！)', highlight: [], sorted: [4], note: 'a[4] == 23 命中目標！僅用 3 次比較即回傳索引 4。', stdout: 'Call 1: left=0, right=6, mid=3 (a[3]=16 < 23)\nCall 2: left=4, right=6, mid=5 (a[5]=42 > 23)\nFound 23 at index 4!' }
              ]
            },
            {
              id: 'ds_1_2_quiz',
              kind: 'quiz',
              icon: '❓',
              shortLabel: '自我測驗',
              title: 'Ch 01 概念核對問答 (CCQ)',
              questions: [
                {
                  prompt: '在 C 語言實作二元搜尋時，為何建議寫 mid = left + (right - left) / 2 而非 (left + right) / 2？',
                  options: [
                    'A) 避免 left 與 right 皆接近 INT_MAX 時相加發生整數溢位',
                    'B) 避免當陣列元素個數為偶數時產生小數點無條件進位錯誤',
                    'C) 讓編譯器在編譯時期直接將除法最佳化為線性搜尋運算',
                    'D) 確保未排序陣列也能透過位元運算找到正確中點位置'
                  ],
                  answer: 0,
                  explanation: '當 left 與 right 都很大時，left + right 可能超過 32-bit int 上限（2,147,483,647）而溢位變負數；改寫為 left + (right - left) / 2 數學等價且完全防溢位。'
                },
                {
                  prompt: '對長度 n = 1,024 的已排序陣列執行二元搜尋，最壞情況下大約只需比較幾次？',
                  options: [
                    'A) 約 512 次',
                    'B) 約 11 次（O(log₂ n)）',
                    'C) 約 1,024 次',
                    'D) 約 32 次（O(√n)）'
                  ],
                  answer: 1,
                  explanation: '2¹⁰ = 1,024，每次比較都將搜尋範圍減半，因此最多僅需 ⌊log₂(1024)⌋ + 1 = 11 次比較即可確定結果。'
                }
              ]
            }
          ]
        }
      ]
    },
    {
      id: 'ch02',
      num: 'Ch 02',
      shortTitle: '陣列、矩陣與 KMP',
      title: 'Ch 02：陣列、結構、多項式、稀疏矩陣與 KMP',
      units: [
        {
          id: 'u2-1',
          code: '2.1',
          title: '陣列記憶體佈局、結構與互動實驗室',
          pages: [
            {
              id: 'ds_2_1_slide',
              kind: 'slide',
              icon: '🎞️',
              shortLabel: '課程投影片',
              title: 'Ch 02 課程投影片（陣列、多項式、稀疏矩陣與 KMP）',
              src: './Slide/html/slide02t_arrays.html',
              introHtml: '<p>掌握 C 語言連續記憶體位址（Row-major）、<code>struct</code> 封裝稀疏資料，以及線性時間字串比對演算法 KMP。</p>'
            },
            {
              id: 'ds_2_1_demo',
              kind: 'demo',
              icon: '🎮',
              shortLabel: 'KMP 與轉置 Demo',
              title: 'KMP 失敗函數與 6×6 稀疏矩陣快速轉置互動實驗室',
              src: './LabDemo/u02_arrays/demo/index.html',
              introHtml: '<p>自由輸入任意模式字串觀察 KMP <code>failure[]</code> 計算，並逐步操作 6×6 稀疏矩陣 <code>O(cols + terms)</code> 快速轉置。</p>'
            }
          ]
        },
        {
          id: 'u2-2',
          code: '2.2',
          title: 'C 語言逐行追蹤：快速轉置與 KMP 失敗函數',
          pages: [
            {
              id: 'ds_2_2_kmp',
              kind: 'trace',
              icon: '⚡',
              shortLabel: 'KMP 失敗函數',
              title: 'C 語言逐行追蹤：KMP failure[] 失敗函數建構',
              lang: 'C',
              introHtml: '<p>以模式字串 <code>pat = "ababa"</code> 為例，逐步追蹤 <code>failure[j]</code> 如何利用前綴與後綴重疊資訊，在 <code>O(m)</code> 時間完成建表。</p>',
              codeText: [
                'void kmp_failure(const char *pat, int failure[]) {',
                '    int n = strlen(pat);',
                '    failure[0] = -1;',
                '    for (int j = 1; j < n; j++) {',
                '        int i = failure[j - 1];',
                '        while (pat[j] != pat[i + 1] && i >= 0)',
                '            i = failure[i];',
                '        if (pat[j] == pat[i + 1])',
                '            failure[j] = i + 1;',
                '        else',
                '            failure[j] = -1;',
                '    }',
                '}'
              ].join('\n'),
              steps: [
                { line: 3, vars: { pat: '"ababa"', n: 5 }, array: [-1, '?', '?', '?', '?'], arrayLabel: 'failure[] (0-indexed)', highlight: [0], sorted: [0], note: '初始化 failure[0] = -1，代表第 0 個字元沒有更短真前綴。', stdout: '' },
                { line: 4, vars: { j: 1, 'pat[1]': "'b'", i: -1 }, array: [-1, '?', '?', '?', '?'], arrayLabel: 'failure[]', highlight: [1], sorted: [0], note: 'j = 1：i = failure[0] = -1，比較 pat[1]=\'b\' 與 pat[0]=\'a\' 不相等。', stdout: '' },
                { line: 11, vars: { j: 1, 'failure[1]': -1 }, array: [-1, -1, '?', '?', '?'], arrayLabel: 'failure[]', highlight: [1], sorted: [0, 1], note: '不相等，故 failure[1] = -1。', stdout: 'failure[1] = -1' },
                { line: 8, vars: { j: 2, 'pat[2]': "'a'", i: -1, 'pat[0]': "'a'" }, array: [-1, -1, '?', '?', '?'], arrayLabel: 'failure[]', highlight: [2], sorted: [0, 1], note: 'j = 2：pat[2]=\'a\' == pat[0]=\'a\' 匹配！', stdout: 'failure[1] = -1' },
                { line: 9, vars: { j: 2, 'failure[2]': 0 }, array: [-1, -1, 0, '?', '?'], arrayLabel: 'failure[]', highlight: [2], sorted: [0, 1, 2], note: 'failure[2] = i + 1 = 0（子字串 "aba" 最長相等前後綴為 "a"）。', stdout: 'failure[1] = -1\nfailure[2] = 0' },
                { line: 9, vars: { j: 3, 'pat[3]': "'b'", i: 0, 'failure[3]': 1 }, array: [-1, -1, 0, 1, '?'], arrayLabel: 'failure[]', highlight: [3], sorted: [0, 1, 2, 3], note: 'j = 3：i = failure[2] = 0，pat[3]=\'b\' == pat[1]=\'b\'，failure[3] = 1（"abab" ➔ "ab"）。', stdout: 'failure[1] = -1\nfailure[2] = 0\nfailure[3] = 1' },
                { line: 9, vars: { j: 4, 'pat[4]': "'a'", i: 1, 'failure[4]': 2 }, array: [-1, -1, 0, 1, 2], arrayLabel: 'failure[] (建表完成)', highlight: [], sorted: [0, 1, 2, 3, 4], note: 'j = 4：pat[4]=\'a\' == pat[2]=\'a\'，failure[4] = 2（"ababa" ➔ "aba"）。總時間複雜度 O(m)！', stdout: 'failure[] = [-1, -1, 0, 1, 2]' }
              ]
            },
            {
              id: 'ds_2_2_quiz',
              kind: 'quiz',
              icon: '❓',
              shortLabel: '自我測驗',
              title: 'Ch 02 概念核對問答 (CCQ)',
              questions: [
                {
                  prompt: '相較於傳統稀疏矩陣轉置 O(cols × terms)，快速轉置（Fast Transpose）能降至 O(cols + terms) 的關鍵是什麼？',
                  options: [
                    'A) 先掃描一次統計每欄非零項數 row_terms[]，再以 prefix sum 算出各欄起始位置 starting_pos[]',
                    'B) 將所有零元素補回二維陣列後，利用指標直接原地交換對角線元素',
                    'C) 在轉置前先對三元組陣列執行氣泡排序，使列與欄皆呈現遞增順序',
                    'D) 使用遞迴二分法將矩陣切為四塊子矩陣分別轉置後合併'
                  ],
                  answer: 0,
                  explanation: '預先算出每欄在目標陣列中的起始索引 starting_pos[] 後，只需單次走訪原始三元組即可 O(1) 直接放入正確位置，整體降至 O(cols + terms)。'
                },
                {
                  prompt: '若主字串長度為 n、模式字串長度為 m，KMP 字串比對演算法的最壞時間複雜度為何？',
                  options: [
                    'A) O(n × m)',
                    'B) O(n + m)',
                    'C) O(n log m)',
                    'D) O(m²)'
                  ],
                  answer: 1,
                  explanation: 'KMP 建置 failure[] 需 O(m)，比對過程主字串指標絕不回退需 O(n)，合計嚴格線性時間 O(n + m)。'
                }
              ]
            }
          ]
        }
      ]
    }
  ]
};
