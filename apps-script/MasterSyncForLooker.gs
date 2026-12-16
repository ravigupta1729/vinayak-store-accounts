/**
 * ============================================================================
 * Vinayak Store — Master Data Sync for Google Looker Studio
 * (apps-script/MasterSyncForLooker.gs)
 * ============================================================================
 * PURPOSE:
 * Aggregates all 7 accounting Google Sheets into an 8th lightweight flat
 * Google Sheet titled "मास्टर ड्यासबोर्ड डाटा (Master Dashboard Data)"
 * with 5 Looker-Studio-ready tabs (zero merged cells, clean numeric columns)
 * + a Status tab with Last_Synced timestamp.
 *
 * HOW TO SET UP (under vinayakstore77@gmail.com):
 * 1. Run createMasterDashboardSheet() once (or paste an existing MASTER_SHEET_ID).
 * 2. Paste all 7 Spreadsheet IDs into SHEET_IDS below.
 * 3. Run syncAllToMasterSheet() once to populate all 5 tabs.
 * 4. Run createHourlyTrigger() once to auto-sync in the background every hour.
 * ============================================================================
 */

var WEBSITE_URL = "https://ravigupta1729.github.io/vinayak-store-accounts/";
var DRIVE_FOLDER_NAME = "Vinayak Store - पसल हिसाब किताब (Shop Accounts)";
var MASTER_SHEET_NAME = "मास्टर ड्यासबोर्ड डाटा (Master Dashboard Data)";

var BS_MONTHS_NE = [
  "बैशाख", "जेठ", "असार", "साउन", "भदौ", "असोज",
  "कार्तिक", "मंसिर", "पुस", "माघ", "फागुन", "चैत"
];

// Paste the Spreadsheet ID (the string between /d/ and /edit in each Sheet URL)
var SHEET_IDS = {
  GOODS_PURCHASED: "1GQKI3GWmgtWK-brxkTFzq00cAevvWRGGYtUbXe1JwzQ",
  SALES_PROFIT: "1rFsMwnXwQcNY11aorOL5cemGhJzm_rvdXCEfBDQe1Gg",
  MONTHLY_BILLS: "1mIMup6DqFvY-NYhJhjLmZElzPaLBE75Aru9WIzZYDLI",
  INVESTMENT: "1AL4znDqCZh6li75VEpig0gbTj8KFuD9ySRNlaScMi_Y",
  LOAN: "1cTU9FDqoaEFoT4HpYRLJpaxweAq9ccXVAizgugr_fzU",
  DAILY_EXPENSES: "1xMHDLQew0BInmY-fPnTo5_B_zG9rDxrOhwUpGYh-EB8",
  INCOME_EXPENSE: "1p_I0sSNSJU0TQ46juNsGDhxh9ykDYQ5WFajwMsnMacI",
  MASTER_SHEET_ID: "1Eyrxv5v_e1bnKujDVhuq1mfjLBdD8Cez_zVkkrx923E"
};

var MONTH_TAB_REGEX = /^(\d{4})-(\d{2})\s+/;
var YEAR_TAB_REGEX = /^(\d{4})$/;
var YEARLY_SUMMARY_TAB_REGEX = /^(\d{4})\s+वार्षिक सारांश/;

// ============================================================================
// 1. MENU, MOBILE CHECKBOX TRIGGER, MASTER SHEET CREATOR & SCHEDULED TRIGGERS
// ============================================================================

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu("📅 वार्षिक सारांश (Yearly Summary)")
    .addItem("🔄 सबै डाटा सिंक गर्नुहोस् (Sync All Data Now)", "syncAllToMasterSheet")
    .addItem("➕ अर्को वर्ष बनाउनुहोस् (Create Next Year)", "createNextYearlySummaryTab")
    .addToUi();
}

/**
 * Simple trigger for Mobile & Desktop: ticking E1 checkbox on any YYYY वार्षिक सारांश
 * tab resets E1 to FALSE and creates the next Nepali year's summary tab.
 */
function onEdit(e) {
  if (!e || !e.range) return;
  var range = e.range;
  if (range.getRow() !== 1 || range.getColumn() !== 5) return; // E1
  if (e.value !== "TRUE" && range.getValue() !== true) return;

  var sheet = range.getSheet();
  if (!YEARLY_SUMMARY_TAB_REGEX.test(sheet.getName().trim())) return;

  range.setValue(false);
  createNextYearlySummaryTab();
}

/**
 * Creates the next Nepali BS year's Executive Yearly Summary tab at Position 1,
 * auto-linking Row 22 Carryover cells to the previous year's Row 23 Closing cells.
 */
function createNextYearlySummaryTab() {
  var ss = getMasterSpreadsheet();
  if (!ss) {
    throw new Error("Master Spreadsheet not found.");
  }

  var sheets = ss.getSheets();
  var latestYear = -1;
  for (var i = 0; i < sheets.length; i++) {
    var m = sheets[i].getName().trim().match(YEARLY_SUMMARY_TAB_REGEX);
    if (m) {
      var y = parseInt(m[1], 10);
      if (y > latestYear) latestYear = y;
    }
  }

  var nextYear = latestYear > 0 ? latestYear + 1 : 2083;
  var nextTabName = nextYear + " वार्षिक सारांश";
  var existing = ss.getSheetByName(nextTabName);

  if (existing) {
    ss.setActiveSheet(existing);
    ss.toast(
      "ट्याब '" + nextTabName + "' पहिले नै छ। (Year summary tab already exists.)",
      "विनायक स्टोर (Vinayak Store)",
      5
    );
    return;
  }

  var nowNpt = Utilities.formatDate(new Date(), "Asia/Kathmandu", "yyyy-MM-dd HH:mm:ss 'NPT'");
  var newSheet = buildYearlySummaryTab(ss, String(nextYear), {}, nowNpt);
  ss.setActiveSheet(newSheet);
  ss.moveActiveSheet(1);
  ss.toast(
    "नयाँ वार्षिक सारांश '" + nextTabName + "' तयार भयो! (Next year summary created!)",
    "विनायक स्टोर (Vinayak Store)",
    5
  );
}

/**
 * Run ONCE to create the 8th Master Dashboard Data spreadsheet in Drive.
 */
function createMasterDashboardSheet() {
  var folders = DriveApp.getFoldersByName(DRIVE_FOLDER_NAME);
  var folder = folders.hasNext() ? folders.next() : DriveApp.createFolder(DRIVE_FOLDER_NAME);

  var ss = SpreadsheetApp.create(MASTER_SHEET_NAME);
  DriveApp.getFileById(ss.getId()).moveTo(folder);

  Logger.log("=================================================================");
  Logger.log("Created Master Dashboard Data Sheet:");
  Logger.log("MASTER_SHEET_ID: " + ss.getId());
  Logger.log("URL: " + ss.getUrl());
  Logger.log("Paste MASTER_SHEET_ID into SHEET_IDS.MASTER_SHEET_ID and run syncAllToMasterSheet().");
  Logger.log("=================================================================");
}

/**
 * Run ONCE to auto-sync the Master Sheet every 1 hour in the background.
 */
function createHourlyTrigger() {
  deleteExistingSyncTriggers();
  ScriptApp.newTrigger("syncAllToMasterSheet")
    .timeBased()
    .everyHours(1)
    .create();
  Logger.log("Hourly auto-sync trigger created for syncAllToMasterSheet().");
}

/**
 * Optional lighter alternative: auto-sync every 6 hours.
 */
function createSixHourlyTrigger() {
  deleteExistingSyncTriggers();
  ScriptApp.newTrigger("syncAllToMasterSheet")
    .timeBased()
    .everyHours(6)
    .create();
  Logger.log("6-hourly auto-sync trigger created for syncAllToMasterSheet().");
}

function deleteExistingSyncTriggers() {
  var triggers = ScriptApp.getProjectTriggers();
  for (var i = 0; i < triggers.length; i++) {
    if (triggers[i].getHandlerFunction() === "syncAllToMasterSheet") {
      ScriptApp.deleteTrigger(triggers[i]);
    }
  }
}

// ============================================================================
// 2. MAIN SYNC PIPELINE (7 Ledgers -> 5 Flat Looker Studio Tabs + Status)
// ============================================================================

function syncAllToMasterSheet() {
  var masterSs = getMasterSpreadsheet();
  if (!masterSs) {
    throw new Error("MASTER_SHEET_ID is not configured. Run createMasterDashboardSheet() first.");
  }

  var monthlyMap = {}; // keyed by BS_Month (e.g. "2083-05 भदौ")
  var expenseBreakdownRows = [];
  var dealerMap = {};

  // --- Read Sheet 1: Goods Purchased (Monthly tabs + Top Dealers) ---
  var ssGoods = openIfConfigured(SHEET_IDS.GOODS_PURCHASED);
  if (ssGoods) {
    ssGoods.getSheets().forEach(function (sh) {
      var tabName = sh.getName().trim();
      if (!MONTH_TAB_REGEX.test(tabName)) return;
      var rec = ensureMonthRec(monthlyMap, tabName);

      var lastRow = sh.getLastRow();
      if (lastRow < 3) return;
      var data = sh.getRange(3, 1, lastRow - 2, 5).getValues();
      for (var i = 0; i < data.length; i++) {
        var colA = String(data[i][0] || "");
        if (isSummaryLabel(colA)) continue;
        var dealer = String(data[i][1] || "").trim();
        var amt = toNumber(data[i][3]);
        if (amt > 0) {
          rec.goodsPurchased += amt;
          var key = dealer || "अज्ञात व्यापारी (Unknown)";
          if (!dealerMap[key]) {
            dealerMap[key] = { total: 0, count: 0 };
          }
          dealerMap[key].total += amt;
          dealerMap[key].count += 1;
        }
      }
    });
  }

  // --- Read Sheet 2: Sales / Profit (Monthly tabs + Carryover) ---
  var ssSales = openIfConfigured(SHEET_IDS.SALES_PROFIT);
  if (ssSales) {
    ssSales.getSheets().forEach(function (sh) {
      var tabName = sh.getName().trim();
      if (!MONTH_TAB_REGEX.test(tabName)) return;
      var rec = ensureMonthRec(monthlyMap, tabName);

      var lastRow = sh.getLastRow();
      if (lastRow < 3) return;
      var data = sh.getRange(3, 1, lastRow - 2, 4).getValues();
      for (var i = 0; i < data.length; i++) {
        var colA = String(data[i][0] || "");
        if (colA.indexOf("मासिक कुल") !== -1 || colA.indexOf("Monthly Total") !== -1) {
          rec.totalSales = toNumber(data[i][1]);
          rec.totalProfit = toNumber(data[i][2]);
          rec.sahakariSaving = toNumber(data[i][3]);
        } else if (colA.indexOf("अघिल्लो महिनाको बाँकी") !== -1 || colA.indexOf("Carryover") !== -1) {
          if (!rec.hasIncomeCarryover) {
            rec.carryoverIn = toNumber(data[i][2]);
          }
        } else if (colA.indexOf("अन्तिम खुद") !== -1 || colA.indexOf("Closing Net") !== -1) {
          if (!rec.hasIncomeClosing) {
            rec.closingNet = toNumber(data[i][2]);
          }
        }
      }
    });
  }

  // --- Read Sheet 3: Monthly Bills & Rent (Yearly tabs, Col B = Payment Date, Cols C..H = Bills & Total) ---
  var ssBills = openIfConfigured(SHEET_IDS.MONTHLY_BILLS);
  if (ssBills) {
    var billCategories = [
      { idx: 2, name: "पसल भाडा (Shop Rent)" },
      { idx: 3, name: "बिजुली (Electricity)" },
      { idx: 4, name: "पानी (Water)" },
      { idx: 5, name: "फोन / इन्टरनेट (Phone / Internet)" },
      { idx: 6, name: "अन्य बिल (Other Bills)" }
    ];
    ssBills.getSheets().forEach(function (sh) {
      var tabName = sh.getName().trim();
      if (!YEAR_TAB_REGEX.test(tabName)) return;
      var lastRow = sh.getLastRow();
      if (lastRow < 3) return;
      var data = sh.getRange(3, 1, lastRow - 2, 8).getValues();
      for (var i = 0; i < data.length; i++) {
        var monthLabel = String(data[i][0] || "").trim();
        if (!MONTH_TAB_REGEX.test(monthLabel)) continue;
        var rec = ensureMonthRec(monthlyMap, monthLabel);
        rec.monthlyBills += toNumber(data[i][7]);

        billCategories.forEach(function (cat) {
          var v = toNumber(data[i][cat.idx]);
          if (v > 0) {
            expenseBreakdownRows.push([monthLabel, cat.name, v]);
          }
        });
      }
    });
  }

  // --- Read Sheet 6: Daily Expenses (Monthly tabs + Expense Breakdown) ---
  var ssDailyExp = openIfConfigured(SHEET_IDS.DAILY_EXPENSES);
  if (ssDailyExp) {
    ssDailyExp.getSheets().forEach(function (sh) {
      var tabName = sh.getName().trim();
      if (!MONTH_TAB_REGEX.test(tabName)) return;
      var rec = ensureMonthRec(monthlyMap, tabName);
      var lastRow = sh.getLastRow();
      if (lastRow < 3) return;
      var data = sh.getRange(3, 1, lastRow - 2, 9).getValues();
      for (var i = 0; i < data.length; i++) {
        var colA = String(data[i][0] || "");
        if (colA.indexOf("मासिक कुल") !== -1 || colA.indexOf("Monthly Total") !== -1) {
          var rashan = toNumber(data[i][1]);
          var shopFest = toNumber(data[i][3]);
          var med = toNumber(data[i][5]);
          var other = toNumber(data[i][7]);
          var totalExp = toNumber(data[i][8]);

          rec.dailyExpenses = totalExp || (rashan + shopFest + med + other);
          if (rashan > 0) expenseBreakdownRows.push([tabName, "रासन / पानी (Rashan / Water)", rashan]);
          if (shopFest > 0) expenseBreakdownRows.push([tabName, "दोकान / पावनी (Shop / Festival)", shopFest]);
          if (med > 0) expenseBreakdownRows.push([tabName, "दारु दबाई (Daru Dabai / Medicine)", med]);
          if (other > 0) expenseBreakdownRows.push([tabName, "अन्य दैनिक खर्च (Other Daily)", other]);
        }
      }
    });
  }

  // --- Read Sheet 7: Income / Expense (Carryover & Closing Net Balance) ---
  var ssIncExp = openIfConfigured(SHEET_IDS.INCOME_EXPENSE);
  if (ssIncExp) {
    ssIncExp.getSheets().forEach(function (sh) {
      var tabName = sh.getName().trim();
      if (!MONTH_TAB_REGEX.test(tabName)) return;
      var rec = ensureMonthRec(monthlyMap, tabName);
      var lastRow = sh.getLastRow();
      if (lastRow < 3) return;
      var data = sh.getRange(3, 1, lastRow - 2, 4).getValues();
      for (var i = 0; i < data.length; i++) {
        var colA = String(data[i][0] || "");
        if (colA.indexOf("अघिल्लो महिनाको बाँकी") !== -1 || colA.indexOf("Carryover") !== -1) {
          rec.carryoverIn = toNumber(data[i][2]);
          rec.hasIncomeCarryover = true;
        } else if (colA.indexOf("अन्तिम खुद") !== -1 || colA.indexOf("Closing Net") !== -1) {
          rec.closingNet = toNumber(data[i][2]);
          rec.hasIncomeClosing = true;
        }
      }
    });
  }

  // --- Read Sheet 4: Investment (Monthly totals into monthlyMap) ---
  var ssInvMonthly = openIfConfigured(SHEET_IDS.INVESTMENT);
  if (ssInvMonthly) {
    ssInvMonthly.getSheets().forEach(function (sh) {
      var tabName = sh.getName().trim();
      if (!MONTH_TAB_REGEX.test(tabName) || sh.getLastRow() < 3) return;
      var rec = ensureMonthRec(monthlyMap, tabName);
      var data = sh.getRange(3, 1, sh.getLastRow() - 2, 7).getValues();
      for (var i = 0; i < data.length; i++) {
        var colA = String(data[i][0] || "");
        if (colA.indexOf("मासिक कुल") !== -1 || colA.indexOf("Monthly Total") !== -1) {
          rec.investment += toNumber(data[i][6]);
        }
      }
    });
  }

  // --- Read Sheet 5: Loan (Monthly totals + Actual Payable into monthlyMap) ---
  var ssLoanMonthly = openIfConfigured(SHEET_IDS.LOAN);
  if (ssLoanMonthly) {
    ssLoanMonthly.getSheets().forEach(function (sh) {
      var tabName = sh.getName().trim();
      if (!MONTH_TAB_REGEX.test(tabName) || sh.getLastRow() < 3) return;
      var rec = ensureMonthRec(monthlyMap, tabName);
      var data = sh.getRange(3, 1, sh.getLastRow() - 2, 8).getValues();
      for (var i = 0; i < data.length; i++) {
        var colA = String(data[i][0] || "");
        if (colA.indexOf("मासिक कुल") !== -1 || colA.indexOf("Monthly Total") !== -1) {
          rec.newLoan += toNumber(data[i][1]) + toNumber(data[i][2]);
          rec.loanPaid += toNumber(data[i][6]);
        } else if (colA.indexOf("आजसम्म तिर्नुपर्ने वास्तविक रकम") !== -1 || colA.indexOf("Actual Payable Till Now") !== -1) {
          rec.loanPayable = toNumber(data[i][7]);
        }
      }
    });
  }

  // --- Build Tab 1: Monthly_Summary ---
  var sortedMonths = Object.keys(monthlyMap).sort();
  var monthlyRows = sortedMonths.map(function (mKey) {
    var r = monthlyMap[mKey];
    var marginPct = r.totalSales > 0 ? r.totalProfit / r.totalSales : 0;
    var closing = r.hasIncomeClosing
      ? r.closingNet
      : (r.totalProfit - r.dailyExpenses - r.monthlyBills) + r.carryoverIn;
    return [
      mKey,
      r.totalSales,
      r.totalProfit,
      marginPct,
      r.sahakariSaving,
      r.goodsPurchased,
      r.dailyExpenses,
      r.monthlyBills,
      r.carryoverIn,
      closing
    ];
  });

  writeFlatTable(
    masterSs,
    "Monthly_Summary",
    [
      "BS_Month",
      "Total_Sales",
      "Total_Profit",
      "Profit_Margin_Pct",
      "Sahakari_Saving",
      "Goods_Purchased",
      "Daily_Expenses",
      "Monthly_Bills",
      "Carryover_In",
      "Closing_Net_Balance"
    ],
    monthlyRows,
    { 2: "#,##0", 3: "#,##0", 4: "0.0%", 5: "#,##0", 6: "#,##0", 7: "#,##0", 8: "#,##0", 9: "#,##0", 10: "#,##0" }
  );

  // --- Build Tab 2: Expense_Breakdown ---
  expenseBreakdownRows.sort(function (a, b) {
    return a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : b[2] - a[2];
  });
  writeFlatTable(
    masterSs,
    "Expense_Breakdown",
    ["BS_Month", "Category", "Amount"],
    expenseBreakdownRows,
    { 3: "#,##0" }
  );

  // --- Build Tab 3: Partner_Investment (from Sheet 4) ---
  var partnerRows = buildPartnerInvestmentRows();
  writeFlatTable(
    masterSs,
    "Partner_Investment",
    ["Partner", "Total_Contributed", "Share_Pct"],
    partnerRows,
    { 2: "#,##0", 3: "0.0%" }
  );

  // --- Build Tab 4: Loan_Summary (from Sheet 5) ---
  var loanRows = buildLoanSummaryRows();
  writeFlatTable(
    masterSs,
    "Loan_Summary",
    ["Metric", "Amount"],
    loanRows,
    { 2: "#,##0" }
  );

  // --- Build Tab 5: Top_Dealers (from Sheet 1, sorted highest to lowest) ---
  var dealerRows = Object.keys(dealerMap)
    .map(function (name) {
      return [name, dealerMap[name].total, dealerMap[name].count];
    })
    .sort(function (a, b) {
      return b[1] - a[1];
    });
  writeFlatTable(
    masterSs,
    "Top_Dealers",
    ["Dealer_Name", "Total_Purchased", "Bill_Count"],
    dealerRows,
    { 2: "#,##0", 3: "#,##0" }
  );

  // --- Tab 6: Status (Last_Synced timestamp in A1 for Looker Studio) ---
  var statusSheet = getOrCreateTab(masterSs, "Status");
  statusSheet.clear();
  var nowNpt = Utilities.formatDate(new Date(), "Asia/Kathmandu", "yyyy-MM-dd HH:mm:ss 'NPT'");
  statusSheet.getRange("A1").setValue("Last_Synced: " + nowNpt).setFontWeight("bold");
  trimUnused(statusSheet, 2, 2);

  // --- Executive Yearly Summary Tabs (e.g. "2083 वार्षिक सारांश") — Latest Year Moved to Position 1 ---
  // Include both years present in the 7 ledgers AND any manually created future year summary tabs
  var yearSet = {};
  sortedMonths.forEach(function (mKey) {
    var ym = mKey.match(/^(\d{4})-/);
    if (ym) yearSet[ym[1]] = true;
  });
  masterSs.getSheets().forEach(function (sh) {
    var sm = sh.getName().trim().match(YEARLY_SUMMARY_TAB_REGEX);
    if (sm) yearSet[sm[1]] = true;
  });
  var years = Object.keys(yearSet).sort();
  if (years.length === 0) {
    years = ["2083"];
  }
  var latestSummarySheet = null;
  years.forEach(function (bsYear) {
    latestSummarySheet = buildYearlySummaryTab(masterSs, bsYear, monthlyMap, nowNpt);
  });
  if (latestSummarySheet) {
    masterSs.setActiveSheet(latestSummarySheet);
    masterSs.moveActiveSheet(1);
  }

  // Remove default "Sheet1" if unused
  var defaultTab = masterSs.getSheetByName("Sheet1");
  if (defaultTab && masterSs.getSheets().length > 1) {
    masterSs.deleteSheet(defaultTab);
  }

  Logger.log("Master Dashboard Data + Yearly Summary synced successfully at " + nowNpt);
}

// ============================================================================
// 2B. EXECUTIVE YEARLY SUMMARY TAB BUILDER (YYYY वार्षिक सारांश)
// ============================================================================

function buildYearlySummaryTab(ss, bsYear, monthlyMap, nowNpt) {
  var tabName = bsYear + " वार्षिक सारांश";
  var existingSheet = ss.getSheetByName(tabName);
  var sheet = existingSheet || ss.insertSheet(tabName);

  // Preserve any user-edited opening carryover values/formulas on Row 22 (N22:Q22)
  var preservedCarryFormulas = null;
  var preservedCarryValues = null;
  if (existingSheet && existingSheet.getLastRow() >= 22 && existingSheet.getLastColumn() >= 17) {
    var existingRow22Label = String(existingSheet.getRange("A22").getDisplayValue() || "");
    if (existingRow22Label.indexOf("अघिल्लो वर्षको बाँकी") !== -1 || existingRow22Label.indexOf("Previous Year Carryover") !== -1) {
      preservedCarryFormulas = existingSheet.getRange("N22:Q22").getFormulas()[0];
      preservedCarryValues = existingSheet.getRange("N22:Q22").getValues()[0];
    }
  }

  // Clean slate for reliable re-sync
  sheet.clear();
  sheet.clearConditionalFormatRules();
  var maxR = sheet.getMaxRows();
  var maxC = sheet.getMaxColumns();
  if (maxR < 23) sheet.insertRowsAfter(maxR, 23 - maxR);
  if (maxC < 17) sheet.insertColumnsAfter(maxC, 17 - maxC);
  sheet.getRange(1, 1, 23, 17).breakApart();

  // --- ROW 1 (Frozen, height 38px): Back Button | Next Year Checkbox | Last Synced | Title ---
  sheet.setRowHeight(1, 38);
  sheet.getRange("A1:C1").merge()
    .setFormula('=HYPERLINK("' + WEBSITE_URL + '", "⬅ मुख्य वेबसाइटमा फर्कनुहोस् (Back to Website)")')
    .setBackground("#0F172A")
    .setFontColor("#FFFFFF")
    .setFontWeight("bold")
    .setFontSize(10)
    .setHorizontalAlignment("center")
    .setVerticalAlignment("middle");

  sheet.getRange("D1")
    .setValue("अर्को वर्ष बनाउनुहोस् (Next Year):")
    .setBackground("#FEF3C7")
    .setFontColor("#92400E")
    .setFontWeight("bold")
    .setFontSize(8.5)
    .setHorizontalAlignment("right")
    .setVerticalAlignment("middle")
    .setWrap(true);

  sheet.getRange("E1")
    .insertCheckboxes()
    .setValue(false)
    .setBackground("#FEF3C7")
    .setHorizontalAlignment("center")
    .setVerticalAlignment("middle");

  sheet.getRange("D1:E1")
    .setBorder(true, true, true, true, null, null, "#F59E0B", SpreadsheetApp.BorderStyle.SOLID);

  sheet.getRange("F1:I1").merge()
    .setValue("अन्तिम अपडेट (Last Synced): " + nowNpt)
    .setBackground("#F1F5F9")
    .setFontColor("#0F172A")
    .setFontWeight("bold")
    .setFontSize(9.5)
    .setHorizontalAlignment("center")
    .setVerticalAlignment("middle");

  sheet.getRange("J1:Q1").merge()
    .setValue("विनायक स्टोर — बि.सं. " + bsYear + " वार्षिक पूर्ण हिसाब (Executive Yearly Summary)")
    .setBackground("#1E3A8A")
    .setFontColor("#FFFFFF")
    .setFontWeight("bold")
    .setFontSize(12)
    .setHorizontalAlignment("center")
    .setVerticalAlignment("middle");

  // Spacer rows
  sheet.setRowHeight(2, 10);
  sheet.setRowHeight(5, 10);
  sheet.setRowHeight(6, 10);

  // --- SECTION A: TOP YTD KPI STRIP (Rows 3-4) ---
  sheet.setRowHeight(3, 24);
  sheet.setRowHeight(4, 34);

  var kpiCards = [
    { top: "A3:B3", val: "A4:B4", label: "कुल बिक्री (YTD Sales)", formula: "=B21", fmt: "#,##0", bg: "#EEF2FF", fg: "#1E3A8A", border: "#6366F1" },
    { top: "C3:D3", val: "C4:D4", label: "कुल नाफा र मार्जिन (YTD Profit)", formula: '=TEXT(C21,"#,##0") & " (" & TEXT(D21,"0.0%") & ")"', fmt: "@", bg: "#ECFDF5", fg: "#065F46", border: "#10B981" },
    { top: "E3:F3", val: "E4:F4", label: "कुल आयो (YTD Total Credit)", formula: "=G21", fmt: "#,##0", bg: "#DCFCE7", fg: "#166534", border: "#22C55E" },
    { top: "G3:H3", val: "G4:H4", label: "कुल गयो (YTD Total Debit)", formula: "=M21", fmt: "#,##0", bg: "#FFF1F2", fg: "#9F1239", border: "#F43F5E" },
    { top: "I3:J3", val: "I4:J4", label: "वार्षिक खुद नगद (Net Yearly Cash)", formula: "=N21", fmt: "#,##0", bg: "#F8FAFC", fg: "#0F172A", border: "#475569" },
    { top: "K3:L3", val: "K4:L4", label: "वार्षिक खुद नाफा (Net Yearly Profit)", formula: "=O21", fmt: "#,##0", bg: "#F8FAFC", fg: "#0F172A", border: "#475569" },
    { top: "M3:N3", val: "M4:N4", label: "सहकारी बचत (YTD Sahakari)", formula: "=K21", fmt: "#,##0", bg: "#F0FDFA", fg: "#115E59", border: "#14B8A6" },
    { top: "O3:Q3", val: "O4:Q4", label: "बाँकी ऋण (Current Loan Payable)", formula: "=Q23", fmt: "#,##0", bg: "#FEF3C7", fg: "#991B1B", border: "#F59E0B" }
  ];

  kpiCards.forEach(function (card) {
    var topRange = sheet.getRange(card.top).merge();
    var valRange = sheet.getRange(card.val).merge();
    topRange
      .setValue(card.label)
      .setBackground(card.bg)
      .setFontColor(card.fg)
      .setFontWeight("bold")
      .setFontSize(8.5)
      .setHorizontalAlignment("center")
      .setVerticalAlignment("middle")
      .setBorder(true, true, null, true, null, null, card.border, SpreadsheetApp.BorderStyle.SOLID_MEDIUM);
    valRange
      .setFormula(card.formula)
      .setNumberFormat(card.fmt)
      .setBackground(card.bg)
      .setFontColor(card.fg)
      .setFontWeight("bold")
      .setFontSize(12)
      .setHorizontalAlignment("center")
      .setVerticalAlignment("middle")
      .setBorder(null, true, true, true, null, null, card.border, SpreadsheetApp.BorderStyle.SOLID_MEDIUM);
  });

  // --- SECTION B: 12-MONTH MASTER BREAKDOWN TABLE (Rows 7-21) ---
  // Row 7: Group Super-Headers
  sheet.setRowHeight(7, 28);
  sheet.getRange("A7")
    .setValue("अवधि (Period)")
    .setBackground("#334155")
    .setFontColor("#FFFFFF")
    .setFontWeight("bold")
    .setHorizontalAlignment("center")
    .setVerticalAlignment("middle");
  sheet.getRange("B7:G7").merge()
    .setValue("आम्दानी र आयो (INFLOWS / CREDIT)")
    .setBackground("#065F46")
    .setFontColor("#FFFFFF")
    .setFontWeight("bold")
    .setHorizontalAlignment("center")
    .setVerticalAlignment("middle");
  sheet.getRange("H7:M7").merge()
    .setValue("खर्च र गयो (OUTFLOWS / DEBIT)")
    .setBackground("#9A3412")
    .setFontColor("#FFFFFF")
    .setFontWeight("bold")
    .setHorizontalAlignment("center")
    .setVerticalAlignment("middle");
  sheet.getRange("N7:Q7").merge()
    .setValue("खुद र बाँकी अवस्था (NET & BALANCE)")
    .setBackground("#0F172A")
    .setFontColor("#FFFFFF")
    .setFontWeight("bold")
    .setHorizontalAlignment("center")
    .setVerticalAlignment("middle");

  // Row 8: Column Headers (17 columns A..Q)
  var colHeaders = [
    "महिना (Month - BS)",
    "बिक्री (Sales)",
    "नाफा (Gross Profit)",
    "नाफा % (Margin)",
    "लगानी (Investment)",
    "नयाँ ऋण (New Loan)",
    "कुल आयो (Total Credit)",
    "माल खरिद (Purchases)",
    "दैनिक खर्च (Daily Exp.)",
    "मासिक बिल (Bills/Rent)",
    "सहकारी बचत (Sahakari)",
    "ऋण तिरेको (Loan Paid)",
    "कुल गयो (Total Debit)",
    "मासिक खुद नगद (Net Monthly Cash)",
    "मासिक खुद नाफा (Net Monthly Profit)",
    "वार्षिक खुद (Cumulative Net Yearly)",
    "बाँकी ऋण (Loan Payable)"
  ];
  sheet.setRowHeight(8, 44);
  sheet.getRange(8, 1, 1, 17)
    .setValues([colHeaders])
    .setFontColor("#FFFFFF")
    .setFontWeight("bold")
    .setFontSize(9.5)
    .setHorizontalAlignment("center")
    .setVerticalAlignment("middle")
    .setWrap(true);
  sheet.getRange("A8").setBackground("#334155");
  sheet.getRange("B8:G8").setBackground("#065F46");
  sheet.getRange("H8:M8").setBackground("#9A3412");
  sheet.getRange("N8:Q8").setBackground("#0F172A");

  // Rows 9-20: 12 Nepali Months
  var monthRows = [];
  var bgGrid = [];
  for (var m = 1; m <= 12; m++) {
    var mm = m < 10 ? "0" + m : String(m);
    var mKey = bsYear + "-" + mm + " " + BS_MONTHS_NE[m - 1];
    var rec = monthlyMap[mKey] || {
      totalSales: 0, totalProfit: 0, sahakariSaving: 0,
      goodsPurchased: 0, dailyExpenses: 0, monthlyBills: 0,
      investment: 0, newLoan: 0, loanPaid: 0, loanPayable: 0
    };
    var r = 8 + m; // 9..20
    var cumFormula = m === 1 ? "=O9" : "=P" + (r - 1) + "+O" + r;

    monthRows.push([
      mKey,
      rec.totalSales,
      rec.totalProfit,
      "=IFERROR(C" + r + "/B" + r + ", 0)",
      rec.investment,
      rec.newLoan,
      "=B" + r + "+E" + r + "+F" + r,
      rec.goodsPurchased,
      rec.dailyExpenses,
      rec.monthlyBills,
      rec.sahakariSaving,
      rec.loanPaid,
      "=H" + r + "+I" + r + "+J" + r + "+K" + r + "+L" + r,
      "=G" + r + "-M" + r,
      "=C" + r + "-(I" + r + "+J" + r + ")",
      cumFormula,
      rec.loanPayable
    ]);

    var baseBg = m % 2 === 0 ? "#F8FAFC" : "#FFFFFF";
    var rowBgs = [];
    for (var col = 1; col <= 17; col++) {
      if (col === 7) rowBgs.push("#ECFDF5");
      else if (col === 13) rowBgs.push("#FFF1F2");
      else rowBgs.push(baseBg);
    }
    bgGrid.push(rowBgs);
  }

  sheet.getRange(9, 1, 12, 17)
    .setValues(monthRows)
    .setBackgrounds(bgGrid)
    .setVerticalAlignment("middle")
    .setBorder(true, true, true, true, true, true, "#E2E8F0", SpreadsheetApp.BorderStyle.SOLID);
  sheet.setRowHeights(9, 12, 28);
  sheet.getRange("A9:A20").setNumberFormat("@").setFontWeight("bold");
  sheet.getRange("B9:C20").setNumberFormat("#,##0");
  sheet.getRange("D9:D20").setNumberFormat("0.0%");
  sheet.getRange("E9:Q20").setNumberFormat("#,##0");
  sheet.getRange("G9:G20").setFontWeight("bold");
  sheet.getRange("M9:M20").setFontWeight("bold");

  // Row 21: Yearly Total Row
  sheet.setRowHeight(21, 36);
  var totalRowVals = [[
    bsYear + " वार्षिक कुल (Yearly Total)",
    "=SUM(B9:B20)",
    "=SUM(C9:C20)",
    "=IFERROR(C21/B21, 0)",
    "=SUM(E9:E20)",
    "=SUM(F9:F20)",
    "=SUM(G9:G20)",
    "=SUM(H9:H20)",
    "=SUM(I9:I20)",
    "=SUM(J9:J20)",
    "=SUM(K9:K20)",
    "=SUM(L9:L20)",
    "=SUM(M9:M20)",
    "=SUM(N9:N20)",
    "=SUM(O9:O20)",
    "=O21",
    "=IFERROR(INDEX(FILTER(Q9:Q20, Q9:Q20<>0), COUNTA(FILTER(Q9:Q20, Q9:Q20<>0))), 0)"
  ]];
  sheet.getRange(21, 1, 1, 17)
    .setValues(totalRowVals)
    .setBackground("#E2E8F0")
    .setFontColor("#0F172A")
    .setFontWeight("bold")
    .setFontSize(11)
    .setVerticalAlignment("middle")
    .setBorder(true, true, true, true, true, true, "#0F172A", SpreadsheetApp.BorderStyle.SOLID)
    .setBorder(true, null, null, null, null, null, "#0F172A", SpreadsheetApp.BorderStyle.DOUBLE);
  sheet.getRange("B21:C21").setNumberFormat("#,##0");
  sheet.getRange("D21").setNumberFormat("0.0%");
  sheet.getRange("E21:Q21").setNumberFormat("#,##0");

  // --- ROW 22: Previous Year Carryover (+/-) ---
  sheet.setRowHeight(22, 34);
  var prevYearNum = parseInt(bsYear, 10) - 1;
  var prevTabName = prevYearNum + " वार्षिक सारांश";
  var hasPrevYearTab = Boolean(ss.getSheetByName(prevTabName));
  var prevTabEsc = prevTabName.replace(/'/g, "''");

  sheet.getRange("A22:M22").merge()
    .setValue("अघिल्लो वर्षको बाँकी (Previous Year Carryover +/-)")
    .setHorizontalAlignment("right")
    .setVerticalAlignment("middle");

  var carryCols = ["N", "O", "P", "Q"];
  for (var ci = 0; ci < carryCols.length; ci++) {
    var cCell = sheet.getRange(carryCols[ci] + "22");
    if (hasPrevYearTab) {
      cCell.setFormula("='" + prevTabEsc + "'!" + carryCols[ci] + "23");
    } else if (preservedCarryFormulas && preservedCarryFormulas[ci]) {
      cCell.setFormula(preservedCarryFormulas[ci]);
    } else if (preservedCarryValues && preservedCarryValues[ci] !== "") {
      cCell.setValue(toNumber(preservedCarryValues[ci]));
    } else {
      cCell.setValue(0);
    }
    cCell.setNumberFormat("#,##0");
  }
  sheet.getRange(22, 1, 1, 17)
    .setBackground("#F1F5F9")
    .setFontColor("#0F172A")
    .setFontWeight("bold")
    .setFontSize(10)
    .setVerticalAlignment("middle")
    .setBorder(true, true, true, true, true, true, "#CBD5E1", SpreadsheetApp.BorderStyle.SOLID);

  // --- ROW 23: Closing Cumulative Balance Till Now ---
  sheet.setRowHeight(23, 36);
  sheet.getRange("A23:M23").merge()
    .setValue("अन्तिम कुल अवस्था (Closing Cumulative Balance Till Now)")
    .setHorizontalAlignment("right")
    .setVerticalAlignment("middle");

  sheet.getRange("N23").setFormula("=N21+N22").setNumberFormat("#,##0");
  sheet.getRange("O23").setFormula("=O21+O22").setNumberFormat("#,##0");
  sheet.getRange("P23").setFormula("=P21+P22").setNumberFormat("#,##0");
  sheet.getRange("Q23").setFormula("=IF(Q21>0, Q21, Q22)").setNumberFormat("#,##0");

  sheet.getRange(23, 1, 1, 17)
    .setBackground("#E2E8F0")
    .setFontColor("#0F172A")
    .setFontWeight("bold")
    .setFontSize(11)
    .setVerticalAlignment("middle")
    .setBorder(true, true, true, true, true, true, "#0F172A", SpreadsheetApp.BorderStyle.SOLID)
    .setBorder(true, null, null, null, null, null, "#0F172A", SpreadsheetApp.BorderStyle.DOUBLE);

  // Conditional Formatting: Green (>0) / Red (<0) on N9:P23 & KPI Cards 5-6; Crimson alert on Q23 > 0
  var cfRanges = [sheet.getRange("N9:P23"), sheet.getRange("I4:J4"), sheet.getRange("K4:L4")];
  var posRule = SpreadsheetApp.newConditionalFormatRule()
    .whenNumberGreaterThan(0)
    .setBackground("#DCFCE7")
    .setFontColor("#166534")
    .setBold(true)
    .setRanges(cfRanges)
    .build();
  var negRule = SpreadsheetApp.newConditionalFormatRule()
    .whenNumberLessThan(0)
    .setBackground("#FEE2E2")
    .setFontColor("#991B1B")
    .setBold(true)
    .setRanges(cfRanges)
    .build();
  var loanAlertRule = SpreadsheetApp.newConditionalFormatRule()
    .whenNumberGreaterThan(0)
    .setBackground("#FEE2E2")
    .setFontColor("#991B1B")
    .setBold(true)
    .setRanges([sheet.getRange("Q23")])
    .build();
  sheet.setConditionalFormatRules([posRule, negRule, loanAlertRule]);

  // Column widths & polish
  var widths = [148, 110, 110, 120, 105, 105, 118, 110, 105, 105, 105, 105, 118, 122, 122, 125, 120];
  for (var w = 0; w < widths.length; w++) {
    sheet.setColumnWidth(w + 1, widths[w]);
  }
  sheet.setFrozenRows(1);
  sheet.setTabColor("#0F172A");
  sheet.setHiddenGridlines(true);
  trimUnused(sheet, 23, 17);
  return sheet;
}

// ============================================================================
// 3. HELPER BUILDERS (Sheets 4 & 5 + Table Writer)
// ============================================================================

function buildPartnerInvestmentRows() {
  var ssInv = openIfConfigured(SHEET_IDS.INVESTMENT);
  var partners = ["क (A)", "ख (B)", "ग (C)", "घ (D)", "ङ (E)"];
  var totals = [0, 0, 0, 0, 0];

  if (ssInv) {
    var sheets = ssInv.getSheets();
    var latestName = "";
    var latestSheet = null;
    for (var s = 0; s < sheets.length; s++) {
      var n = sheets[s].getName().trim();
      if (MONTH_TAB_REGEX.test(n) && n > latestName) {
        latestName = n;
        latestSheet = sheets[s];
      }
    }

    if (latestSheet && latestSheet.getLastRow() >= 3) {
      // Read Cumulative Total Till Now row from the latest monthly tab
      var lastRow = latestSheet.getLastRow();
      var data = latestSheet.getRange(3, 1, lastRow - 2, 6).getValues();
      var foundCum = false;
      for (var r = data.length - 1; r >= 0; r--) {
        var lbl = String(data[r][0] || "");
        if (lbl.indexOf("आजसम्मको कुल लगानी") !== -1 || lbl.indexOf("Cumulative Total") !== -1) {
          for (var p = 0; p < 5; p++) totals[p] = toNumber(data[r][p + 1]);
          foundCum = true;
          break;
        }
      }
      if (!foundCum) {
        // Fallback: sum Monthly Total rows across all monthly tabs
        sheets.forEach(function (sh) {
          if (!MONTH_TAB_REGEX.test(sh.getName().trim()) || sh.getLastRow() < 3) return;
          var vals = sh.getRange(3, 1, sh.getLastRow() - 2, 6).getValues();
          for (var i = 0; i < vals.length; i++) {
            var l = String(vals[i][0] || "");
            if (l.indexOf("मासिक कुल") !== -1 || l.indexOf("Monthly Total") !== -1) {
              for (var k = 0; k < 5; k++) totals[k] += toNumber(vals[i][k + 1]);
            }
          }
        });
      }
    } else if (sheets[0] && sheets[0].getLastRow() >= 3) {
      // Legacy continuous single-tab fallback
      var row3 = sheets[0].getRange(3, 2, 1, 5).getValues()[0];
      for (var j = 0; j < 5; j++) totals[j] = toNumber(row3[j]);
    }
  }

  var grand = totals.reduce(function (acc, n) { return acc + n; }, 0);
  return partners.map(function (label, idx) {
    return [label, totals[idx], grand > 0 ? totals[idx] / grand : 0];
  });
}

function buildLoanSummaryRows() {
  var ssLoan = openIfConfigured(SHEET_IDS.LOAN);
  var totalLoan = 0;
  var totalGold = 0;
  var totalInterest = 0;
  var totalPayable = 0;
  var totalPaid = 0;
  var actualPayableLatest = 0;

  if (ssLoan) {
    var sheets = ssLoan.getSheets();
    var latestName = "";
    var hasMonthlyTabs = false;

    sheets.forEach(function (sh) {
      var tabName = sh.getName().trim();
      if (!MONTH_TAB_REGEX.test(tabName) || sh.getLastRow() < 3) return;
      hasMonthlyTabs = true;

      var data = sh.getRange(3, 1, sh.getLastRow() - 2, 8).getValues();
      for (var i = 0; i < data.length; i++) {
        var lbl = String(data[i][0] || "");
        if (lbl.indexOf("मासिक कुल") !== -1 || lbl.indexOf("Monthly Total") !== -1) {
          totalLoan += toNumber(data[i][1]);
          totalGold += toNumber(data[i][2]);
          totalInterest += toNumber(data[i][4]);
          totalPayable += toNumber(data[i][5]);
          totalPaid += toNumber(data[i][6]);
        } else if (lbl.indexOf("अघिल्लो बाँकीको मासिक ब्याज") !== -1 || lbl.indexOf("Carryover Interest") !== -1) {
          var carryInt = toNumber(data[i][4]);
          totalInterest += carryInt;
          totalPayable += carryInt;
        } else if (lbl.indexOf("आजसम्म तिर्नुपर्ने वास्तविक रकम") !== -1 || lbl.indexOf("Actual Payable Till Now") !== -1) {
          if (tabName >= latestName) {
            latestName = tabName;
            actualPayableLatest = toNumber(data[i][7]);
          }
        }
      }
    });

    if (!hasMonthlyTabs && sheets[0] && sheets[0].getLastRow() >= 3) {
      // Legacy continuous single-tab fallback
      var row3 = sheets[0].getRange(3, 2, 1, 6).getValues()[0];
      totalLoan = toNumber(row3[0]);
      totalGold = toNumber(row3[1]);
      totalInterest = toNumber(row3[2]);
      totalPayable = toNumber(row3[3]);
      totalPaid = toNumber(row3[4]);
      actualPayableLatest = toNumber(row3[5]);
    }
  }

  return [
    ["कुल ऋण (Total Loan)", totalLoan],
    ["सुन बन्धकी (Gold Bandaki)", totalGold],
    ["कुल ब्याज (Total Interest)", totalInterest],
    ["जम्मा तिर्नुपर्ने (Total Payable)", totalPayable],
    ["तिरेको (Total Paid)", totalPaid],
    ["आजसम्म तिर्नुपर्ने वास्तविक बाँकी (Actual Payable Till Now)", actualPayableLatest]
  ];
}

function writeFlatTable(ss, tabName, headers, rows, numberFormats) {
  var sheet = getOrCreateTab(ss, tabName);
  sheet.clear();
  sheet.clearConditionalFormatRules();

  var colCount = headers.length;
  sheet.getRange(1, 1, 1, colCount)
    .setValues([headers])
    .setBackground("#1e293b")
    .setFontColor("#ffffff")
    .setFontWeight("bold");

  if (rows && rows.length > 0) {
    sheet.getRange(2, 1, rows.length, colCount).setValues(rows);
    if (numberFormats) {
      Object.keys(numberFormats).forEach(function (colKey) {
        var colIdx = parseInt(colKey, 10);
        sheet.getRange(2, colIdx, rows.length, 1).setNumberFormat(numberFormats[colKey]);
      });
    }
  }

  sheet.setFrozenRows(1);
  trimUnused(sheet, Math.max(2, rows.length + 1), colCount);
}

function getMasterSpreadsheet() {
  if (isConfiguredId(SHEET_IDS.MASTER_SHEET_ID)) {
    return SpreadsheetApp.openById(SHEET_IDS.MASTER_SHEET_ID);
  }
  // If bound directly to the Master Sheet, use active spreadsheet
  try {
    return SpreadsheetApp.getActiveSpreadsheet();
  } catch (e) {
    return null;
  }
}

function openIfConfigured(sheetId) {
  if (!isConfiguredId(sheetId)) return null;
  try {
    return SpreadsheetApp.openById(sheetId);
  } catch (e) {
    Logger.log("Could not open Sheet ID " + sheetId + ": " + e.message);
    return null;
  }
}

function isConfiguredId(id) {
  return id && typeof id === "string" && id.indexOf("PASTE_") !== 0 && id.trim() !== "";
}

function getOrCreateTab(ss, name) {
  var existing = ss.getSheetByName(name);
  return existing || ss.insertSheet(name);
}

function ensureMonthRec(map, monthKey) {
  if (!map[monthKey]) {
    map[monthKey] = {
      totalSales: 0,
      totalProfit: 0,
      sahakariSaving: 0,
      goodsPurchased: 0,
      dailyExpenses: 0,
      monthlyBills: 0,
      investment: 0,
      newLoan: 0,
      loanPaid: 0,
      loanPayable: 0,
      carryoverIn: 0,
      closingNet: 0,
      hasIncomeCarryover: false,
      hasIncomeClosing: false
    };
  }
  return map[monthKey];
}

function isSummaryLabel(text) {
  return (
    text.indexOf("मासिक कुल") !== -1 ||
    text.indexOf("Monthly Total") !== -1 ||
    text.indexOf("अघिल्लो महिनाको बाँकी") !== -1 ||
    text.indexOf("Carryover") !== -1 ||
    text.indexOf("अन्तिम खुद") !== -1 ||
    text.indexOf("Closing Net") !== -1
  );
}

function toNumber(v) {
  if (typeof v === "number" && !isNaN(v)) return v;
  var parsed = parseFloat(String(v || "").replace(/[^0-9.-]/g, ""));
  return isNaN(parsed) ? 0 : parsed;
}

function trimUnused(sheet, keepRows, keepCols) {
  var maxCols = sheet.getMaxColumns();
  if (maxCols > keepCols) {
    sheet.deleteColumns(keepCols + 1, maxCols - keepCols);
  }
  var maxRows = sheet.getMaxRows();
  if (maxRows > keepRows) {
    sheet.deleteRows(keepRows + 1, maxRows - keepRows);
  }
}
