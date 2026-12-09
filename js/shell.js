// Workstation shell: classification banners, the command bar (operator, clearance, session time,
// watch condition, local and Zulu time), the app rail's live counts, window footers with the
// window's marking, and the status card on the phone home screen.
// Loaded before js/app.js; uses its helpers only when called.

const MARKS = {
  u: 'UNCLASSIFIED//FOR OFFICIAL USE ONLY',
  s: 'SECRET//NOFORN',
  ts: 'TOP SECRET//SI//TK//NOFORN',
  eo: 'TOP SECRET//EYES ONLY//ORCON'
};
const APP_MARK = {
  settings: 'u',
  notifications: 'u',
  guide: 'u',
  search: 'u',
  taskman: 'u',
  hardware: 'u',
  rumors: 'u',
  recycle: 'u',
  people: 's',
  accesslog: 's',
  map: 's',
  network: 's',
  server: 's',
  comms: 's',
  vault: 'eo'
};
function winFoot(id, title, mark) {
  const k = String(id).split(':')[0];
  const [css, text] = mark || (k === 'msg' ? ['s', MARKS.s] : [APP_MARK[k] || 'ts', MARKS[APP_MARK[k] || 'ts']]);
  return `<div class="winfoot"><span class="wf-cls cls-${css}">${esc(text)}</span><span class="wf-path">K17-WS-0614 › ${esc(title)}</span><span class="wf-aud" title="Everything in this window is written to the Access Log">● AUDITED</span></div>`;
}

// Session timer: from the first load in this browser session.
const SESSION_T0 = (() => {
  try {
    let t = +sessionStorage.getItem('aegis-session-t0');
    if (!t) {
      t = Date.now();
      sessionStorage.setItem('aegis-session-t0', t);
    }
    return t;
  } catch (e) {
    return Date.now();
  }
})();
const hms = ms => {
  const s = Math.max(0, Math.floor(ms / 1000));
  return [s / 3600, (s / 60) % 60, s % 60].map(n => String(Math.floor(n)).padStart(2, '0')).join(':');
};
function shellTick() {
  const set = (id, v, cls) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (el.textContent !== v) el.textContent = v;
    if (cls !== undefined) el.className = cls;
  };
  set('tbSess', hms(Date.now() - SESSION_T0));
  if (typeof localTime === 'function')
    set('tbLocal', localTime() + ' ' + (typeof localZone === 'string' ? localZone : ''));
  if (typeof readInRules === 'function') {
    // SI and TK come with the billet; the Security Office does not count them either
    const ri = readInRules().filter(c => c !== 'SI' && c !== 'TK').length;
    set('tbClr', suspended() ? 'SECRET · TS SUSPENDED' : `TS//SCI · ${ri} READ-IN${ri === 1 ? '' : 'S'}`);
  }
  if (typeof isolated !== 'undefined') set('tbNet', isolated ? 'AIR-GAP' : 'BLACK', isolated ? 'red' : 'green');
  let c = [4, 'NORMAL'];
  if (typeof condition === 'function') c = condition();
  set('tbCond', `${c[0]} ${c[1]}`, 'cond-' + c[0]);
  railMeta();
  phoneStatus();
}
// small live counts next to apps in the rail
function railMeta() {
  if (typeof stage !== 'function') return;
  const m = {};
  if (typeof unreadCables === 'function' && unreadCables()) m.brief = [unreadCables() + ' NEW', 'hot'];
  if (typeof inbox === 'function' && typeof isRead === 'function') {
    const n = inbox().filter(x => !isRead(x.key)).length;
    if (n) m.comms = [n + ' NEW', 'hot'];
  }
  if (typeof sealed !== 'undefined') m.vault = [`${stage()}/${sealed.length}`, stage() ? '' : 'dim'];
  if (typeof data !== 'undefined') m.archive = [String(data.length), 'dim'];
  if (typeof condition === 'function') {
    const [c] = condition();
    m.watch = ['COND ' + c, c <= 2 ? 'hot' : c === 3 ? 'warn' : 'dim'];
  }
  if (typeof progress !== 'undefined' && progress.access) {
    // flagged entries you have not looked at yet: opening the Access Log counts as looking
    const f = progress.access.filter(e => e.flag).length;
    if (typeof windows !== 'undefined' && windows.has('accesslog')) progress.accessSeen = f;
    if (f > (progress.accessSeen || 0)) m.accesslog = ['⚠ ' + (f - (progress.accessSeen || 0)), 'warn'];
  }
  if (typeof eligibility === 'function') {
    const rd = ALL_COMPS.filter(c => eligibility(c)[0] === 'brief').length,
      pq = progress.requests.filter(r => r.state === 'SUBMITTED' || r.state === 'IN REVIEW').length;
    m.security = rd ? [rd + ' BRIEF', 'hot'] : pq ? [pq + ' PENDING', 'warn'] : [readInRules().length + ' RI', 'dim'];
  }
  if (typeof readInRules === 'function') m.casefile = [readInRules().length + ' RI', 'dim'];
  // stations on watch: how many alarms wait (quiet alerts send them here instead of a pop-up)
  if (typeof kesOpen === 'function') {
    const wait = {
      radar: () => rdLive().filter(t => !t.res),
      site: siteOpen,
      out: outOpen,
      cmd: cmdOpen,
      kes: kesOpen
    };
    for (const [k, f] of Object.entries(wait)) {
      const n = progress[k]?.on ? f().length : 0;
      if (n) m[k] = [n + ' WAIT', n > 2 ? 'hot' : 'warn'];
    }
  }
  if (typeof windows !== 'undefined')
    document.querySelectorAll('.icons .shortcut').forEach(b => {
      b.classList.toggle('running', windows.has(b.dataset.shortcut));
      // only apps issued as you rise are new: the core apps you start with carry no dot
      b.classList.toggle('unseen', !progress.apps.includes(b.dataset.shortcut) && b.dataset.shortcut in APP_ISSUE);
    });
  document.querySelectorAll('.rail-meta').forEach(el => {
    const v = m[el.dataset.meta];
    const t = v ? v[0] : '';
    if (el.textContent !== t) el.textContent = t;
    el.className = 'rail-meta' + (v && v[1] ? ' ' + v[1] : '');
  });
}
function phoneStatus() {
  const box = document.getElementById('phStatus');
  if (!box || typeof stage !== 'function') return;
  const [c, w] = typeof condition === 'function' ? condition() : [4, 'NORMAL'],
    cab = typeof unreadCables === 'function' ? unreadCables() : 0;
  const html = `<button data-open="watch"><small>COND</small><b class="cond-${c}">${c} ${w}</b></button><button data-open="brief"><small>CABLES</small><b>${cab ? cab + ' new' : 'None new'}</b></button><button data-open="vault"><small>SEALED</small><b>${stage()} / ${sealed.length}</b></button><button data-guide="start"><small>HELP</small><b>Handbook</b></button>`;
  if (box.dataset.h !== html) {
    box.dataset.h = html;
    box.innerHTML = html;
  }
}

// rail collapse (desktop)
function applyRail() {
  document.body.classList.toggle('rail-mini', typeof settings !== 'undefined' && settings.rail === 'mini');
  const b = document.getElementById('railToggle');
  if (b) {
    const mini = document.body.classList.contains('rail-mini');
    b.textContent = mini ? '»' : '«';
    b.title = mini ? 'Expand the app rail' : 'Collapse the app rail';
  }
}
document.addEventListener(
  'click',
  e => {
    if (!e.target.closest('#railToggle')) return;
    e.stopPropagation();
    settings.rail = settings.rail === 'mini' ? '' : 'mini';
    try {
      localStorage.setItem(SET_KEY, JSON.stringify(settings));
    } catch (x) {}
    applyRail();
  },
  true
);

window.addEventListener('load', () => {
  const head = document.querySelector('.phone-head');
  if (head && !document.getElementById('phStatus'))
    head.insertAdjacentHTML('beforeend', '<div class="ph-status" id="phStatus"></div>');
  applyRail();
  shellTick();
  setInterval(shellTick, 1000);
  // first sign-in in this browser: point at the handbook
  try {
    if (!localStorage.getItem('aegis-guide-hint')) {
      localStorage.setItem('aegis-guide-hint', '1');
      setTimeout(() => {
        if (typeof toast === 'function')
          toast(
            isPhone()
              ? 'New here? Tap Handbook on the home screen for help with markings and abbreviations.'
              : 'New here? Press ? in the top bar (or F1) for the Operator Handbook.'
          );
      }, 4200);
    }
  } catch (e) {}
});
