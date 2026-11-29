/**
 * i18n.js — Bilingual Translation System (English <-> Kannada)
 * VegBudget Manager
 */

const TRANSLATIONS = {
  en: {
    // App
    appTitle: "VegBudget Manager",
    appSubtitle: "Vegetarian Item Budget, Billing & Stock Manager",

    // Language Toggle
    langToggle: "ಕನ್ನಡ",
    langLabel: "Language",

    // Tabs
    tabInput: "Input",
    tabDaily: "Daily Details",
    tabSummary: "Summary & Accounts",
    tabStock: "Stock & Consumption",
    tabAnalysis: "Item Analysis",
    tabExport: "Export & Excel Setup",

    // Input Tab
    inputTitle: "Paste Purchase Messages",
    inputSub: "Supports Kannada, English & Kanglish (Kannada in English letters)",
    inputPlaceholder: "Paste your Kannada, English, or Kanglish purchase messages here...",
    btnParse: "Parse & Analyze",
    btnClear: "Clear",
    parseSuccess: "Parsed {0} day(s), {1} item(s) — Total Spent: ₹{2}",
    parseError: "No valid days or items detected. Please check the message format.",
    noInput: "Please paste purchase messages first.",

    // Detected Language Labels
    detectedLangKn: "Kannada (ಕನ್ನಡ)",
    detectedLangEn: "English",
    detectedLangKanglish: "Kannada in English (Kanglish)",
    detectedLangMixed: "Mixed (Kannada + English)",
    detectedBadge: "Detected: {0}",
    parseSummaryLine: "Found {0} day(s) & {1} item(s). Given: ₹{2} | Spent: ₹{3} | {4}. Auto-allocated by date, day, unit & cost.",
    savingsLabel: "Remaining Balance: ₹{0}",
    overspentLabel: "Overspent / Deficit: ₹{0}",
    verifyBannerBtn: "Review {0} Uncertain Item(s)",
    allVerifiedBadge: "All Calculations Cross-Verified ✓",
    mismatchBannerWarning: "{0} day(s) have bill differences — check Daily Details",

    // Daily Details Tab
    dailyTitle: "Daily Purchase Details & Editor",
    btnAddDay: "Add New Day",
    btnExpandAll: "Expand All",
    btnCollapseAll: "Collapse All",
    day: "Day",
    date: "Date",
    given: "Given",
    spent: "Spent",
    balance: "Balance",
    remainingLabel: "Remaining",
    reportedBill: "Reported Bill",
    calculatedTotal: "Calculated Total",
    mismatch: "Diff: ₹{0}",
    matched: "Cross-Verified ✓",
    items: "items",
    noItems: "No items for this day. Click 'Add Item' below.",
    remark: "Remark",
    semanticGiven: "Given",
    semanticSpent: "Spent/Bill",
    semanticRemaining: "Remaining",
    semanticItem: "Item",

    // Table Headers
    thSNo: "#",
    thQty: "Qty",
    thUnit: "Unit",
    thItem: "Vegetable / Item",
    thPrice: "Total Price (₹)",
    thUnitPrice: "Rate / Unit",
    thConfidence: "Status",
    thActions: "Actions",
    thSheet: "Excel Sheet",

    // Edit Actions
    btnEdit: "Edit",
    btnDelete: "Delete",
    btnMoveUp: "Move Up",
    btnMoveDown: "Move Down",
    btnAddRow: "Add Item",
    btnEditDay: "Edit Day",
    btnDeleteDay: "Delete Day",
    btnSyncBill: "Match Bill",
    btnSave: "Save Changes",
    btnCancel: "Cancel",
    btnConfirm: "Confirm OK",
    btnFix: "Fix / Edit",
    btnSkip: "Skip",
    btnSkipAll: "Skip All",
    btnClose: "Close",

    // Edit Modals
    editModalTitle: "Edit Item",
    addModalTitle: "Add New Item",
    editName: "Item Name (Kannada)",
    editEnName: "English Name",
    editQty: "Quantity",
    editUnit: "Unit",
    editPrice: "Total Price (₹)",
    editSheet: "Target Excel Sheet",
    editDaySelect: "Day",

    editDayModalTitle: "Edit Day Details",
    addDayModalTitle: "Add New Day",
    editDayName: "Day Name (e.g. ಸೋಮವಾರ / Monday)",
    editDayDate: "Day (DD, blank = None)",
    editMonthLabel: "Month",
    editYearLabel: "Year",
    defaultMYLabel: "Default Month & Year (from system):",
    editDayGiven: "Given Money (₹)",
    editDayReported: "Reported Bill Total (₹)",
    editDayReportedRemaining: "Reported Remaining (₹, optional)",
    editDayRemark: "Remark / Note",
    editDaySheet: "Default Sheet for Day",

    // Verification Modal
    verifyTitle: "Verify Uncertain Items",
    verifyDesc: "The parser flagged the items below as needing verification (typo, missing qty/unit, unrecognized name, or unparsed line). Confirm, fix, or skip them:",
    verifyOriginal: "Original Text",
    verifyReason: "Reason",
    verifyParsed: "Interpreted As",
    verifyItemNum: "Item {0} of {1}",
    verifyAllDone: "All uncertain items have been reviewed!",
    verifySkipSuccess: "Skipped verification item.",
    verifyConfirmed: "Item confirmed!",

    // Confidence Labels
    confVerified: "Verified",
    confNeedsCheck: "Check",
    confLow: "Low Conf.",

    // Summary Tab
    summaryTitle: "Summary & Accounts",
    totalGiven: "Total Given",
    totalSpent: "Total Items Spent",
    totalBalance: "Remaining Balance",
    totalDays: "Recorded Days",
    totalItems: "Total Items",
    uniqueVegetables: "Unique Vegetables",
    avgDailySpend: "Avg Daily Spend",
    overspentDays: "Overspent Days",
    dayWiseSummary: "Day-wise Summary & Cross-Verification",
    colCheck: "Cross-Check",
    colItemsCount: "Items",
    surplus: "Surplus",
    deficit: "Deficit",

    // Stock Tab
    stockTitle: "Stock & Consumption Tracker",
    btnAddStock: "Add Stock Item",
    editStockModalTitle: "Edit Stock Item",
    addStockModalTitle: "Add Stock Item",
    stockDateLabel: "Day (DD, leave blank for None)",
    stockAvgRateLabel: "Avg Unit Price (₹)",
    stockDeleteConfirm: "Delete this stock entry?",
    dateNone: "None",
    filterAllDates: "All Dates",
    colDate: "Date",
    colVegetable: "Vegetable",
    colTotalBought: "Total Bought",
    colConsumedToday: "Consumed Today",
    colRemaining: "Remaining Stock",
    colMinStock: "Min Stock Level",
    colNeedToBuy: "Need to Buy",
    colUnitRate: "Avg Unit Rate",
    colEstCost: "Restock Cost (₹)",
    colStockStatus: "Status",
    stockNote: "Edit any field directly or add/delete rows. Entries are grouped by date when entered (otherwise None).",
    totalRestock: "Total Estimated Restock Cost",
    filterAll: "All",
    filterNeed: "Need to Buy",
    filterOk: "Well Stocked",
    statusOut: "Out of Stock",
    statusLow: "Need to Buy",
    statusOk: "Well Stocked",
    varietiesLabel: "entries",
    unitsLabel: "units",

    // Analysis Tab
    analysisTitle: "Item Analysis & Charts",
    chartDailySpend: "Daily Spending (Given vs Spent)",
    chartItemBreakdown: "Top Vegetables by Spend",
    colTimesBought: "Times Bought",
    colBudgetShare: "% Budget Share",
    timesLabel: "times",

    // Export & Sheet Customization Tab
    exportTitle: "Export & Excel Layout Customization",
    exportExcel: "Export Excel (.xlsx)",
    exportExcelDesc: "Multi-sheet customizable workbook",
    exportPDF: "Export PDF Report",
    exportPDFDesc: "Clean printable tabular summary",
    exportTxt: "Export Text (.txt)",
    exportTxtDesc: "Formatted summary for WhatsApp/sharing",
    exportDesc: "Customize sheet names, order, and included sections before exporting to Excel, PDF, or TXT:",
    sheetConfigTitle: "Excel Sheet Customization",
    sheetConfigHint: "Rename, enable/disable, reorder sheets, or add custom sheets. Items assigned to custom sheets in Daily Details will appear in their own Excel sheets automatically.",
    sheetTypeDaily: "Daily Purchase Details (Itemized)",
    sheetTypeSummary: "Daily Summary & Cross-Check",
    sheetTypeStock: "Stock & Consumption Tracker",
    sheetTypeAnalysis: "Item-wise Analysis",
    sheetNameLabel: "Excel Sheet Tab Name",
    sheetIncludeLabel: "Include",
    btnAddCustomSheet: "Add Custom Sheet",
    customSheetsTitle: "Custom Sheets Assigned in Items",
    noCustomSheets: "No custom sheets assigned yet. Assign items or days to a custom sheet in Daily Details.",
    exportSuccessExcel: "Excel workbook exported successfully!",
    exportSuccessPDF: "PDF report exported successfully!",
    exportSuccessTxt: "Text report exported successfully!",
    exportFailed: "Export failed: {0}",

    // Q&A Assistant
    assistantTitle: "Smart Budget Assistant",
    assistantSub: "Answers in Kannada or English matching your question",
    assistantPlaceholder: "Ask anything (e.g., total spent, tomato details, balance, what to buy)...",
    assistantPrompt: "Quick questions or type your own below:",
    btnAsk: "Ask",
    chipTotal: "Total Spent & Balance?",
    chipTopVeg: "Most Expensive Veg?",
    chipBrinjal: "Brinjal Details?",
    chipChilli: "Chilli Details?",
    chipMaxDay: "Highest Spend Day?",
    chipStock: "Stock & Need to Buy?",

    // Units
    unitBag: "Bag",
    unitKg: "Kg",
    unitBunch: "Bunch",
    unitGram: "Gram",
    unitPiece: "Piece",
    unitLitre: "Litre",

    // Misc
    noData: "Please paste and analyze your purchase messages first.",
    confirm: "Confirm",
    cancel: "Cancel",
    close: "Close",
    yes: "Yes",
    no: "No",
    total: "Total",
    grandTotal: "Grand Total",
    currency: "₹",
    deleteConfirm: "Are you sure you want to delete this item?",
    deleteDayConfirm: "Delete this entire day and all its items?",
    clearedMsg: "All data cleared."
  },

  kn: {
    // App
    appTitle: "ತರಕಾರಿ ಬಜೆಟ್ ಮ್ಯಾನೇಜರ್",
    appSubtitle: "ತರಕಾರಿ ಬಜೆಟ್, ಬಿಲ್ಲಿಂಗ್ & ದಾಸ್ತಾನು ವ್ಯವಸ್ಥಾಪಕ",

    // Language Toggle
    langToggle: "English",
    langLabel: "ಭಾಷೆ",

    // Tabs
    tabInput: "ಸಂದೇಶ ಹಾಕಿ",
    tabDaily: "ದೈನಿಕ ವಿವರ",
    tabSummary: "ಸಾರಾಂಶ & ಲೆಕ್ಕ",
    tabStock: "ದಾಸ್ತಾನು & ಬಳಕೆ",
    tabAnalysis: "ವಸ್ತು ವಿಶ್ಲೇಷಣೆ",
    tabExport: "ರಫ್ತು & ಎಕ್ಸೆಲ್ ಸೆಟಪ್",

    // Input Tab
    inputTitle: "ಖರೀದಿ ಸಂದೇಶಗಳನ್ನು ನಮೂದಿಸಿ",
    inputSub: "ಕನ್ನಡ, ಇಂಗ್ಲಿಷ್ ಮತ್ತು ಕಂಗ್ಲಿಷ್ (English ಅಕ್ಷರಗಳಲ್ಲಿ ಕನ್ನಡ) ಬೆಂಬಲಿಸುತ್ತದೆ",
    inputPlaceholder: "ನಿಮ್ಮ ಕನ್ನಡ / ಇಂಗ್ಲಿಷ್ / ಕಂಗ್ಲಿಷ್ ಖರೀದಿ ಸಂದೇಶಗಳನ್ನು ಇಲ್ಲಿ ಅಂಟಿಸಿ...",
    btnParse: "ಸ್ವಯಂ ವಿಶ್ಲೇಷಿಸಿ",
    btnClear: "ತೆರವುಗೊಳಿಸಿ",
    parseSuccess: "{0} ದಿನ(ಗಳ), {1} ವಸ್ತು(ಗಳ) ವಿಶ್ಲೇಷಿಸಲಾಗಿದೆ — ಒಟ್ಟು ಖರ್ಚು: ₹{2}",
    parseError: "ಸಂದೇಶದಲ್ಲಿ ದಿನಗಳು ಅಥವಾ ವಸ್ತುಗಳು ಪತ್ತೆಯಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಪರಿಶೀಲಿಸಿ.",
    noInput: "ದಯವಿಟ್ಟು ಮೊದಲು ಖರೀದಿ ಸಂದೇಶಗಳನ್ನು ನಮೂದಿಸಿ.",

    // Detected Language Labels
    detectedLangKn: "ಕನ್ನಡ (Kannada)",
    detectedLangEn: "ಇಂಗ್ಲಿಷ್ (English)",
    detectedLangKanglish: "ಇಂಗ್ಲಿಷ್ ಅಕ್ಷರದಲ್ಲಿ ಕನ್ನಡ (Kanglish)",
    detectedLangMixed: "ಮಿಶ್ರ ಭಾಷೆ (Kannada + English)",
    detectedBadge: "ಪತ್ತೆಯಾದ ಭಾಷೆ: {0}",
    parseSummaryLine: "ಒಟ್ಟು {0} ದಿನಗಳು & {1} ವಸ್ತುಗಳು ದೊರೆತಿವೆ. ಕೊಟ್ಟ ಹಣ: ₹{2} | ಖರ್ಚು: ₹{3} | {4}. ದಿನಾಂಕ, ದಿನ, ಘಟಕ ಮತ್ತು ದರಗಳನ್ನು ಸ್ವಯಂ ವಿಂಗಡಿಸಲಾಗಿದೆ.",
    savingsLabel: "ಉಳಿದ ಹಣ: ₹{0}",
    overspentLabel: "ಹೆಚ್ಚುವರಿ ಖರ್ಚು / ಬಾಕಿ: ₹{0}",
    verifyBannerBtn: "{0} ಅನಿಶ್ಚಿತ ವಸ್ತುಗಳನ್ನು ಪರಿಶೀಲಿಸಿ",
    allVerifiedBadge: "ಎಲ್ಲಾ ಲೆಕ್ಕಾಚಾರಗಳು ತಾಳೆಯಾಗಿವೆ ✓",
    mismatchBannerWarning: "{0} ದಿನ(ಗಳ) ಬಿಲ್‌ನಲ್ಲಿ ವ್ಯತ್ಯಾಸವಿದೆ — ದೈನಿಕ ವಿವರದಲ್ಲಿ ಪರಿಶೀಲಿಸಿ",

    // Daily Details Tab
    dailyTitle: "ದೈನಿಕ ಖರೀದಿ ವಿವರಗಳು & ಸಂಪಾದನೆ",
    btnAddDay: "ಹೊಸ ದಿನ ಸೇರಿಸಿ",
    btnExpandAll: "ಎಲ್ಲಾ ತೆರೆಯಿರಿ",
    btnCollapseAll: "ಎಲ್ಲಾ ಮುಚ್ಚಿ",
    day: "ದಿನ",
    date: "ದಿನಾಂಕ",
    given: "ಕೊಟ್ಟಿದ್ದು",
    spent: "ಖರ್ಚು",
    balance: "ಉಳಿಕೆ",
    remainingLabel: "ಉಳಿದಿದ್ದು",
    reportedBill: "ಸಂದೇಶದ ಬಿಲ್",
    calculatedTotal: "ಲೆಕ್ಕದ ಮೊತ್ತ",
    mismatch: "ವ್ಯತ್ಯಾಸ: ₹{0}",
    matched: "ತಾಳೆಯಾಗಿದೆ ✓",
    items: "ವಸ್ತುಗಳು",
    noItems: "ಈ ದಿನಕ್ಕೆ ವಸ್ತುಗಳಿಲ್ಲ. ಕೆಳಗಿನ 'ವಸ್ತು ಸೇರಿಸಿ' ಒತ್ತಿ.",
    remark: "ಟಿಪ್ಪಣಿ",
    semanticGiven: "ಕೊಟ್ಟಿದ್ದು",
    semanticSpent: "ಖರ್ಚು/ಬಿಲ್",
    semanticRemaining: "ಉಳಿದಿದ್ದು",
    semanticItem: "ವಸ್ತು",

    // Table Headers
    thSNo: "ಕ್ರ.ಸಂ",
    thQty: "ಪ್ರಮಾಣ",
    thUnit: "ಘಟಕ",
    thItem: "ತರಕಾರಿ / ವಸ್ತು",
    thPrice: "ಒಟ್ಟು ಬೆಲೆ (₹)",
    thUnitPrice: "ದರ / ಘಟಕ",
    thConfidence: "ಸ್ಥಿತಿ",
    thActions: "ಕ್ರಿಯೆಗಳು",
    thSheet: "ಎಕ್ಸೆಲ್ ಹಾಳೆ",

    // Edit Actions
    btnEdit: "ಬದಲಿಸಿ",
    btnDelete: "ಅಳಿಸಿ",
    btnMoveUp: "ಮೇಲೆ ಸರಿಸಿ",
    btnMoveDown: "ಕೆಳಗೆ ಸರಿಸಿ",
    btnAddRow: "ವಸ್ತು ಸೇರಿಸಿ",
    btnEditDay: "ದಿನ ಬದಲಿಸಿ",
    btnDeleteDay: "ದಿನ ಅಳಿಸಿ",
    btnSyncBill: "ಬಿಲ್ ಸರಿಹೊಂದಿಸಿ",
    btnSave: "ಬದಲಾವಣೆ ಉಳಿಸಿ",
    btnCancel: "ರದ್ದು",
    btnConfirm: "ಸರಿ ಇದೆ",
    btnFix: "ಸರಿಪಡಿಸಿ",
    btnSkip: "ಬಿಟ್ಟುಬಿಡಿ",
    btnSkipAll: "ಎಲ್ಲಾ ಬಿಟ್ಟುಬಿಡಿ",
    btnClose: "ಮುಚ್ಚಿ",

    // Edit Modals
    editModalTitle: "ವಸ್ತು ಬದಲಾಯಿಸಿ",
    addModalTitle: "ಹೊಸ ವಸ್ತು ಸೇರಿಸಿ",
    editName: "ವಸ್ತುವಿನ ಹೆಸರು (ಕನ್ನಡ)",
    editEnName: "ಇಂಗ್ಲಿಷ್ ಹೆಸರು",
    editQty: "ಪ್ರಮಾಣ",
    editUnit: "ಘಟಕ",
    editPrice: "ಒಟ್ಟು ಬೆಲೆ (₹)",
    editSheet: "ಎಕ್ಸೆಲ್ ಹಾಳೆ (Sheet)",
    editDaySelect: "ದಿನ",

    editDayModalTitle: "ದಿನದ ವಿವರ ಬದಲಿಸಿ",
    addDayModalTitle: "ಹೊಸ ದಿನ ಸೇರಿಸಿ",
    editDayName: "ದಿನದ ಹೆಸರು (ಉದಾ: ಸೋಮವಾರ)",
    editDayDate: "ದಿನ (DD, ಖಾಲಿ = None)",
    editMonthLabel: "ತಿಂಗಳು (Month)",
    editYearLabel: "ವರ್ಷ (Year)",
    defaultMYLabel: "ಡೀಫಾಲ್ಟ್ ತಿಂಗಳು & ವರ್ಷ (ಸಿಸ್ಟಮ್ ಪ್ರಕಾರ):",
    editDayGiven: "ಕೊಟ್ಟ ಹಣ (₹)",
    editDayReported: "ವರದಿ ಮಾಡಿದ ಬಿಲ್ ಮೊತ್ತ (₹)",
    editDayReportedRemaining: "ವರದಿ ಉಳಿದ ಹಣ (₹, ಐಚ್ಛಿಕ)",
    editDayRemark: "ಟಿಪ್ಪಣಿ",
    editDaySheet: "ದಿನದ ಡೀಫಾಲ್ಟ್ ಎಕ್ಸೆಲ್ ಹಾಳೆ",

    // Verification Modal
    verifyTitle: "ಅನಿಶ್ಚಿತ ವಸ್ತುಗಳನ್ನು ಪರಿಶೀಲಿಸಿ",
    verifyDesc: "ಕೆಲವು ಸಾಲುಗಳಲ್ಲಿ ಪ್ರಮಾಣ, ಘಟಕ, ಹೆಸರು ಅಥವಾ ಬಿಲ್ ಅನಿಶ್ಚಿತವಾಗಿದೆ. ದಯವಿಟ್ಟು ದೃಢೀಕರಿಸಿ, ಸರಿಪಡಿಸಿ ಅಥವಾ ಬಿಟ್ಟುಬಿಡಿ:",
    verifyOriginal: "ಮೂಲ ಪಠ್ಯ",
    verifyReason: "ಕಾರಣ",
    verifyParsed: "ವಿಶ್ಲೇಷಿಸಿದಂತೆ",
    verifyItemNum: "ವಸ್ತು {0} / {1}",
    verifyAllDone: "ಎಲ್ಲಾ ಅನಿಶ್ಚಿತ ವಸ್ತುಗಳನ್ನು ಪರಿಶೀಲಿಸಲಾಗಿದೆ!",
    verifySkipSuccess: "ವಸ್ತುವನ್ನು ಬಿಟ್ಟುಬಿಡಲಾಗಿದೆ.",
    verifyConfirmed: "ವಸ್ತುವನ್ನು ದೃಢೀಕರಿಸಲಾಗಿದೆ!",

    // Confidence Labels
    confVerified: "ದೃಢಪಟ್ಟಿದೆ",
    confNeedsCheck: "ಪರಿಶೀಲಿಸಿ",
    confLow: "ಕಡಿಮೆ ವಿಶ್ವಾಸ",

    // Summary Tab
    summaryTitle: "ಸಾರಾಂಶ & ಲೆಕ್ಕ",
    totalGiven: "ಒಟ್ಟು ಕೊಟ್ಟ ಹಣ",
    totalSpent: "ಒಟ್ಟು ವಸ್ತುಗಳ ಖರ್ಚು",
    totalBalance: "ಒಟ್ಟು ಉಳಿದ ಹಣ",
    totalDays: "ಲೆಕ್ಕದ ದಿನಗಳು",
    totalItems: "ಒಟ್ಟು ವಸ್ತುಗಳು",
    uniqueVegetables: "ವಿಶಿಷ್ಟ ತರಕಾರಿಗಳು",
    avgDailySpend: "ಸರಾಸರಿ ದೈನಿಕ ಖರ್ಚು",
    overspentDays: "ಅಧಿಕ ಖರ್ಚು ದಿನಗಳು",
    dayWiseSummary: "ದಿನವಾರು ಸಾರಾಂಶ & ತಾಳೆ ವಿವರ",
    colCheck: "ತಾಳೆ ಪರಿಶೀಲನೆ",
    colItemsCount: "ವಸ್ತುಗಳು",
    surplus: "ಉಳಿತಾಯ",
    deficit: "ಕೊರತೆ",

    // Stock Tab
    stockTitle: "ದಾಸ್ತಾನು & ಬಳಕೆ ಟ್ರ್ಯಾಕರ್",
    btnAddStock: "ದಾಸ್ತಾನು ವಸ್ತು ಸೇರಿಸಿ",
    editStockModalTitle: "ದಾಸ್ತಾನು ವಸ್ತು ಬದಲಾಯಿಸಿ",
    addStockModalTitle: "ಹೊಸ ದಾಸ್ತಾನು ವಸ್ತು ಸೇರಿಸಿ",
    stockDateLabel: "ದಿನ (DD, ಖಾಲಿ ಬಿಟ್ಟರೆ None)",
    stockAvgRateLabel: "ಸರಾಸರಿ ಘಟಕ ಬೆಲೆ (₹)",
    stockDeleteConfirm: "ಈ ದಾಸ್ತಾನು ನಮೂದನ್ನು ಅಳಿಸುವುದೇ?",
    dateNone: "None",
    filterAllDates: "ಎಲ್ಲಾ ದಿನಾಂಕಗಳು",
    colDate: "ದಿನಾಂಕ",
    colVegetable: "ತರಕಾರಿ",
    colTotalBought: "ಒಟ್ಟು ಖರೀದಿ",
    colConsumedToday: "ಇಂದು ಬಳಸಿದ್ದು",
    colRemaining: "ಉಳಿದ ದಾಸ್ತಾನು",
    colMinStock: "ಕನಿಷ್ಠ ಅಗತ್ಯ",
    colNeedToBuy: "ಎಷ್ಟು ಕೊಳ್ಳಬೇಕು?",
    colUnitRate: "ಸರಾಸರಿ ದರ",
    colEstCost: "ಖರೀದಿ ವೆಚ್ಚ (₹)",
    colStockStatus: "ಸ್ಥಿತಿ",
    stockNote: "ಯಾವುದೇ ವಿವರವನ್ನು ಬದಲಿಸಿ, ಹೊಸದನ್ನು ಸೇರಿಸಿ ಅಥವಾ ಅಳಿಸಿ. ದಿನಾಂಕ ನೀಡಿದ್ದರೆ ದಿನಾಂಕದ ಪ್ರಕಾರ ಪ್ರತ್ಯೇಕಿಸಲಾಗುತ್ತದೆ (ಇಲ್ಲದಿದ್ದರೆ None).",
    totalRestock: "ಒಟ್ಟು ಅಂದಾಜು ಮರು-ಖರೀದಿ ವೆಚ್ಚ",
    filterAll: "ಎಲ್ಲವೂ",
    filterNeed: "ಕೊಳ್ಳಬೇಕಾದ್ದು",
    filterOk: "ಸಾಕಷ್ಟು ಸ್ಟಾಕ್",
    statusOut: "ಖಾಲಿಯಾಗಿದೆ",
    statusLow: "ಕೊಳ್ಳಬೇಕು",
    statusOk: "ಸಾಕಷ್ಟು ಇದೆ",
    varietiesLabel: "ನಮೂದುಗಳು",
    unitsLabel: "ಘಟಕಗಳು",

    // Analysis Tab
    analysisTitle: "ವಸ್ತು ವಿಶ್ಲೇಷಣೆ & ಚಾರ್ಟ್‌ಗಳು",
    chartDailySpend: "ದಿನವಾರ ಖರ್ಚು ಮತ್ತು ಕೊಟ್ಟ ಹಣ",
    chartItemBreakdown: "ಪ್ರಮುಖ ತರಕಾರಿಗಳ ವೆಚ್ಚ ಪಾಲು",
    colTimesBought: "ಖರೀದಿಸಿದ ಬಾರಿ",
    colBudgetShare: "% ಖರ್ಚು ಪಾಲು",
    timesLabel: "ಬಾರಿ",

    // Export & Sheet Customization Tab
    exportTitle: "ರಫ್ತು & ಎಕ್ಸೆಲ್ ಹಾಳೆ ವಿನ್ಯಾಸ",
    exportExcel: "Excel (.xlsx) ರಫ್ತು",
    exportExcelDesc: "ನಿಮ್ಮ ಆಯ್ಕೆಯಂತೆ ಕಸ್ಟಮ್ ಎಕ್ಸೆಲ್ ಹಾಳೆಗಳು",
    exportPDF: "PDF ವರದಿ",
    exportPDFDesc: "ಮುದ್ರಣಕ್ಕೆ ಸಿದ್ಧವಾದ ಪಟ್ಟಿ ವರದಿ",
    exportTxt: "Text (.txt) ವರದಿ",
    exportTxtDesc: "ವಾಟ್ಸಾಪ್ ಹಂಚಿಕೆಗೆ ಸುಲಭ ಪಠ್ಯ ರೂಪ",
    exportDesc: "ರಫ್ತು ಮಾಡುವ ಮೊದಲು ಎಕ್ಸೆಲ್ ಹಾಳೆಗಳ ಹೆಸರು, ಕ್ರಮ ಮತ್ತು ವಿಷಯಗಳನ್ನು ಬದಲಾಯಿಸಬಹುದು:",
    sheetConfigTitle: "ಎಕ್ಸೆಲ್ ಹಾಳೆಗಳ ಕಸ್ಟಮೈಸೇಶನ್",
    sheetConfigHint: "ಹಾಳೆಗಳ ಹೆಸರನ್ನು ಬದಲಿಸಿ, ಸಕ್ರಿಯ/ನಿಷ್ಕ್ರಿಯಗೊಳಿಸಿ, ಕ್ರಮ ಬದಲಿಸಿ ಅಥವಾ ಹೊಸ ಕಸ್ಟಮ್ ಹಾಳೆ ಸೇರಿಸಿ.",
    sheetTypeDaily: "ದೈನಿಕ ಖರೀದಿ ವಿವರಗಳು",
    sheetTypeSummary: "ದಿನವಾರ ಸಾರಾಂಶ & ತಾಳೆ",
    sheetTypeStock: "ದಾಸ್ತಾನು ಮತ್ತು ಬಳಕೆ",
    sheetTypeAnalysis: "ವಸ್ತು ವಿಶ್ಲೇಷಣೆ",
    sheetNameLabel: "ಎಕ್ಸೆಲ್ ಹಾಳೆ ಹೆಸರು",
    sheetIncludeLabel: "ಸೇರಿಸಿ",
    btnAddCustomSheet: "ಹೊಸ ಕಸ್ಟಮ್ ಹಾಳೆ ಸೇರಿಸಿ",
    customSheetsTitle: "ವಸ್ತುಗಳಿಗೆ ನಿಯೋಜಿಸಿದ ಕಸ್ಟಮ್ ಹಾಳೆಗಳು",
    noCustomSheets: "ಯಾವುದೇ ಕಸ್ಟಮ್ ಹಾಳೆಗಳಿಲ್ಲ. ದೈನಿಕ ವಿವರದಲ್ಲಿ ವಸ್ತುಗಳಿಗೆ ಬೇರೆ ಹಾಳೆ ಆಯ್ಕೆ ಮಾಡಿ.",
    exportSuccessExcel: "Excel ಫೈಲ್ ಯಶಸ್ವಿಯಾಗಿ ಡೌನ್‌ಲೋಡ್ ಆಗಿದೆ!",
    exportSuccessPDF: "PDF ವರದಿ ಯಶಸ್ವಿಯಾಗಿ ಡೌನ್‌ಲೋಡ್ ಆಗಿದೆ!",
    exportSuccessTxt: "Text ವರದಿ ಯಶಸ್ವಿಯಾಗಿ ಡೌನ್‌ಲೋಡ್ ಆಗಿದೆ!",
    exportFailed: "ರಫ್ತು ವಿಫಲವಾಗಿದೆ: {0}",

    // Q&A Assistant
    assistantTitle: "ಕನ್ನಡ / ಇಂಗ್ಲಿಷ್ ಬಜೆಟ್ ಸಹಾಯಕ",
    assistantSub: "ನೀವು ಕೇಳಿದ ಭಾಷೆಯಲ್ಲಿಯೇ (ಕನ್ನಡ ಅಥವಾ ಇಂಗ್ಲಿಷ್) ಉತ್ತರಿಸುತ್ತದೆ",
    assistantPlaceholder: "ನಿಮ್ಮ ಪ್ರಶ್ನೆ ಟೈಪ್ ಮಾಡಿ (ಉದಾ: ಟೊಮ್ಯಾಟೊ ಒಟ್ಟು ಎಷ್ಟು?, ಉಳಿಕೆ ಎಷ್ಟು?)...",
    assistantPrompt: "ತ್ವರಿತ ಪ್ರಶ್ನೆ ಒತ್ತಿ ಅಥವಾ ಕೆಳಗೆ ಟೈಪ್ ಮಾಡಿ:",
    btnAsk: "ಕೇಳಿ",
    chipTotal: "ಒಟ್ಟು ಖರ್ಚು & ಉಳಿಕೆ?",
    chipTopVeg: "ಹೆಚ್ಚು ಖರ್ಚಾದ ತರಕಾರಿ?",
    chipBrinjal: "ಬದನೆಕಾಯಿ ವಿವರ?",
    chipChilli: "ಮೆಣಸಿನಕಾಯಿ ವಿವರ?",
    chipMaxDay: "ಗರಿಷ್ಠ ಖರ್ಚಿನ ದಿನ?",
    chipStock: "ದಾಸ್ತಾನು & ಕೊಳ್ಳಬೇಕಾದ್ದು?",

    // Units
    unitBag: "ಬ್ಯಾಗ್",
    unitKg: "ಕೆಜಿ",
    unitBunch: "ಕಟ್ಟು",
    unitGram: "ಗ್ರಾಂ",
    unitPiece: "ಪೀಸ್",
    unitLitre: "ಲೀಟರ್",

    // Misc
    noData: "ದಯವಿಟ್ಟು ಮೊದಲು ಸಂದೇಶವನ್ನು ನಮೂದಿಸಿ ವಿಶ್ಲೇಷಿಸಿ.",
    confirm: "ದೃಢೀಕರಿಸಿ",
    cancel: "ರದ್ದು",
    close: "ಮುಚ್ಚಿ",
    yes: "ಹೌದು",
    no: "ಇಲ್ಲ",
    total: "ಒಟ್ಟು",
    grandTotal: "ಮಹಾ ಒಟ್ಟು",
    currency: "₹",
    deleteConfirm: "ಈ ವಸ್ತುವನ್ನು ಅಳಿಸಲು ನೀವು ಖಚಿತವಾಗಿದ್ದೀರಾ?",
    deleteDayConfirm: "ಈ ಇಡೀ ದಿನ ಮತ್ತು ಅದರ ಎಲ್ಲಾ ವಸ್ತುಗಳನ್ನು ಅಳಿಸುವುದೇ?",
    clearedMsg: "ಎಲ್ಲಾ ವಿವರಗಳನ್ನು ತೆರವುಗೊಳಿಸಲಾಗಿದೆ."
  }
};

let currentLang = (typeof localStorage !== 'undefined' && localStorage.getItem('vegbudget_lang')) || 'kn';

function t(key, ...args) {
  let str = (TRANSLATIONS[currentLang] && TRANSLATIONS[currentLang][key])
    || (TRANSLATIONS['en'] && TRANSLATIONS['en'][key])
    || key;
  args.forEach((arg, i) => {
    str = str.replace(new RegExp(`\\{${i}\\}`, 'g'), arg);
  });
  return str;
}

function setLang(lang) {
  currentLang = lang === 'en' ? 'en' : 'kn';
  if (typeof localStorage !== 'undefined') {
    localStorage.setItem('vegbudget_lang', currentLang);
  }
  applyTranslations();
}

function toggleLang() {
  setLang(currentLang === 'en' ? 'kn' : 'en');
}

function getLang() {
  return currentLang;
}

function applyTranslations() {
  if (typeof document === 'undefined') return;
  document.documentElement.lang = currentLang;
  document.querySelectorAll('[data-t]').forEach(el => {
    const key = el.getAttribute('data-t');
    if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
      el.placeholder = t(key);
    } else {
      el.textContent = t(key);
    }
  });
  document.querySelectorAll('[data-t-title]').forEach(el => {
    el.title = t(el.getAttribute('data-t-title'));
  });
  document.dispatchEvent(new CustomEvent('langChanged', { detail: { lang: currentLang } }));
}
