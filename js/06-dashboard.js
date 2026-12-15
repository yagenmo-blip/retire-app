/**
 * ============================================================================
 * 6. MAIN DASHBOARD & TABS RENDERING
 * ============================================================================
 */
function renderApp() {
  if (!State.profile || State.forceOnboarding) {
    renderOnboarding();
    return;
  }

  const app = document.getElementById('app');
  const p = State.profile;
  const userAgInfo = AGREEMENTS[p.agreement_type] || AGREEMENTS.beinleumi;
  const daysToRetire = diffCalendarDays(p.retirement_date);
  const kpis = State.getKPIs();

  let countdownText = '';
  if (daysToRetire > 0) countdownText = `נותרו ${daysToRetire} ימים לפרישה`;
  else if (daysToRetire === 0) countdownText = 'היום יום הפרישה! בהצלחה!';
  else countdownText = `פרשת לפני ${Math.abs(daysToRetire)} ימים`;

  app.innerHTML = `
    <!-- Top Sticky Header -->
    <header class="bg-navy text-white sticky top-0 z-30 shadow-md">
      <div class="max-w-5xl mx-auto px-4 py-3.5 flex items-center justify-between gap-3">
        <div class="flex items-center gap-3 min-w-0">
          <button onclick="openHomeScreen()" title="חזרה למסך הבית"
            class="w-10 h-10 rounded-xl bg-tealbrand hover:bg-tealbrand-light flex items-center justify-center font-display font-bold text-lg shadow-inner shrink-0 transition">
            צ
          </button>
          <div class="min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <h1 class="font-bold text-base sm:text-lg leading-tight truncate">שלום, ${escapeHTML(p.full_name)}</h1>
              <span class="text-[11px] font-bold bg-white/15 text-teal-200 border border-white/20 px-2.5 py-0.5 rounded-full">
                ${userAgInfo.label}
              </span>
            </div>
            <div class="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-teal-200 font-semibold mt-0.5">
              <span>${countdownText}</span>
              <span class="text-slate-400">•</span>
              <span class="text-slate-300">תאריך פרישה: ${formatHebrewDate(p.retirement_date)}</span>
            </div>
          </div>
        </div>

        <div class="flex items-center gap-2 shrink-0">
          <button onclick="openHomeScreen()" title="חזרה למסך הבית"
            class="bg-white/10 hover:bg-white/20 text-white border border-white/15 px-3 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 transition">
            <svg class="w-4 h-4 text-teal-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/></svg>
            <span>מסך הבית</span>
          </button>

          <button onclick="openProfileModal()"
            class="bg-navy-light hover:bg-tealbrand text-white border border-white/15 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition shadow-sm">
            <svg class="w-4 h-4 text-teal-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2"/></svg>
            <span>תיק פורש</span>
          </button>
        </div>
      </div>
    </header>

    <!-- Main Content Area -->
    <main class="flex-1 max-w-5xl w-full mx-auto px-4 pt-5 pb-24">
      ${State.activeTab === 'tasks' ? renderTasksTab(kpis) :
        State.activeTab === 'vault' ? renderVaultTab() :
        renderBackupTab()}

      <footer class="mt-8 pt-4 border-t border-slate-200/80 text-center text-xs text-slate-500 font-semibold">
        פותח ע"י משה יגן
      </footer>
    </main>

    <!-- Bottom Navigation Bar -->
    <nav class="fixed bottom-0 inset-x-0 bg-white border-t border-slate-200 z-30 shadow-lg">
      <div class="max-w-5xl mx-auto grid grid-cols-3 h-16">
        <button onclick="switchTab('tasks')"
          class="flex flex-col items-center justify-center gap-1 text-xs font-bold transition ${State.activeTab === 'tasks' ? 'text-tealbrand' : 'text-slate-500 hover:text-navy'}">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"/></svg>
          <span>משימות וציר זמן</span>
        </button>

        <button onclick="switchTab('vault')"
          class="flex flex-col items-center justify-center gap-1 text-xs font-bold transition ${State.activeTab === 'vault' ? 'text-tealbrand' : 'text-slate-500 hover:text-navy'}">
          <div class="relative">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 19a2 2 0 01-2-2V7a2 2 0 012-2h4l2 2h4a2 2 0 012 2v1M5 19h14a2 2 0 002-2v-5a2 2 0 00-2-2H9a2 2 0 00-2 2v5a2 2 0 01-2 2z"/></svg>
            ${State.attachmentsMeta.length > 0 ? `<span class="absolute -top-1.5 -right-2 bg-tealbrand text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center">${State.attachmentsMeta.length}</span>` : ''}
          </div>
          <span>תיקיית מסמכים</span>
        </button>

        <button onclick="switchTab('backup')"
          class="flex flex-col items-center justify-center gap-1 text-xs font-bold transition ${State.activeTab === 'backup' ? 'text-tealbrand' : 'text-slate-500 hover:text-navy'}">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
          <span>תבניות וגיבוי</span>
        </button>
      </div>
    </nav>
  `;
}

function switchTab(tab) {
  State.activeTab = tab;
  renderApp();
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

