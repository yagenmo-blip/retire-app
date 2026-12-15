/**
 * ============================================================================
 * 7. TAB 1: TASKS & TIMELINE RENDERING
 * ============================================================================
 */
function renderTasksTab(kpis) {
  const userAg = State.profile ? State.profile.agreement_type : 'beinleumi';
  let filtered = State.getVisibleAgreementTasks().slice();

  // KPI filter
  if (State.filterKPI === 'all') {
    filtered = filtered.filter(t => t.status !== 'not_relevant');
  } else if (State.filterKPI === 'overdue') {
    filtered = filtered.filter(t => t.status !== 'done' && t.status !== 'not_relevant' && diffCalendarDays(t.due_date) < 0);
  } else if (State.filterKPI === 'urgent') {
    filtered = filtered.filter(t => {
      const d = diffCalendarDays(t.due_date);
      return t.status !== 'done' && t.status !== 'not_relevant' && d >= 0 && d <= 14;
    });
  } else if (State.filterKPI === 'waiting') {
    filtered = filtered.filter(t => t.status === 'waiting');
  } else if (State.filterKPI === 'done') {
    filtered = filtered.filter(t => t.status === 'done');
  } else if (State.filterKPI === 'not_relevant') {
    filtered = filtered.filter(t => t.status === 'not_relevant');
  }

  // Agreement scope sub-filter
  if (State.filterAgreement !== 'all') {
    filtered = filtered.filter(t => (t.agreement_scope || 'both') === State.filterAgreement);
  }

  // Category filter
  if (State.filterCategory !== 'all') {
    filtered = filtered.filter(t => t.category === State.filterCategory);
  }

  // Search filter
  if (State.searchQuery.trim() !== '') {
    const q = State.searchQuery.trim().toLowerCase();
    filtered = filtered.filter(t =>
      t.title.toLowerCase().includes(q) ||
      (t.description && t.description.toLowerCase().includes(q)) ||
      (t.notes && t.notes.toLowerCase().includes(q))
    );
  }

  // Sort chronologically by due_date
  filtered.sort((a, b) => a.due_date.localeCompare(b.due_date));

  const kpiCards = [
    { key: 'all', label: 'פעילות', count: kpis.totalRelevant, color: '#092359' },
    { key: 'overdue', label: 'באיחור', count: kpis.overdueCount, color: '#B3261E' },
    { key: 'urgent', label: 'דחוף (14 יום)', count: kpis.urgentCount, color: '#8A4B00' },
    { key: 'waiting', label: 'ממתין לגורם', count: kpis.waitingCount, color: '#4A3B96' },
    { key: 'done', label: 'הושלמו', count: kpis.doneCount, color: '#1E7B4F' },
    { key: 'not_relevant', label: 'לא רלוונטי', count: kpis.notRelevantCount, color: '#566079' }
  ];

  const pillBtn = (active, onclick, label) => `
    <button onclick="${onclick}"
      class="h-9 px-3.5 rounded-full text-[13px] shrink-0 transition ${active ? 'bg-navy text-white border-2 border-navy font-bold' : 'bg-white text-[#465068] border border-line font-semibold hover:border-navy'}">
      ${label}
    </button>
  `;

  return `
    <div class="animate-fade flex flex-col gap-4">
      ${renderPageHeader('משימות וציר זמן', '')}

      <!-- Progress -->
      <div class="-mt-2 bg-white border border-line rounded-2xl px-4 py-3.5 flex flex-col gap-2">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span class="text-sm font-bold text-navy">התקדמות בתוכנית הפרישה (${AGREEMENTS[userAg].label})</span>
            <span class="text-xs text-muted mr-1">(${kpis.doneCount} מתוך ${kpis.totalRelevant} משימות פעילות הושלמו)</span>
          </div>
          <span class="text-lg font-extrabold text-navy">${kpis.progressPct}%</span>
        </div>
        <div class="h-2 rounded bg-[#E2E7F0] overflow-hidden">
          <div class="h-full bg-gold rounded transition-all duration-500" style="width:${kpis.progressPct}%"></div>
        </div>
      </div>

      <!-- Search + add -->
      <div class="flex flex-col sm:flex-row gap-2.5">
        <label class="flex-1 h-12 bg-white border border-line rounded-[14px] flex items-center gap-2.5 px-3.5 text-muted focus-within:border-tealbrand">
          ${icon('search', 18)}
          <input id="task-search" type="search" value="${escapeHTML(State.searchQuery)}" oninput="handleSearchInput(this.value)"
            placeholder="חיפוש משימה, טופס 161, פנסיה, הערה..." aria-label="חיפוש משימה"
            class="flex-1 border-0 outline-none bg-transparent text-sm text-ink" />
        </label>
        <button onclick="openAddTaskModal()"
          class="h-12 px-4 rounded-[14px] bg-gold hover:bg-gold-dark text-navy-dark text-sm font-extrabold flex items-center justify-center gap-1.5 shrink-0 transition">
          ${icon('plus', 18, 'currentColor', 2.5)}
          <span>משימה אישית חדשה</span>
        </button>
      </div>

      <!-- KPI filters -->
      <div class="grid grid-cols-3 sm:grid-cols-6 gap-2">
        ${kpiCards.map(c => {
          const active = State.filterKPI === c.key;
          return `
            <button onclick="setFilterKPI('${c.key}')"
              class="rounded-2xl py-2.5 px-1 flex flex-col items-center gap-0.5 transition ${active ? 'bg-white border-2 border-navy' : 'bg-white border border-line hover:border-navy'}">
              <span class="text-[22px] font-bold leading-tight" style="color:${c.color}">${c.count}</span>
              <span class="text-xs ${active ? 'font-bold text-ink' : 'text-[#465068]'}">${c.label}</span>
            </button>
          `;
        }).join('')}
      </div>

      <!-- Category pills -->
      <div class="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        ${pillBtn(State.filterCategory === 'all', "setFilterCategory('all')", 'כל הקטגוריות')}
        ${CATEGORIES.map(cat => pillBtn(State.filterCategory === cat, `setFilterCategory('${cat}')`, cat)).join('')}
      </div>

      <!-- Agreement filter -->
      <div class="flex flex-wrap items-center justify-between gap-2 bg-white px-3.5 py-2.5 rounded-2xl border border-line text-xs">
        <div class="flex flex-wrap items-center gap-1.5">
          <span class="font-bold text-[#465068] ml-1">סינון הסכם:</span>
          ${[['all', 'הכל'], ['both', 'משותף (הבינלאומי + אוצר החייל)'], [userAg, `ייחודי ל${AGREEMENTS[userAg].short}`]].map(([key, label]) => `
            <button onclick="setFilterAgreement('${key}')"
              class="px-2.5 py-1 rounded-full font-bold transition ${State.filterAgreement === key ? 'bg-navy text-white' : 'bg-canvas text-[#465068] hover:bg-[#E8EEFA]'}">
              ${label}
            </button>
          `).join('')}
        </div>
        <label class="inline-flex items-center gap-1.5 cursor-pointer text-muted hover:text-ink font-semibold">
          <input type="checkbox" ${State.showOtherAgreements ? 'checked' : ''} onchange="toggleShowOtherAgreements()" class="rounded accent-navy" />
          <span>הצג גם משימות מההסכם השני</span>
        </label>
      </div>

      <!-- Tasks list -->
      <div class="flex flex-col gap-2.5">
        ${filtered.length === 0 ? `
          <div class="bg-white rounded-2xl border border-line p-10 text-center space-y-2">
            <p class="font-bold">לא נמצאו משימות תואמות לסינון הנוכחי</p>
            <p class="text-xs text-muted">נסה לנקות את החיפוש או לעבור ללשונית "פעילות" / "הוסף משימה אישית חדשה".</p>
          </div>
        ` : filtered.map(task => renderTaskCard(task)).join('')}
      </div>
    </div>
  `;
}

function renderTaskCard(task) {
  const catColor = CATEGORY_COLOR[task.category] || '#2D5B9A';
  const agMeta = AGREEMENTS[task.agreement_scope || 'both'] || AGREEMENTS.both;
  const taskFiles = State.attachmentsMeta.filter(f => f.taskId === task.id);
  const isDone = task.status === 'done';
  const isNotRel = task.status === 'not_relevant';

  const offsetLabel = task.is_relative
    ? (task.offset_days === 0
        ? 'ביום הפרישה'
        : task.offset_days === 1
        ? 'יום לאחר הפרישה'
        : task.offset_days < 0
        ? `${Math.abs(task.offset_days)} יום לפני`
        : `${task.offset_days} יום אחרי`)
    : 'תאריך קבוע';

  return `
    <div class="bg-white rounded-2xl border border-line px-3.5 py-3 transition ${isNotRel ? 'opacity-60' : 'hover:border-[#B3BED2]'}">
      <div class="flex items-start gap-3">
        <button onclick="toggleTaskDone(event, '${task.id}')" aria-label="סמן כהושלם" title="סמן כהושלם"
          class="mt-0.5 w-7 h-7 shrink-0 rounded-full border-2 flex items-center justify-center transition ${isDone ? 'bg-[#1E7B4F] border-[#1E7B4F]' : 'border-[#B3BED2] bg-white hover:border-tealbrand'}">
          ${isDone ? icon('check', 14, '#FFFFFF', 3) : ''}
        </button>

        <div class="flex-1 min-w-0">
          <div onclick="openTaskDetailModal('${task.id}')" class="cursor-pointer group flex flex-col gap-0.5">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="text-[11px] font-semibold" style="color:${catColor}">${escapeHTML(task.category)}</span>
              <span class="text-[11px] text-muted">· ${agMeta.label}</span>
              ${task.is_custom ? '<span class="text-[11px] text-muted">· משימה אישית</span>' : ''}
              ${task.is_recurring ? `<span class="text-[11px] font-semibold text-[#8A4B00]">· 🔁 ${escapeHTML(task.recurring_note || 'מעקב חוזר')}</span>` : ''}
            </div>
            <h3 class="m-0 text-[15px] font-semibold leading-snug group-hover:text-tealbrand transition ${isDone ? 'line-through text-muted' : ''}">${escapeHTML(task.title)}</h3>
            ${task.description ? `<p class="m-0 text-xs text-muted line-clamp-2">${escapeHTML(task.description)}</p>` : ''}
            <div class="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-xs text-muted">
              <span>יעד: <strong class="text-ink font-semibold">${formatDotDate(task.due_date)}</strong> (${offsetLabel})</span>
              ${taskFiles.length > 0 ? `<span class="font-semibold text-tealbrand">📎 ${taskFiles.length} מסמכים</span>` : ''}
              ${task.contact_name ? `<span>👤 ${escapeHTML(task.contact_name)}</span>` : ''}
            </div>
          </div>

          <div class="flex flex-wrap items-center justify-between gap-2 mt-2.5 pt-2.5 border-t border-[#EDF0F6]">
            <select onchange="quickChangeTaskStatus('${task.id}', this.value)" aria-label="סטטוס"
              class="text-xs font-bold rounded-full border border-line px-3 py-1.5 bg-white cursor-pointer text-[#465068]">
              ${Object.entries(STATUS_LABELS).map(([k, v]) => `
                <option value="${k}" ${task.status === k ? 'selected' : ''}>${v.label}</option>
              `).join('')}
            </select>

            <div class="flex items-center gap-1">
              <button onclick="openTaskDetailModal('${task.id}')"
                class="px-3 py-1.5 rounded-full text-tealbrand hover:bg-[#E8EEFA] text-xs font-bold transition">
                ערוך / מסמכים
              </button>
              ${!isNotRel ? `
                <button onclick="quickChangeTaskStatus('${task.id}', 'not_relevant')" title="סמן כלא רלוונטי"
                  class="px-2.5 py-1.5 rounded-full text-muted hover:bg-canvas text-xs font-semibold transition">
                  לא רלוונטי
                </button>
              ` : `
                <button onclick="quickChangeTaskStatus('${task.id}', 'todo')" title="החזר לרשימה הפעילה"
                  class="px-2.5 py-1.5 rounded-full text-tealbrand hover:bg-[#E8EEFA] text-xs font-bold transition">
                  החזר לפעיל
                </button>
              `}
              <button onclick="confirmDeleteTask('${task.id}', true)" title="מחק משימה" aria-label="מחק משימה"
                class="p-1.5 rounded-full text-[#98A2B8] hover:text-[#B3261E] hover:bg-[#FBE9E7] transition">
                <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>
              </button>
            </div>
          </div>
        </div>

        ${pillHTML(getTaskPill(task))}
      </div>
    </div>
  `;
}

function quickChangeTaskStatus(taskId, newStatus) {
  const task = State.tasks.find(t => t.id === taskId);
  if (!task) return;
  task.status = newStatus;
  State.save();
  showToast(`הסטטוס עודכן ל"${STATUS_LABELS[newStatus]?.label || newStatus}"`);
  renderApp();
}

function toggleTaskDone(event, taskId) {
  if (event) event.stopPropagation();
  const task = State.tasks.find(t => t.id === taskId);
  if (!task) return;
  task.status = task.status === 'done' ? 'todo' : 'done';
  State.save();
  if (task.status === 'done') showToast('כל הכבוד! המשימה סומנה כהושלמה');
  renderApp();
}
