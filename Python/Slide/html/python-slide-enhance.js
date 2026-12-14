/**
 * Python Slides Interactive Enhancer
 * - Header Section Dropdown Navigation + Slide 2 Outline auto-linking
 * - Number Quick Jump (digits + Enter)
 * - In-Place Click-to-Zoom (click to zoom, click again / Esc / outside / hashchange to restore)
 */
(function () {
  'use strict';
  if (window.__PYTHON_SLIDE_ENHANCED__) return;
  window.__PYTHON_SLIDE_ENHANCED__ = true;

  function initHeaderDropdown() {
    var slideSections = Array.prototype.slice.call(document.querySelectorAll('section[id]'));
    if (!slideSections.length) return;

    var sections = [];
    var seen = {};
    slideSections.forEach(function (sec) {
      var header = sec.querySelector('header');
      var title = '';
      if (header) {
        title = (header.textContent || '').replace(/[◄◀►▶▾]/g, '').trim();
      }
      if (!title) {
        var h1 = sec.querySelector('h1');
        if (h1) title = (h1.textContent || '').trim();
      }
      if (title && !seen[title]) {
        seen[title] = true;
        sections.push({ id: sec.id, title: title });
      }
    });

    function createDropdown(currentTitle) {
      var wrapper = document.createElement('span');
      wrapper.className = 'header-nav-wrapper';

      var titleSpan = document.createElement('span');
      titleSpan.className = 'header-nav-title';
      titleSpan.title = '點擊切換章節';
      titleSpan.innerHTML = currentTitle + '<span class="nav-caret"> ▾</span>';

      titleSpan.addEventListener('click', function (e) {
        e.stopPropagation();
        var wasOpen = wrapper.classList.contains('is-open');
        document.querySelectorAll('.header-nav-wrapper.is-open').forEach(function (w) { w.classList.remove('is-open'); });
        if (!wasOpen) wrapper.classList.add('is-open');
      });

      var dropdown = document.createElement('div');
      dropdown.className = 'nav-dropdown';
      dropdown.addEventListener('click', function (e) { e.stopPropagation(); });

      var dh = document.createElement('div');
      dh.className = 'nav-dropdown-header';
      dh.textContent = '📑 章節導覽 (Sections)';
      dropdown.appendChild(dh);

      var grid = document.createElement('div');
      grid.className = 'nav-dropdown-grid';

      sections.forEach(function (s) {
        var item = document.createElement('a');
        item.className = 'nav-dropdown-item' + (s.title === currentTitle ? ' active' : '');
        item.href = '#' + s.id;
        item.innerHTML = '<span class="badge">#' + String(s.id).padStart(2, '0') + '</span><span>' + s.title + '</span>';
        item.addEventListener('click', function (e) {
          e.preventDefault();
          wrapper.classList.remove('is-open');
          window.location.hash = '#' + s.id;
        });
        grid.appendChild(item);
      });

      dropdown.appendChild(grid);
      wrapper.appendChild(titleSpan);
      wrapper.appendChild(dropdown);
      return wrapper;
    }

    document.addEventListener('click', function (e) {
      if (!e.target.closest('.header-nav-wrapper')) {
        document.querySelectorAll('.header-nav-wrapper.is-open').forEach(function (w) { w.classList.remove('is-open'); });
      }
    });

    slideSections.forEach(function (sec) {
      var header = sec.querySelector('header');
      if (!header || header.dataset.navEnhanced === 'true') return;
      var title = (header.textContent || '').replace(/[◄◀►▶▾]/g, '').trim();
      if (!title) return;
      header.dataset.navEnhanced = 'true';
      header.innerHTML = '';
      header.appendChild(createDropdown(title));
    });

    // Auto-link Slide 2 Outline items by section number (e.g. 1.1, 1.2)
    var secByNum = {};
    slideSections.forEach(function (sec) {
      var h = sec.querySelector('h1, h2');
      if (h) {
        var m = (h.textContent || '').trim().match(/^(\d+\.\d+)\b/);
        if (m && !secByNum[m[1]]) secByNum[m[1]] = sec.id;
      }
    });
    sections.forEach(function (s) {
      var m = s.title.match(/(\d+\.\d+)\b/);
      if (m && !secByNum[m[1]]) secByNum[m[1]] = s.id;
    });
    var outlineSlide = document.querySelector('section.outline-slide, section.outline, section[id="2"]');
    if (outlineSlide) {
      outlineSlide.querySelectorAll('li').forEach(function (li) {
        var existing = li.querySelector(':scope > a, :scope > strong > a, :scope > b > a');
        if (existing) {
          var m = existing.textContent.trim().match(/(\d+\.\d+)\b/);
          if (m && secByNum[m[1]]) existing.setAttribute('href', '#' + secByNum[m[1]]);
          return;
        }
        var bold = li.querySelector(':scope > strong, :scope > b');
        if (bold) {
          var m2 = bold.textContent.trim().match(/(\d+\.\d+)\b/);
          if (m2 && secByNum[m2[1]]) {
            var a = document.createElement('a');
            a.setAttribute('href', '#' + secByNum[m2[1]]);
            bold.parentNode.insertBefore(a, bold);
            a.appendChild(bold);
          }
        }
      });
    }
  }

  function initNumberQuickJump() {
    var buf = '';
    var timer = null;
    var hud = null;

    function getHud() {
      if (!hud) {
        hud = document.createElement('div');
        hud.style.cssText = 'position:fixed;bottom:34px;left:50%;transform:translateX(-50%);background:rgba(15,23,42,0.94);color:#fff;padding:8px 18px;border-radius:28px;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;font-size:14px;font-weight:500;box-shadow:0 12px 32px rgba(0,0,0,0.35);z-index:999999;display:none;align-items:center;gap:8px;pointer-events:none;';
      }
      var parent = document.fullscreenElement || document.body;
      if (hud.parentElement !== parent) parent.appendChild(hud);
      return hud;
    }

    function clearBuf() {
      buf = '';
      if (timer) { clearTimeout(timer); timer = null; }
      if (hud) hud.style.display = 'none';
    }

    function showHud() {
      var el = getHud();
      var total = document.querySelectorAll('section[id]').length || 1;
      el.innerHTML = '<span>🧭 跳至頁碼：</span><strong style="color:#38bdf8;font-size:19px;">' + buf + '</strong><span style="opacity:0.6;">/ ' + total + '</span><span style="background:rgba(255,255,255,0.18);padding:2px 7px;border-radius:6px;font-size:11px;">Enter ↵</span>';
      el.style.display = 'flex';
      if (timer) clearTimeout(timer);
      timer = setTimeout(clearBuf, 2800);
    }

    window.addEventListener('keydown', function (e) {
      var a = document.activeElement;
      if (a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA' || a.isContentEditable)) return;
      if (e.ctrlKey || e.altKey || e.metaKey) return;
      if (e.key >= '0' && e.key <= '9') {
        buf = (buf + e.key).slice(-4);
        showHud();
        return;
      }
      if (e.key === 'Backspace' && buf.length > 0) {
        e.preventDefault(); e.stopPropagation();
        buf = buf.slice(0, -1);
        buf ? showHud() : clearBuf();
        return;
      }
      if (e.key === 'Escape' && buf.length > 0) {
        e.preventDefault(); e.stopPropagation();
        clearBuf();
        return;
      }
      if (e.key === 'Enter' && buf.length > 0) {
        e.preventDefault(); e.stopPropagation();
        var total = document.querySelectorAll('section[id]').length || 1;
        var target = Math.max(1, Math.min(parseInt(buf, 10) || 1, total));
        clearBuf();
        window.location.hash = '#' + target;
      }
    }, true);
  }

  function initClickToZoom() {
    var selector = [
      'div.split64 > div.right img:not(.emoji)',
      'div.split46 > div.right img:not(.emoji)',
      'div.split55 > div.left img:not(.emoji)',
      'div.split55 > div.right img:not(.emoji)',
      'div.split73 > div.right img:not(.emoji)',
      '.card img:not(.emoji):not(.name-card)',
      '.card pre',
      '.card marp-pre',
      'div.split64 > div.left pre',
      'div.split64 > div.left marp-pre',
      'div.split73 > div.left pre',
      'div.split73 > div.left marp-pre'
    ].join(', ');

    function clearAll(exceptEl) {
      document.querySelectorAll('.is-inplace-zoomed').forEach(function (el) {
        if (el !== exceptEl) el.classList.remove('is-inplace-zoomed');
      });
    }

    function calcScale(el) {
      var split = el.closest('div.split73, div.split64, div.split55, div.split46');
      var isImg = el.tagName && el.tagName.toLowerCase() === 'img';
      if (split && isImg) {
        var base = split.classList.contains('split73') ? 1.52 : split.classList.contains('split64') ? 1.38 : 1.32;
        var h = el.offsetHeight || 360;
        var s = Math.max(1.18, Math.min(base, 640 / h));
        el.style.setProperty('--split-zoom-scale', s.toFixed(2));
        return;
      }
      var sec = el.closest('section');
      if (!sec) return;
      var w = el.offsetWidth || 400, hh = el.offsetHeight || 240;
      var maxS = Math.min(1.42, (sec.offsetHeight - 80) / hh, (sec.offsetWidth - 80) / w);
      el.style.setProperty('--zoom-scale', Math.max(1.0, maxS).toFixed(3));
    }

    document.querySelectorAll(selector).forEach(function (el) {
      if (el.dataset.clickZoomBound === 'true') return;
      el.dataset.clickZoomBound = 'true';
      el.addEventListener('click', function (e) {
        e.stopPropagation();
        var willZoom = !el.classList.contains('is-inplace-zoomed');
        clearAll(el);
        if (willZoom) {
          calcScale(el);
          el.classList.add('is-inplace-zoomed');
        } else {
          el.classList.remove('is-inplace-zoomed');
        }
      });
    });

    document.addEventListener('click', function () { clearAll(null); });
    window.addEventListener('hashchange', function () { clearAll(null); });
    window.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && document.querySelector('.is-inplace-zoomed')) {
        e.preventDefault(); e.stopPropagation();
        clearAll(null);
      }
    }, true);
  }

  function initInteractiveQuizzes() {
    document.querySelectorAll('section.quiz-slide').forEach(function (sec) {
      if (sec.dataset.quizEnhanced === 'true') return;
      sec.dataset.quizEnhanced = 'true';

      var details = sec.querySelector('details');
      var answerLetter = null;
      var optionReasons = {};
      if (details) {
        var dtText = details.textContent || '';
        var m = dtText.match(/(?:正確答案|答案)\s*[：:]\s*([A-D])/i);
        if (m) answerLetter = m[1].toUpperCase();
        // Parse per-option explanations inside <details> list items (e.g. "A 解析：..." or "A：...")
        details.querySelectorAll('li').forEach(function (dli) {
          var t = (dli.textContent || '').trim();
          var rm = t.match(/^([A-D])\s*(?:解析|說明|選項)?\s*[：:]\s*(.+)$/i);
          if (rm) optionReasons[rm[1].toUpperCase()] = rm[2].trim();
        });
      }

      var list = sec.querySelector(':scope > ul');
      if (!list) return;
      var items = Array.prototype.slice.call(list.querySelectorAll(':scope > li'));
      if (!items.length || !answerLetter) return;

      var feedback = document.createElement('div');
      feedback.className = 'quiz-feedback-bar';
      list.parentElement.insertBefore(feedback, list.nextSibling);

      items.forEach(function (li) {
        var txt = (li.textContent || '').trim();
        var lm = txt.match(/^([A-D])\s*[\.\)）、]/i);
        var letter = lm ? lm[1].toUpperCase() : '';
        li.addEventListener('click', function (e) {
          e.stopPropagation();
          feedback.classList.remove('is-wrong', 'is-correct');
          if (letter === answerLetter) {
            items.forEach(function (o) { o.classList.remove('quiz-correct', 'quiz-wrong'); });
            li.classList.add('quiz-correct');
            feedback.classList.add('is-correct');
            var okReason = optionReasons[letter] ? (' ' + optionReasons[letter]) : '';
            feedback.textContent = '✅ 答對了！' + okReason;
            if (details) details.open = true;
          } else {
            // Reset any prior correct highlight / open details; explain only why THIS option is wrong
            items.forEach(function (o) { o.classList.remove('quiz-correct', 'quiz-wrong'); });
            if (details) details.open = false;
            li.classList.add('quiz-wrong');
            feedback.classList.add('is-wrong');
            var whyWrong = optionReasons[letter] || '這個選項的觀念有誤，請再仔細回想一下相關原理。';
            feedback.textContent = '❌ 選項 ' + letter + ' 不太對：' + whyWrong + '（請再試試其他選項！）';
          }
        });
      });
    });
  }

  function init() {
    initHeaderDropdown();
    initNumberQuickJump();
    initClickToZoom();
    initInteractiveQuizzes();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
  setTimeout(init, 350);
})();
