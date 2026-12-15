/**
 * ============================================================================
 * 8. TAB 2: DOCUMENT VAULT (ALL ATTACHMENTS GROUPED BY CATEGORY)
 * ============================================================================
 */
function renderVaultTab() {
  const files = State.attachmentsMeta || [];
  const totalBytes = files.reduce((acc, f) => acc + (f.size || 0), 0);
  const taskMap = {};
  State.tasks.forEach(t => { taskMap[t.id] = t; });

  return `
    <div class="space-y-5 animate-fade max-w-4xl mx-auto">
      <div class="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 class="text-lg font-bold text-navy">תיקיית מסמכי פרישה (כספת מקומית)</h2>
          <p class="text-xs sm:text-sm text-slate-500 mt-0.5">כל המסמכים שצורפו למשימות נשמרים מקומית על המכשיר שלך ונגישים גם ללא אינטרנט.</p>
        </div>
        <div class="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-700 shrink-0">
          סה"כ: <span class="text-tealbrand">${files.length} מסמכים</span> (${formatBytes(totalBytes)})
        </div>
      </div>

      ${files.length === 0 ? `
        <div class="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-2">
          <p class="font-bold text-slate-700">עדיין לא צורפו מסמכים למשימות</p>
          <p class="text-xs text-slate-500">היכנס לכל משימה ברשימה ולחץ על "צרף מסמך / צלם" כדי לשמור כאן טפסי 161, אישורי מס ודוחות.</p>
          <button onclick="switchTab('tasks')" class="mt-2 bg-tealbrand text-white font-bold px-4 py-2 rounded-xl text-xs">חזור למשימות</button>
        </div>
      ` : CATEGORIES.map(cat => {
        const catFiles = files.filter(f => (taskMap[f.taskId]?.category || 'כללי') === cat);
        if (catFiles.length === 0) return '';
        const catMeta = CATEGORY_META[cat] || { badge: 'bg-slate-100 text-slate-700 border-slate-200' };
        return `
          <div class="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-3">
            <div class="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <span class="text-xs font-bold px-3 py-1 rounded-full border ${catMeta.badge}">${escapeHTML(cat)}</span>
              <span class="text-xs text-slate-400 font-semibold">${catFiles.length} קבצים</span>
            </div>
            <div class="space-y-2">
              ${catFiles.map(f => {
                const parentTask = taskMap[f.taskId];
                return `
                  <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs">
                    <div class="min-w-0">
                      <div class="font-bold text-slate-900 text-sm truncate">📄 ${escapeHTML(f.name)}</div>
                      <div class="text-slate-500 mt-0.5 truncate">
                        משויך למשימה: <strong class="text-navy">${escapeHTML(parentTask ? parentTask.title : 'משימה שנמחקה')}</strong> • ${formatBytes(f.size)}
                      </div>
                    </div>
                    <div class="flex items-center gap-1.5 shrink-0">
                      <button type="button" onclick="previewAttachment('${f.id}')" class="px-3 py-1.5 rounded-lg bg-white border border-slate-200 font-bold text-slate-700 hover:bg-slate-100">צפה</button>
                      <button type="button" onclick="shareAttachment('${f.id}')" class="px-3 py-1.5 rounded-lg bg-navy/10 text-navy font-bold hover:bg-navy/20">שתף</button>
                      <button type="button" onclick="downloadAttachment('${f.id}')" class="px-3 py-1.5 rounded-lg bg-teal-50 text-tealbrand font-bold hover:bg-teal-100">הורד</button>
                      <button type="button" onclick="deleteAttachmentFromUI('${f.id}', false, null)" class="p-1.5 text-red-500 hover:bg-red-50 rounded-lg" title="מחק קובץ">&times;</button>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

