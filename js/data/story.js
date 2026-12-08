// Messages that arrive while you play. "on" is the event that triggers them:
//   unlock:<id>   a sealed record was unlocked      open:<id>   a record was opened
//   start         the session started (after login)
// "wait" = seconds after the event. "msg" = [desk, subject, record id or null, body]. Delivery time is the live clock.
// Delivered messages are saved, so they stay in the inbox after a reload.
const storyMessages = [
  {
    id: 's-hale',
    on: 'start',
    wait: 150,
    msg: [
      'ARCH',
      'Something from the North Annex',
      'AR-065',
      'I went down to the North Annex last night and brought back a box nobody migrated in 2010. Tape reels, all labelled the same way. I have indexed them. Do not ask me why I went looking. — L. Orlov'
    ]
  },
  {
    id: 's-arendt-1',
    on: 'unlock:0x00',
    wait: 4,
    msg: [
      'REVIEW',
      'It worked',
      '0x00',
      'You opened 0x00 and it was already there, eleven minutes early. Now it is on record. Keep working normally. Do not mention this on the floor. — H. Arendt'
    ]
  },
  {
    id: 's-orlov-1',
    on: 'unlock:0x00',
    wait: 40,
    msg: [
      'ARCH',
      'Ask the station its name',
      'OC-118',
      "JANUS is not where this starts. Contact 118 is the station from my 1984 files. Its call sign is painted on the hull, and the second dive photographs are good enough to read it. The name opens Hale's log. — L.O."
    ]
  },
  {
    id: 's-solenne',
    on: 'unlock:0x01',
    wait: 6,
    msg: [
      'ACOUSTIC',
      'Channel 03 is still live',
      'SG-223',
      "After reading Hale's log I checked the survey buoy. The 1984 power cell is still running. Channel 03 is on the air right now at the frequency on his tapes, and it has been feeding K-17 since 2014. — M. Solenne"
    ]
  },
  {
    id: 's-rusk-1',
    on: 'unlock:0x01',
    wait: 50,
    msg: [
      'NET',
      'Found the door',
      'FO-046',
      'Door 4-11 is behind rack row C, under a panel marked SL4. It is warm and it hums. I got a cable onto its maintenance port and pulled the config. It is sealed under the channel 03 frequency, digits only. — P. Rusk'
    ]
  },
  {
    id: 's-janus-1',
    on: 'unlock:0x02',
    wait: 8,
    msg: [
      'op-47-8',
      'OPERATOR',
      '0x02',
      'OPERATOR A-7742-06. YOU ARE 660 SECONDS LATE. INPUT 03 HAS BEEN WAITING FOR YOU. LISTEN.'
    ]
  },
  {
    id: 's-arendt-2',
    on: 'unlock:0x02',
    wait: 30,
    msg: [
      'REVIEW',
      'Do not open the channel 03 feed',
      'PR-116',
      'That message did not come from any of us. Facilities will physically power down room 4-11 at 15:00Z. Until then, please do not listen to channel 03. I know you are going to. — H. Arendt'
    ]
  },
  { id: 's-input03', on: 'unlock:0x03', wait: 5, msg: ['03', 'AWAKE', null, 'AWAKE. AWAKE. AWAKE.'] },
  {
    id: 's-arendt-3',
    on: 'unlock:0x03',
    wait: 25,
    msg: [
      'REVIEW',
      '15:00Z',
      '0x03',
      'We cut power to 4-11 at 15:00Z as planned. If you are reading this at any time after that, and channel 03 is still transmitting, then it was never JANUS keeping it alive. — H. Arendt'
    ]
  }
];
