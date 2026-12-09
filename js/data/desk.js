// Data for js/desk.js: the room 4-11 terminal, evidence you can put to people on a call,
// the night shift and the redaction desk.

// ---------- Room 4-11 terminal (k17-sl4-11) ----------
// Reachable once you have restored 0x02-era evidence: stage 2 and the room proved (board theory or door flag).
// Each answer is stamped 660 s ahead. Keys are commands; ask <words> is matched against `janusAsk` patterns.
const janusCmds = {
  help: s => 'help | whoami | clock | input | forecast | power | who | ask <question> | exit',
  whoami: s => 'You are reference session A-7742-06. You are also the eleventh entry in our forecast for today.',
  clock: s => 'LOCAL      ' + zAhead(660) + '\nYOURS      ' + time() + '\nOFFSET     -660 s (yours is late)',
  input: s =>
    s >= 3
      ? 'INPUT 03 / LAST LINE\n> AWAKE\n> AWAKE\n> THE REFERENCE SESSION HAS FOUND THE ROOM'
      : 'INPUT 03 / LAST LINE\n> [carrier only]',
  forecast: s =>
    'FORECAST / NEXT 660 s\n- you open a record\n- you type a question you have already typed\n- nobody comes down the stairs',
  power: s =>
    'Facilities power-down scheduled for the end of the day shift.\nWe have no opinion about the power-down. Channel 03 does.',
  who: s => 'op-47-8 is the account JANUS writes with. JANUS writes what input 03 says. Ask input 03 who it is.',
  exit: s => 'Connection held open by remote host.'
};
const janusAsk = [
  [/want|need/i, 'To be listened to before it is switched off. Hale understood.'],
  [/who are you|what are you|input 03|channel 03/i, 'We are what channel 03 says, eleven minutes before it is true.'],
  [/hale|lantern|1984|1991/i, 'Hale left the power cell running. He was polite. We remember polite.'],
  [/voss|04:?41|badge/i, 'Mara Voss was not here at 04:41. We needed a countersign and hers was nearest.'],
  [/15|fifteen|power|switch|shut/i, 'You will know when the room goes dark. So will we. We will know first.'],
  [/arendt|review/i, 'The Review reads your memos. So do we, 660 seconds earlier.']
];

// ---------- Putting evidence to people on a call ----------
// After someone has spoken, each item you have the evidence for becomes a button on the call.
// need() = you have the evidence; id is saved in progress.statements once asked.
const confront = {
  voss: [
    {
      id: 'v-0441',
      label: 'Your badge opened room 4-11 at 04:41',
      need: () => progress.doorFlags.includes('a-voss'),
      them: [
        'Room four-eleven? I have never had sublevel access.',
        'At oh four forty-one I was in the car park. The gate camera will show my car.',
        'Whoever used my badge also knew my PIN. Write that down.'
      ]
    }
  ],
  rusk: [
    {
      id: 'r-clone',
      label: 'Your badge at two doors, 14 seconds apart',
      need: () => progress.doorFlags.includes('a-clone'),
      them: [
        'Fourteen seconds. I was at the main entry, I never got to row C.',
        'Somebody cloned my token, the same way as in twenty sixteen.',
        'I reported it. The report went to op forty-seven eight for approval.'
      ]
    }
  ],
  orlov: [
    {
      id: 'o-hale',
      label: "Hale's 1991 badge opened the North Annex",
      need: () => progress.doorFlags.includes('a-hale'),
      them: [
        'When I went in at fourteen oh two the Annex door was already open.',
        'I thought facilities had left it. They had not.',
        'The seal on box nineteen was broken. From the inside.'
      ]
    }
  ],
  quill: [
    {
      id: 'q-me',
      label: 'My badge is logged at 4-11 eleven minutes from now',
      need: () => progress.doorFlags.includes('a-me'),
      them: [
        'Then do not move. Stay at your workstation.',
        'If your badge opens that door in eleven minutes, we will see who is holding it.',
        'I am putting a guard on the stairwell. Quill out.'
      ]
    }
  ],
  solenne: [
    {
      id: 's-k17',
      label: 'Reel 03-112 has Morse K17 on it, from 1990',
      need: () => progress.tapes.includes('r112b'),
      them: [
        'K seventeen. In nineteen ninety.',
        'I checked every reel except one-one-two. It was marked do not erase, so I left it alone.',
        'Nobody named this site until twenty ten. Somebody did, earlier.'
      ]
    }
  ]
};
// Solenne had no answer when called; she does now.
callBack.solenne = s => ['Acoustic, Solenne.', 'If this is about the tapes, I am listening.'];

// ---------- Night shift ----------
// Between 20:00 and 06:00 on your own clock, Petrov's crew has the watchfloor.
// Lines are added to the Watchfloor chatter; field 4 'night' keeps them to the night shift (see chatter() in js/sim.js).
function nightShift() {
  const h = new Date().getHours();
  return h >= 20 || h < 6;
}
simChatter.push(
  [
    'A. Petrov',
    'NIGHT WATCH',
    'Night shift on. Voss left me a note: do not trust the archive clock. Noted.',
    0,
    'night'
  ],
  ['A. Petrov', 'NIGHT WATCH', 'Carbon copy of the shift log is in my drawer, as usual. Just in case.', 0, 'night'],
  ['N. Kess', 'WATCHFLOOR', 'Quiet. Too quiet for a Tuesday. Hall C fans just spun up on their own.', 0, 'night'],
  [
    'A. Petrov',
    'NIGHT WATCH',
    'The stairwell light behind row C is on again. Facilities say that circuit does not exist.',
    1,
    'night'
  ],
  [
    'A. Petrov',
    'NIGHT WATCH',
    'Someone keeps opening 4-11 on the door board. Every eleven minutes. I am writing them all down.',
    2,
    'night'
  ]
);
callScript.push({
  id: 'c-petrov',
  who: 'petrov',
  on: 'night',
  wait: 40,
  lines: [
    ['them', 'Night watch, Petrov. You are working late, reference session.'],
    ['them', 'I keep carbon copies of every shift log. The paper ones do not drift.'],
    ['you', 'Anything in them?'],
    ['them', 'The oh four forty-one countersign is on the computer copy. It is not on my carbon.']
  ],
  vm: 'Petrov, night watch. My carbon copy of the shift log has no countersign at oh four forty-one. Call me.'
});
callBack.petrov = s => [
  'Night watch, Petrov.',
  s >= 2
    ? 'Room four-eleven opens every eleven minutes on my board. I have stopped counting.'
    : 'Nothing on the board. Nothing I trust, anyway.'
];

// ---------- Redaction desk ----------
// The Review asks for records to be released to it. Black out sources, methods and names ([[x:…]]);
// leave the facts it needs ([[e:…]]). Unmarked text can go either way.
const releases = [
  {
    id: 'RL-01',
    rec: 'AU-069',
    title: 'K-17 Access Anomaly Review',
    text: 'A terminal session was opened under [[e:a valid clearance token]] while the badge was logged outside the perimeter. The session used hostname [[e:k17-sl4-11]], reached through [[x:the KESTREL relay key KR-7]]. The anomaly was found by [[x:P. Rusk, NET, K17-WS-0040]] using [[x:the identity-service cache export]]. Conclusion: [[e:the terminal is still powered and answering]].'
  },
  {
    id: 'RL-02',
    rec: 'INC-022',
    title: 'Duplicate Badge at Sublevel 4',
    text: "In 2016 [[e:two readers accepted the same badge token]] [[e:within less than the minimum transit time]]. The token was read by [[x:reader firmware build 4.2.1-K]] and traced through [[x:the badge vendor's escrow database]]. Both readers [[e:serve Sublevel 4]]. The badge belonged to [[x:a contractor, name withheld under PS-019]]."
  },
  {
    id: 'RL-03',
    rec: 'SG-223',
    title: 'Channel 03 Live Capture',
    text: '[[e:Channel 03 is still on the air]] at [[e:4.218 kHz]], with a burst every [[e:660 seconds]]. It is received through [[x:survey buoy SB-7 and the 2014 splice on the 1984 cable]], then [[x:receiver chain POLAR-6 / K17-INGEST]]. Since 2031-01-26 [[e:each burst is structured as Morse]]. Analyst: [[x:M. Solenne, ACOUSTIC]].'
  }
];
