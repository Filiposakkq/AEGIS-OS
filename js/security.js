// Security Office: your clearance card, compartment read-in briefings (brief → questions → sign the
// nondisclosure agreement), and access requests that the Special Security Officer reviews over a few minutes.
// Data: js/data/security.js. Read-ins are kept in progress.briefed, requests in progress.requests.
// Loaded before js/app.js; uses its helpers only when called.

let secTab = 'comps',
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
  return ['request', 'Needs an approved access request.'];
}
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
   ['Clearance', 'TOP SECRET'],
   ['Eligibility', 'SCI · SAP by name'],
   ['Investigation', 'Tier 5 · closed 2029-11'],
   ['Polygraph', 'Full scope · 2030-06'],
   ['Reinvestigation', 'Due 2034-11'],
   ['Access level', '5 (whole local archive)'],
   ['Caveat', 'NOFORN'],
   ['Infractions', (progress.infractions || []).length ? `${progress.infractions.length} on file` : 'None']
 ])}</div></div>
 <div class="sec-card-reads">${reads.map(c => `<span class="readin on">✓ ${c}</span>`).join('')}</div></div>`;
}
function securityApp() {
  const pend = progress.requests.filter(r => r.state === 'SUBMITTED' || r.state === 'IN REVIEW').length,
    ready = ALL_COMPS.filter(c => eligibility(c)[0] === 'brief').length;
  const tabs = `<div class="toolbar sec-tabs apptabs">${[
    ['comps', 'Compartments' + (ready ? ` (${ready})` : '')],
    ['reqs', 'Requests' + (pend ? ` (${pend})` : '')],
    ['card', 'My clearance']
  ]
    .map(([k, n]) => `<button data-sectab="${k}" class="${secTab === k ? 'on' : ''}">${n}</button>`)
    .join('')}<span class="muted">Special Security Officer: ${esc(pname(SSO))}</span></div>`;
  let body = '';
  if (secBrief) body = briefHtml();
  else if (secTab === 'card')
    body = `${clearanceCard()}<h3>How access works</h3><p>Your <b>clearance</b> (TOP SECRET) says how secret a record you may read. A <b>read-in</b> says which compartments. SI and TK come with your billet; every other compartment needs a short briefing and a signed agreement. Some need an approved access request first. <button class="rec-link" data-guide="access">Handbook: clearances</button></p>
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
    body = `<div class="sec-comps">${ALL_COMPS.map(c => {
      const d = compDefs[c],
        [st, why] = eligibility(c);
      if (st === 'hidden') return '';
      const pr = pendingReq(c);
      return `<div class="sec-comp s-${st}"><div class="sec-comp-h"><b>${esc(c)}</b>${stateChip(st)}</div><small>${esc(d.kind)} · billet ${esc(d.billet)}</small><p>${esc(d.covers)}</p><p class="muted small">${esc(pr ? `${pr.id} is ${pr.state.toLowerCase()}.` : why)}</p>
  ${st === 'brief' ? `<button class="action" data-brief="${c}">Start briefing</button>` : st === 'request' || st === 'frozen' || st === 'never' ? (pr ? '' : `<button data-reqnew="${c}">Request access</button>`) : ''}</div>`;
    }).join('')}</div>`;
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
    if (!e.target.classList.contains('sec-sign')) return;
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
