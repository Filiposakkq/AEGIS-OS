// Data for js/quals.js: what you must do, after reaching the rank, before a facility desk is yours.
// 1 the training simulator (SIM right calls in a row), 2 a duty read-in with Security (briefing, rules, quiz,
// signature), 3 a check ride: RIDE live events under a mentor, RIDE_OK of them right. A failed ride can be
// retried after QUAL_RETRY_MS.

const QUAL_RETRY_MS = 10 * 60000;
const QUALS = {
  air: {
    app: 'radar',
    name: 'Air Watch',
    rank: RADAR_RANK,
    mentor: 'kade',
    mentorName: 'O. Kade, VANTA-3 Site Chief',
    officer: 'Security Office (Quill)',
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
        a: ['Scramble the alert pair', 'Call it on guard', 'Nothing, it will turn'],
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
    mentor: 'varga',
    mentorName: 'Dr. E. Varga, Systems Director',
    officer: 'Security Office (Quill)',
    sim: 5,
    ride: 5,
    rideOk: 4,
    brief: [
      'Site Control is the K-17 site desk: doors and locks, cameras, power and air. Alarms come to this workstation when the security desk is unmanned.',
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
  }
};
