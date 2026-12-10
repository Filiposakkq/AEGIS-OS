// Daily Brief and cable traffic (js/brief.js).
// stage = sealed records restored before the item appears (0..4). recs = records linked from the item.

const briefItems = [
  {
    cls: 'S//NF',
    head: 'VANTA-3: activity at Hangar 2 continues outside the published schedule',
    text: 'Overnight imagery again shows lamps and vehicles at Hangar 2. The site chief reports no scheduled work. Hangar 2 is outside K-17 tasking.',
    recs: ['SAT-025', 'INC-015']
  },
  {
    cls: 'TS//SI//NF',
    head: 'North Relay: carrier bursts on an 11-minute cycle',
    text: 'Signals reports a short burst on the relay carrier roughly every 660 seconds since 03:17Z. Engineering suspects a scheduler left running on legacy equipment.',
    recs: ['SG-206', 'SG-207']
  },
  {
    cls: 'TS//NF',
    head: 'NIGHTGLASS: KESTREL waits for a dive window',
    text: 'KESTREL holds station over Contact 118. A third ROV dive goes ahead once the forecast holds at sea state 3 or below.',
    recs: ['FO-036', 'OC-118']
  },
  {
    cls: 'S//NF',
    head: 'Watchfloor: duty board rebuilt at 04:41Z',
    text: 'The duty board was wiped and rebuilt at the start of the day shift. The handover is signed with an operator slot that is not in use.',
    recs: ['FO-033', 'AE-021']
  },
  {
    cls: 'U//FOUO',
    head: 'Rumor tracking: GATEWAY reverse-engineering story spreading again',
    text: 'An online story about recovered technology at a desert airfield is being reshared. It matches no record. Psychological Operations is tracking its spread.',
    recs: ['OS-082', 'PS-019']
  },
  {
    cls: 'TS//NF',
    stage: 1,
    head: 'UPDATE: root audit 0x00 restored by the reference session',
    text: "The independent review's sealed conclusion has been opened. Clock integrity across the network is now formally under review.",
    recs: ['AU-066', 'IR-022']
  },
  {
    cls: 'TS//SI//NF',
    stage: 2,
    head: 'UPDATE: Contact 118 identified as a 1984 station',
    text: 'Archive custody confirms Contact 118 is the NIGHTGLASS station LANTERN, lost from the index in the 2010 migration.',
    recs: ['AR-053', 'OC-118']
  },
  {
    cls: 'TS//SI//NF',
    stage: 3,
    head: 'UPDATE: channel 03 is carrying structured content',
    text: 'The hydrophone carrier at 4.218 kHz now shows short and long pulses. Acoustic analysis requests that the reference session not be interrupted.',
    recs: ['SG-223', 'AR-065']
  },
  {
    cls: 'TS//SAR-JANUS',
    stage: 4,
    head: 'UPDATE: [ITEM WITHDRAWN BY JANUS]',
    text: 'This item was withdrawn before it was written. Do not lock the workstation.',
    recs: []
  }
];

// prec: ROUTINE, PRIORITY, IMMEDIATE, FLASH
const cables = [
  {
    id: 'C-0118',
    prec: 'ROUTINE',
    from: 'NORTH RELAY',
    to: 'K-17 WATCHFLOOR',
    subj: 'DAILY STATUS',
    text: 'POWER NOMINAL. VAULT INVENTORY COMPLETE. ONE ARCHIVE INDEXING EXCEPTION OPEN. SHED HEATING REPAIRED.',
    recs: ['OP-013']
  },
  {
    id: 'C-0119',
    prec: 'ROUTINE',
    from: 'VANTA-3',
    to: 'K-17 WATCHFLOOR',
    subj: 'WEATHER HOLD',
    text: 'WINDS 40 KT ON APRON. NO FLIGHTS. HANGAR 2 LIT. NOT OURS. KADE.',
    recs: ['OP-012']
  },
  {
    id: 'C-0120',
    prec: 'PRIORITY',
    from: 'KESTREL',
    to: 'DEEP OCEAN OPS K-17',
    subj: 'ROV TETHER',
    text: 'SKATE-4 TETHER REEL REPLACED. SEA STATE 4 FALLING. REQUEST DIVE WINDOW 03 CONFIRMATION. SATO.',
    recs: ['FO-036', 'INC-021']
  },
  {
    id: 'C-0121',
    prec: 'ROUTINE',
    from: 'PROCUREMENT K-17',
    to: 'LOGISTICS',
    subj: 'CLOCK MODULES',
    text: 'REPLENISHMENT RULE FOR SR-11 CLOCK MODULES FIRED AGAIN. NO REQUESTER ON FILE. HOLDING ORDER PENDING REVIEW. VALE.',
    recs: ['PC-208']
  },
  {
    id: 'C-0122',
    prec: 'ROUTINE',
    from: 'K-12',
    to: 'K-17 NET',
    subj: 'KEY ROTATION',
    text: 'K-12 LINK KEYS ROTATED 06:00Z. NO ERRORS. KEYS ROTATE EVERY 12 HOURS.',
    recs: []
  },
  {
    id: 'C-0123',
    prec: 'PRIORITY',
    from: 'ORBITAL TASKING',
    to: 'IMINT',
    subj: 'DUPLICATE PASS RECEIPT',
    text: 'PASS 019 RECEIPT LOGGED TWICE. SECOND RECEIPT PRECEDES THE REQUEST BY 11 MIN. INVESTIGATING. DEY.',
    recs: ['INC-030', 'SAT-019']
  },
  {
    id: 'C-0124',
    prec: 'ROUTINE',
    from: 'LOGISTICS',
    to: 'K-17 FACILITIES',
    subj: 'PALLET 16',
    text: 'PALLET 16 ARRIVED K-17 DOCK WITH DESTINATION BLANK. MANIFEST NOW READS ROOM 4-11, EDITED AFTER ARRIVAL BY OP-47-8. NO SUCH ROOM ON CURRENT DRAWINGS. HOLDING. WARD.',
    recs: ['LG-016']
  },
  {
    id: 'C-0125',
    prec: 'IMMEDIATE',
    from: 'INDEPENDENT REVIEW',
    to: 'ALL K-17 DESKS',
    subj: 'REFERENCE SESSION',
    text: 'A REFERENCE SESSION IS ACTIVE ON K-17. DO NOT CONTACT IT. DO NOT ASSIST IT. LOG EVERYTHING. ARENDT.',
    recs: ['AU-066'],
    stage: 1
  },
  {
    id: 'C-0126',
    prec: 'PRIORITY',
    from: 'NORTH RELAY',
    to: 'K-17 SIGINT',
    subj: 'LC-11 SHED',
    text: 'BATTERY WORK ORDER RECEIVED FOR LC-11 SHED. CONTROLLER IS RETIRED. ORDER SIGNED 47-8. WHO IS 47-8.',
    recs: ['FO-038'],
    stage: 1
  },
  {
    id: 'C-0127',
    prec: 'IMMEDIATE',
    from: 'ARCHIVE CUSTODY',
    to: 'REFERENCE SESSION',
    subj: 'LANTERN',
    text: 'YOU FOUND IT. THE NORTH ANNEX INDEX WAS NEVER MIGRATED. THE TAPES ARE STILL HERE. ASK FOR THE TAPE INDEX. ORLOV.',
    recs: ['AR-053', 'AR-065'],
    stage: 2
  },
  {
    id: 'C-0128',
    prec: 'FLASH',
    from: 'NIGHTGLASS ARRAY',
    to: 'K17-INGEST',
    subj: 'CH-03',
    text: 'CARRIER 4.218 KHZ. STRUCTURED. SHORT LONG. REPEATING. NO OPERATOR AT ARRAY.',
    recs: ['SG-223'],
    stage: 3
  },
  { id: 'C-0129', prec: 'FLASH', from: '47-8', to: 'A-7742-06', subj: '—', text: 'AWAKE.', recs: [], stage: 4 }
];
