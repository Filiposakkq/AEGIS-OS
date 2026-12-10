// Site Control's power page (js/site.js): a one-line diagram drawn with electrical symbols. Two 11 kV incomers
// through transformers T1/T2 and the generator G1 feed the main switchboard (two sections and a bus coupler).
// Section A feeds UPS-1 (rectifier, battery, inverter, static bypass) and the critical bus: Hall C and the
// watchfloor. Section B feeds the rest. The generator test opens the incomers: the UPS carries the critical
// bus, the rest goes dark, G1 starts, takes the load, and mains come back. Breakers Q1–Q5 are yours.

// ---------- G1 derated (a live alarm): shed feeders in order until its load is under the limit ----------
const siteDerate = () => siteAlarms.find(a => a.kind === 'derate' && !a.res);
const siteG1Load = () => SITE_FEEDS.filter(f => !ST().brk[f[0]]).reduce((a, f) => a + f[1], SITE_UNLISTED[1]);
function siteDerateTick(t) {
  const a = siteDerate();
  if (!a) return;
  const vital = SITE_VITAL.some(n => ST().brk[n]),
    arch = ST().brk['Archive vault'];
  if (siteG1Load() <= SITE_DERATE.cap)
    siteDerateEnd(
      a,
      !vital && !arch,
      vital
        ? 'shed a vital feeder'
        : arch
          ? 'shed the archive vault when offices and intake were enough'
          : 'load shed, G1 held until mains came back'
    );
  else if (t - a.born > SITE_DERATE.ms)
    siteDerateEnd(a, false, 'G1 tripped on overload; UPS-1 carried the critical bus');
}
function siteDerateEnd(a, ok, note) {
  a.res = { act: 'shed', ok };
  toast(ok ? 'G1 HELD · MAINS BACK · CLOSE THE BREAKERS YOU OPENED' : note.toUpperCase());
  if (siteIssued()) {
    ST()[ok ? 'ok' : 'bad']++;
    siteLog(`${a.id} ${a.title}: ${note}`, ok, 'G1', 'derate');
    logAccess('SITE', `${a.id} ${ok ? 'LOAD SHED' : 'G1 FAULT'}`, {
      src: 'SITE CONTROL',
      ...(ok ? {} : { flag: note })
    });
    if (ok) siteFeat('shed');
    save();
    checkRank();
  }
  siteDraw(true);
}
// live readings: mains, UPS battery, the generator panel, the site meter
function sitePw(t = Date.now()) {
  const ph = siteGenPhase(t),
    s = (t - siteGen) / 1000,
    listed = SITE_FEEDS.filter(f => !ST().brk[f[0]]).reduce((a, f) => a + f[1], 0),
    rpm = Math.round(
      ph === 'gen' ? Math.min(1500, (s - 4) * 750) : ph === 'back' ? Math.max(0, 1500 - (s - 14) * 300) : 0
    ),
    load = Math.round(listed + SITE_UNLISTED[1] + Math.sin(t / 900) * 2);
  const o = {
    freq: (ph === 'ups' ? 0 : 50 + Math.sin(t / 1300) * 0.02).toFixed(2) + ' Hz',
    bat:
      (ph === 'ups' ? 100 - s * 0.8 : ph === 'gen' ? 96.8 : ph === 'back' ? 96.8 + (s - 14) * 0.5 : 100).toFixed(1) +
      '%',
    rpm: rpm + ' rpm',
    gst: { '': 'STOPPED', ups: 'CRANKING', gen: s < 6 ? 'STARTING' : 'ON LOAD', back: 'COOLDOWN' }[ph],
    ghz: (rpm / 30).toFixed(1) + ' Hz',
    gv: (rpm > 1400 ? 400 + Math.round(Math.sin(t / 700)) : Math.round(rpm * 0.27)) + ' V',
    gkw: (ph === 'gen' && s > 6 ? load : 0) + ' kW',
    fuel: '82%',
    oil: Math.round(38 + (rpm / 1500) * 44) + ' °C',
    cool: Math.round(36 + (ph === 'gen' ? 30 : ph === 'back' ? 34 : 0)) + ' °C',
    meter: (ph === 'ups' ? 0 : load) + ' kW',
    listed
  };
  const dr = siteDerate();
  if (dr)
    o.lim = `${siteG1Load()} of ${SITE_DERATE.cap} kW · ${Math.max(0, Math.ceil((dr.born + SITE_DERATE.ms - t) / 1000))} s`;
  if (mainsOff) {
    // the Act 2 blackout (js/world.js): no mains, UPS-1 draining, G1 started by hand
    const b = (t - mainsOff) / 1000,
      r = g1 === 'run' ? 1500 : g1 === 'start' ? 600 : 0;
    Object.assign(o, {
      freq: '0.00 Hz',
      meter: '0 kW',
      bat: Math.max(10, 100 - b * 0.3).toFixed(1) + '%',
      rpm: r + ' rpm',
      gst: { '': 'STOPPED', start: 'CRANKING', run: 'AT SPEED' }[g1 || ''],
      ghz: (r / 30).toFixed(1) + ' Hz',
      gv: Math.round(r * 0.27) + ' V',
      ups: Math.round(b) + ' s'
    });
  }
  return o;
}
const siteAmps = kw => Math.round((kw * 1000) / (400 * 1.732 * 0.92)) + ' A';
// a breaker: two contacts and a blade; vertical (v) or horizontal; open blades swing off their contact
function siteBrkSvg(x, y, closed, label, o = 'v', name = '', vital = false) {
  const blade =
      o === 'v'
        ? closed
          ? `M${x} ${y + 2.5} L${x} ${y - 2.5}`
          : `M${x} ${y + 2.5} L${x + 2.4} ${y - 1.8}`
        : closed
          ? `M${x - 2.5} ${y} L${x + 2.5} ${y}`
          : `M${x - 2.5} ${y} L${x + 1.8} ${y - 2.4}`,
    c1 = o === 'v' ? [x, y - 2.5] : [x + 2.5, y],
    c2 = o === 'v' ? [x, y + 2.5] : [x - 2.5, y];
  return `<g class="brk${closed ? '' : ' open'}${vital ? ' vital' : ''}"${name ? ` data-sbrk="${esc(name)}"` : ''}>${name ? `<rect class="hit" x="${x - 4}" y="${y - 4}" width="8" height="8"/>` : ''}<path class="bl" d="${blade}"/><circle cx="${c2[0]}" cy="${c2[1]}" r=".55"/><path class="bx" d="M${c1[0] - 0.8} ${c1[1] - 0.8}l1.6 1.6M${c1[0] + 0.8} ${c1[1] - 0.8}l-1.6 1.6"/><text class="q" x="${o === 'v' ? x - (vital ? 8.4 : 6.6) : x - 2}" y="${o === 'v' ? y + 0.8 : y + 5}">${label}${vital ? ' ⚠' : ''}</text></g>`;
}
function sitePowerSvg() {
  const ph = siteGenPhase(),
    grid = ph !== 'ups' && ph !== 'gen',
    genOn = ph === 'gen',
    genRun = ph === 'gen' || ph === 'back',
    msb = grid || genOn,
    pw = sitePw(),
    L = (on, d, c = 'w') => `<path class="${c} ${on ? 'live' : 'dead'}" d="${d}"/>`,
    T = (k, x, y, cls = 'kw') => `<text class="${cls}" data-pw="${k}" x="${x}" y="${y}">${pw[k]}</text>`,
    brk = n => !ST().brk[n];
  const load = (x, [n, kw], live) => {
    const off = !brk(n),
      bar = Math.max(1, Math.round((Math.log10(kw) / Math.log10(400)) * 22));
    return `<rect class="load${off ? ' off' : ''}" x="${x - 14}" y="112" width="28" height="16" rx=".8"/><text x="${x - 12.6}" y="117">${esc(n.replace(' (compute)', ''))}</text><text class="kw" x="${x - 12.6}" y="121.4">${off || !live ? 'OFF · 0 A' : kw + ' kW · ' + siteAmps(kw)}</text><rect class="lb" x="${x - 12.6}" y="123.6" width="${off || !live ? 0 : bar}" height="1.2"/>`;
  };
  const [hall, watch, arch, intake, offices] = SITE_FEEDS;
  const feeder = (x, top, f, live, label) =>
    L(live, `M${x} ${top} V${top + 6}`) +
    siteBrkSvg(x, top + 8.5, brk(f[0]), label, 'v', f[0], SITE_VITAL.includes(f[0])) +
    L(live && brk(f[0]), `M${x} ${top + 11} V112`) +
    load(x, f, live && brk(f[0]));
  const unl =
    stage() >= 2
      ? `<rect class="src sl4" x="194" y="60" width="24" height="12" rx=".8"/><text x="195.5" y="65">SL4 SUPPLY</text><text class="kw" x="195.5" y="69">own source</text>${L(true, 'M206 72 V112', 'w sl4')}<rect class="load sl4" x="192" y="112" width="28" height="16" rx=".8"/><text x="193.4" y="117">Unlisted</text><text class="kw" x="193.4" y="121.4">${SITE_UNLISTED[1]} kW · ${siteAmps(SITE_UNLISTED[1])}</text>`
      : `<path class="w dead unk" d="M205 46 V100"/><text class="unk" x="185" y="104">? ${SITE_UNLISTED[1]} kW on no feeder</text>`;
  return `<div class="zp-wrap"><svg class="sp-power" ${zpAttrs('power', 0, 0, 222, 140)} aria-label="Power one-line diagram">
 <text class="ttl" x="2" y="4">K-17 ELECTRICAL ONE-LINE · DWG E-001 rev F</text>
 <circle class="src" cx="22" cy="10" r="3.6"/><text class="sym" x="20.4" y="11.2">~</text><text class="kw" x="27" y="9">INCOMER A</text><text class="kw" x="27" y="12">11 kV</text>
 ${L(true, 'M22 13.6 V17')}${siteBrkSvg(22, 19.5, grid, 'QA')}${L(grid, 'M22 22 V25.4')}
 <circle class="tx" cx="22" cy="28.4" r="3"/><circle class="tx" cx="22" cy="32.6" r="3"/><text class="kw" x="27" y="29.6">T1 630 kVA</text><text class="kw" x="27" y="32.6">11/0.4 kV Dyn11</text>${L(grid, 'M22 35.6 V46')}
 <circle class="src" cx="62" cy="10" r="3.6"/><text class="sym" x="60.4" y="11.2">~</text><text class="kw" x="67" y="9">INCOMER B</text><text class="kw" x="67" y="12">11 kV</text>
 ${L(true, 'M62 13.6 V17')}${siteBrkSvg(62, 19.5, grid, 'QB')}${L(grid, 'M62 22 V25.4')}
 <circle class="tx" cx="62" cy="28.4" r="3"/><circle class="tx" cx="62" cy="32.6" r="3"/><text class="kw" x="67" y="29.6">T2 630 kVA</text><text class="kw" x="67" y="32.6">11/0.4 kV Dyn11</text>${L(grid, 'M62 35.6 V46')}
 <circle class="src gen${genRun ? ' run' : ''}" cx="100" cy="14" r="5"/><text class="sym" x="97.8" y="14.4">G</text><text class="sym s" x="98.6" y="17.2">~</text>${genRun ? '<circle class="spin" cx="100" cy="14" r="3.8"/>' : ''}
 ${L(genRun, 'M100 19 V27')}${siteBrkSvg(100, 29.5, genOn, 'QG')}${L(genOn, 'M100 32 V46')}
 <g class="panel"><rect x="110" y="4" width="44" height="33" rx=".8"/><text class="pt" x="112" y="8.4">G1 · 500 kVA DIESEL</text>
 <text class="kw" x="112" y="13">STATUS</text>${T('gst', 131, 13, 'kw v')}<text class="kw" x="112" y="16.6">SPEED</text>${T('rpm', 131, 16.6, 'kw v')}
 <text class="kw" x="112" y="20.2">OUTPUT</text>${T('ghz', 131, 20.2, 'kw v')}${T('gv', 143, 20.2, 'kw v')}<text class="kw" x="112" y="23.8">LOAD</text>${T('gkw', 131, 23.8, 'kw v')}
 <text class="kw" x="112" y="27.4">FUEL</text>${T('fuel', 131, 27.4, 'kw v')}<text class="kw" x="112" y="31">OIL</text>${T('oil', 131, 31, 'kw v')}<text class="kw" x="112" y="34.6">COOLANT</text>${T('cool', 131, 34.6, 'kw v')}</g>
 <g class="panel"><rect x="160" y="4" width="34" height="17" rx=".8"/><text class="pt" x="162" y="8.4">SITE METER</text>${T('meter', 162, 13.6, 'big')}<text class="kw" x="162" y="18.4">PF 0.92 · 3φ 400 V</text></g>
 ${L(msb, 'M10 46 H96', 'bus')}${siteBrkSvg(100, 46, true, 'QC', 'h')}${L(msb, 'M104 46 H208', 'bus')}<text class="kw" x="24" y="43.6">MSB SECTION A · 400 V</text><text class="kw" x="150" y="43.6">MSB SECTION B</text>${T('freq', 186, 43.6)}
 ${L(msb, 'M30 46 V51')}${siteBrkSvg(30, 53.5, true, 'QU')}${L(msb, 'M30 56 V60')}
 <path class="w dash ${grid || genOn ? 'live' : 'dead'}" d="M30 51 H14 V90 H30"/><text class="kw" x="2" y="72">BYPASS</text>
 <rect class="src${msb ? '' : ' dim'}" x="23" y="60" width="14" height="8" rx=".6"/><path class="sym2" d="M24.5 66.5 L35.5 61.5"/><text class="sym s" x="24.6" y="63.4">~</text><text class="sym s" x="32.4" y="67.4">=</text>
 ${L(true, 'M30 68 V76')}<path class="w live" d="M30 72 H42"/><path class="batt" d="M42 69 V75 M44 70.4 V73.6 M46 69 V75 M48 70.4 V73.6"/><text class="kw" x="50" y="71">BATTERY</text>${T('bat', 50, 74.6)}<rect class="ubat" x="50" y="76" width="14" height="1.8"/><rect class="ubatl" data-pwbar x="50.2" y="76.2" width="${(parseFloat(pw.bat) / 100) * 13.6}" height="1.4"/>
 <rect class="src${ph === 'ups' ? ' run' : ''}" x="23" y="76" width="14" height="8" rx=".6"/><path class="sym2" d="M24.5 82.5 L35.5 77.5"/><text class="sym s" x="24.6" y="79.4">=</text><text class="sym s" x="32.4" y="83.4">~</text>
 <text class="kw" x="39" y="82">UPS-1 ${ph === 'ups' ? '· ON BATTERY' : '· ONLINE'}</text>${L(true, 'M30 84 V94')}
 ${L(true, 'M12 94 H70', 'bus')}<text class="kw" x="40" y="92.4">CRITICAL BUS</text>
 ${feeder(22, 94, hall, true, 'Q1')}${feeder(56, 94, watch, true, 'Q2')}
 ${feeder(116, 46, arch, msb, 'Q3')}${feeder(146, 46, intake, msb, 'Q4')}${feeder(176, 46, offices, msb, 'Q5')}
 ${unl}
 <g class="lgd" transform="translate(2 136)"><path class="w live" d="M0 0 H6"/><text x="7.5" y=".8">live</text><path class="w dead" d="M18 0 H24"/><text x="25.5" y=".8">dead</text><text x="38" y=".8">Q⚠ vital: never open · tap Q1–Q5 to switch</text></g>
 </svg>${zpCtl('power')}</div>`;
}
function sitePowerHtml() {
  const ph = siteGenPhase(),
    src =
      { ups: 'Mains off: the UPS carries the critical bus', gen: 'On generator', back: 'Mains restored' }[ph] ||
      'On mains',
    pw = sitePw(),
    meter = pw.listed + SITE_UNLISTED[1],
    due = ST().gen !== siteToday();
  const air = SITE_AIR.filter(z => z[0] !== 'Sublevel 4' || sl4Known()).map(z => {
    const f = siteAirOf(z),
      c = Math.round((z[1] + (z[2] - f) / 8) * 10) / 10;
    return `<tr><th>${esc(z[0])}</th><td class="${c > 24 ? 'bad' : ''}">${c} °C</td><td><span class="sp-fan" style="--s:${(4 - f / 30).toFixed(2)}s">✣</span> ${f}%</td><td><button data-sair="${esc(z[0])}" data-d="-10">−</button> <button data-sair="${esc(z[0])}" data-d="10">+</button></td></tr>`;
  });
  const dr = siteDerate();
  return `<div class="st-pane">${blackoutHtml()}${dr ? `<div class="st-alarm bo"><div class="label">${dr.id} · G1 LOAD <span data-pw="lim">${pw.lim}</span></div><b>Shed load until G1 is under ${SITE_DERATE.cap} kW</b><p>Shedding order: ${SITE_DERATE.order.join(', then ')}. Open only as many as you need, and never a vital feeder (Q1, Q2).</p></div>` : ''}<h3>Power <small class="muted">${mainsOff ? 'MAINS LOST: on UPS-1' : src}</small></h3>${sitePowerSvg()}
 <p class="muted small">Feeders ${pw.listed} kW · site meter ${meter} kW${stage() < 2 ? ` · <b>${meter - pw.listed} kW not on any feeder</b>` : ''}</p>
 <div class="toolbar"><button data-sgen ${ph ? 'disabled' : ''}>${ph ? (siteGen ? 'Test running…' : 'On generator') : 'Run generator test'}</button><span class="${due ? 'bad' : 'muted'}">${due ? 'Test due today' : 'Tested today'}</span></div>
 ${siteGen ? `<ol class="sp-steps"><li class="${ph === 'ups' ? 'now' : 'done'}">QA and QB open: UPS-1 carries the critical bus, section B goes dark</li><li class="${ph === 'gen' ? 'now' : ph === 'back' ? 'done' : ''}">G1 starts and QG closes: the generator takes the load</li><li class="${ph === 'back' ? 'now' : ''}">Mains back: QG opens, G1 cools down</li></ol>` : ''}
 <h3>Air</h3><table class="st-table"><tr><th>Zone</th><th>Temp</th><th>Airflow</th><th></th></tr>${air.join('')}</table>${sl4Known() ? '<p class="muted small">Sublevel 4 heat load: 38 kW, the same as a full compute rack. The drawings show an empty void.</p>' : ''}</div>`;
}
function sitePowerLive(w) {
  const pw = sitePw();
  for (const el of w.querySelectorAll('[data-pw]')) el.textContent = pw[el.dataset.pw];
  const bar = w.querySelector('[data-pwbar]');
  if (bar) bar.setAttribute('width', (parseFloat(pw.bat) / 100) * 13.6);
}
