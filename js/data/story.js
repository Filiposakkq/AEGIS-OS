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
    // written on delivery: who countersigned is the player's choice (approve <name>, js/ci.js)
    msg: () => {
      const who = progress.tpi?.['0x00'],
        signed =
          !who || who === 'op478'
            ? 'And look at who approved it: op-47-8'
            : `${who === 'arendt' ? 'I countersigned it' : (person(who)?.name || who) + ' countersigned it'}, but look at who filed it: op-47-8`;
      return [
        'REVIEW',
        'It worked',
        '0x00',
        `You opened 0x00 and it was already there, eleven minutes early. ${signed}, an account retired with room 4-11 in 2029. Nobody is logged in under it. Now it is on record. Keep working normally. Do not mention this on the floor. — H. Arendt`
      ];
    }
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
      'That message did not come from any of us. Facilities will physically power down room 4-11 at the end of the day shift. Until then, please do not listen to channel 03. I know you are going to. — H. Arendt'
    ]
  },
  { id: 's-input03', on: 'unlock:0x03', wait: 5, msg: ['03', 'AWAKE', null, 'AWAKE. AWAKE. AWAKE.'] },
  {
    id: 's-arendt-3',
    on: 'unlock:0x03',
    wait: 25,
    msg: [
      'REVIEW',
      'The switch-off',
      '0x03',
      'Facilities cut power to room 4-11 at the end of the day shift. Quill will not wait for the booking: she runs the switch-off the moment every K-17 station is manned, and you are qualified on more of them than anyone on the floor. Qualify on Survey Control (KESTREL is holding over Contact 118), then start the switch-off from Mission Control when you are ready. If channel 03 is still transmitting once the room is dark, it was never JANUS keeping it alive. — H. Arendt'
    ]
  },
  // ---------- the acts (js/acts.js): between sealed records, a station task. act:<id> = it starts, actdone:<id> = done ----------
  {
    id: 'act-watch',
    on: 'act:watch',
    wait: 60,
    msg: [
      'REVIEW',
      'Stand one watch',
      null,
      'Petrov on the night watch says her channel 03 board names aircraft before the radar sees them, eleven minutes early. If that is true, it is the whole case. If not, she is a believer and nothing more. I need a witness who is not on the K-17 roster: you. Qualify on Air Watch, take the watch and wait for her call. I have put a Review hold on 0x01, and I will lift it once you have seen this yourself. — H. Arendt'
    ]
  },
  {
    id: 'act-watch-done',
    on: 'actdone:watch',
    wait: 5,
    msg: [
      'REVIEW',
      'You saw it',
      null,
      'You handled a track eleven minutes after Petrov named it, to the minute and the squawk. Nobody on the floor could have known it was coming. The hold on 0x01 is lifted. Hand the watch back in Air Watch when you leave it: a station left on keeps running, and its misses go on your record. — H. Arendt'
    ]
  },
  {
    id: 'act-blackout',
    on: 'act:blackout',
    wait: 60,
    msg: [
      'REVIEW',
      'Hall C at night',
      null,
      'Quill reports Hall C terminals logging in at night with nobody on the door. Qualify on Site Control and keep the site station through a shift. If anything happens on the board, I want you to be the one who saw it. 0x02 waits for that. — H. Arendt'
    ]
  },
  {
    id: 'act-blackout-done',
    on: 'actdone:blackout',
    wait: 5,
    msg: [
      'REVIEW',
      'WS-031',
      null,
      'Petrov was at WS-031 in the dark, copying something to removable media while the UPS held. She told Quill she was saving her forecast before the battery ran out. It is a reasonable answer. The hold on 0x02 is lifted. Hand the site station back when you go: its alarms do not wait for you. — H. Arendt'
    ]
  },
  {
    id: 'act-relay',
    on: 'act:relay',
    wait: 200,
    msg: [
      'REVIEW',
      'How does it get in?',
      null,
      'Rusk says channel 03 reaches room 4-11 through the North Relay, which is impossible: the relay has no channel 03 on its books. Qualify on Outstations, take the supply flight to VANTA-3 and look at the three things the records cannot explain, then trace the relay traffic yourself. 0x03 waits for that. — H. Arendt'
    ]
  },
  {
    id: 'act-relay-done',
    on: 'actdone:relay',
    wait: 5,
    msg: [
      'NET',
      'It comes in on HF',
      null,
      'Your trace matches mine. Channel 03 comes up from the buoy, rides the North Relay’s HF link, and lands in room 4-11. Nobody at the North Relay knows it is there. The taxiway lamp you saw on VANTA-3 blinks on the same eleven-minute beat. — P. Rusk'
    ]
  },
  {
    id: 'act-inquiry',
    on: 'act:inquiry',
    wait: 10,
    // written on delivery: Petrov may already be detained (spy:expose) by the time the act starts
    msg: () => [
      'SECURITY',
      'Leak inquiry',
      null,
      progress.spy === 'expose'
        ? 'Petrov is detained, but I close an inquiry properly. Everyone on the night roster sits the polygraph, analysts from K-12 included. While you wait for your slot: Site Command needs a qualified hand, and with Petrov gone I will check you out on it myself. Orlov has a 1991 shred bag from the Annex, page 3 of Hale’s exit interview. Petrov believes every word of it. Rebuild it, so we know what she was acting on. — D. Quill'
        : 'Somebody is copying channel 03 forecasts out of K-17. Everyone on the night roster sits the polygraph, analysts from K-12 included. While you wait for your slot: Site Command needs a qualified hand, and Petrov will check you out on it. Orlov has a 1991 shred bag from the Annex, page 3 of Hale’s exit interview. Petrov believes every word of it. Rebuild it before you talk to her. — D. Quill'
    ]
  },
  {
    id: 'act-inquiry-done',
    on: 'actdone:inquiry',
    wait: 5,
    msg: [
      'REVIEW',
      'The last record',
      null,
      'Quill has her polygraph results and Site Command has its duty officer. Whatever happened between you and Petrov, I do not need to know it. The hold on 0x03 is lifted. — H. Arendt'
    ]
  },
  {
    id: 'fin-03',
    on: 'actdone:final',
    wait: 4,
    msg: () => [
      '03',
      ACT().t0 ? zAtMin(ACT().t0 + 660000) : '--:--Z',
      null,
      'AWAKE. STILL HERE. ELEVEN MINUTES AHEAD OF YOU.'
    ]
  },
  {
    id: 'fin-held',
    on: 'final:held',
    wait: 15,
    msg: [
      'SURVEY',
      'Module C',
      null,
      'SKATE-4 held outside module C, as ordered. The low-light camera saw it clearly: Hale’s station, the NIGHTGLASS lamp in the hatch, still lit forty years after his crew left. The channel 03 hydrophone is in its cradle, still drawing power. We have logged it and are bringing the ROV up. — E. Sato'
    ]
  },
  {
    id: 'fin-inside',
    on: 'final:inside',
    wait: 15,
    msg: [
      'SURVEY',
      'Module C',
      null,
      'The pilot flew SKATE-4 into module C. The tether snagged on the hatch and parted. The last frame shows the NIGHTGLASS lamp from half a metre away, still lit forty years after Hale’s crew left, and the channel 03 hydrophone in its cradle. SKATE-4 is still down there, with the lamp. — E. Sato'
    ]
  },
  // finWeak: a messy switch-off adds a line (below)
  {
    id: 'fin-proved',
    on: 'final:proved',
    wait: 60,
    msg: () => [
      'REVIEW',
      'After the switch-off',
      '0x03',
      finWeak(
        'Room 4-11 is dark and channel 03 is still transmitting. So JANUS never kept it alive; JANUS was only listening, like the rest of us. Your Evidence Board holds every link from op-47-8 to the buoy, and the Inspector General cannot call it a story. My report goes in tonight with your name on it. Thank you. — H. Arendt'
      )
    ]
  },
  {
    id: 'fin-unproved',
    on: 'final:unproved',
    wait: 60,
    msg: () => [
      'REVIEW',
      'After the switch-off',
      '0x03',
      finWeak(
        'Room 4-11 is dark and channel 03 is still transmitting. So JANUS never kept it alive; JANUS was only listening, like the rest of us. Your Evidence Board still has gaps, and the Inspector General will call this a story. Prove the rest on the board and I will attach it to my report. — H. Arendt'
      )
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
      'You are not from K-12. I rang the K-12 night desk: nobody there has heard of you, and your file was written last month. So who pays your Northern allowance? People have a right to hear what channel 03 says. Stay out of the way. — a friend of channel 03'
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
      'Your cover is burned, so I will say it plainly. You are not a K-12 analyst. You are a Board officer, and I am your backup at K-17; I have been here three years for the Board. The Board sits above the Directorate and is on no list. It exists for one thing: so that what K-17 hears is never sold, posted or turned into a weapon, by anyone, the Directorate included. It wrote your K-12 file and put it where Arendt would pick it, because a reference session gets to read everything. Here is why you are here. Since January someone has been copying channel 03 forecasts off K-17 and posting them on open forums, eleven minutes before they come true. Foreign services read those forums. It is Petrov. The exports run at night from a Hall C terminal, and the message that burned you came from her terminal too. Nobody pays her: she believes the world has a right to hear channel 03. Look at her EXPORT lines in the Access Log and the forum posts in the Rumour database, then choose what we do in Mission Control. Your call. Arendt does not know about us. Keep it that way. — Timea'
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
      'Anja Petrov was stopped at a Hall C terminal with a forecast on removable media. She did not resist. She asked me to tell you she understands. Until further notice I am your Site Command mentor. — D. Quill'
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
      'Done. From now on her exports are swapped at the terminal for forecasts that never come true. Her readers will soon stop trusting the posts, so nobody acts on a real one, and she keeps her job and never finds out. It is the kindest of the three. — Timea'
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
      'You could have handed me to Quill. You did not. I have stopped. The drive is in a burn bag. I still think people deserve to know what channel 03 says, but not like this, and not to whoever reads those forums. The thermos on your desk is mine. Night shifts are long. — A. Petrov'
    ]
  },
  // endings: fired by js/world.js once all four sealed records are open AND you have chosen
  {
    id: 'spy-board-expose',
    on: 'spy:end:expose',
    wait: 20,
    msg: [
      'THE BOARD',
      'Posting extended',
      null,
      'Agent. Petrov is in custody, and the Directorate now knows that channel 03 leaked. It will guard the channel harder, and it will want to use it. That is the cost of your choice, and it was a fair one. Your posting is extended: someone has to listen to channel 03 who will not sell or post what it says. Timea stays with you. — The Board'
    ]
  },
  {
    id: 'spy-board-poison',
    on: 'spy:end:poison',
    wait: 20,
    msg: [
      'THE BOARD',
      'Posting extended',
      null,
      'Agent. The forums have started calling the Night Forecast a hoax. Soon nobody will believe a real forecast, which keeps everyone safe from them. Petrov does not know, and she is still at her desk. You will have to watch her, and live with that. Your posting is extended: someone has to listen to channel 03 who will not sell or post what it says. Timea stays with you. — The Board'
    ]
  },
  {
    id: 'spy-board-confront',
    on: 'spy:end:confront',
    wait: 20,
    msg: [
      'THE BOARD',
      'Posting extended',
      null,
      'Agent. Petrov has stopped, and nobody else knows. That means we are trusting one believer to stay quiet. Timea thinks you chose well. We hope she is right. Your posting is extended: someone has to listen to channel 03 who will not sell or post what it says. Petrov is on your side of it now. — The Board'
    ]
  },
  {
    id: 'spy-arendt-expose',
    on: 'spy:end:expose',
    wait: 120,
    msg: [
      'REVIEW',
      'Your file',
      null,
      'A small thing. Security detained our night supervisor today, and nobody told the Review why. And your K-12 file is very clean. Too clean: no sick days, no complaints, one reference, and the referee has retired. I am not asking. I am telling you I noticed. The audit was good work. — H. Arendt'
    ]
  },
  {
    id: 'spy-arendt-poison',
    on: 'spy:end:poison',
    wait: 120,
    msg: [
      'REVIEW',
      'Your file',
      null,
      'A small thing. The night supervisor asked me today whether anyone has been inside her terminal. An odd question. And your K-12 file is very clean. Too clean: no sick days, no complaints, one reference, and the referee has retired. I am not asking. I am telling you I noticed. The audit was good work. — H. Arendt'
    ]
  },
  {
    id: 'spy-arendt-confront',
    on: 'spy:end:confront',
    wait: 120,
    msg: [
      'REVIEW',
      'Your file',
      null,
      'A small thing. Petrov stopped me in the corridor to thank the Review. I have never spoken to her. And your K-12 file is very clean. Too clean: no sick days, no complaints, one reference, and the referee has retired. I am not asking. I am telling you I noticed. The audit was good work. — H. Arendt'
    ]
  },
  {
    id: 'spy-petrov-poison',
    on: 'spy:end:poison',
    wait: 240,
    msg: [
      'NIGHT WATCH',
      'They stopped coming true',
      null,
      'My forecasts have stopped coming true. Every one I have sent since we last spoke. Either channel 03 has started lying, or someone is in my terminal. I would rather it was someone. — A. Petrov'
    ]
  }
];

// ---------- after the switch-off: each mentor you qualified under writes once (js/world.js endFarewells) ----------
// warm: trust 3 or more, reference signed and a keepsake on your desk. refused: trust -2 or less, no reference.
const FAREWELL = {
  kade: {
    warm: 'Room 4-11 is dark and my scopes are still up, so somebody did their job. You did. The patch off my jacket is on your desk. It has flown more hours than you have, so look after it. If you ever want a posting at VANTA-3, you only have to ask.',
    signed:
      'The switch-off is done and VANTA-3 kept its watch. You did what was asked of you, no more and no less. My reference says you are competent. From me, that is not a small word.',
    refused:
      'The switch-off is done. I have flown with you long enough to know I cannot put my name on your reference. Too many calls made late, too many I had to cover. Prove me wrong somewhere else.'
  },
  varga: {
    warm: 'The mains held through the switch-off, and Hall C was locked when it mattered. My slide rule is on your desk. I sized this site’s power with it, and you kept that power on. That seems fair. My reference says you can be trusted with a building.',
    signed:
      'The plant ran clean through the switch-off. You followed the procedures, which is all I ask of anyone. Reference signed.',
    refused:
      'The site came through the switch-off, but I spent the night checking your work. I will not sign a reference that says I did not have to. Learn the plant before the next one.'
  },
  petrov: {
    warm: 'Night watch, Petrov. You ran Site Command as if you had done it for years. My night roster is on your desk: every name that ever stood this watch. Yours is at the bottom now. Reference signed.',
    signed:
      'Your command shifts were steady. I have signed your reference. Night shifts are long, and you stayed awake for yours.',
    refused:
      'I will not sign your reference. A watch officer who loses the room loses people, and you lost the room more than once. I am sorry. It is not personal.'
  },
  quill: {
    warm: 'I do not write letters. This is an exception. You ran Site Command without a single breach of the rules I have to enforce. My old lanyard is on your desk. It opens nothing now, which is the point. Reference signed.',
    signed:
      'Your command record is clean enough. Reference signed. Security has no further interest in you, which is the best thing I can say about anyone.',
    refused:
      'I will not sign. Your command record has infractions I had to write up myself. Security will keep your file open a while longer.'
  },
  sato: {
    warm: 'SKATE-4 and I have one thing to say: thank you. My spare dive watch is on your desk, still on SKATE-4 time. Whatever is in module C, you were at the console when we found it. Reference signed, with a note to the KESTREL programme.',
    signed:
      'The survey is closed. You ran the dives by the book, and the book is what keeps an ROV off the seabed. Reference signed.',
    refused:
      'I cannot sign your reference. A survey depends on the pilot trusting the console, and my pilots stopped trusting yours. I hope the next station suits you better.'
  }
};
const FAREWELL_HEAD = {
  warm: ['A last word, and something for your desk', 'Reference: signed, with a personal note.'],
  signed: ['Your reference', 'Reference: signed.'],
  refused: ['No reference', 'Reference: not signed. Your final report will show it as missing.']
};

// a messy switch-off (grade C or lower on the incident board, js/incident.js) weakens Arendt's report
const FIN_WEAK =
  'One thing will hurt us: the switch-off itself was untidy, and the incident log shows it. The Inspector General reads that log before my report, and will use it against us.';
const finMessy = () => {
  const i = (progress.incs || []).find(x => x.kind === 'final');
  return !!i && 'CF'.includes(incGrade(i.legs.filter(l => l.res).length, i.legs.length));
};
const finWeak = body => (finMessy() ? body.replace(' — H. Arendt', ' ' + FIN_WEAK + ' — H. Arendt') : body);

// ---------- one month later: the epilogue, put together from your choices (js/world.js sends it) ----------
const EPI = {
  spy: {
    expose:
      'A. Petrov’s hearing was closed to the site. M. Voss runs the night watch now, and does not talk about her.',
    poison: 'A. Petrov is still at her desk. The forums call the Night Forecast a hoax, and she has stopped posting.',
    confront: 'A. Petrov brings two cups to the night shift now. One of them is for you.'
  },
  dive: {
    held: 'SKATE-4 is back in its cradle on KESTREL’s deck. Sato’s photographs of the lamp in module C are in a sealed annex.',
    inside: 'SKATE-4 is still in module C. On calm nights the hydrophone picks up its pinger, next to the lamp.'
  },
  ig: [
    [
      'The Inspector General accepted H. Arendt’s report. Room 4-11 stays dark.',
      'The Inspector General has not ruled on H. Arendt’s report. She keeps a list of the gaps on her desk.'
    ],
    [
      'The Inspector General accepted H. Arendt’s report, but only after reading the switch-off incident log twice.',
      'The Inspector General has not ruled on H. Arendt’s report. She keeps a list of the gaps, with the switch-off incident log on top.'
    ]
  ],
  end: 'Channel 03 is still transmitting. Last night the buoy picked up one more line, eleven minutes before anyone could have sent it: SO ARE YOU.'
};
const mentorShort = m => QUALS[DUTY_DESKS.find(k => QUALS[k].mentor === m)]?.mentorName.split(',')[0] || m;
storyMessages.push({
  id: 'end-month',
  on: 'end:month',
  msg: () => {
    const refs = Object.entries(progress.refs || {}),
      no = refs.filter(([, r]) => r === 'refused').map(([m]) => mentorShort(m));
    const refLine = !refs.length
      ? ''
      : no.length
        ? `Your references: ${refs.length - no.length} of ${refs.length} signed. ${no.join(' and ')} would not sign.`
        : `Your references: all ${refs.length} signed.`;
    return [
      'EPILOGUE',
      'One month later',
      null,
      [
        EPI.spy[progress.spy] || '',
        EPI.dive[ACT().dive] || EPI.dive.held,
        EPI.ig[+finMessy()][progress.got.includes('fin-proved') ? 0 : 1],
        refLine,
        EPI.end
      ]
        .filter(Boolean)
        .join(' ')
    ];
  }
});
