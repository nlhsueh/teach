/* DS (Data Structures in C) · Interactive LMS Data (Multi-Unit & Frameless Labs) */
(function () {
  /* =========================================================================
   * Frameless Native Interactive Lab Renderers (Zero iframe / Zero inner box)
   * ========================================================================= */

  function renderSortSearchLab(mountEl, onDone) {
    mountEl.innerHTML = `
      <div class="lab-section">
        <div class="lab-head">
          <h2>🧪 選擇排序 / 二元搜尋自訂輸入互動實驗室</h2>
          <p>切換演算法並自訂輸入陣列，點擊「▶ 下一步」或「⏯ 自動播放」逐步觀察比較與交換過程。</p>
        </div>
        <div class="lab-controls">
          <button type="button" class="btn primary" data-ss-mode="sel">📊 選擇排序</button>
          <button type="button" class="btn" data-ss-mode="bin">🔍 二元搜尋</button>
          <label>陣列：</label>
          <input type="text" class="lab-input" data-ss-arr value="29, 10, 14, 37, 13, 22, 5" style="width:220px;">
          <label data-ss-tlbl style="display:none;">目標值：</label>
          <input type="number" class="lab-input" data-ss-target value="22" style="width:80px;display:none;">
          <button type="button" class="btn" data-ss-load>載入</button>
          <button type="button" class="btn primary" data-ss-step>▶ 下一步</button>
          <button type="button" class="btn" data-ss-auto>⏯ 自動播放</button>
          <button type="button" class="btn" data-ss-reset>↺ 重設</button>
        </div>
        <div class="lab-bars" data-ss-bars></div>
        <div class="lab-status" data-ss-status>請點擊「▶ 下一步」開始觀察演算法追蹤。</div>
      </div>
    `;

    let mode = 'sel', steps = [], idx = 0, timer = null;
    const arrIn = mountEl.querySelector('[data-ss-arr]');
    const targetLbl = mountEl.querySelector('[data-ss-tlbl]');
    const targetIn = mountEl.querySelector('[data-ss-target]');
    const barsEl = mountEl.querySelector('[data-ss-bars]');
    const statusEl = mountEl.querySelector('[data-ss-status]');
    const btnSel = mountEl.querySelector('[data-ss-mode="sel"]');
    const btnBin = mountEl.querySelector('[data-ss-mode="bin"]');

    function stopAuto() { if (timer) { clearInterval(timer); timer = null; } }
    function parseArr() {
      const nums = arrIn.value.split(',').map((s) => Number(s.trim())).filter((n) => !Number.isNaN(n));
      return nums.length >= 2 ? nums.slice(0, 12) : [29, 10, 14, 37, 13];
    }
    function buildSteps() {
      const a = parseArr(), res = [];
      if (mode === 'sel') {
        res.push({ arr: a.slice(), sorted: 0, active: -1, min: -1, msg: `初始陣列 [${a.join(', ')}]，共 ${a.length} 個元素。` });
        let cmp = 0;
        for (let i = 0; i < a.length - 1; i++) {
          let m = i;
          for (let j = i + 1; j < a.length; j++) {
            cmp++;
            if (a[j] < a[m]) m = j;
            res.push({ arr: a.slice(), sorted: i, active: j, min: m, msg: `回合 i=${i}，比較 #${cmp}：a[${j}]=${a[j]} vs 當前最小 a[${m}]=${a[m]}` });
          }
          [a[i], a[m]] = [a[m], a[i]];
          res.push({ arr: a.slice(), sorted: i + 1, active: -1, min: -1, msg: `✅ 交換 a[${i}] 與 a[${m}]，前 ${i + 1} 個元素已排定！` });
        }
        res.push({ arr: a.slice(), sorted: a.length, active: -1, min: -1, msg: `🎉 排序完成！總比較次數 = ${cmp} = n(n-1)/2。` });
      } else {
        a.sort((x, y) => x - y);
        const target = Number(targetIn.value);
        let l = 0, r = a.length - 1, cmp = 0;
        res.push({ arr: a.slice(), l, r, mid: -1, found: -1, msg: `自動排序後 [${a.join(', ')}]，搜尋目標 target = ${target}` });
        while (l <= r) {
          const mid = Math.floor((l + r) / 2);
          cmp++;
          if (a[mid] === target) {
            res.push({ arr: a.slice(), l, r, mid, found: mid, msg: `🎉 第 ${cmp} 次比對命中！a[${mid}] == ${target}` });
            return res;
          }
          if (a[mid] < target) {
            res.push({ arr: a.slice(), l, r, mid, found: -1, msg: `第 ${cmp} 次比對：a[${mid}]=${a[mid]} < ${target} ➔ 淘汰左半部` });
            l = mid + 1;
          } else {
            res.push({ arr: a.slice(), l, r, mid, found: -1, msg: `第 ${cmp} 次比對：a[${mid}]=${a[mid]} > ${target} ➔ 淘汰右半部` });
            r = mid - 1;
          }
        }
        res.push({ arr: a.slice(), l: 1, r: 0, mid: -1, found: -1, msg: `❌ 共比對 ${cmp} 次，區間已空，目標 ${target} 不在陣列中。` });
      }
      return res;
    }
    function render() {
      if (!mountEl.isConnected) { stopAuto(); return; }
      const st = steps[idx];
      const maxV = Math.max(...st.arr.map(Math.abs), 1);
      barsEl.innerHTML = st.arr.map((v, i) => {
        let cls = 'lab-bar';
        if (mode === 'sel') {
          if (i < st.sorted) cls += ' sorted';
          else if (i === st.min) cls += ' min';
          else if (i === st.active) cls += ' active';
        } else {
          if (i === st.found) cls += ' sorted';
          else if (i === st.mid) cls += ' active';
          else if (i < st.l || i > st.r) cls += ' dim';
        }
        const h = Math.max(36, Math.round((Math.abs(v) / maxV) * 140));
        return `<div class="lab-bar-wrap"><div class="${cls}" style="height:${h}px">${v}</div><span style="font-size:12px;color:var(--subtle);font-family:monospace;">[${i}]</span></div>`;
      }).join('');
      statusEl.textContent = `[步驟 ${idx}/${steps.length - 1}] ${st.msg}`;
      if (idx >= 2 && typeof onDone === 'function') onDone();
    }
    function reload() { stopAuto(); steps = buildSteps(); idx = 0; render(); }

    btnSel.onclick = () => {
      mode = 'sel'; btnSel.classList.add('primary'); btnBin.classList.remove('primary');
      targetLbl.style.display = 'none'; targetIn.style.display = 'none'; reload();
    };
    btnBin.onclick = () => {
      mode = 'bin'; btnBin.classList.add('primary'); btnSel.classList.remove('primary');
      targetLbl.style.display = ''; targetIn.style.display = ''; reload();
    };
    mountEl.querySelector('[data-ss-load]').onclick = reload;
    mountEl.querySelector('[data-ss-reset]').onclick = reload;
    mountEl.querySelector('[data-ss-step]').onclick = () => { if (idx < steps.length - 1) { idx++; render(); } };
    mountEl.querySelector('[data-ss-auto]').onclick = () => {
      if (timer) { stopAuto(); return; }
      timer = setInterval(() => {
        if (!mountEl.isConnected) { stopAuto(); return; }
        if (idx < steps.length - 1) { idx++; render(); } else { stopAuto(); }
      }, 650);
    };
    reload();
  }

  function renderBigOLab(mountEl, onDone) {
    mountEl.innerHTML = `
      <div class="lab-section">
        <div class="lab-head">
          <h2>📈 Big-O 成長率互動實驗室（對數尺度視覺化）</h2>
          <p>拖動滑桿調整輸入規模 <code>n</code>，直觀比較 <code>O(1)</code>、<code>O(log₂ n)</code>、<code>O(n)</code>、<code>O(n log₂ n)</code>、<code>O(n²)</code> 與 <code>O(2ⁿ)</code> 的步數差距。</p>
        </div>
        <div class="lab-controls">
          <label>輸入規模 n = <span data-bo-val style="color:var(--accent);font-size:1.25rem;font-family:monospace;">16</span></label>
          <input type="range" data-bo-slider min="2" max="32" value="16" style="width:280px;accent-color:var(--accent);">
        </div>
        <div class="lab-stage-box" data-bo-chart></div>
      </div>
    `;
    const valEl = mountEl.querySelector('[data-bo-val]');
    const chartEl = mountEl.querySelector('[data-bo-chart]');
    const slider = mountEl.querySelector('[data-bo-slider]');

    function draw(n) {
      valEl.textContent = n;
      const list = [
        { name: 'O(1)', v: 1, c: '#10b981' },
        { name: 'O(log₂ n)', v: Math.round(Math.log2(n) * 10) / 10, c: '#0284c7' },
        { name: 'O(n)', v: n, c: '#4f46e5' },
        { name: 'O(n log₂ n)', v: Math.round(n * Math.log2(n)), c: '#7c3aed' },
        { name: 'O(n²)', v: n * n, c: '#f59e0b' },
        { name: 'O(2ⁿ)', v: Math.pow(2, n), c: '#dc2626' }
      ];
      const maxLog = Math.log10(Math.max(10, Math.pow(2, n)));
      chartEl.innerHTML = list.map((it) => {
        const pct = Math.max(4, Math.min(100, Math.round((Math.log10(Math.max(1, it.v)) / maxLog) * 100)));
        return `<div class="lab-bigo-row"><strong>${it.name}</strong><div style="background:var(--border);border-radius:999px;height:18px;overflow:hidden;"><div style="width:${pct}%;height:100%;background:${it.c};transition:width 0.18s ease;"></div></div><span style="text-align:right;font-family:monospace;font-weight:700;color:${it.c};">${it.v.toLocaleString()}</span></div>`;
      }).join('');
    }
    slider.oninput = (e) => {
      draw(Number(e.target.value));
      if (typeof onDone === 'function') onDone();
    };
    draw(16);
  }

  function renderFastTransposeLab(mountEl, onDone) {
    mountEl.innerHTML = `
      <div class="lab-section">
        <div class="lab-head">
          <h2>🔄 6×6 稀疏矩陣快速轉置互動實驗室（Horowitz &amp; Sahni 範例）</h2>
          <p>逐步觀察 Pass 1 統計各欄非零項數 <code>rowTerms[]</code>、Pass 2 前綴和計算 <code>startingPos[]</code>，以及 Pass 3 單次掃描 <code>O(cols + terms)</code> 直接定位寫入。</p>
        </div>
        <div class="lab-controls">
          <button type="button" class="btn primary" data-ft-step>▶ 下一步</button>
          <button type="button" class="btn" data-ft-auto>⏯ 自動播放</button>
          <button type="button" class="btn" data-ft-reset>↺ 重設</button>
        </div>
        <div class="lab-grid-2">
          <div class="lab-stage-box">
            <div style="font-weight:800;color:var(--accent);margin-bottom:8px;">📥 原三元組 a[1..8] (6×6)</div>
            <div data-ft-a></div>
          </div>
          <div class="lab-stage-box">
            <div style="font-weight:800;color:#15803d;margin-bottom:8px;">📤 轉置三元組 b[1..8]</div>
            <div data-ft-b></div>
          </div>
        </div>
        <div class="lab-stage-box" data-ft-aux></div>
        <div class="lab-status" data-ft-msg>點擊「▶ 下一步」觀看 Pass 1、Pass 2 與 Pass 3。</div>
      </div>
    `;

    const src = [
      { r: 0, c: 0, v: 15 }, { r: 0, c: 3, v: 22 }, { r: 0, c: 5, v: -15 },
      { r: 1, c: 1, v: 11 }, { r: 1, c: 2, v: 3 }, { r: 2, c: 3, v: -6 },
      { r: 4, c: 0, v: 91 }, { r: 5, c: 2, v: 28 }
    ];
    let fSteps = [], fIdx = 0, timer = null;
    const aEl = mountEl.querySelector('[data-ft-a]');
    const bEl = mountEl.querySelector('[data-ft-b]');
    const auxEl = mountEl.querySelector('[data-ft-aux]');
    const msgEl = mountEl.querySelector('[data-ft-msg]');

    function stopAuto() { if (timer) { clearInterval(timer); timer = null; } }
    function initFT() {
      stopAuto();
      const rt = [0, 0, 0, 0, 0, 0], sp = [1, 0, 0, 0, 0, 0], b = new Array(8).fill(null);
      fSteps = [{ rt: [...rt], sp: Array(6).fill('?'), b: [...b], ai: -1, bi: -1, msg: 'Horowitz & Sahni 6×6 稀疏矩陣（8 個非零項），準備開始 Pass 1。' }];
      src.forEach((x, i) => {
        rt[x.c]++;
        fSteps.push({ rt: [...rt], sp: Array(6).fill('?'), b: [...b], ai: i, bi: -1, msg: `Pass 1：a[${i + 1}] col=${x.c} ➔ rowTerms[${x.c}]++ = ${rt[x.c]}` });
      });
      for (let c = 1; c < 6; c++) sp[c] = sp[c - 1] + rt[c - 1];
      fSteps.push({ rt: [...rt], sp: [...sp], b: [...b], ai: -1, bi: -1, msg: `Pass 2：前綴和 startingPos = [${sp.join(', ')}]` });
      const curSp = [...sp];
      src.forEach((x, i) => {
        const p = curSp[x.c]++;
        b[p - 1] = { r: x.c, c: x.r, v: x.v };
        fSteps.push({ rt: [...rt], sp: [...curSp], b: [...b], ai: i, bi: p - 1, msg: `Pass 3：a[${i + 1}] ➔ b[${p}] = (${x.c}, ${x.r}, ${x.v})` });
      });
      fIdx = 0;
      renderFT();
    }
    function renderFT() {
      if (!mountEl.isConnected) { stopAuto(); return; }
      const st = fSteps[fIdx];
      aEl.innerHTML = src.map((x, i) =>
        `<div style="padding:4px 8px;margin:3px 0;border-radius:6px;${i === st.ai ? 'background:rgba(245,158,11,0.22);font-weight:700;' : ''}">a[${i + 1}]: (${x.r}, ${x.c}, ${x.v})</div>`
      ).join('');
      bEl.innerHTML = st.b.map((x, i) =>
        `<div style="padding:4px 8px;margin:3px 0;border-radius:6px;${i === st.bi ? 'background:rgba(16,185,129,0.22);font-weight:700;' : ''}">b[${i + 1}]: ${x ? `(${x.r}, ${x.c}, ${x.v})` : '—'}</div>`
      ).join('');
      auxEl.innerHTML = `<strong>rowTerms[0..5]:</strong> [${st.rt.join(', ')}] &nbsp;&nbsp;|&nbsp;&nbsp; <strong>startingPos[0..5]:</strong> [${st.sp.join(', ')}]`;
      msgEl.textContent = `[步驟 ${fIdx}/${fSteps.length - 1}] ${st.msg}`;
      if (fIdx >= 2 && typeof onDone === 'function') onDone();
    }
    mountEl.querySelector('[data-ft-step]').onclick = () => { if (fIdx < fSteps.length - 1) { fIdx++; renderFT(); } };
    mountEl.querySelector('[data-ft-reset]').onclick = () => { stopAuto(); fIdx = 0; renderFT(); };
    mountEl.querySelector('[data-ft-auto]').onclick = () => {
      if (timer) { stopAuto(); return; }
      timer = setInterval(() => {
        if (!mountEl.isConnected) { stopAuto(); return; }
        if (fIdx < fSteps.length - 1) { fIdx++; renderFT(); } else { stopAuto(); }
      }, 650);
    };
    initFT();
  }

  function renderKMPLab(mountEl, onDone) {
    mountEl.innerHTML = `
      <div class="lab-section">
        <div class="lab-head">
          <h2>🔍 KMP 失敗函數 (failure[]) 與自訂字串步進配對實驗室</h2>
          <p>自由輸入主字串 <code>Text</code> 與模式字串 <code>Pat</code>，觀察 <code>failure[]</code> 計算結果以及主字串指標 <code>i</code> 絕不回退的線性配對流程。</p>
        </div>
        <div class="lab-controls">
          <label>主字串 Text：</label>
          <input type="text" class="lab-input" data-kmp-text value="ababcabcacbab" style="width:220px;">
          <label>模式 Pat：</label>
          <input type="text" class="lab-input" data-kmp-pat value="abcac" style="width:140px;">
          <button type="button" class="btn primary" data-kmp-load>計算 failure[]</button>
          <button type="button" class="btn primary" data-kmp-step>▶ 下一步</button>
          <button type="button" class="btn" data-kmp-auto>⏯ 自動播放</button>
          <button type="button" class="btn" data-kmp-reset>↺ 重設</button>
        </div>
        <div data-kmp-table style="overflow-x:auto;"></div>
        <div class="lab-stage-box" data-kmp-stage style="font-size:1.2rem;line-height:1.95;"></div>
        <div class="lab-status" data-kmp-msg>請點擊「▶ 下一步」觀察 KMP 如何在不倒退主字串指標 i 的情況下完成配對。</div>
      </div>
    `;

    let kSteps = [], kIdx = 0, curText = '', curPat = '', timer = null;
    const textIn = mountEl.querySelector('[data-kmp-text]');
    const patIn = mountEl.querySelector('[data-kmp-pat]');
    const tableEl = mountEl.querySelector('[data-kmp-table]');
    const stageEl = mountEl.querySelector('[data-kmp-stage]');
    const msgEl = mountEl.querySelector('[data-kmp-msg]');

    function stopAuto() { if (timer) { clearInterval(timer); timer = null; } }
    function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
    function computeFailure(pat) {
      const f = new Array(pat.length).fill(-1);
      for (let j = 1; j < pat.length; j++) {
        let i = f[j - 1];
        while (pat[j] !== pat[i + 1] && i >= 0) i = f[i];
        f[j] = (pat[j] === pat[i + 1]) ? i + 1 : -1;
      }
      return f;
    }
    function initKMP() {
      stopAuto();
      curText = textIn.value || 'ababcabcacbab';
      curPat = patIn.value || 'abcac';
      const f = computeFailure(curPat);
      tableEl.innerHTML =
        `<table class="lab-table"><tr><th>j</th>${curPat.split('').map((_, i) => `<th>${i}</th>`).join('')}</tr>` +
        `<tr><td><strong>pat[j]</strong></td>${curPat.split('').map((c) => `<td>${esc(c)}</td>`).join('')}</tr>` +
        `<tr><td><strong>failure[j]</strong></td>${f.map((v) => `<td><strong>${v}</strong></td>`).join('')}</tr></table>`;
      kSteps = [{ i: 0, j: 0, ok: null, msg: `failure[] = [${f.join(', ')}]，從 i=0, j=0 開始比對。` }];
      let i = 0, j = 0;
      while (i < curText.length && j < curPat.length) {
        if (curText[i] === curPat[j]) {
          kSteps.push({ i, j, ok: true, msg: `✅ text[${i}]=='${curText[i]}' 符合 pat[${j}] ➔ i=${i + 1}, j=${j + 1}` });
          i++; j++;
        } else if (j === 0) {
          kSteps.push({ i, j, ok: false, msg: `❌ 失配且 j=0 ➔ i 前進至 ${i + 1}` });
          i++;
        } else {
          const nj = f[j - 1] + 1;
          kSteps.push({ i, j, ok: false, msg: `⚡ 失配！i=${i} 不回退，j 跳至 failure[${j - 1}]+1 = ${nj}` });
          j = nj;
        }
      }
      if (j === curPat.length) kSteps.push({ i: i - 1, j: j - 1, ok: 'done', start: i - curPat.length, msg: `🎉 配對成功！起始索引 = ${i - curPat.length}` });
      else kSteps.push({ i: curText.length - 1, j: 0, ok: 'miss', msg: '❌ 掃描結束，主字串中不存在此模式。' });
      kIdx = 0;
      renderKMP();
    }
    function renderKMP() {
      if (!mountEl.isConnected) { stopAuto(); return; }
      const st = kSteps[kIdx];
      const shift = st.ok === 'done' ? st.start : (st.i - st.j);
      const r1 = curText.split('').map((c, idx) => {
        let bg = '';
        if (st.ok === 'done' && idx >= st.start && idx < st.start + curPat.length) bg = 'background:#dcfce7;color:#14532d;font-weight:800;';
        else if (idx === st.i && st.ok !== 'miss') bg = st.ok === false ? 'background:#fee2e2;color:#991b1b;font-weight:800;' : 'background:#fef3c7;color:#0f172a;font-weight:800;';
        return `<span style="display:inline-block;width:28px;text-align:center;border-radius:4px;${bg}">${esc(c)}</span>`;
      }).join('');
      const pad = '<span style="display:inline-block;width:28px;"></span>'.repeat(Math.max(0, shift));
      const r2 = pad + curPat.split('').map((c, idx) => {
        let bg = 'border:1px solid var(--border-strong);';
        if (st.ok === 'done') bg += 'background:#dcfce7;color:#14532d;font-weight:800;';
        else if (idx === st.j && st.ok !== 'miss') bg += st.ok === false ? 'background:#fee2e2;color:#991b1b;font-weight:800;' : 'background:#e0e7ff;color:#312e81;font-weight:800;';
        return `<span style="display:inline-block;width:28px;text-align:center;border-radius:4px;${bg}">${esc(c)}</span>`;
      }).join('');
      stageEl.innerHTML = `<div>text: ${r1}</div><div>pat : ${r2}</div>`;
      msgEl.textContent = `[步驟 ${kIdx}/${kSteps.length - 1}] ${st.msg}`;
      if (kIdx >= 2 && typeof onDone === 'function') onDone();
    }

    mountEl.querySelector('[data-kmp-load]').onclick = initKMP;
    mountEl.querySelector('[data-kmp-reset]').onclick = () => { stopAuto(); kIdx = 0; renderKMP(); };
    mountEl.querySelector('[data-kmp-step]').onclick = () => { if (kIdx < kSteps.length - 1) { kIdx++; renderKMP(); } };
    mountEl.querySelector('[data-kmp-auto]').onclick = () => {
      if (timer) { stopAuto(); return; }
      timer = setInterval(() => {
        if (!mountEl.isConnected) { stopAuto(); return; }
        if (kIdx < kSteps.length - 1) { kIdx++; renderKMP(); } else { stopAuto(); }
      }, 650);
    };
    initKMP();
  }

  /* =========================================================================
   * DS Course Data (Ch 01 & Ch 02 — Multi-Unit, Multi-Subpage, External Quizzes)
   * ========================================================================= */
  const L = window.DS_LECTURES || {};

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
            title: '系統生命週期與演算法五大準則',
            pages: [
              {
                id: 'ds_1_1_slide',
                kind: 'slide',
                icon: '🎞️',
                shortLabel: '課程投影片',
                title: '1.1 系統生命週期與演算法正式定義',
                src: './Slide/html/slide01t_intro.html?range=1-3&v=20261223b',
                introHtml: '<p>從軟體開發五階段出發，掌握演算法（Algorithm）的五大正式準則：輸入、輸出、明確性、有限性與有效性。</p>'
              },
              {
                id: 'ds_1_1_lecture',
                kind: 'reading',
                icon: '📖',
                shortLabel: '重點講義',
                title: '1.1 重點講義：系統生命週期與演算法五大準則',
                bodyHtml: L.u1_1 || ''
              },
              {
                id: 'ds_1_1_ccq',
                kind: 'quiz',
                icon: '❓',
                shortLabel: '隨堂測驗',
                title: '1.1 概念核對問答 (CCQ 1)',
                questions: [
                  {
                    prompt: '依據 Horowitz & Sahni 對「演算法（Algorithm）」五大準則的正式定義，下列敘述何者正確？',
                    options: [
                      'A. 演算法必須至少接收 1 個外部輸入參數，且可以不產生任何輸出結果',
                      'B. 只要程式碼能夠通過 C 編譯器且無語法錯誤，即自動符合明確性與有限性',
                      'C. 演算法的有效性（Effectiveness）要求程式執行時間必須小於一秒鐘',
                      'D. 永遠持續運行的作業系統排程程式屬於合法程式，但違反演算法的有限性'
                    ],
                    answer: 3,
                    explanation: '作業系統核心與網頁伺服器被設計為持續回應請求而不主動終止，因此不滿足演算法的「有限性（Finiteness）」準則；演算法允許 0 個輸入，但至少需要 1 個輸出。'
                  }
                ]
              }
            ]
          },
          {
            id: 'u1-2',
            code: '1.2',
            title: '演算法設計典範與遞迴思維',
            pages: [
              {
                id: 'ds_1_2_slide',
                kind: 'slide',
                icon: '🎞️',
                shortLabel: '課程投影片',
                title: '1.2 選擇排序、二元搜尋與遞迴排列',
                src: './Slide/html/slide01t_intro.html?range=4-7&v=20261223b',
                introHtml: '<p>透過選擇排序（Selection Sort）、二元搜尋（Binary Search）與遞迴排列（Permutations），建立迴圈不變量與分治遞迴思維。</p>'
              },
              {
                id: 'ds_1_2_lecture',
                kind: 'reading',
                icon: '📖',
                shortLabel: '重點講義',
                title: '1.2 重點講義：選擇排序、二元搜尋與遞迴思維',
                bodyHtml: L.u1_2 || ''
              },
              {
                id: 'ds_1_2_video',
                kind: 'video',
                icon: '🎬',
                shortLabel: '孔老師影音',
                title: '延伸影音（臺大 孔令傑教授）：遞迴二元搜尋、階乘與排列組合',
                sourceLabel: '臺大資管 孔令傑教授《資料結構》',
                playlistUrl: 'https://www.youtube.com/playlist?list=PLMHSr8fseBzV7CHWQUXDGRPFkhKlbJjvj',
                introHtml: '<div class="callout">💡 <strong>觀影導讀</strong>：對應 Horowitz 1.2 的經典遞迴典範（二元搜尋與排列組合），透過孔教授清楚的遞迴樹推演，幫助你掌握「基本案例（Base Case）」與「問題縮減（Recursive Step）」的拆解技巧。</div>',
                videos: [
                  {
                    title: '第二講 #1：Binary Search（遞迴二元搜尋）',
                    videoId: '5JLVPrFVwdE',
                    duration: '10:08',
                    note: '對應 Horowitz 1.2：推導每次將區間砍半如何達成 O(log n) 搜尋效率。'
                  },
                  {
                    title: '第二講 #2：Factorial and Maximum（階乘與最大值遞迴）',
                    videoId: 'PDMQvcAZZ6M',
                    duration: '07:45',
                    note: '強化遞迴呼叫堆疊（Call Stack）展開與回傳的追蹤直覺。'
                  },
                  {
                    title: '第二講 #3：Combination（遞迴組合問題）',
                    videoId: 'OUUg5GAA1aQ',
                    duration: '09:37',
                    note: '對照 Horowitz 1.2 遞迴排列（Permutations），練習將大問題拆成子問題。'
                  }
                ]
              },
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
                id: 'ds_1_2_lab',
                kind: 'interactive_lab',
                icon: '🎮',
                shortLabel: '排序搜尋實驗室',
                title: '選擇排序與二元搜尋互動實驗室',
                renderLab: renderSortSearchLab
              },
              {
                id: 'ds_1_2_stl_py',
                kind: 'reading',
                icon: '🔀',
                shortLabel: 'C++ / Py 對照',
                title: '實務與刷題對照：純 C 手刻 ⇄ C++ STL ⇄ Python 標準函式庫',
                bodyHtml: [
                  '<div class="callout">🎯 <strong>為什麼要看實務對照？</strong><br>在資料結構課用 <strong>純 C 手刻</strong>是為了徹底理解底層記憶體與複雜度；但到了 <strong>CPE、LeetCode 面試或業界開發</strong>，我們會直接呼叫高度最佳化的 <strong>C++ STL</strong> 或 <strong>Python 標準函式庫</strong>。懂原理又會用工具，才是完整的資工能力！</div>',
                  '<h3>📊 Ch 01 核心演算法：三語言對照總表</h3>',
                  '<table class="stl-table">',
                  '<thead><tr><th>演算法主題</th><th>本課純 C 手刻（Horowitz）</th><th>C++ STL（面試／競賽主力）</th><th>Python 標準函式庫</th><th>標準庫複雜度</th></tr></thead>',
                  '<tbody>',
                  '<tr><td><strong>排序（Sorting）</strong></td><td>手刻 <code>selection_sort()</code>（<code>O(n²)</code>）或 <code>qsort()</code></td><td><code>std::sort(v.begin(), v.end())</code>（Introsort）</td><td><code>sorted(arr)</code> / <code>arr.sort()</code>（Timsort）</td><td><code>O(n log n)</code></td></tr>',
                  '<tr><td><strong>二元搜尋</strong></td><td>手刻遞迴／迴圈 <code>binary_search()</code></td><td><code>std::binary_search</code> / <code>std::lower_bound</code></td><td><code>bisect.bisect_left(arr, x)</code></td><td><code>O(log n)</code></td></tr>',
                  '<tr><td><strong>字元／陣列排列</strong></td><td>手刻遞迴 <code>perm(list, i, n)</code></td><td><code>std::next_permutation()</code></td><td><code>itertools.permutations(arr)</code></td><td><code>O(n · n!)</code></td></tr>',
                  '</tbody></table>',
                  '<h3>💻 程式碼實戰並排對照</h3>',
                  '<div class="stl-grid">',
                  '<div class="stl-code-card"><div class="stl-code-head"><span>C++ STL（&lt;algorithm&gt;）</span><span class="stl-badge">C++17</span></div><pre class="stl-pre">#include &lt;algorithm&gt;\n#include &lt;vector&gt;\nusing namespace std;\n\nvector&lt;int&gt; a = {29, 10, 14, 7};\n// 1. 排序：O(n log n)\nsort(a.begin(), a.end());\n\n// 2. 二元搜尋：O(log n)\nbool ok = binary_search(a.begin(), a.end(), 14);\nauto it = lower_bound(a.begin(), a.end(), 14);\n\n// 3. 產生所有排列（需先排序）\nvector&lt;char&gt; s = {\'a\', \'b\', \'c\'};\ndo { /* 使用 s */ } while (\n    next_permutation(s.begin(), s.end())\n);</pre></div>',
                  '<div class="stl-code-card"><div class="stl-code-head"><span>Python 標準函式庫</span><span class="stl-badge">Python 3</span></div><pre class="stl-pre">import bisect\nimport itertools\n\na = [29, 10, 14, 7]\n# 1. 排序：O(n log n) Timsort\na.sort()\n\n# 2. 二元搜尋：O(log n)\nidx = bisect.bisect_left(a, 14)\nfound = idx &lt; len(a) and a[idx] == 14\n\n# 3. 產生所有排列（產生器省記憶體）\nfor p in itertools.permutations(\'abc\'):\n    pass  # (\'a\', \'b\', \'c\'), ...</pre></div>',
                  '</div>',
                  '<p>💡 <strong>效能小提醒</strong>：C++ <code>std::sort</code> 採用 <em>Introsort</em>（QuickSort + HeapSort + InsertionSort 混合），比 <code>O(n²)</code> 的選擇排序在 <code>n = 100,000</code> 時快上數百倍；你也可以回頭執行本課程的 <code>LabDemo/u01_basic_concepts/benchmark/big_o_benchmark.py</code> 親眼驗證！</p>'
                ].join('\n')
              },
              {
                id: 'ds_1_2_quiz',
                kind: 'quiz',
                icon: '❓',
                shortLabel: '隨堂測驗',
                title: '1.2 概念核對問答 (CCQ 2)',
                questions: [
                  {
                    prompt: '對一個包含 1,000,000（一百萬）個已排序整數的陣列執行二元搜尋（Binary Search），在最壞情況（目標值不存在）下，最多約需執行幾次鍵值比對？',
                    options: [
                      'A. 約需執行 10 次鍵值比對即可確認目標不存在',
                      'B. 約需執行 20 次鍵值比對即可確認目標不存在',
                      'C. 約需執行 1,000 次鍵值比對即可確認目標不存在',
                      'D. 約需執行 500,000 次鍵值比對即可確認目標不存在'
                    ],
                    answer: 1,
                    explanation: '2 的 20 次方為 1,048,576，因此對 1,000,000 筆已排序資料執行二元搜尋，最壞情況下最多僅需 ⌊log₂(1,000,000)⌋ + 1 = 19 + 1 = 20 次比對。'
                  },
                  {
                    prompt: '在 C 語言實作二元搜尋時，為何建議寫 mid = left + (right - left) / 2 而非 (left + right) / 2？',
                    options: [
                      'A. 避免 left 與 right 皆接近 INT_MAX 時相加發生整數溢位',
                      'B. 避免當陣列元素個數為偶數時產生小數點無條件進位錯誤',
                      'C. 讓編譯器在編譯時期直接將除法最佳化為線性搜尋運算',
                      'D. 確保未排序陣列也能透過位元運算找到正確中點位置'
                    ],
                    answer: 0,
                    explanation: '當 left 與 right 都很大時，left + right 可能超過 32-bit int 上限（2,147,483,647）而溢位變負數；改寫為 left + (right - left) / 2 數學等價且完全防溢位。'
                  }
                ]
              }
            ]
          },
          {
            id: 'u1-3',
            code: '1.3',
            title: '資料抽象化與抽象資料型別 (ADT)',
            pages: [
              {
                id: 'ds_1_3_slide',
                kind: 'slide',
                icon: '🎞️',
                shortLabel: '課程投影片',
                title: '1.3 抽象資料型別 (ADT) 與 NaturalNumber 規格',
                src: './Slide/html/slide01t_intro.html?range=8-8&v=20261223b',
                introHtml: '<p>理解如何將資料物件的公開規格（What）與底層表示法及實作細節（How）徹底分離。</p>'
              },
              {
                id: 'ds_1_3_lecture',
                kind: 'reading',
                icon: '📖',
                shortLabel: '重點講義',
                title: '1.3 重點講義：資料抽象化與抽象資料型別 (ADT)',
                bodyHtml: L.u1_3 || ''
              },
              {
                id: 'ds_1_3_video',
                kind: 'video',
                icon: '🎬',
                shortLabel: '孔老師影音',
                title: '延伸影音（臺大 孔令傑教授）：ADT 抽象資料型別',
                sourceLabel: '臺大資管 孔令傑教授《資料結構》',
                playlistUrl: 'https://www.youtube.com/playlist?list=PLMHSr8fseBzV7CHWQUXDGRPFkhKlbJjvj',
                introHtml: '<div class="callout">💡 <strong>觀影導讀</strong>：本課程實作以 <strong>Horowitz 純 C 語言</strong>為主；以下精選臺大孔令傑教授的觀念講解作為補充（孔教授範例使用 C++，觀看時請聚焦於「ADT 介面與實作分離」的核心觀念）。</div>',
                videos: [
                  {
                    title: '第一講 #2：Abstract Data Types（抽象資料型別）',
                    videoId: 'FgVOhDfbT-8',
                    duration: '13:57',
                    note: '對應 Horowitz 1.3：釐清資料抽象化、規格（What）與實作（How）分離的設計原則。'
                  }
                ],
                takeawayHtml: '<p>📌 <strong>對照重點</strong>：在純 C 語言中，我們使用標頭檔（<code>.h</code>）宣告 <code>struct</code> 與函式原型來表達 ADT 介面，並將細節隱藏於 <code>.c</code> 實作檔中，其抽象精神與 C++ <code>class</code> 完全一致。</p>'
              }
            ]
          },
          {
            id: 'u1-4',
            code: '1.4',
            title: '效能分析：空間與時間複雜度',
            pages: [
              {
                id: 'ds_1_4_slide',
                kind: 'slide',
                icon: '🎞️',
                shortLabel: '課程投影片',
                title: '1.4 空間複雜度、遞迴堆疊與步驟計數法',
                src: './Slide/html/slide01t_intro.html?range=9-10&v=20261223b',
                introHtml: '<p>量化固定空間與變動空間（含遞迴呼叫堆疊深度），並以步驟計數表分析程式時間複雜度。</p>'
              },
              {
                id: 'ds_1_4_lecture',
                kind: 'reading',
                icon: '📖',
                shortLabel: '重點講義',
                title: '1.4 重點講義：空間複雜度、遞迴堆疊與時間複雜度',
                bodyHtml: L.u1_4 || ''
              },
              {
                id: 'ds_1_4_video',
                kind: 'video',
                icon: '🎬',
                shortLabel: '孔老師影音',
                title: '延伸影音（臺大 孔令傑教授）：遞迴與迭代的空間／效能比較',
                sourceLabel: '臺大資管 孔令傑教授《資料結構》',
                playlistUrl: 'https://www.youtube.com/playlist?list=PLMHSr8fseBzV7CHWQUXDGRPFkhKlbJjvj',
                introHtml: '<div class="callout">💡 <strong>觀影導讀</strong>：對應 Horowitz 1.4 空間複雜度與遞迴堆疊深度分析，透過孔教授的比較理解遞迴呼叫堆疊（Call Stack）帶來的記憶體與執行期開銷。</div>',
                videos: [
                  {
                    title: '第二講 #5：Recursion vs. Iteration（遞迴與迭代比較）',
                    videoId: 'e97iSib3djU',
                    duration: '05:20',
                    note: '對應 Horowitz 1.4：理解遞迴呼叫堆疊（Call Stack）帶來的空間複雜度與執行期開銷。'
                  }
                ]
              },
              {
                id: 'ds_1_4_ccq',
                kind: 'quiz',
                icon: '❓',
                shortLabel: '隨堂測驗',
                title: '1.4 概念核對問答 (CCQ 3)',
                questions: [
                  {
                    prompt: '計算階乘的遞迴函式 int fact(int n) { return (n <= 1) ? 1 : n * fact(n - 1); }，其時間複雜度與額外空間複雜度分別為何？',
                    options: [
                      'A. 時間複雜度為 O(n)，額外空間複雜度為 O(1)',
                      'B. 時間複雜度為 O(n²)，額外空間複雜度為 O(n)',
                      'C. 時間複雜度為 O(n)，額外空間複雜度為 O(n)',
                      'D. 時間複雜度為 O(log n)，額外空間複雜度為 O(log n)'
                    ],
                    answer: 2,
                    explanation: '遞迴函式 fact(n) 連續呼叫 n 層，在觸及基底條件 n <= 1 之前，所有活化紀錄（Stack Frame）皆同時存在於 Call Stack 中，故額外空間複雜度為 O(n)。'
                  }
                ]
              }
            ]
          },
          {
            id: 'u1-5',
            code: '1.5',
            title: '漸近表示法 (Big-O, Ω, Θ) 與成長階梯',
            pages: [
              {
                id: 'ds_1_5_slide',
                kind: 'slide',
                icon: '🎞️',
                shortLabel: '課程投影片',
                title: '1.5 漸近表示法、複雜度階梯、常見誤區與總整理',
                src: './Slide/html/slide01t_intro.html?range=11-15&v=20261223b',
                introHtml: '<p>掌握 Big-O、Ω、Θ 的正式數學定義、成長階梯對照與常見分析陷阱。</p>'
              },
              {
                id: 'ds_1_5_lecture',
                kind: 'reading',
                icon: '📖',
                shortLabel: '重點講義',
                title: '1.5 重點講義：漸近表示法 (Big-O, Ω, Θ) 與成長階梯',
                bodyHtml: L.u1_5 || ''
              },
              {
                id: 'ds_1_5_bigo_lab',
                kind: 'interactive_lab',
                icon: '📈',
                shortLabel: 'Big-O 實驗室',
                title: 'Big-O 成長曲線互動實驗室',
                renderLab: renderBigOLab
              },
              {
                id: 'ds_1_5_ccq',
                kind: 'quiz',
                icon: '❓',
                shortLabel: '隨堂測驗',
                title: '1.5 概念核對問答 (CCQ 4)',
                questions: [
                  {
                    prompt: '已知某演算法的步驟計數函式為 f(n) = 3n² + 100n + 50，下列漸近表示法何者為最精確的緊界（Tight Bound）？',
                    options: [
                      'A. f(n) = Θ(n²)，代表其上界與下界皆與 n² 同階',
                      'B. f(n) = Θ(n³)，因為必須預留較寬鬆的漸近成長上界空間',
                      'C. f(n) = Θ(100n)，因為線性項係數 100 遠大於平方項係數 3',
                      'D. f(n) = O(n)，因為常數項與低次項在漸近分析中皆可視為零'
                    ],
                    answer: 0,
                    explanation: '3n² + 100n + 50 的主導項為 n²，存在正常數 c1=3, c2=153 使 3n² ≤ f(n) ≤ 153n²（對所有 n ≥ 1），故同時屬於 O(n²)、Ω(n²) 與 Θ(n²)。'
                  }
                ]
              }
            ]
          },
          {
            id: 'u1-6',
            code: '1.6',
            title: 'Ch 01 章末綜合測驗（10 題）',
            pages: [
              {
                id: 'ds_1_6_quiz',
                kind: 'quiz',
                icon: '📝',
                shortLabel: '10 題綜合測驗',
                title: 'Ch 01 自我評量：10 題綜合測驗',
                questions: [
                  {
                    prompt: '關於演算法（Algorithm）五大準則中「輸入」與「輸出」的要求，下列何者正確？',
                    options: [
                      'A. 至少必須有 1 個輸入，且可以有 0 個輸出',
                      'B. 可以有 0 個輸入，但至少必須有 1 個輸出',
                      'C. 輸入與輸出兩者皆必須至少有 1 個以上',
                      'D. 輸入與輸出兩者皆允許為 0 個以上'
                    ],
                    answer: 1,
                    explanation: '依據定義，演算法可接收 0 個或多個外部輸入，但至少必須產生 1 個輸出結果。'
                  },
                  {
                    prompt: '選擇排序（Selection Sort）對長度為 n 的陣列進行排序，在「原本就已經排好序」的最佳輸入下，其比較次數為何？',
                    options: [
                      'A. 只需 n - 1 次比較，時間複雜度為 Θ(n)',
                      'B. 需 n log n 次比較，時間複雜度為 Θ(n log n)',
                      'C. 仍需 n(n - 1)/2 次比較，時間複雜度為 Θ(n²)',
                      'D. 完全不需進行任何比較，時間複雜度為 Θ(1)'
                    ],
                    answer: 2,
                    explanation: '選擇排序每一回合皆須掃描整個未排序區找出最小值，因此不論輸入順序為何，比較次數恆為 n(n-1)/2 = Θ(n²)。'
                  },
                  {
                    prompt: '在實作二元搜尋時，將中點計算寫成 mid = left + (right - left) / 2 而非 (left + right) / 2 的主要原因為何？',
                    options: [
                      'A. 能夠將搜尋的時間複雜度由 O(log n) 降至 O(1)',
                      'B. 防止當 left 與 right 皆很大時相加造成整數溢位',
                      'C. 讓未排序的陣列也能直接套用二元搜尋演算法',
                      'D. 避免在陣列元素為偶數個時發生無窮遞迴呼叫'
                    ],
                    answer: 1,
                    explanation: '當陣列規模極大時，left + right 可能超過 32 位元有號整數上限 INT_MAX，改寫為 left + (right - left) / 2 可徹底避免溢位。'
                  },
                  {
                    prompt: '在遞迴排列函式 perm(list, i, n) 中，遞迴呼叫返回後執行第二次 SWAP(list[i], list[j]) 的作用為何？',
                    options: [
                      'A. 將剛印出的排列結果反向輸出以節省一半呼叫次數',
                      'B. 將陣列還原回本次交換前的狀態，確保後續迴圈分支正確',
                      'C. 強制釋放前一層遞迴在 Heap 中動態配置的暫存空間',
                      'D. 將目前字元移至陣列最尾端以便觸發基底終止條件'
                    ],
                    answer: 1,
                    explanation: '第二次 SWAP 是回溯法（Backtracking）的核心步驟，用來復原陣列現場，避免干擾同一層迴圈的下一個分支。'
                  },
                  {
                    prompt: '關於抽象資料型別（ADT）的核心設計精神，下列敘述何者最正確？',
                    options: [
                      'A. 強制規定所有資料結構底層都必須使用動態鏈結串列實作',
                      'B. 將資料物件與運算的公開規格，與底層資料表示及實作細節分離',
                      'C. 要求每個運算函式的時間複雜度皆必須控制在常數 O(1) 以內',
                      'D. 僅適用於物件導向語言，在 C 語言中完全無法表達或實作'
                    ],
                    answer: 1,
                    explanation: 'ADT 的本質在於「規格（What）」與「實作（How）」分離，在 C 語言中可透過標頭檔與實作檔分離來落實。'
                  },
                  {
                    prompt: '比較計算陣列總和的迭代函式 sum(a, n) 與遞迴函式 rsum(a, n)，兩者的額外空間複雜度分別為何？',
                    options: [
                      'A. 迭代版為 O(1)，遞迴版為 O(n)',
                      'B. 迭代版為 O(n)，遞迴版為 O(1)',
                      'C. 迭代版與遞迴版兩者皆為 O(1)',
                      'D. 迭代版與遞迴版兩者皆為 O(n)'
                    ],
                    answer: 0,
                    explanation: '迭代版只用固定個區域變數，空間為 O(1)；遞迴版需展開 n+1 層呼叫堆疊，額外空間為 O(n)。'
                  },
                  {
                    prompt: '下列哪一個選項正確列出漸近成長率由慢到快（執行效率由快到慢）的順序？',
                    options: [
                      'A. O(1) < O(n) < O(log n) < O(n log n) < O(n²) < O(2ⁿ)',
                      'B. O(1) < O(log n) < O(n) < O(n log n) < O(n²) < O(2ⁿ)',
                      'C. O(log n) < O(1) < O(n) < O(n²) < O(n log n) < O(2ⁿ)',
                      'D. O(1) < O(log n) < O(n log n) < O(n) < O(2ⁿ) < O(n²)'
                    ],
                    answer: 1,
                    explanation: '標準複雜度階梯為 O(1) < O(log n) < O(n) < O(n log n) < O(n²) < O(n³) < O(2ⁿ) < O(n!)。'
                  },
                  {
                    prompt: '依據正式數學定義，若 f(n) = 5n³ + 20n² + 7，則下列哪一個敘述是「錯誤」的？',
                    options: [
                      'A. f(n) = O(n³)',
                      'B. f(n) = O(n⁴)',
                      'C. f(n) = Ω(n²)',
                      'D. f(n) = Θ(n²)'
                    ],
                    answer: 3,
                    explanation: '5n³ + 20n² + 7 是三次多項式，n³ 與 n⁴ 都是合法上界，n² 是合法下界，但緊界必為 Θ(n³)，不可能是 Θ(n²)。'
                  },
                  {
                    prompt: '關於 Big-O 與「最壞情況（Worst-Case）」兩者關係的敘述，下列何者正確？',
                    options: [
                      'A. Big-O 永遠只用來描述最壞情況，Big-Omega 只用來描述最佳情況',
                      'B. Big-O 表示函數的漸近上界，可用於描述最佳、平均或最壞情況',
                      'C. 只要某演算法最壞情況為 O(n²)，代表所有輸入都必定執行 n² 步',
                      'D. 若演算法有明確的 Θ 緊界，就不能再使用 Big-O 表示其時間複雜度'
                    ],
                    answer: 1,
                    explanation: 'O / Ω / Θ 是描述函數上下界的數學符號，而最佳／平均／最壞情況是指輸入資料的分佈情境，兩者屬不同維度。'
                  },
                  {
                    prompt: '在 C 語言中撰寫 for (int i = 0; i < strlen(s); i++) 遍歷長度為 n 的字串 s（未經編譯器特別最佳化），其時間複雜度為何？',
                    options: [
                      'A. 常數時間 O(1)，因為迴圈條件只做單次整數比較',
                      'B. 對數時間 O(log n)，因為每次迭代會縮短剩餘字串長度',
                      'C. 線性時間 O(n)，因為迴圈主體總共僅執行 n 次',
                      'D. 平方時間 O(n²)，因為每次檢查條件皆呼叫 O(n) 的 strlen'
                    ],
                    answer: 3,
                    explanation: 'C 語言的 strlen(s) 每次皆從頭掃描至 \'\\0\' 需 O(n) 時間，放在執行 n 次的迴圈條件中總時間退化為 O(n²)。'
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
            title: '陣列與連續記憶體佈局',
            pages: [
              {
                id: 'ds_2_1_slide',
                kind: 'slide',
                icon: '🎞️',
                shortLabel: '課程投影片',
                title: '2.1 陣列 ADT、Row-Major 與動態二維陣列',
                src: './Slide/html/ch02/u2_1_arrays.html?v=20261223c',
                introHtml: '<p>掌握陣列連續記憶體位址計算公式（Row-Major）與動態二維陣列配置／釋放順序。</p>'
              },
              {
                id: 'ds_2_1_lecture',
                kind: 'reading',
                icon: '📖',
                shortLabel: '重點講義',
                title: '2.1 重點講義：陣列 ADT、多維尋址與動態陣列',
                bodyHtml: L.u2_1 || ''
              },
              {
                id: 'ds_2_1_video',
                kind: 'video',
                icon: '🎬',
                shortLabel: '孔老師影音',
                title: '延伸影音（臺大 孔令傑教授）：靜態陣列 vs. 動態陣列容器實作',
                sourceLabel: '臺大資管 孔令傑教授《資料結構》',
                playlistUrl: 'https://www.youtube.com/playlist?list=PLMHSr8fseBzV7CHWQUXDGRPFkhKlbJjvj',
                introHtml: '<div class="callout">💡 <strong>觀影導讀</strong>：孔教授以 C++ <code>Array Bag</code> 示範靜態陣列的容量限制，以及為何需要動態陣列配置（對照本課純 C 的 <code>malloc</code> / <code>realloc</code>）。<br>📌 <strong>範圍提醒</strong>：Horowitz Ch02 獨有的<strong>多項式加法、稀疏矩陣快速轉置與 KMP 演算法</strong>並未包含於孔教授此系列，請以本課程投影片與互動實驗室為主。</div>',
                videos: [
                  {
                    title: '第一講 #4：Static Array Bag — add（靜態陣列新增元素）',
                    videoId: '9ogsMzDJHiU',
                    duration: '12:01',
                    note: '觀察陣列如何維護目前元素個數與邊界檢查（防止陣列溢位）。'
                  },
                  {
                    title: '第一講 #6：Static Array Bag — remarks（靜態陣列限制與複雜度）',
                    videoId: 'R2I-OoAloyo',
                    duration: '07:00',
                    note: '分析固定大小陣列在插入、刪除與空間浪費上的取捨。'
                  },
                  {
                    title: '第一講 #7：Dynamic Array Bag（動態陣列配置）',
                    videoId: '_IaSf0YG8Mc',
                    duration: '07:56',
                    note: '對照 C 語言動態配置 Heap 記憶體，理解為何動態陣列能突破編譯期固定大小限制。'
                  }
                ]
              },
              {
                id: 'ds_2_1_ccq',
                kind: 'quiz',
                icon: '❓',
                shortLabel: '隨堂測驗',
                title: '2.1 概念核對問答 (CCQ 1)',
                questions: [
                  {
                    prompt: '已知 C 語言二維整數陣列 int A[4][5] 採列優先（Row-Major）配置，起始位址 Loc(A[0][0]) = 1000，每個 int 佔 4 bytes，則 A[3][2] 的記憶體位址為何？',
                    options: [
                      'A. 記憶體位址為 1044（共偏移 11 個整數位置）',
                      'B. 記憶體位址為 1056（共偏移 14 個整數位置）',
                      'C. 記憶體位址為 1068（共偏移 17 個整數位置）',
                      'D. 記憶體位址為 1080（共偏移 20 個整數位置）'
                    ],
                    answer: 2,
                    explanation: 'C 語言採 Row-Major，Loc(A[3][2]) = 1000 + (3 × 5 + 2) × 4 = 1000 + 17 × 4 = 1068。'
                  }
                ]
              }
            ]
          },
          {
            id: 'u2-2',
            code: '2.2',
            title: '結構 (Struct) 與聯合 (Union)',
            pages: [
              {
                id: 'ds_2_2_slide',
                kind: 'slide',
                icon: '🎞️',
                shortLabel: '課程投影片',
                title: '2.2 C 語言結構 (struct) 與聯合 (union) 記憶體配置',
                src: './Slide/html/ch02/u2_2_structs.html?v=20261223c',
                introHtml: '<p>比較 <code>struct</code> 各欄位獨立配置與 <code>union</code> 共用起始記憶體的差異與應用場景。</p>'
              },
              {
                id: 'ds_2_2_lecture',
                kind: 'reading',
                icon: '📖',
                shortLabel: '重點講義',
                title: '2.2 重點講義：結構 (Struct)、聯合 (Union) 與記憶體對齊',
                bodyHtml: L.u2_2 || ''
              }
            ]
          },
          {
            id: 'u2-3',
            code: '2.3',
            title: '多項式 ADT 與稀疏表示法',
            pages: [
              {
                id: 'ds_2_3_slide',
                kind: 'slide',
                icon: '🎞️',
                shortLabel: '課程投影片',
                title: '2.3 多項式 ADT 與雙指標相加演算法 padd',
                src: './Slide/html/ch02/u2_3_polynomials.html?v=20261223c',
                introHtml: '<p>比較稠密陣列與非零項陣列兩種表示法，並分析雙指標合併 <code>padd</code> 的 <code>O(m + n)</code> 效率。</p>'
              },
              {
                id: 'ds_2_3_lecture',
                kind: 'reading',
                icon: '📖',
                shortLabel: '重點講義',
                title: '2.3 重點講義：多項式 ADT 與雙指標合併演算法',
                bodyHtml: L.u2_3 || ''
              },
              {
                id: 'ds_2_3_ccq',
                kind: 'quiz',
                icon: '❓',
                shortLabel: '隨堂測驗',
                title: '2.3 概念核對問答 (CCQ 2)',
                questions: [
                  {
                    prompt: '欲儲存並相加兩個多項式 A(x) = 3x¹⁰⁰⁰⁰ + 5 與 B(x) = -3x¹⁰⁰⁰⁰ + 2x⁵⁰，採用「非零項成對陣列表示法（表示法 2）」搭配 padd 演算法，其最大優勢為何？',
                    options: [
                      'A. 可在 O(1) 時間內直接以指數作為陣列索引隨機讀取任意次方係數',
                      'B. 儲存空間與相加時間僅取決於非零項個數 m + n，與最高次方 10000 無關',
                      'C. 系統會自動保留係數相消後的 0·x¹⁰⁰⁰⁰ 項以維持陣列長度不變',
                      'D. 即使兩個多項式的指數未經排序，雙指標合併仍可在線性時間正確相加'
                    ],
                    answer: 1,
                    explanation: '多項式 A 與 B 各只有 2 個非零項（m=2, n=2），採用稀疏非零項陣列僅需 4 格儲存空間，且雙指標合併 padd 僅需 O(m+n) = O(4) 步即可完成，與最高次方 10000 無關。'
                  }
                ]
              }
            ]
          },
          {
            id: 'u2-4',
            code: '2.4',
            title: '稀疏矩陣與快速轉置',
            pages: [
              {
                id: 'ds_2_4_slide',
                kind: 'slide',
                icon: '🎞️',
                shortLabel: '課程投影片',
                title: '2.4 稀疏矩陣三元組、一般轉置與快速轉置',
                src: './Slide/html/ch02/u2_4_sparse_matrix.html?v=20261223c',
                introHtml: '<p>理解 <code>rowTerms[]</code> 與前綴和 <code>startingPos[]</code> 如何將轉置由 <code>O(cols × terms)</code> 降至 <code>O(cols + terms)</code>。</p>'
              },
              {
                id: 'ds_2_4_lecture',
                kind: 'reading',
                icon: '📖',
                shortLabel: '重點講義',
                title: '2.4 重點講義：稀疏矩陣三元組與快速轉置演算法',
                bodyHtml: L.u2_4 || ''
              },
              {
                id: 'ds_2_4_lab',
                kind: 'interactive_lab',
                icon: '🎮',
                shortLabel: '快速轉置實驗室',
                title: '6×6 稀疏矩陣快速轉置互動實驗室',
                renderLab: renderFastTransposeLab
              },
              {
                id: 'ds_2_4_ccq',
                kind: 'quiz',
                icon: '❓',
                shortLabel: '隨堂測驗',
                title: '2.4 概念核對問答 (CCQ 3)',
                questions: [
                  {
                    prompt: '對一個 rows × cols、包含 t 個非零元素的稀疏矩陣執行 fastTranspose，其時間複雜度與額外輔助空間複雜度分別為何？',
                    options: [
                      'A. 時間複雜度為 O(cols × t)，額外空間複雜度為 O(1)',
                      'B. 時間複雜度為 O(rows × cols)，額外空間複雜度為 O(t)',
                      'C. 時間複雜度為 O(cols + t)，額外空間複雜度為 O(cols)',
                      'D. 時間複雜度為 O(t log t)，額外空間複雜度為 O(rows + cols)'
                    ],
                    answer: 2,
                    explanation: 'Fast Transpose 依序執行 Pass 1（掃描 t 個非零項）、Pass 2（掃描 cols 行前綴和）、Pass 3（掃描 t 個非零項直接定位），總時間複雜度為 O(cols + t)。'
                  },
                  {
                    prompt: '相較於傳統稀疏矩陣轉置 O(cols × terms)，快速轉置（Fast Transpose）能降至 O(cols + terms) 的關鍵是什麼？',
                    options: [
                      'A. 先掃描一次統計每欄非零項數 rowTerms[]，再以 prefix sum 算出各欄起始位置 startingPos[]',
                      'B. 將所有零元素補回二維陣列後，利用指標直接原地交換對角線元素',
                      'C. 在轉置前先對三元組陣列執行氣泡排序，使列與欄皆呈現遞增順序',
                      'D. 使用遞迴二分法將矩陣切為四塊子矩陣分別轉置後合併'
                    ],
                    answer: 0,
                    explanation: '預先算出每欄在目標陣列中的起始索引 startingPos[] 後，只需單次走訪原始三元組即可 O(1) 直接放入正確位置，整體降至 O(cols + terms)。'
                  }
                ]
              }
            ]
          },
          {
            id: 'u2-5',
            code: '2.5',
            title: 'KMP 字串配對演算法',
            pages: [
              {
                id: 'ds_2_5_slide',
                kind: 'slide',
                icon: '🎞️',
                shortLabel: '課程投影片',
                title: '2.5 KMP 字串配對、失敗函數與全章總整理',
                src: './Slide/html/ch02/u2_5_kmp.html?v=20261223c',
                introHtml: '<p>掌握 KMP 失敗函數 <code>failure[]</code> 的推導，以及如何在 <code>O(n + m)</code> 線性時間內完成字串配對。</p>'
              },
              {
                id: 'ds_2_5_lecture',
                kind: 'reading',
                icon: '📖',
                shortLabel: '重點講義',
                title: '2.5 重點講義：字串配對與 KMP 失敗函數演算法',
                bodyHtml: L.u2_5 || ''
              },
              {
                id: 'ds_2_5_kmp_trace',
                kind: 'trace',
                icon: '⚡',
                shortLabel: 'KMP 逐行追蹤',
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
                id: 'ds_2_5_kmp_lab',
                kind: 'interactive_lab',
                icon: '🎮',
                shortLabel: 'KMP 互動實驗室',
                title: 'KMP 失敗函數與自訂字串配對互動實驗室',
                renderLab: renderKMPLab
              },
              {
                id: 'ds_2_5_stl_py',
                kind: 'reading',
                icon: '🔀',
                shortLabel: 'C++ / Py 對照',
                title: '實務與刷題對照：陣列、稀疏矩陣與字串比對（C ⇄ C++ STL ⇄ Python）',
                bodyHtml: [
                  '<div class="callout">🎯 <strong>從課本到真實工程</strong>：Horowitz Ch02 教會你「連續記憶體定址」、「三元組壓縮」與「O(n+m) KMP 狀態轉移」的底層原理；在真實專案（AI 推薦系統、資料庫引擎、刷題面試）中，這些概念直接化身為以下現代工具！</div>',
                  '<h3>📊 Ch 02 核心結構：三語言對照總表</h3>',
                  '<table class="stl-table">',
                  '<thead><tr><th>主題</th><th>本課純 C 手刻（Horowitz）</th><th>C++ STL / 常用生態</th><th>Python / 科學計算生態</th><th>關鍵特性</th></tr></thead>',
                  '<tbody>',
                  '<tr><td><strong>動態陣列</strong></td><td><code>malloc()</code> + <code>realloc()</code> 手動擴容</td><td><code>std::vector&lt;T&gt;</code>（自動 2 倍擴容）</td><td><code>list</code> / <code>numpy.ndarray</code></td><td>尾端新增均攤 <code>O(1)</code>、隨機存取 <code>O(1)</code></td></tr>',
                  '<tr><td><strong>稀疏矩陣</strong></td><td>三元組 <code>struct {row, col, val}</code> + Fast Transpose</td><td><code>Eigen::SparseMatrix</code> / <code>std::map&lt;pair, val&gt;</code></td><td><code>scipy.sparse.coo_matrix</code> / <code>csr_matrix</code></td><td>AI 圖神經網路與推薦系統核心儲存格式</td></tr>',
                  '<tr><td><strong>字串比對</strong></td><td>手刻 KMP <code>failure[]</code>（保證 <code>O(n+m)</code>）</td><td><code>std::string::find()</code> / <code>std::boyer_moore_searcher</code></td><td><code>text.find(pat)</code>（CPython 混合雙向演算法）</td><td>遇到惡意重複字串時 KMP 仍嚴格線性</td></tr>',
                  '</tbody></table>',
                  '<h3>💻 程式碼實戰並排對照</h3>',
                  '<div class="stl-grid">',
                  '<div class="stl-code-card"><div class="stl-code-head"><span>C++ STL（vector &amp; string）</span><span class="stl-badge">C++17</span></div><pre class="stl-pre">#include &lt;vector&gt;\n#include &lt;string&gt;\nusing namespace std;\n\n// 1. 動態陣列：免手動 malloc/free\nvector&lt;int&gt; v = {10, 20, 30};\nv.push_back(40);  // 空間不足自動倍增\n\n// 2. 稀疏三元組封裝\nstruct Term { int row, col, val; };\nvector&lt;Term&gt; sparse = {{0, 3, 22}, {1, 1, 11}};\n\n// 3. 字串比對（未找到回傳 string::npos）\nstring text = "ababcababa", pat = "ababa";\nsize_t pos = text.find(pat);  // 5</pre></div>',
                  '<div class="stl-code-card"><div class="stl-code-head"><span>Python（list / SciPy CSR / str）</span><span class="stl-badge">Python 3</span></div><pre class="stl-pre"># 1. 動態陣列：內建 list\nv = [10, 20, 30]\nv.append(40)  # 均攤 O(1)\n\n# 2. 稀疏矩陣（SciPy COO 轉 CSR，同課本概念！）\n# from scipy.sparse import coo_matrix\n# m = coo_matrix(([22, 11], ([0, 1], [3, 1])), shape=(6, 6))\n# mt = m.transpose().tocsr()  # 底層就是 Fast Transpose!\n\n# 3. 字串比對（未找到回傳 -1）\ntext, pat = "ababcababa", "ababa"\npos = text.find(pat)  # 5</pre></div>',
                  '</div>',
                  '<p>💡 <strong>工程冷知識</strong>：你在課本學的稀疏矩陣 <strong>Fast Transpose</strong>（先統計 <code>rowTerms[]</code> 再算前綴和 <code>startingPos[]</code>），正是 PyTorch 與 SciPy 底層將 <strong>COO 格式轉換為 CSR/CSC 壓縮稀疏矩陣</strong>的核心演算法！</p>'
                ].join('\n')
              },
              {
                id: 'ds_2_5_ccq',
                kind: 'quiz',
                icon: '❓',
                shortLabel: '隨堂測驗',
                title: '2.5 概念核對問答 (CCQ 4)',
                questions: [
                  {
                    prompt: '依據 Horowitz & Sahni 的 0-indexed 定義，模式字串 pat = "ababa" 的失敗函數陣列 failure[0..4] 為何？',
                    options: [
                      'A. [-1, -1, 0, 1, 2]（真前後綴最長結尾索引依序遞增）',
                      'B. [-1, 0, 1, 2, 3]（從索引 1 起每個位置皆與前一位相符）',
                      'C. [0, 0, 1, 2, 3]（以 -1 作為未配對旗標並從 0 開始計數）',
                      'D. [-1, -1, 0, -1, 0]（僅比對首字元 a 而忽略多字元重疊）'
                    ],
                    answer: 0,
                    explanation: 'j=0:\'a\'(-1), j=1:\'b\'(-1), j=2:\'a\'(前綴\'a\'=後綴\'a\', k=0), j=3:\'b\'(前綴\'ab\'=後綴\'ab\', k=1), j=4:\'a\'(前綴\'aba\'=後綴\'aba\', k=2)，故為 [-1, -1, 0, 1, 2]。'
                  },
                  {
                    prompt: '若主字串長度為 n、模式字串長度為 m，KMP 字串比對演算法的最壞時間複雜度為何？',
                    options: [
                      'A. O(n × m)',
                      'B. O(n + m)',
                      'C. O(n log m)',
                      'D. O(m²)'
                    ],
                    answer: 1,
                    explanation: 'KMP 建置 failure[] 需 O(m)，比對過程主字串指標絕不回退需 O(n)，合計嚴格線性時間 O(n + m)。'
                  }
                ]
              }
            ]
          },
          {
            id: 'u2-6',
            code: '2.6',
            title: 'Ch 02 章末綜合測驗（10 題）',
            pages: [
              {
                id: 'ds_2_6_quiz',
                kind: 'quiz',
                icon: '📝',
                shortLabel: '10 題綜合測驗',
                title: 'Ch 02 自我評量：10 題綜合測驗',
                questions: [
                  {
                    prompt: '已知二維陣列 int A[5][6] 採 Row-Major 配置，起始位址為 2000，每個 int 佔 4 bytes，則 A[2][4] 的位址為何？',
                    options: [
                      'A. 位址為 2048（偏移 12 個元素）',
                      'B. 位址為 2064（偏移 16 個元素）',
                      'C. 位址為 2088（偏移 22 個元素）',
                      'D. 位址為 2096（偏移 24 個元素）'
                    ],
                    answer: 1,
                    explanation: 'Row-Major 公式：2000 + (2 × 6 + 4) × 4 = 2000 + 16 × 4 = 2064。'
                  },
                  {
                    prompt: '釋放由 make2dArray(rows, cols) 配置的動態二維陣列 int **x 時，正確的釋放順序為何？',
                    options: [
                      'A. 先執行 free(x)，再以迴圈逐一釋放各列 free(x[i])',
                      'B. 先以迴圈逐一釋放各列 free(x[i])，最後再執行 free(x)',
                      'C. 只需要執行一次 free(x)，系統會自動遞迴釋放所有子列',
                      'D. 只需釋放 x[0]，因為所有列在 Heap 中保證連續相鄰'
                    ],
                    answer: 1,
                    explanation: '必須由內而外先釋放每一列指標 x[i]，最後才釋放外層指標陣列 x，否則先 free(x) 會導致記憶體洩漏與懸空存取。'
                  },
                  {
                    prompt: '關於 C 語言中 struct 與 union 記憶體配置的比較，下列敘述何者正確？',
                    options: [
                      'A. union 同時為所有成員分配獨立空間，大小等於各成員總和',
                      'B. struct 所有成員共用同一塊起始位址，同一時間僅一個有效',
                      'C. union 所有成員共用同一塊記憶體，大小取決於最大成員與對齊',
                      'D. struct 絕對不會產生任何補白位元組，大小必等於成員精確總和'
                    ],
                    answer: 2,
                    explanation: 'union 共用記憶體且大小取決於最大成員；struct 則為各成員獨立配置並可能插入對齊 Padding。'
                  },
                  {
                    prompt: '以稀疏非零項陣列表示兩個多項式（分別有 m 與 n 個非零項），執行雙指標相加演算法 padd 的時間複雜度為何？',
                    options: [
                      'A. O(1) 常數時間',
                      'B. O(m + n) 線性時間',
                      'C. O(m × n) 乘積時間',
                      'D. O(maxDegree) 取決於最高次方'
                    ],
                    answer: 1,
                    explanation: '兩多項式已依指數遞減排序，padd 每步至少前進一個指標，最多執行 m + n 步，故為 O(m + n)。'
                  },
                  {
                    prompt: '執行稀疏多項式相加 padd 時，當 A 與 B 目前項的指數相同且兩係數相加剛好等於 0，應如何處理？',
                    options: [
                      'A. 仍將係數 0 與該指數寫入結果陣列以維持項目對齊',
                      'B. 不寫入結果陣列，直接將 startA 與 startB 同時往前推一格',
                      'C. 立即終止整個相加迴圈並回傳錯誤代碼',
                      'D. 僅推進 startA，保留 startB 供下一輪重複比對'
                    ],
                    answer: 1,
                    explanation: '稀疏表示法嚴格規定只儲存非零項，係數相消為 0 時不可 attach，並同步推進兩指標。'
                  },
                  {
                    prompt: '在 Horowitz & Sahni 的稀疏矩陣三元組陣列 Term a[] 中，索引 a[0] 儲存的內容為何？',
                    options: [
                      'A. 矩陣中第一個非零元素的列、行與數值',
                      'B. 矩陣的總列數、總行數以及非零元素的總個數',
                      'C. 矩陣中數值最大的非零元素及其座標位置',
                      'D. 保留不用的空標頭，所有欄位固定填入 0'
                    ],
                    answer: 1,
                    explanation: 'a[0].row 存總列數、a[0].col 存總行數、a[0].value 存非零項總數，真實非零資料從 a[1] 開始存放。'
                  },
                  {
                    prompt: '稀疏矩陣快速轉置 fastTranspose 中，輔助陣列 startingPos[col] 的計算方式為何？',
                    options: [
                      'A. startingPos[0] = 0，且 startingPos[i] = startingPos[i-1] + 1',
                      'B. startingPos[0] = 1，且 startingPos[i] = startingPos[i-1] + rowTerms[i-1]',
                      'C. startingPos[0] = 1，且 startingPos[i] = startingPos[i-1] + rowTerms[i]',
                      'D. startingPos[i] 直接等於原矩陣第 i 列的第一個非零元素值'
                    ],
                    answer: 1,
                    explanation: '因資料從 b[1] 開始放，故 startingPos[0] = 1，且第 i 行的起始位置等於前一行起始位置加上前一行個數 rowTerms[i-1]。'
                  },
                  {
                    prompt: '比較稀疏矩陣一般轉置與快速轉置的時間複雜度（cols 為行數、t 為非零項數），下列何者正確？',
                    options: [
                      'A. 一般轉置為 O(cols + t)，快速轉置為 O(cols × t)',
                      'B. 一般轉置為 O(cols × t)，快速轉置為 O(cols + t)',
                      'C. 兩者時間複雜度皆為 O(cols × t)，僅差在常數係數',
                      'D. 兩者時間複雜度皆為 O(t log t)，因為皆須重新排序'
                    ],
                    answer: 1,
                    explanation: '一般轉置對每一行都掃描 t 項需 O(cols·t)；快速轉置以 O(cols) 空間換取線性時間 O(cols + t)。'
                  },
                  {
                    prompt: '在 KMP 演算法比對主字串 string[i] 與模式字串 pat[j] 發生失配（且 j > 0）時，指標 i 與 j 應如何更新？',
                    options: [
                      'A. i 退回起始位置下一格，j 歸零重頭比對',
                      'B. i 保持不動，j 更新為 failure[j - 1] + 1',
                      'C. i 往前進一格，j 更新為 failure[j] + 1',
                      'D. i 往回退一格，j 減一繼續比對前一個字元'
                    ],
                    answer: 1,
                    explanation: 'KMP 的核心精髓是主字串指標 i 絕不回退；當 j > 0 失配時，i 不動且 j 跳轉至 failure[j - 1] + 1。'
                  },
                  {
                    prompt: '計算模式字串 pat = "aabaab" 的 0-indexed 失敗函數 failure[0..5]，其結果為何？',
                    options: [
                      'A. [-1, 0, -1, 0, 1, 2]',
                      'B. [-1, -1, 0, 1, 2, 3]',
                      'C. [-1, 0, 0, 1, 2, 3]',
                      'D. [0, 1, 0, 1, 2, 3]'
                    ],
                    answer: 0,
                    explanation: 'j=0(\'a\'):-1；j=1(\'aa\'):0；j=2(\'aab\'):-1；j=3(\'aaba\'):0；j=4(\'aabaa\'):1；j=5(\'aabaab\'):2，故為 [-1, 0, -1, 0, 1, 2]。'
                  }
                ]
              }
            ]
          }
        ]
      }
    ]
  };
})();
