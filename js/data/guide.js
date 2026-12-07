// Operator Handbook (js/guide.js): plain-language explanations of the workstation.
// Written as the Directorate's own induction guide. Programmes, places and people come from
// js/data/glossary.js; record ID prefixes from docTypes; markings from js/records.js.

// The opening paragraph of the handbook.
const guideForeword =
  'Issued to every operator posted to Site K-17. Read it once now and keep it open later. Nothing in this handbook is classified; almost everything it describes is.';
// What to do first. [title, text]
const guideStart = [
  [
    'Who you are',
    'You are operator A-7742-06, signed in at terminal K17-WS-0614 on Site K-17. Your clearance is TOP SECRET with SCI access, Level 5. The Independent Review has set this session up as a "reference session": a clean account with no history on K-17, used to check the archive.'
  ],
  [
    'What you are here to do',
    'Read the archive, follow the cross-references, and restore the four sealed records in the Encrypted Data Vault. Each record you restore moves the review on. Your progress is saved in this browser.'
  ],
  [
    'Where to start',
    "Open the Daily Brief for today's picture, then Mission Control for your objectives. The Archive Registry lists every record. Any blue record ID (like AU-066) opens that record."
  ],
  [
    'Reading a record',
    'The coloured banner at the top and bottom is the record\'s classification. The panel "About this record" on the right explains the document type and any names, places and terms it mentions. On a computer, records open as tabs in one reader window: click a tab to switch, × or a middle-click to close it, and Pop out to give a record its own window. Old paper has more to show: see Paper & kit.'
  ],
  [
    'Finding your way',
    'Each app has the same frame: its sections down the left, a toolbar with Refresh and Help along the top, and a status line at the bottom.'
  ],
  [
    'When you are stuck',
    'Mission Control gives hints. The Secure Terminal has commands for searching and auditing (type help). The Case File keeps your findings and your clearance.'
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
    "Start here each day. The Director's brief and the cable traffic that arrives while you work. Triage: route each routine cable to the desk that owns it, as fast and as right as you can."
  ],
  ['mission', 'Your objectives, progress and hints.'],
  ['archive', 'The master index of every record. Filter by directory, classification and status.'],
  ['explorer', 'The same records as files, folder by folder.'],
  ['vault', 'Where sealed records are restored. Each needs a passphrase found in other records.'],
  ['watch', 'Live operations: satellite passes, link traffic, staff chatter and alarms.'],
  ['feed', 'Site cameras. Switch feeds and look for what changed.'],
  ['imagery', "Reconnaissance photographs with an analyst's reading."],
  ['signals', 'Intercepted signals and their waveforms.'],
  ['satellite', 'The satellite tasking queue.'],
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
    "The LANTERN tape deck: Cmdr. Hale's channel 03 reels from the North Annex. Scrub, change speed, play backwards, and filter the 4.218 kHz carrier: Notch removes it, Band keeps only it. Clear passages go into your tape notes."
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
    'An investigation wall. Pin records, people, places, photos and notes; tie them with string and label the strings. Pick a card to see what it might connect to; Leads lists records the wall points at; the timeline puts the cards in order. Tie the right records to answer the open questions.'
  ],
  ['compare', 'Put two images side by side.'],
  ['people', 'Staff dossiers and the org chart.'],
  ['accesslog', 'The audit trail: who opened what, and from which terminal.'],
  ['terminal', 'Command line. Type help for the list.'],
  ['rumors', 'Rumors tracked by the PSYOP desk.'],
  ['hardware', "This workstation's hardware."],
  ['server', 'The K-17 compute hall.'],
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
    `The Security Office turns up unannounced. You get ${SPOT_SECS} seconds: every page in a closed container, the safe shut. Fail and it is an infraction. At night Petrov does the rounds.`,
    'printer'
  ],
  [
    'At your desk',
    'After hours',
    'tip',
    "From 20:00 to 06:00 on your own clock, Petrov's skeleton crew has the watchfloor. Most offices go to voicemail, and room 4-11 opens on its own every eleven minutes."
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
    'LANTERN tapes',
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
