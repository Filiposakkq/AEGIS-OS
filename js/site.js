// Site Control (app: site), tier 2 of the facility controls: the K-17 site desk. Alarms arrive while you
// do other work; answer each with the right action. Doors can be locked, cameras resynced and flagged,
// the generator tested, airflow set, and the time service read. Some of it answers back.
// Issued at case rank SENIOR ANALYST. Data: js/data/site.js.

Object.assign(
  progress,
  { site: { on: false, ok: 0, bad: 0, log: [], locks: {}, air: {}, gen: '', skew: false } },
  { ...progress }
);
let siteAlarms = [],
  siteSeq = 0,
  siteNext = 0,
  siteTab = 'alarms',
  siteGen = 0, // when the running generator test started
  siteCamFix = 0, // CAM-10 shows site time until then
  siteTimers = {}, // what op-47-8 undoes, and when: { d10: t, air: t }
  siteSig = '';
const ST = () => progress.site;
const siteIssued = () => progress.rank >= SITE_RANK;
const siteToday = () => new Date().toISOString().slice(0, 10);
const siteOpen = () => siteAlarms.filter(a => !a.res);
const siteAirOf = ([n, , f]) => ST().air[n] ?? f;

// ---------- alarms ----------
function siteSpawn(kind) {
  const [sys, title, text, right] = SITE_ALARMS[kind],
    place = pick(SITE_PLACES[kind]);
  const a = { id: 'AL-' + (2200 + siteSeq++), kind, sys, title, text: text(place), right, place, born: Date.now() };
  siteAlarms.unshift(a);
  siteAlarms.length = Math.min(siteAlarms.length, 30);
  pushAlert('SITE CONTROL', `${a.id}: ${a.title}. ${a.text}`);
  return a;
}
function sitePickKind() {
  const mix = Object.entries(SITE_ALARMS).filter(([k]) => k !== 'sl4' || sl4Known());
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
function siteResolve(a, act) {
  const ok = act === a.right;
  a.res = { act, ok };
  ST()[ok ? 'ok' : 'bad']++;
  siteLog(`${a.id} ${a.title}: ${act}`, ok, a.place);
  logAccess('SITE', `${a.id} ${act.toUpperCase()}`, { src: 'SITE CONTROL', ...(ok ? {} : { flag: 'Wrong call' }) });
  if (a.kind === 'hot' && act === 'airflow') ST().air['Hall C'] = Math.min(100, siteAirOf(SITE_AIR[0]) + 10);
  // locking 4-11 against its own account: it opens again when it is time
  if (a.kind === 'sl4' && act === 'secure') siteLock('D-10', true);
  toast(ok ? `${a.id}: ${act.toUpperCase()} · CORRECT` : `${a.id}: WRONG CALL`);
  save();
  checkRank();
  siteDraw(true);
}
// ---------- controls ----------
function siteLock(id, on) {
  if (on) ST().locks[id] = true;
  else delete ST().locks[id];
  logAccess('SITE', `${id} ${on ? 'LOCKED' : 'RELEASED'}`, { src: 'SITE CONTROL' });
  if (on && SITE_EXITS.includes(id)) {
    ST().bad++;
    siteLog(`${id} locked`, false, 'Escape route');
    siteInfraction(`Locked an escape route (${id})`);
    storyEvent('site:exit');
  }
  if (on && id === 'D-10') siteTimers.d10 = Date.now() + SITE_OVERRIDE_MS;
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
  if (ST().gen !== siteToday()) ST().ok++;
  ST().gen = siteToday();
  siteLog('Generator test', true, '41 kW did not drop');
  logAccess('SITE', 'GENERATOR TEST', { src: 'SITE CONTROL' });
  storyEvent('site:gentest');
  save();
  checkRank();
}
function siteTick(t = Date.now()) {
  if (!ST().on || !siteIssued() || isLocked()) return;
  for (const a of siteOpen())
    if (t - a.born > SITE_MISS_MS) {
      a.res = { act: 'missed', ok: false };
      ST().bad++;
      siteLog(`${a.id} ${a.title}: missed`, false, a.place);
      if (a.sys === 'Doors' && a.right !== 'log') {
        siteInfraction('Perimeter alarm left unanswered');
        storyEvent('site:missed');
      }
      save();
    }
  if (siteTimers.d10 && t > siteTimers.d10) {
    delete siteTimers.d10;
    delete ST().locks['D-10'];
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
    siteNext = t + rnd(35, 70) * 1000;
  }
  siteDraw();
}

// ---------- drawing ----------
const siteAgo = a => Math.max(0, Math.round((Date.now() - a.born) / 60000)) + ' min';
function siteAlarmsHtml() {
  const open = siteOpen(),
    done = siteAlarms.filter(a => a.res).slice(0, 8);
  const card = a =>
    `<div class="st-alarm"><div class="label">${a.id} · ${esc(a.sys.toUpperCase())} · ${siteAgo(a)} ago</div><b>${esc(a.title)}</b><p>${esc(a.text)}</p><div class="st-acts">${SITE_ACTS.map(([k, n, why]) => `<button data-sact="${k}" data-sal="${a.id}" title="${esc(why)}">${n}</button>`).join('')}</div></div>`;
  return `<div class="st-pane">${open.length ? open.map(card).join('') : '<p class="muted">No alarms. The site is quiet.</p>'}
 ${done.length ? `<h3>Dealt with</h3><div class="st-done">${done.map(a => `<div class="${a.res.ok ? 'ok' : 'bad'}">${a.id} ${esc(a.title)} · ${esc(a.res.act)} ${a.res.ok ? '✓' : '✗ (right: ' + a.right + ')'}</div>`).join('')}</div>` : ''}
 <h3>Notices</h3><ul class="st-notes"><li><b>Escape routes:</b> ${SITE_EXITS.join(', ')} stay unlocked at all times.</li><li><b>Fire-door test:</b> D-06 releases on a schedule. Log it; nothing to do.</li><li><b>Mains dips</b> are carried by the UPS. Log them unless the generator fails to start.</li><li><b>Generator:</b> test once a day from Power & air.</li></ul></div>`;
}
function siteDoorsHtml() {
  const rows = doors
    .filter(d => d.lvl !== 4 || sl4Known())
    .map(d => {
      const l = !!ST().locks[d.id],
        ex = SITE_EXITS.includes(d.id);
      return `<tr class="${l ? 'locked' : ''}"><th>${d.id}</th><td>${esc(doorName(d))}${ex ? ' <small class="st-tag">escape route</small>' : ''}</td><td>${l ? 'LOCKED' : 'normal'}</td><td><button data-slock="${d.id}">${l ? 'Release' : 'Lock'}</button></td></tr>`;
    });
  const cams = SITE_CAMS.filter(([, , d]) => !['D-09', 'D-10'].includes(d) || sl4Known()).map(([id, place, d]) => {
    const fail = siteOpen().some(a => a.kind === 'camfail' && a.place.startsWith(id)),
      ahead = ['D-09', 'D-10'].includes(d) && Date.now() > siteCamFix;
    return `<tr><th>${id}</th><td>${esc(place)}</td><td class="${fail ? 'bad' : ''}">${fail ? 'NO SIGNAL' : 'live'}</td><td class="${ahead ? 'bad' : ''}">${ahead ? '+660.0 s' : '+0.0 s'}</td><td>${ahead ? `<button data-sresync>Resync</button>${ST().skew ? '' : ' <button data-sskew>Flag clock skew</button>'}` : ''}</td></tr>`;
  });
  return `<div class="st-pane"><h3>Doors</h3><table class="st-table">${rows.join('')}</table>
 <h3>Cameras</h3><p class="muted small">The last column is each camera's clock against site time.</p><table class="st-table">${cams.join('')}</table></div>`;
}
function sitePowerHtml() {
  const ph = siteGenPhase(),
    src = { ups: 'on UPS', gen: 'on generator', back: 'mains, restoring' }[ph] || 'mains',
    feeds = [...SITE_FEEDS, ...(stage() >= 2 ? [SITE_UNLISTED] : [])],
    meter = [...SITE_FEEDS, SITE_UNLISTED].reduce((s, f) => s + f[1], 0),
    listed = SITE_FEEDS.reduce((s, f) => s + f[1], 0),
    due = ST().gen !== siteToday();
  const air = SITE_AIR.filter(z => z[0] !== 'Sublevel 4' || sl4Known()).map(z => {
    const f = siteAirOf(z),
      c = Math.round((z[1] + (z[2] - f) / 8) * 10) / 10;
    return `<tr><th>${esc(z[0])}</th><td>${c} °C</td><td>${f}%</td><td><button data-sair="${esc(z[0])}" data-d="-10">−</button> <button data-sair="${esc(z[0])}" data-d="10">+</button></td></tr>`;
  });
  return `<div class="st-pane"><h3>Power</h3><table class="st-table">${feeds.map(([n, kw]) => `<tr><th>${esc(n)}</th><td>${kw} kW</td><td>${n === SITE_UNLISTED[0] ? 'own supply' : src}</td></tr>`).join('')}</table>
 <p class="muted small">Listed loads ${listed} kW · site meter ${meter} kW${stage() < 2 ? ` · <b>${meter - listed} kW not on any feeder</b>` : ''}</p>
 <div class="toolbar"><button data-sgen ${ph ? 'disabled' : ''}>${ph ? 'Test running: ' + src : 'Run generator test'}</button><span class="${due ? 'bad' : 'muted'}">${due ? 'Test due today' : 'Tested today'}</span></div>
 <h3>Air</h3><table class="st-table">${air.join('')}</table>${sl4Known() ? '<p class="muted small">Sublevel 4 heat load: 38 kW, the same as a full compute rack. The drawings show an empty void.</p>' : ''}</div>`;
}
function siteTimeHtml() {
  return `<div class="st-pane"><h3>Time service</h3><table class="st-table">
 <tr><th>Site master</th><td>SR-11 caesium</td><td>±0.000 s</td></tr>
 <tr><th>GPS reference</th><td>roof antenna</td><td>+0.000 004 s</td></tr>
 <tr><th>Archive clock</th><td>${stage() >= 1 ? 'LC-11 (k17-sl4-11)' : 'source not listed'}</td><td class="bad">+660.000 s</td></tr></table>
 <p class="muted small">Takes its time from the archive clock: record stamps, Range Control's radar clock${sl4Known() ? ', CAM-09 and CAM-10' : ''}.</p>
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
  if (!siteIssued())
    return `<div class="pad rd-closed">${header('K-17 / SITE CONTROL', 'Site Control')}<p>Site Control is issued at case rank <b>${ranks[SITE_RANK].name}</b>. You are ${ranks[progress.rank].name}.</p><p class="muted">Range Control right calls, cases and theories all raise your rank.</p></div>`;
  const tabs = [
    ['alarms', `Alarms${siteOpen().length ? ' (' + siteOpen().length + ')' : ''}`],
    ['doors', 'Doors & cameras'],
    ['power', 'Power & air'],
    ['time', 'Time & log']
  ];
  const s = ST();
  return `<div class="radar site"><div class="rd-top"><div><small>K-17 / SITE CONTROL</small><b>${s.on ? 'ON DESK' : 'OFF DESK'}</b></div><span class="rd-score">${s.ok} right · ${s.bad} wrong</span><button data-sdesk>${s.on ? 'Hand back the desk' : 'Take the desk'}</button></div>
 <div class="toolbar apptabs">${tabs.map(([k, n]) => `<button data-stab="${k}" class="${siteTab === k ? 'on' : ''}">${n}</button>`).join('')}</div>
 ${{ doors: siteDoorsHtml, power: sitePowerHtml, time: siteTimeHtml }[siteTab]?.() || siteAlarmsHtml()}</div>`;
}
// redraw only when something visible changed, so the window does not jump about
function siteDraw(force) {
  const sig = [
    siteAlarms.map(a => a.id + (a.res ? 1 : 0)).join(),
    siteGenPhase(),
    JSON.stringify(ST().locks),
    JSON.stringify(ST().air),
    Date.now() < siteCamFix,
    ST().log.length
  ].join('|');
  if (!force && sig === siteSig) return;
  siteSig = sig;
  if (windows.get('site')) refreshApp('site');
}

document.addEventListener('click', e => {
  const b = e.target.closest(
    '[data-stab],[data-sdesk],[data-sact],[data-slock],[data-sair],[data-sgen],[data-sresync],[data-sskew],[data-sdisc]'
  );
  if (!b || !b.closest('.site')) return;
  const d = b.dataset;
  if (d.stab) siteTab = d.stab;
  else if ('sdesk' in d) {
    ST().on = !ST().on;
    if (ST().on) siteStart();
    save();
  } else if (d.sact) {
    const a = siteAlarms.find(x => x.id === d.sal && !x.res);
    if (a) return siteResolve(a, d.sact);
  } else if (d.slock) siteLock(d.slock, !ST().locks[d.slock]);
  else if (d.sair) siteAir(d.sair, +d.d);
  else if ('sgen' in d) {
    siteGen = Date.now();
    logAccess('SITE', 'GENERATOR TEST STARTED', { src: 'SITE CONTROL' });
  } else if ('sresync' in d) {
    siteCamFix = Date.now() + 11000;
    toast('CAM-10 RESYNCED TO SITE TIME');
  } else if ('sskew' in d) {
    ST().skew = true;
    ST().ok++;
    siteLog('CAM-10 clock skew flagged', true, '+660 s');
    logAccess('SITE', 'CAM-10 FLAGGED', { src: 'SITE CONTROL', flag: 'Clock 660 s ahead' });
    storyEvent('site:skew');
    save();
    checkRank();
  } else if ('sdisc' in d) return toast(SITE_TIERS_NOTE);
  siteDraw(true);
});
function siteStart() {
  if (!siteAlarms.length) siteSpawn('held');
  siteNext = Date.now() + 30000;
  if (!progress.siteIssued) {
    progress.siteIssued = true;
    storyEvent('site:issued');
  }
}
window.addEventListener('load', () => {
  // the first time the app opens, you take the desk
  const oa = openApp;
  openApp = function (id) {
    const r = oa(id);
    if (id === 'site' && siteIssued() && !ST().on) {
      ST().on = true;
      siteStart();
      save();
      siteDraw(true);
    }
    return r;
  };
  if (ST().on && siteIssued()) siteStart();
  setInterval(siteTick, 1000);
});
