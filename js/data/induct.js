// Data for js/induct.js: induction day, the first shift of a new operator at K-17.
// Officer D. Quill (Security Office) walks you through it. Each step issues the apps it needs.
// A browser with saved progress never sees it; tests set localStorage 'aegis-induct' to 'skip'.

const INDUCT_FRESH = (() => {
  try {
    return !localStorage.getItem('aegis-os-progress-v1') && localStorage.getItem('aegis-induct') !== 'skip';
  } catch (e) {
    return false;
  }
})();
// Issued from the start of induction, whatever the step.
const INDUCT_BASE = ['induct', 'guide', 'settings', 'notifications', 'search'];
// why: Quill's reason, in the story. how: what to do, on screen. go: [label, action] buttons.
// issue: apps issued when the step starts.
const inductSteps = [
  {
    id: 'nda',
    t: 'Sign your non-disclosure agreement',
    why: 'Nobody at K-17 sees a classified page before they sign this. It binds you for life, not for the length of your posting.',
    how: [
      'Read the five clauses below.',
      'Type your surname in the signature box, exactly as on your card.',
      'Press Sign.'
    ],
    issue: []
  },
  {
    id: 'call',
    t: 'Take the Security Office call',
    why: 'Quill briefs every new analyst by secure phone. What is said on that line is not written down anywhere else.',
    how: [
      'The Secure Phone rings within a few seconds. Press Answer.',
      'The crypto key is in your handset, so the call goes secure. Wait for the green SECURE light.',
      'Listen to the end. Missed or declined it? Play the voicemail in the Secure Phone, Voicemail tab.'
    ],
    go: [['Open Secure Phone', 'phone']],
    issue: ['phone']
  },
  {
    id: 'handbook',
    t: 'Read the conduct rules',
    why: 'Most infractions at K-17 are made in the first week, by people who had not read the rules yet.',
    how: [
      'Open the Operator Handbook: the ? in the top bar or F1 on a computer, Handbook on the phone home screen.',
      'Go to Security & conduct.',
      'Read what is automatic, what is logged and what is an infraction.'
    ],
    go: [['Open Security & conduct', 'guide:conduct']],
    issue: []
  },
  {
    id: 'brief',
    t: 'Read a cable',
    why: 'The watchfloor runs on cables: short reports from the stations on the network. You read them before anything else each shift.',
    how: ['Open Daily Brief & Cables.', 'Go to the Cables tab.', 'Open any cable marked NEW.'],
    go: [['Open Cables', 'brief:cables']],
    issue: ['brief']
  },
  {
    id: 'triage',
    t: 'Route a cable to its desk',
    why: 'Every cable belongs to one desk. A cable on the wrong desk is a report nobody reads.',
    how: [
      'In Daily Brief & Cables, open the Triage tab.',
      'Read the cable at the top: the station and subject tell you who owns it.',
      'Press the desk that owns it. One right answer is enough for today.'
    ],
    go: [['Open Triage', 'brief:triage']],
    issue: []
  },
  {
    id: 'readin',
    t: 'Get read in to NIGHTGLASS',
    why: 'Your clearance says how secret a record you may read. A compartment is one named secret programme on top of that, and you must be read in to it by name. Your post here comes with NIGHTGLASS: you are read in once you take its briefing.',
    how: [
      'Open the Security Office, Read-ins tab.',
      'Find NIGHTGLASS, marked BRIEFING READY, and press Start briefing.',
      'Read it, answer the questions, then sign with your operator ID: A-7742-06.'
    ],
    go: [['Open Security Office', 'security']],
    issue: ['security', 'people', 'accesslog']
  },
  {
    id: 'paper',
    t: 'Print a record, then destroy it',
    why: 'Paper is the oldest way secrets leave a building. Every page you print is counted until it is shredded, burned or locked in the safe.',
    how: [
      'Open record OP-010, the daily status of the North Relay (Archive Registry, or the button below).',
      'Press Print in its toolbar.',
      'Open Print & Burn. Collect the page from the tray, then press Shred.'
    ],
    go: [
      ['Open OP-010', 'file:OP-010'],
      ['Open Print & Burn', 'printer']
    ],
    issue: ['archive', 'explorer', 'printer']
  },
  {
    id: 'lock',
    t: 'Lock your workstation',
    why: 'An unlocked, unattended workstation is an infraction, even for a minute. Lock it every time you stand up.',
    how: [
      'On a computer press ⏻ in the top bar (or Lock in the Start menu). On the phone, pull down the status bar and tap Lock.',
      'Unlock again with your PIN (in this game any PIN works). Never type your PIN backwards: that is the duress code, and Security comes.'
    ],
    issue: []
  }
];
// Form K-4: the clauses on the agreement.
const ndaClauses = [
  'I am being given access to classified information. Unauthorised disclosure of it could cause grave damage to national security.',
  'I will not disclose it to anyone who is not cleared and read in to it, and I will not remove it from AEGIS facilities.',
  'I understand that my use of AEGIS systems is monitored and recorded, and that the Security Office reviews the record.',
  'I will report any contact with a person or entity outside the K-17 directory that seeks classified information.',
  'These duties apply for the rest of my life, after my posting ends. Breaking them may cost me my clearance and lead to prosecution.'
];
callScript.push({
  id: 'c-induct',
  who: 'quill',
  on: 'induct:call',
  wait: 4,
  lines: [
    ['them', 'Security Office, Quill. You are the new analyst on the watchfloor. Welcome to K-17.'],
    [
      'them',
      'This is a secure phone. The crypto key in your handset encrypts the call. Never talk about classified work on a line that is not secure.'
    ],
    ['you', 'Understood.'],
    [
      'them',
      'Three rules, and you will last longer than the last analyst. One: everything you do here is logged, and I read the log.'
    ],
    ['them', 'Two: paper leaves the printer and goes into a shredder or a safe before you lock up. No exceptions.'],
    [
      'them',
      'Three: you only discuss a compartment with someone read in to it. The Personnel Directory tells you who is.'
    ],
    ['you', 'And if I am not sure?'],
    ['them', 'Then you ask me. Read the conduct section of the Handbook before you touch anything else.']
  ],
  vm: 'Quill, Security Office. You missed your induction call. The rules are in the Handbook, in the conduct section. Read them today.'
});
storyMessages.push({
  id: 's-induct',
  on: 'induct:done',
  wait: 6,
  msg: [
    'SECURITY',
    'Your induction',
    'AE-021',
    'Induction complete. You hold the core apps; the rest come as you earn them. Two things nobody tells new analysts: the clocks here disagree with each other, and the door to room 4-11 opens on its own. Report both if you see them. Do not go looking. — D. Quill'
  ]
});
// Timea introduces herself once induction ends, whether it was finished or skipped.
storyMessages.push({
  id: 's-timea-hi',
  on: 'induct:end',
  wait: 45,
  msg: [
    'WATCHFLOOR',
    'Hi from the next desk',
    'AE-021',
    "Hi, I'm Timea, the next desk over. Quill is strict but fair, and Voss is nicer than she sounds. If you get stuck on anything, ring me from the Secure Phone contacts. I've been here three years; I know where things are. — Timea"
  ]
});
