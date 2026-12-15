/**
 * ============================================================================
 * 15. "שמירה במסך הבית" – INSTALL THE APP ON PHONE OR COMPUTER
 * ============================================================================
 * Android / Chrome / Edge: the browser's own install window (beforeinstallprompt).
 * iPhone / iPad (Safari) and other browsers: a short explanation window.
 */
let deferredInstallPrompt = null;

function isAppInstalled() {
  return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
}

function detectDevice() {
  const ua = navigator.userAgent || '';
  const isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (isIOS) return 'ios';
  if (/Android/i.test(ua)) return 'android';
  if (/Macintosh/.test(ua) && /Safari/.test(ua) && !/Chrome|Chromium|Edg/.test(ua)) return 'mac-safari';
  return 'desktop';
}

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  });
}

window.addEventListener('beforeinstallprompt', e => {
  e.preventDefault();
  deferredInstallPrompt = e;
});

window.addEventListener('appinstalled', () => {
  deferredInstallPrompt = null;
  closeModal();
  showToast('האפליקציה נשמרה במסך הבית');
  renderApp();
});

async function handleInstallClick() {
  if (isAppInstalled()) {
    showToast('האפליקציה כבר שמורה במסך הבית ופתוחה ממנו');
    return;
  }
  if (deferredInstallPrompt) {
    deferredInstallPrompt.prompt();
    try {
      const choice = await deferredInstallPrompt.userChoice;
      if (choice && choice.outcome === 'accepted') deferredInstallPrompt = null;
    } catch (err) { /* ignore */ }
    return;
  }
  openInstallModal();
}

function openInstallModal() {
  const device = detectDevice();
  const step = (n, html) => `
    <li class="flex gap-3 items-start">
      <span class="w-7 h-7 rounded-full bg-gold text-navy-dark text-sm font-extrabold flex items-center justify-center shrink-0">${n}</span>
      <span class="text-sm leading-relaxed pt-0.5">${html}</span>
    </li>
  `;
  const shareIcon = `<svg aria-hidden="true" class="inline align-[-3px]" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#0F3C8F" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 8l5-5 5 5M5 12v7a1 1 0 001 1h12a1 1 0 001-1v-7"/></svg>`;

  const sections = {
    ios: {
      title: 'אייפון / אייפד (Safari)',
      steps: [
        `לוחצים על כפתור השיתוף ${shareIcon} בתחתית המסך (או למעלה באייפד).`,
        `גוללים ובוחרים <strong>"הוספה למסך הבית"</strong>.`,
        `לוחצים <strong>"הוסף"</strong>. הסמל של "צעד לפרישה" יופיע במסך הבית.`
      ],
      note: 'חשוב: זה עובד רק בדפדפן Safari. אם פתחתם מוואטסאפ או מדפדפן אחר, פתחו את הכתובת ב-Safari.'
    },
    android: {
      title: 'אנדרואיד (Chrome)',
      steps: [
        'לוחצים על שלוש הנקודות ⋮ בפינה העליונה של הדפדפן.',
        'בוחרים <strong>"הוספה למסך הבית"</strong> או <strong>"התקנת אפליקציה"</strong>.',
        'מאשרים. הסמל של "צעד לפרישה" יופיע במסך הבית.'
      ]
    },
    'mac-safari': {
      title: 'מק (Safari)',
      steps: [
        'בתפריט העליון בוחרים <strong>"קובץ"</strong>.',
        'בוחרים <strong>"הוספה ל-Dock"</strong> ומאשרים.'
      ]
    },
    desktop: {
      title: 'מחשב (Chrome או Edge)',
      steps: [
        'בשורת הכתובת, בצד, לוחצים על סמל ההתקנה (מסך קטן עם חץ), או על שלוש הנקודות ⋮ / … בפינה.',
        'בוחרים <strong>"התקנת צעד לפרישה"</strong> (ב-Edge: "אפליקציות" ← "התקן אתר זה כאפליקציה").',
        'מאשרים. האפליקציה תיפתח בחלון משלה, ויהיה לה סמל בשולחן העבודה ובתפריט התחל.'
      ]
    }
  };

  const main = sections[device];
  const others = Object.keys(sections).filter(k => k !== device && !(device === 'desktop' && k === 'mac-safari'));

  const block = (sec) => `
    <ol class="m-0 p-0 list-none flex flex-col gap-3">
      ${sec.steps.map((s, i) => step(i + 1, s)).join('')}
    </ol>
    ${sec.note ? `<p class="mt-3 mb-0 text-xs text-[#8A4B00] bg-gold-soft rounded-xl px-3 py-2">${sec.note}</p>` : ''}
  `;

  document.getElementById('modal-root').innerHTML = `
    <div class="fixed inset-0 bg-navy-dark/60 backdrop-blur-xs z-50 flex items-end sm:items-center justify-center p-0 sm:p-4" onclick="if(event.target===this) closeModal()">
      <div class="bg-canvas rounded-t-[28px] sm:rounded-[28px] max-w-lg w-full max-h-[90vh] shadow-2xl overflow-hidden flex flex-col animate-fade">
        <div class="bg-navy text-white px-5 py-4 flex items-center justify-between shrink-0">
          <h3 class="m-0 font-bold text-lg">שמירה במסך הבית</h3>
          <button onclick="closeModal()" aria-label="סגירה" class="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-xl leading-none">&times;</button>
        </div>
        <div class="p-5 overflow-y-auto flex flex-col gap-4">
          <div class="flex items-center gap-3">
            <img src="icon-192.png" alt="" class="w-12 h-12 rounded-xl shrink-0" />
            <p class="m-0 text-sm text-muted leading-relaxed">אחרי השמירה, "צעד לפרישה" ייפתח בלחיצה על הסמל, כמו כל אפליקציה, בלי לחפש את הכתובת.</p>
          </div>
          <div class="bg-white border border-line rounded-2xl p-4">
            <h4 class="m-0 mb-3 text-[15px] font-bold text-navy">${main.title}</h4>
            ${block(main)}
          </div>
          <details class="bg-white border border-line rounded-2xl group">
            <summary class="px-4 py-3 text-sm font-bold text-tealbrand cursor-pointer list-none flex justify-between items-center">
              הוראות למכשירים אחרים
              <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" class="transition group-open:rotate-180"><path d="M6 9l6 6 6-6"/></svg>
            </summary>
            <div class="px-4 pb-4 flex flex-col gap-4">
              ${others.map(k => `
                <div>
                  <h4 class="m-0 mb-2 text-sm font-bold text-navy">${sections[k].title}</h4>
                  ${block(sections[k])}
                </div>
              `).join('')}
            </div>
          </details>
          <p class="m-0 text-xs text-muted">שימו לב: הטלפון והמחשב שומרים מידע נפרד. להעברת התוכנית בין מכשירים משתמשים בגיבוי ושחזור במסך "תבניות וגיבוי".</p>
          <button onclick="closeModal()" class="h-12 rounded-[14px] bg-navy hover:bg-navy-light text-white text-sm font-bold">הבנתי</button>
        </div>
      </div>
    </div>
  `;
}
