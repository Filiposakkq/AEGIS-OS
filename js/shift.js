// Shift work: Security Office spot checks, cable triage (Daily Brief → Triage), the Time Sync monitor,
// typewriter forensics (Type Lab), polygraph questions about this session, and the night shift after hours.
// Data: js/data/shift.js. Loaded after js/kit.js.

Object.assign(
  progress,
  { spot: { pass: 0, fail: 0 }, triage: { seed: 1, done: [], best: 0 }, syncAt: {}, typed: {}, syncGhost: false },
  { ...progress }
);

// ================= Spot checks =================
let spot = null; // {end, who}
function spotCheck() {
  if (spot || isLocked()) return;
  spot = { end: Date.now() + SPOT_SECS * 1000, who: nightShift() ? nightLead() : 'D. Quill' };
  logAccess('SPOT', 'Container check', { src: 'SECURITY OFFICE' });
  pushAlert('SPOT CHECK', `${spot.who} is at your desk. ${SPOT_SECS} seconds: every page in a container, safe shut.`);
  spotDraw();
}
function spotDraw() {
  let el = document.getElementById('spotCheck');
  if (!spot) return el?.remove();
  if (!el) {
    el = document.createElement('div');
    el.id = 'spotCheck';
    el.setAttribute('role', 'alert');
    document.body.append(el);
  }
  const out = printsOut(),
    open = progress.safe.open;
  el.innerHTML = `<b>SPOT CHECK · ${spot.who}</b><span class="mono">${Math.max(0, Math.ceil((spot.end - Date.now()) / 1000))} s</span><small class="${out ? 'red' : 'green'}">${out ? `${out} page${out > 1 ? 's' : ''} out` : 'Paper secured'}</small><small class="${open ? 'red' : 'green'}">${open ? 'Safe open' : 'Safe shut'}</small><button data-open="printer">Print &amp; Burn</button>`;
}
function spotEnd() {
  const out = printsOut(),
    open = progress.safe.open;
  spot = null;
  spotDraw();
  if (!out && !open) {
    progress.spot.pass++;
    logAccess('SPOT', 'Passed', { src: 'SECURITY OFFICE' });
    toast('SPOT CHECK PASSED');
  } else {
    progress.spot.fail++;
    const why = [out && `${out} page${out > 1 ? 's' : ''} out`, open && 'safe left open'].filter(Boolean).join(', ');
    progress.infractions.unshift({ at: zNow(), what: 'Spot check failed: ' + why });
    logAccess('INFRACTION', 'Spot check', { src: 'SECURITY OFFICE', flag: 'Spot check failed: ' + why });
    pushAlert('SECURITY OFFICE', `Spot check failed (${why}). That is an infraction.`);
    storyEvent('infraction:' + progress.infractions.length);
  }
  save();
  refreshApp('security');
}
every(() => {
  if (spot) Date.now() >= spot.end ? spotEnd() : spotDraw();
}, 1000);
(function nextSpot() {
  setTimeout(
    () => {
      if (simOn() && !isLocked() && !suspended()) spotCheck();
      nextSpot();
    },
    (SPOT_MIN + Math.random() * (SPOT_MAX - SPOT_MIN)) * 60000
  );
})();

// ================= Cable triage =================
let triAt = 0;
function triageBatch(seed) {
  const odd = stage() >= 1,
    list = shuffle(triageCables, 'tr' + seed).slice(0, TRIAGE_N - odd);
  if (odd) list.splice(hash('o' + seed) % TRIAGE_N, 0, triageOdd);
  return list.map(([desk, from, subj, text], i) => {
    let k = 0;
    const hr = d => String((new Date().getUTCHours() + 24 + d) % 24).padStart(2, '0'),
      n = s =>
        s
          .replace(/\{n\}/g, () => String(10 + (hash(`${seed}:${i}:${k++}`) % 13)))
          .replace(/\{h\}/g, hr(-1))
          .replace(/\{H\}/g, hr(1))
          .replace('{now}', zNow());
    return { desk, from, subj: n(subj), text: n(text), odd: from === triageOdd[1] };
  });
}
function triageHtml() {
  const t = progress.triage,
    list = triageBatch(t.seed),
    right = t.done.filter(d => d.ok).length;
  if (t.done.length >= list.length) {
    const secs = t.done.reduce((a, d) => a + d.secs, 0) / t.done.length;
    return `<div class="triage"><div class="tri-done"><small>BATCH ${t.seed} ROUTED</small><b>${right} / ${list.length}</b><span>${secs.toFixed(1)} s a cable · best ${t.best} / ${list.length}</span></div>
 <table class="table"><thead><tr><th>Cable</th><th>You sent it to</th><th>Owner</th></tr></thead><tbody>${list.map((c, i) => `<tr><td>${esc(c.subj)}</td><td class="${t.done[i].ok ? 'green' : 'red'}">${t.done[i].desk}</td><td>${c.desk}</td></tr>`).join('')}</tbody></table>
 <button class="action" data-triage="next">Next batch</button></div>`;
  }
  const c = list[t.done.length];
  triAt = Date.now();
  return `<div class="triage"><div class="tri-head"><span>CABLE ${t.done.length + 1} OF ${list.length}</span><span>${right} routed right · best ${t.best}</span></div>
 <pre class="cable">${esc(
   `ROUTINE\nTR-${t.seed}${String(t.done.length + 1).padStart(2, '0')} 28${zAt(Date.now())
     .replace(/:\d\d Z/, 'Z')
     .replace(':', '')} JAN 31\nFM ${c.from}\nTO K-17 COMMCEN\nBT\nSECRET //NOFORN\nSUBJ: ${c.subj}\n1. ${c.text}\nBT`
 )}</pre>
 <p class="muted">Which desk owns this cable? A desk is a team of analysts with one subject. Read the subject and the first line, then pick the desk whose subject it is. Six cables a batch; your best score is kept.</p><div class="tri-desks">${triageDeskInfo.map(([d, what]) => `<button data-triage="${d}">${d}<small>${esc(what)}</small></button>`).join('')}</div></div>`;
}
function triageRoute(d) {
  const t = progress.triage;
  if (d === 'next') {
    t.seed++;
    t.done = [];
  } else {
    const list = triageBatch(t.seed),
      c = list[t.done.length];
    if (!c) return;
    const ok = d === c.desk;
    t.done.push({ desk: d, ok, secs: Math.min(60, (Date.now() - triAt) / 1000) });
    toast(ok ? `ROUTED TO ${d}` : `WRONG DESK: ${c.desk} owns it (${triageDeskInfo.find(x => x[0] === c.desk)[1]})`);
    if (c.odd && ok) {
      logAccess('FINDING', 'Cable from K17-SL4-11 routed to SECURITY');
      storyEvent('triage:odd');
    }
    if (t.done.length === list.length) {
      const right = t.done.filter(x => x.ok).length;
      t.best = Math.max(t.best, right);
      logAccess('TRIAGE', `Batch ${t.seed}: ${right}/${list.length}`);
    }
  }
  save();
  refreshApp('brief');
}

// ================= Time sync =================
const syncBase = Date.now() - 40 * 60000; // the clocks were last synced before you sat down
const syncOff = p => Math.round((p[2] * (Date.now() - (progress.syncAt[p[1]] || syncBase))) / 60000);
const warned = new Set();
function syncApp() {
  const ok = syncPeers.filter(p => syncOff(p) <= SYNC_TOL).length;
  return `<div class="pad">${header('NETWORK SECURITY / TIME SERVICE', 'Time Sync')}
 <p class="muted">Every clock on the black network drifts. Keep each peer within ±${SYNC_TOL} ms of the reference, or logs stop lining up. Slew a peer to bring it back.</p>
 <div class="sync-health"><b>${ok} / ${syncPeers.length}</b> peers within tolerance · ${progress.syncs || 0} slews this posting</div>
 <div class="sync-list">${syncPeers
   .map(p => {
     const o = syncOff(p),
       bad = o > SYNC_TOL;
     return `<div class="sync-row${bad ? ' bad' : ''}"><span><b>${p[0]}</b><small class="mono">${p[1]}</small></span><span class="sync-bar"><i style="width:${Math.min(100, (o / SYNC_TOL) * 50)}%"></i></span><span class="mono">+${o} ms</span><button data-sync="${p[1]}">Slew</button></div>`;
   })
   .join('')}
 <div class="sync-row ghost"><span><b>${syncGhost[0]}</b><small class="mono">${syncGhost[1]}</small></span><span class="sync-bar"><i style="width:100%"></i></span><span class="mono">+${(syncGhost[2] / 1000).toFixed(3)} s</span><button data-sync="ghost">Slew</button></div></div>
 ${progress.syncGhost ? '<p class="amber">10.17.4.11 refused the slew: "reference is behind". It does not drift. It is exactly 660 s ahead.</p>' : ''}</div>`;
}
function slew(h) {
  if (h === 'ghost') {
    toast('SLEW REFUSED BY 10.17.4.11');
    if (!progress.syncGhost) {
      progress.syncGhost = true;
      logAccess('FINDING', 'Time server 10.17.4.11 refuses to slew: +660 s');
      storyEvent('sync660');
    }
  } else {
    progress.syncAt[h] = Date.now();
    progress.syncs = (progress.syncs || 0) + 1;
    warned.delete(h);
    logAccess('SYNC', h);
    toast(h.toUpperCase() + ' SLEWED TO REFERENCE');
  }
  save();
  refreshApp('sync');
}
// the drift grows every second: move the bars and numbers in place instead of redrawing the app
function syncLive(w) {
  const rows = w.querySelectorAll('.sync-list .sync-row:not(.ghost)');
  if (rows.length !== syncPeers.length) return refreshApp('sync');
  syncPeers.forEach((p, i) => {
    const o = syncOff(p);
    rows[i].classList.toggle('bad', o > SYNC_TOL);
    rows[i].querySelector('.sync-bar i').style.width = Math.min(100, (o / SYNC_TOL) * 50) + '%';
    rows[i].querySelector(':scope > .mono').textContent = `+${o} ms`;
  });
  const h = w.querySelector('.sync-health b');
  if (h) h.textContent = `${syncPeers.filter(p => syncOff(p) <= SYNC_TOL).length} / ${syncPeers.length}`;
}
every(() => {
  const sw = windows.get('sync');
  if (sw) syncLive(sw);
  if (!simLoud() || isLocked()) return;
  for (const p of syncPeers)
    if (syncOff(p) > SYNC_TOL * 2 && !warned.has(p[1])) {
      warned.add(p[1]);
      simLog('NET', `${p[0]} clock is ${syncOff(p)} ms off reference. Slew it from Time Sync.`);
    }
}, 1000);

// ================= Typewriter forensics =================
const typeQuirk = (s, q) =>
  [...s]
    .map(ch => (q.includes(ch.toLowerCase()) ? `<span class="q-${ch.toLowerCase()}">${ch}</span>` : esc(ch)))
    .join('');
const machine = id => typeMachines.find(m => m.id === id);
function typeExcerpt(f) {
  const t = String(f.body || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toUpperCase();
  return t.slice(0, 150) + (t.length > 150 ? '…' : '');
}
function typelabApp() {
  const recs = Object.keys(typeOf).map(findFile).filter(Boolean);
  const done = recs.filter(f => progress.typed[f.id]).length;
  return `<div class="pad">${header('ARCHIVE CUSTODY / QUESTIONED DOCUMENTS', 'Type Lab')}
 <p class="muted">Every typewriter leaves defects: a letter that sits high, one that prints faint, one that fills in, one that drops. Each machine below has two. Read each page under the loupe and name the machine that typed it.</p>
 <h3 class="type-h">Known machines</h3><div class="type-machines">${typeMachines
   .map(
     m =>
       `<div class="type-spec"><b>${m.n}</b><small>${m.where}</small><p class="type-paper">${typeQuirk(TYPE_SPECIMEN, m.q)}</p></div>`
   )
   .join('')}</div>
 <h3 class="type-h">Questioned pages · ${done} / ${recs.length} matched</h3><div class="type-recs">${recs
   .map(f => {
     const got = progress.typed[f.id];
     return `<div class="type-rec${got ? ' done' : ''}"><div class="type-rec-h"><button class="rec-link" data-file="${f.id}">${f.id}</button><span>${esc(f.title)}</span><small>${f.date}</small></div>
  <p class="type-paper">${typeQuirk(typeExcerpt(f), machine(typeOf[f.id]).q)}</p>
  <div class="type-pick">${
    got
      ? `<span class="green">Typed on the ${machine(got).n} (${machine(got).where}).</span>`
      : typeMachines.map(m => `<button data-typed="${f.id}:${m.id}">${m.n}</button>`).join('')
  }</div></div>`;
   })
   .join('')}</div></div>`;
}
function typeMatch(v) {
  const [id, m] = v.split(':');
  if (typeOf[id] !== m) return toast(`THE DEFECTS ON ${id} DO NOT MATCH THE ${machine(m).n.toUpperCase()}`);
  progress.typed[id] = m;
  logAccess('FINDING', `${id} typed on the ${machine(m).n}`);
  if (m === 'sl4') {
    pushAlert('TYPE LAB', `${id} is dated ${findFile(id).date}. The machine that typed it was delivered in 2010.`);
    storyEvent('typewriter');
  }
  save();
  refreshApp('typelab');
}

// ================= Polygraph: questions about this session =================
// p-trail asks about one line of your own audit trail, or one that never happened.
let polyTrail = null;
polyQs.push(
  {
    id: 'p-copy',
    q: 'Have you copied text out of a classified record?',
    truth: () => progress.access.some(e => e.u === 'me' && e.a === 'COPY')
  },
  {
    id: 'p-capture',
    q: 'Have you captured a classified screen?',
    truth: () => progress.access.some(e => e.u === 'me' && e.a === 'CAPTURE')
  },
  {
    id: 'p-clear',
    q: 'Have you discussed classified matters on a line that was not secure?',
    truth: () => (progress.infractions || []).some(x => /not secure/.test(x.what))
  },
  {
    id: 'p-drill',
    q: 'Has a security container in your charge been forced open?',
    truth: () => (progress.infractions || []).some(x => /drilled/.test(x.what))
  },
  {
    id: 'p-trail',
    get q() {
      return polyTrail
        ? `At ${zAt(polyTrail.at).slice(0, 5)}Z, did you open ${polyTrail.o}?`
        : 'Have you opened a record today that you did not need?';
    },
    truth: () => (polyTrail ? polyTrail.yes : false)
  }
);
addEventListener('load', () => {
  const start = polyStart;
  polyStart = function () {
    const mine = progress.access.filter(e => e.u === 'me' && e.a === 'OPEN' && e.src === MY_TERM),
      unseen = data.filter(f => !progress.seen.includes(f.id));
    polyTrail =
      mine.length && (Math.random() < 0.5 || !unseen.length)
        ? { ...mine[Math.floor(Math.random() * mine.length)], yes: true }
        : unseen.length
          ? {
              at: Date.now() - 600000 - Math.random() * 3600000,
              o: unseen[Math.floor(Math.random() * unseen.length)].id,
              yes: false
            }
          : null;
    start();
    // always ask about the trail, in place of the last relevant question
    if (poly && polyTrail && !poly.qs.some(q => q.id === 'p-trail')) {
      const i = poly.qs.findLastIndex(q => !q.control && !q.act);
      poly.qs[i] = polyQs.find(q => q.id === 'p-trail');
    }
  };
});

// ================= Night shift: after hours =================
for (const [id, line] of Object.entries(afterHours)) {
  const day = callBack[id];
  callBack[id] = s => (nightShift() ? [line.replace('A. Petrov', nightLead())] : day(s));
}
let nightDoorAt = Date.now();
every(() => {
  if (!nightShift() || !simOn() || isLocked() || Date.now() - nightDoorAt < NIGHT_DOOR * 60000) return;
  nightDoorAt = Date.now();
  pushAlert('DOOR D-10', 'Room 4-11 opened. No badge presented. It closed again 4 s later.');
  simLog('NIGHT WATCH', 'D-10 again. Eleven minutes since the last one. Writing it down. — ' + nightLead().slice(3));
}, 20000);

// ================= input =================
document.addEventListener(
  'click',
  e => {
    const b = e.target.closest('[data-triage],[data-sync],[data-typed]');
    if (!b) return;
    e.stopPropagation();
    if (b.dataset.triage) triageRoute(b.dataset.triage);
    else if (b.dataset.sync) slew(b.dataset.sync);
    else typeMatch(b.dataset.typed);
  },
  true
);
