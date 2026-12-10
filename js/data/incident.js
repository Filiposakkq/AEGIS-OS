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
// after-action report: the call that mattered, by kind
const INC_LESSON = {
  storm:
    'A storm reaches every station at once: snow, swell and the lightning strike come within minutes. Work them in the order they bite.',
  evac: 'An evacuation is done only when everyone is counted. The badge log is how Site Control finds the one who is missing.',
  chase:
    'Site Control sees where an intruder is; Site Command shuts the doors. Lock down early and the chase ends in a corridor.',
  relay:
    'A jammed relay blinds more than the airfield. Find the jammer fast, and nobody flies SKATE-4 without the link.'
};
// the evacuation: how long ago the missing person's badge reads were (the latest is where they were last)
const INC_READS_MIN = [3, 22, 47];
