/**
 * ============================================================================
 * 6. MAIN SHELL: HOME SCREEN, PAGE HEADERS & BOTTOM TAB BAR
 * ============================================================================
 */

// Small text colour per category (used on cards)
const CATEGORY_COLOR = {
  'מול המעסיק': '#2D5B9A',
  'מיסוי ופנסיה': '#1E7B4F',
  'ביטוח לאומי': '#4A3B96',
  'ביטוחים ובריאות': '#8A4B00',
  'היום שאחרי': '#0F3C8F'
};

const HE_MONTHS_SHORT = ['ינו׳', 'פבר׳', 'מרץ', 'אפר׳', 'מאי', 'יוני', 'יולי', 'אוג׳', 'ספט׳', 'אוק׳', 'נוב׳', 'דצמ׳'];

function formatDotDate(dateStr) {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-');
  return `${d}.${m}.${y}`;
}

function daysWord(n) {
  return n === 1 ? 'יום אחד' : `${n} ימים`;
}

// Status pill for a task: text + colours
// Same wording as the original timeline badge, in the new colours
function getTaskPill(task) {
  const badge = State.getTaskTimelineBadge(task);
  const colors = {
    done: { fg: '#1E7B4F', bg: '#E3F2EA' },
    not_relevant: { fg: '#566079', bg: '#EDF0F6' },
    overdue: { fg: '#B3261E', bg: '#FBE9E7' },
    urgent: { fg: '#8A4B00', bg: '#FDF1DC' },
    upcoming: { fg: '#0F3C8F', bg: '#E8EEFA' }
  };
  return { text: badge.text, ...(colors[badge.type] || colors.upcoming) };
}

function pillHTML(pill) {
  return `<span class="shrink-0 text-[11px] font-bold px-2 py-1 rounded-full whitespace-nowrap" style="color:${pill.fg};background:${pill.bg}">${pill.text}</span>`;
}

function getInitials(name) {
  const parts = (name || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].charAt(0);
  return `${parts[0].charAt(0)}״${parts[parts.length - 1].charAt(0)}`;
}

const ICONS = {
  home: '<path d="M3 11l9-7 9 7v9a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z"/>',
  tasks: '<path d="M9 6h11M9 12h11M9 18h11M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2"/>',
  folder: '<path d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
  check: '<path d="M5 12l5 5L20 7"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>'
};

function icon(name, size = 22, stroke = 'currentColor', width = 2) {
  return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round">${ICONS[name]}</svg>`;
}

function renderApp() {
  if (!State.profile || State.forceOnboarding) {
    renderOnboarding();
    return;
  }

  // Keep focus & caret in a text field across re-renders (search boxes)
  const active = document.activeElement;
  const focusId = active && active.id ? active.id : null;
  const caret = focusId && typeof active.selectionStart === 'number' ? active.selectionStart : null;

  const app = document.getElementById('app');
  const kpis = State.getKPIs();
  const tab = State.activeTab;

  const content =
    tab === 'tasks' ? renderTasksTab(kpis) :
    tab === 'vault' ? renderVaultTab() :
    tab === 'backup' ? renderSettingsTab() :
    renderHomeTab(kpis);

  const showFab = tab === 'home' || tab === 'tasks';

  app.innerHTML = `
    ${renderTopHeader()}
    <main class="flex-1 w-full max-w-3xl mx-auto px-5 pt-4 pb-32">
      ${content}
      <footer class="mt-10 text-center text-xs text-muted font-semibold">
        פותח ע"י משה יגן
      </footer>
    </main>

    ${showFab ? `
      <div class="fixed bottom-[92px] inset-x-0 z-30 pointer-events-none">
        <div class="max-w-3xl mx-auto px-5 flex justify-end">
          <button onclick="openAddTaskModal()" aria-label="הוספת משימה" title="הוספת משימה"
            class="pointer-events-auto w-14 h-14 rounded-full bg-navy hover:bg-navy-light text-white flex items-center justify-center transition"
            style="box-shadow: 0 6px 18px rgba(9,35,89,0.28)">
            ${icon('plus', 24, 'currentColor', 2.2)}
          </button>
        </div>
      </div>
    ` : ''}

    <nav class="fixed bottom-0 inset-x-0 bg-white border-t border-line z-30 safe-bottom">
      <div class="max-w-3xl mx-auto grid grid-cols-4 h-[66px]">
        ${navButton('home', 'ראשי', 'home')}
        ${navButton('tasks', 'משימות וציר זמן', 'tasks')}
        ${navButton('vault', 'תיקיית מסמכים', 'folder', State.attachmentsMeta.length)}
        ${navButton('backup', 'תבניות וגיבוי', 'settings')}
      </div>
    </nav>
  `;

  if (focusId) {
    const el = document.getElementById(focusId);
    if (el) {
      el.focus();
      if (caret !== null && typeof el.setSelectionRange === 'function') {
        try { el.setSelectionRange(caret, caret); } catch (e) { /* not a text field */ }
      }
    }
  }
}

function navButton(tab, label, iconName, badge = 0) {
  const active = State.activeTab === tab;
  return `
    <button onclick="switchTab('${tab}')" aria-current="${active ? 'page' : 'false'}"
      class="flex flex-col items-center justify-center gap-1 text-xs transition ${active ? 'text-navy font-bold' : 'text-muted font-medium hover:text-navy'}">
      <span class="relative">
        ${icon(iconName, 22)}
        ${badge > 0 ? `<span class="absolute -top-1.5 -right-2.5 bg-gold text-navy-dark text-[10px] font-bold min-w-[16px] h-4 px-1 rounded-full flex items-center justify-center">${badge}</span>` : ''}
      </span>
      <span>${label}</span>
    </button>
  `;
}

/* Top header on every screen: name, agreement, countdown, date,
   plus the "מסך הבית" and "תיק פורש" buttons (as in the original app). */
function renderTopHeader() {
  const p = State.profile;
  const agInfo = AGREEMENTS[p.agreement_type] || AGREEMENTS.beinleumi;
  const days = diffCalendarDays(p.retirement_date);
  let countdownText = '';
  if (days > 0) countdownText = `נותרו ${days} ימים לפרישה`;
  else if (days === 0) countdownText = 'היום יום הפרישה! בהצלחה!';
  else countdownText = `פרשת לפני ${Math.abs(days)} ימים`;

  return `
    <header class="bg-navy text-white sticky top-0 z-30">
      <div class="max-w-3xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-2.5">
        <div class="flex items-center gap-3 min-w-0">
          <button onclick="openHomeScreen()" title="חזרה למסך הבית" aria-label="חזרה למסך הבית"
            class="w-10 h-10 rounded-xl bg-gold hover:bg-gold-dark flex items-center justify-center shrink-0 transition">
            <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#061942" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19h4v-4h4v-4h4V7h4"/></svg>
          </button>
          <div class="min-w-0">
            <div class="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <h1 class="m-0 font-bold text-base leading-tight truncate">שלום, ${escapeHTML(p.full_name)}</h1>
              <span class="text-[11px] font-semibold bg-white/15 px-2 py-0.5 rounded-full">${agInfo.label}</span>
            </div>
            <div class="flex flex-wrap items-center gap-x-2 text-xs mt-0.5">
              <span class="text-gold font-semibold">${countdownText}</span>
              <span class="text-[#C9D3E8]">• תאריך פרישה: ${formatDotDate(p.retirement_date)}</span>
            </div>
          </div>
        </div>
        <div class="flex items-center gap-1.5 shrink-0 flex-wrap">
          <button onclick="openHomeScreen()" title="חזרה למסך הבית"
            class="h-9 px-2.5 sm:px-3 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-bold flex items-center gap-1.5 transition">
            ${icon('home', 16, '#FFC10E')}
            <span>מסך הבית</span>
          </button>
          <button onclick="openProfileModal()" title="תיק פורש – פרטים אישיים"
            class="h-9 px-2.5 sm:px-3 rounded-full bg-gold hover:bg-gold-dark text-navy-dark text-xs font-extrabold flex items-center gap-1.5 transition">
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="18" height="14" rx="2"/><path d="M9 6V4h6v2M8 13a2 2 0 104 0 2 2 0 00-4 0M14 12h3M14 15h2"/></svg>
            <span>תיק פורש</span>
          </button>
          ${typeof isAppInstalled === 'function' && isAppInstalled() ? '' : `
          <button onclick="handleInstallClick()" title="שמירת האפליקציה במסך הבית של הטלפון או המחשב"
            class="h-9 px-2.5 sm:px-3 rounded-full bg-white text-navy hover:bg-gold-soft text-xs font-extrabold flex items-center gap-1.5 transition">
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M12 7v7M9 11l3 3 3-3M10.5 18.5h3"/></svg>
            <span>שמירה במסך הבית</span>
          </button>
          `}
        </div>
      </div>
    </header>
  `;
}

function renderPageHeader(title, subtitle, actionHTML = '') {
  return `
    <div class="flex justify-between items-start gap-3 mb-4">
      <div class="flex flex-col gap-1 min-w-0">
        <h1 class="m-0 text-[26px] font-extrabold leading-tight text-navy-dark">${title}</h1>
        ${subtitle ? `<span class="text-[13px] text-muted">${subtitle}</span>` : ''}
      </div>
      ${actionHTML}
    </div>
  `;
}

/* ---------------------------- HOME SCREEN ---------------------------- */

// Five stages of the journey, relative to the retirement date
function getJourneyStage(daysToRetire) {
  if (daysToRetire > 30) return 0;   // 90 days before
  if (daysToRetire > 0) return 1;    // month before
  if (daysToRetire === 0) return 2;  // retirement day
  if (daysToRetire >= -30) return 3; // first month
  return 4;                          // the day after
}

function renderHomeTab(kpis) {
  const p = State.profile;
  const agInfo = AGREEMENTS[p.agreement_type] || AGREEMENTS.beinleumi;
  const days = diffCalendarDays(p.retirement_date);
  const firstName = (p.full_name || '').trim().split(/\s+/)[0] || '';
  const todayLabel = new Date().toLocaleDateString('he-IL', { weekday: 'long', day: 'numeric', month: 'long' });

  let bigNumber, bigLabel;
  if (days > 0) { bigNumber = days; bigLabel = days === 1 ? 'יום לפרישה' : 'ימים לפרישה'; }
  else if (days === 0) { bigNumber = '🎉'; bigLabel = 'היום יום הפרישה! בהצלחה!'; }
  else { bigNumber = Math.abs(days); bigLabel = Math.abs(days) === 1 ? 'יום מאז הפרישה' : 'ימים מאז הפרישה'; }

  const chips = [
    { key: 'overdue', label: 'באיחור', count: kpis.overdueCount, color: '#B3261E' },
    { key: 'urgent', label: 'דחוף', count: kpis.urgentCount, color: '#8A4B00' },
    { key: 'waiting', label: 'ממתין', count: kpis.waitingCount, color: '#4A3B96' },
    { key: 'done', label: 'הושלם', count: kpis.doneCount, color: '#1E7B4F' }
  ];

  const stages = ['90 יום<br>לפני', 'חודש<br>לפני', 'יום<br>הפרישה', 'חודש<br>ראשון', 'היום<br>שאחרי'];
  const current = getJourneyStage(days);
  const progressWidth = current * 20; // line runs between centres of 5 columns

  // Upcoming open tasks, earliest first (overdue included)
  const open = State.getVisibleAgreementTasks()
    .filter(t => t.status !== 'done' && t.status !== 'not_relevant')
    .sort((a, b) => a.due_date.localeCompare(b.due_date));
  const upcoming = open.slice(0, 3);
  const allWithinWeek = upcoming.length > 0 && upcoming.every(t => diffCalendarDays(t.due_date) <= 7);

  return `
    <div class="animate-fade flex flex-col">
      <span class="text-[13px] text-muted">${todayLabel}</span>

      <!-- Countdown hero -->
      <div class="mt-2 bg-navy text-canvas rounded-3xl px-5 py-[18px] flex flex-col gap-2.5">
        <div class="flex justify-between items-center gap-2">
          <span class="text-xs font-semibold bg-white/15 px-2.5 py-1 rounded-full">${agInfo.label}</span>
          <span class="text-[13px] text-[#C9D3E8]">פרישה ב־${formatDotDate(p.retirement_date)}</span>
        </div>
        <div class="flex items-baseline gap-2.5 flex-wrap">
          <span class="text-[64px] font-extrabold text-gold leading-none">${bigNumber}</span>
          <span class="text-lg font-medium">${bigLabel}</span>
        </div>
        <div class="flex flex-col gap-1.5">
          <div class="flex justify-between text-[13px] text-[#C9D3E8]">
            <span>${kpis.doneCount} מתוך ${kpis.totalRelevant} משימות הושלמו</span>
            <span class="font-bold text-canvas">${kpis.progressPct}%</span>
          </div>
          <div class="h-2 rounded bg-white/20 overflow-hidden">
            <div class="h-full bg-gold rounded transition-all duration-500" style="width:${kpis.progressPct}%"></div>
          </div>
        </div>
      </div>

      <!-- Status chips -->
      <div class="grid grid-cols-4 gap-2 mt-3">
        ${chips.map(c => `
          <button onclick="goToTasksWithFilter('${c.key}')"
            class="bg-white border border-line rounded-2xl py-2.5 px-1 flex flex-col items-center gap-0.5 hover:border-navy transition">
            <span class="text-[22px] font-bold" style="color:${c.color}">${c.count}</span>
            <span class="text-xs text-[#465068]">${c.label}</span>
          </button>
        `).join('')}
      </div>

      <!-- Journey -->
      <div class="mt-5 flex flex-col gap-2.5">
        <div class="flex justify-between items-baseline">
          <h2 class="m-0 text-[19px] font-bold">המסלול שלך</h2>
          <span class="text-[13px] text-muted">שלב ${current + 1} מתוך 5</span>
        </div>
        <div class="grid grid-cols-5 relative">
          <div class="absolute top-[9px] right-[10%] left-[10%] h-0.5 bg-[#D5DCE8]"></div>
          <div class="absolute top-[9px] right-[10%] h-0.5 bg-tealbrand" style="width:${progressWidth}%"></div>
          ${stages.map((label, i) => {
            const dot = i < current
              ? `<span class="w-5 h-5 rounded-full bg-tealbrand flex items-center justify-center">${icon('check', 12, '#FFFFFF', 3)}</span>`
              : i === current
              ? `<span class="w-5 h-5 rounded-full bg-canvas border-[5px] border-tealbrand box-border"></span>`
              : `<span class="w-5 h-5 rounded-full bg-canvas border-2 border-[#B3BED2] box-border"></span>`;
            return `
              <div class="flex flex-col items-center gap-1.5 relative">
                ${dot}
                <span class="text-[11px] text-center leading-tight ${i === current ? 'font-bold text-ink' : 'text-[#465068]'}">${label}</span>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <!-- Upcoming -->
      <div class="mt-5 flex flex-col gap-2">
        <div class="flex justify-between items-baseline">
          <h2 class="m-0 text-[19px] font-bold">${allWithinWeek ? 'השבוע הקרוב' : 'המשימות הקרובות'}</h2>
          <button onclick="goToTasksWithFilter('all')" class="text-[13px] font-semibold text-tealbrand hover:text-navy-dark">לכל המשימות</button>
        </div>
        ${upcoming.length === 0 ? `
          <div class="bg-white border border-line rounded-2xl p-6 text-center">
            <p class="font-bold">אין משימות פתוחות 🎉</p>
            <p class="text-xs text-muted mt-1">כל המשימות הושלמו או סומנו כלא רלוונטיות.</p>
          </div>
        ` : upcoming.map(t => renderCompactTaskCard(t)).join('')}
      </div>
    </div>
  `;
}

function renderCompactTaskCard(task) {
  const catColor = CATEGORY_COLOR[task.category] || '#2D5B9A';
  const isDone = task.status === 'done';
  let subline = '';
  if (task.contact_name) subline = `איש קשר: ${escapeHTML(task.contact_name)}`;
  else if (task.rec_docs && task.rec_docs.length) subline = `מסמך: ${escapeHTML(task.rec_docs[0])}`;
  else subline = `יעד: ${formatDotDate(task.due_date)}`;
  if (task.status !== 'todo' && STATUS_LABELS[task.status]) subline = `${STATUS_LABELS[task.status].label} · ${subline}`;

  return `
    <div class="bg-white border border-line rounded-2xl px-3.5 py-3 flex items-center gap-3">
      <button onclick="toggleTaskDone(event, '${task.id}')" aria-label="סמן כהושלם" title="סמן כהושלם"
        class="w-7 h-7 shrink-0 rounded-full border-2 flex items-center justify-center transition ${isDone ? 'bg-[#1E7B4F] border-[#1E7B4F]' : 'border-[#B3BED2] bg-white hover:border-tealbrand'}">
        ${isDone ? icon('check', 14, '#FFFFFF', 3) : ''}
      </button>
      <div onclick="openTaskDetailModal('${task.id}')" class="flex-1 min-w-0 flex flex-col gap-0.5 cursor-pointer">
        <span class="text-[11px] font-semibold" style="color:${catColor}">${escapeHTML(task.category)}</span>
        <span class="text-[15px] font-semibold leading-snug ${isDone ? 'line-through text-muted' : ''}">${escapeHTML(task.title)}</span>
        <span class="text-xs text-muted truncate">${subline}</span>
      </div>
      ${pillHTML(getTaskPill(task))}
    </div>
  `;
}

/* ------------------------------ NAVIGATION ------------------------------ */

function switchTab(tab) {
  State.activeTab = tab;
  renderApp();
  window.scrollTo(0, 0);
}

function goToTasksWithFilter(kpi) {
  State.filterKPI = kpi;
  switchTab('tasks');
}

function setFilterKPI(kpi) {
  State.filterKPI = kpi;
  renderApp();
}

function setFilterCategory(cat) {
  State.filterCategory = cat;
  renderApp();
}

function setFilterAgreement(ag) {
  State.filterAgreement = ag;
  renderApp();
}

function toggleShowOtherAgreements() {
  State.showOtherAgreements = !State.showOtherAgreements;
  renderApp();
}

function handleSearchInput(val) {
  State.searchQuery = val;
  renderApp();
}
