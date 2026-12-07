// Operator Handbook (js/guide.js): plain-language explanations of the workstation.
// Written as the Directorate's own induction guide. Programmes, places and people come from
// js/data/glossary.js; record ID prefixes from docTypes; markings from js/records.js.

// What to do first. [title, text]
const guideStart=[
 ['Who you are','You are operator A-7742-06, signed in at terminal K17-WS-0614 on Site K-17. Your clearance is TOP SECRET with SCI access, Level 5. The Independent Review has set this session up as a "reference session": a clean account with no history on K-17, used to check the archive.'],
 ['What you are here to do','Read the archive, follow the cross-references, and restore the four sealed records in the Encrypted Data Vault. Each record you restore moves the review on. Your progress is saved in this browser.'],
 ['Where to start','Open the Daily Brief for today\'s picture, then Mission Control for your objectives. The Archive Registry lists every record. Any blue record ID (like AU-066) opens that record.'],
 ['Reading a record','The coloured banner at the top and bottom is the record\'s classification. The panel "About this record" on the right explains the document type and any names, places and terms it mentions.'],
 ['When you are stuck','Mission Control gives hints. The Secure Terminal has commands for searching and auditing (type help). The Case File keeps your findings and your clearance.'],
 ['Lock and sign-in','Signing in takes your access card, your PIN and the six-digit code from your token. The ⏻ button locks the workstation; unlocking afterwards only needs the PIN.']
];

// Abbreviations and short names. [short, group, meaning]
const guideAbbr=[
 ['U','Marking','Unclassified. Can still be restricted (see FOUO).'],
 ['FOUO','Marking','For Official Use Only: unclassified, but not for the public.'],
 ['C','Marking','Confidential: the lowest classified level.'],
 ['S','Marking','Secret.'],
 ['TS','Marking','Top Secret: the highest level.'],
 ['SCI','Marking','Sensitive Compartmented Information: intelligence kept in named compartments. Each one needs its own read-in.'],
 ['SI','Marking','Special Intelligence: the compartment for intercepted signals.'],
 ['TK','Marking','The compartment for imagery from satellites and other overhead sensors.'],
 ['SAP / SAR','Marking','Special Access Programme / Special Access Required. Only people read in by name, even with a TS clearance.'],
 ['NOFORN / NF','Marking','Not releasable to foreign nationals.'],
 ['ORCON','Marking','Originator controlled: the office that wrote it decides who else gets it.'],
 ['EYES ONLY','Marking','Named readers only. No copies.'],
 ['Portion mark','Marking','The short marking at the start of a paragraph, like (TS//NF). Each paragraph is marked on its own.'],
 ['Banner','Marking','The full marking line at the top and bottom of a page. It shows the highest marking of anything on the page.'],
 ['System high','Marking','The most sensitive marking allowed on a system. This workstation is TOP SECRET//SI//TK//NOFORN.'],
 ['Read-in','Access','Being formally briefed into a compartment. Clearance says how secret; read-ins say which secrets.'],
 ['Need-to-know','Access','The rule that a clearance alone is not enough: you also need a reason to see the record.'],
 ['TPI','Access','Two-person integrity: some actions, like unsealing a record, need a second named approver.'],
 ['SCIF','Access','Sensitive Compartmented Information Facility: a secured room where SCI may be read. The K-17 watchfloor is one.'],
 ['Level 5','Access','Your workstation access level. Level 5 can read the whole local archive.'],
 ['SIGINT','Discipline','Signals intelligence: intercepted radio and network traffic.'],
 ['IMINT','Discipline','Imagery intelligence: photographs from satellites, aircraft and cameras.'],
 ['ACINT','Discipline','Acoustic intelligence: underwater sound from hydrophones.'],
 ['HUMINT','Discipline','Human intelligence: what people report.'],
 ['OSINT','Discipline','Open-source intelligence: public material, including online rumors.'],
 ['PSYOP','Discipline','Psychological operations. At K-17 the desk tracks how rumors spread.'],
 ['UAPTF','Discipline','The UAP Task Force (programme BLUEBOOK-2).'],
 ['Z','Time','Zulu time, the same as UTC. Every Directorate system uses it. Your own local time is in the taskbar.'],
 ['AOS / LOS','Time','Acquisition / loss of signal: when a satellite rises over a site and when it sets.'],
 ['COND','Watchfloor','Watch condition, from 4 (normal) down to 1 (critical). Shown on the Watchfloor.'],
 ['FLASH','Cable','Highest precedence: deliver at once, interrupt anything.'],
 ['IMMEDIATE','Cable','Deliver within minutes.'],
 ['PRIORITY','Cable','Deliver ahead of routine traffic.'],
 ['ROUTINE','Cable','Normal precedence.'],
 ['FM / TO','Cable','From and to: the sending and receiving stations.'],
 ['BT','Cable','Break: marks where the text of a cable starts and ends.'],
 ['SUBJ','Cable','Subject line.'],
 ['A-7742-06','You','Your operator ID.'],
 ['K17-WS-0614','You','Your terminal. It appears in the Access Log next to everything you do.'],
 ['NET BLACK','Network','The Directorate\'s private network, with no link to the internet.'],
 ['VPN','Network','The encrypted tunnel to the black network. Turns red when you air-gap the workstation.'],
 ['EO / IR','Sensor','Electro-optical (visible light) and infrared (heat) cameras.'],
 ['CAM-03','Sensor','A numbered camera on a site feed.'],
 ['ROV','Sensor','Remotely operated vehicle: an underwater robot on a cable.'],
 ['kb/s','Sensor','Kilobits per second: link traffic on the Watchfloor.'],
 ['PR / IR / AU …','Records','Record ID prefixes. The full list is under Record IDs.']
];

// Desks on the K-17 org chart. [desk, what it does]
const guideDesks=[
 ['DIRECTOR','Runs Site K-17 and chairs the change board.'],
 ['REVIEW','The Independent Review. Reports outside K-17, to the Inspector General.'],
 ['WATCHFLOOR','The 24-hour operations room: shift log, alarms, handovers.'],
 ['NIGHT WATCH','The watchfloor at night.'],
 ['ARCHIVE','Custody of records and the paper ledger.'],
 ['NET','Network security on the black network.'],
 ['SIGINT','Signals intercepts and call signs.'],
 ['ACOUSTIC','Hydrophone arrays.'],
 ['IMINT','Imagery exploitation.'],
 ['ORBITAL','Satellite tasking: which satellite looks where, and when.'],
 ['DEEP OCEAN','Ship and ROV operations at sea.'],
 ['SCI','Materials science: recovered samples.'],
 ['INCIDENT','Incident review and lessons learned.'],
 ['PROCUREMENT','Purchasing and technical assurance.'],
 ['LOGISTICS','Shipping to and from remote sites.'],
 ['MEDICAL','Occupational health and shift fatigue.']
];

// What each app is for. [app id, text]
const guideApps=[
 ['brief','Start here each day. The Director\'s brief and the cable traffic that arrives while you work.'],
 ['mission','Your objectives, progress and hints.'],
 ['archive','The master index of every record. Filter by directory, classification and status.'],
 ['explorer','The same records as files, folder by folder.'],
 ['vault','Where sealed records are restored. Each needs a passphrase found in other records.'],
 ['watch','Live operations: satellite passes, link traffic, staff chatter and alarms.'],
 ['feed','Site cameras. Switch feeds and look for what changed.'],
 ['imagery','Reconnaissance photographs with an analyst\'s reading.'],
 ['signals','Intercepted signals and their waveforms.'],
 ['satellite','The satellite tasking queue.'],
 ['map','Sites and assets on a world map.'],
 ['tech','Technical programmes and their equipment.'],
 ['network','The Agency network and who talks to whom.'],
 ['comms','Secure messages from the desks.'],
 ['ai','AEGIS-9, the local AI analyst. Ask it about records.'],
 ['casefile','Your findings, your clearance and read-ins, and review memos.'],
 ['board','Pin records and link them into theories.'],
 ['compare','Put two images side by side.'],
 ['people','Staff dossiers and the org chart.'],
 ['accesslog','The audit trail: who opened what, and from which terminal.'],
 ['terminal','Command line. Type help for the list.'],
 ['rumors','Rumors tracked by the PSYOP desk.'],
 ['hardware','This workstation\'s hardware.'],
 ['server','The K-17 compute hall.'],
 ['taskman','Running processes.'],
 ['recycle','Deleted files, sanitised.'],
 ['settings','Wallpaper, colours, live operations, text size, progress codes.']
];

// Terminal commands. [command, text]
const guideTerminal=[
 ['help','List the commands.'],
 ['status','Workstation and network status.'],
 ['ls [folder]','List records, or the records in one folder.'],
 ['open <id>','Open a record by its ID.'],
 ['audit','Run the archive audit.'],
 ['unlock <id> [phrase]','Restore a sealed record in the vault.'],
 ['isolate on / off','Air-gap the workstation, or reconnect it.'],
 ['whoami','Your operator ID, clearance and read-ins.'],
 ['date / clock','The network time.'],
 ['listen','Play what the recorder caught.'],
 ['passes','Satellite passes over K-17.'],
 ['log','The last entries of the Access Log.'],
 ['who <name>','Look up someone in the directory.'],
 ['progress','How far the review has got.'],
 ['pin <id>','Pin a record to the Evidence Board.'],
 ['guide','Open this handbook.'],
 ['clear / exit','Clear the screen / close the terminal.']
];
