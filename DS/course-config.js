/* DS (Data Structures in C) offering configuration for OLearnCloud */
(function () {
  const STORAGE_KEY = 'nlh_active_offering_ds';
  const DEFAULT_OFFERING = {
    id: 'FCU-115-2-DS',
    course: 'ds',
    term: 'FCU-115-2',
    title: '資料結構 Data Structures (C 語言)'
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
      { id: 'ch01', num: 'Ch 01', code: 'DS-CH01', title: '基本觀念、Big-O 與遞迴演算法' },
      { id: 'ch02', num: 'Ch 02', code: 'DS-CH02', title: '陣列、結構、多項式、稀疏矩陣與 KMP' }
    ]
  };
})();
