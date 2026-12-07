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
let authStep = authed() ? 'done' : 'card';
// token code: six digits from the current 30-second window, the same on every device
const tokenWindow = () => Math.floor(Date.now() / 30000);
const tokenCode = (w = tokenWindow()) => String(hash('aegis-token' + w) % 1000000).padStart(6, '0');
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
  const steps = ['card', 'pin', 'token'],
    i = steps.indexOf(authStep);
  const dots = `<div class="auth-dots">${['Card', 'PIN', 'Token'].map((n, k) => `<span class="${k < i ? 'ok' : k === i ? 'on' : ''}">${k < i ? '✓' : k + 1} ${n}</span>`).join('')}</div>`;
  if (authStep === 'card') {
    s.innerHTML = isPhone()
      ? `${dots}<button id="authCard" class="auth-card nfc"><i class="nfc-rings"><i></i><i></i><i></i></i><b>Hold your access card to the handset</b><small>A-7742-06 · LEVEL 5 · tap to scan</small></button>`
      : `${dots}<button id="authCard" class="auth-card"><span class="chip-gold"></span><b>AEGIS ACCESS CARD</b><small>A-7742-06 · LEVEL 5</small></button><p class="muted small">Insert your access card to begin.</p>`;
    btn.textContent = 'Insert card';
  } else if (authStep === 'pin') {
    s.innerHTML = `${dots}<p class="auth-ok">Card read: A-7742-06 · certificate valid to 2031-12</p><p class="muted small">${isPhone() ? 'Enter your card PIN (any 4 digits).' : 'Enter your card PIN (any 4–8 digits).'}</p>`;
    p.value = '';
    p.placeholder = isPhone() ? '····' : 'Card PIN';
    p.inputMode = isPhone() ? 'none' : 'numeric';
    btn.textContent = 'Verify PIN';
  } else if (authStep === 'token') {
    s.innerHTML = `${dots}<div class="token"><b>AEGIS TOKEN</b><span id="tokenCode">${tokenCode()}</span><i><i id="tokenBar"></i></i></div><p class="muted small">Type the six-digit code shown on your token.</p>`;
    p.value = '';
    p.placeholder = isPhone() ? '······' : 'Token code';
    btn.textContent = 'Sign in';
  } else {
    s.innerHTML = '';
    if (typeof phoneInput === 'function') phoneInput();
    btn.textContent = 'Unlock session';
  }
  const hint = ls.querySelector('.hint');
  if (hint) hint.style.display = authStep === 'done' ? '' : 'none';
}
function authFail(msg) {
  const s = document.getElementById('authStep');
  if (!s) return;
  let e = s.querySelector('.auth-err');
  if (!e) {
    s.insertAdjacentHTML('beforeend', '<p class="auth-err"></p>');
    e = s.querySelector('.auth-err');
  }
  e.textContent = msg;
  const ls = document.getElementById('lockscreen');
  ls.classList.remove('shake');
  void ls.offsetWidth;
  ls.classList.add('shake');
}
function authAdvance() {
  const p = document.getElementById('loginPass'),
    v = (p.value || '').replace(/\s/g, '');
  if (authStep === 'card') {
    const c = document.getElementById('authCard');
    if (c) c.classList.add('in');
    setTimeout(() => {
      authStep = 'pin';
      authUI();
      p.focus();
    }, 450);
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
    authStep = 'token';
    authUI();
    p.focus();
    return false;
  }
  if (authStep === 'token') {
    if (v !== tokenCode() && v !== tokenCode(tokenWindow() - 1)) {
      authFail('Code rejected. Check the token and try again.');
      p.value = '';
      return false;
    }
    try {
      sessionStorage.setItem(AUTH_KEY, '1');
    } catch (e) {}
    authStep = 'done';
    authUI();
    p.value = 'x';
    if (typeof logAccess === 'function') logAccess('LOGIN', 'CARD + PIN + TOKEN');
    return true;
  }
  return true;
}
// Unlock button: handle the steps before app.js sees the click.
document.addEventListener(
  'click',
  e => {
    const b = e.target.closest('#unlockScreen,#authCard,[data-key]');
    if (!b || authStep === 'done') return;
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
      document.activeElement.id === 'loginPass'
    ) {
      e.preventDefault();
      e.stopImmediatePropagation();
      document.getElementById('unlockScreen').click();
    }
  },
  true
);
setInterval(() => {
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
    ? `TWO-PERSON INTEGRITY: approval requested.\nAPPROVED BY op-47-8 (slot 47-8). No second operator is logged in.`
    : `TWO-PERSON INTEGRITY: approval requested.\nAPPROVED BY ${name.toUpperCase()}.`;
}
