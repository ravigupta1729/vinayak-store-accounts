/**
 * ============================================================================
 * Vinayak Store — Reusable Sheet Automation (SheetAutomation.gs)
 * ============================================================================
 * Attach this script to Monthly/Yearly Google Sheets (Sheets 1, 2, 3, 6, 7):
 *   Extensions -> Apps Script -> Paste this file -> Save -> Reload Sheet.
 *
 * FEATURES:
 * - Desktop Custom Menu:
 *     📅 नेपाली महिना (Nepali Month) -> ➕ अर्को महिना बनाउनुहोस् (Create Next Month)
 *     (For Sheet 1: also adds ➕ उही मितिमा अर्को बिल थप्नुहोस् / Add Extra Bill Row)
 *     (For Sheet 3: 📅 नेपाली वर्ष -> ➕ अर्को वर्ष बनाउनुहोस् / Create Next Year)
 * - Mobile Trigger:
 *     Tick the Row 1 checkbox in cell D1 -> automatically resets D1 to FALSE
 *     and generates the next clean Nepali Month (or Year) tab!
 * - Data-Saving:
 *     Automatically deletes unused columns and excess rows on every new tab.
 * ============================================================================
 */

// Fallback URL if A1 formula does not already contain a Back-to-Website hyperlink
var FALLBACK_WEBSITE_URL = "https://ravigupta1729.github.io/vinayak-store-accounts/";

// Optional manual override: "", "GOODS_PURCHASED", "SALES_PROFIT",
// "MONTHLY_BILLS", "DAILY_EXPENSES", or "INCOME_EXPENSE".
// Leave blank ("") for automatic detection from Row 2 headers.
var SHEET_TYPE_OVERRIDE = "";

// Bikram Sambat (BS) days-per-month table (2080 - 2095)
// Identical to app.js and SetupAll7Sheets.gs
var BS_MONTH_DAYS = {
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

var BS_MONTHS_NE = [
  "बैशाख", "जेठ", "असार", "साउन", "भदौ", "असोज",
  "कार्तिक", "मंसिर", "पुस", "माघ", "फागुन", "चैत"
];

var NEPALI_WEEKDAYS = [
  "आइतबार", "सोमबार", "मंगलबार", "बुधबार", "बिहिबार", "शुक्रबार", "शनिबार"
];

var NEPALI_DIGITS = ["०", "१", "२", "३", "४", "५", "६", "७", "८", "९"];

var STYLE = {
  ROW1_BG: "#F1F5F9",
  BACK_BG: "#0F172A",
  BACK_FG: "#FFFFFF",
  TRIGGER_BG: "#FEF3C7",
  TRIGGER_FG: "#92400E",
  TRIGGER_BORDER: "#F59E0B",
  SUBTOTAL_BG: "#F8FAFC",
  GRID_BORDER: "#E2E8F0",
  BORDER_COLOR: "#CBD5E1"
};

// Unique, refined executive color theme per spreadsheet (identical to SetupAll7Sheets.gs)
var SHEET_THEMES = {
  GOODS_PURCHASED: { header: "#1E3A8A", total: "#DBEAFE", totalText: "#1E3A8A", zebra: "#F8FAFC", accent: "#1E3A8A" },
  SALES_PROFIT:    { header: "#065F46", total: "#D1FAE5", totalText: "#065F46", zebra: "#F0FDF4", accent: "#065F46" },
  MONTHLY_BILLS:   { header: "#115E59", total: "#CCFBF1", totalText: "#115E59", zebra: "#F0FDFA", accent: "#115E59" },
  INVESTMENT:      { header: "#581C87", total: "#F3E8FF", totalText: "#581C87", zebra: "#FAF5FF", accent: "#581C87" },
  LOAN:            { header: "#881337", total: "#FFE4E6", totalText: "#881337", zebra: "#FFF1F2", accent: "#881337" },
  DAILY_EXPENSES:  { header: "#9A3412", total: "#FFEDD5", totalText: "#9A3412", zebra: "#FFF7ED", accent: "#9A3412" },
  INCOME_EXPENSE:  { header: "#0F172A", total: "#E2E8F0", totalText: "#0F172A", zebra: "#F8FAFC", accent: "#0F172A" }
};

// ============================================================================
// 1. DESKTOP MENU & MOBILE CHECKBOX TRIGGERS
// ============================================================================

function onOpen() {
  var ui = SpreadsheetApp.getUi();
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheetType = detectSheetType(ss);

  if (sheetType === "MONTHLY_BILLS") {
    ui.createMenu("📅 नेपाली वर्ष (Nepali Year)")
      .addItem("➕ अर्को वर्ष बनाउनुहोस् (Create Next Year)", "createNextNepaliYearTab")
      .addToUi();
    return;
  }

  var menu = ui.createMenu("📅 नेपाली महिना (Nepali Month)")
    .addItem("➕ अर्को महिना बनाउनुहोस् (Create Next Month)", "createNextNepaliMonthTab")
    .addItem("🔄 मिति फर्म्याट मिलाउनुहोस् (Reformat Current Tab Dates)", "reformatCurrentTabDates");

  if (sheetType === "GOODS_PURCHASED") {
    menu.addSeparator();
    menu.addItem("➕ उही मितिमा अर्को बिल थप्नुहोस् (Add Extra Bill Row)", "addExtraBillRow");
  }

  menu.addToUi();
}

/**
 * Simple trigger for Mobile & Desktop: ticking D1 checkbox creates Next Month / Year.
 */
function onEdit(e) {
  if (!e || !e.range) return;
  var range = e.range;

  // Watch Row 1, Column D (4)
  if (range.getRow() !== 1 || range.getColumn() !== 4) return;
  if (e.value !== "TRUE" && range.getValue() !== true) return;

  // Immediately reset checkbox to FALSE so it can be reused next time
  range.setValue(false);

  var ss = e.source || SpreadsheetApp.getActiveSpreadsheet();
  var sheetType = detectSheetType(ss);

  if (sheetType === "MONTHLY_BILLS") {
    createNextNepaliYearTab();
  } else {
    createNextNepaliMonthTab();
  }
}

// ============================================================================
// 2. CREATE NEXT NEPALI MONTH TAB (Sheets 1, 2, 6, 7)
// ============================================================================

function createNextNepaliMonthTab() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheetType = detectSheetType(ss);
  var sheets = ss.getSheets();

  var latestYear = -1;
  var latestMonth = -1;
  var latestSheet = null;
  var pattern = /^(\d{4})-(\d{2})\s+/;

  for (var i = 0; i < sheets.length; i++) {
    var name = sheets[i].getName().trim();
    var match = name.match(pattern);
    if (match) {
      var y = parseInt(match[1], 10);
      var m = parseInt(match[2], 10);
      if (y > latestYear || (y === latestYear && m > latestMonth)) {
        latestYear = y;
        latestMonth = m;
        latestSheet = sheets[i];
      }
    }
  }

  if (!latestSheet) {
    ss.toast(
      "कुनै 'YYYY-MM महिना' ट्याब भेटिएन। (No YYYY-MM month tab found.)",
      "विनायक स्टोर (Vinayak Store)",
      5
    );
    return;
  }

  var nextYear = latestMonth === 12 ? latestYear + 1 : latestYear;
  var nextMonth = latestMonth === 12 ? 1 : latestMonth + 1;

  if (!BS_MONTH_DAYS[nextYear]) {
    ss.toast(
      "बि.सं. " + nextYear + " पात्रो तालिकामा छैन (BS " + nextYear + " is outside 2080–2095).",
      "विनायक स्टोर (Vinayak Store)",
      6
    );
    return;
  }

  var nextTabName = formatMonthTabName(nextYear, nextMonth);
  var existing = ss.getSheetByName(nextTabName);
  if (existing) {
    ss.setActiveSheet(existing);
    ss.toast(
      "ट्याब '" + nextTabName + "' पहिले नै छ। (Tab already exists.)",
      "विनायक स्टोर (Vinayak Store)",
      5
    );
    return;
  }

  var days = BS_MONTH_DAYS[nextYear][nextMonth - 1];
  var backFormula = getBackLinkFormula(latestSheet);
  var colCount = latestSheet.getLastColumn();
  var headers = latestSheet.getRange(2, 1, 1, colCount).getValues()[0];
  var colWidths = captureColumnWidths(latestSheet, colCount);
  if (colWidths.length > 0 && colWidths[0] < 185) {
    colWidths[0] = 185;
  }

  var theme = SHEET_THEMES[sheetType] || SHEET_THEMES.INCOME_EXPENSE;
  var newSheet = ss.insertSheet(nextTabName, 0);
  setupRow1NavAndTrigger(newSheet, backFormula, "MONTHLY", colCount);
  setupRow2Headers(newSheet, headers, theme);

  var lastDataRow = 2 + days;
  var totalRow = lastDataRow + 1;
  var lastActiveRow = totalRow;

  var rows = buildMonthlyDateRows(nextYear, nextMonth, days, colCount);

  if (sheetType === "DAILY_EXPENSES") {
    for (var d = 0; d < days; d++) {
      var r = 3 + d;
      rows[d][8] = '=IF(COUNTA(B' + r + ',D' + r + ',F' + r + ',H' + r + ')=0, "", SUM(B' + r + ',D' + r + ',F' + r + ',H' + r + '))';
    }
  } else if (sheetType === "INVESTMENT") {
    for (var di = 0; di < days; di++) {
      var ri = 3 + di;
      rows[di][6] = '=IF(COUNTA(B' + ri + ':F' + ri + ')=0, "", SUM(B' + ri + ':F' + ri + '))';
    }
  } else if (sheetType === "LOAN") {
    for (var dl = 0; dl < days; dl++) {
      var rl = 3 + dl;
      rows[dl][4] = '=IF(COUNTA(B' + rl + ':D' + rl + ')=0, "", (B' + rl + '+C' + rl + ')*D' + rl + ')';
      rows[dl][5] = '=IF(COUNTA(B' + rl + ':C' + rl + ')=0, "", B' + rl + '+C' + rl + '+E' + rl + ')';
      rows[dl][7] = '=IF(F' + rl + '="", "", F' + rl + '-G' + rl + ')';
    }
  }

  newSheet.getRange(3, 1, days, colCount).setValues(rows);
  newSheet.getRange(3, 1, days, 1).setNumberFormat("@");
  applyZebraStriping(newSheet, 3, lastDataRow, colCount, theme);

  // Sheet-specific number formats & Monthly Total formulas
  if (sheetType === "GOODS_PURCHASED") {
    newSheet.getRange(3, 4, days, 1).setNumberFormat("#,##0");
    newSheet.getRange(totalRow, 1).setValue("मासिक कुल रकम (Monthly Total)");
    newSheet.getRange(totalRow, 4).setFormula("=SUM(D3:D" + lastDataRow + ")").setNumberFormat("#,##0");
    styleTotalRow(newSheet, totalRow, colCount, theme);
  } else if (sheetType === "SALES_PROFIT") {
    newSheet.getRange(3, 2, days, 3).setNumberFormat("#,##0");

    // Row T: Monthly Total
    newSheet.getRange(totalRow, 1).setValue("मासिक कुल (Monthly Total)");
    newSheet.getRange(totalRow, 2).setFormula("=SUM(B3:B" + lastDataRow + ")").setNumberFormat("#,##0");
    newSheet.getRange(totalRow, 3).setFormula("=SUM(C3:C" + lastDataRow + ")").setNumberFormat("#,##0");
    newSheet.getRange(totalRow, 4).setFormula("=SUM(D3:D" + lastDataRow + ")").setNumberFormat("#,##0");
    styleTotalRow(newSheet, totalRow, colCount, theme);

    // Row T+1: Auto-link Last Month Carryover (+/-) to previous tab's Closing Net cell
    var carryoverRowS2 = totalRow + 1;
    var closingRowS2 = totalRow + 2;
    var prevClosingRowS2 = findClosingNetRow(latestSheet, "SALES_PROFIT");
    var prevTabEscapedS2 = latestSheet.getName().replace(/'/g, "''");

    newSheet.getRange(carryoverRowS2, 1).setValue("अघिल्लो महिनाको बाँकी (Last Month Carryover +/-)");
    newSheet.getRange(carryoverRowS2, 3)
      .setFormula("='" + prevTabEscapedS2 + "'!C" + prevClosingRowS2)
      .setNumberFormat("#,##0");
    newSheet.setRowHeight(carryoverRowS2, 30);
    newSheet.getRange(carryoverRowS2, 1, 1, colCount)
      .setBackground(STYLE.SUBTOTAL_BG)
      .setFontWeight("bold")
      .setVerticalAlignment("middle");

    // Row T+2: Closing Net Profit/Loss + Margin %
    newSheet.getRange(closingRowS2, 1).setValue("अन्तिम खुद नाफा/नोक्सान (Closing Net Profit/Loss)");
    newSheet.getRange(closingRowS2, 3).setFormula("=C" + totalRow + "+C" + carryoverRowS2).setNumberFormat("#,##0");
    newSheet.getRange(closingRowS2, 4).setFormula('="नाफा % (Margin): " & TEXT(IFERROR(C' + totalRow + '/B' + totalRow + ', 0), "0.0%")');
    styleTotalRow(newSheet, closingRowS2, colCount, theme);

    applyCarryoverConditionalFormatting(newSheet, newSheet.getRange(carryoverRowS2, 3, 2, 1));
    lastActiveRow = closingRowS2;
  } else if (sheetType === "DAILY_EXPENSES") {
    [2, 4, 6, 8, 9].forEach(function (colIdx) {
      newSheet.getRange(3, colIdx, days, 1).setNumberFormat("#,##0");
    });
    newSheet.getRange(totalRow, 1).setValue("मासिक कुल (Monthly Total)");
    [
      { col: 2, letter: "B" },
      { col: 4, letter: "D" },
      { col: 6, letter: "F" },
      { col: 8, letter: "H" },
      { col: 9, letter: "I" }
    ].forEach(function (p) {
      newSheet.getRange(totalRow, p.col)
        .setFormula("=SUM(" + p.letter + "3:" + p.letter + lastDataRow + ")")
        .setNumberFormat("#,##0");
    });
    styleTotalRow(newSheet, totalRow, colCount, theme);
  } else if (sheetType === "INCOME_EXPENSE") {
    newSheet.getRange(3, 2, days, 2).setNumberFormat("#,##0");

    // Row T: Monthly Total + This Month Net
    newSheet.getRange(totalRow, 1).setValue("मासिक कुल (Monthly Total)");
    newSheet.getRange(totalRow, 2).setFormula("=SUM(B3:B" + lastDataRow + ")").setNumberFormat("#,##0");
    newSheet.getRange(totalRow, 3).setFormula("=SUM(C3:C" + lastDataRow + ")").setNumberFormat("#,##0");
    newSheet.getRange(totalRow, 4).setFormula('="यो महिनाको खुद (This Month Net): " & TEXT(B' + totalRow + '-C' + totalRow + ', "#,##0")');
    styleTotalRow(newSheet, totalRow, colCount, theme);

    // Row T+1: Auto-link Last Month Carryover (+/-) to previous tab's Closing Net cell
    var carryoverRowS7 = totalRow + 1;
    var closingRowS7 = totalRow + 2;
    var prevClosingRowS7 = findClosingNetRow(latestSheet, "INCOME_EXPENSE");
    var prevTabEscapedS7 = latestSheet.getName().replace(/'/g, "''");

    newSheet.getRange(carryoverRowS7, 1).setValue("अघिल्लो महिनाको बाँकी (Last Month Carryover +/-)");
    newSheet.getRange(carryoverRowS7, 2).setValue("अघिल्लो महिनाको बाँकी (+/-)");
    newSheet.getRange(carryoverRowS7, 3)
      .setFormula("='" + prevTabEscapedS7 + "'!C" + prevClosingRowS7)
      .setNumberFormat("#,##0");
    newSheet.setRowHeight(carryoverRowS7, 30);
    newSheet.getRange(carryoverRowS7, 1, 1, colCount)
      .setBackground(STYLE.SUBTOTAL_BG)
      .setFontWeight("bold")
      .setVerticalAlignment("middle");

    // Row T+2: Closing Net Balance
    newSheet.getRange(closingRowS7, 1).setValue("अन्तिम खुद बाँकी (Closing Net Balance)");
    newSheet.getRange(closingRowS7, 2).setValue("अन्तिम खुद बाँकी (Closing Net)");
    newSheet.getRange(closingRowS7, 3).setFormula("=(B" + totalRow + "-C" + totalRow + ")+C" + carryoverRowS7).setNumberFormat("#,##0");
    styleTotalRow(newSheet, closingRowS7, colCount, theme);

    applyCarryoverConditionalFormatting(newSheet, newSheet.getRange(carryoverRowS7, 3, 2, 1));
    lastActiveRow = closingRowS7;
  } else if (sheetType === "INVESTMENT") {
    newSheet.getRange(3, 2, days, 6).setNumberFormat("#,##0");
    var invCols = ["B", "C", "D", "E", "F", "G"];
    var prevTotalRowInv = totalRow + 1;
    var cumTotalRowInv = totalRow + 2;
    var prevCumRow = findLabelRow(latestSheet, ["आजसम्मको कुल लगानी", "Cumulative Total"]);
    var prevTabEscapedInv = latestSheet.getName().replace(/'/g, "''");

    // Row T: Monthly Total
    newSheet.getRange(totalRow, 1).setValue("मासिक कुल (Monthly Total)");
    for (var cInv = 0; cInv < invCols.length; cInv++) {
      newSheet.getRange(totalRow, cInv + 2)
        .setFormula("=SUM(" + invCols[cInv] + "3:" + invCols[cInv] + lastDataRow + ")")
        .setNumberFormat("#,##0");
    }
    styleTotalRow(newSheet, totalRow, colCount, theme);

    // Row T+1: Auto-link Previous Months Total to previous tab's Cumulative Total row
    newSheet.getRange(prevTotalRowInv, 1).setValue("अघिल्लो महिनासम्मको कुल लगानी (Previous Months Total)");
    for (var pInv = 0; pInv < invCols.length; pInv++) {
      newSheet.getRange(prevTotalRowInv, pInv + 2)
        .setFormula("='" + prevTabEscapedInv + "'!" + invCols[pInv] + prevCumRow)
        .setNumberFormat("#,##0");
    }
    newSheet.setRowHeight(prevTotalRowInv, 30);
    newSheet.getRange(prevTotalRowInv, 1, 1, colCount)
      .setBackground(STYLE.SUBTOTAL_BG)
      .setFontWeight("bold")
      .setVerticalAlignment("middle");

    // Row T+2: Cumulative Total Till Now
    newSheet.getRange(cumTotalRowInv, 1).setValue("आजसम्मको कुल लगानी (Cumulative Total Till Now)");
    for (var kInv = 0; kInv < invCols.length; kInv++) {
      newSheet.getRange(cumTotalRowInv, kInv + 2)
        .setFormula("=" + invCols[kInv] + totalRow + "+" + invCols[kInv] + prevTotalRowInv)
        .setNumberFormat("#,##0");
    }
    styleTotalRow(newSheet, cumTotalRowInv, colCount, theme);

    lastActiveRow = cumTotalRowInv;
  } else if (sheetType === "LOAN") {
    newSheet.getRange(3, 2, days, 2).setNumberFormat("#,##0");
    newSheet.getRange(3, 4, days, 1).setNumberFormat("0.00%");
    newSheet.getRange(3, 5, days, 4).setNumberFormat("#,##0");

    var prevRemRowLoan = totalRow + 1;
    var carryIntRowLoan = totalRow + 2;
    var actualPayableRowLoan = totalRow + 3;
    var prevPayableRow = findLabelRow(latestSheet, ["आजसम्म तिर्नुपर्ने वास्तविक रकम", "Actual Payable Till Now"]);
    var prevTabEscapedLoan = latestSheet.getName().replace(/'/g, "''");

    // Row T: Monthly Total
    newSheet.getRange(totalRow, 1).setValue("मासिक कुल (Monthly Total)");
    [
      { col: 2, letter: "B" },
      { col: 3, letter: "C" },
      { col: 5, letter: "E" },
      { col: 6, letter: "F" },
      { col: 7, letter: "G" },
      { col: 8, letter: "H" }
    ].forEach(function (p) {
      newSheet.getRange(totalRow, p.col)
        .setFormula("=SUM(" + p.letter + "3:" + p.letter + lastDataRow + ")")
        .setNumberFormat("#,##0");
    });
    styleTotalRow(newSheet, totalRow, colCount, theme);

    // Row T+1: Auto-link Previous Month Remaining Loan to previous tab's Actual Payable Till Now (Col H)
    newSheet.getRange(prevRemRowLoan, 1).setValue("अघिल्लो महिनाको बाँकी ऋण (Previous Month Remaining Loan)");
    newSheet.getRange(prevRemRowLoan, 8)
      .setFormula("='" + prevTabEscapedLoan + "'!H" + prevPayableRow)
      .setNumberFormat("#,##0");
    newSheet.setRowHeight(prevRemRowLoan, 30);
    newSheet.getRange(prevRemRowLoan, 1, 1, colCount)
      .setBackground(STYLE.SUBTOTAL_BG)
      .setFontWeight("bold")
      .setVerticalAlignment("middle");

    // Row T+2: Carryover Interest %
    newSheet.getRange(carryIntRowLoan, 1).setValue("अघिल्लो बाँकीको मासिक ब्याज % (Carryover Interest %)");
    newSheet.getRange(carryIntRowLoan, 4).setValue(0).setNumberFormat("0.00%");
    newSheet.getRange(carryIntRowLoan, 5)
      .setFormula("=H" + prevRemRowLoan + "*D" + carryIntRowLoan)
      .setNumberFormat("#,##0");
    newSheet.setRowHeight(carryIntRowLoan, 30);
    newSheet.getRange(carryIntRowLoan, 1, 1, colCount)
      .setBackground(STYLE.SUBTOTAL_BG)
      .setFontWeight("bold")
      .setVerticalAlignment("middle");

    // Row T+3: Actual Payable Till Now
    newSheet.getRange(actualPayableRowLoan, 1).setValue("आजसम्म तिर्नुपर्ने वास्तविक रकम (Actual Payable Till Now)");
    newSheet.getRange(actualPayableRowLoan, 8)
      .setFormula("=H" + prevRemRowLoan + "+E" + carryIntRowLoan + "+H" + totalRow)
      .setNumberFormat("#,##0");
    styleTotalRow(newSheet, actualPayableRowLoan, colCount, theme);

    lastActiveRow = actualPayableRowLoan;
  } else {
    // Generic fallback for any custom monthly sheet
    newSheet.getRange(totalRow, 1).setValue("मासिक कुल (Monthly Total)");
    styleTotalRow(newSheet, totalRow, colCount, theme);
  }

  finalizeSheet(newSheet, lastActiveRow, colCount, 2, colWidths, theme);
  ss.setActiveSheet(newSheet);
  ss.toast(
    "नयाँ महिना '" + nextTabName + "' (" + days + " दिन) तयार भयो! (Created!)",
    "विनायक स्टोर (Vinayak Store)",
    5
  );
}

// ============================================================================
// 3. CREATE NEXT NEPALI YEAR TAB (Sheet 3: Monthly Bills & Rent)
// ============================================================================

function createNextNepaliYearTab() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheets = ss.getSheets();

  var latestYear = -1;
  var latestSheet = null;
  var yearPattern = /^(\d{4})$/;

  for (var i = 0; i < sheets.length; i++) {
    var name = sheets[i].getName().trim();
    var match = name.match(yearPattern);
    if (match) {
      var y = parseInt(match[1], 10);
      if (y > latestYear) {
        latestYear = y;
        latestSheet = sheets[i];
      }
    }
  }

  if (!latestSheet) {
    ss.toast(
      "कुनै 'YYYY' वर्ष ट्याब भेटिएन। (No YYYY year tab found.)",
      "विनायक स्टोर (Vinayak Store)",
      5
    );
    return;
  }

  var nextYear = latestYear + 1;
  var nextTabName = String(nextYear);
  var existing = ss.getSheetByName(nextTabName);
  if (existing) {
    ss.setActiveSheet(existing);
    ss.toast(
      "वर्ष ट्याब '" + nextTabName + "' पहिले नै छ। (Year tab already exists.)",
      "विनायक स्टोर (Vinayak Store)",
      5
    );
    return;
  }

  var backFormula = getBackLinkFormula(latestSheet);
  var colCount = latestSheet.getLastColumn();
  var headers = latestSheet.getRange(2, 1, 1, colCount).getValues()[0];
  var colWidths = captureColumnWidths(latestSheet, colCount);
  if (colWidths.length > 0 && colWidths[0] < 185) {
    colWidths[0] = 185;
  }

  var theme = SHEET_THEMES.MONTHLY_BILLS;
  var newSheet = ss.insertSheet(nextTabName, 0);
  setupRow1NavAndTrigger(newSheet, backFormula, "YEARLY", colCount);
  setupRow2Headers(newSheet, headers, theme);

  var rows = [];
  for (var m = 1; m <= 12; m++) {
    var rowNum = 2 + m;
    rows.push([
      formatMonthTabName(nextYear, m),
      "",
      "",
      "",
      "",
      "",
      "",
      "=SUM(C" + rowNum + ":G" + rowNum + ")",
      ""
    ]);
  }
  newSheet.getRange(3, 1, 12, colCount).setValues(rows);
  newSheet.getRange(3, 1, 12, 2).setNumberFormat("@");
  newSheet.getRange(3, 3, 12, 6).setNumberFormat("#,##0");
  applyZebraStriping(newSheet, 3, 14, colCount, theme);

  var totalRow = 15;
  newSheet.getRange(totalRow, 1).setValue("वार्षिक कुल (Yearly Total)");
  var sumCols = ["C", "D", "E", "F", "G", "H"];
  for (var c = 0; c < sumCols.length; c++) {
    newSheet.getRange(totalRow, c + 3)
      .setFormula("=SUM(" + sumCols[c] + "3:" + sumCols[c] + "14)")
      .setNumberFormat("#,##0");
  }
  styleTotalRow(newSheet, totalRow, colCount, theme);

  finalizeSheet(newSheet, totalRow, colCount, 2, colWidths, theme);
  ss.setActiveSheet(newSheet);
  ss.toast(
    "नयाँ वर्ष '" + nextTabName + "' तयार भयो! (Next year tab created!)",
    "विनायक स्टोर (Vinayak Store)",
    5
  );
}

// ============================================================================
// 4. ADD EXTRA BILL ROW FOR SAME DATE (Sheet 1: Goods Purchased)
// ============================================================================

function addExtraBillRow() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getActiveSheet();
  var activeRow = sheet.getActiveRange().getRow();
  var lastRow = sheet.getLastRow();

  if (activeRow < 3 || activeRow >= lastRow) {
    ss.toast(
      "कृपया मिति भएको रो छान्नुहोस् (Please select a date row above Monthly Total).",
      "विनायक स्टोर (Vinayak Store)",
      5
    );
    return;
  }

  var currentDate = sheet.getRange(activeRow, 1).getDisplayValue();
  sheet.insertRowAfter(activeRow);

  var newRow = activeRow + 1;
  var colCount = sheet.getLastColumn();
  sheet.getRange(newRow, 1).setNumberFormat("@").setValue(currentDate);
  sheet.getRange(newRow, 3).setValue("-");
  sheet.getRange(newRow, 4).setNumberFormat("#,##0");
  sheet.getRange(newRow, 1, 1, colCount)
    .setBackground(null)
    .setFontWeight("normal")
    .setBorder(true, true, true, true, true, true, STYLE.BORDER_COLOR, SpreadsheetApp.BorderStyle.SOLID);

  // Recalculate bottom Monthly Total SUM formula to guarantee inclusion
  var newTotalRow = lastRow + 1;
  var lastDataRow = newTotalRow - 1;
  sheet.getRange(newTotalRow, 4)
    .setFormula("=SUM(D3:D" + lastDataRow + ")")
    .setNumberFormat("#,##0");

  sheet.setActiveRange(sheet.getRange(newRow, 2));
  ss.toast(
    currentDate + " को लागि अतिरिक्त बिल रो थपियो। (Extra bill row added.)",
    "विनायक स्टोर (Vinayak Store)",
    4
  );
}

// ============================================================================
// 4B. ONE-CLICK REFORMAT HELPER FOR EXISTING MONTHLY TABS
// ============================================================================

function reformatCurrentTabDates() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getActiveSheet();
  var tabName = sheet.getName().trim();
  var match = tabName.match(/^(\d{4})-(\d{2})\s+/);

  if (!match) {
    ss.toast(
      "यो ट्याब 'YYYY-MM महिना' फर्म्याटमा छैन। (Tab name must start with YYYY-MM.)",
      "विनायक स्टोर (Vinayak Store)",
      5
    );
    return;
  }

  var bsYear = parseInt(match[1], 10);
  var bsMonth = parseInt(match[2], 10);
  if (!BS_MONTH_DAYS[bsYear] || bsMonth < 1 || bsMonth > 12) {
    ss.toast(
      "बि.सं. " + bsYear + " पात्रो तालिकामा छैन (BS year outside 2080–2095).",
      "विनायक स्टोर (Vinayak Store)",
      5
    );
    return;
  }

  var maxDays = BS_MONTH_DAYS[bsYear][bsMonth - 1];
  var lastRow = sheet.getLastRow();
  if (lastRow < 3) return;

  var colARange = sheet.getRange(3, 1, lastRow - 2, 1);
  var existingVals = colARange.getDisplayValues();
  var updatedCount = 0;

  for (var i = 0; i < existingVals.length; i++) {
    var raw = String(existingVals[i][0] || "").trim();
    if (
      raw.indexOf("मासिक कुल") !== -1 ||
      raw.indexOf("Monthly Total") !== -1 ||
      raw.indexOf("अघिल्लो महिनाको बाँकी") !== -1 ||
      raw.indexOf("Carryover") !== -1 ||
      raw.indexOf("अन्तिम खुद") !== -1 ||
      raw.indexOf("Closing Net") !== -1 ||
      raw.indexOf("मासिक नाफा") !== -1 ||
      raw.indexOf("अघिल्लो महिनासम्मको") !== -1 ||
      raw.indexOf("आजसम्मको कुल") !== -1 ||
      raw.indexOf("आजसम्म तिर्नुपर्ने") !== -1 ||
      raw.indexOf("Actual Payable") !== -1
    ) {
      break;
    }

    var dayNum = extractDayNumber(raw);
    if (!dayNum || dayNum < 1 || dayNum > maxDays) {
      dayNum = i + 1;
    }
    if (dayNum >= 1 && dayNum <= maxDays) {
      existingVals[i][0] = formatNepaliDate(bsYear, bsMonth, dayNum);
      updatedCount += 1;
    }
  }

  if (updatedCount > 0) {
    sheet.getRange(3, 1, updatedCount, 1)
      .setNumberFormat("@")
      .setValues(existingVals.slice(0, updatedCount));
  }

  if (sheet.getColumnWidth(1) < 185) {
    sheet.setColumnWidth(1, 185);
  }

  ss.toast(
    updatedCount + " वटा मिति नेपाली फर्म्याटमा मिल्यो! (Reformatted " + updatedCount + " dates.)",
    "विनायक स्टोर (Vinayak Store)",
    5
  );
}

function extractDayNumber(text) {
  if (!text) return null;
  // Convert any Devanagari digits to Western digits first
  var western = text.replace(/[०-९]/g, function (ch) {
    return String(NEPALI_DIGITS.indexOf(ch));
  });
  // Match YYYY/MM/DD or YYYY-MM-DD
  var ymd = western.match(/\d{4}[\/\-]\d{1,2}[\/\-](\d{1,2})/);
  if (ymd) return parseInt(ymd[1], 10);
  // Match "<Month> <day>,"
  var md = western.match(/(\d{1,2})\s*,/);
  if (md) return parseInt(md[1], 10);
  return null;
}

// ============================================================================
// 5. DETECTION & FORMATTING HELPERS
// ============================================================================

function detectSheetType(ss) {
  if (SHEET_TYPE_OVERRIDE) return SHEET_TYPE_OVERRIDE;

  var sheet = ss.getActiveSheet();
  var colCount = Math.max(sheet.getLastColumn(), 1);
  var headerText = sheet.getRange(2, 1, 1, colCount).getDisplayValues()[0].join(" | ");

  if (headerText.indexOf("थोक व्यापारी") !== -1 || headerText.indexOf("Dealer") !== -1) {
    return "GOODS_PURCHASED";
  }
  if (headerText.indexOf("सहकारी बचत") !== -1 || headerText.indexOf("Sahakari") !== -1) {
    return "SALES_PROFIT";
  }
  if (headerText.indexOf("पसल भाडा") !== -1 || headerText.indexOf("Shop Rent") !== -1) {
    return "MONTHLY_BILLS";
  }
  if (headerText.indexOf("रासन / पानी") !== -1 || headerText.indexOf("Rashan") !== -1) {
    return "DAILY_EXPENSES";
  }
  if (headerText.indexOf("कैफियत") !== -1 || headerText.indexOf("Remarks") !== -1) {
    return "INCOME_EXPENSE";
  }
  if (headerText.indexOf("सुन बन्धकी") !== -1 || headerText.indexOf("Gold Bandaki") !== -1 || headerText.indexOf("मासिक ब्याज दर") !== -1) {
    return "LOAN";
  }
  if (headerText.indexOf("क (A)") !== -1 || headerText.indexOf("ख (B)") !== -1) {
    return "INVESTMENT";
  }
  return "GENERIC_MONTHLY";
}

function getBackLinkFormula(sourceSheet) {
  var existingFormula = sourceSheet.getRange("A1").getFormula();
  if (existingFormula && existingFormula.toUpperCase().indexOf("HYPERLINK") !== -1) {
    return existingFormula;
  }
  return '=HYPERLINK("' + FALLBACK_WEBSITE_URL + '", "⬅ मुख्य वेबसाइटमा फर्कनुहोस् (Back to Website)")';
}

function captureColumnWidths(sheet, colCount) {
  var widths = [];
  for (var c = 1; c <= colCount; c++) {
    widths.push(sheet.getColumnWidth(c));
  }
  return widths;
}

function setupRow1NavAndTrigger(sheet, backFormula, mode, colCount) {
  sheet.setRowHeight(1, 38);

  var totalCols = Math.max(colCount || 4, 4);
  sheet.getRange(1, 1, 1, totalCols)
    .setBackground(STYLE.ROW1_BG)
    .setBorder(null, null, true, null, null, null, STYLE.BORDER_COLOR, SpreadsheetApp.BorderStyle.SOLID);

  var backRange = sheet.getRange("A1:B1");
  backRange.merge();
  backRange
    .setBackground(STYLE.BACK_BG)
    .setBorder(true, true, true, true, null, null, "#334155", SpreadsheetApp.BorderStyle.SOLID);
  sheet.getRange("A1")
    .setFormula(backFormula)
    .setFontColor(STYLE.BACK_FG)
    .setFontWeight("bold")
    .setFontSize(10)
    .setHorizontalAlignment("center")
    .setVerticalAlignment("middle")
    .setWrap(true);

  var label = mode === "YEARLY"
    ? "अर्को वर्ष बनाउनुहोस् (Next Year):"
    : "अर्को महिना बनाउनुहोस् (Next Month):";

  sheet.getRange("C1")
    .setValue(label)
    .setBackground(STYLE.TRIGGER_BG)
    .setFontColor(STYLE.TRIGGER_FG)
    .setFontWeight("bold")
    .setFontSize(9.5)
    .setHorizontalAlignment("right")
    .setVerticalAlignment("middle")
    .setWrap(true);

  sheet.getRange("D1")
    .insertCheckboxes()
    .setValue(false)
    .setBackground(STYLE.TRIGGER_BG)
    .setHorizontalAlignment("center")
    .setVerticalAlignment("middle");

  sheet.getRange("C1:D1")
    .setBorder(true, true, true, true, null, null, STYLE.TRIGGER_BORDER, SpreadsheetApp.BorderStyle.SOLID);
}

function setupRow2Headers(sheet, headers, theme) {
  var t = theme || SHEET_THEMES.INCOME_EXPENSE;
  sheet.setRowHeight(2, 44);
  sheet.getRange(2, 1, 1, headers.length)
    .setValues([headers])
    .setBackground(t.header)
    .setFontColor("#FFFFFF")
    .setFontWeight("bold")
    .setFontSize(10)
    .setHorizontalAlignment("center")
    .setVerticalAlignment("middle")
    .setWrap(true)
    .setBorder(null, null, true, null, null, null, t.accent, SpreadsheetApp.BorderStyle.SOLID_MEDIUM);
}

function applyZebraStriping(sheet, startRow, endRow, colCount, theme) {
  var t = theme || SHEET_THEMES.INCOME_EXPENSE;
  var numRows = endRow - startRow + 1;
  if (numRows <= 0) return;

  var bgGrid = [];
  for (var i = 0; i < numRows; i++) {
    var color = i % 2 === 1 ? t.zebra : "#FFFFFF";
    var rowColors = new Array(colCount);
    for (var c = 0; c < colCount; c++) {
      rowColors[c] = color;
    }
    bgGrid.push(rowColors);
  }
  sheet.getRange(startRow, 1, numRows, colCount)
    .setBackgrounds(bgGrid)
    .setVerticalAlignment("middle");
  sheet.setRowHeights(startRow, numRows, 28);
}

function styleTotalRow(sheet, rowNum, colCount, theme) {
  var t = theme || SHEET_THEMES.INCOME_EXPENSE;
  sheet.setRowHeight(rowNum, 34);
  sheet.getRange(rowNum, 1, 1, colCount)
    .setBackground(t.total)
    .setFontColor(t.totalText)
    .setFontWeight("bold")
    .setFontSize(10)
    .setVerticalAlignment("middle")
    .setBorder(true, true, true, true, true, true, t.accent, SpreadsheetApp.BorderStyle.SOLID_MEDIUM);
}

/**
 * Finds the Closing Net row number in a previous month tab so the next month's
 * Carryover (+/-) cell links accurately even across 29/30/31/32-day months.
 */
function findClosingNetRow(prevSheet, sheetType) {
  return findLabelRow(prevSheet, ["अन्तिम खुद", "Closing Net"]);
}

function findLabelRow(prevSheet, keywords) {
  var lastRow = prevSheet.getLastRow();
  var labels = prevSheet.getRange(1, 1, lastRow, 1).getDisplayValues();
  for (var r = lastRow; r >= 3; r--) {
    var text = String(labels[r - 1][0] || "");
    for (var k = 0; k < keywords.length; k++) {
      if (text.indexOf(keywords[k]) !== -1) {
        return r;
      }
    }
  }
  for (var r2 = lastRow; r2 >= 3; r2--) {
    var text2 = String(labels[r2 - 1][0] || "");
    if (text2.indexOf("मासिक कुल") !== -1 || text2.indexOf("Monthly Total") !== -1) {
      return r2;
    }
  }
  return lastRow;
}

/**
 * Applies red (< 0 Loss) and green (> 0 Profit) conditional formatting to
 * Carryover and Closing Net cells.
 */
function applyCarryoverConditionalFormatting(sheet, range) {
  var rules = sheet.getConditionalFormatRules();
  var lossRule = SpreadsheetApp.newConditionalFormatRule()
    .whenNumberLessThan(0)
    .setBackground("#fee2e2")
    .setFontColor("#991b1b")
    .setBold(true)
    .setRanges([range])
    .build();
  var profitRule = SpreadsheetApp.newConditionalFormatRule()
    .whenNumberGreaterThan(0)
    .setBackground("#dcfce7")
    .setFontColor("#166534")
    .setBold(true)
    .setRanges([range])
    .build();
  rules.push(lossRule, profitRule);
  sheet.setConditionalFormatRules(rules);
}

function finalizeSheet(sheet, lastActiveRow, lastActiveCol, frozenRows, colWidths, theme) {
  var t = theme || SHEET_THEMES.INCOME_EXPENSE;
  sheet.setFrozenRows(frozenRows);
  sheet.setTabColor(t.header);

  if (lastActiveRow >= 3) {
    sheet.getRange(3, 1, lastActiveRow - 2, lastActiveCol)
      .setBorder(null, true, true, true, true, true, STYLE.GRID_BORDER, SpreadsheetApp.BorderStyle.SOLID);
  }

  if (colWidths && colWidths.length === lastActiveCol) {
    for (var i = 0; i < colWidths.length; i++) {
      sheet.setColumnWidth(i + 1, colWidths[i]);
    }
  }

  // Trim unused columns and excess rows for fast mobile loading & 15 GB storage savings
  var maxCols = sheet.getMaxColumns();
  if (maxCols > lastActiveCol) {
    sheet.deleteColumns(lastActiveCol + 1, maxCols - lastActiveCol);
  }
  var maxRows = sheet.getMaxRows();
  if (maxRows > lastActiveRow) {
    sheet.deleteRows(lastActiveRow + 1, maxRows - lastActiveRow);
  }
}

function buildMonthlyDateRows(bsYear, bsMonth, days, colCount) {
  var rows = [];
  for (var d = 1; d <= days; d++) {
    var row = new Array(colCount);
    row[0] = formatNepaliDate(bsYear, bsMonth, d);
    for (var c = 1; c < colCount; c++) {
      row[c] = "";
    }
    rows.push(row);
  }
  return rows;
}

function toNepaliDigits(num) {
  return String(num).replace(/[0-9]/g, function (d) {
    return NEPALI_DIGITS[parseInt(d, 10)];
  });
}

/**
 * Anchor: 2080/01/01 BS = Friday (शुक्रबार, index 5) = April 14, 2023 AD.
 */
function getNepaliWeekdayIndex(bsYear, bsMonth, bsDay) {
  var elapsed = 0;
  for (var y = 2080; y < bsYear; y++) {
    var months = BS_MONTH_DAYS[y];
    for (var m = 0; m < 12; m++) {
      elapsed += months[m];
    }
  }
  var curMonths = BS_MONTH_DAYS[bsYear];
  for (var cm = 0; cm < bsMonth - 1; cm++) {
    elapsed += curMonths[cm];
  }
  elapsed += (bsDay - 1);
  return (5 + elapsed) % 7;
}

function formatNepaliDate(bsYear, bsMonth, bsDay) {
  var weekdayIdx = getNepaliWeekdayIndex(bsYear, bsMonth, bsDay);
  return BS_MONTHS_NE[bsMonth - 1] + " " + toNepaliDigits(bsDay) + ", " + NEPALI_WEEKDAYS[weekdayIdx];
}

function formatMonthTabName(bsYear, bsMonth) {
  return bsYear + "-" + pad2(bsMonth) + " " + BS_MONTHS_NE[bsMonth - 1];
}

function pad2(n) {
  return n < 10 ? "0" + n : String(n);
}
