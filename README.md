# विनायक स्टोर — पसल हिसाब किताब पोर्टल (Vinayak Store — Bilingual Accounting Portal)

विनायक स्टोरका ५ साझेदारका लागि नि:शुल्क (Free Forever), हल्का र मोबाइल डाटा बचत गर्ने **नेपाली + अंग्रेजी (Bilingual)** हिसाब किताब ड्यासबोर्ड तथा Google Sheets अटोमेसन प्याकेज।

A zero-cost, ultra-lightweight (`< 50 KB`), bilingual (**नेपाली (English)**) static portal for **GitHub Pages**, paired with **Google Apps Script** automation for **7 Bikram Sambat (बि.सं. / BS)** accounting ledgers under `vinayakstore77@gmail.com`.

---

## ७ मुख्य हिसाब खाता (7 Accounting Ledgers)

| नं. | सिटको नाम (Ledger Name) | ट्याब प्रकार (Tab Type) | मुख्य सुविधा (Key Features) |
| :-: | :--- | :--- | :--- |
| **१** | बिक्री / नाफा (Sales / Profit) | मासिक (Monthly) | दैनिक बिक्री, नाफा, सहकारी बचत र स्वचालित मासिक नाफा % |
| **२** | दैनिक खर्च (Daily Expenses) | मासिक (Monthly) | रासन/पानी, दोकान/पावनी, दारु दबाई, अन्य र दैनिक/मासिक कुल |
| **३** | माल सामान खरिद (Goods Purchased) | मासिक (Monthly) | दिन ०१–महिनाको अन्त्य, `=SUM()`, उही मितिमा अतिरिक्त बिल थप्ने मेनु |
| **४** | आम्दानी / खर्च (Income / Expense) | मासिक (Monthly) | दैनिक नाफा र खर्च तथा स्वचालित `खुद बचत (Net)` |
| **५** | मासिक बिल / भाडा (Monthly Bills & Rent) | वार्षिक (Yearly) | १२ नेपाली महिना (बैशाख–चैत), मासिक कुल र वार्षिक कुल |
| **६** | ऋण (Loan) | निरन्तर (Continuous) | ऋण, सुन बन्धकी, ब्याज, तिरेको र बाँकी जम्मा, Row 3 मा कुल जम्मा |
| **७** | लगानी / योगदान (Investment & Contributions) | निरन्तर (Continuous) | ५ साझेदार (क, ख, ग, घ, ङ), Row 3 मा फ्रिज गरिएको कुल जम्मा |

---

## सेटअप गाइड (Step-by-Step Setup Guide)

### चरण १: GitHub Pages मा वेबसाइट होस्ट गर्नुहोस् (Deploy to GitHub Pages)
1. GitHub Repository: `https://github.com/ravigupta1729/vinayak-store-accounts`
2. यो फोल्डरका सबै फाइल (`index.html`, `style.css`, `config.js`, `app.js`, `manifest.json`, `.nojekyll`) अपलोड (push) गर्नुहोस्।
3. Repository को **Settings → Pages → Source: Deploy from a branch (`main` / `/root`)** छान्नुहोस् र **Save** थिच्नुहोस्।
4. केही सेकेन्डमा तपाईंको नि:शुल्क वेबसाइट URL तयार हुन्छ:
   `https://ravigupta1729.github.io/vinayak-store-accounts/`

> **गोपनीयता नोट (Privacy):** GitHub Pages सार्वजनिक (Public) भए पनि वेबसाइटमा कुनै पनि रकम वा निजी डाटा हुँदैन। सबै हिसाब Google Sheets भित्र Google Drive को **Restricted** सुरक्षामा रहन्छ।

---

### चरण २: एक क्लिकमा ७ वटै Google Sheets बनाउनुहोस् (Generate All 7 Sheets)
1. `vinayakstore77@gmail.com` बाट लग-इन गरी [script.google.com](https://script.google.com) खोल्नुहोस्।
2. **New Project** थिच्नुहोस् र `apps-script/SetupAll7Sheets.gs` को पूरा कोड पेस्ट गर्नुहोस्।
3. फाइलको माथिपट्टि रहेको `WEBSITE_URL` मा चरण १ को आफ्नो GitHub Pages URL राख्नुहोस् (र आवश्यक भए `START_BS_YEAR` र `START_BS_MONTH` मिलाउनुहोस्)।
4. माथिको टुलबारमा `setupAllVinayakSheets` छानेर **Run** थिच्नुहोस् र Drive/Sheets अनुमति (Authorize) दिनुहोस्।
5. **Execution Log** मा आएको ७ वटै Google Sheet को URL कपी गर्नुहोस्।

---

### चरण ३: ५ साझेदारलाई मात्र सेयर गर्नुहोस् (Share with 5 Partners Only)
1. Google Drive मा भर्खरै बनेको `Vinayak Store - पसल हिसाब किताब (Shop Accounts)` फोल्डर खोल्नुहोस्।
2. फोल्डरमा **Share** थिच्नुहोस् र ५ जना साझेदारको Gmail ठेगाना **Editor** को रूपमा थप्नुहोस्।
3. **General access** सधैं **Restricted** राख्नुहोस् (कहिल्यै "Anyone with the link" नबनाउनुहोस्)।

---

### चरण ४: `config.js` मा ७ वटा लिङ्क जोड्नुहोस् (Connect Links in `config.js`)
1. `config.js` खोल्नुहोस्।
2. `WEBSITE_URL` र हरेक लेजरको `sheetUrl` मा चरण २ बाट कपी गरेको सम्बन्धित Google Sheet URL राख्नुहोस्।
3. परिवर्तनलाई GitHub मा Commit/Push गर्नुहोस्।

---

### चरण ५: "अर्को महिना / वर्ष" अटोमेसन जोड्नुहोस् (Attach Next Month/Year Automation)
मासिक र वार्षिक सिटहरू (**सिट १, २, ३, ६, र ७**) मा एक पटक यो स्क्रिप्ट जोड्नुहोस्:
1. सम्बन्धित Google Sheet खोल्नुहोस् → **Extensions → Apps Script** मा जानुहोस्।
2. `apps-script/SheetAutomation.gs` को पूरा कोड पेस्ट गरेर **Save (Ctrl+S / Cmd+S)** गर्नुहोस्।
3. Google Sheet रिलोड गर्नुहोस्।

**प्रयोग गर्ने तरिका (How to Trigger):**
- **कम्प्युटर (Desktop):** माथिको मेनुमा **📅 नेपाली महिना (Nepali Month) → ➕ अर्को महिना बनाउनुहोस् (Create Next Month)** थिच्नुहोस्। (सिट १ मा **➕ उही मितिमा अर्को बिल थप्नुहोस्** पनि उपलब्ध छ; सिट ३ मा **📅 नेपाली वर्ष → ➕ अर्को वर्ष बनाउनुहोस्** देखिन्छ।)
- **मोबाइल (Mobile App):** हरेक सिटको Row 1 मा रहेको **`D1` चेकबक्स (`☐ अर्को महिना बनाउनुहोस्`)** मा टिक लगाउनुहोस्—स्क्रिप्टले चेकबक्सलाई आफैं अनटिक गरी नयाँ नेपाली महिनाको सफा ट्याब (दिन ०१ देखि २९/३०/३१/३२ सम्म) बनाइदिन्छ।

---

## मोबाइल एप जस्तै राख्नुहोस् (Add to Home Screen)
- **Android (Chrome):** पोर्टल खोल्नुहोस् → माथि दायाँ ३ थोप्ला (`⋮`) → **Add to Home screen**।
- **iPhone (Safari):** पोर्टल खोल्नुहोस् → तलको **Share** आइकन → **Add to Home Screen**।

---

## १५ GB स्टोरेज र डाटा बचत टिप्स (Storage & Data-Saver Tips)
- Google Sheets भित्र बिलको फोटो वा PDF अपलोड नगर्नुहोस्—बिल नं. र रकम मात्र राख्दा १५ GB नि:शुल्क स्टोरेज वर्षौंसम्म पुग्छ।
- स्क्रिप्टले हरेक नयाँ ट्याबमा खाली रो र कोलम आफैं हटाउँछ, जसले गर्दा मोबाइल डाटा कम खर्च हुन्छ र सिट तुरुन्त खुल्छ।
- रकम लेख्दा अंग्रेजी अङ्क (`0-9`) प्रयोग गर्नुहोस् ताकि `=SUM()` फर्मुला सही तरिकाले चलोस्।

---

## चरण ६: Google Looker Studio लाइभ ड्यासबोर्ड जोड्ने तरिका (Live BI Dashboard Setup)

Google Looker Studio ले छुट्टाछुट्टै मासिक ट्याबभन्दा सफा फ्ल्याट टेबल (Flat Tables) मा उत्कृष्ट काम गर्छ। यसका लागि `apps-script/MasterSyncForLooker.gs` प्रयोग गर्नुहोस्:

1. **मास्टर डाटा सिट बनाउनुहोस् (Create Master Data Sheet):**
   - `vinayakstore77@gmail.com` मा [script.google.com](https://script.google.com) खोलेर `apps-script/MasterSyncForLooker.gs` पेस्ट गर्नुहोस्।
   - `createMasterDashboardSheet()` एक पटक चलाउनुहोस्—यसले Drive फोल्डरभित्र **`मास्टर ड्यासबोर्ड डाटा (Master Dashboard Data)`** नामको ८ औं हल्का सिट बनाउँछ।
   - Execution Log बाट आएको `MASTER_SHEET_ID` र आफ्ना ७ वटै सिटका IDहरू `SHEET_IDS` मा पेस्ट गर्नुहोस्।
2. **डाटा सिङ्क र अटो-ट्रिगर अन गर्नुहोस् (Sync & Auto-Trigger):**
   - `syncAllToMasterSheet()` एक पटक चलाउनुहोस्—यसले ५ वटा Looker-ready ट्याब (`Monthly_Summary`, `Expense_Breakdown`, `Partner_Investment`, `Loan_Summary`, `Top_Dealers`) र `Status` (`Last_Synced`) ट्याब बनाउँछ।
   - `createHourlyTrigger()` एक पटक चलाउनुहोस् ताकि हरेक घण्टा डाटा स्वचालित रूपमा अपडेट होस्।
3. **छुट्टै Gmail बाट Google Looker Studio मा जोड्नुहोस् (Connect with Separate Gmail):**
   - यदि तपाईं छुट्टै Gmail (उदाहरण: आफ्नो व्यक्तिगत वा BI Gmail) बाट Looker Studio बनाउन चाहनुहुन्छ भने, पहिले `vinayakstore77@gmail.com` बाट **`मास्टर ड्यासबोर्ड डाटा (Master Dashboard Data)`** सिट मात्र त्यो Gmail लाई **Viewer** को रूपमा सेयर गर्नुहोस्।
   - त्यो Gmail बाट [lookerstudio.google.com](https://lookerstudio.google.com) खोल्नुहोस् → **Create → Report → Google Sheets** → **`मास्टर ड्यासबोर्ड डाटा`** का ५ वटै ट्याब जोडेर चार्टहरू बनाउनुहोस्।
4. **साझेदारहरूसँग सेयर र वेबसाइटमा लिङ्क राख्नुहोस् (Share & Link):**
   - Looker Studio रिपोर्टको **Share** मा गई ५ जना साझेदारको Gmail लाई **Viewer** अनुमति दिनुहोस् (Restricted राख्नुहोस्)।
   - रिपोर्टको URL कपी गरी `config.js` को `LOOKER_STUDIO_URL` मा पेस्ट गरेर GitHub मा Push गर्नुहोस्—पोर्टलको माथिपट्टिको **`📊 लाइभ ड्यासबोर्ड र विश्लेषण`** बटन तुरुन्तै चल्छ।

