/* Web Programming offering configuration for OLearnCloud */
(function () {
  const STORAGE_KEY = 'nlh_active_offering_web';
  const DEFAULT_OFFERING = {
    id: 'FCU-115w-WEB',
    course: 'web',
    term: 'FCU-115w',
    title: '現代網頁程式設計 Modern Web Programming'
  };

  let activeId = DEFAULT_OFFERING.id;
  try {
    const urlId = new URLSearchParams(location.search).get('offering');
    if (urlId && /^[A-Za-z0-9_-]{3,40}$/.test(urlId.trim())) {
      activeId = urlId.trim();
      localStorage.setItem(STORAGE_KEY, activeId);
    } else {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && /^[A-Za-z0-9_-]{3,40}$/.test(saved.trim())) activeId = saved.trim();
    }
  } catch (_) {}

  window.OLEARN_OFFERING = {
    id: activeId,
    course: DEFAULT_OFFERING.course,
    term: activeId === DEFAULT_OFFERING.id ? DEFAULT_OFFERING.term : '',
    title: activeId === DEFAULT_OFFERING.id ? DEFAULT_OFFERING.title : activeId,
    adminUrl: '../admin/teacher.html',
    certUrl: '',
    chapters: [
      { id: 'ch01', num: 'Ch 01', code: 'WEB-CH01', title: '現代網頁開發導論、HTTP 與關鍵渲染路徑' },
      { id: 'ch02', num: 'Ch 02', code: 'WEB-CH02', title: '語意化 HTML5、表單與原生互動元件' }
    ]
  };
})();
