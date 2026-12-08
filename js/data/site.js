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
  sl4: ['Doors', 'Room 4-11 opened', () => 'D-10 Room 4-11 opened by account op-47-8. Nobody badged in.', 'report', 8]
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
  sl4: ['D-10']
};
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
// The live plan, in % of the plan box (the same layout as the Badge & Door Log): [name, x, y, w, h, door]
const SITE_ROOMS = {
  1: [
    ['LOBBY', 2, 62, 18, 34, 'D-01'],
    ['WATCHFLOOR', 20, 6, 24, 40, 'D-02'],
    ['SECURITY OFFICE', 20, 62, 22, 30, 'D-03'],
    ['ARCHIVE', 46, 6, 20, 40, 'D-04'],
    ['INTAKE BAY', 44, 66, 18, 26, 'D-06'],
    ['HALL C', 64, 38, 30, 42, 'D-05'],
    ['NORTH ANNEX', 78, 2, 20, 22, 'D-07']
  ],
  4: [
    ['STAIRWELL', 10, 20, 18, 40, 'D-09'],
    ['SERVICE CORRIDOR', 28, 38, 36, 14, ''],
    ['ROOM 4-11', 62, 20, 26, 48, 'D-10']
  ]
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
// Corridors on the plan: [name, x, y, w, h, level]
const SITE_CORR = [
  ['CORRIDOR A', 2, 47, 62, 13, 1],
  ['LINK', 66, 24, 10, 14, 1],
  ['DOCK', 62, 82, 34, 14, 1]
];
// What is in each room, drawn as a pattern on the plan; the air zone it reads its temperature from
const SITE_ROOM_KIND = {
  LOBBY: ['lobby'],
  WATCHFLOOR: ['desks', 'Watchfloor'],
  'SECURITY OFFICE': ['office'],
  ARCHIVE: ['shelves', 'Archive vault'],
  'INTAKE BAY': ['crates'],
  'HALL C': ['racks', 'Hall C'],
  'NORTH ANNEX': ['office'],
  STAIRWELL: ['stairs'],
  'SERVICE CORRIDOR': ['plain'],
  'ROOM 4-11': ['rack1', 'Sublevel 4']
};
// Sublevel 4, from stage 2: someone with no badge walks this route now and then. Doors open for them with no swipe.
const SITE_GHOST_PATH = [
  ['STAIRWELL'],
  ['D-09'],
  ['SERVICE CORRIDOR'],
  ['D-10'],
  ['ROOM 4-11'],
  ['ROOM 4-11'],
  ['D-10'],
  ['SERVICE CORRIDOR'],
  ['D-09'],
  ['STAIRWELL']
];
const SITE_GHOST_EVERY = [180, 360]; // seconds between walks
// Power one-line diagram: feeders you can switch, and the ones you must not
const SITE_VITAL = ['Hall C (compute)', 'Watchfloor'];
const SITE_GEN_MS = 20000; // a generator test runs twenty seconds
const SITE_OVERRIDE_MS = 45000; // how long your lock on 4-11, or your cut to its air, lasts
const SITE_TIERS_NOTE =
  'Tier 4 (Major actions) is needed to change what the archive clock takes its time from, lock the whole site down or evacuate it.';

callScript.push(
  {
    id: 'c-site-exit',
    who: 'quill',
    on: 'site:exit',
    wait: 6,
    lines: [
      ['them', 'Quill. You just locked a door on an escape route.'],
      ['them', 'If that building burns with the door shut, it is your name on the inquiry. Not the alarm’s. Yours.'],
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
      ['them', 'Quill. A perimeter alarm sat on your desk for four minutes and nobody touched it.'],
      ['them', 'Site Control is not a screensaver. Answer the alarms or hand the desk back.']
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
    'You passed the check ride. From tonight your workstation also holds the K-17 site desk: doors, cameras, power, air and the time service. Answer the alarms, keep the escape routes open and run the daily generator test. Tier 4 actions stay with my office. — E. Varga, Systems Director'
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
