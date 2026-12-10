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
  [
    'squawk',
    'TERM',
    'Squawk',
    "The four-digit code an aircraft's transponder sends so radar knows who it is. 7000: flying with no flight plan. 7700: emergency."
  ],
  [
    'transponder',
    'TERM',
    'Transponder',
    'A radio box on an aircraft that answers the radar with its squawk, height and identity. It can be switched off, or faked.'
  ],
  ['flight level', 'TERM', 'Flight level', 'Height in hundreds of feet: flight level 370 is about 37,000 ft.'],
  [
    'guard frequency',
    'TERM',
    'Guard frequency',
    'The emergency radio channel every pilot listens to. Calling a plane on guard reaches it even without a flight plan.'
  ],
  ['alert pair', 'TERM', 'Alert pair', 'Two armed fighters kept ready at VANTA-3 to take off within minutes.'],
  ['scramble', 'TERM', 'Scramble', 'Order the alert pair to take off now and intercept.'],
  ['airway', 'TERM', 'Airway', 'A fixed air route that airliners follow, like a motorway in the sky.'],
  ['clutter', 'TERM', 'Clutter', 'False radar echoes from weather, sea or birds.'],
  ['knots', 'TERM', 'Knots', 'Nautical miles per hour. 85 knots is about 160 km/h.'],
  [
    'arrester cables',
    'TERM',
    'Arrester cables',
    "Steel cables across the runway that catch a landing jet's tail hook. Up for hook landings, down for take-offs."
  ],
  [
    'HF',
    'TERM',
    'HF',
    'High-frequency radio: long range, but open. Anyone with a receiver can listen, so nothing secret goes over it.'
  ],
  ['in the clear', 'TERM', 'In the clear', 'Sent without encryption: anyone listening can read it.'],
  [
    'microwave link',
    'TERM',
    'Microwave link',
    'A radio link between two dishes that can see each other. Snow and heavy rain weaken it.'
  ],
  ['repeater', 'TERM', 'Repeater', 'A relay station on high ground that picks up a signal and sends it on.'],
  ['watchfloor', 'TERM', 'Watchfloor', 'The K-17 operations room where the day and night watches sit.'],
  [
    'authenticator',
    'TERM',
    'Authenticator',
    "A short code read off today's code card. It proves a second person agrees to a lockdown or the clock cut."
  ],
  [
    'countersign',
    'TERM',
    'Countersign',
    "A second person's signature that confirms the first. Shift logs and major actions need one."
  ],
  ['A-frame', 'TERM', 'A-frame', 'The crane at the back of the ship that lifts the ROV over the side.'],
  ['thruster', 'TERM', 'Thruster', 'A propeller that pushes the ship sideways or holds it in place.'],
  [
    'dynamic positioning',
    'TERM',
    'Dynamic positioning',
    'Thrusters steered by computer to hold the ship over one spot.'
  ],
  ['acoustic modem', 'TERM', 'Acoustic modem', 'A device that sends data through the water as sound.'],
  [
    'buoy',
    'TERM',
    'Buoy',
    'The survey buoy floating beside KESTREL. It relays data from the seabed onto the black network.'
  ],
  [
    'UPS',
    'TERM',
    'UPS',
    'Uninterruptible power supply: batteries that keep vital equipment running for a few minutes when the mains fail.'
  ],
  [
    'mains',
    'TERM',
    'Mains',
    'Power from the public grid. When it fails, the UPS holds the load until the generator takes over.'
  ],
  [
    'feeder',
    'TERM',
    'Feeder',
    'A cable that carries power from the switchboard to one part of the site. Opening its breaker cuts that part off.'
  ],
  [
    'switchboard',
    'TERM',
    'Switchboard',
    'Where incoming power is split into feeders for each part of the site. Staff call it the board.'
  ],
  [
    'breaker',
    'TERM',
    'Breaker',
    'A switch that cuts power to a circuit, by hand or by itself when something goes wrong.'
  ],
  [
    'generator',
    'TERM',
    'Generator',
    "K-17's standby diesel generator, G1. It must run up to speed before its breaker QG puts it on the switchboard."
  ],
  [
    'time service',
    'TERM',
    'Time service',
    'The K-17 server that tells every clock on the black network what time it is.'
  ],
  [
    'second clock',
    'TERM',
    'Second clock',
    'Staff name for a clock that runs exactly eleven minutes ahead of K-17 time and never drifts. Some logs carry its time.'
  ],
  ['reference clock', 'TERM', 'Reference clock', 'A clock that other clocks set themselves by.'],
  [
    'checksum',
    'TERM',
    'Checksum',
    "A short code worked out from a file's contents. Change one byte and the checksum changes, so it shows tampering."
  ],
  ['timestamp', 'TERM', 'Timestamp', 'The date and time a system writes on a record or event.'],
  ['handover', 'TERM', 'Handover', 'The signed note one shift leaves for the next.'],
  ['hostname', 'TERM', 'Hostname', "A computer's name on the network, like k17-sl4-11."],
  [
    'service account',
    'TERM',
    'Service account',
    'An account a program uses instead of a person. It can sign and file things on a schedule.'
  ],
  ['cron job', 'TERM', 'Cron job', 'A task a computer runs by itself on a fixed schedule.'],
  ['readback', 'TERM', 'Readback', "A machine voice that reads a station's status aloud over the radio."],
  ['microfiche', 'TERM', 'Microfiche', 'Tiny photographs of pages on a film card, read under a magnifying reader.'],
  ['fiche', 'TERM', 'Fiche', 'Short for microfiche: tiny photographs of pages on a film card.'],
  ['apron', 'TERM', 'Apron', 'The paved part of an airfield where aircraft park, load and refuel.'],
  ['taxiway', 'TERM', 'Taxiway', 'The path aircraft use between the runway and the apron.'],
  ['failover', 'TERM', 'Failover', 'Switching to a backup system when the main one fails.'],
  [
    'operator slot',
    'TERM',
    'Operator slot',
    'A numbered sign-in position on the watchfloor, like 47-8. Each operator holds one.'
  ],
  [
    'removable media',
    'TERM',
    'Removable media',
    'A USB stick, disk or anything else that carries data out of a computer.'
  ],
  [
    'carbon copy',
    'TERM',
    'Carbon copy',
    'A paper copy made through carbon paper as the original is written. Nobody can edit it afterwards.'
  ],
  [
    'compartment',
    'TERM',
    'Compartment',
    'One named secret programme, such as NIGHTGLASS. Clearance is not enough: you must be read in to it by name.'
  ],
  [
    'clearance',
    'TERM',
    'Clearance',
    'How secret a record you may read, up to TOP SECRET. Compartments need a read-in on top.'
  ],
  [
    'Inspector General',
    'TERM',
    'Inspector General',
    'The official who investigates the Directorate itself. The Independent Review reports to them.'
  ],
  ['tasking', 'TERM', 'Tasking', 'A request for a satellite to photograph a place on one of its passes.'],
  ['downlink', 'TERM', 'Downlink', 'When a satellite sends its pictures down to a ground station.'],
  [
    'tier',
    'TERM',
    'Tier',
    'The five K-17 stations in the order you qualify on them: 1 Air Watch, 2 Site Control, 3 Outstations, 4 Site Command, 5 Survey Control.'
  ],
  ['change request', 'TERM', 'Change request', 'A signed request to change a live system. Each needs an approver.'],
  ['change board', 'TERM', 'Change board', 'The meeting that approves change requests. Dr. Varga chairs it.'],
  [
    'reinvestigation',
    'TERM',
    'Reinvestigation',
    'The form you fill in so Security can recheck your clearance. A false answer on it is a crime.'
  ],
  ['borehole', 'TERM', 'Borehole', 'A hole drilled into the seabed to hold an instrument.'],
  ['splice', 'TERM', 'Splice', 'A joint where two cables are connected.'],
  ['Morse', 'TERM', 'Morse code', 'Letters sent as short and long pulses. The Morse pad has the chart.'],
  [
    'gas suppression',
    'TERM',
    'Gas suppression',
    'A system that floods a room with gas to put out a fire. Everyone must be out before it fires.'
  ],
  ['smoke heads', 'TERM', 'Smoke heads', 'Smoke detectors in the ceiling.'],
  ['klystrons', 'TERM', 'Klystrons', 'Valves that power a radar transmitter.'],
  ['transient', 'TERM', 'Transient', 'A short burst of sound in the water.'],
  ['tonal', 'TERM', 'Tonal', 'A steady tone in the water, often a machine.'],
  ['biologic', 'TERM', 'Biologic', 'Made by an animal, like whale song.'],
  ['flapped', 'TERM', 'Flapped', 'Went down and came back up, again and again.'],
  ['CRC', 'TERM', 'CRC errors', 'Data that arrived damaged on a link.'],
  ['retask', 'TERM', 'Retask', 'Point a satellite at something else on its next pass.'],
  ['C-130', 'TERM', 'C-130', 'A four-engine transport aircraft that flies supplies to the remote sites.'],
  ['SL4', 'TERM', 'SL4', 'Short for Sublevel 4.'],
  ['NM', 'TERM', 'NM', 'Nautical miles. One is 1.85 km.'],
  [
    'R-4808',
    'TERM',
    'R-4808',
    'A restricted test range near VANTA-3. When it is hot (active), other aircraft must stay out.'
  ],
  ['SABLE', 'TERM', 'SABLE', 'A military training area near VANTA-3.'],
  ['J-19', 'TERM', 'J-19', 'The airway along the coast that airliners follow.'],
  ['TRAINEE', 'RANK', 'Trainee', 'Case rank 1, where everyone starts.'],
  ['ANALYST', 'RANK', 'Analyst', 'Case rank 2. Air Watch can be issued.'],
  ['SENIOR ANALYST', 'RANK', 'Senior Analyst', 'Case rank 3. Site Control can be issued.'],
  ['INVESTIGATOR', 'RANK', 'Investigator', 'Case rank 4. Outstations and Site Command can be issued.'],
  ['OBSERVER', 'RANK', 'Observer', 'Duty grade 0: no watch duty yet. You read and analyse.'],
  ['WATCHSTANDER', 'RANK', 'Watchstander', 'Duty grade 1: qualified on Air Watch.'],
  ['WATCH OFFICER', 'RANK', 'Watch Officer', 'Duty grade 2: qualified on Site Control.'],
  ['SENIOR WATCH OFFICER', 'RANK', 'Senior Watch Officer', 'Duty grade 3: qualified on Outstations.'],
  ['DUTY COMMANDER', 'RANK', 'Duty Commander', 'Duty grade 4: qualified on Site Command.'],
  ['Duty Commander', 'RANK', 'Duty Commander', 'Duty grade 4: qualified on Site Command.'],
  ['SURVEY CONTROLLER', 'RANK', 'Survey Controller', 'Duty grade 5: qualified on Survey Control.'],
  ['firmware', 'TERM', 'Firmware', 'Software built into a device, like a door reader or a clock.'],
  ['attestation', 'TERM', 'Attestation', 'A signed check that a device runs exactly the firmware it should.'],
  ['transect', 'TERM', 'Transect', 'A survey line run across an area, measuring as you go.'],
  [
    'waterfall',
    'TERM',
    'Waterfall',
    'A scrolling picture of a signal: frequency across, time down, strength as brightness.'
  ],
  ['decommissioned', 'TERM', 'Decommissioned', 'Officially taken out of service.'],
  ['manifest', 'TERM', 'Manifest', 'The list of what a shipment, a system or a file contains.'],
  ['peer', 'TERM', 'Peer', 'Another clock on the network that this one compares itself with.'],
  ['ping', 'TERM', 'Ping', 'A tiny network message that asks a computer: are you there?'],
  ['pings', 'TERM', 'Pings', 'Tiny network messages that ask a computer: are you there?'],
  ['Silent Room', 'TERM', 'Silent Room', 'Night-shift name for room 4-11.'],
  [
    'flight plan',
    'TERM',
    'Flight plan',
    'A note filed before a flight: who, from where, to where and when. No plan means nobody expected it.'
  ],
  [
    'Notices to airmen',
    'TERM',
    'Notices to airmen',
    'Warnings for pilots: closed areas, hazards, tests and balloon launches.'
  ],
  [
    'anomalous propagation',
    'TERM',
    'Anomalous propagation',
    'Radar waves bent by warm air over the sea. They make false echoes that jump about and vanish.'
  ],
  ['HOT', 'TERM', 'Hot (range)', 'A test is running in the range right now. Cold means no test.'],
  [
    'Coastal Met',
    'PLACE',
    'Coastal Met',
    'A weather station on the coast west of VANTA-3. It launches weather balloons every hour.'
  ],
  ['mayday', 'TERM', 'Mayday', 'The distress call. Squawk 7700 means the same: the aircraft is in serious trouble.'],
  [
    'bingo',
    'TERM',
    'Bingo',
    'Fighter talk for "just enough fuel left to get home". At bingo the alert pair must turn back.'
  ],
  [
    'separation',
    'TERM',
    'Separation',
    'The gap two aircraft must keep: 1,000 ft apart in height, or miles apart sideways. Losing it is a near miss.'
  ],
  ['TCAS', 'TERM', 'TCAS', 'The collision warning in an airliner cockpit. It shows the traffic near it.'],
  [
    'jammer',
    'TERM',
    'Jammer',
    'A transmitter that fills the radar with noise along one bearing to hide what is behind it.'
  ],
  [
    'hijack code',
    'TERM',
    'Hijack code',
    'Squawk 7500: the crew are telling you, silently, that the aircraft has been seized.'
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
