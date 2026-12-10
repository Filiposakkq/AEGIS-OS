// Linked incidents: one event that lands on several stations at once (Batch F). Each station involved gets a leg:
// a task on that station, or a check on the world. The incident board strip (incStrip) sits at the top of every
// station and shows each leg and what it is waiting on; tap a leg to open that station. An incident ends when every
// leg is handled, or at its deadline; it is kept in progress.incs for the after-action report.
// Only stations that are live and on station take part; with fewer than two, nothing is linked.
// Loaded after js/world.js. Data: js/data/incident.js.

let incNow = null, // { id, kind, title, at, end, legs: [{ app, name, ask, task?, check?, res }], over }
  incSig = '';
const incOn = (q, st) => qualMode(q) === 'live' && st().on;
const incLive = () => incNow && !incNow.over;

// start a linked incident from its legs; legs whose station is not on duty are dropped
function incStart(kind, legs) {
  legs = legs.filter(Boolean);
  if (incLive() || legs.length < 2) return null;
  const d = INC_KINDS[kind];
  incNow = {
    id: 'INC-' + (300 + (progress.incSeq = (progress.incSeq || 0) + 1)),
    kind,
    title: d.title,
    at: Date.now(),
    end: Date.now() + d.ms,
    legs: legs.map(l => ({ res: null, ...l })),
    over: false
  };
  pushAlert('INCIDENT BOARD', `${incNow.id} ${d.title}: ${legs.map(l => l.name).join(', ')}.`);
  logAccess('INCIDENT', `${incNow.id} ${d.title.toUpperCase()} OPENED`, { src: 'INCIDENT BOARD' });
  incDraw();
  return incNow;
}
// each second: settle the legs, close the incident when they are all settled or time is up
function incTick(now = Date.now()) {
  const n = incNow;
  if (!n) return;
  if (n.over) {
    if (now - n.over > INC_SHOW_MS) ((incNow = null), incDraw());
    return;
  }
  for (const l of n.legs) {
    if (l.res !== null) continue;
    if (l.task?.res) l.res = !!l.task.res.ok;
    else if (l.check) {
      const r = l.check(l);
      if (r !== null && r !== undefined) l.res = r;
    }
    if (l.res === null && now > n.end) ((l.res = false), (l.late = true));
  }
  if (n.legs.every(l => l.res !== null)) incEnd(n, now);
  incDraw();
}
function incEnd(n, now = Date.now()) {
  n.over = now;
  const ok = n.legs.filter(l => l.res).length;
  (progress.incs ||= []).unshift({
    id: n.id,
    kind: n.kind,
    title: n.title,
    at: n.at,
    ms: now - n.at,
    legs: n.legs.map(({ app, name, ask, res, late }) => ({ app, name, ask, res, late: !!late }))
  });
  progress.incs.length = Math.min(progress.incs.length, 20);
  pushAlert('INCIDENT BOARD', `${n.id} ${n.title} closed: ${ok} of ${n.legs.length} stations handled it.`);
  logAccess('INCIDENT', `${n.id} CLOSED ${ok}/${n.legs.length}`, {
    src: 'INCIDENT BOARD',
    ...(ok < n.legs.length ? { flag: 'Not every station handled it' } : {})
  });
  save();
}
// the board: one strip at the top of every station
function incStrip() {
  const n = incNow;
  if (!n) return '';
  const st = l => (l.res === null ? 'wait' : l.res ? 'ok' : 'bad');
  return `<div class="inc-strip${n.over ? ' done' : ''}"><div class="label">INCIDENT BOARD · ${n.id} · ${esc(n.title.toUpperCase())} · ${n.over ? `CLOSED: ${n.legs.filter(l => l.res).length} OF ${n.legs.length} HANDLED` : `UNTIL ${new Date(n.end).toISOString().slice(11, 16)}Z`}</div><div class="inc-legs">${n.legs
    .map(
      l =>
        `<button class="leg ${st(l)}" data-incgo="${l.app}"><b>${l.res === null ? '…' : l.res ? '✓' : '✗'} ${esc(l.name)}</b><small>${esc(l.res === false && l.late ? 'missed: time ran out' : l.ask)}</small></button>`
    )
    .join('')}</div></div>`;
}
function incDraw() {
  const n = incNow,
    sig = n ? n.id + n.over + n.legs.map(l => l.res).join() : '';
  if (sig === incSig) return;
  incSig = sig;
  for (const id of INC_APPS) if (windows.get(id)) refreshApp(id);
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-incgo]');
  if (b) openApp(b.dataset.incgo);
});
every(() => incTick(), 1000);

// ---------- storm night: the airfield snows over, the sea builds over KESTREL, lightning takes the mains ----------
function incStorm() {
  if (incLive()) return null;
  const kesKind = incOn('kes', KS) ? (kesRov() === 'down' ? 'swell' : 'window') : null;
  const site = incOn('site', ST);
  const n = incStart('storm', [
    incOn('out', OT) && {
      app: 'out',
      name: 'VANTA-3 airfield',
      ask: INC_KINDS.storm.ask.out,
      task: outOpen().find(t => t.kind === 'snow') || outSpawn('snow')
    },
    kesKind && { app: 'kes', name: 'KESTREL', ask: INC_KINDS.storm.ask[kesKind], task: kesSpawn(kesKind) },
    site && {
      app: 'site',
      name: 'Site power',
      ask: INC_KINDS.storm.ask.site,
      // settled once the mains were lost and are back again
      check: l => (mainsOff ? ((l.lost = true), null) : l.lost ? true : null)
    }
  ]);
  if (n && site) setTimeout(() => incLive() && mainsLoss('Lightning strike on the 11 kV line'), INC_STRIKE_MS);
  return n;
}
