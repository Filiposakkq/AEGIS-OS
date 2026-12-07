// Operator Handbook: explains markings, clearances, read-ins, abbreviations, record IDs, desks,
// apps and terminal commands. Data: js/data/guide.js, plus glossary/docTypes (js/data/glossary.js)
// and markings (js/records.js). Loaded before js/app.js; uses its helpers only when called.

let guideSec = 'start';
const GUIDE_SECTIONS = [
  ['start', 'Getting started'],
  ['marks', 'Classification markings'],
  ['access', 'Clearances & read-ins'],
  ['abbr', 'Abbreviations'],
  ['ids', 'Record IDs'],
  ['names', 'Programmes, places & people'],
  ['desks', 'Desks'],
  ['apps', 'Apps'],
  ['terminal', 'Terminal & keys']
];
const gRow = (q, html, cls = '') => `<div class="g-row ${cls}" data-q="${esc(q.toLowerCase())}">${html}</div>`;
const gTable = (rows, head) =>
  `<div class="g-table">${head ? `<div class="g-row g-th">${head.map(h => `<span>${h}</span>`).join('')}</div>` : ''}${rows.join('')}</div>`;
function guideSection(k) {
  if (k === 'start')
    return `<div class="g-cards">${guideStart.map(([t, x], i) => gRow(t + ' ' + x, `<b><i>${i + 1}</i>${esc(t)}</b><p>${esc(x)}</p>`, 'g-card')).join('')}</div>`;
  if (k === 'marks') {
    const lv = [
      ['u', 'UNCLASSIFIED', 'U', 'Public, or for official use only (FOUO).'],
      [
        'cui',
        'CUI',
        'CUI',
        'Controlled Unclassified Information: not classified, but protected by law or policy (here: medical privacy).'
      ],
      ['c', 'CONFIDENTIAL', 'C', 'Could cause damage if disclosed.'],
      ['s', 'SECRET', 'S', 'Could cause serious damage.'],
      ['ts', 'TOP SECRET', 'TS', 'Could cause exceptionally grave damage.'],
      ['sap', 'TOP SECRET//SAR', 'TS//SAR', 'Top Secret, and only for people read into the programme by name.'],
      ['eo', 'TOP SECRET//EYES ONLY', 'TS//EO', 'Named readers only. No copies.']
    ];
    return `<p class="muted">Every page and every paragraph carries a marking. The colour tells you the level at a glance.</p>
  ${gTable(lv.map(([c, w, p, t]) => gRow(w + ' ' + p + ' ' + t, `<span><i class="cls-tag cls-${c}">${p}</i></span><span><b>${w}</b></span><span>${esc(t)}</span>`)))}
  <h3>Reading a banner</h3><div class="g-anatomy">${[
    ['TOP SECRET', 'Level'],
    ['TK', 'Control system (imagery)'],
    ['GATEWAY', 'Compartment'],
    ['NOFORN/IMCON', 'Dissemination controls']
  ]
    .map(([a, b], i) => `${i ? '<em>//</em>' : ''}<span><b>${a}</b><small>${b}</small></span>`)
    .join('')}</div>
  <p class="muted small">The level comes first, then control systems and compartments, then dissemination controls, separated by //. Several dissemination controls are joined by a single /, as in NOFORN/IMCON. A paragraph's portion mark, like <b>(TS//NF)</b>, uses the short forms.</p>
  <h3>Marking words</h3>${gTable(Object.entries(markingNotes).map(([w, t]) => gRow(w + ' ' + t, `<span><b>${esc(w)}</b></span><span>${esc(t.replace(/^[^:]+:\s*/, '').replace(/^./, c => c.toUpperCase()))}</span>`)))}`;
  }
  if (k === 'access')
    return `<p>A <b>clearance</b> says how secret a record you may read. A <b>read-in</b> says which compartments. You hold TOP SECRET // SCI, but a sealed annex in a compartment you are not read into stays withheld.</p>
  <h3>How you get read in</h3><div class="g-cards">${[
    [
      'Eligible',
      'SI and TK come with your billet. Others open as the review moves on, or after an approved access request.'
    ],
    ['Briefing', 'At the Security Office: read the indoctrination briefing, then answer three questions.'],
    ['Sign', 'Sign the nondisclosure agreement (AEGIS Form 4414) with your operator ID. You are read in.'],
    [
      'Request',
      'Not eligible? File an access request citing at least two records you have read that concern the compartment.'
    ]
  ]
    .map(([t, x], i) => gRow(t + ' ' + x, `<b><i>${i + 1}</i>${t}</b><p>${x}</p>`, 'g-card'))
    .join('')}</div>
  <h3>Compartments</h3>${gTable(
    ALL_COMPS.filter(c => !compDefs[c].stage || stage() >= compDefs[c].stage).map(c => {
      const d = compDefs[c],
        st = typeof eligibility === 'function' ? eligibility(c)[1] : '';
      return gRow(
        c + ' ' + d.kind + ' ' + d.covers,
        `<span><b>${c}</b><small>${esc(d.kind)}</small></span><span>${esc(d.covers)}</span><span class="muted">${esc(st)}</span><span>${isReadIn(c) ? '<i class="g-ok">✓ READ IN</i>' : '<i class="g-no">NOT READ IN</i>'}</span>`
      );
    }),
    ['Compartment', 'Covers', 'Status', 'You']
  )}
  <p class="muted small"><button class="rec-link" data-open="security">Open the Security Office</button> · Your read-ins also show under whoami in the terminal.</p>`;
  if (k === 'abbr') {
    const groups = [...new Set(guideAbbr.map(a => a[1]))];
    return groups
      .map(
        g =>
          `<h3>${esc(g)}</h3>${gTable(guideAbbr.filter(a => a[1] === g).map(([s, , t]) => gRow(s + ' ' + t, `<span><b>${esc(s)}</b></span><span>${esc(t)}</span>`)))}`
      )
      .join('');
  }
  if (k === 'ids')
    return `<p class="muted">A record ID is a prefix and a number, like AU-066. The prefix says what kind of document it is and which office wrote it.</p>${gTable(
      Object.entries(docTypes).map(([p, [t, o, w]]) =>
        gRow(
          p + ' ' + t + ' ' + o + ' ' + w,
          `<span><b class="mono">${esc(p)}</b></span><span><b>${esc(t)}</b><small>${esc(o)}</small></span><span>${esc(w)}</span>`
        )
      ),
      ['Prefix', 'Type / office', 'What it is']
    )}`;
  if (k === 'names') {
    const kinds = [
      ['PROGRAMME', 'Programmes'],
      ['COMPARTMENT', 'Compartments'],
      ['PLACE', 'Places'],
      ['PERSON', 'People'],
      ['EQUIPMENT', 'Equipment'],
      ['SYSTEM', 'Systems'],
      ['EVIDENCE', 'Evidence'],
      ['TERM', 'Terms'],
      ['NAME', 'Call signs'],
      ['DOCUMENT', 'Documents'],
      ['ACCOUNT', 'Accounts']
    ];
    return kinds
      .map(([kd, n]) => {
        const g = glossary.filter(x => x[1] === kd);
        return g.length
          ? `<h3>${n}</h3>${gTable(
              g.map(([key, , name, t]) => {
                const p = kd === 'PERSON' && typeof personByName === 'function' && personByName(key);
                return gRow(
                  name + ' ' + key + ' ' + t,
                  `<span>${p ? `<button class="rec-link" data-person="${p.id}">${esc(name)}</button>` : `<b>${esc(name)}</b>`}</span><span>${esc(t)}</span>`
                );
              })
            )}`
          : '';
      })
      .join('');
  }
  if (k === 'desks')
    return `<p class="muted">Desks are the teams on the K-17 org chart. Their names appear on messages, cables and in the Personnel Directory.</p>${gTable(guideDesks.map(([d, t]) => gRow(d + ' ' + t, `<span><b class="mono">${esc(d)}</b></span><span>${esc(t)}</span>`)))}`;
  if (k === 'apps')
    return gTable(
      guideApps
        .filter(([id]) => apps[id])
        .map(([id, t]) =>
          gRow(
            apps[id][0] + ' ' + t,
            `<span class="g-app">${img(apps[id][1])}<b>${esc(apps[id][0])}</b></span><span>${esc(t)}</span><span><button class="rec-link" data-open="${id}">Open</button></span>`
          )
        )
    );
  if (k === 'terminal')
    return `${gTable(guideTerminal.map(([c, t]) => gRow(c + ' ' + t, `<span><b class="mono">${esc(c)}</b></span><span>${esc(t)}</span>`)))}<h3>Keyboard (desktop)</h3>${gTable([['F1', 'Open this handbook'], ...shortcuts].map(([c, t]) => gRow(c + ' ' + t, `<span><b class="mono">${esc(c)}</b></span><span>${esc(t)}</span>`)))}`;
  return '';
}
function guideApp() {
  const nav = GUIDE_SECTIONS.map(
    ([k, n]) => `<button data-guide="${k}" class="${guideSec === k ? 'on' : ''}">${n}</button>`
  ).join('');
  const all = GUIDE_SECTIONS.map(
    ([k, n]) =>
      `<section class="g-sec" data-sec="${k}"${k === guideSec ? '' : ' hidden'}><h2>${n}</h2>${guideSection(k)}</section>`
  ).join('');
  return `<div class="guide"><nav class="g-nav"><div class="g-brand"><b>OPERATOR HANDBOOK</b><small>AEGIS DIRECTORATE · K-17 INDUCTION</small></div><input class="address g-search" type="search" placeholder="⌕ Search the handbook" aria-label="Search the handbook">${nav}</nav>
 <div class="g-body"><div class="cls-banner cls-u">UNCLASSIFIED//FOR OFFICIAL USE ONLY</div>${all}<p class="g-empty muted" hidden>Nothing in the handbook matches that.</p></div></div>`;
}
function guideFilter(w, q) {
  q = q.trim().toLowerCase();
  const body = w.querySelector('.g-body');
  let any = false;
  w.querySelectorAll('.g-nav [data-guide]').forEach(b => b.classList.toggle('on', !q && b.dataset.guide === guideSec));
  body.querySelectorAll('.g-sec').forEach(s => {
    if (!q) {
      s.hidden = s.dataset.sec !== guideSec;
      s.querySelectorAll('.g-row,h3,.g-table,p,.g-anatomy').forEach(r => (r.hidden = false));
      return;
    }
    let n = 0;
    s.querySelectorAll('.g-row:not(.g-th)').forEach(r => {
      const m = r.dataset.q.includes(q);
      r.hidden = !m;
      if (m) n++;
    });
    s.querySelectorAll('.g-table').forEach(t => (t.hidden = !t.querySelector('.g-row:not(.g-th):not([hidden])')));
    s.querySelectorAll('h3,.g-anatomy,p:not(.g-row p)').forEach(x => (x.hidden = true));
    s.hidden = !n;
    if (n) any = true;
  });
  body.querySelector('.g-empty').hidden = !q || any;
}
function openGuide(sec) {
  if (sec && GUIDE_SECTIONS.some(s => s[0] === sec)) guideSec = sec;
  if (windows.get('guide')) {
    refreshApp('guide');
    focus(windows.get('guide'));
  } else openApp('guide');
  const b = windows.get('guide')?.querySelector('.g-body');
  if (b) b.scrollTop = 0;
}
document.addEventListener(
  'click',
  e => {
    const b = e.target.closest('[data-guide]');
    if (!b) return;
    e.stopPropagation();
    openGuide(b.dataset.guide);
  },
  true
);
document.addEventListener('input', e => {
  if (!e.target.classList.contains('g-search')) return;
  const w = e.target.closest('.window');
  if (w) guideFilter(w, e.target.value);
});
document.addEventListener('keydown', e => {
  if (e.key === 'F1') {
    e.preventDefault();
    openGuide();
  }
});
