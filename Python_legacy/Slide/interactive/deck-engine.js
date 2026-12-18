/* ==========================================================================
   Python Interactive Deck Engine — Navigation, Overview, Notes & Shortcuts
   ========================================================================== */
(function () {
  const slides = Array.from(document.querySelectorAll('.slide'));
  const stage = document.getElementById('deckStage');
  const progressFill = document.getElementById('progressFill');
  const dockCounter = document.getElementById('dockCounter');
  const btnPrev = document.getElementById('btnPrev');
  const btnNext = document.getElementById('btnNext');
  const btnNotes = document.getElementById('btnNotes');
  const btnOverview = document.getElementById('btnOverview');
  const btnFullscreen = document.getElementById('btnFullscreen');
  const btnDeckHelp = document.getElementById('btnDeckHelp');
  const btnDeckHelpClose = document.getElementById('btnDeckHelpClose');
  const deckHelpPopover = document.getElementById('deckHelpPopover');
  const notesDrawer = document.getElementById('notesDrawer');
  const notesBody = document.getElementById('notesBody');
  const notesClose = document.getElementById('notesClose');
  const overviewModal = document.getElementById('overviewModal');
  const overviewGrid = document.getElementById('overviewGrid');
  const overviewClose = document.getElementById('overviewClose');
  const secNav = document.getElementById('secNav');
  const secNavBtn = document.getElementById('secNavBtn');
  const secNavLabel = document.getElementById('secNavLabel');
  const secDropdown = document.getElementById('secDropdown');

  let current = 0;
  let numBuf = '';
  let numTimer = null;

  // Progressive one-card-at-a-time reveal on core concept slides (.slide.has-step-cards)
  function getStepCards(slideEl) {
    if (!slideEl || !slideEl.classList.contains('has-step-cards')) return [];
    return Array.from(slideEl.querySelectorAll('.slide-body > .grid-2 > .card, .slide-body > .grid-3 > .card'));
  }

  function resetStepCards(slideEl, revealCount = 0) {
    const cards = getStepCards(slideEl);
    if (!cards.length) return;
    cards.forEach((c, idx) => {
      const hidden = idx >= revealCount;
      c.classList.toggle('is-step-hidden', hidden);
      c.classList.toggle('is-step-shown', !hidden);
    });
  }

  function revealNextStepCard() {
    const active = slides[current];
    const cards = getStepCards(active);
    const nextHidden = cards.find((c) => c.classList.contains('is-step-hidden'));
    if (nextHidden) {
      nextHidden.classList.remove('is-step-hidden');
      nextHidden.classList.add('is-step-shown');
      return true;
    }
    return false;
  }

  function hideLastStepCard() {
    const active = slides[current];
    const cards = getStepCards(active);
    for (let i = cards.length - 1; i >= 0; i--) {
      if (!cards[i].classList.contains('is-step-hidden')) {
        cards[i].classList.add('is-step-hidden');
        cards[i].classList.remove('is-step-shown');
        return true;
      }
    }
    return false;
  }

  function stepForward() {
    if (revealNextStepCard()) return;
    goTo(current + 1);
  }

  function stepBackward() {
    if (hideLastStepCard()) return;
    goTo(current - 1);
  }

  function buildMenus() {
    const sections = [];
    const seen = new Set();
    slides.forEach((sl, idx) => {
      const sec = sl.dataset.section || '課程導覽';
      if (!seen.has(sec)) {
        seen.add(sec);
        sections.push({ sec, idx });
      }
    });

    secDropdown.replaceChildren();
    sections.forEach(({ sec, idx }) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sec-drop-item';
      btn.dataset.targetIdx = String(idx);
      const numSpan = document.createElement('span');
      numSpan.className = 'sec-drop-num';
      numSpan.textContent = '#' + String(idx + 1).padStart(2, '0');
      const txtSpan = document.createElement('span');
      txtSpan.textContent = sec;
      btn.append(numSpan, txtSpan);
      btn.addEventListener('click', () => {
        goTo(idx);
        secNav.classList.remove('is-open');
      });
      secDropdown.appendChild(btn);
    });

    if (overviewGrid) {
      overviewGrid.replaceChildren();
      slides.forEach((sl, idx) => {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'overview-card';
        card.dataset.idx = String(idx);
        const num = document.createElement('div');
        num.className = 'overview-num';
        num.textContent = `Slide ${String(idx + 1).padStart(2, '0')} · ${sl.dataset.section || ''}`;
        const title = document.createElement('div');
        title.className = 'overview-title';
        title.textContent = sl.dataset.title || `第 ${idx + 1} 頁`;
        card.append(num, title);
        card.addEventListener('click', () => {
          goTo(idx);
          if (overviewModal) overviewModal.classList.remove('is-open');
        });
        overviewGrid.appendChild(card);
      });
    }
  }

  function goTo(idx, updateHash = true) {
    const target = Math.max(0, Math.min(slides.length - 1, idx));
    current = target;
    slides.forEach((sl, i) => sl.classList.toggle('is-active', i === current));

    const active = slides[current];
    // Reset progressive concept cards so intro shows first, then click/step reveals Left -> Right card
    resetStepCards(active, 0);
    stage.classList.toggle('on-dark', active.classList.contains('is-lead'));
    dockCounter.textContent = `${current + 1} / ${slides.length}`;
    progressFill.style.width = `${((current + 1) / slides.length) * 100}%`;

    const curSec = active.dataset.section || '課程導覽';
    secNavLabel.textContent = curSec;
    secDropdown.querySelectorAll('.sec-drop-item').forEach((item) => {
      item.classList.toggle('is-current', item.textContent.includes(curSec));
    });
    if (overviewGrid) {
      overviewGrid.querySelectorAll('.overview-card').forEach((c) => {
        c.classList.toggle('is-current', Number(c.dataset.idx) === current);
      });
    }

    if (notesBody) {
      const noteEl = active.querySelector('.slide-note');
      notesBody.textContent = noteEl
        ? noteEl.textContent.trim()
        : '本頁無額外講者筆記。';
    }

    if (updateHash) {
      history.replaceState(null, '', `#${current + 1}`);
    }
    window.dispatchEvent(new CustomEvent('deck:slidechange', { detail: { index: current, slide: active } }));
  }

  function parseHash() {
    const m = window.location.hash.match(/^#(\d+)$/);
    if (m) {
      const p = parseInt(m[1], 10) - 1;
      if (!Number.isNaN(p) && p >= 0 && p < slides.length) return p;
    }
    return 0;
  }

  // Clickable in-slide jump links ([data-jump="N"]) & slide-click progressive card reveal
  document.addEventListener('click', (e) => {
    const jumper = e.target.closest('[data-jump]');
    if (jumper) {
      e.preventDefault();
      const targetPage = parseInt(jumper.dataset.jump, 10) - 1;
      if (!Number.isNaN(targetPage)) goTo(targetPage);
      return;
    }
    if (!e.target.closest('#secNav')) {
      secNav.classList.remove('is-open');
    }
    if (deckHelpPopover && !deckHelpPopover.hidden && !e.target.closest('#deckHelpPopover, #btnDeckHelp')) {
      deckHelpPopover.hidden = true;
      if (btnDeckHelp) {
        btnDeckHelp.classList.remove('is-active');
        btnDeckHelp.setAttribute('aria-expanded', 'false');
      }
    }
    // Click anywhere on a progressive concept slide (outside controls/links/selection) to reveal next card
    const activeStepSlide = e.target.closest('.slide.is-active.has-step-cards');
    if (
      activeStepSlide &&
      !e.target.closest('a, button, input, select, textarea, label, pre, code, #secNav, #deckDock') &&
      !window.getSelection()?.toString()
    ) {
      if (revealNextStepCard()) {
        e.preventDefault();
      }
    }
  });

  secNavBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    secNav.classList.toggle('is-open');
  });

  btnPrev.addEventListener('click', () => stepBackward());
  btnNext.addEventListener('click', () => stepForward());

  if (btnNotes && notesDrawer) {
    btnNotes.addEventListener('click', () => {
      const open = notesDrawer.classList.toggle('is-open');
      btnNotes.classList.toggle('is-active', open);
    });
  }
  if (notesClose && notesDrawer) {
    notesClose.addEventListener('click', () => {
      notesDrawer.classList.remove('is-open');
      if (btnNotes) btnNotes.classList.remove('is-active');
    });
  }

  if (btnOverview && overviewModal) {
    btnOverview.addEventListener('click', () => overviewModal.classList.toggle('is-open'));
  }
  if (overviewClose && overviewModal) {
    overviewClose.addEventListener('click', () => overviewModal.classList.remove('is-open'));
  }

  function toggleHelpPopover(forceState) {
    if (!deckHelpPopover) return;
    const willOpen = typeof forceState === 'boolean' ? forceState : deckHelpPopover.hidden;
    deckHelpPopover.hidden = !willOpen;
    if (btnDeckHelp) {
      btnDeckHelp.classList.toggle('is-active', willOpen);
      btnDeckHelp.setAttribute('aria-expanded', String(willOpen));
    }
  }

  if (btnDeckHelp) {
    btnDeckHelp.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleHelpPopover();
    });
  }
  if (btnDeckHelpClose) {
    btnDeckHelpClose.addEventListener('click', () => toggleHelpPopover(false));
  }

  btnFullscreen.addEventListener('click', () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  });

  window.addEventListener('keydown', (e) => {
    const tag = (document.activeElement?.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select' || document.activeElement?.isContentEditable) {
      return;
    }
    if (tag === 'button' && e.key === ' ') {
      return;
    }
    if (e.metaKey || e.ctrlKey || e.altKey) return;

    if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') {
      e.preventDefault();
      stepForward();
    } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
      e.preventDefault();
      stepBackward();
    } else if (e.key === 'Home') {
      e.preventDefault();
      goTo(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      goTo(slides.length - 1);
    } else if ((e.key === 'g' || e.key === 'G') && overviewModal) {
      overviewModal.classList.toggle('is-open');
    } else if ((e.key === 'p' || e.key === 'P') && notesDrawer) {
      const open = notesDrawer.classList.toggle('is-open');
      if (btnNotes) btnNotes.classList.toggle('is-active', open);
    } else if (e.key === 'f' || e.key === 'F') {
      btnFullscreen.click();
    } else if (e.key === '?' || e.key === 'h' || e.key === 'H') {
      toggleHelpPopover();
    } else if (e.key === 'Escape') {
      if (overviewModal) overviewModal.classList.remove('is-open');
      secNav.classList.remove('is-open');
      toggleHelpPopover(false);
    } else if (e.key >= '0' && e.key <= '9') {
      numBuf += e.key;
      clearTimeout(numTimer);
      numTimer = setTimeout(() => { numBuf = ''; }, 1800);
    } else if (e.key === 'Enter' && numBuf) {
      const p = parseInt(numBuf, 10) - 1;
      numBuf = '';
      if (!Number.isNaN(p)) goTo(p);
    }
  });

  window.addEventListener('hashchange', () => goTo(parseHash(), false));

  window.DeckEngine = {
    goTo,
    stepForward,
    stepBackward,
    revealNextStepCard,
    resetStepCards: (count = 0) => resetStepCards(slides[current], count),
    revealAllStepCards: () => {
      const active = slides[current];
      const cards = getStepCards(active);
      resetStepCards(active, cards.length);
    },
    getCurrent: () => current,
    getTotal: () => slides.length,
  };

  buildMenus();
  goTo(parseHash(), false);
})();
