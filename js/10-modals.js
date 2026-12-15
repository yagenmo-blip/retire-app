/**
 * ============================================================================
 * 10. MODALS (PROFILE, TASK EDIT/DETAIL, ADD TASK, ATTACHMENT PREVIEW, RESET)
 * ============================================================================
 */
function closeModal() {
  document.getElementById('modal-root').innerHTML = '';
}

function openProfileModal(editMode = false) {
  const p = State.profile;
  const modalRoot = document.getElementById('modal-root');
  const agInfo = AGREEMENTS[p.agreement_type] || AGREEMENTS.beinleumi;

  const summaryText = [
    `פרטי פורש - צעד לפרישה`,
    `שם מלא: ${p.full_name}`,
    `תעודת זהות: ${p.id_number}`,
    `הסכם פרישה: ${agInfo.label}`,
    `טלפון נייד: ${p.phone}`,
    `כתובת: ${p.address || '-'}`,
    `תאריך פרישה: ${formatHebrewDate(p.retirement_date)}`
  ].join('\n');

  const row = (label, value, extra = '') => `
    <div class="flex justify-between gap-3 py-2.5 border-b border-[#EDF0F6] last:border-0">
      <span class="text-muted">${label}</span><strong class="text-ink text-left ${extra}">${value}</strong>
    </div>
  `;

  modalRoot.innerHTML = `
    <div class="fixed inset-0 bg-navy-dark/60 backdrop-blur-xs z-50 flex items-end sm:items-center justify-center p-0 sm:p-4" onclick="if(event.target===this) closeModal()">
      <div class="bg-canvas rounded-t-[28px] sm:rounded-[28px] max-w-lg w-full shadow-2xl overflow-hidden animate-fade">
        <div class="bg-navy text-white px-5 py-4 flex items-center justify-between">
          <h3 class="m-0 font-bold text-lg">תיק פורש — פרטים אישיים</h3>
          <button onclick="closeModal()" aria-label="סגירה" class="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-xl leading-none">&times;</button>
        </div>

        ${!editMode ? `
          <div class="p-5 space-y-4">
            <div class="bg-white rounded-2xl border border-line px-4 text-sm">
              ${row('שם מלא', escapeHTML(p.full_name))}
              ${row('תעודת זהות', escapeHTML(p.id_number), 'font-mono')}
              ${row('הסכם פרישה', escapeHTML(agInfo.label))}
              ${row('טלפון נייד', `<span dir="ltr">${escapeHTML(p.phone)}</span>`)}
              ${row('כתובת מגורים', escapeHTML(p.address || 'לא הוזנה'))}
              ${row('תאריך פרישה', formatDotDate(p.retirement_date), 'text-tealbrand')}
            </div>

            <div class="flex flex-col sm:flex-row gap-2.5">
              <button onclick='copyTextToClipboard(${JSON.stringify(summaryText)})'
                class="flex-1 h-12 bg-gold hover:bg-gold-dark text-navy-dark font-extrabold rounded-[14px] transition flex items-center justify-center gap-2 text-sm">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3"/></svg>
                <span>העתק פרטים למילוי טפסים</span>
              </button>
              <button onclick="openProfileModal(true)"
                class="h-12 px-4 bg-white border border-tealbrand text-tealbrand hover:bg-[#E8EEFA] font-bold rounded-[14px] transition text-sm">
                ערוך פרטים / הסכם
              </button>
            </div>
          </div>
        ` : `
          <form id="edit-profile-form" class="p-5 space-y-3.5">
            <label class="block">
              <span class="field-label">הסכם פרישה</span>
              <select id="ep_agreement" class="field font-bold">
                <option value="beinleumi" ${p.agreement_type === 'beinleumi' ? 'selected' : ''}>הסכם הבינלאומי</option>
                <option value="otzar" ${p.agreement_type === 'otzar' ? 'selected' : ''}>הסכם אוצר החייל</option>
              </select>
            </label>
            <label class="block">
              <span class="field-label">שם מלא</span>
              <input type="text" id="ep_name" required value="${escapeHTML(p.full_name)}" class="field" />
            </label>
            <div class="grid grid-cols-2 gap-3">
              <label class="block">
                <span class="field-label">תעודת זהות</span>
                <input type="text" maxlength="9" id="ep_id" required value="${escapeHTML(p.id_number)}" class="field" />
              </label>
              <label class="block">
                <span class="field-label">טלפון נייד</span>
                <input type="tel" id="ep_phone" required value="${escapeHTML(p.phone)}" class="field" />
              </label>
            </div>
            <label class="block">
              <span class="field-label">כתובת מגורים</span>
              <input type="text" id="ep_address" value="${escapeHTML(p.address)}" class="field" />
            </label>
            <label class="block">
              <span class="field-label">תאריך פרישה מתוכנן</span>
              <input type="date" id="ep_date" required value="${escapeHTML(p.retirement_date)}" class="field font-semibold" />
              <span class="block text-xs text-muted mt-1.5">שינוי ההסכם או תאריך הפרישה יעדכן אוטומטית את רשימת המשימות ותאריכי היעד.</span>
            </label>
            <div class="flex justify-end gap-2 pt-2">
              <button type="button" onclick="openProfileModal(false)" class="h-11 px-4 rounded-xl bg-white border border-line text-[#465068] text-sm font-bold">ביטול</button>
              <button type="submit" class="h-11 px-5 rounded-xl bg-gold hover:bg-gold-dark text-navy-dark text-sm font-extrabold">שמור שינויים</button>
            </div>
          </form>
        `}
      </div>
    </div>
  `;

  if (editMode) {
    document.getElementById('edit-profile-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const newId = document.getElementById('ep_id').value.trim().padStart(9, '0');
      if (!validateIsraeliID(newId)) {
        showToast('מספר תעודת זהות אינו תקין', 'error');
        return;
      }
      const newDate = document.getElementById('ep_date').value;
      const newAgreement = document.getElementById('ep_agreement').value;
      const agreementChanged = newAgreement !== State.profile.agreement_type;
      const dateChanged = newDate !== State.profile.retirement_date;

      State.profile = {
        full_name: document.getElementById('ep_name').value.trim(),
        id_number: newId,
        phone: document.getElementById('ep_phone').value.trim(),
        address: document.getElementById('ep_address').value.trim(),
        retirement_date: newDate,
        agreement_type: newAgreement
      };

      if (agreementChanged) {
        State.syncTasksOnAgreementChange(newAgreement, newDate);
        showToast(`הפרופיל עודכן והותאם ל${AGREEMENTS[newAgreement].label}!`);
      } else if (dateChanged) {
        State.recalculateRelativeDates(newDate);
        showToast('הפרופיל ותאריכי ציר הזמן עודכנו!');
      } else {
        showToast('הפרטים האישיים עודכנו');
      }
      State.save();
      closeModal();
      renderApp();
    });
  }
}

function taskTimingLabel(task) {
  if (!task.is_relative) return 'תאריך קבוע';
  if (task.offset_days === 0) return 'יום הפרישה';
  if (task.offset_days === 1) return 'יום אחרי הפרישה';
  if (task.offset_days < 0) return `${Math.abs(task.offset_days)} יום לפני הפרישה`;
  return `${task.offset_days} יום אחרי הפרישה`;
}

// Re-open the task sheet keeping its scroll position
function refreshTaskDetailModal(taskId) {
  const body = document.getElementById('td-body');
  const scroll = body ? body.scrollTop : 0;
  openTaskDetailModal(taskId);
  const newBody = document.getElementById('td-body');
  if (newBody) newBody.scrollTop = scroll;
}

function closeTaskDetailModal() {
  closeModal();
  renderApp();
}

function openTaskDetailModal(taskId) {
  const task = State.tasks.find(t => t.id === taskId);
  if (!task) return;

  const taskFiles = State.attachmentsMeta.filter(f => f.taskId === taskId);
  const modalRoot = document.getElementById('modal-root');
  const days = diffCalendarDays(task.due_date);
  const [, mm, dd] = task.due_date.split('-');
  const whenText = days > 0 ? `בעוד ${daysWord(days)}` : days === 0 ? 'היום' : `לפני ${daysWord(Math.abs(days))}`;
  const isDone = task.status === 'done';
  const recDocs = task.rec_docs || [];

  const fileInput = `<input type="file" multiple accept="application/pdf,image/*,.doc,.docx,.xls,.xlsx" class="hidden" onchange="handleTaskFileUpload(event, '${task.id}')" />`;

  modalRoot.innerHTML = `
    <div class="fixed inset-0 bg-navy-dark/60 backdrop-blur-xs z-50 flex items-end sm:items-center justify-center p-0 sm:p-4" onclick="if(event.target===this) closeTaskDetailModal()">
      <div class="bg-canvas rounded-t-[28px] sm:rounded-[28px] max-w-xl w-full shadow-2xl overflow-hidden animate-fade flex flex-col max-h-[94vh]">

        <!-- Top bar -->
        <div class="bg-navy text-white px-4 pt-3.5 pb-[18px] flex flex-col gap-3 shrink-0">
          <div class="flex justify-between items-center">
            <button onclick="closeTaskDetailModal()" aria-label="חזרה" title="חזרה"
              class="w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center">
              <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>
            </button>
            <span class="text-[15px] font-semibold">פרטי משימה</span>
            <button onclick="confirmDeleteTask('${task.id}', false)" aria-label="מחיקת משימה" title="מחיקת משימה"
              class="w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center">
              <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>
            </button>
          </div>
          <div class="flex gap-1.5 flex-wrap">
            <span class="text-xs font-semibold bg-white/15 px-2.5 py-1 rounded-full">${escapeHTML(task.category)}</span>
            <span class="text-xs font-bold bg-gold text-navy-dark px-2.5 py-1 rounded-full">${taskTimingLabel(task)}</span>
          </div>
          <h1 class="m-0 text-2xl font-extrabold leading-snug">${escapeHTML(task.title)}</h1>
          ${task.description ? `<p class="m-0 text-sm leading-relaxed text-[#C9D3E8]">${escapeHTML(task.description)}</p>` : ''}
        </div>

        <!-- Body -->
        <div id="td-body" class="px-5 pt-4 pb-5 overflow-y-auto flex-1 flex flex-col gap-[18px]">

          <!-- Due date -->
          <div class="bg-white border border-line rounded-2xl px-4 py-3.5 flex flex-col gap-3">
            <div class="flex items-center gap-3.5">
              <div class="w-12 h-12 rounded-xl bg-[#E8EEFA] text-tealbrand flex flex-col items-center justify-center shrink-0">
                <span class="text-lg font-extrabold leading-none">${Number(dd)}</span>
                <span class="text-[11px] font-semibold">${HE_MONTHS_SHORT[Number(mm) - 1]}</span>
              </div>
              <div class="flex-1 flex flex-col gap-0.5 min-w-0">
                <span class="text-[15px] font-bold">${formatDotDate(task.due_date)} · ${whenText}</span>
                <span class="text-xs text-muted">${task.is_relative ? 'מחושב לפי תאריך הפרישה' : 'תאריך שנקבע ידנית'}</span>
              </div>
              <button type="button" onclick="document.getElementById('td_date_box').classList.toggle('hidden')"
                class="text-[13px] font-semibold text-tealbrand px-1 py-2.5">שינוי</button>
            </div>
            <div id="td_date_box" class="hidden flex flex-col gap-2 pt-3 border-t border-[#EDF0F6]">
              <input type="date" id="td_due_date" value="${task.due_date}" onchange="updateTaskDueDate('${task.id}', this.value)" class="field font-semibold" />
              <button type="button" onclick="setTaskDayAfterRetirement('${task.id}')"
                class="h-10 rounded-xl border border-tealbrand text-tealbrand hover:bg-[#E8EEFA] text-xs font-bold transition">
                קבע ליום שאחרי הפרישה (${formatDotDate(addDaysToDateStr(State.profile.retirement_date, 1))})
              </button>
            </div>
          </div>

          <!-- Status -->
          <div class="flex flex-col gap-2">
            <span class="text-[13px] font-bold text-[#465068]">סטטוס</span>
            <div class="flex flex-wrap gap-2">
              ${Object.entries(STATUS_LABELS).map(([k, v]) => {
                const active = task.status === k;
                return `
                  <button type="button" onclick="setTaskStatusFromModal('${task.id}', '${k}')" aria-pressed="${active}"
                    class="h-9 px-3.5 rounded-full text-[13px] transition ${active ? 'border-2 border-navy bg-navy text-white font-bold' : 'border border-line bg-white text-[#465068] font-semibold hover:border-navy'}">
                    ${v.label}
                  </button>
                `;
              }).join('')}
            </div>
          </div>

          <!-- Documents -->
          <div class="flex flex-col gap-2">
            <div class="flex justify-between items-baseline">
              <span class="text-[13px] font-bold text-[#465068]">מסמכים</span>
              <span class="text-xs text-muted">${taskFiles.length === 0 ? 'עדיין לא צורפו' : taskFiles.length === 1 ? 'מסמך אחד צורף' : `${taskFiles.length} מסמכים צורפו`}</span>
            </div>
            <div class="bg-white border border-line rounded-2xl flex flex-col">
              ${taskFiles.map(f => `
                <div class="flex items-center gap-3 px-3.5 py-3 border-b border-[#EDF0F6]">
                  <span class="w-7 h-7 rounded-full bg-[#1E7B4F] flex items-center justify-center shrink-0">${icon('check', 14, '#FFFFFF', 3)}</span>
                  <div class="flex-1 min-w-0 flex flex-col">
                    <span class="text-sm font-semibold truncate">${escapeHTML(f.name)}</span>
                    <span class="text-xs text-muted">${formatBytes(f.size)}</span>
                  </div>
                  <button type="button" onclick="previewAttachment('${f.id}')" class="text-[13px] font-semibold text-tealbrand px-1.5 py-2.5">צפייה</button>
                  <button type="button" onclick="downloadAttachment('${f.id}')" class="text-[13px] font-semibold text-tealbrand px-1.5 py-2.5">הורדה</button>
                  <button type="button" onclick="deleteAttachmentFromUI('${f.id}', true, '${task.id}')" aria-label="מחק קובץ" title="מחק קובץ" class="w-9 h-9 rounded-full text-[#B3261E] hover:bg-[#FBE9E7] text-lg leading-none">&times;</button>
                </div>
              `).join('')}
              ${recDocs.map(doc => `
                <div class="flex items-center gap-3 px-3.5 py-3 border-b border-[#EDF0F6]">
                  <span class="w-7 h-7 rounded-full border-2 border-dashed border-[#B3BED2] box-border shrink-0"></span>
                  <span class="flex-1 text-sm font-semibold">${escapeHTML(doc)}</span>
                  <label class="h-8 px-3 rounded-full border border-tealbrand bg-white text-tealbrand text-xs font-bold cursor-pointer flex items-center hover:bg-[#E8EEFA]">
                    + צירוף
                    ${fileInput}
                  </label>
                </div>
              `).join('')}
              <label class="flex items-center justify-center gap-2 px-3.5 py-3 text-tealbrand text-sm font-bold cursor-pointer hover:bg-canvas rounded-b-2xl">
                <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15.2 7l-6.6 6.6a2 2 0 102.8 2.8l6.4-6.6a4 4 0 00-5.6-5.6l-6.4 6.6a6 6 0 108.5 8.5L20.5 13"/></svg>
                צרף מסמך / צלם
                ${fileInput}
              </label>
            </div>
            <span class="text-[11px] text-muted">הקבצים נשמרים במכשיר שלך בלבד.</span>
          </div>

          <!-- Contact -->
          <div class="flex flex-col gap-2">
            <span class="text-[13px] font-bold text-[#465068]">גורם מטפל / איש קשר</span>
            <div class="bg-white border border-line rounded-2xl px-3.5 py-3 flex items-center gap-3">
              <span class="w-10 h-10 rounded-full bg-[#E8EEFA] text-tealbrand flex items-center justify-center shrink-0">
                <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/></svg>
              </span>
              <div class="flex-1 min-w-0 flex flex-col gap-1">
                <input type="text" value="${escapeHTML(task.contact_name || '')}" oninput="updateTaskField('${task.id}', 'contact_name', this.value)"
                  placeholder="שם נציג / סוכן / משאבי אנוש" aria-label="שם איש קשר"
                  class="w-full text-sm font-semibold border-0 border-b border-transparent focus:border-line outline-none bg-transparent" />
                <input type="tel" value="${escapeHTML(task.contact_phone || '')}" oninput="updateTaskField('${task.id}', 'contact_phone', this.value)"
                  placeholder="טלפון" aria-label="טלפון איש קשר"
                  class="w-full text-xs text-muted border-0 border-b border-transparent focus:border-line outline-none bg-transparent" />
              </div>
              ${task.contact_phone ? `
                <a href="tel:${escapeHTML(task.contact_phone.replace(/[^\d+]/g, ''))}" aria-label="התקשרות" title="התקשרות"
                  class="w-11 h-11 rounded-full border border-line bg-white text-tealbrand flex items-center justify-center shrink-0 hover:border-tealbrand">
                  <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2"/></svg>
                </a>
              ` : ''}
            </div>
          </div>

          <!-- Notes -->
          <label class="flex flex-col gap-2">
            <span class="text-[13px] font-bold text-[#465068]">הערות, מספרי פנייה וסיכומים</span>
            <textarea rows="3" oninput="updateTaskField('${task.id}', 'notes', this.value)"
              placeholder="רשום כאן מספר פנייה, סיכום שיחה או דגשים..." class="field text-sm">${escapeHTML(task.notes || '')}</textarea>
          </label>

          <!-- Edit task details -->
          <details class="bg-white border border-line rounded-2xl group">
            <summary class="px-4 py-3.5 text-sm font-bold text-tealbrand cursor-pointer list-none flex justify-between items-center">
              עריכת פרטי המשימה
              <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" class="transition group-open:rotate-180"><path d="M6 9l6 6 6-6"/></svg>
            </summary>
            <div class="px-4 pb-4 flex flex-col gap-3">
              <label class="block">
                <span class="field-label">כותרת המשימה</span>
                <input type="text" value="${escapeHTML(task.title)}" oninput="updateTaskField('${task.id}', 'title', this.value)" class="field font-semibold" />
              </label>
              <label class="block">
                <span class="field-label">תיאור והנחיות ביצוע</span>
                <textarea rows="2" oninput="updateTaskField('${task.id}', 'description', this.value)" class="field text-sm">${escapeHTML(task.description || '')}</textarea>
              </label>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label class="block">
                  <span class="field-label">קטגוריה</span>
                  <select onchange="updateTaskField('${task.id}', 'category', this.value)" class="field text-sm font-semibold">
                    ${CATEGORIES.map(c => `<option value="${c}" ${task.category === c ? 'selected' : ''}>${c}</option>`).join('')}
                  </select>
                </label>
                <label class="block">
                  <span class="field-label">שיוך להסכם פרישה</span>
                  <select onchange="updateTaskField('${task.id}', 'agreement_scope', this.value)" class="field text-sm font-semibold">
                    <option value="both" ${(task.agreement_scope || 'both') === 'both' ? 'selected' : ''}>הסכם הבינלאומי + אוצר החייל</option>
                    <option value="beinleumi" ${task.agreement_scope === 'beinleumi' ? 'selected' : ''}>הסכם הבינלאומי בלבד</option>
                    <option value="otzar" ${task.agreement_scope === 'otzar' ? 'selected' : ''}>הסכם אוצר החייל בלבד</option>
                  </select>
                </label>
              </div>
            </div>
          </details>
        </div>

        <!-- Bottom action -->
        <div class="px-5 pt-3 pb-5 bg-white border-t border-line flex gap-2.5 shrink-0 safe-bottom">
          <button type="button" onclick="toggleTaskDoneFromModal('${task.id}')"
            class="flex-1 h-[52px] rounded-[14px] text-base font-extrabold flex items-center justify-center gap-2 transition ${isDone ? 'bg-white border border-line text-[#465068] hover:border-navy' : 'bg-gold hover:bg-gold-dark text-navy-dark'}">
            ${isDone ? 'החזרה לביצוע' : `${icon('check', 20, 'currentColor', 2.5)} סימון המשימה כהושלמה`}
          </button>
          <button type="button" onclick="closeTaskDetailModal()"
            class="h-[52px] px-5 rounded-[14px] bg-navy hover:bg-navy-light text-white text-sm font-bold">
            סגירה
          </button>
        </div>
      </div>
    </div>
  `;
}

function updateTaskField(taskId, field, value) {
  const task = State.tasks.find(t => t.id === taskId);
  if (!task) return;
  task[field] = value;
  State.save();
}

function setTaskStatusFromModal(taskId, status) {
  const task = State.tasks.find(t => t.id === taskId);
  if (!task) return;
  task.status = status;
  State.save();
  showToast(`הסטטוס עודכן ל"${STATUS_LABELS[status]?.label || status}"`);
  refreshTaskDetailModal(taskId);
  renderApp();
}

function toggleTaskDoneFromModal(taskId) {
  const task = State.tasks.find(t => t.id === taskId);
  if (!task) return;
  const nowDone = task.status !== 'done';
  task.status = nowDone ? 'done' : 'todo';
  State.save();
  if (nowDone) {
    showToast('כל הכבוד! המשימה סומנה כהושלמה');
    closeTaskDetailModal();
  } else {
    showToast('המשימה הוחזרה לביצוע');
    refreshTaskDetailModal(taskId);
    renderApp();
  }
}

function updateTaskDueDate(taskId, newDate) {
  if (!newDate) return;
  const task = State.tasks.find(t => t.id === taskId);
  if (!task) return;
  task.due_date = newDate;
  task.is_relative = false;
  State.save();
  showToast('תאריך היעד עודכן');
  refreshTaskDetailModal(taskId);
  renderApp();
}

function setTaskDayAfterRetirement(taskId) {
  const task = State.tasks.find(t => t.id === taskId);
  if (!task || !State.profile) return;
  const nextDay = addDaysToDateStr(State.profile.retirement_date, 1);
  task.is_relative = true;
  task.offset_days = 1;
  task.due_date = nextDay;
  State.save();
  showToast('המשימה עודכנה ליום לאחר תאריך הפרישה (+1)');
  refreshTaskDetailModal(taskId);
  renderApp();
}

function confirmDeleteTask(taskId, fromCard = false) {
  const modalRoot = document.getElementById('modal-root');
  modalRoot.innerHTML = `
    <div class="fixed inset-0 bg-navy-dark/70 z-[60] flex items-center justify-center p-4">
      <div class="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl space-y-4 animate-fade">
        <h3 class="m-0 font-bold text-lg">מחיקת משימה</h3>
        <p class="m-0 text-sm text-[#465068]">האם למחוק משימה זו לצמיתות? אם אינך זקוק לה כרגע, תוכל פשוט לסמן אותה כ"לא רלוונטי".</p>
        <div class="flex justify-end gap-2 pt-2">
          <button onclick="${fromCard ? 'closeModal()' : `openTaskDetailModal('${taskId}')`}" class="h-11 px-4 rounded-xl bg-white border border-line text-[#465068] text-sm font-bold">ביטול</button>
          <button onclick="executeDeleteTask('${taskId}')" class="h-11 px-4 rounded-xl bg-[#B3261E] hover:bg-[#8F1E18] text-white text-sm font-bold">מחק לצמיתות</button>
        </div>
      </div>
    </div>
  `;
}

async function executeDeleteTask(taskId) {
  State.tasks = State.tasks.filter(t => t.id !== taskId);
  State.save();
  await FilesDB.deleteFilesByTask(taskId);
  await State.refreshAttachmentsMeta();
  closeModal();
  showToast('המשימה נמחקה');
  renderApp();
}
