// The world between the desks: storms that cross every desk at once, a mains failure you restore from Site
// Control, your own card on the K-17 door readers, and a field trip to VANTA-3 from Outstations.
// Loaded after the desks (radar, site, out, kes) and js/ladder.js.

// ---------- weather: one storm front for the whole region ----------
// Air Watch cannot scramble, the VANTA-3 runway snows over, the sea at Contact 118 builds, and a strike can take
// the site mains. Fronts start only after a quarter of an hour of play at rank ANALYST or above.
let wxEnd = 0;
const stormOn = () => Date.now() < wxEnd;
function stormStart(ms = 6 * 60000, strike = Math.random() < 0.4) {
  wxEnd = Date.now() + ms;
  document.body.classList.add('storm');
  pushAlert(
    'COASTAL MET',
    'A storm front is crossing VANTA-3 and the North Atlantic. Alert pair grounded, runway icing, sea rising.'
  );
  if (qualMode('out') === 'live' && !outOpen().some(t => t.kind === 'snow')) outSpawn('snow');
  if (strike && qualMode('site') === 'live')
    setTimeout(() => stormOn() && mainsLoss('Lightning strike on the 11 kV line'), 30000);
  incStorm(); // storm night: linked across the stations on duty (js/incident.js)
}
every(() => {
  if (stormOn()) return;
  if (document.body.classList.contains('storm')) {
    document.body.classList.remove('storm');
    pushAlert('COASTAL MET', 'The front has passed. Alert pair released.');
  }
  if (progress.rank >= 1 && Date.now() - progress.started > 15 * 60000 && Math.random() < 1 / 60) stormStart(); // a check every 20 s: about one storm in 20 minutes
}, 20000);

// ---------- blackout: mains lost; UPS-1 holds the critical bus, everything else dies one window at a time ----------
const MAINS_KEEP = new Set([
  'site',
  'radar',
  'cmd',
  'watch',
  'comms',
  'phone',
  'terminal',
  'mission',
  'guide',
  'settings',
  'induct',
  'notifications'
]);
let mainsOff = 0, // when mains were lost
  g1 = ''; // '' | 'start' (cranking) | 'run' (ready to close QG)
function mainsLoss(why = 'Mains lost') {
  if (mainsOff) return;
  mainsOff = Date.now();
  g1 = '';
  document.body.classList.add('mains-off');
  pushAlert(
    'SITE POWER',
    `${why}. UPS-1 carries the critical bus; the rest goes dark. Start G1 from Site Control → Power.`
  );
  logAccess('POWER', 'Mains lost', { src: 'SITE MASTER', flag: why });
  if (audioOn) snd.play('static');
  refreshApp('site');
}
function mainsBack(by) {
  mainsOff = 0;
  g1 = '';
  document.body.classList.remove('mains-off');
  pushAlert('SITE POWER', by);
  refreshApp('site');
}
const appOf = w => w.dataset.id.split(':')[0].replace(/^file$/, 'archive');
every(() => {
  const dark = [...document.querySelectorAll('.window.dark')];
  if (!mainsOff) {
    dark[0]?.classList.remove('dark'); // windows come back one at a time too
    return;
  }
  const live = [...windows.values()].find(w => !w.classList.contains('dark') && !MAINS_KEEP.has(appOf(w)));
  live?.classList.add('dark');
  // with nobody on Site Control (not qualified, or the station handed back), the electricians get there after two minutes
  if (!(qualMode('site') === 'live' && ST().on) && Date.now() - mainsOff > 120000)
    mainsBack('The site electricians restored mains.');
}, 1500);
// the Site Control power page during a blackout
function blackoutHtml() {
  if (!mainsOff) return '';
  return `<div class="st-alarm bo"><div class="label">MAINS LOST · <span data-pw="ups">${Math.round((Date.now() - mainsOff) / 1000)} s</span> ON UPS-1</div><b>Section B is dark</b><p>UPS-1 holds the watchfloor and Hall C for a few minutes. Start the generator, wait for it to run up, then close its breaker QG to put it on the switchboard.</p><div class="st-acts"><button data-g1="start" ${g1 ? 'disabled' : ''}>1. Start G1</button><button data-g1="close" ${g1 === 'run' ? '' : 'disabled'}>2. Close QG: G1 onto the switchboard</button></div></div>`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-g1]');
  if (!b || !mainsOff) return;
  if (b.dataset.g1 === 'start') {
    g1 = 'start';
    toast('G1 CRANKING');
    setTimeout(() => mainsOff && ((g1 = 'run'), refreshApp('site'), toast('G1 AT SPEED · CLOSE QG')), 6000);
  } else {
    progress.mainsFixed = true;
    mainsBack('G1 carried the site until the grid came back. Section B is lit again.');
  }
  refreshApp('site');
});

// ---------- your own card on the K-17 readers (Site Control, selected door) ----------
// What your badge opens: each door's rule and the reason the reader gives when it refuses.
const MY_DOORS = {
  'D-01': () => '',
  'D-02': () => (progress.rank >= 1 ? '' : 'Watchfloor access starts at case rank ANALYST'),
  'D-03': () => 'Security Office staff only. Knock.',
  'D-04': () => (progress.rank >= 3 ? '' : 'Archive vault: case rank INVESTIGATOR'),
  'D-05': () => (Q('site').done ? '' : 'Hall C: qualified on Site Control'),
  'D-06': () => 'Intake bay: logistics staff only',
  'D-07': () => (progress.rank >= 3 ? '' : 'North Annex: case rank INVESTIGATOR'),
  'D-08': () => 'Service panel: no reader is supposed to be here',
  'D-09': () => 'SL4 stairwell: no access on any badge',
  'D-10': () => (stage() >= 3 ? '' : 'Room 4-11: no access on any badge')
};
function mySwipe(id) {
  const why = (MY_DOORS[id] || (() => 'Not on your access list'))();
  siteReader[id] = { t: Date.now() + 4000, ok: !why };
  logAccess('BADGE', `${id} ${why ? 'REFUSED' : 'GRANTED'}`, {
    src: id === 'D-10' && !why ? 'op-47-8' : MY_TERM,
    flag: id === 'D-10' && !why ? 'Granted to a badge with no access to this door' : why
  });
  toast(
    why
      ? `${id} REFUSED · ${why}`
      : id === 'D-10'
        ? 'D-10 GRANTED · THE READER SAYS YOU WERE EXPECTED'
        : `${id} GRANTED`
  );
  if (audioOn) snd.beep(why ? 0.15 : 0.05);
  refreshApp('site');
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-myswipe]');
  if (b) mySwipe(b.dataset.myswipe);
});

// ---------- the field trip: the supply flight to VANTA-3 (Outstations, live station) ----------
const TRIP_FLY_MS = 60000;
const TRIP_SPOTS = [
  {
    id: 'road',
    t: 'West service road',
    img: 'vanta3-apron',
    ref: 'INC-015',
    note: 'Tyre tracks two days old run from the road to the fence behind Hangar 2 and stop. There is no gate there. Someone lifted a fence panel and put it back.'
  },
  {
    id: 'wall',
    t: 'Hangar 2, west wall',
    img: 'thermal',
    ref: 'INC-025',
    note: 'The wall is warm to the touch at −12 °C. A cable duct leaves it underground, heading north-east, toward the coast. An IRON VEIL guard asks you to leave.'
  },
  {
    id: 'lamp',
    t: 'The odd taxiway lamp',
    img: 'vanta3-sat-night',
    ref: 'SAT-025',
    note: 'The lamp is not on the lighting circuit. Its cable runs to a grey box stamped K17-HOUSEKEEPER-11. It blinks once every eleven minutes.'
  }
];
const TRIP = () => (progress.trip ||= { st: '', at: 0, seen: [] });
function fieldTripHtml() {
  const t = TRIP(),
    snow = outVal('snow') > 0;
  if (t.st === 'fly') {
    const left = Math.max(0, Math.ceil((t.at + TRIP_FLY_MS - Date.now()) / 1000));
    if (!left) Object.assign(t, { st: 'there' });
    else
      return `<div class="pad trip"><h3>On the supply flight</h3><p>Twin Otter, VANTA-3 inbound. ${left} s to landing.</p><div class="trip-bar"><i style="width:${100 - (left / (TRIP_FLY_MS / 1000)) * 100}%"></i></div></div>`;
  }
  if (t.st === 'there')
    return `<div class="pad trip"><h3>VANTA-3, on foot</h3><p class="muted small">You have until the flight back. Look where the records point; pin what you find to the Evidence Board.</p><div class="trip-spots">${TRIP_SPOTS.map(
      s => {
        const seen = t.seen.includes(s.id);
        return `<div class="trip-spot${seen ? ' seen' : ''}"><img src="${pic(s.img)}" alt=""><b>${esc(s.t)}</b>${seen ? `<p>${esc(s.note)}</p><div class="toolbar">${evPinBtn('field', s.t, s.note, '2031-01-28', s.ref)}<button class="rec-link" data-file="${s.ref}">${s.ref}</button></div>` : `<button class="action" data-trip="look:${s.id}">Look here</button>`}</div>`;
      }
    ).join('')}</div><div class="toolbar"><button data-trip="home">Fly back to K-17</button></div></div>`;
  const why = stormOn()
    ? 'Grounded: storm over VANTA-3.'
    : snow
      ? 'Snow on the runway. Airfield tab: close the runway, send the plough, then open it.'
      : '';
  return `<div class="pad trip"><h3>Field trip: VANTA-3</h3><p>Three records point at things on the airfield that no camera explains: a vehicle (INC-015), a warm wall (INC-025) and a lamp (SAT-025). The supply flight has a seat. Go and look.</p><p class="muted small">Your stations are handed back while you are away. The flight out takes a minute. Lock your workstation if you leave paper out.</p>${t.seen.length ? `<p class="small">Already seen: ${t.seen.map(id => esc(TRIP_SPOTS.find(s => s.id === id).t)).join(', ')}.</p>` : ''}<div class="toolbar"><button class="action" data-trip="go" ${why ? 'disabled' : ''}>Take the supply flight</button>${why ? `<span class="bad">${why}</span>` : ''}</div></div>`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-trip]');
  if (!b) return;
  const t = TRIP(),
    [a, id] = b.dataset.trip.split(':');
  if (a === 'go') {
    Object.assign(t, { st: 'fly', at: Date.now() });
    // you leave the site: nobody is on your stations, so nothing can be missed on them
    for (const s of [RD(), ST(), OT(), CM(), KS()]) s.on = false;
    toast('STATIONS HANDED BACK FOR THE FLIGHT');
  }
  if (a === 'look' && !t.seen.includes(id)) {
    t.seen.push(id);
    logAccess('FIELD', 'VANTA-3 ' + TRIP_SPOTS.find(s => s.id === id).t, { src: 'VANTA-3' });
  }
  if (a === 'home') {
    t.st = '';
    toast('BACK AT K-17');
  }
  save();
  refreshApp('out');
});
every(() => TRIP().st === 'fly' && windows.has('out') && refreshApp('out'), 5000);

// ---------- the second layer: you work for the Board (messages in js/data/story.js, spy-*) ----------
// After the reveal (third sealed record) you choose what happens to Petrov, the leak: expose, poison or confront.
const spyOut = () => progress.got.includes('spy-reveal');
const SPY_CHOICES = [
  [
    'expose',
    'Expose her',
    'Tell Quill. Petrov is arrested and the leak stops for good. Quill takes over as your Site Command mentor.'
  ],
  [
    'poison',
    'Poison her leak',
    'Say nothing. The Board swaps her exports for forecasts that never come true, so nobody can act on a real one. She keeps her job.'
  ],
  ['confront', 'Confront her', 'Talk to her alone on the night shift. If she stops, nobody else ever needs to know.']
];
function spyApply() {
  if (progress.spy === 'expose')
    Object.assign(QUALS.cmd, {
      mentor: 'quill',
      mentorName: 'D. Quill, Special Security Officer (acting)',
      desk: 'SECURITY',
      review: { ...QUALS.cmd.review, all: 'Five for five. I would have signed every one of those myself.' }
    });
}
spyApply();
let spyArmed = null;
function spyBox() {
  if (!spyOut()) return '';
  const c = SPY_CHOICES.find(x => x[0] === progress.spy);
  if (c)
    return `<div class="winbox spy"><div class="label">THE BOARD · PETROV</div><p>You chose: <b>${esc(c[1])}</b>. ${esc(c[2])}</p></div>`;
  return `<div class="winbox spy"><div class="label">THE BOARD · YOUR CALL</div><p>Petrov is leaking channel 03 forecasts to open forums, because she believes people should hear them. Timea waits for your call. It cannot be undone.</p>${SPY_CHOICES.map(([k, t, d]) => `<p><button class="action" data-spy="${k}">${spyArmed === k ? 'Tap again to confirm' : t}</button> <span class="small">${esc(d)}</span></p>`).join('')}</div>`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-spy]');
  if (!b || progress.spy || !spyOut()) return;
  // it cannot be undone, so the first tap only asks
  // kept outside the button, so a redraw of Mission Control does not forget the first tap
  if (spyArmed !== b.dataset.spy) return ((spyArmed = b.dataset.spy), refreshApp('mission'));
  progress.spy = b.dataset.spy;
  spyApply();
  spyRipple();
  if (progress.spy === 'confront') (progress.trust ||= {}).petrov = Math.min(5, trustOf('petrov') + 3);
  logAccess('BOARD', 'Petrov: ' + progress.spy, { src: 'A-7742-06' });
  save();
  storyEvent('spy:' + progress.spy);
  refreshApp('mission');
});
// Petrov's night exports in the Access Log, from the third sealed record until you stop her
const spyExporting = () => stage() >= 2 && progress.spy !== 'expose' && progress.spy !== 'confront';
// the forum posts in the Rumour database
const SPY_RUMORS = [
  [
    '“The Night Forecast” posts',
    'Anonymous posts that describe ordinary events (a substation trip, a ferry’s radar going dark, a cable fault) eleven minutes before they happen. Every one so far has come true. Source unknown. Under review.',
    'Anonymous posts that describe ordinary events eleven minutes before they happen. The latest ones have all been wrong, and the forums are starting to call the whole thing a hoax.'
  ],
  [
    'K-17 “eleven minutes” leak',
    'Posts claim a northern Directorate node hears the future eleven minutes early. Under review.',
    'Posts claim a northern Directorate node hears the future eleven minutes early. Dismissed on the forums since the Night Forecast stopped coming true.'
  ]
];
const rumorList = () =>
  stage() < 2
    ? rumors
    : [
        ...rumors,
        ...SPY_RUMORS.map(([t, a, b]) =>
          progress.spy === 'poison'
            ? [t, 'FALSE CLAIM', b, null]
            : [t, progress.spy ? 'STOPPED' : 'UNVERIFIED', a, null]
        )
      ];

// ---------- what your choice changes ----------
// expose: Petrov detained (no calls, no shifts, gone from the plan and the night crew), Quill mentors Site Command.
// poison: she keeps working, her posts turn false. confront: she stops, trusts you, her thermos is on your desk.
const petrovGone = () => progress.spy === 'expose';
const nightLead = () => (petrovGone() ? 'M. Voss' : 'A. Petrov'); // who runs the night watch
function spyRipple() {
  const p = person('petrov');
  if (p && petrovGone()) Object.assign(p, { desk: 'DETAINED', role: 'Night Watch Supervisor (suspended)' });
  if (petrovGone()) {
    const i = SITE_STAFF.findIndex(x => x[0] === 'petrov');
    if (i >= 0) SITE_STAFF.splice(i, 1);
    const j = NIGHT_CREW.indexOf('petrov');
    if (j >= 0) NIGHT_CREW[j] = 'voss';
  }
}
spyRipple();
// the endings wait for the final act (js/acts.js), which needs your choice
every(() => {
  if (!progress.act?.done?.final) return;
  if (!progress.endAt) ((progress.endAt = Date.now()), save());
  if (progress.spy && !progress.got.includes('spy-board-' + progress.spy)) storyEvent('spy:end:' + progress.spy);
  if (!progress.refs && Date.now() - progress.endAt > 180000) endFarewells();
  // three minutes after the farewells: one month later (js/data/story.js)
  if (progress.refs && Date.now() - progress.endAt > 360000 && !progress.got.includes('end-month'))
    storyEvent('end:month', true);
  // half a minute after the epilogue, the final report card opens once (js/ladder.js); reopen it from the career record
  if (progress.got.includes('end-month') && !progress.finalSeen && Date.now() - progress.endAt > 390000)
    ((progress.finalSeen = true), save(), openFinal());
}, 5000);
// three minutes after the switch-off: each mentor you qualified under writes once. Trust sets the reference:
// 3 or more signs it and leaves a keepsake (js/data/ladder.js), -2 or less refuses
const refOf = t => (t >= 3 ? 'warm' : t <= -2 ? 'refused' : 'signed');
function endFarewells() {
  const ks = DUTY_DESKS.filter(k => Q(k).done || Q(k).suspended),
    who = [...new Set(ks.map(k => QUALS[k].mentor))];
  progress.refs = {};
  for (const m of who) {
    const r = (progress.refs[m] = refOf(trustOf(m))),
      q = QUALS[ks.find(k => QUALS[k].mentor === m)];
    (progress.reviews ||= []).unshift({
      key: 'bye-' + m,
      desk: q.desk,
      subject: FAREWELL_HEAD[r][0],
      time: zNow().slice(0, 5) + ' Z',
      body: [FAREWELL[m][r], '', FAREWELL_HEAD[r][1], '', '— ' + q.mentorName].join('\n')
    });
  }
  progress.reviews && (progress.reviews.length = Math.min(progress.reviews.length, 12));
  save();
  renderMessages();
  refreshApp('comms');
  if (who.length)
    pushAlert(
      'NEW MESSAGE / [FAREWELL]',
      `Your mentors wrote after the switch-off: ${who.length} reference${who.length > 1 ? 's' : ''}.`
    );
}
// Petrov on the phone after your choice (a detained Petrov has no extension: js/ops.js)
const petrovCall = callBack.petrov;
callBack.petrov = s =>
  progress.spy === 'confront'
    ? [
        'Night watch, Petrov.',
        'The drive is in the burn bag. I meant it.',
        'If my board shows four-eleven tonight, you will hear it from me first.'
      ]
    : progress.spy === 'poison' && s >= 3
      ? ['Night watch, Petrov.', 'My posts have stopped coming true. Do you think channel 03 can lie?']
      : petrovCall(s);
