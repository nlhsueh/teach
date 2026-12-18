/* Single source of truth for Python active term offering & 12-chapter catalog */
(function () {
  const STORAGE_KEY = 'nlh_active_offering_python';
  const DEFAULT_OFFERING = {
    id: 'FCU-115w-PY',
    course: 'python',
    term: 'FCU-115w',
    title: 'Python 程式設計與 AI 應用 (115w)'
  };

  const chapters = [
    { id: 'py01_intro.html', num: 'Ch 01', code: 'PY-CH01', title: '導論：AI 時代的程式思維、Python 特色與開發環境' },
    { id: 'py02_basics.html', num: 'Ch 02', code: 'PY-CH02', title: '基本元素：變數型態、算數、字串、邏輯與檔案讀寫' },
    { id: 'py03_control_flow.html', num: 'Ch 03', code: 'PY-CH03', title: '流程控制：分支判斷、迴圈與底層慣用法' },
    { id: 'py04_containers.html', num: 'Ch 04', code: 'PY-CH04', title: '資料容器：List、Tuple、Dict 與 Set' },
    { id: 'py05_functions_modules.html', num: 'Ch 05', code: 'PY-CH05', title: '函式與模組化設計' },
    { id: 'py06_problem_solving.html', num: 'Ch 06', code: 'PY-CH06', title: '綜合實戰解題：從需求分析到程式架構' },
    { id: 'py07_system_decomposition.html', num: 'Ch 07', code: 'PY-CH07', title: '大型系統多層功能分解' },
    { id: 'py08_oop_basics.html', num: 'Ch 08', code: 'PY-CH08', title: '物件導向程式設計（OOP）基礎' },
    { id: 'py09_oop_cafe_redesign.html', num: 'Ch 09', code: 'PY-CH09', title: '用 OOP 重構咖啡廳系統' },
    { id: 'py10_data_api.html', num: 'Ch 10', code: 'PY-CH10', title: '資料持久化與網路 API 串接' },
    { id: 'py11_data_science.html', num: 'Ch 11', code: 'PY-CH11', title: '科學運算與資料視覺化（NumPy / Pandas / Matplotlib）' },
    { id: 'py12_ai_app.html', num: 'Ch 12', code: 'PY-CH12', title: 'AI 應用開發實戰：Gemini API 與智慧點餐系統' }
  ];

  // Resolve active offering ID from ?offering=... or saved selection or default
  let activeId = DEFAULT_OFFERING.id;
  try {
    const urlId = new URLSearchParams(location.search).get('offering');
    if (urlId && /^[A-Za-z0-9_-]{3,40}$/.test(urlId.trim())) {
      activeId = urlId.trim();
      localStorage.setItem(STORAGE_KEY, activeId);
    } else {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && /^[A-Za-z0-9_-]{3,40}$/.test(saved.trim())) {
        activeId = saved.trim();
      }
    }
  } catch (_) {}

  const isInSubdir = /\/(Slide|Handout|Code)\//.test(location.pathname);
  const rootPrefix = isInSubdir ? '../../' : '../';
  const pyPrefix = isInSubdir ? '../' : './';

  window.OLEARN_OFFERING = {
    id: activeId,
    course: DEFAULT_OFFERING.course,
    term: activeId === DEFAULT_OFFERING.id ? DEFAULT_OFFERING.term : '',
    title: activeId === DEFAULT_OFFERING.id ? DEFAULT_OFFERING.title : activeId,
    adminUrl: rootPrefix + 'admin/teacher.html',
    certUrl: pyPrefix + 'certificate.html',
    chapters
  };

  window.NLH_SET_ACTIVE_OFFERING = function (oid) {
    if (!oid || !/^[A-Za-z0-9_-]{3,40}$/.test(String(oid).trim())) return;
    const clean = String(oid).trim();
    try { localStorage.setItem(STORAGE_KEY, clean); } catch (_) {}
    const url = new URL(location.href);
    url.searchParams.set('offering', clean);
    location.href = url.toString();
  };
})();
