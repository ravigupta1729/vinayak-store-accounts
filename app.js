/**
 * Vinayak Store — Offline Bikram Sambat Calendar (Nepal Time NPT UTC+5:45)
 * Covers BS 2080 through BS 2095 (AD 2023 - 2039, 10+ years ahead statically).
 * Auto-updates every second and flips dates precisely at 00:00 Nepal Time.
 */
(function () {
  "use strict";

  // =========================================================================
  // 1. STATIC BIKRAM SAMBAT (BS) CALENDAR TABLE (2080 - 2095)
  //    Identical to apps-script/SetupAll7Sheets.gs and SheetAutomation.gs
  //    Anchor: BS 2080-01-01 = AD 2023-04-14 (Nepal Standard Time UTC+05:45)
  // =========================================================================
  const NPT_OFFSET_MS = (5 * 60 + 45) * 60 * 1000; // +05:45 = +345 minutes

  const BS_ANCHOR = {
    adYear: 2023,
    adMonth: 4,
    adDay: 14,
    bsYear: 2080
  };

  const BS_MONTH_DAYS = {
    2080: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 30],
    2081: [31, 31, 32, 32, 31, 30, 30, 30, 29, 30, 30, 30],
    2082: [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 30, 30],
    2083: [31, 31, 32, 31, 31, 30, 30, 30, 29, 30, 30, 30],
    2084: [31, 31, 32, 31, 31, 30, 30, 30, 29, 30, 30, 30],
    2085: [31, 32, 31, 32, 30, 31, 30, 30, 29, 30, 30, 30],
    2086: [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 30, 30],
    2087: [31, 31, 32, 31, 31, 31, 30, 30, 29, 30, 30, 30],
    2088: [30, 31, 32, 32, 30, 31, 30, 30, 29, 30, 30, 30],
    2089: [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 30, 30],
    2090: [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 30, 30],
    2091: [31, 31, 32, 31, 31, 31, 30, 30, 29, 30, 30, 30],
    2092: [31, 31, 32, 31, 31, 30, 30, 30, 29, 30, 30, 30],
    2093: [31, 31, 32, 31, 31, 30, 30, 30, 29, 30, 30, 30],
    2094: [31, 31, 32, 31, 31, 30, 30, 30, 29, 30, 30, 30],
    2095: [31, 31, 32, 31, 31, 30, 30, 30, 29, 30, 30, 30]
  };

  const BS_MONTHS_NE = [
    "बैशाख", "जेठ", "असार", "साउन", "भदौ", "असोज",
    "कात्तिक", "मंसिर", "पुस", "माघ", "फागुन", "चैत"
  ];

  const BS_MONTHS_EN = [
    "Baisakh", "Jestha", "Asar", "Shrawan", "Bhadra", "Ashwin",
    "Kartik", "Mangsir", "Poush", "Magh", "Falgun", "Chaitra"
  ];

  const WEEKDAYS_NE = [
    "आइतबार", "सोमबार", "मंगलबार", "बुधबार", "बिहिबार", "शुक्रबार", "शनिबार"
  ];

  const WEEKDAYS_EN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const AD_MONTHS_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const DEVANAGARI_DIGITS = ["०", "१", "२", "३", "४", "५", "६", "७", "८", "९"];

  function toDevanagari(value) {
    return String(value).replace(/[0-9]/g, function (d) {
      return DEVANAGARI_DIGITS[Number(d)];
    });
  }

  function pad2(n) {
    return n < 10 ? "0" + n : String(n);
  }

  /**
   * Computes current date/time strictly in Nepal Standard Time (UTC+05:45),
   * independent of the viewer's device timezone.
   */
  function getNepalNow() {
    const shifted = new Date(Date.now() + NPT_OFFSET_MS);
    return {
      adYear: shifted.getUTCFullYear(),
      adMonth: shifted.getUTCMonth() + 1, // 1..12
      adDay: shifted.getUTCDate(),
      weekdayIdx: shifted.getUTCDay(), // 0..6
      hours: shifted.getUTCHours(),
      minutes: shifted.getUTCMinutes(),
      seconds: shifted.getUTCSeconds()
    };
  }

  function adYmdToBs(adYear, adMonth, adDay, weekdayIdx) {
    const anchorUtc = Date.UTC(BS_ANCHOR.adYear, BS_ANCHOR.adMonth - 1, BS_ANCHOR.adDay);
    const targetUtc = Date.UTC(adYear, adMonth - 1, adDay);
    let diffDays = Math.floor((targetUtc - anchorUtc) / 86400000);
    if (diffDays < 0) return null;

    let year = BS_ANCHOR.bsYear;
    while (BS_MONTH_DAYS[year]) {
      const months = BS_MONTH_DAYS[year];
      for (let m = 0; m < 12; m++) {
        const daysInMonth = months[m];
        if (diffDays < daysInMonth) {
          return {
            year: year,
            month: m + 1,
            day: diffDays + 1,
            monthNameNe: BS_MONTHS_NE[m],
            monthNameEn: BS_MONTHS_EN[m],
            weekdayNe: WEEKDAYS_NE[weekdayIdx],
            weekdayEn: WEEKDAYS_EN[weekdayIdx]
          };
        }
        diffDays -= daysInMonth;
      }
      year += 1;
    }
    return null;
  }

  // =========================================================================
  // 2. COLORFUL MULTI-TONE ILLUSTRATED SVG GRAPHICS (Zero External Images)
  // =========================================================================
  const ILLUSTRATED_SVGS = {
    clothBag:
      '<rect x="7" y="16" width="34" height="24" rx="5" fill="#fb923c" stroke="#9a3412" stroke-width="2"/>' +
      '<path d="M16 16v-4a8 8 0 0 1 16 0v4" fill="none" stroke="#9a3412" stroke-width="2.4" stroke-linecap="round"/>' +
      '<rect x="12" y="22" width="24" height="5" rx="2" fill="#fef3c7"/>' +
      '<rect x="12" y="30" width="24" height="5" rx="2" fill="#fed7aa"/>' +
      '<circle cx="36" cy="14" r="6" fill="#dc2626" stroke="#fff" stroke-width="1.5"/>' +
      '<path d="M36 11v6M33 14h6" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>',

    salesCoins:
      '<path d="M8 35l10-10 7 6 13-15" fill="none" stroke="#059669" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M30 16h8v8" fill="none" stroke="#059669" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<circle cx="15" cy="16" r="7.5" fill="#fbbf24" stroke="#b45309" stroke-width="1.8"/>' +
      '<text x="15" y="19.5" text-anchor="middle" font-size="10" font-weight="800" fill="#78350f">₹</text>' +
      '<rect x="9" y="39" width="30" height="3" rx="1.5" fill="#10b981" opacity="0.45"/>',

    shopBill:
      '<path d="M8 18h32l-3-8H11l-3 8z" fill="#3b82f6" stroke="#1e3a8a" stroke-width="2" stroke-linejoin="round"/>' +
      '<rect x="10" y="18" width="28" height="21" rx="2" fill="#eff6ff" stroke="#1e3a8a" stroke-width="2"/>' +
      '<rect x="15" y="25" width="9" height="14" rx="1.5" fill="#93c5fd" stroke="#1e3a8a" stroke-width="1.6"/>' +
      '<path d="M31 23l-3 6h3.5l-2.5 6 5.5-7.5h-3.5L31 23z" fill="#f59e0b" stroke="#b45309" stroke-width="1"/>',

    partners:
      '<circle cx="24" cy="14" r="5" fill="#8b5cf6" stroke="#4c1d95" stroke-width="1.8"/>' +
      '<circle cx="12" cy="18" r="4" fill="#c4b5fd" stroke="#4c1d95" stroke-width="1.8"/>' +
      '<circle cx="36" cy="18" r="4" fill="#c4b5fd" stroke="#4c1d95" stroke-width="1.8"/>' +
      '<path d="M15 34c0-5 4-8 9-8s9 3 9 8" fill="#a78bfa" stroke="#4c1d95" stroke-width="2" stroke-linecap="round"/>' +
      '<path d="M6 34c0-3.5 2.5-6 6-6M42 34c0-3.5-2.5-6-6-6" fill="none" stroke="#4c1d95" stroke-width="2" stroke-linecap="round"/>' +
      '<circle cx="24" cy="36" r="5.5" fill="#fbbf24" stroke="#92400e" stroke-width="1.5"/>',

    goldLoan:
      '<path d="M24 7l17 8H7l17-8z" fill="#fb7185" stroke="#881337" stroke-width="2" stroke-linejoin="round"/>' +
      '<rect x="10" y="15" width="28" height="19" fill="#fff1f2" stroke="#881337" stroke-width="2"/>' +
      '<path d="M16 15v19M24 15v19M32 15v19" stroke="#e11d48" stroke-width="2"/>' +
      '<rect x="7" y="34" width="34" height="5" rx="2" fill="#f59e0b" stroke="#881337" stroke-width="1.8"/>',

    dailyWallet:
      '<rect x="7" y="14" width="32" height="24" rx="5" fill="#2dd4bf" stroke="#115e59" stroke-width="2"/>' +
      '<path d="M11 14l18-5 4 5" fill="#99f6e4" stroke="#115e59" stroke-width="2" stroke-linejoin="round"/>' +
      '<rect x="28" y="22" width="13" height="8" rx="4" fill="#fef3c7" stroke="#115e59" stroke-width="2"/>' +
      '<circle cx="33" cy="26" r="2" fill="#0f766e"/>',

    balanceScale:
      '<path d="M24 9v29M15 38h18" stroke="#92400e" stroke-width="2.6" stroke-linecap="round"/>' +
      '<path d="M10 15h28" stroke="#b45309" stroke-width="2.6" stroke-linecap="round"/>' +
      '<circle cx="24" cy="10" r="3" fill="#fbbf24" stroke="#92400e" stroke-width="1.8"/>' +
      '<path d="M12 15l-5 11h10l-5-11z" fill="#fde68a" stroke="#92400e" stroke-width="1.8" stroke-linejoin="round"/>' +
      '<path d="M36 15l-5 11h10l-5-11z" fill="#fde68a" stroke="#92400e" stroke-width="1.8" stroke-linejoin="round"/>' +
      '<path d="M7 26a5 5 0 0 0 10 0M31 26a5 5 0 0 0 10 0" fill="#f59e0b" stroke="#92400e" stroke-width="1.8"/>'
  };

  // =========================================================================
  // 3. CONCISE BILINGUAL COPY
  // =========================================================================
  const UI_COPY = {
    ownerLabel: {
      both: "प्रोप्राइटर:",
      ne: "प्रोप्राइटर:",
      en: "Proprietor:"
    },
    lookerTitle: {
      both: "📊 लाइभ ड्यासबोर्ड र विश्लेषण (Live Dashboard & Insights)",
      ne: "📊 लाइभ ड्यासबोर्ड र विश्लेषण",
      en: "📊 Live Dashboard & Insights"
    },
    lookerSubtitle: {
      both: "आजसम्मको बिक्री, नाफा, खर्च, ऋण र प्रगति हेर्नुहोस् (View till-today Sales, Profit, Expenses, Loan & Progress)",
      ne: "आजसम्मको बिक्री, नाफा, खर्च, ऋण र प्रगति एकै ठाउँमा हेर्नुहोस्",
      en: "View till-today Sales, Profit, Expenses, Loan & Business Progress"
    },
    lookerOpenBtn: {
      both: "ड्यासबोर्ड खोल्नुहोस् (Open Live BI) ↗",
      ne: "ड्यासबोर्ड खोल्नुहोस् ↗",
      en: "Open Live BI ↗"
    },
    dailyHeading: {
      both: "🌟 दैनिक मुख्य खाता • Daily Essentials (१–३)",
      ne: "🌟 दैनिक मुख्य खाता (१–३)",
      en: "🌟 Daily Essentials (1–3)"
    },
    otherHeading: {
      both: "🏛️ मासिक, लगानी, ऋण र वार्षिक मूल्याङ्कन • Summary, Capital & Master (४–८)",
      ne: "🏛️ मासिक, लगानी, ऋण र वार्षिक मूल्याङ्कन (४–८)",
      en: "🏛️ Summary, Capital & Yearly Master (4–8)"
    },
    shortcutHint: {
      both: "⌨ Keys 1–8",
      ne: "⌨ अङ्क 1–8",
      en: "⌨ Keys 1–8"
    },
    yearlyBadge: {
      both: "⭐ वार्षिक मूल्याङ्कन (MASTER SUMMARY)",
      ne: "⭐ वार्षिक मूल्याङ्कन (मास्टर सारांश)",
      en: "⭐ MASTER SUMMARY"
    },
    yearlyTitle: {
      both: "८. वार्षिक तथा कुल मूल्याङ्कन (8. Yearly & Total Evaluation)",
      ne: "८. वार्षिक तथा कुल मूल्याङ्कन",
      en: "8. Yearly & Total Evaluation"
    },
    yearlySubtitle: {
      both: "पूरा वर्षको कुल आयो, कुल गयो, मासिक र वार्षिक खुद हिसाब (Full-Year Credit, Debit, Net Monthly & Yearly)",
      ne: "पूरा वर्षको कुल आयो, कुल गयो, मासिक र वार्षिक खुद हिसाब एकै ठाउँमा",
      en: "Full-Year Credit, Debit, Net Monthly & Yearly Executive Breakdown"
    },
    yearlyOpenBtn: {
      both: "खोल्नुहोस् / Open Yearly Sheet →",
      ne: "वार्षिक सिट खोल्नुहोस् →",
      en: "Open Yearly Sheet →"
    },
    flow1: {
      both: "१. कार्ड थिच्नुहोस् (Tap)",
      ne: "१. कार्ड थिच्नुहोस्",
      en: "1. Tap Card"
    },
    flow2: {
      both: "२. हिसाब लेख्नुहोस् (Write)",
      ne: "२. हिसाब लेख्नुहोस्",
      en: "2. Enter Data"
    },
    flow3: {
      both: "३. Row 1 बाट फर्कनुहोस् (Back)",
      ne: "३. Row 1 बाट फर्कनुहोस्",
      en: "3. Return via Row 1"
    },
    tipsHeading: {
      both: "✨ छिटो टिप्स र १५ GB बचत (Quick Tips & 15 GB Saver)",
      ne: "✨ छिटो टिप्स र १५ GB बचत",
      en: "✨ Quick Tips & 15 GB Storage Saver"
    },
    openSheetBtn: {
      both: "सिट खोल्नुहोस् (Open) ↗",
      ne: "सिट खोल्नुहोस् ↗",
      en: "Open Sheet ↗"
    },
    setupPendingBtn: {
      both: "लिङ्क जोड्नुहोस् (Setup)",
      ne: "लिङ्क जोड्नुहोस्",
      en: "Setup Link"
    },
    setupPendingBadge: {
      both: "सेटअप बाँकी",
      ne: "सेटअप बाँकी",
      en: "Setup Pending"
    },
    modalTitle: {
      both: "सेटअप बाँकी (Setup Pending)",
      ne: "सेटअप बाँकी छ",
      en: "Setup Pending"
    },
    modalOk: {
      both: "बुझें (Got it)",
      ne: "बुझें",
      en: "Got it"
    }
  };

  // =========================================================================
  // 4. STATE & LIVE NEPAL TIME RENDERER
  // =========================================================================
  const config = window.VINAYAK_CONFIG || { LEDGERS: [] };
  let currentLang = "both";

  try {
    const saved = localStorage.getItem("vinayak_lang_mode");
    if (saved === "both" || saved === "ne" || saved === "en") {
      currentLang = saved;
    }
  } catch (e) {
    // Ignore storage errors
  }

  function isPendingUrl(url) {
    if (!url || typeof url !== "string") return true;
    const trimmed = url.trim();
    return (
      trimmed === "" ||
      trimmed === "PASTE_SHEET_URL_HERE" ||
      trimmed.indexOf("PASTE_") === 0 ||
      !/^https?:\/\//i.test(trimmed)
    );
  }

  function formatBilingual(ne, en) {
    if (currentLang === "ne") return ne;
    if (currentLang === "en") return en;
    return ne + " (" + en + ")";
  }

  function getNepaliGreeting(hour) {
    if (hour >= 4 && hour < 12) {
      return { ne: "शुभ प्रभात 🙏", en: "Good Morning 🙏" };
    }
    if (hour >= 12 && hour < 17) {
      return { ne: "शुभ दिउँसो 🙏", en: "Good Afternoon 🙏" };
    }
    if (hour >= 17 && hour < 21) {
      return { ne: "शुभ सन्ध्या 🙏", en: "Good Evening 🙏" };
    }
    return { ne: "शुभ रात्रि 🙏", en: "Good Night 🙏" };
  }

  function formatNepalClock(hours, minutes, seconds) {
    const h12 = hours % 12 === 0 ? 12 : hours % 12;
    const hh = pad2(h12);
    const mm = pad2(minutes);
    const ss = pad2(seconds);
    const ampmEn = hours < 12 ? "AM" : "PM";
    const periodNe =
      hours >= 4 && hours < 12
        ? "बिहान"
        : hours >= 12 && hours < 17
          ? "दिउँसो"
          : hours >= 17 && hours < 20
            ? "साँझ"
            : "राति";

    if (currentLang === "en") {
      return hh + ":" + mm + ":" + ss + " " + ampmEn + " NPT";
    }
    return periodNe + " " + toDevanagari(hh + ":" + mm + ":" + ss) + " (NPT)";
  }

  function renderNepalDateTime() {
    const npt = getNepalNow();
    const bs = adYmdToBs(npt.adYear, npt.adMonth, npt.adDay, npt.weekdayIdx);
    const bsEl = document.getElementById("bs-date-display");
    const timeEl = document.getElementById("npt-time-display");
    const adEl = document.getElementById("ad-date-display");
    const greetEl = document.getElementById("greeting-pill");

    const adFormatted =
      AD_MONTHS_EN[npt.adMonth - 1] + " " + pad2(npt.adDay) + ", " + npt.adYear;

    if (bsEl) {
      if (bs) {
        const bsNum = bs.year + "/" + pad2(bs.month) + "/" + pad2(bs.day);
        const bsNeText =
          "बि.सं. " +
          toDevanagari(bs.year) +
          " " +
          bs.monthNameNe +
          " " +
          toDevanagari(pad2(bs.day)) +
          ", " +
          bs.weekdayNe;

        if (currentLang === "ne") {
          bsEl.textContent = bsNeText;
        } else if (currentLang === "en") {
          bsEl.textContent = "BS " + bsNum + " (" + bs.monthNameEn + " " + bs.day + ", " + bs.weekdayEn + ")";
        } else {
          bsEl.textContent = bsNeText;
        }
      } else {
        bsEl.textContent = adFormatted;
      }
    }

    if (timeEl) {
      timeEl.textContent = formatNepalClock(npt.hours, npt.minutes, npt.seconds);
    }

    if (adEl) {
      adEl.textContent = currentLang === "ne" ? "" : "• " + adFormatted;
    }
  }

  function renderStaticCopy() {
    const titleEl = document.getElementById("site-title");
    const subEl = document.getElementById("site-subtitle");
    const ownerEl = document.getElementById("owner-names");

    if (titleEl) {
      titleEl.textContent =
        currentLang === "en"
          ? config.WEBSITE_TITLE_EN || "Vinayak Store"
          : config.WEBSITE_TITLE_NE || "विनायक स्टोर";
    }
    if (subEl) {
      subEl.textContent =
        currentLang === "ne"
          ? config.WEBSITE_SUBTITLE_NE || "वस्त्र भण्डार • पसल हिसाब"
          : currentLang === "en"
            ? config.WEBSITE_SUBTITLE_EN || "Clothes Shop Accounts"
            : (config.WEBSITE_SUBTITLE_NE || "वस्त्र भण्डार") + " • " + (config.WEBSITE_TITLE_EN || "Vinayak Store");
    }
    if (ownerEl) {
      ownerEl.textContent =
        currentLang === "en"
          ? (config.OWNER_NAMES_NE || "श्रीमान् राजेश एवं श्रीमती कमला") + " (" + (config.OWNER_NAMES_EN || "Shreeman Rajesh Aewam Shreemati Kamala") + ")"
          : config.OWNER_NAMES_NE || "श्रीमान् राजेश एवं श्रीमती कमला";
    }

    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      const key = el.getAttribute("data-i18n");
      if (UI_COPY[key] && UI_COPY[key][currentLang]) {
        el.textContent = UI_COPY[key][currentLang];
      }
    });

    const modalTitle = document.getElementById("setup-modal-title");
    const modalOk = document.getElementById("modal-ok-btn");
    if (modalTitle) modalTitle.textContent = UI_COPY.modalTitle[currentLang];
    if (modalOk) modalOk.textContent = UI_COPY.modalOk[currentLang];
  }

  function openSetupModal(ledger) {
    const dialog = document.getElementById("setup-modal");
    const nameEl = document.getElementById("modal-ledger-name");
    const msgEl = document.getElementById("modal-message");
    if (!dialog) return;

    nameEl.textContent =
      ledger.numNe + ". " + formatBilingual(ledger.titleNe, ledger.titleEn);

    if (currentLang === "ne") {
      msgEl.textContent =
        "यो खाताको Google Sheet लिङ्क config.js मा राख्न बाँकी छ (" + config.OWNER_EMAIL + ")।";
    } else if (currentLang === "en") {
      msgEl.textContent =
        "Paste this ledger's Google Sheet URL into config.js (" + config.OWNER_EMAIL + ").";
    } else {
      msgEl.textContent =
        "यो खाताको Google Sheet लिङ्क config.js मा राख्न बाँकी छ (Add Sheet URL in config.js).";
    }

    if (typeof dialog.showModal === "function") {
      dialog.showModal();
    } else {
      dialog.setAttribute("open", "open");
    }
  }

  function closeSetupModal() {
    const dialog = document.getElementById("setup-modal");
    if (!dialog) return;
    if (typeof dialog.close === "function" && dialog.open) {
      dialog.close();
    } else {
      dialog.removeAttribute("open");
    }
  }

  function buildLedgerCard(ledger, index) {
    const pending = isPendingUrl(ledger.sheetUrl);

    const card = document.createElement("article");
    card.className = "ledger-card" + (ledger.dailyPriority ? " is-daily-top" : "");
    card.setAttribute("role", "listitem");
    card.style.setProperty("--card-accent", ledger.accentColor);
    card.style.setProperty("--card-accent-deep", ledger.accentDeep || ledger.accentColor);
    card.style.setProperty("--card-tint", ledger.tintColor || "#fef3c7");
    card.style.animationDelay = (index * 45) + "ms";

    const mainRow = document.createElement("div");
    mainRow.className = "card-main";

    const graphic = document.createElement("div");
    graphic.className = "card-graphic";

    const numBadge = document.createElement("span");
    numBadge.className = "num-badge";
    numBadge.textContent = currentLang === "en" ? String(ledger.id) : ledger.numNe;

    const svgWrap = document.createElement("span");
    svgWrap.setAttribute("aria-hidden", "true");
    svgWrap.innerHTML =
      '<svg viewBox="0 0 48 48" focusable="false">' +
      (ILLUSTRATED_SVGS[ledger.icon] || ILLUSTRATED_SVGS.clothBag) +
      "</svg>";

    graphic.appendChild(numBadge);
    graphic.appendChild(svgWrap);

    const info = document.createElement("div");
    info.className = "card-info";

    const pills = document.createElement("div");
    pills.className = "card-pills";

    const tabPill = document.createElement("span");
    tabPill.className = "tab-type-pill";
    tabPill.textContent = formatBilingual(ledger.tabTypeNe, ledger.tabTypeEn);
    pills.appendChild(tabPill);

    if (pending) {
      const pendingPill = document.createElement("span");
      pendingPill.className = "pending-pill";
      pendingPill.textContent = UI_COPY.setupPendingBadge[currentLang];
      pills.appendChild(pendingPill);
    }

    const titleNe = document.createElement("h3");
    titleNe.className = "card-title-ne";
    titleNe.textContent = currentLang === "en" ? ledger.titleEn : ledger.titleNe;

    info.appendChild(pills);
    info.appendChild(titleNe);

    if (currentLang === "both") {
      const titleEn = document.createElement("p");
      titleEn.className = "card-title-en";
      titleEn.textContent = ledger.titleEn;
      info.appendChild(titleEn);
    }

    const keywords = document.createElement("p");
    keywords.className = "card-keywords";
    keywords.textContent =
      currentLang === "en" ? ledger.keywordsEn : ledger.keywordsNe;
    info.appendChild(keywords);

    mainRow.appendChild(graphic);
    mainRow.appendChild(info);

    let actionEl;
    if (pending) {
      actionEl = document.createElement("button");
      actionEl.type = "button";
      actionEl.className = "card-action is-pending";
      actionEl.textContent = UI_COPY.setupPendingBtn[currentLang];
      actionEl.addEventListener("click", function (ev) {
        ev.stopPropagation();
        openSetupModal(ledger);
      });
    } else {
      actionEl = document.createElement("a");
      actionEl.className = "card-action";
      actionEl.href = ledger.sheetUrl;
      actionEl.target = "_blank";
      actionEl.rel = "noopener noreferrer";
      actionEl.textContent = UI_COPY.openSheetBtn[currentLang];
      actionEl.addEventListener("click", function (ev) {
        ev.stopPropagation();
      });
    }

    // Whole card tap support for effortless mobile & desktop use
    card.addEventListener("click", function () {
      if (pending) {
        openSetupModal(ledger);
      } else {
        window.open(ledger.sheetUrl, "_blank", "noopener,noreferrer");
      }
    });

    card.appendChild(mainRow);
    card.appendChild(actionEl);
    return card;
  }

  function buildYearlyEvaluationCard() {
    const url = config.YEARLY_EVALUATION_URL;
    const pending = isPendingUrl(url);

    const card = document.createElement("article");
    card.id = "yearly-evaluation-card";
    card.className = "ledger-card ledger-card-yearly";
    card.setAttribute("role", "listitem");

    const mainRow = document.createElement("div");
    mainRow.className = "card-main";

    const graphic = document.createElement("div");
    graphic.className = "card-graphic";

    const numBadge = document.createElement("span");
    numBadge.className = "num-badge";
    numBadge.textContent = currentLang === "en" ? "8" : "८";

    const svgWrap = document.createElement("span");
    svgWrap.setAttribute("aria-hidden", "true");
    svgWrap.innerHTML =
      '<svg viewBox="0 0 48 48" focusable="false">' +
      '<rect x="7" y="26" width="7" height="14" rx="2" fill="#93c5fd"/>' +
      '<rect x="17" y="19" width="7" height="21" rx="2" fill="#fde047"/>' +
      '<rect x="27" y="13" width="7" height="27" rx="2" fill="#34d399"/>' +
      '<path d="M8 18 L20 12 L31 15 L41 7" fill="none" stroke="#fbbf24" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M35 7h6v6" fill="none" stroke="#fbbf24" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>' +
      "</svg>";

    graphic.appendChild(numBadge);
    graphic.appendChild(svgWrap);

    const info = document.createElement("div");
    info.className = "card-info";

    const pills = document.createElement("div");
    pills.className = "card-pills";

    const masterPill = document.createElement("span");
    masterPill.className = "yearly-master-pill";
    masterPill.textContent = UI_COPY.yearlyBadge[currentLang];
    pills.appendChild(masterPill);

    if (pending) {
      const pendingPill = document.createElement("span");
      pendingPill.className = "pending-pill";
      pendingPill.textContent = UI_COPY.setupPendingBadge[currentLang];
      pills.appendChild(pendingPill);
    }

    const titleEl = document.createElement("h3");
    titleEl.className = "card-title-ne";
    titleEl.textContent = UI_COPY.yearlyTitle[currentLang];

    const subEl = document.createElement("p");
    subEl.className = "card-keywords";
    subEl.textContent = UI_COPY.yearlySubtitle[currentLang];

    info.appendChild(pills);
    info.appendChild(titleEl);
    info.appendChild(subEl);

    mainRow.appendChild(graphic);
    mainRow.appendChild(info);

    let actionEl;
    if (pending) {
      actionEl = document.createElement("button");
      actionEl.type = "button";
      actionEl.className = "card-action";
      actionEl.textContent = UI_COPY.yearlyOpenBtn[currentLang];
      actionEl.addEventListener("click", function (ev) {
        ev.stopPropagation();
        openSetupModal({
          numNe: "८",
          titleNe: "वार्षिक तथा कुल मूल्याङ्कन (Master Sheet)",
          titleEn: "Yearly & Total Evaluation"
        });
      });
    } else {
      actionEl = document.createElement("a");
      actionEl.className = "card-action";
      actionEl.href = url;
      actionEl.target = "_blank";
      actionEl.rel = "noopener noreferrer";
      actionEl.textContent = UI_COPY.yearlyOpenBtn[currentLang];
      actionEl.addEventListener("click", function (ev) {
        ev.stopPropagation();
      });
    }

    card.addEventListener("click", function () {
      if (pending) {
        openSetupModal({
          numNe: "८",
          titleNe: "वार्षिक तथा कुल मूल्याङ्कन (Master Sheet)",
          titleEn: "Yearly & Total Evaluation"
        });
      } else {
        window.open(url, "_blank", "noopener,noreferrer");
      }
    });

    card.appendChild(mainRow);
    card.appendChild(actionEl);
    return card;
  }

  function renderLedgerCards() {
    const dailyGrid = document.getElementById("daily-ledger-grid");
    const otherGrid = document.getElementById("other-ledger-grid");
    if (!dailyGrid || !otherGrid) return;

    dailyGrid.textContent = "";
    otherGrid.textContent = "";

    const dailyFrag = document.createDocumentFragment();
    const otherFrag = document.createDocumentFragment();

    config.LEDGERS.forEach(function (ledger, index) {
      const card = buildLedgerCard(ledger, index);
      if (ledger.dailyPriority) {
        dailyFrag.appendChild(card);
      } else {
        otherFrag.appendChild(card);
      }
    });

    // Append Featured Full-Width Card #8 at the very end of the ledger cards
    otherFrag.appendChild(buildYearlyEvaluationCard());

    dailyGrid.appendChild(dailyFrag);
    otherGrid.appendChild(otherFrag);
  }

  function updateLanguageButtons() {
    document.querySelectorAll(".lang-btn").forEach(function (btn) {
      const isActive = btn.getAttribute("data-lang") === currentLang;
      btn.classList.toggle("is-active", isActive);
      btn.setAttribute("aria-pressed", String(isActive));
    });
  }

  function renderLookerBanner() {
    const actionBtn = document.getElementById("looker-action-btn");
    const badge = document.getElementById("looker-pending-badge");
    if (!actionBtn) return;

    const url = config.LOOKER_STUDIO_URL;
    const pending = isPendingUrl(url);

    if (badge) {
      badge.hidden = !pending;
      badge.textContent = UI_COPY.setupPendingBadge[currentLang];
    }

    if (pending) {
      actionBtn.href = "#looker-setup";
      actionBtn.removeAttribute("target");
      actionBtn.removeAttribute("rel");
      actionBtn.textContent = UI_COPY.setupPendingBtn[currentLang];
    } else {
      actionBtn.href = url;
      actionBtn.target = "_blank";
      actionBtn.rel = "noopener noreferrer";
      actionBtn.textContent = UI_COPY.lookerOpenBtn[currentLang];
    }
  }

  let currentTheme = "light"; // Default strictly to Day theme
  try {
    const savedTheme = localStorage.getItem("vinayak_theme");
    if (savedTheme === "dark" || savedTheme === "light") {
      currentTheme = savedTheme;
    }
  } catch (e) {
    // Ignore storage errors
  }

  function applyTheme(theme) {
    currentTheme = theme === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", currentTheme);

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute("content", currentTheme === "dark" ? "#13090c" : "#6b0f1a");
    }

    document.querySelectorAll(".theme-btn").forEach(function (btn) {
      const active = btn.getAttribute("data-theme-set") === currentTheme;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });

    const dayLbl = document.getElementById("theme-label-day");
    const nightLbl = document.getElementById("theme-label-night");
    if (dayLbl) dayLbl.textContent = currentLang === "en" ? "Day" : "दिन";
    if (nightLbl) nightLbl.textContent = currentLang === "en" ? "Night" : "रात";
  }

  function renderAll() {
    applyTheme(currentTheme);
    updateLanguageButtons();
    renderStaticCopy();
    renderNepalDateTime();
    renderLookerBanner();
    renderLedgerCards();
  }

  // =========================================================================
  // 5. EVENT LISTENERS & LIVE 1-SECOND NPT CLOCK
  // =========================================================================
  function init() {
    document.querySelectorAll(".theme-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const nextTheme = btn.getAttribute("data-theme-set");
        if (nextTheme && nextTheme !== currentTheme) {
          try {
            localStorage.setItem("vinayak_theme", nextTheme);
          } catch (e) {
            // Ignore
          }
          applyTheme(nextTheme);
        }
      });
    });

    document.querySelectorAll(".lang-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const nextLang = btn.getAttribute("data-lang");
        if (nextLang && nextLang !== currentLang) {
          currentLang = nextLang;
          try {
            localStorage.setItem("vinayak_lang_mode", currentLang);
          } catch (e) {
            // Ignore
          }
          renderAll();
        }
      });
    });

    const lookerBtn = document.getElementById("looker-action-btn");
    if (lookerBtn) {
      lookerBtn.addEventListener("click", function (ev) {
        if (isPendingUrl(config.LOOKER_STUDIO_URL)) {
          ev.preventDefault();
          openSetupModal({
            numNe: "📊",
            titleNe: "लाइभ ड्यासबोर्ड (Looker Studio)",
            titleEn: "Live Looker Studio Report"
          });
        }
      });
    }

    const modal = document.getElementById("setup-modal");
    const closeIcon = document.getElementById("modal-close-icon");
    const okBtn = document.getElementById("modal-ok-btn");

    if (closeIcon) closeIcon.addEventListener("click", closeSetupModal);
    if (okBtn) okBtn.addEventListener("click", closeSetupModal);
    if (modal) {
      modal.addEventListener("click", function (event) {
        if (event.target === modal) closeSetupModal();
      });
    }

    document.addEventListener("keydown", function (event) {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const tag = event.target && event.target.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (modal && modal.open) return;

      if (event.key >= "1" && event.key <= "7") {
        const ledger = config.LEDGERS[Number(event.key) - 1];
        if (!ledger) return;
        event.preventDefault();
        if (isPendingUrl(ledger.sheetUrl)) {
          openSetupModal(ledger);
        } else {
          window.open(ledger.sheetUrl, "_blank", "noopener,noreferrer");
        }
      } else if (event.key === "8") {
        event.preventDefault();
        if (isPendingUrl(config.YEARLY_EVALUATION_URL)) {
          openSetupModal({
            numNe: "८",
            titleNe: "वार्षिक तथा कुल मूल्याङ्कन (Master Sheet)",
            titleEn: "Yearly & Total Evaluation"
          });
        } else {
          window.open(config.YEARLY_EVALUATION_URL, "_blank", "noopener,noreferrer");
        }
      }
    });

    renderAll();

    // Auto-update Nepal Standard Time (NPT) clock & date every second
    // Automatically flips to the next BS day at 00:00:00 Nepal Time
    window.setInterval(renderNepalDateTime, 1000);

    // Interactive Golden Zari Spotlight tracking cursor on cards & executive banners
    document.addEventListener("pointermove", function (ev) {
      const card = ev.target && ev.target.closest && ev.target.closest(".ledger-card, .looker-banner");
      if (!card) return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", Math.round(ev.clientX - rect.left) + "px");
      card.style.setProperty("--my", Math.round(ev.clientY - rect.top) + "px");
    }, { passive: true });

    // Start the joyful random Mushak + Laddu/Modak blessing story engine
    startMushakStoryEngine();
  }

  // =========================================================================
  // 6. REALISTIC CURVY-PATH HAPPY MUSHAK ENGINE
  //    - Min 0 or 1 mouse, Max 2 or 3 mice (never more than 3)
  //    - Strict non-overlap: no new mouse can appear until every mouse on the
  //      page has completely exited and been removed from the DOM
  //    - ~50% of the time the page stays completely mouse-free (matched quiet
  //      rest intervals + occasional 0-mouse calm cycles)
  //    - True Cubic Bezier curvy trajectories, varied speeds & sniff pauses
  // =========================================================================
  function startMushakStoryEngine() {
    const stage = document.getElementById("mushak-stage");
    if (!stage) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const BLESSINGS = [
      "🙏 शुभ लाभ!",
      "✨ श्री गणेशाय नमः!",
      "💛 लक्ष्मीको सदा बास होस्!",
      "🌟 व्यापार फलोस् फुलोस्!",
      "🪔 सधैं मंगलमय होस्!",
      "🎉 अपार समृद्धि!",
      "💰 धन-धान्य पूर्ण होस्!",
      "🌸 शुभ दिन होस्!",
      "✨ विघ्नहर्ताको कृपा!",
      "🛍️ ग्राहक सधैं बढून्!",
      "🙏 रिद्धि-सिद्धि प्राप्ति!",
      "💛 सुख, शान्ति र समृद्धि!",
      "🌟 भरपूर नाफा होस्!",
      "🪔 अटल सौभाग्य!",
      "🎊 सदा खुसीयाली!",
      "✨ शुभ व्यापार!",
      "😊 मन प्रसन्न रहोस्!",
      "🙏 कल्याण होस्!"
    ];

    function rand(min, max) {
      return min + Math.random() * (max - min);
    }

    function pickUniqueBlessings(count) {
      const copy = BLESSINGS.slice();
      const picked = [];
      for (let i = 0; i < count && copy.length > 0; i++) {
        const idx = Math.floor(Math.random() * copy.length);
        picked.push(copy.splice(idx, 1)[0]);
      }
      return picked;
    }

    function createTreat(x, y) {
      const isModak = Math.random() < 0.42;
      const el = document.createElement("div");
      el.className = "treat-node is-spawning";
      el.style.left = x + "px";
      el.style.top = y + "px";
      el.innerHTML = isModak
        ? '<svg viewBox="0 0 40 40" width="38" height="38" focusable="false"><use href="#sacred-modak"/></svg>'
        : '<svg viewBox="0 0 36 36" width="36" height="36" focusable="false"><use href="#festive-laddu"/></svg>';
      stage.appendChild(el);
      window.requestAnimationFrame(function () {
        el.classList.remove("is-spawning");
        el.style.transform = "scale(1)";
        el.style.opacity = "0.94";
      });
      return el;
    }

    function spawnCrumbBurst(x, y, count) {
      const n = count || 4;
      for (let i = 0; i < n; i++) {
        const spark = document.createElement("span");
        spark.className = "crumb-spark";
        spark.style.left = x + "px";
        spark.style.top = y + "px";
        const angle = (Math.PI * 2 * i) / n + rand(-0.35, 0.35);
        const dist = rand(14, 34);
        spark.style.setProperty("--dx", Math.round(Math.cos(angle) * dist) + "px");
        spark.style.setProperty("--dy", Math.round(Math.sin(angle) * dist - 6) + "px");
        stage.appendChild(spark);
        window.setTimeout(function () {
          spark.remove();
        }, 880);
      }
    }

    function showBlessing(x, y, text) {
      const bubble = document.createElement("div");
      bubble.className = "blessing-float";
      bubble.style.left = x + "px";
      bubble.style.top = Math.max(76, y - 18) + "px";
      bubble.textContent = text;
      stage.appendChild(bubble);
      window.setTimeout(function () {
        bubble.remove();
      }, 2500);
    }

    function createMushak(startX, startY) {
      const el = document.createElement("div");
      el.className = "mushak-actor is-running";
      const scale = rand(0.68, 1.22);
      const baseOpacity = rand(0.6, 0.94);
      el.style.opacity = "0";
      el.innerHTML =
        '<span class="mushak-body"><svg viewBox="0 0 58 38" width="58" height="38" focusable="false"><use href="#happy-mushak"/></svg></span>';
      stage.appendChild(el);
      return {
        el: el,
        x: startX,
        y: startY,
        scale: scale,
        opacity: baseOpacity,
        facing: 1,
        side: 1,
        slotDy: 0,
        arrived: false,
        rafId: null
      };
    }

    function applyTransform(actor, x, y, facing, tiltDeg, opacity) {
      actor.x = x;
      actor.y = y;
      actor.facing = facing;
      actor.el.style.opacity = String(opacity);
      actor.el.style.transform =
        "translate(" +
        x.toFixed(1) +
        "px, " +
        y.toFixed(1) +
        "px) scaleX(" +
        facing +
        ") rotate(" +
        tiltDeg.toFixed(1) +
        "deg) scale(" +
        actor.scale.toFixed(2) +
        ")";
    }

    function randomEdgePoint(w, h, preferLeft) {
      const fromLeft = typeof preferLeft === "boolean" ? preferLeft : Math.random() < 0.5;
      return {
        x: fromLeft ? -72 : w + 72,
        y: rand(h * 0.16, h * 0.88)
      };
    }

    function getEatingPosition(actor, treatX, treatY, treatScale) {
      const treatRadius = 15 * treatScale;
      const noseReach = 25 * actor.scale;
      return {
        x: treatX - actor.side * (treatRadius + noseReach - 2),
        y: treatY + actor.slotDy,
        facing: actor.side
      };
    }

    /**
     * Animates a mouse along a natural random Cubic Bezier curve with
     * varied speed (slow / moderate / fast) and optional mid-way curious sniff pauses.
     */
    function animateCurvyPath(actor, targetX, targetY, options, onDone) {
      if (actor.rafId) {
        window.cancelAnimationFrame(actor.rafId);
        actor.rafId = null;
      }

      const p0x = actor.x;
      const p0y = actor.y;
      const p3x = targetX;
      const p3y = targetY;

      const dx = p3x - p0x;
      const dy = p3y - p0y;
      const dist = Math.max(80, Math.hypot(dx, dy));

      // Perpendicular vector for organic curvy S-bends or arcs
      const nx = -dy / dist;
      const ny = dx / dist;
      const curveStyle = Math.random();
      const bend1 = rand(-1, 1) * Math.min(180, dist * rand(0.18, 0.42));
      const bend2 =
        curveStyle < 0.55
          ? -bend1 * rand(0.5, 1.1) // S-curve!
          : bend1 * rand(0.4, 1.0); // Smooth wide arc!

      const p1x = p0x + dx * 0.33 + nx * bend1;
      const p1y = p0y + dy * 0.33 + ny * bend1;
      const p2x = p0x + dx * 0.68 + nx * bend2;
      const p2y = p0y + dy * 0.68 + ny * bend2;

      // Speed personality: slow curious, moderate explorer, or fast dasher
      const speedRoll = Math.random();
      const pxPerSec = options.exit
        ? rand(220, 360)
        : speedRoll < 0.3
          ? rand(95, 145)   // Slow & cautious
          : speedRoll < 0.72
            ? rand(160, 235) // Moderate
            : rand(260, 380); // Fast dart!

      const travelMs = Math.max(900, Math.min(5400, (dist / pxPerSec) * 1000));

      // Optional mid-way sniff pauses (more common on slow/moderate mice)
      const pauses = [];
      if (!options.exit && Math.random() < (speedRoll < 0.35 ? 0.72 : 0.42)) {
        pauses.push({ at: rand(0.26, 0.52), duration: rand(380, 980), done: false });
        if (Math.random() < 0.32) {
          pauses.push({ at: rand(0.62, 0.8), duration: rand(320, 750), done: false });
        }
      }

      const runOpacity =
        options.targetOpacity !== undefined
          ? options.targetOpacity
          : Math.random() < 0.28
            ? rand(0.38, 0.56)
            : actor.opacity;

      let progress = 0;
      let lastTs = null;
      let pauseRemaining = 0;

      actor.el.className = "mushak-actor is-running";

      function evalBezier(t) {
        const u = 1 - t;
        const x =
          u * u * u * p0x +
          3 * u * u * t * p1x +
          3 * u * t * t * p2x +
          t * t * t * p3x;
        const y =
          u * u * u * p0y +
          3 * u * u * t * p1y +
          3 * u * t * t * p2y +
          t * t * t * p3y;
        // Derivative for smooth tangent orientation
        const tx =
          3 * u * u * (p1x - p0x) +
          6 * u * t * (p2x - p1x) +
          3 * t * t * (p3x - p2x);
        const ty =
          3 * u * u * (p1y - p0y) +
          6 * u * t * (p2y - p1y) +
          3 * t * t * (p3y - p2y);
        return { x: x, y: y, tx: tx, ty: ty };
      }

      function step(ts) {
        if (lastTs === null) lastTs = ts;
        const dt = Math.min(64, ts - lastTs);
        lastTs = ts;

        if (pauseRemaining > 0) {
          pauseRemaining -= dt;
          if (pauseRemaining <= 0) {
            actor.el.className = "mushak-actor is-running";
          }
          actor.rafId = window.requestAnimationFrame(step);
          return;
        }

        // Check if we hit a mid-way curious sniff pause
        for (let i = 0; i < pauses.length; i++) {
          if (!pauses[i].done && progress >= pauses[i].at) {
            pauses[i].done = true;
            pauseRemaining = pauses[i].duration;
            actor.el.className = "mushak-actor is-sniffing";
            actor.rafId = window.requestAnimationFrame(step);
            return;
          }
        }

        progress = Math.min(1, progress + dt / travelMs);
        // Subtle ease-in-out along curve
        const eased = progress < 0.5
          ? 2 * progress * progress
          : 1 - Math.pow(-2 * progress + 2, 2) / 2;

        const pt = evalBezier(eased);
        const facing = pt.tx >= 0 ? 1 : -1;
        const rawTilt = Math.atan2(pt.ty, Math.max(10, Math.abs(pt.tx))) * (180 / Math.PI);
        const tilt = Math.max(-28, Math.min(28, rawTilt));

        let op = runOpacity;
        if (!options.exit && progress < 0.14) {
          op = runOpacity * (progress / 0.14);
        } else if (options.exit && progress > 0.72) {
          op = runOpacity * (1 - (progress - 0.72) / 0.28);
        }

        applyTransform(actor, pt.x, pt.y, facing, tilt, op);

        if (progress < 1) {
          actor.rafId = window.requestAnimationFrame(step);
        } else {
          actor.rafId = null;
          if (onDone) onDone();
        }
      }

      actor.rafId = window.requestAnimationFrame(step);
    }

    let sequenceActive = false;

    function scheduleNextCycle(quietDelayMs) {
      const delay = Math.max(3000, Math.round(quietDelayMs));
      window.setTimeout(function () {
        runSequence();
      }, delay);
    }

    function runSequence() {
      // Strict guard: NEVER spawn any new mouse while any mouse is still on the page
      if (sequenceActive || stage.querySelector(".mushak-actor")) {
        scheduleNextCycle(3000);
        return;
      }

      if (document.hidden) {
        scheduleNextCycle(3500);
        return;
      }

      // Roll mouse count: 0 (quiet cycle), 1, 2, or 3 max (never > 3)
      // Combined with matched post-exit quiet rest, keeps ~50%+ of total time mouse-free
      const roll = Math.random();
      let count;
      if (roll < 0.22) {
        count = 0; // Calm no-mouse interval
      } else if (roll < 0.64) {
        count = 1;
      } else if (roll < 0.88) {
        count = 2;
      } else {
        count = 3;
      }

      if (count === 0) {
        scheduleNextCycle(rand(6000, 11000));
        return;
      }

      sequenceActive = true;
      const visitStartTs = Date.now();
      const w = window.innerWidth || 1200;
      const h = window.innerHeight || 800;

      const treatX = Math.round(rand(w * 0.18, w * 0.82));
      const treatY = Math.round(rand(Math.max(135, h * 0.2), h * 0.84));
      const treat = createTreat(treatX, treatY);

      const actors = [];
      for (let i = 0; i < count; i++) {
        const fromLeft = i % 2 === 0;
        const edge = randomEdgePoint(w, h, fromLeft);
        actors.push(createMushak(edge.x, edge.y));
      }

      const verticalOffsets = [0, 0, -14];
      actors.forEach(function (actor, idx) {
        actor.side = idx % 2 === 0 ? 1 : -1;
        actor.slotDy = verticalOffsets[idx % verticalOffsets.length];
        actor.arrived = false;
      });

      // Shared live eating state: first mouse starts eating immediately, others join in!
      const totalBites = actors.length === 1 ? 5 : Math.min(8, 4 + actors.length);
      let bitesLeft = totalBites;
      let treatScale = 1;
      let eatTimerId = null;
      let finished = false;
      const launchTimerIds = [];

      function updateEatingPositions() {
        actors.forEach(function (actor) {
          if (actor.arrived && !finished) {
            const pos = getEatingPosition(actor, treatX, treatY, Math.max(0.14, treatScale));
            applyTransform(actor, pos.x, pos.y, pos.facing, 0, Math.min(0.96, actor.opacity + 0.14));
          }
        });
      }

      function onAllMiceCompletelyGone() {
        sequenceActive = false;
        const activeDurationMs = Math.max(4000, Date.now() - visitStartTs);
        // Matched mouse-free quiet period (~1.0x to 1.25x of active visit) -> ~50%+ mouse-free
        const quietRestMs = Math.round(activeDurationMs * rand(0.95, 1.25));
        scheduleNextCycle(quietRestMs);
      }

      function finishFeastAndBless() {
        if (finished) return;
        finished = true;
        if (eatTimerId) {
          window.clearInterval(eatTimerId);
          eatTimerId = null;
        }
        // Cancel any not-yet-launched latecomers so they never appear after feast ends
        launchTimerIds.forEach(function (tid) {
          window.clearTimeout(tid);
        });

        treat.style.transform = "scale(0) rotate(35deg)";
        treat.style.opacity = "0";
        window.setTimeout(function () {
          treat.remove();
        }, 280);

        actors.forEach(function (actor) {
          if (actor.arrived) {
            actor.el.className = "mushak-actor is-blessing";
          }
        });

        const blessingCount = Math.min(3, Math.max(2, actors.length));
        const chosenBlessings = pickUniqueBlessings(blessingCount);
        chosenBlessings.forEach(function (text, bIdx) {
          window.setTimeout(function () {
            const bx = treatX + (bIdx - (blessingCount - 1) / 2) * 60;
            const by = treatY - bIdx * 14;
            showBlessing(Math.max(95, Math.min(w - 95, bx)), by, text);
          }, bIdx * 360);
        });

        // After blessings, every mouse on the page MUST exit completely before any new cycle starts
        window.setTimeout(function () {
          const onPageActors = [];
          actors.forEach(function (a) {
            if (a.arrived || a.launched) {
              onPageActors.push(a);
            } else {
              if (a.rafId) window.cancelAnimationFrame(a.rafId);
              a.el.remove();
            }
          });

          if (onPageActors.length === 0) {
            onAllMiceCompletelyGone();
            return;
          }

          let remainingToExit = onPageActors.length;
          onPageActors.forEach(function (actor) {
            const exit = randomEdgePoint(w, h);
            animateCurvyPath(actor, exit.x, exit.y, { exit: true, targetOpacity: actor.opacity }, function () {
              actor.el.remove();
              remainingToExit -= 1;
              if (remainingToExit <= 0) {
                onAllMiceCompletelyGone();
              }
            });
          });
        }, blessingCount * 360 + 1100);
      }

      function startEatingLoopIfNeeded() {
        if (eatTimerId || finished) return;
        eatTimerId = window.setInterval(function () {
          if (finished) return;
          const eaters = actors.filter(function (a) {
            return a.arrived;
          }).length;
          if (eaters === 0) return;

          bitesLeft = Math.max(0, bitesLeft - 1);
          treatScale = bitesLeft / totalBites;
          treat.style.transform =
            "scale(" + treatScale.toFixed(2) + ") rotate(" + ((totalBites - bitesLeft) * 7) + "deg)";
          spawnCrumbBurst(treatX, treatY, bitesLeft === 0 ? 7 : 4);
          updateEatingPositions();

          if (bitesLeft <= 0) {
            finishFeastAndBless();
          }
        }, 420);
      }

      // Launch mice with realistic staggered departure delays (Mouse 1 starts immediately)
      actors.forEach(function (actor, idx) {
        actor.launched = false;
        const launchDelayMs = idx === 0 ? 0 : Math.round(rand(450, 2200));
        const tid = window.setTimeout(function () {
          if (finished) {
            actor.el.remove();
            return;
          }
          actor.launched = true;
          const initialPos = getEatingPosition(actor, treatX, treatY, Math.max(0.25, treatScale));
          animateCurvyPath(actor, initialPos.x, initialPos.y, { exit: false }, function () {
            actor.arrived = true;
            if (finished) {
              actor.el.className = "mushak-actor is-blessing";
              return;
            }
            const exactPos = getEatingPosition(actor, treatX, treatY, Math.max(0.18, treatScale));
            applyTransform(actor, exactPos.x, exactPos.y, exactPos.facing, 0, Math.min(0.96, actor.opacity + 0.14));
            actor.el.className = "mushak-actor is-eating";
            startEatingLoopIfNeeded();
          });
        }, launchDelayMs);
        launchTimerIds.push(tid);
      });
    }

    // 50% chance to start calm (mouse-free) on initial page load, 50% chance to greet soon
    window.setTimeout(function () {
      runSequence();
    }, Math.random() < 0.5 ? Math.round(rand(1200, 2400)) : Math.round(rand(5500, 9500)));
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
