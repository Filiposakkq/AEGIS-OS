// Data for js/shift.js: spot checks, cable triage, the time-sync monitor, typewriter forensics,
// polygraph questions about this session and the night shift after hours.

// ---------- Spot checks ----------
// The Security Office turns up unannounced every SPOT_MIN..SPOT_MAX minutes. You get SPOT_SECS seconds
// to have every page in a closed container and the safe shut.
const SPOT_SECS = 20,
  SPOT_MIN = 9,
  SPOT_MAX = 20;

// ---------- Cable triage (Daily Brief → Triage) ----------
// Each batch is TRIAGE_N routine cables. Route each to the desk that owns it. {n} is a random number, {h} the last hour, {H} the next, {now} the minute you read it.
// The odd one out comes from the unregistered terminal: it goes to SECURITY.
const TRIAGE_N = 6;
// [desk, what it owns]: shown under each button so the player can work out the owner from the cable text
const triageDeskInfo = [
  ['ACOUSTIC', 'Sound in the water: hydrophones, sonar arrays, tones in Hz'],
  ['ORBITAL', 'Satellite schedules: passes, taskings, downlink times (AOS/LOS)'],
  ['DEEP OCEAN', 'Ships and ROVs at sea: dives, tethers, station keeping'],
  ['IMINT', 'What the pictures show: lights, vehicles, cloud, coverage'],
  ['SIGINT', 'Radio we hear: call signs, bursts on a carrier, voices'],
  ['NET', 'Our own network: links, ports, certificates, errors'],
  ['LOGISTICS', 'Supplies: fuel, spares, flights, heaters'],
  ['SECURITY', 'Badges, doors, guards, and any sender that is not a real station']
];
const triageDesks = triageDeskInfo.map(d => d[0]);
const triageCables = [
  [
    'ACOUSTIC',
    'NORTH RELAY',
    'HYDROPHONE ARRAY H-{n}',
    'TRANSIENT AT {n} HZ ON ARRAY H-4. BEARING 211. NOT BIOLOGIC. REQUEST ANALYST.'
  ],
  ['ACOUSTIC', 'KESTREL', 'TOWED ARRAY CONTACT', 'NARROWBAND TONAL {n}.2 HZ. HOLDING. NO SURFACE CONTACT IN AREA.'],
  [
    'ORBITAL',
    'GROUND STATION 2',
    'PASS CONFLICT AEGIS-SAT {n}',
    'TWO TASKINGS ON ONE PASS AT {H}:40Z. REQUEST PRIORITY DECISION.'
  ],
  ['ORBITAL', 'NORTH RELAY', 'DOWNLINK WINDOW', 'NEXT AOS {H}:12Z. LOS {H}:21Z. ELEVATION 34 DEG. ANTENNA READY.'],
  ['DEEP OCEAN', 'KESTREL', 'ROV TETHER', 'SKATE-4 TETHER WEAR AT {n} M. DIVE POSTPONED. SEA STATE 4.'],
  ['DEEP OCEAN', 'KESTREL', 'STATION KEEPING', 'HOLDING OVER CONTACT 118. DRIFT {n} M PER HOUR. FUEL 61 PCT.'],
  ['IMINT', 'VANTA-3', 'HANGAR 2 LIGHTS', 'HANGAR 2 LIT AGAIN FROM {h}:05Z. REQUEST COVERAGE NEXT PASS.'],
  ['IMINT', 'GROUND STATION 2', 'CLOUD COVER', 'SCENE {n} OF TODAYS COLLECTION 90 PCT CLOUD. RETASK OR DISCARD.'],
  ['SIGINT', 'NORTH RELAY', 'CARRIER BURSTS', 'BURST ON RELAY CARRIER AT {h}:03Z AND {h}:14Z. SPACING 660 S.'],
  ['SIGINT', 'VANTA-3', 'CALL SIGN', 'UNLISTED CALL SIGN HEARD ON CHANNEL {n}. TWO WORDS. LOGGED.'],
  ['NET', 'K-17 NOC', 'LINK FLAP', 'LINK K17-NR FLAPPED {n} TIMES OVERNIGHT. CRC ERRORS ON PORT 3.'],
  ['NET', 'K-17 NOC', 'CERTIFICATE EXPIRY', 'BLACK NETWORK CERTIFICATE ON GATEWAY {n} EXPIRES IN 6 DAYS.'],
  ['LOGISTICS', 'VANTA-3', 'FUEL RESUPPLY', 'C-130 RESUPPLY SLIPPED {n} HOURS. HEATING FUEL FOR 4 DAYS.'],
  ['LOGISTICS', 'NORTH RELAY', 'SPARES', 'REQUEST {n} SPARE KLYSTRONS AND ONE SHED HEATER. NO RUSH.'],
  ['SECURITY', 'K-17 HALL C', 'BADGE READER', 'READER AT D-{n} ACCEPTED A BADGE MARKED LOST. GUARD SENT.']
];
// One per batch at stage 1 and later. Not from any station on the network.
const triageOdd = [
  'SECURITY',
  'K17-SL4-11',
  'REFERENCE SESSION',
  'OPERATOR A-7742-06 WILL OPEN THIS CABLE AT {now}. THIS CABLE WAS SENT 660 S BEFORE THAT.'
];

// ---------- Time sync (app: Time Sync) ----------
// [name, host, drift in milliseconds per minute]. Offsets grow from the last sync; over SYNC_TOL is out of tolerance.
const SYNC_TOL = 250;
const syncPeers = [
  ['K-17 WATCHFLOOR', 'k17-ntp-01', 3],
  ['NORTH RELAY', 'nr-gps-02', 9],
  ['VANTA-3', 'v3-ntp', 14],
  ['KESTREL', 'kestrel-gps', 22],
  ['NORTH ANNEX', 'na-clock', 6]
];
// The peer nobody installed. It is always exactly 660 s ahead and will not be slewed.
const syncGhost = ['UNREGISTERED', '10.17.4.11', 660000];

// ---------- Typewriter forensics (app: Type Lab) ----------
// Each machine leaves two defects. q = letters the defect shows on: t raised, e faint, o filled in, a dropped.
const typeMachines = [
  { id: 'olympia', n: 'Olympia SG3', where: 'NIGHTGLASS station, 1984–1991', q: ['t', 'e'] },
  { id: 'annex', n: 'IBM Selectric II', where: 'North Annex archive', q: ['e', 'o'] },
  { id: 'corona', n: 'Smith-Corona 2200', where: 'Procurement, K-17 surface office', q: ['o', 'a'] },
  { id: 'sl4', n: 'IBM Selectric III', where: 'Delivered to Sublevel 4, room 4-11, in 2010', q: ['a', 't'] }
];
// Which machine typed each record dated before 2000. INC-034 is dated 1991 and was typed on a machine delivered in 2010.
const typeOf = { 'EQ-302': 'olympia', 'EQ-203': 'corona', 'INC-034': 'sl4', 'PR-121': 'annex', 'AR-053': 'annex' };
const TYPE_SPECIMEN = 'THE QUICK BROWN FOX JUMPS OVER THE LAZY DOG AT STATION LANTERN';

// ---------- Night shift extras ----------
// After hours (20:00–06:00 your time) these desks go to voicemail with this line.
const afterHours = {
  quill: 'Security Office. The office is closed. The night duty officer is A. Petrov on the watchfloor.',
  arendt: 'Arendt is off site. The Review does not work nights. Leave a message.',
  varga: "Director's office. The Director is not available after hours.",
  rhee: 'Imagery. Nobody is on the light tables at night. Leave a message.',
  orlov: 'Archive. The North Annex is locked at night. Orlov keeps the only key.'
};
// Every NIGHT_DOOR minutes at night, room 4-11 opens with no badge.
const NIGHT_DOOR = 11;

storyMessages.push(
  {
    id: 's-type',
    on: 'typewriter',
    wait: 25,
    msg: [
      'ARCH',
      'The flooding report',
      'INC-034',
      'You matched INC-034 to the Selectric in 4-11. That machine came off the truck in 2010. The report is dated March 1991 and it is in the 1991 box, with 1991 dust on it. I filed it myself. — L. Orlov'
    ]
  },
  {
    id: 's-sync',
    on: 'sync660',
    wait: 20,
    msg: [
      'NET',
      'Your time-sync peer',
      'AU-069',
      'Saw your slew request bounce off 10.17.4.11. It does not drift like the others. It is a reference clock, and it is eleven minutes ahead of everything it serves. — Rusk'
    ]
  }
);
