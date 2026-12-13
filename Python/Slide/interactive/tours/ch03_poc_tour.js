window.EMBEDDED_TOURS = window.EMBEDDED_TOURS || {};
window.EMBEDDED_TOURS["ch03_poc_tour"] = {
  "tourId": "ch03_poc_tour",
  "title": "Ch03 互動語音導覽 PoC（精選 3 頁示範）",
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
      "id": "s16_01_turtle_square",
      "slide": 23,
      "title": "Turtle 基礎正方形迴圈",
      "text": "最後我們來到海龜繪圖實驗室，用眼睛直接看見迴圈的威力。先看最基礎的正方形：一個 for 迴圈重複四次，每次往前走一段、再右轉 90 度，四次剛好轉完 360 度回到原點。",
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
      "text": "最後換你玩玩看：點一下上面的「小烏龜蓋章螺旋」，觀察每一次迴圈把前進步長逐漸加大時，程式怎麼畫出像鸚鵡螺一樣的螺旋圖案。",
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
      "id": "s16_04_closing",
      "slide": 23,
      "title": "導覽總結",
      "text": "太棒了！短短三個實驗室，我們從條件分支、邏輯盲點一路玩到巢狀迴圈繪圖。接下來你可以自由探索其他互動頁，或直接跳到第 20 頁挑戰 13 題隨堂測驗！",
      "estimatedDuration": 9.5,
      "actions": [
        {
          "at": 0.8,
          "type": "highlight",
          "target": "#turtleCanvas"
        }
      ]
    }
  ]
};
