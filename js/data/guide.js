// Operator Handbook (js/guide.js): plain-language explanations of the workstation.
// Written as the Directorate's own induction guide. Programmes, places and people come from
// js/data/glossary.js; record ID prefixes from docTypes; markings from js/records.js.

// The opening paragraph of the handbook.
const guideForeword =
  'Issued to every operator posted to Site K-17. Read it once now and keep it open later. Nothing in this handbook is classified; almost everything it describes is.';
// What to do first. [title, text]
const guideStart = [
  [
    'Your first shift',
    'New operators start with induction: eight steps with D. Quill of the Security Office, from your non-disclosure agreement to locking your workstation. Each step issues the apps it needs. It is in the Induction app (System) if you want to read it again.'
  ],
  [
    'Who you are',
    'The Directorate works from numbered nodes. K-17 is the northern node: the archive, the compute hall and the watchfloor. K-12 is the analysis centre in the south. K-09 is a small relay between them. You are operator A-7742-06, an analyst from K-12, seconded to K-17 two days ago and signed in at terminal K17-WS-0614. Your clearance is TOP SECRET with SCI access, Level 5. You have no K-17 desk of your own ("unassigned"): the Independent Review holds your posting.'
  ],
  [
    'Why you, and why Arendt',
    'H. Arendt runs the Independent Review, which checks K-17 from outside: it reports to the Inspector General, not to Director Varga. Arendt needed a "reference session" for root audit 0x00, an account with no history on K-17, so nothing in the archive could already be about you. Fresh eyes: someone who owes the site nothing and has never read its files. That is why an outsider was chosen, and why your tasking, case rank and reports go to Arendt. The site still trains you, qualifies you on its stations and keeps you secure: that is Quill and the station mentors.'
  ],
  [
    'What you are here to do',
    'Read the archive, follow the cross-references, and restore the four sealed records in the Encrypted Data Vault. Each record you restore moves the review on. Your progress is saved in this browser.'
  ],
  [
    'Where to start',
    "Open Mission Control: it explains the job and lists what to do next. The Daily Brief gives today's picture, and the Archive Registry lists every record. Any blue record ID (like AU-066) opens that record."
  ],
  [
    'Reading a record',
    'The coloured banner at the top and bottom is the record\'s classification. The panel "About this record" on the right explains the document type and any names, places and terms it mentions. On a computer, records open as tabs in one reader window: click a tab to switch, × or a middle-click to close it, and Pop out to give a record its own window. Old paper has more to show: see Paper & kit.'
  ],
  [
    'Finding your way',
    'The first time you open an app, a box at the top says what it is and how to use it; press Got it to hide it. A dot next to an app name means you have not opened it yet. On a computer each app has its sections down the left, Refresh and ? Help at the top, and a status line at the bottom.'
  ],
  [
    'When you are stuck',
    'Tasking (the next section) lists what to do next, from your own record. AEGIS-9 gives three hints for each sealed record: ask it "What next?". Every app has ? Help, which opens its page in this handbook.'
  ],
  [
    'Lock and sign-in',
    'Signing in takes five steps: consent to monitoring, your access card, your PIN, the six-digit code from your token, and your fingerprint (hold until the ring closes). The ⏻ button locks the workstation; unlocking afterwards only needs the PIN. Everything you do is on your audit trail: read Security & conduct before your first infraction, not after.'
  ]
];

// Abbreviations and short names. [short, group, meaning]
const guideAbbr = [
  ['U', 'Marking', 'Unclassified. Can still be restricted (see FOUO).'],
  ['FOUO', 'Marking', 'For Official Use Only: unclassified, but not for the public.'],
  [
    'CUI',
    'Marking',
    'Controlled Unclassified Information. Not classified, but protected by law or policy. SP-PRVCY is the privacy category (medical and personnel files).'
  ],
  ['C', 'Marking', 'Confidential: the lowest classified level.'],
  ['S', 'Marking', 'Secret.'],
  ['TS', 'Marking', 'Top Secret: the highest level.'],
  [
    'SCI',
    'Marking',
    'Sensitive Compartmented Information: intelligence kept in named compartments. Each one needs its own read-in.'
  ],
  ['SI', 'Marking', 'Special Intelligence: the compartment for intercepted signals.'],
  ['TK', 'Marking', 'The compartment for imagery from satellites and other overhead sensors.'],
  [
    'SAP / SAR',
    'Marking',
    'Special Access Programme / Special Access Required. Only people read in by name, even with a TS clearance.'
  ],
  ['NOFORN / NF', 'Marking', 'Not releasable to foreign nationals.'],
  ['ORCON', 'Marking', 'Originator controlled: the office that wrote it decides who else gets it.'],
  [
    'IMCON',
    'Marking',
    'Imagery controlled: the image may not be shown outside the Directorate, even as a description of what it shows.'
  ],
  ['PROPIN', 'Marking', "Proprietary information: a supplier's commercial data. Not shared with other suppliers."],
  [
    'Control system',
    'Marking',
    'SI and TK: the families of intelligence that are compartmented by how they were collected.'
  ],
  ['EYES ONLY', 'Marking', 'Named readers only. No copies.'],
  [
    'Portion mark',
    'Marking',
    'The short marking at the start of a paragraph, like (TS//NF). Each paragraph is marked on its own.'
  ],
  [
    'Banner',
    'Marking',
    'The full marking line at the top and bottom of a page. It shows the highest marking of anything on the page.'
  ],
  [
    'System high',
    'Marking',
    'The most sensitive marking allowed on a system. This workstation is TOP SECRET//SI//TK//NOFORN.'
  ],
  [
    'Read-in',
    'Access',
    'Being formally briefed into a compartment. Clearance says how secret; read-ins say which secrets.'
  ],
  [
    'Need-to-know',
    'Access',
    'The rule that a clearance alone is not enough: you also need a reason to see the record.'
  ],
  [
    'TPI',
    'Access',
    'Two-person integrity. Restoring a sealed record needs a second approver who is on site, on shift and read in to its compartment. In the terminal: approve <name>.'
  ],
  [
    'SSO',
    'Access',
    'Special Security Officer: runs read-ins, access requests and security incidents. At K-17: Dana Quill.'
  ],
  ['Billet', 'Access', 'A numbered access slot. Each read-in is issued against a billet.'],
  ['Indoctrination', 'Access', 'The briefing you get before a read-in. Ends with a signed nondisclosure agreement.'],
  ['NDA / Form 4414', 'Access', 'The nondisclosure agreement you sign for each compartment. It lasts for life.'],
  [
    'Debrief',
    'Access',
    'Two meanings at K-17: the interview that lifts a suspended clearance, and (older usage) being read out of a compartment.'
  ],
  [
    'Read-out',
    'Access',
    'Leaving a compartment: Form 4414-D, signed on its card in the Security Office. Frees a read-in slot. Your NDA still binds you.'
  ],
  ['T5', 'Access', 'Tier 5: the background investigation behind a TOP SECRET clearance.'],
  [
    'STE',
    'Access',
    'Secure Terminal Equipment: the desk phone. It goes secure (encrypted) before anyone speaks; the display shows how high the call may go.'
  ],
  [
    'Burn bag',
    'Access',
    'A bag for classified paper waiting to be destroyed. Sealed, collected and burned on the next burn run.'
  ],
  [
    'Polygraph',
    'Access',
    'A credibility examination. NDI = no deception indicated; DI = deception indicated; inconclusive = too many unanswered questions.'
  ],
  [
    'Off-pattern',
    'Access',
    'A badge swipe at a door the holder does not normally use. Usually innocent; sometimes not.'
  ],
  [
    'Access request',
    'Access',
    'A request for a read-in you are not yet eligible for. It must cite records that show need-to-know.'
  ],
  [
    'SCIF',
    'Access',
    'Sensitive Compartmented Information Facility: a secured room where SCI may be read. The K-17 watchfloor is one.'
  ],
  ['Level 5', 'Access', 'Your workstation access level. Level 5 can read the whole local archive.'],
  [
    'Suspension',
    'Security',
    'At three infractions your clearance drops to SECRET until you pass a debrief. The next suspension comes three infractions later.'
  ],
  [
    'Infraction',
    'Security',
    'A recorded breach of security rules, against your badge. One is a lesson; three is a debrief.'
  ],
  [
    'Adjudication',
    'Security',
    'The decision on your clearance after an investigation or a reinvestigation. Favourable keeps it.'
  ],
  [
    'SF-86',
    'Security',
    'The questionnaire behind every clearance. The periodic reinvestigation asks its questions again and checks them against your audit trail.'
  ],
  [
    'NTK',
    'Security',
    'Need to know. A clearance is not enough: the person asking must be read in to that compartment. Check the Personnel Directory before you answer.'
  ],
  [
    'CI',
    'Security',
    'Counterintelligence. Your CI file adds up contacts, infractions, copies and late hours: LOW, GUARDED, ELEVATED, HIGH.'
  ],
  [
    'Contact report',
    'Security',
    'Required within ten minutes of any contact with someone outside the directory. op-47-8 always counts.'
  ],
  [
    'Escort',
    'Security',
    'A cleared officer who signs you into a restricted room. Records kept in room 4-11 open only while one is with you.'
  ],
  [
    'Spot check',
    'Security',
    'An unannounced container check by the Security Office. Twenty seconds: paper in a container, safe shut.'
  ],
  [
    'Duress code',
    'Security',
    'Your PIN entered backwards. The workstation opens, records stay blacked out, and the Security Office calls.'
  ],
  ['DLP', 'Security', 'Data-loss prevention: the system that logs every copy from a classified record.'],
  [
    'CIK',
    'Security',
    'Crypto ignition key: the key that lets the STE go secure. No key, no secure call. It leaves with you when you lock.'
  ],
  [
    'GSA container',
    'Security',
    'An approved safe with a dial lock. Yours is K17-GSA-0614; the combination is on your clearance card.'
  ],
  [
    'Control question',
    'Security',
    'A polygraph question with a known answer, asked to see how the subject reacts normally.'
  ],
  [
    'MIC',
    'Paper',
    'Machine identification code: the yellow tracking dots a printer adds. They give the print time and the printer serial.'
  ],
  ['Carbon', 'Paper', 'A carbon copy, typed at the same time as the original. Paper cannot be edited afterwards.'],
  [
    'Questioned document',
    'Paper',
    'A page whose origin is in doubt. Type Lab matches it to the machine that typed it.'
  ],
  [
    'ACH',
    'Analysis',
    'Analysis of competing hypotheses. Mark evidence against every explanation; the one with the fewest inconsistencies survives.'
  ],
  ['Triage', 'Analysis', 'Sorting incoming cable traffic by the desk that owns it.'],
  ['COMMCEN', 'Analysis', 'The communications centre that receives and routes cables.'],
  ['NTP / slew', 'Network', 'The time service, and bringing a drifting clock back to the reference gradually.'],
  ['Stratum', 'Network', 'How far a clock is from the reference. Stratum 0 is the reference itself.'],
  ['SIGINT', 'Discipline', 'Signals intelligence: intercepted radio and network traffic.'],
  ['IMINT', 'Discipline', 'Imagery intelligence: photographs from satellites, aircraft and cameras.'],
  ['ACINT', 'Discipline', 'Acoustic intelligence: underwater sound from hydrophones.'],
  ['HUMINT', 'Discipline', 'Human intelligence: what people report.'],
  ['OSINT', 'Discipline', 'Open-source intelligence: public material, including online rumors.'],
  ['PSYOP', 'Discipline', 'Psychological operations. At K-17 the desk tracks how rumors spread.'],
  ['UAPTF', 'Discipline', 'The UAP Task Force (programme BLUEBOOK-2).'],
  ['Z', 'Time', 'Zulu time, the same as UTC. Every Directorate system uses it. Your own local time is in the taskbar.'],
  ['AOS / LOS', 'Time', 'Acquisition / loss of signal: when a satellite rises over a site and when it sets.'],
  ['COND', 'Watchfloor', 'Watch condition, from 4 (normal) down to 1 (critical). Shown on the Watchfloor.'],
  ['FLASH', 'Cable', 'Highest precedence: deliver at once, interrupt anything.'],
  ['IMMEDIATE', 'Cable', 'Deliver within minutes.'],
  ['PRIORITY', 'Cable', 'Deliver ahead of routine traffic.'],
  ['ROUTINE', 'Cable', 'Normal precedence.'],
  ['FM / TO', 'Cable', 'From and to: the sending and receiving stations.'],
  ['BT', 'Cable', 'Break: marks where the text of a cable starts and ends.'],
  ['SUBJ', 'Cable', 'Subject line.'],
  ['A-7742-06', 'You', 'Your operator ID.'],
  ['K17-WS-0614', 'You', 'Your terminal. It appears in the Access Log next to everything you do.'],
  ['NET BLACK', 'Network', "The Directorate's private network, with no link to the internet."],
  ['VPN', 'Network', 'The encrypted tunnel to the black network. Turns red when you air-gap the workstation.'],
  ['EO / IR', 'Sensor', 'Electro-optical (visible light) and infrared (heat) cameras.'],
  ['CAM-03', 'Sensor', 'A numbered camera on a site feed.'],
  ['ROV', 'Sensor', 'Remotely operated vehicle: an underwater robot on a cable.'],
  ['kb/s', 'Sensor', 'Kilobits per second: link traffic on the Watchfloor.'],
  ['PR / IR / AU …', 'Records', 'Record ID prefixes. The full list is under Record IDs.']
];

// Desks on the K-17 org chart. [desk, what it does]
const guideDesks = [
  ['DIRECTOR', 'Runs Site K-17 and chairs the change board.'],
  ['REVIEW', 'The Independent Review. Reports outside K-17, to the Inspector General.'],
  ['WATCHFLOOR', 'The 24-hour operations room: shift log, alarms, handovers.'],
  ['NIGHT WATCH', 'The watchfloor at night.'],
  ['ARCHIVE', 'Custody of records and the paper ledger.'],
  ['NET', 'Network security on the black network.'],
  ['SIGINT', 'Signals intercepts and call signs.'],
  ['ACOUSTIC', 'Hydrophone arrays.'],
  ['IMINT', 'Imagery exploitation.'],
  ['ORBITAL', 'Satellite tasking: which satellite looks where, and when.'],
  ['DEEP OCEAN', 'Ship and ROV operations at sea.'],
  ['SCI', 'Materials science: recovered samples.'],
  ['INCIDENT', 'Incident review and lessons learned.'],
  ['PROCUREMENT', 'Purchasing and technical assurance.'],
  ['LOGISTICS', 'Shipping to and from remote sites.'],
  ['MEDICAL', 'Occupational health and shift fatigue.'],
  ['SECURITY', 'The Special Security Officer: clearances, read-ins and incidents.']
];

// What each app is for. [app id, text]
const guideApps = [
  [
    'induct',
    'Your first shift, step by step, with D. Quill of the Security Office. Each step says why it matters and what to press, and issues the apps it needs. Finished steps stay here to reread; you can replay or skip it.'
  ],
  [
    'brief',
    "The Director's morning summary, the cables (short messages from the stations) that arrive while you work, and Triage: send each routine cable to the desk that owns it."
  ],
  ['mission', 'Start here: the job, your case rank and what to do next.'],
  ['archive', 'The master index of every record. Filter by directory, classification and status.'],
  ['explorer', 'The same records as files, folder by folder.'],
  ['vault', 'The four sealed records and how to restore them. Each needs a passphrase found in other records.'],
  ['watch', 'Live operations: satellite passes, link traffic, staff chatter and alarms.'],
  ['feed', 'Site camera stills. Switch channels to look around.'],
  ['imagery', "Reconnaissance photographs with an analyst's reading."],
  ['signals', 'Intercepted signals, including channel 03, and the Morse pad.'],
  ['satellite', 'The satellite pass schedule.'],
  [
    'map',
    'The live ops wall: satellites on their ground tracks, traffic on the links, alarms flashing at their site. Sites & records lists what the archive holds for each site.'
  ],
  ['tech', 'Technical programmes and their equipment.'],
  ['network', 'The Agency network and who talks to whom.'],
  ['comms', 'Secure messages from the desks.'],
  ['ai', 'AEGIS-9, the local AI analyst. Ask it about records.'],
  [
    'phone',
    'The secure phone (STE). Staff call you; answer to hear them. Call anyone back from Contacts, or dial an extension on the keypad. Missed calls leave voicemail. Once someone has spoken, you can put evidence you have found to them; what they say goes in the Case File as a statement. Calls only go secure with the crypto key in.'
  ],
  [
    'printer',
    'Print & Burn: printouts from records. Collect them from the tray, then shred them (SECRET and below) or put them in a burn bag and seal it. Locking with paper out is an infraction. The Safe tab is your security container. Blue light shows the yellow tracking dots every printer adds: seven columns, each the sum of its dots (rows worth 64, 32, 16, 8, 4, 2, 1), giving minute, hour, day, month, year and the printer serial.'
  ],
  [
    'doors',
    'Badge & Door Log: every badge swipe at K-17 today on a floor plan. Tap a door to filter. Off-pattern shows swipes by people whose day does not pass that door. Flag swipes that should not be possible.'
  ],
  [
    'tapes',
    "The Annex Tape Deck: Cmdr. Hale's channel 03 reels from the North Annex. Scrub, change speed, play backwards, and filter the 4.218 kHz carrier: Notch removes it, Band keeps only it. Clear passages go into your tape notes."
  ],
  [
    'polygraph',
    'Polygraph Suite: a timed yes/no examination. The instrument knows what you have done this session. A truthful yes is an admission, not a failure; a lie or a silence is a significant response. The result changes your clearance card and what you can request.'
  ],
  [
    'closure',
    'Case Closure: your final memo to the Independent Review. Each conclusion is scored on whether it is right and whether you have proved it; conduct counts too. You can revise and refile.'
  ],
  [
    'redact',
    'Redaction Desk: release records to the Independent Review. Black out sources, methods and names; leave the facts. Releasing classified text is an infraction; blacking out a fact hides evidence.'
  ],
  [
    'sl4',
    'k17-sl4-11: the old JANUS terminal in room 4-11. Reachable from the Secure Terminal with ssh k17-sl4-11 once the room is proved. It answers 660 seconds ahead.'
  ],
  [
    'shreds',
    'Shred Bag 1991: one strip-cut page Orlov found in box 19. Tap a strip, then another, to swap them until the lines read.'
  ],
  [
    'fiche',
    'Microfiche Reader: the North Annex index card from AR-053. Drag it under the lens, turn the focus knob, and note any frame that is out of order.'
  ],
  [
    'sync',
    'Time Sync: every clock on the black network drifts. Slew each peer back within tolerance before the logs stop lining up. One peer will not be slewed.'
  ],
  [
    'typelab',
    'Type Lab: questioned-document forensics. Match each page typed before 2000 to the machine that typed it, by its defects.'
  ],
  ['casefile', 'Your findings, your clearance and read-ins, and review memos.'],
  [
    'security',
    'Your clearance card (with your safe combination), read-in briefings, read-outs, access requests, contact reports, escorts and, if it comes to it, your debrief.'
  ],
  [
    'board',
    'An investigation wall. Pin records, people, places, photos, notes and evidence (door swipes, calls, statements, radar tracks); tie them with string and label the strings. Pick a card to see what it might connect to; Leads lists records the wall points at; the timeline puts the cards in order. Tie the right records to answer the open questions, then present your case to H. Arendt in the Case tab.'
  ],
  [
    'radar',
    'Air Watch: the live air picture over Outpost VANTA-3 and the coast. Reach case rank ANALYST, then qualify: simulator, duty read-in, check ride. Identify each track against the flight plans; radio pilots on the guard frequency and pick what you say; talk down emergencies; scramble the alert pair and steer it by tapping the scope; close the range when something uncleared is about to enter a hot R-4808. Flight strips sort tracks into New, Watching and Done (drag them or use the arrows). Some transponders lie.'
  ],
  [
    'site',
    'Site Control: the K-17 site station. Reach case rank SENIOR ANALYST and qualify on Air Watch first, then qualify: simulator, duty read-in, check ride. A live plan shows people badging through doors and alarms where they happen: tap a door to lock it (never the escape routes), a camera ◉ to check its clock. Power & air is a one-line diagram: open breakers, run the daily generator test, set airflow.'
  ],
  [
    'out',
    'Outstations: tier 3, the VANTA-3 airfield and the North Relay links. Reach case rank INVESTIGATOR and qualify on Site Control first, then qualify. Airfield: set the runway, lights, arrester cables and Hangar 1, send the plough, call vehicles off; each task ticks live as you get it right. North Relay: route traffic over four links, move it when one fails, never put secret traffic on HF.'
  ],
  [
    'cmd',
    'Site Command: tier 4, the major actions for the whole of K-17: lockdown, evacuation and cutting JANUS off the clocks. Reach case rank INVESTIGATOR and qualify on Outstations first, then qualify: simulator, read-in and check ride. Situations arrive; choose one action each. Lockdown and the clock cut need the authenticator from today’s code card.'
  ],
  [
    'kes',
    'Survey Control: tier 5, the NIGHTGLASS dive station. The survey ship KESTREL over Contact 118 and the ROV SKATE-4 on its tether. Qualify on Site Command first, get a KESTREL read-in, then qualify with Sato. Judge dive windows from the sea-state forecast; recover the ROV before the ship moves or the weather turns.'
  ],
  ['compare', 'Find what changed between two photos.'],
  ['people', 'Staff dossiers and the org chart.'],
  ['accesslog', 'The audit trail: who opened what, and from which terminal.'],
  ['terminal', 'Command line. Sealed records are restored here. Type help for the list.'],
  ['rumors', 'Public rumours and the official assessments.'],
  ['hardware', "This workstation's hardware."],
  ['server', 'The K-17 computer hall.'],
  ['taskman', 'Running processes.'],
  ['recycle', 'Deleted files, sanitised.'],
  ['settings', 'Wallpaper, colours, live operations, interface size, text size, call voices, progress codes.']
];

// Terminal commands. [command, text]
const guideTerminal = [
  ['help', 'List the commands.'],
  ['status', 'Workstation and network status.'],
  ['ls [folder]', 'List records, or the records in one folder.'],
  ['open <id>', 'Open a record by its ID.'],
  ['audit', 'Run the archive audit.'],
  ['unlock <id> [phrase]', 'Restore a sealed record in the vault.'],
  ['isolate on / off', 'Air-gap the workstation, or reconnect it.'],
  ['whoami', 'Your operator ID, clearance and read-ins.'],
  ['date / clock', 'The network time.'],
  ['listen', 'Play what the recorder caught.'],
  ['passes', 'Satellite passes over K-17.'],
  ['log', 'The last entries of the Access Log.'],
  ['who <name>', 'Look up someone in the directory.'],
  ['progress', 'How far the review has got.'],
  ['pin <id>', 'Pin a record to the Evidence Board.'],
  ['guide', 'Open this handbook.'],
  ['security', 'Open the Security Office.'],
  ['clear / exit', 'Clear the screen / close the terminal.']
];

// Security & conduct. [group, title, tag, text, app to try it in]
// Tags: auto (happens by itself), logged (on your audit trail), infraction (counts against you), tip.
const guideConduct = [
  [
    'At your desk',
    'Idle lock',
    'auto',
    'After ten minutes without a key or a tap the workstation warns you for thirty seconds, then locks itself. Unlocking needs your PIN.'
  ],
  [
    'At your desk',
    'Privacy shield',
    'logged',
    'The screen blurs whenever you switch to another tab or window. Gone for more than a minute is logged as AWAY, and Quill will ask why you did not lock.'
  ],
  [
    'At your desk',
    'Watermark',
    'auto',
    'Every record you open carries a faint tracing mark: your operator ID, your terminal and the minute you opened it. A photo of the screen still names you.'
  ],
  [
    'At your desk',
    'Power and boot',
    'tip',
    "Log off and Shut down are in the Start menu and the phone's quick settings. Both end the session: the next start asks for the whole checkpoint again. Your progress stays. Read the boot log while it scrolls.",
    ''
  ],
  [
    'At your desk',
    'Device control',
    'logged',
    'USB and Bluetooth devices are blocked and logged in the Access Log. Your workstation has four ports, numbered one to four.',
    'accesslog'
  ],
  [
    'Classified text',
    'Copying',
    'logged',
    'Text copied from a record keeps its classification banner when pasted, and every copy is logged. The Security Office reads the log.'
  ],
  [
    'Classified text',
    'Print Screen',
    'infraction',
    'A screen capture of a classified display is an infraction, whatever it was for.'
  ],
  [
    'Classified text',
    'Releasing',
    'infraction',
    'On the Redaction Desk, releasing classified text is an infraction. Black out sources, methods and names; leave the facts.',
    'redact'
  ],
  [
    'Classified text',
    'Paper',
    'infraction',
    'Locking with a printout outside a closed container is an infraction. See Paper & kit.',
    'printer'
  ],
  [
    'Under threat',
    'Duress code',
    'tip',
    'Forced to unlock? Enter your PIN backwards. The workstation opens as usual, but records stay blacked out, and Quill calls within a minute. Answer to stand down; leave it ringing and she locks you out remotely. A PIN that reads the same both ways is refused: it would have no duress code.'
  ],
  [
    'The secure phone',
    'Crypto key',
    'infraction',
    'The STE only goes secure with its key in, and the key comes out with you whenever you lock. Insert it from the Phone toolbar, or on the call screen. Talking without it is talking in the clear: an infraction.',
    'phone'
  ],
  [
    'The secure phone',
    'Contact reports',
    'infraction',
    `Anything from op-47-8, a call or a message, is a contact. File a contact report in Security Office → Reports within ${CONTACT_MINUTES} minutes, or it becomes an infraction on its own.`,
    'security'
  ],
  [
    'Your clearance',
    'Read-in limit',
    'tip',
    `One billet holds ${READIN_CAP} compartments besides SI and TK. To take another, read out of one: sign Form 4414-D on its card. Your NDA still binds you.`,
    'security'
  ],
  [
    'Your clearance',
    'Escorts',
    'tip',
    `Records kept in room 4-11 (${escortRecs.join(', ')}) open only with an escort. Book Voss or Quill under Escorts: they arrive in seconds and stay ${ESCORT_MINUTES} minutes. When they leave, those records close.`,
    'security'
  ],
  [
    'Your clearance',
    'Debrief',
    'tip',
    'Suspended? Sit the debrief with Quill and Arendt. They read you entries from your audit trail; say which were yours. Deny your own, or own one that is not, and you wait two minutes to sit it again. Pass, and your clearance is back.',
    'security'
  ]
];

// Paper & kit. Same shape as guideConduct.
const guidePaper = [
  [
    'Old paper',
    'Eras',
    'auto',
    'Records look their age: typewritten carbons before 2000 (with the odd struck-over letter), photocopied faxes before 2020, digital after.'
  ],
  [
    'Old paper',
    'UV lamp',
    'tip',
    "A typewriter or printer presses into the paper. In a record's toolbar, UV lamp lights the page; move it over the blacked-out lines and read what was pressed in underneath."
  ],
  [
    'Printing',
    'Print',
    'logged',
    "Print from a record's toolbar. Every page is logged against your badge on printer K17-PRN-02.",
    'printer'
  ],
  ['Printing', 'Collect', 'tip', 'Pages wait in the tray. Collect them before someone else does.', 'printer'],
  [
    'Printing',
    'Destroy or store',
    'tip',
    'SECRET and below go through the shredder. TOP SECRET goes in a burn bag, and the bag gets sealed. Or put the page in your safe and close it.',
    'printer'
  ],
  [
    'Printing',
    'Then lock',
    'infraction',
    'Lock with a page on the desk, in the tray, in an open bag or in an open safe, and it is an infraction.',
    'printer'
  ],
  [
    'Kit',
    'Safe',
    'tip',
    'Print & Burn → Safe. Drag the dial (or use the arrows) to the first number of your combination, reverse to the second, reverse to the third, then Open. The combination is on your clearance card. Drilling it open works, and is an infraction.',
    'printer'
  ],
  [
    'Kit',
    'Shred bag',
    'tip',
    'Tap one strip, then another, to swap them. The letters line up when the strips are in order.',
    'shreds'
  ],
  [
    'Kit',
    'Microfiche',
    'tip',
    'Drag the card under the crosshair, turn Focus until the text is sharp (Lamp helps), and note the frame that does not belong.',
    'fiche'
  ]
];

// Added with shift work and counterintelligence (js/shift.js, js/ci.js). Cards join their group.
guideConduct.push(
  [
    'At your desk',
    'Spot checks',
    'infraction',
    `The Security Office turns up unannounced. You get ${SPOT_SECS} seconds: every page in a closed container, the safe shut. Fail and it is an infraction. At night the night watch supervisor does the rounds.`,
    'printer'
  ],
  [
    'At your desk',
    'After hours',
    'tip',
    "From 20:00 to 06:00 on your own clock, the night watch's skeleton crew has the watchfloor. Most offices go to voicemail, and room 4-11 opens on its own every eleven minutes."
  ],
  [
    'Your clearance',
    'Need to know',
    'infraction',
    'Now and then someone asks about a compartment on the secure line. Check the Personnel Directory: answer only if they are read in to it. Declining someone who is read in is no fault. Answering someone who is not is an infraction.',
    'people'
  ],
  [
    'Your clearance',
    'Reinvestigation',
    'infraction',
    `Every ${REINV_MIN} minutes the Security Office wants your form again: infractions, contacts, read-ins, copies, late hours. Answer from memory. Every answer is checked against your audit trail, and a false one is an infraction.`,
    'security'
  ],
  [
    'Your clearance',
    'Polygraph',
    'tip',
    'The examination changes every time: it asks about what you did this session, and about one line of your own audit trail that may or may not be yours. Know your trail.',
    'polygraph'
  ],
  [
    'Your clearance',
    'CI file',
    'logged',
    'The Security Office keeps a counterintelligence file on you: contacts with op-47-8, infractions, copies, unattended screens, disclosures, late hours. Each is nothing alone. At ELEVATED, Quill calls.',
    'security'
  ]
);

// Analysis & investigation. Same shape as guideConduct.
const guideCase = [
  [
    'Analytic tools',
    'Hypothesis Matrix',
    'tip',
    'Four explanations across the top, the evidence down the side. Tap each cell: C consistent, I inconsistent, N neither. Do not ask what the evidence proves; ask what it rules out. More rows appear as you find them. Send it to the Review when every cell is marked.',
    'ach'
  ],
  [
    'Analytic tools',
    'Evidence Board',
    'tip',
    'Pin records, people and photos, then tie them with string. The right ties confirm a theory, and confirmed theories prove your conclusions at case closure.',
    'board'
  ],
  [
    'Analytic tools',
    'Staff examinations',
    'tip',
    'Polygraph Suite → Staff. The instrument shows a calm or a spike; you decide whether each answer is true, from the door log and the records. A spike is not a lie. Calm is not the truth.',
    'polygraph'
  ],
  [
    'Analytic tools',
    'Type Lab',
    'tip',
    'Every typewriter leaves defects: a letter high, one faint, one filled in, one dropped. Each known machine has two. Compare each old page with the machines and name the one that typed it.',
    'typelab'
  ],
  [
    'Analytic tools',
    'Badge & Door Log',
    'tip',
    'Every swipe today on a floor plan. Flag the ones that should not be possible: two doors too far apart, a retired badge, a door that opens itself.',
    'doors'
  ],
  [
    'Analytic tools',
    'North Annex tapes',
    'tip',
    'Scrub, change speed, play backwards. Notch removes the 4.218 kHz carrier so you hear what is under it; Band keeps only the carrier, for Morse.',
    'tapes'
  ],
  [
    'Sealed records',
    'Restoring',
    'tip',
    'Find the passphrase in other records, then type unlock <id> <passphrase> in the Secure Terminal. Each record is chained to the one before it.',
    'terminal'
  ],
  [
    'Sealed records',
    'Second approver',
    'logged',
    "Two-person integrity: after the passphrase, type approve <name>, or just approve for the first who answers. The approver must be on site, on shift and read in to the record's compartment. At night the list gets very short. Some approvals count as a contact.",
    'terminal'
  ],
  [
    'The network',
    'Time Sync',
    'tip',
    'Every clock on the black network drifts at its own rate. Slew each peer back within ±250 ms before the logs stop lining up. One peer will not be slewed.',
    'sync'
  ],
  [
    'The network',
    'Cable triage',
    'tip',
    'Daily Brief → Triage. Six routine cables a batch: tap the desk that owns each one. Accuracy and speed are scored, and your best is kept. Anything from a terminal not on the network goes to SECURITY.',
    'brief'
  ]
];
guideApps.push([
  'ach',
  'Hypothesis Matrix: analysis of competing hypotheses. Mark the evidence against four explanations of channel 03 and send the matrix to the Review.'
]);
guideTerminal.splice(5, 0, ['approve [name]', 'Name the second approver for a sealed record (two-person integrity).']);

// ---------- Per-app pages (Apps section, and each window's ? Help) ----------
// id: [why it exists at K-17, how to use it (steps), where it leads]
const guideHow = {
  induct: [
    'Your first shift. D. Quill of the Security Office walks you through the basics before you are left alone with the system.',
    [
      'Do the highlighted step. The others wait their turn.',
      'Each step says which app to open and what to press, and unlocks the apps it needs.',
      'Already know the station? Skip it. You can replay it any time.'
    ],
    'When it ends, Mission Control explains the job.'
  ],
  mission: [
    'Your objectives. It explains the job, shows your case rank and lists what to do next, worked out from what you have already done.',
    [
      'The act at the top: what H. Arendt needs from you now, one step at a time. Go › opens the app for the step.',
      'Now: the next sealed record, or what stands in its way.',
      'Standing duties: small jobs that keep you out of trouble (unread cables, paper left out, clocks drifting).',
      'Open investigations: side puzzles. Each one raises your case rank and adds evidence.',
      'Open → takes you to the app for that line.'
    ],
    'Check back here whenever you do not know what to do.'
  ],
  brief: [
    'Two kinds of reading. The Daily Brief is the summary the Director got at 06:00. Cables are short official messages from the stations on the network (VANTA-3, North Relay, KESTREL and others), written in old telegram style.',
    [
      'Daily Brief: read the items in order. Blue record IDs, like SAT-025, open the record they came from.',
      'Cables: open each one marked NEW. The first word is its precedence (how urgent it is): ROUTINE, PRIORITY, IMMEDIATE or FLASH, from least to most. FM is the sender, SUBJ the subject, BT marks where the text starts and ends.',
      'Triage: a desk is a team of analysts with one subject (sound in the water, satellites, pictures, radio and so on). Read the cable, then press the desk whose subject it is. Each button says what that desk handles.'
    ],
    'Cables point at records. One cable in Triage does not come from any real station.'
  ],
  archive: [
    'Every record K-17 holds, in one list: reports, logs, intercepts, personnel files. Most of the story is in here.',
    [
      'Search by title, ID or subject, or filter by folder, classification and status.',
      'Tap a record ID to open it. On a computer, records open as tabs in one reader window.',
      'Inside a record, blue IDs link to other records. Follow them.'
    ],
    'The passphrases for the sealed records are written in ordinary records. Reading also raises your case rank.'
  ],
  explorer: [
    'The same records as the Archive Registry, shown as files in folders on the S: drive.',
    [
      'Pick a folder.',
      'Double-click a file (tap on a phone) to open it.',
      'The Internal folder lists the four sealed records.'
    ],
    'Use whichever you find easier: this or the Archive Registry.'
  ],
  vault: [
    'Where the four sealed records (0x00 to 0x03) are kept. Restoring them is the main goal.',
    [
      'Each needs a passphrase, written somewhere in records you can already read.',
      'They open in order: 0x01 only after 0x00, and so on.',
      'With a passphrase, type unlock <id> <passphrase> in the Secure Terminal. The terminal then lists who can approve; type approve <name>.'
    ],
    'Each restored record moves the story on and opens new records, tapes and read-ins. Stuck? Ask AEGIS-9 "What next?".'
  ],
  internal: [
    'The list of sealed records and whether each is restored.',
    ['Restored records open from here.', 'Locked ones are restored in the Secure Terminal.'],
    'Same list as the Encrypted Data Vault.'
  ],
  watch: [
    'The watchfloor screen: what is happening on the network right now. Satellites passing over, traffic on the links, staff chatting, and the watch condition (COND 4 is normal, COND 1 is critical).',
    [
      'Mostly you just glance at it. Passes and traffic run on real time.',
      'When an alarm goes off, acknowledge it or open the app it points to.',
      'Too noisy? Settings → Live operations → Quiet or Paused.'
    ],
    'The chatter changes as you restore records.'
  ],
  feed: [
    'Six camera stills from the sites. They are the last good frame from each camera, not live video.',
    [
      'Tap a channel to put it on the main monitor.',
      'Reticle hides or shows the crosshair.',
      'Each camera links to the record that uses it.'
    ],
    'To spot changes between two frames, use Image Compare.'
  ],
  imagery: [
    'The photo library: satellite, infrared, underwater and site photos.',
    ['Tap a photo to see it full size and read its caption.', 'Pin one to the Evidence Board if it matters.'],
    'Image Compare uses the same photos in pairs.'
  ],
  signals: [
    'Intercepted signals. The one that matters is channel 03: a hydrophone (underwater microphone) left on the seabed in 1984 that still sends something every 660 seconds.',
    [
      'Channel 03 is NIGHTGLASS: get read in at the Security Office first (one briefing, part of your billet).',
      'Listen to channel 03. The lamp flashes when it carries a pattern.',
      'Use the Morse pad to decode what you hear: tap · for short, − for long, and Chart shows the alphabet.',
      'Open the linked reports for the background.'
    ],
    'The Annex Tape Deck has the old recordings of the same channel.'
  ],
  satellite: [
    'Which satellite looks at which site, and when. Background screen: nothing to solve here.',
    ['Read the pass schedule.', 'Open the monitor for the current pass.'],
    'AOS means a satellite rises over a site, LOS that it sets.'
  ],
  map: [
    'A world wall of the network: sites, satellites, links and alarms, live.',
    [
      'Live wall: watch satellites and alarms move.',
      'Sites & records: pick a place to list what the archive holds about it.'
    ],
    'A quick way to find records about one place.'
  ],
  tech: [
    'Specification sheets for the aircraft, satellites, subs and kit the Directorate uses or tests.',
    ['Pick a category.', 'Open an item to read what it is and where it has been.', 'Items with ♪ have a sound clip.'],
    'Some kit here explains things seen in the records.'
  ],
  network: [
    'The status of the private network K-17 sits on. Background screen, mostly.',
    ['Read which sites are linked.', 'Enable air-gap cuts this workstation off the network. Restore it the same way.'],
    'Watch what still gets through when you are air-gapped.'
  ],
  comms: [
    'Your inbox. Messages from staff arrive here as the story moves.',
    [
      'Open a message to read it. Many cite a record: open it.',
      'A message from op-47-8 is not from anyone in the directory. Report it in Security Office → Reports within 10 minutes.'
    ],
    'New messages also show on the status board and in Notifications.'
  ],
  ai: [
    'AEGIS-9, the station computer you can ask questions. It only knows the K-17 archive.',
    [
      'Tap a routine, or type a question: a record ID, a programme, a person or a piece of kit.',
      'Stuck? Tap "What next?". Each time you ask, the hint gets clearer (three per sealed record).'
    ],
    'Its answers change as the story moves.'
  ],
  phone: [
    'The secure desk phone. Staff ring you with news, warnings and questions.',
    [
      'When it rings, press Answer. The call is encrypted only if the crypto key is in (the key comes out every time you lock; insert it from the toolbar).',
      'Missed a call? It leaves a voicemail here.',
      'Contacts: call anyone back. After someone has spoken to you, you can put evidence to them; their answer goes in your Case File as a statement.'
    ],
    'If someone asks about a compartment, check the Personnel Directory first: only answer people read in to it.'
  ],
  printer: [
    'Paper control. Every page you print is counted until it is shredded, burned or locked away.',
    [
      'Print from a record’s toolbar.',
      'Collect the page from the tray here.',
      'Shred it (SECRET and below), put it in the burn bag (anything) and seal the bag, or lock it in the Safe tab.',
      'Locking the workstation with paper still out is an infraction (a mark against you).'
    ],
    'Blue light shows the tracking dots every printer adds. One page in this tray was not printed here.'
  ],
  doors: [
    'Every badge swipe at K-17 today, on a floor plan. Each staff member has doors they normally use.',
    [
      'Tap a door to see only its swipes. Tap a swipe to see who, when, and whether they normally use that door.',
      'Off-pattern shows swipes at doors the person does not normally use. Most are harmless.',
      'Flag a swipe that should not be possible: one badge at two far-apart doors seconds apart, a badge of someone who left, a door with nobody behind it.'
    ],
    'Flags become evidence and can open a lower floor.'
  ],
  sync: [
    'Every clock on the network drifts a little. If they drift too far, the logs from different places stop lining up, and logs are evidence.',
    [
      'Red rows are out of tolerance (more than ±250 ms off).',
      'Press Slew to pull a clock back.',
      'Note any clock that will not come back.'
    ],
    'One clock will not be slewed.'
  ],
  tapes: [
    "Cmdr. Hale's reel-to-reel tapes of channel 03, recorded at the old NIGHTGLASS station from 1989.",
    [
      'Pick a reel and press Play. Scrub to move through it.',
      'Change speed, or play it backwards.',
      'Filter: Notch removes the steady 4.218 kHz tone so you hear what is under it. Band keeps only the tone, so Morse on it stands out.',
      'Every passage you hear clearly is written into your tape notes.'
    ],
    'Some reels open later in the story.'
  ],
  casefile: [
    'Your own file: score, case rank, what you have found, your clearance and the memos the Review sends when you rank up.',
    ['Check your findings and statements.', 'Read the memos.', 'Install AEGIS OS as an app from here.'],
    'Everything you prove ends up here.'
  ],
  security: [
    'The Security Office. Your clearance says how secret a record you may read; a read-in gives you access to one compartment (a named secret programme, like NIGHTGLASS).',
    [
      'Read-ins: start a briefing, answer three questions and sign to be read in. You can hold five at once; read out of one to make room.',
      'Requests: ask for a compartment you are not yet offered, citing records that show you need it.',
      'Reports: report any contact from op-47-8 within 10 minutes. Escorts: book one to read records kept in room 4-11.',
      'Clearance: your card (with your safe combination), reinvestigation form and counterintelligence file.'
    ],
    'Three infractions suspend your clearance until you pass a debrief here.'
  ],
  board: [
    'A wall where you pin evidence and tie it with string, to answer four open questions.',
    [
      'Pin records (Pin to board in any record), people, places, photos and notes.',
      'Tap two cards to tie them with string. Tap a tied pair again to cut it.',
      'Questions lists the four questions. Tie the right two records for each to confirm a theory.',
      'Evidence can be pinned too: a door swipe, a call or statement, a radar track.',
      'Case tab: pick an answer, cite up to four cards and present it to H. Arendt. Right answer with the right cards raises your rank; a wrong answer is on your record.'
    ],
    'Suggest strings and Leads point you at records worth pinning.'
  ],
  radar: [
    'Air traffic watch over the VANTA-3 airfield and the coast. Issued at case rank ANALYST, after a qualification: simulator, a Security briefing and a check ride with Kade.',
    [
      'Opening it takes the watch (or press Take the watch after a hand-over): planes appear and move even when the window is closed. Hand over the watch to stop.',
      'Each plane (track) gets a flight strip. Move it from New to Watching or Done.',
      'Pick a track and compare its squawk (transponder code), height, speed and heading with Plans & notices.',
      'No flight plan and squawk 7000? Press Radio it: that calls it on the guard frequency, the emergency channel every pilot listens to. Pick what you say. Lost pilots turn away.',
      'Red codes next to a callsign are emergencies: 7700 mayday (radio it and talk it down at VANTA-3), 7600 radio failure (log it), 7500 hijack (call Security).',
      'A transponder can lie: an "airliner" at 600 ft and 85 knots is not an airliner.',
      'Scramble the alert pair (two fighters): they roll down runway 27, then tap the scope to steer them. A storm over VANTA-3 grounds them. Watch their fuel.',
      'When the pair catches it, give an order: shadow it (an escort), force it to land (a smuggler), or shoot it down (only a drone: nobody on board).',
      'A red CONFLICT line joins two airliners at one height that are closing. Radio one of them and tell it to climb.',
      'Smugglers come in low off the sea and switch the transponder off at the coast. Force one down, or mark where it went below the radar and call the police.',
      'Call it in for what the fighters cannot fix: Security for hijacks, spies and the impossible, the Coast Guard for jammer ships, the police for smugglers. Send proof, or it comes back.',
      'IFF challenge asks a transponder for the military friend code. After you radio a track you can build an instruction: who, what, the number.',
      'When the pair catches something they send a photo: tap what gives it away. To force a plane down, rock the wings, then flares, then a warning shot.',
      'Scramble at a second target while the pair flies together and ALERT 2 breaks off. Call the tanker when fuel runs short.',
      'Drag a line out of a selected aircraft to give it a new heading. Clear landings one at a time in the Runway 27 queue; a mayday goes first.',
      'Gain and the clutter filter clean up the scope, but turned too far they hide storms, or slow drones.',
      'R-4808 is a weapons test range. When it is hot, close it if something uncleared is about to fly in. Leave the test traffic alone.',
      'Unsure of a skill? The Drills tab runs it on a cleared scope with a coach pointing at each step. Drills never count.'
    ],
    'Wrong calls bring angry calls and can be infractions. Right calls raise your case rank. The plain hints fade as you get better: urgent ones only after 15 right calls, none unless you ask after 40. The evening rush brings more traffic. Hand over the watch to get a graded report.'
  ],
  site: [
    'The K-17 building desk: doors, cameras, power and air. Issued at case rank SENIOR ANALYST once you are qualified on Air Watch, after a qualification with Varga.',
    [
      'Opening it takes the station (or press Take the station after a hand-over). Alarms arrive even when the window is closed and flash on the plan. Each alarm offers five actions; one is right.',
      'Held-open door: close and secure. Two people on one swipe: report to Security. Hot air inlet: raise airflow. Dead camera: send a technician. Scheduled tests and short power dips: log them.',
      'Plan: dots are people. Tap a door to lock or release it. Never lock an escape route (D-01, D-02, D-06). Tap a camera ◉ to check its clock.',
      'Power & air: tap a breaker to open it, but never the Hall C or watchfloor feeders. Run the generator test once a day. If G1 overloads, open breakers in the shedding order until it is under its limit.',
      "Badges: check each request against the staff roster and today's visitor bookings. Issue it only if every line matches."
    ],
    'An alarm left four minutes is missed. A locked escape route or a cut vital feeder is an infraction. A selected door has "Badge in with your card": the reader says why it refuses you. If the mains fail, Power & air shows how to start G1 and put it on the board. Drills practise one skill at a time and never count. Handing the station back shows your end-of-shift report.'
  ],
  out: [
    'The remote sites K-17 runs at night: the VANTA-3 airfield and the North Relay radio links. Issued at case rank INVESTIGATOR once you are qualified on Site Control, after a qualification with Kade.',
    [
      'Opening it takes the station (or press Take the station after a hand-over). Tasks arrive for the airfield and the relay; each tab shows how many wait.',
      'A task has a checklist: set the controls until every line is ticked, then confirm.',
      'Airfield: arrester cables (wires that catch landing jets) up for hook landings, down for take-offs. The plough only drives onto a closed runway.',
      'Wind: the crosswind on the runway in use must stay under 15 kt. When the wind shifts, switch to the runway (09/27 or 04/22) that points closest into it. Gulls or deer on the runway: send the bird patrol.',
      'Alert pair: after a landing, refuel ALERT 1 first and arm it after, never both at once. Set readiness as Kade asks; scrambles go from ready-5.',
      'Jamming: hop the link to a clean sub-channel (the tall red bar is the jammer), then turn the direction finder until the signal is 90% or more, and report.',
      'North Relay: tap a circle to move traffic onto a link. A failed link carries nothing, no link may go over capacity, and secret traffic never goes over HF (open radio).',
      'Hangar 2 belongs to IRON VEIL: report it, never operate it.',
      'Field trip tab: take the supply flight to VANTA-3 (runway clear, no storm) and look at what the records point at.'
    ],
    'A task left three minutes is missed. A storm front snows over the runway. Drills practise one skill at a time and never count. Handing the station back shows your end-of-shift report.'
  ],
  cmd: [
    'The three actions that change the whole of K-17: a site lockdown, an evacuation, and cutting JANUS off the clocks. Issued at case rank INVESTIGATOR once you are qualified on Outstations, after a qualification: simulator, read-in and check ride.',
    [
      'Opening it takes the station (or press Take the station after a hand-over). Situations arrive: smoke, a threat call, a copied badge, a test, an alarm that is not ours, the clock jumping.',
      'Pick one action for each. Evacuate for fire or a device; lock down for an intruder inside the site; report what belongs to Security or IRON VEIL; log what is expected.',
      'Lockdown and the clock cut (🔑) need a second person: a code card holder who is here (the night watch supervisor or the security officer; never yourself). Then read the authenticator at the grid square shown (like C4) off the Code card tab. Evacuation never waits.',
      'Every evacuation, lockdown and clock cut gets a write-up on the Log tab: what happened, what you did, who countersigned, and the time from the site master clock (as in the station log), not the archive time service.',
      'Evacuating is live: open the escape doors away from the smoke or the device, sound the alarm, then deal with the muster count. Anyone missing goes to the fire service by name; nobody goes back in.',
      'A threat call: keep the caller talking. Ask where, then when, before they hang up; where tells you which door not to use.',
      'A fire always lifts a lockdown. Before you cut the clocks, print the clock log: once they are cut, only paper keeps the second clock.',
      'The Clocks tab shows where the archive time service takes its time from. All clear puts the site back to normal.'
    ],
    'A situation left three minutes is missed. Drills practise one skill at a time and never count. Handing the station back shows your end-of-shift report.'
  ],
  kes: [
    'The NIGHTGLASS dive station: the survey ship KESTREL holding station over Contact 118, and the ROV SKATE-4 on its tether, 340 m down. Issued after Site Command, with a KESTREL read-in, after a qualification with Sato.',
    [
      'Opening it takes the station (or press Take the station after a hand-over). The Dive tab is a side view: ship, buoy, tether, the ROV and the four modules of the 1984 station.',
      'Situations arrive: a dive window, drift, rising swell, tether wear, the light in module C, the buoy packet, the old cable. Pick one action for each.',
      'A dive window is a plan: pick a start hour whose three hours all stay at sea state 3 or below (none in the forecast: hold), and a 400 m tether (depth plus 10–20 % slack). A planned launch goes when its hour comes.',
      'A sonar search: sweep up to three of the four lanes (the current ran east, so not lane 1), then tap the contact that casts a long, straight-edged shadow. A short straight shadow is a drum; a ragged one is rock.',
      'A survey run is flown by hand: the arrow pad moves SKATE-4 to the yellow ring, then take the picture. Keep off the seabed (silt blinds the camera) and never go in through the hatch of module C.',
      'A snagged tether: tension climbs to 100% and it parts. Pay out slack first, then fly back round the same side of the post the tether went down. Never haul in on a snag.',
      'A dive window comes with a forecast (Weather tab). Launch only if the sea state stays at 3 or below for all three hours of the dive; otherwise hold.',
      'With the ROV down, recover it before anything else: before the ship repositions, before the weather. Nothing goes inside module C.',
      'The buoy and the old data cable belong to the Independent Review: report, never switch off or cut.',
      'Link lost (the North Relay is jammed): nobody ashore can see the dive. Recover SKATE-4, or keep it on deck.',
      'A linked incident (storm night, an evacuation, an intruder, a jammed relay) shows the Incident board at the top of every station on duty. Each station has its part; tap a part to open that station. When it closes, the board shows the after-action report. The story’s events (the blackout, the relay line, the switch-off) are incidents too: your mentor and H. Arendt write to you about each one. The Case File keeps the incident log.',
      'After the switch-off, each mentor you qualified under writes a farewell. With trust of 3 or more they sign your reference and leave a keepsake on your desk; with trust of −2 or less they refuse to sign it. A switch-off graded C or lower on the Incident board weakens H. Arendt’s report. A few minutes later, “One month later” tells you what your choices changed, and the Final report sums up your posting (reopen it from Mission Control or the career record).'
    ],
    'A situation left three minutes is missed. Drills practise one skill at a time and never count. Handing the station back shows your end-of-shift report.'
  ],
  ach: [
    'A method for not trusting the first explanation. Four explanations for channel 03 across the top, the evidence down the side.',
    [
      'For each cell ask: does this evidence fit this explanation? C fits, I rules it out, N says nothing either way.',
      'Tap a cell to change its mark.',
      'When every cell is marked, send it. The explanation with the fewest I marks survives.'
    ],
    'More rows appear as you find the evidence.'
  ],
  compare: [
    'Two photos of the same place taken at different times. Find what changed.',
    [
      'Pick a pair. Read the question above the image.',
      'Blink flips between the two, Slider wipes across, Difference highlights changes.',
      'When you see it, tap that spot on the image to log the finding.'
    ],
    'Each finding raises your case rank and is evidence for the board.'
  ],
  people: [
    'Staff files and the org chart. Who is read in to what decides who you may talk to about it.',
    [
      'Search or browse. Open a file for desk, clearance, read-ins, phone extension and whether they are on shift.',
      'What you have: their badge swipes, your calls with them, statements and their polygraph.',
      'Notes: your own notes, or report a concern to Security (an unfounded report counts against you).',
      'Org chart shows who reports to whom.'
    ],
    'Check here before you answer anyone about a compartment.'
  ],
  accesslog: [
    'The audit trail: every time anyone opened, printed or changed a record, with the time and the terminal. Your own actions are here too.',
    [
      'My session shows only your actions. Anomalies shows entries that look wrong.',
      'Tap a name to open their personnel file.',
      'Look for entries nobody could have made, or made before they happened.'
    ],
    'Some entries are stamped before they happened.'
  ],
  redact: [
    'The Review wants to publish three records. You black out what must stay secret before they go.',
    [
      'Pick a release.',
      'Tap text to black it out: who found it, their names and desks, and the keys, databases, firmware, buoys or receivers it came through.',
      'Leave what happened, where, when and the conclusion. Then release it.'
    ],
    'Leaking secret text is an infraction; blacking out a fact hides evidence. Clean releases count in Case Closure.'
  ],
  shreds: [
    'A strip-shredded page from 1991 that Orlov found in an archive box.',
    ['Tap a strip, then another, to swap them.', 'Keep going until the lines read across.'],
    'What the page says, and who shredded it.'
  ],
  fiche: [
    'Microfiche is tiny photographed pages on a film card. This one is the North Annex index card from AR-053.',
    [
      'Drag the card under the lens.',
      'Turn Focus until the text is sharp. Lamp makes it brighter.',
      'Read the frames in order and note the one that is out of place.'
    ],
    'A frame filed where it should not be.'
  ],
  typelab: [
    'Every typewriter has small faults: a letter that sits high, prints faint, fills in or drops out. The faults identify the machine, so they show which machine really typed a page.',
    [
      'Read each known machine’s two faults on its sample line.',
      'Read an old page under the loupe and look for the same faults.',
      'Name the machine that typed it.'
    ],
    'One 1991 page was typed on a machine delivered in 2010.'
  ],
  polygraph: [
    'A lie detector. Your own periodic examination, and a Staff tab where you judge other people’s answers.',
    [
      'Your exam: press Begin, then answer each question Yes or No before the bar runs out. Telling the truth is never a fail; a lie or no answer shows up.',
      'Staff: the instrument shows calm or a spike. You decide if each answer is true by checking the door log and the records. A spike does not mean a lie.'
    ],
    'The result changes your clearance card and what you may request.'
  ],
  closure: [
    'Your final report to the Independent Review: what really happened.',
    [
      'Pick an answer for each question.',
      'Your evidence on file is listed under each one.',
      'File it. You can revise and file again.'
    ],
    'Scored on whether you are right, whether you proved it, and how you behaved.'
  ],
  sl4: [
    'The old JANUS computer in room 4-11, still running. You can log in once you have proved the room exists.',
    [
      'Prove the room: restore 0x01 and 0x02, then tie room 4-11 on the Evidence Board or flag op-47-8 in the door log.',
      'Then type ssh k17-sl4-11 in the Secure Terminal.'
    ],
    'It answers 660 seconds ahead.'
  ],
  terminal: [
    'A command line. Type commands instead of tapping. It is the only way to restore sealed records.',
    [
      'Type help for the list of commands.',
      'unlock <id> <passphrase> restores a sealed record. approve <name> names the second person who must agree.',
      'Tab completes a word; ↑ brings back the last command.'
    ],
    'Sealed records, audits and k17-sl4-11.'
  ],
  rumors: [
    'Public rumours about K-17 and the Directorate, each with a short official assessment. Background reading.',
    ['Tap a rumour to read its assessment.'],
    'A few are closer to the truth than the official record.'
  ],
  hardware: [
    'The computer behind this workstation. Background screen: nothing to solve here.',
    ['Read the specification.'],
    'Nothing classified.'
  ],
  server: [
    'The K-17 computer hall and its cooling. Background screen.',
    ['Run the coolant diagnostic.'],
    'Rack row C runs warm.'
  ],
  taskman: [
    'Programs running on this workstation. Background screen: nothing to solve here.',
    ['Refresh the list.', 'Run the alert test.'],
    ''
  ],
  recycle: [
    'Deleted files, wiped. Mostly.',
    ['Inspect the metadata that survived.'],
    'A small clue for the first sealed record.'
  ],
  settings: [
    'Your preferences.',
    [
      'Interface size and text size if things are too small.',
      'Live operations: turn the pop-ups down or off.',
      'Call voices: recorded voices, or captions only.',
      'Move your progress: copy a code here, paste it on another device.'
    ],
    'Reset is here too (press twice).'
  ],
  guide: [
    'This handbook.',
    ['Pick a section, or search everything.', '? Help in any window opens that app’s page here.'],
    'Tasking lists what to do next.'
  ]
};

// "Stuck?" hints in puzzle apps (js/guide.js stuckBar): vague first, then the method, then close to the answer.
// Evidence Board and Image Compare build theirs from live data instead (hintsFor in js/guide.js).
const puzzleHints = {
  doors: [
    'Most swipes are normal, and a denied swipe just means the reader worked. You are looking for five swipes that cannot have happened.',
    'For each odd swipe ask: is this person still here, could anyone cross the site that fast, and is the time later than now?',
    'Look at Voss at 04:41, Rusk at 09:12 (two doors 14 seconds apart) and Hale at 13:58. Later in the case, also room 4-11 and a swipe under your own name.'
  ],
  sync: [
    'Red rows are more than 250 ms off. Press Slew to pull one back to the reference.',
    'Every registered clock comes back when you slew it. Look at the bottom row: a peer nobody registered.',
    'Slew 10.17.4.11. It refuses, because it is exactly 660 s ahead, and that refusal is the finding.'
  ],
  fiche: [
    'Drag the index card under the lens, then turn Focus until the letters are sharp. Lamp helps on dark frames.',
    'The frames run in box order. Read them one by one and look for one whose box or date does not fit.',
    'Look where box 19 should be, and check the date on that frame.'
  ],
  shreds: [
    'Tap one strip, then another, to swap them.',
    'Look for a word cut in two, like ELEVEN or CHANNEL, and put the two strips that hold it side by side.',
    'Fix one strip at a time: find the strip whose letters carry on from the last one in place, and swap it next to it.'
  ],
  typelab: [
    'Each known machine has two faults, shown on its sample line.',
    'Under the loupe, look at single letters: one sits high, one prints faint, one is filled in, one is missing.',
    'Find the two faults on the old page. Only one machine has that same pair.'
  ],
  redact: [
    'Black out how we know. Keep what we know.',
    'Black out who found it (names, desks) and what it came through (keys, databases, firmware, buoys, receivers).',
    'Keep what happened, where, when and the conclusion. If blacking out a phrase would hide the fact itself, keep it.'
  ],
  ach: [
    'Mark every cell: C if the evidence fits the explanation, I if it rules it out, N if it says nothing either way.',
    'Ask of each cell: if this explanation were true, could this evidence still exist? If not, it is I.',
    'Do not count C marks. One solid I sinks an explanation; the one with the fewest I marks survives.'
  ],
  polygraph: [
    'Your own exam: answer truthfully. Your answers are checked against your audit trail, and silence counts against you.',
    'Staff exams: a spike can be nerves and calm can be practice. The instrument does not decide; the records do.',
    'Check what each person says against the Badge & Door Log and their file. If the records back them, mark it true, spike or not.'
  ],
  tapes: [
    'Play each reel at normal speed first. Passages you hear clearly go into your tape notes.',
    'The steady tone hides things. Try Notch to strip it out, and try playing reels backwards.',
    'Band keeps only the tone, so Morse on it shows up in your notes. One message sits under the tone and was recorded backwards: Notch on, then play it in reverse.'
  ],
  signals: [
    'No Listen button? Channel 03 needs a NIGHTGLASS read-in: Security Office, Read-ins.',
    'Listen until the lamp flashes: that is a pattern on the carrier.',
    'Short flashes are dots, long ones dashes. Tap them on the Morse pad and press next letter after each letter.',
    'Chart shows the alphabet. The Annex Tape Deck has recordings of the same carrier you can slow down.'
  ],
  accesslog: [
    'Anomalies filters the log down to entries that look wrong.',
    'Look for entries from an account that was retired, or from a terminal nobody can find.',
    'Look for op-47-8, and for any entry stamped later than the current time. Both show up once the first sealed record is open.'
  ]
};
