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

  // ===== Access Control (Unenrolled users can only view Ch 03 & Ch 04) =====
  const FREE_CHAPTER_IDS = new Set(['ch03', 'ch04']);
  let pendingLockedHash = '';

  function hasFullCourseAccess() {
    return !!(
      window.OLearnCloud &&
      typeof window.OLearnCloud.hasCourseAccess === 'function' &&
      window.OLearnCloud.hasCourseAccess()
    );
  }

  function isChapterUnlocked(chId) {
    return hasFullCourseAccess() || FREE_CHAPTER_IDS.has(chId);
  }

  function getDefaultUnlockedChapter() {
    return DATA.chapters.find((c) => isChapterUnlocked(c.id)) || DATA.chapters[0];
  }

  // ===== State =====
  const firstCh = getDefaultUnlockedChapter();
  const firstUnit = firstCh.units[0];
  const firstHasVideo = firstUnit.videos && firstUnit.videos.length > 0;
  const state = {
    chId: firstCh.id,
    unitId: firstUnit.id,
    itemType: firstHasVideo ? 'video' : 'lecture', // 'video' | 'lecture' | 'lab' | 'oj'
    videoId: firstHasVideo ? firstUnit.videos[0].id : '',
    subId: '',
    ojId: '',
    ojPanelTab: 'results', // 'results' | 'custom'
    videoSubTab: 'lecture', // 'lecture' | 'transcript' | 'lab-preview'
    openUnits: new Set([firstUnit.id]),
    customLabCode: null,
    playbackRate: parseFloat(localStorage.getItem('nlh_py_playback_rate') || '1') || 1,
    ccEnabled: localStorage.getItem('nlh_py_cc_enabled') !== '0',
    skipIntro: localStorage.getItem('nlh_py_skip_intro') !== '0',
    transcriptQuery: '',
  };

  let progress = loadProgress();
  let ytPlayer = null;
  let activeYtVideo = null;
  let ytTimer = null;
  let ytSubTimer = null;
  let ytApiReady = false;
  let lectureReadTimer = null;
  let pyodideInstance = null;
  let pyodideLoading = null;
  let ojWorker = null;
  let ojReqSeq = 0;
  const ojPending = new Map();
  const OJ_TIMEOUT_MS = 4000;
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
        videos: parsed.videos || {},             // { [videoId]: { done: bool, pct: number, lastSec: number } }
        lectures: parsed.lectures || {},         // { [scopeKey]: true }
        interactions: parsed.interactions || {}, // { [scopeKey]: { [itemKey]: true } }
        labs: parsed.labs || {},                 // { [unitId]: true }
        oj: parsed.oj || {},                     // { [problemId]: { done, bestScore, lastScore, verdict, code, attempts, submittedAt } }
        quizzes: parsed.quizzes || {},           // { [unitId_qIdx]: { solved: true, selected: [...] } }
        lastLoc: parsed.lastLoc || null,         // { chId, unitId, itemType, videoId, ojId }
      };
    } catch {
      return { videos: {}, lectures: {}, interactions: {}, labs: {}, oj: {}, quizzes: {}, lastLoc: null };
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
          score: st.score,
          videosDone: st.vidsDone,
          videosTotal: st.vidsTotal,
          videosScore: st.vidsMetric.score,
          interDone: st.interDone,
          interTotal: st.interTotal,
          interScore: st.interMetric.score,
          ojDone: st.ojDone,
          ojTotal: st.ojTotal,
          ojScore: st.ojMetric.score,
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
  function getVideoResumeSec(v) {
    if (!v) return 0;
    const rec = progress.videos[v.id];
    const sec = rec && typeof rec.lastSec === 'number' ? Math.floor(rec.lastSec) : 0;
    const minStart = state.skipIntro ? INTRO_SKIP_SEC : 3;
    const dur = v.duration || 0;
    if (sec <= minStart) return 0;
    if (dur > 0 && sec >= dur - 4) return 0;
    return sec;
  }
  function saveVideoTime(v, curSec, durSec) {
    if (!v || !v.id) return;
    const cur = Math.max(0, Math.floor(curSec || 0));
    const dur = durSec || v.duration || 0;
    const prev = progress.videos[v.id] || { done: false, pct: 0, lastSec: 0 };
    const nextSec = dur > 0 && cur >= dur - 4 ? 0 : cur;
    if (prev.lastSec !== nextSec) {
      progress.videos[v.id] = Object.assign({}, prev, { lastSec: nextSec });
      try { localStorage.setItem(getStoreKey(), JSON.stringify(progress)); } catch {}
    }
  }
  const _interactiveCountCache = new Map();

  function countRunnableCodeBlocksInHtml(html) {
    if (!html) return 0;
    if (_interactiveCountCache.has(html)) return _interactiveCountCache.get(html);
    // Exclude code blocks hidden inside collapsible <details> (reference solutions / hints)
    const visibleHtml = html.replace(/<details\b[\s\S]*?<\/details>/gi, '');
    let count = 0;
    const re = /<pre><code(?:\s+class="([^"]*)")?>([\s\S]*?)<\/code><\/pre>/g;
    let m;
    while ((m = re.exec(visibleHtml)) !== null) {
      const cls = m[1] || '';
      const raw = m[2]
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&amp;/g, '&')
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'");
      if (classifyCodeBlock(cls, raw).runnable) count++;
    }
    _interactiveCountCache.set(html, count);
    return count;
  }

  const _quizCountCache = new Map();

  function countSelfQuizzesInHtml(html) {
    if (!html) return 0;
    if (_quizCountCache.has(html)) return _quizCountCache.get(html);
    let count = 0;
    const re = /<details\b[^>]*>([\s\S]*?)<\/details>/gi;
    let m;
    while ((m = re.exec(html)) !== null) {
      const inner = m[1];
      const sumM = inner.match(/<summary[^>]*>([\s\S]*?)<\/summary>/i);
      const sumTxt = sumM ? sumM[1].replace(/<[^>]+>/g, '') : '';
      if (/參考解答|Solution/i.test(sumTxt)) continue;
      const bodyTxt = inner.replace(/<summary[^>]*>[\s\S]*?<\/summary>/i, '');
      if (/<pre><code/.test(bodyTxt) && !/正確答案|第一題/.test(bodyTxt)) continue;
      const multi = Array.from(bodyTxt.matchAll(/第([一二三四五])題[：:]\s*([A-D])\)/g));
      count += multi.length >= 2 ? multi.length : 1;
    }
    _quizCountCache.set(html, count);
    return count;
  }

  function getLectureInteractiveState(scopeKey, html, lab) {
    const codeCount = countRunnableCodeBlocksInHtml(html);
    const quizCount = countSelfQuizzesInHtml(html);
    const total = codeCount + quizCount + (lab ? 1 : 0);
    const doneMap = (progress.interactions && progress.interactions[scopeKey]) || {};
    let done = 0;
    for (let i = 0; i < codeCount; i++) {
      if (doneMap['code_' + i]) done++;
    }
    for (let q = 1; q <= quizCount; q++) {
      const qKey = `${scopeKey}_q${q}`;
      if (doneMap['quiz_' + q] || (progress.quizzes && progress.quizzes[qKey] && progress.quizzes[qKey].solved)) {
        done++;
      }
    }
    if (lab && (doneMap.lab || progress.labs[scopeKey])) done++;
    const isDone = total > 0 ? (done >= total) : !!progress.lectures[scopeKey];
    return { done, total, codeCount, quizCount, isDone };
  }

  function markLectureInteractionDone(scopeKey, itemKey, unitIdForLab) {
    if (!scopeKey) return;
    if (!progress.interactions) progress.interactions = {};
    if (!progress.interactions[scopeKey]) progress.interactions[scopeKey] = {};
    progress.interactions[scopeKey][itemKey] = true;
    if (itemKey === 'lab' && unitIdForLab) {
      progress.labs[unitIdForLab] = true;
    }
    const u = getUnit();
    const curPage = getActiveSubPage(u);
    const html = curPage ? (curPage.html || '') : (u.lectureHtml || '');
    const lab = curPage && curPage.kind === 'lab' ? curPage.lab : null;
    const st = getLectureInteractiveState(scopeKey, html, lab);
    if (st.isDone) {
      progress.lectures[scopeKey] = true;
    }
    saveProgress();
    renderTopbar();
    renderSidebar();
    updateLectureHeaderPill(scopeKey, html, lab);
    if (curPage) {
      const pst = getSubPageStatus(curPage, u.id);
      const tabBtn = document.querySelector(`.subnav-tab[data-select-subpage="${curPage.id}"]`);
      if (tabBtn) {
        const iconEl = tabBtn.querySelector('[data-sub-icon]');
        const metaEl = tabBtn.querySelector('.subnav-tab-meta');
        if (iconEl) iconEl.textContent = pst.done ? '✅' : (pst.partial ? '◐' : '○');
        if (metaEl && pst.meta) metaEl.textContent = pst.meta;
      }
    }
  }

  function renderLectureChecklist(scopeKey, html, lab) {
    const mount = document.getElementById('lectureChecklistMount');
    if (!mount) return;
    const codeCount = countRunnableCodeBlocksInHtml(html);
    const total = codeCount + (lab ? 1 : 0);
    if (total === 0) {
      mount.innerHTML = '';
      return;
    }
    const doneMap = (progress.interactions && progress.interactions[scopeKey]) || {};
    const items = [];
    for (let i = 0; i < codeCount; i++) {
      items.push({
        key: 'code_' + i,
        label: `互動 #${i + 1}`,
        done: !!doneMap['code_' + i],
      });
    }
    if (lab) {
      items.push({
        key: 'lab',
        label: '🧪 實作任務',
        done: !!(doneMap.lab || progress.labs[scopeKey]),
      });
    }
    const firstPending = items.find((it) => !it.done);
    const jumpNextHtml = firstPending
      ? `<button type="button" class="interact-chip next-jump" data-jump-interact="${firstPending.key}">👇 跳到下一個未完成（${firstPending.label}）</button>`
      : '';
    const chipsHtml = items.map((it) => `
      <button type="button" class="interact-chip ${it.done ? 'done' : ''}" data-jump-interact="${it.key}" title="${it.done ? '已完成，點擊可檢視' : '尚未完成，點擊直接跳轉執行'}">
        ${it.done ? '✅' : '○'} ${it.label}
      </button>
    `).join('');
    mount.innerHTML = `<div class="interact-checklist">${jumpNextHtml}${chipsHtml}</div>`;
  }

  function updateLectureHeaderPill(scopeKey, html, lab) {
    const pill = document.getElementById('lectureInteractPill');
    if (!pill) return;
    const st = getLectureInteractiveState(scopeKey, html, lab);
    pill.className = `lecture-interact-pill ${st.isDone ? 'done' : ''}`;
    if (st.total > 0) {
      pill.textContent = st.isDone
        ? `✅ 講義與互動已完成（${st.done}/${st.total}）`
        : `⚡ 互動進度 ${st.done}/${st.total}（尚有 ${st.total - st.done} 項未執行）`;
    } else {
      pill.textContent = st.isDone ? '✅ 本節講義已閱讀' : '📖 閱讀本節講義重點';
    }
    renderLectureChecklist(scopeKey, html, lab);
    const activeTabMeta = document.querySelector(`.subnav-tab[data-vid="${scopeKey}"] .subnav-tab-meta`);
    if (activeTabMeta && st.total > 0) {
      activeTabMeta.textContent = `⚡${st.done}/${st.total}`;
    }
  }

  function isLectureDone(scopeKey) { return !!progress.lectures[scopeKey]; }
  function isLabDone(unitId) { return !!progress.labs[unitId]; }
  function getOjRecord(pid) { return (progress.oj && progress.oj[pid]) || null; }
  function isOjDone(pid) { return !!(progress.oj && progress.oj[pid] && progress.oj[pid].done); }

  const _unitSubPagesCache = new Map();

  function splitHtmlIntoSectionPages(unitId, html) {
    if (!html || !html.trim()) return [];
    let re = /<h3[^>]*>([\s\S]*?)<\/h3>/gi;
    let matches = Array.from(html.matchAll(re));
    if (matches.length < 2) {
      re = /<h2[^>]*>([\s\S]*?)<\/h2>/gi;
      matches = Array.from(html.matchAll(re));
    }
    if (!matches.length) {
      return [{ id: `${unitId}_s0`, label: '重點講義', rawTitle: '重點講義', html }];
    }
    const pages = [];
    const leadHtml = html.slice(0, matches[0].index).trim();
    matches.forEach((m, idx) => {
      const start = m.index;
      const end = idx + 1 < matches.length ? matches[idx + 1].index : html.length;
      const rawTitle = m[1].replace(/<[^>]+>/g, '').trim();
      let chunk = html.slice(start, end).trim();
      if (idx === 0 && leadHtml) {
        chunk = leadHtml + '\n' + chunk;
      }
      pages.push({
        id: `${unitId}_s${idx}`,
        label: stripNumericPrefix(rawTitle),
        rawTitle,
        html: chunk,
      });
    });
    return pages;
  }

  function getSectionTypeIcon(rawTitle, html) {
    const t = String(rawTitle || '');
    if (/自我測驗|隨堂測驗|測驗|CCQ|Quiz/i.test(t)) return '❓';
    if (countRunnableCodeBlocksInHtml(html || '') > 0) return '⚡';
    return '📖';
  }

  function makeShortIndexLabel(title) {
    const t = stripNumericPrefix(title);
    const exactMap = {
      '課程目的：為什麼人人都能學 Python？': '課程目的',
      '課程介紹與 7 章學習地圖': '7 章學習地圖',
      '零基礎學習者的四大黃金原則': '四大黃金原則',
      '講義閱讀與「一鍵在線上 Lab 試跑」': '講義與試跑',
      '瀏覽器內建線上 Python Lab（免安裝）': '線上 Python Lab',
      '班級登入、雲端同步與學習成就': '登入與成就',
      'AI 世代的智慧學習策略': 'AI 學習策略',
      '初學者的 5 大常見「撞牆」陷阱與避坑指南': '常見避坑指南',
      '程式碼：日常生活中的隱形架構': '程式與生活',
      '程式語言在各大領域的應用': '各領域應用',
      'AI 時代，為何程式語言更加重要？': 'AI 時代學程式',
      '運算思維 (Computational Thinking) 的四大基石': '運算思維',
      '為何選擇 Python？': '為何選 Python',
      'The Zen of Python (Python 之禪)': 'Python 之禪',
      '直譯語言 vs 編譯語言 (Interpreted vs Compiled)': '直譯 vs 編譯',
      '基本工具的安裝與使用': '基本工具',
      'IDLE 安裝與使用': 'IDLE',
      'Google Colab 的使用': 'Google Colab',
      'Anaconda 的安裝與使用': 'Anaconda',
      'Spyder 開發環境介紹': 'Spyder',
      '進階：電腦的秘密語言：深入理解 ASCII': 'ASCII',
      '分支：if, else與elif 指令的使用': 'if / elif / else',
      '迴圈的中斷：break and continue': 'break / continue',
      '邏輯運算應用：韓信點兵': '韓信點兵',
      '邏輯運算應用：用 turtle 套件繪圖': 'turtle 繪圖',
      '邏輯運算應用：猜數字遊戲': '猜數字遊戲',
      'List 集合物件介紹': 'List 介紹',
      'List資料的查詢與擷取': 'List 查詢與擷取',
      'List應用：氣泡排序法': '氣泡排序法',
      'Tuple 集合物件': 'Tuple',
      'Set集合物件': 'Set',
      'Dictionary集合物件': 'Dictionary',
      '集合物件應用：iBike 開放資料處理': 'iBike 開放資料',
      '模組化設計與函式宣告': '模組化與函式',
      'Lambda function': 'Lambda',
      '函式應用：河內塔程式設計': '河內塔',
      '函式應用：井字遊戲設計': '井字遊戲',
      '套件應用： 影片下載': '影片下載',
      '套件應用： 台灣股價': '台灣股價',
      '套件應用： 用 line 傳股價': '推播股價',
      '新北 YourBike 分析（一）': 'YouBike 分析(一)',
      '新北 YourBike 分析（二）': 'YouBike 分析(二)',
      '大專院校學生（一）': '大專學生(一)',
      '大專院校學生（二）': '大專學生(二)',
    };
    if (exactMap[t]) return exactMap[t];
    let s = t
      .replace(/^(?:進階|補充|邏輯運算應用|函式應用|套件應用|集合物件應用|List應用)[：:]\s*/u, '')
      .replace(/\s*\([A-Za-z0-9 ,\-/+.]+\)\s*/g, ' ')
      .trim();
    if (s.length > 14 && s.includes('：')) {
      s = s.split('：')[0].trim();
    }
    return s || t;
  }

  function stripLabPrefix(title) {
    return String(title || '').replace(/^Lab\s*\d+(?:\.\d+)*\s*[：:.\-\s]*/i, '').trim() || String(title || '').trim();
  }

  function normalizeSubPageHeading(html, code) {
    if (!html || !code) return html;
    // Normalize the first h2/h3 heading inside this sub-page to "<code > <cleanTitle>"
    return html.replace(/(<h([23])[^>]*>)([\s\S]*?)(<\/h\2>)/i, (_, open, lvl, inner, close) => {
      const plain = inner.replace(/<[^>]+>/g, '').trim();
      const clean = stripNumericPrefix(plain);
      return `${open}${escapeHtml(code)} ${escapeHtml(clean)}${close}`;
    });
  }

  function getUnitSubPages(u) {
    if (!u || u.isCastSetup) return [];
    if (_unitSubPagesCache.has(u.id)) return _unitSubPagesCache.get(u.id);
    const vids = u.videos || [];
    const pages = [];
    if (vids.length === 1) {
      const v = vids[0];
      const sections = splitHtmlIntoSectionPages(u.id, u.lectureHtml || '');
      if (sections.length > 0) {
        const firstSec = sections[0];
        pages.push({
          id: 'v_' + v.id,
          kind: 'video_combo',
          icon: '🎬',
          label: firstSec.label || stripNumericPrefix(v.title),
          rawTitle: firstSec.rawTitle || v.title,
          video: v,
          html: firstSec.html,
        });
        sections.slice(1).forEach((s) => {
          pages.push({
            id: s.id,
            kind: 'section',
            icon: getSectionTypeIcon(s.rawTitle, s.html),
            label: s.label,
            rawTitle: s.rawTitle,
            html: s.html,
          });
        });
      } else {
        pages.push({
          id: 'v_' + v.id,
          kind: 'video',
          icon: '🎬',
          label: stripNumericPrefix(v.title),
          rawTitle: v.title,
          video: v,
          html: '',
        });
      }
      if (u.lab) {
        const labClean = stripLabPrefix(u.lab.title);
        pages.push({ id: u.id + '_lab', kind: 'lab', icon: '🧪', label: '實作任務', rawTitle: labClean, lab: u.lab });
      }
    } else if (vids.length > 1) {
      vids.forEach((v) => {
        pages.push({
          id: 'v_' + v.id,
          kind: 'video_combo',
          icon: '🎬',
          label: stripNumericPrefix(v.title),
          rawTitle: v.title,
          video: v,
          html: v.lectureHtml || '',
        });
      });
      if (u.lab) {
        const labClean = stripLabPrefix(u.lab.title);
        pages.push({ id: u.id + '_lab', kind: 'lab', icon: '🧪', label: '實作任務', rawTitle: labClean, lab: u.lab });
      }
    } else {
      splitHtmlIntoSectionPages(u.id, u.lectureHtml || '').forEach((s) => {
        pages.push({
          id: s.id,
          kind: 'section',
          icon: getSectionTypeIcon(s.rawTitle, s.html),
          label: s.label,
          rawTitle: s.rawTitle,
          html: s.html,
        });
      });
      if (u.lab) {
        const labClean = stripLabPrefix(u.lab.title);
        pages.push({ id: u.id + '_lab', kind: 'lab', icon: '🧪', label: '實作任務', rawTitle: labClean, lab: u.lab });
      }
    }

    // Assign unified sequential sub-page code (e.g., 2.2.1 .. 2.2.7) and normalize leading heading
    pages.forEach((p, idx) => {
      p.code = `${u.code}.${idx + 1}`;
      p.shortLabel = p.kind === 'lab' ? p.label : makeShortIndexLabel(p.rawTitle || p.label);
      if (p.kind === 'section' || p.kind === 'video_combo') {
        p.html = normalizeSubPageHeading(p.html, p.code);
      }
    });

    _unitSubPagesCache.set(u.id, pages);
    return pages;
  }

  function getActiveSubPage(u) {
    const pages = getUnitSubPages(u);
    if (!pages.length) return null;
    if (state.subId) {
      const found = pages.find((p) => p.id === state.subId);
      if (found) return found;
    }
    if (state.videoId) {
      const vFound = pages.find((p) => p.id === 'v_' + state.videoId);
      if (vFound) return vFound;
    }
    return pages[0];
  }

  function getSubPageStatus(page, unitId) {
    if (page.kind === 'video') {
      const done = isVideoDone(page.video.id);
      const pct = getVideoPct(page.video.id);
      return { done, partial: !done && pct > 0, meta: done ? '已看' : page.video.durationLabel, interDone: 0, interTotal: 0 };
    }
    if (page.kind === 'lab') {
      const done = !!(progress.labs[unitId] || (progress.interactions && progress.interactions[page.id] && progress.interactions[page.id].lab));
      return { done, partial: false, meta: done ? '通過' : 'Lab', interDone: done ? 1 : 0, interTotal: 1 };
    }
    if (page.kind === 'section') {
      const st = getLectureInteractiveState(page.id, page.html || '', null);
      return {
        done: st.isDone,
        partial: !st.isDone && st.done > 0,
        meta: st.total > 0 ? `⚡${st.done}/${st.total}` : (st.isDone ? '已讀' : ''),
        interDone: st.done,
        interTotal: st.total,
      };
    }
    // video_combo
    const vDone = isVideoDone(page.video.id);
    const vPct = getVideoPct(page.video.id);
    const st = getLectureInteractiveState(page.video.id, page.html || '', null);
    const done = vDone && (st.total === 0 || st.isDone);
    const partial = !done && (vDone || vPct > 0 || st.done > 0);
    return {
      done,
      partial,
      meta: st.total > 0 ? `⚡${st.done}/${st.total}` : (vDone ? '已看' : page.video.durationLabel),
      interDone: st.done,
      interTotal: st.total,
    };
  }

  function getUnitStats(unit) {
    if (unit.isCastSetup) {
      const done = progress.lectures[unit.id] ? 1 : 0;
      return { done, total: 1, pct: done * 100 };
    }
    const pages = getUnitSubPages(unit);
    if (!pages.length) return { done: 0, total: 1, pct: 0 };
    let done = 0;
    pages.forEach((p) => {
      if (getSubPageStatus(p, unit.id).done) done++;
    });
    return { done, total: pages.length, pct: Math.round((done / pages.length) * 100) };
  }

  // 80% Mastery Scoring: completing >= 80% of items earns full 100 points!
  function calcMasteryScore(done, total) {
    if (!total || total <= 0) {
      return { done: 0, total: 0, target: 0, rawPct: 0, score: 0, full: false, extra: 0 };
    }
    const target = Math.max(1, Math.ceil(total * 0.8));
    const rawPct = Math.round((done / total) * 100);
    const score = Math.min(100, Math.round((done / (total * 0.8)) * 100));
    const full = done >= target || rawPct >= 80;
    const extra = Math.max(0, done - target);
    return { done, total, target, rawPct, score: full ? 100 : score, full, extra };
  }

  function getChapterStats(ch) {
    let total = 0, done = 0, vidsDone = 0, vidsTotal = 0, lectDone = 0, lectTotal = 0;
    let interDone = 0, interTotal = 0, ojDone = 0, ojTotal = 0;
    ch.units.forEach((u) => {
      const s = getUnitStats(u);
      total += s.total;
      done += s.done;
      const pages = getUnitSubPages(u);
      pages.forEach((p) => {
        const pst = getSubPageStatus(p, u.id);
        if (p.kind === 'video' || p.kind === 'video_combo') {
          vidsTotal++;
          if (isVideoDone(p.video.id)) vidsDone++;
        }
        if (p.kind === 'section' || p.kind === 'lab' || p.kind === 'video_combo') {
          lectTotal++;
          if (pst.done) lectDone++;
          interDone += pst.interDone;
          interTotal += pst.interTotal;
        }
      });
    });
    (ch.ojProblems || []).forEach((p) => {
      ojTotal++;
      total++;
      if (isOjDone(p.id)) {
        ojDone++;
        done++;
      }
    });

    const vidsMetric = calcMasteryScore(vidsDone, vidsTotal);
    const interMetric = calcMasteryScore(interDone, interTotal);
    const ojMetric = calcMasteryScore(ojDone, ojTotal);
    const overallMetric = calcMasteryScore(done, total);

    return {
      done, total,
      pct: overallMetric.rawPct,
      score: overallMetric.score,
      full: overallMetric.full,
      target: overallMetric.target,
      vidsDone, vidsTotal, vidsMetric,
      interDone, interTotal, interMetric,
      labsDone: lectDone, labsTotal: lectTotal,
      lectDone, lectTotal,
      ojDone, ojTotal, ojMetric,
    };
  }

  function getOverallStats() {
    let total = 0, done = 0;
    DATA.chapters.forEach((c) => {
      const s = getChapterStats(c);
      total += s.total;
      done += s.done;
    });
    const m = calcMasteryScore(done, total);
    return { done, total, pct: m.rawPct, score: m.score, full: m.full };
  }

  // ===== Flat Navigation List (for Prev/Next across all sub-pages) =====
  function buildFlatItems() {
    const list = [];
    DATA.chapters.forEach((ch) => {
      ch.units.forEach((u) => {
        if (u.isCastSetup) {
          list.push({ chId: ch.id, unitId: u.id, itemType: 'lecture', videoId: '', subId: '', ojId: '', label: u.title });
          return;
        }
        const pages = getUnitSubPages(u);
        if (pages.length) {
          pages.forEach((p) => {
            const isVid = p.kind === 'video' || p.kind === 'video_combo';
            list.push({
              chId: ch.id,
              unitId: u.id,
              itemType: isVid ? 'video' : 'lecture',
              videoId: isVid && p.video ? p.video.id : '',
              subId: p.id,
              ojId: '',
              label: `${p.icon || ''} ${p.label}`.trim(),
            });
          });
        } else {
          list.push({ chId: ch.id, unitId: u.id, itemType: 'lecture', videoId: '', subId: '', ojId: '', label: u.title });
        }
      });
      (ch.ojProblems || []).forEach((p) => {
        list.push({ chId: ch.id, unitId: '__oj__', itemType: 'oj', videoId: '', subId: '', ojId: p.id, label: `${p.code} ${p.title}` });
      });
    });
    return list;
  }
  const FLAT_ITEMS = buildFlatItems();

  function getAccessibleFlatItems() {
    return FLAT_ITEMS.filter((it) => isChapterUnlocked(it.chId));
  }

  function getCurrentFlatIndex(items) {
    const list = items || getAccessibleFlatItems();
    if (state.itemType === 'oj') {
      return list.findIndex((it) => it.chId === state.chId && it.itemType === 'oj' && it.ojId === state.ojId);
    }
    const u = getUnit();
    const curPage = getActiveSubPage(u);
    const curSubId = curPage ? curPage.id : '';
    return list.findIndex(
      (it) => it.chId === state.chId && it.unitId === state.unitId && it.subId === curSubId
    );
  }

  function buildBottomNavHtml() {
    const prev = getPrevAccessibleItem();
    const next = getNextAccessibleItem();
    if (!prev && !next) return '';
    const prevBtn = prev
      ? `<button type="button" class="btn" data-nav-step="prev" title="${escapeHtml(prev.label || '上一個')}">← 上一頁：${escapeHtml(prev.label || '上一個')}</button>`
      : '<span></span>';
    const nextBtn = next
      ? `<button type="button" class="btn primary" data-nav-step="next" title="${escapeHtml(next.label || '下一個')}">下一頁：${escapeHtml(next.label || '下一個')} →</button>`
      : '<span></span>';
    return `<div class="ws-bottom-nav">${prevBtn}${nextBtn}</div>`;
  }

  function getNextAccessibleItem() {
    const items = getAccessibleFlatItems();
    const idx = getCurrentFlatIndex(items);
    return (idx >= 0 && idx < items.length - 1) ? items[idx + 1] : null;
  }

  function getPrevAccessibleItem() {
    const items = getAccessibleFlatItems();
    const idx = getCurrentFlatIndex(items);
    return idx > 0 ? items[idx - 1] : null;
  }

  function selectChapterStart(ch) {
    const u = ch.units[0];
    state.chId = ch.id;
    state.unitId = u.id;
    state.ojId = '';
    state.openUnits.clear();
    state.openUnits.add(u.id);
    if (u.videos && u.videos.length > 0) {
      state.itemType = 'video';
      state.videoId = u.videos[0].id;
    } else {
      state.itemType = 'lecture';
      state.videoId = '';
    }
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
  function getOjProblem() {
    const ch = getChapter();
    const list = ch.ojProblems || [];
    return list.find((p) => p.id === state.ojId) || list[0] || null;
  }

  // ===== Hash Routing =====
  function syncHash() {
    let parts;
    if (state.itemType === 'oj') {
      parts = [state.chId, 'oj', state.ojId];
    } else {
      parts = [state.chId, state.unitId, state.itemType];
      if ((state.itemType === 'video' || state.itemType === 'vlecture') && state.videoId) parts.push(state.videoId);
    }
    const nextHash = '#' + parts.join('/');
    if (window.location.hash !== nextHash) {
      history.replaceState(null, '', nextHash);
    }
  }

  function restoreFromHash(rawOverride) {
    const raw = (typeof rawOverride === 'string' ? rawOverride : window.location.hash).replace(/^#/, '');
    if (!raw) {
      // No hash in URL: restore last visited location if unlocked, otherwise default unlocked chapter
      const last = progress.lastLoc;
      if (last && last.chId) {
        const ch = DATA.chapters.find((c) => c.id === last.chId);
        if (ch && isChapterUnlocked(ch.id)) {
          state.chId = ch.id;
          if (last.itemType === 'oj' && ch.ojProblems && ch.ojProblems.length) {
            const p = ch.ojProblems.find((x) => x.id === last.ojId) || ch.ojProblems[0];
            state.itemType = 'oj';
            state.unitId = '__oj__';
            state.ojId = p.id;
            state.videoId = '';
            state.openUnits.clear();
            state.openUnits.add('__oj__' + ch.id);
            return;
          }
          const u = ch.units.find((x) => x.id === last.unitId) || ch.units[0];
          state.unitId = u.id;
          state.ojId = '';
          state.openUnits.clear();
          state.openUnits.add(u.id);
          if (u.videos && u.videos.length > 0) {
            state.itemType = last.itemType === 'vlecture' ? 'vlecture' : 'video';
            const v = u.videos.find((x) => x.id === last.videoId) || u.videos[0];
            state.videoId = v ? v.id : '';
          } else {
            state.itemType = 'lecture';
            state.videoId = '';
          }
          return;
        }
      }
      selectChapterStart(getDefaultUnlockedChapter());
      return;
    }
    const [chId, seg2, seg3, seg4] = raw.split('/');
    const ch = DATA.chapters.find((c) => c.id === chId);
    if (!ch) {
      selectChapterStart(getDefaultUnlockedChapter());
      return;
    }
    if (!isChapterUnlocked(ch.id)) {
      if (typeof rawOverride !== 'string') {
        pendingLockedHash = raw;
      }
      selectChapterStart(getDefaultUnlockedChapter());
      syncHash();
      return;
    }
    state.chId = ch.id;
    if (seg2 === 'oj' && ch.ojProblems && ch.ojProblems.length) {
      const p = ch.ojProblems.find((x) => x.id === seg3) || ch.ojProblems[0];
      state.itemType = 'oj';
      state.unitId = '__oj__';
      state.ojId = p.id;
      state.videoId = '';
      state.openUnits.clear();
      state.openUnits.add('__oj__' + ch.id);
      return;
    }
    const u = ch.units.find((x) => x.id === seg2) || ch.units[0];
    state.unitId = u.id;
    state.ojId = '';
    state.openUnits.clear();
    state.openUnits.add(u.id);
    if (u.videos && u.videos.length > 0) {
      state.itemType = seg3 === 'vlecture' ? 'vlecture' : 'video';
      const v = u.videos.find((x) => x.id === seg4) || u.videos[0];
      state.videoId = v ? v.id : '';
    } else {
      state.itemType = 'lecture';
      state.videoId = '';
    }
  }

  // ===== Cast Helper (Prof / TA / Student avatars & names) =====
  function getCastCfg() {
    if (window.NLH_CAST && typeof window.NLH_CAST.get === 'function') {
      return window.NLH_CAST.get();
    }
    return { profId: 'blazer', taId: 'ta1', taName: '陳助教', studentId: 'st1', studentName: '同學' };
  }

  function getCastDisplayName(role, cfg) {
    const c = cfg || getCastCfg();
    if (role === 'prof') return '薛教授';
    if (role === 'ta') return (c.taName || '陳助教').trim() || '助教';
    return (c.studentName || '同學').trim() || '同學';
  }

  function renderCastAvatar(role, size = 44, customCfg = null) {
    if (window.NLH_CAST && typeof window.NLH_CAST.renderAvatarWith === 'function') {
      return window.NLH_CAST.renderAvatarWith(role, customCfg || getCastCfg(), size, role === 'student' ? 'hand' : '');
    }
    if (window.NLH_CAST && typeof window.NLH_CAST.renderAvatar === 'function') {
      return window.NLH_CAST.renderAvatar(role, size);
    }
    return '';
  }

  function renderCastBubbleHtml(role, badge, text, customCfg = null) {
    const c = customCfg || getCastCfg();
    const name = getCastDisplayName(role, c);
    const av = renderCastAvatar(role, 46, c);
    return `
      <div class="cast-bubble role-${role}">
        <div class="cast-av-wrap">${av}</div>
        <div class="cast-body">
          <div class="cast-meta">
            <span class="cast-speaker">${escapeHtml(name)}</span>
            ${badge ? `<span class="cast-badge">${escapeHtml(badge)}</span>` : ''}
          </div>
          <div class="cast-text">${escapeHtml(text)}</div>
        </div>
      </div>
    `;
  }

  function renderUnitCastNotesHtml(u) {
    if (!u || !Array.isArray(u.castNotes) || !u.castNotes.length) return '';
    return `
      <div class="cast-notes-stack">
        ${u.castNotes.map((n) => renderCastBubbleHtml(n.role, n.badge, n.text)).join('')}
      </div>
    `;
  }

  // ===== Render Topbar Chapter Index & Overall Progress =====
  function renderTopbar() {
    const tabsEl = document.getElementById('chapterTabs');
    tabsEl.innerHTML = DATA.chapters.map((ch) => {
      const unlocked = isChapterUnlocked(ch.id);
      if (!unlocked) {
        return `
          <button type="button" class="ch-tab locked" data-select-ch="${ch.id}" disabled aria-disabled="true" title="${escapeHtml(ch.title)}（需註冊課程才能進入）">
            <span class="ch-lock">🔒</span>
            <span>${ch.num}</span>
          </button>
        `;
      }
      const st = getChapterStats(ch);
      const isActive = ch.id === state.chId;
      const cls = [
        'ch-tab',
        isActive ? 'active' : '',
        st.pct === 100 ? 'done' : st.done > 0 ? 'partial' : '',
      ].filter(Boolean).join(' ');
      return `
        <button type="button" class="${cls}" data-select-ch="${ch.id}" title="${escapeHtml(ch.title)}（進度 ${st.pct}%）">
          <span class="ch-dot"></span>
          <span>${isActive ? `${ch.num} ${escapeHtml(ch.shortTitle)}` : ch.num}</span>
        </button>
      `;
    }).join('');

    const ov = getOverallStats();
    document.getElementById('overallPctText').textContent = ov.full
      ? `🏆 總分 100（完成 ${ov.pct}%）`
      : `總分 ${ov.score} · 完成 ${ov.pct}%`;
    document.getElementById('overallBarFill').style.width = `${ov.pct}%`;
  }

  // ===== Render Left Sidebar Index =====
  function renderSidebar() {
    const ch = getChapter();
    const st = getChapterStats(ch);

    document.getElementById('sbChBadge').textContent = `${ch.num} · ${ch.units.length} 單元${st.ojTotal ? ` · ${st.ojTotal} 作業` : ''}`;
    document.getElementById('sbChTitle').textContent = ch.title;
    document.getElementById('sbProgressText').textContent = st.full
      ? `🏆 本章 100 分（達 80% 滿分！）`
      : `本章得分 ${st.score} 分（達 80% 即滿分）`;
    document.getElementById('sbProgressPct').textContent = `${st.pct}%`;
    const barFill = document.getElementById('sbBarFill');
    barFill.style.width = `${st.pct}%`;
    barFill.classList.toggle('mastered', st.full);
    const sbBar = barFill.parentElement;
    if (sbBar && !sbBar.querySelector('.sb-bar-tick80')) {
      const tick = document.createElement('span');
      tick.className = 'sb-bar-tick80';
      tick.title = '80% 滿分門檻（達此線即得 100 分）';
      sbBar.appendChild(tick);
    }

    // Render 4-metric breakdown pills (🎬 影片 / ⚡ 互動 / 💻 OJ) inside sb-header
    const sbHeader = sbBar ? sbBar.parentElement : null;
    if (sbHeader) {
      let metricsBox = sbHeader.querySelector('#sbMetricsBox');
      if (!metricsBox) {
        metricsBox = document.createElement('div');
        metricsBox.id = 'sbMetricsBox';
        sbHeader.appendChild(metricsBox);
      }
      const mkPill = (icon, label, m) => {
        if (!m || m.total <= 0) return '';
        const txt = m.full
          ? `${icon} ${label} ${m.done}/${m.total} 🏆100分`
          : `${icon} ${label} ${m.done}/${m.total} (${m.score}分)`;
        const tip = m.full
          ? `已達 80% 滿分門檻（門檻 ${m.target}/${m.total}）！目前 100 分，有興趣歡迎繼續多做挑戰。`
          : `完成 ${m.target}/${m.total}（80%）即可取得 100 分滿分`;
        return `<span class="sb-metric-pill ${m.full ? 'full' : ''}" title="${tip}">${txt}</span>`;
      };
      const pillsHtml = [
        mkPill('🎬', '影片', st.vidsMetric),
        mkPill('⚡', '互動', st.interMetric),
        mkPill('💻', 'OJ', st.ojMetric),
      ].filter(Boolean).join('');

      const anyFull = st.full || st.vidsMetric.full || st.interMetric.full || st.ojMetric.full;
      const noteHtml = st.full
        ? `<div class="sb-mastery-note">🏆 恭喜！本章已達 80% 滿分門檻（100 分），剩餘項目可依興趣自由挑戰！</div>`
        : anyFull
        ? `<div class="sb-mastery-note">✨ 標示 🏆100分 的項目已達 80% 滿分門檻，歡迎繼續多做或完成其他項目！</div>`
        : '';
      metricsBox.innerHTML = `<div class="sb-metrics-grid">${pillsHtml}</div>${noteHtml}`;
    }

    const listEl = document.getElementById('sbList');
    const unitCardsHtml = ch.units.map((u) => {
      const ust = getUnitStats(u);
      const isActive = state.itemType !== 'oj' && state.unitId === u.id;
      let vDone = 0, vTot = 0, iDone = 0, iTot = 0;
      const pages = getUnitSubPages(u);
      pages.forEach((p) => {
        const pst = getSubPageStatus(p, u.id);
        if (p.kind === 'video' || p.kind === 'video_combo') {
          vTot++;
          if (isVideoDone(p.video.id)) vDone++;
        }
        iDone += pst.interDone;
        iTot += pst.interTotal;
      });
      const allDone = ust.total > 0 && ust.done === ust.total;
      const vPart = vTot > 0
        ? `<span class="${vDone === vTot ? 'done-txt' : ''}">🎬 ${vDone}/${vTot}</span>`
        : '';
      const iPart = iTot > 0
        ? `<span class="${iDone >= iTot ? 'done-txt' : ''}">⚡ ${iDone}/${iTot}</span>`
        : (vTot === 0 ? `<span class="${allDone ? 'done-txt' : ''}">📖 ${allDone ? '已完成' : '閱讀'}</span>` : '');
      const subCountPart = pages.length > 1 ? `<span>📑 ${pages.length} 小節</span>` : '';

      return `
        <button type="button" class="sb-unit-card ${isActive ? 'active' : ''}" data-select-unit="${u.id}">
          <div class="sb-unit-top">
            <span class="unit-code">${escapeHtml(u.code)}</span>
            <span class="unit-stat ${allDone ? 'done' : ''}">${allDone ? '✓' : `${ust.pct}%`}</span>
          </div>
          <div class="sb-unit-title">${escapeHtml(u.title)}</div>
          <div class="sb-unit-sub">${vPart}${iPart}${subCountPart}</div>
        </button>
      `;
    }).join('');

    let ojCardHtml = '';
    if (ch.ojProblems && ch.ojProblems.length > 0) {
      const isOjActive = state.itemType === 'oj';
      const ojAllDone = st.ojTotal > 0 && st.ojDone === st.ojTotal;
      ojCardHtml = `
        <button type="button" class="sb-unit-card oj-card ${isOjActive ? 'active' : ''}" data-nav="oj" data-oj="${ch.ojProblems[0].id}">
          <div class="sb-unit-top">
            <span class="unit-code oj-code">OJ</span>
            <span class="unit-stat ${ojAllDone ? 'done' : ''}">${ojAllDone ? '✓' : `${st.ojDone}/${st.ojTotal}`}</span>
          </div>
          <div class="sb-unit-title">📝 線上作業（Online Judge）</div>
          <div class="sb-unit-sub">
            <span class="${st.ojMetric.full ? 'done-txt' : ''}">💻 通過 ${st.ojDone}/${st.ojTotal}${st.ojMetric.full ? ' 🏆100分' : ''}</span>
          </div>
        </button>
      `;
    }
    listEl.innerHTML = unitCardsHtml + ojCardHtml;
  }

  // ===== Render Main Workspace =====
  function flushActiveVideoTime() {
    if (ytPlayer && activeYtVideo && typeof ytPlayer.getCurrentTime === 'function') {
      try {
        const cur = ytPlayer.getCurrentTime() || 0;
        const dur = (typeof ytPlayer.getDuration === 'function' ? ytPlayer.getDuration() : 0) || activeYtVideo.duration || 0;
        saveVideoTime(activeYtVideo, cur, dur);
      } catch {}
    }
  }

  function clearTimers() {
    flushActiveVideoTime();
    if (window.NLH_GAME_LAB && typeof window.NLH_GAME_LAB.stop === 'function') {
      window.NLH_GAME_LAB.stop();
    }
    if (ytTimer) { clearInterval(ytTimer); ytTimer = null; }
    if (ytSubTimer) { clearInterval(ytSubTimer); ytSubTimer = null; }
    if (lectureReadTimer) { clearTimeout(lectureReadTimer); lectureReadTimer = null; }
    if (ytPlayer && typeof ytPlayer.destroy === 'function') {
      try { ytPlayer.destroy(); } catch {}
      ytPlayer = null;
    }
    activeYtVideo = null;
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

    if (state.itemType === 'oj') {
      const p = getOjProblem();
      itemTitle = `📝 ${p.code} ${p.title}`;
      isDone = isOjDone(p.id);
    } else if (u.isCastSetup) {
      itemTitle = `📖 ${u.code} ${u.lectureLabel || u.title}`;
      isDone = isLectureDone(u.id);
    } else {
      const curPage = getActiveSubPage(u);
      itemTitle = curPage
        ? `${curPage.icon || '📖'} ${curPage.code} ${curPage.kind === 'lab' ? curPage.rawTitle : curPage.label}`
        : `📖 ${u.code} ${u.title}`;
    }

    if (state.itemType === 'oj') {
      bc.innerHTML = `
        <span>${ch.num}</span>
        <span>›</span>
        <span>線上作業（Online Judge）</span>
        <span>›</span>
        <strong>${escapeHtml(itemTitle)}</strong>
      `;
    } else {
      bc.innerHTML = `
        <span>${ch.num}</span>
        <span>›</span>
        <span>${u.code} ${escapeHtml(u.title)}</span>
        <span>›</span>
        <strong>${escapeHtml(itemTitle)}</strong>
      `;
    }

    document.getElementById('btnPrev').disabled = !getPrevAccessibleItem();
    document.getElementById('btnNext').disabled = !getNextAccessibleItem();

    const bodyEl = document.getElementById('wsBody');
    bodyEl.scrollTop = 0;

    if (state.itemType === 'oj') {
      renderOjView(bodyEl, getOjProblem());
    } else if (u.isCastSetup) {
      renderCastSetupView(bodyEl, u);
    } else {
      const page = getActiveSubPage(u);
      if (!page) {
        renderLectureView(bodyEl, u);
      } else {
        state.subId = page.id;
        renderUnitSubPageView(bodyEl, u, page);
      }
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

  function stripNumericPrefix(title) {
    let t = String(title || '').trim();
    t = t.replace(/^\d+(?:[.\-]\d+)+[.\s:：、\-]*/u, '').trim();
    if (/^(?:自我測驗|隨堂測驗)\s*\(\d+\)$/.test(t)) {
      t = t.replace(/\s*\(\d+\)$/, '');
    }
    return t || String(title || '').trim();
  }

  // Build in-page heading index (TOC) pills from <h3> (or <h2>) headings inside the rendered lecture DOM
  function populateSectionToc(proseEl, mountEl, hasFusedLab) {
    if (!proseEl || !mountEl) return;
    let headings = Array.from(proseEl.querySelectorAll('h3'));
    if (headings.length < 2) {
      headings = Array.from(proseEl.querySelectorAll('h2, h3'));
    }
    if (headings.length < 2 && !hasFusedLab) {
      mountEl.innerHTML = '';
      return;
    }
    const pills = headings.map((h, idx) => {
      const id = `sec_h_${idx}`;
      h.id = id;
      const rawText = (h.textContent || '').trim();
      const label = stripNumericPrefix(rawText);
      return `<button type="button" class="section-toc-pill" data-jump-sec="${id}" title="${escapeHtml(rawText)}">${escapeHtml(label)}</button>`;
    });
    if (hasFusedLab) {
      pills.push(`<button type="button" class="section-toc-pill lab-pill" data-jump-sec="interact_lab">🧪 動手實作任務</button>`);
    }
    mountEl.innerHTML = `
      <div class="section-toc-bar" aria-label="本頁重點索引">
        <span class="section-toc-label">📑 本頁索引</span>
        ${pills.join('')}
      </div>
    `;
  }

  // Horizontal Sub-Unit Tab Bar at top of Workspace (for multi-video units)
  function buildSubUnitTabsHtml(u, activeVidId) {
    const vids = u.videos || [];
    if (vids.length <= 1) return '';
    const tabs = vids.map((item) => {
      const isAct = item.id === activeVidId;
      const vDone = isVideoDone(item.id);
      const vIcon = vDone ? '✅' : (getVideoPct(item.id) > 0 ? '◐' : '○');
      const lst = getLectureInteractiveState(item.id, item.lectureHtml || u.lectureHtml || '', item.lab || null);
      const meta = lst.total > 0 ? `⚡${lst.done}/${lst.total}` : (vDone ? '已看' : item.durationLabel);
      const cleanLabel = stripNumericPrefix(item.title);
      return `
        <button type="button" class="subnav-tab ${isAct ? 'active' : ''}"
          data-nav="video" data-unit="${u.id}" data-vid="${item.id}" title="${escapeHtml(item.title)}">
          <span>${vIcon}</span>
          <span>${escapeHtml(cleanLabel)}</span>
          <span class="subnav-tab-meta">${meta}</span>
        </button>
      `;
    }).join('');
    return `<div class="subnav-bar" role="tablist" aria-label="本節小節導覽">${tabs}</div>`;
  }

  function buildOjTabsHtml(ch, activePid) {
    const probs = (ch && ch.ojProblems) || [];
    if (probs.length <= 1) return '';
    const tabs = probs.map((p) => {
      const isAct = p.id === activePid;
      const rec = getOjRecord(p.id);
      const done = isOjDone(p.id);
      const statusIcon = done ? '✅' : (rec ? '◐' : '○');
      const typeIcon = p.gameType ? '🎮' : '💻';
      const meta = rec ? `${rec.bestScore}分` : (p.gameType ? '遊戲' : 'OJ');
      return `
        <button type="button" class="subnav-tab ${isAct ? 'active' : ''}"
          data-nav="oj" data-oj="${p.id}" title="${escapeHtml(p.code + ' ' + p.title)}">
          <span>${statusIcon}</span>
          <span>${typeIcon} ${escapeHtml(p.code + ' ' + p.title)}</span>
          <span class="subnav-tab-meta">${meta}</span>
        </button>
      `;
    }).join('');
    return `<div class="subnav-bar" role="tablist" aria-label="本章作業題目導覽">${tabs}</div>`;
  }

  // Unified Sub-Page Bar at top of Workspace (each tab shows ONLY that sub-page's content)
  function buildUnitSubPagesBarHtml(u, activePageId) {
    const pages = getUnitSubPages(u);
    if (pages.length <= 1) return '';
    const tabs = pages.map((p) => {
      const isAct = p.id === activePageId;
      const pst = getSubPageStatus(p, u.id);
      const statusIcon = pst.done ? '✅' : (pst.partial ? '◐' : '○');
      const typeIcon = p.icon || '📖';
      const metaHtml = pst.meta ? `<span class="subnav-tab-meta">${pst.meta}</span>` : '';
      return `
        <button type="button" class="subnav-tab ${isAct ? 'active' : ''}"
          data-select-subpage="${p.id}" title="${escapeHtml(p.code + ' ' + (p.rawTitle || p.label))}">
          <span data-sub-icon>${statusIcon}</span>
          <span>${typeIcon} ${escapeHtml(p.shortLabel || p.label)}</span>
          ${metaHtml}
        </button>
      `;
    }).join('');
    return `<div class="subnav-bar" role="tablist" aria-label="本節小節索引">${tabs}</div>`;
  }

  function renderUnitSubPageView(container, u, page) {
    const tabsHtml = buildUnitSubPagesBarHtml(u, page.id);

    if (page.kind === 'video') {
      renderVideoView(container, u, page.video, false, { videoOnly: true, topTabsHtml: tabsHtml, pageCode: page.code, pageLabel: page.label });
      return;
    }
    if (page.kind === 'video_combo') {
      renderVideoView(container, u, page.video, false, { videoOnly: false, customLectureHtml: page.html, topTabsHtml: tabsHtml, hideFusedLab: true, pageCode: page.code, pageLabel: page.label });
      return;
    }
    if (page.kind === 'lab') {
      container.innerHTML = `
        <div class="ws-container">
          ${tabsHtml}
          <div id="fusedLabMount"></div>
          ${buildBottomNavHtml()}
        </div>
      `;
      mountFusedLabCard(document.getElementById('fusedLabMount'), u, page.lab, page.id, page.code);
      return;
    }
    // page.kind === 'section': ONLY this subsection's lecture content!
    const lecHtml = page.html || '<p>本小節暫無內容。</p>';
    const lst = getLectureInteractiveState(page.id, lecHtml, null);
    const pillText = lst.total > 0
      ? (lst.isDone
          ? `✅ 本小節互動已完成（${lst.done}/${lst.total}）`
          : (lst.quizCount > 0 && lst.codeCount === 0
              ? `❓ 自我測驗進度 ${lst.done}/${lst.total}（完成作答即自動標記完成）`
              : `⚡ 互動進度 ${lst.done}/${lst.total}（尚有 ${lst.total - lst.done} 項未完成）`))
      : (lst.isDone ? '✅ 本小節已完成閱讀' : '📖 純閱讀小節（讀完可於下方標記完成）');

    const inlineReadDoneHtml = lst.total === 0
      ? `<div class="inline-read-done-bar">
           <span>📖 本小節為純文字閱讀內容，閱讀完畢後可點擊右側按鈕標記完成</span>
           <button type="button" class="inline-read-done-btn ${lst.isDone ? 'done' : ''}" data-toggle-read-done="${page.id}">
             ${lst.isDone ? '✅ 已讀完本小節（點擊可取消）' : '○ 標記本小節已讀完'}
           </button>
         </div>`
      : '';

    container.innerHTML = `
      <div class="ws-container">
        ${tabsHtml}
        ${lst.total > 0 ? `
          <div id="lectureAnchor" class="lecture-section-head" style="margin-top:0;">
            <div class="lecture-section-title">${page.icon || '📖'} ${escapeHtml(page.code)} ${escapeHtml(page.label)}</div>
            <span id="lectureInteractPill" class="lecture-interact-pill ${lst.isDone ? 'done' : ''}">${pillText}</span>
            <div id="lectureChecklistMount" style="width:100%;"></div>
          </div>
        ` : ''}
        <div class="lecture-card lecture-prose" id="lectureProseWrap">
          ${lecHtml}
        </div>
        ${inlineReadDoneHtml}
        ${buildBottomNavHtml()}
      </div>
    `;
    enhanceLectureProse(document.getElementById('lectureProseWrap'), page.id);
    if (lst.codeCount > 0) {
      renderLectureChecklist(page.id, lecHtml, null);
    }
  }

  // ----- Video View (supports videoOnly mode or video + matching short subsection) -----
  function renderVideoView(container, u, v, scrollToLecture, opts) {
    const o = opts || {};
    const subUnitTabsHtml = o.topTabsHtml != null ? o.topTabsHtml : buildUnitSubPagesBarHtml(u, 'v_' + v.id);
    const videoOnly = !!o.videoOnly;
    const isHtml5Video = !!v.videoUrl;
    const isDrive = !isHtml5Video && !!v.driveId;
    const isPlaceholder = !!(v.placeholder || (!v.youtubeId && !v.driveId && !v.videoUrl));
    const pct = getVideoPct(v.id);
    const done = isVideoDone(v.id);
    const speedBtns = SPEED_OPTIONS.map((sp) => {
      const label = sp === 1 ? '1.0x' : `${sp}x`;
      return `<button type="button" class="speed-btn ${state.playbackRate === sp ? 'active' : ''}" data-set-speed="${sp}">${label}</button>`;
    }).join('');

    const lecHtml = videoOnly ? '' : (o.customLectureHtml != null ? o.customLectureHtml : (v.lectureHtml || u.lectureHtml || ''));
    const fusedLab = (videoOnly || o.hideFusedLab) ? null : (v.lab || null);
    const lst = getLectureInteractiveState(v.id, lecHtml, fusedLab);
    const pillText = lst.total > 0
      ? (lst.isDone
          ? `✅ 講義與互動已完成（${lst.done}/${lst.total}）`
          : `⚡ 互動進度 ${lst.done}/${lst.total}（尚有 ${lst.total - lst.done} 項未執行）`)
      : (isPlaceholder
          ? (lst.isDone ? '✅ 本小節已完成閱讀' : '📖 純閱讀小節（讀完可於下方標記完成）')
          : '📖 配合上方影片閱讀（依觀影紀錄自動計算進度）');

    const inlineReadDoneHtml = (!videoOnly && isPlaceholder && lst.total === 0)
      ? `<div class="inline-read-done-bar">
           <span>📖 本小節無影片與互動程式，閱讀完畢後可點擊右側按鈕記錄完成狀態</span>
           <button type="button" class="inline-read-done-btn ${lst.isDone ? 'done' : ''}" data-toggle-read-done="${v.id}">
             ${lst.isDone ? '✅ 已讀完本小節（點擊可取消）' : '○ 標記本小節已讀完'}
           </button>
         </div>`
      : '';

    const lectureSectionHtml = videoOnly
      ? ''
      : `
        <div id="lectureAnchor" class="lecture-section-head">
          <div class="lecture-section-title">📖 講義與互動</div>
          <span id="lectureInteractPill" class="lecture-interact-pill ${lst.isDone ? 'done' : ''}">${pillText}</span>
          <div id="lectureChecklistMount" style="width:100%;"></div>
        </div>
        <div class="lecture-card lecture-prose" id="videoLectureWrap">
          ${lecHtml}
        </div>
        ${fusedLab ? '<div id="fusedLabMount"></div>' : ''}
        ${inlineReadDoneHtml}
      `;

    if (isPlaceholder) {
      container.innerHTML = `
        <div class="ws-container">
          ${subUnitTabsHtml}
          <div id="sectionTocMount"></div>
          <div class="video-stage">
            <div class="video-placeholder">
              <div style="margin-bottom:2px;">${renderCastAvatar('prof', 60)}</div>
              <div class="vp-badge">🎬 薛教授 · 影片重拍製作中</div>
              <h3>${escapeHtml(v.title)}</h3>
              <p>${escapeHtml(v.placeholderNote || '老師正在重新錄製新版教學影片，上線後將自動更新於此位置。請先閱讀下方重點講義並完成互動練習！')}</p>
              <div class="vp-actions">
                <button type="button" class="btn primary" id="btnPlaceholderNext">前往下一個項目 →</button>
              </div>
            </div>
          </div>

          <div class="video-meta-bar">
            <div>
              <div class="video-title">${escapeHtml(v.title)}</div>
              <div class="video-sub">狀態：重拍籌備中（佔位） · 請直接閱讀下方講義與互動內容</div>
            </div>
          </div>

          ${lectureSectionHtml}
          ${buildBottomNavHtml()}
        </div>
      `;
      const nextBtn = document.getElementById('btnPlaceholderNext');
      if (nextBtn) {
        nextBtn.addEventListener('click', () => {
          const next = getNextAccessibleItem();
          if (next) navigateTo(next.chId, next.unitId, next.itemType, next.videoId, next.ojId);
        });
      }
    } else if (isDrive) {
      const drivePreviewUrl = `https://drive.google.com/file/d/${encodeURIComponent(v.driveId)}/preview`;
      const driveViewUrl = `https://drive.google.com/file/d/${encodeURIComponent(v.driveId)}/view`;
      const subText = v.driveSubtitle || 'Google 雲端硬碟教學影片';
      container.innerHTML = `
        <div class="ws-container">
          ${subUnitTabsHtml}
          <div id="sectionTocMount"></div>
          <div class="video-stage">
            <iframe
              src="${drivePreviewUrl}"
              title="${escapeHtml(v.title)}"
              allow="autoplay; fullscreen"
              allowfullscreen>
            </iframe>
          </div>

          <div class="video-meta-bar">
            <div>
              <div class="video-title">${escapeHtml(v.title)}</div>
              <div class="video-sub">${escapeHtml(subText)} · <a href="${driveViewUrl}" target="_blank" rel="noopener noreferrer" style="color:var(--accent);font-weight:700;text-decoration:none;">在 Google 雲端硬碟開啟 ↗</a></div>
            </div>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <button type="button" class="btn ${done ? 'primary' : ''}" id="btnDriveToggleDone">
                ${done ? '✅ 已完成觀看（點擊可取消）' : '○ 標記本影片已完成'}
              </button>
            </div>
          </div>

          ${lectureSectionHtml}
          ${buildBottomNavHtml()}
        </div>
      `;
      const toggleBtn = document.getElementById('btnDriveToggleDone');
      if (toggleBtn) {
        toggleBtn.addEventListener('click', () => {
          const nextDone = !isVideoDone(v.id);
          progress.videos[v.id] = { done: nextDone, pct: nextDone ? 100 : 0, lastSec: 0 };
          saveProgress();
          renderTopbar();
          renderSidebar();
          toggleBtn.classList.toggle('primary', nextDone);
          toggleBtn.textContent = nextDone ? '✅ 已完成觀看（點擊可取消）' : '○ 標記本影片已完成';
        });
      }
    } else {
      const ch = getChapter();
      const resumeSec = getVideoResumeSec(v);
      const coverStatusHtml = done
        ? '<span class="vc-pill done">✅ 已完成觀看</span>'
        : pct > 0
        ? `<span class="vc-pill partial">◐ 已觀看 ${pct}%</span>`
        : '';
      const resumePillHtml = resumeSec > 0
        ? `<span class="vc-pill resume">⏯️ 上次看到 ${fmtSec(resumeSec)}</span>`
        : '';
      const playLabel = resumeSec > 0
        ? `從 ${fmtSec(resumeSec)} 繼續播放`
        : '點擊開始播放教學影片';
      const restartBtnHtml = resumeSec > 0
        ? `<span role="button" tabindex="0" class="vc-restart-link" id="btnCoverRestart">↺ 從頭觀看</span>`
        : '';

      container.innerHTML = `
        <div class="ws-container">
          ${subUnitTabsHtml}
          <div id="sectionTocMount"></div>
          <div class="video-stage">
            <div id="ytPlayerMount"></div>
            <button type="button" class="video-cover" id="videoCoverBtn" aria-label="播放影片：${escapeHtml(v.title)}">
              <div class="vc-top">
                <span class="vc-pill accent">${escapeHtml(ch.num)} · 單元 ${escapeHtml(u.code)}</span>
                <span class="vc-pill">⏱️ ${escapeHtml(v.durationLabel)}</span>
                ${resumePillHtml}
                ${coverStatusHtml}
              </div>
              <div class="vc-title">${escapeHtml(v.title)}</div>
              <div class="vc-sub">${escapeHtml(u.title)}</div>
              <div class="vc-play-btn">
                <span class="vc-play-tri">▶</span>
                <span>${playLabel}</span>
              </div>
              ${restartBtnHtml}
              <div class="vc-footer">🐍 Python 與資料科學入門 · 繁體中文即時同步字幕</div>
            </button>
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
              ${v.noSkipIntro ? '' : `<button type="button" class="cc-toggle-btn ${state.skipIntro ? 'on' : ''}" id="btnToggleSkipIntro" title="自動略過每支影片前 8 秒片頭動畫">
                ${state.skipIntro ? '⏭ 跳過片頭：開' : '⏭ 跳過片頭：關'}
              </button>`}
            </div>
          </div>

          <div class="video-meta-bar">
            <div>
              <div class="video-title">${escapeHtml(v.title)}</div>
              <div class="video-sub">片長 ${v.durationLabel} · 觀看達 80% 自動標記完成（目前紀錄：<span id="vidPctLabel">${done ? '100%' : pct + '%'}</span>）</div>
            </div>
          </div>

          ${lectureSectionHtml}
          ${buildBottomNavHtml()}
        </div>
      `;

      const mountActivePlayer = (opts) => {
        if (isHtml5Video) {
          mountHtml5VideoPlayer(v, opts);
        } else {
          mountYouTubePlayer(v, opts);
        }
      };

      const coverBtn = document.getElementById('videoCoverBtn');
      const restartBtn = document.getElementById('btnCoverRestart');
      if (restartBtn && coverBtn) {
        restartBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          saveVideoTime(v, 0, v.duration || 0);
          coverBtn.remove();
          mountActivePlayer({ autoplay: true, startSec: (!v.noSkipIntro && state.skipIntro) ? INTRO_SKIP_SEC : 0 });
        });
      }
      if (coverBtn) {
        coverBtn.addEventListener('click', () => {
          coverBtn.remove();
          const startAt = resumeSec > 0 ? resumeSec : (v.noSkipIntro ? 0 : undefined);
          mountActivePlayer({ autoplay: true, startSec: startAt });
        });
      }

      document.getElementById('btnToggleCC').addEventListener('click', () => {
        state.ccEnabled = !state.ccEnabled;
        localStorage.setItem('nlh_py_cc_enabled', state.ccEnabled ? '1' : '0');
        const bar = document.getElementById('liveSubtitleBar');
        const btn = document.getElementById('btnToggleCC');
        bar.classList.toggle('hidden', !state.ccEnabled);
        btn.classList.toggle('on', state.ccEnabled);
        btn.textContent = state.ccEnabled ? '💬 CC 字幕：開' : '💬 CC 字幕：關';
      });

      const skipIntroBtn = document.getElementById('btnToggleSkipIntro');
      if (skipIntroBtn) {
        skipIntroBtn.addEventListener('click', () => {
          state.skipIntro = !state.skipIntro;
          localStorage.setItem('nlh_py_skip_intro', state.skipIntro ? '1' : '0');
          skipIntroBtn.classList.toggle('on', state.skipIntro);
          skipIntroBtn.textContent = state.skipIntro ? '⏭ 跳過片頭：開' : '⏭ 跳過片頭：關';
          if (ytPlayer && typeof ytPlayer.getCurrentTime === 'function' && typeof ytPlayer.seekTo === 'function') {
            const cur = ytPlayer.getCurrentTime() || 0;
            if (state.skipIntro && cur < INTRO_SKIP_SEC) {
              ytPlayer.seekTo(INTRO_SKIP_SEC, true);
            }
          }
        });
      }

      loadChapterSubtitles(state.chId);
    }

    if (!videoOnly) {
      enhanceLectureProse(document.getElementById('videoLectureWrap'), v.id);
      if (fusedLab) {
        mountFusedLabCard(document.getElementById('fusedLabMount'), u, fusedLab, v.id);
      }
      renderLectureChecklist(v.id, lecHtml, fusedLab);
    }

    // Only pure-reading sections (0 interactive items) auto-complete after 5s dwell
    if (lst.total === 0 && !lst.isDone) {
      lectureReadTimer = setTimeout(() => {
        if ((state.itemType === 'video' || state.itemType === 'vlecture') && state.videoId === v.id) {
          progress.lectures[v.id] = true;
          saveProgress();
          renderTopbar();
          renderSidebar();
          updateLectureHeaderPill(v.id, lecHtml, fusedLab);
        }
      }, 5000);
    }

    if (scrollToLecture) {
      setTimeout(() => {
        const anchor = document.getElementById('lectureAnchor');
        if (anchor) anchor.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 40);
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

  function mountHtml5VideoPlayer(v, opts = {}) {
    const mount = document.getElementById('ytPlayerMount');
    if (!mount || !v || !v.videoUrl) return;
    activeYtVideo = v;
    const autoplay = !!opts.autoplay;
    const startSec = typeof opts.startSec === 'number'
      ? Math.max(0, Math.floor(opts.startSec))
      : ((!v.noSkipIntro && state.skipIntro) ? INTRO_SKIP_SEC : 0);

    mount.innerHTML = '';
    const videoEl = document.createElement('video');
    videoEl.src = v.videoUrl;
    videoEl.controls = true;
    videoEl.playsInline = true;
    videoEl.preload = 'metadata';
    videoEl.setAttribute('controlsList', 'nodownload');
    mount.appendChild(videoEl);

    ytPlayer = {
      getCurrentTime: () => videoEl.currentTime || 0,
      getDuration: () => (Number.isFinite(videoEl.duration) && videoEl.duration > 0) ? videoEl.duration : (v.duration || 0),
      seekTo: (sec) => {
        try { videoEl.currentTime = Math.max(0, Number(sec) || 0); } catch {}
      },
      playVideo: () => {
        try { const p = videoEl.play(); if (p && p.catch) p.catch(() => {}); } catch {}
      },
      setPlaybackRate: (rate) => {
        try { videoEl.playbackRate = rate; } catch {}
      },
      destroy: () => {
        try { videoEl.pause(); videoEl.removeAttribute('src'); videoEl.load(); } catch {}
      },
    };

    videoEl.addEventListener('loadedmetadata', () => {
      applyPlaybackRate(state.playbackRate);
      if (startSec > 0 && Number.isFinite(videoEl.duration) && startSec < videoEl.duration - 1) {
        try { videoEl.currentTime = startSec; } catch {}
      }
      if (autoplay) ytPlayer.playVideo();
    });
    videoEl.addEventListener('play', () => {
      applyPlaybackRate(state.playbackRate);
      startYtPolling(v);
      startSubtitleSync(v);
    });
    videoEl.addEventListener('pause', () => {
      flushActiveVideoTime();
    });
    videoEl.addEventListener('ended', () => {
      saveVideoTime(v, 0, ytPlayer.getDuration() || v.duration || 0);
      markVideoProgress(v.id, 100, true);
    });
    if (autoplay) ytPlayer.playVideo();
  }

  function mountYouTubePlayer(v, opts = {}) {
    const mount = document.getElementById('ytPlayerMount');
    if (!mount || !v || !v.youtubeId) return;
    activeYtVideo = v;
    const autoplay = !!opts.autoplay;
    const customStart = typeof opts.startSec === 'number' ? Math.max(0, Math.floor(opts.startSec)) : null;

    function createPlayer() {
      if (!document.getElementById('ytPlayerMount')) return;
      const startSec = customStart != null ? customStart : (state.skipIntro ? INTRO_SKIP_SEC : 0);
      ytPlayer = new YT.Player('ytPlayerMount', {
        videoId: v.youtubeId,
        playerVars: {
          rel: 0,
          modestbranding: 1,
          hl: 'zh-TW',
          start: startSec,
          autoplay: autoplay ? 1 : 0,
        },
        events: {
          onReady: (ev) => {
            applyPlaybackRate(state.playbackRate);
            if (startSec > 0 && ev.target && typeof ev.target.seekTo === 'function') {
              try { ev.target.seekTo(startSec, true); } catch {}
            }
            if (autoplay && ev.target && typeof ev.target.playVideo === 'function') {
              try { ev.target.playVideo(); } catch {}
            }
          },
          onStateChange: (ev) => {
            if (ev.data === YT.PlayerState.PLAYING) {
              applyPlaybackRate(state.playbackRate);
              startYtPolling(v);
              startSubtitleSync(v);
            } else if (ev.data === YT.PlayerState.PAUSED) {
              flushActiveVideoTime();
            } else if (ev.data === YT.PlayerState.ENDED) {
              saveVideoTime(v, 0, v.duration || 0);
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
          const startSec = customStart != null ? customStart : (state.skipIntro ? INTRO_SKIP_SEC : 0);
          const startParam = startSec ? `&start=${startSec}` : '';
          const autoParam = autoplay ? '&autoplay=1' : '';
          mount.innerHTML = `<iframe src="https://www.youtube.com/embed/${v.youtubeId}?rel=0${startParam}${autoParam}" allow="autoplay; encrypted-media" allowfullscreen></iframe>`;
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
      saveVideoTime(v, cur, dur);
      const pct = Math.min(100, Math.round((cur / dur) * 100));
      if (pct > getVideoPct(v.id)) {
        markVideoProgress(v.id, pct, pct >= 80);
      }
    }, 2500);
  }

  function markVideoProgress(vidId, pct, done) {
    const prev = progress.videos[vidId] || { done: false, pct: 0, lastSec: 0 };
    const nextDone = prev.done || !!done;
    const nextPct = Math.max(prev.pct || 0, pct || 0);
    const changed = nextDone !== prev.done || nextPct !== prev.pct;
    progress.videos[vidId] = Object.assign({}, prev, {
      done: nextDone,
      pct: nextDone ? Math.max(nextPct, 80) : nextPct,
    });
    const lbl = document.getElementById('vidPctLabel');
    if (lbl) lbl.textContent = nextDone ? '100% ✅' : `${nextPct}%`;
    if (changed) {
      saveProgress();
      renderTopbar();
      renderSidebar();
    }
  }

  // ----- Cast Customizer Inline View (Ch 00 · 0.0) -----
  function renderCastSetupView(container, u) {
    const castLib = window.NLH_CAST;
    const draft = Object.assign({}, getCastCfg());
    if (!draft.studentName || draft.studentName === '宇軒') {
      const prof = window.OLearnCloud && window.OLearnCloud.getProfile && window.OLearnCloud.getProfile();
      if (prof && prof.studentName) draft.studentName = prof.studentName;
    }

    const profOpts = (castLib && castLib.PROF_OUTFITS) || [];
    const taOpts = (castLib && castLib.TA_OPTIONS) || [];
    const stOpts = (castLib && castLib.STUDENT_AVATARS) || [];

    container.innerHTML = `
      <div class="ws-container">
        <div class="lecture-card" style="margin-top:0;">
          <div class="cast-setup-head">
            <span class="oj-badge diff">🎭 開始課程前的第一件事</span>
            <h2>設定你的學習角色與課程夥伴</h2>
            <p>先設定你自己的稱呼與頭像、挑選一位專屬助教，以及替薛教授選一套造型！之後在各章節的<strong>教授叮嚀</strong>、<strong>助教提示</strong>與<strong>常見提問</strong>中，都會由你設定的角色陪你一起學習。</p>
          </div>

          <div class="cast-setup-grid">
            <section class="cast-setup-box">
              <div class="cast-box-title">1. 你自己（學生）</div>
              <div class="cast-input-row">
                <label for="csStudentName">你的稱呼：</label>
                <input type="text" id="csStudentName" class="cast-text-input" maxlength="12" placeholder="輸入你的名字或暱稱" value="${escapeHtml(draft.studentName || '')}">
              </div>
              <div class="cast-icon-grid" id="csPickStudent"></div>
            </section>

            <section class="cast-setup-box">
              <div class="cast-box-title">2. 你的助教（可自訂稱呼與頭像）</div>
              <div class="cast-input-row">
                <label for="csTaName">助教稱呼：</label>
                <input type="text" id="csTaName" class="cast-text-input" maxlength="12" placeholder="例如：陳助教、小晴" value="${escapeHtml(draft.taName || '陳助教')}">
              </div>
              <div class="cast-icon-grid" id="csPickTa"></div>
            </section>

            <section class="cast-setup-box">
              <div class="cast-box-title">3. 授課老師（可選造型，名稱固定）</div>
              <div class="cast-input-row">
                <label>老師名稱：</label>
                <input type="text" class="cast-text-input locked" value="薛教授 🔒" readonly disabled title="老師名稱固定為薛教授，不可更改">
              </div>
              <div class="cast-icon-grid" id="csPickProf"></div>
            </section>
          </div>

          <div class="cast-preview-sec">
            <div class="cast-preview-title">👀 即時預覽：課程中會這樣出現</div>
            <div class="cast-notes-stack" id="csLivePreview"></div>
          </div>

          <div class="cast-setup-footer">
            <span id="csSaveHint" style="font-size:0.82rem;color:var(--subtle);">💾 設定會自動記憶在瀏覽器中，跨章節皆適用（之後隨時可回到 0.0 修改）</span>
            <button type="button" class="btn primary" id="btnSaveCastAndNext">✅ 儲存設定並進入 0.1 課程介紹 →</button>
          </div>
        </div>
      </div>
    `;

    const stGrid = document.getElementById('csPickStudent');
    const taGrid = document.getElementById('csPickTa');
    const profGrid = document.getElementById('csPickProf');
    const stInput = document.getElementById('csStudentName');
    const taInput = document.getElementById('csTaName');
    const previewEl = document.getElementById('csLivePreview');
    const saveHintEl = document.getElementById('csSaveHint');

    function persistDraft(showToast) {
      if (castLib && typeof castLib.save === 'function') {
        castLib.save(draft);
      } else {
        try { localStorage.setItem('nlh_py_cast_v1', JSON.stringify(draft)); } catch {}
      }
      if (showToast && saveHintEl) {
        saveHintEl.textContent = '✅ 已自動儲存角色設定！';
        setTimeout(() => {
          if (saveHintEl) saveHintEl.textContent = '💾 設定會自動記憶在瀏覽器中，跨章節皆適用（之後隨時可回到 0.0 修改）';
        }, 1600);
      }
    }

    function renderPickersAndPreview() {
      stGrid.innerHTML = stOpts.map((o) => `
        <button type="button" class="cast-opt-btn ${draft.studentId === o.id ? 'selected' : ''}" data-pick-st="${o.id}">
          ${o.svg.replace('<svg ', '<svg width="48" height="48" ')}
          <span>${escapeHtml(o.label)}</span>
        </button>
      `).join('');

      taGrid.innerHTML = taOpts.map((o) => `
        <button type="button" class="cast-opt-btn ${draft.taId === o.id ? 'selected' : ''}" data-pick-ta="${o.id}">
          ${o.svg.replace('<svg ', '<svg width="48" height="48" ')}
          <span>${escapeHtml(o.name)}</span>
        </button>
      `).join('');

      profGrid.innerHTML = profOpts.map((o) => `
        <button type="button" class="cast-opt-btn ${draft.profId === o.id ? 'selected' : ''}" data-pick-prof="${o.id}">
          ${o.svg.replace('<svg ', '<svg width="48" height="48" ')}
          <span>${escapeHtml(o.label)}</span>
        </button>
      `).join('');

      const stName = getCastDisplayName('student', draft);
      const taName = getCastDisplayName('ta', draft);
      previewEl.innerHTML =
        renderCastBubbleHtml('prof', '薛教授叮嚀', `歡迎 ${stName} 加入 Python 與資料科學入門！跟著節奏邊看邊做 Lab，一定能輕鬆上手。`, draft) +
        renderCastBubbleHtml('student', '學生提問範例', `老師、${taName}，如果我寫程式遇到紅字錯誤訊息該怎麼辦？`, draft) +
        renderCastBubbleHtml('ta', '助教提示範例', `別擔心 ${stName}！每個 Lab 和作業裡只要按「💡 顯示提示」，我就會馬上出現給你解題方向喔！`, draft);
    }

    stGrid.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-pick-st]');
      if (!btn) return;
      draft.studentId = btn.getAttribute('data-pick-st');
      draft.studentPhoto = '';
      persistDraft(true);
      renderPickersAndPreview();
    });

    taGrid.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-pick-ta]');
      if (!btn) return;
      const nextId = btn.getAttribute('data-pick-ta');
      const prevOpt = taOpts.find((x) => x.id === draft.taId);
      const nextOpt = taOpts.find((x) => x.id === nextId);
      draft.taId = nextId;
      // Auto-update TA name if user hasn't typed a custom name
      if (nextOpt && (!draft.taName || (prevOpt && draft.taName === prevOpt.name))) {
        draft.taName = nextOpt.name;
        taInput.value = draft.taName;
      }
      persistDraft(true);
      renderPickersAndPreview();
    });

    profGrid.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-pick-prof]');
      if (!btn) return;
      draft.profId = btn.getAttribute('data-pick-prof');
      persistDraft(true);
      renderPickersAndPreview();
    });

    stInput.addEventListener('input', () => {
      draft.studentName = stInput.value.trim() || '同學';
      draft.studentNameCustom = true;
      persistDraft(false);
      renderPickersAndPreview();
    });

    taInput.addEventListener('input', () => {
      draft.taName = taInput.value.trim() || '陳助教';
      persistDraft(false);
      renderPickersAndPreview();
    });

    document.getElementById('btnSaveCastAndNext').addEventListener('click', () => {
      persistDraft(false);
      progress.lectures[u.id] = true;
      saveProgress();
      renderTopbar();
      renderSidebar();
      const next = getNextAccessibleItem();
      if (next) {
        navigateTo(next.chId, next.unitId, next.itemType, next.videoId, next.ojId);
      }
    });

    renderPickersAndPreview();
  }

  // ----- Lecture View (for 0-video units, with fused inline Lab) -----
  function renderLectureView(container, u) {
    if (u.isCastSetup) {
      renderCastSetupView(container, u);
      return;
    }
    const lecHtml = u.lectureHtml || '<p>本單元暫無講義內容。</p>';
    const fusedLab = u.lab || null;
    const lst = getLectureInteractiveState(u.id, lecHtml, fusedLab);
    const pillText = lst.total > 0
      ? (lst.isDone
          ? `✅ 講義與互動已完成（${lst.done}/${lst.total}）`
          : `⚡ 互動進度 ${lst.done}/${lst.total}（點擊下方「▶ 執行」或「👣 逐步追蹤」即可計入完成）`)
      : (lst.isDone ? '✅ 本小節已完成閱讀' : '📖 純閱讀小節（讀完可於下方標記完成）');

    const inlineReadDoneHtml = lst.total === 0
      ? `<div class="inline-read-done-bar">
           <span>📖 本小節為純文字閱讀內容，閱讀完畢後可點擊右側按鈕標記完成</span>
           <button type="button" class="inline-read-done-btn ${lst.isDone ? 'done' : ''}" data-toggle-read-done="${u.id}">
             ${lst.isDone ? '✅ 已讀完本小節（點擊可取消）' : '○ 標記本小節已讀完'}
           </button>
         </div>`
      : '';

    container.innerHTML = `
      <div class="ws-container">
        <div id="sectionTocMount"></div>
        ${renderUnitCastNotesHtml(u)}
        <div id="lectureAnchor" class="lecture-section-head">
          <div class="lecture-section-title">📖 ${escapeHtml(u.lectureLabel || '講義與互動')}</div>
          <span id="lectureInteractPill" class="lecture-interact-pill ${lst.isDone ? 'done' : ''}">${pillText}</span>
          <div id="lectureChecklistMount" style="width:100%;"></div>
        </div>
        <div class="lecture-card lecture-prose" id="lectureProseWrap">
          ${lecHtml}
        </div>
        ${fusedLab ? '<div id="fusedLabMount"></div>' : ''}
        ${inlineReadDoneHtml}
        <div style="margin-top:16px;display:flex;justify-content:flex-end;">
          <button type="button" class="btn primary" id="btnLectureNext">繼續下一個項目 →</button>
        </div>
      </div>
    `;
    const lecNext = document.getElementById('btnLectureNext');
    if (lecNext) {
      lecNext.addEventListener('click', () => {
        const next = getNextAccessibleItem();
        if (next) navigateTo(next.chId, next.unitId, next.itemType, next.videoId, next.ojId);
      });
    }
    enhanceLectureProse(document.getElementById('lectureProseWrap'), u.id);
    if (fusedLab) {
      mountFusedLabCard(document.getElementById('fusedLabMount'), u, fusedLab, u.id);
    }
    renderLectureChecklist(u.id, lecHtml, fusedLab);
    populateSectionToc(document.getElementById('lectureProseWrap'), document.getElementById('sectionTocMount'), !!fusedLab);
  }

  // ===== Lecture Progressive Enhancements: In-Place Python Runner & Interactive Self-Quizzes =====
  function enhanceLectureProse(rootEl, unitId) {
    if (!rootEl) return;
    enhanceSelfQuizzes(rootEl, unitId);
    enhanceCodeBlocks(rootEl, unitId);
  }

  function detectRequiredPackages(code) {
    const pkgs = [];
    if (/\b(?:import|from)\s+pandas\b|\bpd\./.test(code)) pkgs.push('pandas');
    if (/\b(?:import|from)\s+numpy\b|\bnp\./.test(code)) pkgs.push('numpy');
    if (/\b(?:import|from)\s+matplotlib\b|\bplt\.|\.plot\s*\(/.test(code)) pkgs.push('matplotlib');
    return pkgs;
  }

  // Lightweight browser animated turtle shim for Pyodide (supports OO & functional API)
  const TURTLE_SHIM_PY = [
    'import sys, types, math, json as _json',
    'def _install_nlh_turtle():',
    '    mod = types.ModuleType("turtle")',
    '    class Vec2D(tuple):',
    '        def __new__(cls, x, y): return tuple.__new__(cls, (float(x), float(y)))',
    '        def __abs__(self): return math.hypot(self[0], self[1])',
    '        def __add__(self, o): return Vec2D(self[0]+o[0], self[1]+o[1])',
    '        def __sub__(self, o): return Vec2D(self[0]-o[0], self[1]-o[1])',
    '    _state = {"ops": [], "pts": [(0.0, 0.0)], "bg": "#ffffff", "turtles": []}',
    '    class _Screen:',
    '        def bgcolor(self, c=None):',
    '            if c is not None: _state["bg"] = str(c)',
    '            return _state["bg"]',
    '        def exitonclick(self): pass',
    '        def mainloop(self): pass',
    '        def setup(self, *a, **k): pass',
    '        def title(self, *a, **k): pass',
    '    class Turtle:',
    '        def __init__(self, shape="classic", undobuffersize=1000, visible=True):',
    '            self._x = 0.0; self._y = 0.0; self._angle = 0.0',
    '            self._down = True; self._pen = "#111827"; self._fill = "#16a34a"',
    '            self._width = 2; self._shape = shape; self._visible = visible',
    '            self._filling = False; self._fill_pts = []',
    '            _state["turtles"].append(self)',
    '        def _rec_pt(self, x, y): _state["pts"].append((x, y))',
    '        def _move(self, nx, ny):',
    '            nx, ny = float(nx), float(ny)',
    '            if self._down:',
    '                _state["ops"].append(["line", self._x, self._y, nx, ny, self._pen, self._width, self._angle, self._fill, self._shape, self._visible])',
    '            elif abs(nx - self._x) > 1e-6 or abs(ny - self._y) > 1e-6:',
    '                _state["ops"].append(["move", self._x, self._y, nx, ny, self._angle, self._fill, self._pen, self._shape, self._visible])',
    '            self._x, self._y = nx, ny',
    '            self._rec_pt(self._x, self._y)',
    '            if self._filling: self._fill_pts.append((self._x, self._y))',
    '        def forward(self, d):',
    '            rad = math.radians(self._angle)',
    '            self._move(self._x + d * math.cos(rad), self._y + d * math.sin(rad))',
    '        fd = forward',
    '        def backward(self, d): self.forward(-d)',
    '        bk = back = backward',
    '        def left(self, a):',
    '            old = self._angle; self._angle = (self._angle + float(a)) % 360',
    '            _state["ops"].append(["turn", self._x, self._y, old, old + float(a), self._fill, self._pen, self._shape, self._visible])',
    '        lt = left',
    '        def right(self, a):',
    '            old = self._angle; self._angle = (self._angle - float(a)) % 360',
    '            _state["ops"].append(["turn", self._x, self._y, old, old - float(a), self._fill, self._pen, self._shape, self._visible])',
    '        rt = right',
    '        def goto(self, x, y=None):',
    '            if y is None and isinstance(x, (tuple, list)): x, y = x[0], x[1]',
    '            self._move(float(x), float(y))',
    '        setpos = setposition = goto',
    '        def setx(self, x): self._move(float(x), self._y)',
    '        def sety(self, y): self._move(self._x, float(y))',
    '        def home(self): self.goto(0, 0); self._angle = 0.0',
    '        def setheading(self, a): self._angle = float(a) % 360',
    '        seth = setheading',
    '        def heading(self): return self._angle',
    '        def pos(self): return Vec2D(self._x, self._y)',
    '        position = pos',
    '        def xcor(self): return self._x',
    '        def ycor(self): return self._y',
    '        def penup(self): self._down = False',
    '        pu = up = penup',
    '        def pendown(self): self._down = True',
    '        pd = down = pendown',
    '        def pensize(self, w=None):',
    '            if w is not None: self._width = float(w)',
    '            return self._width',
    '        width = pensize',
    '        def pencolor(self, *a):',
    '            if len(a) == 1: self._pen = str(a[0])',
    '            elif len(a) == 3: self._pen = f"rgb({a[0]},{a[1]},{a[2]})"',
    '            return self._pen',
    '        def fillcolor(self, *a):',
    '            if len(a) == 1: self._fill = str(a[0])',
    '            elif len(a) == 3: self._fill = f"rgb({a[0]},{a[1]},{a[2]})"',
    '            return self._fill',
    '        def color(self, *a):',
    '            if len(a) == 1: self._pen = self._fill = str(a[0])',
    '            elif len(a) == 2: self._pen, self._fill = str(a[0]), str(a[1])',
    '            elif len(a) == 3: self._pen = self._fill = f"rgb({a[0]},{a[1]},{a[2]})"',
    '            return (self._pen, self._fill)',
    '        def begin_fill(self):',
    '            self._filling = True; self._fill_pts = [(self._x, self._y)]',
    '        def end_fill(self):',
    '            if self._filling and len(self._fill_pts) >= 3:',
    '                _state["ops"].append(["poly", list(self._fill_pts), self._fill, self._pen, self._width])',
    '            self._filling = False; self._fill_pts = []',
    '        def circle(self, radius, extent=360, steps=None):',
    '            n = steps or max(16, int(abs(extent) / 6))',
    '            step_a = extent / n',
    '            step_l = 2 * math.pi * radius * (abs(extent) / 360.0) / n',
    '            for _ in range(n):',
    '                self._angle = (self._angle + step_a / 2) % 360',
    '                self.forward(step_l)',
    '                self._angle = (self._angle + step_a / 2) % 360',
    '        def dot(self, size=None, *color):',
    '            c = str(color[0]) if color else self._pen',
    '            r = (size or max(self._width + 4, 2 * self._width)) / 2.0',
    '            _state["ops"].append(["dot", self._x, self._y, r, c])',
    '            self._rec_pt(self._x, self._y)',
    '        def shape(self, s=None):',
    '            if s is not None: self._shape = str(s)',
    '            return self._shape',
    '        def stamp(self):',
    '            _state["ops"].append(["stamp", self._x, self._y, self._angle, self._fill, self._pen, self._shape])',
    '            self._rec_pt(self._x, self._y)',
    '            return len(_state["ops"])',
    '        def write(self, arg, move=False, align="left", font=("Arial", 14, "normal")):',
    '            sz = font[1] if isinstance(font, (tuple, list)) and len(font) >= 2 else 14',
    '            wt = "bold" if isinstance(font, (tuple, list)) and len(font) >= 3 and "bold" in str(font[2]).lower() else "normal"',
    '            _state["ops"].append(["text", self._x, self._y, str(arg), self._pen, align, sz, wt])',
    '            self._rec_pt(self._x, self._y + sz)',
    '        def speed(self, s=None): return 0',
    '        def hideturtle(self): self._visible = False',
    '        ht = hideturtle',
    '        def showturtle(self): self._visible = True',
    '        st = showturtle',
    '        def done(self): pass',
    '    _default = [None]',
    '    def _get_def():',
    '        if _default[0] is None: _default[0] = Turtle()',
    '        return _default[0]',
    '    mod.Turtle = Turtle; mod.Pen = Turtle; mod.Vec2D = Vec2D; mod.Screen = _Screen',
    '    for _fn in ("forward","fd","backward","bk","back","left","lt","right","rt","goto","setpos","setposition","setx","sety","home","setheading","seth","heading","pos","position","xcor","ycor","penup","pu","up","pendown","pd","down","pensize","width","pencolor","fillcolor","color","begin_fill","end_fill","circle","dot","shape","stamp","write","speed","hideturtle","ht","showturtle","st"):',
    '        setattr(mod, _fn, (lambda _name: lambda *a, **k: getattr(_get_def(), _name)(*a, **k))(_fn))',
    '    mod.done = lambda: None; mod.mainloop = lambda: None; mod.exitonclick = lambda: None',
    '    mod.bgcolor = lambda *a, **k: _Screen().bgcolor(*a, **k)',
    '    def _export_scene():',
    '        if not _state["ops"]: return ""',
    '        xs = [p[0] for p in _state["pts"]]; ys = [-p[1] for p in _state["pts"]]',
    '        pad = 38',
    '        minx, maxx = min(xs) - pad, max(xs) + pad',
    '        miny, maxy = min(ys) - pad, max(ys) + pad',
    '        return _json.dumps({"bg": _state["bg"], "minx": minx, "maxx": maxx, "miny": miny, "maxy": maxy, "ops": _state["ops"]})',
    '    mod._nlh_export_scene = _export_scene',
    '    sys.modules["turtle"] = mod',
    '_install_nlh_turtle()'
  ].join('\n');

  function createTurtlePlayer(scene) {
    const stage = document.createElement('div');
    stage.className = 'turtle-stage';

    const worldW = Math.max(scene.maxx - scene.minx, 220);
    const worldH = Math.max(scene.maxy - scene.miny, 180);
    const maxW = 500;
    const maxH = 340;
    const scale = Math.min(maxW / worldW, maxH / worldH, 1.8);
    const cssW = Math.max(260, Math.round(worldW * scale));
    const cssH = Math.max(200, Math.round(worldH * scale));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const canvas = document.createElement('canvas');
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    canvas.style.width = `${cssW}px`;
    canvas.style.height = `${cssH}px`;
    const ctx = canvas.getContext('2d');

    const ctrl = document.createElement('div');
    ctrl.className = 'turtle-controls';
    ctrl.innerHTML = `
      <button type="button" class="turtle-ctrl-btn" data-t-pause>⏸ 暫停</button>
      <button type="button" class="turtle-ctrl-btn" data-t-replay>🔄 重播</button>
      <button type="button" class="turtle-ctrl-btn" data-t-speed="0.5">0.5x</button>
      <button type="button" class="turtle-ctrl-btn active" data-t-speed="1">1x</button>
      <button type="button" class="turtle-ctrl-btn" data-t-speed="3">3x</button>
      <button type="button" class="turtle-ctrl-btn" data-t-finish>⚡ 立即完成</button>
      <span class="turtle-status" data-t-status>🐢 繪製中...</span>
    `;
    stage.appendChild(canvas);
    stage.appendChild(ctrl);

    const tx = (x) => (x - scene.minx) * scale;
    const ty = (y) => (-y - scene.miny) * scale;

    function drawTurtleIcon(x, y, angDeg, fillColor, penColor, shape) {
      ctx.save();
      ctx.translate(tx(x), ty(y));
      ctx.rotate((-angDeg * Math.PI) / 180);
      ctx.fillStyle = fillColor || '#16a34a';
      ctx.strokeStyle = penColor || '#0f172a';
      ctx.lineWidth = 1.2;
      if (shape === 'turtle') {
        const s = Math.max(0.75, Math.min(1.1, scale));
        ctx.scale(s, s);
        ctx.beginPath(); ctx.ellipse(0, 0, 8, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(9, 0, 3, 0, Math.PI * 2); ctx.fill();
        [[4, -6], [4, 6], [-5, -6], [-5, 6]].forEach(([lx, ly]) => {
          ctx.beginPath(); ctx.arc(lx, ly, 2, 0, Math.PI * 2); ctx.fill();
        });
      } else {
        ctx.beginPath();
        ctx.moveTo(9, 0);
        ctx.lineTo(-5, -5);
        ctx.lineTo(-2, 0);
        ctx.lineTo(-5, 5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }

    const ops = scene.ops || [];
    // Auto-pace total duration around 2.5s–6.5s at 1x depending on complexity
    let totalLineLen = 0;
    let totalOpsWeight = 0;
    for (const op of ops) {
      if (op[0] === 'line') totalLineLen += Math.hypot(op[3] - op[1], op[4] - op[2]);
      totalOpsWeight += op[0] === 'stamp' ? 1 : 0.3;
    }
    const basePxPerSec = totalLineLen > 2000 ? Math.min(1400, totalLineLen / 4.8) : 170;
    const turnDurMs = ops.length > 40 ? 35 : 130;
    const stampDurMs = ops.length > 50 ? 60 : 110;
    const moveDurMs = ops.length > 50 ? 40 : 80;

    let speedMult = 1;
    let paused = false;
    let finished = false;
    let opIdx = 0;
    let opElapsed = 0;
    let lastTs = 0;
    let rafId = null;
    let cursor = null;

    function getOpDurationMs(op) {
      const k = op[0];
      if (k === 'line') {
        const dist = Math.hypot(op[3] - op[1], op[4] - op[2]);
        return Math.max(45, (dist / basePxPerSec) * 1000);
      }
      if (k === 'move') return moveDurMs;
      if (k === 'turn') return turnDurMs;
      if (k === 'stamp') return stampDurMs;
      if (k === 'poly') return 180;
      if (k === 'text') return 140;
      return 30;
    }

    function drawStaticOp(op) {
      const k = op[0];
      if (k === 'poly') {
        const pts = op[1];
        if (!pts.length) return;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(tx(pts[0][0]), ty(pts[0][1]));
        for (let i = 1; i < pts.length; i++) ctx.lineTo(tx(pts[i][0]), ty(pts[i][1]));
        ctx.closePath();
        ctx.fillStyle = op[2];
        ctx.fill();
        ctx.strokeStyle = op[3];
        ctx.lineWidth = Math.max(1, op[4] * scale);
        ctx.lineJoin = 'round';
        ctx.stroke();
        ctx.restore();
      } else if (k === 'line') {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(tx(op[1]), ty(op[2]));
        ctx.lineTo(tx(op[3]), ty(op[4]));
        ctx.strokeStyle = op[5];
        ctx.lineWidth = Math.max(1.2, op[6] * scale);
        ctx.lineCap = 'round';
        ctx.stroke();
        ctx.restore();
      } else if (k === 'dot') {
        ctx.save();
        ctx.beginPath();
        ctx.arc(tx(op[1]), ty(op[2]), Math.max(1.5, op[3] * scale), 0, Math.PI * 2);
        ctx.fillStyle = op[4];
        ctx.fill();
        ctx.restore();
      } else if (k === 'stamp') {
        drawTurtleIcon(op[1], op[2], op[3], op[4], op[5], op[6]);
      } else if (k === 'text') {
        ctx.save();
        ctx.fillStyle = op[4];
        const alignMap = { center: 'center', right: 'right', left: 'left' };
        ctx.textAlign = alignMap[String(op[5] || 'left').toLowerCase()] || 'left';
        ctx.font = `${op[7] || 'normal'} ${Math.max(10, Math.round((op[6] || 14) * scale))}px sans-serif`;
        ctx.fillText(op[3], tx(op[1]), ty(op[2]));
        ctx.restore();
      }
    }

    function renderFrame() {
      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = scene.bg || '#ffffff';
      ctx.fillRect(0, 0, cssW, cssH);

      // Draw all completed ops
      for (let i = 0; i < opIdx; i++) {
        drawStaticOp(ops[i]);
      }

      // Draw current in-progress op
      if (opIdx < ops.length) {
        const op = ops[opIdx];
        const dur = getOpDurationMs(op) / speedMult;
        const t = dur > 0 ? Math.min(1, opElapsed / dur) : 1;
        const k = op[0];
        if (k === 'line') {
          const cx = op[1] + (op[3] - op[1]) * t;
          const cy = op[2] + (op[4] - op[2]) * t;
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(tx(op[1]), ty(op[2]));
          ctx.lineTo(tx(cx), ty(cy));
          ctx.strokeStyle = op[5];
          ctx.lineWidth = Math.max(1.2, op[6] * scale);
          ctx.lineCap = 'round';
          ctx.stroke();
          ctx.restore();
          cursor = op[10] ? { x: cx, y: cy, ang: op[7], fill: op[8], pen: op[5], shape: op[9] } : null;
        } else if (k === 'move') {
          const cx = op[1] + (op[3] - op[1]) * t;
          const cy = op[2] + (op[4] - op[2]) * t;
          cursor = op[9] ? { x: cx, y: cy, ang: op[5], fill: op[6], pen: op[7], shape: op[8] } : null;
        } else if (k === 'turn') {
          const cang = op[3] + (op[4] - op[3]) * t;
          cursor = op[8] ? { x: op[1], y: op[2], ang: cang, fill: op[5], pen: op[6], shape: op[7] } : null;
        } else if (t >= 0.5) {
          drawStaticOp(op);
        }
      }

      if (cursor) {
        drawTurtleIcon(cursor.x, cursor.y, cursor.ang, cursor.fill, cursor.pen, cursor.shape);
      }
      ctx.restore();
    }

    const pauseBtn = ctrl.querySelector('[data-t-pause]');
    const statusEl = ctrl.querySelector('[data-t-status]');

    function tick(ts) {
      if (!canvas.isConnected) return;
      if (!lastTs) lastTs = ts;
      const dt = Math.min(80, ts - lastTs);
      lastTs = ts;

      if (!paused && !finished) {
        opElapsed += dt;
        while (opIdx < ops.length) {
          const dur = getOpDurationMs(ops[opIdx]) / speedMult;
          if (opElapsed >= dur) {
            opElapsed -= dur;
            const doneOp = ops[opIdx];
            if (doneOp[0] === 'line' && doneOp[10]) {
              cursor = { x: doneOp[3], y: doneOp[4], ang: doneOp[7], fill: doneOp[8], pen: doneOp[5], shape: doneOp[9] };
            } else if (doneOp[0] === 'turn' && doneOp[8]) {
              cursor = { x: doneOp[1], y: doneOp[2], ang: doneOp[4], fill: doneOp[5], pen: doneOp[6], shape: doneOp[7] };
            } else if (doneOp[0] === 'move' && doneOp[9]) {
              cursor = { x: doneOp[3], y: doneOp[4], ang: doneOp[5], fill: doneOp[6], pen: doneOp[7], shape: doneOp[8] };
            }
            opIdx++;
          } else {
            break;
          }
        }
        if (opIdx >= ops.length) {
          finished = true;
          statusEl.textContent = '✅ 繪製完成';
          pauseBtn.textContent = '▶ 繼續';
        }
      }

      renderFrame();
      if (!finished) {
        rafId = requestAnimationFrame(tick);
      }
    }

    function startAnim(reset) {
      if (rafId) cancelAnimationFrame(rafId);
      if (reset) {
        opIdx = 0;
        opElapsed = 0;
        finished = false;
        cursor = null;
      }
      paused = false;
      lastTs = 0;
      pauseBtn.textContent = '⏸ 暫停';
      statusEl.textContent = '🐢 繪製中...';
      rafId = requestAnimationFrame(tick);
    }

    pauseBtn.addEventListener('click', () => {
      if (finished) { startAnim(true); return; }
      paused = !paused;
      pauseBtn.textContent = paused ? '▶ 繼續' : '⏸ 暫停';
      statusEl.textContent = paused ? '⏸ 已暫停' : '🐢 繪製中...';
      if (!paused) { lastTs = 0; rafId = requestAnimationFrame(tick); }
    });

    ctrl.querySelector('[data-t-replay]').addEventListener('click', () => startAnim(true));

    ctrl.querySelector('[data-t-finish]').addEventListener('click', () => {
      if (rafId) cancelAnimationFrame(rafId);
      opIdx = ops.length;
      finished = true;
      paused = false;
      // Set final cursor if last visible turtle op exists
      for (let i = ops.length - 1; i >= 0; i--) {
        const o = ops[i];
        if (o[0] === 'line' && o[10]) { cursor = { x: o[3], y: o[4], ang: o[7], fill: o[8], pen: o[5], shape: o[9] }; break; }
        if (o[0] === 'turn' && o[8]) { cursor = { x: o[1], y: o[2], ang: o[4], fill: o[5], pen: o[6], shape: o[7] }; break; }
      }
      renderFrame();
      statusEl.textContent = '✅ 繪製完成';
      pauseBtn.textContent = '▶ 繼續';
    });

    ctrl.querySelectorAll('[data-t-speed]').forEach((btn) => {
      btn.addEventListener('click', () => {
        speedMult = Number(btn.getAttribute('data-t-speed')) || 1;
        ctrl.querySelectorAll('[data-t-speed]').forEach((b) => b.classList.toggle('active', b === btn));
      });
    });

    startAnim(true);
    return stage;
  }

  const MPL_HOOK_PY = [
    'import matplotlib',
    'matplotlib.use("Agg")',
    'import matplotlib.pyplot as _nlh_plt, io as _nlh_io, base64 as _nlh_b64',
    '_nlh_mpl_images = []',
    'def _nlh_capture_figs():',
    '    for num in list(_nlh_plt.get_fignums()):',
    '        fig = _nlh_plt.figure(num)',
    '        buf = _nlh_io.BytesIO()',
    '        fig.savefig(buf, format="png", bbox_inches="tight", dpi=110)',
    '        _nlh_mpl_images.append("data:image/png;base64," + _nlh_b64.b64encode(buf.getvalue()).decode("ascii"))',
    '        _nlh_plt.close(fig)',
    '_nlh_plt.show = lambda *a, **k: _nlh_capture_figs()'
  ].join('\n');

  async function installInputPrompt(py, outBuf) {
    window._nlhInlinePrompt = (msg) => {
      const val = window.prompt(msg ? String(msg) : '請輸入資料 (input)：', '');
      if (val === null) throw new Error('已取消輸入');
      outBuf.push((msg ? String(msg) : '') + val);
      return val;
    };
    await py.runPythonAsync(
      'import builtins, js\n' +
      'builtins.input = lambda prompt="": str(js._nlhInlinePrompt(prompt))\n'
    );
  }

  function renderConsoleWithMedia(outEl, stdoutText, stderrText, turtleScenes, imgList) {
    outEl.innerHTML = '';
    const hasMedia = (turtleScenes && turtleScenes.length) || (imgList && imgList.length);
    const textContent = stderrText
      ? (stdoutText ? stdoutText + '\n' : '') + stderrText
      : (stdoutText || (hasMedia ? '' : '（程式執行完成，無標準輸出）'));

    if (textContent) {
      const pre = document.createElement('div');
      pre.textContent = textContent;
      outEl.appendChild(pre);
    }
    if (hasMedia) {
      const mediaBox = document.createElement('div');
      mediaBox.className = 'inline-run-media';
      (turtleScenes || []).forEach((scene) => {
        mediaBox.appendChild(createTurtlePlayer(scene));
      });
      (imgList || []).forEach((src) => {
        const img = document.createElement('img');
        img.src = src;
        img.alt = 'Python 圖表輸出';
        mediaBox.appendChild(img);
      });
      outEl.appendChild(mediaBox);
    }
  }

  async function runInlinePython(code, outEl, runBtn) {
    const origLabel = runBtn.textContent;
    runBtn.disabled = true;
    runBtn.textContent = '⏳ 執行中...';
    outEl.className = 'inline-run-console show';
    outEl.textContent = pyodideInstance ? '執行中...' : '⏳ 首次載入 Python 引擎（Pyodide），請稍候...';

    try {
      const usesTurtle = /\b(?:import|from)\s+turtle\b/.test(code);
      const pkgs = detectRequiredPackages(code);
      const usesMpl = pkgs.includes('matplotlib');
      const py = await ensurePyodide(pkgs);
      let outBuf = [];
      let errBuf = [];
      py.setStdout({ batched: (line) => outBuf.push(line) });
      py.setStderr({ batched: (line) => errBuf.push(line) });

      if (usesTurtle) {
        await py.runPythonAsync(TURTLE_SHIM_PY);
      }
      if (usesMpl) {
        await py.runPythonAsync(MPL_HOOK_PY);
      }
      if (/\binput\s*\(/.test(code)) {
        await installInputPrompt(py, outBuf);
      }

      await py.runPythonAsync(code);

      const turtleScenes = [];
      const imgList = [];
      if (usesTurtle) {
        const rawScene = await py.runPythonAsync('import sys; sys.modules["turtle"]._nlh_export_scene()');
        if (rawScene) {
          try { turtleScenes.push(JSON.parse(String(rawScene))); } catch {}
        }
      }
      if (usesMpl) {
        const rawImgs = await py.runPythonAsync('_nlh_capture_figs(); import json; json.dumps(_nlh_mpl_images)');
        try {
          const parsed = JSON.parse(rawImgs || '[]');
          if (Array.isArray(parsed)) parsed.forEach((u) => imgList.push(u));
        } catch {}
      }

      const stdoutText = outBuf.join('\n');
      const stderrText = errBuf.join('\n');
      outEl.className = stderrText ? 'inline-run-console show err' : 'inline-run-console show';
      renderConsoleWithMedia(outEl, stdoutText, stderrText, turtleScenes, imgList);
    } catch (err) {
      outEl.className = 'inline-run-console show err';
      let msg = String(err && err.message ? err.message : err);
      if (/NameError:/.test(msg)) {
        msg += '\n\n💡 提示：此段程式可能接續上方範例的變數，請先依序點擊上方區塊的「▶ 原地執行」建立資料後再執行本段。';
      }
      outEl.textContent = msg;
    } finally {
      runBtn.disabled = false;
      runBtn.textContent = origLabel;
    }
  }

  // Classify a <pre><code> block to decide whether it should be runnable in Pyodide
  function classifyCodeBlock(cls, rawCode) {
    const code = String(rawCode || '').trim();
    if (/\blanguage-plantuml\b/i.test(cls)) {
      return { langLabel: 'plantuml', runnable: false, badge: '' };
    }
    if (/\blanguage-(bash|sh|shell|console)\b/i.test(cls)) {
      return { langLabel: 'shell', runnable: false, badge: '' };
    }
    if (/\blanguage-(text|plaintext|output)\b/i.test(cls)) {
      return { langLabel: 'output', runnable: false, badge: '' };
    }
    const isPython = /\blanguage-py(?:thon)?\b/i.test(cls);
    if (!isPython) {
      // Untagged blocks in legacy lectures are almost always program output or directory trees
      return { langLabel: 'output', runnable: false, badge: '' };
    }

    // 1. Infinite loop quiz guard (prevents freezing browser main thread)
    if (/\bwhile\s+True\b/.test(code) && (!/\b(?:break|return)\b/.test(code) || /n\s*\+=\s*2[\s\S]*if\s+n\s*==\s*100/.test(code))) {
      return { langLabel: 'python', runnable: false, badge: '⚠️ 無窮迴圈考題（停用執行）', warn: true };
    }
    // 2. Desktop / external-only third-party packages not supported in Pyodide
    if (/\b(?:import|from)\s+(?:pytube|tkinter|Tkinter|pygame|cv2|selenium|pyautogui|yfinance|twstock|discord|flask|django|yt_dlp|webbrowser)\b/.test(code)) {
      return { langLabel: 'python', runnable: false, badge: '🖥️ 需本機 Python 執行' };
    }
    // 3. External HTTP requests or local file reads (without creating the file in the same block)
    const hasHttp = /\b(?:import|from)\s+(?:requests|urllib)\b|https?:\/\//.test(code);
    const hasPandasFileIo = /\.(?:read_csv|read_excel|read_json)\s*\(/.test(code);
    const hasOpenReadOnly = /\bopen\s*\(/.test(code) && !/open\s*\([^)]*['"][wa]\+?['"]/.test(code);
    if (hasHttp || hasPandasFileIo || hasOpenReadOnly) {
      return { langLabel: 'python', runnable: false, badge: '🖥️ 需本機檔案／網路環境' };
    }
    // 4. Intentional syntax error / pseudocode / incomplete snippet demos
    const isPseudocodeOrIntentionalErr =
      /^\s*and\s*=\s*1\b/m.test(code) ||
      /^\s*move\s*\([^)]*\)\s*=/m.test(code) ||
      /^\s*def\s+hello2a\s*\(\s*msg\s*=.*,\s*name\s*\)/m.test(code) ||
      /^\s*#\s*syntax error\b/im.test(code) ||
      /\.\.\.|…/.test(code) && /People\s*\(/.test(code) ||
      /^\s*try:\s*\n(?:\s*#.*\n)*\s*except\b/m.test(code) ||
      /^\s*if\s*\([^)]+\):\s*$/.test(code) ||
      /^\s*# 類別的宣告/m.test(code) && !/\bpass\b/.test(code) ||
      /print\s*\(\s*"Good job"[\s\S]*?\n\s*elif\b/.test(code) ||
      /prime2\s*\(\s*start\s*=\s*5\s*,\s*10\s*\)/.test(code) ||
      /t\(1:4\)|t\[0\]\s*=\s*['"]A['"]/.test(code);
    if (isPseudocodeOrIntentionalErr) {
      return { langLabel: 'python', runnable: false, muted: true, badge: '📌 語法／觀念示範' };
    }
    // 5. Pure syntax-illustration snippets with no visible output/visual/input effect
    const hasVisibleEffect = /\b(?:print|input)\s*\(|\b(?:import|from)\s+(?:turtle|this)\b|\bplt\.|\.plot\s*\(|\bdisplay\s*\(/.test(code);
    if (!hasVisibleEffect) {
      return { langLabel: 'python', runnable: false, muted: true, badge: '📖 語法範例' };
    }

    return { langLabel: 'python', runnable: true, muted: false, badge: '' };
  }

  // Step-by-step Python execution tracer via sys.settrace (captures line, variables & stdout per step)
  const TRACE_RUNNER_PY = [
    'import sys, io, json, types, traceback',
    'def _nlh_trace_exec(user_code, max_steps=300):',
    '    steps = []',
    '    out_buf = io.StringIO()',
    '    old_out = sys.stdout',
    '    sys.stdout = out_buf',
    '    ns = {"__name__": "__main__"}',
    '    def _snap_vars(loc):',
    '        res = {}',
    '        for k, v in loc.items():',
    '            if k.startswith("__") or isinstance(v, types.ModuleType):',
    '                continue',
    '            if callable(v) and isinstance(v, (types.FunctionType, type)):',
    '                res[k] = {"t": "def" if isinstance(v, types.FunctionType) else "class", "v": f"<{type(v).__name__} {k}>"}',
    '                continue',
    '            try:',
    '                rv = repr(v)',
    '            except Exception:',
    '                rv = f"<{type(v).__name__}>"',
    '            if len(rv) > 120: rv = rv[:117] + "..."',
    '            res[k] = {"t": type(v).__name__, "v": rv}',
    '        return res',
    '    truncated = False',
    '    def _tracer(frame, event, arg):',
    '        nonlocal truncated',
    '        if frame.f_code.co_filename != "<trace.py>":',
    '            return _tracer',
    '        if event == "line":',
    '            if len(steps) >= max_steps:',
    '                truncated = True',
    '                return None',
    '            steps.append({"line": frame.f_lineno, "vars": _snap_vars(frame.f_locals), "stdout": out_buf.getvalue()})',
    '        return _tracer',
    '    err_msg = ""',
    '    try:',
    '        code_obj = compile(user_code, "<trace.py>", "exec")',
    '        sys.settrace(_tracer)',
    '        exec(code_obj, ns, ns)',
    '    except Exception:',
    '        err_msg = traceback.format_exc()',
    '    finally:',
    '        sys.settrace(None)',
    '        sys.stdout = old_out',
    '    steps.append({"line": 0, "vars": _snap_vars(ns), "stdout": out_buf.getvalue()})',
    '    return json.dumps({"steps": steps, "truncated": truncated, "error": err_msg}, ensure_ascii=False)'
  ].join('\n');

  function renderTraceViewer(outEl, code, traceData) {
    const steps = (traceData && traceData.steps) || [];
    if (!steps.length) {
      outEl.textContent = '（沒有可追蹤的執行步驟）';
      return;
    }
    const codeLines = String(code || '').replace(/\r\n/g, '\n').split('\n');
    let curIdx = 0;
    let playTimer = null;

    outEl.innerHTML = '';
    const box = document.createElement('div');
    box.className = 'trace-viewer';
    box.innerHTML = `
      <div class="trace-bar">
        <button type="button" class="turtle-ctrl-btn" data-tr-first>⏮ 第一步</button>
        <button type="button" class="turtle-ctrl-btn" data-tr-prev>◀ 上一步</button>
        <button type="button" class="turtle-ctrl-btn active" data-tr-next>▶ 下一步</button>
        <button type="button" class="turtle-ctrl-btn" data-tr-last>⏭ 最後一步</button>
        <button type="button" class="turtle-ctrl-btn" data-tr-auto>▶ 自動播放</button>
        <span class="trace-step-label" data-tr-label></span>
      </div>
      <div class="trace-grid">
        <div class="trace-pane">
          <div class="trace-pane-head">📍 執行位置（高亮為即將執行的行）</div>
          <div class="trace-code-lines" data-tr-code></div>
        </div>
        <div class="trace-pane">
          <div class="trace-pane-head">📦 變數狀態變化（Variables）</div>
          <div class="trace-vars-wrap" data-tr-vars></div>
        </div>
      </div>
      <div class="trace-stdout-box" data-tr-stdout></div>
    `;
    outEl.appendChild(box);

    const codeWrap = box.querySelector('[data-tr-code]');
    const varsWrap = box.querySelector('[data-tr-vars]');
    const outBox = box.querySelector('[data-tr-stdout]');
    const stepLabel = box.querySelector('[data-tr-label]');
    const autoBtn = box.querySelector('[data-tr-auto]');

    function stopAuto() {
      if (playTimer) { clearInterval(playTimer); playTimer = null; }
      autoBtn.textContent = '▶ 自動播放';
    }

    function renderStep() {
      if (!box.isConnected) { stopAuto(); return; }
      const st = steps[curIdx];
      const prev = curIdx > 0 ? steps[curIdx - 1] : null;
      const isFinal = st.line === 0;
      stepLabel.textContent = isFinal
        ? `✅ 執行完成（步驟 ${curIdx + 1} / ${steps.length}）`
        : `第 ${st.line} 行 · 步驟 ${curIdx + 1} / ${steps.length}`;

      codeWrap.innerHTML = codeLines.map((ln, i) => {
        const lnNo = i + 1;
        const active = !isFinal && lnNo === st.line;
        return `<div class="trace-line ${active ? 'active' : ''}"><span class="trace-ln">${active ? '👉' : lnNo}</span><span>${escapeHtml(ln || ' ')}</span></div>`;
      }).join('');
      const activeLine = codeWrap.querySelector('.trace-line.active');
      if (activeLine) activeLine.scrollIntoView({ block: 'nearest' });

      const entries = Object.entries(st.vars || {});
      if (!entries.length) {
        varsWrap.innerHTML = '<div class="trace-empty">（目前尚無變數）</div>';
      } else {
        const prevVars = (prev && prev.vars) || {};
        const rows = entries.map(([k, info]) => {
          const existed = Object.prototype.hasOwnProperty.call(prevVars, k);
          const changed = existed && (prevVars[k].v !== info.v || prevVars[k].t !== info.t);
          const isNew = !existed && curIdx > 0;
          const rowCls = isNew ? 'var-new' : (changed ? 'var-changed' : '');
          const badge = isNew
            ? '<span class="trace-var-badge new">新增</span>'
            : (changed ? '<span class="trace-var-badge changed">更新</span>' : '');
          return `<tr class="${rowCls}"><td><strong>${escapeHtml(k)}</strong>${badge}</td><td style="color:#94a3b8;">${escapeHtml(info.t)}</td><td>${escapeHtml(info.v)}</td></tr>`;
        }).join('');
        varsWrap.innerHTML = `
          <table class="trace-vars-table">
            <thead><tr><th>變數</th><th>型態</th><th>目前數值</th></tr></thead>
            <tbody>${rows}</tbody>
          </table>
        `;
      }

      let outTxt = st.stdout ? `螢幕輸出：\n${st.stdout}` : '螢幕輸出：（目前尚未輸出）';
      if (isFinal && traceData.error) {
        outTxt += `\n⚠️ 執行錯誤：\n${traceData.error}`;
      }
      if (isFinal && traceData.truncated) {
        outTxt += '\n（註：步驟超過 300 步，已自動截斷）';
      }
      outBox.textContent = outTxt;
    }

    box.querySelector('[data-tr-first]').addEventListener('click', () => { stopAuto(); curIdx = 0; renderStep(); });
    box.querySelector('[data-tr-prev]').addEventListener('click', () => { stopAuto(); if (curIdx > 0) { curIdx--; renderStep(); } });
    box.querySelector('[data-tr-next]').addEventListener('click', () => { stopAuto(); if (curIdx < steps.length - 1) { curIdx++; renderStep(); } });
    box.querySelector('[data-tr-last]').addEventListener('click', () => { stopAuto(); curIdx = steps.length - 1; renderStep(); });
    autoBtn.addEventListener('click', () => {
      if (playTimer) { stopAuto(); return; }
      if (curIdx >= steps.length - 1) curIdx = 0;
      autoBtn.textContent = '⏸ 暫停播放';
      renderStep();
      playTimer = setInterval(() => {
        if (curIdx < steps.length - 1) {
          curIdx++;
          renderStep();
        } else {
          stopAuto();
        }
      }, 650);
    });

    renderStep();
  }

  async function runTracePython(code, outEl, traceBtn, extraPkgs, onSuccess) {
    const origLabel = traceBtn.textContent;
    traceBtn.disabled = true;
    traceBtn.textContent = '⏳ 追蹤中...';
    outEl.className = 'inline-run-console show';
    outEl.textContent = pyodideInstance ? '正在記錄逐步執行軌跡...' : '⏳ 首次載入 Python 引擎（Pyodide），請稍候...';

    try {
      const pkgs = Array.from(new Set([...(extraPkgs || []), ...detectRequiredPackages(code)]));
      const py = await ensurePyodide(pkgs);
      if (/\b(?:import|from)\s+turtle\b/.test(code)) {
        await py.runPythonAsync(TURTLE_SHIM_PY);
      }
      if (pkgs.includes('matplotlib')) {
        await py.runPythonAsync(MPL_HOOK_PY);
      }
      if (/\binput\s*\(/.test(code)) {
        await installInputPrompt(py, []);
      }
      await py.runPythonAsync(TRACE_RUNNER_PY);
      py.globals.set('_nlh_trace_src', String(code || ''));
      const rawJson = await py.runPythonAsync('_nlh_trace_exec(_nlh_trace_src)');
      const traceData = JSON.parse(String(rawJson || '{}'));
      outEl.className = 'inline-run-console show';
      renderTraceViewer(outEl, code, traceData);
      if (typeof onSuccess === 'function') onSuccess();
    } catch (err) {
      outEl.className = 'inline-run-console show err';
      outEl.textContent = String(err && err.message ? err.message : err);
    } finally {
      traceBtn.disabled = false;
      traceBtn.textContent = origLabel;
    }
  }

  function mountFusedLabCard(mountEl, u, lab, scopeKey, pageCode) {
    if (!mountEl || !lab) return;
    const labDraftKey = `nlh_py_lab_draft_${getScope()}_${u.id}`;
    const savedLabDraft = localStorage.getItem(labDraftKey);
    const codeToShow = savedLabDraft != null ? savedLabDraft : lab.starterCode;
    const pkgs = Array.isArray(lab.packages) && lab.packages.length ? lab.packages.join(', ') : 'Python 標準函式庫';
    const cleanLabTitle = stripLabPrefix(lab.title);
    const displayLabTitle = pageCode ? `${pageCode} ${cleanLabTitle}` : cleanLabTitle;

    mountEl.id = 'interact_lab';
    mountEl.innerHTML = `
      <div class="fused-lab-card">
        <div class="lab-layout">
          <div class="lab-brief">
            <div class="lab-badge">🧪 動手實作任務</div>
            <h3 style="margin:6px 0 8px;">${escapeHtml(displayLabTitle)}</h3>
            <div style="margin-bottom:10px;">
              ${renderCastBubbleHtml('ta', '助教任務指引', lab.goal)}
            </div>
            <div style="font-size:0.78rem;color:var(--subtle);margin-bottom:10px;">
              <strong>執行環境：</strong>瀏覽器內建 Pyodide（${escapeHtml(pkgs)}）
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" class="btn" id="btnToggleHint">💡 顯示提示</button>
              <button type="button" class="btn" id="btnResetLab">↺ 重設起始程式</button>
            </div>
            <div class="lab-hint-box" id="labHintBox">
              ${renderCastBubbleHtml('ta', '助教小提示', lab.hint || '觀察程式輸出是否符合題目要求。')}
            </div>
          </div>

          <div class="lab-ide">
            <div class="ide-bar">
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                <button type="button" class="btn primary" id="btnRunPy">▶ 執行 Python (Ctrl+Enter)</button>
                <button type="button" class="btn" id="btnTraceLab">👣 逐步追蹤變數</button>
              </div>
              <span class="ide-status" id="pyEngineStatus">
                ${pyodideInstance ? '⚡ Pyodide 就緒' : '⏳ 按下執行時自動載入 Python 引擎'}
              </span>
            </div>
            <textarea id="labEditor" class="ide-editor" spellcheck="false"></textarea>
            <div class="ide-console-head">
              <span>終端輸出 / 變數追蹤</span>
              <button type="button" class="code-mini-btn" id="btnClearConsole">清除輸出</button>
            </div>
            <div id="labConsole" class="ide-console">（按下「▶ 執行 Python」或「👣 逐步追蹤變數」查看結果）</div>
            <div id="labVerdict" class="lab-verdict"></div>
          </div>
        </div>
      </div>
    `;

    const editor = document.getElementById('labEditor');
    editor.value = codeToShow;
    editor.addEventListener('input', () => {
      try { localStorage.setItem(labDraftKey, editor.value); } catch {}
    });
    editor.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') {
        e.preventDefault();
        const s = editor.selectionStart, end = editor.selectionEnd;
        editor.value = editor.value.substring(0, s) + '    ' + editor.value.substring(end);
        editor.selectionStart = editor.selectionEnd = s + 4;
      } else if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        runLabCode(u, lab, scopeKey);
      }
    });

    document.getElementById('btnRunPy').addEventListener('click', () => runLabCode(u, lab, scopeKey));
    document.getElementById('btnTraceLab').addEventListener('click', () => {
      const con = document.getElementById('labConsole');
      const btn = document.getElementById('btnTraceLab');
      runTracePython(editor.value, con, btn, lab.packages || [], () => {
        markLectureInteractionDone(scopeKey, 'lab', u.id);
      });
    });
    document.getElementById('btnResetLab').addEventListener('click', () => {
      editor.value = lab.starterCode;
      try { localStorage.removeItem(labDraftKey); } catch {}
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

  // Enhance <pre><code> blocks inside lecture prose with Copy, Inline Edit, In-Place Run & Step-by-Step Trace
  function enhanceCodeBlocks(rootEl, scopeKey) {
    if (!rootEl) return;
    let runnableIdx = 0;
    const doneMap = (scopeKey && progress.interactions && progress.interactions[scopeKey]) || {};

    rootEl.querySelectorAll('pre').forEach((pre) => {
      if (pre.parentElement && pre.parentElement.classList.contains('code-wrap')) return;
      const codeEl = pre.querySelector('code');
      const cls = (codeEl && codeEl.className) || '';
      const rawCode = (codeEl ? codeEl.textContent : pre.textContent) || '';
      const info = classifyCodeBlock(cls, rawCode);
      const inDetails = !!pre.closest('details');
      const isTracked = info.runnable && !inDetails;
      const myIdx = isTracked ? runnableIdx++ : -1;
      const itemKey = myIdx >= 0 ? 'code_' + myIdx : '';
      const alreadyDone = !!(itemKey && doneMap[itemKey]);

      const wrap = document.createElement('div');
      wrap.className = info.runnable ? 'code-wrap' : 'code-wrap code-muted';
      if (itemKey) wrap.id = 'interact_' + itemKey;
      const badgeHtml = info.badge
        ? `<span class="code-status-tag ${info.warn ? 'warn' : ''}">${info.badge}</span>`
        : '';
      const statusTagHtml = isTracked
        ? `<span class="code-pending-tag ${alreadyDone ? 'done' : ''}" data-code-status>${alreadyDone ? `✅ 互動 #${myIdx + 1} 已完成` : `○ 互動 #${myIdx + 1} 未完成`}</span>`
        : '';
      wrap.innerHTML = `
        <div class="code-toolbar">
          <span style="display:inline-flex;align-items:center;gap:8px;">${info.langLabel}${statusTagHtml}</span>
          <div class="code-toolbar-btns">
            ${badgeHtml}
            <button type="button" class="code-mini-btn" data-copy-code>📋 複製</button>
            ${
              info.runnable
                ? `<button type="button" class="code-mini-btn" data-edit-inline>✏️ 編輯試改</button>
                   <button type="button" class="code-mini-btn trace-btn" data-trace-inline>👣 逐步追蹤</button>
                   <button type="button" class="code-mini-btn run-btn ${alreadyDone ? 'done-mark' : ''}" data-run-inline>${alreadyDone ? '✅ 再次執行' : '▶ 原地執行'}</button>`
                : ''
            }
          </div>
        </div>
      `;
      pre.parentNode.insertBefore(wrap, pre);
      wrap.appendChild(pre);

      let editorEl = null;
      let consoleEl = null;

      function getCurrentCode() {
        return editorEl ? editorEl.value : rawCode;
      }
      function ensureConsole() {
        if (!consoleEl) {
          consoleEl = document.createElement('div');
          consoleEl.className = 'inline-run-console';
          wrap.appendChild(consoleEl);
        }
        return consoleEl;
      }

      wrap.querySelector('[data-copy-code]').addEventListener('click', (e) => {
        navigator.clipboard?.writeText(getCurrentCode());
        e.currentTarget.textContent = '✅ 已複製';
        setTimeout(() => { e.currentTarget.textContent = '📋 複製'; }, 1400);
      });

      const editBtn = wrap.querySelector('[data-edit-inline]');
      const runBtn = wrap.querySelector('[data-run-inline]');
      const traceBtn = wrap.querySelector('[data-trace-inline]');

      if (editBtn) {
        editBtn.addEventListener('click', () => {
          if (!editorEl) {
            editorEl = document.createElement('textarea');
            editorEl.className = 'inline-code-editor';
            editorEl.spellcheck = false;
            editorEl.value = rawCode.trimEnd();
            const lineCount = Math.max(3, Math.min(18, editorEl.value.split('\n').length + 1));
            editorEl.rows = lineCount;
            editorEl.addEventListener('keydown', (ev) => {
              if (ev.key === 'Tab') {
                ev.preventDefault();
                const s = editorEl.selectionStart, end = editorEl.selectionEnd;
                editorEl.value = editorEl.value.substring(0, s) + '    ' + editorEl.value.substring(end);
                editorEl.selectionStart = editorEl.selectionEnd = s + 4;
              } else if ((ev.ctrlKey || ev.metaKey) && ev.key === 'Enter') {
                ev.preventDefault();
                runBtn && runBtn.click();
              }
            });
            pre.style.display = 'none';
            pre.insertAdjacentElement('afterend', editorEl);
            editBtn.textContent = '↺ 還原範例';
            editorEl.focus();
          } else {
            editorEl.remove();
            editorEl = null;
            pre.style.display = '';
            editBtn.textContent = '✏️ 編輯試改';
          }
        });
      }

      function markDoneUI() {
        if (scopeKey && itemKey) {
          markLectureInteractionDone(scopeKey, itemKey);
          if (runBtn) {
            runBtn.classList.add('done-mark');
            runBtn.textContent = '✅ 再次執行';
          }
          const stTag = wrap.querySelector('[data-code-status]');
          if (stTag) {
            stTag.classList.add('done');
            stTag.textContent = `✅ 互動 #${myIdx + 1} 已完成`;
          }
        }
      }

      if (runBtn) {
        runBtn.addEventListener('click', () => {
          runInlinePython(getCurrentCode(), ensureConsole(), runBtn).then(() => markDoneUI());
        });
      }

      if (traceBtn) {
        traceBtn.addEventListener('click', () => {
          runTracePython(getCurrentCode(), ensureConsole(), traceBtn, [], () => markDoneUI());
        });
      }
    });
  }

  // ----- Interactive Self-Quiz Progressive Enhancement -----
  function mdInlineToHtml(md) {
    let s = escapeHtml(String(md || '').trim());
    s = s.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/`([^`]+)`/g, '<code>$1</code>');
    s = s.replace(/\n\s*\*\s+/g, '<br>• ');
    s = s.replace(/^\*\s+/, '• ');
    s = s.replace(/\n+/g, '<br>');
    return s;
  }

  function cleanExplanationFromDetails(detText) {
    // Extract explanation portion from details raw markdown text
    let body = detText.replace(/點擊查看[\s\S]*?\n/, '').trim();
    const expMatch = body.match(/(?:詳細解析|解析|回饋)[：:]*\s*([\s\S]*)/);
    if (expMatch) {
      return mdInlineToHtml(expMatch[1].replace(/^\*\*\s*/, '').trim());
    }
    // Strip leading answer line
    body = body.replace(/^[\*\s]*\*\*正確答案[\s\S]*?\n+/, '').trim();
    return mdInlineToHtml(body);
  }

  function parseAbcdParagraph(pEl) {
    if (!pEl || pEl.tagName !== 'P') return null;
    const lines = pEl.innerHTML.split(/\n/).map((l) => l.trim()).filter(Boolean);
    const opts = [];
    for (const ln of lines) {
      const m = ln.match(/^([A-D])\)\s*([\s\S]+)$/);
      if (m) opts.push({ key: m[1], html: m[2].trim() });
    }
    return opts.length >= 2 ? opts : null;
  }

  function parseCheckboxOptions(el) {
    if (!el) return null;
    if (el.tagName === 'UL') {
      const items = Array.from(el.querySelectorAll(':scope > li'));
      const opts = [];
      for (const li of items) {
        const m = li.innerHTML.trim().match(/^\[[ xX]\]\s*([\s\S]+)$/);
        if (m) opts.push({ text: li.textContent.replace(/^\[[ xX]\]\s*/, '').trim(), html: m[1].trim() });
      }
      return opts.length >= 2 ? { opts, promptHtml: '' } : null;
    }
    if (el.tagName === 'P' && /-\s*\[\s*\]/.test(el.textContent)) {
      const lines = el.innerHTML.split(/\n/).map((l) => l.trim()).filter(Boolean);
      const promptLines = [];
      const opts = [];
      for (const ln of lines) {
        const m = ln.match(/^-\s*\[[ xX]\]\s*([\s\S]+)$/);
        if (m) {
          const tmp = document.createElement('span');
          tmp.innerHTML = m[1].trim();
          opts.push({ text: tmp.textContent.trim(), html: m[1].trim() });
        } else {
          promptLines.push(ln);
        }
      }
      return opts.length >= 2 ? { opts, promptHtml: promptLines.join('<br>') } : null;
    }
    return null;
  }

  function normalizeQuizText(s) {
    return String(s || '').replace(/`/g, '').replace(/\s+/g, ' ').trim().toLowerCase();
  }

  function buildInteractiveChoiceCard({ quizKey, options, correctKeys, isMulti, explanationHtml }) {
    const card = document.createElement('div');
    card.className = 'sq-card';
    const selected = new Set();
    let solved = false;

    const hintTag = isMulti
      ? '<div class="sq-mode-hint">☑️ 複選題（請勾選所有正確選項後點擊「檢查答案」）</div>'
      : '<div class="sq-mode-hint">👆 單選題（直接點選選項即可作答）</div>';

    const optsHtml = options.map((o, idx) => `
      <button type="button" class="sq-opt" data-sq-key="${escapeHtml(o.key)}">
        <span class="sq-opt-badge">${isMulti ? '☐' : escapeHtml(o.badge || String.fromCharCode(65 + idx))}</span>
        <span class="sq-opt-text">${o.html}</span>
      </button>
    `).join('');

    card.innerHTML = `
      ${hintTag}
      <div class="sq-opts">${optsHtml}</div>
      ${isMulti ? '<div class="sq-multi-bar"><button type="button" class="btn primary sq-check-btn">✅ 檢查答案</button></div>' : ''}
      <div class="sq-feedback"></div>
    `;

    const fbEl = card.querySelector('.sq-feedback');
    const optBtns = Array.from(card.querySelectorAll('.sq-opt'));
    const correctSet = new Set(correctKeys.map(normalizeQuizText));

    function showWrongFeedback(msg) {
      fbEl.className = 'sq-feedback show wrong';
      fbEl.innerHTML = renderCastBubbleHtml('ta', '再想想看喔！', msg || '這個答案還不太對喔～再重新看一次題目細節，試試看其他選項！');
    }

    function showCorrectFeedback(skipSave) {
      solved = true;
      optBtns.forEach((b) => {
        const k = normalizeQuizText(b.getAttribute('data-sq-key'));
        b.disabled = true;
        if (correctSet.has(k)) {
          b.classList.remove('wrong', 'selected');
          b.classList.add('correct');
          if (isMulti) b.querySelector('.sq-opt-badge').textContent = '☑';
        }
      });
      const checkBtn = card.querySelector('.sq-check-btn');
      if (checkBtn) checkBtn.disabled = true;

      if (!skipSave && quizKey) {
        progress.quizzes[quizKey] = { solved: true, solvedAt: Date.now() };
        const mScope = quizKey.match(/^(.*)_q(\d+)$/);
        if (mScope) {
          markLectureInteractionDone(mScope[1], 'quiz_' + mScope[2]);
        } else {
          saveProgress();
        }
      }

      const stName = getCastDisplayName('student');
      fbEl.className = 'sq-feedback show right';
      fbEl.innerHTML = `
        ${renderCastBubbleHtml('ta', '🎉 答對了！', `太棒了，${stName}！觀念非常清楚喔！`)}
        ${explanationHtml ? `<div class="sq-exp"><strong>💡 詳細解析：</strong><br>${explanationHtml}</div>` : ''}
      `;
    }

    if (quizKey && progress.quizzes && progress.quizzes[quizKey] && progress.quizzes[quizKey].solved) {
      showCorrectFeedback(true);
    }

    optBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        if (solved) return;
        const key = normalizeQuizText(btn.getAttribute('data-sq-key'));
        if (!isMulti) {
          optBtns.forEach((b) => b.classList.remove('wrong'));
          if (correctSet.has(key)) {
            showCorrectFeedback();
          } else {
            btn.classList.add('wrong');
            showWrongFeedback('這個選項不太對喔！別急著猜，再回去核對一下題目條件並重新嘗試吧！');
          }
        } else {
          btn.classList.remove('wrong');
          if (selected.has(key)) {
            selected.delete(key);
            btn.classList.remove('selected');
            btn.querySelector('.sq-opt-badge').textContent = '☐';
          } else {
            selected.add(key);
            btn.classList.add('selected');
            btn.querySelector('.sq-opt-badge').textContent = '☑';
          }
        }
      });
    });

    const checkBtn = card.querySelector('.sq-check-btn');
    if (checkBtn) {
      checkBtn.addEventListener('click', () => {
        if (solved) return;
        if (selected.size === 0) {
          showWrongFeedback('請先至少勾選一個選項再按檢查喔！');
          return;
        }
        const exactMatch =
          selected.size === correctSet.size &&
          Array.from(selected).every((k) => correctSet.has(k));
        if (exactMatch) {
          showCorrectFeedback();
        } else {
          optBtns.forEach((b) => {
            const k = normalizeQuizText(b.getAttribute('data-sq-key'));
            if (selected.has(k) && !correctSet.has(k)) b.classList.add('wrong');
          });
          showWrongFeedback('勾選的組合還差一點點喔！（可能有漏選或多選）請再檢查一次每個選項後重試！');
        }
      });
    }

    return card;
  }

  function buildInteractiveShortAnswerCard({ quizKey, correctAnswers, explanationHtml }) {
    const card = document.createElement('div');
    card.className = 'sq-card';
    let solved = false;
    card.innerHTML = `
      <div class="sq-mode-hint">✏️ 簡答／追蹤輸出題（輸入你的答案後點擊「檢查答案」）</div>
      <div class="sq-short-row">
        <input type="text" class="sq-short-input" placeholder="請輸入你的答案...">
        <button type="button" class="btn primary sq-check-btn">✅ 檢查答案</button>
      </div>
      <div class="sq-feedback"></div>
    `;
    const input = card.querySelector('.sq-short-input');
    const btn = card.querySelector('.sq-check-btn');
    const fbEl = card.querySelector('.sq-feedback');
    const validSet = new Set(correctAnswers.map(normalizeQuizText));

    function markSolved(valText, skipSave) {
      solved = true;
      input.value = valText || correctAnswers[0] || '';
      input.disabled = true;
      btn.disabled = true;
      if (!skipSave && quizKey) {
        progress.quizzes[quizKey] = { solved: true, answer: input.value, solvedAt: Date.now() };
        const mScope = quizKey.match(/^(.*)_q(\d+)$/);
        if (mScope) {
          markLectureInteractionDone(mScope[1], 'quiz_' + mScope[2]);
        } else {
          saveProgress();
        }
      }
      const stName = getCastDisplayName('student');
      fbEl.className = 'sq-feedback show right';
      fbEl.innerHTML = `
        ${renderCastBubbleHtml('ta', '🎉 答對了！', `完全正確，${stName}！你的程式追蹤邏輯非常準確！`)}
        ${explanationHtml ? `<div class="sq-exp"><strong>💡 詳細解析：</strong><br>${explanationHtml}</div>` : ''}
      `;
    }

    if (quizKey && progress.quizzes && progress.quizzes[quizKey] && progress.quizzes[quizKey].solved) {
      markSolved(progress.quizzes[quizKey].answer || correctAnswers[0], true);
    }

    function checkShort() {
      if (solved) return;
      const val = normalizeQuizText(input.value);
      if (!val) {
        fbEl.className = 'sq-feedback show wrong';
        fbEl.innerHTML = renderCastBubbleHtml('ta', '還沒填答案喔', '請先在上方輸入框填寫你推演出的結果再檢查！');
        return;
      }
      if (validSet.has(val)) {
        markSolved(input.value.trim(), false);
      } else {
        fbEl.className = 'sq-feedback show wrong';
        fbEl.innerHTML = renderCastBubbleHtml('ta', '再算一次看看！', '答案還不太對喔！建議一步步追蹤變數每次迴圈的值，再試一次看看！');
      }
    }

    btn.addEventListener('click', checkShort);
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') checkShort(); });
    return card;
  }

  function enhanceSelfQuizzes(rootEl, unitId) {
    if (!rootEl) return;
    const detailsList = Array.from(rootEl.querySelectorAll('details'));
    let quizSeq = 0;
    detailsList.forEach((det) => {
      const summaryEl = det.querySelector('summary');
      const summaryText = summaryEl ? summaryEl.textContent : '';
      // Skip non-quiz code solution disclosures
      if (/參考解答|Solution/i.test(summaryText)) return;
      const bodyClone = det.cloneNode(true);
      bodyClone.querySelectorAll('summary').forEach((s) => s.remove());
      const rawText = (bodyClone.textContent || '').trim();
      if (det.querySelector('pre code') && !/正確答案|第一題/.test(rawText)) return;

      // Case A: Multi-question block (e.g., 第一題 / 第二題 / 第三題 sharing one <details>)
      const multiMatches = Array.from(rawText.matchAll(/第([一二三四五])題[：:]\s*([A-D])\)/g));
      if (multiMatches.length >= 2) {
        // Walk backwards to collect preceding A/B/C/D option paragraphs
        const abcdParas = [];
        let cur = det.previousElementSibling;
        while (cur && abcdParas.length < multiMatches.length) {
          if (parseAbcdParagraph(cur)) abcdParas.unshift(cur);
          cur = cur.previousElementSibling;
        }
        if (abcdParas.length === multiMatches.length) {
          const feedbackParts = rawText.split(/\*\s*\*\*第[一二三四五]題/).slice(1);
          abcdParas.forEach((pEl, i) => {
            const opts = parseAbcdParagraph(pEl);
            const ansKey = multiMatches[i][2];
            const fbRaw = feedbackParts[i] || '';
            const fbM = fbRaw.match(/回饋[：:]*\s*([\s\S]*)/);
            const expHtml = fbM ? mdInlineToHtml(fbM[1].replace(/^\*\*\s*/, '').trim()) : '';
            const qKey = `${unitId || state.unitId}_q${++quizSeq}`;
            const card = buildInteractiveChoiceCard({
              quizKey: qKey,
              options: opts.map((o) => ({ key: o.key, badge: o.key, html: o.html })),
              correctKeys: [ansKey],
              isMulti: false,
              explanationHtml: expHtml,
            });
            pEl.replaceWith(card);
          });
          det.remove();
          return;
        }
      }

      // Find nearest non-hr previous sibling
      let prev = det.previousElementSibling;
      while (prev && prev.tagName === 'HR') prev = prev.previousElementSibling;

      // Case B: Standard A/B/C/D single-choice
      const abcdOpts = parseAbcdParagraph(prev);
      const ansLetterM = rawText.match(/正確答案[：:]\s*([A-D])/);
      if (abcdOpts && ansLetterM) {
        const qKey = `${unitId || state.unitId}_q${++quizSeq}`;
        const card = buildInteractiveChoiceCard({
          quizKey: qKey,
          options: abcdOpts.map((o) => ({ key: o.key, badge: o.key, html: o.html })),
          correctKeys: [ansLetterM[1]],
          isMulti: false,
          explanationHtml: cleanExplanationFromDetails(rawText),
        });
        prev.replaceWith(card);
        det.remove();
        return;
      }

      // Case C: Checkbox single-choice or multi-select (- [ ] ... or <ul><li>[ ] ...</li></ul>)
      const cbParsed = parseCheckboxOptions(prev);
      if (cbParsed) {
        // Extract backtick-wrapped correct answers before 詳細解析
        const ansSection = rawText.split(/詳細解析|解析/)[0] || rawText;
        const tickMatches = Array.from(ansSection.matchAll(/`([^`]+)`/g)).map((m) => m[1].trim());
        const correctKeys = tickMatches.length ? tickMatches : [];
        if (correctKeys.length > 0) {
          const isMulti = correctKeys.length > 1 || /複選/.test(prev.textContent || '');
          const qKey = `${unitId || state.unitId}_q${++quizSeq}`;
          const card = buildInteractiveChoiceCard({
            quizKey: qKey,
            options: cbParsed.opts.map((o, idx) => ({
              key: o.text,
              badge: String.fromCharCode(65 + idx),
              html: o.html,
            })),
            correctKeys,
            isMulti,
            explanationHtml: cleanExplanationFromDetails(rawText),
          });
          if (cbParsed.promptHtml) {
            const promptP = document.createElement('p');
            promptP.innerHTML = cbParsed.promptHtml;
            prev.replaceWith(promptP, card);
          } else {
            prev.replaceWith(card);
          }
          det.remove();
          return;
        }
      }

      // Case D: Fill-in-the-blank / short-answer quiz
      const ansSection = rawText.split(/詳細解析|解析/)[0] || rawText;
      const shortTick = Array.from(ansSection.matchAll(/`([^`]+)`/g)).map((m) => m[1].trim());
      if (shortTick.length >= 1) {
        const qKey = `${unitId || state.unitId}_q${++quizSeq}`;
        const card = buildInteractiveShortAnswerCard({
          quizKey: qKey,
          correctAnswers: shortTick,
          explanationHtml: cleanExplanationFromDetails(rawText),
        });
        det.replaceWith(card);
      }
    });
  }

  // ----- Online Lab View (Pyodide) -----
  function renderLabView(container, u) {
    const lab = u.lab;
    const labDraftKey = `nlh_py_lab_draft_${getScope()}_${u.id}`;
    const savedLabDraft = localStorage.getItem(labDraftKey);
    const codeToShow = state.customLabCode != null ? state.customLabCode : (savedLabDraft != null ? savedLabDraft : lab.starterCode);
    state.customLabCode = null;
    const pkgs = Array.isArray(lab.packages) && lab.packages.length ? lab.packages.join(', ') : 'Python 標準函式庫';

    container.innerHTML = `
      <div class="ws-container" style="max-width:1080px;">
        <div class="lab-layout">
          <div class="lab-brief">
            <div class="lab-badge">🧪 線上 Python Lab</div>
            <h2>${escapeHtml(lab.title)}</h2>
            <div style="margin-bottom:12px;">
              ${renderCastBubbleHtml('ta', '助教任務指引', lab.goal)}
            </div>
            <div style="font-size:0.8rem;color:var(--subtle);margin-bottom:12px;">
              <strong>執行環境：</strong>瀏覽器內建 Pyodide（${escapeHtml(pkgs)}）
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" class="btn" id="btnToggleHint">💡 顯示提示</button>
              <button type="button" class="btn" id="btnResetLab">↺ 重設起始程式</button>
            </div>
            <div class="lab-hint-box" id="labHintBox">
              ${renderCastBubbleHtml('ta', '助教小提示', lab.hint || '觀察程式輸出是否符合題目要求。')}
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

    editor.addEventListener('input', () => {
      try { localStorage.setItem(labDraftKey, editor.value); } catch {}
    });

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
      try { localStorage.removeItem(labDraftKey); } catch {}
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

  async function runLabCode(u, labOverride, scopeKeyOverride) {
    const lab = labOverride || u.lab;
    const scopeKey = scopeKeyOverride || u.id;
    const runBtn = document.getElementById('btnRunPy');
    const con = document.getElementById('labConsole');
    const verdict = document.getElementById('labVerdict');
    const code = document.getElementById('labEditor').value;

    runBtn.disabled = true;
    con.className = 'ide-console';
    con.textContent = '執行中...';
    verdict.className = 'lab-verdict';

    try {
      const usesTurtle = /\b(?:import|from)\s+turtle\b/.test(code);
      const mergedPkgs = Array.from(new Set([...(lab.packages || []), ...detectRequiredPackages(code)]));
      const usesMpl = mergedPkgs.includes('matplotlib');
      const py = await ensurePyodide(mergedPkgs);
      let outBuf = [];
      let errBuf = [];
      py.setStdout({ batched: (line) => outBuf.push(line) });
      py.setStderr({ batched: (line) => errBuf.push(line) });

      if (usesTurtle) {
        await py.runPythonAsync(TURTLE_SHIM_PY);
      }
      if (usesMpl) {
        await py.runPythonAsync(MPL_HOOK_PY);
      }
      if (/\binput\s*\(/.test(code)) {
        await installInputPrompt(py, outBuf);
      }

      await py.runPythonAsync(code);

      const turtleScenes = [];
      const imgList = [];
      if (usesTurtle) {
        const rawScene = await py.runPythonAsync('import sys; sys.modules["turtle"]._nlh_export_scene()');
        if (rawScene) {
          try { turtleScenes.push(JSON.parse(String(rawScene))); } catch {}
        }
      }
      if (usesMpl) {
        const rawImgs = await py.runPythonAsync('_nlh_capture_figs(); import json; json.dumps(_nlh_mpl_images)');
        try {
          const parsed = JSON.parse(rawImgs || '[]');
          if (Array.isArray(parsed)) parsed.forEach((url) => imgList.push(url));
        } catch {}
      }

      const stdoutText = outBuf.join('\n');
      const stderrText = errBuf.join('\n');
      con.className = stderrText ? 'ide-console err' : 'ide-console';
      renderConsoleWithMedia(con, stdoutText, stderrText, turtleScenes, imgList);

      // Check expected output
      const expected = lab.expectedContains || [];
      const allMatched = !stderrText && expected.every((kw) => stdoutText.includes(kw));
      if (allMatched) {
        const stName = getCastDisplayName('student');
        const cheers = [
          `太棒了，${stName}！你順利通過「${lab.title}」的檢核，已經把本單元的核心觀念轉化成實際程式碼囉，繼續往前衝吧！`,
          `漂亮通關！${stName} 表現得非常穩健，親手跑出正確結果的感覺很棒對吧？準備好就可以挑戰下一個單元了！`,
          `恭喜 ${stName} 完成任務！每親手執行並驗證過一支程式，你的程式直覺就會更敏銳一分，繼續保持這個節奏！`,
          `給 ${stName} 一個大大的讚！這題順利過關囉，也可以試著微調一下裡面的數值或文字，觀察程式不同的輸出變化！`,
        ];
        const hashIdx = Array.from(String(u.id || '')).reduce((acc, ch) => acc + ch.charCodeAt(0), 0) % cheers.length;
        verdict.className = 'lab-verdict pass';
        verdict.innerHTML = renderCastBubbleHtml('ta', '🎉 檢核通過！本任務已完成', cheers[hashIdx]);
        markLectureInteractionDone(scopeKey, 'lab', u.id);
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

  // ===== Online Judge (Web Worker Pyodide, Option A: Public + Hidden Tests) =====
  function decodeB64Utf8(b64) {
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder('utf-8').decode(bytes);
  }

  function normalizeOjOutput(str) {
    return String(str || '')
      .replace(/\r\n/g, '\n')
      .split('\n')
      .map((line) => line.replace(/[ \t]+$/, ''))
      .join('\n')
      .trim();
  }

  function getOjWorker() {
    if (!ojWorker) {
      ojWorker = new Worker('./assets/py-oj-worker.js?v=20261223a');
      ojWorker.onmessage = (ev) => {
        const msg = ev.data || {};
        if (msg.type === 'status') {
          const stEl = document.getElementById('ojEngineStatus');
          if (stEl) stEl.textContent = msg.message;
        } else if (msg.type === 'case_result') {
          const p = ojPending.get(msg.reqId);
          if (p) {
            clearTimeout(p.timer);
            ojPending.delete(msg.reqId);
            p.resolve(msg.result);
          }
        }
      };
      ojWorker.onerror = (err) => {
        ojPending.forEach((p) => {
          clearTimeout(p.timer);
          p.resolve({ ok: false, stdout: '', stderr: '', error: String(err.message || err) });
        });
        ojPending.clear();
      };
    }
    return ojWorker;
  }

  function runOjCaseWithTimeout(code, stdin, packages = []) {
    return new Promise((resolve) => {
      const worker = getOjWorker();
      const reqId = ++ojReqSeq;
      const needsPkgLoad = Array.isArray(packages) && packages.length && !packages.every((pk) => window._ojLoadedPkgs && window._ojLoadedPkgs.has(pk));
      // First load or package download needs longer timeout; subsequent runs use 4s TLE
      const timeoutMs = (!window._ojWorkerWarmed || needsPkgLoad) ? 45000 : OJ_TIMEOUT_MS;
      const timer = setTimeout(() => {
        ojPending.delete(reqId);
        try { worker.terminate(); } catch {}
        ojWorker = null;
        window._ojWorkerWarmed = false;
        window._ojLoadedPkgs = new Set();
        resolve({
          ok: false,
          tle: true,
          stdout: '',
          stderr: '',
          error: `執行時間超過 ${OJ_TIMEOUT_MS / 1000} 秒（TLE），請檢查是否有無窮迴圈或等待多餘的 input()。`,
        });
      }, timeoutMs);
      ojPending.set(reqId, {
        timer,
        resolve: (res) => {
          window._ojWorkerWarmed = true;
          if (Array.isArray(packages) && packages.length) {
            window._ojLoadedPkgs = window._ojLoadedPkgs || new Set();
            packages.forEach((pk) => window._ojLoadedPkgs.add(pk));
          }
          resolve(res);
        },
      });
      worker.postMessage({ type: 'run_case', reqId, code, stdin, packages: packages || [] });
    });
  }

  function evaluateCaseResult(res, expectedOutput) {
    if (res.tle) return { status: 'TLE', label: '⏱️ TLE（執行逾時）', cls: 'tle' };
    if (!res.ok) return { status: 'RE', label: '⚠️ RE（執行錯誤）', cls: 're' };
    const actualNorm = normalizeOjOutput(res.stdout);
    const expNorm = normalizeOjOutput(expectedOutput);
    if (actualNorm === expNorm) {
      return { status: 'AC', label: '✅ AC（通過）', cls: 'ac' };
    }
    return { status: 'WA', label: '❌ WA（輸出不符）', cls: 'wa' };
  }

  function renderOjView(container, p) {
    if (!p) {
      container.innerHTML = '<div class="ws-container"><div class="lecture-card">找不到作業題目。</div></div>';
      return;
    }
    const rec = getOjRecord(p.id);
    const draftKey = `nlh_py_oj_draft_${getScope()}_${p.id}`;
    const savedDraft = localStorage.getItem(draftKey);
    const initialCode = savedDraft != null ? savedDraft : (rec && rec.code) ? rec.code : p.starterCode;
    const tagsHtml = (p.tags || []).map((t) => `<span class="oj-tag">${escapeHtml(t)}</span>`).join('');
    const scoreBadgeHtml = rec
      ? `<span class="oj-badge ${rec.done ? 'score-ac' : 'score-wa'}">${rec.done ? '✅ 已通過 AC' : `最高 ${rec.bestScore} 分`} · 已提交 ${rec.attempts || 1} 次</span>`
      : `<span class="oj-badge">○ 尚未提交</span>`;

    const samplesHtml = (p.publicTests || []).map((t, i) => `
      <div class="oj-sample-card">
        <div class="oj-sample-head">
          <span>公開範例測資 #${i + 1}</span>
          <button type="button" class="code-mini-btn" data-fill-sample="${i}">⌨️ 帶入自訂輸入</button>
        </div>
        <div class="oj-sample-grid">
          <div class="oj-sample-col">
            <div class="lbl">輸入 (stdin)</div>
            <pre>${escapeHtml(t.input.trimEnd())}</pre>
          </div>
          <div class="oj-sample-col">
            <div class="lbl">預期輸出 (stdout)</div>
            <pre>${escapeHtml(t.output)}</pre>
          </div>
        </div>
      </div>
    `).join('');

    const gameStageHtml = p.gameType
      ? `
        <div class="oj-game-stage">
          <div class="oj-game-bar">
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <button type="button" class="btn primary" id="btnGamePlay" style="background:#059669;border-color:#059669;">🎮 套用邏輯並開始玩</button>
              <button type="button" class="btn" id="btnGameStop" style="padding:4px 10px;font-size:0.78rem;">⏹ 停止</button>
              <button type="button" class="btn" id="btnGameMute" style="padding:4px 10px;font-size:0.78rem;">${window.NLH_GAME_LAB && window.NLH_GAME_LAB.isMuted() ? '🔇 靜音' : '🔊 音效：開'}</button>
            </div>
            <span class="oj-game-hud" id="ojGameHud">👉 寫好下方函式後點擊「🎮 套用邏輯並開始玩」！</span>
          </div>
          <div class="oj-game-canvas-wrap">
            <canvas id="ojGameCanvas" width="480" height="300"></canvas>
          </div>
          <div class="oj-game-controls">${escapeHtml(p.gameControls || '')}</div>
        </div>
      `
      : '';

    const ojTabsHtml = buildOjTabsHtml(getChapter(), p.id);

    container.innerHTML = `
      <div class="ws-container" style="max-width:1160px;">
        ${ojTabsHtml}
        <div class="oj-layout">
          <div class="oj-brief">
            <div class="oj-badges">
              <span class="oj-badge">${p.gameType ? '' : '📝 '}${escapeHtml(p.code)}</span>
              <span class="oj-badge diff">${escapeHtml(p.difficulty || '練習')}</span>
              ${scoreBadgeHtml}
            </div>
            <h2>${escapeHtml(p.title)}</h2>
            <div style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:12px;">${tagsHtml}</div>
            <div class="oj-desc">${p.description}</div>

            <div class="oj-samples">
              ${samplesHtml}
            </div>

            <div style="font-size:0.78rem;color:var(--subtle);margin-top:12px;">
              🔒 本題包含 <strong>${(p.publicTests || []).length} 組公開測資</strong> ＋ <strong>${(p.hiddenTests || []).length} 組隱藏測資</strong>（每組配分相同，全部通過即為 AC）。
            </div>

            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;">
              <button type="button" class="btn" id="btnOjHint">💡 顯示解題提示</button>
              <button type="button" class="btn" id="btnOjReset">↺ 重設起始程式</button>
            </div>
            <div class="lab-hint-box" id="ojHintBox">
              ${renderCastBubbleHtml('ta', '助教解題提示', p.hint || '')}
            </div>
          </div>

          <div class="lab-ide">
            ${gameStageHtml}
            <div class="ide-bar">
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                <button type="button" class="btn primary" id="btnOjSelfTest" title="執行所有公開測資檢查程式（不計入提交次數）">▶ 自我測試（公開測資）</button>
                <button type="button" class="btn oj-submit-btn" id="btnOjSubmit" title="以公開＋隱藏測資正式評分並紀錄成績">📤 正式提交（公開＋隱藏）</button>
              </div>
              <span class="ide-status" id="ojEngineStatus">
                ${window._ojWorkerWarmed ? '⚡ 評測引擎就緒（Web Worker）' : '⏳ 首次測試將載入 Python 評測引擎'}
              </span>
            </div>

            <textarea id="ojEditor" class="ide-editor" style="min-height:290px;" spellcheck="false"></textarea>

            <div class="oj-panel-tabs">
              <button type="button" class="oj-tab-btn ${state.ojPanelTab === 'results' ? 'active' : ''}" data-oj-tab="results">📋 評測結果</button>
              <button type="button" class="oj-tab-btn ${state.ojPanelTab === 'custom' ? 'active' : ''}" data-oj-tab="custom">⌨️ 自訂輸入測試</button>
            </div>

            <div id="ojPanelResults" class="oj-results-body" style="display:${state.ojPanelTab === 'results' ? 'block' : 'none'};">
              ${
                rec
                  ? `<div class="oj-summary-banner ${rec.done ? 'ac' : 'wa'}">
                      <span>上次提交結果：${rec.verdict}（${rec.lastScore} 分，最高 ${rec.bestScore} 分 · 共提交 ${rec.attempts || 1} 次）</span>
                      <span style="font-size:0.76rem;opacity:0.85;">${rec.cloudSynced ? '☁️ 已同步至班級雲端' : '💾 已暫存本機'}</span>
                    </div>`
                  : `<div style="color:var(--subtle);font-size:0.86rem;padding:8px 0;">
                      👉 先按「<strong>▶ 自我測試（公開測資）</strong>」確認輸出格式與計算邏輯無誤，再按「<strong>📤 正式提交</strong>」接受公開＋隱藏測資完整評分！
                    </div>`
              }
            </div>

            <div id="ojPanelCustom" class="oj-results-body" style="display:${state.ojPanelTab === 'custom' ? 'block' : 'none'};">
              <div class="oj-custom-wrap">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
                  <span style="font-size:0.8rem;font-weight:800;color:var(--muted);">自訂輸入資料 (stdin，每行對應一次 input())：</span>
                  <button type="button" class="btn primary" id="btnOjRunCustom" style="padding:4px 12px;font-size:0.8rem;">▶ 用自訂輸入執行</button>
                </div>
                <textarea id="ojCustomInput" class="oj-custom-input" placeholder="輸入測試資料...">${escapeHtml((p.publicTests[0] && p.publicTests[0].input) || '')}</textarea>
                <div id="ojCustomOutput" class="ide-console" style="min-height:80px;max-height:180px;">（按下「▶ 用自訂輸入執行」查看程式輸出）</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    const editor = document.getElementById('ojEditor');
    editor.value = initialCode;

    editor.addEventListener('input', () => {
      try { localStorage.setItem(draftKey, editor.value); } catch {}
    });

    editor.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') {
        e.preventDefault();
        const s = editor.selectionStart, end = editor.selectionEnd;
        editor.value = editor.value.substring(0, s) + '    ' + editor.value.substring(end);
        editor.selectionStart = editor.selectionEnd = s + 4;
      } else if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        runOjSuite(p, false);
      }
    });

    container.querySelectorAll('[data-oj-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.ojPanelTab = btn.getAttribute('data-oj-tab');
        container.querySelectorAll('[data-oj-tab]').forEach((b) => b.classList.toggle('active', b === btn));
        document.getElementById('ojPanelResults').style.display = state.ojPanelTab === 'results' ? 'block' : 'none';
        document.getElementById('ojPanelCustom').style.display = state.ojPanelTab === 'custom' ? 'block' : 'none';
      });
    });

    container.querySelectorAll('[data-fill-sample]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const i = Number(btn.getAttribute('data-fill-sample')) || 0;
        const sample = p.publicTests[i];
        if (!sample) return;
        document.getElementById('ojCustomInput').value = sample.input;
        state.ojPanelTab = 'custom';
        container.querySelectorAll('[data-oj-tab]').forEach((b) =>
          b.classList.toggle('active', b.getAttribute('data-oj-tab') === 'custom')
        );
        document.getElementById('ojPanelResults').style.display = 'none';
        document.getElementById('ojPanelCustom').style.display = 'block';
      });
    });

    document.getElementById('btnOjHint').addEventListener('click', () => {
      document.getElementById('ojHintBox').classList.toggle('show');
    });
    document.getElementById('btnOjReset').addEventListener('click', () => {
      editor.value = p.starterCode;
      try { localStorage.removeItem(draftKey); } catch {}
    });
    document.getElementById('btnOjSelfTest').addEventListener('click', () => runOjSuite(p, false));
    document.getElementById('btnOjSubmit').addEventListener('click', () => runOjSuite(p, true));

    if (p.gameType && window.NLH_GAME_LAB) {
      const playBtn = document.getElementById('btnGamePlay');
      const stopBtn = document.getElementById('btnGameStop');
      const muteBtn = document.getElementById('btnGameMute');
      const hudEl = document.getElementById('ojGameHud');
      const canvas = document.getElementById('ojGameCanvas');

      // Draw initial splash screen on canvas
      if (canvas) {
        const gctx = canvas.getContext('2d');
        gctx.fillStyle = '#0f172a';
        gctx.fillRect(0, 0, canvas.width, canvas.height);
        gctx.fillStyle = '#5eead4';
        gctx.font = 'bold 20px Noto Sans TC, sans-serif';
        gctx.textAlign = 'center';
        gctx.fillText(`🎮 ${p.title}`, canvas.width / 2, canvas.height / 2 - 10);
        gctx.fillStyle = '#cbd5e1';
        gctx.font = '13px Noto Sans TC, sans-serif';
        gctx.fillText('點擊上方「🎮 套用邏輯並開始玩」立即用你的 Python 程式碼遊玩！', canvas.width / 2, canvas.height / 2 + 20);
      }

      playBtn?.addEventListener('click', async () => {
        playBtn.disabled = true;
        hudEl.textContent = '⏳ 正在載入你的 Python 遊戲邏輯...';
        try {
          const py = await ensurePyodide(p.packages || []);
          await py.runPythonAsync(editor.value);
          window.NLH_GAME_LAB.launch(
            p.gameType,
            canvas,
            py,
            (text) => { if (hudEl) hudEl.textContent = text; },
            (errMsg) => { if (hudEl) hudEl.textContent = '⚠️ ' + errMsg; }
          );
        } catch (err) {
          hudEl.textContent = '⚠️ 程式碼有語法錯誤：' + String(err && err.message ? err.message : err);
        } finally {
          playBtn.disabled = false;
        }
      });

      stopBtn?.addEventListener('click', () => {
        window.NLH_GAME_LAB.stop();
        hudEl.textContent = '⏹ 遊戲已暫停停止';
      });

      muteBtn?.addEventListener('click', () => {
        const nextMuted = !window.NLH_GAME_LAB.isMuted();
        window.NLH_GAME_LAB.setMuted(nextMuted);
        muteBtn.textContent = nextMuted ? '🔇 靜音' : '🔊 音效：開';
      });
    }
    document.getElementById('btnOjRunCustom').addEventListener('click', async () => {
      const btn = document.getElementById('btnOjRunCustom');
      const outEl = document.getElementById('ojCustomOutput');
      const customIn = document.getElementById('ojCustomInput').value;
      btn.disabled = true;
      outEl.className = 'ide-console';
      outEl.textContent = '執行中...';
      const res = await runOjCaseWithTimeout(editor.value, customIn, p.packages || []);
      if (res.ok) {
        outEl.textContent = res.stdout || '（程式執行完成，無輸出）';
      } else {
        outEl.className = 'ide-console err';
        outEl.textContent = (res.stdout ? res.stdout + '\n' : '') + (res.error || res.stderr || '執行錯誤');
      }
      btn.disabled = false;
    });
  }

  async function runOjSuite(p, isOfficialSubmit) {
    const rawCode = document.getElementById('ojEditor').value;
    const code = p.testHarness ? `${rawCode}\n\n${p.testHarness}` : rawCode;
    const btnSelf = document.getElementById('btnOjSelfTest');
    const btnSub = document.getElementById('btnOjSubmit');
    const resPanel = document.getElementById('ojPanelResults');

    // Switch to results tab
    state.ojPanelTab = 'results';
    document.querySelectorAll('[data-oj-tab]').forEach((b) =>
      b.classList.toggle('active', b.getAttribute('data-oj-tab') === 'results')
    );
    resPanel.style.display = 'block';
    document.getElementById('ojPanelCustom').style.display = 'none';

    btnSelf.disabled = true;
    btnSub.disabled = true;
    resPanel.innerHTML = `<div style="padding:10px 0;font-weight:700;color:var(--accent);">⏳ ${isOfficialSubmit ? '正在執行公開＋隱藏測資正式評分...' : '正在執行公開測資自我測試...'}</div>`;

    const publicResults = [];
    for (let i = 0; i < (p.publicTests || []).length; i++) {
      const tc = p.publicTests[i];
      const raw = await runOjCaseWithTimeout(code, tc.input, p.packages || []);
      const ev = evaluateCaseResult(raw, tc.output);
      publicResults.push({ idx: i + 1, tc, raw, ev });
    }

    const hiddenResults = [];
    if (isOfficialSubmit) {
      for (let i = 0; i < (p.hiddenTests || []).length; i++) {
        const ht = p.hiddenTests[i];
        const inp = decodeB64Utf8(ht.inputB64);
        const exp = decodeB64Utf8(ht.outputB64);
        const raw = await runOjCaseWithTimeout(code, inp, p.packages || []);
        const ev = evaluateCaseResult(raw, exp);
        hiddenResults.push({ idx: i + 1, ev });
      }
    }

    const pubPassed = publicResults.filter((r) => r.ev.status === 'AC').length;
    const pubTotal = publicResults.length;
    const hidPassed = hiddenResults.filter((r) => r.ev.status === 'AC').length;
    const hidTotal = hiddenResults.length;

    let bannerHtml = '';
    if (!isOfficialSubmit) {
      const allPubOk = pubPassed === pubTotal;
      bannerHtml = `
        <div class="oj-summary-banner ${allPubOk ? 'ac' : 'wa'}">
          <span>${allPubOk ? '🎉 公開測資全部通過！可以按下「📤 正式提交」進行完整評分。' : `🧪 自我測試完成：公開測資通過 ${pubPassed} / ${pubTotal} 組`}</span>
          <span style="font-size:0.76rem;opacity:0.85;">自我測試模式（未提交）</span>
        </div>
      `;
    } else {
      const totalPassed = pubPassed + hidPassed;
      const totalCases = pubTotal + hidTotal;
      const score = totalCases ? Math.round((totalPassed / totalCases) * 100) : 0;
      const allPassed = totalPassed === totalCases;
      const firstFail = [...publicResults, ...hiddenResults].find((r) => r.ev.status !== 'AC');
      const verdict = allPassed ? 'AC' : (firstFail ? firstFail.ev.status : 'WA');

      const prev = getOjRecord(p.id) || {};
      const attempts = (prev.attempts || 0) + 1;
      const bestScore = Math.max(prev.bestScore || 0, score);
      let cloudSynced = false;

      if (window.OLearnCloud && typeof window.OLearnCloud.submitCodingAssignment === 'function') {
        try {
          const syncRes = await window.OLearnCloud.submitCodingAssignment(p.id, {
            code: rawCode,
            verdict,
            score,
            passedCount: totalPassed,
            totalCount: totalCases,
            publicPassed: pubPassed,
            publicTotal: pubTotal,
            hiddenPassed: hidPassed,
            hiddenTotal: hidTotal,
          });
          cloudSynced = !!(syncRes && syncRes.synced);
        } catch (err) {
          console.warn('[LearnApp] OJ cloud sync failed:', err);
        }
      }

      progress.oj[p.id] = {
        done: prev.done || allPassed,
        bestScore,
        lastScore: score,
        verdict,
        code: rawCode,
        attempts,
        submittedAt: Date.now(),
        cloudSynced,
      };
      saveProgress();
      renderTopbar();
      renderSidebar();

      bannerHtml = `
        <div class="oj-summary-banner ${allPassed ? 'ac' : verdict === 'WA' ? 'wa' : 'err'}">
          <span>${allPassed ? '🏆 Accepted (AC)！全部測資通過' : `📤 已提交：${verdict}（通過 ${totalPassed}/${totalCases} 組）`} · 本次 ${score} 分（最高 ${bestScore} 分）</span>
          <span style="font-size:0.76rem;opacity:0.9;">${cloudSynced ? '☁️ 已同步至班級雲端' : '💾 已儲存在本機（登入並加入班級可同步雲端）'}</span>
        </div>
      `;
    }

    const pubCardsHtml = publicResults.map((r) => {
      const actualText = r.raw.ok
        ? (r.raw.stdout || '（無輸出）')
        : (r.raw.error || r.raw.stderr || '執行錯誤');
      return `
        <div class="oj-case-item ${r.ev.cls}">
          <div class="oj-case-head">
            <span>公開測資 #${r.idx}</span>
            <span>${r.ev.label}</span>
          </div>
          <div class="oj-case-diff">
            <div class="oj-case-box"><div class="lbl">輸入</div><pre>${escapeHtml(r.tc.input.trimEnd())}</pre></div>
            <div class="oj-case-box"><div class="lbl">預期輸出</div><pre>${escapeHtml(r.tc.output)}</pre></div>
            <div class="oj-case-box"><div class="lbl">你的輸出</div><pre>${escapeHtml(actualText.trimEnd())}</pre></div>
          </div>
        </div>
      `;
    }).join('');

    const hidSectionHtml = isOfficialSubmit
      ? `
        <div style="margin-top:12px;">
          <div style="font-size:0.8rem;font-weight:800;color:var(--muted);">🔒 隱藏測資評測結果（${hidPassed}/${hidTotal} 通過，不公開測資內容）：</div>
          <div class="oj-hidden-grid">
            ${hiddenResults.map((r) => `<span class="oj-hidden-pill ${r.ev.cls}">隱藏測資 #${r.idx}：${r.ev.label}</span>`).join('')}
          </div>
        </div>
      `
      : '';

    resPanel.innerHTML = `${bannerHtml}<div class="oj-case-list">${pubCardsHtml}</div>${hidSectionHtml}`;
    btnSelf.disabled = false;
    btnSub.disabled = false;
  }

  // ===== Navigation Helper =====
  function navigateTo(chId, unitId, itemType, videoId, ojId, subId) {
    if (!isChapterUnlocked(chId)) return;
    pendingLockedHash = '';
    state.chId = chId;
    state.unitId = unitId;
    state.itemType = itemType;
    state.videoId = videoId || '';
    state.subId = subId || (videoId ? ('v_' + videoId) : '');
    state.ojId = ojId || '';
    state.openUnits.clear();
    if (itemType === 'oj') {
      state.openUnits.add('__oj__' + chId);
    } else {
      state.openUnits.add(unitId);
    }
    progress.lastLoc = {
      chId: state.chId,
      unitId: state.unitId,
      itemType: state.itemType,
      videoId: state.videoId,
      ojId: state.ojId,
    };
    try { localStorage.setItem(getStoreKey(), JSON.stringify(progress)); } catch {}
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
      if (ch && isChapterUnlocked(ch.id)) {
        const u = ch.units[0];
        if (u.videos && u.videos.length > 0) {
          navigateTo(ch.id, u.id, 'video', u.videos[0].id);
        } else {
          navigateTo(ch.id, u.id, 'lecture', '');
        }
      }
      return;
    }

    const togUnit = e.target.closest('[data-toggle-unit]');
    if (togUnit) {
      const uid = togUnit.getAttribute('data-toggle-unit');
      if (state.openUnits.has(uid)) {
        state.openUnits.delete(uid);
      } else {
        state.openUnits.clear();
        state.openUnits.add(uid);
      }
      renderSidebar();
      return;
    }

    const navStepBtn = e.target.closest('[data-nav-step]');
    if (navStepBtn) {
      const dir = navStepBtn.getAttribute('data-nav-step');
      const target = dir === 'prev' ? getPrevAccessibleItem() : getNextAccessibleItem();
      if (target) {
        navigateTo(target.chId, target.unitId, target.itemType, target.videoId, target.ojId, target.subId);
      }
      return;
    }

    const selSub = e.target.closest('[data-select-subpage]');
    if (selSub) {
      const subId = selSub.getAttribute('data-select-subpage');
      if (subId) {
        state.subId = subId;
        if (subId.startsWith('v_')) {
          state.itemType = 'video';
          state.videoId = subId.slice(2);
        } else {
          state.itemType = 'lecture';
        }
        renderSidebar();
        renderWorkspace();
      }
      return;
    }

    const selUnit = e.target.closest('[data-select-unit]');
    if (selUnit) {
      const uid = selUnit.getAttribute('data-select-unit');
      const ch = getChapter();
      const u = ch.units.find((x) => x.id === uid);
      if (u) {
        state.subId = '';
        if (u.videos && u.videos.length > 0) {
          navigateTo(state.chId, u.id, 'video', u.videos[0].id, '');
        } else {
          navigateTo(state.chId, u.id, 'lecture', '', '');
        }
      }
      return;
    }

    const navBtn = e.target.closest('[data-nav]');
    if (navBtn) {
      const type = navBtn.getAttribute('data-nav');
      if (type === 'oj') {
        const oid = navBtn.getAttribute('data-oj') || '';
        navigateTo(state.chId, '__oj__', 'oj', '', oid);
        return;
      }
      const uid = navBtn.getAttribute('data-unit');
      const vid = navBtn.getAttribute('data-vid') || '';
      navigateTo(state.chId, uid, type, vid, '');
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

    const jumpLecture = e.target.closest('[data-jump-lecture]');
    if (jumpLecture) {
      navigateTo(state.chId, jumpLecture.getAttribute('data-jump-lecture'), 'lecture', '');
      return;
    }

    const jumpSec = e.target.closest('[data-jump-sec]');
    if (jumpSec) {
      const targetId = jumpSec.getAttribute('data-jump-sec');
      const target = targetId ? document.getElementById(targetId) : null;
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        target.classList.remove('interact-flash');
        void target.offsetWidth;
        target.classList.add('interact-flash');
      }
      return;
    }

    const jumpInteract = e.target.closest('[data-jump-interact]');
    if (jumpInteract) {
      const key = jumpInteract.getAttribute('data-jump-interact');
      const target = key ? document.getElementById('interact_' + key) : null;
      if (target) {
        let det = target.closest('details');
        while (det) {
          det.open = true;
          det = det.parentElement ? det.parentElement.closest('details') : null;
        }
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
        target.classList.remove('interact-flash');
        void target.offsetWidth;
        target.classList.add('interact-flash');
      }
      return;
    }

    const readDoneBtn = e.target.closest('[data-toggle-read-done]');
    if (readDoneBtn) {
      const scopeKey = readDoneBtn.getAttribute('data-toggle-read-done');
      if (scopeKey) {
        const next = !progress.lectures[scopeKey];
        progress.lectures[scopeKey] = next;
        saveProgress();
        renderTopbar();
        renderSidebar();
        readDoneBtn.classList.toggle('done', next);
        readDoneBtn.textContent = next ? '✅ 已讀完本小節（點擊可取消）' : '○ 標記本小節已讀完';
        const tabIcon = document.querySelector(`.subnav-tab[data-select-subpage="${scopeKey}"] [data-sub-icon]`);
        if (tabIcon) tabIcon.textContent = next ? '✅' : '○';
        const pill = document.getElementById('lectureInteractPill');
        if (pill) {
          pill.className = `lecture-interact-pill ${next ? 'done' : ''}`;
          pill.textContent = next ? '✅ 本小節已完成閱讀' : '📖 純閱讀小節（讀完可於下方標記完成）';
        }
      }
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
      } else if (state.itemType === 'video') {
        const coverBtn = document.getElementById('videoCoverBtn');
        if (coverBtn) coverBtn.remove();
        mountYouTubePlayer(getVideo(), { autoplay: true, startSec: sec });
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
    const prev = getPrevAccessibleItem();
    if (prev) {
      navigateTo(prev.chId, prev.unitId, prev.itemType, prev.videoId, prev.ojId, prev.subId);
    }
  });

  document.getElementById('btnNext').addEventListener('click', () => {
    const next = getNextAccessibleItem();
    if (next) {
      navigateTo(next.chId, next.unitId, next.itemType, next.videoId, next.ojId, next.subId);
    }
  });

  // ===== Clickable Top-Right Progress Overview Modal =====
  let progModalEl = null;
  function openProgressOverviewModal() {
    if (!progModalEl) {
      progModalEl = document.createElement('div');
      progModalEl.className = 'prog-modal-backdrop';
      progModalEl.addEventListener('click', (e) => {
        if (e.target === progModalEl || e.target.closest('[data-close-prog-modal]')) {
          progModalEl.classList.remove('open');
        }
        const goBtn = e.target.closest('[data-go-ch]');
        if (goBtn) {
          const chId = goBtn.getAttribute('data-go-ch');
          const ch = DATA.chapters.find((c) => c.id === chId);
          if (ch && isChapterUnlocked(ch.id)) {
            progModalEl.classList.remove('open');
            const u = ch.units[0];
            if (u.videos && u.videos.length > 0) {
              navigateTo(ch.id, u.id, 'video', u.videos[0].id);
            } else {
              navigateTo(ch.id, u.id, 'lecture', '');
            }
          }
        }
      });
      document.body.appendChild(progModalEl);
    }

    let totV = 0, doneV = 0, totI = 0, doneI = 0, totO = 0, doneO = 0;
    const rowsHtml = DATA.chapters.map((ch) => {
      const st = getChapterStats(ch);
      const unlocked = isChapterUnlocked(ch.id);
      totV += st.vidsTotal; doneV += st.vidsDone;
      totI += st.interTotal; doneI += st.interDone;
      totO += st.ojTotal; doneO += st.ojDone;

      const mkMini = (icon, label, m) => {
        if (!m || m.total <= 0) return '';
        const txt = m.full
          ? `${icon} ${label} ${m.done}/${m.total} 🏆100`
          : `${icon} ${label} ${m.done}/${m.total} (${m.score}分)`;
        return `<span class="sb-metric-pill ${m.full ? 'full' : ''}">${txt}</span>`;
      };
      const pills = [
        mkMini('🎬', '影片', st.vidsMetric),
        mkMini('⚡', '互動', st.interMetric),
        mkMini('💻', 'OJ', st.ojMetric),
      ].filter(Boolean).join('');

      const actionBtn = unlocked
        ? `<button type="button" class="btn primary" data-go-ch="${ch.id}">前往本章 →</button>`
        : `<button type="button" class="btn" disabled style="opacity:0.55;cursor:not-allowed;">🔒 需加入課程</button>`;

      return `
        <div class="prog-ch-row">
          <div>
            <div class="prog-ch-title">${escapeHtml(ch.num)} · ${escapeHtml(ch.shortTitle)} ${st.full ? '🏆' : ''}</div>
            <div class="prog-ch-sub">${escapeHtml(ch.title)}</div>
          </div>
          <div class="prog-ch-bar-wrap">
            <div style="display:flex;justify-content:space-between;font-size:0.75rem;font-weight:700;">
              <span>${st.full ? '🏆 本章 100 分（已達 80% 滿分）' : `得分 ${st.score} 分`}</span>
              <span style="color:var(--subtle);">${st.pct}%</span>
            </div>
            <div class="prog-ch-bar">
              <div class="prog-ch-bar-fill ${st.full ? 'mastered' : ''}" style="width:${st.pct}%"></div>
              <span class="sb-bar-tick80" title="80% 滿分門檻"></span>
            </div>
            <div class="sb-metrics-grid" style="margin-top:2px;">${pills}</div>
          </div>
          <div>${actionBtn}</div>
        </div>
      `;
    }).join('');

    const ov = getOverallStats();
    const mV = calcMasteryScore(doneV, totV);
    const mI = calcMasteryScore(doneI, totI);
    const mO = calcMasteryScore(doneO, totO);

    progModalEl.innerHTML = `
      <div class="prog-modal" role="dialog" aria-modal="true" aria-label="各章節學習進度總覽">
        <div class="prog-modal-head">
          <h3>📊 各章節學習與觀看狀況總覽（達 80% 即滿分 100 分）</h3>
          <button type="button" class="btn" data-close-prog-modal>✕ 關閉</button>
        </div>
        <div class="prog-summary-strip">
          <span class="sb-metric-pill ${ov.full ? 'full' : ''}">🏆 總得分 ${ov.score} 分（完成 ${ov.pct}%）</span>
          <span class="sb-metric-pill ${mV.full ? 'full' : ''}">🎬 影片 ${doneV}/${totV} (${mV.score}分)</span>
          <span class="sb-metric-pill ${mI.full ? 'full' : ''}">⚡ 互動 ${doneI}/${totI} (${mI.score}分)</span>
          <span class="sb-metric-pill ${mO.full ? 'full' : ''}">💻 OJ ${doneO}/${totO} (${mO.score}分)</span>
        </div>
        <div class="prog-ch-list">${rowsHtml}</div>
      </div>
    `;
    progModalEl.classList.add('open');
  }

  const progOverviewBtn = document.getElementById('btnProgressOverview');
  if (progOverviewBtn) {
    progOverviewBtn.addEventListener('click', openProgressOverviewModal);
  }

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

  window.addEventListener('beforeunload', flushActiveVideoTime);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) flushActiveVideoTime();
  });

  window.addEventListener('hashchange', () => {
    restoreFromHash();
    renderTopbar();
    renderSidebar();
    renderWorkspace();
  });

  window.addEventListener('olearn-cloud-synced', () => {
    if (hasFullCourseAccess() && pendingLockedHash) {
      const target = pendingLockedHash;
      pendingLockedHash = '';
      restoreFromHash(target);
      syncHash();
      renderTopbar();
      renderSidebar();
      renderWorkspace();
      return;
    }
    if (!isChapterUnlocked(state.chId)) {
      selectChapterStart(getDefaultUnlockedChapter());
      syncHash();
      renderTopbar();
      renderSidebar();
      renderWorkspace();
      return;
    }
    renderTopbar();
    renderSidebar();
    document.getElementById('btnPrev').disabled = !getPrevAccessibleItem();
    document.getElementById('btnNext').disabled = !getNextAccessibleItem();
    const curUnit = getUnit();
    if (curUnit && curUnit.isCastSetup) {
      renderWorkspace();
    }
  });

  // ===== Init =====
  if (localStorage.getItem('nlh_py_dark') === '1') {
    document.documentElement.classList.add('dark');
    document.getElementById('btnTheme').textContent = '☀️';
  }
  restoreFromHash();
  syncHash();
  renderTopbar();
  renderSidebar();
  renderWorkspace();

  if (window.OLearnCloud) {
    window.OLearnCloud.mount('#cloudMount', 'compact');
  }
})();
