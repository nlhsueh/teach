/* ==========================================================================
   Python Ch03 Interactive Labs, HTML5 Canvas Turtle, Pyodide & 13-CCQ Engine
   Zero unsafe innerHTML; pure DOM creation & modern Web standards.
   ========================================================================== */
(function () {
  function renderCodeLines(container, lines, highlights = {}) {
    container.replaceChildren();
    lines.forEach((text, i) => {
      const ln = i + 1;
      const row = document.createElement('div');
      row.className = 'code-line' + (highlights[ln] ? ' ' + highlights[ln] : '');
      const num = document.createElement('span');
      num.className = 'code-ln';
      num.textContent = String(ln);
      const code = document.createElement('span');
      code.textContent = text;
      row.append(num, code);
      container.appendChild(row);
    });
  }

  /* ========================================================================
     SLIDE 3: Three Control Structures Switcher
     ======================================================================== */
  (function initStruct() {
    const info = {
      seq: {
        title: '1️⃣ 循序結構 (Sequential)',
        desc: '程式預設由上而下逐行執行，每一行都會被執行恰好一次，不會跳過也不會回頭。適合線性計算（如 BMI、單位換算）。',
        ex: 'Python 對應：沒有縮排區塊的一般陳述句（變數賦值、算術運算、print()）。',
      },
      branch: {
        title: '2️⃣ 分支結構 (Branching / Selection)',
        desc: '依據布林條件（True / False）決定要走哪一條執行路徑，讓程式具備「判斷與決策」的智慧。',
        ex: 'Python 對應：if、elif、else 與邏輯運算子 and / or / not。',
      },
      loop: {
        title: '3️⃣ 迴圈結構 (Looping / Repetition)',
        desc: '當條件滿足或尚有元素時重複執行相同邏輯，將繁瑣的千百次重複計算濃縮成短短數行程式碼。',
        ex: 'Python 對應：while 迴圈、for ... in 走訪、range()、break 與 continue。',
      },
    };
    const btns = document.querySelectorAll('#structToolbar [data-struct]');
    const groups = {
      seq: document.getElementById('svgSeq'),
      branch: document.getElementById('svgBranch'),
      loop: document.getElementById('svgLoop'),
    };
    const titleEl = document.getElementById('structTitle');
    const descEl = document.getElementById('structDesc');
    const exEl = document.getElementById('structExample');

    btns.forEach((b) => {
      b.addEventListener('click', () => {
        const key = b.dataset.struct;
        btns.forEach((x) => x.classList.toggle('is-active', x === b));
        Object.entries(groups).forEach(([k, g]) => {
          if (g) g.setAttribute('opacity', k === key ? '1' : '0.28');
        });
        titleEl.textContent = info[key].title;
        descEl.textContent = info[key].desc;
        exEl.textContent = info[key].ex;
      });
    });
  })();

  /* ========================================================================
     SLIDE 4: Indentation Debugger
     ======================================================================== */
  (function initIndent() {
    const codeEl = document.getElementById('indentCode');
    const outEl = document.getElementById('indentOut');
    const hintEl = document.getElementById('indentHint');
    const btns = document.querySelectorAll('#indentToolbar [data-imode]');

    const modes = {
      ok_low: {
        lines: ['g = 20', 'if g >= 60:', '    print("pass")', '    print("good")', 'print("end")'],
        hl: { 2: 'is-warn', 5: 'is-hit' },
        out: 'end',
        hint: 'g = 20 不滿足 >= 60，整個縮排區塊（第 3、4 行）完全跳過，直接執行無縮排的第 5 行！',
      },
      ok_high: {
        lines: ['g = 75', 'if g >= 60:', '    print("pass")', '    print("good")', 'print("end")'],
        hl: { 2: 'is-hit', 3: 'is-hit', 4: 'is-hit', 5: 'is-hit' },
        out: 'pass\ngood\nend',
        hint: 'g = 75 滿足 >= 60，依序執行兩個縮排陳述句，最後離開區塊執行第 5 行。',
      },
      logic_bug: {
        lines: ['g = 20', 'if g >= 60:', '    print("pass")', 'print("good")  # ⚠️ 忘了縮排！', 'print("end")'],
        hl: { 2: 'is-warn', 4: 'is-dead', 5: 'is-hit' },
        out: 'good\nend',
        hint: '⚠️ 隱蔽邏輯 Bug！雖然沒報語法錯，但第 4 行忘了縮排，害不及格 (g=20) 還是被誇獎 good！',
      },
      syntax_err: {
        lines: ['g = 75', 'if g >= 60:', '    print("pass")', '  print("good")  # ❌ 只縮排 2 格！', 'print("end")'],
        hl: { 4: 'is-dead' },
        out: 'IndentationError: unindent does not match any outer indentation level (line 4)',
        hint: '❌ 同一個區塊內縮排空白數必須完全一致（建議統一使用 4 個空白），否則直譯器直接拒絕執行！',
      },
    };

    function render(key) {
      const m = modes[key];
      renderCodeLines(codeEl, m.lines, m.hl);
      outEl.textContent = m.out;
      hintEl.textContent = m.hint;
    }

    btns.forEach((b) => {
      b.addEventListener('click', () => {
        btns.forEach((x) => x.classList.toggle('is-active', x === b));
        render(b.dataset.imode);
      });
    });
    render('ok_low');
  })();

  /* ========================================================================
     SLIDE 5: LAB 1 — if / elif / else SVG Flowchart Tracer
     ======================================================================== */
  (function initBranchLab() {
    const slider = document.getElementById('branchSlider');
    const valEl = document.getElementById('branchVal');
    const codeEl = document.getElementById('branchCode');
    const outEl = document.getElementById('branchOut');
    const quickBtns = document.querySelectorAll('[data-bscore]');

    const n1 = document.getElementById('bfN1');
    const n2 = document.getElementById('bfN2');
    const b1 = document.getElementById('bfB1');
    const b2 = document.getElementById('bfB2');
    const b3 = document.getElementById('bfB3');
    const e1t = document.getElementById('bfE1T');
    const e1f = document.getElementById('bfE1F');
    const e2t = document.getElementById('bfE2T');
    const e2f = document.getElementById('bfE2F');

    function setStyle(el, fill, stroke) {
      if (!el) return;
      if (fill) el.setAttribute('fill', fill);
      if (stroke) el.setAttribute('stroke', stroke);
    }

    function update(g) {
      valEl.textContent = `g = ${g}`;
      slider.value = String(g);
      const lines = [
        `g = ${g}`,
        'if g >= 60:',
        '    print("pass")',
        '    print("good")',
        'elif g >= 50:',
        '    print("almost pass")',
        'else:',
        '    print("fail")',
        '    print("not good")',
        'print("end")',
      ];
      // Reset SVG
      [n1, n2, b1, b2, b3].forEach((el) => setStyle(el, '#f8fafc', '#94a3b8'));
      [e1t, e1f, e2t, e2f].forEach((el) => setStyle(el, null, '#cbd5e1'));

      let hl = { 10: 'is-active' };
      let out = '';
      if (g >= 60) {
        hl = { 2: 'is-hit', 3: 'is-hit', 4: 'is-hit', 10: 'is-active' };
        out = 'pass\ngood\nend';
        setStyle(n1, '#d1fae5', '#059669');
        setStyle(e1t, null, '#059669');
        setStyle(b1, '#d1fae5', '#059669');
      } else if (g >= 50) {
        hl = { 2: 'is-warn', 5: 'is-hit', 6: 'is-hit', 10: 'is-active' };
        out = 'almost pass\nend';
        setStyle(n1, '#fee2e2', '#dc2626');
        setStyle(e1f, null, '#dc2626');
        setStyle(n2, '#d1fae5', '#059669');
        setStyle(e2t, null, '#059669');
        setStyle(b2, '#d1fae5', '#059669');
      } else {
        hl = { 2: 'is-warn', 5: 'is-warn', 7: 'is-hit', 8: 'is-hit', 9: 'is-hit', 10: 'is-active' };
        out = 'fail\nnot good\nend';
        setStyle(n1, '#fee2e2', '#dc2626');
        setStyle(e1f, null, '#dc2626');
        setStyle(n2, '#fee2e2', '#dc2626');
        setStyle(e2f, null, '#dc2626');
        setStyle(b3, '#fef3c7', '#d97706');
      }
      renderCodeLines(codeEl, lines, hl);
      outEl.textContent = out;
    }

    slider.addEventListener('input', () => update(Number(slider.value)));
    quickBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        quickBtns.forEach((x) => x.classList.toggle('is-active', x === btn));
        update(Number(btn.dataset.bscore));
      });
    });
    update(55);
  })();

  /* ========================================================================
     SLIDE 6: LAB 2 — Logic Blind Spot / Dead Code Detector
     ======================================================================== */
  (function initDeadCodeLab() {
    let fixed = false;
    const bugBtn = document.getElementById('deadBugBtn');
    const fixBtn = document.getElementById('deadFixBtn');
    const slider = document.getElementById('deadSlider');
    const valEl = document.getElementById('deadVal');
    const bar = document.getElementById('deadNumline');
    const codeEl = document.getElementById('deadCode');
    const outEl = document.getElementById('deadOut');
    const expEl = document.getElementById('deadExplain');

    function render() {
      const g = Number(slider.value);
      valEl.textContent = `g = ${g}`;
      bar.replaceChildren();

      const segs = fixed
        ? [
            { w: 50, bg: '#dc2626', txt: '0–49: fail' },
            { w: 10, bg: '#d97706', txt: '50–59' },
            { w: 30, bg: '#0284c7', txt: '60–89: pass' },
            { w: 10, bg: '#059669', txt: '90–100 ⭐' },
          ]
        : [
            { w: 50, bg: '#dc2626', txt: '0–49: fail' },
            { w: 10, bg: '#d97706', txt: '50–59' },
            { w: 40, bg: '#0284c7', txt: '60–100 全被第一個 if 攔截！(90+ 進不去)' },
          ];
      segs.forEach((s) => {
        const d = document.createElement('div');
        d.className = 'numline-seg';
        d.style.width = s.w + '%';
        d.style.background = s.bg;
        d.textContent = s.txt;
        bar.appendChild(d);
      });

      if (!fixed) {
        const lines = [
          `g = ${g}`,
          'if g >= 60:',
          '    print("pass")',
          'elif g >= 50:',
          '    print("almost pass")',
          '    if g >= 90:  # ❌ Dead Code!',
          '        print("excellent")',
          'else:',
          '    print("fail")',
        ];
        let hl = { 6: 'is-dead', 7: 'is-dead' };
        let out = '';
        if (g >= 60) {
          hl[2] = 'is-hit';
          hl[3] = 'is-hit';
          out = 'pass';
        } else if (g >= 50) {
          hl[4] = 'is-hit';
          hl[5] = 'is-hit';
          out = 'almost pass';
        } else {
          hl[8] = 'is-hit';
          hl[9] = 'is-hit';
          out = 'fail';
        }
        renderCodeLines(codeEl, lines, hl);
        outEl.textContent = out;
        expEl.className = 'callout is-danger';
        expEl.textContent =
          g >= 90
            ? `🚨 看！雖然 g = ${g}，但在第 2 行 if g >= 60 就已被攔截印出 pass，第 6–7 行 excellent 永遠無法到達！`
            : '⚠️ 把拉桿拉到 90 以上試試看，excellent 永遠不會被印出！';
      } else {
        const lines = [
          `g = ${g}`,
          'if g >= 90:',
          '    print("excellent")',
          'elif g >= 60:',
          '    print("pass")',
          'elif g >= 50:',
          '    print("almost pass")',
          'else:',
          '    print("fail")',
        ];
        let hl = {};
        let out = '';
        if (g >= 90) {
          hl = { 2: 'is-hit', 3: 'is-hit' };
          out = 'excellent';
        } else if (g >= 60) {
          hl = { 4: 'is-hit', 5: 'is-hit' };
          out = 'pass';
        } else if (g >= 50) {
          hl = { 6: 'is-hit', 7: 'is-hit' };
          out = 'almost pass';
        } else {
          hl = { 8: 'is-hit', 9: 'is-hit' };
          out = 'fail';
        }
        renderCodeLines(codeEl, lines, hl);
        outEl.textContent = out;
        expEl.className = 'callout';
        expEl.textContent = '✅ 正確排序：把最嚴格的條件（g >= 90）放最前面，每個區間皆互不遮蔽、100% 可達！';
      }
    }

    bugBtn.addEventListener('click', () => {
      fixed = false;
      bugBtn.classList.add('is-danger', 'is-active');
      fixBtn.classList.remove('is-emerald', 'is-active');
      render();
    });
    fixBtn.addEventListener('click', () => {
      fixed = true;
      fixBtn.classList.add('is-emerald', 'is-active');
      bugBtn.classList.remove('is-danger', 'is-active');
      render();
    });
    slider.addEventListener('input', render);
    render();
  })();

  /* ========================================================================
     SLIDE 7: LAB 3 — Logical Operators & Live Truth Table
     ======================================================================== */
  (function initLogicLab() {
    let gender = 'M';
    const gBtns = document.querySelectorAll('[data-gender]');
    const ageSlider = document.getElementById('ageSlider');
    const ageVal = document.getElementById('ageVal');
    const codeEl = document.getElementById('logicCode');
    const pillsEl = document.getElementById('logicPills');
    const rows = document.querySelectorAll('#truthTable tbody tr');

    function render() {
      const age = Number(ageSlider.value);
      ageVal.textContent = `age = ${age}`;
      const A = gender === 'M';
      const B = age >= 12 && age <= 20;
      const res = A && B;

      const lines = [
        `gender = '${gender}'; age = ${age}`,
        'is_young_male = (gender == "M") and (12 <= age <= 20)',
        'if is_young_male:',
        '    print("Young male")',
        'else:',
        '    print("Other group")',
      ];
      const hl = res ? { 2: 'is-active', 3: 'is-hit', 4: 'is-hit' } : { 2: 'is-active', 5: 'is-warn', 6: 'is-warn' };
      renderCodeLines(codeEl, lines, hl);

      pillsEl.replaceChildren();
      [
        { txt: `A (gender=='M'): ${A ? 'True' : 'False'}`, ok: A },
        { txt: `B (12<=age<=20): ${B ? 'True' : 'False'}`, ok: B },
        { txt: `A and B: ${res ? 'True' : 'False'}`, ok: res },
      ].forEach((p) => {
        const sp = document.createElement('span');
        sp.className = 'pill ' + (p.ok ? 'is-true' : 'is-false');
        sp.textContent = p.txt;
        pillsEl.appendChild(sp);
      });

      const key = (A ? 'T' : 'F') + (B ? 'T' : 'F');
      rows.forEach((tr) => tr.classList.toggle('is-match', tr.dataset.ab === key));
    }

    gBtns.forEach((b) => {
      b.addEventListener('click', () => {
        gender = b.dataset.gender;
        gBtns.forEach((x) => x.classList.toggle('is-active', x === b));
        render();
      });
    });
    ageSlider.addEventListener('input', render);
    render();
  })();

  /* ========================================================================
     SLIDE 8: while Loop Step-Through + Infinite Loop Guard
     ======================================================================== */
  (function initWhileLab() {
    let x = 1, total = 0, iter = 0, phase = 0, infMode = false, timer = null;
    const codeEl = document.getElementById('whileCode');
    const expEl = document.getElementById('whileExplain');
    const outEl = document.getElementById('whileOut');
    const valX = document.getElementById('wValX');
    const valSum = document.getElementById('wValSum');
    const valCond = document.getElementById('wValCond');
    const valIter = document.getElementById('wValIter');

    function render(hl = {}, msg = '') {
      const lines = infMode
        ? [
            'total = 0; x = 1',
            'while x <= 5:',
            '    total = total + x',
            '    # ⚠️ 忘記寫 x = x + 1 ！',
            'print("總和:", total)',
          ]
        : [
            'total = 0; x = 1',
            'while x <= 5:',
            '    total = total + x',
            '    x = x + 1',
            'print("總和:", total)',
          ];
      renderCodeLines(codeEl, lines, hl);
      valX.textContent = String(x);
      valSum.textContent = String(total);
      valCond.textContent = x <= 5 ? 'True' : 'False';
      valIter.textContent = String(iter);
      if (msg) expEl.textContent = msg;
    }

    function step() {
      if (infMode) {
        iter++;
        total += x;
        if (iter >= 12) {
          stopPlay();
          render({ 2: 'is-dead', 4: 'is-dead' }, '🚨 緊急煞車！x 永遠停在 1，x <= 5 永遠為 True，已陷入無窮迴圈！');
          outEl.textContent = `⚠️ 安全防護已攔截：已空轉 ${iter} 圈，total=${total}，永遠不會到達第 5 行 print()！`;
          return;
        }
        render({ 2: 'is-warn', 3: 'is-warn', 4: 'is-dead' }, `⚠️ 第 ${iter} 圈：total 累加為 ${total}，但 x 依然是 1，迴圈停不下來！`);
        return;
      }

      if (phase === 99) return;
      if (phase === 0) {
        if (x <= 5) {
          iter++;
          phase = 1;
          render({ 2: 'is-hit' }, `檢查條件 x <= 5（${x} <= 5 為 True），進入第 ${iter} 圈。`);
        } else {
          phase = 99;
          stopPlay();
          render({ 2: 'is-warn', 5: 'is-hit' }, `檢查條件 x <= 5（${x} <= 5 為 False），跳出迴圈並印出結果！`);
          outEl.textContent = `總和: ${total}`;
        }
      } else if (phase === 1) {
        total += x;
        phase = 2;
        render({ 3: 'is-active' }, `累加 total = total + ${x} ➔ total 變為 ${total}。`);
      } else if (phase === 2) {
        x += 1;
        phase = 0;
        render({ 4: 'is-active' }, `遞增控制變數 x = x + 1 ➔ x 變為 ${x}，準備回到第 2 行檢查。`);
      }
    }

    function stopPlay() {
      if (timer) { clearInterval(timer); timer = null; }
    }

    function reset() {
      stopPlay();
      x = 1; total = 0; iter = 0; phase = 0;
      outEl.textContent = '（等待迴圈結束印出結果...）';
      render({ 1: 'is-active' }, '已重置！點擊「▶ 下一步」逐行追蹤 while 迴圈。');
    }

    document.getElementById('whileStepBtn').addEventListener('click', step);
    document.getElementById('whilePlayBtn').addEventListener('click', () => {
      if (timer) { stopPlay(); return; }
      timer = setInterval(step, 420);
    });
    document.getElementById('whileResetBtn').addEventListener('click', reset);
    document.getElementById('whileInfBtn').addEventListener('click', (e) => {
      infMode = !infMode;
      e.currentTarget.classList.toggle('is-danger', infMode);
      reset();
    });
    reset();
  })();

  /* ========================================================================
     SLIDE 9: Sentinel Value Trap (-999 -> -801)
     ======================================================================== */
  (function initSentinelLab() {
    const inputs = [100, 98, -999];
    let idx = 0, grade = 0, sum = 0, safe = false;
    const qEl = document.getElementById('sentQueue');
    const codeEl = document.getElementById('sentCode');
    const outEl = document.getElementById('sentOut');
    const vG = document.getElementById('sValG');
    const vS = document.getElementById('sValSum');
    const vC = document.getElementById('sValC');
    const bugBtn = document.getElementById('sentBugBtn');
    const fixBtn = document.getElementById('sentFixBtn');

    function render(hl = {}) {
      qEl.replaceChildren();
      inputs.forEach((v, i) => {
        const d = document.createElement('div');
        d.className = 'list-cell' + (i < idx ? ' is-done' : i === idx ? ' is-cur' : '');
        d.textContent = String(v);
        qEl.appendChild(d);
      });
      const lines = safe
        ? [
            'sum = 0; grade = 0',
            'while grade != -999:',
            '    grade = int(input())',
            '    if grade != -999:',
            '        sum += grade',
            'print("總和為:", sum)',
          ]
        : [
            'sum = 0; grade = 0',
            'while grade != -999:',
            '    grade = int(input())',
            '    sum += grade  # ⚠️ 沒檢查就加進去！',
            'print("總和為:", sum)',
          ];
      renderCodeLines(codeEl, lines, hl);
      vG.textContent = String(grade);
      vS.textContent = String(sum);
      vC.textContent = grade !== -999 ? 'True' : 'False';
    }

    function step() {
      if (idx >= inputs.length) return;
      grade = inputs[idx];
      idx++;
      if (!safe) {
        sum += grade;
        if (grade === -999) {
          render({ 3: 'is-warn', 4: 'is-dead', 5: 'is-hit' });
          outEl.textContent = `🚨 慘案發生！讀到 -999 直接加上去變成 ${sum}，下一輪 while 才跳出！\n輸出：總和為: ${sum}`;
        } else {
          render({ 3: 'is-active', 4: 'is-hit' });
          outEl.textContent = `讀入 ${grade} ➔ sum 累計為 ${sum}（再按一次繼續讀下一筆）`;
        }
      } else {
        if (grade !== -999) {
          sum += grade;
          render({ 3: 'is-active', 4: 'is-hit', 5: 'is-hit' });
          outEl.textContent = `讀入 ${grade}（!= -999 通過）➔ sum 累計為 ${sum}`;
        } else {
          render({ 3: 'is-active', 4: 'is-warn', 6: 'is-hit' });
          outEl.textContent = `✅ 讀入 -999 被 if 攔截未累加，迴圈結束！\n輸出：總和為: ${sum}`;
        }
      }
    }

    function reset() {
      idx = 0; grade = 0; sum = 0;
      outEl.textContent = '點擊「▶ 讀入下一筆輸入」依序送入 100 ➔ 98 ➔ -999。';
      render({ 1: 'is-active' });
    }

    bugBtn.addEventListener('click', () => {
      safe = false;
      bugBtn.classList.add('is-danger', 'is-active');
      fixBtn.classList.remove('is-emerald', 'is-active');
      reset();
    });
    fixBtn.addEventListener('click', () => {
      safe = true;
      fixBtn.classList.add('is-emerald', 'is-active');
      bugBtn.classList.remove('is-danger', 'is-active');
      reset();
    });
    document.getElementById('sentStepBtn').addEventListener('click', step);
    document.getElementById('sentResetBtn').addEventListener('click', reset);
    reset();
  })();

  /* ========================================================================
     SLIDE 10: for ... in list Walker
     ======================================================================== */
  (function initListWalker() {
    const arr = [20, 30, 80, 90];
    let pos = -1, total = 0;
    const cellsEl = document.getElementById('listCells');
    const codeEl = document.getElementById('listCode');
    const valG = document.getElementById('lValG');
    const valS = document.getElementById('lValSum');
    const outEl = document.getElementById('listOut');

    function render() {
      cellsEl.replaceChildren();
      arr.forEach((v, i) => {
        const c = document.createElement('div');
        c.className = 'list-cell' + (i === pos ? ' is-cur' : i < pos ? ' is-done' : '');
        const idx = document.createElement('div');
        idx.style.fontSize = '11px';
        idx.style.color = '#64748b';
        idx.textContent = `index [${i}]`;
        const val = document.createElement('div');
        val.style.fontSize = '20px';
        val.style.fontWeight = '800';
        val.style.fontFamily = 'var(--mono)';
        val.textContent = String(v);
        c.append(idx, val);
        cellsEl.appendChild(c);
      });
      const lines = [
        'grades = [20, 30, 80, 90]',
        'total = 0',
        'for g in grades:',
        '    total += g',
        'print("總和為:", total)',
      ];
      const hl = pos >= 0 && pos < arr.length ? { 3: 'is-active', 4: 'is-hit' } : pos >= arr.length ? { 5: 'is-hit' } : { 1: 'is-active' };
      renderCodeLines(codeEl, lines, hl);
      valG.textContent = pos >= 0 && pos < arr.length ? String(arr[pos]) : '—';
      valS.textContent = String(total);
    }

    function step() {
      if (pos >= arr.length) return;
      pos++;
      if (pos < arr.length) {
        total += arr[pos];
        outEl.textContent = `取出元素 g = ${arr[pos]} ➔ total 更新為 ${total}`;
      } else {
        outEl.textContent = `走訪完成！輸出：總和為: ${total}`;
      }
      render();
    }

    function reset() {
      pos = -1; total = 0;
      outEl.textContent = '點擊「▶ 走訪下一個元素」觀察 g 依序取得串列中的值。';
      render();
    }

    document.getElementById('listStepBtn').addEventListener('click', step);
    document.getElementById('listResetBtn').addEventListener('click', reset);
    reset();
  })();

  /* ========================================================================
     SLIDE 11: LAB 4 — range(start, stop, step) Visualizer
     ======================================================================== */
  (function initRangeLab() {
    const sIn = document.getElementById('rngStart');
    const eIn = document.getElementById('rngStop');
    const tIn = document.getElementById('rngStep');
    const sV = document.getElementById('rngStartV');
    const eV = document.getElementById('rngStopV');
    const tV = document.getElementById('rngStepV');
    const exprEl = document.getElementById('rangeExpr');
    const svg = document.getElementById('rangeSvg');
    const chipsEl = document.getElementById('rangeChips');
    const statsEl = document.getElementById('rangeStats');
    const presets = document.querySelectorAll('#rangePresets [data-rng]');

    function nsEl(tag, attrs = {}) {
      const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
      Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, String(v)));
      return el;
    }

    function render() {
      const start = Number(sIn.value);
      const stop = Number(eIn.value);
      let step = Number(tIn.value);
      if (step === 0) {
        step = 1;
        tIn.value = '1';
      }
      sV.textContent = String(start);
      eV.textContent = String(stop);
      tV.textContent = String(step);
      exprEl.textContent = `range(${start}, ${stop}, ${step})`;

      const seq = [];
      if (step > 0) {
        for (let v = start; v < stop && seq.length < 30; v += step) seq.push(v);
      } else {
        for (let v = start; v > stop && seq.length < 30; v += step) seq.push(v);
      }

      // Draw SVG Number Line [-5 .. 15]
      svg.replaceChildren();
      const xOf = (n) => 40 + ((n + 5) / 20) * 740;
      svg.appendChild(nsEl('line', { x1: 30, y1: 78, x2: 790, y2: 78, stroke: '#94a3b8', 'stroke-width': 2.5 }));
      for (let n = -5; n <= 15; n++) {
        const x = xOf(n);
        svg.appendChild(nsEl('line', { x1: x, y1: 72, x2: x, y2: 84, stroke: '#94a3b8', 'stroke-width': 1.5 }));
        const t = nsEl('text', { x, y: 102, 'text-anchor': 'middle', 'font-size': 11, fill: '#475569', 'font-family': 'monospace' });
        t.textContent = String(n);
        svg.appendChild(t);
      }

      // Jump arcs
      for (let i = 0; i < seq.length - 1; i++) {
        const x1 = xOf(seq[i]);
        const x2 = xOf(seq[i + 1]);
        const mx = (x1 + x2) / 2;
        const arc = nsEl('path', {
          d: `M ${x1} 72 Q ${mx} 22 ${x2} 72`,
          fill: 'none',
          stroke: '#0284c7',
          'stroke-width': 2.2,
          'stroke-dasharray': '4,2',
        });
        svg.appendChild(arc);
      }

      // Included dots
      seq.forEach((v, idx) => {
        svg.appendChild(nsEl('circle', {
          cx: xOf(v),
          cy: 78,
          r: idx === 0 ? 8 : 6.5,
          fill: idx === 0 ? '#059669' : '#0284c7',
          stroke: '#ffffff',
          'stroke-width': 2,
        }));
      });

      // Excluded open stop circle
      svg.appendChild(nsEl('circle', {
        cx: xOf(stop),
        cy: 78,
        r: 7.5,
        fill: '#ffffff',
        stroke: '#dc2626',
        'stroke-width': 2.8,
      }));
      const stopLbl = nsEl('text', { x: xOf(stop), y: 20, 'text-anchor': 'middle', 'font-size': 11.5, 'font-weight': '800', fill: '#dc2626' });
      stopLbl.textContent = `stop=${stop} (不含)`;
      svg.appendChild(stopLbl);

      chipsEl.replaceChildren();
      if (seq.length === 0) {
        const empty = document.createElement('span');
        empty.className = 'pill is-false';
        empty.textContent = '[] 空數列（起終點方向與 step 正負不合！）';
        chipsEl.appendChild(empty);
      } else {
        seq.forEach((v) => {
          const sp = document.createElement('span');
          sp.className = 'pill';
          sp.textContent = String(v);
          chipsEl.appendChild(sp);
        });
      }
      const sum = seq.reduce((a, b) => a + b, 0);
      statsEl.textContent = `元素個數 len() = ${seq.length} ｜ 序列總和 sum() = ${sum} ｜ 綠色實心＝包含起點，紅色空心＝排除終點`;
    }

    [sIn, eIn, tIn].forEach((el) => el.addEventListener('input', render));
    presets.forEach((b) => {
      b.addEventListener('click', () => {
        presets.forEach((x) => x.classList.toggle('is-active', x === b));
        const [a, c, d] = b.dataset.rng.split(',');
        sIn.value = a; eIn.value = c; tIn.value = d;
        render();
      });
    });
    render();
  })();

  /* ========================================================================
     SLIDE 12: LAB 5 — Nested Loops Line-by-Line Debugger Tracer
     ======================================================================== */
  (function initNestedLab() {
    let mode = 'mul', frames = [], ptr = 0, timer = null;
    const codeEl = document.getElementById('nestCode');
    const visEl = document.getElementById('nestVisual');
    const outEl = document.getElementById('nestOut');
    const vI = document.getElementById('nValI');
    const vJ = document.getElementById('nValJ');
    const vC = document.getElementById('nValCnt');
    const boxI = vI.closest('.mem-box');
    const boxJ = vJ.closest('.mem-box');
    const mMul = document.getElementById('nestModeMul');
    const mTri = document.getElementById('nestModeTri');
    const mCcq = document.getElementById('nestModeCcq5');

    // Insert a crisp 1-line debugger step explanation badge right below nestCode
    const stepBadge = document.createElement('div');
    stepBadge.className = 'nest-step-badge';
    stepBadge.id = 'nestStepBadge';
    codeEl.insertAdjacentElement('afterend', stepBadge);

    function buildFrames() {
      frames = [];
      let iterCount = 0;

      if (mode === 'mul') {
        const lit = [];
        for (let i = 1; i <= 5; i++) {
          frames.push({
            line: 1, cls: 'is-exec', i, j: '—', cnt: iterCount, changed: 'i',
            litCount: lit.length, activeCell: -1,
            msg: `▶ 第 1 行：外層迴圈取得下一個值 i = ${i}`,
          });
          for (let j = 1; j <= 5; j++) {
            frames.push({
              line: 2, cls: 'is-exec', i, j, cnt: iterCount, changed: 'j',
              litCount: lit.length, activeCell: -1,
              msg: `▶ 第 2 行：內層迴圈推進 j = ${j}（外層 i 維持 ${i}）`,
            });
            iterCount++;
            const cellIdx = (i - 1) * 5 + (j - 1);
            lit.push(`${i}×${j}=${i * j}`);
            frames.push({
              line: 3, cls: 'is-exec', i, j, cnt: iterCount, changed: '',
              litCount: lit.length, activeCell: cellIdx,
              msg: `▶ 第 3 行：執行 print() 印出 ${i}×${j}=${i * j}`,
            });
          }
          frames.push({
            line: 4, cls: 'is-exec', i, j: '結束', cnt: iterCount, changed: '',
            litCount: lit.length, activeCell: -1,
            msg: `▶ 第 4 行：內層跑完！執行 print() 換行，準備回到第 1 行`,
          });
        }
      } else if (mode === 'tri') {
        const rows = [];
        for (let i = 1; i <= 5; i++) {
          let curRow = '';
          frames.push({
            line: 1, cls: 'is-exec', i, j: '—', cnt: iterCount, changed: 'i',
            outText: rows.join('\n'),
            msg: `▶ 第 1 行：外層 i = ${i}，本列內層 range(${i}) 將印 ${i} 顆星`,
          });
          for (let j = 0; j < i; j++) {
            frames.push({
              line: 2, cls: 'is-exec', i, j, cnt: iterCount, changed: 'j',
              outText: [...rows, curRow].filter(Boolean).join('\n'),
              msg: `▶ 第 2 行：內層推進 j = ${j}（共 0..${i - 1}）`,
            });
            iterCount++;
            curRow += '★ ';
            frames.push({
              line: 3, cls: 'is-exec', i, j, cnt: iterCount, changed: '',
              outText: [...rows, curRow].filter(Boolean).join('\n'),
              msg: `▶ 第 3 行：印出第 ${j + 1} 顆 ★（end="" 不換行）`,
            });
          }
          rows.push(curRow);
          frames.push({
            line: 4, cls: 'is-exec', i, j: '結束', cnt: iterCount, changed: '',
            outText: rows.join('\n'),
            msg: `▶ 第 4 行：內層結束，執行 print() 換到下一列`,
          });
        }
      } else {
        let outStr = '';
        for (let i = 0; i < 4; i++) {
          frames.push({
            line: 1, cls: 'is-exec', i, j: '—', cnt: iterCount, changed: 'i',
            outStr,
            msg: `▶ 第 1 行：外層迴圈取得 i = ${i}`,
          });
          if (i === 0) {
            frames.push({
              line: 2, cls: 'is-exec-skip', i, j: '跳過', cnt: iterCount, changed: 'j',
              outStr,
              msg: `↷ 第 2 行：range(0) 是空序列！內層完全不執行，直接跳到第 4 行`,
            });
          } else {
            for (let j = 0; j < i; j++) {
              frames.push({
                line: 2, cls: 'is-exec', i, j, cnt: iterCount, changed: 'j',
                outStr,
                msg: `▶ 第 2 行：內層 range(${i}) 推進 j = ${j}`,
              });
              iterCount++;
              outStr += String(i);
              frames.push({
                line: 3, cls: 'is-exec', i, j, cnt: iterCount, changed: '',
                outStr,
                msg: `▶ 第 3 行：執行 print("${i}", end="") ➔ 目前 "${outStr}"`,
              });
            }
          }
          iterCount++;
          outStr += '-';
          frames.push({
            line: 4, cls: 'is-exec', i, j: 'end="-"', cnt: iterCount, changed: '',
            outStr,
            msg: `▶ 第 4 行：執行外層 print(end="-") ➔ 目前 "${outStr}"`,
          });
        }
      }
    }

    function render() {
      const codeMap = {
        mul: ['for i in range(1, 6):', '    for j in range(1, 6):', '        print(f"{i}*{j}={i*j:2d}", end=" ")', '    print()'],
        tri: ['for i in range(1, 6):', '    for j in range(i):', '        print("*", end="")', '    print()'],
        ccq5: ['for i in range(4):', '    for j in range(i):', '        print(str(i), end="")', '    print(end="-")'],
      };
      const cur = ptr > 0 ? frames[ptr - 1] : null;
      const hl = cur ? { [cur.line]: cur.cls } : { 1: 'is-active' };
      renderCodeLines(codeEl, codeMap[mode], hl);

      vI.textContent = cur ? String(cur.i) : '—';
      vJ.textContent = cur ? String(cur.j) : '—';
      vC.textContent = cur ? String(cur.cnt) : '0';
      if (boxI) boxI.classList.toggle('is-pulse', Boolean(cur && cur.changed === 'i'));
      if (boxJ) boxJ.classList.toggle('is-pulse', Boolean(cur && cur.changed === 'j'));

      stepBadge.textContent = cur
        ? cur.msg
        : '準備就緒：按「▶ 單步」像 Breakpoint Next 一樣逐行追蹤執行箭頭！';

      visEl.replaceChildren();
      if (mode === 'mul') {
        const litCount = cur ? cur.litCount : 0;
        const activeCell = cur ? cur.activeCell : -1;
        const g = document.createElement('div');
        g.className = 'matrix-grid';
        g.style.gridTemplateColumns = 'repeat(5, 1fr)';
        for (let r = 1; r <= 5; r++) {
          for (let c = 1; c <= 5; c++) {
            const idx = (r - 1) * 5 + (c - 1);
            const cell = document.createElement('div');
            cell.className = 'matrix-cell' + (idx === activeCell ? ' is-now' : idx < litCount ? ' is-lit' : '');
            cell.textContent = idx < litCount ? `${r}×${c}=${r * c}` : `${r}×${c}`;
            g.appendChild(cell);
          }
        }
        visEl.appendChild(g);
        outEl.textContent = cur && cur.litCount > 0
          ? `已完成 ${cur.litCount} / 25 格（目前第 ${cur.line} 行）`
          : '按「▶ 單步」觀察左側黃色 ▶ 箭頭如何在第 1～4 行之間跳動！';
      } else if (mode === 'tri') {
        outEl.textContent = cur && cur.outText ? cur.outText : '（等待印出星號三角形...）';
      } else {
        outEl.textContent = cur && cur.outStr
          ? `目前輸出字串：${cur.outStr}`
          : '（CCQ 5 觀念檢核：按「▶ 單步」看 i=0 時 range(0) 為空，內圈完全不執行！）';
      }
    }

    function step() {
      if (ptr < frames.length) {
        ptr++;
        render();
      } else {
        stopPlay();
      }
    }
    function stopPlay() {
      if (timer) { clearInterval(timer); timer = null; }
    }
    function reset() {
      stopPlay();
      ptr = 0;
      buildFrames();
      render();
    }

    function setMode(m, activeBtn) {
      mode = m;
      [mMul, mTri, mCcq].forEach((b) => b.classList.toggle('is-active', b === activeBtn));
      reset();
    }
    mMul.addEventListener('click', () => setMode('mul', mMul));
    mTri.addEventListener('click', () => setMode('tri', mTri));
    mCcq.addEventListener('click', () => setMode('ccq5', mCcq));
    document.getElementById('nestStepBtn').addEventListener('click', step);
    document.getElementById('nestPlayBtn').addEventListener('click', () => {
      if (timer) { stopPlay(); return; }
      timer = setInterval(step, 175);
    });
    document.getElementById('nestResetBtn').addEventListener('click', reset);
    reset();
  })();

  /* ========================================================================
     SLIDE 13: LAB 6 — break vs continue Line-by-Line Debugger
     ======================================================================== */
  (function initBreakCont() {
    let mode = 'break', frames = [], ptr = 0;
    const trackEl = document.getElementById('bcTrack');
    const codeEl = document.getElementById('bcCode');
    const outEl = document.getElementById('bcOut');
    const vI = document.getElementById('bcValI');
    const vS = document.getElementById('bcValSum');
    const vSt = document.getElementById('bcValState');
    const boxI = vI.closest('.mem-box');
    const boxS = vS.closest('.mem-box');
    const bBreak = document.getElementById('bcModeBreak');
    const bCont = document.getElementById('bcModeCont');

    const stepBadge = document.createElement('div');
    stepBadge.className = 'nest-step-badge';
    stepBadge.id = 'bcStepBadge';
    codeEl.insertAdjacentElement('afterend', stepBadge);

    function buildFrames() {
      frames = [];
      let total = 0;
      const st = {};
      frames.push({
        line: 1, cls: 'is-exec', i: '—', total: 0, stateText: '初始化', changed: 'sum',
        states: { ...st }, curCell: -1,
        msg: '▶ 第 1 行：初始化 total = 0',
        out: '準備進入 for 迴圈（range(1, 10)）...',
      });

      for (let n = 1; n <= 9; n++) {
        frames.push({
          line: 2, cls: 'is-exec', i: n, total, stateText: '取值', changed: 'i',
          states: { ...st }, curCell: n,
          msg: `▶ 第 2 行：迴圈取得下一個值 i = ${n}`,
          out: `進入第 ${n} 輪：i = ${n}，目前 total = ${total}`,
        });

        if (mode === 'break') {
          if (n === 5) {
            frames.push({
              line: 3, cls: 'is-exec', i: n, total, stateText: '條件成立', changed: '',
              states: { ...st }, curCell: n,
              msg: '▶ 第 3 行：檢查 i == 5 ➔ True！準備進入 break',
              out: 'i == 5 成立，即將觸發 break！',
            });
            st[n] = 'stop';
            frames.push({
              line: 4, cls: 'is-exec-skip', i: n, total, stateText: '🛑 break 跳出', changed: '',
              states: { ...st }, curCell: n,
              msg: '↷ 第 4 行：執行 break！立刻跳出整個迴圈，6～9 全不執行',
              out: `i == 5 觸發 break！直接跳往第 6 行（6, 7, 8, 9 略過）`,
            });
            frames.push({
              line: 6, cls: 'is-exec', i: n, total, stateText: '已結束', changed: '',
              states: { ...st }, curCell: -1,
              msg: `▶ 第 6 行：執行 print(total) ➔ 印出 ${total}`,
              out: `最終輸出：${total}（只加了 1 + 2 + 3 + 4）`,
            });
            return;
          } else {
            frames.push({
              line: 3, cls: 'is-exec', i: n, total, stateText: '條件不成立', changed: '',
              states: { ...st }, curCell: n,
              msg: `▶ 第 3 行：檢查 i == 5（${n} == 5 為 False），跳過第 4 行`,
              out: `i = ${n} 不是 5，繼續執行第 5 行累加`,
            });
            total += n;
            st[n] = 'done';
            frames.push({
              line: 5, cls: 'is-exec', i: n, total, stateText: '累加完成', changed: 'sum',
              states: { ...st }, curCell: n,
              msg: `▶ 第 5 行：執行 total += ${n} ➔ total 變為 ${total}`,
              out: `i = ${n} 已累加 ➔ total = ${total}`,
            });
          }
        } else {
          if (n % 2 === 0) {
            frames.push({
              line: 3, cls: 'is-exec', i: n, total, stateText: '偶數成立', changed: '',
              states: { ...st }, curCell: n,
              msg: `▶ 第 3 行：檢查 ${n} % 2 == 0 ➔ True（偶數）`,
              out: `i = ${n} 是偶數，即將執行 continue！`,
            });
            st[n] = 'skip';
            frames.push({
              line: 4, cls: 'is-exec-skip', i: n, total, stateText: '⏭️ continue', changed: '',
              states: { ...st }, curCell: n,
              msg: `↷ 第 4 行：執行 continue！跳過第 5 行累加，直接回到第 2 行`,
              out: `i = ${n} 被 continue 跳過，total 維持 ${total}`,
            });
          } else {
            frames.push({
              line: 3, cls: 'is-exec', i: n, total, stateText: '奇數不跳過', changed: '',
              states: { ...st }, curCell: n,
              msg: `▶ 第 3 行：檢查 ${n} % 2 == 0 ➔ False（奇數），繼續往下`,
              out: `i = ${n} 是奇數，往下執行第 5 行累加`,
            });
            total += n;
            st[n] = 'done';
            frames.push({
              line: 5, cls: 'is-exec', i: n, total, stateText: '累加奇數', changed: 'sum',
              states: { ...st }, curCell: n,
              msg: `▶ 第 5 行：執行 total += ${n} ➔ total 變為 ${total}`,
              out: `i = ${n}（奇數）已累加 ➔ total = ${total}`,
            });
          }
        }
      }

      frames.push({
        line: 6, cls: 'is-exec', i: 9, total, stateText: '正常結束', changed: '',
        states: { ...st }, curCell: -1,
        msg: `▶ 第 6 行：迴圈全部跑完！執行 print(total) ➔ 印出 ${total}`,
        out: `最終輸出：${total}（1 + 3 + 5 + 7 + 9 = 25）`,
      });
    }

    function render() {
      const cur = ptr > 0 ? frames[ptr - 1] : null;
      const st = cur ? cur.states : {};
      trackEl.replaceChildren();
      for (let n = 1; n <= 9; n++) {
        const c = document.createElement('div');
        let cls = 'list-cell';
        if (st[n] === 'done') cls += ' is-done';
        else if (st[n] === 'skip') cls += ' is-skip';
        else if (st[n] === 'stop') cls += ' is-stop';
        if (cur && n === cur.curCell) cls += ' is-cur';
        c.className = cls;
        c.style.minWidth = '56px';
        c.textContent = String(n);
        trackEl.appendChild(c);
      }
      const lines = mode === 'break'
        ? [
            'total = 0',
            'for i in range(1, 10):',
            '    if i == 5:',
            '        break  # 🛑 立刻跳出整個迴圈',
            '    total += i',
            'print(total)',
          ]
        : [
            'total = 0',
            'for i in range(1, 10):',
            '    if i % 2 == 0:',
            '        continue  # ⏭️ 跳過偶數，繼續下一輪',
            '    total += i',
            'print(total)',
          ];
      const hl = cur ? { [cur.line]: cur.cls } : { 1: 'is-active' };
      renderCodeLines(codeEl, lines, hl);
      vI.textContent = cur ? String(cur.i) : '—';
      vS.textContent = cur ? String(cur.total) : '0';
      vSt.textContent = cur ? cur.stateText : '待命';
      if (boxI) boxI.classList.toggle('is-pulse', Boolean(cur && cur.changed === 'i'));
      if (boxS) boxS.classList.toggle('is-pulse', Boolean(cur && cur.changed === 'sum'));
      stepBadge.textContent = cur
        ? cur.msg
        : '準備就緒：按「▶ 單步追蹤」逐行觀察 ▶ 箭頭遇 break / continue 如何跳轉！';
      outEl.textContent = cur
        ? cur.out
        : '點擊「▶ 單步追蹤」觀察 break 與 continue 對迴圈軌跡的截然不同影響。';
    }

    function step() {
      if (ptr < frames.length) {
        ptr++;
        render();
      }
    }

    function reset() {
      ptr = 0;
      buildFrames();
      render();
    }

    bBreak.addEventListener('click', () => {
      mode = 'break';
      bBreak.classList.add('is-danger', 'is-active');
      bCont.classList.remove('is-gold', 'is-active');
      reset();
    });
    bCont.addEventListener('click', () => {
      mode = 'cont';
      bCont.classList.add('is-gold', 'is-active');
      bBreak.classList.remove('is-danger', 'is-active');
      reset();
    });
    document.getElementById('bcStepBtn').addEventListener('click', step);
    document.getElementById('bcResetBtn').addEventListener('click', reset);
    reset();
  })();

  /* ========================================================================
     SLIDE 14: for ... else Prime Checker Line-by-Line Debugger
     ======================================================================== */
  (function initPrimeLab() {
    let v = 7, frames = [], ptr = 0;
    const codeEl = document.getElementById('primeCode');
    const trackEl = document.getElementById('primeTrack');
    const outEl = document.getElementById('primeOut');
    const pBtns = document.querySelectorAll('[data-prime]');

    const stepBadge = document.createElement('div');
    stepBadge.className = 'nest-step-badge';
    stepBadge.id = 'primeStepBadge';
    codeEl.insertAdjacentElement('afterend', stepBadge);

    function buildFrames() {
      frames = [];
      const tested = [];
      frames.push({
        line: 1, cls: 'is-exec', curD: -1, tested: [], brokeAt: null,
        msg: `▶ 第 1 行：設定待測整數 v = ${v}`,
        out: `開始檢查 ${v} 是不是質數（將試除 2 到 ${v - 1}）`,
      });

      for (let d = 2; d < v; d++) {
        frames.push({
          line: 2, cls: 'is-exec', curD: d, tested: [...tested], brokeAt: null,
          msg: `▶ 第 2 行：迴圈取出下一個除數 i = ${d}`,
          out: `目前試除因數 i = ${d}...`,
        });
        if (v % d === 0) {
          frames.push({
            line: 3, cls: 'is-exec', curD: d, tested: [...tested], brokeAt: d,
            msg: `▶ 第 3 行：${v} % ${d} == 0 成立！找到因數 ${d}`,
            out: `${v} 可以被 ${d} 整除！準備進入 if 區塊`,
          });
          frames.push({
            line: 4, cls: 'is-exec', curD: d, tested: [...tested], brokeAt: d,
            msg: `▶ 第 4 行：印出「${v} 不是質數」`,
            out: `輸出：${v} 不是質數`,
          });
          frames.push({
            line: 5, cls: 'is-exec-skip', curD: d, tested: [...tested], brokeAt: d,
            msg: '↷ 第 5 行：執行 break！直接跳過下方第 6～7 行的 else 區塊',
            out: `🛑 已觸發 break，else（nobreak）不會執行！\n最終輸出：${v} 不是質數`,
          });
          return;
        } else {
          tested.push(d);
          frames.push({
            line: 3, cls: 'is-exec', curD: d, tested: [...tested], brokeAt: null,
            msg: `▶ 第 3 行：${v} % ${d} = ${v % d}（不整除），跳回第 2 行試下一個`,
            out: `${v} ÷ ${d} 餘 ${v % d}（不整除），繼續下一輪...`,
          });
        }
      }

      frames.push({
        line: 6, cls: 'is-exec', curD: -1, tested: [...tested], brokeAt: null,
        msg: `▶ 第 6 行：2～${v - 1} 全部測完且全程沒 break ➔ 進入 else！`,
        out: `✅ 全程沒觸發 break（nobreak 成立），準備執行 else！`,
      });
      frames.push({
        line: 7, cls: 'is-exec', curD: -1, tested: [...tested], brokeAt: null,
        msg: `▶ 第 7 行：印出「${v} 是質數」`,
        out: `✅ 2 到 ${v - 1} 都無法整除 ➔ 執行 else\n最終輸出：${v} 是質數！`,
      });
    }

    function render() {
      const cur = ptr > 0 ? frames[ptr - 1] : null;
      const lines = [
        `v = ${v}`,
        'for i in range(2, v):',
        '    if v % i == 0:',
        '        print(v, "不是質數")',
        '        break',
        'else:  # 只有全程沒觸發 break 才執行！',
        '    print(v, "是質數")',
      ];
      const hl = cur ? { [cur.line]: cur.cls } : { 1: 'is-active' };
      renderCodeLines(codeEl, lines, hl);

      trackEl.replaceChildren();
      for (let d = 2; d < v; d++) {
        const c = document.createElement('div');
        let cls = 'list-cell';
        if (cur && cur.brokeAt === d) cls += ' is-stop';
        else if (cur && cur.tested.includes(d)) cls += ' is-done';
        if (cur && d === cur.curD) cls += ' is-cur';
        c.className = cls;
        c.style.minWidth = '56px';
        c.textContent = `÷ ${d}`;
        trackEl.appendChild(c);
      }

      stepBadge.textContent = cur
        ? cur.msg
        : `準備就緒（v = ${v}）：按「▶ 檢查下一個因數 i」逐行追蹤 for-else！`;
      outEl.textContent = cur
        ? cur.out
        : `已設定 v = ${v}，點擊「▶ 檢查下一個因數 i」逐行追蹤 ▶ 箭頭！`;
    }

    function step() {
      if (ptr < frames.length) {
        ptr++;
        render();
      }
    }

    function reset() {
      ptr = 0;
      buildFrames();
      render();
    }

    pBtns.forEach((b) => {
      b.addEventListener('click', () => {
        v = Number(b.dataset.prime);
        pBtns.forEach((x) => x.classList.toggle('is-active', x === b));
        reset();
      });
    });
    document.getElementById('primeStepBtn').addEventListener('click', step);
    document.getElementById('primeResetBtn').addEventListener('click', reset);
    reset();
  })();

  /* ========================================================================
     SLIDE 15: Han Xin Counting Soldiers Scanner
     ======================================================================== */
  (function initHanXin() {
    let n = 1, timer = null;
    const badge = document.getElementById('hanNBadge');
    const l1 = document.getElementById('hanLed1');
    const l2 = document.getElementById('hanLed2');
    const l3 = document.getElementById('hanLed3');
    const v1 = document.getElementById('hanV1');
    const v2 = document.getElementById('hanV2');
    const v3 = document.getElementById('hanV3');
    const outEl = document.getElementById('hanOut');

    function evalN() {
      badge.textContent = `目前測試：n = ${n}`;
      const r1 = n % 3, r2 = n % 5, r3 = n % 7;
      const c1 = r1 === 2, c2 = r2 === 3, c3 = r3 === 2;
      l1.className = 'han-led ' + (c1 ? 'is-ok' : 'is-no');
      l2.className = 'han-led ' + (c2 ? 'is-ok' : 'is-no');
      l3.className = 'han-led ' + (c3 ? 'is-ok' : 'is-no');
      v1.textContent = `${n} % 3 = ${r1} (${c1 ? '✅ True' : '❌ False'})`;
      v2.textContent = `${n} % 5 = ${r2} (${c2 ? '✅ True' : '❌ False'})`;
      v3.textContent = `${n} % 7 = ${r3} (${c3 ? '✅ True' : '❌ False'})`;
      if (c1 && c2 && c3) {
        stop();
        outEl.textContent = `🎉 三燈全綠！觸發 break 跳出 while True 迴圈！\n輸出：兵數最少為: ${n}`;
      } else {
        outEl.textContent = `n = ${n} 未同時滿足三個餘數條件，執行 n += 1 繼續下一輪...`;
      }
    }

    function stop() {
      if (timer) { clearInterval(timer); timer = null; }
    }

    document.getElementById('hanStepBtn').addEventListener('click', () => {
      if (n < 23) n++;
      evalN();
    });
    document.getElementById('hanPlayBtn').addEventListener('click', () => {
      if (timer) { stop(); return; }
      if (n >= 23) n = 1;
      evalN();
      timer = setInterval(() => {
        if (n >= 23) { stop(); return; }
        n++;
        evalN();
      }, 170);
    });
    document.getElementById('hanJumpBtn').addEventListener('click', () => {
      stop();
      n = 23;
      evalN();
    });
    document.getElementById('hanResetBtn').addEventListener('click', () => {
      stop();
      n = 1;
      evalN();
    });
    evalN();
  })();

  /* ========================================================================
     SLIDE 16: LAB 7 — HTML5 Canvas Animated Turtle Graphics!
     ======================================================================== */
  (function initTurtleCanvas() {
    const canvas = document.getElementById('turtleCanvas');
    const ctx = canvas.getContext('2d');
    const codeEl = document.getElementById('turtleCode');
    const angleSlider = document.getElementById('turtleAngle');
    const angleVal = document.getElementById('turtleAngleV');
    const modeBtns = document.querySelectorAll('[data-turtle]');
    let mode = 'flower';
    let animId = null;

    function buildCommands() {
      const ang = Number(angleSlider.value);
      angleVal.textContent = `${ang}°`;
      const cmds = [];
      if (mode === 'square') {
        renderCodeLines(codeEl, [
          'import turtle',
          't = turtle.Turtle()',
          'for i in range(4):',
          '    t.forward(140)',
          `    t.right(${ang})`,
        ], { 3: 'is-active', 4: 'is-hit', 5: 'is-hit' });
        for (let i = 0; i < 4; i++) {
          cmds.push({ type: 'fd', dist: 140, color: '#38bdf8' });
          cmds.push({ type: 'rt', deg: ang });
        }
      } else if (mode === 'flower') {
        const reps = Math.max(4, Math.min(48, Math.round(360 / Math.max(5, ang))));
        renderCodeLines(codeEl, [
          'import turtle',
          't = turtle.Turtle()',
          `for i in range(${reps}):`,
          '    for j in range(4):',
          '        t.forward(95)',
          '        t.right(90)',
          `    t.right(${ang})`,
        ], { 3: 'is-active', 4: 'is-active', 7: 'is-hit' });
        for (let i = 0; i < reps; i++) {
          const hue = Math.round((i / reps) * 360);
          const col = `hsl(${hue}, 85%, 64%)`;
          for (let j = 0; j < 4; j++) {
            cmds.push({ type: 'fd', dist: 95, color: col });
            cmds.push({ type: 'rt', deg: 90 });
          }
          cmds.push({ type: 'rt', deg: ang });
        }
      } else {
        renderCodeLines(codeEl, [
          'myStamp = turtle.Turtle()',
          'myStamp.penup()',
          'stepLen = 14',
          'for i in range(31):',
          '    myStamp.stamp()',
          '    stepLen += 3',
          '    myStamp.forward(stepLen)',
          `    myStamp.right(${ang})`,
        ], { 4: 'is-active', 5: 'is-hit', 8: 'is-hit' });
        let stepLen = 14;
        for (let i = 0; i < 31; i++) {
          const hue = 185 + i * 5;
          cmds.push({ type: 'stamp', color: `hsl(${hue}, 90%, 62%)`, size: 6 + i * 0.28 });
          stepLen += 2.6;
          cmds.push({ type: 'move', dist: stepLen });
          cmds.push({ type: 'rt', deg: ang });
        }
      }
      return cmds;
    }

    function drawTurtleCursor(x, y, rad) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rad);
      ctx.fillStyle = '#34d399';
      ctx.beginPath();
      ctx.moveTo(10, 0);
      ctx.lineTo(-7, -6);
      ctx.lineTo(-4, 0);
      ctx.lineTo(-7, 6);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    function runAnim() {
      if (animId) cancelAnimationFrame(animId);
      const cmds = buildCommands();
      let x = mode === 'square' ? 230 : 300;
      let y = mode === 'square' ? 95 : 165;
      let deg = 0;
      let idx = 0;
      const drawn = [];

      function frame() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        // Subtle grid
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
        ctx.lineWidth = 1;
        for (let gx = 0; gx < canvas.width; gx += 30) {
          ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, canvas.height); ctx.stroke();
        }
        for (let gy = 0; gy < canvas.height; gy += 30) {
          ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(canvas.width, gy); ctx.stroke();
        }

        // Advance 2 commands per frame for crisp lively speed
        const batch = mode === 'flower' ? 3 : 1;
        for (let b = 0; b < batch && idx < cmds.length; b++, idx++) {
          const c = cmds[idx];
          const rad = (deg * Math.PI) / 180;
          if (c.type === 'fd') {
            const nx = x + Math.cos(rad) * c.dist;
            const ny = y + Math.sin(rad) * c.dist;
            drawn.push({ kind: 'line', x1: x, y1: y, x2: nx, y2: ny, color: c.color });
            x = nx; y = ny;
          } else if (c.type === 'move') {
            x += Math.cos(rad) * c.dist;
            y += Math.sin(rad) * c.dist;
          } else if (c.type === 'rt') {
            deg += c.deg;
          } else if (c.type === 'stamp') {
            drawn.push({ kind: 'stamp', x, y, rad, color: c.color, size: c.size });
          }
        }

        drawn.forEach((d) => {
          if (d.kind === 'line') {
            ctx.strokeStyle = d.color;
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.moveTo(d.x1, d.y1);
            ctx.lineTo(d.x2, d.y2);
            ctx.stroke();
          } else {
            ctx.save();
            ctx.translate(d.x, d.y);
            ctx.rotate(d.rad);
            ctx.fillStyle = d.color;
            ctx.beginPath();
            ctx.ellipse(0, 0, d.size, d.size * 0.72, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#fef3c7';
            ctx.beginPath();
            ctx.arc(d.size * 0.9, 0, d.size * 0.35, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
        });

        drawTurtleCursor(x, y, (deg * Math.PI) / 180);
        if (idx < cmds.length) {
          animId = requestAnimationFrame(frame);
        }
      }
      animId = requestAnimationFrame(frame);
    }

    modeBtns.forEach((b) => {
      b.addEventListener('click', () => {
        mode = b.dataset.turtle;
        modeBtns.forEach((x) => x.classList.toggle('is-active', x === b));
        if (mode === 'square') angleSlider.value = '90';
        else if (mode === 'flower') angleSlider.value = '10';
        else angleSlider.value = '24';
        runAnim();
      });
    });
    angleSlider.addEventListener('input', runAnim);
    document.getElementById('turtleRedrawBtn').addEventListener('click', runAnim);
    window.addEventListener('deck:slidechange', (e) => {
      if (e.detail.slide && e.detail.slide.querySelector('#turtleCanvas')) runAnim();
    });
    runAnim();
  })();

  /* ========================================================================
     SLIDE 17: LAB 8 — Playable Guess-the-Number Game
     ======================================================================== */
  (function initGuessGame() {
    let target = Math.floor(Math.random() * 100) + 1;
    let low = 1, high = 100, tries = 0;
    const codeEl = document.getElementById('guessCode');
    const input = document.getElementById('guessInput');
    const logEl = document.getElementById('guessLog');
    const rangeTxt = document.getElementById('guessRangeText');
    const triesEl = document.getElementById('guessTries');
    const barFill = document.getElementById('guessBarFill');

    const lines = [
      'target = random.randint(1, 100)',
      'while not correct:',
      '    guess = input("1-100: ")',
      '    if not guess.isdigit():',
      '        continue  # ⚠️ 非數字防呆',
      '    guess = int(guess)',
      '    if not (1 <= guess <= 100):',
      '        continue  # ⚠️ 越界防呆',
      '    if guess == target: correct = True',
      '    elif guess < target: print("太小")',
      '    else: print("太大")',
    ];

    function updateRangeBar() {
      rangeTxt.textContent = `${low} ~ ${high}`;
      triesEl.textContent = String(tries);
      barFill.style.left = `${((low - 1) / 100) * 100}%`;
      barFill.style.width = `${Math.max(2, ((high - low + 1) / 100) * 100)}%`;
    }

    function submit() {
      const raw = input.value.trim();
      input.value = '';
      if (!raw || !/^\d+$/.test(raw)) {
        renderCodeLines(codeEl, lines, { 4: 'is-warn', 5: 'is-warn' });
        logEl.textContent = `⚠️ 輸入 "${raw || '(空)'}" 不是純數字！觸發第 5 行 continue 立即重來（不計猜測次數）。`;
        return;
      }
      const g = Number(raw);
      if (g < 1 || g > 100) {
        renderCodeLines(codeEl, lines, { 7: 'is-warn', 8: 'is-warn' });
        logEl.textContent = `⚠️ ${g} 超出 1–100 範圍！觸發第 8 行 continue 立即重來。`;
        return;
      }
      tries++;
      if (g === target) {
        low = target; high = target;
        renderCodeLines(codeEl, lines, { 9: 'is-hit' });
        logEl.textContent = `🎉 恭喜答對！秘密數字就是 ${target}，總共只猜了 ${tries} 次！`;
      } else if (g < target) {
        if (g >= low) low = g + 1;
        renderCodeLines(codeEl, lines, { 10: 'is-active' });
        logEl.textContent = `👉 ${g} 太小了，請猜大一點！（縮小區間至 ${low} ~ ${high}）`;
      } else {
        if (g <= high) high = g - 1;
        renderCodeLines(codeEl, lines, { 11: 'is-active' });
        logEl.textContent = `👉 ${g} 太大了，請猜小一點！（縮小區間至 ${low} ~ ${high}）`;
      }
      updateRangeBar();
    }

    function newGame() {
      target = Math.floor(Math.random() * 100) + 1;
      low = 1; high = 100; tries = 0;
      renderCodeLines(codeEl, lines, { 1: 'is-active' });
      logEl.textContent = '🎲 已開啟新局（秘密數字 1–100），試試故意輸入 abc、150 或用二分法 50 開始猜！';
      updateRangeBar();
    }

    document.getElementById('guessSubmitBtn').addEventListener('click', submit);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') submit();
    });
    document.getElementById('guessNewBtn').addEventListener('click', newGame);
    newGame();
  })();

  /* ========================================================================
     SLIDE 18: Real Browser Python Sandbox (Lazy Pyodide WebAssembly)
     ======================================================================== */
  (function initPyodideSandbox() {
    const editor = document.getElementById('pyEditor');
    const output = document.getElementById('pyOutput');
    const status = document.getElementById('pyStatus');
    const runBtn = document.getElementById('pyRunBtn');
    const tplBtns = document.querySelectorAll('#pyTemplates [data-pytpl]');
    let pyodide = null;

    const templates = {
      grade: `# 試著修改 score 數值或調換條件順序！\nscore = 88\nif score >= 90:\n    print("等級 A：極優！")\nelif score >= 80:\n    print("等級 B：表現良好！")\nelif score >= 60:\n    print("等級 C：及格")\nelse:\n    print("需加強")`,
      range: `# 計算 2 到 100 的所有偶數總和\nevens = list(range(2, 101, 2))\nprint("前 5 個偶數:", evens[:5])\nprint("總共有", len(evens), "個偶數")\nprint("總和 =", sum(evens))`,
      prime: `# 使用 Python 獨門 for ... else 找出 2~30 所有質數\nprimes = []\nfor v in range(2, 31):\n    for i in range(2, int(v ** 0.5) + 1):\n        if v % i == 0:\n            break\n    else:\n        primes.append(v)\nprint("質數清單:", primes)\nprint("共找到", len(primes), "個質數")`,
      han: `# 韓信點兵：找出前 3 個符合條件的兵數\nfound = []\nfor n in range(1, 400):\n    if n % 3 == 2 and n % 5 == 3 and n % 7 == 2:\n        found.append(n)\n        if len(found) == 3:\n            break\nprint("前 3 組解:", found)`,
    };

    editor.value = templates.grade;
    tplBtns.forEach((b) => {
      b.addEventListener('click', () => {
        tplBtns.forEach((x) => x.classList.toggle('is-active', x === b));
        editor.value = templates[b.dataset.pytpl];
      });
    });

    function loadPyodideScript() {
      return new Promise((resolve, reject) => {
        if (window.loadPyodide) return resolve();
        const s = document.createElement('script');
        s.src = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js';
        s.onload = resolve;
        s.onerror = () => reject(new Error('無法連線 CDN 載入 Pyodide（請確認網路連線）'));
        document.head.appendChild(s);
      });
    }

    runBtn.addEventListener('click', async () => {
      runBtn.disabled = true;
      try {
        if (!pyodide) {
          status.textContent = '載入 CPython 中...';
          output.textContent = '⏳ 首次啟動 Pyodide WebAssembly（約 3–5 秒）...';
          await loadPyodideScript();
          pyodide = await window.loadPyodide();
          status.textContent = 'CPython 已就緒 ✅';
          status.className = 'pill is-true';
        }
        const buf = [];
        pyodide.setStdout({ batched: (msg) => buf.push(msg) });
        pyodide.setStderr({ batched: (msg) => buf.push('[stderr] ' + msg) });
        await pyodide.runPythonAsync(editor.value);
        output.textContent = buf.length ? buf.join('\n') : '（程式執行完成，無標準輸出）';
      } catch (err) {
        output.textContent = '❌ Python 執行錯誤：\n' + err.message;
      } finally {
        runBtn.disabled = false;
      }
    });
  })();

  /* ========================================================================
     SLIDE 19: Mock IDE Breakpoint Debugger
     ======================================================================== */
  (function initDebugger() {
    const codeLines = [
      'total = 0',
      'for i in range(1, 6):',
      '    if i % 2 == 1:',
      '        total += i',
      'print("奇數總和:", total)',
    ];
    const bps = new Set([4]);
    let trace = [], ptr = -1;
    const codeEl = document.getElementById('dbgCode');
    const lineEl = document.getElementById('dbgLine');
    const iEl = document.getElementById('dbgI');
    const totEl = document.getElementById('dbgTotal');
    const logEl = document.getElementById('dbgLog');

    function buildTrace() {
      trace = [];
      let total = 0;
      trace.push({ line: 1, i: '—', total, msg: '初始化 total = 0' });
      for (let i = 1; i <= 5; i++) {
        trace.push({ line: 2, i, total, msg: `進入迴圈 i = ${i}` });
        trace.push({ line: 3, i, total, msg: `檢查 ${i} % 2 == 1 (${i % 2 === 1 ? 'True' : 'False'})` });
        if (i % 2 === 1) {
          total += i;
          trace.push({ line: 4, i, total, msg: `累加 total += ${i} ➔ total = ${total}` });
        }
      }
      trace.push({ line: 5, i: 5, total, msg: `迴圈結束，印出 奇數總和: ${total}` });
    }

    function render() {
      codeEl.replaceChildren();
      const cur = ptr >= 0 && ptr < trace.length ? trace[ptr] : null;
      codeLines.forEach((txt, idx) => {
        const ln = idx + 1;
        const row = document.createElement('div');
        row.className = 'code-line' + (cur && cur.line === ln ? ' is-active' : '');
        const dot = document.createElement('span');
        dot.className = 'bp-gutter' + (bps.has(ln) ? ' has-bp' : '');
        dot.title = '點擊切換中斷點';
        dot.addEventListener('click', () => {
          if (bps.has(ln)) bps.delete(ln);
          else bps.add(ln);
          render();
        });
        const num = document.createElement('span');
        num.className = 'code-ln';
        num.textContent = String(ln);
        const code = document.createElement('span');
        code.textContent = txt;
        row.append(dot, num, code);
        codeEl.appendChild(row);
      });
      lineEl.textContent = cur ? `Line ${cur.line}` : '—';
      iEl.textContent = cur ? String(cur.i) : '—';
      totEl.textContent = cur ? String(cur.total) : '0';
    }

    document.getElementById('dbgRunBtn').addEventListener('click', () => {
      if (ptr < 0 || ptr >= trace.length - 1) {
        buildTrace();
        ptr = 0;
      } else {
        ptr++;
      }
      while (ptr < trace.length - 1 && !bps.has(trace[ptr].line)) {
        ptr++;
      }
      const cur = trace[ptr];
      logEl.textContent = bps.has(cur.line)
        ? `🔴 在第 ${cur.line} 行中斷點暫停！目前狀態：${cur.msg}`
        : `✅ 程式執行完畢：${cur.msg}`;
      render();
    });

    document.getElementById('dbgNextBtn').addEventListener('click', () => {
      if (ptr < 0) buildTrace();
      if (ptr < trace.length - 1) {
        ptr++;
        logEl.textContent = `⤵️ Step Over ➔ Line ${trace[ptr].line}：${trace[ptr].msg}`;
        render();
      }
    });

    document.getElementById('dbgResetBtn').addEventListener('click', () => {
      ptr = -1;
      logEl.textContent = '已停止偵錯。點擊任一行圓圈可自由增減中斷點 🔴。';
      render();
    });
    buildTrace();
    render();
  })();

  /* ========================================================================
     SLIDES 20–22: All 13 Real CCQs Interactive Engine (with QR Codes!)
     ======================================================================== */
  (function initCCQDecks() {
    const ALL_CCQS = [
      {
        id: 1, multi: false, ans: ['A'],
        q: '下列程式執行後，何者正確？',
        code: 'g = 98\nif g > 90:\n   print("Class A", end=" ")\nprint("Good job", end=" ")\nelif (g > 80):\n   print("Class B", end=" ")',
        opts: [
          ['A', '因為內縮與語法結構問題，會引發語法錯誤。'],
          ['B', '當 g 改為 70 時，會印出 Class A Good Job。'],
          ['C', '當 g 為 98 時，印出 Class B。'],
          ['D', '當 g 為 98 時，印出 Good job Class B。'],
        ],
        exp: '在 if 與 elif 之間插入了未縮排的 print("Good job")，直譯器判定 if 結構已結束，後續 elif 找不到對應的 if 而拋出 SyntaxError。',
      },
      {
        id: 2, multi: true, ans: ['A', 'D'],
        q: '針對以下程式，哪兩個選項正確？（複選 2 項）',
        code: 'if g >= 60:\n    print("pass", end="; ")\n    print("good", end="; ")\nelif g >= 50:\n    print("almost pass", end="; ")\n    if (g >= 90):\n        print("excellent", end="; ")\nelse:\n    print("fail", end="; ")\n    print("not good", end="; ")\nprint("end of report")',
        opts: [
          ['A', '當 g 為 0 時，印出 fail; not good; end of report。'],
          ['B', '當 g 為 60 時，僅印出 pass; good;。'],
          ['C', '當 g 為 90 時，會印出 excellent; end of report。'],
          ['D', '當 g 為 51 時，印出 almost pass; end of report。'],
        ],
        exp: 'g=0 進入 else 並加上結尾 end of report (A 正確)；g=51 進入 elif 且內層 g>=90 不成立 (D 正確)；g=90 早在第一個 if g>=60 就被攔截，不會印 excellent。',
      },
      {
        id: 3, multi: false, ans: ['B'],
        q: '下列程式碼的輸出結果為何？',
        code: 'sum = 0\nfor i in range(1, 10):\n    sum += i\nprint(sum)',
        opts: [['A', '55'], ['B', '45'], ['C', '44'], ['D', '54']],
        exp: 'range(1, 10) 包含 1 但不含 10，產生 [1, 2, 3, 4, 5, 6, 7, 8, 9]，總和為 45。',
      },
      {
        id: 4, multi: false, ans: ['C'],
        q: '下列程式碼的輸出結果為何？',
        code: 'sum = 0\nfor i in range(2, 10, 2):\n    sum += i\nprint(sum)',
        opts: [['A', '30'], ['B', '45'], ['C', '20'], ['D', '25']],
        exp: 'range(2, 10, 2) 產生 2, 4, 6, 8（不含 10），累加結果 2 + 4 + 6 + 8 = 20。',
      },
      {
        id: 5, multi: false, ans: ['B'],
        q: '下列巢狀迴圈程式執行後的輸出為何？',
        code: 'for i in range(4):\n    for j in range(i):\n        print(str(i), end="")\n    print(end="-")',
        opts: [['A', '1-22-333-4444'], ['B', '-1-22-333-'], ['C', '1-2-3-4'], ['D', '-1-2-3-']],
        exp: 'i=0 時 range(0) 不執行僅印 "-"；i=1 印 "1-"；i=2 印 "22-"；i=3 印 "333-"，合起來為 -1-22-333-。',
      },
      {
        id: 6, multi: false, ans: ['C'],
        q: '下列程式執行後，何者正確？',
        code: 'g = 98\nif g > 90:\n   print("Class A")\nprint("Good job")\nelif (g > 80):\n   print("Class B")',
        opts: [
          ['A', '印出 Good job Class B。'],
          ['B', '第一行若改為 g=70，一樣會印出 Class A。'],
          ['C', '引發語法錯誤，無法執行。'],
          ['D', '印出 Class B。'],
        ],
        exp: 'elif 不能脫離 if 獨立存在，因中間插入無縮排的 print("Good job")，引發 SyntaxError。',
      },
      {
        id: 7, multi: true, ans: ['C', 'D'],
        q: '關於下列尋找質數的程式，哪兩個選項正確？（複選 2 項）',
        code: 'for v in range(2, 11):\n    for i in range(2, v):\n        if v % i == 0:\n            print(v, "不是質數")\n            break\n    else:\n        print(v, "是質數")',
        opts: [
          ['A', '執行輸出中會包含 11 是質數。'],
          ['B', '會因為 else 縮排不合文法而編譯錯誤。'],
          ['C', '輸出包含 7 是質數。'],
          ['D', '輸出包含 6 不是質數。'],
        ],
        exp: 'range(2, 11) 只到 10 不含 11；for-else 是合法語法，v=7 未被 break 故執行 else 印「7 是質數」，v=6 遇 i=2 觸發 break 印「6 不是質數」。',
      },
      {
        id: 8, multi: false, ans: ['B'],
        q: '下列程式執行後，sum 的值為何？',
        code: 'sum = 0\nfor i in range(1, 10, 2):\n    if i == 5:\n        break\n    sum = sum + i\nprint(sum)',
        opts: [['A', '9'], ['B', '4'], ['C', '1'], ['D', '16']],
        exp: 'range(1, 10, 2) 為 [1, 3, 5, 7, 9]。累加 1 與 3 後得 4，遇 i=5 立即 break 跳出，故結果為 4。',
      },
      {
        id: 9, multi: true, ans: ['A', 'C'],
        q: '關於在編輯器或 IDE 中設定中斷點 (breakpoint)，哪兩個選項正確？（複選 2 項）',
        code: '',
        opts: [
          ['A', '設定中斷點通常用來幫助程式碼除錯 (debug)。'],
          ['B', '中斷點可以用來在滿足特定條件時跳出迴圈。'],
          ['C', '可以暫時中斷程式執行，以便開發者觀察變數的變化。'],
          ['D', '可以優化程式底層邏輯，有效提升程式執行速度。'],
        ],
        exp: '中斷點是 IDE 除錯器的暫停觀察機制（A、C 正確），並非 Python 語法，不會跳出迴圈也不會提升效能。',
      },
      {
        id: 10, multi: false, ans: ['D'],
        q: '下列程式執行後，螢幕會印出多少個 *？',
        code: 'n = 1\nwhile True:\n    print("*")\n    n += 2\n    if n == 100:\n        break',
        opts: [['A', '50'], ['B', '100'], ['C', '0'], ['D', '無窮迴圈（無限印出）']],
        exp: 'n 從 1 開始每次加 2，永遠是奇數（1, 3, 5, ..., 99, 101），永遠不會等於 100，陷入無窮迴圈！',
      },
      {
        id: 11, multi: false, ans: ['B'],
        q: '依序輸入 100, 98, -999，下列程式印出的 sum 總和值為何？',
        code: 'sum = 0; grade = 0\nwhile (grade != -999):\n    grade = int(input("input your grade: "))\n    sum += grade\nprint(sum)',
        opts: [['A', '198'], ['B', '-801'], ['C', '-999'], ['D', '98']],
        exp: '讀到 -999 後尚未回到 while 條件檢查就先執行 sum += -999，故 100 + 98 + (-999) = -801。',
      },
      {
        id: 12, multi: false, ans: ['B'],
        q: '下列程式執行後的輸出為何？',
        code: 'x = [20, 30, 90, 90]\nfor i in x:\n    print(i, end=" ")',
        opts: [['A', '0 1 2 3'], ['B', '20 30 90 90'], ['C', '1 2 3 4'], ['D', 'False False False False']],
        exp: 'Python 的 for i in x 取出的是串列中的「元素值本身」，故印出 20 30 90 90。',
      },
      {
        id: 13, multi: true, ans: ['A', 'B', 'C'],
        q: '執行 x = random.randint(4, 50)，哪三個選項是 x 可能的值？（複選 3 項）',
        code: 'import random\nx = random.randint(4, 50)',
        opts: [['A', '4'], ['B', '10'], ['C', '50'], ['D', '100'], ['E', '0']],
        exp: 'random.randint(a, b) 回傳閉區間 [a, b]（含雙端點 4 與 50），故 4、10、50 皆為合法可能值。',
      },
    ];

    const scoreState = {};
    const revealedState = {};

    function mountDeck(containerId, items, showScore) {
      const root = document.getElementById(containerId);
      if (!root) return;
      let activeIdx = 0;
      const selected = {};
      const hintMsg = {};

      function render() {
        root.replaceChildren();
        const item = items[activeIdx];
        const selSet = selected[item.id] || new Set();
        selected[item.id] = selSet;

        // Top CCQ switcher tabs
        const tabs = document.createElement('div');
        tabs.className = 'ccq-tabs';
        items.forEach((it, i) => {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'btn' + (i === activeIdx ? ' is-active' : '');
          const mark = scoreState[it.id] === true ? ' ✅' : scoreState[it.id] === false ? ' ❌' : '';
          b.textContent = `CCQ ${it.id}${mark}`;
          b.addEventListener('click', () => {
            activeIdx = i;
            render();
          });
          tabs.appendChild(b);
        });
        if (showScore) {
          const okCount = Object.values(scoreState).filter((v) => v === true).length;
          const badge = document.createElement('span');
          badge.className = 'pill is-gold';
          badge.style.marginLeft = 'auto';
          badge.textContent = `全章答對進度：${okCount} / 13`;
          tabs.appendChild(badge);
        }
        root.appendChild(tabs);

        // Body Grid
        const grid = document.createElement('div');
        grid.className = 'grid-55';
        const left = document.createElement('div');
        left.className = 'card';
        const qH = document.createElement('h3');
        qH.textContent = `CCQ ${item.id}：${item.q}`;
        left.appendChild(qH);
        if (item.code) {
          const cb = document.createElement('div');
          cb.className = 'code-box';
          renderCodeLines(cb, item.code.split('\n'));
          left.appendChild(cb);
        }

        // QR Code & nickedupocket footer row
        const qrRow = document.createElement('div');
        qrRow.style.display = 'flex';
        qrRow.style.alignItems = 'center';
        qrRow.style.gap = '12px';
        qrRow.style.marginTop = 'auto';
        const qrLink = document.createElement('a');
        qrLink.href = `https://nlhsueh.github.io/nickedupocket/#/student/python-ch03-ccq${item.id}`;
        qrLink.target = '_blank';
        qrLink.rel = 'noopener';
        const img = document.createElement('img');
        img.className = 'ccq-qr';
        img.src = `../../img/ch03/python-ch03-ccq${item.id}.png`;
        img.alt = `CCQ ${item.id} QR Code`;
        qrLink.appendChild(img);
        const qrMeta = document.createElement('div');
        qrMeta.style.fontSize = '13px';
        qrMeta.style.color = '#475569';
        const linkA = document.createElement('a');
        linkA.href = qrLink.href;
        linkA.target = '_blank';
        linkA.rel = 'noopener';
        linkA.style.fontWeight = '700';
        linkA.style.color = '#0284c7';
        linkA.textContent = `📱 開啟 nickedupocket 課堂互動 (CCQ ${item.id})`;
        const tip = document.createElement('div');
        tip.style.marginTop = '4px';
        tip.textContent = item.multi
          ? '本題為複選題，請點選多個選項後按「檢查答案」。'
          : '本題為單選題，點擊選項後按「檢查答案」確認觀念！';
        qrMeta.append(linkA, tip);
        qrRow.append(qrLink, qrMeta);
        left.appendChild(qrRow);

        const right = document.createElement('div');
        right.className = 'card is-gold';
        const optWrap = document.createElement('div');
        optWrap.style.display = 'flex';
        optWrap.style.flexDirection = 'column';
        optWrap.style.gap = '8px';

        const isCorrect = scoreState[item.id] === true;
        const isWrong = scoreState[item.id] === false;
        const isRevealed = Boolean(revealedState[item.id]);
        const isLocked = isCorrect || isRevealed;

        item.opts.forEach(([key, txt]) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          let cls = 'quiz-opt';
          if (isRevealed) {
            if (item.ans.includes(key)) cls += ' is-correct';
            else if (selSet.has(key)) cls += ' is-wrong';
          } else if (isWrong && selSet.has(key)) {
            // Wrong attempt: mark ONLY user's chosen option(s) red — never spoil the right answer!
            cls += ' is-wrong';
          } else if (selSet.has(key)) {
            cls += ' is-selected';
          }
          btn.className = cls;
          const badge = document.createElement('span');
          badge.className = 'pill';
          badge.textContent = key;
          const span = document.createElement('span');
          span.textContent = txt;
          btn.append(badge, span);
          btn.addEventListener('click', () => {
            if (isLocked) return;
            // Clear previous wrong highlight when user retries
            if (scoreState[item.id] === false) {
              delete scoreState[item.id];
              delete hintMsg[item.id];
            }
            if (item.multi) {
              if (selSet.has(key)) selSet.delete(key);
              else selSet.add(key);
            } else {
              selSet.clear();
              selSet.add(key);
            }
            render();
          });
          optWrap.appendChild(btn);
        });
        right.appendChild(optWrap);

        const actRow = document.createElement('div');
        actRow.className = 'toolbar';
        actRow.style.marginTop = '4px';
        const checkBtn = document.createElement('button');
        checkBtn.type = 'button';
        checkBtn.className = 'btn is-primary';
        checkBtn.textContent = isCorrect ? '✅ 已答對' : isRevealed ? '已顯示解答' : '✅ 檢查答案';
        checkBtn.disabled = isLocked;
        checkBtn.addEventListener('click', () => {
          if (selSet.size === 0) {
            hintMsg[item.id] = '請先選擇選項，再按「檢查答案」喔！';
            render();
            return;
          }
          const chosen = Array.from(selSet).sort().join(',');
          const truth = [...item.ans].sort().join(',');
          if (chosen === truth) {
            scoreState[item.id] = true;
            revealedState[item.id] = true;
            delete hintMsg[item.id];
          } else {
            scoreState[item.id] = false;
            hintMsg[item.id] = item.multi
              ? '❌ 這個組合還不完全正確喔！請再思考一下，重新調整選項後再檢查（或點「👀 顯示解答」）。'
              : '❌ 還差一點喔！先別急，請再想一下、改選其他選項試試看（若卡住了可點「👀 顯示解答」）。';
          }
          render();
        });
        actRow.appendChild(checkBtn);

        // Only offer explicit Reveal button AFTER a wrong attempt (never auto-spoil!)
        if (isWrong && !isRevealed) {
          const revealBtn = document.createElement('button');
          revealBtn.type = 'button';
          revealBtn.className = 'btn is-gold';
          revealBtn.textContent = '👀 顯示解答';
          revealBtn.addEventListener('click', () => {
            revealedState[item.id] = true;
            render();
          });
          actRow.appendChild(revealBtn);
        }

        const retryBtn = document.createElement('button');
        retryBtn.type = 'button';
        retryBtn.className = 'btn';
        retryBtn.textContent = '↺ 重做本題';
        retryBtn.addEventListener('click', () => {
          delete scoreState[item.id];
          delete revealedState[item.id];
          delete hintMsg[item.id];
          selSet.clear();
          render();
        });
        actRow.appendChild(retryBtn);
        right.appendChild(actRow);

        if (isRevealed) {
          const fb = document.createElement('div');
          fb.className = 'callout ' + (isCorrect ? '' : 'is-warn');
          fb.textContent = `${isCorrect ? '🎉 答對了！' : '💡 解答與觀念解析：'}正確答案為 ${item.ans.join('、')}。${item.exp}`;
          right.appendChild(fb);
        } else if (hintMsg[item.id]) {
          const fb = document.createElement('div');
          fb.className = 'callout is-danger';
          fb.textContent = hintMsg[item.id];
          right.appendChild(fb);
        }

        grid.append(left, right);
        root.appendChild(grid);
      }
      render();
    }

    mountDeck('ccqDeck1', ALL_CCQS.slice(0, 5), false);
    mountDeck('ccqDeck2', ALL_CCQS.slice(5, 9), false);
    mountDeck('ccqDeck3', ALL_CCQS.slice(9, 13), true);
  })();
})();
