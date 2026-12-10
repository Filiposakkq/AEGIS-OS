// Progression (js/ladder.js): which apps are issued when, and the duty grade ladder.
// Case rank (ranks in js/data/extras.js) is the main ladder: it moves the investigation on.
// Duty grade is the second: one grade per facility desk you qualify on, each desk after the one before.
// Clearance is the third axis: read-ins at the Security Office open compartments, and some apps need one.

// Apps not listed here are issued from the start (after induction).
// rank: case rank index. desk: issued once that desk's qualification can start (rank, earlier desk, read-in).
// comp: needs a read-in. stage: appears with the story (sealed records restored); never explained in advance.
// story: also issued, whatever the rank, once this many sealed records are restored (the story needs it then).
// after: issued only once this many sealed records are restored, so ANALYST does not hand out ten apps at once.
const APP_ISSUE = {
  imagery: { rank: 1 },
  compare: { rank: 1 },
  signals: { rank: 1 },
  satellite: { rank: 1, after: 1 },
  map: { rank: 1, after: 1 },
  feed: { rank: 1, after: 1 },
  doors: { rank: 1, after: 2 },
  hardware: { rank: 1, after: 2 },
  server: { rank: 1, after: 2 },
  taskman: { rank: 1, after: 2 },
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
  'The Directorate runs from numbered nodes: K-17 is the northern one (the archive, the compute hall, the watchfloor), K-12 is the analysis centre in the south, K-09 a small relay between them. You are an analyst from K-12, seconded to K-17 for this audit. You have never worked here and owe the site nothing: fresh eyes, which is why you were picked. You answer to H. Arendt of the Independent Review, not to the site: the Review checks K-17 from outside its chain of command and reports to the Inspector General. The site still trains you, issues your desks and keeps you safe (Quill, Security Office).';

// added once Timea has told you (js/world.js spyOut)
const WHO_SECRET =
  'What Arendt does not know: you are a Board officer under cover. The Board, above the Directorate and on no list, wrote your K-12 file so Arendt would pick you, and sent you to find who is leaking channel 03. Timea is your backup.';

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
    id: 'escort',
    name: 'Top Cover',
    shape: 'pin',
    c: ['#4a9be0', '#1c2a3a'],
    how: 'Bring REACH 41 in under escort on Air Watch.',
    got: () => !!progress.radar?.feats?.escort
  },
  {
    id: 'cleanwatch',
    name: 'Clean Watch',
    shape: 'coin',
    c: ['#57c878', '#14301e'],
    how: 'Hand over an Air Watch with eight or more tracks decided and an A grade.',
    got: () => !!progress.radar?.feats?.clean
  },
  {
    id: 'smuggler',
    name: 'Low and Dark',
    shape: 'pin',
    c: ['#c98a3a', '#2a1c0e'],
    how: 'Catch a smuggler on Air Watch: force it down, or mark its strip for the police.',
    got: () => !!progress.radar?.feats?.smuggle
  },
  {
    id: 'runway',
    name: 'Runway 27',
    shape: 'coin',
    c: ['#e8eef4', '#2b3440'],
    how: 'Hand over an Air Watch with three or more landings and no runway mistakes.',
    got: () => !!progress.radar?.feats?.rwy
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
    id: 'siteclean',
    name: 'Clean Shift',
    shape: 'coin',
    c: ['#ff6d1f', '#2a1a10'],
    how: 'Hand back Site Control after eight or more calls with an A grade.',
    got: () => !!progress.site?.feats?.clean
  },
  {
    id: 'sitedock',
    name: 'Caught at the Dock',
    shape: 'pin',
    c: ['#e0574a', '#2a1412'],
    how: 'Have Security catch an intruder from the loading dock before they reach a room.',
    got: () => !!progress.site?.feats?.dock
  },
  {
    id: 'siteshed',
    name: 'Load Shed',
    shape: 'pin',
    c: ['#ffd34d', '#2a2410'],
    how: 'Keep an overloaded generator up by shedding the right feeders on Site Control.',
    got: () => !!progress.site?.feats?.shed
  },
  {
    id: 'sitedesk',
    name: 'Front Desk',
    shape: 'coin',
    c: ['#e8e8e8', '#3a3530'],
    how: 'Hand back Site Control after five or more badge desk calls, all right.',
    got: () => !!progress.site?.feats?.desk
  },
  {
    id: 'flash',
    name: 'Outstation Flash',
    shape: 'medal',
    c: ['#e8e8e8', '#4a6fa8'],
    how: 'Qualify on Outstations.',
    got: () => !!Q('out').done
  },
  {
    id: 'outclean',
    name: 'Clean Night',
    shape: 'coin',
    c: ['#8cc8ff', '#14202c'],
    how: 'Hand back Outstations after eight or more calls with an A grade.',
    got: () => !!progress.out?.feats?.clean
  },
  {
    id: 'outjam',
    name: 'Foxhunter',
    shape: 'pin',
    c: ['#e8705a', '#2a1412'],
    how: 'Find a jammer on the North Relay with the direction finder and report it.',
    got: () => !!progress.out?.feats?.jam
  },
  {
    id: 'outxwind',
    name: 'Crosswind',
    shape: 'pin',
    c: ['#ff9f43', '#2a1c0e'],
    how: 'Bring the alert pair home on runway 04/22.',
    got: () => !!progress.out?.feats?.xwind
  },
  {
    id: 'outturn',
    name: 'Quick Turn',
    shape: 'coin',
    c: ['#7fd18b', '#14301e'],
    how: 'Turn ALERT 1 round (fuel, then weapons) within a minute of it landing.',
    got: () => !!progress.out?.feats?.turn
  },
  {
    id: 'cmdclean',
    name: 'Clear Head',
    shape: 'coin',
    c: ['#f2c14e', '#2c2410'],
    how: 'Hand back Site Command after eight or more calls with an A grade.',
    got: () => !!progress.cmd?.feats?.clean
  },
  {
    id: 'cmdevac',
    name: 'All Out',
    shape: 'pin',
    c: ['#5fd39a', '#10261a'],
    how: 'Evacuate the site on a live shift with every door right and the missing name to the fire service.',
    got: () => !!progress.cmd?.feats?.evac
  },
  {
    id: 'cmdcall',
    name: 'Keep Them Talking',
    shape: 'pin',
    c: ['#e8705a', '#2a1412'],
    how: 'On a threat call ask where, when and what it looks like, then get everyone out safely.',
    got: () => !!progress.cmd?.feats?.call
  },
  {
    id: 'cmdpaper',
    name: 'Paper Trail',
    shape: 'coin',
    c: ['#c9d4db', '#1a2329'],
    how: 'File three accurate incident write-ups in one shift.',
    got: () => !!progress.cmd?.feats?.paper
  },
  {
    id: 'kesclean',
    name: 'Calm Sea',
    shape: 'coin',
    c: ['#5fb8e8', '#0f2230'],
    how: 'Hand back Survey Control after eight or more calls with an A grade.',
    got: () => !!progress.kes?.feats?.clean
  },
  {
    id: 'kesfly',
    name: 'Steady Pilot',
    shape: 'pin',
    c: ['#f2c14e', '#2c2410'],
    how: 'Fly a live survey run to the ring and take the picture without touching the seabed.',
    got: () => !!progress.kes?.feats?.fly
  },
  {
    id: 'kessnag',
    name: 'Slack Hand',
    shape: 'pin',
    c: ['#9fb3bf', '#1a2329'],
    how: 'Free a snagged tether on a live shift before the tension passes half.',
    got: () => !!progress.kes?.feats?.snag
  },
  {
    id: 'kessonar',
    name: 'Shadow Reader',
    shape: 'coin',
    c: ['#ffe3a3', '#3b2a12'],
    how: 'Find the lost frame on sonar without wasting a pass on lane 1.',
    got: () => !!progress.kes?.feats?.sonar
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
    id: 'incstorm',
    name: 'Storm Night',
    shape: 'medal',
    c: ['#3a5a7a', '#e8e2d4'],
    how: 'Handle every station’s part of a live storm night.',
    got: () => incClean('storm')
  },
  {
    id: 'incevac',
    name: 'Everyone Counted',
    shape: 'medal',
    c: ['#a83a2a', '#f2e6c8'],
    how: 'Handle a live evacuation with Site Control finding the missing person.',
    got: () => incClean('evac')
  },
  {
    id: 'incchase',
    name: 'Doors Shut',
    shape: 'medal',
    c: ['#2b2a28', '#e8705a'],
    how: 'Catch a live intruder with Site Control and a Site Command lockdown.',
    got: () => incClean('chase')
  },
  {
    id: 'increlay',
    name: 'Eyes Back',
    shape: 'medal',
    c: ['#2a4a3a', '#9fd3b0'],
    how: 'Find the jammer and keep SKATE-4 safe while KESTREL is blind.',
    got: () => incClean('relay')
  },
  {
    id: 'incblackout',
    name: 'Dark Hours',
    shape: 'medal',
    c: ['#1a1a2a', '#f2c14e'],
    how: 'Handle every part of the Act 2 blackout.',
    got: () => incClean('blackout')
  },
  {
    id: 'incch03',
    name: 'Line Owner',
    shape: 'medal',
    c: ['#3a2a4a', '#c9b8e8'],
    how: 'Trace channel 03 with Hall C shut and the watch clean.',
    got: () => incClean('ch03')
  },
  {
    id: 'incfinal',
    name: 'Last Watch',
    shape: 'medal',
    c: ['#0d2a3a', '#e8e2d4'],
    how: 'Every station holds through the switch-off, and SKATE-4 holds outside module C.',
    got: () => incClean('final')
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
  },
  // story keepsakes, mentor gifts (high trust) and secret items: shape 'item' draws m.art paths; note shows once earned
  {
    id: 'reel',
    name: 'Annex Reel',
    shape: 'item',
    c: ['#3a3633', '#c9a24a'],
    art: ['M20 4a16 16 0 1 1-.1 0z', 'M20 14a6 6 0 1 1-.1 0z'],
    how: 'Find the message under the channel 03 carrier.',
    note: 'A spare reel from the tape store. Nobody asked for it back.',
    got: () => (progress.tapes || []).includes('r131h')
  },
  {
    id: 'photo',
    name: 'Hale’s Photograph',
    shape: 'item',
    c: ['#e8e2d4', '#4a5a6a'],
    art: ['M6 8h28v26H6z', 'M9 11h22v17H9z'],
    how: 'Restore Hale’s personal log.',
    note: 'NIGHTGLASS station, 1984. Hale is the one not smiling.',
    got: () => stage() >= 2
  },
  {
    id: 'patch',
    name: 'Kade’s Flight Patch',
    shape: 'item',
    c: ['#2b4a7a', '#e8b04a'],
    art: ['M20 5l14 8v14l-14 8-14-8V13z', 'M20 12l8 5v6l-8 5-8-5v-6z'],
    how: 'Earn O. Kade’s trust (a mentor gift, or a warm farewell).',
    note: 'Off Kade’s own jacket. “Do not make me regret it.”',
    got: () => trustOf('kade') >= 4 || progress.refs?.kade === 'warm'
  },
  {
    id: 'rule',
    name: 'Varga’s Slide Rule',
    shape: 'item',
    c: ['#d8cfb8', '#3a3633'],
    art: ['M3 15h34v10H3z', 'M3 19h34v2H3z'],
    how: 'Earn Dr. Varga’s trust (a mentor gift, or a warm farewell).',
    note: 'Varga sized the K-17 mains with it in 2009.',
    got: () => trustOf('varga') >= 4 || progress.refs?.varga === 'warm'
  },
  {
    id: 'watch',
    name: 'Sato’s Dive Watch',
    shape: 'item',
    c: ['#1f2a2a', '#4ad0c0'],
    art: ['M15 2h10v36H15z', 'M20 9a11 11 0 1 1-.1 0z'],
    how: 'Earn E. Sato’s trust (a mentor gift, or a warm farewell).',
    note: 'Rated to 3,000 m. Sato’s spare. Still on SKATE-4 time.',
    got: () => trustOf('sato') >= 4 || progress.refs?.sato === 'warm'
  },
  {
    id: 'roster',
    name: 'Petrov’s Night Roster',
    shape: 'item',
    c: ['#e8e2d4', '#2b2a28'],
    art: ['M8 4h24v32H8z', 'M12 10h16v2H12zM12 16h16v2H12zM12 22h16v2H12zM12 28h10v2H12z'],
    how: 'A warm farewell from your Site Command mentor.',
    note: 'Every name that ever stood the K-17 night watch. Yours is at the bottom.',
    got: () => progress.refs?.petrov === 'warm'
  },
  {
    id: 'lanyard',
    name: 'Quill’s Old Lanyard',
    shape: 'item',
    c: ['#8a2b2b', '#c8c6c3'],
    art: ['M12 2l8 18 8-18', 'M14 20h12v16H14z'],
    how: 'A warm farewell from your Site Command mentor.',
    note: 'A Security Office lanyard. It opens nothing now, which is the point.',
    got: () => progress.refs?.quill === 'warm'
  },
  {
    id: 'thermos',
    name: 'Petrov’s Thermos',
    shape: 'item',
    c: ['#7a2b2b', '#c8c6c3'],
    art: ['M14 4h12v5H14z', 'M12 9h16v28H12z'],
    how: 'A gift from the night shift. Classified.',
    note: 'Petrov’s. Still warm. Night shifts are long.',
    got: () => progress.spy === 'confront'
  },
  {
    id: 'envelope',
    name: 'Sealed Envelope',
    shape: 'item',
    c: ['#d8cfb8', '#8a6a3a'],
    art: ['M5 10h30v20H5z', 'M5 10l15 11 15-11z'],
    how: 'Classified.',
    note: 'Left on your desk. No sender. Your own handwriting on the flap: not yet.',
    got: () => progress.got.includes('spy-pay')
  },
  {
    id: 'badge2',
    name: 'Second Badge',
    shape: 'item',
    c: ['#e8e2d4', '#2b2a28'],
    art: ['M10 4h20v32H10z', 'M14 9h12v11H14z'],
    how: 'Classified.',
    note: 'Your other badge. No site, no node, one word: BOARD. Timea kept it for you.',
    got: () => progress.got.includes('spy-reveal')
  },
  {
    id: 'polaroid',
    name: 'Polaroid, 11 Minutes Ahead',
    shape: 'item',
    c: ['#f2efe8', '#2a3a4a'],
    art: ['M8 4h24v32H8z', 'M11 7h18v19H11z'],
    how: 'Classified.',
    note: 'Your own terminal, photographed from behind. The timestamp is eleven minutes ahead.',
    got: () => stage() >= 3
  },
  {
    id: 'key411',
    name: 'Key to 4-11',
    shape: 'item',
    c: ['#c9a24a', '#7a5a1a'],
    art: ['M5 20a7 7 0 1 1 14 0 7 7 0 1 1-14 0z', 'M18 18h17v4h-3v5h-3v-5H18z'],
    how: 'Classified.',
    note: 'Brass, unlabelled. It turns the lock on room 4-11.',
    got: () => stage() >= 4
  }
];
