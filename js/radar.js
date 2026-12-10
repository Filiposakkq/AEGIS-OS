// Air Watch (app: radar): a live air picture over Outpost VANTA-3 and the coast. Tracks move while you do
// other work. Each one gets a flight strip you move between Pending, Watching and Done. Pick one, read its
// squawk, height, speed and zone against the flight plans and notices, talk to it on guard, identify it and
// decide. An intercept launches the VANTA-3 alert pair, which you steer by tapping the scope.
// Issued at case rank ANALYST, after qualifying (js/quals.js). Tier 2 is Site Control (js/site.js).
// Data: js/data/radar.js.

Object.assign(progress, { radar: { on: false, ok: 0, bad: 0, log: [] } }, { ...progress });
let rdTracks = [],
  rdSel = null,
  rdTab = 'scope',
  rdSeq = progress.radar.seq || 0, // kept in the save so a reload does not reuse track numbers
  rdNext = 0,
  rdT = Date.now(),
  rdDrag = null, // a flight strip being dragged
  rdKeyOpen = !progress.radar.keyShut, // the map key stays open until you close it
  rdWx = [
    { x: 8, y: 30, r: 9 },
    { x: 70, y: 12, r: 6 }
  ]; // rain cells drifting in off the sea
const RD = () => progress.radar;
const rdMode = () => qualMode('air');
const rdIssued = () => rdMode() === 'live';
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
// will this track cross into the range soon, on its present heading? Returns how many scope units away (0 = no)
function rdHeadingIn(t) {
  for (let s = 1; s <= 30; s++) {
    const h = (t.hdg * Math.PI) / 180,
      p = { x: t.x + Math.sin(h) * s, y: t.y - Math.cos(h) * s };
    if (rdInRange(p)) return s;
  }
  return 0;
}
// minutes on the wall clock to cover n scope units at the track's speed
const rdMin = (t, n) => Math.max(1, Math.round((((n * RADAR_NM) / Math.max(t.spd, 1)) * 60) / RADAR_TIMEX));
// low and pointed at the airfield: what the VANTA-3 notice says to intercept
const rdClosing = t =>
  !t.res &&
  t.alt != null &&
  t.alt < 3000 &&
  rdNm(t) < 40 &&
  Math.abs(((rdBearing(t, RADAR_MAP.base) - t.hdg + 540) % 360) - 180) < 30;
const rdEntering = t => !t.res && rdHot() && !rdInRange(t) && rdHeadingIn(t);
const rdOnAirway = t => {
  const [[ax, ay], [bx, by]] = RADAR_MAP.airway;
  return Math.abs((by - ay) * t.x - (bx - ax) * t.y + bx * ay - by * ax) / Math.hypot(by - ay, bx - ax) < 3;
};
const rdLeft = () => {
  const s = Math.max(0, Math.round((rdFlip() - Date.now()) / 1000));
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
};
// what the radar tells you about a track, in plain words; facts only, never the answer
function rdCues(t) {
  const c = [];
  const sq = t.sq || '';
  c.push(t.plan ? `Flight plan on file as ${t.cs}: it was expected.` : 'No flight plan: nobody told us it was coming.');
  c.push(
    !sq
      ? 'No transponder. Balloons, rain or sea echoes, drones and the range test traffic have none.'
      : sq === '7000'
        ? 'Squawk 7000: a small private plane flying by sight.'
        : sq[0] === '4'
          ? `Squawk ${sq}: a military code.`
          : `Squawk ${sq}: an airliner code.`
  );
  if (rdInRange(t))
    c.push(
      rdHot()
        ? 'Inside R-4808 while it is HOT: a secret test is running, and what flies in there is cleared by the range.'
        : 'Inside R-4808, but it is cold: no test now.'
    );
  else if (rdInMoa(t)) c.push('Inside SABLE, where the VANTA-3 trainers practise.');
  else if (rdOnAirway(t)) c.push('On the J-19 airway, where airliners fly.');
  if (t.alt == null) c.push('No height: nothing on board reports one.');
  else if (t.alt < 3000) c.push(`Low: ${t.alt} ft. Nothing may fly over VANTA-3 below 3,000 ft.`);
  if (t.spd > 700) c.push(`${t.spd} knots: faster than any airliner.`);
  else if (t.spd > 0 && t.spd < 40) c.push(`${t.spd} knots: barely moving, drifting with the wind.`);
  if (rdClosing(t)) c.push(`Heading for VANTA-3: about ${rdMin(t, rdDist(t, RADAR_MAP.base))} min out.`);
  const n = rdEntering(t);
  if (n) c.push(`On this heading it flies into the HOT range in about ${rdMin(t, n)} min.`);
  if (t.ahead) c.push('Its first-seen time is later than the radar clock. That should not be possible.');
  return c;
}

// ---------- tracks ----------
function rdSpawn(kind) {
  const t = {
    id: 'TK' + (4100 + (progress.radar.seq = ++rdSeq) - 1),
    kind,
    born: Date.now(),
    sq: '',
    cs: '',
    alt: null,
    plan: false,
    bay: 'new'
  };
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
  } else if (kind === 'drone' || kind === 'spoof') {
    let s;
    do {
      const b = rnd(0, 2 * Math.PI);
      s = { x: 50 + Math.sin(b) * 34, y: 50 - Math.cos(b) * 34 };
    } while (rdInRange(s));
    Object.assign(t, { ...s, hdg: rdBearing(s, RADAR_MAP.base), spd: 85, alt: 600 });
    // a copied transponder: the callsign and squawk of an airliner with a real flight plan
    if (kind === 'spoof') {
      const twin = rdLive().find(x => x.kind === 'civil');
      Object.assign(t, { cs: twin?.cs || pick(RADAR_CIVIL), sq: twin?.sq || '2' + rdOct(3), plan: true });
    }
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
  if (['drone', 'stray'].includes(kind)) pushAlert('AIR WATCH', `${t.id}: no flight plan, ${rdNm(t)} NM from VANTA-3.`);
  if (kind === 'ghost') pushAlert('AIR WATCH', `${t.id}: first-seen time is ahead of the radar clock.`);
  return t;
}
function rdPickKind() {
  const live = rdMode() === 'live';
  const mix = Object.entries(RADAR_MIX).filter(
    ([k]) =>
      (k !== 'veil' || rdHot()) &&
      (k !== 'ghost' || (live && stage() >= 1 && !progress.callsDone.includes('c-radar-ghost')))
  );
  let n = Math.random() * mix.reduce((a, [, w]) => a + w, 0);
  for (const [k, w] of mix) if ((n -= w) < 0) return k;
  return 'civil';
}
const rdLive = () => rdTracks.filter(t => !t.gone && t.kind !== 'pair');
const rdPair = () => rdTracks.find(t => t.kind === 'pair' && !t.gone);
function rdMove(t, dt) {
  const v = (t.spd / 3600 / RADAR_NM) * RADAR_TIMEX * dt,
    h = (t.hdg * Math.PI) / 180;
  t.x += Math.sin(h) * v;
  t.y -= Math.cos(h) * v;
  if (t.kind === 'pair') {
    // turn towards the heading you gave, at a fighter's rate
    const d = ((t.want - t.hdg + 540) % 360) - 180;
    t.hdg = (t.hdg + Math.max(-RADAR_PAIR.turn * dt, Math.min(RADAR_PAIR.turn * dt, d)) + 360) % 360;
  }
  if (t.kind === 'mil' && !rdInMoa(t)) {
    const m = RADAR_MAP.moa;
    t.hdg = (rdBearing(t, { x: m.x + m.w / 2, y: m.y + m.h / 2 }) + rnd(-30, 30) + 360) % 360;
  }
  if (t.kind === 'mil' && Math.random() < 0.04) t.hdg = (t.hdg + rnd(-60, 60) + 360) % 360;
  // drones jink, but keep coming
  if ((t.kind === 'drone' || t.kind === 'spoof') && Math.random() < 0.08)
    t.hdg = (rdBearing(t, RADAR_MAP.base) + rnd(-35, 35) + 360) % 360;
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
const rdOut = t => t.x < -4 || t.x > 104 || t.y < -4 || t.y > 104;
// the alert pair: catch the target, or run out of fuel or scope
function rdPairTick(now, dt) {
  const p = rdPair();
  if (!p) return;
  rdMove(p, dt);
  const tg = rdTracks.find(x => x.id === p.target);
  if (tg && !tg.gone && !tg.res && rdDist(p, tg) < RADAR_PAIR.catch) {
    p.gone = tg.gone = true;
    rdGrade(tg, 'intercept', 'drone', true, 'Intercepted by the alert pair');
    outPairHome();
  } else if (!tg || tg.gone || tg.res || now > p.fuel || rdOut(p)) {
    p.gone = true;
    outPairHome();
    if (tg && !tg.res) {
      delete tg.chase;
      toast('ALERT PAIR RETURNING · TARGET NOT CAUGHT');
    }
  }
}
function rdTick() {
  const now = Date.now(),
    dt = Math.min(5, (now - rdT) / 1000);
  rdT = now;
  if (!RD().on || !qualRuns('air') || isLocked()) return;
  rdPairTick(now, dt);
  for (const c of rdWx) {
    c.x += dt * 0.05;
    if (c.x - c.r > 100) Object.assign(c, { x: -c.r, y: rnd(5, 90) });
  }
  for (const t of rdAll()) {
    if (now - (t.tr || 0) < 2500) continue;
    t.tr = now;
    (t.trail ||= []).unshift([t.x, t.y]);
    t.trail.length = Math.min(t.trail.length, 6);
  }
  for (const t of rdLive()) {
    rdMove(t, dt);
    if ((t.kind === 'clutter' && now > t.life) || (t.kind === 'veil' && !rdHot()) || rdOut(t)) {
      t.gone = true;
      if (!t.res && ['stray', 'drone', 'spoof'].includes(t.kind)) rdOutcome(t, 'left');
      continue;
    }
    if (t.res) continue;
    if (t.kind === 'stray' && !t.radioed && rdHot() && rdInRange(t)) rdOutcome(t, 'exposed');
    if ((t.kind === 'drone' || t.kind === 'spoof') && rdNm(t) < 3) rdOutcome(t, 'breach');
  }
  if (now > rdNext && rdLive().length < 7) {
    rdSpawn(rdPickKind());
    rdNext = now + (rdMode() === 'sim' ? rnd(8, 14) : rnd(18, 32)) * 1000;
  }
  rdDraw();
}
// what happens to a track nobody dealt with
function rdOutcome(t, how) {
  t.res = { cls: '', act: 'missed', ok: false };
  if (how === 'left') return;
  t.gone = how === 'breach';
  const note = how === 'breach' ? 'Overflew the VANTA-3 runway' : 'Crossed the active range';
  if (rdMode() !== 'live') {
    toast(`${t.id}: MISSED · ${note.toUpperCase()}`);
    return qualScore('air', false, `${t.cs || t.id}: missed. ${note}. ${RADAR_KINDS[t.kind].why}`);
  }
  RD().bad++;
  RD().log.unshift({ at: zNow(), tk: t.id, cs: t.cs, act: 'missed', ok: false, note });
  if (how === 'breach') rdInfraction('Unidentified drone overflew VANTA-3 on your watch');
  if (how === 'exposed') rdInfraction('Civilian aircraft crossed an active range on your watch');
  storyEvent('radar:' + how);
  save();
}
function rdInfraction(what) {
  deskStrike('air');
  progress.infractions.unshift({ at: zNow(), what });
  logAccess('INFRACTION', 'Air Watch', { src: 'SECURITY OFFICE', flag: what });
  storyEvent('infraction:' + progress.infractions.length);
}

// ---------- your decisions ----------
// open the guard frequency: the track answers, or does not
function rdRadio(t) {
  if (t.talk) return;
  const k = !t.ahead && RADAR_TALK[t.kind]?.(t.cs);
  t.talk = [['them', k ? k.open : RADAR_NO_REPLY]];
  t.opts = k ? k.opts : null;
  logAccess('RADIO', t.id + ' on guard', { src: 'AIR WATCH' });
}
function rdTalk(t, i) {
  const o = t.opts?.[i];
  if (!o) return;
  t.talk.push(['you', o[0]], ['them', o[1]]);
  t.opts = null;
  if (o[2] === 'turn') {
    t.radioed = true;
    t.cs = 'CESSNA 4KD';
    t.hdg = 330;
  }
  if (o[2] === 'lie') {
    t.lied = true;
    t.talk.push(['note', `The radar shows ${t.alt} ft and ${t.spd} knots. It is not what it says it is.`]);
  }
}
// launch the alert pair at a track; you steer it by tapping the scope
function rdLaunch(t) {
  const b = RADAR_MAP.base;
  rdTracks.push({
    id: 'AP' + (progress.radar.seq = ++rdSeq),
    kind: 'pair',
    cs: 'ALERT 1',
    x: b.x,
    y: b.y,
    hdg: rdBearing(b, t),
    want: rdBearing(b, t),
    spd: RADAR_PAIR.spd,
    alt: 15000,
    target: t.id,
    fuel: Date.now() + (RADAR_PAIR.fuel / RADAR_TIMEX) * 1000
  });
  t.chase = true;
  logAccess('RANGE', `${t.id} SCRAMBLE`, { src: 'AIR WATCH' });
  toast('ALERT PAIR AIRBORNE · TAP THE SCOPE TO STEER THEM');
}
function rdResolve(t, act, cls) {
  const k = RADAR_KINDS[t.kind];
  let ok = cls === k.cls && k.acts.includes(act);
  // a stray only counts as dealt with once you have talked it round
  if (t.kind === 'stray' && act === 'log' && !t.radioed) ok = false;
  // closing the range is right when something you have not cleared is about to cross into it
  if (act === 'close')
    ok = rdHot() && !['veil', 'ghost'].includes(t.kind) && (rdInRange(t) || rdHeadingIn(t)) && !t.radioed;
  if (act === 'close' && ok) cls = cls || k.cls;
  // a right intercept is only half the job: the pair has to catch it
  if (act === 'intercept' && ok) {
    if (!rdPair()) rdLaunch(t);
    else toast('THE ALERT PAIR IS ALREADY UP');
    return rdDraw(true);
  }
  rdGrade(t, act, cls, ok);
}
function rdGrade(t, act, cls, ok, note) {
  const k = RADAR_KINDS[t.kind];
  t.res = { cls, act, ok };
  logAccess('RANGE', `${t.id} ${act.toUpperCase()}`, { src: 'AIR WATCH', ...(ok ? {} : { flag: 'Wrong call' }) });
  if (act === 'close' && ok) t.hdg = (t.hdg + 180) % 360;
  if (rdMode() !== 'live') {
    toast(ok ? `${t.id}: CORRECT` : `${t.id}: WRONG · IT WAS ${k.name.toUpperCase()}`);
    const an = RADAR_ACTS.find(x => x[0] === act)?.[1] || act;
    qualScore('air', ok, `${t.cs || t.id}: ${an}.${ok ? '' : ` It was: ${k.name.toLowerCase()}. ${k.why}`}`);
    return rdDraw(true);
  }
  RD()[ok ? 'ok' : 'bad']++;
  RD().log.unshift({ at: zNow(), tk: t.id, cs: t.cs, cls, act, ok, note: note || k.name });
  RD().log.length = Math.min(RD().log.length, 40);
  if (act === 'intercept' && t.kind === 'veil') {
    rdInfraction('Intercept ordered into an active compartmented range');
    storyEvent('radar:veil');
  } else if (act === 'intercept' && !ok) storyEvent('radar:scramble');
  if (act === 'close' && !ok) storyEvent('radar:closed');
  if (act === 'report' && t.kind === 'ghost') {
    storyEvent('radar:ghost');
    // eleven minutes after it was "first seen", the real aircraft flies the same line
    const twin = { ...t };
    setTimeout(() => {
      const r = rdSpawn('civil');
      Object.assign(r, { x: twin.x, y: twin.y, hdg: twin.hdg, cs: twin.cs, sq: twin.sq, alt: twin.alt });
    }, 660000);
  }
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
    y2 = t.y - Math.cos(h) * v;
  const trail = (t.trail || [])
    .map(([x, y], i) => `<circle class="tr" cx="${x}" cy="${y}" r="0.45" opacity="${(0.6 - i * 0.09).toFixed(2)}"/>`)
    .join('');
  if (t.kind === 'pair')
    return `<g class="rd-tk pair">${trail}<path d="M${t.x} ${t.y - 1.8}l1.4 3h-2.8z" transform="rotate(${t.hdg} ${t.x} ${t.y})"/><line x1="${t.x}" y1="${t.y}" x2="${x2}" y2="${y2}"/>${t.aim ? `<line class="aim" x1="${t.x}" y1="${t.y}" x2="${t.aim.x}" y2="${t.aim.y}"/><circle class="aim" cx="${t.aim.x}" cy="${t.aim.y}" r="1.2"/>` : ''}<text x="${t.x + 2}" y="${t.y + 3.5}">${t.cs}</text></g>`;
  const c = t.res ? (t.res.ok ? 'ok' : 'bad') : t.chase ? 'chase' : t.ahead ? 'ghost' : 'new',
    sh = RD_CLS_SHAPE[t.res?.cls] || 'ci',
    warn = !t.chase && (rdClosing(t) || rdEntering(t));
  const g =
    sh === 'sq'
      ? `<rect x="${t.x - 1.1}" y="${t.y - 1.1}" width="2.2" height="2.2"/>`
      : sh === 'dia'
        ? `<path d="M${t.x} ${t.y - 1.5}l1.5 1.5-1.5 1.5-1.5-1.5z"/>`
        : `<circle cx="${t.x}" cy="${t.y}" r="1.1"/>`;
  const B = RADAR_MAP.base,
    sel = rdSel === t.id,
    db2 = (t.alt ? String(Math.round(t.alt / 100)).padStart(3, '0') : '---') + ' ' + Math.round(t.spd / 10),
    // where it will be in 90 seconds on the scope
    ahead = (t.spd / 3600 / RADAR_NM) * RADAR_TIMEX * 90,
    pred =
      sel && !t.res && t.spd > 0
        ? `<line class="rd-pred${warn ? ' warn' : ''}" x1="${t.x}" y1="${t.y}" x2="${(t.x + Math.sin(h) * ahead).toFixed(2)}" y2="${(t.y - Math.cos(h) * ahead).toFixed(2)}"/>`
        : '';
  // the echo brightens as the sweep passes its bearing, then fades until the next turn
  const paint = `animation-delay:-${Math.round((Date.now() - (rdBearing(B, t) / 360) * RD_SWEEP + RD_SWEEP * 10) % RD_SWEEP)}ms`;
  return `${sel ? `<g class="rd-brg"><line x1="${B.x}" y1="${B.y}" x2="${t.x}" y2="${t.y}"/><text x="${(B.x + t.x) / 2 + 1}" y="${(B.y + t.y) / 2}">${String(Math.round(rdBearing(B, t))).padStart(3, '0')}° ${rdNm(t)} NM</text></g>` : ''}${pred}<g class="rd-tk ${c}${sel ? ' sel' : ''}" data-rtk="${t.id}" style="${paint}">${warn ? `<circle class="thr" cx="${t.x}" cy="${t.y}" r="2.6"/>` : ''}${trail}<circle class="hit" cx="${t.x}" cy="${t.y}" r="3.5"/><line x1="${t.x}" y1="${t.y}" x2="${x2}" y2="${y2}"/>${g}<line class="ld" x1="${t.x + 0.9}" y1="${t.y - 0.9}" x2="${t.x + 2.3}" y2="${t.y - 2.3}"/><text x="${t.x + 2.5}" y="${t.y - 3}">${esc(t.cs || t.id)}</text><text class="db2" x="${t.x + 2.5}" y="${t.y - 0.6}">${db2}</text></g>`;
}
const rdAll = () => rdTracks.filter(t => !t.gone);
const RD_SWEEP = 4000; // one turn of the antenna, ms
function rdScope() {
  const M = RADAR_MAP,
    r = M.range,
    m = M.moa,
    [[ax, ay], [bx, by]] = M.airway;
  const ticks = Array.from({ length: 36 }, (_, i) => {
    const a = (i * 10 * Math.PI) / 180,
      r1 = i % 3 ? 47.6 : 46.6;
    const [sx, sy, ex, ey] = [Math.sin(a) * r1, -Math.cos(a) * r1, Math.sin(a) * 48.6, -Math.cos(a) * 48.6].map(v =>
      (50 + v).toFixed(2)
    );
    return `<line class="tick" x1="${sx}" y1="${sy}" x2="${ex}" y2="${ey}"/>${i % 3 ? '' : `<text class="brg" x="${(50 + Math.sin(a) * 44.6).toFixed(2)}" y="${(50.8 - Math.cos(a) * 44.6).toFixed(2)}">${i ? String(i * 10).padStart(3, '0') : 'N'}</text>`}`;
  }).join('');
  return `<div class="zp-wrap rd-zp"><svg class="rd-scope${rdPair() ? ' steer' : ''}" ${zpAttrs('scope', 0, 0, 100, 100)} aria-label="Radar scope">
 <defs><radialGradient id="rd-wxg"><stop offset="0" stop-color="#3b8f5a" stop-opacity=".45"/><stop offset=".6" stop-color="#2a6b44" stop-opacity=".22"/><stop offset="1" stop-color="#2a6b44" stop-opacity="0"/></radialGradient>
 <pattern id="rd-hatch" width="2" height="2" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="2" stroke="#e8705a" stroke-width=".35" stroke-opacity=".45"/></pattern></defs>
 <path class="land" d="${M.coast} L100 100 L100 0 Z"/>
 <g class="terr">${[0, 1, 2, 3].map(i => `<ellipse cx="78" cy="24" rx="${16 - i * 4}" ry="${9 - i * 2.2}" transform="rotate(-28 78 24)"/>`).join('')}${[0, 1, 2].map(i => `<ellipse cx="74" cy="82" rx="${11 - i * 3.5}" ry="${6 - i * 1.8}" transform="rotate(15 74 82)"/>`).join('')}</g>
 <text class="lbl terr-l" x="80" y="13">KARST RIDGE 1240 m</text><path class="riv" d="M100 63 C88 60 82 66 72 62 S58 56 52 52"/>
 <path class="road" d="M50 50 L36 46 L24 44 M50 50 L58 70 L62 100"/><rect class="town" x="22" y="42.6" width="3" height="2.6"/><text class="lbl" x="22" y="41.6">ASKE</text>
 <g class="rd-wx">${rdWxSvg()}</g>
 <circle class="ring" cx="50" cy="50" r="15"/><circle class="ring" cx="50" cy="50" r="30"/><circle class="ring" cx="50" cy="50" r="45"/>
 ${[15, 30, 45].map((r, i) => `<text class="rng" x="${(50 + r * 0.72).toFixed(1)}" y="${(50 + r * 0.72).toFixed(1)}">${(i + 1) * 20}${i === 2 ? ' NM' : ''}</text>`).join('')}${ticks}
 <path class="coast" d="${M.coast}"/><text class="lbl sea" x="3" y="6">SEA</text>
 <line class="airway" x1="${ax}" y1="${ay}" x2="${bx}" y2="${by}"/><text class="lbl" x="${ax + 4}" y="${ay - 1.5}">J-19</text>
 <rect class="moa" x="${m.x}" y="${m.y}" width="${m.w}" height="${m.h}"/><text class="lbl" x="${m.x + 1}" y="${m.y + 3}">${m.name}</text><text class="lbl sub" x="${m.x + 1}" y="${m.y + 5.4}">TRAINING AREA</text>
 <circle class="range${rdHot() ? ' hot' : ''}" cx="${r.x}" cy="${r.y}" r="${r.r}"/><text class="lbl rng-st" x="${r.x - 6}" y="${r.y + r.r - 4.4}">${rdRangeTxt()}</text><text class="lbl sub" x="${r.x - 6}" y="${r.y + r.r - 2}">TEST RANGE</text>
 <circle class="met" cx="${M.met.x}" cy="${M.met.y}" r="0.8"/><text class="lbl" x="${M.met.x + 1.5}" y="${M.met.y + 1}">MET</text>
 <path class="base" d="M48 51.5l4-3"/><circle class="base-r" cx="50" cy="50" r="2.4"/><text class="lbl base" x="52.5" y="53">VANTA-3</text>
 <g class="rd-sweep" style="animation-delay:-${Date.now() % RD_SWEEP}ms"><path class="glow" d="M50 50 L50 1.5 A48.5 48.5 0 0 0 33.4 4.5 Z"/><line x1="50" y1="50" x2="50" y2="1.5"/></g>
 <g class="rd-tracks">${rdAll().map(rdTrackSvg).join('')}</g></svg>${zpCtl('scope')}</div>`;
}
const rdRangeTxt = () => `${RADAR_MAP.range.name} ${rdHot() ? 'HOT ' : 'COLD '}${rdLeft()}`;
// the status line over the scope: the range, the alert pair, what needs you
function rdHud() {
  const p = rdPair(),
    warn = rdLive().filter(t => !t.chase && (rdClosing(t) || rdEntering(t))).length,
    open = rdLive().filter(t => !t.res).length;
  return `<span class="${rdHot() ? 'hot' : ''}">R-4808 ${rdHot() ? 'HOT' : 'COLD'} · ${rdHot() ? 'cold' : 'hot'} in ${rdLeft()}</span><span>${open} to identify</span><span class="${p ? 'up' : ''}">Alert pair: ${p ? 'AIRBORNE' : stormOn() ? 'grounded (storm)' : 'ready'}</span>${warn ? `<span class="warn">⚠ ${warn} need a look</span>` : ''}`;
}
// the map key: what each line, box and colour on the scope means
function rdKey() {
  const sw = (cls, svg) => `<svg class="rd-sw ${cls}" viewBox="0 0 10 10" aria-hidden="true">${svg}</svg>`;
  const k = [
    [
      sw('base', '<circle cx="5" cy="5" r="2"/>'),
      'VANTA-3',
      'The airfield you guard. Nothing unknown may reach it low.'
    ],
    [
      sw('airway', '<line x1="0" y1="7" x2="10" y2="3"/>'),
      'J-19',
      'The airway: a fixed route along the coast. Airliners on it are high, fast and expected.'
    ],
    [
      sw('moa', '<rect x="1" y="1" width="8" height="8"/>'),
      'SABLE',
      'Military training area. The VANTA-3 trainers circle in here.'
    ],
    [
      sw('range' + (rdHot() ? ' hot' : ''), '<circle cx="5" cy="5" r="4"/>'),
      `R-4808 · now ${rdHot() ? 'HOT' : 'cold'}`,
      'Weapons test range. HOT (red) means a secret test is running: whatever flies inside is cleared, so leave it. Cold means empty. Close the range only when something uncleared is about to fly in.'
    ],
    [
      sw('met', '<circle cx="5" cy="5" r="1.5"/>'),
      'MET',
      'Coastal Met. Launches weather balloons: slow, climbing, drifting east.'
    ],
    [sw('wx', '<circle cx="5" cy="5" r="4"/>'), 'Green haze', 'Rain cells drifting in off the sea.'],
    [sw('ring', '<circle cx="5" cy="5" r="4"/>'), 'Rings', '20, 40 and 60 NM from VANTA-3. One NM is 1.85 km.'],
    [
      sw('tk', '<circle cx="5" cy="5" r="1.6"/><line x1="5" y1="5" x2="9" y2="1"/>'),
      'Track',
      'Something the radar sees. The line points where it is going. Its label: callsign, then height in hundreds of feet and speed in tens of knots (370 46 = 37,000 ft, 460 knots).'
    ],
    [
      sw('thr', '<circle cx="5" cy="5" r="3.5"/>'),
      'Pulsing ring',
      'Low and heading for VANTA-3, or about to fly into the HOT range. Look at it now.'
    ],
    [
      `<span class="rd-dots"><i class="new"></i><i class="ok"></i><i class="bad"></i><i class="chase"></i><i class="ghost"></i></span>`,
      'Colours',
      'Yellow: not dealt with. Green: right call. Red: wrong call or missed. Orange: the alert pair is chasing it. Violet: its time is wrong.'
    ]
  ];
  return `<details class="rd-key"${rdKeyOpen ? ' open' : ''}><summary>Map key: what is what</summary><ul>${k.map(([s, n, d]) => `<li>${s}<b>${n}</b> ${d}</li>`).join('')}</ul></details>`;
}
const rdWxSvg = () =>
  rdWx.map(c => `<circle cx="${c.x.toFixed(1)}" cy="${c.y}" r="${c.r}" fill="url(#rd-wxg)"/>`).join('');
const rdAltTxt = t =>
  t.alt
    ? t.alt >= 18000
      ? 'FL' + String(Math.round(t.alt / 100)).padStart(3, '0')
      : t.alt.toLocaleString('en') + ' ft'
    : 'no height';
const rdFmt = t => [
  ['Squawk', t.sq || 'none'],
  ['Altitude', rdAltTxt(t)],
  ['Speed', t.spd + ' kt'],
  ['Heading', String(Math.round(t.hdg)).padStart(3, '0') + '°'],
  ['From VANTA-3', `${String(Math.round(rdBearing(RADAR_MAP.base, t))).padStart(3, '0')}° · ${rdNm(t)} NM`],
  ['Zone', rdZone(t)],
  ['Flight plan', t.plan ? 'On file: ' + t.cs : 'None on file'],
  ['First seen', zAt(t.born + (t.ahead ? 660000 : 0)) + (t.ahead ? ' (ahead of the radar clock)' : '')]
];
function rdLiveHtml() {
  const t = rdTracks.find(x => x.id === rdSel && !x.gone);
  return t ? spec(rdFmt(t)) : '';
}
function rdTalkHtml(t) {
  if (!t.talk) return '';
  return `<div class="rd-talk">${t.talk.map(([w, s]) => `<p class="${w}">${w === 'you' ? '<b>You:</b> ' : w === 'them' ? `<b>${esc(t.cs || t.id)}:</b> ` : ''}${esc(s)}</p>`).join('')}${t.opts ? `<div class="rd-say-opts">${t.opts.map((o, i) => `<button data-rsay="${i}">${esc(o[0])}</button>`).join('')}</div>` : ''}</div>`;
}
const rdCuesHtml = t =>
  rdCues(t)
    .map(x => `<li>${esc(x)}</li>`)
    .join('');
function rdDetail() {
  const t = rdTracks.find(x => x.id === rdSel && !x.gone);
  if (!t)
    return `<div class="rd-detail none"><b>Pick a track</b><p class="muted small">Tap or click a track on the scope or its strip. Check its squawk, height, speed and zone against <b>Plans & notices</b>, talk to it on guard if you need to, then identify it and decide.</p></div>`;
  const k = RADAR_KINDS[t.kind];
  return `<div class="rd-detail"><div class="label">TRACK ${t.id}${t.res ? ' · DEALT WITH' : t.chase ? ' · ALERT PAIR CHASING' : ''}</div><h3>${esc(t.cs || 'NO CALLSIGN')}</h3>${t.res ? '' : `<div class="rd-cues"><div class="label">WHAT THE RADAR TELLS YOU</div><ul>${rdCuesHtml(t)}</ul></div>`}<div class="rd-live">${rdLiveHtml()}</div>
 ${rdTalkHtml(t)}
 ${
   t.res
     ? `<p class="rd-res ${t.res.ok ? 'ok' : 'bad'}">${t.res.ok ? '✓ Correct.' : '✗ Wrong call.'} It was: ${esc(k.name)}.</p>`
     : t.chase
       ? `<p class="rd-res chase">The alert pair is after it. Tap the scope to point them where it is going.</p>`
       : `<div class="toolbar">${t.talk ? '' : `<button data-rradio="${t.id}">📻 Call on guard</button>`}${evPinBtn('track', (t.cs || 'No identity') + ' · ' + t.id, `Squawk ${t.sq || 'none'} · ${t.spd} kt · ${rdZone(t)}`, '2031-01-28 ' + zAt(t.born).slice(0, 5), t.ahead ? 'ghost' : '')}</div>
 <label class="rd-cls">Identify <select data-rcls>${RADAR_CLASSES.map(([v, n]) => `<option value="${v}">${n}</option>`).join('')}</select></label>
 <div class="rd-acts">${RADAR_ACTS.map(([a, n, why]) => `<button class="${a === 'log' ? 'action' : a === 'intercept' ? 'danger' : ''}" data-ract="${a}">${n}<small>${esc(why)}</small></button>`).join('')}</div>`
 }</div>`;
}
// the strip board: Pending (new), Watching (you moved it there), Done (dealt with, still on the scope)
function rdStrip(t) {
  const st = t.res ? (t.res.ok ? ' ok' : ' bad') : t.chase ? ' chase' : '';
  return `<div class="rd-strip${rdSel === t.id ? ' on' : ''}${st}" data-rtk="${t.id}" data-strip="${t.id}"><b>${esc(t.cs || 'no callsign')}</b><span>${t.sq || '----'}</span><span>${t.alt ? rdAltTxt(t).replace(' ft', '') : '----'}</span><span>${t.spd} kt</span><small>${t.id} · ${rdNm(t)} NM · ${esc(rdZone(t))}</small>${t.res ? '' : `<button class="rd-mv" data-rbay="${t.id}" title="${t.bay === 'watch' ? 'Back to Pending' : 'Move to Watching'}">${t.bay === 'watch' ? '↑' : '↓'}</button>`}</div>`;
}
function rdStrips() {
  const L = rdLive(),
    bay = (k, n, list) =>
      `<div class="rd-bay" data-bay="${k}"><h4>${n} <small>${list.length}</small></h4>${list.map(rdStrip).join('') || '<p class="muted small">Empty.</p>'}</div>`;
  return (
    '<div class="rd-strip-h"><span>Callsign</span><span>Squawk</span><span>Height</span><span>Speed</span></div>' +
    bay(
      'new',
      'Pending',
      L.filter(t => !t.res && t.bay !== 'watch')
    ) +
    bay(
      'watch',
      'Watching',
      L.filter(t => !t.res && t.bay === 'watch')
    ) +
    bay(
      'done',
      'Done',
      L.filter(t => t.res)
    )
  );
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
 <li><b>R-4808</b> ${rdHot() ? `HOT (a test is running) until ${flip}Z` : `cold (no test), next hot ${flip}Z`}. Surface to unlimited. Purpose withheld (compartmented). Traffic inside the range while active is cleared by the range; do not intercept.</li>
 <li><b>Coastal Met</b> releases weather balloons hourly. Slow, drifting east, climbing, no transponder.</li>
 <li><b>Anomalous propagation</b> likely along the coast tonight: false echoes that jump about and vanish.</li>
 <li><b>VANTA-3</b> airfield: no overflight below 3,000 ft. Unidentified traffic heading for the runway is to be intercepted.</li>
 <li><b>Transponders</b> can be copied. An airliner's code on something low and slow is not an airliner: ask it its altitude.</li></ul>
 <h3>Flight plans on file</h3><ul>${civ.map(c => `<li><b>${esc(c)}</b> airliner, J-19, FL330–FL390, squawk 1000–5777</li>`).join('')}</ul>
 <h3>Military sorties</h3><ul>${RADAR_MIL.map(c => `<li><b>${esc(c)}</b> SABLE training area, 8,000–22,000 ft, squawk 4xxx</li>`).join('')}</ul>
 <h3>Squawk codes</h3><ul><li><b>7000</b> light aircraft flying by sight, no flight plan needed. Call it on guard if it is heading somewhere it should not be.</li><li><b>none</b> no transponder: balloons, clutter, drones, and what flies in R-4808.</li></ul>
 <h3>The alert pair</h3><ul><li>Scramble only what is heading for the runway and is not what it says. Once they are airborne, <b>tap the scope</b> to give them a heading; they turn hard but not instantly, and have about five scope minutes of fuel.</li></ul></div>`;
}
function rdLogHtml() {
  const L = RD().log;
  return `<div class="rd-log">${L.length ? L.map(e => `<div class="${e.ok ? 'ok' : 'bad'}"><small>${esc(e.at)}</small> <b>${esc(e.tk)}</b> ${esc(e.cs || '')} · ${esc(e.act)} ${e.ok ? '✓' : '✗'}<span class="muted"> ${esc(e.note)}</span></div>`).join('') : '<p class="muted small">Nothing logged this watch.</p>'}</div>`;
}
function rdTiers() {
  return `<div class="rd-tiers"><p class="muted small">Facility controls are issued in order: each tier needs a case rank and the tier before it, then a qualification.</p>${RADAR_TIERS.map(
    ([n, name, what]) => {
      const app = { 1: 'radar', 2: 'site', 3: 'out', 4: 'cmd', 5: 'kes' }[n],
        q = { 1: 'air', 2: 'site', 3: 'out', 4: 'cmd', 5: 'kes' }[n],
        has = qualOpen(q);
      return `<div class="rd-tier${has ? ' on' : ''}"><b>Tier ${n} · ${esc(name)}</b><p>${esc(what)}</p><small>${has ? `${qualMode(q) === 'live' ? 'Issued' : 'Qualify'}: <button class="rec-link" data-open="${app}">${apps[app][0]} →</button>` : 'Needs: ' + qualMissing(q).filter(Boolean).join(' · ')}</small></div>`;
    }
  ).join('')}</div>`;
}
const rdSteerTxt = p =>
  `ALERT 1 airborne · heading ${String(Math.round(p.want)).padStart(3, '0')}° · tap the scope to steer`;
function radarApp() {
  const m = rdMode();
  if (m === 'rank')
    return `<div class="pad rd-closed">${header('VANTA-3 / AIR WATCH', 'Air Watch')}${qualClosed('air')}${rdTiers()}</div>`;
  if (m === 'gate') return qualGate('air');
  const tabs = [
    ['scope', 'Scope'],
    ['notes', 'Plans & notices'],
    ['log', 'Watch log'],
    ['tiers', 'Controls']
  ];
  const r = RD(),
    p = rdPair();
  return `<div class="radar">${qualBanner('air')}<div class="rd-top"><div><small>VANTA-3 / AIR WATCH · 60 NM</small><b>${m === 'sim' ? 'SIMULATOR' : r.on ? 'ON WATCH' : 'OFF WATCH'}</b></div>${m === 'live' ? `<span class="rd-score">${r.ok} right · ${r.bad} wrong</span><button data-rwatch>${r.on ? 'Hand over the watch' : 'Take the watch'}</button>` : ''}</div>
 <div class="toolbar apptabs">${tabs.map(([k, n]) => `<button data-rtab="${k}" class="${rdTab === k ? 'on' : ''}">${n}</button>`).join('')}</div>
 ${
   rdTab === 'notes'
     ? rdNotices()
     : rdTab === 'log'
       ? rdLogHtml()
       : rdTab === 'tiers'
         ? rdTiers()
         : `<div class="rd-split"><div class="rd-scopebox"><div class="rd-hud">${rdHud()}</div>${rdScope()}${p ? `<div class="rd-steer">${rdSteerTxt(p)}</div>` : ''}</div><aside>${rdKey()}<div class="rd-strips">${rdStrips()}</div>${rdDetail()}</aside></div>`
 }</div>`;
}
// redraw the moving parts only, so the controls keep their state; full=true redraws the whole app
function rdDraw(full) {
  const w = windows.get('radar');
  if (!w) return;
  if (full || !w.querySelector('.rd-tracks')) return rdTab === 'scope' || full ? refreshApp('radar') : null;
  const p = rdPair(),
    st = w.querySelector('.rd-steer');
  if (!!st !== !!p) return refreshApp('radar');
  if (st) st.textContent = rdSteerTxt(p);
  w.querySelector('.rd-tracks').innerHTML = rdAll().map(rdTrackSvg).join('');
  w.querySelector('.rd-wx').innerHTML = rdWxSvg();
  w.querySelector('.rd-scope').classList.toggle('steer', !!p);
  w.querySelector('.rd-scope .range')?.classList.toggle('hot', rdHot());
  const rs = w.querySelector('.rng-st'),
    hud = w.querySelector('.rd-hud');
  if (rs) rs.textContent = rdRangeTxt();
  if (hud) hud.innerHTML = rdHud();
  if (!rdDrag) w.querySelector('.rd-strips').innerHTML = rdStrips();
  const live = w.querySelector('.rd-live');
  if (live) live.innerHTML = rdLiveHtml();
  const cu = w.querySelector('.rd-cues ul'),
    ct = cu && rdTracks.find(x => x.id === rdSel && !x.gone && !x.res),
    ch = ct && rdCuesHtml(ct);
  // only when a hint changes, so a tapped definition is not wiped every second
  if (ch && cu.dataset.h !== ch) ((cu.innerHTML = ch), (cu.dataset.h = ch), markTerms(cu.closest('.rd-cues')));
  else if (rdSel && rdTracks.find(x => x.id === rdSel)?.gone) refreshApp('radar');
}
function rdMoveBay(id, bay) {
  const t = rdTracks.find(x => x.id === id);
  if (t && !t.res && bay) t.bay = bay;
  rdDraw(true);
}

// steer the alert pair: a tap on the scope points them at that spot
document.addEventListener('click', e => {
  const s = e.target.closest?.('.rd-scope'),
    p = s && rdPair(); // a tap on a track steers too: players tap the drone they are chasing
  if (!p || e.target.closest(`[data-rtk="${p.id}"]`)) return;
  const q = zpPoint(s, e.clientX, e.clientY),
    at = { x: +q.x.toFixed(1), y: +q.y.toFixed(1) };
  p.want = rdBearing(p, at);
  p.aim = at;
  rdDraw();
});
// remember whether the map key is open across redraws (toggle does not bubble)
document.addEventListener(
  'toggle',
  e => {
    if (!e.target.matches?.('.rd-key') || rdKeyOpen === e.target.open) return;
    rdKeyOpen = e.target.open;
    RD().keyShut = !rdKeyOpen;
    save();
  },
  true
);
// drag a strip between bays with a mouse; on touch, the arrow button moves it
document.addEventListener('pointerdown', e => {
  const s = e.target.closest?.('.rd-strip');
  if (!s || e.pointerType !== 'mouse' || e.target.closest('button')) return;
  rdDrag = { id: s.dataset.strip, el: s, x: e.clientX, y: e.clientY, moved: false };
});
document.addEventListener('pointermove', e => {
  if (!rdDrag?.el) return;
  const dx = e.clientX - rdDrag.x,
    dy = e.clientY - rdDrag.y;
  if (!rdDrag.moved && Math.hypot(dx, dy) < 6) return;
  rdDrag.moved = true;
  rdDrag.el.classList.add('drag');
  rdDrag.el.style.transform = `translate(${dx}px,${dy}px)`;
});
document.addEventListener('pointerup', e => {
  const d = rdDrag;
  if (!d?.el) return;
  rdDrag = null;
  if (!d.moved) return;
  d.el.style.pointerEvents = 'none';
  const bay = document.elementFromPoint(e.clientX, e.clientY)?.closest('.rd-bay')?.dataset.bay;
  // the click that ends a drag is not a selection
  rdDrag = { skip: true };
  setTimeout(() => (rdDrag = null), 0);
  rdMoveBay(d.id, bay === 'watch' || bay === 'new' ? bay : '');
});

document.addEventListener('click', e => {
  if (rdDrag?.skip) return;
  const mv = e.target.closest('[data-rbay]');
  if (mv) {
    const t = rdTracks.find(x => x.id === mv.dataset.rbay);
    return t && rdMoveBay(t.id, t.bay === 'watch' ? 'new' : 'watch');
  }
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
  const say = e.target.closest('[data-rsay]');
  if (say) {
    rdTalk(t, +say.dataset.rsay);
    return refreshApp('radar');
  }
  const a = e.target.closest('[data-ract]');
  if (a && !t.chase) {
    const cls = windows.get('radar')?.querySelector('[data-rcls]')?.value || '';
    if (!cls && a.dataset.ract !== 'close') return toast('IDENTIFY THE TRACK FIRST');
    if (a.dataset.ract === 'intercept' && stormOn())
      return toast('ALERT PAIR GROUNDED: STORM OVER VANTA-3. LOG IT OR CLOSE THE RANGE.');
    rdResolve(t, a.dataset.ract, cls);
  }
});
// taking the watch: a few ordinary tracks so the scope is never empty
function rdStart() {
  if (rdLive().length) return;
  for (const k of ['civil', 'mil', 'balloon', 'clutter']) rdSpawn(k);
  rdNext = Date.now() + (rdMode() === 'sim' ? 5000 : 15000);
}
window.addEventListener('load', () => {
  // once qualified, opening the app takes the watch
  const oa = openApp;
  openApp = function (id) {
    const r = oa(id);
    if (id === 'radar' && qualRuns('air') && !RD().on) {
      RD().on = true;
      rdStart();
      save();
      refreshApp('radar');
    }
    return r;
  };
  if (RD().on && qualRuns('air')) rdStart();
  setInterval(rdTick, 1000);
});
