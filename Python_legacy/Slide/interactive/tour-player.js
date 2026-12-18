/* ==========================================================================
   Guided Interactive Tour Player (Single-Row Dock + In-Slide Captions)
   - Single unlocked persistent <audio> element (zero autoplay dropouts!)
   - Per-slide playback + Auto-Advance toggle (default ON) + Subtitles toggle (default ON)
   - Translucent edge-anchored hollow laser ring (never occludes text)
   - Full Playwright MP4 recording API preserved (`window.GuidedTour`)
   ========================================================================== */
(function () {
  const DEFAULT_TOUR_ID = 'ch03_full_tour';
  const params = new URLSearchParams(window.location.search);
  const TOUR_ID = params.get('tour') || DEFAULT_TOUR_ID;
  const IS_RECORDING = params.get('record') === '1';
  const HIDE_SUBS = params.get('subtitles') === '0';

  const stageEl = document.getElementById('deckStage');
  const dockEl = document.getElementById('deckDock');
  const btnPlay = document.getElementById('btnTourPlay');
  const btnPrevCue = document.getElementById('btnTourPrev');
  const btnNextCue = document.getElementById('btnTourNext');
  const btnAutoPage = document.getElementById('btnAutoPage');
  const btnSubtitles = document.getElementById('btnSubtitles');
  const btnTourEnable = document.getElementById('btnTourEnable');
  const progressFill = document.getElementById('tourProgressFill');

  if (!stageEl) return;

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  // Visual overlays
  const cursorEl = el('div', 'tour-cursor');
  const rippleEl = el('div', 'tour-ripple');
  const spotEl = el('div', 'tour-spotlight');
  document.body.append(cursorEl, rippleEl, spotEl);

  // Caption overlay lives INSIDE #deckStage (bottom of slide)
  const captionEl = el('div', 'slide-caption', '');
  captionEl.setAttribute('aria-live', 'polite');
  stageEl.append(captionEl);

  if (IS_RECORDING) {
    document.body.classList.add('is-recording');
    if (HIDE_SUBS) document.body.classList.add('no-subtitles');
  }

  // Single persistent unlocked audio player + preloader mounted in DOM (prevents detached media drops on Safari/macOS)
  const audioEl = document.createElement('audio');
  audioEl.preload = 'auto';
  audioEl.hidden = true;
  audioEl.playsInline = true;
  const preloadEl = document.createElement('audio');
  preloadEl.preload = 'auto';
  preloadEl.hidden = true;
  stageEl.append(audioEl, preloadEl);

  const debugLog = [];
  window.__TOUR_DEBUG_LOG__ = debugLog;
  function logTourEvent(event, detail = '') {
    debugLog.push({ t: Math.round(performance.now()), slide: window.DeckEngine ? window.DeckEngine.getCurrent() + 1 : 0, cue: tourData?.cues?.[cueIndex]?.id || '', event, detail });
    if (debugLog.length > 50) debugLog.shift();
  }

  // State
  let tourData = null;
  let audioManifest = null;
  let isPlaying = false;
  let isPaused = false;
  let tourEnabled = true;      // User master toggle for 語音導讀 controls
  let autoAdvance = true;      // Default ON; user can disable for single-slide play
  let showSubtitles = !HIDE_SUBS; // Default ON; user can disable anytime
  let cueIndex = 0;
  let playSessionId = 0;       // Monotonic guard: invalidates all stale timers/audio callbacks
  let isProgrammaticNav = false;
  let scheduledTimers = [];
  let activeRafs = [];
  let progressInterval = null;
  let lastHighlightEl = null;
  let spotTrackRaf = null;
  let activeCaptionTimeline = [];
  let currentCaptionText = '';
  let loadAssetsPromise = null;
  let pendingAdvanceIdx = null;
  let lastPreloadedUrl = '';

  function preloadAudioUrl(url) {
    if (!url || url === lastPreloadedUrl) return;
    lastPreloadedUrl = url;
    try {
      preloadEl.src = url;
    } catch (_) {}
  }

  function loadScriptOnce(src) {
    return new Promise((resolve) => {
      const s = document.createElement('script');
      s.src = src;
      s.onload = () => resolve(true);
      s.onerror = () => resolve(false);
      document.head.appendChild(s);
    });
  }

  async function loadTourAssets() {
    if (tourData && audioManifest) return tourData;
    if (loadAssetsPromise) return loadAssetsPromise;

    loadAssetsPromise = (async () => {
      if (!tourData && window.location.protocol !== 'file:') {
        try {
          const res = await fetch(`tours/${TOUR_ID}.json`, { cache: 'no-store' });
          if (res.ok) tourData = await res.json();
        } catch (_) {
          // fallback below
        }
      }
      if (!tourData && window.EMBEDDED_TOURS && window.EMBEDDED_TOURS[TOUR_ID]) {
        tourData = window.EMBEDDED_TOURS[TOUR_ID];
      }

      if (!audioManifest && window.location.protocol !== 'file:') {
        try {
          const res = await fetch(`tours/audio/${TOUR_ID}/manifest.json`, { cache: 'no-store' });
          if (res.ok) audioManifest = await res.json();
        } catch (_) {
          // fallback below
        }
      }
      if (!audioManifest) {
        await loadScriptOnce(`tours/audio/${TOUR_ID}/manifest.js?v=20261213f`);
        if (window.TOUR_AUDIO_MANIFESTS && window.TOUR_AUDIO_MANIFESTS[TOUR_ID]) {
          audioManifest = window.TOUR_AUDIO_MANIFESTS[TOUR_ID];
        }
      }
      updateTourDockAvailability();
      return tourData;
    })();

    try {
      return await loadAssetsPromise;
    } finally {
      loadAssetsPromise = null;
    }
  }

  function currentSlideHasTour() {
    if (!tourData || !Array.isArray(tourData.cues) || !tourData.cues.length) return false;
    const curSlide = window.DeckEngine ? window.DeckEngine.getCurrent() + 1 : 1;
    const cues = tourData.cues.filter((c) => c.slide === curSlide);
    if (!cues.length) return false;
    if (audioManifest && audioManifest.cues) {
      return cues.some((c) => Boolean(audioManifest.cues[c.id]?.audio));
    }
    return true;
  }

  function updateTourDockAvailability() {
    if (!dockEl) return;
    const hasTour = currentSlideHasTour();
    dockEl.classList.toggle('is-no-tour', !hasTour);
    dockEl.classList.toggle('is-tour-off', hasTour && !tourEnabled);
    if (btnTourEnable) {
      btnTourEnable.classList.toggle('is-on', tourEnabled);
      btnTourEnable.setAttribute('aria-pressed', String(tourEnabled));
    }
    // Pre-warm the current slide's opening cue while idle so first-click playback is instant
    if (hasTour && tourEnabled && !isPlaying && !isPaused && window.DeckEngine && audioManifest?.cues) {
      const curSlide = window.DeckEngine.getCurrent() + 1;
      const firstCue = tourData.cues.find((c) => c.slide === curSlide);
      const url = firstCue && audioManifest.cues[firstCue.id]?.audio;
      if (url) preloadAudioUrl(url);
    }
  }

  function hasAudioForCue(cue) {
    return Boolean(audioManifest && audioManifest.cues && audioManifest.cues[cue.id] && audioManifest.cues[cue.id].audio);
  }

  function buildCaptionTimeline(cue) {
    let lines = Array.isArray(cue.captions) && cue.captions.length
      ? cue.captions.map((s) => String(s).trim()).filter(Boolean)
      : splitTextToSingleLines(cue.text || '');

    if (!lines.length) return [];

    if (Array.isArray(cue.captionRanges) && cue.captionRanges.length === lines.length) {
      return lines.map((line, i) => ({
        text: line,
        start: Number(cue.captionRanges[i][0]),
        end: Number(cue.captionRanges[i][1]),
      }));
    }

    // Weight each line proportionally by spoken length + punctuation pause
    const weights = lines.map((line) => {
      const base = line.replace(/\s+/g, '').length;
      const pauseBonus = /[。？！]$/.test(line) ? 4 : /[，；：、]$/.test(line) ? 2 : 1;
      return Math.max(4, base + pauseBonus);
    });
    const totalW = weights.reduce((a, b) => a + b, 0);
    let acc = 0;
    return lines.map((line, i) => {
      const start = acc / totalW;
      acc += weights[i];
      const end = acc / totalW;
      return { text: line, start, end };
    });
  }

  function splitTextToSingleLines(rawText) {
    const clean = String(rawText || '').trim();
    if (!clean) return [];
    // Split on Chinese/English sentence or clause punctuation while keeping natural cadence
    const rawParts = clean
      .split(/(?<=[。？！；：，、])/)
      .map((s) => s.trim())
      .filter(Boolean);

    const merged = [];
    let buf = '';
    for (const part of rawParts) {
      if (!buf) {
        buf = part;
      } else if ((buf + part).length <= 24 && !/[。？！]$/.test(buf)) {
        buf += part;
      } else {
        merged.push(buf);
        buf = part;
      }
    }
    if (buf) merged.push(buf);

    // Ensure no single chunk exceeds ~28 chars
    const finalLines = [];
    for (const seg of merged) {
      if (seg.length <= 28) {
        finalLines.push(seg);
      } else {
        const mid = Math.ceil(seg.length / 2);
        finalLines.push(seg.slice(0, mid).trim(), seg.slice(mid).trim());
      }
    }
    return finalLines;
  }

  function setCaptionByProgress(ratio) {
    if (!activeCaptionTimeline.length) {
      updateCaption('');
      return;
    }
    const r = Math.max(0, Math.min(0.9999, ratio));
    const item = activeCaptionTimeline.find((seg) => r >= seg.start && r < seg.end)
      || activeCaptionTimeline[activeCaptionTimeline.length - 1];
    updateCaption(item ? item.text : '');
  }

  function updateCaption(text) {
    currentCaptionText = text || '';
    captionEl.textContent = currentCaptionText;
    const shouldShow = Boolean(currentCaptionText) && showSubtitles && (isPlaying || isPaused || IS_RECORDING);
    captionEl.classList.toggle('is-visible', shouldShow);
  }

  function updatePlayButton() {
    if (!btnPlay) return;
    if (isPlaying) {
      btnPlay.textContent = '⏸ 暫停';
      btnPlay.classList.add('is-playing');
    } else if (isPaused) {
      btnPlay.textContent = '▶ 繼續';
      btnPlay.classList.remove('is-playing');
    } else {
      btnPlay.textContent = '▶ 播放本頁';
      btnPlay.classList.remove('is-playing');
    }
  }

  function clearRuntimeTimers() {
    scheduledTimers.forEach((t) => clearTimeout(t));
    scheduledTimers = [];
    activeRafs.forEach((id) => cancelAnimationFrame(id));
    activeRafs = [];
    if (progressInterval) {
      clearInterval(progressInterval);
      progressInterval = null;
    }
  }

  function stopSpotTracking() {
    if (spotTrackRaf) {
      cancelAnimationFrame(spotTrackRaf);
      spotTrackRaf = null;
    }
  }

  function clearTextHighlights() {
    document.querySelectorAll('.tour-text-hl.is-marked').forEach((el) => {
      el.classList.remove('is-marked');
    });
  }

  function highlightTextTarget(selector) {
    clearTextHighlights();
    const nodes = typeof selector === 'string' ? document.querySelectorAll(selector) : (selector ? [selector] : []);
    nodes.forEach((node) => {
      node.classList.add('tour-text-hl', 'is-marked');
    });
  }

  function hideVisualGuides() {
    stopSpotTracking();
    cursorEl.classList.remove('is-visible', 'is-clicking', 'is-idle');
    spotEl.classList.remove('is-visible');
    lastHighlightEl = null;
    clearTextHighlights();
  }

  function clearAudioHandlers() {
    audioEl.onended = null;
    audioEl.onerror = null;
    audioEl.oncanplay = null;
    audioEl.onpause = null;
    audioEl.onstalled = null;
  }

  function stopPlayback(clearCaption = true) {
    playSessionId += 1;
    pendingAdvanceIdx = null;
    clearRuntimeTimers();
    clearAudioHandlers();
    try {
      audioEl.pause();
      audioEl.currentTime = 0;
    } catch (_) {}
    isPlaying = false;
    isPaused = false;
    hideVisualGuides();
    if (progressFill) progressFill.style.width = '0%';
    if (clearCaption) updateCaption('');
    updatePlayButton();
  }

  function getTargetCenter(target) {
    const node = typeof target === 'string' ? document.querySelector(target) : target;
    if (!node) return null;
    const rect = node.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) return null;
    return {
      node,
      rect,
      cx: rect.left + rect.width / 2,
      cy: rect.top + rect.height / 2,
    };
  }

  function moveCursorTo(x, y, idleAfter = false) {
    const tx = `${Math.round(x - 8)}px`;
    const ty = `${Math.round(y - 8)}px`;
    cursorEl.style.setProperty('--tx', tx);
    cursorEl.style.setProperty('--ty', ty);
    cursorEl.style.transform = `translate3d(${tx}, ${ty}, 0)`;
    cursorEl.classList.add('is-visible');
    cursorEl.classList.remove('is-idle');
    if (idleAfter) {
      const tIdle = setTimeout(() => cursorEl.classList.add('is-idle'), 700);
      scheduledTimers.push(tIdle);
    }
  }

  function popRipple(x, y) {
    rippleEl.style.left = `${Math.round(x)}px`;
    rippleEl.style.top = `${Math.round(y)}px`;
    rippleEl.classList.remove('is-popping');
    void rippleEl.offsetWidth;
    rippleEl.classList.add('is-popping');
  }

  function syncSpotlightRect() {
    if (!lastHighlightEl || !spotEl.classList.contains('is-visible')) {
      stopSpotTracking();
      return;
    }
    const rect = lastHighlightEl.getBoundingClientRect();
    const stageRect = stageEl.getBoundingClientRect();
    if (rect.width < 2 || rect.height < 2) {
      spotEl.style.opacity = '0';
    } else {
      const pad = 4;
      const left = Math.max(stageRect.left + 2, rect.left - pad);
      const top = Math.max(stageRect.top + 2, rect.top - pad);
      const right = Math.min(stageRect.right - 2, rect.right + pad);
      const bottom = Math.min(stageRect.bottom - 2, rect.bottom + pad);
      const w = Math.max(0, right - left);
      const h = Math.max(0, bottom - top);
      spotEl.style.left = `${left.toFixed(1)}px`;
      spotEl.style.top = `${top.toFixed(1)}px`;
      spotEl.style.width = `${w.toFixed(1)}px`;
      spotEl.style.height = `${h.toFixed(1)}px`;
      spotEl.style.opacity = '';
    }
    spotTrackRaf = requestAnimationFrame(syncSpotlightRect);
  }

  function highlightTarget(selector) {
    const info = getTargetCenter(selector);
    if (!info) return;
    lastHighlightEl = info.node;
    info.node.scrollIntoView?.({ block: 'nearest', behavior: 'instant' });
    const freshRect = info.node.getBoundingClientRect();
    if (freshRect.width < 2 || freshRect.height < 2) return;

    spotEl.classList.add('is-visible');
    stopSpotTracking();
    syncSpotlightRect();
    moveCursorTo(freshRect.right + 4, freshRect.bottom + 4, true);
  }

  function setSliderValue(node, val) {
    node.value = String(val);
    node.dispatchEvent(new Event('input', { bubbles: true }));
    node.dispatchEvent(new Event('change', { bubbles: true }));
  }

  function runAction(act, sessionId) {
    if (sessionId !== playSessionId) return;
    if (act.type === 'revealCard') {
      window.DeckEngine?.revealNextStepCard?.();
      return;
    }
    if (act.type === 'highlightText') {
      highlightTextTarget(act.target);
      return;
    }
    const info = getTargetCenter(act.target);
    if (!info) return;

    if (act.type === 'click') {
      if (!act.silent) {
        const ax = info.rect.right - 6;
        const ay = info.rect.bottom - 4;
        moveCursorTo(ax, ay, true);
        popRipple(ax, ay);
      }
      info.node.click();
    } else if (act.type === 'moveAndClick') {
      const ax = info.rect.right - 6;
      const ay = info.rect.bottom - 4;
      highlightTarget(info.node);
      moveCursorTo(ax, ay, false);
      const tClick = setTimeout(() => {
        if (sessionId !== playSessionId) return;
        cursorEl.classList.add('is-clicking');
        popRipple(ax, ay);
        info.node.click();
        const tRel = setTimeout(() => {
          cursorEl.classList.remove('is-clicking');
          cursorEl.classList.add('is-idle');
        }, 200);
        scheduledTimers.push(tRel);
      }, 460);
      scheduledTimers.push(tClick);
    } else if (act.type === 'highlight') {
      highlightTarget(info.node);
    } else if (act.type === 'slider') {
      if (!act.silent) highlightTarget(info.node);
      setSliderValue(info.node, act.value);
    } else if (act.type === 'sliderSmooth') {
      highlightTarget(info.node);
      const fromVal = Number(act.from ?? info.node.value);
      const toVal = Number(act.to);
      const durMs = Math.max(300, Number(act.duration || 1.2) * 1000);
      const start = performance.now();
      let lastInt = Math.round(fromVal);

      function step(now) {
        if (sessionId !== playSessionId) return;
        const p = Math.min(1, (now - start) / durMs);
        const eased = 1 - Math.pow(1 - p, 3);
        const cur = Math.round(fromVal + (toVal - fromVal) * eased);
        if (cur !== lastInt || p >= 1) {
          lastInt = cur;
          setSliderValue(info.node, cur);
          const min = Number(info.node.min || 0);
          const max = Number(info.node.max || 100);
          const ratio = max > min ? (cur - min) / (max - min) : 0.5;
          const r = info.node.getBoundingClientRect();
          moveCursorTo(r.left + r.width * ratio, r.top + r.height / 2);
        }
        if (p < 1) {
          const rafId = requestAnimationFrame(step);
          activeRafs.push(rafId);
        } else {
          cursorEl.classList.add('is-idle');
        }
      }
      const startTimer = setTimeout(() => {
        if (sessionId !== playSessionId) return;
        const rafId = requestAnimationFrame(step);
        activeRafs.push(rafId);
      }, 340);
      scheduledTimers.push(startTimer);
    }
  }

  function scheduleActions(cue, actualDuration, sessionId, offsetSec = 0) {
    const est = Number(cue.estimatedDuration || actualDuration || 8);
    const scale = est > 0 && actualDuration > 0 ? actualDuration / est : 1;
    (cue.actions || []).forEach((act) => {
      const atSec = Number(act.at || 0) * scale;
      if (offsetSec > 0 && atSec <= offsetSec) return;
      const delayMs = offsetSec > 0
        ? Math.max(60, Math.round((atSec - offsetSec) * 1000))
        : (atSec === 0 ? 80 : Math.max(100, Math.round(atSec * 1000)));
      const t = setTimeout(() => runAction(act, sessionId), delayMs);
      scheduledTimers.push(t);
    });
  }

  function preloadNextCue(nextIdx) {
    if (!tourData || !audioManifest || !audioManifest.cues) return;
    const nextCue = tourData.cues[nextIdx];
    const url = nextCue && audioManifest.cues[nextCue.id]?.audio;
    if (url) preloadAudioUrl(url);
  }

  function finishCueAndAdvance(cue, sessionId) {
    if (sessionId !== playSessionId || !isPlaying) return;

    const nextIdx = cueIndex + 1;
    const nextCue = tourData.cues[nextIdx];
    const crossesSlide = Boolean(nextCue && nextCue.slide !== cue.slide);
    pendingAdvanceIdx = nextIdx;

    const proceed = () => {
      if (sessionId !== playSessionId || !isPlaying) return;
      pendingAdvanceIdx = null;
      if (nextIdx >= tourData.cues.length) {
        stopPlayback(true);
        return;
      }
      // Respect single-slide playback when autoAdvance is disabled!
      if (!autoAdvance && crossesSlide) {
        stopPlayback(false);
        const tClear = setTimeout(() => {
          if (!isPlaying && !isPaused) updateCaption('');
        }, 1200);
        scheduledTimers.push(tClear);
        return;
      }
      playCue(nextIdx, crossesSlide);
    };

    const rawPauseMs = Math.round(Number(cue.postPauseSec ?? 0.45) * 1000);
    const delayMs = crossesSlide && autoAdvance
      ? Math.max(1800, rawPauseMs)
      : Math.max(250, rawPauseMs);

    // If this cue demonstrates a button click (waitForUser), execute smoothly without stalling!
    if (cue.waitForUser) {
      const wait = cue.waitForUser;
      const t1 = setTimeout(() => {
        if (sessionId !== playSessionId || !isPlaying) return;
        runAction({ type: 'moveAndClick', target: wait.selector }, sessionId);
        const t2 = setTimeout(proceed, crossesSlide && autoAdvance ? 2000 : 1250);
        scheduledTimers.push(t2);
      }, 650);
      scheduledTimers.push(t1);
    } else {
      if (crossesSlide && autoAdvance) {
        // Gently clear highlights/caption slightly before turning to the next slide
        const tFade = setTimeout(() => {
          if (sessionId !== playSessionId || !isPlaying) return;
          hideVisualGuides();
          updateCaption('');
        }, Math.max(700, delayMs - 650));
        scheduledTimers.push(tFade);
      }
      const t = setTimeout(proceed, delayMs);
      scheduledTimers.push(t);
    }
  }

  function slideUsesRevealCard(slideNum) {
    if (!tourData?.cues) return false;
    return tourData.cues.some(
      (c) => Number(c.slide) === Number(slideNum)
        && Array.isArray(c.actions)
        && c.actions.some((a) => a.type === 'revealCard')
    );
  }

  function syncStepCardsForCue(idx) {
    if (!window.DeckEngine || !tourData?.cues?.[idx]) return;
    const cue = tourData.cues[idx];
    const slideNum = cue.slide;
    if (!slideUsesRevealCard(slideNum)) {
      window.DeckEngine.revealAllStepCards?.();
      return;
    }
    let priorReveals = 0;
    for (let i = 0; i < idx; i += 1) {
      const c = tourData.cues[i];
      if (c.slide === slideNum && Array.isArray(c.actions)) {
        priorReveals += c.actions.filter((a) => a.type === 'revealCard').length;
      }
    }
    window.DeckEngine.resetStepCards?.();
    for (let r = 0; r < priorReveals; r += 1) {
      window.DeckEngine.revealNextStepCard?.();
    }
  }

  function playCue(idx, fromAutoSlideTurn = false) {
    if (!tourData || !tourData.cues.length) return;
    if (idx < 0) idx = 0;
    if (idx >= tourData.cues.length) {
      stopPlayback(true);
      return;
    }

    playSessionId += 1;
    const mySession = playSessionId;
    clearRuntimeTimers();
    hideVisualGuides();

    cueIndex = idx;
    isPlaying = true;
    isPaused = false;
    const cue = tourData.cues[cueIndex];

    // Navigate to target slide programmatically without triggering manual-stop handler
    let didFlipSlide = false;
    if (window.DeckEngine && typeof cue.slide === 'number') {
      const targetIdx = cue.slide - 1;
      if (window.DeckEngine.getCurrent() !== targetIdx) {
        isProgrammaticNav = true;
        window.DeckEngine.goTo(targetIdx);
        isProgrammaticNav = false;
        didFlipSlide = true;
      }
      syncStepCardsForCue(cueIndex);
    }

    updatePlayButton();
    activeCaptionTimeline = buildCaptionTimeline(cue);
    setCaptionByProgress(0);
    if (progressFill) progressFill.style.width = '0%';
    preloadNextCue(cueIndex + 1);

    const startNow = () => {
      if (mySession !== playSessionId || !isPlaying) return;
      startCueMedia(cue, mySession);
    };

    // Brief visual settle pause after auto-turning to a new slide so narration never feels abrupt
    if (fromAutoSlideTurn && didFlipSlide) {
      updateCaption('');
      const tSettle = setTimeout(startNow, 480);
      scheduledTimers.push(tSettle);
    } else {
      startNow();
    }
  }

  function startCueMedia(cue, mySession) {

    let finished = false;
    const markDone = () => {
      if (finished || mySession !== playSessionId) return;
      finished = true;
      if (progressInterval) {
        clearInterval(progressInterval);
        progressInterval = null;
      }
      if (progressFill) progressFill.style.width = '100%';
      finishCueAndAdvance(cue, mySession);
    };

    if (hasAudioForCue(cue) && !IS_RECORDING) {
      const meta = audioManifest.cues[cue.id];
      const dur = Number(meta.duration || cue.estimatedDuration || 12);

      clearAudioHandlers();
      audioEl.pause();
      audioEl.src = meta.audio;
      logTourEvent('start', meta.audio);

      scheduleActions(cue, dur, mySession);

      let recoveryAttempts = 0;
      const attemptRecover = (reason) => {
        if (mySession !== playSessionId || !isPlaying || isPaused || finished || audioEl.ended) return;
        if (audioEl.currentTime >= dur - 0.35) {
          markDone();
          return;
        }
        if (recoveryAttempts >= 2) {
          logTourEvent('recover_exhausted', reason);
          return;
        }
        recoveryAttempts += 1;
        logTourEvent('recover_try', `${reason}#${recoveryAttempts}@${audioEl.currentTime.toFixed(2)}s`);
        const tRec = setTimeout(() => {
          if (mySession !== playSessionId || !isPlaying || isPaused || finished || audioEl.ended) return;
          if (!audioEl.paused) return;
          audioEl.play().catch((err) => {
            if (mySession !== playSessionId || !isPlaying || finished) return;
            logTourEvent('recover_fail', err?.name || 'error');
            if (err?.name === 'NotAllowedError') {
              isPlaying = false;
              isPaused = true;
              pendingAdvanceIdx = cueIndex;
              clearRuntimeTimers();
              updatePlayButton();
              updateCaption('🔇 瀏覽器暫停了音訊，請點擊「▶ 繼續」接續播放');
            }
          });
        }, 200);
        scheduledTimers.push(tRec);
      };

      audioEl.onended = () => {
        logTourEvent('ended', `${audioEl.currentTime.toFixed(2)}s`);
        markDone();
      };
      audioEl.onerror = () => {
        if (mySession !== playSessionId || finished || !audioEl.error) return;
        logTourEvent('error', `code=${audioEl.error.code}`);
        console.warn('[GuidedTour] Audio error, falling back to timed subtitles:', meta.audio, audioEl.error);
        runTimedFallback(cue, dur, mySession, markDone);
      };
      audioEl.onpause = () => {
        if (mySession === playSessionId && isPlaying && !isPaused && !finished && !audioEl.ended) {
          attemptRecover('unexpected_pause');
        }
      };
      audioEl.onstalled = () => {
        if (mySession === playSessionId && isPlaying && !isPaused && !finished) {
          logTourEvent('stalled', `@${audioEl.currentTime.toFixed(2)}s`);
          attemptRecover('stalled');
        }
      };

      progressInterval = setInterval(() => {
        if (mySession !== playSessionId) return;
        const total = Number.isFinite(audioEl.duration) && audioEl.duration > 0 ? audioEl.duration : dur;
        const ratio = Math.min(1, audioEl.currentTime / Math.max(0.1, total));
        if (progressFill) progressFill.style.width = `${ratio * 100}%`;
        setCaptionByProgress(ratio);
      }, 60);

      // Watchdog prevents silent stall if browser drops 'ended' event
      const watchdog = setTimeout(() => {
        if (mySession === playSessionId && !finished && !audioEl.paused && !audioEl.seeking && audioEl.currentTime >= dur - 0.5) {
          markDone();
        }
      }, Math.round((dur + 4.0) * 1000));
      scheduledTimers.push(watchdog);

      const attemptPlay = (retriesLeft) => {
        if (mySession !== playSessionId || !isPlaying || finished) return;
        const playPromise = audioEl.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch((err) => {
            if (mySession !== playSessionId || !isPlaying || finished) return;
            if (err?.name === 'NotAllowedError') {
              // Pause cleanly so user can tap Resume with a fresh gesture instead of silently muting
              isPlaying = false;
              isPaused = true;
              pendingAdvanceIdx = cueIndex;
              clearRuntimeTimers();
              updatePlayButton();
              updateCaption('🔇 請點擊「▶ 繼續」接續播放本段語音');
              return;
            }
            if (retriesLeft > 0) {
              let retryTimer = null;
              const onReady = () => {
                audioEl.oncanplay = null;
                if (retryTimer) clearTimeout(retryTimer);
                attemptPlay(retriesLeft - 1);
              };
              audioEl.oncanplay = onReady;
              retryTimer = setTimeout(() => {
                audioEl.oncanplay = null;
                attemptPlay(retriesLeft - 1);
              }, 350);
              scheduledTimers.push(retryTimer);
              return;
            }
            runTimedFallback(cue, dur, mySession, markDone);
          });
        }
      };
      attemptPlay(3);
    } else {
      const dur = Number(cue.estimatedDuration || 8);
      scheduleActions(cue, dur, mySession);
      runTimedFallback(cue, dur, mySession, markDone);
    }
  }

  function runTimedFallback(cue, durSec, sessionId, onDone) {
    const start = performance.now();
    const durMs = Math.max(1500, durSec * 1000);
    if (progressInterval) clearInterval(progressInterval);
    progressInterval = setInterval(() => {
      if (sessionId !== playSessionId) return;
      const ratio = Math.min(1, (performance.now() - start) / durMs);
      if (progressFill) progressFill.style.width = `${ratio * 100}%`;
      setCaptionByProgress(ratio);
    }, 60);
    const t = setTimeout(onDone, durMs);
    scheduledTimers.push(t);
  }

  function findFirstCueForCurrentSlide() {
    if (!tourData || !tourData.cues.length) return 0;
    const curSlide = window.DeckEngine ? window.DeckEngine.getCurrent() + 1 : 1;
    const exact = tourData.cues.findIndex((c) => c.slide === curSlide);
    if (exact >= 0) return exact;
    const next = tourData.cues.findIndex((c) => c.slide > curSlide);
    return next >= 0 ? next : 0;
  }

  async function togglePlayPause() {
    await loadTourAssets();
    if (!tourEnabled || !currentSlideHasTour()) return;
    if (!tourData || !tourData.cues.length) return;

    if (isPlaying) {
      // Pause in place
      isPlaying = false;
      isPaused = true;
      audioEl.pause();
      clearRuntimeTimers();
      updatePlayButton();
      return;
    }

    if (isPaused && pendingAdvanceIdx !== null) {
      const targetNext = pendingAdvanceIdx;
      pendingAdvanceIdx = null;
      const nextCue = tourData.cues[targetNext];
      if (nextCue && (!window.DeckEngine || nextCue.slide === window.DeckEngine.getCurrent() + 1 || autoAdvance)) {
        playCue(targetNext, Boolean(nextCue.slide !== tourData.cues[cueIndex]?.slide));
        return;
      }
    }

    if (isPaused && audioEl.src && !audioEl.ended && audioEl.currentTime > 0 && audioEl.currentTime < (audioEl.duration || 999)) {
      // Resume same cue seamlessly
      isPlaying = true;
      isPaused = false;
      const resumeSession = playSessionId;
      const cue = tourData.cues[cueIndex];
      const dur = Number(audioManifest?.cues?.[cue?.id]?.duration || cue?.estimatedDuration || 12);
      const remaining = Math.max(1, dur - (audioEl.currentTime || 0));
      updatePlayButton();
      updateCaption(currentCaptionText || activeCaptionTimeline[0]?.text || '');
      scheduleActions(cue, dur, resumeSession, audioEl.currentTime || 0);
      progressInterval = setInterval(() => {
        if (resumeSession !== playSessionId) return;
        const total = Number.isFinite(audioEl.duration) && audioEl.duration > 0 ? audioEl.duration : dur;
        const ratio = Math.min(1, audioEl.currentTime / Math.max(0.1, total));
        if (progressFill) progressFill.style.width = `${ratio * 100}%`;
        setCaptionByProgress(ratio);
      }, 60);
      const watchdog = setTimeout(() => {
        if (resumeSession === playSessionId && isPlaying && !audioEl.paused && !audioEl.seeking && audioEl.currentTime >= dur - 0.5) {
          finishCueAndAdvance(cue, resumeSession);
        }
      }, Math.round((remaining + 4.0) * 1000));
      scheduledTimers.push(watchdog);
      audioEl.play().catch(() => playCue(cueIndex));
      return;
    }

    // Fresh play starting on the CURRENT slide!
    const startIdx = findFirstCueForCurrentSlide();
    playCue(startIdx);
  }

  // Dock button bindings
  if (btnPlay) {
    btnPlay.addEventListener('click', togglePlayPause);
  }

  if (btnPrevCue) {
    btnPrevCue.addEventListener('click', async () => {
      await loadTourAssets();
      if (!tourData) return;
      const base = isPlaying || isPaused ? cueIndex : findFirstCueForCurrentSlide();
      playCue(Math.max(0, base - 1));
    });
  }

  if (btnNextCue) {
    btnNextCue.addEventListener('click', async () => {
      await loadTourAssets();
      if (!tourData) return;
      const base = isPlaying || isPaused ? cueIndex : findFirstCueForCurrentSlide();
      playCue(Math.min(tourData.cues.length - 1, base + 1));
    });
  }

  if (btnAutoPage) {
    btnAutoPage.addEventListener('click', () => {
      autoAdvance = !autoAdvance;
      btnAutoPage.classList.toggle('is-on', autoAdvance);
    });
  }

  if (btnSubtitles) {
    btnSubtitles.addEventListener('click', () => {
      showSubtitles = !showSubtitles;
      btnSubtitles.classList.toggle('is-on', showSubtitles);
      updateCaption(currentCaptionText);
    });
  }

  if (btnTourEnable) {
    btnTourEnable.addEventListener('click', () => {
      tourEnabled = !tourEnabled;
      if (!tourEnabled && (isPlaying || isPaused)) {
        stopPlayback(true);
      }
      updateTourDockAvailability();
    });
  }

  // Stop cleanly if the user manually turns the slide while playing
  window.addEventListener('deck:slidechange', () => {
    updateTourDockAvailability();
    if (isProgrammaticNav) return;
    if (isPlaying || isPaused) {
      stopPlayback(true);
    }
  });

  window.addEventListener('resize', () => {
    if (lastHighlightEl && spotEl.classList.contains('is-visible')) {
      highlightTarget(lastHighlightEl);
    }
  });

  window.addEventListener('keydown', (e) => {
    const tag = (document.activeElement?.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select' || document.activeElement?.isContentEditable) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const key = e.key.toLowerCase();
    const hasNotes = Boolean(document.getElementById('notesDrawer'));
    if (key === 'k' || key === 't' || (key === 'p' && !hasNotes)) {
      e.preventDefault();
      togglePlayPause();
    }
  });

  // Preload tour JSON & manifest silently on page load
  loadTourAssets();

  // Public Recording & Automation API for Playwright (record_interactive_tour.py)
  window.GuidedTour = {
    async init() {
      await loadTourAssets();
      return tourData;
    },
    getTourData() {
      return tourData;
    },
    hideGuides() {
      stopPlayback(true);
    },
    async runCueForRecording(idx, durationSec) {
      await loadTourAssets();
      playSessionId += 1;
      const mySession = playSessionId;
      clearRuntimeTimers();
      hideVisualGuides();
      cueIndex = idx;
      const cue = tourData.cues[idx];
      if (!cue) return 0;

      if (window.DeckEngine && typeof cue.slide === 'number') {
        const targetIdx = cue.slide - 1;
        if (window.DeckEngine.getCurrent() !== targetIdx) {
          isProgrammaticNav = true;
          window.DeckEngine.goTo(targetIdx);
          isProgrammaticNav = false;
        }
        syncStepCardsForCue(idx);
      }

      activeCaptionTimeline = buildCaptionTimeline(cue);
      setCaptionByProgress(0);
      const dur = Number(durationSec || cue.estimatedDuration || 8);
      const t0 = performance.now();
      scheduleActions(cue, dur, mySession);

      const capInt = setInterval(() => {
        if (mySession !== playSessionId) return;
        const ratio = Math.min(1, (performance.now() - t0) / Math.max(100, dur * 1000));
        setCaptionByProgress(ratio);
      }, 60);
      progressInterval = capInt;

      await new Promise((resolve) => {
        const t = setTimeout(resolve, Math.round(dur * 1000));
        scheduledTimers.push(t);
      });
      clearInterval(capInt);

      if (cue.waitForUser) {
        const wait = cue.waitForUser;
        highlightTarget(wait.selector);
        await new Promise((resolve) => {
          const t = setTimeout(resolve, Math.round(Number(wait.autoDemoDelay || 1.0) * 1000));
          scheduledTimers.push(t);
        });
        runAction({ type: 'moveAndClick', target: wait.selector }, mySession);
        await new Promise((resolve) => {
          const t = setTimeout(resolve, 1300);
          scheduledTimers.push(t);
        });
      }

      return Math.round(performance.now() - t0);
    },
  };
})();
