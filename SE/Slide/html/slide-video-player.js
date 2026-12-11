/**
 * SE In-Slide Video Player (Modal YouTube Embed)
 *
 * Automatically detects the current slide's section (e.g. 8.1..8.6) from
 * window.SE_VIDEO_MAP and injects a subtle play button into the Marp <header>
 * next to the language switcher. Supports optional per-slide start timestamps.
 */
(function () {
  'use strict';

  if (window.__SE_SLIDE_VIDEO_PLAYER_LOADED__) return;
  window.__SE_SLIDE_VIDEO_PLAYER_LOADED__ = true;

  function detectMeta() {
    var path = (window.location.pathname || '').split('/').pop() || '';
    var m = path.match(/slide(\d+)([et])/i);
    var chapter = m ? String(parseInt(m[1], 10)) : null;
    var isEn = m ? m[2].toLowerCase() === 'e' : !/[\u4e00-\u9fa5]/.test(document.title || '');
    return { chapter: chapter, isEn: isEn };
  }

  function formatSec(sec) {
    var s = Math.max(0, Math.floor(Number(sec) || 0));
    var mm = Math.floor(s / 60);
    var ss = s % 60;
    return mm + ':' + (ss < 10 ? '0' + ss : ss);
  }

  function injectStyles() {
    if (document.getElementById('svp-styles')) return;
    var style = document.createElement('style');
    style.id = 'svp-styles';
    style.textContent = [
      '.header-video-btn {',
      '  display: inline-flex;',
      '  align-items: center;',
      '  gap: 4px;',
      '  cursor: pointer;',
      '  padding: 2px 8px;',
      '  margin-right: 6px;',
      '  border-radius: 6px;',
      '  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif;',
      '  font-size: 12px;',
      '  font-weight: 700;',
      '  line-height: 1.4;',
      '  color: #be123c !important;',
      '  background: rgba(255, 241, 242, 0.92);',
      '  border: 1px solid #fecdd3;',
      '  vertical-align: middle;',
      '  transition: all 0.15s ease;',
      '}',
      '.header-video-btn:hover {',
      '  background: #e11d48 !important;',
      '  color: #ffffff !important;',
      '  border-color: #e11d48;',
      '  transform: translateY(-1px);',
      '}',
      '.header-video-btn .svp-play-icon {',
      '  font-size: 9px;',
      '  line-height: 1;',
      '}',
      '.header-audio-btn {',
      '  display: inline-flex;',
      '  align-items: center;',
      '  gap: 4px;',
      '  cursor: pointer;',
      '  padding: 2px 8px;',
      '  margin-right: 6px;',
      '  border-radius: 6px;',
      '  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif;',
      '  font-size: 12px;',
      '  font-weight: 700;',
      '  line-height: 1.4;',
      '  color: #047857 !important;',
      '  background: rgba(236, 253, 245, 0.94);',
      '  border: 1px solid #a7f3d0;',
      '  vertical-align: middle;',
      '  transition: all 0.15s ease;',
      '}',
      '.header-audio-btn:hover,',
      '.header-audio-btn.is-playing {',
      '  background: #059669 !important;',
      '  color: #ffffff !important;',
      '  border-color: #059669;',
      '  transform: translateY(-1px);',
      '}',
      '.header-audio-btn.is-cover-floating {',
      '  position: absolute;',
      '  top: 18px;',
      '  right: 40px;',
      '  margin-right: 0;',
      '  z-index: 1000;',
      '  padding: 4px 12px;',
      '  font-size: 13px;',
      '}',
      '.sap-dock {',
      '  position: fixed;',
      '  bottom: 18px;',
      '  left: 50%;',
      '  transform: translateX(-50%);',
      '  z-index: 2147483630;',
      '  display: none;',
      '  align-items: center;',
      '  gap: 10px;',
      '  padding: 7px 14px;',
      '  border-radius: 999px;',
      '  background: rgba(15, 23, 42, 0.92);',
      '  color: #f8fafc;',
      '  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.38), 0 0 0 1px rgba(255, 255, 255, 0.14);',
      '  backdrop-filter: blur(12px);',
      '  -webkit-backdrop-filter: blur(12px);',
      '  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang TC", "Microsoft JhengHei", sans-serif;',
      '  font-size: 12.5px;',
      '  max-width: 92vw;',
      '}',
      '.sap-dock.is-open { display: flex; }',
      '.sap-play-btn {',
      '  width: 28px;',
      '  height: 28px;',
      '  border: none;',
      '  border-radius: 50%;',
      '  background: #10b981;',
      '  color: #ffffff;',
      '  font-size: 12px;',
      '  font-weight: 700;',
      '  cursor: pointer;',
      '  display: inline-flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '  flex-shrink: 0;',
      '}',
      '.sap-play-btn:hover { background: #059669; }',
      '.sap-label {',
      '  font-weight: 600;',
      '  color: #e2e8f0;',
      '  white-space: nowrap;',
      '}',
      '.sap-range {',
      '  width: 130px;',
      '  accent-color: #10b981;',
      '  cursor: pointer;',
      '}',
      '.sap-time {',
      '  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;',
      '  font-size: 11.5px;',
      '  color: #94a3b8;',
      '  min-width: 72px;',
      '  text-align: center;',
      '}',
      '.sap-pill-btn {',
      '  border: 1px solid rgba(255, 255, 255, 0.2);',
      '  background: rgba(255, 255, 255, 0.08);',
      '  color: #e2e8f0;',
      '  border-radius: 999px;',
      '  padding: 3px 9px;',
      '  font-size: 11.5px;',
      '  font-weight: 600;',
      '  cursor: pointer;',
      '  white-space: nowrap;',
      '  transition: all 0.15s ease;',
      '}',
      '.sap-pill-btn:hover { background: rgba(255, 255, 255, 0.18); }',
      '.sap-pill-btn.is-active {',
      '  background: #059669;',
      '  border-color: #10b981;',
      '  color: #ffffff;',
      '}',
      '.sap-close-btn {',
      '  border: none;',
      '  background: transparent;',
      '  color: #94a3b8;',
      '  font-size: 16px;',
      '  line-height: 1;',
      '  cursor: pointer;',
      '  padding: 2px 4px;',
      '}',
      '.sap-close-btn:hover { color: #ffffff; }',
      '.sap-sub-box {',
      '  position: fixed;',
      '  bottom: 70px;',
      '  left: 50%;',
      '  transform: translateX(-50%);',
      '  z-index: 2147483629;',
      '  display: none;',
      '  max-width: min(860px, 90vw);',
      '  padding: 8px 18px;',
      '  border-radius: 12px;',
      '  background: rgba(15, 23, 42, 0.88);',
      '  color: #f8fafc;',
      '  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang TC", "Microsoft JhengHei", sans-serif;',
      '  font-size: 17px;',
      '  font-weight: 500;',
      '  line-height: 1.48;',
      '  letter-spacing: 0.02em;',
      '  text-align: center;',
      '  box-shadow: 0 8px 26px rgba(0, 0, 0, 0.36), 0 0 0 1px rgba(255, 255, 255, 0.14);',
      '  backdrop-filter: blur(10px);',
      '  -webkit-backdrop-filter: blur(10px);',
      '  pointer-events: none;',
      '}',
      '.sap-sub-box.is-open { display: block; }',
      '.svp-overlay {',
      '  position: fixed;',
      '  inset: 0;',
      '  z-index: 2147483640;',
      '  background: rgba(15, 23, 42, 0.78);',
      '  backdrop-filter: blur(6px);',
      '  -webkit-backdrop-filter: blur(6px);',
      '  display: none;',
      '  align-items: center;',
      '  justify-content: center;',
      '  padding: 20px;',
      '  box-sizing: border-box;',
      '}',
      '.svp-overlay.is-open {',
      '  display: flex;',
      '}',
      '.svp-modal {',
      '  width: min(960px, 94vw);',
      '  background: #0f172a;',
      '  color: #f8fafc;',
      '  border-radius: 14px;',
      '  overflow: hidden;',
      '  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.55), 0 0 0 1px rgba(255, 255, 255, 0.12);',
      '  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "PingFang TC", "Microsoft JhengHei", sans-serif;',
      '}',
      '.svp-header {',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: space-between;',
      '  gap: 12px;',
      '  padding: 12px 16px;',
      '  background: #1e293b;',
      '  border-bottom: 1px solid rgba(255, 255, 255, 0.08);',
      '}',
      '.svp-title-group {',
      '  display: flex;',
      '  align-items: center;',
      '  gap: 8px;',
      '  min-width: 0;',
      '}',
      '.svp-badge {',
      '  flex-shrink: 0;',
      '  background: #e11d48;',
      '  color: #ffffff;',
      '  font-size: 11px;',
      '  font-weight: 700;',
      '  padding: 2px 8px;',
      '  border-radius: 999px;',
      '  letter-spacing: 0.02em;',
      '}',
      '.svp-title {',
      '  font-size: 15px;',
      '  font-weight: 600;',
      '  color: #f8fafc;',
      '  white-space: nowrap;',
      '  overflow: hidden;',
      '  text-overflow: ellipsis;',
      '}',
      '.svp-dur {',
      '  flex-shrink: 0;',
      '  font-size: 12px;',
      '  color: #94a3b8;',
      '  background: rgba(255, 255, 255, 0.08);',
      '  padding: 2px 7px;',
      '  border-radius: 6px;',
      '}',
      '.svp-close {',
      '  flex-shrink: 0;',
      '  width: 30px;',
      '  height: 30px;',
      '  border: none;',
      '  border-radius: 8px;',
      '  background: rgba(255, 255, 255, 0.1);',
      '  color: #e2e8f0;',
      '  font-size: 18px;',
      '  line-height: 1;',
      '  cursor: pointer;',
      '  display: inline-flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '  transition: background 0.15s ease, color 0.15s ease;',
      '}',
      '.svp-close:hover {',
      '  background: #e11d48;',
      '  color: #ffffff;',
      '}',
      '.svp-frame-wrap {',
      '  position: relative;',
      '  width: 100%;',
      '  aspect-ratio: 16 / 9;',
      '  background: #000000;',
      '}',
      '.svp-frame-wrap iframe {',
      '  position: absolute;',
      '  inset: 0;',
      '  width: 100%;',
      '  height: 100%;',
      '  border: 0;',
      '}',
      '.svp-footer {',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: space-between;',
      '  gap: 12px;',
      '  padding: 10px 16px;',
      '  background: #0f172a;',
      '  font-size: 12px;',
      '  color: #94a3b8;',
      '}',
      '.svp-hint {',
      '  line-height: 1.4;',
      '}',
      '.svp-ext-link {',
      '  flex-shrink: 0;',
      '  color: #38bdf8;',
      '  text-decoration: none;',
      '  font-weight: 600;',
      '  padding: 4px 10px;',
      '  border-radius: 6px;',
      '  border: 1px solid rgba(56, 189, 248, 0.35);',
      '  transition: background 0.15s ease, color 0.15s ease;',
      '}',
      '.svp-ext-link:hover {',
      '  background: rgba(56, 189, 248, 0.16);',
      '  color: #7dd3fc;',
      '}',
      '@media print {',
      '  .header-video-btn, .header-audio-btn, .svp-overlay, .sap-dock, .sap-sub-box { display: none !important; }',
      '}'
    ].join('\n');
    document.head.appendChild(style);
  }

  var overlayEl = null;
  var iframeEl = null;
  var badgeEl = null;
  var titleEl = null;
  var durEl = null;
  var hintEl = null;
  var extLinkEl = null;
  var isModalOpen = false;

  function ensureModal(isEn) {
    if (!overlayEl) {
      overlayEl = document.createElement('div');
      overlayEl.className = 'svp-overlay';
      overlayEl.setAttribute('role', 'dialog');
      overlayEl.setAttribute('aria-modal', 'true');

      overlayEl.innerHTML = [
        '<div class="svp-modal">',
        '  <div class="svp-header">',
        '    <div class="svp-title-group">',
        '      <span class="svp-badge">VIDEO</span>',
        '      <span class="svp-title"></span>',
        '      <span class="svp-dur"></span>',
        '    </div>',
        '    <button type="button" class="svp-close" aria-label="Close">×</button>',
        '  </div>',
        '  <div class="svp-frame-wrap">',
        '    <iframe allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>',
        '  </div>',
        '  <div class="svp-footer">',
        '    <span class="svp-hint"></span>',
        '    <a class="svp-ext-link" target="_blank" rel="noopener noreferrer"></a>',
        '  </div>',
        '</div>'
      ].join('\n');

      badgeEl = overlayEl.querySelector('.svp-badge');
      titleEl = overlayEl.querySelector('.svp-title');
      durEl = overlayEl.querySelector('.svp-dur');
      iframeEl = overlayEl.querySelector('iframe');
      hintEl = overlayEl.querySelector('.svp-hint');
      extLinkEl = overlayEl.querySelector('.svp-ext-link');

      var modalBox = overlayEl.querySelector('.svp-modal');
      var closeBtn = overlayEl.querySelector('.svp-close');

      modalBox.addEventListener('click', function (e) {
        e.stopPropagation();
      });
      overlayEl.addEventListener('click', function () {
        closeModal();
      });
      closeBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        closeModal();
      });

      window.addEventListener('keydown', function (e) {
        if (!isModalOpen) return;
        if (e.key === 'Escape' || e.code === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          closeModal();
          return;
        }
        // Prevent Marp slide navigation or number quick-jump while watching
        if (
          e.key === 'ArrowLeft' ||
          e.key === 'ArrowRight' ||
          e.key === 'ArrowUp' ||
          e.key === 'ArrowDown' ||
          e.key === ' ' ||
          e.key === 'PageUp' ||
          e.key === 'PageDown' ||
          (e.key >= '0' && e.key <= '9')
        ) {
          e.stopPropagation();
        }
      }, true);
    }

    var parent = document.fullscreenElement || document.body;
    if (overlayEl.parentElement !== parent) {
      parent.appendChild(overlayEl);
    }

    extLinkEl.textContent = isEn ? 'Open on YouTube ↗' : '在 YouTube 開啟 ↗';
    return overlayEl;
  }

  function openModal(secKey, entry, slideTiming, isEn) {
    if (typeof window.__SE_PAUSE_SLIDE_AUDIO__ === 'function') {
      window.__SE_PAUSE_SLIDE_AUDIO__();
    }
    ensureModal(isEn);

    var title = isEn ? (entry.titleEn || secKey) : (entry.titleZh || entry.titleEn || secKey);
    var startSec = slideTiming && typeof slideTiming.start === 'number' ? Math.max(0, Math.floor(slideTiming.start)) : 0;
    var endSec = slideTiming && typeof slideTiming.end === 'number' ? Math.floor(slideTiming.end) : 0;

    badgeEl.textContent = startSec > 0 ? ('§' + secKey + ' · ' + formatSec(startSec)) : ('§' + secKey);
    titleEl.textContent = title;
    durEl.textContent = entry.dur || '';
    durEl.style.display = entry.dur ? '' : 'none';

    var embedParams = ['autoplay=1', 'rel=0', 'modestbranding=1'];
    if (startSec > 0) embedParams.push('start=' + startSec);
    if (endSec > startSec) embedParams.push('end=' + endSec);
    iframeEl.src = 'https://www.youtube.com/embed/' + encodeURIComponent(entry.yt) + '?' + embedParams.join('&');

    var ytUrl = 'https://youtu.be/' + encodeURIComponent(entry.yt) + (startSec > 0 ? ('?t=' + startSec) : '');
    extLinkEl.href = ytUrl;

    var isFileProto = window.location.protocol === 'file:';
    if (isFileProto) {
      hintEl.textContent = isEn
        ? 'Local file:// preview may restrict YouTube embeds — use "Open on YouTube ↗" (works inline on GitHub Pages).'
        : '本機 file:// 預覽若受 YouTube 內嵌限制，請點右側「在 YouTube 開啟 ↗」（發佈至 GitHub Pages 後即可直接內嵌播放）。';
    } else {
      hintEl.textContent = isEn
        ? 'Press Esc or click outside to return to the slide.'
        : '按 Esc 或點擊視窗外即可關閉並回到投影片。';
    }

    overlayEl.classList.add('is-open');
    isModalOpen = true;
  }

  function closeModal() {
    if (!overlayEl) return;
    overlayEl.classList.remove('is-open');
    if (iframeEl) iframeEl.src = '';
    isModalOpen = false;
  }

  function resolveSectionKey(header, chapterData) {
    var titleEl = header.querySelector('.header-nav-title');
    var rawText = (titleEl ? titleEl.textContent : header.textContent) || '';
    rawText = rawText.replace(/[▾▼◄◀►▶]/g, '').trim();

    var m = rawText.match(/\b(\d+\.\d+)\b/);
    if (m && chapterData.sections && chapterData.sections[m[1]]) {
      return m[1];
    }
    if (chapterData.summarySection && /(Summary|總結)/i.test(rawText)) {
      if (chapterData.sections && chapterData.sections[chapterData.summarySection]) {
        return chapterData.summarySection;
      }
    }
    return null;
  }

  function enhanceHeaders() {
    var map = window.SE_VIDEO_MAP;
    if (!map) return;

    var meta = detectMeta();
    if (!meta.chapter || !map[meta.chapter]) return;

    var chapterData = map[meta.chapter];
    injectStyles();

    var slideSections = document.querySelectorAll('section[id]');
    slideSections.forEach(function (sec) {
      var header = sec.querySelector('header');
      if (!header || header.querySelector('.header-video-btn')) return;

      var secKey = resolveSectionKey(header, chapterData);
      if (!secKey) return;

      var entry = chapterData.sections[secKey];
      if (!entry || !entry.yt) return;

      var slideTiming = (entry.slides && entry.slides[sec.id]) ? entry.slides[sec.id] : null;
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'header-video-btn';

      var label = meta.isEn ? 'Video' : '英文導讀';
      if (slideTiming && typeof slideTiming.start === 'number') {
        label += ' ' + formatSec(slideTiming.start);
      }
      btn.innerHTML = '<span class="svp-play-icon">▶</span><span>' + label + '</span>';

      var fullTitle = meta.isEn ? (entry.titleEn || secKey) : (entry.titleZh || entry.titleEn || secKey);
      btn.title = (meta.isEn ? 'Watch section video: ' : '觀看本節影片導讀：') + fullTitle + (entry.dur ? ' (' + entry.dur + ')' : '');

      btn.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        openModal(secKey, entry, slideTiming, meta.isEn);
      });

      var langBtn = header.querySelector('.header-lang-switch');
      if (langBtn) {
        header.insertBefore(btn, langBtn);
      } else {
        header.insertBefore(btn, header.firstChild);
      }
    });
  }

  // =========================================================================
  // In-Place Click-to-Zoom (replaces hover-to-zoom; click to zoom, click again / Esc / outside to restore)
  // =========================================================================
  var ZOOM_SELECTOR = [
    'div.split46 > div.right img:not(.emoji)',
    'div.split55 > div.left img:not(.emoji)',
    'div.split55 > div.right img:not(.emoji)',
    'div.split64 > div.right img:not(.emoji)',
    'div.split73 > div.right img:not(.emoji)',
    'div.content-figure img:not(.emoji)',
    '.card img:not(.emoji):not(.name-card)',
    '.card pre',
    '.card marp-pre',
    'div.split64 > div.left pre',
    'div.split64 > div.left marp-pre',
    'div.split73 > div.left pre',
    'div.split73 > div.left marp-pre'
  ].join(', ');

  var clickZoomGlobalsBound = false;

  function clearAllZoomed(exceptEl) {
    document.querySelectorAll('.is-inplace-zoomed').forEach(function (el) {
      if (el !== exceptEl) el.classList.remove('is-inplace-zoomed');
    });
  }

  function computeZoomScale(el) {
    var split = el.closest('div.split73, div.split64, div.split55, div.split46');
    var tag = el.tagName ? el.tagName.toLowerCase() : '';
    var isImg = tag === 'img';
    if (split && isImg) {
      var baseScale = split.classList.contains('split73') ? 1.52
        : split.classList.contains('split64') ? 1.38
        : split.classList.contains('split55') ? 1.34
        : 1.24;
      var h = el.offsetHeight || 360;
      var maxAllowed = Math.max(1.18, Math.min(baseScale, 640 / h));
      el.style.setProperty('--split-zoom-scale', maxAllowed.toFixed(2));
      return;
    }

    var sec = el.closest('section');
    if (!sec) return;
    var w = el.offsetWidth;
    var hh = el.offsetHeight;
    if (!w || !hh) return;
    var x = 0, y = 0, cur = el;
    while (cur && cur !== sec && sec.contains(cur)) {
      x += cur.offsetLeft;
      y += cur.offsetTop;
      cur = cur.offsetParent;
    }
    var secW = sec.offsetWidth || 1280;
    var secH = sec.offsetHeight || 720;
    var padSide = 36;
    var padTop = 30;
    var isLeftOrigin = !!el.closest(':is(.two-columns, .two-columns-64, .two-columns-73, .three-columns) > .card:first-child, div.split64 > div.left, div.split73 > div.left');
    var availW = isLeftOrigin ? (secW - padSide - x) : ((x + w) - padSide);
    var isCode = (tag === 'pre' || tag === 'marp-pre');
    var cy = y + hh / 2;
    var availH = isCode ? ((y + hh) - padTop) : (2 * Math.min(cy - padTop, (secH - 30) - cy));
    var cap = isCode ? 1.42 : 1.9;
    var maxS = Math.min(cap, availW / w, availH / hh, (secH - 60) / hh);
    if (maxS < 1.0) maxS = 1.0;
    el.style.setProperty('--zoom-scale', maxS.toFixed(3));
  }

  function initClickToZoom() {
    document.querySelectorAll(ZOOM_SELECTOR).forEach(function (el) {
      if (el.dataset.clickZoomBound === 'true') return;
      el.dataset.clickZoomBound = 'true';
      el.addEventListener('click', function (e) {
        e.stopPropagation();
        var willZoom = !el.classList.contains('is-inplace-zoomed');
        clearAllZoomed(el);
        if (willZoom) {
          computeZoomScale(el);
          el.classList.add('is-inplace-zoomed');
        } else {
          el.classList.remove('is-inplace-zoomed');
        }
      });
      document.addEventListener('fullscreenchange', function () {
        var parent = document.fullscreenElement || document.body;
        if (sapDock && sapDock.parentElement !== parent) parent.appendChild(sapDock);
        if (sapSubBox && sapSubBox.parentElement !== parent) parent.appendChild(sapSubBox);
      });
    });

    if (!clickZoomGlobalsBound) {
      clickZoomGlobalsBound = true;
      document.addEventListener('click', function () {
        clearAllZoomed(null);
      });
      window.addEventListener('hashchange', function () {
        clearAllZoomed(null);
      });
      window.addEventListener('keydown', function (e) {
        if (isModalOpen) return;
        if (e.key === 'Escape' || e.code === 'Escape') {
          var zoomed = document.querySelectorAll('.is-inplace-zoomed');
          if (zoomed.length > 0) {
            e.preventDefault();
            e.stopPropagation();
            clearAllZoomed(null);
          }
        }
      }, true);
    }
  }

  // =========================================================================
  // Per-Slide Audio Narration Player + Auto-Advance Guided Tour
  // =========================================================================
  var sapAudio = null;
  var sapDock = null;
  var sapPlayBtn = null;
  var sapLabelEl = null;
  var sapRangeEl = null;
  var sapTimeEl = null;
  var sapSpeedBtn = null;
  var sapAutoBtn = null;
  var sapCcBtn = null;
  var sapSubBox = null;
  var sapCurSlideId = null;
  var sapChapterData = null;
  var sapShowSubtitles = true;
  var sapAutoAdvance = true;
  var sapAutoTimer = null;
  var sapRates = [1.0, 1.25, 1.5];
  var sapRateIdx = 0;
  var sapHashBound = false;
  var sapAutoStartedFromQuery = false;

  function getActiveSlideId() {
    var h = (window.location.hash || '').replace(/^#/, '');
    if (h && /^\d+$/.test(h)) return h;
    var active = document.querySelector('section.bespoke-marp-active[id]');
    return active ? active.id : '1';
  }

  function updateAudioHeaderButtons() {
    var playing = sapAudio && !sapAudio.paused && !sapAudio.ended;
    document.querySelectorAll('.header-audio-btn').forEach(function (btn) {
      var sid = btn.dataset.slideId;
      var isThis = playing && sid === sapCurSlideId;
      btn.classList.toggle('is-playing', isThis);
      btn.innerHTML = isThis ? '<span>⏸ 暫停</span>' : '<span>🔊 中文語音</span>';
    });
  }

  function syncAudioFragments(slideId, curTime, duration, forceAll) {
    if (!slideId) return;
    var sec = document.getElementById(slideId);
    if (!sec) return;
    var frags = Array.prototype.slice.call(sec.querySelectorAll('[data-marpit-fragment]'));
    if (!frags.length) return;

    var n = frags.length;
    var revealCount = 1;
    if (forceAll) {
      revealCount = n;
    } else if (duration > 0 && n > 1) {
      var ratio = Math.max(0, Math.min(1, curTime / duration));
      // Reveal 1st fragment immediately; pace remaining fragments across first 85% of audio
      revealCount = Math.min(n, Math.floor((ratio / 0.85) * n) + 1);
    }

    for (var i = 0; i < revealCount; i++) {
      if (frags[i].getAttribute('data-bespoke-marp-fragment') !== 'active') {
        frags[i].setAttribute('data-bespoke-marp-fragment', 'active');
        frags[i].classList.add('bespoke-marp-active');
      }
    }
  }

  function findCueText(cues, curTime) {
    if (!cues || !cues.length) return '';
    for (var i = 0; i < cues.length; i++) {
      var c = cues[i];
      if (curTime >= c[0] && curTime <= c[1]) return c[2] || '';
    }
    return '';
  }

  function renderAudioSubtitle(slideId, curTime, forceHide) {
    if (!sapSubBox) return;
    if (forceHide || !sapShowSubtitles || !sapDock || !sapDock.classList.contains('is-open')) {
      sapSubBox.classList.remove('is-open');
      sapSubBox.textContent = '';
      return;
    }
    var entry = sapChapterData && sapChapterData.slides && slideId ? sapChapterData.slides[slideId] : null;
    var cues = entry && entry.cues;
    if (!cues || !cues.length) {
      sapSubBox.classList.remove('is-open');
      sapSubBox.textContent = '';
      return;
    }
    var txt = findCueText(cues, curTime);
    if (txt) {
      sapSubBox.textContent = txt;
      sapSubBox.classList.add('is-open');
    } else {
      sapSubBox.classList.remove('is-open');
      sapSubBox.textContent = '';
    }
  }

  function ensureAudioDock() {
    if (!sapAudio) {
      sapAudio = new Audio();
      sapAudio.preload = 'auto';
      sapAudio.addEventListener('timeupdate', function () {
        if (!sapRangeEl || !sapTimeEl) return;
        var cur = sapAudio.currentTime || 0;
        var dur = sapAudio.duration || 0;
        if (dur > 0) {
          sapRangeEl.max = String(Math.ceil(dur));
          sapRangeEl.value = String(Math.floor(cur));
          sapTimeEl.textContent = formatSec(cur) + ' / ' + formatSec(dur);
        }
        syncAudioFragments(sapCurSlideId, cur, dur, false);
        renderAudioSubtitle(sapCurSlideId, cur, false);
      });
      sapAudio.addEventListener('seeked', function () {
        var cur = sapAudio.currentTime || 0;
        syncAudioFragments(sapCurSlideId, cur, sapAudio.duration || 0, false);
        renderAudioSubtitle(sapCurSlideId, cur, false);
      });
      sapAudio.addEventListener('play', function () {
        if (sapPlayBtn) sapPlayBtn.textContent = '⏸';
        syncAudioFragments(sapCurSlideId, sapAudio.currentTime || 0, sapAudio.duration || 0, false);
        renderAudioSubtitle(sapCurSlideId, sapAudio.currentTime || 0, false);
        updateAudioHeaderButtons();
      });
      sapAudio.addEventListener('pause', function () {
        if (sapPlayBtn) sapPlayBtn.textContent = '▶';
        updateAudioHeaderButtons();
      });
      sapAudio.addEventListener('ended', function () {
        if (sapPlayBtn) sapPlayBtn.textContent = '▶';
        syncAudioFragments(sapCurSlideId, 1, 1, true);
        renderAudioSubtitle(sapCurSlideId, 0, true);
        updateAudioHeaderButtons();
        if (sapAutoAdvance && sapChapterData && sapCurSlideId) {
          var nextId = String(parseInt(sapCurSlideId, 10) + 1);
          if (sapChapterData.slides && sapChapterData.slides[nextId]) {
            if (sapAutoTimer) clearTimeout(sapAutoTimer);
            sapAutoTimer = setTimeout(function () {
              window.location.hash = '#' + nextId;
            }, 1000);
          }
        }
      });
      document.addEventListener('fullscreenchange', function () {
        var parent = document.fullscreenElement || document.body;
        if (sapDock && sapDock.parentElement !== parent) parent.appendChild(sapDock);
        if (sapSubBox && sapSubBox.parentElement !== parent) parent.appendChild(sapSubBox);
      });
    }

    if (!sapDock) {
      sapDock = document.createElement('div');
      sapDock.className = 'sap-dock';
      sapDock.innerHTML = [
        '<button type="button" class="sap-play-btn" title="播放 / 暫停">▶</button>',
        '<span class="sap-label">語音導讀</span>',
        '<input type="range" class="sap-range" min="0" max="100" value="0" />',
        '<span class="sap-time">0:00 / 0:00</span>',
        '<button type="button" class="sap-pill-btn sap-speed-btn" title="切換語速">1.0x</button>',
        '<button type="button" class="sap-pill-btn sap-cc-btn is-active" title="開啟 / 關閉同步字幕">CC 字幕</button>',
        '<button type="button" class="sap-pill-btn sap-auto-btn is-active" title="唸完本頁自動翻頁續播">↪ 自動翻頁</button>',
        '<button type="button" class="sap-close-btn" title="關閉語音列">×</button>'
      ].join('');

      sapDock.addEventListener('click', function (e) { e.stopPropagation(); });
      sapPlayBtn = sapDock.querySelector('.sap-play-btn');
      sapLabelEl = sapDock.querySelector('.sap-label');
      sapRangeEl = sapDock.querySelector('.sap-range');
      sapTimeEl = sapDock.querySelector('.sap-time');
      sapSpeedBtn = sapDock.querySelector('.sap-speed-btn');
      sapCcBtn = sapDock.querySelector('.sap-cc-btn');
      sapAutoBtn = sapDock.querySelector('.sap-auto-btn');
      var closeBtn = sapDock.querySelector('.sap-close-btn');

      sapPlayBtn.addEventListener('click', function () {
        if (!sapAudio.src) {
          playSlideAudio(getActiveSlideId());
          return;
        }
        if (sapAudio.paused) {
          sapAudio.play().catch(function () {});
        } else {
          sapAudio.pause();
        }
      });

      sapRangeEl.addEventListener('input', function () {
        if (sapAudio && sapAudio.duration) {
          sapAudio.currentTime = Number(sapRangeEl.value) || 0;
          renderAudioSubtitle(sapCurSlideId, sapAudio.currentTime || 0, false);
        }
      });

      sapSpeedBtn.addEventListener('click', function () {
        sapRateIdx = (sapRateIdx + 1) % sapRates.length;
        var r = sapRates[sapRateIdx];
        sapAudio.playbackRate = r;
        sapSpeedBtn.textContent = r.toFixed(r === 1.25 ? 2 : 1) + 'x';
      });

      sapCcBtn.addEventListener('click', function () {
        sapShowSubtitles = !sapShowSubtitles;
        sapCcBtn.classList.toggle('is-active', sapShowSubtitles);
        renderAudioSubtitle(sapCurSlideId, sapAudio ? (sapAudio.currentTime || 0) : 0, false);
      });

      sapAutoBtn.addEventListener('click', function () {
        sapAutoAdvance = !sapAutoAdvance;
        sapAutoBtn.classList.toggle('is-active', sapAutoAdvance);
      });

      closeBtn.addEventListener('click', function () {
        if (sapAutoTimer) clearTimeout(sapAutoTimer);
        sapAudio.pause();
        sapDock.classList.remove('is-open');
        renderAudioSubtitle(sapCurSlideId, 0, true);
        updateAudioHeaderButtons();
      });
    }

    if (!sapSubBox) {
      sapSubBox = document.createElement('div');
      sapSubBox.className = 'sap-sub-box';
    }

    var parent = document.fullscreenElement || document.body;
    if (sapDock.parentElement !== parent) {
      parent.appendChild(sapDock);
    }
    if (sapSubBox.parentElement !== parent) {
      parent.appendChild(sapSubBox);
    }
  }

  function playSlideAudio(slideId) {
    if (!sapChapterData || !sapChapterData.slides || !sapChapterData.slides[slideId]) return;
    ensureAudioDock();
    if (sapAutoTimer) clearTimeout(sapAutoTimer);

    var entry = sapChapterData.slides[slideId];
    var src = sapChapterData.basePath + entry.file;

    if (sapCurSlideId === slideId && sapAudio.src && sapAudio.src.indexOf(entry.file) !== -1) {
      sapDock.classList.add('is-open');
      if (sapAudio.paused) {
        sapAudio.play().catch(function () {});
      } else {
        sapAudio.pause();
      }
      renderAudioSubtitle(slideId, sapAudio.currentTime || 0, false);
      return;
    }

    sapCurSlideId = slideId;
    sapAudio.pause();
    sapAudio.src = src;
    sapAudio.playbackRate = sapRates[sapRateIdx];
    sapLabelEl.textContent = '第 ' + slideId + ' 頁';
    sapRangeEl.value = '0';
    sapTimeEl.textContent = '0:00 / ' + formatSec(entry.dur || 0);
    sapDock.classList.add('is-open');
    renderAudioSubtitle(slideId, 0, false);
    sapAudio.play().catch(function () {});
    updateAudioHeaderButtons();
  }

  window.__SE_PAUSE_SLIDE_AUDIO__ = function () {
    if (sapAutoTimer) clearTimeout(sapAutoTimer);
    if (sapAudio && !sapAudio.paused) sapAudio.pause();
    renderAudioSubtitle(sapCurSlideId, 0, true);
  };

  function initSlideAudioPlayer() {
    var amap = window.SE_AUDIO_MAP;
    if (!amap) return;
    var meta = detectMeta();
    if (meta.isEn || !meta.chapter || !amap[meta.chapter]) return;

    sapChapterData = amap[meta.chapter];
    injectStyles();

    document.querySelectorAll('section[id]').forEach(function (sec) {
      var sid = sec.id;
      if (!sapChapterData.slides || !sapChapterData.slides[sid]) return;
      if (sec.querySelector('.header-audio-btn')) return;

      var entry = sapChapterData.slides[sid];
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'header-audio-btn';
      btn.dataset.slideId = sid;
      btn.innerHTML = '<span>🔊 中文語音</span>';
      btn.title = '播放第 ' + sid + ' 頁中文語音導讀（約 ' + Math.round(entry.dur || 0) + ' 秒）';

      btn.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        playSlideAudio(sid);
      });

      var header = sec.querySelector('header');
      if (header) {
        var anchor = header.querySelector('.header-video-btn') || header.querySelector('.header-lang-switch') || header.firstChild;
        header.insertBefore(btn, anchor);
      } else if (sid === '1') {
        btn.classList.add('is-cover-floating');
        btn.innerHTML = '<span>🔊 中文語音導讀</span>';
        sec.appendChild(btn);
      }
    });

    if (!sapHashBound) {
      sapHashBound = true;
      window.addEventListener('hashchange', function () {
        if (sapAutoTimer) clearTimeout(sapAutoTimer);
        if (!sapDock || !sapDock.classList.contains('is-open')) return;
        var newId = getActiveSlideId();
        if (sapAutoAdvance && sapChapterData && sapChapterData.slides && sapChapterData.slides[newId]) {
          playSlideAudio(newId);
        } else if (sapAudio) {
          sapAudio.pause();
          sapCurSlideId = null;
          renderAudioSubtitle(null, 0, true);
          updateAudioHeaderButtons();
        }
      });
      document.addEventListener('fullscreenchange', function () {
        var parent = document.fullscreenElement || document.body;
        if (sapDock && sapDock.parentElement !== parent) parent.appendChild(sapDock);
        if (sapSubBox && sapSubBox.parentElement !== parent) parent.appendChild(sapSubBox);
      });
    }

    if (!sapAutoStartedFromQuery && /(?:^|[?&])audio=1(?:&|$)/.test(window.location.search || '')) {
      var initId = getActiveSlideId();
      if (sapChapterData.slides && sapChapterData.slides[initId]) {
        sapAutoStartedFromQuery = true;
        playSlideAudio(initId);
      }
    }
  }

  function init() {
    enhanceHeaders();
    initSlideAudioPlayer();
    initClickToZoom();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      setTimeout(init, 60);
    });
  } else {
    setTimeout(init, 60);
  }
  setTimeout(init, 550);
})();
