// Workstation kit: the 1991 shred bag, the security container (dial lock), the microfiche reader and the STE crypto key.
// Data: js/data/kit.js. Loaded after js/paper.js; the safe lives in Print & Burn (js/ops.js), the key on the secure phone.

Object.assign(
  progress,
  { shredOrder: null, shredDone: false, safe: { open: false }, ficheFound: false },
  { ...progress }
);

// ================= Shred Bag 1991: tap two strips to swap them =================
const SHRED_N = shredPage[0].length / SHRED_W;
let shredPick = null;
function shredsApp() {
  if (!progress.shredOrder) {
    const o = shuffle([...Array(SHRED_N).keys()], 'shred-1991');
    progress.shredOrder = o.every((k, i) => k === i) ? o.reverse() : o;
  }
  const strip = (k, i) =>
    `<button class="shred${shredPick === i ? ' on' : ''}" data-shred="${i}" aria-label="Strip ${i + 1}"${progress.shredDone ? ' disabled' : ''}><pre>${esc(shredPage.map(l => l.slice(k * SHRED_W, (k + 1) * SHRED_W)).join('\n'))}</pre></button>`;
  return `<div class="pad">${header('ARCHIVE CUSTODY / NORTH ANNEX · BOX 19', 'Shred Bag 1991')}
 <p class="muted small">Orlov found a bag of strip-cut paper in box 19, from 1991. One page survived whole enough to rebuild. Tap a strip, then another, to swap them. The letters line up when the strips are in order.</p>
 <div class="shreds${progress.shredDone ? ' done' : ''}">${progress.shredOrder.map(strip).join('')}</div>
 ${progress.shredDone ? '<p class="green">Page reassembled: Hale\'s exit interview, page 3. Logged as a finding.</p>' : ''}</div>`;
}
function shredTap(i) {
  if (progress.shredDone) return;
  if (shredPick === null || shredPick === i) shredPick = shredPick === i ? null : i;
  else {
    const o = progress.shredOrder;
    [o[shredPick], o[i]] = [o[i], o[shredPick]];
    shredPick = null;
    if (o.every((k, j) => k === j)) {
      progress.shredDone = true;
      logAccess('FINDING', 'PR-121 exit interview, page 3 (reassembled)');
      pushAlert('ARCHIVE CUSTODY', "Page reassembled. Hale's exit interview, page 3.");
      storyEvent('shreds');
    }
    save();
  }
  refreshApp('shreds');
}

// ================= Security container: a dial you turn by dragging =================
const safeDial = { rot: 0, dir: 0, stops: [], drag: null };
const dialVal = () => ((Math.round(safeDial.rot / 3.6) % 100) + 100) % 100;
const two = n => String(n).padStart(2, '0');
const dialFace = (() => {
  let s = '';
  for (let n = 0; n < 100; n++) {
    const a = n * 3.6,
      big = n % 10 === 0;
    s += `<line x1="100" y1="${big ? 14 : 18}" x2="100" y2="24" transform="rotate(${a} 100 100)"/>`;
    if (big) s += `<text x="100" y="38" transform="rotate(${a} 100 100)">${n}</text>`;
  }
  return s;
})();
function turnDial(d) {
  const s = Math.sign(d);
  if (s && safeDial.dir && s !== safeDial.dir) safeDial.stops.push(dialVal()); // reversing direction sets a number
  if (s) safeDial.dir = s;
  safeDial.rot += d;
  const w = document.querySelector('.safe-dial');
  if (!w) return;
  w.querySelector('.dial-face').setAttribute('transform', `rotate(${-safeDial.rot} 100 100)`);
  w.querySelector('.dial-read').textContent = two(dialVal());
  w.querySelector('.dial-stops').textContent = safeDial.stops.slice(-3).map(two).join(' · ') || '—';
  if (typeof audioOn !== 'undefined' && audioOn && Math.round(safeDial.rot / 3.6) !== safeDial.tick)
    try {
      safeDial.tick = Math.round(safeDial.rot / 3.6);
      snd.beep(0.01);
    } catch (e) {}
}
function safeHtml() {
  const s = progress.safe,
    inside = progress.prints.filter(p => p.st === 'safe');
  if (s.drillAt)
    return `<p class="amber">Quill is drilling the lock of ${SAFE.id}. It opens in <span class="mono" data-burnat="${s.drillAt}">${mmss((s.drillAt - Date.now()) / 1000)}</span>. The drilling is an infraction.</p>`;
  if (s.open)
    return `<p class="green">${SAFE.id} is open. Paper inside an open container still counts as out when you lock.</p>
 ${inside.length ? `<div class="bag-open">${inside.map(p => `<div class="bag-item"><i class="cls-${p.css}"></i>${esc(p.n)} · ${esc(p.rec)} <button data-paper="${p.n}" data-pa="out">Take out</button></div>`).join('')}</div>` : '<p class="muted">Empty. Put printouts in from the Tray & desk tab.</p>'}
 <button class="action" data-safe="close">Close and spin the dial</button>`;
  return `<div class="safe-dial"><p class="muted small">${SAFE.id} · ${inside.length} item${inside.length === 1 ? '' : 's'} inside. Drag the dial (or use ◀ ▶): turn to the first number, reverse to the second, reverse to the third, then Open. Your combination is on your clearance card.</p>
 <div class="dial-wrap"><svg viewBox="0 0 200 200" class="dial" role="slider" aria-label="Dial" aria-valuemin="0" aria-valuemax="99" tabindex="0"><circle cx="100" cy="100" r="96" class="dial-rim"/><g class="dial-face" transform="rotate(${-safeDial.rot} 100 100)">${dialFace}</g><circle cx="100" cy="100" r="44" class="dial-knob"/><path d="M100 2l-6 10h12z" class="dial-index"/></svg>
 <div class="dial-side"><small>AT THE INDEX</small><b class="dial-read mono">${two(dialVal())}</b><small>NUMBERS SET</small><span class="dial-stops mono">${safeDial.stops.slice(-3).map(two).join(' · ') || '—'}</span>
 <div class="toolbar"><button data-safe="l" aria-label="Turn left">◀</button><button data-safe="r" aria-label="Turn right">▶</button></div><button class="action" data-safe="open">Open</button><button class="rec-link" data-safe="drill">Forgot the combination</button></div></div></div>`;
}
function safeAct(a) {
  const s = progress.safe;
  if (a === 'l' || a === 'r') return turnDial(a === 'l' ? 3.6 : -3.6);
  if (a === 'open') {
    const got = [...safeDial.stops, dialVal()].slice(-3);
    safeDial.stops = [];
    safeDial.dir = 0;
    if (got.join() !== SAFE.combo.join()) {
      toast('THE HANDLE WILL NOT TURN.');
      return refreshApp('printer');
    }
    s.open = true;
    logAccess('CONTAINER', SAFE.id + ' opened');
  }
  if (a === 'close') {
    s.open = false;
    safeDial.rot = Math.random() * 360;
    logAccess('CONTAINER', SAFE.id + ' locked');
    toast(`${SAFE.id} LOCKED`);
  }
  if (a === 'drill') {
    s.drillAt = Date.now() + SAFE.drillSecs * 1000;
    progress.infractions.unshift({ at: zNow(), what: `Security container ${SAFE.id} drilled open (combination lost)` });
    logAccess('INFRACTION', SAFE.id, { src: 'SECURITY OFFICE', flag: 'Container drilled' });
    pushAlert('SECURITY OFFICE', `Quill is on her way to drill ${SAFE.id}. That is an infraction.`);
    storyEvent('infraction:' + progress.infractions.length);
  }
  save();
  refreshApp('printer');
}
setInterval(() => {
  const s = progress.safe;
  if (s.drillAt && Date.now() >= s.drillAt) {
    s.drillAt = 0;
    s.open = true;
    save();
    toast(`${SAFE.id} DRILLED OPEN`);
    refreshApp('printer');
  }
}, 1000);

// ================= Microfiche reader: drag to pan, focus knob, lamp =================
const fiche = { x: -40, y: -30, focus: 30, lamp: 70, drag: null };
const FW = 230,
  FH = 160;
const ficheBlur = () => Math.abs(fiche.focus - FICHE_FOCUS) / 7;
function ficheUnder(vp) {
  const r = vp.getBoundingClientRect(),
    c = Math.floor((r.width / 2 - fiche.x) / FW),
    rw = Math.floor((r.height / 2 - fiche.y) / FH);
  return c >= 0 && c < 6 && rw >= 0 && rw < 4 ? ficheFrames[rw * 6 + c] : null;
}
function ficheDraw() {
  const vp = document.querySelector('.fiche-vp');
  if (!vp) return;
  const sh = vp.querySelector('.fiche-sheet');
  sh.style.transform = `translate(${fiche.x}px,${fiche.y}px)`;
  sh.style.filter = `blur(${ficheBlur().toFixed(1)}px) brightness(${fiche.lamp / 70})`;
  const f = ficheUnder(vp);
  vp.parentElement.querySelector('.fiche-at').textContent = f ? f.n : '—';
}
function ficheApp() {
  requestAnimationFrame(ficheDraw);
  return `<div class="pad">${header('ARCHIVE CUSTODY / AR-053', 'Microfiche Reader')}
 <p class="muted small">The North Annex index card from AR-053. Drag the card under the lens, turn the focus knob until the text is sharp, and note any frame that is out of order.</p>
 <div class="fiche-vp"><div class="fiche-sheet" style="transform:translate(${fiche.x}px,${fiche.y}px);filter:blur(${ficheBlur().toFixed(1)}px) brightness(${fiche.lamp / 70})">${ficheFrames
   .map(f => `<div class="fiche-fr"><b>${f.n}</b>${f.t.map(t => `<span>${esc(t)}</span>`).join('')}</div>`)
   .join('')}</div><i class="fiche-cross"></i></div>
 <div class="fiche-ctl"><label>Focus <input type="range" min="0" max="100" value="${fiche.focus}" data-fiche="focus"></label><label>Lamp <input type="range" min="25" max="100" value="${fiche.lamp}" data-fiche="lamp"></label><span>Under the crosshair: <b class="fiche-at mono">—</b></span><button class="action" data-fiche="note">Note this frame</button></div>
 ${progress.ficheFound ? '<p class="green">Noted: NA-0411 sits where box 19 should be, and it is filed 660 s in the future.</p>' : ''}</div>`;
}
function ficheNote() {
  const vp = document.querySelector('.fiche-vp'),
    f = vp && ficheUnder(vp);
  if (!f) return toast('NOTHING UNDER THE CROSSHAIR.');
  if (ficheBlur() > 1.2) return toast('TOO BLURRED TO READ. TURN THE FOCUS KNOB.');
  if (!f.odd) return toast(`${f.n}: IN SEQUENCE.`);
  if (progress.ficheFound) return;
  progress.ficheFound = true;
  save();
  logAccess('FINDING', 'AR-053 fiche frame NA-0411 out of sequence');
  storyEvent('fiche');
  refreshApp('fiche');
}

// ================= STE crypto key =================
// Calls only go secure with the key in. You take it with you when you lock.
let steKey = true,
  wasUnlocked = false;
const lockEl = document.getElementById('lockscreen');
new MutationObserver(() => {
  if (lockEl.style.display === 'none') wasUnlocked = true;
  else if (wasUnlocked) steKey = false;
}).observe(lockEl, { attributes: true, attributeFilter: ['style'] });

// ================= input =================
document.addEventListener(
  'click',
  e => {
    const b = e.target.closest('[data-shred],[data-safe],[data-fiche="note"],[data-stekey]');
    if (!b) return;
    e.stopPropagation();
    if (b.dataset.shred !== undefined) shredTap(+b.dataset.shred);
    else if (b.dataset.safe) safeAct(b.dataset.safe);
    else if (b.dataset.fiche) ficheNote();
    else {
      steKey = !steKey;
      toast(steKey ? 'CRYPTO KEY INSERTED' : 'CRYPTO KEY REMOVED');
      refreshApp('phone');
    }
  },
  true
);
document.addEventListener('input', e => {
  const k = e.target.dataset?.fiche;
  if (k !== 'focus' && k !== 'lamp') return;
  fiche[k] = +e.target.value;
  ficheDraw();
});
document.addEventListener('pointerdown', e => {
  const d = e.target.closest('.dial,.fiche-vp');
  if (!d) return;
  e.preventDefault();
  d.setPointerCapture?.(e.pointerId);
  const r = d.getBoundingClientRect();
  const st = { el: d, cx: r.left + r.width / 2, cy: r.top + r.height / 2, x: e.clientX, y: e.clientY };
  st.a = Math.atan2(e.clientY - st.cy, e.clientX - st.cx);
  (d.classList.contains('dial') ? safeDial : fiche).drag = st;
});
document.addEventListener('pointermove', e => {
  if (safeDial.drag) {
    const g = safeDial.drag,
      a = Math.atan2(e.clientY - g.cy, e.clientX - g.cx);
    let d = ((a - g.a) * 180) / Math.PI;
    d = ((d + 540) % 360) - 180;
    g.a = a;
    if (Math.abs(d) > 0.2) turnDial(-d);
  } else if (fiche.drag) {
    const z = fiche.drag.el.currentCSSZoom || 1;
    fiche.x = Math.max(-6 * FW + 120, Math.min(160, fiche.x + (e.clientX - fiche.drag.x) / z));
    fiche.y = Math.max(-4 * FH + 120, Math.min(140, fiche.y + (e.clientY - fiche.drag.y) / z));
    fiche.drag.x = e.clientX;
    fiche.drag.y = e.clientY;
    ficheDraw();
  }
});
addEventListener('pointerup', () => (safeDial.drag = fiche.drag = null));
document.addEventListener('keydown', e => {
  if (!e.target.classList?.contains('dial')) return;
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    e.preventDefault();
    turnDial(e.key === 'ArrowLeft' ? 3.6 : -3.6);
  }
});
