// Operations extras: the secure phone (STE calls, call log, voicemail), printing with burn bags and
// security infractions, and the live ops wall on the Global Ops Map.
// Data: js/data/ops.js. Saved in progress: calls, vm, callsDone, prints, bags, infractions.
// Loaded after js/security.js; wraps storyEvent and mapApp (js/story.js) at load time.

Object.assign(progress, { calls: [], vm: [], callsDone: [], prints: [], bags: [], infractions: [] }, { ...progress });
const OUT_ST = ['tray', 'desk'];
const openBag = () => progress.bags.find(b => !b.sealed);
// paper in an open safe (js/kit.js) is as good as out
const isOut = p => OUT_ST.includes(p.st) || (p.st === 'safe' && progress.safe?.open);
function printsOut() {
  const bag = openBag();
  return progress.prints.filter(p => isOut(p) || (p.st === 'bag' && bag && p.bag === bag.id)).length;
}
const zNow = () => new Date().toISOString().slice(11, 16) + 'Z';
const ext = id =>
  id === 'quill'
    ? '4414'
    : id === 'op478'
      ? '47-8'
      : String(4000 + (([...id].reduce((a, c) => a + c.charCodeAt(0), 0) * 37) % 900));
const callerOf = who =>
  who === 'op478'
    ? { id: 'op478', name: 'UNKNOWN', role: 'Not in the K-17 directory', desk: '47-8' }
    : (typeof person === 'function' && person(who)) || { id: who, name: who, role: '', desk: '' };

// ================= secure phone =================
let call = null,
  ringT = null,
  ringSnd = null;
const quietLine = () => typeof locked === 'function' && locked();
function opsEvent(ev) {
  for (const c of callScript)
    if (c.on === ev && !progress.callsDone.includes(c.id)) setTimeout(() => incoming(c), c.wait * 1000);
}
function incoming(c) {
  if (progress.callsDone.includes(c.id)) return;
  if (person(c.who)?.desk === 'DETAINED') return;
  // during induction only Quill's call rings, so the step and the caller match
  const inducting = progress.induct?.on && c.id !== 'c-induct';
  if (call || quietLine() || document.hidden || inducting) {
    setTimeout(() => incoming(c), 8000);
    return;
  }
  progress.callsDone.push(c.id);
  save();
  call = { c, who: c.who, dir: 'in', st: 'ring', t0: Date.now(), lines: c.lines, i: 0, shown: [], muted: false };
  drawCall();
  if (typeof audioOn !== 'undefined' && audioOn) {
    const r = () => {
      try {
        snd.beep(0.35);
        setTimeout(() => snd.beep(0.35), 450);
      } catch (e) {}
    };
    r();
    ringSnd = setInterval(r, 2600);
  }
  ringT = setTimeout(() => missed(), 25000);
}
function stopRing() {
  clearTimeout(ringT);
  clearInterval(ringSnd);
  ringSnd = null;
}
function missed() {
  if (!call || call.st !== 'ring') return;
  stopRing();
  const c = call.c,
    p = callerOf(call.who);
  logCall('missed', 0);
  if (c && c.vm) {
    progress.vm.unshift({ id: c.id, who: call.who, text: c.vm, at: zNow(), heard: false });
    save();
  }
  pushAlert('SECURE PHONE', `Missed call from ${p.name}${c && c.vm ? ' · voicemail' : ''}`);
  endCall(true);
}
function logCall(st, dur) {
  progress.calls.unshift({ who: call.who, at: zNow(), dur, st, dir: call.dir });
  progress.calls = progress.calls.slice(0, 40);
  save();
  if (typeof logAccess === 'function' && st !== 'missed') logAccess('CALL', 'STE ' + ext(call.who), {});
}
function answer(how) {
  if (!call) return;
  stopRing();
  // no crypto key in the STE (js/kit.js): insert it, or talk on a line that is not secure
  if (!steKey && how !== 'clear') {
    call.st = 'nokey';
    return drawCall();
  }
  if (how === 'clear') {
    call.clear = true;
    progress.infractions.unshift({ at: zNow(), what: 'Classified call on a line that was not secure' });
    logAccess('INFRACTION', 'STE ' + ext(call.who), { src: 'SECURITY OFFICE', flag: 'Call not secure' });
    storyEvent('infraction:' + progress.infractions.length);
  }
  call.st = how === 'clear' ? 'talk' : 'secure';
  if (how === 'clear') {
    call.ts = Date.now();
    drawCall();
    return nextLine();
  }
  drawCall();
  setTimeout(() => {
    if (!call) return;
    call.st = 'talk';
    call.ts = Date.now();
    drawCall();
    nextLine();
  }, 2200);
}
// Each caller keeps one voice. f / m picks from the browser's English voices; anyone not listed gets any.
const callerVoice = {
  quill: 'f',
  voss: 'f',
  petrov: 'f',
  orlov: 'f',
  solenne: 'f',
  dey: 'f',
  ward: 'f',
  kess: 'f',
  varga: 'm',
  rusk: 'm',
  serrin: 'm',
  rhee: 'm',
  fenn: 'm',
  vale: 'm',
  kade: 'm',
  hale: 'm',
  op478: 'm',
  timea: 'f',
  filip: 'm'
};
// Speaks a line; done() runs when it finishes, word(i) as each word starts. Returns false when there is no voice.
// Pre-made voice clips (tools/voices → audio/voice, js/data/voices.js) where a line has one;
// the browser's own speech otherwise. Stage directions in brackets are captions only.
let clipNow = null;
const clipFor = (who, t) => {
  const k = hash(who + '|' + t).toString(36);
  return typeof voiceClips !== 'undefined' && voiceClips[k] ? 'audio/voice/' + k + '.mp3' : '';
};
function stopVoice() {
  try {
    speechSynthesis.cancel();
  } catch (e) {}
  if (clipNow) vox.pause();
  clipNow = null;
}
function speak(t, who, done, word) {
  // same length as t, so the browser's word positions still line up with the caption
  const say = t.replace(/\([^)]*\)|…/g, m => ' '.repeat(m.length));
  if ((call && call.muted) || settings.voice === 'off' || !say.trim()) return false;
  stopVoice();
  const src = clipFor(who, t);
  if (src) {
    const id = (clipNow = {}),
      // the clip will not play: the browser's voice, or failing that, captions at reading pace
      tts = () => {
        if (clipNow !== id) return;
        clipNow = null;
        if (!speakTts(say, who, done, word) && done) setTimeout(done, Math.max(1500, t.length * 62));
      };
    vox.ontimeupdate = word
      ? () => clipNow === id && vox.duration && word(Math.round((t.length * vox.currentTime) / vox.duration))
      : null;
    vox.onended = () => clipNow === id && ((clipNow = null), done && done());
    vox.onerror = tts;
    vox.src = src;
    vox.play().catch(tts);
    return true;
  }
  return speakTts(say, who, done, word);
}
function speakTts(say, who, done, word) {
  if (!snd.voiceOn()) return false;
  try {
    const ghost = who === 'op478',
      u = snd.utter(say, who, callerVoice[who], ghost ? 0.8 : 0.97, ghost ? 0.7 : 1);
    if (done) u.onend = u.onerror = done;
    if (word) u.onboundary = e => e.name !== 'sentence' && word(e.charIndex);
    speechSynthesis.speak(u);
    return true;
  } catch (e) {
    return false;
  }
}
// Captions light up word by word while the voice speaks.
function markSaid(t, i) {
  const p = document.querySelector('#callUI .cu-log p:last-child');
  if (p)
    p.innerHTML = `${p.querySelector('b').outerHTML} <span class="said">${esc(t.slice(0, i))}</span>${esc(t.slice(i))}`;
}
function nextLine() {
  if (!call || call.st !== 'talk') return;
  const L = call.lines[call.i];
  if (!L) {
    setTimeout(() => hangUp(), 1400);
    return;
  }
  call.shown.push(L);
  call.i++;
  drawCall();
  const [who, t] = L,
    at = call.i,
    go = () => call && call.i === at && nextLine();
  // the next line waits for the voice to finish, never cuts it off; the long timer covers browsers that never say done
  if (
    who === 'them' &&
    speak(
      t,
      call.who,
      () => (markSaid(t, t.length), setTimeout(go, 450)),
      i => markSaid(t, i)
    )
  ) {
    markSaid(t, 0);
    setTimeout(go, t.length * 120 + 5000);
  } else setTimeout(go, who === 'you' ? 1300 : Math.max(1900, t.length * 62));
}
function hangUp() {
  if (!call) return;
  if (call.st === 'ring') {
    decline();
    return;
  }
  const dur = call.ts ? Math.round((Date.now() - call.ts) / 1000) : 0;
  logCall(call.dir === 'out' ? 'out' : 'in', dur);
  endCall();
}
function decline() {
  if (!call) return;
  stopRing();
  const c = call.c;
  logCall('declined', 0);
  if (c && c.vm) {
    progress.vm.unshift({ id: c.id, who: call.who, text: c.vm, at: zNow(), heard: false });
    save();
  }
  endCall();
}
function endCall(quick) {
  stopVoice();
  if (call) call.st = 'end';
  drawCall();
  setTimeout(
    () => {
      call = null;
      drawCall();
      refreshApp('phone');
    },
    quick ? 0 : 1200
  );
}
// calling out: a person, a keypad number
function dial(target) {
  if (call) {
    toast('Already on a call.');
    return;
  }
  target = String(target).replace(/\D/g, '') || String(target);
  const st = stage();
  let who = target,
    lines;
  if (dialSpecial[target]) {
    who = target === '478' ? 'op478' : 'ext' + target;
    lines = dialSpecial[target](st).map(t => ['them', t]);
  } else {
    const p = (typeof visiblePeople === 'function' ? visiblePeople() : people).find(
      x => x.id === target || ext(x.id) === target
    );
    if (!p) {
      toast('No such extension.');
      return;
    }
    if (p.desk === 'DETAINED') {
      toast('Extension suspended by the Security Office.');
      return;
    }
    who = p.id;
    lines = callBack[p.id]
      ? callBack[p.id](st).map(t => ['them', t])
      : [
          ['them', `${p.name} is away from the desk.`],
          ['them', 'Leave a message after the tone.'],
          ['you', '(you leave a short message)']
        ];
  }
  call = { c: null, who, dir: 'out', st: 'dial', t0: Date.now(), lines, i: 0, shown: [], muted: false };
  drawCall();
  if (typeof audioOn !== 'undefined' && audioOn)
    try {
      snd.beep(0.6);
    } catch (e) {}
  setTimeout(() => {
    if (call && call.st === 'dial') answer();
  }, 2400);
}
function drawCall() {
  let el = document.getElementById('callUI');
  if (!call) {
    if (el) el.remove();
    document.body.classList.remove('on-call');
    return;
  }
  if (!el) {
    document.body.insertAdjacentHTML(
      'beforeend',
      '<div id="callUI" class="callui" role="dialog" aria-label="Secure call"></div>'
    );
    el = document.getElementById('callUI');
  }
  document.body.classList.add('on-call');
  const p = callerOf(call.who),
    ghost = call.who === 'op478',
    sp = call.who.startsWith('ext');
  const name = sp ? 'EXT ' + call.who.slice(3) : p.name,
    init = ghost
      ? '47'
      : sp
        ? '☎'
        : name
            .replace(/^(Dr\.|Cmdr\.)\s*/, '')
            .split(' ')
            .map(s => s[0])
            .join('')
            .slice(0, 2);
  const stTxt = {
    ring: 'INCOMING SECURE CALL',
    dial: 'CALLING…',
    secure: 'GOING SECURE',
    nokey: 'NO CRYPTO KEY · LINE NOT SECURE',
    talk: call.clear ? 'NOT SECURE · CLEAR LINE' : 'SECURE · TS//SCI',
    end: 'CALL ENDED'
  }[call.st];
  const t = call.ts ? Math.round((Date.now() - call.ts) / 1000) : 0;
  el.className = 'callui st-' + call.st + (ghost ? ' ghost' : '');
  el.innerHTML = `<div class="cu-top"><span>STE · K17-WS-0614</span><b class="cu-sec">${call.st === 'talk' && !call.clear ? '🔒 SECURE' : call.st === 'secure' ? 'KEYING…' : 'CLEAR'}</b></div>
 <div class="cu-who"><span class="cu-face${portraits.includes(call.who) ? ' photo' : ''}"${faceStyle(call.who)}>${esc(init)}</span><div><b>${esc(name)}</b><small>${esc(sp ? 'Directorate line' : p.role || '')}</small><small class="mono">EXT ${esc(sp ? call.who.slice(3) : ext(call.who))}${p.desk && !ghost ? ' · ' + esc(p.desk) : ''}</small></div></div>
 <div class="cu-state"><span>${stTxt}</span>${call.st === 'talk' ? `<span class="mono cu-t" data-t0="${call.ts}">${mmss(t)}</span>` : ''}${call.st === 'secure' ? '<i class="cu-bar"><i></i></i>' : ''}</div>
 ${call.shown.length ? `<div class="cu-log">${call.shown.map(([w, x]) => `<p class="${w}"><b>${w === 'you' ? 'YOU' : esc(ghost ? '47-8' : name.split(' ').pop().toUpperCase())}</b> ${esc(x)}</p>`).join('')}</div>` : ''}
 <div class="cu-btns">${call.st === 'nokey' ? '<button class="cu-no" data-callact="clear">Talk unsecured</button><button class="cu-yes" data-callact="key">🔑 Insert key</button>' : call.st === 'ring' ? '<button class="cu-no" data-callact="decline">Decline</button><button class="cu-yes" data-callact="answer">Answer</button>' : call.st === 'end' ? '' : `<button class="cu-mute${call.muted ? ' on' : ''}" data-callact="mute">${call.muted ? 'Voice off' : 'Voice on'}</button><button class="cu-no" data-callact="end">End call</button>`}</div>`;
  const log = el.querySelector('.cu-log');
  if (log) log.scrollTop = log.scrollHeight;
}
every(() => {
  const t = document.querySelector('#callUI .cu-t');
  if (t && call && call.ts) t.textContent = mmss((Date.now() - call.ts) / 1000);
}, 1000);
document.addEventListener(
  'click',
  e => {
    const b = e.target.closest('[data-callact],[data-call],[data-dial],[data-vm],[data-ptab]');
    if (!b) return;
    e.stopPropagation();
    if (b.dataset.callact) {
      const a = b.dataset.callact;
      if (a === 'answer') answer();
      else if (a === 'key') {
        steKey = true;
        answer();
      } else if (a === 'clear') answer('clear');
      else if (a === 'decline') decline();
      else if (a === 'end') hangUp();
      else if (a === 'mute') {
        call.muted = !call.muted;
        if (call.muted) stopVoice();
        drawCall();
      }
      return;
    }
    if (b.dataset.call) {
      dial(b.dataset.call);
      return;
    }
    if (b.dataset.dial !== undefined) {
      const d = b.closest('.window')?.querySelector('.kp-num');
      if (!d) return;
      const k = b.dataset.dial;
      if (k === 'go') {
        if (d.textContent) dial(d.textContent);
      } else if (k === 'del') d.textContent = d.textContent.slice(0, -1);
      else if (d.textContent.length < 8) d.textContent += k;
      return;
    }
    if (b.dataset.vm) {
      const v = progress.vm[+b.dataset.vm];
      if (v) {
        v.heard = true;
        save();
        speak(v.text, v.who);
        refreshApp('phone');
      }
      return;
    }
    if (b.dataset.ptab) {
      phoneTab = b.dataset.ptab;
      refreshApp('phone');
    }
  },
  true
);

let phoneTab = 'recent';
function phoneApp() {
  const unheard = progress.vm.filter(v => !v.heard).length,
    miss = progress.calls.filter(c => c.st === 'missed').length;
  const tabs = `<div class="toolbar apptabs">${[
    ['recent', 'Recent' + (miss ? ` (${miss} missed)` : '')],
    ['contacts', 'Contacts'],
    ['keypad', 'Keypad'],
    ['vm', 'Voicemail' + (unheard ? ` (${unheard})` : '')]
  ]
    .map(([k, n]) => `<button data-ptab="${k}" class="${phoneTab === k ? 'on' : ''}">${n}</button>`)
    .join(
      ''
    )}<button data-stekey class="${steKey ? 'on' : ''}">🔑 Crypto key: ${steKey ? 'in' : 'out'}</button><span class="muted">STE · secure to TS//SCI · ext ${ext('me')}</span></div>`;
  let body = '';
  if (phoneTab === 'recent')
    body = progress.calls.length
      ? `<div class="ph-list">${progress.calls
          .map(c => {
            const p = callerOf(c.who),
              nm = c.who.startsWith('ext') ? 'Ext ' + c.who.slice(3) : p.name;
            return `<div class="ph-row ${c.st}"><i class="ph-ic">${c.st === 'missed' ? '✕' : c.dir === 'out' ? '↗' : '↙'}</i><div><b>${esc(nm)}</b><small>${c.st === 'missed' ? 'Missed' : c.st === 'declined' ? 'Declined' : c.dir === 'out' ? 'Outgoing' : 'Incoming'} · ${esc(c.at)}${c.dur ? ' · ' + mmss(c.dur) : ''}</small></div>${c.who === 'op478' || c.who.startsWith('ext') ? '' : `<button data-call="${esc(c.who)}">Call</button>`}</div>`;
          })
          .join('')}</div>`
      : '<p class="muted">No calls yet. Staff call this terminal when they need you.</p>';
  if (phoneTab === 'contacts')
    body = `<div class="ph-list">${(typeof visiblePeople === 'function' ? visiblePeople() : people)
      .filter(p => !p.self && p.id !== 'op478')
      .map(
        p =>
          `<div class="ph-row"><i class="ph-av">${esc(
            p.name
              .replace(/^(Dr\.|Cmdr\.)\s*/, '')
              .split(' ')
              .map(s => s[0])
              .join('')
              .slice(0, 2)
          )}</i><div><b>${esc(p.name)}</b><small>${esc(p.desk)} · ext ${ext(p.id)}</small></div><button data-call="${p.id}">Call</button></div>`
      )
      .join('')}</div>`;
  if (phoneTab === 'keypad')
    body = `<div class="kp"><div class="kp-num" aria-live="polite"></div><div class="kp-keys">${['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'].map(k => `<button data-dial="${k}">${k}</button>`).join('')}</div><div class="kp-row"><button class="kp-del" data-dial="del" aria-label="Delete">⌫</button><button class="kp-go" data-dial="go">Call</button></div><p class="muted small">Dial a four-digit extension. The Security Office is 4414.</p></div>`;
  if (phoneTab === 'vm')
    body = progress.vm.length
      ? `<div class="ph-list">${progress.vm
          .map((v, i) => {
            const p = callerOf(v.who);
            return `<div class="ph-vm${v.heard ? '' : ' new'}"><div class="ph-vmh"><b>${esc(p.name)}</b><small>${esc(v.at)}</small><button data-vm="${i}">▶ Play</button></div><p>${esc(v.text)}</p></div>`;
          })
          .join('')}</div>`
      : '<p class="muted">No voicemail.</p>';
  return `<div class="pad">${header('COMMUNICATIONS / STE', 'Secure Phone')}${tabs}${body}</div>`;
}

// ================= printing & burn bags =================
let printTab = 'tray';
function printRecord(id) {
  const f = findFile(id);
  if (!f) return;
  const m = marking(f);
  if (printRules.noCopy.includes(m.css)) {
    toast('EYES ONLY / ORCON: NO COPIES. PRINT REFUSED.');
    logAccess('PRINT DENIED', f.id, { flag: 'No copies allowed on this marking' });
    return;
  }
  const n = 'PRN-' + (4101 + progress.prints.length);
  progress.prints.unshift({
    n,
    rec: f.id,
    title: f.title,
    css: m.css,
    banner: m.banner,
    at: zNow(),
    t: Date.now(),
    st: 'tray'
  });
  ghostPrint(progress.prints[0]);
  save();
  logAccess('PRINT', f.id, {});
  toast(`PRINTING ${f.id} ON ${printRules.printer} · ${n}`);
  if (typeof audioOn !== 'undefined' && audioOn)
    try {
      [0, 180, 360].forEach(t => setTimeout(() => snd.beep(0.05), t));
    } catch (e) {}
  setTimeout(() => {
    pushAlert('PRINTER ' + printRules.printer, `${n} (${f.id}) is in the tray. Collect it.`);
    refreshApp('printer');
  }, 2500);
  refreshApp('printer');
}
const canShred = p => printRules.shredMax.includes(p.css);
function paperAct(n, a) {
  const p = progress.prints.find(x => x.n === n);
  if (!p) return;
  if (a === 'collect' || a === 'out') p.st = 'desk';
  if (a === 'safe') {
    if (!progress.safe.open) return toast(`OPEN ${SAFE.id} FIRST (SAFE TAB).`);
    p.st = 'safe';
  }
  if (a === 'shred') {
    if (!canShred(p)) {
      toast('THE SHREDDER IS APPROVED TO SECRET. USE THE BURN BAG.');
      return;
    }
    p.st = 'shred';
    p.done = zNow();
    logAccess('DESTROY', p.rec, { src: 'SHREDDER K17-SH-1' });
  }
  if (a === 'bag') {
    let b = openBag();
    if (!b) {
      b = { id: 'BB-' + (7701 + progress.bags.length), sealed: false };
      progress.bags.unshift(b);
    }
    p.st = 'bag';
    p.bag = b.id;
  }
  save();
  refreshApp('printer');
}
function sealBag() {
  const b = openBag();
  if (!b) return;
  const items = progress.prints.filter(p => p.st === 'bag' && p.bag === b.id);
  if (!items.length) {
    toast('The bag is empty.');
    return;
  }
  b.sealed = true;
  b.at = zNow();
  b.burnAt = Date.now() + 90000;
  save();
  logAccess('SEAL', b.id, { src: 'BURN BAG' });
  toast(`${b.id} SEALED · F. DVOŘÁK COLLECTS IT IN 01:30`);
  refreshApp('printer');
}
function burnTick() {
  let ch = false;
  for (const b of progress.bags)
    if (b.sealed && !b.done && Date.now() >= b.burnAt) {
      b.done = zNow();
      ch = true;
      for (const p of progress.prints)
        if (p.bag === b.id && p.st === 'bag') {
          p.st = 'burned';
          p.done = b.done;
        }
      pushAlert(
        'BURN RUN',
        `${b.id} collected by F. Dvořák, Document Control, and destroyed. Certificate filed with the Security Office.`
      );
      logAccess('DESTROY', b.id, { src: 'DOCUMENT CONTROL', u: 'filip' });
    }
  if (ch) {
    save();
    refreshApp('printer');
  } else {
    const w = windows.get('printer');
    w?.querySelectorAll('[data-burnat]').forEach(x => (x.textContent = mmss((+x.dataset.burnat - Date.now()) / 1000)));
  }
}
every(burnTick, 1000);
function printerApp() {
  const out = printsOut(),
    bag = openBag(),
    inBag = bag ? progress.prints.filter(p => p.st === 'bag' && p.bag === bag.id) : [];
  const tabs = `<div class="toolbar apptabs">${[
    ['tray', 'Tray & desk' + (out ? ` (${progress.prints.filter(p => OUT_ST.includes(p.st)).length})` : '')],
    ['bag', 'Burn bag' + (inBag.length ? ` (${inBag.length})` : '')],
    ['safe', 'Safe' + (progress.safe.open ? ' (open)' : '')],
    ['ledger', 'Ledger']
  ]
    .map(([k, n]) => `<button data-prtab="${k}" class="${printTab === k ? 'on' : ''}">${n}</button>`)
    .join(
      ''
    )}<span class="muted">${printRules.printer} · accredited ${printRules.accredited} · ${out ? out + ' out of a container' : 'all paper accounted for'}</span></div>`;
  const sheet = p => {
    const blue = blueOn.has(p.n);
    return `<div class="paper${blue ? ' blue' : ''}"><div class="paper-cls cls-${p.css}">${esc(p.banner)}</div><b>${esc(p.rec)}</b><span>${esc(p.title)}</span><small>${esc(p.n)} · printed ${esc(p.at)}${p.ghost ? ' · printer not recorded' : ''}</small>${dotsSvg(p)}${
      blue
        ? `<em class="mic-key">Columns: minute · hour · day · month · year · serial · serial. Dot rows are worth 64, 32, 16, 8, 4, 2, 1.</em>${p.ghost ? (progress.ghostSolved ? '<p class="green small">Serial 04-11. Not on the K-17 printer inventory.</p>' : '<form class="ghost-form"><input placeholder="Printer serial from the dots" aria-label="Printer serial"><button>Check</button><small></small></form>') : ''}`
        : ''
    }</div>`;
  };
  let body = '';
  if (printTab === 'tray') {
    const list = progress.prints.filter(p => OUT_ST.includes(p.st));
    body = `<div class="toolbar"><button data-career>🖨 Print your career record</button></div><p class="muted small">Print from any record (Print in its toolbar). Collect from the tray, then shred (SECRET and below) or put it in the burn bag (anything). <b>Lock with paper out and it is an infraction.</b></p>${list.length ? `<div class="papers">${list.map(p => `<div class="paper-card ps-${p.st}">${sheet(p)}<div class="paper-btns"><button data-blue="${p.n}">${blueOn.has(p.n) ? 'Normal light' : 'Blue light'}</button>${p.st === 'tray' ? `<span class="muted small">In the tray</span><button data-paper="${p.n}" data-pa="collect">Collect</button>` : `<button data-paper="${p.n}" data-pa="shred"${canShred(p) ? '' : ` disabled title="TOP SECRET: burn bag only"`}>Shred</button><button data-paper="${p.n}" data-pa="bag">Burn bag</button><button data-paper="${p.n}" data-pa="safe">Safe</button>`}</div></div>`).join('')}</div>` : '<p class="muted">The tray is empty and nothing is on the desk.</p>'}`;
  }
  if (printTab === 'bag') {
    const sealed = progress.bags.filter(b => b.sealed && !b.done);
    body = `<div class="bagbox"><div class="bag-open"><b>${bag ? esc(bag.id) : 'No bag open'}</b><small>${inBag.length} item${inBag.length === 1 ? '' : 's'} · unsealed</small>${inBag.map(p => `<div class="bag-item"><i class="cls-${p.css}"></i>${esc(p.n)} · ${esc(p.rec)}</div>`).join('')}${inBag.length ? '<button class="action" data-seal="1">Seal bag for the burn run</button>' : ''}</div>
  ${sealed.map(b => `<div class="bag-sealed"><b>${esc(b.id)} · SEALED ${esc(b.at)}</b><small>Burn run in <span class="mono" data-burnat="${b.burnAt}">${mmss((b.burnAt - Date.now()) / 1000)}</span></small></div>`).join('')}</div><p class="muted small">A sealed bag is collected for the next burn run and destroyed. An open bag counts as paper out when you lock.</p>`;
  }
  if (printTab === 'safe') body = safeHtml();
  if (printTab === 'ledger')
    body = progress.prints.length
      ? `<div class="archive-list"><table><thead><tr><th>Printout</th><th>Record</th><th>Marking</th><th>Printed</th><th>Status</th></tr></thead><tbody>${progress.prints.map(p => `<tr><td class="mono">${esc(p.n)}</td><td><button class="archive-id" data-file="${esc(p.rec)}">${esc(p.rec)}</button></td><td><i class="cls-tag cls-${p.css}">${esc(p.banner.split('//')[0])}</i></td><td>${esc(p.at)}</td><td>${{ tray: 'In tray', desk: 'On desk', bag: 'Burn bag ' + (p.bag || ''), shred: 'Shredded ' + (p.done || ''), burned: 'Burned ' + (p.done || ''), safe: 'In ' + SAFE.id }[p.st]}</td></tr>`).join('')}</tbody></table></div><h3>Infractions</h3>${progress.infractions.length ? progress.infractions.map(x => `<div class="infr"><b>${esc(x.at)}</b> ${esc(x.what)}</div>`).join('') : '<p class="muted">None on file.</p>'}`
      : '<p class="muted">Nothing printed this session.</p>';
  return `<div class="pad">${header('SECURITY / DOCUMENT CONTROL', 'Print & Burn')}${tabs}${body}</div>`;
}
document.addEventListener(
  'click',
  e => {
    const b = e.target.closest('[data-print],[data-paper],[data-seal],[data-prtab]');
    if (!b) return;
    e.stopPropagation();
    if (b.dataset.print) {
      printRecord(b.dataset.print);
      return;
    }
    if (b.dataset.paper) {
      paperAct(b.dataset.paper, b.dataset.pa);
      return;
    }
    if (b.dataset.seal) {
      sealBag();
      return;
    }
    if (b.dataset.prtab) {
      printTab = b.dataset.prtab;
      refreshApp('printer');
    }
  },
  true
);
// locking with paper out is an infraction
let infrPending = null;
function checkPaper() {
  const bag = openBag(),
    out = progress.prints.filter(isOut),
    bagged = bag ? progress.prints.filter(p => p.st === 'bag' && p.bag === bag.id) : [];
  if (!out.length && !bagged.length) return;
  const what = [
    out.length
      ? `${out.length} printout${out.length > 1 ? 's' : ''} (${out.map(p => p.n).join(', ')}) left ${out.some(p => p.st === 'safe') ? `in open container ${SAFE.id}` : out.some(p => p.st === 'tray') ? 'in the tray or on the desk' : 'on the desk'}`
      : '',
    bagged.length ? `burn bag ${bag.id} left unsealed` : ''
  ]
    .filter(Boolean)
    .join('; ');
  progress.infractions.unshift({ at: zNow(), what });
  save();
  logAccess('INFRACTION', out[0] ? out[0].n : bag.id, {
    src: 'SECURITY OFFICE',
    flag: 'Classified paper out of a container at lock'
  });
  infrPending = what;
}
window.addEventListener('load', () => {
  const l = document.getElementById('lockscreen');
  if (!l) return;
  let was = getComputedStyle(l).display !== 'none';
  new MutationObserver(() => {
    const now = getComputedStyle(l).display !== 'none';
    if (now && !was) checkPaper();
    if (!now && was && infrPending) {
      const w = infrPending;
      infrPending = null;
      setTimeout(() => {
        pushAlert('SECURITY OFFICE', 'Security infraction: ' + w + '.');
        storyEvent('paper');
        storyEvent('infraction:' + progress.infractions.length);
      }, 1500);
    }
    was = now;
  }).observe(l, { attributes: true, attributeFilter: ['style', 'class'] });
});

// ================= live ops wall (Global Ops Map) =================
let mapMode = 'wall',
  mapSel = '';
const PASS_SITE = { 'VANTA-3': 'VANTA', 'SITE K-17': 'K-17', 'NORTH RELAY': 'NORTH', 'NIGHTGLASS AREA': 'NG' };
const LINK_ENDS = { k12: ['K-17', 'K-12'], vanta: ['K-17', 'VANTA'], relay: ['K-17', 'NORTH'], ch03: ['NORTH', 'NG'] };
const ALARM_SITE = { cool: 'K-17', door: 'K-17', sl4: 'K-17', gps: 'K-17', link: 'VANTA', ch03: 'NG' };
const placeById = id => places.find(p => p.id === id);
// a satellite flies a sine-shaped ground track and is over its site at mid-pass
function satPos(p, t = simT()) {
  const s = placeById(PASS_SITE[p.site]);
  if (!s) return null;
  const u = ((((t - p.phase) % p.every) + p.every) % p.every) / p.every;
  let x = s.x + (u - p.len / (2 * p.every)) * 100;
  x = ((x % 100) + 100) % 100;
  const y = s.y + 16 * Math.sin((2 * Math.PI * (x - s.x)) / 100);
  return [x, Math.max(3, Math.min(97, y))];
}
function trackPath(p) {
  const s = placeById(PASS_SITE[p.site]);
  if (!s) return '';
  let d = '',
    prev = null;
  for (let x = 0; x <= 100; x += 2) {
    const y = Math.max(3, Math.min(97, s.y + 16 * Math.sin((2 * Math.PI * (x - s.x)) / 100)));
    d += (prev === null ? 'M' : 'L') + x + ' ' + y.toFixed(2) + ' ';
    prev = x;
  }
  return d;
}
function wallLinks() {
  return simLinks
    .map(l => {
      const [a, b] = LINK_ENDS[l.id] || [],
        A = placeById(a),
        B = placeById(b);
      if (!A || !B) return '';
      const live = linkLive(l),
        gap = airGap(l);
      const v = sim.traffic[l.id] ? sim.traffic[l.id].at(-1) : 0,
        sp = live ? Math.max(0.4, 2.6 - (v / (l.base * 1.2)) * 2) : 0;
      return `<path class="ow-link${live ? '' : ' idle'}${gap ? ' gap' : ''}" d="M${A.x} ${A.y} L${B.x} ${B.y}" style="animation-duration:${sp.toFixed(2)}s"/>`;
    })
    .join('');
}
function wallSats() {
  return simPasses
    .map((p, i) => {
      const xy = satPos(p);
      if (!xy) return '';
      const s = passState(p);
      return `<div class="ow-sat${s.on ? ' on' : ''}" data-sat="${i}" style="left:${xy[0]}%;top:${xy[1]}%"><i></i><span>${esc(p.sat)}${s.on ? ' · IN VIEW' : ''}</span></div>`;
    })
    .join('');
}
function wallSide() {
  const a = sim.alarm,
    st = placeById(mapSel);
  return `${a ? `<div class="ow-alarm lv-${a.level.toLowerCase()}"><b>ALARM / ${esc(a.level)}</b><span>${esc(a.title)}</span><small>${esc(a.text)}</small></div>` : ''}
 ${
   st
     ? `<div class="ow-site"><div class="label">${esc(st.type.toUpperCase())}</div><b>${esc(st.name)}</b><p class="small">${esc(st.desc)}</p>${st.records
         .filter(r => findFile(r))
         .slice(0, 4)
         .map(r => `<button class="rec-link" data-file="${r}">${r}</button>`)
         .join(' ')}${st.photo ? ` <button class="rec-link" data-photo="${st.photo}">Imagery</button>` : ''}</div>`
     : ''
 }
 <h4>PASSES</h4>${simPasses
   .map(p => {
     const s = passState(p);
     return `<div class="ow-row${s.on ? ' on' : ''}"><b>${esc(p.sat)}</b><span>${esc(p.site)}</span><em>${s.on ? 'LOS ' + mmss(s.left) : 'AOS ' + mmss(s.next)}</em></div>`;
   })
   .join('')}
 <h4>LINKS</h4>${simLinks.map(l => `<div class="ow-row${linkLive(l) ? '' : ' idle'}"><b>${esc(l.name)}</b><em>${esc(linkVal(l))}</em></div>`).join('')}
 <h4>LATEST</h4>${
   sim.log
     .slice(0, 4)
     .map(e => `<div class="ow-ev"><small>${esc(e.at)}</small> <b>${esc(e.desk)}</b> ${esc(e.text)}</div>`)
     .join('') || '<p class="muted small">Quiet.</p>'
 }`;
}
function opsWallHtml() {
  const a = sim.alarm,
    asite = a && ALARM_SITE[a.id],
    [c, cw] = condition();
  return `<div class="opswall"><div class="ow-stage"><div class="opsmap ow-map"><img src="img/world-map.jpg" alt="Theatre map"><svg viewBox="0 0 100 100" preserveAspectRatio="none" class="ow-svg">${simPasses.map(p => `<path class="ow-track" d="${trackPath(p)}"/>`).join('')}<g class="ow-links">${wallLinks()}</g></svg>
 ${places.map(p => `<button class="pin pin-${p.type.toLowerCase()}${p.id === mapSel ? ' on' : ''}${p.id === asite ? ' alarm' : ''}${p.id === 'NG' && stage() >= 3 ? ' pulse' : ''}" data-wplace="${p.id}" style="left:${p.x}%;top:${p.y}%" aria-label="${esc(p.name)}"><i></i><span>${esc(p.name)}</span></button>`).join('')}
 <div class="ow-sats">${wallSats()}</div>
 <div class="ow-hud tl"><small>ZULU</small><b class="ow-clock">${time()}</b></div><div class="ow-hud tr"><small>CONDITION</small><b class="cond-${c}">${c} ${cw}</b></div>
 ${a ? `<div class="ow-hud bl alarm lv-${a.level.toLowerCase()}">● ${esc(a.level)} · ${esc(a.title)}</div>` : ''}</div></div>
 <aside class="ow-side">${wallSide()}</aside></div>`;
}
const mapAppSites = mapApp;
mapApp = function (sel = '') {
  const tools = `<div class="toolbar ow-tools"><button data-mapmode="wall" class="${mapMode === 'wall' ? 'on' : ''}">● Live wall</button><button data-mapmode="sites" class="${mapMode === 'sites' ? 'on' : ''}">Sites & records</button><span class="muted">${mapMode === 'wall' ? 'Satellites, links and alarms in real time' : 'Select a site for its records'}</span></div>`;
  if (mapMode === 'sites')
    return mapAppSites(sel).replace('<div class="map-layout">', tools + '<div class="map-layout">');
  return `<div class="pad ow-pad">${header('OPERATIONS / BLACK NETWORK', 'Global Ops Map')}${tools}${opsWallHtml()}</div>`;
};
document.addEventListener(
  'click',
  e => {
    const b = e.target.closest('[data-mapmode],[data-wplace]');
    if (!b) return;
    e.stopPropagation();
    if (b.dataset.mapmode) {
      mapMode = b.dataset.mapmode;
      refreshApp('map');
      return;
    }
    mapSel = mapSel === b.dataset.wplace ? '' : b.dataset.wplace;
    refreshApp('map');
  },
  true
);
// once a second: move the satellites, refresh the side panel and the clock; redraw when an alarm starts or ends
let owAlarm = null;
every(() => {
  const w = windows.get('map');
  if (!w || mapMode !== 'wall' || w.classList.contains('min') || document.hidden) return;
  const al = sim.alarm ? sim.alarm.id : null;
  if (al !== owAlarm) {
    owAlarm = al;
    refreshApp('map');
    return;
  }
  w.querySelectorAll('.ow-sat').forEach(el => {
    const p = simPasses[+el.dataset.sat],
      xy = satPos(p);
    if (!xy) return;
    const s = passState(p);
    if (Math.abs(parseFloat(el.style.left) - xy[0]) > 20) el.style.transition = 'none';
    else el.style.transition = '';
    el.style.left = xy[0] + '%';
    el.style.top = xy[1] + '%';
    el.classList.toggle('on', s.on);
    el.querySelector('span').textContent = p.sat + (s.on ? ' · IN VIEW' : '');
  });
  const g = w.querySelector('.ow-links');
  if (g) g.innerHTML = wallLinks();
  const side = w.querySelector('.ow-side');
  if (side) side.innerHTML = wallSide();
  const ck = w.querySelector('.ow-clock');
  if (ck) ck.textContent = time();
}, 1000);

// ================= hooks =================
{
  const se = storyEvent;
  storyEvent = function (ev, again) {
    se(ev, again); // again: a replay after reload, not logged twice
    try {
      opsEvent(ev);
    } catch (e) {}
  };
}
