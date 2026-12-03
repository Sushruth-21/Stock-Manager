/**
 * app.js — Main Application Controller
 * Bilingual UI, GUI Editing, Verification Queue, Stock Tracker, Q&A & Custom Exports
 */

// ==================== GLOBAL STATE ====================
let parsedData = {
  days: [],
  unparsedLines: [],
  detectedLanguage: 'kn',
  totals: { given: 0, spent: 0, balance: 0, itemsCount: 0, mismatchDays: 0 },
  itemSummary: {},
  stockData: {}
};

// Configurable Excel Sheet Definitions
let sheetConfig = [
  { id: 'daily', type: 'daily', name: 'Daily_Details', enabled: true },
  { id: 'summary', type: 'summary', name: 'Daily_Summary', enabled: true },
  { id: 'stock', type: 'stock', name: 'Stock_Tracker', enabled: true },
  { id: 'analysis', type: 'analysis', name: 'Item_Analysis', enabled: true }
];
let customSheets = ['Extra_Items'];

const SAVED_STORAGE_KEY = 'vegbudget_saved_records_v1';
const OVERALL_STORAGE_KEY = 'vegbudget_overall_saves_v1';
const CARRYOVER_PREF_KEY = 'vegbudget_carryover_enabled';

let dailyChartInstance = null;
let itemChartInstance = null;
let currentStockFilter = 'all';
let currentStockDateFilter = 'all';
let deletedStockKeys = new Set();
let carryoverEnabled = (typeof localStorage !== 'undefined' && localStorage.getItem(CARRYOVER_PREF_KEY) !== 'false');
let showAdvancedDailyCols = false;

// Saved Records, Overall Summaries & Calendar State
let savedRecords = [];
let overallSaves = [];
let activeSavedId = null;
let calViewYear = new Date().getFullYear();
let calViewMonth = new Date().getMonth() + 1;
let calSelectedDateISO = '';
let calFilterDateISO = '';
let calInspectorSubTab = 'transactions';
let activeHistoryView = 'daily';
let selectedDailyIds = new Set();
let selectedWeekKeys = new Set();
let selectedMonthKeys = new Set();
let overallPreviewSubTab = 'items';
let localStorageInfo = { isDesktop: false, currentDir: '', defaultDir: '', isCustom: false };

// Verification queue state
let verifyQueue = [];
let verifyIndex = 0;
let verifyReturnAfterEdit = false;

// ==================== INITIALIZATION ====================
document.addEventListener('DOMContentLoaded', () => {
  applyTranslations();
  initDefaultMonthYear();
  loadSavedRecordsFromStorage();
  initCalendarDefaults();
  updateTodayDate();
  populateVegPresetList();

  const coEl = document.getElementById('carryoverToggle');
  if (coEl) coEl.checked = carryoverEnabled;

  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  const assistInput = document.getElementById('assistantInput');
  if (assistInput) {
    assistInput.addEventListener('keypress', e => {
      if (e.key === 'Enter') handleAssistantQuery();
    });
  }

  document.addEventListener('langChanged', () => {
    updateTodayDate();
    renderAllViews();
  });

  // Start with empty input box and render initial views (including Calendar & Stock Tracker)
  renderAllViews();
  initLocalDiskStore();
});

function initDefaultMonthYear() {
  const sys = getSystemMonthYear();
  const mEl = document.getElementById('defaultMonthSelect');
  const yEl = document.getElementById('defaultYearInput');
  if (mEl) mEl.value = String(sys.month);
  if (yEl) yEl.value = String(sys.year);
}

function getDefaultMonthYear() {
  const sys = getSystemMonthYear();
  const mEl = document.getElementById('defaultMonthSelect');
  const yEl = document.getElementById('defaultYearInput');
  return {
    month: mEl ? (parseInt(mEl.value, 10) || sys.month) : sys.month,
    year: yEl ? (parseInt(yEl.value, 10) || sys.year) : sys.year
  };
}

function onDefaultMYChange() {
  if (!parsedData.days || parsedData.days.length === 0) return;
  const { month, year } = getDefaultMonthYear();
  parsedData.days.forEach(d => {
    if (d.date && !d.dateExplicitMY) {
      const parts = parseDateParts(d.date, month, year);
      d.date = buildDateString(parts.day, month, year);
    }
  });
  recalculateAndRender();
}

function updateTodayDate() {
  const el = document.getElementById('todayDate');
  if (!el) return;
  const d = new Date();
  const locale = getLang() === 'kn' ? 'kn-IN' : 'en-IN';
  el.textContent = d.toLocaleDateString(locale, { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' });
}

function populateVegPresetList() {
  const dl = document.getElementById('vegPresetList');
  if (!dl) return;
  const seen = new Set();
  const options = [];
  Object.values(CANONICAL_VEG).forEach(v => {
    if (!seen.has(v.canonical)) {
      seen.add(v.canonical);
      options.push(`<option value="${v.canonical}">${v.canonical} (${v.en})</option>`);
    }
  });
  dl.innerHTML = options.join('');
}

function switchTab(tabName) {
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === tabName));
  document.querySelectorAll('.tab-panel').forEach(p => p.classList.toggle('active', p.id === `panel-${tabName}`));
}

function showToast(msg, type = 's') {
  const box = document.getElementById('toastBox');
  if (!box) return;
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  const icon = type === 's' ? 'check-circle' : (type === 'e' ? 'triangle-exclamation' : 'circle-info');
  toast.innerHTML = `<i class="fas fa-${icon}"></i> <span>${escapeHtml(msg)}</span>`;
  box.appendChild(toast);
  setTimeout(() => {
    toast.style.animation = 'toastIn 0.3s ease reverse forwards';
    setTimeout(() => toast.remove(), 300);
  }, 3200);
}

function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ==================== PARSE & RECALCULATE ====================
function parseAndDisplay(promptVerification = true) {
  const text = document.getElementById('messageInput').value.trim();
  if (!text) {
    showToast(t('noInput'), 'e');
    return;
  }

  const { month, year } = getDefaultMonthYear();
  const res = parseKannadaMessage(text, { defaultMonth: month, defaultYear: year });
  if (res.days.length === 0) {
    showToast(t('parseError'), 'e');
    return;
  }

  parsedData.days = res.days;
  parsedData.unparsedLines = res.unparsedLines;
  parsedData.detectedLanguage = res.detectedLanguage;
  deletedStockKeys = new Set();

  recalculateAndRender();

  showToast(
    t('parseSuccess', parsedData.days.length, parsedData.totals.itemsCount, parsedData.totals.spent.toLocaleString('en-IN')),
    's'
  );

  if (promptVerification) {
    const queue = buildVerificationQueue();
    if (queue.length > 0) {
      openVerifyModal();
    }
  }
}

function getSessionInitialCarryover(days = parsedData.days) {
  return getInitialCarryoverFromHistory(savedRecords, days, activeSavedId, carryoverEnabled);
}

function recalculateAndRender() {
  const agg = calculateAggregations(parsedData.days, parsedData.stockData, deletedStockKeys);
  const initialOpening = getSessionInitialCarryover(parsedData.days);
  calculateCarryoverSeries(parsedData.days, carryoverEnabled, initialOpening);
  parsedData.totals = agg.totals;
  parsedData.itemSummary = agg.itemSummary;
  parsedData.stockData = agg.stockData;
  renderAllViews();
}

function renderAllViews() {
  renderActiveRecordBanner();
  renderCalendarTab();

  if (!parsedData.days || parsedData.days.length === 0) {
    document.getElementById('parseStatusCard').style.display = 'none';
    document.getElementById('kannadaAssistantCard').style.display = 'none';
    document.getElementById('noResults').style.display = 'block';
    document.getElementById('resultsToolbar').style.display = 'none';
    document.getElementById('resultsContainer').innerHTML = '';
    document.getElementById('noSummary').style.display = 'block';
    document.getElementById('summaryContainer').style.display = 'none';
    document.getElementById('noAnalysis').style.display = 'block';
    document.getElementById('analysisContainer').style.display = 'none';
    renderStockTab();
    renderSheetConfig();
    return;
  }

  renderParseStatus();
  renderDailyResults();
  renderSummaryTab();
  renderStockTab();
  renderAnalysisTab();
  renderSheetConfig();
  document.getElementById('kannadaAssistantCard').style.display = 'block';
}

function renderParseStatus() {
  const statusCard = document.getElementById('parseStatusCard');
  const statusEl = document.getElementById('parseStatus');
  statusCard.style.display = 'block';

  const langMap = {
    kn: t('detectedLangKn'),
    en: t('detectedLangEn'),
    kanglish: t('detectedLangKanglish'),
    mixed: t('detectedLangMixed')
  };
  const langLabel = langMap[parsedData.detectedLanguage] || t('detectedLangKn');
  const balText = parsedData.totals.balance >= 0
    ? t('savingsLabel', parsedData.totals.balance.toLocaleString('en-IN'))
    : t('overspentLabel', Math.abs(parsedData.totals.balance).toLocaleString('en-IN'));

  const queue = buildVerificationQueue();
  const verifyBtnHtml = queue.length > 0
    ? `<button class="btn btn-warning-soft btn-sm" onclick="openVerifyModal()">
         <i class="fas fa-circle-question"></i> ${t('verifyBannerBtn', queue.length)}
       </button>`
    : `<span class="status-pill match"><i class="fas fa-check-double"></i> ${t('allVerifiedBadge')}</span>`;

  const mismatchNote = parsedData.totals.mismatchDays > 0
    ? `<div style="margin-top:0.4rem;"><span class="status-pill diff"><i class="fas fa-triangle-exclamation"></i> ${t('mismatchBannerWarning', parsedData.totals.mismatchDays)}</span></div>`
    : '';

  statusEl.innerHTML = `
    <div style="display:flex; align-items:flex-start; justify-content:space-between; gap:1rem; flex-wrap:wrap;">
      <div style="display:flex; align-items:flex-start; gap:0.9rem; flex:1;">
        <div style="font-size:1.85rem; color:var(--primary);"><i class="fas fa-circle-check"></i></div>
        <div>
          <h3 style="margin-bottom:0.3rem; font-size:1.02rem; flex-wrap:wrap;">
            <span class="tag-badge" style="background:#e8f5e9; color:#1b7a3d;">${t('detectedBadge', langLabel)}</span>
            ${verifyBtnHtml}
          </h3>
          <p class="sub-text" style="line-height:1.5;">
            ${t('parseSummaryLine',
              parsedData.days.length,
              parsedData.totals.itemsCount,
              parsedData.totals.given.toLocaleString('en-IN'),
              parsedData.totals.spent.toLocaleString('en-IN'),
              balText
            )}
          </p>
          ${mismatchNote}
          <div class="quick-next-bar">
            <button class="btn btn-sm btn-primary" onclick="switchTab('results')">
              <i class="fas fa-table-list"></i> ${t('quickNextDaily')}
            </button>
            <button class="btn btn-sm btn-outline" onclick="switchTab('summary')">
              <i class="fas fa-chart-pie"></i> ${t('quickNextBudget')}
            </button>
            <button class="btn btn-sm btn-outline" onclick="goToSaveCalendar()">
              <i class="fas fa-floppy-disk"></i> ${t('quickNextSave')}
            </button>
          </div>
        </div>
      </div>
    </div>
  `;
}

function sortParsedDaysByDate() {
  if (!parsedData.days || parsedData.days.length < 2) return;
  parsedData.days = sortDaysByDate(parsedData.days);
  recalculateAndRender();
}

function toggleAdvancedDailyCols() {
  showAdvancedDailyCols = !showAdvancedDailyCols;
  const btn = document.getElementById('toggleAdvancedColsBtn');
  if (btn) btn.classList.toggle('active', showAdvancedDailyCols);
  renderDailyResults();
}

// ==================== DAILY DETAILS & GUI EDITOR ====================
function getAvailableSheets() {
  const dailySheetName = sheetConfig.find(s => s.type === 'daily')?.name || 'Daily_Details';
  const set = new Set([dailySheetName, ...customSheets]);
  parsedData.days.forEach(d => {
    if (d.defaultSheet) set.add(d.defaultSheet);
    d.items.forEach(it => { if (it.sheetName) set.add(it.sheetName); });
  });
  return Array.from(set);
}

function renderDailyResults() {
  const lang = getLang();
  document.getElementById('noResults').style.display = 'none';
  document.getElementById('resultsToolbar').style.display = 'flex';
  const container = document.getElementById('resultsContainer');

  const queue = buildVerificationQueue();
  const verifyBtn = document.getElementById('verifyPendingBtn');
  if (queue.length > 0) {
    verifyBtn.style.display = 'inline-flex';
    document.getElementById('verifyPendingText').textContent = t('verifyBannerBtn', queue.length);
  } else {
    verifyBtn.style.display = 'none';
  }

  const sheetOptions = getAvailableSheets();
  const adv = showAdvancedDailyCols;
  const colSpanCount = adv ? 9 : 7;

  container.innerHTML = parsedData.days.map((day, dIdx) => {
    const dayNameDisplay = getDayDisplayName(day, lang);
    const diffAmt = Math.round(Math.abs(day.calculatedSpent - day.reportedBill) * 100) / 100;
    const diffPill = !day.billMismatch
      ? `<span class="status-pill match"><i class="fas fa-check"></i> ${t('matched')}</span>`
      : `<span class="status-pill diff"><i class="fas fa-triangle-exclamation"></i> ${t('mismatch', diffAmt)}</span>`;

    const shownBal = carryoverEnabled ? (day.closingBalance ?? day.balance) : day.balance;
    const balClass = shownBal >= 0 ? 'positive' : 'negative';
    const balLabelText = carryoverEnabled ? t('colCarryoverOut') : t('balance');
    const balLabel = `${balLabelText}: ${shownBal < 0 ? '-' : ''}₹${Math.abs(shownBal).toLocaleString('en-IN')}`;
    const carryInBadge = carryoverEnabled && day.openingCarryover
      ? `<span class="day-badge" style="background:#f3e5f5; color:#6a1b9a;"><i class="fas fa-arrow-right-to-bracket"></i> ${t('colCarryoverIn')}: ₹${day.openingCarryover.toLocaleString('en-IN')}</span>`
      : '';

    const rowsHtml = day.items.length === 0
      ? `<tr><td colspan="${colSpanCount}" style="text-align:center; padding:1.2rem; color:var(--text-muted);">${t('noItems')}</td></tr>`
      : day.items.map((it, idx) => {
          const itemPrimary = lang === 'en' ? (it.englishName || it.name) : it.name;
          const itemSecondary = lang === 'en' ? it.name : it.englishName;
          const unitDisplay = getUnitDisplay(it.unit, lang);
          const isUncertain = !it.verified && !it.skippedVerification && it.confidence < 80;
          const confPill = it.verified || it.confidence >= 80
            ? `<span class="status-pill match" title="${t('confVerified')} (${it.confidence}%)"><i class="fas fa-check"></i></span>`
            : (it.skippedVerification
                ? `<span class="status-pill" style="background:#eee;color:#666;" title="${t('btnSkip')}"><i class="fas fa-forward"></i></span>`
                : `<span class="status-pill diff" title="${escapeHtml((it.verifyReasons || []).join('; '))}"><i class="fas fa-question"></i> ${it.confidence}%</span>`);

          const sheetOptsHtml = sheetOptions.map(sh =>
            `<option value="${escapeHtml(sh)}" ${it.sheetName === sh ? 'selected' : ''}>${escapeHtml(sh)}</option>`
          ).join('');

          return `
            <tr class="${isUncertain ? 'row-uncertain' : ''}">
              <td>${idx + 1}</td>
              <td>
                <strong>${escapeHtml(itemPrimary)}</strong>
                ${itemSecondary && itemSecondary !== itemPrimary ? `<span class="sub-text">(${escapeHtml(itemSecondary)})</span>` : ''}
                ${!adv && isUncertain ? `<span class="status-pill diff" style="margin-left:0.35rem;"><i class="fas fa-question"></i></span>` : ''}
              </td>
              <td><strong>${it.qty}</strong></td>
              <td><span class="tag-badge">${escapeHtml(unitDisplay)}</span></td>
              <td>₹${it.unitPrice.toFixed(2)}</td>
              <td><strong>₹${it.price.toLocaleString('en-IN')}</strong></td>
              ${adv ? `<td>${confPill}</td>
              <td>
                <select class="sheet-select-inline" onchange="changeItemSheet(${dIdx}, ${idx}, this.value)">
                  ${sheetOptsHtml}
                </select>
              </td>` : ''}
              <td>
                <div class="action-cell">
                  <button class="icon-btn" title="${t('btnMoveUp')}" onclick="moveItem(${dIdx}, ${idx}, -1)" ${idx === 0 ? 'disabled' : ''}>
                    <i class="fas fa-arrow-up"></i>
                  </button>
                  <button class="icon-btn" title="${t('btnMoveDown')}" onclick="moveItem(${dIdx}, ${idx}, 1)" ${idx === day.items.length - 1 ? 'disabled' : ''}>
                    <i class="fas fa-arrow-down"></i>
                  </button>
                  <button class="icon-btn" title="${t('btnEdit')}" onclick="openEditItemModal(${dIdx}, ${idx})">
                    <i class="fas fa-pen"></i>
                  </button>
                  <button class="icon-btn del" title="${t('btnDelete')}" onclick="deleteItem(${dIdx}, ${idx})">
                    <i class="fas fa-trash"></i>
                  </button>
                </div>
              </td>
            </tr>
          `;
        }).join('');

    const syncBillBtn = day.billMismatch
      ? `<button class="btn btn-xs btn-warning-soft" onclick="syncReportedBill(${dIdx})" title="${t('btnSyncBill')}">
           <i class="fas fa-arrows-rotate"></i> ${t('btnSyncBill')}
         </button>`
      : '';

    return `
      <div class="day-card open" id="dayCard-${dIdx}">
        <div class="day-header" onclick="toggleDayCard(${dIdx})">
          <div class="day-title">
            <div class="day-emoji"><i class="fas fa-calendar-day"></i></div>
            <div>
              <div class="day-name">${escapeHtml(dayNameDisplay)} (${t('date')}: ${escapeHtml(day.date || t('dateNone'))})</div>
              <div class="day-date">${day.items.length} ${t('items')}</div>
            </div>
          </div>
          <div class="day-badges">
            ${carryInBadge}
            <span class="day-badge badge-given"><i class="fas fa-hand-holding-dollar"></i> ${t('given')}: ₹${day.givenAmount.toLocaleString('en-IN')}</span>
            <span class="day-badge badge-spent"><i class="fas fa-receipt"></i> ${t('spent')}: ₹${day.calculatedSpent.toLocaleString('en-IN')}</span>
            <span class="day-badge badge-balance ${balClass}"><i class="fas fa-wallet"></i> ${balLabel}</span>
            ${diffPill}
            <div class="day-header-actions" onclick="event.stopPropagation()">
              <button class="icon-btn" title="${t('btnMoveUp')}" onclick="moveDay(${dIdx}, -1)" ${dIdx === 0 ? 'disabled' : ''}>
                <i class="fas fa-arrow-up"></i>
              </button>
              <button class="icon-btn" title="${t('btnMoveDown')}" onclick="moveDay(${dIdx}, 1)" ${dIdx === parsedData.days.length - 1 ? 'disabled' : ''}>
                <i class="fas fa-arrow-down"></i>
              </button>
              <button class="icon-btn" title="${t('btnEditDay')}" onclick="openEditDayModal(${dIdx})">
                <i class="fas fa-pen"></i>
              </button>
              <button class="icon-btn del" title="${t('btnDeleteDay')}" onclick="deleteDay(${dIdx})">
                <i class="fas fa-trash"></i>
              </button>
            </div>
            <i class="fas fa-chevron-down day-toggle"></i>
          </div>
        </div>
        <div class="day-body">
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>${t('thSNo')}</th>
                  <th>${t('thItem')}</th>
                  <th>${t('thQty')}</th>
                  <th>${t('thUnit')}</th>
                  <th>${t('thUnitPrice')}</th>
                  <th>${t('thPrice')}</th>
                  ${adv ? `<th>${t('thConfidence')}</th><th>${t('thSheet')}</th>` : ''}
                  <th>${t('thActions')}</th>
                </tr>
              </thead>
              <tbody>${rowsHtml}</tbody>
            </table>
          </div>
          <div class="day-footer-bar">
            <div class="day-totals">
              ${carryoverEnabled ? `<div class="day-total-item">${t('colCarryoverIn')}: <strong style="color:${(day.openingCarryover || 0) >= 0 ? 'var(--blue)' : 'var(--danger)'}">₹${(day.openingCarryover || 0).toLocaleString('en-IN')}</strong></div>` : ''}
              <div class="day-total-item">${t('given')}: <strong>₹${day.givenAmount.toLocaleString('en-IN')}</strong></div>
              ${carryoverEnabled ? `<div class="day-total-item">${t('colAvailableBudget')}: <strong style="color:var(--primary-dark);">₹${(day.availableBudget ?? day.givenAmount).toLocaleString('en-IN')}</strong></div>` : ''}
              <div class="day-total-item">${t('calculatedTotal')}: <strong>₹${day.calculatedSpent.toLocaleString('en-IN')}</strong></div>
              <div class="day-total-item">${t('colDayNet')}: <strong style="color:${day.balance >= 0 ? 'var(--text-mid)' : 'var(--danger)'}">₹${day.balance.toLocaleString('en-IN')}</strong></div>
              <div class="day-total-item">${carryoverEnabled ? t('colCarryoverOut') : t('balance')}: <strong style="color:${shownBal >= 0 ? 'var(--primary)' : 'var(--danger)'}">₹${shownBal.toLocaleString('en-IN')}</strong></div>
              ${day.reportedBill ? `<div class="day-total-item">${t('reportedBill')}: <strong>₹${day.reportedBill.toLocaleString('en-IN')}</strong> ${syncBillBtn}</div>` : ''}
              ${day.reportedRemaining !== null && day.reportedRemaining !== undefined
                ? `<div class="day-total-item">${t('remainingLabel')}: <strong>₹${day.reportedRemaining.toLocaleString('en-IN')}</strong></div>` : ''}
            </div>
            <button class="btn btn-primary btn-sm" onclick="openAddItemModal(${dIdx})">
              <i class="fas fa-plus"></i> ${t('btnAddRow')}
            </button>
          </div>
          ${day.remark ? `<div class="day-note"><i class="fas fa-quote-left"></i> <strong>${t('remark')}:</strong> ${escapeHtml(day.remark)}</div>` : ''}
        </div>
      </div>
    `;
  }).join('');
}

function toggleDayCard(idx) {
  const card = document.getElementById(`dayCard-${idx}`);
  if (card) card.classList.toggle('open');
}

function toggleAllDays(open) {
  document.querySelectorAll('.day-card').forEach(c => c.classList.toggle('open', open));
}

// ==================== ITEM & DAY CRUD OPERATIONS ====================
function moveItem(dayIdx, itemIdx, dir) {
  const items = parsedData.days[dayIdx]?.items;
  if (!items) return;
  const target = itemIdx + dir;
  if (target < 0 || target >= items.length) return;
  [items[itemIdx], items[target]] = [items[target], items[itemIdx]];
  recalculateAndRender();
}

function deleteItem(dayIdx, itemIdx) {
  if (!confirm(t('deleteConfirm'))) return;
  parsedData.days[dayIdx].items.splice(itemIdx, 1);
  recalculateAndRender();
}

function changeItemSheet(dayIdx, itemIdx, sheetName) {
  const item = parsedData.days[dayIdx]?.items[itemIdx];
  if (!item) return;
  item.sheetName = sheetName;
  renderSheetConfig();
}

function moveDay(dayIdx, dir) {
  const days = parsedData.days;
  const target = dayIdx + dir;
  if (target < 0 || target >= days.length) return;
  [days[dayIdx], days[target]] = [days[target], days[dayIdx]];
  recalculateAndRender();
}

function deleteDay(dayIdx) {
  if (!confirm(t('deleteDayConfirm'))) return;
  parsedData.days.splice(dayIdx, 1);
  recalculateAndRender();
}

function syncReportedBill(dayIdx) {
  const day = parsedData.days[dayIdx];
  if (!day) return;
  day.reportedBill = day.calculatedSpent;
  recalculateAndRender();
}

function populateSheetSelect(selectEl, selectedValue) {
  const sheets = getAvailableSheets();
  selectEl.innerHTML = sheets.map(s =>
    `<option value="${escapeHtml(s)}" ${s === selectedValue ? 'selected' : ''}>${escapeHtml(s)}</option>`
  ).join('');
}

function populateDaySelect(selectEl, selectedDayIdx) {
  const lang = getLang();
  selectEl.innerHTML = parsedData.days.map((d, i) =>
    `<option value="${i}" ${i === selectedDayIdx ? 'selected' : ''}>${escapeHtml(getDayDisplayName(d, lang))} (${d.date || '-'})</option>`
  ).join('');
}

function openEditItemModal(dayIdx, itemIdx) {
  const item = parsedData.days[dayIdx].items[itemIdx];
  document.getElementById('itemModalTitle').textContent = t('editModalTitle');
  document.getElementById('editItemDayIdx').value = dayIdx;
  document.getElementById('editItemIdx').value = itemIdx;
  populateDaySelect(document.getElementById('editItemDaySelect'), dayIdx);
  document.getElementById('editItemName').value = item.name;
  document.getElementById('editItemEnName').value = item.englishName || '';
  document.getElementById('editItemQty').value = item.qty;
  document.getElementById('editItemUnit').value = item.unit || 'ಕೆಜಿ';
  document.getElementById('editItemPrice').value = item.price;
  populateSheetSelect(document.getElementById('editItemSheet'), item.sheetName || 'Daily_Details');
  document.getElementById('itemModal').style.display = 'flex';
}

function openAddItemModal(dayIdx) {
  document.getElementById('itemModalTitle').textContent = t('addModalTitle');
  document.getElementById('editItemDayIdx').value = dayIdx;
  document.getElementById('editItemIdx').value = -1;
  populateDaySelect(document.getElementById('editItemDaySelect'), dayIdx);
  document.getElementById('editItemName').value = '';
  document.getElementById('editItemEnName').value = '';
  document.getElementById('editItemQty').value = 1;
  document.getElementById('editItemUnit').value = 'ಕೆಜಿ';
  document.getElementById('editItemPrice').value = 0;
  const defSheet = parsedData.days[dayIdx]?.defaultSheet || getAvailableSheets()[0];
  populateSheetSelect(document.getElementById('editItemSheet'), defSheet);
  document.getElementById('itemModal').style.display = 'flex';
}

function onEditVegNameInput(val) {
  const norm = normalizeVegName(val);
  if (norm.recognized) {
    document.getElementById('editItemEnName').value = norm.en;
    document.getElementById('editItemUnit').value = norm.defaultUnit || 'ಕೆಜಿ';
  }
}

function saveItemModal() {
  const origDayIdx = parseInt(document.getElementById('editItemDayIdx').value, 10);
  const targetDayIdx = parseInt(document.getElementById('editItemDaySelect').value, 10);
  const itemIdx = parseInt(document.getElementById('editItemIdx').value, 10);

  const name = document.getElementById('editItemName').value.trim() || 'ಇತರೆ';
  const enName = document.getElementById('editItemEnName').value.trim() || name;
  const qty = parseFloat(document.getElementById('editItemQty').value) || 1;
  const unit = document.getElementById('editItemUnit').value;
  const price = parseFloat(document.getElementById('editItemPrice').value) || 0;
  const sheetName = document.getElementById('editItemSheet').value;

  const updatedObj = {
    id: itemIdx >= 0 ? parsedData.days[origDayIdx].items[itemIdx].id : ('it_' + Math.random().toString(36).slice(2, 9)),
    raw: itemIdx >= 0 ? parsedData.days[origDayIdx].items[itemIdx].raw : `${qty} ${unit} ${name} ${price}`,
    name,
    englishName: enName,
    qty,
    unit,
    price,
    unitPrice: qty > 0 ? Math.round((price / qty) * 100) / 100 : price,
    confidence: 100,
    verified: true,
    skippedVerification: false,
    verifyReasons: [],
    semanticRole: 'item',
    sheetName
  };

  if (itemIdx >= 0) {
    if (origDayIdx === targetDayIdx) {
      parsedData.days[origDayIdx].items[itemIdx] = updatedObj;
    } else {
      parsedData.days[origDayIdx].items.splice(itemIdx, 1);
      parsedData.days[targetDayIdx].items.push(updatedObj);
    }
  } else {
    parsedData.days[targetDayIdx].items.push(updatedObj);
  }

  closeModal('itemModal');
  recalculateAndRender();

  if (verifyReturnAfterEdit) {
    verifyReturnAfterEdit = false;
    verifyIndex++;
    openVerifyModal();
  }
}

function openEditDayModal(dayIdx) {
  const day = parsedData.days[dayIdx];
  const { month, year } = getDefaultMonthYear();
  const dp = parseDateParts(day.date, month, year);
  document.getElementById('dayModalTitle').textContent = t('editDayModalTitle');
  document.getElementById('editDayIdx').value = dayIdx;
  document.getElementById('editDayName').value = day.day;
  document.getElementById('editDayDate').value = dp.day || '';
  document.getElementById('editDayMonth').value = String(dp.month);
  document.getElementById('editDayYear').value = String(dp.year);
  document.getElementById('editDayGiven').value = day.givenAmount;
  document.getElementById('editDayReported').value = day.reportedBill;
  document.getElementById('editDayReportedRemaining').value = day.reportedRemaining !== null && day.reportedRemaining !== undefined ? day.reportedRemaining : '';
  document.getElementById('editDayRemark').value = day.remark || '';
  populateSheetSelect(document.getElementById('editDaySheet'), day.defaultSheet || getAvailableSheets()[0]);
  document.getElementById('dayModal').style.display = 'flex';
}

function openAddDayModal() {
  const { month, year } = getDefaultMonthYear();
  document.getElementById('dayModalTitle').textContent = t('addDayModalTitle');
  document.getElementById('editDayIdx').value = -1;
  document.getElementById('editDayName').value = 'ಸೋಮವಾರ';
  document.getElementById('editDayDate').value = '';
  document.getElementById('editDayMonth').value = String(month);
  document.getElementById('editDayYear').value = String(year);
  document.getElementById('editDayGiven').value = 0;
  document.getElementById('editDayReported').value = 0;
  document.getElementById('editDayReportedRemaining').value = '';
  document.getElementById('editDayRemark').value = '';
  populateSheetSelect(document.getElementById('editDaySheet'), getAvailableSheets()[0]);
  document.getElementById('dayModal').style.display = 'flex';
}

function saveDayModal() {
  const dayIdx = parseInt(document.getElementById('editDayIdx').value, 10);
  const rawName = document.getElementById('editDayName').value.trim() || 'ದಿನ';
  let dayEn = rawName;
  for (const dk of DAY_KEYWORDS) {
    if (dk.rx.test(rawName) || dk.name === rawName) {
      dayEn = dk.en;
      break;
    }
  }
  const remRaw = document.getElementById('editDayReportedRemaining').value.trim();
  const reportedRemaining = remRaw === '' ? null : parseFloat(remRaw);
  const dateDay = document.getElementById('editDayDate').value.trim();
  const dateMonth = document.getElementById('editDayMonth').value;
  const dateYear = document.getElementById('editDayYear').value;
  const formattedDate = buildDateString(dateDay, dateMonth, dateYear);

  if (dayIdx >= 0) {
    const d = parsedData.days[dayIdx];
    d.day = rawName;
    d.dayEn = dayEn;
    d.date = formattedDate;
    d.dateExplicitMY = true;
    d.givenAmount = parseFloat(document.getElementById('editDayGiven').value) || 0;
    d.reportedBill = parseFloat(document.getElementById('editDayReported').value) || 0;
    d.reportedRemaining = reportedRemaining;
    d.remark = document.getElementById('editDayRemark').value.trim();
    d.defaultSheet = document.getElementById('editDaySheet').value;
  } else {
    parsedData.days.push({
      id: 'day_' + Math.random().toString(36).slice(2, 9),
      day: rawName,
      dayEn: dayEn,
      date: formattedDate,
      dateExplicitMY: true,
      givenAmount: parseFloat(document.getElementById('editDayGiven').value) || 0,
      reportedBill: parseFloat(document.getElementById('editDayReported').value) || 0,
      reportedRemaining: reportedRemaining,
      remark: document.getElementById('editDayRemark').value.trim(),
      items: [],
      calculatedSpent: 0,
      balance: 0,
      billMismatch: false,
      remainingMismatch: false,
      defaultSheet: document.getElementById('editDaySheet').value,
      rawLines: []
    });
  }

  closeModal('dayModal');
  recalculateAndRender();
}

function closeModal(id) {
  document.getElementById(id).style.display = 'none';
}

// ==================== VERIFICATION QUEUE MODAL ====================
function buildVerificationQueue() {
  const queue = [];
  parsedData.days.forEach((day, dIdx) => {
    day.items.forEach((it, iIdx) => {
      if (!it.verified && !it.skippedVerification && it.confidence < 80) {
        queue.push({ kind: 'item', dayIdx: dIdx, itemIdx: iIdx, day, item: it });
      }
    });
    if (day.billMismatch && !day.skippedBillCheck) {
      queue.push({ kind: 'mismatch', dayIdx: dIdx, day });
    }
  });
  return queue;
}

function openVerifyModal() {
  verifyQueue = buildVerificationQueue();
  if (verifyQueue.length === 0) {
    closeModal('verifyModal');
    showToast(t('verifyAllDone'), 's');
    return;
  }
  if (verifyIndex >= verifyQueue.length) verifyIndex = 0;
  renderCurrentVerifyCard();
  document.getElementById('verifyModal').style.display = 'flex';
}

function renderCurrentVerifyCard() {
  const entry = verifyQueue[verifyIndex];
  if (!entry) {
    closeModal('verifyModal');
    recalculateAndRender();
    return;
  }

  document.getElementById('verifyProgress').textContent = t('verifyItemNum', verifyIndex + 1, verifyQueue.length);
  const body = document.getElementById('verifyCardBody');
  const lang = getLang();

  if (entry.kind === 'item') {
    const it = entry.item;
    const dayLabel = `${getDayDisplayName(entry.day, lang)} (${entry.day.date || '-'})`;
    body.innerHTML = `
      <div class="verify-row">
        <span class="verify-label">${t('day')}</span>
        <strong>${escapeHtml(dayLabel)}</strong>
      </div>
      <div class="verify-row">
        <span class="verify-label">${t('verifyOriginal')}</span>
        <code class="verify-raw">${escapeHtml(it.raw)}</code>
      </div>
      <div class="verify-row">
        <span class="verify-label">${t('verifyReason')}</span>
        <span class="status-pill diff">${escapeHtml((it.verifyReasons || []).join(' • '))}</span>
      </div>
      <div class="verify-row">
        <span class="verify-label">${t('verifyParsed')}</span>
        <div class="verify-parsed-grid">
          <div class="verify-chip"><small>${t('thItem')}</small><strong>${escapeHtml(it.name)} (${escapeHtml(it.englishName)})</strong></div>
          <div class="verify-chip"><small>${t('thQty')}</small><strong>${it.qty} ${escapeHtml(getUnitDisplay(it.unit, lang))}</strong></div>
          <div class="verify-chip"><small>${t('thPrice')}</small><strong>₹${it.price}</strong></div>
        </div>
      </div>
    `;
  } else if (entry.kind === 'mismatch') {
    const d = entry.day;
    body.innerHTML = `
      <div class="verify-row">
        <span class="verify-label">${t('day')}</span>
        <strong>${escapeHtml(getDayDisplayName(d, lang))} (${d.date || '-'})</strong>
      </div>
      <div class="verify-row">
        <span class="verify-label">${t('verifyReason')}</span>
        <span class="status-pill diff">${t('calculatedTotal')}: ₹${d.calculatedSpent} vs ${t('reportedBill')}: ₹${d.reportedBill}</span>
      </div>
    `;
  }
}

function verifyAction(action) {
  const entry = verifyQueue[verifyIndex];
  if (!entry) return;

  if (action === 'confirm') {
    if (entry.kind === 'item') {
      entry.item.verified = true;
      entry.item.confidence = 100;
    } else if (entry.kind === 'mismatch') {
      entry.day.reportedBill = entry.day.calculatedSpent;
    }
    showToast(t('verifyConfirmed'), 's');
  } else if (action === 'skip') {
    if (entry.kind === 'item') {
      entry.item.skippedVerification = true;
    } else if (entry.kind === 'mismatch') {
      entry.day.skippedBillCheck = true;
    }
    showToast(t('verifySkipSuccess'), 'i');
  } else if (action === 'fix') {
    closeModal('verifyModal');
    if (entry.kind === 'item') {
      verifyReturnAfterEdit = true;
      openEditItemModal(entry.dayIdx, entry.itemIdx);
    } else if (entry.kind === 'mismatch') {
      openEditDayModal(entry.dayIdx);
    }
    return;
  }

  verifyQueue = buildVerificationQueue();
  if (verifyQueue.length === 0) {
    closeModal('verifyModal');
    recalculateAndRender();
    showToast(t('verifyAllDone'), 's');
  } else {
    verifyIndex = 0;
    renderCurrentVerifyCard();
    recalculateAndRender();
  }
}

function skipAllVerification() {
  verifyQueue.forEach(entry => {
    if (entry.kind === 'item') entry.item.skippedVerification = true;
    if (entry.kind === 'mismatch') entry.day.skippedBillCheck = true;
  });
  closeModal('verifyModal');
  recalculateAndRender();
  showToast(t('verifyAllDone'), 'i');
}

// ==================== BUDGET & CARRYOVER TAB ====================
function onCarryoverToggle(checked) {
  carryoverEnabled = !!checked;
  if (typeof localStorage !== 'undefined') {
    localStorage.setItem(CARRYOVER_PREF_KEY, String(carryoverEnabled));
  }
  persistSavedRecords();
  recalculateAndRender();
}

function renderSummaryTab() {
  const lang = getLang();
  const { days, totals, itemSummary } = parsedData;
  const initialOpening = getSessionInitialCarryover(days);
  calculateCarryoverSeries(days, carryoverEnabled, initialOpening);

  document.getElementById('noSummary').style.display = 'none';
  document.getElementById('summaryContainer').style.display = 'block';

  const finalCarriedOut = (carryoverEnabled && days.length > 0)
    ? (days[days.length - 1].closingBalance ?? totals.balance)
    : totals.balance;

  document.getElementById('sumGiven').textContent = '₹' + totals.given.toLocaleString('en-IN');
  document.getElementById('sumSpent').textContent = '₹' + totals.spent.toLocaleString('en-IN');
  document.getElementById('sumBalance').textContent = '₹' + finalCarriedOut.toLocaleString('en-IN');
  document.getElementById('sumDays').textContent = days.length;

  const tbody = document.getElementById('summaryTableBody');
  tbody.innerHTML = days.map(day => {
    const diff = Math.round(Math.abs(day.calculatedSpent - day.reportedBill) * 100) / 100;
    const checkBadge = !day.billMismatch
      ? `<span class="status-pill match"><i class="fas fa-check"></i> ${t('matched')}</span>`
      : `<span class="status-pill diff"><i class="fas fa-triangle-exclamation"></i> ${t('mismatch', diff)}</span>`;

    const openCarry = day.openingCarryover || 0;
    const avail = day.availableBudget ?? day.givenAmount;
    const dayNet = day.dayNet ?? day.balance;
    const carriedOut = carryoverEnabled ? (day.closingBalance ?? day.balance) : day.balance;

    return `
      <tr>
        <td><strong>${escapeHtml(getDayDisplayName(day, lang))}</strong></td>
        <td>${escapeHtml(day.date || t('dateNone'))}</td>
        <td style="color:${openCarry >= 0 ? 'var(--blue)' : 'var(--danger)'}; font-weight:600;">
          ${carryoverEnabled ? `₹${openCarry.toLocaleString('en-IN')}` : '—'}
        </td>
        <td>₹${day.givenAmount.toLocaleString('en-IN')}</td>
        <td><strong>₹${avail.toLocaleString('en-IN')}</strong></td>
        <td><strong>₹${day.calculatedSpent.toLocaleString('en-IN')}</strong></td>
        <td style="color:${dayNet >= 0 ? 'var(--text-mid)' : 'var(--danger)'}; font-weight:600;">
          ₹${dayNet.toLocaleString('en-IN')}
        </td>
        <td style="color:${carriedOut >= 0 ? 'var(--primary)' : 'var(--danger)'}; font-weight:700;">
          ₹${carriedOut.toLocaleString('en-IN')}
        </td>
        <td>${checkBadge}</td>
      </tr>
    `;
  }).join('');

  const totalAvailDisplay = carryoverEnabled ? Math.round((initialOpening + totals.given) * 100) / 100 : totals.given;
  document.getElementById('summaryTableFoot').innerHTML = `
    <tr>
      <td colspan="2"><strong>${t('grandTotal')}</strong></td>
      <td style="color:${initialOpening >= 0 ? 'var(--blue)' : 'var(--danger)'}"><strong>${carryoverEnabled ? `₹${initialOpening.toLocaleString('en-IN')}` : '—'}</strong></td>
      <td><strong>₹${totals.given.toLocaleString('en-IN')}</strong></td>
      <td><strong>₹${totalAvailDisplay.toLocaleString('en-IN')}</strong></td>
      <td><strong>₹${totals.spent.toLocaleString('en-IN')}</strong></td>
      <td style="color:${totals.balance >= 0 ? 'var(--text-mid)' : 'var(--danger)'}">
        <strong>₹${totals.balance.toLocaleString('en-IN')}</strong>
      </td>
      <td style="color:${finalCarriedOut >= 0 ? 'var(--primary)' : 'var(--danger)'}">
        <strong>₹${finalCarriedOut.toLocaleString('en-IN')}</strong>
      </td>
      <td><strong>${days.length} ${t('day')}</strong></td>
    </tr>
  `;

  renderCharts(days, itemSummary);
}

function renderCharts(days, itemSummary) {
  const lang = getLang();
  const dailyCtx = document.getElementById('dailyChart');
  if (dailyCtx && typeof Chart !== 'undefined') {
    if (dailyChartInstance) dailyChartInstance.destroy();
    dailyChartInstance = new Chart(dailyCtx, {
      type: 'bar',
      data: {
        labels: days.map(d => `${getDayDisplayName(d, lang)} (${d.date || ''})`),
        datasets: [
          {
            label: t('given'),
            data: days.map(d => d.givenAmount),
            backgroundColor: 'rgba(67, 160, 71, 0.45)',
            borderColor: '#43a047',
            borderWidth: 2,
            borderRadius: 6
          },
          {
            label: t('spent'),
            data: days.map(d => d.calculatedSpent),
            backgroundColor: 'rgba(21, 101, 192, 0.75)',
            borderColor: '#1565c0',
            borderWidth: 2,
            borderRadius: 6
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: 'top' } },
        scales: { y: { beginAtZero: true, ticks: { callback: v => '₹' + v } } }
      }
    });
  }

  const itemCtx = document.getElementById('itemChart');
  if (itemCtx && typeof Chart !== 'undefined') {
    if (itemChartInstance) itemChartInstance.destroy();
    const sortedItems = Object.values(itemSummary).sort((a, b) => b.totalCost - a.totalCost).slice(0, 8);
    const palette = ['#1b7a3d', '#ff9800', '#1565c0', '#e53935', '#8e24aa', '#00897b', '#fdd835', '#6d4c41'];

    itemChartInstance = new Chart(itemCtx, {
      type: 'doughnut',
      data: {
        labels: sortedItems.map(i => lang === 'en' ? i.englishName : i.name),
        datasets: [{
          data: sortedItems.map(i => i.totalCost),
          backgroundColor: palette.slice(0, sortedItems.length),
          borderColor: '#ffffff',
          borderWidth: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: 'bottom', labels: { padding: 10 } } }
      }
    });
  }
}

// ==================== STOCK & CONSUMPTION TAB (DATE-DIFFERENTIATED + FULL CRUD) ====================
function renderStockTab() {
  const lang = getLang();
  const container = document.getElementById('stockContainer');
  if (container) container.style.display = 'block';

  const stockKeys = Object.keys(parsedData.stockData || {});

  // Populate Date Filter dropdown
  const dateSelect = document.getElementById('stockDateFilter');
  if (dateSelect) {
    const uniqueDates = [...new Set(stockKeys.map(k => parsedData.stockData[k].date || 'None'))];
    const prevVal = currentStockDateFilter;
    let optsHtml = `<option value="all">${t('filterAllDates')}</option>`;
    uniqueDates.forEach(d => {
      const label = d === 'None' ? t('dateNone') : d;
      optsHtml += `<option value="${escapeHtml(d)}" ${prevVal === d ? 'selected' : ''}>${t('colDate')}: ${escapeHtml(label)}</option>`;
    });
    dateSelect.innerHTML = optsHtml;
    if (prevVal !== 'all' && !uniqueDates.includes(prevVal)) {
      currentStockDateFilter = 'all';
      dateSelect.value = 'all';
    }
  }

  let filteredKeys = stockKeys;
  if (currentStockDateFilter !== 'all') {
    filteredKeys = filteredKeys.filter(k => (parsedData.stockData[k].date || 'None') === currentStockDateFilter);
  }
  if (currentStockFilter === 'need') {
    filteredKeys = filteredKeys.filter(k => parsedData.stockData[k].needToBuy > 0);
  } else if (currentStockFilter === 'ok') {
    filteredKeys = filteredKeys.filter(k => parsedData.stockData[k].needToBuy <= 0);
  }

  let totalConsumedSum = 0;
  let totalRemainingSum = 0;
  let totalRestockCostSum = 0;

  filteredKeys.forEach(k => {
    const it = parsedData.stockData[k];
    totalConsumedSum += it.consumed;
    totalRemainingSum += it.remaining;
    totalRestockCostSum += it.restockCost;
  });

  document.getElementById('stockTotalBought').textContent = `${filteredKeys.length} ${t('varietiesLabel')}`;
  document.getElementById('stockTotalConsumed').textContent = `${Math.round(totalConsumedSum * 10) / 10} ${t('unitsLabel')}`;
  document.getElementById('stockRemainingCount').textContent = `${Math.round(totalRemainingSum * 10) / 10} ${t('unitsLabel')}`;
  document.getElementById('stockNeedToBuyCost').textContent = '₹' + totalRestockCostSum.toLocaleString('en-IN');

  const tbody = document.getElementById('stockTableBody');

  if (filteredKeys.length === 0) {
    tbody.innerHTML = `<tr><td colspan="12" style="text-align:center; padding:2rem; color:var(--text-muted);">${t('noItems')}</td></tr>`;
    document.getElementById('stockTableFoot').innerHTML = '';
    return;
  }

  tbody.innerHTML = filteredKeys.map((key, idx) => {
    const item = parsedData.stockData[key];
    const primary = lang === 'en' ? item.englishName : item.name;
    const secondary = lang === 'en' ? item.name : item.englishName;
    const unitDisp = getUnitDisplay(item.unit, lang);
    const dateVal = item.date && item.date !== 'None' ? item.date : t('dateNone');
    const dateBadgeStyle = item.date && item.date !== 'None'
      ? 'background:var(--blue-light); color:var(--blue);'
      : 'background:#f0f0f0; color:var(--text-muted);';

    const statusBadge = item.remaining <= 0
      ? `<span class="status-pill danger"><i class="fas fa-circle-xmark"></i> ${t('statusOut')}</span>`
      : (item.remaining < item.minStock
          ? `<span class="status-pill diff"><i class="fas fa-triangle-exclamation"></i> ${t('statusLow')}</span>`
          : `<span class="status-pill match"><i class="fas fa-circle-check"></i> ${t('statusOk')}</span>`);

    const safeKey = key.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
    return `
      <tr>
        <td>${idx + 1}</td>
        <td><span class="tag-badge" style="${dateBadgeStyle}; cursor:pointer;" title="${t('btnEdit')}" onclick="openEditStockModal('${safeKey}')">${escapeHtml(dateVal)}</span></td>
        <td><strong>${escapeHtml(primary)}</strong> <span class="sub-text">(${escapeHtml(secondary)})</span></td>
        <td>
          <input type="number" class="stock-input" value="${item.totalBought}" min="0" step="0.5"
                 onchange="updateItemBought('${safeKey}', this.value)"> ${escapeHtml(unitDisp)}
        </td>
        <td>
          <input type="number" class="stock-input" value="${item.consumed}" min="0" step="0.5"
                 onchange="updateItemConsumption('${safeKey}', this.value)"> ${escapeHtml(unitDisp)}
        </td>
        <td style="color:${item.remaining <= 0 ? 'var(--danger)' : 'var(--text)'}; font-weight:700;">
          ${item.remaining} ${escapeHtml(unitDisp)}
        </td>
        <td>
          <input type="number" class="stock-input" value="${item.minStock}" min="0" step="0.5"
                 onchange="updateItemMinStock('${safeKey}', this.value)"> ${escapeHtml(unitDisp)}
        </td>
        <td style="color:${item.needToBuy > 0 ? 'var(--danger)' : 'var(--primary)'}; font-weight:700;">
          ${item.needToBuy > 0 ? `${item.needToBuy} ${escapeHtml(unitDisp)}` : '—'}
        </td>
        <td>
          <input type="number" class="stock-input" value="${item.avgPrice}" min="0" step="0.5"
                 onchange="updateItemAvgPrice('${safeKey}', this.value)">
        </td>
        <td><strong>${item.needToBuy > 0 ? `₹${item.restockCost.toLocaleString('en-IN')}` : '—'}</strong></td>
        <td>${statusBadge}</td>
        <td>
          <div class="action-cell">
            <button class="icon-btn" title="${t('btnEdit')}" onclick="openEditStockModal('${safeKey}')">
              <i class="fas fa-pen"></i>
            </button>
            <button class="icon-btn del" title="${t('btnDelete')}" onclick="deleteStockItem('${safeKey}')">
              <i class="fas fa-trash"></i>
            </button>
          </div>
        </td>
      </tr>
    `;
  }).join('');

  document.getElementById('stockTableFoot').innerHTML = `
    <tr>
      <td colspan="7"><strong>${t('totalRestock')}</strong></td>
      <td colspan="2">-</td>
      <td colspan="3"><strong style="color:var(--primary); font-size:1.05rem;">₹${totalRestockCostSum.toLocaleString('en-IN')}</strong></td>
    </tr>
  `;
}

function recalcStockRow(item) {
  item.remaining = Math.max(0, Math.round((item.totalBought - item.consumed) * 10) / 10);
  item.needToBuy = Math.max(0, Math.round((item.minStock - item.remaining) * 10) / 10);
  item.restockCost = Math.round(item.needToBuy * item.avgPrice);
  item.status = item.remaining <= 0 ? 'out' : (item.remaining < item.minStock ? 'low' : 'ok');
}

function updateItemBought(key, val) {
  const item = parsedData.stockData[key];
  if (!item) return;
  item.totalBought = Math.max(0, parseFloat(val) || 0);
  item.manualEdited = true;
  recalcStockRow(item);
  renderStockTab();
}

function updateItemConsumption(key, val) {
  const item = parsedData.stockData[key];
  if (!item) return;
  item.consumed = Math.max(0, parseFloat(val) || 0);
  item.manualEdited = true;
  recalcStockRow(item);
  renderStockTab();
}

function updateItemMinStock(key, val) {
  const item = parsedData.stockData[key];
  if (!item) return;
  item.minStock = Math.max(0, parseFloat(val) || 0);
  item.manualEdited = true;
  recalcStockRow(item);
  renderStockTab();
}

function updateItemAvgPrice(key, val) {
  const item = parsedData.stockData[key];
  if (!item) return;
  item.avgPrice = Math.max(0, parseFloat(val) || 0);
  item.manualEdited = true;
  recalcStockRow(item);
  renderStockTab();
}

function filterStockStatus(status, btn) {
  currentStockFilter = status;
  document.querySelectorAll('.stock-filter-row .btn-outline').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderStockTab();
}

function filterStockDate(dateVal) {
  currentStockDateFilter = dateVal || 'all';
  renderStockTab();
}

function openAddStockModal() {
  const { month, year } = getDefaultMonthYear();
  document.getElementById('stockModalTitle').textContent = t('addStockModalTitle');
  document.getElementById('editStockKey').value = '';
  document.getElementById('editStockDate').value = '';
  document.getElementById('editStockMonth').value = String(month);
  document.getElementById('editStockYear').value = String(year);
  document.getElementById('editStockName').value = '';
  document.getElementById('editStockEnName').value = '';
  document.getElementById('editStockUnit').value = 'ಕೆಜಿ';
  document.getElementById('editStockBought').value = 1;
  document.getElementById('editStockConsumed').value = 0;
  document.getElementById('editStockMin').value = 0;
  document.getElementById('editStockAvgPrice').value = 0;
  document.getElementById('stockModal').style.display = 'flex';
}

function openEditStockModal(key) {
  const item = parsedData.stockData[key];
  if (!item) return;
  const { month, year } = getDefaultMonthYear();
  const dp = parseDateParts(item.date, month, year);
  document.getElementById('stockModalTitle').textContent = t('editStockModalTitle');
  document.getElementById('editStockKey').value = key;
  document.getElementById('editStockDate').value = dp.day || '';
  document.getElementById('editStockMonth').value = String(dp.month);
  document.getElementById('editStockYear').value = String(dp.year);
  document.getElementById('editStockName').value = item.name;
  document.getElementById('editStockEnName').value = item.englishName || '';
  document.getElementById('editStockUnit').value = item.unit || 'ಕೆಜಿ';
  document.getElementById('editStockBought').value = item.totalBought;
  document.getElementById('editStockConsumed').value = item.consumed;
  document.getElementById('editStockMin').value = item.minStock;
  document.getElementById('editStockAvgPrice').value = item.avgPrice;
  document.getElementById('stockModal').style.display = 'flex';
}

function onEditStockVegNameInput(val) {
  const norm = normalizeVegName(val);
  if (norm.recognized) {
    document.getElementById('editStockEnName').value = norm.en;
    document.getElementById('editStockUnit').value = norm.defaultUnit || 'ಕೆಜಿ';
  }
}

function saveStockModal() {
  const origKey = document.getElementById('editStockKey').value;
  const rawDay = document.getElementById('editStockDate').value.trim();
  const month = document.getElementById('editStockMonth').value;
  const year = document.getElementById('editStockYear').value;
  const dateStr = buildDateString(rawDay, month, year) || 'None';
  const name = document.getElementById('editStockName').value.trim() || 'ಇತರೆ';
  const enName = document.getElementById('editStockEnName').value.trim() || name;
  const unit = document.getElementById('editStockUnit').value;
  const totalBought = Math.max(0, parseFloat(document.getElementById('editStockBought').value) || 0);
  const consumed = Math.max(0, parseFloat(document.getElementById('editStockConsumed').value) || 0);
  const minStock = Math.max(0, parseFloat(document.getElementById('editStockMin').value) || 0);
  const avgPrice = Math.max(0, parseFloat(document.getElementById('editStockAvgPrice').value) || 0);

  let newKey = origKey;
  if (!origKey) {
    newKey = `${dateStr}__${name}__m_${Date.now().toString(36)}`;
  }

  const prev = origKey ? parsedData.stockData[origKey] : null;
  const entry = {
    key: newKey,
    date: dateStr,
    name,
    englishName: enName,
    unit,
    totalBought,
    consumed,
    minStock,
    avgPrice,
    isManual: prev ? prev.isManual : true,
    manualEdited: true
  };
  recalcStockRow(entry);

  if (origKey && origKey !== newKey) {
    delete parsedData.stockData[origKey];
  }
  parsedData.stockData[newKey] = entry;

  closeModal('stockModal');
  renderStockTab();
}

function deleteStockItem(key) {
  if (!confirm(t('stockDeleteConfirm'))) return;
  delete parsedData.stockData[key];
  deletedStockKeys.add(key);
  renderStockTab();
}

// ==================== ITEM ANALYSIS TAB ====================
function renderAnalysisTab() {
  const lang = getLang();
  const { itemSummary, totals } = parsedData;
  document.getElementById('noAnalysis').style.display = 'none';
  document.getElementById('analysisContainer').style.display = 'block';

  const items = Object.values(itemSummary).sort((a, b) => b.totalCost - a.totalCost);
  const tbody = document.getElementById('analysisTableBody');

  tbody.innerHTML = items.map((it, idx) => {
    const primary = lang === 'en' ? it.englishName : it.name;
    const secondary = lang === 'en' ? it.name : it.englishName;
    const unitDisp = getUnitDisplay(it.unit, lang);
    const avgPrice = it.totalQty > 0 ? (it.totalCost / it.totalQty) : 0;
    const percent = totals.spent > 0 ? ((it.totalCost / totals.spent) * 100).toFixed(1) : '0.0';

    return `
      <tr>
        <td>${idx + 1}</td>
        <td><strong>${escapeHtml(primary)}</strong> <span class="sub-text">(${escapeHtml(secondary)})</span></td>
        <td><strong>${it.totalQty} ${escapeHtml(unitDisp)}</strong></td>
        <td><strong>₹${it.totalCost.toLocaleString('en-IN')}</strong></td>
        <td>₹${avgPrice.toFixed(2)} / ${escapeHtml(unitDisp)}</td>
        <td>${it.purchaseCount} ${t('timesLabel')} <span class="sub-text">(${it.daysBought.join(', ')})</span></td>
        <td>
          <div style="display:flex; align-items:center; gap:0.5rem;">
            <div style="flex:1; height:8px; background:#e0e0e0; border-radius:4px; overflow:hidden;">
              <div style="width:${percent}%; height:100%; background:var(--primary); border-radius:4px;"></div>
            </div>
            <span style="font-weight:700; font-size:0.82rem;">${percent}%</span>
          </div>
        </td>
      </tr>
    `;
  }).join('');

  document.getElementById('analysisTableFoot').innerHTML = `
    <tr>
      <td colspan="3"><strong>${t('grandTotal')}</strong></td>
      <td><strong style="color:var(--primary);">₹${totals.spent.toLocaleString('en-IN')}</strong></td>
      <td colspan="2">-</td>
      <td><strong>100%</strong></td>
    </tr>
  `;
}

// ==================== BILINGUAL Q&A ASSISTANT ====================
function askQuickChip(type) {
  const isKn = getLang() === 'kn';
  const queries = {
    total: isKn ? 'ಒಟ್ಟು ಖರ್ಚು ಮತ್ತು ಉಳಿದ ಹಣ ಎಷ್ಟು?' : 'What is the total spent and balance?',
    top: isKn ? 'ಹೆಚ್ಚು ಖರ್ಚಾದ ತರಕಾರಿ ಯಾವುದು?' : 'Which is the most expensive vegetable?',
    brinjal: isKn ? 'ಬದನೆಕಾಯಿ ಎಷ್ಟು ಖರೀದಿಸಿದ್ದೇವೆ?' : 'Brinjal details',
    chilli: isKn ? 'ಮೆಣಸಿನಕಾಯಿ ಒಟ್ಟು ಎಷ್ಟು ತಂದಿದ್ದೇವೆ?' : 'Green Chilli details',
    maxday: isKn ? 'ಯಾವ ದಿನ ಹೆಚ್ಚು ಖರ್ಚಾಗಿದೆ?' : 'Which day had the highest spend?',
    stock: isKn ? 'ದಾಸ್ತಾನು ಮತ್ತು ಏನು ಖರೀದಿಸಬೇಕು?' : 'Stock left and what need to buy?'
  };
  document.getElementById('assistantInput').value = queries[type] || '';
  handleAssistantQuery();
}

function handleAssistantQuery() {
  const q = document.getElementById('assistantInput').value.trim();
  if (!q) return;

  if (!parsedData || parsedData.days.length === 0) {
    showAssistantReply(t('noData'));
    return;
  }

  // Answer in the language the user asked in (if Kannada script -> Kannada, else English unless UI is Kannada with Kanglish)
  const askInKn = /[\u0C80-\u0CFF]/.test(q) || (!/[a-zA-Z]/.test(q) && getLang() === 'kn');
  const { totals, days, itemSummary, stockData } = parsedData;
  let reply = '';

  if (/ಖರ್ಚು|ಉಳಿದ|ಬಾಕಿ|ಮೊತ್ತ|ಹಣ|balance|total|spent|given|ulididdu|kharchu/i.test(q)) {
    const pct = totals.given > 0 ? ((totals.balance / totals.given) * 100).toFixed(1) : '0.0';
    reply = askInKn
      ? `💰 <strong>ಬಜೆಟ್ ವಿವರ:</strong><br>• ಒಟ್ಟು ಕೊಟ್ಟ ಹಣ: <strong>₹${totals.given.toLocaleString('en-IN')}</strong><br>• ಒಟ್ಟು ಖರ್ಚು: <strong>₹${totals.spent.toLocaleString('en-IN')}</strong><br>• ಉಳಿದ ಹಣ: <strong>₹${totals.balance.toLocaleString('en-IN')}</strong> (${pct}%)<br>• ದಿನಗಳು: <strong>${days.length}</strong>`
      : `💰 <strong>Budget Summary:</strong><br>• Total Given: <strong>₹${totals.given.toLocaleString('en-IN')}</strong><br>• Total Spent: <strong>₹${totals.spent.toLocaleString('en-IN')}</strong><br>• Remaining Balance: <strong>₹${totals.balance.toLocaleString('en-IN')}</strong> (${pct}%)<br>• Recorded Days: <strong>${days.length}</strong>`;
  } else if (/ಹೆಚ್ಚು\s*ಖರ್ಚು|ಹೆಚ್ಚು\s*ಖರ್ಚಾದ|ಗರಿಷ್ಠ\s*ಖರ್ಚ|top\s*veg|most\s*expensive|highest\s*item/i.test(q)) {
    const sorted = Object.values(itemSummary).sort((a, b) => b.totalCost - a.totalCost);
    const top1 = sorted[0], top2 = sorted[1];
    reply = askInKn
      ? `🥬 <strong>ಹೆಚ್ಚು ಖರ್ಚಾದ ತರಕಾರಿಗಳು:</strong><br>1. <strong>${top1.name}</strong>: ₹${top1.totalCost.toLocaleString('en-IN')} (${top1.totalQty} ${top1.unit})<br>${top2 ? `2. <strong>${top2.name}</strong>: ₹${top2.totalCost.toLocaleString('en-IN')} (${top2.totalQty} ${top2.unit})` : ''}`
      : `🥬 <strong>Top Vegetables by Spend:</strong><br>1. <strong>${top1.englishName} (${top1.name})</strong>: ₹${top1.totalCost.toLocaleString('en-IN')} (${top1.totalQty} ${getUnitDisplay(top1.unit, 'en')})<br>${top2 ? `2. <strong>${top2.englishName}</strong>: ₹${top2.totalCost.toLocaleString('en-IN')} (${top2.totalQty} ${getUnitDisplay(top2.unit, 'en')})` : ''}`;
  } else if (/ದಿನ\s*ಹೆಚ್ಚು|ಗರಿಷ್ಠ\s*ದಿನ|highest\s*day|highest\s*spend\s*day|max\s*day/i.test(q)) {
    const maxDay = [...days].sort((a, b) => b.calculatedSpent - a.calculatedSpent)[0];
    reply = askInKn
      ? `📅 <strong>ಅತಿ ಹೆಚ್ಚು ಖರ್ಚಾದ ದಿನ:</strong> ${maxDay.day} (ದಿನಾಂಕ ${maxDay.date || '-'}) — ಖರ್ಚು: <strong>₹${maxDay.calculatedSpent.toLocaleString('en-IN')}</strong> (${maxDay.items.length} ವಸ್ತುಗಳು)`
      : `📅 <strong>Highest Spend Day:</strong> ${maxDay.dayEn} (${maxDay.day}, Date ${maxDay.date || '-'}) — Spent: <strong>₹${maxDay.calculatedSpent.toLocaleString('en-IN')}</strong> (${maxDay.items.length} items)`;
  } else if (/ದಾಸ್ತಾನು|ಕೊಳ್ಳಬೇಕ|ಸ್ಟಾಕ್|stock|buy|need|restock/i.test(q)) {
    const needItems = Object.values(stockData).filter(i => i.needToBuy > 0);
    const totalCost = needItems.reduce((s, i) => s + i.restockCost, 0);
    const listStr = needItems.map(i =>
      askInKn
        ? `• <strong>${i.name}</strong>: ${i.needToBuy} ${i.unit} (₹${i.restockCost})`
        : `• <strong>${i.englishName}</strong>: ${i.needToBuy} ${getUnitDisplay(i.unit, 'en')} (₹${i.restockCost})`
    ).join('<br>');
    reply = askInKn
      ? `🛒 <strong>ಕೊಳ್ಳಬೇಕಾದ ದಾಸ್ತಾನು (${needItems.length}):</strong><br>${listStr || 'ಎಲ್ಲಾ ತರಕಾರಿಗಳು ಸಾಕಷ್ಟಿವೆ.'}<br><strong>ಅಂದಾಜು ವೆಚ್ಚ: ₹${totalCost.toLocaleString('en-IN')}</strong>`
      : `🛒 <strong>Restock Needed (${needItems.length} items):</strong><br>${listStr || 'All vegetables are well stocked!'}<br><strong>Est. Total Cost: ₹${totalCost.toLocaleString('en-IN')}</strong>`;
  } else {
    let foundKey = null;
    const qLower = q.toLowerCase();
    for (const key of Object.keys(itemSummary)) {
      const it = itemSummary[key];
      if (qLower.includes(key.toLowerCase()) || qLower.includes(it.englishName.toLowerCase())) {
        foundKey = key;
        break;
      }
    }
    if (!foundKey) {
      // Check canonical dictionary aliases
      for (const [alias, val] of Object.entries(CANONICAL_VEG)) {
        if (qLower.includes(alias.toLowerCase()) && itemSummary[val.canonical]) {
          foundKey = val.canonical;
          break;
        }
      }
    }
    if (foundKey) {
      const it = itemSummary[foundKey];
      const st = stockData[foundKey];
      const avg = it.totalQty > 0 ? (it.totalCost / it.totalQty).toFixed(2) : 0;
      reply = askInKn
        ? `🔍 <strong>${it.name} (${it.englishName}):</strong><br>• ಒಟ್ಟು ಖರೀದಿ: <strong>${it.totalQty} ${it.unit}</strong> | ಖರ್ಚು: <strong>₹${it.totalCost.toLocaleString('en-IN')}</strong> (ಸರಾಸರಿ ₹${avg}/${it.unit})<br>• ಉಳಿದ ದಾಸ್ತಾನು: <strong>${st.remaining} ${it.unit}</strong>`
        : `🔍 <strong>${it.englishName} (${it.name}):</strong><br>• Total Bought: <strong>${it.totalQty} ${getUnitDisplay(it.unit, 'en')}</strong> | Spent: <strong>₹${it.totalCost.toLocaleString('en-IN')}</strong> (Avg ₹${avg}/${getUnitDisplay(it.unit, 'en')})<br>• Remaining Stock: <strong>${st.remaining} ${getUnitDisplay(it.unit, 'en')}</strong>`;
    } else {
      reply = askInKn
        ? `❓ "${escapeHtml(q)}" ಗೆ ಸಂಬಂಧಿಸಿದ ಮಾಹಿತಿ ಸಿಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ತರಕಾರಿ ಹೆಸರು, ಒಟ್ಟು ಖರ್ಚು, ಅಥವಾ ದಾಸ್ತಾನು ಬಗ್ಗೆ ಕೇಳಿ.`
        : `❓ Could not match "${escapeHtml(q)}". Try asking about a vegetable name, total spent, balance, or stock.`;
    }
  }

  showAssistantReply(reply);
}

function showAssistantReply(html) {
  const box = document.getElementById('assistantResponse');
  box.innerHTML = html;
  box.style.display = 'block';
}

// ==================== EXCEL SHEET CUSTOMIZATION ====================
function renderSheetConfig() {
  const tbody = document.getElementById('sheetConfigTableBody');
  if (!tbody) return;

  const sectionLabels = {
    daily: t('sheetTypeDaily'),
    summary: t('sheetTypeSummary'),
    stock: t('sheetTypeStock'),
    analysis: t('sheetTypeAnalysis')
  };

  tbody.innerHTML = sheetConfig.map((s, idx) => `
    <tr>
      <td><input type="checkbox" ${s.enabled ? 'checked' : ''} onchange="toggleSheetInclude(${idx}, this.checked)"></td>
      <td><input type="text" class="form-control" style="max-width:220px;" value="${escapeHtml(s.name)}" onchange="renameSheetConfig(${idx}, this.value)"></td>
      <td>${escapeHtml(sectionLabels[s.type] || s.type)}</td>
      <td>
        <div class="action-cell">
          <button class="icon-btn" onclick="moveSheetConfig(${idx}, -1)" ${idx === 0 ? 'disabled' : ''}><i class="fas fa-arrow-up"></i></button>
          <button class="icon-btn" onclick="moveSheetConfig(${idx}, 1)" ${idx === sheetConfig.length - 1 ? 'disabled' : ''}><i class="fas fa-arrow-down"></i></button>
        </div>
      </td>
    </tr>
  `).join('');

  // Show summary of custom sheets used in items
  const dailySheetName = sheetConfig.find(s => s.type === 'daily')?.name || 'Daily_Details';
  const customMap = {};
  parsedData.days.forEach(d => {
    d.items.forEach(it => {
      const sh = it.sheetName || dailySheetName;
      if (sh !== dailySheetName && !sheetConfig.some(sc => sc.name === sh)) {
        customMap[sh] = (customMap[sh] || 0) + 1;
      }
    });
  });

  const box = document.getElementById('customSheetsSummary');
  const keys = Object.keys(customMap);
  if (keys.length === 0) {
    box.innerHTML = `<strong>${t('customSheetsTitle')}:</strong> <span class="sub-text">${t('noCustomSheets')}</span>`;
  } else {
    box.innerHTML = `<strong>${t('customSheetsTitle')}:</strong> ` +
      keys.map(k => `<span class="tag-badge">${escapeHtml(k)}: ${customMap[k]} ${t('items')}</span>`).join(' ');
  }
}

function toggleSheetInclude(idx, checked) {
  sheetConfig[idx].enabled = checked;
}

function renameSheetConfig(idx, newName) {
  const oldName = sheetConfig[idx].name;
  const clean = newName.trim().replace(/[\\/?*\[\]:]/g, '_') || oldName;
  sheetConfig[idx].name = clean.slice(0, 31);
  if (sheetConfig[idx].type === 'daily') {
    parsedData.days.forEach(d => {
      if (d.defaultSheet === oldName) d.defaultSheet = sheetConfig[idx].name;
      d.items.forEach(it => {
        if (it.sheetName === oldName) it.sheetName = sheetConfig[idx].name;
      });
    });
  }
  renderDailyResults();
  renderSheetConfig();
}

function moveSheetConfig(idx, dir) {
  const target = idx + dir;
  if (target < 0 || target >= sheetConfig.length) return;
  [sheetConfig[idx], sheetConfig[target]] = [sheetConfig[target], sheetConfig[idx]];
  renderSheetConfig();
}

function addCustomSheetPrompt() {
  const name = prompt(t('sheetNameLabel'), 'Custom_Sheet_' + (customSheets.length + 1));
  if (!name) return;
  const clean = name.trim().replace(/[\\/?*\[\]:]/g, '_').slice(0, 31);
  if (clean && !customSheets.includes(clean)) {
    customSheets.push(clean);
  }
  renderDailyResults();
  renderSheetConfig();
}

function sanitizeSheetTabName(raw, usedNames) {
  let clean = (raw || 'Sheet').replace(/[\\/?*\[\]:]/g, '_').slice(0, 31) || 'Sheet';
  let finalName = clean;
  let counter = 2;
  while (usedNames.has(finalName)) {
    const suffix = '_' + counter++;
    finalName = clean.slice(0, 31 - suffix.length) + suffix;
  }
  usedNames.add(finalName);
  return finalName;
}

// ==================== EXPORTS ====================
function exportExcel() {
  const hasStock = parsedData && Object.keys(parsedData.stockData || {}).length > 0;
  if (!parsedData || (parsedData.days.length === 0 && !hasStock)) {
    showToast(t('noData'), 'e');
    return;
  }
  if (typeof XLSX === 'undefined') {
    showToast(t('exportFailed', 'XLSX library not loaded (check internet for CDN)'), 'e');
    return;
  }

  try {
    const wb = XLSX.utils.book_new();
    const usedNames = new Set();
    const dailyCfgName = sheetConfig.find(s => s.type === 'daily')?.name || 'Daily_Details';

    const buildItemRow = (day, it) => ({
      'Day (ದಿನ)': day.day,
      'Day (English)': day.dayEn || day.day,
      'Date (ದಿನಾಂಕ)': day.date || '',
      'Vegetable (ತರಕಾರಿ)': it.name,
      'English Name': it.englishName,
      'Qty (ಪ್ರಮಾಣ)': it.qty,
      'Unit (ಘಟಕ)': it.unit,
      'Rate/Unit (ದರ)': it.unitPrice,
      'Total Price (ಒಟ್ಟು ಬೆಲೆ)': it.price,
      'Prev. Carryover (ಹಿಂದಿನ ಉಳಿಕೆ)': carryoverEnabled ? (day.openingCarryover || 0) : 0,
      'Day Given (ಕೊಟ್ಟಿದ್ದು)': day.givenAmount,
      'Total Available (ಲಭ್ಯ ಬಜೆಟ್)': day.availableBudget ?? day.givenAmount,
      'Day Spent (ಖರ್ಚು)': day.calculatedSpent,
      'Day Net (ದಿನದ ಉಳಿಕೆ)': day.balance,
      'Final / Carried Out (ಅಂತಿಮ ಉಳಿಕೆ)': carryoverEnabled ? (day.closingBalance ?? day.balance) : day.balance
    });

    sheetConfig.filter(s => s.enabled).forEach(cfg => {
      if (cfg.type === 'daily') {
        const dailyRows = [];
        parsedData.days.forEach(day => {
          day.items.forEach(it => {
            if (!it.sheetName || it.sheetName === cfg.name || it.sheetName === 'Daily Details' || it.sheetName === 'Daily_Details') {
              dailyRows.push(buildItemRow(day, it));
            }
          });
        });
        if (dailyRows.length === 0) {
          parsedData.days.forEach(day => day.items.forEach(it => dailyRows.push(buildItemRow(day, it))));
        }
        XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(dailyRows), sanitizeSheetTabName(cfg.name, usedNames));
      } else if (cfg.type === 'summary') {
        const initCarry = getSessionInitialCarryover(parsedData.days);
        calculateCarryoverSeries(parsedData.days, carryoverEnabled, initCarry);
        const lastCarryOut = (carryoverEnabled && parsedData.days.length > 0)
          ? (parsedData.days[parsedData.days.length - 1].closingBalance ?? parsedData.totals.balance)
          : parsedData.totals.balance;
        const summaryRows = parsedData.days.map(d => ({
          'Day (ದಿನ)': d.day,
          'Day (English)': d.dayEn || d.day,
          'Date (ದಿನಾಂಕ)': d.date || 'None',
          'Items Count': d.items.length,
          'Prev. Carryover (ಹಿಂದಿನ ಉಳಿಕೆ)': carryoverEnabled ? (d.openingCarryover || 0) : 0,
          'Given (ಕೊಟ್ಟ ಹಣ)': d.givenAmount,
          'Total Available (ಲಭ್ಯ ಬಜೆಟ್)': d.availableBudget ?? d.givenAmount,
          'Calculated Spent (ಲೆಕ್ಕದ ಖರ್ಚು)': d.calculatedSpent,
          'Day Net (ದಿನದ ಉಳಿಕೆ)': d.dayNet ?? d.balance,
          'Final / Carried Out (ಅಂತಿಮ ಉಳಿಕೆ)': carryoverEnabled ? (d.closingBalance ?? d.balance) : d.balance,
          'Reported Bill (ವರದಿ ಬಿಲ್)': d.reportedBill,
          'Cross-Check (ತಾಳೆ)': d.billMismatch ? 'Mismatch' : 'Matched',
          'Remark (ಟಿಪ್ಪಣಿ)': d.remark || ''
        }));
        summaryRows.push({
          'Day (ದಿನ)': 'Grand Total (ಒಟ್ಟು)',
          'Day (English)': 'Grand Total',
          'Date (ದಿನಾಂಕ)': '',
          'Items Count': parsedData.totals.itemsCount,
          'Prev. Carryover (ಹಿಂದಿನ ಉಳಿಕೆ)': carryoverEnabled ? initCarry : 0,
          'Given (ಕೊಟ್ಟ ಹಣ)': parsedData.totals.given,
          'Total Available (ಲಭ್ಯ ಬಜೆಟ್)': carryoverEnabled ? (initCarry + parsedData.totals.given) : parsedData.totals.given,
          'Calculated Spent (ಲೆಕ್ಕದ ಖರ್ಚು)': parsedData.totals.spent,
          'Day Net (ದಿನದ ಉಳಿಕೆ)': parsedData.totals.balance,
          'Final / Carried Out (ಅಂತಿಮ ಉಳಿಕೆ)': lastCarryOut,
          'Reported Bill (ವರದಿ ಬಿಲ್)': '',
          'Cross-Check (ತಾಳೆ)': parsedData.totals.mismatchDays === 0 ? 'All Matched' : `${parsedData.totals.mismatchDays} Mismatch`,
          'Remark (ಟಿಪ್ಪಣಿ)': ''
        });
        XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(summaryRows), sanitizeSheetTabName(cfg.name, usedNames));
      } else if (cfg.type === 'stock') {
        const stockRows = Object.values(parsedData.stockData).map(st => ({
          'Date (ದಿನಾಂಕ)': st.date || 'None',
          'Vegetable (ತರಕಾರಿ)': st.name,
          'English Name': st.englishName,
          'Total Bought': `${st.totalBought} ${st.unit}`,
          'Consumed Today': `${st.consumed} ${st.unit}`,
          'Remaining Stock': `${st.remaining} ${st.unit}`,
          'Min Level': `${st.minStock} ${st.unit}`,
          'Need to Buy': st.needToBuy > 0 ? `${st.needToBuy} ${st.unit}` : '0',
          'Avg Rate (₹)': st.avgPrice,
          'Restock Cost (₹)': st.restockCost,
          'Status': st.status.toUpperCase()
        }));
        XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(stockRows), sanitizeSheetTabName(cfg.name, usedNames));
      } else if (cfg.type === 'analysis') {
        const analysisRows = Object.values(parsedData.itemSummary).map(it => ({
          'Vegetable (ತರಕಾರಿ)': it.name,
          'English Name': it.englishName,
          'Total Qty': `${it.totalQty} ${it.unit}`,
          'Total Spend (₹)': it.totalCost,
          'Avg Rate (₹)': it.totalQty > 0 ? Number((it.totalCost / it.totalQty).toFixed(2)) : 0,
          'Times Bought': it.purchaseCount,
          'Days Bought': it.daysBought.join(', '),
          '% Share': parsedData.totals.spent > 0 ? ((it.totalCost / parsedData.totals.spent) * 100).toFixed(1) + '%' : '0%'
        }));
        XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(analysisRows), sanitizeSheetTabName(cfg.name, usedNames));
      }
    });

    // Export any custom sheets that items were assigned to
    const customBuckets = {};
    parsedData.days.forEach(day => {
      day.items.forEach(it => {
        if (it.sheetName && it.sheetName !== dailyCfgName && it.sheetName !== 'Daily Details' && it.sheetName !== 'Daily_Details') {
          if (!customBuckets[it.sheetName]) customBuckets[it.sheetName] = [];
          customBuckets[it.sheetName].push(buildItemRow(day, it));
        }
      });
    });

    Object.entries(customBuckets).forEach(([sheetTitle, rows]) => {
      XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rows), sanitizeSheetTabName(sheetTitle, usedNames));
    });

    const fileName = `VegBudget_${new Date().toISOString().split('T')[0]}.xlsx`;
    XLSX.writeFile(wb, fileName);
    showToast(t('exportSuccessExcel'), 's');
  } catch (err) {
    console.error(err);
    showToast(t('exportFailed', err.message), 'e');
  }
}

function exportPDF() {
  const hasStock = parsedData && Object.keys(parsedData.stockData || {}).length > 0;
  if (!parsedData || (parsedData.days.length === 0 && !hasStock)) {
    showToast(t('noData'), 'e');
    return;
  }
  if (!window.jspdf) {
    showToast(t('exportFailed', 'jsPDF library not loaded'), 'e');
    return;
  }

  try {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF('p', 'mm', 'a4');
    let yPos = 16;

    doc.setFontSize(16);
    doc.setTextColor(27, 122, 61);
    doc.text('Vegetarian Item Budget & Stock Report', 14, yPos);
    yPos += 7;

    doc.setFontSize(9);
    doc.setTextColor(100);
    doc.text(`Generated on: ${new Date().toLocaleString('en-IN')}`, 14, yPos);
    yPos += 8;

    doc.autoTable({
      startY: yPos,
      head: [['Total Given', 'Total Spent', 'Remaining Balance', 'Days', 'Items']],
      body: [[
        `Rs. ${parsedData.totals.given.toLocaleString('en-IN')}`,
        `Rs. ${parsedData.totals.spent.toLocaleString('en-IN')}`,
        `Rs. ${parsedData.totals.balance.toLocaleString('en-IN')}`,
        `${parsedData.days.length}`,
        `${parsedData.totals.itemsCount}`
      ]],
      theme: 'grid',
      headStyles: { fillColor: [27, 122, 61], textColor: 255, fontStyle: 'bold' },
      styles: { fontSize: 9.5, cellPadding: 3, halign: 'center' }
    });
    yPos = doc.lastAutoTable.finalY + 8;

    doc.setFontSize(12);
    doc.setTextColor(27, 122, 61);
    doc.text('Daily Spending & Cross-Verification Summary', 14, yPos);
    yPos += 4;

    calculateCarryoverSeries(parsedData.days, carryoverEnabled, 0);
    doc.autoTable({
      startY: yPos,
      head: [['Day', 'Date', 'Carry In', 'Given', 'Available', 'Spent', 'Final/Carry Out', 'Check']],
      body: parsedData.days.map(d => [
        d.dayEn || d.day,
        d.date || 'None',
        carryoverEnabled ? `Rs. ${(d.openingCarryover || 0).toLocaleString('en-IN')}` : '-',
        `Rs. ${d.givenAmount.toLocaleString('en-IN')}`,
        `Rs. ${(d.availableBudget ?? d.givenAmount).toLocaleString('en-IN')}`,
        `Rs. ${d.calculatedSpent.toLocaleString('en-IN')}`,
        `Rs. ${(carryoverEnabled ? (d.closingBalance ?? d.balance) : d.balance).toLocaleString('en-IN')}`,
        d.billMismatch ? 'Diff' : 'OK'
      ]),
      theme: 'striped',
      headStyles: { fillColor: [21, 101, 192], textColor: 255 },
      styles: { fontSize: 7.5 }
    });
    yPos = doc.lastAutoTable.finalY + 8;

    if (yPos > 235) { doc.addPage(); yPos = 16; }
    doc.setFontSize(12);
    doc.setTextColor(27, 122, 61);
    doc.text('Vegetable Purchase & Stock Breakdown', 14, yPos);
    yPos += 4;

    doc.autoTable({
      startY: yPos,
      head: [['#', 'Date', 'Vegetable', 'Bought', 'Consumed', 'Stock Left', 'Need Buy', 'Avg Rate', 'Restock Cost']],
      body: Object.values(parsedData.stockData).map((st, i) => [
        i + 1,
        st.date || 'None',
        st.englishName,
        `${st.totalBought} ${getUnitDisplay(st.unit, 'en')}`,
        `${st.consumed} ${getUnitDisplay(st.unit, 'en')}`,
        `${st.remaining} ${getUnitDisplay(st.unit, 'en')}`,
        st.needToBuy > 0 ? `${st.needToBuy} ${getUnitDisplay(st.unit, 'en')}` : 'OK',
        `Rs. ${st.avgPrice.toFixed(2)}`,
        st.needToBuy > 0 ? `Rs. ${st.restockCost.toLocaleString('en-IN')}` : '-'
      ]),
      theme: 'striped',
      headStyles: { fillColor: [27, 122, 61], textColor: 255 },
      styles: { fontSize: 7.5 }
    });

    doc.save(`Vegetable_Budget_${new Date().toISOString().split('T')[0]}.pdf`);
    showToast(t('exportSuccessPDF'), 's');
  } catch (err) {
    console.error(err);
    showToast(t('exportFailed', err.message), 'e');
  }
}

function exportTXT() {
  const hasStock = parsedData && Object.keys(parsedData.stockData || {}).length > 0;
  if (!parsedData || (parsedData.days.length === 0 && !hasStock)) {
    showToast(t('noData'), 'e');
    return;
  }

  try {
    const sep = '============================================================\n';
    const line = '------------------------------------------------------------\n';
    let txt = '';

    txt += sep;
    txt += '          ತರಕಾರಿ ಬಜೆಟ್ & ದಾಸ್ತಾನು ವರದಿ (VegBudget Report)\n';
    txt += `               Date: ${new Date().toLocaleDateString('en-IN')}\n`;
    txt += sep + '\n';

    txt += '[1] OVERALL SUMMARY (ಒಟ್ಟು ಸಾರಾಂಶ)\n' + line;
    txt += `• Total Given (ಒಟ್ಟು ಕೊಟ್ಟ ಹಣ)  : ₹${parsedData.totals.given.toLocaleString('en-IN')}\n`;
    txt += `• Total Spent (ಒಟ್ಟು ಖರ್ಚು)      : ₹${parsedData.totals.spent.toLocaleString('en-IN')}\n`;
    txt += `• Balance (ಒಟ್ಟು ಉಳಿಕೆ)         : ₹${parsedData.totals.balance.toLocaleString('en-IN')}\n`;
    txt += `• Days: ${parsedData.days.length} | Items: ${parsedData.totals.itemsCount}\n\n`;

    txt += '[2] DAILY BREAKDOWN & CARRYOVER (ದಿನವಾರ ವಿವರ)\n' + line;
    calculateCarryoverSeries(parsedData.days, carryoverEnabled, 0);
    parsedData.days.forEach(d => {
      const carryStr = carryoverEnabled ? `Carry In: ₹${d.openingCarryover || 0} | Avail: ₹${d.availableBudget ?? d.givenAmount} | Final: ₹${d.closingBalance ?? d.balance}` : `Balance: ₹${d.balance}`;
      txt += `▶ ${d.day} (${d.dayEn}) | Date: ${d.date || 'None'} | Given: ₹${d.givenAmount} | Spent: ₹${d.calculatedSpent} | ${carryStr}\n`;
      d.items.forEach((it, i) => {
        txt += `   ${String(i + 1).padStart(2, ' ')}. ${it.name} (${it.englishName}) : ${it.qty} ${it.unit} x ₹${it.unitPrice.toFixed(2)} = ₹${it.price}\n`;
      });
      if (d.remark) txt += `   [Note]: ${d.remark}\n`;
      txt += '\n';
    });

    txt += '[3] STOCK & RESTOCK PLAN (ದಾಸ್ತಾನು ಮತ್ತು ಮರು-ಖರೀದಿ)\n' + line;
    let totalRestock = 0;
    Object.values(parsedData.stockData).forEach(st => {
      const needStr = st.needToBuy > 0 ? `${st.needToBuy} ${st.unit} (Est ₹${st.restockCost})` : 'OK';
      totalRestock += st.restockCost;
      txt += `• [${st.date || 'None'}] ${st.name} (${st.englishName}): Bought ${st.totalBought} ${st.unit} | Used ${st.consumed} | Left ${st.remaining} | Need: ${needStr}\n`;
    });
    txt += line;
    txt += `Total Estimated Restock Cost: ₹${totalRestock.toLocaleString('en-IN')}\n`;
    txt += sep;

    const blob = new Blob([txt], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `VegBudget_Report_${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    showToast(t('exportSuccessTxt'), 's');
  } catch (err) {
    showToast(t('exportFailed', err.message), 'e');
  }
}

// ==================== LOCAL FOLDER STORAGE, CALENDAR & OVERALL SAVES ====================
function loadSavedRecordsFromStorage() {
  try {
    const raw = localStorage.getItem(SAVED_STORAGE_KEY);
    savedRecords = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(savedRecords)) savedRecords = [];
  } catch (e) {
    savedRecords = [];
  }
  try {
    const rawOv = localStorage.getItem(OVERALL_STORAGE_KEY);
    overallSaves = rawOv ? JSON.parse(rawOv) : [];
    if (!Array.isArray(overallSaves)) overallSaves = [];
  } catch (e) {
    overallSaves = [];
  }
}

async function initLocalDiskStore() {
  const api = window.vegBudgetStorage;
  if (!api || !api.isDesktop) {
    updateLocalFolderUI();
    return;
  }
  try {
    const res = await api.loadStore();
    if (res && res.info) {
      localStorageInfo = res.info;
    }
    if (res && res.ok && res.data) {
      const diskRecords = Array.isArray(res.data.records) ? res.data.records : [];
      const diskOverall = Array.isArray(res.data.overallSaves) ? res.data.overallSaves : [];

      // If disk store is empty on first launch, migrate existing localStorage records to disk save/ folder
      if (diskRecords.length === 0 && diskOverall.length === 0 && (savedRecords.length > 0 || overallSaves.length > 0)) {
        await api.saveStore({ carryoverEnabled, records: savedRecords, overallSaves });
      } else {
        savedRecords = diskRecords;
        overallSaves = diskOverall;
        if (typeof res.data.carryoverEnabled === 'boolean') {
          carryoverEnabled = res.data.carryoverEnabled;
          const coEl = document.getElementById('carryoverToggle');
          if (coEl) coEl.checked = carryoverEnabled;
          if (typeof localStorage !== 'undefined') {
            localStorage.setItem(CARRYOVER_PREF_KEY, String(carryoverEnabled));
          }
        }
        if (typeof localStorage !== 'undefined') {
          localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(savedRecords));
          localStorage.setItem(OVERALL_STORAGE_KEY, JSON.stringify(overallSaves));
        }
      }
    }
  } catch (err) {
    console.warn('Local disk store init warning:', err);
  }
  updateLocalFolderUI();
  recalculateAndRender();
}

function updateLocalFolderUI() {
  const pathEl = document.getElementById('localSaveFolderPath');
  const hintEl = document.getElementById('localSaveFolderHint');
  const actionsEl = document.getElementById('desktopFolderActions');
  const resetBtn = document.getElementById('btnResetSaveFolder');
  if (!pathEl) return;

  if (window.vegBudgetStorage && window.vegBudgetStorage.isDesktop && localStorageInfo.currentDir) {
    pathEl.textContent = localStorageInfo.currentDir;
    if (hintEl) hintEl.textContent = t('localFolderHint');
    if (actionsEl) actionsEl.style.display = 'flex';
    if (resetBtn) resetBtn.style.display = localStorageInfo.isCustom ? 'inline-flex' : 'none';
  } else {
    pathEl.textContent = 'Browser LocalStorage (save/ folder active in VegBudget-Manager.exe)';
    if (hintEl) hintEl.textContent = t('browserFolderHint');
    if (actionsEl) actionsEl.style.display = 'none';
  }
}

async function chooseLocalSaveFolder() {
  const api = window.vegBudgetStorage;
  if (!api || !api.isDesktop) return;
  const res = await api.chooseSaveFolder();
  if (!res || res.canceled) return;
  localStorageInfo = res.info || localStorageInfo;

  const newRecords = Array.isArray(res.data?.records) ? res.data.records : [];
  const newOverall = Array.isArray(res.data?.overallSaves) ? res.data.overallSaves : [];
  // Merge if the newly picked folder has existing files, otherwise copy current records into the chosen folder
  if (newRecords.length > 0 || newOverall.length > 0) {
    const existingIds = new Set(newRecords.map(r => r.id));
    savedRecords.forEach(r => { if (!existingIds.has(r.id)) newRecords.push(r); });
    const existingOvIds = new Set(newOverall.map(o => o.id));
    overallSaves.forEach(o => { if (!existingOvIds.has(o.id)) newOverall.push(o); });
    savedRecords = newRecords;
    overallSaves = newOverall;
  }
  persistSavedRecords();
  updateLocalFolderUI();
  recalculateAndRender();
  showToast(t('folderChangedMsg', localStorageInfo.currentDir), 's');
}

async function resetLocalSaveFolder() {
  const api = window.vegBudgetStorage;
  if (!api || !api.isDesktop) return;
  const res = await api.resetSaveFolder();
  if (res && res.info) localStorageInfo = res.info;
  if (res && res.data) {
    if (Array.isArray(res.data.records) && res.data.records.length > 0) {
      savedRecords = res.data.records;
    }
    if (Array.isArray(res.data.overallSaves) && res.data.overallSaves.length > 0) {
      overallSaves = res.data.overallSaves;
    }
  }
  persistSavedRecords();
  updateLocalFolderUI();
  recalculateAndRender();
  showToast(t('folderResetMsg', localStorageInfo.currentDir), 'i');
}

async function openLocalSaveFolder() {
  const api = window.vegBudgetStorage;
  if (!api || !api.isDesktop) return;
  await api.openSaveFolder();
}

function persistSavedRecords() {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(savedRecords));
      localStorage.setItem(OVERALL_STORAGE_KEY, JSON.stringify(overallSaves));
    }
  } catch (e) {
    showToast('Storage quota exceeded: ' + e.message, 'e');
  }
  const api = window.vegBudgetStorage;
  if (api && api.isDesktop) {
    api.saveStore({
      carryoverEnabled,
      records: savedRecords,
      overallSaves
    }).then(res => {
      if (res && res.info) {
        localStorageInfo = res.info;
        updateLocalFolderUI();
      }
      if (res && !res.ok) {
        showToast('Disk save failed: ' + (res.error || 'Unknown error'), 'e');
      }
    }).catch(err => {
      console.error('Disk save error:', err);
    });
  }
}

function initCalendarDefaults() {
  const todayISO = getTodayISO();
  calSelectedDateISO = todayISO;
  const dateEl = document.getElementById('saveRecordDate');
  if (dateEl && !dateEl.value) dateEl.value = todayISO;
}

function goToSaveCalendar() {
  switchTab('calendar');
  populateSaveScopeDropdown();
  const dateEl = document.getElementById('saveRecordDate');
  if (dateEl && parsedData.days.length === 1 && parsedData.days[0].date) {
    const iso = displayDateToISO(parsedData.days[0].date);
    if (iso) {
      dateEl.value = iso;
      calSelectedDateISO = iso;
      const [y, m] = iso.split('-').map(n => parseInt(n, 10));
      calViewYear = y;
      calViewMonth = m;
    }
  }
  renderCalendarTab();
}

function populateSaveScopeDropdown() {
  const sel = document.getElementById('saveRecordScope');
  if (!sel) return;
  const lang = getLang();
  const opts = [];
  opts.push(`<option value="all">${t('scopeAllDays', parsedData.days.length)}</option>`);
  parsedData.days.forEach((d, i) => {
    const dName = getDayDisplayName(d, lang);
    const dDate = d.date || t('dateNone');
    opts.push(`<option value="day_${i}">${t('scopeSingleDay', i + 1, escapeHtml(dName), escapeHtml(dDate))}</option>`);
  });
  sel.innerHTML = opts.join('');
}

function renderActiveRecordBanner() {
  const banner = document.getElementById('activeRecordBanner');
  const updateCalBtn = document.getElementById('btnUpdateLoadedInCal');
  if (!banner) return;
  const rec = activeSavedId ? savedRecords.find(r => r.id === activeSavedId) : null;
  if (!rec) {
    banner.style.display = 'none';
    if (updateCalBtn) updateCalBtn.style.display = 'none';
    return;
  }
  banner.style.display = 'flex';
  document.getElementById('activeRecordText').textContent = t('editingLoadedBanner', rec.name, rec.displayDate || isoToDisplayDate(rec.date));
  if (updateCalBtn) updateCalBtn.style.display = 'inline-flex';
}

function detachActiveRecord() {
  activeSavedId = null;
  clearInput();
}

function buildPayloadForScope(scopeVal, targetDateISO = '') {
  let daysToSave = JSON.parse(JSON.stringify(parsedData.days || []));
  let stockToSave = JSON.parse(JSON.stringify(parsedData.stockData || {}));

  if (scopeVal && scopeVal.startsWith('day_')) {
    const idx = parseInt(scopeVal.split('_')[1], 10);
    if (!isNaN(idx) && parsedData.days[idx]) {
      daysToSave = [JSON.parse(JSON.stringify(parsedData.days[idx]))];
      const aggSingle = calculateAggregations(daysToSave, {});
      stockToSave = aggSingle.stockData;
    }
  }
  const agg = calculateAggregations(daysToSave, stockToSave);
  let initCarry = getInitialCarryoverFromHistory(savedRecords, daysToSave, activeSavedId, carryoverEnabled);
  if (initCarry === 0 && targetDateISO && carryoverEnabled) {
    const rollups = computeHistoryRollups(savedRecords, true);
    for (const r of rollups.dailyRecords) {
      if (r.id !== activeSavedId && r.date && r.date < targetDateISO) {
        initCarry = r.finalBudget || 0;
      }
    }
  }
  calculateCarryoverSeries(daysToSave, carryoverEnabled, initCarry);
  const lastClosing = (carryoverEnabled && daysToSave.length > 0)
    ? (daysToSave[daysToSave.length - 1].closingBalance ?? agg.totals.balance)
    : agg.totals.balance;

  return {
    days: daysToSave,
    stockData: agg.stockData,
    itemSummary: agg.itemSummary,
    totals: {
      ...agg.totals,
      openingCarryover: initCarry,
      availableBudget: Math.round((initCarry + agg.totals.given) * 100) / 100,
      finalBalance: lastClosing
    },
    carryoverEnabled
  };
}

function saveCurrentToCalendar(overwriteLoaded = false) {
  const hasStock = Object.keys(parsedData.stockData || {}).length > 0;
  if ((!parsedData.days || parsedData.days.length === 0) && !hasStock) {
    showToast(t('noData'), 'e');
    return;
  }

  const nameInput = document.getElementById('saveRecordName');
  const dateInput = document.getElementById('saveRecordDate');
  const scopeInput = document.getElementById('saveRecordScope');
  const notesInput = document.getElementById('saveRecordNotes');

  const dateISO = (dateInput && dateInput.value) ? dateInput.value : getTodayISO();
  const displayDate = isoToDisplayDate(dateISO);
  const customName = (nameInput && nameInput.value.trim()) ? nameInput.value.trim() : `Budget ${displayDate}`;
  const notes = notesInput ? notesInput.value.trim() : '';
  const scopeVal = scopeInput ? scopeInput.value : 'all';
  const payload = buildPayloadForScope(scopeVal, dateISO);
  const nowISO = new Date().toISOString();

  if (overwriteLoaded && activeSavedId) {
    const idx = savedRecords.findIndex(r => r.id === activeSavedId);
    if (idx >= 0) {
      savedRecords[idx] = {
        ...savedRecords[idx],
        name: customName,
        date: dateISO,
        displayDate,
        notes,
        days: payload.days,
        stockData: payload.stockData,
        itemSummary: payload.itemSummary,
        totals: payload.totals,
        carryoverEnabled: payload.carryoverEnabled,
        updatedAt: nowISO
      };
      calSelectedDateISO = dateISO;
      persistSavedRecords();
      recalculateAndRender();
      showToast(t('updatedSuccessMsg', savedRecords[idx].name), 's');
      return;
    }
  }

  const newRec = {
    id: 'rec_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6),
    name: customName,
    date: dateISO,
    displayDate,
    notes,
    days: payload.days,
    stockData: payload.stockData,
    itemSummary: payload.itemSummary,
    totals: payload.totals,
    carryoverEnabled: payload.carryoverEnabled,
    createdAt: nowISO,
    updatedAt: nowISO
  };
  savedRecords.push(newRec);
  activeSavedId = newRec.id;
  calSelectedDateISO = dateISO;
  selectedDailyIds.add(newRec.id);
  if (nameInput) nameInput.value = '';
  if (notesInput) notesInput.value = '';
  persistSavedRecords();
  recalculateAndRender();
  showToast(t('savedSuccessMsg', newRec.name, displayDate), 's');
}

function updateActiveSavedRecord() {
  if (!activeSavedId) return;
  const idx = savedRecords.findIndex(r => r.id === activeSavedId);
  if (idx < 0) return;
  const payload = buildPayloadForScope('all', savedRecords[idx].date);
  savedRecords[idx] = {
    ...savedRecords[idx],
    days: payload.days,
    stockData: payload.stockData,
    itemSummary: payload.itemSummary,
    totals: payload.totals,
    carryoverEnabled: payload.carryoverEnabled,
    updatedAt: new Date().toISOString()
  };
  persistSavedRecords();
  recalculateAndRender();
  showToast(t('updatedSuccessMsg', savedRecords[idx].name), 's');
}

function openSavedRecord(id) {
  const rec = savedRecords.find(r => r.id === id);
  if (!rec) return;
  activeSavedId = rec.id;
  deletedStockKeys = new Set();
  parsedData.days = JSON.parse(JSON.stringify(rec.days || []));
  parsedData.stockData = JSON.parse(JSON.stringify(rec.stockData || {}));
  parsedData.unparsedLines = [];
  const agg = calculateAggregations(parsedData.days, parsedData.stockData);
  const initCarry = getSessionInitialCarryover(parsedData.days);
  calculateCarryoverSeries(parsedData.days, carryoverEnabled, initCarry);
  parsedData.totals = agg.totals;
  parsedData.itemSummary = agg.itemSummary;
  parsedData.stockData = agg.stockData;

  const nameEl = document.getElementById('saveRecordName');
  const dateEl = document.getElementById('saveRecordDate');
  const notesEl = document.getElementById('saveRecordNotes');
  if (nameEl) nameEl.value = rec.name;
  if (dateEl && rec.date) dateEl.value = rec.date;
  if (notesEl) notesEl.value = rec.notes || '';

  renderAllViews();
  switchTab(parsedData.days.length > 0 ? 'results' : 'stock');
  showToast(t('loadedSuccessMsg', rec.name, rec.displayDate || isoToDisplayDate(rec.date)), 's');
}

function openEditSavedModal(id) {
  const rec = savedRecords.find(r => r.id === id);
  if (!rec) return;
  document.getElementById('editSavedId').value = rec.id;
  document.getElementById('editSavedName').value = rec.name;
  document.getElementById('editSavedDate').value = rec.date || getTodayISO();
  document.getElementById('editSavedNotes').value = rec.notes || '';
  document.getElementById('editSavedModal').style.display = 'flex';
}

function saveEditedRecordMeta() {
  const id = document.getElementById('editSavedId').value;
  const rec = savedRecords.find(r => r.id === id);
  if (!rec) return;
  const newName = document.getElementById('editSavedName').value.trim() || rec.name;
  const newDate = document.getElementById('editSavedDate').value || rec.date;
  const newNotes = document.getElementById('editSavedNotes').value.trim();

  rec.name = newName;
  rec.date = newDate;
  rec.displayDate = isoToDisplayDate(newDate);
  rec.notes = newNotes;
  rec.updatedAt = new Date().toISOString();

  if (activeSavedId === rec.id) {
    const nameEl = document.getElementById('saveRecordName');
    const dateEl = document.getElementById('saveRecordDate');
    const notesEl = document.getElementById('saveRecordNotes');
    if (nameEl) nameEl.value = rec.name;
    if (dateEl) dateEl.value = rec.date;
    if (notesEl) notesEl.value = rec.notes;
  }

  persistSavedRecords();
  closeModal('editSavedModal');
  recalculateAndRender();
  showToast(t('updatedSuccessMsg', rec.name), 's');
}

function deleteSavedRecord(id) {
  const rec = savedRecords.find(r => r.id === id);
  if (!rec) return;
  if (!confirm(t('deleteRecordConfirm', rec.name))) return;
  savedRecords = savedRecords.filter(r => r.id !== id);
  selectedDailyIds.delete(id);
  if (activeSavedId === id) activeSavedId = null;
  persistSavedRecords();
  recalculateAndRender();
  showToast(t('deletedRecordMsg'), 'i');
}

function exportSavedBackupJSON() {
  const payload = {
    version: 2,
    exportedAt: new Date().toISOString(),
    carryoverEnabled,
    records: savedRecords,
    overallSaves
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `VegBudget_Backup_${getTodayISO()}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function importSavedBackupJSON(inputEl) {
  const file = inputEl.files && inputEl.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    try {
      const data = JSON.parse(e.target.result);
      const list = Array.isArray(data) ? data : (Array.isArray(data.records) ? data.records : []);
      const ovList = Array.isArray(data?.overallSaves) ? data.overallSaves : [];
      let added = 0;
      const existingIds = new Set(savedRecords.map(r => r.id));
      list.forEach(item => {
        if (item && item.name && item.date && !existingIds.has(item.id)) {
          savedRecords.push(item);
          existingIds.add(item.id);
          added++;
        }
      });
      const existingOvIds = new Set(overallSaves.map(o => o.id));
      ovList.forEach(ov => {
        if (ov && ov.id && !existingOvIds.has(ov.id)) {
          overallSaves.push(ov);
          existingOvIds.add(ov.id);
          added++;
        }
      });
      persistSavedRecords();
      recalculateAndRender();
      showToast(t('backupImportedMsg', added), 's');
    } catch (err) {
      showToast(t('exportFailed', err.message), 'e');
    }
    inputEl.value = '';
  };
  reader.readAsText(file);
}

function shiftCalendarMonth(delta) {
  calViewMonth += delta;
  if (calViewMonth < 1) {
    calViewMonth = 12;
    calViewYear -= 1;
  } else if (calViewMonth > 12) {
    calViewMonth = 1;
    calViewYear += 1;
  }
  renderCalendarGrid();
}

function jumpCalendarToday() {
  const now = new Date();
  calViewYear = now.getFullYear();
  calViewMonth = now.getMonth() + 1;
  const todayISO = getTodayISO();
  selectCalendarDate(todayISO);
}

function selectCalendarDate(isoDate) {
  calSelectedDateISO = isoDate;
  calFilterDateISO = isoDate;
  const dateEl = document.getElementById('saveRecordDate');
  if (dateEl) dateEl.value = isoDate;
  renderCalendarTab();
}

function clearCalendarDateFilter() {
  calFilterDateISO = '';
  renderCalendarTab();
}

function switchCalInspectorSubTab(subTab) {
  calInspectorSubTab = subTab;
  renderCalendarInspector();
}

function switchHistoryView(viewName) {
  activeHistoryView = viewName;
  ['daily', 'weekly', 'monthly', 'overall'].forEach(v => {
    const btn = document.getElementById(`histSubBtn-${v}`);
    const panel = document.getElementById(`histView-${v}`);
    if (btn) btn.classList.toggle('active', v === viewName);
    if (panel) panel.style.display = v === viewName ? 'block' : 'none';
  });
  const selBar = document.getElementById('historySelectionActions');
  if (selBar) selBar.style.display = viewName === 'overall' ? 'none' : 'flex';
  renderOverallCalcCard();
}

function renderCalendarTab() {
  updateLocalFolderUI();
  populateSaveScopeDropdown();
  renderCalendarGrid();
  renderCalendarInspector();
  renderSavedHistoryTables();
  renderOverallCalcCard();
}

function renderCalendarGrid() {
  const grid = document.getElementById('calendarGrid');
  const titleEl = document.getElementById('calMonthTitle');
  if (!grid || !titleEl) return;

  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'];
  titleEl.textContent = `${monthNames[calViewMonth - 1]} ${calViewYear}`;

  const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const cells = weekdays.map(w => `<div class="cal-weekday-head">${w}</div>`);

  const rollups = computeHistoryRollups(savedRecords, carryoverEnabled);
  const byDate = {};
  rollups.dailyRecords.forEach(r => {
    const d = r.date || '';
    if (!d) return;
    if (!byDate[d]) byDate[d] = [];
    byDate[d].push(r);
  });

  const firstDow = new Date(calViewYear, calViewMonth - 1, 1).getDay();
  const daysInMonth = new Date(calViewYear, calViewMonth, 0).getDate();
  const todayISO = getTodayISO();

  for (let i = 0; i < firstDow; i++) {
    cells.push('<div class="cal-day-cell empty"></div>');
  }

  for (let dayNum = 1; dayNum <= daysInMonth; dayNum++) {
    const iso = `${calViewYear}-${pad2(calViewMonth)}-${pad2(dayNum)}`;
    const recs = byDate[iso] || [];
    const classes = ['cal-day-cell'];
    if (recs.length > 0) classes.push('has-saved');
    if (iso === todayISO) classes.push('today');
    if (iso === calSelectedDateISO) classes.push('selected');

    let pillHtml = '';
    if (recs.length > 0) {
      const lastRec = recs[recs.length - 1];
      const shownBal = carryoverEnabled ? lastRec.finalBudget : recs.reduce((s, r) => s + (parseFloat(r.totals?.balance) || 0), 0);
      const cls = shownBal >= 0 ? 'pos' : 'neg';
      pillHtml = `<div class="cal-day-pill ${cls}">${t('savedRecordCount', recs.length)} • ₹${Math.round(shownBal).toLocaleString('en-IN')}</div>`;
    }

    cells.push(`
      <div class="${classes.join(' ')}" onclick="selectCalendarDate('${iso}')">
        <div class="cal-day-top"><span class="cal-day-num">${dayNum}</span></div>
        ${pillHtml}
      </div>
    `);
  }

  grid.innerHTML = cells.join('');
}

function renderCalendarInspector() {
  const box = document.getElementById('calendarDayInspector');
  if (!box) return;
  const targetISO = calSelectedDateISO || getTodayISO();
  const displayDate = isoToDisplayDate(targetISO);
  const lang = getLang();

  const rollups = computeHistoryRollups(savedRecords, carryoverEnabled);
  const recs = rollups.dailyRecords.filter(r => r.date === targetISO);

  if (recs.length === 0) {
    box.innerHTML = `
      <div class="cal-inspector-head">
        <strong><i class="fas fa-calendar-day"></i> ${t('calInspectorTitle', displayDate)}</strong>
      </div>
      <p class="sub-text" style="margin:0;">${t('calInspectorEmpty', displayDate)}</p>
    `;
    return;
  }

  const opening = recs[0].openingCarryover || 0;
  const given = recs.reduce((s, r) => s + (parseFloat(r.totals?.given) || 0), 0);
  const available = Math.round((opening + given) * 100) / 100;
  const spent = recs.reduce((s, r) => s + (parseFloat(r.totals?.spent) || 0), 0);
  const finalBal = carryoverEnabled
    ? recs[recs.length - 1].finalBudget
    : Math.round((given - spent) * 100) / 100;

  const allItems = [];
  const allDays = [];
  const allStocks = [];
  recs.forEach(r => {
    (r.days || []).forEach(d => {
      allDays.push({ recName: r.name, ...d });
      (d.items || []).forEach(it => allItems.push({ recName: r.name, dayName: getDayDisplayName(d, lang), ...it }));
    });
    Object.values(r.stockData || {}).forEach(st => allStocks.push({ recName: r.name, ...st }));
  });

  let detailHtml = '';
  if (calInspectorSubTab === 'transactions') {
    detailHtml = allItems.length === 0
      ? `<p class="sub-text">${t('noItems')}</p>`
      : `<div class="table-wrap"><table class="data-table"><thead><tr>
          <th>${t('thSNo')}</th><th>${t('colSavedName')}</th><th>${t('thItem')}</th>
          <th>${t('thQty')}</th><th>${t('thUnit')}</th><th>${t('thUnitPrice')}</th><th>${t('thPrice')}</th>
        </tr></thead><tbody>${allItems.map((it, idx) => `
          <tr>
            <td>${idx + 1}</td>
            <td><span class="tag-badge">${escapeHtml(it.recName)}</span></td>
            <td><strong>${escapeHtml(lang === 'en' ? (it.englishName || it.name) : it.name)}</strong></td>
            <td>${it.qty}</td>
            <td>${escapeHtml(getUnitDisplay(it.unit, lang))}</td>
            <td>₹${(parseFloat(it.unitPrice) || 0).toFixed(2)}</td>
            <td><strong>₹${(parseFloat(it.price) || 0).toLocaleString('en-IN')}</strong></td>
          </tr>`).join('')}</tbody></table></div>`;
  } else if (calInspectorSubTab === 'stocks') {
    detailHtml = allStocks.length === 0
      ? `<p class="sub-text">${t('noItems')}</p>`
      : `<div class="table-wrap"><table class="data-table"><thead><tr>
          <th>${t('colSavedName')}</th><th>${t('colVegetable')}</th><th>${t('colTotalBought')}</th>
          <th>${t('colConsumedToday')}</th><th>${t('colRemaining')}</th><th>${t('colNeedToBuy')}</th><th>${t('colStockStatus')}</th>
        </tr></thead><tbody>${allStocks.map(st => `
          <tr>
            <td><span class="tag-badge">${escapeHtml(st.recName)}</span></td>
            <td><strong>${escapeHtml(lang === 'en' ? (st.englishName || st.name) : st.name)}</strong></td>
            <td>${st.totalBought} ${escapeHtml(getUnitDisplay(st.unit, lang))}</td>
            <td>${st.consumed} ${escapeHtml(getUnitDisplay(st.unit, lang))}</td>
            <td><strong>${st.remaining} ${escapeHtml(getUnitDisplay(st.unit, lang))}</strong></td>
            <td>${st.needToBuy > 0 ? `${st.needToBuy} ${escapeHtml(getUnitDisplay(st.unit, lang))}` : '0'}</td>
            <td><span class="status-pill ${st.status === 'ok' ? 'match' : 'diff'}">${(st.status || 'ok').toUpperCase()}</span></td>
          </tr>`).join('')}</tbody></table></div>`;
  } else {
    detailHtml = `<div class="table-wrap"><table class="data-table"><thead><tr>
      <th>${t('colSavedName')}</th><th>${t('colCarryoverIn')}</th><th>${t('given')}</th>
      <th>${t('colAvailableBudget')}</th><th>${t('spent')}</th><th>${t('colCarryoverOut')}</th><th>${t('thActions')}</th>
    </tr></thead><tbody>${recs.map(r => `
      <tr>
        <td><strong>${escapeHtml(r.name)}</strong>${r.notes ? `<div class="sub-text">${escapeHtml(r.notes)}</div>` : ''}</td>
        <td>${carryoverEnabled ? `₹${r.openingCarryover.toLocaleString('en-IN')}` : '—'}</td>
        <td>₹${(r.totals?.given || 0).toLocaleString('en-IN')}</td>
        <td><strong>₹${r.availableBudget.toLocaleString('en-IN')}</strong></td>
        <td><strong>₹${(r.totals?.spent || 0).toLocaleString('en-IN')}</strong></td>
        <td style="color:${r.finalBudget >= 0 ? 'var(--primary)' : 'var(--danger)'}; font-weight:700;">₹${r.finalBudget.toLocaleString('en-IN')}</td>
        <td><button class="btn btn-xs btn-primary" onclick="openSavedRecord('${r.id}')"><i class="fas fa-folder-open"></i> ${t('btnOpenRecord')}</button></td>
      </tr>`).join('')}</tbody></table></div>`;
  }

  box.innerHTML = `
    <div class="cal-inspector-head">
      <strong><i class="fas fa-calendar-day"></i> ${t('calInspectorTitle', displayDate)} (${recs.length})</strong>
      <div style="display:flex; gap:0.4rem; flex-wrap:wrap;">
        ${recs.map(r => `<button class="btn btn-xs btn-primary" onclick="openSavedRecord('${r.id}')">
          <i class="fas fa-folder-open"></i> ${t('btnOpenRecord')}: ${escapeHtml(r.name)}
        </button>`).join('')}
      </div>
    </div>
    <div class="cal-inspector-metrics">
      <div class="cal-metric-pill"><span class="lbl">${t('colCarryoverIn')}</span><span class="val" style="color:var(--blue);">${carryoverEnabled ? `₹${opening.toLocaleString('en-IN')}` : '—'}</span></div>
      <div class="cal-metric-pill"><span class="lbl">${t('given')}</span><span class="val">₹${given.toLocaleString('en-IN')}</span></div>
      <div class="cal-metric-pill"><span class="lbl">${t('colAvailableBudget')}</span><span class="val">₹${available.toLocaleString('en-IN')}</span></div>
      <div class="cal-metric-pill"><span class="lbl">${t('spent')}</span><span class="val">₹${spent.toLocaleString('en-IN')}</span></div>
      <div class="cal-metric-pill"><span class="lbl">${t('colCarryoverOut')}</span><span class="val" style="color:${finalBal >= 0 ? 'var(--primary)' : 'var(--danger)'};">₹${finalBal.toLocaleString('en-IN')}</span></div>
    </div>
    <div class="mini-tabs">
      <button class="mini-tab-btn ${calInspectorSubTab === 'transactions' ? 'active' : ''}" onclick="switchCalInspectorSubTab('transactions')">
        <i class="fas fa-list"></i> ${t('calInspectorTransactions', allItems.length)}
      </button>
      <button class="mini-tab-btn ${calInspectorSubTab === 'stocks' ? 'active' : ''}" onclick="switchCalInspectorSubTab('stocks')">
        <i class="fas fa-boxes-stacked"></i> ${t('calInspectorStocks', allStocks.length)}
      </button>
      <button class="mini-tab-btn ${calInspectorSubTab === 'expenditure' ? 'active' : ''}" onclick="switchCalInspectorSubTab('expenditure')">
        <i class="fas fa-wallet"></i> ${t('calInspectorExpenditure')}
      </button>
    </div>
    ${detailHtml}
  `;
}

function toggleSelectDaily(id, checked) {
  if (checked) selectedDailyIds.add(id);
  else selectedDailyIds.delete(id);
  renderOverallCalcCard();
}

function toggleSelectWeek(weekKey, checked) {
  if (checked) selectedWeekKeys.add(weekKey);
  else selectedWeekKeys.delete(weekKey);
  renderOverallCalcCard();
}

function toggleSelectMonth(monthKey, checked) {
  if (checked) selectedMonthKeys.add(monthKey);
  else selectedMonthKeys.delete(monthKey);
  renderOverallCalcCard();
}

function selectAllInActiveHistory(checked) {
  const rollups = computeHistoryRollups(savedRecords, carryoverEnabled);
  if (activeHistoryView === 'daily') {
    const displayed = calFilterDateISO
      ? rollups.dailyRecords.filter(r => r.date === calFilterDateISO)
      : rollups.dailyRecords;
    displayed.forEach(r => {
      if (checked) selectedDailyIds.add(r.id);
      else selectedDailyIds.delete(r.id);
    });
  } else if (activeHistoryView === 'weekly') {
    rollups.weeklyRollups.forEach(w => {
      if (checked) selectedWeekKeys.add(w.weekKey);
      else selectedWeekKeys.delete(w.weekKey);
    });
  } else if (activeHistoryView === 'monthly') {
    rollups.monthlyRollups.forEach(m => {
      if (checked) selectedMonthKeys.add(m.monthKey);
      else selectedMonthKeys.delete(m.monthKey);
    });
  }
  renderSavedHistoryTables();
  renderOverallCalcCard();
}

function getSelectedRecordsForOverall() {
  const rollups = computeHistoryRollups(savedRecords, carryoverEnabled);
  if (activeHistoryView === 'weekly') {
    const ids = new Set();
    rollups.weeklyRollups.forEach(w => {
      if (selectedWeekKeys.has(w.weekKey)) (w.recordIds || []).forEach(id => ids.add(id));
    });
    return { periodType: 'weekly', records: rollups.dailyRecords.filter(r => ids.has(r.id)), periodCount: selectedWeekKeys.size };
  }
  if (activeHistoryView === 'monthly') {
    const ids = new Set();
    rollups.monthlyRollups.forEach(m => {
      if (selectedMonthKeys.has(m.monthKey)) (m.recordIds || []).forEach(id => ids.add(id));
    });
    return { periodType: 'monthly', records: rollups.dailyRecords.filter(r => ids.has(r.id)), periodCount: selectedMonthKeys.size };
  }
  return { periodType: 'daily', records: rollups.dailyRecords.filter(r => selectedDailyIds.has(r.id)), periodCount: selectedDailyIds.size };
}

function switchOverallPreviewSubTab(subTab) {
  overallPreviewSubTab = subTab;
  renderOverallCalcCard();
}

function renderOverallCalcCard() {
  const body = document.getElementById('overallCalcBody');
  const badge = document.getElementById('overallSelectedBadge');
  if (!body) return;

  const { periodType, records } = getSelectedRecordsForOverall();
  const calc = computeOverallCalculation(records, carryoverEnabled);
  if (badge) {
    badge.textContent = t('overallSelectedBadge', calc.recordsCount, periodType.toUpperCase());
  }

  if (calc.recordsCount === 0) {
    body.innerHTML = `<p class="sub-text" style="margin:0;">${t('overallNoneSelected')}</p>`;
    return;
  }

  const lang = getLang();
  const itemsHtml = calc.items.length === 0
    ? `<p class="sub-text">${t('noItems')}</p>`
    : `<div class="table-wrap"><table class="data-table"><thead><tr>
        <th>${t('thSNo')}</th><th>${t('colVegetable')}</th><th>${t('colTotalBought')}</th>
        <th>${t('thPrice')}</th><th>${t('colUnitRate')}</th><th>${t('colTimesBought')}</th><th>${t('colBudgetShare')}</th>
      </tr></thead><tbody>${calc.items.map((it, idx) => `
        <tr>
          <td>${idx + 1}</td>
          <td><strong>${escapeHtml(lang === 'en' ? (it.englishName || it.name) : it.name)}</strong></td>
          <td>${it.totalQty} ${escapeHtml(getUnitDisplay(it.unit, lang))}</td>
          <td><strong>₹${it.totalCost.toLocaleString('en-IN')}</strong></td>
          <td>₹${it.avgRate.toFixed(2)}</td>
          <td>${it.purchaseCount}</td>
          <td>${it.sharePct}%</td>
        </tr>`).join('')}</tbody></table></div>`;

  const stockHtml = calc.stocks.length === 0
    ? `<p class="sub-text">${t('noItems')}</p>`
    : `<div class="table-wrap"><table class="data-table"><thead><tr>
        <th>${t('thSNo')}</th><th>${t('colVegetable')}</th><th>${t('colTotalBought')}</th>
        <th>${t('colConsumedToday')}</th><th>${t('colRemaining')}</th><th>${t('colNeedToBuy')}</th><th>${t('colEstCost')}</th>
      </tr></thead><tbody>${calc.stocks.map((st, idx) => `
        <tr>
          <td>${idx + 1}</td>
          <td><strong>${escapeHtml(lang === 'en' ? (st.englishName || st.name) : st.name)}</strong></td>
          <td>${st.totalBought} ${escapeHtml(getUnitDisplay(st.unit, lang))}</td>
          <td>${st.consumed} ${escapeHtml(getUnitDisplay(st.unit, lang))}</td>
          <td><strong>${st.remaining} ${escapeHtml(getUnitDisplay(st.unit, lang))}</strong></td>
          <td>${st.needToBuy} ${escapeHtml(getUnitDisplay(st.unit, lang))}</td>
          <td>₹${st.restockCost.toLocaleString('en-IN')}</td>
        </tr>`).join('')}</tbody></table></div>`;

  body.innerHTML = `
    <div class="cal-inspector-metrics">
      <div class="cal-metric-pill"><span class="lbl">${t('colDateRange')}</span><span class="val" style="font-size:0.86rem;">${escapeHtml(calc.dateRange)}</span></div>
      <div class="cal-metric-pill"><span class="lbl">${t('colCarryoverIn')}</span><span class="val" style="color:var(--blue);">${carryoverEnabled ? `₹${calc.openingCarryover.toLocaleString('en-IN')}` : '—'}</span></div>
      <div class="cal-metric-pill"><span class="lbl">${t('given')}</span><span class="val">₹${calc.totalGiven.toLocaleString('en-IN')}</span></div>
      <div class="cal-metric-pill"><span class="lbl">${t('colAvailableBudget')}</span><span class="val">₹${calc.totalAvailable.toLocaleString('en-IN')}</span></div>
      <div class="cal-metric-pill"><span class="lbl">${t('spent')}</span><span class="val">₹${calc.totalSpent.toLocaleString('en-IN')}</span></div>
      <div class="cal-metric-pill"><span class="lbl">${t('colCarryoverOut')}</span><span class="val" style="color:${calc.finalBalance >= 0 ? 'var(--primary)' : 'var(--danger)'};">₹${calc.finalBalance.toLocaleString('en-IN')}</span></div>
    </div>

    <div class="overall-save-row">
      <div class="form-group" style="flex:1; min-width:220px; margin:0;">
        <label data-t="overallSaveNameLabel">${t('overallSaveNameLabel')}</label>
        <input type="text" id="overallSaveName" class="form-control" placeholder="${escapeHtml(t('overallSaveNamePlaceholder'))}">
      </div>
      <div class="form-group" style="flex:1; min-width:180px; margin:0;">
        <label data-t="saveRecordNotesLabel">${t('saveRecordNotesLabel')}</label>
        <input type="text" id="overallSaveNotes" class="form-control" placeholder="${escapeHtml(t('saveRecordNotesPlaceholder'))}">
      </div>
      <button class="btn btn-primary" onclick="saveOverallCalculation()">
        <i class="fas fa-floppy-disk"></i> ${t('btnSaveOverall')}
      </button>
      <button class="btn btn-outline" onclick="exportSelectedOverallExcel()">
        <i class="fas fa-file-excel"></i> ${t('btnExportOverallExcel')}
      </button>
    </div>

    <div class="mini-tabs">
      <button class="mini-tab-btn ${overallPreviewSubTab === 'items' ? 'active' : ''}" onclick="switchOverallPreviewSubTab('items')">
        <i class="fas fa-carrot"></i> ${t('overallItemsTab', calc.items.length)}
      </button>
      <button class="mini-tab-btn ${overallPreviewSubTab === 'stocks' ? 'active' : ''}" onclick="switchOverallPreviewSubTab('stocks')">
        <i class="fas fa-warehouse"></i> ${t('overallStockTab', calc.stocks.length)}
      </button>
    </div>
    ${overallPreviewSubTab === 'stocks' ? stockHtml : itemsHtml}
  `;
}

function saveOverallCalculation() {
  const { periodType, records } = getSelectedRecordsForOverall();
  const calc = computeOverallCalculation(records, carryoverEnabled);
  if (calc.recordsCount === 0) {
    showToast(t('overallNoneSelected'), 'e');
    return;
  }
  const nameEl = document.getElementById('overallSaveName');
  const notesEl = document.getElementById('overallSaveNotes');
  const defaultTitle = `${periodType.toUpperCase()} Overall (${calc.dateRange})`;
  const name = (nameEl && nameEl.value.trim()) ? nameEl.value.trim() : defaultTitle;
  const notes = notesEl ? notesEl.value.trim() : '';

  const entry = {
    id: 'ovr_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6),
    name,
    notes,
    periodType,
    recordIds: records.map(r => r.id),
    carryoverEnabled,
    ...calc,
    createdAt: new Date().toISOString()
  };
  overallSaves.unshift(entry);
  if (nameEl) nameEl.value = '';
  if (notesEl) notesEl.value = '';
  persistSavedRecords();
  renderSavedOverallTable();
  switchHistoryView('overall');
  showToast(t('overallSavedSuccess', entry.name), 's');
}

function exportOverallSummaryToExcel(summaryObj) {
  if (typeof XLSX === 'undefined') {
    showToast(t('exportFailed', 'XLSX library not loaded'), 'e');
    return;
  }
  const wb = XLSX.utils.book_new();
  const summarySheet = [{
    'Name': summaryObj.name,
    'Type': summaryObj.periodType,
    'Date Range': summaryObj.dateRange,
    'Records Count': summaryObj.recordsCount,
    'Days Count': summaryObj.daysCount,
    'Opening Carryover (₹)': summaryObj.openingCarryover,
    'Total Given (₹)': summaryObj.totalGiven,
    'Total Available (₹)': summaryObj.totalAvailable,
    'Total Spent (₹)': summaryObj.totalSpent,
    'Period Net (₹)': summaryObj.periodNet,
    'Final Balance (₹)': summaryObj.finalBalance
  }];
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(summarySheet), 'Overall_Summary');

  const itemRows = (summaryObj.items || []).map(it => ({
    'Vegetable (ತರಕಾರಿ)': it.name,
    'English Name': it.englishName,
    'Total Qty': it.totalQty,
    'Unit': it.unit,
    'Total Spend (₹)': it.totalCost,
    'Avg Rate (₹)': it.avgRate,
    'Times Bought': it.purchaseCount,
    '% Share': `${it.sharePct}%`
  }));
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(itemRows), 'Calculated_Items');

  const stockRows = (summaryObj.stocks || []).map(st => ({
    'Vegetable (ತರಕಾರಿ)': st.name,
    'English Name': st.englishName,
    'Unit': st.unit,
    'Total Bought': st.totalBought,
    'Consumed': st.consumed,
    'Remaining': st.remaining,
    'Min Level': st.minStock,
    'Need to Buy': st.needToBuy,
    'Restock Cost (₹)': st.restockCost
  }));
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(stockRows), 'Combined_Stocks');

  const safeName = String(summaryObj.name || 'Overall').replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 32);
  XLSX.writeFile(wb, `VegBudget_${safeName}_${getTodayISO()}.xlsx`);
  showToast(t('exportSuccessExcel'), 's');
}

function exportSelectedOverallExcel() {
  const { periodType, records } = getSelectedRecordsForOverall();
  const calc = computeOverallCalculation(records, carryoverEnabled);
  if (calc.recordsCount === 0) {
    showToast(t('overallNoneSelected'), 'e');
    return;
  }
  const nameEl = document.getElementById('overallSaveName');
  const name = (nameEl && nameEl.value.trim()) ? nameEl.value.trim() : `${periodType}_Overall`;
  exportOverallSummaryToExcel({ name, periodType, ...calc });
}

function exportSavedOverallExcel(id) {
  const ov = overallSaves.find(o => o.id === id);
  if (!ov) return;
  exportOverallSummaryToExcel(ov);
}

function viewOverallSummary(id) {
  const ov = overallSaves.find(o => o.id === id);
  if (!ov) return;
  const lang = getLang();
  document.getElementById('overallDetailTitle').textContent = `${ov.name} (${ov.dateRange})`;
  document.getElementById('overallDetailBody').innerHTML = `
    <div class="cal-inspector-metrics">
      <div class="cal-metric-pill"><span class="lbl">${t('colPeriodType')}</span><span class="val">${escapeHtml((ov.periodType || 'overall').toUpperCase())}</span></div>
      <div class="cal-metric-pill"><span class="lbl">${t('colCarryoverIn')}</span><span class="val" style="color:var(--blue);">₹${(ov.openingCarryover || 0).toLocaleString('en-IN')}</span></div>
      <div class="cal-metric-pill"><span class="lbl">${t('given')}</span><span class="val">₹${(ov.totalGiven || 0).toLocaleString('en-IN')}</span></div>
      <div class="cal-metric-pill"><span class="lbl">${t('colAvailableBudget')}</span><span class="val">₹${(ov.totalAvailable || 0).toLocaleString('en-IN')}</span></div>
      <div class="cal-metric-pill"><span class="lbl">${t('spent')}</span><span class="val">₹${(ov.totalSpent || 0).toLocaleString('en-IN')}</span></div>
      <div class="cal-metric-pill"><span class="lbl">${t('colCarryoverOut')}</span><span class="val" style="color:var(--primary);">₹${(ov.finalBalance || 0).toLocaleString('en-IN')}</span></div>
    </div>
    ${ov.notes ? `<p class="sub-text">${escapeHtml(ov.notes)}</p>` : ''}
    <h4 style="margin:0.75rem 0 0.4rem;">${t('overallItemsTab', (ov.items || []).length)}</h4>
    <div class="table-wrap"><table class="data-table"><thead><tr>
      <th>${t('thSNo')}</th><th>${t('colVegetable')}</th><th>${t('colTotalBought')}</th>
      <th>${t('thPrice')}</th><th>${t('colUnitRate')}</th><th>${t('colBudgetShare')}</th>
    </tr></thead><tbody>${(ov.items || []).map((it, i) => `
      <tr>
        <td>${i + 1}</td>
        <td><strong>${escapeHtml(lang === 'en' ? (it.englishName || it.name) : it.name)}</strong></td>
        <td>${it.totalQty} ${escapeHtml(getUnitDisplay(it.unit, lang))}</td>
        <td><strong>₹${(it.totalCost || 0).toLocaleString('en-IN')}</strong></td>
        <td>₹${(it.avgRate || 0).toFixed(2)}</td>
        <td>${it.sharePct || 0}%</td>
      </tr>`).join('')}</tbody></table></div>
  `;
  document.getElementById('overallDetailModal').style.display = 'flex';
}

function deleteOverallSummary(id) {
  const ov = overallSaves.find(o => o.id === id);
  if (!ov) return;
  if (!confirm(t('deleteOverallConfirm', ov.name))) return;
  overallSaves = overallSaves.filter(o => o.id !== id);
  persistSavedRecords();
  renderSavedOverallTable();
  showToast(t('deletedOverallMsg'), 'i');
}

function renderSavedOverallTable() {
  const ovBody = document.getElementById('savedOverallTableBody');
  if (!ovBody) return;
  if (overallSaves.length === 0) {
    ovBody.innerHTML = `<tr><td colspan="10" style="text-align:center; padding:1.8rem; color:var(--text-muted);">${t('noOverallSaved')}</td></tr>`;
    return;
  }
  ovBody.innerHTML = overallSaves.map(ov => `
    <tr>
      <td>
        <strong>${escapeHtml(ov.name)}</strong>
        ${ov.notes ? `<div class="sub-text">${escapeHtml(ov.notes)}</div>` : ''}
      </td>
      <td><span class="tag-badge">${escapeHtml((ov.periodType || 'overall').toUpperCase())}</span></td>
      <td>${escapeHtml(ov.dateRange || '')}</td>
      <td>${ov.recordsCount || 0} / ${(ov.items || []).length} ${t('items')}</td>
      <td style="color:${(ov.openingCarryover || 0) >= 0 ? 'var(--blue)' : 'var(--danger)'};">₹${(ov.openingCarryover || 0).toLocaleString('en-IN')}</td>
      <td>₹${(ov.totalGiven || 0).toLocaleString('en-IN')}</td>
      <td><strong>₹${(ov.totalAvailable || 0).toLocaleString('en-IN')}</strong></td>
      <td><strong>₹${(ov.totalSpent || 0).toLocaleString('en-IN')}</strong></td>
      <td style="color:${(ov.finalBalance || 0) >= 0 ? 'var(--primary)' : 'var(--danger)'}; font-weight:700;">₹${(ov.finalBalance || 0).toLocaleString('en-IN')}</td>
      <td>
        <div class="action-cell">
          <button class="btn btn-xs btn-primary" onclick="viewOverallSummary('${ov.id}')">
            <i class="fas fa-eye"></i> ${t('btnViewOverall')}
          </button>
          <button class="icon-btn" onclick="exportSavedOverallExcel('${ov.id}')" title="${t('exportExcel')}">
            <i class="fas fa-file-excel"></i>
          </button>
          <button class="icon-btn del" onclick="deleteOverallSummary('${ov.id}')" title="${t('btnDelete')}">
            <i class="fas fa-trash"></i>
          </button>
        </div>
      </td>
    </tr>
  `).join('');
}

function renderSavedHistoryTables() {
  const rollups = computeHistoryRollups(savedRecords, carryoverEnabled);
  const { dailyRecords, weeklyRollups, monthlyRollups } = rollups;

  // Top 3 Final Budget Summary Cards (Day / Week / Month)
  const latestDay = dailyRecords[dailyRecords.length - 1];
  const latestWeek = weeklyRollups[weeklyRollups.length - 1];
  const latestMonth = monthlyRollups[monthlyRollups.length - 1];

  document.getElementById('histDayFinalVal').textContent = latestDay ? `₹${latestDay.finalBudget.toLocaleString('en-IN')}` : '₹0';
  document.getElementById('histDayFinalSub').textContent = latestDay ? `${latestDay.name} (${latestDay.displayDate})` : t('dateNone');

  document.getElementById('histWeekFinalVal').textContent = latestWeek ? `₹${latestWeek.finalBudget.toLocaleString('en-IN')}` : '₹0';
  document.getElementById('histWeekFinalSub').textContent = latestWeek ? latestWeek.label : t('dateNone');

  document.getElementById('histMonthFinalVal').textContent = latestMonth ? `₹${latestMonth.finalBudget.toLocaleString('en-IN')}` : '₹0';
  document.getElementById('histMonthFinalSub').textContent = latestMonth ? latestMonth.label : t('dateNone');

  const filterBadge = document.getElementById('calDateFilterBadge');
  const showAllBtn = document.getElementById('btnShowAllDates');
  let displayedDaily = dailyRecords;
  if (calFilterDateISO) {
    displayedDaily = dailyRecords.filter(r => r.date === calFilterDateISO);
    if (filterBadge) {
      filterBadge.style.display = 'inline-block';
      filterBadge.textContent = t('calSelectedDateBadge', isoToDisplayDate(calFilterDateISO));
    }
    if (showAllBtn) showAllBtn.style.display = 'inline-flex';
  } else {
    if (filterBadge) filterBadge.style.display = 'none';
    if (showAllBtn) showAllBtn.style.display = 'none';
  }

  // Daily Saved Table
  const dailyBody = document.getElementById('savedDailyTableBody');
  if (displayedDaily.length === 0) {
    const emptyMsg = calFilterDateISO ? t('noSavedForDate', isoToDisplayDate(calFilterDateISO)) : t('noSavedRecords');
    dailyBody.innerHTML = `<tr><td colspan="10" style="text-align:center; padding:1.8rem; color:var(--text-muted);">${emptyMsg}</td></tr>`;
  } else {
    dailyBody.innerHTML = displayedDaily.map(r => `
      <tr>
        <td><input type="checkbox" ${selectedDailyIds.has(r.id) ? 'checked' : ''} onchange="toggleSelectDaily('${r.id}', this.checked)"></td>
        <td><span class="tag-badge" style="background:var(--blue-light); color:var(--blue);">${escapeHtml(r.displayDate || isoToDisplayDate(r.date))}</span></td>
        <td>
          <strong>${escapeHtml(r.name)}</strong>
          ${r.notes ? `<div class="sub-text">${escapeHtml(r.notes)}</div>` : ''}
        </td>
        <td>${(r.days || []).length} ${t('day')} / ${r.totals?.itemsCount || 0} ${t('items')}</td>
        <td style="color:${r.openingCarryover >= 0 ? 'var(--blue)' : 'var(--danger)'};">${carryoverEnabled ? `₹${r.openingCarryover.toLocaleString('en-IN')}` : '—'}</td>
        <td>₹${(r.totals?.given || 0).toLocaleString('en-IN')}</td>
        <td><strong>₹${r.availableBudget.toLocaleString('en-IN')}</strong></td>
        <td><strong>₹${(r.totals?.spent || 0).toLocaleString('en-IN')}</strong></td>
        <td style="color:${r.finalBudget >= 0 ? 'var(--primary)' : 'var(--danger)'}; font-weight:700;">₹${r.finalBudget.toLocaleString('en-IN')}</td>
        <td>
          <div class="action-cell">
            <button class="btn btn-xs btn-primary" onclick="openSavedRecord('${r.id}')" title="${t('btnOpenRecord')}">
              <i class="fas fa-folder-open"></i> ${t('btnOpenRecord')}
            </button>
            <button class="icon-btn" onclick="openEditSavedModal('${r.id}')" title="${t('btnEditRecordMeta')}">
              <i class="fas fa-pen"></i>
            </button>
            <button class="icon-btn del" onclick="deleteSavedRecord('${r.id}')" title="${t('btnDelete')}">
              <i class="fas fa-trash"></i>
            </button>
          </div>
        </td>
      </tr>
    `).join('');
  }

  // Weekly Final Table
  const weekBody = document.getElementById('savedWeeklyTableBody');
  if (weeklyRollups.length === 0) {
    weekBody.innerHTML = `<tr><td colspan="9" style="text-align:center; padding:1.8rem; color:var(--text-muted);">${t('noSavedRecords')}</td></tr>`;
  } else {
    weekBody.innerHTML = weeklyRollups.map(w => `
      <tr>
        <td><input type="checkbox" ${selectedWeekKeys.has(w.weekKey) ? 'checked' : ''} onchange="toggleSelectWeek('${w.weekKey}', this.checked)"></td>
        <td><strong>${escapeHtml(w.label)}</strong></td>
        <td>${w.count}</td>
        <td style="color:${w.openingCarryover >= 0 ? 'var(--blue)' : 'var(--danger)'};">${carryoverEnabled ? `₹${w.openingCarryover.toLocaleString('en-IN')}` : '—'}</td>
        <td>₹${w.given.toLocaleString('en-IN')}</td>
        <td><strong>₹${w.availableBudget.toLocaleString('en-IN')}</strong></td>
        <td><strong>₹${w.spent.toLocaleString('en-IN')}</strong></td>
        <td style="color:${w.dayNet >= 0 ? 'var(--text-mid)' : 'var(--danger)'};">₹${w.dayNet.toLocaleString('en-IN')}</td>
        <td style="color:${w.finalBudget >= 0 ? 'var(--primary)' : 'var(--danger)'}; font-weight:700;">₹${w.finalBudget.toLocaleString('en-IN')}</td>
      </tr>
    `).join('');
  }

  // Monthly Final Table
  const monthBody = document.getElementById('savedMonthlyTableBody');
  if (monthlyRollups.length === 0) {
    monthBody.innerHTML = `<tr><td colspan="9" style="text-align:center; padding:1.8rem; color:var(--text-muted);">${t('noSavedRecords')}</td></tr>`;
  } else {
    monthBody.innerHTML = monthlyRollups.map(m => `
      <tr>
        <td><input type="checkbox" ${selectedMonthKeys.has(m.monthKey) ? 'checked' : ''} onchange="toggleSelectMonth('${m.monthKey}', this.checked)"></td>
        <td><strong>${escapeHtml(m.label)}</strong></td>
        <td>${m.count}</td>
        <td style="color:${m.openingCarryover >= 0 ? 'var(--blue)' : 'var(--danger)'};">${carryoverEnabled ? `₹${m.openingCarryover.toLocaleString('en-IN')}` : '—'}</td>
        <td>₹${m.given.toLocaleString('en-IN')}</td>
        <td><strong>₹${m.availableBudget.toLocaleString('en-IN')}</strong></td>
        <td><strong>₹${m.spent.toLocaleString('en-IN')}</strong></td>
        <td style="color:${m.dayNet >= 0 ? 'var(--text-mid)' : 'var(--danger)'};">₹${m.dayNet.toLocaleString('en-IN')}</td>
        <td style="color:${m.finalBudget >= 0 ? 'var(--primary)' : 'var(--danger)'}; font-weight:700;">₹${m.finalBudget.toLocaleString('en-IN')}</td>
      </tr>
    `).join('');
  }

  renderSavedOverallTable();
}

// ==================== CLEAR ====================
function clearInput() {
  document.getElementById('messageInput').value = '';
  activeSavedId = null;
  deletedStockKeys = new Set();
  currentStockDateFilter = 'all';
  parsedData = {
    days: [],
    unparsedLines: [],
    detectedLanguage: 'kn',
    totals: { given: 0, spent: 0, balance: 0, itemsCount: 0, mismatchDays: 0 },
    itemSummary: {},
    stockData: {}
  };
  renderAllViews();
  showToast(t('clearedMsg'), 'i');
}
