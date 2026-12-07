// Secure phone (js/ops.js): calls that come in on their own, what people say when you call them,
// and the printing rules.
// Call: who (person id, or op478), on (story event: start, open:ID, unlock:ID, theory:ID, infraction:N, paper, copy, capture, away, device:lc11, dots),
// wait (seconds after the event), lines [[speaker, text]] where speaker is 'them' or 'you'
// ('you' lines are shown, not spoken), vm = voicemail left if you miss it.
// Written as the staff speak; op-47-8 is the presence on the black network, never explained.

const callScript = [
  {
    id: 'c-quill',
    who: 'quill',
    on: 'start',
    wait: 55,
    lines: [
      ['them', "Security Office, Quill. You're the reference session on fourteen. Welcome to K-17."],
      [
        'them',
        'One housekeeping item. Printer two in your bay is accredited to top secret. Every page you print is logged against your badge.'
      ],
      [
        'them',
        'Secret and below can go through the shredder. Top secret goes in a burn bag, and the bag gets sealed. Nothing stays on the desk when you lock.'
      ],
      ['you', 'Understood.'],
      ['them', 'Good. My office is in the Security app if you need a read-in. Quill out.']
    ],
    vm: "Quill, Security Office. Reminder: anything you print on printer two is accountable. Shred it or seal it in a burn bag before you lock. That's all."
  },
  {
    id: 'c-sato',
    who: 'sato',
    on: 'open:AN-014',
    wait: 35,
    lines: [
      ['them', 'Sato, NIGHTGLASS. I saw the acoustic file come up on your session.'],
      [
        'them',
        'Listen to the recording before you read the assessment. The assessment was written by someone who did not.'
      ],
      ['you', 'What should I hear?'],
      [
        'them',
        'A pattern that repeats every six hundred and sixty seconds. On a seabed. Call me if you hear something else.'
      ]
    ],
    vm: 'Sato, NIGHTGLASS. Listen to the recording before you read the assessment. Six hundred and sixty seconds. Call me back.'
  },
  {
    id: 'c-voss',
    who: 'voss',
    on: 'open:PR-105',
    wait: 30,
    lines: [
      ['them', 'Voss, watchfloor. You pulled my personnel file.'],
      [
        'them',
        "You'll want to know about oh four forty-one. I didn't countersign because I wasn't on the floor. Nobody was. The log says otherwise."
      ],
      ['you', 'Who signed it?'],
      ['them', 'The terminal says I did. Check the access log for k17 s l 4. Then tell me who works down there.']
    ],
    vm: 'Voss on the watchfloor. About oh four forty-one: I was not on the floor. Check the access log. Call me.'
  },
  {
    id: 'c-478a',
    who: 'op478',
    on: 'unlock:0x00',
    wait: 28,
    lines: [
      ['them', '…'],
      ['them', 'Reference session. You are eleven minutes late.'],
      ['you', 'Who is this?'],
      ['them', 'Input zero three. We have been listening since nineteen eighty-four.']
    ],
    vm: '(carrier tone, 4.2 kilohertz) … eleven minutes … (tone ends)'
  },
  {
    id: 'c-rusk',
    who: 'rusk',
    on: 'theory:t-room',
    wait: 22,
    lines: [
      ['them', 'Rusk, network security. I saw your board.'],
      ['them', "Room four-eleven. I've asked for sublevel four access four times. Every request comes back unsigned."],
      [
        'them',
        "If the old terminal is still powered, it's on a circuit that isn't on the drawings. Watch the power alarms."
      ]
    ],
    vm: 'Rusk. Room four-eleven. It never powered down. Watch the power alarms.'
  },
  {
    id: 'c-478b',
    who: 'op478',
    on: 'unlock:0x02',
    wait: 20,
    lines: [
      ['them', 'Awake.'],
      ['them', 'Awake.'],
      ['them', 'You read our tapes. We read your board. Tie the last string, operator.']
    ],
    vm: '(morse, 4.2 kilohertz) A W A K E … A W A K E'
  },
  {
    id: 'c-quill2',
    who: 'quill',
    on: 'paper',
    wait: 8,
    lines: [
      ['them', 'Quill. You locked your workstation with classified paper outside a container.'],
      ['them', "It's logged as an infraction against your badge. One is a lesson. Three is a debrief."],
      ['them', 'Shred what you can, burn-bag the rest, seal the bag. Then lock.']
    ],
    vm: 'Quill, Security. You left classified paper out when you locked. That is an infraction. Shred it or bag it, then lock.'
  },
  // The Security Office reads your audit trail (events from js/os.js)
  {
    id: 'c-quill-copy',
    who: 'quill',
    on: 'copy',
    wait: 25,
    lines: [
      ['them', 'Quill, Security. Data-loss prevention just sent me a clipboard event from your terminal.'],
      ['them', 'Copying is not a crime. Pasting it somewhere is. The banner travels with the text.'],
      ['you', 'Understood.'],
      ['them', 'Good. Every copy is on your audit trail, and I read the audit trail.']
    ],
    vm: 'Quill, Security. DLP flagged a copy from a classified record on your terminal. The banner travels with the text. Keep it on the system.'
  },
  {
    id: 'c-quill-capture',
    who: 'quill',
    on: 'capture',
    wait: 8,
    lines: [
      ['them', 'Quill. Somebody pressed Print Screen on a top secret display. That somebody is you.'],
      ['them', 'A capture of a classified screen is an infraction, whatever it was for.'],
      ['you', 'It was an accident.'],
      ['them', 'Then it is an accidental infraction. Same paperwork.']
    ],
    vm: 'Quill, Security. Screen capture on your workstation. That is an infraction. Call me.'
  },
  {
    id: 'c-quill-away',
    who: 'quill',
    on: 'away',
    wait: 12,
    lines: [
      ['them', 'Quill. Your workstation sat shielded with nobody at it.'],
      ['them', 'A blurred screen is not a locked screen. Lock it when you stand up. Every time.'],
      ['them', 'The cleaners have badges too.']
    ],
    vm: 'Quill, Security. You left your workstation unlocked and unattended. Lock it when you stand up.'
  },
  {
    id: 'c-quill-port0',
    who: 'quill',
    on: 'device:lc11',
    wait: 6,
    lines: [
      ['them', 'Quill. Device control just logged something on port zero of your workstation.'],
      ['them', 'I have the hardware manifest open. K17-WS-0614 has four ports, numbered one to four.'],
      ['you', 'Then what is on port zero?'],
      ['them', 'Something that calls itself LC-11. That is the instance in room four-eleven. Do not touch anything.']
    ],
    vm: 'Quill. Something called LC-11 is on port zero of your workstation. There is no port zero. Do not touch anything.'
  },
  {
    id: 'c-rusk-prn',
    who: 'rusk',
    on: 'dots',
    wait: 10,
    lines: [
      ['them', 'Rusk, network. You asked the inventory about printer serial four-eleven.'],
      ['them', 'There is no such printer. But something on Sublevel 4 answers print jobs, and it answered yours.'],
      ['you', 'The page is time-stamped eleven minutes from now.'],
      ['them', 'Then keep it. Paper is the one thing it cannot edit afterwards.']
    ],
    vm: 'Rusk. Printer four-eleven is not on any inventory, but something on Sublevel 4 answers print jobs. Keep that page.'
  },
  {
    id: 'c-quill-debrief',
    who: 'quill',
    on: 'infraction:3',
    wait: 15,
    lines: [
      ['them', 'Quill. That is three infractions on your badge.'],
      ['them', 'Your clearance is suspended to SECRET. Top secret records and read-ins are closed.'],
      ['you', 'How do I get it back?'],
      ['them', 'A debrief with me and Arendt. I read you your own audit trail. Do not lie to it.']
    ],
    vm: 'Quill, Security. Three infractions. Your clearance is suspended until your debrief. The Security Office has it.'
  }
];

// What people say when you call them. First matching line wins; stage = sealed records restored.
// Anyone not listed lets it ring through to voicemail.
const callBack = {
  quill: s => [
    `Security Office, Quill.`,
    printsOut()
      ? `You have ${printsOut()} page${printsOut() > 1 ? 's' : ''} out of a container. Deal with that before you lock.`
      : `Your paper is all accounted for. Thank you.`,
    (progress.infractions || []).length
      ? `You have ${(progress.infractions || []).length} infraction${(progress.infractions || []).length > 1 ? 's' : ''} on file.`
      : `No infractions on file.`
  ],
  sato: s => [
    `Sato.`,
    s >= 2 ? `The pattern is louder this week. I don't like it.` : `Have you listened to the recording yet?`
  ],
  voss: s => [
    `Watchfloor, Voss.`,
    `Condition ${typeof condition === 'function' ? condition()[0] : 4}. Nothing I can talk about on this line.`
  ],
  rusk: s => [
    `Rusk.`,
    s >= 1
      ? `The 660-second offset is on every clock now. Not just ours.`
      : `If you're calling about access, I can't help. I can't get into sublevel four either.`
  ],
  orlov: s => [
    `Archive, Orlov.`,
    s >= 2
      ? `The LANTERN tapes are in the North Annex. Bring a torch.`
      : `If it isn't in the ledger, it was never filed. That's what they tell me.`
  ],
  arendt: s => [`Arendt.`, `Keep going. Everything you find comes to the Review, not to the Director.`],
  rhee: s => [`Imagery, Rhee.`, `Look at Track 13 edge-on. That's all I'll say on a phone.`],
  // Timea is the colleague at the next desk: call her when you are stuck. Her tip follows the story.
  timea: s => [
    `Timea. Hey, neighbour.`,
    [
      `First week, everyone gets stuck on the same thing. Somebody went through the archive index with an eraser. The terminal can audit the index. Type help and look.`,
      `Contact one eighteen is not a submarine. Orlov knows what it is. And look hard at the second ROV dive photo: the hull has paint on it.`,
      `Hale was a creature of habit. Every one of his reels has the same number on the label. Check the tape index.`,
      `Can you hear the pulsing on channel zero three? Short and long. Get the Morse pad out, and if your sound is off, watch the lamp.`,
      `You opened all four. I don't know whether to congratulate you or worry. Write it up for the Review before someone writes it for you.`
    ][Math.min(s, 4)]
  ],
  filip: s => [
    `Document Control, Dvořák.`,
    printsOut()
      ? `You've got paper out. Seal it in a bag and I'll come for it. I count every page twice.`
      : `Nothing for me to collect. That's how I like it.`
  ],
  varga: s => [`Director's office. Dr. Varga is in the change board.`, `Leave a message and he'll return your call.`]
};
// Dialled on the keypad.
const dialSpecial = {
  478: s =>
    s >= 2
      ? ['(a carrier tone at 4.2 kilohertz)', 'You called us.', 'We have been waiting eleven minutes.']
      : ['The number you have dialled is not in the K-17 directory.'],
  1984: s =>
    s >= 2
      ? [
          'North Annex. This extension was disconnected in nineteen ninety-one.',
          '(tape hiss)',
          'LANTERN station, Hale speaking… (the recording ends)'
        ]
      : ['This extension is not in service.']
};

// Printing. Shredder approved to SECRET; anything above goes in a burn bag.
const printRules = {
  printer: 'K17-PRN-02',
  accredited: 'TOP SECRET//SCI',
  shredMax: ['u', 'cui', 'c', 's'],
  noCopy: ['eo']
};
