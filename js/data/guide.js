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
    'An investigation wall. Pin records, people, places, photos, notes and evidence (door swipes, calls, statements, radar tracks); tie them with string and label the strings. Pick a card to see what it might connect to; Leads lists records the wall points at; the timeline puts the cards in order. Tie the right records to answer the open questions, then present your case to H. Arendt in the Case tab.'
  ],
  [
    'radar',
    'Air Watch: the live air picture over Outpost VANTA-3 and the coast. Reach case rank ANALYST, then qualify: simulator, duty read-in, check ride. Identify each track against the flight plans; call pilots on guard and pick what you say; scramble the alert pair and steer it by tapping the scope; close the range when something uncleared is about to enter a hot R-4808. Flight strips sort tracks into New, Watching and Done (drag them or use the arrows). Some transponders lie.'
  ],
  [
    'site',
    'Site Control: the K-17 site desk. Reach case rank SENIOR ANALYST, then qualify: simulator, duty read-in, check ride. A live plan shows people badging through doors and alarms where they happen: tap a door to lock it (never the escape routes), a camera ◉ to check its clock. Power & air is a one-line diagram: open breakers, run the daily generator test, set airflow.'
  ],
  [
    'out',
    'Outstations: tier 3, the VANTA-3 airfield and the North Relay links. Reach case rank INVESTIGATOR, then qualify. Airfield: set the runway, lights, arrester cables and Hangar 1, send the plough, call vehicles off; each task ticks live as you get it right. North Relay: route traffic over four links, move it when one fails, never put secret traffic on HF.'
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

// ---------- Per-app pages (Apps section, and each window's ? Help) ----------
// id: [why it exists at K-17, how to use it (steps), where it leads]
const guideHow = {
  induct: [
    'Every operator posted to K-17 spends a first shift with the Security Officer before they are trusted alone.',
    [
      'Do the highlighted step; the others wait their turn.',
      'Each step names the app to open and what to press.',
      'Skip it if you know the station; replay it any time.'
    ],
    'Issues your apps one by one. Ends with a message from Quill.'
  ],
  brief: [
    "The watchfloor's day starts here: what the Director was told at 06:00, and what the stations have sent since.",
    [
      'Daily Brief: read the items in order; blue record IDs open the record.',
      'Cables: open each cable marked NEW. They arrive while you work.',
      'Triage: read the cable at the top and press the desk that owns it.'
    ],
    'Cables point at records. The odd cable in Triage is not from any station.'
  ],
  mission: [
    "Operations' tasking board for the NIGHTGLASS correlation.",
    [
      'Read the current operation.',
      'Run the correlation sequence and read its log.',
      'Open the imagery archive from here.'
    ],
    'Reconnaissance Imagery, and the 660-second discrepancy.'
  ],
  archive: [
    'Every record K-17 holds, in one index. If it is not in the registry, officially it does not exist.',
    [
      'Search by title, ID, subject or file name.',
      'Filter by directory, classification and status.',
      'Tap a record ID to open it. Each record opens in its own window.'
    ],
    'Every investigation starts with a record. Cross-references at the foot of each one lead on.'
  ],
  explorer: [
    'The same archive, as the file server sees it: folder by folder on the S: drive.',
    [
      'Pick a folder on the left.',
      'Double-click (or tap) a file to open it.',
      'Internal — Eyes Only lists the sealed records.'
    ],
    'The sealed records, and the Encrypted Data Vault.'
  ],
  vault: [
    'Four records were sealed by the Directorate. The Review wants them back. Each is chained to the one before.',
    [
      'Find the passphrase for the next record in the records already open to you.',
      'In the Secure Terminal type: unlock <id> <passphrase>.',
      'The terminal then lists who can approve. Type approve <name>.'
    ],
    'Each restored record moves the story on and opens new records, reels and read-ins.'
  ],
  watch: [
    'The live picture of the network: satellite passes, link traffic, the staff channel and the readiness condition.',
    [
      'Watch the passes and traffic; they run on real time.',
      'Acknowledge an alarm, or open the app it points to.',
      'Settings → Live operations quiets or pauses it.'
    ],
    'The chatter changes as you restore records. Channel 03 comes online.'
  ],
  feed: [
    'The site cameras. Analysts check them for what changed since the last look.',
    [
      'Pick a camera from the toolbar or the wall.',
      'Turn on the reticle to measure.',
      'Compare a still against an older one in Image Compare.'
    ],
    'Image Compare and the evidence board.'
  ],
  imagery: [
    'Reconnaissance photographs, each with the analyst’s reading.',
    [
      'Open a photo to read the analysis.',
      'Open the linked record from the photo.',
      'Pin what matters to the Evidence Board.'
    ],
    'Image Compare, and the records each photo cites.'
  ],
  signals: [
    'SIGINT intercepts, including the legacy hydrophone on channel 03.',
    [
      'Capture a signal sample.',
      'Listen to channel 03; the lamp flashes on structured content.',
      'Use the Morse pad to decode what you hear.'
    ],
    'The NIGHTGLASS reports, the LANTERN reels and the 660-second spacing.'
  ],
  satellite: [
    'The orbital tasking queue: who gets which satellite on which pass.',
    ['Read the queue and its conflicts.', 'Open the monitor for a pass.'],
    'Pass conflicts also arrive as cables for Triage.'
  ],
  map: [
    'The ops wall: every site, satellite ground track and network link, live.',
    [
      'Pick a site to see what the archive holds for it.',
      'Open its imagery or records from the list.',
      'Alarms flash at their site.'
    ],
    'Records and photos for each place.'
  ],
  tech: [
    'The technical programmes and the equipment they run, from the 1980s on.',
    ['Pick a category.', 'Open an item to read its specification and history.', 'Some items carry audio: play it.'],
    'Equipment records cite incidents, and incidents cite people.'
  ],
  network: [
    'The black network: which nodes exist and who talks to whom.',
    ['Read the node list.', 'Run its checks.'],
    'k17-sl4-11 is on it, on a path nobody installed.'
  ],
  comms: [
    'Authenticated messages from the desks, and some that are not authenticated.',
    [
      'Open a message to read it.',
      'Open its attachment.',
      'Unauthenticated messages come from outside the directory: report the contact.'
    ],
    'Messages arrive as the story moves. Reports go to the Security Office.'
  ],
  ai: [
    'AEGIS-9, the local analyst model. It has read everything you have, and keeps its own clock.',
    [
      'Pick an analysis routine.',
      'Ask it a question in plain words.',
      'Stuck? Ask "What next?": three hints, each clearer than the last.'
    ],
    'The hints for the sealed records.'
  ],
  phone: [
    'The secure telephone (STE). Staff call you; you call them. Classified talk only on a secure line.',
    [
      'Answer a ringing call. It goes secure with the crypto key in.',
      'Call anyone back from Contacts, or dial an extension.',
      'Once someone has spoken, put evidence to them; their statement goes to the Case File.'
    ],
    'Statements, voicemail, and calls nobody placed.'
  ],
  printer: [
    'Paper control. Every page you print is counted until it is destroyed or locked away.',
    [
      'Print from a record’s toolbar.',
      'Collect the page from the tray.',
      'Shred it (SECRET and below), burn-bag it (anything), or put it in the safe and lock the safe.'
    ],
    'Blue light shows the tracking dots on every page. One page in this tray was not printed here.'
  ],
  doors: [
    'Every badge swipe at K-17 today, on the floor plan.',
    [
      'Tap a door to filter its swipes.',
      'Switch to Off-pattern: swipes by people whose day does not pass that door.',
      'Flag a swipe that should not be possible.'
    ],
    'Flagged swipes open a lower floor and become evidence.'
  ],
  sync: [
    'Every clock on the black network drifts. Logs that do not line up are useless as evidence.',
    ['Find peers out of tolerance (red).', 'Slew each one back.', 'Note any peer that refuses.'],
    'One peer will not be slewed, and it is exactly 660 s ahead.'
  ],
  tapes: [
    "Cmdr. Hale's LANTERN reels from the North Annex, recorded on channel 03.",
    [
      'Pick a reel; scrub to a point.',
      'Change speed, play backwards, filter the 4.218 kHz carrier (Notch removes it, Band keeps only it).',
      'Clear passages go into your tape notes.'
    ],
    'A message under the carrier, recorded backwards.'
  ],
  casefile: [
    'Your own file: what you have found, your clearance and read-ins, and memos from the Review.',
    ['Check your findings and statements.', 'Read the Review’s memos.', 'Install AEGIS as an app from here.'],
    'Everything you prove ends up here.'
  ],
  security: [
    'The Security Office: your clearance, your compartments, and what the Office knows about you.',
    [
      'Read-ins: take a briefing to be read in; read out to make room.',
      'Requests: ask for a compartment, citing records.',
      'Reports and Escorts: report contacts, sign visitors in.',
      'Clearance: your card, safe combination, reinvestigation and CI file.'
    ],
    'Read-ins open records. Infractions suspend you.'
  ],
  board: [
    'The investigation wall: the Review wants your reasoning, not only your conclusions.',
    [
      'Pin records, people, places, photos and notes.',
      'Tie two cards with string and label it.',
      'Answer the open questions by tying the right records.',
      'Pin evidence too: a door swipe (Badge & Door Log), a call or statement (a dossier’s What you have tab), a radar track (Air Watch).',
      'Case tab: choose an answer, cite up to four cards that prove it, and present it to H. Arendt. Right answer with the right cards is accepted and raises your rank; a wrong answer is on your record.'
    ],
    'Leads lists records the wall points at; the timeline puts cards in order.'
  ],
  radar: [
    'VANTA-3 cannot watch its own sky, so K-17 does. Most traffic is harmless; the job is knowing which is not. Case rank ANALYST, then qualification: simulator, duty read-in with Security, check ride under Kade.',
    [
      'Opening it takes the watch: tracks appear and move whether the window is open or not. Hand over the watch to stop.',
      'Flight strips: every new track gets a strip in New. Move it to Watching or Done with the arrows, or drag it.',
      'Pick a track. Read its squawk, height, speed, heading and zone, and compare them with Plans & notices.',
      'No flight plan and squawk 7000? Call it on guard and pick what you say. Lost pilots turn away when called.',
      'A transponder can lie: an airliner callsign at 600 ft and 85 knots is not an airliner.',
      'Scramble intercept launches the alert pair. Tap the scope to steer it; it catches the target when close, and comes home on low fuel.',
      'Close the range when something uncleared is about to enter a hot R-4808. Report what should not be possible. Leave the range traffic alone.'
    ],
    'Wrong calls bring calls from Kade or Quill, and some are infractions. Right calls count towards your case rank.'
  ],
  site: [
    'Tier 2 of the facility controls: the K-17 site desk. Case rank SENIOR ANALYST, then qualification: simulator, duty read-in with Security, check ride under Varga.',
    [
      'Opening it takes the desk. Alarms arrive whether the window is open or not and flash on the plan where they happen; each offers the same five actions and one is right.',
      'Held-open door: close and secure. Two through on one swipe: report to Security. Hot inlet: raise airflow. Dead camera: send a technician. Scheduled tests and UPS-carried dips: log.',
      'Plan: the dots are people badging through doors. Tap a door to lock or release it; a locked door turns people back. Never lock an escape route (D-01, D-02, D-06). Tap a camera ◉ to check its clock.',
      'Power & air: a one-line diagram from grid and generator to each feeder. Tap a breaker to open it, but never Hall C or the watchfloor. Run the generator test once a day and compare the feeders with the site meter.',
      'Time & log: where each clock takes its time from, and everything this desk did.'
    ],
    'An alarm left for four minutes counts as missed; a missed perimeter alarm, a locked escape route or a cut vital feeder is an infraction. Right calls count towards your case rank.'
  ],
  out: [
    'Tier 3 of the facility controls: the outstations. K-17 runs the VANTA-3 airfield and the North Relay links at night. Case rank INVESTIGATOR, then qualification under Kade.',
    [
      'Opening it takes the desk. Tasks arrive for the airfield and the relay; each tab shows how many are waiting.',
      'A task with a checklist: set the controls until every line is ticked, then confirm. Confirming early is a wrong call.',
      'Airfield: hook landings need the arrester cables up, take-offs need them down. The plough only drives onto a closed runway. Call FUEL 2 off when it wanders onto the runway.',
      'When the Air Watch alert pair comes home, the airfield gets a landing task.',
      'North Relay: tap a circle to move traffic onto a link. A failed link carries nothing; no link may run over its capacity; secret traffic never goes over HF.',
      'Hangar 2 is IRON VEIL: report it, never operate it.'
    ],
    'A task left three minutes is missed. A jet cleared onto an occupied runway, secret traffic in the clear and touching Hangar 2 are infractions.'
  ],

  ach: [
    'Analysis of competing hypotheses: the Review’s method for not believing the first explanation.',
    [
      'Each row is evidence; each column an explanation.',
      'Mark C (consistent), I (inconsistent) or N (neither).',
      'Send it when enough rows are filled. The explanation with the fewest I survives.'
    ],
    'Rows appear as you find the evidence they need.'
  ],
  compare: [
    'Change detection: two images side by side, to find what moved.',
    ['Pick a pair.', 'Look for the difference and mark it.'],
    'Findings count toward your Case File.'
  ],
  people: [
    'Staff dossiers and the org chart. Who is read in to what decides who you may talk to.',
    [
      'Search or browse the directory.',
      'Open a dossier: desk, clearance, read-ins, extension, and whether they are on shift. ☎ Call rings them.',
      'What you have: their badge swipes today, your calls with them, statements they gave you, and their staff examination.',
      'Notes: write your own notes on them, or report a concern to the Security Office. An unfounded report counts against you.',
      'Org chart shows who reports to whom.'
    ],
    'Need-to-know: check here before you answer anyone.'
  ],
  accesslog: [
    'The audit trail: who opened what, when, from which terminal. Yours included.',
    ['Filter by person or record.', 'Open a personnel record from a row.', 'Look for opens nobody could have made.'],
    'Some entries are stamped before they happened.'
  ],
  redact: [
    'The Review asked for records it may publish. Sources and methods stay secret; facts do not.',
    [
      'Pick a release.',
      'Black out sources, methods and names.',
      'Release it. Leaking classified text is an infraction; hiding a fact hides evidence.'
    ],
    'Clean releases count in Case Closure.'
  ],
  shreds: [
    'Orlov found one strip-cut page in box 19 of the 1991 archive.',
    ['Tap a strip, then another, to swap them.', 'Keep going until the lines read.'],
    'What the page says, and who shredded it.'
  ],
  fiche: [
    'The North Annex index card from AR-053, on microfiche.',
    ['Drag the card under the lens.', 'Turn the focus knob until it is sharp.', 'Note any frame that is out of order.'],
    'A frame filed where it should not be.'
  ],
  typelab: [
    'Questioned documents: every typewriter leaves defects, and defects date a page.',
    [
      'Read each machine’s two defects.',
      'Read a page dated before 2000 and look for the same defects.',
      'Match the page to its machine.'
    ],
    'One 1991 page was typed on a machine delivered in 2010.'
  ],
  polygraph: [
    'Your periodic examination, and Staff: you read other people’s.',
    [
      'Start, then answer each question Yes or No in time.',
      'A truthful yes is an admission, not a failure; a lie or silence is a response.',
      'Staff: mark each answer true or false against the records.'
    ],
    'The result changes your clearance and what you may request.'
  ],
  closure: [
    'Your final memo to the Independent Review.',
    ['Answer each conclusion.', 'Cite the record that proves it.', 'File. You can revise and refile.'],
    'Scored on whether you are right, whether you proved it, and how you behaved.'
  ],
  sl4: [
    'The old JANUS terminal in room 4-11, still powered.',
    ['Prove the room first.', 'In the Secure Terminal: ssh k17-sl4-11.'],
    'It answers 660 seconds ahead.'
  ],
  terminal: [
    'The command line. Faster than the apps, and the only way into some things.',
    [
      'Type help for the list.',
      'unlock <id> <passphrase> restores a sealed record; approve finds a second person.',
      'Tab completes; ↑ recalls.'
    ],
    'Sealed records, audits and k17-sl4-11.'
  ],
  rumors: [
    'What staff and the public say about K-17, tracked by the PSYOP desk.',
    ['Open a rumour to read its assessment.', 'Check it against the records.'],
    'Some rumours are closer than the official record.'
  ],
  hardware: ['This workstation, as engineering sees it.', ['Read the specification.'], 'Nothing classified.'],
  server: ['The K-17 compute hall and its cooling.', ['Run the coolant diagnostic.'], 'Rack row C runs warm.'],
  taskman: [
    'Processes running on this workstation.',
    ['Refresh the list.', 'Run the alert test.'],
    'Some processes are not yours.'
  ],
  recycle: ['Deleted files, sanitised. Mostly.', ['Inspect the metadata.'], 'Residue of what was deleted.'],
  settings: [
    'Your workstation’s preferences.',
    [
      'Interface size and text size if text is too small.',
      'Call voices: recorded voices, or captions only.',
      'Move your progress: copy a code here, paste it on another device.'
    ],
    'Reset is here too (press twice).'
  ],
  guide: [
    'This handbook.',
    ['Pick a section, or search everything.', '? Help in any window opens its page here.'],
    'Tasking lists what to do next.'
  ]
};
