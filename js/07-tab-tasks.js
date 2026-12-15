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
    { key: 'all', label: 'פעילות', count: kpis.totalRelevant, color: 'border-slate-200 bg-white text-navy' },
    { key: 'overdue', label: 'באיחור', count: kpis.overdueCount, color: 'border-red-200 bg-red-50/70 text-red-700' },
    { key: 'urgent', label: 'דחוף (14 יום)', count: kpis.urgentCount, color: 'border-amber-200 bg-amber-50/70 text-amber-800' },
    { key: 'waiting', label: 'ממתין לגורם', count: kpis.waitingCount, color: 'border-purple-200 bg-purple-50/70 text-purple-800' },
    { key: 'done', label: 'הושלמו', count: kpis.doneCount, color: 'border-emerald-200 bg-emerald-50/70 text-emerald-800' },
    { key: 'not_relevant', label: 'לא רלוונטי', count: kpis.notRelevantCount, color: 'border-slate-200 bg-slate-100/80 text-slate-600' }
  ];

  return `
    <div class="space-y-5 animate-fade">
      <!-- Progress Bar Card -->
      <div class="bg-white rounded-2xl p-4 sm:p-5 shadow-xs border border-slate-200">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
          <div>
            <span class="text-sm font-bold text-navy">התקדמות בתוכנית הפרישה (${AGREEMENTS[userAg].label})</span>
            <span class="text-xs text-slate-500 mr-2">(${kpis.doneCount} מתוך ${kpis.totalRelevant} משימות פעילות הושלמו)</span>
          </div>
          <span class="text-lg font-display font-bold text-tealbrand">${kpis.progressPct}%</span>
        </div>
        <div class="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
          <div class="h-full bg-gradient-to-l from-tealbrand to-teal-400 rounded-full transition-all duration-500" style="width: ${kpis.progressPct}%"></div>
        </div>
      </div>

      <!-- KPI Filter Cards -->
      <div class="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
        ${kpiCards.map(c => {
          const active = State.filterKPI === c.key;
          return `
            <button onclick="setFilterKPI('${c.key}')"
              class="rounded-2xl p-3 border text-right transition flex flex-col justify-between ${c.color} ${active ? 'ring-2 ring-tealbrand shadow-sm scale-[1.01]' : 'opacity-90 hover:opacity-100'}">
              <span class="text-[11px] font-bold opacity-80">${c.label}</span>
              <span class="text-xl sm:text-2xl font-display font-bold mt-1">${c.count}</span>
            </button>
          `;
        }).join('')}
      </div>

      <!-- Search, Agreement Scope & Add Button -->
      <div class="flex flex-col sm:flex-row gap-2.5">
        <div class="relative flex-1">
          <input type="text" value="${escapeHTML(State.searchQuery)}" oninput="handleSearchInput(this.value)"
            placeholder="חיפוש משימה, טופס 161, פנסיה, הערה..."
            class="w-full bg-white border border-slate-200 rounded-xl pr-10 pl-4 py-2.5 text-sm focus:border-tealbrand focus:ring-2 focus:ring-tealbrand/20 outline-none" />
          <svg class="w-4 h-4 text-slate-400 absolute right-3.5 top-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
        </div>
        <button onclick="openAddTaskModal()"
          class="bg-tealbrand hover:bg-tealbrand-dark text-white font-bold px-4 py-2.5 rounded-xl text-sm shadow-xs transition flex items-center justify-center gap-1.5 shrink-0">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 4v16m8-8H4"/></svg>
          <span>משימה אישית חדשה</span>
        </button>
      </div>

      <!-- Agreement Filter Pills -->
      <div class="flex flex-wrap items-center justify-between gap-2 bg-white px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs">
        <div class="flex flex-wrap items-center gap-1.5">
          <span class="font-bold text-slate-600 ml-1">סינון הסכם:</span>
          <button onclick="setFilterAgreement('all')"
            class="px-2.5 py-1 rounded-lg font-bold transition ${State.filterAgreement === 'all' ? 'bg-navy text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}">
            הכל
          </button>
          <button onclick="setFilterAgreement('both')"
            class="px-2.5 py-1 rounded-lg font-bold transition ${State.filterAgreement === 'both' ? 'bg-tealbrand text-white' : 'bg-teal-50 text-teal-800 hover:bg-teal-100'}">
            משותף (הבינלאומי + אוצר החייל)
          </button>
          <button onclick="setFilterAgreement('${userAg}')"
            class="px-2.5 py-1 rounded-lg font-bold transition ${State.filterAgreement === userAg ? 'bg-sky-700 text-white' : 'bg-sky-50 text-sky-800 hover:bg-sky-100'}">
            ייחודי ל${AGREEMENTS[userAg].short}
          </button>
        </div>
        <label class="inline-flex items-center gap-1.5 cursor-pointer text-slate-500 hover:text-slate-800 font-semibold">
          <input type="checkbox" ${State.showOtherAgreements ? 'checked' : ''} onchange="toggleShowOtherAgreements()" class="rounded text-tealbrand focus:ring-tealbrand" />
          <span>הצג גם משימות מההסכם השני</span>
        </label>
      </div>

      <!-- Category Pills -->
      <div class="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        <button onclick="setFilterCategory('all')"
          class="px-3.5 py-1.5 rounded-full text-xs font-bold border transition shrink-0 ${State.filterCategory === 'all' ? 'bg-navy text-white border-navy' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}">
          כל הקטגוריות
        </button>
        ${CATEGORIES.map(cat => {
          const isSelected = State.filterCategory === cat;
          return `
            <button onclick="setFilterCategory('${cat}')"
              class="px-3.5 py-1.5 rounded-full text-xs font-bold border transition shrink-0 ${isSelected ? 'bg-navy text-white border-navy' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}">
              ${cat}
            </button>
          `;
        }).join('')}
      </div>

      <!-- Tasks List -->
      <div class="space-y-3">
        ${filtered.length === 0 ? `
          <div class="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-2">
            <p class="font-bold text-slate-700">לא נמצאו משימות תואמות לסינון הנוכחי</p>
            <p class="text-xs text-slate-500">נסה לנקות את החיפוש או לעבור ללשונית "פעילות" / "הוסף משימה אישית חדשה".</p>
          </div>
        ` : filtered.map(task => renderTaskCard(task)).join('')}
      </div>
    </div>
  `;
}

function renderTaskCard(task) {
  const badge = State.getTaskTimelineBadge(task);
  const catMeta = CATEGORY_META[task.category] || { badge: 'bg-slate-100 text-slate-700 border-slate-200', dot: 'bg-slate-500' };
  const agMeta = AGREEMENTS[task.agreement_scope || 'both'] || AGREEMENTS.both;
  const statusMeta = STATUS_LABELS[task.status] || STATUS_LABELS.todo;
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
    <div class="bg-white rounded-2xl border ${isDone ? 'border-emerald-200/80 bg-emerald-50/20' : isNotRel ? 'border-slate-200 opacity-70' : 'border-slate-200 hover:border-tealbrand/50'} p-4 shadow-xs transition">
      <div class="flex items-start gap-3">
        <!-- Checkbox -->
        <button onclick="toggleTaskDone(event, '${task.id}')" title="סמן כהושלם"
          class="mt-0.5 w-6 h-6 rounded-lg border-2 flex items-center justify-center shrink-0 transition ${isDone ? 'bg-tealbrand border-tealbrand text-white' : 'border-slate-300 hover:border-tealbrand bg-white'}">
          ${isDone ? '<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7"/></svg>' : ''}
        </button>

        <!-- Content -->
        <div class="flex-1 min-w-0">
          <div class="flex flex-wrap items-center gap-1.5 mb-1.5">
            <span class="text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${catMeta.badge}">${escapeHTML(task.category)}</span>
            <span class="text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${agMeta.badge}">${agMeta.label}</span>
            <span class="text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${badge.classes}">${badge.text}</span>
            ${task.is_recurring ? `<span class="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-300">🔁 ${escapeHTML(task.recurring_note || 'מעקב חוזר')}</span>` : ''}
            ${task.is_custom ? '<span class="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">משימה אישית</span>' : ''}
          </div>

          <div onclick="openTaskDetailModal('${task.id}')" class="cursor-pointer group">
            <h3 class="font-bold text-base text-slate-900 group-hover:text-tealbrand transition ${isDone ? 'line-through text-slate-500' : ''}">${escapeHTML(task.title)}</h3>
            ${task.description ? `<p class="text-xs sm:text-sm text-slate-500 mt-0.5 line-clamp-2">${escapeHTML(task.description)}</p>` : ''}
          </div>

          <!-- Meta Row -->
          <div class="flex flex-wrap items-center gap-x-3 gap-y-1.5 mt-2.5 text-xs text-slate-500">
            <span class="inline-flex items-center gap-1 font-semibold text-slate-700">
              <svg class="w-3.5 h-3.5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
              יעד: ${formatHebrewDate(task.due_date)} (${offsetLabel})
            </span>

            ${taskFiles.length > 0 ? `
              <button onclick="openTaskDetailModal('${task.id}')" class="inline-flex items-center gap-1 font-bold text-tealbrand bg-teal-50 px-2 py-0.5 rounded-md hover:bg-teal-100">
                📎 ${taskFiles.length} מסמכים
              </button>
            ` : ''}

            ${task.contact_name ? `
              <span class="inline-flex items-center gap-1 text-slate-600">
                👤 ${escapeHTML(task.contact_name)}
              </span>
            ` : ''}
          </div>

          <!-- User Quick Controls Bar -->
          <div class="flex flex-wrap items-center justify-between gap-2 mt-3 pt-2.5 border-t border-slate-100">
            <div class="flex items-center gap-1.5">
              <select onchange="quickChangeTaskStatus('${task.id}', this.value)"
                class="text-xs font-bold rounded-lg border px-2.5 py-1 bg-white cursor-pointer ${statusMeta.badge}">
                ${Object.entries(STATUS_LABELS).map(([k, v]) => `
                  <option value="${k}" ${task.status === k ? 'selected' : ''}>${v.label}</option>
                `).join('')}
              </select>
            </div>

            <div class="flex items-center gap-1.5">
              <button onclick="openTaskDetailModal('${task.id}')"
                class="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-teal-50 text-slate-700 hover:text-tealbrand text-xs font-bold transition flex items-center gap-1">
                <span>ערוך / מסמכים</span>
              </button>
              ${task.status !== 'not_relevant' ? `
                <button onclick="quickChangeTaskStatus('${task.id}', 'not_relevant')" title="סמן כלא רלוונטי"
                  class="px-2 py-1 rounded-lg bg-slate-50 hover:bg-slate-200 text-slate-500 text-xs font-semibold transition">
                  לא רלוונטי
                </button>
              ` : `
                <button onclick="quickChangeTaskStatus('${task.id}', 'todo')" title="החזר לרשימה הפעילה"
                  class="px-2 py-1 rounded-lg bg-teal-50 hover:bg-teal-100 text-tealbrand text-xs font-bold transition">
                  החזר לפעיל
                </button>
              `}
              <button onclick="confirmDeleteTask('${task.id}', true)" title="מחק משימה"
                class="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
              </button>
            </div>
          </div>
        </div>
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
  event.stopPropagation();
  const task = State.tasks.find(t => t.id === taskId);
  if (!task) return;
  task.status = task.status === 'done' ? 'todo' : 'done';
  State.save();
  if (task.status === 'done') showToast('כל הכבוד! המשימה סומנה כהושלמה');
  renderApp();
}

