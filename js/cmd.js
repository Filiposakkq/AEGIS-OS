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
  cmdTrainCut = false, // a clock cut in the simulator or on the check ride is pretend
  cmdDrill = null, // a guided drill running: { id, i (step), t (the situation it grades), end, keep (the shift's state) }
  cmdReport = null; // the end-of-shift report, shown after a hand-back
const CM = () => progress.cmd;
const cmdMode = () => qualMode('cmd');
const cmdIssued = () => cmdMode() === 'live' && !cmdDrill; // nothing in a drill counts
const cmdFeat = k => cmdIssued() && ((CM().feats ||= {})[k] = true);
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
  if (kind === 'threat') Object.assign(t, { dev: pick(CMD_EXITS)[0], call: { asked: [], over: false } });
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
  if (cmdIssued() && CMD_REP_ACTS.includes(t.act)) cmdRepDue(t);
  logAccess('SITE COMMAND', `${t.id} ${cmdSit(t).title.toUpperCase()}`, {
    src: 'SITE COMMAND',
    ...(ok ? {} : { flag: 'Wrong call' })
  });
  toast(ok ? `${t.id}: CORRECT` : `${t.id}: WRONG CALL`);
  if (!cmdIssued()) cmdDrill || qualScore('cmd', ok, what);
  else {
    (CM().w ||= { at: Date.now(), calls: [] }).calls.push({ k: t.kind, ok });
    CM()[ok ? 'ok' : 'bad']++;
    cmdLog(what, ok);
    checkRank();
  }
  save();
  cmdDraw(true);
}
// pick an action; lockdown and the clock cut stop at the authenticator first
function cmdChoose(t, act) {
  if (act === 'evac' && cmdSit(t).right === 'evac') {
    t.ev = { phase: 'exits', exits: [] };
    return cmdDraw(true);
  }
  if (cmdAct(act)[3]) {
    Object.assign(t, { auth: act, who: null, away: pick(['lead', 'quill']), awayAt: pick(CMD_AWAY) });
    return cmdDraw(true);
  }
  cmdDo(t, act);
}
const cmdWhoName = k => (k === 'lead' ? nightLead() : k === 'self' ? 'You' : holder(k));
// the two-person rule: the second person holds a code card, is at hand, and is not you
function cmdWho(t, k) {
  const r = CMD_SECOND.find(x => x[0] === k);
  if (!r[2] || k === t.away) {
    logAccess('SITE COMMAND', `${cmdAct(t.auth)[1].toUpperCase()}: COUNTERSIGN REFUSED`, {
      src: 'NIGHT WATCH',
      flag: 'Two-person rule'
    });
    return cmdGrade(
      t,
      false,
      `${cmdSit(t).title}: ${k === 'self' ? 'you signed both lines yourself. Two people means two people.' : k === t.away ? `${cmdWhoName(k)} was ${t.awayAt}; a countersign is given in person.` : `${cmdWhoName(k)} holds no code card and cannot countersign.`} The countersign comes from a card holder who is here: the night watch supervisor or the security officer.`
    );
  }
  t.who = k;
  cmdDraw(true);
}
function cmdAuthPick(t, g) {
  if (g !== cmdAuth(t.ch)) {
    logAccess('SITE COMMAND', `AUTHENTICATOR ${t.ch} REJECTED`, { src: 'NIGHT WATCH', flag: 'Wrong authenticator' });
    return cmdGrade(
      t,
      false,
      `${cmdSit(t).title}: wrong authenticator for ${t.ch}. ${cmdWhoName(t.who || 'lead').replace(/^\w\. /, '')} would not countersign. Read row ${t.ch[0]}, column ${t.ch[1]} of today's card.`
    );
  }
  cmdDo(t, t.auth);
}
function cmdDo(t, act) {
  const s = cmdSit(t),
    name = cmdAct(act)[1];
  t.act = act;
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
// ---------- the live evacuation and the threat call ----------
const cmdExit = id => CMD_EXITS.find(e => e[0] === id);
const cmdBlocked = t => (t.kind === 'threat' ? t.dev : CMD_EVAC[t.kind][0]);
// the danger at a door is known for smoke; for a device only if you asked the caller where
const cmdKnown = t => (t.kind !== 'threat' || t.call.asked.includes('where') ? cmdBlocked(t) : null);
function cmdAsk(t, q) {
  const c = t.call;
  if (c.over || c.asked.includes(q)) return;
  c.asked.push(q);
  if (q === 'joke' || c.asked.length >= CMD_CALL.max) c.over = true;
  cmdDraw(true);
}
function cmdExitPick(t, id) {
  const x = t.ev.exits;
  x.includes(id) ? x.splice(x.indexOf(id), 1) : x.push(id);
  cmdDraw(true);
}
// sound the alarm: the escape doors chosen are released and the building empties
function cmdGo(t) {
  if (!t.ev.exits.length) return;
  Object.assign(t.ev, { phase: 'go', at: Date.now() });
  if (t.call) t.call.over = true;
  Object.assign(CM(), { evac: true, lock: false, exits: t.ev.exits.slice() });
  if (cmdIssued()) incEvac(t); // linked: Site Control (js/incident.js)
  logAccess('SITE COMMAND', 'EVACUATE', { src: 'SITE COMMAND' });
  toast('ALARM SOUNDED · EVERYONE TO THE MUSTER POINT');
  save();
  cmdDraw(true);
}
// someone is missing at the muster point: the last call of the evacuation
function cmdMiss(t, k) {
  t.act = 'evac';
  const s = cmdSit(t),
    b = cmdBlocked(t),
    m = CMD_MISS_ACTS.find(a => a[0] === k),
    notes = [];
  if (t.ev.exits.includes(b))
    notes.push(
      `People were sent through the ${cmdExit(b)[1]}: ${t.kind === 'threat' ? 'that is where the caller said the device is.' : CMD_EVAC[t.kind][1]}`
    );
  const miss = t.call && CMD_CALL.need.filter(q => !t.call.asked.includes(q));
  if (miss?.length)
    notes.push(
      `On the call you never asked ${miss.map(q => CMD_CALL.q.find(x => x[0] === q)[1].toLowerCase()).join(' or ')} Keep the caller talking: where, then when.`
    );
  if (!m[2])
    notes.push(
      k === 'warden'
        ? 'Never send anyone back in. The fire service searches, with the name and where the person was last seen.'
        : 'Waiting loses minutes. Tell the fire service at once.'
    );
  if (!notes.length) {
    cmdFeat('evac');
    if (t.call && ['where', 'when', 'what'].every(q => t.call.asked.includes(q))) cmdFeat('call');
  }
  cmdGrade(
    t,
    !notes.length,
    `${s.title}: evacuated by ${t.ev.exits.map(e => cmdExit(e)[1]).join(', ')}.${notes.length ? ' ' + notes.join(' ') : ''}`
  );
}
// ---------- the incident write-up ----------
function cmdRepDue(t) {
  const now = new Date(),
    tm = d => d.toISOString().slice(11, 16) + 'Z',
    others = Object.entries(CMD_SIT)
      .filter(([k, s]) => s.title !== cmdSit(t).title && k !== 'drill')
      .sort(() => Math.random() - 0.5)
      .slice(0, 2)
      .map(([, s]) => s.title);
  const reps = (CM().reps ||= []);
  reps.unshift({
    id: t.id,
    what: cmdSit(t).title,
    did: cmdAct(t.act)[1],
    who: t.who ? cmdWhoName(t.who) : CMD_REP_NOBODY,
    at: tm(now),
    // the second clock: the archive time service runs 660 s ahead until JANUS is cut off
    opts: {
      what: [cmdSit(t).title, ...others].sort(),
      at: [tm(now), tm(new Date(+now + 660000))]
    }
  });
  if (reps.length > CMD_REP_MAX) {
    const late = reps.pop();
    cmdLog(`Incident report ${late.id}: never written.`, false);
  }
}
const cmdRepFields = r => [
  ['what', 'What happened', r.opts.what],
  ['did', 'What you did', CMD_REP_ACTS.map(a => cmdAct(a)[1])],
  ['who', 'Countersigned by', [nightLead(), holder('quill'), holder('timea'), CMD_REP_NOBODY]],
  ['at', 'Time (site master clock)', r.opts.at]
];
// file a write-up: every line is checked against what happened
function cmdFile(id, vals) {
  const reps = CM().reps || [],
    r = reps.find(x => x.id === id);
  if (!r) return;
  if (Object.values(vals).some(v => !v)) return toast('FILL IN EVERY LINE OF THE REPORT');
  const wrong = cmdRepFields(r)
    .filter(([k]) => vals[k] !== r[k])
    .map(([k, n]) => `${n.replace(/ \(.*/, '').toLowerCase()}: it was ${r[k]}`);
  reps.splice(reps.indexOf(r), 1);
  if (cmdIssued()) {
    const w = (CM().w ||= { at: Date.now(), calls: [] });
    w.calls.push({ k: 'rep', ok: !wrong.length });
    if (w.calls.filter(x => x.k === 'rep' && x.ok).length >= 3) cmdFeat('paper');
  }
  logAccess('SITE COMMAND', `INCIDENT REPORT ${id} FILED`, { src: 'SITE COMMAND' });
  cmdLog(
    `Incident report ${id}: ${wrong.length ? 'wrong on ' + wrong.join('; ') + '.' : 'filed, every line right.'}${wrong.some(w => /^time/.test(w)) ? ' Times come from the site master clock, not the archive time service.' : ''}`,
    !wrong.length
  );
  toast(wrong.length ? `REPORT ${id}: ${wrong.length} WRONG` : `REPORT ${id}: FILED`);
  save();
  cmdDraw(true);
}
function cmdPaper(t) {
  t.paper = true;
  logAccess('PRINT', 'Archive clock log, carbon to the Night Watch', { src: 'K17-WS-0614' });
  toast('CLOCK LOG PRINTED · THE CARBON GOES TO PETROV');
  cmdDraw(true);
}
function cmdAllClear() {
  Object.assign(CM(), { lock: false, evac: false, exits: null });
  logAccess('SITE COMMAND', 'ALL CLEAR', { src: 'SITE COMMAND' });
  toast('ALL CLEAR · THE SITE IS BACK TO NORMAL');
  save();
}

// ---------- the clock ----------
function cmdTick(t = Date.now()) {
  if (!CM().on || !qualRuns('cmd') || isLocked()) return;
  for (const k of cmdOpen())
    if (k.ev?.phase === 'go' && t - k.ev.at >= CMD_EVAC_GO_MS)
      Object.assign(k.ev, { phase: 'count', miss: pick(CMD_MISSING) });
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
// a point a fraction f along a polyline of [x, y] points
function cmdAlong(pts, f) {
  const seg = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1]));
  let d = f * seg.reduce((a, b) => a + b, 0);
  for (let i = 0; i < seg.length; i++) {
    if (d <= seg[i]) return pts[i].map((v, j) => v + ((pts[i + 1][j] - v) * d) / seg[i]);
    d -= seg[i];
  }
  return pts[pts.length - 1];
}
function cmdSiteSvg() {
  const c = CM(),
    total = CMD_ZONES.reduce((s, z) => s + z[6], 0),
    et = cmdOpen().find(t => t.ev),
    ev = et?.ev,
    exits = ev?.phase === 'exits' ? ev.exits : c.evac && c.exits,
    f = ev?.phase === 'go' ? Math.min(1, (Date.now() - ev.at) / CMD_EVAC_GO_MS) : 1,
    bad = et && cmdKnown(et);
  // each zone leaves by the nearest open escape door, then goes to the muster point
  const route = (x, y, w, h) => {
    const a = [x + w / 2, y + h / 2],
      e = exits
        .map(cmdExit)
        .sort((p, q) => Math.hypot(p[2] - a[0], p[3] - a[1]) - Math.hypot(q[2] - a[0], q[3] - a[1]))[0];
    return [a, [e[2], e[3]], CMD_MUSTER];
  };
  const zone = ([id, n, x, y, w, h, p]) => {
    const r = c.evac && p && exits?.length && route(x, y, w, h);
    return `<g class="cz${c.lock ? ' locked' : ''}${c.evac ? ' empty' : ''}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1"/><text class="lb" x="${x + 2}" y="${y + 5}">${n}</text><text class="lb dim" x="${x + 2}" y="${y + h - 2.5}">${c.evac && f >= 1 ? 0 : p} on shift</text>${c.lock ? `<text class="lk" x="${x + w - 3}" y="${y + 5}" text-anchor="end">LOCKED</text>` : ''}${r ? `<path class="ev" d="M${r.map(q => q.join(' ')).join(' L')}"/>${f < 1 ? `<circle class="pp" cx="${cmdAlong(r, f)[0]}" cy="${cmdAlong(r, f)[1]}" r="1.4"/>` : ''}` : c.evac && p ? `<path class="ev" d="M${x + w / 2} ${y + h} V82 H80"/>` : ''}</g>`;
  };
  const doors = ev
    ? CMD_EXITS.map(
        ([id, , x, y]) =>
          `<text class="ex${exits.includes(id) ? ' on' : ''}${bad === id ? ' bad' : ''}" x="${x + (id === 'E' ? -3 : 3)}" y="${y + 1}" text-anchor="${id === 'E' ? 'end' : 'start'}">${id}${bad === id ? ' ✕' : ''}</text>`
      ).join('')
    : '';
  const must =
    ev?.phase === 'count'
      ? `<text class="lb red" x="62" y="86">${total - 1} of ${total} · 1 missing</text>`
      : `<text class="lb ${c.evac ? 'ok' : 'dim'}" x="62" y="86">${c.evac ? `${f < 1 ? Math.floor(f * total) : total} of ${total} accounted for` : 'empty'}</text>`;
  return `<div class="zp-wrap"><svg class="cm-site" ${zpAttrs('cmd', 0, 0, 160, 92)} aria-label="K-17 site">
 <rect class="fence" x="2" y="4" width="156" height="66"/><text class="lb dim" x="4" y="9">K-17 · ground floor and Sublevel 4</text>
 ${CMD_ZONES.map(zone).join('')}
 <path class="esc" d="M8 60 V66 M58 60 V66 M150 34 V40"/><text class="lb ok" x="10" y="69">escape routes · never locked</text>${doors}
 <rect class="must${c.evac ? ' on' : ''}" x="60" y="76" width="40" height="12" rx="1"/><text class="lb" x="62" y="81">MUSTER · car park</text>${must}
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
  if (t.auth && !t.who) {
    const here = k => (k === t.away ? t.awayAt : k === 'self' ? 'at this desk' : 'on the watchfloor');
    acts = `<p><b>Two-person rule.</b> ${esc(cmdAct(t.auth)[1])} needs a second person to countersign. Who signs the second line?</p><div class="st-acts cm-ev">${CMD_SECOND.map(([k, role, card]) => `<button data-cwho="${t.id}:${k}"><b>${esc(k === 'self' ? 'You' : cmdWhoName(k))}</b> · ${esc(role)}<br><small>${esc(here(k))}${k === 'self' ? '' : card ? ' · holds a code card' : ' · no code card'}</small></button>`).join('')}<button data-cback="${t.id}">Back</button></div>`;
  } else if (t.auth) {
    const right = cmdAuth(t.ch),
      flat = cmdCard()
        .flat()
        .filter(g => g !== right),
      opts = [right, ...flat.sort(() => Math.random() - 0.5).slice(0, 3)].sort();
    acts = `<p><b>Authenticate ${t.ch}.</b> ${esc(cmdWhoName(t.who))} countersigns ${esc(cmdAct(t.auth)[1].toLowerCase())} if the letters match. Read the group at row ${t.ch[0]}, column ${t.ch[1]} of today’s code card (Code card tab).</p><div class="st-acts">${opts.map(g => `<button class="mono" data-cauth="${t.id}:${g}">${g}</button>`).join('')}<button data-cback="${t.id}">Back</button></div>`;
  } else if (t.ev) acts = cmdEvacHtml(t);
  else
    acts = `${t.kind === 'threat' ? cmdCallHtml(t) : ''}${t.kind === 'slew' ? `<div class="st-acts"><button data-cpaper="${t.id}" ${t.paper ? 'disabled' : ''}>${t.paper ? 'Clock log printed ✓' : '🖨 Print the clock log'}</button></div>` : ''}<div class="st-acts cm-acts">${CMD_ACTS.map(([k, n, why, auth]) => `<button data-cact="${t.id}:${k}" title="${esc(why)}">${n}${auth ? ' 🔑' : ''}</button>`).join('')}</div>`;
  const seen = incChaseSeen(t);
  return `<div class="st-alarm os-task"><div class="label">${t.id} · ${age} min</div><b>${esc(s.title)}</b><p>${esc(s.text)}</p>${seen ? `<p class="small"><b>${esc(seen)}</b></p>` : ''}${acts}</div>`;
}
function cmdCallHtml(t) {
  const c = t.call,
    said = c.asked
      .map(
        q =>
          `<p class="small"><b>You:</b> ${esc(CMD_CALL.q.find(x => x[0] === q)[1])}<br><b>Caller:</b> ${esc(q === 'where' ? CMD_CALL.places[t.dev] : CMD_CALL.a[q])}</p>`
      )
      .join('');
  return `<div class="cm-call"><div class="label">THE CALL · ${c.over ? 'the caller has hung up' : `${CMD_CALL.max - c.asked.length} more questions before they hang up`}</div>${said}${
    c.over
      ? ''
      : `<div class="st-acts">${CMD_CALL.q
          .filter(q => !c.asked.includes(q[0]))
          .map(([k, n]) => `<button data-cq="${t.id}:${k}">${esc(n)}</button>`)
          .join('')}</div>`
  }</div>`;
}
function cmdEvacHtml(t) {
  const ev = t.ev,
    b = cmdKnown(t);
  if (ev.phase === 'go') return '<p><b>Alarm sounding.</b> People are leaving by the doors you opened.</p>';
  if (ev.phase === 'count') {
    const [who, z] = ev.miss,
      sl = incSiteLeg(),
      seen = !sl
        ? `last seen in ${esc(CMD_ZONES.find(x => x[0] === z)[1])}`
        : sl.ans === undefined
          ? 'Site Control is checking the badge log for where they were last'
          : `Site Control: last badge read in ${esc(sl.ans)}`;
    return `<p><b>Muster count: one missing.</b> ${esc(holder(who))}, ${seen}. The fire service is at the gate.</p><div class="st-acts cm-ev">${CMD_MISS_ACTS.map(([k, n]) => `<button data-cmiss="${t.id}:${k}">${esc(n)}</button>`).join('')}</div>`;
  }
  const why =
    t.kind === 'threat'
      ? b
        ? `The caller said: “${CMD_CALL.places[b]}”`
        : 'You do not know where the device is.'
      : CMD_EVAC[t.kind][1];
  return `<p><b>Evacuation: open the escape doors.</b> ${esc(why)} Send people out by the doors that are safe, then sound the alarm.</p><div class="st-acts cm-ev">${CMD_EXITS.map(([id, n]) => `<button data-cexit="${t.id}:${id}" class="${ev.exits.includes(id) ? 'on' : ''}">${ev.exits.includes(id) ? '✓ ' : ''}${esc(n)}</button>`).join('')}</div><div class="st-acts"><button data-cgo="${t.id}" ${ev.exits.length ? '' : 'disabled'}>🔔 Sound the alarm</button><button data-cback="${t.id}">Back</button></div>`;
}
function cmdRepHtml(r) {
  return `<div class="st-alarm os-task cm-rep" data-rep="${r.id}"><div class="label">INCIDENT REPORT · ${r.id}</div>${cmdRepFields(
    r
  )
    .map(
      ([k, n, o]) =>
        `<label class="cm-line">${esc(n)} <select data-k="${k}"><option value="">choose…</option>${o.map(v => `<option ${r.v?.[k] === v ? 'selected' : ''}>${esc(v)}</option>`).join('')}</select></label>`
    )
    .join('')}<div class="st-acts"><button data-cfile="${r.id}">File the report</button></div></div>`;
}
function cmdLogHtml() {
  const L = CM().log,
    R = CM().reps || [];
  return `<div class="st-pane">${R.length ? `<h3>Write-ups due</h3><p class="muted small">Every evacuation, lockdown and clock cut gets a write-up. Each line is checked against what happened. Times come from the site master clock: the time shown in the station log.</p>${R.map(cmdRepHtml).join('')}` : ''}<h3>Station log</h3><div class="rd-log">${L.length ? L.map(e => `<div class="${e.ok ? 'ok' : 'bad'}"><small>${esc(e.at)}</small> ${esc(e.what)} ${e.ok ? '✓' : '✗'}</div>`).join('') : '<p class="muted small">Nothing logged.</p>'}</div></div>`;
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
      ['log', `Log${c.reps?.length ? ' (' + c.reps.length + ')' : ''}`],
      ...(m === 'ride' ? [] : [['drill', 'Drills']])
    ];
  const state = c.evac ? 'EVACUATED' : c.lock ? 'LOCKED DOWN' : 'NORMAL';
  const side = `<aside class="st-pane"><h3>Situations</h3>${n ? cmdOpen().map(cmdTaskHtml).join('') : '<p class="muted small">Nothing waiting.</p>'}${c.lock || c.evac ? `<div class="st-acts"><button data-cclear>All clear: ${c.evac ? 'back inside' : 'lift the lockdown'}</button></div>` : ''}<h3>Rules</h3><ul class="st-notes"><li>People first. A fire always lifts a lockdown.</li><li>Lockdown and the clock cut need the authenticator (🔑).</li><li>Print the clock log before you cut the clocks.</li><li>Write up every evacuation, lockdown and clock cut (Log tab).</li></ul></aside>`;
  const body = cmdReport
    ? stReportHtml(cmdReport, {
        where: 'SITE COMMAND · K-17',
        say: CMD_SAY,
        who: `${nightLead()}, Night Watch Supervisor`,
        tips: CMD_TIPS,
        nums: n =>
          `<span><b>${n('fire') + n('lockfire') + n('threat')}</b> evacuations · <b>${n('rep')}</b> write-ups</span>`,
        p: 'c'
      })
    : cmdTab === 'drill'
      ? stDrillsHtml(CMD_DRILLS, CM().drills, 'c', 'site')
      : cmdTab === 'log'
        ? cmdLogHtml()
        : cmdTab === 'card'
          ? cmdCardHtml()
          : `<div class="sp-split"><div class="sp-left">${cmdTab === 'clocks' ? cmdClockSvg() : cmdSiteSvg()}</div>${side}</div>`;
  return `<div class="radar cmdst">${qualBanner('cmd')}${incStrip()}<div class="rd-top"><div><small>SITE COMMAND / K-17 · ${state}</small><b>${cmdDrill ? 'DRILL' : m === 'sim' ? 'SIMULATOR' : c.on ? 'ON STATION' : 'OFF STATION'}</b></div>${m === 'live' && !cmdDrill ? `<span class="rd-score">${c.ok} right · ${c.bad} wrong</span><button data-cdesk>${c.on ? 'Hand back the station' : 'Take the station'}</button>` : ''}</div>
 <div class="toolbar apptabs">${tabs.map(([k, nm]) => `<button data-ctab="${k}" class="${cmdTab === k ? 'on' : ''}">${nm}</button>`).join('')}</div>${stCoachHtml(cmdDrill, CMD_DRILLS, cmdDrillBad, 'c')}${body}</div>`;
}
function cmdDraw(force) {
  const sig = [
    cmdMode(),
    cmdTasks
      .map(
        t =>
          t.id +
          (t.res ? 1 : 0) +
          (t.auth || '') +
          (t.paper ? 'p' : '') +
          JSON.stringify([t.call, t.ev, t.who, t.away]) +
          (t.ev?.phase === 'go' ? Math.floor((Date.now() - t.ev.at) / 1000) : '')
      )
      .join(),
    JSON.stringify(CM()),
    siteIntr && siteIntr.room + siteIntr.inside,
    cmdDrill && cmdDrill.i + (cmdDrill.end ? 'e' : '') + (cmdDrill.t?.res ? 'r' : ''),
    !!cmdReport
  ].join('|');
  if (!force && sig === cmdSig) return;
  cmdSig = sig;
  if (windows.get('cmd')) refreshApp('cmd');
}
document.addEventListener('click', e => {
  const b = e.target.closest(
    '[data-cdrill],[data-cdrill-end],[data-crep],[data-ctab],[data-cdesk],[data-cact],[data-cauth],[data-cback],[data-cpaper],[data-cclear],[data-cq],[data-cexit],[data-cgo],[data-cmiss],[data-cwho],[data-cfile]'
  );
  if (!b || !b.closest('[data-id="cmd"]')) return; // the window: in the console layout the tabs sit in its side nav
  const d = b.dataset,
    task = id => cmdOpen().find(x => x.id === id);
  if (d.cdrill) return cmdDrillGo(d.cdrill);
  if ('cdrillEnd' in d) return cmdDrillEnd();
  if ('crep' in d) cmdReport = null;
  else if (d.ctab) cmdTab = d.ctab;
  else if ('cdesk' in d) {
    CM().on = !CM().on;
    if (CM().on) cmdStart();
    else if (cmdIssued() && CM().w) {
      // handing back: the report, and a fresh tally for the next shift
      cmdReport = CM().w;
      CM().w = null;
      stFeats(cmdReport, cmdFeat);
    }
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
    if (t) t.auth = t.who = t.ev = null;
  } else if (d.cfile) {
    const v = {};
    b.closest('.cm-rep')
      .querySelectorAll('select')
      .forEach(s => (v[s.dataset.k] = s.value));
    return cmdFile(d.cfile, v);
  } else if (d.cwho) {
    const [id, k] = d.cwho.split(':'),
      t = task(id);
    if (t) return cmdWho(t, k);
  } else if (d.cq || d.cexit || d.cmiss) {
    const [id, k] = (d.cq || d.cexit || d.cmiss).split(':'),
      t = task(id);
    if (t) return d.cq ? cmdAsk(t, k) : d.cexit ? cmdExitPick(t, k) : cmdMiss(t, k);
  } else if (d.cgo) {
    const t = task(d.cgo);
    if (t) return cmdGo(t);
  } else if (d.cpaper) {
    const t = task(d.cpaper);
    if (t) return cmdPaper(t);
  }
  cmdDraw(true);
});
// keep what is chosen on a write-up, so a redraw does not clear it
document.addEventListener('change', e => {
  const s = e.target.closest('.cm-rep select'),
    r = s && (CM().reps || []).find(x => x.id === s.closest('.cm-rep').dataset.rep);
  if (r) (((r.v ||= {})[s.dataset.k] = s.value), save());
});
// ---------- shared with js/kes.js: the end-of-shift report and the guided drills (the pattern of js/out.js) ----------
const stFeats = (w, feat) =>
  w.calls.length >= 8 && w.calls.filter(x => x.ok).length / w.calls.length >= 0.9 && feat('clean');
function stReportHtml(w, o) {
  const c = w.calls,
    ok = c.filter(x => x.ok).length,
    pct = c.length ? ok / c.length : 1,
    g = !c.length ? '–' : pct >= 0.9 ? 'A' : pct >= 0.75 ? 'B' : pct >= 0.6 ? 'C' : pct >= 0.4 ? 'D' : 'F',
    mins = Math.max(1, Math.round((Date.now() - w.at) / 60000)),
    tips = [...new Set(c.filter(x => !x.ok).map(x => x.k))].map(k => o.tips[k]).filter(Boolean),
    n = k => c.filter(x => x.k === k).length;
  return `<div class="rd-report"><div class="label">END OF SHIFT · ${o.where} · ${zNow()}</div>
 <div class="rd-grade g-${g === '–' ? 'n' : g}">${g}</div>
 <p class="rd-kade">“${esc(o.say[g])}” <small>— ${esc(o.who)}</small></p>
 <div class="rd-nums"><span><b>${mins}</b> min on station</span><span><b>${c.length}</b> calls</span><span class="ok"><b>${ok}</b> right</span><span class="bad"><b>${c.length - ok}</b> wrong or missed</span>${o.nums(n)}</div>
 ${tips.length ? `<h3>Read these again</h3><ul>${tips.map(([t, why]) => `<li><b>${esc(t)}</b> ${esc(why)}</li>`).join('')}</ul>` : ''}
 <div class="toolbar"><button class="action" data-${o.p}rep>Close the report</button><button data-${o.p}desk>Take the station again</button></div></div>`;
}
function stDrillsHtml(list, done = [], p, where) {
  return `<div class="pad rd-drills"><p class="muted small">Practice one skill at a time on a quiet ${where}. A coach tells you each step and points at what to press. Nothing in a drill counts: no score, no simulator streak, no infractions.</p>${list
    .map(
      (x, i) =>
        `<div class="rd-drill${done.includes(x.id) ? ' done' : ''}"><span class="n">${done.includes(x.id) ? '✓' : i + 1}</span><div><b>${esc(x.name)}</b><small>${esc(x.skill)}</small></div><button class="action" data-${p}drill="${x.id}">${done.includes(x.id) ? 'Again' : 'Start'}</button></div>`
    )
    .join('')}</div>`;
}
function stCoachHtml(d, list, isBad, p) {
  if (!d) return '';
  const x = list.find(y => y.id === d.id),
    bad = isBad(x, d);
  return `<div class="rd-coach${bad ? ' bad' : d.end ? ' ok' : ''}"><div class="label">DRILL · ${esc(x.name.toUpperCase())} · ${d.end ? 'DONE' : `STEP ${d.i + 1} OF ${x.steps.length}`}</div><p>${esc(bad ? `Not quite. ${x.why}` : d.end ? 'Done. That is the whole of it.' : x.steps[d.i][0])}</p><div class="toolbar">${bad ? `<button class="action" data-${p}drill="${d.id}">Try again</button>` : ''}<button${d.end ? ' class="action"' : ''} data-${p}drill-end>${d.end ? 'Back to drills' : 'End drill'}</button></div></div>`;
}
// each moment: move to the next step once this one is done, and point at what to press
function stDrillTick(d, list, isBad, app, st, draw) {
  const w = windows.get(app);
  if (!d || !w) return;
  const x = list.find(y => y.id === d.id),
    s = !d.end && x.steps[d.i];
  if (s && !isBad(x, d) && s[1](d)) {
    if (++d.i >= x.steps.length) {
      d.end = true;
      st.drills = [...new Set([...(st.drills || []), d.id])];
      toast('DRILL DONE');
      save();
    }
    return draw(true);
  }
  w.querySelectorAll('.rd-hl').forEach(e => e.classList.remove('rd-hl'));
  if (s) w.querySelector(s[2](d))?.classList.add('rd-hl');
}
// ---------- Site Command drills (CMD_DRILLS): one situation on a quiet site; nothing counts ----------
const cmdDrillBad = (x, d) => (x.bad ? x.bad(d) : d.t.res && !d.t.res.ok);
function cmdDrillGo(id) {
  if (cmdDrill) cmdDrillEnd(true);
  const c = CM();
  cmdDrill = {
    id,
    i: 0,
    keep: { tasks: cmdTasks, cut: cmdTrainCut, lock: c.lock, evac: c.evac, exits: c.exits, on: c.on }
  };
  cmdTasks = [];
  Object.assign(c, { lock: false, evac: false, exits: null, on: true });
  cmdNext = Infinity; // nothing else arrives during a drill
  cmdReport = null;
  cmdTab = 'site';
  CMD_DRILLS.find(x => x.id === id).setup(cmdDrill);
  cmdDraw(true);
}
function cmdDrillEnd(quiet) {
  const d = cmdDrill;
  if (!d) return;
  cmdDrill = null;
  const k = d.keep;
  Object.assign(CM(), { lock: k.lock, evac: k.evac, exits: k.exits, on: k.on });
  cmdTasks = k.tasks;
  cmdTrainCut = k.cut;
  cmdNext = Date.now() + 5000;
  if (!quiet) ((cmdTab = 'drill'), cmdDraw(true));
}
setInterval(() => stDrillTick(cmdDrill, CMD_DRILLS, cmdDrillBad, 'cmd', CM(), cmdDraw), 400);
function cmdStart() {
  cmdReport = null;
  if (cmdIssued()) CM().w ||= { at: Date.now(), calls: [] };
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
