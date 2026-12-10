// Data for js/incident.js: linked incidents, one event across several stations (Batch F).
const INC_APPS = ['radar', 'site', 'out', 'cmd', 'kes']; // the stations that show the incident board
const INC_SHOW_MS = 60000; // a closed incident stays on the board this long
const INC_STRIKE_MS = 20000; // storm night: the lightning strike comes this long after the front
// kinds: title, how long the stations have, and what each leg asks
const INC_KINDS = {
  storm: {
    title: 'Storm night',
    ms: 240000,
    ask: {
      out: 'Snow on the runway: close it, plough it, open it',
      swell: 'Sea rising with SKATE-4 down: recover it',
      window: 'A dive window in a storm: read the forecast',
      site: 'Lightning will take the mains: start G1, close QG'
    }
  },
  evac: {
    title: 'Evacuation',
    ms: 180000,
    ask: {
      cmd: 'Doors, alarm and the muster count',
      siteWait: 'Floor empty, badge desk held: stand by for the muster count',
      site: who => `Find ${who}: their last badge read`
    }
  }
};
INC_KINDS.chase = {
  title: 'Intruder chase',
  ms: 180000,
  ask: {
    site: 'Track them on the plan, lock their next door, call Security',
    cmd: 'Lock the site down: every door refuses them'
  }
};
INC_KINDS.relay = {
  title: 'Relay down, ship blind',
  ms: 180000,
  ask: {
    out: 'Hop the jammed link, find the jammer, report it',
    blind: 'Link lost with SKATE-4 down: recover it',
    blindDeck: 'Link lost: keep SKATE-4 on deck'
  }
};
// the story's incidents (js/acts.js): story: true takes the board from a random incident
INC_KINDS.blackout = {
  title: 'Blackout',
  ms: 600000,
  story: true,
  ask: {
    site: 'Start G1, then close QG: the generator onto the switchboard',
    radar: 'Keep the watch on UPS power: no missed calls until the lights are back',
    who: 'Find who used a Hall C terminal in the dark: answer in Mission Control'
  }
};
INC_KINDS.ch03 = {
  title: 'Channel 03 on the relay',
  ms: 600000,
  story: true,
  ask: {
    out: 'Trace the unlisted line under the route table',
    site: 'Lock Hall C (D-05): the line lands there',
    radar: 'Keep the watch: no missed calls until the trace is done'
  }
};
INC_KINDS.final = {
  title: 'The switch-off',
  ms: 1200000, // five minutes to dark, then the dive
  story: true,
  ask: {
    site: 'Before it goes dark, check camera CAM-10 (SL4 corridor): nobody in room 4-11',
    radar: 'Keep the watch until the room is dark: no missed calls',
    out: 'Once the room is dark, confirm on the North Relay tab that NG-CH03 is still running',
    cmd: 'Hold the site: no lockdown, no evacuation during the switch-off',
    kes: 'Once the room is dark, fly SKATE-4 to module C and hold outside'
  }
};
// after-action report: the call that mattered, by kind
const INC_LESSON = {
  storm:
    'A storm reaches every station at once: snow, swell and the lightning strike come within minutes. Work them in the order they bite.',
  evac: 'An evacuation is done only when everyone is counted. The badge log is how Site Control finds the one who is missing.',
  chase:
    'Site Control sees where an intruder is; Site Command shuts the doors. Lock down early and the chase ends in a corridor.',
  relay:
    'A jammed relay blinds more than the airfield. Find the jammer fast, and nobody flies SKATE-4 without the link.',
  ch03: 'Channel 03 runs on a line nobody owns. Shut the door it lands behind, then follow the line to the room.',
  final:
    'Every station held while room 4-11 went dark, and channel 03 kept transmitting. Whatever is down there did not need the room.',
  blackout:
    'A blackout is when someone acts unseen. Get the power back yourself, keep the watch going, then read the log for who was busy in the dark.'
};
// the evacuation: how long ago the missing person's badge reads were (the latest is where they were last)
const INC_READS_MIN = [3, 22, 47];

// after a story incident: the mentor of its main station (QUALS key) writes, and so does Arendt; [good, bad] by grade
const INC_REACT = {
  blackout: {
    mentor: 'site',
    good: 'You had G1 on the switchboard before UPS-1 ran down, and the watch did not drop a call. That is the job. The log shows who was busy while you were. I would rather it showed nobody.',
    bad: 'UPS-1 is not a plan. In a blackout the generator goes on the board first, then the watch, then the questions. Read the log again.',
    arendt: [
      'The blackout gave someone minutes without cameras. You used them better than they did. Keep the Access Log page you read; I have a copy.',
      'Someone used the dark well. We used it less well. I need the next one cleaner.'
    ]
  },
  ch03: {
    mentor: 'out',
    good: 'You traced it and shut the door it lands behind. No owner, no ticket, and it still runs. I did not put it there. Write that down.',
    bad: 'That line has no owner and you let it run past you. Next time: shut Hall C, then trace.',
    arendt: [
      'The line ends in 4-11. That is the first hard thing anyone has put in front of the Review. Thank you.',
      'We have the line, not the door. Half a proof is how people at K-17 keep their jobs.'
    ]
  },
  final: {
    mentor: 'kes',
    good: 'You held outside. The lamp was still lit when the room went dark. Whatever is in module C does not run on K-17 power.',
    bad: 'Not every station held. KESTREL saw the lamp anyway. The next people to dive there will need a cleaner record than ours.',
    arendt: [
      'Every station did its part and channel 03 is still transmitting. That is the finding. I will write it so nobody can call it a fault.',
      'Channel 03 is still transmitting. The record of how we got there has holes. The finding stands; my report will say what we missed.'
    ]
  }
};
