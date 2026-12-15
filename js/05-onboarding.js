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

  const agreementOption = (value, title, sub) => `
    <label class="bg-white border border-line rounded-[14px] p-3 flex items-center gap-2.5 cursor-pointer transition has-[:checked]:border-2 has-[:checked]:border-navy has-[:checked]:p-[11px]">
      <input type="radio" name="ob_agreement" value="${value}" ${selectedAgreement === value ? 'checked' : ''} class="w-[18px] h-[18px] m-0 accent-navy" />
      <span class="flex flex-col">
        <span class="text-sm font-bold">${title}</span>
        <span class="text-[11px] text-muted">${sub}</span>
      </span>
    </label>
  `;

  app.innerHTML = `
    <div class="min-h-screen bg-navy-dark flex flex-col items-center">
      <div class="w-full max-w-md flex-1 flex flex-col overflow-hidden">
        <!-- Hero -->
        <div class="relative px-6 pt-12 pb-7 text-white flex flex-col gap-3">
          <div class="absolute -top-[60px] -left-[70px] w-[220px] h-[220px] rounded-full border-[28px] border-[rgba(255,193,14,0.16)] pointer-events-none"></div>
          <div class="flex justify-between items-start gap-2 relative">
            <div class="w-14 h-14 rounded-2xl bg-gold flex items-center justify-center">
              <svg aria-hidden="true" width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#061942" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19h4v-4h4v-4h4V7h4"/></svg>
            </div>
            <div class="flex flex-wrap justify-end gap-1.5">
              ${typeof isAppInstalled === 'function' && isAppInstalled() ? '' : `
                <button type="button" onclick="handleInstallClick()"
                  class="text-xs font-extrabold bg-white text-navy hover:bg-gold-soft px-3 py-2 rounded-full transition">
                  שמירה במסך הבית
                </button>
              `}
              ${existing ? `
                <button type="button" onclick="returnToDashboard()"
                  class="text-xs font-bold bg-white/10 hover:bg-white/20 border border-white/20 px-3 py-2 rounded-full transition">
                  חזרה לתוכנית הפעילה
                </button>
              ` : ''}
            </div>
          </div>
          <h1 class="m-0 text-[30px] font-extrabold leading-tight relative">ברוכים הבאים ל"צעד לפרישה"</h1>
          <p class="m-0 text-base leading-relaxed text-[#C9D3E8] relative">הזן את פרטיך האישיים ובחר את הסכם הפרישה שלך — המערכת תטען אוטומטית את כל המשימות הרלוונטיות ותבנה לך ציר זמן אישי.</p>
          <span class="self-start flex items-center gap-1.5 text-xs font-semibold bg-white/10 border border-white/20 px-3 py-1 rounded-full relative">
            <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#FFC10E" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/></svg>
            100% פרטי ומקומי במכשיר שלך
          </span>
        </div>

        <!-- Form sheet -->
        <form id="onboarding-form" class="flex-1 bg-canvas rounded-t-[28px] px-6 pt-6 pb-7 flex flex-col gap-4 animate-fade">
          <fieldset class="border-0 m-0 p-0 flex flex-col gap-2">
            <legend class="field-label">בחר הסכם פרישה <span class="text-[#B3261E]">*</span></legend>
            <div class="grid grid-cols-2 gap-2.5">
              ${agreementOption('beinleumi', 'הסכם הבינלאומי', 'משימות הבינלאומי + משותפות')}
              ${agreementOption('otzar', 'הסכם אוצר החייל', 'משימות אוצר החייל + משותפות')}
            </div>
          </fieldset>

          <label>
            <span class="field-label">שם מלא <span class="text-[#B3261E]">*</span></span>
            <input type="text" id="ob_name" required value="${existing ? escapeHTML(existing.full_name) : ''}" placeholder="לדוגמה: ישראל ישראלי" class="field" />
          </label>

          <div class="grid grid-cols-2 gap-3">
            <label>
              <span class="field-label">מספר תעודת זהות <span class="text-[#B3261E]">*</span></span>
              <input type="text" inputmode="numeric" maxlength="9" id="ob_id" required value="${existing ? escapeHTML(existing.id_number) : ''}" placeholder="9 ספרות" class="field" />
            </label>
            <label>
              <span class="field-label">טלפון נייד <span class="text-[#B3261E]">*</span></span>
              <input type="tel" id="ob_phone" required value="${existing ? escapeHTML(existing.phone) : ''}" placeholder="050-0000000" class="field" />
            </label>
          </div>
          <p id="ob_id_error" class="-mt-2 text-xs text-[#B3261E] font-semibold hidden">מספר תעודת זהות אינו תקין (ספרת ביקורת שגויה)</p>

          <label>
            <span class="field-label">כתובת מגורים (עיר ורחוב)</span>
            <input type="text" id="ob_address" value="${existing ? escapeHTML(existing.address || '') : ''}" placeholder="לדוגמה: הרצל 15, מודיעין-מכבים-רעות" class="field" />
          </label>

          <label>
            <span class="field-label">תאריך פרישה מתוכנן (T0) <span class="text-[#B3261E]">*</span></span>
            <input type="date" id="ob_date" required value="${defaultRetireDate}" class="field font-semibold" />
            <span class="block mt-1.5 text-xs text-muted">כל תאריכי היעד של המשימות יחושבו אוטומטית ביחס לתאריך זה. תוכל להוסיף, לערוך או למחוק משימות בכל רגע.</span>
          </label>

          <div class="flex flex-col gap-1 mt-1">
            <button type="submit"
              class="h-[52px] rounded-[14px] bg-gold hover:bg-gold-dark text-navy-dark text-base font-extrabold flex items-center justify-center gap-2 transition">
              <span>${existing ? 'עדכן פרטים והמשך לתוכנית' : 'צור תוכנית פרישה וטען משימות'}</span>
              <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>
            </button>
            <button type="button" onclick="loadQuickDemo()" class="h-11 rounded-[14px] bg-white border border-line text-sm font-bold text-[#465068] hover:border-navy transition">
              נתוני הדגמה
            </button>
          </div>

          <div class="mt-auto pt-2 text-center text-xs text-muted font-semibold">פותח ע"י משה יגן</div>
        </form>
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
    State.activeTab = 'home';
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
  State.activeTab = 'home';
  State.save();
  showToast(`נטענו נתוני הדגמה (${AGREEMENTS[selectedAg].label})!`, 'info');
  renderApp();
}
