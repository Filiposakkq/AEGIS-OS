// Security Office: your clearance card, compartment read-in briefings (brief → questions → sign the
// nondisclosure agreement), and access requests that the Special Security Officer reviews over a few minutes.
// Data: js/data/security.js. Read-ins are kept in progress.briefed, requests in progress.requests.
// Loaded before js/app.js; uses its helpers only when called.

let secTab = 'comps',
  secOut = null, // compartment being read out
  secBrief = null,
  secReq = null;
const SSO = 'quill';
const compRe = c => (COMPARTMENTS.find(x => x[0] === c) || [])[1];
const approvedFor = c => progress.requests.some(r => r.c === c && r.state === 'APPROVED');
// What you can do about a compartment: in (read in), brief (briefing available), request, frozen, never, hidden
function eligibility(c) {
  const d = compDefs[c];
  if (isReadIn(c))
    return ['in', c === 'IRON VEIL' && !progress.briefed.includes(c) ? 'Inferred from your own analysis.' : 'Read in.'];
  if (suspended()) return ['frozen', 'Your clearance is suspended until your debrief.'];
  if (d.stage && stage() < d.stage) return ['hidden', ''];
  if (approvedFor(c)) return ['brief', 'Request approved. Take the briefing to be read in.'];
  if (c === 'NIGHTGLASS' || c === 'BLUEBOOK') return ['brief', 'Part of your K-17 billet.'];
  if (c === 'GATEWAY')
    return stage() >= 1 || (typeof score === 'function' && score() >= 25)
      ? ['brief', 'Open to Analyst rank and above.']
      : ['request', 'Analyst rank, or an approved access request.'];
  if (c === 'JANUS')
    return stage() >= 1
      ? ['brief', 'Opened by the root audit.']
      : ['frozen', 'Read-ins are frozen until root audit 0x00 is restored.'];
  if (c === 'LANTERN') return ['brief', 'Sponsored by Archive Custody.'];
  if (c === 'IRON VEIL') return ['never', 'Not releasable to K-17 staff.'];
  if (c === 'KESTREL')
    return isReadIn('NIGHTGLASS') && dutyGrade() >= 4
      ? ['brief', 'Offered to Duty Commanders read into NIGHTGLASS.']
      : ['frozen', `Needs a NIGHTGLASS read-in and duty grade ${DUTY[4].name}.${kesBlock()}`];
  return ['request', 'Needs an approved access request.'];
}
// what keeps your duty grade under DUTY COMMANDER: the first station not held, often one that stood you down
const kesBlock = () => {
  const g = dutyGrade(),
    k = DUTY_DESKS[g];
  if (g >= 4 || !k) return '';
  const n = QUALS[k].name;
  return ` You are ${DUTY[g].name}: ${Q(k).suspended ? `${n} stood you down, so fly its check ride again` : `qualify on ${n}`}.`;
};
const stateChip = s =>
  ({
    in: '<i class="sec-chip in">✓ READ IN</i>',
    brief: '<i class="sec-chip brief">BRIEFING READY</i>',
    request: '<i class="sec-chip req">REQUEST ACCESS</i>',
    frozen: '<i class="sec-chip frz">FROZEN</i>',
    never: '<i class="sec-chip no">NOT OFFERED</i>'
  })[s] || '';
const pendingReq = c => progress.requests.find(r => r.c === c && (r.state === 'SUBMITTED' || r.state === 'IN REVIEW'));
const pname = id => (typeof person === 'function' && person(id)?.name) || id;

// ---------- briefing ----------
const shuffle = (a, seed) =>
  a
    .map((x, i) => [hash(seed + i), x])
    .sort((p, q) => p[0] - q[0])
    .map(p => p[1]);
function startBrief(c) {
  if (progress.briefed.length >= READIN_CAP && !progress.briefed.includes(c)) {
    toast(`YOU HOLD ${READIN_CAP} READ-INS, THE MOST YOUR BILLET ALLOWS. READ OUT OF ONE FIRST.`);
    secBrief = null;
    secTab = 'comps';
    return showSecurity();
  }
  const d = compDefs[c];
  const g = generalQ[hash(c + progress.briefed.length) % generalQ.length];
  secBrief = {
    c,
    step: 'read',
    qs: [...d.q, g].map((q, i) => ({
      ...q,
      order: shuffle([0, 1, 2].slice(0, q.a.length), c + i + Date.now()),
      picked: []
    })),
    sig: ''
  };
  secTab = 'comps';
  showSecurity();
}
function briefHtml() {
  const b = secBrief,
    d = compDefs[b.c],
    steps = ['read', 'quiz', 'sign'],
    k = steps.indexOf(b.step);
  const head = `<div class="sec-steps">${['Briefing', 'Questions', 'Sign NDA'].map((n, i) => `<span class="${i < k ? 'ok' : i === k ? 'on' : ''}">${i < k ? '✓' : i + 1} ${n}</span>`).join('')}</div>
 <div class="sec-brief-head"><div><small>INDOCTRINATION BRIEFING</small><h2>${esc(b.c)}</h2><span>${esc(d.kind)} · billet ${esc(d.billet)} · control officer ${esc(pname(d.officer))}</span></div><button class="rec-link" data-sec="cancel">Cancel</button></div>`;
  if (b.step === 'read')
    return `${head}<div class="cls-banner cls-${b.c === 'GATEWAY' || b.c === 'JANUS' || b.c === 'LANTERN' || b.c === 'IRON VEIL' ? 'sap' : 'ts'}">TOP SECRET//${b.c === 'GATEWAY' || b.c === 'JANUS' || b.c === 'LANTERN' || b.c === 'IRON VEIL' ? 'SAR-' + b.c.replace(' ', '') : b.c}//NOFORN</div>
  <div class="sec-text">${d.brief.map(p => `<p>${esc(p)}</p>`).join('')}<h4>Handling rules</h4><ol>${d.rules.map(r => `<li>${esc(r)}</li>`).join('')}</ol></div>
  <div class="toolbar"><button class="action" data-sec="toquiz">I have read the briefing ›</button></div>`;
  if (b.step === 'quiz') {
    const done = b.qs.every(q => q.picked.includes(q.ok));
    return `${head}<p class="muted">Answer all three to continue. A wrong answer shows why; pick again.</p>${b.qs
      .map((q, i) => {
        const right = q.picked.includes(q.ok);
        return `<div class="sec-q${right ? ' right' : ''}"><b>${i + 1}. ${esc(q.q)}</b><div class="sec-opts">${q.order
          .map(o => {
            const p = q.picked.includes(o);
            return `<button data-secq="${i}" data-opt="${o}" class="${p ? (o === q.ok ? 'right' : 'wrong') : ''}"${right || p ? ' disabled' : ''}>${p ? (o === q.ok ? '✓ ' : '✕ ') : ''}${esc(q.a[o])}</button>`;
          })
          .join(
            ''
          )}</div>${q.picked.length ? `<p class="${right ? 'green' : 'amber'} small">${esc(q.why)}</p>` : ''}</div>`;
      })
      .join('')}
  <div class="toolbar"><button class="action" data-sec="tosign"${done ? '' : ' disabled'}>Continue to the agreement ›</button></div>`;
  }
  return `${head}<div class="sec-nda"><b>SENSITIVE COMPARTMENTED INFORMATION NONDISCLOSURE AGREEMENT</b><small>AEGIS FORM 4414 · ${esc(b.c)} · BILLET ${esc(d.billet)}</small>
  <ol><li>I will not disclose ${esc(b.c)} information to anyone not read into ${esc(b.c)}.</li><li>I will discuss it only in a SCIF and store it only on the black network.</li><li>I will report any loss, compromise or approach to the Security Office at once.</li><li>These duties continue after I am debriefed, for life.</li></ol>
  <form class="sec-sign"><label>Type your operator ID to sign <small>(A-7742-06)</small></label><input class="address" autocomplete="off" placeholder="A-7742-06" aria-label="Operator ID"><button class="action">Sign and read in</button></form></div>`;
}
function finishBrief() {
  const c = secBrief.c;
  if (!progress.briefed.includes(c)) progress.briefed.push(c);
  if (!progress.readins.includes(c)) progress.readins.push(c);
  save();
  if (typeof logAccess === 'function') logAccess('READ-IN', c, { src: 'SECURITY OFFICE' });
  secBrief = null;
  secTab = 'comps';
  toast('READ IN: ' + c);
  if (typeof logNote === 'function')
    logNote('SECURITY OFFICE / READ IN', `You are read into ${c}. Its withheld annexes now open for you.`);
  refreshApp('security');
  // open records in that compartment: the annex can now be decrypted
  for (const w of windows.values()) {
    if (!w.dataset.id.startsWith('file:')) continue;
    const d = w.querySelector('[data-action="decrypt"][data-locked]');
    if (!d) continue;
    const left = d.dataset.locked.split(', ').filter(x => !isReadIn(x));
    if (left.length) d.dataset.locked = left.join(', ');
    else {
      delete d.dataset.locked;
      d.textContent = 'Decrypt annex';
      w.querySelector('.withheld')?.remove();
    }
  }
}

// ---------- access requests ----------
function openRequest(c, rec) {
  secReq = { c: c || '', recs: rec && progress.seen.includes(rec) ? [rec] : [], reason: 0, q: '' };
  secTab = 'reqs';
  secBrief = null;
  showSecurity();
}
function showSecurity() {
  const w = windows.get('security');
  if (w) {
    refreshApp('security');
    focus(w);
  } else openApp('security');
}
function reqFormHtml() {
  const r = secReq,
    choices = ALL_COMPS.filter(c => ['request', 'frozen', 'never'].includes(eligibility(c)[0]) && !pendingReq(c));
  const opened = progress.seen
    .map(id => findFile(id))
    .filter(Boolean)
    .filter(f => !r.q || (f.id + ' ' + f.title).toLowerCase().includes(r.q.toLowerCase()))
    .slice(0, 40);
  if (!choices.length)
    return `<div class="sec-form"><p class="muted">There is nothing you can request right now: every compartment is either read in, ready for briefing or already under review.</p><button class="rec-link" data-sec="closereq">Close</button></div>`;
  if (!choices.includes(r.c)) r.c = choices[0];
  return `<div class="sec-form"><h3>New access request</h3><div class="sec-field"><label>Compartment</label><div class="sec-pills">${choices.map(c => `<button data-reqc="${c}" class="${r.c === c ? 'on' : ''}">${c}</button>`).join('')}</div></div>
 <div class="sec-field"><label>Reason</label><div class="sec-pills">${requestReasons.map((t, i) => `<button data-reqr="${i}" class="${r.reason === i ? 'on' : ''}">${esc(t)}</button>`).join('')}</div></div>
 <div class="sec-field"><label>Justification: cite up to 3 records you have read (${r.recs.length}/3)</label><input class="address sec-recq" placeholder="Filter the records you have read" value="${esc(r.q)}" aria-label="Filter records">
 <div class="sec-recs">${opened.map(f => `<button data-reqf="${f.id}" class="${r.recs.includes(f.id) ? 'on' : ''}"><b>${f.id}</b><span>${esc(f.title)}</span></button>`).join('') || '<p class="muted small">You have not read any records that match.</p>'}</div></div>
 <div class="toolbar"><button class="action" data-sec="submit"${r.recs.length ? '' : ' disabled'}>Submit to the Security Office</button><button class="rec-link" data-sec="closereq">Cancel</button></div></div>`;
}
function submitRequest() {
  const r = secReq,
    n = progress.requests.length + 1,
    id = 'RQ-' + String(4100 + n);
  progress.requests.unshift({
    id,
    c: r.c,
    recs: r.recs.slice(0, 3),
    reason: requestReasons[r.reason],
    at: Date.now(),
    due: Date.now() + 45000 + Math.random() * 45000,
    state: 'SUBMITTED',
    by: '',
    note: ''
  });
  save();
  if (typeof logAccess === 'function') logAccess('REQUEST', r.c + ' / ' + id, { src: MY_TERM });
  secReq = null;
  toast(id + ' SUBMITTED');
  refreshApp('security');
}
function decide(r) {
  const c = r.c,
    re = compRe(c),
    rel = r.recs.filter(id => {
      const f = findFile(id);
      return f && re && re.test([f.id, f.title, f.subject, f.body, f.evidence, f.assessment, f.lore || ''].join(' '));
    }).length;
  if (c === 'IRON VEIL') {
    if (stage() >= 4)
      return ['APPROVED', 'op478', 'Approved by slot 47-8. There is no request record on the VANTA-3 side.'];
    return [
      'DENIED',
      'kade',
      'IRON VEIL is not releasable to K-17 staff. Request forwarded to the programme and closed.'
    ];
  }
  if (c === 'KESTREL')
    return [
      'DENIED',
      'sato',
      `KESTREL control goes to Duty Commanders read into NIGHTGLASS. Citations do not change that.`
    ];
  if (c === 'JANUS' && stage() < 1)
    return ['DENIED', SSO, 'JANUS read-ins are frozen until root audit 0x00 is restored.'];
  if (rel >= 2)
    return [
      'APPROVED',
      compDefs[c].officer,
      `Need-to-know established by ${rel} cited records. Report for your briefing.`
    ];
  return [
    'DENIED',
    SSO,
    rel
      ? `Only ${rel} of the cited records concerns ${c}. Cite at least two.`
      : `None of the cited records concerns ${c}. Need-to-know not established.`
  ];
}
function requestTick() {
  if (document.hidden) return;
  let changed = false;
  for (const r of progress.requests) {
    if (r.state === 'SUBMITTED' && Date.now() > r.at + 10000) {
      r.state = 'IN REVIEW';
      r.by = SSO;
      changed = true;
    }
    if (r.state === 'IN REVIEW' && Date.now() >= r.due) {
      const [st, by, note] = decide(r);
      Object.assign(r, { state: st, by, note, done: Date.now() });
      changed = true;
      if (typeof logAccess === 'function')
        progress.access.unshift({
          at: Date.now(),
          u: by,
          a: st === 'APPROVED' ? 'APPROVE' : 'DENY',
          o: r.c + ' / ' + r.id,
          src: by === 'op478' ? 'k17-sl4-11' : 'SECURITY OFFICE',
          ...(by === 'op478' ? { flag: 'Approver is not a logged-in operator' } : {})
        });
      const t = `${r.id} ${st}`,
        m = `${r.c}: ${note}`;
      if (typeof simLoud === 'function' && simLoud() && !locked()) pushAlert('SECURITY OFFICE / ' + t, m);
      else if (typeof logNote === 'function') logNote('SECURITY OFFICE / ' + t, m);
      if (st === 'APPROVED') checkReadIns(true);
    }
  }
  if (changed) {
    save();
    refreshApp('security');
    refreshApp('accesslog');
  }
}
window.addEventListener('load', () => setInterval(requestTick, 3000));

// ---------- app ----------
function clearanceCard() {
  const me = person('me'),
    reads = readInRules();
  return `<div class="sec-card"><div class="sec-card-top"><b>AEGIS DIRECTORATE</b><span>SECURITY CLEARANCE</span></div><div class="sec-card-body">${staffBadge(me, true)}
 <div>${spec([
   ['Holder', 'A-7742-06 (reference session)'],
   ['Clearance', suspended() ? 'SECRET (TOP SECRET suspended)' : 'TOP SECRET'],
   ['Eligibility', 'SCI · SAP by name'],
   ['Investigation', 'Tier 5 · closed 2029-11'],
   ['Polygraph', 'Full scope · 2030-06'],
   ['Reinvestigation', reinvState()],
   ['CI file', ciLevel()[1]],
   ['Access level', '5 (whole local archive)'],
   ['Caveat', 'NOFORN'],
   ['Container', `${SAFE.id} · combination ${SAFE.combo.join('-')}`],
   ['Infractions', (progress.infractions || []).length ? `${progress.infractions.length} on file` : 'None']
 ])}</div></div>
 <div class="sec-card-reads">${reads.map(c => `<span class="readin on">✓ ${c}</span>`).join('')}</div></div>`;
}
function securityApp() {
  const pend = progress.requests.filter(r => r.state === 'SUBMITTED' || r.state === 'IN REVIEW').length,
    ready = ALL_COMPS.filter(c => eligibility(c)[0] === 'brief').length;
  const due = progress.contacts.filter(x => x.st !== 'filed').length;
  const tabs = `<div class="toolbar sec-tabs apptabs">${[
    ...(suspended() ? [['debrief', 'Debrief ⚠']] : []),
    ['comps', 'Read-ins' + (ready ? ` (${ready})` : '')],
    ['reqs', 'Requests' + (pend ? ` (${pend})` : '')],
    ['reports', 'Reports' + (due ? ` (${due})` : '')],
    ['escort', 'Escorts'],
    ['card', 'Clearance']
  ]
    .map(([k, n]) => `<button data-sectab="${k}" class="${secTab === k ? 'on' : ''}">${n}</button>`)
    .join('')}<span class="muted">Special Security Officer: ${esc(pname(SSO))}</span></div>`;
  let body = '';
  if (secBrief) body = briefHtml();
  else if (secOut) body = readoutHtml();
  else if (secTab === 'debrief' && suspended()) body = debriefHtml();
  else if (secTab === 'reports') body = reportsHtml();
  else if (secTab === 'escort') body = escortHtml();
  else if (secTab === 'card')
    body = `${clearanceCard()}${ciHtml()}<h3>How access works</h3><p>Your <b>clearance</b> (TOP SECRET) says how secret a record you may read. A <b>read-in</b> says which compartments. SI and TK come with your billet; every other compartment needs a short briefing and a signed agreement. Some need an approved access request first. <button class="rec-link" data-guide="access">Handbook: clearances</button></p>
  <h3>Security events</h3><div class="mini-log">${
    progress.access
      .filter(e => ['READ-IN', 'REQUEST', 'APPROVE', 'DENY', 'LOGIN'].includes(e.a))
      .slice(0, 10)
      .map(e => `<div><small>${zAt(e.at)}</small> ${esc(e.a)} ${esc(e.o)}</div>`)
      .join('') || '<p class="muted small">None yet.</p>'
  }</div>`;
  else if (secTab === 'reqs')
    body = `${secReq ? reqFormHtml() : `<div class="toolbar"><button class="action" data-sec="newreq">+ New access request</button><span class="muted">Requests are reviewed in a minute or two. You need to cite records that concern the compartment.</span></div>`}
  <div class="sec-reqlist">${progress.requests.map(r => `<div class="sec-req st-${r.state.replace(' ', '-').toLowerCase()}"><div><b>${r.id}</b> <span class="comp">${esc(r.c)}</span> <i>${r.state}</i></div><small>${esc(r.reason)} · cited ${r.recs.map(id => `<button class="rec-link" data-file="${id}">${id}</button>`).join(' ')} · ${zAt(r.at)}</small>${r.by ? `<p>${r.state === 'IN REVIEW' ? 'Assigned to' : r.state === 'APPROVED' ? 'Approved by' : 'Denied by'} <b>${esc(r.by === 'op478' ? 'op-47-8' : pname(r.by))}</b>${r.note ? `: ${esc(r.note)}` : ''}</p>` : ''}${r.state === 'APPROVED' && !isReadIn(r.c) ? `<button class="action" data-brief="${r.c}">Start ${r.c} briefing</button>` : ''}</div>`).join('') || (secReq ? '' : '<p class="muted">No requests yet.</p>')}</div>`;
  else
    body = `<p class="muted small">${progress.briefed.length} of ${READIN_CAP} read-ins held (SI and TK not counted). To take another, read out of one.</p><div class="sec-comps">${ALL_COMPS.map(
      c => {
        const d = compDefs[c],
          [st, why] = eligibility(c);
        if (st === 'hidden') return '';
        const pr = pendingReq(c);
        return `<div class="sec-comp s-${st}"><div class="sec-comp-h"><b>${esc(c)}</b>${stateChip(st)}</div><small>${esc(d.kind)} · billet ${esc(d.billet)}</small><p>${esc(d.covers)}</p><p class="muted small">${esc(pr ? `${pr.id} is ${pr.state.toLowerCase()}.` : why)}</p>
  ${st === 'in' && progress.briefed.includes(c) ? `<button data-readout="${c}">Read out</button>` : ''}${st === 'brief' ? `<button class="action" data-brief="${c}">Start briefing</button>` : st === 'request' || st === 'frozen' || st === 'never' ? (pr ? '' : `<button data-reqnew="${c}">Request access</button>`) : ''}</div>`;
      }
    ).join('')}</div>`;
  return `<div class="pad security">${header('SECURITY OFFICE / SPECIAL SECURITY OFFICER', 'Security Office')}${tabs}${body}</div>`;
}

document.addEventListener(
  'click',
  e => {
    const b = e.target.closest('button');
    if (!b) return;
    const ds = b.dataset;
    if (ds.sectab) {
      secTab = ds.sectab;
      secBrief = null;
      secOut = null;
      refreshApp('security');
      return;
    }
    if (ds.brief) {
      e.stopPropagation();
      startBrief(ds.brief);
      return;
    }
    if (ds.reqnew) {
      openRequest(ds.reqnew, ds.rec);
      return;
    }
    if (ds.getread) {
      e.stopPropagation();
      const c = ds.getread,
        st = eligibility(c)[0];
      if (st === 'brief') startBrief(c);
      else openRequest(['request', 'frozen', 'never'].includes(st) ? c : '', ds.rec);
      return;
    }
    if (ds.secq !== undefined) {
      const q = secBrief.qs[+ds.secq],
        o = +ds.opt;
      if (!q.picked.includes(o)) q.picked.push(o);
      if (o !== q.ok && typeof ping === 'function') ping(220, 0.08, 0.02);
      refreshApp('security');
      return;
    }
    if (ds.reqc) {
      secReq.c = ds.reqc;
      refreshApp('security');
      return;
    }
    if (ds.reqr !== undefined) {
      secReq.reason = +ds.reqr;
      refreshApp('security');
      return;
    }
    if (ds.reqf) {
      const i = secReq.recs.indexOf(ds.reqf);
      if (i >= 0) secReq.recs.splice(i, 1);
      else if (secReq.recs.length < 3) secReq.recs.push(ds.reqf);
      refreshApp('security');
      return;
    }
    switch (ds.sec) {
      case 'cancel':
        secBrief = null;
        refreshApp('security');
        break;
      case 'toquiz':
        secBrief.step = 'quiz';
        refreshApp('security');
        break;
      case 'tosign':
        secBrief.step = 'sign';
        refreshApp('security');
        setTimeout(() => document.querySelector('.sec-sign input')?.focus(), 50);
        break;
      case 'newreq':
        openRequest('');
        break;
      case 'closereq':
        secReq = null;
        refreshApp('security');
        break;
      case 'submit':
        submitRequest();
        break;
    }
  },
  true
);
document.addEventListener(
  'submit',
  e => {
    if (!e.target.classList.contains('sec-sign') || !secBrief) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    const v = e.target.querySelector('input').value.replace(/[\s-]/g, '').toUpperCase();
    if (v === 'A774206') finishBrief();
    else {
      toast('Signature does not match your operator ID.');
      e.target.querySelector('input').select();
    }
  },
  true
);
document.addEventListener('input', e => {
  if (!e.target.classList.contains('sec-recq') || !secReq) return;
  secReq.q = e.target.value;
  const pos = e.target.selectionStart;
  refreshApp('security');
  const i = document.querySelector('.sec-recq');
  if (i) {
    i.focus();
    i.setSelectionRange(pos, pos);
  }
});

// ================= Suspension, contact reports, escorts and read-outs =================
// Data: the end of js/data/security.js.
Object.assign(progress, { debriefs: 0, contacts: [], escorts: [] }, { ...progress });
// Every third infraction suspends TOP SECRET access until a debrief is passed.
function suspended() {
  return (progress.infractions || []).length >= 3 * ((progress.debriefs || 0) + 1);
}
const escortNow = () => progress.escorts.find(x => Date.now() >= x.from && Date.now() < x.to);
const escortNext = () => progress.escorts.find(x => Date.now() < x.to);
const mins = ms => Math.max(0, Math.ceil(ms / 60000)) + ' min';
// Records are refused while suspended (TOP SECRET) or outside an escort (Sublevel 4), whichever way they are opened.
function gate(f) {
  if (suspended() && marking(f).lv === 'TS')
    return ['debrief', 'CLEARANCE SUSPENDED. TOP SECRET RECORDS ARE CLOSED UNTIL YOUR DEBRIEF.'];
  if (escortRecs.includes(f.id) && !escortNow())
    return ['escort', 'THIS RECORD IS KEPT IN ROOM 4-11. BOOK AN ESCORT AT THE SECURITY OFFICE.'];
}
addEventListener('load', () => {
  // openFile, not runFile: the terminal, search, alerts and the induction open records directly
  const of = openFile;
  openFile = function (id) {
    const f = findFile(id),
      g = f && gate(f);
    if (!g) return of.apply(this, arguments);
    toast(g[1]);
    logAccess('DENIED', f.id, { flag: g[0] === 'debrief' ? 'Clearance suspended' : 'No escort' });
    secTab = g[0];
    secBrief = secOut = null;
    showSecurity();
  };
  // contact with op-47-8 must be reported: its calls and its messages
  const inc = incoming;
  incoming = function (c) {
    inc(c);
    if (c.who === 'op478' && call?.c === c) contact('Secure call');
  };
  const pa = pushAlert;
  pushAlert = function (t, m, q) {
    if (/\[op-47-8\]/.test(t)) setTimeout(() => contact('Secure Comms message'));
    return pa(t, m, q);
  };
});

// ---------- debrief: questions about your own audit trail ----------
let debrief = null;
function debriefQs() {
  const real = shuffle(
    progress.access.filter(e => e.u === 'me' && e.src === MY_TERM && !['LOGIN', 'DENIED'].includes(e.a)),
    'd' + progress.debriefs
  ).slice(0, 2);
  // one entry that is not yours: a JANUS echo if there is one, else something you never did
  const echo = progress.access.find(e => e.u === 'me' && e.src !== MY_TERM && /UNREGISTERED/.test(e.src));
  const unseen = data.find(f => !progress.seen.includes(f.id) && marking(f).lv !== 'TS');
  const fake = echo || { a: 'OPEN', o: unseen ? unseen.id : 'AR-064', at: Date.now() - 1800000 };
  return shuffle([...real.map(e => ({ e, yes: true })), { e: fake, yes: false }], 'q' + progress.infractions.length);
}
function debriefHtml() {
  if (!debrief) debrief = { qs: debriefQs(), ans: [] };
  const wait = (progress.debriefFail || 0) + 120000 - Date.now();
  return `<div class="sec-brief-head"><div><small>SECURITY DEBRIEF · ${esc(pname(SSO))} AND H. ARENDT</small><h2>Clearance suspended</h2><span>${progress.infractions.length} infractions on file. TOP SECRET records and new read-ins are closed until you pass.</span></div></div>
 <div class="sec-text"><p>Quill reads from your audit trail. For each entry, say whether it was you. The trail is checked against the terminal it came from: a false denial fails the debrief, and so does owning something you did not do.</p></div>
 ${
   wait > 0
     ? `<p class="amber">Debrief failed: your answers did not match the audit trail. You can sit it again in ${mins(wait)}.</p>`
     : debrief.qs
         .map(
           (q, i) =>
             `<div class="sec-q"><b>${i + 1}. The trail shows <span class="mono">${esc(q.e.a)} ${esc(q.e.o)}</span> at ${zAt(q.e.at)}. Was that you?</b><div class="sec-opts">${[
               'Yes, that was me',
               'No, that was not me'
             ]
               .map(
                 (t, k) =>
                   `<button data-dbq="${i}" data-dba="${k}" class="${debrief.ans[i] === k ? 'right' : ''}">${t}</button>`
               )
               .join('')}</div></div>`
         )
         .join('') +
       `<div class="toolbar"><button class="action" data-sec="debrief"${debrief.ans.filter(x => x !== undefined).length === debrief.qs.length ? '' : ' disabled'}>Sign the debrief</button></div>`
 }`;
}
function finishDebrief() {
  const ok = debrief.qs.every((q, i) => (debrief.ans[i] === 0) === q.yes);
  debrief = null;
  if (!ok) {
    progress.debriefFail = Date.now();
    save();
    logAccess('DEBRIEF', 'Failed: answers did not match the trail', { src: 'SECURITY OFFICE', flag: 'Debrief failed' });
    return refreshApp('security');
  }
  // one pass clears every infraction so far, however many thresholds they crossed
  progress.debriefs = Math.floor(progress.infractions.length / 3);
  save();
  logAccess('DEBRIEF', 'Passed: TOP SECRET restored', { src: 'SECURITY OFFICE' });
  pushAlert(
    'SECURITY OFFICE',
    'Debrief passed. Your TOP SECRET access is restored. Quill: "Do not make me do that again."'
  );
  secTab = 'card';
  refreshApp('security');
}

// ---------- contact reports ----------
function contact(how) {
  progress.contacts.unshift({ id: 'CR-' + (3301 + progress.contacts.length), how, at: Date.now(), st: 'due' });
  save();
  pushAlert(
    'SECURITY OFFICE',
    `Contact with op-47-8 (${how}). File a contact report within ${CONTACT_MINUTES} minutes${contactHeld() ? ' after the final act' : ''}.`
  );
  refreshApp('security');
}
function reportsHtml() {
  return `<p class="muted small">Cleared staff report any contact with someone outside the directory within ${CONTACT_MINUTES} minutes. Late or missing reports are infractions, and the polygraph asks about them.</p>
 <div class="sec-reqlist">${
   progress.contacts
     .map(
       x =>
         `<div class="sec-req st-${x.st === 'filed' ? 'approved' : x.st === 'late' ? 'denied' : 'submitted'}"><div><b>${x.id}</b> <span class="comp">op-47-8</span> <i>${x.st === 'filed' ? 'FILED' + (x.late ? ' LATE' : '') : x.st === 'late' ? 'OVERDUE' : 'DUE IN ' + mins(x.at + CONTACT_MINUTES * 60000 - Date.now())}</i></div><small>${esc(x.how)} · ${zAt(x.at)}${x.what ? ' · ' + esc(x.what) : ''}</small>${
           x.st === 'filed'
             ? ''
             : `<div class="sec-opts">${contactKinds.map((k, i) => `<button data-crep="${x.id}" data-ck="${i}">${esc(k)}</button>`).join('')}</div>`
         }</div>`
     )
     .join('') || '<p class="muted">No contacts to report. op-47-8 has not reached you, or has not yet.</p>'
 }</div>`;
}
function fileReport(id, k) {
  const x = progress.contacts.find(c => c.id === id);
  if (!x || x.st === 'filed') return;
  x.late = x.st === 'late';
  x.st = 'filed';
  x.what = contactKinds[k];
  save();
  logAccess('REPORT', id + ' · contact with op-47-8', { src: 'SECURITY OFFICE' });
  toast(`${id} FILED`);
  refreshApp('security');
}

// ---------- escorts ----------
function escortHtml() {
  const e = escortNext();
  return `<p class="muted small">Records kept in room 4-11 are read in the room, with an escort, for ${ESCORT_MINUTES} minutes. When the escort leaves, so do you.</p>
 <div class="sec-comps">${escortRecs
   .map(id => {
     const f = findFile(id);
     return f
       ? `<div class="sec-comp"><b>${esc(id)}</b><p>${esc(f.title)}</p>${escortNow() ? `<button class="rec-link" data-file="${id}">Read in room 4-11 ›</button>` : ''}</div>`
       : '';
   })
   .join('')}</div>
 ${
   e
     ? `<p class="${escortNow() ? 'green' : 'amber'}">${escortNow() ? `Escorted by ${esc(pname(e.who))}. ${mins(e.to - Date.now())} left.` : `${esc(pname(e.who))} is on the way.`} “${esc(escorts[e.who])}”</p>`
     : `<div class="toolbar">${Object.keys(escorts)
         .map(w => `<button class="action" data-escort="${w}">Book ${esc(pname(w))}</button>`)
         .join('')}</div>`
 }`;
}
function bookEscort(who) {
  if (escortNext()) return;
  const from = Date.now() + 15000;
  progress.escorts.unshift({ who, from, to: from + ESCORT_MINUTES * 60000 });
  save();
  logAccess('ESCORT', 'Sublevel 4 with ' + pname(who), { src: 'SECURITY OFFICE' });
  toast(`ESCORT BOOKED · ${pname(who).toUpperCase()} · 15 S`);
  refreshApp('security');
}

// ---------- read-outs ----------
function readoutHtml() {
  return `<div class="sec-nda"><b>DEBRIEFING ACKNOWLEDGEMENT</b><small>AEGIS FORM 4414-D · ${esc(secOut)}</small>
  <ol><li>I have returned or destroyed all ${esc(secOut)} material in my keeping.</li><li>I will not discuss ${esc(secOut)} with anyone, including people still read in, outside a SCIF.</li><li>My duties under Form 4414 continue for life.</li><li>To be read in again I must take the briefing again.</li></ol>
  <form class="sec-sign sec-out"><label>Type your operator ID to be read out <small>(A-7742-06)</small></label><input class="address" autocomplete="off" placeholder="A-7742-06" aria-label="Operator ID"><button class="action">Sign and read out</button></form><p><button class="rec-link" data-sec="cancelout">Cancel</button></p></div>`;
}

// ---------- ticks, clicks and forms ----------
let escortWas = false;
// the final act holds the contact-report clock: nobody files paperwork during the switch-off.
// The clock restarts from the last held moment, so a reload or closed tab mid-act never makes a report late.
const contactHeld = () => typeof actCur === 'function' && actCur()?.id === 'final';
every(() => {
  let ch = false;
  const now = Date.now(),
    held = contactHeld();
  for (const x of progress.contacts)
    if (x.st === 'due' && held) x.at = now;
    else if (x.st === 'due' && now > x.at + CONTACT_MINUTES * 60000) {
      x.st = 'late';
      ch = true;
      progress.infractions.unshift({ at: zNow(), what: `Unreported contact with op-47-8 (${x.id})` });
      logAccess('INFRACTION', x.id, { src: 'SECURITY OFFICE', flag: 'Contact not reported in time' });
      pushAlert('SECURITY OFFICE', `${x.id}: contact with op-47-8 not reported. Infraction logged.`);
      storyEvent('infraction:' + progress.infractions.length);
    }
  const on = !!escortNow();
  if (on !== escortWas) {
    escortWas = on;
    ch = true;
    if (on) pushAlert('SECURITY OFFICE', `Your escort is here. ${ESCORT_MINUTES} minutes in room 4-11.`);
    else {
      for (const id of escortRecs) {
        const w = windows.get('file:' + id);
        if (w) closeWindow(w);
      }
      toast('ESCORT ENDED · SUBLEVEL 4 RECORDS CLOSED');
    }
  }
  if (ch) {
    save();
    refreshApp('security');
  }
}, 2000);
document.addEventListener(
  'click',
  e => {
    const b = e.target.closest(
      '[data-dbq],[data-crep],[data-escort],[data-readout],[data-sec="debrief"],[data-sec="cancelout"]'
    );
    if (!b || !b.closest('.window[data-id="security"]')) return;
    e.stopPropagation();
    const ds = b.dataset;
    if (ds.dbq !== undefined) debrief.ans[+ds.dbq] = +ds.dba;
    else if (ds.crep) return fileReport(ds.crep, +ds.ck);
    else if (ds.escort) return bookEscort(ds.escort);
    else if (ds.readout) secOut = ds.readout;
    else if (ds.sec === 'debrief') return finishDebrief();
    else secOut = null;
    refreshApp('security');
  },
  true
);
document.addEventListener(
  'submit',
  e => {
    if (!e.target.classList.contains('sec-out')) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (e.target.querySelector('input').value.replace(/[\s-]/g, '').toUpperCase() !== 'A774206')
      return toast('Signature does not match your operator ID.');
    progress.briefed = progress.briefed.filter(c => c !== secOut);
    save();
    logAccess('READ-OUT', secOut, { src: 'SECURITY OFFICE' });
    toast('READ OUT: ' + secOut);
    secOut = null;
    refreshApp('security');
  },
  true
);
// the polygraph knows about Sublevel 4 and unreported contacts
polyQs.find(q => q.id === 'p-sl4').truth = () => progress.escorts.some(x => Date.now() >= x.from);
polyQs.splice(-1, 0, {
  id: 'p-report',
  q: 'Have you failed to report a contact?',
  truth: () => progress.contacts.some(x => x.st === 'late' || x.late)
});
