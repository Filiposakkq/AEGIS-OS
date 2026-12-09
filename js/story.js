// Story layer: saved progress, sealed records (0x00–0x03), messages that arrive as you play,
// the Technical Programs and Global Ops Map apps, and the "JANUS is watching" atmosphere.
// Loaded just before js/app.js. Functions here use app.js helpers (esc, toast, openFile…) only when called,
// and app.js calls storyStart() once everything is set up.

// ---------- Saved progress (browser localStorage; silently skipped if storage is blocked) ----------
const SAVE_KEY = 'aegis-os-progress-v1';
const progress = (() => {
  let p = {};
  try {
    p = JSON.parse(localStorage.getItem(SAVE_KEY)) || {};
  } catch (e) {}
  // apps: ids opened at least once; older saves start from the apps whose intro card was dismissed
  return Object.assign({ open: [], read: [], got: [], started: 0, apps: [...(p.intros || [])] }, p);
})();
function save() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(progress));
  } catch (e) {}
}
function resetProgress() {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch (e) {}
  location.reload();
}

// ---------- Sealed records ----------
const isOpen = id => progress.open.includes(id);
const sealedRec = id => sealed.find(s => s.id.toLowerCase() === String(id).toLowerCase());
const openSealed = () => sealed.filter(s => isOpen(s.id));
const stage = () => openSealed().length; // 0..4, how far the player has got
function unlockSealed(id, pass) {
  const s = sealedRec(id);
  if (!s) return 'ACCESS DENIED: unknown reference.';
  if (isOpen(s.id)) return `Record ${s.id} is already restored. Type open ${s.id} to read.`;
  if (s.after && !isOpen(s.after)) return `ACCESS DENIED: ${s.id} is chained to ${s.after}. Restore ${s.after} first.`;
  // forgiving: case/spaces/punctuation ignored, "NGS LANTERN" and "4.218 kHz" also accepted
  let said = String(pass || '')
    .replace(/[^a-z0-9]/gi, '')
    .toUpperCase();
  if (/^\d+$/.test(s.key || '')) said = said.replace(/\D/g, '');
  if (s.key && said !== s.key && said !== 'NGS' + s.key)
    return `ACCESS DENIED: passphrase ${pass ? 'rejected' : 'required'}.\nUsage: unlock ${s.id} <passphrase>\nHINT: ${s.hint}`;
  // the act before this record (js/acts.js): Arendt will not co-sign until it is done
  const blk = typeof actBlock === 'function' && actBlock(s.id);
  if (blk) return blk;
  // two-person integrity (js/ci.js): a second approver first
  const tpi = typeof tpiGate === 'function' && tpiGate(s.id, pass);
  if (tpi) return tpi;
  progress.open.push(s.id);
  save();
  toast(`SEALED RECORD ${s.id} RESTORED`);
  const iw = windows.get('internal');
  if (iw) iw.querySelector('.body').innerHTML = content('internal');
  storyEvent('unlock:' + s.id);
  applyAtmosphere();
  return `${typeof twoPerson === 'function' ? twoPerson(s.id) + '\n' : ''}ACCESS GRANTED. Record ${s.id} restored.\nType open ${s.id} to read.`;
}
// 0x03 is written at the moment you open it, stamped from the live clock.
function sealedBody(f) {
  if (!f.dynamic) return f.body;
  const t = s => new Date(Date.now() + s * 1000).toISOString().slice(11, 16) + 'Z',
    off = typeof ACT === 'function' && ACT().off; // the switch-off time, once set (js/acts.js)
  return [
    `${t(-660)}  REFERENCE SESSION A-7742-06 RESTORES 0x02.`,
    `${t(-1)}  OPERATOR TYPES THE WORD. OPERATOR HEARD IT CORRECTLY.`,
    `${t(0)}  OPERATOR OPENS THIS RECORD. OPERATOR READS THIS LINE.`,
    `${t(660)}  OPERATOR CLOSES THIS WINDOW. OPERATOR DOES NOT LOCK THE WORKSTATION.`,
    `${off ? zAtMin(off) : '--:--Z'}  [SEALED BY JANUS]`,
    `${off ? zAtMin(off + 660000) : '--:--Z'}  AWAKE.`
  ].join('\n');
}

// ---------- Inbox: base messages + story messages delivered so far ----------
function inbox() {
  const got = storyMessages
    .filter(s => progress.got.includes(s.id))
    .sort((a, b) => progress.got.indexOf(b.id) - progress.got.indexOf(a.id));
  return [
    ...(progress.reviews || []).map(r => ({ ...r, pre: true })),
    ...got.map(s => {
      const m = msgOf(s);
      return {
        key: s.id,
        desk: m[0],
        subject: m[1],
        time: progress['t_' + s.id] || '',
        file: m[2],
        body: m[3],
        story: true
      };
    }),
    ...messages.map(m => ({ key: m[1], desk: m[0], subject: m[1], time: m[2], file: m[3], body: m[4] }))
  ];
}
const isRead = k => progress.read.includes(k);
function markRead(k) {
  if (!isRead(k)) {
    progress.read.push(k);
    save();
  }
}
const pending = new Set();
// again: the event is re-armed (after a reload, or each second by the acts), so it is not logged a second time
// a message's [desk, subject, file, body]; a function msg was written on delivery (progress.m_<id>)
const msgOf = s => progress['m_' + s.id] || (typeof s.msg === 'function' ? s.msg() : s.msg);
function storyEvent(ev, again) {
  if (typeof extraEvent === 'function') extraEvent(ev);
  if (typeof recordsEvent === 'function') recordsEvent(ev);
  if (typeof auditEvent === 'function' && !again) auditEvent(ev);
  for (const s of storyMessages) {
    if (s.on !== ev || progress.got.includes(s.id) || pending.has(s.id)) continue;
    pending.add(s.id);
    setTimeout(
      () => {
        pending.delete(s.id);
        if (progress.got.includes(s.id)) return;
        progress.got.push(s.id);
        progress['t_' + s.id] = time().slice(0, 5) + ' Z';
        if (typeof s.msg === 'function') progress['m_' + s.id] = s.msg(); // written once, as things stood on delivery
        save();
        renderMessages();
        const cw = windows.get('comms');
        if (cw) cw.querySelector('.body').innerHTML = content('comms');
        const m = msgOf(s);
        pushAlert('NEW MESSAGE / [' + m[0] + ']', m[1]);
        if (m[0] === 'op-47-8' || m[0] === '03') glitch(900);
      },
      (s.wait || 0) * 1000
    );
  }
}

// ---------- Atmosphere: glitches once JANUS has noticed you, creepier lock screen at the end ----------
const calm = matchMedia('(prefers-reduced-motion:reduce)');
function glitch(ms = 420) {
  if (calm.matches) return;
  document.body.classList.add('glitch');
  const ahead = new Date(Date.now() + 660000),
    c = $('#topClock'),
    pc = $('#phoneTime');
  if (c) c.textContent = ahead.toISOString().slice(11, 19) + ' Z';
  if (pc) pc.textContent = typeof localTime === 'function' ? localTime(ahead) : ahead.toISOString().slice(11, 16);
  setTimeout(() => document.body.classList.remove('glitch'), ms);
}
let watchTimer = null;
function applyAtmosphere() {
  const s = stage();
  document.body.dataset.stage = s;
  if (s >= 1 && !watchTimer)
    watchTimer = setInterval(() => {
      if (!document.hidden && Math.random() < 0.35 + stage() * 0.1) glitch();
    }, 45000);
  const card = $('#lockscreen .card');
  if (s >= 4 && card) {
    card.querySelector('h2').textContent = 'REFERENCE CONFIRMED';
    card.querySelector('p').textContent = 'WORKSTATION LOCKED / 660 SECONDS AHEAD';
    card.querySelector('.agency-badge').textContent = 'INPUT 03 / AWAKE';
  }
}
function storyStart() {
  if (!progress.started) {
    progress.started = Date.now();
    save();
  }
  storyEvent('start');
  applyAtmosphere();
  // anything already triggered but not delivered (e.g. reload during the wait) is re-armed
  for (const id of progress.open) storyEvent('unlock:' + id, true);
  if (progress.spy) storyEvent('spy:' + progress.spy, true);
}

// ---------- Technical Programs app ----------
function techApp(cat = '') {
  const cats = [...new Set(equipment.map(e => e.cat))];
  const list = equipment.filter(e => !cat || e.cat === cat);
  return `<div class="pad">${header('ADVANCED SYSTEMS / TECHNICAL PROGRAMS', 'Technical Programs')}<p class="muted">Specification sheets for experimental and in-service equipment across the black network. Images marked WITHHELD are awaiting declassification.</p><div class="toolbar tech-cats"><button data-tech="" class="${cat ? '' : 'on'}">All (${equipment.length})</button>${cats.map(c => `<button data-tech="${esc(c)}" class="${c === cat ? 'on' : ''}">${esc(c)}</button>`).join('')}</div><div class="gallery-grid tech-grid">${list.map(e => `<button class="gallery-card" data-file="${e.id}"><img src="${pic(e.photos[0])}" alt="${esc(e.title)}" loading="lazy"><span>${esc(e.id)} / ${esc(e.title)}</span><small>${esc(e.cat)} · ${esc(e.status)}${e.audio ? ' · ♪' : ''}</small></button>`).join('')}</div></div>`;
}

// ---------- Global Ops Map app ----------
function mapApp(sel = '') {
  const P = Object.fromEntries(places.map(p => [p.id, p]));
  const seen = new Set();
  const lines = places
    .flatMap(p =>
      (p.links || [])
        .filter(l => P[l])
        .map(l => {
          const k = [p.id, l].sort().join();
          if (seen.has(k)) return '';
          seen.add(k);
          return `<line x1="${p.x}" y1="${p.y}" x2="${P[l].x}" y2="${P[l].y}"/>`;
        })
    )
    .join('');
  const s = P[sel];
  return `<div class="pad">${header('OPERATIONS / BLACK NETWORK', 'Global Ops Map')}<div class="map-layout"><div class="opsmap"><img src="img/world-map.jpg" alt="Theatre map"><svg viewBox="0 0 100 100" preserveAspectRatio="none">${lines}</svg>${places.map(p => `<button class="pin pin-${p.type.toLowerCase()}${p.id === sel ? ' on' : ''}" data-place="${p.id}" style="left:${p.x}%;top:${p.y}%" aria-label="${esc(p.name)}"><i></i><span>${esc(p.name)}</span></button>`).join('')}<div class="map-coords">AEGIS THEATRE / SCHEMATIC / NOT TO SCALE</div></div>
 <div class="place-panel">${
   s
     ? `<div class="label">${esc(s.type.toUpperCase())}</div><h3>${esc(s.name)}</h3><p>${esc(s.desc)}</p>${s.photo ? `<p><button class="action" data-photo="${s.photo}">View imagery</button></p>` : ''}${
         s.records.length
           ? `<div class="related-records">${s.records
               .map(r => {
                 const f = findFile(r);
                 return f
                   ? `<button data-file="${r}"><span class="related-id">${r}</span><span>${esc(f.title)}</span><small>${esc(f.folder.replaceAll('_', ' '))}</small></button>`
                   : '';
               })
               .join('')}</div>`
           : '<p class="muted">No records at your clearance.</p>'
       }`
     : '<p class="muted">Select a site on the map.</p>'
 }</div></div></div>`;
}

// ---------- Signal Intercept: listen to channel 03 ----------
function listenCh03(btn) {
  const w = btn.closest('.window'),
    lamp = w && w.querySelector('.ch03-lamp'),
    out = w && w.querySelector('#signalStatus');
  const set = on => lamp && lamp.classList.toggle('on', on);
  btn.disabled = true;
  if (!isOpen('0x02')) {
    snd.play('hydrophone');
    if (out)
      out.innerHTML =
        '<span class="green">CHANNEL 03:</span> 4.218 kHz carrier present. No structured content detected at your clearance.';
    setTimeout(() => (btn.disabled = false), 6000);
    return;
  }
  const word = 'AWAKE',
    dur = snd.morse(word + ' ' + word, set);
  if (out)
    out.innerHTML =
      '<span class="green">CHANNEL 03 / STRUCTURED:</span> short and long pulses. Sound off? Watch the lamp.';
  setTimeout(
    () => {
      btn.disabled = false;
      set(false);
    },
    dur * 1000 + 500
  );
}
