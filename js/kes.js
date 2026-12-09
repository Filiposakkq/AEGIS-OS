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
  kesTrainRov = 'deck'; // SKATE-4 in the simulator or on the check ride is pretend
const KS = () => progress.kes;
const kesMode = () => qualMode('kes');
const kesIssued = () => kesMode() === 'live';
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
const kesWindowOk = fc => fc.slice(0, KES_DIVE_H).every(x => x <= KES_SEA_MAX);
// the right action and why, for any situation
function kesRight(t) {
  const s = KES_SIT[t.kind];
  if (t.kind !== 'window') return [s.right, s.why];
  return kesWindowOk(t.fc)
    ? ['launch', `The forecast holds at ${KES_SEA_MAX} or below for all ${KES_DIVE_H} hours: launch.`]
    : [
        'hold',
        `Hour ${t.fc.slice(0, KES_DIVE_H).findIndex(x => x > KES_SEA_MAX) + 1} of the dive is above sea state ${KES_SEA_MAX}: hold.`
      ];
}
// the sea state now: from the newest dive window, else calm enough
const kesSea = () => kesTasks.find(t => t.fc)?.fc[0] ?? 2;

// ---------- situations ----------
function kesSpawn(kind) {
  const t = { id: 'SV-' + (1180 + (progress.kes.seq = ++kesSeq) - 1), kind, born: Date.now() };
  if (kind === 'window') t.fc = kesForecast();
  kesTasks.unshift(t);
  kesTasks.length = Math.min(kesTasks.length, 30);
  pushAlert('SURVEY CONTROL', `${t.id}: ${KES_SIT[kind].title}.`);
  return t;
}
function kesPickKind() {
  const open = kesOpen().map(t => t.kind),
    rov = kesRov();
  const mix = Object.entries(KES_SIT).filter(
    ([k, s]) => !open.includes(k) && stage() >= (s.stage || 0) && (!s.rov || s.rov === rov)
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
  if (!kesIssued()) qualScore('kes', ok, what);
  else {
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
function kesTick(t = Date.now()) {
  if (!KS().on || !qualRuns('kes') || isLocked()) return;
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
 <text class="lb dim" x="100" y="10.5">ROV ${lost ? 'LOST IN MODULE C' : down ? 'AT THE STATION' : 'ON DECK'}</text>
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
function kesTaskHtml(t) {
  const s = KES_SIT[t.kind],
    age = Math.round((Date.now() - t.born) / 60000);
  return `<div class="st-alarm os-task"><div class="label">${t.id} · ${age} min</div><b>${esc(s.title)}</b><p>${esc(s.text)}</p>${t.fc ? `<div class="st-acts"><button data-ktab="weather">Weather tab ›</button></div>` : ''}<div class="st-acts">${KES_ACTS.filter(
    ([k]) => (t.fin && t.kind === 'light' ? k === 'hold' || k === 'inside' : k !== 'inside')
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
      ['log', 'Log']
    ];
  const side = `<aside class="st-pane"><h3>Situations</h3>${n ? kesOpen().map(kesTaskHtml).join('') : '<p class="muted small">Nothing waiting.</p>'}<h3>Rules</h3><ul class="st-notes">${QUALS.kes.rules.map(r => `<li>${esc(r)}</li>`).join('')}</ul></aside>`;
  const body =
    kesTab === 'log'
      ? `<div class="st-pane"><h3>Station log</h3><div class="rd-log">${k.log.length ? k.log.map(e => `<div class="${e.ok ? 'ok' : 'bad'}"><small>${esc(e.at)}</small> ${esc(e.what)} ${e.ok ? '✓' : '✗'}</div>`).join('') : '<p class="muted small">Nothing logged.</p>'}</div></div>`
      : `<div class="sp-split"><div class="sp-left">${kesTab === 'weather' ? kesWeatherHtml() : kesDiveSvg()}</div>${side}</div>`;
  return `<div class="radar kesst">${qualBanner('kes')}<div class="rd-top"><div><small>SURVEY CONTROL / KESTREL · CONTACT 118</small><b>${m === 'sim' ? 'SIMULATOR' : k.on ? 'ON STATION' : 'OFF STATION'}</b></div>${m === 'live' ? `<span class="rd-score">${k.ok} right · ${k.bad} wrong</span><button data-kdesk>${k.on ? 'Hand back the station' : 'Take the station'}</button>` : ''}</div>
 <div class="toolbar apptabs">${tabs.map(([t, nm]) => `<button data-ktab="${t}" class="${kesTab === t ? 'on' : ''}">${nm}</button>`).join('')}</div>${body}</div>`;
}
function kesDraw(force) {
  const sig = [kesMode(), kesRov(), kesTasks.map(t => t.id + (t.res ? 1 : 0)).join(), JSON.stringify(KS())].join('|');
  if (!force && sig === kesSig) return;
  kesSig = sig;
  if (windows.get('kes')) refreshApp('kes');
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-ktab],[data-kdesk],[data-kact]');
  if (!b || !b.closest('[data-id="kes"]')) return; // the window: in the console layout the tabs sit in its side nav
  const d = b.dataset;
  if (d.ktab) kesTab = d.ktab;
  else if ('kdesk' in d) {
    KS().on = !KS().on;
    if (KS().on) kesStart();
    save();
  } else if (d.kact) {
    const [id, act] = d.kact.split(':'),
      t = kesOpen().find(x => x.id === id);
    if (t) return kesDo(t, act);
  }
  kesDraw(true);
});
function kesStart() {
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
