/* NLH Teach Firebase Cloud Sync (Google Sign-In + Locked Student ID + Multi-Course Offerings + Join Code + Snapshot Archive) */
(function () {
  if (window.OLearnCloud) return;

  const FIREBASE_CONFIG = {
    projectId: 'olearn-nlh',
    appId: '1:31525792922:web:7b9a319374fe2ded164323',
    storageBucket: 'olearn-nlh.firebasestorage.app',
    apiKey: 'AIzaSyAKKao2IeHzR4K23fmLwckgh-Pfi2GxTI8',
    authDomain: 'olearn-nlh.firebaseapp.com',
    messagingSenderId: '31525792922'
  };

  const TEACHER_EMAIL = 'nlhsueh@gmail.com';
  const SDK_VER = '11.6.1';
  const CAST_KEY_PREFIX = 'nlh_py_cast_v1_';
  function getCastKey() {
    return CAST_KEY_PREFIX + (currentUser && currentUser.uid ? currentUser.uid : 'guest');
  }

  function getOfferingScope() {
    const cfg = getConfiguredOffering();
    return (cfg && cfg.id) ? cfg.id : 'guest';
  }
  function getProgressKey() {
    return 'nlh_py_chapter_progress_v2_' + getOfferingScope();
  }
  function getInteractPrefix() {
    return 'nlh_py_interact_v2_' + getOfferingScope() + '_';
  }

  let sdkPromise = null;
  let fb = null; // { app, auth, db, appMod, authMod, fsMod }
  let currentUser = null;
  let cloudProfile = null; // { studentId, studentName, studentIdLocked, enrolledOfferings }
  let currentOffering = null; // Firestore doc data of offerings/{offeringId}
  let currentEnrollment = null; // Firestore doc data of offerings/{offeringId}/enrollments/{uid}
  let syncStatus = 'idle'; // idle | syncing | synced | error
  let lastSyncError = '';
  let pushTimer = null;
  let pullInFlight = null;
  let stylesInjected = false;
  let bindModalEl = null;
  let joinModalEl = null;
  const mountedContainers = new Set();

  function getConfiguredOffering() {
    const cfg = window.OLEARN_OFFERING;
    if (!cfg || typeof cfg !== 'object' || !cfg.id) return null;
    return {
      id: String(cfg.id).trim(),
      course: String(cfg.course || '').trim(),
      term: String(cfg.term || '').trim(),
      title: String(cfg.title || cfg.id).trim(),
      adminUrl: String(cfg.adminUrl || '../admin/teacher.html').trim(),
      certUrl: String(cfg.certUrl || '').trim(),
      chapters: Array.isArray(cfg.chapters) ? cfg.chapters : []
    };
  }

  function isEnrolled() {
    return !!(currentUser && currentOffering && currentEnrollment);
  }

  function isActiveEnrolled() {
    return !!(currentUser && currentOffering && currentOffering.status === 'active' && currentEnrollment);
  }

  function hasCourseAccess() {
    return isEnrolled() || isTeacherUser();
  }

  async function sha256Hex(text) {
    const data = new TextEncoder().encode(String(text || ''));
    const hashBuf = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(hashBuf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }

  function injectStyles() {
    if (stylesInjected) return;
    stylesInjected = true;
    const style = document.createElement('style');
    style.id = 'olearn-cloud-styles';
    style.textContent = `
      .olc-bar {
        display: inline-flex; align-items: center; gap: 6px; flex-wrap: wrap;
        font-family: 'Noto Sans TC', system-ui, sans-serif;
      }
      .olc-btn {
        font-family: inherit; cursor: pointer; text-decoration: none;
        display: inline-flex; align-items: center; gap: 5px;
        padding: 4px 10px; border-radius: 8px;
        font-size: 0.78rem; font-weight: 800; line-height: 1.2;
        border: 1.8px solid #1e293b; background: #ffffff; color: #1e293b;
        box-shadow: 2px 2px 0 #1e293b;
        transition: transform 0.1s ease, background 0.12s ease;
        white-space: nowrap;
      }
      .olc-btn:hover { background: #fef9c3; transform: translate(-1px, -1px); }
      .olc-btn.primary { background: #2563eb; color: #ffffff; border-color: #1e293b; }
      .olc-btn.primary:hover { background: #1d4ed8; }
      .olc-btn.success { background: #059669; color: #ffffff; border-color: #1e293b; }
      .olc-btn.success:hover { background: #047857; }
      .olc-btn.warn { background: #f59e0b; color: #1e293b; border-color: #1e293b; }
      .olc-btn.warn:hover { background: #fbbf24; }
      .olc-btn.ghost { background: #f1f5f9; color: #475569; box-shadow: none; border-color: #cbd5e1; }
      .olc-btn.ghost:hover { background: #e2e8f0; color: #1e293b; transform: none; }
      .olc-pill {
        display: inline-flex; align-items: center; gap: 5px;
        padding: 3px 9px; border-radius: 999px;
        font-size: 0.76rem; font-weight: 800;
        background: #ecfdf5; color: #065f46; border: 1.5px solid #10b981;
        white-space: nowrap;
      }
      .olc-pill.term { background: #eff6ff; color: #1e40af; border-color: #93c5fd; }
      .olc-pill.archived { background: #f1f5f9; color: #475569; border-color: #94a3b8; }
      .olc-pill.syncing { background: #eff6ff; color: #1d4ed8; border-color: #60a5fa; }
      .olc-pill.err { background: #fef2f2; color: #b91c1c; border-color: #f87171; }
      .olc-avatar {
        width: 22px; height: 22px; border-radius: 50%;
        border: 1.5px solid #1e293b; object-fit: cover; flex-shrink: 0;
      }
      .olc-avatar-btn {
        display: inline-flex; align-items: center; justify-content: center;
        padding: 0; border-radius: 50%; cursor: pointer;
        border: 2px solid #1e293b; background: #0b3c5d; color: #ffffff;
        width: 28px; height: 28px; font-size: 0.78rem; font-weight: 800;
        overflow: hidden; flex-shrink: 0;
        transition: transform 0.12s ease, box-shadow 0.12s ease;
      }
      .olc-avatar-btn:hover { transform: scale(1.08); box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.35); border-color: #dc2626; }
      .olc-avatar-btn img { width: 100%; height: 100%; object-fit: cover; display: block; }
      .olc-index-banner {
        display: flex; align-items: center; justify-content: space-between;
        gap: 0.75rem; flex-wrap: wrap;
        background: #ffffff; border: 2px solid #1e293b; border-radius: 12px;
        padding: 0.72rem 1rem; margin-bottom: 1rem;
        box-shadow: 4px 4px 0 #1e293b;
      }
      .olc-index-info {
        display: flex; align-items: center; gap: 0.55rem; flex-wrap: wrap;
        font-size: 0.88rem; font-weight: 700; color: #1e293b;
      }
      .olc-nav-wrap {
        display: inline-flex; align-items: center; gap: 0.5rem; flex-wrap: wrap;
      }
      .olc-nav-btn {
        font-family: inherit; cursor: pointer; text-decoration: none;
        display: inline-flex; align-items: center; gap: 5px;
        padding: 0.4rem 0.8rem; border-radius: 9px;
        font-size: 0.82rem; font-weight: 700; line-height: 1.2;
        border: 1.5px solid #cbd5e1; background: #ffffff; color: #0f172a;
        box-shadow: 0 1px 2px rgba(15, 23, 42, 0.05);
        transition: all 0.14s ease; white-space: nowrap;
      }
      .olc-nav-btn:hover { background: #f1f5f9; border-color: #0f766e; color: #0f766e; }
      .olc-nav-btn.primary { background: #0f766e; color: #ffffff; border-color: #0f766e; }
      .olc-nav-btn.primary:hover { background: #115e59; color: #ffffff; border-color: #115e59; }
      .olc-nav-btn.warn { background: #fffbeb; color: #b45309; border-color: #fcd34d; }
      .olc-nav-btn.warn:hover { background: #fef3c7; border-color: #f59e0b; color: #92400e; }
      .olc-nav-user {
        display: inline-flex; align-items: center; gap: 0.45rem;
        padding: 0.22rem 0.35rem 0.22rem 0.26rem; border-radius: 999px;
        background: #f8fafc; border: 1.5px solid #cbd5e1;
        box-shadow: 0 1px 2px rgba(15, 23, 42, 0.05);
      }
      .olc-nav-avatar {
        display: inline-flex; align-items: center; justify-content: center;
        padding: 0; border-radius: 50%; cursor: pointer;
        border: 1.5px solid #0f766e; background: #0f766e; color: #ffffff;
        width: 28px; height: 28px; font-size: 0.78rem; font-weight: 800;
        overflow: hidden; flex-shrink: 0;
        transition: transform 0.12s ease, box-shadow 0.12s ease;
      }
      .olc-nav-avatar:hover { transform: scale(1.06); box-shadow: 0 0 0 2px rgba(15, 118, 110, 0.25); }
      .olc-nav-avatar img { width: 100%; height: 100%; object-fit: cover; display: block; }
      .olc-nav-name {
        font-size: 0.82rem; font-weight: 700; color: #0f172a;
        max-width: 150px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
      }
      .olc-nav-signout {
        font-family: inherit; cursor: pointer;
        padding: 0.22rem 0.58rem; border-radius: 999px;
        font-size: 0.76rem; font-weight: 700; color: #475569;
        background: #ffffff; border: 1px solid #cbd5e1;
        transition: all 0.12s ease; white-space: nowrap;
      }
      .olc-nav-signout:hover { background: #fef2f2; color: #dc2626; border-color: #fca5a5; }
      .olc-backdrop {
        position: fixed; inset: 0; z-index: 10050;
        background: rgba(15, 23, 42, 0.58); backdrop-filter: blur(4px);
        display: none; align-items: center; justify-content: center; padding: 1rem;
      }
      .olc-backdrop.open { display: flex; }
      .olc-modal {
        width: min(440px, 94vw); background: #fffdf7; color: #1e293b;
        border: 2.5px solid #1e293b; border-radius: 16px;
        box-shadow: 6px 6px 0 #1e293b; padding: 1.25rem 1.35rem;
        font-family: 'Noto Sans TC', system-ui, sans-serif;
      }
      .olc-modal h3 { margin: 0 0 0.45rem; font-size: 1.12rem; font-weight: 900; }
      .olc-modal p { margin: 0 0 0.85rem; font-size: 0.86rem; line-height: 1.55; color: #475569; }
      .olc-field { display: flex; flex-direction: column; gap: 0.3rem; margin-bottom: 0.75rem; }
      .olc-field label { font-size: 0.82rem; font-weight: 800; color: #334155; }
      .olc-field input {
        font-family: inherit; font-size: 0.94rem; font-weight: 700;
        padding: 0.5rem 0.7rem; border-radius: 9px;
        border: 2px solid #1e293b; background: #ffffff; color: #0f172a;
      }
      .olc-err {
        font-size: 0.82rem; font-weight: 700; color: #dc2626;
        margin-bottom: 0.65rem; min-height: 1.1em;
      }
      .olc-modal-actions { display: flex; justify-content: flex-end; gap: 0.5rem; margin-top: 0.4rem; }
      body.dark-mode .olc-btn { background: #1e293b; color: #f8fafc; border-color: #64748b; box-shadow: 2px 2px 0 #020617; }
      body.dark-mode .olc-btn.primary { background: #2563eb; color: #ffffff; }
      body.dark-mode .olc-btn.success { background: #059669; color: #ffffff; }
      body.dark-mode .olc-btn.warn { background: #d97706; color: #ffffff; }
      body.dark-mode .olc-btn.ghost { background: #0f172a; color: #cbd5e1; border-color: #334155; }
      body.dark-mode .olc-modal { background: #0f172a; color: #f1f5f9; border-color: #64748b; }
      body.dark-mode .olc-modal p { color: #cbd5e1; }
      body.dark-mode .olc-field label { color: #e2e8f0; }
      body.dark-mode .olc-field input { background: #1e293b; color: #f8fafc; border-color: #64748b; }
    `;
    document.head.appendChild(style);
  }

  function loadSdk() {
    if (sdkPromise) return sdkPromise;
    sdkPromise = (async () => {
      const [appMod, authMod, fsMod] = await Promise.all([
        import(`https://www.gstatic.com/firebasejs/${SDK_VER}/firebase-app.js`),
        import(`https://www.gstatic.com/firebasejs/${SDK_VER}/firebase-auth.js`),
        import(`https://www.gstatic.com/firebasejs/${SDK_VER}/firebase-firestore.js`)
      ]);
      const app = appMod.getApps().length ? appMod.getApps()[0] : appMod.initializeApp(FIREBASE_CONFIG);
      const auth = authMod.getAuth(app);
      const db = fsMod.getFirestore(app);
      fb = { app, auth, db, appMod, authMod, fsMod };
      return fb;
    })();
    return sdkPromise;
  }

  function readLocalCast() {
    try {
      const raw = JSON.parse(localStorage.getItem(getCastKey()) || '{}');
      return raw && typeof raw === 'object' ? raw : {};
    } catch (_) {
      return {};
    }
  }

  function writeLocalCast(next) {
    try { localStorage.setItem(getCastKey(), JSON.stringify(next)); } catch (_) {}
  }

  function collectLocalSnapshot() {
    const interactions = {};
    const interactPrefix = getInteractPrefix();
    const progressKey = getProgressKey();
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (!k || !k.startsWith(interactPrefix)) continue;
        const fname = k.slice(interactPrefix.length);
        if (!fname || !fname.endsWith('.html')) continue;
        const arr = JSON.parse(localStorage.getItem(k) || '[]');
        if (Array.isArray(arr) && arr.length > 0) {
          interactions[fname] = Array.from(new Set(arr.filter((x) => typeof x === 'string'))).slice(0, 400);
        }
      }
    } catch (_) {}

    let chapters = {};
    try {
      const raw = JSON.parse(localStorage.getItem(progressKey) || '{}');
      if (raw && typeof raw === 'object') chapters = raw;
    } catch (_) {}

    const cast = readLocalCast();
    return { interactions, chapters, cast };
  }

  function mergeCloudIntoLocal(cloudData) {
    if (!cloudData || typeof cloudData !== 'object') return false;
    let changed = false;
    const interactPrefix = getInteractPrefix();
    const progressKey = getProgressKey();

    if (cloudData.interactions && typeof cloudData.interactions === 'object') {
      Object.entries(cloudData.interactions).forEach(([fname, cloudArr]) => {
        if (!Array.isArray(cloudArr)) return;
        const k = interactPrefix + fname;
        let localArr = [];
        try { localArr = JSON.parse(localStorage.getItem(k) || '[]'); } catch (_) {}
        if (!Array.isArray(localArr)) localArr = [];
        const merged = Array.from(new Set([...localArr, ...cloudArr.filter((x) => typeof x === 'string')]));
        if (merged.length !== localArr.length) {
          try { localStorage.setItem(k, JSON.stringify(merged)); } catch (_) {}
          changed = true;
        }
      });
    }

    if (cloudData.chapters && typeof cloudData.chapters === 'object') {
      let localCh = {};
      try { localCh = JSON.parse(localStorage.getItem(progressKey) || '{}'); } catch (_) {}
      if (!localCh || typeof localCh !== 'object') localCh = {};
      Object.entries(cloudData.chapters).forEach(([fname, cRec]) => {
        if (!cRec || typeof cRec !== 'object') return;
        const lRec = localCh[fname];
        const cDone = Number(cRec.doneTotal || cRec.done || 0);
        const lDone = Number((lRec && (lRec.doneTotal || lRec.done)) || 0);
        if (!lRec || cDone > lDone || (cDone === lDone && Number(cRec.updatedAt || 0) > Number(lRec.updatedAt || 0))) {
          localCh[fname] = Object.assign({}, lRec || {}, cRec);
          changed = true;
        }
      });
      if (changed) {
        try { localStorage.setItem(progressKey, JSON.stringify(localCh)); } catch (_) {}
      }
    }

    const cast = readLocalCast();
    let castChanged = false;
    if (cloudData.cast && typeof cloudData.cast === 'object') {
      ['profId', 'taId', 'taName', 'studentId', 'studentName', 'studentNameCustom'].forEach((k) => {
        if (cloudData.cast[k] !== undefined && cloudData.cast[k] !== '' && cast[k] !== cloudData.cast[k]) {
          cast[k] = cloudData.cast[k];
          castChanged = true;
        }
      });
    }
    if (cloudData.studentIdLocked && cloudData.studentId) {
      if (cast.studentNo !== cloudData.studentId || !cast.studentIdLocked) {
        cast.studentNo = cloudData.studentId;
        cast.studentIdLocked = true;
        castChanged = true;
      }
      if (
        cloudData.studentName &&
        !cast.studentNameCustom &&
        (!cast.studentName || cast.studentName === '宇軒' || cast.studentName === '同學')
      ) {
        cast.studentName = cloudData.studentName;
        castChanged = true;
      }
    } else if (!cast.studentName && cloudData.studentName) {
      cast.studentName = cloudData.studentName;
      castChanged = true;
    }
    if (castChanged) {
      writeLocalCast(cast);
      changed = true;
    }

    return changed;
  }

  function sanitizeCast(cast) {
    const out = {};
    if (!cast || typeof cast !== 'object') return out;
    const allowed = ['profId', 'taId', 'taName', 'studentId', 'studentName', 'studentNameCustom', 'studentNo', 'studentIdLocked'];
    allowed.forEach((k) => {
      if (cast[k] !== undefined && cast[k] !== null) out[k] = cast[k];
    });
    return out;
  }

  function buildUserPayload(user, existingProfile) {
    const snap = collectLocalSnapshot();
    const locked = !!(existingProfile && existingProfile.studentIdLocked && existingProfile.studentId);
    const enrolledList = Array.isArray(existingProfile && existingProfile.enrolledOfferings)
      ? existingProfile.enrolledOfferings.slice(0, 50)
      : [];
    const payload = {
      email: String(user.email || '').slice(0, 120),
      displayName: String(user.displayName || '').slice(0, 60),
      photoURL: String(user.photoURL || '').slice(0, 500),
      studentName: String((locked && existingProfile.studentName) || snap.cast.studentName || user.displayName || '').slice(0, 40),
      cast: sanitizeCast(snap.cast),
      chapters: snap.chapters,
      interactions: snap.interactions,
      updatedAt: Date.now()
    };
    if (enrolledList.length > 0) {
      payload.enrolledOfferings = enrolledList;
    }
    if (locked) {
      payload.studentId = String(existingProfile.studentId).toUpperCase();
      payload.studentIdLocked = true;
    } else {
      payload.studentId = '';
      payload.studentIdLocked = false;
    }
    return payload;
  }

  function emitSynced(reason) {
    renderAllBars();
    window.dispatchEvent(new CustomEvent('olearn-cloud-synced', {
      detail: {
        user: currentUser,
        profile: cloudProfile,
        offering: currentOffering,
        enrollment: currentEnrollment,
        status: syncStatus,
        reason
      }
    }));
    if (window.NLearnStudy && typeof window.NLearnStudy.refresh === 'function') {
      window.NLearnStudy.refresh();
    }
  }

  function hasExplicitOfferingParam() {
    try { return !!(new URLSearchParams(location.search).get('offering')); } catch (_) { return false; }
  }

  async function resolveActiveOfferingFallback(cfg) {
    if (!fb || !cfg || !cfg.course || hasExplicitOfferingParam()) return null;
    try {
      const { collection, getDocs } = fb.fsMod;
      const snap = await getDocs(collection(fb.db, 'offerings'));
      const activeList = [];
      snap.forEach((d) => {
        const data = Object.assign({ id: d.id }, d.data());
        if (data.status === 'active' && data.course === cfg.course) {
          activeList.push(data);
        }
      });
      if (!activeList.length) return null;
      activeList.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
      const best = activeList[0];
      if (window.OLEARN_OFFERING && typeof window.OLEARN_OFFERING === 'object') {
        window.OLEARN_OFFERING.id = best.id;
        window.OLEARN_OFFERING.title = best.title || best.id;
        if (best.term) window.OLEARN_OFFERING.term = best.term;
      }
      try { localStorage.setItem('nlh_active_offering_' + cfg.course, best.id); } catch (_) {}
      return best;
    } catch (err) {
      console.warn('[OLearnCloud] fallback active offering lookup failed:', err);
      return null;
    }
  }

  async function syncOfferingState(user) {
    let nextOffering = null;
    let nextEnrollment = null;
    let cfg = getConfiguredOffering();
    if (!fb || !cfg) {
      currentOffering = null;
      currentEnrollment = null;
      return;
    }

    const { doc, getDoc, updateDoc } = fb.fsMod;
    try {
      const offRef = doc(fb.db, 'offerings', cfg.id);
      const offSnap = await getDoc(offRef);
      if (offSnap.exists()) {
        nextOffering = Object.assign({ id: cfg.id }, offSnap.data());
      }

      // If default/saved offering is missing or archived (and URL didn't explicitly pin it),
      // automatically switch to the newest active offering of this course.
      if ((!nextOffering || nextOffering.status !== 'active') && !hasExplicitOfferingParam()) {
        const fallback = await resolveActiveOfferingFallback(cfg);
        if (fallback) {
          nextOffering = fallback;
          cfg = getConfiguredOffering();
        }
      }

      currentOffering = nextOffering;
      if (!user || !currentOffering) {
        currentEnrollment = null;
        return;
      }

      const enrRef = doc(fb.db, 'offerings', currentOffering.id, 'enrollments', user.uid);
      const enrSnap = await getDoc(enrRef);
      if (enrSnap.exists()) {
        nextEnrollment = enrSnap.data();
        currentEnrollment = nextEnrollment;
        mergeCloudIntoLocal(currentEnrollment);
        // Push merged progress back only if offering is active (never write when archived)
        if (currentOffering.status === 'active') {
          const snap = collectLocalSnapshot();
          await updateDoc(enrRef, {
            studentName: String((cloudProfile && cloudProfile.studentName) || user.displayName || '').slice(0, 40),
            email: String(user.email || '').slice(0, 120),
            chapters: snap.chapters,
            interactions: snap.interactions,
            updatedAt: Date.now()
          });
        }
      } else {
        currentEnrollment = null;
      }
    } catch (err) {
      console.warn('[OLearnCloud] offering sync error:', err);
    }
  }

  async function pullAndMerge(user) {
    if (!fb || !user) return;
    if (pullInFlight) return pullInFlight;
    pullInFlight = (async () => {
      syncStatus = 'syncing';
      renderAllBars();
      try {
        const { doc, getDoc, setDoc } = fb.fsMod;
        const uRef = doc(fb.db, 'users', user.uid);
        const snap = await getDoc(uRef);
        if (snap.exists()) {
          const data = snap.data();
          cloudProfile = {
            studentId: data.studentId || '',
            studentName: data.studentName || '',
            studentIdLocked: !!data.studentIdLocked,
            enrolledOfferings: Array.isArray(data.enrolledOfferings) ? data.enrolledOfferings : []
          };
          // Sync locked student ID / cast identity locally without leaking unenrolled progress
          mergeCloudIntoLocal({
            studentId: cloudProfile.studentId,
            studentName: cloudProfile.studentName,
            studentIdLocked: cloudProfile.studentIdLocked,
            cast: data.cast
          });
        } else {
          cloudProfile = {
            studentId: '',
            studentName: user.displayName || '',
            studentIdLocked: false,
            enrolledOfferings: []
          };
          const now = Date.now();
          await setDoc(uRef, {
            email: String(user.email || '').slice(0, 120),
            displayName: String(user.displayName || '').slice(0, 60),
            photoURL: String(user.photoURL || '').slice(0, 500),
            studentName: String(user.displayName || '').slice(0, 40),
            studentId: '',
            studentIdLocked: false,
            createdAt: now,
            updatedAt: now
          });
        }

        await syncOfferingState(user);

        // Only persist progress to users/{uid} if enrolled in an active offering
        if (isActiveEnrolled()) {
          const payload = buildUserPayload(user, cloudProfile);
          await setDoc(uRef, payload, { merge: true });
        }

        syncStatus = currentEnrollment ? 'synced' : 'local_only';
        lastSyncError = '';
        emitSynced('pull');
      } catch (err) {
        console.warn('[OLearnCloud] sync error:', err);
        lastSyncError = (err && (err.code || err.message)) ? String(err.code || err.message) : 'unknown';
        syncStatus = 'error';
        renderAllBars();
      } finally {
        pullInFlight = null;
      }
    })();
    return pullInFlight;
  }

  async function pushNow() {
    if (!fb || !currentUser || !isActiveEnrolled()) return;
    syncStatus = 'syncing';
    renderAllBars();
    try {
      const { doc, setDoc, updateDoc } = fb.fsMod;
      const cfg = getConfiguredOffering();
      const snap = collectLocalSnapshot();
      const enrRef = doc(fb.db, 'offerings', cfg.id, 'enrollments', currentUser.uid);
      await updateDoc(enrRef, {
        studentName: String((cloudProfile && cloudProfile.studentName) || currentUser.displayName || '').slice(0, 40),
        email: String(currentUser.email || '').slice(0, 120),
        chapters: snap.chapters,
        interactions: snap.interactions,
        updatedAt: Date.now()
      });

      const uRef = doc(fb.db, 'users', currentUser.uid);
      const payload = buildUserPayload(currentUser, cloudProfile);
      await setDoc(uRef, payload, { merge: true });

      syncStatus = 'synced';
      lastSyncError = '';
      renderAllBars();
    } catch (err) {
      console.warn('[OLearnCloud] push error:', err);
      lastSyncError = (err && (err.code || err.message)) ? String(err.code || err.message) : 'unknown';
      syncStatus = 'error';
      renderAllBars();
    }
  }

  let castPushTimer = null;
  function saveCastToCloud(nextCast) {
    if (!fb || !currentUser || !nextCast || typeof nextCast !== 'object') return;
    writeLocalCast(nextCast);
    if (castPushTimer) clearTimeout(castPushTimer);
    castPushTimer = setTimeout(async () => {
      if (!fb || !currentUser) return;
      try {
        const { doc, setDoc } = fb.fsMod;
        await setDoc(doc(fb.db, 'users', currentUser.uid), {
          cast: sanitizeCast(nextCast),
          updatedAt: Date.now()
        }, { merge: true });
      } catch (err) {
        console.warn('[OLearnCloud] cast save error:', err);
      }
    }, 450);
  }

  function schedulePush(immediate) {
    if (!isActiveEnrolled()) return;
    if (pushTimer) clearTimeout(pushTimer);
    if (immediate) {
      pushNow();
      return;
    }
    pushTimer = setTimeout(() => { pushNow(); }, 3000);
  }

  async function signInWithGoogle() {
    const sdk = await loadSdk();
    const { GoogleAuthProvider, signInWithPopup } = sdk.authMod;
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    try {
      const res = await signInWithPopup(sdk.auth, provider);
      if (res && res.user) {
        currentUser = res.user;
        await pullAndMerge(res.user);
        if (!cloudProfile || !cloudProfile.studentIdLocked) {
          openBindModal();
        } else if (currentOffering && currentOffering.status === 'active' && !currentEnrollment && !isTeacherUser()) {
          openJoinModal();
        }
      }
    } catch (err) {
      const code = err && err.code ? err.code : '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') return;
      if (code === 'auth/unauthorized-domain') {
        alert('目前網域尚未加入 Firebase 授權網域（Authorized Domains），請聯絡老師於 Firebase Console 新增網域。');
      } else {
        alert('Google 登入失敗：' + (err.message || code || '請稍後再試'));
      }
    }
  }

  async function signOutUser() {
    if (!fb) return;
    if (pushTimer) { clearTimeout(pushTimer); await pushNow(); }
    await fb.authMod.signOut(fb.auth);
    currentUser = null;
    cloudProfile = null;
    currentOffering = null;
    currentEnrollment = null;
    syncStatus = 'idle';
    const cast = readLocalCast();
    if (cast.studentIdLocked) {
      delete cast.studentIdLocked;
      writeLocalCast(cast);
    }
    emitSynced('signout');
  }

  async function bindStudentId(rawId, rawName) {
    if (!fb || !currentUser) throw new Error('請先使用 Google 帳號登入。');
    if (cloudProfile && cloudProfile.studentIdLocked && cloudProfile.studentId) {
      throw new Error(`您的帳號已鎖定學號 ${cloudProfile.studentId}，無法自行修改。`);
    }
    const sid = String(rawId || '').trim().toUpperCase();
    const sname = String(rawName || '').trim();
    if (!/^[A-Z0-9_-]{3,24}$/.test(sid)) {
      throw new Error('學號格式須為 3–24 碼英數字（例如 D1234567）。');
    }
    if (!sname || sname.length > 40) {
      throw new Error('請輸入姓名（1–40 字）。');
    }

    const { doc, getDoc, writeBatch } = fb.fsMod;
    const idRef = doc(fb.db, 'student_ids', sid);
    const existing = await getDoc(idRef);
    if (existing.exists() && existing.data().uid !== currentUser.uid) {
      throw new Error(`學號 ${sid} 已被其他 Google 帳號綁定！若為本人誤綁，請聯絡老師後台解鎖。`);
    }

    const uRef = doc(fb.db, 'users', currentUser.uid);
    const nextProfile = {
      studentId: sid,
      studentName: sname,
      studentIdLocked: true,
      enrolledOfferings: (cloudProfile && cloudProfile.enrolledOfferings) || []
    };
    const payload = buildUserPayload(currentUser, nextProfile);
    payload.studentId = sid;
    payload.studentName = sname;
    payload.studentIdLocked = true;
    payload.cast = Object.assign({}, payload.cast, { studentNo: sid, studentName: sname, studentIdLocked: true });

    const batch = writeBatch(fb.db);
    if (!existing.exists()) {
      batch.set(idRef, {
        uid: currentUser.uid,
        email: String(currentUser.email || '').slice(0, 120),
        studentName: sname,
        lockedAt: Date.now()
      });
    }
    batch.set(uRef, payload, { merge: true });
    await batch.commit();

    cloudProfile = nextProfile;
    const cast = readLocalCast();
    cast.studentNo = sid;
    cast.studentName = sname;
    cast.studentIdLocked = true;
    writeLocalCast(cast);

    syncStatus = 'synced';
    emitSynced('bind');
    return nextProfile;
  }

  async function joinOffering(rawCode) {
    if (!fb || !currentUser) throw new Error('請先使用 Google 帳號登入。');
    if (!cloudProfile || !cloudProfile.studentIdLocked || !cloudProfile.studentId) {
      throw new Error('請先完成學號綁定，再加入本學期班級。');
    }
    const cfg = getConfiguredOffering();
    if (!cfg) throw new Error('此課程尚未設定學期班級代碼。');

    const { doc, getDoc, setDoc } = fb.fsMod;
    const offRef = doc(fb.db, 'offerings', cfg.id);
    const offSnap = await getDoc(offRef);
    if (!offSnap.exists()) {
      throw new Error(`班級 ${cfg.id} 尚未由老師啟用，請聯絡授課教師。`);
    }
    const offData = offSnap.data();
    currentOffering = Object.assign({ id: cfg.id }, offData);
    if (offData.status !== 'active') {
      throw new Error(`班級 ${cfg.id} 已封存，目前不開放加入。`);
    }

    const code = String(rawCode || '').trim().toUpperCase();
    if (!code) throw new Error('請輸入老師提供的班級加入碼（Join Code）。');
    const codeHash = await sha256Hex(code);
    if (offData.joinCodeHash && codeHash !== offData.joinCodeHash) {
      throw new Error('加入碼（Join Code）錯誤，請向老師確認後重試。');
    }

    const snap = collectLocalSnapshot();
    const now = Date.now();
    const enrRef = doc(fb.db, 'offerings', cfg.id, 'enrollments', currentUser.uid);
    const enrPayload = {
      uid: currentUser.uid,
      studentId: cloudProfile.studentId,
      studentName: cloudProfile.studentName || String(currentUser.displayName || '').slice(0, 40),
      email: String(currentUser.email || '').slice(0, 120),
      joinCodeHash: codeHash,
      enrolledAt: now,
      updatedAt: now,
      chapters: snap.chapters,
      interactions: snap.interactions,
      quizzes: {},
      submissions: {},
      grades: {}
    };
    await setDoc(enrRef, enrPayload);

    const nextEnrolled = Array.from(new Set([...(cloudProfile.enrolledOfferings || []), cfg.id]));
    cloudProfile.enrolledOfferings = nextEnrolled;
    await setDoc(doc(fb.db, 'users', currentUser.uid), { enrolledOfferings: nextEnrolled, updatedAt: now }, { merge: true });

    currentEnrollment = enrPayload;
    syncStatus = 'synced';
    emitSynced('join');
    return enrPayload;
  }

  async function recordQuiz(quizId, score, maxScore, meta) {
    if (!fb || !currentUser || !currentEnrollment || !currentOffering || currentOffering.status !== 'active') return false;
    const qid = String(quizId || '').trim();
    if (!qid) return false;
    const { doc, updateDoc } = fb.fsMod;
    const enrRef = doc(fb.db, 'offerings', currentOffering.id, 'enrollments', currentUser.uid);
    const prev = (currentEnrollment.quizzes && currentEnrollment.quizzes[qid]) || {};
    const m = (meta && typeof meta === 'object') ? meta : {};
    const entry = {
      score: Number(score || 0),
      maxScore: Number(maxScore || 100),
      attempts: Number(prev.attempts || 0) + 1,
      switchCount: Number(m.switchCount || 0),
      awaySeconds: Number(m.awaySeconds || 0),
      elapsedSec: Number(m.elapsedSec || 0),
      events: Array.isArray(m.events) ? m.events.slice(0, 30) : [],
      updatedAt: Date.now()
    };
    await updateDoc(enrRef, { [`quizzes.${qid}`]: entry, updatedAt: Date.now() });
    currentEnrollment.quizzes = Object.assign({}, currentEnrollment.quizzes || {}, { [qid]: entry });
    emitSynced('quiz');
    return true;
  }

  async function submitHomework(hwId, url, note) {
    if (!fb || !currentUser || !currentEnrollment || !currentOffering || currentOffering.status !== 'active') {
      throw new Error('請先登入並加入本學期班級後再繳交作業。');
    }
    const hid = String(hwId || '').trim();
    const u = String(url || '').trim();
    if (!hid || !u) throw new Error('請填寫作業編號與繳交連結。');
    const { doc, updateDoc } = fb.fsMod;
    const enrRef = doc(fb.db, 'offerings', currentOffering.id, 'enrollments', currentUser.uid);
    const entry = {
      url: u.slice(0, 500),
      note: String(note || '').trim().slice(0, 300),
      submittedAt: Date.now()
    };
    await updateDoc(enrRef, { [`submissions.${hid}`]: entry, updatedAt: Date.now() });
    currentEnrollment.submissions = Object.assign({}, currentEnrollment.submissions || {}, { [hid]: entry });
    emitSynced('homework');
    return entry;
  }

  async function submitCodingAssignment(problemId, payload) {
    if (!fb || !currentUser || !currentEnrollment || !currentOffering || currentOffering.status !== 'active') {
      return { synced: false, reason: 'not-enrolled' };
    }
    const pid = String(problemId || '').trim();
    if (!pid) return { synced: false, reason: 'invalid-id' };
    const { doc, updateDoc } = fb.fsMod;
    const enrRef = doc(fb.db, 'offerings', currentOffering.id, 'enrollments', currentUser.uid);
    const prev = (currentEnrollment.submissions && currentEnrollment.submissions[pid]) || {};
    const entry = {
      type: 'oj',
      code: String(payload.code || '').slice(0, 12000),
      verdict: String(payload.verdict || 'WA').slice(0, 16),
      score: Math.max(0, Math.min(100, Number(payload.score) || 0)),
      passedCount: Number(payload.passedCount) || 0,
      totalCount: Number(payload.totalCount) || 0,
      publicPassed: Number(payload.publicPassed) || 0,
      publicTotal: Number(payload.publicTotal) || 0,
      hiddenPassed: Number(payload.hiddenPassed) || 0,
      hiddenTotal: Number(payload.hiddenTotal) || 0,
      attempts: (Number(prev.attempts) || 0) + 1,
      bestScore: Math.max(Number(prev.bestScore) || 0, Number(payload.score) || 0),
      submittedAt: Date.now()
    };
    await updateDoc(enrRef, { [`submissions.${pid}`]: entry, updatedAt: Date.now() });
    currentEnrollment.submissions = Object.assign({}, currentEnrollment.submissions || {}, { [pid]: entry });
    emitSynced('oj-submission');
    return { synced: true, entry };
  }

  const VIEW_AS_STUDENT_KEY = 'nlh_admin_view_as_student';

  function isRealTeacher() {
    return !!(currentUser && String(currentUser.email || '').toLowerCase() === TEACHER_EMAIL);
  }

  function isViewingAsStudent() {
    if (!isRealTeacher()) return false;
    try { return sessionStorage.getItem(VIEW_AS_STUDENT_KEY) === '1'; } catch (_) { return false; }
  }

  function isTeacherUser() {
    return isRealTeacher() && !isViewingAsStudent();
  }

  function setViewAsStudent(asStudent) {
    if (!isRealTeacher()) return;
    try {
      if (asStudent) sessionStorage.setItem(VIEW_AS_STUDENT_KEY, '1');
      else sessionStorage.removeItem(VIEW_AS_STUDENT_KEY);
    } catch (_) {}
    emitSynced('role-switch');
  }

  async function listCourseOfferings(course) {
    const sdk = await loadSdk();
    const { collection, getDocs } = sdk.fsMod;
    const snap = await getDocs(collection(sdk.db, 'offerings'));
    const list = [];
    snap.forEach((d) => {
      const data = Object.assign({ id: d.id }, d.data());
      if (data.status === 'active' && (!course || data.course === course)) {
        list.push(data);
      }
    });
    list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    return list;
  }

  function ensureBindModal() {
    if (bindModalEl) return bindModalEl;
    injectStyles();
    const bd = document.createElement('div');
    bd.className = 'olc-backdrop';
    bd.innerHTML = `
      <div class="olc-modal" role="dialog" aria-modal="true" aria-label="綁定並鎖定學號">
        <h3>🔒 綁定學號（跨課程共用身分）</h3>
        <p>每個 Google 帳號僅需綁定<strong>一次</strong>學號，送出後將<strong>永久鎖定不可自行修改</strong>，日後修習本網站所有課程皆共用此身分。</p>
        <div class="olc-field">
          <label for="olcInputId">學號（英文自動大寫，例：D1234567）</label>
          <input id="olcInputId" type="text" maxlength="24" autocomplete="off" placeholder="例：D1234567">
        </div>
        <div class="olc-field">
          <label for="olcInputName">顯示姓名（將用於成績與學習成就）</label>
          <input id="olcInputName" type="text" maxlength="40" autocomplete="off" placeholder="例：王小明">
        </div>
        <div class="olc-err" id="olcBindErr"></div>
        <div class="olc-modal-actions">
          <button type="button" class="olc-btn ghost" id="olcBindCancel">稍後再填</button>
          <button type="button" class="olc-btn primary" id="olcBindSubmit">🔒 確認綁定並鎖定</button>
        </div>
      </div>
    `;
    document.body.appendChild(bd);

    const idInput = bd.querySelector('#olcInputId');
    const nameInput = bd.querySelector('#olcInputName');
    const errEl = bd.querySelector('#olcBindErr');
    const cancelBtn = bd.querySelector('#olcBindCancel');
    const submitBtn = bd.querySelector('#olcBindSubmit');

    cancelBtn.addEventListener('click', () => bd.classList.remove('open'));
    bd.addEventListener('click', (e) => { if (e.target === bd) bd.classList.remove('open'); });
    [idInput, nameInput].forEach((inp) => {
      inp.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); submitBtn.click(); }
      });
    });
    submitBtn.addEventListener('click', async () => {
      errEl.textContent = '';
      submitBtn.disabled = true;
      submitBtn.textContent = '驗證鎖定中…';
      try {
        await bindStudentId(idInput.value, nameInput.value);
        bd.classList.remove('open');
        if (currentOffering && currentOffering.status === 'active' && !currentEnrollment && !isTeacherUser()) {
          openJoinModal();
        }
      } catch (e) {
        errEl.textContent = e.message || '綁定失敗，請再試一次。';
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = '🔒 確認綁定並鎖定';
      }
    });

    bindModalEl = bd;
    return bd;
  }

  function openBindModal() {
    const bd = ensureBindModal();
    const cast = readLocalCast();
    bd.querySelector('#olcInputId').value = (cast.studentNo || '').toUpperCase();
    bd.querySelector('#olcInputName').value = cast.studentName || (currentUser && currentUser.displayName) || '';
    bd.querySelector('#olcBindErr').textContent = '';
    bd.classList.add('open');
  }

  function ensureJoinModal() {
    if (joinModalEl) return joinModalEl;
    injectStyles();
    const bd = document.createElement('div');
    bd.className = 'olc-backdrop';
    bd.innerHTML = `
      <div class="olc-modal" role="dialog" aria-modal="true" aria-label="輸入加入碼加入本學期班級">
        <h3>🎓 加入本學期班級</h3>
        <p id="olcJoinDesc">請輸入授課老師公布的<strong>班級加入碼（Join Code）</strong>，加入後本學期的閱讀進度、測驗與作業將自動歸檔至該學期成績表。</p>
        <div class="olc-field">
          <label for="olcJoinCode">班級加入碼（不分大小寫）</label>
          <input id="olcJoinCode" type="text" maxlength="24" autocomplete="off" placeholder="例：PY1152">
        </div>
        <div class="olc-err" id="olcJoinErr"></div>
        <div class="olc-modal-actions">
          <button type="button" class="olc-btn ghost" id="olcJoinCancel">先旁聽瀏覽</button>
          <button type="button" class="olc-btn success" id="olcJoinSubmit">✅ 驗證並加入班級</button>
        </div>
      </div>
    `;
    document.body.appendChild(bd);

    const codeInput = bd.querySelector('#olcJoinCode');
    const errEl = bd.querySelector('#olcJoinErr');
    const cancelBtn = bd.querySelector('#olcJoinCancel');
    const submitBtn = bd.querySelector('#olcJoinSubmit');

    cancelBtn.addEventListener('click', () => bd.classList.remove('open'));
    bd.addEventListener('click', (e) => { if (e.target === bd) bd.classList.remove('open'); });
    codeInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); submitBtn.click(); }
    });
    submitBtn.addEventListener('click', async () => {
      errEl.textContent = '';
      submitBtn.disabled = true;
      submitBtn.textContent = '驗證加入碼…';
      try {
        await joinOffering(codeInput.value);
        bd.classList.remove('open');
      } catch (e) {
        errEl.textContent = e.message || '加入失敗，請確認加入碼是否正確。';
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = '✅ 驗證並加入班級';
      }
    });

    joinModalEl = bd;
    return bd;
  }

  function openJoinModal() {
    const cfg = getConfiguredOffering();
    const bd = ensureJoinModal();
    const label = (currentOffering && currentOffering.title) || (cfg && cfg.title) || (cfg && cfg.id) || '本學期班級';
    bd.querySelector('#olcJoinDesc').innerHTML = `班級：<strong>${label}</strong>（<code>${cfg ? cfg.id : ''}</code>）。請輸入授課老師公布的<strong>班級加入碼（Join Code）</strong>以加入修課名單。`;
    bd.querySelector('#olcJoinCode').value = '';
    bd.querySelector('#olcJoinErr').textContent = '';
    bd.classList.add('open');
    setTimeout(() => { try { bd.querySelector('#olcJoinCode').focus(); } catch (_) {} }, 50);
  }

  function renderBar(el) {
    const mode = el.getAttribute('data-olc-mode') || 'compact';
    const cfg = getConfiguredOffering();

    if (!currentUser) {
      if (mode === 'navbar') {
      const navName = locked
        ? `${cloudProfile.studentId}${cloudProfile.studentName ? ' ' + cloudProfile.studentName : ''}`
        : (currentUser.displayName || currentUser.email || '已登入');
      const navAvatar = `<button type="button" class="olc-nav-avatar" data-olc-avatar-signout title="點擊頭像登出（${currentUser.email || ''}）">${currentUser.photoURL ? `<img src="${currentUser.photoURL}" alt="">` : initial}</button>`;
      let navJoin = '';
      if (cfg && currentOffering && currentOffering.status !== 'archived' && !currentEnrollment && !teacher) {
        navJoin = locked
          ? `<button type="button" class="olc-nav-btn primary" data-olc-join>🎓 加入本班</button>`
          : `<button type="button" class="olc-nav-btn warn" data-olc-bind>🔒 綁定學號</button>`;
      }
      const navTeacher = (teacher && cfg)
        ? `<a class="olc-nav-btn warn" href="${cfg.adminUrl}${currentOffering ? '?offering=' + encodeURIComponent(cfg.id) : ''}" target="_blank" rel="noopener">⚙️ ${currentOffering ? '管理本班' : '教師後台'}</a>`
        : '';
      const navRole = realTeacher
        ? (viewingStudent
          ? `<button type="button" class="olc-nav-btn warn" data-olc-toggle-role="teacher" title="切回管理者／教師視角">👩‍🏫 返回教師視角</button>`
          : `<button type="button" class="olc-nav-btn" data-olc-toggle-role="student" title="以一般學生視角預覽此頁面">🧑‍🎓 學生視角</button>`)
        : '';
      el.innerHTML = `
        <div class="olc-nav-wrap">
          ${navJoin}
          ${navTeacher}
          ${navRole}
          <div class="olc-nav-user" title="${currentUser.email || ''}">
            ${navAvatar}
            <span class="olc-nav-name">${navName}</span>
            <button type="button" class="olc-nav-signout" data-olc-signout title="登出目前帳號（${currentUser.email || ''}）">登出</button>
          </div>
        </div>
      `;
    } else if (mode === 'banner') {
        const termLabel = cfg ? cfg.id : '本學期課程';
        el.innerHTML = `
          <div class="olc-index-banner">
            <div class="olc-index-info">
              <span>📖 <strong>自由閱覽模式</strong>：您可直接觀看全部章節並作答練習（本機不跨裝置同步）。修課同學請加入 <strong>${termLabel}</strong> 以啟用雲端同步、隨堂小考與學習成就！</span>
            </div>
            <div class="olc-bar">
              <button type="button" class="olc-btn success" data-olc-signin>🎓 加入 ${termLabel}（Google 登入）</button>
            </div>
          </div>
        `;
      } else if (mode === 'navbar') {
        el.innerHTML = `<div class="olc-nav-wrap"><button type="button" class="olc-nav-btn primary" data-olc-signin title="使用 Google 帳號登入以同步雲端進度並解鎖課程">🎓 Google 登入</button></div>`;
      } else {
        const termLabel = cfg ? `加入 ${cfg.id}` : '登入';
        el.innerHTML = `<button type="button" class="olc-btn success" data-olc-signin title="修課同學請登入並加入學期課程，以同步進度並解鎖學習成就">🎓 ${termLabel}</button>`;
      }
      return;
    }

    const initial = String((currentUser.displayName || currentUser.email || 'U')).trim().charAt(0).toUpperCase();
    const avatarBtn = `<button type="button" class="olc-avatar-btn" data-olc-avatar-signout title="點擊頭像登出（${currentUser.email || ''}）">${currentUser.photoURL ? `<img src="${currentUser.photoURL}" alt="">` : initial}</button>`;
    const locked = !!(cloudProfile && cloudProfile.studentIdLocked && cloudProfile.studentId);
    const idLabel = locked
      ? `🔒 ${cloudProfile.studentId}${cloudProfile.studentName ? ' ' + cloudProfile.studentName : ''}`
      : (currentUser.email || '已登入');
    const enrolled = isEnrolled();
    const teacher = isTeacherUser();
    const realTeacher = isRealTeacher();
    const viewingStudent = isViewingAsStudent();
    const offTitle = (currentOffering && currentOffering.title) || (cfg && cfg.title) || (cfg && cfg.id) || '';

    let statusPill = '';
    if (viewingStudent) {
      statusPill = enrolled
        ? `<span class="olc-pill warn" style="background:#fef3c7;color:#92400e;border-color:#f59e0b;">👀 學生視角（已加入）</span>`
        : `<span class="olc-pill warn" style="background:#fef3c7;color:#92400e;border-color:#f59e0b;">👀 學生視角（未加入 · 不同步）</span>`;
    } else if (enrolled) {
      const stCls = syncStatus === 'syncing' ? ' syncing' : (syncStatus === 'error' ? ' err' : '');
      const stTxt = syncStatus === 'syncing' ? '同步中…' : (syncStatus === 'error' ? ('同步異常' + (lastSyncError ? ` (${lastSyncError})` : '')) : '☁️ 進度已同步');
      statusPill = `<span class="olc-pill${stCls}">${stTxt}</span>`;
    } else if (teacher) {
      statusPill = `<span class="olc-pill term">👩‍🏫 管理者（全課程預設通行）</span>`;
    } else {
      statusPill = `<span class="olc-pill archived">📖 尚未加入課程（進度不同步）</span>`;
    }

    let offeringBadge = '';
    let joinBtn = '';
    if (cfg) {
      if (currentOffering) {
        const badgeTitle = mode === 'banner' && offTitle && offTitle !== cfg.id ? `${cfg.id} · ${offTitle}` : cfg.id;
        if (currentOffering.status === 'archived') {
          offeringBadge = `<span class="olc-pill archived">📦 ${badgeTitle}（已封存唯讀）</span>`;
        } else if (currentEnrollment || teacher) {
          offeringBadge = `<span class="olc-pill term">📍 ${badgeTitle}</span>`;
        } else if (locked) {
          offeringBadge = `<span class="olc-pill archived">📍 ${badgeTitle}</span>`;
          joinBtn = `<button type="button" class="olc-btn success" data-olc-join>🎓 加入 ${cfg.id}</button>`;
        } else {
          offeringBadge = `<span class="olc-pill archived">📍 ${badgeTitle}</span>`;
          joinBtn = `<button type="button" class="olc-btn warn" data-olc-bind>🔒 綁定學號以加入 ${cfg.id}</button>`;
        }
      } else if (teacher) {
        offeringBadge = `<span class="olc-pill archived">⚠️ ${cfg.id} 尚未於後台建立</span>`;
      } else {
        offeringBadge = `<span class="olc-pill archived">⏳ ${cfg.id} 尚未開放加入</span>`;
      }
    }

    const certLink = (hasCourseAccess() && cfg && cfg.certUrl)
      ? `<a class="olc-btn primary" href="${cfg.certUrl}">🎖️ 學習成就</a>`
      : '';

    const teacherLink = (teacher && cfg)
      ? `<a class="olc-btn warn" href="${cfg.adminUrl}${currentOffering ? '?offering=' + encodeURIComponent(cfg.id) : ''}" target="_blank" rel="noopener">⚙️ ${currentOffering ? '管理本班' : '教師後台'}</a>`
      : '';

    const roleToggleBtn = realTeacher
      ? (viewingStudent
        ? `<button type="button" class="olc-btn warn" data-olc-toggle-role="teacher" title="切回管理者／教師視角">👩‍🏫 返回教師視角</button>`
        : `<button type="button" class="olc-btn" data-olc-toggle-role="student" title="以一般學生視角預覽此頁面">🧑‍🎓 切換學生視角</button>`)
      : '';

    const syncBtn = enrolled
      ? `<button type="button" class="olc-btn" data-olc-syncnow title="立即與雲端同步">🔄 立即同步</button>`
      : '';

    const signOutBtn = `<button type="button" class="olc-btn ghost" data-olc-signout title="登出目前帳號（${currentUser.email || ''}）">🚪 登出</button>`;

    if (mode === 'navbar') {
      const navName = locked
        ? `${cloudProfile.studentId}${cloudProfile.studentName ? ' ' + cloudProfile.studentName : ''}`
        : (currentUser.displayName || currentUser.email || '已登入');
      const navAvatar = `<button type="button" class="olc-nav-avatar" data-olc-avatar-signout title="點擊頭像登出（${currentUser.email || ''}）">${currentUser.photoURL ? `<img src="${currentUser.photoURL}" alt="">` : initial}</button>`;
      let navJoin = '';
      if (cfg && currentOffering && currentOffering.status !== 'archived' && !currentEnrollment && !teacher) {
        navJoin = locked
          ? `<button type="button" class="olc-nav-btn primary" data-olc-join>🎓 加入本班</button>`
          : `<button type="button" class="olc-nav-btn warn" data-olc-bind>🔒 綁定學號</button>`;
      }
      const navTeacher = (teacher && cfg)
        ? `<a class="olc-nav-btn warn" href="${cfg.adminUrl}${currentOffering ? '?offering=' + encodeURIComponent(cfg.id) : ''}" target="_blank" rel="noopener">⚙️ ${currentOffering ? '管理本班' : '教師後台'}</a>`
        : '';
      const navRole = realTeacher
        ? (viewingStudent
          ? `<button type="button" class="olc-nav-btn warn" data-olc-toggle-role="teacher" title="切回管理者／教師視角">👩‍🏫 返回教師視角</button>`
          : `<button type="button" class="olc-nav-btn" data-olc-toggle-role="student" title="以一般學生視角預覽此頁面">🧑‍🎓 學生視角</button>`)
        : '';
      el.innerHTML = `
        <div class="olc-nav-wrap">
          ${navJoin}
          ${navTeacher}
          ${navRole}
          <div class="olc-nav-user" title="${currentUser.email || ''}">
            ${navAvatar}
            <span class="olc-nav-name">${navName}</span>
            <button type="button" class="olc-nav-signout" data-olc-signout title="登出目前帳號（${currentUser.email || ''}）">登出</button>
          </div>
        </div>
      `;
    } else if (mode === 'banner') {
      el.innerHTML = `
        <div class="olc-index-banner">
          <div class="olc-index-info">
            ${avatarBtn}
            <span>${idLabel}</span>
            ${offeringBadge}
            ${statusPill}
          </div>
          <div class="olc-bar">
            ${joinBtn}
            ${certLink}
            ${teacherLink}
            ${roleToggleBtn}
            ${syncBtn}
            ${signOutBtn}
          </div>
        </div>
      `;
    } else {
      el.innerHTML = `
        <span class="olc-bar">
          ${joinBtn || offeringBadge}
          ${roleToggleBtn}
          ${avatarBtn}
        </span>
      `;
    }
  }

  function renderAllBars() {
    mountedContainers.forEach((el) => {
      if (document.body.contains(el)) renderBar(el);
    });
  }

  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-olc-signin]')) {
      e.preventDefault(); e.stopPropagation(); signInWithGoogle();
    } else if (e.target.closest('[data-olc-signout]')) {
      e.preventDefault(); e.stopPropagation(); signOutUser();
    } else if (e.target.closest('[data-olc-avatar-signout]')) {
      e.preventDefault(); e.stopPropagation();
      const who = currentUser ? (currentUser.email || currentUser.displayName || '目前帳號') : '目前帳號';
      if (confirm(`確定要登出 ${who} 嗎？`)) signOutUser();
    } else if (e.target.closest('[data-olc-bind]')) {
      e.preventDefault(); e.stopPropagation(); openBindModal();
    } else if (e.target.closest('[data-olc-join]')) {
      e.preventDefault(); e.stopPropagation(); openJoinModal();
    } else if (e.target.closest('[data-olc-syncnow]')) {
      e.preventDefault(); e.stopPropagation();
      if (currentUser) pullAndMerge(currentUser);
    } else if (e.target.closest('[data-olc-toggle-role]')) {
      e.preventDefault(); e.stopPropagation();
      const target = e.target.closest('[data-olc-toggle-role]').getAttribute('data-olc-toggle-role');
      setViewAsStudent(target === 'student');
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden' && currentUser && pushTimer) {
      clearTimeout(pushTimer);
      pushNow();
    }
  });

  let initialized = false;
  function initAuthListener() {
    if (initialized) return;
    initialized = true;
    injectStyles();
    loadSdk().then((sdk) => {
      sdk.authMod.onAuthStateChanged(sdk.auth, (user) => {
        currentUser = user || null;
        if (user) {
          pullAndMerge(user);
        } else {
          cloudProfile = null;
          currentEnrollment = null;
          syncStatus = 'idle';
          syncOfferingState(null).then(() => emitSynced('guest'));
        }
      });
    }).catch((err) => {
      console.warn('[OLearnCloud] SDK load failed:', err);
    });
  }

  window.OLearnCloud = {
    mount(elOrSelector, mode) {
      injectStyles();
      const el = typeof elOrSelector === 'string' ? document.querySelector(elOrSelector) : elOrSelector;
      if (!el) return;
      el.setAttribute('data-olc-mode', mode || 'compact');
      mountedContainers.add(el);
      renderBar(el);
      initAuthListener();
    },
    schedulePush,
    pushNow,
    saveCastToCloud,
    getUid: () => (currentUser ? currentUser.uid : ''),
    signIn: signInWithGoogle,
    signOut: signOutUser,
    openBindModal,
    openJoinModal,
    joinOffering,
    recordQuiz,
    submitHomework,
    submitCodingAssignment,
    sha256Hex,
    isSignedIn: () => !!currentUser,
    isTeacher: isTeacherUser,
    isRealTeacher,
    isViewingAsStudent,
    setViewAsStudent,
    listCourseOfferings,
    isEnrolled,
    isActiveEnrolled,
    hasCourseAccess,
    isStudentIdLocked: () => !!(cloudProfile && cloudProfile.studentIdLocked && cloudProfile.studentId),
    getOfferingConfig: getConfiguredOffering,
    getProfile: () => cloudProfile,
    getOffering: () => currentOffering,
    getEnrollment: () => currentEnrollment
  };
})();
