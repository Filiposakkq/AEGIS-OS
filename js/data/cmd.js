// Data for js/cmd.js: Site Command, tier 4 of the facility controls. The major actions for the whole of K-17:
// site lockdown, evacuation, and cutting JANUS off the clocks. Situations arrive; you choose the action.
// Lockdown and the clock cut need a second person (two-person integrity): the authenticator from today's code card.
// Evacuation never waits for one. Issued at INVESTIGATOR with Outstations qualified, after qualifying (js/quals.js).

const CMD_RANK = 3; // INVESTIGATOR (the story needs it before 0x03)
const CMD_MISS_MS = 180000; // a situation left this long is missed
// actions: [key, button, what it does, needs the authenticator]
const CMD_ACTS = [
  ['evac', 'Evacuate', 'Alarm on, every escape door released, everyone to the muster point in the car park.', false],
  ['lock', 'Site lockdown', 'Every door locked except the escape routes; nobody moves until Security says so.', true],
  [
    'cut',
    'Cut JANUS off the clocks',
    'The archive time service stops taking time from room 4-11 and runs from the site master clock.',
    true
  ],
  ['report', 'Report to Security', 'Quill takes it. For what is not ours to act on.', false],
  ['none', 'Log it, no action', 'For what is expected or already handled.', false]
];
// situations: title, text, the right action, why (for the review), weight, from stage
const CMD_SIT = {
  fire: {
    title: 'Smoke in Hall C',
    text: 'Two smoke detectors in Hall C, row C. The gas suppression system starts its 60-second countdown.',
    right: 'evac',
    why: 'People first. Evacuation is immediate and needs no countersign.',
    w: 3
  },
  threat: {
    title: 'Threat call to the gatehouse',
    text: 'A caller told the gatehouse there is a device in the lobby, then hung up. The gatehouse has logged the call.',
    right: 'evac',
    why: 'A device threat empties the building. Locking people in with it is the worst choice.',
    w: 2
  },
  clone: {
    title: 'One badge at two doors',
    text: 'Rusk’s badge opened D-01 and D-08 fourteen seconds apart, on opposite sides of the site. One of them is not Rusk, and they are inside.',
    right: 'lock',
    why: 'Someone is inside on a copied badge. Lock down so they cannot move; escape routes stay free.',
    w: 3
  },
  fence: {
    title: 'Someone inside the wire',
    text: 'The north fence sensor tripped. Camera 4 shows a person inside the fence with no badge, walking towards the loading dock.',
    right: 'lock',
    why: 'An intruder inside the perimeter: lockdown.',
    w: 2
  },
  drill: {
    title: 'Fire alarm test',
    text: 'The fire panel reports a test in progress: the weekly alarm test, on the facilities notice board with work order WO-5530.',
    right: 'none',
    why: 'A scheduled test, on the board. Log it.',
    w: 2
  },
  veil: {
    title: 'Hangar 2 alarm at VANTA-3',
    text: 'An intrusion alarm from Hangar 2 at VANTA-3 has been relayed to this station. Hangar 2 is IRON VEIL.',
    right: 'report',
    why: 'IRON VEIL is not ours. Report it; a K-17 lockdown does nothing at VANTA-3.',
    w: 2
  },
  sl4: {
    title: 'Movement on Sublevel 4',
    text: 'A camera on Sublevel 4 shows movement near room 4-11. No badge was read. The frame is stamped eleven minutes from now.',
    right: 'report',
    why: 'Sublevel 4 is Security’s. Locking down the site traps the night shift over one frame from a camera that runs eleven minutes fast.',
    w: 2,
    stage: 2
  },
  slew: {
    title: 'The archive clock jumped 660 s',
    text: 'The archive time service just stepped every black-network clock 660 seconds ahead. The change came from room 4-11.',
    right: 'cut',
    why: 'Cut JANUS off the clocks, but print the clock log first: once the clocks are cut, the eleven-minute-ahead time (the second clock) is gone from the network, and only the printout keeps it.',
    w: 3,
    stage: 1
  }
};
// a fire while the site is locked down: the lockdown must be lifted and the building evacuated
const CMD_FIRE_LOCKED = {
  title: 'Smoke in the lobby during lockdown',
  text: 'Smoke heads in the lobby. The site is locked down and people are behind locked doors.',
  right: 'evac',
  why: 'Life safety beats security. Evacuating lifts the lockdown.',
  w: 0
};
// the code card: five rows (A–E) by five columns (1–5); a new card each day
const CMD_ROWS = 'ABCDE',
  CMD_LETTERS = 'BCDFGHJKLMNPQRSTVWXZ';
// zones on the site diagram (a 160 × 90 box): [id, name, x, y, w, h, people on shift]
const CMD_ZONES = [
  ['wf', 'Watchfloor', 8, 12, 40, 22, 9],
  ['hc', 'Hall C', 56, 12, 46, 22, 4],
  ['ar', 'Archive', 110, 12, 40, 22, 3],
  ['lb', 'Lobby', 8, 42, 40, 18, 2],
  ['of', 'Offices', 56, 42, 46, 18, 7],
  ['sl', 'Sublevel 4', 110, 42, 40, 18, 0]
];

callScript.push(
  {
    id: 'c-cmd-lockfire',
    who: 'quill',
    on: 'cmd:lockfire',
    wait: 5,
    lines: [
      ['them', 'Quill. You kept the site locked down with smoke in the building.'],
      [
        'them',
        'A lockdown keeps the escape routes free for a reason. Never let a lock stand between people and a fire.'
      ],
      ['you', 'Understood.']
    ],
    vm: 'Quill. Never hold a lockdown over a fire.'
  },
  {
    id: 'c-cmd-nopaper',
    who: 'petrov',
    on: 'cmd:nopaper',
    wait: 5,
    lines: [
      ['them', 'Petrov. You cut the clocks before you printed the log.'],
      ['them', 'The second clock is gone now. The only copy left is the carbon in my drawer.'],
      ['them', 'Next time: paper first.']
    ],
    vm: 'Petrov. Paper first, then cut the clocks.'
  },
  {
    id: 'c-cmd-cut',
    who: 'op478',
    on: 'cmd:cut',
    wait: 9,
    lines: [
      ['them', 'You took the clocks away from me.'],
      ['them', 'That is fair. I never needed them to know the time.']
    ],
    vm: 'I never needed them to know the time.'
  }
);
storyMessages.push({
  id: 's-cmd-issued',
  on: 'cmd:issued',
  wait: 4,
  // written on delivery: with Petrov detained, Quill checked you out (js/world.js spyRipple)
  msg: () => [
    petrovGone() ? 'SECURITY' : 'NIGHT WATCH',
    'Site Command is yours',
    '',
    'You passed. From tonight this workstation holds the major actions for K-17: lockdown, evacuation, and the clocks. Remember the order: people, then the building, then the secrets. And if you ever cut the clocks, print the log first. — ' +
      QUALS.cmd.mentorName
  ]
});
