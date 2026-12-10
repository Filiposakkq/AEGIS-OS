// The acts: between sealed records the story sends you to a station, in tier order, and H. Arendt keeps a Review
// hold on the next record until the act is done. The final act is the switch-off of room 4-11 (booked for the end of the day shift;
// the game clock is the real one, so it happens five minutes after the player starts it, and the text gives that time).
// Messages: act-* and fin-* in js/data/story.js. Shown in Mission Control (actHtml) and the NEXT chip (taskList).
// Loaded after js/world.js: it uses the stations (radar, site, out, cmd, kes), the field trip and the Board.

const ACT = () => (progress.act ||= { done: {}, t: {} });
const ACT_STATIONS = [
  ['radar', 'Air Watch'],
  ['site', 'Site Control'],
  ['out', 'Outstations'],
  ['cmd', 'Site Command'],
  ['kes', 'Survey Control']
];
const zAtMin = t => new Date(t).toISOString().slice(11, 16) + 'Z';
// each step: [what to do, done?, app that does it, how]
const ACTS = [
  {
    id: 'watch',
    after: '0x00',
    before: '0x01',
    name: 'Act 1 · The forecast',
    why: 'Petrov says channel 03 names aircraft eleven minutes before the radar sees them. Arendt wants you as the witness.',
    steps: [
      ['Qualify on Air Watch', () => Q('air').done, 'radar', 'Air Watch: simulator, read-in, check ride.'],
      [
        'Take the watch and get Petrov’s forecast',
        () => !!ACT().fc,
        'radar',
        'Open Air Watch: that takes the watch. Petrov sends you her forecast.'
      ],
      [
        'Deal with the forecast track when it shows',
        () => !!ACT().fcOk,
        'radar',
        'Eleven minutes after her call a track appears with the squawk (transponder code) she named. Classify it and act on it.'
      ]
    ]
  },
  {
    id: 'blackout',
    after: '0x01',
    before: '0x02',
    name: 'Act 2 · The blackout',
    why: 'Hall C terminals log in at night with nobody on the door. Keep the site station and see what happens.',
    steps: [
      ['Qualify on Site Control', () => Q('site').done, 'site', 'Site Control: simulator, read-in, check ride.'],
      ['Keep the site station', () => !!ACT().bo, 'site', 'Open Site Control: that takes the station. Stay on it.'],
      [
        'Put the generator on the switchboard',
        () => !!ACT().boOk,
        'site',
        'Site Control → Power & air: start generator G1, wait for it to run up, then close its breaker QG.'
      ],
      [
        'Find who used a Hall C terminal in the dark',
        () => !!ACT().who,
        'accesslog',
        'The Access Log shows who did what during the blackout. Answer in Mission Control.'
      ]
    ]
  },
  {
    id: 'relay',
    after: '0x02',
    before: '0x03',
    name: 'Act 3 · The relay',
    why: 'Channel 03 reaches room 4-11 through the North Relay, which has no channel 03 on its books.',
    steps: [
      ['Qualify on Outstations', () => Q('out').done, 'out', 'Outstations: simulator, read-in, check ride.'],
      [
        'See all three places on VANTA-3',
        () => TRIP().seen.length >= 3,
        'out:trip',
        'Outstations → Field trip: take the supply flight and look at all three.'
      ],
      [
        'Trace the unlisted relay traffic',
        () => !!ACT().trace,
        'out:relay',
        'Outstations → North Relay: an unlisted line sits under the route table. Trace it.'
      ],
      [
        'Present your case: who or what is op-47-8?',
        () => progress.cases?.['k-478']?.ok === 'yes',
        'board:case',
        'Evidence Board → Case: pick the answer and cite the records that prove it.'
      ]
    ]
  },
  {
    id: 'inquiry',
    after: '0x02',
    before: '0x03',
    name: 'Act 4 · The inquiry',
    get why() {
      return progress.spy === 'expose'
        ? 'Quill is closing the leak inquiry. With Petrov detained, Quill checks you out on Site Command herself.'
        : 'Quill is hunting the leak. Petrov checks you out on Site Command while you decide what to do about her.';
    },
    steps: [
      ['Qualify on Site Command', () => Q('cmd').done, 'cmd', 'Site Command: simulator, read-in, check ride.'],
      [
        'Sit Quill’s leak polygraph',
        () => (progress.poly?.at || 0) > (ACT().t.inquiry || Infinity),
        'polygraph',
        'Polygraph Suite: begin the examination and answer every question.'
      ],
      [
        'Rebuild Hale’s 1991 page',
        () => !!progress.shredDone,
        'shreds',
        'Shred Bag 1991: swap strips until the letters line up.'
      ],
      [
        'Decide what happens to Petrov',
        () => !!progress.spy,
        'mission',
        'Timea’s message explains. Choose in Mission Control, under THE BOARD.'
      ]
    ]
  },
  {
    id: 'final',
    after: '0x03',
    name: 'Final act · The switch-off',
    why: 'Room 4-11 was booked to go dark at the end of the day shift. Quill will not wait for the booking: she runs the switch-off the moment every station is manned and KESTREL is over Contact 118.',
    steps: [
      ['Qualify on Survey Control', () => Q('kes').done, 'kes', 'Survey Control: KESTREL read-in, then qualify.'],
      [
        'Put all five stations on watch',
        () => !!ACT().off || ACT_STATIONS.every(([k]) => progress[k]?.on),
        'mission',
        'Open each station below: opening one takes it.'
      ],
      ['Start the switch-off', () => !!ACT().off, 'mission', 'Press Start the switch-off in Mission Control.'],
      [
        'Fly SKATE-4 to module C once the room is dark',
        () => !!ACT().dive,
        'kes',
        'When the room goes dark Survey Control gets a dive window. Launch, then decide at module C: hold outside or fly in.'
      ]
    ]
  }
];
const actDone = a => !!ACT().done[a.id];
const actCur = () => ACTS.find(a => isOpen(a.after) && !actDone(a));
const actStep = a => a.steps.findIndex(s => !s[1]());
// a step whose app is not issued yet says what earns it, in place of a dead Go
const actLock = app =>
  apps[app.split(':')[0]] && !appIssued(app)
    ? appNeeds(app)
        .join(' · ')
        .replace(/<[^>]+>/g, '')
    : '';
const actHow = s =>
  actLock(s[2]) ? `${s[3]} Not issued yet: ${actLock(s[2])}. Mission Control → Your ladders shows how to rise.` : s[3];
// unlockSealed asks this: the Review hold stays on the record until the act before it is done
function actBlock(id) {
  const a = ACTS.find(x => x.before === id && !actDone(x) && isOpen(x.after));
  return a
    ? `ACCESS DENIED: ${id} is under an Independent Review hold.\nH. Arendt lifts it when ${a.name} is done.\nNEXT: ${a.steps[Math.max(0, actStep(a))][0]}. See Mission Control.`
    : '';
}

function actHtml() {
  const a = actCur(),
    x0 = ACT();
  // after the last act: what happened, and what is still open
  if (!a && x0.done.final)
    return `<div class="winbox act"><div class="label">The switch-off · done</div><p>Room 4-11 went dark at ${zAtMin(x0.t0)}. ${x0.dive === 'inside' ? 'SKATE-4 flew into module C and is still down there, with the lamp.' : 'SKATE-4 held outside module C and saw the lamp, still lit.'} Channel 03 is still transmitting.</p><p class="small">Still open: your memo in Case Closure, and any theory left unproved on the Evidence Board.</p>${finalLink()}</div>`;
  if (!a) return '';
  const i = actStep(a),
    x = ACT();
  const steps = a.steps
    .map(
      ([t, ok, app], k) =>
        `<li class="${ok() ? 'ok' : k === i ? 'cur' : ''}"><b>${esc(t)}</b>${k === i ? `<span class="small">${esc(actHow(a.steps[k]))}</span>${app !== 'mission' && !actLock(app) ? ` <button class="rec-link" data-open="${app}" data-focus>Go ›</button>` : ''}` : ''}</li>`
    )
    .join('');
  let extra = '';
  if (a.id === 'watch' && x.fc && !x.fcOk)
    extra = `<p class="small">Petrov’s forecast: squawk <b class="mono">${x.fc.sq}</b> at <b>${zAtMin(x.fc.at)}</b>. ${x.fc.at > Date.now() ? Math.ceil((x.fc.at - Date.now()) / 60000) + ' min to go. Stay on the watch.' : 'Due now: watch the scope.'}</p>`;
  if (a.id === 'blackout' && i === 3)
    extra = `<p class="small">Who was at a Hall C terminal while the lights were out?</p><p>${['rusk', 'petrov', 'quill', 'orlov'].map(w => `<button class="act-ans" data-actwho="${w}">${esc(person(w)?.name || w)}</button>`).join(' ')}</p>`;
  if (a.id === 'final' && i === 1)
    extra = `<p>${ACT_STATIONS.map(([k, n]) => (progress[k]?.on ? `<span class="act-on">✓ ${n}</span>` : `<button class="act-ans" data-open="${k}">${n}</button>`)).join(' ')}</p>`;
  if (a.id === 'final' && i === 2)
    extra = `<p><button class="action" data-actgo>Start the switch-off</button> <span class="small">Five minutes, then the room goes dark.</span></p>`;
  if (a.id === 'final' && x.off && !x.t0)
    extra = `<p class="small">Room 4-11 goes dark at ${zAtMin(x.off)}: <b>${Math.max(0, Math.ceil((x.off - Date.now()) / 1000))} s</b>. Stay on your stations.</p>`;
  return `<div class="winbox act"><div class="label">${esc(a.name)}</div><p>${esc(a.why)}</p><ol class="act-steps">${steps}</ol>${extra}</div>`;
}

document.addEventListener('click', e => {
  const w = e.target.closest('[data-actwho]'),
    g = e.target.closest('[data-actgo]'),
    tr = e.target.closest('[data-acttrace]');
  if (w) {
    if (w.dataset.actwho === 'petrov') ACT().who = 'petrov';
    else toast('NOT ON THE LOG · CHECK THE ACCESS LOG FOR THE BLACKOUT MINUTES');
  }
  if (g && !ACT().off) {
    ACT().off = Date.now() + 300000;
    logAccess('POWER', 'Room 4-11 switch-off started', { src: 'SITE COMMAND' });
    pushAlert(
      'SITE COMMAND',
      `Switch-off of room 4-11 set for ${zAtMin(ACT().off)}. Five minutes. All stations, stand by.`
    );
    incFinal(); // every station's part on the incident board (js/incident.js)
  }
  if (tr) {
    ACT().trace = true;
    logAccess('OUTSTATIONS', 'NG-CH03 traced: survey buoy → North Relay HF → Hall C → k17-sl4-11', {
      src: 'NORTH RELAY',
      flag: 'Unlisted traffic'
    });
    pushAlert('NORTH RELAY', 'NG-CH03: survey buoy → North Relay → Hall C → k17-sl4-11. Added 2027-03-30 by op-47-8.');
    refreshApp('out');
  }
  if (w || g || tr) (save(), refreshApp('mission'));
});

// ---------- the stations' part in each act ----------
// Act 1: Petrov calls a track eleven minutes ahead; it appears on the scope with her squawk
{
  const g = rdGrade;
  rdGrade = function (t, ...r) {
    g(t, ...r);
    if (t.fc) ((ACT().fcOk = true), refreshApp('radar'));
  };
}
// Act 1: Petrov's forecast stays on the Air Watch screen until the track has come and been dealt with
{
  const qb = qualBanner;
  qualBanner = k => {
    const x = ACT();
    return (
      qb(k) +
      (k === 'air' && actCur()?.id === 'watch' && x.fc && !x.fcOk
        ? `<div class="act-fc"><b>PETROV’S FORECAST</b> squawk <span class="mono">${x.fc.sq}</span> at ${zAtMin(x.fc.at)} · ${x.fc.at > Date.now() ? Math.ceil((x.fc.at - Date.now()) / 60000) + ' min' : 'due now: watch the scope'}</div>`
        : '')
    );
  };
}
// Act 3: the unlisted line under the North Relay route table
{
  const r = outRouteHtml;
  outRouteHtml = () => {
    const a = actCur();
    if (a?.id === 'relay' && Q('out').done)
      return (
        r() +
        `<p class="small act-unl"><b>UNLISTED</b> NG-CH03 · 0.1 Mb/s · on HF, no owner ${ACT().trace ? '· traced: survey buoy → North Relay → Hall C → k17-sl4-11' : '<button data-acttrace>Trace it</button>'}</p>`
      );
    // the switch-off: once room 4-11 is dark, confirm the line is still running (js/incident.js)
    const x = ACT();
    return incNow?.kind === 'final' && !incNow.over
      ? r() +
          `<p class="small act-unl"><b>UNLISTED</b> NG-CH03 · 0.1 Mb/s · on HF · ${x.line ? 'still running after dark: confirmed' : x.t0 ? 'room 4-11 is dark <button data-actline>Confirm it is still running</button>' : 'watch it when room 4-11 goes dark'}</p>`
      : r();
  };
}
// Final act: the dive after the switch-off ends it, whichever call you make at module C
{
  const g = kesGrade;
  kesGrade = function (t, ok, what) {
    g(t, ok, what);
    if (t.fin && t.kind === 'light' && !ACT().dive) {
      ACT().dive = ok ? 'held' : 'inside';
      if (!ok) kesSetRov('lost'); // the tether parted: SKATE-4 stays in module C
      storyEvent('final:' + ACT().dive);
      save();
    }
  };
}

let actKey = '';
every(() => {
  const x = ACT(),
    a = actCur(),
    now = Date.now();
  for (const d of ACTS) if (x.done[d.id]) storyEvent('actdone:' + d.id, true); // re-armed after a reload
  // the unproved ending asks for the board: proving it afterwards sends the proved one too
  if (
    x.done.final &&
    !progress.got.includes('fin-proved') &&
    (progress.theories || []).length >= Math.ceil(theories.length / 2)
  )
    storyEvent('final:proved', true);
  if (!a) return;
  // a step done (or its app issued) anywhere redraws Mission Control, or it shows the old step
  const key = a.id + ':' + actStep(a) + ':' + actLock(a.steps[Math.max(0, actStep(a))][2]);
  if (key !== actKey) ((actKey = key), refreshApp('mission'), typeof nextChip === 'function' && nextChip());
  if (!x.t[a.id]) ((x.t[a.id] = now), save());
  storyEvent('act:' + a.id, true);
  if (a.id === 'watch' && Q('air').done && RD().on && !isLocked()) {
    if (!x.fc) {
      x.fc = { at: now + 660000, sq: '6' + rdOct(3) };
      pushAlert(
        'NIGHT WATCH · A. PETROV',
        `Write this down: squawk ${x.fc.sq}, at ${zAtMin(x.fc.at)}. Eleven minutes. Then tell me channel 03 is noise.`
      );
      save();
      refreshApp('radar'); // the forecast banner
    } else if (!x.fc.on && now >= x.fc.at) {
      const t = rdSpawn('ghost');
      Object.assign(t, { sq: x.fc.sq, fc: true });
      x.fc.on = true;
      save();
      refreshApp('radar');
    } else if (x.fc.on && !x.fcOk && !rdTracks.some(t => t.fc && !t.gone)) {
      x.fc = null; // it left the scope with nobody dealing with it: she calls another
      toast('THE FORECAST TRACK LEFT THE SCOPE');
      refreshApp('radar');
    }
  }
  if (a.id === 'blackout' && Q('site').done && progress.site.on && !x.bo) {
    x.boAt ||= now + 30000;
    if (now >= x.boAt) {
      progress.mainsFixed = false;
      mainsLoss('Mains lost: the incoming power line (feeder QA-3) tripped');
      incBlackout(); // the incident board on every station (js/incident.js)
      progress.access.unshift({
        at: now + 20000,
        u: 'petrov',
        a: 'EXPORT',
        o: 'FCST-311',
        src: 'K17-WS-031',
        flag: 'Export to removable media during the blackout, on battery (UPS) power'
      });
      x.bo = now;
      save();
    }
  }
  // Act 3: the unlisted line shows on the route table; tracing it is an incident (js/incident.js)
  if (a.id === 'relay' && actStep(a) === 2 && OT().on && qualMode('out') === 'live' && !x.ch03 && incCh03())
    ((x.ch03 = now), save());
  if (a.id === 'blackout' && x.bo && !x.boOk && progress.mainsFixed && !mainsOff) ((x.boOk = true), save());
  if (a.id === 'final' && x.off && now >= x.off && !x.t0) {
    x.t0 = now;
    logAccess('POWER', 'Room 4-11 switched off', { src: 'SITE MASTER', flag: 'SL4 feeder opened' });
    pushAlert('SITE CONTROL', `${zAtMin(now)}. Sublevel 4 power cut (feeder SL4 open). Room 4-11 is dark.`);
    setTimeout(() => pushAlert('SIGNALS', 'Channel 03 is still transmitting.'), 6000);
    save();
  }
  if (a.id === 'final' && x.t0 && !x.dive && kesIssued()) {
    const mine = kesTasks.filter(t => t.fin && !t.res);
    let added = false; // redraw only when a task arrives: a redraw every second would eat taps
    if (!mine.length && kesRov() === 'deck' && !kesOpen().some(t => t.kind === 'window')) {
      Object.assign(kesSpawn('window'), { fc: [2, 2, 2, 2, 3, 3, 3, 3], fin: true });
      added = true;
    }
    // the light waits for Sato's call (keep it outside module C) to have rung and ended
    const warned = progress.callsDone.includes('c-kes-dive') && !call;
    if (warned && kesRov() === 'down' && !kesTasks.some(t => t.fin && t.kind === 'light' && !t.res)) {
      Object.assign(kesSpawn('light'), { fin: true });
      added = true;
    }
    if (added && windows.has('kes')) refreshApp('kes');
  }
  if (actStep(a) < 0) {
    x.done[a.id] = true;
    if (a.id === 'final') {
      const p = (progress.theories || []).length >= Math.ceil(theories.length / 2);
      storyEvent('final:' + (p ? 'proved' : 'unproved'));
    }
    save();
    refreshApp('mission');
  }
  // the countdowns in Mission Control, every five seconds so a tap is not lost to a redraw
  if (
    windows.has('mission') &&
    now % 5000 < 1000 &&
    ((a.id === 'final' && x.off && !x.t0) || (a.id === 'watch' && x.fc))
  )
    refreshApp('mission');
}, 1000);
