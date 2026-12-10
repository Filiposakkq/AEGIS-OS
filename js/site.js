// Site Control (app: site), tier 2 of the facility controls: the K-17 site station. A live plan of the site:
// staff walk between rooms and badge through doors, doors open, close and lock, alarms flash where they
// happen. Tap a door to lock or release it, a camera to check its clock. The power page is a one-line
// diagram with breakers you can open; the generator test runs along its lines. Some of it answers back.
// Issued at case rank SENIOR ANALYST with Air Watch qualified, after qualifying (js/quals.js). Data: js/data/site.js.

Object.assign(
  progress,
  { site: { on: false, ok: 0, bad: 0, log: [], locks: {}, air: {}, brk: {}, gen: '', skew: false } },
  { ...progress }
);
progress.site.brk ||= {};
let siteAlarms = [],
  siteSeq = progress.site.seq || 0, // kept in the save so a reload does not reuse alarm numbers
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
  siteIntr = null, // someone in through the loading dock with a cloned badge
  siteClipI = 0, // the footage frame you are looking at
  siteGhostNext = 0,
  siteBadges = [], // the front desk: temporary badges and visitor passes waiting for you
  siteBadgeNext = 0,
  siteDrill = null, // a guided drill running: {id, i (step), t (what it grades), end, keep...}
  siteReport = null, // the end-of-shift report, shown after a hand-back
  siteSig = '';
const ST = () => progress.site;
const siteMode = () => qualMode('site');
const siteIssued = () => siteMode() === 'live' && !siteDrill; // nothing in a drill counts
const siteScore = (ok, what) => siteDrill || qualScore('site', ok, what);
const siteFeat = k => siteIssued() && ((ST().feats ||= {})[k] = true);
const siteToday = () => new Date().toISOString().slice(0, 10);
const siteOpen = () => siteAlarms.filter(a => !a.res);
const siteAirOf = ([n, , f]) => ST().air[n] ?? f;
const siteWho = id => (id === 'intr' ? 'Unknown badge' : holder(id));
// where an alarm is on the plan: a door, a room, or nowhere (power)
function siteSpot(a) {
  const d =
    /^(D-\d\d)/.exec(a.place)?.[1] || (a.kind === 'camfail' && SITE_CAMS.find(c => a.place.startsWith(c[0]))?.[2]);
  if (d) return { door: d };
  if (a.kind === 'intruder') return { room: 'INTAKE BAY' };
  if (a.kind === 'hot') return { room: a.place.startsWith('Hall C') ? 'HALL C' : 'WATCHFLOOR' };
  return null;
}

// ---------- alarms ----------
function siteSpawn(kind, place = pick(SITE_PLACES[kind])) {
  const [sys, title, text, right] = SITE_ALARMS[kind];
  const a = {
    id: 'AL-' + (2200 + (progress.site.seq = ++siteSeq) - 1),
    kind,
    sys,
    title,
    text: text(place),
    right,
    place,
    born: Date.now()
  };
  if (kind === 'held' || kind === 'tailgate') a.clip = siteClipMake(a);
  siteAlarms.unshift(a);
  siteAlarms.length = Math.min(siteAlarms.length, 30);
  if (kind === 'intruder') siteIntrSpawn(a);
  if (kind === 'sl4') siteOpenUntil['D-10'] = Date.now() + 6000;
  pushAlert('SITE CONTROL', `${a.id}: ${a.title}. ${a.text}`);
  return a;
}
function sitePickKind() {
  const mix = Object.entries(SITE_ALARMS).filter(
    ([k]) =>
      (k !== 'sl4' || (sl4Known() && siteIssued())) &&
      (k !== 'intruder' || (siteIssued() && !siteIntr && !siteGhost)) &&
      (k !== 'derate' || (siteIssued() && !mainsOff && !siteGen && !siteDerate()))
  );
  let n = Math.random() * mix.reduce((s, [, v]) => s + v[4], 0);
  for (const [k, v] of mix) if ((n -= v[4]) < 0) return k;
  return 'held';
}
// k: what kind of call, for the shift tally and the end-of-shift report
function siteLog(what, ok, note = '', k = '') {
  if (k && siteIssued()) (ST().w ||= { at: Date.now(), calls: [] }).calls.push({ k, ok });
  ST().log.unshift({ at: zNow(), what, ok, note });
  ST().log.length = Math.min(ST().log.length, 40);
}
function siteInfraction(what) {
  deskStrike('site');
  progress.infractions.unshift({ at: zNow(), what });
  logAccess('INFRACTION', 'Site Control', { src: 'SECURITY OFFICE', flag: what });
  storyEvent('infraction:' + progress.infractions.length);
}
// a wrong move with consequences on the live station; in training it is just a wrong call
function siteFault(what, ev) {
  if (!siteIssued()) return siteScore(false, what + '.');
  ST().bad++;
  siteLog(what, false, '', ev.slice(5));
  siteInfraction(what);
  storyEvent(ev);
}
// ---------- footage before a door alarm: the frame where it happened, and the reader's log at that minute ----------
function siteClipMake(a) {
  const door = a.place.slice(0, 4),
    cam = SITE_CAMS.find(c => c[2] === door),
    who = SITE_STAFF.map(x => x[0])
      .filter(id => !(id === 'petrov' && typeof petrovGone === 'function' && petrovGone()))
      .sort(() => Math.random() - 0.5)
      .slice(0, 3),
    k = 1 + Math.floor(Math.random() * (SITE_CLIP.frames - 2)),
    frames = Array.from({ length: SITE_CLIP.frames }, (_, i) => ({
      at: a.born - (SITE_CLIP.frames - 1 - i) * SITE_CLIP.step * 1000 - 4000,
      n: i === k ? (a.kind === 'tailgate' ? 2 : 1) : i === k - 1 || i === k + 1 ? 0 : 1,
      prop: i >= k && a.kind === 'held'
    }));
  // one swipe per frame with somebody in it; the culprit's is the one at the frame where it happened
  let o = 0;
  const swipes = frames
    .filter(f => f.n)
    .map((f, i) => [f.at - 2000, frames.indexOf(f) === k ? who[0] : who[1 + (o++ % 2)]]);
  return { cam: cam?.[0] || 'CAM-01', door, k, who: who[0], cands: who.slice().sort(), frames, swipes };
}
function siteFrameSvg(a, i) {
  const f = a.clip.frames[i],
    fig = x =>
      `<g class="fig"><circle cx="${x}" cy="22" r="4.5"/><path d="M${x - 6} 52 v-16 q0-8 6-8 q6 0 6 8 v16 z"/></g>`;
  return `<svg class="sp-frame" viewBox="0 0 120 68" role="img" aria-label="Camera frame ${i + 1}"><rect class="bg" width="120" height="68"/><rect class="frame" x="40" y="8" width="34" height="50"/><path class="leaf" d="${f.prop || f.n ? 'M42 10 L58 14 L58 54 L42 56 Z' : 'M42 10 H72 V56 H42 Z'}"/>${f.prop ? '<rect class="crate" x="40" y="48" width="9" height="8"/>' : ''}${f.n >= 1 ? fig(f.n === 2 ? 62 : 66) : ''}${f.n === 2 ? fig(76) : ''}<text x="4" y="8">${a.clip.cam} ${zAt(f.at).slice(0, 8)}</text><text x="4" y="64">${i + 1}/${a.clip.frames.length}</text></svg>`;
}
function siteClipHtml(a) {
  const c = a.clip,
    i = Math.max(0, Math.min(c.frames.length - 1, siteClipI));
  return `<div class="sp-sel clip"><div class="label">${c.cam} · FOOTAGE BEFORE ${a.id}</div><h3>${esc(a.title)} · ${esc(a.place)}</h3>${siteFrameSvg(a, i)}
 <div class="toolbar sp-scrub"><button data-sclip="-1"${i ? '' : ' disabled'}>◀ Earlier</button><span>${zAt(c.frames[i].at).slice(0, 8)}</span><button data-sclip="1"${i < c.frames.length - 1 ? '' : ' disabled'}>Later ▶</button></div>
 <p class="muted small">Find the frame where it happened, then match its time to the ${c.door} reader:</p>
 <ul class="sp-swipes">${c.swipes.map(([t, w]) => `<li><small>${zAt(t).slice(0, 8)}</small> ${esc(siteWho(w))}</li>`).join('')}</ul>
 ${
   a.named
     ? `<p class="rd-res ${a.named.ok ? 'ok' : 'bad'}">${a.named.ok ? '✓' : '✗'} You named ${esc(siteWho(a.named.who))}.${a.named.ok ? ' The clip went with the report.' : ` It was ${esc(siteWho(c.who))}: their swipe is the one at the frame where it happened.`}</p>`
     : `<label class="rd-cls">Who was it? <select data-swho><option value="">Pick a name…</option>${c.cands.map(w => `<option value="${w}">${esc(siteWho(w))}</option>`).join('')}</select></label><div class="toolbar"><button class="action" data-sname="${a.id}">Name them in the report</button><button data-sfoot="">Close</button></div>`
 }</div>`;
}
function siteName(a, who) {
  if (!who) return toast('PICK A NAME FIRST');
  const ok = who === a.clip.who;
  a.named = { who, ok };
  logAccess('SITE', `${a.id} FOOTAGE: ${siteWho(who).toUpperCase()}`, {
    src: 'SITE CONTROL',
    ...(ok ? {} : { flag: 'Wrong person named' })
  });
  if (siteIssued()) {
    ST()[ok ? 'ok' : 'bad']++;
    siteLog(`${a.id} footage: named ${siteWho(who)}`, ok, a.clip.cam, 'name');
    checkRank();
  }
  toast(ok ? 'NAMED · THE CLIP GOES WITH THE REPORT' : 'WRONG PERSON NAMED');
  save();
}
function siteResolve(a, act) {
  // the intruder: your call sends Security; it is graded when they get there
  if (a.kind === 'intruder' && act === 'report' && !a.guards) {
    a.guards = Date.now() + SITE_INTRUDER.guards;
    logAccess('SITE', `${a.id} SECURITY DISPATCHED`, { src: 'SITE CONTROL' });
    toast('SECURITY ON THE WAY · LOCK THE DOORS AHEAD OF THEM');
    save();
    return siteDraw(true);
  }
  const ok = act === a.right;
  a.res = { act, ok };
  logAccess('SITE', `${a.id} ${act.toUpperCase()}`, { src: 'SITE CONTROL', ...(ok ? {} : { flag: 'Wrong call' }) });
  if (a.kind === 'hot' && act === 'airflow') ST().air['Hall C'] = Math.min(100, siteAirOf(SITE_AIR[0]) + 10);
  // locking 4-11 against its own account: it opens again when it is time
  if (a.kind === 'sl4' && act === 'secure') siteLock('D-10', true);
  if (siteIssued()) {
    ST()[ok ? 'ok' : 'bad']++;
    siteLog(`${a.id} ${a.title}: ${act}`, ok, a.place, a.kind);
    toast(ok ? `${a.id}: ${act.toUpperCase()} · CORRECT` : `${a.id}: WRONG CALL`);
    checkRank();
  } else {
    toast(ok ? `${a.id}: CORRECT` : `${a.id}: WRONG · RIGHT WAS ${a.right.toUpperCase()}`);
    const A = x => SITE_ACTS.find(y => y[0] === x) || [x, x, ''];
    siteScore(ok, `${a.title} (${a.place}): ${A(act)[1]}.${ok ? '' : ` Right: ${A(a.right)[1]}. ${A(a.right)[2]}`}`);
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
  logAccess('SITE', what, { src: 'K17-SL4-11', flag: 'Not from this station' });
  pushAlert('SITE CONTROL', what + ' (account op-47-8).');
  storyEvent('site:override');
}
function siteGenPhase(t = Date.now()) {
  if (siteDerate()) return 'gen'; // both incomers lost: G1 alone
  const s = t - siteGen;
  return !siteGen || s > SITE_GEN_MS ? '' : s < 4000 ? 'ups' : s < 14000 ? 'gen' : 'back';
}
function siteGenEnd() {
  siteGen = 0;
  // the daily test counts once a day
  if (siteIssued() && ST().gen !== siteToday()) ST().ok++;
  ST().gen = siteToday();
  siteLog('Generator test', true, '41 kW did not drop', 'gen');
  logAccess('SITE', 'GENERATOR TEST', { src: 'SITE CONTROL' });
  if (siteIssued()) storyEvent('site:gentest');
  save();
  checkRank();
}

let siteEvacT = 0;
function siteTick(t = Date.now()) {
  if (!ST().on || !qualRuns('site') || isLocked()) return;
  // an evacuation (Site Command) holds the station: alarms wait, nothing new arrives, the badge desk is shut
  const evac = CM().evac;
  if (evac) for (const a of siteOpen()) a.born += t - (siteEvacT || t);
  siteEvacT = evac ? t : 0;
  for (const a of siteOpen())
    if (t - a.born > SITE_MISS_MS) {
      a.res = { act: 'missed', ok: false };
      if (!siteIssued()) siteScore(false, `${a.title} (${a.place}): left unanswered for four minutes.`);
      else {
        ST().bad++;
        siteLog(`${a.id} ${a.title}: missed`, false, a.place, a.kind);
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
  if (!evac && t > siteNext && siteOpen().length < 4) {
    if (siteNext) siteSpawn(sitePickKind());
    siteNext = t + (siteMode() === 'sim' ? rnd(10, 16) : rnd(35, 70)) * 1000;
  }
  if (!evac && siteIssued() && !siteDrill && t > siteBadgeNext && siteBadges.filter(b => !b.res).length < 2) {
    if (siteBadgeNext) siteBadgeMake();
    siteBadgeNext = t + rnd(60, 120) * 1000;
  }
  siteDerateTick(t);
  sitePeopleTick(t);
  siteGhostTick(t);
  siteIntrTick(t);
  siteDraw();
}

// ---------- drawing: the plan ----------
const siteAgo = a => Math.max(0, Math.round((Date.now() - a.born) / 60000)) + ' min';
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
        : `<span class="${s.ok ? '' : 'bad'}">${s.at} ${s.door} ${esc(siteWho(s.who))} ${s.ok ? '✓' : '✗'}</span>`
    )
    .join('');
// a close-up of the selected door: the reader and its light, the bolt, the leaf and the exit button
function siteDoorCloseup(id) {
  const st = siteDoorState(id),
    rd = siteReader[id],
    led = rd && rd.t > Date.now() ? (rd.ok ? 'ok' : 'den') : st === 'denied' ? 'den' : '',
    open = st === 'open' || st === 'held',
    lock = st === 'locked',
    last = siteSwipes.find(s => s.door === id);
  return `<svg class="dc" viewBox="0 0 120 68" role="img" aria-label="Door ${id} close-up">
 <rect class="frame" x="34" y="6" width="34" height="54"/>
 <path class="leaf${open ? ' open' : ''}" d="${open ? 'M36 8 L52 12 L52 56 L36 58 Z' : 'M36 8 H66 V58 H36 Z'}"/>
 ${open ? '' : '<circle class="hdl" cx="62" cy="34" r="1.4"/>'}
 <rect class="bolt${lock ? ' on' : ''}" x="${lock ? 64 : 60}" y="31" width="${lock ? 8 : 4}" height="5"/>
 <rect class="rdr" x="76" y="22" width="12" height="18" rx="1.5"/><circle class="led ${led}" cx="82" cy="27" r="2"/><path class="nfc" d="M79 33 h6 M79 35.5 h6"/>
 <rect class="rex" x="16" y="28" width="9" height="9" rx="1"/><text x="20.5" y="34.6">EXIT</text>
 <text class="lb" x="76" y="47">Reader</text><text class="lb dim" x="76" y="52">${last ? `${last.at.slice(0, 5)} ${last.ghost ? 'no badge' : last.ok ? 'granted' : 'refused'}` : 'no swipes yet'}</text>
 <text class="lb" x="36" y="64">${lock ? 'Bolt thrown: locked' : open ? (st === 'held' ? 'Held open' : 'Open') : 'Closed, bolt withdrawn'}</text>
 <text class="lb" x="6" y="47">Exit button</text><text class="lb dim" x="6" y="52">${SITE_EXITS.includes(id) ? 'escape route' : 'leaving is free'}</text>
 </svg>`;
}
function siteSelHtml() {
  const ca = siteSelD?.startsWith('clip:') && siteAlarms.find(a => a.id === siteSelD.slice(5));
  if (ca) return siteClipHtml(ca);
  if (siteSelD === 'intr' && siteIntr)
    return `<div class="sp-sel ghost"><div class="label">GROUND FLOOR · UNKNOWN BADGE</div><h3>Someone who should not be here</h3>${spec(
      [
        ['In', siteIntr.room || 'the corridor'],
        ['Badge', 'a clone: it opens unlocked doors'],
        ['Refused at', siteIntr.refused.join(', ') || 'nothing yet']
      ]
    )}<p class="muted small">Lock the doors ahead of them (never an escape route) and call Security from the alarm.</p></div>`;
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
    return `<div class="sp-sel"><div class="label">DOOR ${d.id} · ${siteDoorState(d.id).toUpperCase()}</div><h3>${esc(doorName(d))}</h3>${siteDoorCloseup(d.id)}${SITE_EXITS.includes(d.id) ? '<p class="st-tag small">Escape route: never lock it.</p>' : ''}<div class="toolbar"><button class="action" data-slock="${d.id}">${l ? 'Release the lock' : 'Lock the door'}</button><button data-myswipe="${d.id}" title="Try your own badge on this reader">Badge in with your card</button></div>${sw.length ? `<p class="muted small">${sw.map(s => `${s.at} ${esc(siteWho(s.who))} ${s.ok ? 'through' : 'REFUSED'}`).join('<br>')}</p>` : ''}</div>`;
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
            `<div class="st-alarm"><div class="label">${a.id} · ${esc(a.sys.toUpperCase())} · ${siteAgo(a)} ago</div><b>${esc(a.title)}</b><p>${esc(a.text)}</p>${a.clip ? `<div class="toolbar"><button data-sfoot="${a.id}">🎞 Footage${a.named ? (a.named.ok ? ' ✓' : ' ✗') : ''}</button></div>` : ''}${a.guards ? `<p class="rd-res chase">Security is on the way. Lock the doors ahead of them, never an escape route.</p>` : a.kind === 'derate' ? '<div class="toolbar"><button class="action" data-stab="power">Open the Power page</button></div>' : `<div class="st-acts">${SITE_ACTS.map(([k, n, why]) => `<button data-sact="${k}" data-sal="${a.id}" title="${esc(why)}">${n}</button>`).join('')}</div>`}</div>`
        )
        .join('')
    : '<p class="muted small">No alarms. The site is quiet.</p>';
}
function sitePlanTab() {
  const done = siteAlarms.filter(a => a.res).slice(0, 5);
  return `<div class="sp-split"><div class="sp-left">${sitePlan()}<div class="sp-ticker">${siteTicker()}</div></div>
 <aside class="st-pane">${incSiteHtml()}${siteSelHtml()}<h3>Alarms</h3>${siteAlarmCards()}
 ${done.length ? `<h3>Dealt with</h3><div class="st-done">${done.map(a => `<div class="${a.res.ok ? 'ok' : 'bad'}">${a.id} ${esc(a.title)} · ${esc(a.res.act)} ${a.res.ok ? '✓' : '✗ (right: ' + a.right + ')'}</div>`).join('')}</div>` : ''}
 <h3>Notices</h3><ul class="st-notes"><li><b>Escape routes:</b> ${SITE_EXITS.join(', ')} stay unlocked at all times.</li><li><b>Fire-door test:</b> D-06 releases on a schedule. Log it; nothing to do.</li><li><b>Mains dips</b> are carried by the UPS. Log them.</li><li><b>Generator:</b> test once a day from Power & air.</li></ul></aside></div>`;
}
// ---------- the badge desk: check each request against the roster and today's bookings ----------
function siteBadgeMake() {
  const ok = Math.random() < 0.55,
    b = { id: 'BR-' + (301 + siteBadges.length), ok, err: '' };
  if (Math.random() < 0.45) {
    const [who, rooms] = pick(SITE_STAFF);
    Object.assign(b, {
      kind: 'Temporary badge',
      name: holder(who),
      why: 'Left their own badge at home',
      room: pick(SITE_BADGE_ROOMS.filter(r => rooms.includes(r) === ok)),
      host: '—',
      hours: 'today',
      err: ok ? '' : `${holder(who)} is not cleared for that room`
    });
  } else {
    const [name, host, room, hours] = pick(SITE_VISITORS),
      f = ok ? '' : pick(['name', 'host', 'room', 'hours']);
    Object.assign(b, {
      kind: 'Visitor pass',
      name: f === 'name' ? pick(SITE_BADGE_FAKES) : name,
      why: 'Here to see their host',
      host: holder(f === 'host' ? pick(SITE_STAFF.filter(x => x[0] !== host))[0] : host),
      room: f === 'room' ? pick(SITE_BADGE_ROOMS.filter(r => r !== room)) : room,
      hours: f === 'hours' ? pick(SITE_VISITORS.filter(v => v[3] !== hours))[3] : hours,
      err: {
        name: 'Nobody of that name is booked',
        host: 'The booking names a different host',
        room: 'The booking is for a different room',
        hours: 'The booking is for different hours'
      }[f]
    });
  }
  siteBadges.unshift(b);
  toast('BADGE DESK: SOMEONE IS WAITING');
  return b;
}
function siteBadgeDecide(b, yes) {
  const ok = yes === b.ok,
    why = b.err || 'Every line matched the list';
  b.res = { yes, ok };
  toast(ok ? `${b.id}: CORRECT` : `${b.id}: WRONG · ${why.toUpperCase()}`);
  if (!siteIssued()) return;
  ST()[ok ? 'ok' : 'bad']++;
  siteLog(`${b.id} ${b.kind}, ${b.name}: ${yes ? 'issued' : 'refused'}`, ok, ok ? '' : why, 'badge');
  logAccess('SITE', `${b.id} ${yes ? 'BADGE ISSUED' : 'BADGE REFUSED'}`, {
    src: 'FRONT DESK',
    ...(ok ? {} : { flag: 'Wrong call' })
  });
  if (yes && !b.ok) siteInfraction(`Issued a badge against the list (${b.id})`);
  save();
  checkRank();
}
function siteBadgeHtml() {
  const open = siteBadges.filter(b => !b.res),
    done = siteBadges.filter(b => b.res).slice(0, 5);
  return `<div class="st-pane"><h3>Front desk</h3>${
    CM().evac
      ? '<p class="muted">Badge desk held: the site is evacuating. Nobody is badged in until All clear.</p>'
      : open.length
        ? open
            .map(
              b =>
                `<div class="st-alarm"><div class="label">${b.id} · ${b.kind.toUpperCase()}</div><b>${esc(b.name)}</b><p>${esc(b.why)}.</p>${spec(
                  [
                    ['Room', b.room],
                    ['Host', b.host],
                    ['Hours', b.hours]
                  ]
                )}<div class="st-acts"><button data-sbadge="${b.id}" data-yes="1">Issue the badge</button><button data-sbadge="${b.id}" data-yes="">Refuse</button></div></div>`
            )
            .join('')
        : '<p class="muted small">Nobody waiting.</p>'
  }${done.length ? `<h3>Dealt with</h3><div class="st-done">${done.map(b => `<div class="${b.res.ok ? 'ok' : 'bad'}">${b.id} ${esc(b.name)} · ${b.res.yes ? 'issued' : 'refused'} ${b.res.ok ? '✓' : '✗ ' + esc(b.err || 'it matched')}</div>`).join('')}</div>` : ''}
 <p class="muted small">Issue a badge only when every line matches. A temporary badge opens only the rooms its holder is cleared for; a visitor needs a booking with the same name, host, room and hours.</p>
 <h3>Staff roster</h3><table class="st-table"><tr><th>Name</th><th>Cleared for</th></tr>${SITE_STAFF.map(([p, r]) => `<tr><th>${esc(holder(p))}</th><td>${r.filter(x => x !== 'LOBBY').join(', ')}</td></tr>`).join('')}</table>
 <h3>Visitors booked today</h3><table class="st-table"><tr><th>Name</th><th>Host</th><th>Room</th><th>Hours</th></tr>${SITE_VISITORS.map(([n, h, r, t]) => `<tr><th>${esc(n)}</th><td>${esc(holder(h))}</td><td>${r}</td><td>${t}</td></tr>`).join('')}</table></div>`;
}
// ---------- the end-of-shift report: how it went, and what to read again ----------
function siteFeats(w) {
  const c = w.calls.filter(x => x.k !== 'gen' && x.k !== 'skew'),
    b = c.filter(x => x.k === 'badge');
  if (c.length >= 8 && c.filter(x => x.ok).length / c.length >= 0.9) siteFeat('clean');
  if (b.length >= 5 && b.every(x => x.ok)) siteFeat('desk');
}
function siteReportHtml(w) {
  const c = w.calls,
    ok = c.filter(x => x.ok).length,
    pct = c.length ? ok / c.length : 1,
    g = !c.length ? '–' : pct >= 0.9 ? 'A' : pct >= 0.75 ? 'B' : pct >= 0.6 ? 'C' : pct >= 0.4 ? 'D' : 'F',
    mins = Math.max(1, Math.round((Date.now() - w.at) / 60000)),
    A = x => SITE_ACTS.find(y => y[0] === x),
    tips = [...new Set(c.filter(x => !x.ok).map(x => x.k))].map(
      k => SITE_TIPS[k] || [SITE_ALARMS[k][1], `${A(SITE_ALARMS[k][3])[1]}. ${A(SITE_ALARMS[k][3])[2]}`]
    );
  return `<div class="rd-report"><div class="label">END OF SHIFT · K-17 / SITE CONTROL · ${zNow()}</div>
 <div class="rd-grade g-${g === '–' ? 'n' : g}">${g}</div>
 <p class="rd-kade">“${esc(SITE_SAY[g])}” <small>— E. Varga, Systems Director</small></p>
 <div class="rd-nums"><span><b>${mins}</b> min on station</span><span><b>${c.length}</b> calls</span><span class="ok"><b>${ok}</b> right</span><span class="bad"><b>${c.length - ok}</b> wrong or missed</span><span><b>${c.filter(x => x.k === 'badge').length}</b> at the badge desk</span></div>
 ${tips.length ? `<h3>Read these again</h3><ul>${tips.map(([n, why]) => `<li><b>${esc(n)}</b> ${esc(why)}</li>`).join('')}</ul>` : ''}
 <div class="toolbar"><button class="action" data-srep>Close the report</button><button data-sdesk>Take the station again</button></div></div>`;
}
// ---------- guided drills (SITE_DRILLS): one skill at a time, nothing counts ----------
function siteDrillsHtml() {
  const done = ST().drills || [];
  return `<div class="pad rd-drills"><p class="muted small">Practice one skill at a time on a quiet board. A coach tells you each step and points at what to press. Nothing in a drill counts: no score, no simulator streak, no infractions.</p>${SITE_DRILLS.map(
    (x, i) =>
      `<div class="rd-drill${done.includes(x.id) ? ' done' : ''}"><span class="n">${done.includes(x.id) ? '✓' : i + 1}</span><div><b>${esc(x.name)}</b><small>${esc(x.skill)}</small></div><button class="action" data-sdrill="${x.id}">${done.includes(x.id) ? 'Again' : 'Start'}</button></div>`
  ).join('')}</div>`;
}
function siteCoachHtml() {
  const d = siteDrill;
  if (!d) return '';
  const x = SITE_DRILLS.find(y => y.id === d.id),
    bad = siteDrillBad(x, d);
  return `<div class="rd-coach${bad ? ' bad' : d.end ? ' ok' : ''}"><div class="label">DRILL · ${esc(x.name.toUpperCase())} · ${d.end ? 'DONE' : `STEP ${d.i + 1} OF ${x.steps.length}`}</div><p>${esc(bad ? `Not quite. ${x.why}` : d.end ? 'Done. That is the whole of it.' : x.steps[d.i][0])}</p><div class="toolbar">${bad ? `<button class="action" data-sdrill="${d.id}">Try again</button>` : ''}<button${d.end ? ' class="action"' : ''} data-sdrill-end>${d.end ? 'Back to drills' : 'End drill'}</button></div></div>`;
}
function siteDrillGo(id) {
  if (siteDrill) siteDrillEnd(true);
  siteDrill = { id, i: 0, keep: siteAlarms, keepB: siteBadges, brk: ST().brk, on: ST().on };
  siteAlarms = [];
  siteBadges = [];
  ST().brk = {};
  ST().on = true;
  siteNext = Infinity; // nothing else arrives during a drill
  siteSelD = siteReport = null;
  siteTab = 'plan';
  siteLvl = 1;
  if (!sitePeople.length) sitePeopleInit();
  SITE_DRILLS.find(x => x.id === id).setup(siteDrill);
  siteDraw(true);
}
function siteDrillEnd(quiet) {
  const d = siteDrill;
  if (!d) return;
  siteDrill = null;
  Object.assign(ST(), { brk: d.brk, on: d.on });
  siteAlarms = d.keep;
  siteBadges = d.keepB;
  siteNext = Date.now() + 5000;
  siteSelD = null;
  if (!quiet) ((siteTab = 'drill'), siteDraw(true));
}
const siteDrillBad = (x, d) => (x.bad ? x.bad(d) : d.t.res && !d.t.res.ok);
// each moment: move to the next step once this one is done, and point at what to press
function siteDrillTick() {
  const d = siteDrill,
    w = windows.get('site');
  if (!d || !w) return;
  const x = SITE_DRILLS.find(y => y.id === d.id),
    st = !d.end && x.steps[d.i];
  if (st && !siteDrillBad(x, d) && st[1](d)) {
    if (++d.i >= x.steps.length) {
      d.end = true;
      ST().drills = [...new Set([...(ST().drills || []), d.id])];
      toast('DRILL DONE');
      save();
    }
    return siteDraw(true);
  }
  w.querySelectorAll('.rd-hl').forEach(e => e.classList.remove('rd-hl'));
  if (st) w.querySelector(st[2](d))?.classList.add('rd-hl');
}
setInterval(siteDrillTick, 400);
function siteTimeHtml() {
  return `<div class="st-pane"><h3>Time service</h3><table class="st-table">
 <tr><th>Site master</th><td>SR-11 optical clock</td><td>±0.000 s</td></tr>
 <tr><th>GPS reference</th><td>roof antenna</td><td>+0.000 004 s</td></tr>
 <tr><th>Archive clock</th><td>${stage() >= 1 ? 'LC-11 (k17-sl4-11)' : 'source not listed'}</td><td class="bad">+660.000 s</td></tr></table>
 <p class="muted small">Takes its time from the archive clock: record stamps, Air Watch's radar clock${sl4Known() ? ', CAM-09 and CAM-10' : ''}.</p>
 <div class="toolbar"><button data-sdisc>Discipline the archive clock from the site master</button></div><p class="muted small">${SITE_TIERS_NOTE}</p>
 <h3>Station log</h3><div class="rd-log">${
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
    return `<div class="pad rd-closed">${header('K-17 / SITE CONTROL', 'Site Control')}${qualClosed('site')}</div>`;
  if (m === 'gate') return qualGate('site');
  const tabs = [
    ['plan', `Plan${siteOpen().length ? ' (' + siteOpen().length + ')' : ''}`],
    ['power', 'Power & air'],
    ['time', 'Time & log']
  ];
  const nb = siteBadges.filter(b => !b.res).length;
  if (m === 'live' || siteDrill) tabs.splice(2, 0, ['badge', `Badges${nb ? ` (${nb})` : ''}`]);
  if (m !== 'ride') tabs.push(['drill', 'Drills']);
  const s = ST();
  return `<div class="radar site">${qualBanner('site')}${incStrip()}<div class="rd-top"><div><small>K-17 / SITE CONTROL</small><b>${siteDrill ? 'DRILL' : m === 'sim' ? 'SIMULATOR' : s.on ? 'ON STATION' : 'OFF STATION'}</b></div>${m === 'live' && !siteDrill ? `<span class="rd-score">${s.ok} right · ${s.bad} wrong</span><button data-sdesk>${s.on ? 'Hand back the station' : 'Take the station'}</button>` : ''}</div>
 <div class="toolbar apptabs">${tabs.map(([k, n]) => `<button data-stab="${k}" class="${siteTab === k ? 'on' : ''}">${n}</button>`).join('')}</div>
 ${siteCoachHtml()}${siteReport ? siteReportHtml(siteReport) : { power: sitePowerHtml, time: siteTimeHtml, badge: siteBadgeHtml, drill: siteDrillsHtml }[siteTab]?.() || sitePlanTab()}</div>`;
}
// redraw when something visible changed; people and doors move in place so their animation runs
function siteDraw(force) {
  const w = windows.get('site');
  const sig = [
    siteMode(),
    CM().evac,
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
    ST().ghostRep,
    !!siteIntr,
    siteAlarms.find(a => a.guards && !a.res)?.id,
    siteBadges.length + ':' + siteBadges.filter(b => !b.res).length,
    siteDrill &&
      siteDrill.i + (siteDrill.end ? 'e' : '') + (siteDrill.t?.res ? 'r' : '') + (siteDrill.t?.named ? 'n' : '')
  ].join('|');
  if (force || sig !== siteSig) {
    siteSig = sig;
    if (w) refreshApp('site');
    return;
  }
  if (!w) return;
  sitePlanLive(w);
  sitePowerLive(w);
  const tk = w.querySelector('.sp-ticker');
  if (tk) tk.innerHTML = siteTicker();
}

document.addEventListener('click', e => {
  const b = e.target.closest(
    '[data-sdrill],[data-sdrill-end],[data-srep],[data-sbadge],[data-sfoot],[data-sclip],[data-sname],[data-sintr],[data-sghostrep],[data-sghost],[data-stab],[data-sdesk],[data-sact],[data-slock],[data-sair],[data-sgen],[data-sresync],[data-sskew],[data-sdisc],[data-sdoor],[data-scam],[data-slvl],[data-sbrk]'
  );
  if (!b || !b.closest('[data-id="site"]')) return; // the window: in the console layout the tabs sit in its side nav
  const d = b.dataset;
  if (d.sdrill) return siteDrillGo(d.sdrill);
  if ('sdrillEnd' in d) return siteDrillEnd();
  if ('srep' in d) siteReport = null;
  else if (d.sbadge) {
    const x = siteBadges.find(y => y.id === d.sbadge && !y.res);
    if (x) siteBadgeDecide(x, !!d.yes);
  } else if ('sfoot' in d) ((siteSelD = d.sfoot ? 'clip:' + d.sfoot : null), (siteClipI = 0));
  else if (d.sclip) siteClipI += +d.sclip;
  else if (d.sname) {
    const a = siteAlarms.find(x => x.id === d.sname);
    if (a) siteName(a, windows.get('site')?.querySelector('[data-swho]')?.value);
  } else if ('sintr' in d) siteSelD = siteSelD === 'intr' ? null : 'intr';
  else if ('sghostrep' in d) siteGhostReport();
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
    else if (siteIssued() && ST().w) {
      // handing back: the report, and a fresh tally for the next shift
      siteReport = ST().w;
      ST().w = null;
      siteFeats(siteReport);
    }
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
    siteLog('CAM-10 clock skew flagged', true, '+660 s', 'skew');
    logAccess('SITE', 'CAM-10 FLAGGED', { src: 'SITE CONTROL', flag: 'Clock 660 s ahead' });
    if (siteIssued()) storyEvent('site:skew');
    save();
    checkRank();
  } else if ('sdisc' in d) return toast(SITE_TIERS_NOTE);
  siteDraw(true);
});
function siteStart() {
  siteReport = null;
  if (siteIssued()) ST().w ||= { at: Date.now(), calls: [] };
  if (!sitePeople.length) sitePeopleInit();
  if (!siteOpen().length) siteSpawn('held');
  siteNext = Date.now() + (siteMode() === 'sim' ? 10000 : 30000);
}
window.addEventListener('load', () => {
  // once qualified, opening the app takes the desk; not in a blackout, when you come for the Power page
  const oa = openApp;
  openApp = function (id) {
    const r = oa(id);
    if (id === 'site' && qualRuns('site') && !ST().on && !mainsOff) {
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
