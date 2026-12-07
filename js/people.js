// Personnel Directory and Access Log. Data: js/data/people.js.
// The Access Log mixes your own actions (saved) with staff activity generated from the clock,
// so it is the same on every reload. As the story moves on, op-47-8 starts showing up in it,
// some entries are stamped 11 minutes ahead, and your own opens get logged twice.
// Loaded before js/app.js; uses its helpers (esc, header, findFile, openApp…) only when called.

const person = id => people.find(p => p.id === id);
const visiblePeople = () => people.filter(p => !p.stage || stage() >= p.stage);
const initials = n =>
  n
    .replace(/^(Dr|Cmdr)\.\s*/, '')
    .split(/[\s.-]+/)
    .filter(Boolean)
    .map(w => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
function staffBadge(p, big) {
  const h = hash(p.id) % 360,
    cls = p.clearance.startsWith('TS') ? 'ts' : p.clearance === 'SECRET' ? 's' : 'u';
  return `<div class="badge${big ? ' big' : ''}" style="--h:${h}"><div class="badge-top">AEGIS</div><div class="badge-face">${esc(p.id === 'op478' ? '??' : initials(p.name))}</div><div class="badge-cls cls-${cls}">${esc(p.clearance.split('//').slice(0, 2).join('//'))}</div></div>`;
}

// ---------- Access Log ----------
Object.assign(progress, { access: [] }, { ...progress });
const MY_TERM = 'K17-WS-0614';
const zAt = ms => new Date(ms).toISOString().slice(11, 19) + ' Z';
function logAccess(a, o, extra = {}) {
  progress.access.unshift({ at: Date.now(), u: 'me', a, o, src: MY_TERM, ...extra });
  // from stage 2, every record you open is logged a second time, eleven minutes earlier, by a terminal nobody owns
  if (a === 'OPEN' && stage() >= 2)
    progress.access.unshift({
      at: Date.now() - 660000,
      u: 'me',
      a,
      o,
      src: 'INDEX-2 / UNREGISTERED',
      flag: 'Logged 660 s before it happened'
    });
  progress.access = progress.access.slice(0, 150);
  save();
  refreshApp('accesslog');
}
function auditEvent(ev) {
  const [k, v] = String(ev).split(':');
  if (k === 'open') logAccess('OPEN', v);
  else if (k === 'unlock') logAccess('UNSEAL', v);
  else if (k === 'theory') logAccess('BOARD', v);
  else if (k === 'start' && !sessionStorage.getItem('aegis-login')) {
    try {
      sessionStorage.setItem('aegis-login', '1');
    } catch (e) {}
    logAccess('LOGIN', 'K-17 / SESSION');
  }
}
// Staff activity: one possible entry per 3-minute slot, chosen by hashing the slot number.
const OP478_OBJECTS = ['FO-033', 'OP-011', 'PC-208', 'LG-016', 'FO-038', 'AE-021'];
function staffEntries(hours = 3) {
  const out = [],
    slot = 180000,
    now = Date.now(),
    ids = Object.keys(auditHabits);
  for (let t = Math.floor(now / slot) * slot; t > now - hours * 3600000; t -= slot) {
    const h = hash('slot' + t);
    if (h % 3 === 0) continue;
    const at = t + ((h >>> 4) % slot);
    if (at > now) continue;
    if (stage() >= 1 && h % 17 === 0) {
      out.push({
        at: at + 660000,
        u: 'op478',
        a: ['SIGN', 'WRITE', 'SCHEDULE'][h % 3],
        o: OP478_OBJECTS[(h >>> 8) % OP478_OBJECTS.length],
        src: stage() >= 3 ? 'k17-sl4-11' : 'UNRESOLVED',
        flag: 'Timestamp 660 s ahead of the network clock'
      });
      continue;
    }
    const who = ids[(h >>> 6) % ids.length],
      pre = auditHabits[who],
      pool = data.filter(f => pre.some(p => f.id.startsWith(p + '-')));
    if (!pool.length) continue;
    const f = pool[(h >>> 10) % pool.length],
      a = (h >>> 3) % 11 === 0 ? 'PRINT' : (h >>> 3) % 7 === 0 ? 'QUERY' : 'OPEN';
    out.push({ at, u: who, a, o: f.id, src: 'K17-WS-0' + (10 + (hash(who) % 80)) });
  }
  return out;
}
let auditFilter = 'all';
function auditRows() {
  const mine = progress.access.map(e => ({ ...e }));
  let all = [...mine, ...staffEntries()].sort((a, b) => b.at - a.at);
  if (auditFilter === 'me') all = all.filter(e => e.u === 'me');
  if (auditFilter === 'flag') all = all.filter(e => e.flag);
  return all.slice(0, 160);
}
function accessLogText(n = 10) {
  return auditRows()
    .slice(0, n)
    .map(
      e =>
        `${zAt(e.at)}  ${(e.u === 'me' ? 'A-7742-06' : person(e.u)?.name || e.u).padEnd(16).slice(0, 16)} ${e.a.padEnd(8)} ${e.o}${e.flag ? '  ⚠' : ''}`
    )
    .join('\n');
}
function accessLogApp() {
  const rows = auditRows(),
    who = u =>
      u === 'me'
        ? '<b>A-7742-06</b> <small>(you)</small>'
        : u === 'op478'
          ? '<b class="red">op-47-8</b>'
          : `<button class="rec-link" data-person="${u}">${esc(person(u)?.name || u)}</button>`;
  const obj = o => (findFile(o) ? `<button class="rec-link" data-file="${esc(o)}">${esc(o)}</button>` : esc(o));
  return `<div class="pad">${header('SECURITY / AUDIT TRAIL', 'Access Log')}<p class="muted">Every read, print and change on the K-17 archive is logged with the user and terminal. Your own session is logged too.</p>
 <div class="toolbar apptabs">${[
   ['all', 'All activity'],
   ['me', 'My session'],
   ['flag', 'Anomalies']
 ]
   .map(([k, n]) => `<button data-audit="${k}" class="${auditFilter === k ? 'on' : ''}">${n}</button>`)
   .join('')}<span class="muted">${rows.length} entries · last 3 hours</span></div>
 <div class="archive-list audit-list"><table><thead><tr><th>Time</th><th>User</th><th>Action</th><th>Object</th><th>Terminal</th></tr></thead><tbody>${rows.map(e => `<tr class="${e.flag ? 'flag' : ''}${e.u === 'me' ? ' mine' : ''}"><td>${zAt(e.at)}${e.at > Date.now() ? ' <span class="amber" title="In the future">▲</span>' : ''}</td><td>${who(e.u)}</td><td>${esc(e.a)}</td><td>${obj(e.o)}${e.flag ? `<small class="amber">⚠ ${esc(e.flag)}</small>` : ''}</td><td>${esc(e.src)}</td></tr>`).join('') || '<tr><td colspan="5" class="muted">No entries.</td></tr>'}</tbody></table></div></div>`;
}

// ---------- Personnel Directory ----------
let personSel = '',
  peopleView = 'list';
function mentions(p) {
  if (p.self) return [];
  const re = new RegExp(`(?<![\\w-])${reEsc(p.find)}(?![\\w-])`);
  return data
    .filter(
      f =>
        f.id !== p.pr &&
        re.test([f.title, f.subject, f.body, f.evidence, f.assessment, f.lore || '', f.annex || ''].join(' '))
    )
    .slice(0, 14);
}
function dossier(p) {
  const boss = person(p.boss),
    reports = visiblePeople().filter(x => x.boss === p.id),
    m = mentions(p);
  const reads = p.self ? readInRules() : p.reads,
    acts = staffEntries()
      .filter(e => e.u === p.id)
      .slice(0, 5);
  return `<div class="dossier">${staffBadge(p, true)}<div class="dossier-main"><div class="label">${esc(p.desk)} · ${esc(p.site)}</div><h2>${esc(p.name)}</h2><p class="muted">${esc(p.role)}</p>
 ${spec([
   ['Clearance', p.clearance],
   ['Read-ins', reads.length ? reads.join(', ') : 'None'],
   ['Reports to', boss ? boss.name : p.id === 'arendt' ? 'Inspector General (off-site)' : '—']
 ])}
 <p>${esc(p.note)}</p>
 <div class="toolbar">${p.pr && findFile(p.pr) ? `<button data-file="${p.pr}">Personnel record ${p.pr}</button>` : ''}${boss ? `<button data-person="${boss.id}">↑ ${esc(boss.name)}</button>` : ''}${p.self ? '' : `<button data-wpin="person:${p.id}">${progress.pins.some(x => x.id === 'person:' + p.id) ? 'On the board ✓' : 'Pin to board'}</button>`}</div></div></div>
 ${reports.length ? `<h3>Direct reports</h3><div class="people-chips">${reports.map(r => `<button data-person="${r.id}">${esc(r.name)} <small>${esc(r.desk)}</small></button>`).join('')}</div>` : ''}
 ${m.length ? `<h3>Appears in ${m.length}${m.length === 14 ? '+' : ''} records</h3><div class="related-records">${m.map(f => `<button data-file="${f.id}"><span class="related-id">${f.id}</span><span>${esc(f.title)}</span><small>${esc(f.folder.replaceAll('_', ' '))}</small></button>`).join('')}</div>` : ''}
 ${acts.length ? `<h3>Recent archive activity</h3><div class="mini-log">${acts.map(e => `<div><small>${zAt(e.at)}</small> ${esc(e.a)} <button class="rec-link" data-file="${e.o}">${e.o}</button></div>`).join('')}</div>` : ''}`;
}
function orgTree(id, depth = 0) {
  const p = person(id);
  const kids = visiblePeople().filter(x => x.boss === id);
  return `<li><button data-person="${id}" class="org-node${p.self ? ' self' : ''}${id === 'op478' ? ' ghost' : ''}">${staffBadge(p)}<span><b>${esc(p.name)}</b><small>${esc(p.role)}</small></span></button>${kids.length ? `<ul>${kids.map(k => orgTree(k.id, depth + 1)).join('')}</ul>` : ''}</li>`;
}
function peopleApp() {
  const list = visiblePeople();
  const p = person(personSel);
  const tabs = `<div class="toolbar apptabs"><button data-pview="list" class="${peopleView === 'list' ? 'on' : ''}">Directory</button><button data-pview="org" class="${peopleView === 'org' ? 'on' : ''}">Org chart</button><span class="muted">${list.length} staff · K-17 and outstations</span></div>`;
  if (peopleView === 'org')
    return `<div class="pad">${header('PERSONNEL SECURITY / DIRECTORY', 'Personnel Directory')}${tabs}<ul class="org">${list
      .filter(x => !x.boss || !person(x.boss))
      .map(x => orgTree(x.id))
      .join('')}</ul></div>`;
  return `<div class="pad">${header('PERSONNEL SECURITY / DIRECTORY', 'Personnel Directory')}${tabs}<div class="people-split"><div class="people-list">${list.map(x => `<button data-person="${x.id}" class="${x.id === personSel ? 'on' : ''}">${staffBadge(x)}<span><b>${esc(x.name)}</b><small>${esc(x.role)}</small></span></button>`).join('')}</div><div class="people-view">${p ? dossier(p) : '<p class="muted">Select someone to open their dossier.</p>'}</div></div></div>`;
}
function openPerson(id) {
  if (!person(id)) return;
  personSel = id;
  peopleView = 'list';
  if (windows.get('people')) refreshApp('people');
  else openApp('people');
  const w = windows.get('people');
  if (w) {
    focus?.(w);
    const v = w.querySelector('.people-view');
    if (v && isPhone()) v.scrollIntoView({ block: 'start' });
  }
}
function personByName(surname) {
  return people.find(p => p.find === surname);
}

document.addEventListener(
  'click',
  e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.person) {
      e.stopPropagation();
      openPerson(b.dataset.person);
      return;
    }
    if (b.dataset.pview) {
      peopleView = b.dataset.pview;
      refreshApp('people');
      return;
    }
    if (b.dataset.audit) {
      auditFilter = b.dataset.audit;
      refreshApp('accesslog');
      return;
    }
  },
  true
);
setInterval(() => {
  const w = windows.get('accesslog');
  if (!document.hidden && w && auditFilter !== 'me' && w.querySelector('.body').scrollTop < 10) refreshApp('accesslog');
}, 30000);
