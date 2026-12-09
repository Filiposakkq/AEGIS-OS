// Site Command (app: cmd), tier 4 of the facility controls: the major actions for the whole of K-17.
// Situations arrive (smoke, a threat call, a copied badge, a test, IRON VEIL, Sublevel 4, the clock jump); for each
// you choose one action. Lockdown and the clock cut need today's authenticator from the code card (two-person
// integrity); evacuation never waits. The site tab shows zones, people and the muster point; the clocks tab shows
// where the archive time service takes its time from. Issued at INVESTIGATOR with Outstations qualified, after qualifying (js/quals.js).
// Data: js/data/cmd.js.

Object.assign(
  progress,
  { cmd: { on: false, ok: 0, bad: 0, log: [], lock: false, evac: false, cut: false } },
  {
    ...progress
  }
);
let cmdTasks = [],
  cmdSeq = progress.cmd.seq || 0, // kept in the save so a reload does not reuse numbers
  cmdNext = 0,
  cmdTab = 'site',
  cmdSig = '',
  cmdTrainCut = false; // a clock cut in the simulator or on the check ride is pretend
const CM = () => progress.cmd;
const cmdMode = () => qualMode('cmd');
const cmdIssued = () => cmdMode() === 'live';
const cmdOpen = () => cmdTasks.filter(t => !t.res);
const cmdSit = t => (t.kind === 'lockfire' ? CMD_FIRE_LOCKED : CMD_SIT[t.kind]);
const cmdAct = k => CMD_ACTS.find(a => a[0] === k);
// the clock cut is permanent on the live station; in training it is pretend
const cmdCut = () => (cmdIssued() ? CM().cut : cmdTrainCut);

// ---------- the code card: 5 × 5 two-letter groups, a new card each UTC day ----------
function cmdCard(day = new Date().toISOString().slice(0, 10)) {
  let h = 0;
  for (const c of day) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const next = () => (h = (h * 1103515245 + 12345) >>> 0) % CMD_LETTERS.length,
    seen = new Set(),
    card = [];
  for (let r = 0; r < 5; r++) {
    const row = [];
    while (row.length < 5) {
      const g = CMD_LETTERS[next()] + CMD_LETTERS[next()];
      if (!seen.has(g)) (seen.add(g), row.push(g));
    }
    card.push(row);
  }
  return card;
}
const cmdAuth = ch => cmdCard()[CMD_ROWS.indexOf(ch[0])][+ch[1] - 1];

// ---------- situations ----------
function cmdSpawn(kind) {
  const t = {
    id: 'SC-' + (4100 + (progress.cmd.seq = ++cmdSeq) - 1),
    kind,
    born: Date.now(),
    ch: CMD_ROWS[Math.floor(Math.random() * 5)] + (1 + Math.floor(Math.random() * 5))
  };
  cmdTasks.unshift(t);
  cmdTasks.length = Math.min(cmdTasks.length, 30);
  pushAlert('SITE COMMAND', `${t.id}: ${cmdSit(t).title}.`);
  return t;
}
function cmdPickKind() {
  const open = cmdOpen().map(t => t.kind);
  // a locked-down site gets its fire sooner or later
  if (CM().lock && !open.includes('lockfire') && Math.random() < 0.5) return 'lockfire';
  const mix = Object.entries(CMD_SIT).filter(
    ([k, s]) => !open.includes(k) && stage() >= (s.stage || 0) && !(k === 'slew' && cmdCut())
  );
  if (!mix.length) return null;
  let n = Math.random() * mix.reduce((s, [, v]) => s + v.w, 0);
  for (const [k, v] of mix) if ((n -= v.w) < 0) return k;
  return mix[0][0];
}
function cmdLog(what, ok) {
  CM().log.unshift({ at: zNow(), what, ok });
  CM().log.length = Math.min(CM().log.length, 40);
}
function cmdInfraction(what, ev) {
  deskStrike('cmd');
  progress.infractions.unshift({ at: zNow(), what });
  logAccess('INFRACTION', 'Site Command', { src: 'SECURITY OFFICE', flag: what });
  storyEvent('infraction:' + progress.infractions.length);
  if (ev) storyEvent(ev);
}
// one graded call; in training it goes to the simulator or the check ride instead
function cmdGrade(t, ok, what) {
  t.res = { ok };
  t.auth = null;
  logAccess('SITE COMMAND', `${t.id} ${cmdSit(t).title.toUpperCase()}`, {
    src: 'SITE COMMAND',
    ...(ok ? {} : { flag: 'Wrong call' })
  });
  toast(ok ? `${t.id}: CORRECT` : `${t.id}: WRONG CALL`);
  if (!cmdIssued()) qualScore('cmd', ok, what);
  else {
    CM()[ok ? 'ok' : 'bad']++;
    cmdLog(what, ok);
    checkRank();
  }
  save();
  cmdDraw(true);
}
// pick an action; lockdown and the clock cut stop at the authenticator first
function cmdChoose(t, act) {
  if (cmdAct(act)[3]) {
    t.auth = act;
    return cmdDraw(true);
  }
  cmdDo(t, act);
}
function cmdAuthPick(t, g) {
  if (g !== cmdAuth(t.ch)) {
    logAccess('SITE COMMAND', `AUTHENTICATOR ${t.ch} REJECTED`, { src: 'NIGHT WATCH', flag: 'Wrong authenticator' });
    return cmdGrade(
      t,
      false,
      `${cmdSit(t).title}: wrong authenticator for ${t.ch}. ${nightLead().slice(3)} would not countersign. Read row ${t.ch[0]}, column ${t.ch[1]} of today's card.`
    );
  }
  cmdDo(t, t.auth);
}
function cmdDo(t, act) {
  const s = cmdSit(t),
    name = cmdAct(act)[1];
  let ok = act === s.right,
    note = ok ? '' : ` Right: ${cmdAct(s.right)[1]}. ${s.why}`;
  if (ok && t.kind === 'slew' && !t.paper) {
    ok = false;
    note = ' The clock log was not printed first: the second clock is gone.';
    if (cmdIssued()) storyEvent('cmd:nopaper');
  }
  // what the action does to the site
  const c = CM();
  if (act === 'evac') Object.assign(c, { evac: true, lock: false });
  if (act === 'lock') c.lock = true;
  if (act === 'cut') {
    if (!cmdIssued()) cmdTrainCut = true;
    else if (!c.cut) {
      c.cut = true;
      storyEvent('cmd:cut');
    }
  }
  logAccess('SITE COMMAND', name.toUpperCase(), { src: 'SITE COMMAND' });
  cmdGrade(t, ok, `${s.title}: ${name}.${note}`);
}
function cmdPaper(t) {
  t.paper = true;
  logAccess('PRINT', 'Archive clock log, carbon to the Night Watch', { src: 'K17-WS-0614' });
  toast('CLOCK LOG PRINTED · THE CARBON GOES TO PETROV');
  cmdDraw(true);
}
function cmdAllClear() {
  Object.assign(CM(), { lock: false, evac: false });
  logAccess('SITE COMMAND', 'ALL CLEAR', { src: 'SITE COMMAND' });
  toast('ALL CLEAR · THE SITE IS BACK TO NORMAL');
  save();
}

// ---------- the clock ----------
function cmdTick(t = Date.now()) {
  if (!CM().on || !qualRuns('cmd') || isLocked()) return;
  for (const k of cmdOpen())
    if (t - k.born > CMD_MISS_MS) {
      cmdGrade(k, false, `${cmdSit(k).title}: left for three minutes.`);
      if (k.kind === 'lockfire' && cmdIssued())
        cmdInfraction('Held a lockdown with smoke in the building', 'cmd:lockfire');
    }
  if (t > cmdNext && cmdOpen().length < 3) {
    const k = cmdNext && cmdPickKind();
    if (k) cmdSpawn(k);
    cmdNext = t + (cmdMode() === 'sim' ? rnd(12, 18) : rnd(60, 120)) * 1000;
  }
  cmdDraw();
}

// ---------- drawing ----------
function cmdSiteSvg() {
  const c = CM(),
    total = CMD_ZONES.reduce((s, z) => s + z[6], 0);
  const zone = ([id, n, x, y, w, h, p]) =>
    `<g class="cz${c.lock ? ' locked' : ''}${c.evac ? ' empty' : ''}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1"/><text class="lb" x="${x + 2}" y="${y + 5}">${n}</text><text class="lb dim" x="${x + 2}" y="${y + h - 2.5}">${c.evac ? 0 : p} on shift</text>${c.lock ? `<text class="lk" x="${x + w - 3}" y="${y + 5}" text-anchor="end">LOCKED</text>` : ''}${c.evac && p ? `<path class="ev" d="M${x + w / 2} ${y + h} V82 H80"/>` : ''}</g>`;
  return `<div class="zp-wrap"><svg class="cm-site" ${zpAttrs('cmd', 0, 0, 160, 92)} aria-label="K-17 site">
 <rect class="fence" x="2" y="4" width="156" height="66"/><text class="lb dim" x="4" y="9">K-17 · ground floor and Sublevel 4</text>
 ${CMD_ZONES.map(zone).join('')}
 <path class="esc" d="M8 60 V66 M58 60 V66 M150 34 V40"/><text class="lb ok" x="10" y="66">escape routes · never locked</text>
 <rect class="must${c.evac ? ' on' : ''}" x="60" y="76" width="40" height="12" rx="1"/><text class="lb" x="62" y="81">MUSTER · car park</text><text class="lb ${c.evac ? 'ok' : 'dim'}" x="62" y="86">${c.evac ? `${total} of ${total} accounted for` : 'empty'}</text>
 </svg>${zpCtl('cmd')}</div>`;
}
function cmdClockSvg() {
  const cut = cmdCut();
  return `<svg class="cm-clk" viewBox="0 0 160 70" role="img" aria-label="Where the clocks take their time from">
 <rect class="nd" x="4" y="6" width="38" height="14" rx="1"/><text class="lb" x="6" y="12">Site master</text><text class="lb dim" x="6" y="17">SR-11 optical clock</text>
 <rect class="nd${cut ? '' : ' bad'}" x="4" y="44" width="38" height="16" rx="1"/><text class="lb" x="6" y="50">Room 4-11</text><text class="lb ${cut ? 'dim' : 'red'}" x="6" y="55">JANUS · LC-11</text>
 <rect class="nd" x="62" y="25" width="38" height="16" rx="1"/><text class="lb" x="64" y="31">Archive time</text><text class="lb dim" x="64" y="36">service</text>
 <path class="tl${cut ? ' on' : ' idle'}" d="M42 13 H52 V30 H62"/><text class="lb ${cut ? 'ok' : 'dim'}" x="44" y="10">${cut ? 'in use' : 'standby'}</text>
 <path class="tl${cut ? ' off' : ' red on'}" d="M42 52 H52 V36 H62"/>${cut ? '<text class="x" x="47" y="49">✂</text>' : '<text class="lb red" x="44" y="65">+660 s</text>'}
 ${['Watchfloor', 'Hall C', 'VANTA-3', 'North Relay'].map((n, i) => `<path class="tl on" d="M100 33 H112 V${8 + i * 16} H118"/><rect class="nd" x="118" y="${3 + i * 16}" width="38" height="10" rx="1"/><text class="lb" x="120" y="${9.6 + i * 16}">${n}</text>`).join('')}
 </svg><p class="muted small">${cut ? 'JANUS is cut off. The archive time service runs from the site master clock, and the clocks agree.' : 'Every black-network clock sets itself from the archive time service, and the archive time service takes its time from room 4-11. Cutting JANUS off switches it to the site master clock, SR-11.'}</p>`;
}
function cmdCardHtml() {
  const card = cmdCard();
  return `<div class="st-pane"><h3>Today’s code card</h3><p class="muted small">A lockdown or a clock cut asks for the authenticator at a grid square, like C4: row C, column 4. The night watch supervisor holds the same card and countersigns only if the letters match. A new card comes into force at 00:00Z.</p><table class="st-table cm-card"><tr><th></th>${[1, 2, 3, 4, 5].map(n => `<th>${n}</th>`).join('')}</tr>${card.map((r, i) => `<tr><th>${CMD_ROWS[i]}</th>${r.map(g => `<td>${g}</td>`).join('')}</tr>`).join('')}</table></div>`;
}
function cmdTaskHtml(t) {
  const s = cmdSit(t),
    age = Math.round((Date.now() - t.born) / 60000);
  let acts;
  if (t.auth) {
    const right = cmdAuth(t.ch),
      flat = cmdCard()
        .flat()
        .filter(g => g !== right),
      opts = [right, ...flat.sort(() => Math.random() - 0.5).slice(0, 3)].sort();
    acts = `<p><b>Authenticate ${t.ch}.</b> ${esc(cmdAct(t.auth)[1])} needs a second person. Read the group at row ${t.ch[0]}, column ${t.ch[1]} of today’s code card (Code card tab).</p><div class="st-acts">${opts.map(g => `<button class="mono" data-cauth="${t.id}:${g}">${g}</button>`).join('')}<button data-cback="${t.id}">Back</button></div>`;
  } else
    acts = `${t.kind === 'slew' ? `<div class="st-acts"><button data-cpaper="${t.id}" ${t.paper ? 'disabled' : ''}>${t.paper ? 'Clock log printed ✓' : '🖨 Print the clock log'}</button></div>` : ''}<div class="st-acts cm-acts">${CMD_ACTS.map(([k, n, why, auth]) => `<button data-cact="${t.id}:${k}" title="${esc(why)}">${n}${auth ? ' 🔑' : ''}</button>`).join('')}</div>`;
  return `<div class="st-alarm os-task"><div class="label">${t.id} · ${age} min</div><b>${esc(s.title)}</b><p>${esc(s.text)}</p>${acts}</div>`;
}
function cmdLogHtml() {
  const L = CM().log;
  return `<div class="st-pane"><h3>Station log</h3><div class="rd-log">${L.length ? L.map(e => `<div class="${e.ok ? 'ok' : 'bad'}"><small>${esc(e.at)}</small> ${esc(e.what)} ${e.ok ? '✓' : '✗'}</div>`).join('') : '<p class="muted small">Nothing logged.</p>'}</div></div>`;
}
function cmdApp() {
  const m = cmdMode();
  if (m === 'rank')
    return `<div class="pad rd-closed">${header('SITE COMMAND', 'Site Command')}${qualClosed('cmd')}</div>`;
  if (m === 'gate') return qualGate('cmd');
  const c = CM(),
    n = cmdOpen().length,
    tabs = [
      ['site', `Site${n ? ' (' + n + ')' : ''}`],
      ['clocks', 'Clocks'],
      ['card', 'Code card'],
      ['log', 'Log']
    ];
  const state = c.evac ? 'EVACUATED' : c.lock ? 'LOCKED DOWN' : 'NORMAL';
  const side = `<aside class="st-pane"><h3>Situations</h3>${n ? cmdOpen().map(cmdTaskHtml).join('') : '<p class="muted small">Nothing waiting.</p>'}${c.lock || c.evac ? `<div class="st-acts"><button data-cclear>All clear: ${c.evac ? 'back inside' : 'lift the lockdown'}</button></div>` : ''}<h3>Rules</h3><ul class="st-notes"><li>People first. A fire always lifts a lockdown.</li><li>Lockdown and the clock cut need the authenticator (🔑).</li><li>Print the clock log before you cut the clocks.</li></ul></aside>`;
  const body =
    cmdTab === 'log'
      ? cmdLogHtml()
      : cmdTab === 'card'
        ? cmdCardHtml()
        : `<div class="sp-split"><div class="sp-left">${cmdTab === 'clocks' ? cmdClockSvg() : cmdSiteSvg()}</div>${side}</div>`;
  return `<div class="radar cmdst">${qualBanner('cmd')}<div class="rd-top"><div><small>SITE COMMAND / K-17 · ${state}</small><b>${m === 'sim' ? 'SIMULATOR' : c.on ? 'ON STATION' : 'OFF STATION'}</b></div>${m === 'live' ? `<span class="rd-score">${c.ok} right · ${c.bad} wrong</span><button data-cdesk>${c.on ? 'Hand back the station' : 'Take the station'}</button>` : ''}</div>
 <div class="toolbar apptabs">${tabs.map(([k, nm]) => `<button data-ctab="${k}" class="${cmdTab === k ? 'on' : ''}">${nm}</button>`).join('')}</div>${body}</div>`;
}
function cmdDraw(force) {
  const sig = [
    cmdMode(),
    cmdTasks.map(t => t.id + (t.res ? 1 : 0) + (t.auth || '') + (t.paper ? 'p' : '')).join(),
    JSON.stringify(CM())
  ].join('|');
  if (!force && sig === cmdSig) return;
  cmdSig = sig;
  if (windows.get('cmd')) refreshApp('cmd');
}
document.addEventListener('click', e => {
  const b = e.target.closest(
    '[data-ctab],[data-cdesk],[data-cact],[data-cauth],[data-cback],[data-cpaper],[data-cclear]'
  );
  if (!b || !b.closest('[data-id="cmd"]')) return; // the window: in the console layout the tabs sit in its side nav
  const d = b.dataset,
    task = id => cmdOpen().find(x => x.id === id);
  if (d.ctab) cmdTab = d.ctab;
  else if ('cdesk' in d) {
    CM().on = !CM().on;
    if (CM().on) cmdStart();
    save();
  } else if ('cclear' in d) cmdAllClear();
  else if (d.cact) {
    const [id, act] = d.cact.split(':'),
      t = task(id);
    if (t) return cmdChoose(t, act);
  } else if (d.cauth) {
    const [id, g] = d.cauth.split(':'),
      t = task(id);
    if (t) return cmdAuthPick(t, g);
  } else if (d.cback) {
    const t = task(d.cback);
    if (t) t.auth = null;
  } else if (d.cpaper) {
    const t = task(d.cpaper);
    if (t) return cmdPaper(t);
  }
  cmdDraw(true);
});
function cmdStart() {
  if (!cmdOpen().length) cmdSpawn('drill');
  cmdNext = Date.now() + (cmdMode() === 'sim' ? 12000 : 40000);
}
window.addEventListener('load', () => {
  // once qualified, opening the app takes the desk
  const oa = openApp;
  openApp = function (id) {
    const r = oa(id);
    if (id === 'cmd' && qualRuns('cmd') && !CM().on) {
      CM().on = true;
      cmdStart();
      save();
      cmdDraw(true);
    }
    return r;
  };
  if (CM().on && qualRuns('cmd')) cmdStart();
  setInterval(cmdTick, 1000);
});
