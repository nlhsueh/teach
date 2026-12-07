# Lab 02：語意化 HTML5 與原生互動元件實作手冊

> **課程名稱**：網頁程式設計（Web Programming） · Ch02 實作單元  
> **授課教師**：薛念林 教授（逢甲大學資訊工程學系）  
> **實作主題**：以零 `div`-soup 打造「逢甲校園科技研討會（FCU Campus Tech Symposium）」語意化互動網頁  
> **參考範例**：[點此開啟可執行完整 Demo](./demo/index.html)

---

## 🎯 1. 實作目標與學習成果 (Objectives)

完成本實作後，您將具備以下現代前端結構工程能力：

1. **建立標準文件骨架**：正確宣告 `<!DOCTYPE html>`、`lang="zh-Hant"`、UTF-8 編碼與響應式 `viewport`，避免瀏覽器退回怪異模式（Quirks Mode）。
2. **實踐完整語意地標架構**：靈活運用 `<header>`、`<nav>`、`<main>`、`<search>`、`<article>`、`<aside>`、`<footer>`，並維護嚴格循序的 `h1`–`h6` 標題階層。
3. **建構無障礙媒體與資料表格**：為 `<figure>`/`<figcaption>` 與首屏主視覺 `<img>` 配置 `alt`、`width`、`height` 與 `fetchpriority="high"`；以 `<caption>` 與 `<th scope>` 建構可被螢幕閱讀器正確朗讀的議程表。
4. **設計現代 HTML5 報名表單**：結合 `<fieldset>`、`<legend>`、顯式 `<label for>`、`inputmode`、`autocomplete`、`<datalist>` 與 `:user-invalid` 約束驗證。
5. **善用零套件原生互動 API**：實作 `<dialog>` 模態確認視窗（搭配 `<form method="dialog">` 與 `::backdrop`）、`[popover]` 非模態說明氣泡，以及 `<details name="faq">` 原生互斥手風琴。

---

## 🛠️ 2. 環境準備與目錄結構

本實驗不需要安裝任何第三方函式庫或框架，僅需現代瀏覽器（Chrome / Edge / Firefox / Safari）與文字編輯器（如 VS Code 搭配 Live Server 外掛，或直接以本機靜態伺服器預覽）。

| 檔案路徑 | 職責說明 |
| :--- | :--- |
| `demo/index.html` | 完整的語意化 HTML5 文件結構、表單與原生互動元件 |
| `demo/style.css` | 課程青綠色系樣式、`:user-invalid` 驗證回饋與 `::backdrop` |
| `demo/app.js` | 極簡 JavaScript：`.showModal()`、議程篩選與安全 DOM 預覽 |

---

## 📋 3. 分步驟實作指引 (Step-by-Step Guide)

### Step 1：建立 HTML5 標準骨架與八大地標結構

請先建立 `index.html`，放入標準文件宣告、跳至主內容連結（Skip Link）與完整語意地標，確保全頁僅有 **1 個 `<main>`** 與 **1 個主視圖 `<h1>`**。

```html
<!DOCTYPE html>
<html lang="zh-Hant">
<head>
  <meta charset="utf-8">
  <meta name="viewport"
        content="width=device-width, initial-scale=1.0">
  <title>逢甲校園科技研討會 | FCU Tech Symposium</title>
  <link rel="stylesheet" href="style.css">
  <script src="app.js" defer></script>
</head>
<body>
  <a class="skip-link" href="#main-content">跳至主要內容</a>

  <header class="site-header">
    <p class="brand"><strong>FCU Tech Symposium</strong></p>
    <nav aria-label="主導覽">
      <ul>
        <li><a href="#overview">活動簡介</a></li>
        <li><a href="#schedule">議程查詢</a></li>
        <li><a href="#register">線上報名</a></li>
        <li><a href="#faq">常見問題</a></li>
      </ul>
    </nav>
    <button type="button" id="open-guide-btn">報到須知</button>
  </header>
```

> 💡 **檢查要點**：頂部「報到須知」為開啟對話框的頁內動作，因此必須使用 `<button type="button">`，而非 `<a href="#">` 或 `<div onclick>`。

---

### Step 2：撰寫主視覺 `<figure>` 與 Core Web Vitals 影像屬性

在 `<main id="main-content">` 的 `<article id="overview">` 內加入 `<h1>` 主標題與主視覺 `<figure>`。由於主視覺位於首屏（Above-the-fold），務必加上固有 `width`/`height`（防止 CLS）與 `fetchpriority="high"`（加速 LCP），**嚴禁加入 `loading="lazy"`**。

```html
<figure class="hero-figure">
  <img
    src="hero-landmarks.svg"
    alt="HTML5 地標架構：header、main、aside 與 footer"
    width="800"
    height="300"
    fetchpriority="high">
  <figcaption>
    圖 1：本研討會網站採用的標準 HTML5 語意地標階層。
  </figcaption>
</figure>
```

---

### Step 3：建立 `<search>` 篩選列與無障礙資料表格 `<table>`

使用 HTML Living Standard 原生的 `<search>` 元素包覆篩選表單（`method="get"`），並為議程表格補齊 `<caption>`、`<thead>`、`<tbody>` 與 `<th scope="col|row">`：

```html
<search aria-label="篩選研討會議程">
  <form id="search-form" action="#schedule" method="get">
    <label for="session-query">搜尋議程關鍵字</label>
    <input type="search" id="session-query" name="q"
           autocorrect="off" spellcheck="false">
    <button type="submit">篩選</button>
    <button type="button" id="clear-search-btn">清除</button>
  </form>
</search>

<table>
  <caption>2026 逢甲校園科技研討會全天議程表</caption>
  <thead>
    <tr>
      <th scope="col">時段</th>
      <th scope="col">議程主題</th>
      <th scope="col">講者</th>
    </tr>
  </thead>
  <tbody id="schedule-body">
    <tr>
      <th scope="row">09:30–10:30</th>
      <td>語意化 HTML5 與現代文件結構</td>
      <td>薛念林 教授</td>
    </tr>
  </tbody>
</table>
```

---

### Step 4：建置現代無障礙報名表單與 `[popover]` 說明卡

本步驟實踐表單四大最佳實務：

1. 使用 `<fieldset>` 與 `<legend>` 將相關輸入欄位分組。
2. 每個輸入框均具顯式 `<label for="id">`，並以 `aria-describedby` 連結常駐格式提示。
3. 整合 `autocomplete`、`inputmode`、`pattern` 與 `<datalist>` 建議清單（注意：手機與學號**不使用 `type="number"`**）。
4. 在學號欄位旁配置原生非模態 `[popover]` 說明按鈕，零 JavaScript 即可切換並支援點擊外部自動關閉。

```html
<fieldset>
  <legend>參與者基本資料</legend>

  <label for="student-id">學號或識別代碼 *</label>
  <button type="button" popovertarget="sid-help">
    ℹ️ 格式說明
  </button>
  <input type="text" id="student-id" name="studentId"
         pattern="[A-Za-z]\d{7}" required
         autocorrect="off" spellcheck="false"
         aria-describedby="sid-hint">
  <small id="sid-hint">1 碼英文字母加 7 碼數字</small>

  <label for="department">所屬系所 *</label>
  <input type="text" id="department" name="department"
         list="dept-options" autocomplete="organization"
         required>
  <datalist id="dept-options">
    <option value="逢甲大學 資訊工程學系"></option>
    <option value="逢甲大學 電機工程學系"></option>
  </datalist>
</fieldset>

<section id="sid-help" popover="auto"
         aria-labelledby="sid-help-title">
  <h2 id="sid-help-title">學號格式說明</h2>
  <p>在校生請填 1 碼英文 + 7 碼數字（如 D1234567）。</p>
</section>
```

---

### Step 5：加入 `<dialog>` 模態確認視窗與互斥 `<details>` 手風琴

在表單送出前，我們透過 `<dialog>` 搭配 `.showModal()` 顯示報名摘要，並以 `<form method="dialog">` 原生關閉視窗與回傳使用者選擇：

```html
<dialog id="preview-dialog" closedby="any"
        aria-labelledby="preview-title">
  <h1 id="preview-title">請確認您的報名資料</h1>
  <dl id="preview-list"></dl>
  <form method="dialog">
    <button value="edit">返回修改</button>
    <button value="confirm" autofocus>確認完成報名</button>
  </form>
</dialog>

<section id="faq" aria-labelledby="faq-heading">
  <h2 id="faq-heading">常見問題</h2>
  <details name="faq" open>
    <summary>為什麼不需 JS 套件就能實作手風琴？</summary>
    <p>相同 name 屬性的 details 元素可由瀏覽器原生互斥展開。</p>
  </details>
  <details name="faq">
    <summary>報到當天需要攜帶什麼證件？</summary>
    <p>請攜帶學生證於 09:00 前至人言大樓報到。</p>
  </details>
</section>
```

> ⚠️ **無障礙規範提醒**：請勿在 `<summary>` 內放入 `<h3>` 等標題標籤，亦勿在 `<dialog>` 上重複加寫 `role="dialog"` 或 `aria-modal="true"`。

---

### Step 6：撰寫極簡且安全的 `app.js` 與 `:user-invalid` CSS

在 `style.css` 中，為原生元件加上防止背景穿透捲動與不干擾初始載入的驗證樣式：

```css
input:user-invalid {
  border-color: #b91c1c;
  background: #fef2f2;
}

dialog:modal {
  overscroll-behavior: contain;
}

dialog::backdrop {
  background: rgba(15, 23, 42, 0.55);
  overflow: hidden;
  overscroll-behavior: contain;
}
```

在 `app.js` 中，嚴格使用 `addEventListener()` 與 `replaceChildren()`（**禁止 `innerHTML`** 以防 XSS），並在讀取 `dialog.returnValue` 後立即重設為空字串：

```js
regForm.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!regForm.checkValidity()) {
    regForm.reportValidity();
    return;
  }
  const data = new FormData(regForm);
  const dt = document.createElement('dt');
  dt.textContent = '姓名';
  const dd = document.createElement('dd');
  dd.textContent = String(data.get('fullName'));
  previewList.replaceChildren(dt, dd);
  previewDialog.showModal();
});

previewDialog.addEventListener('close', () => {
  const choice = previewDialog.returnValue;
  previewDialog.returnValue = '';
  if (choice === 'confirm') {
    formResult.textContent = '已完成研討會報名！';
    formResult.hidden = false;
  }
});
```

---

## ✅ 4. 驗收檢查表 (Verification Checklist)

請依序在瀏覽器執行以下四項工程驗證，全部通過即完成本週實驗：

| 驗收項目 | 驗證方式 | 預期結果 |
| :--- | :--- | :--- |
| **1. Accessibility Tree 地標檢查** | 開啟 Chrome DevTools ➔ Elements ➔ 切換右側 **Accessibility Tree** | 清楚列出 `banner`、`navigation`、`main`、`search`、`complementary`、`contentinfo` |
| **2. 純鍵盤全流程操作** | 拔除滑鼠，僅用 `Tab`、`Shift+Tab`、`Enter`、`Space`、`Esc` | 可展開 Popover、填表、開啟 Modal 並確認焦點受困於對話框內；按 `Esc` 後焦點回到觸發按鈕 |
| **3. 約束驗證體驗檢查** | 重新整理頁面觀察表單，再輸入錯誤學號後離開欄位 | 頁面剛載入時**不可**出現紅框；輸入錯誤後離開欄位才觸發 `:user-invalid` |
| **4. 語法與 Lighthouse 稽核** | 執行 Chrome DevTools ➔ Lighthouse（勾選 Accessibility） | 無障礙分數達 **95 分以上**，無缺少 `alt`、標籤未綁定或跳級標題警告 |

---

## 🚀 5. 延伸挑戰任務 (Bonus Challenges)

1. **漸進增強偵測**：嘗試在 DevTools 模擬不支援 `closedby` 的環境，驗證 `app.js` 中的座標判斷邏輯是否能在「點擊遮罩外部」時關閉對話框，且不會在「拖曳選取文字跨到遮罩放開」時誤關視窗。
2. **新增 `<picture>` 響應式場地照**：在 `<aside>` 中新增一張場地示意圖，利用 `<picture>` 搭配 `<source type="image/avif">`、`<source type="image/webp">` 與 `loading="lazy"` 完成次世代格式漸進降級。
3. **W3C 線上驗證**：將您撰寫的 `index.html` 貼上至 [W3C Nu Html Checker](https://validator.w3.org/nu/)，確認達成 **0 Errors, 0 Warnings**。

---

## 🤖 6. AI 與 Antigravity 實戰練習（`html-a11y` Rule）

1. **建立無障礙規則檔**：在專案 `.agents/rules/html-a11y.md` 寫下 4 條紅線：
   - 必須使用語意地標（`<header>`、`<nav>`、`<main>`、`<footer>`）與單一 `<h1>`。
   - 嚴禁 `<div onclick>`；表單內非送出鈕一律標註 `type="button"`。
   - 對話框優先使用 `<dialog>`，手風琴使用 `<details name="...">`。
   - 麵包屑導覽必須使用 `<nav aria-label="Breadcrumb"><ol>` 與 `aria-current="page"`。
2. **重構與人工驗證**：利用 Antigravity Inline Command (`Cmd+I` / `Ctrl+I`) 請 AI 將一段充滿 `<div>` 的舊網頁重構為語意 HTML5，接著親自開啟 DevTools **Accessibility Tree** 與鍵盤 `Tab` 驗證 AI 是否有遺漏任何 `<label>` 或焦點陷阱。
