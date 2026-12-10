// Qualification for the facility desks (Air Watch, Site Control). Reaching the rank is not enough:
// pass the training simulator, sign the duty read-in, then fly a check ride under a mentor.
// The desks ask qualMode(k): 'rank' (not yet), 'gate' (the steps screen), 'sim', 'ride' or 'live'.
// In 'sim' and 'ride' the desks run as normal but report each graded call to qualScore() instead of
// counting it, and nothing they do has consequences. Data: js/data/quals.js.

Object.assign(progress, { qual: {} }, { ...progress });
const Q = k =>
  (progress.qual[k] ||= {
    streak: 0,
    simOn: false,
    sim: false,
    read: false,
    ans: {},
    ride: null,
    rideNext: 0,
    done: false
  });
function qualMode(k) {
  const d = QUALS[k],
    q = Q(k);
  if (q.done) return 'live';
  if (!qualOpen(k)) return 'rank';
  if (q.ride) return 'ride';
  if (q.simOn) return 'sim';
  return 'gate';
}
// rank, the desk before it, and the read-in; a desk already started keeps going (saves from before the duty ladder)
const qualMissing = k => {
  const d = QUALS[k];
  return [
    progress.rank < d.rank && `Case rank <b>${ranks[d.rank].name}</b> (you are ${ranks[progress.rank].name})`,
    d.after &&
      !Q(d.after).done &&
      `Qualified on <b>${QUALS[d.after].name}</b> first: duty grade ${DUTY[DUTY_DESKS.indexOf(d.after) + 1].name}`,
    d.comp && !isReadIn(d.comp) && `A <b>${d.comp}</b> read-in from the Security Office${qualFrozen(d.comp)}`
  ];
};
// a read-in the Security Office will not offer yet says why, e.g. KESTREL wants duty grade DUTY COMMANDER
const qualFrozen = c => {
  const e = eligibility(c);
  return e[0] === 'frozen' ? ` (${e[1][0].toLowerCase()}${e[1].slice(1, -1)})` : '';
};
const qualOpen = k => {
  const q = Q(k);
  return !qualMissing(k).some(Boolean) || (progress.rank >= QUALS[k].rank && (q.sim || q.simOn || !!q.ride));
};
// the closed desk: what it needs, ticked off
function qualClosed(k) {
  const d = QUALS[k],
    m = qualMissing(k),
    need = [
      `Case rank ${ranks[d.rank].name}`,
      d.after && `Qualified on ${QUALS[d.after].name}`,
      d.comp && `${d.comp} read-in`
    ];
  return `<p>${esc(d.name)} is issued when you have all of these:</p><ul class="ql-need">${need
    .map((t, i) => (t ? `<li class="${m[i] ? 'no' : 'ok'}">${m[i] || esc(t)}</li>` : ''))
    .join(
      ''
    )}</ul><p class="muted">Then you qualify: simulator, read-in, check ride. Mission Control shows your ladders.</p>`;
}
// the desk runs (tracks move, alarms arrive) in these modes
const qualRuns = k => ['sim', 'ride', 'live'].includes(qualMode(k));
const qualStep = k => {
  const q = Q(k);
  return q.done ? 4 : !q.sim ? 1 : !q.read ? 2 : 3;
};
// one graded call while training or on the check ride; what = one line for the mentor's review
function qualScore(k, ok, what = '') {
  const d = QUALS[k],
    q = Q(k),
    m = qualMode(k);
  if (m === 'sim') {
    q.streak = ok ? q.streak + 1 : 0;
    toast(ok ? `SIMULATOR: RIGHT · ${q.streak} of ${d.sim} in a row` : 'SIMULATOR: WRONG · streak reset');
    if (q.streak >= d.sim) {
      Object.assign(q, { sim: true, simOn: false, streak: 0 });
      pushAlert('TRAINING', `${d.name} simulator passed. Next: the duty read-in.`);
      qualReset(k);
    }
  } else if (m === 'ride') {
    q.ride.n++;
    if (ok) q.ride.ok++;
    (q.ride.calls ||= []).push([ok, what]);
    toast(`CHECK RIDE: ${ok ? 'RIGHT' : 'WRONG'} · ${q.ride.n} of ${d.ride}`);
    if (q.ride.n >= d.ride) {
      const pass = q.ride.ok >= d.rideOk;
      logAccess('QUAL', `${d.name} check ride ${pass ? 'PASSED' : 'FAILED'} ${q.ride.ok}/${q.ride.n}`, {
        src: d.mentorName
      });
      qualReview(k, q.ride);
      const clean = q.ride.ok === q.ride.n;
      q.ride = null;
      storyEvent(`qual:${k}:${pass ? 'pass' : 'fail'}`);
      mentorTrust(k, pass ? (clean ? 3 : 2) : -1);
      if (pass) {
        q.done = true;
        q.suspended = false;
        q.strikes = 0;
        promote('duty', dutyGrade());
        storyEvent(
          { air: 'radar:issued', site: 'site:issued', out: 'out:issued', cmd: 'cmd:issued', kes: 'kes:issued' }[k]
        );
      } else {
        q.rideNext = Date.now() + retryMs(k);
        pushAlert(
          d.mentorName.split(',')[0],
          `Not this time: ${d.rideOk} of ${d.ride} right is the standard. Try again in ${Math.round(retryMs(k) / 60000)} minutes.`
        );
      }
      qualReset(k);
    }
  }
  save();
}
// ---------- mentors remember you: trust from -5 to 5, per mentor ----------
// Passed rides raise it, failed rides and station infractions lower it. High trust halves the wait before a retry and
// warms the review; low trust doubles the wait.
const trustOf = who => (progress.trust || {})[who] || 0;
function mentorTrust(k, n) {
  const who = QUALS[k].mentor;
  (progress.trust ||= {})[who] = Math.max(-5, Math.min(5, trustOf(who) + n));
}
const trustWord = t => (t >= 3 ? 'trusts you' : t >= 1 ? 'warming to you' : t <= -2 ? 'wary of you' : 'neutral');
const trustLine = (k, t) =>
  t >= 3
    ? 'You have earned some credit with me. Use it carefully.'
    : t <= -2
      ? 'I am writing this one up in full, because I have had to before.'
      : '';
const retryMs = k => QUAL_RETRY_MS * (trustOf(QUALS[k].mentor) >= 3 ? 0.5 : trustOf(QUALS[k].mentor) <= -2 ? 2 : 1);

// ---------- strikes: three station infractions while qualified and you are stood down until a new check ride ----------
const STRIKES = 3;
function deskStrike(k) {
  const q = Q(k),
    d = QUALS[k];
  if (!q.done) return;
  mentorTrust(k, -1);
  q.strikes = (q.strikes || 0) + 1;
  // a miss while you are in another app: the station is handed back, so one absence costs one strike, not three
  const st = { air: RD, site: ST, out: OT, cmd: CM, kes: KS }[k](),
    away = st.on && active !== d.app;
  if (away) st.on = false;
  if (q.strikes < STRIKES) {
    pushAlert(
      d.mentorName.split(',')[0],
      `Strike ${q.strikes} of ${STRIKES} on ${d.name}. At ${STRIKES} you are stood down until you fly a new check ride.${away ? ` You were not at the station, so I have taken it back. Take it again when you can stay on it.` : ''}`
    );
    return save();
  }
  Object.assign(q, { done: false, strikes: 0, suspended: true, sim: true, read: true, simOn: false, ride: null });
  logAccess('STOOD DOWN', d.name, { src: d.mentorName, flag: `${STRIKES} infractions on the station` });
  promote('suspend', k);
  save();
  refreshApp(d.app);
}

// after every check ride the mentor writes it up: each call, right or wrong and why. It lands in Secure Communications.
function qualReview(k, r) {
  const d = QUALS[k],
    pass = r.ok >= d.rideOk,
    say = d.review[r.ok === r.n ? 'all' : pass ? 'pass' : 'fail'];
  const t = trustLine(k, trustOf(d.mentor));
  const body = [
    say + (t ? ' ' + t : ''),
    '',
    ...(r.calls || []).map(([ok, w], i) => `${i + 1}. ${ok ? '✓' : '✗'} ${w || (ok ? 'Right call.' : 'Wrong call.')}`),
    '',
    pass
      ? d.review.next
      : `Retry in ${Math.round(retryMs(k) / 60000)} minutes. ${d.rideOk} of ${d.ride} is the standard.`,
    '— ' + d.mentorName
  ].join('\n');
  (progress.reviews ||= []).unshift({
    key: 'rv-' + k + '-' + Date.now(),
    desk: d.desk,
    subject: `${d.name} check ride: ${pass ? 'passed' : 'not passed'}, ${r.ok} of ${r.n}`,
    time: zNow().slice(0, 5) + ' Z',
    body
  });
  progress.reviews.length = Math.min(progress.reviews.length, 12);
  renderMessages();
  refreshApp('comms');
  pushAlert('NEW MESSAGE / [' + d.desk + ']', `${d.name} check ride review from ${d.mentorName.split(',')[0]}.`);
}
// clear the desk between modes so training traffic never reaches the live watch
function qualReset(k) {
  if (k === 'air') {
    rdTracks = [];
    rdSel = null;
    RD().on = qualRuns('air');
    if (RD().on) rdStart();
  } else if (k === 'site') {
    siteAlarms = [];
    ST().on = qualRuns('site');
    if (ST().on) siteStart();
  } else if (k === 'cmd') {
    cmdTasks = [];
    cmdTrainCut = false;
    Object.assign(CM(), { lock: false, evac: false, on: qualRuns('cmd') });
    if (CM().on) cmdStart();
  } else if (k === 'kes') {
    kesTasks = [];
    kesTrainRov = 'deck';
    kesPlanAt = 0;
    KS().on = qualRuns('kes');
    if (KS().on) kesStart();
  } else {
    outTasks = [];
    outVeh = [];
    outSnow = 0;
    OT().on = qualRuns('out');
    if (OT().on) outStart();
  }
  refreshApp(QUALS[k].app);
}
function qualBanner(k) {
  const d = QUALS[k],
    q = Q(k),
    m = qualMode(k);
  if (m === 'sim')
    return `<div class="ql-banner sim"><b>TRAINING SIMULATOR</b><span>${q.streak} of ${d.sim} right in a row. Nothing here is real.</span><button data-qstop="${k}">Leave</button></div>`;
  if (m === 'ride')
    return `<div class="ql-banner ride"><b>CHECK RIDE · ${esc(d.mentorName.split(',')[0])} watching</b><span>${q.ride.n} of ${d.ride} calls, ${q.ride.ok} right. ${d.rideOk} needed.</span></div>`;
  return '';
}
function qualGate(k) {
  const d = QUALS[k],
    q = Q(k),
    st = qualStep(k),
    wait = Math.max(0, Math.ceil((q.rideNext - Date.now()) / 60000));
  const step = (n, t, x) =>
    `<li class="${st > n ? 'done' : st === n ? 'now' : ''}"><b>${st > n ? '✓' : n + '.'} ${t}</b><small>${x}</small></li>`;
  const quiz = d.q
    .map(
      (x, i) =>
        `<div class="ql-q"><p>${esc(x.q)}</p>${x.a.map((a, j) => `<button data-qans="${k}:${i}:${j}" class="${q.ans[i] === j ? (j === x.ok ? 'ok' : 'bad') : ''}">${esc(a)}</button>`).join('')}</div>`
    )
    .join('');
  const allRight = d.q.every((x, i) => q.ans[i] === x.ok);
  const body =
    st === 1
      ? `<p>Fake traffic, real procedures. Get <b>${d.sim} right in a row</b>; a wrong call starts the count again.</p><button class="action" data-qsim="${k}">Start the simulator</button>`
      : st === 2
        ? `<div class="ql-brief"><div class="label">DUTY READ-IN · ${esc(d.officer)}</div>${d.brief.map(p => `<p>${esc(p)}</p>`).join('')}<h4>Rules</h4><ul>${d.rules.map(r => `<li>${esc(r)}</li>`).join('')}</ul><h4>Check your understanding</h4>${quiz}<button class="action" data-qsign="${k}" ${allRight ? '' : 'disabled'}>Sign and be read in</button></div>`
        : `<p>${esc(d.mentorName)}, watches your next <b>${d.ride} calls</b> on the live station. ${d.rideOk} right passes. While they watch, they catch your mistakes before anyone else does.</p><button class="action" data-qride="${k}" ${wait ? 'disabled' : ''}>${wait ? `Retry in ${wait} min` : 'Start the check ride'}</button>`;
  return `<div class="pad ql-gate">${header('QUALIFICATION', d.name)}${q.suspended ? `<p class="ql-down"><b>STOOD DOWN.</b> Three infractions on this station. Your simulator and read-in still count: fly a new check ride with ${esc(d.mentorName.split(',')[0])} to get it back.</p>` : `<p>Your rank allows ${esc(d.name)}. Before it is yours:</p>`}<ol class="ql-steps">${step(1, 'Training simulator', `${d.sim} right in a row`)}${step(2, 'Duty read-in', d.officer)}${step(3, 'Check ride', `${d.rideOk} of ${d.ride} with ${esc(d.mentorName.split(',')[0])} watching`)}</ol>${body}</div>`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-qsim],[data-qstop],[data-qans],[data-qsign],[data-qride]');
  if (!b) return;
  const x = b.dataset,
    k = (x.qsim || x.qstop || x.qans || x.qsign || x.qride).split(':')[0],
    d = QUALS[k],
    q = Q(k);
  if (x.qsim) Object.assign(q, { simOn: true, streak: 0 });
  else if (x.qstop) q.simOn = false;
  else if (x.qans) {
    const [, i, j] = x.qans.split(':').map(Number);
    q.ans[i] = j;
    if (j !== d.q[i].ok) toast('NOT QUITE. READ THE RULES AGAIN.');
    save();
    return refreshApp(d.app);
  } else if (x.qsign) {
    q.read = true;
    logAccess('READ-IN', d.name + ' duty', { src: 'SECURITY OFFICE' });
    toast('READ IN: ' + d.name.toUpperCase());
  } else if (x.qride) {
    if (Date.now() < q.rideNext) return;
    q.ride = { n: 0, ok: 0, calls: [] };
    pushAlert(d.mentorName.split(',')[0], `I am watching your station. ${d.ride} calls. Take your time.`);
  }
  save();
  qualReset(k);
});
// saves that already held a desk before qualification existed keep it
if (progress.radarIssued) Q('air').done = true;
if (progress.siteIssued) Q('site').done = true;
