/**
 * ============================================================================
 * 13. FULL ZIP BACKUP, RESTORE & RESET
 * ============================================================================
 */
async function exportFullZipBackup() {
  try {
    showToast('מכין קובץ גיבוי מלא...', 'info');
    const zip = new JSZip();
    const allFiles = await FilesDB.getAllFull();

    const attachmentsIndex = allFiles.map(({ id, taskId, name, type, size, uploadedAt }) => ({
      id, taskId, name, type, size, uploadedAt,
      zipPath: `attachments/${id}_${name}`
    }));

    const payload = {
      version: 2,
      exportedAt: new Date().toISOString(),
      profile: State.profile,
      tasks: State.tasks,
      templateBank: State.templateBank,
      attachmentsIndex
    };

    zip.file('data.json', JSON.stringify(payload, null, 2));

    for (const rec of allFiles) {
      zip.file(`attachments/${rec.id}_${rec.name}`, rec.data);
    }

    const blob = await zip.generateAsync({ type: 'blob' });
    const dateTag = new Date().toISOString().slice(0, 10);
    const safeName = (State.profile.full_name || 'פורש').replace(/\s+/g, '_');
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `צעד_לפרישה_גיבוי_${safeName}_${dateTag}.zip`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    showToast('קובץ הגיבוי (ZIP) הורד בהצלחה!');
  } catch (e) {
    console.error(e);
    showToast('אירעה שגיאה ביצירת הגיבוי', 'error');
  }
}

async function importFullZipBackup(event) {
  const file = event.target.files && event.target.files[0];
  if (!file) return;
  try {
    showToast('משחזר נתונים ומסמכים...', 'info');
    const zip = await JSZip.loadAsync(file);
    const dataFile = zip.file('data.json');
    if (!dataFile) {
      showToast('קובץ ZIP אינו תקין (חסר data.json)', 'error');
      return;
    }
    const jsonStr = await dataFile.async('string');
    const payload = JSON.parse(jsonStr);

    if (!payload.profile || !Array.isArray(payload.tasks)) {
      showToast('מבנה נתונים שגוי בקובץ הגיבוי', 'error');
      return;
    }

    await FilesDB.clearAll();
    if (Array.isArray(payload.attachmentsIndex)) {
      for (const meta of payload.attachmentsIndex) {
        const entry = zip.file(meta.zipPath);
        if (entry) {
          const arrayBuffer = await entry.async('arraybuffer');
          await FilesDB.putRawRecord({
            id: meta.id,
            taskId: meta.taskId,
            name: meta.name,
            type: meta.type,
            size: meta.size,
            uploadedAt: meta.uploadedAt,
            data: arrayBuffer
          });
        }
      }
    }

    State.profile = payload.profile;
    State.tasks = payload.tasks;
    if (Array.isArray(payload.templateBank)) {
      State.templateBank = payload.templateBank;
      State.saveTemplateBank();
    }
    State.save();
    await State.refreshAttachmentsMeta();
    State.activeTab = 'tasks';
    showToast('השחזור הושלם בהצלחה!');
    renderApp();
  } catch (e) {
    console.error(e);
    showToast('שגיאה בקריאת קובץ הגיבוי', 'error');
  }
}

function openResetConfirmModal() {
  const modalRoot = document.getElementById('modal-root');
  modalRoot.innerHTML = `
    <div class="fixed inset-0 bg-slate-900/70 z-50 flex items-center justify-center p-4">
      <div class="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl space-y-4 animate-fade">
        <h3 class="font-bold text-lg text-red-700">אישור איפוס נתוני משתמש</h3>
        <p class="text-sm text-slate-600">כל הפרטים, המשימות והמסמכים המצורפים יימחקו מהדפדפן ותוחזר למסך ההקמה (תבנית ברירת המחדל שהגדרת תישמר).</p>
        <div class="flex justify-end gap-2 pt-2">
          <button onclick="closeModal()" class="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-sm font-bold">ביטול</button>
          <button onclick="executeFullReset()" class="px-4 py-2 rounded-xl bg-red-600 text-white text-sm font-bold">כן, אפס נתונים</button>
        </div>
      </div>
    </div>
  `;
}

async function executeFullReset() {
  localStorage.removeItem(STORAGE_KEY);
  await FilesDB.clearAll();
  State.profile = null;
  State.tasks = [];
  State.attachmentsMeta = [];
  closeModal();
  showToast('נתוני המשתמש אופסו');
  renderApp();
}

