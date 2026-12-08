// Outstations (app: out), tier 3 of the facility controls: two remote sites run from this desk.
// Airfield: a live diagram of VANTA-3. Tasks arrive (the alert pair coming home, a scramble, snow, a vehicle on
// the runway, Hangar 2 opening); each lists what must be true, ticked live as you set the controls, and you
// confirm when it is. North Relay: four links to the relay and the traffic on them. When a link fails you move
// its traffic to another link with room, and never put secret traffic on HF. Some traffic is on no link at all.
// Issued at case rank INVESTIGATOR, after qualifying (js/quals.js). Data: js/data/out.js.

Object.assign(
  progress,
  {
    out: { on: false, ok: 0, bad: 0, log: [], af: { ...OUT_AF_START }, route: { ...OUT_ROUTE_START }, cut: false }
  },
  { ...progress }
);
let outTasks = [],
  outSeq = 0,
  outNext = 0,
  outTab = 'air',
  outSnow = 0, // snow on the runway, 0–100
  outVeh = [], // vehicles and jets on the airfield
  outH2 = 0, // Hangar 2 doors open until then
  outQ = { SAT: 92, MW: 90, FIB: 97, HF: 55 }, // link quality, %
  outDown = {}, // failed links: id -> true while the task is open, then the time it comes back
  outGhost = false, // the link that is not in the link plan
  outSig = '';
const OT = () => progress.out;
const outMode = () => qualMode('out');
const outIssued = () => outMode() === 'live';
const outOpen = () => outTasks.filter(t => !t.res);
const outBase = { SAT: 92, MW: 90, FIB: 97, HF: 55 };
// ---------- state the tasks check ----------
const outOnRwy = v => v.kind !== 'jet' && v.x >= 15 && v.x <= 145 && v.y >= 39.5 && v.y <= 50.5;
const outClear = () => !outVeh.some(outOnRwy);
const outUp = id => !outDown[id];
const outLoad = id => OUT_CHANS.filter(c => OT().route[c[0]] === id).reduce((s, c) => s + c[2], 0);
const outCap = id => (outUp(id) ? OUT_LINKS.find(l => l[0] === id)[2] : 0);
function outVal(k) {
  if (k === 'clear') return outClear();
  if (k === 'snow') return Math.round(outSnow);
  if (k === 'dead') return OUT_CHANS.filter(c => !outUp(OT().route[c[0]])).length;
  if (k === 'over') return OUT_LINKS.filter(([id]) => outUp(id) && outLoad(id) > outCap(id)).length;
  return OT().af[k];
}
// 'clear' means two things: on the airfield, nothing on the runway; on the relay, no secret traffic on HF
const outHfSecret = () => OUT_CHANS.filter(c => c[3] && OT().route[c[0]] === 'HF').length;
const outNeed = t => (t.kind === 'fade' ? OUT_LINK_NEED : OUT_AF_TASKS[t.kind]?.need) || [];
const outMet = (t, [k, v]) => (t.kind === 'fade' && k === 'clear' ? outHfSecret() === 0 : outVal(k) === v);
const outReady = t => outNeed(t).every(n => outMet(t, n));

// ---------- tasks ----------
function outSpawn(kind) {
  const t = {
    id: 'OS-' + (3100 + outSeq++),
    kind,
    born: Date.now(),
    site: kind === 'fade' || kind === 'ghost' ? 'nr' : 'af'
  };
  if (kind === 'snow') outSnow = 100;
  if (kind === 'incursion')
    outVeh.push({ id: 'FUEL 2', kind: 'fuel', x: 138, y: 68, path: OUT_VEH.fuel.slice(1), spd: 5 });
  if (kind === 'hangar2') outH2 = Date.now() + 10 * 60000;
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
  return t;
}
const outTitle = t =>
  t.title || OUT_AF_TASKS[t.kind]?.title || (t.kind === 'ghost' ? 'Traffic on a link not in the plan' : t.kind);
function outPickKind() {
  const open = outOpen().map(t => t.kind),
    mix = [
      ...Object.entries(OUT_AF_TASKS).map(([k, v]) => [k, v.w]),
      ['fade', OUT_TASK_W.fade],
      ...(stage() >= 1 && outIssued() && !outGhost && !OT().cut ? [['ghost', OUT_TASK_W.ghost]] : [])
    ].filter(
      ([k]) =>
        !open.includes(k) &&
        !(k === 'snow' && outSnow) &&
        !(k === 'incursion' && outVeh.some(v => v.kind === 'fuel')) &&
        !(k === 'hangar2' && outH2 > Date.now()) &&
        !(k === 'fade' && Object.keys(outDown).length)
    );
  if (!mix.length) return null;
  let n = Math.random() * mix.reduce((s, [, w]) => s + w, 0);
  for (const [k, w] of mix) if ((n -= w) < 0) return k;
  return mix[0][0];
}
function outLog(what, ok, note = '') {
  OT().log.unshift({ at: zNow(), what, ok, note });
  OT().log.length = Math.min(OT().log.length, 40);
}
function outInfraction(what, ev) {
  progress.infractions.unshift({ at: zNow(), what });
  logAccess('INFRACTION', 'Outstations', { src: 'SECURITY OFFICE', flag: what });
  storyEvent('infraction:' + progress.infractions.length);
  if (ev) storyEvent(ev);
}
// one graded call; in training it goes to the simulator or the check ride instead
function outGrade(t, ok, what) {
  t.res = { ok };
  if (t.link && outDown[t.link] === true) outDown[t.link] = Date.now() + 60000;
  logAccess('OUTSTATIONS', `${t.id} ${outTitle(t).toUpperCase()}`, {
    src: 'OUTSTATIONS',
    ...(ok ? {} : { flag: 'Wrong call' })
  });
  if (!outIssued()) {
    toast(ok ? `${t.id}: CORRECT` : `${t.id}: WRONG`);
    qualScore('out', ok, what);
  } else {
    OT()[ok ? 'ok' : 'bad']++;
    outLog(what, ok);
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
  // what happens on the airfield
  if (ok && t.kind === 'land')
    outJet([
      [156, 45],
      [40, 45],
      [55, 60],
      [57, 76]
    ]);
  if (ok && t.kind === 'depart')
    outJet([
      [57, 76],
      [55, 60],
      [30, 45],
      [160, 45]
    ]);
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
        logAccess('OUTSTATIONS', 'L-0 RESTORED', { src: 'K17-SL4-11', flag: 'Not from this desk' });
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
      outLog(`${ch} routed over HF in the clear`, false);
      outInfraction('Secret traffic routed in the clear over HF', 'out:hf');
    } else qualScore('out', false, `${ch} routed over HF: secret traffic never goes in the clear.`);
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
  }
  // the plough and jets leave when they are done; FUEL 2 waits on the runway until called off, then goes home
  outVeh = outVeh.filter(v => v.path.length || (v.kind === 'fuel' && v.x < 120));
  for (const [id] of OUT_LINKS) {
    if (typeof outDown[id] === 'number' && t > outDown[id]) delete outDown[id];
    const want = outDown[id] ? 12 : outBase[id];
    outQ[id] = Math.max(2, Math.min(99, Math.round(outQ[id] + (want - outQ[id]) * 0.3 + rnd(-2, 2))));
  }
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
  if (OT().on && qualRuns('out') && !outOpen().some(t => t.kind === 'land')) outSpawn('land');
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
    h2 = outH2 > Date.now();
  return `<svg class="os-af" viewBox="0 16 160 76" aria-label="VANTA-3 airfield">
 <defs><pattern id="os-hatch" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="3" stroke="#c07060" stroke-width=".5" stroke-opacity=".5"/></pattern>
 <pattern id="os-snow" width="4" height="4" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".45" fill="#fff"/><circle cx="3" cy="3" r=".35" fill="#fff"/></pattern></defs>
 <text class="lb" x="3" y="21">N ↑</text><text class="lb dim" x="3" y="89">VANTA-3 · elevation 38 ft</text>
 <rect class="twy" x="25" y="58" width="110" height="4"/><rect class="twy" x="28" y="50" width="4" height="8"/><rect class="twy" x="78" y="50" width="4" height="8"/><rect class="twy" x="128" y="50" width="4" height="8"/>
 <rect class="apron" x="40" y="62" width="100" height="10"/><text class="lb dim" x="84" y="67.5">APRON · TAXIWAY A</text>
 <rect class="rwy${a.rwy === 'closed' ? ' closed' : ''}" x="15" y="40" width="130" height="10"/>
 <line class="cl" x1="22" y1="45" x2="138" y2="45"/><text class="num" x="16.2" y="46.1">09</text><text class="num" x="140" y="46.1">27</text>
 ${a.rwy === 'closed' ? '<text class="x" x="60" y="47">✕ CLOSED ✕</text><text class="x" x="100" y="47">✕</text>' : ''}
 <rect class="snow" x="15" y="40" width="130" height="10" style="opacity:${(outSnow / 100).toFixed(2)}" data-snow/>
 ${edge}${appr}
 <line class="arr ${a.arr}" x1="32" y1="39" x2="32" y2="51"/><line class="arr ${a.arr}" x1="128" y1="39" x2="128" y2="51"/>
 <rect class="hg" x="45" y="72" width="25" height="15"/><line class="door${a.h1 === 'open' ? ' open' : ''}" x1="47" y1="72" x2="68" y2="72"/><text class="lb" x="46.5" y="80">HANGAR 1</text><text class="lb dim" x="46.5" y="83.5">alert pair</text>
 <rect class="hg veil" x="100" y="72" width="30" height="15"/><line class="door${h2 ? ' open' : ''}" x1="102" y1="72" x2="128" y2="72"/>${h2 ? '<rect class="glow" x="103" y="72.5" width="24" height="4"/>' : ''}<text class="lb" x="101.5" y="80">HANGAR 2</text><text class="lb red" x="101.5" y="83.5">IRON VEIL · not ours</text>
 <rect class="tw" x="84" y="74" width="6" height="6"/><text class="lb dim" x="83.5" y="84">TWR</text>
 <circle class="fuel" cx="139" cy="78" r="3"/><circle class="fuel" cx="146" cy="78" r="3"/><text class="lb dim" x="136" y="85">FUEL</text>
 <g transform="translate(150 24)"><line class="ws" x1="0" y1="0" x2="0" y2="-7"/><path class="sock" d="M0 -7 l5 1 l0 2 l-5 1z" transform="rotate(${240 - 270} 0 -5.5)"/><text class="lb dim" x="-12" y="4">WIND 240/12</text></g>
 <g class="os-veh">${outVehSvg()}</g>
 </svg>`;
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
  )}<div class="os-ctrl"><span>Vehicles</span><div class="seg"><button data-oplough>Send the plough</button>${outVeh.some(v => v.kind === 'fuel') ? '<button data-ofuel>Call FUEL 2 off</button>' : ''}</div></div></div>`;
}
// ---------- drawing: the relay ----------
function outRelaySvg() {
  const st = id => (outDown[id] ? 'down' : outQ[id] < 60 ? 'weak' : 'ok'),
    flow = id =>
      outLoad(id) && outUp(id) ? ` flow" style="--d:${Math.max(0.4, 3 - outLoad(id) / 8).toFixed(2)}s` : '',
    lab = (id, x, y) =>
      `<text class="lq ${st(id)}" x="${x}" y="${y}" data-lq="${id}">${id} ${outQ[id]}% · ${outLoad(id)}/${OUT_LINKS.find(l => l[0] === id)[2]} Mb</text>`;
  return `<svg class="os-nr" viewBox="0 0 160 92" aria-label="North Relay links">
 <rect class="node" x="3" y="36" width="23" height="20" rx="1"/><text class="lb" x="5" y="44">K-17</text><text class="lb dim" x="5" y="48">this desk</text>
 <rect class="node" x="134" y="36" width="23" height="20" rx="1"/><text class="lb" x="136" y="44">NORTH</text><text class="lb" x="136" y="48">RELAY</text>
 <path class="ln ${st('SAT')}${flow('SAT')}" d="M26 39 Q80 -6 134 39"/><g transform="translate(80 16.5)"><rect class="sat" x="-2" y="-1.5" width="4" height="3"/><line class="sat" x1="-6" y1="0" x2="6" y2="0"/></g><text class="lb dim" x="74" y="12">GEO-4</text>${lab('SAT', 60, 24)}
 <path class="ln ${st('MW')}${flow('MW')}" d="M26 44 L80 31 L134 44"/><path class="tower" d="M78 33 L80 27 L82 33 Z"/><text class="lb dim" x="76" y="36.5">RIDGE</text>${outDown.MW ? '<text class="wx" x="84" y="29">❄ ❄</text>' : ''}${lab('MW', 90, 36)}
 <path class="ln ${st('FIB')}${flow('FIB')}" d="M26 51 C60 64 100 64 134 51"/><text class="lb dim" x="66" y="66">km 14${outDown.FIB ? ' ✂' : ''}</text>${lab('FIB', 88, 58)}
 <path class="ln hf ${st('HF')}${flow('HF')}" d="M26 54 Q40 82 60 72 T100 74 T134 54"/>${lab('HF', 62, 81)}<text class="lb red" x="104" y="80">clear, unencrypted</text>
 ${outGhost ? '<path class="ln ghost flow" style="--d:1.2s" d="M152 56 L152 88 L98 88"/><text class="lb red" x="99" y="86.4">L-0 · not in the link plan · SYNC +660 s</text>' : ''}
 </svg>`;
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
 ${need.length ? `<ul class="os-check">${need.map(n => `<li class="${outMet(t, n) ? 'ok' : ''}">${outMet(t, n) ? '✓' : '○'} ${esc(n[2])}</li>`).join('')}</ul><div class="st-acts"><button class="action" data-oconf="${t.id}">${esc(d?.ok || 'Traffic restored')}</button></div>` : ''}
 ${opts ? `<div class="st-acts">${opts.map(([k, n, why]) => `<button data-oopt="${t.id}:${k}" title="${esc(why)}">${n}</button>`).join('')}</div>` : ''}</div>`;
}
function outTasksHtml(site) {
  const open = outOpen().filter(t => t.site === site);
  return open.length ? open.map(outTaskHtml).join('') : '<p class="muted small">Nothing waiting here.</p>';
}
function outLogHtml() {
  return `<div class="st-pane"><h3>Desk log</h3><div class="rd-log">${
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
    return `<div class="pad rd-closed">${header('OUTSTATIONS', 'Outstations')}<p>Outstations are issued at case rank <b>${ranks[OUT_RANK].name}</b>. You are ${ranks[progress.rank].name}.</p><p class="muted">Then you qualify: simulator, read-in, check ride.</p></div>`;
  if (m === 'gate') return qualGate('out');
  const n = s => outOpen().filter(t => t.site === s).length,
    tabs = [
      ['air', `VANTA-3 airfield${n('af') ? ' (' + n('af') + ')' : ''}`],
      ['relay', `North Relay${n('nr') ? ' (' + n('nr') + ')' : ''}`],
      ['log', 'Log']
    ],
    o = OT();
  const body =
    outTab === 'log'
      ? outLogHtml()
      : outTab === 'relay'
        ? `<div class="sp-split"><div class="sp-left">${outRelaySvg()}${outRouteHtml()}<p class="muted small">Tap a circle to move that traffic onto that link. Secret traffic never goes over HF.</p></div><aside class="st-pane"><h3>Tasks</h3>${outTasksHtml('nr')}</aside></div>`
        : `<div class="sp-split"><div class="sp-left">${outAfSvg()}${outCtrlHtml()}</div><aside class="st-pane"><h3>Tasks</h3>${outTasksHtml('af')}<h3>Notices</h3><ul class="st-notes"><li>Hook landings need the arrester cables up; take-offs need them down.</li><li>The plough only drives onto a closed runway.</li><li>Hangar 2 is IRON VEIL. Not ours.</li></ul></aside></div>`;
  return `<div class="radar outst">${qualBanner('out')}<div class="rd-top"><div><small>OUTSTATIONS / VANTA-3 · NORTH RELAY</small><b>${m === 'sim' ? 'SIMULATOR' : o.on ? 'ON DESK' : 'OFF DESK'}</b></div>${m === 'live' ? `<span class="rd-score">${o.ok} right · ${o.bad} wrong</span><button data-odesk>${o.on ? 'Hand back the desk' : 'Take the desk'}</button>` : ''}</div>
 <div class="toolbar apptabs">${tabs.map(([k, n]) => `<button data-otab="${k}" class="${outTab === k ? 'on' : ''}">${n}</button>`).join('')}</div>${body}</div>`;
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
    el.textContent = `${id} ${outQ[id]}% · ${outLoad(id)}/${OUT_LINKS.find(l => l[0] === id)[2]} Mb`;
  });
}
document.addEventListener('click', e => {
  const b = e.target.closest(
    '[data-otab],[data-odesk],[data-oset],[data-oplough],[data-ofuel],[data-oroute],[data-oconf],[data-oopt]'
  );
  if (!b || !b.closest('.outst')) return;
  const d = b.dataset;
  if (d.otab) outTab = d.otab;
  else if ('odesk' in d) {
    OT().on = !OT().on;
    if (OT().on) outStart();
    save();
  } else if (d.oset) outSet(...d.oset.split(':'));
  else if ('oplough' in d) outPlough();
  else if ('ofuel' in d) outFuelOff();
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
function outStart() {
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
