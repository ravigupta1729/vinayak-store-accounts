/**
 * ============================================================================
 * Vinayak Store — Private Google Drive Executive BI Dashboard Generator
 * (apps-script/SetupBIDashboard.gs)
 * ============================================================================
 * Run ONCE under vinayakstore77@gmail.com after SetupAll7Sheets.gs to create
 * a Restricted 8th Google Sheet ("BI ड्यासबोर्ड र विश्लेषण") with live charts
 * and monthly summary KPIs protected by the 5 partners' Gmail access.
 * ============================================================================
 */

var BI_WEBSITE_URL = "https://ravigupta1729.github.io/vinayak-store-accounts/";
var BI_FOLDER_NAME = "Vinayak Store - पसल हिसाब किताब (Shop Accounts)";

function setupExecutiveBIDashboard() {
  var folders = DriveApp.getFoldersByName(BI_FOLDER_NAME);
  var folder = folders.hasNext() ? folders.next() : DriveApp.createFolder(BI_FOLDER_NAME);

  var ss = SpreadsheetApp.create("8. BI ड्यासबोर्ड र प्रस्तुति (Executive BI & Insights)");
  DriveApp.getFileById(ss.getId()).moveTo(folder);

  var sheet = ss.getActiveSheet();
  sheet.setName("मासिक सारांश (Monthly BI)");

  // Row 1: Frozen Back-to-Website button
  sheet.setRowHeight(1, 36);
  sheet.getRange("A1:B1").merge();
  sheet.getRange("A1")
    .setFormula('=HYPERLINK("' + BI_WEBSITE_URL + '", "⬅ मुख्य वेबसाइटमा फर्कनुहोस् (Back to Website)")')
    .setBackground("#7d1023")
    .setFontColor("#fffbeb")
    .setFontWeight("bold")
    .setHorizontalAlignment("center")
    .setVerticalAlignment("middle");

  // Row 2: Bilingual BI Headers
  var headers = [
    "महिना (Month - BS)",
    "कुल बिक्री (Total Sale)",
    "कुल नाफा (Total Profit)",
    "दैनिक खर्च (Daily Expense)",
    "मासिक बिल (Bills & Rent)",
    "खुद बचत (Net Savings)",
    "नाफा % (Profit Margin %)"
  ];
  sheet.setRowHeight(2, 42);
  sheet.getRange(2, 1, 1, headers.length)
    .setValues([headers])
    .setBackground("#1e293b")
    .setFontColor("#ffffff")
    .setFontWeight("bold")
    .setHorizontalAlignment("center")
    .setVerticalAlignment("middle")
    .setWrap(true);

  var months = [
    "बैशाख", "जेठ", "असार", "साउन", "भदौ", "असोज",
    "कात्तिक", "मंसिर", "पुस", "माघ", "फागुन", "चैत"
  ];
  var rows = [];
  for (var i = 0; i < 12; i++) {
    var r = 3 + i;
    var mm = i + 1 < 10 ? "0" + (i + 1) : String(i + 1);
    rows.push([
      "2083-" + mm + " " + months[i],
      0,
      0,
      0,
      0,
      "=C" + r + "-D" + r + "-E" + r,
      "=IFERROR(C" + r + "/B" + r + ", 0)"
    ]);
  }
  sheet.getRange(3, 1, 12, headers.length).setValues(rows);
  sheet.getRange(3, 2, 12, 5).setNumberFormat("#,##0");
  sheet.getRange(3, 7, 12, 1).setNumberFormat("0.0%");

  // Row 15: Yearly Executive Total
  sheet.getRange(15, 1).setValue("वार्षिक कुल (Yearly Executive Total)");
  ["B", "C", "D", "E", "F"].forEach(function (col, idx) {
    sheet.getRange(15, idx + 2).setFormula("=SUM(" + col + "3:" + col + "14)").setNumberFormat("#,##0");
  });
  sheet.getRange(15, 7).setFormula("=IFERROR(C15/B15, 0)").setNumberFormat("0.0%");
  sheet.getRange(15, 1, 1, headers.length).setBackground("#fef3c7").setFontWeight("bold");

  // Embedded Native Google Sheets Bar Chart (Sales vs Profit vs Net Savings)
  var chart = sheet.newChart()
    .setChartType(Charts.ChartType.COLUMN)
    .addRange(sheet.getRange("A2:C14"))
    .addRange(sheet.getRange("F2:F14"))
    .setPosition(17, 1, 0, 0)
    .setOption("title", "विनायक स्टोर — मासिक बिक्री, नाफा र खुद बचत (Monthly BI Trend)")
    .setOption("colors", ["#047857", "#f59e0b", "#1d4ed8"])
    .setOption("legend", { position: "top" })
    .build();
  sheet.insertChart(chart);

  sheet.setFrozenRows(2);
  var maxCols = sheet.getMaxColumns();
  if (maxCols > headers.length) sheet.deleteColumns(headers.length + 1, maxCols - headers.length);

  Logger.log("Executive BI Sheet created: " + ss.getUrl());
}
