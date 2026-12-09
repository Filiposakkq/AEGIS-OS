// OS layer: animations and small behaviours that make the workstation feel alive.
// Loaded after js/extras.js and before js/app.js; app.js helpers are only used when called.

const calmMotion = () =>
  matchMedia('(prefers-reduced-motion:reduce)').matches ||
  (typeof settings !== 'undefined' && settings.motion === 'calm');

// Type text into an element a few characters at a time (AEGIS-9 answers)
function typeOut(el, text) {
  if (!el) return;
  clearInterval(el._typer);
  if (calmMotion()) {
    el.textContent = text;
    return;
  }
  let i = 0;
  el.textContent = '';
  el.classList.add('typing');
  el._typer = setInterval(() => {
    i = Math.min(text.length, i + 4);
    el.textContent = text.slice(0, i);
    el.scrollTop = el.scrollHeight;
    if (i >= text.length) {
      clearInterval(el._typer);
      el.classList.remove('typing');
    }
  }, 16);
}

// Desktop entrance after unlocking
document.addEventListener('click', e => {
  if (!e.target.closest('#unlockScreen,[data-key]')) return;
  setTimeout(() => {
    if ($('#lockscreen').style.display !== 'none') return;
    document.body.classList.remove('entering');
    void document.body.offsetWidth;
    document.body.classList.add('entering');
    setTimeout(() => document.body.classList.remove('entering'), 1400);
  }, 200);
});

// ---------- Settings (saved separately from story progress) ----------
const SET_KEY = 'aegis-os-settings-v1';
const settings = (() => {
  let s = {};
  try {
    s = JSON.parse(localStorage.getItem(SET_KEY)) || {};
  } catch (e) {}
  return Object.assign(
    {
      wall: 'aegis',
      accent: 'signal',
      motion: 'full',
      text: 100,
      live: 'on',
      voice: 'on',
      alerts: 'quiet', // pop-ups: all, quiet (routine station alarms only on the bell), off (do not disturb)
      scale: 'auto',
      help: 'on',
      // tests set aegis-induct to skip and expect every app
      issue: localStorage.getItem('aegis-induct') === 'skip' ? 'all' : 'rank'
    },
    s
  );
})();
// the photo wallpapers were retired: anything but plain dark becomes the AEGIS wallpaper
if (settings.wall !== 'dark') settings.wall = 'aegis';
const wallpapers = {
  aegis: ['AEGIS Directorate', 'img/wallpaper-graphite.jpg', 'img/wallpaper-graphite-sm.jpg'],
  dark: ['Plain dark', '', '']
};
const accents = {
  signal: ['Signal orange', '#ff6a1a'],
  amber: ['Amber', '#e2b56a'],
  phosphor: ['Phosphor', '#6ee69a'],
  alert: ['Alert red', '#ef7a7a']
};
if (!accents[settings.accent]) settings.accent = 'signal';
function applySettings() {
  const w = wallpapers[settings.wall] || wallpapers.aegis,
    wall = document.querySelector('.wall');
  if (wall) {
    const src = (matchMedia('(max-width:700px)').matches && w[2]) || w[1];
    wall.style.backgroundImage = src ? `url('${src}')` : 'none';
    wall.classList.toggle('aegis', !!w[1]);
  }
  document.documentElement.style.setProperty('--acc', (accents[settings.accent] || accents.signal)[1]);
  document.body.classList.toggle('calm', settings.motion === 'calm');
  document.body.classList.toggle('no-reticle', settings.reticle === 'off');
  // help: on = everything; nohints = no Stuck? buttons; off = no hints, first-visit cards or term underlines
  document.body.classList.toggle('no-hints', settings.help !== 'on');
  document.body.classList.toggle('no-help', settings.help === 'off');
  document.documentElement.style.setProperty('--textzoom', settings.text / 100);
  document.documentElement.style.zoom = uiScale();
}
// Interface scale on desktop. Auto grows with the screen: 100% up to 1600 px wide, at most 150%.
const uiScale = () =>
  matchMedia('(max-width:700px)').matches || document.body?.classList.contains('mobile')
    ? 1
    : settings.scale === 'auto'
      ? Math.min(1.5, Math.max(1, Math.round((innerWidth / 1600) * 20) / 20))
      : +settings.scale / 100;
addEventListener('resize', () => settings.scale === 'auto' && applySettings());
function saveSettings() {
  try {
    localStorage.setItem(SET_KEY, JSON.stringify(settings));
  } catch (e) {}
  applySettings();
  refreshApp('settings');
}
addEventListener('DOMContentLoaded', applySettings);
const progressCode = () => btoa(unescape(encodeURIComponent(JSON.stringify(progress))));
function importCode(code) {
  try {
    const p = JSON.parse(decodeURIComponent(escape(atob(String(code).trim()))));
    if (!p || !Array.isArray(p.open)) throw 0;
    localStorage.setItem(SAVE_KEY, JSON.stringify(p));
    toast('PROGRESS LOADED / RESTARTING');
    setTimeout(() => location.reload(), 700);
  } catch (e) {
    toast('That code is not a valid progress code.');
  }
}
const shortcuts = [
  ['/', 'Search records and apps'],
  ['Alt + Q', 'Close the active window'],
  ['Alt + M', 'Minimise the active window'],
  ['Alt + ← / →', 'Snap the window to the left or right half'],
  ['Alt + ↑', 'Maximise or restore the window'],
  ['Alt + `', 'Switch to the next window'],
  ['Alt + T', 'Open the Secure Terminal'],
  ['Drag a title bar to a screen edge', 'Snap to that half (top edge maximises)']
];
function settingsApp() {
  const opt = (key, list) =>
    Object.entries(list)
      .map(
        ([k, v]) =>
          `<button data-set="${key}" data-val="${k}" class="${settings[key] == k ? 'on' : ''}">${esc(Array.isArray(v) ? v[0] : v)}</button>`
      )
      .join('');
  return `<div class="pad">${header('WORKSTATION / PREFERENCES', 'Settings')}
 <h3>Wallpaper</h3><div class="toolbar set-row wall-pick">${Object.entries(wallpapers)
   .map(
     ([k, [n, src]]) =>
       `<button data-set="wall" data-val="${k}" class="${settings.wall === k ? 'on' : ''}"><span style="background-image:${src ? `url('${wallpapers[k][2]}')` : 'none'}"></span>${esc(n)}</button>`
   )
   .join('')}</div>
 <h3>Accent colour</h3><div class="toolbar set-row">${Object.entries(accents)
   .map(
     ([k, [n, c]]) =>
       `<button data-set="accent" data-val="${k}" class="${settings.accent === k ? 'on' : ''}"><i class="swatch" style="background:${c}"></i>${n}</button>`
   )
   .join('')}</div>
 <h3>Motion</h3><div class="toolbar set-row">${opt('motion', { full: 'Full animation', calm: 'Reduced motion' })}</div>
 <h3>Help in apps</h3><div class="toolbar set-row">${opt('help', { on: 'All help', nohints: 'No hints', off: 'Off' })}</div><p class="muted small">All help: a Stuck? hint button in puzzle apps, a short card the first time you open an app, and tap-to-define on underlined terms. No hints hides the Stuck? buttons. Off hides all three. The Handbook and AEGIS-9 always help.</p>
 <h3>Apps on your workstation</h3><div class="toolbar set-row">${opt('issue', { rank: 'Issued as you rise', all: 'Every app now' })}</div><p class="muted small">Issued as you rise: you start with the core apps and get more with case rank, duty grade and read-ins (Mission Control shows the ladders). Every app now: all of them at once.</p>
 <h3>Live operations</h3><div class="toolbar set-row">${opt('live', { on: 'On', quiet: 'Quiet (no pop-ups)', off: 'Paused' })}</div><p class="muted small">Satellite passes, network traffic, staff chatter and alarms keep running on the Watchfloor while you work.</p>
 <h3>Interface size</h3><div class="toolbar set-row">${opt('scale', { auto: 'Auto (' + Math.round(uiScale() * 100) + '%)', 100: '100%', 115: '115%', 130: '130%', 150: '150%' })}</div><p class="muted small">Everything on a computer screen: menus, panels and windows. Auto grows with large monitors.</p>
 <h3>Text size in windows</h3><div class="toolbar set-row">${opt('text', { 100: '100%', 112: '112%', 125: '125%' })}</div>
 <h3>Pop-up alerts</h3><div class="toolbar set-row">${opt('alerts', { all: 'All', quiet: 'Quiet stations', off: 'Do not disturb' })}</div><p class="muted small">Quiet stations: routine station alarms skip the pop-up and wait on the bell 🔔 and the station's count in the app list. Do not disturb: no pop-ups at all (calls still ring). Everything is kept in Notifications.</p>
 <h3>Call voices</h3><div class="toolbar set-row">${opt('voice', { on: 'Spoken', off: 'Captions only' })}</div><p class="muted small">Every call has a recorded voice. Lines without one use your browser's English voices.</p>
 <h3>Sound</h3><div class="toolbar set-row"><button data-xa="snd" class="${audioOn ? 'on' : ''}">${audioOn ? 'Ambient sound on' : 'Ambient sound off'}</button></div>
 <h3>Move your progress</h3><p class="muted">Copy this code on one device and paste it on another to carry on where you left off, or keep a backup file.</p>
 <textarea class="address prog-code" rows="3" readonly>${progressCode()}</textarea><div class="toolbar set-row"><button data-xa="code-copy">Copy code</button><button data-xa="code-file">Save backup file</button><label class="action file-btn">Load backup file<input type="file" class="code-file" accept=".txt,text/plain" hidden></label></div>
 <form class="code-in"><input class="address" placeholder="Paste a progress code" aria-label="Progress code"><button class="action">Load code</button></form>
 <h3>Keyboard shortcuts (desktop)</h3><table class="spec-table">${shortcuts.map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`).join('')}</table>
 <h3>Reset</h3><p class="muted">Erase all saved progress (sealed records, messages, board, findings) and start over.</p><button class="action danger" data-xa="reset">${document.body.dataset.resetArm ? 'Tap again to erase everything' : 'Reset progress'}</button></div>`;
}

// ---------- Notification centre ----------
const NOTE_KEY = 'aegis-os-notes-v1';
let notes = (() => {
    try {
      return JSON.parse(localStorage.getItem(NOTE_KEY)) || [];
    } catch (e) {
      return [];
    }
  })(),
  unseenNotes = 0;
function logNote(title, msg) {
  notes.unshift({ t: title, m: msg, at: time(), go: alertGo(title, msg) });
  notes = notes.slice(0, 60);
  unseenNotes++;
  try {
    localStorage.setItem(NOTE_KEY, JSON.stringify(notes));
  } catch (e) {}
  badge();
  refreshApp('notifications');
}
// a routine station alarm: a station title and a task id first ("AL-2200: …", "TK4104: …"); story alerts have none
const routineAlarm = (t, m) =>
  ['AIR WATCH', 'SITE CONTROL', 'OUTSTATIONS', 'SITE COMMAND', 'SURVEY CONTROL'].includes(t) &&
  /^[A-Z]{2}-?\d{3,4}:/.test(m);
function badge() {
  const b = $('#bell');
  if (b) {
    b.dataset.n = unseenNotes > 9 ? '9+' : unseenNotes || '';
    b.classList.toggle('ring', unseenNotes > 0);
  }
}
function notesApp() {
  unseenNotes = 0;
  setTimeout(badge);
  return `<div class="pad">${header('WORKSTATION / ALERT HISTORY', 'Notifications')}${`<div class="toolbar"><button data-set="alerts" data-val="${settings.alerts === 'off' ? 'quiet' : 'off'}" class="${settings.alerts === 'off' ? 'on' : ''}">${settings.alerts === 'off' ? '🔕 Do not disturb is on' : '🔕 Do not disturb'}</button>${notes.length ? '<button data-xa="notes-clear">Clear all</button>' : ''}</div>`}${notes.length ? `<div class="note-list">${notes.map(n => (n.go ? `<button class="note-item go" data-go="${esc(n.go)}">` : '<div class="note-item">') + `<b>${esc(n.t)}</b><span>${esc(n.m)}</span><small>${esc(n.at)}${n.go ? ' · open ›' : ''}</small>` + (n.go ? '</button>' : '</div>')).join('')}</div>` : '<p class="muted">No notifications yet. Alerts, messages and promotions appear here.</p>'}</div>`;
}

// ---------- Search results ----------
let lastSearch = '';
function searchApp() {
  if (!lastSearch.trim())
    return `<div class="pad">${header('SEARCH / LOCAL INDEX', 'Search')}<form class="search-again"><input class="address" placeholder="Search records and apps" aria-label="Search"><button class="action">Search</button></form><h3>Try</h3><div class="toolbar">${['Track 13', 'NIGHTGLASS', 'channel 03', 'K-17', 'IRON VEIL', 'JANUS'].map(t => `<button data-q="${t}">${t}</button>`).join('')}</div><p class="muted">Searches the full text of every record (titles first), plus app names. Press / anywhere to jump to the taskbar search.</p></div>`;
  const q = lastSearch.toLowerCase(),
    words = q.split(/\s+/).filter(Boolean);
  const hit = s => words.every(w => s.includes(w));
  // full text, as the reader can see it now (bodies the story has not reached stay swapped); title hits first
  const head = f => (f.id + ' ' + f.title + ' ' + f.file + ' ' + f.subject + ' ' + f.folder).toLowerCase(),
    full = f => {
      const e = (EARLY[f.id] && stage() < EARLY[f.id].at && EARLY[f.id]) || {};
      return [e.body || f.body, f.evidence, e.assessment || f.assessment].join(' ');
    },
    snip = f => {
      const t = full(f),
        i = t.toLowerCase().indexOf(words[0]);
      return i < 0 ? '' : (i > 40 ? '…' : '') + t.slice(Math.max(0, i - 40), i + 70) + '…';
    };
  const all = [...data, ...openSealed()],
    recs = [
      ...all.filter(f => hit(head(f))),
      ...all.filter(f => !hit(head(f)) && hit(full(f).toLowerCase())).map(f => ({ ...f, snip: snip(f) }))
    ].slice(0, 60);
  const appsHit = Object.entries(apps).filter(
    ([k, [n]]) => hit((k + ' ' + n).toLowerCase()) && k !== 'internal' && appIssued(k)
  );
  return `<div class="pad">${header('SEARCH / LOCAL INDEX', `Results for “${esc(lastSearch)}”`)}<form class="search-again"><input class="address" value="${esc(lastSearch)}" aria-label="Search again"><button class="action">Search</button></form>
 ${appsHit.length ? `<h3>Apps</h3><div class="toolbar">${appsHit.map(([k, [n, i]]) => `<button data-open="${k}">${img(i)} ${esc(n)}</button>`).join('')}</div>` : ''}
 <h3>Records (${recs.length}${recs.length === 60 ? '+' : ''})</h3>${recs.length ? `<div class="related-records">${recs.map(f => `<button data-file="${esc(f.id)}"><span class="related-id">${esc(f.id)}</span><span>${esc(f.title)}</span><small>${esc(f.folder.replaceAll('_', ' '))}</small>${f.snip ? `<em class="rel-why">${esc(f.snip)}</em>` : ''}</button>`).join('')}</div>` : '<p class="muted">No records match.</p>'}</div>`;
}
function runSearch(q) {
  q = String(q || '').trim();
  if (!q) return;
  lastSearch = q;
  hideMenus();
  const w = windows.get('search');
  if (w) {
    refreshApp('search');
    focus(w);
  } else openApp('search');
}

// ---------- Terminal: history and Tab completion ----------
const termHist = [];
let histAt = 0;
document.addEventListener('change', e => {
  const f = e.target.matches?.('.code-file') && e.target.files[0];
  if (f) f.text().then(importCode);
});
document.addEventListener(
  'submit',
  e => {
    const w = e.target.closest('.window');
    if (!w || w.dataset.id !== 'terminal') return;
    const v = e.target.querySelector('input').value.trim();
    if (v && termHist[termHist.length - 1] !== v) termHist.push(v);
    histAt = termHist.length;
  },
  true
);
document.addEventListener('keydown', e => {
  const inp = e.target;
  if (!(inp.tagName === 'INPUT' && inp.closest('.window[data-id="terminal"]'))) return;
  if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
    e.preventDefault();
    histAt = Math.max(0, Math.min(termHist.length, histAt + (e.key === 'ArrowUp' ? -1 : 1)));
    inp.value = termHist[histAt] || '';
  }
  if (e.key === 'Tab') {
    e.preventDefault();
    const parts = inp.value.split(' '),
      last = parts.pop().toLowerCase();
    const pool = parts.length
      ? [...data.map(f => f.id), ...sealed.map(s => s.id)]
      : [
          'help',
          'status',
          'ls',
          'open',
          'audit',
          'unlock',
          'isolate',
          'whoami',
          'date',
          'clock',
          'listen',
          'progress',
          'pin',
          'reset',
          'clear',
          'exit'
        ];
    const m = pool.filter(x => x.toLowerCase().startsWith(last));
    if (m.length === 1) inp.value = [...parts, m[0]].join(' ') + ' ';
    else if (m.length > 1) {
      const pre = m.reduce((a, b) => {
        let i = 0;
        while (i < a.length && a[i].toLowerCase() === b[i]?.toLowerCase()) i++;
        return a.slice(0, i);
      });
      inp.value = [...parts, pre].join(' ');
      const pre2 = inp.closest('.window').querySelector('pre');
      pre2.textContent += m.slice(0, 30).join('  ') + (m.length > 30 ? '  …' : '') + '\n';
      pre2.scrollTop = pre2.scrollHeight;
    }
  }
});

// ---------- Window snapping and keyboard shortcuts (desktop) ----------
let snapDrag = null;
function snap(w, side) {
  if (!w || isPhone()) return;
  w.classList.remove('max');
  const dw = desk.clientWidth,
    dh = desk.clientHeight;
  if (side === 'max') {
    w.classList.toggle('max');
    return;
  }
  Object.assign(w.style, {
    top: '0px',
    height: dh + 'px',
    width: Math.floor(dw / 2) + 'px',
    left: (side === 'left' ? 0 : Math.ceil(dw / 2)) + 'px'
  });
  w.classList.add('snapped');
  setTimeout(() => w.classList.remove('snapped'), 300);
}
document.addEventListener('pointerdown', e => {
  const h = e.target.closest('.titlebar');
  if (!h || e.target.closest('button') || isPhone()) return;
  snapDrag = h.closest('.window');
});
document.addEventListener('pointermove', e => {
  if (!snapDrag) return;
  const r = desk.getBoundingClientRect(),
    hint = $('#snapHint');
  const side =
    e.clientX <= r.left + 6 ? 'left' : e.clientX >= r.right - 6 ? 'right' : e.clientY <= r.top + 4 ? 'max' : '';
  if (hint) {
    hint.className = side ? 'snap-' + side : '';
  }
  snapDrag.dataset.snap = side;
});
document.addEventListener('pointerup', () => {
  const w = snapDrag;
  snapDrag = null;
  const hint = $('#snapHint');
  if (hint) hint.className = '';
  if (w && w.dataset.snap) {
    snap(w, w.dataset.snap);
    delete w.dataset.snap;
  }
});
document.addEventListener('keydown', e => {
  const typing = ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName);
  if (e.key === '/' && !typing && $('#lockscreen').style.display === 'none') {
    e.preventDefault();
    const s = isPhone() ? null : $('#search');
    if (s) s.focus();
    else {
      $('#startmenu').style.display = 'block';
      $('#startSearch').focus();
    }
    return;
  }
  if (!e.altKey) return;
  const w = active && windows.get(active);
  const k = e.key;
  if (k === 'q' || k === 'Q') {
    if (w) {
      e.preventDefault();
      closeWindow(w);
    }
  } else if (k === 'm' || k === 'M') {
    if (w) {
      e.preventDefault();
      w.classList.add('min');
      active = null;
      renderTasks();
    }
  } else if (k === 'ArrowLeft' || k === 'ArrowRight') {
    if (w) {
      e.preventDefault();
      snap(w, k === 'ArrowLeft' ? 'left' : 'right');
    }
  } else if (k === 'ArrowUp') {
    if (w) {
      e.preventDefault();
      snap(w, 'max');
    }
  } else if (k === '`') {
    e.preventDefault();
    const list = [...windows.values()];
    if (!list.length) return;
    const i = list.indexOf(w);
    focus(list[(i + 1) % list.length]);
  } else if (k === 't' || k === 'T') {
    e.preventDefault();
    openApp('terminal');
  }
});

// ---------- Clicks and forms for the apps above ----------
document.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.set) {
    const v = b.dataset.val;
    settings[b.dataset.set] = b.dataset.set === 'text' ? +v : v;
    saveSettings();
    if (b.dataset.set === 'issue') issueTick();
    if (b.dataset.set === 'alerts') refreshApp('notifications');
    return;
  }
  if (b.dataset.q) {
    runSearch(b.dataset.q);
    return;
  }
  switch (b.dataset.xa) {
    case 'reticle':
      settings.reticle = settings.reticle === 'off' ? 'on' : 'off';
      saveSettings();
      break;
    case 'snd':
      $('#sound').click();
      setTimeout(() => refreshApp('settings'), 30);
      break;
    case 'code-file': {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([progressCode()], { type: 'text/plain' }));
      a.download = `aegis-progress-${new Date().toISOString().slice(0, 10)}.txt`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      toast('BACKUP FILE SAVED');
      break;
    }
    case 'code-copy': {
      const t = b.closest('.pad').querySelector('.prog-code');
      t.select();
      (navigator.clipboard?.writeText(t.value) || Promise.reject())
        .then(() => toast('PROGRESS CODE COPIED'))
        .catch(() => {
          document.execCommand?.('copy');
          toast('Code selected: copy it with your keyboard or menu.');
        });
      break;
    }
    case 'reset':
      if (document.body.dataset.resetArm) {
        resetProgress();
      } else {
        document.body.dataset.resetArm = '1';
        refreshApp('settings');
        setTimeout(() => {
          delete document.body.dataset.resetArm;
          refreshApp('settings');
        }, 4000);
      }
      break;
    case 'notes-clear':
      notes = [];
      try {
        localStorage.removeItem(NOTE_KEY);
      } catch (e) {}
      refreshApp('notifications');
      break;
  }
});
document.addEventListener(
  'submit',
  e => {
    const f = e.target;
    if (f.classList.contains('code-in')) {
      e.preventDefault();
      e.stopImmediatePropagation();
      importCode(f.querySelector('input').value);
    }
    if (f.classList.contains('search-again')) {
      e.preventDefault();
      e.stopImmediatePropagation();
      runSearch(f.querySelector('input').value);
    }
  },
  true
);
addEventListener('load', () => {
  // every alert is kept in the notification centre
  const show = pushAlert;
  pushAlert = function (t, m, quiet) {
    if (!quiet) logNote(t, m);
    if (settings.alerts === 'off' || (settings.alerts !== 'all' && routineAlarm(t, m))) return badge();
    return show(t, m);
  };
  badge();
});

// ---------- Session security: idle lock, privacy shield, copy and screen-capture logging ----------
const IDLE_LOCK = 600, // s of no input before the workstation locks itself
  IDLE_WARN = 30;
let idleAt = Date.now(),
  awayAt = 0;
const isLocked = () => $('#lockscreen').style.display !== 'none';
// keep keyboard focus on the lock screen (or a ringing call) while locked
addEventListener(
  'focusin',
  e =>
    isLocked() &&
    !e.target.closest('#lockscreen, #callUI') &&
    [...$('#lockscreen').querySelectorAll('input, button')].find(x => x.offsetParent)?.focus()
);
['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(t =>
  addEventListener(
    t,
    () => {
      idleAt = Date.now();
      $('#idleWarn')?.remove();
    },
    { capture: true, passive: true }
  )
);
every(() => {
  if (isLocked()) return void (idleAt = Date.now());
  const left = IDLE_LOCK - Math.floor((Date.now() - idleAt) / 1000);
  if (left > IDLE_WARN) return;
  if (left <= 0) {
    idleAt = Date.now();
    $('#idleWarn')?.remove();
    $('#lockTop').click();
    return logAccess('LOCK', 'Session / inactivity');
  }
  const el =
    $('#idleWarn') ||
    document.body.appendChild(Object.assign(document.createElement('div'), { id: 'idleWarn', role: 'alert' }));
  el.textContent = `No activity. This workstation locks in ${left} s. Move the mouse or press a key to stay signed in.`;
}, 1000);
// the screen blurs while you are away from it, as a privacy filter would
const shield = on => {
  document.body.classList.toggle('shielded', on);
  if (on) return void (awayAt = awayAt || Date.now());
  const s = awayAt ? Math.round((Date.now() - awayAt) / 1000) : 0;
  awayAt = 0;
  if (s >= 60 && !isLocked()) {
    logAccess('AWAY', `Screen shielded ${Math.round(s / 60)} min`);
    storyEvent('away');
    toast(`SCREEN SHIELDED FOR ${Math.round(s / 60)} MIN · LOGGED`);
  }
};
document.addEventListener('visibilitychange', () => shield(document.hidden));
addEventListener('blur', () => shield(true));
addEventListener('focus', () => shield(false));
// text copied from a record keeps its banner, and the copy is logged
document.addEventListener('copy', e => {
  const sel = getSelection(),
    w = sel.anchorNode?.parentElement?.closest('.window[data-id^="file:"]'),
    f = w && findFile(w.dataset.id.slice(5));
  if (!f || sel.isCollapsed) return;
  const m = marking(f).banner;
  e.clipboardData.setData('text/plain', `${m}\n${sel}\n${m}\n(Copied from ${f.id} at ${MY_TERM}, ${zNow()}. Logged.)`);
  e.preventDefault();
  logAccess('COPY', f.id, { flag: 'Classified text copied to the clipboard' });
  storyEvent('copy');
  toast(`COPY LOGGED · ${f.id} · ${m.split('//')[0]}`);
});
addEventListener('keyup', e => {
  if (e.key !== 'PrintScreen' || isLocked()) return;
  progress.infractions.unshift({ at: zNow(), what: 'Screen capture on a classified display' });
  logAccess('CAPTURE', 'Screen', { flag: 'Screen capture key pressed' });
  pushAlert(
    'DATA LOSS PREVENTION',
    'Screen capture attempt logged. Classified displays may not be captured or photographed.'
  );
  storyEvent('capture');
  storyEvent('infraction:' + progress.infractions.length);
});

// ---------- Log off and shut down ----------
// Both end the session (sessionStorage), so the next start asks for card, PIN and token again. Progress stays.
function powerDown(kind) {
  hideMenus();
  const off = kind === 'shutdown',
    n = windows.size,
    steps = [
      `Closing ${n} window${n === 1 ? '' : 's'}`,
      'Flushing audit log to SECURITY OFFICE',
      'Revoking session token',
      'Clearing clipboard and print queue',
      ...(off ? ['Stopping sensor interfaces', 'Locking disk S: (XTS-AES-256)'] : [])
    ];
  logAccess(off ? 'SHUTDOWN' : 'LOGOFF', 'K-17 / SESSION');
  const sess = $('#tbSess')?.textContent || '';
  try {
    sessionStorage.clear();
  } catch (e) {}
  const el = document.body.appendChild(Object.assign(document.createElement('div'), { id: 'powerScreen' })),
    pre = el.appendChild(document.createElement('pre'));
  pre.textContent = `${off ? 'SHUTTING DOWN' : 'LOGGING OFF'} · OPERATOR A-7742-06 · SESSION ${sess}\n\n`;
  steps.forEach((s, i) => setTimeout(() => (pre.textContent += `[ OK ] ${s}\n`), 260 * (i + 1)));
  setTimeout(
    () => {
      if (!off) return location.reload();
      pre.textContent +=
        '\nIt is now safe to switch off your workstation.\n' +
        (stage() >= 2 ? '\n[ !! ] k17-sl4-11 did not acknowledge the shutdown.\n' : '');
      el.insertAdjacentHTML('beforeend', '<button class="action" id="powerOn">⏻ Power on</button>');
    },
    260 * (steps.length + 2)
  );
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-power],#powerOn');
  if (b) b.id === 'powerOn' ? location.reload() : powerDown(b.dataset.power);
});

// ---------- Device control: now and then a device is plugged in and blocked ----------
const DEVICES = [
  'USB mass storage "KINGSTON 32GB" on port 2',
  'Smartphone (MTP) on front port 1',
  'USB keyboard with an unknown vendor ID on port 3, 2 keystroke injections dropped',
  'Bluetooth adapter on port 4',
  'USB network adapter on port 2'
];
function deviceEvent() {
  const lc = stage() >= 3 && Math.random() < 0.3,
    d = lc
      ? 'USB device "LC-11" on port 0. This workstation has no port 0'
      : DEVICES[Math.floor(Math.random() * DEVICES.length)];
  logAccess('DEVICE', d.split(' on ')[0], { flag: 'Blocked by device-control policy' });
  if (simLoud()) pushAlert('DEVICE CONTROL', d + '. Blocked by policy and logged.');
  if (lc) storyEvent('device:lc11');
}
(function nextDevice() {
  setTimeout(
    () => {
      if (simOn() && !isLocked()) deviceEvent();
      nextDevice();
    },
    (8 + Math.random() * 14) * 60000
  );
})();

// ---------- Tracing watermark: every record shows who opened it, where and when ----------
addEventListener('load', () => {
  const ar = afterRender;
  afterRender = function (w) {
    ar(w);
    if (!w || !w.dataset.id.startsWith('file:') || w.querySelector(':scope>.wm')) return;
    const t = `A-7742-06 · ${MY_TERM} · ${zAt(Date.now())}`,
      svg = `<svg xmlns="http://www.w3.org/2000/svg" width="380" height="190"><text x="190" y="105" text-anchor="middle" transform="rotate(-24 190 95)" font-family="monospace" font-size="13" fill="#8a8a8a" fill-opacity=".07">${t}</text></svg>`,
      d = w.appendChild(document.createElement('div'));
    d.className = 'wm';
    d.setAttribute('aria-hidden', 'true');
    d.style.backgroundImage = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
  };
});

// ---------- Duress code: your card PIN backwards unlocks as usual, but alerts the Security Office ----------
// The sign-in PIN is kept only as a hash for this browser session.
const rev = s => [...s].reverse().join('');
document.addEventListener(
  'click',
  e => {
    if (!e.target.closest('#unlockScreen')) return;
    const v = ($('#loginPass').value || '').replace(/\s/g, '');
    if (authStep === 'pin' && /^\d{4,8}$/.test(v))
      try {
        sessionStorage.setItem('aegis-pin', hash('pin' + v));
      } catch (e) {}
    else if (
      authStep === 'done' &&
      isLocked() &&
      v !== rev(v) &&
      sessionStorage.getItem('aegis-pin') === String(hash('pin' + rev(v)))
    )
      duress();
  },
  true
);
function duress() {
  if (document.body.classList.contains('duress')) return;
  document.body.classList.add('duress'); // records open blacked out until Security stands down
  const id = 'c-duress-' + Date.now();
  setTimeout(() => {
    incoming({
      id,
      who: 'quill',
      lines: [
        ['them', 'Quill. Do not say my name. You unlocked with your duress code.'],
        ['them', 'If someone is with you, end this call now. A team is on the stairs.'],
        ['you', 'I am alone. I keyed it backwards by mistake.'],
        ['them', 'Then I stand the team down. Your records were blacked out on screen until now. They are back.']
      ],
      vm: 'Quill. Duress code at your workstation and no answer. The response team is on its way and your workstation is locked.'
    });
    const chk = setInterval(() => {
      if (!progress.callsDone.includes(id) || call?.c?.id === id) return; // not rung yet, or still on the line
      clearInterval(chk);
      document.body.classList.remove('duress');
      if (!progress.vm.some(v => v.id === id))
        return logAccess('DURESS', 'Stood down', { src: 'SECURITY OFFICE', flag: 'Duress code used at unlock' });
      logAccess('DURESS', 'Response team sent, workstation locked', {
        src: 'SECURITY OFFICE',
        flag: 'Duress code, call not answered'
      });
      $('#lockTop').click();
      toast('WORKSTATION LOCKED BY THE SECURITY OFFICE');
    }, 1000);
  }, 40000);
}
