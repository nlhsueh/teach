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
      '  .header-video-btn, .svp-overlay { display: none !important; }',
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

      var label = meta.isEn ? 'Video' : '導讀';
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

  function init() {
    enhanceHeaders();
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
