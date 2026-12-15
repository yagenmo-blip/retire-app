/**
 * ============================================================================
 * 3. UTILITY FUNCTIONS (ISRAELI ID VALIDATION, DATES, FORMATTING)
 * ============================================================================
 */
function validateIsraeliID(id) {
  const str = String(id || '').trim();
  if (!/^\d{5,9}$/.test(str)) return false;
  const padded = str.padStart(9, '0');
  let sum = 0;
  for (let i = 0; i < 9; i++) {
    let num = Number(padded[i]) * ((i % 2) + 1);
    if (num > 9) num -= 9;
    sum += num;
  }
  return sum % 10 === 0;
}

function addDaysToDateStr(baseDateStr, offsetDays) {
  const [y, m, d] = baseDateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + Number(offsetDays));
  const yyyy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  const dd = String(dt.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function diffCalendarDays(targetDateStr, baseDateObj = new Date()) {
  const [y, m, d] = targetDateStr.split('-').map(Number);
  const target = new Date(y, m - 1, d);
  const today = new Date(baseDateObj.getFullYear(), baseDateObj.getMonth(), baseDateObj.getDate());
  return Math.round((target - today) / (1000 * 60 * 60 * 24));
}

function formatHebrewDate(dateStr) {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-');
  return `${d}/${m}/${y}`;
}

function formatBytes(bytes) {
  if (!bytes) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

function escapeHTML(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function showToast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  const colors = type === 'error'
    ? 'bg-red-600 text-white'
    : type === 'info'
    ? 'bg-navy text-white'
    : 'bg-tealbrand text-white';
  toast.className = `${colors} px-4 py-3 rounded-xl shadow-lg text-sm font-semibold flex items-center justify-between gap-3 animate-fade pointer-events-auto`;
  toast.innerHTML = `<span>${escapeHTML(message)}</span>`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transition = 'opacity 0.25s';
    setTimeout(() => toast.remove(), 260);
  }, 3000);
}

function copyTextToClipboard(text) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand('copy');
    showToast('הפרטים הועתקו ללוח בהצלחה!');
  } catch (err) {
    showToast('לא ניתן להעתיק אוטומטית', 'error');
  }
  document.body.removeChild(ta);
}

