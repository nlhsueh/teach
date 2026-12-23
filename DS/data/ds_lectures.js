/* DS (Data Structures in C) · Structured Lecture Notes for Ch 01 & Ch 02 (10 Units) */
window.DS_LECTURES = {
  /* ========================== CH 01 ========================== */
  u1_1: `
    <p>在撰寫任何資料結構程式之前，必須先建立軟體開發的整體觀點與「演算法（Algorithm）」的嚴謹定義。Horowitz &amp; Sahni 將軟體系統的建構劃分為五個循序漸進的階段：<strong>需求規格（Requirements）➔ 問題分析（Analysis）➔ 設計（Design）➔ 細化與編碼（Refinement &amp; Coding）➔ 驗證與測試（Verification）</strong>。資料結構與演算法的選擇發生在「設計」階段，往往直接決定整個系統的效能上限。</p>

    <h3>1. 演算法的五大正式準則（Five Criteria）</h3>
    <p>一個合法的演算法是一組有限的指令集合，若依序執行即可完成特定任務，並必須<strong>同時滿足</strong>以下五項準則：</p>
    <table>
      <thead><tr><th>準則</th><th>英文名稱</th><th>正式要求與常見考點</th></tr></thead>
      <tbody>
        <tr><td><strong>輸入</strong></td><td>Input</td><td>可接收 <strong>0 個或多個</strong>由外部提供的輸入資料（注意：允許 0 個輸入）。</td></tr>
        <tr><td><strong>輸出</strong></td><td>Output</td><td><strong>至少產生 1 個或多個</strong>輸出結果，否則執行毫無意義。</td></tr>
        <tr><td><strong>明確性</strong></td><td>Definiteness</td><td>每一條指令都必須清晰無歧義（例如「將 x 加上 6 或 7」即違反明確性）。</td></tr>
        <tr><td><strong>有限性</strong></td><td>Finiteness</td><td>對所有合法輸入，所有執行路徑都必須在<strong>有限步驟內終止</strong>。</td></tr>
        <tr><td><strong>有效性</strong></td><td>Effectiveness</td><td>每條指令皆足夠基本，理論上僅用紙筆也能在有限時間內精確算完。</td></tr>
      </tbody>
    </table>

    <div class="callout">
      <strong>💡 演算法 vs 程式（Program）的關鍵差異：</strong><br>
      「程式」不一定要滿足<strong>有限性</strong>！例如作業系統排程核心、網頁伺服器（Web Server）與事件監聽迴圈被刻意設計為持續執行直到關機，它們屬於合法的程式，但嚴格來說不是演算法。
    </div>
  `,

  u1_2: `
    <p>本節透過三個經典演算法——<strong>選擇排序（Selection Sort）</strong>、<strong>二元搜尋（Binary Search）</strong>與<strong>遞迴排列（Recursive Permutations）</strong>——建立「迴圈不變量（Loop Invariant）」、「分治法（Divide &amp; Conquer）」與「回溯法（Backtracking）」三大設計典範。</p>

    <h3>1. 選擇排序與迴圈不變量</h3>
    <p>選擇排序在第 <code>i</code> 回合中，從未排序區 <code>list[i..n-1]</code> 找出最小值索引 <code>min</code>，並與 <code>list[i]</code> 交換。其迴圈不變量保證：每回合結束後，左側 <code>list[0..i]</code> 皆已就定位且不大於右側任何元素。不論輸入是否已排序，總比較次數恆為 <code>(n-1) + (n-2) + ... + 1 = n(n-1)/2 = Θ(n²)</code>。</p>

    <h3>2. 二元搜尋：分治策略與防溢位寫法</h3>
    <p>二元搜尋的前置條件（Precondition）是陣列<strong>必須已排序</strong>。每次比對中點 <code>mid</code> 後即可淘汰一半區間，最壞情況最多僅需 <code>⌊log₂ n⌋ + 1</code> 次比較（例如 100 萬筆資料最多僅需 20 次比較！）。</p>
    <pre><code>// 推薦寫法：避免 left + right 超過 32-bit INT_MAX (2,147,483,647) 而溢位
int mid = left + (right - left) / 2;</code></pre>

    <h3>3. 遞迴排列與回溯法（Backtracking）</h3>
    <p>產生 <code>n</code> 個字元的所有 <code>n!</code> 種排列時，每次將 <code>list[j]</code> 換到位置 <code>i</code> 固定，遞迴處理剩餘 <code>i+1..n</code>，返回後必須執行<strong>第二次 <code>SWAP(list[i], list[j])</code></strong> 將陣列還原回交換前的狀態，否則後續分支的字元順序會錯亂。</p>
    <div class="callout">
      <strong>⚠️ 設計遞迴函式的兩條鐵律：</strong><br>
      1. 必須具備明確的<strong>基底終止條件（Base Case）</strong>（如 <code>left &gt; right</code> 或 <code>i == n</code>）。<br>
      2. 每次遞迴呼叫都必須嚴格朝基底條件收斂，否則會造成無限遞迴並觸發 <code>Stack Overflow</code>。
    </div>
  `,

  u1_3: `
    <p>隨著程式規模擴大，若呼叫端程式碼直接依賴底層陣列索引或指標結構，一旦未來想更換底層實作（例如將固定大小陣列換成動態鏈結串列），整支專案都必須大改。<strong>資料抽象化（Data Abstraction）</strong>與<strong>抽象資料型別（Abstract Data Type, ADT）</strong>正是為了解決此耦合問題。</p>

    <h3>1. ADT 的核心定義</h3>
    <p>ADT 是一種將「<strong>資料物件的規格（Specification of Objects）</strong>」與「<strong>物件上所定義之運算（Specification of Operations）</strong>」，與底層「<strong>資料表示法（Representation）</strong>」及「<strong>演算法實作（Implementation）</strong>」徹底分離的資料型別。</p>
    <ul>
      <li><strong>使用者視角（What）</strong>：只關心能做什麼運算、輸入參數與回傳行為是什麼。</li>
      <li><strong>實作者視角（How）</strong>：決定內部要用陣列、結構或鏈結串列儲存，並負責維持內部不變量。</li>
    </ul>

    <h3>2. 運算的三種標準分類</h3>
    <table>
      <thead><tr><th>分類</th><th>英文</th><th>職責說明（以 NaturalNumber / Stack 為例）</th></tr></thead>
      <tbody>
        <tr><td><strong>建構子</strong></td><td>Creator / Constructor</td><td>建立該型別的新實體（例如 <code>Zero()</code>、<code>CreateStack()</code>）。</td></tr>
        <tr><td><strong>轉換子</strong></td><td>Transformer</td><td>對既有實體執行變更或組合產生新值（例如 <code>Add(x, y)</code>、<code>Push(s, item)</code>）。</td></tr>
        <tr><td><strong>觀察子</strong></td><td>Observer / Reporter</td><td>不改變內部狀態，僅回傳查詢資訊（例如 <code>IsZero(x)</code>、<code>Equal(x, y)</code>、<code>IsEmpty(s)</code>）。</td></tr>
      </tbody>
    </table>

    <div class="callout">
      <strong>💻 C 語言如何落實 ADT？</strong><br>
      透過<strong>標頭檔（<code>.h</code>）公開介面函式原型</strong>，將具體資料結構與實作細節隱藏在 <code>.c</code> 檔中（搭配 Opaque Pointer 不透明指標），呼叫端無需修改任何一行程式碼即可抽換底層實作。
    </div>
  `,

  u1_4: `
    <p>評估演算法好壞不能只靠「跑一次看花了幾秒」，因為實際執行秒數會受 CPU 速度、編譯器最佳化與作業系統負載干擾。我們需要一套與硬體無關的理論工具：<strong>空間複雜度（Space Complexity）</strong>與<strong>時間複雜度（Time Complexity）</strong>。</p>

    <h3>1. 空間複雜度：<code>S(P) = c + S<sub>P</sub>(I)</code></h3>
    <ul>
      <li><strong>固定空間需求 <code>c</code></strong>：不隨輸入規模改變，包含程式碼本身、常數、基本區域變數與固定大小結構。</li>
      <li><strong>變動空間需求 <code>S<sub>P</sub>(I)</code></strong>：隨問題實例特徵（如陣列長度 <code>n</code>）改變，包含動態配置空間與<strong>遞迴呼叫堆疊（Call Stack）</strong>。</li>
    </ul>
    <p>例如陣列加總的迭代版 <code>sum(a, n)</code> 只用固定個區域變數，額外空間為 <code>O(1)</code>；但遞迴版 <code>rsum(a, n)</code> 在觸及 <code>n == 0</code> 前會同時堆積 <code>n + 1</code> 個 Stack Frame（每層保存回傳位址與參數），額外空間退化為 <strong><code>O(n)</code></strong>！</p>

    <h3>2. 時間複雜度與步驟計數法（Step Count）</h3>
    <p>總時間 <code>T(P) = 編譯時間 c + 執行時間 t<sub>P</sub>(I)</code>。因為編譯只做一次，我們聚焦於執行階段的<strong>程式步驟（Program Step）</strong>——即執行時間與輸入規模無關的語法單位（如單次指定、算術比較）。透過建立每行敘述的「單次步數（s/e）× 執行頻率（Frequency）」表格，即可精確求出總步數多項式 <code>f(n)</code>。</p>
    <pre><code>// 矩陣加法（rows × cols）步驟數 = 2·rows·cols + 2·rows + 1
for (int i = 0; i &lt; rows; i++)       // 執行 rows + 1 次
    for (int j = 0; j &lt; cols; j++)   // 執行 rows × (cols + 1) 次
        c[i][j] = a[i][j] + b[i][j]; // 執行 rows × cols 次</code></pre>
  `,

  u1_5: `
    <p>求出精確步驟數（如 <code>3n² + 100n + 50</code>）既繁瑣又受微小實作細節影響。當輸入規模 <code>n</code> 趨近極大時，只有最高次方主導項決定成長速度；<strong>漸近表示法（Asymptotic Notation）</strong>讓我們專注於演算法的本質可擴展性。</p>

    <h3>1. Big-O、Big-Omega (Ω) 與 Big-Theta (Θ) 正式定義</h3>
    <table>
      <thead><tr><th>符號</th><th>直覺意義</th><th>正式數學定義</th></tr></thead>
      <tbody>
        <tr><td><strong><code>f(n) = O(g(n))</code></strong></td><td>漸近上界（不超過）</td><td>存在正常數 <code>c, n₀</code>，使所有 <code>n ≥ n₀</code> 皆滿足 <code>f(n) ≤ c·g(n)</code>。</td></tr>
        <tr><td><strong><code>f(n) = Ω(g(n))</code></strong></td><td>漸近下界（至少）</td><td>存在正常數 <code>c, n₀</code>，使所有 <code>n ≥ n₀</code> 皆滿足 <code>f(n) ≥ c·g(n)</code>。</td></tr>
        <tr><td><strong><code>f(n) = Θ(g(n))</code></strong></td><td>漸近緊界（同階）</td><td>存在正常數 <code>c₁, c₂, n₀</code>，使所有 <code>n ≥ n₀</code> 滿足 <code>c₁·g(n) ≤ f(n) ≤ c₂·g(n)</code>。</td></tr>
      </tbody>
    </table>

    <h3>2. 常見複雜度成長階梯（由快到慢）</h3>
    <p><code>O(1) &lt; O(log n) &lt; O(n) &lt; O(n log n) &lt; O(n²) &lt; O(n³) &lt; O(2ⁿ) &lt; O(n!)</code></p>

    <div class="callout">
      <strong>⚠️ 兩大必考觀念誤區：</strong><br>
      1. <strong>Big-O ≠ 最壞情況</strong>：<code>O / Ω / Θ</code> 描述的是函數的數學上下界，而「最佳／平均／最壞情況」是指輸入資料分佈；我們可以說「快速排序最佳情況為 <code>O(n log n)</code>」，也可以說「最壞情況為 <code>Ω(n²)</code>」。<br>
      2. <strong>隱藏迴圈成本</strong>：在 C 語言中把 <code>strlen(s)</code> 放進 <code>for (int i = 0; i &lt; strlen(s); i++)</code> 條件裡，每次檢查都會重掃整個字串，導致原本 <code>O(n)</code> 的迴圈悄悄退化為 <code>O(n²)</code>！
    </div>
  `,

  /* ========================== CH 02 ========================== */
  u2_1: `
    <p>陣列（Array）是資料結構中最基本也最頻繁使用的連續記憶體結構。從抽象層面看，陣列是一組 <code>&lt;index, value&gt;</code> 的有限對偶集合；從硬體層面看，C 語言將所有元素緊密配置於一塊連續記憶體中，這讓任意索引都能在 <strong><code>O(1)</code> 常數時間</strong>內透過位址算術直接存取。</p>

    <h3>1. 一維與多維陣列的位址映射公式</h3>
    <p>實體記憶體本質上是一維線性位址空間。C 語言一律採用<strong>列優先（Row-Major Order）</strong>將多維陣列攤平存放：</p>
    <ul>
      <li><strong>一維陣列 <code>T A[n]</code></strong>：<code>Loc(A[i]) = α + i × sizeof(T)</code></li>
      <li><strong>二維陣列 <code>T A[R][C]</code></strong>：<code>Loc(A[i][j]) = α + (i × C + j) × sizeof(T)</code></li>
      <li><strong>三維陣列 <code>T A[u₀][u₁][u₂]</code></strong>：<code>Loc(A[i₀][i₁][i₂]) = α + (i₀·u₁·u₂ + i₁·u₂ + i₂) × sizeof(T)</code></li>
    </ul>
    <p>實務上，因為現代 CPU 會將連續 64 bytes 載入 L1 Cache Line，遍歷二維陣列時採用「<strong>外層列 <code>i</code>、內層行 <code>j</code></strong>」順著 Row-Major 讀取，比反序遍歷可快上 5 至 15 倍。</p>

    <h3>2. 陣列衰變（Array Decay）與動態二維陣列</h3>
    <p>當陣列作為函式參數傳遞時，會自動衰變為指向首元素的指標（<code>int *</code>），因此在函式內對參數呼叫 <code>sizeof(arr)</code> 只會得到指標大小（8 bytes），務必額外傳入長度 <code>n</code>。若需在執行期依輸入大小配置二維陣列，Horowitz &amp; Sahni 的標準寫法如下：</p>
    <pre><code>int **make2dArray(int rows, int cols) {
    int **x = (int **)malloc(rows * sizeof(int *));
    for (int i = 0; i &lt; rows; i++)
        x[i] = (int *)calloc(cols, sizeof(int));
    return x;
}
// 釋放必須「由內而外」：先逐列 free(x[i])，最後才 free(x)！</code></pre>
    <div class="callout">
      <strong>⚠️ 安全檢查清單：</strong><br>
      C 語言不會自動檢查陣列邊界，存取 <code>a[n]</code> 屬未定義行為（UB）；呼叫 <code>malloc</code> / <code>calloc</code> / <code>realloc</code> 後一律檢查回傳值是否為 <code>NULL</code>，並成對呼叫 <code>free()</code> 避免記憶體洩漏。
    </div>
  `,

  u2_2: `
    <p>陣列要求所有元素具有相同資料型別，但在真實系統中，一筆完整紀錄（例如學生資料、矩陣非零項、鏈結串列節點）往往包含不同型別的欄位。C 語言提供 <strong><code>struct</code>（結構）</strong>與 <strong><code>union</code>（聯合）</strong>來封裝異質資料。</p>

    <h3>1. 結構（Struct）與記憶體對齊（Padding）</h3>
    <p><code>struct</code> 為每個成員獨立配置空間，且支援整份賦值（<code>s2 = s1</code>），但<strong>不可直接用 <code>==</code> 比較兩個結構</strong>（因內含未初始化的補白位元組）。編譯器在配置結構時遵循兩條硬體對齊法則：</p>
    <ol>
      <li>每個成員的偏移量（offset）必須是其自身對齊值（通常等於 <code>sizeof(member)</code>）的整數倍。</li>
      <li>結構總大小必須是「所有成員中最大對齊值」的整數倍（尾端補齊 Tail Padding）。</li>
    </ol>
    <p>因此，僅將欄位順序由 <code>{ char; double; int; }</code>（<strong>24 bytes</strong>）改為由大到小排列 <code>{ double; int; char; }</code>（<strong>16 bytes</strong>），即可直接省下 <strong>33% 記憶體</strong>！此外，將大型結構傳入函式時，一律建議改傳 <strong><code>const Struct *</code></strong> 指標，避免整份複製到 Stack。</p>

    <h3>2. 聯合（Union）與標籤聯合（Tagged Union）</h3>
    <p><code>union</code> 讓所有成員共用同一塊起始記憶體（offset 皆為 0），總大小由最大成員決定，且<strong>同一時間僅最後寫入的成員有效</strong>。工程實務中一律將 <code>enum</code> 標籤與 <code>union</code> 組合包進 <code>struct</code>，形成安全的 <strong>Tagged Union</strong>：</p>
    <pre><code>typedef enum { VAL_INT, VAL_DOUBLE } ValKind;
typedef struct {
    ValKind kind; // 記錄目前有效成員
    union { long i_val; double d_val; } data;
} TaggedVal;</code></pre>

    <h3>3. 自我參考結構（Self-Referential Struct）</h3>
    <p>結構不能包含自身實例（會造成大小無窮大），但允許包含<strong>指向自身型別的指標</strong>（如 <code>struct Node *link;</code>），這正是建構 Ch 04 鏈結串列與二元樹的語法基礎。</p>
  `,

  u2_3: `
    <p>多項式 <code>P(x) = Σ a<sub>i</sub> x<sup>e<sub>i</sub></sup></code> 是展示「<strong>同一份 ADT 規格可以有多種底層表示法，且效能天差地遠</strong>」的絕佳教材範例。</p>

    <h3>1. 兩種底層表示法的取捨</h3>
    <table>
      <thead><tr><th>比較維度</th><th>表示法 1：稠密係數陣列</th><th>表示法 2：共用非零項陣列</th></tr></thead>
      <tbody>
        <tr><td><strong>資料結構</strong></td><td><code>float coef[MAX_DEGREE]</code>（以指數當索引）</td><td><code>Polynomial terms[]</code> 僅存非零 <code>(coef, expon)</code></td></tr>
        <tr><td><strong>儲存空間</strong></td><td><code>O(maxDegree)</code></td><td><code>O(m + n)</code>（與最高次方無關）</td></tr>
        <tr><td><strong>相加時間</strong></td><td><code>O(max(degA, degB))</code></td><td><code>O(m + n)</code>（雙指標線性合併）</td></tr>
        <tr><td><strong>適用對象</strong></td><td>低次方、幾乎每項皆非零之稠密多項式</td><td>如 <code>3x¹⁰⁰⁰⁰ + 5</code> 之高次方稀疏多項式</td></tr>
      </tbody>
    </table>

    <h3>2. 雙指標合併演算法 <code>padd()</code> 核心邏輯</h3>
    <p>在表示法 2 中，所有多項式的非零項皆依<strong>指數嚴格遞減</strong>排列。執行 <code>A(x) + B(x)</code> 時，我們用 <code>startA</code> 與 <code>startB</code> 雙指標同步掃描：</p>
    <ul>
      <li>若 <code>expA &gt; expB</code>：將 A 項以 <code>attach()</code> 寫入結果，<code>startA++</code>。</li>
      <li>若 <code>expA &lt; expB</code>：將 B 項寫入結果，<code>startB++</code>。</li>
      <li>若 <code>expA == expB</code>：將兩係數相加，<strong>只有當總和非 0 時才寫入結果</strong>（係數相消為 0 時必須略過以維持稀疏不變量！），並同時推進 <code>startA++</code> 與 <code>startB++</code>。</li>
      <li>最後以兩個收尾迴圈將尚未掃完的剩餘項附加到結果尾端。</li>
    </ul>
    <div class="callout">
      <strong>💡 複雜度與延伸思考：</strong><br>
      每次迴圈至少推進一個指標，故總時間嚴格為 <strong><code>Θ(m + n)</code></strong>。但共用全域陣列 <code>terms[]</code> 難以動態回收舊多項式空間，這正是 Ch 04 改用<strong>環狀鏈結串列</strong>實作多項式的核心動機。
    </div>
  `,

  u2_4: `
    <p>在推薦系統評分表、網頁超連結圖與工程有限元素網格中，矩陣維度可達數十萬乘數十萬，但超過 99% 的元素都是 0。若直接用二維陣列會浪費數十 GB 記憶體，因此必須改用<strong>稀疏矩陣三元組（Triple）</strong>壓縮儲存。</p>

    <h3>1. 三元組表示法與壓縮門檻</h3>
    <p>每個非零元素存為 <code>Term { int row, col, value; }</code>：</p>
    <ul>
      <li><strong><code>a[0]</code> 作為標頭</strong>：儲存 <code>(總列數 rows, 總行數 cols, 非零總數 t)</code>。</li>
      <li><strong><code>a[1..t]</code></strong>：依<strong>列優先順序（Row-Major）</strong>儲存所有非零元素。</li>
      <li><strong>空間收支門檻</strong>：三元組需 <code>3(t + 1)</code> 個整數，僅當非零元素比例低於 <strong><code>1/3 (33.3%)</code></strong> 時才比二維陣列省空間。</li>
    </ul>

    <h3>2. 一般轉置 vs 快速轉置（Fast Transpose）</h3>
    <p>轉置運算須將每個 <code>(r, c, v)</code> 換為 <code>(c, r, v)</code>，同時維持結果陣列 <code>b[]</code> 依「新列（原行 <code>c</code>）」遞增排序：</p>
    <ul>
      <li><strong>一般轉置 <code>transpose()</code></strong>：外層枚舉 <code>c = 0..cols-1</code>，內層每次掃描全部 <code>t</code> 筆資料，時間為 <strong><code>Θ(cols × t)</code></strong>；當矩陣較稠密（<code>t ≈ rows × cols</code>）時會嚴重退化為 <code>O(rows × cols²)</code>！</li>
      <li><strong>快速轉置 <code>fastTranspose()</code></strong>：以 <code>O(cols)</code> 額外空間換取線性時間（類似 Counting Sort）：
        <ol>
          <li><strong>Pass 1（計數）</strong>：掃描 <code>a[1..t]</code>，統計每一原行非零個數 <code>rowTerms[c]</code>（<code>O(t)</code>）。</li>
          <li><strong>Pass 2（前綴和）</strong>：令 <code>startingPos[0] = 1</code>，計算 <code>startingPos[c] = startingPos[c-1] + rowTerms[c-1]</code>（<code>O(cols)</code>）。</li>
          <li><strong>Pass 3（定位寫入）</strong>：單次掃描 <code>a[1..t]</code>，直接將元素寫入 <code>b[startingPos[a[i].col]++]</code>（<code>O(t)</code>）。</li>
        </ol>
      </li>
    </ul>
    <div class="callout">
      <strong>🎯 結論：</strong>快速轉置總時間降至 <strong><code>Θ(cols + t)</code></strong>，且因 Pass 3 依序走訪原列，同一新列內自然保持穩定有序；它也是稀疏矩陣乘法 <code>A × B</code> 前置步驟的核心工具。
    </div>
  `,

  u2_5: `
    <p>字串模式配對（Pattern Matching）要在長度為 <code>n</code> 的主字串 <code>string</code> 中，找出長度為 <code>m</code> 的模式字串 <code>pat</code> 首次出現的索引。暴力法在重複字元（如 <code>string = "aaa...ab"</code>、<code>pat = "aaaab"</code>）下會反覆回退主字串指標，最壞退化為 <strong><code>O(n × m)</code></strong>。</p>

    <h3>1. KMP 核心思想與失敗函數 <code>failure(j)</code></h3>
    <p>Knuth-Morris-Pratt（KMP）演算法的精髓在於：<strong>主字串指標 <code>i</code> 永遠不回退</strong>！當 <code>string[i] != pat[j]</code> 失配時，我們利用 <code>pat[0..j-1]</code> 內部最長相等的「真前綴與真後綴」重疊資訊，直接將 <code>j</code> 跳至 <code>failure[j - 1] + 1</code>。</p>
    <p>依據 Horowitz &amp; Sahni 的 <strong>0-indexed</strong> 正式定義：<code>failure(j)</code> 為最大的整數 <code>k</code>（<code>0 ≤ k &lt; j</code>）使得 <code>p₀p₁...pₖ = pⱼ₋ₖ...pⱼ</code>；若不存在則為 <code>-1</code>（特別地，<code>failure(0) = -1</code>）。例如 <code>pat = "ababa"</code> 對應的 <code>failure[] = [-1, -1, 0, 1, 2]</code>。</p>

    <h3>2. 建表與比對核心程式碼（總時間 <code>O(n + m)</code>）</h3>
    <pre><code>// 1. 建置 failure[]：攤銷時間 O(m)
failure[0] = -1;
for (int j = 1; j &lt; m; j++) {
    int i = failure[j - 1];
    while (pat[j] != pat[i + 1] &amp;&amp; i &gt;= 0) i = failure[i];
    failure[j] = (pat[j] == pat[i + 1]) ? (i + 1) : -1;
}

// 2. 主比對 pmatch()：最多比對 2n 次 ➔ O(n)
while (i &lt; n &amp;&amp; j &lt; m) {
    if (string[i] == pat[j]) { i++; j++; }
    else if (j == 0)         { i++; }
    else                     { j = failure[j - 1] + 1; }
}</code></pre>
    <div class="callout">
      <strong>💡 勢能分析直覺：</strong><br>
      為何 <code>fail()</code> 裡的雙層迴圈不是 <code>O(m²)</code>？因為外層迴圈每步最多讓 <code>i</code> 增加 1（累計最多 +<code>m</code>），而內層 <code>while</code> 每執行一次都會讓 <code>i</code> 至少減少 1 且不低於 <code>-1</code>，因此內層 <code>while</code> 在整個演算法中總共最多執行 <code>m</code> 次，合計嚴格 <strong><code>Θ(m)</code></strong>！
    </div>
  `
};
