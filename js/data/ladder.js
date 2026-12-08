// Progression (js/ladder.js): which apps are issued when, and the duty grade ladder.
// Case rank (ranks in js/data/extras.js) is the main ladder: it moves the investigation on.
// Duty grade is the second: one grade per facility desk you qualify on, each desk after the one before.
// Clearance is the third axis: read-ins at the Security Office open compartments, and some apps need one.

// Apps not listed here are issued from the start (after induction).
// rank: case rank index. desk: issued once that desk's qualification can start (rank, earlier desk, read-in).
// comp: needs a read-in. stage: appears with the story (sealed records restored); never explained in advance.
// story: also issued, whatever the rank, once this many sealed records are restored (the story needs it then).
const APP_ISSUE = {
  imagery: { rank: 1 },
  compare: { rank: 1 },
  signals: { rank: 1 },
  satellite: { rank: 1 },
  map: { rank: 1 },
  feed: { rank: 1 },
  doors: { rank: 1 },
  hardware: { rank: 1 },
  server: { rank: 1 },
  taskman: { rank: 1 },
  tapes: { comp: 'NIGHTGLASS' },
  radar: { desk: 'air' },
  network: { rank: 2 },
  tech: { rank: 2 },
  ach: { rank: 2 },
  redact: { rank: 2 },
  fiche: { rank: 2 },
  site: { desk: 'site' },
  typelab: { rank: 3 },
  polygraph: { rank: 3 },
  shreds: { rank: 3 },
  rumors: { rank: 3 },
  closure: { rank: 3, story: 4 },
  out: { desk: 'out' },
  cmd: { desk: 'cmd' },
  kes: { desk: 'kes' },
  sl4: { stage: 2 }
};

// Duty grades: index = number of desks qualified, in this order.
const DUTY_DESKS = ['air', 'site', 'out', 'cmd', 'kes'];
const DUTY = [
  { name: 'OBSERVER', what: 'No watch duty yet. You read and analyse.' },
  { name: 'WATCHSTANDER', what: 'Qualified on Air Watch: you stand a radar watch.' },
  { name: 'WATCH OFFICER', what: 'Qualified on Site Control: doors, power, air and the clocks of K-17.' },
  { name: 'SENIOR WATCH OFFICER', what: 'Qualified on Outstations: the VANTA-3 airfield and the North Relay.' },
  { name: 'DUTY COMMANDER', what: 'Qualified on Site Command: lockdown, evacuation and the clock cut.' },
  { name: 'SURVEY CONTROLLER', what: 'Qualified on Survey Control: KESTREL and SKATE-4 at Contact 118.' }
];
