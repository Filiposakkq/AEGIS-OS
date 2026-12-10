// Extra apps: Image Compare, Evidence Board, Case File (progress and rank), the Morse pad in Signal Intercept,
// AEGIS-9's step-by-step hints and "install as an app". Data lives in js/data/extras.js.
// Loaded after js/story.js and before js/app.js; app.js helpers (esc, toast, findFile…) are only used when called.

Object.assign(
  progress,
  { seen: [], finds: [], pins: [], links: [], theories: [], hints: {}, rank: 0 },
  { ...progress }
);
// Redraw an app in place. Unchanged content is left alone (no flicker), and every scrolled list inside it keeps
// its place: only the body itself survives innerHTML, so inner panes are matched by class and order.
const refreshApp = id => {
  const w = windows.get(id);
  if (!w) return;
  const body = w.querySelector('.body'),
    html = content(id);
  if (html === w._html) return;
  w._html = html;
  const key = e => e.tagName + (e.classList[0] ? '.' + CSS.escape(e.classList[0]) : ''),
    kept = [...body.querySelectorAll('*')]
      .filter(e => e.scrollTop || e.scrollLeft)
      .map(e => [key(e), [...body.querySelectorAll(key(e))].indexOf(e), e.scrollTop, e.scrollLeft]);
  body.innerHTML = html;
  for (const [k, i, t, l] of kept) {
    const e = body.querySelectorAll(k)[i];
    if (e) ((e.scrollTop = t), (e.scrollLeft = l));
  }
  if (typeof afterRender === 'function') afterRender(w);
};
const isRecord = id => !!(data.find(f => f.id === id) || sealedRec(id));

// Called by storyEvent() in js/story.js for every event
function extraEvent(ev) {
  if (ev.startsWith('open:')) {
    const id = ev.slice(5);
    if (isRecord(id) && !progress.seen.includes(id)) {
      progress.seen.push(id);
      save();
      checkRank();
    }
  }
  if (ev.startsWith('unlock:')) setTimeout(checkRank, 50);
}

// ---------- Case File: score, rank, review memos ----------
const casesWon = () => Object.values(progress.cases || {}).filter(c => c.ok === 'yes').length;
const score = () =>
  progress.seen.length +
  stage() * 15 +
  progress.finds.length * 8 +
  progress.theories.length * 12 +
  casesWon() * 10 +
  ['radar', 'site', 'out', 'cmd', 'kes'].reduce((s, k) => s + Math.min(40, (progress[k]?.ok || 0) * 2), 0);
// the same rule in words, for the Case File and Mission Control
const SCORE_RULE =
  '1 point per record read, 15 per sealed record, 8 per image finding, 12 per board theory, 10 per case accepted, and 2 per right call on a station (up to 40 per station).';
// what rank i needs: [text, met] for each requirement
function rankNeed(i) {
  const k = ranks[i],
    s = score(),
    t = (progress.theories || []).length;
  return [
    [`${k.at} points${s < k.at ? ` (you have ${s})` : ''}`, s >= k.at],
    k.sealed && [
      k.sealed === sealed.length
        ? 'all sealed records restored'
        : `${k.sealed} sealed record${k.sealed > 1 ? 's' : ''} restored`,
      stage() >= k.sealed
    ],
    k.theories && [`${k.theories} board theory proven`, t >= k.theories]
  ].filter(Boolean);
}
const rankNeedTxt = i =>
  rankNeed(i)
    .map(([t, m]) => (m ? '✓ ' : '') + t)
    .join(' · ');
function rankNow() {
  let r = 0;
  ranks.forEach((k, i) => {
    if (rankNeed(i).every(([, m]) => m)) r = i;
  });
  return r;
}
function checkRank() {
  const r = rankNow();
  if (r > progress.rank) {
    progress.rank = r;
    save();
    pushAlert('CASE RANK', `Promoted to ${ranks[r].name}. A review memo is in your Case File.`);
    promote('rank', r);
  }
  refreshApp('casefile');
}
// the case so far, from the Evidence Board
function caseSoFar() {
  const done = theories.filter(t => progress.theories.includes(t.id)),
    n = progress.pins.length;
  const kinds = ['record', 'person', 'place', 'photo', 'note', 'ev']
    .map(k => [
      k,
      progress.pins.filter(p => (p.id.match(/^(person|place|photo|note|ev):/) || [, 'record'])[1] === k).length
    ])
    .filter(x => x[1]);
  return `<h3>The case so far</h3><div class="case-sofar">${done.length ? done.map(t => `<div class="cs-item"><b>✓ ${esc(t.name)}</b><small>${esc(t.ask)} · ${t.links.map(([a, b]) => esc(a) + ' ↔ ' + esc(b)).join(', ')}</small></div>`).join('') : '<p class="muted small">No theory confirmed yet. Tie records together on the Evidence Board.</p>'}
 <div class="cs-wall"><span>${n ? `${n} cards on the board (${kinds.map(([k, c]) => c + ' ' + (k === 'ev' ? 'evidence' : c > 1 ? (k === 'person' ? 'people' : k + 's') : k)).join(', ')}) · ${progress.links.length} string${progress.links.length === 1 ? '' : 's'}` : 'The Evidence Board is empty.'}</span><button class="action" data-open="board">Open the board</button></div></div>`;
}
function caseApp() {
  const r = progress.rank,
    next = ranks[r + 1],
    s = score(),
    total = data.length + sealed.length;
  const bar = (n, of) =>
    `<span class="case-bar"><i style="width:${Math.min(100, Math.round((n / of) * 100))}%"></i></span>`;
  const row = (k, n, of, app) =>
    `<tr><th>${k}</th><td>${bar(n, of)}</td><td>${n} / ${of}</td><td>${app ? `<button class="action" data-open="${app}">Open</button>` : ''}</td></tr>`;
  return `<div class="pad">${header('REVIEW / REFERENCE SESSION A-7742-06', 'Case File')}
 <div class="case-rank"><div><div class="label">CASE RANK</div><b>${ranks[r].name}</b></div><div class="muted">${next ? `Next: ${next.name}: ${rankNeedTxt(r + 1)}` : 'Highest rank reached'}<br>Score ${s}</div></div>
 <table class="case-table">${row('Records read', progress.seen.filter(isRecord).length, total, 'archive')}${row('Sealed records restored', stage(), sealed.length, 'internal')}${row('Image findings', progress.finds.length, comparePairs.length, 'compare')}${row('Board theories', progress.theories.length, theories.length, 'board')}${row('Cases accepted', casesWon(), boardCases.length, 'board')}</table>
 ${caseSoFar()}
 ${typeof incLogHtml === 'function' ? incLogHtml() : ''}
 <p class="muted">Points: ${SCORE_RULE}</p>
 ${typeof clearanceHtml === 'function' ? clearanceHtml() : ''}
 <h3>Review memos</h3>${ranks
   .slice(1)
   .map((k, i) =>
     i + 1 <= r
       ? `<div class="memo"><b>MEMO ${i + 1} / ${k.name}</b><p>${esc(k.memo)}</p></div>`
       : `<div class="memo locked"><b>MEMO ${i + 1}</b><p>Unlocks at ${k.name}.</p></div>`
   )
   .join('')}
 <h3>Install</h3><p class="muted">${installPrompt ? 'Install AEGIS OS as an app on this device.' : "When AEGIS OS is hosted on a website, it can be installed: on Android or desktop use the browser's Install button; on iPhone tap Share → Add to Home Screen."}</p>${installPrompt ? '<button class="action" data-xa="install">Install as app</button>' : ''}</div>`;
}

// ---------- Image Compare ----------
let cmpPair = comparePairs[0].id,
  cmpMode = 'blink';
function compareApp() {
  const p = comparePairs.find(x => x.id === cmpPair),
    found = progress.finds.includes(p.id),
    [l, t, w, h] = p.spot;
  return `<div class="pad">${header('IMAGERY / CHANGE DETECTION', 'Image Compare')}<p class="muted">Flip between two frames to see what changed. When you spot it, tap that place on the image to log a finding.</p>
 <div class="toolbar cmp-pairs">${comparePairs.map(x => `<button data-xa="cmp-pair" data-id="${x.id}" class="${x.id === p.id ? 'on' : ''}">${progress.finds.includes(x.id) ? '✓ ' : ''}${esc(x.name)}</button>`).join('')}</div>
 <div class="cmp-ask"><b>${esc(p.name.toUpperCase())}</b> — ${esc(p.ask)}</div>
 <div class="toolbar cmp-modes">${[
   ['blink', 'Blink'],
   ['slide', 'Slider'],
   ['diff', 'Difference']
 ]
   .map(([m, n]) => `<button data-xa="cmp-mode" data-id="${m}" class="${m === cmpMode ? 'on' : ''}">${n}</button>`)
   .join(
     ''
   )}<span class="cmp-which">${cmpMode === 'blink' ? 'FRAME A' : cmpMode === 'slide' ? 'A ◂ ▸ B' : 'CHANGES SHOW BRIGHT'}</span></div>
 <div class="cmp-stage mode-${cmpMode}" style="--cut:50%"><img class="cmp-a" src="${pic(p.a)}" alt="Frame A" draggable="false"><img class="cmp-b" src="${pic(p.b)}" alt="Frame B" draggable="false">${found ? `<i class="cmp-mark" style="left:${l}%;top:${t}%;width:${w}%;height:${h}%"></i>` : ''}</div>
 ${cmpMode === 'slide' ? '<input type="range" class="cmp-range" min="0" max="100" value="50" aria-label="Slider position">' : ''}
 <div class="winbox cmp-result">${found ? `<div class="label green">FINDING LOGGED</div><p>${esc(p.find)}</p><button class="action" data-file="${p.file}">Open ${p.file}</button>` : '<p class="muted">No finding logged for this pair yet.</p>'}</div>
 <p class="muted">Findings logged: ${progress.finds.length} / ${comparePairs.length}</p></div>`;
}
every(
  () =>
    document.querySelectorAll('.cmp-stage.mode-blink').forEach(s => {
      s.classList.toggle('show-b');
      const k = s.parentElement.querySelector('.cmp-which');
      if (k) k.textContent = s.classList.contains('show-b') ? 'FRAME B' : 'FRAME A';
    }),
  750
);
function compareTap(stage, e) {
  const r = stage.getBoundingClientRect(),
    x = ((e.clientX - r.left) / r.width) * 100,
    y = ((e.clientY - r.top) / r.height) * 100;
  const p = comparePairs.find(q => q.id === cmpPair),
    [l, t, w, h] = p.spot;
  const m = document.createElement('i');
  m.className = 'cmp-ping';
  m.style.left = x + '%';
  m.style.top = y + '%';
  stage.append(m);
  setTimeout(() => m.remove(), 700);
  if (progress.finds.includes(p.id)) return;
  if (x >= l && x <= l + w && y >= t && y <= t + h) {
    progress.finds.push(p.id);
    save();
    toast('FINDING LOGGED');
    ping(880, 0.08, 0.02);
    refreshApp('compare');
    checkRank();
  } else toast('Nothing unusual logged there. Keep comparing.');
}

// ---------- Morse pad (Signal Intercept) ----------
const MORSE = snd.MORSE; // same table the player keys with (letters and digits)
const FROM_MORSE = Object.fromEntries(Object.entries(MORSE).map(([k, v]) => [v, k]));
function morsePad() {
  return `<div class="winbox morse"><div class="label">MORSE PAD</div><p class="muted">Tap · for a short pulse and − for a long one. Tap “next letter” after each letter.</p><div class="morse-out" data-code=""><span class="morse-code">—</span><b class="morse-text"></b></div><div class="toolbar"><button data-xa="m" data-id=".">·</button><button data-xa="m" data-id="-">−</button><button data-xa="m" data-id=" ">next letter</button><button data-xa="m" data-id="bs">⌫</button><button data-xa="m" data-id="clr">Clear</button><button data-xa="m-chart">Chart</button></div><div class="morse-chart hidden">${Object.entries(
    MORSE
  )
    .map(([k, v]) => `<span><b>${k}</b> ${v.replaceAll('.', '·').replaceAll('-', '−')}</span>`)
    .join('')}</div></div>`;
}
function morseKey(box, k) {
  const o = box.querySelector('.morse-out');
  let c = o.dataset.code;
  if (k === 'clr') c = '';
  else if (k === 'bs') c = c.slice(0, -1);
  else if (k === ' ') {
    if (c && !c.endsWith(' ')) c += ' ';
  } else c += k;
  if (k === '.' || k === '-') snd.beep(k === '.' ? 0.08 : 0.24);
  o.dataset.code = c;
  o.querySelector('.morse-code').textContent = c
    ? c.replaceAll('.', '·').replaceAll('-', '−').replaceAll(' ', '  /  ')
    : '—';
  o.querySelector('.morse-text').textContent = c
    .trim()
    .split(' ')
    .filter(Boolean)
    .map(x => FROM_MORSE[x] || '?')
    .join('');
}

// ---------- AEGIS-9 hints: vague first, clearer each time you ask ----------
function nextHint() {
  const st = stage(),
    a = actCur();
  // the act comes first: after the last sealed record the final act is still to do
  if (a && (a.before === sealed[st]?.id || !a.before)) {
    const s = a.steps[Math.max(0, actStep(a))];
    return `AEGIS-9: ${a.name}. Next: ${s[0]}.\n${actHow(s)}`;
  }
  if (st >= sealed.length) {
    const f = comparePairs.length - progress.finds.length,
      t = theories.length - progress.theories.length;
    return (
      'AEGIS-9: All sealed records are restored.' +
      (f || t
        ? `\nStill open: ${f} finding${f === 1 ? '' : 's'} in Image Compare, ${t} question${t === 1 ? '' : 's'} on the Evidence Board. Your Case File tracks the rest.`
        : ' Your case file is complete. My clock reads the same as the archive clock.')
    );
  }
  const k = 's' + st,
    n = Math.min(progress.hints[k] || 0, 2);
  progress.hints[k] = n + 1;
  save();
  return `AEGIS-9 [HINT ${n + 1}/3]: ${hints[st][n]}` + (n < 2 ? '\n\nAsk "What next?" again for a clearer hint.' : '');
}

// ---------- Install as an app (works when the site is served over http/https) ----------
let installPrompt = null;
addEventListener('beforeinstallprompt', e => {
  e.preventDefault();
  installPrompt = e;
  refreshApp('casefile');
});
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol))
  addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));

// ---------- Clicks, drags and forms for the apps above ----------
document.addEventListener('click', e => {
  const b = e.target.closest('button[data-xa]');
  if (b) {
    const id = b.dataset.id;
    switch (b.dataset.xa) {
      case 'cmp-pair':
        cmpPair = id;
        refreshApp('compare');
        break;
      case 'cmp-mode':
        cmpMode = id;
        refreshApp('compare');
        break;
      case 'pin':
        pinRecord(id);
        break;
      case 'unpin':
        unpin(id);
        break;
      case 'm':
        morseKey(b.closest('.morse'), id);
        break;
      case 'm-chart':
        b.closest('.morse').querySelector('.morse-chart').classList.toggle('hidden');
        break;
      case 'install':
        if (installPrompt) {
          installPrompt.prompt();
          installPrompt = null;
          refreshApp('casefile');
        }
        break;
    }
    return;
  }
  const st = e.target.closest('.cmp-stage');
  if (st && !e.target.closest('button')) {
    compareTap(st, e);
    return;
  }
});
document.addEventListener('input', e => {
  if (e.target.classList.contains('cmp-range'))
    e.target.parentElement.querySelector('.cmp-stage').style.setProperty('--cut', e.target.value + '%');
});
