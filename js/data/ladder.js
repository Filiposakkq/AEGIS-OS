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

// Mission Control's 'Who you are': the player's posting, in one paragraph.
const WHO_YOU_ARE =
  'You are an analyst from Node K-12, seconded to K-17 for this audit. You have never worked on K-17, which is why you were picked. You answer to H. Arendt of the Independent Review, not to the site: the Review checks K-17 from outside its chain of command and reports to the Inspector General. The site still trains you, issues your desks and keeps you safe (Quill, Security Office).';

// Medals and desk items (js/ladder.js medalsHtml): earned ones sit on your desk in Mission Control; missing ones
// show as outlines with how to earn them. shape: medal (ribbon and disc), coin, or pin. c: ribbon colours.
const MEDALS = [
  {
    id: 'first',
    name: 'First Light',
    shape: 'medal',
    c: ['#e8b04a', '#2b4a7a'],
    how: 'Restore the first sealed record.',
    got: () => stage() >= 1
  },
  {
    id: 'eleven',
    name: 'Eleven Minutes',
    shape: 'medal',
    c: ['#c9372c', '#111'],
    how: 'Restore all four sealed records.',
    got: () => stage() >= 4
  },
  {
    id: 'reader',
    name: 'Deep Reader',
    shape: 'pin',
    c: ['#9aa7b4', '#3d4a57'],
    how: 'Read 100 records.',
    got: () => progress.seen.filter(isRecord).length >= 100
  },
  {
    id: 'archive',
    name: 'Whole Archive',
    shape: 'medal',
    c: ['#6b4f9e', '#e0d2a8'],
    how: 'Read every record in the archive.',
    got: () => progress.seen.filter(isRecord).length >= data.length
  },
  {
    id: 'board',
    name: 'Red String',
    shape: 'pin',
    c: ['#c9372c', '#e8d8b8'],
    how: 'Prove three theories on the Evidence Board.',
    got: () => (progress.theories || []).length >= 3
  },
  {
    id: 'eye',
    name: 'Sharp Eye',
    shape: 'pin',
    c: ['#57c878', '#1d3a26'],
    how: 'Make every finding in Image Compare.',
    got: () => typeof comparePairs !== 'undefined' && (progress.finds || []).length >= comparePairs.length
  },
  {
    id: 'fiche',
    name: 'Out of Order',
    shape: 'coin',
    c: ['#b08a4a', '#4a3a22'],
    how: 'Find the misfiled frame in the Microfiche Reader.',
    got: () => !!progress.ficheFound
  },
  {
    id: 'readin',
    name: 'Four Keys',
    shape: 'coin',
    c: ['#d8b772', '#3a3020'],
    how: 'Be read into four compartments.',
    got: () => (progress.briefed || []).length >= 4
  },
  {
    id: 'clean',
    name: 'Clean Record',
    shape: 'medal',
    c: ['#f2f2f2', '#2d6b3c'],
    how: 'Reach Senior Analyst with no infractions.',
    got: () => progress.rank >= 2 && !(progress.infractions || []).length
  },
  {
    id: 'night',
    name: 'Night Owl',
    shape: 'coin',
    c: ['#4a6fa8', '#0f1a2a'],
    how: 'Work part of a night shift (20:00 to 06:00).',
    got: () => !!progress.nightSeen
  },
  {
    id: 'wings',
    name: 'Air Watch Wings',
    shape: 'medal',
    c: ['#4a9be0', '#e8eef4'],
    how: 'Qualify on Air Watch.',
    got: () => !!Q('air').done
  },
  {
    id: 'keys',
    name: 'Site Keys',
    shape: 'medal',
    c: ['#ff6d1f', '#2a2520'],
    how: 'Qualify on Site Control.',
    got: () => !!Q('site').done
  },
  {
    id: 'field',
    name: 'Outstation Flash',
    shape: 'medal',
    c: ['#e8e8e8', '#4a6fa8'],
    how: 'Qualify on Outstations.',
    got: () => !!Q('out').done
  },
  {
    id: 'star',
    name: 'Command Star',
    shape: 'medal',
    c: ['#c9372c', '#e8b04a'],
    how: 'Qualify on Site Command.',
    got: () => !!Q('cmd').done
  },
  {
    id: 'dive',
    name: 'Diver’s Helmet',
    shape: 'medal',
    c: ['#1f6f7a', '#e0d2a8'],
    how: 'Qualify on Survey Control.',
    got: () => !!Q('kes').done
  },
  {
    id: 'field',
    name: 'Field Boots',
    shape: 'pin',
    c: ['#8a6a3a', '#e0d2a8'],
    how: 'Look at all three places on the VANTA-3 field trip.',
    got: () => (progress.trip?.seen || []).length >= 3
  },
  {
    id: 'power',
    name: 'Lights On',
    shape: 'coin',
    c: ['#f2c94c', '#2a2520'],
    how: 'Restore the site mains yourself after a blackout.',
    got: () => !!progress.mainsFixed
  },
  {
    id: 'closure',
    name: 'Case Closed',
    shape: 'coin',
    c: ['#e8b04a', '#2a2520'],
    how: 'File your conclusions in Case Closure.',
    got: () => !!(progress.closure && progress.closure.at && !progress.closure.editing)
  }
];
