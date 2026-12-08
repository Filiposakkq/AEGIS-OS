// Secure Comms inbox, newest first: [desk, subject, time, attached record id, body]
// The desktop widget shows the first three.
const messages = [
  [
    'REVIEW',
    'Root audit 0x00 — reference session',
    '14:20 Z',
    'PR-116',
    'Operator A-7742-06: welcome to K-17. You are here on my request, seconded from K-12 (our analysis node in the south; K-17 is the northern node that holds the archive and the watchfloor), and you report to me, not to the site. The Independent Review is auditing the K-17 archive, and root audit 0x00 needs one session the archive has never seen: yours. Work normally, read whatever you like, and restore the sealed records in the Vault as you find their passphrases. Quill will train you and the station chiefs will qualify you; your case rank and your reports come to me. Please do not ask the floor about the second clock. — H. Arendt, Independent Review'
  ],
  [
    'OPS',
    'Northern Facility — Status Update',
    '14:12 Z',
    'OP-010',
    'Containment and facility integrity nominal. Cooling redundancy passed. Review the attached shift report.'
  ],
  [
    'SCI',
    'Project CROWN — Phase III Approval',
    '13:47 Z',
    'BP-002',
    'Phase III is awaiting independent safety approval. No authorization to proceed has been issued.'
  ],
  [
    'ARCH',
    'Paper ledger — please read',
    '13:05 Z',
    'PR-109',
    'The digital index and my paper ledger disagree on 31 records this month. Each time the digital entry is the earlier one. I have stopped correcting it. — L. Orlov, Archive Custodian'
  ],
  [
    'UAPTF',
    'Material Analysis — Sample 13B',
    '12:09 Z',
    'RT-013',
    'Initial characterization is complete. Repeat calibration before drawing conclusions.'
  ],
  [
    'DIR',
    'Archive audit exception',
    '11:42 Z',
    'BP-004',
    'Cross-reference the timing logs. An unindexed record may remain in the root vault.'
  ],
  [
    'NET',
    'Sublevel 4 access request',
    '09:58 Z',
    'AU-069',
    'Facilities still have not answered my Sublevel 4 request. Something down there answers pings without an address. If you find a door marked 4-11, tell me. — P. Rusk, Network Security'
  ]
];
