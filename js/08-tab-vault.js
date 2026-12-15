/**
 * ============================================================================
 * 8. TAB 2: DOCUMENT VAULT (ALL ATTACHMENTS GROUPED BY CATEGORY)
 * ============================================================================
 */
function fileTypeBadge(f) {
  const name = (f.name || '').toLowerCase();
  const type = f.type || '';
  if (type.includes('pdf') || name.endsWith('.pdf')) return { label: 'PDF', fg: '#B3261E', bg: '#FDECEC' };
  if (type.startsWith('image/')) {
    const ext = (name.split('.').pop() || 'IMG').toUpperCase().slice(0, 4);
    return { label: ext === 'JPEG' ? 'JPG' : ext, fg: '#0F3C8F', bg: '#E8EEFA' };
  }
  if (/\.(docx?|rtf)$/.test(name)) return { label: 'DOC', fg: '#2D5B9A', bg: '#E8EEFA' };
  if (/\.(xlsx?|csv)$/.test(name)) return { label: 'XLS', fg: '#1E7B4F', bg: '#E3F2EA' };
  return { label: 'קובץ', fg: '#566079', bg: '#EDF0F6' };
}

function countWord(n) {
  if (n === 0) return 'אין עדיין';
  return n === 1 ? 'מסמך אחד' : `${n} מסמכים`;
}

function setVaultCategory(cat) {
  State.vaultCategory = State.vaultCategory === cat ? 'all' : cat;
  renderApp();
}

function handleVaultSearch(val) {
  State.vaultQuery = val;
  renderApp();
}

function renderVaultTab() {
  const files = State.attachmentsMeta || [];
  const totalBytes = files.reduce((acc, f) => acc + (f.size || 0), 0);
  const taskMap = {};
  State.tasks.forEach(t => { taskMap[t.id] = t; });
  const catOf = f => taskMap[f.taskId]?.category || 'כללי';

  let list = files.slice();
  const q = (State.vaultQuery || '').trim().toLowerCase();
  if (q) {
    list = list.filter(f =>
      (f.name || '').toLowerCase().includes(q) ||
      (taskMap[f.taskId]?.title || '').toLowerCase().includes(q)
    );
  }
  list.sort((a, b) => (b.uploadedAt || '').localeCompare(a.uploadedAt || ''));

  // Groups by category (as in the original vault), or just the chosen folder
  const allCats = [...CATEGORIES, 'כללי'];
  const shownCats = State.vaultCategory !== 'all' ? [State.vaultCategory] : allCats;

  const actionBtn = (onclick, label, classes) => `
    <button type="button" onclick="${onclick}" class="h-8 px-3 rounded-full text-xs font-bold transition ${classes}">${label}</button>
  `;

  const fileRow = f => {
    const t = taskMap[f.taskId];
    const b = fileTypeBadge(f);
    return `
      <div class="flex flex-col sm:flex-row sm:items-center gap-2.5 px-3.5 py-3 border-b border-[#EDF0F6] last:border-0">
        <div class="flex items-center gap-3 flex-1 min-w-0">
          <span class="w-10 h-10 rounded-[10px] text-[11px] font-extrabold flex items-center justify-center shrink-0" style="color:${b.fg};background:${b.bg}">${b.label}</span>
          <div class="flex-1 min-w-0 flex flex-col">
            <span class="text-sm font-semibold truncate">${escapeHTML(f.name)}</span>
            <span class="text-xs text-muted truncate">משויך למשימה: <strong class="text-navy font-semibold">${escapeHTML(t ? t.title : 'משימה שנמחקה')}</strong> • ${formatBytes(f.size)}</span>
          </div>
        </div>
        <div class="flex items-center gap-1 shrink-0 mr-[52px] sm:mr-0">
          ${actionBtn(`previewAttachment('${f.id}')`, 'צפה', 'bg-white border border-line text-[#465068] hover:border-navy')}
          ${actionBtn(`shareAttachment('${f.id}')`, 'שתף', 'bg-[#E8EEFA] text-navy hover:bg-[#DCE6F7]')}
          ${actionBtn(`downloadAttachment('${f.id}')`, 'הורד', 'bg-gold-soft text-navy-dark hover:bg-gold')}
          <button type="button" onclick="deleteAttachmentFromUI('${f.id}', false, null)" title="מחק קובץ" aria-label="מחק קובץ"
            class="w-8 h-8 rounded-full text-[#B3261E] hover:bg-[#FBE9E7] text-lg leading-none">&times;</button>
        </div>
      </div>
    `;
  };

  const groupsHTML = shownCats.map(cat => {
    const catFiles = list.filter(f => catOf(f) === cat);
    if (catFiles.length === 0) return '';
    return `
      <div class="flex flex-col gap-2">
        <div class="flex items-center justify-between">
          <h2 class="m-0 text-[17px] font-bold text-navy-dark">${escapeHTML(cat)}</h2>
          <span class="text-xs text-muted font-semibold">${catFiles.length} קבצים</span>
        </div>
        <div class="bg-white border border-line rounded-2xl flex flex-col">
          ${catFiles.map(fileRow).join('')}
        </div>
      </div>
    `;
  }).join('');

  return `
    <div class="animate-fade flex flex-col">
      ${renderPageHeader(
        'תיקיית מסמכי פרישה (כספת מקומית)',
        `כל המסמכים שצורפו למשימות נשמרים מקומית על המכשיר שלך ונגישים גם ללא אינטרנט.<br>סה"כ: <strong class="text-navy">${files.length} מסמכים</strong> (${formatBytes(totalBytes)})`
      )}

      ${files.length === 0 ? `
        <div class="bg-white rounded-2xl border border-line p-8 text-center space-y-2">
          <span class="mx-auto w-12 h-12 rounded-2xl bg-gold-soft flex items-center justify-center">${icon('folder', 24, '#8A4B00')}</span>
          <p class="font-bold">עדיין לא צורפו מסמכים למשימות</p>
          <p class="text-xs text-muted">היכנס לכל משימה ברשימה ולחץ על "צרף מסמך / צלם" כדי לשמור כאן טפסי 161, אישורי מס ודוחות.</p>
          <button onclick="switchTab('tasks')" class="mt-2 h-10 px-5 bg-gold hover:bg-gold-dark text-navy-dark font-extrabold rounded-xl text-sm">חזור למשימות</button>
        </div>
      ` : `
        <!-- Search -->
        <label class="h-12 bg-white border border-line rounded-[14px] flex items-center gap-2.5 px-3.5 text-muted focus-within:border-tealbrand">
          ${icon('search', 18)}
          <input id="vault-search" type="search" value="${escapeHTML(State.vaultQuery || '')}" oninput="handleVaultSearch(this.value)"
            placeholder="חיפוש מסמך או משימה" aria-label="חיפוש מסמך"
            class="flex-1 border-0 outline-none bg-transparent text-sm text-ink" />
        </label>

        <!-- Folders -->
        <div class="mt-[18px] flex flex-col gap-2.5">
          <div class="flex justify-between items-baseline">
            <h2 class="m-0 text-[17px] font-bold text-navy-dark">לפי נושא</h2>
            ${State.vaultCategory !== 'all' ? `<button onclick="setVaultCategory('all')" class="text-[13px] font-semibold text-tealbrand">הצג הכל</button>` : ''}
          </div>
          <div class="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            ${CATEGORIES.map(cat => {
              const n = files.filter(f => catOf(f) === cat).length;
              const active = State.vaultCategory === cat;
              return `
                <button onclick="setVaultCategory('${cat}')" aria-pressed="${active}"
                  class="rounded-2xl p-3.5 flex flex-col items-start gap-2.5 text-right transition ${active ? 'bg-navy text-white' : 'bg-white text-ink border border-line hover:border-navy'}">
                  ${icon('folder', 22, active ? '#FFC10E' : '#0F3C8F')}
                  <span class="flex flex-col">
                    <span class="text-sm font-bold">${escapeHTML(cat)}</span>
                    <span class="text-xs ${active ? 'text-[#C9D3E8]' : 'text-muted'}">${countWord(n)}</span>
                  </span>
                </button>
              `;
            }).join('')}
          </div>
        </div>

        <!-- Files grouped by category -->
        <div class="mt-[18px] flex flex-col gap-5">
          ${groupsHTML || `<div class="bg-white rounded-2xl border border-line p-6 text-center text-sm text-muted">לא נמצאו מסמכים</div>`}
        </div>
      `}
    </div>
  `;
}
