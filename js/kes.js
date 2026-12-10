// Survey Control (app: kes), tier 5 of the facility controls: the NIGHTGLASS dive station. KESTREL holds station over
// Contact 118 and flies SKATE-4 on its tether. Situations arrive (a dive window, drift, swell, tether wear, the
// light in module C, the buoy packet, the old cable); for each you choose one action. A dive window is right to
// launch only if the forecast on the Weather tab holds. The Dive tab is a live side view of ship, tether and wreck.
// Issued after Site Command, at case rank INVESTIGATOR, with a KESTREL read-in (js/quals.js). Data: js/data/kes.js.

Object.assign(progress, { kes: { on: false, ok: 0, bad: 0, log: [], rov: 'deck' } }, { ...progress });
let kesTasks = [],
  kesSeq = progress.kes.seq || 0, // kept in the save so a reload does not reuse task numbers
  kesNext = 0,
  kesTab = 'dive',
  kesSig = '',
  kesTrainRov = 'deck', // SKATE-4 in the simulator or on the check ride is pretend
  kesPlanAt = 0, // a planned launch: when SKATE-4 goes over the side
  kesDrill = null, // a guided drill running: { id, i (step), t (the situation it grades), end, keep (the shift's state) }
  kesReport = null; // the end-of-shift report, shown after a hand-back
const KS = () => progress.kes;
const kesMode = () => qualMode('kes');
const kesIssued = () => kesMode() === 'live' && !kesDrill; // nothing in a drill counts
const kesFeat = k => kesIssued() && ((KS().feats ||= {})[k] = true);
const kesOpen = () => kesTasks.filter(t => !t.res);
const kesAct = k => KES_ACTS.find(a => a[0] === k);
const kesRov = () => (kesIssued() ? KS().rov : kesTrainRov);
const kesSetRov = v => (kesIssued() ? (KS().rov = v) : (kesTrainRov = v));

// ---------- the forecast: hourly sea states for a dive window ----------
function kesForecast() {
  const f = [Math.floor(rnd(1, 4))];
  while (f.length < 8) f.push(Math.max(1, Math.min(6, f.at(-1) + Math.floor(rnd(-1, 2)))));
  return stormOn() ? f.map((x, i) => Math.min(6, x + (i < 4 ? 2 : 1))) : f; // the regional storm front (js/world.js)
}
// a dive starting at hour s fits if all its hours are in the forecast and at the limit or below
const kesStartOk = (fc, s) => s + KES_DIVE_H <= fc.length && fc.slice(s, s + KES_DIVE_H).every(x => x <= KES_SEA_MAX);
const kesFirst = fc => fc.findIndex((x, s) => kesStartOk(fc, s));
const kesWindowOk = fc => kesStartOk(fc, 0);
// the right action and why, for any situation
function kesRight(t) {
  const s = KES_SIT[t.kind];
  if (t.kind !== 'window') return [s.right, s.why];
  const f = kesFirst(t.fc);
  return f === 0
    ? ['launch', `The forecast holds at ${KES_SEA_MAX} or below for all ${KES_DIVE_H} hours from now: launch.`]
    : f > 0
      ? [
          'plan',
          `Hour +${t.fc.slice(0, KES_DIVE_H).findIndex(x => x > KES_SEA_MAX)} is above sea state ${KES_SEA_MAX}, but +${f}h to +${f + KES_DIVE_H}h hold: plan the launch for +${f}h.`
        ]
      : ['hold', `No ${KES_DIVE_H} hours in a row of the forecast stay at sea state ${KES_SEA_MAX} or below: hold.`];
}
// the dive plan: start hour s (-1: hold) and tether length; any start whose hours hold is right
function kesPlan(t, s, teth) {
  const f = kesFirst(t.fc),
    notes = [];
  if (s < 0 ? f >= 0 : !kesStartOk(t.fc, s))
    notes.push(
      s < 0
        ? `+${f}h to +${f + KES_DIVE_H}h hold at sea state ${KES_SEA_MAX} or below: that is a window.`
        : `Hour +${t.fc.slice(s, s + KES_DIVE_H).findIndex(x => x > KES_SEA_MAX) + s} is above sea state ${KES_SEA_MAX}${f >= 0 ? `; the window is +${f}h` : '; there is no window: hold'}.`
    );
  if (s >= 0 && teth !== KES_TETHER.right)
    notes.push(`A ${teth} m tether is ${KES_TETHER.why[teth]}. ${KES_DEPTH} m down, take ${KES_TETHER.right} m.`);
  if (s === 0 && kesRov() === 'deck') {
    kesSetRov('down');
    if (kesIssued()) storyEvent('kes:dive');
  }
  if (s > 0) kesPlanAt = Date.now() + s * KES_HOUR_MS;
  logAccess('SURVEY CONTROL', s < 0 ? 'HOLD' : `DIVE PLAN +${s}H, ${teth} M TETHER`, { src: 'KESTREL' });
  kesGrade(
    t,
    !notes.length,
    `${KES_SIT.window.title}: ${s < 0 ? 'hold' : s ? `launch planned for +${s}h, ${teth} m tether` : `launch now, ${teth} m tether`}.${notes.length ? ' ' + notes.join(' ') : ''}`
  );
}
// ---------- the sonar search ----------
function kesSonarStart(t) {
  const c = [{ lane: 1 + Math.floor(Math.random() * 3), k: 'frame' }];
  // decoys east of lane 1: a drum (straight edges, too short) and a boulder (tall enough, ragged)
  for (const k of ['drum', 'rock', pick(['rock', 'drum'])]) c.push({ lane: 1 + Math.floor(Math.random() * 3), k });
  // spread the contacts in each lane along the track
  c.forEach(a => {
    const same = c.filter(b => b.lane === a.lane);
    a.y = (same.indexOf(a) + 0.5) / same.length;
  });
  Object.assign(t, { c, swept: [] });
}
function kesSweep(t, l) {
  if (t.swept.includes(l)) return;
  if (t.swept.length >= KES_SONAR.passes) return toast('NO PASSES LEFT: MARK WHAT YOU HAVE');
  t.swept.push(l);
  kesDraw(true);
}
function kesMark(t, i) {
  const c = t.c[+i],
    [what, h, straight] = KES_SONAR.kinds[c.k];
  if (!t.swept.includes(c.lane)) return;
  if (c.k === 'frame' && !t.swept.includes(0)) kesFeat('sonar');
  kesGrade(
    t,
    c.k === 'frame',
    `${KES_SIT.sonar.title}: marked ${what} in lane ${c.lane + 1}.${c.k === 'frame' ? '' : ` ${straight ? `Straight edges, but its shadow is half as long: ${h} m tall, not 2.` : 'Its shadow is ragged: rock, not a frame.'} The frame casts a long, straight-edged shadow.`}${t.swept.includes(0) ? ' Lane 1 was a wasted pass: the current ran east.' : ''}`
  );
}
// the sea state now: from the newest dive window, else calm enough
const kesSea = () => kesTasks.find(t => t.fc)?.fc[0] ?? 2;

// ---------- situations ----------
function kesSpawn(kind) {
  const t = { id: 'SV-' + (1180 + (progress.kes.seq = ++kesSeq) - 1), kind, born: Date.now() };
  if (kind === 'window') t.fc = kesForecast();
  if (kind === 'sonar') kesSonarStart(t);
  kesFlyStart(t);
  kesTasks.unshift(t);
  kesTasks.length = Math.min(kesTasks.length, 30);
  pushAlert('SURVEY CONTROL', `${t.id}: ${KES_SIT[kind].title}.`);
  return t;
}
function kesPickKind() {
  const open = kesOpen().map(t => t.kind),
    rov = kesRov();
  const mix = Object.entries(KES_SIT).filter(
    ([k, s]) => s.w && !open.includes(k) && stage() >= (s.stage || 0) && (!s.rov || s.rov === rov)
  );
  if (!mix.length) return null;
  let n = Math.random() * mix.reduce((s, [, v]) => s + v.w, 0);
  for (const [k, v] of mix) if ((n -= v.w) < 0) return k;
  return mix[0][0];
}
function kesGrade(t, ok, what) {
  t.res = { ok };
  logAccess('SURVEY CONTROL', `${t.id} ${KES_SIT[t.kind].title.toUpperCase()}`, {
    src: 'KESTREL',
    ...(ok ? {} : { flag: 'Wrong call' })
  });
  toast(ok ? `${t.id}: CORRECT` : t.fin ? `${t.id}: TETHER PARTED` : `${t.id}: WRONG CALL`);
  if (!kesIssued()) kesDrill || qualScore('kes', ok, what);
  else {
    (KS().w ||= { at: Date.now(), calls: [] }).calls.push({ k: t.kind, ok });
    KS()[ok ? 'ok' : 'bad']++;
    KS().log.unshift({ at: zNow(), what, ok });
    KS().log.length = Math.min(KS().log.length, 40);
    checkRank();
  }
  save();
  kesDraw(true);
}
function kesDo(t, act) {
  const [right, why] = kesRight(t),
    ok = act === right,
    name = kesAct(act)[1];
  // what the action does to the ship and the ROV
  if (act === 'launch' && kesRov() === 'deck') {
    kesSetRov('down');
    if (kesIssued()) storyEvent('kes:dive');
  }
  if (act === 'recover' && kesRov() === 'down') kesSetRov('deck'); // a lost ROV stays lost
  if (ok && t.kind === 'light' && kesIssued()) storyEvent('kes:light');
  logAccess('SURVEY CONTROL', name.toUpperCase(), { src: 'KESTREL' });
  kesGrade(t, ok, `${KES_SIT[t.kind].title}: ${name}.${ok ? '' : ` Right: ${kesAct(right)[1]}. ${why}`}`);
}
// ---------- flying SKATE-4 by hand (survey run) and freeing a snagged tether ----------
const kesInMod = ([x, y]) => KES_FLY.mods.find(([, mx, my, w, h]) => x > mx && x < mx + w && y > my && y < my + h);
function kesFlyStart(t) {
  if (t.kind === 'survey') Object.assign(t, { pos: KES_FLY.start.slice(), tgt: pick(KES_TARGETS), silt: 0, moves: 0 });
  if (t.kind === 'snag') Object.assign(t, { ten: KES_SNAG.start, side: pick(['left', 'right']), slack: false });
}
function kesFly(t, dir) {
  const [dx, dy] = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[dir],
    p = [t.pos[0] + dx * KES_FLY.step, t.pos[1] + dy * KES_FLY.step],
    m = kesInMod(p);
  if (p[1] < 4) return toast('SKATE-4 IS AT THE TOP OF ITS WORKING DEPTH');
  if (Math.abs(p[0] - KES_FLY.ship) > KES_FLY.reach) return toast('TETHER TAUT: NO FURTHER FROM THE SHIP');
  if (m && !(m[0] === 'C' && p[0] === KES_FLY.hatch)) return toast(`MODULE ${m[0]} IS IN THE WAY`);
  t.pos = p;
  t.moves++;
  if (m)
    return kesGrade(
      t,
      false,
      `${KES_SIT.survey.title}: flew in through the hatch of module C. Nobody flies a tethered ROV into a flooded hull: the tether snags and the ROV stays there.`
    );
  if (p[1] >= KES_FLY.bed - 2) {
    t.silt++;
    toast('ON THE SEABED: SILT CLOUD, CAMERA BLIND');
  }
  kesDraw(true);
}
function kesShot(t) {
  if (t.pos[0] !== t.tgt[1] || t.pos[1] !== t.tgt[2]) return toast('NOT THERE YET: FLY TO THE MARK');
  if (!t.silt) kesFeat('fly');
  kesGrade(
    t,
    !t.silt,
    `${KES_SIT.survey.title}: picture of ${t.tgt[0]} in ${t.moves} moves.${t.silt ? ` SKATE-4 touched the seabed ${t.silt === 1 ? 'once' : t.silt + ' times'}: the silt spoils every picture for minutes. Keep a few metres off the bottom.` : ''}`
  );
}
function kesSnag(t, a) {
  const S = KES_SNAG;
  if (a === 'haul') t.ten = 100;
  else if (a === 'slack') {
    t.slack = true;
    t.ten = Math.max(0, t.ten - S.slackDrop);
  } else if (!t.slack) {
    t.ten += S.tight;
    toast('TOO TIGHT TO FLY: PAY OUT SLACK FIRST');
  } else if (a !== t.side) {
    t.ten += S.worse;
    toast('THE WRAP TIGHTENS: WRONG WAY ROUND');
  } else {
    if (t.ten < 50) kesFeat('snag');
    return kesGrade(
      t,
      true,
      `${KES_SIT.snag.title}: slack paid out, flown back round the ${t.side} of the post. The tether came free.`
    );
  }
  if (t.ten >= 100) return kesPart(t, a === 'haul');
  kesDraw(true);
}
// the tether parts: SKATE-4 drops its weights and floats up; the deck crew fish it out
function kesPart(t, hauled) {
  kesSetRov('deck');
  kesGrade(
    t,
    false,
    `${KES_SIT.snag.title}: the tether parted${hauled ? ' when the winch hauled on it' : ''}. SKATE-4 dropped its weights and floated up. Never haul on a snag: pay out slack, then fly back the way the tether went round.`
  );
}
function kesTick(t = Date.now()) {
  if (!KS().on || !qualRuns('kes') || isLocked()) return;
  if (kesPlanAt && t >= kesPlanAt) {
    kesPlanAt = 0;
    if (kesRov() === 'deck') {
      kesSetRov('down');
      toast('SKATE-4 LAUNCHED AS PLANNED');
      if (kesIssued()) storyEvent('kes:dive');
    }
  }
  for (const k of kesOpen())
    if (KES_SIT[k.kind].rov === 'down' && KES_SIT[k.kind].fly && kesRov() !== 'down')
      k.res = { ok: true, gone: true }; // recovered meanwhile: nothing to fly
    else if (k.kind === 'snag') {
      k.ten += k.slack ? KES_SNAG.slackRate : KES_SNAG.rate;
      if (k.ten >= 100) kesPart(k);
    }
  for (const k of kesOpen())
    if (!k.fin && t - k.born > KES_MISS_MS) kesGrade(k, false, `${KES_SIT[k.kind].title}: left for three minutes.`);
  if (t > kesNext && kesOpen().length < 3) {
    const k = kesNext && kesPickKind();
    if (k) kesSpawn(k);
    kesNext = t + (kesMode() === 'sim' ? rnd(12, 18) : rnd(60, 120)) * 1000;
  }
  kesDraw();
}

// ---------- drawing ----------
// side view, 160 × 100: sea surface at y 22, the station at KES_DEPTH on the seabed near y 86
const kesY = m => 22 + (m / KES_DEPTH) * 60;
function kesDiveSvg() {
  // lost: flown into module C in the final act, its tether parted (js/acts.js)
  const lost = kesRov() === 'lost',
    down = kesRov() === 'down' || lost,
    sea = kesSea(),
    rough = sea > KES_SEA_MAX,
    amp = 0.6 + sea * 0.45,
    wave = Array.from({ length: 22 }, (_, i) => `${i ? 'L' : 'M'}${i * 10 - 10} ${22 + (i % 2 ? -amp : amp)}`).join(
      ' '
    ),
    rovY = down ? kesY(318) : 15.5,
    bed = kesY(KES_DEPTH);
  return `<div class="zp-wrap"><svg class="ks-dive${down ? ' down' : ''}${rough ? ' rough' : ''}" ${zpAttrs('kes', 0, 0, 160, 100)} aria-label="KESTREL and SKATE-4, side view">
 <rect class="sky" x="0" y="0" width="160" height="22"/><rect class="sea" x="0" y="22" width="160" height="66"/>
 ${[0, 100, 200, 300].map(m => `<path class="dg" d="M0 ${kesY(m)} H160"/><text class="lb dim" x="1.5" y="${kesY(m) - 0.8}">${m} m</text>`).join('')}
 <g class="ks-waves"><path class="wv" d="${wave}"/></g>
 <g class="ks-ship"><path class="hull" d="M28 20 H72 L68 25 H33 Z"/><rect class="hs" x="34" y="14" width="14" height="6"/><path class="af" d="M66 20 L70 11 L74 13"/><text class="lb" x="35" y="12">KESTREL</text></g>
 <path class="ks-teth" d="${lost ? 'M72 12 C76 30 70 40 73 48' : `M72 12 C76 ${down ? 40 : 14} 70 ${down ? 70 : 15} 74 ${rovY}`}"/>
 <g class="ks-rov" style="transform:translate(${lost ? 26 : 0}px, ${rovY - 15.5 - (lost ? 8 : 0)}px)"><rect x="71" y="14" width="7" height="4" rx="0.8"/><circle class="lt" cx="78.5" cy="16" r="0.8"/><text class="lb" x="70" y="17" text-anchor="end">SKATE-4</text></g>
 <g class="ks-buoy"><rect x="118" y="19" width="3" height="4"/><path d="M119.5 19 V15"/><circle class="ping" cx="119.5" cy="24" r="2"/><text class="lb" x="123" y="18">buoy · 660 s</text></g>
 <path class="ks-cable" d="M119.5 23 C124 50 118 70 114 ${kesY(334)}"/>
 <path class="ks-bed" d="M0 ${kesY(348)} L60 ${kesY(342)} L82 ${bed} H120 L160 ${kesY(336)} V100 H0 Z"/>
 <g class="ks-stn">${[5, 7.5, 10, 6.5]
   .map(
     (h, i) =>
       `<rect class="${i === 2 ? 'c' : ''}" x="${84 + i * 8}" y="${bed - h}" width="8" height="${h}"/><text class="lb" x="${86.5 + i * 8}" y="${bed - 1}">${'ABCD'[i]}</text>`
   )
   .join(
     ''
   )}<rect class="hatch" x="101.5" y="${bed - 8.5}" width="3" height="3"/>${stage() >= 1 ? `<circle class="glow" cx="103" cy="${bed - 7}" r="1"/>` : ''}
 <path class="bore" d="M118 ${bed} V96"/><text class="lb dim" x="119.5" y="95">borehole · ch 03</text></g>
 <text class="lb" x="84" y="${bed - (lost ? 18 : 12)}">Contact 118 · the 1984 station · ${KES_DEPTH} m</text>
 <text class="lb ${rough ? 'red' : 'ok'}" x="100" y="6">SEA STATE ${sea}${rough ? ' · NO LAUNCH' : ''}</text>
 <text class="lb dim" x="100" y="10.5">ROV ${lost ? 'LOST IN MODULE C' : down ? 'AT THE STATION' : `ON DECK${kesPlanAt ? ` · LAUNCH IN ${Math.max(0, Math.ceil((kesPlanAt - Date.now()) / 1000))} s` : ''}`}</text>
 </svg>${zpCtl('kes')}</div>`;
}
function kesWeatherHtml() {
  const t = kesOpen().find(x => x.fc) || kesTasks.find(x => x.fc);
  if (!t)
    return `<div class="st-pane"><h3>Sea-state forecast</h3><p class="muted">No dive window requested. When Sato asks for one, its forecast is drawn here.</p></div>`;
  const bars = t.fc
    .map(
      (v, i) =>
        `<g class="${v > KES_SEA_MAX ? 'hi' : ''}${i < KES_DIVE_H ? ' dive' : ''}"><rect x="${8 + i * 18}" y="${60 - v * 9}" width="12" height="${v * 9}"/><text class="lb" x="${14 + i * 18}" y="${56 - v * 9}" text-anchor="middle">${v}</text><text class="lb dim" x="${14 + i * 18}" y="67" text-anchor="middle">+${i}h</text></g>`
    )
    .join('');
  return `<div class="st-pane"><h3>Sea-state forecast · ${t.id}</h3><p class="muted small">Hourly sea state at Contact 118 (0 calm, 6 very rough). The first ${KES_DIVE_H} hours are the dive. SKATE-4 is launched and flown at ${KES_SEA_MAX} or below.</p>
 <svg class="ks-fc" viewBox="0 0 156 72" role="img" aria-label="Sea-state forecast"><rect class="dive-bg" x="4" y="2" width="${KES_DIVE_H * 18 + 2}" height="60"/><text class="lb dim" x="6" y="7">dive</text><path class="lim" d="M2 ${60 - KES_SEA_MAX * 9} H154"/><text class="lb ok" x="120" y="${57 - KES_SEA_MAX * 9}">limit ${KES_SEA_MAX}</text>${bars}</svg></div>`;
}
function kesFlySvg(t) {
  const F = KES_FLY,
    [x, y] = t.pos || (t.side === 'left' ? [56, 24] : [36, 24]),
    blind = t.silt && t.pos[1] >= F.bed - 2,
    post = 46,
    // the snag: the tether goes down one side of the railing post on module B and round it to the ROV
    teth =
      t.kind === 'snag'
        ? t.side === 'left'
          ? `M${F.ship} 0 C40 8 40 18 ${post - 1.5} 26 Q${post} 31 ${post + 1.5} 27 L${x} ${y}`
          : `M${F.ship} 0 C56 8 52 18 ${post + 1.5} 26 Q${post} 31 ${post - 1.5} 27 L${x} ${y}`
        : `M${F.ship} 0 Q${(F.ship + x) / 2} ${y / 2 + 6} ${x} ${y}`;
  return `<svg class="ks-fly${blind ? ' blind' : ''}" viewBox="0 0 100 50" role="img" aria-label="SKATE-4 at the station, close side view">
 <rect class="sea" width="100" height="50"/><path class="bed" d="M0 ${F.bed} H100 V50 H0 Z"/>
 ${F.mods.map(([n, mx, my, w, h]) => `<rect class="md${n === 'C' ? ' c' : ''}" x="${mx}" y="${my}" width="${w}" height="${h}"/><text class="lb" x="${mx + 1.5}" y="${F.bed - 1.5}">${n}</text>`).join('')}
 <rect class="hatch" x="${F.hatch - 2}" y="27" width="4" height="2"/><text class="lb red" x="${F.hatch}" y="25.5" text-anchor="middle">hatch · keep out</text>
 ${t.kind === 'snag' ? `<path class="post" d="M${post} 32 V26"/>` : ''}
 <path class="teth${t.kind === 'snag' && t.ten > 70 ? ' taut' : ''}" d="${teth}"/>
 <g transform="translate(${x} ${y})"><rect class="rov" x="-2.5" y="-1.5" width="5" height="3" rx="0.6"/><circle class="lt" cx="2.6" cy="0" r="0.6"/></g>
 ${t.tgt ? `<circle class="tgt" cx="${t.tgt[1]}" cy="${t.tgt[2]}" r="3"/>` : ''}
 ${blind ? '<rect class="silt" width="100" height="50"/><text class="lb" x="50" y="25" text-anchor="middle">SILT · CAMERA BLIND</text>' : ''}
 <text class="lb dim" x="1" y="4">${t.pos ? `${(F.bed - y) / 2} m off the bottom · ${Math.round(Math.abs(x - F.ship) / 2)} m from under the ship` : 'module B railing post'}</text>
 </svg>`;
}
function kesPlanHtml(t) {
  const hrs = t.fc.map((v, i) => `<span class="${v > KES_SEA_MAX ? 'hi' : ''}">+${i}h <b>${v}</b></span>`).join('');
  return `<div class="ks-hrs">${hrs}</div><div class="st-acts"><button data-ktab="weather">Weather tab ›</button></div><div class="label">TETHER LENGTH · ${KES_DEPTH} m TO THE STATION</div><div class="st-acts cm-ev">${KES_TETHER.opts.map(m => `<button data-kteth="${t.id}:${m}" class="${t.teth === m ? 'on' : ''}">${t.teth === m ? '✓ ' : ''}${m} m</button>`).join('')}</div><div class="label">START</div><div class="st-acts">${t.fc
    .slice(0, t.fc.length - KES_DIVE_H + 1)
    .map(
      (v, s) =>
        `<button data-kplan="${t.id}:${s}" ${t.teth ? '' : 'disabled'}>${s ? `Launch at +${s}h` : 'Launch now'}</button>`
    )
    .join(
      ''
    )}<button data-kplan="${t.id}:-1">Hold: no window</button></div>${t.teth ? '' : '<p class="muted small">Choose the tether first.</p>'}`;
}
function kesSonarSvg(t) {
  const W = 100 / KES_SONAR.lanes;
  const lane = l => {
    const x = l * W,
      on = t.swept.includes(l);
    return `<rect class="${on ? 'sw' : 'un'}" x="${x}" y="0" width="${W}" height="60"/><text class="lb dim" x="${x + 1}" y="4">lane ${l + 1}</text>${on ? '' : `<text class="lb dim" x="${x + 1}" y="8">not swept</text>`}`;
  };
  const contact = (c, i) => {
    if (!t.swept.includes(c.lane)) return '';
    const [, h, straight] = KES_SONAR.kinds[c.k],
      x = c.lane * W + 4,
      y = 8 + c.y * 46,
      sh = h * 4,
      shadow = straight
        ? `<rect class="sh" x="${x + 3}" y="${y - 1.5}" width="${sh}" height="3"/>`
        : `<path class="sh" d="M${x + 3} ${y - 1.5} L${x + 3 + sh * 0.4} ${y - 2.3} L${x + 3 + sh * 0.7} ${y - 0.7} L${x + 3 + sh} ${y - 1.6} L${x + 3 + sh * 0.85} ${y + 1.3} L${x + 3 + sh * 0.35} ${y + 2.2} L${x + 3} ${y + 1.5} Z"/>`;
    return `<g class="ct" data-kmark="${t.id}:${i}">${shadow}${straight ? `<rect class="hit" x="${x}" y="${y - 1.5}" width="3" height="3"/>` : `<circle class="hit" cx="${x + 1.5}" cy="${y}" r="1.6"/>`}<rect class="tap" x="${x - 2}" y="${y - 4}" width="${sh + 8}" height="8"/></g>`;
  };
  return `<svg class="ks-son" viewBox="0 0 100 60" role="img" aria-label="Side-scan sonar, four lanes">${[0, 1, 2, 3].map(lane).join('')}${t.c.map(contact).join('')}<path class="sc" d="M76 57 H84"/><text class="lb dim" x="86" y="58">2 m</text></svg>`;
}
function kesSonarHtml(t) {
  return `${kesSonarSvg(t)}<p class="small">Passes left <b>${KES_SONAR.passes - t.swept.length}</b> of ${KES_SONAR.passes}. Lanes run west to east, and the current ran east all night. The shadow gives the height (the bar is 2 m); man-made things cast straight-edged shadows. Tap a contact to mark it.</p><div class="st-acts">${[0, 1, 2, 3].map(l => `<button data-ksweep="${t.id}:${l}" ${t.swept.includes(l) ? 'disabled' : ''}>Sweep lane ${l + 1}</button>`).join('')}</div>`;
}
function kesFlyHtml(t) {
  if (t.kind === 'window') return kesPlanHtml(t);
  if (t.kind === 'sonar') return kesSonarHtml(t);
  if (t.kind === 'snag') {
    const ten = Math.min(100, Math.round(t.ten));
    return `${kesFlySvg(t)}<div class="ks-ten"><span style="width:${ten}%" class="${ten > 70 ? 'hi' : ''}"></span></div><p class="small">Winch tension <b>${ten}%</b>${t.slack ? ' · slack paid out' : ''}. At 100% the tether parts. The tether runs down the <b>${t.side}</b> side of the post and round it.</p><div class="st-acts"><button data-ksnag="${t.id}:slack" ${t.slack ? 'disabled' : ''}>Pay out slack</button><button data-ksnag="${t.id}:left">Fly back round the left</button><button data-ksnag="${t.id}:right">Fly back round the right</button><button data-ksnag="${t.id}:haul">Haul in on the winch</button></div>`;
  }
  return `${kesFlySvg(t)}<p class="small">Fly to the ring: <b>${esc(t.tgt[0])}</b>. ${t.moves} moves.</p><div class="ks-pad">${[
    ['up', '▲'],
    ['left', '◀'],
    ['down', '▼'],
    ['right', '▶']
  ]
    .map(([d, n]) => `<button class="${d}" data-kfly="${t.id}:${d}" aria-label="Fly ${d}">${n}</button>`)
    .join('')}</div><div class="st-acts"><button data-kshot="${t.id}">📷 Take the picture</button></div>`;
}
function kesTaskHtml(t) {
  const s = KES_SIT[t.kind],
    age = Math.round((Date.now() - t.born) / 60000);
  if (s.fly || t.kind === 'window')
    return `<div class="st-alarm os-task"><div class="label">${t.id} · ${age} min</div><b>${esc(s.title)}</b><p>${esc(s.text)}</p>${kesFlyHtml(t)}</div>`;
  return `<div class="st-alarm os-task"><div class="label">${t.id} · ${age} min</div><b>${esc(s.title)}</b><p>${esc(s.text)}</p>${t.fc ? `<div class="st-acts"><button data-ktab="weather">Weather tab ›</button></div>` : ''}<div class="st-acts">${KES_ACTS.filter(
    ([k]) => (t.fin && t.kind === 'light' ? k === 'hold' || k === 'inside' : k !== 'inside' && k !== 'plan')
  )
    .map(
      ([k, n, why]) =>
        `<button data-kact="${t.id}:${k}" title="${esc(why)}">${t.fin && k === 'hold' ? 'Hold outside' : n}</button>`
    )
    .join('')}</div></div>`;
}
function kesApp() {
  const m = kesMode();
  if (m === 'rank')
    return `<div class="pad rd-closed">${header('NIGHTGLASS / SURVEY CONTROL', 'Survey Control')}${qualClosed('kes')}</div>`;
  if (m === 'gate') return qualGate('kes');
  const k = KS(),
    n = kesOpen().length,
    tabs = [
      ['dive', `Dive${n ? ' (' + n + ')' : ''}`],
      ['weather', 'Weather'],
      ['log', 'Log'],
      ...(m === 'ride' ? [] : [['drill', 'Drills']])
    ];
  const side = `<aside class="st-pane"><h3>Situations</h3>${n ? kesOpen().map(kesTaskHtml).join('') : '<p class="muted small">Nothing waiting.</p>'}<h3>Rules</h3><ul class="st-notes">${QUALS.kes.rules.map(r => `<li>${esc(r)}</li>`).join('')}</ul></aside>`;
  const body = kesReport
    ? stReportHtml(kesReport, {
        where: 'KESTREL · CONTACT 118',
        say: KES_SAY,
        who: QUALS.kes.mentorName,
        tips: KES_TIPS,
        nums: n =>
          `<span><b>${n('window')}</b> dive plans · <b>${n('survey')}</b> survey runs · <b>${n('sonar')}</b> sonar searches</span>`,
        p: 'k'
      })
    : kesTab === 'drill'
      ? stDrillsHtml(KES_DRILLS, KS().drills, 'k', 'sea')
      : kesTab === 'log'
        ? `<div class="st-pane"><h3>Station log</h3><div class="rd-log">${k.log.length ? k.log.map(e => `<div class="${e.ok ? 'ok' : 'bad'}"><small>${esc(e.at)}</small> ${esc(e.what)} ${e.ok ? '✓' : '✗'}</div>`).join('') : '<p class="muted small">Nothing logged.</p>'}</div></div>`
        : `<div class="sp-split"><div class="sp-left">${kesTab === 'weather' ? kesWeatherHtml() : kesDiveSvg()}</div>${side}</div>`;
  return `<div class="radar kesst">${qualBanner('kes')}${incStrip()}<div class="rd-top"><div><small>SURVEY CONTROL / KESTREL · CONTACT 118</small><b>${kesDrill ? 'DRILL' : m === 'sim' ? 'SIMULATOR' : k.on ? 'ON STATION' : 'OFF STATION'}</b></div>${m === 'live' && !kesDrill ? `<span class="rd-score">${k.ok} right · ${k.bad} wrong</span><button data-kdesk>${k.on ? 'Hand back the station' : 'Take the station'}</button>` : ''}</div>
 <div class="toolbar apptabs">${tabs.map(([t, nm]) => `<button data-ktab="${t}" class="${kesTab === t ? 'on' : ''}">${nm}</button>`).join('')}</div>${stCoachHtml(kesDrill, KES_DRILLS, kesDrillBad, 'k')}${body}</div>`;
}
function kesDraw(force) {
  const sig = [
    kesMode(),
    kesRov(),
    kesTasks
      .map(
        t => t.id + (t.res ? 1 : 0) + JSON.stringify([t.pos, t.silt, Math.round(t.ten || 0), t.slack, t.teth, t.swept])
      )
      .join(),
    kesPlanAt && Math.ceil((kesPlanAt - Date.now()) / 1000),
    JSON.stringify(KS()),
    kesDrill && kesDrill.i + (kesDrill.end ? 'e' : '') + (kesDrill.t?.res ? 'r' : ''),
    !!kesReport
  ].join('|');
  if (!force && sig === kesSig) return;
  kesSig = sig;
  if (windows.get('kes')) refreshApp('kes');
}
document.addEventListener('click', e => {
  const b = e.target.closest(
    '[data-kdrill],[data-kdrill-end],[data-krep],[data-ktab],[data-kdesk],[data-kact],[data-kfly],[data-kshot],[data-ksnag],[data-kteth],[data-kplan],[data-ksweep],[data-kmark]'
  );
  if (!b || !b.closest('[data-id="kes"]')) return; // the window: in the console layout the tabs sit in its side nav
  const d = b.dataset;
  if (d.kdrill) return kesDrillGo(d.kdrill);
  if ('kdrillEnd' in d) return kesDrillEnd();
  if ('krep' in d) kesReport = null;
  else if (d.ktab) kesTab = d.ktab;
  else if ('kdesk' in d) {
    KS().on = !KS().on;
    if (KS().on) kesStart();
    else if (kesIssued() && KS().w) {
      // handing back: the report, and a fresh tally for the next shift
      kesReport = KS().w;
      KS().w = null;
      stFeats(kesReport, kesFeat);
    }
    save();
  } else if (d.kteth || d.kplan || d.ksweep || d.kmark) {
    const [id, a] = (d.kteth || d.kplan || d.ksweep || d.kmark).split(':'),
      t = kesOpen().find(x => x.id === id);
    if (!t) return;
    if (d.kteth) t.teth = +a;
    else if (d.kplan) return kesPlan(t, +a, t.teth);
    else if (d.ksweep) return kesSweep(t, +a);
    else return kesMark(t, a);
  } else if (d.kfly || d.ksnag || d.kshot) {
    const [id, a] = (d.kfly || d.ksnag || d.kshot).split(':'),
      t = kesOpen().find(x => x.id === id);
    if (t) return d.kfly ? kesFly(t, a) : d.ksnag ? kesSnag(t, a) : kesShot(t);
  } else if (d.kact) {
    const [id, act] = d.kact.split(':'),
      t = kesOpen().find(x => x.id === id);
    if (t) return kesDo(t, act);
  }
  kesDraw(true);
});
// ---------- guided drills (KES_DRILLS): one situation on a quiet sea; nothing counts (helpers in js/cmd.js) ----------
const kesDrillBad = (x, d) => d.t.res && !d.t.res.ok;
function kesDrillGo(id) {
  if (kesDrill) kesDrillEnd(true);
  kesDrill = { id, i: 0, keep: { tasks: kesTasks, rov: kesTrainRov, plan: kesPlanAt, on: KS().on } };
  kesTasks = [];
  KS().on = true;
  kesPlanAt = 0;
  kesNext = Infinity; // nothing else arrives during a drill
  kesReport = null;
  kesTab = 'dive';
  KES_DRILLS.find(x => x.id === id).setup(kesDrill);
  kesDraw(true);
}
function kesDrillEnd(quiet) {
  const d = kesDrill;
  if (!d) return;
  kesDrill = null;
  const k = d.keep;
  ({ tasks: kesTasks, rov: kesTrainRov, plan: kesPlanAt } = k);
  KS().on = k.on;
  kesNext = Date.now() + 5000;
  if (!quiet) ((kesTab = 'drill'), kesDraw(true));
}
setInterval(() => stDrillTick(kesDrill, KES_DRILLS, kesDrillBad, 'kes', KS(), kesDraw), 400);
function kesStart() {
  kesReport = null;
  if (kesIssued()) KS().w ||= { at: Date.now(), calls: [] };
  if (!kesOpen().length) kesSpawn(kesRov() === 'deck' ? 'window' : 'hydro');
  kesNext = Date.now() + (kesMode() === 'sim' ? 12000 : 40000);
}
window.addEventListener('load', () => {
  // once qualified, opening the app takes the desk
  const oa = openApp;
  openApp = function (id) {
    const r = oa(id);
    if (id === 'kes' && qualRuns('kes') && !KS().on) {
      KS().on = true;
      kesStart();
      save();
      kesDraw(true);
    }
    return r;
  };
  if (KS().on && qualRuns('kes')) kesStart();
  setInterval(kesTick, 1000);
});
