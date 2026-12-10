// Operator Handbook: explains markings, clearances, read-ins, abbreviations, record IDs, desks,
// apps and terminal commands. Data: js/data/guide.js, plus glossary/docTypes (js/data/glossary.js)
// and markings (js/records.js). Loaded before js/app.js; uses its helpers only when called.

let guideSec = 'start';
const GUIDE_SECTIONS = [
  ['start', 'Getting started'],
  ['tasking', 'Tasking: what next'],
  ['conduct', 'Security & conduct'],
  ['paper', 'Paper & kit'],
  ['casework', 'Analysis & investigation'],
  ['marks', 'Classification markings'],
  ['ladder', 'Ranks, grades & clearance'],
  ['access', 'Clearances & read-ins'],
  ['abbr', 'Terms & abbreviations'],
  ['ids', 'Record IDs'],
  ['names', 'Programmes, places & people'],
  ['desks', 'Desks (teams)'],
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
  if (k === 'ladder')
    return `<p>Three things decide what this workstation lets you do. They are separate, and each one is earned in its own way.</p>
  <div class="g-cards">${[
    [
      'Case rank: the main ladder',
      `Your standing in the investigation, from TRAINEE to REFERENCE. Points come from the work itself: ${SCORE_RULE} Each rank issues new apps and opens the next station.`
    ],
    [
      'Duty grade: the watch ladder',
      `What you are trusted to run. One grade for each station you qualify on, always in order: Air Watch, Site Control, Outstations, Site Command, Survey Control. A station needs its case rank and the station before it; then you qualify with a mentor (simulator, duty read-in, check ride).`
    ],
    [
      'Clearance and read-ins',
      'Your clearance (TOP SECRET // SCI) says how secret a record may be. A read-in opens one compartment: a named programme such as NIGHTGLASS. Some apps and parts of apps need one: the Tape Deck and channel 03 need NIGHTGLASS, Survey Control needs KESTREL.'
    ],
    [
      'Special access',
      `KESTREL is not a secret programme but an authority: command of the survey ship. It is offered only to a ${DUTY[4].name} already read into NIGHTGLASS, and no access request can get round that. IRON VEIL is never offered to K-17 staff. You can hold ${READIN_CAP} read-ins at once besides SI and TK.`
    ],
    [
      'New apps',
      'You start with the core apps. The rest are issued as you rise, with a message when each arrives. Settings → Apps on your workstation can issue every app at once.'
    ],
    [
      'Stood down',
      `Higher case ranks also need sealed records restored and a board theory proven, not just points. On a station, every infraction while you are qualified is a strike: at ${STRIKES} you are stood down, your duty grade drops, and you fly a new check ride to get the station back.`
    ],
    [
      'Your mentors',
      'Kade, Varga, Petrov and Sato remember how you did. Passed check rides raise their trust, failed rides and station infractions lower it. A mentor who trusts you halves the wait before a retry; a wary one doubles it. Their personnel files show where you stand.'
    ],
    [
      'Medals and your desk',
      'Milestones put a medal, coin or pin on your desk in Mission Control. Missing ones show as outlines with how to earn them. Print & Burn prints your career record: rank, grade, read-ins, medals and infractions.'
    ]
  ]
    .map(([t, x], i) => gRow(t + ' ' + x, `<b><i>${i + 1}</i>${esc(t)}</b><p>${esc(x)}</p>`, 'g-card'))
    .join('')}</div>
  <h3>Your ladders now</h3>${laddersHtml()}`;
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
      ['RANK', 'Ranks and grades'],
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
  if (k === 'apps') {
    const sum = Object.fromEntries(guideApps),
      grouped = appGroups.map(([g, ids]) => [g, ids.filter(id => apps[id])]);
    return `<p>Every app on this workstation: what it is, how to use it, and where it leads. Apps marked background screen have nothing to solve. The ? Help button in any window opens its page here.</p>${grouped
      .map(
        ([g, ids]) =>
          `<h3>${esc(g)}</h3>${ids
            .map(id => {
              const [why, how, leads] = guideHow[id] || ['', [], ''];
              const q = `${apps[id][0]} ${sum[id] || ''} ${why} ${how.join(' ')} ${leads}`.toLowerCase();
              return `<div class="g-row g-appcard" id="g-app-${id}" data-q="${esc(q)}"><div class="g-app-h">${img(apps[id][1])}<b>${esc(apps[id][0])}</b>${appIssued(id) ? `<button class="rec-link" data-open="${id}">Open →</button>` : `<small class="muted">🔒 ${appNeeds(id).join(' · ')}</small>`}</div>${sum[id] ? `<p class="g-sum">${esc(sum[id])}</p>` : ''}${why ? `<div class="g-how"><div><h4>What it is</h4><p>${esc(why)}</p></div><div><h4>How</h4><ol>${how.map(h => `<li>${esc(h)}</li>`).join('')}</ol></div>${leads ? `<div><h4>Leads to</h4><p>${esc(leads)}</p></div>` : ''}</div>` : ''}</div>`;
            })
            .join('')}`
      )
      .join('')}`;
  }
  if (k === 'tasking') return guideTasking();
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
// What to do next, from your own progress: [title, detail, app, done]
function taskList() {
  const T = (t, x, app, done) => ({ t, x, app, done });
  const n = (f, d = 0) => {
    try {
      return f();
    } catch (e) {
      return d;
    }
  };
  const st = stage(),
    next = sealed[st];
  const now = [
    progress.induct?.on &&
      T('Finish your induction', `Step ${progress.induct.i + 1} of ${inductSteps.length}: ${inductCur().t}.`, 'induct'),
    n(() => actCur() && actStep(actCur()) >= 0) &&
      T(
        `${actCur().name.split(' · ')[0]}: ${actCur().steps[actStep(actCur())][0]}`,
        actHow(actCur().steps[actStep(actCur())]),
        actCur().steps[actStep(actCur())][2]
      ),
    next && !(n(() => actCur()?.before) === next.id)
      ? T(
          `Restore sealed record ${next.id}`,
          `${st} of ${sealed.length} restored. ${next.key ? 'The passphrase is in the records already open to you.' : 'It has no passphrase: unlock it in the Secure Terminal and a second person approves.'} Stuck? Ask AEGIS-9 "What next?".`,
          'ai'
        )
      : !next &&
        T('All sealed records restored', 'File your memo in Case Closure when your case is ready.', 'closure', true),
    n(() => suspended()) && T('Pass your debrief', 'Your clearance is suspended to SECRET until you do.', 'security')
  ];
  const duties = [
    n(() => unreadCables()) > 0 &&
      T(
        `${unreadCables()} unread cable${unreadCables() === 1 ? '' : 's'}`,
        'Read them in Daily Brief & Cables.',
        'brief'
      ),
    n(() => printsOut()) > 0 &&
      T(
        `${printsOut()} page${printsOut() === 1 ? '' : 's'} out`,
        'Shred, burn-bag or lock them away before you lock up.',
        'printer'
      ),
    progress.safe?.open &&
      T('Your safe is open', 'Lock it in Print & Burn → Safe. An open safe counts as paper out.', 'printer'),
    n(() => syncPeers.filter(p => Math.abs(syncOff(p)) > SYNC_TOL).length) > 0 &&
      T('Clocks out of tolerance', 'Slew them back in Time Sync.', 'sync'),
    n(() => reinvDue()) && T('Reinvestigation due', 'Fill in your form: Security Office → Clearance.', 'security'),
    n(() => Object.keys(compDefs).filter(c => eligibility(c)[0] === 'brief').length) > 0 &&
      T('Briefings ready', 'Take them in Security Office → Read-ins.', 'security'),
    n(() => progress.vm.filter(v => !v.heard).length) > 0 &&
      T('Voicemail waiting', 'Listen in the Secure Phone.', 'phone'),
    ...['air', 'site', 'out', 'cmd', 'kes'].map(
      k =>
        // the current act step already says it
        n(() => qualMode(k) === 'gate' && actCur()?.steps[actStep(actCur())]?.[2] !== QUALS[k].app) &&
        T(
          `Qualify for ${QUALS[k].name}: step ${qualStep(k)} of 3`,
          'Your rank allows it. Finish the qualification.',
          QUALS[k].app
        )
    ),
    n(() => rdIssued() && !progress.radar.on) &&
      T('Air Watch is yours', 'Take the watch when you can stay on it.', 'radar'),
    n(() => siteIssued() && !progress.site.on) &&
      T('Site Control is yours', 'Take the site station when you can stay on it.', 'site'),
    n(() => outIssued() && !progress.out.on) &&
      T('Outstations are yours', 'Take the airfield and relay when you can stay on them.', 'out'),
    n(() => outIssued() && progress.out.on && outOpen().length) > 0 &&
      T(
        `${outOpen().length} outstation task${outOpen().length === 1 ? '' : 's'}`,
        'Deal with them in Outstations.',
        'out'
      ),
    n(() => cmdIssued() && !progress.cmd.on) &&
      T('Site Command is yours', 'Take the major actions when you can stay on them.', 'cmd'),
    n(() => cmdIssued() && progress.cmd.on && cmdOpen().length) > 0 &&
      T(
        `${cmdOpen().length} situation${cmdOpen().length === 1 ? '' : 's'} on Site Command`,
        'Choose an action for each.',
        'cmd'
      ),
    n(() => kesIssued() && !progress.kes.on) &&
      T('Survey Control is yours', 'Take the dive station when you can stay on it.', 'kes'),
    n(() => kesIssued() && progress.kes.on && kesOpen().length) > 0 &&
      T(
        `${kesOpen().length} situation${kesOpen().length === 1 ? '' : 's'} on Survey Control`,
        'Choose an action for each.',
        'kes'
      ),
    n(() => siteIssued() && siteOpen().length) > 0 &&
      T(`${siteOpen().length} site alarm${siteOpen().length === 1 ? '' : 's'}`, 'Answer them in Site Control.', 'site'),
    n(() => siteIssued() && progress.site.on && progress.site.gen !== siteToday()) &&
      T('Generator test due', 'Run it in Site Control → Power & air.', 'site'),
    n(() => rdLive().filter(t => !t.res && ['drone', 'stray'].includes(t.kind)).length) > 0 &&
      T('Unidentified traffic', 'A track with no flight plan is on the scope.', 'radar')
  ].filter(Boolean);
  const inv = [
    T(
      'Image Compare',
      `${progress.finds.length} of ${n(() => comparePairs.length)} differences found.`,
      'compare',
      progress.finds.length >= n(() => comparePairs.length, 1)
    ),
    T(
      'Evidence Board',
      `${progress.theories.length} of ${n(() => theories.length)} questions answered.`,
      'board',
      progress.theories.length >= n(() => theories.length, 1)
    ),
    T(
      'Present your case',
      `${n(() => casesWon())} of ${n(() => boardCases.length)} cases accepted by the Review.`,
      'board',
      n(() => casesWon()) >= n(() => boardCases.length, 1)
    ),
    T('Badge & Door Log', 'Flag a swipe that should not be possible.', 'doors', progress.doorFlags.length > 0),
    T('Annex Tape Deck', 'Find the message under the carrier.', 'tapes', progress.tapes.includes('r131h')),
    T('Hypothesis Matrix', 'Mark the evidence and send it to the Review.', 'ach', !!progress.achDone),
    T(
      'Type Lab',
      `${Object.keys(progress.typed).length} of ${Object.keys(typeOf).length} pages matched.`,
      'typelab',
      Object.keys(progress.typed).length >= Object.keys(typeOf).length
    ),
    T('Shred Bag 1991', 'Put the strips back in order.', 'shreds', !!progress.shredDone),
    T('Microfiche Reader', 'Find the frame that is out of order.', 'fiche', !!progress.ficheFound),
    T('Case Closure', 'File your memo to the Review.', 'closure', !!progress.closure)
  ];
  // only investigations whose app you hold: the rest arrive with your rank
  return { now, duties, inv: inv.filter(x => n(() => appIssued(x.app), true)) };
}
// The first hour: a short path through the core loop, shown until every step is done or 0x01 is behind you
function firstHour() {
  const T = (t, x, app, done) => ({ t, x, app, done: !!done });
  return [
    T(
      'Read a cable',
      'Daily Brief & Cables → Cables. Tap one to read it.',
      'brief',
      progress.cables?.some(c => c.read)
    ),
    T(
      'Open a record',
      'Archive: tap any record ID. Underlined words explain themselves when tapped.',
      'archive',
      progress.seen.length
    ),
    T('Pin a record to the Evidence Board', 'In a record, tap Pin to board.', 'archive', progress.pins?.length),
    T(
      'Tie two cards with string',
      'Evidence Board: tap one card, then another it relates to.',
      'board',
      progress.links?.length
    ),
    T('Ask AEGIS-9 for a hint', 'Tap What next? in AEGIS-9.', 'ai', Object.keys(progress.hints || {}).length),
    T(
      'Restore your first sealed record',
      'Terminal: type audit, then unlock 0x00 and approve. Later records also need a passphrase.',
      'terminal',
      stage()
    )
  ];
}
function guideTasking() {
  const { now, duties, inv } = taskList(),
    fh = firstHour();
  const row = x =>
    gRow(
      x.t + ' ' + x.x,
      `<span class="g-task-dot">${x.done ? '✓' : '•'}</span><span><b>${esc(x.t)}</b><small>${esc(x.x)}</small></span><span>${apps[(x.app || '').split(':')[0]] ? `<button class="rec-link" data-open="${x.app}" data-focus>Open →</button>` : ''}</span>`,
      'g-task' + (x.done ? ' done' : '')
    );
  return `<p>Your tasking, from your own record. It updates as you work.</p>${fh.some(x => !x.done) && stage() < 2 ? `<h3>Your first hour</h3><div class="g-meter"><p><b>${fh.filter(x => x.done).length} of ${fh.length}</b> done. Each step teaches one part of the job.</p></div>${gTable(fh.map(row))}` : ''}<h3>Now</h3>${gTable(now.filter(Boolean).map(row))}<h3>Standing duties</h3>${duties.length ? gTable(duties.map(row)) : '<p class="muted">Nothing due. Keep it that way.</p>'}<h3>Open investigations</h3><div class="g-meter"><p><b>${inv.filter(x => x.done).length} of ${inv.length}</b> side investigations closed.</p></div>${gTable(inv.map(row))}`;
}
function openGuide(sec) {
  const app = sec && sec.startsWith('app:') && sec.slice(4);
  if (app) sec = 'apps';
  if (sec && GUIDE_SECTIONS.some(s => s[0] === sec)) guideSec = sec;
  if (windows.get('guide')) {
    refreshApp('guide');
    focus(windows.get('guide'));
  } else openApp('guide');
  const b = windows.get('guide')?.querySelector('.g-body');
  if (b) b.scrollTop = 0;
  b?.parentElement.querySelector('.g-nav .on')?.scrollIntoView({ block: 'nearest', inline: 'center' });
  const card = app && b?.querySelector('#g-app-' + app);
  if (card) {
    b.scrollTop = card.offsetTop - b.offsetTop - 40; // clear the sticky classification banner
    card.classList.remove('flash');
    void card.offsetWidth;
    card.classList.add('flash');
  }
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

// Stuck: active, but the score has not moved for STUCK_MS. Suggest the next task, at most once per stretch.
const STUCK_MS = 6 * 60000;
let stuckAt = Date.now(),
  stuckScore = -1,
  lastInput = 0;
addEventListener('pointerdown', () => (lastInput = Date.now()), true);
addEventListener('keydown', () => (lastInput = Date.now()), true);
function nextTask() {
  const { now, duties, inv } = taskList();
  return [...duties, ...now.filter(Boolean), ...inv].find(x => x && !x.done);
}
function stuckTick(t = Date.now()) {
  const sc = score();
  if (sc !== stuckScore || isLocked() || document.hidden) return ((stuckScore = sc), (stuckAt = t));
  if (t - stuckAt < STUCK_MS || t - lastInput > 60000) return;
  stuckAt = t;
  const x = nextTask();
  if (x) toast(`Not sure what next? ${x.t}: ${x.x}`);
  return x;
}
every(stuckTick, 15000);

// ---------- What an app is and how to use it: open on the first visit, one tappable line after "Got it" ----------
const INTRO_SKIP = new Set(['guide', 'induct', 'notifications', 'search', 'settings']);
function appIntro(id) {
  const h = guideHow[id];
  if (!h || INTRO_SKIP.has(id)) return '';
  const seen = (progress.intros || []).includes(id);
  return `<details class="app-intro"${seen ? '' : ' open'}><summary class="label">ⓘ WHAT THIS IS · HOW TO USE IT</summary><p>${esc(h[0])}</p><ol>${h[1].map(x => `<li>${esc(x)}</li>`).join('')}</ol><div class="ai-btns"><button class="action" data-intro-ok="${id}">Got it</button><button data-guide="app:${id}">More in the Handbook</button></div></details>`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-intro-ok]');
  if (!b) return;
  if (!(progress.intros ||= []).includes(b.dataset.introOk)) progress.intros.push(b.dataset.introOk);
  save();
  b.closest('.app-intro').open = false;
});

// ---------- Tap-to-define: jargon in records, cables and messages gets a dotted underline ----------
// Terms come from the Handbook's abbreviations (guideAbbr) and the glossary's TERM entries.
const TERM_SKIP = new Set(['U', 'C', 'S', 'TS', 'Z', '660', 'K-17', 'Banner', 'Carbon', 'Escort', 'Control system']);
const termDefs = new Map();
for (const [k, cat, d] of guideAbbr)
  if (!/^(You|Records)$/.test(cat))
    for (const t of k.split(' / ')) if (!TERM_SKIP.has(t) && !t.includes('…')) termDefs.set(t, [k, d]);
// names, places and programmes too; they match only as written, so the surname Ward never marks "ward"
const termExact = new Set();
for (const g of glossary)
  if (!TERM_SKIP.has(g[0]) && !termDefs.has(g[0])) {
    termDefs.set(g[0], [g[2], g[3]]);
    if (g[1] !== 'TERM') termExact.add(g[0]);
  }
// longest first, so "black network" wins over "network"; acronyms match case, words do not
const termRe = new RegExp(
  `(?<![\\w-])(${[...termDefs.keys()]
    .sort((a, b) => b.length - a.length)
    .map(reEsc)
    .join('|')})(?![\\w-])`,
  'gi'
);
const termKey = s =>
  termDefs.has(s)
    ? s
    : [...termDefs.keys()].find(k => k.toLowerCase() === s.toLowerCase() && k !== k.toUpperCase() && !termExact.has(k));
// records, cables and messages, plus each app's "what this is" box, the act in Mission Control, station alarms,
// induction steps and the read-in briefings
const TERM_AREAS =
  '.doc h3 ~ div, .doc h3 ~ p, .rd-notes li, .rd-key li, .rd-cues li, pre.cable, [data-id^="msg:"] .pad > p, .app-intro > p, .app-intro li, .winbox.act > p, .os-task > p, .ind-why, .ind-how li, .ql-brief > p, .ql-brief li, .ql-q > p, .sec-text p, .sec-text li';
// wraps the first use of each term in each area; runs after every window draw (afterRender)
function markTerms(w) {
  for (const area of w.querySelectorAll(TERM_AREAS)) {
    if (area.dataset.terms) continue;
    area.dataset.terms = '1';
    const seen = new Set(),
      walk = document.createTreeWalker(area, NodeFilter.SHOW_TEXT, {
        acceptNode: n => (n.parentElement.closest('button, a, .portion, .term, .cls-auth') ? 2 : 1)
      }),
      nodes = [];
    while (walk.nextNode()) nodes.push(walk.currentNode);
    for (const n of nodes) {
      let html = '',
        last = 0,
        hit = false;
      for (const m of n.data.matchAll(termRe)) {
        const k = termKey(m[1]);
        if (!k || seen.has(k)) continue;
        seen.add(k);
        hit = true;
        html +=
          esc(n.data.slice(last, m.index)) +
          `<span class="term" data-term="${esc(k)}" tabindex="0">${esc(m[1])}</span>`;
        last = m.index + m[1].length;
      }
      if (hit) n.replaceWith(document.createRange().createContextualFragment(html + esc(n.data.slice(last))));
    }
  }
}
document.addEventListener(
  'click',
  e => {
    const t = e.target.closest('.term');
    document.querySelector('.term-tip')?.remove();
    if (!t || document.body.classList.contains('no-help')) return;
    const [name, def] = termDefs.get(t.dataset.term),
      r = t.getBoundingClientRect();
    document.body.insertAdjacentHTML(
      'beforeend',
      `<div class="term-tip" role="tooltip"><b>${esc(name)}</b><p>${esc(def)}</p><button class="rec-link" data-guide="abbr">All terms ›</button></div>`
    );
    const tip = document.querySelector('.term-tip');
    tip.style.left = Math.max(8, Math.min(innerWidth - tip.offsetWidth - 8, r.left)) + 'px';
    tip.style.top =
      (r.bottom + tip.offsetHeight + 8 > innerHeight ? r.top - tip.offsetHeight - 6 : r.bottom + 6) + 'px';
  },
  true
); // capture: the Handbook link's own handler stops the click from bubbling
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.classList?.contains('term')) e.target.click();
  if (e.key === 'Escape') document.querySelector('.term-tip')?.remove();
});
addEventListener('scroll', () => document.querySelector('.term-tip')?.remove(), true);

// ---------- "Stuck?" in puzzle apps: one more hint per tap, three in all ----------
const spotWhere = ([x, y, w, h]) => {
  const cx = x + w / 2,
    cy = y + h / 2;
  return `${cy < 40 ? 'upper' : cy > 60 ? 'lower' : 'middle'} ${cx < 40 ? 'left' : cx > 60 ? 'right' : 'centre'}`.replace(
    'middle centre',
    'centre'
  );
};
function hintsFor(id) {
  if (id === 'board') {
    const t = theories.find(x => !progress.theories.includes(x.id));
    if (!t) return null;
    const [[a, b], [c, d]] = t.links;
    return [
      'board:' + t.id,
      [
        `Open question: "${t.ask}" Pin the records that talk about it, then tie the two that explain each other.`,
        `Start with ${b}: pin it and find what it connects to (tap the card to see its leads).`,
        `Tie ${a} to ${b}, and ${c} to ${d}.`
      ]
    ];
  }
  if (id === 'compare') {
    const p =
      comparePairs.find(x => x.id === cmpPair && !progress.finds.includes(x.id)) ||
      comparePairs.find(x => !progress.finds.includes(x.id));
    if (!p) return null;
    return [
      'compare:' + p.id,
      [
        `${p.name}: ${p.ask} Use Blink and watch for anything that jumps.`,
        'Difference lights up what changed. Ignore noise spread across the whole frame; look for one patch.',
        `Look in the ${spotWhere(p.spot)} of the image, then tap there.`
      ]
    ];
  }
  return puzzleHints[id] && [id, puzzleHints[id]];
}
function stuckBar(id) {
  const [key, h] = hintsFor(id) || [];
  if (!h) return '';
  const n = (progress.stuck || {})[key] || 0; // board and compare count per question, so a solved one does not give away the next
  return `<div class="stuck" data-stuck-for="${id}">${h
    .slice(0, n)
    .map((x, i) => `<p><b>Hint ${i + 1}</b> ${esc(x)}</p>`)
    .join(
      ''
    )}${n < 3 ? `<button data-stuck="${id}">${n ? 'Another hint' : 'Stuck? Get a hint'} (${n + 1} of 3)</button>` : ''}</div>`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-stuck]');
  if (!b) return;
  const id = b.dataset.stuck,
    key = hintsFor(id)[0];
  (progress.stuck ||= {})[key] = (progress.stuck[key] || 0) + 1;
  save();
  b.closest('.stuck').outerHTML = stuckBar(id);
});

// ---------- one next step, always on screen: the first open "Now" task; tap for Mission Control ----------
function nextChip() {
  let c = document.getElementById('nextChip');
  if (!c) {
    c = Object.assign(document.createElement('button'), {
      id: 'nextChip',
      title: 'Your next step. Tap for Mission Control.'
    });
    c.dataset.open = 'mission';
  }
  // in the taskbar on a computer, under the status strip on the phone home: it never covers a window
  const mob = document.body.classList.contains('mobile'),
    at = mob ? document.getElementById('phStatus') : document.querySelector('.taskbar .tray');
  if (at && (mob ? at.nextElementSibling : at.previousElementSibling) !== c) mob ? at.after(c) : at.before(c);
  const t = taskList()
    .now.filter(Boolean)
    .find(x => !x.done);
  // on a phone an open app fills the screen: the chip would sit on its buttons
  const appUp =
    document.body.classList.contains('mobile') && [...windows.values()].some(w => !w.classList.contains('min'));
  const off = !t || !appIssued('mission') || !!progress.induct?.on; // the induction pill says it already
  c.hidden = off || appUp;
  if (t) c.innerHTML = `<small>NEXT</small> ${esc(t.t)}`;
  // phone with an app open: the next step rides in the front window's title bar instead
  const front = appUp
    ? [...windows.values()]
        .filter(w => !w.classList.contains('min'))
        .sort((a, b) => (+b.style.zIndex || 0) - (+a.style.zIndex || 0))[0]
    : null;
  document.querySelectorAll('.tb-next').forEach(x => x.closest('.window') !== front && x.remove());
  if (front && !off && front.dataset.id !== 'mission') {
    const tt = front.querySelector('.titlebar .title');
    let n = tt.querySelector('.tb-next');
    if (!n) {
      n = Object.assign(document.createElement('button'), { className: 'tb-next', title: 'Your next step' });
      n.dataset.open = 'mission';
      tt.append(n);
    }
    const txt = 'NEXT · ' + t.t;
    if (n.textContent !== txt) n.textContent = txt;
  } else front?.querySelector('.tb-next')?.remove();
}
every(nextChip, 1500);
