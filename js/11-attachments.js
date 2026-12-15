/**
 * ============================================================================
 * 11. ATTACHMENT HANDLERS (UPLOAD, PREVIEW, DOWNLOAD, SHARE, DELETE)
 * ============================================================================
 */
async function handleTaskFileUpload(event, taskId) {
  const files = Array.from(event.target.files || []);
  if (!files.length) return;
  for (const file of files) {
    await FilesDB.addFile(taskId, file);
  }
  await State.refreshAttachmentsMeta();
  showToast(files.length === 1 ? 'המסמך צורף ונשמר מקומית!' : `${files.length} מסמכים צורפו בהצלחה!`);
  openTaskDetailModal(taskId);
  renderApp();
}

async function previewAttachment(attId) {
  const record = await FilesDB.getFileById(attId);
  if (!record) return;
  const blob = new Blob([record.data], { type: record.type });
  const url = URL.createObjectURL(blob);

  const isImage = record.type.startsWith('image/');
  const isPDF = record.type.includes('pdf');

  const previewOverlay = document.createElement('div');
  previewOverlay.id = 'preview-overlay';
  previewOverlay.className = 'fixed inset-0 bg-slate-950/85 z-[80] flex flex-col p-3 sm:p-6 animate-fade';
  previewOverlay.innerHTML = `
    <div class="flex items-center justify-between text-white pb-3 max-w-4xl w-full mx-auto">
      <div class="truncate font-bold text-sm sm:text-base">${escapeHTML(record.name)}</div>
      <div class="flex items-center gap-2 shrink-0">
        <button onclick="downloadAttachment('${record.id}')" class="bg-tealbrand text-white text-xs font-bold px-3 py-1.5 rounded-lg">הורדה</button>
        <button id="close-preview-btn" class="bg-white/15 hover:bg-white/25 text-white text-xs font-bold px-3 py-1.5 rounded-lg">סגור &times;</button>
      </div>
    </div>
    <div class="flex-1 bg-white rounded-2xl overflow-hidden max-w-4xl w-full mx-auto flex items-center justify-center">
      ${isImage ? `<img src="${url}" class="max-h-full max-w-full object-contain" />` :
        isPDF ? `<iframe src="${url}" class="w-full h-full border-0"></iframe>` :
        `<div class="p-8 text-center space-y-3">
          <p class="font-bold text-slate-800">לא ניתן להציג תצוגה מקדימה עבור סוג קובץ זה בדפדפן.</p>
          <button onclick="downloadAttachment('${record.id}')" class="bg-navy text-white font-bold px-5 py-2.5 rounded-xl text-sm">הורד קובץ למכשיר</button>
        </div>`
      }
    </div>
  `;
  document.body.appendChild(previewOverlay);
  document.getElementById('close-preview-btn').onclick = () => {
    URL.revokeObjectURL(url);
    previewOverlay.remove();
  };
}

async function downloadAttachment(attId) {
  const record = await FilesDB.getFileById(attId);
  if (!record) return;
  const blob = new Blob([record.data], { type: record.type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = record.name;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function shareAttachment(attId) {
  const record = await FilesDB.getFileById(attId);
  if (!record) return;
  const file = new File([record.data], record.name, { type: record.type });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({
        files: [file],
        title: record.name
      });
    } catch (e) {
      // User cancelled share
    }
  } else {
    downloadAttachment(attId);
    showToast('הקובץ הורד למכשיר (שיתוף ישיר לא נתמך בדפדפן זה)', 'info');
  }
}

async function deleteAttachmentFromUI(attId, reopenTaskModal, taskId) {
  await FilesDB.deleteFile(attId);
  await State.refreshAttachmentsMeta();
  showToast('הקובץ הוסר');
  if (reopenTaskModal && taskId) openTaskDetailModal(taskId);
  renderApp();
}

