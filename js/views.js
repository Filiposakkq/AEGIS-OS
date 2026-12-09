// App windows whose HTML used to be written inline in content() (js/app.js), one function per app.
// Loaded just before js/app.js; the helpers they use (header, spec, pic, A, loads…) are defined there.

function archiveApp() {
  const classes = [...new Set(data.map(f => f.class || 'SECRET'))].sort();
  const statuses = [...new Set(data.map(f => f.status || 'OPEN'))].sort();
  const folderOptions = folders.map(f => `<option value="${esc(f)}">${esc(f.replaceAll('_', ' '))}</option>`).join('');
  const classOptions = classes.map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join('');
  const statusOptions = statuses.map(s => `<option value="${esc(s)}">${esc(s)}</option>`).join('');
  const rows = [...data]
    .sort((a, b) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id))
    .map(f => {
      const refs = (crossLinks[f.id] || f.related || []).length;
      const search = [f.id, f.title, f.file, f.folder, f.class, f.status, f.subject, f.body].join(' ').toLowerCase();
      return `<tr class="${progress.seen.includes(f.id) ? 'seen' : ''}" data-search="${esc(search)}" data-folder="${esc(f.folder)}" data-class="${esc(f.class || 'SECRET')}" data-status="${esc(f.status || 'OPEN')}"><td><button class="archive-id" data-file="${esc(f.id)}">${esc(f.id)}</button></td><td><span class="archive-title">${esc(f.title)}</span><small>${esc(f.file)}</small></td><td>${esc(f.folder.replaceAll('_', ' '))}</td><td>${clsTag(f)}</td><td>${statusTag(f.status)}</td><td>${esc(f.date)}</td><td>${refs}</td></tr>`;
    })
    .join('');
  const linked = data.filter(f => (crossLinks[f.id] || f.related || []).length > 0).length;
  return `<div class="pad"><div class="label">RECORDS MANAGEMENT / MASTER INDEX</div><h2>AEGIS Archive Registry</h2><p class="muted">Every record held at K-17. Pick a folder or search, then tap a record ID to open it. IDs inside a record are links to other records.</p><div class="archive-stats"><div class="archive-stat"><b>${data.length}</b><small>Indexed records</small></div><div class="archive-stat"><b>${folders.length}</b><small>Directories</small></div><div class="archive-stat"><b>${linked}</b><small>Cross-linked files</small></div><div class="archive-stat"><b>${classes.length}</b><small>Handling classes</small></div></div><div class="archive-filters"><input id="archiveQuery" placeholder="Search title, ID, subject, filename..."><select id="archiveFolder"><option value="">All directories</option>${folderOptions}</select><select id="archiveClass"><option value="">All classifications</option>${classOptions}</select><select id="archiveStatus"><option value="">All statuses</option>${statusOptions}</select></div><div id="archiveCount" class="archive-count">Showing ${data.length} of ${data.length} records</div><div class="archive-list"><table><thead><tr><th>Record ID</th><th>Document</th><th>Directory</th><th>Class</th><th>Status</th><th>Date</th><th>Refs</th></tr></thead><tbody id="archiveRows">${rows}</tbody></table></div><div class="statusbar">MASTER INDEX / LOCAL ARCHIVE / ${data.length} RECORDS / DOUBLE-CLICK OR SELECT ID TO OPEN</div></div>`;
}

// Background screens move: liveScreens() below nudges every [data-load] bar and [data-jit] number in open windows.
const meters = () =>
  ['CPU', 'GPU', 'RAM', 'Storage']
    .map(
      (n, i) =>
        `<div class="metric" data-load="${i}"><small><span>${n}</span><span>${loads[i]}%</span></small><div class="bar"><i style="width:${loads[i]}%"></i></div></div>`
    )
    .join('');
// a number that wobbles around base: <b data-jit="base,spread,decimals">
const jit = (base, spread, dec = 0, unit = '') =>
  `<b data-jit="${base},${spread},${dec}" data-unit="${unit}">${base.toFixed(dec)}${unit}</b>`;
function liveScreens() {
  if (document.hidden || document.body.classList.contains('calm')) return;
  document.querySelectorAll('[data-load]').forEach(m => {
    const v = loads[m.dataset.load];
    m.querySelector('small span:last-child').textContent = v + '%';
    m.querySelector('i').style.width = v + '%';
  });
  document.querySelectorAll('[data-jit]').forEach(el => {
    const [b, sp, d] = el.dataset.jit.split(',').map(Number);
    el.textContent = (b + (Math.random() * 2 - 1) * sp).toFixed(d) + el.dataset.unit;
  });
  document
    .querySelectorAll('.gpu-cols i')
    .forEach(i => (i.style.height = Math.round(8 + Math.random() * 30 + loads[1] * 2) + '%'));
}
every(liveScreens, 1500);

function hardwareApp() {
  return `<div class="pad">${header('ENGINEERING / NODE K-17', 'AEGIS K-17 — SYSTEM INFORMATION')}<p class="muted">The compute cluster behind this terminal. Specs come from procurement lot PC-202; the load figures update live.</p>${spec(
    [
      ['Processor', '2 × AMD EPYC 9965 — 384 cores / 768 threads'],
      ['Accelerators', '8 × NVIDIA B200 — 180 GB HBM3e each / 1.44 TB total'],
      ['System memory', '6 TB DDR5 ECC RDIMM / 24 aggregate memory channels'],
      ['Local boot', '2 × 7.68 TB enterprise NVMe, mirrored'],
      ['Remote storage', '4.8 PB usable NVMe storage fabric'],
      ['Network', '2 × 800 Gb/s InfiniBand fabric links (aggregate)'],
      ['Power', 'Dedicated liquid-cooled rack infrastructure'],
      ['Operating system', 'AEGIS OS 9.9 / hardened Linux'],
      ['Security', 'Hardware attestation / AES-256 storage'],
      ['Local analyst', 'AEGIS-9 / scripted offline interface']
    ]
  )}<h3>Resource utilization</h3>${meters()}<h3>Accelerators</h3><div class="gpu-cols">${[...Array(8)].map((_, i) => `<div><i style="height:${20 + i * 3}%"></i><small>B200-${i}</small></div>`).join('')}</div><div class="mission-stats"><div><small>INLET</small>${jit(18.2, 0.2, 1, '°C')}</div><div><small>OUTLET</small>${jit(23.6, 0.4, 1, '°C')}</div><div><small>RACK POWER</small>${jit(61, 3, 0, ' kW')}</div></div></div>`;
}

// The black network as a live map: packets run along each link unless the air-gap is on
function netMap() {
  const nodes = {
    'K-17': [200, 70],
    'N. RELAY': [310, 26],
    'K-12': [60, 140],
    'K-09': [150, 138],
    'VANTA-3': [340, 140]
  };
  const link = (a, b, cls = '') =>
    `<line x1="${nodes[a][0]}" y1="${nodes[a][1]}" x2="${nodes[b][0]}" y2="${nodes[b][1]}" class="nm-line ${cls}"/><line x1="${nodes[a][0]}" y1="${nodes[a][1]}" x2="${nodes[b][0]}" y2="${nodes[b][1]}" class="nm-pkt ${cls}"/>`;
  return `<svg class="netmap${isolated ? ' iso' : ''}" viewBox="0 0 400 170" role="img" aria-label="Black network map">${link('K-17', 'K-12')}${link('K-17', 'VANTA-3')}${link('K-17', 'N. RELAY', 'slow')}${link('K-17', 'K-09', 'down')}${link('K-09', 'K-12', 'down')}${Object.entries(
    nodes
  )
    .map(
      ([n, [x, y]]) =>
        `<g class="nm-node${n === 'K-17' ? ' me' : n === 'K-09' ? ' down' : ''}"><circle cx="${x}" cy="${y}" r="${n === 'K-17' ? 9 : 6}"/><text x="${x}" y="${y + (y > 100 ? 22 : -14)}">${n}</text></g>`
    )
    .join(
      ''
    )}</svg><p class="muted small">Moving dots are traffic. K-09 is down for maintenance; the air-gap stops everything.</p>`;
}

function networkApp() {
  return `<div class="pad">${header('BLACK NETWORK / NODE CONTROL', 'Agency Network')}${spec([
    ['Node K-17', 'LOCAL / NOMINAL'],
    ['Node K-12', 'LINKED / ACTIVE'],
    ['Node VANTA-3', 'LINKED / ACTIVE'],
    ['Node K-09', 'MAINTENANCE'],
    ['External routing', 'DISABLED'],
    ['Encryption', 'AES-256 / ACTIVE']
  ])}${netMap()}${simLinkBlock()}<p id="networkstate" class="muted">${isolated ? 'Local isolation enabled. External fabric links are down.' : 'Black fabric online. External routing remains disabled.'}</p><button class="action" data-action="isolate">${isolated ? 'Restore fabric link' : 'Enable air-gap'}</button><p class="fiction">Black-network link isolated from external routing.</p></div>`;
}

function vaultApp() {
  return `<div class="pad">${header('SECURE STORAGE / S:', 'Encrypted Data Vault')}<p class="muted">The four sealed records live here. Each needs a passphrase that is written somewhere in the records you can already read, and each opens only after the one before it. When you have one, type <b>unlock &lt;id&gt; &lt;passphrase&gt;</b> in the Secure Terminal.</p>${sealedList()}<p><button class="action" data-open="terminal">Open secure terminal</button> <button data-open="ai">Stuck? Ask AEGIS-9</button></p>${spec(
    [
      ['Volume', 'S: / Black Archive'],
      ['Capacity', '4.8 PB usable (remote cluster)'],
      ['Encryption', 'AES-256 / ACTIVE'],
      ['Integrity', 'VERIFIED'],
      ['Clearance', 'TOP SECRET // SCI'],
      ['Access level', '5 (whole local archive)'],
      ['Recovery points', '1,482 available']
    ]
  )}<p><button data-open="explorer">Browse the volume</button></p></div>`;
}

function rumorsApp() {
  return `<div class="pad">${header('INTELLIGENCE ANALYSIS / OPEN-SOURCE RUMOR INDEX', 'Conspiracy Tracking Database')}<p class="muted">Rumours people keep asking the Directorate about. Being listed here does not make one true. Tap a subject to read the assessment.</p><table class="table"><thead><tr><th>Subject</th><th>Status</th></tr></thead><tbody>${rumorList()
    .map(
      (r, i) =>
        `<tr data-rumor="${i}" style="cursor:pointer"><td>${esc(r[0])}</td><td style="color:${r[1] === 'THEORETICAL' ? '#d8b772' : '#d69a88'}">[${r[1]}]</td></tr>`
    )
    .join(
      ''
    )}</tbody></table><div class="winbox" id="rumorDetail" style="padding:10px;background:#22201f;margin-top:10px;color:#c8c6c3">Select a subject to view its assessment.</div></div>`;
}

function feedApp() {
  return `<div class="pad">${header('SENSOR OPERATIONS / ARCHIVE STILLS', 'Surveillance Monitor')}<p class="live-panel-note">Six cameras. Tap a channel to put it on the main monitor. These are the last good frames, not live video.</p><div class="toolbar"><button data-camera="site">VANTA-3 / OPTICAL</button><button data-camera="thermal">IRON VEIL / IR</button><button data-camera="ocean">NIGHTGLASS / ROV</button><button data-camera="uap">TRACK 07 / IR</button><button data-camera="polar">NORTH RELAY</button><button data-camera="server">K-17 / INTERIOR</button><button data-action="feed-refresh">↻ Refresh</button><button data-xa="reticle">⌖ Reticle</button></div><div class="sensor livefeed"><img id="sensorImage" data-camera="site" src="${camSrc('site')}" alt="Static optical surveillance still"><div class="overlay"><span class="muted">● ARCHIVE STILL / MANUAL VIEW</span><span id="sensorTime">${time()}</span></div><div class="cross"></div><div class="feed-label" id="sensorLabel">OUTPOST VANTA-3 / OPTICAL</div></div><div class="feed-wall"><button class="live-frame" data-camera="site"><img data-live-thumb="site" src="${camSrc('site')}" alt="VANTA-3 optical still"><div class="overlay"><b>OUTPOST VANTA-3</b><span class="live-ts">${time()}</span></div></button><button class="live-frame" data-camera="thermal"><img data-live-thumb="thermal" src="${camSrc('thermal')}" alt="Iron Veil thermal still"><div class="overlay"><b>IRON VEIL / IR</b><span class="live-ts">${time()}</span></div></button><button class="live-frame" data-camera="ocean"><img data-live-thumb="ocean" src="${camSrc('ocean')}" alt="Nightglass ROV still"><div class="overlay"><b>NIGHTGLASS / ROV</b><span class="live-ts">${time()}</span></div></button><button class="live-frame" data-camera="uap"><img data-live-thumb="uap" src="${camSrc('uap')}" alt="Track 07 infrared still"><div class="overlay"><b>TRACK 07 / IR</b><span class="live-ts">${time()}</span></div></button><button class="live-frame" data-camera="polar"><img data-live-thumb="polar" src="${camSrc('polar')}" alt="Northern relay exterior loop"><div class="overlay"><b>NORTH RELAY</b><span class="live-ts">${time()}</span></div></button><button class="live-frame" data-camera="server"><img data-live-thumb="server" src="${camSrc('server')}" alt="K-17 interior loop"><div class="overlay"><b>K-17 / HALL C</b><span class="live-ts">${time()}</span></div></button></div>${spec(
    [
      ['Channels', '06 / CONTINUOUS'],
      ['Main monitor', 'Manual select'],
      ['Archive mode', 'Stills / last good frame'],
      ['Integrity', 'LOCAL MEDIA / VERIFIED']
    ]
  )}<div class="related-records"><button data-file="IMG-003"><span class="related-id">IMG-003</span><span>VANTA-3 perimeter survey</span><small>Optical</small></button><button data-file="IMG-004"><span class="related-id">IMG-004</span><span>IRON VEIL thermal survey</span><small>Infrared</small></button><button data-file="AN-014"><span class="related-id">AN-014</span><span>NIGHTGLASS acoustic event</span><small>ROV</small></button><button data-file="UA-007"><span class="related-id">UA-007</span><span>UAPTF-07 track review</span><small>IR</small></button><button data-file="SG-204"><span class="related-id">SG-204</span><span>Polar relay intercept</span><small>Relay</small></button><button data-file="SYS-017"><span class="related-id">SYS-017</span><span>K-17 compute hall</span><small>Interior</small></button></div></div>`;
}

function satelliteApp() {
  return `<div class="pad">${header('ORBITAL OPERATIONS / TASKING QUEUE', 'Satellite Tasking')}<p class="live-panel-note">Overhead satellite pass of the VANTA-3 runway and west apron.</p><div class="sensor livefeed sat-scan"><img src="${pic('vanta3-sat')}" alt="satellite image of a remote desert facility"><i class="sweep" aria-hidden="true"></i><div class="overlay"><span class="recpulse">ORBITAL GRID / TRACKED</span><span>${time()}</span></div><div class="cross"></div><div class="feed-label">SECTOR 07 / HIGH ALTITUDE PASS</div></div>${spec(
    [
      ['Asset', 'AEGIS-SAT 03'],
      ['Current task', 'High-altitude imaging pass'],
      [
        'Next window',
        '2031-01-28 ' + zAhead(passState(simPasses[0]).on ? 0 : passState(simPasses[0]).next).slice(0, 5) + 'Z'
      ],
      ['Authorization', 'LOCAL ROUTING ONLY']
    ]
  )}<h3>Ground track</h3><svg class="orbit" viewBox="0 0 400 120" role="img" aria-label="AEGIS-SAT 03 ground track"><path id="orbitPath" d="M0,90 C60,90 80,20 140,20 S220,100 280,100 S360,30 400,30"/><circle class="site" cx="212" cy="62" r="4"/><text x="220" y="58">VANTA-3</text><circle class="sat" r="5"${document.body.classList.contains('calm') ? ' cx="212" cy="62"' : ''}>${document.body.classList.contains('calm') ? '' : '<animateMotion dur="24s" repeatCount="indefinite"><mpath href="#orbitPath"/></animateMotion>'}</circle></svg>${simPassBlock()}<button class="action" data-open="feed">Open monitor</button></div>`;
}

function commsApp() {
  return `<div class="pad">${header('SECURE COMMS / INBOX', 'Incoming transmissions')}${inbox()
    .map(
      m =>
        `<button class="msg${m.story ? ' story' : ''}" data-message="${esc(m.key)}"><small>[${esc(m.desk)}] / ${esc(m.time)} ${isRead(m.key) ? ' / READ' : '<b class="unread">NEW</b>'}</small><strong>${esc(m.subject)}</strong><span class="muted">${m.desk === 'op-47-8' || m.desk === '03' ? 'Sender not in directory' : 'Encrypted internal message'}</span></button>`
    )
    .join('')}</div>`;
}

function taskmanApp() {
  return `<div class="pad">${header('SYSTEM / PROCESS CONTROL', 'Task Manager')}<p class="muted">Active session processes and live workstation load.</p>${meters()}<div class="taskman-actions"><button class="action" data-action="refresh-desktop">Refresh processes</button><button class="action" data-action="pulse-alert">Run alert test</button></div><div class="taskman-grid tm4"><div class="head">Process</div><div class="head">Status</div><div class="head">CPU</div><div class="head">Memory</div>${[
    ['aegis-shell', 'ACTIVE', 412, 2.1],
    ['archive-indexer', 'IDLE', 188, 0.2],
    ['feed-wall', 'ACTIVE', 276, 3.4],
    ['aegis-9', 'IDLE', 640, 0.4],
    ['signal-parser', 'ACTIVE', 222, 4.8],
    ['window-manager', 'ACTIVE', 95, 1.2],
    ['watchfloor-feed', 'ACTIVE', 148, 2.6]
  ]
    .map(
      r =>
        `<div>${r[0]}</div><div class="${r[1] === 'ACTIVE' ? 'green' : 'muted'}">${r[1]}</div><div>${jit(r[3], r[3] / 2, 1, '%')}</div><div>${jit(r[2], r[2] / 40, 0, ' MB')}</div>`
    )
    .join('')}</div></div>`;
}

function recycleApp() {
  return `<div class="pad">${header('SYSTEM / RECOVERY', 'Recycle Bin (Sanitized)')}<p>No ordinary recoverable files.</p><div style="padding:10px;border:1px solid #403e3b;background:#1b1a19"><b>System audit residue</b><p class="muted">One orphaned index pointer survived the last sanitation cycle.</p><button class="action" data-action="residue">Inspect metadata</button><div id="residue" class="hidden" style="font:12px Consolas;line-height:1.7;margin-top:10px">index: 0x00<br>offset: 660s<br>hint: inspect the terminal root index.</div></div></div>`;
}

function imageryApp() {
  return `<div class="pad">${header('RECONNAISSANCE / VISUAL INTELLIGENCE', 'Reconnaissance Imagery')}<p class="muted">Stills grouped by how they were collected. Tap one to see it full size.</p><div class="gallery-grid"><button class="gallery-card" data-photo="vanta3-sat"><img src="${pic('vanta3-sat')}" alt="VANTA-3 airfield from orbit"><span>OUTPOST VANTA-3 / OPTICAL</span><small>Collection: orbital / perimeter</small></button><button class="gallery-card" data-photo="thermal"><img src="${A.thermal}" alt="Hangar thermal imagery"><span>IRON VEIL / THERMAL</span><small>Collection: infrared / Hangar 2</small></button><button class="gallery-card" data-photo="ocean"><img src="${A.ocean}" alt="Deep sea ROV imagery"><span>NIGHTGLASS / SEABED</span><small>Collection: ROV / hydrophone</small></button><button class="gallery-card" data-photo="server"><img src="${A.server}" alt="K-17 compute hall"><span>K-17 / COMPUTE HALL</span><small>Collection: facility / infrastructure</small></button><button class="gallery-card" data-photo="uap"><img src="${A.uap}" alt="Track 07 infrared"><span>TRACK 07 / INFRARED</span><small>Collection: UAPTF / long range IR</small></button><button class="gallery-card" data-photo="gateway"><img src="${A.gateway}" alt="Gateway optical contact"><span>GATEWAY / OPTICAL CONTACT</span><small>Collection: Test Sector 09</small></button><button class="gallery-card" data-photo="polar"><img src="${A.polar}" alt="Northern relay station"><span>NORTH RELAY / EXTERIOR</span><small>Collection: polar communications</small></button><button class="gallery-card" data-photo="signal"><img src="${A.signal}" alt="Signal spectrum capture"><span>SIGNAL INTELLIGENCE / SPECTRUM</span><small>Collection: carrier analysis</small></button></div><h3>Image-to-record index</h3><div class="related-records"><button data-file="IMG-003"><span class="related-id">IMG-003</span><span>VANTA-3 orbital survey</span><small>vanta3-sat</small></button><button data-file="IMG-004"><span class="related-id">IMG-004</span><span>IRON VEIL thermal survey</span><small>thermal</small></button><button data-file="AN-014"><span class="related-id">AN-014</span><span>NIGHTGLASS acoustic event</span><small>ocean</small></button><button data-file="SYS-017"><span class="related-id">SYS-017</span><span>K-17 compute hall</span><small>server</small></button><button data-file="UA-007"><span class="related-id">UA-007</span><span>Track 07 analysis</span><small>infrared</small></button><button data-file="BP-001"><span class="related-id">BP-001</span><span>Project GATEWAY</span><small>optical contact</small></button><button data-file="SG-204"><span class="related-id">SG-204</span><span>Polar relay intercept</span><small>polar</small></button><button data-file="SG-205"><span class="related-id">SG-205</span><span>Carrier spectral capture</span><small>signal</small></button></div><div class="statusbar realism">8 IMAGE COLLECTIONS · ${data.length} CASE RECORDS · LOCAL IMAGE VAULT</div></div>`;
}

function missionApp() {
  const r = progress.rank,
    nx = ranks[r + 1];
  return `<div class="pad mission">${header('OPERATIONS DIVISION / YOUR TASKING', 'Mission Control')}
 ${actHtml()}<div class="mission-stats"><div><small>SEALED RECORDS</small><b>${stage()} / ${sealed.length}</b></div><div><small>CASE RANK</small><b>${esc(ranks[r].name)}</b></div><div><small>DUTY GRADE</small><b>${esc(DUTY[dutyGrade()].name)}</b></div><div><small>SCORE</small><b>${score()}</b></div></div>
 ${nx ? `<p class="small"><b>Next: ${esc(nx.name)}.</b> ${esc(rankNeedTxt(r + 1))}</p>` : ''}<p class="muted small">${SCORE_RULE}</p>
 ${spyBox()}
 <div class="g-sec">${guideTasking()}</div>
 <details class="fold"${spyOut() ? ' open' : ''}><summary><h3>Who you are</h3></summary><p>${esc(WHO_YOU_ARE)}${spyOut() ? ' <b>' + esc(WHO_SECRET) + '</b>' : ''} <button class="rec-link" data-person="me">Your dossier ›</button></p></details>
 <details class="fold"><summary><h3>The job, in full</h3></summary><p>Four records in the archive have been sealed (<b>0x00</b> to <b>0x03</b>), and the clocks on the K-17 network run eleven minutes apart. The Independent Review has put you on it.</p>
 <p><b>Main goal:</b> read records until you find the passphrase for the next sealed record, then restore it in the Secure Terminal with <span class="mono">unlock &lt;id&gt; &lt;passphrase&gt;</span>. Each one moves the story on. Between records, Arendt sends you to a station (the <b>acts</b>, shown at the top): she keeps a Review hold on the next record until the act is done. The last act is the 15:00Z switch-off of room 4-11.</p>
 <p><b>Along the way:</b> reading records, the side investigations below and the Evidence Board raise your <b>case rank</b>, the main ladder: it issues new apps and opens the stations. Qualifying on a station raises your <b>duty grade</b>, and read-ins at the Security Office open compartments. Your duties (cables, paper, clocks) keep you out of trouble with Security.</p></details>
 <details class="fold"><summary><h3>Your desk</h3></summary><p class="muted small">Medals, coins and pins you have earned. Outlines are still to earn: tap one to see how. <button class="rec-link" data-career>Print your career record ›</button></p>${medalsHtml()}</details>
 <details class="fold"><summary><h3>Your ladders</h3></summary><p class="muted small">Where you stand, what comes next, and the apps each step issues. Greyed apps are not issued yet.</p>${laddersHtml()}</details></div>`;
}

function serverApp() {
  return `<div class="pad">${header('FACILITIES ENGINEERING / SITE K-17', 'Infrastructure Monitor')}<div class="server-hero"><img src="${A.server}" alt="high density server corridor"><span>CAM-17 / DATA HALL C / ARCHIVE STILL</span></div><div class="mission-stats"><div><small>GPU NODES</small><b>08 / 08</b></div><div><small>COOLANT LOOP</small><b class="green">NOMINAL</b></div><div><small>UPTIME</small><b>418D</b></div></div><h3>Data hall C, row C</h3><div class="racks">${[...Array(8)].map((_, i) => `<div class="rack"><small>C${i + 1}</small>${[...Array(6)].map((_, j) => `<i style="animation-delay:-${((i * 7 + j * 3) % 11) / 4}s"></i>`).join('')}</div>`).join('')}</div><svg class="coolant" viewBox="0 0 400 40" preserveAspectRatio="none" aria-hidden="true"><path class="cold" d="M10,12 H390"/><path class="hot" d="M390,28 H10"/></svg><div class="mission-stats"><div><small>SUPPLY</small>${jit(18.2, 0.1, 1, '°C')}</div><div><small>RETURN</small>${jit(23.6, 0.3, 1, '°C')}</div><div><small>FLOW</small>${jit(412, 6, 0, ' L/min')}</div></div>${spec(
    [
      ['Compute allocation', '8× B200 accelerator nodes'],
      ['Memory fabric', '6.0 TB ECC / distributed'],
      ['Storage fabric', '4.8 PB NVMe / RAID'],
      ['Cooling supply', '18.2°C / direct liquid'],
      ['Return temperature', '23.6°C / stable'],
      ['Power redundancy', 'N+2 / dual feed'],
      ['Rack row C', '4.2°C delta / review']
    ]
  )}<div class="winbox"><div class="label">MAINTENANCE ACTION</div><p id="coolingStatus" class="muted">Cooling diagnostics last completed 14:02Z. No active faults.</p><button class="action" data-action="cooling-test">Run coolant diagnostic</button></div></div>`;
}

function signalsApp() {
  return `<div class="pad">${header('SIGNALS INTELLIGENCE / ACOUSTIC ARRAY', 'Signal Intercept')}<div class="signal-image"><img src="${A.signal}" alt="signal intelligence waterfall capture"><span>POLAR RELAY / CARRIER SPECTRUM / ARCHIVE</span></div><div class="signal-wave"><div class="wave-label">HYDROPHONE CHANNEL 03 / 4.218 KHZ</div><svg viewBox="0 0 640 100" preserveAspectRatio="none" aria-label="Animated signal waveform"><path d="M0 50 L16 50 L24 44 L32 57 L40 50 L54 50 L62 20 L70 82 L78 50 L100 50 L108 43 L116 58 L124 50 L145 50 L153 9 L161 91 L169 50 L193 50 L201 40 L209 61 L217 50 L238 50 L246 25 L254 74 L262 50 L286 50 L294 44 L302 56 L310 50 L332 50 L340 13 L348 88 L356 50 L380 50 L388 41 L396 60 L404 50 L426 50 L434 28 L442 73 L450 50 L472 50 L480 42 L488 58 L496 50 L518 50 L526 18 L534 84 L542 50 L565 50 L573 42 L581 58 L589 50 L610 50 L618 47 L626 53 L640 50" fill="none" stroke="#ff6b1b" stroke-width="2" vector-effect="non-scaling-stroke"/></svg><div class="signal-scan"></div></div>${spec(
    [
      ['Frequency', '4.218 kHz / locked'],
      ['Signal-to-noise', '18.7 dB / locked'],
      ['Acquisition gap', '660 seconds'],
      ['Classification', 'UNRESOLVED / UNVERIFIED']
    ]
  )}<div class="winbox"><div class="label">INTERCEPT ANALYSIS</div><p id="signalStatus" class="muted">No match yet. It could be the sea, or the hydrophone picking up its own equipment.</p><button class="action" data-action="signal-capture">Capture signal sample</button><button class="action" data-file="AN-019">Open NIGHTGLASS report</button></div><div class="winbox ch03"><div class="label">CHANNEL 03 / NG-CH03 / 4.218 KHZ / LEGACY SEABED FEED</div><p class="muted">Live buoy feed from the 1984 station hydrophone. Plays through your speakers; the lamp flashes with any structured content. On a phone it also vibrates.</p><span class="ch03-lamp" aria-hidden="true"></span>${isReadIn('NIGHTGLASS') ? '<button class="action" data-action="listen-ch03">▶ Listen to channel 03</button>' : `<button class="action" data-open="security">🔒 Channel 03 is NIGHTGLASS: ${suspended() ? 'pass your debrief, then get read in' : 'get read in'} at the Security Office</button>`}<button class="action" data-file="SG-223">Open SG-223</button></div>${morsePad()}</div>`;
}

const sealedList = () =>
  `<div class="related-records">${sealed.map(x => (isOpen(x.id) ? `<button data-file="${x.id}"><span class="related-id">${x.id}</span><span>${esc(x.title)}</span><small class="green">RESTORED</small></button>` : `<button data-open="terminal"><span class="related-id">${x.id}</span><span>${!x.after || isOpen(x.after) ? 'SEALED / passphrase required' : 'SEALED / opens after ' + x.after}</span><small class="red">LOCKED</small></button>`)).join('')}</div>`;
function internalApp() {
  return `<div class="pad">${header('DIRECTORATE / RESTRICTED', 'Internal — Eyes Only')}<p class="muted">Sealed records are restored in the Secure Terminal with <b>unlock &lt;id&gt; &lt;passphrase&gt;</b>. Each record is chained to the one before it.</p>${sealedList()}<button class="action" data-open="terminal">Open secure terminal</button></div>`;
}

function terminalApp() {
  return `<div class="terminal"><pre>AEGIS OS [Version 9.9.2031]\nK-17 BLACK NODE // LOCAL SANDBOX\nOperator A-7742-06 / access level 5\nSandbox: only AEGIS commands work.\n\nType help for available commands.\n</pre><form><span>operator@K17:~$</span><input aria-label="Terminal command" autocomplete="off" spellcheck="false"><button type="submit">↵</button></form></div>`;
}

function aiApp() {
  return `<div class="pad">${header('AEGIS-9 / LOCAL ANALYST MODEL', '◈ AEGIS-9')}<div class="ai-log" id="ailog">AEGIS-9: Good afternoon, operator. Select an analysis routine.\n\nLocal archive / analyst interface.</div><div class="ai-buttons"><button class="action" data-ai="signals">Analyze anomalies</button><button class="action" data-ai="rumors">Review rumor archive</button><button class="action" data-ai="hardware">Audit hardware</button><button class="action" data-ai="hidden">What next? (hint)</button></div><form id="aiform" style="display:flex;gap:6px"><input class="address" aria-label="Question for AEGIS-9" placeholder="Ask AEGIS-9…"><button class="action">Analyze</button></form><p class="fiction">Runs on this node only. Ask about a record, a programme, a person or a piece of kit, or tap What next? when you are stuck.</p></div>`;
}
