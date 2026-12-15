/**
 * ============================================================================
 * 9. TAB 3: TEMPLATE BANK MANAGER, BACKUP & SETTINGS
 * ============================================================================
 */
function renderBackupTab() {
  return `
    <div class="space-y-5 w-full min-w-0">
      <!-- Default Template Bank Manager (For Distributor & User Customization) -->
      <div class="bg-white rounded-2xl p-5 border border-line space-y-4">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h2 class="text-lg font-bold text-navy">ניהול בנק משימות ברירת מחדל (הבינלאומי / אוצר החייל)</h2>
            <p class="text-xs sm:text-sm text-slate-500 mt-0.5">
              כאן ניתן לערוך את תבנית ברירת המחדל, להגדיר לכל משימה אם היא רלוונטית להסכם הבינלאומי, לאוצר החייל או לשניהם יחד, ולהוסיף משימות קבועות לפני שיתוף עם חברים.
            </p>
          </div>
          <button onclick="openAddTemplateTaskModal()"
            class="bg-navy hover:bg-navy-light text-white font-bold px-4 py-2 rounded-xl text-xs sm:text-sm shrink-0 transition">
            + הוסף לתבנית ברירת המחדל
          </button>
        </div>

        <div class="space-y-2 max-h-96 overflow-y-auto pr-1">
          ${State.templateBank.map(tpl => {
            const agMeta = AGREEMENTS[tpl.agreement_scope || 'both'] || AGREEMENTS.both;
            const offsetStr = tpl.offset_days === 0
              ? 'יום הפרישה'
              : tpl.offset_days === 1
              ? 'יום לאחר הפרישה'
              : tpl.offset_days < 0
              ? `${Math.abs(tpl.offset_days)} יום לפני`
              : `${tpl.offset_days} יום אחרי`;
            return `
              <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                <div class="min-w-0">
                  <div class="font-bold text-slate-900 text-sm truncate">${escapeHTML(tpl.title)}</div>
                  <div class="text-slate-500 mt-0.5">${escapeHTML(tpl.category)} • ${offsetStr}</div>
                </div>
                <div class="flex items-center gap-2 shrink-0">
                  <select onchange="updateTemplateAgreementScope('${tpl.id}', this.value)"
                    class="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-800">
                    <option value="both" ${tpl.agreement_scope === 'both' ? 'selected' : ''}>הבינלאומי + אוצר החייל</option>
                    <option value="beinleumi" ${tpl.agreement_scope === 'beinleumi' ? 'selected' : ''}>הסכם הבינלאומי</option>
                    <option value="otzar" ${tpl.agreement_scope === 'otzar' ? 'selected' : ''}>הסכם אוצר החייל</option>
                  </select>
                  <button onclick="deleteTemplateTask('${tpl.id}')" class="p-1.5 text-red-500 hover:bg-red-50 rounded-lg" title="הסר מתבנית ברירת המחדל">&times;</button>
                </div>
              </div>
            `;
          }).join('')}
        </div>

        <div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
          <button onclick="syncCurrentTasksWithTemplate()"
            class="bg-teal-50 hover:bg-teal-100 text-tealbrand border border-teal-200 font-bold px-4 py-2 rounded-xl text-xs transition">
            סנכרן משימות חדשות מהתבנית לרשימה הפעילה שלי
          </button>
          <button onclick="resetTemplateBankToDefault()"
            class="text-xs text-slate-500 hover:text-slate-800 font-semibold underline">
            שחזר תבנית מקורית
          </button>
        </div>
      </div>

      <!-- ZIP Backup Card -->
      <div class="bg-white rounded-2xl p-5 border border-line space-y-4">
        <div class="flex items-start gap-3">
          <div class="w-11 h-11 rounded-xl bg-navy text-white flex items-center justify-center shrink-0">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4"/></svg>
          </div>
          <div>
            <h2 class="text-lg font-bold text-navy">גיבוי ושחזור מלא (קובץ ZIP)</h2>
            <p class="text-sm text-slate-500 mt-0.5">
              מכיוון שהאפליקציה פועלת מקומית על המכשיר ללא שרת, מומלץ לשמור גיבוי מדי פעם או בעת מעבר למכשיר חדש. קובץ ה-ZIP כולל את הפרטים, המשימות, תבנית ברירת המחדל והמסמכים המצורפים.
            </p>
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          <button onclick="exportFullZipBackup()"
            class="bg-tealbrand hover:bg-tealbrand-dark text-white font-bold py-3.5 px-4 rounded-xl shadow-sm transition flex items-center justify-center gap-2 text-sm">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
            <span>ייצוא גיבוי מלא (ZIP)</span>
          </button>

          <label class="bg-navy hover:bg-navy-light text-white font-bold py-3.5 px-4 rounded-xl shadow-sm transition flex items-center justify-center gap-2 text-sm cursor-pointer">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"/></svg>
            <span>שחזור מגיבוי (ZIP)</span>
            <input type="file" accept=".zip" class="hidden" onchange="importFullZipBackup(event)" />
          </label>
        </div>
      </div>

      <!-- Reset Options -->
      <div class="bg-white rounded-2xl p-6 border border-red-200 shadow-sm space-y-3">
        <h3 class="font-bold text-red-700 text-base">איפוס נתוני משתמש</h3>
        <p class="text-xs text-slate-500">פעולה זו תמחק את הפרופיל, המשימות והמסמכים מהמכשיר הנוכחי ותחזיר את האפליקציה למסך ההקמה הראשוני (תוך שמירה על בנק תבניות ברירת המחדל שהגדרת).</p>
        <button onclick="openResetConfirmModal()"
          class="bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 font-bold py-2.5 px-4 rounded-xl text-xs transition">
          אפס נתוני משתמש והתחל מחדש
        </button>
      </div>
    </div>
  `;
}

function updateTemplateAgreementScope(tplId, newScope) {
  const item = State.templateBank.find(t => t.id === tplId);
  if (!item) return;
  item.agreement_scope = newScope;
  State.saveTemplateBank();
  showToast('שיוך ההסכם בתבנית עודכן');
}

function deleteTemplateTask(tplId) {
  State.templateBank = State.templateBank.filter(t => t.id !== tplId);
  State.saveTemplateBank();
  showToast('המשימה הוסרה מתבנית ברירת המחדל');
  renderApp();
}

function syncCurrentTasksWithTemplate() {
  const existingTplIds = new Set(State.tasks.map(t => t.template_id).filter(Boolean));
  const matching = State.templateBank.filter(tpl =>
    !existingTplIds.has(tpl.id) &&
    State.isTaskRelevantForAgreement(tpl.agreement_scope, State.profile.agreement_type)
  );
  if (matching.length === 0) {
    showToast('כל המשימות הרלוונטיות מהתבנית כבר קיימות ברשימה שלך', 'info');
    return;
  }
  matching.forEach(tpl => {
    State.tasks.push({
      id: tpl.id + '_' + Math.random().toString(36).slice(2, 6),
      template_id: tpl.id,
      title: tpl.title,
      description: tpl.description,
      category: tpl.category,
      agreement_scope: tpl.agreement_scope || 'both',
      is_relative: true,
      offset_days: Number(tpl.offset_days || 0),
      due_date: addDaysToDateStr(State.profile.retirement_date, Number(tpl.offset_days || 0)),
      status: 'todo',
      rec_docs: tpl.rec_docs ? [...tpl.rec_docs] : [],
      is_recurring: Boolean(tpl.is_recurring),
      recurring_note: tpl.recurring_note || '',
      notes: '',
      contact_name: '',
      contact_phone: '',
      is_custom: false
    });
  });
  State.save();
  showToast(`נוספו ${matching.length} משימות חדשות לרשימה שלך!`);
  renderApp();
}

function resetTemplateBankToDefault() {
  State.templateBank = JSON.parse(JSON.stringify(DEFAULT_TEMPLATE_TASKS));
  State.saveTemplateBank();
  showToast('תבנית ברירת המחדל שוחזרה למקור');
  renderApp();
}

function openAddTemplateTaskModal() {
  const modalRoot = document.getElementById('modal-root');
  modalRoot.innerHTML = `
    <div class="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4" onclick="if(event.target===this) closeModal()">
      <div class="bg-white rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden animate-fade">
        <div class="bg-navy text-white px-6 py-4 flex items-center justify-between">
          <h3 class="font-bold text-lg">הוספת משימה לבנק ברירת המחדל</h3>
          <button onclick="closeModal()" class="text-slate-300 hover:text-white text-2xl leading-none">&times;</button>
        </div>
        <form id="add-tpl-form" class="p-6 space-y-4">
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1">כותרת המשימה <span class="text-red-500">*</span></label>
            <input type="text" id="tpl_title" required class="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm" />
          </div>
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1">תיאור והנחיות</label>
            <input type="text" id="tpl_desc" class="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm" />
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">קטגוריה</label>
              <select id="tpl_cat" class="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold">
                ${CATEGORIES.map(c => `<option value="${c}">${c}</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">רלוונטיות להסכם</label>
              <select id="tpl_scope" class="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold">
                <option value="both">הסכם הבינלאומי + אוצר החייל</option>
                <option value="beinleumi">הסכם הבינלאומי בלבד</option>
                <option value="otzar">הסכם אוצר החייל בלבד</option>
              </select>
            </div>
          </div>
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1">תזמון ביחס לתאריך הפרישה</label>
            <div class="flex gap-2 mb-2">
              <button type="button" onclick="document.getElementById('tpl_offset').value = 1"
                class="px-3 py-1.5 rounded-lg bg-teal-50 hover:bg-teal-100 text-tealbrand border border-teal-200 text-xs font-bold transition">
                יום לאחר תאריך הפרישה (+1)
              </button>
              <button type="button" onclick="document.getElementById('tpl_offset').value = 0"
                class="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition">
                ביום הפרישה (0)
              </button>
            </div>
            <input type="number" id="tpl_offset" value="-14" class="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-bold" />
            <p class="text-[11px] text-slate-500 mt-1">מספר שלילי = ימים לפני הפרישה, 0 = יום הפרישה, 1 = יום לאחר הפרישה, מספר חיובי = ימים אחרי הפרישה.</p>
          </div>
          <div class="flex justify-end gap-2 pt-2">
            <button type="button" onclick="closeModal()" class="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-sm font-bold">ביטול</button>
            <button type="submit" class="px-5 py-2 rounded-xl bg-tealbrand text-white text-sm font-bold">שמור בתבנית</button>
          </div>
        </form>
      </div>
    </div>
  `;

  document.getElementById('add-tpl-form').addEventListener('submit', (e) => {
    e.preventDefault();
    State.templateBank.push({
      id: 'tpl_' + Date.now(),
      title: document.getElementById('tpl_title').value.trim(),
      description: document.getElementById('tpl_desc').value.trim(),
      category: document.getElementById('tpl_cat').value,
      agreement_scope: document.getElementById('tpl_scope').value,
      offset_days: Number(document.getElementById('tpl_offset').value || 0),
      rec_docs: []
    });
    State.saveTemplateBank();
    closeModal();
    showToast('המשימה נוספה לבנק ברירת המחדל!');
    renderApp();
  });
}


/* Settings screen = personal file card + template bank + backup */
function renderSettingsTab() {
  const p = State.profile;
  const agInfo = AGREEMENTS[p.agreement_type] || AGREEMENTS.beinleumi;
  return `
    <div class="animate-fade flex flex-col">
      ${renderPageHeader('תבניות וגיבוי', 'תיק פורש, בנק משימות ברירת המחדל, גיבוי ושחזור')}

      <div class="bg-white border border-line rounded-2xl px-4 py-3.5 flex items-center gap-3 mb-5">
        <span class="w-11 h-11 rounded-full bg-[#E8EEFA] text-tealbrand font-bold text-sm flex items-center justify-center shrink-0">${escapeHTML(getInitials(p.full_name))}</span>
        <div class="flex-1 min-w-0 flex flex-col">
          <span class="text-[15px] font-bold truncate">${escapeHTML(p.full_name)}</span>
          <span class="text-xs text-muted">${agInfo.label} · פרישה ב־${formatDotDate(p.retirement_date)}</span>
        </div>
        <button onclick="openProfileModal()" class="h-9 px-3.5 rounded-full border border-tealbrand text-tealbrand text-xs font-bold hover:bg-[#E8EEFA] shrink-0">תיק פורש</button>
      </div>

      ${renderBackupTab()}
    </div>
  `;
}
