/**
 * ============================================================================
 * 5. ONBOARDING RENDERING & HANDLERS (SINGLE STEP + AGREEMENT SELECTION)
 * ============================================================================
 */
function renderOnboarding() {
  const app = document.getElementById('app');
  const existing = State.profile;
  const defaultRetireDate = existing ? existing.retirement_date : addDaysToDateStr(new Date().toISOString().slice(0, 10), 75);
  const selectedAgreement = existing ? existing.agreement_type : 'beinleumi';

  app.innerHTML = `
    <div class="min-h-screen bg-gradient-to-b from-navy to-navy-dark flex flex-col justify-center items-center p-4">
      <div class="w-full max-w-xl bg-white rounded-2xl shadow-2xl overflow-hidden animate-fade">
        <!-- Header -->
        <div class="bg-navy text-white p-6 border-b border-navy-light">
          <div class="flex items-center justify-between gap-2 mb-2">
            <span class="inline-flex items-center gap-1.5 text-xs font-bold bg-tealbrand/20 text-teal-200 border border-teal-400/30 px-3 py-1 rounded-full">
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/></svg>
              100% פרטי ומקומי במכשיר שלך
            </span>
            ${existing ? `
              <button type="button" onclick="returnToDashboard()"
                class="inline-flex items-center gap-1.5 text-xs font-bold bg-white/15 hover:bg-white/25 text-white border border-white/25 px-3 py-1.5 rounded-xl transition">
                <span>חזרה לתוכנית הפעילה</span>
                <svg class="w-3.5 h-3.5 rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>
              </button>
            ` : ''}
          </div>
          <h1 class="text-2xl sm:text-3xl font-bold tracking-tight">ברוכים הבאים ל"צעד לפרישה"</h1>
          <p class="text-slate-200 text-sm mt-1">הזן את פרטיך האישיים ובחר את הסכם הפרישה שלך — המערכת תטען אוטומטית את כל המשימות הרלוונטיות ותבנה לך ציר זמן אישי.</p>
        </div>

        <!-- Form -->
        <form id="onboarding-form" class="p-6 space-y-4">
          <!-- Agreement Selector -->
          <div class="bg-slate-50 border border-slate-200 rounded-xl p-4">
            <label class="block text-sm font-bold text-navy mb-2">בחר הסכם פרישה <span class="text-red-500">*</span></label>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label class="relative flex items-center gap-3 p-3.5 rounded-xl border-2 border-slate-200 bg-white cursor-pointer hover:border-tealbrand transition has-[:checked]:border-tealbrand has-[:checked]:bg-teal-50/40">
                <input type="radio" name="ob_agreement" value="beinleumi" ${selectedAgreement === 'beinleumi' ? 'checked' : ''} class="w-4 h-4 text-tealbrand focus:ring-tealbrand" />
                <div>
                  <div class="font-bold text-sm text-slate-900">הסכם הבינלאומי</div>
                  <div class="text-xs text-slate-500">משימות הבינלאומי + משותפות</div>
                </div>
              </label>
              <label class="relative flex items-center gap-3 p-3.5 rounded-xl border-2 border-slate-200 bg-white cursor-pointer hover:border-tealbrand transition has-[:checked]:border-tealbrand has-[:checked]:bg-teal-50/40">
                <input type="radio" name="ob_agreement" value="otzar" ${selectedAgreement === 'otzar' ? 'checked' : ''} class="w-4 h-4 text-tealbrand focus:ring-tealbrand" />
                <div>
                  <div class="font-bold text-sm text-slate-900">הסכם אוצר החייל</div>
                  <div class="text-xs text-slate-500">משימות אוצר החייל + משותפות</div>
                </div>
              </label>
            </div>
          </div>

          <div>
            <label class="block text-sm font-bold text-slate-700 mb-1">שם מלא <span class="text-red-500">*</span></label>
            <input type="text" id="ob_name" required value="${existing ? escapeHTML(existing.full_name) : ''}" placeholder="לדוגמה: ישראל ישראלי"
              class="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-slate-900 focus:border-tealbrand focus:ring-2 focus:ring-tealbrand/20 outline-none" />
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-bold text-slate-700 mb-1">מספר תעודת זהות <span class="text-red-500">*</span></label>
              <input type="text" inputmode="numeric" maxlength="9" id="ob_id" required value="${existing ? escapeHTML(existing.id_number) : ''}" placeholder="9 ספרות"
                class="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-slate-900 focus:border-tealbrand focus:ring-2 focus:ring-tealbrand/20 outline-none" />
              <p id="ob_id_error" class="text-xs text-red-600 font-semibold mt-1 hidden">מספר תעודת זהות אינו תקין (ספרת ביקורת שגויה)</p>
            </div>
            <div>
              <label class="block text-sm font-bold text-slate-700 mb-1">טלפון נייד <span class="text-red-500">*</span></label>
              <input type="tel" id="ob_phone" required value="${existing ? escapeHTML(existing.phone) : ''}" placeholder="050-0000000"
                class="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-slate-900 focus:border-tealbrand focus:ring-2 focus:ring-tealbrand/20 outline-none" />
            </div>
          </div>

          <div>
            <label class="block text-sm font-bold text-slate-700 mb-1">כתובת מגורים (עיר ורחוב)</label>
            <input type="text" id="ob_address" value="${existing ? escapeHTML(existing.address || '') : ''}" placeholder="לדוגמה: הרצל 15, מודיעין-מכבים-רעות"
              class="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-slate-900 focus:border-tealbrand focus:ring-2 focus:ring-tealbrand/20 outline-none" />
          </div>

          <div class="bg-teal-50/70 border border-teal-200 rounded-xl p-4">
            <label class="block text-sm font-bold text-navy mb-1">תאריך פרישה מתוכנן (T0) <span class="text-red-500">*</span></label>
            <input type="date" id="ob_date" required value="${defaultRetireDate}"
              class="w-full rounded-xl border border-teal-300 bg-white px-4 py-2.5 text-slate-900 font-bold focus:border-tealbrand focus:ring-2 focus:ring-tealbrand/20 outline-none" />
            <p class="text-xs text-slate-600 mt-1.5">כל תאריכי היעד של המשימות יחושבו אוטומטית ביחס לתאריך זה. תוכל להוסיף, לערוך או למחוק משימות בכל רגע.</p>
          </div>

          <div class="pt-2 flex flex-col sm:flex-row gap-3">
            <button type="submit"
              class="flex-1 bg-tealbrand hover:bg-tealbrand-dark text-white font-bold py-3 px-5 rounded-xl shadow-md transition flex items-center justify-center gap-2">
              <span>${existing ? 'עדכן פרטים והמשך לתוכנית' : 'צור תוכנית פרישה וטען משימות'}</span>
              <svg class="w-5 h-5 rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>
            </button>
            <button type="button" onclick="loadQuickDemo()"
              class="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-3 px-4 rounded-xl transition text-sm">
              נתוני הדגמה
            </button>
          </div>
        </form>
        <div class="bg-slate-50 border-t border-slate-100 py-2.5 px-4 text-center text-xs text-slate-500 font-semibold">
          פותח ע"י משה יגן
        </div>
      </div>
    </div>
  `;

  document.getElementById('onboarding-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('ob_name').value.trim();
    const idNum = document.getElementById('ob_id').value.trim().padStart(9, '0');
    const phone = document.getElementById('ob_phone').value.trim();
    const address = document.getElementById('ob_address').value.trim();
    const retDate = document.getElementById('ob_date').value;
    const agreementType = document.querySelector('input[name="ob_agreement"]:checked').value;

    const errEl = document.getElementById('ob_id_error');
    if (!validateIsraeliID(idNum)) {
      errEl.classList.remove('hidden');
      document.getElementById('ob_id').focus();
      return;
    }
    errEl.classList.add('hidden');

    const isUpdatingExisting = Boolean(State.profile);
    const prevAgreement = State.profile ? State.profile.agreement_type : null;
    const prevDate = State.profile ? State.profile.retirement_date : null;

    State.profile = {
      full_name: name,
      id_number: idNum,
      phone,
      address,
      retirement_date: retDate,
      agreement_type: agreementType
    };

    if (!isUpdatingExisting) {
      State.tasks = State.buildInitialTasksForAgreement(retDate, agreementType);
      showToast(`נטענו ${State.tasks.length} משימות עבור ${AGREEMENTS[agreementType].label}!`);
    } else if (prevAgreement !== agreementType) {
      State.syncTasksOnAgreementChange(agreementType, retDate);
      showToast(`הפרטים עודכנו והותאמו ל${AGREEMENTS[agreementType].label}!`);
    } else if (prevDate !== retDate) {
      State.recalculateRelativeDates(retDate);
      showToast('הפרטים ותאריכי ציר הזמן עודכנו!');
    } else {
      showToast('הפרטים עודכנו בהצלחה!');
    }

    State.forceOnboarding = false;
    State.save();
    renderApp();
  });
}

function openHomeScreen() {
  State.forceOnboarding = true;
  renderApp();
}

function returnToDashboard() {
  State.forceOnboarding = false;
  renderApp();
}

function loadQuickDemo() {
  const demoRetire = addDaysToDateStr(new Date().toISOString().slice(0, 10), 42);
  const selectedAg = document.querySelector('input[name="ob_agreement"]:checked')?.value || 'beinleumi';
  State.profile = {
    full_name: 'דוד כהן',
    id_number: '012345674',
    phone: '052-8473920',
    address: 'הנשיא 24, מודיעין-מכבים-רעות',
    retirement_date: demoRetire,
    agreement_type: selectedAg
  };
  const tasks = State.buildInitialTasksForAgreement(demoRetire, selectedAg);
  tasks.forEach(t => {
    if (t.template_id === 'fin_1' || t.template_id === 'fin_2') t.status = 'done';
    if (t.template_id === 'fin_3') {
      t.status = 'waiting';
      t.contact_name = 'רונית לוי (מתכננת פרישה)';
      t.contact_phone = '054-3321199';
      t.notes = 'נשלחו דוחות המסלקה לבדיקה, ממתין לסימולציית מס.';
    }
  });
  State.tasks = tasks;
  State.forceOnboarding = false;
  State.save();
  showToast(`נטענו נתוני הדגמה (${AGREEMENTS[selectedAg].label})!`, 'info');
  renderApp();
}

