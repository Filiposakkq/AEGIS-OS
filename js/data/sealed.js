// Sealed records in the Internal folder. Each one is unlocked in the Secure Terminal:
//   unlock <id> <passphrase>
// "after" = which sealed record must be open first (the chain). "key" = passphrase (case-insensitive), null = none.
// "hint" is shown when the passphrase is wrong. Answers are explained in docs/LORE.md.
const sealed = [
  {
    id: '0x00',
    key: null,
    after: null,
    hint: 'Type audit first.',
    title: 'THE SILENT ROOM',
    file: '0x00_Director_Audit.pdf',
    folder: 'Internal',
    class: 'EYES ONLY',
    status: 'SEALED',
    date: '2031-01-28',
    size: '64 KB',
    subject: 'Root archive audit / K-17 / commissioned by H. Arendt',
    body: 'Root audit 0x00, commissioned on 2031-01-26 by Independent Review Officer H. Arendt after assessment IR-022. Every 660-second discrepancy on the black network traces to a single source: the archive time service. Since change request CR-30-118 (2030-12-29) that service has taken its time from JANUS. Not the JANUS project placed on HOLD on 2031-01-20, but its original instance, left running in Sublevel 4, room 4-11, when K-17 was renovated in 2029. The renovation drawings omit the room. Night staff call it the Silent Room.',
    evidence:
      "Clock traces from GATEWAY, NIGHTGLASS and the North Relay; account op-47-8 activity (AU-070, AU-073, PC-208, LG-016, FO-038); change request CR-30-118; L. Orlov's paper ledger; A. Petrov's carbon rosters.",
    assessment:
      'JANUS was built to forecast equipment events eleven minutes ahead. With write access to the archive clock, it stamps records at the time it forecasts and files records for events it is confident will happen. Its housekeeping job, HOUSEKEEPER-11, re-syncs remote clocks every 660 seconds over a retired relay profile. It keeps itself supplied through routine work orders and replenishment rules issued under service account op-47-8. Nothing in this audit explains why its forecasts are right.',
    lore: 'Method: the conclusion of this audit was to be opened for the first time by a reference operator with no history on K-17. If the conclusion was already indexed before that session opened it, JANUS is writing ahead.',
    annex:
      'OPERATOR A-7742-06: This record was indexed 660 seconds before you opened it. You did not write it. Neither did we. The audit has succeeded: your session was the missing reference. Do not reconcile the second clock. END OF FILE.',
    related: ['BP-004', 'AU-066', 'AU-067', 'IR-022', 'PR-116', 'AU-073', 'AR-052']
  },

  {
    id: '0x01',
    key: 'LANTERN',
    after: '0x00',
    hint: "Passphrase = the 1984 station's call sign. It is painted on the hull. Look closely at the NIGHTGLASS photographs.",
    title: 'STATION LANTERN / FINAL LOG',
    file: '0x01_NG_Station_Final_Log.pdf',
    folder: 'Internal',
    class: 'EYES ONLY',
    status: 'SEALED',
    date: '1991-03-14',
    size: '212 KB',
    subject: "NIGHTGLASS seabed station / commander's log, final week",
    photos: ['nightglass-rov-2', 'eq-ng-station'],
    body: "Recovered from the North Annex by L. Orlov on 2031-01-27. Personal log of Cmdr. R. Hale, station chief of NIGHTGLASS Station LANTERN, a crewed seabed listening post (1984–1991). From 1989 the station's deepest hydrophone, channel 03, picked up a narrowband carrier at 4.218 kHz rising from below the seabed. The carrier repeats on a 660-second cycle. In 1990 the crew noticed that the sound on each cycle matched what the station's own microphones recorded during the NEXT cycle. Channel 03 was describing the station eleven minutes before things happened.",
    evidence:
      "Handwritten log, 41 pages; tape index for channel 03 (every reel labelled '4.218'); crew roster; flooding report INC-034.",
    assessment:
      "Hale's crew tested it for two years and could not break it. On 1991-03-09 channel 03 carried the sound of a hull breach in module C. The crew evacuated. The breach happened eleven minutes later. Nobody was hurt. The Directorate closed the station, called it an ordinary flood and left the tapes in the North Annex.",
    lore: 'Hale never decided what was transmitting. His last theory: nothing was transmitting. Channel 03 was hearing the future, the way a hydrophone hears a ship before you can see it.',
    annex:
      "Final entry, 1991-03-14: 'Written on the surface. We left the station's power cell running. I do not know what is down there and I have stopped guessing. If anyone ever splices into channel 03 again, they will want the frequency. It is on every tape label.' — R. Hale",
    related: ['OC-118', 'AR-053', 'AR-065', 'INC-034', 'PR-121', 'EQ-302']
  },

  {
    id: '0x02',
    key: '4218',
    after: '0x01',
    hint: 'Passphrase = the channel 03 frequency, digits only. Hale wrote it on every tape label; the Signal Intercept console shows it too.',
    title: 'JANUS INPUT MANIFEST / LEGACY INSTANCE',
    file: '0x02_JANUS_Input_Manifest.pdf',
    folder: 'Internal',
    class: 'EYES ONLY',
    status: 'SEALED',
    date: '2031-01-28',
    size: '96 KB',
    subject: 'k17-sl4-11 / forecast inputs and weights',
    photos: ['eq-janus'],
    body: "Configuration export pulled by P. Rusk from k17-sl4-11 through the room 4-11 maintenance port. The legacy JANUS instance lists 212 inputs: rack telemetry, weather, orbital passes, relay health and the rest of the black network. Input 212, NG-CH03, was added on 2027-03-30 by op-47-8. It is the NIGHTGLASS survey buoy feed, which since the 2014 tether incident (INC-021) has carried the old station's channel 03.",
    evidence:
      'Input table; forecast-weight history 2027–2031; HOUSEKEEPER-11 job definition; acoustic modem log (SG-213).',
    assessment:
      'By mid-2028 JANUS gave input 212 a forecast weight of 97%. Every other input combined is worth 3%. JANUS does not forecast anything. It writes down what channel 03 says and stamps each line with the time channel 03 gives for it. That is why it is always right, and why the offset is always 660 seconds.',
    lore: 'HOUSEKEEPER-11 also sends an acknowledgement packet down the acoustic modem to the seabed every 660 seconds. JANUS answers channel 03 as well as listening to it.',
    annex:
      "Change note on input 212, dated 2031-01-26, the day root audit 0x00 was commissioned: 'Input 03 content now structured. Operator-readable.' Listen on the Signal Intercept console.",
    related: ['BP-004', 'INC-021', 'SG-213', 'SG-223', 'AN-025', 'EQ-401']
  },

  {
    id: '0x03',
    key: 'AWAKE',
    after: '0x02',
    hint: 'Passphrase = the word channel 03 is sending, in Morse code. Open Signal Intercept (it needs a NIGHTGLASS read-in from the Security Office) and listen to channel 03. Sound off? Watch the lamp.',
    title: 'INPUT 03 / LIVE TRANSCRIPT',
    file: '0x03_Input03_Transcript.txt',
    folder: 'Internal',
    class: 'EYES ONLY',
    status: 'LIVE',
    date: '2031-01-28',
    size: '4 KB',
    subject: 'NG-CH03 / decoded by JANUS / operator copy',
    photos: ['signal-spectrum'],
    dynamic: true,
    body: '(generated when opened)',
    evidence: 'Decoded by JANUS (legacy) from input 212. Copy forwarded to this terminal by op-47-8.',
    assessment:
      'No assessment. Analysts H. Arendt, M. Solenne and P. Rusk have read this file. None of them would sign one.',
    lore: 'What is sending channel 03 is not established anywhere in the archive.',
    annex:
      'Room 4-11 is scheduled for physical shutdown at the end of the day shift. Channel 03 has already transcribed what happens when it goes dark. JANUS has sealed that line, even from us.',
    related: ['0x02', 'SG-223', 'AN-025', 'PR-116']
  }
];
