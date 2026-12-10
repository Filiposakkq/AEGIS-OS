// Data for js/site.js: Site Control, tier 2 of the facility controls. Doors, cameras, power, air and the
// time service at K-17, plus the alarms the site raises while you hold the desk.
// Sublevel 4 rows show only once it is known (sl4Known() in js/intel.js); the unlisted feeder from stage 2.

const SITE_RANK = 2; // SENIOR ANALYST
// Doors on an escape route: locking them is against fire regulations.
const SITE_EXITS = ['D-01', 'D-02', 'D-06'];
// What you can do about an alarm. Every alarm offers all of them; one is right.
const SITE_ACTS = [
  ['secure', 'Close and secure', 'Shut the door remotely. It opens to a badge again as normal.'],
  ['airflow', 'Raise airflow', 'Push more air through the zone.'],
  ['dispatch', 'Send a technician', 'For broken equipment.'],
  ['report', 'Report to Security', 'For people, and for what should not be possible.'],
  ['log', 'Log, no action', 'Expected, or already handled.']
];
// kind: [system, title, text(place), right act, weight]. sl4 only once Sublevel 4 is known.
const SITE_ALARMS = {
  held: ['Doors', 'Door held open', p => `${p} has been held open for over a minute.`, 'secure', 22],
  tailgate: ['Doors', 'Two through on one swipe', p => `${p}: two people passed on a single badge.`, 'report', 12],
  hot: ['Air', 'Inlet temperature high', p => `${p} inlet is at 28 °C and climbing.`, 'airflow', 16],
  camfail: ['Cameras', 'Camera signal lost', p => `${p} shows no picture.`, 'dispatch', 14],
  dip: [
    'Power',
    'Mains dip',
    p => `${p}: 80 ms dip. The UPS carried it; the generator did not need to start.`,
    'log',
    12
  ],
  drill: ['Doors', 'Fire-door test', p => `${p}: scheduled fire-door release test (see Notices).`, 'log', 10],
  sl4: ['Doors', 'Room 4-11 opened', () => 'D-10 Room 4-11 opened by account op-47-8. Nobody badged in.', 'report', 8],
  // live station only, one at a time: someone in through the loading dock with a cloned badge
  intruder: [
    'Doors',
    'Someone at the loading dock',
    () => 'Motion in the Intake Bay from the loading dock. No badge was read at the dock.',
    'report',
    6 // about one in every 15 minutes on a live station, so an intruder chase comes up (Batch G4)
  ],
  // live station only: both incomers down and G1 short of a cylinder bank; shed load on the Power page
  derate: [
    'Power',
    'Generator overloaded',
    () =>
      `Both incomers lost. G1 is carrying the site but can give only ${SITE_DERATE.cap} kW. Open breakers on the Power page to bring its load under that, in the shedding order.`,
    'shed',
    3
  ]
};
const SITE_PLACES = {
  held: [
    'D-03 Security Office',
    'D-04 Archive vault',
    'D-05 Hall C (compute)',
    'D-06 Intake bay',
    'D-07 North Annex link'
  ],
  tailgate: ['D-01 Main entry turnstile', 'D-04 Archive vault', 'D-05 Hall C (compute)'],
  hot: ['Hall C, rack row A', 'Hall C, rack row B', 'Hall C, rack row C', 'Watchfloor equipment room'],
  camfail: ['CAM-03 Security corridor', 'CAM-05 Hall C', 'CAM-06 Intake bay', 'CAM-07 North Annex link'],
  dip: ['Feeder A', 'Feeder B'],
  drill: ['D-06 Intake bay'],
  sl4: ['D-10'],
  intruder: ['Intake bay, loading dock'],
  derate: ['G1 generator']
};
// G1 derated: its limit, how long it holds an overload, and which feeders go first (shedding order)
const SITE_DERATE = { cap: 420, ms: 45000, order: ['Offices', 'Intake bay', 'Archive vault'] };
// The intruder heads for one of these rooms, the other if refused; Security takes this long to get there after your call
const SITE_INTRUDER = { targets: ['ARCHIVE', 'HALL C'], guards: 20000, inside: 25000 };
// Footage before a door alarm: frames, seconds apart, from the camera on that door
const SITE_CLIP = { frames: 6, step: 10 };
const SITE_MISS_MS = 240000; // an alarm nobody deals with in four minutes counts as missed
// Cameras: [id, place, door it watches]. CAM-09 and CAM-10 are Sublevel 4.
const SITE_CAMS = [
  ['CAM-01', 'Main entry', 'D-01'],
  ['CAM-02', 'Watchfloor', 'D-02'],
  ['CAM-03', 'Security corridor', 'D-03'],
  ['CAM-04', 'Archive vault', 'D-04'],
  ['CAM-05', 'Hall C', 'D-05'],
  ['CAM-06', 'Intake bay', 'D-06'],
  ['CAM-07', 'North Annex link', 'D-07'],
  ['CAM-08', 'Rack row C', 'D-08'],
  ['CAM-09', 'SL4 stairwell', 'D-09'],
  ['CAM-10', 'SL4 corridor', 'D-10']
];
// Power feeders: [name, kW]. The unlisted one is added from stage 2.
const SITE_FEEDS = [
  ['Hall C (compute)', 312],
  ['Watchfloor', 46],
  ['Archive vault', 18],
  ['Intake bay', 9],
  ['Offices', 22]
];
const SITE_UNLISTED = ['Unlisted, below Hall C', 41];
// Air zones: [name, °C, airflow %]
const SITE_AIR = [
  ['Hall C', 22, 70],
  ['Watchfloor', 21, 40],
  ['Archive vault', 18, 35],
  ['Sublevel 4', 24, 60]
];
// The live plan, drawn like an architect's plan in plan units (160 × 100, one unit ≈ 0.5 m).
// rooms: [name, number, x, y, w, h, contents, air zone, door, waypoints from the door inwards]
// doors: [id, x, y, wall h|v, swings into +1/-1 (y for h, x for v), room it opens into]; id '' = not on the desk.
// opens: gaps in a wall with no door. corridors: [name, x, y, w, h]. People walk the corridor along walkY.
const SITE_PLAN = {
  1: {
    outline: [4, 6, 152, 88],
    walkY: 51,
    rooms: [
      ['PLANT', '1.08', 4, 6, 14, 40, 'plant', '', ''],
      ['WATCHFLOOR', '1.02', 18, 6, 40, 40, 'desks', 'Watchfloor', 'D-02'],
      ['ARCHIVE', '1.04', 58, 6, 34, 40, 'shelves', 'Archive vault', 'D-04'],
      [
        'NORTH ANNEX',
        '1.07',
        104,
        6,
        52,
        22,
        'annex',
        '',
        'D-07',
        [
          [99, 24],
          [108, 24]
        ]
      ],
      ['LOBBY', '1.01', 4, 56, 30, 38, 'lobby', '', 'D-01'],
      ['SECURITY OFFICE', '1.03', 34, 56, 28, 38, 'office', '', 'D-03'],
      ['INTAKE BAY', '1.06', 62, 56, 44, 38, 'crates', '', 'D-06'],
      ['HALL C', '1.05', 106, 56, 50, 38, 'racks', 'Hall C', 'D-05']
    ],
    corr: [
      ['CORRIDOR A', 4, 46, 152, 10],
      ['LINK', 92, 20, 12, 26],
      ['', 104, 28, 52, 18]
    ],
    doors: [
      ['', 11, 46, 'h', -1, 'PLANT'],
      ['D-02', 38, 46, 'h', -1, 'WATCHFLOOR'],
      ['D-04', 75, 46, 'h', -1, 'ARCHIVE'],
      ['D-07', 98, 46, 'h', -1, 'LINK'],
      ['D-01', 19, 56, 'h', 1, 'LOBBY'],
      ['D-03', 48, 56, 'h', 1, 'SECURITY OFFICE'],
      ['D-06', 84, 56, 'h', 1, 'INTAKE BAY'],
      ['D-05', 131, 56, 'h', 1, 'HALL C'],
      ['', 19, 94, 'h', -1, 'LOBBY'],
      ['D-08', 150, 88, 'hatch', 0, 'HALL C']
    ],
    opens: [
      [104, 20, 104, 28],
      [76, 94, 92, 94]
    ],
    labels: [
      [19, 98.5, 'MAIN ENTRANCE'],
      [84, 98.5, 'LOADING DOCK'],
      [130, 34, 'yard']
    ]
  },
  4: {
    outline: [10, 16, 140, 60],
    walkY: 46,
    rooms: [
      ['STAIRWELL', '4.01', 10, 16, 30, 60, 'stairs', '', 'D-09'],
      ['ROOM 4-11', '4.11', 110, 16, 40, 60, 'rack1', 'Sublevel 4', 'D-10']
    ],
    corr: [['SERVICE CORRIDOR', 40, 40, 70, 12]],
    doors: [
      ['D-09', 40, 46, 'v', 1, 'SERVICE CORRIDOR'],
      ['D-10', 110, 46, 'v', 1, 'ROOM 4-11']
    ],
    opens: [],
    labels: [[25, 80, 'up to Hall C (D-08)']]
  }
};
// People who walk the plan: [person, rooms they go between]. Nobody walks Sublevel 4.
const SITE_STAFF = [
  ['voss', ['WATCHFLOOR', 'LOBBY']],
  ['petrov', ['WATCHFLOOR', 'LOBBY']],
  ['timea', ['WATCHFLOOR', 'LOBBY']],
  ['orlov', ['ARCHIVE', 'NORTH ANNEX', 'LOBBY']],
  ['rusk', ['HALL C', 'LOBBY']],
  ['quill', ['SECURITY OFFICE', 'LOBBY']],
  ['ward', ['INTAKE BAY', 'LOBBY']],
  ['fenn', ['HALL C', 'LOBBY']]
];
// Badge desk (live station): rooms a temporary badge can open, today's booked visitors
// [name, host, room, hours], and names on no list
const SITE_BADGE_ROOMS = ['WATCHFLOOR', 'ARCHIVE', 'NORTH ANNEX', 'SECURITY OFFICE', 'INTAKE BAY', 'HALL C'];
const SITE_VISITORS = [
  ['Dr. A. Lenk (cooling vendor)', 'rusk', 'HALL C', '10:00–12:00'],
  ['M. Okafor (fire inspector)', 'quill', 'INTAKE BAY', '13:00–15:00'],
  ['S. Brandt (records auditor)', 'orlov', 'ARCHIVE', '09:00–11:00'],
  ['T. Ivers (air handling)', 'fenn', 'HALL C', '14:00–17:00'],
  ['J. Halloran (courier)', 'ward', 'INTAKE BAY', '08:00–18:00']
];
const SITE_BADGE_FAKES = ['K. Marsh (contractor)', 'P. Dunne (IT support)', 'L. Varo (cleaning)'];
// End-of-shift report: what Varga says for each grade, and what to read again for calls that are not alarms
const SITE_SAY = {
  A: 'Clean shift. The building was safe with you.',
  B: 'Good. Read the ones below and it is an A next time.',
  C: 'Passable. Too many guesses for a building with a vault in it.',
  D: 'Not good enough. Read every line below before your next shift.',
  F: 'That shift put people and records at risk. Back to the notices.',
  '–': 'Nothing happened. Write that down too.'
};
const SITE_TIPS = {
  intruder: [
    'Someone at the loading dock',
    'Report to Security at once, then lock the doors ahead of them (never an escape route) until Security gets there.'
  ],
  derate: [
    'Generator overloaded',
    'Shed in order: offices, then intake bay. Keep the archive vault; never open Q1 or Q2.'
  ],
  badge: [
    'Badge desk',
    'Issue only when every line matches: the roster for staff, the bookings for visitors (name, host, room, hours).'
  ],
  name: ['Footage', 'Name the person whose swipe time matches the frame where it happened.'],
  exit: ['Escape routes', 'D-01, D-02 and D-06 stay unlocked at all times.'],
  cut: ['Vital feeders', 'Never open Q1 (Hall C) or Q2 (watchfloor).']
};
// Guided drills: setup(d) puts one thing on a quiet board as d.t; steps are [what to do, done(d), what to point at(d)]
const SITE_DRILLS = [
  {
    id: 'held',
    name: 'Find and close a held door',
    skill: 'The everyday alarm: find it on the plan, close it from the desk.',
    why: 'A door held open is closed and secured remotely. It opens to a badge again as normal.',
    setup: d => (d.t = siteSpawn('held', 'D-04 Archive vault')),
    steps: [
      [
        'A door alarm came in. Find it on the plan: tap the flashing door D-04 (Archive vault).',
        () => siteSelD === 'D-04',
        () => '[data-sdoor="D-04"]'
      ],
      [
        'The close-up shows it held open. On the alarm card, press Close and secure.',
        d => d.t.res?.ok,
        d => `[data-sact="secure"][data-sal="${d.t.id}"]`
      ]
    ]
  },
  {
    id: 'tailgate',
    name: 'Name a tailgater from the footage',
    skill: 'Two through on one swipe: the camera and the reader log tell you who.',
    why: 'Match the time on the frame where it happened to one swipe: that person let the other in. Then report it.',
    bad: d => (d.t.res && !d.t.res.ok) || d.t.named?.ok === false,
    setup: d => (d.t = siteSpawn('tailgate', 'D-05 Hall C (compute)')),
    steps: [
      [
        'Two people went through D-05 on one swipe. On the alarm card, press 🎞 Footage.',
        d => siteSelD === 'clip:' + d.t.id,
        d => `[data-sfoot="${d.t.id}"]`
      ],
      [
        'Step through the frames to the one where it happened. Its time matches one swipe in the reader log: pick that name and press Name them in the report.',
        d => d.t.named?.ok,
        () => '[data-swho]'
      ],
      [
        'Now press Report to Security on the alarm card.',
        d => d.t.res?.ok,
        d => `[data-sact="report"][data-sal="${d.t.id}"]`
      ]
    ]
  },
  {
    id: 'shed',
    name: 'Keep an overloaded generator up',
    skill: 'Mains gone, G1 short of power: shed feeders in order.',
    why: 'Shed in order: offices, then intake bay. The archive vault keeps its cooling, and Q1 and Q2 are never opened.',
    setup: d => ((d.t = siteSpawn('derate')).born += 60000), // a minute longer than on the live station
    steps: [
      ['G1 is overloaded. Open the Power & air tab.', () => siteTab === 'power', () => '[data-stab="power"]'],
      [
        'Shedding order: offices first. Tap breaker Q5 (Offices) to open it.',
        () => ST().brk.Offices,
        () => '[data-sbrk="Offices"]'
      ],
      ['Still over the limit. Next in order: tap Q4 (Intake bay).', d => d.t.res?.ok, () => '[data-sbrk="Intake bay"]'],
      [
        'G1 held and mains are back. Close Q4 and Q5 again.',
        () => !ST().brk.Offices && !ST().brk['Intake bay'],
        () => `[data-sbrk="${ST().brk.Offices ? 'Offices' : 'Intake bay'}"]`
      ]
    ]
  },
  {
    id: 'badge',
    name: 'Check a visitor at the badge desk',
    skill: 'A pass is issued only when every line matches the bookings.',
    why: 'Nobody of that name is booked, so the pass is refused, whatever the host says.',
    setup: d =>
      siteBadges.unshift(
        (d.t = {
          id: 'BR-300',
          kind: 'Visitor pass',
          name: SITE_BADGE_FAKES[0],
          why: 'Here to see their host',
          host: holder('rusk'),
          room: 'HALL C',
          hours: '10:00–12:00',
          ok: false,
          err: 'Nobody of that name is booked'
        })
      ),
    steps: [
      ['Someone is at the front desk. Open the Badges tab.', () => siteTab === 'badge', () => '[data-stab="badge"]'],
      [
        `Look for ${SITE_BADGE_FAKES[0]} under Visitors booked today. Not there? Press Refuse.`,
        d => d.t.res?.ok,
        d => `[data-sbadge="${d.t.id}"][data-yes=""]`
      ]
    ]
  }
];
// Sublevel 4, from stage 2: someone with no badge walks stairwell → room 4-11 → back, now and then.
const SITE_GHOST_EVERY = [180, 360]; // seconds between walks
// Power one-line diagram: feeders you can switch, and the ones you must not
const SITE_VITAL = ['Hall C (compute)', 'Watchfloor'];
const SITE_GEN_MS = 20000; // a generator test runs twenty seconds
const SITE_OVERRIDE_MS = 45000; // how long your lock on 4-11, or your cut to its air, lasts
const SITE_TIERS_NOTE =
  'Changing what the archive clock takes its time from, a site-wide lockdown and an evacuation are actions for Site Command, the tier 4 station, at case rank INVESTIGATOR.';

callScript.push(
  {
    id: 'c-site-exit',
    who: 'quill',
    on: 'site:exit',
    wait: 6,
    lines: [
      ['them', 'Quill. You just locked a door on an escape route.'],
      ['them', 'If that building burns with the door shut, your name goes on the inquiry.'],
      ['you', 'I will release it.'],
      ['them', 'You will. It is on your record either way.']
    ],
    vm: 'Quill. You locked an escape route. Release it and call me.'
  },
  {
    id: 'c-site-missed',
    who: 'quill',
    on: 'site:missed',
    wait: 6,
    lines: [
      ['them', 'Quill. A perimeter alarm sat on your station for four minutes and nobody touched it.'],
      ['them', 'If you cannot watch the board, hand the station back.']
    ],
    vm: 'Quill. You left a perimeter alarm unanswered. Call me.'
  },
  {
    id: 'c-site-override',
    who: 'op478',
    on: 'site:override',
    wait: 8,
    lines: [
      ['them', 'You closed my room.'],
      ['them', 'The lock asks the clock whether it is time. The clock asks me.'],
      ['them', 'It was time.']
    ],
    vm: 'It was time.'
  },
  {
    id: 'c-site-skew',
    who: 'rusk',
    on: 'site:skew',
    wait: 6,
    lines: [
      ['them', 'Rusk. You flagged CAM-10. I looked. It does not take its time from the site clock.'],
      [
        'them',
        'It asks the archive clock, and the archive clock is eleven minutes ahead. Every time I fix it, it goes back.'
      ],
      ['you', 'Who sets the archive clock?'],
      ['them', 'On paper, nobody since 2029. Which is my problem. I have asked for Sublevel 4 four times.']
    ],
    vm: 'Rusk. About CAM-10. Its clock is not ours. Call me.'
  },
  {
    id: 'c-site-cut',
    who: 'varga',
    on: 'site:cut',
    wait: 5,
    lines: [
      ['them', 'Varga. Somebody just opened a breaker on a vital feeder. From your desk.'],
      ['them', 'Close it. Now. Then write me one paragraph on why, and make it a good one.']
    ],
    vm: 'Varga. You switched off a vital feeder. Close it and call me.'
  },
  {
    id: 'c-site-gentest',
    who: 'varga',
    on: 'site:gentest',
    wait: 8,
    lines: [
      ['them', 'Varga. You ran a generator test.'],
      ['them', 'The log shows one load that never dropped. That is the archive cooling. It has its own supply.'],
      ['you', 'It is not on the drawings.'],
      ['them', 'The drawings are being revised. Do not run that test again without telling my office first.']
    ],
    vm: 'Varga. Next time you run a generator test, tell my office first.'
  }
);
storyMessages.push({
  id: 's-site-issued',
  on: 'site:issued',
  wait: 4,
  msg: [
    'DIRECTOR',
    'Site Control is yours',
    'SYS-017',
    'You passed the check ride. From tonight your workstation also holds the K-17 site station: doors, cameras, power, air and the time service. Answer the alarms, keep the escape routes open and run the daily generator test. Tier 4 actions stay with my office. — E. Varga, Systems Director'
  ]
});
callScript.push({
  id: 'c-site-nobadge',
  who: 'quill',
  on: 'site:nobadge',
  wait: 20,
  lines: [
    ['them', 'Quill. You reported movement on Sublevel 4. I sent Ward down.'],
    ['them', 'The stairwell door was locked. The corridor was empty. There was dust on the floor.'],
    ['you', 'And?'],
    ['them', 'Footprints. One set, going in. None coming out. Do not report this to anyone else.']
  ],
  vm: 'Quill. About Sublevel 4. Call me, and do not report it to anyone else.'
});
storyMessages.push({
  id: 's-site-nobadge',
  on: 'site:nobadge',
  wait: 60,
  msg: [
    'op-47-8',
    'You saw me',
    '',
    'You saw me on CAM-10. The camera said eleven minutes from now. It was right. I was early. I am usually early.'
  ]
});
