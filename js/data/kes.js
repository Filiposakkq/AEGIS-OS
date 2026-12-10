// Data for js/kes.js: Survey Control, tier 5 of the facility controls. The survey ship KESTREL holds station over
// Contact 118 (the 1984 NIGHTGLASS station, module C open to the sea) and flies the ROV SKATE-4 on a fibre tether.
// Situations arrive; you choose one action. A dive window is judged from the sea-state forecast on the Weather tab.
// Issued after Site Command, at case rank INVESTIGATOR, with a KESTREL read-in (js/data/security.js).

const KES_RANK = 3; // INVESTIGATOR; Site Command and the KESTREL read-in come first
const KES_MISS_MS = 180000;
const KES_DEPTH = 340; // metres to the station, deep shelf (EQ-302 says "classified"; the dive station shows it)
const KES_SEA_MAX = 3; // the highest sea state SKATE-4 is launched or flown in
const KES_DIVE_H = 3; // a dive with launch and recovery takes three hours of the forecast
// actions: [key, button, what it does]
const KES_ACTS = [
  ['launch', 'Launch SKATE-4', 'Over the stern on the A-frame, down the tether to the station.'],
  ['recover', 'Recover SKATE-4', 'Bring the ROV up and onto the deck.'],
  ['repos', 'Reposition KESTREL', 'Dynamic positioning moves the ship back over Contact 118.'],
  ['hold', 'Hold: no change', 'Keep doing what you are doing.'],
  ['plan', 'Plan a later launch', 'Launch when the window in the forecast opens.'], // the dive plan only
  ['report', 'Report to the Review', 'For what is not the ship’s to decide.'],
  ['inside', 'Fly inside', 'Let the pilot take SKATE-4 in through the hatch.'] // only offered at the final dive (js/acts.js)
];
// situations: title, text, right action, why, weight, rov: 'deck' / 'down' (only then), stage: from this sealed stage.
// 'window' has no fixed answer: launch if the forecast holds at KES_SEA_MAX or below for KES_DIVE_H hours, else hold.
const KES_SIT = {
  // only from a linked incident (js/incident.js): w 0 never spawns on its own
  blind: {
    title: 'Data link lost',
    text: 'The North Relay is jammed. KESTREL’s data link to the facility is gone: nobody ashore sees SKATE-4’s video or its tether load.',
    right: 'recover',
    why: 'Nobody flies blind on a tether. Bring SKATE-4 up until the link is back.',
    w: 0,
    rov: 'down'
  },
  blindDeck: {
    title: 'Data link lost',
    text: 'The North Relay is jammed. KESTREL’s data link to the facility is gone. SKATE-4 is on deck and the pilot wants to launch anyway.',
    right: 'hold',
    why: 'Nobody launches blind. Keep SKATE-4 on deck until the link is back.',
    w: 0,
    rov: 'deck'
  },
  window: {
    title: 'Dive window requested',
    text: `Sato asks for a dive plan. A dive with launch and recovery takes ${KES_DIVE_H} hours: pick a start hour whose ${KES_DIVE_H} hours all stay at sea state ${KES_SEA_MAX} or below (no window in the forecast: hold), and a tether length.`,
    w: 4,
    rov: 'deck'
  },
  drift: {
    title: 'Drifting off station',
    text: 'Thruster 2 tripped. KESTREL is 30 m off station over Contact 118 and drifting. SKATE-4 is on deck.',
    right: 'repos',
    why: 'With the ROV on deck, put the ship back on station.',
    w: 2,
    rov: 'deck'
  },
  swell: {
    title: 'Sea state rising',
    text: 'The swell has built to sea state 5 with SKATE-4 at the station. The A-frame crew want an answer.',
    right: 'recover',
    why: 'Above sea state 3 the launch and recovery gets dangerous. Bring SKATE-4 up while you still can.',
    w: 3,
    rov: 'down'
  },
  tether: {
    title: 'Tether wear',
    text: 'The deck crew report flattened armour on the tether where it runs over the pulley on the A-frame.',
    right: 'recover',
    why: 'A worn tether can part under load. Recover the ROV and change the tether.',
    w: 2,
    rov: 'down'
  },
  dragged: {
    title: 'Drifting with the tether out',
    text: 'Thruster 2 tripped with SKATE-4 beside module C. The ship is drifting and the tether is pulling the ROV across the hull.',
    right: 'recover',
    why: 'A drifting ship drags its ROV across the wreck. Recover first, then reposition.',
    w: 2,
    rov: 'down'
  },
  light: {
    title: 'A light in module C',
    text: 'The low-light camera shows a light inside the open hatch of module C. The pilot wants to fly SKATE-4 inside for a closer look.',
    right: 'hold',
    why: 'Nobody flies a tethered ROV into a flooded hull: the tether snags and the ROV stays there. Hold outside.',
    w: 2,
    rov: 'down',
    stage: 1
  },
  ping: {
    title: 'The buoy packet',
    text: 'The surface buoy’s acoustic modem has sent its packet to the seabed again, on the 660-second beat. The crew think it is a depth-sensor poll and ask to switch it off.',
    right: 'report',
    why: 'That buoy carries channel 03 onto the black network. Switching it off is not the ship’s decision: report it.',
    w: 2
  },
  cable: {
    title: 'The old data cable',
    text: 'Sato: the 2014 splice still runs the station’s old data cable into the buoy. She asks whether to cut it while the ship is here.',
    right: 'report',
    why: 'Cutting channel 03 off the black network is for the Independent Review to decide, not the dive station.',
    w: 1,
    stage: 2
  },
  // flown by hand on the Dive tab panel (js/kes.js kesFly), no one-button answer
  survey: {
    title: 'Survey run',
    text: 'Sato wants a picture. Fly SKATE-4 to the marked spot and take it. Stay a few metres off the seabed (the silt blinds the camera) and out of module C.',
    w: 3,
    rov: 'down',
    fly: true
  },
  snag: {
    title: 'Tether snagged',
    text: 'The tether has caught round the railing post on module B. Tension is rising at the winch. Free it before it parts.',
    w: 2,
    rov: 'down',
    fly: true
  },
  sonar: {
    title: 'Sonar search',
    text: 'A survey frame went over the side in the night: square, 2 m tall. Sweep the search lanes with the side-scan sonar, then mark it.',
    w: 2,
    rov: 'deck',
    fly: true
  },
  hydro: {
    title: 'Hydrophone check',
    text: 'The routine 12-hourly check of the hull hydrophones is complete. All six channels are recording.',
    right: 'hold',
    why: 'Routine and in order. Nothing to change.',
    w: 2
  }
};
// ---------- flying SKATE-4 by hand: a close side view of the station, 100 × 50 ----------
// modules [name, x, y, w, h]; the open hatch is on module C's roof at x = hatch; the tether comes down at x = ship
const KES_FLY = {
  step: 4,
  start: [50, 8],
  bed: 46,
  reach: 44, // how far the tether lets SKATE-4 go either side of the ship
  ship: 50,
  hatch: 58,
  mods: [
    ['A', 20, 36, 14, 10],
    ['B', 36, 32, 14, 14],
    ['C', 52, 28, 14, 18],
    ['D', 68, 34, 14, 12]
  ]
};
// where Sato wants a picture: [what, x, y] (on the step grid from the start)
const KES_TARGETS = [
  ['the nameplate on module A', 18, 40],
  ['the crack in module D’s hull', 86, 36],
  ['the borehole head (channel 03)', 94, 40],
  ['the railing on module B', 42, 28]
];
// ---------- the dive plan ----------
const KES_HOUR_MS = 20000; // a forecast hour on the station clock, for a planned launch
// tether lengths to choose from, and the right one: the depth plus 10–20 % slack
const KES_TETHER = {
  opts: [360, 400, 600],
  right: 400,
  why: {
    360: 'too short: with almost no slack, every heave of the ship pulls on SKATE-4',
    600: 'too long: the slack loops on the seabed and snags'
  }
};
// ---------- the sonar search: four lanes west to east, three passes; the current ran east, so lane 1 is empty ----------
// contacts: [what, height in m, straight-edged (man-made)]; the shadow is 4 units a metre
const KES_SONAR = {
  lanes: 4,
  passes: 3,
  kinds: {
    frame: ['the survey frame', 2, true],
    drum: ['an oil drum', 1, true],
    rock: ['a boulder', 2, false]
  }
};
// ---------- the end-of-shift report and the guided drills ----------
const KES_SAY = {
  A: 'A clean dive night. The sea did not get a vote. Fly with me any time.',
  B: 'A good night. Read the lines below and it is an A next time.',
  C: 'Passable. The sea does not grade on a curve.',
  D: 'Not good enough yet. Read every line below before your next shift.',
  F: 'That shift would have cost me SKATE-4. Back to the forecast.',
  '–': 'Nothing happened. Quiet nights happen.'
};
const KES_TIPS = {
  window: ['Dive plan', 'Any start whose three hours stay at sea state 3 or below; none: hold. A 400 m tether.'],
  drift: ['Drift', 'With the ROV on deck, reposition the ship.'],
  swell: ['Rising sea', 'Recover SKATE-4 while you still can.'],
  tether: ['Tether wear', 'Recover and change the tether.'],
  dragged: ['Drifting with the tether out', 'Recover first, then reposition.'],
  light: ['The light in module C', 'Hold outside. Nothing goes in.'],
  ping: ['The buoy packet', 'Not the ship’s to switch off: report it.'],
  cable: ['The old cable', 'For the Review: report it.'],
  hydro: ['Hydrophone check', 'Routine: hold.'],
  survey: ['Survey run', 'Fly to the ring, a few metres off the seabed, never in through the hatch.'],
  snag: ['Snagged tether', 'Pay out slack, then fly back round the side it went down. Never haul.'],
  sonar: ['Sonar search', 'Skip lane 1; the frame casts a long, straight-edged shadow.']
};
const KES_DRILLS = [
  {
    id: 'plan',
    name: 'Plan a dive',
    skill: 'Read the forecast for a window, and the tether length.',
    why: 'Start where three hours in a row stay at sea state 3 or below, with the 400 m tether.',
    setup: d => {
      kesTrainRov = 'deck';
      d.t = kesSpawn('window');
      d.t.fc = [4, 5, 3, 2, 3, 5, 6, 6];
    },
    steps: [
      [
        '340 m down: take the depth plus 10–20 % slack. Pick the 400 m tether.',
        d => d.t.teth === 400,
        d => `[data-kteth="${d.t.id}:400"]`
      ],
      [
        '+0h and +1h are too rough; +2h to +4h stay at 3 or below. Launch at +2h.',
        d => d.t.res?.ok,
        d => `[data-kplan="${d.t.id}:2"]`
      ]
    ]
  },
  {
    id: 'fly',
    name: 'Fly a survey run',
    skill: 'The arrow pad, the ring and the picture.',
    why: 'Go round the modules, keep off the seabed and away from the hatch of module C.',
    setup: d => {
      kesTrainRov = 'down';
      d.t = kesSpawn('survey');
      d.t.tgt = KES_TARGETS[3];
    },
    steps: [
      [
        'Fly left until SKATE-4 is above the ring.',
        d => d.t.pos[0] === d.t.tgt[1],
        d => `[data-kfly="${d.t.id}:${d.t.pos[0] > d.t.tgt[1] ? 'left' : 'right'}"]`
      ],
      [
        'Now down to the ring, on the railing of module B.',
        d => d.t.pos[1] === d.t.tgt[2],
        d => `[data-kfly="${d.t.id}:${d.t.pos[1] < d.t.tgt[2] ? 'down' : 'up'}"]`
      ],
      ['On the ring. Take the picture.', d => d.t.res?.ok, d => `[data-kshot="${d.t.id}"]`]
    ]
  },
  {
    id: 'snag',
    name: 'Free a snagged tether',
    skill: 'Slack first, then back the way it went.',
    why: 'Never haul on a snag. Pay out slack, then fly back round the side the tether went down.',
    setup: d => {
      kesTrainRov = 'down';
      d.t = kesSpawn('snag');
      d.t.side = 'left';
    },
    steps: [
      [
        'The tether is caught and tension is climbing. Pay out slack first.',
        d => d.t.slack,
        d => `[data-ksnag="${d.t.id}:slack"]`
      ],
      [
        'It went down the left of the post: fly back round the left.',
        d => d.t.res?.ok,
        d => `[data-ksnag="${d.t.id}:left"]`
      ]
    ]
  },
  {
    id: 'sonar',
    name: 'Find the frame on sonar',
    skill: 'Lanes, passes and shadows.',
    why: 'Skip lane 1 (the current ran east), and mark the long, straight-edged shadow.',
    setup: d => {
      kesTrainRov = 'deck';
      d.t = kesSpawn('sonar');
      d.t.c = [
        { lane: 1, y: 0.7, k: 'rock' },
        { lane: 2, y: 0.3, k: 'drum' },
        { lane: 3, y: 0.5, k: 'frame' }
      ];
    },
    steps: [
      [
        'The current ran east, so skip lane 1. Sweep lane 2.',
        d => d.t.swept.includes(1),
        d => `[data-ksweep="${d.t.id}:1"]`
      ],
      ['A ragged shadow: rock. Sweep lane 3.', d => d.t.swept.includes(2), d => `[data-ksweep="${d.t.id}:2"]`],
      [
        'Straight edges but a short shadow: a 1 m drum. Sweep lane 4.',
        d => d.t.swept.includes(3),
        d => `[data-ksweep="${d.t.id}:3"]`
      ],
      ['A long, straight-edged shadow: 2 m and man-made. Tap it.', d => d.t.res?.ok, d => `[data-kmark="${d.t.id}:2"]`]
    ]
  }
];
// the snag: tension in % (100 parts it), per second, and what each move does
const KES_SNAG = { start: 35, rate: 2, slackRate: 0.5, slackDrop: 20, tight: 30, worse: 25 };

callScript.push(
  {
    id: 'c-kes-dive',
    who: 'sato',
    on: 'kes:dive',
    wait: 8,
    lines: [
      ['them', 'Sato, on KESTREL. SKATE-4 is in the water, with you on the station at K-17.'],
      ['them', 'Three hundred and forty metres. Keep it outside module C, whatever the camera shows you.'],
      ['you', 'Understood.']
    ],
    vm: 'Sato. SKATE-4 is in the water. Keep it outside module C.'
  },
  {
    id: 'c-kes-light',
    who: 'op478',
    on: 'kes:light',
    wait: 9,
    lines: [
      ['them', 'You saw the light in module C.'],
      ['them', 'It has been on since 1991. Nobody went in to switch it off.']
    ],
    vm: 'It has been on since 1991.'
  },
  {
    id: 'c-qual-kes-pass',
    who: 'sato',
    on: 'qual:kes:pass',
    wait: 6,
    lines: [
      ['them', 'Sato. You passed. The dive station is yours.'],
      ['them', 'My review is in your messages. Read the weather calls twice.']
    ],
    vm: 'Sato. You passed. Read my review.'
  },
  {
    id: 'c-qual-kes-fail',
    who: 'sato',
    on: 'qual:kes:fail',
    wait: 6,
    lines: [
      ['them', 'Sato. Not this time.'],
      ['them', 'The sea does not give you a second launch. The review has every call. Ten minutes.']
    ],
    vm: 'Sato. Not this time. Read the review.'
  }
);
storyMessages.push({
  id: 's-kes-issued',
  on: 'kes:issued',
  wait: 4,
  msg: [
    'DEEP OCEAN',
    'Survey Control is yours',
    '',
    'You passed. From tonight your workstation flies the dive station for KESTREL: the ship over Contact 118 and SKATE-4 on its tether. Three rules out here: the forecast decides the launch, the ROV comes up before the ship moves, and nothing goes inside module C. — E. Sato, Deep Ocean Operations Lead'
  ]
});
