// Data for the extra apps (js/extras.js): Image Compare, Evidence Board, Case File and AEGIS-9 hints.

// Image Compare. a/b = image keys (img/<key>.jpg, same size). spot = where the finding is, in % of the image:
// [left, top, width, height]. Tapping inside it logs the finding. file = record opened from the result.
const comparePairs = [
  {
    id: 'c-track07',
    name: 'Track 07 / frames 1–2',
    a: 'track07-ir',
    b: 'track07-ir-2',
    ask: 'AN-024 calls frame 2 a duplicate. Is it an exact copy?',
    spot: [0, 72, 100, 28],
    find: 'The cloud tops below the target are different in the two frames. Frame 2 is a separate exposure, not a copy, yet the ingest log still calls it a duplicate and stamps it 660 seconds early. Still one object: the tracker kept it centred.',
    file: 'AN-024'
  },
  {
    id: 'c-gateway',
    name: 'GATEWAY / frames 1–2',
    a: 'gateway-optical',
    b: 'gateway-optical-2',
    ask: 'Track 13 is "a dark, flattened object". What does it do between frames?',
    spot: [46, 34, 26, 26],
    find: 'The shape tilts and thins between frames, like a flat wing banking. Seen edge-on from far away, a tailless wing looks like a disc. Compare the NIGHTJAR spec sheet.',
    file: 'EQ-101'
  },
  {
    id: 'c-thermal',
    name: 'IRON VEIL / thermal 1–2',
    a: 'ironveil-thermal',
    b: 'ironveil-thermal-2',
    ask: 'The people move between frames. What stays exactly the same?',
    spot: [0, 42, 18, 30],
    find: 'The warm patch on the west wall of Hangar 2 does not change while everyone around it moves. It is a fixed heat source behind the wall, the heated storage from INC-025, not activity on the apron.',
    file: 'INC-025'
  },
  {
    id: 'c-vanta-tracks',
    name: 'VANTA-3 / pass 1 vs repeat',
    a: 'vanta3-sat',
    b: 'vanta3-sat-2',
    ask: 'Something crossed the west side between the two passes. Where?',
    spot: [26, 58, 17, 24],
    find: 'Fresh tyre tracks leave the west service road and bend towards the hangars. A vehicle came in between passes without using the main gate road.',
    file: 'INC-015'
  },
  {
    id: 'c-vanta-night',
    name: 'VANTA-3 / day vs night',
    a: 'vanta3-sat',
    b: 'vanta3-sat-night',
    ask: 'SAT-025 says one lamp is outside the maintenance pattern. Find it.',
    spot: [39, 70, 14, 18],
    find: 'A lone lamp on the taxiway beside Hangar 2. Hangar 2 belongs to IRON VEIL and is not on the VANTA-3 maintenance schedule, so someone is working there at night.',
    file: 'SAT-025'
  },
  {
    id: 'c-k17',
    name: 'K-17 / Hall C row C',
    a: 'k17-compute-hall',
    b: 'k17-compute-hall-2',
    ask: 'The second photo was taken closer to the end of row C. What is new?',
    spot: [70, 54, 14, 20],
    find: 'A low service panel stencilled SL4, slightly ajar, beside the end door. Sublevel 4 is missing from the current K-17 drawings.',
    file: 'FO-046'
  },
  {
    id: 'c-nightglass',
    name: 'NIGHTGLASS / dive 1 vs 2',
    a: 'nightglass-rov',
    b: 'nightglass-rov-2',
    ask: 'The second dive came in lower and closer. What does the hull plate show now?',
    spot: [64, 34, 34, 30],
    find: "Faded stencilled letters under the silt on the hull plate: N G S   L A N T E R N. The 1984 station's call sign.",
    file: 'OC-118'
  }
];

// Evidence Board theories. A theory is confirmed once all its links are on the board (either direction).
const theories = [
  {
    id: 't-gateway',
    ask: 'What did Track 13 really see?',
    name: 'GATEWAY is our own aircraft',
    links: [
      ['UA-013', 'EQ-101'],
      ['EQ-101', 'IMG-004']
    ]
  },
  {
    id: 't-13b',
    ask: 'Where did Sample 13B come from?',
    name: 'Sample 13B came from IRON VEIL',
    links: [
      ['FO-042', 'IMG-004'],
      ['RT-015', 'IMG-004']
    ]
  },
  {
    id: 't-room',
    ask: 'Where is k17-sl4-11?',
    name: 'The old terminal is in room 4-11',
    links: [
      ['AU-069', 'AR-052'],
      ['AR-052', 'EQ-401']
    ]
  },
  {
    id: 't-ch03',
    ask: 'How long has channel 03 been talking?',
    name: 'Channel 03 never went quiet',
    links: [
      ['AR-065', 'EQ-203'],
      ['EQ-203', 'SG-223']
    ]
  }
];
// Messages that arrive when a theory is confirmed (same format as js/data/story.js)
storyMessages.push(
  {
    id: 'b-rhee',
    on: 'theory:t-gateway',
    wait: 6,
    msg: [
      'IMINT',
      'Your board, Track 13',
      'EQ-101',
      'You put Track 13 next to NIGHTJAR. I made the same match in December and was told to withdraw it. A tailless wing seen edge-on looks like a flat disc. GATEWAY is our own aircraft. — T. Rhee, Imagery'
    ]
  },
  {
    id: 'b-ilyan',
    on: 'theory:t-13b',
    wait: 6,
    msg: [
      'SCI',
      '13B',
      'RT-015',
      'The control coupon came from IRON VEIL, and so did the intake label. Sample 13B is a piece of their aircraft skin. I am not cleared to write that down, so thank you for doing it. — D. Ilyan'
    ]
  },
  {
    id: 'b-rusk',
    on: 'theory:t-room',
    wait: 6,
    msg: [
      'NET',
      'Same three files',
      'EQ-401',
      'The hostname, the old floor plan and the JANUS install sheet. I had the same three pinned above my desk. It is one room, and it never powered down. — P. Rusk'
    ]
  },
  {
    id: 'b-solenne',
    on: 'theory:t-ch03',
    wait: 6,
    msg: [
      'ACOUSTIC',
      'Since 1989',
      'SG-223',
      'Tape index, hydrophone sheet, live capture. The same carrier on every reel since 1989, and it is still on the air today. — M. Solenne'
    ]
  }
);

// AEGIS-9 "What next?" hints: three per stage (vague, clearer, nearly the answer). Stage = sealed records restored.
const hints = [
  [
    'The archive index has a gap. GATEWAY, JANUS and NIGHTGLASS all mention the same 660-second offset. The Secure Terminal can inspect the index.',
    'In the Secure Terminal, type help. One command audits the root index.',
    'Type audit, then unlock 0x00. That record needs no passphrase.'
  ],
  [
    '0x01 is sealed under a call sign. Your messages from the archive custodian explain what Contact 118 really is.',
    'Contact 118 is the 1984 NIGHTGLASS station. Station names were painted on the hull. Look closely at the second ROV dive photo.',
    'Open the NIGHTGLASS ROV DIVE 02 photo and press Enhance, or compare the two dives in Image Compare. Then type: unlock 0x01 <station name>.'
  ],
  [
    '0x02 is sealed under a number. The station chief labelled his tapes very consistently.',
    "Every channel 03 reel carries the same figure in Hale's handwriting. See the tape index (AR-065) or the Signal Intercept console.",
    "The number is channel 03's frequency in kHz, digits only. Type: unlock 0x02 <frequency>."
  ],
  [
    '0x03 is sealed under a word that channel 03 is sending right now.',
    'Get read into NIGHTGLASS at the Security Office, then open Signal Intercept and listen to channel 03: short and long pulses. Sound off? Watch the lamp.',
    'It is Morse code, one five-letter word sent twice. Tap the pulses into the Morse pad under the player to read the letters, then type: unlock 0x03 <word>.'
  ]
];

// Case File ranks and the review memos each rank unlocks. at: points. sealed / theories: also needed, so that
// a rank means progress in the case, not only records opened (225 records alone are 225 points).
const ranks = [
  { name: 'TRAINEE', at: 0 },
  {
    name: 'ANALYST',
    at: 25,
    memo: 'Reference session A-7742-06 is reading widely and behaving like an ordinary analyst, which is what the audit needs. — H.A.'
  },
  {
    name: 'SENIOR ANALYST',
    at: 80,
    sealed: 1,
    memo: 'The session is checking imagery on its own now. Every frame it opens is logged twice: once by the archive, and once eleven minutes earlier. — H.A.'
  },
  {
    name: 'INVESTIGATOR',
    at: 150,
    sealed: 2,
    theories: 1,
    memo: 'The operator is building the same board I built last week. Keep it off the watchfloor screens. — H.A.'
  },
  {
    name: 'REFERENCE',
    at: 200,
    sealed: 4,
    memo: 'Reference confirmed. Whatever reads channel 03 is reading this session too. Do not lock the workstation. — H.A.'
  }
];
// Present your case (Evidence Board → Case): an answer and up to four cited cards, graded by H. Arendt.
// keys: cards that support the right answer (record ids, person:/photo: ids, or ref:<anomaly> for a pinned door swipe).
// need: how many keys the cited cards must include. stage: shown from this sealed stage on.
const boardCases = [
  {
    id: 'k-478',
    ask: 'Who, or what, is op-47-8?',
    opts: [
      'A retired operator who still badges in at night',
      'JANUS’s own service account, still running in room 4-11',
      'Someone on the night watch using an old badge',
      'A test account Pavel Rusk left behind'
    ],
    right: 1,
    keys: ['FO-033', 'OP-016', 'LG-016', 'PC-208', 'FO-038', 'AU-069', 'BP-004', 'ref:a-478', 'person:op478'],
    need: 2,
    yes: 'Yes. Nobody signs those handovers. A service account does, on a schedule. I will put your name on the finding.'
  },
  {
    id: 'k-clock',
    ask: 'Why do the K-17 clocks disagree by 660 seconds?',
    opts: [
      'The time server is failing and drifting',
      'Someone is changing the timestamps by hand',
      'JANUS sets the archive clock from its eleven-minute forecast',
      'Two time zones were mixed up in the renovation'
    ],
    right: 2,
    keys: ['INC-033', 'AR-064', 'SG-213', 'IR-022', 'PR-104', 'BP-004'],
    need: 2,
    yes: 'Correct, and it is not a fault. A drifting clock wanders. This one is exactly eleven minutes ahead, every time.'
  },
  {
    id: 'k-118',
    ask: 'What is Contact 118 on the seabed?',
    opts: [
      'A natural rock formation',
      'A wrecked submarine',
      'An unknown structure that is not ours',
      'Station LANTERN, the 1984 NIGHTGLASS listening station'
    ],
    right: 3,
    keys: ['OC-118', 'AR-053', 'AR-065', 'INC-034', 'EQ-302', 'photo:nightglass-rov-2', 'person:hale'],
    need: 2,
    yes: 'Yes. We surveyed our own station and did not know it. The files never left the North Annex.'
  },
  {
    id: 'k-ch03',
    ask: 'Why is JANUS always right?',
    stage: 2,
    opts: [
      'It is a very good forecasting model',
      'Someone feeds it the answers',
      'It transcribes channel 03, which hears the station eleven minutes early',
      'It is not; the records are edited after the fact'
    ],
    right: 2,
    keys: ['SG-223', 'AR-065', 'EQ-203', 'INC-034', 'SG-213', 'person:hale'],
    need: 2,
    yes: 'That is my conclusion too, and I hoped someone would prove me wrong. Its input 212, the channel 03 feed, carries nearly all of the forecast weight.'
  }
];
storyMessages.push({
  id: 's-case-guess',
  on: 'case:guessing',
  wait: 8,
  msg: [
    'INDEPENDENT REVIEW',
    'Stop guessing',
    'IR-022',
    'Three wrong answers to the same question. Every attempt goes in the review file, and so does the pattern. Come back when you have records that prove it. — H. Arendt'
  ]
});
