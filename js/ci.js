// Counterintelligence and analysis: the Hypothesis Matrix app, staff examinations (Polygraph → Staff),
// periodic reinvestigation and the CI file (Security Office → Clearance), need-to-know questions,
// and two-person integrity for sealed records (terminal: approve). Data: js/data/ci.js. Loaded after js/shift.js.

Object.assign(
  progress,
  {
    ach: {},
    achDone: false,
    staffEx: {},
    reinv: { at: Date.now(), wrong: [] },
    ntk: { ok: 0, bad: 0, slow: 0 },
    tpi: {},
    nightSeen: false,
    ciSeen: false
  },
  { ...progress }
);

// ================= Hypothesis Matrix =================
const ACH_MARKS = ['', 'C', 'I', 'N'];
const achFound = () => achEvidence.filter(e => e.found());
function achScore() {
  const ev = achFound();
  let agree = 0,
    marked = 0;
  for (const e of ev)
    achHyps.forEach(([h], i) => {
      const m = (progress.ach[e.id] || {})[h];
      if (m) marked++;
      if (m === e.key[i]) agree++;
    });
  return { ev, cells: ev.length * achHyps.length, marked, agree };
}
function achApp() {
  const { ev, cells, marked, agree } = achScore(),
    hidden = achEvidence.filter(e => !e.found());
  const inc = achHyps.map(([h]) => ev.filter(e => (progress.ach[e.id] || {})[h] === 'I').length),
    best = Math.min(...inc);
  return `<div class="pad">${header('ANALYSIS DIRECTORATE / STRUCTURED ANALYTIC TECHNIQUES', 'Hypothesis Matrix')}
 <p class="muted">Analysis of competing hypotheses. Mark each piece of evidence against each hypothesis: <b>C</b> consistent, <b>I</b> inconsistent, <b>N</b> neither. Tap a cell to change it. Do not ask which hypothesis the evidence proves; ask which it rules out. The one with the fewest I marks survives.</p>
 <dl class="ach-key">${achHyps.map(([, n, d]) => `<dt>${esc(n)}</dt><dd>${esc(d)}</dd>`).join('')}</dl>
 <div class="ach-wrap"><table class="ach"><thead><tr><th>Evidence</th>${achHyps.map(([h, n, d]) => `<th title="${esc(d)}">${esc(n)}</th>`).join('')}</tr></thead><tbody>
 ${ev
   .map(
     e =>
       `<tr><td>${esc(e.t)} <button class="rec-link" data-file="${e.rec}">${e.rec}</button></td>${achHyps
         .map(([h]) => {
           const m = (progress.ach[e.id] || {})[h] || '';
           return `<td><button class="ach-cell m-${m || 'x'}" data-ach="${e.id}:${h}" aria-label="${esc(e.id + ' ' + h)}">${m || '·'}</button></td>`;
         })
         .join('')}</tr>`
   )
   .join('')}
 </tbody><tfoot><tr><td>Inconsistent marks</td>${inc.map(n => `<td class="${n === best && marked ? 'green' : ''}">${n}</td>`).join('')}</tr></tfoot></table></div>
 ${hidden.length ? `<h3 class="type-h">Evidence not yet found</h3><ul class="ach-hidden">${[...new Set(hidden.map(e => e.hint))].map(h => `<li>${esc(h || '')}</li>`).join('')}</ul>` : ''}
 <div class="toolbar"><button class="action" data-ach="submit"${marked < cells ? ' disabled' : ''}>Send to the Review</button><span class="muted">${marked} / ${cells} cells marked</span></div>
 ${progress.achDone ? '<p class="green">The Review accepted your matrix.</p>' : progress.achSent ? `<p class="amber">The Review sent it back: ${progress.achSent} of ${cells} cells agree with its analysts. Look again at the rows where a hypothesis would need something to know first.</p>` : ''}</div>`;
}
function achAct(v) {
  if (v === 'submit') {
    const { ev, cells, agree } = achScore();
    if (ev.length >= 6 && agree / cells >= ACH_PASS) {
      progress.achDone = true;
      logAccess('FINDING', `Hypothesis matrix accepted: ${agree}/${cells}`);
      storyEvent('ach');
      toast('MATRIX ACCEPTED BY THE REVIEW');
    } else {
      progress.achSent = agree;
      if (ev.length < 6) toast('NOT ENOUGH EVIDENCE YET: FIND MORE ROWS');
    }
  } else {
    const [id, h] = v.split(':'),
      row = (progress.ach[id] = progress.ach[id] || {});
    row[h] = ACH_MARKS[(ACH_MARKS.indexOf(row[h] || '') + 1) % ACH_MARKS.length];
  }
  save();
  refreshApp('ach');
}

// ================= Staff examinations =================
let pgMode = 'self',
  staffSel = 'voss';
const staffTrace = t =>
  `<svg class="ex-trace ${t}" viewBox="0 0 120 24" aria-label="${t === 'spike' ? 'Significant response' : 'Calm'}"><polyline points="${Array.from(
    { length: 30 },
    (_, i) => `${i * 4},${12 + Math.sin(i * 1.3) * (t === 'spike' && i > 12 && i < 20 ? 10 : 3)}`
  ).join(' ')}"/></svg>`;
function staffHtml() {
  const ex = staffExams[staffSel],
    got = progress.staffEx[staffSel] || [];
  const right = got.filter((v, i) => v === (ex[i].truth ? 'T' : 'D')).length;
  return `<p class="muted">Put the instrument on staff. It shows how they react; you decide whether each answer is true, from the door log and the records. A spike is not a lie, and calm is not the truth.</p>
 <div class="toolbar">${Object.keys(staffExams)
   .map(
     id =>
       `<button data-exsel="${id}" class="${id === staffSel ? 'on' : ''}">${esc(pname(id))}${(progress.staffEx[id] || []).length === staffExams[id].length ? ' ✓' : ''}</button>`
   )
   .join('')}<button data-open="doors">Badge &amp; Door Log</button></div>
 <div class="ex-list">${ex
   .map((x, i) => {
     const v = got[i],
       ok = v && v === (x.truth ? 'T' : 'D');
     return `<div class="ex-q${v ? (ok ? ' ok' : ' bad') : ''}"><b>${i + 1}. ${esc(x.q)}</b><p>“${esc(x.a)}”</p>${staffTrace(x.trace)}${
       v
         ? `<p class="${ok ? 'green' : 'red'}">${ok ? 'Right.' : 'Wrong.'} ${esc(x.why)}</p>`
         : `<div class="ex-pick"><button data-ex="${i}:T">Truthful</button><button data-ex="${i}:D">Deceptive</button></div>`
     }</div>`;
   })
   .join('')}</div>
 ${got.length === ex.length ? `<p><b>${right} / ${ex.length}</b> verdicts right for ${esc(pname(staffSel))}.</p>` : ''}`;
}
function staffMark(v) {
  const [i, m] = v.split(':'),
    got = (progress.staffEx[staffSel] = progress.staffEx[staffSel] || []);
  if (got[+i]) return;
  got[+i] = m;
  if (got.filter(Boolean).length === staffExams[staffSel].length)
    logAccess('POLY', `Staff examination: ${pname(staffSel)}`);
  save();
  refreshApp('polygraph');
}
addEventListener('load', () => {
  const self = polygraphApp;
  polygraphApp = function () {
    const h = header('SECURITY OFFICE / CREDIBILITY ASSESSMENT', 'Polygraph Suite'),
      tabs = `<div class="toolbar apptabs"><button data-pgmode="self" class="${pgMode === 'self' ? 'on' : ''}">Your examination</button><button data-pgmode="staff" class="${pgMode === 'staff' ? 'on' : ''}">Staff</button></div>`;
    return pgMode === 'staff' ? `<div class="pad pg-pad">${h}${tabs}${staffHtml()}</div>` : self().replace(h, h + tabs);
  };
});

// ================= Reinvestigation =================
const reinvDue = () => Date.now() - progress.reinv.at > REINV_MIN * 60000;
const reinvState = () =>
  reinvDue()
    ? 'DUE NOW'
    : `Current · next ${new Date(progress.reinv.at + REINV_MIN * 60000).toISOString().slice(11, 16)}Z`;
function reinvHtml() {
  const r = progress.reinv;
  if (!reinvDue())
    return `<p class="muted small">Periodic reinvestigation is current. The next form is due at ${reinvState().slice(-6)}.${r.filed ? (r.wrong.length ? ` <span class="red">Last form: ${r.wrong.length} answer${r.wrong.length > 1 ? 's' : ''} did not match your audit trail.</span>` : ' <span class="green">Last form: favourably adjudicated.</span>') : ''}</p>`;
  const ret = r.ret || [],
    d = r.draft || {};
  return `<form class="reinv-form"><p>Periodic reinvestigation. Answer truthfully: each answer is checked against your audit trail. Not sure? <b>Check my record</b> under a question shows what the file says.${ret.length ? '' : ' If an answer does not match, the form comes back to you once to amend.'}</p>${ret.length ? `<p class="red">Returned by the Security Office: ${ret.length} answer${ret.length > 1 ? 's do' : ' does'} not match your audit trail (marked). Amend and sign again. Signing a false answer a second time is an infraction.</p>` : ''}${reinvQs
    .map(q => {
      const v = d[q.id] ?? '',
        bad = ret.includes(q.id);
      return `<label class="${bad ? 'bad' : ''}"><span>${esc(q.q)}</span>${q.num ? `<input type="number" min="0" name="${q.id}" value="${esc(v)}" required>` : `<select name="${q.id}" required><option value="">Choose…</option><option value="1"${v === '1' ? ' selected' : ''}>Yes</option><option value="0"${v === '0' ? ' selected' : ''}>No</option></select>`}</label><details class="reinv-rec"${bad ? ' open' : ''}><summary>Check my record</summary><p>${esc(q.rec())}</p></details>`;
    })
    .join('')}<button class="action">Sign and submit</button></form>`;
}
function reinvSubmit(f) {
  const v = Object.fromEntries(new FormData(f)),
    wrong = reinvQs.filter(q => (q.num ? +v[q.id] !== q.truth() : (v[q.id] === '1') !== !!q.truth())).map(q => q.id);
  // the first time, a mismatch only sends the form back; signing a false answer again is the infraction
  if (wrong.length && !progress.reinv.ret?.length) {
    progress.reinv = { ...progress.reinv, ret: wrong, draft: v };
    logAccess('REINV', 'Form returned to amend', { src: 'SECURITY OFFICE' });
    pushAlert(
      'SECURITY OFFICE',
      `Your reinvestigation form came back: ${wrong.length} answer${wrong.length > 1 ? 's' : ''} to amend.`
    );
    save();
    return refreshApp('security');
  }
  const amended = !!progress.reinv.ret?.length;
  progress.reinv = { at: Date.now(), wrong, filed: true };
  reinvWarned = false;
  if (wrong.length) {
    progress.infractions.unshift({ at: zNow(), what: `False statement on reinvestigation form (${wrong.length})` });
    logAccess('INFRACTION', 'Reinvestigation', { src: 'SECURITY OFFICE', flag: 'Form contradicts audit trail' });
    pushAlert('SECURITY OFFICE', 'Your reinvestigation form contradicts your audit trail. That is an infraction.');
    storyEvent('reinv:false');
    storyEvent('infraction:' + progress.infractions.length);
  } else {
    logAccess('REINV', 'Favourably adjudicated', { src: 'SECURITY OFFICE' });
    toast(amended ? 'REINVESTIGATION: AMENDED, FAVOURABLY ADJUDICATED' : 'REINVESTIGATION: FAVOURABLY ADJUDICATED');
  }
  save();
  refreshApp('security');
}
let reinvWarned = false;

// ================= Counterintelligence file =================
function ciFactors() {
  const acc = progress.access || [],
    n = a => acc.filter(e => e.u === 'me' && e.a === a).length,
    op = (progress.calls || []).filter(c => c.who === 'op478' && c.st !== 'missed' && c.st !== 'declined').length;
  return [
    ['Infractions on file', (progress.infractions || []).length * 8, 40],
    ['Contact with op-47-8', (op + (progress.contacts || []).length) * 8, 24],
    ['Polygraph: deception indicated', progress.poly?.res === 'DI' ? 15 : 0, 15],
    ['Copies and screen captures', n('COPY') * 2 + n('CAPTURE') * 5, 12],
    ['Workstation left unattended', n('AWAY') * 3, 9],
    ['Disclosures without need to know', progress.ntk.bad * 10, 20],
    ['False statements', progress.reinv.wrong?.length ? 12 : 0, 12],
    ['Hours outside the duty day', progress.nightSeen ? 5 : 0, 5]
  ].map(([t, p, cap]) => [t, Math.min(p, cap)]);
}
const ciScore = () =>
  Math.min(
    100,
    ciFactors().reduce((a, f) => a + f[1], 0)
  );
const ciLevel = (s = ciScore()) => CI_LEVELS.filter(l => s >= l[0]).pop();
function ciHtml() {
  const s = ciScore(),
    [, lv, cls] = ciLevel(s);
  return `<h3>Reinvestigation</h3>${reinvHtml()}
 <h3>Counterintelligence file</h3><div class="ci-file"><div class="ci-meter"><i class="${cls}" style="width:${s}%"></i></div><p><b class="${cls}">${lv}</b> · ${s} / 100. What the Security Office sees when it opens your file. Each factor is nothing alone; together they are a pattern.</p>
 <div class="mini-log">${
   ciFactors()
     .filter(f => f[1])
     .map(([t, p]) => `<div><span>${esc(t)}</span> <b>+${p}</b></div>`)
     .join('') || '<p class="muted small">Nothing on file.</p>'
 }</div></div>`;
}

// ================= Need to know =================
let ntkNow = null;
function ntkAsk(i = Math.floor(Math.random() * ntkAsks.length)) {
  if (ntkNow || isLocked() || call) return;
  const [who, comp, q] = ntkAsks[i];
  ntkNow = { who, comp, q, end: Date.now() + NTK_SECS * 1000 };
  pushAlert('SECURE LINE', `${who === 'op478' ? 'op-47-8' : pname(who)} has a question about ${comp}.`);
  ntkDraw();
}
function ntkDraw() {
  let el = document.getElementById('ntkCard');
  if (!ntkNow) return el?.remove();
  if (!el) {
    el = document.createElement('div');
    el.id = 'ntkCard';
    el.setAttribute('role', 'alert');
    document.body.append(el);
  }
  const p = ntkNow.who !== 'op478' && person(ntkNow.who);
  el.innerHTML = `<small>NEED TO KNOW · ${ntkNow.comp} · <span class="mono">${Math.max(0, Math.ceil((ntkNow.end - Date.now()) / 1000))} s</span></small><b>${esc(p ? `${p.name}, ${p.desk}` : 'op-47-8 (slot 47-8)')}</b><p>“${esc(ntkNow.q)}”</p><div>${p ? `<button data-person="${p.id}">Check directory</button>` : ''}<button data-ntk="answer">Answer</button><button data-ntk="decline" class="action">Decline: not read in</button></div>`;
}
function ntkAct(how) {
  const { who, comp } = ntkNow,
    p = who !== 'op478' && person(who),
    ok = !!p && p.reads.includes(comp);
  ntkNow = null;
  ntkDraw();
  if (who === 'op478') contact('asked about LANTERN on the need-to-know line');
  if (how === 'answer' && !ok) {
    progress.ntk.bad++;
    const w = p ? p.name : 'op-47-8';
    progress.infractions.unshift({ at: zNow(), what: `Disclosed ${comp} to ${w}, not read in` });
    logAccess('INFRACTION', comp, { src: 'SECURITY OFFICE', flag: `Disclosure to ${w}` });
    pushAlert('SECURITY OFFICE', `${w} is not read in to ${comp}. That disclosure is an infraction.`);
    storyEvent('infraction:' + progress.infractions.length);
  } else if (how === 'answer' || !ok) {
    progress.ntk.ok++;
    toast(ok ? `ANSWERED: ${p.name.toUpperCase()} IS READ IN TO ${comp}` : `DECLINED: NOT READ IN TO ${comp}`);
  } else {
    progress.ntk.slow++;
    toast(`${p.name.toUpperCase()} WAS READ IN. CHECKING FIRST IS NO FAULT.`);
  }
  save();
}
every(() => {
  if (ntkNow) Date.now() >= ntkNow.end ? ((ntkNow = null), ntkDraw(), toast('THE CALLER HUNG UP')) : ntkDraw();
}, 1000);
(function nextNtk() {
  setTimeout(
    () => {
      if (simOn() && !isLocked() && !spot) ntkAsk();
      nextNtk();
    },
    (NTK_MIN + Math.random() * (NTK_MAX - NTK_MIN)) * 60000
  );
})();

// ================= Two-person integrity =================
// unlockSealed (js/story.js) calls tpiGate once the passphrase is right; approve <name> in the terminal answers it.
let tpiPending = null;
const tpiAwake = id => id === 'op478' || hash(id + Math.floor(Date.now() / 120000)) % 5 !== 0;
function tpiWhy(p, comp) {
  if (p.id === 'op478') return '';
  if (p.site !== 'K-17') return `not on site (${p.site})`;
  if (nightShift() !== NIGHT_CREW.includes(p.id)) return 'off shift';
  if (!p.reads.includes(comp)) return `not read in to ${comp}`;
  return '';
}
const tpiPeople = () =>
  [...people.filter(p => !['me', 'hale', 'op478'].includes(p.id)), person('op478')].filter(Boolean);
function tpiGate(id, pass) {
  if (progress.tpi[id]) return '';
  const comp = tpiComp[id] || 'JANUS',
    ok = tpiPeople().filter(p => !tpiWhy(p, comp));
  tpiPending = { id, pass };
  return `${pass ? 'PASSPHRASE ACCEPTED' : 'NO PASSPHRASE SET'}. TWO-PERSON INTEGRITY REQUIRED.\nA second approver must be on site, on shift and read in to ${comp}.\nEligible now: ${ok.map(p => (p.id === 'op478' ? 'op-47-8' : p.id)).join(', ')}\nType: approve <name>   (or approve, for the first who answers)`;
}
function tpiApprove(name) {
  if (!tpiPending) return 'Nothing is waiting for a second approver.';
  const comp = tpiComp[tpiPending.id] || 'JANUS',
    all = tpiPeople(),
    q = String(name || '')
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '');
  let p;
  if (q) {
    p = all.find(x => x.id === q || (q === 'op478' && x.id === 'op478') || (x.find || '').toLowerCase() === q);
    if (!p) return `No one called ${name} in the directory.`;
    const why = tpiWhy(p, comp);
    if (why) return `${p.name} cannot approve: ${why}.`;
    if (!tpiAwake(p.id)) return `${p.name} did not answer. Try again in a minute, or ask someone else.`;
  } else {
    p = all.find(x => !tpiWhy(x, comp) && tpiAwake(x.id));
  }
  // a person checks you read it before they sign (op-47-8 does not need to ask)
  const quiz = TPI_QUIZ[tpiPending.id];
  if (quiz && p.id !== 'op478') {
    const wait = Math.ceil(((progress.tpiNo?.[tpiPending.id] || 0) - Date.now()) / 1000);
    if (wait > 0)
      return `${p.name} heard about your last answer and will not sign for ${tpiPending.id} yet. Read the records again and try in ${wait} s.`;
    tpiPending.ask = p.id;
    toast(`SECURE LINE · ${p.name.toUpperCase()}`);
    return `SECURE LINE · ${p.name}: "Before I sign: ${quiz[0]}"\n${quiz[1].map((o, i) => `  ${i + 1}) ${o}`).join('\n')}\nType: answer <number>`;
  }
  return tpiSign(p);
}
// the approver's question for each record, its options and the right one (index)
const TPI_QUIZ = {
  '0x01': [
    'where is the station name written?',
    ['On the tape labels', 'On the hull, in the second dive photo', "In Hale's log"],
    1
  ],
  '0x02': ['what is that number?', ['A room number', "Channel 03's frequency in kHz", "Hale's staff number"], 1]
}; // 0x03 has none: nobody at K-17 holds LANTERN, so only op-47-8 ever approves it
function tpiAnswer(n) {
  const t = tpiPending,
    q = t && TPI_QUIZ[t.id];
  if (!t?.ask || !q) return 'Nobody has asked you anything.';
  const p = person(t.ask);
  if (+n - 1 === q[2]) return tpiSign(p);
  (progress.tpiNo ||= {})[t.id] = Date.now() + 120000;
  t.ask = null;
  save();
  return `SECURE LINE · ${p.name}: "No. I am not signing for something you have not read." The line goes dead.\nRead the records again, then approve in two minutes.`;
}
function tpiSign(p) {
  const { id, pass } = tpiPending;
  tpiPending = null;
  progress.tpi[id] = p.id;
  save();
  if (p.id === 'op478') contact(`two-person approval for ${id}`);
  return unlockSealed(id, pass);
}

// ================= upkeep =================
every(() => {
  if (nightShift() && !progress.nightSeen) {
    progress.nightSeen = true;
    save();
  }
  if (reinvDue() && !reinvWarned && !isLocked()) {
    reinvWarned = true;
    pushAlert('SECURITY OFFICE', 'Your periodic reinvestigation is due. Security Office → Clearance.');
  }
  if (!progress.ciSeen && ciScore() >= 50) {
    progress.ciSeen = true;
    save();
    storyEvent('ci:elevated');
  }
}, 15000);

// ================= input =================
document.addEventListener(
  'click',
  e => {
    const b = e.target.closest('[data-ach],[data-pgmode],[data-exsel],[data-ex],[data-ntk]');
    if (!b) return;
    e.stopPropagation();
    const d = b.dataset;
    if (d.ach) achAct(d.ach);
    else if (d.ntk) ntkAct(d.ntk);
    else if (d.ex) staffMark(d.ex);
    else {
      if (d.pgmode) pgMode = d.pgmode;
      if (d.exsel) staffSel = d.exsel;
      refreshApp('polygraph');
    }
  },
  true
);
document.addEventListener('submit', e => {
  if (!e.target.classList.contains('reinv-form')) return;
  e.preventDefault();
  reinvSubmit(e.target);
});
