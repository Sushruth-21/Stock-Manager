# VegBudget Manager (ತರಕಾರಿ ಬಜೆಟ್ ಮ್ಯಾನೇಜರ್)

A bilingual (**Kannada & English**) vegetarian item budget, billing reconciliation, stock & consumption tracking, and export desktop/web application built with HTML/CSS/JavaScript and packaged for Windows with Electron.

---

## Key Features

### 1. Bilingual Interface (`English` <-> `ಕನ್ನಡ`)
- Toggle between **Kannada** and **English** at any time from the header (`i18n.js`).
- Translates all UI tabs, headers, tables, modals, day names, vegetable names, and measurement units (`Bag` / `ಬ್ಯಾಗ್`, `Kg` / `ಕೆಜಿ`, `Bunch` / `ಕಟ್ಟು`, `Gram` / `ಗ್ರಾಂ`, `Piece` / `ಪೀಸ್`, `Litre` / `ಲೀಟರ್`).

### 2. Multi-Language Smart Purchase Parser (`parser.js`)
- Automatically detects **Kannada**, **English**, **Kanglish** (Kannada written in English script, e.g. `kottiddu`, `ulididdu`, `kharchu`, `badanekayi`), and **Mixed** text.
- Identifies semantic roles:
  - **Given / Advance**: `ಕೊಟ್ಟಿದ್ದು`, `ಕೂಟಿದ`, `ಮುಂಗಡ`, `kottiddu`, `given`, `advance`
  - **Spent / Reported Bill**: `Rs`, `ರೂ`, `Total`, `Spent`, `ಒಟ್ಟು`, `ಖರ್ಚು`, `kharchu`, `ottu`
  - **Remaining / Balance**: `ಉಳಿದಿದ್ದು`, `ಉಳಿಕೆ`, `ಬಾಕಿ`, `ulididdu`, `ulike`, `baaki`, `remaining`, `balance`
  - **Items**: quantity, unit, vegetable name, and price — including glued numbers (`18ಕೋತಂಬರಿ`), attached units (`3 ಕೆಜಿಮೆಣಸಿನಕಾಯಿ240`), Indian thousands dot notation (`3.090` -> `3090`, `5.200` -> `5200`), and common unit/spelling variations.
- **Smart Date Handling (`DD-MM-YYYY`)**:
  - Defaults **Month** and **Year** to the current system date when only a day number is written (e.g., `ದಿನಾಂಕ 10` -> `10-11-2026`).
  - Default Month and Year are editable directly on the Input tab.
  - Preserves full dates if written in the message, and shows `None` when no date is entered.

### 3. Interactive Verification Queue & Cross-Verification
- Cross-checks item totals against reported bills and balances for every day.
- Flags uncertain items (typos normalized, assumed quantity, unrecognized item names) or bill mismatches (`confidence < 80%`) in a **Verify Uncertain Items** modal with **Confirm OK**, **Fix / Edit**, **Skip**, and **Skip All** options.

### 4. Budget Carryover & Clean Step-by-Step Interface (`app.js`)
- **Beginner-Friendly Numbered Sections**: Organized cleanly into 7 focused tabs (`1. Input`, `2. Daily Details`, `3. Budget & Carryover`, `4. Calendar & Saved`, `5. Stock Tracker`, `6. Item Analysis`, `7. Export`) with advanced Excel column selectors kept optional so daily screens remain uncluttered.
- **Daily Carryover Columns**: Toggle **Carry remaining budget to next day** ON/OFF to view `Prev. Carryover`, `Total Available`, `Day Net`, and `Final / Carried Out` across Daily Details, Budget Summary, and Excel/PDF/TXT exports.
- **Daily Details Editor**: Add new days, sort chronologically by date, edit day details (Day Name, Day/Month/Year, Given, Reported Bill, Remaining, Remark, Default Sheet), delete days, move days up/down, 1-click **Match Bill**, and add/edit/delete/reorder individual items or move them between days.
- **Stock & Consumption Tracker**:
  - Groups stock entries by entered **Date** (or `None` when omitted), with a **Date Filter** and **Status Filter** (`All`, `Need to Buy`, `Well Stocked`).
  - Fully editable: add new stock rows manually, click any Date badge or Edit button to change Day/Month/Year/details, edit `Total Bought`, `Consumed Today`, `Min Stock Level`, and `Avg Unit Rate` inline to recalculate `Remaining Stock`, `Need to Buy`, and `Restock Cost`, or delete rows.
- Every edit triggers live recalculation across Summary, Carryover, Charts, Stock, and Item Analysis.

### 5. Local Folder Save & Backup, Calendar Inspector & Overall Calculations
- **Automatic Local `save/` Folder**: In the desktop app, all calendar saves, overall summaries, and rolling backups (`vegbudget_all_data.json`, `records/`, `overall/`, `backups/backup_latest.json`) are stored automatically in a `save/` folder next to the app/project files by default — and you can change the folder anytime from the **4. Calendar & Saved** tab (plus `localStorage` & `.json` export/import fallback).
- **Save Through Calendar & Date Inspector**: Save any analysed day/session to a **Calendar Date**; click any date on the interactive calendar grid to immediately inspect its previous **Transactions**, **Stocks**, **Expenditure**, and **Carryover**, or open it in the full editor.
- **Overall Calculated Summary (Day / Week / Month with Select / Deselect)**: Check or uncheck any Daily, Weekly (`Mon–Sun`), or Monthly rows to compute combined items, stocks, and carryover budgets on the fly, save them as **Saved Overall Summaries**, or export to Excel.
- **Edit, Rename, Re-date & Delete**: Open any saved record into the editor, update it in place, rename or move it to another calendar date, or delete it. Also supports **Backup File (`.json`)** and **Open File (`.json`)** for portable disk backups.

### 6. Customizable Exports & Smart Q&A
- **Excel (`.xlsx`)**: Customize sheet tab names, toggle inclusion, reorder sheets, and create custom sheets; items/days assigned to custom sheets export into their own tabs.
- **PDF & Text (`.txt`)**: Generate printable PDF reports and WhatsApp-ready text summaries.
- **Smart Budget Assistant**: Ask questions in Kannada or English (e.g., total spent, balance, highest spend day/item, specific vegetables, restock needs).

---

## How to Run

### Option 1: Standalone Windows App (Recommended)
Run `dist/VegBudget-Manager.exe` directly on any Windows x64 computer — no Node.js installation required.

*(Note: CDN assets such as SheetJS, jsPDF, Chart.js, Font Awesome, and Noto Sans Kannada load over the internet.)*

### Option 2: Browser
Open `index.html` directly in any modern web browser.

### Option 3: Development & Building the `.exe`
Requires [Node.js](https://nodejs.org/):

```bash
npm install
npm start       # Launch Electron desktop window
npm run build   # Build portable Windows executable into dist/VegBudget-Manager.exe
```

---

## Project Structure

- `index.html` — Application layout, tabs, and edit/verification modals
- `styles.css` — Responsive UI styling
- `i18n.js` — English & Kannada translation dictionary (`en` / `kn`)
- `parser.js` — Multi-language parser, date formatting, confidence scoring, and aggregations
- `app.js` — UI state, GUI CRUD editors, verification queue, charts, Q&A assistant, and Excel/PDF/TXT exports
- `main.js` — Electron main process & local `save/` folder IPC
- `preload.js` — Secure `contextBridge` API for disk storage & folder picker
- `package.json` — Project metadata and Electron scripts
- `electron-builder.json` — Windows portable `.exe` build configuration
- `dist/VegBudget-Manager.exe` — Packaged Windows executable

