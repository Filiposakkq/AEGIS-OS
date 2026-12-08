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
  siteGhost = null, // Sublevel 4: the walker with no badge
  siteGhostNext = 0,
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
  if (!siteIssued()) return qualScore('site', false, what + '.');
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
    const A = x => SITE_ACTS.find(y => y[0] === x) || [x, x, ''];
    qualScore(
      'site',
      ok,
      `${a.title} (${a.place}): ${A(act)[1]}.${ok ? '' : ` Right: ${A(a.right)[1]}. ${A(a.right)[2]}`}`
    );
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
      if (!siteIssued()) qualScore('site', false, `${a.title} (${a.place}): left unanswered for four minutes.`);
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
  siteGhostTick(t);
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
    .map(s =>
      s.ghost
        ? `<span class="ghost">${s.at} ${s.door} NO BADGE · OPEN</span>`
        : `<span class="${s.ok ? '' : 'bad'}">${s.at} ${s.door} ${esc(holder(s.who))} ${s.ok ? '✓' : '✗'}</span>`
    )
    .join('');
function sitePlan() {
  const lvl = siteLvl === 4 && sl4Known() ? 4 : 1,
    hot = siteOpen()
      .map(a => siteSpot(a))
      .filter(Boolean);
  const corr = SITE_CORR.filter(c => c[5] === lvl)
    .map(
      ([n, x, y, w, h]) =>
        `<div class="sp-corr" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%"><span>${n}</span></div>`
    )
    .join('');
  const rooms = SITE_ROOMS[lvl]
    .map(
      ([n, x, y, w, h]) =>
        `<div class="sp-room k-${(SITE_ROOM_KIND[n] || ['plain'])[0]}${hot.some(s => s.room === n) ? ' alarm' : ''}${n === 'ROOM 4-11' ? ' sl4' : ''}" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%"><span>${n}</span><em data-rm="${n}">${siteRoomInfo(n)}</em></div>`
    )
    .join('');
  const drs = doors
    .filter(d => d.lvl === lvl)
    .map(
      d =>
        `<button class="sp-door ${siteDoorState(d.id)}${siteSelD === d.id ? ' sel' : ''}${hot.some(s => s.door === d.id) ? ' alarm' : ''}${SITE_EXITS.includes(d.id) ? ' exit' : ''}" data-sdoor="${d.id}" style="left:${d.x}%;top:${d.y}%" title="${esc(d.id + ' ' + doorName(d))}"><i></i><span>${d.id}</span></button>`
    )
    .join('');
  // each camera looks from beside its door into the room behind it
  const cams = SITE_CAMS.filter(([, , d]) => siteLvlOf(d) === lvl)
    .map(([id, , d]) => {
      const dr = doors.find(x => x.id === d),
        r = SITE_ROOMS[lvl].find(x => x[5] === d),
        m = r ? siteMid(r) : { x: dr.x, y: dr.y + 10 },
        cx = dr.x + 4,
        cy = dr.y - 7,
        a = (Math.atan2(m.y - cy, (m.x - cx) * 1.6) * 180) / Math.PI;
      return `<i class="sp-cone${siteCamBad(id) ? ' bad' : ''}" style="left:${cx}%;top:${cy}%;--a:${a.toFixed(0)}deg"></i><button class="sp-cam${siteSelD === id ? ' sel' : ''}${siteCamBad(id) ? ' bad' : ''}" data-scam="${id}" style="left:${cx}%;top:${cy}%" title="${id}">◉</button>`;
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
      : siteGhost
        ? `<span class="sp-trail">${siteGhostTrail()}</span><button class="sp-person ghost${siteSelD === 'ghost' ? ' sel' : ''}" data-sp="ghost" data-sghost style="left:${siteGhost.x}%;top:${siteGhost.y}%" title="No badge"></button>`
        : '';
  const other = lvl === 1 ? 4 : 1,
    otherAlarm = hot.some(s => (s.door ? siteLvlOf(s.door) : 1) === other) || (other === 4 && !!siteGhost);
  return `<div class="sp-levels toolbar"><button data-slvl="1" class="${lvl === 1 ? 'on' : ''}${otherAlarm && other === 1 ? ' alarm' : ''}">Ground floor</button>${sl4Known() ? `<button data-slvl="4" class="${lvl === 4 ? 'on' : ''}${otherAlarm && other === 4 ? ' alarm' : ''}">Sublevel 4</button>` : ''}<span class="sp-legend"><i class="lg open"></i>open <i class="lg closed"></i>closed <i class="lg locked"></i>locked <i class="lg held"></i>held <b class="lg cam">◉</b>camera <i class="lg dot"></i>staff${lvl === 4 ? ' <i class="lg ghost"></i>no badge' : ''}</span></div>
 <div class="sp-plan lvl-${lvl}"><span class="sp-north">N<br>↑</span><span class="sp-scale"><i></i>10 m</span>${lvl === 4 ? '<span class="sp-nod">Not on the current drawings</span>' : ''}${corr}${rooms}${cams}${drs}${ppl}</div>`;
}
// a room's temperature (if it has an air zone) and how many people are in it
function siteRoomInfo(n) {
  const zone = (SITE_ROOM_KIND[n] || [])[1],
    z = zone && SITE_AIR.find(a => a[0] === zone),
    c = z ? Math.round((z[1] + (z[2] - siteAirOf(z)) / 8) * 10) / 10 + ' °C' : '',
    k = sitePeople.filter(p => p.room === n && !p.path.length).length + (siteGhost && n === 'ROOM 4-11' ? 1 : 0);
  return [c, k ? '👤 ' + k : ''].filter(Boolean).join(' · ');
}
const siteGhostTrail = () =>
  siteGhost.trail
    .map(([x, y], i) => `<i style="left:${x}%;top:${y}%;opacity:${(0.5 - i * 0.045).toFixed(2)}"></i>`)
    .join('');
// ---------- Sublevel 4: someone with no badge ----------
function siteGhostSpawn(t = Date.now()) {
  const pts = SITE_GHOST_PATH.map(([n]) => {
    const d = doors.find(x => x.id === n);
    if (d) return { x: d.x, y: d.y, door: n };
    const m = siteMid(siteRoom(n));
    return { x: m.x + rnd(-4, 4), y: m.y + rnd(-3, 3) };
  });
  siteGhost = { ...pts.shift(), path: pts, trail: [], opened: [], wait: 0 };
  siteGhostNext = t + rnd(...SITE_GHOST_EVERY) * 1000;
  logAccess('SITE', 'SUBLEVEL 4 MOTION', { src: 'K17-SL4-11', flag: 'No badge read' });
  if (siteIssued()) pushAlert('SITE CONTROL', 'Movement on Sublevel 4. No badge was read.');
}
function siteGhostTick(t) {
  const g = siteGhost;
  if (!g) {
    if (stage() >= 2 && sl4Known() && siteIssued() && t > siteGhostNext) {
      if (siteGhostNext) siteGhostSpawn(t);
      else siteGhostNext = t + rnd(...SITE_GHOST_EVERY) * 1000;
    }
    return;
  }
  g.trail.unshift([g.x, g.y]);
  g.trail.length = Math.min(g.trail.length, 10);
  const p = g.path[0];
  if (!p) {
    if (siteSelD === 'ghost') siteSelD = null;
    siteGhost = null;
    return;
  }
  const dx = p.x - g.x,
    dy = p.y - g.y,
    dist = Math.hypot(dx, dy);
  if (dist > 3) {
    g.x += (dx / dist) * 3;
    g.y += (dy / dist) * 3;
    return;
  }
  Object.assign(g, { x: p.x, y: p.y });
  g.path.shift();
  if (!p.door) return;
  // no swipe, and the lock does not ask
  siteOpenUntil[p.door] = t + 3000;
  g.opened.push(`${zNow().slice(0, 8)} ${p.door}${ST().locks[p.door] ? ' (locked)' : ''}`);
  siteSwipes.unshift({ at: zNow(), who: 'none', door: p.door, ok: true, ghost: true });
  siteSwipes.length = Math.min(siteSwipes.length, 12);
  logAccess('DOOR', `${p.door} OPENED · NO CREDENTIAL`, { src: 'K17-SL4-11', flag: 'No badge' });
}
function siteGhostReport() {
  if (ST().ghostRep) return toast('ALREADY REPORTED. SECURITY HAS IT.');
  ST().ghostRep = true;
  ST().ok++;
  siteLog('Sublevel 4: movement with no badge reported', true, siteGhost?.opened.join(', ') || '');
  logAccess('SITE', 'SL4 MOVEMENT REPORTED', { src: 'SITE CONTROL', flag: 'No badge' });
  storyEvent('site:nobadge');
  toast('REPORTED TO SECURITY');
  save();
  checkRank();
}
function siteSelHtml() {
  if (siteSelD === 'ghost' && siteGhost)
    return `<div class="sp-sel ghost"><div class="label">SUBLEVEL 4 · NO BADGE</div><h3>Someone is walking</h3>${spec([
      ['Badge', 'none read'],
      ['Doors opened', siteGhost.opened.join(', ') || 'none yet'],
      ['On CAM-10 at', zAt(Date.now() + 660000).slice(0, 8) + ' (camera clock)']
    ])}<div class="toolbar"><button class="action" data-sghostrep>Report to Security</button><button data-scam="CAM-10">Watch on CAM-10</button></div></div>`;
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
        ['Takes time from', ['CAM-09', 'CAM-10'].includes(c[0]) ? 'archive clock' : 'site master'],
        ...(c[0] === 'CAM-10' && siteGhost
          ? [['In frame', 'A figure. No badge. The frame is stamped eleven minutes from now.']]
          : [])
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
// live readings: mains frequency, UPS battery, generator speed, the site meter
function sitePw(t = Date.now()) {
  const ph = siteGenPhase(t),
    s = (t - siteGen) / 1000,
    listed = SITE_FEEDS.filter(f => !ST().brk[f[0]]).reduce((a, f) => a + f[1], 0);
  return {
    freq: (ph === 'ups' ? 0 : 50 + Math.sin(t / 1300) * 0.02).toFixed(2) + ' Hz',
    bat:
      (ph === 'ups' ? 100 - s * 0.8 : ph === 'gen' ? 96.8 : ph === 'back' ? 96.8 + (s - 14) * 0.5 : 100).toFixed(1) +
      '%',
    rpm:
      Math.round(
        ph === 'gen' ? Math.min(1500, (s - 4) * 750) : ph === 'back' ? Math.max(0, 1500 - (s - 14) * 300) : 0
      ) + ' rpm',
    meter: Math.round(listed + SITE_UNLISTED[1] + Math.sin(t / 900) * 2) + ' kW',
    listed
  };
}
const siteAmps = kw => Math.round((kw * 1000) / (400 * 1.732 * 0.92)) + ' A';
function sitePowerSvg() {
  const ph = siteGenPhase(),
    grid = ph !== 'ups' && ph !== 'gen',
    gen = ph === 'gen',
    ups = ph === 'ups',
    pw = sitePw(),
    L = (c, on) => `class="${c} ${on ? 'live' : 'dead'}"`,
    T = (k, x, y, v, c = 'rd') => `<text class="${c}" data-pw="${k}" x="${x}" y="${y}">${v}</text>`,
    top = 8,
    gap = 11,
    bot = top + (SITE_FEEDS.length - 1) * gap;
  const feeds = SITE_FEEDS.map(([n, kw], i) => {
    const y = top + i * gap,
      open = !!ST().brk[n],
      vital = SITE_VITAL.includes(n),
      bar = Math.max(1, Math.round((Math.log10(kw) / Math.log10(400)) * 16));
    return `<line ${L('w', !open)} x1="80" y1="${y}" x2="86" y2="${y}"/>
 <g class="brk${open ? ' open' : ''}${vital ? ' vital' : ''}" data-sbrk="${esc(n)}"><rect x="86" y="${y - 3.2}" width="7" height="6.4" rx=".6"/><circle cx="87.5" cy="${y}" r=".5"/><line x1="87.5" y1="${y}" x2="91.8" y2="${open ? y - 2.6 : y}"/><circle cx="91.8" cy="${y}" r=".5"/><text class="q" x="86.3" y="${y - 3.8}">Q${i + 1}${vital ? ' ⚠' : ''}</text></g>
 <line ${L('w', !open)} x1="93" y1="${y}" x2="97" y2="${y}"/>
 <rect class="load${open ? ' off' : ''}" x="97" y="${y - 4.2}" width="22" height="8.4" rx=".6"/><text x="98" y="${y - 1.2}">${esc(n.replace(' (compute)', ''))}</text>
 <text class="kw" x="98" y="${y + 1.6}">${open ? 'OFF · 0 A' : kw + ' kW · ' + siteAmps(kw)}</text><rect class="lb${open ? ' off' : ''}" x="98" y="${y + 2.4}" width="${open ? 0 : bar}" height=".8"/>`;
  }).join('');
  const unl =
    stage() >= 2
      ? `<rect class="src sl4" x="44" y="${bot + 6}" width="16" height="8" rx=".6"/><text x="45" y="${bot + 9.6}">SL4 supply</text><text class="kw" x="45" y="${bot + 12.4}">own source</text><line class="w live sl4" x1="60" y1="${bot + 10}" x2="97" y2="${bot + 10}"/><rect class="load sl4" x="97" y="${bot + 5.8}" width="22" height="8.4" rx=".6"/><text x="98" y="${bot + 8.8}">Unlisted</text><text class="kw" x="98" y="${bot + 11.6}">${SITE_UNLISTED[1]} kW · ${siteAmps(SITE_UNLISTED[1])}</text>`
      : `<line class="w dead unk" x1="80" y1="${bot}" x2="80" y2="${bot + 10}"/><line class="w dead unk" x1="80" y1="${bot + 10}" x2="97" y2="${bot + 10}"/><text class="unk" x="98" y="${bot + 11}">? ${SITE_UNLISTED[1]} kW on no feeder</text>`;
  // the ATS blade points at whichever source is feeding the site
  const blade = grid ? 'M38 22 L44 11' : gen ? 'M38 22 L44 33' : 'M38 22 L44 22';
  return `<svg class="sp-power" viewBox="0 0 122 ${bot + 18}" aria-label="Power one-line diagram">
 <circle class="src" cx="7" cy="11" r="4.5"/><text x="4.4" y="12">GRID</text><text class="kw" x="2" y="18.5">11 kV</text>
 <line ${L('w', grid)} x1="11.5" y1="11" x2="17" y2="11"/><circle class="tx" cx="19.5" cy="11" r="2.6"/><circle class="tx" cx="22.6" cy="11" r="2.6"/><text class="kw" x="15.5" y="16.5">T1 11/0.4</text>
 <line ${L('w', grid)} x1="25.2" y1="11" x2="44" y2="11"/>
 <circle class="src${gen ? ' run' : ''}" cx="7" cy="33" r="4.5"/><text x="5.3" y="34.1">G</text>${gen || ph === 'back' ? '<circle class="spin" cx="7" cy="33" r="3.4"/>' : ''}
 ${T('rpm', 2, 41, pw.rpm, 'kw')}<text class="kw" x="2" y="44">diesel · fuel 82%</text>
 <line ${L('w', gen)} x1="11.5" y1="33" x2="44" y2="33"/>
 <rect class="src" x="34" y="6" width="14" height="32" rx=".6"/><text x="35.2" y="9.6">ATS</text><circle class="ct" cx="44" cy="11" r=".7"/><circle class="ct" cx="44" cy="33" r=".7"/><path class="blade" d="${blade}"/><circle class="ct" cx="38" cy="22" r=".7"/>
 <line ${L('w', !ups)} x1="48" y1="22" x2="54" y2="22"/>
 <rect class="src${ups ? ' run' : ''}" x="54" y="16" width="14" height="12" rx=".6"/><text x="55.2" y="20">UPS</text><text class="kw" x="55.2" y="23">${ups ? 'ON BATTERY' : 'ONLINE'}</text>
 <rect class="ubat" x="55.2" y="24.6" width="11.6" height="2"/><rect class="ubatl" data-pwbar x="55.4" y="24.8" width="${(parseFloat(pw.bat) / 100) * 11.2}" height="1.6"/>${T('bat', 55.2, 31, pw.bat, 'kw')}
 <line ${L('w', true)} x1="68" y1="22" x2="80" y2="22"/>
 <rect class="meter" x="69" y="13.5" width="10" height="6" rx=".6"/><text class="kw" x="69.6" y="15.9">METER</text>${T('meter', 69.6, 18.6, pw.meter, 'kw')}
 <line ${L('bus', true)} x1="80" y1="${top - 3}" x2="80" y2="${bot + 3}"/><text class="kw" x="64" y="${top - 2.5}">LV BUS 400 V</text>${T('freq', 64, top, pw.freq, 'kw')}
 ${feeds}
 ${unl}
 <g class="lgd" transform="translate(2 ${bot + 15})"><line class="w live" x1="0" y1="0" x2="5" y2="0"/><text x="6" y=".8">live</text><line class="w dead" x1="14" y1="0" x2="19" y2="0"/><text x="20" y=".8">dead</text><text x="30" y=".8">Q ⚠ vital: never open</text></g>
 </svg>`;
}
function sitePowerHtml() {
  const ph = siteGenPhase(),
    src = { ups: 'Mains off: the UPS carries the site', gen: 'On generator', back: 'Mains restored' }[ph] || 'On mains',
    pw = sitePw(),
    meter = pw.listed + SITE_UNLISTED[1],
    due = ST().gen !== siteToday();
  const air = SITE_AIR.filter(z => z[0] !== 'Sublevel 4' || sl4Known()).map(z => {
    const f = siteAirOf(z),
      c = Math.round((z[1] + (z[2] - f) / 8) * 10) / 10;
    return `<tr><th>${esc(z[0])}</th><td class="${c > 24 ? 'bad' : ''}">${c} °C</td><td><span class="sp-fan" style="--s:${(4 - f / 30).toFixed(2)}s">✣</span> ${f}%</td><td><button data-sair="${esc(z[0])}" data-d="-10">−</button> <button data-sair="${esc(z[0])}" data-d="10">+</button></td></tr>`;
  });
  return `<div class="st-pane"><h3>Power <small class="muted">${src}</small></h3>${sitePowerSvg()}
 <p class="muted small">Tap a breaker (Q) to open or close it. Feeders ${pw.listed} kW · site meter ${meter} kW${stage() < 2 ? ` · <b>${meter - pw.listed} kW not on any feeder</b>` : ''}</p>
 <div class="toolbar"><button data-sgen ${ph ? 'disabled' : ''}>${ph ? 'Test running…' : 'Run generator test'}</button><span class="${due ? 'bad' : 'muted'}">${due ? 'Test due today' : 'Tested today'}</span></div>
 ${ph ? `<ol class="sp-steps"><li class="${ph === 'ups' ? 'now' : 'done'}">Mains opened: UPS carries the load</li><li class="${ph === 'gen' ? 'now' : ph === 'back' ? 'done' : ''}">Generator starts, ATS transfers</li><li class="${ph === 'back' ? 'now' : ''}">Mains back, generator cools down</li></ol>` : ''}
 <h3>Air</h3><table class="st-table"><tr><th>Zone</th><th>Temp</th><th>Airflow</th><th></th></tr>${air.join('')}</table>${sl4Known() ? '<p class="muted small">Sublevel 4 heat load: 38 kW, the same as a full compute rack. The drawings show an empty void.</p>' : ''}</div>`;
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
    siteLvl,
    !!siteGhost,
    ST().ghostRep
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
  const gh = w.querySelector('[data-sghost]'),
    tr = w.querySelector('.sp-trail');
  if (gh && siteGhost) {
    gh.style.left = siteGhost.x + '%';
    gh.style.top = siteGhost.y + '%';
    if (tr) tr.innerHTML = siteGhostTrail();
  }
  for (const el of w.querySelectorAll('[data-rm]')) el.textContent = siteRoomInfo(el.dataset.rm);
  const pw = sitePw();
  for (const el of w.querySelectorAll('[data-pw]')) el.textContent = pw[el.dataset.pw];
  const bar = w.querySelector('[data-pwbar]');
  if (bar) bar.setAttribute('width', (parseFloat(pw.bat) / 100) * 11.2);
}

document.addEventListener('click', e => {
  const b = e.target.closest(
    '[data-sghostrep],[data-sghost],[data-stab],[data-sdesk],[data-sact],[data-slock],[data-sair],[data-sgen],[data-sresync],[data-sskew],[data-sdisc],[data-sdoor],[data-scam],[data-slvl],[data-sbrk]'
  );
  if (!b || !b.closest('.site')) return;
  const d = b.dataset;
  if ('sghostrep' in d) siteGhostReport();
  else if ('sghost' in d) siteSelD = siteSelD === 'ghost' ? null : 'ghost';
  else if (d.stab) siteTab = d.stab;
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
