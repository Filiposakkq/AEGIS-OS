// Live operations: the workstation keeps running on its own while you play. Overhead passes,
// network traffic, staff chatter, routine events and the odd alarm, all from js/data/sim.js.
// Shown in the Watchfloor app, the WATCHFLOOR desktop widget, the ticker above the taskbar,
// the phone home screen, and the live blocks in Satellite Tasking and Agency Net.
// The story shows through as you restore sealed records: the chatter changes, the clocks slip,
// channel 03 comes online. Settings → Live operations: On, Quiet (no pop-ups) or Paused.
// Loaded after js/os.js; starts on page load, once js/app.js has built the desktop.

const sim = {
  log: [],
  chat: [],
  used: new Set(),
  fired: new Set(),
  alarm: null,
  inView: {},
  traffic: {},
  unread: 0,
  ver: 0,
  stage: -1,
  t: {}
};
const simOn = () => settings.live !== 'off';
const simLoud = () => settings.live !== 'quiet' && settings.live !== 'off';
const simT = () => Date.now() / 1000;
const mmss = s => {
  s = Math.max(0, Math.round(s));
  return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
};
const pickOne = a => a[Math.floor(Math.random() * a.length)];
const zAhead = sec => new Date(Date.now() + sec * 1000).toISOString().slice(11, 19) + ' Z';
const locked = () => {
  const l = document.getElementById('lockscreen');
  return !!l && getComputedStyle(l).display !== 'none';
};

// ---------- Overhead passes (from the real clock, so the schedule is the same for everyone) ----------
function passState(p, t = simT()) {
  const x = (((t - p.phase) % p.every) + p.every) % p.every;
  return x < p.len ? { on: true, left: p.len - x, pct: (x / p.len) * 100 } : { on: false, next: p.every - x };
}
function nextPass() {
  const t = simT();
  return simPasses
    .map(p => ({ p, s: passState(p, t) }))
    .sort((a, b) => (a.s.on ? -1 : a.s.next) - (b.s.on ? -1 : b.s.next))[0];
}
function passWhen(p) {
  const s = passState(p);
  return s.on
    ? `<b class="green">IN VIEW</b> · LOS ${mmss(s.left)}<i class="wf-bar"><i style="width:${s.pct.toFixed(1)}%"></i></i>`
    : `AOS ${mmss(s.next)} <small>(${zAhead(s.next).slice(0, 5)}Z)</small>`;
}
function passText() {
  return simPasses
    .map(p => {
      const s = passState(p);
      return `${p.sat.padEnd(13)} ${p.site.padEnd(16)} ${s.on ? 'IN VIEW, LOS ' + mmss(s.left) : 'AOS in ' + mmss(s.next)}`;
    })
    .join('\n');
}

// ---------- Network traffic ----------
const airGap = l => l.id !== 'ch03' && typeof isolated !== 'undefined' && isolated;
const linkLive = l => !airGap(l) && (!l.stage || stage() >= l.stage);
for (const l of simLinks) {
  let v = l.base;
  sim.traffic[l.id] = Array.from({ length: 40 }, () =>
    l.stage ? 0 : (v = Math.max(l.base * 0.2, v + (Math.random() - 0.5) * l.swing * 0.5 + (l.base - v) * 0.15))
  );
}
function trafficTick() {
  for (const l of simLinks) {
    const a = sim.traffic[l.id];
    let v = a[a.length - 1];
    if (!linkLive(l)) v = 0;
    else {
      if (!v) v = l.base;
      v += (Math.random() - 0.5) * l.swing * 0.5 + (l.base - v) * 0.15;
      if (Math.random() < 0.03) v += l.swing * 1.6;
      v = Math.max(l.base * 0.2, v);
    }
    a.push(v);
    a.shift();
  }
}
function spark(id, w = 120, h = 24) {
  const a = sim.traffic[id],
    mx = Math.max(...a),
    mn = Math.min(...a),
    rg = mx - mn || 1;
  return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><polyline points="${a.map((v, i) => `${((i / (a.length - 1)) * w).toFixed(1)},${(mx ? h - 2 - ((v - mn) / rg) * (h - 5) : h - 2).toFixed(1)}`).join(' ')}"/></svg>`;
}
function linkVal(l) {
  if (airGap(l)) return 'AIR-GAP';
  if (!linkLive(l)) return 'IDLE';
  const v = sim.traffic[l.id].at(-1);
  return v.toFixed(l.base < 10 ? 1 : 0) + ' ' + (l.unit || 'Gb/s');
}
const linkRows = () =>
  simLinks
    .map(
      l =>
        `<div class="wf-link${linkLive(l) ? '' : ' idle'}"><span>${esc(l.name)}</span><span class="wf-spark" data-wf-spark="${l.id}">${spark(l.id)}</span><b data-wf-val="${l.id}">${linkVal(l)}</b></div>`
    )
    .join('');
const passRows = () =>
  simPasses
    .map(
      (p, i) =>
        `<div class="wf-pass"><b>${esc(p.sat)}</b><span>${esc(p.site)}</span><small>${esc(p.task)}</small><span class="wf-when" data-wf-pass="${i}">${passWhen(p)}</span></div>`
    )
    .join('');

// ---------- Event log, chatter, alarms ----------
function stamp() {
  return stage() >= 1 && Math.random() < 0.08 ? zAhead(660) : time();
} // now and then an entry is stamped 660 s ahead
function fillIn(s) {
  return s
    .replace('{site}', pickOne(['VANTA-3', 'SITE K-17', 'NORTH RELAY', 'NIGHTGLASS AREA', 'TEST SECTOR 09']))
    .replace('{n}', 2 + Math.floor(Math.random() * 60));
}
function simLog(desk, text, { toast = false, cls = '', at = null } = {}) {
  sim.log.unshift({ at: at || stamp(), desk, text, cls });
  sim.log.length = Math.min(sim.log.length, 80);
  sim.ver++;
  ticker(desk, text);
  if (toast && simLoud() && !locked()) pushAlert(desk, text, true);
}
function routine(at) {
  const all = simEvents.filter(e => (e[2] || 0) <= stage()),
    story = all.filter(e => e[2]);
  const e = pickOne(story.length && Math.random() < 0.35 ? story : all);
  simLog(e[0], fillIn(e[1]), { at });
}
function chatter(at) {
  const pool = simChatter
    .map((c, i) => [c, i])
    .filter(([c, i]) => (c[3] || 0) <= stage() && !sim.used.has(i) && (c[4] !== 'night' || nightShift()));
  if (!pool.length) return;
  const top = Math.max(...pool.map(([c]) => c[3] || 0)),
    pref = pool.filter(([c]) => (c[3] || 0) === top);
  const [c, i] = top > 0 && Math.random() < 0.75 ? pref[0] : pickOne(pool); // story lines play in order
  if (c[3]) sim.used.add(i); // story lines once each; everyday chatter may repeat
  sim.chat.unshift({ at: at || time(), who: c[0], desk: c[1], text: c[2] });
  sim.chat.length = Math.min(sim.chat.length, 40);
  sim.ver++;
  if (!at) {
    if (!windows.get('watch')) sim.unread++;
    ticker(c[0], c[2]);
    if (c[0] === 'op-47-8') glitch(600);
  }
}
function raise(a) {
  sim.alarm = { ...a, since: time(), until: simT() + 180 };
  sim.fired.add(a.id);
  document.body.dataset.alarm = a.level.toLowerCase();
  simLog('ALARM / ' + a.level, a.title, { cls: 'alarm' });
  if (simLoud() && !locked()) pushAlert('ALARM / ' + a.level, a.title + '. ' + a.text);
  else logNote('ALARM / ' + a.level, a.title + '. ' + a.text);
}
function clearAlarm(by) {
  if (!sim.alarm) return;
  simLog('WATCHFLOOR', `Alarm acknowledged by ${by}: ${sim.alarm.title}.`);
  sim.alarm = null;
  delete document.body.dataset.alarm;
  paint();
}
function maybeAlarm() {
  if (sim.alarm) return;
  const pool = simAlarms.filter(a => (a.stage || 0) <= stage()),
    fresh = pool.filter(a => !sim.fired.has(a.id));
  const top = fresh.filter(a => (a.stage || 0) === Math.max(...fresh.map(a => a.stage || 0)));
  raise(pickOne(top.length ? top : pool));
}

// ---------- Readiness ----------
function condition() {
  const s = stage();
  let c = s >= 3 ? 2 : s >= 1 ? 3 : 4;
  if (sim.alarm && sim.alarm.level === 'RED') c--;
  return [c, ['', 'CRITICAL', 'HIGH', 'ELEVATED', 'NORMAL'][c]];
}
const condHtml = () => {
  const [c, w] = condition();
  return `<small>AEGIS CONDITION</small><b class="cond-${c}">${c} / ${w}</b>`;
};
const clockHtml = () =>
  `<small>NETWORK TIME</small><b>${time()}</b>${stage() >= 1 ? `<small class="amber">JANUS HORIZON ${zAhead(660)}</small>` : ''}`;
const alarmHtml = () => {
  const a = sim.alarm;
  if (!a) return `<small>ALARMS</small><b class="green">NONE ACTIVE</b>`;
  return `<small class="${a.level === 'RED' ? 'red' : 'amber'}">ALARM / ${a.level} · ${a.since}</small><b>${esc(a.title)}</b><span class="muted">${esc(a.text)}</span><span class="toolbar"><button data-sim="ack">Acknowledge</button><button data-open="${a.app}">Inspect</button></span>`;
};
const listHtml = (rows, fn) => (rows.length ? rows.map(fn).join('') : '<p class="muted">Nothing yet.</p>');
const chatHtml = () =>
  listHtml(
    sim.chat,
    c =>
      `<div class="wf-msg${c.who === 'op-47-8' ? ' ghost' : ''}"><small>${c.at.slice(0, 5)} · ${esc(c.desk)}</small><b>${esc(c.who)}</b> ${esc(c.text)}</div>`
  );
const logHtml = () =>
  listHtml(
    sim.log,
    e => `<div class="wf-ev ${e.cls}"><small>${esc(e.at)}</small><b>${esc(e.desk)}</b> ${esc(e.text)}</div>`
  );

// ---------- Watchfloor app ----------
function watchApp() {
  sim.unread = 0;
  return `<div class="pad wf">${header('OPERATIONS / LIVE', 'Watchfloor')}
 <div class="wf-top"><div class="wf-card" data-wf="cond">${condHtml()}</div><div class="wf-card" data-wf="clock">${clockHtml()}</div><div class="wf-card wf-alarm" data-wf="alarm">${alarmHtml()}</div></div>
 <h3>Overhead passes</h3><p class="muted small">Satellites crossing over our sites. AOS is when one rises into view, LOS when it sets.</p><div class="wf-passes">${passRows()}</div>
 <h3>Network traffic</h3><p class="muted small">Data flowing between sites on the private network. Watch for a link that should be idle.</p><div class="wf-links">${linkRows()}</div>
 <div class="wf-cols"><div><h3>Staff channel</h3><div class="wf-list" data-wf="chat">${chatHtml()}</div></div><div><h3>Event log</h3><div class="wf-list" data-wf="log">${logHtml()}</div></div></div>
 <p class="muted small">${settings.live === 'off' ? 'Live operations are paused.' : 'This screen updates on its own.'} Change it in Settings → Live operations.</p></div>`;
}
// Live blocks inside Satellite Tasking and Agency Net
const simPassBlock = () => `<h3>Pass schedule (live)</h3><div class="wf-passes">${passRows()}</div>`;
const simLinkBlock = () => `<h3>Live traffic</h3><div class="wf-links">${linkRows()}</div>`;

// ---------- Painting: update what is on screen without re-rendering whole windows ----------
let simPaintedVer = -1;
function paint() {
  const set = (sel, html) =>
    document.querySelectorAll(sel).forEach(el => {
      if (el.innerHTML !== html) el.innerHTML = html;
    });
  set('[data-wf="cond"]', condHtml());
  set('[data-wf="clock"]', clockHtml());
  document.querySelectorAll('[data-wf="alarm"]').forEach(el => {
    const k = sim.alarm ? sim.alarm.id : 'none';
    if (el.dataset.k !== k) {
      el.dataset.k = k;
      el.innerHTML = alarmHtml();
      el.classList.toggle('on', !!sim.alarm);
    }
  });
  simPasses.forEach((p, i) => set(`[data-wf-pass="${i}"]`, passWhen(p)));
  for (const l of simLinks) {
    set(`[data-wf-spark="${l.id}"]`, spark(l.id));
    set(`[data-wf-val="${l.id}"]`, linkVal(l));
  }
  if (sim.ver !== simPaintedVer) {
    simPaintedVer = sim.ver;
    set('[data-wf="chat"]', chatHtml());
    set('[data-wf="log"]', logHtml());
  }
  // desktop widget + phone line
  const n = nextPass(),
    a = sim.alarm,
    [c, w] = condition();
  const line = a
    ? `<span class="${a.level === 'RED' ? 'red' : 'amber'}">▲ ${esc(a.title)}</span>`
    : `◉ ${esc(n.p.sat)} → ${esc(n.p.site)} · ${n.s.on ? 'IN VIEW' : 'AOS ' + mmss(n.s.next)}`;
  set('#simCond', `${c} / ${w}`);
  set('#simNext', line);
  set('#phLive', line);
  set('#simSpark', spark('k12', 200, 22));
  set('#simLatest', sim.log[0] ? `<b>${esc(sim.log[0].desk)}</b> ${esc(sim.log[0].text)}` : '');
  const wb = document.querySelector('#simWidget');
  if (wb) wb.classList.toggle('alarm', !!a);
  const sc = document.querySelector('[data-shortcut="watch"]');
  if (sc) sc.dataset.n = sim.unread || '';
}
function ticker(desk, text) {
  const t = document.getElementById('simTicker');
  if (!t) return;
  t.innerHTML = `<span><b>${esc(desk)}</b> ${esc(text)}</span>`;
}

// ---------- Clock: one tick a second ----------
const after = (lo, hi) => simT() + lo + Math.random() * (hi - lo);
function simTick() {
  if (document.hidden) return;
  if (!simOn()) {
    document.querySelectorAll('#simNext,#phLive').forEach(el => (el.textContent = 'Live operations paused'));
    return;
  }
  const t = simT(),
    s = stage();
  if (s !== sim.stage) {
    if (sim.stage >= 0 && simAlarms.some(a => a.stage && a.stage <= s && !sim.fired.has(a.id)))
      sim.t.alarm = after(50, 90);
    if (sim.stage >= 0) sim.t.chat = after(6, 15);
    sim.stage = s;
  }
  simPasses.forEach((p, i) => {
    const on = passState(p, t).on;
    if (sim.inView[i] !== undefined && on !== sim.inView[i])
      simLog('ORBITAL', on ? `AOS ${p.sat} over ${p.site}. ${p.task}.` : `LOS ${p.sat}. ${p.site} pass complete.`, {
        toast: on && i === 0
      });
    sim.inView[i] = on;
  });
  if ((sim.n = (sim.n || 0) + 1) % 2) trafficTick();
  if (t >= sim.t.event) {
    routine();
    sim.t.event = after(16, 34);
  }
  if (t >= sim.t.chat) {
    chatter();
    sim.t.chat = after(30, 75);
  }
  if (t >= sim.t.alarm) {
    maybeAlarm();
    sim.t.alarm = after(240, 420);
  }
  if (sim.alarm && t >= sim.alarm.until) clearAlarm(pickOne(['M. Voss', 'A. Petrov', 'the watch officer']));
  paint();
}

// ---------- Start ----------
function simStart() {
  // seed a few minutes of history so the watchfloor is never empty
  const back = m => new Date(Date.now() - m * 60000).toISOString().slice(11, 19) + ' Z';
  [11, 8, 5, 2].forEach(m => routine(back(m)));
  [9, 4].forEach(m => chatter(back(m)));
  const now = simT();
  sim.t = { event: now + 8, chat: now + 20, alarm: now + 150 + Math.random() * 90 };
  // desktop widget, ticker, phone line
  const aside = document.querySelector('.widgets');
  if (aside && !document.getElementById('simWidget'))
    aside.insertAdjacentHTML(
      'beforeend',
      `<section class="panel simw" id="simWidget"><h2>WATCHFLOOR <small>CONDITION <span id="simCond"></span></small></h2><button class="simw-body" data-open="watch" title="Open Watchfloor"><span id="simNext"></span><span id="simSpark"></span><span id="simLatest"></span></button></section>`
    );
  const desk = document.getElementById('desktop');
  if (desk && !document.getElementById('simTicker'))
    desk.insertAdjacentHTML('beforeend', '<div id="simTicker" class="sim-ticker" aria-live="off"></div>');
  const head = document.querySelector('.phone-head .ph-date');
  if (head && !document.getElementById('phLive'))
    head.insertAdjacentHTML('afterend', '<button class="ph-live" id="phLive" data-open="watch"></button>');
  ticker(sim.log[0].desk, sim.log[0].text);
  trafficTick();
  paint();
  setInterval(simTick, 1000);
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-sim]');
  if (!b) return;
  if (b.dataset.sim === 'ack') clearAlarm('A-7742-06');
});
window.addEventListener('load', simStart);
