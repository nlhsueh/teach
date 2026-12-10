/**
 * SE Slide Video Map (Zero-CORS JS registry for both file:// and GitHub Pages)
 * Auto-extracted from SE/index.html for all SE chapters (Ch 1–Ch 8).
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
  "1": {
    "summarySection": "1.9",
    "sections": {
      "1.1": {
        "yt": "qQ0xS7vsJus",
        "dur": "4m",
        "titleEn": "1.1 Software Changes the World",
        "titleZh": "1.1 軟體改變世界",
        "slides": {}
      },
      "1.2": {
        "yt": "ZMrPIBImYpg",
        "dur": "4m",
        "titleEn": "1.2 The Software Crisis",
        "titleZh": "1.2 軟體危機的起源",
        "slides": {}
      },
      "1.3": {
        "yt": "hALiPE66cbg",
        "dur": "5m",
        "titleEn": "1.3 What is Software?",
        "titleZh": "1.3 何謂軟體？(IEEE 四大支柱)",
        "slides": {}
      },
      "1.4": {
        "yt": "isB6P039E9k",
        "dur": "4m",
        "titleEn": "1.4 What is Engineering?",
        "titleZh": "1.4 何謂工程？(約束與資源權衡)",
        "slides": {}
      },
      "1.5": {
        "yt": "otR3x8qHrM4",
        "dur": "13m",
        "titleEn": "1.5 What is Software Engineering?",
        "titleZh": "1.5 何謂軟體工程？(四大核心活動)",
        "slides": {}
      },
      "1.6": {
        "yt": "DkLYddWyhYY",
        "dur": "7m",
        "titleEn": "1.6 Software Quality Model (ISO 25010)",
        "titleZh": "1.6 軟體品質模型 (ISO/IEC 25010)",
        "slides": {}
      },
      "1.7": {
        "yt": "67_uo0aMnh8",
        "dur": "8m",
        "titleEn": "1.7 Professional Ethics & Dark Patterns",
        "titleZh": "1.7 專業倫理、社會責任與黑暗模式",
        "slides": {}
      },
      "1.8": {
        "yt": "2skdLdQj15I",
        "dur": "13m",
        "titleEn": "1.8 AI in Software Engineering",
        "titleZh": "1.8 軟體工程中的 AI 角色與 Vibe Coding",
        "slides": {}
      },
      "1.9": {
        "yt": "0U8z1wxEwRY",
        "dur": "3m",
        "titleEn": "1.9 FAQ & Conceptual Recap",
        "titleZh": "1.9 常見問題 (FAQ) 與重點總結",
        "slides": {}
      }
    }
  },
  "2": {
    "summarySection": "2.10",
    "sections": {
      "2.1": {
        "yt": "xouGTUPBZVc",
        "dur": "6m",
        "titleEn": "2.1 Process & Process Models",
        "titleZh": "2.1 軟體開發流程與流程模型全景",
        "slides": {}
      },
      "2.2": {
        "yt": "Kwr1qy73S5o",
        "dur": "8m",
        "titleEn": "2.2 Plan-Driven Paradigms: Waterfall & V-Model",
        "titleZh": "2.2 計畫驅動範式：瀑布模型與 V-模型",
        "slides": {}
      },
      "2.3": {
        "yt": "x-tkOxk7Ans",
        "dur": "7m",
        "titleEn": "2.3 Incremental & Iterative Development",
        "titleZh": "2.3 增量與疊代開發 (Incremental & Iterative)",
        "slides": {}
      },
      "2.4": {
        "yt": "jGUdVo41rn4",
        "dur": "5m",
        "titleEn": "2.4 The Mindset Shift: Agile Philosophy",
        "titleZh": "2.4 思維轉變：敏捷宣言與哲學",
        "slides": {}
      },
      "2.5": {
        "yt": "WSFhn3MsabI",
        "dur": "6m",
        "titleEn": "2.5 Agile Project Management: Scrum & Kanban",
        "titleZh": "2.5 敏捷專案管理：Scrum 與看板 (Kanban)",
        "slides": {}
      },
      "2.6": {
        "yt": "a9edM0MWGoM",
        "dur": "6m",
        "titleEn": "2.6 The Hidden Cost of Speed: Technical Debt",
        "titleZh": "2.6 速度背後的隱形成本：技術債",
        "slides": {}
      },
      "2.7": {
        "yt": "dBKpYeCbmek",
        "dur": "7m",
        "titleEn": "2.7 Extreme Programming (XP) & TDD",
        "titleZh": "2.7 卓越技術紀律：極限編程 (XP) 與 TDD",
        "slides": {}
      },
      "2.8": {
        "yt": "vNCGKSHwl_U",
        "dur": "7m",
        "titleEn": "2.8 Systems & Culture: DevOps & CI/CD",
        "titleZh": "2.8 系統架構與協同文化：DevOps 與 CI/CD",
        "slides": {}
      },
      "2.9": {
        "yt": "W5IcepqQxT8",
        "dur": "10m",
        "titleEn": "2.9 AI Spec-Driven Process & Engineering Harness",
        "titleZh": "2.9 AI 規格驅動流程與工程安全裝備",
        "slides": {}
      },
      "2.10": {
        "yt": "f2UAp-SqP4k",
        "dur": "2m",
        "titleEn": "2.10 Conceptual Recap & References",
        "titleZh": "2.10 重點總結、互動填空與經典文獻",
        "slides": {}
      }
    }
  },
  "3": {
    "sections": {
      "3.1": {
        "yt": "j91zj7_v524",
        "dur": "7m",
        "titleEn": "3.1 Foundations of Requirements Engineering",
        "titleZh": "3.1 需求工程基礎與需求層次",
        "slides": {}
      },
      "3.2": {
        "yt": "VSV6R5MSId0",
        "dur": "7m",
        "titleEn": "3.2 Stakeholders & Requirements Classification",
        "titleZh": "3.2 利害關係人與需求分類",
        "slides": {}
      },
      "3.3": {
        "yt": "9NCxKVZwxl0",
        "dur": "12m",
        "titleEn": "3.3 Non-Functional Requirements (NFR) & Metrics",
        "titleZh": "3.3 非功能性需求 (NFR) 與量化指標",
        "slides": {}
      },
      "3.4": {
        "yt": "QddsmX7nJ9w",
        "dur": "20m",
        "titleEn": "3.4 Requirements Elicitation & Modeling",
        "titleZh": "3.4 需求擷取技術與 UML 使用案例塑模",
        "slides": {}
      },
      "3.5": {
        "yt": "QrZm4cvdgHQ",
        "dur": "5m",
        "titleEn": "3.5 Requirements Validation & Change Management",
        "titleZh": "3.5 需求驗證五大支柱與變更管理",
        "slides": {}
      },
      "3.6": {
        "yt": "NwPvmrADwuc",
        "dur": "6m",
        "titleEn": "3.6 AI in Requirements Engineering",
        "titleZh": "3.6 AI 賦能需求工程與人機協同",
        "slides": {}
      },
      "3.7": {
        "yt": "SVkh7-7_OPE",
        "dur": "2m",
        "titleEn": "3.7 Conceptual Recap & References",
        "titleZh": "3.7 核心觀念統整與參考文獻",
        "slides": {}
      }
    }
  },
  "4": {
    "sections": {
      "4.1": {
        "yt": "2xL61w0cqy8",
        "dur": "7m",
        "titleEn": "4.1 Foundations of System Modeling",
        "titleZh": "4.1 系統塑模基礎與四大塑模視角",
        "slides": {}
      },
      "4.2": {
        "yt": "V6ShcgHvDCk",
        "dur": "6m",
        "titleEn": "4.2 The Unified Modeling Language (UML)",
        "titleZh": "4.2 統一塑模語言 (UML) 與三巨頭演進",
        "slides": {}
      },
      "4.3": {
        "yt": "xx2_el6eoY4",
        "dur": "15m",
        "titleEn": "4.3 Functional & Use Case Models",
        "titleZh": "4.3 功能與使用案例模型 (Use Case)",
        "slides": {}
      },
      "4.4": {
        "yt": "J8eC-p4U9hQ",
        "dur": "18m",
        "titleEn": "4.4 Structural & Class Models",
        "titleZh": "4.4 結構與類別模型 (Class Diagram)",
        "slides": {}
      },
      "4.5": {
        "yt": "bcVzASRUc6c",
        "dur": "18m",
        "titleEn": "4.5 Interaction & Sequence Diagrams",
        "titleZh": "4.5 互動與循序圖 (Sequence Diagram)",
        "slides": {}
      },
      "4.6": {
        "yt": "6X3Krg18Ydc",
        "dur": "16m",
        "titleEn": "4.6 Process & Activity Diagrams",
        "titleZh": "4.6 流程與活動圖 (Activity Diagram)",
        "slides": {}
      },
      "4.7": {
        "yt": "xd2iLWNJMh8",
        "dur": "20m",
        "titleEn": "4.7 Behavioral & State Machine Models",
        "titleZh": "4.7 行為與狀態機模型 (State Machine)",
        "slides": {}
      },
      "4.8": {
        "yt": "sVHj8xPYXBM",
        "dur": "10m",
        "titleEn": "4.8 Text-Based Modeling with PlantUML",
        "titleZh": "4.8 PlantUML 文字化架構塑模",
        "slides": {}
      },
      "4.9": {
        "yt": "iL79E2QPQMY",
        "dur": "13m",
        "titleEn": "4.9 Conceptual Recap & Activity Solutions",
        "titleZh": "4.9 觀念回顧、演練解析與參考文獻",
        "slides": {}
      }
    }
  },
  "5": {
    "sections": {
      "5.1": {
        "yt": "XgWAMziQcvk",
        "dur": "11m",
        "titleEn": "5.1 Software Design Foundations & Process",
        "titleZh": "5.1 軟體設計導論、流程與設計規格",
        "slides": {}
      },
      "5.2": {
        "yt": "bCbtGfs4pO0",
        "dur": "7m",
        "titleEn": "5.2 Universal Design Principles",
        "titleZh": "5.2 核心設計原則：高凝聚與低耦合",
        "slides": {}
      },
      "5.3": {
        "yt": "Qr9_E96S0Xs",
        "dur": "23m",
        "titleEn": "5.3 Architectural Design: Patterns & UML",
        "titleZh": "5.3 階段一：架構設計、模式與巨觀 UML",
        "slides": {}
      },
      "5.4": {
        "yt": "MbDuzWsNpX4",
        "dur": "11m",
        "titleEn": "5.4 Interface & Contract Spec: DbC & UML",
        "titleZh": "5.4 階段二：介面契約規格 (DbC) 與組件圖",
        "slides": {}
      },
      "5.5": {
        "yt": "nzEFoO46P7U",
        "dur": "13m",
        "titleEn": "5.5 Component & OO Design: Patterns & SOLID",
        "titleZh": "5.5 階段三：SOLID 原則與物件導向設計",
        "slides": {}
      },
      "5.6": {
        "yt": "lt7WOd5Pvrg",
        "dur": "6m",
        "titleEn": "5.6 Data & Persistence Design: ERD & Polyglot",
        "titleZh": "5.6 階段四：資料持久化設計 (ERD 與多模態)",
        "slides": {}
      },
      "5.7": {
        "yt": "S8eqJgPxOCY",
        "dur": "2m",
        "titleEn": "5.7 AI-Augmented Software Design",
        "titleZh": "5.7 AI 賦能軟體設計與盲點防護",
        "slides": {}
      },
      "5.8": {
        "yt": "UFEcktrvzAc",
        "dur": "5m",
        "titleEn": "5.8 Synthesis & Literature",
        "titleZh": "5.8 核心概念統整、演習解析與文獻",
        "slides": {}
      }
    }
  },
  "6": {
    "summarySection": "6.6",
    "sections": {
      "6.1": {
        "yt": "YhWyHOvYvuc",
        "dur": "13m",
        "titleEn": "6.1 Foundations of User Experience (UX)",
        "titleZh": "6.1 使用者體驗基礎與諾曼門",
        "slides": {}
      },
      "6.2": {
        "yt": "T6tLwhqGx3U",
        "dur": "36m",
        "titleEn": "6.2 Nielsen's 10 Usability Heuristics",
        "titleZh": "6.2 尼爾森 10 大易用性啟發法則",
        "slides": {}
      },
      "6.3": {
        "yt": "xtbmMvn93Fo",
        "dur": "23m",
        "titleEn": "6.3 Tidwell Interaction & UI Patterns",
        "titleZh": "6.3 Tidwell 介面設計模式 (UI Patterns)",
        "slides": {}
      },
      "6.4": {
        "yt": "szsaGs_BbhM",
        "dur": "6m",
        "titleEn": "6.4 AI for UX (AI4UX)",
        "titleZh": "6.4 AI for UX (AI4UX)：RTCF 與多代理人原型",
        "slides": {}
      },
      "6.5": {
        "yt": "mkqu9XOyHHM",
        "dur": "12m",
        "titleEn": "6.5 UX for AI (UX4AI)",
        "titleZh": "6.5 UX for AI (UX4AI)：透明、可控與安全護欄",
        "slides": {}
      },
      "6.6": {
        "yt": "3OMTUid4lZs",
        "dur": "6m",
        "titleEn": "6.6 Evaluation & Synthesis",
        "titleZh": "6.6 啟發式評估、使用者測試與總結",
        "slides": {}
      }
    }
  },
  "7": {
    "sections": {
      "7.1": {
        "yt": "NxVfEuocYSU",
        "dur": "13m",
        "titleEn": "7.1 Foundations, Error-Fault-Failure & Oracles",
        "titleZh": "7.1 測試基礎、錯誤鏈與 Test Oracles",
        "slides": {}
      },
      "7.2": {
        "yt": "usdkW5_Yw6M",
        "dur": "4m",
        "titleEn": "7.2 Static Testing, Reviews & Inspection",
        "titleZh": "7.2 靜態測試、程式碼審查與正式檢視",
        "slides": {}
      },
      "7.3": {
        "yt": "v68h4ahhEu4",
        "dur": "14m",
        "titleEn": "7.3 Black-Box Testing: BVA & EP",
        "titleZh": "7.3 黑箱測試：邊界值 (BVA) 與等價分割 (EP)",
        "slides": {}
      },
      "7.4": {
        "yt": "aA48cUIc0To",
        "dur": "13m",
        "titleEn": "7.4 Pairwise, State-Based & PBT",
        "titleZh": "7.4 Pairwise、狀態測試與性質測試 (PBT)",
        "slides": {}
      },
      "7.5": {
        "yt": "ojTtfwJqK_c",
        "dur": "15m",
        "titleEn": "7.5 White-Box, Basis Path, MC/DC & Mutation",
        "titleZh": "7.5 白箱覆蓋率、基本路徑、MC/DC 與變異測試",
        "slides": {}
      }
    }
  },
  "8": {
    "summarySection": "8.6",
    "sections": {
      "8.1": {
        "yt": "MxwLAEfY6ZE",
        "dur": "2m",
        "titleEn": "8.1 Integration Testing Foundations & DI",
        "titleZh": "8.1 整合測試基礎、六大介面錯誤與建構子 DI",
        "slides": {}
      },
      "8.2": {
        "yt": "PIWXaA3H9kY",
        "dur": "2m",
        "titleEn": "8.2 Integration Strategies (Drivers & Stubs)",
        "titleZh": "8.2 四大整合策略（Driver 與 Stub）",
        "slides": {}
      },
      "8.3": {
        "yt": "8vCAXk_UcHc",
        "dur": "3m",
        "titleEn": "8.3 Test Doubles & Best Practices",
        "titleZh": "8.3 測試替身（Mock/Stub/Fake）與最佳實務",
        "slides": {}
      },
      "8.4": {
        "yt": "YbRD5Yatpjw",
        "dur": "1m",
        "titleEn": "8.4 System Testing Panorama, BDD & E2E",
        "titleZh": "8.4 系統測試全景：使用案例、BDD 與 Web E2E",
        "slides": {}
      },
      "8.5": {
        "yt": "rcppGBL9P90",
        "dur": "2m",
        "titleEn": "8.5 Non-Functional: Load, Security & RPO/RTO",
        "titleZh": "8.5 非功能性系統測試：效能、安全與 RPO/RTO",
        "slides": {}
      },
      "8.6": {
        "yt": "Y-hmsmQHjlA",
        "dur": "1m",
        "titleEn": "8.6 Acceptance Testing & Ch 8 Summary",
        "titleZh": "8.6 驗收測試（Alpha/Beta、UAT/OAT）與總結",
        "slides": {}
      }
    }
  }
});
