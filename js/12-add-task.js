/**
 * ============================================================================
 * 12. ADD CUSTOM TASK MODAL (WITH AGREEMENT SCOPE SELECTOR)
 * ============================================================================
 */
function openAddTaskModal() {
  const userAg = State.profile ? State.profile.agreement_type : 'both';
  const modalRoot = document.getElementById('modal-root');
  modalRoot.innerHTML = `
    <div class="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4" onclick="if(event.target===this) closeModal()">
      <div class="bg-white rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden animate-fade">
        <div class="bg-navy text-white px-6 py-4 flex items-center justify-between">
          <h3 class="font-bold text-lg">הוספת משימה חדשה</h3>
          <button onclick="closeModal()" class="text-slate-300 hover:text-white text-2xl leading-none">&times;</button>
        </div>

        <form id="add-custom-task-form" class="p-6 space-y-4">
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1">כותרת המשימה <span class="text-red-500">*</span></label>
            <input type="text" id="ct_title" required placeholder="לדוגמה: פגישה עם רואה חשבון / בדיקת קרן השתלמות"
              class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm" />
          </div>

          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1">תיאור קצר</label>
            <input type="text" id="ct_desc" placeholder="פירוט הפעולה הנדרשת"
              class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm" />
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">קטגוריה</label>
              <select id="ct_cat" class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold">
                ${CATEGORIES.map(c => `<option value="${c}">${c}</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">רלוונטיות להסכם</label>
              <select id="ct_agreement" class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-bold text-navy">
                <option value="both" selected>הסכם הבינלאומי + אוצר החייל</option>
                <option value="beinleumi" ${userAg === 'beinleumi' ? '' : ''}>הסכם הבינלאומי בלבד</option>
                <option value="otzar" ${userAg === 'otzar' ? '' : ''}>הסכם אוצר החייל בלבד</option>
              </select>
            </div>
          </div>

          <div class="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-3">
            <label class="block text-xs font-bold text-navy">אופן תזמון המשימה</label>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button type="button" id="mode_nextday_btn" onclick="setCustomScheduleMode('next_day')"
                class="py-2 px-2.5 rounded-lg text-xs font-bold bg-navy text-white transition">יום לאחר הפרישה</button>
              <button type="button" id="mode_rel_btn" onclick="setCustomScheduleMode('relative')"
                class="py-2 px-2.5 rounded-lg text-xs font-bold bg-white border border-slate-300 text-slate-700 transition">יחסית לפרישה (ימים)</button>
              <button type="button" id="mode_abs_btn" onclick="setCustomScheduleMode('absolute')"
                class="py-2 px-2.5 rounded-lg text-xs font-bold bg-white border border-slate-300 text-slate-700 transition">תאריך קבוע בלוח</button>
            </div>

            <div id="schedule_nextday_box" class="bg-teal-50/80 border border-teal-200 rounded-xl px-3.5 py-2.5 text-xs text-navy font-semibold">
              המשימה תתוזמן אוטומטית ליום שאחרי תאריך הפרישה: <strong>${formatHebrewDate(addDaysToDateStr(State.profile.retirement_date, 1))}</strong> (ותתעדכן אוטומטית אם מועד הפרישה ישתנה).
            </div>

            <div id="schedule_relative_box" class="hidden flex items-center gap-2">
              <input type="number" id="ct_offset" value="-14" class="w-24 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-center" />
              <span class="text-xs text-slate-600">ימים ביחס לפרישה (מספר שלילי = לפני, חיובי = אחרי)</span>
            </div>

            <div id="schedule_absolute_box" class="hidden">
              <input type="date" id="ct_date" value="${State.profile.retirement_date}" class="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-bold" />
            </div>
          </div>

          <div class="flex justify-end gap-2 pt-2">
            <button type="button" onclick="closeModal()" class="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-sm font-bold">ביטול</button>
            <button type="submit" class="px-5 py-2.5 rounded-xl bg-tealbrand text-white text-sm font-bold shadow-sm">הוסף משימה</button>
          </div>
        </form>
      </div>
    </div>
  `;

  window._customScheduleMode = 'next_day';
  document.getElementById('add-custom-task-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const title = document.getElementById('ct_title').value.trim();
    const desc = document.getElementById('ct_desc').value.trim();
    const cat = document.getElementById('ct_cat').value;
    const agScope = document.getElementById('ct_agreement').value;
    const mode = window._customScheduleMode;

    let isRel = true;
    let offset = 1;
    let dueDate = addDaysToDateStr(State.profile.retirement_date, 1);

    if (mode === 'next_day') {
      isRel = true;
      offset = 1;
      dueDate = addDaysToDateStr(State.profile.retirement_date, 1);
    } else if (mode === 'relative') {
      isRel = true;
      offset = Number(document.getElementById('ct_offset').value || 0);
      dueDate = addDaysToDateStr(State.profile.retirement_date, offset);
    } else {
      isRel = false;
      offset = 0;
      dueDate = document.getElementById('ct_date').value;
    }

    State.tasks.push({
      id: 'custom_' + Date.now(),
      title,
      description: desc,
      category: cat,
      agreement_scope: agScope,
      is_relative: isRel,
      offset_days: offset,
      due_date: dueDate,
      status: 'todo',
      rec_docs: [],
      notes: '',
      contact_name: '',
      contact_phone: '',
      is_custom: true
    });
    State.save();
    closeModal();
    showToast('המשימה נוספה בהצלחה!');
    renderApp();
  });
}

function setCustomScheduleMode(mode) {
  window._customScheduleMode = mode;
  const nextBtn = document.getElementById('mode_nextday_btn');
  const relBtn = document.getElementById('mode_rel_btn');
  const absBtn = document.getElementById('mode_abs_btn');
  const nextBox = document.getElementById('schedule_nextday_box');
  const relBox = document.getElementById('schedule_relative_box');
  const absBox = document.getElementById('schedule_absolute_box');

  const activeClass = 'py-2 px-2.5 rounded-lg text-xs font-bold bg-navy text-white transition';
  const inactiveClass = 'py-2 px-2.5 rounded-lg text-xs font-bold bg-white border border-slate-300 text-slate-700 transition';

  nextBtn.className = mode === 'next_day' ? activeClass : inactiveClass;
  relBtn.className = mode === 'relative' ? activeClass : inactiveClass;
  absBtn.className = mode === 'absolute' ? activeClass : inactiveClass;

  nextBox.classList.toggle('hidden', mode !== 'next_day');
  relBox.classList.toggle('hidden', mode !== 'relative');
  absBox.classList.toggle('hidden', mode !== 'absolute');
}

