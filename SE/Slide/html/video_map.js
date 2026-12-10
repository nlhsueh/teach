/**
 * SE Slide Video Map (Zero-CORS JS registry for both file:// and GitHub Pages)
 *
 * Schema:
 *   window.SE_VIDEO_MAP[chapterNum] = {
 *     summarySection: "8.6", // optional fallback section for Chapter Summary slides
 *     sections: {
 *       "8.1": {
 *         yt: "<YouTube Video ID>",
 *         dur: "2m",
 *         titleEn: "...",
 *         titleZh: "...",
 *         // Optional per-slide timestamps (seconds) for precise slide-level jump:
 *         // slides: { "5": { start: 42, end: 95 } }
 *         slides: {}
 *       }
 *     }
 *   };
 */
window.SE_VIDEO_MAP = Object.assign(window.SE_VIDEO_MAP || {}, {
  "8": {
    summarySection: "8.6",
    sections: {
      "8.1": {
        yt: "MxwLAEfY6ZE",
        dur: "2m",
        titleEn: "8.1 Integration Testing Foundations & DI",
        titleZh: "8.1 整合測試基礎、六大介面錯誤與建構子 DI",
        slides: {}
      },
      "8.2": {
        yt: "PIWXaA3H9kY",
        dur: "2m",
        titleEn: "8.2 Integration Strategies (Drivers & Stubs)",
        titleZh: "8.2 四大整合策略（Driver 與 Stub）",
        slides: {}
      },
      "8.3": {
        yt: "8vCAXk_UcHc",
        dur: "3m",
        titleEn: "8.3 Test Doubles & Best Practices",
        titleZh: "8.3 測試替身（Mock/Stub/Fake）與最佳實務",
        slides: {}
      },
      "8.4": {
        yt: "YbRD5Yatpjw",
        dur: "1m",
        titleEn: "8.4 System Testing Panorama, BDD & E2E",
        titleZh: "8.4 系統測試全景：使用案例、BDD 與 Web E2E",
        slides: {}
      },
      "8.5": {
        yt: "rcppGBL9P90",
        dur: "2m",
        titleEn: "8.5 Non-Functional: Load, Security & RPO/RTO",
        titleZh: "8.5 非功能性系統測試：效能、安全與 RPO/RTO",
        slides: {}
      },
      "8.6": {
        yt: "Y-hmsmQHjlA",
        dur: "1m",
        titleEn: "8.6 Acceptance Testing & Ch 8 Summary",
        titleZh: "8.6 驗收測試（Alpha/Beta、UAT/OAT）與總結",
        slides: {}
      }
    }
  }
});
