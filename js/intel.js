// Badge & Door Log, LANTERN tape deck, polygraph and case closure. Data: js/data/intel.js.
// Loaded after js/ops.js. Functions from app.js (esc, header, spec, toast, findFile…) are only used when called.

Object.assign(
  progress,
  { doorFlags: [], tapes: [], poly: null, closure: null, closeDraft: { a: {}, rec: '' } },
  { ...progress }
);

// ================= Badge & Door Log =================
let doorLvl = 1,
  doorSel = '',
  doorRow = '',
  doorView = 'all';
const offPattern = r => !doorById(r.door).who.includes(r.who);
const doorById = id => doors.find(d => d.id === id);
const sl4Known = () => stage() >= 1 || progress.doorFlags.includes('a-voss');
function doorTime(at) {
  const now = Date.now();
  if (at[0] === '+') return now + +at.slice(1) * 1000;
  const [h, m, s] = at.split(':').map(Number),
    d = new Date();
  d.setUTCHours(h, m, s, 0);
  let t = d.getTime();
  if (t > now) t -= 86400000;
  return t;
}
const doorName = d => (d.lvl === 4 && !sl4Known() ? `Controller ${d.id} (not on drawings)` : d.name);
const holder = u =>
  u === 'me' ? 'A-7742-06 (you)' : u === 'op478' ? 'op-47-8' : u === 'hale' ? 'Cmdr. R. Hale' : person(u)?.name || u;
// one possible swipe per 4-minute slot over the last six hours, plus op-47-8 at room 4-11 every 660 s from stage 1
function doorRows() {
  const out = [],
    now = Date.now(),
    slot = 240000;
  for (const e of doorEvents)
    if (!e.stage || stage() >= e.stage) out.push({ ...e, t: doorTime(e.at), k: 'f' + e.at + e.who + e.door });
  for (let t = Math.floor(now / slot) * slot; t > now - 6 * 3600000; t -= slot) {
    const h = hash('door' + t);
    if (h % 4 === 0) continue;
    const pool = doors.filter(d => d.who.length),
      d = pool[(h >>> 3) % pool.length],
      u = d.who[(h >>> 7) % d.who.length],
      at = t + ((h >>> 11) % slot);
    if (at > now) continue;
    out.push({ t: at, who: u, door: d.id, res: (h >>> 5) % 29 === 0 ? 'DENIED' : 'GRANTED', k: 'g' + at });
  }
  if (stage() >= 1)
    for (let t = Math.floor(now / 660000) * 660000 + 660000, i = 0; i < 16; i++, t -= 660000)
      out.push({ t, who: 'op478', door: 'D-10', res: 'GRANTED', anom: 'a-478', ahead: true, k: 'o' + t });
  return out.sort((a, b) => b.t - a.t);
}
function flagDoor(k) {
  const r = doorRows().find(x => x.k === k);
  if (!r) return;
  if (!r.anom) {
    toast(
      r.res === 'DENIED'
        ? 'Denied swipes are normal: the reader did its job.'
        : `Consistent: ${holder(r.who)} holds access to ${doorName(doorById(r.door))}.`
    );
    return;
  }
  if (progress.doorFlags.includes(r.anom)) {
    toast('Already flagged.');
    return;
  }
  const a = doorAnoms[r.anom];
  progress.doorFlags.push(r.anom);
  save();
  logAccess('FLAG', r.door + ' / ' + a.name, { flag: 'Door anomaly flagged' });
  pushAlert('DOOR ANOMALY FLAGGED', a.name);
  if (r.anom === 'a-voss' && stage() < 1) {
    doorLvl = 4;
    toast('Sublevel 4 added to the plan.');
  }
  storyEvent('doors:' + progress.doorFlags.length);
  refreshApp('doors');
  refreshApp('closure');
}
// the plan is the same architect's drawing Site Control uses (SITE_PLAN, js/siteplan.js), without the live
// people and alarms: each door carries a marker with its swipe count; tap one to filter the log
function planHtml(rows) {
  const lvl = doorLvl === 4 && sl4Known() ? 4 : 1,
    P = SITE_PLAN[lvl],
    [ox, oy, ow, oh] = P.outline,
    cnt = {};
  rows.forEach(r => (cnt[r.door] = (cnt[r.door] || 0) + 1));
  const flagged = new Set(
    progress.doorFlags.flatMap(a =>
      doorEvents
        .filter(e => e.anom === a)
        .map(e => e.door)
        .concat(a === 'a-478' ? ['D-10'] : [])
    )
  );
  const corr = P.corr
      .map(([, x, y, w, h]) => `<rect class="corr" x="${x}" y="${y}" width="${w}" height="${h}"/>`)
      .join(''),
    rooms = P.rooms
      .map(
        ([n, num, x, y, w, h, k]) =>
          `<g class="rm${n === 'ROOM 4-11' ? ' sl4' : ''}">${siteFurn(k, x, y, w, h)}<rect class="wall" x="${x}" y="${y}" width="${w}" height="${h}"/><text class="rn" x="${x + 2}" y="${y + 3.8}">${n}</text><text class="rnum" x="${x + 2}" y="${y + 6.6}">${num}</text></g>`
      )
      .join(''),
    opens = P.opens.map(([a, b, c, d]) => `<line class="opening" x1="${a}" y1="${b}" x2="${c}" y2="${d}"/>`).join(''),
    marks = doors
      .filter(d => d.lvl === lvl)
      .map(d => {
        const [, x, y] = siteDoorDef(d.id),
          c = cnt[d.id] || 0;
        return `<g class="dl-mk${doorSel === d.id ? ' on' : ''}${flagged.has(d.id) ? ' flag' : ''}${d.lvl === 4 || d.id === 'D-08' ? ' sl4' : ''}" data-door="${d.id}"><title>${esc(d.id + ' ' + doorName(d))}</title><circle class="hit" cx="${x}" cy="${y}" r="5"/><circle class="ring" cx="${x}" cy="${y}" r="2.6"/><text class="n" x="${x}" y="${y + 0.9}">${c}</text><text class="id" x="${x}" y="${y - 3.6}">${d.id}</text></g>`;
      })
      .join('');
  return `<div class="zp-wrap dl-bpw"><svg class="sp-bp dl-bp lvl-${lvl}" ${zpAttrs('dl' + lvl, ox - 6, oy - 10, ow + 12, oh + 16)} aria-label="Door plan of ${lvl === 4 ? 'Sublevel 4' : 'the ground floor'}">
 <defs><pattern id="dl-grid" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M5 0H0V5" class="grid"/></pattern></defs>
 <rect x="-50" y="-50" width="260" height="200" fill="url(#dl-grid)"/>
 ${lvl === 4 ? `<rect class="void" x="${ox - 4}" y="${oy - 4}" width="${ow + 8}" height="${oh + 8}"/><text class="ol red" x="${ox + ow}" y="${oy - 5.5}">NOT ON THE CURRENT DRAWINGS · SEE AR-052</text>` : ''}
 ${corr}${rooms}<rect class="outline" x="${ox}" y="${oy}" width="${ow}" height="${oh}"/>${opens}${marks}
 </svg>${zpCtl('dl' + lvl)}</div>`;
}
function doorSide(rows) {
  const r = rows.find(x => x.k === doorRow);
  if (!r)
    return `<div class="dl-help"><b>How to read it</b><p>Every badge swipe at K-17 in the last day. Tap a door to filter, tap a swipe to inspect it. Some swipes should not be possible: flag them.</p><p class="muted small"><b>Off-pattern</b> shows swipes by someone whose normal day does not pass that door. Most have a dull explanation.</p><div class="dl-found">${
      Object.entries(doorAnoms)
        .map(([k, a]) =>
          progress.doorFlags.includes(k)
            ? `<div class="ok">✓ ${esc(a.name)} <button class="rec-link" data-file="${a.rec}">${a.rec}</button></div>`
            : ''
        )
        .join('') || '<p class="muted small">No anomalies flagged yet.</p>'
    }</div><small class="muted">${progress.doorFlags.length} of ${Object.keys(doorAnoms).length} anomalies flagged</small></div>`;
  const d = doorById(r.door),
    done = r.anom && progress.doorFlags.includes(r.anom);
  return `<div class="dl-detail"><div class="label">SWIPE</div><h3>${esc(holder(r.who))}</h3>${spec([
    ['Badge', badgeOf(r.who)],
    ['Door', r.door + ' · ' + doorName(d)],
    ['Time', zAt(r.t) + (r.t > Date.now() ? ' (ahead of the clock)' : '')],
    ['Result', r.res],
    ['Normal access', d.who.includes(r.who) ? 'Yes' : 'No']
  ])}
 ${done ? `<p class="dl-why">⚑ <b>${esc(doorAnoms[r.anom].name)}</b><br>${esc(doorAnoms[r.anom].why)}</p><button class="action" data-file="${doorAnoms[r.anom].rec}">Open ${doorAnoms[r.anom].rec}</button>` : `<button class="action" data-dflag="${esc(r.k)}">⚑ Flag as anomaly</button>`}
 ${r.who !== 'me' && r.who !== 'op478' && person(r.who) ? `<button class="action" data-person="${r.who}">Personnel file</button>` : ''}${evPinBtn('swipe', holder(r.who) + ' · ' + r.door + ' ' + doorName(d), zAt(r.t) + ' · ' + r.res, '2031-01-28 ' + zAt(r.t).slice(0, 5), r.anom || '')}<button class="rec-link" data-drow="">‹ Back</button></div>`;
}
function doorsApp() {
  const all = doorRows(),
    sl4 = sl4Known();
  let rows = doorSel ? all.filter(r => r.door === doorSel) : all;
  if (doorView === 'odd') rows = rows.filter(offPattern);
  else if (doorView === 'denied') rows = rows.filter(r => r.res === 'DENIED');
  const tabs = `<div class="toolbar dl-tabs"><button data-dlvl="1" class="${doorLvl !== 4 || !sl4 ? 'on' : ''}">Ground floor</button><button data-dlvl="4" class="${doorLvl === 4 && sl4 ? 'on' : ''}"${sl4 ? '' : ' disabled title="Not on the current K-17 drawings"'}>${sl4 ? 'Sublevel 4' : 'Sublevel 4 ?'}</button><span class="td-seg">${[
    ['all', 'All swipes'],
    ['odd', 'Off-pattern'],
    ['denied', 'Denied']
  ]
    .map(([k, n]) => `<button data-dview="${k}" class="${doorView === k ? 'on' : ''}">${n}</button>`)
    .join(
      ''
    )}</span>${doorSel ? `<button data-door="${doorSel}">✕ ${doorSel}</button>` : ''}<span class="muted">${rows.length} swipes · ${progress.doorFlags.length} flagged</span></div>`;
  return `<div class="pad dl-pad">${header('SECURITY / PHYSICAL ACCESS', 'Badge & Door Log')}${tabs}<div class="dl-grid"><div class="dl-left">${planHtml(all)}
 <div class="dl-log"><table class="table dl-table"><thead><tr><th>Time</th><th>Holder</th><th>Door</th><th>Result</th></tr></thead><tbody>${rows
   .slice(0, 90)
   .map(
     r =>
       `<tr data-drow="${esc(r.k)}" class="${doorRow === r.k ? 'selected' : ''}${r.res === 'DENIED' ? ' den' : ''}${r.anom && progress.doorFlags.includes(r.anom) ? ' flagged' : ''}${r.t > Date.now() ? ' ahead' : ''}"><td>${zAt(r.t).slice(0, 8)}</td><td>${r.who === 'op478' ? '<b class="red">op-47-8</b>' : esc(holder(r.who))}</td><td>${r.door} <small>${esc(doorName(doorById(r.door)))}</small></td><td>${r.res === 'DENIED' ? '<span class="red">DENIED</span>' : 'GRANTED'}</td></tr>`
   )
   .join('')}</tbody></table></div></div>
 <aside class="dl-side">${doorSide(all)}</aside></div></div>`;
}
document.addEventListener(
  'click',
  e => {
    const b = e.target.closest('[data-door],[data-dlvl],[data-drow],[data-dflag],[data-dview]');
    if (!b || !b.closest('[data-id="doors"]')) return;
    e.stopPropagation();
    if (b.dataset.dflag !== undefined) flagDoor(b.dataset.dflag);
    else if (b.dataset.dview) {
      doorView = b.dataset.dview;
      refreshApp('doors');
    } else if (b.dataset.dlvl) {
      doorLvl = +b.dataset.dlvl;
      refreshApp('doors');
    } else if (b.dataset.door) {
      doorSel = doorSel === b.dataset.door ? '' : b.dataset.door;
      doorRow = '';
      refreshApp('doors');
    } else {
      doorRow = b.dataset.drow === doorRow ? '' : b.dataset.drow;
      refreshApp('doors');
      if (doorRow) document.querySelector('[data-id="doors"] .dl-side')?.scrollIntoView({ block: 'nearest' });
    }
  },
  true
);

// ================= LANTERN tape deck =================
const TAPE_LEN = 660;
const tape = { reel: '03-112', pos: 0, dir: 1, filt: 'flat', play: false, speed: 10, heard: new Set() };
const reelOk = r =>
  !r.need || (r.need === 'LANTERN' ? stage() >= 2 || progress.readins.includes('LANTERN') : stage() >= r.need);
const reelNeed = r =>
  r.need === 'LANTERN'
    ? 'Needs a LANTERN read-in (Security Office)'
    : r.need === 1
      ? 'In North Annex custody until 0x00 is restored'
      : '';
const curReel = () => reels.find(r => r.id === tape.reel) || reels[0];
const segAt = (r, t) => r.segs.find(s => t >= s.t[0] && t <= s.t[1]);
const segOk = s => s.filt === tape.filt && (s.play === 'rev') === tape.dir < 0;
function waveHtml(r) {
  const N = 220;
  let d = '';
  for (let i = 0; i < N; i++) {
    const t = (i * TAPE_LEN) / N,
      h = hash(r.id + ':' + i),
      rnd = (h % 1000) / 1000,
      s = segAt(r, t);
    let a;
    if (tape.filt === 'band') a = s && s.filt === 'band' ? ((h >>> 4) % 3 ? 0.85 : 0.12) : 0.3 + rnd * 0.05;
    else if (tape.filt === 'notch') a = 0.08 + rnd * 0.1 + (s && s.filt === 'notch' ? 0.35 + rnd * 0.4 : 0);
    else a = 0.22 + rnd * 0.16 + (s && s.filt === 'flat' ? 0.25 + rnd * 0.35 : 0);
    a = Math.min(0.96, a);
    d += `M${i + 0.5} ${50 - a * 46}V${50 + a * 46}`;
  }
  return `<svg class="td-wave" viewBox="0 0 ${N} 100" preserveAspectRatio="none" aria-hidden="true"><path d="${d}"/></svg>`;
}
const mmssT = s => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(Math.floor(s % 60)).padStart(2, '0');
function tapeSub() {
  const r = curReel(),
    s = segAt(r, tape.pos);
  if (!tape.play) return s ? '(paused: press play to listen)' : '';
  if (!s) return '';
  return segOk(s) ? s.text : s.masked;
}
function tapesApp() {
  const r = curReel();
  const list = reels
    .map(x => {
      const ok = reelOk(x),
        n = x.segs.filter(s => progress.tapes.includes(s.id)).length;
      return `<button class="td-reel${x.id === r.id ? ' on' : ''}${ok ? '' : ' locked'}" data-reel="${x.id}"${ok ? '' : ` title="${esc(reelNeed(x))}"`}><i class="td-spool"></i><b>${x.id}</b><small>${ok ? esc(x.date) : '🔒 ' + esc(reelNeed(x))}</small><em>${ok ? `${n}/${x.segs.length} logged` : ''}</em></button>`;
    })
    .join('');
  const notes = reels
    .flatMap(x =>
      x.segs
        .filter(s => progress.tapes.includes(s.id))
        .map(
          s =>
            `<div class="td-note${s.hidden ? ' hid' : ''}"><small>${x.id} · ${mmssT(s.t[0])}</small>${esc(s.text)}</div>`
        )
    )
    .join('');
  return `<div class="pad td-pad">${header('ARCHIVE CUSTODY / NORTH ANNEX BOX 19', 'LANTERN Tape Deck')}
 <div class="td-grid"><div class="td-main"><div class="td-reels">${list}</div>
 <div class="td-deck${tape.play ? ' playing' : ''}"><div class="td-spools"><i class="td-spool big"></i><div class="td-lab"><b>REEL ${r.id}</b><small>${esc(r.label)}</small><small>${esc(r.date)} · 660 s · CH03</small></div><i class="td-spool big"></i></div>
 <div class="td-track">${waveHtml(r)}<i class="td-head" style="left:${(tape.pos / TAPE_LEN) * 100}%"></i></div>
 <input class="td-scrub" type="range" min="0" max="${TAPE_LEN}" step="1" value="${Math.round(tape.pos)}" aria-label="Tape position">
 <div class="td-ctl"><button data-tape="back" title="Back to the start">⏮</button><button data-tape="dir" class="${tape.dir < 0 ? 'on' : ''}" title="Play direction">${tape.dir < 0 ? '◀ Reverse' : '▶ Forward'}</button><button data-tape="play" class="td-play">${tape.play ? '❚❚ Pause' : '► Play'}</button>
  <span class="td-time"><b>${mmssT(tape.pos)}</b> / ${mmssT(TAPE_LEN)}</span>
  <span class="td-seg">${[1, 10, 30].map(v => `<button data-tspeed="${v}" class="${tape.speed === v ? 'on' : ''}">×${v}</button>`).join('')}</span></div>
 <div class="td-ctl"><span class="muted">Filter</span><span class="td-seg">${Object.entries(tapeFilters)
   .map(([k, n]) => `<button data-tfilt="${k}" class="${tape.filt === k ? 'on' : ''}">${n}</button>`)
   .join('')}</span></div>
 <div class="td-sub" aria-live="polite">${esc(tapeSub())}</div></div>
 <p class="muted small"><span class="desk-only">Keys: Space play/pause · ← → 10 s · R reverse. </span>The carrier sits at 4.218 kHz. <b>Notch</b> removes it so you hear what is underneath; <b>Band</b> keeps only the carrier, so Morse on it stands out. Hale did not always record forwards.</p></div>
 <aside class="td-side"><div class="label">TAPE NOTES</div>${notes || '<p class="muted small">Nothing logged yet. Play a reel: each passage you hear clearly is written here.</p>'}<button class="action" data-file="AR-065">Tape index (AR-065)</button></aside></div></div>`;
}
function tapeStep() {
  const w = windows.get('tapes');
  if (!tape.play) return;
  if (!w) {
    tape.play = false;
    return;
  }
  tape.pos = Math.max(0, Math.min(TAPE_LEN, tape.pos + tape.dir * tape.speed * 0.1));
  const r = curReel(),
    s = segAt(r, tape.pos);
  if (s && !tape.heard.has(s.id + tape.dir + tape.filt)) {
    tape.heard.add(s.id + tape.dir + tape.filt);
    if (segOk(s)) {
      if (audioOn) {
        if (s.morse) snd.morse(s.morse);
        else if (s.text[0] !== '(') snd.voice(s.text);
        else snd.play('tape');
      }
      if (!progress.tapes.includes(s.id)) {
        progress.tapes.push(s.id);
        save();
        toast('Logged to tape notes: ' + r.id + ' at ' + mmssT(s.t[0]));
        if (s.hidden) {
          pushAlert('LANTERN / REEL ' + r.id, 'A message under the carrier, recorded backwards.');
          storyEvent('tape:hidden');
        }
        const tmp = document.createElement('div');
        tmp.innerHTML = tapesApp();
        for (const sel of ['.td-side', '.td-reels']) {
          const a = w.querySelector(sel),
            b = tmp.querySelector(sel);
          if (a && b) a.innerHTML = b.innerHTML;
        }
      }
    } else if (audioOn) snd.play('static');
  }
  if (tape.pos <= 0 || tape.pos >= TAPE_LEN) {
    tape.play = false;
    refreshApp('tapes');
    return;
  }
  const h = w.querySelector('.td-head'),
    sc = w.querySelector('.td-scrub'),
    tm = w.querySelector('.td-time b'),
    sb = w.querySelector('.td-sub');
  if (h) h.style.left = (tape.pos / TAPE_LEN) * 100 + '%';
  if (sc) sc.value = Math.round(tape.pos);
  if (tm) tm.textContent = mmssT(tape.pos);
  if (sb) {
    const t = tapeSub();
    if (sb.textContent !== t) sb.textContent = t;
  }
}
every(tapeStep, 100);
function tapeCmd(k) {
  const r = curReel();
  if (k === 'play') {
    if (!tape.play && ((tape.dir > 0 && tape.pos >= TAPE_LEN) || (tape.dir < 0 && tape.pos <= 0)))
      tape.pos = tape.dir > 0 ? 0 : TAPE_LEN;
    tape.play = !tape.play;
    tape.heard.clear();
    if (tape.play && audioOn) snd.play('tape');
  } else if (k === 'back') {
    tape.pos = tape.dir > 0 ? 0 : TAPE_LEN;
    tape.heard.clear();
  } else if (k === 'dir') {
    tape.dir = -tape.dir;
    tape.heard.clear();
  }
  refreshApp('tapes');
}
document.addEventListener(
  'click',
  e => {
    const b = e.target.closest('[data-tape],[data-reel],[data-tfilt],[data-tspeed]');
    if (!b || !b.closest('[data-id="tapes"]')) return;
    e.stopPropagation();
    if (b.dataset.tape) tapeCmd(b.dataset.tape);
    else if (b.dataset.reel) {
      const r = reels.find(x => x.id === b.dataset.reel);
      if (!reelOk(r)) {
        toast(reelNeed(r) + '.');
        return;
      }
      if (tape.reel !== r.id) {
        tape.reel = r.id;
        tape.pos = 0;
        tape.dir = 1;
        tape.play = false;
        tape.heard.clear();
        logAccess('PLAY', 'REEL ' + r.id);
      }
      refreshApp('tapes');
    } else if (b.dataset.tfilt) {
      tape.filt = b.dataset.tfilt;
      tape.heard.clear();
      refreshApp('tapes');
    } else {
      tape.speed = +b.dataset.tspeed;
      refreshApp('tapes');
    }
  },
  true
);
document.addEventListener('input', e => {
  if (!e.target.matches('.td-scrub')) return;
  tape.pos = +e.target.value;
  tape.heard.clear();
  const w = e.target.closest('.window');
  if (!w) return;
  const h = w.querySelector('.td-head'),
    tm = w.querySelector('.td-time b'),
    sb = w.querySelector('.td-sub');
  if (h) h.style.left = (tape.pos / TAPE_LEN) * 100 + '%';
  if (tm) tm.textContent = mmssT(tape.pos);
  if (sb) sb.textContent = tapeSub();
});

// ================= Polygraph =================
let poly = null; // the interview in progress: {qs, i, ans, phase, left, spike}
const POLY_RETEST = 5 * 60000;
const polyFresh = () => progress.poly && Date.now() - progress.poly.at < POLY_RETEST;
const POLY_RES = {
  NDI: ['No deception indicated', 'ok'],
  INC: ['Inconclusive', 'warn'],
  DI: ['Deception indicated', 'bad']
};
const traceBuf = [[], [], [], []];
function polyStart() {
  const rest = polyQs.filter(q => !q.control && !q.act);
  const pick = rest
    .map(q => [hash(q.id + Date.now()), q])
    .sort((a, b) => a[0] - b[0])
    .map(x => x[1])
    .slice(0, 6);
  const qs = [polyQs.find(q => q.id === 'p-name'), ...pick];
  if (stage() >= 3) qs.push(polyQs.find(q => q.id === 'p-alone'));
  qs.push(...polyQs.filter(q => q.act && q.act === actCur()?.id));
  poly = { qs, i: 0, ans: [], phase: 'calm', left: polyTime, spike: 0, aux: 0 };
  traceBuf.forEach(b => (b.length = 0));
  logAccess('POLY', 'Examination started');
  refreshApp('polygraph');
  setTimeout(() => {
    if (poly && poly.phase === 'calm') {
      poly.phase = 'q';
      poly.left = polyTime;
      refreshApp('polygraph');
    }
  }, 2500);
}
function polyAnswer(v) {
  if (!poly || poly.phase !== 'q') return;
  const q = poly.qs[poly.i],
    truth = q.truth();
  const lie = v !== null && v !== truth;
  poly.ans.push({ id: q.id, v, truth, lie, late: v === null });
  if (lie || v === null) poly.spike = 14;
  if (q.odd) poly.aux = 18;
  poly.phase = 'gap';
  refreshApp('polygraph');
  setTimeout(() => {
    if (!poly) return;
    poly.i++;
    if (poly.i >= poly.qs.length) polyFinish();
    else {
      poly.phase = 'q';
      poly.left = polyTime;
    }
    refreshApp('polygraph');
  }, 1800);
}
function polyFinish() {
  const a = poly.ans,
    lies = a.filter(x => x.lie).length,
    late = a.filter(x => x.late).length,
    adm = a.filter(x => x.v === true && !polyQs.find(q => q.id === x.id).control).length;
  const res = lies ? 'DI' : late >= 2 ? 'INC' : 'NDI';
  progress.poly = { at: Date.now(), res, lies, late, adm, aux: a.some(x => polyQs.find(q => q.id === x.id).odd) };
  save();
  poly.phase = 'done';
  logAccess('POLY', POLY_RES[res][0], res === 'DI' ? { flag: 'Polygraph: deception indicated' } : {});
  pushAlert('POLYGRAPH', POLY_RES[res][0] + (res === 'DI' ? '. New access requests are frozen until a retest.' : '.'));
  refreshApp('security');
  refreshApp('closure');
  storyEvent('poly:' + res);
}
function traceSvg() {
  const W = 160,
    lines = ['RESP', 'EDA', 'CARDIO'].concat(
      poly && (poly.aux > 0 || poly.ans.some(a => polyQs.find(q => q.id === a.id).odd)) ? ['AUX'] : []
    );
  return `<svg class="pg-trace" viewBox="0 0 ${W} ${lines.length * 25}" preserveAspectRatio="none" aria-hidden="true">${lines
    .map((n, k) => {
      const b = traceBuf[k],
        y0 = k * 25 + 12.5;
      return `<text x="1" y="${k * 25 + 7}">${n}${n === 'AUX' ? ' (no sensor attached)' : ''}</text><polyline points="${b.map((v, i) => `${W - b.length + i},${(y0 - v).toFixed(1)}`).join(' ')}"/>`;
    })
    .join('')}</svg>`;
}
function polyTick() {
  const w = windows.get('polygraph');
  if (!w || !poly || poly.phase === 'done') return;
  const t = Date.now() / 1000;
  const sp = poly.spike > 0 ? poly.spike-- : 0,
    ax = poly.aux > 0 ? poly.aux-- : 0;
  const v = [
    Math.sin(t * 1.4) * 5 + (sp ? Math.sin(t * 5) * 3 : 0),
    Math.sin(t * 0.3) * 2 + sp * 0.55,
    Math.sin(t * 7.5) * 3 * (1 + sp / 10) + (Math.random() - 0.5) * 1.5,
    ax ? Math.sin(t * 9) * 8 * (ax / 18) + (Math.random() - 0.5) * 4 : (Math.random() - 0.5) * 0.6
  ];
  traceBuf.forEach((b, k) => {
    b.push(Math.max(-11, Math.min(11, v[k])));
    if (b.length > 160) b.shift();
  });
  const tr = w.querySelector('.pg-trace');
  if (tr) tr.outerHTML = traceSvg();
  if (poly.phase === 'q') {
    poly.left -= 0.15;
    const el = w.querySelector('.pg-timer i');
    if (el) el.style.width = Math.max(0, (poly.left / polyTime) * 100) + '%';
    if (poly.left <= 0) polyAnswer(null);
  }
}
every(polyTick, 150);
function polygraphApp() {
  const last = progress.poly;
  let body;
  if (poly && poly.phase !== 'done') {
    const q = poly.qs[Math.min(poly.i, poly.qs.length - 1)];
    body = `<div class="pg-run"><div class="pg-q"><small>QUESTION ${Math.min(poly.i + 1, poly.qs.length)} OF ${poly.qs.length}${q.control ? ' · CONTROL' : ''}</small><h3>${poly.phase === 'calm' ? 'Sit still. Breathe normally. The examination is starting.' : esc(q.q)}</h3>
   <div class="pg-timer"><i style="width:${poly.phase === 'q' ? (poly.left / polyTime) * 100 : 0}%"></i></div>
   <div class="pg-ans"><button class="action" data-pg="yes"${poly.phase === 'q' ? '' : ' disabled'}>Yes</button><button class="action" data-pg="no"${poly.phase === 'q' ? '' : ' disabled'}>No</button></div>
   <p class="muted small">${poly.phase === 'gap' ? 'Recorded.' : 'Answer before the bar runs out. Silence counts against you.<span class="desk-only"> Keys: Y / N.</span>'}</p></div>${traceSvg()}</div>`;
  } else if (poly && poly.phase === 'done') {
    const r = progress.poly,
      [n, c] = POLY_RES[r.res];
    body = `<div class="pg-result ${c}"><small>EXAMINER'S RESULT</small><b>${n}</b><p>${r.res === 'DI' ? 'A significant response to at least one relevant question. New access requests are frozen until you retest.' : r.res === 'INC' ? 'Too many unanswered questions to reach a result. Retest when ready.' : 'Your responses are consistent. Your polygraph is current, and GATEWAY can be briefed without an access request.'}</p>
  ${r.adm ? `<p>${r.adm} admission${r.adm > 1 ? 's' : ''} on the record. Admissions are not failures: they are referred to the Security Office.</p>` : ''}${r.aux ? '<p class="red">Examiner\'s note: a response was recorded on the AUX channel during the last question. Nothing is plugged into AUX.</p>' : ''}</div>
  <table class="table pg-table"><thead><tr><th>Question</th><th>Answer</th><th>Reading</th></tr></thead><tbody>${poly.ans.map(a => `<tr><td>${esc(polyQs.find(q => q.id === a.id).q)}</td><td>${a.late ? '—' : a.v ? 'Yes' : 'No'}</td><td>${a.late ? '<span class="amber">No response</span>' : a.lie ? '<span class="red">Significant response</span>' : 'Consistent'}</td></tr>`).join('')}</tbody></table>
  <button class="action" data-pg="close">Done</button>`;
  } else
    body = `${actCur()?.id === 'inquiry' ? '<p class="amber"><b>Leak inquiry.</b> Quill is examining everyone with channel 03 access. One question is about the leak.</p>' : ''}<p>A full-scope polygraph checks the questions on your clearance. Answer each question <b>yes</b> or <b>no</b> before the bar runs out. The instrument knows what you have done in this session.</p>
  ${spec([
    ['Examiner', 'Security Office (D. Quill)'],
    ['Format', 'Full scope · ' + polyTime + ' s per question'],
    ['Last result', last ? POLY_RES[last.res][0] + ' · ' + zAt(last.at) : 'Full scope · 2030-06 · passed']
  ])}
  <ul class="pg-rules"><li>A truthful “yes” is an <b>admission</b>. It is referred, not failed.</li><li>A lie or a silence shows as a <b>significant response</b>.</li><li>Deception indicated: new access requests are frozen until you retest (5 min).</li><li>No deception indicated: GATEWAY can be briefed without an access request.</li></ul>
  ${last && last.res === 'DI' && polyFresh() ? `<p class="amber">Retest available in ${Math.ceil((POLY_RETEST - (Date.now() - last.at)) / 60000)} min.</p>` : '<button class="action" data-pg="start">Begin examination</button>'}`;
  return `<div class="pad pg-pad">${header('SECURITY OFFICE / CREDIBILITY ASSESSMENT', 'Polygraph Suite')}${body}</div>`;
}
document.addEventListener(
  'click',
  e => {
    const b = e.target.closest('[data-pg]');
    if (!b) return;
    e.stopPropagation();
    const k = b.dataset.pg;
    if (k === 'start') polyStart();
    else if (k === 'yes' || k === 'no') polyAnswer(k === 'yes');
    else if (k === 'close') {
      poly = null;
      refreshApp('polygraph');
    }
  },
  true
);
// The polygraph result shows on the clearance card and changes what you are eligible for.
{
  const cc = clearanceCard;
  clearanceCard = function () {
    const p = progress.poly;
    let h = cc();
    if (p) h = h.replace('Full scope · 2030-06', `Full scope · today · ${p.res}`);
    return h;
  };
}
{
  const el = eligibility;
  eligibility = function (c) {
    const r = el(c),
      p = progress.poly;
    if (p && p.res === 'DI' && polyFresh() && r[0] === 'request')
      return ['frozen', 'Polygraph: deception indicated. Retest in the Polygraph Suite.'];
    if (p && p.res === 'NDI' && c === 'GATEWAY' && r[0] === 'request') return ['brief', 'Your polygraph is current.'];
    return r;
  };
}

// ================= Case closure =================
const closeOrder = q =>
  q.a
    .map((t, i) => [hash(q.id + i), i])
    .sort((x, y) => x[0] - y[0])
    .map(x => x[1]);
function closureScore(ans) {
  let pts = 0,
    max = 0;
  const rows = closureQs.map(q => {
    const v = ans[q.id],
      pr = q.proof();
    max += 12;
    const st = v === undefined ? 'blank' : v !== q.ok ? 'wrong' : pr ? 'proved' : 'asserted';
    pts += st === 'proved' ? 12 : st === 'asserted' ? 4 : st === 'wrong' ? -6 : 0;
    return { q, v, st };
  });
  const inf = (progress.infractions || []).length,
    p = progress.poly,
    conduct = [
      ['Sealed records restored', stage() * 2, 8],
      ['Door anomalies flagged', Math.min(10, progress.doorFlags.length * 2), 10],
      ["Hale's hidden message", progress.tapes.includes('r131h') ? 4 : 0, 4],
      ['Polygraph', p ? (p.res === 'NDI' ? 6 : p.res === 'DI' ? -8 : 0) : 0, 6],
      ['Security infractions', -Math.min(12, inf * 4), 0]
    ];
  conduct.forEach(c => {
    pts += c[1];
    max += c[2];
  });
  const pct = Math.max(0, Math.min(100, Math.round((pts / max) * 100))),
    g = closureGrades.find(x => pct >= x[0]);
  return { rows, conduct, pts, max, pct, grade: g[1], verdict: g[2] };
}
const ST_TXT = {
  proved: ['PROVED', 'ok'],
  asserted: ['ASSERTED, NOT PROVED', 'warn'],
  wrong: ['WRONG', 'bad'],
  blank: ['NOT ADDRESSED', 'dim']
};
function closureMemo(c) {
  const s = closureScore(c.a),
    rec = closureRecs.find(r => r[0] === c.rec);
  return `<article class="cc-memo"><div class="cc-stamp g-${s.grade}">${s.grade}</div><div class="cc-cls">TOP SECRET//SI//NOFORN</div><h3>MEMORANDUM FOR THE INDEPENDENT REVIEW</h3>
 ${spec([
   ['From', 'Reference session A-7742-06, K-17'],
   ['Subject', 'Closure of the 660-second anomaly review'],
   ['Filed', zAt(c.at)],
   ['Score', `${s.pts} of ${s.max} (${s.pct}%)`]
 ])}
 <h4>Findings</h4><ol class="cc-find">${s.rows.map(r => `<li><b>${esc(r.q.q)}</b><span>${r.v === undefined ? '—' : esc(r.q.a[r.v])}</span><i class="cc-st ${ST_TXT[r.st][1]}">${ST_TXT[r.st][0]}</i>${r.st === 'asserted' ? `<small>To prove it: ${esc(r.q.how)}</small>` : ''}</li>`).join('')}</ol>
 <h4>Conduct</h4><div class="cc-cond">${s.conduct.map(([n, v]) => `<div><span>${n}</span><b class="${v < 0 ? 'red' : ''}">${v > 0 ? '+' : ''}${v}</b></div>`).join('')}</div>
 <h4>Recommendation</h4><p>${rec ? esc(closureRecText(rec)) : 'None given.'}</p><p class="cc-verdict"><b>Review grade ${s.grade}.</b> ${esc(s.verdict)}</p></article>`;
}
function closureApp() {
  const c = progress.closure,
    d = progress.closeDraft;
  if (c && !c.editing)
    return `<div class="pad cc-pad">${header('REVIEW / CASE CLOSURE', 'Case Closure')}${closureMemo(c)}<div class="toolbar"><button class="action" data-cc="revise">Revise and refile</button><button class="action" data-open="casefile">Case File</button></div></div>`;
  const proved = closureQs.filter(q => q.proof()).length;
  return `<div class="pad cc-pad">${header('REVIEW / CASE CLOSURE', 'Case Closure')}
 <p>Write your conclusions for the Independent Review. Each finding is scored on whether it is <b>right</b> and whether you have <b>proved</b> it in this session: a right answer you cannot back up counts for a third. Conduct counts too.</p>
 <div class="cc-meter"><span>Evidence on file</span><b>${proved} / ${closureQs.length}</b><span class="case-bar"><i style="width:${(proved / closureQs.length) * 100}%"></i></span></div>
 ${closureQs
   .map((q, n) => {
     const pr = q.proof();
     return `<div class="cc-q"><div class="cc-qh"><b>${n + 1}. ${esc(q.q)}</b><small class="${pr ? 'green' : 'muted'}">${pr ? '✓ evidence on file' : 'No evidence yet · ' + esc(q.how)}</small></div>
  <div class="cc-opts">${closeOrder(q)
    .map(i => `<button data-cca="${q.id}" data-v="${i}" class="${d.a[q.id] === i ? 'on' : ''}">${esc(q.a[i])}</button>`)
    .join('')}</div></div>`;
   })
   .join('')}
 <div class="cc-q"><div class="cc-qh"><b>Recommendation on room 4-11</b><small class="muted">Not scored. The Review reads it.</small></div><div class="cc-opts">${closureRecs.map(r => `<button data-ccr="${r[0]}" class="${d.rec === r[0] ? 'on' : ''}">${esc(closureRecText(r))}</button>`).join('')}</div></div>
 <div class="toolbar"><button class="action" data-cc="file"${Object.keys(d.a).length ? '' : ' disabled'}>File the closure memo</button>${c ? '<button class="action" data-cc="cancel">Cancel</button>' : ''}<span class="muted">You can revise and refile later.</span></div></div>`;
}
document.addEventListener(
  'click',
  e => {
    const b = e.target.closest('[data-cc],[data-cca],[data-ccr]');
    if (!b) return;
    e.stopPropagation();
    const d = progress.closeDraft;
    if (b.dataset.cca) {
      d.a[b.dataset.cca] = +b.dataset.v;
      save();
      refreshApp('closure');
      return;
    }
    if (b.dataset.ccr) {
      d.rec = b.dataset.ccr;
      save();
      refreshApp('closure');
      return;
    }
    const k = b.dataset.cc;
    if (k === 'revise') {
      progress.closure.editing = true;
      save();
    } else if (k === 'cancel') {
      delete progress.closure.editing;
      save();
    } else if (k === 'file') {
      progress.closure = { at: Date.now(), a: { ...d.a }, rec: d.rec };
      save();
      const s = closureScore(d.a);
      logAccess('FILE', 'Closure memo / grade ' + s.grade);
      pushAlert('CASE CLOSURE FILED', `Review grade ${s.grade} · ${s.pct}%`);
      storyEvent('closure');
      refreshApp('casefile');
    }
    refreshApp('closure');
  },
  true
);
// Case File: a closure panel above the review memos
{
  const ca = caseApp;
  caseApp = function () {
    const c = progress.closure,
      s = c && closureScore(c.a);
    return ca().replace(
      '<h3>Review memos</h3>',
      `<h3>Case closure</h3><div class="cs-wall cc-panel">${c ? `<span>Memo filed ${zAt(c.at)} · grade <b>${s.grade}</b> (${s.pct}%)</span>` : '<span>When you are ready, file a closure memo for the Independent Review. It is scored on what you proved.</span>'}<button class="action" data-open="closure">${c ? 'Open memo' : 'Close the case'}</button></div><h3>Review memos</h3>`
    );
  };
}

// ================= keyboard =================
// Tape deck: Space play/pause, ← → move 10 s, R reverse. Polygraph: Y / N answer.
document.addEventListener('keydown', e => {
  if (e.altKey || e.ctrlKey || e.metaKey || ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName))
    return;
  if (active === 'tapes' && windows.get('tapes')) {
    const k = e.key;
    if (k === ' ') {
      e.preventDefault();
      tapeCmd('play');
    } else if (k === 'ArrowLeft' || k === 'ArrowRight') {
      e.preventDefault();
      tape.pos = Math.max(0, Math.min(TAPE_LEN, tape.pos + (k === 'ArrowLeft' ? -10 : 10)));
      tape.heard.clear();
      if (!tape.play) refreshApp('tapes');
    } else if (k === 'r' || k === 'R') tapeCmd('dir');
  } else if (active === 'polygraph' && poly && poly.phase === 'q') {
    if (e.key === 'y' || e.key === 'Y') polyAnswer(true);
    else if (e.key === 'n' || e.key === 'N') polyAnswer(false);
  }
});

// ================= wiring =================
addEventListener('load', () => {
  if (typeof statusFor === 'function') {
    const sf = statusFor;
    statusFor = function (k) {
      if (k === 'doors')
        return `${doorRows().length} swipes today · ${progress.doorFlags.length} of ${Object.keys(doorAnoms).length} anomalies flagged`;
      if (k === 'tapes')
        return `Reel ${tape.reel} · ${tapeFilters[tape.filt]} · ${progress.tapes.length} passages logged`;
      if (k === 'polygraph')
        return progress.poly ? `Last result: ${POLY_RES[progress.poly.res][0]}` : 'No examination this session';
      if (k === 'closure')
        return progress.closure
          ? `Memo filed · grade ${closureScore(progress.closure.a).grade}`
          : `${closureQs.filter(q => q.proof()).length} of ${closureQs.length} findings proved`;
      return sf(k);
    };
  }
  if (typeof railMeta === 'function') {
    const rm = railMeta;
    railMeta = function () {
      rm();
      const set = (id, t, c) => {
        const el = document.querySelector(`.rail-meta[data-meta="${id}"]`);
        if (el && el.textContent !== t) {
          el.textContent = t;
          el.className = 'rail-meta' + (c ? ' ' + c : '');
        }
      };
      set(
        'doors',
        progress.doorFlags.length ? '⚑ ' + progress.doorFlags.length : '',
        progress.doorFlags.length ? 'warn' : ''
      );
      set('tapes', `${reels.filter(reelOk).length}/${reels.length}`, 'dim');
      set('polygraph', progress.poly ? progress.poly.res : '', progress.poly?.res === 'DI' ? 'hot' : 'dim');
      set(
        'closure',
        progress.closure ? 'GRADE ' + closureScore(progress.closure.a).grade : '',
        progress.closure ? 'warn' : ''
      );
    };
  }
});
