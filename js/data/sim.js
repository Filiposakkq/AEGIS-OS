// Live operations (js/sim.js): what the workstation does on its own while you play.
// Everything here is flavour; nothing is needed to solve the puzzle chain.
// stage = sealed records restored (0..4). Lines with a stage only appear from that stage on.

// Overhead passes. Each pass repeats every `every` seconds and lasts `len` seconds; `phase` shifts it.
// Times come from the real clock, so every visitor sees the same schedule.
const simPasses = [
  {
    sat: 'AEGIS-SAT 03',
    site: 'VANTA-3',
    every: 540,
    len: 150,
    phase: 0,
    task: 'High-altitude imaging, runway and west apron'
  },
  { sat: 'KESTREL-2', site: 'SITE K-17', every: 780, len: 120, phase: 260, task: 'Coastal survey, routine' },
  { sat: 'AEGIS-SAT 05', site: 'NORTH RELAY', every: 660, len: 180, phase: 410, task: 'Relay crosslink window' },
  {
    sat: 'HALCYON-1',
    site: 'NIGHTGLASS AREA',
    every: 1320,
    len: 240,
    phase: 900,
    task: 'Sea-state and surface traffic'
  }
];

// Network links shown on the Watchfloor and in Agency Net. Values in Gb/s unless the link has its own unit.
// ch03 is the hydrophone receive line from the NIGHTGLASS area: idle until stage 3.
const simLinks = [
  { id: 'k12', name: 'K-17 ⇄ K-12', base: 310, swing: 90 },
  { id: 'vanta', name: 'K-17 ⇄ VANTA-3', base: 120, swing: 60 },
  { id: 'relay', name: 'K-17 ⇄ NORTH RELAY', base: 42, swing: 20 },
  { id: 'ch03', name: 'NORTH RELAY ⇄ CH-03 RX', base: 4.2, swing: 1, unit: 'kb/s', stage: 3 }
];

// Routine events: [desk, text]. {site} and {n} are filled in when the event fires.
const simEvents = [
  ['ARCHIVE', 'Indexer committed {n} new metadata entries.'],
  ['ARCHIVE', 'Nightly checksum sweep reached shelf {n} of 64.'],
  ['NETWORK', 'Black-route heartbeat stable across linked nodes.'],
  ['NETWORK', 'Key rotation complete on the K-12 link.'],
  ['NETWORK', 'Packet loss on the North Relay link back under 0.1%.'],
  ['SENSOR', 'Track 07 feed reacquired on long-range IR.'],
  ['SENSOR', 'Weather radar refresh for {site}.'],
  ['FACILITIES', 'Hall C coolant return steady at 23.6 °C.'],
  ['FACILITIES', 'Generator test at VANTA-3 completed without fault.'],
  ['WATCHFLOOR', 'Shift log signed by M. Voss.'],
  ['WATCHFLOOR', 'Imagery ingest complete for {site}.'],
  ['ORBITAL', 'Tasking queue updated: {n} requests pending.'],
  ['NETWORK', 'Time sync check: node clocks agree with K-17.', 1],
  ['ARCHIVE', 'Indexer found {n} records stamped later than their ingest time.', 1],
  ['SENSOR', 'Hydrophone array NIGHTGLASS reports a steady carrier on channel 03.', 3],
  ['NETWORK', 'CH-03 RX link opened by a scheduled task. No owner on record.', 3]
];

// Staff channel on the Watchfloor: [name, desk, text]. A line plays at most once per session.
const simChatter = [
  ['M. Voss', 'WATCHFLOOR', 'Coffee machine on the watchfloor is out again. Someone please tell facilities.'],
  ['A. Dey', 'ORBITAL', 'SAT 03 is on schedule for VANTA-3. Clear skies for once.'],
  ['T. Rhee', 'IMINT', 'Anyone else getting thumbnails before the full frames arrive? Just me? Fine.'],
  ['P. Rusk', 'NET', 'Rotating keys on the K-12 link at the top of the hour. Expect a blip.'],
  ['O. Kade', 'VANTA-3', 'Wind at 40 knots on the apron. No flights. Hangar 2 is lit anyway, as usual.'],
  ['M. Solenne', 'ACOUSTIC', 'Quiet sea today. Good day for the array.'],
  ['L. Orlov', 'ARCHIVE', 'Whoever borrowed the blue pencil from the ledger desk, I would like it back.'],
  ['A. Petrov', 'NIGHT WATCH', 'Handing over at 22:00. Nothing to report, which is how I like it.'],
  ['E. Varga', 'DIRECTOR', 'Reminder: no personal devices past the Hall C door. That includes watches.'],
  ['N. Kess', 'MEDICAL', 'Night shift, please drink water and take your breaks. Yes, I keep the rota.'],
  ['A. Dey', 'ORBITAL', 'The reference session opened the archive index. That was quick.', 1],
  ['T. Rhee', 'IMINT', 'Pair 32 for my list: the later frame was indexed first again.', 1],
  ['M. Voss', 'WATCHFLOOR', 'The wall clock and the network clock disagree. Eleven minutes, before anyone asks.', 1],
  ['P. Rusk', 'NET', 'Still no badge access to Sublevel 4. Still asking.', 1],
  ['L. Orlov', 'ARCHIVE', 'Somebody read LANTERN. Good. That name should never have been lost.', 2],
  [
    'M. Solenne',
    'ACOUSTIC',
    'The carrier on channel 03 is stronger than last week. Nothing else in the sea has changed.',
    2
  ],
  ['E. Sato', 'DEEP OCEAN', 'KESTREL can do another ROV dive next week if anyone wants a better look at the hull.', 2],
  ['I. Serrin', 'SIGINT', 'If channel 03 is a cron job, it is a very patient one.', 3],
  ['A. Petrov', 'NIGHT WATCH', 'Pencil note on the console again. Not my handwriting this time.', 3],
  ['M. Voss', 'WATCHFLOOR', 'The reference session is still logged in. Leave it.', 3],
  ['H. Arendt', 'REVIEW', 'Please stop discussing the reference session on this channel.', 3],
  ['op-47-8', '—', 'I can see your board.', 4],
  ['M. Voss', 'WATCHFLOOR', 'Who added op-47-8 to this channel?', 4],
  ['op-47-8', '—', 'Awake.', 4]
];

// Alarms: rarer, louder, and they wait for you to acknowledge them on the Watchfloor.
// app = the app opened by "Inspect".
const simAlarms = [
  {
    id: 'cool',
    level: 'AMBER',
    title: 'Hall C row C coolant delta',
    text: 'Return temperature on row C is 4.2 °C above the hall average.',
    app: 'server'
  },
  {
    id: 'link',
    level: 'AMBER',
    title: 'VANTA-3 link degraded',
    text: 'Link to VANTA-3 is down to one path. Traffic is being rerouted through K-12.',
    app: 'network'
  },
  {
    id: 'door',
    level: 'AMBER',
    title: 'Door held open, Hall C',
    text: 'Hall C east door held open for more than 60 seconds.',
    app: 'feed'
  },
  {
    id: 'gps',
    level: 'AMBER',
    title: 'Timing source disagreement',
    text: 'Two of three timing sources disagree with the network clock by 660 seconds.',
    app: 'hardware',
    stage: 1
  },
  {
    id: 'sl4',
    level: 'RED',
    title: 'Power draw on an unlisted circuit',
    text: 'A circuit with no entry in the K-17 drawings is drawing 2.1 kW. Location: below Hall C.',
    app: 'server',
    stage: 2
  },
  {
    id: 'ch03',
    level: 'RED',
    title: 'Channel 03 carrier rising',
    text: 'Channel 03 at 4.218 kHz is now the strongest signal on the NIGHTGLASS array.',
    app: 'signals',
    stage: 3
  }
];
