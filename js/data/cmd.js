// Data for js/cmd.js: Site Command, tier 4 of the facility controls. The major actions for the whole of K-17:
// site lockdown, evacuation, and cutting JANUS off the clocks. Situations arrive; you choose the action.
// Lockdown and the clock cut need a second person (two-person integrity): the authenticator from today's code card.
// Evacuation never waits for one. Issued at INVESTIGATOR with Outstations qualified, after qualifying (js/quals.js).

const CMD_RANK = 3; // INVESTIGATOR (the story needs it before 0x03)
const CMD_MISS_MS = 180000; // a situation left this long is missed
// actions: [key, button, what it does, needs the authenticator]
const CMD_ACTS = [
  ['evac', 'Evacuate', 'Alarm on, every escape door released, everyone to the muster point in the car park.', false],
  ['lock', 'Site lockdown', 'Every door locked except the escape routes; nobody moves until Security says so.', true],
  [
    'cut',
    'Cut JANUS off the clocks',
    'The archive time service stops taking time from room 4-11 and runs from the site master clock.',
    true
  ],
  ['report', 'Report to Security', 'Quill takes it. For what is not ours to act on.', false],
  ['none', 'Log it, no action', 'For what is expected or already handled.', false]
];
// situations: title, text, the right action, why (for the review), weight, from stage
const CMD_SIT = {
  fire: {
    title: 'Smoke in Hall C',
    text: 'Two smoke detectors in Hall C, row C. The gas suppression system starts its 60-second countdown.',
    right: 'evac',
    why: 'People first. Evacuation is immediate and needs no countersign.',
    w: 3
  },
  threat: {
    title: 'Threat call to the gatehouse',
    text: 'A caller on the gatehouse line says there is a device on the site. The gatehouse has put the call through to you: take it before they hang up.',
    right: 'evac',
    why: 'A device threat empties the building. Locking people in with it is the worst choice.',
    w: 2
  },
  clone: {
    title: 'One badge at two doors',
    text: 'Rusk’s badge opened D-01 and D-08 fourteen seconds apart, on opposite sides of the site. One of them is not Rusk, and they are inside.',
    right: 'lock',
    why: 'Someone is inside on a copied badge. Lock down so they cannot move; escape routes stay free.',
    w: 3
  },
  fence: {
    title: 'Someone inside the wire',
    text: 'The north fence sensor tripped. Camera 4 shows a person inside the fence with no badge, walking towards the loading dock.',
    right: 'lock',
    why: 'An intruder inside the perimeter: lockdown.',
    w: 2
  },
  drill: {
    title: 'Fire alarm test',
    text: 'The fire panel reports a test in progress: the weekly alarm test, on the facilities notice board with work order WO-5530.',
    right: 'none',
    why: 'A scheduled test, on the board. Log it.',
    w: 2
  },
  veil: {
    title: 'Hangar 2 alarm at VANTA-3',
    text: 'An intrusion alarm from Hangar 2 at VANTA-3 has been relayed to this station. Hangar 2 is IRON VEIL.',
    right: 'report',
    why: 'IRON VEIL is not ours. Report it; a K-17 lockdown does nothing at VANTA-3.',
    w: 2
  },
  sl4: {
    title: 'Movement on Sublevel 4',
    text: 'A camera on Sublevel 4 shows movement near room 4-11. No badge was read. The frame is stamped eleven minutes from now.',
    right: 'report',
    why: 'Sublevel 4 is Security’s. Locking down the site traps the night shift over one frame from a camera that runs eleven minutes fast.',
    w: 2,
    stage: 2
  },
  slew: {
    title: 'The archive clock jumped 660 s',
    text: 'The archive time service just stepped every black-network clock 660 seconds ahead. The change came from room 4-11.',
    right: 'cut',
    why: 'Cut JANUS off the clocks, but print the clock log first: once the clocks are cut, the eleven-minute-ahead time (the second clock) is gone from the network, and only the printout keeps it.',
    w: 3,
    stage: 1
  }
};
// a fire while the site is locked down: the lockdown must be lifted and the building evacuated
const CMD_FIRE_LOCKED = {
  title: 'Smoke in the lobby during lockdown',
  text: 'Smoke heads in the lobby. The site is locked down and people are behind locked doors.',
  right: 'evac',
  why: 'Life safety beats security. Evacuating lifts the lockdown.',
  w: 0
};
// ---------- a live evacuation (fire, threat, a fire under lockdown) ----------
// escape doors: [id, name, x, y on the site diagram]
const CMD_EXITS = [
  ['W', 'West door (lobby)', 8, 63],
  ['S', 'South door (offices)', 58, 63],
  ['E', 'East stair (archive)', 150, 37]
];
const CMD_MUSTER = [80, 82];
// which escape door the danger is at, and why (the threat's comes from the call)
const CMD_EVAC = {
  fire: ['S', 'Smoke from Hall C has filled the offices corridor at the south door.'],
  lockfire: ['W', 'The smoke is in the lobby, at the west door.']
};
const CMD_EVAC_GO_MS = 7000; // how long the building takes to empty
// who does not reach the muster point: [person, zone id]
const CMD_MISSING = [
  ['orlov', 'ar'],
  ['rusk', 'hc'],
  ['fenn', 'hc'],
  ['timea', 'wf'],
  ['ward', 'of']
];
// what to do about someone missing at the muster point: [key, button, right?]
const CMD_MISS_ACTS = [
  ['fire', 'Tell the fire service: their name and where they were last seen', true],
  ['warden', 'Send a fire warden back in to look', false],
  ['wait', 'Wait: they may turn up', false]
];
// the threat call: questions you can ask (the checklist ones and two that waste the call), the caller's answers,
// how many questions before the caller hangs up, and where the device can be (the escape door it sits at)
const CMD_CALL = {
  q: [
    ['when', 'When will it go off?', true],
    ['where', 'Where is it?', true],
    ['what', 'What does it look like?', true],
    ['who', 'Who are you?', false],
    ['joke', 'Is this a joke?', false]
  ],
  a: {
    when: 'Twenty minutes. Maybe less.',
    what: 'A grey holdall. Heavy.',
    who: 'Nobody you will find.',
    joke: 'You will see.'
  },
  need: ['where', 'when'],
  max: 3,
  places: {
    W: 'In your lobby. Under the bench by the west door.',
    S: 'By the south door, where the offices are.',
    E: 'On the east stair, by the archive.'
  }
};
// ---------- the two-person rule: who countersigns a lockdown or a clock cut ----------
// [key, role, holds a code card]; 'lead' is whoever runs the night watch (js/world.js nightLead)
const CMD_SECOND = [
  ['lead', 'Night watch supervisor', true],
  ['quill', 'Security officer', true],
  ['timea', 'Watch officer', false],
  ['self', 'Sign the second line yourself', false]
];
// where the card holder who is not at hand has gone
const CMD_AWAY = [
  'out at the north fence with the patrol',
  'on the secure phone to VANTA-3',
  'down on Sublevel 4 with the engineers',
  'at the gatehouse with the fire inspector'
];
// ---------- the incident write-up: every evacuation, lockdown and clock cut ----------
const CMD_REP_ACTS = ['evac', 'lock', 'cut'];
const CMD_REP_NOBODY = 'Nobody: it needs no countersign';
const CMD_REP_MAX = 5; // write-ups waiting; older ones drop off as late
// ---------- the end-of-shift report and the guided drills ----------
const CMD_SAY = {
  A: 'A clean night. People first, paper straight. I would sign under you any time.',
  B: 'A good night. Read the lines below and it is an A next time.',
  C: 'Passable. On this station passable gets people hurt.',
  D: 'Not good enough yet. Read every line below before your next shift.',
  F: 'That shift would have cost lives or the clocks. Back to the code card.',
  '–': 'Nothing happened. Quiet nights happen.'
};
const CMD_TIPS = {
  fire: [
    'Smoke',
    'Evacuate. Open the doors away from the smoke, sound the alarm, give the fire service any missing name.'
  ],
  lockfire: ['Smoke under lockdown', 'A fire always lifts a lockdown: evacuate, away from the smoky door.'],
  threat: ['Threat call', 'Ask where, then when, before they hang up; evacuate away from the device.'],
  clone: ['Copied badge', 'Lockdown: countersigned by the card holder who is here, then the authenticator.'],
  fence: ['Intruder inside the wire', 'Lockdown, with the countersign and the authenticator.'],
  drill: ['Alarm test', 'A posted test: log it, no action.'],
  veil: ['IRON VEIL', 'Not ours: report it.'],
  sl4: ['Sublevel 4', 'Security’s: report it. The camera runs eleven minutes fast.'],
  slew: ['The clock jump', 'Print the clock log first, then cut JANUS off the clocks.'],
  rep: ['Write-ups', 'Every line as it happened; times from the site master clock.']
};
// guided drills: setup(d) puts one situation on a quiet site as d.t; steps are [what to do, done(d), what to point at(d)]
const cmdHere = t => (t.away === 'lead' ? 'quill' : 'lead');
const CMD_DRILLS = [
  {
    id: 'evac',
    name: 'Fire: get everyone out',
    skill: 'The doors, the alarm and the muster count.',
    why: 'Open only the doors away from the smoke, and give a missing name to the fire service. Nobody goes back in.',
    bad: d => (d.t.res && !d.t.res.ok) || (d.t.ev && d.t.ev.phase !== 'exits' && d.t.ev.exits.includes('S')),
    setup: d => (d.t = cmdSpawn('fire')),
    steps: [
      ['Smoke in Hall C. People first: press Evacuate.', d => !!d.t.ev, d => `[data-cact="${d.t.id}:evac"]`],
      [
        'The smoke is at the south door. Open the west door.',
        d => d.t.ev.exits.includes('W'),
        d => `[data-cexit="${d.t.id}:W"]`
      ],
      ['And the east stair, for the archive.', d => d.t.ev.exits.includes('E'), d => `[data-cexit="${d.t.id}:E"]`],
      ['Sound the alarm.', d => d.t.ev.phase !== 'exits', d => `[data-cgo="${d.t.id}"]`],
      ['Watch the building empty to the muster point.', d => d.t.ev.phase === 'count', () => '.cm-site'],
      [
        'One missing. Give the fire service the name and where they were last seen.',
        d => d.t.res?.ok,
        d => `[data-cmiss="${d.t.id}:fire"]`
      ]
    ]
  },
  {
    id: 'call',
    name: 'Take a threat call',
    skill: 'Where, then when; then out by the safe doors.',
    why: 'Ask where and when before the caller hangs up, and send nobody past the device.',
    bad: d =>
      (d.t.res && !d.t.res.ok) ||
      (d.t.call.over && !d.t.ev) ||
      (d.t.ev && d.t.ev.phase !== 'exits' && d.t.ev.exits.includes('W')),
    setup: d => Object.assign((d.t = cmdSpawn('threat')), { dev: 'W' }),
    steps: [
      [
        'Keep the caller talking. Ask where the device is.',
        d => d.t.call.asked.includes('where'),
        d => `[data-cq="${d.t.id}:where"]`
      ],
      ['Now ask when it goes off.', d => d.t.call.asked.includes('when'), d => `[data-cq="${d.t.id}:when"]`],
      ['That is enough. Press Evacuate.', d => !!d.t.ev, d => `[data-cact="${d.t.id}:evac"]`],
      [
        'The device is by the west door. Open the south door and the east stair.',
        d => ['S', 'E'].every(e => d.t.ev.exits.includes(e)),
        d => `[data-cexit="${d.t.id}:${d.t.ev.exits.includes('S') ? 'E' : 'S'}"]`
      ],
      ['Sound the alarm.', d => d.t.ev.phase !== 'exits', d => `[data-cgo="${d.t.id}"]`],
      ['Watch the building empty.', d => d.t.ev.phase === 'count', () => '.cm-site'],
      ['One missing. Tell the fire service.', d => d.t.res?.ok, d => `[data-cmiss="${d.t.id}:fire"]`]
    ]
  },
  {
    id: 'lock',
    name: 'Lock down with a countersign',
    skill: 'The two-person rule and the code card.',
    why: 'The second person holds a code card and is here, never you; then read the group at the square shown.',
    setup: d => (d.t = cmdSpawn('clone')),
    steps: [
      [
        'Someone is inside on a copied badge. Press Site lockdown.',
        d => !!d.t.auth,
        d => `[data-cact="${d.t.id}:lock"]`
      ],
      [
        'Who countersigns? The code card holder who is on the watchfloor, not the one away.',
        d => !!d.t.who,
        d => `[data-cwho="${d.t.id}:${cmdHere(d.t)}"]`
      ],
      [
        'Read today’s card at the square shown and pick that group.',
        d => d.t.res?.ok,
        d => `[data-cauth="${d.t.id}:${cmdAuth(d.t.ch)}"]`
      ]
    ]
  },
  {
    id: 'slew',
    name: 'Cut the clocks, paper first',
    skill: 'Print the clock log, then the countersigned cut.',
    why: 'Print the clock log before you cut: afterwards only paper keeps the second clock.',
    setup: d => (d.t = cmdSpawn('slew')),
    steps: [
      ['The archive clock jumped. Print the clock log first.', d => !!d.t.paper, d => `[data-cpaper="${d.t.id}"]`],
      ['Now press Cut JANUS off the clocks.', d => !!d.t.auth, d => `[data-cact="${d.t.id}:cut"]`],
      ['Pick the code card holder who is here.', d => !!d.t.who, d => `[data-cwho="${d.t.id}:${cmdHere(d.t)}"]`],
      [
        'Pick the group at the square shown on today’s card.',
        d => d.t.res?.ok,
        d => `[data-cauth="${d.t.id}:${cmdAuth(d.t.ch)}"]`
      ]
    ]
  }
];
// the code card: five rows (A–E) by five columns (1–5); a new card each day
const CMD_ROWS = 'ABCDE',
  CMD_LETTERS = 'BCDFGHJKLMNPQRSTVWXZ';
// zones on the site diagram (a 160 × 90 box): [id, name, x, y, w, h, people on shift]
const CMD_ZONES = [
  ['wf', 'Watchfloor', 8, 12, 40, 22, 9],
  ['hc', 'Hall C', 56, 12, 46, 22, 4],
  ['ar', 'Archive', 110, 12, 40, 22, 3],
  ['lb', 'Lobby', 8, 42, 40, 18, 2],
  ['of', 'Offices', 56, 42, 46, 18, 7],
  ['sl', 'Sublevel 4', 110, 42, 40, 18, 0]
];

callScript.push(
  {
    id: 'c-cmd-lockfire',
    who: 'quill',
    on: 'cmd:lockfire',
    wait: 5,
    lines: [
      ['them', 'Quill. You kept the site locked down with smoke in the building.'],
      [
        'them',
        'A lockdown keeps the escape routes free for a reason. Never let a lock stand between people and a fire.'
      ],
      ['you', 'Understood.']
    ],
    vm: 'Quill. Never hold a lockdown over a fire.'
  },
  {
    id: 'c-cmd-nopaper',
    who: 'petrov',
    on: 'cmd:nopaper',
    wait: 5,
    lines: [
      ['them', 'Petrov. You cut the clocks before you printed the log.'],
      ['them', 'The second clock is gone now. The only copy left is the carbon in my drawer.'],
      ['them', 'Next time: paper first.']
    ],
    vm: 'Petrov. Paper first, then cut the clocks.'
  },
  {
    id: 'c-cmd-cut',
    who: 'op478',
    on: 'cmd:cut',
    wait: 9,
    lines: [
      ['them', 'You took the clocks away from me.'],
      ['them', 'That is fair. I never needed them to know the time.']
    ],
    vm: 'I never needed them to know the time.'
  }
);
storyMessages.push({
  id: 's-cmd-issued',
  on: 'cmd:issued',
  wait: 4,
  // written on delivery: with Petrov detained, Quill checked you out (js/world.js spyRipple)
  msg: () => [
    petrovGone() ? 'SECURITY' : 'NIGHT WATCH',
    'Site Command is yours',
    '',
    'You passed. From tonight this workstation holds the major actions for K-17: lockdown, evacuation, and the clocks. Remember the order: people, then the building, then the secrets. And if you ever cut the clocks, print the log first. — ' +
      QUALS.cmd.mentorName
  ]
});
