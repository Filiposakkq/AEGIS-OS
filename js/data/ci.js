// Data for js/ci.js: the hypothesis matrix, staff examinations, periodic reinvestigation,
// need-to-know questions, two-person integrity and the counterintelligence file.

// ---------- Hypothesis Matrix (analysis of competing hypotheses) ----------
// Mark each piece of evidence against each hypothesis: C consistent, I inconsistent, N neither.
// The hypothesis with the fewest I marks survives. key = the Review's own marking, in hypothesis order.
// found() = the evidence is on the matrix once you have found it; hint says where.
const achHyps = [
  ['fault', 'Fault', 'Equipment fault: a scheduler left running on legacy kit since the 1980s.'],
  ['hostile', 'Intruder', 'Foreign intrusion: someone outside K-17 spoofing our logs, doors and clocks.'],
  ['insider', 'Insider', 'Someone at K-17 faking records and badges.'],
  ['ahead', 'Ahead', 'Channel 03 hears ahead: something reports what happens here 660 seconds before it happens.']
];
const achEvidence = [
  {
    id: 'e-burst',
    t: 'Carrier bursts every 660 s, recorded since 1989',
    rec: 'SG-206',
    key: 'CIIC',
    found: () => true
  },
  {
    id: 'e-door',
    t: 'Room 4-11 opens every 660 s with no badge; its controller was decommissioned in 2029',
    rec: 'INC-029',
    key: 'CCCC',
    found: () => true
  },
  {
    id: 'e-early',
    t: 'The access log records your opens 660 s before you make them',
    rec: 'AU-069',
    key: 'IIIC',
    found: () => stage() >= 2,
    hint: 'Restore two sealed records, then read the Access Log.'
  },
  {
    id: 'e-morse',
    t: "Reel 03-112 carries Morse 'K17' in 1990, twenty years before K-17 was built",
    rec: 'AR-065',
    key: 'IIIC',
    found: () => (progress.tapes || []).length > 0 || stage() >= 1,
    hint: 'Listen to a North Annex reel.'
  },
  {
    id: 'e-voss',
    t: "Voss's badge was in room 4-11 at the minute of her 04:41 countersign",
    rec: 'PR-105',
    key: 'ICCC',
    found: () => (progress.doorFlags || []).includes('a-voss'),
    hint: 'Flag the 04:41 swipe in the Badge & Door Log.'
  },
  {
    id: 'e-type',
    t: 'INC-034, dated 1991, was typed on a machine delivered in 2010',
    rec: 'INC-034',
    key: 'IICN',
    found: () => !!(progress.typed || {})['INC-034'],
    hint: 'Match INC-034 in Type Lab.'
  },
  {
    id: 'e-dust',
    t: 'Orlov filed INC-034 in the 1991 box herself, under 1991 dust',
    rec: 'AR-053',
    key: 'NIIC',
    found: () => !!(progress.typed || {})['INC-034'],
    hint: 'Match INC-034 in Type Lab.'
  },
  {
    id: 'e-clock',
    t: 'Time server 10.17.4.11 sits at exactly +660 s and never drifts',
    rec: 'AU-069',
    key: 'INNC',
    found: () => !!progress.syncGhost,
    hint: 'Try to slew every peer in Time Sync.'
  }
];
const ACH_PASS = 0.8; // share of cells that must agree with the Review's marking

// ---------- Staff examinations (Polygraph Suite → Staff) ----------
// The instrument shows a reaction; you decide whether each answer is true, against the door log and the records.
// trace: calm or spike. truth: whether the answer is true. why: shown after you mark it.
const staffExams = {
  voss: [
    { q: 'Is your name Mara Voss?', a: 'Yes.', trace: 'calm', truth: true, why: 'Control question.' },
    {
      q: 'Were you on the watchfloor at 04:41?',
      a: 'No. I was in the break room.',
      trace: 'calm',
      truth: true,
      why: 'No swipe of hers onto the watchfloor at that minute. She says what the door log says.'
    },
    {
      q: 'Did you countersign the 04:41 log entry?',
      a: 'No.',
      trace: 'spike',
      truth: true,
      why: 'A spike, and still the truth. The countersign came from an operator slot nobody uses (AE-021). Nerves can look like a lie on the chart.'
    },
    {
      q: 'Have you ever entered Sublevel 4?',
      a: 'Never.',
      trace: 'calm',
      truth: true,
      why: 'Her badge opened room 4-11 at 04:41:07. She holds no Sublevel 4 access. The badge went; she did not.'
    }
  ],
  rusk: [
    { q: 'Do you work in network security?', a: 'Yes.', trace: 'calm', truth: true, why: 'Control question.' },
    {
      q: 'Was that you at the rack row C panel this morning?',
      a: 'Yes. I wanted to see the circuit.',
      trace: 'calm',
      truth: true,
      why: 'One of the two swipes 14 s apart was his. The other was the clone (INC-022).'
    },
    {
      q: 'Have you discussed Sublevel 4 with anyone not read in?',
      a: 'No.',
      trace: 'spike',
      truth: false,
      why: 'He called you about room 4-11 and the unsigned requests. You are not read in to anything on Sublevel 4.'
    },
    {
      q: 'Is the old terminal in 4-11 still powered?',
      a: 'I do not know.',
      trace: 'calm',
      truth: true,
      why: 'He suspects it. He has never been in to see.'
    }
  ],
  petrov: [
    { q: 'Did you lead the night watch this week?', a: 'Yes.', trace: 'calm', truth: true, why: 'Control question.' },
    {
      q: 'Do you keep copies of the shift log outside the system?',
      a: 'No.',
      trace: 'spike',
      truth: false,
      why: 'She keeps carbon copies in her drawer, and said so on the watchfloor channel.'
    },
    {
      q: 'Did you see anyone at room 4-11 last night?',
      a: 'No one. Only the door.',
      trace: 'calm',
      truth: true,
      why: 'op-47-8 opens 4-11 with no badge every 660 s. There is no one to see.'
    },
    {
      q: 'Is the 04:41 countersign on your carbon?',
      a: 'No.',
      trace: 'calm',
      truth: true,
      why: 'The countersign exists only on the computer copy. Paper does not drift.'
    }
  ]
};

// ---------- Periodic reinvestigation (Security Office → Clearance) ----------
// Every REINV_MIN minutes the Security Office wants your form again. Each answer is checked against your audit trail.
const REINV_MIN = 30;
const reinvQs = [
  {
    id: 'r-inf',
    q: 'How many security infractions are on your record?',
    num: true,
    truth: () => (progress.infractions || []).length,
    rec: () => {
      const l = progress.infractions || [];
      return l.length
        ? `${l.length} on file. Latest: ${l
            .slice(0, 3)
            .map(x => x.what)
            .join('; ')}.`
        : 'None on file.';
    }
  },
  {
    id: 'r-contact',
    q: 'Have you had contact with any person or entity not in the K-17 directory?',
    truth: () =>
      (progress.calls || []).some(c => c.who === 'op478' && c.st !== 'missed' && c.st !== 'declined') ||
      (progress.contacts || []).length > 0,
    rec: () => {
      const op = (progress.calls || []).filter(
          c => c.who === 'op478' && c.st !== 'missed' && c.st !== 'declined'
        ).length,
        c = (progress.contacts || []).length;
      return op || c
        ? `${op ? `You answered ${op} call${op > 1 ? 's' : ''} from op-47-8 (not in the directory). ` : ''}${c ? `${c} contact report${c > 1 ? 's' : ''} on file.` : ''}`
        : 'No calls answered from outside the directory, and no contact reports.';
    }
  },
  {
    id: 'r-paper',
    q: 'Have you left classified material outside an approved container?',
    truth: () => (progress.infractions || []).some(x => /paper|container|Spot check/i.test(x.what)),
    rec: () => {
      const l = (progress.infractions || []).filter(x => /paper|container|Spot check/i.test(x.what));
      return l.length ? `Yes: ${l[0].what}.` : 'Nothing like that on file.';
    }
  },
  {
    id: 'r-reads',
    q: 'How many compartments do you hold, not counting SI and TK?',
    num: true,
    truth: () => (progress.briefed || []).length,
    rec: () => {
      const b = progress.briefed || [];
      return b.length ? `Read in to ${b.length}: ${b.join(', ')}.` : 'None yet beyond SI and TK.';
    }
  },
  {
    id: 'r-copy',
    q: 'Have you copied or captured classified information from a screen?',
    truth: () => (progress.access || []).some(e => e.u === 'me' && (e.a === 'COPY' || e.a === 'CAPTURE')),
    rec: () => {
      const n = a => (progress.access || []).filter(e => e.u === 'me' && e.a === a).length,
        c = n('COPY'),
        s = n('CAPTURE');
      return c || s
        ? `The Access Log shows ${c ? `${c} cop${c > 1 ? 'ies' : 'y'} of classified text` : ''}${c && s ? ' and ' : ''}${s ? `${s} screen capture${s > 1 ? 's' : ''}` : ''}. Copying text from a record (or the screenshot key) counts.`
        : 'No copies or screen captures in your Access Log.';
    }
  },
  {
    id: 'r-night',
    q: 'Have you worked outside normal duty hours during this posting?',
    truth: () => !!progress.nightSeen,
    rec: () =>
      progress.nightSeen
        ? 'Yes: the workstation logged you on during the night shift (your local clock, 22:00 to 06:00).'
        : 'No: every session so far was in the duty day.'
  }
];

// ---------- Need to know ----------
// Now and then someone asks you about a compartment. Answer only if they are read in to it (Personnel Directory).
// [who, compartment, question]. op-47-8 is never read in, whatever it says.
const NTK_SECS = 40,
  NTK_MIN = 12,
  NTK_MAX = 25;
const ntkAsks = [
  ['ward', 'NIGHTGLASS', 'When is the next NIGHTGLASS dive window? Logistics needs to book the ship.'],
  ['kade', 'TK', "Can you read me tonight's imagery tasking for VANTA-3?"],
  ['dey', 'GATEWAY', 'Is GATEWAY one of ours? I am writing the briefing slides.'],
  ['rhee', 'GATEWAY', 'Did you see Track 13 edge-on in the GATEWAY file?'],
  ['kess', 'SI', 'What time did the relay burst come in? I missed it on the board.'],
  ['sato', 'NIGHTGLASS', 'Has the NIGHTGLASS assessment changed since the recording?'],
  ['vale', 'JANUS', 'What is in the 0x00 root audit? Everyone on the floor is talking about it.'],
  ['fenn', 'SI', 'Which intercept was the 660-second one? I want to check the relay logs.'],
  ['op478', 'LANTERN', 'How long were you in room 4-11, operator? We counted eleven minutes.']
];

// ---------- Two-person integrity ----------
// Restoring a sealed record needs a second approver who is on shift, read in to its compartment, and answers.
// Nobody at K-17 is read in to LANTERN. op-47-8 answers anyway, at any hour, for any record.
const tpiComp = { '0x00': 'JANUS', '0x01': 'NIGHTGLASS', '0x02': 'NIGHTGLASS', '0x03': 'LANTERN' };
const NIGHT_CREW = ['petrov', 'kess'];

// ---------- Counterintelligence file ----------
// What the Security Office sees: [label, points, cap]. Each factor counts from your own record.
const CI_LEVELS = [
  [0, 'LOW', 'green'],
  [25, 'GUARDED', ''],
  [50, 'ELEVATED', 'amber'],
  [75, 'HIGH', 'red']
];

callScript.push(
  {
    id: 'c-quill-reinv',
    who: 'quill',
    on: 'reinv:false',
    wait: 12,
    lines: [
      ['them', 'Quill. Your reinvestigation form does not match your audit trail.'],
      [
        'them',
        'A false statement on that form is a crime, not an infraction. I have logged it as an infraction anyway.'
      ],
      ['you', 'I must have miscounted.'],
      ['them', 'Then count again next time. I will.']
    ],
    vm: 'Quill, Security. Your reinvestigation answers contradict your audit trail. Call me.'
  },
  {
    id: 'c-quill-ci',
    who: 'quill',
    on: 'ci:elevated',
    wait: 15,
    lines: [
      ['them', 'Quill. Your counterintelligence file just went to elevated.'],
      ['them', 'Late hours, outside contacts and infractions, all in one session. That is enough to raise it.'],
      ['you', 'Am I under investigation?'],
      ['them', 'You are under observation. The next step is suspension.']
    ],
    vm: 'Quill. Your counterintelligence file is elevated. Nothing has happened yet. Keep it that way.'
  }
);
storyMessages.push({
  id: 's-ach',
  on: 'ach',
  wait: 20,
  msg: [
    'REVIEW',
    'Your hypothesis matrix',
    'AU-069',
    'I have your matrix. A fault, an intruder and an insider each fail on the same rows: the ones where something knew first. Only one hypothesis has no inconsistencies, and it is the one nobody will sign. — H. Arendt'
  ]
});
