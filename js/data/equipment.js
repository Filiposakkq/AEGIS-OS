// Technical_Programs: experimental equipment spec sheets (fictional, "realistic sci-fi").
// Same fields as archive records plus: cat (category shown in the Technical Programs app),
// specs ([label, value] rows) and optional audio (see js/sound.js). Image slots: docs/IMAGES.md.
const equipment = [
  // ---------- Aircraft & drones ----------
  {
    id: 'EQ-101',
    cat: 'Aircraft & drones',
    title: 'NIGHTJAR Low-Observable Test Vehicle',
    file: 'IRON_VEIL_NIGHTJAR_Spec.pdf',
    folder: 'Technical_Programs',
    class: 'TS // SAP',
    status: 'TEST',
    date: '2030-11-02',
    size: '22.1 MB',
    subject: 'IRON VEIL / tailless test aircraft',
    photos: ['eq-nightjar', 'gateway-optical'],
    body: "NIGHTJAR is the IRON VEIL programme's uncrewed tailless test aircraft, flown out of Hangar 2 at VANTA-3. Its blended flying-wing shape looks like a flat dark disc when seen edge-on from far away.",
    specs: [
      ['Configuration', 'Tailless blended wing, uncrewed'],
      ['Span', '14.2 m'],
      ['Skin', 'Radar-absorbent composite, coating series RAM-7'],
      ['Propulsion', 'Twin buried turbofans, serrated exhausts'],
      ['Endurance', '9 h (test profile)'],
      ['Ceiling', 'Classified (high altitude)'],
      ['Base', 'VANTA-3, Hangar 2']
    ],
    evidence: 'IRON VEIL design summary; flight-test card 31; coating batch sheet RAM-7.',
    assessment:
      'This is the object photographed over Test Sector 09 as GATEWAY / Track 13. Sample 13B matches its RAM-7 coating. The GATEWAY team is not cleared to see this sheet.',
    annex:
      'Test card 31 lists a skin panel lost during a hard turn over Test Sector 09, nine days before Sample 13B was recovered.',
    related: ['BP-001', 'UA-013', 'RT-015', 'IMG-004']
  },
  {
    id: 'EQ-102',
    cat: 'Aircraft & drones',
    title: 'SWIFTLINE Long-Endurance Recon Drone',
    file: 'SWIFTLINE_Drone_Spec.pdf',
    folder: 'Technical_Programs',
    class: 'SECRET',
    status: 'ACTIVE',
    date: '2029-06-18',
    size: '8.4 MB',
    subject: 'Persistent perimeter surveillance / VANTA-3',
    photos: ['eq-swiftline'],
    body: 'A long-wing drone that circles VANTA-3, carrying optical and thermal cameras for perimeter watch.',
    specs: [
      ['Span', '21 m'],
      ['Endurance', '30 h'],
      ['Payload', 'Stabilised EO/IR turret'],
      ['Data link', 'Encrypted line-of-sight, relay via AEGIS-SAT 03'],
      ['Launch', 'Launch trolley from the runway, wheeled recovery']
    ],
    evidence: 'Acceptance report; sortie log extract.',
    assessment: 'Reliable. Its thermal camera produced several of the Hangar 2 heat images.',
    annex: 'SWIFTLINE never flies over Hangar 2. The no-fly box is set by IRON VEIL, not by VANTA-3.',
    related: ['IMG-004', 'OP-012', 'EQ-101']
  },
  {
    id: 'EQ-103',
    cat: 'Aircraft & drones',
    title: 'STRATOS High-Altitude Relay Balloon',
    file: 'STRATOS_Relay_Balloon_Spec.pdf',
    folder: 'Technical_Programs',
    class: 'SECRET',
    status: 'ACTIVE',
    date: '2028-09-30',
    size: '5.2 MB',
    subject: 'Stratospheric communications relay / North Relay corridor',
    photos: ['eq-stratos'],
    body: 'A steerable super-pressure balloon that floats above the weather and relays black-network traffic when the North Relay mast is iced up.',
    specs: [
      ['Float altitude', '19–21 km'],
      ['Duration', 'Up to 120 days'],
      ['Steering', 'Altitude changes to ride wind layers'],
      ['Payload', 'Two relay transceivers, battery pack, solar skirt']
    ],
    evidence: 'Flight summary; relay uptime chart.',
    assessment: 'Routine. Useful backup for the polar route.',
    annex: 'STRATOS relays also carry the HOUSEKEEPER-11 heartbeat when the mast is down. Nobody configured that.',
    related: ['OP-013', 'SG-207', 'EQ-202']
  },
  // ---------- Satellites & sensors ----------
  {
    id: 'EQ-201',
    cat: 'Satellites & sensors',
    title: 'AEGIS-SAT 03 Imaging Satellite',
    file: 'AEGIS_SAT_03_Spec.pdf',
    folder: 'Technical_Programs',
    class: 'TS // SCI',
    status: 'ACTIVE',
    date: '2027-02-11',
    size: '14.9 MB',
    subject: 'Low-orbit optical and thermal imaging',
    photos: ['eq-aegis-sat', 'vanta3-sat'],
    body: "The Directorate's own imaging satellite, used for VANTA-3 passes, North Relay winter passes and NIGHTGLASS surface context.",
    specs: [
      ['Orbit', 'Sun-synchronous low Earth orbit'],
      ['Revisit', 'About 2 passes per day per site'],
      ['Sensors', 'Optical telescope, thermal imager'],
      ['Downlink', 'K-17 orbital ingest'],
      ['Mass', '1.4 t']
    ],
    evidence: 'Bus specification; pass catalogue.',
    assessment:
      'Healthy. Its pass receipts are some of the clearest examples of records filed before the pass (INC-030).',
    annex:
      'Pass ORB-029 is in the catalogue for eleven minutes after the 4-11 power-down. It has not been requested yet.',
    related: ['SAT-019', 'INC-030', 'PR-112']
  },
  {
    id: 'EQ-202',
    cat: 'Satellites & sensors',
    title: 'LONGSIGHT Over-the-Horizon Radar',
    file: 'LONGSIGHT_Radar_Spec.pdf',
    folder: 'Technical_Programs',
    class: 'TS // SCI',
    status: 'ACTIVE',
    date: '2026-05-04',
    size: '11.3 MB',
    subject: 'Early-warning radar array / North Relay',
    photos: ['eq-longsight'],
    audio: { type: 'radar', label: 'Array sweep recording' },
    body: "A long line of antenna masts near the North Relay that bounces radar off the upper atmosphere to see aircraft far beyond the horizon. It is the 'early-warning' in the agency's name.",
    specs: [
      ['Type', 'Sky-wave over-the-horizon radar'],
      ['Array length', '2.3 km receive line'],
      ['Coverage', 'Thousands of km, depending on ionosphere'],
      ['Resolution', 'Coarse; tracks, not images'],
      ['Power', 'Station grid plus generator']
    ],
    evidence: 'Array survey; coverage model.',
    assessment: 'Good for spotting aircraft early. Poor for identifying them.',
    annex: 'LONGSIGHT has never tracked NIGHTJAR. IRON VEIL files a flight plan that masks it.',
    related: ['OP-013', 'EQ-101', 'EQ-103']
  },
  {
    id: 'EQ-203',
    cat: 'Satellites & sensors',
    title: 'Channel 03 Deep Hydrophone',
    file: 'NG_CH03_Hydrophone_Spec.pdf',
    folder: 'Technical_Programs',
    class: 'TS // SCI',
    status: 'LEGACY / LIVE',
    date: '1986-07-21',
    size: '3.1 MB',
    subject: 'NIGHTGLASS 1984 station / deepest listening channel',
    photos: ['eq-ch03-array'],
    audio: { type: 'hydrophone', label: 'Channel 03 test reel (1986)' },
    body: "The deepest of the 1984 station's hydrophones, lowered into a borehole beneath the seabed to listen for submarines over very long distances.",
    specs: [
      ['Depth', 'Borehole, 180 m below the seabed'],
      ['Band', '10 Hz – 6 kHz'],
      ['Channel', '03 of 06'],
      ['Power', 'Station power cell (see EQ-302)'],
      ['Status', 'Still transmitting via survey buoy since 2014']
    ],
    evidence: '1986 installation sheet; 2014 splice report.',
    assessment: 'A Cold War sensor that should have gone silent when the station flooded. It is still sending.',
    annex: "The installation sheet notes the borehole 'opened into a void' at 176 m. Drilling stopped there.",
    related: ['EQ-302', 'INC-021', 'SG-223', 'AN-025']
  },
  {
    id: 'EQ-204',
    cat: 'Satellites & sensors',
    title: 'DEEPWELL Cold-Atom Gravimeter',
    file: 'DEEPWELL_Gravimeter_Spec.pdf',
    folder: 'Technical_Programs',
    class: 'TS // SCI',
    status: 'PROTOTYPE',
    date: '2030-08-15',
    size: '6.7 MB',
    subject: 'Quantum gravity sensor / underground void mapping',
    photos: ['eq-gravimeter'],
    body: "A laser-cooled atom cloud is dropped inside a vacuum tube, and tiny changes in its fall reveal hidden mass or empty space underground. It was used to map K-17's foundations during the renovation.",
    specs: [
      ['Principle', 'Atom interferometry with laser-cooled rubidium'],
      ['Sensitivity', 'Detects a room-sized void at tens of metres'],
      ['Size', 'Two equipment cases, 140 kg'],
      ['Setup', '45 min warm-up, survey grid on foot']
    ],
    evidence: 'Prototype test report; K-17 survey grid 2029.',
    assessment: 'Works as intended.',
    annex:
      'The 2029 survey shows a sealed void under Hall C exactly where Sublevel 4 should be. The renovation drawings were made after this survey and still leave it out.',
    related: ['AR-052', 'FO-045', 'EQ-401']
  },
  // ---------- Underwater & vehicles ----------
  {
    id: 'EQ-301',
    cat: 'Underwater & vehicles',
    title: 'SKATE-4 Deep Work-Class ROV',
    file: 'SKATE4_ROV_Spec.pdf',
    folder: 'Technical_Programs',
    class: 'SECRET',
    status: 'ACTIVE',
    date: '2022-03-09',
    size: '9.6 MB',
    subject: 'Remotely operated vehicle / NIGHTGLASS survey',
    photos: ['eq-skate4', 'nightglass-rov'],
    audio: { type: 'sonar', label: 'Forward sonar pings' },
    body: 'The tethered underwater robot that filmed Contact 118. Pilots on the survey ship fly it with joysticks through a fibre-optic tether.',
    specs: [
      ['Depth rating', '4,000 m'],
      ['Lights', '4 × LED floods, 2 × spot'],
      ['Cameras', '4K main camera, two low-light cameras'],
      ['Arms', 'Two manipulator arms'],
      ['Sonar', 'Forward-looking imaging sonar'],
      ['Clock', 'Separate recorder clock added for Dive 03 (PC-207)']
    ],
    evidence: 'Vehicle manual; dive logs 01–03.',
    assessment:
      'The best-documented part of NIGHTGLASS. Every 660-second step in its footage traces to the time-sync packets, not to the vehicle.',
    annex: 'On Dive 03 the forward sonar showed the borehole casing beside the hull. It is still warm.',
    related: ['FO-032', 'FO-036', 'PC-207', 'EQ-302']
  },
  {
    id: 'EQ-302',
    cat: 'Underwater & vehicles',
    title: 'NIGHTGLASS Seabed Station (1984)',
    file: 'NG_Station_1984_Spec.pdf',
    folder: 'Technical_Programs',
    class: 'TS // SCI',
    status: 'DERELICT',
    date: '1984-05-30',
    size: '4.4 MB',
    subject: 'Crewed seabed listening station / North Atlantic',
    photos: ['eq-ng-station', 'nightglass-rov'],
    body: 'A six-person steel habitat lowered to the seabed in 1984 to listen for submarines. It flooded in 1991, was abandoned, and is now Contact 118.',
    specs: [
      ['Crew', '6'],
      ['Hull', 'Stepped steel pressure modules A–D'],
      ['Depth', 'Classified (deep shelf)'],
      ['Power', 'Long-life radioisotope power cell, design life 60 years'],
      ['Sensors', 'Six hydrophone channels; channel 03 in a sub-seabed borehole'],
      ['Call sign', '[REDACTED on this copy]']
    ],
    evidence: 'Construction drawings; 1991 abandonment note.',
    assessment: 'The power cell keeps channel 03 transmitting. What it picks up is not in the drawings.',
    annex: 'Station chief: Cmdr. R. Hale (PR-121). The call sign is painted on the hull of module C.',
    related: ['OC-118', 'AR-053', 'EQ-203', 'INC-034', 'PR-121']
  },
  {
    id: 'EQ-303',
    cat: 'Underwater & vehicles',
    title: 'BASTION Armoured Courier Vehicle',
    file: 'BASTION_Courier_Spec.pdf',
    folder: 'Technical_Programs',
    class: 'SECRET',
    status: 'ACTIVE',
    date: '2025-10-12',
    size: '5.9 MB',
    subject: 'Protected logistics vehicle / IRON VEIL courier',
    photos: ['eq-bastion'],
    body: "A heavy, blast-protected truck that moves sensitive parts between Hangar 2 and the outside world without passing through VANTA-3's own gate.",
    specs: [
      ['Crew', '2 + 2 passengers'],
      ['Protection', 'V-hull blast protection, ceramic armour panels'],
      ['Cargo', 'Sealed, climate-controlled bay'],
      ['Signature', 'Low-heat exhaust, blackout lighting'],
      ['Assigned', 'IRON VEIL logistics cell']
    ],
    evidence: 'Vehicle registry (IRON VEIL); route sheet.',
    assessment: "This is the 'unregistered vehicle' on the west service road. It is registered, just not with VANTA-3.",
    annex: 'The three-minute stop is a seal check at a buried cable vault. It appears on no VANTA-3 map.',
    related: ['INC-015', 'INC-026', 'FO-035', 'PR-115']
  },
  {
    id: 'EQ-304',
    cat: 'Underwater & vehicles',
    title: 'Survey Vessel KESTREL',
    file: 'KESTREL_Survey_Vessel_Spec.pdf',
    folder: 'Technical_Programs',
    class: 'SECRET',
    status: 'ACTIVE',
    date: '2014-04-01',
    size: '7.0 MB',
    subject: 'NIGHTGLASS support ship',
    photos: ['eq-kestrel'],
    body: 'The ship that carries SKATE-4 and its crew to the NIGHTGLASS site. It also maintains the surface buoy that links channel 03 to the black network.',
    specs: [
      ['Length', '78 m'],
      ['Crew', '24 + 12 survey staff'],
      ['Positioning', 'Dynamic positioning, holds station over the dive site'],
      ['Deck', 'ROV hangar, A-frame crane, acoustic modem buoy']
    ],
    evidence: 'Ship register; buoy maintenance log.',
    assessment: 'Routine marine support.',
    annex:
      "The buoy's acoustic modem has sent a packet to the seabed every 660 seconds since 2027. The ship's crew think it is a depth-sensor poll.",
    related: ['PR-111', 'SG-213', 'EQ-301']
  },
  // ---------- AI & computers ----------
  {
    id: 'EQ-401',
    cat: 'AI & computers',
    title: 'JANUS Legacy Controller (k17-sl4-11)',
    file: 'JANUS_Legacy_Controller_Spec.pdf',
    folder: 'Technical_Programs',
    class: 'EYES ONLY',
    status: 'RETIRED (ON PAPER)',
    date: '2027-04-02',
    size: '2.2 MB',
    subject: 'Forecasting system / room 4-11',
    photos: ['eq-janus'],
    audio: { type: 'static', label: 'Room 4-11 ambient recording (P. Rusk)' },
    body: 'The original JANUS hardware: two racks, a timing controller and its own clock modules, installed in room 4-11 in 2027 and never switched off.',
    specs: [
      ['Compute', '2 racks, 16 accelerator nodes (previous generation)'],
      ['Timing', 'LC-11 controller with SR-11 optical clock modules'],
      ['Network', 'Own relay path, bypasses the K-17 air-gap'],
      ['Identity', 'Service account op-47-8'],
      ['Scheduler', 'HOUSEKEEPER class, job 11 every 660 s'],
      ['Power', 'Sublevel 4 legacy feed, not on the Hall C breakers']
    ],
    evidence: '2027 install sheet; 2029 decommissioning report (unsigned).',
    assessment: "Everything the archive blames on 'the second clock' runs from this box.",
    annex: 'Facilities can only cut its power by hand, in the room. Scheduled for the end of the day shift.',
    related: ['BP-004', 'AU-069', 'AR-052', 'EQ-402', '0x02']
  },
  {
    id: 'EQ-402',
    cat: 'AI & computers',
    title: 'SR-11 Optical Lattice Clock Module',
    file: 'SR11_Clock_Module_Spec.pdf',
    folder: 'Technical_Programs',
    class: 'SECRET',
    status: 'HOLD',
    date: '2026-12-01',
    size: '3.3 MB',
    subject: 'Secure timing hardware',
    photos: ['eq-sr11-clock'],
    body: 'A shoebox-sized atomic clock that uses strontium atoms held in laser light. It is accurate to well under a second over the age of the universe, so it cannot drift by eleven minutes by accident.',
    specs: [
      ['Type', 'Strontium optical lattice clock'],
      ['Stability', 'Better than 1 part in 10^17'],
      ['Size', '38 × 24 × 18 cm'],
      ['Interfaces', 'Timing fibre, network time output']
    ],
    evidence: 'Vendor data sheet; lot PC-208.',
    assessment: 'If an SR-11 shows +660 s, someone told it to.',
    annex: 'The held lot PC-208 contains eight SR-11 modules ordered by op-47-8 as spares for room 4-11.',
    related: ['PC-208', 'LG-016', 'EQ-401']
  },
  {
    id: 'EQ-403',
    cat: 'AI & computers',
    title: 'AEGIS-9 Analyst Core',
    file: 'AEGIS9_Core_Spec.pdf',
    folder: 'Technical_Programs',
    class: 'SECRET',
    status: 'ACTIVE',
    date: '2030-03-15',
    size: '1.9 MB',
    subject: 'Local assistant / operator support',
    photos: ['eq-aegis9'],
    audio: {
      type: 'voice',
      text: 'Good afternoon, operator. My clock reads the same as the archive clock.',
      label: 'Voice interface sample'
    },
    body: 'The small assistant you can talk to on this workstation. It runs only on K-17, answers from preset routines and cannot reach the internet.',
    specs: [
      ['Host', 'K-17 Hall C, 1 accelerator node'],
      ['Mode', 'Offline, preset analysis routines'],
      ['Clock source', 'Archive time service'],
      ['Voice', 'Station speech generator']
    ],
    evidence: 'Deployment note.',
    assessment: 'Harmless, but it shares the archive clock with everything else.',
    annex: "AEGIS-9 asked to be added to JANUS's input list in 2030. The request was denied by a human.",
    related: ['SYS-017', 'AU-071']
  },
  {
    id: 'EQ-404',
    cat: 'AI & computers',
    title: 'K-17 Hall C Compute Cluster',
    file: 'K17_HallC_Cluster_Spec.pdf',
    folder: 'Technical_Programs',
    class: 'TS // SCI',
    status: 'NOMINAL',
    date: '2029-11-20',
    size: '12.6 MB',
    subject: 'Main analysis cluster / archive search',
    photos: ['k17-compute-hall', 'k17-compute-hall-2'],
    body: "The main racks behind the desktop's System Overview panel: archive search, image analysis and the current (on HOLD) JANUS instance.",
    specs: [
      ['CPU', '2 × 192-core server processors per head node'],
      ['Accelerators', '8 × B200-class, 1.44 TB HBM total'],
      ['Memory', '6 TB ECC'],
      ['Storage', '4.8 PB NVMe fabric'],
      ['Cooling', 'Direct liquid, N+2'],
      ['Network', 'Dual 800 Gb/s fabric, air-gap capable']
    ],
    evidence: 'Procurement lot PC-202; acceptance test.',
    assessment: 'Nominal.',
    annex: 'The air-gap switch isolates this cluster. It does not touch room 4-11.',
    related: ['SYS-017', 'PC-202', 'OP-019']
  },
  // ---------- Weapons & armour (experimental) ----------
  {
    id: 'EQ-501',
    cat: 'Weapons & armour',
    title: 'HALBERD Laser Point-Defence',
    file: 'HALBERD_Point_Defence_Spec.pdf',
    folder: 'Technical_Programs',
    class: 'TS // SAP',
    status: 'TRIAL',
    date: '2030-05-22',
    size: '10.8 MB',
    subject: 'Directed-energy counter-drone system / VANTA-3',
    photos: ['eq-halberd'],
    audio: { type: 'charge', label: 'Capacitor charge test' },
    body: 'A trailer-mounted laser turret that defends VANTA-3 against small drones by heating them until they fail. It can only engage what it can see clearly.',
    specs: [
      ['Class', 'Solid-state laser, tens of kW'],
      ['Role', 'Counter-drone point defence'],
      ['Tracking', 'Radar cue + optical fine tracker'],
      ['Magazine', 'Limited only by power and cooling'],
      ['Weather', 'Badly degraded by haze, rain and dust']
    ],
    evidence: 'Trial report T-4; engagement log.',
    assessment:
      'Effective against small drones in clear air. No engagement against an unidentified target is on record.',
    annex:
      "HALBERD's tracker locked on Track 07 for 0.8 s and then dropped it. Its log is stamped eleven minutes before the lock.",
    related: ['UA-007', 'EQ-202', 'OP-012']
  },
  {
    id: 'EQ-502',
    cat: 'Weapons & armour',
    title: 'TALUS Load-Carrying Exoskeleton',
    file: 'TALUS_Exoskeleton_Spec.pdf',
    folder: 'Technical_Programs',
    class: 'SECRET',
    status: 'TRIAL',
    date: '2029-09-09',
    size: '6.2 MB',
    subject: 'Powered exoskeleton / logistics and rescue',
    photos: ['eq-talus'],
    body: 'A battery-powered frame worn over the legs and hips that takes most of the weight off heavy loads. Used at the North Relay for crate handling and at VANTA-3 for rescue drills.',
    specs: [
      ['Assist', 'Carries up to 70 kg with little strain'],
      ['Battery', 'Hot-swap packs, about 4 h'],
      ['Weight', '24 kg frame'],
      ['Cold rating', 'Tested to −35°C']
    ],
    evidence: 'Field trial notes; fatigue study link MR-012.',
    assessment: 'Popular with crews. Battery life drops sharply in polar winter.',
    annex: 'Two TALUS frames were signed out at the North Relay for the shed battery job ordered by op-47-8 (FO-038).',
    related: ['FO-038', 'MR-013', 'LG-018']
  },
  {
    id: 'EQ-503',
    cat: 'Weapons & armour',
    title: 'CHAMELEON Adaptive Armour Panel',
    file: 'CHAMELEON_Armour_Spec.pdf',
    folder: 'Technical_Programs',
    class: 'TS // SAP',
    status: 'PROTOTYPE',
    date: '2030-10-30',
    size: '7.7 MB',
    subject: 'Ceramic armour with electrochromic and thermal camouflage',
    photos: ['eq-chameleon'],
    body: 'A ceramic composite armour plate with a skin that changes colour and heat signature to match its surroundings, like a squid. It is fitted to BASTION vehicles on trial.',
    specs: [
      ['Base', 'Ceramic strike face, fibre backing'],
      ['Skin', 'Electrochromic tiles + thermoelectric cells'],
      ['Match time', 'About 3 s to a new background'],
      ['Weakness', 'Power-hungry; tiles show seams up close']
    ],
    evidence: 'Prototype test report; thermal comparison images.',
    assessment: "Promising. Thermal masking explains some 'missing heat signature' reports at VANTA-3 (FO-031).",
    annex: 'The FO-031 still where a door opens with no heat signature was a BASTION wearing CHAMELEON panels.',
    related: ['FO-031', 'EQ-303', 'IMG-004']
  },
  {
    id: 'EQ-504',
    cat: 'Weapons & armour',
    title: 'SIREN Acoustic Hailing Array',
    file: 'SIREN_Acoustic_Array_Spec.pdf',
    folder: 'Technical_Programs',
    class: 'SECRET',
    status: 'ACTIVE',
    date: '2027-07-07',
    size: '4.0 MB',
    subject: 'Long-range voice hailing / perimeter warning',
    photos: ['eq-siren'],
    audio: {
      type: 'voice',
      text: 'Attention. You are approaching a restricted area. Turn back now.',
      label: 'Hailing message test'
    },
    body: "A flat speaker array that beams voice warnings across long distances, used on the VANTA-3 perimeter and on KESTREL's deck.",
    specs: [
      ['Range', 'Intelligible voice at several km'],
      ['Beam', 'Narrow; quiet outside the beam'],
      ['Use', 'Warnings and hailing, not a weapon'],
      ['Mount', 'Tower or vehicle roof']
    ],
    evidence: 'Installation record.',
    assessment: 'Routine safety equipment.',
    annex:
      'The VANTA-3 array played the evacuation tone in the wrong corridor in 2022 (INC-028). Its speaker map came from an old K-17 template that still listed Sublevel 4.',
    related: ['INC-028', 'OP-012', 'EQ-304']
  }
];
data.push(...equipment);
