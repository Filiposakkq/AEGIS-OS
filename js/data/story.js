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
  },
  // ---------- the second layer: you work for the Board (js/world.js spy*). Hints, the burn, the reveal, your choice ----------
  {
    id: 'spy-pay',
    on: 'unlock:0x00',
    wait: 90,
    msg: [
      'K-12 PAYROLL',
      'Northern allowance approved',
      null,
      'Your Northern allowance for this posting has been approved and paid. Approving authority: THE BOARD, standing order 4. No action is needed. This is an automated message from K-12 Payroll.'
    ]
  },
  {
    id: 'spy-timea-1',
    on: 'unlock:0x01',
    wait: 60,
    msg: [
      'WATCHFLOOR',
      'If anyone asks',
      null,
      "If anyone on the floor asks about your K-12 paperwork, send them to me first. Don't ask me why yet. And eat something. — Timea"
    ]
  },
  {
    id: 'spy-burn',
    on: 'unlock:0x02',
    wait: 75,
    msg: [
      'UNREGISTERED',
      'We know what you are',
      null,
      'You are not from K-12. Nobody at K-12 has heard of you. Ask Arendt who pays your Northern allowance. People have a right to hear what channel 03 says. Stay out of the way. — a friend of channel 03'
    ]
  },
  {
    id: 'spy-reveal',
    on: 'unlock:0x02',
    wait: 140,
    msg: [
      'WATCHFLOOR',
      'Your cover is gone',
      null,
      'Your cover is burned, so I will say it plainly. I work for the Board too, and I am your backup. I have been since your first day. The Board is the group above the Directorate. It is not on any list. It sent you because someone is copying channel 03 forecasts off K-17 and posting them on open forums, hours before they come true. Foreign services read those forums. The exports run at night from a Hall C terminal. It is Petrov. Nobody pays her: she believes the world has a right to hear channel 03. Look at her EXPORT lines in the Access Log and the forum posts in the Rumour database, then choose what we do in Mission Control. Your call. Arendt does not know about us. Keep it that way. — Timea'
    ]
  },
  {
    id: 'spy-expose',
    on: 'spy:expose',
    wait: 20,
    msg: [
      'SECURITY',
      'A. Petrov',
      null,
      'Anja Petrov was stopped at 02:10Z at a Hall C terminal with a forecast on removable media. She did not resist. She asked me to tell you she understands. Until further notice I am your Site Command mentor. — D. Quill'
    ]
  },
  {
    id: 'spy-poison',
    on: 'spy:poison',
    wait: 20,
    msg: [
      'WATCHFLOOR',
      'Done',
      null,
      'Done. From tonight her exports are swapped at the terminal for forecasts that never come true. Her readers will stop trusting the posts within a week, so nobody acts on a real one, and she keeps her job and never finds out. It is the kindest of the three. — Timea'
    ]
  },
  {
    id: 'spy-confront',
    on: 'spy:confront',
    wait: 30,
    msg: [
      'NIGHT WATCH',
      'You could have told Quill',
      null,
      'You could have handed me to Quill. You did not. I have stopped. The drive went in the burn bag tonight. I still think people deserve to know what channel 03 says, but not like this, and not to whoever reads those forums. The thermos on your desk is mine. Night shifts are long. — A. Petrov'
    ]
  },
  {
    id: 'spy-board',
    on: 'unlock:0x03',
    wait: 70,
    msg: [
      'THE BOARD',
      'Posting extended',
      null,
      'Agent. Your work at K-17 is noted. Your posting is extended. Channel 03 is still transmitting, and someone has to listen to it who will not sell or post what it says. That is you now. Timea stays with you. — The Board'
    ]
  },
  {
    id: 'spy-arendt',
    on: 'unlock:0x03',
    wait: 150,
    msg: [
      'REVIEW',
      'Your file',
      null,
      'A small thing. Your K-12 file is very clean. Too clean: no sick days, no complaints, one reference, and the referee has retired. I am not asking. I am telling you I noticed. The audit was good work. — H. Arendt'
    ]
  }
];
