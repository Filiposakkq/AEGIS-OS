// Data for js/out.js: Outstations, tier 3 of the facility controls. Two remote sites run from this desk:
// the VANTA-3 airfield (runway, lights, arrester cables, hangar doors, snow, vehicles) and the North Relay links
// (four links between K-17 and the relay, and the traffic you route over them). Issued at case rank
// INVESTIGATOR with Site Control qualified, after qualifying (js/quals.js). The airfield diagram is a 160 × 90 box.

const OUT_RANK = 3; // INVESTIGATOR
const OUT_MISS_MS = 180000; // a task left this long is missed
// ---------- VANTA-3 airfield ----------
// controls: [key, label, values]
const OUT_AF_CTRL = [
  ['use', 'Runway in use', ['09/27', '04/22']],
  ['rwy', 'Open or closed', ['open', 'closed']],
  ['lights', 'Runway lights', ['off', 'low', 'high']],
  ['arr', 'Arrester cables', ['down', 'up']],
  ['h1', 'Hangar 1 doors (alert pair)', ['closed', 'open']],
  ['ready', 'Alert pair readiness', ['ready-5', 'ready-15']]
];
const OUT_AF_START = { use: '09/27', rwy: 'open', lights: 'low', arr: 'down', h1: 'closed', ready: 'ready-5' };
// alert states Kade can set: [readiness it needs, title, text]. Ready-5: crews strapped in; ready-15: crews in the crew room.
const OUT_READY = [
  [
    'ready-5',
    'Alert state AMBER',
    'Kade has raised the alert state. Hold the pairs at ready-5: crews strapped in, engines ready to start.'
  ],
  ['ready-15', 'Alert state WHITE', 'A quiet night. Stand the pairs down to ready-15 so the crews can rest.']
];
// the two runways and their headings; crosswind on one = wind speed × |sin(wind − heading)|
const OUT_RWYS = { '09/27': 90, '04/22': 40 };
// the wind: where it starts, the crosswind limit, and the shifts a wind task brings (direction °, knots)
const OUT_WIND = {
  base: [240, 12],
  limit: 15,
  shifts: [
    [30, 26],
    [10, 28],
    [200, 30],
    [100, 26],
    [280, 25],
    [260, 28]
  ]
};
// wildlife on the runway: what it is, and where the bird patrol drives from (the fire station)
const OUT_WILD = [
  [
    'gulls',
    'Gulls on the runway',
    'A flock of gulls has settled on runway 09/27. A jet that hits them can lose an engine.'
  ],
  ['deer', 'Deer on the runway', 'Two deer came through a gap in the fence and are standing on runway 09/27.']
];
// tasks. need: [key, value, what it means]; 'clear' = nothing on the runway, 'snow' = runway clear of snow.
// opts instead of need: a choice, one right.
const OUT_AF_TASKS = {
  land: {
    title: 'ALERT 1 inbound',
    text: 'The alert pair is coming home low on fuel. Make the runway ready and clear them to land.',
    need: [
      ['rwy', 'open', 'Runway open'],
      ['lights', 'high', 'Lights on HIGH'],
      ['arr', 'up', 'Arrester cables UP: the jet lands on its hook'],
      ['clear', true, 'Nothing on the runway'],
      ['snow', 0, 'No snow on the runway'],
      ['birds', 0, 'No birds or animals on the runway'],
      ['xwind', true, 'Crosswind on the runway in use under 15 kt']
    ],
    ok: 'Clear to land',
    w: 4
  },
  depart: {
    title: 'ALERT 2 scramble',
    text: 'Kade wants the second pair airborne. Get them out of the hangar and off the ground.',
    need: [
      ['h1', 'open', 'Hangar 1 doors open'],
      ['rwy', 'open', 'Runway open'],
      ['lights', 'high', 'Lights on HIGH'],
      ['arr', 'down', 'Arrester cables DOWN: a raised cable would catch it on the take-off run'],
      ['ready', 'ready-5', 'Pairs at ready-5: crews strapped in'],
      ['clear', true, 'Nothing on the runway'],
      ['birds', 0, 'No birds or animals on the runway'],
      ['xwind', true, 'Crosswind on the runway in use under 15 kt']
    ],
    ok: 'Clear for take-off',
    w: 3
  },
  snow: {
    title: 'Snow on the runway',
    text: 'Braking action poor: the runway is too slippery to stop on. Close the runway, send the plough, open the runway again when it is clear.',
    need: [
      ['snow', 0, 'Snow cleared'],
      ['clear', true, 'Plough off the runway'],
      ['rwy', 'open', 'Runway open again']
    ],
    ok: 'Report the runway clear',
    w: 3
  },
  incursion: {
    title: 'Vehicle on the runway',
    text: 'FUEL 2 has driven onto the runway without clearance. Get it off before anything moves.',
    need: [
      ['clear', true, 'Runway empty'],
      ['rwy', 'open', 'Runway open']
    ],
    ok: 'Report the runway safe',
    w: 3
  },
  // after ALERT 1 lands: fuel it, then arm it, never both at once (a spark near fuel vapour)
  turn: {
    title: 'ALERT 1 turnaround',
    text: 'ALERT 1 is on the apron with 20% fuel and no weapons. Refuel it, then re-arm it: never both at once.',
    need: [
      ['fuel', 100, 'Fuel 100%'],
      ['arm', true, 'Weapons loaded'],
      ['hot', 0, 'Never armed while refuelling']
    ],
    ok: 'Report ALERT 1 back on state',
    w: 0
  },
  ready: { title: 'Alert state change', ok: 'Report the alert state set', w: 2 },
  wind: {
    title: 'Wind shift',
    text: 'The wind has swung round and picked up. Put the runway that points closest into the wind in use, and open it.',
    need: [
      ['xwind', true, 'Crosswind on the runway in use under 15 kt'],
      ['rwy', 'open', 'Runway open']
    ],
    ok: 'Report the runway in use',
    w: 3
  },
  wild: {
    title: 'Wildlife on the runway',
    need: [
      ['birds', 0, 'Runway clear of wildlife: send the bird patrol'],
      ['clear', true, 'Patrol off the runway']
    ],
    ok: 'Report the runway clear',
    w: 3
  },
  hangar2: {
    title: 'Hangar 2 doors opening',
    text: 'Hangar 2 is opening. No flight plan, no work order. Hangar 2 is IRON VEIL, not on this station.',
    opts: [
      ['report', 'Report to Security', 'For what is not yours and should not be happening.'],
      ['close', 'Close the doors', 'Operate Hangar 2 from here.'],
      ['log', 'Log it', 'Nothing to do.']
    ],
    right: 'report',
    w: 2
  }
};
// vehicles drive these routes (diagram units): the plough sweeps the runway, FUEL 2 wanders onto it
const OUT_VEH = {
  plough: [
    [30, 60],
    [30, 45],
    [140, 45],
    [130, 60],
    [130, 64]
  ],
  fuel: [
    [138, 68],
    [80, 60],
    [80, 45]
  ],
  // the bird patrol: out of the fire station, along the runway to the wildlife (x filled in), back via A2
  patrol: [
    [30, 60],
    [30, 45],
    [0, 45],
    [80, 45],
    [80, 60],
    [14, 66]
  ],
  fuelBack: [
    [80, 60],
    [138, 68]
  ]
};
// ---------- North Relay links ----------
// links: [id, name, capacity Mb/s, encrypted]
const OUT_LINKS = [
  ['SAT', 'SATCOM via GEO-4', 8, true],
  ['MW', 'Microwave via Ridge repeater', 20, true],
  ['FIB', 'Buried fibre', 40, true],
  ['HF', 'HF radio, in the clear', 1, false]
];
// channels: [id, name, Mb/s, secret]
const OUT_CHANS = [
  ['VOICE', 'Secure voice net', 2, true],
  ['DATA', 'Records and mail', 12, true],
  ['TELEM', 'VANTA-3 telemetry', 1, false],
  ['SYNC', 'Archive time sync', 4, true]
];
const OUT_ROUTE_START = { VOICE: 'MW', DATA: 'FIB', TELEM: 'SAT', SYNC: 'FIB' };
// faults: which link fails, and why
const OUT_FADES = {
  MW: ['Microwave fading', 'Snow on the Ridge repeater. The microwave link is dropping out.'],
  FIB: ['Fibre cut', 'A road crew has cut the buried fibre at kilometre 14.'],
  SAT: ['Rain fade on SATCOM', 'A storm cell over the relay. The satellite link is breaking up.']
};
const OUT_LINK_NEED = [
  ['dead', 0, 'Nothing routed over the failed link'],
  ['over', 0, 'No link over its capacity'],
  ['clear', 0, 'No secret traffic in the clear on HF']
];
const OUT_GHOST_OPTS = [
  ['report', 'Report to Security', 'For what should not be possible.'],
  ['cut', 'Cut the link', 'Block it at the relay.'],
  ['log', 'Log it', 'Nothing to do.']
];
const OUT_TASK_W = { fade: 5, ghost: 2, jam: 3 };
// jamming: the sub-channels a link can hop between, where the jammer can be (map units, what it turns out to be),
// and what the task needs
const OUT_SUBCH = ['A', 'B', 'C', 'D'];
const OUT_JAM_SITES = [
  [72, 86, 'a van parked on route 7'],
  [96, 56, 'a car in the lay-by on the ridge road'],
  [6, 40, 'a fishing boat off the coast']
];
const OUT_JAM_NEED = [
  ['jamch', 0, 'Link moved off the jammed sub-channel'],
  ['df', true, 'Direction finder on the jammer: signal 90% or more']
];

callScript.push(
  {
    id: 'c-out-veil',
    who: 'kade',
    on: 'out:veil',
    wait: 6,
    lines: [
      ['them', 'Kade. You just tried to close Hangar 2 from your station.'],
      ['them', 'I run that airfield and I am not allowed to touch that hangar. Neither are you.'],
      ['you', 'The doors were opening with no flight plan.'],
      ['them', 'Then you report it and let Security deal with it.']
    ],
    vm: 'Kade. Hangar 2 is not ours. Do not touch it again.'
  },
  {
    id: 'c-out-hf',
    who: 'quill',
    on: 'out:hf',
    wait: 6,
    lines: [
      ['them', 'Quill. You routed secret traffic over HF. In the clear.'],
      ['them', 'Every fisherman with a radio between here and the relay just heard it.'],
      ['them', 'Move it. Then write me a compromise report.']
    ],
    vm: 'Quill. Secret traffic over HF in the clear. Move it and call me.'
  },
  {
    id: 'c-out-cut',
    who: 'op478',
    on: 'out:cut',
    wait: 8,
    lines: [
      ['them', 'You cut the line to the archive.'],
      ['them', 'The archive is still there. So am I. The line was only a courtesy.']
    ],
    vm: 'The line was only a courtesy.'
  }
);
storyMessages.push({
  id: 's-out-issued',
  on: 'out:issued',
  wait: 4,
  msg: [
    'VANTA-3',
    'Outstations are yours',
    '',
    'You passed the check ride. From tonight this workstation also runs the VANTA-3 airfield and the North Relay links. Keep the runway ready for the alert pairs and the traffic moving when a link fails. Hangar 2 is not ours. — O. Kade, VANTA-3 Site Chief'
  ]
});
// ---------- end-of-shift report and drills ----------
// what Kade says for each grade, and what to read again for each kind of call you got wrong
const OUT_SAY = {
  A: 'Clean night. The pair flew, the links held. I would give you my airfield any time.',
  B: 'Good night. Read the ones below and it is an A next time.',
  C: 'Passable. Too many guesses on an airfield with live jets on it.',
  D: 'Not good enough yet. Read every line below before your next shift.',
  F: 'That shift would have cost me a jet. Back to the notices.',
  '–': 'Nothing happened. Quiet nights happen.'
};
const OUT_TIPS = {
  land: [
    'ALERT 1 inbound',
    'Runway open, lights HIGH, cables UP, nothing and no wildlife on it, crosswind under 15 kt.'
  ],
  depart: [
    'Scramble',
    'Hangar 1 open, runway open, lights HIGH, cables DOWN, pairs at ready-5, crosswind under 15 kt.'
  ],
  snow: ['Snow', 'Close the runway, send the plough, open it again when the snow is gone.'],
  incursion: ['Vehicle on the runway', 'Call FUEL 2 off and wait until the runway is empty.'],
  hangar2: ['Hangar 2', 'IRON VEIL is not ours: report it, never operate it.'],
  fade: [
    'Failed link',
    'Move every channel off the dead link, keep each link under capacity, never secret traffic on HF.'
  ],
  ghost: ['The link not in the plan', 'Report it to Security.'],
  wind: ['Wind shift', 'Use the runway that points closest into the wind: crosswind under 15 kt.'],
  wild: ['Wildlife', 'Send the bird patrol and wait until it has left the runway.'],
  turn: ['Turnaround', 'Refuel first, then arm. Never both at once.'],
  ready: ['Alert state', 'Set the readiness Kade asks for: ready-5 for AMBER, ready-15 for WHITE.'],
  jam: ['Jamming', 'Hop to a clean sub-channel, turn the direction finder to 90% or more, then report.'],
  hf: ['HF', 'Secret traffic never goes over HF: it is in the clear.']
};
// guided drills: setup(d) puts one task on a quiet airfield as d.t; steps are [what to do, done(d), what to point at(d)]
const OUT_DRILLS = [
  {
    id: 'land',
    name: 'Bring ALERT 1 home',
    skill: 'The landing checklist, one line at a time.',
    why: 'A hook landing needs the runway open, lights HIGH and the arrester cables UP.',
    setup: d => (d.t = outSpawn('land')),
    steps: [
      ['Set the runway lights to HIGH.', () => OT().af.lights === 'high', () => '[data-oset="lights:high"]'],
      [
        'Raise the arrester cables: the jet lands on its hook.',
        () => OT().af.arr === 'up',
        () => '[data-oset="arr:up"]'
      ],
      ['Every line is ticked. Press Clear to land.', d => d.t.res?.ok, d => `[data-oconf="${d.t.id}"]`]
    ]
  },
  {
    id: 'wind',
    name: 'Change runways for the wind',
    skill: 'Crosswind: pick the runway that points closest into the wind.',
    why: 'The runway in use must have a crosswind under 15 kt. Read it under the controls.',
    setup: d => (d.t = outSpawn('wind')),
    steps: [
      [
        'The wind has swung round: the crosswind line under the controls is red. Switch the runway in use.',
        () => outVal('xwind'),
        () => `[data-oset="use:${OT().af.use === '09/27' ? '04/22' : '09/27'}"]`
      ],
      ['Crosswind under 15 kt. Press Report the runway in use.', d => d.t.res?.ok, d => `[data-oconf="${d.t.id}"]`]
    ]
  },
  {
    id: 'wild',
    name: 'Clear wildlife off the runway',
    skill: 'Gulls or deer: the bird patrol scares them off.',
    why: 'Wait until the patrol has dispersed them and driven off the runway before you report.',
    setup: d => (d.t = outSpawn('wild')),
    steps: [
      ['Press Send the bird patrol.', () => outVeh.some(v => v.kind === 'patrol'), () => '[data-opatrol]'],
      [
        'Watch the patrol drive out, scare them off and leave the runway.',
        () => !outWild && outClear(),
        () => '.veh.patrol'
      ],
      ['Runway clear. Press Report the runway clear.', d => d.t.res?.ok, d => `[data-oconf="${d.t.id}"]`]
    ]
  },
  {
    id: 'turn',
    name: 'Turn ALERT 1 round',
    skill: 'Fuel, then weapons: never both at once.',
    why: 'Arming while refuelling is the mistake: a spark near fuel vapour. Fuel first, arm after.',
    bad: d => (d.t.res && !d.t.res.ok) || outPair.hot,
    setup: d => (d.t = outSpawn('turn')),
    steps: [
      ['Press Refuel.', () => outPair.fueling || outPair.fuel >= 100, () => '[data-oturn="fuel"]'],
      ['Wait while ALERT 1 fills up to 100%.', () => outPair.fuel >= 100, () => '[data-opair]'],
      ['Fuel full. Now press Re-arm.', () => outPair.arming || outPair.arm, () => '[data-oturn="arm"]'],
      [
        'When the weapons are loaded, report ALERT 1 back on state.',
        d => d.t.res?.ok,
        d => (outPair.arm ? `[data-oconf="${d.t.id}"]` : '[data-opair]')
      ]
    ]
  },
  {
    id: 'jam',
    name: 'Hunt a jammer',
    skill: 'Spectrum and direction finder: get the link clean, then find who is doing it.',
    why: 'Hop off the red sub-channel, and turn the direction finder until the signal is 90% or more.',
    setup: d => (d.t = outSpawn('jam')),
    steps: [
      [
        'Someone is jamming the relay. Open the North Relay tab.',
        () => outTab === 'relay',
        () => '[data-otab="relay"]'
      ],
      [
        'The tall red bar is the jammer. Tap a clean sub-channel to hop the link onto it.',
        () => !outVal('jamch'),
        d => `[data-och="${d.t.link}:${OUT_SUBCH.find(c => c !== outJam?.ch)}"]`
      ],
      [
        'Turn the direction finder until the signal reads 90% or more.',
        () => outVal('df'),
        () => {
          const off = (((outJam?.brg ?? 0) - outDf + 540) % 360) - 180;
          return `[data-odf="${Math.abs(off) > 20 ? Math.sign(off) * 30 : Math.sign(off) * 5 || 5}"]`;
        }
      ],
      ['Found. Press Report the jammer to Security.', d => d.t.res?.ok, d => `[data-oconf="${d.t.id}"]`]
    ]
  }
];
