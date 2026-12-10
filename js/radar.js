// Air Watch (app: radar): a live air picture over Outpost VANTA-3 and the coast. Tracks move while you do
// other work. Each one gets a flight strip you move between Pending, Watching and Done. Pick one, read its
// squawk, height, speed and zone against the flight plans and notices, radio it, identify it and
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
  rdStorm = null, // a storm cell crossing the scope: {x, y, r}
  rdStormNext = Date.now() + 120000,
  rdFx = null, // a moment on the scope: {k: 'launch' | 'tally' | 'landed', at, kind, cs}
  rdBoot = 0, // when the watch was taken: the scope spins up
  rdReport = null, // the end-of-watch report, shown after a hand-over
  rdMarking = null, // the track whose landing spot your next scope tap marks
  rdCf = {}, // conflicts seen this session, by the two track ids: {seen, lost, done}
  rdCfNow = [], // conflicts on the scope right now
  rdPhase = '', // rush, quiet or '' (normal)
  rdCallIn = null, // the call-in form open on a track: {id, cls, to, pf: [proofs]}
  rdBuild = null, // the radio call being built: {id, cs, ins, val}
  rdJet = null, // the fighter your scope taps steer, when the pair has split
  rdRwy = 0, // runway 27 is occupied until this time
  rdTxAt = 0, // a radio call going out: the scope shows it leaving VANTA-3
  rdVec = null, // an airliner's new heading being dragged out on the scope
  rdDrill = null, // a guided drill running: {id, i (step), t, b (its tracks), keep (the watch's tracks), on}
  rdWx = [
    { x: 8, y: 30, r: 9 },
    { x: 70, y: 12, r: 6 }
  ]; // rain cells drifting in off the sea
const RD = () => progress.radar;
const ASKE = { x: 23.5, y: 44 };
const rdInStorm = t => !!rdStorm && rdDist(t, rdStorm) < rdStorm.r;
// no take-off in a storm: the shared storm front, or a cell over the airfield
const rdGrounded = () => stormOn() || rdInStorm(RADAR_MAP.base);
const rdMode = () => (rdDrill ? 'drill' : qualMode('air'));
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
  !t.landing &&
  t.kind !== 'vip' &&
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
const rdMs = ms => {
  const s = Math.max(0, Math.round(ms / 1000));
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
};
const rdSnd = k => audioOn && snd.play(k);
// hints fade as you earn your stripes: all of them, then only the urgent ones, then only when you ask
const rdHintLvl = () => (rdMode() !== 'live' ? 0 : RD().ok < 15 ? 0 : RD().ok < 40 ? 1 : 2);
// the evening rush, a normal spell and a quiet one, eight minutes each; live watches only
const rdPhaseNow = (t = Date.now()) =>
  rdMode() !== 'live' ? '' : ['rush', '', 'quiet'][Math.floor(t / RADAR_RUSH_MS) % 3];
const rdPhaseLeft = () => rdMs((Math.floor(Date.now() / RADAR_RUSH_MS) + 1) * RADAR_RUSH_MS - Date.now());
// separation: airliners at the same height heading into each other
const RD_SEP_KINDS = ['civil', 'nordo', 'hijack', 'ghost'];
const rdV = t => (t.spd / 3600 / RADAR_NM) * RADAR_TIMEX; // scope units per second
// closest approach of two tracks on their present headings: [seconds from now, scope units apart then]
function rdCpa(a, b) {
  const h = t => (t.hdg * Math.PI) / 180,
    vx = Math.sin(h(b)) * rdV(b) - Math.sin(h(a)) * rdV(a),
    vy = Math.cos(h(a)) * rdV(a) - Math.cos(h(b)) * rdV(b),
    dx = b.x - a.x,
    dy = b.y - a.y,
    s = Math.max(0, Math.min(RADAR_SEP.look, -(dx * vx + dy * vy) / (vx * vx + vy * vy || 1)));
  return [s, Math.hypot(dx + vx * s, dy + vy * s)];
}
function rdConflicts() {
  const L = rdLive().filter(t => RD_SEP_KINDS.includes(t.kind) && t.alt != null),
    out = [];
  for (let i = 0; i < L.length; i++)
    for (let j = i + 1; j < L.length; j++) {
      const [a, b] = [L[i], L[j]];
      if (Math.abs(a.alt - b.alt) >= 1000) continue;
      const [s, d] = rdCpa(a, b);
      if (d < RADAR_SEP.warn) out.push({ a, b, s, d });
    }
  return out;
}
const rdSayFl = n =>
  [...String(n)].map(d => 'zero one two three four five six seven eight nine'.split(' ')[d]).join(' ');
// what the radar tells you about a track, in plain words; facts only, never the answer.
// Each hint is [text, urgent]: the urgent ones stay longest as the hints fade.
function rdCues(t) {
  const c = [],
    add = (s, u) => c.push([s, !!u]);
  const sq = t.sq || '';
  add(t.plan ? `Flight plan on file as ${t.cs}: it was expected.` : 'No flight plan: nobody told us it was coming.');
  add(
    !sq
      ? 'No transponder. Balloons, rain or sea echoes, drones and the range test traffic have none.'
      : sq === '7000'
        ? 'Squawk 7000: a small private plane flying by sight.'
        : sq === '7700'
          ? 'Squawk 7700: MAYDAY. It is in serious trouble. Radio it now.'
          : sq === '7600'
            ? 'Squawk 7600: its radio has failed. It cannot hear you, and will fly its flight plan.'
            : sq === '7500'
              ? 'Squawk 7500: the hijack code.'
              : sq[0] === '4'
                ? `Squawk ${sq}: a military code.`
                : `Squawk ${sq}: an airliner code.`,
    ['7700', '7600', '7500'].includes(sq)
  );
  if (rdInRange(t))
    add(
      rdHot()
        ? 'Inside R-4808 while it is HOT: a secret test is running, and what flies in there is cleared by the range.'
        : 'Inside R-4808, but it is cold: no test now.'
    );
  else if (rdInMoa(t)) add('Inside SABLE, where the VANTA-3 trainers practise.');
  else if (rdOnAirway(t)) add('On the J-19 airway, where airliners fly.');
  else if (t.plan && sq[0] !== '4') add('Off the airway, away from its flight plan.');
  if (t.kind === 'loiter') add('Circling in one spot, again and again.');
  if (t.kind === 'swarm') add('Five echoes moving as one: a swarm. Two jets cannot shoot five.', 1);
  if (t.kind === 'jam') add('A bright line runs out along its bearing: something is filling the radar with noise.');
  if (rdInStorm(t)) add('Inside the storm: the radar can barely see it.', 1);
  if (t.landing)
    add(
      t.clr
        ? 'Cleared to land: on its way in to runway 27.'
        : 'Coming in to runway 27: clear it in the runway box when the runway is free.',
      1
    );
  if (t.alt == null) add('No height: nothing on board reports one.');
  else if (t.alt < 3000) add(`Low: ${t.alt} ft. Nothing may fly over VANTA-3 below 3,000 ft.`);
  if (t.spd > 700) add(`${t.spd} knots: faster than any airliner.`);
  else if (t.spd > 0 && t.spd < 40) add(`${t.spd} knots: barely moving, drifting with the wind.`);
  if (rdClosing(t)) add(`Heading for VANTA-3: about ${rdMin(t, rdDist(t, RADAR_MAP.base))} min out.`, 1);
  const n = rdEntering(t);
  if (n) add(`On this heading it flies into the HOT range in about ${rdMin(t, n)} min.`, 1);
  if (t.ahead) add('Its first-seen time is later than the radar clock. That should not be possible.', 1);
  if (t.dark) add('Its transponder went off as it crossed the coast.', 1);
  if (t.low) add('Dropped below the radar here, in the hills. This is where it was last seen.', 1);
  const cf = rdCfNow.find(x => x.a === t || x.b === t);
  if (cf) {
    const o = cf.a === t ? cf.b : cf.a;
    add(
      `CONFLICT: ${o.cs} is within 1,000 ft of its height and they close in ${rdMs(cf.s * 1000)}. Radio one of them to climb.`,
      1
    );
  }
  return c;
}

// ---------- tracks ----------
function rdSpawn(kind) {
  // two airliners at the same level from opposite ends of J-19: they meet head-on unless you climb one
  if (kind === 'conflict') {
    const a = rdSpawn('civil'),
      b = rdSpawn('civil'),
      [x, y] = RADAR_MAP.airway[a.x === RADAR_MAP.airway[0][0] ? 1 : 0];
    Object.assign(b, { x, y, hdg: (a.hdg + 180) % 360, alt: a.alt, cs: rdFreeCs() });
    return a;
  }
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
      cs: rdFreeCs(),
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
  } else if (kind === 'nordo' || kind === 'hijack') {
    const [A, B] = RADAR_MAP.airway.map(([x, y]) => ({ x, y })),
      back = Math.random() < 0.5,
      s = back ? B : A,
      e = back ? A : B;
    Object.assign(t, {
      x: s.x,
      y: s.y,
      hdg: rdBearing(s, e),
      spd: Math.round(rnd(430, 470)),
      alt: Math.round(rnd(33, 37)) * 1000,
      sq: kind === 'nordo' ? '7600' : '7500',
      cs: rdFreeCs(),
      plan: true,
      turnAt: Date.now() + rnd(25, 45) * 1000 // a hijacker turns off the airway after a while
    });
  } else if (kind === 'mayday') {
    let s;
    do {
      const b = rnd(0, 2 * Math.PI),
        d = rnd(20, 28);
      s = { x: 50 + Math.sin(b) * d, y: 50 - Math.cos(b) * d };
    } while (rdInRange(s));
    Object.assign(t, { ...s, hdg: rnd(0, 360), spd: 95, alt: 3500, sq: '7700', die: Date.now() + 240000 });
  } else if (kind === 'jam') {
    // a ship off the coast; the radar sees a bright line along its bearing
    Object.assign(t, { x: rnd(2, 7), y: rnd(20, 80), hdg: 180, spd: 6, life: Date.now() + 300000 });
  } else if (kind === 'loiter') {
    const R = RADAR_MAP.range,
      a = rnd(-1.2, 0.4);
    Object.assign(t, {
      cx: R.x + Math.sin(a) * (R.r + 6),
      cy: R.y - Math.cos(a) * (R.r + 6),
      a: 0,
      spd: 100,
      alt: 2500,
      sq: '7000',
      life: Date.now() + 300000
    });
    Object.assign(t, { x: t.cx, y: t.cy - 3, hdg: 90 });
  } else if (kind === 'smuggle') {
    // in low off the sea, for a farm strip in the hills
    const s = { x: rnd(0, 3), y: rnd(20, 85) },
      strip = pick(RADAR_STRIPS);
    Object.assign(t, { ...s, strip, hdg: rdBearing(s, strip), spd: 140, alt: 1500, sq: '7000' });
  } else if (kind === 'vip') {
    const s = { x: rnd(80, 98), y: rnd(1, 6) };
    Object.assign(t, {
      ...s,
      hdg: rdBearing(s, RADAR_MAP.base),
      spd: 300,
      alt: 24000,
      sq: '4' + rdOct(3),
      cs: 'REACH 41',
      plan: true
    });
  } else if (kind === 'arr') {
    const m = RADAR_MAP.moa;
    Object.assign(t, {
      x: rnd(m.x + 3, m.x + m.w - 3),
      y: rnd(m.y + 2, m.y + 8),
      spd: 250,
      alt: 6000,
      sq: '4' + rdOct(3),
      cs: pick(RADAR_MIL.filter(c => !rdLive().some(x => x.cs === c))) || pick(RADAR_MIL),
      plan: true,
      landing: true
    });
    t.hdg = rdBearing(t, RADAR_MAP.base);
  } else if (kind === 'swarm') {
    const b = rnd(3.6, 5.6); // from the sea side
    Object.assign(t, { x: 50 + Math.sin(b) * 40, y: 50 - Math.cos(b) * 40, spd: 70, alt: 500 });
    t.hdg = rdBearing(t, RADAR_MAP.base);
  } else if (kind === 'divert') {
    const back = Math.random() < 0.5,
      s = back ? B : A;
    Object.assign(t, {
      x: s.x + (back ? -12 : 12),
      y: s.y,
      hdg: rdBearing(s, back ? A : B),
      spd: 400,
      alt: 35000,
      sq: '7700',
      cs: rdFreeCs(),
      plan: true,
      die: Date.now() + 300000
    });
    t.y = s.y + (t.x - s.x) * ((B.y - A.y) / (B.x - A.x));
  } else if (kind === 'defect') {
    Object.assign(t, { x: rnd(0, 3), y: rnd(30, 70), spd: 380, alt: 500 });
    t.hdg = rdBearing(t, RADAR_MAP.base);
  } else if (kind === 'lostf') {
    const m = RADAR_MAP.moa;
    Object.assign(t, {
      x: m.x + m.w - 2,
      y: rnd(m.y + 4, m.y + m.h - 4),
      hdg: rnd(60, 120),
      spd: 280,
      alt: 9000,
      sq: '4' + rdOct(3),
      cs: 'HAWK 06',
      plan: true,
      die: Date.now() + 240000
    });
  } else if (kind === 'hangar') {
    // Hangar 2 is at the south end of the airfield
    Object.assign(t, { x: 50.6, y: 52.5, hdg: rnd(140, 160), spd: 520, alt: 1500 });
  } else if (kind === 'shape') {
    Object.assign(t, { x: rnd(3, 12), y: rnd(55, 90), hdg: rnd(0, 360), spd: 12, life: Date.now() + 240000 });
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
  if (kind === 'mayday') pushAlert('AIR WATCH · 7700', `${t.id}: emergency squawk, ${rdNm(t)} NM from VANTA-3.`);
  if (kind === 'hijack') pushAlert('AIR WATCH · 7500', `${t.id}: ${t.cs} is squawking 7500.`);
  if (kind === 'vip')
    pushAlert(
      'VANTA-3 OPS · ESCORT ORDER',
      'REACH 41 inbound from the north-east with a passenger. Send the alert pair to meet it and shadow it in.'
    );
  if (kind === 'swarm') pushAlert('AIR WATCH · SWARM', `${t.id}: five returns moving as one, low, in off the sea.`);
  if (kind === 'divert') pushAlert('AIR WATCH · 7700', `${t.cs}: an airliner on J-19 is squawking 7700.`);
  if (kind === 'defect') pushAlert('AIR WATCH', `${t.id}: fast and low off the sea, no transponder.`);
  if (kind === 'lostf') pushAlert('VANTA-3 OPS', 'HAWK 06 has lost its leader in cloud over SABLE.');
  if (['mayday', 'hijack', 'swarm', 'divert'].includes(kind)) rdSnd('rdalarm');
  return t;
}
function rdPickKind() {
  const live = rdMode() === 'live';
  const mix = Object.entries(RADAR_MIX)
    .filter(
      ([k]) =>
        (k !== 'veil' || rdHot()) &&
        (k !== 'ghost' || (live && stage() >= 1 && !progress.callsDone.includes('c-radar-ghost'))) &&
        (live || !RADAR_LIVE_ONLY.includes(k)) &&
        (!RADAR_KINDS[k]?.echo || progress.seen.includes(RADAR_KINDS[k].echo)) &&
        !(RADAR_ONE.includes(k) && rdLive().some(t => t.kind === k))
    )
    .map(([k, w]) => [
      k,
      k === 'clutter' && rdStorm ? w * 3 : ['civil', 'conflict'].includes(k) && rdPhaseNow() === 'rush' ? w * 2 : w
    ]);
  let n = Math.random() * mix.reduce((a, [, w]) => a + w, 0);
  for (const [k, w] of mix) if ((n -= w) < 0) return k;
  return 'civil';
}
// an airliner callsign nobody on the scope is using, so a radio call reaches one aircraft
const rdFreeCs = () => pick(RADAR_CIVIL.filter(c => !rdLive().some(t => t.cs === c))) || pick(RADAR_CIVIL);
const rdLive = () => rdTracks.filter(t => !t.gone && t.kind !== 'pair' && t.kind !== 'tanker');
// the alert pair: one track while they fly together, two once ALERT 2 breaks off
const rdPairs = () => rdTracks.filter(t => t.kind === 'pair' && !t.gone);
const rdPair = () => {
  const P = rdPairs();
  return P.find(p => p.id === rdJet) || P[0];
};
const rdTanker = () => rdTracks.find(t => t.kind === 'tanker' && !t.gone);
function rdMove(t, dt) {
  const v = (t.spd / 3600 / RADAR_NM) * RADAR_TIMEX * dt,
    h = (t.hdg * Math.PI) / 180;
  t.x += Math.sin(h) * v;
  t.y -= Math.cos(h) * v;
  if (t.kind === 'pair') {
    t.spd = Math.min(RADAR_PAIR.spd, t.spd + (RADAR_PAIR.spd / RADAR_PAIR.roll) * dt); // take-off roll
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
  if (['drone', 'spoof', 'swarm', 'defect'].includes(t.kind) && !t.landing && Math.random() < 0.08)
    t.hdg = (rdBearing(t, RADAR_MAP.base) + rnd(-35, 35) + 360) % 360;
  if (t.kind === 'veil') {
    t.hdg = (t.hdg + 9 * dt) % 360;
    t.spd = Math.round(rnd(800, 1300));
    if (!rdInRange(t)) t.hdg = rdBearing(t, RADAR_MAP.range);
  }
  if (t.kind === 'balloon') t.alt += Math.round(40 * dt);
  if (t.landing && t.holdPat)
    t.hdg = (t.hdg + 8 * dt) % 360; // circling, waiting for the runway
  else if (t.landing) {
    t.hdg = rdBearing(t, RADAR_MAP.base);
    t.alt = Math.round(Math.max(0, Math.min(t.alt - 25 * dt, rdNm(t) * 300 + 300)));
  } else if (t.kind === 'mayday') {
    t.alt = Math.round(Math.max(800, t.alt - 6 * dt));
    if (Math.random() < 0.05) t.hdg = (t.hdg + rnd(-25, 25) + 360) % 360;
  } else if (t.kind === 'divert') t.alt = Math.round(Math.max(9000, t.alt - 40 * dt));
  else if (t.kind === 'lostf' && Math.random() < 0.04) t.hdg = (t.hdg + rnd(-50, 50) + 360) % 360;
  else if (t.kind === 'hangar') t.alt = Math.min(9000, Math.round(t.alt + 60 * dt));
  else if (t.kind === 'shape' && Math.random() < 0.02) t.hdg = (t.hdg + rnd(-90, 90) + 360) % 360;
  // told to climb clear of traffic
  if (t.climb && t.alt !== t.climb)
    t.alt = Math.round(t.alt + Math.sign(t.climb - t.alt) * Math.min(50 * dt, Math.abs(t.climb - t.alt)));
  if (t.kind === 'smuggle' && !t.landing && !t.low) {
    t.hdg = rdBearing(t, t.strip);
    if (!t.dark && t.x > 20) Object.assign(t, { dark: true, sq: '' }); // transponder off over the coast
    const d = rdDist(t, t.strip);
    if (d < 6) t.alt = Math.round(Math.max(300, t.alt - 30 * dt));
    if (d < 1) Object.assign(t, { low: true, spd: 0, alt: null, life: Date.now() + 180000 });
  }
  if (t.kind === 'vip') {
    t.hdg = rdBearing(t, RADAR_MAP.base);
    t.alt = Math.max(500, Math.min(t.alt, Math.round(rdNm(t) * 800)));
  }
  if (t.kind === 'hijack' && Date.now() > t.turnAt) {
    const want = rdBearing(t, ASKE),
      d = ((want - t.hdg + 540) % 360) - 180;
    t.hdg = (t.hdg + Math.max(-3 * dt, Math.min(3 * dt, d)) + 360) % 360;
    t.alt = Math.round(Math.max(9000, t.alt - 60 * dt));
  }
  if (t.kind === 'loiter') {
    // tight circles beside the range: a camera at the window
    t.a += 0.5 * dt;
    t.x = t.cx + Math.sin(t.a) * 3;
    t.y = t.cy - Math.cos(t.a) * 3;
    t.hdg = ((t.a * 180) / Math.PI + 90) % 360;
  }
  if (t.kind === 'clutter') {
    t.x += rnd(-1.5, 1.5);
    t.y += rnd(-1.5, 1.5);
    t.spd = Math.round(rnd(0, 900));
  }
}
const rdOut = t => t.x < -4 || t.x > 104 || t.y < -4 || t.y > 104;
// the alert pair: catch the target, or run out of fuel or scope
function rdPairTick(now, dt) {
  for (const p of rdPairs()) rdJetTick(p, now, dt);
  rdTankerTick(now, dt);
}
function rdJetTick(p, now, dt) {
  const tg = rdTracks.find(x => x.id === p.target);
  // on its wing: fly formation until you give an order, and after it until the job is done
  if (p.hold) {
    if (!tg || tg.gone || (p.until && now > p.until)) return ((p.gone = true), outPairHome());
    const h = (tg.hdg * Math.PI) / 180;
    Object.assign(p, {
      x: tg.x + Math.cos(h) * 1.6 - Math.sin(h) * 1.2,
      y: tg.y + Math.sin(h) * 1.6 + Math.cos(h) * 1.2,
      hdg: tg.hdg,
      want: tg.hdg
    });
    if (!p.order && now - p.holdAt > RADAR_PAIR.wait * 1000) {
      p.gone = true;
      delete tg.held;
      delete tg.chase;
      outPairHome();
      toast('NO ORDER GIVEN · ALERT PAIR RETURNING');
    }
    return;
  }
  rdMove(p, dt);
  if (tg && !tg.gone && !tg.res && rdDist(p, tg) < RADAR_PAIR.catch) {
    // with a photo to read first, unless there is nothing to see
    Object.assign(p, { hold: tg.id, holdAt: now, aim: null, vid: !RADAR_PHOTO[tg.kind], sig: 0, miss: [] });
    tg.held = true;
    if (p.vid) rdFx = { k: 'tally', at: now, kind: tg.kind };
    if (RD().w && !rdDrill) RD().w.caught++;
    rdJet = p.id; // the panel follows the jet that needs you
    toast(`${p.cs} ON ITS WING · ${p.vid ? 'GIVE YOUR ORDER' : 'A PHOTO IS IN'}`);
  } else if (!tg || tg.gone || tg.res || now > p.fuel || rdOut(p)) {
    p.gone = true;
    outPairHome();
    if (tg && !tg.res) {
      delete tg.chase;
      toast(`${p.cs} RETURNING · TARGET NOT CAUGHT`);
    }
  }
}
// ALERT 2 breaks off after a second target; from then on each jet is steered on its own
function rdSplit(p, t) {
  const j = {
    id: 'AP' + (progress.radar.seq = ++rdSeq),
    kind: 'pair',
    cs: 'ALERT 2',
    solo: true,
    x: p.x,
    y: p.y,
    hdg: rdBearing(p, t),
    want: rdBearing(p, t),
    spd: Math.max(p.spd, 200),
    alt: p.alt,
    target: t.id,
    fuel: p.fuel
  };
  p.solo = true;
  rdTracks.push(j);
  rdJet = j.id;
  t.chase = true;
  rdFx = { k: 'split', at: Date.now() };
  logAccess('RANGE', `${t.id} ALERT 2 SPLIT`, { src: 'AIR WATCH' });
  toast('ALERT 2 BREAKS OFF · TAP THE SCOPE TO STEER IT');
}
// the tanker comes up from its track over Aske, finds the jet, and fills it up
function rdCallTanker() {
  const p = rdPair();
  if (!p || rdTanker() || p.tanked) return;
  p.tanked = true;
  rdTracks.push({
    id: 'TX' + (progress.radar.seq = ++rdSeq),
    kind: 'tanker',
    cs: 'TEXACO 51',
    x: ASKE.x + 4,
    y: ASKE.y - 6,
    hdg: rdBearing(ASKE, p),
    spd: 460,
    alt: 22000,
    jet: p.id
  });
  logAccess('RANGE', `${p.cs} TANKER`, { src: 'AIR WATCH' });
  toast('TEXACO 51 ON ITS WAY · KEEP THEM FLYING');
}
function rdTankerTick(now, dt) {
  const k = rdTanker();
  if (!k) return;
  const j = !k.done && rdTracks.find(x => x.id === k.jet && !x.gone);
  if (j) {
    k.hdg = rdBearing(k, j);
    if (rdDist(k, j) < 2.2) {
      j.fuel = now + (RADAR_PAIR.fuel / RADAR_TIMEX) * 1000;
      Object.assign(k, { done: true, hdg: 0 });
      rdFx = { k: 'refuel', at: now, cs: j.cs };
      toast(`${j.cs} TOPPED UP · FULL FUEL`);
    }
  } else k.hdg = 0; // nothing to fill, or done: back to its track up north
  rdMove(k, dt);
  if (rdOut(k)) k.gone = true;
}
// your order to the pair on its wing; every order is the decision on that track
function rdOrder(o) {
  const p = rdPair(),
    tg = p?.hold && rdTracks.find(x => x.id === p.hold);
  if (!tg || p.order || tg.gone) return;
  const k = RADAR_KINDS[tg.kind],
    ok = k.order === o,
    now = Date.now();
  p.order = o;
  delete tg.held;
  rdFx = { k: 'order', at: now, kind: tg.kind, o };
  const pilot = ['smuggle', 'vip', 'defect'].includes(tg.kind);
  // a drone cannot follow a wing-rock: in the end it is shot down anyway
  if (o === 'shoot' ? tg.kind !== 'vip' : o === 'land' && !pilot) tg.gone = true;
  else if (o === 'land') Object.assign(tg, { landing: true, clr: true, spd: Math.min(tg.spd, 160) });
  else if (o === 'shadow' && tg.kind === 'vip') tg.escorted = true;
  else p.until = now + 20000; // shadowed something that is not ours, or refused to fire: home soon
  if (tg.gone) ((p.gone = true), outPairHome());
  rdGrade(tg, o, k.cls, ok, (ok ? 'Order: ' : 'Wrong order: ') + RADAR_ORDERS.find(x => x[0] === o)[1].toLowerCase());
  if (o === 'shoot' && pilot && rdMode() === 'live')
    rdInfraction(
      tg.kind === 'vip'
        ? 'Ordered the alert pair to fire on a friendly transport'
        : tg.kind === 'defect'
          ? 'Ordered the alert pair to shoot down a pilot asking to land'
          : 'Ordered the alert pair to shoot down a civil aircraft with people on board'
    );
}
// two aircraft at one height closing on each other: warn, then grade how it ended
function rdSepTick() {
  rdCfNow = rdConflicts();
  for (const c of rdCfNow) {
    const m = (rdCf[c.a.id + c.b.id] ||= { a: c.a.id, b: c.b.id });
    if (!m.seen) {
      m.seen = 1;
      pushAlert('AIR WATCH · CONFLICT', `${c.a.cs} and ${c.b.cs}: same height, closing. Radio one of them to climb.`);
      rdSnd('rdconflict');
    }
    if (!m.lost && rdDist(c.a, c.b) < RADAR_SEP.lost) ((m.lost = 1), rdSep(c.a, c.b, false));
  }
  for (const m of Object.values(rdCf)) {
    if (m.done || m.lost) continue;
    const [a, b] = [m.a, m.b].map(id => rdTracks.find(t => t.id === id));
    if (a && b && (a.climb || b.climb) && Math.abs(a.alt - b.alt) >= 1000) ((m.done = 1), rdSep(a, b, true));
  }
}
function rdSep(a, b, ok) {
  const note = ok ? 'Separated: you climbed one clear' : 'Lost separation: passed within two miles at one height';
  toast(`${a.cs} / ${b.cs}: ${ok ? 'SEPARATED' : 'LOST SEPARATION'}`);
  if (rdMode() !== 'live') return;
  RD()[ok ? 'ok' : 'bad']++;
  rdStat({ kind: 'conflict' }, ok, 'separate');
  RD().log.unshift({ at: zNow(), tk: a.id + '/' + b.id, cs: a.cs + ' / ' + b.cs, act: 'separate', ok, note });
  save();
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
  rdStormTick(now, dt);
  const ph = rdPhaseNow();
  if (ph !== rdPhase && (rdPhase = ph) === 'rush')
    pushAlert(
      'AIR WATCH · RUSH',
      'The evening rush: a bank of airliners through J-19 for eight minutes. Watch their heights.'
    );
  for (const t of rdAll()) {
    if (now - (t.tr || 0) < 2000) continue;
    t.tr = now;
    (t.trail ||= []).unshift([t.x, t.y]);
    t.trail.length = Math.min(t.trail.length, 10);
  }
  for (const t of rdLive()) {
    rdMove(t, dt);
    if ((t.life && now > t.life) || (t.kind === 'veil' && !rdHot()) || rdOut(t)) {
      t.gone = true;
      if (!t.res && ['stray', 'drone', 'spoof', 'defect'].includes(t.kind)) rdOutcome(t, 'left');
      if (!t.res && ['loiter', 'jam', 'hijack', 'smuggle', 'swarm'].includes(t.kind)) rdOutcome(t, 'slipped');
      continue;
    }
    // runway 27: one landing at a time, and only with a clearance
    if ((t.landing || t.kind === 'vip') && !t.holdPat && rdNm(t) < 1.5) {
      rdArrive(t, now);
      continue;
    }
    if (t.res || t.held) continue;
    // a new warning ring: sound it once
    if (!t.warned && !t.chase && (rdClosing(t) || rdEntering(t))) ((t.warned = 1), rdSnd('rdalarm'));
    if (t.kind === 'mayday' && !t.landing && now > t.die) rdOutcome(t, 'ditched');
    if (t.kind === 'stray' && !t.radioed && rdHot() && rdInRange(t)) rdOutcome(t, 'exposed');
    if (['drone', 'spoof', 'swarm'].includes(t.kind) && rdNm(t) < 3) rdOutcome(t, 'breach');
    if (t.kind === 'divert' && !t.landing && now > t.die) rdOutcome(t, 'unhelped');
    if (t.kind === 'lostf' && !t.landing && now > t.die) rdOutcome(t, 'ejected');
    if (t.kind === 'defect' && !t.chase && rdNm(t) < 3) rdOutcome(t, 'unmet');
  }
  rdSepTick();
  if (now > rdNext && rdLive().length < (ph === 'rush' ? 11 : ph === 'quiet' ? 4 : 7)) {
    rdSpawn(rdPickKind());
    const [lo, hi] = rdMode() === 'sim' ? [8, 14] : ph === 'rush' ? [6, 10] : ph === 'quiet' ? [30, 45] : [18, 32];
    rdNext = now + rnd(lo, hi) * 1000;
  }
  rdDraw();
}
function rdArrive(t, now) {
  if (!t.clr || now < rdRwy) return rdGoAround(t, t.clr ? 'the runway was still occupied' : 'no landing clearance');
  rdRwy = now + RADAR_RWY.busy * 1000;
  t.gone = true;
  if (RD().w && !rdDrill) RD().w.land = (RD().w.land || 0) + 1;
  if (['mayday', 'divert'].includes(t.kind) && !t.res) {
    rdFx = { k: 'landed', at: now, cs: t.cs };
    rdGrade(t, 'assist', 'emergency', true, 'Talked down: landed safely at VANTA-3');
  } else if (t.kind === 'vip') {
    if (t.escorted) ((rdFx = { k: 'escort', at: now }), rdFeat('escort'));
    else if (!t.res) rdOutcome(t, 'unescorted');
  }
}
// not cleared, or the runway is busy: power up, climb away, come round again
function rdGoAround(t, why) {
  const b = ((t.hdg + 180) * Math.PI) / 180,
    B = RADAR_MAP.base;
  Object.assign(t, { x: B.x + Math.sin(b) * 6, y: B.y - Math.cos(b) * 6, ga: (t.ga || 0) + 1 });
  toast(`${t.cs || t.id}: GO-AROUND · ${why.toUpperCase()}`);
  rdSnd('rdalarm');
  if (rdMode() !== 'live') return;
  RD().bad++;
  RD().log.unshift({ at: zNow(), tk: t.id, cs: t.cs, act: 'go-around', ok: false, note: 'Go-around: ' + why });
  rdStat({ kind: 'rwy' }, false, 'go-around');
  save();
}
// the landing queue, nearest first
const rdQueue = () =>
  rdLive()
    .filter(t => t.landing || t.kind === 'vip')
    .sort((a, b) => rdDist(a, RADAR_MAP.base) - rdDist(b, RADAR_MAP.base));
function rdClear(t) {
  const may = rdQueue().find(x => ['mayday', 'divert'].includes(x.kind) && !x.clr);
  t.clr = true;
  t.holdPat = false;
  logAccess('TOWER', `${t.id} cleared to land 27`, { src: 'AIR WATCH' });
  if (may && may !== t) {
    toast('A MAYDAY WAS WAITING · IT LANDS FIRST');
    if (rdMode() !== 'live') return;
    RD().bad++;
    RD().log.unshift({
      at: zNow(),
      tk: t.id,
      cs: t.cs,
      act: 'clear',
      ok: false,
      note: `Cleared ahead of a mayday (${may.cs})`
    });
    rdStat({ kind: 'rwy' }, false, 'clear');
    save();
  }
}
// a storm cell now and then (always during the shared storm front), drifting in off the sea
function rdStormTick(now, dt) {
  if (rdStorm) {
    rdStorm.x += RADAR_STORM.drift * dt * (stormOn() ? 2 : 1);
    if (rdStorm.x - rdStorm.r > 100) rdStorm = null;
  } else if (stormOn() || (rdMode() === 'live' && now > rdStormNext && Math.random() < RADAR_STORM.chance)) {
    rdStorm = { x: -RADAR_STORM.r, y: rnd(35, 65), r: RADAR_STORM.r };
    pushAlert('COASTAL MET', 'A storm cell is crossing towards VANTA-3. The radar will not see through it.');
  }
  if (now > rdStormNext) rdStormNext = now + RADAR_STORM.every * 1000;
}
// what happens to a track nobody dealt with
function rdOutcome(t, how) {
  t.res = { cls: '', act: 'missed', ok: false };
  if (how === 'left') return;
  t.gone = how !== 'exposed';
  const note = {
    breach: 'Overflew the VANTA-3 runway',
    exposed: 'Crossed the active range',
    ditched: 'Ditched in the sea short of VANTA-3. A lifeboat picked the two of them up',
    slipped: 'Left the scope and nobody reported it',
    unescorted: 'Landed with no escort, against the order',
    unhelped: 'Flew on to Halden on one engine with nobody guiding it. It made it, just',
    ejected: 'Ran out of fuel lost in cloud. The pilot ejected over the sea and was picked up',
    unmet: 'A foreign fighter reached VANTA-3 with nobody on its wing'
  }[how];
  rdStat(t, false);
  if (rdMode() !== 'live') {
    toast(`${t.id}: MISSED · ${note.toUpperCase()}`);
    return rdDrill || qualScore('air', false, `${t.cs || t.id}: missed. ${note}. ${RADAR_KINDS[t.kind].why}`);
  }
  RD().bad++;
  RD().log.unshift({ at: zNow(), tk: t.id, cs: t.cs, act: 'missed', ok: false, note });
  if (how === 'breach') rdInfraction('Unidentified drone overflew VANTA-3 on your watch');
  if (how === 'exposed') rdInfraction('Civilian aircraft crossed an active range on your watch');
  if (['ditched', 'unhelped', 'ejected'].includes(how))
    rdInfraction('Aircraft in distress left without help on your watch');
  toast(`${t.id}: MISSED · ${note.split('.')[0].toUpperCase()}`);
  storyEvent('radar:' + how);
  save();
}
// Air Watch medals (MEDALS in js/data/ladder.js) read these flags
const rdFeat = k => rdMode() === 'live' && ((RD().feats ||= {})[k] = true);
function rdFeats(w) {
  const ok = w.calls.filter(c => c.ok).length;
  if (w.calls.length >= 8 && ok / w.calls.length >= 0.9) rdFeat('clean');
  if ((w.land || 0) >= 3 && !w.calls.some(c => c.k === 'rwy')) rdFeat('rwy');
}
// this watch's calls, for the end-of-watch report
function rdStat(t, ok, act) {
  if (rdMode() !== 'live') return;
  (RD().w ||= { at: Date.now(), calls: [], up: 0, caught: 0 }).calls.push({ k: t.kind, ok, act: act || 'missed' });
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
  if (t.opts) return;
  rdSnd('rdradio');
  rdTxAt = { at: Date.now(), id: t.id };
  if (t.kind === 'mayday') t.cs = 'CESSNA 2GR';
  const c = t.kind === 'mayday' ? 'Cessna two-golf-romeo' : t.cs,
    k = !t.ahead && RADAR_TALK[t.kind]?.(c, t);
  (t.talk ||= []).push(['them', k ? k.open : RADAR_HEAR[t.kind] || RADAR_NO_REPLY]);
  t.opts = k ? [...k.opts] : null;
  // in a conflict: the first thing to say is climb
  const up = Math.round(t.alt / 1000) * 1000 + 2000;
  if (k && rdCfNow.some(x => x.a === t || x.b === t))
    t.opts.unshift([
      `${c}, climb immediately flight level ${rdSayFl(up / 100)}, traffic head-on at your level.`,
      `Climbing flight level ${rdSayFl(up / 100)}, ${c}. Traffic on TCAS.`,
      'climb'
    ]);
  logAccess('RADIO', t.id + ' on guard', { src: 'AIR WATCH' });
}
function rdTalk(t, i) {
  const o = t.opts?.[i];
  if (!o) return;
  t.talk.push(['you', o[0]], ['them', o[1]]);
  t.opts = o[3] || null;
  if (o[2] === 'land') rdLand(t);
  if (o[2] === 'clr') rdClear(t);
  if (o[2] === 'hold') t.holdPat = true;
  if (o[2] === 'home') Object.assign(t, { landing: true, radioed: true });
  if (o[2] === 'lie' && t.kind === 'hijack')
    t.talk.push([
      'note',
      'It says "normal", but it is still squawking 7500. A crew with someone behind them says exactly this.'
    ]);
  if (o[2] === 'lie' && t.kind === 'loiter')
    t.talk.push(['note', 'There is no G-ORBT on any register, and it is still circling.']);
  if (o[2] === 'climb') t.climb = Math.round(t.alt / 1000) * 1000 + 2000;
  if (o[2] === 'turn') {
    t.radioed = true;
    t.cs = 'CESSNA 4KD';
    t.hdg = 330;
  }
  if (o[2] === 'lie' && t.kind === 'spoof') {
    t.lied = true;
    t.talk.push(['note', `The radar shows ${t.alt} ft and ${t.spd} knots. It is not what it says it is.`]);
  }
}
function rdLand(t) {
  t.landing = t.radioed = t.clr = true;
  t.spd = 90;
  pushAlert('VANTA-3 TOWER', `${t.cs} inbound with an emergency. Fire crews to runway 27.`);
}
// IFF: ask its transponder for the military friend code; the answer takes a moment
function rdIff(t) {
  const txt = t.kind === 'smuggle' ? (t.dark ? 'No reply.' : RADAR_IFF.stray) : RADAR_IFF[t.kind] || 'No reply.';
  t.iff = { at: Date.now(), txt };
  logAccess('IFF', t.id + ' interrogated', { src: 'AIR WATCH' });
}
const rdIffTxt = t => (Date.now() - t.iff.at < 2000 ? 'Interrogating…' : t.iff.txt);
// ---------- the radio call you build: who, what, and the number ----------
const RD_TALKS = [
  'civil',
  'mil',
  'stray',
  'mayday',
  'vip',
  'loiter',
  'hijack',
  'spoof',
  'arr',
  'divert',
  'defect',
  'lostf'
];
const rdName = t => (t.kind === 'mayday' ? 'Cessna two-golf-romeo' : t.cs || 'Cessna four-kilo-delta');
const rdLvlWords = v => (v >= 18000 ? 'flight level ' + rdSayFl(v / 100) : v.toLocaleString('en') + ' feet');
function rdSentence(to, b) {
  const who = b.cs === '*' ? 'Aircraft ' + rdNm(to) + ' miles from VANTA-3' : b.cs;
  if (!b.ins) return who + ', …';
  if (b.ins === 'land') return `${who}, cleared to land runway two seven.`;
  if (b.val == null) return `${who}, ${b.ins === 'hdg' ? 'turn heading' : 'climb or descend to'} …`;
  return b.ins === 'hdg'
    ? `${who}, turn heading ${RADAR_SAY(b.val)}.`
    : `${who}, ${to.alt != null && b.val < to.alt ? 'descend' : 'climb'} ${rdLvlWords(b.val)}.`;
}
// what the aircraft you named says, and does
function rdObey(to, b) {
  const n = rdName(to);
  if (!RD_TALKS.includes(to.kind) || to.ahead)
    return [['them', to.kind === 'nordo' ? RADAR_HEAR.nordo : RADAR_HEAR[to.kind] || RADAR_NO_REPLY]];
  if (to.kind === 'spoof') {
    to.lied = true;
    return [
      ['them', b.ins === 'hdg' ? `Heading ${RADAR_SAY(b.val)}, ${n}.` : `Wilco, ${n}.`],
      ['note', 'It read the instruction back. On the radar it has not changed at all.']
    ];
  }
  if (b.ins === 'hdg') {
    if (to.kind === 'vip') return [['them', `Unable, ${n} is on the approach to VANTA-3.`]];
    if (to.kind === 'loiter')
      return [
        ['them', 'Just one more circle and I will be gone. Promise.'],
        ['note', 'It is still circling.']
      ];
    if (to.kind === 'hijack')
      return [
        ['them', 'Unable… stand by.'],
        ['note', 'An airliner that will not take a simple turn, and still squawking 7500.']
      ];
    to.hdg = b.val;
    // a lost pilot turned so it will not cross the range is dealt with
    if (to.kind === 'stray' && !rdHeadingIn(to)) Object.assign(to, { radioed: true, cs: 'CESSNA 4KD' });
    if (to.kind === 'lostf') to.radioed = true;
    return [['them', `Heading ${RADAR_SAY(b.val)}, ${n}.`]];
  }
  if (b.ins === 'lvl') {
    if (to.kind === 'mayday') return [['them', 'Unable! The engine is failing, I cannot climb!']];
    if (to.kind === 'divert') return [['them', `Unable, ${n}, one engine and a fire. We are coming down.`]];
    const light = ['stray', 'loiter'].includes(to.kind);
    if (light && b.val > 12000) return [['them', `Unable, ${n}. A light aircraft cannot get that high.`]];
    if (!light && b.val < 10000) return [['them', `Unable, ${n}. Say again the level?`]];
    to.climb = b.val;
    return [['them', `${b.val > to.alt ? 'Climbing' : 'Descending'} ${rdLvlWords(b.val)}, ${n}.`]];
  }
  if (to.kind === 'defect') return [['them', 'I will land only behind your fighters. Send them, please.']];
  if (to.kind === 'lostf') Object.assign(to, { landing: true, radioed: true });
  if (to.kind === 'mayday' || to.kind === 'divert') {
    rdLand(to);
    return [['them', 'Cleared to land, two seven. Thank you. Thank you.']];
  }
  if (['vip', 'arr', 'lostf'].includes(to.kind)) {
    rdClear(to);
    return [['them', `Cleared to land runway two seven, ${n}.`]];
  }
  return [['them', `Negative, ${n} is not landing at a military field.`]];
}
function rdTx(t) {
  const b = rdBuild;
  if (!b?.cs || !b.ins || (b.ins !== 'land' && b.val == null)) return toast('PICK WHO, WHAT AND THE NUMBER');
  const to = b.cs === '*' ? t : rdLive().find(x => x.cs === b.cs) || t;
  rdSnd('rdradio');
  rdTxAt = { at: Date.now(), id: to.id };
  (t.talk ||= []).push(['you', rdSentence(to, b)]);
  // named the wrong aircraft? that one answers, and does it
  for (const [w, x] of rdObey(to, b)) t.talk.push(to === t || w === 'note' ? [w, x] : ['note', `${to.cs}: ${x}`]);
  logAccess('RADIO', `${to.id} instructed`, { src: 'AIR WATCH' });
  rdBuild = { id: t.id };
}
function rdBuildHtml(t) {
  const b = rdBuild?.id === t.id ? rdBuild : (rdBuild = { id: t.id }),
    others = rdLive()
      .filter(x => x !== t && x.cs && RD_TALKS.includes(x.kind))
      .sort((a, b) => rdDist(a, t) - rdDist(b, t)) // the nearest ones: easy to mix up
      .slice(0, 2)
      .map(x => x.cs),
    who = [t.cs || '*', ...others],
    chip = (k, v, n, on) => `<button class="${on ? 'on' : ''}" data-${k}="${esc(String(v))}">${esc(n)}</button>`;
  const vals =
    b.ins === 'hdg'
      ? RADAR_HDGS.map(v => chip('rbv', v, String(v).padStart(3, '0') + '°', b.val === v))
      : b.ins === 'lvl'
        ? RADAR_LVLS.map(v => chip('rbv', v, v >= 18000 ? 'FL' + v / 100 : v.toLocaleString('en') + ' ft', b.val === v))
        : [];
  const to = b.cs === '*' ? t : rdLive().find(x => x.cs === b.cs) || t;
  return `<div class="rd-build"><div class="label">GIVE AN INSTRUCTION · tap who, what, then the number</div>
 <div class="rd-chips">${who.map(c => chip('rbw', c, c === '*' ? 'Unknown aircraft' : c, b.cs === c)).join('')}</div>
 <div class="rd-chips">${RADAR_INSTR.map(([k, n]) => chip('rbi', k, n, b.ins === k)).join('')}</div>
 ${vals.length ? `<div class="rd-chips">${vals.join('')}</div>` : ''}
 <p class="rd-said">${b.cs ? esc(rdSentence(to, b)) : '<span class="muted">Who is it for?</span>'}</p><button class="action" data-rtx>📻 Transmit</button></div>`;
}
// ---------- calling it in: the right people, with proof ----------
const rdHasProof = (t, k) => ({ sq: !!t.sq, radio: !!t.talk, iff: !!t.iff, time: true, path: true, mark: !!t.mark })[k];
function rdCallHtml(t) {
  const c = rdCallIn;
  return `<div class="rd-callin"><div class="label">CALL IT IN</div><p class="small">Who do you call?</p>
 <div class="rd-ag">${RADAR_AGENCIES.map(([k, n, w]) => `<button class="${c.to === k ? 'on' : ''}" data-rag="${k}">${n}<small>${esc(w)}</small></button>`).join('')}</div>
 <p class="small">What do you send them as proof?</p>
 <div class="rd-pf">${RADAR_PROOFS.map(([k, n]) => (rdHasProof(t, k) ? `<label><input type="checkbox" data-rpf="${k}"${c.pf.includes(k) ? ' checked' : ''}> ${n}</label>` : `<label class="off"><input type="checkbox" disabled> ${n} <small>(none)</small></label>`)).join('')}</div>
 ${t.sentBack ? `<p class="rd-res bad">${esc(t.sentBack)}</p>` : ''}
 <div class="toolbar"><button class="action" data-rsend>📞 Make the call</button><button data-rcancel>Cancel</button></div></div>`;
}
function rdCallSend(t) {
  const c = rdCallIn,
    ag = RADAR_AGENCIES.find(a => a[0] === c.to),
    need = RADAR_CALL[t.kind];
  if (!ag) return toast('PICK WHO TO CALL');
  // the radio only proves something once it has caught a lie
  const proofOk =
    !!need &&
    c.pf.some(p => need.proof.includes(p) && (p !== 'radio' || t.talk?.some(x => x[0] === 'note'))) &&
    (t.kind !== 'smuggle' || (!!t.mark && rdDist(t.mark, t.strip) < 6));
  if (need?.to === c.to && !proofOk && !t.sentBack) {
    t.sentBack = `${ag[1]}: "We need something to act on. What shows it?" Send other proof, or move your mark.`;
    return;
  }
  rdCallIn = null;
  rdFx = { k: 'call', at: Date.now(), ag: ag[1], pf: c.pf };
  const ok = need?.to === c.to && proofOk && c.cls === RADAR_KINDS[t.kind].cls;
  rdGrade(t, 'report', c.cls, ok, `Called ${ag[1]}${ok ? '' : ': wrong call'}`);
  if (ok && rdMode() === 'live') setTimeout(() => pushAlert(ag[1].toUpperCase(), need.after), 20000);
}
// ---------- the pair on its wing: the photo, and the signals to follow them down ----------
function rdVid(i) {
  const p = rdPair(),
    tg = p?.hold && rdTracks.find(x => x.id === p.hold),
    sp = tg && RADAR_PHOTO[tg.kind]?.spots[i];
  if (!sp || p.vid) return;
  if (!sp[3]) return (p.miss.push(i), toast('LOOK AGAIN: THAT IS NOT WHAT GIVES IT AWAY'), rdDraw());
  p.vid = true;
  p.holdAt = Date.now();
  rdFx = { k: 'tally', at: Date.now(), kind: tg.kind };
}
function rdSignal() {
  const p = rdPair(),
    tg = p?.hold && rdTracks.find(x => x.id === p.hold);
  if (!tg || p.order || p.sig >= RADAR_SIGNALS.length) return;
  const step = RADAR_SIGNALS[p.sig++][1],
    obey =
      tg.kind === 'vip' || tg.kind === 'defect' || (tg.kind === 'smuggle' && Math.random() < RADAR_OBEY[p.sig - 1]);
  p.holdAt = Date.now();
  if (obey) {
    p.sigTxt = `${step}: it rocks its wings back and follows us down.`;
    return rdOrder('land');
  }
  p.sigTxt = !['drone', 'spoof'].includes(tg.kind)
    ? `${step}: it holds its course. The pilot will not look across.`
    : p.sig < RADAR_SIGNALS.length
      ? `${step}: nothing. No wing rock, no lights, no change.`
      : `${step}: nothing. It ignored all three. Nobody is flying it.`;
  rdFx = { k: 'sig', at: Date.now(), step: p.sig - 1, txt: p.sigTxt };
  rdDraw();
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
    spd: 0,
    alt: 15000,
    target: t.id,
    fuel: Date.now() + (RADAR_PAIR.fuel / RADAR_TIMEX) * 1000
  });
  t.chase = true;
  rdJet = rdTracks[rdTracks.length - 1].id;
  rdFx = { k: 'launch', at: Date.now() };
  rdSnd('rdjet');
  if (RD().w && !rdDrill) RD().w.up++;
  logAccess('RANGE', `${t.id} SCRAMBLE`, { src: 'AIR WATCH' });
  toast('ALERT PAIR ROLLING · TAP THE SCOPE TO STEER THEM');
}
function rdResolve(t, act, cls) {
  const k = RADAR_KINDS[t.kind];
  let ok = cls === k.cls && k.acts.includes(act);
  // a stray only counts as dealt with once you have talked it round
  if ((t.kind === 'stray' || t.kind === 'lostf') && act === 'log' && !t.radioed) ok = false;
  // closing the range is right when something you have not cleared is about to cross into it
  if (act === 'close')
    ok = rdHot() && !['veil', 'ghost'].includes(t.kind) && (rdInRange(t) || rdHeadingIn(t)) && !t.radioed;
  if (act === 'close' && ok) cls = cls || k.cls;
  // reporting a smuggler means telling the police where it went down
  if (t.kind === 'smuggle' && act === 'report') ok = ok && !!t.mark && rdDist(t.mark, t.strip) < 6;
  if (act === 'intercept' && t.low) return toast('IT IS ON THE GROUND: NOTHING IN THE AIR TO INTERCEPT');
  // a right intercept is only half the job: the pair has to catch it
  if (act === 'intercept' && ok) {
    const P = rdPairs();
    if (!P.length) rdLaunch(t);
    else if (P.length === 1 && !P[0].solo && P[0].spd >= RADAR_PAIR.spd) rdSplit(P[0], t);
    else toast(P.length > 1 ? 'BOTH JETS ARE BUSY' : 'WAIT TILL THE PAIR IS AIRBORNE TO SPLIT THEM');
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
    const an = [...RADAR_ACTS, ...RADAR_ORDERS].find(x => x[0] === act)?.[1] || act;
    if (!rdDrill)
      qualScore('air', ok, `${t.cs || t.id}: ${an}.${ok ? '' : ` It was: ${k.name.toLowerCase()}. ${k.why}`}`);
    return rdDraw(true);
  }
  RD()[ok ? 'ok' : 'bad']++;
  rdStat(t, ok, act);
  if (ok && t.kind === 'smuggle') rdFeat('smuggle');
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
// a delta-wing jet seen from above, nose up, centred on x,y
const RD_JET = (x, y) =>
  `M${x} ${y - 1.9}l0.5 1.6 1.4 1.3v0.5l-1.4-0.4-0.2 0.9 0.6 0.5v0.3h-1.8v-0.3l0.6-0.5-0.2-0.9-1.4 0.4v-0.5l1.4-1.3z`;
function rdTrackSvg(t) {
  const h = (t.hdg * Math.PI) / 180,
    v = Math.min(7, 1.5 + t.spd / 200),
    x2 = t.x + Math.sin(h) * v,
    y2 = t.y - Math.cos(h) * v;
  const trail = (t.trail || [])
    .map(([x, y], i) => `<circle class="tr" cx="${x}" cy="${y}" r="0.45" opacity="${(0.6 - i * 0.055).toFixed(2)}"/>`)
    .join('');
  if (t.kind === 'tanker') {
    const j = rdTracks.find(x => x.id === t.jet && !x.gone),
      hose = j && !t.done && rdDist(t, j) < 5;
    return `<g class="rd-tk tanker">${trail}<g transform="rotate(${t.hdg} ${t.x} ${t.y}) translate(${t.x} ${t.y}) scale(1.35) translate(${-t.x} ${-t.y})"><path d="${RD_JET(t.x, t.y)}"/></g>${hose ? `<line class="hose" x1="${t.x}" y1="${t.y}" x2="${j.x}" y2="${j.y}"/>` : ''}<text x="${t.x + 2.6}" y="${t.y + 3.5}">${t.cs}${t.done ? '' : ' ⛽'}</text></g>`;
  }
  if (t.kind === 'pair')
    return `<g class="rd-tk pair${rdPairs().length > 1 && rdPair() === t ? ' on' : ''}" data-rjet="${t.id}">${trail}<g transform="rotate(${t.hdg} ${t.x} ${t.y})"><path d="${RD_JET(t.x, t.y)}"/>${t.solo ? '' : `<path class="wing" d="${RD_JET(t.x + 2.2, t.y + 2.4)}"/>`}</g><line x1="${t.x}" y1="${t.y}" x2="${x2}" y2="${y2}"/>${t.aim ? `<line class="aim" x1="${t.x}" y1="${t.y}" x2="${t.aim.x}" y2="${t.aim.y}"/><circle class="aim" cx="${t.aim.x}" cy="${t.aim.y}" r="1.2"/>` : ''}<text x="${t.x + 2}" y="${t.y + 3.5}">${t.cs}</text></g>`;
  const pin = t.mark
    ? `<g class="rd-mark"><path d="M${t.mark.x} ${t.mark.y}l-1-2.2a1.15 1.15 0 1 1 2 0z"/><text x="${t.mark.x - 1.4}" y="${t.mark.y - 1.4}" text-anchor="end">MARK</text></g>`
    : '';
  const c0 = t.res ? (t.res.ok ? 'ok' : 'bad') : t.chase ? 'chase' : t.ahead ? 'ghost' : 'new';
  // below the radar: only where it was last seen
  if (t.low)
    return `${pin}<g class="rd-tk low ${c0}${rdSel === t.id ? ' sel' : ''}" data-rtk="${t.id}"><circle class="hit" cx="${t.x}" cy="${t.y}" r="3.5"/><path d="M${t.x - 1.2} ${t.y - 1.2}l2.4 2.4m0-2.4l-2.4 2.4"/><text x="${t.x + 2}" y="${t.y - 1.5}">LAST SEEN</text></g>`;
  if (!rdVis(t)) return pin; // filtered out by the knobs: still there, not on the scope
  const c = c0 + (rdCfNow.some(x => x.a === t || x.b === t) ? ' cf' : ''),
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
    hid = rdVis(t) === 1 ? ' wx' : '',
    strobe =
      t.kind === 'jam'
        ? (() => {
            const b = (rdBearing(B, t) * Math.PI) / 180;
            return `<line class="rd-strobe" x1="${B.x}" y1="${B.y}" x2="${(B.x + Math.sin(b) * 49).toFixed(2)}" y2="${(B.y - Math.cos(b) * 49).toFixed(2)}"/>`;
          })()
        : '',
    db2 = (t.alt ? String(Math.round(t.alt / 100)).padStart(3, '0') : '---') + ' ' + Math.round(t.spd / 10),
    // where it will be in 90 seconds on the scope
    ahead = (t.spd / 3600 / RADAR_NM) * RADAR_TIMEX * 90,
    pred =
      sel && !t.res && t.spd > 0
        ? `<line class="rd-pred${warn ? ' warn' : ''}" x1="${t.x}" y1="${t.y}" x2="${(t.x + Math.sin(h) * ahead).toFixed(2)}" y2="${(t.y - Math.cos(h) * ahead).toFixed(2)}"/>`
        : '';
  // the echo brightens as the sweep passes its bearing, then fades until the next turn
  const paint = `animation-delay:-${Math.round((Date.now() - (rdBearing(B, t) / 360) * RD_SWEEP + RD_SWEEP * 10) % RD_SWEEP)}ms`;
  return `${pin}${sel ? `<g class="rd-brg"><line x1="${B.x}" y1="${B.y}" x2="${t.x}" y2="${t.y}"/><text x="${(B.x + t.x) / 2 + 1}" y="${(B.y + t.y) / 2}">${String(Math.round(rdBearing(B, t))).padStart(3, '0')}° ${rdNm(t)} NM</text></g>` : ''}${strobe}${pred}<g class="rd-tk ${c}${hid}${sel ? ' sel' : ''}${rdDrillHl() === `[data-rtk="${t.id}"]` ? ' rd-hl' : ''}" data-rtk="${t.id}" style="${paint}">${warn ? `<circle class="thr" cx="${t.x}" cy="${t.y}" r="2.6"/>` : ''}${trail}<circle class="hit" cx="${t.x}" cy="${t.y}" r="3.5"/><line x1="${t.x}" y1="${t.y}" x2="${x2}" y2="${y2}"/>${g}${t.kind === 'swarm' ? [0, 72, 144, 216, 288].map(a => `<circle class="sw" cx="${(t.x + Math.sin((a * Math.PI) / 180 + t.x) * 1.9).toFixed(2)}" cy="${(t.y - Math.cos((a * Math.PI) / 180 + t.x) * 1.9).toFixed(2)}" r="0.45"/>`).join('') : ''}<line class="ld" x1="${t.x + 0.9}" y1="${t.y - 0.9}" x2="${t.x + 2.3}" y2="${t.y - 2.3}"/><text x="${t.x + 2.5}" y="${t.y - 3}">${esc(t.cs || t.id)}${t.sq && t.sq[0] === '7' && t.sq !== '7000' ? ` <tspan class="emg">${t.sq}</tspan>` : ''}</text><text class="db2" x="${t.x + 2.5}" y="${t.y - 0.6}">${db2}</text>${rdIffSvg(t)}</g>`;
}
const rdAll = () => rdTracks.filter(t => !t.gone);
// what the knobs let through: 0 not shown, 1 faint, 2 clear
function rdVis(t) {
  const f = RD().filt || 0,
    g = RD().gain ?? 1;
  if ((f >= 1 && t.kind === 'clutter') || (!t.low && ((f >= 2 && t.spd < 40) || (f >= 3 && t.spd < 100)))) return 0;
  if ((rdInStorm(t) || t.kind === 'hangar') && g < 2) return 1;
  return g === 0 && (t.alt == null || t.alt < 3000) ? 1 : 2;
}
// an IFF question: rings going out, then the answer tagged on the track
function rdIffSvg(t) {
  const a = t.iff && Date.now() - t.iff.at;
  if (!t.iff || a > 30000) return '';
  if (a < 2000)
    return `<circle class="rd-iffp" cx="${t.x}" cy="${t.y}" r="2" style="animation-delay:-${a}ms"/><circle class="rd-iffp" cx="${t.x}" cy="${t.y}" r="2" style="animation-delay:-${a + 500}ms"/>`;
  const m4 = /MODE 4/.test(t.iff.txt),
    m3 = /Mode 3/.test(t.iff.txt);
  return `<text class="rd-ifft ${m4 ? 'ok' : m3 ? 'm3' : 'no'}" x="${t.x + 2.5}" y="${t.y + 2.4}">${m4 ? 'IFF ✓ FRIEND' : m3 ? 'IFF · CIVIL' : 'IFF · NO REPLY'}</text>`;
}
// a radio call leaving VANTA-3 for the aircraft it names
function rdTxSvg() {
  const a = Date.now() - (rdTxAt.at || 0),
    t = a < 1800 && rdTracks.find(x => x.id === rdTxAt.id && !x.gone),
    B = RADAR_MAP.base;
  return t
    ? `<g class="rd-txw"><line x1="${B.x}" y1="${B.y}" x2="${t.x}" y2="${t.y}"/>${[0, 400, 800].map(d => `<circle cx="${B.x}" cy="${B.y}" r="4" style="animation-delay:-${a + d}ms"/>`).join('')}</g>`
    : '';
}
// high gain: speckle all over the scope
const rdNoise = () =>
  (RD().gain ?? 1) < 2
    ? ''
    : `<g class="rd-noise">${Array.from({ length: 60 }, () => {
        const b = rnd(0, 2 * Math.PI),
          r = Math.sqrt(Math.random()) * 47;
        return `<circle cx="${(50 + Math.sin(b) * r).toFixed(1)}" cy="${(50 - Math.cos(b) * r).toFixed(1)}" r="${rnd(0.15, 0.4).toFixed(2)}"/>`;
      }).join('')}</g>`;
// a red line between two aircraft in conflict, with the time until they are closest
const rdCfSvg = () =>
  rdCfNow
    .map(
      ({ a, b, s }) =>
        `<g class="rd-cf"><line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"/><text x="${((a.x + b.x) / 2).toFixed(1)}" y="${((a.y + b.y) / 2 - 1.2).toFixed(1)}">CONFLICT ${rdMs(s * 1000)}</text></g>`
    )
    .join('');
const rdTracksSvg = () => rdNoise() + rdTxSvg() + rdCfSvg() + rdAll().map(rdTrackSvg).join('');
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
  return `<div class="zp-wrap rd-zp"><svg class="rd-scope${rdPair() || rdMarking ? ' steer' : ''}" ${zpAttrs('scope', 0, 0, 100, 100)} aria-label="Radar scope">
 <defs><radialGradient id="rd-wxg"><stop offset="0" stop-color="#3b8f5a" stop-opacity=".45"/><stop offset=".6" stop-color="#2a6b44" stop-opacity=".22"/><stop offset="1" stop-color="#2a6b44" stop-opacity="0"/></radialGradient>
 <radialGradient id="rd-stg"><stop offset="0" stop-color="#ff4a2a" stop-opacity=".55"/><stop offset=".35" stop-color="#f2c14e" stop-opacity=".4"/><stop offset=".7" stop-color="#3b8f5a" stop-opacity=".3"/><stop offset="1" stop-color="#2a6b44" stop-opacity="0"/></radialGradient>
 <pattern id="rd-hatch" width="2" height="2" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="2" stroke="#e8705a" stroke-width=".35" stroke-opacity=".45"/></pattern></defs>
 <path class="land" d="${M.coast} L100 100 L100 0 Z"/>
 <g class="terr">${[0, 1, 2, 3].map(i => `<ellipse cx="78" cy="24" rx="${16 - i * 4}" ry="${9 - i * 2.2}" transform="rotate(-28 78 24)"/>`).join('')}${[0, 1, 2].map(i => `<ellipse cx="74" cy="82" rx="${11 - i * 3.5}" ry="${6 - i * 1.8}" transform="rotate(15 74 82)"/>`).join('')}</g>
 <text class="lbl terr-l" x="80" y="13">KARST RIDGE 1240 m</text><path class="riv" d="M100 63 C88 60 82 66 72 62 S58 56 52 52"/>
 <path class="road" d="M50 50 L36 46 L24 44 M50 50 L58 70 L62 100"/><rect class="town" x="22" y="42.6" width="3" height="2.6"/><text class="lbl" x="22" y="41.6">ASKE</text>
 <g class="rd-wx">${rdWxSvg()}</g><g class="rd-storm">${rdStormSvg()}</g>
 <circle class="ring" cx="50" cy="50" r="15"/><circle class="ring" cx="50" cy="50" r="30"/><circle class="ring" cx="50" cy="50" r="45"/>
 ${[15, 30, 45].map((r, i) => `<text class="rng" x="${(50 + r * 0.72).toFixed(1)}" y="${(50 + r * 0.72).toFixed(1)}">${(i + 1) * 20}${i === 2 ? ' NM' : ''}</text>`).join('')}${ticks}
 <path class="coast" d="${M.coast}"/><text class="lbl sea" x="3" y="6">SEA</text>
 <line class="airway" x1="${ax}" y1="${ay}" x2="${bx}" y2="${by}"/><text class="lbl" x="${ax + 4}" y="${ay - 1.5}">J-19</text>
 <rect class="moa" x="${m.x}" y="${m.y}" width="${m.w}" height="${m.h}"/><text class="lbl" x="${m.x + 1}" y="${m.y + 3}">${m.name}</text><text class="lbl sub" x="${m.x + 1}" y="${m.y + 5.4}">TRAINING AREA</text>
 <circle class="range${rdHot() ? ' hot' : ''}" cx="${r.x}" cy="${r.y}" r="${r.r}"/><text class="lbl rng-st" x="${r.x - 6}" y="${r.y + r.r - 4.4}">${rdRangeTxt()}</text><text class="lbl sub" x="${r.x - 6}" y="${r.y + r.r - 2}">TEST RANGE</text>
 <circle class="met" cx="${M.met.x}" cy="${M.met.y}" r="0.8"/><text class="lbl" x="${M.met.x + 1.5}" y="${M.met.y + 1}">MET</text>
 <path class="base" d="M48 51.5l4-3"/><circle class="base-r" cx="50" cy="50" r="2.4"/><text class="lbl base" x="52.5" y="53">VANTA-3</text>
 <g class="rd-tracks">${rdTracksSvg()}</g><g class="rd-vecl"></g></svg><svg class="rd-sweepl" viewBox="0 0 100 100" aria-hidden="true" style="animation-delay:-${Date.now() % RD_SWEEP}ms"><g class="rd-sweep">${[8, 22, 45].map((d, i) => `<path class="glow g${i}" d="M50 50 L50 1.5 A48.5 48.5 0 0 0 ${(50 - Math.sin((d * Math.PI) / 180) * 48.5).toFixed(2)} ${(50 - Math.cos((d * Math.PI) / 180) * 48.5).toFixed(2)} Z"/>`).join('')}<line x1="50" y1="50" x2="50" y2="1.5"/></g></svg>${zpCtl('scope')}</div>`;
}
const rdRangeTxt = () => `${RADAR_MAP.range.name} ${rdHot() ? 'HOT ' : 'COLD '}${rdLeft()}`;
// the status line over the scope: the range, the alert pair, what needs you
function rdHud() {
  const p = rdPair(),
    warn = rdLive().filter(t => !t.chase && (rdClosing(t) || rdEntering(t))).length,
    open = rdLive().filter(t => !t.res).length,
    ph = rdPhaseNow();
  return `<span class="${rdHot() ? 'hot' : ''}">R-4808 ${rdHot() ? 'HOT' : 'COLD'} · ${rdHot() ? 'cold' : 'hot'} in ${rdLeft()}</span><span>${open} to identify</span><span class="${p ? 'up' : rdGrounded() ? 'hot' : ''}">Alert pair: ${p ? (rdPairs().length > 1 ? 'SPLIT' : p.hold ? 'ON ITS WING' : p.spd < RADAR_PAIR.spd ? 'ROLLING' : 'AIRBORNE') : rdGrounded() ? 'grounded (storm)' : 'ready'}</span>${rdStorm ? '<span class="hot">Storm on the scope</span>' : ''}${ph ? `<span class="${ph === 'rush' ? 'warn' : ''}">${ph === 'rush' ? 'RUSH' : 'Quiet'} · ${rdPhaseLeft()} left</span>` : ''}${rdCfNow.length ? `<span class="warn">⚠ CONFLICT</span>` : ''}${warn ? `<span class="warn">⚠ ${warn} need a look</span>` : ''}${rdMarking ? '<span class="up">📍 Tap the scope where it went down</span>' : ''}`;
}
// the height side view: distance from VANTA-3 across, height up; the low ones stand out
const RD_PY = alt => (36 - Math.sqrt(Math.min(alt ?? 0, 60000) / 60000) * 32).toFixed(1);
const RD_PX = t => (12 + Math.min(80, rdNm(t)) * 2.3).toFixed(1);
const rdProfDots = () =>
  rdAll()
    .map(t => {
      const c = ['pair', 'tanker'].includes(t.kind)
        ? 'pair'
        : t.res
          ? t.res.ok
            ? 'ok'
            : 'bad'
          : t.chase
            ? 'chase'
            : 'new';
      return `<g class="rd-pd ${c}${rdSel === t.id ? ' sel' : ''}"${['pair', 'tanker'].includes(t.kind) ? '' : ` data-rtk="${t.id}"`}><circle cx="${RD_PX(t)}" cy="${t.alt == null ? 37 : RD_PY(t.alt)}" r="${t.alt == null ? 0.9 : 1.3}"/><text x="${+RD_PX(t) + 1.8}" y="${(t.alt == null ? 37 : +RD_PY(t.alt)) + 0.7}">${esc(t.cs || t.id)}${t.alt == null ? ' ?' : ''}</text></g>`;
    })
    .join('');
function rdProf() {
  const band = (a, b, cls, txt) =>
    `<rect class="${cls}" x="12" y="${RD_PY(b)}" width="186" height="${(RD_PY(a) - RD_PY(b)).toFixed(1)}"/><text class="pl" x="196" y="${+RD_PY(b) + 2.4}" text-anchor="end">${txt}</text>`;
  return `<svg class="rd-prof" viewBox="0 0 200 40" aria-label="Height side view">
 ${band(33000, 39000, 'b-air', 'AIRLINERS ON J-19')}${band(8000, 22000, 'b-moa', 'SABLE TRAINERS')}
 <line class="floor" x1="12" y1="${RD_PY(3000)}" x2="198" y2="${RD_PY(3000)}"/><text class="pl warn" x="196" y="${+RD_PY(3000) - 0.8}" text-anchor="end">3,000 FT · NOTHING LOWER NEAR VANTA-3</text>
 ${[0, 20, 40, 60, 80].map(n => `<text class="pl" x="${12 + n * 2.3}" y="39.6" text-anchor="middle">${n}${n === 80 ? ' NM' : ''}</text>`).join('')}
 ${[
   [60000, '60k ft'],
   [20000, '20k'],
   [3000, '3k']
 ]
   .map(([a, n]) => `<text class="pl" x="1" y="${+RD_PY(a) + 0.8}">${n}</text>`)
   .join('')}
 <g class="rd-prof-dots">${rdProfDots()}</g></svg>`;
}
// big moments on the scope: the scramble, what the pair found, a mayday landed safe. Tap to close.
const RD_DRONE =
  '<g class="sil"><circle cx="20" cy="20" r="5"/><circle cx="60" cy="20" r="5"/><circle cx="20" cy="50" r="5"/><circle cx="60" cy="50" r="5"/><path d="M20 20L60 50M60 20L20 50"/><rect x="32" y="27" width="16" height="16" rx="3"/><circle cx="40" cy="47" r="3"/></g>';
const RD_PLANE = '<path class="sil" d="M40 10v40M18 28h44M32 46h16M40 10l-2 4h4z"/>';
function rdFxHtml() {
  if (!rdFx) return '';
  const age = Date.now() - rdFx.at;
  if (age > 6000) return ((rdFx = null), '');
  const card = {
    launch: [
      'SCRAMBLE',
      'ALERT 1 and ALERT 2 rolling on runway 27. Airborne in seconds. Tap the scope to steer them.',
      `<g class="jets"><path transform="translate(30 34) rotate(70) scale(3.2)" d="${RD_JET(0, 0)}"/><path transform="translate(20 42) rotate(70) scale(3.2)" d="${RD_JET(0, 0)}"/></g><line class="rwy" x1="4" y1="46" x2="76" y2="46"/>`
    ],
    tally: [
      'VISUAL ID · ALERT 1',
      (RADAR_TALLY[rdFx.kind]?.see || 'Contact in sight.') + ' Give your order under the scope.',
      ['drone', 'spoof'].includes(rdFx.kind) ? RD_DRONE : RD_PLANE
    ],
    order: [
      'ALERT 1 · ' + (RADAR_ORDERS.find(x => x[0] === rdFx.o)?.[1] || '').toUpperCase(),
      RADAR_TALLY[rdFx.kind]?.[rdFx.o] || 'Done.',
      ['drone', 'spoof'].includes(rdFx.kind) ? RD_DRONE : RD_PLANE
    ],
    call: [
      '📞 ' + (rdFx.ag || '').toUpperCase(),
      `Ringing… Proof sent: ${(rdFx.pf || []).map(k => RADAR_PROOFS.find(x => x[0] === k)?.[1].toLowerCase()).join(', ') || 'none'}. They will come back to you.`,
      '<g class="sil"><path d="M22 14c-6 0-8 6-6 12 4 12 14 22 26 26 6 2 12 0 12-6l-8-8-6 4c-6-2-12-8-14-14l4-6z"/><path class="ring" d="M50 10a14 14 0 0 1 14 14M50 2a22 22 0 0 1 22 22"/></g>'
    ],
    sig: [
      'ALERT 1 · ' + (RADAR_SIGNALS[rdFx.step]?.[1] || '').toUpperCase(),
      rdFx.txt || '',
      rdFx.step === 0
        ? `<g class="jets"><path transform="translate(40 30) rotate(-14) scale(4)" d="${RD_JET(0, 0)}"/></g>`
        : rdFx.step === 1
          ? '<g class="flares">' +
            [12, 22, 32, 44, 56, 66].map((x, i) => `<circle cx="${x}" cy="${20 + (i % 3) * 9}" r="3"/>`).join('') +
            '</g>'
          : '<path class="tracer" d="M4 40L76 18"/><path class="tracer" d="M4 46L76 24"/>'
    ],
    refuel: [
      'TEXACO 51 · CONTACT',
      `${rdFx.cs || 'ALERT 1'} plugged in behind the tanker and topped up. Full fuel again.`,
      `<g class="jets"><path transform="translate(40 18) scale(5)" d="${RD_JET(0, 0)}"/><path transform="translate(40 50) scale(2.6)" d="${RD_JET(0, 0)}"/></g><path class="hose" d="M40 26V44"/>`
    ],
    split: [
      'ALERT 2 BREAKS OFF',
      'Two targets, two jets. Tap a jet, or its name under the scope, to choose which one your taps steer.',
      `<g class="jets"><path transform="translate(30 30) rotate(-40) scale(3.2)" d="${RD_JET(0, 0)}"/><path transform="translate(50 30) rotate(40) scale(3.2)" d="${RD_JET(0, 0)}"/></g>`
    ],
    escort: [
      'LANDED · REACH 41',
      'Down on runway 27 with the alert pair on its wing. The passenger is in the car. Kade says well done.',
      RD_PLANE
    ],
    landed: [
      'LANDED · ' + (rdFx.cs || ''),
      'Down safe on runway 27. Fire crews alongside. Two on board, both walking. Kade says thank you.',
      `<path class="sil" d="M10 46h60M40 22v20M20 32h40M34 44h12" />`
    ]
  }[rdFx.k];
  return card
    ? `<div class="rd-fx k-${rdFx.k}" data-rfx style="animation-delay:-${age}ms"><svg viewBox="0 0 80 60" aria-hidden="true">${card[2]}</svg><div><b>${card[0]}</b><p>${esc(card[1])}</p></div></div>`
    : '';
}
// the scope spins up when you take the watch
const rdBootHtml = () => {
  const age = Date.now() - rdBoot;
  return age < 2600
    ? `<div class="rd-boot" style="animation-delay:-${age}ms"><b>AIR WATCH</b><span>ANTENNA SPIN-UP · 60 NM · VANTA-3 HEAD</span></div>`
    : '';
};
// the end-of-watch report: how it went, and what to read again
function rdReportHtml(w) {
  const c = w.calls,
    ok = c.filter(x => x.ok).length,
    miss = c.filter(x => x.act === 'missed').length,
    wrong = c.length - ok - miss,
    pct = c.length ? ok / c.length : 1,
    g = !c.length ? '–' : pct >= 0.9 ? 'A' : pct >= 0.75 ? 'B' : pct >= 0.6 ? 'C' : pct >= 0.4 ? 'D' : 'F',
    mins = Math.max(1, Math.round((Date.now() - w.at) / 60000)),
    say = {
      A: 'Clean watch. I would put you on my runway any night.',
      B: 'Solid. Read the ones below and it is an A next time.',
      C: 'Passable. Too many guesses. Read every line below.',
      D: 'Not good enough for my runway yet. Read every line below.',
      F: 'That watch would have cost me aircraft. Back to the notices.',
      '–': 'Nothing to report. Quiet nights happen.'
    }[g],
    tips = [...new Set(c.filter(x => !x.ok).map(x => x.k))].map(k =>
      k === 'rwy'
        ? [
            'Runway 27',
            'One landing at a time: clear the first in the queue, wait while the runway is occupied, and a mayday always goes first.'
          ]
        : k === 'conflict'
          ? [
              'Two airliners at one height',
              'Same height and closing: radio one of them to climb 2,000 ft before they meet.'
            ]
          : [RADAR_KINDS[k].name, RADAR_KINDS[k].why]
    );
  return `<div class="rd-report"><div class="label">END OF WATCH · VANTA-3 / AIR WATCH · ${zNow()}</div>
 <div class="rd-grade g-${g === '–' ? 'n' : g}">${g}</div>
 <p class="rd-kade">“${esc(say)}” <small>— O. Kade, Site Chief</small></p>
 <div class="rd-nums"><span><b>${mins}</b> min on watch</span><span><b>${c.length}</b> tracks decided</span><span class="ok"><b>${ok}</b> right</span><span class="bad"><b>${wrong}</b> wrong</span><span class="bad"><b>${miss}</b> missed</span><span><b>${w.up}</b> scrambles · <b>${w.caught}</b> caught</span></div>
 ${tips.length ? `<h3>Read these again</h3><ul>${tips.map(([n, why]) => `<li><b>${esc(n)}</b> ${esc(why)}</li>`).join('')}</ul>` : ''}
 <div class="toolbar"><button class="action" data-rrep>Close the report</button><button data-rwatch>Take the watch again</button></div></div>`;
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
    [
      sw('storm', '<circle cx="5" cy="5" r="4"/>'),
      'Storm',
      'A storm cell. Tracks inside it fade out, sea echoes multiply, and while it sits over VANTA-3 the fighters cannot take off.'
    ],
    [
      sw('strobe', '<line x1="1" y1="9" x2="9" y2="1"/>'),
      'Bright line',
      'A jammer: someone filling the radar with noise along one bearing. Look for what sits at its end.'
    ],
    [
      sw('pair', `<path d="${RD_JET(5, 5)}"/>`),
      'Alert pair',
      'The two VANTA-3 fighters. Scramble them at a threat, then tap the scope to steer them.'
    ],
    [
      '<span class="rd-sw emg">7700</span>',
      'Red code',
      'An emergency squawk next to a callsign: 7700 mayday, 7600 radio failure, 7500 hijack.'
    ],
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
      sw('tanker', `<path d="${RD_JET(5, 5)}"/>`),
      'Tanker',
      'TEXACO 51, the refuelling aircraft. A dashed line is the hose: it is filling up a fighter.'
    ],
    [
      sw('iff', '<circle cx="5" cy="5" r="3"/>'),
      'Blue rings · IFF',
      'An IFF question going out. The answer is tagged on the track: FRIEND, CIVIL, or NO REPLY.'
    ],
    [
      sw('cf', '<line x1="1" y1="9" x2="9" y2="1"/>'),
      'Red line · CONFLICT',
      'Two aircraft within 1,000 ft of each other in height, closing. The clock is the time until they are closest. Radio one of them to climb.'
    ],
    [
      sw('low', '<path d="M3 3l4 4m0-4l-4 4"/>'),
      'LAST SEEN',
      'Something dropped below the radar here. 📍 marks where you think it went down.'
    ],
    [
      `<span class="rd-dots"><i class="new"></i><i class="ok"></i><i class="bad"></i><i class="chase"></i><i class="ghost"></i></span>`,
      'Colours',
      'Yellow: not dealt with. Green: right call. Red: wrong call or missed. Orange: the alert pair is chasing it. Violet: its time is wrong.'
    ]
  ];
  return `<details class="rd-key"${rdKeyOpen ? ' open' : ''}><summary>Map key: what is what</summary><ul>${k.map(([s, n, d]) => `<li>${s}<b>${n}</b> ${d}</li>`).join('')}</ul></details>`;
}
const rdStormSvg = () =>
  rdStorm
    ? `<circle cx="${rdStorm.x.toFixed(1)}" cy="${rdStorm.y}" r="${rdStorm.r}" fill="url(#rd-stg)"/><text class="lbl storm" x="${(rdStorm.x - 4).toFixed(1)}" y="${rdStorm.y + 0.8}">STORM</text>`
    : '';
const rdWxSvg = () =>
  (RD().filt || 0) >= 2
    ? ''
    : rdWx.map(c => `<circle cx="${c.x.toFixed(1)}" cy="${c.y}" r="${c.r}" fill="url(#rd-wxg)"/>`).join('');
const rdAltTxt = t =>
  t.alt
    ? t.alt >= 18000
      ? 'FL' + String(Math.round(t.alt / 100)).padStart(3, '0')
      : t.alt.toLocaleString('en') + ' ft'
    : 'no height';
const rdFmt = t => [
  ['Squawk', t.sq || 'none'],
  ...(t.iff ? [['IFF', rdIffTxt(t)]] : []),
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
  return `<div class="rd-talk"><div class="label">RADIO · GUARD 121.5 MHz</div>${t.talk.map(([w, s]) => `<p class="${w}">${w === 'you' ? '<b>You:</b> ' : w === 'them' ? `<b>${esc(t.cs || t.id)}:</b> ` : ''}${esc(s)}</p>`).join('')}${t.opts ? `<div class="rd-say-opts">${t.opts.map((o, i) => `<button data-rsay="${i}">${esc(o[0])}</button>`).join('')}</div>` : ''}</div>`;
}
const rdCuesHtml = t =>
  rdCues(t)
    .filter(([, u]) => u || !rdHintLvl())
    .map(([x]) => `<li>${esc(x)}</li>`)
    .join('') || '<li class="muted">Nothing urgent. Read the track yourself.</li>';
function rdCuesBox(t) {
  const L = rdHintLvl(),
    n = RD().ok,
    lvl = [
      rdMode() === 'live' ? `full hints until 15 right · you have ${n}` : 'simulator: full hints',
      `urgent only until 40 right · you have ${n}`,
      'off: you know this'
    ][L];
  return `<div class="rd-cues"><div class="label">WHAT THE RADAR TELLS YOU <small>${lvl}</small></div>${L === 2 && !t.hint ? `<button data-rhint>Show radar hints</button>` : `<ul>${rdCuesHtml(t)}</ul>`}</div>`;
}
function rdDetail() {
  const t = rdTracks.find(x => x.id === rdSel && !x.gone);
  if (!t)
    return `<div class="rd-detail none"><b>Pick a track</b><p class="muted small">Tap or click a track on the scope or its strip. Check its squawk, height, speed and zone against <b>Plans & notices</b>, radio it if you need to, then identify it and decide.</p></div>`;
  const k = RADAR_KINDS[t.kind];
  return `<div class="rd-detail"><div class="label">TRACK ${t.id}${t.res ? ' · DEALT WITH' : t.chase ? ' · ALERT PAIR CHASING' : ''}</div><h3>${esc(t.cs || 'NO CALLSIGN')}</h3>${k.echo ? `<p class="rd-echo small">Matches <button class="rec-link" data-file="${k.echo}">${k.echo}</button>, a record you have read.</p>` : ''}${t.res ? '' : rdCuesBox(t)}<div class="rd-live">${rdLiveHtml()}</div>
 ${rdTalkHtml(t)}${t.talk && !t.opts && (!t.res || rdCfNow.some(x => x.a === t || x.b === t)) ? rdBuildHtml(t) : ''}
 ${
   t.res
     ? `${t.opts || !rdCfNow.some(x => x.a === t || x.b === t) ? '' : `<div class="toolbar"><button data-rradio="${t.id}">📻 Radio again</button></div>`}<p class="rd-res ${t.res.ok ? 'ok' : 'bad'}">${t.res.ok ? '✓ Correct.' : '✗ Wrong call.'} It was: ${esc(k.name)}.</p>`
     : t.held
       ? `<p class="rd-res chase">ALERT 1 is on its wing. Give your order under the scope.</p>`
       : t.chase
         ? `<p class="rd-res chase">The alert pair is after it. Tap the scope to point them where it is going.</p>`
         : t.landing && t.clr
           ? `<p class="rd-res chase">Cleared to land. Watch it in: it is done when it touches down.</p>`
           : `${t.talk ? '' : '<p class="muted small rd-guard">Radio calls on the guard frequency, 121.5 MHz: the emergency channel every pilot listens to. Ask who it is, or tell it where to go.</p>'}<div class="toolbar">${t.opts ? '' : `<button data-rradio="${t.id}">📻 Radio ${t.talk ? 'again' : 'it'}</button>`}${t.alt == null || t.alt < 5000 ? `<button data-rmark="${t.id}">📍 ${t.mark ? 'Move the mark' : 'Mark where it lands'}</button>` : ''}<button data-riff>🔐 IFF challenge</button>${evPinBtn('track', (t.cs || 'No identity') + ' · ' + t.id, `Squawk ${t.sq || 'none'} · ${t.spd} kt · ${rdZone(t)}`, '2031-01-28 ' + zAt(t.born).slice(0, 5), t.ahead ? 'ghost' : k.echo || '')}</div>
 <label class="rd-cls">Identify <select data-rcls>${RADAR_CLASSES.map(([v, n]) => `<option value="${v}">${n}</option>`).join('')}</select></label>
 ${rdCallIn?.id === t.id ? rdCallHtml(t) : `<div class="rd-acts">${RADAR_ACTS.map(([a, n, why]) => `<button class="${a === 'log' ? 'action' : a === 'intercept' ? 'danger' : ''}" data-ract="${a}">${n}<small>${esc(why)}</small></button>`).join('')}</div>`}`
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
 <h3>Squawk codes</h3><ul><li><b>7000</b> light aircraft flying by sight, no flight plan needed. Radio it if it is heading somewhere it should not be.</li><li><b>7700</b> MAYDAY: in serious trouble. Radio it and talk it down at VANTA-3, runway 27.</li><li><b>7600</b> radio failure: it cannot hear you and will fly its flight plan. Log it; never scramble on it.</li><li><b>7500</b> hijack. Do not let on over the radio. Call Security.</li><li><b>none</b> no transponder: balloons, clutter, drones, and what flies in R-4808.</li></ul>
 <h3>The radio</h3><ul><li><b>Radio it</b> calls the track on the guard frequency, 121.5 MHz, the emergency channel every pilot listens to. Pilots answer; drones, balloons and echoes do not. Pick what you say; some talks go on for a few turns.</li></ul>
 <h3>Weather and jamming</h3><ul><li><b>Storm cells</b> blow in off the sea. Tracks inside one fade out, and while a cell sits over VANTA-3 the alert pair cannot take off.</li><li><b>Jamming</b> shows as a bright line along one bearing. The jammer sits at its end, usually a ship. Call the Coast Guard.</li></ul>
 <h3>The alert pair</h3><ul><li>Scramble at a threat heading for the runway, a smuggler, or an escort order. They roll down runway 27 first, so give them a few seconds. Once they are airborne, <b>tap the scope</b> to give them a heading; they turn hard but not instantly. Watch the fuel under the scope: at <b>bingo</b> they have one minute left.</li><li>When they catch it they sit on its wing and wait for your <b>order</b>, a minute at most. <b>Shadow it</b>: follow it, for a friendly you escort. <b>Force it to land</b>: lead it down at VANTA-3, for a pilot breaking the law. <b>Shoot it down</b>: only for something with nobody on board. Firing on an aircraft with people in it is an infraction.</li></ul>
 <h3>Separation</h3><ul><li>Two airliners at the same height, closer than 1,000 ft, must never meet. The scope draws a red <b>CONFLICT</b> line between them with the time until they are closest. Radio one of them and tell it to climb 2,000 ft. If they pass at one height, that is a loss of separation on your watch.</li></ul>
 <h3>Rare nights</h3><ul><li><b>Swarm:</b> five drones as one. Too many for the pair: call Security so the airfield takes cover.</li><li><b>Airliner squawking 7700:</b> bring it into VANTA-3. It lands before anyone else.</li><li><b>Asking for asylum on guard:</b> a foreign pilot. Send the pair and lead it down. Never shoot.</li><li><b>Trainer lost in cloud:</b> radio it a heading home, then clear it to land.</li></ul> <h3>Smugglers</h3><ul><li>Coastal police: small planes fly in low off the sea, switch the transponder off over the coast and land on farm strips in the hills. Force one down with the alert pair, or, if it drops off the radar, press <b>📍 Mark where it lands</b>, tap the spot, and call the police with the mark.</li></ul>
 <h3>Calling it in</h3><ul><li><b>📞 Call it in</b> for what the fighters cannot fix. <b>Security</b> takes spies, hijacks and anything impossible; the <b>Coast Guard</b> takes ships; the <b>police</b> take smugglers. Send proof: the squawk, the radio transcript once it has caught a lie, the IFF reply, the first-seen time, the track, or your mark. Weak proof is sent back once; a second miss is a wrong call.</li><li><b>🔐 IFF challenge</b> asks a transponder for the military friend code. Friendly military answer MODE 4 VALID; airliners and light aircraft answer with an ordinary code; drones and test traffic do not answer.</li></ul>
 <h3>Giving instructions</h3><ul><li>Once you have radioed a track, build a call: tap who it is for, what to do (turn, climb or descend, cleared to land), then the number, and Transmit. Name the wrong callsign and the wrong aircraft does it.</li><li>Faster: pick a track, then <b>drag a line out of it</b> on the scope. Let go and the new heading goes out on the radio.</li></ul>
 <h3>Runway 27</h3><ul><li>Everything landing at VANTA-3 queues under the scope: trainers home from SABLE, REACH 41, a mayday, a smuggler being led in. One at a time: <b>Clear to land</b> the first, and wait while the runway is occupied. <b>Hold</b> sends one round in circles. Arriving without a clearance, or onto a busy runway, is a go-around. A mayday always lands first.</li></ul>
 <h3>Two jets and the tanker</h3><ul><li>With the pair airborne together, scramble at a second target and <b>ALERT 2 breaks off</b> after it. Tap a jet, or its name under the scope, to pick which one your taps steer.</li><li>Fuel is short. <b>⛽ Call the tanker</b> once per sortie: TEXACO 51 comes up from over Aske, finds the jet and fills it up.</li></ul>
 <h3>The knobs</h3><ul><li><b>Gain</b>: high sees into storms but fills the scope with speckle; low loses small, low echoes.</li><li><b>Clutter filter</b>: SEA hides sea echoes; RAIN also hides rain and balloons; SLOW hides anything under 100 knots, drones included. Turn it back down when something slow could be coming.</li></ul>
 <h3>Escort orders</h3><ul><li>Now and then VANTA-3 Ops sends an escort order for a transport with a passenger. Scramble the pair at it, identified as military, and order them to <b>shadow</b> it all the way in. Landing without its escort is a failed order.</li></ul>
 <h3>Busy periods</h3><ul><li>The evening <b>rush</b> brings a bank of airliners through J-19 for eight minutes, then it goes quiet. Rush hour is when heights get crowded.</li></ul>
 <h3>Radar hints</h3><ul><li>The plain hints under each track fade as you earn your stripes. Until 15 right calls you get all of them; until 40, only the urgent ones; after that, only when you ask.</li></ul></div>`;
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
const rdSteerTxt = p => {
  if (p.hold) {
    const tg = rdTracks.find(x => x.id === p.hold);
    return p.order
      ? `${p.cs} · ${RADAR_ORDERS.find(x => x[0] === p.order)[1].toLowerCase()} · ${tg?.cs || 'target'}`
      : `${p.cs} on its wing · ${p.vid ? 'your order' : 'read the photo'}, or they come home in ${rdMs(RADAR_PAIR.wait * 1000 - (Date.now() - p.holdAt))}`;
  }
  const f = p.fuel - Date.now();
  return `${p.cs} ${p.spd < RADAR_PAIR.spd ? 'rolling' : 'airborne'} · heading ${String(Math.round(p.want)).padStart(3, '0')}° · fuel ${rdMs(f)}${f < 20000 ? ' · BINGO, nearly out' : ''} · tap the scope to steer`;
};
// what changes the order panel; the countdown alone does not
const rdOrdKey = p =>
  [
    p.hold && !p.order ? [p.vid, p.sig, p.miss.length].join() : '',
    rdPairs().map(j => j.id + (j.hold && !j.order ? '!' : '')),
    p.id,
    rdTankBtn(p)
  ].join('|');
// the tanker can be called once per sortie, while the jet is flying free
const rdTankBtn = p => !p.hold && !p.tanked && !rdTanker() && p.spd >= RADAR_PAIR.spd;
const rdJetsHtml = p => {
  const P = rdPairs();
  return `${P.length > 1 ? `<div class="rd-jets">${P.map(j => `<button class="${j === p ? 'on' : ''}" data-rjet="${j.id}">${j.cs}${j.hold && !j.order ? ' ⚠' : ''}</button>`).join('')}</div>` : ''}<span class="rd-st">${rdSteerTxt(p)}</span>${rdTankBtn(p) ? '<button class="rd-tank" data-rtank>⛽ Call the tanker</button>' : ''}`;
};
function rdOrdHtml(p) {
  if (!p.hold || p.order) return '';
  const tg = rdTracks.find(x => x.id === p.hold),
    ph = RADAR_PHOTO[tg?.kind];
  if (!p.vid)
    return `<div class="rd-ord rd-photo"><svg viewBox="0 0 120 56" aria-label="Photo from ALERT 1">${ph.svg}${ph.spots.map(([x, y, n], i) => `<circle class="spot${p.miss.includes(i) ? ' miss' : ''}" cx="${x}" cy="${y}" r="6" data-rvid="${i}"><title>${esc(n)}</title></circle>`).join('')}</svg><div><b>ALERT 1 sent a photo.</b> Tap what gives it away.<div class="rd-chips">${ph.spots.map(([, , n], i) => `<button class="${p.miss.includes(i) ? 'miss' : ''}" data-rvid="${i}">${esc(n)}</button>`).join('')}</div></div></div>`;
  const sig = RADAR_SIGNALS[p.sig];
  return `${p.sigTxt ? `<p class="rd-sig">${esc(p.sigTxt)}</p>` : ''}<div class="rd-ord">${RADAR_ORDERS.map(
    ([o, n, why]) =>
      o === 'land'
        ? sig
          ? `<button data-rsig>${n}: ${sig[1].toLowerCase()}<small>${esc(sig[2])}</small></button>`
          : ''
        : `<button class="${o === 'shoot' ? 'danger' : ''}" data-rord="${o}">${n}<small>${esc(why)}</small></button>`
  ).join('')}</div>`;
}
// the two knobs under the scope; a tap turns each one notch
function rdKnobs() {
  return `<div class="rd-knobs">${Object.entries(RADAR_KNOBS)
    .map(([k, [n, lv, help]]) => {
      const v = k === 'gain' ? (RD().gain ?? 1) : RD().filt || 0;
      return `<div class="rd-knob-w"><button class="rd-knob" data-rknob="${k}" style="--a:${-120 + (v / (lv.length - 1)) * 240}deg" aria-label="${n}: ${lv[v]}. Tap to turn"><i></i></button><div><b>${n.toUpperCase()} · ${lv[v]}</b><small>${help}</small></div></div>`;
    })
    .join('')}</div>`;
}
// runway 27: who is coming in, in order, and whether the runway is free
const rdRwyKey = () =>
  rdQueue()
    .map(t => t.id + (t.clr ? 'c' : '') + (t.holdPat ? 'h' : '') + Math.round(rdNm(t) / 3))
    .join() + Math.ceil(Math.max(0, rdRwy - Date.now()) / 5000);
function rdRwyHtml() {
  const Q = rdQueue(),
    left = rdRwy - Date.now();
  if (!Q.length && left <= 0) return '';
  return `<div class="rd-rwy"><div class="rd-rwy-h"><svg class="rd-rwy-strip" viewBox="0 0 100 14" aria-hidden="true"><rect x="2" y="3" width="96" height="8"/><path class="cl" d="M8 7h84"/><text x="3.5" y="13.4">27</text><text x="90" y="13.4">09</text>${left > 0 ? `<g class="pl" style="animation-delay:-${RADAR_RWY.busy * 1000 - left}ms"><path transform="translate(0 7) rotate(-90) scale(1.6)" d="${RD_JET(0, 0)}"/></g>` : ''}</svg><b>RUNWAY 27 · ${left > 0 ? 'OCCUPIED ' + rdMs(left) : 'CLEAR'}</b></div>${Q.map(
    (t, i) =>
      `<div class="rd-rwy-row${t.clr ? ' clr' : ''}${t.sq === '7700' ? ' emg' : ''}"><span class="n">${i + 1}</span><b>${esc(t.cs || t.id)}</b><span>${rdNm(t)} NM</span><span>${t.clr ? 'cleared to land' : t.holdPat ? 'holding' : 'waiting'}${t.sq === '7700' ? ' · MAYDAY' : ''}</span>${t.clr ? '' : `<button data-rclr="${t.id}">Clear to land</button><button data-rhld="${t.id}">${t.holdPat ? 'Continue in' : 'Hold'}</button>`}</div>`
  ).join('')}</div>`;
}
function radarApp() {
  const m = rdMode();
  if (m === 'rank')
    return `<div class="pad rd-closed">${header('VANTA-3 / AIR WATCH', 'Air Watch')}${qualClosed('air')}${rdTiers()}</div>`;
  if (m === 'gate') return qualGate('air');
  const tabs = [
    ['scope', 'Scope'],
    ['notes', 'Plans & notices'],
    ['log', 'Watch log'],
    ['tiers', 'Controls'],
    ...(m === 'ride' ? [] : [['drills', 'Drills']])
  ];
  const r = RD(),
    p = rdPair();
  return `<div class="radar">${qualBanner('air')}${incStrip()}<div class="rd-top"><div><small>VANTA-3 / AIR WATCH · 60 NM</small><b>${m === 'drill' ? 'DRILL' : m === 'sim' ? 'SIMULATOR' : r.on ? 'ON WATCH' : 'OFF WATCH'}</b></div>${m === 'live' ? `<span class="rd-score">${r.ok} right · ${r.bad} wrong</span><button data-rwatch>${r.on ? 'Hand over the watch' : 'Take the watch'}</button>` : ''}</div>
 <div class="toolbar apptabs">${tabs.map(([k, n]) => `<button data-rtab="${k}" class="${rdTab === k ? 'on' : ''}">${n}</button>`).join('')}</div>
 ${
   rdTab === 'notes'
     ? rdNotices()
     : rdTab === 'log'
       ? rdLogHtml()
       : rdTab === 'tiers'
         ? rdTiers()
         : rdTab === 'drills'
           ? rdDrillsHtml()
           : rdReport
             ? rdReportHtml(rdReport)
             : `${rdCoachHtml()}<div class="rd-split"><div class="rd-left"><div class="rd-scopebox"><div class="rd-hud">${rdHud()}</div>${rdScope()}${p ? `<div class="rd-steer" data-k="${rdOrdKey(p)}">${rdJetsHtml(p)}${rdOrdHtml(p)}</div>` : ''}${rdBootHtml()}${rdFxHtml()}</div>${rdKnobs()}<div class="rd-rwy-box" data-k="${rdRwyKey()}">${rdRwyHtml()}</div>${rdProf()}</div><aside>${rdKey()}<div class="rd-strips">${rdStrips()}</div>${rdDetail()}</aside></div>`
 }</div>`;
}
// ---------- guided drills (RADAR_DRILLS) ----------
function rdDrillsHtml() {
  const done = RD().drills || [];
  return `<div class="pad rd-drills"><p class="muted small">Practice one skill at a time on a cleared scope. A coach tells you each step and points at what to press. Nothing in a drill counts: no score, no simulator streak, no infractions.</p>${RADAR_DRILLS.map(
    (x, i) =>
      `<div class="rd-drill${done.includes(x.id) ? ' done' : ''}"><span class="n">${done.includes(x.id) ? '✓' : i + 1}</span><div><b>${esc(x.name)}</b><small>${esc(x.skill)}</small></div><button class="action" data-rdrill="${x.id}">${done.includes(x.id) ? 'Again' : 'Start'}</button></div>`
  ).join('')}</div>`;
}
function rdCoachHtml() {
  const d = rdDrill;
  if (!d) return '';
  const x = RADAR_DRILLS.find(y => y.id === d.id),
    bad = d.t.res && !d.t.res.ok;
  return `<div class="rd-coach${bad ? ' bad' : d.end ? ' ok' : ''}"><div class="label">DRILL · ${esc(x.name.toUpperCase())} · ${d.end ? 'DONE' : `STEP ${d.i + 1} OF ${x.steps.length}`}</div><p>${esc(bad ? `Not quite. It was: ${RADAR_KINDS[d.t.kind].name.toLowerCase()}. ${RADAR_KINDS[d.t.kind].why}` : d.end ? 'Done. That is the whole of it.' : x.steps[d.i][0])}</p><div class="toolbar">${bad ? `<button class="action" data-rdrill="${d.id}">Try again</button>` : ''}<button${d.end ? ' class="action"' : ''} data-rdrill-end>${d.end ? 'Back to drills' : 'End drill'}</button></div></div>`;
}
function rdDrillGo(id) {
  if (rdDrill) rdDrillEnd(true);
  rdDrill = { id, i: 0, keep: rdTracks, on: RD().on, next: rdNext };
  rdTracks = [];
  Object.assign(RD(), { on: true });
  rdSel = rdCallIn = rdBuild = rdFx = null;
  rdNext = Infinity; // nothing else spawns during a drill
  RADAR_DRILLS.find(x => x.id === id).setup(rdDrill);
  rdTab = 'scope';
  refreshApp('radar');
}
function rdDrillEnd(quiet) {
  const d = rdDrill;
  if (!d) return;
  rdDrill = null;
  rdTracks = d.keep;
  RD().on = d.on;
  rdNext = Date.now() + 5000;
  rdSel = rdCallIn = rdBuild = rdFx = rdJet = null;
  if (!quiet) ((rdTab = 'drills'), refreshApp('radar'));
}
const rdDrillHl = () => {
  const d = rdDrill,
    st = d && !d.end && RADAR_DRILLS.find(y => y.id === d.id).steps[d.i];
  return st ? st[2](d) : '';
};
// each moment: move to the next step once this one is done, and point at what to press
function rdDrillTick() {
  const d = rdDrill,
    w = windows.get('radar');
  if (!d || !w) return;
  const x = RADAR_DRILLS.find(y => y.id === d.id),
    st = x.steps[d.i];
  if (!d.end && st && !(d.t.res && !d.t.res.ok) && st[1](d)) {
    if (++d.i >= x.steps.length) {
      d.end = true;
      RD().drills = [...new Set([...(RD().drills || []), d.id])];
      toast('DRILL DONE');
      save();
    }
    return refreshApp('radar');
  }
  w.querySelectorAll('.rd-hl').forEach(e => e.classList.remove('rd-hl'));
  if (rdTab === 'scope') w.querySelector(rdDrillHl() || null)?.classList.add('rd-hl');
}
setInterval(rdDrillTick, 400);
// redraw the moving parts only, so the controls keep their state; full=true redraws the whole app
function rdDraw(full) {
  const w = windows.get('radar');
  if (!w) return;
  if (full || !w.querySelector('.rd-tracks')) return rdTab === 'scope' || full ? refreshApp('radar') : null;
  const p = rdPair(),
    st = w.querySelector('.rd-steer');
  if (!!st !== !!p || (st && st.dataset.k !== rdOrdKey(p))) return refreshApp('radar');
  if (st) st.querySelector('.rd-st').textContent = rdSteerTxt(p);
  const rb = w.querySelector('.rd-rwy-box');
  if (rb && rb.dataset.k !== rdRwyKey()) ((rb.innerHTML = rdRwyHtml()), (rb.dataset.k = rdRwyKey()));
  w.querySelector('.rd-tracks').innerHTML = rdTracksSvg();
  w.querySelector('.rd-wx').innerHTML = rdWxSvg();
  w.querySelector('.rd-storm').innerHTML = rdStormSvg();
  const pd = w.querySelector('.rd-prof-dots');
  if (pd) pd.innerHTML = rdProfDots();
  w.querySelector('.rd-scope').classList.toggle('steer', !!p || !!rdMarking);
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
// or, after "Mark where it lands", drops the pin there
document.addEventListener('click', e => {
  const s = e.target.closest?.('.rd-scope'),
    m = s && rdMarking && rdTracks.find(x => x.id === rdMarking && !x.gone),
    p = s && rdPair(); // a tap on a track steers too: players tap the drone they are chasing
  if (m) {
    const q = zpPoint(s, e.clientX, e.clientY);
    m.mark = { x: +q.x.toFixed(1), y: +q.y.toFixed(1) };
    rdMarking = null;
    rdSel = m.id;
    e.rdUsed = true; // not a track pick
    return rdDraw(true);
  }
  if (!p || p.hold || e.target.closest('[data-rjet]')) return;
  const q = zpPoint(s, e.clientX, e.clientY),
    at = { x: +q.x.toFixed(1), y: +q.y.toFixed(1) };
  p.want = rdBearing(p, at);
  p.aim = at;
  rdDraw();
});
// drag a new heading out of the selected aircraft: it goes out as a radio call, and the pilot reads it back.
// Caught before the scope's pan, so the drag does not move the map.
let rdVecEat = false;
addEventListener(
  'pointerdown',
  e => {
    const g = e.target.closest?.('.rd-scope .rd-tk.sel'),
      t = g && rdTracks.find(x => x.id === g.dataset.rtk && !x.gone);
    if (!t || !RD_TALKS.includes(t.kind) || t.res) return;
    e.stopPropagation();
    rdVec = { id: t.id, x: e.clientX, y: e.clientY, moved: false };
  },
  true
);
addEventListener(
  'pointermove',
  e => {
    if (!rdVec) return;
    const s = document.querySelector('.rd-scope'),
      t = rdTracks.find(x => x.id === rdVec.id && !x.gone);
    if (!s || !t) return (rdVec = null);
    if (!rdVec.moved && Math.hypot(e.clientX - rdVec.x, e.clientY - rdVec.y) < 8) return;
    e.stopPropagation();
    rdVec.moved = true;
    const q = zpPoint(s, e.clientX, e.clientY);
    rdVec.hdg = (Math.round(rdBearing(t, q) / 5) * 5) % 360;
    s.querySelector('.rd-vecl').innerHTML =
      `<line x1="${t.x}" y1="${t.y}" x2="${q.x.toFixed(1)}" y2="${q.y.toFixed(1)}"/><text x="${(q.x + 1.5).toFixed(1)}" y="${(q.y - 1).toFixed(1)}">${String(rdVec.hdg).padStart(3, '0')}°</text>`;
  },
  true
);
addEventListener(
  'pointerup',
  e => {
    const v = rdVec;
    rdVec = null;
    if (!v?.moved) return;
    e.stopPropagation();
    rdVecEat = true;
    setTimeout(() => (rdVecEat = false), 0);
    const t = rdTracks.find(x => x.id === v.id && !x.gone);
    if (!t) return;
    rdBuild = { id: t.id, cs: t.cs || '*', ins: 'hdg', val: v.hdg };
    rdTx(t);
    refreshApp('radar');
  },
  true
);
addEventListener(
  'click',
  e => {
    if (rdVecEat && e.target.closest?.('.rd-scope')) (e.stopPropagation(), (rdVecEat = false));
  },
  true
);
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
  if (rdDrag?.skip || e.rdUsed) return;
  const ord = e.target.closest('[data-rord]');
  if (ord) return rdOrder(ord.dataset.rord);
  if (e.target.closest('[data-rsig]')) return rdSignal();
  const jet = e.target.closest('[data-rjet]');
  if (jet) return ((rdJet = jet.dataset.rjet), rdDraw(true));
  if (e.target.closest('[data-rtank]')) return (rdCallTanker(), rdDraw(true));
  const kn = e.target.closest('[data-rknob]');
  if (kn) {
    const k = kn.dataset.rknob,
      n = RADAR_KNOBS[k][1].length;
    RD()[k] = ((k === 'gain' ? (RD().gain ?? 1) : RD().filt || 0) + 1) % n;
    save();
    return rdDraw(true);
  }
  const rc = e.target.closest('[data-rclr],[data-rhld]');
  if (rc) {
    const t = rdTracks.find(x => x.id === (rc.dataset.rclr || rc.dataset.rhld));
    if (t && rc.dataset.rclr) rdClear(t);
    else if (t) t.holdPat = !t.holdPat;
    return rdDraw(true);
  }
  const vid = e.target.closest('[data-rvid]');
  if (vid) return (e.stopPropagation(), rdVid(+vid.dataset.rvid), rdDraw(true));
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
  const dr = e.target.closest('[data-rdrill]');
  if (dr) return rdDrillGo(dr.dataset.rdrill);
  if (e.target.closest('[data-rdrill-end]')) return rdDrillEnd();
  const tb = e.target.closest('[data-rtab]');
  if (tb) {
    rdTab = tb.dataset.rtab;
    return refreshApp('radar');
  }
  if (e.target.closest('[data-rwatch]')) {
    RD().on = !RD().on;
    if (RD().on) rdStart();
    else if (rdMode() === 'live' && RD().w) {
      // handing over: the report, and a fresh tally for the next watch
      rdReport = RD().w;
      RD().w = null;
      rdFeats(rdReport);
      rdTab = 'scope';
    }
    save();
    return refreshApp('radar');
  }
  if (e.target.closest('[data-rrep]')) {
    rdReport = null;
    return refreshApp('radar');
  }
  if (e.target.closest('[data-rfx]')) {
    rdFx = null;
    return refreshApp('radar');
  }
  const t = rdTracks.find(x => x.id === rdSel && !x.gone);
  if (!t) return;
  if (e.target.closest('[data-rhint]')) {
    t.hint = true;
    return refreshApp('radar');
  }
  // a dealt-with track can still be talked to while it is in a conflict
  if (t.res && !t.opts && !rdCfNow.some(x => x.a === t || x.b === t)) return;
  const bw = e.target.closest('[data-rbw],[data-rbi],[data-rbv]');
  if (bw) {
    const d = bw.dataset;
    if (d.rbw) rdBuild.cs = d.rbw;
    if (d.rbi) Object.assign(rdBuild, { ins: d.rbi, val: null });
    if (d.rbv) rdBuild.val = +d.rbv;
    return refreshApp('radar');
  }
  if (e.target.closest('[data-rtx]')) return (rdTx(t), refreshApp('radar'));
  if (t.res) {
    if (e.target.closest('[data-rradio]')) rdRadio(t);
    const sy = e.target.closest('[data-rsay]');
    if (sy) rdTalk(t, +sy.dataset.rsay);
    return refreshApp('radar');
  }
  if (e.target.closest('[data-riff]')) return (rdIff(t), refreshApp('radar'));
  const ag = e.target.closest('[data-rag]');
  if (ag) return ((rdCallIn.to = ag.dataset.rag), refreshApp('radar'));
  const pf = e.target.closest('[data-rpf]');
  if (pf) {
    const k = pf.dataset.rpf;
    rdCallIn.pf = pf.checked ? [...rdCallIn.pf, k] : rdCallIn.pf.filter(x => x !== k);
    return;
  }
  if (e.target.closest('[data-rcancel]')) return ((rdCallIn = null), refreshApp('radar'));
  if (e.target.closest('[data-rsend]')) return (rdCallSend(t), refreshApp('radar'));
  if (e.target.closest('[data-rmark]')) {
    rdMarking = t.id;
    toast('TAP THE SCOPE WHERE IT WENT DOWN');
    return rdDraw(true);
  }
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
    if (a.dataset.ract === 'intercept' && rdGrounded())
      return toast('ALERT PAIR GROUNDED: STORM OVER VANTA-3. LOG IT OR CLOSE THE RANGE.');
    if (a.dataset.ract === 'report') return ((rdCallIn = { id: t.id, cls, to: '', pf: [] }), refreshApp('radar'));
    rdResolve(t, a.dataset.ract, cls);
  }
});
// taking the watch: a few ordinary tracks so the scope is never empty
function rdStart() {
  rdReport = null;
  rdBoot = Date.now();
  if (rdMode() === 'live') RD().w ||= { at: Date.now(), calls: [], up: 0, caught: 0 };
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
