/**
 * Vinayak Store — Private Local BI Dashboard, Smart Insights & Partner Presentation Studio
 * 100% client-side in-browser analytics. Zero external libraries, zero data uploaded.
 */
(function () {
  "use strict";

  // Sample illustrative data (clearly labeled as Sample Preview; no real private figures)
  const SAMPLE_RECORDS = [
    { label: "पुस ०१", sale: 42500, profit: 11800, expense: 3100 },
    { label: "पुस ०२", sale: 51200, profit: 14600, expense: 2900 },
    { label: "पुस ०३", sale: 39800, profit: 10400, expense: 4200 },
    { label: "पुस ०४", sale: 64000, profit: 18500, expense: 3600 },
    { label: "पुस ०५", sale: 48600, profit: 13200, expense: 2700 },
    { label: "पुस ०६", sale: 58900, profit: 16900, expense: 3400 },
    { label: "पुस ०७", sale: 46300, profit: 12900, expense: 2950 }
  ];

  let activeRecords = SAMPLE_RECORDS.slice();
  let isSampleMode = true;
  let currentSlide = 0;

  function formatRs(num) {
    const rounded = Math.round(Number(num) || 0);
    return "रू " + rounded.toLocaleString("en-IN");
  }

  function computeMetrics(records) {
    let totalSales = 0;
    let totalProfit = 0;
    let totalExpense = 0;
    let bestDay = records[0] || { label: "-", sale: 0, profit: 0, expense: 0 };
    let maxExpenseDay = records[0] || { label: "-", sale: 0, profit: 0, expense: 0 };

    records.forEach(function (r) {
      totalSales += r.sale;
      totalProfit += r.profit;
      totalExpense += r.expense;
      if (r.sale > bestDay.sale) bestDay = r;
      if (r.expense > maxExpenseDay.expense) maxExpenseDay = r;
    });

    const netSavings = totalProfit - totalExpense;
    const profitMargin = totalSales > 0 ? (totalProfit / totalSales) * 100 : 0;
    const expenseRatio = totalProfit > 0 ? (totalExpense / totalProfit) * 100 : 0;
    const avgDailySale = records.length > 0 ? totalSales / records.length : 0;

    return {
      count: records.length,
      totalSales: totalSales,
      totalProfit: totalProfit,
      totalExpense: totalExpense,
      netSavings: netSavings,
      profitMargin: profitMargin,
      expenseRatio: expenseRatio,
      avgDailySale: avgDailySale,
      bestDay: bestDay,
      maxExpenseDay: maxExpenseDay
    };
  }

  function renderKPIs(m) {
    const sVal = document.getElementById("kpi-sales-val");
    const sSub = document.getElementById("kpi-sales-sub");
    const pVal = document.getElementById("kpi-profit-val");
    const pSub = document.getElementById("kpi-profit-sub");
    const eVal = document.getElementById("kpi-expense-val");
    const eSub = document.getElementById("kpi-expense-sub");
    const nVal = document.getElementById("kpi-net-val");
    const nSub = document.getElementById("kpi-net-sub");

    if (sVal) sVal.textContent = formatRs(m.totalSales);
    if (sSub) sSub.textContent = "औसत दैनिक: " + formatRs(m.avgDailySale);

    if (pVal) pVal.textContent = formatRs(m.totalProfit);
    if (pSub) pSub.textContent = "नाफा मार्जिन: " + m.profitMargin.toFixed(1) + "%";

    if (eVal) eVal.textContent = formatRs(m.totalExpense);
    if (eSub) eSub.textContent = "नाफाको " + m.expenseRatio.toFixed(1) + "% खर्च";

    if (nVal) nVal.textContent = formatRs(m.netSavings);
    if (nSub) {
      nSub.textContent =
        m.netSavings >= 0
          ? "✅ सकारात्मक बचत (Positive Net)"
          : "⚠️ खर्च घटाउनुहोस् (Review Expenses)";
    }
  }

  function renderBarChart(records) {
    const wrap = document.getElementById("bi-bar-chart");
    if (!wrap) return;

    const slice = records.slice(-10);
    const width = 560;
    const height = 225;
    const padL = 46;
    const padR = 14;
    const padT = 16;
    const padB = 34;
    const chartW = width - padL - padR;
    const chartH = height - padT - padB;

    let maxVal = 1;
    slice.forEach(function (r) {
      maxVal = Math.max(maxVal, r.sale, r.profit, r.expense);
    });

    const groupW = chartW / Math.max(1, slice.length);
    const barW = Math.max(6, Math.min(16, (groupW - 10) / 3));

    let svg = '<svg viewBox="0 0 ' + width + " " + height + '" role="img" aria-label="Sales Profit Expense Chart">';

    // Horizontal grid lines
    for (let g = 0; g <= 4; g++) {
      const y = padT + (chartH * g) / 4;
      const val = Math.round(maxVal * (1 - g / 4));
      svg += '<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (width - padR) + '" y2="' + y.toFixed(1) + '" stroke="currentColor" stroke-opacity="0.12" stroke-dasharray="3 3"/>';
      svg += '<text x="' + (padL - 6) + '" y="' + (y + 3).toFixed(1) + '" text-anchor="end" font-size="9.5" fill="currentColor" opacity="0.6">' + (val >= 1000 ? Math.round(val / 1000) + "k" : val) + "</text>";
    }

    slice.forEach(function (r, idx) {
      const cx = padL + idx * groupW + groupW / 2;
      const vals = [
        { v: r.sale, color: "#047857" },
        { v: r.profit, color: "#f59e0b" },
        { v: r.expense, color: "#be123c" }
      ];

      vals.forEach(function (item, bIdx) {
        const bh = Math.max(2, (item.v / maxVal) * chartH);
        const bx = cx - (barW * 1.5 + 2) + bIdx * (barW + 2);
        const by = padT + chartH - bh;
        svg += '<rect x="' + bx.toFixed(1) + '" y="' + by.toFixed(1) + '" width="' + barW.toFixed(1) + '" height="' + bh.toFixed(1) + '" rx="3" fill="' + item.color + '"><title>' + r.label + ": " + formatRs(item.v) + "</title></rect>";
      });

      const shortLabel = r.label.length > 7 ? r.label.slice(-5) : r.label;
      svg += '<text x="' + cx.toFixed(1) + '" y="' + (height - 10) + '" text-anchor="middle" font-size="9.5" fill="currentColor" opacity="0.72">' + shortLabel + "</text>";
    });

    svg += "</svg>";
    wrap.innerHTML = svg;
  }

  function renderDonutChart(m) {
    const wrap = document.getElementById("bi-donut-chart");
    if (!wrap) return;

    const costOfGoods = Math.max(0, m.totalSales - m.totalProfit);
    const netPos = Math.max(0, m.netSavings);
    const total = Math.max(1, costOfGoods + m.totalExpense + netPos);

    const segments = [
      { label: "माल लागत (Cost)", value: costOfGoods, color: "#b45309" },
      { label: "दैनिक खर्च (Expense)", value: m.totalExpense, color: "#be123c" },
      { label: "खुद बचत (Net)", value: netPos, color: "#047857" }
    ];

    const r = 56;
    const circ = 2 * Math.PI * r;
    let offset = 0;

    let svg = '<svg viewBox="0 0 160 160" width="160" height="160" role="img" aria-label="Revenue Split Donut">';
    svg += '<circle cx="80" cy="80" r="' + r + '" fill="none" stroke="currentColor" stroke-opacity="0.08" stroke-width="22"/>';

    segments.forEach(function (seg) {
      const pct = seg.value / total;
      const dash = pct * circ;
      svg +=
        '<circle cx="80" cy="80" r="' +
        r +
        '" fill="none" stroke="' +
        seg.color +
        '" stroke-width="22" stroke-dasharray="' +
        dash.toFixed(2) +
        " " +
        (circ - dash).toFixed(2) +
        '" stroke-dashoffset="' +
        (-offset).toFixed(2) +
        '" transform="rotate(-90 80 80)"/>';
      offset += dash;
    });

    svg += '<text x="80" y="76" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor" opacity="0.7">नाफा %</text>';
    svg += '<text x="80" y="95" text-anchor="middle" font-size="18" font-weight="900" fill="currentColor">' + m.profitMargin.toFixed(1) + "%</text>";
    svg += "</svg>";

    let legendHtml = '<div class="donut-legend">';
    segments.forEach(function (seg) {
      const pct = ((seg.value / total) * 100).toFixed(1);
      legendHtml +=
        '<div class="donut-leg-row">' +
        '<span class="leg-dot" style="background:' + seg.color + '"></span>' +
        "<span>" + seg.label + ": " + pct + "% (" + formatRs(seg.value) + ")</span>" +
        "</div>";
    });
    legendHtml += "</div>";

    wrap.innerHTML = svg + legendHtml;
  }

  function renderSmartInsights(m) {
    const list = document.getElementById("bi-insights-list");
    if (!list) return;

    const marginGrade =
      m.profitMargin >= 25
        ? "उत्कृष्ट नाफा मार्जिन (Excellent Margin ≥ 25%)"
        : m.profitMargin >= 18
          ? "राम्रो नाफा मार्जिन (Healthy Retail Margin)"
          : "नाफा मार्जिन सुधार्न सकिन्छ (Margin Optimization Opportunity)";

    const insights = [
      {
        icon: "🏆",
        title: "सर्वोत्कृष्ट बिक्री दिन (Best Sales Day)",
        body: m.bestDay.label + " मा सबैभन्दा बढी " + formatRs(m.bestDay.sale) + " बिक्री र " + formatRs(m.bestDay.profit) + " नाफा भयो।"
      },
      {
        icon: "💎",
        title: "नाफा स्वास्थ्य (Profit Margin Health)",
        body: "हालको औसत नाफा दर " + m.profitMargin.toFixed(1) + "% छ — " + marginGrade + "।"
      },
      {
        icon: "🧾",
        title: "खर्च नियन्त्रण (Expense Control)",
        body: "कुल नाफाको " + m.expenseRatio.toFixed(1) + "% दैनिक खर्चमा गएको छ (उच्चतम खर्च दिन: " + m.maxExpenseDay.label + ", " + formatRs(m.maxExpenseDay.expense) + ")।"
      },
      {
        icon: "🤝",
        title: "५ साझेदार खुद बचत हिस्सा (5-Partner Net Share)",
        body: "कुल खुद बचत " + formatRs(m.netSavings) + " मध्ये प्रति साझेदार (÷५) औसत हिस्सा " + formatRs(m.netSavings / 5) + " हुन्छ।"
      }
    ];

    list.innerHTML = insights
      .map(function (item) {
        return (
          '<article class="insight-card">' +
          '<span class="insight-icon" aria-hidden="true">' + item.icon + "</span>" +
          "<div><h4>" + item.title + "</h4><p>" + item.body + "</p></div>" +
          "</article>"
        );
      })
      .join("");
  }

  function updateStatusBar() {
    const badge = document.getElementById("bi-status-badge");
    if (!badge) return;
    if (isSampleMode) {
      badge.textContent = "🔒 नमूना दृश्य (Sample Demo • " + activeRecords.length + " दिन)";
    } else {
      badge.textContent = "✅ तपाईंको निजी डाटा लोड भयो (Your Local Data • " + activeRecords.length + " रो)";
    }
  }

  function renderDashboardAll() {
    const metrics = computeMetrics(activeRecords);
    updateStatusBar();
    renderKPIs(metrics);
    renderBarChart(activeRecords);
    renderDonutChart(metrics);
    renderSmartInsights(metrics);
  }

  // =========================================================================
  // CSV / GOOGLE SHEET COPY-PASTE PARSER (100% Local)
  // =========================================================================
  function parseNumber(val) {
    if (!val) return 0;
    const cleaned = String(val).replace(/[^0-9.-]/g, "");
    const parsed = parseFloat(cleaned);
    return isNaN(parsed) ? 0 : parsed;
  }

  function parseTabularText(text) {
    const lines = String(text || "").split(/\r?\n/);
    const parsed = [];

    lines.forEach(function (line, idx) {
      const trimmed = line.trim();
      if (!trimmed) return;
      const cols = trimmed.indexOf("\t") !== -1 ? trimmed.split("\t") : trimmed.split(",");
      if (cols.length < 2) return;

      const label = cols[0].trim();
      const n1 = parseNumber(cols[1]);
      const n2 = cols.length >= 3 ? parseNumber(cols[2]) : 0;
      const n3 = cols.length >= 4 ? parseNumber(cols[3]) : 0;

      // Skip header rows with zero numeric values
      if (n1 === 0 && n2 === 0 && n3 === 0) return;

      parsed.push({
        label: label || "दिन " + (idx + 1),
        sale: n1,
        profit: n2,
        expense: n3
      });
    });

    return parsed;
  }

  // =========================================================================
  // 4-SLIDE ROYAL PARTNER PRESENTATION MODE
  // =========================================================================
  function renderSlide() {
    const stage = document.getElementById("present-stage");
    const counter = document.getElementById("present-counter");
    const dots = document.getElementById("present-dots");
    if (!stage) return;

    const m = computeMetrics(activeRecords);
    const totalSlides = 4;
    currentSlide = Math.max(0, Math.min(totalSlides - 1, currentSlide));

    if (counter) counter.textContent = (currentSlide + 1) + " / " + totalSlides;

    if (dots) {
      let dHtml = "";
      for (let i = 0; i < totalSlides; i++) {
        dHtml += '<span class="p-dot' + (i === currentSlide ? " is-active" : "") + '"></span>';
      }
      dots.innerHTML = dHtml;
    }

    if (currentSlide === 0) {
      stage.innerHTML =
        '<span class="slide-kicker">॥ श्री गणेशाय नमः ॥ • साझेदार मासिक समीक्षा (Partner Review)</span>' +
        '<h2 id="present-slide-title" class="slide-title">विनायक स्टोर — व्यापार सारांश (Executive Overview)</h2>' +
        '<p style="margin:0;color:#f6dbb2;">प्रोप्राइटर: <strong>श्रीमान् राजेश एवं श्रीमती कमला</strong> • सञ्चालक: <strong>राहुल एवं रेसब</strong></p>' +
        '<div class="slide-grid">' +
        '<div class="slide-metric"><span>कुल बिक्री (Total Sales)</span><strong>' + formatRs(m.totalSales) + "</strong></div>" +
        '<div class="slide-metric"><span>कुल नाफा (Total Profit)</span><strong>' + formatRs(m.totalProfit) + "</strong></div>" +
        '<div class="slide-metric"><span>कुल खर्च (Total Expense)</span><strong>' + formatRs(m.totalExpense) + "</strong></div>" +
        '<div class="slide-metric"><span>खुद बचत (Net Savings)</span><strong>' + formatRs(m.netSavings) + "</strong></div>" +
        "</div>";
    } else if (currentSlide === 1) {
      stage.innerHTML =
        '<span class="slide-kicker">स्लाइड २ • नाफा र दक्षता (Profitability &amp; Efficiency)</span>' +
        '<h2 id="present-slide-title" class="slide-title">नाफा मार्जिन र खर्च अनुपात (Margin &amp; Expense Ratio)</h2>' +
        '<div class="slide-grid">' +
        '<div class="slide-metric"><span>औसत नाफा मार्जिन (Profit Margin)</span><strong>' + m.profitMargin.toFixed(1) + "%</strong></div>" +
        '<div class="slide-metric"><span>खर्च / नाफा अनुपात (Expense Ratio)</span><strong>' + m.expenseRatio.toFixed(1) + "%</strong></div>" +
        '<div class="slide-metric"><span>औसत दैनिक बिक्री (Avg Daily Sale)</span><strong>' + formatRs(m.avgDailySale) + "</strong></div>" +
        "</div>";
    } else if (currentSlide === 2) {
      stage.innerHTML =
        '<span class="slide-kicker">स्लाइड ३ • मुख्य उपलब्धि (Key Highlights)</span>' +
        '<h2 id="present-slide-title" class="slide-title">शीर्ष दिन र ५ साझेदार बचत हिस्सा (Highlights &amp; Partner Share)</h2>' +
        '<div class="slide-grid">' +
        '<div class="slide-metric"><span>सर्वोत्कृष्ट बिक्री दिन (' + m.bestDay.label + ")</span><strong>" + formatRs(m.bestDay.sale) + "</strong></div>" +
        '<div class="slide-metric"><span>उच्चतम खर्च दिन (' + m.maxExpenseDay.label + ")</span><strong>" + formatRs(m.maxExpenseDay.expense) + "</strong></div>" +
        '<div class="slide-metric"><span>प्रति साझेदार खुद बचत (÷५)</span><strong>' + formatRs(m.netSavings / 5) + "</strong></div>" +
        "</div>";
    } else {
      stage.innerHTML =
        '<span class="slide-kicker">स्लाइड ४ • आगामी कार्ययोजना (Action Plan)</span>' +
        '<h2 id="present-slide-title" class="slide-title">धन्यवाद एवं शुभ लाभ (Thank You &amp; Next Steps)</h2>' +
        '<div class="slide-grid">' +
        '<div class="slide-metric"><span>१. दैनिक बिक्री र नाफा</span><strong style="font-size:1.1rem;">हरेक साँझ सिट १ मा अपडेट</strong></div>' +
        '<div class="slide-metric"><span>२. खर्च नियन्त्रण</span><strong style="font-size:1.1rem;">सिट २ बाट दैनिक निगरानी</strong></div>' +
        '<div class="slide-metric"><span>३. नयाँ नेपाली महिना</span><strong style="font-size:1.1rem;">Row 1 को ☐ बाट १ क्लिकमा तयार</strong></div>' +
        "</div>";
    }
  }

  function initBiStudio() {
    // View tabs
    document.querySelectorAll(".bi-tab").forEach(function (tab) {
      tab.addEventListener("click", function () {
        const target = tab.getAttribute("data-bi-tab");
        document.querySelectorAll(".bi-tab").forEach(function (t) {
          const active = t === tab;
          t.classList.toggle("is-active", active);
          t.setAttribute("aria-selected", String(active));
        });
        ["dashboard", "insights", "import"].forEach(function (name) {
          const panel = document.getElementById("bi-panel-" + name);
          if (panel) {
            const show = name === target;
            panel.hidden = !show;
            panel.classList.toggle("is-active", show);
          }
        });
      });
    });

    // Sample Demo button
    const demoBtn = document.getElementById("bi-demo-btn");
    if (demoBtn) {
      demoBtn.addEventListener("click", function () {
        activeRecords = SAMPLE_RECORDS.slice();
        isSampleMode = true;
        renderDashboardAll();
        const dashTab = document.querySelector('[data-bi-tab="dashboard"]');
        if (dashTab) dashTab.click();
      });
    }

    // CSV file input (100% local FileReader)
    const csvInput = document.getElementById("bi-csv-input");
    if (csvInput) {
      csvInput.addEventListener("change", function () {
        const file = csvInput.files && csvInput.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = function (ev) {
          const rows = parseTabularText(ev.target.result);
          if (rows.length > 0) {
            activeRecords = rows;
            isSampleMode = false;
            renderDashboardAll();
            const dashTab = document.querySelector('[data-bi-tab="dashboard"]');
            if (dashTab) dashTab.click();
          }
        };
        reader.readAsText(file);
        csvInput.value = "";
      });
    }

    // Paste analyzer
    const analyzeBtn = document.getElementById("bi-analyze-paste-btn");
    const clearBtn = document.getElementById("bi-clear-btn");
    const pasteArea = document.getElementById("bi-paste-area");

    if (analyzeBtn && pasteArea) {
      analyzeBtn.addEventListener("click", function () {
        const rows = parseTabularText(pasteArea.value);
        if (rows.length > 0) {
          activeRecords = rows;
          isSampleMode = false;
          renderDashboardAll();
          const dashTab = document.querySelector('[data-bi-tab="dashboard"]');
          if (dashTab) dashTab.click();
        }
      });
    }

    if (clearBtn && pasteArea) {
      clearBtn.addEventListener("click", function () {
        pasteArea.value = "";
      });
    }

    // Presentation Mode dialog
    const presentBtn = document.getElementById("bi-present-btn");
    const presentModal = document.getElementById("bi-presentation-modal");
    const closeBtn = document.getElementById("present-close-btn");
    const prevBtn = document.getElementById("present-prev-btn");
    const nextBtn = document.getElementById("present-next-btn");
    const printBtn = document.getElementById("present-print-btn");

    if (presentBtn && presentModal) {
      presentBtn.addEventListener("click", function () {
        currentSlide = 0;
        renderSlide();
        if (typeof presentModal.showModal === "function") {
          presentModal.showModal();
        } else {
          presentModal.setAttribute("open", "open");
        }
      });
    }

    if (closeBtn && presentModal) {
      closeBtn.addEventListener("click", function () {
        presentModal.close();
      });
    }

    if (prevBtn) {
      prevBtn.addEventListener("click", function () {
        currentSlide = (currentSlide + 3) % 4;
        renderSlide();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        currentSlide = (currentSlide + 1) % 4;
        renderSlide();
      });
    }

    if (printBtn) {
      printBtn.addEventListener("click", function () {
        window.print();
      });
    }

    document.addEventListener("keydown", function (ev) {
      if (!presentModal || !presentModal.open) return;
      if (ev.key === "ArrowRight") {
        currentSlide = (currentSlide + 1) % 4;
        renderSlide();
      } else if (ev.key === "ArrowLeft") {
        currentSlide = (currentSlide + 3) % 4;
        renderSlide();
      }
    });

    renderDashboardAll();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initBiStudio);
  } else {
    initBiStudio();
  }
})();
