// Context for the record viewer (js/records.js): what each kind of document is, and short entries
// for the programmes, people, places and terms a record mentions. Written as the staff know it
// (no spoilers): the answers stay in the records themselves and in docs/LORE.md.

// Record ID prefix → [document type, originating office, what it is]
const docTypes = {
  BP: [
    'Black programme file',
    'Programmes Office',
    'The master file for a compartmented programme: what it studies, its status and the official position.'
  ],
  OP: [
    'Operations status report',
    'Operations Directorate',
    'A routine daily report on a site: power, cooling, communications, staffing.'
  ],
  IR: [
    'Intelligence report',
    'Analysis Directorate',
    'A finished assessment on one question, written for readers outside the desk that collected it.'
  ],
  AE: [
    'AEGIS estimate / brief',
    'Analysis Directorate',
    'A short brief for the watchfloor or the director, pulling several reports together.'
  ],
  RT: [
    'Recovered technology report',
    'Materials Science',
    'Laboratory results on a physical sample: what it is made of and how it was tested.'
  ],
  AN: [
    'Anomaly case file',
    'Anomalies Desk',
    'A case opened when something does not fit: a sensor reading, a timestamp, a duplicate.'
  ],
  OC: [
    'Ocean contact report',
    'Deep Ocean Operations',
    'A sonar or survey contact on the seabed, with its position and what is known about it.'
  ],
  UA: [
    'UAP track file',
    'UAP Task Force',
    'One unidentified aerial track: the sensor data, the candidate explanations and the verdict.'
  ],
  OS: [
    'Open-source rumor assessment',
    'Rumor Tracking (PSYOP)',
    'A real-world rumor, checked against the evidence. Listing a rumor does not mean it is true.'
  ],
  IMG: [
    'Site imagery report',
    'Imagery Exploitation',
    "Photographs of a site with an analyst's reading of what they show."
  ],
  IM: ['Imagery atlas', 'Imagery Exploitation', 'A reference set of images of one site, used to compare later passes.'],
  SAT: [
    'Satellite pass report',
    'Orbital Tasking',
    'One overhead pass: the satellite, the time, the target and what changed since the last pass.'
  ],
  SYS: ['Systems record', 'Facilities Engineering', 'Hardware, network or software configuration for a site.'],
  INF: ['Infrastructure audit', 'Facilities Engineering', 'An inspection of power, cooling or building systems.'],
  IF: ['Infrastructure change', 'Facilities Engineering', "A planned change or test on a site's infrastructure."],
  BIO: [
    'Biological programme file',
    'Life Sciences',
    'Research on biological samples or health effects, under ethics review.'
  ],
  PS: [
    'Psychological operations study',
    'Rumor Tracking (PSYOP)',
    'A study of how stories and rumors spread, and how people react to them.'
  ],
  AU: [
    'Audit log',
    'Independent Review',
    'A record of who accessed or changed what, and when. Audits look for things that do not add up.'
  ],
  INC: [
    'Incident report',
    'Incident Review',
    'Something went wrong or looked wrong. What happened, who saw it, what was done.'
  ],
  MR: ['Medical research file', 'Field Medical', 'Health and fatigue findings among staff, usually from shift work.'],
  PC: [
    'Procurement record',
    'Procurement',
    'An order, invoice or supply rule: what was bought, for where, and who approved it.'
  ],
  AR: [
    'Archive record',
    'Archive Custody',
    'An older record, often from before the digital archive, or a note about the archive itself.'
  ],
  SG: [
    'Signals intercept',
    'Signals Intelligence',
    'A captured radio or acoustic signal: frequency, timing, and what it might be.'
  ],
  FO: [
    'Field operations log',
    'Field Operations',
    'Notes from people on site: walkdowns, dives, repairs, observations.'
  ],
  PR: ['Personnel file', 'Personnel Security', "A staff member's role, clearance and notes from their supervisors."],
  LG: ['Logistics record', 'Logistics', 'Cargo and shipping: what moved, from where, to where.'],
  EQ: ['Equipment specification', 'Technical Programmes', 'A spec sheet for a vehicle, sensor or system.'],
  CR: ['Change request', 'Systems Directorate', 'A request to change how a system works, with its approval.'],
  '0x': [
    'Sealed internal record',
    'Root audit 0x00',
    'A record removed from the index and sealed. It opens with a passphrase in the Secure Terminal.'
  ]
};

// Programmes, people, places and terms. key = how it is found in text (case-insensitive, whole word).
// [kind, name, explanation]
const glossary = [
  // programmes and compartments
  [
    'GATEWAY',
    'PROGRAMME',
    'GATEWAY',
    'An optical contact over Test Sector 09 (Track 13) and a fragment found there later, Sample 13B. Officially unresolved.'
  ],
  [
    'JANUS',
    'PROGRAMME',
    'JANUS',
    'A forecasting model that predicts equipment failure and clock drift on the black network, 11 minutes ahead. On HOLD since 2031-01-20.'
  ],
  [
    'NIGHTGLASS',
    'PROGRAMME',
    'NIGHTGLASS',
    'A deep-water survey of a seabed structure, Contact 118, which gives off a repeating acoustic pattern.'
  ],
  [
    'BLUEBOOK-2',
    'PROGRAMME',
    'BLUEBOOK-2',
    'The UAP task force reviewing unidentified aerial tracks 07, 11, 12 and 13.'
  ],
  [
    'CROWN',
    'PROGRAMME',
    'CROWN',
    'Human-factors research into how accurately people use interfaces under stress. Phase III is on review.'
  ],
  [
    'IRON VEIL',
    'COMPARTMENT',
    'IRON VEIL',
    'A test-aircraft programme run from Hangar 2 at VANTA-3. K-17 staff are not read in.'
  ],
  ['LANTERN', 'NAME', 'LANTERN', 'A call sign. Not in the current station register.'],
  ['AEGIS-9', 'SYSTEM', 'AEGIS-9', 'The local AI analyst on this workstation. Offline, with set answers.'],
  ['HOUSEKEEPER-11', 'SYSTEM', 'HOUSEKEEPER-11', 'A scheduler job name that keeps turning up in relay traffic.'],
  ['LC-11', 'SYSTEM', 'LC-11', 'A legacy relay and timing controller profile, retired in 2029.'],
  ['POLAR-6', 'SYSTEM', 'POLAR-6', 'The North Relay receiver that feeds the K-17 ingest chain.'],
  ['K17-INGEST', 'SYSTEM', 'K17-INGEST', 'The K-17 service that receives and timestamps incoming traffic and imagery.'],
  ['CR-30-118', 'DOCUMENT', 'CR-30-118', 'A change request to the archive time service, approved 2030-12-29.'],
  [
    'op-47-8',
    'ACCOUNT',
    'op-47-8',
    'An operator account that appears on some handovers and orders. Not in the staff directory.'
  ],
  ['NINEFOLD', 'NAME', 'NINEFOLD', 'The North Relay voice call sign until 2012.'],
  [
    'Sample 13B',
    'EVIDENCE',
    'Sample 13B',
    'A fragment recovered from Test Sector 09 nine days after the Track 13 sighting.'
  ],
  [
    'Contact 118',
    'EVIDENCE',
    'Contact 118',
    'The NIGHTGLASS seabed contact: a man-made structure with a repeating sound.'
  ],
  ['Track 13', 'EVIDENCE', 'Track 13', 'The GATEWAY optical contact: a dark, flattened object over Test Sector 09.'],
  ['NIGHTJAR', 'EQUIPMENT', 'NIGHTJAR', 'A low-observable test aircraft. See EQ-101.'],
  ['SKATE-4', 'EQUIPMENT', 'SKATE-4', 'The deep work-class ROV used on NIGHTGLASS dives.'],
  ['KESTREL', 'EQUIPMENT', 'KESTREL', 'The survey ship that launches SKATE-4.'],
  // places
  [
    'K-17',
    'PLACE',
    'Site K-17',
    'The northern Directorate node, on a coastline: the archive, the compute hall and the watchfloor. This workstation is there.'
  ],
  [
    'K-12',
    'PLACE',
    'Node K-12',
    'The Directorate analysis centre in the south. You were an analyst there before this posting.'
  ],
  [
    'K-09',
    'PLACE',
    'Node K-09',
    'A small Directorate relay between K-12 and K-17. Mostly cables and one night clerk; down for maintenance this week.'
  ],
  ['Hall C', 'PLACE', 'Hall C', 'The K-17 compute hall. Rack row C runs to the end wall.'],
  ['Sublevel 4', 'PLACE', 'Sublevel 4', 'A level below Hall C. Missing from the post-2029 drawings.'],
  [
    'VANTA-3',
    'PLACE',
    'Outpost VANTA-3',
    'A remote high-desert airfield with a runway, two hangars and a watch tower. Freezing in January.'
  ],
  ['Hangar 2', 'PLACE', 'Hangar 2', 'The southern hangar at VANTA-3, used by the IRON VEIL compartment.'],
  [
    'North Relay',
    'PLACE',
    'North Relay',
    'A polar station that relays black-network traffic. Also called the Northern Facility.'
  ],
  ['Test Sector 09', 'PLACE', 'Test Sector 09', 'A flight-test range where the GATEWAY contact was photographed.'],
  [
    'North Annex',
    'PLACE',
    'North Annex',
    'The paper archive that came before K-17, kept by Archive Custody. Its index was moved to K-17 in 2010; the paper and tapes stayed.'
  ],
  // people
  ['Arendt', 'PERSON', 'H. Arendt', 'Independent Review Officer. Commissioned root audit 0x00.'],
  ['Varga', 'PERSON', 'Dr. Elian Varga', 'K-17 Systems Director since 2010.'],
  ['Voss', 'PERSON', 'Mara Voss', 'Watchfloor Shift Lead.'],
  ['Petrov', 'PERSON', 'Anja Petrov', 'Night Watch Supervisor.'],
  ['Orlov', 'PERSON', 'Lena Orlov', 'Archive Custodian. Keeps the paper ledger.'],
  ['Rusk', 'PERSON', 'Pavel Rusk', 'Network Security Engineer.'],
  ['Serrin', 'PERSON', 'Ilya Serrin', 'Signals Linguist.'],
  ['Solenne', 'PERSON', 'Mira Solenne', 'Acoustic Analyst.'],
  ['Sato', 'PERSON', 'E. Sato', 'Deep Ocean Operations Lead.'],
  ['Rhee', 'PERSON', 'Tomas Rhee', 'Imagery Exploitation Officer.'],
  ['Dey', 'PERSON', 'Amara Dey', 'Satellite Tasking Officer.'],
  ['Vale', 'PERSON', 'Jonas Vale', 'Procurement Liaison.'],
  ['Ward', 'PERSON', 'Selene Ward', 'Logistics Controller.'],
  ['Ilyan', 'PERSON', 'D. Ilyan', 'Materials Science Lead.'],
  ['Kade', 'PERSON', 'Owen Kade', 'VANTA-3 Site Chief.'],
  ['Fenn', 'PERSON', 'Niko Fenn', 'Incident Review Officer.'],
  ['Kess', 'PERSON', 'Nadiya Kess', 'Field Medical Officer.'],
  ['Hale', 'PERSON', 'Cmdr. R. Hale', 'Station chief on NIGHTGLASS, 1984–1991.'],
  // terms
  [
    '660',
    'TERM',
    '660 seconds',
    'Eleven minutes. The offset that keeps turning up between clocks, logs and recorders.'
  ],
  [
    'UAP',
    'TERM',
    'UAP',
    'Unidentified anomalous phenomenon: something seen that has not been identified yet. Not the same as alien.'
  ],
  ['ROV', 'TERM', 'ROV', 'Remotely operated vehicle: an underwater robot on a cable, driven from a ship.'],
  ['IR', 'TERM', 'IR', 'Infrared. Shows heat instead of visible light.'],
  ['EO', 'TERM', 'EO', 'Electro-optical: an ordinary visible-light camera.'],
  ['hydrophone', 'TERM', 'Hydrophone', 'An underwater microphone.'],
  ['carrier', 'TERM', 'Carrier', 'A steady tone or radio wave that a signal rides on.'],
  ['kHz', 'TERM', 'kHz', 'Kilohertz, thousands of cycles per second. 4.218 kHz is a high whistle to the ear.'],
  ['ingest', 'TERM', 'Ingest', 'The moment a file enters the archive and gets its timestamp.'],
  ['chain of custody', 'TERM', 'Chain of custody', 'The signed record of who held a piece of evidence, and when.'],
  ['air-gap', 'TERM', 'Air-gap', 'Physically cutting a network off from all others.'],
  ['black network', 'TERM', 'Black network', "The Directorate's private network, with no connection to the internet."],
  [
    'reference session',
    'TERM',
    'Reference session',
    'An operator session with no history on K-17, used by an audit as a clean comparison. That is you.'
  ],
  [
    'AOS',
    'TERM',
    'AOS / LOS',
    'Acquisition and loss of signal: when a satellite comes into view of a site, and when it leaves.'
  ],
  [
    'channel 03',
    'TERM',
    'Channel 03',
    'The deepest hydrophone channel at Contact 118. It carries a steady 4.218 kHz tone on an eleven-minute cycle.'
  ],
  ['room 4-11', 'TERM', 'Room 4-11', 'A room in Sublevel 4, listed as decommissioned in 2029.'],
  ['module C', 'TERM', 'Module C', 'One of the four modules of the 1984 seabed station at Contact 118.'],
  [
    'Independent Review',
    'TERM',
    'Independent Review',
    'The office that audits K-17 from outside and reports to the Inspector General. H. Arendt runs it; you report to it.'
  ],
  [
    'Review hold',
    'TERM',
    'Review hold',
    'Arendt keeps the next sealed record locked until the station task she set is done.'
  ],
  ['Directorate', 'TERM', 'Directorate', 'The agency that runs K-17 and the other numbered nodes.'],
  [
    'Archive Custody',
    'TERM',
    'Archive Custody',
    'The K-17 office that keeps the records, the paper ledger and the North Annex. L. Orlov runs it.'
  ],
  [
    'duty grade',
    'TERM',
    'Duty grade',
    'Your rank on the K-17 stations, earned by qualifying on them. Separate from case rank.'
  ],
  ['case rank', 'TERM', 'Case rank', 'Your rank as an investigator, earned by restoring records and proving findings.'],
  [
    'sealed record',
    'TERM',
    'Sealed record',
    'A record locked in the Internal folder. Restore it in the Secure Terminal with its passphrase.'
  ],
  ['sea state', 'TERM', 'Sea state', 'How rough the sea is, from 0 (calm) to 6 (very rough).'],
  ['tether', 'TERM', 'Tether', 'The armoured cable that links the ROV to the ship: power down, video up.'],
  [
    'check ride',
    'TERM',
    'Check ride',
    'The graded shift you work to qualify on a station, after the simulator and the read-in.'
  ],
  ['Z', 'TERM', 'Z (Zulu)', 'UTC, the time used on every Directorate system. Your local time is shown in the taskbar.']
];

// Marking abbreviations and what they mean (shown under each record's banner).
const markingNotes = {
  'TOP SECRET': 'Top Secret: disclosure could cause exceptionally grave damage.',
  SECRET: 'Secret: disclosure could cause serious damage.',
  CONFIDENTIAL: 'Confidential: disclosure could cause damage.',
  UNCLASSIFIED: 'Unclassified: may still be for official use only.',
  SI: 'SI: signals intelligence control system.',
  TK: 'TK: overhead imagery control system.',
  SAR: 'SAR: special access required. Only people read into the programme by name.',
  NOFORN: 'NOFORN: not releasable to foreign nationals.',
  ORCON: 'ORCON: the originator controls any further distribution.',
  'EYES ONLY': 'EYES ONLY: named readers only. No copies.',
  CUI: 'CUI: controlled unclassified information. Not classified, but protected by law or policy.',
  'SP-PRVCY': 'SP-PRVCY: privacy category. Medical or personnel data about a named person.',
  IMCON: 'IMCON: imagery controlled. Not shown outside the Directorate.',
  PROPIN: 'PROPIN: proprietary information from a supplier.'
};
