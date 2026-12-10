// Site Control's live plan (js/site.js): an architect's plan of K-17 with real walls, doors set in the walls that
// swing open on their arcs, badge readers that blink green or red, corridors, room numbers and furniture.
// Staff walk the corridors and badge in; a locked door refuses them and they turn back; leaving, the door opens
// to its exit button. From stage 2 someone with no badge walks Sublevel 4. Data: SITE_PLAN in js/data/site.js.

let siteReader = {}; // a door's reader blinking after a swipe: id -> { t, ok }
const P2 = ([x, y]) => ({ x, y });
const siteLvlRoom = n => (SITE_PLAN[4].rooms.some(r => r[0] === n) ? 4 : 1);
const siteRoom = n => SITE_PLAN[siteLvlRoom(n)].rooms.find(r => r[0] === n);
const siteMid = r => ({ x: r[2] + r[4] / 2, y: r[3] + r[5] / 2 });
const siteDoorDef = id => {
  for (const l of [1, 4]) {
    const d = SITE_PLAN[l].doors.find(x => x[0] === id);
    if (d) return [...d, l];
  }
};
const siteLvlOf = id => siteDoorDef(id)?.[6] || 1;
// the points just inside and just outside a door
function siteDoorPts(id) {
  const [, x, y, o, s] = siteDoorDef(id);
  return o === 'v'
    ? { in: { x: x + s * 4, y }, out: { x: x - s * 4, y } }
    : { in: { x, y: y + s * 4 }, out: { x, y: y - s * 4 } };
}
const siteSpotIn = r => ({ x: r[2] + 5 + Math.random() * (r[4] - 10), y: r[3] + 8 + Math.random() * (r[5] - 13) });
// walking out of a room to the corridor, and from the corridor into a room. how: 'rex' (the exit button, or
// no badge needed), 'swipe' (badge, may be refused) or 'ghost' (opens with nothing at all)
function siteOut(r, how = 'rex') {
  const d = siteDoorPts(r[8]),
    y = SITE_PLAN[siteLvlRoom(r[0])].walkY;
  return [...(r[9] || []).slice().reverse().map(P2), { ...d.in, [how]: r[8] }, d.out, { x: d.out.x, y }];
}
function siteInto(r, how = 'swipe') {
  const d = siteDoorPts(r[8]),
    y = SITE_PLAN[siteLvlRoom(r[0])].walkY;
  return [{ x: d.out.x, y }, { ...d.out, [how]: r[8], to: r[0] }, d.in, ...(r[9] || []).map(P2), siteSpotIn(r)];
}
const sitePath = (from, to) => [...siteOut(siteRoom(from)), ...siteInto(siteRoom(to))];

// ---------- people ----------
function sitePeopleInit() {
  sitePeople = SITE_STAFF.map(([id, rooms]) => ({
    id,
    rooms,
    room: rooms[0],
    ...siteSpotIn(siteRoom(rooms[0])),
    path: [],
    next: Date.now() + rnd(3, 20) * 1000
  }));
}
// move up to step units along the path, doing what each waypoint asks; a badge reader stops you for the tick
function siteStep(p, t, step) {
  if (p.hold > 0) return p.hold--;
  while (step > 0 && p.path.length) {
    const g = p.path[0],
      dx = g.x - p.x,
      dy = g.y - p.y,
      d = Math.hypot(dx, dy);
    if (d > step) {
      p.x += (dx / d) * step;
      p.y += (dy / d) * step;
      return;
    }
    Object.assign(p, { x: g.x, y: g.y });
    step -= d;
    p.path.shift();
    if (g.rex) siteOpenUntil[g.rex] = t + 2500;
    if (g.ghost) siteGhostDoor(g.ghost, t);
    if (g.wait) p.hold = g.wait;
    if (g.swipe) return siteSwipe(p, g, t);
  }
}
function siteSwipe(p, g, t) {
  // a Site Command lockdown shuts every door on the intruder (linked incident: js/incident.js)
  const locked = !!ST().locks[g.swipe] || (p.id === 'intr' && CM().lock);
  if (p.id === 'intr') return siteIntrSwipe(p, g, t, locked);
  siteSwipes.unshift({ at: zNow(), who: p.id, door: g.swipe, ok: !locked });
  siteSwipes.length = Math.min(siteSwipes.length, 12);
  siteReader[g.swipe] = { t: t + 1600, ok: !locked };
  if (locked) {
    // refused: back along the corridor and into the room they came from
    siteDenied[g.swipe] = t + 2500;
    p.path = siteInto(siteRoom(p.room), 'rex');
  } else {
    siteOpenUntil[g.swipe] = t + 2500;
    p.room = g.to;
  }
}
function sitePeopleTick(t) {
  for (const p of sitePeople) {
    if (!p.path.length && t > p.next) {
      p.path = sitePath(p.room, pick(p.rooms.filter(r => r !== p.room)));
      p.next = t + rnd(15, 40) * 1000;
    }
    siteStep(p, t, 6);
  }
}

// ---------- the intruder: in at the loading dock, a cloned badge that opens what is not locked ----------
function siteIntrSpawn(a) {
  const B = siteRoom('INTAKE BAY'),
    tgt = SITE_INTRUDER.targets.slice().sort(() => Math.random() - 0.5);
  siteIntr = {
    id: 'intr',
    al: a.id,
    x: 84,
    y: 98,
    room: 'INTAKE BAY',
    tgt,
    refused: [],
    path: [{ x: 84, y: 88 }, ...siteOut(B), ...siteInto(siteRoom(tgt[0]))]
  };
  if (siteIssued()) incChase(a);
}
function siteIntrSwipe(p, g, t, locked) {
  siteSwipes.unshift({ at: zNow(), who: 'intr', door: g.swipe, ok: !locked });
  siteSwipes.length = Math.min(siteSwipes.length, 12);
  siteReader[g.swipe] = { t: t + 1600, ok: !locked };
  logAccess('DOOR', `${g.swipe} ${locked ? 'REFUSED' : 'GRANTED'} · UNKNOWN BADGE`, {
    src: 'SITE CONTROL',
    flag: 'Cloned badge'
  });
  if (!locked) {
    siteOpenUntil[g.swipe] = t + 2500;
    return Object.assign(p, { room: g.to, inside: t });
  }
  siteDenied[g.swipe] = t + 2500;
  p.refused.push(g.swipe);
  p.tgt.shift();
  // the other target, or back out the way they came
  p.path = p.tgt.length
    ? siteInto(siteRoom(p.tgt[0]))
    : [...siteInto(siteRoom('INTAKE BAY'), 'rex'), { x: 84, y: 88 }, { x: 84, y: 98, gone: 1 }];
}
function siteIntrEnd(ok, note, what) {
  const a = siteAlarms.find(x => x.id === siteIntr.al);
  if (siteSelD === 'intr') siteSelD = null;
  siteIntr = null;
  if (!a || a.res) return;
  a.res = { act: 'report', ok };
  siteLog(`${a.id} ${a.title}: ${note}`, ok, 'Security', 'intruder');
  if (ok) {
    ST().ok++;
    siteFeat('dock');
    storyEvent('site:intruder');
  } else {
    ST().bad++;
    siteInfraction(what);
  }
  toast(ok ? 'SECURITY HAS THEM' : note.toUpperCase());
  save();
  checkRank();
  siteDraw(true);
}
function siteIntrTick(t) {
  const p = siteIntr;
  if (!p) return;
  const a = siteAlarms.find(x => x.id === p.al);
  if (a?.guards && t > a.guards)
    return siteIntrEnd(
      !p.inside,
      p.inside ? `Caught, but they reached ${p.room} first` : 'Caught in the corridor by Security',
      `An intruder reached ${p.room} on your shift`
    );
  if (p.inside && t - p.inside > SITE_INTRUDER.inside)
    return siteIntrEnd(
      false,
      `They reached ${p.room}. Something left with them`,
      `An intruder reached ${p.room} on your shift`
    );
  if (!p.path.length)
    return p.inside
      ? null
      : siteIntrEnd(
          false,
          'Gone back out of the loading dock before anyone came',
          'An intruder got away on your shift'
        );
  siteStep(p, t, 5);
}
// ---------- Sublevel 4: someone with no badge ----------
function siteGhostSpawn(t = Date.now()) {
  const S = siteRoom('STAIRWELL'),
    R = siteRoom('ROOM 4-11');
  siteGhost = {
    id: 'ghost',
    ...siteSpotIn(S),
    path: [
      ...siteOut(S, 'ghost'),
      ...siteInto(R, 'ghost'),
      { ...siteSpotIn(R), wait: 8 },
      ...siteOut(R, 'ghost'),
      ...siteInto(S, 'ghost')
    ],
    trail: [],
    opened: []
  };
  siteGhostNext = t + rnd(...SITE_GHOST_EVERY) * 1000;
  logAccess('SITE', 'SUBLEVEL 4 MOTION', { src: 'K17-SL4-11', flag: 'No badge read' });
  if (siteIssued()) pushAlert('SITE CONTROL', 'Movement on Sublevel 4. No badge was read.');
}
// no swipe, and the lock does not ask
function siteGhostDoor(id, t) {
  siteOpenUntil[id] = t + 3000;
  siteGhost.opened.push(`${zNow().slice(0, 8)} ${id}${ST().locks[id] ? ' (locked)' : ''}`);
  siteSwipes.unshift({ at: zNow(), who: 'none', door: id, ok: true, ghost: true });
  siteSwipes.length = Math.min(siteSwipes.length, 12);
  siteReader[id] = { t: t + 1600, ok: true };
  logAccess('DOOR', `${id} OPENED · NO CREDENTIAL`, { src: 'K17-SL4-11', flag: 'No badge' });
}
function siteGhostTick(t) {
  const g = siteGhost;
  if (!g) {
    if (stage() >= 2 && sl4Known() && siteIssued() && t > siteGhostNext) {
      if (siteGhostNext) siteGhostSpawn(t);
      else siteGhostNext = t + rnd(...SITE_GHOST_EVERY) * 1000;
    }
    return;
  }
  g.trail.unshift([g.x, g.y]);
  g.trail.length = Math.min(g.trail.length, 10);
  if (!g.path.length && !g.hold) {
    if (siteSelD === 'ghost') siteSelD = null;
    siteGhost = null;
    return;
  }
  siteStep(g, t, 4);
}
function siteGhostReport() {
  if (ST().ghostRep) return toast('ALREADY REPORTED. SECURITY HAS IT.');
  ST().ghostRep = true;
  ST().ok++;
  siteLog('Sublevel 4: movement with no badge reported', true, siteGhost?.opened.join(', ') || '');
  logAccess('SITE', 'SL4 MOVEMENT REPORTED', { src: 'SITE CONTROL', flag: 'No badge' });
  storyEvent('site:nobadge');
  toast('REPORTED TO SECURITY');
  save();
  checkRank();
}

// ---------- drawing ----------
const f1 = n => +n.toFixed(2);
// furniture, drawn as an architect would: thin lines, no fill
function siteFurn(k, x, y, w, h) {
  const R = (a, b, c, d, cls = '') =>
      `<rect class="fn${cls}" x="${f1(a)}" y="${f1(b)}" width="${f1(c)}" height="${f1(d)}"/>`,
    C = (a, b, r = 0.9) => `<circle class="fn" cx="${f1(a)}" cy="${f1(b)}" r="${r}"/>`,
    T = (a, b, s, cls = '') => `<text class="ft${cls}" x="${f1(a)}" y="${f1(b)}">${s}</text>`;
  let s = '';
  if (k === 'desks') {
    s += R(x + 4, y + 9, w - 8, 1.2, ' rwall') + T(x + w / 2, y + 12.4, 'VIDEO WALL', ' mid');
    for (const r of [16, 24, 32]) {
      s += R(x + 5, y + r, w - 10, 2.4);
      for (let i = 0; i < 6; i++) s += C(x + 7.5 + i * ((w - 15) / 5), y + r + 4.2);
    }
  } else if (k === 'shelves') {
    for (let i = 0; i < 6; i++) s += R(x + 5 + i * 4.4, y + 10, 2.4, h - 18);
    s += T(x + w / 2, y + 8.6, 'MOBILE SHELVING', ' mid') + `<path class="fn" d="M${x + 4} ${y + h - 6.5} h${w - 8}"/>`;
  } else if (k === 'racks') {
    for (const [i, r] of [10, 18, 26].entries()) {
      s += R(x + 4, y + r, w - 16, 3.2);
      for (let c = 1; c < (w - 16) / 2.6; c++) s += `<path class="fn" d="M${f1(x + 4 + c * 2.6)} ${y + r} v3.2"/>`;
      if (i < 2) s += T(x + (w - 12) / 2, y + r + 6.2, i ? 'HOT AISLE' : 'COLD AISLE', ' mid');
    }
    s +=
      R(x + w - 9, y + 9, 5, 7) +
      T(x + w - 6.5, y + 13.4, 'CRAC', ' mid') +
      R(x + w - 9, y + 21, 5, 7) +
      T(x + w - 6.5, y + 25.4, 'CRAC', ' mid');
  } else if (k === 'office') {
    s += R(x + 3, y + 9, w - 6, 1.2, ' rwall') + T(x + w / 2, y + 12.4, 'MONITOR WALL', ' mid');
    s += R(x + 5, y + 16, w - 10, 3) + C(x + 9, y + 21.5) + C(x + w / 2, y + 21.5) + C(x + w - 9, y + 21.5);
    s +=
      R(x + 5, y + h - 10, 9, 5) +
      C(x + 9.5, y + h - 3.5) +
      `<path class="fn" d="M${x + w - 10} ${y + h - 4} v-6 h6"/>`;
  } else if (k === 'annex') {
    s +=
      R(x + 14, y + 9, w - 28, 6) +
      [0, 1, 2, 3, 4].map(i => C(x + 17 + i * ((w - 34) / 4), y + 7) + C(x + 17 + i * ((w - 34) / 4), y + 17)).join('');
  } else if (k === 'lobby') {
    s +=
      `<path class="fn" d="M${x + 7} ${y + 20} q${w / 2 - 7} 8 ${w - 14} 0"/>` +
      C(x + w / 2, y + 26) +
      T(x + w / 2, y + 17, 'RECEPTION', ' mid');
    s += R(x + 3, y + h - 13, 2, 9) + R(x + w - 5, y + h - 13, 2, 9);
    s += R(x + w / 2 - 4.5, y + 3, 1, 3) + R(x + w / 2 + 3.5, y + 3, 1, 3) + T(x + w / 2, y + 8.6, 'TURNSTILE', ' mid');
  } else if (k === 'crates') {
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 2; j++)
        s +=
          R(x + 6 + i * 7, y + 12 + j * 8, 5.5, 5.5) +
          `<path class="fn" d="M${x + 6 + i * 7} ${y + 12 + j * 8} l5.5 5.5"/>`;
    s += T(x + 14, y + 31, 'PALLETS', ' mid') + R(x + 14, y + h - 3, 16, 3, ' dash');
  } else if (k === 'plant') {
    s +=
      R(x + 2.5, y + 8, w - 5, 7) +
      T(x + w / 2, y + 12.6, 'UPS-1', ' mid') +
      R(x + 2.5, y + 18, w - 5, 7) +
      T(x + w / 2, y + 22.6, 'UPS-2', ' mid');
    for (let i = 0; i < 4; i++) s += `<path class="fn" d="M${x + 3} ${y + 29 + i * 2} h${w - 6}"/>`;
    s += T(x + w / 2, y + 39, 'BATT', ' mid');
  } else if (k === 'stairs') {
    for (let i = 0; i < 14; i++) s += `<path class="fn" d="M${x + 6} ${y + 8 + i * 2.6} h${w - 12}"/>`;
    s +=
      `<path class="fn arrow" d="M${x + w / 2} ${y + h - 6} V${y + 8} m-2 3 l2 -3 l2 3"/>` +
      T(x + w / 2 + 1.5, y + h - 3, 'UP', '');
  } else if (k === 'rack1') {
    s += R(x + w / 2 - 4, y + h / 2 - 7, 8, 14, ' hot') + T(x + w / 2, y + h / 2 + 10.5, 'LC-11', ' mid red');
    s +=
      `<path class="fn dash" d="M${x + w / 2} ${y + h / 2 - 7} V${y + 4} H${x + 2}"/>` +
      R(x + 6, y + h - 12, 8, 3) +
      C(x + 10, y + h - 6.5);
  }
  return s;
}
// a door set in its wall: the gap, the leaf on its hinge, the swing arc, the badge reader with its light,
// and the bolt when locked. Doors with no id are drawn but not on the desk.
function siteDoorSvg([id, x, y, o, s], hot) {
  const st = id ? siteDoorState(id) : 'closed',
    cls = `dr ${st}${siteSelD === id && id ? ' sel' : ''}${hot ? ' alarm' : ''}${SITE_EXITS.includes(id) ? ' exit' : ''}${id ? '' : ' fixed'}`,
    rd = siteReader[id],
    led = rd && rd.t > Date.now() ? (rd.ok ? ' ok' : ' den') : '';
  if (o === 'hatch')
    return `<g class="${cls} hatch" data-sdoor="${id}"><rect class="hit" x="${x - 4}" y="${y - 4}" width="8" height="8"/><rect class="hl" x="${x - 2.5}" y="${y - 2.5}" width="5" height="5"/><path class="hx" d="M${x - 2.5} ${y - 2.5}l5 5M${x + 2.5} ${y - 2.5}l-5 5"/><text class="dl" x="${x - 3}" y="${y - 3.6}">${id} ▼SL4</text></g>`;
  const w = 5,
    h = o === 'h',
    hx = h ? x - w / 2 : x,
    hy = h ? y : y - w / 2,
    ex = h ? hx + w : hx,
    ey = h ? hy : hy + w,
    rot = h ? 90 * s : -90 * s,
    ax = h ? hx : hx + s * w,
    ay = h ? hy + s * w : hy,
    sweep = h ? (s > 0 ? 1 : 0) : s > 0 ? 0 : 1,
    gap = h
      ? `<rect class="gap" x="${x - w / 2}" y="${y - 0.9}" width="${w}" height="1.8"/>`
      : `<rect class="gap" x="${x - 0.9}" y="${y - w / 2}" width="1.8" height="${w}"/>`,
    rdx = h ? x + w / 2 + 0.7 : x - s * 1.6 - 0.6,
    rdy = h ? y - s * 1.6 - 0.5 : y + w / 2 + 0.7,
    lx = h ? x - w / 2 - 0.4 : x - s * 3.4 - (s > 0 ? 4 : 0),
    ly = h ? y - s * 3.2 + (s > 0 ? 0 : 1.2) : y - w / 2 - 1;
  return `<g class="${cls}"${id ? ` data-sdoor="${id}"` : ''}>${gap}<path class="arc" d="M${ex} ${ey} A${w} ${w} 0 0 ${sweep} ${ax} ${ay}"/><g class="leaf" style="--r:${rot}deg;transform-origin:${hx}px ${hy}px"><line x1="${hx}" y1="${hy}" x2="${ex}" y2="${ey}"/><rect class="bolt" x="${ex - 0.6}" y="${ey - 0.6}" width="1.2" height="1.2"/></g>${
    id
      ? `<rect class="rdr" x="${f1(rdx)}" y="${f1(rdy)}" width="1.2" height="1"/><circle class="led${led}" data-led="${id}" cx="${f1(rdx + 0.6)}" cy="${f1(rdy + 0.5)}" r=".35"/><text class="dl" x="${f1(lx)}" y="${f1(ly)}">${id}</text><rect class="hit" x="${h ? x - 4 : x - 3}" y="${h ? y - 3 : y - 4}" width="${h ? 8 : 6}" height="${h ? 6 : 8}"/>`
      : ''
  }</g>`;
}
// each camera sits in the far corner of the room its door opens into and looks at the door
function siteCamSvg([id, , door]) {
  const d = siteDoorDef(door);
  if (!d) return '';
  const P = SITE_PLAN[d[6]],
    sp = P.rooms.find(r => r[0] === d[5]) || P.corr.find(r => r[0] === d[5]),
    [x, y, w, h] = sp.length > 6 ? sp.slice(2, 6) : sp.slice(1, 5),
    corners = [
      [x + 1.6, y + 1.6],
      [x + w - 1.6, y + 1.6],
      [x + 1.6, y + h - 1.6],
      [x + w - 1.6, y + h - 1.6]
    ],
    [cx, cy] = corners.sort((a, b) => Math.hypot(b[0] - d[1], b[1] - d[2]) - Math.hypot(a[0] - d[1], a[1] - d[2]))[0],
    a = Math.atan2(d[2] - cy, d[1] - cx),
    L = Math.min(Math.hypot(d[1] - cx, d[2] - cy) + 3, 30),
    p = k => `${f1(cx + Math.cos(a + k) * L)} ${f1(cy + Math.sin(a + k) * L)}`,
    bad = siteCamBad(id);
  // the cone stops at the walls of the space it watches
  return `<clipPath id="cc-${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath><path class="cone${bad ? ' bad' : ''}" clip-path="url(#cc-${id})" d="M${f1(cx)} ${f1(cy)} L${p(-0.42)} A${f1(L)} ${f1(L)} 0 0 1 ${p(0.42)} Z"/><g class="cam${siteSelD === id ? ' sel' : ''}${bad ? ' bad' : ''}" data-scam="${id}"><circle class="hit" cx="${f1(cx)}" cy="${f1(cy)}" r="3"/><circle cx="${f1(cx)}" cy="${f1(cy)}" r="1.1"/><path d="M${f1(cx)} ${f1(cy)} l${f1(Math.cos(a) * 2)} ${f1(Math.sin(a) * 2)}"/></g>`;
}
const sitePersonSvg = p => {
  const odd = p.id === 'ghost' || p.id === 'intr';
  return `<g class="sp-p${odd ? ` ${p.id === 'intr' ? 'ghost intr' : 'ghost'}${siteSelD === p.id ? ' sel' : ''}` : ''}" data-sp="${p.id}"${p.id === 'ghost' ? ' data-sghost' : p.id === 'intr' ? ' data-sintr' : ''} style="transform:translate(${f1(p.x)}px,${f1(p.y)}px)">${odd ? '<circle class="halo" r="3.4"/><circle class="hit" r="4"/>' : ''}<circle r="${odd ? 1.6 : 1.3}"/><title>${p.id === 'ghost' ? 'No badge' : p.id === 'intr' ? 'Unknown badge' : esc(holder(p.id))}</title></g>`;
};
const siteGhostTrail = () =>
  siteGhost
    ? siteGhost.trail
        .map(([x, y], i) => `<circle cx="${f1(x)}" cy="${f1(y)}" r=".7" opacity="${(0.5 - i * 0.045).toFixed(2)}"/>`)
        .join('')
    : '';
// a room's temperature (if it has an air zone) and how many people are in it
function siteRoomInfo(n) {
  const zone = siteRoom(n)?.[7],
    z = zone && SITE_AIR.find(a => a[0] === zone),
    c = z ? Math.round((z[1] + (z[2] - siteAirOf(z)) / 8) * 10) / 10 + ' °C' : '',
    k = sitePeople.filter(p => p.room === n && !p.path.length).length + (siteGhost && n === 'ROOM 4-11' ? 1 : 0);
  return [c, k ? k + (k === 1 ? ' person' : ' people') : ''].filter(Boolean).join(' · ');
}
function sitePlanSvg(lvl) {
  const P = SITE_PLAN[lvl],
    hot = siteOpen()
      .map(a => siteSpot(a))
      .filter(Boolean),
    [ox, oy, ow, oh] = P.outline;
  const corr = P.corr
    .map(
      ([n, x, y, w, h]) =>
        `<rect class="corr" x="${x}" y="${y}" width="${w}" height="${h}"/>${n ? `<text class="cl" x="${x + w - 2}" y="${y + h / 2 + 0.8}">${n}</text>` : ''}`
    )
    .join('');
  const walk = `<path class="walk" d="M${ox + 2} ${P.walkY} H${ox + ow - 2}"/>`;
  const rooms = P.rooms
    .map(([n, num, x, y, w, h, k]) => {
      const alarm = hot.some(s => s.room === n);
      return `<g class="rm${alarm ? ' alarm' : ''}${n === 'ROOM 4-11' ? ' sl4' : ''}">${alarm ? `<rect class="alarm-fill" x="${x}" y="${y}" width="${w}" height="${h}"/>` : ''}${siteFurn(k, x, y, w, h)}<rect class="rwall" x="${x}" y="${y}" width="${w}" height="${h}"/><text class="rn" x="${x + 2}" y="${y + 3.8}">${n}</text><text class="rnum" x="${x + 2}" y="${y + 6.6}">${num}</text><text class="ri" x="${x + w - 2}" y="${y + h - 2}" data-rm="${n}">${siteRoomInfo(n)}</text></g>`;
    })
    .join('');
  const opens = P.opens
    .map(([a, b, c, d]) => `<line class="opening" x1="${a}" y1="${b}" x2="${c}" y2="${d}"/>`)
    .join('');
  const drs = P.doors
    .map(d =>
      siteDoorSvg(
        d,
        hot.some(s => s.door === d[0])
      )
    )
    .join('');
  const cams = SITE_CAMS.filter(([, , d]) => siteLvlOf(d) === lvl)
    .map(siteCamSvg)
    .join('');
  const ppl =
    lvl === 1
      ? [...(CM().evac ? [] : sitePeople), ...(siteIntr ? [siteIntr] : [])].map(sitePersonSvg).join('')
      : siteGhost
        ? sitePersonSvg(siteGhost)
        : '';
  const labels = P.labels.map(([x, y, t]) => `<text class="ol" x="${x}" y="${y}">${t}</text>`).join('');
  return `<div class="zp-wrap"><svg class="sp-bp lvl-${lvl}" ${zpAttrs('plan' + lvl, 0, 0, 160, 102)} aria-label="Plan of ${lvl === 4 ? 'Sublevel 4' : 'the ground floor'}">
 <defs><pattern id="bp-grid" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M5 0H0V5" class="grid"/></pattern>
 <radialGradient id="bp-cone"><stop offset="0" stop-color="#8cc8ff" stop-opacity=".35"/><stop offset="1" stop-color="#8cc8ff" stop-opacity="0"/></radialGradient></defs>
 <rect x="-50" y="-50" width="260" height="200" fill="url(#bp-grid)"/>
 ${lvl === 4 ? `<rect class="void" x="${ox - 4}" y="${oy - 4}" width="${ow + 8}" height="${oh + 8}"/><text class="ol red" x="${ox + ow}" y="${oy - 5.5}">NOT ON THE CURRENT DRAWINGS</text>` : ''}
 ${corr}${walk}${rooms}<rect class="outline" x="${ox}" y="${oy}" width="${ow}" height="${oh}"/>${opens}${drs}${cams}
 <g class="sp-trail">${siteGhostTrail()}</g>${ppl}${labels}
 <g class="bp-n" transform="translate(${ox + ow - 32} ${oy + oh + 4.6}) scale(.7)"><path d="M0 2 L1.4 -2.5 L2.8 2 L1.4 1 Z"/><text x="0.6" y="-3.4">N</text></g>
 <g class="bp-scale" transform="translate(${ox + ow - 24} ${oy + oh + 3.4})"><path d="M0 0 v-1 M0 0 h20 M10 0 v-.6 M20 0 v-1"/><text x="21" y=".6">10 m</text></g>
 </svg>${zpCtl('plan' + lvl)}</div>`;
}
function sitePlan() {
  const lvl = siteLvl === 4 && sl4Known() ? 4 : 1,
    hot = siteOpen()
      .map(a => siteSpot(a))
      .filter(Boolean),
    other = lvl === 1 ? 4 : 1,
    otherAlarm = hot.some(s => (s.door ? siteLvlOf(s.door) : 1) === other) || (other === 4 && !!siteGhost);
  return `<div class="sp-levels toolbar"><button data-slvl="1" class="${lvl === 1 ? 'on' : ''}${otherAlarm && other === 1 ? ' alarm' : ''}">Ground floor</button>${sl4Known() ? `<button data-slvl="4" class="${lvl === 4 ? 'on' : ''}${otherAlarm && other === 4 ? ' alarm' : ''}">Sublevel 4</button>` : ''}<span class="sp-legend"><i class="lg open"></i>open <i class="lg closed"></i>closed <i class="lg locked"></i>locked <i class="lg held"></i>held <b class="lg cam">◉</b>camera <i class="lg dot"></i>staff${lvl === 4 ? ' <i class="lg ghost"></i>no badge' : ''}</span></div>
 ${sitePlanSvg(lvl)}`;
}
// move people, doors and lights in place between full redraws, so the transitions run
function sitePlanLive(w) {
  for (const p of [...sitePeople, ...(siteGhost ? [siteGhost] : []), ...(siteIntr ? [siteIntr] : [])]) {
    const el = w.querySelector(`[data-sp="${p.id}"]`);
    if (el) el.style.transform = `translate(${f1(p.x)}px,${f1(p.y)}px)`;
  }
  for (const el of w.querySelectorAll('[data-sdoor]'))
    el.setAttribute(
      'class',
      el.getAttribute('class').replace(/\b(open|closed|locked|held|denied)\b/, siteDoorState(el.dataset.sdoor))
    );
  const now = Date.now();
  for (const el of w.querySelectorAll('[data-led]')) {
    const r = siteReader[el.dataset.led];
    el.setAttribute('class', 'led' + (r && r.t > now ? (r.ok ? ' ok' : ' den') : ''));
  }
  for (const el of w.querySelectorAll('[data-rm]')) el.textContent = siteRoomInfo(el.dataset.rm);
  const tr = w.querySelector('.sp-trail');
  if (tr) tr.innerHTML = siteGhostTrail();
}
