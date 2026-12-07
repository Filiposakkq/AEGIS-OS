// Operator Handbook: explains markings, clearances, read-ins, abbreviations, record IDs, desks,
// apps and terminal commands. Data: js/data/guide.js, plus glossary/docTypes (js/data/glossary.js)
// and markings (js/records.js). Loaded before js/app.js; uses its helpers only when called.

let guideSec = 'start';
const GUIDE_SECTIONS = [
  ['start', 'Getting started'],
  ['conduct', 'Security & conduct'],
  ['paper', 'Paper & kit'],
  ['casework', 'Analysis & investigation'],
  ['marks', 'Classification markings'],
  ['access', 'Clearances & read-ins'],
  ['abbr', 'Terms & abbreviations'],
  ['ids', 'Record IDs'],
  ['names', 'Programmes, places & people'],
  ['desks', 'Desks'],
  ['apps', 'Apps'],
  ['terminal', 'Terminal & keys']
];
const gRow = (q, html, cls = '') => `<div class="g-row ${cls}" data-q="${esc(q.toLowerCase())}">${html}</div>`;
const gTable = (rows, head) =>
  `<div class="g-table">${head ? `<div class="g-row g-th">${head.map(h => `<span>${h}</span>`).join('')}</div>` : ''}${rows.join('')}</div>`;
const G_TAGS = { auto: 'Automatic', logged: 'Logged', infraction: 'Infraction', tip: 'How to' };
// Rule cards grouped under headings: [group, title, tag, text, app]
const gRules = list =>
  [...new Set(list.map(r => r[0]))]
    .map(
      g =>
        `<h3>${esc(g)}</h3><div class="g-rules">${list
          .filter(r => r[0] === g)
          .map(([, t, tag, x, app]) =>
            gRow(
              `${t} ${x} ${G_TAGS[tag]}`,
              `<div class="g-rule-h"><b>${esc(t)}</b><i class="g-tag">${G_TAGS[tag]}</i></div><p>${esc(x)}</p>${app && apps[app] ? `<button class="rec-link" data-open="${app}">Open ${esc(apps[app][0])} →</button>` : ''}`,
              'g-rule g-' + tag
            )
          )
          .join('')}</div>`
    )
    .join('');
const gLegend = () =>
  `<div class="g-legend">${Object.entries(G_TAGS)
    .map(([k, n]) => `<span class="g-${k}"><i class="g-tag">${n}</i></span>`)
    .join('')}</div>`;
function gMeter() {
  const n = (progress.infractions || []).length,
    lim = 3 * ((progress.debriefs || 0) + 1),
    on = Math.max(0, n - (lim - 3));
  return `<div class="g-meter${suspended() ? ' bad' : ''}"><div>${[0, 1, 2].map(i => `<i class="${i < on ? 'on' : ''}"></i>`).join('')}</div><p><b>${n} infraction${n === 1 ? '' : 's'} on file.</b> ${
    suspended()
      ? 'Your clearance is suspended to SECRET until you pass the debrief.'
      : `${lim - n} more and your clearance is suspended to SECRET. One is a lesson; three is a debrief.`
  }</p></div>`;
}
function guideSection(k) {
  if (k === 'conduct')
    return `<p>K-17 trusts you with top secret material and watches what you do with it. Most of this happens on its own; the red cards are the ones that count against you.</p>${gMeter()}${gLegend()}${gRules(guideConduct)}`;
  if (k === 'paper')
    return `<p>Paper is the one thing nobody can edit afterwards. It is also the easiest way to collect an infraction. Old records, your printouts, and the kit on your desk.</p>${gLegend()}${gRules(guidePaper)}
  <h3>Tracking dots</h3><div class="g-dots"><div class="g-dcol">${[64, 32, 16, 8, 4, 2, 1].map(v => `<button data-gdot="${v}" aria-pressed="false" aria-label="${v}"></button>`).join('')}</div><div><b class="g-dsum mono">0</b><p>Every colour printer adds faint yellow dots that only show under blue light (Print &amp; Burn → Blue light). Each column is one number: add up the lit dots, worth 64, 32, 16, 8, 4, 2 and 1 from the top. Seven columns give minute, hour, day, month, year and the printer's serial. Tap the dots to try: a page printed at 14:27 has 27 in its first column (16 + 8 + 2 + 1).</p></div></div>`;
  if (k === 'casework')
    return `<p>The archive does not explain itself. These are the tools the Review gives you to make it, and the rules for the records it keeps sealed.</p>${gLegend()}${gRules(guideCase)}`;
  if (k === 'start')
    return `<p>${esc(guideForeword)}</p><div class="g-cards">${guideStart.map(([t, x], i) => gRow(t + ' ' + x, `<b><i>${i + 1}</i>${esc(t)}</b><p>${esc(x)}</p>`, 'g-card')).join('')}</div>`;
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
    return (
      `<p>Every word you will hear on the floor, on a cable or from the Security Office, in plain language. Search finds any of them.</p>` +
      groups
        .map(
          g =>
            `<h3>${esc(g)}</h3>${gTable(guideAbbr.filter(a => a[1] === g).map(([s, , t]) => gRow(s + ' ' + t, `<span><b>${esc(s)}</b></span><span>${esc(t)}</span>`)))}`
        )
        .join('')
    );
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
  const S = GUIDE_SECTIONS,
    all = S.map(([k, n], i) => {
      const [pk, pn] = S[i - 1] || [],
        [nk, nn] = S[i + 1] || [];
      return `<section class="g-sec" data-sec="${k}"${k === guideSec ? '' : ' hidden'}><small class="g-eyebrow">SECTION ${i + 1} OF ${S.length}</small><h2>${n}</h2>${guideSection(k)}
  <div class="g-pager">${pk ? `<button data-guide="${pk}"><small>← Previous</small>${pn}</button>` : '<span></span>'}${nk ? `<button data-guide="${nk}" class="next"><small>Next →</small>${nn}</button>` : ''}</div></section>`;
    }).join('');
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
      s.querySelectorAll('.g-row,h3,.g-table,p,.g-anatomy,.g-eyebrow,.g-pager,.g-meter,.g-legend,.g-dots').forEach(
        r => (r.hidden = false)
      );
      return;
    }
    let n = 0;
    s.querySelectorAll('.g-row:not(.g-th)').forEach(r => {
      const m = r.dataset.q.includes(q);
      r.hidden = !m;
      if (m) n++;
    });
    s.querySelectorAll('.g-table').forEach(t => (t.hidden = !t.querySelector('.g-row:not(.g-th):not([hidden])')));
    s.querySelectorAll('h3,.g-anatomy,p:not(.g-row p),.g-eyebrow,.g-pager,.g-meter,.g-legend,.g-dots').forEach(
      x => (x.hidden = true)
    );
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
  b?.parentElement.querySelector('.g-nav .on')?.scrollIntoView({ block: 'nearest', inline: 'center' });
}
document.addEventListener(
  'click',
  e => {
    const d = e.target.closest('[data-gdot]');
    if (d) {
      d.setAttribute('aria-pressed', d.getAttribute('aria-pressed') !== 'true');
      const w = d.closest('.g-dots');
      w.querySelector('.g-dsum').textContent = [...w.querySelectorAll('[aria-pressed="true"]')].reduce(
        (a, x) => a + +x.dataset.gdot,
        0
      );
      return;
    }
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
