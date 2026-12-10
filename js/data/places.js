// Global Ops Map markers. x/y are percentages across the map image (img/world-map.jpg).
// links = which other places the black network connects to (drawn as lines). records = files opened from the map.
const places = [
  {
    id: 'K-17',
    name: 'Site K-17',
    type: 'Node',
    x: 47,
    y: 24,
    photo: 'wallpaper',
    desc: 'Archive and compute node on a northern coastline. Hall C holds the main cluster; Sublevel 4 is missing from the current drawings.',
    links: ['NORTH', 'VANTA', 'NG', 'K-12', 'K-09'],
    records: ['SYS-017', 'OP-011', 'AR-052', 'FO-046', 'EQ-404']
  },
  {
    id: 'NORTH',
    name: 'North Relay',
    type: 'Relay',
    x: 52,
    y: 9,
    photo: 'north-relay',
    desc: 'Polar communications station. The LONGSIGHT radar array runs nearby. An old shed still houses the LC-11 controller.',
    links: ['K-17'],
    records: ['OP-013', 'SG-204', 'FO-038', 'EQ-202', 'EQ-103']
  },
  {
    id: 'VANTA',
    name: 'Outpost VANTA-3',
    type: 'Outpost',
    x: 58,
    y: 57,
    photo: 'vanta3-orbital',
    desc: 'Remote high-desert airfield, freezing in winter. Hangar 2 at the south end belongs to the IRON VEIL compartment.',
    links: ['K-17', 'TS09'],
    records: ['IMG-003', 'OP-012', 'FO-031', 'EQ-102', 'EQ-501']
  },
  {
    id: 'IRON',
    name: 'IRON VEIL / Hangar 2',
    type: 'Compartment',
    x: 60.5,
    y: 61,
    photo: 'ironveil-thermal',
    desc: 'Test-aircraft programme. Flies NIGHTJAR. Not visible to K-17 tasking.',
    links: [],
    records: ['IMG-004', 'FO-034', 'EQ-101', 'EQ-303', 'EQ-503']
  },
  {
    id: 'TS09',
    name: 'Test Sector 09',
    type: 'Range',
    x: 66,
    y: 52,
    photo: 'gateway-optical',
    desc: 'Flight-test range where the GATEWAY contact was photographed and Sample 13B was found.',
    links: [],
    records: ['BP-001', 'UA-013', 'RT-013']
  },
  {
    id: 'NG',
    name: 'NIGHTGLASS / Contact 118',
    type: 'Seabed',
    x: 33,
    y: 33,
    photo: 'nightglass-rov',
    desc: 'Deep North Atlantic site. The flooded 1984 station LANTERN lies here; its channel 03 is still on the air.',
    links: ['K-17'],
    records: ['AN-014', 'OC-118', 'FO-032', 'EQ-302', 'SG-223']
  },
  {
    id: 'K-12',
    name: 'Node K-12',
    type: 'Node',
    x: 49,
    y: 46,
    desc: 'Linked black-network node. No files at this clearance.',
    links: [],
    records: []
  },
  {
    id: 'K-09',
    name: 'Node K-09',
    type: 'Node',
    x: 48,
    y: 35,
    desc: 'Small relay between K-12 and K-17, in maintenance. No files at this clearance.',
    links: [],
    records: []
  }
];
