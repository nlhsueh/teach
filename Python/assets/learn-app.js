/* NLH Teach · Python Interactive Learning Platform Controller
 * Features:
 * - Top Chapter Index + Left Unit/Video/Lecture/Lab Index with real-time status
 * - YouTube IFrame Player API with automatic 80% completion tracking
 * - Legacy Lecture renderer with 1-click "Run in Online Lab" buttons on every code block
 * - In-browser Python Online Lab powered by Pyodide WebAssembly (supports pandas)
 * - Offering-scoped localStorage + OLearnCloud Firebase sync
 */
(function () {
  const DATA = window.PYTHON_COURSE_DATA;
  if (!DATA || !Array.isArray(DATA.chapters)) {
    console.error('[LearnApp] Missing PYTHON_COURSE_DATA');
    return;
  }

  // ===== State =====
  const state = {
    chId: DATA.chapters[0].id,
    unitId: DATA.chapters[0].units[0].id,
    itemType: 'video', // 'video' | 'lecture' | 'lab'
    videoId: DATA.chapters[0].units[0].videos[0]?.id || '',
    videoSubTab: 'lecture', // 'lecture' | 'transcript' | 'lab-preview'
    openUnits: new Set([DATA.chapters[0].units[0].id]),
    customLabCode: null,
    playbackRate: parseFloat(localStorage.getItem('nlh_py_playback_rate') || '1') || 1,
    ccEnabled: localStorage.getItem('nlh_py_cc_enabled') !== '0',
    skipIntro: localStorage.getItem('nlh_py_skip_intro') !== '0',
    transcriptQuery: '',
  };

  let progress = loadProgress();
  let ytPlayer = null;
  let ytTimer = null;
  let ytSubTimer = null;
  let ytApiReady = false;
  let lectureReadTimer = null;
  let pyodideInstance = null;
  let pyodideLoading = null;
  const loadedSubChapters = new Set();
  const SPEED_OPTIONS = [1, 1.25, 1.5, 1.75, 2];
  const INTRO_SKIP_SEC = 8;

  // ===== Progress Persistence =====
  function getScope() {
    const cfg = window.OLEARN_OFFERING;
    return (cfg && cfg.id) ? cfg.id : 'guest';
  }
  function getStoreKey() {
    return 'nlh_py_lms_progress_v1_' + getScope();
  }
  function loadProgress() {
    try {
      const raw = localStorage.getItem(getStoreKey());
      const parsed = raw ? JSON.parse(raw) : {};
      return {
        videos: parsed.videos || {},   // { [videoId]: { done: bool, pct: number } }
        lectures: parsed.lectures || {}, // { [unitId]: true }
        labs: parsed.labs || {},       // { [unitId]: true }
      };
    } catch {
      return { videos: {}, lectures: {}, labs: {} };
    }
  }
  function saveProgress() {
    try {
      localStorage.setItem(getStoreKey(), JSON.stringify(progress));
      // Mirror summary into nlh_py_chapter_progress_v2_<scope> for cloud sync compatibility
      const chSummaryKey = 'nlh_py_chapter_progress_v2_' + getScope();
      let summary = {};
      try { summary = JSON.parse(localStorage.getItem(chSummaryKey) || '{}'); } catch {}
      DATA.chapters.forEach((ch) => {
        const st = getChapterStats(ch);
        summary[ch.id] = {
          completed: st.done,
          total: st.total,
          pct: st.pct,
          updatedAt: Date.now(),
        };
      });
      localStorage.setItem(chSummaryKey, JSON.stringify(summary));
      if (window.OLearnCloud && typeof window.OLearnCloud.schedulePush === 'function') {
        window.OLearnCloud.schedulePush();
      }
    } catch (e) {
      console.warn('[LearnApp] saveProgress failed:', e);
    }
  }

  function isVideoDone(vidId) { return !!(progress.videos[vidId] && progress.videos[vidId].done); }
  function getVideoPct(vidId) { return (progress.videos[vidId] && progress.videos[vidId].pct) || 0; }
  function isLectureDone(unitId) { return !!progress.lectures[unitId]; }
  function isLabDone(unitId) { return !!progress.labs[unitId]; }

  function getUnitStats(unit) {
    let total = unit.videos.length + 2; // videos + lecture + lab
    let done = 0;
    unit.videos.forEach((v) => { if (isVideoDone(v.id)) done++; });
    if (isLectureDone(unit.id)) done++;
    if (isLabDone(unit.id)) done++;
    return { done, total, pct: total ? Math.round((done / total) * 100) : 0 };
  }

  function getChapterStats(ch) {
    let total = 0, done = 0, vidsDone = 0, vidsTotal = 0, labsDone = 0;
    ch.units.forEach((u) => {
      const s = getUnitStats(u);
      total += s.total;
      done += s.done;
      vidsTotal += u.videos.length;
      u.videos.forEach((v) => { if (isVideoDone(v.id)) vidsDone++; });
      if (isLabDone(u.id)) labsDone++;
    });
    return {
      done, total,
      pct: total ? Math.round((done / total) * 100) : 0,
      vidsDone, vidsTotal,
      labsDone, labsTotal: ch.units.length,
    };
  }

  function getOverallStats() {
    let total = 0, done = 0;
    DATA.chapters.forEach((c) => {
      const s = getChapterStats(c);
      total += s.total;
      done += s.done;
    });
    return { done, total, pct: total ? Math.round((done / total) * 100) : 0 };
  }

  // ===== Flat Navigation List (for Prev/Next) =====
  function buildFlatItems() {
    const list = [];
    DATA.chapters.forEach((ch) => {
      ch.units.forEach((u) => {
        u.videos.forEach((v) => {
          list.push({ chId: ch.id, unitId: u.id, itemType: 'video', videoId: v.id });
        });
        list.push({ chId: ch.id, unitId: u.id, itemType: 'lecture', videoId: '' });
        list.push({ chId: ch.id, unitId: u.id, itemType: 'lab', videoId: '' });
      });
    });
    return list;
  }
  const FLAT_ITEMS = buildFlatItems();

  function getCurrentFlatIndex() {
    return FLAT_ITEMS.findIndex(
      (it) =>
        it.chId === state.chId &&
        it.unitId === state.unitId &&
        it.itemType === state.itemType &&
        (state.itemType !== 'video' || it.videoId === state.videoId)
    );
  }

  function getChapter() { return DATA.chapters.find((c) => c.id === state.chId) || DATA.chapters[0]; }
  function getUnit() {
    const ch = getChapter();
    return ch.units.find((u) => u.id === state.unitId) || ch.units[0];
  }
  function getVideo() {
    const u = getUnit();
    return u.videos.find((v) => v.id === state.videoId) || u.videos[0];
  }

  // ===== Hash Routing =====
  function syncHash() {
    const parts = [state.chId, state.unitId, state.itemType];
    if (state.itemType === 'video' && state.videoId) parts.push(state.videoId);
    const nextHash = '#' + parts.join('/');
    if (window.location.hash !== nextHash) {
      history.replaceState(null, '', nextHash);
    }
  }

  function restoreFromHash() {
    const raw = window.location.hash.replace(/^#/, '');
    if (!raw) return;
    const [chId, unitId, itemType, videoId] = raw.split('/');
    const ch = DATA.chapters.find((c) => c.id === chId);
    if (!ch) return;
    state.chId = ch.id;
    const u = ch.units.find((x) => x.id === unitId) || ch.units[0];
    state.unitId = u.id;
    state.openUnits.add(u.id);
    if (itemType === 'lecture' || itemType === 'lab') {
      state.itemType = itemType;
      state.videoId = '';
    } else {
      state.itemType = 'video';
      const v = u.videos.find((x) => x.id === videoId) || u.videos[0];
      state.videoId = v ? v.id : '';
    }
  }

  // ===== Render Topbar Chapter Index & Overall Progress =====
  function renderTopbar() {
    const tabsEl = document.getElementById('chapterTabs');
    tabsEl.innerHTML = DATA.chapters.map((ch) => {
      const st = getChapterStats(ch);
      const cls = [
        'ch-tab',
        ch.id === state.chId ? 'active' : '',
        st.pct === 100 ? 'done' : st.done > 0 ? 'partial' : '',
      ].filter(Boolean).join(' ');
      return `
        <button type="button" class="${cls}" data-select-ch="${ch.id}" title="${escapeHtml(ch.title)}">
          <span class="ch-dot"></span>
          <span>${ch.num} ${escapeHtml(ch.shortTitle)}</span>
          <span class="ch-pct">${st.pct}%</span>
        </button>
      `;
    }).join('');

    const ov = getOverallStats();
    document.getElementById('overallPctText').textContent = `總進度 ${ov.pct}%`;
    document.getElementById('overallBarFill').style.width = `${ov.pct}%`;
  }

  // ===== Render Left Sidebar Index =====
  function renderSidebar() {
    const ch = getChapter();
    const st = getChapterStats(ch);

    document.getElementById('sbChBadge').textContent = `${ch.num} · ${ch.units.length} 單元`;
    document.getElementById('sbChTitle').textContent = ch.title;
    document.getElementById('sbProgressText').textContent =
      `影片 ${st.vidsDone}/${st.vidsTotal} · Lab ${st.labsDone}/${st.labsTotal}`;
    document.getElementById('sbProgressPct').textContent = `${st.pct}%`;
    document.getElementById('sbBarFill').style.width = `${st.pct}%`;

    const listEl = document.getElementById('sbList');
    listEl.innerHTML = ch.units.map((u) => {
      const ust = getUnitStats(u);
      const isOpen = state.openUnits.has(u.id);
      const vidRows = u.videos.map((v) => {
        const active = state.itemType === 'video' && state.unitId === u.id && state.videoId === v.id;
        const done = isVideoDone(v.id);
        const pct = getVideoPct(v.id);
        const icon = done ? '✅' : pct > 0 ? '◐' : '○';
        return `
          <button type="button" class="nav-item ${active ? 'active' : ''}"
            data-nav="video" data-unit="${u.id}" data-vid="${v.id}" title="${escapeHtml(v.title)}">
            <span class="nav-status">${icon}</span>
            <span class="nav-type">🎬</span>
            <span class="nav-label">${escapeHtml(v.title)}</span>
            <span class="nav-meta">${v.durationLabel}</span>
          </button>
        `;
      }).join('');

      const lecActive = state.itemType === 'lecture' && state.unitId === u.id;
      const lecIcon = isLectureDone(u.id) ? '✅' : '○';
      const labActive = state.itemType === 'lab' && state.unitId === u.id;
      const labIcon = isLabDone(u.id) ? '✅' : '○';

      return `
        <div class="unit-group ${isOpen ? 'open' : ''}" data-unit-group="${u.id}">
          <button type="button" class="unit-head" data-toggle-unit="${u.id}">
            <div class="unit-head-left">
              <span class="unit-code">${u.code}</span>
              <span class="unit-name">${escapeHtml(u.title)}</span>
            </div>
            <span class="unit-stat ${ust.done === ust.total ? 'done' : ''}">
              ${ust.done === ust.total ? '✓' : `${ust.done}/${ust.total}`}
            </span>
          </button>
          <div class="unit-items">
            ${vidRows}
            <button type="button" class="nav-item ${lecActive ? 'active' : ''}"
              data-nav="lecture" data-unit="${u.id}">
              <span class="nav-status">${lecIcon}</span>
              <span class="nav-type">📖</span>
              <span class="nav-label">單元講義與重點</span>
              <span class="nav-meta">講義</span>
            </button>
            <button type="button" class="nav-item ${labActive ? 'active' : ''}"
              data-nav="lab" data-unit="${u.id}">
              <span class="nav-status">${labIcon}</span>
              <span class="nav-type">🧪</span>
              <span class="nav-label">${escapeHtml(u.lab.title)}</span>
              <span class="nav-meta">Lab</span>
            </button>
          </div>
        </div>
      `;
    }).join('');
  }

  // ===== Render Main Workspace =====
  function clearTimers() {
    if (ytTimer) { clearInterval(ytTimer); ytTimer = null; }
    if (ytSubTimer) { clearInterval(ytSubTimer); ytSubTimer = null; }
    if (lectureReadTimer) { clearTimeout(lectureReadTimer); lectureReadTimer = null; }
    if (ytPlayer && typeof ytPlayer.destroy === 'function') {
      try { ytPlayer.destroy(); } catch {}
      ytPlayer = null;
    }
  }

  function renderWorkspace() {
    clearTimers();
    const ch = getChapter();
    const u = getUnit();
    const idx = getCurrentFlatIndex();

    // Breadcrumb & Prev/Next
    const bc = document.getElementById('wsBreadcrumb');
    let itemTitle = '';
    let isDone = false;

    if (state.itemType === 'video') {
      const v = getVideo();
      itemTitle = `🎬 ${v.title}`;
      isDone = isVideoDone(v.id);
    } else if (state.itemType === 'lecture') {
      itemTitle = `📖 ${u.code} 單元講義`;
      isDone = isLectureDone(u.id);
    } else {
      itemTitle = `🧪 ${u.lab.title}`;
      isDone = isLabDone(u.id);
    }

    bc.innerHTML = `
      <span>${ch.num}</span>
      <span>›</span>
      <span>${u.code} ${escapeHtml(u.title)}</span>
      <span>›</span>
      <strong>${escapeHtml(itemTitle)}</strong>
    `;

    const statusBtn = document.getElementById('wsStatusBtn');
    statusBtn.className = `status-pill ${isDone ? 'done' : ''}`;
    statusBtn.textContent = isDone ? '✅ 已完成（點擊可切換）' : '○ 未完成（點擊標記完成）';

    document.getElementById('btnPrev').disabled = idx <= 0;
    document.getElementById('btnNext').disabled = idx < 0 || idx >= FLAT_ITEMS.length - 1;

    const bodyEl = document.getElementById('wsBody');
    bodyEl.scrollTop = 0;

    if (state.itemType === 'video') {
      renderVideoView(bodyEl, u, getVideo());
    } else if (state.itemType === 'lecture') {
      renderLectureView(bodyEl, u);
    } else {
      renderLabView(bodyEl, u);
    }
  }

  // ----- Subtitle Loader (per-chapter lazy load) -----
  function loadChapterSubtitles(chId) {
    if (loadedSubChapters.has(chId)) return Promise.resolve();
    return new Promise((resolve) => {
      const s = document.createElement('script');
      s.src = `./data/subs/${chId}.js`;
      s.onload = () => { loadedSubChapters.add(chId); resolve(); };
      s.onerror = () => resolve();
      document.head.appendChild(s);
    });
  }

  function getVideoCues(vidId) {
    return (window.PYTHON_SUBTITLES && window.PYTHON_SUBTITLES[vidId]) || [];
  }

  function fmtSec(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }

  // ----- Video View -----
  function renderVideoView(container, u, v) {
    const pct = getVideoPct(v.id);
    const done = isVideoDone(v.id);
    const speedBtns = SPEED_OPTIONS.map((sp) => {
      const label = sp === 1 ? '1.0x' : `${sp}x`;
      return `<button type="button" class="speed-btn ${state.playbackRate === sp ? 'active' : ''}" data-set-speed="${sp}">${label}</button>`;
    }).join('');

    container.innerHTML = `
      <div class="ws-container">
        <div class="video-stage">
          <div id="ytPlayerMount"></div>
        </div>

        <div id="liveSubtitleBar" class="subtitle-bar idle ${state.ccEnabled ? '' : 'hidden'}">
          💬 播放影片後將在此即時同步顯示繁體中文字幕
        </div>

        <div class="video-controls-row">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <div class="speed-group" role="group" aria-label="播放速度">
              <span class="speed-label">⏩ 速度</span>
              ${speedBtns}
            </div>
            <button type="button" class="cc-toggle-btn ${state.ccEnabled ? 'on' : ''}" id="btnToggleCC">
              ${state.ccEnabled ? '💬 CC 字幕：開' : '💬 CC 字幕：關'}
            </button>
            <button type="button" class="cc-toggle-btn ${state.skipIntro ? 'on' : ''}" id="btnToggleSkipIntro" title="自動略過每支影片前 8 秒片頭動畫">
              ${state.skipIntro ? '⏭ 跳過片頭：開' : '⏭ 跳過片頭：關'}
            </button>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="btn primary" data-jump-lab="${u.id}">🧪 前往本單元線上 Lab</button>
          </div>
        </div>

        <div class="video-meta-bar">
          <div>
            <div class="video-title">${escapeHtml(v.title)}</div>
            <div class="video-sub">片長 ${v.durationLabel} · 觀看達 80% 自動標記完成（目前紀錄：<span id="vidPctLabel">${done ? '100%' : pct + '%'}</span>）</div>
          </div>
        </div>

        <div class="sub-tabs">
          <button type="button" class="sub-tab ${state.videoSubTab === 'lecture' ? 'active' : ''}" data-subtab="lecture">📖 配合講義重點</button>
          <button type="button" class="sub-tab ${state.videoSubTab === 'transcript' ? 'active' : ''}" data-subtab="transcript">💬 互動逐字稿（點句跳轉）</button>
          <button type="button" class="sub-tab ${state.videoSubTab === 'lab-preview' ? 'active' : ''}" data-subtab="lab-preview">🧪 本單元 Lab 任務預覽</button>
        </div>

        <div id="videoSubContent"></div>
      </div>
    `;

    document.getElementById('btnToggleCC').addEventListener('click', () => {
      state.ccEnabled = !state.ccEnabled;
      localStorage.setItem('nlh_py_cc_enabled', state.ccEnabled ? '1' : '0');
      const bar = document.getElementById('liveSubtitleBar');
      const btn = document.getElementById('btnToggleCC');
      bar.classList.toggle('hidden', !state.ccEnabled);
      btn.classList.toggle('on', state.ccEnabled);
      btn.textContent = state.ccEnabled ? '💬 CC 字幕：開' : '💬 CC 字幕：關';
    });

    document.getElementById('btnToggleSkipIntro').addEventListener('click', () => {
      state.skipIntro = !state.skipIntro;
      localStorage.setItem('nlh_py_skip_intro', state.skipIntro ? '1' : '0');
      const btn = document.getElementById('btnToggleSkipIntro');
      btn.classList.toggle('on', state.skipIntro);
      btn.textContent = state.skipIntro ? '⏭ 跳過片頭：開' : '⏭ 跳過片頭：關';
      if (ytPlayer && typeof ytPlayer.getCurrentTime === 'function' && typeof ytPlayer.seekTo === 'function') {
        const cur = ytPlayer.getCurrentTime() || 0;
        if (state.skipIntro && cur < INTRO_SKIP_SEC) {
          ytPlayer.seekTo(INTRO_SKIP_SEC, true);
        }
      }
    });

    loadChapterSubtitles(state.chId).then(() => {
      if (state.itemType === 'video' && state.videoId === v.id) {
        if (state.videoSubTab === 'transcript') renderVideoSubContent(u);
      }
    });

    renderVideoSubContent(u);
    mountYouTubePlayer(v);
  }

  function renderVideoSubContent(u) {
    const el = document.getElementById('videoSubContent');
    if (!el) return;
    if (state.videoSubTab === 'lecture') {
      el.innerHTML = `
        <div class="lecture-card lecture-prose">
          ${u.lectureHtml || '<p>本單元暫無額外講義內容。</p>'}
        </div>
      `;
      enhanceCodeBlocks(el, u.id);
    } else if (state.videoSubTab === 'transcript') {
      const v = getVideo();
      const cues = getVideoCues(v.id);
      const q = (state.transcriptQuery || '').trim().toLowerCase();
      const filtered = q ? cues.filter((c) => c[2].toLowerCase().includes(q)) : cues;
      el.innerHTML = `
        <div class="lecture-card">
          <div class="transcript-toolbar">
            <input type="search" id="transcriptSearchInput" class="transcript-search"
              placeholder="🔍 搜尋本影片字幕關鍵字（點任一句直接跳轉播放）..." value="${escapeHtml(state.transcriptQuery)}">
            <span style="font-size:0.8rem;color:var(--subtle);font-weight:700;">共 ${filtered.length} 句</span>
          </div>
          <div class="transcript-list" id="transcriptList">
            ${
              filtered.length
                ? filtered.map((c, idx) => `
                    <button type="button" class="cue-row" data-seek="${c[0]}" data-cue-start="${c[0]}" data-cue-end="${c[1]}">
                      <span class="cue-time">${fmtSec(c[0])}</span>
                      <span>${escapeHtml(c[2])}</span>
                    </button>
                  `).join('')
                : `<div style="padding:18px;text-align:center;color:var(--subtle);font-size:0.88rem;">${cues.length ? '找不到符合的字幕片段' : '字幕載入中...'}</div>`
            }
          </div>
        </div>
      `;
      const input = document.getElementById('transcriptSearchInput');
      if (input) {
        input.addEventListener('input', (ev) => {
          state.transcriptQuery = ev.target.value;
          renderVideoSubContent(u);
          const nextIn = document.getElementById('transcriptSearchInput');
          if (nextIn) { nextIn.focus(); nextIn.setSelectionRange(nextIn.value.length, nextIn.value.length); }
        });
      }
    } else {
      el.innerHTML = `
        <div class="lecture-card">
          <div class="lab-badge">🧪 線上 Python Lab</div>
          <h3 style="margin-bottom:8px;">${escapeHtml(u.lab.title)}</h3>
          <p style="color:var(--muted);margin-bottom:14px;">${escapeHtml(u.lab.goal)}</p>
          <button type="button" class="btn primary" data-jump-lab="${u.id}">🚀 立即開啟線上 Python 實作環境</button>
        </div>
      `;
    }
  }

  function applyPlaybackRate(rate) {
    state.playbackRate = rate;
    localStorage.setItem('nlh_py_playback_rate', String(rate));
    document.querySelectorAll('[data-set-speed]').forEach((b) => {
      b.classList.toggle('active', parseFloat(b.getAttribute('data-set-speed')) === rate);
    });
    if (ytPlayer && typeof ytPlayer.setPlaybackRate === 'function') {
      try { ytPlayer.setPlaybackRate(rate); } catch {}
    }
  }

  function mountYouTubePlayer(v) {
    const mount = document.getElementById('ytPlayerMount');
    if (!mount) return;

    function createPlayer() {
      if (!document.getElementById('ytPlayerMount')) return;
      const startSec = state.skipIntro ? INTRO_SKIP_SEC : 0;
      ytPlayer = new YT.Player('ytPlayerMount', {
        videoId: v.youtubeId,
        playerVars: { rel: 0, modestbranding: 1, hl: 'zh-TW', start: startSec },
        events: {
          onReady: () => {
            applyPlaybackRate(state.playbackRate);
          },
          onStateChange: (ev) => {
            if (ev.data === YT.PlayerState.PLAYING) {
              applyPlaybackRate(state.playbackRate);
              startYtPolling(v);
              startSubtitleSync(v);
            } else if (ev.data === YT.PlayerState.ENDED) {
              markVideoProgress(v.id, 100, true);
            }
          },
        },
      });
    }

    if (ytApiReady && window.YT && window.YT.Player) {
      createPlayer();
    } else {
      window._pendingYtCreate = createPlayer;
      setTimeout(() => {
        if (!ytApiReady && document.getElementById('ytPlayerMount') && !ytPlayer) {
          const startParam = state.skipIntro ? `&start=${INTRO_SKIP_SEC}` : '';
          mount.innerHTML = `<iframe src="https://www.youtube.com/embed/${v.youtubeId}?rel=0${startParam}" allowfullscreen></iframe>`;
        }
      }, 3500);
    }
  }

  function startSubtitleSync(v) {
    if (ytSubTimer) clearInterval(ytSubTimer);
    ytSubTimer = setInterval(() => {
      if (!ytPlayer || typeof ytPlayer.getCurrentTime !== 'function') return;
      const t = ytPlayer.getCurrentTime() || 0;
      const cues = getVideoCues(v.id);
      if (!cues.length) return;
      let activeCue = null;
      for (let i = 0; i < cues.length; i++) {
        if (t >= cues[i][0] && t <= cues[i][1] + 0.25) {
          activeCue = cues[i];
          break;
        }
      }
      const bar = document.getElementById('liveSubtitleBar');
      if (bar) {
        if (activeCue) {
          bar.classList.remove('idle');
          if (bar.textContent !== activeCue[2]) bar.textContent = activeCue[2];
        } else {
          bar.classList.add('idle');
          if (!bar.textContent) bar.textContent = '…';
        }
      }
      // Highlight active cue in transcript tab if open
      const list = document.getElementById('transcriptList');
      if (list && activeCue) {
        list.querySelectorAll('.cue-row').forEach((row) => {
          const st = parseFloat(row.getAttribute('data-cue-start'));
          const isCur = Math.abs(st - activeCue[0]) < 0.05;
          if (isCur && !row.classList.contains('active')) {
            row.classList.add('active');
            row.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
          } else if (!isCur && row.classList.contains('active')) {
            row.classList.remove('active');
          }
        });
      }
    }, 250);
  }

  function startYtPolling(v) {
    if (ytTimer) clearInterval(ytTimer);
    ytTimer = setInterval(() => {
      if (!ytPlayer || typeof ytPlayer.getCurrentTime !== 'function') return;
      const cur = ytPlayer.getCurrentTime() || 0;
      const dur = ytPlayer.getDuration() || v.duration || 1;
      const pct = Math.min(100, Math.round((cur / dur) * 100));
      if (pct > getVideoPct(v.id)) {
        markVideoProgress(v.id, pct, pct >= 80);
      }
    }, 2500);
  }

  function markVideoProgress(vidId, pct, done) {
    const prev = progress.videos[vidId] || { done: false, pct: 0 };
    const nextDone = prev.done || !!done;
    const nextPct = Math.max(prev.pct || 0, pct || 0);
    const changed = nextDone !== prev.done || nextPct !== prev.pct;
    progress.videos[vidId] = { done: nextDone, pct: nextDone ? Math.max(nextPct, 80) : nextPct };
    const lbl = document.getElementById('vidPctLabel');
    if (lbl) lbl.textContent = nextDone ? '100% ✅' : `${nextPct}%`;
    if (changed) {
      saveProgress();
      renderTopbar();
      renderSidebar();
      if (state.itemType === 'video' && state.videoId === vidId && nextDone) {
        const statusBtn = document.getElementById('wsStatusBtn');
        statusBtn.className = 'status-pill done';
        statusBtn.textContent = '✅ 已完成（點擊可切換）';
      }
    }
  }

  // ----- Lecture View -----
  function renderLectureView(container, u) {
    container.innerHTML = `
      <div class="ws-container">
        <div class="lecture-card lecture-prose" id="lectureProseWrap">
          ${u.lectureHtml || '<p>本單元暫無講義內容。</p>'}
        </div>
        <div style="margin-top:16px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
          <span style="font-size:0.84rem;color:var(--subtle);">💡 停留閱讀 5 秒後將自動標記本單元講義為已完成</span>
          <button type="button" class="btn primary" data-jump-lab="${u.id}">🧪 前往本單元線上 Lab →</button>
        </div>
      </div>
    `;
    enhanceCodeBlocks(document.getElementById('lectureProseWrap'), u.id);

    if (!isLectureDone(u.id)) {
      lectureReadTimer = setTimeout(() => {
        if (state.itemType === 'lecture' && state.unitId === u.id) {
          progress.lectures[u.id] = true;
          saveProgress();
          renderTopbar();
          renderSidebar();
          const statusBtn = document.getElementById('wsStatusBtn');
          statusBtn.className = 'status-pill done';
          statusBtn.textContent = '✅ 已完成（點擊可切換）';
        }
      }, 5000);
    }
  }

  // Enhance <pre><code> blocks inside lecture prose with Copy & "Run in Online Lab" buttons
  function enhanceCodeBlocks(rootEl, unitId) {
    if (!rootEl) return;
    rootEl.querySelectorAll('pre').forEach((pre) => {
      if (pre.parentElement && pre.parentElement.classList.contains('code-wrap')) return;
      const codeEl = pre.querySelector('code');
      const rawCode = (codeEl ? codeEl.textContent : pre.textContent) || '';
      const wrap = document.createElement('div');
      wrap.className = 'code-wrap';
      wrap.innerHTML = `
        <div class="code-toolbar">
          <span>python</span>
          <div class="code-toolbar-btns">
            <button type="button" class="code-mini-btn" data-copy-code>📋 複製</button>
            <button type="button" class="code-mini-btn" data-try-code="${unitId}">▶ 在線上 Lab 試跑</button>
          </div>
        </div>
      `;
      pre.parentNode.insertBefore(wrap, pre);
      wrap.appendChild(pre);

      wrap.querySelector('[data-copy-code]').addEventListener('click', (e) => {
        navigator.clipboard?.writeText(rawCode);
        e.currentTarget.textContent = '✅ 已複製';
        setTimeout(() => { e.currentTarget.textContent = '📋 複製'; }, 1400);
      });
      wrap.querySelector('[data-try-code]').addEventListener('click', () => {
        state.customLabCode = rawCode.trim() + '\n';
        navigateTo(state.chId, unitId, 'lab', '');
      });
    });
  }

  // ----- Online Lab View (Pyodide) -----
  function renderLabView(container, u) {
    const lab = u.lab;
    const codeToShow = state.customLabCode != null ? state.customLabCode : lab.starterCode;
    state.customLabCode = null;
    const pkgs = Array.isArray(lab.packages) && lab.packages.length ? lab.packages.join(', ') : 'Python 標準函式庫';

    container.innerHTML = `
      <div class="ws-container" style="max-width:1080px;">
        <div class="lab-layout">
          <div class="lab-brief">
            <div class="lab-badge">🧪 線上 Python Lab</div>
            <h2>${escapeHtml(lab.title)}</h2>
            <p>${escapeHtml(lab.goal)}</p>
            <div style="font-size:0.8rem;color:var(--subtle);margin-bottom:12px;">
              <strong>執行環境：</strong>瀏覽器內建 Pyodide（${escapeHtml(pkgs)}）
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" class="btn" id="btnToggleHint">💡 顯示提示</button>
              <button type="button" class="btn" id="btnResetLab">↺ 重設起始程式</button>
            </div>
            <div class="lab-hint-box" id="labHintBox">
              <strong>💡 提示：</strong>${escapeHtml(lab.hint || '觀察程式輸出是否符合題目要求。')}
            </div>
          </div>

          <div class="lab-ide">
            <div class="ide-bar">
              <div style="display:flex;align-items:center;gap:8px;">
                <button type="button" class="btn primary" id="btnRunPy">▶ 執行 Python (Ctrl+Enter)</button>
              </div>
              <span class="ide-status" id="pyEngineStatus">
                ${pyodideInstance ? '⚡ Pyodide 就緒' : '⏳ 按下執行時自動載入 Python 引擎'}
              </span>
            </div>
            <textarea id="labEditor" class="ide-editor" spellcheck="false"></textarea>
            <div class="ide-console-head">
              <span>終端輸出 (stdout / stderr)</span>
              <button type="button" class="code-mini-btn" id="btnClearConsole">清除輸出</button>
            </div>
            <div id="labConsole" class="ide-console">（按下「▶ 執行 Python」查看結果）</div>
            <div id="labVerdict" class="lab-verdict"></div>
          </div>
        </div>
      </div>
    `;

    const editor = document.getElementById('labEditor');
    editor.value = codeToShow;

    editor.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') {
        e.preventDefault();
        const s = editor.selectionStart, end = editor.selectionEnd;
        editor.value = editor.value.substring(0, s) + '    ' + editor.value.substring(end);
        editor.selectionStart = editor.selectionEnd = s + 4;
      } else if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        runLabCode(u);
      }
    });

    document.getElementById('btnRunPy').addEventListener('click', () => runLabCode(u));
    document.getElementById('btnResetLab').addEventListener('click', () => {
      editor.value = lab.starterCode;
      document.getElementById('labVerdict').className = 'lab-verdict';
    });
    document.getElementById('btnToggleHint').addEventListener('click', () => {
      document.getElementById('labHintBox').classList.toggle('show');
    });
    document.getElementById('btnClearConsole').addEventListener('click', () => {
      const con = document.getElementById('labConsole');
      con.className = 'ide-console';
      con.textContent = '';
      document.getElementById('labVerdict').className = 'lab-verdict';
    });
  }

  async function ensurePyodide(packages) {
    const statusEl = document.getElementById('pyEngineStatus');
    if (!pyodideInstance) {
      if (!pyodideLoading) {
        if (statusEl) statusEl.textContent = '⏳ 首次載入 Python 引擎（Pyodide）...';
        pyodideLoading = (async () => {
          if (!window.loadPyodide) {
            await new Promise((resolve, reject) => {
              const s = document.createElement('script');
              s.src = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js';
              s.onload = resolve;
              s.onerror = () => reject(new Error('無法載入 Pyodide CDN，請檢查網路連線'));
              document.head.appendChild(s);
            });
          }
          return await window.loadPyodide({
            indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/',
          });
        })();
      }
      pyodideInstance = await pyodideLoading;
    }
    if (Array.isArray(packages) && packages.length) {
      if (statusEl) statusEl.textContent = `⏳ 載入套件：${packages.join(', ')}...`;
      await pyodideInstance.loadPackage(packages);
    }
    if (statusEl) statusEl.textContent = '⚡ Pyodide 就緒';
    return pyodideInstance;
  }

  async function runLabCode(u) {
    const runBtn = document.getElementById('btnRunPy');
    const con = document.getElementById('labConsole');
    const verdict = document.getElementById('labVerdict');
    const code = document.getElementById('labEditor').value;

    runBtn.disabled = true;
    con.className = 'ide-console';
    con.textContent = '執行中...';
    verdict.className = 'lab-verdict';

    try {
      const py = await ensurePyodide(u.lab.packages || []);
      let outBuf = [];
      let errBuf = [];
      py.setStdout({ batched: (line) => outBuf.push(line) });
      py.setStderr({ batched: (line) => errBuf.push(line) });

      await py.runPythonAsync(code);

      const stdoutText = outBuf.join('\n');
      const stderrText = errBuf.join('\n');
      if (stderrText) {
        con.className = 'ide-console err';
        con.textContent = (stdoutText ? stdoutText + '\n' : '') + stderrText;
      } else {
        con.textContent = stdoutText || '（程式執行完成，無標準輸出）';
      }

      // Check expected output
      const expected = u.lab.expectedContains || [];
      const allMatched = !stderrText && expected.every((kw) => stdoutText.includes(kw));
      if (allMatched) {
        verdict.className = 'lab-verdict pass';
        verdict.textContent = '🎉 通過檢核！本單元線上 Lab 已標記為完成。';
        if (!isLabDone(u.id)) {
          progress.labs[u.id] = true;
          saveProgress();
          renderTopbar();
          renderSidebar();
          const statusBtn = document.getElementById('wsStatusBtn');
          statusBtn.className = 'status-pill done';
          statusBtn.textContent = '✅ 已完成（點擊可切換）';
        }
      } else if (expected.length) {
        verdict.className = 'lab-verdict fail';
        verdict.textContent = `ℹ️ 程式已執行，但輸出尚未符合檢核目標（預期包含：${expected.join('、')}）。`;
      }
    } catch (err) {
      con.className = 'ide-console err';
      con.textContent = String(err && err.message ? err.message : err);
      verdict.className = 'lab-verdict fail';
      verdict.textContent = '⚠️ 執行發生錯誤，請檢查上方的錯誤訊息並修改後重試。';
    } finally {
      runBtn.disabled = false;
    }
  }

  // ===== Navigation Helper =====
  function navigateTo(chId, unitId, itemType, videoId) {
    state.chId = chId;
    state.unitId = unitId;
    state.itemType = itemType;
    state.videoId = videoId || '';
    state.openUnits.add(unitId);
    syncHash();
    renderTopbar();
    renderSidebar();
    renderWorkspace();
    // On mobile, close sidebar after selecting item
    if (window.innerWidth <= 960) {
      document.getElementById('sidebar').classList.add('collapsed');
    }
  }

  // ===== Global Event Delegation =====
  document.addEventListener('click', (e) => {
    const chBtn = e.target.closest('[data-select-ch]');
    if (chBtn) {
      const ch = DATA.chapters.find((c) => c.id === chBtn.getAttribute('data-select-ch'));
      if (ch) {
        const u = ch.units[0];
        navigateTo(ch.id, u.id, 'video', u.videos[0]?.id || '');
      }
      return;
    }

    const togUnit = e.target.closest('[data-toggle-unit]');
    if (togUnit) {
      const uid = togUnit.getAttribute('data-toggle-unit');
      if (state.openUnits.has(uid)) state.openUnits.delete(uid);
      else state.openUnits.add(uid);
      renderSidebar();
      return;
    }

    const navBtn = e.target.closest('[data-nav]');
    if (navBtn) {
      const type = navBtn.getAttribute('data-nav');
      const uid = navBtn.getAttribute('data-unit');
      const vid = navBtn.getAttribute('data-vid') || '';
      navigateTo(state.chId, uid, type, vid);
      return;
    }

    const subTab = e.target.closest('[data-subtab]');
    if (subTab) {
      state.videoSubTab = subTab.getAttribute('data-subtab');
      document.querySelectorAll('.sub-tab').forEach((b) =>
        b.classList.toggle('active', b === subTab)
      );
      renderVideoSubContent(getUnit());
      return;
    }

    const jumpLab = e.target.closest('[data-jump-lab]');
    if (jumpLab) {
      navigateTo(state.chId, jumpLab.getAttribute('data-jump-lab'), 'lab', '');
      return;
    }

    const speedBtn = e.target.closest('[data-set-speed]');
    if (speedBtn) {
      applyPlaybackRate(parseFloat(speedBtn.getAttribute('data-set-speed')));
      return;
    }

    const seekBtn = e.target.closest('[data-seek]');
    if (seekBtn) {
      const sec = parseFloat(seekBtn.getAttribute('data-seek')) || 0;
      if (ytPlayer && typeof ytPlayer.seekTo === 'function') {
        ytPlayer.seekTo(sec, true);
        if (typeof ytPlayer.playVideo === 'function') ytPlayer.playVideo();
      }
      return;
    }
  });

  // Topbar & Workspace static controls
  document.getElementById('btnToggleSidebar').addEventListener('click', () => {
    document.getElementById('sidebar').classList.toggle('collapsed');
  });

  document.getElementById('btnTheme').addEventListener('click', () => {
    const isDark = document.documentElement.classList.toggle('dark');
    localStorage.setItem('nlh_py_dark', isDark ? '1' : '0');
    document.getElementById('btnTheme').textContent = isDark ? '☀️' : '🌙';
  });

  document.getElementById('btnPrev').addEventListener('click', () => {
    const idx = getCurrentFlatIndex();
    if (idx > 0) {
      const prev = FLAT_ITEMS[idx - 1];
      navigateTo(prev.chId, prev.unitId, prev.itemType, prev.videoId);
    }
  });

  document.getElementById('btnNext').addEventListener('click', () => {
    const idx = getCurrentFlatIndex();
    if (idx >= 0 && idx < FLAT_ITEMS.length - 1) {
      const next = FLAT_ITEMS[idx + 1];
      navigateTo(next.chId, next.unitId, next.itemType, next.videoId);
    }
  });

  document.getElementById('wsStatusBtn').addEventListener('click', () => {
    const u = getUnit();
    if (state.itemType === 'video') {
      const v = getVideo();
      const next = !isVideoDone(v.id);
      progress.videos[v.id] = { done: next, pct: next ? 100 : 0 };
    } else if (state.itemType === 'lecture') {
      progress.lectures[u.id] = !isLectureDone(u.id);
    } else {
      progress.labs[u.id] = !isLabDone(u.id);
    }
    saveProgress();
    renderTopbar();
    renderSidebar();
    const isDone =
      state.itemType === 'video' ? isVideoDone(getVideo().id)
      : state.itemType === 'lecture' ? isLectureDone(u.id)
      : isLabDone(u.id);
    const btn = document.getElementById('wsStatusBtn');
    btn.className = `status-pill ${isDone ? 'done' : ''}`;
    btn.textContent = isDone ? '✅ 已完成（點擊可切換）' : '○ 未完成（點擊標記完成）';
  });

  function escapeHtml(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // ===== YouTube IFrame API Loader =====
  window.onYouTubeIframeAPIReady = function () {
    ytApiReady = true;
    if (typeof window._pendingYtCreate === 'function') {
      const fn = window._pendingYtCreate;
      window._pendingYtCreate = null;
      fn();
    }
  };
  (function loadYtApi() {
    const tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    document.head.appendChild(tag);
  })();

  // ===== Init =====
  if (localStorage.getItem('nlh_py_dark') === '1') {
    document.documentElement.classList.add('dark');
    document.getElementById('btnTheme').textContent = '☀️';
  }
  restoreFromHash();
  renderTopbar();
  renderSidebar();
  renderWorkspace();

  if (window.OLearnCloud) {
    window.OLearnCloud.mount('#cloudMount', 'compact');
  }
})();
