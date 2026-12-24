/* NLH Teach · Shared Multi-Course Interactive LMS Engine (DS / Web / etc.)
 * Features:
 * - 3-level navigation: Topbar Chapters -> Flat Unit Sidebar -> Top Sub-Page Tabs
 * - Unified sequential numbering (X.Y.1 .. X.Y.N) with concise short index labels & type icons
 * - 80% mastery full-score system (videos/slides, interactive traces/demos, quizzes, labs)
 * - Built-in renderers: slide embed, interactive demo embed, step-by-step C/JS tracer,
 *   live HTML/CSS/JS sandbox with DOM auto-checker, and anti-cue-bias self-quizzes
 * - Firebase Cloud Sync compatible with OLearnCloud & admin/teacher.html
 */
(function () {
  const DATA = window.NLH_COURSE_LMS_DATA;
  if (!DATA || !Array.isArray(DATA.chapters) || !DATA.chapters.length) return;

  const COURSE_ID = DATA.courseId || 'course';
  const state = {
    chId: DATA.chapters[0].id,
    unitId: DATA.chapters[0].units[0].id,
    subId: '',
  };

  function getScope() {
    const cfg = window.OLEARN_OFFERING;
    return (cfg && cfg.id) ? cfg.id : 'guest';
  }
  function getStoreKey() {
    return `nlh_${COURSE_ID}_lms_progress_v1_${getScope()}`;
  }
  function loadProgress() {
    try {
      const raw = localStorage.getItem(getStoreKey());
      const p = raw ? JSON.parse(raw) : {};
      return {
        done: p.done || {},       // { [subPageId]: true }
        quizzes: p.quizzes || {}, // { [subPageId_qIdx]: true }
        drafts: p.drafts || {},   // { [subPageId]: code }
      };
    } catch {
      return { done: {}, quizzes: {}, drafts: {} };
    }
  }
  let progress = loadProgress();

  function escapeHtml(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function calcMastery(done, total) {
    if (!total || total <= 0) return { done: 0, total: 0, target: 0, rawPct: 0, score: 0, full: false };
    const target = Math.max(1, Math.ceil(total * 0.8));
    const rawPct = Math.round((done / total) * 100);
    const full = done >= target || rawPct >= 80;
    const score = full ? 100 : Math.min(100, Math.round((done / (total * 0.8)) * 100));
    return { done, total, target, rawPct, score, full };
  }

  // Assign unified sequential codes X.Y.1 .. X.Y.N to every sub-page
  DATA.chapters.forEach((ch) => {
    (ch.units || []).forEach((u) => {
      (u.pages || []).forEach((p, idx) => {
        p.id = p.id || `${u.id}_p${idx + 1}`;
        p.code = `${u.code}.${idx + 1}`;
      });
    });
  });

  function isSubPageDone(p) {
    if (!p) return false;
    if (p.kind === 'quiz' && Array.isArray(p.questions) && p.questions.length) {
      return p.questions.every((_, idx) => !!progress.quizzes[`${p.id}_q${idx}`]);
    }
    return !!progress.done[p.id];
  }

  function markSubPageDone(pageId) {
    if (!pageId) return;
    if (!progress.done[pageId]) {
      progress.done[pageId] = true;
      saveProgress();
      renderAll(false);
    }
  }

  function getUnitStats(u) {
    const pages = u.pages || [];
    let done = 0;
    pages.forEach((p) => { if (isSubPageDone(p)) done++; });
    return calcMastery(done, pages.length);
  }

  function getChapterStats(ch) {
    let total = 0, done = 0;
    let slideTot = 0, slideDone = 0;
    let interTot = 0, interDone = 0;
    let quizTot = 0, quizDone = 0;
    let labTot = 0, labDone = 0;
    (ch.units || []).forEach((u) => {
      (u.pages || []).forEach((p) => {
        const d = isSubPageDone(p);
        total++;
        if (d) done++;
        if (p.kind === 'slide' || p.kind === 'reading' || p.kind === 'video') {
          slideTot++; if (d) slideDone++;
        } else if (p.kind === 'quiz') {
          quizTot++; if (d) quizDone++;
        } else if (p.kind === 'web_sandbox' || p.kind === 'lab') {
          labTot++; if (d) labDone++;
          interTot++; if (d) interDone++;
        } else {
          interTot++; if (d) interDone++;
        }
      });
    });
    const ov = calcMastery(done, total);
    return {
      done, total, pct: ov.rawPct, score: ov.score, full: ov.full,
      slide: calcMastery(slideDone, slideTot),
      inter: calcMastery(interDone, interTot),
      quiz: calcMastery(quizDone, quizTot),
      lab: calcMastery(labDone, labTot),
    };
  }

  function getOverallStats() {
    let done = 0, total = 0;
    DATA.chapters.forEach((ch) => {
      const s = getChapterStats(ch);
      done += s.done; total += s.total;
    });
    return calcMastery(done, total);
  }

  function saveProgress() {
    try {
      localStorage.setItem(getStoreKey(), JSON.stringify(progress));
      // Mirror summary into shared cloud sync key for teacher.html
      const chSummaryKey = 'nlh_py_chapter_progress_v2_' + getScope();
      let summary = {};
      try { summary = JSON.parse(localStorage.getItem(chSummaryKey) || '{}'); } catch {}
      DATA.chapters.forEach((ch) => {
        const st = getChapterStats(ch);
        summary[ch.id] = {
          completed: st.done,
          total: st.total,
          pct: st.pct,
          score: st.score,
          videosDone: st.slide.done,
          videosTotal: st.slide.total,
          videosScore: st.slide.score,
          interDone: st.inter.done,
          interTotal: st.inter.total,
          interScore: st.inter.score,
          ojDone: st.lab.done,
          ojTotal: st.lab.total,
          ojScore: st.lab.score,
          updatedAt: Date.now(),
        };
      });
      localStorage.setItem(chSummaryKey, JSON.stringify(summary));
      if (window.OLearnCloud && typeof window.OLearnCloud.schedulePush === 'function') {
        window.OLearnCloud.schedulePush();
      }
    } catch (_) {}
  }

  // Flat list for Prev / Next across all sub-pages
  const FLAT = [];
  DATA.chapters.forEach((ch) => {
    (ch.units || []).forEach((u) => {
      (u.pages || []).forEach((p) => {
        FLAT.push({ chId: ch.id, unitId: u.id, subId: p.id, label: `${p.icon || '📖'} ${p.shortLabel || p.title}` });
      });
    });
  });

  function getChapter() { return DATA.chapters.find((c) => c.id === state.chId) || DATA.chapters[0]; }
  function getUnit() {
    const ch = getChapter();
    return ch.units.find((u) => u.id === state.unitId) || ch.units[0];
  }
  function getPage() {
    const u = getUnit();
    return u.pages.find((p) => p.id === state.subId) || u.pages[0];
  }
  function getFlatIndex() {
    const p = getPage();
    return FLAT.findIndex((x) => x.chId === state.chId && x.unitId === state.unitId && x.subId === (p && p.id));
  }

  function navigateTo(chId, unitId, subId) {
    state.chId = chId;
    const ch = getChapter();
    const u = ch.units.find((x) => x.id === unitId) || ch.units[0];
    state.unitId = u.id;
    const p = (subId && u.pages.find((x) => x.id === subId)) || u.pages[0];
    state.subId = p ? p.id : '';
    const nextHash = `#${state.chId}/${state.unitId}/${state.subId}`;
    if (location.hash !== nextHash) history.replaceState(null, '', nextHash);
    renderAll(true);
    if (window.innerWidth <= 900) {
      const sb = document.getElementById('sidebar');
      if (sb) sb.classList.add('collapsed');
    }
  }

  function restoreFromHash() {
    const raw = (location.hash || '').replace(/^#/, '');
    if (!raw) {
      const ch = DATA.chapters[0];
      const u = ch.units[0];
      state.chId = ch.id;
      state.unitId = u.id;
      state.subId = u.pages[0] ? u.pages[0].id : '';
      return;
    }
    const [chId, uId, sId] = raw.split('/');
    const ch = DATA.chapters.find((c) => c.id === chId) || DATA.chapters[0];
    const u = ch.units.find((x) => x.id === uId) || ch.units[0];
    const p = u.pages.find((x) => x.id === sId) || u.pages[0];
    state.chId = ch.id; state.unitId = u.id; state.subId = p ? p.id : '';
  }

  function renderTopbar() {
    const tabsEl = document.getElementById('chapterTabs');
    if (tabsEl) {
      tabsEl.innerHTML = DATA.chapters.map((ch) => {
        const st = getChapterStats(ch);
        const dotCls = st.full ? 'done' : (st.done > 0 ? 'partial' : '');
        return `
          <button type="button" class="ch-tab ${ch.id === state.chId ? 'active' : ''}" data-select-ch="${ch.id}">
            <span class="ch-dot ${dotCls}"></span>
            <span>${escapeHtml(ch.num)} ${escapeHtml(ch.shortTitle)}</span>
          </button>
        `;
      }).join('');
    }
    const ov = getOverallStats();
    const pctEl = document.getElementById('overallPctText');
    const barEl = document.getElementById('overallBarFill');
    if (pctEl) pctEl.textContent = ov.full ? `🏆 總分 100（${ov.rawPct}%）` : `總分 ${ov.score} · ${ov.rawPct}%`;
    if (barEl) barEl.style.width = `${ov.rawPct}%`;
  }

  function renderSidebar() {
    const ch = getChapter();
    const st = getChapterStats(ch);
    document.getElementById('sbChBadge').textContent = `${ch.num} · ${ch.units.length} 節`;
    document.getElementById('sbChTitle').textContent = ch.title;
    document.getElementById('sbProgressText').textContent = st.full
      ? '🏆 本章 100 分（達 80% 滿分！）'
      : `本章得分 ${st.score} 分（達 80% 即滿分）`;
    document.getElementById('sbProgressPct').textContent = `${st.pct}%`;
    const fill = document.getElementById('sbBarFill');
    fill.style.width = `${st.pct}%`;
    fill.classList.toggle('mastered', st.full);

    const mkPill = (icon, label, m) => {
      if (!m || m.total <= 0) return '';
      return `<span class="sb-metric-pill ${m.full ? 'full' : ''}">${icon} ${label} ${m.done}/${m.total}${m.full ? ' 🏆' : ''}</span>`;
    };
    const mBox = document.getElementById('sbMetricsBox');
    if (mBox) {
      const pills = [
        mkPill('🎞️', '講義/影音', st.slide),
        mkPill('⚡', '互動', st.inter),
        mkPill('❓', '測驗', st.quiz),
      ].filter(Boolean).join('');
      const note = st.full ? '<div class="sb-mastery-note">🏆 已達 80% 滿分門檻（100 分），歡迎繼續探索！</div>' : '';
      mBox.innerHTML = `<div class="sb-metrics-grid">${pills}</div>${note}`;
    }

    const listEl = document.getElementById('sbList');
    listEl.innerHTML = ch.units.map((u) => {
      const ust = getUnitStats(u);
      const isAct = u.id === state.unitId;
      return `
        <button type="button" class="sb-unit-card ${isAct ? 'active' : ''}" data-select-unit="${u.id}">
          <div class="sb-unit-top">
            <span class="unit-code">${escapeHtml(u.code)}</span>
            <span class="unit-stat ${ust.full ? 'done' : ''}">${ust.full ? '🏆100' : `${ust.done}/${ust.total}`}</span>
          </div>
          <div class="sb-unit-title">${escapeHtml(u.title)}</div>
        </button>
      `;
    }).join('');
  }

  function buildBottomNavHtml() {
    const idx = getFlatIndex();
    const prev = idx > 0 ? FLAT[idx - 1] : null;
    const next = idx >= 0 && idx < FLAT.length - 1 ? FLAT[idx + 1] : null;
    const pBtn = prev
      ? `<button type="button" class="btn" data-nav-step="prev">← 上一頁：${escapeHtml(prev.label)}</button>`
      : '<span></span>';
    const nBtn = next
      ? `<button type="button" class="btn primary" data-nav-step="next">下一頁：${escapeHtml(next.label)} →</button>`
      : '<span></span>';
    return `<div class="ws-bottom-nav">${pBtn}${nBtn}</div>`;
  }

  function renderTraceWidget(mountEl, page) {
    const codeLines = String(page.codeText || '').split('\n');
    const steps = page.steps || [];
    let cur = 0;
    let timer = null;

    mountEl.innerHTML = `
      <div class="trace-card">
        <div class="trace-head">
          <button type="button" class="t-btn" data-tr="first">⏮ 第一步</button>
          <button type="button" class="t-btn" data-tr="prev">◀ 上一步</button>
          <button type="button" class="t-btn primary" data-tr="next">▶ 下一步</button>
          <button type="button" class="t-btn" data-tr="last">⏭ 最後一步</button>
          <button type="button" class="t-btn" data-tr="auto">▶ 自動播放</button>
          <span class="trace-step-info" data-tr-info></span>
        </div>
        <div class="trace-body">
          <div class="trace-pane">
            <div class="trace-pane-title">📍 程式碼逐行追蹤（${escapeHtml(page.lang || 'C')}）</div>
            <div class="trace-lines" data-tr-lines></div>
          </div>
          <div class="trace-pane">
            <div class="trace-pane-title">📦 變數與記憶體狀態變化</div>
            <div class="trace-vars" data-tr-vars></div>
          </div>
        </div>
        <div class="trace-out" data-tr-out></div>
      </div>
    `;

    const linesEl = mountEl.querySelector('[data-tr-lines]');
    const varsEl = mountEl.querySelector('[data-tr-vars]');
    const outEl = mountEl.querySelector('[data-tr-out]');
    const infoEl = mountEl.querySelector('[data-tr-info]');
    const autoBtn = mountEl.querySelector('[data-tr="auto"]');

    function stopAuto() {
      if (timer) { clearInterval(timer); timer = null; }
      autoBtn.textContent = '▶ 自動播放';
    }

    function draw() {
      if (!mountEl.isConnected) { stopAuto(); return; }
      const st = steps[cur];
      const prev = cur > 0 ? steps[cur - 1] : null;
      infoEl.textContent = st.line ? `第 ${st.line} 行 · 步驟 ${cur + 1}/${steps.length}` : `✅ 完成（步驟 ${cur + 1}/${steps.length}）`;
      linesEl.innerHTML = codeLines.map((ln, i) => {
        const no = i + 1;
        const act = st.line === no;
        return `<div class="trace-line ${act ? 'active' : ''}"><span class="trace-ln">${act ? '👉' : no}</span><span>${escapeHtml(ln || ' ')}</span></div>`;
      }).join('');
      const actLn = linesEl.querySelector('.trace-line.active');
      if (actLn) actLn.scrollIntoView({ block: 'nearest' });

      const noteHtml = st.note ? `<div class="trace-note">💡 ${escapeHtml(st.note)}</div>` : '';
      let arrHtml = '';
      if (Array.isArray(st.array)) {
        const hi = new Set(st.highlight || []);
        const okSet = new Set(st.sorted || []);
        arrHtml = `<div style="font-size:0.72rem;color:#94a3b8;margin-bottom:4px;font-weight:700;">${escapeHtml(st.arrayLabel || '陣列記憶體')}</div>` +
          `<div class="trace-arr">${st.array.map((v, i) => `<div class="trace-cell ${hi.has(i) ? 'hi' : (okSet.has(i) ? 'ok' : '')}"><small>[${i}]</small>${escapeHtml(v)}</div>`).join('')}</div>`;
      }
      const vars = st.vars || {};
      const prevVars = (prev && prev.vars) || {};
      const rows = Object.entries(vars).map(([k, v]) => {
        const changed = prev && String(prevVars[k]) !== String(v);
        return `<tr class="${changed ? 'changed' : ''}"><td><strong>${escapeHtml(k)}</strong></td><td>${escapeHtml(v)}</td></tr>`;
      }).join('');
      const tblHtml = rows ? `<table class="trace-tbl"><thead><tr><th>變數</th><th>數值</th></tr></thead><tbody>${rows}</tbody></table>` : '';
      varsEl.innerHTML = noteHtml + arrHtml + tblHtml;
      outEl.textContent = st.stdout ? `終端輸出：\n${st.stdout}` : '終端輸出：（目前尚未輸出）';

      // Reaching step >= 2 or end marks interactive trace done!
      if (cur >= Math.min(2, steps.length - 1)) {
        markSubPageDone(page.id);
      }
    }

    mountEl.querySelector('[data-tr="first"]').addEventListener('click', () => { stopAuto(); cur = 0; draw(); });
    mountEl.querySelector('[data-tr="prev"]').addEventListener('click', () => { stopAuto(); if (cur > 0) { cur--; draw(); } });
    mountEl.querySelector('[data-tr="next"]').addEventListener('click', () => { stopAuto(); if (cur < steps.length - 1) { cur++; draw(); } });
    mountEl.querySelector('[data-tr="last"]').addEventListener('click', () => { stopAuto(); cur = steps.length - 1; draw(); });
    autoBtn.addEventListener('click', () => {
      if (timer) { stopAuto(); return; }
      if (cur >= steps.length - 1) cur = 0;
      autoBtn.textContent = '⏸ 暫停';
      draw();
      timer = setInterval(() => {
        if (cur < steps.length - 1) { cur++; draw(); } else { stopAuto(); }
      }, 950);
    });
    draw();
  }

  function renderWebSandbox(mountEl, page) {
    const saved = progress.drafts[page.id];
    const initCode = saved != null ? saved : (page.starterCode || '');

    mountEl.innerHTML = `
      <div class="card">
        <h2>${escapeHtml(page.code)} ${escapeHtml(page.title)}</h2>
        <div class="callout">${page.goalHtml || ''}</div>
        <div class="web-sandbox">
          <div class="sb-editor-pane">
            <div class="sb-pane-bar">
              <span>✏️ HTML / CSS / JS 編輯器</span>
              <div style="display:flex;gap:6px;">
                <button type="button" class="t-btn" id="wsSbReset">↺ 重設</button>
                <button type="button" class="t-btn primary" id="wsSbRun">▶ 執行並檢核</button>
              </div>
            </div>
            <textarea class="sb-code-area" id="wsSbCode" spellcheck="false"></textarea>
          </div>
          <div class="sb-preview-pane">
            <div class="sb-pane-bar"><span>🌐 即時瀏覽器預覽</span></div>
            <iframe class="sb-preview-frame" id="wsSbFrame" sandbox="allow-scripts allow-same-origin allow-modals"></iframe>
          </div>
        </div>
        <div class="check-verdict" id="wsSbVerdict"></div>
      </div>
    `;

    const area = document.getElementById('wsSbCode');
    const frame = document.getElementById('wsSbFrame');
    const verdict = document.getElementById('wsSbVerdict');
    area.value = initCode;

    function runAndCheck(isInitial) {
      const code = area.value;
      progress.drafts[page.id] = code;
      try { localStorage.setItem(getStoreKey(), JSON.stringify(progress)); } catch (_) {}
      frame.srcdoc = code;
      if (isInitial) return;

      frame.onload = () => {
        const checks = Array.isArray(page.checks) ? page.checks : [];
        if (!checks.length) {
          verdict.className = 'check-verdict show pass';
          verdict.textContent = '✅ 程式碼已執行並更新預覽！';
          markSubPageDone(page.id);
          return;
        }
        try {
          const doc = frame.contentDocument;
          const failed = [];
          checks.forEach((chk) => {
            if (chk.selector) {
              const el = doc.querySelector(chk.selector);
              if (!el) failed.push(chk.label);
              else if (chk.textIncludes && !String(el.textContent || '').includes(chk.textIncludes)) failed.push(chk.label);
            } else if (typeof chk.fn === 'function') {
              if (!chk.fn(doc, code)) failed.push(chk.label);
            }
          });
          if (!failed.length) {
            verdict.className = 'check-verdict show pass';
            verdict.textContent = '🎉 全部 DOM 與語意檢核通過！本小節實作已完成！';
            markSubPageDone(page.id);
          } else {
            verdict.className = 'check-verdict show fail';
            verdict.textContent = `ℹ️ 尚未完全通過，請確認：${failed.join('、')}`;
          }
        } catch (err) {
          verdict.className = 'check-verdict show fail';
          verdict.textContent = '檢核發生錯誤：' + String(err && err.message ? err.message : err);
        }
      };
    }

    document.getElementById('wsSbRun').addEventListener('click', () => runAndCheck(false));
    document.getElementById('wsSbReset').addEventListener('click', () => {
      area.value = page.starterCode || '';
      verdict.className = 'check-verdict';
      runAndCheck(true);
    });
    runAndCheck(true);
  }

  function renderQuizPage(mountEl, page) {
    const qs = page.questions || [];
    const html = qs.map((q, qi) => {
      const qKey = `${page.id}_q${qi}`;
      const solved = !!progress.quizzes[qKey];
      const optsHtml = q.options.map((opt, oi) => {
        const cls = solved && oi === q.answer ? 'correct' : '';
        return `<button type="button" class="quiz-opt ${cls}" data-q-idx="${qi}" data-o-idx="${oi}" ${solved ? 'disabled' : ''}>${escapeHtml(opt)}</button>`;
      }).join('');
      const fbHtml = solved
        ? `<div class="quiz-fb show ok">🎉 答對了！${escapeHtml(q.explanation || '')}</div>`
        : `<div class="quiz-fb" id="qfb_${qi}"></div>`;
      return `
        <div class="quiz-item">
          <div class="quiz-q">Q${qi + 1}. ${escapeHtml(q.prompt)}</div>
          <div class="quiz-opts">${optsHtml}</div>
          ${fbHtml}
        </div>
      `;
    }).join('');
    mountEl.innerHTML = `<div class="card"><h2>${escapeHtml(page.code)} ${escapeHtml(page.title)}</h2>${html}</div>`;

    mountEl.querySelectorAll('.quiz-opt').forEach((btn) => {
      btn.addEventListener('click', () => {
        const qi = Number(btn.getAttribute('data-q-idx'));
        const oi = Number(btn.getAttribute('data-o-idx'));
        const q = qs[qi];
        const fb = mountEl.querySelector(`#qfb_${qi}`);
        if (oi === q.answer) {
          progress.quizzes[`${page.id}_q${qi}`] = true;
          saveProgress();
          renderAll(true);
        } else {
          btn.classList.add('wrong');
          if (fb) {
            fb.className = 'quiz-fb show err';
            fb.textContent = '❌ 這個選項不太對喔，請再想想看並重新選擇！';
          }
        }
      });
    });
  }

  function renderWorkspace() {
    const ch = getChapter();
    const u = getUnit();
    const p = getPage();
    const bc = document.getElementById('wsBreadcrumb');
    if (bc) {
      bc.innerHTML = `<span>${escapeHtml(ch.num)}</span><span>›</span><span>${escapeHtml(u.code)} ${escapeHtml(u.title)}</span><span>›</span><strong>${p.icon || '📖'} ${escapeHtml(p.code)} ${escapeHtml(p.title)}</strong>`;
    }
    const idx = getFlatIndex();
    document.getElementById('btnPrev').disabled = idx <= 0;
    document.getElementById('btnNext').disabled = idx < 0 || idx >= FLAT.length - 1;

    const tabsHtml = u.pages.length > 1
      ? `<div class="subnav-bar">${u.pages.map((item) => {
          const done = isSubPageDone(item);
          return `<button type="button" class="subnav-tab ${item.id === p.id ? 'active' : ''}" data-select-sub="${item.id}" title="${escapeHtml(item.code + ' ' + item.title)}">
            <span>${done ? '✅' : '○'}</span>
            <span>${item.icon || '📖'} ${escapeHtml(item.shortLabel || item.title)}</span>
          </button>`;
        }).join('')}</div>`
      : '';

    const bodyEl = document.getElementById('wsBody');
    bodyEl.scrollTop = 0;

    if (p.kind === 'slide') {
      const done = isSubPageDone(p);
      bodyEl.innerHTML = `
        <div class="ws-container">
          ${tabsHtml}
          <div class="frameless-slide-wrap">
            <iframe class="frameless-slide-iframe" id="wsEmbedFrame" src="${escapeHtml(p.src)}" title="${escapeHtml(p.title)}"></iframe>
          </div>
          <div class="inline-read-done-bar">
            <span>🎞️ 點畫面可用鍵盤 ← / → 翻頁</span>
            <div style="display:flex;align-items:center;gap:8px;">
              <a class="btn" href="${escapeHtml(p.src)}" target="_blank" rel="noopener" style="padding:4px 10px;font-size:0.78rem;">⛶ 新分頁全螢幕</a>
              <button type="button" class="btn ${done ? 'primary' : ''}" id="btnMarkEmbedDone">
                ${done ? '✅ 已完成本小節' : '○ 標記本小節已完成'}
              </button>
            </div>
          </div>
          ${buildBottomNavHtml()}
        </div>
      `;
      const frame = document.getElementById('wsEmbedFrame');
      if (frame) {
        frame.addEventListener('load', () => {
          try {
            frame.contentWindow.postMessage({
              type: 'lms-theme',
              dark: document.documentElement.classList.contains('dark')
            }, '*');
          } catch (_) {}
        });
      }
      document.getElementById('btnMarkEmbedDone').addEventListener('click', () => {
        progress.done[p.id] = !progress.done[p.id];
        saveProgress();
        renderAll(true);
      });
      return;
    }

    if (p.kind === 'demo') {
      const done = isSubPageDone(p);
      bodyEl.innerHTML = `
        <div class="ws-container">
          ${tabsHtml}
          <div class="card card-embed">
            <div class="card-head-row">
              <h2>${escapeHtml(p.code)} ${escapeHtml(p.title)}</h2>
              <a class="btn" href="${escapeHtml(p.src)}" target="_blank" rel="noopener" style="padding:4px 10px;font-size:0.76rem;flex-shrink:0;">⛶ 新分頁全螢幕</a>
            </div>
            ${p.introHtml || ''}
            <div class="embed-stage">
              <iframe class="embed-iframe" id="wsEmbedFrame" src="${escapeHtml(p.src)}" title="${escapeHtml(p.title)}"></iframe>
            </div>
            <div class="inline-read-done-bar">
              <span>${p.kind === 'slide' ? '🎞️ 瀏覽完投影片重點後可標記本小節完成（點畫面可用鍵盤 ← / → 翻頁）' : '🎮 操作完互動 Demo 後可標記本小節完成'}</span>
              <button type="button" class="btn ${done ? 'primary' : ''}" id="btnMarkEmbedDone">
                ${done ? '✅ 已完成本小節' : '○ 標記本小節已完成'}
              </button>
            </div>
          </div>
          ${buildBottomNavHtml()}
        </div>
      `;
      const frame = document.getElementById('wsEmbedFrame');
      if (frame) {
        frame.addEventListener('load', () => {
          try {
            frame.contentWindow.postMessage({
              type: 'lms-theme',
              dark: document.documentElement.classList.contains('dark')
            }, '*');
          } catch (_) {}
        });
      }
      document.getElementById('btnMarkEmbedDone').addEventListener('click', () => {
        progress.done[p.id] = !progress.done[p.id];
        saveProgress();
        renderAll(true);
      });
      return;
    }

    if (p.kind === 'interactive_lab' && typeof p.renderLab === 'function') {
      const done = isSubPageDone(p);
      bodyEl.innerHTML = `
        <div class="ws-container">
          ${tabsHtml}
          <div class="frameless-lab" id="interactiveLabMount"></div>
          <div class="inline-read-done-bar">
            <span>🎮 操作上方互動實驗室後會自動記錄完成，亦可手動切換狀態</span>
            <button type="button" class="btn ${done ? 'primary' : ''}" id="btnMarkLabDone">
              ${done ? '✅ 已完成本小節' : '○ 標記本小節已完成'}
            </button>
          </div>
          ${buildBottomNavHtml()}
        </div>
      `;
      p.renderLab(document.getElementById('interactiveLabMount'), () => markSubPageDone(p.id));
      document.getElementById('btnMarkLabDone').addEventListener('click', () => {
        progress.done[p.id] = !progress.done[p.id];
        saveProgress();
        renderAll(true);
      });
      return;
    }

    if (p.kind === 'video') {
      const done = isSubPageDone(p);
      const vids = Array.isArray(p.videos) ? p.videos : [];
      let activeIdx = 0;

      const renderVideoInner = () => {
        const cur = vids[activeIdx] || { title: p.title, videoId: p.videoId || '', duration: '', note: '' };
        const embedUrl = cur.videoId ? `https://www.youtube.com/embed/${encodeURIComponent(cur.videoId)}?rel=0` : '';
        const watchUrl = cur.videoId ? `https://www.youtube.com/watch?v=${encodeURIComponent(cur.videoId)}` : (p.playlistUrl || '#');
        const switcherHtml = vids.length > 1
          ? `<div class="video-switcher">${vids.map((v, i) => `
              <button type="button" class="video-item-btn ${i === activeIdx ? 'active' : ''}" data-vid-idx="${i}">
                <div class="video-item-top">
                  <span>${i === activeIdx ? '▶ 播放中' : `第 ${i + 1} 段`}</span>
                  <span>${escapeHtml(v.duration || '')}</span>
                </div>
                <div class="video-item-title">${escapeHtml(v.title)}</div>
                ${v.note ? `<div class="video-item-note">${escapeHtml(v.note)}</div>` : ''}
              </button>
            `).join('')}</div>`
          : '';

        bodyEl.innerHTML = `
          <div class="ws-container">
            ${tabsHtml}
            <div class="card">
              <div class="card-head-row">
                <h2>${escapeHtml(p.code)} ${escapeHtml(p.title)}</h2>
                <a class="btn" href="${escapeHtml(watchUrl)}" target="_blank" rel="noopener" style="padding:4px 10px;font-size:0.76rem;flex-shrink:0;">↗ YouTube 開啟</a>
              </div>
              ${p.introHtml || ''}
              ${switcherHtml}
              <div class="video-stage">
                ${embedUrl ? `<iframe src="${escapeHtml(embedUrl)}" title="${escapeHtml(cur.title)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>` : ''}
              </div>
              <div class="video-meta-bar">
                <span>🎬 目前播放：<strong>${escapeHtml(cur.title)}</strong>${cur.duration ? `（${escapeHtml(cur.duration)}）` : ''}</span>
                ${p.playlistUrl ? `<a class="btn" href="${escapeHtml(p.playlistUrl)}" target="_blank" rel="noopener" style="padding:3px 9px;font-size:0.75rem;">📺 完整播放清單（${escapeHtml(p.sourceLabel || 'YouTube')}）</a>` : ''}
              </div>
              ${p.takeawayHtml || ''}
              <div class="inline-read-done-bar">
                <span>🎬 觀看完成並對照本課程投影片重點後，可標記本小節完成</span>
                <button type="button" class="btn ${done ? 'primary' : ''}" id="btnMarkVideoDone">
                  ${done ? '✅ 已看完本小節影音' : '○ 標記本小節已觀看'}
                </button>
              </div>
            </div>
            ${buildBottomNavHtml()}
          </div>
        `;

        bodyEl.querySelectorAll('[data-vid-idx]').forEach((btn) => {
          btn.addEventListener('click', () => {
            activeIdx = Number(btn.getAttribute('data-vid-idx')) || 0;
            renderVideoInner();
          });
        });
        document.getElementById('btnMarkVideoDone')?.addEventListener('click', () => {
          progress.done[p.id] = !progress.done[p.id];
          saveProgress();
          renderAll(true);
        });
      };

      renderVideoInner();
      return;
    }

    if (p.kind === 'trace') {
      bodyEl.innerHTML = `
        <div class="ws-container">
          ${tabsHtml}
          <div class="card">
            <h2>${escapeHtml(p.code)} ${escapeHtml(p.title)}</h2>
            ${p.introHtml || ''}
            <div id="traceMount"></div>
          </div>
          ${buildBottomNavHtml()}
        </div>
      `;
      renderTraceWidget(document.getElementById('traceMount'), p);
      return;
    }

    if (p.kind === 'web_sandbox') {
      bodyEl.innerHTML = `<div class="ws-container">${tabsHtml}<div id="webSbMount"></div>${buildBottomNavHtml()}</div>`;
      renderWebSandbox(document.getElementById('webSbMount'), p);
      return;
    }

    if (p.kind === 'quiz') {
      bodyEl.innerHTML = `<div class="ws-container">${tabsHtml}<div id="quizMount"></div>${buildBottomNavHtml()}</div>`;
      renderQuizPage(document.getElementById('quizMount'), p);
      return;
    }

    // Default: reading / concept card
    const done = isSubPageDone(p);
    bodyEl.innerHTML = `
      <div class="ws-container">
        ${tabsHtml}
        <div class="card">
          <h2>${escapeHtml(p.code)} ${escapeHtml(p.title)}</h2>
          ${p.bodyHtml || ''}
        </div>
        <div class="inline-read-done-bar">
          <span>📖 本小節為觀念閱讀內容，閱讀完畢後可標記完成</span>
          <button type="button" class="btn ${done ? 'primary' : ''}" id="btnMarkReadDone">
            ${done ? '✅ 已讀完本小節' : '○ 標記本小節已讀完'}
          </button>
        </div>
        ${buildBottomNavHtml()}
      </div>
    `;
    document.getElementById('btnMarkReadDone').addEventListener('click', () => {
      progress.done[p.id] = !progress.done[p.id];
      saveProgress();
      renderAll(true);
    });
  }

  let progModalEl = null;
  function openProgressModal() {
    if (!progModalEl) {
      progModalEl = document.createElement('div');
      progModalEl.className = 'prog-modal-backdrop';
      progModalEl.addEventListener('click', (e) => {
        if (e.target === progModalEl || e.target.closest('[data-close-prog]')) progModalEl.classList.remove('open');
        const go = e.target.closest('[data-go-ch]');
        if (go) {
          progModalEl.classList.remove('open');
          const ch = DATA.chapters.find((c) => c.id === go.getAttribute('data-go-ch'));
          if (ch) navigateTo(ch.id, ch.units[0].id, '');
        }
      });
      document.body.appendChild(progModalEl);
    }
    const rows = DATA.chapters.map((ch) => {
      const st = getChapterStats(ch);
      return `
        <div class="prog-ch-row">
          <div>
            <div style="font-weight:800;font-size:0.9rem;">${escapeHtml(ch.num)} · ${escapeHtml(ch.shortTitle)} ${st.full ? '🏆' : ''}</div>
            <div style="font-size:0.76rem;color:var(--subtle);">${escapeHtml(ch.title)}</div>
          </div>
          <div>
            <div style="display:flex;justify-content:space-between;font-size:0.75rem;font-weight:700;margin-bottom:4px;">
              <span>${st.full ? '🏆 100 分（已達 80% 滿分）' : `得分 ${st.score} 分`}</span>
              <span>${st.pct}%</span>
            </div>
            <div class="sb-bar"><div class="sb-bar-fill ${st.full ? 'mastered' : ''}" style="width:${st.pct}%"></div><span class="sb-bar-tick80"></span></div>
          </div>
          <div><button type="button" class="btn primary" data-go-ch="${ch.id}">前往本章 →</button></div>
        </div>
      `;
    }).join('');
    progModalEl.innerHTML = `
      <div class="prog-modal">
        <div class="prog-modal-head">
          <h3>📊 ${escapeHtml(DATA.courseTitle)} · 各章學習進度（80% 即滿分）</h3>
          <button type="button" class="btn" data-close-prog>✕ 關閉</button>
        </div>
        ${rows}
      </div>
    `;
    progModalEl.classList.add('open');
  }

  function renderAll(withWorkspace) {
    renderTopbar();
    renderSidebar();
    if (withWorkspace) renderWorkspace();
  }

  document.addEventListener('click', (e) => {
    const chBtn = e.target.closest('[data-select-ch]');
    if (chBtn) {
      const ch = DATA.chapters.find((c) => c.id === chBtn.getAttribute('data-select-ch'));
      if (ch) navigateTo(ch.id, ch.units[0].id, '');
      return;
    }
    const uBtn = e.target.closest('[data-select-unit]');
    if (uBtn) {
      navigateTo(state.chId, uBtn.getAttribute('data-select-unit'), '');
      return;
    }
    const sBtn = e.target.closest('[data-select-sub]');
    if (sBtn) {
      navigateTo(state.chId, state.unitId, sBtn.getAttribute('data-select-sub'));
      return;
    }
    const stepBtn = e.target.closest('[data-nav-step]');
    if (stepBtn) {
      const idx = getFlatIndex();
      const target = stepBtn.getAttribute('data-nav-step') === 'prev' ? FLAT[idx - 1] : FLAT[idx + 1];
      if (target) navigateTo(target.chId, target.unitId, target.subId);
      return;
    }
  });

  document.getElementById('btnToggleSidebar')?.addEventListener('click', () => {
    document.getElementById('sidebar')?.classList.toggle('collapsed');
  });
  document.getElementById('btnTheme')?.addEventListener('click', () => {
    const dark = document.documentElement.classList.toggle('dark');
    localStorage.setItem('nlh_lms_dark', dark ? '1' : '0');
    document.getElementById('btnTheme').textContent = dark ? '☀️' : '🌙';
    const frame = document.getElementById('wsEmbedFrame');
    if (frame && frame.contentWindow) {
      try { frame.contentWindow.postMessage({ type: 'lms-theme', dark }, '*'); } catch (_) {}
    }
  });
  document.getElementById('btnProgressOverview')?.addEventListener('click', openProgressModal);
  document.getElementById('btnPrev')?.addEventListener('click', () => {
    const idx = getFlatIndex();
    if (idx > 0) navigateTo(FLAT[idx - 1].chId, FLAT[idx - 1].unitId, FLAT[idx - 1].subId);
  });
  document.getElementById('btnNext')?.addEventListener('click', () => {
    const idx = getFlatIndex();
    if (idx >= 0 && idx < FLAT.length - 1) navigateTo(FLAT[idx + 1].chId, FLAT[idx + 1].unitId, FLAT[idx + 1].subId);
  });

  if (localStorage.getItem('nlh_lms_dark') === '1') {
    document.documentElement.classList.add('dark');
    const tb = document.getElementById('btnTheme');
    if (tb) tb.textContent = '☀️';
  }
  restoreFromHash();
  renderAll(true);
  if (window.OLearnCloud) {
    window.OLearnCloud.mount('#cloudMount', 'compact');
  }
})();
