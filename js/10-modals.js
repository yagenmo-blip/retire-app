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

  modalRoot.innerHTML = `
    <div class="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4" onclick="if(event.target===this) closeModal()">
      <div class="bg-white rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden animate-fade">
        <div class="bg-navy text-white px-6 py-4 flex items-center justify-between">
          <h3 class="font-bold text-lg">תיק פורש — פרטים אישיים</h3>
          <button onclick="closeModal()" class="text-slate-300 hover:text-white text-xl leading-none">&times;</button>
        </div>

        ${!editMode ? `
          <div class="p-6 space-y-4">
            <div class="bg-slate-50 rounded-xl border border-slate-200 p-4 space-y-2.5 text-sm">
              <div class="flex justify-between"><span class="text-slate-500">שם מלא:</span><strong class="text-slate-900">${escapeHTML(p.full_name)}</strong></div>
              <div class="flex justify-between"><span class="text-slate-500">תעודת זהות:</span><strong class="text-slate-900 font-mono">${escapeHTML(p.id_number)}</strong></div>
              <div class="flex justify-between"><span class="text-slate-500">הסכם פרישה:</span><strong class="text-navy">${escapeHTML(agInfo.label)}</strong></div>
              <div class="flex justify-between"><span class="text-slate-500">טלפון נייד:</span><strong class="text-slate-900" dir="ltr">${escapeHTML(p.phone)}</strong></div>
              <div class="flex justify-between"><span class="text-slate-500">כתובת מגורים:</span><strong class="text-slate-900">${escapeHTML(p.address || 'לא הוזנה')}</strong></div>
              <div class="flex justify-between border-t border-slate-200 pt-2"><span class="text-slate-500">תאריך פרישה (T0):</span><strong class="text-tealbrand font-bold">${formatHebrewDate(p.retirement_date)}</strong></div>
            </div>

            <div class="flex flex-col sm:flex-row gap-2.5">
              <button onclick='copyTextToClipboard(${JSON.stringify(summaryText)})'
                class="flex-1 bg-tealbrand hover:bg-tealbrand-dark text-white font-bold py-3 px-4 rounded-xl shadow-sm transition flex items-center justify-center gap-2 text-sm">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3"/></svg>
                <span>העתק פרטים למילוי טפסים</span>
              </button>
              <button onclick="openProfileModal(true)"
                class="bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold py-3 px-4 rounded-xl transition text-sm">
                ערוך פרטים / הסכם
              </button>
            </div>
          </div>
        ` : `
          <form id="edit-profile-form" class="p-6 space-y-3.5">
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">הסכם פרישה</label>
              <select id="ep_agreement" class="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-bold text-navy">
                <option value="beinleumi" ${p.agreement_type === 'beinleumi' ? 'selected' : ''}>הסכם הבינלאומי</option>
                <option value="otzar" ${p.agreement_type === 'otzar' ? 'selected' : ''}>הסכם אוצר החייל</option>
              </select>
            </div>
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">שם מלא</label>
              <input type="text" id="ep_name" required value="${escapeHTML(p.full_name)}" class="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm" />
            </div>
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">תעודת זהות</label>
                <input type="text" maxlength="9" id="ep_id" required value="${escapeHTML(p.id_number)}" class="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm" />
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">טלפון נייד</label>
                <input type="tel" id="ep_phone" required value="${escapeHTML(p.phone)}" class="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm" />
              </div>
            </div>
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">כתובת מגורים</label>
              <input type="text" id="ep_address" value="${escapeHTML(p.address)}" class="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm" />
            </div>
            <div class="bg-amber-50 border border-amber-200 rounded-xl p-3">
              <label class="block text-xs font-bold text-amber-900 mb-1">תאריך פרישה מתוכנן</label>
              <input type="date" id="ep_date" required value="${escapeHTML(p.retirement_date)}" class="w-full rounded-xl border border-amber-300 bg-white px-3.5 py-2 text-sm font-bold" />
              <p class="text-[11px] text-amber-800 mt-1">שינוי ההסכם או תאריך הפרישה יעדכן אוטומטית את רשימת המשימות ותאריכי היעד.</p>
            </div>
            <div class="flex justify-end gap-2 pt-2">
              <button type="button" onclick="openProfileModal(false)" class="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-sm font-bold">ביטול</button>
              <button type="submit" class="px-5 py-2 rounded-xl bg-tealbrand text-white text-sm font-bold">שמור שינויים</button>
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

function openTaskDetailModal(taskId) {
  const task = State.tasks.find(t => t.id === taskId);
  if (!task) return;

  const taskFiles = State.attachmentsMeta.filter(f => f.taskId === taskId);
  const modalRoot = document.getElementById('modal-root');

  modalRoot.innerHTML = `
    <div class="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-end sm:items-center justify-center p-0 sm:p-4" onclick="if(event.target===this) { closeModal(); renderApp(); }">
      <div class="bg-white rounded-t-2xl sm:rounded-2xl max-w-xl w-full shadow-2xl overflow-hidden animate-fade flex flex-col max-h-[92vh]">
        <!-- Header -->
        <div class="bg-navy text-white px-5 py-4 flex items-center justify-between shrink-0">
          <div class="flex items-center gap-2">
            <span class="font-bold text-base">עריכת משימה וניהול מסמכים</span>
          </div>
          <button onclick="closeModal(); renderApp();" class="text-slate-300 hover:text-white text-2xl leading-none">&times;</button>
        </div>

        <!-- Body -->
        <div class="p-5 overflow-y-auto space-y-4 flex-1">
          <!-- Editable Title & Description -->
          <div class="space-y-3">
            <div>
              <label class="block text-xs font-bold text-slate-600 mb-1">כותרת המשימה</label>
              <input type="text" value="${escapeHTML(task.title)}" oninput="updateTaskField('${task.id}', 'title', this.value)"
                class="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-bold text-slate-900 focus:border-tealbrand outline-none" />
            </div>
            <div>
              <label class="block text-xs font-bold text-slate-600 mb-1">תיאור והנחיות ביצוע</label>
              <textarea rows="2" oninput="updateTaskField('${task.id}', 'description', this.value)"
                class="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-700 focus:border-tealbrand outline-none">${escapeHTML(task.description || '')}</textarea>
            </div>
          </div>

          <!-- Category & Agreement Scope -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-teal-50/50 p-3.5 rounded-xl border border-teal-200/80">
            <div>
              <label class="block text-xs font-bold text-navy mb-1">קטגוריה</label>
              <select onchange="updateTaskField('${task.id}', 'category', this.value)"
                class="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-slate-800">
                ${CATEGORIES.map(c => `<option value="${c}" ${task.category === c ? 'selected' : ''}>${c}</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="block text-xs font-bold text-navy mb-1">שיוך להסכם פרישה</label>
              <select onchange="updateTaskField('${task.id}', 'agreement_scope', this.value)"
                class="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-navy">
                <option value="both" ${(task.agreement_scope || 'both') === 'both' ? 'selected' : ''}>הסכם הבינלאומי + אוצר החייל</option>
                <option value="beinleumi" ${task.agreement_scope === 'beinleumi' ? 'selected' : ''}>הסכם הבינלאומי בלבד</option>
                <option value="otzar" ${task.agreement_scope === 'otzar' ? 'selected' : ''}>הסכם אוצר החייל בלבד</option>
              </select>
            </div>
          </div>

          <!-- Status & Due Date -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
            <div>
              <label class="block text-xs font-bold text-slate-600 mb-1">סטטוס משימה</label>
              <select id="td_status" onchange="updateTaskField('${task.id}', 'status', this.value)"
                class="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-slate-800">
                ${Object.entries(STATUS_LABELS).map(([k, v]) => `
                  <option value="${k}" ${task.status === k ? 'selected' : ''}>${v.label}</option>
                `).join('')}
              </select>
            </div>
            <div>
              <label class="block text-xs font-bold text-slate-600 mb-1">תאריך יעד לביצוע</label>
              <input type="date" id="td_due_date" value="${task.due_date}" onchange="updateTaskDueDate('${task.id}', this.value)"
                class="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-slate-800" />
              <button type="button" onclick="setTaskDayAfterRetirement('${task.id}')"
                class="mt-1.5 w-full py-1.5 px-2.5 rounded-lg bg-teal-50 hover:bg-teal-100 text-tealbrand border border-teal-200 text-xs font-bold transition">
                קבע ליום לאחר תאריך הפרישה (${formatHebrewDate(addDaysToDateStr(State.profile.retirement_date, 1))})
              </button>
            </div>
          </div>

          <!-- Recommended Docs -->
          ${task.rec_docs && task.rec_docs.length > 0 ? `
            <div>
              <span class="block text-xs font-bold text-slate-600 mb-1.5">מסמכים מומלצים לצירוף במשימה זו:</span>
              <div class="flex flex-wrap gap-1.5">
                ${task.rec_docs.map(doc => `
                  <span class="text-xs bg-teal-50 text-teal-800 border border-teal-200 px-2.5 py-1 rounded-lg font-medium">📄 ${escapeHTML(doc)}</span>
                `).join('')}
              </div>
            </div>
          ` : ''}

          <!-- Attachments Section (IndexedDB) -->
          <div class="border border-slate-200 rounded-xl p-4 space-y-3">
            <div class="flex items-center justify-between">
              <span class="text-sm font-bold text-navy">מסמכים מצורפים (${taskFiles.length})</span>
              <label class="bg-tealbrand hover:bg-tealbrand-dark text-white text-xs font-bold px-3.5 py-2 rounded-xl cursor-pointer transition flex items-center gap-1.5 shadow-xs">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"/></svg>
                <span>צרף מסמך / צלם</span>
                <input type="file" multiple accept="application/pdf,image/*,.doc,.docx,.xls,.xlsx" class="hidden" onchange="handleTaskFileUpload(event, '${task.id}')" />
              </label>
            </div>

            ${taskFiles.length === 0 ? `
              <p class="text-xs text-slate-400 text-center py-2">אין מסמכים מצורפים למשימה זו. הקבצים נשמרים מקומית במכשיר.</p>
            ` : `
              <div class="space-y-2">
                ${taskFiles.map(f => `
                  <div class="flex items-center justify-between bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs">
                    <div class="truncate pl-2">
                      <div class="font-bold text-slate-800 truncate">${escapeHTML(f.name)}</div>
                      <div class="text-slate-400">${formatBytes(f.size)}</div>
                    </div>
                    <div class="flex items-center gap-1.5 shrink-0">
                      <button type="button" onclick="previewAttachment('${f.id}')" class="px-2.5 py-1 rounded-lg bg-white border border-slate-200 font-bold text-slate-700 hover:bg-slate-100">צפה</button>
                      <button type="button" onclick="downloadAttachment('${f.id}')" class="px-2.5 py-1 rounded-lg bg-teal-50 text-tealbrand font-bold hover:bg-teal-100">הורד</button>
                      <button type="button" onclick="deleteAttachmentFromUI('${f.id}', true, '${task.id}')" class="p-1 text-red-500 hover:bg-red-50 rounded-lg">&times;</button>
                    </div>
                  </div>
                `).join('')}
              </div>
            `}
          </div>

          <!-- Contact Person -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-bold text-slate-600 mb-1">גורם מטפל / איש קשר</label>
              <input type="text" value="${escapeHTML(task.contact_name || '')}" oninput="updateTaskField('${task.id}', 'contact_name', this.value)"
                placeholder="שם נציג / סוכן / משאבי אנוש"
                class="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label class="block text-xs font-bold text-slate-600 mb-1">טלפון איש קשר</label>
              <input type="tel" value="${escapeHTML(task.contact_phone || '')}" oninput="updateTaskField('${task.id}', 'contact_phone', this.value)"
                placeholder="050-0000000"
                class="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            </div>
          </div>

          <!-- Notes -->
          <div>
            <label class="block text-xs font-bold text-slate-600 mb-1">הערות, מספרי פנייה וסיכומים</label>
            <textarea rows="3" oninput="updateTaskField('${task.id}', 'notes', this.value)"
              placeholder="רשום כאן מספר פנייה, סיכום שיחה או דגשים..."
              class="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm">${escapeHTML(task.notes || '')}</textarea>
          </div>
        </div>

        <!-- Footer Actions -->
        <div class="px-5 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between shrink-0">
          <button type="button" onclick="confirmDeleteTask('${task.id}', false)" class="text-xs text-red-600 hover:text-red-800 font-bold">
            מחק משימה לצמיתות
          </button>
          <button type="button" onclick="closeModal(); renderApp();" class="bg-navy text-white font-bold px-5 py-2 rounded-xl text-sm">
            סגור ושמור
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

function updateTaskDueDate(taskId, newDate) {
  if (!newDate) return;
  const task = State.tasks.find(t => t.id === taskId);
  if (!task) return;
  task.due_date = newDate;
  task.is_relative = false;
  State.save();
  showToast('תאריך היעד עודכן');
}

function setTaskDayAfterRetirement(taskId) {
  const task = State.tasks.find(t => t.id === taskId);
  if (!task || !State.profile) return;
  const nextDay = addDaysToDateStr(State.profile.retirement_date, 1);
  task.is_relative = true;
  task.offset_days = 1;
  task.due_date = nextDay;
  State.save();
  const dateInput = document.getElementById('td_due_date');
  if (dateInput) dateInput.value = nextDay;
  showToast('המשימה עודכנה ליום לאחר תאריך הפרישה (+1)');
}

function confirmDeleteTask(taskId, fromCard = false) {
  const modalRoot = document.getElementById('modal-root');
  modalRoot.innerHTML = `
    <div class="fixed inset-0 bg-slate-900/70 z-[60] flex items-center justify-center p-4">
      <div class="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl space-y-4 animate-fade">
        <h3 class="font-bold text-lg text-slate-900">מחיקת משימה</h3>
        <p class="text-sm text-slate-600">האם למחוק משימה זו לצמיתות? אם אינך זקוק לה כרגע, תוכל פשוט לסמן אותה כ"לא רלוונטי".</p>
        <div class="flex justify-end gap-2 pt-2">
          <button onclick="${fromCard ? 'closeModal()' : `openTaskDetailModal('${taskId}')`}" class="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-sm font-bold">ביטול</button>
          <button onclick="executeDeleteTask('${taskId}')" class="px-4 py-2 rounded-xl bg-red-600 text-white text-sm font-bold">מחק לצמיתות</button>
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

