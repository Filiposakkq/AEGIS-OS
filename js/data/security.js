// Security Office (js/security.js): compartments, read-in briefings and their questions.
// kind: what sort of compartment it is. billet: the access billet number on your read-in.
// officer: who controls read-ins (a person id from js/data/people.js).
// brief: the indoctrination text. q: questions asked before you sign; ok = index of the right answer.
// Written as the staff know it: no story spoilers beyond what the compartment itself covers.

const compDefs = {
  SI: {
    kind: 'Control system',
    billet: 'K17-SI-0614',
    officer: 'quill',
    covers: 'Intercepted signals: radio, relay and network traffic.',
    base: true
  },
  TK: {
    kind: 'Control system',
    billet: 'K17-TK-0614',
    officer: 'quill',
    covers: 'Imagery from satellites and other overhead sensors.',
    base: true
  },
  NIGHTGLASS: {
    kind: 'SCI programme',
    billet: 'NG-0417',
    officer: 'sato',
    covers: 'The deep-water survey of Contact 118, its dives and its recordings.',
    brief: [
      "NIGHTGLASS is the Directorate's deep-water survey of a man-made structure on the seabed, catalogued as Contact 118. It gives off a repeating acoustic pattern that no one has explained.",
      'The survey ship KESTREL launches the work-class ROV SKATE-4 for dives. Hydrophone arrays record continuously; Acoustic Analysis at K-17 reviews the recordings.',
      'The existence of NIGHTGLASS is not itself secret. Its findings, positions and recordings are.'
    ],
    rules: [
      'Discuss NIGHTGLASS only with people read into it, inside a SCIF.',
      'Positions of Contact 118 are never written in unclassified notes.',
      'Recordings stay on the black network.'
    ],
    q: [
      {
        q: 'What is Contact 118?',
        a: ['A man-made structure on the seabed', 'An unidentified aerial track', 'A relay satellite'],
        ok: 0,
        why: 'Contact 118 is the NIGHTGLASS seabed contact.'
      },
      {
        q: 'Which ship launches SKATE-4?',
        a: ['KESTREL', 'HALCYON-1', 'POLAR-6'],
        ok: 0,
        why: 'KESTREL is the NIGHTGLASS survey ship. HALCYON-1 is a satellite; POLAR-6 a receiver.'
      }
    ]
  },
  BLUEBOOK: {
    kind: 'SCI programme',
    billet: 'BB2-0233',
    officer: 'rhee',
    covers: 'The UAP Task Force (BLUEBOOK-2) and its aerial tracks.',
    brief: [
      "BLUEBOOK-2 is the Directorate's UAP Task Force. It reviews unidentified aerial tracks: at present tracks 07, 11, 12 and 13.",
      'Each track gets a file with its sensor data, the candidate explanations and a verdict. Most tracks end up identified.',
      'UAP means unidentified, not alien. Treat every track as a measurement problem first.'
    ],
    rules: [
      'Do not confirm or deny any track to the public or the press.',
      'Sensor data stays inside the compartment; summaries go out as U//FOUO.',
      'Rumors about tracks are passed to the PSYOP desk, not answered.'
    ],
    q: [
      {
        q: 'What does UAP mean?',
        a: [
          'Something seen that has not been identified yet',
          'A confirmed alien craft',
          'A classified aircraft programme'
        ],
        ok: 0,
        why: 'Unidentified anomalous phenomenon: not identified yet. Not the same as alien.'
      },
      {
        q: 'What does BLUEBOOK-2 review?',
        a: ['Unidentified aerial tracks', 'Seabed contacts', 'Staff medical records'],
        ok: 0,
        why: 'The task force reviews aerial tracks such as 07, 11, 12 and 13.'
      }
    ]
  },
  GATEWAY: {
    kind: 'SAP',
    billet: 'GW-0091',
    officer: 'ilyan',
    covers: 'Track 13 over Test Sector 09, and Sample 13B.',
    brief: [
      'GATEWAY covers one optical contact, Track 13, photographed over Test Sector 09, and a fragment recovered from the same range nine days later: Sample 13B.',
      'Materials Science holds the sample under laboratory controls. The programme is held open for repeat testing.',
      'The official position is "unresolved". It is either a manufactured alloy or a measuring error.'
    ],
    rules: [
      'GATEWAY is a Special Access Programme: being TS//SCI is not enough, you are read in by name.',
      'Never handle Sample 13B outside the laboratory.',
      'Online stories about "recovered technology" are tracked by PSYOP. Do not engage.'
    ],
    q: [
      {
        q: 'Where was Sample 13B recovered?',
        a: ['Test Sector 09', 'Hangar 2, VANTA-3', 'The North Relay'],
        ok: 0,
        why: 'It came from Test Sector 09, where Track 13 was photographed.'
      },
      {
        q: 'How long after the Track 13 sighting was the fragment found?',
        a: ['Nine days', 'Eleven minutes', 'Thirteen years'],
        ok: 0,
        why: 'Nine days afterwards.'
      }
    ]
  },
  JANUS: {
    kind: 'SAP',
    billet: 'JN-0011',
    officer: 'varga',
    covers: 'The forecasting model that runs on the black network.',
    brief: [
      'JANUS is a forecasting model on the black network. It predicts equipment failure and clock drift across K-17 and its outstations, eleven minutes ahead.',
      'It has been on HOLD since January 2031 while the root audit runs.',
      'JANUS output is advisory. Nothing on the network may be scheduled on a JANUS forecast alone.'
    ],
    rules: [
      'JANUS output is never copied off the black network.',
      'Report any timestamp that is ahead of the network clock.',
      'Do not act on a JANUS forecast without a second operator.'
    ],
    q: [
      {
        q: 'How far ahead does JANUS forecast?',
        a: ['Eleven minutes', 'Eleven hours', 'One week'],
        ok: 0,
        why: '660 seconds: eleven minutes.'
      },
      {
        q: 'What does JANUS forecast?',
        a: ['Equipment failure and clock drift', 'Weather at VANTA-3', 'Satellite passes'],
        ok: 0,
        why: 'It predicts failures and clock drift on the black network.'
      }
    ]
  },
  CROWN: {
    kind: 'SCI programme',
    billet: 'CR-0305',
    officer: 'kess',
    covers: 'Human-factors research on operators under stress.',
    brief: [
      'CROWN studies how accurately people use interfaces under stress: fatigue, alarms, long shifts. Watchfloor staff take part.',
      "Phase III is under ethics review. Participants' results are personal health data as well as classified.",
      'CROWN records are reviewed by the Field Medical Officer.'
    ],
    rules: [
      "Results are never discussed with the participant's managers.",
      'Health data stays in the compartment, even when anonymised.',
      'Report anyone who seems to be under test without consent.'
    ],
    q: [
      {
        q: 'What does CROWN study?',
        a: ['How accurately people use interfaces under stress', 'Underwater acoustics', 'Overhead imagery'],
        ok: 0,
        why: 'Human factors: accuracy under stress.'
      },
      {
        q: 'Which CROWN phase is under review?',
        a: ['Phase III', 'Phase I', 'None: CROWN is closed'],
        ok: 0,
        why: 'Phase III is on ethics review.'
      }
    ]
  },
  LANTERN: {
    kind: 'Dormant SAP',
    billet: 'LN-1984',
    officer: 'orlov',
    stage: 2,
    covers: 'The NIGHTGLASS station of 1984–1991 and its tapes.',
    brief: [
      'LANTERN was the call sign of a NIGHTGLASS station operated from 1984 to 1991 under Cmdr. R. Hale. It was closed after a flood.',
      'Its compartment went dormant, and its index was lost from the catalogue in the 2010 migration. The tapes are still in the North Annex.',
      'The compartment has been reactivated for the review. Archive Custody sponsors read-ins.'
    ],
    rules: [
      'Tapes leave the North Annex only with Archive Custody.',
      'Do not contact retired LANTERN staff directly.',
      'Everything you find goes to the Independent Review.'
    ],
    q: [
      {
        q: 'Where are the LANTERN tapes kept?',
        a: ['The North Annex', 'Hall C', 'Aboard KESTREL'],
        ok: 0,
        why: 'They were left in the North Annex.'
      },
      {
        q: 'Who was LANTERN station chief?',
        a: ['Cmdr. R. Hale', 'Dr. E. Varga', 'H. Arendt'],
        ok: 0,
        why: 'Cmdr. R. Hale, 1984–1991.'
      }
    ]
  },
  KESTREL: {
    kind: 'Operational control',
    billet: 'KS-0118',
    officer: 'sato',
    covers: 'Command of the survey ship KESTREL and the SKATE-4 dives at Contact 118, from K-17.',
    brief: [
      'KESTREL is a control compartment, not a secret programme. It gives the holder command authority over the survey ship and its ROV, from the dive station at K-17.',
      'It is offered only to Duty Commanders already read into NIGHTGLASS: someone who has run the K-17 stations and knows what lies at Contact 118.',
      'The ship has a master and a dive supervisor (E. Sato). You give them decisions; they carry them out.'
    ],
    rules: [
      'Decisions go to the ship through the dive station, logged, never by personal phone.',
      'Positions of Contact 118 and dive footage stay on the black network.',
      'The surface buoy and the old data cable are the Independent Review’s. You do not switch them off.'
    ],
    q: [
      {
        q: 'Who may be read into KESTREL?',
        a: ['Any analyst read into NIGHTGLASS', 'A Duty Commander read into NIGHTGLASS', 'The crew of KESTREL'],
        ok: 1,
        why: 'Duty Commanders with a NIGHTGLASS read-in.'
      },
      {
        q: 'The crew want to switch off the buoy. Whose decision is it?',
        a: ['The ship’s master', 'The dive station', 'The Independent Review'],
        ok: 2,
        why: 'The buoy carries channel 03 onto the black network: the Review decides.'
      }
    ]
  },
  'IRON VEIL': {
    kind: 'SAP (external)',
    billet: '—',
    officer: 'kade',
    covers: 'Test aircraft flown from Hangar 2, VANTA-3.',
    brief: [
      'IRON VEIL is a test-aircraft programme flown from Hangar 2 at VANTA-3. The aircraft is NIGHTJAR, a low-observable design.',
      'K-17 staff are not read in. VANTA-3 hosts the programme but does not run it.'
    ],
    rules: [
      'Anything seen at Hangar 2 is not discussed.',
      'Imagery of Hangar 2 is passed to the programme, not analysed.'
    ],
    q: [
      {
        q: 'Where is IRON VEIL flown from?',
        a: ['Hangar 2, VANTA-3', 'Test Sector 09', 'Site K-17'],
        ok: 0,
        why: 'Hangar 2 at VANTA-3.'
      },
      {
        q: 'What is NIGHTJAR?',
        a: ['A low-observable test aircraft', 'A seabed robot', 'A forecasting model'],
        ok: 0,
        why: 'NIGHTJAR is the IRON VEIL aircraft.'
      }
    ]
  }
};
// Asked in every briefing (one at random).
const generalQ = [
  {
    q: 'A paragraph is marked (S//NF). Who may read it?',
    a: [
      'Someone cleared to SECRET who is not a foreign national and needs it',
      'Anyone at K-17',
      'Anyone with a badge'
    ],
    ok: 0,
    why: 'S = Secret, NF = NOFORN, and need-to-know always applies.'
  },
  {
    q: 'You hold TOP SECRET//SCI. Can you read a compartment you are not read into?',
    a: ['No. Clearance is not enough: you need the read-in', 'Yes, TS covers everything', 'Only on the phone'],
    ok: 0,
    why: 'A clearance says how secret; a read-in says which compartments.'
  },
  {
    q: 'Where may you discuss compartmented material?',
    a: ['In a SCIF, with people read into it', 'Anywhere on site', 'On an open line, in code words'],
    ok: 0,
    why: 'Only inside a SCIF, with others read in.'
  },
  {
    q: 'You find a TOP SECRET printout on an unclassified printer. What do you do?',
    a: ['Secure it and report it to the Security Office', 'Leave it where it is', 'Shred it and say nothing'],
    ok: 0,
    why: 'Secure it, then report it: it is a security incident.'
  },
  {
    q: 'What does a page banner show?',
    a: ['The highest marking of anything on the page', "The author's name", 'The marking of the first paragraph only'],
    ok: 0,
    why: 'The banner carries the highest marking on the page.'
  },
  {
    q: 'What does ORCON mean?',
    a: ['The originating office controls further distribution', 'Orange condition', 'Open to all contractors'],
    ok: 0,
    why: 'Originator controlled.'
  }
];
// Reasons offered on an access request form.
const requestReasons = [
  'Need-to-know for root audit 0x00',
  'A record I am reviewing cites this compartment',
  'Directed by the Independent Review',
  'Cross-checking a timestamp anomaly'
];

// ---------- Suspension, contact reports, escorts, read-outs (js/security.js) ----------
// Three infractions suspend your clearance to SECRET until you pass a debrief about your own audit trail.
// Any contact with op-47-8 must be reported within this many minutes, or it is an infraction.
const CONTACT_MINUTES = 10;
const contactKinds = [
  'Silence or carrier only',
  'It asked about me',
  'It asked to be listened to',
  'It knew something before it happened'
];
// Records kept in room 4-11: read only with an escort, for ESCORT_MINUTES.
const escortRecs = ['INC-022', 'FO-046', 'LG-016'];
const ESCORT_MINUTES = 10;
const escorts = {
  voss: 'Meet me at the Hall C stairwell. Bring nothing with a battery.',
  quill: 'I will sign you in. Ten minutes, then we both leave.'
};
// The most compartments one billet holds at once (SI and TK not counted). Read out of one to take another.
const READIN_CAP = 5;
