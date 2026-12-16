/**
 * Vinayak Store — Central Portal Configuration
 * ============================================
 * 1. Deploy this folder to GitHub Pages.
 * 2. Run apps-script/SetupAll7Sheets.gs once under vinayakstore77@gmail.com.
 * 3. All 8 production Google Sheet URLs are configured below.
 */
window.VINAYAK_CONFIG = {
  WEBSITE_TITLE_NE: "विनायक स्टोर",
  WEBSITE_TITLE_EN: "Vinayak Store",
  WEBSITE_SUBTITLE_NE: "वस्त्र भण्डार • पसल हिसाब",
  WEBSITE_SUBTITLE_EN: "Clothes Shop Accounts",
  OWNER_LABEL_NE: "प्रोप्राइटर:",
  OWNER_LABEL_EN: "Proprietor:",
  OWNER_NAMES_NE: "श्रीमान् राजेश एवं श्रीमती कमला",
  OWNER_NAMES_EN: "Shreeman Rajesh Aewam Shreemati Kamala",
  SANCHALAK_NAMES_NE: "राहुल एवं रेसब",
  SANCHALAK_NAMES_EN: "Rahul Aewam Reshab",
  OWNER_EMAIL: "vinayakstore77@gmail.com",
  WEBSITE_URL: "https://ravigupta1729.github.io/vinayak-store-accounts/",
  LOOKER_STUDIO_URL: "https://docs.google.com/spreadsheets/d/1Eyrxv5v_e1bnKujDVhuq1mfjLBdD8Cez_zVkkrx923E/edit",
  YEARLY_EVALUATION_URL: "https://docs.google.com/spreadsheets/d/1Eyrxv5v_e1bnKujDVhuq1mfjLBdD8Cez_zVkkrx923E/edit",

  // Ordered by daily retail priority:
  // 1. Sales/Profit  2. Daily Expenses  3. Goods Purchased
  // 4. Income/Expense  5. Monthly Bills  6. Loan  7. Investment
  LEDGERS: [
    {
      id: 1,
      numNe: "१",
      titleNe: "बिक्री / नाफा",
      titleEn: "Sales / Profit",
      keywordsNe: "बिक्री • नाफा • सहकारी",
      keywordsEn: "Sale • Profit • Saving",
      tabTypeNe: "मासिक",
      tabTypeEn: "Monthly",
      accentColor: "#146c53",
      accentDeep: "#0c4a38",
      tintColor: "rgba(20, 108, 83, 0.10)",
      icon: "salesCoins",
      dailyPriority: true,
      sheetUrl: "https://docs.google.com/spreadsheets/d/1rFsMwnXwQcNY11aorOL5cemGhJzm_rvdXCEfBDQe1Gg/edit"
    },
    {
      id: 2,
      numNe: "२",
      titleNe: "दैनिक खर्च",
      titleEn: "Daily Expenses",
      keywordsNe: "रासन • दोकान • दबाई",
      keywordsEn: "Rashan • Shop • Meds",
      tabTypeNe: "मासिक",
      tabTypeEn: "Monthly",
      accentColor: "#a34a1a",
      accentDeep: "#6e2e0c",
      tintColor: "rgba(163, 74, 26, 0.10)",
      icon: "dailyWallet",
      dailyPriority: true,
      sheetUrl: "https://docs.google.com/spreadsheets/d/1xMHDLQew0BInmY-fPnTo5_B_zG9rDxrOhwUpGYh-EB8/edit"
    },
    {
      id: 3,
      numNe: "३",
      titleNe: "माल सामान खरिद",
      titleEn: "Goods Purchased",
      keywordsNe: "व्यापारी • बिल • कपडा",
      keywordsEn: "Dealer • Bill • Stock",
      tabTypeNe: "मासिक",
      tabTypeEn: "Monthly",
      accentColor: "#9a6312",
      accentDeep: "#694108",
      tintColor: "rgba(154, 99, 18, 0.11)",
      icon: "clothBag",
      dailyPriority: true,
      sheetUrl: "https://docs.google.com/spreadsheets/d/1GQKI3GWmgtWK-brxkTFzq00cAevvWRGGYtUbXe1JwzQ/edit"
    },
    {
      id: 4,
      numNe: "४",
      titleNe: "आम्दानी / खर्च",
      titleEn: "Income / Expense",
      keywordsNe: "नाफा र खर्च • खुद बचत",
      keywordsEn: "Profit vs Expense • Net",
      tabTypeNe: "मासिक",
      tabTypeEn: "Monthly",
      accentColor: "#1c5d63",
      accentDeep: "#123e42",
      tintColor: "rgba(28, 93, 99, 0.10)",
      icon: "balanceScale",
      dailyPriority: false,
      sheetUrl: "https://docs.google.com/spreadsheets/d/1p_I0sSNSJU0TQ46juNsGDhxh9ykDYQ5WFajwMsnMacI/edit"
    },
    {
      id: 5,
      numNe: "५",
      titleNe: "मासिक बिल / भाडा",
      titleEn: "Monthly Bills & Rent",
      keywordsNe: "भाडा • बिजुली • पानी",
      keywordsEn: "Rent • Light • Water",
      tabTypeNe: "वार्षिक",
      tabTypeEn: "Yearly",
      accentColor: "#314873",
      accentDeep: "#1f3050",
      tintColor: "rgba(49, 72, 115, 0.10)",
      icon: "shopBill",
      dailyPriority: false,
      sheetUrl: "https://docs.google.com/spreadsheets/d/1mIMup6DqFvY-NYhJhjLmZElzPaLBE75Aru9WIzZYDLI/edit"
    },
    {
      id: 6,
      numNe: "६",
      titleNe: "ऋण",
      titleEn: "Loan",
      keywordsNe: "ऋण • सुन बन्धकी • ब्याज %",
      keywordsEn: "Loan • Gold • Interest %",
      tabTypeNe: "मासिक",
      tabTypeEn: "Monthly",
      accentColor: "#8f1d32",
      accentDeep: "#5e0e1d",
      tintColor: "rgba(143, 29, 50, 0.10)",
      icon: "goldLoan",
      dailyPriority: false,
      sheetUrl: "https://docs.google.com/spreadsheets/d/1cTU9FDqoaEFoT4HpYRLJpaxweAq9ccXVAizgugr_fzU/edit"
    },
    {
      id: 7,
      numNe: "७",
      titleNe: "लगानी / योगदान",
      titleEn: "Investment",
      keywordsNe: "५ साझेदार (क–ङ) पूँजी",
      keywordsEn: "5 Partners (A–E) Capital",
      tabTypeNe: "मासिक",
      tabTypeEn: "Monthly",
      accentColor: "#5f2e6e",
      accentDeep: "#3e1c49",
      tintColor: "rgba(95, 46, 110, 0.10)",
      icon: "partners",
      dailyPriority: false,
      sheetUrl: "https://docs.google.com/spreadsheets/d/1AL4znDqCZh6li75VEpig0gbTj8KFuD9ySRNlaScMi_Y/edit"
    }
  ]
};
