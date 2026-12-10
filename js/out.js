// Outstations (app: out), tier 3 of the facility controls: two remote sites run from this desk.
// Airfield: a live diagram of VANTA-3. Tasks arrive (the alert pair coming home, a scramble, snow, a vehicle on
// the runway, Hangar 2 opening); each lists what must be true, ticked live as you set the controls, and you
// confirm when it is. North Relay: four links to the relay and the traffic on them. When a link fails you move
// its traffic to another link with room, and never put secret traffic on HF. Some traffic is on no link at all.
// Issued at case rank INVESTIGATOR with Site Control qualified, after qualifying (js/quals.js). Data: js/data/out.js.

Object.assign(
  progress,
  {
    out: { on: false, ok: 0, bad: 0, log: [], af: { ...OUT_AF_START }, route: { ...OUT_ROUTE_START }, cut: false }
  },
  { ...progress }
);
progress.out.af.use ||= '09/27'; // saves from before the second runway
progress.out.af.ready ||= 'ready-5';
let outTasks = [],
  outSeq = progress.out.seq || 0, // kept in the save so a reload does not reuse task numbers
  outNext = 0,
  outTab = 'air',
  outSnow = 0, // snow on the runway, 0–100
  outVeh = [], // vehicles and jets on the airfield
  outH2 = 0, // Hangar 2 doors open until then
  outQ = { SAT: 92, MW: 90, FIB: 97, HF: 55 }, // link quality, %
  outDown = {}, // failed links: id -> true while the task is open, then the time it comes back
  outGhost = false, // the link that is not in the link plan
  outWind = [...OUT_WIND.base], // direction °, knots
  outWild = null, // gulls or deer on runway 09/27: { x, kind }
  outPair = { fuel: 100, arm: true, hot: false, fueling: false, arming: 0 }, // ALERT 1 on the apron
  outCh = { SAT: 'A', MW: 'A' }, // sub-channel each radio link is on
  outJam = null, // a jammer on a link: { link, ch, brg, x, y, where }
  outDf = 0, // where the direction finder points, degrees
  outDrill = null, // a guided drill running: { id, i (step), t (the task it grades), end, keep (the shift's state) }
  outReport = null, // the end-of-shift report, shown after a hand-back
  outSig = '';
const OT = () => progress.out;
const outMode = () => qualMode('out');
const outIssued = () => outMode() === 'live' && !outDrill; // nothing in a drill counts
const outScore = (ok, what) => outDrill || qualScore('out', ok, what);
const outFeat = k => outIssued() && ((OT().feats ||= {})[k] = true);
const outOpen = () => outTasks.filter(t => !t.res);
const outBase = { SAT: 92, MW: 90, FIB: 97, HF: 55 };
// ---------- state the tasks check ----------
const outOnRwy = v => v.kind !== 'jet' && v.x >= 15 && v.x <= 145 && v.y >= 39.5 && v.y <= 50.5;
const outClear = () => !outVeh.some(outOnRwy);
const outUp = id => !outDown[id];
const outLoad = id => OUT_CHANS.filter(c => OT().route[c[0]] === id).reduce((s, c) => s + c[2], 0);
const outXw = (use, w = outWind) => Math.round(w[1] * Math.abs(Math.sin(((w[0] - OUT_RWYS[use]) * Math.PI) / 180)));
// the direction finder: 100% pointing straight at the jammer, falling off fast either side
const outDfSig = () =>
  outJam ? Math.round(100 * Math.max(0, Math.cos(((outDf - outJam.brg) * Math.PI) / 180)) ** 8) : 0;
const outJammed = id => outJam?.link === id && outCh[id] === outJam.ch;
const outCap = id => (outUp(id) ? OUT_LINKS.find(l => l[0] === id)[2] : 0);
function outVal(k) {
  if (k === 'clear') return outClear();
  if (k === 'snow') return Math.round(outSnow);
  if (k === 'birds') return outWild ? 1 : 0;
  if (k === 'xwind') return outXw(OT().af.use) < OUT_WIND.limit;
  if (k === 'fuel') return Math.round(outPair.fuel);
  if (k === 'arm') return outPair.arm;
  if (k === 'hot') return +outPair.hot;
  if (k === 'jamch') return outJam && outJammed(outJam.link) ? 1 : 0;
  if (k === 'df') return outDfSig() >= 90;
  if (k === 'dead') return OUT_CHANS.filter(c => !outUp(OT().route[c[0]])).length;
  if (k === 'over') return OUT_LINKS.filter(([id]) => outUp(id) && outLoad(id) > outCap(id)).length;
  return OT().af[k];
}
// 'clear' means two things: on the airfield, nothing on the runway; on the relay, no secret traffic on HF
const outHfSecret = () => OUT_CHANS.filter(c => c[3] && OT().route[c[0]] === 'HF').length;
const outNeed = t => (t.kind === 'fade' ? OUT_LINK_NEED : t.need || OUT_AF_TASKS[t.kind]?.need) || [];
const outMet = (t, [k, v]) => (t.kind === 'fade' && k === 'clear' ? outHfSecret() === 0 : outVal(k) === v);
const outReady = t => outNeed(t).every(n => outMet(t, n));

// ---------- tasks ----------
function outSpawn(kind) {
  const t = {
    id: 'OS-' + (3100 + (progress.out.seq = ++outSeq) - 1),
    kind,
    born: Date.now(),
    site: ['fade', 'ghost', 'jam'].includes(kind) ? 'nr' : 'af'
  };
  if (kind === 'ready') {
    const [v, title, text] = OUT_READY.find(r => r[0] !== OT().af.ready);
    Object.assign(t, { title, text, need: [['ready', v, `Pairs at ${v}`]] });
  }
  if (kind === 'turn') outPair = { fuel: 20, arm: false, hot: false, fueling: false, arming: 0 };
  if (kind === 'jam') {
    const used = ['MW', 'SAT'].filter(l => outUp(l) && outLoad(l)),
      link = pick(used.length ? used : ['MW']),
      [x, y, where] = pick(OUT_JAM_SITES);
    // bearing from K-17 (the node at 18, 75), north up
    outJam = {
      link,
      ch: outCh[link],
      x,
      y,
      where,
      brg: Math.round((Math.atan2(x - 18, 75 - y) * 180) / Math.PI + 360) % 360
    };
    Object.assign(t, {
      link,
      where,
      brg: outJam.brg,
      need: OUT_JAM_NEED,
      title: `Jamming on ${link}`,
      text: `Someone is transmitting noise on ${link} sub-channel ${outJam.ch}. Hop the link to a clean sub-channel, then turn the direction finder until it points at the jammer, and report it.`,
      ok: 'Report the jammer to Security'
    });
  }
  if (kind === 'snow') outSnow = 100;
  if (kind === 'incursion')
    outVeh.push({ id: 'FUEL 2', kind: 'fuel', x: 138, y: 68, path: OUT_VEH.fuel.slice(1), spd: 5 });
  if (kind === 'hangar2') outH2 = Date.now() + 10 * 60000;
  // a wind that the runway in use cannot take: the player has to change runways
  if (kind === 'wind') outWind = pick(OUT_WIND.shifts.filter(w => outXw(OT().af.use, w) >= OUT_WIND.limit));
  if (kind === 'wild') {
    const [k, title, text] = pick(OUT_WILD);
    outWild = { kind: k, x: rnd(50, 130) };
    Object.assign(t, { title, text });
  }
  if (kind === 'fade') {
    const used = ['MW', 'FIB', 'SAT'].filter(l => outUp(l) && outLoad(l));
    t.link = pick(used.length ? used : ['MW']);
    outDown[t.link] = true;
    t.title = OUT_FADES[t.link][0];
    t.text = OUT_FADES[t.link][1];
  }
  if (kind === 'ghost') outGhost = true;
  outTasks.unshift(t);
  outTasks.length = Math.min(outTasks.length, 30);
  pushAlert('OUTSTATIONS', `${t.id}: ${outTitle(t)}.`);
  if (kind === 'jam' && outIssued()) incRelay(t);
  return t;
}
const outTitle = t =>
  t.title || OUT_AF_TASKS[t.kind]?.title || (t.kind === 'ghost' ? 'Traffic on a link not in the plan' : t.kind);
function outPickKind() {
  const open = outOpen().map(t => t.kind),
    mix = [
      ...Object.entries(OUT_AF_TASKS).map(([k, v]) => [k, v.w]),
      ['fade', OUT_TASK_W.fade],
      ['jam', OUT_TASK_W.jam],
      ...(stage() >= 1 && outIssued() && !outGhost && !OT().cut ? [['ghost', OUT_TASK_W.ghost]] : [])
    ].filter(
      ([k]) =>
        !open.includes(k) &&
        !(k === 'snow' && outSnow) &&
        !(k === 'wild' && outWild) &&
        !(k === 'jam' && outJam) &&
        !(k === 'turn') &&
        !(k === 'incursion' && outVeh.some(v => v.kind === 'fuel')) &&
        !(k === 'hangar2' && outH2 > Date.now()) &&
        !(k === 'fade' && Object.keys(outDown).length)
    );
  if (!mix.length) return null;
  let n = Math.random() * mix.reduce((s, [, w]) => s + w, 0);
  for (const [k, w] of mix) if ((n -= w) < 0) return k;
  return mix[0][0];
}
// k: what kind of call, for the shift tally and the end-of-shift report
function outLog(what, ok, note = '', k = '') {
  if (k && outIssued()) (OT().w ||= { at: Date.now(), calls: [] }).calls.push({ k, ok });
  OT().log.unshift({ at: zNow(), what, ok, note });
  OT().log.length = Math.min(OT().log.length, 40);
}
function outInfraction(what, ev) {
  deskStrike('out');
  progress.infractions.unshift({ at: zNow(), what });
  logAccess('INFRACTION', 'Outstations', { src: 'SECURITY OFFICE', flag: what });
  storyEvent('infraction:' + progress.infractions.length);
  if (ev) storyEvent(ev);
}
// one graded call; in training it goes to the simulator or the check ride instead
function outGrade(t, ok, what) {
  t.res = { ok };
  if (t.kind === 'jam') outJam = null;
  if (t.kind === 'turn') outPair.hot = false;
  if (t.link && outDown[t.link] === true) outDown[t.link] = Date.now() + 60000;
  logAccess('OUTSTATIONS', `${t.id} ${outTitle(t).toUpperCase()}`, {
    src: 'OUTSTATIONS',
    ...(ok ? {} : { flag: 'Wrong call' })
  });
  if (!outIssued()) {
    toast(ok ? `${t.id}: CORRECT` : `${t.id}: WRONG`);
    outScore(ok, what);
  } else {
    OT()[ok ? 'ok' : 'bad']++;
    outLog(what, ok, '', t.kind);
    if (ok && t.kind === 'jam') outFeat('jam');
    if (ok && t.kind === 'turn' && Date.now() - t.born < 60000) outFeat('turn');
    if (ok && t.kind === 'land' && OT().af.use === '04/22') outFeat('xwind');
    toast(ok ? `${t.id}: CORRECT` : `${t.id}: WRONG CALL`);
    checkRank();
  }
  save();
  outDraw(true);
}
// confirm a checklist task: right only if every item is true now
function outConfirm(t) {
  const miss = outNeed(t).filter(n => !outMet(t, n)),
    ok = !miss.length;
  outGrade(
    t,
    ok,
    `${outTitle(t)}: ${ok ? 'done' : 'confirmed with ' + miss.map(n => n[2].toLowerCase()).join('; ') + ' not true'}.`
  );
  // what happens on the airfield: the jet uses the runway in use
  const x = OT().af.use === '04/22';
  if (ok && t.kind === 'land')
    outJet(
      x
        ? [
            [146, 8],
            [136, 20],
            [107, 55],
            [110, 60],
            [57, 76]
          ]
        : [
            [156, 45],
            [40, 45],
            [55, 60],
            [57, 76]
          ]
    );
  if (ok && t.kind === 'depart')
    outJet(
      x
        ? [
            [57, 76],
            [110, 60],
            [107, 55],
            [136, 20],
            [146, 8]
          ]
        : [
            [57, 76],
            [55, 60],
            [30, 45],
            [160, 45]
          ]
    );
  if (ok && t.kind === 'land') outSpawn('turn');
  if (ok && t.kind === 'jam' && outIssued())
    outLog(`Jammer on ${t.link}: bearing ${t.brg}°. Security found ${t.where}`, true);
  if (!ok && ['land', 'depart'].includes(t.kind) && !outVal('xwind') && outIssued())
    outInfraction('Cleared a jet onto a runway with the crosswind past its limit');
  if (!ok && ['land', 'depart'].includes(t.kind) && !outClear() && outIssued())
    outInfraction('Cleared a jet onto an occupied runway');
}
function outChoose(t, act) {
  const d = t.kind === 'ghost' ? { opts: OUT_GHOST_OPTS, right: 'report' } : OUT_AF_TASKS[t.kind],
    name = x => d.opts.find(o => o[0] === x)[1],
    ok = act === d.right;
  outGrade(
    t,
    ok,
    `${outTitle(t)}: ${name(act)}.${ok ? '' : ` Right: ${name(d.right)}. ${d.opts.find(o => o[0] === d.right)[2]}`}`
  );
  if (t.kind === 'hangar2') {
    outH2 = Date.now() + 20000;
    if (act === 'close' && outIssued())
      outInfraction('Tried to operate Hangar 2 (IRON VEIL) from this desk', 'out:veil');
  }
  if (t.kind === 'ghost' && act === 'cut') {
    outGhost = false;
    if (outIssued()) {
      OT().cut = true;
      storyEvent('out:cut');
      // it was only a courtesy
      setTimeout(() => {
        outGhost = true;
        logAccess('OUTSTATIONS', 'L-0 RESTORED', { src: 'K17-SL4-11', flag: 'Not from this station' });
        outDraw(true);
      }, 45000);
    }
  }
}
const outJet = path =>
  outVeh.push({ id: 'ALERT', kind: 'jet', x: path[0][0], y: path[0][1], path: path.slice(1), spd: 14 });
// ---------- controls ----------
function outSet(k, v) {
  OT().af[k] = v;
  logAccess('OUTSTATIONS', `${k.toUpperCase()} ${v.toUpperCase()}`, { src: 'OUTSTATIONS' });
  save();
}
function outPlough() {
  if (outVeh.some(v => v.kind === 'plough')) return toast('THE PLOUGH IS ALREADY OUT');
  if (OT().af.rwy === 'open') return toast('CLOSE THE RUNWAY FIRST. THE PLOUGH WILL NOT DRIVE ONTO AN OPEN RUNWAY.');
  outVeh.push({ id: 'PLOUGH 1', kind: 'plough', x: 30, y: 64, path: OUT_VEH.plough.slice(), spd: 5 });
}
function outPatrol() {
  if (outVeh.some(v => v.kind === 'patrol')) return toast('THE BIRD PATROL IS ALREADY OUT');
  if (!outWild) return toast('NOTHING ON THE RUNWAY FOR THE PATROL');
  const path = OUT_VEH.patrol.map(p => p.slice());
  path[2][0] = outWild.x;
  outVeh.push({ id: 'PATROL', kind: 'patrol', x: 14, y: 66, path, spd: 6 });
}
// ALERT 1 on the apron: refuel, then arm; doing both at once is the mistake
function outTurn(what) {
  const p = outPair;
  if (what === 'fuel' && p.fuel < 100) p.fueling = true;
  if (what === 'arm' && !p.arm && !p.arming) p.arming = 8;
  if (p.fueling && p.arming) {
    p.hot = true;
    toast('ARMING WHILE REFUELLING: NEVER BOTH AT ONCE');
  }
}
function outFuelOff() {
  const v = outVeh.find(x => x.kind === 'fuel');
  if (v) v.path = OUT_VEH.fuelBack.slice();
}
function outRoute(ch, link) {
  OT().route[ch] = link;
  logAccess('OUTSTATIONS', `${ch} ROUTED OVER ${link}`, { src: 'NORTH RELAY' });
  if (link === 'HF' && OUT_CHANS.find(c => c[0] === ch)[3]) {
    if (outIssued()) {
      OT().bad++;
      outLog(`${ch} routed over HF in the clear`, false, '', 'hf');
      outInfraction('Secret traffic routed in the clear over HF', 'out:hf');
    } else outScore(false, `${ch} routed over HF: secret traffic never goes in the clear.`);
  }
  save();
}

// ---------- the clock ----------
function outTick(t = Date.now()) {
  if (!OT().on || !qualRuns('out') || isLocked()) return;
  for (const v of outVeh) {
    const g = v.path[0];
    if (!g) continue;
    const dx = g[0] - v.x,
      dy = g[1] - v.y,
      d = Math.hypot(dx, dy);
    if (d > v.spd) {
      v.x += (dx / d) * v.spd;
      v.y += (dy / d) * v.spd;
    } else {
      [v.x, v.y] = g;
      v.path.shift();
    }
    if (v.kind === 'plough' && outOnRwy(v)) outSnow = Math.max(0, outSnow - 4);
    // the patrol fires a bird scarer when it reaches them
    if (v.kind === 'patrol' && outWild && outOnRwy(v) && Math.abs(v.x - outWild.x) < 4) {
      outWild = null;
      toast('WILDLIFE DISPERSED');
    }
  }
  // the plough and jets leave when they are done; FUEL 2 waits on the runway until called off, then goes home
  outVeh = outVeh.filter(v => v.path.length || (v.kind === 'fuel' && v.x < 120));
  for (const [id] of OUT_LINKS) {
    if (typeof outDown[id] === 'number' && t > outDown[id]) delete outDown[id];
    const want = outDown[id] ? 12 : outJammed(id) ? 28 : outBase[id];
    outQ[id] = Math.max(2, Math.min(99, Math.round(outQ[id] + (want - outQ[id]) * 0.3 + rnd(-2, 2))));
  }
  const p = outPair;
  if (p.fueling && (p.fuel = Math.min(100, p.fuel + 8)) >= 100) p.fueling = false;
  if (p.arming && !--p.arming) p.arm = true;
  for (const k of outOpen())
    if (t - k.born > OUT_MISS_MS) {
      outGrade(k, false, `${outTitle(k)}: left for three minutes.`);
      if (k.kind === 'land' && outIssued()) outInfraction('ALERT 1 diverted short of fuel: the runway was never ready');
    }
  if (t > outNext && outOpen().length < 3) {
    const k = outNext && outPickKind();
    if (k) outSpawn(k);
    outNext = t + (outMode() === 'sim' ? rnd(12, 18) : rnd(40, 80)) * 1000;
  }
  outDraw();
}
// Air Watch calls this when the alert pair comes home
function outPairHome() {
  if (OT().on && qualRuns('out') && !outDrill && !outOpen().some(t => t.kind === 'land')) outSpawn('land');
}

// ---------- drawing: the airfield ----------
function outAfSvg() {
  const a = OT().af,
    lit = a.lights !== 'off' ? ' on ' + a.lights : '',
    edge = Array.from({ length: 14 }, (_, i) => 15 + i * 10)
      .map(
        x => `<circle class="el${lit}" cx="${x}" cy="40" r=".7"/><circle class="el${lit}" cx="${x}" cy="50" r=".7"/>`
      )
      .join(''),
    appr = [3, 6, 9, 12]
      .map((x, i) => `<circle class="al${lit}" style="animation-delay:${i * 0.15}s" cx="${x}" cy="45" r=".8"/>`)
      .join(''),
    h2 = outH2 > Date.now(),
    shut = u => (a.use === u && a.rwy === 'closed' ? ' closed' : '');
  // runway 09/27, 130 x 10 (one unit = 20 m): piano keys, numbers, touchdown zone and aiming point at each end
  const end = (x0, dir, num) => {
    const X = u => x0 + dir * u,
      R = (u, y, w, h) => `<rect class="mk" x="${f2(Math.min(X(u), X(u + w)))}" y="${y}" width="${w}" height="${h}"/>`;
    return (
      [41, 42.4, 43.8, 45.6, 47, 48.4].map(y => R(1, y, 4, 0.6)).join('') +
      `<text class="num" transform="translate(${X(7.4)} 45) rotate(${dir * 90})" text-anchor="middle">${num}</text>` +
      R(14, 42.2, 5, 1.4) +
      R(14, 46.4, 5, 1.4) +
      [10, 22, 27]
        .map(u => R(u, 41.8, 2.4, 0.5) + R(u, 41.2, 2.4, 0.5) + R(u, 47.7, 2.4, 0.5) + R(u, 48.3, 2.4, 0.5))
        .join('')
    );
  };
  const f2 = n => +n.toFixed(2),
    hold = x =>
      `<path class="hold" d="M${x} 52.6 h4 M${x} 53.2 h4"/><path class="hold d" d="M${x} 53.9 h4 M${x} 54.5 h4"/>`,
    sign = (x, t) =>
      `<rect class="sg" x="${x + 4.6}" y="52.4" width="5.2" height="2.2"/><text class="sgt" x="${x + 5.1}" y="54">${t}</text><rect class="sgh" x="${x + 10}" y="52.4" width="5" height="2.2"/><text class="sgt" x="${x + 10.4}" y="54">9-27</text>`;
  return `<div class="zp-wrap"><svg class="os-af" ${zpAttrs('af', 0, 16, 160, 76)} aria-label="VANTA-3 airfield">
 <defs><pattern id="os-hatch" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="3" stroke="#c07060" stroke-width=".5" stroke-opacity=".5"/></pattern>
 <pattern id="os-snow" width="4" height="4" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".45" fill="#fff"/><circle cx="3" cy="3" r=".35" fill="#fff"/></pattern>
 <pattern id="os-grass" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M1 2 l.6 -1 M4 5 l.6 -1" stroke="#1f3324" stroke-width=".25"/></pattern></defs>
 <rect x="-20" y="0" width="200" height="110" fill="url(#os-grass)"/>
 <rect class="fence" x="1" y="18" width="158" height="71.5"/><path class="proad" d="M1 88 H159 M138 88 V82 M20 88 V70"/>
 <g transform="translate(5 23)"><path class="na" d="M0 2.4 L1.4 -2.4 L2.8 2.4 L1.4 1.2 Z"/><text class="lb" x=".5" y="-3.2">N</text></g>
 <rect class="twy" x="25" y="58" width="110" height="4"/><rect class="twy" x="28" y="50" width="4" height="8"/><rect class="twy" x="78" y="50" width="4" height="8"/><rect class="twy" x="128" y="50" width="4" height="8"/>
 <path class="tcl" d="M26 60 H134 M30 60 V50.6 M80 60 V50.6 M130 60 V50.6 M58 60 V63 M112 60 V63"/>
 ${hold(28)}${hold(78)}${hold(128)}${sign(28, 'A1')}${sign(78, 'A2')}${sign(128, 'A3')}<text class="lb tl" x="42" y="57.6">TWY A</text>
 <rect class="apron" x="40" y="62" width="100" height="10"/><path class="stand" d="M52 62 v6 M62 62 v6 M108 62 v6 M118 62 v6"/><text class="lb dim" x="50.6" y="71">S1</text><text class="lb dim" x="60.6" y="71">S2</text><text class="lb dim" x="84" y="67.5">APRON</text>
 <g class="rwy2" transform="translate(115 45) rotate(-50)"><rect class="rwy${shut('04/22')}" x="-13" y="-3" width="41" height="6"/><line class="cl" x1="-6" y1="0" x2="21" y2="0"/><text class="num" transform="translate(-10 0) rotate(90)" text-anchor="middle">04</text><text class="num" transform="translate(25 0) rotate(-90)" text-anchor="middle">22</text>${shut('04/22') ? '<text class="x" x="8" y="1.6">✕</text>' : ''}</g><text class="lb dim" x="134" y="30">RWY 04/22 · 820 m</text>
 <rect class="rwy${shut('09/27')}" x="15" y="40" width="130" height="10"/>
 <path class="edge" d="M15.6 40.6 H144.4 M15.6 49.4 H144.4"/><line class="cl" x1="40" y1="45" x2="120" y2="45"/>${end(15, 1, '09')}${end(145, -1, '27')}
 ${shut('09/27') ? '<text class="x" x="60" y="47">✕ CLOSED ✕</text><text class="x" x="100" y="47">✕</text>' : ''}
 <rect class="snow" x="15" y="40" width="130" height="10" style="opacity:${(outSnow / 100).toFixed(2)}" data-snow/>
 ${edge}${appr}<path class="abar" d="M8 42.6 V47.4"/>
 ${[41, 43, 45, 47, 49].map(y => `<circle class="thr${lit}" cx="14.4" cy="${y}" r=".45"/><circle class="end${lit}" cx="145.6" cy="${y}" r=".45"/>`).join('')}
 ${[0, 1, 2, 3].map(i => `<circle class="papi ${i < 2 ? 'w' : 'r'}${lit}" cx="${44 + i * 1.6}" cy="38.2" r=".55"/>`).join('')}<text class="lb dim" x="42.6" y="36.6">PAPI</text>
 <rect class="ils" x="22" y="52" width="1.4" height="1.4"/><text class="lb dim" x="20.4" y="56.4">GS</text><path class="ils" d="M152 42 v6 M151 43 h2 M151 47 h2"/><text class="lb dim" x="149" y="51.4">LOC</text>
 <line class="arr ${a.arr}" x1="32" y1="39" x2="32" y2="51"/><line class="arr ${a.arr}" x1="128" y1="39" x2="128" y2="51"/><text class="lb dim" x="29.6" y="38.4">BAK-12</text>
 <rect class="hg" x="45" y="72" width="25" height="15"/><line class="door${a.h1 === 'open' ? ' open' : ''}" x1="47" y1="72" x2="68" y2="72"/><text class="lb" x="46.5" y="80">HANGAR 1</text><text class="lb dim" x="46.5" y="83.5">alert pair</text>
 <rect class="vfence" x="97.5" y="70.5" width="35" height="17.5"/>
 <rect class="hg veil" x="100" y="72" width="30" height="15"/><line class="door${h2 ? ' open' : ''}" x1="102" y1="72" x2="128" y2="72"/>${h2 ? '<rect class="glow" x="103" y="72.5" width="24" height="4"/>' : ''}<text class="lb" x="101.5" y="80">HANGAR 2</text><text class="lb red" x="101.5" y="83.5">IRON VEIL · not ours</text>
 <rect class="tw" x="84" y="74" width="6" height="6"/><circle class="twc" cx="87" cy="77" r="1.6"/><text class="lb dim" x="83.5" y="84">TWR</text>
 <rect class="tw" x="8" y="64" width="10" height="7"/><path class="tw" d="M8 67.5 h10"/><text class="lb dim" x="8.4" y="74.4">FIRE · CAT 7</text>
 <circle class="fuel" cx="139" cy="78" r="3"/><circle class="fuel" cx="146" cy="78" r="3"/><rect class="bund" x="134.6" y="73.6" width="15.8" height="8.8"/><text class="lb dim" x="136" y="85">FUEL</text>
 <g transform="translate(24 30)"><line class="ws" x1="0" y1="0" x2="0" y2="-7"/><path class="sock" d="M0 -7 l5 1 l0 2 l-5 1z" transform="rotate(${outWind[0] - 270} 0 -5.5)"/><text class="lb${outVal('xwind') ? ' dim' : ' red'}" x="2" y="1">WIND ${String(outWind[0]).padStart(3, '0')}/${outWind[1]}</text></g>
 ${outWild ? `<g class="wild ${outWild.kind}" transform="translate(${outWild.x} 45)">${outWild.kind === 'gulls' ? [-2.4, -0.8, 0.9, 2.2, -1.5, 1.4].map((x, i) => `<path d="M${x - 0.6} ${(i % 3) - 1.4} l.6 .4 l.6 -.4"/>`).join('') : '<circle cx="-1" cy="0" r=".9"/><circle cx="1.4" cy=".6" r=".9"/>'}<text x="-3" y="-3">${outWild.kind === 'gulls' ? 'GULLS' : 'DEER'}</text></g>` : ''}
 <g class="bp-scale" transform="translate(4 86.4)"><path d="M0 0 v-1 M0 0 h25 M12.5 0 v-.6 M25 0 v-1"/><text x="26" y=".6">500 m</text></g><text class="lb dim" x="40" y="91">VANTA-3 · elevation 38 ft · RWY 09/27 2600 × 45 m</text>
 <g class="os-veh">${outVehSvg()}</g>
 </svg>${zpCtl('af')}</div>`;
}
const outVehSvg = () =>
  outVeh
    .map(
      (v, i) =>
        `<g class="veh ${v.kind}" data-veh="${i}" style="transform:translate(${v.x}px,${v.y}px)">${v.kind === 'jet' ? '<path d="M-2 0 L2 0 M0 -1.6 L0 1.6 M1.6 -.8 L2.4 0 L1.6 .8"/>' : '<rect x="-1.6" y="-1" width="3.2" height="2" rx=".3"/>'}<text x="2" y="-1.6">${v.id}</text></g>`
    )
    .join('');
function outCtrlHtml() {
  const a = OT().af;
  return `<div class="os-ctrls">${OUT_AF_CTRL.map(
    ([k, n, vals]) =>
      `<div class="os-ctrl"><span>${n}</span><div class="seg">${vals.map(v => `<button data-oset="${k}:${v}" class="${a[k] === v ? 'on' : ''}">${v}</button>`).join('')}</div></div>`
  ).join(
    ''
  )}<div class="os-ctrl"><span>Wind ${String(outWind[0]).padStart(3, '0')}° / ${outWind[1]} kt</span><b class="${outVal('xwind') ? 'ok' : 'bad'}">crosswind on ${a.use}: ${outXw(a.use)} kt</b></div><div class="os-ctrl"><span data-opair>ALERT 1 · fuel ${Math.round(outPair.fuel)}%${outPair.fueling ? ' ⛽' : ''} · ${outPair.arm ? 'weapons loaded' : outPair.arming ? 'arming…' : 'no weapons'}</span><div class="seg"><button data-oturn="fuel" ${outPair.fuel >= 100 || outPair.fueling ? 'disabled' : ''}>Refuel</button><button data-oturn="arm" ${outPair.arm || outPair.arming ? 'disabled' : ''}>Re-arm</button></div></div><div class="os-ctrl"><span>Vehicles</span><div class="seg"><button data-oplough>Send the plough</button>${outWild ? '<button data-opatrol>Send the bird patrol</button>' : ''}${outVeh.some(v => v.kind === 'fuel') ? '<button data-ofuel>Call FUEL 2 off</button>' : ''}</div></div></div>`;
}
// ---------- drawing: the relay ----------
function outRelaySvg() {
  const st = id => (outDown[id] ? 'down' : outQ[id] < 60 ? 'weak' : 'ok'),
    flow = id =>
      outLoad(id) && outUp(id) ? ` flow" style="--d:${Math.max(0.4, 3 - outLoad(id) / 8).toFixed(2)}s` : '',
    lab = (id, x, y) =>
      `<text class="lq ${st(id)}" x="${x}" y="${y}" data-lq="${id}">${id} ${outQ[id]}% · ${outLoad(id)}/${outCap(id)} Mb</text>`;
  // a map: K-17 on the coast bottom left, North Relay inland top right, the ridge between them
  const km = [
    [44, 85.2, 5],
    [72, 85.6, 14],
    [100, 78.4, 23],
    [122, 62, 31]
  ];
  return `<div class="zp-wrap"><svg class="os-nr" ${zpAttrs('nr', 0, 0, 160, 92)} aria-label="North Relay links">
 <path class="sea" d="M0 30 C10 34 14 46 8 58 C4 70 10 82 6 92 H0 Z"/><text class="lb sea" x="1.4" y="40">SEA</text>
 <path class="iono" d="M0 3 Q80 -1 160 3"/><text class="lb dim" x="100" y="5.6">ionosphere · F layer</text>
 <g class="terr">${[0, 1, 2, 3, 4].map(i => `<ellipse cx="82" cy="46" rx="${26 - i * 5}" ry="${13 - i * 2.6}" transform="rotate(-24 82 46)"/>`).join('')}${[0, 1, 2].map(i => `<ellipse cx="128" cy="76" rx="${12 - i * 4}" ry="${6 - i * 2}"/>`).join('')}</g>
 <text class="lb dim" x="88" y="60">KARST RIDGE</text><path class="road" d="M30 82 C60 92 100 84 120 66 S140 40 141 26"/><text class="lb dim" x="30" y="90.4">route 7</text>
 <rect class="node" x="6" y="66" width="24" height="18" rx="1"/><text class="lb" x="8" y="73">K-17</text><text class="lb dim" x="8" y="77">this desk</text>
 <rect class="node" x="128" y="10" width="26" height="16" rx="1"/><text class="lb" x="130" y="16.4">NORTH</text><text class="lb" x="130" y="20.4">RELAY</text>
 <path class="beam" d="M64 16 L12 66 M64 16 L22 66 M64 16 L128 14 M64 16 L130 22"/>
 <path class="ln ${st('SAT')}${flow('SAT')}" d="M18 66 L64 16 L128 18"/><g transform="translate(64 16)"><rect class="sat" x="-2" y="-1.5" width="4" height="3"/><line class="sat" x1="-6" y1="0" x2="6" y2="0"/></g><text class="lb dim" x="58" y="11.4">GEO-4</text>${lab('SAT', 20, 44)}
 <path class="ln ${st('MW')}${flow('MW')}" d="M30 70 L82 44 L132 26"/><path class="tower" d="M80 46 L82 39 L84 46 Z"/><text class="lb dim" x="84.6" y="42">REPEATER 1240 m</text>${outDown.MW ? '<text class="wx" x="74" y="36">❄ ❄ ❄</text>' : '<text class="wx dim" x="96" y="34">☁</text>'}${lab('MW', 92, 52)}
 <path class="ln ${st('FIB')}${flow('FIB')}" d="M30 80 C60 90 100 82 120 64 S139 40 140 26"/>${km.map(([x, y, k]) => `<circle class="kmk" cx="${x}" cy="${y}" r=".6"/><text class="lb dim km" x="${x + 1}" y="${y + 2.6}">km ${k}${k === 14 && outDown.FIB ? ' ✂' : ''}</text>`).join('')}${lab('FIB', 52, 80)}
 <path class="ln hf ${st('HF')}${flow('HF')}" d="M8 66 L56 2.6 L146 10"/>${lab('HF', 22, 26)}<text class="lb red" x="22" y="29.2">clear, unencrypted</text>
 ${outJam ? `<path class="df" d="M18 75 L${(18 + 140 * Math.sin((outDf * Math.PI) / 180)).toFixed(1)} ${(75 - 140 * Math.cos((outDf * Math.PI) / 180)).toFixed(1)}"/><text class="lb red" x="32" y="66">DF ${outDf}°</text>${outDfSig() >= 90 ? `<text class="jam" x="${outJam.x - 1.6}" y="${outJam.y + 1.2}">✕</text><text class="lb red" x="${outJam.x + 2}" y="${outJam.y - 1.4}">jammer</text>` : ''}` : ''}
 ${outGhost ? '<path class="ln ghost flow" style="--d:1.2s" d="M152 26 L152 88 L104 88"/><text class="lb red" x="104" y="86.4">L-0 · not in the link plan</text><text class="lb red" x="104" y="91.2">SYNC +660 s</text>' : ''}
 </svg>${zpCtl('nr')}</div>`;
}
// jamming: the link's sub-channels as a spectrum, and the direction finder
function outJamHtml() {
  const j = outJam;
  if (!j) return '';
  const lvl = c => (c === j.ch ? 92 : 8 + ((c.charCodeAt(0) * 7) % 11));
  return `<div class="os-jam"><h3>Spectrum · ${j.link}</h3><div class="os-spec">${OUT_SUBCH.map(c => `<button data-och="${j.link}:${c}" class="${outCh[j.link] === c ? 'on' : ''}${c === j.ch ? ' jam' : ''}"><i style="height:${lvl(c)}%"></i><span>${c}</span></button>`).join('')}</div><p class="muted small">Tap a sub-channel to hop ${j.link} onto it. The tall bar is the jammer.</p>
 <h3>Direction finder</h3><div class="os-ctrl"><span>Bearing ${String(outDf).padStart(3, '0')}° · signal <b class="${outDfSig() >= 90 ? 'ok' : ''}">${outDfSig()}%</b></span><div class="seg">${[-30, -5, 5, 30].map(d => `<button data-odf="${d}">${d > 0 ? '+' : '−'}${Math.abs(d)}°</button>`).join('')}</div></div></div>`;
}
function outRouteHtml() {
  const r = OT().route;
  return `<table class="st-table os-route"><tr><th>Traffic</th><th>Mb/s</th>${OUT_LINKS.map(([id]) => `<th>${id}</th>`).join('')}</tr>${OUT_CHANS.map(
    ([ch, n, mb, sec]) =>
      `<tr><th>${n}${sec ? ' <small class="st-tag">SECRET</small>' : ''}</th><td>${mb}</td>${OUT_LINKS.map(
        ([id]) =>
          `<td><button data-oroute="${ch}:${id}" class="${r[ch] === id ? 'on' : ''}${outUp(id) ? '' : ' dead'}${id === 'HF' && sec ? ' warn' : ''}">${r[ch] === id ? '●' : '○'}</button></td>`
      ).join('')}</tr>`
  ).join(
    ''
  )}<tr><th>Load / capacity</th><td></td>${OUT_LINKS.map(([id]) => `<td class="${outLoad(id) > outCap(id) ? 'bad' : ''}">${outLoad(id)}/${outCap(id)}</td>`).join('')}</tr></table>`;
}
// ---------- tasks panel ----------
function outTaskHtml(t) {
  const need = outNeed(t),
    d = OUT_AF_TASKS[t.kind],
    opts = t.kind === 'ghost' ? OUT_GHOST_OPTS : d?.opts,
    age = Math.round((Date.now() - t.born) / 60000);
  return `<div class="st-alarm os-task"><div class="label">${t.id} · ${t.site === 'af' ? 'AIRFIELD' : 'NORTH RELAY'} · ${age} min</div><b>${esc(outTitle(t))}</b><p>${esc(t.text || d?.text || 'L-0 carries the archive time sync to somewhere that is not in the link plan, eleven minutes early.')}</p>
 ${need.length ? `<ul class="os-check">${need.map(n => `<li class="${outMet(t, n) ? 'ok' : ''}">${outMet(t, n) ? '✓' : '○'} ${esc(n[2])}</li>`).join('')}</ul><div class="st-acts"><button class="action" data-oconf="${t.id}">${esc(t.ok || d?.ok || 'Traffic restored')}</button></div>` : ''}
 ${opts ? `<div class="st-acts">${opts.map(([k, n, why]) => `<button data-oopt="${t.id}:${k}" title="${esc(why)}">${n}</button>`).join('')}</div>` : ''}</div>`;
}
function outTasksHtml(site) {
  const open = outOpen().filter(t => t.site === site);
  return open.length ? open.map(outTaskHtml).join('') : '<p class="muted small">Nothing waiting here.</p>';
}
function outLogHtml() {
  return `<div class="st-pane"><h3>Station log</h3><div class="rd-log">${
    OT().log.length
      ? OT()
          .log.map(
            e =>
              `<div class="${e.ok ? 'ok' : 'bad'}"><small>${esc(e.at)}</small> ${esc(e.what)} ${e.ok ? '✓' : '✗'}</div>`
          )
          .join('')
      : '<p class="muted small">Nothing logged.</p>'
  }</div></div>`;
}
function outApp() {
  const m = outMode();
  if (m === 'rank')
    return `<div class="pad rd-closed">${header('OUTSTATIONS', 'Outstations')}${qualClosed('out')}</div>`;
  if (m === 'gate') return qualGate('out');
  const n = s => outOpen().filter(t => t.site === s).length,
    tabs = [
      ['air', `VANTA-3 airfield${n('af') ? ' (' + n('af') + ')' : ''}`],
      ['relay', `North Relay${n('nr') ? ' (' + n('nr') + ')' : ''}`],
      ['log', 'Log'],
      ...(m === 'live' && !outDrill ? [['trip', 'Field trip']] : []),
      ...(m === 'ride' ? [] : [['drill', 'Drills']])
    ],
    o = OT();
  const body = outReport
    ? outReportHtml(outReport)
    : outTab === 'drill'
      ? outDrillsHtml()
      : outTab === 'trip' && m === 'live'
        ? fieldTripHtml()
        : outTab === 'log'
          ? outLogHtml()
          : outTab === 'relay'
            ? `<div class="sp-split"><div class="sp-left">${outRelaySvg()}${outJamHtml()}${outRouteHtml()}<p class="muted small">Tap a circle to move that traffic onto that link. Secret traffic never goes over HF.</p></div><aside class="st-pane"><h3>Tasks</h3>${outTasksHtml('nr')}</aside></div>`
            : `<div class="sp-split"><div class="sp-left">${outAfSvg()}${outCtrlHtml()}</div><aside class="st-pane"><h3>Tasks</h3>${outTasksHtml('af')}<h3>Notices</h3><ul class="st-notes"><li>Hook landings need the arrester cables up; take-offs need them down.</li><li>The plough only drives onto a closed runway.</li><li>Crosswind limit 15 kt: use the runway that points closest into the wind.</li><li>Wildlife on the runway: send the bird patrol before anything moves.</li><li>Turnaround: refuel first, then arm. Never both at once.</li><li>Scrambles go from ready-5 only.</li><li>Hangar 2 is IRON VEIL. Not ours.</li></ul></aside></div>`;
  return `<div class="radar outst">${qualBanner('out')}${incStrip()}<div class="rd-top"><div><small>OUTSTATIONS / VANTA-3 · NORTH RELAY</small><b>${outDrill ? 'DRILL' : m === 'sim' ? 'SIMULATOR' : o.on ? 'ON STATION' : 'OFF STATION'}</b></div>${m === 'live' && !outDrill ? `<span class="rd-score">${o.ok} right · ${o.bad} wrong</span><button data-odesk>${o.on ? 'Hand back the station' : 'Take the station'}</button>` : ''}</div>
 <div class="toolbar apptabs">${tabs.map(([k, n]) => `<button data-otab="${k}" class="${outTab === k ? 'on' : ''}">${n}</button>`).join('')}</div>${outCoachHtml()}${body}</div>`;
}
// full redraw when something visible changed, otherwise move vehicles and readings in place
function outDraw(force) {
  const w = windows.get('out'),
    sig = [
      outMode(),
      outTasks.map(t => t.id + (t.res ? 1 : 0)).join(),
      JSON.stringify(OT().af),
      JSON.stringify(OT().route),
      Object.keys(outDown).join(),
      outH2 > Date.now(),
      outGhost,
      outWind.join(),
      outDf,
      outDrill && outDrill.i + (outDrill.end ? 'e' : '') + (outDrill.t?.res ? 'r' : '') + (outDrill.hot ? 'h' : ''),
      !!outReport,
      JSON.stringify(outCh),
      !!outJam,
      [Math.round(outPair.fuel), outPair.arm, outPair.hot, outPair.fueling, !!outPair.arming].join(),
      outWild?.kind,
      OT().log.length,
      outVeh.map(v => v.kind).join(),
      outOpen()
        .map(t =>
          outNeed(t)
            .map(n => +outMet(t, n))
            .join('')
        )
        .join()
    ].join('|');
  if (force || sig !== outSig) {
    outSig = sig;
    if (w) refreshApp('out');
    return;
  }
  if (!w) return;
  w.querySelectorAll('[data-veh]').forEach(el => {
    const v = outVeh[+el.dataset.veh];
    if (v) el.style.transform = `translate(${v.x}px,${v.y}px)`;
  });
  const sn = w.querySelector('[data-snow]');
  if (sn) sn.style.opacity = (outSnow / 100).toFixed(2);
  w.querySelectorAll('[data-lq]').forEach(el => {
    const id = el.dataset.lq;
    el.textContent = `${id} ${outQ[id]}% · ${outLoad(id)}/${outCap(id)} Mb`;
  });
}
document.addEventListener('click', e => {
  const b = e.target.closest(
    '[data-odrill],[data-odrill-end],[data-orep],[data-otab],[data-odesk],[data-oset],[data-oplough],[data-opatrol],[data-oturn],[data-och],[data-odf],[data-ofuel],[data-oroute],[data-oconf],[data-oopt]'
  );
  if (!b || !b.closest('[data-id="out"]')) return; // the window: in the console layout the tabs sit in its side nav
  const d = b.dataset;
  if (d.odrill) return outDrillGo(d.odrill);
  if ('odrillEnd' in d) return outDrillEnd();
  if ('orep' in d) outReport = null;
  else if (d.otab) outTab = d.otab;
  else if ('odesk' in d) {
    OT().on = !OT().on;
    if (OT().on) outStart();
    else if (outIssued() && OT().w) {
      // handing back: the report, and a fresh tally for the next shift
      outReport = OT().w;
      OT().w = null;
      outFeats(outReport);
    }
    save();
  } else if (d.oset) outSet(...d.oset.split(':'));
  else if ('oplough' in d) outPlough();
  else if ('opatrol' in d) outPatrol();
  else if (d.oturn) outTurn(d.oturn);
  else if (d.odf) outDf = (outDf + +d.odf + 360) % 360;
  else if (d.och) {
    const [l, c] = d.och.split(':');
    outCh[l] = c;
    logAccess('OUTSTATIONS', `${l} HOPPED TO SUB-CHANNEL ${c}`, { src: 'NORTH RELAY' });
  } else if ('ofuel' in d) outFuelOff();
  else if (d.oroute) outRoute(...d.oroute.split(':'));
  else if (d.oconf) {
    const t = outOpen().find(x => x.id === d.oconf);
    if (t) return outConfirm(t);
  } else if (d.oopt) {
    const [id, act] = d.oopt.split(':'),
      t = outOpen().find(x => x.id === id);
    if (t) return outChoose(t, act);
  }
  outDraw(true);
});
// ---------- the end-of-shift report ----------
function outFeats(w) {
  const c = w.calls;
  if (c.length >= 8 && c.filter(x => x.ok).length / c.length >= 0.9) outFeat('clean');
}
function outReportHtml(w) {
  const c = w.calls,
    ok = c.filter(x => x.ok).length,
    pct = c.length ? ok / c.length : 1,
    g = !c.length ? '–' : pct >= 0.9 ? 'A' : pct >= 0.75 ? 'B' : pct >= 0.6 ? 'C' : pct >= 0.4 ? 'D' : 'F',
    mins = Math.max(1, Math.round((Date.now() - w.at) / 60000)),
    tips = [...new Set(c.filter(x => !x.ok).map(x => x.k))].map(k => OUT_TIPS[k]).filter(Boolean),
    n = k => c.filter(x => x.k === k).length;
  return `<div class="rd-report"><div class="label">END OF SHIFT · VANTA-3 · NORTH RELAY · ${zNow()}</div>
 <div class="rd-grade g-${g === '–' ? 'n' : g}">${g}</div>
 <p class="rd-kade">“${esc(OUT_SAY[g])}” <small>— O. Kade, Site Chief</small></p>
 <div class="rd-nums"><span><b>${mins}</b> min on station</span><span><b>${c.length}</b> calls</span><span class="ok"><b>${ok}</b> right</span><span class="bad"><b>${c.length - ok}</b> wrong or missed</span><span><b>${n('land')}</b> landings · <b>${n('depart')}</b> scrambles</span></div>
 ${tips.length ? `<h3>Read these again</h3><ul>${tips.map(([t, why]) => `<li><b>${esc(t)}</b> ${esc(why)}</li>`).join('')}</ul>` : ''}
 <div class="toolbar"><button class="action" data-orep>Close the report</button><button data-odesk>Take the station again</button></div></div>`;
}
// ---------- guided drills (OUT_DRILLS): one skill at a time on a quiet airfield; nothing counts ----------
function outDrillsHtml() {
  const done = OT().drills || [];
  return `<div class="pad rd-drills"><p class="muted small">Practice one skill at a time on a quiet airfield and relay. A coach tells you each step and points at what to press. Nothing in a drill counts: no score, no simulator streak, no infractions.</p>${OUT_DRILLS.map(
    (x, i) =>
      `<div class="rd-drill${done.includes(x.id) ? ' done' : ''}"><span class="n">${done.includes(x.id) ? '✓' : i + 1}</span><div><b>${esc(x.name)}</b><small>${esc(x.skill)}</small></div><button class="action" data-odrill="${x.id}">${done.includes(x.id) ? 'Again' : 'Start'}</button></div>`
  ).join('')}</div>`;
}
const outDrillBad = (x, d) => (x.bad ? x.bad(d) : d.t.res && !d.t.res.ok);
function outCoachHtml() {
  const d = outDrill;
  if (!d) return '';
  const x = OUT_DRILLS.find(y => y.id === d.id),
    bad = outDrillBad(x, d);
  return `<div class="rd-coach${bad ? ' bad' : d.end ? ' ok' : ''}"><div class="label">DRILL · ${esc(x.name.toUpperCase())} · ${d.end ? 'DONE' : `STEP ${d.i + 1} OF ${x.steps.length}`}</div><p>${esc(bad ? `Not quite. ${x.why}` : d.end ? 'Done. That is the whole of it.' : x.steps[d.i][0])}</p><div class="toolbar">${bad ? `<button class="action" data-odrill="${d.id}">Try again</button>` : ''}<button${d.end ? ' class="action"' : ''} data-odrill-end>${d.end ? 'Back to drills' : 'End drill'}</button></div></div>`;
}
// the shift's own state, put aside while a drill runs and given back after
const outState = () => ({
  tasks: outTasks,
  af: { ...OT().af },
  route: { ...OT().route },
  on: OT().on,
  pair: outPair,
  wind: outWind,
  wild: outWild,
  jam: outJam,
  veh: outVeh,
  snow: outSnow,
  ch: outCh,
  df: outDf,
  down: outDown
});
function outDrillGo(id) {
  if (outDrill) outDrillEnd(true);
  outDrill = { id, i: 0, keep: outState() };
  outTasks = [];
  Object.assign(OT(), { af: { ...OUT_AF_START }, route: { ...OUT_ROUTE_START }, on: true });
  outPair = { fuel: 100, arm: true, hot: false, fueling: false, arming: 0 };
  outWind = [...OUT_WIND.base];
  outWild = outJam = null;
  outVeh = [];
  outSnow = outDf = 0;
  outCh = { SAT: 'A', MW: 'A' };
  outDown = {};
  outNext = Infinity; // nothing else arrives during a drill
  outReport = null;
  outTab = 'air';
  OUT_DRILLS.find(x => x.id === id).setup(outDrill);
  outDraw(true);
}
function outDrillEnd(quiet) {
  const d = outDrill;
  if (!d) return;
  outDrill = null;
  const k = d.keep;
  Object.assign(OT(), { af: k.af, route: k.route, on: k.on });
  ({ tasks: outTasks, pair: outPair, wind: outWind, wild: outWild, jam: outJam, veh: outVeh } = k);
  ({ snow: outSnow, ch: outCh, df: outDf, down: outDown } = k);
  outNext = Date.now() + 5000;
  if (!quiet) ((outTab = 'drill'), outDraw(true));
}
// each moment: move to the next step once this one is done, and point at what to press
function outDrillTick() {
  const d = outDrill,
    w = windows.get('out');
  if (!d || !w) return;
  const x = OUT_DRILLS.find(y => y.id === d.id),
    st = !d.end && x.steps[d.i];
  d.hot = outPair.hot;
  if (st && !outDrillBad(x, d) && st[1](d)) {
    if (++d.i >= x.steps.length) {
      d.end = true;
      OT().drills = [...new Set([...(OT().drills || []), d.id])];
      toast('DRILL DONE');
      save();
    }
    return outDraw(true);
  }
  w.querySelectorAll('.rd-hl').forEach(e => e.classList.remove('rd-hl'));
  if (st) w.querySelector(st[2](d))?.classList.add('rd-hl');
}
setInterval(outDrillTick, 400);
function outStart() {
  outReport = null;
  if (outIssued()) OT().w ||= { at: Date.now(), calls: [] };
  if (!outOpen().length) outSpawn('land');
  outNext = Date.now() + (outMode() === 'sim' ? 12000 : 30000);
}
window.addEventListener('load', () => {
  // once qualified, opening the app takes the desk
  const oa = openApp;
  openApp = function (id) {
    const r = oa(id);
    if (id === 'out' && qualRuns('out') && !OT().on) {
      OT().on = true;
      outStart();
      save();
      outDraw(true);
    }
    return r;
  };
  if (OT().on && qualRuns('out')) outStart();
  setInterval(outTick, 1000);
});
