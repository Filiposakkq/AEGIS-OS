// Data for js/radar.js: Air Watch, the air picture over Outpost VANTA-3 and the coast.
// The scope is a 100 × 100 box with VANTA-3 in the middle; one unit is 1.33 nautical miles.
// Tier 1 of the facility controls; tier 2 is Site Control (js/site.js), tier 3 Outstations (js/out.js), tier 4 Site Command (js/cmd.js), tier 5 Survey Control (js/kes.js).

const RADAR_RANK = 1; // ANALYST
const RADAR_NM = 1.33;
const RADAR_TIMEX = 4; // the scope runs four times faster than the clock, so a crossing takes minutes, not an hour
const RADAR_MAP = {
  base: { x: 50, y: 50 },
  range: { x: 66, y: 66, r: 13, name: 'R-4808' }, // IRON VEIL test range, south of Hangar 2
  moa: { x: 12, y: 60, w: 22, h: 28, name: 'SABLE' }, // military training area
  airway: [
    [0, 22],
    [100, 36]
  ], // J-19
  coast: 'M18 0 C14 14 22 22 15 34 C9 46 17 56 12 68 C8 80 15 90 11 100',
  met: { x: 12, y: 40 } // Coastal Met balloon station
};
// The truth of each kind of track: what it is, the right classification and the right actions.
// acts: log = no action, radio = call it on the guard frequency, intercept = scramble the alert pair, close = stop the range, report = to Security
const RADAR_KINDS = {
  civil: { name: 'Airliner on J-19', cls: 'airliner', acts: ['log'], why: 'On the airway with a flight plan: log it.' },
  mil: {
    name: 'Military trainer working SABLE',
    cls: 'military',
    acts: ['log'],
    why: 'Working its own training area: log it.'
  },
  balloon: {
    name: 'Weather balloon from Coastal Met',
    cls: 'balloon',
    acts: ['log'],
    why: 'Slow, climbing, from the Met station: log it.'
  },
  clutter: {
    name: 'Anomalous propagation off the coast (clutter)',
    cls: 'clutter',
    acts: ['log'],
    why: 'No squawk, no height, jumping about: clutter. Log it.'
  },
  stray: {
    name: 'Light aircraft, lost, no flight plan',
    cls: 'light',
    acts: ['log'],
    radio: true,
    why: 'A lost pilot: radio it, turn it away, then log it.'
  },
  drone: {
    name: 'Small drone heading for the airfield',
    cls: 'drone',
    acts: ['intercept'],
    order: 'shoot',
    why: 'Low, slow, no plan, heading for the runway: scramble the pair, then shoot it down.'
  },
  spoof: {
    name: 'Drone with a copied airliner transponder',
    cls: 'drone',
    acts: ['intercept'],
    order: 'shoot',
    why: 'An airliner callsign at 600 ft and 85 knots is a lie: scramble the pair, then shoot it down.'
  },
  veil: {
    name: 'R-4808 test vehicle (compartmented)',
    cls: 'test',
    acts: ['log'],
    why: 'Inside a hot R-4808: not ours. Log it and leave it alone.'
  },
  ghost: {
    name: 'A track filed eleven minutes before it flew',
    cls: 'unknown',
    acts: ['report'],
    why: 'Seen before it flew: call Security, with its first-seen time as proof.'
  },
  // emergency squawks: 7700 mayday, 7600 radio failure, 7500 hijack
  mayday: {
    name: 'Light aircraft in an emergency (squawk 7700)',
    cls: 'emergency',
    acts: ['assist'],
    why: 'Squawk 7700 is a mayday: radio it and talk it down at VANTA-3.'
  },
  nordo: {
    name: 'Airliner whose radio has failed (squawk 7600)',
    cls: 'airliner',
    acts: ['log'],
    why: 'Squawk 7600: its radio is dead, so it flies its flight plan. Log it. Never scramble on a silent airliner.'
  },
  hijack: {
    name: 'Hijacked airliner (squawk 7500)',
    cls: 'airliner',
    acts: ['report'],
    why: 'Squawk 7500 is the hijack code. Do not let on over the radio: call Security, with the squawk as proof.'
  },
  // hostile, but nothing a fighter can shoot
  jam: {
    name: 'Radar jammer on a ship offshore',
    cls: 'jamming',
    acts: ['report'],
    why: 'A bright line along one bearing with a slow ship at its end: a jammer. Call the Coast Guard, with its track as proof.'
  },
  loiter: {
    name: 'Light aircraft photographing the range',
    cls: 'light',
    acts: ['report'],
    why: 'Circling beside R-4808 with a story that does not hold up: call Security, with its track or the radio lie as proof.'
  },
  // a smuggler: in low off the sea, transponder off over the coast, down at a hidden strip
  smuggle: {
    name: 'Smuggler: light aircraft that went dark over the coast',
    cls: 'light',
    acts: ['intercept', 'report'],
    order: 'land',
    why: 'Its transponder went off as it crossed the coast. Send the pair and force it to land, or mark where it went down and call the police with the mark.'
  },
  // a VANTA-3 trainer finished in SABLE, coming home to runway 27
  arr: {
    name: 'VANTA-3 trainer coming home to land',
    cls: 'military',
    acts: ['log'],
    why: 'One of ours, going home: log it, and clear it to land when the runway is free.'
  },
  // an escort order: the pair meets a friendly transport and brings it in
  vip: {
    name: 'REACH 41, a VIP transport under escort orders',
    cls: 'military',
    acts: ['intercept'],
    order: 'shadow',
    why: 'An escort order came with it: scramble the pair and order them to shadow it all the way in.'
  },
  // night events: rare, and each one bends a rule you already know
  swarm: {
    name: 'Drone swarm: five drones flying as one',
    cls: 'drone',
    acts: ['report'],
    why: 'Five drones in a tight group: more than two jets can shoot. Call Security so VANTA-3 takes cover, with its track as proof.'
  },
  divert: {
    name: 'Airliner with an engine fire (squawk 7700)',
    cls: 'emergency',
    acts: ['assist'],
    why: 'An airliner squawking 7700: radio it and bring it into VANTA-3, the nearest long runway. It lands before anyone else.'
  },
  defect: {
    name: 'Foreign fighter, one pilot, asking to defect',
    cls: 'military',
    acts: ['intercept'],
    order: 'land',
    why: 'A foreign jet low off the sea, no transponder, asking for asylum on guard: scramble the pair and lead it down. There is a pilot on board: never shoot.'
  },
  lostf: {
    name: 'VANTA-3 trainer that lost its leader in cloud',
    cls: 'military',
    acts: ['log'],
    radio: true,
    why: 'One of ours, separated from its formation and low on fuel: radio it a heading home, clear it to land, then log it.'
  },
  // story echoes: they only show once you have read the record they match, and nothing needs them
  hangar: {
    name: 'A track out of Hangar 2 with no squawk',
    cls: 'test',
    acts: ['log'],
    echo: 'IMG-004',
    why: 'Out of Hangar 2 with no transponder: IRON VEIL traffic, not yours to chase. Log it.'
  },
  shape: {
    name: 'A slow, flat return nobody can name',
    cls: 'unknown',
    acts: ['log', 'report'],
    echo: 'UA-013',
    why: 'No squawk, no height, no IFF, barely moving, and in no notice: log it, or call Security with its track.'
  }
};
// what the alert pair can be told to do once they are on its wing
const RADAR_ORDERS = [
  ['shadow', 'Shadow it', 'Stay on its wing and follow it. For a friendly you are escorting.'],
  ['land', 'Force it to land', 'Rock the wings and lead it down at VANTA-3. For a pilot breaking the law.'],
  ['shoot', 'Shoot it down', 'Only for something with nobody on board that will not stop.']
];
// hidden strips in the hills a smuggler might use
const RADAR_STRIPS = [
  { x: 70, y: 20 },
  { x: 80, y: 62 },
  { x: 60, y: 88 }
];
// busy periods: one block in three is the evening rush, one is quiet (ms of wall clock each)
const RADAR_RUSH_MS = 480000;
// two aircraft closer than this (scope units) and 1,000 ft are in conflict; under the second they have lost separation
const RADAR_SEP = { warn: 4, lost: 1.5, look: 150 };
const RADAR_CLASSES = [
  ['', 'Identify as…'],
  ['airliner', 'Airliner'],
  ['military', 'Military'],
  ['light', 'Light aircraft'],
  ['balloon', 'Balloon'],
  ['clutter', 'Clutter'],
  ['test', 'Range test'],
  ['drone', 'Drone'],
  ['emergency', 'Emergency'],
  ['jamming', 'Jamming'],
  ['unknown', 'Unknown']
];
const RADAR_ACTS = [
  ['log', 'Log, no action', 'It is what it should be. Note it and leave it.'],
  [
    'intercept',
    'Scramble intercept',
    'Send the alert pair after it: a threat heading for the runway, a smuggler, or an escort order.'
  ],
  ['close', 'Close the range', 'Stop the R-4808 test: something uncleared is about to fly in.'],
  ['report', '📞 Call it in', 'Security, the Coast Guard or the police: for what the fighters cannot fix.']
];
// who you can call, and what each deals with
const RADAR_AGENCIES = [
  ['security', 'Security (Quill)', 'Spies, hijacks, anything that should not be possible.'],
  ['coast', 'Coast Guard', 'Ships and the sea.'],
  ['police', 'Police', 'Crimes on the ground: smuggling, hidden strips.']
];
// what you can send with the call as proof
const RADAR_PROOFS = [
  ['sq', 'Its squawk code'],
  ['radio', 'The radio transcript'],
  ['iff', 'The IFF reply'],
  ['time', 'Its first-seen time'],
  ['path', 'Its track on the scope'],
  ['mark', 'The landing mark']
];
// the right call for each kind that needs one: who, which proof counts, and what you hear back
const RADAR_CALL = {
  ghost: { to: 'security', proof: ['time'], after: 'Logged. Do not discuss this track with anyone. — Quill' },
  hijack: {
    to: 'security',
    proof: ['sq', 'radio'],
    after: 'Fighters from the mainland are shadowing it now. The crew knows we know. Well spotted. — Quill'
  },
  loiter: {
    to: 'security',
    proof: ['path', 'radio'],
    after: 'Police met G-ORBT at Aske. Two long lenses and a notebook of R-4808 test times. — Quill'
  },
  jam: {
    to: 'coast',
    proof: ['path'],
    after: 'Patrol boat alongside a trawler thirty miles west. A jamming set in the fish hold. Crew detained.'
  },
  swarm: {
    to: 'security',
    proof: ['path'],
    after:
      'Shelters manned and the apron lights out. The swarm crossed an empty airfield and fell into the sea with flat batteries. — Quill'
  },
  shape: { to: 'security', proof: ['path', 'time'], after: 'Received. — Quill' },
  smuggle: {
    to: 'police',
    proof: ['mark'],
    after: 'Found the strip where you said. One plane, one pilot, forty kilos of cargo. Thank you, Air Watch.'
  }
};
// IFF: the military "friend or foe" question every transponder is asked
const RADAR_IFF = {
  mil: 'MODE 4 VALID: a friendly military aircraft.',
  vip: 'MODE 4 VALID: a friendly military aircraft.',
  civil: 'Mode 3 only: an ordinary airliner transponder. No military code.',
  nordo: 'Mode 3 only: an ordinary airliner transponder. No military code.',
  hijack: 'Mode 3 only: an ordinary airliner transponder. No military code.',
  stray: 'Mode 3, code 7000: a civil light aircraft.',
  loiter: 'Mode 3, code 7000: a civil light aircraft.',
  mayday: 'Mode 3, code 7700: a civil light aircraft in distress.',
  spoof:
    'Mode 3 answers with an airliner code, but from 600 ft. The same code is answering from the airway too: one of them is a copy.',
  veil: 'No reply. Range test traffic does not answer.',
  divert: 'Mode 3 only: an ordinary airliner transponder. No military code.',
  lostf: 'MODE 4 VALID: a friendly military aircraft.',
  defect: 'No Mode 4. An old foreign military transponder, switched to standby.',
  ghost: 'No reply. There is nothing at that spot to answer.'
};
// the alert pair's photo when they catch it: what to look at. [x, y, what it is, gives it away]
const RADAR_PHOTO = {
  drone: {
    svg: '<g class="ph"><rect x="50" y="24" width="20" height="10" rx="3"/><path d="M50 26L30 14M70 26L90 14M50 32L30 44M70 32L90 44"/><ellipse cx="30" cy="14" rx="9" ry="2"/><ellipse cx="90" cy="14" rx="9" ry="2"/><ellipse cx="30" cy="44" rx="9" ry="2"/><ellipse cx="90" cy="44" rx="9" ry="2"/><circle cx="60" cy="38" r="4"/></g>',
    spots: [
      [30, 14, 'Four rotors', 0],
      [60, 39, 'A camera pod where a cockpit would be', 1],
      [90, 44, 'Plastic arms', 0]
    ]
  },
  spoof: {
    svg: '<g class="ph"><path d="M14 30h86l8-4v8l-8-4"/><path d="M50 30L40 12h10l14 18M50 30L40 48h10l14-18"/><path d="M100 30l8-10M100 30l8 10"/><rect x="44" y="40" width="9" height="5"/><circle cx="16" cy="30" r="2"/></g>',
    spots: [
      [48, 43, 'A grey box bolted under the wing', 1],
      [18, 30, 'No cockpit windows at all', 1],
      [106, 22, 'Tail fins', 0]
    ]
  },
  smuggle: {
    svg: '<g class="ph"><path d="M18 30q4-8 20-8h50l14-10h6l-4 14v8H38q-16 0-20-4z"/><path d="M40 24h40"/><path d="M14 22v16"/><rect x="48" y="36" width="22" height="6" rx="3"/><rect x="88" y="16" width="12" height="8" class="blank"/></g>',
    spots: [
      [59, 40, 'A cargo pod under the belly', 1],
      [94, 20, 'No registration on the tail', 1],
      [14, 30, 'The propeller', 0]
    ]
  },
  defect: {
    svg: '<g class="ph"><path d="M8 30h70l24-14h6l-6 14 6 14h-6L78 30"/><path d="M40 30L60 10h8L56 30M40 30l20 20h8L56 30"/><circle cx="62" cy="16" r="3" class="blank"/><path d="M58 40h8M58 44h8"/><path d="M14 27q6-4 14-1"/></g>',
    spots: [
      [62, 16, 'A foreign roundel on the wing', 1],
      [62, 42, 'Empty weapon rails', 1],
      [20, 26, 'The canopy', 0]
    ]
  },
  vip: {
    svg: '<g class="ph"><path d="M10 32q2-8 16-8h70l12-12h6l-4 14v10H26q-14 0-16-4z"/><path d="M40 30l14 12h10l-6-12"/><path d="M30 27h56" stroke-dasharray="2 3"/><text x="88" y="24">REACH 41</text></g>',
    spots: [
      [100, 22, 'The tail code: REACH 41', 1],
      [56, 40, 'Its engines', 0],
      [58, 27, 'A row of windows', 0]
    ]
  }
};
// escalating signals to make a pilot follow the pair down: [step, button, what it is]
const RADAR_SIGNALS = [
  ['rock', 'Rock the wings', 'The pilot is to follow you.'],
  ['flares', 'Fire flares', 'Bright and hard to ignore.'],
  ['shot', 'Warning shot', 'Tracer across its nose. The last warning.']
];
// how likely a smuggler gives up at each step
const RADAR_OBEY = [0.4, 0.75, 1];
// the radio call builder: instructions and their values
const RADAR_INSTR = [
  ['hdg', 'Turn heading'],
  ['lvl', 'Climb or descend to'],
  ['land', 'Cleared to land runway 27']
];
// runway 27: seconds it stays occupied after a landing
const RADAR_RWY = { busy: 20 };
// the scope's two knobs: [what it is, level names, what it does]
const RADAR_KNOBS = {
  gain: [
    'Gain',
    ['LOW', 'NORMAL', 'HIGH'],
    'How strong an echo must be to show. High sees into storms but fills the scope with speckle; low loses small, low things.'
  ],
  filt: [
    'Clutter filter',
    ['OFF', 'SEA', 'RAIN', 'SLOW'],
    'Hides what barely moves: sea echoes, then rain and balloons, then anything under 100 knots. Too far and slow drones vanish too.'
  ]
};
const RADAR_HDGS = [0, 45, 90, 135, 180, 225, 270, 315];
const RADAR_LVLS = [3000, 5000, 25000, 33000, 35000, 37000, 39000];
// spawn weights; veil only while R-4808 is hot, ghost only from sealed stage 1
const RADAR_MIX = {
  civil: 30,
  mil: 14,
  balloon: 8,
  clutter: 12,
  stray: 11,
  drone: 7,
  spoof: 5,
  veil: 12,
  ghost: 3,
  mayday: 4,
  nordo: 4,
  hijack: 2,
  jam: 3,
  loiter: 3,
  smuggle: 4,
  vip: 3,
  arr: 6,
  swarm: 2,
  divert: 2,
  defect: 2,
  lostf: 2,
  hangar: 1,
  shape: 1,
  conflict: 6 // not a kind: two airliners at the same level, head-on along J-19
};
// only one of each of these on the scope at a time; the last three never in the simulator
const RADAR_NIGHT = ['swarm', 'divert', 'defect', 'lostf', 'hangar', 'shape'];
const RADAR_ONE = ['mayday', 'nordo', 'hijack', 'jam', 'loiter', 'smuggle', 'vip', ...RADAR_NIGHT];
const RADAR_LIVE_ONLY = ['hijack', 'jam', 'loiter', 'smuggle', 'vip', 'conflict', 'arr', ...RADAR_NIGHT];
const RADAR_CIVIL = ['NVA231', 'TRX884', 'MRD417', 'SKL62', 'ALV305', 'NRV119', 'KTA770', 'BRE441'];
const RADAR_MIL = ['VIPER 21', 'VIPER 22', 'HAWK 05', 'TALON 11', 'SABRE 31'];
// Guard frequency: what each kind of track says, and what you can say back: [you, reply, effect].
// effect: turn = a lost pilot turns away (dealt with); lie = it has just contradicted the radar.
// A 4th element is what you can say next. Spoken words for headings: 270 → "two seven zero".
const RADAR_SAY = n =>
  [...String(Math.round(n) % 360).padStart(3, '0')]
    .map(d => 'zero one two three four five six seven eight nine'.split(' ')[d])
    .join(' ');
const RADAR_TALK = {
  civil: c => ({
    open: `${c}, flight level ${c.length % 2 ? 'three seven zero' : 'three five zero'}, on J-19. Go ahead.`,
    opts: [
      ['Roger, continue on the airway.', 'Continuing. Good day.', ''],
      ['Confirm your altitude.', 'Steady at our level. Good day.', ''],
      [
        'Say your destination.',
        `Halden International, ${c}. About forty minutes.`,
        'more',
        [['Roger. Good flight.', 'Thank you, good night.', '']]
      ]
    ]
  }),
  mil: c => ({
    open: `${c}, working SABLE, flight level one five zero block.`,
    opts: [
      ['Roger, remain within SABLE.', 'Wilco.', ''],
      ['Say intentions.', 'Forty minutes more in the area, then home to VANTA-3.', ''],
      [
        'Can you take a look at a contact for me?',
        'Negative, we are on a training card and low on fuel. Ask the alert pair.',
        ''
      ]
    ]
  }),
  mayday: (c, t) => {
    const h = RADAR_SAY(rdBearing(t, RADAR_MAP.base)),
      land = [
        `${c}, VANTA-3 is ${rdNm(t)} miles. Turn heading ${h}, cleared straight in, runway two seven. Fire crews are standing by.`,
        `Heading ${h}, cleared to land. Thank you. Thank you.`,
        'land'
      ];
    return {
      open: `MAYDAY MAYDAY MAYDAY, ${c}, engine failing, losing height, two on board. Request the nearest field!`,
      opts: [
        land,
        [
          `${c}, divert to Aske. There is a strip by the town.`,
          'Aske has no lights! I will not make it that far. Say again, nearest field!',
          'more',
          [land]
        ],
        [
          `${c}, VANTA-3 is a military field. Remain clear.`,
          'Then where do I put it down? I am losing height!',
          'more',
          [land]
        ]
      ]
    };
  },
  hijack: c => ({
    open: `${c}, flight level three five zero… everything is normal. Just a small problem with the transponder.`,
    opts: [
      [
        `${c}, confirm you are squawking seven five zero zero.`,
        'Affirm… negative. Transponder fault. Everything is normal on board.',
        'lie'
      ],
      [`Roger ${c}. Maintain present heading, report any change.`, 'Wilco.', '']
    ]
  }),
  loiter: () => ({
    open: 'Hello, VANTA… just a private flight. Taking some photos of the hills. Lovely evening for it.',
    opts: [
      [
        'You are beside an active range. Turn north and leave the area now.',
        'Just one more circle and I will be gone. Promise.',
        'more',
        [
          [
            'Say your registration and departure field.',
            'Er… G-ORBT. Out of Aske. Nobody else up tonight, is there?',
            'lie'
          ]
        ]
      ],
      ['Say your registration and departure field.', 'Er… G-ORBT. Out of Aske.', 'lie']
    ]
  }),
  stray: () => ({
    open: 'Cessna four-kilo-delta… I am a bit lost. Somewhere over the coast, I think. Can you help?',
    opts: [
      [
        'Turn left heading three three zero, follow the coast north, stay clear of R-4808.',
        'Left three three zero, following the coast. Thank you very much.',
        'turn'
      ],
      ['You are clear, continue present heading.', 'Continuing. Thanks.', ''],
      ['Squawk 7700 and land at VANTA-3.', 'Land at… a military field? I would rather not. Continuing.', '']
    ]
  }),
  arr: c => ({
    open: `${c}, ten miles out for runway two seven, request landing.`,
    opts: [
      [`${c}, cleared to land runway two seven.`, `Cleared to land, ${c}.`, 'clr'],
      [`${c}, hold present position, runway busy.`, `Holding, ${c}.`, 'hold']
    ]
  }),
  vip: c => ({
    open: `${c}, flight level two four zero, inbound VANTA-3 with a passenger. We expect company.`,
    opts: [
      ['Roger, the alert pair will join you shortly.', 'Copied. We will look for them.', ''],
      ['Say your passenger.', 'Negative. Not on this frequency.', '']
    ]
  }),
  divert: (c, t) => {
    const land = [
      `${c}, VANTA-3 is ${rdNm(t)} miles, heading ${RADAR_SAY(rdBearing(t, RADAR_MAP.base))}. Runway two seven, two thousand eight hundred metres, cleared to land. Fire crews standing by.`,
      `Heading for VANTA-3, cleared to land, ${c}. Thank you.`,
      'land'
    ];
    return {
      open: `MAYDAY MAYDAY MAYDAY, ${c}, engine fire, number two shut down, one hundred and sixty on board. Request the nearest long runway.`,
      opts: [
        land,
        [
          `${c}, continue to Halden International.`,
          'Halden is forty minutes! The fire is out but we cannot hold it that long. Say again, nearest runway!',
          'more',
          [land]
        ]
      ]
    };
  },
  defect: () => ({
    open: 'VANTA-3, VANTA-3… I am alone. I am not armed. I want to land. Please, do not shoot.',
    opts: [
      [
        'Say your callsign and intentions.',
        'No callsign. I left without one. I ask for asylum. I will follow your fighters down.',
        ''
      ],
      [
        'Turn back. You are entering restricted airspace.',
        'I cannot go back. Send your fighters. I will rock my wings and follow them.',
        ''
      ]
    ]
  }),
  lostf: (c, t) => {
    const home = [
      `${c}, turn heading ${RADAR_SAY(rdBearing(t, RADAR_MAP.base))}, VANTA-3 is ${rdNm(t)} miles. Call me for runway two seven.`,
      `Heading ${RADAR_SAY(rdBearing(t, RADAR_MAP.base))}, ${c}. Thank you, I have nothing outside but white.`,
      'home'
    ];
    return {
      open: `${c}, lost my lead in cloud, no visual, fuel low. Request vectors home.`,
      opts: [
        home,
        [
          `${c}, return to SABLE and find your leader.`,
          'Negative, I am in cloud with no leader and no fuel to search. Request vectors home!',
          'more',
          [home]
        ]
      ]
    };
  },
  spoof: c => ({
    open: `${c}, flight level three seven zero, on J-19. Good day.`,
    opts: [
      ['Confirm altitude. I show you at six hundred feet.', 'Affirm. Flight level three seven zero.', 'lie'],
      ['Roger, continue.', 'Good day.', '']
    ]
  })
};
const RADAR_NO_REPLY = '(Guard frequency. No reply.)';
// what you hear from things that cannot answer
const RADAR_HEAR = {
  smuggle: '(Guard frequency. No reply. Someone keys the mike once, then nothing.)',
  nordo: '(Only a carrier hiss. Squawk 7600: their radio has failed. They cannot hear you.)',
  jam: '(Guard frequency. Only a rising whine: someone is transmitting noise.)',
  swarm: '(Guard frequency. No reply. Under the hiss, a faint buzz that rises and falls.)'
};
// the alert pair on the radio: what they see when they catch it, and what happens after each order
const RADAR_TALLY = {
  drone: {
    see: 'A small quadcopter, no markings, camera pod under the nose. Nobody on board.',
    shoot: 'Splashed it into the sea, clear of the coast.',
    land: 'It cannot see a wing-rock. It flew on until we splashed it anyway, late.',
    shadow: 'Shadowing. It flew straight over your runway with us watching it.'
  },
  spoof: {
    see: 'A long-range drone with an airliner transponder bolted under the wing.',
    shoot: 'It is down in the water. Somebody built that on purpose.',
    land: 'No pilot to follow us. We splashed it in the end, too late.',
    shadow: 'Shadowing. It took its pictures of the runway and turned for the sea.'
  },
  smuggle: {
    see: 'Single-engine, all lights off, no registration, a cargo pod under the belly. Two on board.',
    land: 'Rocked the wings. It followed us in to runway 27. Police are waiting.',
    shoot: 'Fox two. It went into the hills. Two people were on board that aircraft.',
    shadow: 'We followed it until it dropped into the valley. Lost it, and the cargo.'
  },
  defect: {
    see: 'A foreign fighter, an old type, weapon rails empty. The pilot is waving and pointing down.',
    land: 'He followed us in like he had practised it. Runway 27, canopy open, hands up.',
    shoot: 'Fox two. There was a man in that cockpit asking to land.',
    shadow: 'Shadowing. He waited for us to lead him in, then ran low on fuel and turned back for the sea.'
  },
  vip: {
    see: 'REACH 41, a grey transport, exactly where the order said. Waving at us.',
    shadow: 'On its wing. We will bring it all the way in.',
    land: 'Forced a friendly transport down? It was landing anyway. The general is not amused.',
    shoot: 'You ordered us to fire on a friendly transport. We refused. This goes to Security.'
  }
};
// storms: how often one blows in (scope seconds), and how fast it moves
const RADAR_STORM = { every: 600, chance: 0.35, r: 13, drift: 0.12 };
// The VANTA-3 alert pair: how fast it flies and turns, how long it can stay up (scope seconds), and how close counts
const RADAR_PAIR = { spd: 480, turn: 9, fuel: 300, catch: 2.4, roll: 4, wait: 60 }; // roll: seconds on the runway before they lift; wait: seconds on its wing for your order
// R-4808 is hot for six minutes, cold for six
const RADAR_HOT_MS = 360000;
const RADAR_TIERS = [
  ['1', 'Airspace', 'Air Watch over VANTA-3 and the coast.'],
  ['2', 'K-17 site', 'Doors and locks, cameras, power and generator, Sublevel 4 air, the time service.'],
  [
    '3',
    'Outstations',
    'The VANTA-3 airfield (runway, lights, arrester cables, hangar doors) and the North Relay links.'
  ],
  ['4', 'Site Command', 'The major actions: site-wide lockdown, evacuation, cutting JANUS off the clocks.'],
  ['5', 'Survey Control', 'KESTREL over Contact 118 and SKATE-4 on its tether: dive windows, drift, recovery.']
];

// Consequences, by phone: once each. Kade runs VANTA-3; Quill handles what is a security matter.
callScript.push(
  {
    id: 'c-radar-veil',
    who: 'kade',
    on: 'radar:veil',
    wait: 6,
    lines: [
      ['them', 'Kade, VANTA-3. You just sent the alert pair into R-4808. Into an active range.'],
      [
        'them',
        'I am not read in to what flies in there, and now neither are two fighter pilots. Their reports go to Security.'
      ],
      ['you', 'It had no transponder and it was doing nine hundred knots.'],
      [
        'them',
        'Inside a hot range with a notice on it. That is the one place a thing like that is allowed to be. Leave it alone next time.'
      ]
    ],
    vm: 'Kade, VANTA-3. You scrambled the alert pair into an active range. Call me.'
  },
  {
    id: 'c-radar-scramble',
    who: 'kade',
    on: 'radar:scramble',
    wait: 6,
    lines: [
      [
        'them',
        'Kade. The alert pair just came back. They intercepted something with a flight plan and a working transponder.'
      ],
      [
        'them',
        'Every scramble is a report, fuel and two tired pilots. Check the plans and the squawk before you press that button.'
      ],
      ['you', 'Understood.']
    ],
    vm: 'Kade. Your intercept was on a cleared aircraft. Check the flight plans before you scramble.'
  },
  {
    id: 'c-radar-breach',
    who: 'kade',
    on: 'radar:breach',
    wait: 4,
    lines: [
      ['them', 'Kade. Something just flew over my runway at six hundred feet and nobody stopped it.'],
      [
        'them',
        'It was on your scope for minutes. A drone with no transponder heading straight for an airfield is not a balloon.'
      ],
      ['you', 'I missed it.'],
      ['them', 'The tower has the photos now. So, I expect, does whoever sent it.']
    ],
    vm: 'Kade. A drone overflew VANTA-3 and nobody intercepted it. Call me.'
  },
  {
    id: 'c-radar-exposed',
    who: 'quill',
    on: 'radar:exposed',
    wait: 6,
    lines: [
      ['them', 'Quill. A civilian light aircraft flew through R-4808 while it was hot. The pilot had a camera.'],
      ['them', 'You had it on your scope. You could have called it on guard, or closed the range.'],
      ['you', 'I thought it would turn.'],
      [
        'them',
        'It did not. I am writing up a compromise of a compartment you are not even read in to. Think about that.'
      ]
    ],
    vm: 'Quill. A civilian flew through the active range on your watch. We need to talk.'
  },
  {
    id: 'c-radar-closed',
    who: 'kade',
    on: 'radar:closed',
    wait: 6,
    lines: [
      ['them', 'Kade. You closed R-4808. The test team wants to know why.'],
      [
        'them',
        'Nothing was heading in. A closed range costs them the window. Close it when something is about to cross the line, not before.'
      ]
    ],
    vm: 'Kade. You closed the range with nothing heading in. Please do not.'
  },
  {
    id: 'c-radar-ghost',
    who: 'op478',
    on: 'radar:ghost',
    wait: 10,
    lines: [
      ['them', 'You saw the track before it flew.'],
      ['them', 'The radar clock is set from the archive clock. The archive clock is set from me.'],
      ['them', 'Watch the airway. It will be there in eleven minutes.']
    ],
    vm: 'Eleven minutes. Watch the airway.'
  }
);
storyMessages.push({
  id: 's-radar-issued',
  on: 'radar:issued',
  wait: 4,
  msg: [
    'VANTA-3',
    'Air Watch is yours',
    'AE-021',
    'You passed the check ride. K-17 watches the air over VANTA-3 for us from tonight. Most of what you see is airliners on J-19 and our trainers in SABLE. When R-4808 is hot, whatever is inside it is not your business. Anything heading for my runway is. Check the plans and the notices before you scramble anyone. — O. Kade, Site Chief'
  ]
});

// Guided drills (Drills tab): a cleared scope, one skill, a coach that points at the next thing to press.
// Nothing in a drill counts: no score, no simulator streak, no infractions. setup(d) puts its tracks on d.
// steps: [what to do, done(d), selector to highlight]
const RADAR_DRILLS = [
  {
    id: 'log',
    name: 'Read and log an airliner',
    skill: 'The everyday call: most of a watch is this.',
    setup: d => (d.t = Object.assign(rdSpawn('civil'), { x: 30, y: 26.2 })),
    steps: [
      [
        'Tap the yellow track on the J-19 airway, or its strip on the right.',
        d => rdSel === d.t.id,
        d => `[data-rtk="${d.t.id}"]`
      ],
      [
        'Read WHAT THE RADAR TELLS YOU: a flight plan, an airliner squawk, on the airway. Pick Airliner under Identify, then press Log, no action.',
        d => d.t.res?.ok,
        () => '[data-rcls]'
      ]
    ]
  },
  {
    id: 'radio',
    name: 'Talk a lost pilot round',
    skill: 'The guard frequency: a lost pilot needs a heading, not a fighter.',
    setup: d => (d.t = Object.assign(rdSpawn('stray'), { x: 82, y: 86 })),
    steps: [
      [
        'Tap the track in the south-east: squawk 7000, no flight plan.',
        d => rdSel === d.t.id,
        d => `[data-rtk="${d.t.id}"]`
      ],
      ['Press 📻 Radio it.', d => !!d.t.talk, () => '[data-rradio]'],
      ['Pick the reply that turns it away from the range.', d => d.t.radioed, () => '.rd-say-opts button'],
      ['Now pick Light aircraft under Identify and press Log, no action.', d => d.t.res?.ok, () => '[data-rcls]']
    ]
  },
  {
    id: 'scramble',
    name: 'Scramble and stop a drone',
    skill: 'The alert pair: launch, catch, read the photo, give the order.',
    setup: d => (d.t = Object.assign(rdSpawn('drone'), { x: 50, y: 22, hdg: 180 })),
    steps: [
      ['Tap the low, slow track coming in from the north.', d => rdSel === d.t.id, d => `[data-rtk="${d.t.id}"]`],
      ['Pick Drone under Identify, then press Scramble intercept.', d => d.t.chase, () => '[data-ract="intercept"]'],
      [
        'ALERT 1 is rolling. Tap the scope ahead of the drone to point the jets at it, or just watch them close in.',
        d => rdPair()?.hold === d.t.id,
        () => '.rd-scope'
      ],
      ['The photo is in. Tap what gives it away: nobody can fly that.', d => rdPair()?.vid, () => '.rd-photo'],
      [
        'Nobody on board and heading for the runway: order Shoot it down.',
        d => d.t.res?.ok,
        () => '[data-rord="shoot"]'
      ]
    ]
  },
  {
    id: 'call',
    name: 'Call it in, with proof',
    skill: 'What fighters cannot fix: the right people, and something they can act on.',
    setup: d => (d.t = rdSpawn('jam')),
    steps: [
      [
        'Tap the slow ship off the coast, at the end of the bright line.',
        d => rdSel === d.t.id,
        d => `[data-rtk="${d.t.id}"]`
      ],
      [
        'Pick Jamming under Identify, then press 📞 Call it in.',
        d => rdCallIn?.id === d.t.id,
        () => '[data-ract="report"]'
      ],
      ['A ship at sea: pick Coast Guard.', d => rdCallIn?.to === 'coast', () => '[data-rag="coast"]'],
      ['Tick Its track on the scope as proof, then press Make the call.', d => d.t.res?.ok, () => '[data-rpf="path"]']
    ]
  },
  {
    id: 'sep',
    name: 'Keep two airliners apart',
    skill: 'Separation: same height, closing head-on. One climbs.',
    setup: d => {
      d.t = rdSpawn('conflict');
      d.b = rdLive().find(x => x !== d.t && x.kind === 'civil' && x.alt === d.t.alt);
      const [[ax, ay], [bx, by]] = RADAR_MAP.airway,
        at = x => ay + ((by - ay) * (x - ax)) / (bx - ax);
      Object.assign(d.t, { x: 12, y: at(12), hdg: rdBearing({ x: ax, y: ay }, { x: bx, y: by }) });
      Object.assign(d.b, { x: 88, y: at(88), hdg: (d.t.hdg + 180) % 360 });
    },
    steps: [
      [
        'Two airliners at one height are closing on J-19: the red CONFLICT ring. Tap one of them.',
        d => [d.t.id, d.b.id].includes(rdSel) && rdCfNow.length > 0,
        d => `[data-rtk="${d.t.id}"]`
      ],
      ['Press 📻 Radio it.', d => !!(d.t.talk || d.b.talk), () => '[data-rradio]'],
      [
        'Pick the first reply: climb immediately, traffic head-on.',
        d => !!(d.t.climb || d.b.climb),
        () => '.rd-say-opts button'
      ]
    ]
  },
  {
    id: 'rwy',
    name: 'Land a trainer on runway 27',
    skill: 'The runway: one at a time, and only with a clearance.',
    setup: d => {
      rdRwy = 0;
      d.t = Object.assign(rdSpawn('arr'), { x: 40, y: 58 });
    },
    steps: [
      [
        'A trainer is coming home. Find it in the RUNWAY 27 box under the scope and press Clear to land.',
        d => d.t.clr,
        d => `[data-rclr="${d.t.id}"]`
      ],
      ['Cleared. Watch it in: it is done when it touches down.', d => d.t.gone, () => '.rd-rwy']
    ]
  }
];
