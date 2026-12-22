/* Lightweight controller for 16:9 Re-Shoot Presentation Decks */
(function () {
  const slides = Array.from(document.querySelectorAll('.rs-slide'));
  if (!slides.length) return;

  let idx = 0;
  const counterEl = document.getElementById('rsCounter');
  const prompterEl = document.getElementById('rsPrompter');
  const prompterTextEl = document.getElementById('rsPrompterText');
  const prompterTimeEl = document.getElementById('rsPrompterTime');
  const btnNotes = document.getElementById('btnToggleNotes');

  function show(nextIdx) {
    idx = Math.max(0, Math.min(slides.length - 1, nextIdx));
    slides.forEach((s, i) => s.classList.toggle('active', i === idx));
    if (counterEl) counterEl.textContent = `${idx + 1} / ${slides.length}`;
    const cur = slides[idx];
    if (prompterTextEl) {
      prompterTextEl.textContent = cur.getAttribute('data-notes') || '（本頁無額外講稿）';
    }
    if (prompterTimeEl) {
      prompterTimeEl.textContent = cur.getAttribute('data-time') || '';
    }
    history.replaceState(null, '', `#${idx + 1}`);
  }

  function toggleNotes() {
    if (!prompterEl) return;
    const on = prompterEl.classList.toggle('show');
    if (btnNotes) btnNotes.classList.toggle('on', on);
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }

  document.getElementById('btnPrev')?.addEventListener('click', () => show(idx - 1));
  document.getElementById('btnNext')?.addEventListener('click', () => show(idx + 1));
  btnNotes?.addEventListener('click', toggleNotes);
  document.getElementById('btnFullscreen')?.addEventListener('click', toggleFullscreen);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'PageDown') {
      e.preventDefault();
      show(idx + 1);
    } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
      e.preventDefault();
      show(idx - 1);
    } else if (e.key === 'n' || e.key === 'N') {
      toggleNotes();
    } else if (e.key === 'f' || e.key === 'F') {
      toggleFullscreen();
    }
  });

  const hashNum = parseInt(location.hash.replace('#', ''), 10);
  show(!isNaN(hashNum) && hashNum >= 1 ? hashNum - 1 : 0);
})();
