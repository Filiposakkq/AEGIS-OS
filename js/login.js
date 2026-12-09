// Secure login: access card, then card PIN, then the six-digit code on the AEGIS token.
// The full login is asked once per browser session; locking the workstation later only asks
// for the PIN (any phrase on desktop, any 4 digits on the phone), as before.
// Also the two-person rule: unsealing a record needs a second, named approver.
// Loaded before js/app.js. It steps in front of app.js's unlock button and keypad (capture phase).

const AUTH_KEY = 'aegis-auth';
const authed = () => {
  try {
    return sessionStorage.getItem(AUTH_KEY) === '1';
  } catch (e) {
    return true;
  }
};
// First visit on this browser: enrolment (your surname for the card). Every session: consent, card, PIN, token, fingerprint.
const OP_KEY = 'aegis-operator';
const opName = () => {
  try {
    return localStorage.getItem(OP_KEY) || '';
  } catch (e) {
    return 'OPERATOR';
  }
};
let authStep = authed() ? 'done' : opName() ? 'consent' : 'enrol';
const AUTH_STEPS = ['consent', 'card', 'pin', 'token', 'scan'],
  AUTH_NAMES = ['Consent', 'Card', 'PIN', 'Token', 'Print'];
// quick sign-in, once you have signed in in full on this browser: consent, card and print (no PIN, no token)
const QUICK_KEY = 'aegis-signed';
let authQuick = false;
const quickOk = () => {
  try {
    return !!localStorage.getItem(QUICK_KEY);
  } catch (e) {
    return false;
  }
};
// token code: six digits from the current 30-second window, the same on every device
const tokenWindow = () => Math.floor(Date.now() / 30000);
const tokenCode = (w = tokenWindow()) => String(hash('aegis-token' + w) % 1000000).padStart(6, '0');
const authCardHtml = () =>
  `<span class="chip-gold"></span><b>AEGIS ACCESS CARD</b><em>${esc(opName().toUpperCase())}</em><small>A-7742-06 · LEVEL 5 · SITE K-17</small>`;
function authUI() {
  const ls = document.getElementById('lockscreen');
  if (!ls) return;
  ls.dataset.auth = authStep;
  const box = ls.querySelector('.loginbox'),
    p = document.getElementById('loginPass'),
    btn = document.getElementById('unlockScreen');
  let s = document.getElementById('authStep');
  if (!s) {
    box.insertAdjacentHTML('afterbegin', '<div id="authStep" class="auth-step"></div>');
    s = document.getElementById('authStep');
  }
  const i = AUTH_STEPS.indexOf(authStep),
    phone = isPhone();
  const skip = k => authQuick && (k === 2 || k === 3);
  const dots = `<ol class="auth-dots">${AUTH_NAMES.map((n, k) => (skip(k) ? '' : `<li class="${k < i ? 'ok' : k === i ? 'on' : ''}"><i>${k < i ? '✓' : k + 1 - (authQuick && k > 3 ? 2 : 0)}</i>${n}</li>`)).join('')}</ol>`;
  const go = t => `<button id="authGo" class="action auth-go">${t}</button>`;
  if (authStep === 'enrol') {
    s.innerHTML = `<div class="auth-head"><b>NEW OPERATOR ENROLMENT</b><small>Personnel office · Site K-17 · 28 JAN 2031</small></div>
      <p class="auth-lede">Your access card was cut this morning. Give the surname it will carry: it goes on your card, your badge and every record you sign.</p>
      <input id="enrolName" class="auth-input" maxlength="24" autocomplete="off" spellcheck="false" placeholder="Surname" aria-label="Surname">
      ${go('Issue my card')}`;
  } else if (authStep === 'consent') {
    s.innerHTML = `${dots}<div class="auth-head"><b>SYSTEM USE NOTICE</b><small>Read before you sign in</small></div>
      <ul class="auth-notice"><li>This is an AEGIS Directorate system, cleared to TOP SECRET.</li><li>Everything you open, print, copy or say on it is recorded in your access log.</li><li>The Security Office reads that log, and can lock your workstation.</li><li>Unauthorised use is a crime. Signing in means you consent to all of this.</li></ul>
      ${go('I understand and consent')}${quickOk() ? '<button id="authQuick" class="auth-go">Consent, then quick sign-in (card and print)</button>' : ''}`;
  } else if (authStep === 'card') {
    s.innerHTML = phone
      ? `${dots}<button id="authCard" class="auth-card nfc"><i class="nfc-rings"><i></i><i></i><i></i></i><b>Hold your access card to the handset</b><small>${esc(opName().toUpperCase())} · A-7742-06 · tap to scan</small></button>`
      : `${dots}<div class="reader"><span class="slot"></span><span class="led"></span><small>CARD READER · K17-WS-0614</small></div><button id="authCard" class="auth-card">${authCardHtml()}</button><p class="muted small">Tap your card to put it in the reader.</p>`;
  } else if (authStep === 'pin') {
    s.innerHTML = `${dots}<p class="auth-ok">✓ Card read: ${esc(opName().toUpperCase())} · A-7742-06 · valid to 2031-12</p><p class="auth-lede">Enter the PIN for your card. ${phone ? 'Any 4 digits' : 'Any 4 to 8 digits'} that do not read the same backwards.</p>`;
    p.value = '';
    p.placeholder = phone ? '····' : 'Card PIN';
    p.inputMode = phone ? 'none' : 'numeric';
    btn.textContent = 'Verify PIN';
  } else if (authStep === 'token') {
    s.innerHTML = `${dots}<div class="token"><b>AEGIS TOKEN</b><span id="tokenCode">${tokenCode()}</span><i><i id="tokenBar"></i></i></div><p class="auth-lede">The key fob on your lanyard shows a new six-digit code every 30 seconds. Type the code it shows now.</p>`;
    p.value = '';
    p.placeholder = phone ? '······' : 'Token code';
    btn.textContent = 'Check code';
  } else if (authStep === 'scan') {
    s.innerHTML = `${dots}<button id="authScan" class="auth-scan" aria-label="Fingerprint reader: press and hold"><svg viewBox="0 0 64 64" aria-hidden="true"><circle class="ring" cx="32" cy="32" r="30"/><g class="print">${[
      10, 15, 20, 25
    ]
      .map(r => `<path d="M${32 - r} 40 a${r} ${r} 0 0 1 ${r * 2} 0"/>`)
      .join(
        ''
      )}<path d="M32 22 v20"/></g></svg></button><p class="auth-lede">${phone ? 'Press and hold' : 'Press and hold the mouse on'} the fingerprint reader until the ring closes.</p>`;
  } else {
    s.innerHTML = '';
    if (typeof phoneInput === 'function') phoneInput();
    btn.textContent = 'Unlock session';
  }
  const hint = ls.querySelector('.hint');
  if (hint) hint.style.display = authStep === 'done' ? '' : 'none';
  const u = document.querySelector('#startmenu .user');
  if (u && opName()) u.textContent = `${opName().toUpperCase()} · A-7742-06 / LEVEL 5`;
  if (authStep === 'enrol') setTimeout(() => document.getElementById('enrolName')?.focus(), 50);
}
function authFail(msg) {
  const s = document.getElementById('authStep');
  if (!s) return;
  let e = s.querySelector('.auth-err');
  if (!e) {
    s.insertAdjacentHTML('beforeend', '<p class="auth-err" role="alert"></p>');
    e = s.querySelector('.auth-err');
  }
  e.textContent = msg;
  const ls = document.getElementById('lockscreen');
  ls.classList.remove('shake');
  void ls.offsetWidth;
  ls.classList.add('shake');
}
function authTo(step) {
  authStep = step;
  authUI();
  if (step === 'pin' || step === 'token') document.getElementById('loginPass').focus();
}
function authAdvance() {
  const p = document.getElementById('loginPass'),
    v = (p.value || '').replace(/\s/g, '');
  if (authStep === 'enrol') {
    const n = (document.getElementById('enrolName')?.value || '').trim().replace(/\s+/g, ' ');
    if (!/^[\p{L}][\p{L} '’-]{1,23}$/u.test(n)) {
      authFail('A surname is 2 to 24 letters.');
      return false;
    }
    try {
      localStorage.setItem(OP_KEY, n);
    } catch (e) {}
    authTo('consent');
    return false;
  }
  if (authStep === 'consent') {
    authTo('card');
    return false;
  }
  if (authStep === 'card') {
    const c = document.getElementById('authCard');
    if (c) c.classList.add('in');
    document.querySelector('#authStep .reader')?.classList.add('ok');
    setTimeout(() => authTo(authQuick ? 'scan' : 'pin'), 650);
    return false;
  }
  if (authStep === 'pin') {
    if (!/^\d{4,8}$/.test(v)) {
      authFail('PIN must be 4 to 8 digits.');
      p.value = '';
      return false;
    }
    if (v === rev(v)) {
      authFail('That PIN reads the same backwards, so it cannot have a duress code. Choose another.');
      p.value = '';
      return false;
    }
    authTo('token');
    return false;
  }
  if (authStep === 'token') {
    if (v !== tokenCode() && v !== tokenCode(tokenWindow() - 1)) {
      authFail('Code rejected. Check the token and try again.');
      p.value = '';
      return false;
    }
    authTo('scan');
    return false;
  }
  if (authStep === 'scan') return false; // the reader finishes it (authScanned)
  return true;
}
// Fingerprint: hold for SCAN_MS. A keyboard press (click with no pointer) scans at once.
const SCAN_MS = 1300;
let scanT = 0;
function authScanned() {
  const b = document.getElementById('authScan');
  if (!b || authStep !== 'scan') return;
  b.classList.remove('hold');
  b.classList.add('ok');
  document.querySelector('#authStep .auth-lede').innerHTML =
    `<b class="auth-welcome">IDENTITY VERIFIED · WELCOME, ${esc(opName().toUpperCase())}</b>`;
  try {
    sessionStorage.setItem(AUTH_KEY, '1');
    localStorage.setItem(QUICK_KEY, '1');
  } catch (e) {}
  if (typeof logAccess === 'function')
    logAccess('LOGIN', authQuick ? 'CARD + PRINT (QUICK)' : 'CARD + PIN + TOKEN + PRINT');
  setTimeout(() => {
    authStep = 'done';
    authUI();
    const p = document.getElementById('loginPass');
    p.value = 'x';
    document.getElementById('unlockScreen').click();
    p.value = '';
  }, 900);
}
document.addEventListener('pointerdown', e => {
  const b = e.target.closest('#authScan');
  if (!b || authStep !== 'scan' || b.classList.contains('ok')) return;
  b.classList.add('hold');
  document.querySelector('#authStep .auth-err')?.remove();
  clearTimeout(scanT);
  scanT = setTimeout(authScanned, SCAN_MS);
});
const scanLift = e => {
  const b = document.getElementById('authScan');
  if (!b || !b.classList.contains('hold')) return;
  clearTimeout(scanT);
  b.classList.remove('hold');
  authFail('Too short. Hold until the ring closes.');
};
document.addEventListener('pointerup', scanLift);
document.addEventListener('pointercancel', scanLift);
// Steps before app.js sees the click.
document.addEventListener(
  'click',
  e => {
    const b = e.target.closest('#unlockScreen,#authCard,#authGo,#authQuick,#authScan,[data-key]');
    if (!b || authStep === 'done') return;
    authQuick = b.id === 'authQuick' || (authQuick && b.id !== 'authGo');
    if (b.id === 'authScan') {
      if (e.detail === 0) authScanned();
      return;
    }
    if (b.dataset.key) {
      if (authStep !== 'token') return;
      e.stopImmediatePropagation();
      const p = document.getElementById('loginPass');
      p.value = b.dataset.key === 'del' ? p.value.slice(0, -1) : (p.value + b.dataset.key).slice(0, 6);
      if (p.value.length === 6) setTimeout(() => document.getElementById('unlockScreen').click(), 180);
      return;
    }
    if (b.id === 'authCard' && authStep !== 'card') return;
    if (!authAdvance()) {
      e.stopImmediatePropagation();
      e.preventDefault();
    }
  },
  true
);
// Phone keypad during the PIN step: app.js submits at 4 digits; let that go through to authAdvance.
document.addEventListener(
  'keydown',
  e => {
    if (
      authStep !== 'done' &&
      e.key === 'Enter' &&
      document.activeElement &&
      /^(loginPass|enrolName)$/.test(document.activeElement.id)
    ) {
      e.preventDefault();
      e.stopImmediatePropagation();
      document.getElementById(authStep === 'enrol' ? 'authGo' : 'unlockScreen').click();
    }
  },
  true
);
every(() => {
  if (authStep !== 'token') return;
  const c = document.getElementById('tokenCode'),
    bar = document.getElementById('tokenBar');
  if (c && c.textContent !== tokenCode()) c.textContent = tokenCode();
  if (bar) bar.style.width = 100 - (Date.now() % 30000) / 300 + '%';
}, 250);
window.addEventListener('load', authUI);

// ---------- Two-person rule for sealed records ----------
const APPROVERS = { '0x00': 'arendt', '0x01': 'orlov', '0x02': 'solenne', '0x03': 'op478' };
function twoPerson(id) {
  const who = progress.tpi?.[id] || APPROVERS[id] || 'voss',
    p = typeof person === 'function' && person(who),
    name = p ? p.name : who;
  if (typeof progress !== 'undefined' && progress.access) {
    progress.access.unshift({
      at: Date.now(),
      u: who,
      a: 'APPROVE',
      o: id,
      src: who === 'op478' ? 'k17-sl4-11' : 'K17-WS-0' + (10 + (hash(who) % 80)),
      ...(who === 'op478' ? { flag: 'Approver is not a logged-in operator' } : {})
    });
    save();
  }
  return who === 'op478'
    ? `TWO-PERSON INTEGRITY: approval requested.\nAPPROVED BY op-47-8 (slot 47-8). No second operator is logged in.\nop-47-8 is the JANUS service account, retired with room 4-11 in 2029. Nobody uses it.`
    : `TWO-PERSON INTEGRITY: approval requested.\nAPPROVED BY ${name.toUpperCase()}.`;
}
