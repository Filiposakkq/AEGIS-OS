// Secure phone (js/ops.js): calls that come in on their own, what people say when you call them,
// and the printing rules.
// Call: who (person id, or op478), on (story event: start, open:ID, unlock:ID, theory:ID, infraction:N),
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
    on: 'infraction:1',
    wait: 8,
    lines: [
      ['them', 'Quill. You locked your workstation with classified paper outside a container.'],
      ['them', "It's logged as an infraction against your badge. One is a lesson. Three is a debrief."],
      ['them', 'Shred what you can, burn-bag the rest, seal the bag. Then lock.']
    ],
    vm: 'Quill, Security. You left classified paper out when you locked. That is an infraction. Shred it or bag it, then lock.'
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
