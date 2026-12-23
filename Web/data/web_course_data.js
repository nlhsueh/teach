/* Web Programming · Ch 01 & Ch 02 Pilot Interactive LMS Data */
window.NLH_COURSE_LMS_DATA = {
  courseId: 'web',
  courseTitle: '現代網頁程式設計 Modern Web Programming',
  chapters: [
    {
      id: 'ch01',
      num: 'Ch 01',
      shortTitle: '導論與 HTTP',
      title: 'Ch 01：現代網頁開發導論、HTTP 與關鍵渲染路徑',
      units: [
        {
          id: 'u1-1',
          code: '1.1',
          title: 'Web 開放標準、HTTP 與互動演練場',
          pages: [
            {
              id: 'web_1_1_slide',
              kind: 'slide',
              icon: '🎞️',
              shortLabel: '課程投影片',
              title: 'Ch 01 課程投影片（Web 標準、URL/HTTP 與瀏覽器渲染）',
              src: './Slide/html/slide01t_intro.html',
              introHtml: '<p>從 1989 CERN 到 Modern Baseline Web，建立「URL ➔ HTTP ➔ DOM/CSSOM ➔ Render Tree」的完整心智模型。</p>'
            },
            {
              id: 'web_1_1_demo',
              kind: 'demo',
              icon: '🎮',
              shortLabel: 'HTTP 互動實驗室',
              title: 'DevTools、URL 結構與 HTTP 請求互動演練場',
              src: './LabDemo/u01_intro/demo/index.html',
              introHtml: '<p>親手操作互動演練場，觀察請求標頭、狀態碼家族與瀏覽器關鍵渲染路徑。</p>'
            }
          ]
        },
        {
          id: 'u1-2',
          code: '1.2',
          title: 'URL 解析追蹤與互動實作',
          pages: [
            {
              id: 'web_1_2_trace',
              kind: 'trace',
              icon: '⚡',
              shortLabel: 'URL 解析追蹤',
              title: 'JavaScript 逐行追蹤：使用原生 URL 與 URLSearchParams 拆解網址',
              lang: 'JavaScript',
              introHtml: '<p>現代瀏覽器內建標準 <code>URL</code> 物件，不需手寫正規表示式即可安全剖析協定、主機、路徑與查詢參數。</p>',
              codeText: [
                'const raw = "https://teach.fcu.edu.tw:8443/web/ch01?lang=zh-TW&tab=lab#top";',
                'const u = new URL(raw);',
                'const host = u.hostname;',
                'const path = u.pathname;',
                'const lang = u.searchParams.get("lang");',
                'const tab = u.searchParams.get("tab");',
                'console.log(`${host}${path} -> lang=${lang}, tab=${tab}`);'
              ].join('\n'),
              steps: [
                { line: 1, vars: { raw: '"https://teach.fcu.edu.tw:8443/web/ch01?lang=zh-TW&tab=lab#top"' }, note: '宣告完整網址字串 raw（含埠號、路徑、Query String 與 Hash）。', stdout: '' },
                { line: 2, vars: { 'u.protocol': '"https:"', 'u.port': '"8443"', 'u.hash': '"#top"' }, note: 'new URL(raw) 依 WHATWG URL Standard 自動解析六大元件。', stdout: '' },
                { line: 3, vars: { host: '"teach.fcu.edu.tw"' }, note: 'u.hostname 取得不含埠號的純網域名稱。', stdout: '' },
                { line: 4, vars: { host: '"teach.fcu.edu.tw"', path: '"/web/ch01"' }, note: 'u.pathname 取得資源路徑 "/web/ch01"。', stdout: '' },
                { line: 5, vars: { host: '"teach.fcu.edu.tw"', path: '"/web/ch01"', lang: '"zh-TW"' }, note: 'searchParams.get("lang") 取出查詢參數 lang。', stdout: '' },
                { line: 6, vars: { host: '"teach.fcu.edu.tw"', path: '"/web/ch01"', lang: '"zh-TW"', tab: '"lab"' }, note: 'searchParams.get("tab") 取出查詢參數 tab。', stdout: '' },
                { line: 7, vars: { host: '"teach.fcu.edu.tw"', path: '"/web/ch01"', lang: '"zh-TW"', tab: '"lab"' }, note: '組裝並輸出結構化結果！', stdout: 'teach.fcu.edu.tw/web/ch01 -> lang=zh-TW, tab=lab' }
              ]
            },
            {
              id: 'web_1_2_sandbox',
              kind: 'web_sandbox',
              icon: '🧪',
              shortLabel: '互動實作',
              title: '打造互動式 HTTP 狀態碼查詢小工具',
              goalHtml: '請在右側編輯器按下 <strong>▶ 執行並檢核</strong> 體驗即時預覽，並確認畫面具備 <code>&lt;h1&gt;</code> 標題、<code>&lt;button&gt;</code> 按鈕與 <code>#result</code> 輸出區。',
              starterCode: [
                '<!DOCTYPE html>',
                '<html lang="zh-Hant">',
                '<head>',
                '  <meta charset="utf-8">',
                '  <style>',
                '    body { font-family: sans-serif; padding: 16px; color: #0f172a; }',
                '    button { padding: 6px 12px; margin: 4px; border-radius: 8px; border: 1.5px solid #0f766e; background: #f0fdfa; color: #0f766e; font-weight: 700; cursor: pointer; }',
                '    #result { margin-top: 12px; padding: 10px 12px; border-radius: 8px; background: #f1f5f9; font-weight: 700; }',
                '  </style>',
                '</head>',
                '<body>',
                '  <h1>🌐 HTTP 狀態碼速查</h1>',
                '  <button type="button" onclick="show(200)">200 OK</button>',
                '  <button type="button" onclick="show(404)">404 Not Found</button>',
                '  <button type="button" onclick="show(500)">500 Server Error</button>',
                '  <div id="result">點擊上方狀態碼查看意義</div>',
                '  <script>',
                '    const MAP = {',
                '      200: "200 OK：請求成功，伺服器已回傳資源。",',
                '      404: "404 Not Found：用戶端請求的資源不存在。",',
                '      500: "500 Internal Server Error：伺服器內部發生非預期錯誤。"',
                '    };',
                '    function show(code) {',
                '      document.getElementById("result").textContent = MAP[code];',
                '    }',
                '  </script>',
                '</body>',
                '</html>'
              ].join('\n'),
              checks: [
                { selector: 'h1', label: '包含 <h1> 標題' },
                { selector: 'button', label: '包含互動 <button>' },
                { selector: '#result', label: '包含 #result 顯示區' }
              ]
            },
            {
              id: 'web_1_2_quiz',
              kind: 'quiz',
              icon: '❓',
              shortLabel: '自我測驗',
              title: 'Ch 01 概念核對問答 (CCQ)',
              questions: [
                {
                  prompt: '在 HTML <head> 中載入外部腳本時，加上 defer 屬性的主要好處是什麼？',
                  options: [
                    'A) 背景平行下載腳本且不阻塞 HTML 解析，待 DOM 建構完成後再依序執行',
                    'B) 強制瀏覽器暫停所有 CSS 渲染直到腳本執行完畢才繪製畫面',
                    'C) 讓腳本在每次頁面捲動時自動重新向伺服器發送 GET 請求',
                    'D) 自動將 JavaScript 轉換為伺服器端執行的後端程式碼'
                  ],
                  answer: 0,
                  explanation: '<script defer> 讓瀏覽器在解析 HTML 的同時平行下載 JS，且保證在 DOMContentLoaded 之前依原本標籤順序執行，避免阻塞首屏渲染（LCP）。'
                },
                {
                  prompt: '下列哪一個 HTTP 狀態碼家族代表「用戶端請求有誤（如權限不足或找不到資源）」？',
                  options: [
                    'A) 2xx（如 200、201）',
                    'B) 3xx（如 301、304）',
                    'C) 4xx（如 401、403、404）',
                    'D) 5xx（如 500、503）'
                  ],
                  answer: 2,
                  explanation: '2xx 表成功、3xx 表重新導向、4xx 表用戶端錯誤（Client Error）、5xx 表伺服器端錯誤（Server Error）。'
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
      shortTitle: '語意化 HTML5',
      title: 'Ch 02：語意化 HTML5、表單與原生互動元件',
      units: [
        {
          id: 'u2-1',
          code: '2.1',
          title: 'HTML5 文件結構、語意地標與演練場',
          pages: [
            {
              id: 'web_2_1_slide',
              kind: 'slide',
              icon: '🎞️',
              shortLabel: '課程投影片',
              title: 'Ch 02 課程投影片（語意化 HTML5、表單與無障礙元件）',
              src: './Slide/html/slide02t_html.html',
              introHtml: '<p>告別 <code>div</code>-soup，以標準語意地標、無障礙表單與零套件原生 <code>&lt;dialog&gt;</code> / <code>&lt;details&gt;</code> 打造高品質網頁。</p>'
            },
            {
              id: 'web_2_1_demo',
              kind: 'demo',
              icon: '🎮',
              shortLabel: 'HTML5 演練場',
              title: '語意化地標、表單與原生元件互動演練場',
              src: './LabDemo/u02_html/demo/index.html',
              introHtml: '<p>體驗 HTML5 語意地標對映、原生表單驗證與無障礙互動元件範例。</p>'
            }
          ]
        },
        {
          id: 'u2-2',
          code: '2.2',
          title: '動手實作：語意地標、無障礙表單與原生手風琴',
          pages: [
            {
              id: 'web_2_2_landmarks',
              kind: 'web_sandbox',
              icon: '🧪',
              shortLabel: '語意地標實作',
              title: '將 div-soup 重構為標準 HTML5 語意地標',
              goalHtml: '請將下方骨架補齊為標準語意化結構：必須包含 <code>&lt;header&gt;</code>、<code>&lt;nav&gt;</code>、<code>&lt;main&gt;</code>、<code>&lt;article&gt;</code> 與 <code>&lt;footer&gt;</code>（以及一個 <code>&lt;h1&gt;</code>），完成後按 <strong>▶ 執行並檢核</strong>！',
              starterCode: [
                '<!DOCTYPE html>',
                '<html lang="zh-Hant">',
                '<head>',
                '  <meta charset="utf-8">',
                '  <style>',
                '    body { font-family: sans-serif; margin: 0; color: #0f172a; }',
                '    header, footer { background: #0f172a; color: #fff; padding: 12px 16px; }',
                '    nav a { color: #5eead4; margin-right: 12px; text-decoration: none; font-weight: 700; }',
                '    main { padding: 16px; }',
                '    article { padding: 14px; border-radius: 10px; background: #f8fafc; border: 1.5px solid #cbd5e1; }',
                '  </style>',
                '</head>',
                '<body>',
                '  <header>',
                '    <h1>逢甲校園科技研討會</h1>',
                '    <nav>',
                '      <a href="#agenda">議程</a>',
                '      <a href="#register">報名</a>',
                '    </nav>',
                '  </header>',
                '  <!-- TODO: 將下方的 div 改為 <main> 與 <article> -->',
                '  <div id="content">',
                '    <div class="post">',
                '      <h2>為什麼要寫語意化 HTML5？</h2>',
                '      <p>螢幕報讀器與搜尋引擎都仰賴語意地標快速理解頁面結構。</p>',
                '    </div>',
                '  </div>',
                '  <footer>© 2026 FCU Tech Symposium</footer>',
                '</body>',
                '</html>'
              ].join('\n'),
              checks: [
                { selector: 'header', label: '缺少 <header>' },
                { selector: 'nav', label: '缺少 <nav>' },
                { selector: 'main', label: '請將外層 div 改為 <main>' },
                { selector: 'main article', label: '請將文章區塊改為 <article>' },
                { selector: 'footer', label: '缺少 <footer>' },
                { selector: 'h1', label: '缺少 <h1> 主標題' }
              ]
            },
            {
              id: 'web_2_2_native',
              kind: 'web_sandbox',
              icon: '🧪',
              shortLabel: '表單與手風琴',
              title: '實作無障礙表單與原生互斥手風琴 (<details name>)',
              goalHtml: '觀察並修改下方原生 HTML5 元件：確認表單具備明確對應的 <code>&lt;label for="email"&gt;</code> 與 <code>&lt;input id="email" type="email" required&gt;</code>，以及至少 2 個共用 <code>name="faq"</code> 的互斥 <code>&lt;details&gt;</code>！',
              starterCode: [
                '<!DOCTYPE html>',
                '<html lang="zh-Hant">',
                '<head>',
                '  <meta charset="utf-8">',
                '  <style>',
                '    body { font-family: sans-serif; padding: 16px; color: #0f172a; }',
                '    fieldset { border: 1.5px solid #cbd5e1; border-radius: 10px; padding: 12px; margin-bottom: 14px; }',
                '    details { border: 1px solid #cbd5e1; border-radius: 8px; padding: 8px 12px; margin-bottom: 8px; background: #f8fafc; }',
                '    summary { font-weight: 700; cursor: pointer; }',
                '  </style>',
                '</head>',
                '<body>',
                '  <form>',
                '    <fieldset>',
                '      <legend>研討會報名</legend>',
                '      <label for="email">聯絡信箱：</label>',
                '      <input id="email" type="email" required placeholder="student@fcu.edu.tw">',
                '      <button type="submit">送出報名</button>',
                '    </fieldset>',
                '  </form>',
                '  <details name="faq" open>',
                '    <summary>需要寫 JavaScript 才能做手風琴嗎？</summary>',
                '    <p>不需要！現代 HTML5 只要讓多個 &lt;details&gt; 共用相同的 name 屬性即可互斥展開。</p>',
                '  </details>',
                '  <details name="faq">',
                '    <summary>為什麼 label 要搭配 for 屬性？</summary>',
                '    <p>點擊文字即可聚焦輸入框，並讓螢幕報讀器正確朗讀欄位名稱。</p>',
                '  </details>',
                '</body>',
                '</html>'
              ].join('\n'),
              checks: [
                { selector: 'label[for="email"]', label: '缺少 <label for="email">' },
                { selector: 'input#email[type="email"][required]', label: '缺少 input#email (type="email" required)' },
                { fn: (doc) => doc.querySelectorAll('details[name="faq"]').length >= 2, label: '至少需要 2 個 details[name="faq"]' }
              ]
            },
            {
              id: 'web_2_2_quiz',
              kind: 'quiz',
              icon: '❓',
              shortLabel: '自我測驗',
              title: 'Ch 02 概念核對問答 (CCQ)',
              questions: [
                {
                  prompt: '在語意化 HTML5 開發準則中，<a> 與 <button> 的正確分工為何？',
                  options: [
                    'A) <a href> 用於導覽至新網址或頁內錨點；<button> 用於觸發頁面內動作或表單提交',
                    'B) <a> 只能放在頁尾 <footer> 內；<button> 只能放在 <form> 表單內',
                    'C) 兩者語意完全相同，僅依設計師想套用的預設底線樣式決定',
                    'D) 用 <div onclick="..."> 搭配 CSS 游標手勢即可同時取代 <a> 與 <button>'
                  ],
                  answer: 0,
                  explanation: '「Links go somewhere, buttons do something」：原生 <a href> 提供右鍵開新分頁與導覽語意，原生 <button> 提供鍵盤 Enter/Space 觸發與按鈕角色。'
                }
              ]
            }
          ]
        }
      ]
    }
  ]
};
