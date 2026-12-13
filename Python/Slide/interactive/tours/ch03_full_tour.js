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
      "title": "第三章開場：讓程式學會思考與重複",
      "text": "各位同學好，歡迎來到 Python 程式設計第三章：邏輯與流程控制。前面兩章我們學會了變數、型態跟基本運算，但程式還只是一條直線往下跑。從這一章開始，我們要教電腦做判斷、做重複，讓它真正擁有解決複雜問題的邏輯能力。你可以隨時點畫面上的按鈕動手試，我們馬上開始！",
      "estimatedDuration": 16.0,
      "actions": []
    },
    {
      "id": "s02_01_outline",
      "slide": 2,
      "title": "本章四大主題與互動地圖",
      "text": "先看這一頁的導覽地圖。第三章分成四個模組：三之一談條件分支與常見邏輯盲點；三之二深入 while 與 for 迴圈、range 區間以及 break、continue；三之三用韓信點兵、海龜繪圖跟猜數字把觀念串起來；最後三之四整理了十三題隨堂測驗。這頁每個虛線小節都能直接點擊跳轉，複習起來非常方便。",
      "estimatedDuration": 18.0,
      "actions": []
    },
    {
      "id": "s03_01_three_structs",
      "slide": 3,
      "title": "結構化程式設計三大控制結構",
      "text": "電腦科學裡有個非常經典的定理，證明任何複雜的軟體，其實只需要三種控制結構就能組出來。第一種是循序結構，照順序一步一步執行；第二種是分支結構，我們點開看流程圖，遇到條件菱形會依真假分道揚鑣；第三種則是迴圈結構，條件成立就反覆繞回執行，直到滿足終止條件才離開。",
      "estimatedDuration": 18.5,
      "actions": [
        {
          "at": 0.0,
          "type": "click",
          "target": "[data-struct='seq']",
          "silent": true
        },
        {
          "at": 4.2,
          "type": "highlight",
          "target": "#structSvg"
        },
        {
          "at": 8.0,
          "type": "moveAndClick",
          "target": "[data-struct='branch']"
        },
        {
          "at": 13.0,
          "type": "moveAndClick",
          "target": "[data-struct='loop']"
        },
        {
          "at": 16.0,
          "type": "highlight",
          "target": "#structInfoCard"
        }
      ]
    },
    {
      "id": "s04_01_indent",
      "slide": 5,
      "title": "Python 縮排紅線：語法錯 vs. 隱蔽邏輯錯",
      "text": "寫 Python 的 if 分支，最需要注意的就是「縮排」。先看正確寫法，成績 75 分大於等於 60，兩個 print 都在區塊裡面。但如果像這樣漏掉第二行的縮排，就算成績只有 20 分，程式完全不會報錯，卻會偷偷印出 good，這就是最難抓的邏輯錯誤！而如果混用不同空格數，Python 直譯器就會直接拋出 IndentationError 擋下執行。",
      "estimatedDuration": 21.0,
      "actions": [
        {
          "at": 0.0,
          "type": "click",
          "target": "[data-imode='ok_high']",
          "silent": true
        },
        {
          "at": 3.0,
          "type": "highlight",
          "target": "#indentCode"
        },
        {
          "at": 7.5,
          "type": "moveAndClick",
          "target": "[data-imode='logic_bug']"
        },
        {
          "at": 12.2,
          "type": "highlight",
          "target": "#indentOut"
        },
        {
          "at": 15.6,
          "type": "moveAndClick",
          "target": "[data-imode='syntax_err']"
        },
        {
          "at": 18.5,
          "type": "highlight",
          "target": "#indentHint"
        }
      ]
    },
    {
      "id": "s05_01_intro",
      "slide": 6,
      "title": "if / elif / else 互斥判斷鏈",
      "text": "歡迎來到互動實驗室一。在 Python 裡面，if、elif 跟 else 是一條互斥的判斷鏈。你看畫面左邊的程式碼，現在成績 g 是 55 分；系統會從最上面的 g 大於等於 60 開始檢查，發現不成立，才往右邊流程圖的第二關走，命中 g 大於等於 50，所以印出 almost pass。",
      "estimatedDuration": 13.5,
      "actions": [
        {
          "at": 0.0,
          "type": "click",
          "target": "[data-bscore='55']",
          "silent": true
        },
        {
          "at": 2.2,
          "type": "highlight",
          "target": "#branchCode"
        },
        {
          "at": 6.2,
          "type": "highlight",
          "target": "#bfN1"
        },
        {
          "at": 9.6,
          "type": "highlight",
          "target": "#bfN2"
        }
      ]
    },
    {
      "id": "s05_02_boundary60",
      "slide": 6,
      "title": "邊界值 g = 60 測試",
      "text": "那如果成績剛好踩在邊界 60 分呢？我們點一下「邊界 g 等於 60」。注意看流程圖，第一關 g 大於等於 60 馬上成立，印出 pass 跟 good 之後，就直接跳到最底下的 end，底下的 elif 根本不會再檢查了。",
      "estimatedDuration": 11.5,
      "actions": [
        {
          "at": 1.8,
          "type": "moveAndClick",
          "target": "[data-bscore='60']"
        },
        {
          "at": 5.0,
          "type": "highlight",
          "target": "#bfB1"
        },
        {
          "at": 8.4,
          "type": "highlight",
          "target": "#bfEnd"
        }
      ]
    },
    {
      "id": "s05_03_try_else",
      "slide": 6,
      "title": "動手實測 else 分支",
      "text": "現在換你動手試試看：請點一下上面的「g 等於 35」按鈕，看看當前面兩個條件都失敗時，流程圖會怎麼一路走進 else 分支。",
      "estimatedDuration": 7.5,
      "actions": [
        {
          "at": 1.6,
          "type": "highlight",
          "target": "[data-bscore='35']"
        }
      ],
      "waitForUser": {
        "selector": "[data-bscore='35']",
        "event": "click",
        "prompt": "👇 請點擊上方「g = 35」按鈕，觀察流程如何落入 else 分支",
        "autoDemoDelay": 1.2
      }
    },
    {
      "id": "s05_04_after_else",
      "slide": 6,
      "title": "單一入口、單一出口收斂",
      "text": "很清楚對吧？前面兩關都是 False，程式就落進預設的 else 區塊，印出 fail 跟 not good，最後一樣匯流到 print end。這就是結構化程式設計裡，單一入口、單一出口的選擇結構。",
      "estimatedDuration": 10.5,
      "actions": [
        {
          "at": 0.8,
          "type": "highlight",
          "target": "#bfB3"
        },
        {
          "at": 4.2,
          "type": "highlight",
          "target": "#branchOut"
        },
        {
          "at": 7.6,
          "type": "highlight",
          "target": "#bfEnd"
        }
      ]
    },
    {
      "id": "s06_01_deadcode_bug",
      "slide": 7,
      "title": "邏輯遮蔽與 Dead Code 陷阱",
      "text": "接下來我們看一個初學者最常踩、而且 Python 完全不會報錯的邏輯地雷。現在左邊這段程式，把比較寬鬆的 g 大於等於 60 寫在最前面，結果輸入高分 95 分的時候，竟然只印出 pass，底下的 elif g 大於等於 90 被整塊遮住，變成永遠跑不到的 Dead Code 死碼！",
      "estimatedDuration": 15.0,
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
          "at": 3.0,
          "type": "highlight",
          "target": "#deadCode"
        },
        {
          "at": 7.5,
          "type": "highlight",
          "target": "#deadNumline"
        },
        {
          "at": 11.0,
          "type": "highlight",
          "target": "#deadOut"
        }
      ]
    },
    {
      "id": "s06_02_try_fix",
      "slide": 7,
      "title": "動手修復條件優先順序",
      "text": "該怎麼救它呢？心法很簡單：階梯式區間判斷，一定要從最嚴格的條件寫到最寬鬆。請點一下上面的「修正寫法」按鈕，看看數線區間跟輸出會有什麼變化。",
      "estimatedDuration": 8.5,
      "actions": [
        {
          "at": 3.8,
          "type": "highlight",
          "target": "#deadFixBtn"
        }
      ],
      "waitForUser": {
        "selector": "#deadFixBtn",
        "event": "click",
        "prompt": "👇 請點擊上方「✅ 修正寫法」按鈕，解除 g >= 90 的死碼遮蔽",
        "autoDemoDelay": 1.2
      }
    },
    {
      "id": "s06_03_fixed_verify",
      "slide": 7,
      "title": "驗證修正後的區間覆蓋",
      "text": "看到了嗎？把 g 大於等於 90 放第一關之後，90 到 100 分的區間終於重見天日，95 分正確印出 excellent。如果我們把分數拉桿調到 75 分，就會漂亮地落在 60 到 89 分的 pass 區間。",
      "estimatedDuration": 11.5,
      "actions": [
        {
          "at": 1.0,
          "type": "highlight",
          "target": "#deadNumline"
        },
        {
          "at": 4.4,
          "type": "highlight",
          "target": "#deadOut"
        },
        {
          "at": 7.2,
          "type": "sliderSmooth",
          "target": "#deadSlider",
          "from": 95,
          "to": 75,
          "duration": 1.4
        }
      ]
    },
    {
      "id": "s07_01_logic_ops",
      "slide": 9,
      "title": "邏輯運算子 and / or / not 與鏈式比較",
      "text": "當我們需要同時檢查兩個條件，例如性別跟年齡，與其寫層層巢狀的 if，不如用邏輯運算子 and、or、not 合併成一行更乾淨。Python 還支援像數學課本一樣的鏈式比較，直接寫 12 小於等於 age 小於等於 20。你看我們把年齡拉到 16 歲、再切換成女性，右側真值表的高亮列就會即時反映出布林運算結果。",
      "estimatedDuration": 18.5,
      "actions": [
        {
          "at": 0.0,
          "type": "click",
          "target": "[data-gender='M']",
          "silent": true
        },
        {
          "at": 2.5,
          "type": "highlight",
          "target": "#logicCode"
        },
        {
          "at": 9.0,
          "type": "sliderSmooth",
          "target": "#ageSlider",
          "from": 18,
          "to": 16,
          "duration": 1.2
        },
        {
          "at": 12.2,
          "type": "moveAndClick",
          "target": "[data-gender='F']"
        },
        {
          "at": 15.2,
          "type": "highlight",
          "target": "#truthTable"
        }
      ]
    },
    {
      "id": "s08_01_while_step",
      "slide": 11,
      "title": "while 條件迴圈三要素步進",
      "text": "接下來進入三之二：迴圈控制。while 迴圈在每次進入區塊前都會先檢查條件。寫 while 一定要確認三要素：控制變數的初始值、明確的終止邊界，還有迴圈內會讓變數往終止方向收斂的更新陳述。我們按幾下單步執行，觀察變數 x 怎麼從 1 遞增，同時把數值累加進總和 total。",
      "estimatedDuration": 17.5,
      "actions": [
        {
          "at": 0.0,
          "type": "click",
          "target": "#whileResetBtn",
          "silent": true
        },
        {
          "at": 3.5,
          "type": "highlight",
          "target": "#whileCode"
        },
        {
          "at": 10.5,
          "type": "moveAndClick",
          "target": "#whileStepBtn"
        },
        {
          "at": 13.0,
          "type": "moveAndClick",
          "target": "#whileStepBtn"
        },
        {
          "at": 15.2,
          "type": "highlight",
          "target": "#wBoxSum"
        }
      ]
    },
    {
      "id": "s08_02_while_inf",
      "slide": 11,
      "title": "無窮迴圈急救室",
      "text": "那如果粗心忘記寫 x 加等於 1 會發生什麼事呢？我們點開「無窮迴圈示範」。你看 x 永遠卡在 1，條件永遠為真，程式就會像卡帶一樣停不下來。平常在終端機遇到這種情況，記得按 Ctrl 加 C 強制中斷！",
      "estimatedDuration": 13.0,
      "actions": [
        {
          "at": 2.4,
          "type": "moveAndClick",
          "target": "#whileInfBtn"
        },
        {
          "at": 6.5,
          "type": "highlight",
          "target": "#wBoxIter"
        },
        {
          "at": 9.6,
          "type": "highlight",
          "target": "#whileExplain"
        }
      ]
    },
    {
      "id": "s09_01_sentinel_bug",
      "slide": 12,
      "title": "哨兵值陷阱：-999 為何害總和變 -801？",
      "text": "實務上我們常讓使用者一直輸入成績，直到輸入負 999 這個「哨兵值」才結束。但很多人會踩進這題經典陷阱：在迴圈裡面讀到負 999 的當下，while 還沒回到最上面檢查條件，結果底下的 total 加等於 grade 就先把負 999 加進去，讓原本的 198 瞬間變成負 801！",
      "estimatedDuration": 17.5,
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
          "at": 3.0,
          "type": "highlight",
          "target": "#sentQueue"
        },
        {
          "at": 7.5,
          "type": "moveAndClick",
          "target": "#sentStepBtn"
        },
        {
          "at": 9.4,
          "type": "moveAndClick",
          "target": "#sentStepBtn"
        },
        {
          "at": 11.3,
          "type": "moveAndClick",
          "target": "#sentStepBtn"
        },
        {
          "at": 13.2,
          "type": "moveAndClick",
          "target": "#sentStepBtn"
        },
        {
          "at": 15.2,
          "type": "highlight",
          "target": "#sBoxSum"
        }
      ]
    },
    {
      "id": "s09_02_sentinel_fix",
      "slide": 12,
      "title": "動手切換哨兵守衛修正版",
      "text": "解法很直覺：在累加之前加上一道守衛條件，確認 grade 不等於負 999 才加總。現在請點一下上面的「修正版」按鈕，看看正確的寫法長什麼樣子。",
      "estimatedDuration": 9.0,
      "actions": [
        {
          "at": 3.8,
          "type": "highlight",
          "target": "#sentFixBtn"
        }
      ],
      "waitForUser": {
        "selector": "#sentFixBtn",
        "event": "click",
        "prompt": "👇 請點擊上方「✅ 修正版」按鈕，加上 if grade != -999 守衛條件",
        "autoDemoDelay": 1.2
      }
    },
    {
      "id": "s10_01_for_list",
      "slide": 14,
      "title": "for ... in list 直接走訪元素值",
      "text": "認識完 while，我們來看 Python 最優雅的 for 迴圈。跟傳統 C 語言要自己管陣列索引不同，Python 的 for g in grades 會直接從串列裡面把每一個分數「值」依序取出來。我們按幾次單步走訪，你可以看到指標一格一格掃過串列，變數 g 拿到的直接就是 80、90 這些分數本身，而不是索引 0 或 1。",
      "estimatedDuration": 18.0,
      "actions": [
        {
          "at": 0.0,
          "type": "click",
          "target": "#listResetBtn",
          "silent": true
        },
        {
          "at": 4.2,
          "type": "highlight",
          "target": "#listCode"
        },
        {
          "at": 9.5,
          "type": "moveAndClick",
          "target": "#listStepBtn"
        },
        {
          "at": 12.0,
          "type": "moveAndClick",
          "target": "#listStepBtn"
        },
        {
          "at": 14.5,
          "type": "highlight",
          "target": "#listCells"
        },
        {
          "at": 16.2,
          "type": "highlight",
          "target": "#lBoxG"
        }
      ]
    },
    {
      "id": "s11_01_range_basics",
      "slide": 15,
      "title": "range(start, stop, step) 半開區間數線",
      "text": "如果我們只想單純跑固定次數，就要靠 range 函式。請牢記一個鐵則：Python 的 range 是「左閉右開」，包含起點 start、但嚴格排除終點 stop。像 range 1 到 10 只會走到 9；如果把步長設成 2，點一下 range(2, 10, 2)，你看數線上的跳躍弧線，就會依序踩在 2、4、6、8 四個偶數點上。",
      "estimatedDuration": 18.0,
      "actions": [
        {
          "at": 0.0,
          "type": "click",
          "target": "[data-rng='1,10,1']",
          "silent": true
        },
        {
          "at": 5.2,
          "type": "highlight",
          "target": "#rangeSvg"
        },
        {
          "at": 11.4,
          "type": "moveAndClick",
          "target": "[data-rng='2,10,2']"
        },
        {
          "at": 15.0,
          "type": "highlight",
          "target": "#rangeChips"
        }
      ]
    },
    {
      "id": "s11_02_range_traps",
      "slide": 15,
      "title": "遞減步長與空序列陷阱",
      "text": "range 也可以倒著數，只要把第三個參數 step 設成負數，像 range(10, 0, -2) 會從 10 遞減到 2。但如果你從 10 走到 0 卻忘記寫負號、留著正 1，我們點最後這個陷阱按鈕：Python 不會報錯，只會安靜地給你一個完全空的序列，迴圈一次都不會執行！",
      "estimatedDuration": 16.0,
      "actions": [
        {
          "at": 2.4,
          "type": "moveAndClick",
          "target": "[data-rng='10,0,-2']"
        },
        {
          "at": 8.6,
          "type": "moveAndClick",
          "target": "[data-rng='10,0,1']"
        },
        {
          "at": 12.6,
          "type": "highlight",
          "target": "#rangeStats"
        }
      ]
    },
    {
      "id": "s12_01_nested_mul",
      "slide": 17,
      "title": "巢狀迴圈課堂導讀：外層慢跑、內層快跑",
      "model": "gemini-2.5-pro-preview-tts",
      "stylePrompt": "請扮演台灣大學資工系教授在真實課堂上口語講課：語氣親切、自然互動、像跟坐在眼前的學生聊天提問一樣，有輕微思考停頓與自然重音，絕不要像背稿或播報新聞。務必嚴格發準標準台灣國語四聲聲調（特別注意二聲與三聲的區分，不可走音），英文關鍵字如 for、i、j、range 發音清晰流暢。只朗讀正文。",
      "text": "好，我們現在來到第十二頁，聊聊大家寫程式最常卡關的「巢狀迴圈」。你看左邊這兩層 for 迴圈，其實就像時鐘的時針跟分針：外層 i 走一步，內層 j 得整圈跑完。不信我們直接按單步來追！點第一下，外層 i 是 1、內層 j 是 1；再點一下，你看 i 還停在 1，j 已經往右跳到 2 了。接著 j 一路跑完 3、4、5，整排填滿之後——下一拍注意看，外層 i 這才進位成 2，內層 j 又從 1 重新出發！這就是外層慢跑、內層快跑。",
      "captions": [
        "來到第 12 頁：聊聊最常卡關的「巢狀迴圈」",
        "左邊兩層 for 迴圈，就像時鐘的時針跟分針",
        "外層 i 走一步，內層 j 得把整圈跑完",
        "我們直接按「單步」來追看看！",
        "第一下：外層 i = 1、內層 j = 1",
        "再點一下：i 還停在 1，j 已經往右跳到 2",
        "接著 j 一路跑完 3、4、5，把第一排填滿",
        "下一拍注意看：外層 i 這才進位成 2",
        "同時內層 j 又回到 1 重新出發！",
        "這就是「外層慢跑、內層快跑」的節奏"
      ],
      "estimatedDuration": 28.0,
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
          "at": 3.2,
          "type": "highlight",
          "target": "#nestCode"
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
          "type": "moveAndClick",
          "target": "#nestStepBtn"
        },
        {
          "at": 13.4,
          "type": "click",
          "target": "#nestStepBtn",
          "silent": true
        },
        {
          "at": 14.3,
          "type": "moveAndClick",
          "target": "#nestStepBtn"
        },
        {
          "at": 16.0,
          "type": "highlight",
          "target": "#nestCode"
        },
        {
          "at": 16.8,
          "type": "click",
          "target": "#nestStepBtn",
          "silent": true
        },
        {
          "at": 17.2,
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
          "at": 18.0,
          "type": "click",
          "target": "#nestStepBtn",
          "silent": true
        },
        {
          "at": 18.4,
          "type": "click",
          "target": "#nestStepBtn",
          "silent": true
        },
        {
          "at": 18.8,
          "type": "click",
          "target": "#nestStepBtn",
          "silent": true
        },
        {
          "at": 19.6,
          "type": "click",
          "target": "#nestStepBtn",
          "silent": true
        },
        {
          "at": 21.0,
          "type": "moveAndClick",
          "target": "#nestStepBtn"
        },
        {
          "at": 22.8,
          "type": "click",
          "target": "#nestStepBtn",
          "silent": true
        },
        {
          "at": 23.6,
          "type": "highlight",
          "target": "#nestCode"
        },
        {
          "at": 26.0,
          "type": "highlight",
          "target": "#nestVisual"
        }
      ]
    },
    {
      "id": "s12_02_pause_and_try",
      "slide": 17,
      "title": "課堂動手時間：先按暫停自己試試看",
      "model": "gemini-2.5-pro-preview-tts",
      "stylePrompt": "請扮演台灣大學資工系教授在真實課堂上口語講課：語氣親切鼓勵學生動手操作，節奏放慢放鬆，像在教室裡說「先停一下，大家自己點點看」一樣自然。嚴格遵守標準台灣國語四聲聲調（特別注意二聲與三聲不可唸錯）。只朗讀正文。",
      "text": "來，聽到這裡先別急著往下跑。我建議你現在先按一下底下的暫停鍵，自己多點幾次「單步」，或者直接按綠色的「播放」按鈕，親眼看看 5 乘 5 矩陣是怎麼一列一列亮起來的；也可以順便切換到「星號三角形」，感受一下內層 j 跟著外層 i 越變越長。自己動手玩個幾秒，準備好了再按繼續，我們來用 CCQ 第五題確認一下觀念有沒有真的搞懂！",
      "captions": [
        "聽到這裡，先別急著往下跑",
        "建議你現在先按一下底下的「暫停」鍵",
        "自己多點幾次「單步」，或按綠色「播放」鈕",
        "親眼看 5×5 矩陣怎麼一列一列亮起來",
        "也可以切換到「星號三角形」模式玩玩看",
        "感受內層 j 跟著外層 i 越變越長的效果",
        "操作完按「繼續」，用 CCQ 第 5 題確認觀念！"
      ],
      "postPauseSec": 2.4,
      "estimatedDuration": 22.0,
      "actions": [
        {
          "at": 4.2,
          "type": "highlight",
          "target": "#nestStepBtn"
        },
        {
          "at": 7.6,
          "type": "highlight",
          "target": "#nestPlayBtn"
        },
        {
          "at": 12.6,
          "type": "moveAndClick",
          "target": "#nestModeTri"
        },
        {
          "at": 14.5,
          "type": "click",
          "target": "#nestPlayBtn",
          "silent": true
        },
        {
          "at": 16.5,
          "type": "highlight",
          "target": "#nestOut"
        }
      ]
    },
    {
      "id": "s12_03_nested_ccq5",
      "slide": 17,
      "title": "CCQ 5 觀念確認：range(0) 不會進入內圈執行",
      "model": "gemini-2.5-pro-preview-tts",
      "stylePrompt": "請扮演台灣大學資工系教授在真實課堂上帶學生核對程式觀念：語氣親切清晰、在「range(0) 內圈不會進去執行」這個關鍵處自然放慢強調，像課堂對話一樣放鬆不唸稿。務必嚴格發準標準台灣國語四聲聲調（特別注意二聲與三聲的準確區分，不可走音），英文關鍵字如 range、print、end 發音清楚。只朗讀正文。",
      "text": "好，自己試玩回來了嗎？接著我們點第三個按鈕，用 CCQ 第五題來確認一下觀念。大家特別留意這題的一個關鍵重點：一開始外層 i 是 0，這時候內層的 range(0) 是空的，所以整個內圈完全不會進去執行！我們按單步你看左側箭頭——它碰到第二行的 range(0) 就直接跳過內圈，落到第四行先印出一個減號。接下來 i 變成 1、2、3，內圈才會分別執行一次、兩次、三次，全部跑完輸出就是「減一、減二二、減三三三、減」。只要抓住「range(0) 內圈不會進去執行」這個重點，再分清楚哪一行在外層，你的觀念就完全通了！",
      "captions": [
        "試玩回來了嗎？用 CCQ 第 5 題確認觀念",
        "這題有個關鍵重點，大家特別留意：",
        "外層 i = 0 時，內層 range(0) 是空的",
        "所以整個內圈完全不會進去執行！",
        "看左側箭頭：碰到 range(0) 直接跳過內圈",
        "直接落到第 4 行，先印出第一個「-」",
        "後面 i = 1、2、3，內圈才跑 1、2、3 次",
        "全部跑完輸出就是 -1-22-333-",
        "記住 range(0) 不進內圈，觀念就完全通了！"
      ],
      "estimatedDuration": 28.0,
      "actions": [
        {
          "at": 1.6,
          "type": "moveAndClick",
          "target": "#nestModeCcq5"
        },
        {
          "at": 4.5,
          "type": "highlight",
          "target": "#nestCode"
        },
        {
          "at": 10.6,
          "type": "click",
          "target": "#nestStepBtn",
          "silent": true
        },
        {
          "at": 11.8,
          "type": "click",
          "target": "#nestStepBtn",
          "silent": true
        },
        {
          "at": 13.8,
          "type": "moveAndClick",
          "target": "#nestStepBtn"
        },
        {
          "at": 16.0,
          "type": "highlight",
          "target": "#nestOut"
        },
        {
          "at": 18.2,
          "type": "moveAndClick",
          "target": "#nestPlayBtn"
        },
        {
          "at": 23.0,
          "type": "highlight",
          "target": "#nestOut"
        }
      ]
    },
    {
      "id": "s13_01_break_demo",
      "slide": 19,
      "title": "break 立刻逃出整個迴圈",
      "model": "gemini-2.5-pro-preview-tts",
      "stylePrompt": "Warm, conversational Taiwanese Mandarin CS professor explaining break in a live classroom; strict Taiwan Mandarin tones (no 2nd/3rd tone errors), clear English keywords break and total, relaxed pace",
      "text": "接著我們看第十三頁，迴圈裡兩個最重要的方向盤：break 跟 continue。先看紅色的 break 模式，大家盯住左邊程式碼的黃色箭頭。一開始 total 是 0，迴圈從 1 開始往後加：i 等於 1、2、3、4 都不等於 5，所以乖乖累加到 10。但當 i 走到 5 的那一瞬間——你看箭頭踩進第四行 break，它直接整層迴圈喊停、瞬間跳到第六行印出 10，後面 6 到 9 連看都不看一眼！",
      "captions": [
        "第 13 頁：迴圈的兩個方向盤 break 與 continue",
        "先看 break 模式，盯住左邊程式碼的黃色箭頭",
        "一開始 total = 0，迴圈從 1 開始往後累加",
        "i = 1、2、3、4 都不等於 5，順利加到 10",
        "但當 i 走到 5 的那一瞬間，注意看！",
        "箭頭踩進第 4 行 break，整個迴圈立刻喊停",
        "直接跳到第 6 行印出 10，6 到 9 完全不執行！"
      ],
      "estimatedDuration": 24.0,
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
          "at": 3.5,
          "type": "highlight",
          "target": "#bcCode"
        },
        {
          "at": 6.5,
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
          "at": 8.4,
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
          "at": 10.2,
          "type": "click",
          "target": "#bcStepBtn",
          "silent": true
        },
        {
          "at": 10.6,
          "type": "click",
          "target": "#bcStepBtn",
          "silent": true
        },
        {
          "at": 11.0,
          "type": "click",
          "target": "#bcStepBtn",
          "silent": true
        },
        {
          "at": 11.4,
          "type": "click",
          "target": "#bcStepBtn",
          "silent": true
        },
        {
          "at": 11.8,
          "type": "click",
          "target": "#bcStepBtn",
          "silent": true
        },
        {
          "at": 12.2,
          "type": "click",
          "target": "#bcStepBtn",
          "silent": true
        },
        {
          "at": 12.6,
          "type": "click",
          "target": "#bcStepBtn",
          "silent": true
        },
        {
          "at": 13.0,
          "type": "click",
          "target": "#bcStepBtn",
          "silent": true
        },
        {
          "at": 13.4,
          "type": "click",
          "target": "#bcStepBtn",
          "silent": true
        },
        {
          "at": 14.4,
          "type": "click",
          "target": "#bcStepBtn",
          "silent": true
        },
        {
          "at": 15.6,
          "type": "moveAndClick",
          "target": "#bcStepBtn"
        },
        {
          "at": 17.6,
          "type": "click",
          "target": "#bcStepBtn",
          "silent": true
        },
        {
          "at": 19.6,
          "type": "click",
          "target": "#bcStepBtn",
          "silent": true
        },
        {
          "at": 21.2,
          "type": "highlight",
          "target": "#bcTrack"
        }
      ]
    },
    {
      "id": "s13_02_continue_demo",
      "slide": 19,
      "title": "continue 只跳過本輪＋動手暫停試試看",
      "model": "gemini-2.5-pro-preview-tts",
      "stylePrompt": "Warm, encouraging Taiwanese Mandarin CS professor explaining continue and inviting students to pause and step through themselves; strict Taiwan Mandarin tones, clear English keyword continue",
      "text": "那 continue 有什麼不一樣呢？我們切到右邊的 continue 模式。這段程式想只加奇數、跳過偶數。你看 i 等於 1 是奇數，往下走進第五行把 1 加進去；接著 i 等於 2 是偶數，箭頭踩到第四行 continue，它沒有結束迴圈，只是跳過底下第五行、直接飛回第二行繼續下一輪！現在你可以先按一下暫停，自己按單步把 3 到 9 追完，體驗一下只跳過本輪的感覺，試完再按繼續喔。",
      "captions": [
        "那 continue 又有什麼不一樣呢？切過去看！",
        "這段程式想只加奇數、把偶數全部跳過",
        "i = 1 是奇數，往下走進第 5 行加進 total",
        "接著 i = 2 是偶數，箭頭踩到第 4 行 continue",
        "它沒結束迴圈，只跳過第 5 行飛回第 2 行！",
        "現在先按一下「暫停」，自己單步追完 3 到 9",
        "體驗只跳過本輪的感覺，試完再按繼續！"
      ],
      "postPauseSec": 2.4,
      "estimatedDuration": 24.0,
      "actions": [
        {
          "at": 1.6,
          "type": "moveAndClick",
          "target": "#bcModeCont"
        },
        {
          "at": 4.5,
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
          "at": 7.4,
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
          "at": 9.4,
          "type": "moveAndClick",
          "target": "#bcStepBtn"
        },
        {
          "at": 11.4,
          "type": "click",
          "target": "#bcStepBtn",
          "silent": true
        },
        {
          "at": 12.6,
          "type": "click",
          "target": "#bcStepBtn",
          "silent": true
        },
        {
          "at": 14.0,
          "type": "moveAndClick",
          "target": "#bcStepBtn"
        },
        {
          "at": 16.5,
          "type": "click",
          "target": "#bcStepBtn",
          "silent": true
        },
        {
          "at": 19.2,
          "type": "highlight",
          "target": "#bcStepBtn"
        }
      ]
    },
    {
      "id": "s14_01_for_else_prime",
      "slide": 20,
      "title": "Python 獨門語法 for ... else（nobreak）",
      "model": "gemini-2.5-pro-preview-tts",
      "stylePrompt": "Warm, clear Taiwanese Mandarin CS professor introducing Python's unique for-else syntax with the nobreak mnemonic; strict Taiwan Mandarin tones (especially 質數 and 迴圈), clear English keywords for, else, break",
      "text": "來到第十四頁，我們看一個 Python 很特別的獨門語法：for 搭配 else。很多人第一次看到會愣住，else 怎麼會跟 for 對齊？教你一個一輩子不會忘的記法：把這個 else 在心裡唸成「no break」，也就是整圈跑完、全程都沒有觸發 break 才會執行！我們用質數 7 來追看看：從 2 一路試除到 6，全都除不盡、一次 break 都沒踩到，所以迴圈一結束，箭頭就順理成章走進第六行 else，印出 7 是質數。",
      "captions": [
        "第 14 頁：Python 獨門語法 for 搭配 else",
        "為什麼 else 會跟 for 對齊呢？",
        "超好用口訣：把 else 在心裡唸成「nobreak」",
        "意思是「全程都沒有觸發 break 才執行」！",
        "拿質數 7 來追：從 2 一路試除到 6",
        "全都除不盡，半次 break 都沒碰到",
        "迴圈跑完自然走進第 6 行 else，印出 7 是質數！"
      ],
      "estimatedDuration": 27.0,
      "actions": [
        {
          "at": 0.0,
          "type": "click",
          "target": "[data-prime='7']",
          "silent": true
        },
        {
          "at": 3.2,
          "type": "highlight",
          "target": "#primeCode"
        },
        {
          "at": 12.2,
          "type": "click",
          "target": "#primeStepBtn",
          "silent": true
        },
        {
          "at": 13.0,
          "type": "click",
          "target": "#primeStepBtn",
          "silent": true
        },
        {
          "at": 13.8,
          "type": "click",
          "target": "#primeStepBtn",
          "silent": true
        },
        {
          "at": 14.6,
          "type": "click",
          "target": "#primeStepBtn",
          "silent": true
        },
        {
          "at": 15.2,
          "type": "click",
          "target": "#primeStepBtn",
          "silent": true
        },
        {
          "at": 15.8,
          "type": "click",
          "target": "#primeStepBtn",
          "silent": true
        },
        {
          "at": 16.4,
          "type": "click",
          "target": "#primeStepBtn",
          "silent": true
        },
        {
          "at": 17.0,
          "type": "click",
          "target": "#primeStepBtn",
          "silent": true
        },
        {
          "at": 17.6,
          "type": "click",
          "target": "#primeStepBtn",
          "silent": true
        },
        {
          "at": 18.2,
          "type": "click",
          "target": "#primeStepBtn",
          "silent": true
        },
        {
          "at": 18.8,
          "type": "click",
          "target": "#primeStepBtn",
          "silent": true
        },
        {
          "at": 20.8,
          "type": "moveAndClick",
          "target": "#primeStepBtn"
        },
        {
          "at": 22.8,
          "type": "click",
          "target": "#primeStepBtn",
          "silent": true
        },
        {
          "at": 24.4,
          "type": "highlight",
          "target": "#primeOut"
        }
      ]
    },
    {
      "id": "s14_02_for_else_composite",
      "slide": 20,
      "title": "合數觸發 break 跳過 else＋動手驗證",
      "model": "gemini-2.5-pro-preview-tts",
      "stylePrompt": "Warm, encouraging Taiwanese Mandarin CS professor demonstrating composite number 6 hitting break and skipping else, then inviting students to pause and try 9 and 11; strict Taiwan Mandarin tones",
      "text": "那反過來，如果測試的是合數 6 呢？我們切到 v 等於 6 單步跑跑看。第一輪拿 2 去除，6 除以 2 剛好整除！箭頭馬上走進第四行印出 6 不是質數，下一拍踩到第五行 break——你看，它直接飛過底下的 else，第七行完全不會執行！現在建議你先按一下暫停，點點看上面的 9 跟 11 自己驗證一次，確認一下對 for-else 的觀念是不是完全清楚了。",
      "captions": [
        "反過來，如果測試合數 6 會怎麼跑呢？",
        "切到 v = 6 單步看：第一輪拿 2 去試除",
        "6 除以 2 剛好整除，馬上進第 4 行印出不是質數",
        "下一拍踩到第 5 行 break，直接飛過 else！",
        "底下的第 7 行完全不會被執行到",
        "建議先按一下「暫停」，點上面的 9 跟 11 試試",
        "親手確認對 for-else 的觀念是否完全清楚！"
      ],
      "postPauseSec": 2.4,
      "estimatedDuration": 23.0,
      "actions": [
        {
          "at": 1.6,
          "type": "moveAndClick",
          "target": "[data-prime='6']"
        },
        {
          "at": 4.4,
          "type": "highlight",
          "target": "#primeCode"
        },
        {
          "at": 5.6,
          "type": "click",
          "target": "#primeStepBtn",
          "silent": true
        },
        {
          "at": 6.6,
          "type": "click",
          "target": "#primeStepBtn",
          "silent": true
        },
        {
          "at": 8.0,
          "type": "moveAndClick",
          "target": "#primeStepBtn"
        },
        {
          "at": 10.2,
          "type": "click",
          "target": "#primeStepBtn",
          "silent": true
        },
        {
          "at": 12.2,
          "type": "moveAndClick",
          "target": "#primeStepBtn"
        },
        {
          "at": 15.2,
          "type": "highlight",
          "target": "#primeOut"
        },
        {
          "at": 18.6,
          "type": "highlight",
          "target": "[data-prime='9']"
        }
      ]
    },
    {
      "id": "s15_01_han_xin",
      "slide": 22,
      "title": "綜合範例 1：韓信點兵窮舉法",
      "text": "接著我們進入三之三，用三個實戰專題把分支與迴圈合體！第一題是經典的韓信點兵：三三數之餘二、五五數之餘三、七七數之餘二。人類得算中國剩餘定理，但電腦每秒能算上億次，直接用 while True 從 1 開始窮舉測試。我們按一下「直達解答 23」，你看三盞餘數驗證燈瞬間同時亮綠燈，搭配 break 立刻交出答案！",
      "estimatedDuration": 19.5,
      "actions": [
        {
          "at": 0.0,
          "type": "click",
          "target": "#hanResetBtn",
          "silent": true
        },
        {
          "at": 5.5,
          "type": "highlight",
          "target": "#hanLed1"
        },
        {
          "at": 11.5,
          "type": "moveAndClick",
          "target": "#hanJumpBtn"
        },
        {
          "at": 15.2,
          "type": "highlight",
          "target": "#hanNBadge"
        },
        {
          "at": 17.4,
          "type": "highlight",
          "target": "#hanOut"
        }
      ]
    },
    {
      "id": "s16_01_turtle_square",
      "slide": 23,
      "title": "Turtle 基礎正方形迴圈",
      "text": "第二個綜合專題來到大家最喜歡的海龜繪圖實驗室，我們用眼睛直接看見迴圈的威力。先看最基礎的正方形：一個 for 迴圈重複四次，每次往前走一段、再右轉 90 度，四次剛好轉完 360 度回到原點。",
      "estimatedDuration": 10.5,
      "actions": [
        {
          "at": 0.4,
          "type": "moveAndClick",
          "target": "[data-turtle='square']"
        },
        {
          "at": 3.5,
          "type": "highlight",
          "target": "#turtleCode"
        },
        {
          "at": 6.8,
          "type": "highlight",
          "target": "#turtleCanvas"
        }
      ]
    },
    {
      "id": "s16_02_turtle_flower",
      "slide": 23,
      "title": "巢狀迴圈 36 瓣花朵與偏轉角動態變化",
      "text": "那如果把剛剛的正方形再包進一層外迴圈，每畫完一個正方形就偏轉 10 度，重複 36 次，就會綻放出這朵 36 瓣的幾何花朵！現在我們把偏轉角拉桿調到 30 度，你立刻能看到幾何圖騰隨著角度即時變化。",
      "estimatedDuration": 12.5,
      "actions": [
        {
          "at": 1.4,
          "type": "moveAndClick",
          "target": "[data-turtle='flower']"
        },
        {
          "at": 5.2,
          "type": "highlight",
          "target": "#turtleCode"
        },
        {
          "at": 8.4,
          "type": "sliderSmooth",
          "target": "#turtleAngle",
          "from": 10,
          "to": 30,
          "duration": 1.6
        }
      ]
    },
    {
      "id": "s16_03_try_spiral",
      "slide": 23,
      "title": "動手體驗螺旋遞增軌跡",
      "text": "接著換你玩玩看：點一下上面的「小烏龜蓋章螺旋」，觀察每一次迴圈把前進步長逐漸加大時，程式怎麼畫出像鸚鵡螺一樣的螺旋圖案。",
      "estimatedDuration": 8.0,
      "actions": [
        {
          "at": 1.8,
          "type": "highlight",
          "target": "[data-turtle='spiral']"
        }
      ],
      "waitForUser": {
        "selector": "[data-turtle='spiral']",
        "event": "click",
        "prompt": "👇 請點擊「🐚 小烏龜蓋章螺旋」，觀看步長遞增繪製出的螺旋",
        "autoDemoDelay": 1.4
      }
    },
    {
      "id": "s17_01_guess_game",
      "slide": 24,
      "title": "綜合範例 3：猜數字與防禦性輸入驗證",
      "text": "第三個綜合專題是猜數字遊戲。注意看左邊程式碼的防禦性設計：在轉換整數前，我們先用 isdigit 檢查使用者是不是亂打文字，再檢查數字有沒有落在 1 到 100 之間，只要不合規定就立刻 continue 重來，保護程式不當機。另外，如果你每次都猜區間正中間，也就是二分搜尋法，最多只需要七次就能保證猜中喔！",
      "estimatedDuration": 19.0,
      "actions": [
        {
          "at": 2.6,
          "type": "highlight",
          "target": "#guessCode"
        },
        {
          "at": 11.8,
          "type": "highlight",
          "target": "#guessBarFill"
        },
        {
          "at": 15.8,
          "type": "highlight",
          "target": "#guessInput"
        }
      ]
    },
    {
      "id": "s18_01_pyodide",
      "slide": 25,
      "title": "瀏覽器內建真 Python 沙盒 (Pyodide)",
      "text": "想自己改幾行程式碼試試看嗎？第 18 頁內建了基於 WebAssembly 的真實 CPython 直譯器。不用安裝任何環境，你可以先挑上面的範本，例如質數清單或韓信點兵，改完縮排或邊界條件後按下「執行 Python」，就能在網頁裡直接看到真正的執行結果或報錯訊息。",
      "estimatedDuration": 16.0,
      "actions": [
        {
          "at": 5.5,
          "type": "moveAndClick",
          "target": "[data-pytpl='prime']"
        },
        {
          "at": 9.8,
          "type": "highlight",
          "target": "#pyEditor"
        },
        {
          "at": 13.0,
          "type": "highlight",
          "target": "#pyRunBtn"
        }
      ]
    },
    {
      "id": "s19_01_debugger",
      "slide": 26,
      "title": "IDE 中斷點 (Breakpoint) vs. break 語法",
      "text": "最後這個觀念非常容易混淆，也是 CCQ 9 的考點：程式碼裡的 break 是改變執行流程的語法；而我們在 VS Code 旁邊點的紅點叫做「中斷點 Breakpoint」，是開發工具提供的暫停除錯功能。你看我們按下「執行到中斷點」，程式暫停讓我們檢查當下的變數 i 和 total，再按單步推進一行；中斷點本身完全不會影響正式程式的邏輯！",
      "estimatedDuration": 20.0,
      "actions": [
        {
          "at": 0.0,
          "type": "click",
          "target": "#dbgResetBtn",
          "silent": true
        },
        {
          "at": 3.5,
          "type": "highlight",
          "target": "#dbgCode"
        },
        {
          "at": 10.6,
          "type": "moveAndClick",
          "target": "#dbgRunBtn"
        },
        {
          "at": 14.0,
          "type": "highlight",
          "target": "#dbgI"
        },
        {
          "at": 16.2,
          "type": "moveAndClick",
          "target": "#dbgNextBtn"
        }
      ]
    },
    {
      "id": "s20_01_ccq_part1",
      "slide": 27,
      "title": "隨堂測驗引導：CCQ 1 至 CCQ 5",
      "text": "恭喜你學完所有核心觀念！接下來三頁收錄了本章全部十三題互動隨堂測驗。這一頁的 CCQ 一到五題，重點在檢驗縮排語法、條件覆蓋盲點、range 的半開區間，以及巢狀迴圈的輸出格式。建議你先按暫停，直接在畫面上點選答案檢驗吸收程度，或掃描 QR Code 同步答題紀錄。",
      "estimatedDuration": 17.0,
      "actions": [
        {
          "at": 4.2,
          "type": "highlight",
          "target": "#ccqDeck1"
        }
      ]
    },
    {
      "id": "s21_01_ccq_part2",
      "slide": 28,
      "title": "隨堂測驗引導：CCQ 6 至 CCQ 9",
      "text": "第二組 CCQ 六到九題，聚焦在獨立 elif 的語法錯誤、for-else 的質數判斷條件、break 提前中斷後的加總結果，以及剛剛演練過的 IDE 中斷點觀念。其中第七題和第九題是複選題，作答時記得看清楚每個選項的細節喔！",
      "estimatedDuration": 15.0,
      "actions": [
        {
          "at": 3.5,
          "type": "highlight",
          "target": "#ccqDeck2"
        }
      ]
    },
    {
      "id": "s22_01_ccq_part3",
      "slide": 29,
      "title": "隨堂測驗引導：CCQ 10 至 CCQ 13",
      "text": "最後一組 CCQ 十到十三題，涵蓋奇數遞增踩不到 100 的無窮迴圈、負 999 哨兵值誤加陷阱、for in list 取值特性，以及 random.randint 雙端閉區間的觀念。這幾題都是期中考與實作最常失分的地雷，務必親手測到全部綠燈過關。",
      "estimatedDuration": 15.5,
      "actions": [
        {
          "at": 3.5,
          "type": "highlight",
          "target": "#ccqDeck3"
        }
      ]
    },
    {
      "id": "s23_01_ai_challenge",
      "slide": 30,
      "title": "課後實作與 AI 程式碼審查挑戰",
      "text": "在 AI 輔助寫程式的時代，能看懂並審查 AI 寫的流程控制變得更關鍵。這頁留了三個延伸任務給你練習：閏年複合條件設計、把質數檢測加速到根號 n 複雜度，以及幫 AI 抓出「零筆輸入除以零」和「哨兵值誤算」的邊界漏洞。你可以隨時點下面的按鈕回到第 18 頁沙盒直接實測。",
      "estimatedDuration": 17.5,
      "actions": [
        {
          "at": 13.5,
          "type": "highlight",
          "target": "[data-jump='25']"
        }
      ]
    },
    {
      "id": "s24_01_summary",
      "slide": 31,
      "title": "第三章總結與第四章預告",
      "text": "我們完成了整個第三章：邏輯與流程控制！掌握了分支、迴圈與除錯思維之後，你已經具備撰寫完整演算法的核心能力。下一章我們將進入資料容器與結構，學習 List、Tuple、Set 和 Dictionary，搭配這章的迴圈，就能處理真實世界的大筆資料了。同學們辛苦了，我們第四章見！",
      "estimatedDuration": 17.5,
      "actions": []
    }
  ]
};
