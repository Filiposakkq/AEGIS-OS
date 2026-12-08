// Range Control (app: radar): a live air picture over Outpost VANTA-3 and the coast. Tracks move while you do
// other work. Pick one, read its squawk, height, speed and zone against the flight plans and notices, radio it if
// you need to, identify it and choose what to do. Wrong calls have consequences (calls, infractions).
// Issued at case rank ANALYST; tier 2 is Site Control (js/site.js), the later tiers are listed but not installed. Data: js/data/radar.js.

Object.assign(progress, { radar: { on: false, ok: 0, bad: 0, log: [] } }, { ...progress });
let rdTracks = [],
  rdSel = null,
  rdTab = 'scope',
  rdSeq = 0,
  rdNext = 0,
  rdT = Date.now(),
  rdSay = {};
const RD = () => progress.radar;
const rdIssued = () => progress.rank >= RADAR_RANK;
const rdHot = (t = Date.now()) => Math.floor(t / RADAR_HOT_MS) % 2 === 0;
// when R-4808 next changes state
const rdFlip = () => (Math.floor(Date.now() / RADAR_HOT_MS) + 1) * RADAR_HOT_MS;
const rdDist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const rdInRange = t => rdDist(t, RADAR_MAP.range) < RADAR_MAP.range.r;
const rdInMoa = t => {
  const m = RADAR_MAP.moa;
  return t.x > m.x && t.x < m.x + m.w && t.y > m.y && t.y < m.y + m.h;
};
const rdNm = t => Math.round(rdDist(t, RADAR_MAP.base) * RADAR_NM);
const rdBearing = (a, b) => ((Math.atan2(b.x - a.x, a.y - b.y) * 180) / Math.PI + 360) % 360;
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const rdOct = n => Array.from({ length: n }, () => Math.floor(Math.random() * 8)).join('');
const rdZone = t =>
  rdInRange(t)
    ? 'R-4808' + (rdHot() ? ' (HOT)' : '')
    : rdInMoa(t)
      ? 'SABLE training area'
      : rdNm(t) < 6
        ? 'VANTA-3 airfield'
        : 'Open airspace';
// will this track cross into the range soon, on its present heading?
function rdHeadingIn(t) {
  for (let s = 1; s <= 30; s++) {
    const h = (t.hdg * Math.PI) / 180,
      p = { x: t.x + Math.sin(h) * s, y: t.y - Math.cos(h) * s };
    if (rdInRange(p)) return true;
  }
  return false;
}

// ---------- tracks ----------
function rdSpawn(kind) {
  const t = { id: 'TK' + (4100 + rdSeq++), kind, born: Date.now(), sq: '', cs: '', alt: null, plan: false };
  const [A, B] = RADAR_MAP.airway.map(([x, y]) => ({ x, y }));
  if (kind === 'civil' || kind === 'ghost') {
    const back = Math.random() < 0.5,
      s = back ? B : A,
      e = back ? A : B;
    Object.assign(t, {
      x: s.x,
      y: s.y,
      hdg: rdBearing(s, e),
      spd: Math.round(rnd(430, 480)),
      alt: Math.round(rnd(33, 39)) * 1000,
      sq: String(Math.floor(rnd(1, 6))) + rdOct(3),
      cs: pick(RADAR_CIVIL),
      plan: kind === 'civil'
    });
    if (kind === 'ghost') t.ahead = true;
  } else if (kind === 'mil') {
    const m = RADAR_MAP.moa;
    Object.assign(t, {
      x: rnd(m.x + 3, m.x + m.w - 3),
      y: rnd(m.y + 3, m.y + m.h - 3),
      hdg: rnd(0, 360),
      spd: Math.round(rnd(300, 420)),
      alt: Math.round(rnd(8, 22)) * 1000,
      sq: '4' + rdOct(3),
      cs: pick(RADAR_MIL),
      plan: true
    });
  } else if (kind === 'balloon')
    Object.assign(t, {
      x: RADAR_MAP.met.x + rnd(2, 14),
      y: RADAR_MAP.met.y + rnd(-12, 12),
      hdg: rnd(80, 100),
      spd: 18,
      alt: Math.round(rnd(14, 22)) * 1000
    });
  else if (kind === 'clutter')
    Object.assign(t, {
      x: rnd(10, 24),
      y: rnd(8, 92),
      hdg: rnd(0, 360),
      spd: 0,
      life: Date.now() + rnd(40, 70) * 1000
    });
  else if (kind === 'stray') {
    // a lost light aircraft from the south-east, wandering towards the range
    const s = { x: rnd(80, 98), y: rnd(88, 99) };
    Object.assign(t, { ...s, hdg: rdBearing(s, RADAR_MAP.range) + rnd(-6, 6), spd: 110, alt: 4500, sq: '7000' });
  } else if (kind === 'drone') {
    let s;
    do {
      const b = rnd(0, 2 * Math.PI);
      s = { x: 50 + Math.sin(b) * 34, y: 50 - Math.cos(b) * 34 };
    } while (rdInRange(s));
    Object.assign(t, { ...s, hdg: rdBearing(s, RADAR_MAP.base), spd: 85, alt: 600 });
  } else if (kind === 'veil') {
    const r = RADAR_MAP.range;
    Object.assign(t, {
      x: r.x + rnd(-5, 5),
      y: r.y + rnd(-5, 5),
      hdg: rnd(0, 360),
      spd: Math.round(rnd(800, 1300)),
      alt: Math.round(rnd(48, 62)) * 1000
    });
  }
  rdTracks.push(t);
  if (['drone', 'stray'].includes(kind))
    pushAlert('RANGE CONTROL', `${t.id}: no flight plan, ${rdNm(t)} NM from VANTA-3.`);
  if (kind === 'ghost') pushAlert('RANGE CONTROL', `${t.id}: first-seen time is ahead of the radar clock.`);
  return t;
}
function rdPickKind() {
  const mix = Object.entries(RADAR_MIX).filter(
    ([k]) =>
      (k !== 'veil' || rdHot()) && (k !== 'ghost' || (stage() >= 1 && !progress.callsDone.includes('c-radar-ghost')))
  );
  let n = Math.random() * mix.reduce((a, [, w]) => a + w, 0);
  for (const [k, w] of mix) if ((n -= w) < 0) return k;
  return 'civil';
}
const rdLive = () => rdTracks.filter(t => !t.gone);
function rdMove(t, dt) {
  const v = (t.spd / 3600 / RADAR_NM) * RADAR_TIMEX * dt,
    h = (t.hdg * Math.PI) / 180;
  t.x += Math.sin(h) * v;
  t.y -= Math.cos(h) * v;
  if (t.kind === 'mil' && !rdInMoa(t)) {
    const m = RADAR_MAP.moa;
    t.hdg = (rdBearing(t, { x: m.x + m.w / 2, y: m.y + m.h / 2 }) + rnd(-30, 30) + 360) % 360;
  }
  if (t.kind === 'mil' && Math.random() < 0.04) t.hdg = (t.hdg + rnd(-60, 60) + 360) % 360;
  if (t.kind === 'veil') {
    t.hdg = (t.hdg + 9 * dt) % 360;
    t.spd = Math.round(rnd(800, 1300));
    if (!rdInRange(t)) t.hdg = rdBearing(t, RADAR_MAP.range);
  }
  if (t.kind === 'balloon') t.alt += Math.round(40 * dt);
  if (t.kind === 'clutter') {
    t.x += rnd(-1.5, 1.5);
    t.y += rnd(-1.5, 1.5);
    t.spd = Math.round(rnd(0, 900));
  }
}
function rdTick() {
  const now = Date.now(),
    dt = Math.min(5, (now - rdT) / 1000);
  rdT = now;
  if (!RD().on || isLocked()) return;
  for (const t of rdLive()) {
    rdMove(t, dt);
    const out = t.x < -4 || t.x > 104 || t.y < -4 || t.y > 104;
    if ((t.kind === 'clutter' && now > t.life) || (t.kind === 'veil' && !rdHot()) || out) {
      t.gone = true;
      if (!t.res && (t.kind === 'stray' || t.kind === 'drone')) rdOutcome(t, 'left');
      continue;
    }
    if (t.res) continue;
    if (t.kind === 'stray' && !t.radioed && rdHot() && rdInRange(t)) rdOutcome(t, 'exposed');
    if (t.kind === 'drone' && rdNm(t) < 3) rdOutcome(t, 'breach');
  }
  if (now > rdNext && rdLive().length < 7) {
    rdSpawn(rdPickKind());
    rdNext = now + rnd(18, 32) * 1000;
  }
  rdDraw();
}
// what happens to a track nobody dealt with
function rdOutcome(t, how) {
  t.res = { cls: '', act: 'missed', ok: false };
  if (how === 'left') return;
  t.gone = how === 'breach';
  RD().bad++;
  RD().log.unshift({
    at: zNow(),
    tk: t.id,
    cs: t.cs,
    act: 'missed',
    ok: false,
    note: how === 'breach' ? 'Overflew the VANTA-3 runway' : 'Crossed the active range'
  });
  if (how === 'breach') rdInfraction('Unidentified drone overflew VANTA-3 on your watch');
  if (how === 'exposed') rdInfraction('Civilian aircraft crossed an active range on your watch');
  storyEvent('radar:' + how);
  save();
}
function rdInfraction(what) {
  progress.infractions.unshift({ at: zNow(), what });
  logAccess('INFRACTION', 'Range Control', { src: 'SECURITY OFFICE', flag: what });
  storyEvent('infraction:' + progress.infractions.length);
}

// ---------- your decisions ----------
function rdRadio(t) {
  t.radioed = true;
  const say = t.ahead ? RADAR_RADIO.none() : (RADAR_RADIO[t.kind] || RADAR_RADIO.none)(t.cs);
  rdSay[t.id] = say;
  if (t.kind === 'stray') {
    t.cs = 'CESSNA 4KD';
    t.hdg = (t.hdg + 160) % 360;
  }
  logAccess('RADIO', t.id + ' on guard', { src: 'RANGE CONTROL' });
}
function rdResolve(t, act, cls) {
  const k = RADAR_KINDS[t.kind];
  let ok = cls === k.cls && k.acts.includes(act);
  // a stray only counts as dealt with once you have called it and it turned away
  if (t.kind === 'stray' && act === 'log' && !t.radioed) ok = false;
  // closing the range is right when something you have not cleared is about to cross into it
  if (act === 'close')
    ok = rdHot() && !['veil', 'ghost'].includes(t.kind) && (rdInRange(t) || rdHeadingIn(t)) && !t.radioed;
  if (act === 'close' && ok) cls = cls || k.cls;
  t.res = { cls, act, ok };
  RD()[ok ? 'ok' : 'bad']++;
  RD().log.unshift({ at: zNow(), tk: t.id, cs: t.cs, cls, act, ok, note: k.name });
  RD().log.length = Math.min(RD().log.length, 40);
  logAccess('RANGE', `${t.id} ${act.toUpperCase()}`, { src: 'RANGE CONTROL', ...(ok ? {} : { flag: 'Wrong call' }) });
  if (act === 'intercept' && t.kind === 'veil') {
    rdInfraction('Intercept ordered into an active compartmented range');
    storyEvent('radar:veil');
  } else if (act === 'intercept' && !ok) storyEvent('radar:scramble');
  if (act === 'close' && !ok) storyEvent('radar:closed');
  if (act === 'close' && ok) t.hdg = (t.hdg + 180) % 360;
  if (act === 'report' && t.kind === 'ghost') {
    storyEvent('radar:ghost');
    // eleven minutes after it was "first seen", the real aircraft flies the same line
    const twin = { ...t };
    setTimeout(() => {
      const r = rdSpawn('civil');
      Object.assign(r, { x: twin.x, y: twin.y, hdg: twin.hdg, cs: twin.cs, sq: twin.sq, alt: twin.alt });
    }, 660000);
  }
  if (act === 'intercept' && ok) t.gone = true;
  toast(
    ok
      ? `${t.id}: ${act === 'log' ? 'LOGGED' : act.toUpperCase()} · CORRECT`
      : `${t.id}: WRONG CALL · ${k.name.toUpperCase()}`
  );
  save();
  checkRank();
  rdDraw(true);
}

// ---------- drawing ----------
const RD_CLS_SHAPE = { airliner: 'sq', military: 'dia', test: 'dia' };
function rdTrackSvg(t) {
  const h = (t.hdg * Math.PI) / 180,
    v = Math.min(7, 1.5 + t.spd / 200),
    x2 = t.x + Math.sin(h) * v,
    y2 = t.y - Math.cos(h) * v,
    c = t.res ? (t.res.ok ? 'ok' : 'bad') : t.ahead ? 'ghost' : 'new',
    sh = RD_CLS_SHAPE[t.res?.cls] || 'ci',
    lab = (t.cs || t.id) + (t.alt ? ' ' + String(Math.round(t.alt / 100)).padStart(3, '0') : '');
  const g =
    sh === 'sq'
      ? `<rect x="${t.x - 1.1}" y="${t.y - 1.1}" width="2.2" height="2.2"/>`
      : sh === 'dia'
        ? `<path d="M${t.x} ${t.y - 1.5}l1.5 1.5-1.5 1.5-1.5-1.5z"/>`
        : `<circle cx="${t.x}" cy="${t.y}" r="1.1"/>`;
  return `<g class="rd-tk ${c}${rdSel === t.id ? ' sel' : ''}" data-rtk="${t.id}"><circle class="hit" cx="${t.x}" cy="${t.y}" r="3.5"/><line x1="${t.x}" y1="${t.y}" x2="${x2}" y2="${y2}"/>${g}<text x="${t.x + 2}" y="${t.y - 1.8}">${esc(lab)}</text></g>`;
}
function rdScope() {
  const M = RADAR_MAP,
    r = M.range,
    m = M.moa,
    [[ax, ay], [bx, by]] = M.airway;
  return `<svg class="rd-scope" viewBox="0 0 100 100" aria-label="Radar scope">
 <circle class="ring" cx="50" cy="50" r="15"/><circle class="ring" cx="50" cy="50" r="30"/><circle class="ring" cx="50" cy="50" r="45"/>
 <path class="coast" d="${M.coast}"/><text class="lbl sea" x="3" y="6">SEA</text>
 <line class="airway" x1="${ax}" y1="${ay}" x2="${bx}" y2="${by}"/><text class="lbl" x="${ax + 4}" y="${ay - 1.5}">J-19</text>
 <rect class="moa" x="${m.x}" y="${m.y}" width="${m.w}" height="${m.h}"/><text class="lbl" x="${m.x + 1}" y="${m.y + 3}">${m.name}</text>
 <circle class="range${rdHot() ? ' hot' : ''}" cx="${r.x}" cy="${r.y}" r="${r.r}"/><text class="lbl" x="${r.x - 5}" y="${r.y + r.r - 2}">${r.name} ${rdHot() ? 'HOT' : 'COLD'}</text>
 <circle class="met" cx="${M.met.x}" cy="${M.met.y}" r="0.8"/><text class="lbl" x="${M.met.x + 1.5}" y="${M.met.y + 1}">MET</text>
 <path class="base" d="M48 51.5l4-3"/><text class="lbl base" x="52.5" y="53">VANTA-3</text>
 <g class="rd-sweep"><line x1="50" y1="50" x2="50" y2="5"/></g>
 <g class="rd-tracks">${rdLive().map(rdTrackSvg).join('')}</g></svg>`;
}
const rdFmt = t => [
  ['Squawk', t.sq || 'none'],
  [
    'Altitude',
    t.alt
      ? t.alt >= 18000
        ? 'FL' + String(Math.round(t.alt / 100)).padStart(3, '0')
        : t.alt.toLocaleString('en') + ' ft'
      : 'no height'
  ],
  ['Speed', t.spd + ' kt'],
  ['Heading', String(Math.round(t.hdg)).padStart(3, '0') + '°'],
  ['From VANTA-3', rdNm(t) + ' NM'],
  ['Zone', rdZone(t)],
  ['Flight plan', t.plan ? 'On file: ' + t.cs : 'None on file'],
  ['First seen', zAt(t.born + (t.ahead ? 660000 : 0)) + (t.ahead ? ' (ahead of the radar clock)' : '')]
];
function rdLiveHtml() {
  const t = rdTracks.find(x => x.id === rdSel && !x.gone);
  return t ? spec(rdFmt(t)) : '';
}
function rdDetail() {
  const t = rdTracks.find(x => x.id === rdSel && !x.gone);
  if (!t)
    return `<div class="rd-detail none"><b>Pick a track</b><p class="muted small">Tap or click a track on the scope. Check its squawk, height, speed and zone against <b>Plans & notices</b>, radio it on guard if you need to, then identify it and decide.</p></div>`;
  const k = RADAR_KINDS[t.kind];
  return `<div class="rd-detail"><div class="label">TRACK ${t.id}${t.res ? ' · DEALT WITH' : ''}</div><h3>${esc(t.cs || 'NO IDENTITY')}</h3><div class="rd-live">${rdLiveHtml()}</div>
 ${rdSay[t.id] ? `<p class="rd-say">“${esc(rdSay[t.id])}”</p>` : ''}
 ${
   t.res
     ? `<p class="rd-res ${t.res.ok ? 'ok' : 'bad'}">${t.res.ok ? '✓ Correct.' : '✗ Wrong call.'} It was: ${esc(k.name)}.</p>`
     : `<div class="toolbar"><button data-rradio="${t.id}"${t.radioed ? ' disabled' : ''}>📻 Radio on guard</button>${evPinBtn('track', (t.cs || 'No identity') + ' · ' + t.id, `Squawk ${t.sq || 'none'} · ${t.spd} kt · ${rdZone(t)}`, '2031-01-28 ' + zAt(t.born).slice(0, 5), t.ahead ? 'ghost' : '')}</div>
 <label class="rd-cls">Identify <select data-rcls>${RADAR_CLASSES.map(([v, n]) => `<option value="${v}">${n}</option>`).join('')}</select></label>
 <div class="rd-acts">${RADAR_ACTS.map(([a, n, why]) => `<button class="${a === 'log' ? 'action' : a === 'intercept' ? 'danger' : ''}" data-ract="${a}" title="${esc(why)}">${n}</button>`).join('')}</div>`
 }</div>`;
}
function rdList() {
  const L = rdLive();
  return L.length
    ? L.map(
        t =>
          `<button class="rd-row${rdSel === t.id ? ' on' : ''}${t.res ? (t.res.ok ? ' ok' : ' bad') : ''}" data-rtk="${t.id}"><b>${t.id}</b><span>${esc(t.cs || 'no identity')}</span><small>${t.sq || '----'} · ${rdNm(t)} NM</small></button>`
      ).join('')
    : '<p class="muted small">The scope is quiet.</p>';
}
function rdNotices() {
  const flip = zAt(rdFlip()).slice(0, 5);
  const civ = [
    ...new Set([
      ...rdLive()
        .filter(t => t.kind === 'civil')
        .map(t => t.cs),
      ...RADAR_CIVIL.slice(0, 3)
    ])
  ];
  return `<div class="rd-notes"><h3>Notices to airmen</h3><ul>
 <li><b>R-4808</b> ${rdHot() ? `ACTIVE until ${flip}Z` : `cold, next active ${flip}Z`}. Surface to unlimited. Purpose withheld (compartmented). Traffic inside the range while active is cleared by the range; do not intercept.</li>
 <li><b>Coastal Met</b> releases weather balloons hourly. Slow, drifting east, climbing, no transponder.</li>
 <li><b>Anomalous propagation</b> likely along the coast tonight: false echoes that jump about and vanish.</li>
 <li><b>VANTA-3</b> airfield: no overflight below 3,000 ft. Unidentified traffic heading for the runway is to be intercepted.</li></ul>
 <h3>Flight plans on file</h3><ul>${civ.map(c => `<li><b>${esc(c)}</b> airliner, J-19, FL330–FL390, squawk 1000–5777</li>`).join('')}</ul>
 <h3>Military sorties</h3><ul>${RADAR_MIL.map(c => `<li><b>${esc(c)}</b> SABLE training area, 8,000–22,000 ft, squawk 4xxx</li>`).join('')}</ul>
 <h3>Squawk codes</h3><ul><li><b>7000</b> light aircraft flying by sight, no flight plan needed. Call it on guard if it is heading somewhere it should not be.</li><li><b>none</b> no transponder: balloons, clutter, drones, and what flies in R-4808.</li></ul></div>`;
}
function rdLogHtml() {
  const L = RD().log;
  return `<div class="rd-log">${L.length ? L.map(e => `<div class="${e.ok ? 'ok' : 'bad'}"><small>${esc(e.at)}</small> <b>${esc(e.tk)}</b> ${esc(e.cs || '')} · ${esc(e.act)} ${e.ok ? '✓' : '✗'}<span class="muted"> ${esc(e.note)}</span></div>`).join('') : '<p class="muted small">Nothing logged this watch.</p>'}</div>`;
}
function rdTiers() {
  return `<div class="rd-tiers"><p class="muted small">Facility controls are issued to this workstation by case rank.</p>${RADAR_TIERS.map(
    ([n, name, what, r]) => {
      const has = progress.rank >= r;
      const app = { 1: 'radar', 2: 'site' }[n];
      return `<div class="rd-tier${app && has ? ' on' : ''}"><b>Tier ${n} · ${esc(name)}</b><p>${esc(what)}</p><small>${app ? (has ? `Issued: <button class="rec-link" data-open="${app}">${apps[app][0]} →</button>` : 'Issued at ' + ranks[r].name) : has ? 'Your rank allows it. Not installed on this workstation yet.' : 'Needs case rank ' + ranks[r].name}</small></div>`;
    }
  ).join('')}</div>`;
}
function radarApp() {
  if (!rdIssued())
    return `<div class="pad rd-closed">${header('VANTA-3 / RANGE CONTROL', 'Range Control')}<p>Range Control is issued at case rank <b>${ranks[RADAR_RANK].name}</b>. You are ${ranks[progress.rank].name}.</p><p class="muted">Read records, confirm theories on the Evidence Board and present cases to raise your rank.</p>${rdTiers()}</div>`;
  const tabs = [
    ['scope', 'Scope'],
    ['notes', 'Plans & notices'],
    ['log', 'Watch log'],
    ['tiers', 'Controls']
  ];
  const r = RD();
  return `<div class="radar"><div class="rd-top"><div><small>VANTA-3 / RANGE CONTROL · 60 NM</small><b>${r.on ? 'ON WATCH' : 'OFF WATCH'}</b></div><span class="rd-score">${r.ok} right · ${r.bad} wrong</span><button data-rwatch>${r.on ? 'Hand over the watch' : 'Take the watch'}</button></div>
 <div class="toolbar apptabs">${tabs.map(([k, n]) => `<button data-rtab="${k}" class="${rdTab === k ? 'on' : ''}">${n}</button>`).join('')}</div>
 ${
   rdTab === 'notes'
     ? rdNotices()
     : rdTab === 'log'
       ? rdLogHtml()
       : rdTab === 'tiers'
         ? rdTiers()
         : `<div class="rd-split"><div class="rd-scopebox">${rdScope()}</div><aside><div class="rd-list">${rdList()}</div>${rdDetail()}</aside></div>`
 }</div>`;
}
// redraw the moving parts only, so the controls keep their state; full=true redraws the whole app
function rdDraw(full) {
  const w = windows.get('radar');
  if (!w) return;
  if (full || !w.querySelector('.rd-tracks')) return rdTab === 'scope' || full ? refreshApp('radar') : null;
  w.querySelector('.rd-tracks').innerHTML = rdLive().map(rdTrackSvg).join('');
  const rng = w.querySelector('.rd-scope .range');
  rng?.classList.toggle('hot', rdHot());
  w.querySelector('.rd-list').innerHTML = rdList();
  const live = w.querySelector('.rd-live');
  if (live) live.innerHTML = rdLiveHtml();
  else if (rdSel && rdTracks.find(x => x.id === rdSel)?.gone) refreshApp('radar');
}

document.addEventListener('click', e => {
  const k = e.target.closest('[data-rtk]');
  if (k) {
    rdSel = k.dataset.rtk;
    refreshApp('radar');
    // on a phone the details sit below the scope
    if (isPhone())
      windows.get('radar')?.querySelector('.rd-detail')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    return;
  }
  const tb = e.target.closest('[data-rtab]');
  if (tb) {
    rdTab = tb.dataset.rtab;
    return refreshApp('radar');
  }
  if (e.target.closest('[data-rwatch]')) {
    RD().on = !RD().on;
    if (RD().on) rdStart();
    save();
    return refreshApp('radar');
  }
  const t = rdTracks.find(x => x.id === rdSel && !x.gone);
  if (!t || t.res) return;
  if (e.target.closest('[data-rradio]')) {
    rdRadio(t);
    return refreshApp('radar');
  }
  const a = e.target.closest('[data-ract]');
  if (a) {
    const cls = windows.get('radar')?.querySelector('[data-rcls]')?.value || '';
    if (!cls && a.dataset.ract !== 'close') return toast('IDENTIFY THE TRACK FIRST');
    rdResolve(t, a.dataset.ract, cls);
  }
});
// taking the watch: a few ordinary tracks so the scope is never empty
function rdStart() {
  if (rdLive().length) return;
  for (const k of ['civil', 'mil', 'balloon', 'clutter']) rdSpawn(k);
  rdNext = Date.now() + 15000;
  if (!progress.radarIssued) {
    progress.radarIssued = true;
    storyEvent('radar:issued');
  }
}
window.addEventListener('load', () => {
  // the first time the app opens, you take the watch
  const oa = openApp;
  openApp = function (id) {
    const r = oa(id);
    if (id === 'radar' && rdIssued() && !RD().on) {
      RD().on = true;
      rdStart();
      save();
      refreshApp('radar');
    }
    return r;
  };
  if (RD().on && rdIssued()) rdStart();
  setInterval(rdTick, 1000);
});
