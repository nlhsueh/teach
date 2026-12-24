/* Data Structures (DS) Pure-HTML Manga Slide Engine (Zero Marp!) */
(function () {
  function initDSDeck() {
    const allSlides = Array.from(document.querySelectorAll('main.deck-stage > section.slide'));
    if (!allSlides.length) return;

    /* Optional ?range=start-end (1-indexed inclusive) for splitting a chapter into multiple LMS units */
    let slides = allSlides;
    const rangeMatch = window.location.search.match(/[?&]range=(\d+)(?:-(\d+))?/);
    if (rangeMatch) {
      const start = Math.max(1, parseInt(rangeMatch[1], 10));
      const end = Math.min(allSlides.length, rangeMatch[2] ? parseInt(rangeMatch[2], 10) : start);
      if (start <= end) {
        slides = [];
        allSlides.forEach((s, idx) => {
          const n = idx + 1;
          if (n >= start && n <= end) slides.push(s);
          else s.remove();
        });
      }
    }
    if (!slides.length) return;

    const isEn = document.documentElement.lang.toLowerCase().startsWith('en');
    const counter = document.getElementById('slideCounter');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const progressFill = document.getElementById('progressFill');
    const progressTrack = document.getElementById('progressTrack');
    const jumpBtn = document.getElementById('jumpBtn');
    const jumpMenu = document.getElementById('jumpMenu');
    const langBtn = document.getElementById('langSwitchBtn');
    const stage = document.querySelector('main.deck-stage');
    const topRight = document.querySelector('.topbar-right');
    const bottomBar = document.querySelector('.deck-bottombar');
    const isEmbedded = (window.self !== window.top) || /[?&]embed=1\b/.test(window.location.search);
    if (isEmbedded) document.body.classList.add('is-embedded');

    /* --- 1. Dark / Light Mode Toggle (Hotkey: D, persisted; synced with LMS when embedded) --- */
    const DARK_KEY = 'nlh_ds_dark_v1';
    function applyDark(isDark) {
      document.body.classList.toggle('dark-mode', isDark);
      const db = document.getElementById('dsDarkBtn');
      if (db) db.textContent = isDark ? (isEn ? '☀️ Light' : '☀️ 淺色') : (isEn ? '🌙 Dark' : '🌙 深色');
    }
    if (!isEmbedded && topRight && !document.getElementById('dsDarkBtn')) {
      const darkBtn = document.createElement('button');
      darkBtn.type = 'button';
      darkBtn.id = 'dsDarkBtn';
      darkBtn.className = 'tb-btn';
      darkBtn.title = isEn ? 'Toggle Dark/Light mode (Hotkey: D)' : '切換深色／淺色護眼模式（快捷鍵 D）';
      darkBtn.addEventListener('click', () => {
        const next = !document.body.classList.contains('dark-mode');
        try { localStorage.setItem(DARK_KEY, next ? '1' : '0'); } catch (_) {}
        applyDark(next);
      });
      topRight.insertBefore(darkBtn, counter || null);
    }
    try {
      const initDark = isEmbedded
        ? localStorage.getItem('nlh_lms_dark') === '1'
        : localStorage.getItem(DARK_KEY) === '1';
      applyDark(initDark);
    } catch (_) { applyDark(false); }
    window.addEventListener('message', (e) => {
      if (e.data && e.data.type === 'lms-theme') applyDark(!!e.data.dark);
    });

    /* --- 2. Floating Side < / > Arrows on Stage --- */
    let sidePrevBtn = null, sideNextBtn = null;
    if (stage && !stage.querySelector('.side-prev')) {
      sidePrevBtn = document.createElement('button');
      sidePrevBtn.type = 'button';
      sidePrevBtn.className = 'side-nav-btn side-prev';
      sidePrevBtn.innerHTML = '&#8249;';
      sidePrevBtn.title = isEn ? 'Previous slide (←)' : '上一頁 (←)';
      sidePrevBtn.addEventListener('click', () => showSlide(current - 1));
      sideNextBtn = document.createElement('button');
      sideNextBtn.type = 'button';
      sideNextBtn.className = 'side-nav-btn side-next';
      sideNextBtn.innerHTML = '&#8250;';
      sideNextBtn.title = isEn ? 'Next slide (→)' : '下一頁 (→)';
      sideNextBtn.addEventListener('click', () => showSlide(current + 1));
      stage.insertBefore(sidePrevBtn, stage.firstChild);
      stage.appendChild(sideNextBtn);
    }

    /* --- 3. Bottom Bar Prev/Next Chapter Buttons + Clickable Dot Strip --- */
    const CHAPTER_ORDER = [
      { id: '00', tw: 'slide00t_c_review.html', en: 'slide00e_c_review.html' },
      { id: '01', tw: 'slide01t_intro.html', en: 'slide01e_intro.html' },
      { id: '02', tw: 'slide02t_arrays.html', en: 'slide02e_arrays.html' },
      { id: '03', tw: 'slide03t_stacks_queues.html', en: 'slide03e_stacks_queues.html' },
      { id: '04', tw: 'slide04t_linked_lists.html', en: 'slide04e_linked_lists.html' }
    ];
    if (!isEmbedded && bottomBar && !document.getElementById('prevChapBtn')) {
      const fn = (window.location.pathname.split('/').pop() || '').toLowerCase();
      const chIdx = CHAPTER_ORDER.findIndex((c) => fn === c.tw || fn === c.en);
      const prevCh = (chIdx > 0) ? CHAPTER_ORDER[chIdx - 1] : null;
      const nextCh = (chIdx >= 0 && chIdx < CHAPTER_ORDER.length - 1) ? CHAPTER_ORDER[chIdx + 1] : null;

      const prevChBtn = document.createElement('a');
      prevChBtn.id = 'prevChapBtn';
      prevChBtn.className = 'tb-btn';
      prevChBtn.textContent = isEn ? '« Prev Ch' : '« 上一章';
      if (prevCh) prevChBtn.href = isEn ? prevCh.en : prevCh.tw;
      else { prevChBtn.style.opacity = '0.4'; prevChBtn.style.pointerEvents = 'none'; prevChBtn.href = '#'; }

      const nextChBtn = document.createElement('a');
      nextChBtn.id = 'nextChapBtn';
      nextChBtn.className = 'tb-btn';
      nextChBtn.textContent = isEn ? 'Next Ch »' : '下一章 »';
      if (nextCh) nextChBtn.href = isEn ? nextCh.en : nextCh.tw;
      else { nextChBtn.style.opacity = '0.4'; nextChBtn.style.pointerEvents = 'none'; nextChBtn.href = '#'; }

      bottomBar.insertBefore(prevChBtn, prevBtn || bottomBar.firstChild);
      bottomBar.appendChild(nextChBtn);
    }

    /* Replace solid bar with clickable dot strip like oLearn/Python */
    let dotButtons = [];
    if (progressTrack) {
      const dotWrap = document.createElement('div');
      dotWrap.className = 'ds-dot-strip';
      slides.forEach((s, i) => {
        const d = document.createElement('button');
        d.type = 'button';
        d.className = 'ds-dot';
        if (s.classList.contains('slide-ccq')) d.classList.add('dot-ccq');
        else if (s.classList.contains('slide-sim')) d.classList.add('dot-sim');
        else if (s.classList.contains('slide-quiz')) d.classList.add('dot-quiz');
        d.title = '#' + (i + 1) + ' ' + (s.dataset.title || '');
        d.addEventListener('click', () => showSlide(i));
        dotWrap.appendChild(d);
        dotButtons.push(d);
      });
      progressTrack.replaceWith(dotWrap);
    }

    let current = 0;

    function parseHash() {
      const m = window.location.hash.match(/^#(\d+)$/);
      if (!m) return 0;
      const idx = parseInt(m[1], 10) - 1;
      return Math.max(0, Math.min(slides.length - 1, idx));
    }

    function showSlide(idx, updateHash) {
      current = Math.max(0, Math.min(slides.length - 1, idx));
      slides.forEach((s, i) => s.classList.toggle('active', i === current));
      if (counter) counter.textContent = (current + 1) + ' / ' + slides.length;
      if (prevBtn) prevBtn.disabled = (current === 0);
      if (nextBtn) nextBtn.disabled = (current === slides.length - 1);
      if (sidePrevBtn) sidePrevBtn.disabled = (current === 0);
      if (sideNextBtn) sideNextBtn.disabled = (current === slides.length - 1);
      if (progressFill) progressFill.style.width = (((current + 1) / slides.length) * 100).toFixed(2) + '%';
      dotButtons.forEach((d, i) => {
        d.classList.toggle('is-current', i === current);
        if (i <= current) d.classList.add('is-visited');
      });
      if (jumpMenu) {
        jumpMenu.querySelectorAll('.jump-item').forEach((it, i) => it.classList.toggle('current', i === current));
      }
      if (updateHash !== false) {
        history.replaceState(null, '', '#' + (current + 1));
      }
      window.scrollTo({ top: 0, behavior: 'instant' });
    }

    /* Build Chapter Jump Dropdown */
    if (jumpMenu) {
      jumpMenu.innerHTML = '';
      slides.forEach((s, i) => {
        const title = s.dataset.title || ('Slide ' + (i + 1));
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'jump-item';
        btn.innerHTML = '<span style="font-family:monospace;font-weight:800;color:#4f46e5;margin-right:6px;">#' + String(i + 1).padStart(2, '0') + '</span><span></span>';
        btn.querySelectorAll('span')[1].textContent = title;
        btn.addEventListener('click', () => {
          jumpMenu.classList.remove('open');
          showSlide(i);
        });
        jumpMenu.appendChild(btn);
      });
    }

    if (jumpBtn && jumpMenu) {
      jumpBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        jumpMenu.classList.toggle('open');
      });
      document.addEventListener('click', (e) => {
        if (!e.target.closest('.jump-wrap')) jumpMenu.classList.remove('open');
      });
    }

    /* Bilingual EN <-> TW Same-Slide Switcher */
    if (langBtn) {
      langBtn.addEventListener('click', (e) => {
        e.preventDefault();
        const loc = window.location;
        const swapped = loc.pathname.replace(/(slide\d+)([et])(_[^/]*\.html)$/i, (_, p1, lang, p3) =>
          p1 + (lang.toLowerCase() === 't' ? 'e' : 't') + p3
        );
        if (swapped !== loc.pathname) {
          window.location.href = swapped + (loc.search || '') + '#' + (current + 1);
        }
      });
    }

    /* Hash link jumps inside Outline slides */
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href^="#"]');
      if (!a) return;
      const m = a.getAttribute('href').match(/^#(\d+)$/);
      if (m) {
        e.preventDefault();
        showSlide(parseInt(m[1], 10) - 1);
      }
    });

    if (prevBtn) prevBtn.addEventListener('click', () => showSlide(current - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => showSlide(current + 1));
    if (progressTrack) {
      progressTrack.addEventListener('click', (e) => {
        const rect = progressTrack.getBoundingClientRect();
        const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        showSlide(Math.floor(ratio * slides.length));
      });
    }

    document.addEventListener('keydown', (e) => {
      if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
      if (e.key === 'Escape') {
        document.querySelectorAll('.ds-zoom-overlay').forEach((o) => o.remove());
        return;
      }
      if (document.querySelector('.ds-zoom-overlay')) return;
      if (e.key === 'd' || e.key === 'D') {
        const next = !document.body.classList.contains('dark-mode');
        try { localStorage.setItem(DARK_KEY, next ? '1' : '0'); } catch (_) {}
        applyDark(next);
        return;
      }
      if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); showSlide(current + 1); }
      else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); showSlide(current - 1); }
    });

    window.addEventListener('hashchange', () => showSlide(parseHash(), false));
    showSlide(parseHash(), false);

    /* Centered Full-Slide Click-to-Zoom */
    document.addEventListener('click', (e) => {
      if (e.target.closest('.ds-zoom-overlay')) {
        e.stopPropagation();
        document.querySelectorAll('.ds-zoom-overlay').forEach((o) => o.remove());
        return;
      }
      const target = e.target.closest('svg.diagram-svg, pre.ds-code, .panel pre, .panel img:not(.emoji)');
      if (!target || target.closest('.cast-avatar')) return;
      e.stopPropagation();
      document.querySelectorAll('.ds-zoom-overlay').forEach((o) => o.remove());
      const overlay = document.createElement('div');
      overlay.className = 'ds-zoom-overlay';
      const stage = document.createElement('div');
      const isCode = target.tagName.toLowerCase() === 'pre';
      stage.className = 'ds-zoom-stage' + (isCode ? ' is-code-stage' : '');
      stage.appendChild(target.cloneNode(true));
      overlay.appendChild(stage);
      document.body.appendChild(overlay);
    });

    /* Per-Section CCQ Engine */
    document.querySelectorAll('.ccq-box').forEach((box) => {
      if (box.dataset.ccqReady) return;
      box.dataset.ccqReady = 'true';
      const ul = box.querySelector('ul');
      if (!ul) return;
      const correctLetter = (box.dataset.answer || '').trim().toUpperCase();
      const explainText = box.dataset.explain || '';
      const optList = document.createElement('div');
      optList.className = 'ccq-options';
      const feedback = document.createElement('div');
      feedback.className = 'ccq-feedback';
      const buttons = [];
      ul.querySelectorAll('li').forEach((li) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'ccq-opt-btn';
        btn.innerHTML = li.innerHTML;
        const letter = (li.textContent.trim().charAt(0) || '').toUpperCase();
        btn.dataset.letter = letter;
        btn.addEventListener('click', () => {
          const ok = (letter === correctLetter);
          if (ok) {
            buttons.forEach((b) => b.classList.remove('is-correct', 'is-wrong'));
            btn.classList.add('is-correct');
            feedback.className = 'ccq-feedback is-visible';
            feedback.innerHTML = (isEn ? '✅ Correct! ' : '✅ 答對了！') + explainText;
          } else {
            btn.classList.add('is-wrong');
            feedback.className = 'ccq-feedback is-visible is-error-box';
            feedback.textContent = isEn
              ? '❌ Not quite! Think carefully and try another option.'
              : '❌ 再想想看！這不是正確答案，請重新思考後再試一次。';
          }
        });
        buttons.push(btn);
        optList.appendChild(btn);
      });
      ul.replaceWith(optList);
      box.appendChild(feedback);
    });

    /* 10-Question Auto-Graded Retakeable Quiz Engine */
    document.querySelectorAll('.chapter-quiz').forEach((root) => {
      if (root.dataset.quizReady) return;
      root.dataset.quizReady = 'true';
      const dataEl = root.querySelector('.cq-data');
      if (!dataEl) return;
      const questions = JSON.parse(dataEl.textContent);
      let cur = 0, answers = new Array(questions.length).fill(-1), graded = false;
      const topbar = document.createElement('div'); topbar.className = 'cq-topbar';
      const pills = document.createElement('div'); pills.className = 'cq-nav-pills';
      const scoreBadge = document.createElement('div'); scoreBadge.className = 'cq-score-badge';
      topbar.appendChild(pills); topbar.appendChild(scoreBadge);
      const body = document.createElement('div'); body.className = 'cq-body';
      const footer = document.createElement('div'); footer.className = 'cq-footer';
      root.innerHTML = ''; root.appendChild(topbar); root.appendChild(body); root.appendChild(footer);

      function renderQuiz() {
        pills.innerHTML = '';
        questions.forEach((item, idx) => {
          const p = document.createElement('button');
          p.type = 'button'; p.className = 'cq-pill';
          if (idx === cur) p.classList.add('is-current');
          if (graded) p.classList.add(answers[idx] === item.ans ? 'is-right' : 'is-wrong');
          else if (answers[idx] !== -1) p.classList.add('is-answered');
          p.textContent = String(idx + 1);
          p.addEventListener('click', () => { cur = idx; renderQuiz(); });
          pills.appendChild(p);
        });
        const doneCount = answers.filter((a) => a !== -1).length;
        if (graded) {
          const score = questions.reduce((acc, item, i) => acc + (answers[i] === item.ans ? 1 : 0), 0);
          scoreBadge.textContent = (isEn ? 'Score: ' : '總分：') + score + ' / ' + questions.length + ' (' + Math.round(score * 100 / questions.length) + '%)';
        } else {
          scoreBadge.textContent = (isEn ? 'Answered: ' : '已作答：') + doneCount + ' / ' + questions.length;
        }
        const qObj = questions[cur];
        body.innerHTML = '<div class="cq-question-text"></div><div class="cq-options"></div><div class="cq-explain"></div>';
        body.querySelector('.cq-question-text').textContent = qObj.q;
        const optsDiv = body.querySelector('.cq-options');
        qObj.opts.forEach((optText, oIdx) => {
          const ob = document.createElement('button'); ob.type = 'button'; ob.className = 'cq-opt'; ob.textContent = optText;
          if (answers[cur] === oIdx) ob.classList.add('is-selected');
          if (graded) {
            if (oIdx === qObj.ans) ob.classList.add('is-right');
            else if (answers[cur] === oIdx) ob.classList.add('is-wrong');
          }
          ob.addEventListener('click', () => { if (graded) return; answers[cur] = oIdx; renderQuiz(); });
          optsDiv.appendChild(ob);
        });
        const expDiv = body.querySelector('.cq-explain');
        if (graded) {
          expDiv.classList.add('is-visible');
          expDiv.textContent = (isEn ? '💡 Explanation: ' : '💡 解析：') + qObj.exp;
        }
        footer.innerHTML = '';
        const leftG = document.createElement('div'); leftG.style.display = 'flex'; leftG.style.gap = '8px';
        const prevB = document.createElement('button'); prevB.type = 'button'; prevB.className = 'sim-btn';
        prevB.textContent = isEn ? '← Prev' : '← 上一題'; prevB.disabled = (cur === 0);
        prevB.addEventListener('click', () => { if (cur > 0) { cur--; renderQuiz(); } });
        const nextB = document.createElement('button'); nextB.type = 'button'; nextB.className = 'sim-btn';
        nextB.textContent = isEn ? 'Next →' : '下一題 →'; nextB.disabled = (cur === questions.length - 1);
        nextB.addEventListener('click', () => { if (cur < questions.length - 1) { cur++; renderQuiz(); } });
        leftG.appendChild(prevB); leftG.appendChild(nextB);

        const rightG = document.createElement('div'); rightG.style.display = 'flex'; rightG.style.gap = '8px';
        const submitB = document.createElement('button'); submitB.type = 'button'; submitB.className = 'sim-btn primary';
        submitB.textContent = isEn ? '✅ Submit & Grade' : '✅ 送出計分'; submitB.disabled = graded;
        submitB.addEventListener('click', () => { graded = true; renderQuiz(); });
        const resetB = document.createElement('button'); resetB.type = 'button'; resetB.className = 'sim-btn';
        resetB.textContent = isEn ? '↺ Practice Again' : '↺ 重新自我練習';
        resetB.addEventListener('click', () => { answers = new Array(questions.length).fill(-1); graded = false; cur = 0; renderQuiz(); });
        rightG.appendChild(submitB); rightG.appendChild(resetB);
        footer.appendChild(leftG); footer.appendChild(rightG);
      }
      renderQuiz();
    });

    /* --- Simulator 0: App. C Stack/Heap Memory --- */
    const cSim = document.getElementById('c-mem-sim');
    if (cSim) {
      let st = { p: 'NULL', q: 'NULL', alloc: false, val: '???' };
      function drawC(msg) {
        document.getElementById('sim-stack-view').innerHTML =
          '<div style="background:#fff;border:2px solid #4f46e5;border-radius:8px;padding:8px 12px;display:flex;justify-content:space-between;"><span>int *p (0x1008)</span><strong style="color:' + (st.p === '0x5000' && !st.alloc ? '#dc2626' : '#4f46e5') + '">' + st.p + (st.p === '0x5000' && !st.alloc ? ' (Dangling!)' : '') + '</strong></div>' +
          '<div style="background:#fff;border:2px solid #0284c7;border-radius:8px;padding:8px 12px;display:flex;justify-content:space-between;"><span>int *q (0x1010)</span><strong style="color:' + (st.q === '0x5000' && !st.alloc ? '#dc2626' : '#0284c7') + '">' + st.q + (st.q === '0x5000' && !st.alloc ? ' (Dangling!)' : '') + '</strong></div>';
        document.getElementById('sim-heap-view').innerHTML = st.alloc
          ? '<div style="background:#fff;border:2px solid #16a34a;border-radius:8px;padding:12px;display:flex;justify-content:space-between;"><span>0x5000 [4 bytes]</span><strong style="color:#166534;font-size:1.2rem;">' + st.val + '</strong></div>'
          : '<div style="background:#f1f5f9;border:2px dashed #94a3b8;border-radius:8px;padding:12px;color:#64748b;text-align:center;">0x5000 [' + (isEn ? 'Unallocated / Freed' : '未配置 / 已釋放') + ']</div>';
        if (msg) document.getElementById('sim-c-status').textContent = msg;
      }
      drawC();
      cSim.querySelectorAll('[data-act]').forEach((b) => b.addEventListener('click', () => {
        const a = b.dataset.act;
        if (a === 'malloc') { st.alloc = true; st.val = isEn ? '??? (garbage)' : '??? (垃圾值)'; st.p = '0x5000'; drawC(isEn ? '✅ malloc allocated 0x5000; p = 0x5000.' : '✅ malloc 配置 0x5000，p 指向 0x5000。'); }
        else if (a === 'set42') { if (st.p !== '0x5000' || !st.alloc) drawC(isEn ? '❌ Segfault! Allocate first.' : '❌ 區段錯誤！請先執行 malloc。'); else { st.val = '42'; drawC('✅ *p = 42 寫入 0x5000。'); } }
        else if (a === 'alias') { st.q = st.p; drawC('🔗 q = p ➔ ' + st.p); }
        else if (a === 'free') { if (!st.alloc) drawC('⚠️ Double Free!'); else { st.alloc = false; st.val = 'Freed'; drawC(isEn ? '⚠️ free(p) freed 0x5000, but p & q STILL hold 0x5000 (Dangling)!' : '⚠️ free(p) 已釋放 0x5000，但 p 與 q 仍殘留舊位址（懸空指標）！'); } }
        else if (a === 'useq') { if (st.q === 'NULL') drawC('❌ NULL dereference!'); else if (!st.alloc) drawC('🚨 USE-AFTER-FREE! *q = 99 寫入已釋放位址！'); else { st.val = '99'; drawC('✅ *q = 99'); } }
        else if (a === 'nullify') { st.p = 'NULL'; st.q = 'NULL'; drawC('🛡️ p = q = NULL，安全消除懸空指標！'); }
        else if (a === 'reset') { st = { p: 'NULL', q: 'NULL', alloc: false, val: '???' }; drawC(isEn ? '↺ Reset.' : '↺ 已重設模擬器！'); }
      }));
    }

    /* --- Simulator 1A: Ch01 Selection Sort & Binary Search --- */
    const algoSim = document.getElementById('ch01-algo-sim');
    if (algoSim) {
      let mode = 'sel', steps = [], stepIdx = 0, timer = null;
      function buildSel() {
        const a = [29, 10, 14, 37, 13, 22], res = [{ arr: a.slice(), sorted: 0, active: -1, min: -1, msg: isEn ? 'Initial unsorted array [29, 10, 14, 37, 13, 22].' : '初始陣列 [29, 10, 14, 37, 13, 22]。' }];
        for (let i = 0; i < a.length - 1; i++) {
          let m = i;
          for (let j = i + 1; j < a.length; j++) {
            if (a[j] < a[m]) m = j;
            res.push({ arr: a.slice(), sorted: i, active: j, min: m, msg: `Pass i=${i}: compare a[${j}]=${a[j]} vs min a[${m}]=${a[m]}` });
          }
          [a[i], a[m]] = [a[m], a[i]];
          res.push({ arr: a.slice(), sorted: i + 1, active: -1, min: -1, msg: `✅ Swap a[${i}] ⇄ a[${m}]` });
        }
        res.push({ arr: a.slice(), sorted: a.length, active: -1, min: -1, msg: isEn ? '🎉 Selection Sort complete (15 comparisons)!' : '🎉 選擇排序完成（共 15 次比較）！' });
        return res;
      }
      function buildBin() {
        const a = [10, 13, 14, 22, 29, 37, 45, 58], target = 29, res = [{ arr: a.slice(), l: 0, r: 7, mid: -1, found: -1, msg: isEn ? 'Sorted array, target = 29, range [0..7].' : '已排序陣列，尋找目標 29，區間 [0..7]。' }];
        let l = 0, r = 7, cmp = 0;
        while (l <= r) {
          const mid = Math.floor((l + r) / 2); cmp++;
          if (a[mid] === target) { res.push({ arr: a.slice(), l, r, mid, found: mid, msg: `🎉 #${cmp}: mid=${mid}, a[${mid}]=29 Found!` }); break; }
          if (a[mid] < target) { res.push({ arr: a.slice(), l, r, mid, found: -1, msg: `#${cmp}: a[${mid}]=${a[mid]} < 29 ➔ left=${mid + 1}` }); l = mid + 1; }
          else { res.push({ arr: a.slice(), l, r, mid, found: -1, msg: `#${cmp}: a[${mid}]=${a[mid]} > 29 ➔ right=${mid - 1}` }); r = mid - 1; }
        }
        return res;
      }
      function drawAlgo() {
        const s = steps[stepIdx], bars = document.getElementById('algo-bars'), maxV = Math.max(...s.arr);
        bars.innerHTML = s.arr.map((v, i) => {
          let cls = 'sim-bar';
          if (mode === 'sel') { if (i < s.sorted) cls += ' is-sorted'; else if (i === s.min) cls += ' is-min'; else if (i === s.active) cls += ' is-active'; }
          else { if (i === s.found) cls += ' is-sorted'; else if (i === s.mid) cls += ' is-active'; else if (i < s.l || i > s.r) cls += ' is-dim'; }
          return `<div class="sim-bar-wrap"><div class="${cls}" style="height:${Math.max(36, Math.round(v / maxV * 125))}px">${v}</div><div class="sim-idx">[${i}]</div></div>`;
        }).join('');
        document.getElementById('algo-status').textContent = `[${stepIdx}/${steps.length - 1}] ${s.msg}`;
      }
      function resetAlgo() { if (timer) { clearInterval(timer); timer = null; } steps = mode === 'sel' ? buildSel() : buildBin(); stepIdx = 0; drawAlgo(); }
      algoSim.querySelectorAll('[data-mode]').forEach((b) => b.addEventListener('click', () => { mode = b.dataset.mode; algoSim.querySelectorAll('[data-mode]').forEach((x) => x.classList.toggle('primary', x === b)); resetAlgo(); }));
      document.getElementById('algo-step-btn').addEventListener('click', () => { if (stepIdx < steps.length - 1) { stepIdx++; drawAlgo(); } });
      document.getElementById('algo-reset-btn').addEventListener('click', resetAlgo);
      document.getElementById('algo-auto-btn').addEventListener('click', () => { if (timer) { clearInterval(timer); timer = null; return; } timer = setInterval(() => { if (stepIdx < steps.length - 1) { stepIdx++; drawAlgo(); } else { clearInterval(timer); timer = null; } }, 700); });
      resetAlgo();
    }

    /* --- Simulator 1B: Ch01 Big-O Explorer --- */
    const bigoSim = document.getElementById('ch01-bigo-sim');
    if (bigoSim) {
      const slider = document.getElementById('bigo-n-slider'), nVal = document.getElementById('bigo-n-val'), barsEl = document.getElementById('bigo-bars');
      function drawBigO(n) {
        nVal.textContent = String(n); slider.value = String(n);
        const items = [
          { name: 'O(1)', val: 1, c: '#10b981' }, { name: 'O(log₂ n)', val: Math.round(Math.log2(n) * 10) / 10, c: '#0284c7' },
          { name: 'O(n)', val: n, c: '#4f46e5' }, { name: 'O(n log₂ n)', val: Math.round(n * Math.log2(n)), c: '#7c3aed' },
          { name: 'O(n²)', val: n * n, c: '#f59e0b' }, { name: 'O(2ⁿ)', val: Math.pow(2, n), c: '#dc2626' }
        ];
        const maxLog = Math.log10(Math.max(10, Math.pow(2, n)));
        barsEl.innerHTML = items.map((it) => {
          const pct = Math.max(4, Math.min(100, Math.round((Math.log10(Math.max(1, it.val)) / maxLog) * 100)));
          return `<div style="display:grid;grid-template-columns:125px 1fr 140px;align-items:center;gap:10px;"><strong>${it.name}</strong><div style="background:#e2e8f0;border:1.5px solid #0f172a;border-radius:999px;height:18px;overflow:hidden;"><div style="height:100%;width:${pct}%;background:${it.c};"></div></div><span style="font-family:monospace;text-align:right;font-weight:800;color:${it.c};">${it.val.toLocaleString()}</span></div>`;
        }).join('');
      }
      slider.addEventListener('input', () => drawBigO(Number(slider.value)));
      bigoSim.querySelectorAll('[data-n]').forEach((b) => b.addEventListener('click', () => drawBigO(Number(b.dataset.n))));
      drawBigO(16);
    }

    /* --- Simulator 2A: Ch02 Fast Transpose --- */
    const ftSim = document.getElementById('ch02-ft-sim');
    if (ftSim) {
      const src = [{r:0,c:0,v:15},{r:0,c:3,v:22},{r:1,c:1,v:11},{r:1,c:2,v:3},{r:2,c:3,v:-6},{r:3,c:0,v:91}];
      const rt = [0,0,0,0], sp = [1,0,0,0], b = Array(6).fill(null);
      const fSteps = [{ rt: [...rt], sp: ['?','?','?','?'], b: [...b], ai: -1, bi: -1, msg: isEn ? 'Initial 6 triplets (4×4). Ready for Pass 1.' : '初始 6 個非零三元組（4×4），準備開始 Pass 1。' }];
      src.forEach((x, i) => { rt[x.c]++; fSteps.push({ rt: [...rt], sp: ['?','?','?','?'], b: [...b], ai: i, bi: -1, msg: `Pass 1: a[${i+1}] col=${x.c} ➔ rowTerms[${x.c}]++ = ${rt[x.c]}` }); });
      for (let c = 1; c < 4; c++) sp[c] = sp[c-1] + rt[c-1];
      fSteps.push({ rt: [...rt], sp: [...sp], b: [...b], ai: -1, bi: -1, msg: `Pass 2: startingPos = [${sp.join(', ')}]` });
      const curSp = [...sp];
      src.forEach((x, i) => { const p = curSp[x.c]++; b[p-1] = { r: x.c, c: x.r, v: x.v }; fSteps.push({ rt: [...rt], sp: [...curSp], b: [...b], ai: i, bi: p-1, msg: `Pass 3: a[${i+1}] ➔ b[${p}] = (${x.c},${x.r},${x.v})` }); });
      let fIdx = 0, fTimer = null;
      function drawFT() {
        const st = fSteps[fIdx];
        document.getElementById('ft-a-view').innerHTML = src.map((x, i) => `<div style="padding:6px;border-radius:6px;text-align:center;border:1.5px solid #334155;background:${i===st.ai?'#fef3c7':'#fff'};font-weight:${i===st.ai?800:600};">a[${i+1}]:(${x.r},${x.c},${x.v})</div>`).join('');
        document.getElementById('ft-b-view').innerHTML = st.b.map((x, i) => `<div style="padding:6px;border-radius:6px;text-align:center;border:1.5px solid #334155;background:${i===st.bi?'#dcfce7':'#fff'};font-weight:${i===st.bi?800:600};">b[${i+1}]:${x?`(${x.r},${x.c},${x.v})`:'—'}</div>`).join('');
        document.getElementById('ft-aux-view').innerHTML = `<span><strong>rowTerms:</strong> [${st.rt.join(', ')}]</span> &nbsp;|&nbsp; <span><strong>startingPos:</strong> [${st.sp.join(', ')}]</span>`;
        document.getElementById('ft-status').textContent = `[${fIdx}/${fSteps.length-1}] ${st.msg}`;
      }
      drawFT();
      document.getElementById('ft-step-btn').addEventListener('click', () => { if (fIdx < fSteps.length - 1) { fIdx++; drawFT(); } });
      document.getElementById('ft-reset-btn').addEventListener('click', () => { if (fTimer) { clearInterval(fTimer); fTimer = null; } fIdx = 0; drawFT(); });
      document.getElementById('ft-auto-btn').addEventListener('click', () => { if (fTimer) { clearInterval(fTimer); fTimer = null; return; } fTimer = setInterval(() => { if (fIdx < fSteps.length - 1) { fIdx++; drawFT(); } else { clearInterval(fTimer); fTimer = null; } }, 750); });
    }

    /* --- Simulator 2B: Ch02 KMP --- */
    const kmpSim = document.getElementById('ch02-kmp-sim');
    if (kmpSim) {
      const text = 'ababcabcacbab', pat = 'abcac', fail = [-1,-1,-1,0,-1];
      const kSteps = [{ i: 0, j: 0, ok: null, msg: isEn ? 'Start at i=0, j=0.' : '從 i=0, j=0 開始配對。' }];
      let i = 0, j = 0;
      while (i < text.length && j < pat.length) {
        if (text[i] === pat[j]) { kSteps.push({ i, j, ok: true, msg: `✅ text[${i}]=='${text[i]}' ➔ i=${i+1}, j=${j+1}` }); i++; j++; }
        else if (j === 0) { kSteps.push({ i, j, ok: false, msg: `❌ Mismatch at j=0 ➔ i=${i+1}` }); i++; }
        else { const nj = fail[j-1] + 1; kSteps.push({ i, j, ok: false, msg: `⚡ Mismatch! i=${i} stays, j ➔ failure[${j-1}]+1 = ${nj}` }); j = nj; }
      }
      if (j === pat.length) kSteps.push({ i: i-1, j: j-1, ok: 'done', start: i - pat.length, msg: `🎉 Match found at index ${i - pat.length}!` });
      let kIdx = 0, kTimer = null;
      function drawKMP() {
        const st = kSteps[kIdx], shift = st.ok === 'done' ? st.start : (st.i - st.j);
        const r1 = text.split('').map((c, idx) => `<span style="display:inline-block;width:30px;text-align:center;border-radius:5px;margin:0 2px;${st.ok==='done'&&idx>=st.start&&idx<st.start+pat.length?'background:#dcfce7;font-weight:800;':(idx===st.i?(st.ok===false?'background:#fee2e2;font-weight:800;':'background:#fef3c7;font-weight:800;'):'')}">${c}</span>`).join('');
        const pad = '<span style="display:inline-block;width:34px;"></span>'.repeat(Math.max(0, shift));
        const r2 = pad + pat.split('').map((c, idx) => `<span style="display:inline-block;width:30px;text-align:center;border-radius:5px;margin:0 2px;border:1.5px solid #4f46e5;${st.ok==='done'?'background:#dcfce7;font-weight:800;':(idx===st.j?(st.ok===false?'background:#fee2e2;font-weight:800;':'background:#e0e7ff;font-weight:800;'):'')}">${c}</span>`).join('');
        document.getElementById('kmp-board').innerHTML = `<div>text: ${r1}</div><div>pat : ${r2}</div>`;
        document.getElementById('kmp-status').textContent = `[${kIdx}/${kSteps.length-1}] ${st.msg}`;
      }
      drawKMP();
      document.getElementById('kmp-step-btn').addEventListener('click', () => { if (kIdx < kSteps.length - 1) { kIdx++; drawKMP(); } });
      document.getElementById('kmp-reset-btn').addEventListener('click', () => { if (kTimer) { clearInterval(kTimer); kTimer = null; } kIdx = 0; drawKMP(); });
      document.getElementById('kmp-auto-btn').addEventListener('click', () => { if (kTimer) { clearInterval(kTimer); kTimer = null; return; } kTimer = setInterval(() => { if (kIdx < kSteps.length - 1) { kIdx++; drawKMP(); } else { clearInterval(kTimer); kTimer = null; } }, 750); });
    }

    /* --- Simulator 3A: Ch03 Stack Maze --- */
    const mazeSim = document.getElementById('ch03-maze-sim');
    if (mazeSim) {
      const maze = [[1,1,1,1,1,1],[1,0,0,1,0,1],[1,1,0,0,0,1],[1,0,0,1,1,1],[1,0,0,0,0,1],[1,1,1,1,1,1]];
      const dirs = [[0,1,'E'],[1,0,'S'],[0,-1,'W'],[-1,0,'N']];
      const vis = maze.map((r) => r.slice()), st = [{r:1,c:1,d:0}], dead = [], mSteps = [];
      vis[1][1] = 2;
      mSteps.push({ stack: st.map((x) => ({...x})), dead: [], msg: isEn ? 'Start (1,1), Goal (4,4).' : '起點 (1,1) 入棧，目標 (4,4)。' });
      while (st.length) {
        const top = st[st.length - 1];
        if (top.r === 4 && top.c === 4) { mSteps.push({ stack: st.map((x) => ({...x})), dead: [...dead], msg: isEn ? '🎉 Goal reached! Stack holds the path!' : '🎉 抵達終點！堆疊保留完整路徑！' }); break; }
        let moved = false;
        while (top.d < 4) {
          const [dr, dc, dn] = dirs[top.d++];
          if (vis[top.r + dr][top.c + dc] === 0) {
            vis[top.r + dr][top.c + dc] = 2; st.push({ r: top.r + dr, c: top.c + dc, d: 0 });
            mSteps.push({ stack: st.map((x) => ({...x})), dead: [...dead], msg: `▶ Move ${dn} to (${top.r+dr},${top.c+dc}) ➔ Push` });
            moved = true; break;
          }
        }
        if (!moved) { const pop = st.pop(); dead.push(`${pop.r},${pop.c}`); mSteps.push({ stack: st.map((x) => ({...x})), dead: [...dead], msg: `↩ Dead end (${pop.r},${pop.c}) ➔ Pop backtrack` }); }
      }
      let mIdx = 0, mTimer = null;
      function drawMaze() {
        const s = mSteps[mIdx], inSt = new Set(s.stack.map((x) => `${x.r},${x.c}`)), dSet = new Set(s.dead), cur = s.stack[s.stack.length - 1];
        let h = '';
        for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) {
          let bg = '#fff', txt = '';
          if (maze[r][c] === 1) bg = '#1e293b';
          else if (cur && cur.r === r && cur.c === c) { bg = '#f59e0b'; txt = '🐭'; }
          else if (r === 4 && c === 4) { bg = '#dcfce7'; txt = '🏁'; }
          else if (inSt.has(`${r},${c}`)) { bg = '#a7f3d0'; txt = '•'; }
          else if (dSet.has(`${r},${c}`)) { bg = '#e2e8f0'; txt = '×'; }
          h += `<div style="width:44px;height:36px;border-radius:6px;display:flex;align-items:center;justify-content:center;font-weight:800;border:1.5px solid #0f172a;background:${bg};">${txt}</div>`;
        }
        document.getElementById('maze-grid').innerHTML = h;
        document.getElementById('maze-stack-view').innerHTML = s.stack.slice().reverse().map((x, i) => `<div style="background:#fff;border:1.5px solid #4f46e5;border-radius:6px;padding:3px 8px;margin-bottom:4px;">${i===0?'👉 TOP: ':''}(${x.r}, ${x.c})</div>`).join('');
        document.getElementById('maze-status').textContent = `[${mIdx}/${mSteps.length-1}] ${s.msg}`;
      }
      drawMaze();
      document.getElementById('maze-step-btn').addEventListener('click', () => { if (mIdx < mSteps.length - 1) { mIdx++; drawMaze(); } });
      document.getElementById('maze-reset-btn').addEventListener('click', () => { if (mTimer) { clearInterval(mTimer); mTimer = null; } mIdx = 0; drawMaze(); });
      document.getElementById('maze-auto-btn').addEventListener('click', () => { if (mTimer) { clearInterval(mTimer); mTimer = null; return; } mTimer = setInterval(() => { if (mIdx < mSteps.length - 1) { mIdx++; drawMaze(); } else { clearInterval(mTimer); mTimer = null; } }, 700); });
    }

    /* --- Simulator 3B: Ch03 Infix to Postfix --- */
    const rpnSim = document.getElementById('ch03-rpn-sim');
    if (rpnSim) {
      const toks = ['a','*','(','b','+','c',')','-','d'], isp = {'(':0,'+':12,'-':12,'*':13,'/':13}, icp = {'(':20,'+':12,'-':12,'*':13,'/':13};
      const st = [], out = [], rSteps = [{ idx: -1, st: [], out: [], msg: isEn ? 'Convert a * ( b + c ) - d to Postfix.' : '轉換 a * ( b + c ) - d 為後序式。' }];
      toks.forEach((t, i) => {
        if (/^[a-z]$/.test(t)) { out.push(t); rSteps.push({ idx: i, st: [...st], out: [...out], msg: `Operand '${t}' ➔ output` }); }
        else if (t === ')') { while (st.length && st[st.length-1] !== '(') out.push(st.pop()); st.pop(); rSteps.push({ idx: i, st: [...st], out: [...out], msg: `')' ➔ pop until '('` }); }
        else { while (st.length && isp[st[st.length-1]] >= icp[t]) out.push(st.pop()); st.push(t); rSteps.push({ idx: i, st: [...st], out: [...out], msg: `Operator '${t}' (icp=${icp[t]}) ➔ push` }); }
      });
      while (st.length) out.push(st.pop());
      rSteps.push({ idx: toks.length, st: [], out: [...out], msg: `🎉 Postfix: ${out.join(' ')}` });
      let rIdx = 0, rTimer = null;
      function drawRPN() {
        const s = rSteps[rIdx];
        document.getElementById('rpn-tokens').innerHTML = toks.map((t, i) => `<span style="padding:5px 12px;border-radius:7px;border:2px solid #0f172a;background:${i===s.idx?'#fef3c7':(i<s.idx?'#e2e8f0':'#fff')};font-weight:800;">${t}</span>`).join('');
        document.getElementById('rpn-stack').textContent = s.st.length ? `[${s.st.join(' , ')}]` : '[Empty]';
        document.getElementById('rpn-out').textContent = s.out.join(' ') || '—';
        document.getElementById('rpn-status').textContent = `[${rIdx}/${rSteps.length-1}] ${s.msg}`;
      }
      drawRPN();
      document.getElementById('rpn-step-btn').addEventListener('click', () => { if (rIdx < rSteps.length - 1) { rIdx++; drawRPN(); } });
      document.getElementById('rpn-reset-btn').addEventListener('click', () => { if (rTimer) { clearInterval(rTimer); rTimer = null; } rIdx = 0; drawRPN(); });
      document.getElementById('rpn-auto-btn').addEventListener('click', () => { if (rTimer) { clearInterval(rTimer); rTimer = null; return; } rTimer = setInterval(() => { if (rIdx < rSteps.length - 1) { rIdx++; drawRPN(); } else { clearInterval(rTimer); rTimer = null; } }, 750); });
    }

    /* --- Simulator 4A: Ch04 3-Pointer Reversal --- */
    const invSim = document.getElementById('ch04-inv-sim');
    if (invSim) {
      const vals = [10, 20, 30, 40];
      const iSteps = [
        { flipped: 0, trail: -1, mid: -1, lead: 0, msg: isEn ? 'Init: middle=NULL, lead=10.' : '初始：middle=NULL，lead=10。' },
        { flipped: 1, trail: -1, mid: 0, lead: 1, msg: 'Pass 1: 10->link = NULL' },
        { flipped: 2, trail: 0, mid: 1, lead: 2, msg: 'Pass 2: 20->link = 10' },
        { flipped: 3, trail: 1, mid: 2, lead: 3, msg: 'Pass 3: 30->link = 20' },
        { flipped: 4, trail: 2, mid: 3, lead: 4, msg: '🎉 Pass 4: 40->link = 30 ➔ New head = 40!' }
      ];
      let iIdx = 0, iTimer = null;
      function drawInv() {
        const st = iSteps[iIdx];
        let html = '<strong style="color:#64748b;">NULL</strong>';
        vals.forEach((v, k) => {
          const arr = (k < st.flipped) ? '<strong style="color:#16a34a;">⬅</strong>' : (k === 0 ? '' : '<strong style="color:#4f46e5;">➔</strong>');
          const tags = [st.trail===k?'trail':'', st.mid===k?'mid':'', st.lead===k?'lead':''].filter(Boolean).join('/');
          html += `${arr}<div style="display:flex;flex-direction:column;align-items:center;"><div style="padding:10px 18px;border-radius:8px;border:2px solid #0f172a;background:${st.mid===k?'#dcfce7':(st.lead===k?'#fef3c7':'#eef2ff')};font-weight:800;">${v}</div><div style="font-size:13px;height:18px;font-weight:800;color:#dc2626;">${tags}</div></div>`;
        });
        if (st.flipped < vals.length) html += '<strong style="color:#4f46e5;">➔</strong><strong style="color:#64748b;">NULL</strong>';
        document.getElementById('inv-stage').innerHTML = html;
        document.getElementById('inv-status').textContent = `[${iIdx}/${iSteps.length-1}] ${st.msg}`;
      }
      drawInv();
      document.getElementById('inv-step-btn').addEventListener('click', () => { if (iIdx < iSteps.length - 1) { iIdx++; drawInv(); } });
      document.getElementById('inv-reset-btn').addEventListener('click', () => { if (iTimer) { clearInterval(iTimer); iTimer = null; } iIdx = 0; drawInv(); });
      document.getElementById('inv-auto-btn').addEventListener('click', () => { if (iTimer) { clearInterval(iTimer); iTimer = null; return; } iTimer = setInterval(() => { if (iIdx < iSteps.length - 1) { iIdx++; drawInv(); } else { clearInterval(iTimer); iTimer = null; } }, 800); });
    }

    /* --- Simulator 4B: Ch04 Doubly Linked Playlist --- */
    const dllSim = document.getElementById('ch04-dll-sim');
    if (dllSim) {
      let songs = ['🎵 Track 1', '🎵 Track 2', '🎵 Track 3', '🎵 Track 4'], curSong = 0, nextN = 5;
      function drawDll(msg) {
        const el = document.getElementById('dll-stage');
        el.innerHTML = songs.length
          ? '<strong style="color:#d97706;">[Header] ⇄</strong> ' + songs.map((s, i) => `<span style="padding:8px 14px;border-radius:8px;font-weight:800;border:2px solid #0f172a;background:${i===curSong?'#dcfce7':'#fff'};">${i===curSong?'▶ ':''}${s}</span>`).join(' <strong>⇄</strong> ') + ' <strong style="color:#d97706;">⇄ [Header]</strong>'
          : '<span style="color:#64748b;">[Header] ⇄ [Header]</span>';
        if (msg) document.getElementById('dll-status').textContent = msg;
      }
      drawDll();
      document.getElementById('dll-prev-btn').addEventListener('click', () => { if (!songs.length) return; curSong = (curSong - 1 + songs.length) % songs.length; drawDll('⏮ llink ➔ ' + songs[curSong]); });
      document.getElementById('dll-next-btn').addEventListener('click', () => { if (!songs.length) return; curSong = (curSong + 1) % songs.length; drawDll('⏭ rlink ➔ ' + songs[curSong]); });
      document.getElementById('dll-add-btn').addEventListener('click', () => { const n = '🎵 Track ' + (nextN++); if (!songs.length) { songs.push(n); curSong = 0; } else songs.splice(curSong + 1, 0, n); drawDll('➕ dinsert ' + n + ' (O(1))'); });
      document.getElementById('dll-del-btn').addEventListener('click', () => { if (!songs.length) return; const rm = songs.splice(curSong, 1)[0]; if (curSong >= songs.length) curSong = Math.max(0, songs.length - 1); drawDll('🗑️ ddelete ' + rm + ' (O(1))'); });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initDSDeck);
  else initDSDeck();
})();
