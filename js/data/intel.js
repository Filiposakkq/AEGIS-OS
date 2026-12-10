// Data for js/intel.js: the K-17 door log, the Annex Tape Deck, the polygraph and case closure.
// stage = sealed records restored (0..4). Times are Z, today.

// ---------- Badge & Door Log ----------
// Doors on the K-17 plan. lvl: 1 = ground floor, 4 = Sublevel 4 (shown once 0x00 is restored).
// x,y = position on the plan (0..100). who = badge holders whose normal day passes this door.
const doors = [
  {
    id: 'D-01',
    name: 'Main entry turnstile',
    lvl: 1,
    x: 8,
    y: 78,
    who: [
      'voss',
      'petrov',
      'orlov',
      'rusk',
      'serrin',
      'solenne',
      'rhee',
      'dey',
      'quill',
      'vale',
      'ward',
      'kess',
      'kade',
      'fenn',
      'varga',
      'arendt'
    ]
  },
  { id: 'D-02', name: 'Watchfloor', lvl: 1, x: 30, y: 30, who: ['voss', 'petrov', 'serrin', 'dey', 'kess', 'timea'] },
  { id: 'D-03', name: 'Security Office', lvl: 1, x: 30, y: 72, who: ['quill', 'arendt'] },
  { id: 'D-04', name: 'Archive vault', lvl: 1, x: 55, y: 30, who: ['orlov', 'arendt', 'rhee'] },
  { id: 'D-05', name: 'Hall C (compute)', lvl: 1, x: 72, y: 56, who: ['rusk', 'kade', 'fenn', 'vale'] },
  { id: 'D-06', name: 'Intake bay', lvl: 1, x: 52, y: 78, who: ['ward', 'vale', 'kade'] },
  { id: 'D-07', name: 'North Annex link', lvl: 1, x: 88, y: 18, who: ['orlov'] },
  { id: 'D-08', name: 'Rack row C service panel (SL4)', lvl: 1, x: 90, y: 62, who: [] },
  { id: 'D-09', name: 'SL4 stairwell', lvl: 4, x: 15, y: 56, who: [] },
  { id: 'D-10', name: 'Room 4-11', lvl: 4, x: 70, y: 44, who: [] }
];
// Fixed swipes in the last day. Five are anomalies the operator can flag; the rest is context.
// at = 'hh:mm:ss' Z today, or +N = N seconds from now (a swipe that has not happened yet).
// res: GRANTED / DENIED. anom = anomaly id (flag it to log it). stage = shown from that stage.
const doorEvents = [
  { at: '04:41:07', who: 'voss', door: 'D-10', res: 'GRANTED', anom: 'a-voss' },
  { at: '04:40:51', who: 'voss', door: 'D-09', res: 'GRANTED' },
  { at: '04:38:02', who: 'petrov', door: 'D-02', res: 'GRANTED' },
  { at: '06:55:40', who: 'voss', door: 'D-01', res: 'GRANTED' },
  { at: '07:02:13', who: 'voss', door: 'D-02', res: 'GRANTED' },
  { at: '09:12:30', who: 'rusk', door: 'D-01', res: 'GRANTED', anom: 'a-clone' },
  { at: '09:12:44', who: 'rusk', door: 'D-08', res: 'GRANTED', anom: 'a-clone' },
  { at: '09:40:18', who: 'rusk', door: 'D-09', res: 'DENIED' },
  { at: '10:05:51', who: 'rusk', door: 'D-09', res: 'DENIED' },
  { at: '11:31:09', who: 'rusk', door: 'D-09', res: 'DENIED' },
  { at: '12:47:33', who: 'rusk', door: 'D-09', res: 'DENIED' },
  { at: '13:58:21', who: 'hale', door: 'D-07', res: 'GRANTED', anom: 'a-hale', stage: 1 },
  { at: '14:02:40', who: 'orlov', door: 'D-07', res: 'GRANTED' },
  { at: '+660', who: 'me', door: 'D-10', res: 'GRANTED', anom: 'a-me', stage: 2 }
];
// op-47-8 opens room 4-11 every 660 s from stage 1; those rows are anomaly a-478.
const doorAnoms = {
  'a-voss': {
    name: 'Voss in room 4-11 at 04:41',
    why: 'Voss has no Sublevel 4 access and says she was off the floor. Her badge opened the stairwell and room 4-11 in the same minute the shift log shows her countersign.',
    rec: 'PR-105'
  },
  'a-clone': {
    name: 'One badge, two doors, 14 seconds',
    why: 'The main entry and the rack row C panel are a three-minute walk apart. The same token opened both 14 seconds apart: a cloned badge, like INC-022.',
    rec: 'INC-022'
  },
  'a-hale': {
    name: 'A 1991 badge in the North Annex',
    why: 'Badge HALE-0019 belongs to Cmdr. R. Hale, retired in 1991. It was never re-issued, and it opened the North Annex link twenty minutes before Orlov went in.',
    rec: 'PR-121'
  },
  'a-478': {
    name: 'op-47-8 opens room 4-11',
    why: 'op-47-8 holds no badge. The door controller in room 4-11 was decommissioned in 2029 (INC-029), and it still grants entry every 660 seconds.',
    rec: 'INC-029'
  },
  'a-me': {
    name: 'Your badge, eleven minutes from now',
    why: 'This swipe has not happened yet. The controller stamped it with a time 660 seconds ahead of the network clock: your badge, at room 4-11.',
    rec: 'FO-046'
  }
};
const badgeOf = id =>
  id === 'hale'
    ? 'HALE-0019'
    : id === 'me'
      ? 'A-7742-06'
      : id === 'op478'
        ? '— (no badge)'
        : 'K17-' + String(1000 + ([...id].reduce((a, c) => a + c.charCodeAt(0) * 7, 0) % 9000));

// ---------- Annex Tape Deck ----------
// Reels from the North Annex, channel 03, each one 660-second cycle long.
// need: 0 = always; 1/2 = stage; 'LANTERN' = stage 2 or read in to LANTERN.
// Segments: t = [start, end] seconds. play: 'fwd' or 'rev' (the direction you must play it),
// filt: 'flat' (no filter), 'notch' (carrier removed: hear what is under it), 'band' (carrier only: Morse).
// text = what you hear when the settings are right; masked = what you hear otherwise.
const reels = [
  {
    id: '03-084',
    date: '1989-06-02',
    label: 'CH03 / FIRST CARRIER',
    need: 0,
    segs: [
      {
        id: 'r84a',
        t: [40, 74],
        play: 'fwd',
        filt: 'flat',
        text: 'Station log, second of June. Channel 03 has a carrier at four point two one eight. It comes from below the seabed. Nothing should be down there.',
        masked: '(a man speaking, muffled by the filter)'
      },
      {
        id: 'r84b',
        t: [655, 660],
        play: 'fwd',
        filt: 'band',
        text: '(the carrier steps up once, exactly at the end of the cycle)',
        masked: '(a click)'
      }
    ]
  },
  {
    id: '03-112',
    date: '1990-09-30',
    label: 'CH03 / 4.218 / CYCLE 660 / DO NOT ERASE',
    need: 0,
    segs: [
      {
        id: 'r112a',
        t: [96, 126],
        play: 'fwd',
        filt: 'flat',
        text: 'Cycle forty thousand and something. The burst is longer this month. Solid lines, then gaps. Ensign Pike says it is Morse. I told him to filter it.',
        masked: '(speech, too faint under the filter)'
      },
      {
        id: 'r112b',
        t: [300, 330],
        play: 'fwd',
        filt: 'band',
        morse: 'K17',
        text: 'Morse on the carrier: K 1 7. In 1990. K-17 was not built until 2010.',
        masked: '(a whine in the hiss: something on the carrier)'
      }
    ]
  },
  {
    id: '03-097',
    date: '1990-02-14',
    label: 'CH03 / MESS DECK TEST',
    need: 1,
    segs: [
      {
        id: 'r97a',
        t: [120, 160],
        play: 'fwd',
        filt: 'flat',
        text: 'We put a microphone in the mess deck for one cycle. Channel 03 played the mess deck back to us. Eleven minutes before anyone said it.',
        masked: '(voices, the filter strips them)'
      },
      {
        id: 'r97b',
        t: [480, 510],
        play: 'fwd',
        filt: 'notch',
        text: '(under the carrier, voices from the mess deck: the same words, eleven minutes early)',
        masked: '(the carrier is too loud to hear anything under it)'
      }
    ]
  },
  {
    id: '03-131',
    date: '1991-03-14',
    label: 'CH03 / FINAL / R.H.',
    need: 'LANTERN',
    segs: [
      {
        id: 'r131a',
        t: [60, 92],
        play: 'fwd',
        filt: 'flat',
        text: 'Final log. We evacuate at oh six hundred. I am leaving the power cell running, for whoever needs to listen next.',
        masked: '(a man speaking, the filter cuts him off)'
      },
      {
        id: 'r131h',
        t: [441, 480],
        play: 'rev',
        filt: 'notch',
        hidden: true,
        text: 'If this is K-17 listening: the room is four eleven. It never powered down, because it is not ours to power down. Ask what it wants before you switch it off.',
        masked: '(backwards speech, buried under the carrier)'
      }
    ]
  }
];
const tapeFilters = { flat: 'Flat', notch: 'Notch 4.2 kHz', band: 'Band 4.2 kHz' };

// ---------- Polygraph ----------
// truth(): the honest answer for this session, from what you have actually done. null = control question.
// Control questions are asked so the examiner can see how you react to a question with a known answer.
const polyQs = [
  { id: 'p-name', q: 'Is your session number A-7742-06?', truth: () => true, control: true },
  {
    id: 'p-print',
    q: 'Have you printed classified material in this session?',
    truth: () => (progress.prints || []).length > 0
  },
  {
    id: 'p-paper',
    q: 'Have you left classified material outside a container?',
    truth: () => (progress.infractions || []).length > 0
  },
  {
    id: 'p-478',
    q: 'Have you had contact with anyone not in the K-17 directory?',
    truth: () =>
      (progress.calls || []).some(c => c.who === 'op478' && c.st !== 'missed' && c.st !== 'declined') ||
      (typeof inbox === 'function' && inbox().some(m => (m.desk === 'op-47-8' || m.desk === '03') && isRead(m.key)))
  },
  { id: 'p-sealed', q: 'Have you opened a record sealed above your clearance?', truth: () => stage() > 0 },
  { id: 'p-sl4', q: 'Have you entered Sublevel 4?', truth: () => false },
  { id: 'p-board', q: 'Do you answer to anyone outside the Directorate?', truth: () => spyOut() },
  { id: 'p-share', q: 'Have you discussed a compartment with someone not read in to it?', truth: () => false },
  { id: 'p-tapes', q: 'Have you listened to the North Annex tapes?', truth: () => (progress.tapes || []).length > 0 },
  { id: 'p-alone', q: 'Are you alone in the room?', truth: () => true, control: true, odd: 3 },
  // Act 4: Quill's leak inquiry asks every examinee this
  {
    id: 'p-leak',
    q: 'Have you passed channel 03 forecasts to anyone outside K-17?',
    truth: () => false,
    act: 'inquiry'
  }
];
const polyTime = 9; // seconds per question

// ---------- Case closure ----------
// Each conclusion: ok = index of the right answer, proof() = true when you have proved it in this session,
// how = what proves it (shown when it is unproved).
const closureQs = [
  {
    id: 'q-gateway',
    q: 'What did Track 13 really see?',
    a: ['Our own NIGHTJAR aircraft, seen edge-on', 'A non-human craft', 'A sensor artefact'],
    ok: 0,
    proof: () => progress.theories.includes('t-gateway') || progress.finds.includes('c-gateway'),
    how: 'Confirm the GATEWAY theory on the Evidence Board, or find it in Image Compare.'
  },
  {
    id: 'q-13b',
    q: 'Where did Sample 13B come from?',
    a: ['IRON VEIL: a piece of its aircraft skin', 'A meteorite', 'An unknown alloy of non-terrestrial origin'],
    ok: 0,
    proof: () => progress.theories.includes('t-13b'),
    how: 'Confirm the 13B theory on the Evidence Board.'
  },
  {
    id: 'q-room',
    q: 'Where is the terminal k17-sl4-11?',
    a: ['Room 4-11 in Sublevel 4, never decommissioned', 'It was decommissioned in 2029', 'At VANTA-3'],
    ok: 0,
    proof: () =>
      progress.theories.includes('t-room') ||
      (progress.doorFlags || []).includes('a-478') ||
      (progress.trip?.seen || []).includes('lamp') ||
      progress.finds.includes('c-k17'),
    how: 'Confirm the room theory, find the SL4 panel in Image Compare, flag op-47-8 in the door log, or find the K17-HOUSEKEEPER-11 box at VANTA-3.'
  },
  {
    id: 'q-0441',
    q: 'Who countersigned the watch log at 04:41?',
    a: ['Not Voss: her badge was in room 4-11 at that minute', 'Mara Voss', 'Anja Petrov'],
    ok: 0,
    proof: () => (progress.doorFlags || []).includes('a-voss'),
    how: 'Flag the 04:41 swipe in the Badge & Door Log.'
  },
  {
    id: 'q-ch03',
    q: 'What is channel 03?',
    a: [
      'A carrier from below the seabed that describes events 660 s ahead',
      "An echo from the station's own equipment",
      'Whale song'
    ],
    ok: 0,
    proof: () => progress.theories.includes('t-ch03') || stage() >= 3,
    how: 'Confirm the channel 03 theory, or restore 0x02.'
  },
  {
    id: 'q-hale',
    q: 'What did Cmdr. Hale leave behind?',
    a: [
      'The power cell running, so someone could keep listening',
      'Nothing: the station was stripped',
      'A sabotage charge'
    ],
    ok: 0,
    proof: () => (progress.tapes || []).includes('r131a') || stage() >= 2,
    how: "Play Hale's final reel, or restore 0x01."
  },
  {
    id: 'q-478',
    q: 'Who is op-47-8?',
    a: ['Not a person: JANUS acting on input 03', 'Pavel Rusk', 'A foreign intrusion'],
    ok: 0,
    proof: () => stage() >= 3,
    how: 'Restore 0x02, the JANUS input manifest.'
  }
];
// key, before the switch-off, after it (room 4-11 is already dark: js/acts.js)
const closureRecs = [
  [
    'hold',
    'Do not power down room 4-11. Refer everything to the Independent Review.',
    'Keep room 4-11 dark and untouched. Refer everything to the Independent Review.'
  ],
  ['down', 'Power down room 4-11 as scheduled.', 'Strip room 4-11 and close it for good.'],
  [
    'listen',
    'Keep 4-11 running and put an analyst on channel 03 full time.',
    'Power room 4-11 back up and put an analyst on channel 03 full time.'
  ]
];
const closureRecText = r => r[ACT().t0 ? 2 : 1];
const closureGrades = [
  [90, 'A', 'Proved. The Review can act on this memo as written.'],
  [75, 'B', 'Mostly proved. Two or three points rest on your word.'],
  [55, 'C', 'Partly proved. The Review will reopen the case.'],
  [35, 'D', 'Mostly assertion. The Review cannot act on it.'],
  [0, 'F', 'Not proved. Keep reading.']
];
storyMessages.push(
  {
    id: 'd-quill',
    on: 'doors:3',
    wait: 6,
    msg: [
      'SECURITY',
      'Your door flags',
      'FO-046',
      'Three door anomalies flagged in one session. I have frozen the Sublevel 4 controllers in software. They are still opening. — D. Quill, Security Office'
    ]
  },
  {
    id: 't-orlov',
    on: 'tape:hidden',
    wait: 8,
    msg: [
      'ARCHIVE',
      'Reel 03-131',
      'AR-065',
      'You played it backwards, with the carrier notched out. Hale recorded that message for us, forty years early. I have locked the reel in the North Annex safe. — L. Orlov'
    ]
  },
  {
    id: 'c-arendt',
    on: 'closure',
    wait: 10,
    msg: [
      'REVIEW',
      'Your closure memo',
      '0x00',
      "Memo received and logged outside the K-17 chain. I have read your recommendation on 4-11. The decision on 4-11 is not the Director's alone any more. — H. Arendt, Independent Review"
    ]
  }
);
