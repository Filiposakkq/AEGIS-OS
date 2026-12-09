// Debug panel, for testing only. Off for players: open the game with ?debug to turn it on (?debug=0 turns it off).
// A DBG button opens: the live state, jumps (open sealed records, finish acts, set rank and stations),
// data checks (broken record links, unknown story events, missing apps and images) and the page errors.
// debugChecks() is also run by tests/debug.test.js, which fails on any problem it reports.
const DBG_ERR = [];
addEventListener('error', e => DBG_ERR.push(`${e.message} (${(e.filename || '').split('/').pop()}:${e.lineno})`));
addEventListener('unhandledrejection', e => DBG_ERR.push('promise: ' + (e.reason?.message || e.reason)));
try {
  const m = location.search.match(/[?&]debug(=0)?/);
  if (m) m[1] ? localStorage.removeItem('aegis-debug') : localStorage.setItem('aegis-debug', '1');
} catch (e) {}

// every global function's source, to find which story events the code can fire
const dbgSrc = () =>
  Object.keys(window)
    .map(k => {
      try {
        return typeof window[k] === 'function' ? String(window[k]) : '';
      } catch (e) {
        return '';
      }
    })
    .join('\n');
const DBG_ID = /(?<![\w-])(?!WS-)(?:[A-Z]{2}-\d{3}|0x0[0-3])\b/g;

// Problems in the game data, as plain sentences; [] when all is well.
// src: the game's script text (the test passes it; the panel fetches it, or falls back to the global functions).
function debugChecks(src = dbgSrc()) {
  const out = [],
    bad = (what, x) => out.push(what + (x === undefined ? '' : ': ' + x)),
    ids = new Set([...data, ...sealed].map(f => f.id));
  // records
  if (ids.size !== data.length + sealed.length) bad('duplicate record ids');
  const ref = (where, id) => ids.has(id) || bad(`${where} points to a missing record`, id);
  for (const f of data) {
    (f.related || []).forEach(id => ref(f.id + ' related', id));
    (f.photos || [f.photo].filter(Boolean)).forEach(k => pic(k) || bad(`${f.id} has an unknown photo`, k));
  }
  for (const [k, v] of Object.entries(crossLinks))
    (ref('crossLinks key', k), v.forEach(id => ref('crossLinks ' + k, id)));
  for (const o of [recordWhy, LORE_AT, EARLY]) Object.keys(o).forEach(k => ref('record note', k));
  // record ids written in any text the player reads
  const texts = [
    ['message', messages],
    ['story message', storyMessages],
    ['person', people],
    ['board case', boardCases],
    ['theory', theories],
    ['record', data],
    ['sealed record', sealed]
  ];
  for (const [what, list] of texts)
    for (const x of list)
      for (const id of JSON.stringify(x).match(DBG_ID) || [])
        ids.has(id) || bad(`${what} ${x.id || ''} mentions a missing record`, id);
  // story messages: unique ids, and an event the code really fires
  const sm = new Set(),
    // fired: storyEvent('x') and storyEvent('x' + …) / storyEvent(`x${…}`); an event passed on in a variable
    // counts when its name is written in quotes anywhere in the code
    fired = [...src.matchAll(/storyEvent\(\s*['"`]([^'"`$]+)(['"`]\s*\)?)?/g)].map(m =>
      m[2]?.endsWith(')') ? m[1] : m[1] + '*'
    );
  for (const s of storyMessages) {
    if (sm.has(s.id)) bad('duplicate story message id', s.id);
    sm.add(s.id);
    const ok =
      fired.some(f => f === s.on || (f.endsWith('*') && s.on.startsWith(f.slice(0, -1)))) || src.includes(`'${s.on}'`);
    if (!ok) bad(`story message ${s.id} waits for an event nothing fires`, s.on);
    const m = typeof s.msg === 'function' ? s.msg() : s.msg;
    if (!Array.isArray(m) || m.length < 4) bad(`story message ${s.id} is malformed`);
  }
  // apps
  for (const k of Object.keys(APP_ISSUE)) apps[k] || bad('APP_ISSUE names an unknown app', k);
  for (const a of ACTS)
    for (const st of a.steps) apps[st[2].split(':')[0]] || bad(`${a.name} step needs an unknown app`, st[2]);
  Object.keys(guideHow).forEach(k => apps[k] || bad('guideHow names an unknown app', k));
  for (const m of src.matchAll(/data-open=\\?["']([a-z0-9]+)|openApp\(\s*'([a-z0-9]+)'/g))
    apps[m[1] || m[2]] || bad('a link opens an unknown app', m[1] || m[2]);
  // each act's apps are issued by the time the act starts (rank from the sealed records it needs)
  for (const a of ACTS) {
    const open = a.after ? sealed.findIndex(s => s.id === a.after) + 1 : sealed.length,
      maxRank = ranks.reduce((r, k, i) => ((k.sealed || 0) <= open ? i : r), 0);
    for (const st of a.steps) {
      const need = APP_ISSUE[st[2].split(':')[0]];
      if (need?.rank > maxRank)
        bad(`${a.name}: ${apps[st[2].split(':')[0]][0]} needs rank ${ranks[need.rank].name}`, st[0]);
      if (need?.after > open) bad(`${a.name}: ${apps[st[2].split(':')[0]][0]} comes after more records`, st[0]);
    }
  }
  // people named in rosters exist
  const pid = new Set(people.map(x => x.id));
  [...NIGHT_CREW, ...callScript.map(c => c.who)].forEach(
    w => pid.has(w) || /^(op478|ext\d+|tape)$/.test(w) || bad('unknown person', w)
  );
  // ranks need no more sealed records than there are
  ranks.forEach(k => (k.sealed || 0) <= sealed.length || bad('rank needs too many sealed records', k.name));
  return out;
}
// images the game refers to that fail to load; resolves to a list of paths
function debugImages() {
  const all = new Set(
    (JSON.stringify([A, equipment, people]) + dbgSrc()).match(/img\/[\w\-./]+\.(?:jpg|png|webp|svg|gif)/g)
  );
  return Promise.all(
    [...all].map(
      src =>
        new Promise(ok => {
          const i = new Image();
          i.onload = () => ok('');
          i.onerror = () => ok(src);
          i.src = src;
        })
    )
  ).then(r => r.filter(Boolean));
}

// ---------- the panel ----------
function dbgJump(n) {
  // n sealed records open, the acts before them done, the rank and stations that go with them
  progress.open = sealed.slice(0, n).map(s => s.id);
  progress.induct = { on: false };
  const x = ACT();
  for (const a of ACTS) if (sealed.findIndex(s => s.id === a.before) < n && a.before) x.done[a.id] = true;
  const r = ranks.reduce((r, k, i) => ((k.sealed || 0) <= n ? i : r), 0);
  progress.rank = Math.max(progress.rank || 0, r);
  if (r >= 3 && !(progress.theories || []).length) progress.theories = [theories[0].id];
  save();
  location.reload();
}
function dbgHtml() {
  const a = actCur?.(),
    st = a && actStep?.(a);
  const row = (k, v) => `<tr><th>${k}</th><td>${esc(String(v))}</td></tr>`;
  return `<table class="dbg-t">${[
    row('rank', `${progress.rank || 0} ${ranks[progress.rank || 0]?.name}`),
    row('points', score()),
    row('sealed open', progress.open.join(' ') || 'none'),
    row('act', a ? `${a.id} · ${a.steps[st]?.[0] || 'done'}` : 'none'),
    row('acts done', Object.keys(ACT().done).join(' ') || 'none'),
    row('stations qualified', DUTY_DESKS.filter(k => Q(k).done).join(' ') || 'none'),
    row('read-ins', (progress.readins || []).join(' ') || 'none'),
    row('messages', progress.got.length + ' / ' + storyMessages.length),
    row('spy', progress.spy || 'not decided')
  ].join('')}</table>
  <div class="dbg-row"><b>Jump to</b>${sealed
    .map((s, i) => `<button data-dbg="jump" data-n="${i}">before ${s.id}</button>`)
    .join('')}<button data-dbg="jump" data-n="${sealed.length}">all open</button></div>
  <div class="dbg-row"><b>Do</b><button data-dbg="act">finish this act</button><button data-dbg="quals">qualify all stations</button><button data-dbg="rank">rank +1</button><button data-dbg="issue">issue all apps</button><button data-dbg="reset">reset save</button></div>
  <div class="dbg-row"><b>Checks</b><button data-dbg="check">run data checks</button></div>
  <pre class="dbg-out" id="dbgOut">${esc(DBG_ERR.length ? 'Page errors:\n' + DBG_ERR.join('\n') : 'No page errors.')}</pre>`;
}
function dbgPanel() {
  let w = document.getElementById('dbg');
  if (w) return w.remove();
  w = document.createElement('div');
  w.id = 'dbg';
  w.innerHTML = dbgHtml();
  document.body.append(w);
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-dbg]');
  if (!b) return;
  const k = b.dataset.dbg,
    show = t => (document.getElementById('dbgOut').textContent = t);
  if (k === 'open') return dbgPanel();
  if (k === 'jump') return dbgJump(+b.dataset.n);
  if (k === 'act') {
    const a = actCur();
    if (a) ACT().done[a.id] = true;
  }
  if (k === 'quals') DUTY_DESKS.forEach(d => (Q(d).done = true));
  if (k === 'rank') progress.rank = Math.min(ranks.length - 1, (progress.rank || 0) + 1);
  if (k === 'issue') ((settings.issue = 'all'), saveSettings());
  if (k === 'reset') return resetProgress();
  if (k === 'check') {
    show('Checking…');
    const files = [...document.scripts].map(s => s.src).filter(Boolean);
    return Promise.all(files.map(f => fetch(f).then(r => r.text())))
      .then(t => t.join('\n'))
      .catch(() => dbgSrc()) // file:// pages cannot fetch; code inside listeners is then not seen
      .then(src => Promise.all([debugChecks(src), debugImages()]))
      .then(([c, img]) => show([...c, ...img.map(s => 'image does not load: ' + s)].join('\n') || 'All checks pass.'));
  }
  save();
  document.getElementById('dbg').innerHTML = dbgHtml();
});
addEventListener('load', () => {
  let on = false;
  try {
    on = !!localStorage.getItem('aegis-debug');
  } catch (e) {}
  if (!on) return;
  const b = document.createElement('button');
  b.id = 'dbgBtn';
  b.dataset.dbg = 'open';
  b.textContent = 'DBG';
  document.body.append(b);
});
