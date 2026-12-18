/**
 * NLH Teach Reusable Online Quiz & Proctoring Telemetry Engine
 * - Fullscreen prompt + countdown timer + auto-submit
 * - Real-time tab-switch / window-blur / fullscreen-exit detection with duration logging
 * - Question & option shuffling + copy/context-menu guard
 * - Saves score + proctoring telemetry directly to Firestore via OLearnCloud.recordQuiz()
 */
(function () {
  'use strict';

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  }

  function fmtMMSS(sec) {
    const s = Math.max(0, Math.floor(sec));
    const mm = String(Math.floor(s / 60)).padStart(2, '0');
    const ss = String(s % 60).padStart(2, '0');
    return `${mm}:${ss}`;
  }

  function escHtml(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function formatInlineCode(s) {
    return escHtml(s).replace(/`([^`]+)`/g, '<code>$1</code>');
  }

  window.OLearnExam = {
    mount(containerSel, config) {
      const root = typeof containerSel === 'string' ? document.querySelector(containerSel) : containerSel;
      if (!root) return;

      const state = {
        phase: 'lobby', // lobby | active | submitted
        questions: [],
        answers: {}, // qIndex -> chosenOptionIndex (in shuffled options)
        startedAt: 0,
        remainingSec: (config.durationMin || 15) * 60,
        durationSec: (config.durationMin || 15) * 60,
        timerId: null,
        switchCount: 0,
        awaySeconds: 0,
        leaveStart: null,
        leaveType: null,
        ignoreBlurUntil: 0,
        isConfirmingSubmit: false,
        events: [],
        lastResult: null
      };

      const toastEl = document.createElement('div');
      toastEl.className = 'ole-toast';
      document.body.appendChild(toastEl);
      let toastTimer = null;

      function showToast(msg, isDanger) {
        toastEl.textContent = msg;
        toastEl.className = 'ole-toast show' + (isDanger ? ' danger' : '');
        if (toastTimer) clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toastEl.classList.remove('show'), 4500);
      }

      function recordLeave(type) {
        if (state.phase !== 'active') return;
        if (state.isConfirmingSubmit || Date.now() < state.ignoreBlurUntil) return;
        if (state.leaveStart !== null) {
          // Upgrade blur -> tab-hidden if user actually switched tabs
          if (type === 'tab-hidden') state.leaveType = 'tab-hidden';
          return;
        }
        state.leaveStart = Date.now();
        state.leaveType = type;
      }

      function recordReturn(forceClose) {
        if (state.leaveStart === null) return;
        if (!forceClose && state.phase !== 'active') return;
        if (!forceClose && document.hidden) return; // still on another tab
        const elapsedMs = Date.now() - state.leaveStart;
        const startTs = state.leaveStart;
        const lType = state.leaveType || 'leave';
        state.leaveStart = null;
        state.leaveType = null;

        // Ignore sub-800ms transient OS/fullscreen focus flickers
        if (elapsedMs < 800) return;

        const dur = Math.max(1, Math.round(elapsedMs / 1000));
        state.switchCount += 1;
        state.awaySeconds += dur;
        state.events.push({
          at: new Date(startTs).toLocaleTimeString('zh-TW', { hour12: false }),
          type: lType === 'tab-hidden' ? '切換分頁' : '視窗失焦',
          durationSec: dur
        });
        updateProctorHud();
        if (!forceClose) {
          showToast(`⚠️ 偵測到${lType === 'tab-hidden' ? '切換分頁' : '視窗失焦'}（累計第 ${state.switchCount} 次，本次離開 ${dur} 秒），已自動存證。`, true);
        }
      }

      function onVisibilityChange() {
        if (state.phase !== 'active') return;
        if (document.hidden) recordLeave('tab-hidden');
        else if (document.hasFocus()) recordReturn(false);
      }
      function onBlur() {
        if (state.phase !== 'active') return;
        recordLeave('window-blur');
      }
      function onFocus() {
        if (state.phase !== 'active') return;
        if (!document.hidden) recordReturn(false);
      }
      function onFullscreenChange() {
        if (state.phase !== 'active') return;
        if (state.isConfirmingSubmit || Date.now() < state.ignoreBlurUntil) return;
        if (!document.fullscreenElement) {
          state.events.push({
            at: new Date().toLocaleTimeString('zh-TW', { hour12: false }),
            type: '退出全螢幕',
            durationSec: 0
          });
          showToast('⚠️ 已退出全螢幕模式（已記錄），請點右上角「⛶ 全螢幕」繼續作答。', true);
        }
      }
      function blockEvent(e) {
        if (state.phase === 'active') {
          e.preventDefault();
          showToast('🔒 考試進行中，已停用複製與右鍵選單。', false);
        }
      }

      document.addEventListener('visibilitychange', onVisibilityChange);
      window.addEventListener('blur', onBlur);
      window.addEventListener('focus', onFocus);
      document.addEventListener('fullscreenchange', onFullscreenChange);
      document.addEventListener('copy', blockEvent);
      document.addEventListener('cut', blockEvent);
      document.addEventListener('contextmenu', blockEvent);

      function updateProctorHud() {
        const badge = root.querySelector('#oleProctorBadge');
        if (!badge) return;
        if (state.switchCount === 0) {
          badge.className = 'ole-pill ok';
          badge.textContent = '🛡️ 監考正常（0 次離席）';
        } else {
          badge.className = 'ole-pill danger';
          badge.textContent = `⚠️ 已記錄離席 ${state.switchCount} 次（累計 ${state.awaySeconds}s）`;
        }
      }

      function canStudentTakeExam() {
        const cloud = window.OLearnCloud;
        if (!cloud || !cloud.isSignedIn()) {
          return { ok: false, reason: '請先使用 Google 帳號登入並綁定學號後再開始作答。' };
        }
        if (cloud.isTeacher && cloud.isTeacher()) {
          return { ok: true, preview: true, reason: '👩‍🏫 教師預覽模式（可完整試做與測試切頁偵測，不會覆寫學生名單）。' };
        }
        if (!cloud.isStudentIdLocked()) {
          return { ok: false, reason: '請先點擊上方「🔒 綁定學號」完成學號鎖定。' };
        }
        const off = cloud.getOffering && cloud.getOffering();
        const enr = cloud.getEnrollment && cloud.getEnrollment();
        if (off && off.status === 'archived') {
          return { ok: false, reason: `本學期班級 ${off.id} 已封存，目前不開放作答。` };
        }
        if (off && !enr) {
          return { ok: false, reason: `請先點擊上方「🎓 加入 ${off.id}」輸入班級 Join Code 後再作答。` };
        }
        return { ok: true, preview: false };
      }

      function renderLobby() {
        const gate = canStudentTakeExam();
        const cloud = window.OLearnCloud;
        const enr = cloud && cloud.getEnrollment ? cloud.getEnrollment() : null;
        const prevRec = enr && enr.quizzes && enr.quizzes[config.quizId];
        const prevHtml = prevRec
          ? `<div class="ole-prev-box">✅ 您已交卷過 <strong>${prevRec.attempts || 1}</strong> 次，最近成績：<strong>${prevRec.score} / ${prevRec.maxScore}</strong>（切頁記錄：${prevRec.switchCount || 0} 次 / ${prevRec.awaySeconds || 0} 秒）</div>`
          : '';

        root.innerHTML = `
          <div class="ole-card">
            <div class="ole-kicker">${escHtml(config.badge || '隨堂測驗')}</div>
            <h2 class="ole-title">${escHtml(config.title)}</h2>
            <p class="ole-desc">${escHtml(config.description || '')}</p>
            ${prevHtml}
            <div class="ole-rules-box">
              <h3>📋 測驗規則與誠信存證說明</h3>
              <ul>
                <li><strong>題數與時限</strong>：共 <strong>${config.questions.length} 題</strong>單選題，限時 <strong>${config.durationMin || 15} 分鐘</strong>（時間到自動交卷）。</li>
                <li><strong>防猜題機制</strong>：每次開考皆會<strong>亂數重排題目與選項順序</strong>，並停用右鍵與複製功能。</li>
                <li><strong>切頁／失焦即時存證</strong>：開始作答後將進入全螢幕模式；任何<strong>切換分頁、點擊其他視窗或退出全螢幕</strong>行為，系統皆會即時記錄「時間點、離席秒數與累計次數」並同步至教師總控台。</li>
              </ul>
            </div>
            ${gate.preview ? `<div class="ole-notice info">${gate.reason}</div>` : ''}
            ${!gate.ok ? `<div class="ole-notice warn">⚠️ ${gate.reason}</div>` : ''}
            <div class="ole-actions">
              <a class="ole-btn ghost" href="./index.html">← 返回課程首頁</a>
              <button type="button" class="ole-btn primary" id="oleStartBtn" ${gate.ok ? '' : 'disabled'}>🚀 進入全螢幕並開始作答</button>
            </div>
          </div>
        `;

        const startBtn = root.querySelector('#oleStartBtn');
        if (startBtn && gate.ok) {
          startBtn.addEventListener('click', startExam);
        }
      }

      function startExam() {
        // Prepare shuffled questions & shuffled options
        state.questions = shuffle(config.questions).map((q) => {
          const indexedOpts = q.options.map((text, idx) => ({ text, isCorrect: idx === q.answer }));
          const shuffledOpts = shuffle(indexedOpts);
          return {
            id: q.id,
            unit: q.unit,
            prompt: q.prompt,
            code: q.code || '',
            explanation: q.explanation || '',
            options: shuffledOpts
          };
        });
        state.answers = {};
        state.switchCount = 0;
        state.awaySeconds = 0;
        state.events = [];
        state.leaveStart = null;
        state.isConfirmingSubmit = false;
        state.startedAt = Date.now();
        state.durationSec = (config.durationMin || 15) * 60;
        state.remainingSec = state.durationSec;
        state.ignoreBlurUntil = Date.now() + 2000;
        state.phase = 'active';

        if (document.documentElement.requestFullscreen) {
          document.documentElement.requestFullscreen().catch(() => {});
        }

        renderActiveExam();

        if (state.timerId) clearInterval(state.timerId);
        state.timerId = setInterval(() => {
          const elapsed = Math.floor((Date.now() - state.startedAt) / 1000);
          state.remainingSec = Math.max(0, state.durationSec - elapsed);
          const timerEl = root.querySelector('#oleTimer');
          if (timerEl) {
            timerEl.textContent = '⏱️ ' + fmtMMSS(state.remainingSec);
            if (state.remainingSec <= 120) timerEl.classList.add('urgent');
          }
          if (state.remainingSec <= 0) {
            submitExam(true);
          }
        }, 500);
      }

      function renderActiveExam() {
        const letters = ['A', 'B', 'C', 'D'];
        const qHtml = state.questions.map((q, qi) => `
          <div class="ole-qcard" data-qi="${qi}">
            <div class="ole-qhead">
              <span class="ole-qnum">第 ${qi + 1} 題</span>
              <span class="ole-qunit">${escHtml(q.unit || '')}</span>
            </div>
            <div class="ole-qprompt">${formatInlineCode(q.prompt)}</div>
            ${q.code ? `<pre class="ole-code"><code>${escHtml(q.code)}</code></pre>` : ''}
            <div class="ole-opts">
              ${q.options.map((opt, oi) => `
                <label class="ole-opt">
                  <input type="radio" name="q_${qi}" value="${oi}" />
                  <span class="ole-opt-letter">${letters[oi]}</span>
                  <span class="ole-opt-text">${formatInlineCode(opt.text)}</span>
                </label>
              `).join('')}
            </div>
          </div>
        `).join('');

        root.innerHTML = `
          <div class="ole-topbar">
            <div class="ole-top-left">
              <strong>${escHtml(config.title)}</strong>
              <span id="oleProctorBadge" class="ole-pill ok">🛡️ 監考正常（0 次離席）</span>
            </div>
            <div class="ole-top-right">
              <span id="oleProgress" class="ole-pill">已答 0 / ${state.questions.length}</span>
              <span id="oleTimer" class="ole-pill timer">⏱️ ${fmtMMSS(state.remainingSec)}</span>
              <button type="button" class="ole-btn ghost sm" id="oleFsBtn">⛶ 全螢幕</button>
            </div>
          </div>
          <div class="ole-qlist">${qHtml}</div>
          <div class="ole-submit-bar">
            <button type="button" class="ole-btn primary lg" id="oleSubmitBtn">✅ 確認交卷並計分</button>
          </div>
        `;

        root.querySelectorAll('input[type="radio"]').forEach((inp) => {
          inp.addEventListener('change', () => {
            const qi = Number(inp.name.replace('q_', ''));
            state.answers[qi] = Number(inp.value);
            const answered = Object.keys(state.answers).length;
            const pEl = root.querySelector('#oleProgress');
            if (pEl) pEl.textContent = `已答 ${answered} / ${state.questions.length}`;
          });
        });

        root.querySelector('#oleFsBtn').addEventListener('click', () => {
          state.ignoreBlurUntil = Date.now() + 2000;
          if (document.documentElement.requestFullscreen) {
            document.documentElement.requestFullscreen().catch(() => {});
          }
        });

        root.querySelector('#oleSubmitBtn').addEventListener('click', () => {
          const unanswered = state.questions.length - Object.keys(state.answers).length;
          state.isConfirmingSubmit = true;
          const ok = unanswered > 0
            ? confirm(`還有 ${unanswered} 題尚未作答，確定要現在交卷嗎？`)
            : confirm('確定要交卷嗎？交卷後將立即計分並上傳成績與監考紀錄。');
          state.ignoreBlurUntil = Date.now() + 1000;
          state.isConfirmingSubmit = false;
          if (!ok) return;
          submitExam(false);
        });
      }

      async function submitExam(autoTimeout) {
        if (state.phase !== 'active') return;
        recordReturn(true);
        state.phase = 'submitted';
        state.ignoreBlurUntil = Date.now() + 2000;
        if (state.timerId) { clearInterval(state.timerId); state.timerId = null; }
        if (document.fullscreenElement && document.exitFullscreen) {
          document.exitFullscreen().catch(() => {});
        }

        const elapsedSec = Math.max(1, Math.round((Date.now() - state.startedAt) / 1000));
        let correctCount = 0;
        state.questions.forEach((q, qi) => {
          const chosen = state.answers[qi];
          if (chosen !== undefined && q.options[chosen] && q.options[chosen].isCorrect) {
            correctCount += 1;
          }
        });
        const maxScore = 100;
        const score = Math.round((correctCount / state.questions.length) * maxScore);

        let cloudSaved = false;
        let saveNote = '';
        const cloud = window.OLearnCloud;
        if (cloud && cloud.isTeacher && cloud.isTeacher()) {
          saveNote = '👩‍🏫 教師預覽試做完成（未寫入學生修課成績表）。';
        } else if (cloud && cloud.recordQuiz) {
          try {
            cloudSaved = await cloud.recordQuiz(config.quizId, score, maxScore, {
              switchCount: state.switchCount,
              awaySeconds: state.awaySeconds,
              elapsedSec,
              events: state.events
            });
            saveNote = cloudSaved
              ? '☁️ 成績與切頁監考紀錄已成功同步至雲端班級成績表！'
              : '⚠️ 尚未加入本學期班級，本次成績僅於本機顯示（未寫入正式成績表）。';
          } catch (err) {
            saveNote = '❌ 雲端儲存失敗：' + (err.message || err);
          }
        }

        renderResult(score, maxScore, correctCount, elapsedSec, autoTimeout, saveNote);
      }

      function renderResult(score, maxScore, correctCount, elapsedSec, autoTimeout, saveNote) {
        const letters = ['A', 'B', 'C', 'D'];
        const reviewHtml = state.questions.map((q, qi) => {
          const chosen = state.answers[qi];
          const correctIdx = q.options.findIndex((o) => o.isCorrect);
          const isOk = chosen === correctIdx;
          return `
            <div class="ole-review-item ${isOk ? 'ok' : 'bad'}">
              <div class="ole-qhead">
                <span class="ole-qnum">${isOk ? '✅' : '❌'} 第 ${qi + 1} 題</span>
                <span class="ole-qunit">${escHtml(q.unit || '')}</span>
              </div>
              <div class="ole-qprompt">${formatInlineCode(q.prompt)}</div>
              ${q.code ? `<pre class="ole-code"><code>${escHtml(q.code)}</code></pre>` : ''}
              <div class="ole-ans-line">
                你的作答：<strong>${chosen !== undefined ? letters[chosen] + ') ' + formatInlineCode(q.options[chosen].text) : '（未作答）'}</strong><br/>
                正確答案：<strong>${letters[correctIdx]}) ${formatInlineCode(q.options[correctIdx].text)}</strong>
              </div>
              ${q.explanation ? `<div class="ole-exp">💡 ${formatInlineCode(q.explanation)}</div>` : ''}
            </div>
          `;
        }).join('');

        const eventsHtml = state.events.length
          ? `<ul class="ole-evlist">${state.events.map((ev) => `<li><code>${ev.at}</code> — ${ev.type}（離開 ${ev.durationSec} 秒）</li>`).join('')}</ul>`
          : '<p style="margin:6px 0 0;color:#047857;font-weight:700;">✅ 全程無切換分頁或視窗失焦紀錄！</p>';

        root.innerHTML = `
          <div class="ole-card">
            <div class="ole-kicker">${autoTimeout ? '⏱️ 時間到自動交卷' : '🎉 交卷完成'}</div>
            <h2 class="ole-title">${escHtml(config.title)} — 成績單</h2>
            <div class="ole-score-grid">
              <div class="ole-kpi"><div class="k">得分</div><div class="v">${score} / ${maxScore}</div></div>
              <div class="ole-kpi"><div class="k">答對題數</div><div class="v">${correctCount} / ${state.questions.length}</div></div>
              <div class="ole-kpi"><div class="k">作答時間</div><div class="v">${fmtMMSS(elapsedSec)}</div></div>
              <div class="ole-kpi ${state.switchCount > 0 ? 'warn' : ''}"><div class="k">切頁／失焦紀錄</div><div class="v">${state.switchCount} 次 / ${state.awaySeconds}s</div></div>
            </div>
            <div class="ole-notice ${saveNote.startsWith('❌') ? 'warn' : 'info'}">${saveNote}</div>
            <div class="ole-rules-box">
              <h3>🛡️ 本次誠信監考時間軸</h3>
              ${eventsHtml}
            </div>
            <div class="ole-actions" style="margin-bottom:20px;">
              <a class="ole-btn primary" href="./index.html">← 返回 Python 課程首頁</a>
            </div>
            <h3 style="margin:20px 0 12px;color:#0b3c5d;">📝 逐題檢討與解析</h3>
            <div class="ole-review-list">${reviewHtml}</div>
          </div>
        `;
      }

      window.addEventListener('olearn-cloud-synced', () => {
        if (state.phase === 'lobby') renderLobby();
      });

      renderLobby();
    }
  };
})();
