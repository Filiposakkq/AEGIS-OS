// Data for js/quals.js: what you must do, after reaching the rank, before a facility desk is yours.
// 1 the training simulator (SIM right calls in a row), 2 a duty read-in with Security (briefing, rules, quiz,
// signature), 3 a check ride: RIDE live events under a mentor, RIDE_OK of them right. A failed ride can be
// retried after QUAL_RETRY_MS.
// after: the desk you must be qualified on first (the duty grade ladder). comp: a read-in the desk needs.

const QUAL_RETRY_MS = 10 * 60000;
const QUALS = {
  air: {
    app: 'radar',
    name: 'Air Watch',
    rank: RADAR_RANK,
    mentor: 'kade',
    mentorName: 'O. Kade, VANTA-3 Site Chief',
    desk: 'VANTA-3',
    officer: 'Security Office (Quill)',
    review: {
      all: 'Five for five. I have flown with pilots who could not do that. Notes below, for the file.',
      pass: 'Passed. Not clean, but passed. Read the one you got wrong until you could explain it to a pilot.',
      fail: 'Not this time. Below is every call, and what I would have done. None of it is hard, but all of it has to be quick.',
      next: 'The watch is yours. When the alert pair goes up, it is your voice they hear.'
    },
    sim: 5,
    ride: 5,
    rideOk: 4,
    brief: [
      'Air Watch is K-17’s remote watch over the airspace of Outpost VANTA-3 and the coast. The radar head is at VANTA-3; its picture is relayed to this workstation.',
      'You identify every track, talk to pilots on the guard frequency, scramble and steer the VANTA-3 alert pair, and close range R-4808 when uncleared traffic is about to enter it while it is hot.',
      'What flies inside R-4808 is compartmented. You are not read in to it, and you will not be.'
    ],
    rules: [
      'Never intercept traffic inside a hot R-4808.',
      'Talk first: a lost pilot is not a threat.',
      'Every scramble is logged and reviewed.'
    ],
    q: [
      {
        q: 'A light aircraft squawking 7000 is heading for the hot range. What do you do first?',
        a: ['Scramble the alert pair', 'Radio it on the guard frequency', 'Nothing, it will turn'],
        ok: 1
      },
      {
        q: 'Something very fast with no transponder is inside a hot R-4808. You…',
        a: ['Intercept it', 'Report it to Security', 'Leave it alone'],
        ok: 2
      },
      {
        q: 'A track says it is an airliner at flight level 370. The radar shows it at 600 ft and 85 knots. It is…',
        a: ['Something lying about what it is', 'An airliner with a faulty altimeter', 'A weather balloon'],
        ok: 0
      }
    ]
  },
  site: {
    app: 'site',
    name: 'Site Control',
    rank: SITE_RANK,
    after: 'air',
    mentor: 'varga',
    mentorName: 'Dr. E. Varga, Systems Director',
    desk: 'DIRECTOR',
    officer: 'Security Office (Quill)',
    review: {
      all: 'A clean ride. I will say this once: well done. The calls, for your file:',
      pass: 'Passed. The mistake below would have cost someone a night shift. Learn it.',
      fail: 'Below standard. Each call is listed with the right answer. The station will wait ten minutes for you.',
      next: 'The site station is yours. Doors, power, air. Escape routes stay open.'
    },
    sim: 5,
    ride: 5,
    rideOk: 4,
    brief: [
      'Site Control is the K-17 site station: doors and locks, cameras, power and air. Alarms come to this workstation when the security desk is unmanned.',
      'You answer every alarm with the right action, keep the escape routes open and run the daily generator test.',
      'Sublevel 4 is not on the current drawings. If the desk shows you something there, report it.'
    ],
    rules: [
      'Never lock D-01, D-02 or D-06: they are escape routes.',
      'People problems go to Security; broken things go to a technician.',
      'Do not switch off Hall C or the watchfloor.'
    ],
    q: [
      {
        q: 'Two people pass the archive vault door on one badge. You…',
        a: ['Send a technician', 'Report to Security', 'Log it'],
        ok: 1
      },
      {
        q: 'Which door may you never lock?',
        a: ['D-04 Archive vault', 'D-05 Hall C', 'D-02 Watchfloor'],
        ok: 2
      },
      {
        q: 'A camera shows no picture. You…',
        a: ['Send a technician', 'Report to Security', 'Raise airflow'],
        ok: 0
      }
    ]
  },
  out: {
    app: 'out',
    name: 'Outstations',
    rank: OUT_RANK,
    after: 'site',
    mentor: 'kade',
    mentorName: 'O. Kade, VANTA-3 Site Chief',
    desk: 'VANTA-3',
    officer: 'Security Office (Quill)',
    sim: 5,
    ride: 5,
    rideOk: 4,
    review: {
      all: 'Five for five. I ran the North Relay for four years and I would sign that.',
      pass: 'Passed. One call below I would not let you make twice. Read it.',
      fail: 'Not yet. Every call is below with what I wanted. Airfields punish guessing.',
      next: 'The airfield and the relay are yours. Hangar 2 is still not.'
    },
    brief: [
      'Outstations runs two remote sites from this desk: the VANTA-3 airfield and the North Relay links to K-17.',
      'At the airfield you set the runway, the lights, the arrester cables and Hangar 1, send the plough and move vehicles. Each task lists what must be true; confirm only when it is.',
      'At the relay you route four kinds of traffic over four links. When a link fails, its traffic must move to a link with room.'
    ],
    rules: [
      'Hook landings need the arrester cables up; take-offs need them down.',
      'Secret traffic never goes over HF: it is in the clear.',
      'Hangar 2 is IRON VEIL. Report it; never operate it.'
    ],
    q: [
      {
        q: 'ALERT 2 is about to take off. The arrester cables are…',
        a: ['Up', 'Down', 'It does not matter'],
        ok: 1
      },
      {
        q: 'The fibre is cut. The records traffic (12 Mb/s, secret) should move to…',
        a: ['HF (1 Mb/s, in the clear)', 'Microwave (20 Mb/s, encrypted)', 'Nowhere: wait for the repair'],
        ok: 1
      },
      {
        q: 'Snow on the runway. Before the plough goes out you…',
        a: ['Close the runway', 'Turn the lights off', 'Raise the arrester cables'],
        ok: 0
      }
    ]
  },
  cmd: {
    app: 'cmd',
    name: 'Site Command',
    rank: CMD_RANK,
    after: 'out',
    mentor: 'petrov',
    mentorName: 'A. Petrov, Night Watch Supervisor',
    desk: 'NIGHT WATCH',
    officer: 'Security Office (Quill)',
    sim: 5,
    ride: 5,
    rideOk: 4,
    review: {
      all: 'Five for five. I have stood night watches for eight years and I would sign every one of those.',
      pass: 'Passed. One of these below would have cost us on a real night. Read it twice.',
      fail: 'Not yet. These are the calls you make once, in the dark. Every one is below, with what I would have done.',
      next: 'The major actions are yours. People first, then the building, then the secrets.'
    },
    brief: [
      'Site Command holds the three actions that change the whole of K-17: a site lockdown, an evacuation, and cutting JANUS off the clocks.',
      'Situations arrive on this station. For each you choose one action. Some need no action at all, and some are not ours: those go to Security.',
      'A lockdown and the clock cut need a second person. You read the authenticator off today’s code card, and the Night Watch Supervisor countersigns. An evacuation never waits for anyone.'
    ],
    rules: [
      'People first: evacuate for fire or a device, and a fire always lifts a lockdown.',
      'Lock down for an intruder inside the site. Escape routes are never locked.',
      'Print the clock log before you cut the clocks.'
    ],
    q: [
      {
        q: 'Smoke in Hall C. Before you evacuate you…',
        a: ['Read the authenticator off the code card', 'Do nothing first: evacuate now', 'Lock down Hall C'],
        ok: 1
      },
      {
        q: 'The site is locked down when a fire alarm goes off in the lobby. You…',
        a: [
          'Keep the lockdown: the intruder is still inside',
          'Evacuate, which lifts the lockdown',
          'Report it to Security'
        ],
        ok: 1
      },
      {
        q: 'The archive clock jumps 660 s and the change came from room 4-11. First you…',
        a: ['Cut JANUS off the clocks', 'Print the clock log', 'Reconcile the clocks'],
        ok: 1
      }
    ]
  },
  kes: {
    app: 'kes',
    name: 'Survey Control',
    rank: KES_RANK,
    after: 'cmd',
    comp: 'KESTREL',
    mentor: 'sato',
    mentorName: 'E. Sato, Deep Ocean Operations Lead',
    desk: 'DEEP OCEAN',
    officer: 'Security Office (Quill)',
    sim: 5,
    ride: 5,
    rideOk: 4,
    review: {
      all: 'Five for five. The sea would have let you do every one of those.',
      pass: 'Passed. One call below would have cost us a vehicle, or a crew member on the A-frame. Read it.',
      fail: 'Not yet. Out here a wrong call is a lost ROV or a hurt deckhand. Every call is below, with mine.',
      next: 'The dive station is yours. Forecast first, ROV before ship, and nothing inside module C.'
    },
    brief: [
      'Survey Control flies the NIGHTGLASS dive station from K-17: the survey ship KESTREL holding station over Contact 118, and SKATE-4 on its fibre tether, 340 metres down.',
      'Contact 118 is the 1984 station. Module C is open to the sea. The surface buoy beside the ship carries channel 03 onto the black network.',
      'Situations arrive; you choose one action. A dive window is judged from the sea-state forecast on the Weather tab.'
    ],
    rules: [
      `Launch only if the forecast stays at sea state ${KES_SEA_MAX} or below for the whole ${KES_DIVE_H}-hour dive.`,
      'Recover SKATE-4 before the ship moves, and before the weather turns.',
      'Nothing goes inside module C. The buoy and the old cable are the Review’s, not the ship’s.'
    ],
    q: [
      {
        q: 'The forecast reads 2, 3, 4 for the next three hours. Sato asks to launch. You…',
        a: ['Launch: it starts at 2', 'Hold: the third hour is above 3', 'Launch and recover early'],
        ok: 1
      },
      {
        q: 'Thruster 2 trips with SKATE-4 beside the hull. First you…',
        a: ['Reposition the ship', 'Recover SKATE-4', 'Hold and wait for the thruster'],
        ok: 1
      },
      {
        q: 'The crew want to switch off the buoy’s 660-second packet. You…',
        a: ['Let them', 'Report it to the Review', 'Recover the buoy'],
        ok: 1
      }
    ]
  }
};

// the mentor rings after each check ride
callScript.push(
  {
    id: 'c-qual-air-pass',
    who: 'kade',
    on: 'qual:air:pass',
    wait: 6,
    lines: [
      ['them', 'Kade. I watched your ride. You passed.'],
      ['them', 'My notes are in your messages. Read them, then take the watch.'],
      ['you', 'Thank you, chief.'],
      ['them', 'Do not thank me. Keep the pilots alive.']
    ],
    vm: 'Kade. You passed the check ride. My notes are in your messages.'
  },
  {
    id: 'c-qual-air-fail',
    who: 'kade',
    on: 'qual:air:fail',
    wait: 6,
    lines: [
      ['them', 'Kade. That was not good enough, and you know it.'],
      ['them', 'I wrote up every call. Read it. In ten minutes we fly again.']
    ],
    vm: 'Kade. You did not pass. Read my notes; we fly again in ten minutes.'
  },
  {
    id: 'c-qual-site-pass',
    who: 'varga',
    on: 'qual:site:pass',
    wait: 6,
    lines: [
      ['them', 'Varga. You passed the check ride. The station is yours from tonight.'],
      [
        'them',
        'My review is in your messages. One more thing: if the plan ever shows you Sublevel 4, you tell me first.'
      ]
    ],
    vm: 'Varga. You passed. Read my review.'
  },
  {
    id: 'c-qual-site-fail',
    who: 'varga',
    on: 'qual:site:fail',
    wait: 6,
    lines: [
      ['them', 'Varga. Below standard.'],
      ['them', 'Every call is in my review, with the answer. Ten minutes, then again.']
    ],
    vm: 'Varga. Below standard. Read the review and try again.'
  },
  {
    id: 'c-qual-out-pass',
    who: 'kade',
    on: 'qual:out:pass',
    wait: 6,
    lines: [
      ['them', 'Kade again. You passed the outstations ride.'],
      ['them', 'The runway and the relay are yours. If Hangar 2 opens on your watch, you call Quill, not me.']
    ],
    vm: 'Kade. You passed. Read my notes.'
  },
  {
    id: 'c-qual-out-fail',
    who: 'kade',
    on: 'qual:out:fail',
    wait: 6,
    lines: [
      ['them', 'Kade. Not yet.'],
      ['them', 'On a real night that would have been a jet in the barrier. Read the notes. Ten minutes.']
    ],
    vm: 'Kade. Not yet. Read the notes.'
  },
  {
    id: 'c-qual-cmd-pass',
    who: 'petrov',
    on: 'qual:cmd:pass',
    wait: 6,
    lines: [
      ['them', 'Petrov. You passed. The major actions are yours from tonight.'],
      ['them', 'My review is in your messages. Read it before your first real one.']
    ],
    vm: 'Petrov. You passed. Read my review.'
  },
  {
    id: 'c-qual-cmd-fail',
    who: 'petrov',
    on: 'qual:cmd:fail',
    wait: 6,
    lines: [
      ['them', 'Petrov. Not yet.'],
      ['them', 'On a real night one of those would have hurt somebody. The review has every call. Ten minutes.']
    ],
    vm: 'Petrov. Not yet. Read the review.'
  }
);
