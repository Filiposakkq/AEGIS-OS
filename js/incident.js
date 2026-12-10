// Linked incidents: one event that lands on several stations at once (Batch F). Each station involved gets a leg:
// a task on that station, or a check on the world. The incident board strip (incStrip) sits at the top of every
// station and shows each leg and what it is waiting on; tap a leg to open that station. An incident ends when every
// leg is handled, or at its deadline; it is kept in progress.incs for the after-action report.
// Only stations that are live and on station take part; with fewer than two, nothing is linked.
// Loaded after js/world.js. Data: js/data/incident.js.

let incNow = null, // { id, kind, title, at, end, legs: [{ app, name, ask, task?, check?, res }], over }
  incSig = '';
const incOn = (q, st) => qualMode(q) === 'live' && st().on;
const incLive = () => incNow && !incNow.over;

// start a linked incident from its legs; legs whose station is not on duty are dropped.
// keep: a story incident saved before a reload (incKeep): its id, times and settled legs come back, quietly
function incStart(kind, legs, keep) {
  legs = legs.filter(Boolean);
  const d = INC_KINDS[kind];
  if (keep) {
    const old = app => keep.legs.find(l => l.app === app);
    legs = legs.filter(l => old(l.app)).map(l => ({ ...l, ...old(l.app) }));
    return legs.length ? (incNow = { ...keep, title: d.title, legs, over: false }) : null;
  }
  // a story incident (js/acts.js) takes the board from a random one, which is dropped, not graded
  if (d.story && incLive() && !INC_KINDS[incNow.kind].story) incNow = null;
  if (incLive() || legs.length < 2) return null;
  incNow = {
    id: 'INC-' + (300 + (progress.incSeq = (progress.incSeq || 0) + 1)),
    kind,
    title: d.title,
    at: Date.now(),
    end: Date.now() + d.ms,
    legs: legs.map(l => ({ res: null, ...l })),
    over: false
  };
  pushAlert('INCIDENT BOARD', `${incNow.id} ${d.title}: ${legs.map(l => l.name).join(', ')}.`);
  logAccess('INCIDENT', `${incNow.id} ${d.title.toUpperCase()} OPENED`, { src: 'INCIDENT BOARD' });
  incDraw();
  return incNow;
}
// each second: settle the legs, close the incident when they are all settled or time is up
function incTick(now = Date.now()) {
  const n = incNow;
  if (!n) return;
  if (n.over) {
    if (now - n.over > INC_SHOW_MS) ((incNow = null), incDraw());
    return;
  }
  for (const l of n.legs) {
    if (l.res !== null) continue;
    if (l.task?.res) l.res = !!l.task.res.ok;
    else if (l.check) {
      const r = l.check(l);
      if (r !== null && r !== undefined) l.res = r;
    }
    if (l.res === null && now > n.end) ((l.res = false), (l.late = true));
  }
  if (n.legs.every(l => l.res !== null)) incEnd(n, now);
  incDraw();
}
function incEnd(n, now = Date.now()) {
  n.over = now;
  const ok = n.legs.filter(l => l.res).length;
  (progress.incs ||= []).unshift({
    id: n.id,
    kind: n.kind,
    title: n.title,
    at: n.at,
    ms: now - n.at,
    legs: n.legs.map(({ app, name, ask, res, late }) => ({ app, name, ask, res, late: !!late }))
  });
  progress.incs.length = Math.min(progress.incs.length, 20);
  pushAlert('INCIDENT BOARD', `${n.id} ${n.title} closed: ${ok} of ${n.legs.length} stations handled it.`);
  logAccess('INCIDENT', `${n.id} CLOSED ${ok}/${n.legs.length}`, {
    src: 'INCIDENT BOARD',
    ...(ok < n.legs.length ? { flag: 'Not every station handled it' } : {})
  });
  if (INC_KINDS[n.kind].story) incReact(n, ok);
  save();
}
// a story incident: the station's mentor and H. Arendt write to you about it; the mentor's trust moves with the grade
function incReact(n, ok) {
  const r = INC_REACT[n.kind],
    q = QUALS[r.mentor],
    good = 'AB'.includes(incGrade(ok, n.legs.length)),
    legs = n.legs.map(l => `${l.res ? '✓' : '✗'} ${l.name}: ${l.ask}${l.late ? ' (time ran out)' : ''}`);
  mentorTrust(r.mentor, good ? 1 : -1);
  const mail = (desk, who, say) =>
    (progress.reviews ||= []).unshift({
      key: `inc-${n.id}-${desk}`,
      desk,
      subject: `${n.id} ${n.title}: ${ok} of ${n.legs.length} handled`,
      time: zNow().slice(0, 5) + ' Z',
      body: [say, '', ...legs, '', '— ' + who].join('\n')
    });
  mail(q.desk, q.mentorName, r[good ? 'good' : 'bad']);
  mail('REVIEW', 'H. Arendt, Independent Review', r.arendt[good ? 0 : 1]);
  progress.reviews.length = Math.min(progress.reviews.length, 12);
  renderMessages();
  refreshApp('comms');
  pushAlert('NEW MESSAGE / [REVIEW]', `${n.title}: notes from ${q.mentorName.split(',')[0]} and H. Arendt.`);
}
// the board: one strip at the top of every station
function incStrip() {
  const n = incNow;
  if (!n) return '';
  const st = l => (l.res === null ? 'wait' : l.res ? 'ok' : 'bad');
  return `<div class="inc-strip${n.over ? ' done' : ''}"><div class="label">INCIDENT BOARD · ${n.id} · ${esc(n.title.toUpperCase())} · ${n.over ? `CLOSED: ${n.legs.filter(l => l.res).length} OF ${n.legs.length} HANDLED` : n.dark && !ACT().t0 ? `ROOM 4-11 DARK AT ${new Date(n.dark).toISOString().slice(11, 16)}Z` : `UNTIL ${new Date(n.end).toISOString().slice(11, 16)}Z`}</div><div class="inc-legs">${n.legs
    .map(
      l =>
        `<button class="leg ${st(l)}" data-incgo="${l.app}"><b>${l.res === null ? '…' : l.res ? '✓' : '✗'} ${esc(l.name)}</b><small>${esc(l.res === false && l.late ? 'missed: time ran out' : l.ask)}</small></button>`
    )
    .join('')}</div>${n.over ? incAarHtml(n) : ''}</div>`;
}
// after-action report: grade, time taken and the call that mattered
const incGrade = (ok, n) => (ok === n ? 'A' : ok / n >= 0.66 ? 'B' : ok / n >= 0.5 ? 'C' : 'F');
function incAarHtml(n) {
  const ok = n.legs.filter(l => l.res).length,
    g = incGrade(ok, n.legs.length),
    mins = Math.max(1, Math.round((n.over - n.at) / 60000));
  return `<div class="inc-aar"><span class="g g-${g}">${g}</span><p><b>After action · ${mins} min.</b> ${esc(INC_LESSON[n.kind])}</p></div>`;
}
function incDraw() {
  const n = incNow,
    sig = n ? n.id + n.over + n.legs.map(l => [l.res, l.ask, l.ans]).join() : '';
  if (sig === incSig) return;
  incSig = sig;
  incKeep();
  for (const id of INC_APPS) if (windows.get(id)) refreshApp(id);
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-incgo]');
  if (b) openApp(b.dataset.incgo);
});
every(() => incTick(), 1000);

// ---------- evacuation: Site Command empties the site; Site Control holds its desk and finds who is missing ----------
function incEvac(t) {
  const A = INC_KINDS.evac.ask;
  return incStart('evac', [
    { app: 'cmd', name: 'Site Command', ask: A.cmd, task: t },
    incOn('site', ST) && { app: 'site', name: 'Site Control', ask: A.siteWait, check: l => incEvacLeg(l, t) }
  ]);
}
// once the muster count is one short, Site Control gets that person's last badge reads
function incEvacLeg(l, t) {
  if (!l.reads && t.ev?.miss) {
    const [who, z] = t.ev.miss,
      room = CMD_ZONES.find(x => x[0] === z)[1],
      others = CMD_ZONES.filter(x => x[0] !== z && x[6]).map(x => x[1]);
    l.who = holder(who);
    l.room = room;
    l.reads = [room, ...others.sort(() => Math.random() - 0.5).slice(0, 2)]
      .map((r, i) => [r, new Date(Date.now() - INC_READS_MIN[i] * 60000).toISOString().slice(11, 16) + 'Z'])
      .sort(() => Math.random() - 0.5);
    l.ask = INC_KINDS.evac.ask.site(l.who);
  }
  return l.ans === undefined ? null : l.ans === l.room;
}
const incSiteLeg = () => incNow?.kind === 'evac' && incNow.legs.find(l => l.app === 'site');
// on Site Control: the evacuation notice, and the badge reads to pick from
function incSiteHtml() {
  const l = incSiteLeg(),
    ask = l && l.reads && l.ans === undefined && !incNow.over;
  return `${CM().evac ? '<div class="st-alarm"><div class="label">EVACUATION</div><p>The site is evacuating: the floor plan is empty, the badge desk is held and alarms wait until All clear from Site Command.</p></div>' : ''}${
    ask
      ? `<div class="st-alarm os-task"><div class="label">${incNow.id} · MUSTER COUNT ONE SHORT</div><b>Where was ${esc(l.who)} last?</b><p>Site Command needs it for the fire service. These are their last badge reads: pick the latest.</p><div class="st-acts">${l.reads.map(([r, at]) => `<button data-slast="${esc(r)}">${esc(r)} · ${at}</button>`).join('')}</div></div>`
      : ''
  }`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-slast]'),
    l = b && incSiteLeg();
  if (!l || l.ans !== undefined) return;
  l.ans = b.dataset.slast;
  logAccess('SITE CONTROL', `LAST BADGE READ ${l.who.toUpperCase()}: ${l.ans.toUpperCase()}`, { src: 'BADGE LOG' });
  toast(l.ans === l.room ? 'LAST READ PASSED TO SITE COMMAND' : `WRONG: THE LATEST READ WAS ${l.room.toUpperCase()}`);
  incTick();
});

// ---------- intruder chase: Site Control tracks them, a Site Command lockdown shuts every door on them ----------
function incChase(a) {
  if (incLive()) return null;
  const A = INC_KINDS.chase.ask;
  return incStart('chase', [
    { app: 'site', name: 'Site Control', ask: A.site, task: a },
    incOn('cmd', CM) && { app: 'cmd', name: 'Site Command', ask: A.cmd, task: cmdSpawn('fence') }
  ]);
}
// where Site Control has the intruder, for the Site Command card
const incChaseSeen = t =>
  incNow?.kind === 'chase' &&
  incNow.legs.some(l => l.task === t) &&
  `Site Control has them ${!siteIntr ? 'no longer on the plan' : siteIntr.inside ? 'inside ' + siteIntr.room : 'in the corridor, heading for ' + (siteIntr.tgt[0] || 'the loading dock')}.`;

// ---------- storm night: the airfield snows over, the sea builds over KESTREL, lightning takes the mains ----------
function incStorm() {
  if (incLive()) return null;
  const kesKind = incOn('kes', KS) ? (kesRov() === 'down' ? 'swell' : 'window') : null;
  const site = incOn('site', ST);
  const n = incStart('storm', [
    incOn('out', OT) && {
      app: 'out',
      name: 'VANTA-3 airfield',
      ask: INC_KINDS.storm.ask.out,
      task: outOpen().find(t => t.kind === 'snow') || outSpawn('snow')
    },
    kesKind && { app: 'kes', name: 'KESTREL', ask: INC_KINDS.storm.ask[kesKind], task: kesSpawn(kesKind) },
    site && {
      app: 'site',
      name: 'Site power',
      ask: INC_KINDS.storm.ask.site,
      // settled once the mains were lost and are back again
      check: l => (mainsOff ? ((l.lost = true), null) : l.lost ? true : null)
    }
  ]);
  if (n && site) setTimeout(() => incLive() && mainsLoss('Lightning strike on the 11 kV line'), INC_STRIKE_MS);
  return n;
}
// relay down, ship blind: jamming on the North Relay cuts KESTREL's data link (js/out.js outSpawn)
function incRelay(t) {
  if (incLive() || !incOn('kes', KS)) return null;
  const k = kesRov() === 'down' ? 'blind' : kesRov() === 'deck' ? 'blindDeck' : null;
  return incStart('relay', [
    { app: 'out', name: 'North Relay', ask: INC_KINDS.relay.ask.out, task: t },
    k && { app: 'kes', name: 'KESTREL', ask: INC_KINDS.relay.ask[k], task: kesSpawn(k) }
  ]);
}
// medals (js/data/ladder.js): a linked incident of this kind with every station's part handled
const incClean = k => !!progress.incs?.some(i => i.kind === k && i.legs.every(l => l.res));

// ---------- the story's incidents (js/acts.js) ----------
// Act 2, the blackout: Site Control restores power, Air Watch keeps the watch on UPS, the Access Log shows who used Hall C
function incBlackout(keep) {
  const A = INC_KINDS.blackout.ask;
  return incStart(
    'blackout',
    [
      incOn('site', ST) && {
        app: 'site',
        name: 'Site power',
        ask: A.site,
        check: () => (mainsOff ? null : !!progress.mainsFixed) // the electricians restoring it is not you
      },
      incOn('air', RD) && {
        app: 'radar',
        name: 'Air Watch',
        ask: A.radar,
        bad: RD().bad,
        check: l => (mainsOff ? null : RD().on && RD().bad === l.bad)
      },
      { app: 'accesslog', name: 'Access Log', ask: A.who, check: () => (ACT().who ? true : null) }
    ],
    keep
  );
}
// Act 3, the relay: Outstations traces the unlisted line, Site Control shuts Hall C where it lands, Air Watch keeps watch
function incCh03(keep) {
  const A = INC_KINDS.ch03.ask;
  return incStart(
    'ch03',
    [
      { app: 'out', name: 'North Relay', ask: A.out, check: () => (ACT().trace ? true : null) },
      incOn('site', ST) && {
        app: 'site',
        name: 'Hall C',
        ask: A.site,
        check: () => (ST().locks['D-05'] ? true : null)
      },
      incOn('air', RD) && {
        app: 'radar',
        name: 'Air Watch',
        ask: A.radar,
        bad: RD().bad,
        check: l => (ACT().trace ? RD().on && RD().bad === l.bad : null)
      }
    ],
    keep
  );
}
// Final act, the switch-off: every station has a part; most settle when room 4-11 goes dark, KESTREL at module C
function incFinal(keep) {
  const A = INC_KINDS.final.ask,
    x = ACT(),
    dark = f => () => (x.t0 ? f() : null);
  const n = incStart(
    'final',
    [
      // CAM-10 checked during the countdown (x.cam10); NG-CH03 confirmed running after dark (x.line)
      incOn('site', ST) && { app: 'site', name: 'Room 4-11', ask: A.site, check: dark(() => !!x.cam10) },
      incOn('air', RD) && {
        app: 'radar',
        name: 'Air Watch',
        ask: A.radar,
        bad: RD().bad,
        check: l => (x.t0 ? RD().on && RD().bad === l.bad : null)
      },
      incOn('out', OT) && { app: 'out', name: 'North Relay', ask: A.out, check: dark(() => (x.line ? true : null)) },
      incOn('cmd', CM) && { app: 'cmd', name: 'Site Command', ask: A.cmd, check: dark(() => !CM().evac && !CM().lock) },
      incOn('kes', KS) && { app: 'kes', name: 'KESTREL', ask: A.kes, check: () => (x.dive ? x.dive === 'held' : null) }
    ],
    keep
  );
  if (n) n.dark = x.off; // the board counts down to it
  return n;
}

// the incident log (Case File, career record): every incident kept, newest first
function incLogHtml() {
  const l = progress.incs || [];
  return `<h3>Incident log</h3>${
    l.length
      ? `<table class="inc-log">${l
          .map(i => {
            const ok = i.legs.filter(x => x.res).length;
            return `<tr><th>${esc(i.id)}</th><td>${esc(i.title)}${INC_KINDS[i.kind]?.story ? ' · story' : ''}</td><td>${zAtMin(i.at)}</td><td>${ok} / ${i.legs.length}</td><td><b>${incGrade(ok, i.legs.length)}</b></td></tr>`;
          })
          .join('')}</table>`
      : '<p class="muted">No incidents yet. One opens when an event lands on two or more stations on duty.</p>'
  }`;
}

// ---------- a story incident survives a reload: its checks read saved state, so only the board itself is kept ----------
const INC_BUILD = { blackout: incBlackout, ch03: incCh03, final: incFinal };
function incKeep() {
  const n = incNow,
    k =
      n && !n.over && INC_BUILD[n.kind]
        ? { ...n, legs: n.legs.map(({ app, res, late, bad }) => ({ app, res, late, bad })) }
        : null;
  if (k || progress.incKeep) ((progress.incKeep = k), save());
}
addEventListener('load', () => {
  const k = progress.incKeep,
    x = ACT();
  // mains are not saved: a reload in the Act 2 blackout keeps feeder QA-3 tripped until you restore it
  if (x.bo && !x.boOk && progress.mainsFixed === false) mainsLoss('Mains still lost: feeder QA-3 is tripped');
  if (k && !incNow && INC_BUILD[k.kind]) (INC_BUILD[k.kind](k), incDraw());
});

// the switch-off's two checks: CAM-10 before dark (Site Control), NG-CH03 after dark (North Relay route table)
const incFinalOn = () => incLive() && incNow.kind === 'final';
document.addEventListener('click', e => {
  const x = ACT();
  if (e.target.closest('[data-scam="CAM-10"]') && incFinalOn() && !x.t0 && !x.cam10) {
    x.cam10 = true;
    logAccess('SITE CONTROL', 'CAM-10 CHECKED: SL4 CORRIDOR CLEAR', { src: 'CAM-10' });
    toast('CAM-10: NOBODY IN THE SL4 CORRIDOR OR ROOM 4-11');
  } else if (e.target.closest('[data-actline]') && incFinalOn() && x.t0 && !x.line) {
    x.line = Date.now();
    logAccess('OUTSTATIONS', 'NG-CH03 STILL RUNNING AFTER THE SWITCH-OFF', {
      src: 'NORTH RELAY',
      flag: 'Room 4-11 is dark'
    });
    toast('NG-CH03 IS STILL RUNNING. ROOM 4-11 IS DARK.');
    refreshApp('out');
  } else return;
  save();
  incTick();
});
