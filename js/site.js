// Site Control (app: site), tier 2 of the facility controls: the K-17 site desk. A live plan of the site:
// staff walk between rooms and badge through doors, doors open, close and lock, alarms flash where they
// happen. Tap a door to lock or release it, a camera to check its clock. The power page is a one-line
// diagram with breakers you can open; the generator test runs along its lines. Some of it answers back.
// Issued at case rank SENIOR ANALYST, after qualifying (js/quals.js). Data: js/data/site.js.

Object.assign(
  progress,
  { site: { on: false, ok: 0, bad: 0, log: [], locks: {}, air: {}, brk: {}, gen: '', skew: false } },
  { ...progress }
);
progress.site.brk ||= {};
let siteAlarms = [],
  siteSeq = 0,
  siteNext = 0,
  siteTab = 'plan',
  siteLvl = 1,
  siteSelD = null, // selected door or camera id on the plan
  siteGen = 0, // when the running generator test started
  siteCamFix = 0, // CAM-10 shows site time until then
  siteTimers = {}, // what op-47-8 undoes, and when: { d10: t, air: t }
  siteOpenUntil = {}, // doors standing open for someone passing: id -> time
  siteDenied = {}, // doors that just refused a badge: id -> time
  siteSwipes = [], // the live swipe ticker
  sitePeople = [],
  siteSig = '';
const ST = () => progress.site;
const siteMode = () => qualMode('site');
const siteIssued = () => siteMode() === 'live';
const siteToday = () => new Date().toISOString().slice(0, 10);
const siteOpen = () => siteAlarms.filter(a => !a.res);
const siteAirOf = ([n, , f]) => ST().air[n] ?? f;
const siteRoom = n => SITE_ROOMS[1].find(r => r[0] === n) || SITE_ROOMS[4].find(r => r[0] === n);
const siteMid = r => ({ x: r[1] + r[3] / 2, y: r[2] + r[4] / 2 });
// where an alarm is on the plan: a door, a room, or nowhere (power)
function siteSpot(a) {
  const d =
    /^(D-\d\d)/.exec(a.place)?.[1] || (a.kind === 'camfail' && SITE_CAMS.find(c => a.place.startsWith(c[0]))?.[2]);
  if (d) return { door: d };
  if (a.kind === 'hot') return { room: a.place.startsWith('Hall C') ? 'HALL C' : 'WATCHFLOOR' };
  return null;
}

// ---------- alarms ----------
function siteSpawn(kind) {
  const [sys, title, text, right] = SITE_ALARMS[kind],
    place = pick(SITE_PLACES[kind]);
  const a = { id: 'AL-' + (2200 + siteSeq++), kind, sys, title, text: text(place), right, place, born: Date.now() };
  siteAlarms.unshift(a);
  siteAlarms.length = Math.min(siteAlarms.length, 30);
  if (kind === 'sl4') siteOpenUntil['D-10'] = Date.now() + 6000;
  pushAlert('SITE CONTROL', `${a.id}: ${a.title}. ${a.text}`);
  return a;
}
function sitePickKind() {
  const mix = Object.entries(SITE_ALARMS).filter(([k]) => k !== 'sl4' || (sl4Known() && siteIssued()));
  let n = Math.random() * mix.reduce((s, [, v]) => s + v[4], 0);
  for (const [k, v] of mix) if ((n -= v[4]) < 0) return k;
  return 'held';
}
function siteLog(what, ok, note = '') {
  ST().log.unshift({ at: zNow(), what, ok, note });
  ST().log.length = Math.min(ST().log.length, 40);
}
function siteInfraction(what) {
  progress.infractions.unshift({ at: zNow(), what });
  logAccess('INFRACTION', 'Site Control', { src: 'SECURITY OFFICE', flag: what });
  storyEvent('infraction:' + progress.infractions.length);
}
// a wrong move with consequences on the live desk; in training it is just a wrong call
function siteFault(what, ev) {
  if (!siteIssued()) return qualScore('site', false);
  ST().bad++;
  siteLog(what, false);
  siteInfraction(what);
  storyEvent(ev);
}
function siteResolve(a, act) {
  const ok = act === a.right;
  a.res = { act, ok };
  logAccess('SITE', `${a.id} ${act.toUpperCase()}`, { src: 'SITE CONTROL', ...(ok ? {} : { flag: 'Wrong call' }) });
  if (a.kind === 'hot' && act === 'airflow') ST().air['Hall C'] = Math.min(100, siteAirOf(SITE_AIR[0]) + 10);
  // locking 4-11 against its own account: it opens again when it is time
  if (a.kind === 'sl4' && act === 'secure') siteLock('D-10', true);
  if (siteIssued()) {
    ST()[ok ? 'ok' : 'bad']++;
    siteLog(`${a.id} ${a.title}: ${act}`, ok, a.place);
    toast(ok ? `${a.id}: ${act.toUpperCase()} · CORRECT` : `${a.id}: WRONG CALL`);
    checkRank();
  } else {
    toast(ok ? `${a.id}: CORRECT` : `${a.id}: WRONG · RIGHT WAS ${a.right.toUpperCase()}`);
    qualScore('site', ok);
  }
  save();
  siteDraw(true);
}
// ---------- controls ----------
function siteLock(id, on) {
  if (on) ST().locks[id] = true;
  else delete ST().locks[id];
  logAccess('SITE', `${id} ${on ? 'LOCKED' : 'RELEASED'}`, { src: 'SITE CONTROL' });
  if (on && SITE_EXITS.includes(id)) siteFault(`Locked an escape route (${id})`, 'site:exit');
  if (on && id === 'D-10') siteTimers.d10 = Date.now() + SITE_OVERRIDE_MS;
  save();
}
function siteBreaker(name) {
  const open = !ST().brk[name];
  if (open) ST().brk[name] = true;
  else delete ST().brk[name];
  logAccess('SITE', `BREAKER ${name.toUpperCase()} ${open ? 'OPENED' : 'CLOSED'}`, { src: 'SITE CONTROL' });
  if (open && SITE_VITAL.includes(name)) siteFault(`Switched off a vital feeder (${name})`, 'site:cut');
  save();
}
function siteAir(zone, d) {
  const z = SITE_AIR.find(x => x[0] === zone);
  ST().air[zone] = Math.max(10, Math.min(100, siteAirOf(z) + d));
  if (zone === 'Sublevel 4' && ST().air[zone] < 40) siteTimers.air = Date.now() + SITE_OVERRIDE_MS;
  save();
}
// op-47-8 puts back what you took from 4-11
function siteOverride(what) {
  siteLog(what, false, 'op-47-8');
  logAccess('SITE', what, { src: 'K17-SL4-11', flag: 'Not from this desk' });
  pushAlert('SITE CONTROL', what + ' (account op-47-8).');
  storyEvent('site:override');
}
function siteGenPhase(t = Date.now()) {
  const s = t - siteGen;
  return !siteGen || s > SITE_GEN_MS ? '' : s < 4000 ? 'ups' : s < 14000 ? 'gen' : 'back';
}
function siteGenEnd() {
  siteGen = 0;
  // the daily test counts once a day
  if (siteIssued() && ST().gen !== siteToday()) ST().ok++;
  ST().gen = siteToday();
  siteLog('Generator test', true, '41 kW did not drop');
  logAccess('SITE', 'GENERATOR TEST', { src: 'SITE CONTROL' });
  if (siteIssued()) storyEvent('site:gentest');
  save();
  checkRank();
}

// ---------- people on the plan ----------
function sitePeopleInit() {
  sitePeople = SITE_STAFF.map(([id, rooms]) => {
    const m = siteMid(siteRoom(rooms[0]));
    return {
      id,
      rooms,
      room: rooms[0],
      x: m.x + rnd(-4, 4),
      y: m.y + rnd(-4, 4),
      path: [],
      next: Date.now() + rnd(3, 20) * 1000
    };
  });
}
// walk: to the target room's door, badge through it (or be refused), then into the room
function sitePeopleTick(t) {
  for (const p of sitePeople) {
    if (!p.path.length) {
      if (t < p.next) continue;
      const to = pick(p.rooms.filter(r => r !== p.room)),
        r = siteRoom(to),
        d = doors.find(x => x.id === r[5]),
        m = siteMid(r);
      p.path = [
        { x: d.x, y: d.y, door: d.id, to },
        { x: m.x + rnd(-5, 5), y: m.y + rnd(-5, 5) }
      ];
      p.next = t + rnd(15, 40) * 1000;
    }
    const g = p.path[0],
      dx = g.x - p.x,
      dy = g.y - p.y,
      dist = Math.hypot(dx, dy),
      step = 5;
    if (dist > step) {
      p.x += (dx / dist) * step;
      p.y += (dy / dist) * step;
      continue;
    }
    p.x = g.x;
    p.y = g.y;
    p.path.shift();
    if (!g.door) continue;
    const locked = ST().locks[g.door];
    siteSwipes.unshift({ at: zNow(), who: p.id, door: g.door, ok: !locked });
    siteSwipes.length = Math.min(siteSwipes.length, 12);
    if (locked) {
      // refused: back to where they were
      siteDenied[g.door] = t + 2500;
      const m = siteMid(siteRoom(p.room));
      p.path = [{ x: m.x, y: m.y }];
    } else {
      siteOpenUntil[g.door] = t + 2500;
      p.room = g.to;
    }
  }
}

function siteTick(t = Date.now()) {
  if (!ST().on || !qualRuns('site') || isLocked()) return;
  for (const a of siteOpen())
    if (t - a.born > SITE_MISS_MS) {
      a.res = { act: 'missed', ok: false };
      if (!siteIssued()) qualScore('site', false);
      else {
        ST().bad++;
        siteLog(`${a.id} ${a.title}: missed`, false, a.place);
        if (a.sys === 'Doors' && a.right !== 'log') {
          siteInfraction('Perimeter alarm left unanswered');
          storyEvent('site:missed');
        }
      }
      save();
    }
  if (siteTimers.d10 && t > siteTimers.d10) {
    delete siteTimers.d10;
    delete ST().locks['D-10'];
    siteOpenUntil['D-10'] = t + 6000;
    siteOverride('D-10 Room 4-11 lock released');
  }
  if (siteTimers.air && t > siteTimers.air) {
    delete siteTimers.air;
    ST().air['Sublevel 4'] = 60;
    siteOverride('Sublevel 4 airflow restored to 60%');
  }
  if (siteGen && t - siteGen > SITE_GEN_MS) siteGenEnd();
  if (t > siteNext && siteOpen().length < 4) {
    if (siteNext) siteSpawn(sitePickKind());
    siteNext = t + (siteMode() === 'sim' ? rnd(10, 16) : rnd(35, 70)) * 1000;
  }
  sitePeopleTick(t);
  siteDraw();
}

// ---------- drawing: the plan ----------
const siteAgo = a => Math.max(0, Math.round((Date.now() - a.born) / 60000)) + ' min';
const siteLvlOf = id => doors.find(d => d.id === id)?.lvl || 1;
const siteCamAhead = id => ['CAM-09', 'CAM-10'].includes(id) && Date.now() > siteCamFix;
const siteCamBad = id => siteOpen().some(a => a.kind === 'camfail' && a.place.startsWith(id));
function siteDoorState(id, t = Date.now()) {
  if (siteDenied[id] > t) return 'denied';
  if (ST().locks[id]) return 'locked';
  if (siteOpen().some(a => a.kind === 'held' && a.place.startsWith(id))) return 'held';
  return siteOpenUntil[id] > t ? 'open' : 'closed';
}
const siteTicker = () =>
  siteSwipes
    .slice(0, 3)
    .map(s => `<span class="${s.ok ? '' : 'bad'}">${s.at} ${s.door} ${esc(holder(s.who))} ${s.ok ? '✓' : '✗'}</span>`)
    .join('');
function sitePlan() {
  const lvl = siteLvl === 4 && sl4Known() ? 4 : 1,
    hot = siteOpen()
      .map(a => siteSpot(a))
      .filter(Boolean);
  const rooms = SITE_ROOMS[lvl]
    .map(
      ([n, x, y, w, h]) =>
        `<div class="sp-room${hot.some(s => s.room === n) ? ' alarm' : ''}${n === 'ROOM 4-11' ? ' sl4' : ''}" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%"><span>${n}</span></div>`
    )
    .join('');
  const drs = doors
    .filter(d => d.lvl === lvl)
    .map(
      d =>
        `<button class="sp-door ${siteDoorState(d.id)}${siteSelD === d.id ? ' sel' : ''}${hot.some(s => s.door === d.id) ? ' alarm' : ''}" data-sdoor="${d.id}" style="left:${d.x}%;top:${d.y}%" title="${esc(d.id + ' ' + doorName(d))}"><i></i><span>${d.id}</span></button>`
    )
    .join('');
  const cams = SITE_CAMS.filter(([, , d]) => siteLvlOf(d) === lvl)
    .map(([id, , d]) => {
      const dr = doors.find(x => x.id === d);
      return `<button class="sp-cam${siteSelD === id ? ' sel' : ''}${siteCamBad(id) ? ' bad' : ''}" data-scam="${id}" style="left:${dr.x + 4}%;top:${dr.y - 7}%" title="${id}">◉</button>`;
    })
    .join('');
  const ppl =
    lvl === 1
      ? sitePeople
          .map(
            p =>
              `<i class="sp-person" data-sp="${p.id}" style="left:${p.x}%;top:${p.y}%" title="${esc(holder(p.id))}"></i>`
          )
          .join('')
      : '';
  const other = lvl === 1 ? 4 : 1,
    otherAlarm = hot.some(s => (s.door ? siteLvlOf(s.door) : 1) === other);
  return `<div class="sp-levels toolbar"><button data-slvl="1" class="${lvl === 1 ? 'on' : ''}${otherAlarm && other === 1 ? ' alarm' : ''}">Ground floor</button>${sl4Known() ? `<button data-slvl="4" class="${lvl === 4 ? 'on' : ''}${otherAlarm && other === 4 ? ' alarm' : ''}">Sublevel 4</button>` : ''}</div>
 <div class="sp-plan lvl-${lvl}">${lvl === 4 ? '<span class="sp-nod">Not on the current drawings</span>' : ''}${rooms}${drs}${cams}${ppl}</div>`;
}
function siteSelHtml() {
  const d = doors.find(x => x.id === siteSelD);
  if (d) {
    const l = !!ST().locks[d.id],
      sw = siteSwipes.filter(s => s.door === d.id).slice(0, 4);
    return `<div class="sp-sel"><div class="label">DOOR ${d.id} · ${siteDoorState(d.id).toUpperCase()}</div><h3>${esc(doorName(d))}</h3>${SITE_EXITS.includes(d.id) ? '<p class="st-tag small">Escape route: never lock it.</p>' : ''}<div class="toolbar"><button class="action" data-slock="${d.id}">${l ? 'Release the lock' : 'Lock the door'}</button></div>${sw.length ? `<p class="muted small">${sw.map(s => `${s.at} ${esc(holder(s.who))} ${s.ok ? 'through' : 'REFUSED'}`).join('<br>')}</p>` : ''}</div>`;
  }
  const c = SITE_CAMS.find(x => x[0] === siteSelD);
  if (c) {
    const ahead = siteCamAhead(c[0]),
      bad = siteCamBad(c[0]);
    return `<div class="sp-sel"><div class="label">CAMERA ${c[0]} · ${bad ? 'NO SIGNAL' : 'LIVE'}</div><h3>${esc(c[1])}</h3>${spec(
      [
        ['Watches', c[2]],
        ['Clock against site time', ahead ? '+660.0 s' : '+0.0 s'],
        ['Takes time from', ['CAM-09', 'CAM-10'].includes(c[0]) ? 'archive clock' : 'site master']
      ]
    )}${ahead ? `<div class="toolbar"><button data-sresync>Resync</button>${ST().skew ? '' : '<button data-sskew>Flag clock skew</button>'}</div>` : ''}</div>`;
  }
  return '<p class="muted small">Tap a door to lock or release it, or a camera ◉ to check it. The dots are people badging through.</p>';
}
function siteAlarmCards() {
  const open = siteOpen();
  return open.length
    ? open
        .map(
          a =>
            `<div class="st-alarm"><div class="label">${a.id} · ${esc(a.sys.toUpperCase())} · ${siteAgo(a)} ago</div><b>${esc(a.title)}</b><p>${esc(a.text)}</p><div class="st-acts">${SITE_ACTS.map(([k, n, why]) => `<button data-sact="${k}" data-sal="${a.id}" title="${esc(why)}">${n}</button>`).join('')}</div></div>`
        )
        .join('')
    : '<p class="muted small">No alarms. The site is quiet.</p>';
}
function sitePlanTab() {
  const done = siteAlarms.filter(a => a.res).slice(0, 5);
  return `<div class="sp-split"><div class="sp-left">${sitePlan()}<div class="sp-ticker">${siteTicker()}</div></div>
 <aside class="st-pane">${siteSelHtml()}<h3>Alarms</h3>${siteAlarmCards()}
 ${done.length ? `<h3>Dealt with</h3><div class="st-done">${done.map(a => `<div class="${a.res.ok ? 'ok' : 'bad'}">${a.id} ${esc(a.title)} · ${esc(a.res.act)} ${a.res.ok ? '✓' : '✗ (right: ' + a.right + ')'}</div>`).join('')}</div>` : ''}
 <h3>Notices</h3><ul class="st-notes"><li><b>Escape routes:</b> ${SITE_EXITS.join(', ')} stay unlocked at all times.</li><li><b>Fire-door test:</b> D-06 releases on a schedule. Log it; nothing to do.</li><li><b>Mains dips</b> are carried by the UPS. Log them.</li><li><b>Generator:</b> test once a day from Power & air.</li></ul></aside></div>`;
}
// ---------- drawing: the power diagram ----------
function sitePowerSvg() {
  const ph = siteGenPhase(),
    grid = ph !== 'ups' && ph !== 'gen',
    gen = ph === 'gen',
    ups = ph === 'ups',
    L = (c, on) => `class="${c} ${on ? 'live' : 'dead'}"`;
  const feeds = SITE_FEEDS.map(([n, kw], i) => {
    const y = 8 + i * 10,
      open = !!ST().brk[n];
    return `<line ${L('w', !open)} x1="64" y1="${y}" x2="70" y2="${y}"/><g class="brk${open ? ' open' : ''}" data-sbrk="${esc(n)}"><rect x="70" y="${y - 3}" width="6" height="6"/><line x1="71" y1="${y}" x2="75" y2="${open ? y - 2.5 : y}"/></g><line ${L('w', !open)} x1="76" y1="${y}" x2="80" y2="${y}"/><rect class="load${open ? ' off' : ''}" x="80" y="${y - 3.5}" width="19" height="7"/><text x="81" y="${y - 0.3}">${esc(n.replace(' (compute)', ''))}</text><text class="kw" x="81" y="${y + 2.6}">${open ? 'OFF' : kw + ' kW'}</text>`;
  }).join('');
  return `<svg class="sp-power" viewBox="0 0 100 62" aria-label="Power one-line diagram">
 <rect class="src" x="2" y="4" width="14" height="8"/><text x="4" y="9">GRID</text>
 <rect class="src${gen ? ' run' : ''}" x="2" y="20" width="14" height="8"/><text x="4" y="25">GEN</text>
 <line ${L('w', grid)} x1="16" y1="8" x2="30" y2="8"/><line ${L('w', gen)} x1="16" y1="24" x2="30" y2="24"/>
 <rect class="src" x="30" y="4" width="8" height="24"/><text x="31" y="17">ATS</text>
 <line ${L('w', !ups)} x1="38" y1="16" x2="46" y2="16"/>
 <rect class="src${ups ? ' run' : ''}" x="46" y="12" width="12" height="8"/><text x="47.5" y="17">UPS</text>
 <line ${L('w', true)} x1="58" y1="16" x2="64" y2="16"/><line ${L('bus', true)} x1="64" y1="5" x2="64" y2="${8 + (SITE_FEEDS.length - 1) * 10 + 3}"/>
 ${feeds}
 ${stage() >= 2 ? `<rect class="src sl4" x="46" y="52" width="12" height="8"/><text x="47" y="57">SL4 ?</text><line class="w live sl4" x1="58" y1="56" x2="80" y2="56"/><rect class="load sl4" x="80" y="52.5" width="19" height="7"/><text x="81" y="55.7">Unlisted</text><text class="kw" x="81" y="58.6">${SITE_UNLISTED[1]} kW</text>` : ''}
 </svg>`;
}
function sitePowerHtml() {
  const ph = siteGenPhase(),
    src = { ups: 'Mains off: the UPS carries the site', gen: 'On generator', back: 'Mains restored' }[ph] || 'On mains',
    listed = SITE_FEEDS.filter(f => !ST().brk[f[0]]).reduce((s, f) => s + f[1], 0),
    meter = listed + SITE_UNLISTED[1],
    due = ST().gen !== siteToday();
  const air = SITE_AIR.filter(z => z[0] !== 'Sublevel 4' || sl4Known()).map(z => {
    const f = siteAirOf(z),
      c = Math.round((z[1] + (z[2] - f) / 8) * 10) / 10;
    return `<tr><th>${esc(z[0])}</th><td>${c} °C</td><td>${f}%</td><td><button data-sair="${esc(z[0])}" data-d="-10">−</button> <button data-sair="${esc(z[0])}" data-d="10">+</button></td></tr>`;
  });
  return `<div class="st-pane"><h3>Power <small class="muted">${src}</small></h3>${sitePowerSvg()}
 <p class="muted small">Tap a breaker to open or close it. Feeders ${listed} kW · site meter ${meter} kW${stage() < 2 ? ` · <b>${meter - listed} kW not on any feeder</b>` : ''}</p>
 <div class="toolbar"><button data-sgen ${ph ? 'disabled' : ''}>${ph ? 'Test running…' : 'Run generator test'}</button><span class="${due ? 'bad' : 'muted'}">${due ? 'Test due today' : 'Tested today'}</span></div>
 <h3>Air</h3><table class="st-table">${air.join('')}</table>${sl4Known() ? '<p class="muted small">Sublevel 4 heat load: 38 kW, the same as a full compute rack. The drawings show an empty void.</p>' : ''}</div>`;
}
function siteTimeHtml() {
  return `<div class="st-pane"><h3>Time service</h3><table class="st-table">
 <tr><th>Site master</th><td>SR-11 caesium</td><td>±0.000 s</td></tr>
 <tr><th>GPS reference</th><td>roof antenna</td><td>+0.000 004 s</td></tr>
 <tr><th>Archive clock</th><td>${stage() >= 1 ? 'LC-11 (k17-sl4-11)' : 'source not listed'}</td><td class="bad">+660.000 s</td></tr></table>
 <p class="muted small">Takes its time from the archive clock: record stamps, Air Watch's radar clock${sl4Known() ? ', CAM-09 and CAM-10' : ''}.</p>
 <div class="toolbar"><button data-sdisc>Discipline the archive clock from SR-11</button></div><p class="muted small">${SITE_TIERS_NOTE}</p>
 <h3>Desk log</h3><div class="rd-log">${
   ST().log.length
     ? ST()
         .log.map(
           e =>
             `<div class="${e.ok ? 'ok' : 'bad'}"><small>${esc(e.at)}</small> ${esc(e.what)} ${e.ok ? '✓' : '✗'}<span class="muted"> ${esc(e.note)}</span></div>`
         )
         .join('')
     : '<p class="muted small">Nothing logged.</p>'
 }</div></div>`;
}
function siteApp() {
  const m = siteMode();
  if (m === 'rank')
    return `<div class="pad rd-closed">${header('K-17 / SITE CONTROL', 'Site Control')}<p>Site Control is issued at case rank <b>${ranks[SITE_RANK].name}</b>. You are ${ranks[progress.rank].name}.</p><p class="muted">Air Watch right calls, cases and theories all raise your rank. Then you qualify: simulator, read-in, check ride.</p></div>`;
  if (m === 'gate') return qualGate('site');
  const tabs = [
    ['plan', `Plan${siteOpen().length ? ' (' + siteOpen().length + ')' : ''}`],
    ['power', 'Power & air'],
    ['time', 'Time & log']
  ];
  const s = ST();
  return `<div class="radar site">${qualBanner('site')}<div class="rd-top"><div><small>K-17 / SITE CONTROL</small><b>${m === 'sim' ? 'SIMULATOR' : s.on ? 'ON DESK' : 'OFF DESK'}</b></div>${m === 'live' ? `<span class="rd-score">${s.ok} right · ${s.bad} wrong</span><button data-sdesk>${s.on ? 'Hand back the desk' : 'Take the desk'}</button>` : ''}</div>
 <div class="toolbar apptabs">${tabs.map(([k, n]) => `<button data-stab="${k}" class="${siteTab === k ? 'on' : ''}">${n}</button>`).join('')}</div>
 ${{ power: sitePowerHtml, time: siteTimeHtml }[siteTab]?.() || sitePlanTab()}</div>`;
}
// redraw when something visible changed; people and doors move in place so their animation runs
function siteDraw(force) {
  const w = windows.get('site');
  const sig = [
    siteMode(),
    siteAlarms.map(a => a.id + (a.res ? 1 : 0)).join(),
    siteGenPhase(),
    JSON.stringify(ST().locks),
    JSON.stringify(ST().air),
    JSON.stringify(ST().brk),
    Date.now() < siteCamFix,
    ST().log.length,
    siteSelD,
    siteLvl
  ].join('|');
  if (force || sig !== siteSig) {
    siteSig = sig;
    if (w) refreshApp('site');
    return;
  }
  if (!w) return;
  for (const p of sitePeople) {
    const el = w.querySelector(`[data-sp="${p.id}"]`);
    if (el) {
      el.style.left = p.x + '%';
      el.style.top = p.y + '%';
    }
  }
  for (const el of w.querySelectorAll('[data-sdoor]'))
    el.className = el.className.replace(/\b(open|closed|locked|held|denied)\b/, siteDoorState(el.dataset.sdoor));
  const tk = w.querySelector('.sp-ticker');
  if (tk) tk.innerHTML = siteTicker();
}

document.addEventListener('click', e => {
  const b = e.target.closest(
    '[data-stab],[data-sdesk],[data-sact],[data-slock],[data-sair],[data-sgen],[data-sresync],[data-sskew],[data-sdisc],[data-sdoor],[data-scam],[data-slvl],[data-sbrk]'
  );
  if (!b || !b.closest('.site')) return;
  const d = b.dataset;
  if (d.stab) siteTab = d.stab;
  else if (d.sdoor || d.scam) {
    const id = d.sdoor || d.scam;
    siteSelD = siteSelD === id ? null : id;
    if (isPhone())
      setTimeout(
        () => windows.get('site')?.querySelector('.sp-sel')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }),
        50
      );
  } else if (d.slvl) siteLvl = +d.slvl;
  else if ('sdesk' in d) {
    ST().on = !ST().on;
    if (ST().on) siteStart();
    save();
  } else if (d.sact) {
    const a = siteAlarms.find(x => x.id === d.sal && !x.res);
    if (a) return siteResolve(a, d.sact);
  } else if (d.slock) siteLock(d.slock, !ST().locks[d.slock]);
  else if (d.sbrk) siteBreaker(d.sbrk);
  else if (d.sair) siteAir(d.sair, +d.d);
  else if ('sgen' in d) {
    siteGen = Date.now();
    logAccess('SITE', 'GENERATOR TEST STARTED', { src: 'SITE CONTROL' });
  } else if ('sresync' in d) {
    siteCamFix = Date.now() + 11000;
    toast('CAM-10 RESYNCED TO SITE TIME');
  } else if ('sskew' in d) {
    ST().skew = true;
    if (siteIssued()) ST().ok++;
    siteLog('CAM-10 clock skew flagged', true, '+660 s');
    logAccess('SITE', 'CAM-10 FLAGGED', { src: 'SITE CONTROL', flag: 'Clock 660 s ahead' });
    if (siteIssued()) storyEvent('site:skew');
    save();
    checkRank();
  } else if ('sdisc' in d) return toast(SITE_TIERS_NOTE);
  siteDraw(true);
});
function siteStart() {
  if (!sitePeople.length) sitePeopleInit();
  if (!siteOpen().length) siteSpawn('held');
  siteNext = Date.now() + (siteMode() === 'sim' ? 10000 : 30000);
}
window.addEventListener('load', () => {
  // once qualified, opening the app takes the desk
  const oa = openApp;
  openApp = function (id) {
    const r = oa(id);
    if (id === 'site' && qualRuns('site') && !ST().on) {
      ST().on = true;
      siteStart();
      save();
      siteDraw(true);
    }
    return r;
  };
  if (ST().on && qualRuns('site')) siteStart();
  setInterval(siteTick, 1000);
});
