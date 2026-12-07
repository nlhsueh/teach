/**
 * Ch02 Lab 02 Demo — Minimal Progressive JavaScript
 * Strictly handles:
 *   1. Native <dialog>.showModal() invocation & form preview via replaceChildren()
 *   2. Live <search> table filtering
 *   3. Lightweight progressive fallbacks for closedby="any" and exclusive <details name>
 */

document.addEventListener('DOMContentLoaded', () => {
  const guideBtn = document.getElementById('open-guide-btn');
  const guideDialog = document.getElementById('guide-dialog');
  const regForm = document.getElementById('reg-form');
  const previewDialog = document.getElementById('preview-dialog');
  const previewList = document.getElementById('preview-list');
  const formResult = document.getElementById('form-result');

  // 1. Open guidelines modal dialog
  guideBtn?.addEventListener('click', () => {
    guideDialog?.showModal();
  });

  // 2. Intercept valid registration form submit to preview inside native <dialog>
  let pendingSummary = null;

  regForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!regForm.checkValidity()) {
      regForm.reportValidity();
      return;
    }

    const data = new FormData(regForm);
    const extras = data.getAll('extras');
    const entries = [
      ['姓名', data.get('fullName')],
      ['電子郵件', data.get('email')],
      ['學號 / 代碼', String(data.get('studentId') || '').toUpperCase()],
      ['所屬系所', data.get('department')],
      ['聯絡電話', data.get('phone') || '未填寫'],
      ['參加軌次', data.get('track')],
      ['附加需求', extras.length > 0 ? extras.join('、') : '無'],
    ];

    pendingSummary = entries;

    // Build preview list safely with DOM nodes + replaceChildren() (no innerHTML)
    const nodes = [];
    for (const [label, value] of entries) {
      const dt = document.createElement('dt');
      dt.textContent = label;
      const dd = document.createElement('dd');
      dd.textContent = String(value);
      nodes.push(dt, dd);
    }
    previewList.replaceChildren(...nodes);
    previewDialog.showModal();
  });

  previewDialog?.addEventListener('close', () => {
    const choice = previewDialog.returnValue;
    previewDialog.returnValue = ''; // Reset to prevent stale value on future Esc dismissal

    if (choice === 'confirm' && pendingSummary) {
      const name = pendingSummary[0][1];
      const track = pendingSummary[5][1];
      formResult.textContent = `已完成報名：${name}（軌次：${track}），確認信將寄送至指定信箱。`;
      formResult.hidden = false;
      regForm.reset();
      pendingSummary = null;
    }
  });

  // 3. Live <search> schedule filtering
  const searchForm = document.getElementById('search-form');
  const queryInput = document.getElementById('session-query');
  const clearBtn = document.getElementById('clear-search-btn');
  const scheduleBody = document.getElementById('schedule-body');
  const searchStatus = document.getElementById('search-status');
  const rows = scheduleBody ? Array.from(scheduleBody.querySelectorAll('tr')) : [];

  function filterSchedule() {
    const keyword = (queryInput?.value || '').trim().toLowerCase();
    let visibleCount = 0;

    for (const row of rows) {
      const match = !keyword || row.textContent.toLowerCase().includes(keyword);
      row.hidden = !match;
      if (match) visibleCount += 1;
    }

    if (searchStatus) {
      searchStatus.textContent = keyword
        ? `關鍵字「${queryInput.value.trim()}」共找到 ${visibleCount} 場符合議程。`
        : `目前顯示全部 ${rows.length} 場議程。`;
    }
  }

  searchForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    filterSchedule();
  });

  queryInput?.addEventListener('input', filterSchedule);

  clearBtn?.addEventListener('click', () => {
    if (queryInput) {
      queryInput.value = '';
      queryInput.focus();
    }
    filterSchedule();
  });

  // 4. Fallback for <dialog closedby="any"> where not yet natively supported
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    const isOutside = (e, dialog) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    for (const dialog of document.querySelectorAll('dialog[closedby="any"]')) {
      let pressedOutside = false;
      dialog.addEventListener('pointerdown', (e) => {
        pressedOutside = isOutside(e, dialog);
      });
      dialog.addEventListener('pointerup', (e) => {
        if (pressedOutside && isOutside(e, dialog)) {
          dialog.close();
        }
      });
    }
  }

  // 5. Fallback for exclusive <details name="..."> in older browsers
  if (!Object.hasOwn(HTMLDetailsElement.prototype, 'name')) {
    document.addEventListener(
      'toggle',
      (event) => {
        const el = event.target;
        if (!(el instanceof HTMLDetailsElement) || !el.open || !el.hasAttribute('name')) {
          return;
        }
        const groupName = CSS.escape(el.getAttribute('name'));
        for (const other of document.querySelectorAll(`details[name="${groupName}"]`)) {
          if (other !== el) other.open = false;
        }
      },
      { capture: true }
    );
  }
});
