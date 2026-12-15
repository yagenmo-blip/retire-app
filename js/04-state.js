/**
 * ============================================================================
 * 4. APPLICATION STATE & ENGINE
 * ============================================================================
 */
const State = {
  profile: null, // { full_name, id_number, phone, address, retirement_date, agreement_type }
  tasks: [],
  templateBank: [], // Editable default task bank
  attachmentsMeta: [], // metadata loaded from IndexedDB
  activeTab: 'home', // 'home' | 'tasks' | 'vault' | 'backup'
  vaultQuery: '',
  vaultCategory: 'all',
  forceOnboarding: false, // Allows returning to home/welcome screen anytime without losing data
  filterKPI: 'all', // 'all' | 'overdue' | 'urgent' | 'waiting' | 'done' | 'not_relevant'
  filterCategory: 'all',
  filterAgreement: 'all', // 'all' | 'both' | 'beinleumi' | 'otzar'
  showOtherAgreements: false,
  searchQuery: '',

  load() {
    try {
      const tplRaw = localStorage.getItem(TEMPLATE_STORAGE_KEY);
      if (tplRaw) {
        const savedTpl = JSON.parse(tplRaw);
        const savedIds = new Set(savedTpl.map(t => t.id));
        const newBuiltIns = DEFAULT_TEMPLATE_TASKS.filter(t => !savedIds.has(t.id));
        this.templateBank = [...savedTpl, ...newBuiltIns];
        if (newBuiltIns.length > 0) {
          this.saveTemplateBank();
        }
      } else {
        this.templateBank = JSON.parse(JSON.stringify(DEFAULT_TEMPLATE_TASKS));
      }

      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        this.profile = parsed.profile || null;
        this.tasks = parsed.tasks || [];
      }
    } catch (e) {
      console.error('Failed to load state:', e);
      this.templateBank = JSON.parse(JSON.stringify(DEFAULT_TEMPLATE_TASKS));
    }
  },

  save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        profile: this.profile,
        tasks: this.tasks
      }));
    } catch (e) {
      showToast('שגיאה בשמירת הנתונים בדפדפן', 'error');
    }
  },

  saveTemplateBank() {
    try {
      localStorage.setItem(TEMPLATE_STORAGE_KEY, JSON.stringify(this.templateBank));
    } catch (e) {
      showToast('שגיאה בשמירת תבנית ברירת המחדל', 'error');
    }
  },

  async refreshAttachmentsMeta() {
    try {
      this.attachmentsMeta = await FilesDB.getAllMetadata();
    } catch (e) {
      console.error('IndexedDB error:', e);
    }
  },

  isTaskRelevantForAgreement(taskScope, userAgreement) {
    if (!taskScope || taskScope === 'both') return true;
    return taskScope === userAgreement;
  },

  buildInitialTasksForAgreement(retirementDate, agreementType) {
    return this.templateBank
      .filter(t => this.isTaskRelevantForAgreement(t.agreement_scope, agreementType))
      .map(t => ({
        id: t.id + '_' + Math.random().toString(36).slice(2, 6),
        template_id: t.id,
        title: t.title,
        description: t.description,
        category: t.category,
        agreement_scope: t.agreement_scope || 'both',
        is_relative: true,
        offset_days: Number(t.offset_days || 0),
        due_date: addDaysToDateStr(retirementDate, Number(t.offset_days || 0)),
        status: 'todo',
        rec_docs: t.rec_docs ? [...t.rec_docs] : [],
        is_recurring: Boolean(t.is_recurring),
        recurring_note: t.recurring_note || '',
        notes: '',
        contact_name: '',
        contact_phone: '',
        is_custom: false
      }));
  },

  syncTasksOnAgreementChange(newAgreementType, retirementDate) {
    // Keep custom tasks and already-touched built-in tasks that still match or are 'both';
    // Replace untouched built-in tasks with the matching set for the new agreement.
    const customTasks = this.tasks.filter(t => t.is_custom);
    const existingByTpl = {};
    this.tasks.filter(t => !t.is_custom && t.template_id).forEach(t => {
      existingByTpl[t.template_id] = t;
    });

    const matchingTemplates = this.templateBank.filter(t =>
      this.isTaskRelevantForAgreement(t.agreement_scope, newAgreementType)
    );

    const rebuiltBuiltIns = matchingTemplates.map(tpl => {
      const prev = existingByTpl[tpl.id];
      if (prev) {
        return {
          ...prev,
          due_date: prev.is_relative ? addDaysToDateStr(retirementDate, prev.offset_days) : prev.due_date
        };
      }
      return {
        id: tpl.id + '_' + Math.random().toString(36).slice(2, 6),
        template_id: tpl.id,
        title: tpl.title,
        description: tpl.description,
        category: tpl.category,
        agreement_scope: tpl.agreement_scope || 'both',
        is_relative: true,
        offset_days: Number(tpl.offset_days || 0),
        due_date: addDaysToDateStr(retirementDate, Number(tpl.offset_days || 0)),
        status: 'todo',
        rec_docs: tpl.rec_docs ? [...tpl.rec_docs] : [],
        is_recurring: Boolean(tpl.is_recurring),
        recurring_note: tpl.recurring_note || '',
        notes: '',
        contact_name: '',
        contact_phone: '',
        is_custom: false
      };
    });

    const updatedCustom = customTasks.map(ct => ({
      ...ct,
      due_date: ct.is_relative ? addDaysToDateStr(retirementDate, ct.offset_days) : ct.due_date
    }));

    this.tasks = [...rebuiltBuiltIns, ...updatedCustom];
  },

  recalculateRelativeDates(newRetirementDate) {
    this.tasks = this.tasks.map(task => {
      if (task.is_relative && typeof task.offset_days === 'number') {
        return {
          ...task,
          due_date: addDaysToDateStr(newRetirementDate, task.offset_days)
        };
      }
      return task;
    });
  },

  getVisibleAgreementTasks() {
    const userAg = this.profile ? this.profile.agreement_type : 'beinleumi';
    return this.tasks.filter(t => {
      if (this.showOtherAgreements) return true;
      return this.isTaskRelevantForAgreement(t.agreement_scope, userAg);
    });
  },

  getTaskTimelineBadge(task) {
    if (task.status === 'done') {
      return { text: 'הושלם', classes: 'bg-emerald-100 text-emerald-800 border-emerald-200', type: 'done' };
    }
    if (task.status === 'not_relevant') {
      return { text: 'לא רלוונטי', classes: 'bg-slate-100 text-slate-600 border-slate-200', type: 'not_relevant' };
    }
    const daysLeft = diffCalendarDays(task.due_date);
    if (daysLeft < 0) {
      const abs = Math.abs(daysLeft);
      return {
        text: abs === 1 ? 'באיחור של יום' : `באיחור של ${abs} ימים`,
        classes: 'bg-red-100 text-red-800 border-red-200',
        type: 'overdue'
      };
    }
    if (daysLeft === 0) {
      return { text: 'דחוף - היום!', classes: 'bg-amber-100 text-amber-900 border-amber-300', type: 'urgent' };
    }
    if (daysLeft <= 14) {
      return {
        text: daysLeft === 1 ? 'דחוף - נותר יום 1' : `דחוף - נותרו ${daysLeft} ימים`,
        classes: 'bg-amber-100 text-amber-800 border-amber-200',
        type: 'urgent'
      };
    }
    return {
      text: `בעוד ${daysLeft} ימים`,
      classes: 'bg-teal-50 text-teal-800 border-teal-200',
      type: 'upcoming'
    };
  },

  getKPIs() {
    const visibleTasks = this.getVisibleAgreementTasks();
    const relevant = visibleTasks.filter(t => t.status !== 'not_relevant');
    const done = relevant.filter(t => t.status === 'done');
    const waiting = relevant.filter(t => t.status === 'waiting');
    const notRelevant = visibleTasks.filter(t => t.status === 'not_relevant');

    let overdueCount = 0;
    let urgentCount = 0;
    relevant.forEach(t => {
      if (t.status !== 'done') {
        const d = diffCalendarDays(t.due_date);
        if (d < 0) overdueCount++;
        else if (d <= 14) urgentCount++;
      }
    });

    const progressPct = relevant.length === 0 ? 0 : Math.round((done.length / relevant.length) * 100);
    return {
      totalRelevant: relevant.length,
      doneCount: done.length,
      overdueCount,
      urgentCount,
      waitingCount: waiting.length,
      notRelevantCount: notRelevant.length,
      progressPct
    };
  }
};

