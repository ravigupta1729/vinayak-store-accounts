/**
 * ============================================================================
 * Vinayak Store — One-Click 7 Google Sheets Generator (SetupAll7Sheets.gs)
 * ============================================================================
 * HOW TO RUN (ONCE ONLY under vinayakstore77@gmail.com):
 * 1. Go to https://script.google.com while signed in as vinayakstore77@gmail.com
 * 2. Click "New Project", paste this entire file, and update WEBSITE_URL below.
 * 3. Select "setupAllVinayakSheets" in the toolbar and click "Run".
 * 4. Authorize Drive & Sheets access when prompted.
 * 5. Open Execution Log, copy the 7 generated URLs, and paste them into config.js.
 * ============================================================================
 */

var WEBSITE_URL = "https://ravigupta1729.github.io/vinayak-store-accounts/";
var FOLDER_NAME = "Vinayak Store - पसल हिसाब किताब (Shop Accounts)";
var START_BS_YEAR = 2083;
var START_BS_MONTH = 5; // 1=बैशाख ... 5=भदौ ... 12=चैत
var CONTINUOUS_STARTER_ROWS = 100;

// Bikram Sambat (BS) days-per-month table (2080 - 2095)
// Identical to app.js and SheetAutomation.gs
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

// Unique, refined executive color theme per spreadsheet (productive, not overly flashy)
var SHEET_THEMES = {
  GOODS_PURCHASED: { header: "#1E3A8A", total: "#DBEAFE", totalText: "#1E3A8A", zebra: "#F8FAFC", accent: "#1E3A8A" },
  SALES_PROFIT:    { header: "#065F46", total: "#D1FAE5", totalText: "#065F46", zebra: "#F0FDF4", accent: "#065F46" },
  MONTHLY_BILLS:   { header: "#115E59", total: "#CCFBF1", totalText: "#115E59", zebra: "#F0FDFA", accent: "#115E59" },
  INVESTMENT:      { header: "#581C87", total: "#F3E8FF", totalText: "#581C87", zebra: "#FAF5FF", accent: "#581C87" },
  LOAN:            { header: "#881337", total: "#FFE4E6", totalText: "#881337", zebra: "#FFF1F2", accent: "#881337" },
  DAILY_EXPENSES:  { header: "#9A3412", total: "#FFEDD5", totalText: "#9A3412", zebra: "#FFF7ED", accent: "#9A3412" },
  INCOME_EXPENSE:  { header: "#0F172A", total: "#E2E8F0", totalText: "#0F172A", zebra: "#F8FAFC", accent: "#0F172A" }
};

/**
 * Main entry point: creates Drive folder + all 8 spreadsheets
 * (7 accounting ledgers + 8th Master Dashboard Data sheet for Looker Studio).
 */
function setupAllVinayakSheets() {
  var folder = DriveApp.createFolder(FOLDER_NAME);
  var generatedUrls = {};
  var generatedIds = {};

  var specs = [
    { key: "1_sales_profit", idKey: "SALES_PROFIT", name: "1. बिक्री / नाफा (Sales / Profit)", builder: buildSheet2SalesProfit },
    { key: "2_daily_expenses", idKey: "DAILY_EXPENSES", name: "2. दैनिक खर्च (Daily Expenses)", builder: buildSheet6DailyExpenses },
    { key: "3_goods_purchased", idKey: "GOODS_PURCHASED", name: "3. माल सामान खरिद (Goods Purchased)", builder: buildSheet1GoodsPurchased },
    { key: "4_income_expense", idKey: "INCOME_EXPENSE", name: "4. आम्दानी / खर्च (Income / Expense)", builder: buildSheet7IncomeExpense },
    { key: "5_monthly_bills", idKey: "MONTHLY_BILLS", name: "5. मासिक बिल / भाडा (Monthly Bills & Rent)", builder: buildSheet3MonthlyBills },
    { key: "6_loan", idKey: "LOAN", name: "6. ऋण (Loan)", builder: buildSheet5Loan },
    { key: "7_investment", idKey: "INVESTMENT", name: "7. लगानी / योगदान (Investment & Contributions)", builder: buildSheet4Investment }
  ];

  specs.forEach(function (spec) {
    var ss = SpreadsheetApp.create(spec.name);
    var file = DriveApp.getFileById(ss.getId());
    file.moveTo(folder);
    spec.builder(ss);
    generatedUrls[spec.key] = ss.getUrl();
    generatedIds[spec.idKey] = ss.getId();
  });

  // 8th Spreadsheet: Master Dashboard Data for Google Looker Studio
  var masterSs = SpreadsheetApp.create("8. मास्टर ड्यासबोर्ड डाटा (Master Dashboard Data)");
  DriveApp.getFileById(masterSs.getId()).moveTo(folder);
  buildSheet8MasterDashboard(masterSs);
  generatedUrls["8_master_dashboard_data"] = masterSs.getUrl();
  generatedIds["MASTER_SHEET_ID"] = masterSs.getId();

  Logger.log("=================================================================");
  Logger.log("SUCCESS! Drive Folder created: " + folder.getUrl());
  Logger.log("1) Copy the 7 Ledger URLs into config.js:");
  Logger.log(JSON.stringify(generatedUrls, null, 2));
  Logger.log("2) Copy these 8 SHEET_IDS directly into MasterSyncForLooker.gs:");
  Logger.log(JSON.stringify(generatedIds, null, 2));
  Logger.log("=================================================================");
}

// ============================================================================
// INDIVIDUAL SHEET BUILDERS
// ============================================================================

function buildSheet1GoodsPurchased(ss) {
  var sheet = ss.getActiveSheet();
  var tabName = formatMonthTabName(START_BS_YEAR, START_BS_MONTH);
  sheet.setName(tabName);

  var headers = [
    "मिति (Date - BS)",
    "थोक व्यापारी (Dealer)",
    "बिल नं. (Bill No.)",
    "रकम (Amount)",
    "विवरण (Details)"
  ];
  var days = getDaysInBsMonth(START_BS_YEAR, START_BS_MONTH);
  var lastDataRow = 2 + days;
  var totalRow = lastDataRow + 1;

  var theme = SHEET_THEMES.GOODS_PURCHASED;
  setupRow1NavAndTrigger(sheet, "MONTHLY", headers.length);
  setupRow2Headers(sheet, headers, theme);

  var rows = buildMonthlyDateRows(START_BS_YEAR, START_BS_MONTH, days, headers.length);
  sheet.getRange(3, 1, days, headers.length).setValues(rows);
  sheet.getRange(3, 1, days, 1).setNumberFormat("@");
  sheet.getRange(3, 4, days, 1).setNumberFormat("#,##0");
  applyZebraStriping(sheet, 3, lastDataRow, headers.length, theme);

  // Monthly Total Row
  sheet.getRange(totalRow, 1).setValue("मासिक कुल रकम (Monthly Total)");
  sheet.getRange(totalRow, 4).setFormula("=SUM(D3:D" + lastDataRow + ")").setNumberFormat("#,##0");
  styleTotalRow(sheet, totalRow, headers.length, theme);

  finalizeSheet(sheet, totalRow, headers.length, 2, [185, 190, 120, 130, 260], theme);
}

function buildSheet2SalesProfit(ss) {
  var sheet = ss.getActiveSheet();
  var tabName = formatMonthTabName(START_BS_YEAR, START_BS_MONTH);
  sheet.setName(tabName);

  var headers = [
    "मिति (Date - BS)",
    "बिक्री (Sale)",
    "नाफा (Profit)",
    "सहकारी बचत (Sahakari - Daily Saving)",
    "टिप्पणी / विवरण (Notes / Details)"
  ];
  var days = getDaysInBsMonth(START_BS_YEAR, START_BS_MONTH);
  var lastDataRow = 2 + days;
  var totalRow = lastDataRow + 1;
  var carryoverRow = totalRow + 1;
  var closingRow = totalRow + 2;

  var theme = SHEET_THEMES.SALES_PROFIT;
  setupRow1NavAndTrigger(sheet, "MONTHLY", headers.length);
  setupRow2Headers(sheet, headers, theme);

  var rows = buildMonthlyDateRows(START_BS_YEAR, START_BS_MONTH, days, headers.length);
  sheet.getRange(3, 1, days, headers.length).setValues(rows);
  sheet.getRange(3, 1, days, 1).setNumberFormat("@");
  sheet.getRange(3, 2, days, 3).setNumberFormat("#,##0");
  applyZebraStriping(sheet, 3, lastDataRow, headers.length, theme);

  // Row T: Monthly Total
  sheet.getRange(totalRow, 1).setValue("मासिक कुल (Monthly Total)");
  sheet.getRange(totalRow, 2).setFormula("=SUM(B3:B" + lastDataRow + ")").setNumberFormat("#,##0");
  sheet.getRange(totalRow, 3).setFormula("=SUM(C3:C" + lastDataRow + ")").setNumberFormat("#,##0");
  sheet.getRange(totalRow, 4).setFormula("=SUM(D3:D" + lastDataRow + ")").setNumberFormat("#,##0");
  styleTotalRow(sheet, totalRow, headers.length, theme);

  // Row T+1: Last Month Carryover (+/-)
  sheet.getRange(carryoverRow, 1).setValue("अघिल्लो महिनाको बाँकी (Last Month Carryover +/-)");
  sheet.getRange(carryoverRow, 3).setValue(0).setNumberFormat("#,##0");
  sheet.setRowHeight(carryoverRow, 30);
  sheet.getRange(carryoverRow, 1, 1, headers.length)
    .setBackground(STYLE.SUBTOTAL_BG)
    .setFontWeight("bold")
    .setVerticalAlignment("middle");

  // Row T+2: Closing Net Profit/Loss + Margin %
  sheet.getRange(closingRow, 1).setValue("अन्तिम खुद नाफा/नोक्सान (Closing Net Profit/Loss)");
  sheet.getRange(closingRow, 3).setFormula("=C" + totalRow + "+C" + carryoverRow).setNumberFormat("#,##0");
  sheet.getRange(closingRow, 4).setFormula('="नाफा % (Margin): " & TEXT(IFERROR(C' + totalRow + '/B' + totalRow + ', 0), "0.0%")');
  styleTotalRow(sheet, closingRow, headers.length, theme);

  applyCarryoverConditionalFormatting(sheet, sheet.getRange(carryoverRow, 3, 2, 1));
  finalizeSheet(sheet, closingRow, headers.length, 2, [215, 145, 155, 225, 200], theme);
}

function buildSheet3MonthlyBills(ss) {
  var sheet = ss.getActiveSheet();
  sheet.setName(String(START_BS_YEAR));

  var headers = [
    "महिना (Month - BS)",
    "भुक्तानी मिति (Payment Date - BS)",
    "पसल भाडा (Shop Rent)",
    "बिजुली (Electricity)",
    "पानी (Water)",
    "फोन / इन्टरनेट (Phone / Internet)",
    "अन्य (Other)",
    "मासिक कुल (Monthly Total)",
    "टिप्पणी (Notes)"
  ];

  var theme = SHEET_THEMES.MONTHLY_BILLS;
  setupRow1NavAndTrigger(sheet, "YEARLY", headers.length);
  setupRow2Headers(sheet, headers, theme);

  var rows = [];
  for (var m = 1; m <= 12; m++) {
    var rowNum = 2 + m;
    rows.push([
      formatMonthTabName(START_BS_YEAR, m),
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
  sheet.getRange(3, 1, 12, headers.length).setValues(rows);
  sheet.getRange(3, 1, 12, 2).setNumberFormat("@");
  sheet.getRange(3, 3, 12, 6).setNumberFormat("#,##0");
  applyZebraStriping(sheet, 3, 14, headers.length, theme);

  var totalRow = 15;
  sheet.getRange(totalRow, 1).setValue("वार्षिक कुल (Yearly Total)");
  var sumCols = ["C", "D", "E", "F", "G", "H"];
  for (var i = 0; i < sumCols.length; i++) {
    var colLetter = sumCols[i];
    sheet.getRange(totalRow, i + 3).setFormula("=SUM(" + colLetter + "3:" + colLetter + "14)").setNumberFormat("#,##0");
  }
  styleTotalRow(sheet, totalRow, headers.length, theme);

  finalizeSheet(sheet, totalRow, headers.length, 2, [160, 155, 140, 125, 115, 165, 115, 155, 200], theme);
}

function buildSheet4Investment(ss) {
  var sheet = ss.getActiveSheet();
  var tabName = formatMonthTabName(START_BS_YEAR, START_BS_MONTH);
  sheet.setName(tabName);

  var headers = [
    "मिति (Date - BS)",
    "क (A)",
    "ख (B)",
    "ग (C)",
    "घ (D)",
    "ङ (E)",
    "कुल रकम (Total)",
    "विवरण (Details)"
  ];
  var days = getDaysInBsMonth(START_BS_YEAR, START_BS_MONTH);
  var lastDataRow = 2 + days;
  var totalRow = lastDataRow + 1;
  var prevTotalRow = totalRow + 1;
  var cumTotalRow = totalRow + 2;

  var theme = SHEET_THEMES.INVESTMENT;
  setupRow1NavAndTrigger(sheet, "MONTHLY", headers.length);
  setupRow2Headers(sheet, headers, theme);

  var rows = buildMonthlyDateRows(START_BS_YEAR, START_BS_MONTH, days, headers.length);
  for (var i = 0; i < days; i++) {
    var r = 3 + i;
    rows[i][6] = '=IF(COUNTA(B' + r + ':F' + r + ')=0, "", SUM(B' + r + ':F' + r + '))';
  }
  sheet.getRange(3, 1, days, headers.length).setValues(rows);
  sheet.getRange(3, 1, days, 1).setNumberFormat("@");
  sheet.getRange(3, 2, days, 6).setNumberFormat("#,##0");
  applyZebraStriping(sheet, 3, lastDataRow, headers.length, theme);

  var cols = ["B", "C", "D", "E", "F", "G"];

  // Row T: Monthly Total
  sheet.getRange(totalRow, 1).setValue("मासिक कुल (Monthly Total)");
  for (var c = 0; c < cols.length; c++) {
    sheet.getRange(totalRow, c + 2)
      .setFormula("=SUM(" + cols[c] + "3:" + cols[c] + lastDataRow + ")")
      .setNumberFormat("#,##0");
  }
  styleTotalRow(sheet, totalRow, headers.length, theme);

  // Row T+1: Previous Months Total (defaults to 0 on first month; auto-linked on Next Month)
  sheet.getRange(prevTotalRow, 1).setValue("अघिल्लो महिनासम्मको कुल लगानी (Previous Months Total)");
  for (var p = 0; p < cols.length; p++) {
    sheet.getRange(prevTotalRow, p + 2).setValue(0).setNumberFormat("#,##0");
  }
  sheet.setRowHeight(prevTotalRow, 30);
  sheet.getRange(prevTotalRow, 1, 1, headers.length)
    .setBackground(STYLE.SUBTOTAL_BG)
    .setFontWeight("bold")
    .setVerticalAlignment("middle");

  // Row T+2: Cumulative Total Till Now
  sheet.getRange(cumTotalRow, 1).setValue("आजसम्मको कुल लगानी (Cumulative Total Till Now)");
  for (var k = 0; k < cols.length; k++) {
    sheet.getRange(cumTotalRow, k + 2)
      .setFormula("=" + cols[k] + totalRow + "+" + cols[k] + prevTotalRow)
      .setNumberFormat("#,##0");
  }
  styleTotalRow(sheet, cumTotalRow, headers.length, theme);

  finalizeSheet(sheet, cumTotalRow, headers.length, 2, [185, 115, 115, 115, 115, 115, 145, 220], theme);
}

function buildSheet5Loan(ss) {
  var sheet = ss.getActiveSheet();
  var tabName = formatMonthTabName(START_BS_YEAR, START_BS_MONTH);
  sheet.setName(tabName);

  var headers = [
    "मिति (Date - BS)",
    "ऋण (Loan)",
    "सुन बन्धकी (Gold Bandaki / Gold Loan)",
    "मासिक ब्याज दर % (Monthly Interest %)",
    "मासिक ब्याज (Monthly Interest)",
    "जम्मा (Total)",
    "तिरेको (Paid)",
    "बाँकी जम्मा (Remaining)",
    "टिप्पणी / विवरण (Notes / Details)"
  ];
  var days = getDaysInBsMonth(START_BS_YEAR, START_BS_MONTH);
  var lastDataRow = 2 + days;
  var totalRow = lastDataRow + 1;
  var prevRemRow = totalRow + 1;
  var carryIntRow = totalRow + 2;
  var actualPayableRow = totalRow + 3;

  var theme = SHEET_THEMES.LOAN;
  setupRow1NavAndTrigger(sheet, "MONTHLY", headers.length);
  setupRow2Headers(sheet, headers, theme);

  var rows = buildMonthlyDateRows(START_BS_YEAR, START_BS_MONTH, days, headers.length);
  for (var i = 0; i < days; i++) {
    var r = 3 + i;
    rows[i][4] = '=IF(COUNTA(B' + r + ':D' + r + ')=0, "", (B' + r + '+C' + r + ')*D' + r + ')';
    rows[i][5] = '=IF(COUNTA(B' + r + ':C' + r + ')=0, "", B' + r + '+C' + r + '+E' + r + ')';
    rows[i][7] = '=IF(F' + r + '="", "", F' + r + '-G' + r + ')';
  }
  sheet.getRange(3, 1, days, headers.length).setValues(rows);
  sheet.getRange(3, 1, days, 1).setNumberFormat("@");
  sheet.getRange(3, 2, days, 2).setNumberFormat("#,##0");
  sheet.getRange(3, 4, days, 1).setNumberFormat("0.00%");
  sheet.getRange(3, 5, days, 4).setNumberFormat("#,##0");
  applyZebraStriping(sheet, 3, lastDataRow, headers.length, theme);

  // Row T: Monthly Total
  sheet.getRange(totalRow, 1).setValue("मासिक कुल (Monthly Total)");
  [
    { col: 2, letter: "B" },
    { col: 3, letter: "C" },
    { col: 5, letter: "E" },
    { col: 6, letter: "F" },
    { col: 7, letter: "G" },
    { col: 8, letter: "H" }
  ].forEach(function (p) {
    sheet.getRange(totalRow, p.col)
      .setFormula("=SUM(" + p.letter + "3:" + p.letter + lastDataRow + ")")
      .setNumberFormat("#,##0");
  });
  styleTotalRow(sheet, totalRow, headers.length, theme);

  // Row T+1: Previous Month Remaining Loan (0 on starting month; auto-linked on Next Month)
  sheet.getRange(prevRemRow, 1).setValue("अघिल्लो महिनाको बाँकी ऋण (Previous Month Remaining Loan)");
  sheet.getRange(prevRemRow, 8).setValue(0).setNumberFormat("#,##0");
  sheet.setRowHeight(prevRemRow, 30);
  sheet.getRange(prevRemRow, 1, 1, headers.length)
    .setBackground(STYLE.SUBTOTAL_BG)
    .setFontWeight("bold")
    .setVerticalAlignment("middle");

  // Row T+2: Carryover Interest % (Col D editable %, Col E = H<T+1> * D<T+2>)
  sheet.getRange(carryIntRow, 1).setValue("अघिल्लो बाँकीको मासिक ब्याज % (Carryover Interest %)");
  sheet.getRange(carryIntRow, 4).setValue(0).setNumberFormat("0.00%");
  sheet.getRange(carryIntRow, 5).setFormula("=H" + prevRemRow + "*D" + carryIntRow).setNumberFormat("#,##0");
  sheet.setRowHeight(carryIntRow, 30);
  sheet.getRange(carryIntRow, 1, 1, headers.length)
    .setBackground(STYLE.SUBTOTAL_BG)
    .setFontWeight("bold")
    .setVerticalAlignment("middle");

  // Row T+3: Actual Payable Till Now (Col H = H<T+1> + E<T+2> + H<T>)
  sheet.getRange(actualPayableRow, 1).setValue("आजसम्म तिर्नुपर्ने वास्तविक रकम (Actual Payable Till Now)");
  sheet.getRange(actualPayableRow, 8)
    .setFormula("=H" + prevRemRow + "+E" + carryIntRow + "+H" + totalRow)
    .setNumberFormat("#,##0");
  styleTotalRow(sheet, actualPayableRow, headers.length, theme);

  finalizeSheet(sheet, actualPayableRow, headers.length, 2, [185, 125, 170, 145, 135, 130, 125, 150, 200], theme);
}

function buildSheet6DailyExpenses(ss) {
  var sheet = ss.getActiveSheet();
  var tabName = formatMonthTabName(START_BS_YEAR, START_BS_MONTH);
  sheet.setName(tabName);

  var headers = [
    "मिति (Date - BS)",
    "रासन / पानी (Rashan / Water)",
    "विवरण (Details)",
    "दोकान / पावनी (Shop / Festival)",
    "विवरण (Details)",
    "दारु दबाई (Daru Dabai / Medicine)",
    "विवरण (Details)",
    "अन्य (Other)",
    "जम्मा (Total)"
  ];
  var days = getDaysInBsMonth(START_BS_YEAR, START_BS_MONTH);
  var lastDataRow = 2 + days;
  var totalRow = lastDataRow + 1;

  var theme = SHEET_THEMES.DAILY_EXPENSES;
  setupRow1NavAndTrigger(sheet, "MONTHLY", headers.length);
  setupRow2Headers(sheet, headers, theme);

  var rows = buildMonthlyDateRows(START_BS_YEAR, START_BS_MONTH, days, headers.length);
  for (var i = 0; i < days; i++) {
    var r = 3 + i;
    rows[i][8] = '=IF(COUNTA(B' + r + ',D' + r + ',F' + r + ',H' + r + ')=0, "", SUM(B' + r + ',D' + r + ',F' + r + ',H' + r + '))';
  }
  sheet.getRange(3, 1, days, headers.length).setValues(rows);
  sheet.getRange(3, 1, days, 1).setNumberFormat("@");

  [2, 4, 6, 8, 9].forEach(function (colIdx) {
    sheet.getRange(3, colIdx, days, 1).setNumberFormat("#,##0");
  });
  applyZebraStriping(sheet, 3, lastDataRow, headers.length, theme);

  // Monthly Total Row
  sheet.getRange(totalRow, 1).setValue("मासिक कुल (Monthly Total)");
  var sumPairs = [
    { col: 2, letter: "B" },
    { col: 4, letter: "D" },
    { col: 6, letter: "F" },
    { col: 8, letter: "H" },
    { col: 9, letter: "I" }
  ];
  sumPairs.forEach(function (p) {
    sheet.getRange(totalRow, p.col)
      .setFormula("=SUM(" + p.letter + "3:" + p.letter + lastDataRow + ")")
      .setNumberFormat("#,##0");
  });
  styleTotalRow(sheet, totalRow, headers.length, theme);

  finalizeSheet(sheet, totalRow, headers.length, 2, [185, 145, 145, 155, 145, 155, 145, 115, 130], theme);
}

function buildSheet7IncomeExpense(ss) {
  var sheet = ss.getActiveSheet();
  var tabName = formatMonthTabName(START_BS_YEAR, START_BS_MONTH);
  sheet.setName(tabName);

  var headers = [
    "मिति (Date - BS)",
    "नाफा (Profit)",
    "खर्च (Expense)",
    "कैफियत (Remarks)"
  ];
  var days = getDaysInBsMonth(START_BS_YEAR, START_BS_MONTH);
  var lastDataRow = 2 + days;
  var totalRow = lastDataRow + 1;
  var carryoverRow = totalRow + 1;
  var closingRow = totalRow + 2;

  var theme = SHEET_THEMES.INCOME_EXPENSE;
  setupRow1NavAndTrigger(sheet, "MONTHLY", headers.length);
  setupRow2Headers(sheet, headers, theme);

  var rows = buildMonthlyDateRows(START_BS_YEAR, START_BS_MONTH, days, headers.length);
  sheet.getRange(3, 1, days, headers.length).setValues(rows);
  sheet.getRange(3, 1, days, 1).setNumberFormat("@");
  sheet.getRange(3, 2, days, 2).setNumberFormat("#,##0");
  applyZebraStriping(sheet, 3, lastDataRow, headers.length, theme);

  // Row T: Monthly Total + This Month Net in Col D
  sheet.getRange(totalRow, 1).setValue("मासिक कुल (Monthly Total)");
  sheet.getRange(totalRow, 2).setFormula("=SUM(B3:B" + lastDataRow + ")").setNumberFormat("#,##0");
  sheet.getRange(totalRow, 3).setFormula("=SUM(C3:C" + lastDataRow + ")").setNumberFormat("#,##0");
  sheet.getRange(totalRow, 4).setFormula('="यो महिनाको खुद (This Month Net): " & TEXT(B' + totalRow + '-C' + totalRow + ', "#,##0")');
  styleTotalRow(sheet, totalRow, headers.length, theme);

  // Row T+1: Last Month Carryover (+/-)
  sheet.getRange(carryoverRow, 1).setValue("अघिल्लो महिनाको बाँकी (Last Month Carryover +/-)");
  sheet.getRange(carryoverRow, 2).setValue("अघिल्लो महिनाको बाँकी (+/-)");
  sheet.getRange(carryoverRow, 3).setValue(0).setNumberFormat("#,##0");
  sheet.setRowHeight(carryoverRow, 30);
  sheet.getRange(carryoverRow, 1, 1, headers.length)
    .setBackground(STYLE.SUBTOTAL_BG)
    .setFontWeight("bold")
    .setVerticalAlignment("middle");

  // Row T+2: Closing Net Balance
  sheet.getRange(closingRow, 1).setValue("अन्तिम खुद बाँकी (Closing Net Balance)");
  sheet.getRange(closingRow, 2).setValue("अन्तिम खुद बाँकी (Closing Net)");
  sheet.getRange(closingRow, 3).setFormula("=(B" + totalRow + "-C" + totalRow + ")+C" + carryoverRow).setNumberFormat("#,##0");
  styleTotalRow(sheet, closingRow, headers.length, theme);

  applyCarryoverConditionalFormatting(sheet, sheet.getRange(carryoverRow, 3, 2, 1));
  finalizeSheet(sheet, closingRow, headers.length, 2, [215, 195, 155, 270], theme);
}

function buildSheet8MasterDashboard(ss) {
  var tabSpecs = [
    {
      name: "Monthly_Summary",
      headers: [
        "BS_Month", "Total_Sales", "Total_Profit", "Profit_Margin_Pct",
        "Sahakari_Saving", "Goods_Purchased", "Daily_Expenses",
        "Monthly_Bills", "Carryover_In", "Closing_Net_Balance"
      ]
    },
    { name: "Expense_Breakdown", headers: ["BS_Month", "Category", "Amount"] },
    { name: "Partner_Investment", headers: ["Partner", "Total_Contributed", "Share_Pct"] },
    { name: "Loan_Summary", headers: ["Metric", "Amount"] },
    { name: "Top_Dealers", headers: ["Dealer_Name", "Total_Purchased", "Bill_Count"] }
  ];

  var firstSheet = ss.getActiveSheet();
  firstSheet.setName(tabSpecs[0].name);

  tabSpecs.forEach(function (spec, idx) {
    var sh = idx === 0 ? firstSheet : ss.insertSheet(spec.name);
    sh.getRange(1, 1, 1, spec.headers.length)
      .setValues([spec.headers])
      .setBackground("#0F172A")
      .setFontColor("#FFFFFF")
      .setFontWeight("bold");
    sh.setFrozenRows(1);
    var maxCols = sh.getMaxColumns();
    if (maxCols > spec.headers.length) sh.deleteColumns(spec.headers.length + 1, maxCols - spec.headers.length);
    var maxRows = sh.getMaxRows();
    if (maxRows > 2) sh.deleteRows(3, maxRows - 2);
  });

  var statusSh = ss.insertSheet("Status");
  var nowNpt = Utilities.formatDate(new Date(), "Asia/Kathmandu", "yyyy-MM-dd HH:mm:ss 'NPT'");
  statusSh.getRange("A1").setValue("Last_Synced: " + nowNpt).setFontWeight("bold");
  var sMaxCols = statusSh.getMaxColumns();
  if (sMaxCols > 2) statusSh.deleteColumns(3, sMaxCols - 2);
  var sMaxRows = statusSh.getMaxRows();
  if (sMaxRows > 2) statusSh.deleteRows(3, sMaxRows - 2);
}

// ============================================================================
// SHARED FORMATTING & DATA-SAVING HELPERS
// ============================================================================

function setupRow1NavAndTrigger(sheet, mode, colCount) {
  sheet.setRowHeight(1, 38);

  // Soft slate backdrop across entire Row 1 + clean bottom border
  var totalCols = Math.max(colCount || 4, 4);
  sheet.getRange(1, 1, 1, totalCols)
    .setBackground(STYLE.ROW1_BG)
    .setBorder(null, null, true, null, null, null, STYLE.BORDER_COLOR, SpreadsheetApp.BorderStyle.SOLID);

  // Pill-like Back-to-Website button (A1:B1)
  var backRange = sheet.getRange("A1:B1");
  backRange.merge();
  backRange
    .setBackground(STYLE.BACK_BG)
    .setBorder(true, true, true, true, null, null, "#334155", SpreadsheetApp.BorderStyle.SOLID);
  sheet.getRange("A1")
    .setFormula('=HYPERLINK("' + WEBSITE_URL + '", "⬅ मुख्य वेबसाइटमा फर्कनुहोस् (Back to Website)")')
    .setFontColor(STYLE.BACK_FG)
    .setFontWeight("bold")
    .setFontSize(10)
    .setHorizontalAlignment("center")
    .setVerticalAlignment("middle")
    .setWrap(true);

  if (mode === "MONTHLY" || mode === "YEARLY") {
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
 * Applies red/green conditional formatting for negative (Loss) and positive (Profit)
 * carryover and closing balance cells.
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

  // Subtle clean inner grid borders on active data area
  if (lastActiveRow >= 3) {
    sheet.getRange(3, 1, lastActiveRow - 2, lastActiveCol)
      .setBorder(null, true, true, true, true, true, STYLE.GRID_BORDER, SpreadsheetApp.BorderStyle.SOLID);
  }

  // Column widths
  if (colWidths && colWidths.length === lastActiveCol) {
    for (var i = 0; i < colWidths.length; i++) {
      sheet.setColumnWidth(i + 1, colWidths[i]);
    }
  }

  // Data-saving optimization: delete unused columns & excess empty rows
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

function getDaysInBsMonth(bsYear, bsMonth) {
  var yearData = BS_MONTH_DAYS[bsYear];
  if (!yearData) {
    throw new Error("BS Year " + bsYear + " is outside supported range (2080-2095).");
  }
  return yearData[bsMonth - 1];
}

function formatMonthTabName(bsYear, bsMonth) {
  return bsYear + "-" + pad2(bsMonth) + " " + BS_MONTHS_NE[bsMonth - 1];
}

function pad2(n) {
  return n < 10 ? "0" + n : String(n);
}
