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
  const face = portraits.includes(p.id)
    ? `<img src="img/people/${p.id}.jpg" alt="${esc(p.name)}" loading="lazy">`
    : esc(p.id === 'op478' ? '??' : initials(p.name));
  return `<div class="badge${big ? ' big' : ''}${portraits.includes(p.id) ? ' photo' : ''}" style="--h:${h}"><div class="badge-top">AEGIS</div><div class="badge-face">${face}</div>${p.self ? rankPips() : ''}<div class="badge-cls cls-${cls}">${esc(p.clearance.split('//').slice(0, 2).join('//'))}</div></div>`;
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
    if (spyExporting() && h % 13 === 1) {
      out.push({
        at,
        u: 'petrov',
        a: 'EXPORT',
        o: 'FCST-' + (100 + (h % 900)),
        src: 'K17-WS-031',
        flag: 'Export to removable media'
      });
      continue;
    }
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
    if (who === 'petrov' && petrovGone()) continue;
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
// The personnel file: File (who they are), Record (what you have on them), Notes (yours, and a report to Security).
let dosTab = 'file';
Object.assign(progress, { pnotes: {}, pflags: {} }, { ...progress });
function dossier(p) {
  const boss = person(p.boss),
    reports = visiblePeople().filter(x => x.boss === p.id),
    m = mentions(p);
  const reads = p.self ? readInRules() : p.reads,
    acts = staffEntries()
      .filter(e => e.u === p.id)
      .slice(0, 5);
  const onShift = typeof tpiAwake === 'function' && !p.self && p.desk !== 'RETIRED' ? tpiAwake(p.id) : null;
  const head = `<div class="dossier">${staffBadge(p, true)}<div class="dossier-main"><div class="label">PERSONNEL FILE · ${esc(p.desk)} · ${esc(p.site)}</div><h2>${esc(p.name)}</h2><p class="muted">${esc(p.role)}</p>
 ${spec([
   ['Badge', p.self ? 'A-7742-06' : 'K17-' + String((hash('badge' + p.id) % 90000) + 10000)],
   ...(p.self
     ? [
         ['Case rank', ranks[progress.rank].name],
         ['Duty grade', DUTY[dutyGrade()].name],
         ...(spyOut() ? [['Works for', 'The Board (on no Directorate list). Arendt does not know.']] : [])
       ]
     : []),
   ...(Object.values(QUALS).some(d => d.mentor === p.id) ? [['As your mentor', trustWord(trustOf(p.id))]] : []),
   ['Extension', typeof ext === 'function' && !p.self ? ext(p.id) : '—'],
   ['Clearance', p.clearance],
   ['Read-ins', reads.length ? reads.join(', ') : 'None'],
   ['Reports to', boss ? boss.name : p.id === 'arendt' ? 'Inspector General (off-site)' : '—'],
   ...(onShift === null ? [] : [['Now', onShift ? 'On shift' : 'Off shift']])
 ])}
 <div class="toolbar">${p.pr && findFile(p.pr) ? `<button data-file="${p.pr}">Personnel record ${p.pr}</button>` : ''}${boss ? `<button data-person="${boss.id}">↑ ${esc(boss.name)}</button>` : ''}${p.self ? '' : `<button data-wpin="person:${p.id}">${progress.pins.some(x => x.id === 'person:' + p.id) ? 'On the board ✓' : 'Pin to board'}</button>`}${!p.self && typeof dial === 'function' && !['RETIRED', 'DETAINED'].includes(p.desk) ? `<button data-dialp="${p.id}">☎ Call</button>` : ''}</div></div></div>`;
  const tabs = p.self
    ? ''
    : `<div class="toolbar apptabs dos-tabs">${[
        ['file', 'File'],
        ['record', 'What you have'],
        ['notes', 'Notes' + (progress.pnotes[p.id] ? ' •' : '')]
      ]
        .map(([k, n]) => `<button data-dostab="${k}" class="${dosTab === k ? 'on' : ''}">${n}</button>`)
        .join('')}</div>`;
  const tab = p.self ? 'file' : dosTab;
  let body = '';
  if (tab === 'file')
    body = `<p class="dos-note">${esc(p.note)}</p>
 ${reports.length ? `<h3>Direct reports</h3><div class="people-chips">${reports.map(r => `<button data-person="${r.id}">${esc(r.name)} <small>${esc(r.desk)}</small></button>`).join('')}</div>` : ''}
 ${m.length ? `<h3>Appears in ${m.length}${m.length === 14 ? '+' : ''} records</h3><div class="related-records">${m.map(f => `<button data-file="${f.id}"><span class="related-id">${f.id}</span><span>${esc(f.title)}</span><small>${esc(f.folder.replaceAll('_', ' '))}</small></button>`).join('')}</div>` : ''}
 ${acts.length ? `<h3>Recent archive activity</h3><div class="mini-log">${acts.map(e => `<div><small>${zAt(e.at)}</small> ${esc(e.a)} <button class="rec-link" data-file="${e.o}">${e.o}</button></div>`).join('')}</div>` : ''}`;
  if (tab === 'record') body = dossierRecord(p);
  if (tab === 'notes') {
    const f = progress.pflags[p.id];
    body = `<h3>Your notes</h3><textarea class="dos-notes" data-pnote="${p.id}" placeholder="Only you can read these. They are saved as you type.">${esc(progress.pnotes[p.id] || '')}</textarea>
 <h3>Report a concern</h3>${
   f
     ? `<p class="dos-flag">Reported to the Security Office ${esc(f.at)}: <b>${esc(f.why)}</b>.${f.reply ? ` <span class="muted">Quill: “${esc(f.reply)}”</span>` : ' <span class="muted">Awaiting the Office.</span>'}</p>`
     : `<p class="muted small">Behaviour that worries you goes to the Security Office, not to the person. A report is logged under your name; an unfounded one counts against your judgement.</p><div class="toolbar">${DOS_CONCERNS.map(c => `<button data-pflag="${p.id}" data-why="${esc(c)}">${esc(c)}</button>`).join('')}</div>`
 }`;
  }
  return head + tabs + body;
}
const DOS_CONCERNS = [
  'Was where they should not be',
  'Contradicts the record',
  'Asked about a compartment',
  'Contact outside the directory'
];
// what you have gathered on them yourself: door swipes, calls, statements, staff examination
function dossierRecord(p) {
  const sw =
      typeof doorRows === 'function'
        ? doorRows()
            .filter(r => r.who === p.id)
            .slice(0, 6)
        : [],
    dname = id => (typeof doors !== 'undefined' && doors.find(d => d.id === id)?.name) || id,
    calls = progress.calls.filter(c => c.who === p.id).slice(0, 6),
    st = typeof confront !== 'undefined' ? (confront[p.id] || []).filter(x => progress.statements.includes(x.id)) : [],
    ex = (typeof staffExams !== 'undefined' && staffExams[p.id]) || null,
    got = (progress.staffEx || {})[p.id] || [];
  const sec = (t, html, empty) => `<h3>${t}</h3>${html || `<p class="muted small">${empty}</p>`}`;
  return [
    sec(
      'Badge swipes today',
      sw.length &&
        `<div class="mini-log">${sw.map(r => `<div><small>${esc(r.ahead ? zAt(r.t) + ' (ahead)' : zAt(r.t))}</small> ${esc(r.door)} ${esc(dname(r.door))} <b class="${r.res === 'DENIED' ? 'red' : ''}">${esc(r.res)}</b>${progress.doorFlags.includes(r.anom) ? ' <i class="sec-chip req">FLAGGED</i>' : ''} ${evPinBtn('swipe', p.name + ' · ' + r.door + ' ' + dname(r.door), zAt(r.t) + ' · ' + r.res, '2031-01-28 ' + zAt(r.t).slice(0, 5), r.anom || '')}</div>`).join('')}</div>`,
      'No swipes on the log today.'
    ),
    sec(
      'Calls with you',
      calls.length &&
        `<div class="mini-log">${calls.map(c => `<div><small>${esc(c.at)}</small> ${c.dir === 'out' ? 'You called' : 'Called you'} · ${esc(c.st)}${c.dur ? ' · ' + c.dur + ' s' : ''} ${evPinBtn('call', (c.dir === 'out' ? 'You called ' : 'Call from ') + p.name, c.at + ' · ' + c.st, '2031-01-28 ' + String(c.at).slice(0, 5))}</div>`).join('')}</div>`,
      'You have not spoken on the secure phone.'
    ),
    sec(
      'Statements',
      st.length &&
        st
          .map(
            x =>
              `<blockquote class="dos-quote"><small>${esc(x.label)} ${evPinBtn('stmt', p.name + ': ' + x.label, x.them.join(' ').slice(0, 140), '', 'stmt:' + x.id)}</small>${esc(x.them.join(' '))}</blockquote>`
          )
          .join(''),
      typeof confront !== 'undefined' && confront[p.id]
        ? 'Put evidence to them on a call to take a statement.'
        : 'No statements on file.'
    ),
    ex
      ? sec(
          'Staff examination',
          got.filter(Boolean).length &&
            `<p>${got.filter(Boolean).length} of ${ex.length} answers marked in the Polygraph Suite.</p>`,
          'Not examined yet: Polygraph Suite → Staff.'
        )
      : ''
  ].join('');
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
    if (b.dataset.dostab) {
      dosTab = b.dataset.dostab;
      refreshApp('people');
      return;
    }
    if (b.dataset.dialp) return dial(b.dataset.dialp);
    if (b.dataset.pflag) return reportConcern(b.dataset.pflag, b.dataset.why);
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
every(() => {
  const w = windows.get('accesslog');
  if (!document.hidden && w && auditFilter !== 'me' && w.querySelector('.body').scrollTop < 10) refreshApp('accesslog');
}, 30000);

// A concern goes to the Security Office; Quill answers after a while, by what the record shows.
function reportConcern(id, why) {
  const p = person(id);
  progress.pflags[id] = { at: zNow(), why };
  logAccess('REPORT', 'Concern: ' + p.name, { src: 'SECURITY OFFICE', flag: why });
  save();
  refreshApp('people');
  setTimeout(() => {
    const founded =
      id === 'op478' ||
      (id === 'voss' && progress.doorFlags.includes('a-voss')) ||
      (id === 'rusk' && why === 'Asked about a compartment') ||
      (id === 'petrov' && why === 'Contradicts the record');
    progress.pflags[id].reply = founded
      ? id === 'op478'
        ? 'You are not the first to report that slot. You are the first to get an answer: it is under review.'
        : 'Noted, and it matches what else we hold. Thank you.'
      : 'Noted. I found nothing to support it. Be sure before you report a colleague.';
    if (!founded) progress.pflags[id].unfounded = true;
    save();
    pushAlert('SECURITY OFFICE', `Your report on ${p.name}: ${progress.pflags[id].reply}`);
    refreshApp('people');
  }, 20000);
}
document.addEventListener('input', e => {
  const t = e.target.closest('[data-pnote]');
  if (!t) return;
  progress.pnotes[t.dataset.pnote] = t.value;
  save();
});
