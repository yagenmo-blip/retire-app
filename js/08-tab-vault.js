/**
 * ============================================================================
 * 8. TAB 2: DOCUMENT VAULT (FOLDERS BY CATEGORY + SEARCH)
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
  if (State.vaultCategory !== 'all') list = list.filter(f => catOf(f) === State.vaultCategory);
  const q = (State.vaultQuery || '').trim().toLowerCase();
  if (q) {
    list = list.filter(f =>
      (f.name || '').toLowerCase().includes(q) ||
      (taskMap[f.taskId]?.title || '').toLowerCase().includes(q)
    );
  }
  list.sort((a, b) => (b.uploadedAt || '').localeCompare(a.uploadedAt || ''));

  const subtitle = `${countWord(files.length)} · ${formatBytes(totalBytes)} · שמורים במכשיר בלבד`;
  const listTitle = q
    ? 'תוצאות חיפוש'
    : State.vaultCategory !== 'all'
    ? escapeHTML(State.vaultCategory)
    : 'נוספו לאחרונה';

  const iconBtn = (onclick, label, path, color = '#0F3C8F') => `
    <button type="button" onclick="${onclick}" aria-label="${label}" title="${label}"
      class="w-10 h-10 rounded-full flex items-center justify-center hover:bg-canvas transition" style="color:${color}">
      <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${path}</svg>
    </button>
  `;

  return `
    <div class="animate-fade flex flex-col">
      ${renderPageHeader('תיק מסמכים', subtitle)}

      ${files.length === 0 ? `
        <div class="bg-white rounded-2xl border border-line p-8 text-center space-y-2">
          <span class="mx-auto w-12 h-12 rounded-2xl bg-gold-soft flex items-center justify-center">${icon('folder', 24, '#8A4B00')}</span>
          <p class="font-bold">עדיין לא צורפו מסמכים</p>
          <p class="text-xs text-muted">היכנסו למשימה ולחצו "צרף מסמך / צלם" כדי לשמור כאן טפסי 161, אישורי מס ודוחות.</p>
          <button onclick="switchTab('tasks')" class="mt-2 h-10 px-5 bg-gold hover:bg-gold-dark text-navy-dark font-extrabold rounded-xl text-sm">למשימות</button>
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
          <h2 class="m-0 text-[17px] font-bold text-navy-dark">לפי נושא</h2>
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

        <!-- File list -->
        <div class="mt-[18px] flex flex-col gap-2.5">
          <div class="flex justify-between items-baseline">
            <h2 class="m-0 text-[17px] font-bold text-navy-dark">${listTitle}</h2>
            ${State.vaultCategory !== 'all' ? `<button onclick="setVaultCategory('all')" class="text-[13px] font-semibold text-tealbrand">הצג הכל</button>` : ''}
          </div>
          ${list.length === 0 ? `
            <div class="bg-white rounded-2xl border border-line p-6 text-center text-sm text-muted">לא נמצאו מסמכים</div>
          ` : `
            <div class="bg-white border border-line rounded-2xl flex flex-col">
              ${list.map((f, i) => {
                const t = taskMap[f.taskId];
                const b = fileTypeBadge(f);
                return `
                  <div class="flex items-center gap-3 px-3.5 py-3 ${i < list.length - 1 ? 'border-b border-[#EDF0F6]' : ''}">
                    <span class="w-10 h-10 rounded-[10px] text-[11px] font-extrabold flex items-center justify-center shrink-0" style="color:${b.fg};background:${b.bg}">${b.label}</span>
                    <button type="button" onclick="previewAttachment('${f.id}')" class="flex-1 min-w-0 flex flex-col text-right">
                      <span class="text-sm font-semibold truncate">${escapeHTML(f.name)}</span>
                      <span class="text-xs text-muted truncate">${escapeHTML(t ? t.title : 'משימה שנמחקה')} · ${formatBytes(f.size)}</span>
                    </button>
                    <div class="flex items-center shrink-0">
                      ${iconBtn(`shareAttachment('${f.id}')`, 'שתף', '<path d="M12 3v12M7 8l5-5 5 5M5 14v5a1 1 0 001 1h12a1 1 0 001-1v-5"/>')}
                      ${iconBtn(`downloadAttachment('${f.id}')`, 'הורד', '<path d="M12 4v12M7 11l5 5 5-5M5 20h14"/>')}
                      ${iconBtn(`deleteAttachmentFromUI('${f.id}', false, null)`, 'מחק קובץ', '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>', '#B3261E')}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          `}
        </div>
      `}
    </div>
  `;
}
