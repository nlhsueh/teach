window.EMBEDDED_TOURS = window.EMBEDDED_TOURS || {};
window.EMBEDDED_TOURS["ch03_full_tour"] = {
  "tourId": "ch03_full_tour",
  "title": "Ch03 邏輯與流程控制：全章 24 頁互動語音導覽",
  "deck": "ch03_control.html",
  "language": "zh-TW",
  "tts": {
    "provider": "gemini",
    "model": "gemini-2.5-flash-preview-tts",
    "voice": "Charon",
    "stylePrompt": "請用台灣大學資工系教授在課堂上授課的語氣朗讀以下內容：聲音親切、沉穩、自然放鬆，有對話感與適度呼吸停頓，絕不要像新聞播報或商業廣告配音。請使用道地的台灣國語咬字（捲舌輕柔自然），遇到英文程式關鍵字（如 Python、if、elif、else、pass、good、Dead Code、excellent、for、turtle）時平順切換且發音清晰，在逗號與問句處自然放慢。只朗讀正文，不要唸出任何指示文字。"
  },
  "cues": [
    {
      "id": "s01_01_welcome",
      "slide": 1,
      "model": "gemini-3.1-flash-tts-preview",
      "voice": "Umbriel",
      "title": "第三章開場：讓程式學會思考與重複",
      "text": "各位同學好，歡迎來到 Python 程式設計第三章：邏輯與流程控制。前面兩章我們學會了變數、型態跟基本運算，但程式還只是一條直線往下跑。從這一章開始，我們要教電腦做判斷、做重複，讓它真正擁有解決複雜問題的邏輯能力。你可以隨時點畫面上的按鈕動手試試看，我們馬上開始！",
      "captions": [
        "各位同學好，歡迎來到第三章邏輯與流程控制。",
        "前兩章學了變數與運算，程式還只是一條直線往下跑。",
        "從這章開始，我們要教電腦做判斷與重複執行，",
        "讓它真正擁有解決複雜問題的邏輯能力。",
        "大家可以隨時點畫面上的按鈕試試看，我們馬上開始！"
      ],
      "estimatedDuration": 28.84,
      "actions": []
    },
    {
      "id": "s02_01_outline",
      "slide": 2,
      "model": "gemini-3.1-flash-tts-preview",
      "voice": "Umbriel",
      "title": "本章四大主題與互動地圖",
      "text": "先看這一頁的導覽地圖。第三章共三十一頁，分成四個單元：三之一談條件分支與邏輯盲點；三之二深入 while 與 for 迴圈、range 區間以及 break、continue；三之三用韓信點兵、海龜繪圖跟猜數字把觀念串起來；最後三之四整理了十三題觀念檢核。這頁每個虛線小節都能直接點擊跳轉，複習起來非常方便。",
      "captions": [
        "先看這一頁的導覽地圖，第三章共有三十一頁。",
        "分成四個單元：三之一談條件分支與邏輯盲點；",
        "三之二深入 while 與 for 迴圈、range 與 break、continue；",
        "三之三用韓信點兵、海龜繪圖與猜數字實戰；",
        "最後三之四整理了十三題隨堂觀念檢核。",
        "這頁每個虛線小節都能點擊跳轉，複習很方便。"
      ],
      "estimatedDuration": 33.76,
      "actions": []
    },
    {
      "id": "s03_01_three_structs",
      "slide": 3,
      "model": "gemini-3.1-flash-tts-preview",
      "voice": "Umbriel",
      "title": "結構化程式設計三大控制結構",
      "text": "電腦科學裡有個非常經典的定理，證明任何複雜的軟體，其實只需要三種控制結構就能組出來。第一種是循序結構，照順序一步一步往下執行；第二種是分支結構，遇到條件菱形就會依真假分道揚鑣；第三種則是迴圈結構，條件成立就反覆繞回執行，直到滿足終止條件才離開。",
      "captions": [
        "電腦科學有個經典定理：任何複雜軟體都能靠三種結構組成。",
        "第一種是循序結構，由上而下照順序一步一步執行。",
        "第二種是分支結構，遇到條件菱形會依真假分道揚鑣。",
        "第三種是迴圈結構，條件成立就反覆繞回執行，",
        "直到滿足終止條件，程式才會跳出繼續往下走。"
      ],
      "estimatedDuration": 30.6,
      "actions": [
        {
          "at": 0.0,
          "type": "click",
          "target": "[data-struct='seq']",
          "silent": true
        },
        {
          "at": 6.5,
          "type": "highlight",
          "target": "#structSvg"
        },
        {
          "at": 10.5,
          "type": "highlight",
          "target": "[data-struct='seq']"
        },
        {
          "at": 12.6,
          "type": "highlight",
          "target": "#structSvg"
        },
        {
          "at": 16.0,
          "type": "moveAndClick",
          "target": "[data-struct='branch']"
        },
        {
          "at": 18.8,
          "type": "highlight",
          "target": "#structSvg"
        },
        {
          "at": 22.4,
          "type": "moveAndClick",
          "target": "[data-struct='loop']"
        },
        {
          "at": 25.5,
          "type": "highlight",
          "target": "#structInfoCard"
        }
      ]
    },
    {
      "id": "s04_concept_01_intro",
      "slide": 4,
      "model": "gemini-3.1-flash-tts-preview",
      "voice": "Umbriel",
      "title": "條件分支心法：先建立兩大防錯直覺",
      "text": "正式進到實驗室寫程式前，我們先建立條件分支的核心觀念。很多同學一開始寫 if 判斷，語法明明對了卻還是算錯，問題九成都出在兩個地方：區塊縮排，還有條件排列順序。 我們先看左邊這張卡，Python 用冒號加上四格空白縮排來界定區塊。如果同一個區塊裡混用兩格跟四格空白，直譯器會直接報 IndentationError；但更危險的是忘記縮排，程式不會報錯，卻會讓那一行脫離 if 控制，不管條件成不成立都照常執行。 接著看右邊這張卡，if、elif 與 else 是一條互斥鏈，由上而下只要命中一關，執行完就會立刻跳出。所以處理分數區間時，一定要記得口訣：由嚴格寫到寬鬆。先判大於等於 90，再判大於等於 60，否則寬鬆條件會把後面吃掉形成死碼；寫完也別忘了測一下 60、59、90 這些邊界值。",
      "captions": [
        "進到實驗室前，我們先建立條件分支的核心觀念。",
        "寫 if 判斷常算錯，問題九成都出在兩個地方：",
        "一個是區塊縮排，另一個則是條件的排列順序。",
        "先看左邊：Python 用冒號加上四格縮排界定區塊。",
        "同區塊若混用空白數，直譯器會直接報縮排錯誤。",
        "但更危險的是忘記縮排，程式完全不會報錯，",
        "卻會讓該行脫離 if 控制，不管真假都永遠執行。",
        "再看右邊：if、elif、else 是由上而下的互斥鏈，",
        "只要命中第一個為 True 的條件，就會直接跳出。",
        "所以區間條件要「由嚴格寫到寬鬆」，先判 90 再判 60，",
        "否則寬鬆條件會吃掉後面分支，形成 Dead Code 死碼。",
        "寫完後也別忘了拿 60、59、90 等邊界值逐一檢查。"
      ],
      "estimatedDuration": 70.76,
      "actions": [
        {
          "at": 15.1,
          "type": "highlightText",
          "target": "#hl-p4-indent"
        },
        {
          "at": 16.5,
          "type": "highlightText",
          "target": "#hl-p4-order"
        },
        {
          "at": 18.5,
          "type": "revealCard"
        },
        {
          "at": 21.6,
          "type": "highlightText",
          "target": "#hl-p4-colon"
        },
        {
          "at": 22.8,
          "type": "highlightText",
          "target": "#hl-p4-indent4"
        },
        {
          "at": 30.5,
          "type": "highlightText",
          "target": "#hl-p4-indent-err"
        },
        {
          "at": 33.6,
          "type": "highlightText",
          "target": "#hl-p4-forgot-indent"
        },
        {
          "at": 39.8,
          "type": "highlightText",
          "target": "#hl-p4-always-run"
        },
        {
          "at": 42.3,
          "type": "revealCard"
        },
        {
          "at": 46.5,
          "type": "highlightText",
          "target": "#hl-p4-mutex"
        },
        {
          "at": 50.8,
          "type": "highlightText",
          "target": "#hl-p4-jump-out"
        },
        {
          "at": 55.8,
          "type": "highlightText",
          "target": "#hl-p4-strict-loose"
        },
        {
          "at": 63.8,
          "type": "highlightText",
          "target": "#hl-p4-deadcode"
        },
        {
          "at": 67.8,
          "type": "highlightText",
          "target": "#hl-p4-boundary"
        }
      ]
    },
    {
      "id": "s04_01_indent",
      "slide": 5,
      "model": "gemini-3.1-flash-tts-preview",
      "voice": "Umbriel",
      "title": "Python 縮排四情境實測：正確 vs. 邏輯錯 vs. 語法錯",
      "text": "我們來實測縮排實驗室的四種情境。先看最左邊的正確縮排，成績 20 分不滿 60 分，有縮排的 pass 跟 good 整個跳過，只會印出沒有縮排的 end。接著點一下「g 等於 75」，條件成立，區塊裡的兩行加上 end 就全部依序印出。但如果像第三個按鈕，一樣 20 分卻漏掉第四行縮排，程式完全不會報錯，反而會在輸出裡偷印出 good，這就是最難抓的邏輯錯誤！至於最右邊這種混用四格跟兩格空白的寫法，直譯器就會直接拋出 IndentationError 擋下執行。",
      "captions": [
        "我們實測縮排四情境：先看最左邊正確縮排 g 等於 20。",
        "20 分不滿 60，整個縮排區塊跳過，只印出無縮排的 end。",
        "接著點開「g 等於 75」，條件成立後 pass、good 與 end 全印出。",
        "若像第三鈕一樣 20 分卻漏縮排，程式不報錯卻偷印出 good。",
        "最後若混用不同空白縮排，直譯器直接拋出 IndentationError。"
      ],
      "estimatedDuration": 45.32,
      "actions": [
        {
          "at": 0.0,
          "type": "click",
          "target": "[data-imode='ok_low']",
          "silent": true
        },
        {
          "at": 4.2,
          "type": "highlight",
          "target": "[data-imode='ok_low']"
        },
        {
          "at": 9.4,
          "type": "highlight",
          "target": "#indentCode"
        },
        {
          "at": 13.2,
          "type": "highlight",
          "target": "#indentOut"
        },
        {
          "at": 15.9,
          "type": "moveAndClick",
          "target": "[data-imode='ok_high']"
        },
        {
          "at": 20.2,
          "type": "highlight",
          "target": "#indentOut"
        },
        {
          "at": 23.7,
          "type": "moveAndClick",
          "target": "[data-imode='logic_bug']"
        },
        {
          "at": 30.0,
          "type": "highlight",
          "target": "#indentOut"
        },
        {
          "at": 33.2,
          "type": "highlight",
          "target": "#indentHint"
        },
        {
          "at": 36.2,
          "type": "moveAndClick",
          "target": "[data-imode='syntax_err']"
        },
        {
          "at": 41.5,
          "type": "highlight",
          "target": "#indentOut"
        }
      ]
    },
    {
      "id": "s05_01_intro",
      "slide": 6,
      "model": "gemini-3.1-flash-tts-preview",
      "voice": "Umbriel",
      "title": "if / elif / else 互斥判斷鏈",
      "text": "接著看互動實驗室一。在 Python 裡面，if、elif 跟 else 是一條互斥的判斷鏈。你看畫面左邊的程式碼，現在成績 g 是 55 分；系統會從最上面的 g 大於等於 60 開始檢查，發現不成立，才往右邊流程圖的第二關走，命中 g 大於等於 50，所以印出 almost pass。 那如果成績剛好踩在邊界 60 分呢？我們點一下「邊界 g 等於 60」。注意看流程圖，第一關 g 大於等於 60 馬上成立，印出 pass 跟 good 之後，就直接跳到最底下的 end，底下的 elif 根本不會再檢查了。 現在換你試試看：你可以按一下暫停，點選上面的「g 等於 35」按鈕，看看當前面兩個條件都失敗時，流程圖會怎麼走進 else 分支。 很清楚對吧？前面兩關都是 False，程式就落進預設的 else 區塊，印出 fail 跟 not good，最後一樣匯流到 print end。這就是結構化程式設計裡，單一入口、單一出口的選擇結構。",
      "captions": [
        "看互動實驗室一：if、elif、else 是一條互斥判斷鏈。",
        "現在成績 g 為 55，先檢查最上面的 g 大於等於 60。",
        "發現不成立後才往第二關走，命中 g 大於等於 50，",
        "因此執行印出 almost pass。",
        "若成績剛好踩在邊界 60 分，我們點開邊界 g 等於 60。",
        "第一關 g 大於等於 60 馬上成立，印出 pass 與 good，",
        "接著直接匯流到底部 end，下面的 elif 全不再檢查。",
        "現在換你試試看：可以先按暫停鍵，",
        "點選上方「g 等於 35」觀察前面條件都失敗時，",
        "流程如何自動走進兜底的 else 分支。",
        "前面兩關都是 False，程式便落進預設的 else 區塊，",
        "印出 fail 與 not good，最後同樣匯流到 print end。",
        "這就是單一入口、單一出口的結構化選擇控制。"
      ],
      "estimatedDuration": 80.4,
      "actions": [
        {
          "at": 0.0,
          "type": "click",
          "target": "[data-bscore='55']",
          "silent": true
        },
        {
          "at": 8.5,
          "type": "highlight",
          "target": "#branchCode"
        },
        {
          "at": 16.2,
          "type": "highlight",
          "target": "#bfN1"
        },
        {
          "at": 24.0,
          "type": "highlight",
          "target": "#bfN2"
        },
        {
          "at": 28.2,
          "type": "highlight",
          "target": "#branchOut"
        },
        {
          "at": 34.5,
          "type": "moveAndClick",
          "target": "[data-bscore='60']"
        },
        {
          "at": 40.2,
          "type": "highlight",
          "target": "#bfB1"
        },
        {
          "at": 46.2,
          "type": "highlight",
          "target": "#bfEnd"
        },
        {
          "at": 56.5,
          "type": "highlight",
          "target": "[data-bscore='35']"
        },
        {
          "at": 67.0,
          "type": "moveAndClick",
          "target": "[data-bscore='35']"
        },
        {
          "at": 71.0,
          "type": "highlight",
          "target": "#bfB3"
        },
        {
          "at": 74.8,
          "type": "highlight",
          "target": "#branchOut"
        },
        {
          "at": 76.5,
          "type": "highlight",
          "target": "#bfEnd"
        }
      ]
    },
    {
      "id": "s06_01_deadcode_bug",
      "slide": 7,
      "model": "gemini-3.1-flash-tts-preview",
      "voice": "Umbriel",
      "title": "邏輯遮蔽、Dead Code 死碼與區間順序修復",
      "text": "接下來看互動實驗室二，一個 Python 完全不會報錯、初學者卻最常踩的邏輯地雷。先看上方預設的「錯誤寫法」，它把比較寬鬆的 g 大於等於 60 寫在最前面。你看數線區間跟輸出結果，輸入 95 分竟然只印出 pass，底下的 elif g 大於等於 90 被整塊遮住，變成永遠跑不到的 Dead Code 死碼！要怎麼修呢？我們點一下「修正寫法」，把最嚴格的 g 大於等於 90 放回第一關。看！90 到 100 分的綠色區間終於重見天日，95 分正確印出 excellent；我們把拉桿調到 75 分，也會漂亮落在 60 到 89 分的 pass 區間。",
      "captions": [
        "接著看互動實驗室二：Python 不報錯卻最常踩的邏輯地雷。",
        "預設「錯誤寫法」把寬鬆條件 g >= 60 寫在最前面，",
        "結果 95 分竟只印 pass，底下 g >= 90 被整塊遮住成 Dead Code。",
        "現在點開「修正寫法」，把最嚴格的 g >= 90 放回第一關。",
        "90 到 100 分綠色區間重見天日，95 分正確印出 excellent！",
        "把分數拉桿調到 75 分，也準確落在 60 到 89 分的 pass 區間。"
      ],
      "estimatedDuration": 58.16,
      "actions": [
        {
          "at": 0.0,
          "type": "click",
          "target": "#deadBugBtn",
          "silent": true
        },
        {
          "at": 0.1,
          "type": "slider",
          "target": "#deadSlider",
          "value": 95,
          "silent": true
        },
        {
          "at": 9.8,
          "type": "highlight",
          "target": "#deadBugBtn"
        },
        {
          "at": 13.5,
          "type": "highlight",
          "target": "#deadCode"
        },
        {
          "at": 18.4,
          "type": "highlight",
          "target": "#deadNumline"
        },
        {
          "at": 22.2,
          "type": "highlight",
          "target": "#deadOut"
        },
        {
          "at": 26.5,
          "type": "highlight",
          "target": "#deadCode"
        },
        {
          "at": 36.5,
          "type": "moveAndClick",
          "target": "#deadFixBtn"
        },
        {
          "at": 44.5,
          "type": "highlight",
          "target": "#deadNumline"
        },
        {
          "at": 49.0,
          "type": "highlight",
          "target": "#deadOut"
        },
        {
          "at": 52.0,
          "type": "sliderSmooth",
          "target": "#deadSlider",
          "from": 95,
          "to": 75,
          "duration": 1.5
        },
        {
          "at": 54.8,
          "type": "highlight",
          "target": "#deadOut"
        }
      ]
    },
    {
      "id": "s08_01_intro",
      "slide": 8,
      "model": "gemini-3.1-flash-tts-preview",
      "voice": "Umbriel",
      "title": "邏輯運算子與 Python 單層條件式心法",
      "text": "當條件同時牽涉好幾個變數或數值區間時，很多同學會把 if 一層包一層寫得很深。其實只要善用邏輯運算子，搭配 Python 的獨門語法，就能寫出乾淨又防呆的單層條件式。 先看左邊這張卡，三大邏輯運算子的口訣很直覺：and 要兩邊都為真，or 只要任一邊成立就算真，not 則是真假反轉。另外要特別小心新手常踩的地雷：單等號是賦值指派，雙等號才是比較相等，在 if 裡寫錯單等號會直接報 SyntaxError。 再看右邊這張卡，Python 有兩個超好用的絕技。第一個是鏈式比較，能直接寫成數學課本的 12 小於等於 age 小於等於 20；第二個則是短路求值：and 看到左邊是 False 就不算右邊，所以把 x 不等於 0 放左邊，就能安全避開 ZeroDivisionError 除以零錯誤。",
      "captions": [
        "條件牽涉多變數或區間時，不需寫層層巢狀 if。",
        "只要善用邏輯運算子與 Python 獨門語法，",
        "就能寫出簡潔又防呆的單層條件式。",
        "左卡三大運算子：and 需兩邊都真，or 任一邊真即為真，",
        "not 則將真假反轉，邏輯組合一目了然。",
        "新手必防：單等號 = 是指派，雙等號 == 才是比較相等，",
        "在 if 條件誤寫單等號會直接觸發 SyntaxError。",
        "右卡兩大絕技：第一是鏈式比較，如 12 <= age <= 20。",
        "第二是短路求值：and 左側為 False 就不算右側，",
        "把 x != 0 放左邊即可避開 ZeroDivisionError 除以零。"
      ],
      "estimatedDuration": 71.6,
      "actions": [
        {
          "at": 9.8,
          "type": "highlightText",
          "target": "#hl-p8-logicops"
        },
        {
          "at": 12.2,
          "type": "highlightText",
          "target": "#hl-p8-pymagic"
        },
        {
          "at": 19.8,
          "type": "revealCard"
        },
        {
          "at": 24.5,
          "type": "highlightText",
          "target": "#hl-p8-and"
        },
        {
          "at": 27.2,
          "type": "highlightText",
          "target": "#hl-p8-or"
        },
        {
          "at": 30.2,
          "type": "highlightText",
          "target": "#hl-p8-not"
        },
        {
          "at": 36.2,
          "type": "highlightText",
          "target": "#hl-p8-assign"
        },
        {
          "at": 39.0,
          "type": "highlightText",
          "target": "#hl-p8-compare"
        },
        {
          "at": 47.0,
          "type": "revealCard"
        },
        {
          "at": 51.8,
          "type": "highlightText",
          "target": "#hl-p8-chain"
        },
        {
          "at": 59.5,
          "type": "highlightText",
          "target": "#hl-p8-short"
        },
        {
          "at": 68.5,
          "type": "highlightText",
          "target": "#hl-p8-zerodiv"
        }
      ]
    },
    {
      "id": "s09_01_logic_lab",
      "slide": 9,
      "model": "gemini-3.1-flash-tts-preview",
      "voice": "Umbriel",
      "title": "互動實驗室 3：邏輯運算子與即時真值表",
      "text": "來到互動實驗室三，我們直接對比左邊的巢狀 if 跟下方的單行 and 合併寫法。現在性別是男、年齡 18 歲；當我們把年齡滑桿拉到 16 歲，符合 12 到 20 歲的區間但性別還沒中；接著再切換成女性 F，右側真值表的高亮列就會瞬間跳到兩邊皆真，條件成立印出符合資格！",
      "captions": [
        "對比巢狀 if 與單行鏈式比較加 and 合併寫法。",
        "先將年齡滑桿拉至 16 歲（區間為真、性別為假）；",
        "再點擊切換為女性 F，右側真值表立刻亮起兩邊皆真！"
      ],
      "estimatedDuration": 29.28,
      "actions": [
        {
          "at": 0.0,
          "type": "click",
          "target": "[data-gender='M']",
          "silent": true
        },
        {
          "at": 0.1,
          "type": "slider",
          "target": "#ageSlider",
          "value": 18,
          "silent": true
        },
        {
          "at": 3.2,
          "type": "highlight",
          "target": "#logicCode"
        },
        {
          "at": 11.5,
          "type": "sliderSmooth",
          "target": "#ageSlider",
          "from": 18,
          "to": 16,
          "duration": 1.3
        },
        {
          "at": 19.5,
          "type": "moveAndClick",
          "target": "[data-gender='F']"
        },
        {
          "at": 22.0,
          "type": "highlight",
          "target": "#truthTable"
        }
      ]
    },
    {
      "id": "s10_01_intro",
      "slide": 10,
      "model": "gemini-3.1-flash-tts-preview",
      "voice": "Umbriel",
      "title": "while 迴圈引言：三要素與哨兵值",
      "text": "進入三之二迴圈控制。當我們事前不知道程式要重複幾次時，while 迴圈是最自然的選擇。動手寫之前先養成兩個習慣：檢查控制迴圈的三要素，並掌握控制結束的哨兵值機制。 先看左邊這張卡，寫 while 必備三要素：第一要有初始值，第二要有前測終止條件，第三是迴圈內一定要有往終止方向收斂的更新陳述。忘記寫更新或步進踩不到條件，就會陷入無窮迴圈，這時終端機按 Ctrl 加 C 就能強制中斷。 再看右邊這張卡，哨兵值就是用來標記輸入結束的特殊訊號，像是負 999。為什麼負 999 常被誤加進去？因為 while 是前測式迴圈，在迴圈內讀到負 999 當下不會立刻跳出，必須加上 if grade 不等於負 999 攔截守衛才安全。",
      "captions": [
        "未知重複次數時，while 迴圈是最自然的選擇。",
        "動手前先確認控制迴圈的「三要素」，",
        "並掌握控制結束訊號的「哨兵值」防呆機制。",
        "左卡必查三要素：初始值、終止條件、收斂更新。",
        "若忘記更新控制變數或方向錯誤，便會陷入無窮迴圈；",
        "終端機卡死時可用 Ctrl + C 強制中斷執行。",
        "右卡哨兵值（如 -999）用來約定輸入結束的特殊訊號。",
        "while 屬前測式迴圈，讀到 -999 當下不會立刻跳出，",
        "必須在累加前加 if grade != -999 守衛攔截才安全。"
      ],
      "estimatedDuration": 70.12,
      "actions": [
        {
          "at": 11.5,
          "type": "highlightText",
          "target": "#hl-p10-three"
        },
        {
          "at": 16.2,
          "type": "highlightText",
          "target": "#hl-p10-sentinel"
        },
        {
          "at": 21.0,
          "type": "revealCard"
        },
        {
          "at": 25.2,
          "type": "highlightText",
          "target": "#hl-p10-init"
        },
        {
          "at": 27.2,
          "type": "highlightText",
          "target": "#hl-p10-cond"
        },
        {
          "at": 30.2,
          "type": "highlightText",
          "target": "#hl-p10-upd"
        },
        {
          "at": 43.0,
          "type": "highlightText",
          "target": "#hl-p10-ctrlc"
        },
        {
          "at": 46.8,
          "type": "revealCard"
        },
        {
          "at": 58.0,
          "type": "highlightText",
          "target": "#hl-p10-pretest"
        },
        {
          "at": 61.0,
          "type": "highlightText",
          "target": "#hl-p10-noexit"
        },
        {
          "at": 65.2,
          "type": "highlightText",
          "target": "#hl-p10-guard"
        }
      ]
    },
    {
      "id": "s11_01_while_lab",
      "slide": 11,
      "model": "gemini-3.1-flash-tts-preview",
      "voice": "Umbriel",
      "title": "while 步進追蹤與無窮迴圈模擬",
      "text": "我們在這一頁實際追蹤 1 加到 5 的 while 迴圈。先看正常模式：每按一次下一步，指標就會先檢查 x 小於等於 5，再把 x 累加進 total，最後執行 x 加等於 1。接著我們點一下「模擬忘記寫 x 加等於 1」並按自動播放，你看執行次數不斷暴衝，x 卻永遠卡在 1，最後被安全機制強制煞車！",
      "captions": [
        "先看正常模式：單步追蹤檢查條件、累加與 x += 1 更新。",
        "再切換「模擬忘記寫 x += 1」並開啟自動播放：",
        "x 永遠卡在 1 不斷空轉，直到觸發安全煞車攔截！"
      ],
      "estimatedDuration": 31.2,
      "actions": [
        {
          "at": 0.0,
          "type": "click",
          "target": "#whileInfBtn.is-danger",
          "silent": true
        },
        {
          "at": 0.1,
          "type": "click",
          "target": "#whileResetBtn",
          "silent": true
        },
        {
          "at": 4.2,
          "type": "highlight",
          "target": "#whileCode"
        },
        {
          "at": 6.6,
          "type": "moveAndClick",
          "target": "#whileStepBtn"
        },
        {
          "at": 9.0,
          "type": "click",
          "target": "#whileStepBtn",
          "silent": true
        },
        {
          "at": 12.5,
          "type": "click",
          "target": "#whileStepBtn",
          "silent": true
        },
        {
          "at": 14.8,
          "type": "highlight",
          "target": "#wBoxSum"
        },
        {
          "at": 17.8,
          "type": "moveAndClick",
          "target": "#whileInfBtn:not(.is-danger)"
        },
        {
          "at": 22.3,
          "type": "moveAndClick",
          "target": "#whilePlayBtn"
        },
        {
          "at": 24.2,
          "type": "highlight",
          "target": "#wBoxIter"
        },
        {
          "at": 28.8,
          "type": "highlight",
          "target": "#whileExplain"
        }
      ]
    },
    {
      "id": "s12_01_sentinel_lab",
      "slide": 12,
      "model": "gemini-3.1-flash-tts-preview",
      "voice": "Umbriel",
      "title": "哨兵值陷阱：-999 為何讓總和變 -801？",
      "text": "這裡重現最經典的哨兵值陷阱。依序送入 100、98 跟負 999 三筆資料：沒加防呆前，讀到 100 跟 98 加成 198；第三筆讀到負 999 時，while 還沒回到上面檢查，就把負 999 累加進去變負 801！接著我們切到「加上 if 防呆」重新跑一次這三筆，負 999 就會被成功擋下，正確停在 198。",
      "captions": [
        "無防呆依序讀入 100、98、-999：第三筆還沒重檢 while",
        "就被誤加上去，總和從 198 瞬間變成 -801！",
        "切換「加上 if grade != -999」重跑，成功攔截保住 198。"
      ],
      "estimatedDuration": 36.12,
      "actions": [
        {
          "at": 0.0,
          "type": "click",
          "target": "#sentBugBtn",
          "silent": true
        },
        {
          "at": 0.1,
          "type": "click",
          "target": "#sentResetBtn",
          "silent": true
        },
        {
          "at": 4.2,
          "type": "highlight",
          "target": "#sentQueue"
        },
        {
          "at": 10.5,
          "type": "moveAndClick",
          "target": "#sentStepBtn"
        },
        {
          "at": 12.8,
          "type": "click",
          "target": "#sentStepBtn",
          "silent": true
        },
        {
          "at": 16.5,
          "type": "moveAndClick",
          "target": "#sentStepBtn"
        },
        {
          "at": 23.5,
          "type": "highlight",
          "target": "#sBoxSum"
        },
        {
          "at": 26.2,
          "type": "moveAndClick",
          "target": "#sentFixBtn"
        },
        {
          "at": 28.8,
          "type": "click",
          "target": "#sentStepBtn",
          "silent": true
        },
        {
          "at": 30.0,
          "type": "click",
          "target": "#sentStepBtn",
          "silent": true
        },
        {
          "at": 31.2,
          "type": "moveAndClick",
          "target": "#sentStepBtn"
        },
        {
          "at": 34.2,
          "type": "highlight",
          "target": "#sentOut"
        }
      ]
    },
    {
      "id": "s13_01_intro",
      "slide": 13,
      "model": "gemini-3.1-flash-tts-preview",
      "voice": "Umbriel",
      "title": "for 迴圈與 range 半開區間引言",
      "text": "如果事前就知道重複次數，或想逐一走訪串列內容，用 for 迴圈會更簡潔安全。我們先對照 for 與 while 的分工，再把 range 的半開區間鐵則牢牢記起來。 先看左邊這張卡，for 適合用在已知次數或走訪容器，而且像 for g in grades 這類寫法，變數 g 拿到的直接就是串列裡的元素值本身，不是索引。相對地，次數未知、看條件結束的情境，就交給 while 處理。 再看右邊這張卡，range 三大鐵則第一個就是左閉右開，包含起點、嚴格排除終點，所以 range 1 到 10 只到 9。想倒著數，第三個步長參數一定要加負號；另外要注意 step 不可為 0，方向相反或 range 0 則會產生空序列、跑零次。",
      "captions": [
        "已知重複次數或走訪串列時，用 for 迴圈更精簡安全。",
        "先釐清 for 與 while 的適用情境分工，",
        "再掌握 range() 的半開區間設計鐵則。",
        "左卡：for 用於已知次數或走訪容器，直接取出元素值；",
        "與 C 語言靠索引取值不同。",
        "未知次數或條件觸發結束，則交給 while 手動更新。",
        "右卡 range 鐵則：左閉右開，包含起點、嚴格排除終點。",
        "倒數遞減必須設定負號步長；step 不可為 0（會報錯），",
        "若起訖方向相反或 range(0) 則產生空序列跑 0 次。"
      ],
      "estimatedDuration": 62.6,
      "actions": [
        {
          "at": 4.7,
          "type": "highlightText",
          "target": "#hl-p13-for"
        },
        {
          "at": 11.8,
          "type": "highlightText",
          "target": "#hl-p13-range"
        },
        {
          "at": 17.5,
          "type": "revealCard"
        },
        {
          "at": 20.5,
          "type": "highlightText",
          "target": "#hl-p13-known"
        },
        {
          "at": 28.3,
          "type": "highlightText",
          "target": "#hl-p13-val"
        },
        {
          "at": 34.0,
          "type": "highlightText",
          "target": "#hl-p13-unknown"
        },
        {
          "at": 39.5,
          "type": "revealCard"
        },
        {
          "at": 44.2,
          "type": "highlightText",
          "target": "#hl-p13-halfopen"
        },
        {
          "at": 53.8,
          "type": "highlightText",
          "target": "#hl-p13-neg"
        },
        {
          "at": 56.2,
          "type": "highlightText",
          "target": "#hl-p13-step0"
        },
        {
          "at": 60.2,
          "type": "highlightText",
          "target": "#hl-p13-empty"
        }
      ]
    },
    {
      "id": "s14_01_for_list",
      "slide": 14,
      "model": "gemini-3.1-flash-tts-preview",
      "voice": "Umbriel",
      "title": "for ... in list 直接走訪串列元素值",
      "text": "我們實際走訪串列 [20, 30, 80, 90] 看看。和傳統 C 語言要自己管索引 i 不同，Python 的 for g in grades 會把串列裡的數字一個一個直接送進變數 g。每按一次走訪，你可以看到指標一格一格向右移動，g 依序拿到的直接就是 20、30、80 跟 90，同時累計進 total 得到 220。",
      "captions": [
        "實測走訪 grades = [20, 30, 80, 90]：",
        "指標依序掃過每一格，變數 g 直接取得 20、30、80、90，",
        "而非索引編號 0, 1, 2, 3，最後累計 total 為 220。"
      ],
      "estimatedDuration": 34.16,
      "actions": [
        {
          "at": 0.0,
          "type": "click",
          "target": "#listResetBtn",
          "silent": true
        },
        {
          "at": 12.5,
          "type": "highlight",
          "target": "#listCode"
        },
        {
          "at": 21.0,
          "type": "moveAndClick",
          "target": "#listStepBtn"
        },
        {
          "at": 23.5,
          "type": "moveAndClick",
          "target": "#listStepBtn"
        },
        {
          "at": 26.0,
          "type": "moveAndClick",
          "target": "#listStepBtn"
        },
        {
          "at": 28.5,
          "type": "moveAndClick",
          "target": "#listStepBtn"
        },
        {
          "at": 30.5,
          "type": "highlight",
          "target": "#listCells"
        },
        {
          "at": 32.5,
          "type": "highlight",
          "target": "#lBoxSum"
        }
      ]
    },
    {
      "id": "s15_01_range_lab",
      "slide": 15,
      "model": "gemini-3.1-flash-tts-preview",
      "voice": "Umbriel",
      "title": "互動實驗室 4：range() 數線跳躍與空序列陷阱",
      "text": "接著看互動實驗室四，用數線一眼看穿 range。預設的 range(1, 10) 包含起點 1 但不包含 10；如果看最左邊的 range(5)，起點預設從 0 數到 4。點開 range(2, 10, 2)，數線會以步長 2 踩出偶數跳躍；切換遞減 10 到 0 步長負 2 就會倒著跳。最後點這個陷阱按鈕 range(10, 0, 1)，方向相反忘記加負號，就會安靜地產出零個元素的空序列！",
      "captions": [
        "數線視覺化：range(5) 從 0 到 4；range(1, 10) 只到 9。",
        "點開 range(2, 10, 2) 跨兩格跳躍；遞減需設負步長 -2。",
        "陷阱 range(10, 0, 1) 方向相反不報錯，直接產出空序列！"
      ],
      "estimatedDuration": 40.28,
      "actions": [
        {
          "at": 0.0,
          "type": "click",
          "target": "[data-rng='1,10,1']",
          "silent": true
        },
        {
          "at": 5.5,
          "type": "highlight",
          "target": "#rangeSvg"
        },
        {
          "at": 11.5,
          "type": "moveAndClick",
          "target": "[data-rng='0,5,1']"
        },
        {
          "at": 17.2,
          "type": "moveAndClick",
          "target": "[data-rng='2,10,2']"
        },
        {
          "at": 24.2,
          "type": "moveAndClick",
          "target": "[data-rng='10,0,-2']"
        },
        {
          "at": 29.5,
          "type": "moveAndClick",
          "target": "[data-rng='10,0,1']"
        },
        {
          "at": 35.5,
          "type": "highlight",
          "target": "#rangeStats"
        }
      ]
    },
    {
      "id": "s16_01_intro",
      "slide": 16,
      "model": "gemini-3.1-flash-tts-preview",
      "voice": "Umbriel",
      "title": "巢狀迴圈引言：時針分針與 range(0)",
      "text": "迴圈裡面再包一層迴圈時，很多初學者會搞混到底誰先動。我們先用時鐘的時針與分針建立直覺，再盯緊一個最常出錯的邊界：空序列 range 0。 先看左邊這張卡，外層變數 i 就像時針每走一步，內層變數 j 就像分針必須跑完整個範圍，等內層跑完外層才會進位。計算總次數時，固定邊界是 M 乘 N，相依三角形則是 1 加到 n；最後要看緊有縮排跟沒縮排的 print，決定哪裡負責換行。 再看右邊這張卡，這是下頁 CCQ 5 的關鍵提醒。當外層 i 等於 0 時，內層 range 0 是空序列，所以內圈完全不會進去執行！程式會直接跳過內層，執行外層第四行的 print end 等於減號。",
      "captions": [
        "迴圈內再包迴圈，追蹤順序常容易看花眼。",
        "先以「時針與分針」建立內外層執行直覺，",
        "再鎖定 i = 0 時的空序列 range(0) 關鍵邊界。",
        "左卡：外層 i 每動一步，內層 j 必從頭到尾跑完整圈。",
        "固定邊界共跑 O(M × N) 次；相依外層則為 n(n+1)/2 次。",
        "看清 print 縮排層級，才能判斷同行相接或換行。",
        "右卡關鍵提醒：當 i = 0 時，內層 range(0) 為空序列。",
        "此時內圈一次都不會進入，程式直接跳至外層第 4 行",
        "執行 print(end=\"-\")，形成開頭的第一個減號。"
      ],
      "estimatedDuration": 66.36,
      "actions": [
        {
          "at": 7.2,
          "type": "highlightText",
          "target": "#hl-p16-clock"
        },
        {
          "at": 14.8,
          "type": "highlightText",
          "target": "#hl-p16-range0"
        },
        {
          "at": 17.5,
          "type": "revealCard"
        },
        {
          "at": 27.5,
          "type": "highlightText",
          "target": "#hl-p16-rule"
        },
        {
          "at": 33.0,
          "type": "highlightText",
          "target": "#hl-p16-mn"
        },
        {
          "at": 36.2,
          "type": "highlightText",
          "target": "#hl-p16-tri"
        },
        {
          "at": 39.8,
          "type": "highlightText",
          "target": "#hl-p16-end"
        },
        {
          "at": 46.2,
          "type": "revealCard"
        },
        {
          "at": 54.5,
          "type": "highlightText",
          "target": "#hl-p16-empty"
        },
        {
          "at": 59.5,
          "type": "highlightText",
          "target": "#hl-p16-skip"
        },
        {
          "at": 62.0,
          "type": "highlightText",
          "target": "#hl-p16-outer"
        }
      ]
    },
    {
      "id": "s17_01_nested_lab",
      "slide": 17,
      "model": "gemini-3.1-flash-tts-preview",
      "voice": "Umbriel",
      "title": "互動實驗室 5：巢狀迴圈二維追蹤與 CCQ 5",
      "text": "來到互動實驗室五，親自追蹤巢狀迴圈。先看乘法表，點幾次單步，你看外層 i 停在 1，內層 j 已經連續跑完 1 到 5，填滿整列後 i 才進位成 2。我們稍微切換星號三角形感受一下；接著點開第三個按鈕「模擬 CCQ 5」，特別注意看開頭：當 i 是 0、range 0 為空，左側黃色箭頭直接跳過內圈，印出開頭的減號；自動跑完就是「減一、減二二、減三三三、減」！",
      "captions": [
        "乘法表單步示範：i 停在 1，內層 j 跑完 1–5 後 i 才進位。",
        "切換星號三角形看遞增結構；再進入「模擬 CCQ 5」：",
        "i = 0 時 range(0) 跳過內圈先印 -，最終輸出 -1-22-333-！"
      ],
      "estimatedDuration": 47.04,
      "actions": [
        {
          "at": 0.0,
          "type": "click",
          "target": "#nestModeMul",
          "silent": true
        },
        {
          "at": 0.1,
          "type": "click",
          "target": "#nestResetBtn",
          "silent": true
        },
        {
          "at": 5.8,
          "type": "moveAndClick",
          "target": "#nestStepBtn"
        },
        {
          "at": 7.2,
          "type": "click",
          "target": "#nestStepBtn",
          "silent": true
        },
        {
          "at": 8.0,
          "type": "click",
          "target": "#nestStepBtn",
          "silent": true
        },
        {
          "at": 9.0,
          "type": "click",
          "target": "#nestStepBtn",
          "silent": true
        },
        {
          "at": 9.8,
          "type": "click",
          "target": "#nestStepBtn",
          "silent": true
        },
        {
          "at": 10.6,
          "type": "click",
          "target": "#nestStepBtn",
          "silent": true
        },
        {
          "at": 11.4,
          "type": "click",
          "target": "#nestStepBtn",
          "silent": true
        },
        {
          "at": 12.2,
          "type": "click",
          "target": "#nestStepBtn",
          "silent": true
        },
        {
          "at": 13.0,
          "type": "click",
          "target": "#nestStepBtn",
          "silent": true
        },
        {
          "at": 13.8,
          "type": "click",
          "target": "#nestStepBtn",
          "silent": true
        },
        {
          "at": 14.6,
          "type": "click",
          "target": "#nestStepBtn",
          "silent": true
        },
        {
          "at": 15.8,
          "type": "highlight",
          "target": "#nestVisual"
        },
        {
          "at": 16.8,
          "type": "click",
          "target": "#nestStepBtn",
          "silent": true
        },
        {
          "at": 17.6,
          "type": "click",
          "target": "#nestStepBtn",
          "silent": true
        },
        {
          "at": 18.4,
          "type": "highlight",
          "target": "#nValI"
        },
        {
          "at": 20.6,
          "type": "moveAndClick",
          "target": "#nestModeTri"
        },
        {
          "at": 22.0,
          "type": "click",
          "target": "#nestPlayBtn",
          "silent": true
        },
        {
          "at": 24.6,
          "type": "moveAndClick",
          "target": "#nestModeCcq5"
        },
        {
          "at": 30.8,
          "type": "click",
          "target": "#nestStepBtn",
          "silent": true
        },
        {
          "at": 33.2,
          "type": "click",
          "target": "#nestStepBtn",
          "silent": true
        },
        {
          "at": 36.5,
          "type": "click",
          "target": "#nestStepBtn",
          "silent": true
        },
        {
          "at": 40.2,
          "type": "moveAndClick",
          "target": "#nestPlayBtn"
        },
        {
          "at": 43.8,
          "type": "highlight",
          "target": "#nestOut"
        }
      ]
    },
    {
      "id": "s18_01_intro",
      "slide": 18,
      "model": "gemini-3.1-flash-tts-preview",
      "voice": "Umbriel",
      "title": "break、continue 與 for ... else 引言",
      "text": "迴圈跑一半想提早煞車，或是想略過某一輪，就要精準分清楚 break 跟 continue。最後再學一個 Python 獨門的 for else 語法，能讓你的搜尋程式大幅瘦身。 先看左邊這張卡，break 會立刻結束它所在的整層迴圈，後面都不跑了；continue 則只跳過本輪剩下的程式碼，馬上飛回迴圈頭展開下一輪。如果寫雙層巢狀迴圈，break 只會跳出最內層；而 while 搭配 continue 前，一定要記得先更新變數。 再看右邊這張卡，教你一個終身受用的口訣：把跟 for 對齊的 else，在心裡直接唸成 no break！意思是整圈跑完、全程都沒碰到 break，就會進入 else；相反地，只要中途觸發了 break，就會直接跳過 else。",
      "captions": [
        "提前離開迴圈或略過單輪，須分清 break 與 continue。",
        "再搭配 Python 獨門的 for ... else 語法，",
        "搜尋或質數判斷程式立刻省去旗標變數！",
        "左卡：break 立刻結束整層迴圈；continue 只跳過本輪。",
        "巢狀迴圈中 break 僅跳出最內層；",
        "while 用 continue 前務必先更新變數以免死迴圈。",
        "右卡口訣：將對齊 for 的 else: 唸成 nobreak:！",
        "全程沒碰到 break 正常跑完 ➔ 進入 else 區塊；",
        "途中觸發了 break 提前中斷 ➔ 完全跳過 else 區塊。"
      ],
      "estimatedDuration": 61.84,
      "actions": [
        {
          "at": 6.35,
          "type": "highlightText",
          "target": "#hl-p18-break"
        },
        {
          "at": 7.75,
          "type": "highlightText",
          "target": "#hl-p18-cont"
        },
        {
          "at": 10.75,
          "type": "highlightText",
          "target": "#hl-p18-forelse"
        },
        {
          "at": 16.8,
          "type": "revealCard"
        },
        {
          "at": 18.83,
          "type": "highlightText",
          "target": "#hl-p18-break-eff"
        },
        {
          "at": 24.63,
          "type": "highlightText",
          "target": "#hl-p18-cont-eff"
        },
        {
          "at": 34.0,
          "type": "highlightText",
          "target": "#hl-p18-inner"
        },
        {
          "at": 39.5,
          "type": "highlightText",
          "target": "#hl-p18-upd"
        },
        {
          "at": 42.8,
          "type": "revealCard"
        },
        {
          "at": 49.5,
          "type": "highlightText",
          "target": "#hl-p18-nobreak"
        },
        {
          "at": 55.5,
          "type": "highlightText",
          "target": "#hl-p18-enter-else"
        },
        {
          "at": 60.0,
          "type": "highlightText",
          "target": "#hl-p18-skip-else"
        }
      ]
    },
    {
      "id": "s19_01_break_continue_lab",
      "slide": 19,
      "model": "gemini-3.1-flash-tts-preview",
      "voice": "Umbriel",
      "title": "互動實驗室 6：break vs. continue 跳躍軌跡",
      "text": "在互動實驗室六，我們用綠黃紅軌道直接看懂差異。先看紅色的 break 模式：1 到 4 正常累加到 10，但當 i 走到 5 踩進 break，整個迴圈瞬間喊停跳出來，後面的 6 到 9 完全變紅封存！接著切換右側的 continue 模式，這次想只加奇數：遇到偶數 2 就踩進 continue 直接跳過累加、黃色劃掉，但迴圈沒有結束，馬上迎來奇數 3 繼續執行。",
      "captions": [
        "break 模式：i = 1..4 累加到 10，遇 i == 5 直接結束迴圈。",
        "切換 continue 模式只加奇數：遇偶數 2 直接跳過本輪，",
        "迴圈並未中止，隨即回到頂端繼續執行下一輪 i = 3。"
      ],
      "estimatedDuration": 36.56,
      "actions": [
        {
          "at": 0.0,
          "type": "click",
          "target": "#bcModeBreak",
          "silent": true
        },
        {
          "at": 0.1,
          "type": "click",
          "target": "#bcResetBtn",
          "silent": true
        },
        {
          "at": 5.5,
          "type": "highlight",
          "target": "#bcCode"
        },
        {
          "at": 6.4,
          "type": "click",
          "target": "#bcStepBtn",
          "silent": true
        },
        {
          "at": 6.8,
          "type": "click",
          "target": "#bcStepBtn",
          "silent": true
        },
        {
          "at": 7.2,
          "type": "click",
          "target": "#bcStepBtn",
          "silent": true
        },
        {
          "at": 7.6,
          "type": "click",
          "target": "#bcStepBtn",
          "silent": true
        },
        {
          "at": 8.0,
          "type": "click",
          "target": "#bcStepBtn",
          "silent": true
        },
        {
          "at": 8.4,
          "type": "click",
          "target": "#bcStepBtn",
          "silent": true
        },
        {
          "at": 8.8,
          "type": "click",
          "target": "#bcStepBtn",
          "silent": true
        },
        {
          "at": 9.2,
          "type": "click",
          "target": "#bcStepBtn",
          "silent": true
        },
        {
          "at": 9.6,
          "type": "click",
          "target": "#bcStepBtn",
          "silent": true
        },
        {
          "at": 10.0,
          "type": "click",
          "target": "#bcStepBtn",
          "silent": true
        },
        {
          "at": 10.4,
          "type": "click",
          "target": "#bcStepBtn",
          "silent": true
        },
        {
          "at": 10.8,
          "type": "click",
          "target": "#bcStepBtn",
          "silent": true
        },
        {
          "at": 11.2,
          "type": "click",
          "target": "#bcStepBtn",
          "silent": true
        },
        {
          "at": 11.6,
          "type": "click",
          "target": "#bcStepBtn",
          "silent": true
        },
        {
          "at": 12.2,
          "type": "moveAndClick",
          "target": "#bcStepBtn"
        },
        {
          "at": 13.8,
          "type": "click",
          "target": "#bcStepBtn",
          "silent": true
        },
        {
          "at": 15.2,
          "type": "click",
          "target": "#bcStepBtn",
          "silent": true
        },
        {
          "at": 17.8,
          "type": "highlight",
          "target": "#bcTrack"
        },
        {
          "at": 21.2,
          "type": "moveAndClick",
          "target": "#bcModeCont"
        },
        {
          "at": 24.4,
          "type": "click",
          "target": "#bcStepBtn",
          "silent": true
        },
        {
          "at": 25.0,
          "type": "click",
          "target": "#bcStepBtn",
          "silent": true
        },
        {
          "at": 25.6,
          "type": "click",
          "target": "#bcStepBtn",
          "silent": true
        },
        {
          "at": 26.2,
          "type": "click",
          "target": "#bcStepBtn",
          "silent": true
        },
        {
          "at": 27.0,
          "type": "click",
          "target": "#bcStepBtn",
          "silent": true
        },
        {
          "at": 27.8,
          "type": "click",
          "target": "#bcStepBtn",
          "silent": true
        },
        {
          "at": 28.6,
          "type": "moveAndClick",
          "target": "#bcStepBtn"
        },
        {
          "at": 31.5,
          "type": "click",
          "target": "#bcStepBtn",
          "silent": true
        },
        {
          "at": 33.8,
          "type": "highlight",
          "target": "#bcTrack"
        }
      ]
    },
    {
      "id": "s20_01_for_else_lab",
      "slide": 20,
      "model": "gemini-3.1-flash-tts-preview",
      "voice": "Umbriel",
      "title": "for ... else 質數檢測器實測（v=7 vs v=6）",
      "text": "第 20 頁實際演練 for else 質數檢測。先看質數 7：從 2 一路試除到 6 全都除不盡、一次 break 都沒踩到，所以跑完迴圈就順理成章走進 else，印出 7 是質數！接著切換合數 v 等於 6：第一輪拿 2 去除就整除，立刻踩到 break 飛過底下的 else，直接結束！上面的 9 跟 11 也留給大家點點看。",
      "captions": [
        "測 v = 7：試除 2 到 6 皆未整除，未觸發 break ➔ 進 else！",
        "切換合數 v = 6：第一輪除 2 整除即觸發 break 跳過 else。",
        "上方另有 v = 9 與 v = 11 鈕，可隨時親手驗證。"
      ],
      "estimatedDuration": 37.68,
      "actions": [
        {
          "at": 0.0,
          "type": "click",
          "target": "[data-prime='7']",
          "silent": true
        },
        {
          "at": 3.7,
          "type": "highlight",
          "target": "#primeCode"
        },
        {
          "at": 5.2,
          "type": "click",
          "target": "#primeStepBtn",
          "silent": true
        },
        {
          "at": 5.8,
          "type": "click",
          "target": "#primeStepBtn",
          "silent": true
        },
        {
          "at": 6.4,
          "type": "click",
          "target": "#primeStepBtn",
          "silent": true
        },
        {
          "at": 7.0,
          "type": "click",
          "target": "#primeStepBtn",
          "silent": true
        },
        {
          "at": 7.6,
          "type": "click",
          "target": "#primeStepBtn",
          "silent": true
        },
        {
          "at": 8.2,
          "type": "click",
          "target": "#primeStepBtn",
          "silent": true
        },
        {
          "at": 8.8,
          "type": "click",
          "target": "#primeStepBtn",
          "silent": true
        },
        {
          "at": 9.4,
          "type": "click",
          "target": "#primeStepBtn",
          "silent": true
        },
        {
          "at": 10.0,
          "type": "click",
          "target": "#primeStepBtn",
          "silent": true
        },
        {
          "at": 10.8,
          "type": "click",
          "target": "#primeStepBtn",
          "silent": true
        },
        {
          "at": 11.6,
          "type": "click",
          "target": "#primeStepBtn",
          "silent": true
        },
        {
          "at": 12.2,
          "type": "click",
          "target": "#primeStepBtn",
          "silent": true
        },
        {
          "at": 12.8,
          "type": "click",
          "target": "#primeStepBtn",
          "silent": true
        },
        {
          "at": 13.5,
          "type": "moveAndClick",
          "target": "#primeStepBtn"
        },
        {
          "at": 16.5,
          "type": "highlight",
          "target": "#primeOut"
        },
        {
          "at": 18.5,
          "type": "moveAndClick",
          "target": "[data-prime='6']"
        },
        {
          "at": 21.0,
          "type": "click",
          "target": "#primeStepBtn",
          "silent": true
        },
        {
          "at": 21.8,
          "type": "click",
          "target": "#primeStepBtn",
          "silent": true
        },
        {
          "at": 22.6,
          "type": "click",
          "target": "#primeStepBtn",
          "silent": true
        },
        {
          "at": 23.4,
          "type": "click",
          "target": "#primeStepBtn",
          "silent": true
        },
        {
          "at": 24.4,
          "type": "moveAndClick",
          "target": "#primeStepBtn"
        },
        {
          "at": 27.5,
          "type": "highlight",
          "target": "#primeOut"
        }
      ]
    },
    {
      "id": "s21_01_intro",
      "slide": 21,
      "model": "gemini-3.1-flash-tts-preview",
      "voice": "Umbriel",
      "title": "三之三解題心法：三大實戰專題引言",
      "text": "進入三之三綜合範例！學會單一語法後，最後這三個實作專題要示範如何組合三種經典的演算思維，來解決真實世界裡的問題。 先看第一張卡，韓信點兵靠的是窮舉法。電腦每秒能算上億次，不需要繁瑣數論公式，標準模板就是用 while True 從 1 開始一路試，只要三個餘數同時命中就立刻 break 交卷。 接著看第二張卡，Turtle 海龜繪圖用迭代建立幾何圖形：畫正 n 邊形每次右轉外角 360 除以 n；如果外圈再包一層迴圈微調旋轉角，就能自動長出對稱花朵與螺旋。 最後看第三張卡，猜數字遊戲結合了兩種實務功力：先做輸入防呆、不合規就 continue 重來；猜的時候用二分搜尋法每次猜正中間，1 到 100 最多只要 7 次就保證猜中。",
      "captions": [
        "進入 3.3 綜合專題！將分支與迴圈組合成真實程式。",
        "接下來三個專題會帶出三種經典的演算思維。",
        "第一思維「窮舉法」：善用電腦算力從 n = 1 逐一試錯。",
        "標準模板為 while True 搭配餘數條件，命中就 break。",
        "第二思維「迭代幾何」：正 n 邊形每次右轉外角 360°/n。",
        "外圈再包迴圈微調旋轉角，就能畫出花朵與螺旋！",
        "第三思維：先做輸入防呆，不合規即 continue 重來。",
        "搭配二分搜尋每次猜中點，1–100 最多 7 次必中！"
      ],
      "estimatedDuration": 67.96,
      "actions": [
        {
          "at": 7.2,
          "type": "highlightText",
          "target": "#hl-p21-combo"
        },
        {
          "at": 13.5,
          "type": "revealCard"
        },
        {
          "at": 23.0,
          "type": "highlightText",
          "target": "#hl-p21-han"
        },
        {
          "at": 29.8,
          "type": "highlightText",
          "target": "#hl-p21-break"
        },
        {
          "at": 32.2,
          "type": "revealCard"
        },
        {
          "at": 40.5,
          "type": "highlightText",
          "target": "#hl-p21-angle"
        },
        {
          "at": 44.2,
          "type": "highlightText",
          "target": "#hl-p21-nested"
        },
        {
          "at": 51.2,
          "type": "revealCard"
        },
        {
          "at": 56.0,
          "type": "highlightText",
          "target": "#hl-p21-guard"
        },
        {
          "at": 60.5,
          "type": "highlightText",
          "target": "#hl-p21-binsearch"
        }
      ]
    },
    {
      "id": "s22_01_han_xin",
      "slide": 22,
      "model": "gemini-3.1-flash-tts-preview",
      "voice": "Umbriel",
      "title": "綜合實戰 1：韓信點兵餘數掃描器",
      "text": "來看第一個專題：韓信點兵掃描器。我們先手動按幾次測試下一個 n，你看到 n 等於 2、3 時三盞餘數驗證燈亮不齊。接著直接按下「直跳 n 等於 23」，三盞燈瞬間同時轉綠，觸發 break 跳出迴圈，算出兵數最少為 23！下方也有重置跟自動掃描動畫鈕可以體驗。",
      "captions": [
        "手動步進測試 n = 2, 3 時，三盞餘數燈尚未全綠。",
        "點擊「⚡ 直跳 n = 23」，三燈同時變綠觸發 break！",
        "立刻得出解答兵數最少為 23（另有動畫掃描鈕）。"
      ],
      "estimatedDuration": 30.24,
      "actions": [
        {
          "at": 0.0,
          "type": "click",
          "target": "#hanResetBtn",
          "silent": true
        },
        {
          "at": 4.8,
          "type": "moveAndClick",
          "target": "#hanStepBtn"
        },
        {
          "at": 6.5,
          "type": "click",
          "target": "#hanStepBtn",
          "silent": true
        },
        {
          "at": 10.5,
          "type": "highlight",
          "target": "#hanLed1"
        },
        {
          "at": 14.2,
          "type": "moveAndClick",
          "target": "#hanJumpBtn"
        },
        {
          "at": 17.8,
          "type": "highlight",
          "target": "#hanNBadge"
        },
        {
          "at": 23.2,
          "type": "highlight",
          "target": "#hanOut"
        }
      ]
    },
    {
      "id": "s23_01_turtle_lab",
      "slide": 23,
      "model": "gemini-3.1-flash-tts-preview",
      "voice": "Umbriel",
      "title": "互動實驗室 7：Turtle 海龜幾何動畫",
      "text": "第二個專題是大家很喜歡的海龜繪圖。先看正方形模式，重複四次前進加右轉 90 度回到原點；接著點中間的「36 瓣正方形花朵」，我們再把偏轉角拉桿從 10 度調到 30 度，幾何圖騰馬上跟著變形！最後切到右側「小烏龜蓋章螺旋」，看著海龜隨迴圈放大步長畫出鸚鵡螺。",
      "captions": [
        "正方形模式：重複 4 次前進與右轉 90° 完成封閉軌跡。",
        "切至 36 瓣花朵並調整偏轉角為 30°，即時重繪對稱圖騰。",
        "最後切到蓋章螺旋模式，觀察步長遞增繪出鸚鵡螺！"
      ],
      "estimatedDuration": 29.56,
      "actions": [
        {
          "at": 0.0,
          "type": "click",
          "target": "[data-turtle='square']",
          "silent": true
        },
        {
          "at": 3.8,
          "type": "highlight",
          "target": "#turtleCanvas"
        },
        {
          "at": 11.5,
          "type": "moveAndClick",
          "target": "[data-turtle='flower']"
        },
        {
          "at": 16.2,
          "type": "sliderSmooth",
          "target": "#turtleAngle",
          "from": 10,
          "to": 30,
          "duration": 1.5
        },
        {
          "at": 21.8,
          "type": "moveAndClick",
          "target": "[data-turtle='spiral']"
        },
        {
          "at": 25.2,
          "type": "highlight",
          "target": "#turtleCanvas"
        }
      ]
    },
    {
      "id": "s24_01_guess_game",
      "slide": 24,
      "model": "gemini-3.1-flash-tts-preview",
      "voice": "Umbriel",
      "title": "互動實驗室 8：猜數字防呆與二分搜尋實測",
      "text": "第三個專題是現場可玩的猜數字遊戲。我們先故意輸入文字 a b c 按送出，你看程式立刻被第 4 行的 isdigit 防呆攔下來，透過 continue 重來不當機！接著我們用二分搜尋法從正中間猜 50 按送出，下方的可能區間進度條瞬間就砍掉一半，最多七次內一定能猜中！",
      "captions": [
        "輸入非數字 abc 測試：立刻被第 4 行攔截並 continue 重來。",
        "改用二分搜尋猜中點 50：下方可能區間條瞬間砍半！",
        "依循二分策略，1 到 100 最多只需 7 次就能保證猜中。"
      ],
      "estimatedDuration": 27.88,
      "actions": [
        {
          "at": 0.0,
          "type": "click",
          "target": "#guessNewBtn",
          "silent": true
        },
        {
          "at": 5.4,
          "type": "slider",
          "target": "#guessInput",
          "value": "abc",
          "silent": true
        },
        {
          "at": 6.5,
          "type": "moveAndClick",
          "target": "#guessSubmitBtn"
        },
        {
          "at": 8.0,
          "type": "highlight",
          "target": "#guessLog"
        },
        {
          "at": 18.5,
          "type": "slider",
          "target": "#guessInput",
          "value": "50",
          "silent": true
        },
        {
          "at": 19.7,
          "type": "moveAndClick",
          "target": "#guessSubmitBtn"
        },
        {
          "at": 21.2,
          "type": "highlight",
          "target": "#guessBarFill"
        }
      ]
    },
    {
      "id": "s25_01_pyodide",
      "slide": 25,
      "model": "gemini-3.1-flash-tts-preview",
      "voice": "Umbriel",
      "title": "第 25 頁瀏覽器真 Python 沙盒 (Pyodide)",
      "text": "想自己改幾行程式碼試試看嗎？第 25 頁內建了基於 WebAssembly 的真實 Python 直譯器。不用安裝任何軟體，先挑上面的範本像是質數清單或韓信點兵，改完縮排或邊界條件後按下右上角「執行真 Python」，就能直接在網頁裡看到真正的執行輸出或報錯。",
      "captions": [
        "第 25 頁內建 WebAssembly 真實 CPython 直譯器。",
        "點選上方範本（成績、偶數和、質數或韓信點兵）自由修改，",
        "按下「▶ 執行真 Python」即刻看到真實執行結果。"
      ],
      "estimatedDuration": 25.2,
      "actions": [
        {
          "at": 12.5,
          "type": "moveAndClick",
          "target": "[data-pytpl='prime']"
        },
        {
          "at": 15.6,
          "type": "highlight",
          "target": "#pyEditor"
        },
        {
          "at": 18.5,
          "type": "highlight",
          "target": "#pyRunBtn"
        }
      ]
    },
    {
      "id": "s26_01_debugger",
      "slide": 26,
      "model": "gemini-3.1-flash-tts-preview",
      "voice": "Umbriel",
      "title": "IDE 中斷點 (Breakpoint) vs. break 語法釐清",
      "text": "最後這個觀念常跟 break 混淆，也是後面 CCQ 第九題的重要觀念：程式碼裡的 break 是改變流程的語法；而在 VS Code 行號旁點的紅點叫做「中斷點」，是除錯工具提供的暫停機制。你看我們按下「啟動 Debug」，程式暫停在第四行讓我們查看變數 i 跟 total，再按單步推進；中斷點本身完全不會影響正式程式的邏輯。",
      "captions": [
        "區分觀念：break 是程式語法，紅點則是 IDE 工具暫停點。",
        "點擊「🐞 啟動 Debug」於第 4 行中斷點暫停檢查變數，",
        "再按「Step Over」推進；中斷點不影響正式執行邏輯。"
      ],
      "estimatedDuration": 31.8,
      "actions": [
        {
          "at": 0.0,
          "type": "click",
          "target": "#dbgResetBtn",
          "silent": true
        },
        {
          "at": 7.8,
          "type": "highlight",
          "target": "#dbgCode"
        },
        {
          "at": 19.2,
          "type": "moveAndClick",
          "target": "#dbgRunBtn"
        },
        {
          "at": 23.2,
          "type": "highlight",
          "target": "#dbgI"
        },
        {
          "at": 25.4,
          "type": "moveAndClick",
          "target": "#dbgNextBtn"
        }
      ]
    },
    {
      "id": "s27_01_ccq_part1",
      "slide": 27,
      "model": "gemini-3.1-flash-tts-preview",
      "voice": "Umbriel",
      "title": "互動隨堂練習引導：CCQ 1 至 CCQ 5",
      "text": "恭喜你跑完所有核心觀念與實驗室！接下來三頁收錄了十三題互動觀念練習。這一頁的 CCQ 一到五題，重點在檢核縮排語法、條件遮蔽盲點、range 半開區間跟巢狀迴圈的輸出格式。建議你先按暫停，在畫面上親自點選答案測試看看，也可掃描 QR Code 同步紀錄。",
      "captions": [
        "進入 3.4 觀念檢核！本頁包含 CCQ 1 至 CCQ 5。",
        "聚焦縮排、條件覆蓋、range 半開區間與巢狀輸出，",
        "建議先按暫停，直接在畫面作答或掃 QR Code 自我檢核！"
      ],
      "estimatedDuration": 25.44,
      "actions": [
        {
          "at": 5.0,
          "type": "highlight",
          "target": "#ccqDeck1"
        }
      ]
    },
    {
      "id": "s28_01_ccq_part2",
      "slide": 28,
      "model": "gemini-3.1-flash-tts-preview",
      "voice": "Umbriel",
      "title": "互動隨堂練習引導：CCQ 6 至 CCQ 9",
      "text": "第二組 CCQ 六到九題，帶你檢核獨立 elif 的語法錯誤、for else 的質數判斷條件、break 中斷後的加總結果，以及剛剛演練過的 IDE 中斷點概念。提醒大家，第七題跟第九題是多選題，作答時記得逐項檢查每個敘述再送出。",
      "captions": [
        "本頁包含 CCQ 6 至 CCQ 9，檢核 for-else、break 與除錯。",
        "其中第 7 題與第 9 題為複選題，",
        "作答時請仔細確認所有符合條件的選項後再點核對。"
      ],
      "estimatedDuration": 26.2,
      "actions": [
        {
          "at": 2.8,
          "type": "highlight",
          "target": "#ccqDeck2"
        }
      ]
    },
    {
      "id": "s29_01_ccq_part3",
      "slide": 29,
      "model": "gemini-3.1-flash-tts-preview",
      "voice": "Umbriel",
      "title": "互動隨堂練習引導：CCQ 10 至 CCQ 13",
      "text": "最後一組 CCQ 十到十三題，涵蓋奇數步進踩不到 100 的無窮迴圈、負 999 哨兵值誤加陷阱、for in list 直接取值特性，還有 random.randint 雙端閉區間的概念。這幾題都是寫程式最容易失手的細節，按暫停親自練到全綠過關吧。",
      "captions": [
        "最後一組 CCQ 10–13：涵蓋無窮迴圈、-999 哨兵與 randint。",
        "皆為實作極易踩雷的細節，",
        "建議按下暫停慢慢演練，直到全部亮起綠燈過關！"
      ],
      "estimatedDuration": 26.52,
      "actions": [
        {
          "at": 2.8,
          "type": "highlight",
          "target": "#ccqDeck3"
        }
      ]
    },
    {
      "id": "s30_01_ai_challenge",
      "slide": 30,
      "model": "gemini-3.1-flash-tts-preview",
      "voice": "Umbriel",
      "title": "課堂實作與 AI 程式碼審查挑戰",
      "text": "在 AI 輔助寫程式的時代，能讀懂並審查 AI 產出的流程控制變得更關鍵。這頁留了三個延伸任務給你練手：設計閏年複合條件、把質數檢測加速到根號 n，還有幫 AI 抓出「零筆輸入除以零」跟「哨兵值誤算」的邊界漏洞。隨時可以點下方按鈕跳回第 25 頁的真 Python 沙盒實測。",
      "captions": [
        "AI 時代的關鍵實力：看懂並審查 AI 產出的流程控制。",
        "挑戰任務：閏年條件、根號 n 質數加速與抓出哨兵邊界漏洞。",
        "可點擊下方按鈕直接跳回第 25 頁真 Python 沙盒驗證！"
      ],
      "estimatedDuration": 30.08,
      "actions": [
        {
          "at": 25.8,
          "type": "highlight",
          "target": "[data-jump='25']"
        }
      ]
    },
    {
      "id": "s31_01_summary",
      "slide": 31,
      "model": "gemini-3.1-flash-tts-preview",
      "voice": "Umbriel",
      "title": "第三章核心總結與第四章預告",
      "text": "太棒了，我們順利完成了第三章：邏輯與流程控制結構！掌握分支、迴圈與除錯思維後，你已經具備寫出完整演算法的核心能力。下一章將進入資料容器與結構，學習 List、Tuple、Set 跟 Dictionary，搭配這章的迴圈威力，就能輕鬆處理真實世界的大筆資料。大家辛苦了，我們第四章見！",
      "captions": [
        "恭喜完成第三章：邏輯與流程控制結構！",
        "下章將進入 List、Tuple、Set、Dict 資料容器世界，",
        "搭配本章迴圈控制處理真實資料，我們第四章見！"
      ],
      "estimatedDuration": 29.84,
      "actions": []
    }
  ]
};
